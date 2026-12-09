\set ON_ERROR_STOP on
\ir phase7-priority.sql
BEGIN;
INSERT INTO auth.users(id) VALUES ('74000000-0000-0000-0000-000000000001'),('74000000-0000-0000-0000-000000000002');
INSERT INTO public.passes VALUES ('74000000-0000-0000-0000-000000000001',now()-interval '1 hour',now()+interval '1 hour');
INSERT INTO public.mcq_papers(set_id,level,access,status,rev,body) VALUES ('p7-priority-paid','medium','paid','live',1,'{"setId":"p7-priority-paid","level":"medium","rev":1,"questions":[{"id":"p7-priority-paid-q","question":"Synthetic paid","options":["A","B","C","D"],"correct_option_id":0}]}');
SET LOCAL ROLE service_role;
DO $$
DECLARE u uuid:='74000000-0000-0000-0000-000000000001'; v uuid:='74000000-0000-0000-0000-000000000002';
 f bigint; f2 bigint; g bigint; a public.adaptive_attempts; b public.adaptive_attempts; j jsonb; req uuid:=gen_random_uuid();
 body jsonb:='{"setId":"p7-priority","level":"medium","rev":1,"questions":[{"id":"p7-priority-repeat","question":"Synthetic repeated","options":["A","B","C","D"],"correct_option_id":0},{"id":"p7-priority-single","question":"Synthetic single","options":["A","B","C","D"],"correct_option_id":0},{"id":"p7-priority-skip","question":"Synthetic skipped","options":["A","B","C","D"],"correct_option_id":0},{"id":"p7-priority-removed","question":"Synthetic removed","options":["A","B","C","D"],"correct_option_id":0},{"id":"p7-priority-right","question":"Synthetic right","options":["A","B","C","D"],"correct_option_id":0}]}';
