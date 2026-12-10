-- Candidate only: legacy ranking continuity plus separately certified exam ranking.
-- Add one boolean to existing recovery evidence and a single cutover marker; no
-- per-answer duplication, no new exposure of names, question content or auth metadata.
-- Neither freeze nor preview is used by the live leaderboard.
BEGIN;
ALTER TABLE adaptive_private.legacy_answer_evidence ADD COLUMN ranking_baseline boolean NOT NULL DEFAULT false;
CREATE TABLE adaptive_private.ranking_cutover (
 singleton boolean PRIMARY KEY CHECK(singleton),
 frozen_at timestamptz NOT NULL,
 legacy_rows bigint NOT NULL CHECK(legacy_rows>=0)
);
ALTER TABLE adaptive_private.ranking_cutover ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON adaptive_private.ranking_cutover FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT ON adaptive_private.ranking_cutover TO service_role;
GRANT SELECT (created_at,last_sign_in_at,deleted_at) ON auth.users TO service_role;

-- Maintenance only. Caller must have first rehearsed complete legacy backfill
-- and obtained explicit cutover approval. Lock against concurrent legacy writes
-- and existing batch maintenance; freeze only an exact reconciled source snapshot.
-- Future backfill can still preserve evidence, but cannot award ranking credit.
CREATE FUNCTION adaptive_private.freeze_ranking_baseline() RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE state adaptive_private.ranking_cutover; n bigint;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended('adaptive-legacy-maintenance-v1',0));
 SELECT * INTO state FROM adaptive_private.ranking_cutover WHERE singleton;
 IF FOUND THEN RETURN to_jsonb(state); END IF;
 LOCK TABLE public.attempts IN SHARE MODE;
 LOCK TABLE adaptive_private.legacy_answer_evidence IN SHARE ROW EXCLUSIVE MODE;
 IF EXISTS(
  SELECT 1 FROM public.attempts a LEFT JOIN adaptive_private.legacy_answer_evidence e ON e.legacy_id=a.id
  WHERE e.legacy_id IS NULL OR a.question_id IS NULL OR btrim(a.question_id)='' OR a.is_correct IS NULL OR a.answered_at IS NULL
  OR ROW(a.user_id,a.question_id,a.topic_id,a.period_id,a.is_correct,a.source,a.answered_at)
  IS DISTINCT FROM ROW(e.user_id,e.question_id,e.topic_id,e.period_id,e.is_correct,e.source,e.answered_at)
 ) OR EXISTS(SELECT 1 FROM adaptive_private.legacy_answer_evidence WHERE ranking_baseline)
 THEN RAISE EXCEPTION 'legacy baseline incomplete or conflicting' USING ERRCODE='PT409'; END IF;
 UPDATE adaptive_private.legacy_answer_evidence e SET ranking_baseline=true
 FROM public.attempts a WHERE e.legacy_id=a.id;
 GET DIAGNOSTICS n=ROW_COUNT;
 INSERT INTO adaptive_private.ranking_cutover VALUES(true,clock_timestamp(),n) RETURNING * INTO state;
 RETURN to_jsonb(state);
END $$;
REVOKE ALL ON FUNCTION adaptive_private.freeze_ranking_baseline() FROM PUBLIC,anon,authenticated,service_role;

-- Deliberately owner-executed narrow projection in the non-exposed schema:
-- only the same display fields already returned by the legacy top-ten board.
-- Do not grant service_role raw auth metadata or broad auth.users access.
CREATE VIEW adaptive_private.ranking_display_identity WITH (security_barrier=true,security_invoker=false) AS
 SELECT u.id AS user_id,
  coalesce(nullif(btrim(p.display_name),''),nullif(btrim(u.raw_user_meta_data->>'display_name'),''),
   nullif(btrim(u.raw_user_meta_data->>'name'),''),nullif(btrim(u.raw_user_meta_data->>'full_name'),''),'Student') AS name,
  CASE WHEN p.avatar_id IN ('a1','a2','a3','a4','a5','a6','a7','a8','a9','a10') THEN p.avatar_id END AS avatar,
  p.photo_path AS photo
 FROM auth.users u LEFT JOIN public.profiles p ON p.id=u.id
 WHERE u.last_sign_in_at IS NOT NULL AND u.deleted_at IS NULL;
REVOKE ALL ON adaptive_private.ranking_display_identity FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT ON adaptive_private.ranking_display_identity TO service_role;

