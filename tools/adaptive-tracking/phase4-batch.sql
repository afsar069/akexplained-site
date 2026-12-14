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
