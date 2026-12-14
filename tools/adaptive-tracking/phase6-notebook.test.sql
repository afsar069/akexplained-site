\set ON_ERROR_STOP on
-- Run only after the isolated phase3/4 fixture; rollback all test rows.
\ir phase6-notebook.sql
BEGIN;
INSERT INTO auth.users(id) VALUES ('60000000-0000-0000-0000-000000000001'),('60000000-0000-0000-0000-000000000002');
SET LOCAL ROLE service_role;
DO $$
DECLARE u uuid:='60000000-0000-0000-0000-000000000001'; v uuid:='60000000-0000-0000-0000-000000000002';
 a public.adaptive_attempts; b public.adaptive_attempts; j jsonb; n integer; bank1 bigint; bank2 bigint;
BEGIN
 SELECT id INTO STRICT bank1 FROM adaptive_private.bank_versions WHERE set_id='free-set' AND level='medium' AND revision=1;
 SELECT id INTO STRICT bank2 FROM adaptive_private.bank_versions WHERE set_id='free-set' AND level='medium' AND revision=2;
 a:=public.adaptive_start(u,gen_random_uuid(),bank1,'exam');
 a:=public.adaptive_submit(u,a.id,0,'20',decode('ffffffffffffffff','hex'),B'00',B'10');
 -- Replay must not double-count. Unanswered q2 is not a mistake.
 a:=public.adaptive_submit(u,a.id,0,'20',decode('ffffffffffffffff','hex'),B'00',B'10');
 j:=public.adaptive_notebook(u,NULL,'active',NULL,50);
 IF jsonb_array_length(j->'items')<>1 OR j->'items'->0->>'stable_id'<>'q1' OR (j->'items'->0->>'wrong_count')::int<>1 THEN RAISE EXCEPTION 'initial notebook mismatch: %',j; END IF;
 b:=public.adaptive_start(u,gen_random_uuid(),bank2,'exam');
 b:=public.adaptive_submit(u,b.id,0,'13',decode('ffffffffffffffff','hex'),B'00',B'11');
 j:=public.adaptive_notebook(u,'free-set','active',NULL,1);
 IF j->'items'->0->>'stable_id'<>'q1' OR (j->'items'->0->>'wrong_count')::int<>2 OR j->>'next_cursor'<>'q1' THEN RAISE EXCEPTION 'version dedup or page mismatch: %',j; END IF;
 j:=public.adaptive_notebook(u,'free-set','active','q1',1);
 IF j->'items'->0->>'stable_id'<>'q2' THEN RAISE EXCEPTION 'cursor mismatch'; END IF;
 IF jsonb_array_length(public.adaptive_notebook(v,NULL,'all',NULL,50)->'items')<>0 OR jsonb_array_length(public.adaptive_notebook(u,'paid-set','all',NULL,50)->'items')<>0 THEN RAISE EXCEPTION 'owner/source leakage'; END IF;
 IF EXISTS(SELECT 1 FROM jsonb_object_keys(j->'items'->0) k WHERE k NOT IN ('stable_id','source_set','wrong_count','last_wrong','disposition')) THEN RAISE EXCEPTION 'metadata leak'; END IF;
 BEGIN PERFORM public.adaptive_notebook_set(v,'q1','remove'); RAISE EXCEPTION 'foreign override accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 PERFORM public.adaptive_notebook_set(u,'q1','remove');
 PERFORM public.adaptive_notebook_set(u,'q1','remove');
 IF jsonb_array_length(public.adaptive_notebook(u,NULL,'active',NULL,50)->'items')<>1 OR jsonb_array_length(public.adaptive_notebook(u,NULL,'removed',NULL,50)->'items')<>1 THEN RAISE EXCEPTION 'remove mismatch'; END IF;
 b:=public.adaptive_start(u,gen_random_uuid(),bank1,'exam');
 b:=public.adaptive_submit(u,b.id,0,'20',decode('ffffffffffffffff','hex'),B'00',B'10');
 j:=public.adaptive_notebook(u,NULL,'removed',NULL,50);
 IF (j->'items'->0->>'wrong_count')::int<>3 THEN RAISE EXCEPTION 'manual removal precedence or repeat count mismatch'; END IF;
 PERFORM public.adaptive_notebook_set(u,'q1','keep');
 IF jsonb_array_length(public.adaptive_notebook(u,NULL,'keep',NULL,50)->'items')<>1 THEN RAISE EXCEPTION 'keep mismatch'; END IF;
 PERFORM public.adaptive_notebook_set(u,'q1','restore');
 IF EXISTS(SELECT 1 FROM adaptive_private.notebook_overrides WHERE user_id=u) THEN RAISE EXCEPTION 'restore not sparse'; END IF;
 IF (SELECT count(*) FROM public.adaptive_attempts WHERE user_id=u AND completed_at IS NOT NULL)<>3 OR (SELECT score_milli FROM public.adaptive_attempts WHERE id=a.id) IS DISTINCT FROM a.score_milli THEN RAISE EXCEPTION 'history changed'; END IF;
 b:=public.adaptive_start(v,gen_random_uuid(),bank1,'exam');
 b:=public.adaptive_save(v,b.id,0,'22',decode('ffffffffffffffff','hex'),B'00',B'11');
 IF jsonb_array_length(public.adaptive_notebook(v,NULL,'all',NULL,50)->'items')<>0 THEN RAISE EXCEPTION 'unfinished attempt included'; END IF;
 BEGIN PERFORM public.adaptive_notebook(u,NULL,'all',NULL,51); RAISE EXCEPTION 'invalid limit accepted'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
DO $$ BEGIN
 BEGIN PERFORM public.adaptive_notebook('60000000-0000-0000-0000-000000000001',NULL,'all',NULL,50); RAISE EXCEPTION 'direct RPC allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_notebook_set('60000000-0000-0000-0000-000000000001','q1','remove'); RAISE EXCEPTION 'direct write allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM count(*) FROM adaptive_private.notebook_overrides; RAISE EXCEPTION 'direct table allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
ROLLBACK;
SELECT 'PHASE6_NOTEBOOK_FOUNDATION_OK' AS result;
