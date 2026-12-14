\set ON_ERROR_STOP on
\ir phase7-instant.sql
BEGIN;
INSERT INTO auth.users(id) VALUES ('75000000-0000-0000-0000-000000000001'),('75000000-0000-0000-0000-000000000002');
SET LOCAL ROLE service_role;
DO $$
DECLARE u uuid:='75000000-0000-0000-0000-000000000001'; v uuid:='75000000-0000-0000-0000-000000000002';
 f bigint; g bigint; a public.adaptive_attempts; b public.adaptive_attempts; req uuid:=gen_random_uuid(); j jsonb; idx integer; saved integer;
 body jsonb:='{"setId":"iq-test-daily","bankId":"test-daily","level":"easy","rev":1,"questions":[{"id":"p7-instant-one","question":"Synthetic first","options":["A","B","C","D"],"correct_option_id":0,"explanation":"Synthetic reason"},{"id":"p7-instant-two","question":"Synthetic second","options":["A","B","C","D"],"correct_option_id":0},{"id":"p7-instant-three","question":"Synthetic third","options":["A","B","C","D"],"correct_option_id":0}]}';
BEGIN
 f:=public.adaptive_publish_free_bank(body,'standard',300,1000,0);
 BEGIN PERFORM public.adaptive_instant_start(u,req,'iq-test-daily','easy',3,ARRAY[]::bigint[]); RAISE EXCEPTION 'untrusted source allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 a:=public.adaptive_instant_start(u,req,'iq-test-daily','easy',3,ARRAY[f]);
 b:=public.adaptive_instant_start(u,req,'iq-test-daily','easy',3,ARRAY[f]);
 IF a.id<>b.id OR a.mode<>'daily' OR a.question_count<>3 THEN RAISE EXCEPTION 'start replay failed'; END IF;
 BEGIN PERFORM public.adaptive_instant_start(u,req,'iq-test-daily','easy',2,ARRAY[f]); RAISE EXCEPTION 'changed replay allowed'; EXCEPTION WHEN SQLSTATE 'PT409' THEN NULL; END;
 j:=public.adaptive_instant_resume(u,a.id,ARRAY[f]);
 IF j->'feedback'<>'[]'::jsonb OR jsonb_array_length(j->'questions')<>3 OR j->'questions'->0 ? 'correct_option_id' OR j->'questions'->0 ? 'explanation' THEN RAISE EXCEPTION 'unanswered feedback leaked'; END IF;
 BEGIN PERFORM public.adaptive_instant_resume(v,a.id,ARRAY[f]); RAISE EXCEPTION 'foreign resume'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_instant_answer(v,a.id,0,1,2,ARRAY[f]); RAISE EXCEPTION 'foreign answer'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 j:=public.adaptive_instant_answer(u,a.id,0,1,2,ARRAY[f]);
 IF j->>'correct_slot'<>'1' OR j->>'selected_slot'<>'2' OR j->'attempt'->>'answers'<>'200' THEN RAISE EXCEPTION 'canonical feedback failed %',j; END IF;
 j:=public.adaptive_instant_answer(u,a.id,0,1,2,ARRAY[f]);
 IF j->'attempt'->>'state_version'<>'1' THEN RAISE EXCEPTION 'answer replay duplicated'; END IF;
 BEGIN PERFORM public.adaptive_instant_answer(u,a.id,1,1,1,ARRAY[f]); RAISE EXCEPTION 'answer change allowed'; EXCEPTION WHEN SQLSTATE 'PT409' THEN NULL; END;
 BEGIN PERFORM public.adaptive_checked_action(u,a.id,ARRAY[f],'submit',1,'111',decode(repeat('ffffffff',3),'hex'),B'000',B'111'); RAISE EXCEPTION 'generic submit bypass'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 j:=public.adaptive_instant_resume(u,a.id,ARRAY[f]);
 IF jsonb_array_length(j->'feedback')<>1 OR j->'feedback'->0->>'index'<>'1' THEN RAISE EXCEPTION 'restored feedback incorrect'; END IF;
 j:=public.adaptive_instant_answer(u,a.id,1,2,1,ARRAY[f]);
 a:=public.adaptive_instant_finish(u,a.id,2,ARRAY[f]);
 b:=public.adaptive_instant_finish(u,a.id,2,ARRAY[f]);
 IF a.id<>b.id OR a.answered<>2 OR a.correct<>1 OR a.score_milli<>1000 OR a.answers<>'210' THEN RAISE EXCEPTION 'early finish score incorrect'; END IF;
 j:=public.adaptive_attempt_revision_options(u,a.id,ARRAY[f]);
 IF j->>'wrong'<>'1' OR j->>'unanswered'<>'1' THEN RAISE EXCEPTION 'daily revision counts incorrect'; END IF;
 b:=public.adaptive_attempt_revision(u,gen_random_uuid(),a.id,'both',ARRAY[f]);
 IF b.mode<>'revision' OR b.question_count<>2 THEN RAISE EXCEPTION 'daily revision failed'; END IF;
 IF public.adaptive_learning_totals(u)->'daily'->>'completed_attempts'<>'1' OR public.adaptive_learning_totals(u)->'exam'->>'completed_attempts'<>'0' THEN RAISE EXCEPTION 'daily mixed exam statistics'; END IF;
 IF (SELECT count(*) FROM adaptive_private.priority_candidates(u,true))<>2 THEN RAISE EXCEPTION 'daily priority evidence missing'; END IF;
 BEGIN PERFORM public.adaptive_instant_answer(u,a.id,3,3,1,ARRAY[f]); RAISE EXCEPTION 'completed answer allowed'; EXCEPTION WHEN SQLSTATE 'PT409' THEN NULL; END;
 BEGIN PERFORM public.adaptive_instant_resume(u,a.id,ARRAY[]::bigint[]); RAISE EXCEPTION 'missing current proof allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 g:=public.adaptive_publish_free_bank(jsonb_set(body,'{rev}','2'),'standard',300,1000,0);
 IF public.adaptive_instant_resume(u,a.id,ARRAY[g])->'attempt'->>'answers'<>'210' THEN RAISE EXCEPTION 'immutable replay changed'; END IF;
