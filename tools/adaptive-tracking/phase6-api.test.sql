\set ON_ERROR_STOP on
-- Run after P6 retry test on disposable postgres.
\ir phase6-api.sql
BEGIN;
INSERT INTO auth.users(id) VALUES ('63000000-0000-0000-0000-000000000001'),('63000000-0000-0000-0000-000000000002');
DO $$
DECLARE u uuid:='63000000-0000-0000-0000-000000000001'; v uuid:='63000000-0000-0000-0000-000000000002';
 f bigint; a public.adaptive_attempts; req uuid:=gen_random_uuid(); j jsonb;
BEGIN
 f:=public.adaptive_publish_free_bank('{"setId":"p6-api-free","level":"medium","rev":1,"questions":[{"id":"p6-api-q","question":"Synthetic","options":["A","B","C","D"],"correct_option_id":0},{"id":"p6-legacy-q","question":"Synthetic legacy","options":["A","B","C","D"],"correct_option_id":0}]}','standard',60,1000,0);
 a:=public.adaptive_start(u,gen_random_uuid(),f,'exam');
 a:=public.adaptive_submit(u,a.id,0,'20',decode('ffffffffffffffff','hex'),B'00',B'10');
 j:=public.adaptive_notebook_sources(u,req,ARRAY['p6-api-q']);
 IF j IS DISTINCT FROM '[{"setId":"p6-api-free","level":"medium"}]'::jsonb THEN RAISE EXCEPTION 'source lookup mismatch: %',j; END IF;
 BEGIN PERFORM public.adaptive_notebook_sources(v,req,ARRAY['p6-api-q']); RAISE EXCEPTION 'foreign source lookup'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_notebook_sources(u,req,ARRAY['p6-api-q','p6-legacy-q']); RAISE EXCEPTION 'non-owned mistake lookup'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 a:=public.adaptive_notebook_retry(u,req,ARRAY['p6-api-q'],ARRAY[f]);
 PERFORM public.adaptive_notebook_set(u,'p6-api-q','remove');
 IF public.adaptive_notebook_sources(u,req,ARRAY['p6-api-q']) IS DISTINCT FROM j THEN RAISE EXCEPTION 'frozen replay source mismatch'; END IF;
 BEGIN PERFORM public.adaptive_notebook_sources(u,gen_random_uuid(),ARRAY['p6-api-q']); RAISE EXCEPTION 'removed new lookup'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_notebook_sources(u,req,ARRAY['p6-legacy-q']); RAISE EXCEPTION 'changed replay allowed'; EXCEPTION WHEN SQLSTATE 'PT409' THEN NULL; END;
 INSERT INTO adaptive_private.legacy_answer_evidence(legacy_id,user_id,question_id,is_correct,source,answered_at) VALUES
 (63001,u,'p6-api-q',false,'cbt',now()),
 (63002,u,'p6-legacy-q',false,'daily',NULL),
 (63003,u,'p6-legacy-q',false,'cbt',now()),
 (63004,u,'unknown-legacy',false,'cbt',NULL),
 (63005,u,'q1',false,'cbt',NULL),
 (63006,u,'p6-legacy-q',true,'cbt',now()),
 (63007,u,NULL,NULL,'cbt',NULL),
 (63008,v,'p6-api-q',false,'cbt',now());
 j:=public.adaptive_notebook_legacy(u,NULL,1);
 IF j->>'reported_wrong_claims'<>'5' OR j->>'unresolved_wrong_claims'<>'2' OR j->'items'->0->>'stable_id'<>'p6-api-q' OR j->'items'->0->>'also_certified'<>'true' OR j->'items'->0->>'server_scored'<>'false' OR j->>'next_cursor'<>'p6-api-q' THEN RAISE EXCEPTION 'legacy counts/page mismatch: %',j; END IF;
 j:=public.adaptive_notebook_legacy(u,'p6-api-q',1);
 IF j->'items'->0->>'stable_id'<>'p6-legacy-q' OR j->'items'->0->>'legacy_wrong_claims'<>'2' OR j->'items'->0->>'also_certified'<>'false' THEN RAISE EXCEPTION 'legacy dedup mismatch: %',j; END IF;
 IF j::text LIKE '%correct_slot%' OR j::text LIKE '%unknown-legacy%' OR j::text LIKE '%options%' THEN RAISE EXCEPTION 'legacy detail leak'; END IF;
 IF public.adaptive_notebook_legacy(v,NULL,50)->>'reported_wrong_claims'<>'1' THEN RAISE EXCEPTION 'cross user evidence'; END IF;
 IF jsonb_array_length(public.adaptive_notebook_filtered(u,NULL,'all',NULL,50,NULL,NULL,NULL,false,NULL,'{}')->'items')<>1 THEN RAISE EXCEPTION 'legacy contaminated certified notebook'; END IF;
 BEGIN PERFORM public.adaptive_notebook_retry(u,gen_random_uuid(),ARRAY['p6-legacy-q'],ARRAY[f]); RAISE EXCEPTION 'uncertified legacy retry accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SET LOCAL ROLE service_role;
DO $$ BEGIN
 IF public.adaptive_notebook_legacy('63000000-0000-0000-0000-000000000001',NULL,50)->>'reported_wrong_claims'<>'5' THEN RAISE EXCEPTION 'service legacy read failed'; END IF;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
DO $$ BEGIN
 BEGIN PERFORM public.adaptive_notebook_sources('63000000-0000-0000-0000-000000000001',gen_random_uuid(),ARRAY['p6-api-q']); RAISE EXCEPTION 'browser locator exposed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_notebook_legacy('63000000-0000-0000-0000-000000000001',NULL,50); RAISE EXCEPTION 'browser legacy exposed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
ROLLBACK;
SELECT 'PHASE6_NOTEBOOK_SOURCE_LEGACY_OK' AS result;
