-- Disposable DB only. Use the notebook fixture with the release write guard and popup migration.
BEGIN;
INSERT INTO auth.users(id) VALUES('65000000-0000-0000-0000-000000000001'),('65000000-0000-0000-0000-000000000002');
UPDATE adaptive_private.release_control SET writes_enabled=true, activated_at=clock_timestamp() WHERE singleton;
SET LOCAL ROLE service_role;
DO $$
DECLARE u uuid:='65000000-0000-0000-0000-000000000001'; v uuid:='65000000-0000-0000-0000-000000000002';
 bank bigint; a public.adaptive_attempts; j jsonb; r uuid:=gen_random_uuid(); next_id uuid:=gen_random_uuid();
BEGIN
 bank:=public.adaptive_publish_free_bank('{"setId":"drill-free","level":"medium","rev":1,"questions":[{"id":"drill-q","question":"Demo","options":["A","B","C","D"],"correct_option_id":0,"explanation":"Synthetic explanation"}]}','standard',60,1000,0);
 a:=public.adaptive_start(u,gen_random_uuid(),bank,'exam');
 a:=public.adaptive_submit(u,a.id,0,'2',decode('ffffffff','hex'),B'0',B'1');
 PERFORM public.adaptive_notebook_set(u,'drill-q','keep');
 j:=public.adaptive_notebook_drill(u,'drill-q',ARRAY[bank],NULL,NULL,NULL,NULL);
 IF j->>'question'<>'Demo' OR j ?| ARRAY['correct_slot','explanation','correct_option_id'] OR jsonb_array_length(j->'options')<>4 THEN RAISE EXCEPTION 'bad preview'; END IF;
 BEGIN PERFORM public.adaptive_notebook_drill(v,'drill-q',ARRAY[bank],1,NULL,r,2); RAISE EXCEPTION 'foreign accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_notebook_drill(u,'drill-q',ARRAY[]::bigint[],1,NULL,r,2); RAISE EXCEPTION 'no public proof'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_notebook_drill(u,'drill-q',ARRAY[bank],2,NULL,r,2); RAISE EXCEPTION 'old question'; EXCEPTION WHEN SQLSTATE 'PT409' THEN NULL; END;
 j:=public.adaptive_notebook_drill(u,'drill-q',ARRAY[bank],1,NULL,r,2);
 IF j->>'mastered' IS DISTINCT FROM 'false' OR j->>'explanation' IS DISTINCT FROM 'Synthetic explanation' THEN RAISE EXCEPTION 'bad feedback %',j; END IF;
 PERFORM public.adaptive_notebook_drill(u,'drill-q',ARRAY[bank],1,NULL,r,2);
 j:=public.adaptive_notebook_filtered(u,NULL,'active',NULL,20,NULL,NULL,NULL,false,NULL,'{}');
 IF j#>>'{items,0,wrong_count}' IS DISTINCT FROM '2' OR j#>>'{totals,repeated}' IS DISTINCT FROM '1' THEN RAISE EXCEPTION 'duplicate %',j; END IF;
 BEGIN PERFORM public.adaptive_notebook_drill(u,'drill-q',ARRAY[bank],1,NULL,next_id,1); RAISE EXCEPTION 'stale tab'; EXCEPTION WHEN SQLSTATE 'PT409' THEN NULL; END;
 j:=public.adaptive_notebook_drill(u,'drill-q',ARRAY[bank],1,r,next_id,1);
 IF j->>'mastered' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'retry'; END IF;
 j:=public.adaptive_notebook_filtered(u,NULL,'active',NULL,20,NULL,NULL,NULL,false,NULL,'{}');
 IF j->'items'<>'[]' OR j->'totals' IS DISTINCT FROM '{"active":0,"repeated":0,"mastered":1}'::jsonb THEN RAISE EXCEPTION 'not cleared %',j; END IF;
 j:=public.adaptive_notebook_filtered(u,NULL,'mastered',NULL,20,NULL,NULL,NULL,false,NULL,'{}');
 IF j#>>'{items,0,revision_correct_count}' IS DISTINCT FROM '2' THEN RAISE EXCEPTION 'not mastered %',j; END IF;
 IF (SELECT count(*) FROM public.adaptive_attempts WHERE user_id=u)<>1 OR (SELECT correct FROM public.adaptive_attempts WHERE id=a.id)<>0 THEN RAISE EXCEPTION 'affected exam'; END IF;
 a:=public.adaptive_start(u,gen_random_uuid(),bank,'exam');
 PERFORM public.adaptive_submit(u,a.id,0,'2',decode('ffffffff','hex'),B'0',B'1');
 IF (SELECT mastered FROM adaptive_private.notebook_learning(u,NULL) WHERE stable_id='drill-q') THEN RAISE EXCEPTION 'new wrong must reopen'; END IF;
 PERFORM public.adaptive_notebook_set(u,'drill-q','remove');
 BEGIN PERFORM public.adaptive_notebook_drill(u,'drill-q',ARRAY[bank],1,next_id,r,2); RAISE EXCEPTION 'removed accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 PERFORM public.adaptive_notebook_set(u,'drill-q','restore');
END $$;
RESET ROLE;
UPDATE adaptive_private.release_control SET writes_enabled=false;
SET LOCAL ROLE service_role;
DO $$
BEGIN
 PERFORM public.adaptive_notebook_drill(user_id,stable_id,ARRAY[(SELECT id FROM adaptive_private.bank_versions WHERE set_id='drill-free')],1,request_id,gen_random_uuid(),1)
 FROM adaptive_private.notebook_drills WHERE stable_id='drill-q';
 RAISE EXCEPTION 'pause ignored';
EXCEPTION WHEN SQLSTATE 'PT503' THEN NULL;
END $$;
SET LOCAL ROLE authenticated;
DO $$
BEGIN
 PERFORM public.adaptive_notebook_drill(gen_random_uuid(),'drill-q',NULL,NULL,NULL,NULL,NULL);
 RAISE EXCEPTION 'client access';
EXCEPTION WHEN insufficient_privilege THEN NULL;
END $$;
ROLLBACK;
