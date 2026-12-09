\set ON_ERROR_STOP on
-- Extend disposable standalone P3/P4/P6 fixtures with the actual P5 dependencies.
ALTER TABLE public.mcq_papers ADD COLUMN level text, ADD COLUMN rev integer DEFAULT 1, ADD COLUMN body jsonb DEFAULT '{}'::jsonb;
CREATE TABLE auth.sessions(id uuid PRIMARY KEY,user_id uuid,not_after timestamptz);
CREATE TABLE public.exams(id text PRIMARY KEY);
CREATE TABLE public.paper_catalog(set_id text PRIMARY KEY,exam_id text REFERENCES public.exams);
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.paper_catalog ENABLE ROW LEVEL SECURITY;
\ir phase3-publishing.sql
\ir phase4-catalogue.sql
\ir phase5-history.sql
\ir phase5-selection.sql
\ir phase5-secure-actions.sql
\ir phase5-passages.sql
\ir phase6-retry.sql
BEGIN;
INSERT INTO public.exams VALUES ('pgt'),('tgt'),('ugc-net');
INSERT INTO auth.users(id) VALUES ('62000000-0000-0000-0000-000000000001'),('62000000-0000-0000-0000-000000000002');
INSERT INTO public.passes VALUES ('62000000-0000-0000-0000-000000000001',now()-interval '1 hour',now()+interval '1 hour');
INSERT INTO public.mcq_papers(set_id,level,access,status,rev,body) VALUES
('p6-paid','medium','paid','live',1,'{"setId":"p6-paid","level":"medium","rev":1,"questions":[{"id":"p6-paid-q","question":"Synthetic paid","options":["A","B","C","D"],"correct_option_id":0}]}');
INSERT INTO public.paper_catalog VALUES('p6-paid','ugc-net');
DO $$
DECLARE u uuid:='62000000-0000-0000-0000-000000000001'; v uuid:='62000000-0000-0000-0000-000000000002';
 f bigint; g bigint; req uuid:=gen_random_uuid(); a public.adaptive_attempts; b public.adaptive_attempts; j jsonb; old_exam uuid;
 ex jsonb:='{"p6-free":"pgt","p6-paid":"tgt"}';
