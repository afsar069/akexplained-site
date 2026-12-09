\set ON_ERROR_STOP on
\ir phase7-improvement.sql
BEGIN;
INSERT INTO auth.users(id) VALUES ('73000000-0000-0000-0000-000000000001'),('73000000-0000-0000-0000-000000000002');
SET LOCAL ROLE service_role;
DO $$
DECLARE u uuid:='73000000-0000-0000-0000-000000000001'; v uuid:='73000000-0000-0000-0000-000000000002';
 f bigint; a public.adaptive_attempts; b public.adaptive_attempts; c public.adaptive_attempts; j jsonb; totals jsonb;
BEGIN
 f:=public.adaptive_publish_free_bank('{"setId":"p7-improvement","level":"medium","rev":1,"questions":[{"id":"p7-imp-q1","question":"Synthetic wrong","options":["A","B","C","D"],"correct_option_id":0},{"id":"p7-imp-q2","question":"Synthetic skipped","options":["A","B","C","D"],"correct_option_id":1},{"id":"p7-imp-q3","question":"Synthetic right","options":["A","B","C","D"],"correct_option_id":2}]}','standard',600,1000,250);
 a:=public.adaptive_start(u,gen_random_uuid(),f,'exam');
 a:=public.adaptive_submit(u,a.id,0,'203',decode('ffffffffffffffffffffffff','hex'),B'000',B'101');
 b:=public.adaptive_attempt_revision(u,gen_random_uuid(),a.id,'both',ARRAY[f]);
 BEGIN PERFORM public.adaptive_revision_improvement(u,b.id); RAISE EXCEPTION 'unfinished comparison exposed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 b:=public.adaptive_submit(u,b.id,0,'10',decode('ffffffffffffffff','hex'),B'00',B'10');
 j:=public.adaptive_revision_improvement(u,b.id);
 IF j->>'comparable'<>'true' OR j->>'matched_questions'<>'2' OR j->>'corrected_wrong'<>'1' OR j->>'baseline_unanswered'<>'1' OR j->>'remaining_unanswered'<>'1' OR (j->>'accuracy_gain_pp')::numeric<>50 OR (j->>'before_accuracy_pct')::numeric<>0 THEN RAISE EXCEPTION 'partial improvement incorrect: %',j; END IF;
 c:=public.adaptive_attempt_revision(u,gen_random_uuid(),b.id,'unanswered',ARRAY[f]);
 c:=public.adaptive_submit(u,c.id,0,'2',decode('ffffffff','hex'),B'0',B'1');
 j:=public.adaptive_revision_improvement(u,c.id);
 IF j->>'parent_attempt_id'<>b.id::text OR j->>'matched_questions'<>'1' OR j->>'corrected_previous_skips'<>'1' OR j->>'attempted_previous_skips'<>'1' OR (j->>'accuracy_gain_pp')::numeric<>100 THEN RAISE EXCEPTION 'nested improvement incorrect: %',j; END IF;
 BEGIN PERFORM public.adaptive_revision_improvement(v,c.id); RAISE EXCEPTION 'foreign comparison'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_revision_improvement(u,a.id); RAISE EXCEPTION 'exam comparison allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 totals:=public.adaptive_learning_totals(u);
 IF totals->'exam'->>'completed_attempts'<>'1' OR totals->'exam'->>'correct'<>'1' OR totals->'exam'->>'wrong'<>'1' OR totals->'exam'->>'unanswered'<>'1'
 OR totals->'revision'->>'completed_attempts'<>'2' OR totals->'revision'->>'question_opportunities'<>'3' OR totals->'revision'->>'correct'<>'2'
 OR (totals->'revision'->>'accuracy_pct')::numeric<>66.67 OR totals->'daily'->>'completed_attempts'<>'0' OR totals->'daily'->'accuracy_pct'<>'null'::jsonb
 THEN RAISE EXCEPTION 'mode totals contaminated: %',totals; END IF;
 IF public.adaptive_learning_totals(v)->'exam'->>'completed_attempts'<>'0' THEN RAISE EXCEPTION 'foreign totals contaminated'; END IF;
 b:=public.adaptive_start(u,gen_random_uuid(),f,'revision');
 b:=public.adaptive_submit(u,b.id,0,'123',decode('ffffffffffffffffffffffff','hex'),B'000',B'111');
 IF public.adaptive_revision_improvement(u,b.id)->>'reason'<>'no_linked_baseline' THEN RAISE EXCEPTION 'fabricated baseline'; END IF;
 IF (SELECT score_milli FROM public.adaptive_attempts WHERE id=a.id)<>a.score_milli THEN RAISE EXCEPTION 'original score changed'; END IF;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
DO $$ BEGIN
 BEGIN PERFORM public.adaptive_learning_totals('73000000-0000-0000-0000-000000000001'); RAISE EXCEPTION 'direct totals exposed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_revision_improvement('73000000-0000-0000-0000-000000000001',gen_random_uuid()); RAISE EXCEPTION 'direct comparison exposed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
ROLLBACK;
SELECT 'PHASE7_IMPROVEMENT_METRICS_OK' AS result;
