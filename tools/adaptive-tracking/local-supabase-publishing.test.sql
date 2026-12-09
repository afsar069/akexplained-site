-- Disposable local Supabase only. Synthetic publishing fixtures.
\set ON_ERROR_STOP on
INSERT INTO adaptive_private.gated_publishing_config VALUES ('fixture-gated','medium',600,1000,250);
INSERT INTO public.mcq_papers(set_id,level,access,status,rev,body) VALUES
('fixture-gated','medium','paid','live',1,'{"setId":"fixture-gated","level":"medium","rev":1,"questions":[{"id":"fixture-gated-m-1","question":"Synthetic one","options":["A","B","C","D"],"correct_option_id":0},{"id":"fixture-gated-m-2","question":"Synthetic two","options":["A","B","C","D"],"correct_option_id":1}]}'),
('fixture-gated','easy','paid','live',1,'{"setId":"fixture-gated","level":"easy","rev":1,"questions":[{"id":"fixture-gated-e-1","question":"Synthetic easy","options":["A","B","C","D"],"correct_option_id":0}]}');
DO $$
DECLARE u uuid; v uuid; old_bank bigint; new_bank bigint; free_bank bigint; a public.adaptive_attempts; b public.adaptive_attempts; request uuid:=gen_random_uuid();
 body jsonb:='{"setId":"fixture-public","level":"medium","rev":1,"questions":[{"id":"fixture-public-m-1","question":"Synthetic public","options":["A","B","C","D"],"correct_option_id":0}]}';
BEGIN
 SELECT id INTO STRICT u FROM auth.users WHERE email='synthetic-1@example.test';
 SELECT id INTO STRICT v FROM auth.users WHERE email='synthetic-2@example.test';
 BEGIN PERFORM public.adaptive_start_registered(u,gen_random_uuid(),'fixture-gated','medium','exam'); RAISE EXCEPTION 'unpaid start accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 IF EXISTS(SELECT 1 FROM adaptive_private.bank_versions WHERE set_id='fixture-gated') THEN RAISE EXCEPTION 'unpaid call registered bank'; END IF;
 INSERT INTO public.passes VALUES(u,now()-interval '1 minute',now()+interval '1 hour');
 a:=public.adaptive_start_registered(u,request,'fixture-gated','medium','exam');
 old_bank:=a.bank_version_id;
 IF public.adaptive_sync_gated_bank('fixture-gated','medium')<>old_bank THEN RAISE EXCEPTION 'registration not idempotent'; END IF;
 UPDATE public.mcq_papers AS m SET rev=2,body=jsonb_set(jsonb_set(m.body,'{rev}','2'),'{questions,0,correct_option_id}','3') WHERE set_id='fixture-gated' AND level='medium';
 b:=public.adaptive_start_registered(u,gen_random_uuid(),'fixture-gated','medium','exam'); new_bank:=b.bank_version_id;
 IF new_bank=old_bank OR (SELECT count(*) FROM adaptive_private.question_versions WHERE source_set='fixture-gated')<>3 THEN RAISE EXCEPTION 'version reuse failed'; END IF;
 IF (public.adaptive_start_registered(u,request,'fixture-gated','medium','exam')).bank_version_id<>old_bank THEN RAISE EXCEPTION 'old request lost original bank'; END IF;
 a:=public.adaptive_submit(u,a.id,0,'12',decode('0000000100000002','hex'),B'00',B'11');
 b:=public.adaptive_submit(u,b.id,0,'42',decode('0000000100000002','hex'),B'00',B'11');
 IF a.correct<>2 OR b.correct<>2 OR public.adaptive_review(u,a.id)->0->>'correct_slot'<>'1' OR public.adaptive_review(u,b.id)->0->>'correct_slot'<>'4' THEN RAISE EXCEPTION 'historical scoring mismatch'; END IF;
 BEGIN PERFORM public.adaptive_review(v,a.id); RAISE EXCEPTION 'foreign review'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 UPDATE public.mcq_papers SET status='draft' WHERE set_id='fixture-gated' AND level='medium';
 BEGIN PERFORM public.adaptive_review(u,a.id); RAISE EXCEPTION 'draft level leaked'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_start_registered(u,gen_random_uuid(),'fixture-gated','medium','exam'); RAISE EXCEPTION 'draft start'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 UPDATE public.mcq_papers SET status='live' WHERE set_id='fixture-gated' AND level='medium';
 UPDATE public.passes SET ends_at=now()-interval '1 second' WHERE user_id=u;
 BEGIN PERFORM public.adaptive_review(u,a.id); RAISE EXCEPTION 'expired review'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 -- No explicit config: existing CBT defaults apply automatically.
 INSERT INTO public.mcq_papers(set_id,level,access,status,rev,body) VALUES('fixture-default','medium','login','live',1,jsonb_set(jsonb_set(body,'{setId}','"fixture-default"'),'{questions,0,id}','"fixture-default-m-1"'));
 b:=public.adaptive_start_registered(v,gen_random_uuid(),'fixture-default','medium','exam');
 IF b.deadline-b.started_at<>interval '5 minutes' THEN RAISE EXCEPTION 'default duration mismatch'; END IF;
 b:=public.adaptive_submit(v,b.id,0,'2',decode('00000001','hex'),B'0',B'1');
 IF b.score_milli<>0 THEN RAISE EXCEPTION 'default penalty mismatch'; END IF;
 free_bank:=public.adaptive_publish_free_bank(body,'standard',600,1000,0);
 IF public.adaptive_publish_free_bank(body,'standard',600,1000,0)<>free_bank THEN RAISE EXCEPTION 'public replay mismatch'; END IF;
 b:=public.adaptive_start_registered(v,gen_random_uuid(),'fixture-public','medium','exam');
 IF b.bank_version_id<>free_bank THEN RAISE EXCEPTION 'public start mismatch'; END IF;
 b:=public.adaptive_submit(v,b.id,0,'1',decode('00000001','hex'),B'0',B'1');
 IF b.correct<>1 OR b.score_milli<>1000 THEN RAISE EXCEPTION 'public scoring mismatch'; END IF;
 BEGIN PERFORM public.adaptive_publish_free_bank(jsonb_set(body,'{setId}','"fixture-gated"'),'standard',600,1000,0); RAISE EXCEPTION 'gated collision accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_publish_free_bank(jsonb_set(body,'{questions,0,correct_option_id}','4'),'standard',600,1000,0); RAISE EXCEPTION 'bad key accepted'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 INSERT INTO public.mcq_papers(set_id,level,access,status,rev,body) VALUES('fixture-public','medium','paid','live',1,body);
 BEGIN PERFORM public.adaptive_review(v,b.id); RAISE EXCEPTION 'free-to-paid leak'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SET ROLE authenticated;
