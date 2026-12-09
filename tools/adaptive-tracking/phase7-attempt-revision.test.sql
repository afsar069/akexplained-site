\set ON_ERROR_STOP on
-- Run after the isolated P6 suite. Only disposable PostgreSQL.
\ir phase7-attempt-revision.sql
BEGIN;
INSERT INTO auth.users(id) VALUES ('71000000-0000-0000-0000-000000000001'),('71000000-0000-0000-0000-000000000002');
INSERT INTO public.passes VALUES ('71000000-0000-0000-0000-000000000001',now()-interval '1 hour',now()+interval '1 hour');
INSERT INTO public.mcq_papers(set_id,level,access,status,rev,body) VALUES ('p7-paid','medium','paid','live',1,'{"setId":"p7-paid","level":"medium","rev":1,"questions":[{"id":"p7-paid-q","question":"Synthetic paid","options":["A","B","C","D"],"correct_option_id":0}]}');
SET LOCAL ROLE service_role;
DO $$
DECLARE u uuid:='71000000-0000-0000-0000-000000000001'; v uuid:='71000000-0000-0000-0000-000000000002';
 f bigint; g bigint; f2 bigint; parent public.adaptive_attempts; other public.adaptive_attempts; a public.adaptive_attempts; b public.adaptive_attempts;
 req uuid:=gen_random_uuid(); j jsonb; body jsonb:='{"setId":"p7-free","level":"medium","rev":1,"questions":[{"id":"p7-q1","question":"Synthetic wrong","options":["A","B","C","D"],"correct_option_id":0},{"id":"p7-q2","question":"Synthetic skipped","options":["A","B","C","D"],"correct_option_id":1},{"id":"p7-q3","question":"Synthetic right","options":["A","B","C","D"],"correct_option_id":2}]}';