END $$;
-- A real source shape used by Chaucer: two-option True/False questions.
DO $$
DECLARE u uuid:='75000000-0000-0000-0000-000000000001'; f bigint; a public.adaptive_attempts; b public.adaptive_attempts; j jsonb;
BEGIN
 f:=public.adaptive_publish_free_bank('{"setId":"iq-test-short","level":"easy","rev":1,"questions":[{"id":"p7-short","question":"Synthetic true or false","options":["True","False"],"correct_option_id":1}]}','standard',300,1000,0);
 a:=public.adaptive_instant_start(u,gen_random_uuid(),'iq-test-short','easy',1,ARRAY[f]);
 j:=public.adaptive_instant_resume(u,a.id,ARRAY[f]);
 IF jsonb_array_length(j->'questions'->0->'options')<>2 THEN RAISE EXCEPTION 'short source altered'; END IF;
 BEGIN PERFORM public.adaptive_instant_answer(u,a.id,0,1,3,ARRAY[f]); RAISE EXCEPTION 'invalid short slot accepted'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 j:=public.adaptive_instant_answer(u,a.id,0,1,1,ARRAY[f]);
 IF j->>'correct_slot'<>'2' THEN RAISE EXCEPTION 'short answer changed'; END IF;
 a:=public.adaptive_instant_finish(u,a.id,1,ARRAY[f]);
 b:=public.adaptive_attempt_revision(u,gen_random_uuid(),a.id,'wrong',ARRAY[f]);
 BEGIN PERFORM public.adaptive_checked_action(u,b.id,ARRAY[f],'submit',0,'3',decode('ffffffff','hex'),B'0',B'1'); RAISE EXCEPTION 'invalid revision short slot accepted'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 j:=public.adaptive_checked_action(u,b.id,ARRAY[f],'submit',0,'2',decode('ffffffff','hex'),B'0',B'1');
 IF j->>'correct'<>'1' THEN RAISE EXCEPTION 'short revision score mismatch'; END IF;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
DO $$ BEGIN
 BEGIN PERFORM public.adaptive_instant_answer('75000000-0000-0000-0000-000000000001',gen_random_uuid(),0,1,1,ARRAY[]::bigint[]); RAISE EXCEPTION 'direct browser answer'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_instant_resume('75000000-0000-0000-0000-000000000001',gen_random_uuid(),ARRAY[]::bigint[]); RAISE EXCEPTION 'direct browser resume'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
ROLLBACK;
SELECT 'PHASE7_INSTANT_SQL_OK' AS result;
