\set ON_ERROR_STOP on
\ir phase8-student-overview.sql
BEGIN;
INSERT INTO auth.users(id) VALUES ('81000000-0000-0000-0000-000000000001'),('81000000-0000-0000-0000-000000000002');
INSERT INTO adaptive_private.legacy_answer_evidence(legacy_id,user_id,question_id,is_correct,answered_at)
 VALUES (810001,'81000000-0000-0000-0000-000000000001','p8-q1',true,now());
INSERT INTO adaptive_private.legacy_run_evidence(legacy_id,user_id,total_questions,answered,correct,completed_at)
 VALUES (810001,'81000000-0000-0000-0000-000000000001',10,9,8,now());
SET LOCAL ROLE service_role;
DO $$
DECLARE u uuid:='81000000-0000-0000-0000-000000000001'; v uuid:='81000000-0000-0000-0000-000000000002';
 f bigint; f2 bigint; a public.adaptive_attempts; b public.adaptive_attempts; j jsonb; r jsonb;
 body jsonb:='{"setId":"p8-student","level":"medium","rev":1,"questions":[{"id":"p8-q1","question":"Synthetic first","options":["A","B","C","D"],"correct_option_id":0},{"id":"p8-q2","question":"Synthetic second","options":["A","B","C","D"],"correct_option_id":1},{"id":"p8-q3","question":"Synthetic third","options":["A","B","C","D"],"correct_option_id":2}]}';
BEGIN
 j:=public.adaptive_student_overview(v);
 IF j->'historical_unique'->>'unique_presented'<>'0' OR j->'recent_30d'->'last_completed_at'<>'null'::jsonb
 OR j->'mode_totals'->'exam'->'accuracy_pct'<>'null'::jsonb OR j->'recent_linked_revision'->'selected_subset_accuracy_pct'<>'null'::jsonb
 THEN RAISE EXCEPTION 'empty overview inaccurate: %',j; END IF;
 BEGIN PERFORM public.adaptive_student_overview(gen_random_uuid()); RAISE EXCEPTION 'unknown owner allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 f:=public.adaptive_publish_free_bank(body,'standard',600,1000,250);
 a:=public.adaptive_start(u,gen_random_uuid(),f,'exam');
 a:=public.adaptive_submit(u,a.id,0,'203',decode(repeat('ffffffff',3),'hex'),B'000',B'101');
 b:=public.adaptive_start(u,gen_random_uuid(),f,'exam');
 b:=public.adaptive_submit(u,b.id,0,'203',decode(repeat('ffffffff',3),'hex'),B'000',B'101');
 -- A pending attempt must not affect completed evidence.
 PERFORM public.adaptive_start(u,gen_random_uuid(),f,'exam');
 j:=public.adaptive_student_overview(u);
 IF j->'historical_unique'->>'unique_presented'<>'3' OR j->'historical_unique'->>'unique_answered'<>'2'
 OR j->'historical_unique'->>'latest_answer_correct'<>'1' OR j->'notebook'->>'repeated_unresolved'<>'1'
 OR j->'mode_totals'->'exam'->>'completed_attempts'<>'2' OR j->'recent_30d'->>'question_opportunities'<>'6'
 OR j->'legacy_claims'->>'answer_claims'<>'1' OR j->'legacy_claims'->>'run_claims'<>'1' OR j->'legacy_claims'->>'server_scored'<>'false'
 THEN RAISE EXCEPTION 'certified/legacy separation failed: %',j; END IF;
 FOR i IN 1..2 LOOP
   b:=public.adaptive_attempt_revision(u,gen_random_uuid(),a.id,'both',ARRAY[f]);
   b:=public.adaptive_submit(u,b.id,0,'12',decode(repeat('ffffffff',2),'hex'),B'00',B'11');
 END LOOP;
 j:=public.adaptive_student_overview(u);
 IF j->'historical_unique'->>'unique_answered'<>'3' OR j->'historical_unique'->>'latest_answer_correct'<>'3'
 OR j->'notebook'->>'mastered'<>'1' OR j->'notebook'->>'unresolved'<>'0'
 OR j->'mode_totals'->'exam'->>'correct'<>'2' OR j->'mode_totals'->'revision'->>'correct'<>'4'
 OR j->'recent_linked_revision'->>'matched_opportunities'<>'4' OR j->'recent_linked_revision'->>'corrected_wrong'<>'2'
 OR j->'recent_linked_revision'->>'corrected_unanswered'<>'2' OR (j->'recent_linked_revision'->>'selected_subset_accuracy_pct')::numeric<>100
 THEN RAISE EXCEPTION 'revision/mastery/unique mismatch: %',j; END IF;
 PERFORM public.adaptive_notebook_set(u,'p8-q1','remove');
 j:=public.adaptive_student_overview(u);
 IF j->'notebook'->>'removed'<>'1' OR j->'notebook'->>'mastered'<>'0' OR j->'historical_unique'->>'latest_answer_correct'<>'3'
 THEN RAISE EXCEPTION 'removal altered history: %',j; END IF;
 f2:=public.adaptive_publish_free_bank(jsonb_set(jsonb_set(body,'{rev}','2'),'{questions,0,correct_option_id}','1'),'standard',600,1000,250);
 j:=public.adaptive_student_overview(u);
 IF j->'historical_unique'->>'latest_registered_version_answered'<>'2' OR j->'historical_unique'->>'latest_registered_version_correct'<>'2'
 OR j->'historical_unique'->>'unique_answered'<>'3' THEN RAISE EXCEPTION 'version change reinterpreted history: %',j; END IF;
 r:=public.adaptive_student_overview(v);
 IF r->'recent_30d'->>'completed_attempts'<>'0' OR r->'legacy_claims'->>'answer_claims'<>'0' OR r->'notebook'->>'unique_mistakes'<>'0'
 THEN RAISE EXCEPTION 'foreign overview contamination: %',r; END IF;
 IF j::text LIKE '%p8-q1%' OR j::text LIKE '%Synthetic first%' OR j ? 'user_id' THEN RAISE EXCEPTION 'private detail exposed'; END IF;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
DO $$ BEGIN
 BEGIN PERFORM public.adaptive_student_overview('81000000-0000-0000-0000-000000000001'); RAISE EXCEPTION 'direct student analytics RPC exposed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SET LOCAL ROLE anon;
DO $$ BEGIN
 BEGIN PERFORM public.adaptive_student_overview('81000000-0000-0000-0000-000000000001'); RAISE EXCEPTION 'anonymous student analytics RPC exposed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
ROLLBACK;
SELECT 'PHASE8_STUDENT_OVERVIEW_SQL_OK' AS result;