BEGIN
 f:=public.adaptive_publish_free_bank(body,'standard',600,1000,250);
 g:=public.adaptive_sync_gated_bank('p7-paid','medium');
 parent:=public.adaptive_start(u,gen_random_uuid(),f,'exam');
 BEGIN PERFORM public.adaptive_attempt_revision_options(u,parent.id,ARRAY[f]); RAISE EXCEPTION 'incomplete parent allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 parent:=public.adaptive_submit(u,parent.id,0,'203',decode('ffffffffffffffffffffffff','hex'),B'000',B'101');
 j:=public.adaptive_attempt_revision_options(u,parent.id,ARRAY[f]);
 IF j->>'wrong'<>'1' OR j->>'unanswered'<>'1' OR j->>'both'<>'2' THEN RAISE EXCEPTION 'wrong options: %',j; END IF;
 BEGIN PERFORM public.adaptive_attempt_revision_options(v,parent.id,ARRAY[f]); RAISE EXCEPTION 'foreign counts'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_attempt_revision(v,req,parent.id,'both',ARRAY[f]); RAISE EXCEPTION 'foreign revision'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_attempt_revision(u,req,parent.id,'both',ARRAY[]::bigint[]); RAISE EXCEPTION 'untrusted proof'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 a:=public.adaptive_attempt_revision(u,gen_random_uuid(),parent.id,'wrong',ARRAY[f]);
 IF a.mode<>'revision' OR a.question_count<>1 OR public.adaptive_resume(u,a.id,ARRAY[f])->'questions'->0->>'id'<>'p7-q1' THEN RAISE EXCEPTION 'wrong-only selection'; END IF;
 b:=public.adaptive_attempt_revision(u,gen_random_uuid(),parent.id,'unanswered',ARRAY[f]);
 IF b.question_count<>1 OR public.adaptive_resume(u,b.id,ARRAY[f])->'questions'->0->>'id'<>'p7-q2' THEN RAISE EXCEPTION 'skip-only selection'; END IF;
 a:=public.adaptive_attempt_revision(u,req,parent.id,'both',ARRAY[f]);
 b:=public.adaptive_attempt_revision(u,req,parent.id,'both',ARRAY[f]);
 IF a.id<>b.id OR a.question_count<>2 OR a.set_id<>'attempt-revision' OR a.mode<>'revision' THEN RAISE EXCEPTION 'exact replay mismatch'; END IF;
 BEGIN PERFORM public.adaptive_attempt_revision(u,req,parent.id,'wrong',ARRAY[f]); RAISE EXCEPTION 'changed replay accepted'; EXCEPTION WHEN SQLSTATE 'PT409' THEN NULL; END;
 j:=public.adaptive_resume(u,a.id,ARRAY[f]);
 IF j->'questions'->0->>'id'<>'p7-q1' OR j->'questions'->1->>'id'<>'p7-q2' OR j->'questions'->0 ? 'correct_slot' OR j->'questions'->0 ? 'correct_option_id' OR j->'questions'->0 ? 'explanation' THEN RAISE EXCEPTION 'order or answer leak'; END IF;
 BEGIN PERFORM public.adaptive_start(u,gen_random_uuid(),a.bank_version_id,'exam'); RAISE EXCEPTION 'reserved exam accepted'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 j:=public.adaptive_checked_action(u,a.id,ARRAY[f],'submit',0,'12',decode('ffffffffffffffff','hex'),B'00',B'11');
 IF j->>'correct'<>'2' OR j->>'mode'<>'revision' THEN RAISE EXCEPTION 'revision result mismatch'; END IF;
 IF (SELECT score_milli FROM public.adaptive_attempts WHERE id=parent.id)<>parent.score_milli OR (SELECT count(*) FROM public.adaptive_attempts WHERE user_id=u AND mode='exam')<>1 THEN RAISE EXCEPTION 'exam score or count changed'; END IF;
 BEGIN PERFORM public.adaptive_attempt_revision(u,gen_random_uuid(),a.id,'both',ARRAY[f]); RAISE EXCEPTION 'perfect test retry accepted'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 other:=public.adaptive_start(u,gen_random_uuid(),g,'exam');
 other:=public.adaptive_submit(u,other.id,0,'2',decode('ffffffff','hex'),B'0',B'1');
 a:=public.adaptive_attempt_revision(u,gen_random_uuid(),other.id,'wrong',ARRAY[]::bigint[]);
 IF a.question_count<>1 OR a.mode<>'revision' THEN RAISE EXCEPTION 'paid source retry failed'; END IF;
 -- A changed question version must not silently substitute the new key.
 body:=jsonb_set(jsonb_set(body,'{rev}','2'),'{questions,0,correct_option_id}','1');
 f2:=public.adaptive_publish_free_bank(body,'standard',600,1000,250);
 BEGIN PERFORM public.adaptive_attempt_revision(u,gen_random_uuid(),parent.id,'wrong',ARRAY[f2]); RAISE EXCEPTION 'changed question retry allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 b:=public.adaptive_attempt_revision(u,gen_random_uuid(),parent.id,'unanswered',ARRAY[f2]);
 IF b.question_count<>1 THEN RAISE EXCEPTION 'unchanged exact question retry failed'; END IF;
END $$;
RESET ROLE;
UPDATE public.mcq_papers SET status='draft' WHERE set_id='p7-paid';
SET LOCAL ROLE service_role;
DO $$ DECLARE u uuid:='71000000-0000-0000-0000-000000000001'; a uuid; BEGIN
 SELECT id INTO STRICT a FROM public.adaptive_attempts WHERE user_id=u AND set_id='p7-paid' AND mode='exam';
 BEGIN PERFORM public.adaptive_attempt_revision(u,gen_random_uuid(),a,'wrong',ARRAY[]::bigint[]); RAISE EXCEPTION 'draft revision accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
DO $$ BEGIN
 BEGIN PERFORM public.adaptive_attempt_revision_options('71000000-0000-0000-0000-000000000001',gen_random_uuid(),ARRAY[]::bigint[]); RAISE EXCEPTION 'direct options RPC allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_attempt_revision('71000000-0000-0000-0000-000000000001',gen_random_uuid(),gen_random_uuid(),'both',ARRAY[]::bigint[]); RAISE EXCEPTION 'direct retry RPC allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
ROLLBACK;
SELECT 'PHASE7_IMMUTABLE_ATTEMPT_REVISION_OK' AS result;
