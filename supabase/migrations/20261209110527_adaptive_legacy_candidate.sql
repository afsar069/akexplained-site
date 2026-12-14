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
-- Phase 4 catalogue candidate; isolated only, no hosted application.
BEGIN;
-- Trusted server supplies the current public bank ID obtained from its deployment
-- catalogue. NULL never authorizes free content. Gated access is checked in DB.
CREATE FUNCTION adaptive_private.legacy_current_access(p_user uuid,p_bank bigint,p_public_current bigint[])
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT EXISTS (
 SELECT 1 FROM adaptive_private.current_banks c
 JOIN adaptive_private.source_registry s ON s.set_id=c.set_id
 WHERE c.bank_id=p_bank AND adaptive_private.allowed(p_user,c.bank_id)
 AND CASE WHEN s.access='free' THEN c.bank_id=ANY(coalesce(p_public_current,ARRAY[]::bigint[]))
 AND EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources f WHERE f.bank_id=c.bank_id AND f.set_id=c.set_id AND f.level=c.level)
 ELSE EXISTS(SELECT 1 FROM adaptive_private.gated_bank_sources g
 JOIN adaptive_private.bank_versions b ON b.id=g.bank_id
 JOIN public.mcq_papers m ON m.set_id=g.set_id AND m.level=g.level
 WHERE g.bank_id=c.bank_id AND g.set_id=c.set_id AND g.level=c.level
 AND m.status='live' AND m.access=s.access AND m.rev=g.source_rev
 AND g.fingerprint=encode(sha256(convert_to(jsonb_build_object('body',m.body,'duration',b.duration_seconds,'correct',b.correct_milli,'wrong',b.wrong_milli,'access',m.access)::text,'UTF8')),'hex'))
 END
 );
$$;
-- Resolve only a unique SOURCE revision (not the internal bank revision).
-- Same source rev with multiple immutable manifests is ambiguous: refuse it.
-- Only server-owned catalogue data may be returned; no client execute.
CREATE FUNCTION public.adaptive_legacy_manifest(p_user uuid,p_set text,p_level text,p_source_rev integer,p_public_current bigint[])
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE bid bigint; n bigint; cb bigint; result jsonb;
BEGIN
 IF p_user IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user)
 OR p_source_rev IS NULL OR p_source_rev<1 THEN RETURN NULL; END IF;
 SELECT bank_id INTO cb FROM adaptive_private.current_banks WHERE set_id=p_set AND level=p_level;
 IF NOT coalesce(adaptive_private.legacy_current_access(p_user,cb,p_public_current),false) THEN RETURN NULL; END IF;
 SELECT count(*),min(x.bank_id) INTO n,bid FROM (
 SELECT f.bank_id FROM adaptive_private.free_bank_sources f WHERE f.set_id=p_set AND f.level=p_level AND f.source_rev=p_source_rev
 UNION ALL
 SELECT g.bank_id FROM adaptive_private.gated_bank_sources g WHERE g.set_id=p_set AND g.level=p_level AND g.source_rev=p_source_rev
 ) x;
 IF n<>1 OR NOT adaptive_private.allowed(p_user,bid) THEN RETURN NULL; END IF;
 -- A former free bank cannot become a gated historical source (or vice versa).
 IF EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources WHERE bank_id=bid)
 IS DISTINCT FROM EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources WHERE bank_id=cb) THEN RETURN NULL; END IF;
 SELECT jsonb_build_object('setId',b.set_id,'level',b.level,'sourceRev',p_source_rev,'bankVersionId',b.id,'immutable',true,'allowed',true,
 'questions',jsonb_agg(jsonb_build_object('id',q.stable_id,'questionVersionId',q.id,'options',q.body->'options') ORDER BY refs.ord))
 INTO result FROM adaptive_private.bank_versions b CROSS JOIN LATERAL unnest(b.question_refs) WITH ORDINALITY refs(qid,ord)
 JOIN adaptive_private.question_versions q ON q.id=refs.qid AND q.source_set=b.set_id
 WHERE b.id=bid AND b.set_id=p_set AND b.level=p_level
 GROUP BY b.id HAVING count(*)=cardinality(b.question_refs);
 RETURN result;
