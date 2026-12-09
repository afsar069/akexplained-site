-- P8 first increment: owner-only analytics, metadata derived from immutable attempts.
-- No new per-question/user rows, no legacy leaderboard or coverage-denominator writes.
BEGIN;
CREATE FUNCTION public.adaptive_student_overview(p_user uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE activity jsonb; mistakes jsonb; legacy jsonb; recent jsonb; comparisons jsonb;
BEGIN
 IF p_user IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user) THEN
   RAISE EXCEPTION 'not allowed' USING ERRCODE='42501';
 END IF;
 -- All completed modes are counted separately elsewhere. Unique stable IDs
 -- below count historical observed answers across modes, not current coverage.
 WITH events AS MATERIALIZED (
  SELECT q.stable_id,q.version,q.id qid,a.id attempt_id,a.completed_at,
   substring(a.answers,r.ord::integer,1)::integer picked,q.correct_slot
  FROM public.adaptive_attempts a JOIN adaptive_private.bank_versions b ON b.id=a.bank_version_id
  CROSS JOIN LATERAL unnest(b.question_refs) WITH ORDINALITY r(qid,ord)
  JOIN adaptive_private.question_versions q ON q.id=r.qid
  WHERE a.user_id=p_user AND a.completed_at IS NOT NULL
 ), latest_answer AS (
  SELECT DISTINCT ON (stable_id) stable_id,version,qid,picked,correct_slot
  FROM events WHERE picked<>0 ORDER BY stable_id,completed_at DESC,attempt_id DESC
 ), counted AS (
  SELECT count(*) FILTER(WHERE picked=correct_slot) AS latest_correct,count(*) AS answered_unique,
    count(*) FILTER(WHERE NOT EXISTS(SELECT 1 FROM adaptive_private.question_versions newer WHERE newer.stable_id=l.stable_id AND newer.version>l.version)) AS latest_version_answered,
    count(*) FILTER(WHERE picked=correct_slot AND NOT EXISTS(SELECT 1 FROM adaptive_private.question_versions newer WHERE newer.stable_id=l.stable_id AND newer.version>l.version)) AS latest_version_correct
  FROM latest_answer l
 )
 SELECT jsonb_build_object('unique_assigned',(SELECT count(DISTINCT stable_id) FROM events),
  'unique_answered',answered_unique,'latest_answer_correct',latest_correct,
  'latest_registered_version_answered',latest_version_answered,'latest_registered_version_correct',latest_version_correct)
 INTO activity FROM counted;
 SELECT jsonb_build_object('unique_mistakes',count(*),
   'unresolved',count(*) FILTER(WHERE NOT m.mastered AND o.disposition IS DISTINCT FROM 'removed'),
   'repeated_unresolved',count(*) FILTER(WHERE m.wrong_count>=2 AND NOT m.mastered AND o.disposition IS DISTINCT FROM 'removed'),
   'mastered',count(*) FILTER(WHERE m.mastered AND o.disposition IS DISTINCT FROM 'removed'),
   'removed',count(*) FILTER(WHERE o.disposition='removed'),
   'kept',count(*) FILTER(WHERE o.disposition='keep'))
 INTO mistakes FROM adaptive_private.notebook_learning(p_user,NULL) m
 LEFT JOIN adaptive_private.notebook_overrides o ON o.user_id=p_user AND o.stable_id=m.stable_id;
 SELECT jsonb_build_object('answer_claims',(SELECT count(*) FROM adaptive_private.legacy_answer_evidence WHERE user_id=p_user),
 'run_claims',(SELECT count(*) FROM adaptive_private.legacy_run_evidence WHERE user_id=p_user),
 'result_claims',(SELECT count(*) FROM adaptive_private.legacy_result_evidence WHERE user_id=p_user),'server_scored',false)
 INTO legacy;
 -- Rolling 30 days by server completion time, not local calendar streaks.
 -- Include all visible completions since the cutoff, including within this statement.
 SELECT jsonb_build_object('completed_attempts',count(*),'active_utc_days',count(DISTINCT (completed_at AT TIME ZONE 'UTC')::date),
 'question_opportunities',coalesce(sum(question_count),0),'answered',coalesce(sum(answered),0),
 'correct',coalesce(sum(correct),0),'last_completed_at',max(completed_at))
 INTO recent FROM public.adaptive_attempts
 WHERE user_id=p_user AND completed_at IS NOT NULL AND completed_at>=statement_timestamp()-interval '30 days';
 -- Last ten linked completed revisions, aggregate only comparable subsets.
 -- Unlinked notebook/priority practice is not attributed an invented baseline.
 WITH selected AS MATERIALIZED (
  SELECT a.id FROM public.adaptive_attempts a JOIN adaptive_private.attempt_revision_links l ON l.attempt_id=a.id
  WHERE a.user_id=p_user AND a.mode='revision' AND a.completed_at IS NOT NULL
  ORDER BY a.completed_at DESC,a.id DESC LIMIT 10
 ), compared AS MATERIALIZED (
  SELECT public.adaptive_revision_improvement(p_user,id) v FROM selected
 ), valid AS (SELECT v FROM compared WHERE v->>'comparable'='true')
 SELECT jsonb_build_object('linked_attempts_considered',(SELECT count(*) FROM selected),
 'comparable_attempts',count(*),'matched_opportunities',coalesce(sum((v->>'matched_questions')::bigint),0),
 'corrected_wrong',coalesce(sum((v->>'corrected_wrong')::bigint),0),
 'corrected_unanswered',coalesce(sum((v->>'corrected_previous_skips')::bigint),0),
 'selected_subset_accuracy_pct',CASE WHEN sum((v->>'matched_questions')::bigint)>0 THEN
 round(100.0*sum((v->>'after_correct')::bigint)/sum((v->>'matched_questions')::bigint),2) END)
 INTO comparisons FROM valid;
 RETURN jsonb_build_object('schema_version',1,'mode_totals',public.adaptive_learning_totals(p_user),
 'historical_unique',activity,'notebook',mistakes,'legacy_claims',legacy,'recent_30d',recent,'recent_linked_revision',comparisons);
END $$;
REVOKE ALL ON FUNCTION public.adaptive_student_overview(uuid) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.adaptive_student_overview(uuid) TO service_role;
COMMIT;
