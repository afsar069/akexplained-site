-- Candidate only. Apply after the nine pinned adaptive migrations.
BEGIN;

CREATE TABLE adaptive_private.release_control (
  singleton boolean PRIMARY KEY CHECK (singleton),
  writes_enabled boolean NOT NULL DEFAULT false,
  activated_at timestamptz,
  CHECK (NOT writes_enabled OR activated_at IS NOT NULL)
);
INSERT INTO adaptive_private.release_control(singleton) VALUES (true);
ALTER TABLE adaptive_private.release_control ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON adaptive_private.release_control FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON adaptive_private.release_control TO service_role;

-- The production Edge requires this RPC instead of the staging session check.
-- With only the earlier migrations installed it cannot authorize any attempt.
CREATE FUNCTION public.adaptive_release_session_active(p_user uuid,p_session uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT EXISTS (SELECT 1 FROM adaptive_private.release_control WHERE singleton)
   AND public.adaptive_session_active(p_user,p_session);
$$;
REVOKE ALL ON FUNCTION public.adaptive_release_session_active(uuid,uuid) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.adaptive_release_session_active(uuid,uuid) TO service_role;

-- Operator-only. Updating the singleton waits for every in-flight adaptive write
-- to release its shared row lock. Pause never clears the original activation time.
CREATE FUNCTION adaptive_private.set_release_writes(p_enable boolean) RETURNS void
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
  IF p_enable IS NULL THEN RAISE EXCEPTION 'explicit mode required' USING ERRCODE='22023'; END IF;
  IF p_enable AND NOT EXISTS (SELECT 1 FROM adaptive_private.ranking_cutover WHERE singleton) THEN
    RAISE EXCEPTION 'ranking baseline required' USING ERRCODE='PT409';
  END IF;
  UPDATE adaptive_private.release_control
  SET writes_enabled=p_enable,
      activated_at=CASE WHEN p_enable THEN coalesce(activated_at,clock_timestamp()) ELSE activated_at END
  WHERE singleton;
  IF NOT FOUND THEN RAISE EXCEPTION 'release control missing' USING ERRCODE='PT503'; END IF;
END $$;
REVOKE ALL ON FUNCTION adaptive_private.set_release_writes(boolean) FROM PUBLIC, anon, authenticated, service_role;

-- Private trigger needs only the operator row lock. No client can invoke it or
-- write the control record. Read RPCs and account deletion are independent.
CREATE FUNCTION adaptive_private.guard_release_attempt_write() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE enabled boolean;
BEGIN
  SELECT writes_enabled INTO enabled FROM adaptive_private.release_control WHERE singleton FOR SHARE;
  IF enabled IS DISTINCT FROM true THEN RAISE EXCEPTION 'adaptive writes paused' USING ERRCODE='PT503'; END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION adaptive_private.guard_release_attempt_write() FROM PUBLIC, anon, authenticated, service_role;
CREATE TRIGGER adaptive_release_attempt_write
BEFORE INSERT OR UPDATE ON public.adaptive_attempts
FOR EACH ROW EXECUTE FUNCTION adaptive_private.guard_release_attempt_write();

-- Old browsers continue to write public.attempts with existing privileges.
-- Keep those writes in ranking, with a frozen fallback for historical IDs no
-- longer present. Certified answers take precedence on the SAME owner/question.
CREATE VIEW adaptive_private.continuity_legacy_events WITH (security_invoker=true) AS
 SELECT id AS event_id,user_id,question_id,is_correct,answered_at FROM public.attempts
 UNION ALL
 SELECT e.legacy_id,e.user_id,e.question_id,e.is_correct,e.answered_at
 FROM adaptive_private.legacy_answer_evidence e
 WHERE e.ranking_baseline
 AND EXISTS (SELECT 1 FROM adaptive_private.release_control WHERE singleton AND activated_at IS NOT NULL)
 AND NOT EXISTS (SELECT 1 FROM public.attempts a WHERE a.id=e.legacy_id);

CREATE VIEW adaptive_private.continuity_certified_events WITH (security_invoker=true) AS
 SELECT a.user_id,q.stable_id AS question_id,a.mode,a.completed_at,a.id AS attempt_id,
   substring(a.answers,r.ord::int,1)::int=q.correct_slot AS is_correct
 FROM adaptive_private.release_control c JOIN public.adaptive_attempts a ON a.completed_at>=c.activated_at
 JOIN adaptive_private.bank_versions b ON b.id=a.bank_version_id
 CROSS JOIN LATERAL unnest(b.question_refs) WITH ORDINALITY r(qid,ord)
 JOIN adaptive_private.question_versions q ON q.id=r.qid
 WHERE c.singleton AND a.mode IN ('exam','daily') AND substring(a.answers,r.ord::int,1)<>'0';
REVOKE ALL ON adaptive_private.continuity_legacy_events, adaptive_private.continuity_certified_events
 FROM PUBLIC, anon, authenticated, service_role;

-- One board for cached legacy RPC callers and the account-based API.
CREATE FUNCTION adaptive_private.continuity_projection(p_user uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 WITH people AS MATERIALIZED (
   SELECT id,created_at FROM auth.users WHERE last_sign_in_at IS NOT NULL AND deleted_at IS NULL
 ), legacy_events AS MATERIALIZED (
   SELECT e.* FROM adaptive_private.continuity_legacy_events e JOIN people p ON p.id=e.user_id
 ), legacy AS MATERIALIZED (
   SELECT DISTINCT ON (user_id,question_id) user_id,question_id,is_correct
   FROM legacy_events ORDER BY user_id,question_id,answered_at DESC,event_id DESC
 ), certified_events AS MATERIALIZED (
   SELECT c.* FROM adaptive_private.continuity_certified_events c JOIN people p ON p.id=c.user_id
 ), certified AS MATERIALIZED (
   SELECT DISTINCT ON (user_id,question_id) user_id,question_id,is_correct
   FROM certified_events ORDER BY user_id,question_id,completed_at DESC,attempt_id DESC
 ), exam AS (
   SELECT DISTINCT ON (question_id) question_id,is_correct FROM certified_events
   WHERE user_id=p_user AND mode='exam' ORDER BY question_id,completed_at DESC,attempt_id DESC
 ), effective AS (
   SELECT user_id,question_id,is_correct FROM certified
   UNION ALL
   SELECT l.user_id,l.question_id,l.is_correct FROM legacy l
   WHERE NOT EXISTS (SELECT 1 FROM certified c WHERE c.user_id=l.user_id AND c.question_id=l.question_id)
 ), started AS (
   SELECT user_id,min(event_at) AS first_at
   FROM (SELECT user_id,answered_at AS event_at FROM legacy_events
         UNION ALL SELECT user_id,completed_at FROM certified_events) events
   GROUP BY user_id
 ), totals AS (
   SELECT p.id AS user_id,count(e.question_id)::int AS questions,
     count(*) FILTER (WHERE e.is_correct)::int AS score,
     CASE WHEN count(e.question_id)=0 THEN NULL
          ELSE round(100.0*count(*) FILTER (WHERE e.is_correct)/count(e.question_id))::int END AS accuracy,
     coalesce(s.first_at,p.created_at) AS started_at
   FROM people p LEFT JOIN effective e ON e.user_id=p.id LEFT JOIN started s ON s.user_id=p.id
   GROUP BY p.id,p.created_at,s.first_at
 ), ranked AS (
   SELECT t.*,rank() OVER(ORDER BY score DESC,accuracy DESC NULLS LAST,questions DESC,started_at ASC,user_id ASC) AS pos
   FROM totals t
 )
 SELECT jsonb_build_object('schema_version',1,
   'frozen_at',(SELECT frozen_at FROM adaptive_private.ranking_cutover WHERE singleton),
   'min_questions',0,'total_ranked',(SELECT count(*) FROM ranked),
   'board',coalesce((
     SELECT jsonb_agg(jsonb_build_object('rank',r.pos,'name',i.name,'avatar',i.avatar,'photo',i.photo,
       'score',r.score,'accuracy',r.accuracy,'is_you',r.user_id=p_user) ORDER BY r.pos)
     FROM ranked r JOIN adaptive_private.ranking_display_identity i ON i.user_id=r.user_id WHERE r.pos<=10
   ),'[]'::jsonb),
   'you',coalesce((
     SELECT jsonb_build_object('questions',r.questions,'accuracy',r.accuracy,'score',r.score,
       'rank',r.pos,'eligible',true,'needed',0) FROM ranked r WHERE r.user_id=p_user
   ),jsonb_build_object('questions',0,'accuracy',NULL,'score',NULL,'rank',NULL,'eligible',false,'needed',0)),
   'legacy_baseline',(SELECT jsonb_build_object('questions',count(*)::int,'score',count(*) FILTER (WHERE is_correct)::int,'server_scored',false)
                      FROM legacy WHERE user_id=p_user),
   'certified_exam',(SELECT jsonb_build_object('questions',count(*)::int,'score',count(*) FILTER (WHERE is_correct)::int,'server_scored',true) FROM exam),
   'certified_unique',(SELECT count(*) FROM certified WHERE user_id=p_user),
   'overlap',(SELECT count(*) FROM certified c JOIN legacy l USING(user_id,question_id) WHERE c.user_id=p_user));
$$;
REVOKE ALL ON FUNCTION adaptive_private.continuity_projection(uuid) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION adaptive_private.continuity_projection(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.leaderboard() RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT adaptive_private.continuity_projection(auth.uid())
  - ARRAY['schema_version','frozen_at','legacy_baseline','certified_exam','certified_unique','overlap'];
$$;
REVOKE ALL ON FUNCTION public.leaderboard() FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.leaderboard() TO authenticated;

CREATE OR REPLACE FUNCTION public.adaptive_ranking_preview(p_user uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE result jsonb;
BEGIN
  IF p_user IS NULL OR NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id=p_user AND u.last_sign_in_at IS NOT NULL AND u.deleted_at IS NULL)
  THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
  result:=adaptive_private.continuity_projection(p_user);
  IF result->>'frozen_at' IS NULL THEN RAISE EXCEPTION 'ranking baseline not frozen' USING ERRCODE='PT409'; END IF;
  RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.adaptive_ranking_preview(uuid) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.adaptive_ranking_preview(uuid) TO service_role;
COMMIT;