-- Service-only owner projection; retains the existing top-ten display contract.
-- No public ranking replacement yet.
-- Continuity mirrors old latest-answered unique scoring with old claims frozen.
-- After freeze, a certified exam OR daily answer supersedes the legacy claim for
-- the SAME stable question ID (regardless of client timestamps). Revision and
-- unanswered slots never earn or overwrite ranking credit. Exam-only stats and
-- uncertified legacy stats stay explicitly separated; no historical claim is certified.
CREATE FUNCTION public.adaptive_ranking_preview(p_user uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE cutover timestamptz; result jsonb;
BEGIN
 IF p_user IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users u WHERE u.id=p_user AND u.last_sign_in_at IS NOT NULL AND u.deleted_at IS NULL)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 SELECT frozen_at INTO cutover FROM adaptive_private.ranking_cutover WHERE singleton;
 IF NOT FOUND THEN RAISE EXCEPTION 'ranking baseline not frozen' USING ERRCODE='PT409'; END IF;
 WITH people AS MATERIALIZED (
  SELECT id,created_at FROM auth.users WHERE last_sign_in_at IS NOT NULL AND deleted_at IS NULL
 ), legacy AS MATERIALIZED (
  SELECT DISTINCT ON (e.user_id,e.question_id) e.user_id,e.question_id,e.is_correct
  FROM adaptive_private.legacy_answer_evidence e JOIN people p ON p.id=e.user_id
  WHERE e.ranking_baseline ORDER BY e.user_id,e.question_id,e.answered_at DESC,e.legacy_id DESC
 ), cert_events AS MATERIALIZED (
  SELECT a.user_id,q.stable_id AS question_id,a.mode,a.completed_at,a.id AS attempt_id,
   substring(a.answers,r.ord::int,1)::int=q.correct_slot AS is_correct
  FROM public.adaptive_attempts a JOIN people p ON p.id=a.user_id
  JOIN adaptive_private.bank_versions b ON b.id=a.bank_version_id
  CROSS JOIN LATERAL unnest(b.question_refs) WITH ORDINALITY r(qid,ord)
  JOIN adaptive_private.question_versions q ON q.id=r.qid
  WHERE a.completed_at>=cutover AND a.mode IN ('exam','daily') AND substring(a.answers,r.ord::int,1)<>'0'
 ), certified AS MATERIALIZED (
  SELECT DISTINCT ON (user_id,question_id) user_id,question_id,is_correct
  FROM cert_events ORDER BY user_id,question_id,completed_at DESC,attempt_id DESC
 ), exam AS MATERIALIZED (
  SELECT DISTINCT ON (question_id) question_id,is_correct FROM cert_events
  WHERE user_id=p_user AND mode='exam' ORDER BY question_id,completed_at DESC,attempt_id DESC
 ), effective AS (
  SELECT user_id,question_id,is_correct FROM certified
  UNION ALL
  SELECT l.user_id,l.question_id,l.is_correct FROM legacy l
  WHERE NOT EXISTS(SELECT 1 FROM certified c WHERE c.user_id=l.user_id AND c.question_id=l.question_id)
 ), started AS (
  SELECT user_id,min(answered_at) AS first_at FROM adaptive_private.legacy_answer_evidence WHERE ranking_baseline GROUP BY user_id
 ), cert_started AS (
  SELECT user_id,min(completed_at) AS first_at FROM cert_events GROUP BY user_id
 ), totals AS (
  SELECT p.id AS user_id,count(e.question_id)::int AS questions,count(*) FILTER(WHERE e.is_correct)::int AS score,
   CASE WHEN count(e.question_id)=0 THEN NULL ELSE round(100.0*count(*) FILTER(WHERE e.is_correct)/count(e.question_id))::int END AS accuracy,
   coalesce(least(s.first_at,c.first_at),p.created_at) AS started_at
  FROM people p LEFT JOIN effective e ON e.user_id=p.id
  LEFT JOIN started s ON s.user_id=p.id LEFT JOIN cert_started c ON c.user_id=p.id
  GROUP BY p.id,p.created_at,s.first_at,c.first_at
 ), ranked AS (
  SELECT t.*,rank() OVER(ORDER BY score DESC,accuracy DESC NULLS LAST,questions DESC,started_at ASC,user_id ASC) AS pos FROM totals t
 ), old_stats AS (
  SELECT count(*)::int AS questions,count(*) FILTER(WHERE is_correct)::int AS score FROM legacy WHERE user_id=p_user
 ), exam_stats AS (
  SELECT count(*)::int AS questions,count(*) FILTER(WHERE is_correct)::int AS score FROM exam
 )
 SELECT jsonb_build_object('schema_version',1,'frozen_at',cutover,'min_questions',0,'total_ranked',(SELECT count(*) FROM ranked),
  'board',coalesce((SELECT jsonb_agg(jsonb_build_object('rank',top.pos,'name',i.name,'avatar',i.avatar,'photo',i.photo,
    'score',top.score,'accuracy',top.accuracy,'is_you',top.user_id=p_user) ORDER BY top.pos)
    FROM ranked top JOIN adaptive_private.ranking_display_identity i ON i.user_id=top.user_id WHERE top.pos<=10),'[]'::jsonb),
  'you',jsonb_build_object('questions',r.questions,'score',r.score,'accuracy',r.accuracy,'rank',r.pos,'eligible',true,'needed',0),
  'legacy_baseline',jsonb_build_object('questions',l.questions,'score',l.score,'server_scored',false),
  'certified_exam',jsonb_build_object('questions',x.questions,'score',x.score,'server_scored',true),
  'certified_unique',(SELECT count(*) FROM certified WHERE user_id=p_user),
  'overlap',(SELECT count(*) FROM certified c JOIN legacy l USING(user_id,question_id) WHERE c.user_id=p_user))
 INTO result FROM ranked r CROSS JOIN old_stats l CROSS JOIN exam_stats x WHERE r.user_id=p_user;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.adaptive_ranking_preview(uuid) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.adaptive_ranking_preview(uuid) TO service_role;
COMMIT;