BEGIN
 f:=public.adaptive_publish_free_bank('{"setId":"p6-free","level":"medium","rev":1,"questions":[{"id":"p6-free-q","question":"Synthetic free","options":["A","B","C","D"],"correct_option_id":0}]}','standard',60,1000,0);
 g:=public.adaptive_sync_gated_bank('p6-paid','medium');
 a:=public.adaptive_start(u,gen_random_uuid(),f,'exam');
 a:=public.adaptive_submit(u,a.id,0,'2',decode('ffffffff','hex'),B'0',B'1'); old_exam:=a.id;
 a:=public.adaptive_start(u,gen_random_uuid(),g,'exam');
 a:=public.adaptive_submit(u,a.id,0,'2',decode('ffffffff','hex'),B'0',B'1');
 j:=public.adaptive_notebook_filtered(u,NULL,'all',NULL,50,NULL,NULL,NULL,false,'pgt',ex);
 IF jsonb_array_length(j->'items')<>1 OR j->'items'->0->>'stable_id'<>'p6-free-q' OR j->'items'->0->>'exam_id'<>'pgt' THEN RAISE EXCEPTION 'public exam filter mismatch: %',j; END IF;
 j:=public.adaptive_notebook_filtered(u,NULL,'all',NULL,50,NULL,NULL,NULL,false,'ugc-net',ex);
 IF jsonb_array_length(j->'items')<>1 OR j->'items'->0->>'stable_id'<>'p6-paid-q' THEN RAISE EXCEPTION 'canonical gated exam filter mismatch: %',j; END IF;
 IF jsonb_array_length(public.adaptive_notebook_filtered(u,NULL,'all',NULL,50,NULL,NULL,NULL,false,'tgt',ex)->'items')<>0 THEN RAISE EXCEPTION 'gated map override accepted'; END IF;
 BEGIN PERFORM public.adaptive_notebook_retry(v,gen_random_uuid(),ARRAY['p6-free-q'],ARRAY[f]); RAISE EXCEPTION 'foreign retry accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_notebook_retry(u,gen_random_uuid(),ARRAY['p6-free-q'],ARRAY[]::bigint[]); RAISE EXCEPTION 'missing free proof accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_notebook_retry(u,gen_random_uuid(),ARRAY['p6-free-q','p6-free-q'],ARRAY[f]); RAISE EXCEPTION 'duplicate accepted'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 PERFORM public.adaptive_notebook_set(u,'p6-free-q','remove');
 BEGIN PERFORM public.adaptive_notebook_retry(u,gen_random_uuid(),ARRAY['p6-free-q'],ARRAY[f]); RAISE EXCEPTION 'removed retry accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 PERFORM public.adaptive_notebook_set(u,'p6-free-q','restore');
 a:=public.adaptive_notebook_retry(u,gen_random_uuid(),ARRAY['p6-free-q'],ARRAY[f]);
 IF a.mode<>'revision' OR a.question_count<>1 THEN RAISE EXCEPTION 'single revision mismatch'; END IF;
 a:=public.adaptive_notebook_retry(u,req,ARRAY['p6-paid-q','p6-free-q'],ARRAY[f]);
 b:=public.adaptive_notebook_retry(u,req,ARRAY['p6-paid-q','p6-free-q'],ARRAY[f]);
 IF a.id<>b.id OR a.mode<>'revision' OR a.question_count<>2 THEN RAISE EXCEPTION 'bulk retry mismatch'; END IF;
 j:=public.adaptive_resume(u,a.id,ARRAY[f]);
 IF j->'questions'->0->>'id'<>'p6-paid-q' OR j->'questions'->1->>'id'<>'p6-free-q' OR j->'questions'->0 ? 'correct_slot' OR j->'questions'->0 ? 'correct_option_id' THEN RAISE EXCEPTION 'order/answer leak'; END IF;
 BEGIN PERFORM public.adaptive_notebook_retry(u,req,ARRAY['p6-free-q','p6-paid-q'],ARRAY[f]); RAISE EXCEPTION 'request conflict accepted'; EXCEPTION WHEN SQLSTATE 'PT409' THEN NULL; END;
 BEGIN PERFORM public.adaptive_resume(v,a.id,ARRAY[f]); RAISE EXCEPTION 'foreign resume accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 UPDATE public.mcq_papers SET status='draft' WHERE set_id='p6-paid';
 BEGIN PERFORM public.adaptive_notebook_retry(u,req,ARRAY['p6-paid-q','p6-free-q'],ARRAY[f]); RAISE EXCEPTION 'draft replay accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_checked_action(u,a.id,ARRAY[f],'submit',0,'11',decode('ffffffffffffffff','hex'),B'00',B'11'); RAISE EXCEPTION 'draft submit accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 UPDATE public.mcq_papers SET status='live' WHERE set_id='p6-paid';
 UPDATE public.passes SET ends_at=now()-interval '1 second' WHERE user_id=u;
 BEGIN PERFORM public.adaptive_notebook_retry(u,gen_random_uuid(),ARRAY['p6-paid-q'],ARRAY[f]); RAISE EXCEPTION 'expired retry accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_resume(u,a.id,ARRAY[f]); RAISE EXCEPTION 'expired resume accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 UPDATE public.passes SET ends_at=now()+interval '1 hour' WHERE user_id=u;
 j:=public.adaptive_checked_action(u,a.id,ARRAY[f],'submit',0,'11',decode('ffffffffffffffff','hex'),B'00',B'11');
 IF j->>'mode'<>'revision' OR j->>'correct'<>'2' THEN RAISE EXCEPTION 'revision submit mismatch'; END IF;
 IF (SELECT score_milli FROM public.adaptive_attempts WHERE id=old_exam)<>0 THEN RAISE EXCEPTION 'old score mutated'; END IF;
END $$;
-- Verify actual service-role execution and denial to browser roles.
SET LOCAL ROLE service_role;
DO $$ DECLARE a public.adaptive_attempts; f bigint; BEGIN
 SELECT bank_id INTO STRICT f FROM adaptive_private.current_banks WHERE set_id='p6-free' AND level='medium';
 a:=public.adaptive_notebook_retry('62000000-0000-0000-0000-000000000001',gen_random_uuid(),ARRAY['p6-free-q'],ARRAY[f]);
 IF a.mode<>'revision' THEN RAISE EXCEPTION 'service retry role failure'; END IF;
 IF jsonb_array_length(public.adaptive_notebook_filtered('62000000-0000-0000-0000-000000000001',NULL,'all',NULL,50,NULL,NULL,NULL,false,'pgt','{"p6-free":"pgt"}')->'items')<>1 THEN RAISE EXCEPTION 'service role exam access failed'; END IF;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
DO $$ BEGIN
 BEGIN PERFORM public.adaptive_notebook_retry('62000000-0000-0000-0000-000000000001',gen_random_uuid(),ARRAY['p6-free-q'],ARRAY[]::bigint[]); RAISE EXCEPTION 'direct retry RPC exposed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_notebook_filtered('62000000-0000-0000-0000-000000000001',NULL,'all',NULL,50,NULL,NULL,NULL,false,NULL,'{}'); RAISE EXCEPTION 'direct exam RPC exposed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
ROLLBACK;
SELECT 'PHASE6_NOTEBOOK_EXAM_RETRY_OK' AS result;