DO $$ BEGIN
 BEGIN PERFORM public.adaptive_sync_gated_bank('fixture-gated','medium'); RAISE EXCEPTION 'client sync accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_publish_free_bank('{}','standard',600,1000,0); RAISE EXCEPTION 'client publishing accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM count(*) FROM adaptive_private.gated_question_sources; RAISE EXCEPTION 'private source leak'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SELECT 'PHASE3_TRUSTED_PUBLISHING_OK' AS result;
-- Exercise the actual service role (not postgres) with restricted legacy ACLs.
SET ROLE service_role;
DO $$
DECLARE u uuid; a public.adaptive_attempts;
BEGIN
 SELECT user_id INTO STRICT u FROM public.adaptive_attempts WHERE set_id='fixture-default';
 IF has_column_privilege(current_user,'public.mcq_papers','body','UPDATE')
 OR has_column_privilege(current_user,'auth.users','email','SELECT')
 THEN RAISE EXCEPTION 'legacy privilege boundary too broad'; END IF;
 a:=public.adaptive_start_registered(u,gen_random_uuid(),'fixture-default','medium','exam');
 IF a.deadline-a.started_at<>interval '5 minutes' THEN RAISE EXCEPTION 'service default duration'; END IF;
 a:=public.adaptive_submit(u,a.id,0,'1',decode('00000001','hex'),B'0',B'1');
 IF a.score_milli<>1000 OR public.adaptive_review(u,a.id)->0->>'correct_slot'<>'1'
 THEN RAISE EXCEPTION 'service role scoring mismatch'; END IF;
END $$;
RESET ROLE;
SELECT 'PHASE3_PUBLISHING_SERVICE_ROLE_OK' AS result;