BEGIN
 f:=public.adaptive_publish_free_bank(body,'standard',600,1000,250);
 a:=public.adaptive_start(u,gen_random_uuid(),f,'exam');
 a:=public.adaptive_submit(u,a.id,0,'22021',decode(repeat('ffffffff',5),'hex'),B'00000',B'11011');
 a:=public.adaptive_start(u,gen_random_uuid(),f,'exam');
 a:=public.adaptive_submit(u,a.id,0,'21011',decode(repeat('ffffffff',5),'hex'),B'00000',B'11011');
 PERFORM public.adaptive_notebook_set(u,'p7-priority-removed','remove');
 j:=public.adaptive_priority_sources(u,req,3,true);
 IF jsonb_array_length(j)<>1 OR j->0->>'setId'<>'p7-priority' THEN RAISE EXCEPTION 'source discovery incorrect %',j; END IF;
 IF public.adaptive_priority_sources(v,req,3,true)<>'[]'::jsonb THEN RAISE EXCEPTION 'foreign candidate leak'; END IF;
 BEGIN PERFORM public.adaptive_priority_start(u,req,3,true,ARRAY[]::bigint[]); RAISE EXCEPTION 'missing free proof allowed'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 a:=public.adaptive_priority_start(u,req,3,true,ARRAY[f]);
 j:=public.adaptive_resume(u,a.id,ARRAY[f]);
 IF a.mode<>'revision' OR a.question_count<>3 OR j->'questions'->0->>'id'<>'p7-priority-repeat' OR j->'questions'->1->>'id'<>'p7-priority-single' OR j->'questions'->2->>'id'<>'p7-priority-skip' THEN RAISE EXCEPTION 'priority order wrong %',j; END IF;
 b:=public.adaptive_priority_start(u,req,3,true,ARRAY[f]);
 IF a.id<>b.id THEN RAISE EXCEPTION 'priority replay changed'; END IF;
 BEGIN PERFORM public.adaptive_priority_start(u,req,2,true,ARRAY[f]); RAISE EXCEPTION 'changed count replay allowed'; EXCEPTION WHEN SQLSTATE 'PT409' THEN NULL; END;
 BEGIN PERFORM public.adaptive_priority_start(u,req,3,false,ARRAY[f]); RAISE EXCEPTION 'changed skip policy replay allowed'; EXCEPTION WHEN SQLSTATE 'PT409' THEN NULL; END;
 BEGIN PERFORM public.adaptive_priority_start(v,req,3,true,ARRAY[f]); RAISE EXCEPTION 'foreign start allowed'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 b:=public.adaptive_priority_start(u,gen_random_uuid(),50,false,ARRAY[f]);
 IF b.question_count<>2 THEN RAISE EXCEPTION 'skipped-only filter failed'; END IF;
 BEGIN PERFORM public.adaptive_start(u,gen_random_uuid(),a.bank_version_id,'exam'); RAISE EXCEPTION 'priority exam mode allowed'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 -- Version changed: never silently practise the new unobserved version.
 body:=jsonb_set(jsonb_set(body,'{rev}','2'),'{questions,0,correct_option_id}','1');
 f2:=public.adaptive_publish_free_bank(body,'standard',600,1000,250);
 b:=public.adaptive_priority_start(u,gen_random_uuid(),20,true,ARRAY[f2]);
 j:=public.adaptive_resume(u,b.id,ARRAY[f2]);
 IF b.question_count<>2 OR j->'questions'->0->>'id'<>'p7-priority-single' OR j->'questions'->1->>'id'<>'p7-priority-skip' THEN RAISE EXCEPTION 'stale version or removal filter failed'; END IF;
 IF (SELECT count(*) FROM public.adaptive_attempts WHERE user_id=u AND mode='exam')<>2 THEN RAISE EXCEPTION 'exam totals changed'; END IF;
 -- Two certified same-version corrections remove the mastered item from auto priority.
 FOR i IN 1..2 LOOP
 b:=public.adaptive_notebook_retry(u,gen_random_uuid(),ARRAY['p7-priority-single'],ARRAY[f2]);
 b:=public.adaptive_submit(u,b.id,0,'1',decode('ffffffff','hex'),B'0',B'1');
 END LOOP;
 IF EXISTS(SELECT 1 FROM adaptive_private.priority_candidates(u,true) WHERE stable_id='p7-priority-single') THEN RAISE EXCEPTION 'mastered item still eligible'; END IF;
 b:=public.adaptive_priority_start(u,gen_random_uuid(),20,true,ARRAY[f2]);
 b:=public.adaptive_submit(u,b.id,0,'1',decode('ffffffff','hex'),B'0',B'1');
 IF EXISTS(SELECT 1 FROM adaptive_private.priority_candidates(u,true) WHERE stable_id='p7-priority-skip') THEN RAISE EXCEPTION 'resolved skip still eligible'; END IF;
 g:=public.adaptive_sync_gated_bank('p7-priority-paid','medium');
 b:=public.adaptive_start(u,gen_random_uuid(),g,'exam');
 b:=public.adaptive_submit(u,b.id,0,'2',decode('ffffffff','hex'),B'0',B'1');
 b:=public.adaptive_priority_start(u,gen_random_uuid(),20,true,ARRAY[f2]);
 IF b.question_count<>1 OR public.adaptive_resume(u,b.id,ARRAY[f2])->'questions'->0->>'id'<>'p7-priority-paid-q' THEN RAISE EXCEPTION 'paid priority failed'; END IF;
END $$;
RESET ROLE;
UPDATE public.passes SET ends_at=now()-interval '1 second' WHERE user_id='74000000-0000-0000-0000-000000000001';
SET LOCAL ROLE service_role;
DO $$ DECLARE u uuid:='74000000-0000-0000-0000-000000000001'; BEGIN
 BEGIN PERFORM public.adaptive_priority_start(u,gen_random_uuid(),20,true,ARRAY[]::bigint[]); RAISE EXCEPTION 'expired priority allowed'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
DO $$ BEGIN
 BEGIN PERFORM public.adaptive_priority_sources('74000000-0000-0000-0000-000000000001',gen_random_uuid(),20,true); RAISE EXCEPTION 'browser source discovery exposed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_priority_start('74000000-0000-0000-0000-000000000001',gen_random_uuid(),20,true,ARRAY[]::bigint[]); RAISE EXCEPTION 'browser start exposed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
ROLLBACK;
SELECT 'PHASE7_PRIORITY_SELECTION_OK' AS result;
