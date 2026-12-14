\set ON_ERROR_STOP on
\ir phase8-student-detail.sql
BEGIN;
INSERT INTO auth.users(id) VALUES ('82000000-0000-0000-0000-000000000001'),('82000000-0000-0000-0000-000000000002');
INSERT INTO public.topics(id,parent_id,kind) VALUES ('p8-period',NULL,'period'),('p8-writer','p8-period','writer'),('p8-topic','p8-writer','work');
SET LOCAL ROLE service_role;
DO $$
DECLARE u uuid:='82000000-0000-0000-0000-000000000001'; v uuid:='82000000-0000-0000-0000-000000000002';
 f bigint; f2 bigint; a public.adaptive_attempts; b public.adaptive_attempts; j jsonb; g jsonb;
 body jsonb:='{"setId":"p8-detail","level":"medium","rev":1,"questions":[{"id":"p8-detail-q1","question":"Synthetic first","options":["A","B","C","D"],"correct_option_id":0,"topicId":"p8-topic"},{"id":"p8-detail-q2","question":"Synthetic second","options":["A","B","C","D"],"correct_option_id":0,"topicId":"p8-topic"},{"id":"p8-detail-q3","question":"Synthetic third","options":["A","B","C","D"],"correct_option_id":0,"topicId":"p8-topic"},{"id":"p8-detail-q4","question":"Synthetic unknown","options":["A","B","C","D"],"correct_option_id":0,"topicId":"unknown-p8"}]}';
BEGIN
 j:=public.adaptive_student_detail(v,'exam');
 IF jsonb_array_length(j->'trend_utc_28d')<>28 OR j->'trend_utc_28d'->0->'accuracy_pct'<>'null'::jsonb
 OR j->'timing'->'mean_ms'<>'null'::jsonb OR j->'taxonomy'->'topic'->>'group_count'<>'0' OR j->>'coverage_available'<>'false' THEN RAISE EXCEPTION 'empty detail invalid %',j; END IF;
 BEGIN PERFORM public.adaptive_student_detail(u,'all'); RAISE EXCEPTION 'invalid mode accepted'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 BEGIN PERFORM public.adaptive_student_detail(gen_random_uuid(),'exam'); RAISE EXCEPTION 'unknown user accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 f:=public.adaptive_publish_free_bank(body,'standard',600,1000,250);
 a:=public.adaptive_start(u,gen_random_uuid(),f,'exam');
 a:=public.adaptive_submit(u,a.id,0,'2000',decode('000003e8ffffffffffffffffffffffff','hex'),B'0000',B'1000');
 b:=public.adaptive_start(u,gen_random_uuid(),f,'exam');
 b:=public.adaptive_submit(u,b.id,0,'2000',decode('000007d0ffffffffffffffffffffffff','hex'),B'0000',B'1000');
 j:=public.adaptive_student_detail(u,'exam');
 g:=j->'taxonomy'->'topic'->'groups'->0;
 IF g->>'unique_answered'<>'1' OR g->>'assessment'<>'insufficient' OR g->>'answered'<>'2' THEN RAISE EXCEPTION 'repeat inflated evidence %',g; END IF;
 b:=public.adaptive_start(u,gen_random_uuid(),f,'exam');
 b:=public.adaptive_submit(u,b.id,0,'1212',decode('0000000000000bb8ffffffff00000fa0','hex'),B'0000',B'1111');
 PERFORM public.adaptive_start(u,gen_random_uuid(),f,'exam');
 j:=public.adaptive_student_detail(u,'exam');
 g:=j->'taxonomy'->'topic'->'groups'->0;
 IF g->>'group_id'<>'p8-topic' OR g->>'unique_answered'<>'3' OR g->>'latest_correct'<>'2' OR g->>'assessment'<>'needs_practice'
 OR g->>'opportunities'<>'9' OR g->>'answered'<>'5' OR g->>'unanswered'<>'4' OR g->>'correct'<>'2' THEN RAISE EXCEPTION 'topic metric invalid %',g; END IF;
 IF j->'taxonomy'->'writer'->'groups'->0->>'group_id'<>'p8-writer' OR j->'taxonomy'->'period'->'groups'->0->>'group_id'<>'p8-period'
 OR j->'taxonomy'->'topic'->'untagged'->>'opportunities'<>'3' THEN RAISE EXCEPTION 'canonical groups invalid %',j; END IF;
 IF j->'timing'->>'answered_slots'<>'6' OR j->'timing'->>'recorded_slots'<>'5' OR j->'timing'->>'unknown_slots'<>'1' OR (j->'timing'->>'mean_ms')::numeric<>2000
 OR j->'trend_utc_28d'->27->>'completed_attempts'<>'3' OR j->'trend_utc_28d'->27->>'opportunities'<>'12'
 OR jsonb_array_length(j->'same_bank_exam_pairs')<>2 OR (j->'same_bank_exam_pairs'->0->>'gain_pp')::numeric<>50 THEN RAISE EXCEPTION 'timing/trend/comparison invalid %',j; END IF;
 b:=public.adaptive_attempt_revision(u,gen_random_uuid(),b.id,'wrong',ARRAY[f]);
 b:=public.adaptive_submit(u,b.id,0,'11',decode('ffffffffffffffff','hex'),B'00',B'11');
 j:=public.adaptive_student_detail(u,'revision');
 IF j->'timing'->>'unknown_slots'<>'2' OR j->'timing'->'mean_ms'<>'null'::jsonb OR j->'same_bank_exam_pairs'<>'[]'::jsonb THEN RAISE EXCEPTION 'revision/timing separation failed %',j; END IF;
 f2:=public.adaptive_publish_free_bank(jsonb_set(jsonb_set(body,'{rev}','2'),'{questions,0,correct_option_id}','1'),'standard',600,1000,250);
 b:=public.adaptive_start(u,gen_random_uuid(),f2,'exam');
 b:=public.adaptive_submit(u,b.id,0,'2111',decode(repeat('ffffffff',4),'hex'),B'0000',B'1111');
 j:=public.adaptive_student_detail(u,'exam');
 IF jsonb_array_length(j->'same_bank_exam_pairs')<>2 OR j->'taxonomy'->'topic'->'groups'->0->>'assessment'<>'strength' THEN RAISE EXCEPTION 'version comparison or latest accuracy wrong %',j; END IF;
 IF j::text LIKE '%p8-detail-q%' OR j::text LIKE '%Synthetic first%' OR j ? 'user_id' THEN RAISE EXCEPTION 'private metadata leaked'; END IF;
 IF public.adaptive_student_detail(v,'exam')->'taxonomy'->'topic'->>'group_count'<>'0' THEN RAISE EXCEPTION 'foreign data leaked'; END IF;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
DO $$ BEGIN
 BEGIN PERFORM public.adaptive_student_detail('82000000-0000-0000-0000-000000000001','exam'); RAISE EXCEPTION 'direct student detail allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
ROLLBACK;
SELECT 'PHASE8_STUDENT_DETAIL_SQL_OK' AS result;