END $$;
-- For notebook reconciliation, return only stable identity, never an inferred
-- original revision or historical option. Denied rows expose no source/id.
CREATE FUNCTION public.adaptive_legacy_matches(p_user uuid,p_public_current bigint[])
RETURNS TABLE(legacy_id bigint,match_status text,question_id text,source_set text)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT e.legacy_id,
 CASE WHEN e.match_status<>'stable_id_only' THEN e.match_status
 WHEN a.available THEN 'accessible_stable_id_only' ELSE 'unavailable' END,
 CASE WHEN e.match_status='stable_id_only' AND a.available THEN e.question_id END,
 CASE WHEN e.match_status='stable_id_only' AND a.available THEN e.matched_source_set END
 FROM adaptive_private.legacy_question_matches e
 CROSS JOIN LATERAL (SELECT EXISTS(
 SELECT 1 FROM adaptive_private.current_banks c JOIN adaptive_private.bank_versions b ON b.id=c.bank_id
 JOIN adaptive_private.question_versions q ON q.id=ANY(b.question_refs)
 WHERE c.set_id=e.matched_source_set AND q.source_set=c.set_id AND q.stable_id=e.question_id
 AND adaptive_private.legacy_current_access(p_user,c.bank_id,p_public_current)
 ) AS available) a
 WHERE e.user_id=p_user AND EXISTS(SELECT 1 FROM auth.users u WHERE u.id=p_user)
 ORDER BY e.legacy_id;
