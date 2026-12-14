-- Phase 4 isolated legacy evidence backfill candidate. Never run on hosted DB before approval.
-- Preserve raw historical claims separately from server-scored adaptive attempts.
-- No inferred selected options, skipped items, run associations, timing or historical key.
BEGIN;
CREATE TABLE adaptive_private.legacy_answer_evidence (
 legacy_id bigint PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 question_id text, topic_id text, period_id text, is_correct boolean,
 source text, answered_at timestamptz
);
CREATE TABLE adaptive_private.legacy_run_evidence (
 legacy_id bigint PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 source text, bank_id text, level text, total_questions integer,
 answered integer, correct integer, completed_at timestamptz
);
CREATE TABLE adaptive_private.legacy_result_evidence (
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 ended_at bigint NOT NULL, set_id text, test_url text, review_url text, state jsonb,
 PRIMARY KEY(user_id,ended_at)
);
ALTER TABLE adaptive_private.legacy_answer_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE adaptive_private.legacy_run_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE adaptive_private.legacy_result_evidence ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON adaptive_private.legacy_answer_evidence,adaptive_private.legacy_run_evidence,adaptive_private.legacy_result_evidence FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT ON adaptive_private.legacy_answer_evidence,adaptive_private.legacy_run_evidence,adaptive_private.legacy_result_evidence TO service_role;
-- Only an authorized DB maintenance operator calls this private, invoker function.
-- Each owner's source snapshot is one statement snapshot; conflict means stop, not overwrite.
CREATE FUNCTION adaptive_private.backfill_legacy(p_user uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE a_count bigint; r_count bigint; l_count bigint; conflict_found boolean;
BEGIN
 IF p_user IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user) THEN
   RAISE EXCEPTION 'unknown account' USING ERRCODE='42501';
 END IF;
 -- Serialize maintenance across accounts: legacy primary keys are global.
 PERFORM pg_advisory_xact_lock(hashtextextended('adaptive-legacy-maintenance-v1',0));
 PERFORM pg_advisory_xact_lock(hashtextextended('legacy-recovery:'||p_user::text,0));
 -- No cross-account matching, no join of answer events to run summaries.
 WITH a AS MATERIALIZED (SELECT id AS legacy_id,user_id,question_id,topic_id,period_id,is_correct,source,answered_at FROM public.attempts WHERE user_id=p_user),
 r AS MATERIALIZED (SELECT id AS legacy_id,user_id,source,bank_id,level,total_questions,answered,correct,completed_at FROM public.quiz_runs WHERE user_id=p_user),
 l AS MATERIALIZED (SELECT user_id,ended_at,set_id,test_url,review_url,state FROM public.latest_cbt_results WHERE user_id=p_user),
 ia AS (INSERT INTO adaptive_private.legacy_answer_evidence SELECT * FROM a ON CONFLICT(legacy_id) DO NOTHING RETURNING legacy_id),
 ir AS (INSERT INTO adaptive_private.legacy_run_evidence SELECT * FROM r ON CONFLICT(legacy_id) DO NOTHING RETURNING legacy_id),
 il AS (INSERT INTO adaptive_private.legacy_result_evidence SELECT * FROM l ON CONFLICT(user_id,ended_at) DO NOTHING RETURNING ended_at)
 SELECT (SELECT count(*) FROM ia),(SELECT count(*) FROM ir),(SELECT count(*) FROM il),
 -- Compare within the SAME source snapshot. A separate SELECT at READ COMMITTED
 -- could see a newly edited source and falsely flag (or miss) a conflict.
 EXISTS(SELECT 1 FROM a JOIN adaptive_private.legacy_answer_evidence e USING(legacy_id)
 WHERE ROW(a.user_id,a.question_id,a.topic_id,a.period_id,a.is_correct,a.source,a.answered_at) IS DISTINCT FROM ROW(e.user_id,e.question_id,e.topic_id,e.period_id,e.is_correct,e.source,e.answered_at))
 OR EXISTS(SELECT 1 FROM r JOIN adaptive_private.legacy_run_evidence e USING(legacy_id)
 WHERE ROW(r.user_id,r.source,r.bank_id,r.level,r.total_questions,r.answered,r.correct,r.completed_at) IS DISTINCT FROM ROW(e.user_id,e.source,e.bank_id,e.level,e.total_questions,e.answered,e.correct,e.completed_at))
 OR EXISTS(SELECT 1 FROM l JOIN adaptive_private.legacy_result_evidence e USING(user_id,ended_at)
 WHERE ROW(l.set_id,l.test_url,l.review_url,l.state) IS DISTINCT FROM ROW(e.set_id,e.test_url,e.review_url,e.state))
 INTO a_count,r_count,l_count,conflict_found;
 IF conflict_found THEN RAISE EXCEPTION 'legacy evidence conflict; manual reconciliation required' USING ERRCODE='PT409'; END IF;
 RETURN jsonb_build_object('answers_added',a_count,'runs_added',r_count,'results_added',l_count);
END $$;
REVOKE ALL ON FUNCTION adaptive_private.backfill_legacy(uuid) FROM PUBLIC,anon,authenticated,service_role;
-- Re-evaluate exact stable ID association as trusted catalogue grows. Never assign an
-- original version from a current paper or pretend the original chosen option is known.
CREATE VIEW adaptive_private.legacy_question_matches WITH (security_invoker=true) AS
 SELECT e.legacy_id,e.user_id,e.question_id,e.is_correct,e.source,e.answered_at,e.topic_id,e.period_id,
 CASE WHEN count(DISTINCT q.source_set)=1 THEN min(q.source_set) END AS matched_source_set,
 CASE WHEN count(DISTINCT q.source_set)=0 THEN 'unmatched' WHEN count(DISTINCT q.source_set)=1 THEN 'stable_id_only' ELSE 'ambiguous' END AS match_status
 FROM adaptive_private.legacy_answer_evidence e LEFT JOIN adaptive_private.question_versions q ON q.stable_id=e.question_id
 GROUP BY e.legacy_id,e.user_id,e.question_id,e.is_correct,e.source,e.answered_at,e.topic_id,e.period_id;
REVOKE ALL ON adaptive_private.legacy_question_matches FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT ON adaptive_private.legacy_question_matches TO service_role;
COMMIT;
