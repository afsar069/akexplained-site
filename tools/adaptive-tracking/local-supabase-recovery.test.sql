-- Real disposable Supabase; run after phase3 publishing tests.
\set ON_ERROR_STOP on
CREATE TABLE public.attempts(id bigint PRIMARY KEY,user_id uuid NOT NULL,question_id text,topic_id text,is_correct boolean,source text,answered_at timestamptz,period_id text);
CREATE TABLE public.quiz_runs(id bigint PRIMARY KEY,user_id uuid NOT NULL,source text,bank_id text,level text,total_questions integer,answered integer,correct integer,completed_at timestamptz);
CREATE TABLE public.latest_cbt_results(user_id uuid PRIMARY KEY,set_id text,test_url text,review_url text,ended_at bigint,state jsonb);
ALTER TABLE public.attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.latest_cbt_results ENABLE ROW LEVEL SECURITY;
\ir phase4-backfill.sql
\ir phase4-catalogue.sql
DO $$
DECLARE u uuid; v uuid; bid bigint; oldbid bigint; newer bigint; result jsonb; b jsonb:='{"setId":"recovery-free","level":"medium","rev":7,"questions":[{"id":"recovery-free-q","question":"Synthetic public","options":["A","B","C","D"],"correct_option_id":0}]}';
BEGIN
 SELECT id INTO STRICT u FROM auth.users WHERE email='synthetic-1@example.test';
 SELECT id INTO STRICT v FROM auth.users WHERE email='synthetic-2@example.test';
 bid:=public.adaptive_publish_free_bank(b,'standard',600,1000,0);
 INSERT INTO public.attempts VALUES(101,u,'recovery-free-q',NULL,false,'cbt',now(),NULL),(102,u,'fixture-gated-m-1',NULL,false,'cbt',now(),NULL),(103,u,'removed-q',NULL,false,'daily',now(),NULL),(104,v,'recovery-free-q',NULL,true,'cbt',now(),NULL);
 PERFORM adaptive_private.backfill_legacy(u);
 PERFORM adaptive_private.backfill_legacy(v);
 result:=public.adaptive_legacy_manifest(u,'recovery-free','medium',7,ARRAY[bid]);
 IF result IS NULL OR result->>'sourceRev'<>'7' OR result->'questions'->0->>'id'<>'recovery-free-q' OR result->'questions'->0 ? 'correct_slot' OR result->'questions'->0 ? 'correct_option_id' THEN RAISE EXCEPTION 'public manifest invalid'; END IF;
 IF public.adaptive_legacy_manifest(u,'recovery-free','medium',1,ARRAY[bid]) IS NOT NULL THEN RAISE EXCEPTION 'internal revision confused with source revision'; END IF;
 IF public.adaptive_legacy_manifest(u,'recovery-free','medium',7,ARRAY[]::bigint[]) IS NOT NULL THEN RAISE EXCEPTION 'removed public bank visible'; END IF;
 IF (SELECT count(*) FROM public.adaptive_legacy_matches(u,ARRAY[bid]))<>3 OR (SELECT count(*) FROM public.adaptive_legacy_matches(v,ARRAY[bid]))<>1 THEN RAISE EXCEPTION 'cross-account evidence'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.adaptive_legacy_matches(u,ARRAY[bid]) WHERE legacy_id=101 AND match_status='accessible_stable_id_only' AND question_id='recovery-free-q')
 OR NOT EXISTS(SELECT 1 FROM public.adaptive_legacy_matches(u,ARRAY[]::bigint[]) WHERE legacy_id=101 AND match_status='unavailable' AND question_id IS NULL AND source_set IS NULL)
 OR NOT EXISTS(SELECT 1 FROM public.adaptive_legacy_matches(u,ARRAY[bid]) WHERE legacy_id=103 AND match_status='unmatched' AND question_id IS NULL) THEN RAISE EXCEPTION 'incorrect public reconciliation'; END IF;
 -- Original gated revision still exists; expired access must deny.
 IF public.adaptive_legacy_manifest(u,'fixture-gated','medium',1,ARRAY[]::bigint[]) IS NOT NULL THEN RAISE EXCEPTION 'expired access leaked'; END IF;
 UPDATE public.passes SET ends_at=now()+interval '1 hour' WHERE user_id=u;
 result:=public.adaptive_legacy_manifest(u,'fixture-gated','medium',1,ARRAY[]::bigint[]);
 IF result IS NULL OR result->>'sourceRev'<>'1' THEN RAISE EXCEPTION 'historical gated revision lost'; END IF;
 IF public.adaptive_legacy_manifest(v,'fixture-gated','medium',1,ARRAY[]::bigint[]) IS NOT NULL THEN RAISE EXCEPTION 'foreign paid access leaked'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.adaptive_legacy_matches(u,ARRAY[bid]) WHERE legacy_id=102 AND match_status='accessible_stable_id_only') THEN RAISE EXCEPTION 'paid stable identity missing'; END IF;
 UPDATE public.mcq_papers SET status='draft' WHERE set_id='fixture-gated' AND level='medium';
 IF public.adaptive_legacy_manifest(u,'fixture-gated','medium',1,ARRAY[]::bigint[]) IS NOT NULL THEN RAISE EXCEPTION 'draft level leaked'; END IF;
 UPDATE public.mcq_papers SET status='live',rev=3,body=jsonb_set(body,'{rev}','3') WHERE set_id='fixture-gated' AND level='medium';
 IF public.adaptive_legacy_manifest(u,'fixture-gated','medium',1,ARRAY[]::bigint[]) IS NOT NULL THEN RAISE EXCEPTION 'stale gated catalogue accepted'; END IF;
 PERFORM public.adaptive_sync_gated_bank('fixture-gated','medium');
 IF public.adaptive_legacy_manifest(u,'fixture-gated','medium',1,ARRAY[]::bigint[]) IS NULL THEN RAISE EXCEPTION 'fresh catalogue lost old revision'; END IF;
 -- Same source revision, different immutable contents: cannot choose one.
 newer:=public.adaptive_publish_free_bank(jsonb_set(b,'{questions,0,correct_option_id}','1'),'standard',600,1000,0);
 IF newer=bid OR public.adaptive_legacy_manifest(u,'recovery-free','medium',7,ARRAY[newer]) IS NOT NULL THEN RAISE EXCEPTION 'ambiguous source revision guessed'; END IF;
 IF public.adaptive_legacy_manifest(u,'recovery-free','medium',7,ARRAY[bid]) IS NOT NULL THEN RAISE EXCEPTION 'old public pointer accepted'; END IF;
END $$;
SET ROLE service_role;
DO $$ DECLARE u uuid; BEGIN
 SELECT user_id INTO STRICT u FROM adaptive_private.legacy_answer_evidence WHERE legacy_id=101;
 IF (SELECT count(*) FROM public.adaptive_legacy_matches(u,ARRAY[]::bigint[]))<>3 THEN RAISE EXCEPTION 'service access failed'; END IF;
END $$;
RESET ROLE;
SET ROLE authenticated;
DO $$ BEGIN
 BEGIN PERFORM public.adaptive_legacy_manifest(gen_random_uuid(),'recovery-free','medium',7,ARRAY[]::bigint[]); RAISE EXCEPTION 'student manifest RPC exposed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_legacy_matches(gen_random_uuid(),ARRAY[]::bigint[]); RAISE EXCEPTION 'student match RPC exposed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SELECT 'PHASE4_TRUSTED_CATALOGUE_SQL_OK' AS result;