$$;
REVOKE ALL ON FUNCTION adaptive_private.legacy_current_access(uuid,bigint,bigint[]),public.adaptive_legacy_manifest(uuid,text,text,integer,bigint[]),public.adaptive_legacy_matches(uuid,bigint[]) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION adaptive_private.legacy_current_access(uuid,bigint,bigint[]),public.adaptive_legacy_manifest(uuid,text,text,integer,bigint[]),public.adaptive_legacy_matches(uuid,bigint[]) TO service_role;
COMMIT;
-- Phase 4 private maintenance candidate. Never run on hosted data before approval.
BEGIN;
-- Preview the exact current evidence inventory. No inserts, updates or deletes.
CREATE FUNCTION adaptive_private.legacy_reconcile(p_user uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 WITH a AS (
 SELECT count(*) AS source_count,count(*) FILTER(WHERE e.legacy_id IS NULL) AS missing,
 count(*) FILTER(WHERE e.legacy_id IS NOT NULL AND ROW(x.user_id,x.question_id,x.topic_id,x.period_id,x.is_correct,x.source,x.answered_at) IS DISTINCT FROM ROW(e.user_id,e.question_id,e.topic_id,e.period_id,e.is_correct,e.source,e.answered_at)) AS conflicts
 FROM public.attempts x LEFT JOIN adaptive_private.legacy_answer_evidence e ON e.legacy_id=x.id WHERE x.user_id=p_user
 ), r AS (
 SELECT count(*) AS source_count,count(*) FILTER(WHERE e.legacy_id IS NULL) AS missing,
 count(*) FILTER(WHERE e.legacy_id IS NOT NULL AND ROW(x.user_id,x.source,x.bank_id,x.level,x.total_questions,x.answered,x.correct,x.completed_at) IS DISTINCT FROM ROW(e.user_id,e.source,e.bank_id,e.level,e.total_questions,e.answered,e.correct,e.completed_at)) AS conflicts
 FROM public.quiz_runs x LEFT JOIN adaptive_private.legacy_run_evidence e ON e.legacy_id=x.id WHERE x.user_id=p_user
 ), l AS (
 SELECT count(*) AS source_count,count(*) FILTER(WHERE e.user_id IS NULL) AS missing,
 count(*) FILTER(WHERE e.user_id IS NOT NULL AND ROW(x.set_id,x.test_url,x.review_url,x.state) IS DISTINCT FROM ROW(e.set_id,e.test_url,e.review_url,e.state)) AS conflicts
 FROM public.latest_cbt_results x LEFT JOIN adaptive_private.legacy_result_evidence e ON e.user_id=x.user_id AND e.ended_at=x.ended_at WHERE x.user_id=p_user
 )
 SELECT jsonb_build_object(
 'answers',jsonb_build_object('source',a.source_count,'missing',a.missing,'conflicts',a.conflicts,'preserved_only',(SELECT count(*) FROM adaptive_private.legacy_answer_evidence e WHERE e.user_id=p_user AND NOT EXISTS(SELECT 1 FROM public.attempts x WHERE x.id=e.legacy_id AND x.user_id=p_user))),
 'runs',jsonb_build_object('source',r.source_count,'missing',r.missing,'conflicts',r.conflicts,'preserved_only',(SELECT count(*) FROM adaptive_private.legacy_run_evidence e WHERE e.user_id=p_user AND NOT EXISTS(SELECT 1 FROM public.quiz_runs x WHERE x.id=e.legacy_id AND x.user_id=p_user))),
 'results',jsonb_build_object('source',l.source_count,'missing',l.missing,'conflicts',l.conflicts,'preserved_only',(SELECT count(*) FROM adaptive_private.legacy_result_evidence e WHERE e.user_id=p_user AND NOT EXISTS(SELECT 1 FROM public.latest_cbt_results x WHERE x.user_id=e.user_id AND x.ended_at=e.ended_at))))
 FROM a,r,l WHERE EXISTS(SELECT 1 FROM auth.users u WHERE u.id=p_user);
$$;
-- UUID keyset cursor; maintenance operator only. Explicit false is required to
-- write; NULL cannot accidentally enable apply. Re-run from NULL for another
-- sweep to catch new accounts/records before any approved cutover.
CREATE FUNCTION adaptive_private.legacy_batch(p_after uuid,p_limit integer,p_dry_run boolean DEFAULT true)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE uid uuid; cursor_id uuid; items jsonb:='[]'::jsonb; plan jsonb; counts jsonb; more boolean; status text;
BEGIN
 IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 OR p_dry_run IS NULL THEN
 RAISE EXCEPTION 'invalid maintenance batch options' USING ERRCODE='22023'; END IF;
 IF NOT p_dry_run THEN PERFORM pg_advisory_xact_lock(hashtextextended('adaptive-legacy-maintenance-v1',0)); END IF;
 FOR uid IN SELECT u.id FROM auth.users u WHERE (p_after IS NULL OR u.id>p_after)
 AND (EXISTS(SELECT 1 FROM public.attempts a WHERE a.user_id=u.id) OR EXISTS(SELECT 1 FROM public.quiz_runs r WHERE r.user_id=u.id) OR EXISTS(SELECT 1 FROM public.latest_cbt_results l WHERE l.user_id=u.id)
 OR EXISTS(SELECT 1 FROM adaptive_private.legacy_answer_evidence a WHERE a.user_id=u.id) OR EXISTS(SELECT 1 FROM adaptive_private.legacy_run_evidence r WHERE r.user_id=u.id) OR EXISTS(SELECT 1 FROM adaptive_private.legacy_result_evidence l WHERE l.user_id=u.id))
 ORDER BY u.id LIMIT p_limit LOOP
 cursor_id:=uid; counts:=NULL; plan:=adaptive_private.legacy_reconcile(uid); status:='preview';
 IF NOT p_dry_run THEN
 BEGIN
 counts:=adaptive_private.backfill_legacy(uid);
 status:='applied';
 EXCEPTION WHEN SQLSTATE 'PT409' THEN status:='conflict';
 END;
 plan:=adaptive_private.legacy_reconcile(uid);
 END IF;
 items:=items||jsonb_build_array(jsonb_build_object('user_id',uid,'status',status,'inventory',plan,'added',counts));
 END LOOP;
 -- A full page can require one extra empty page; no speculative skipped users.
 more:=jsonb_array_length(items)=p_limit;
 RETURN jsonb_build_object('dry_run',p_dry_run,'accounts',items,'next_cursor',CASE WHEN more THEN cursor_id END,'may_have_more',more);
END $$;
REVOKE ALL ON FUNCTION adaptive_private.legacy_reconcile(uuid),adaptive_private.legacy_batch(uuid,integer,boolean) FROM PUBLIC,anon,authenticated,service_role;
COMMIT;
