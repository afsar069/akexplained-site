-- Synthetic local-only fixtures and adversarial legacy/paid access tests.
-- Called after all earlier migration/regression tests. Never run on hosted DB.
\set ON_ERROR_STOP on
DO $$
DECLARE paid uuid; free_user uuid; bid bigint; a public.adaptive_attempts; j jsonb;
BEGIN
 SELECT id INTO STRICT paid FROM auth.users WHERE email='synthetic-1@example.test';
 SELECT id INTO STRICT free_user FROM auth.users WHERE email='synthetic-2@example.test';
 INSERT INTO public.mcq_papers(set_id,level,access,status,rev,body)
 SELECT 'up-pgt-mock-test-6','medium','paid','live',1,
 jsonb_build_object('setId','up-pgt-mock-test-6','level','medium','rev',1,'questions',
 jsonb_agg(jsonb_build_object('id','synthetic-p5-paid-'||i,'question','Synthetic paid question '||i,'options',jsonb_build_array('A','B','C','D'),'correct_option_id',0) ORDER BY i))
 FROM generate_series(1,10) i;
 UPDATE public.passes SET ends_at=now()+interval '1 hour' WHERE user_id=paid;
 -- Use the existing real public catalogue, already synced by earlier tests.
 SELECT bank_id INTO STRICT bid FROM adaptive_private.current_banks WHERE set_id='up-pgt-mock-test-1' AND level='all';
 a:=public.adaptive_start_selection(free_user,gen_random_uuid(),'up-pgt-mock-test-1','all','selected',
 '[{"setId":"up-pgt-mock-test-1","level":"all"}]',1,10,5,0,ARRAY[bid]);
 -- Expired test fixture: new row, not a mutation of an existing attempt's immutable deadline.
 INSERT INTO public.adaptive_attempts(user_id,request_id,bank_version_id,set_id,mode,question_count,answers,timing,marked,seen,started_at,deadline)
 VALUES(free_user,gen_random_uuid(),a.bank_version_id,a.set_id,a.mode,a.question_count,'1'||repeat('0',a.question_count-1),a.timing,a.marked,a.seen,now()-interval '10 minutes',now()-interval '5 minutes');
 -- Distinct legacy IDs include unequal digit lengths to catch string ordering.
 INSERT INTO public.quiz_runs(id,user_id,source,bank_id,level,total_questions,answered,correct,completed_at) VALUES
 (909,free_user,'cbt','up-pgt-mock-test-1','all',10,7,4,now()-interval '1 day'),
 (9010,free_user,'cbt','up-pgt-mock-test-1','all',10,8,5,now()-interval '2 days'),
 (9011,free_user,'cbt','other-legacy-set','all',10,9,6,now()-interval '3 days'),
 (9012,paid,'cbt','up-pgt-mock-test-1','all',10,10,10,now()-interval '4 days');
 INSERT INTO public.latest_cbt_results(user_id,set_id,test_url,review_url,ended_at,state)
 VALUES(free_user,'up-pgt-mock-test-1','/synthetic/','/synthetic/review/',123456,'{"private_fixture":"must not appear in summaries"}')
 ON CONFLICT(user_id) DO UPDATE SET set_id=excluded.set_id,test_url=excluded.test_url,review_url=excluded.review_url,ended_at=excluded.ended_at,state=excluded.state;
 PERFORM adaptive_private.backfill_legacy(free_user);
 PERFORM adaptive_private.backfill_legacy(paid);
 j:=public.adaptive_legacy_history(free_user,NULL,1,'up-pgt-mock-test-1');
 IF j->'items'->0->>'legacy_id' IS DISTINCT FROM '9010' OR j->>'next_cursor' IS DISTINCT FROM '9010'
 OR j->>'saved_result_evidence_count' IS DISTINCT FROM '1'
 OR j->'items'->0->>'server_scored' IS DISTINCT FROM 'false'
 OR j::text LIKE '%private_fixture%' OR j->'items'->0 ? 'user_id' THEN RAISE EXCEPTION 'legacy summary privacy/order failed'; END IF;
 j:=public.adaptive_legacy_history(free_user,9010,1,'up-pgt-mock-test-1');
 IF j->'items'->0->>'legacy_id' IS DISTINCT FROM '909' THEN RAISE EXCEPTION 'numeric legacy cursor failed'; END IF;
 j:=public.adaptive_legacy_history(paid,NULL,50,'up-pgt-mock-test-1');
 IF jsonb_array_length(j->'items')<>1 OR j->'items'->0->>'legacy_id' IS DISTINCT FROM '9012' THEN RAISE EXCEPTION 'foreign history leaked'; END IF;
 -- Paid source current access, draft and expiry checked with real canonical data.
 j:=public.adaptive_source_metadata(paid,'up-pgt-mock-test-6','medium',ARRAY[]::bigint[]);
 IF j->>'count' IS DISTINCT FROM '10' OR j ? 'questions' OR j ? 'body' THEN RAISE EXCEPTION 'paid metadata invalid'; END IF;
 BEGIN PERFORM public.adaptive_source_metadata(free_user,'up-pgt-mock-test-6','medium',ARRAY[]::bigint[]); RAISE EXCEPTION 'unpaid metadata accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 UPDATE public.mcq_papers SET status='draft' WHERE set_id='up-pgt-mock-test-6';
 BEGIN PERFORM public.adaptive_source_metadata(paid,'up-pgt-mock-test-6','medium',ARRAY[]::bigint[]); RAISE EXCEPTION 'draft metadata accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 UPDATE public.mcq_papers SET status='live' WHERE set_id='up-pgt-mock-test-6';
 UPDATE public.passes SET ends_at=now()-interval '1 second' WHERE user_id=paid;
 BEGIN PERFORM public.adaptive_source_metadata(paid,'up-pgt-mock-test-6','medium',ARRAY[]::bigint[]); RAISE EXCEPTION 'expired paid access accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 UPDATE public.passes SET ends_at=now()+interval '1 hour' WHERE user_id=paid;
END $$;
SET ROLE authenticated;
DO $$ BEGIN
 BEGIN PERFORM public.adaptive_legacy_history(gen_random_uuid(),NULL,20,NULL); RAISE EXCEPTION 'legacy RPC exposed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_source_metadata(gen_random_uuid(),'up-pgt-mock-test-6','medium',ARRAY[]::bigint[]); RAISE EXCEPTION 'metadata RPC exposed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SELECT 'PHASE5_EDGE_FIXTURES_LEGACY_ACCESS_OK' AS result;
