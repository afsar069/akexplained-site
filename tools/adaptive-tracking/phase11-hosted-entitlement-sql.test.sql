-- Staging only, with confirmed owner-created synthetic users. Run in one
-- transaction, never production. The outer target ref is checked by the caller.
BEGIN;
DO $$
DECLARE u uuid; v uuid; a public.adaptive_attempts; saved public.adaptive_attempts; done public.adaptive_attempts;
 b jsonb := '{"setId":"p11-stage-paid-rehearsal","level":"all","rev":1,"questions":[{"id":"p11-stage-paid-rehearsal-q1","question":"Synthetic one","options":["A","B","C","D"],"correct_option_id":0},{"id":"p11-stage-paid-rehearsal-q2","question":"Synthetic two","options":["A","B","C","D"],"correct_option_id":1}]}';
 req uuid:=gen_random_uuid(); r jsonb;
BEGIN
 SELECT id INTO STRICT u FROM auth.users WHERE email='synthetic-p11-learner@example.test' AND email_confirmed_at IS NOT NULL AND deleted_at IS NULL;
 SELECT id INTO STRICT v FROM auth.users WHERE email='synthetic-p11-other@example.test' AND email_confirmed_at IS NOT NULL AND deleted_at IS NULL;
 IF u=v OR EXISTS(SELECT 1 FROM auth.users WHERE id NOT IN (u,v)) OR EXISTS(SELECT 1 FROM public.passes) OR EXISTS(SELECT 1 FROM public.site_access) OR EXISTS(SELECT 1 FROM public.mcq_papers WHERE set_id='p11-stage-paid-rehearsal') THEN RAISE EXCEPTION 'unexpected staging fixture state'; END IF;
 INSERT INTO public.mcq_papers(set_id,level,access,status,rev,body) VALUES('p11-stage-paid-rehearsal','all','paid','live',1,b);
 BEGIN PERFORM public.adaptive_start_catalogued(u,req,'p11-stage-paid-rehearsal','all','exam',NULL); RAISE EXCEPTION 'unpaid start accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 INSERT INTO public.passes VALUES(u,now()-interval '1 hour',now()+interval '1 hour');
 a:=public.adaptive_start_catalogued(u,req,'p11-stage-paid-rehearsal','all','exam',NULL);
 IF a.id IS NULL OR a.question_count<>2 THEN RAISE EXCEPTION 'paid start failed'; END IF;
 IF (public.adaptive_start_catalogued(u,req,'p11-stage-paid-rehearsal','all','exam',NULL)).id<>a.id THEN RAISE EXCEPTION 'start replay failed'; END IF;
 BEGIN PERFORM public.adaptive_resume(v,a.id,ARRAY[]::bigint[]); RAISE EXCEPTION 'foreign resume accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 r:=public.adaptive_resume(u,a.id,ARRAY[]::bigint[]);
 IF jsonb_array_length(r->'questions')<>2 OR EXISTS(SELECT 1 FROM jsonb_array_elements(r->'questions') q WHERE q ? 'correct_option_id' OR q ? 'correct_slot') THEN RAISE EXCEPTION 'unsafe resume'; END IF;
 saved:=public.adaptive_save(u,a.id,0,'10',decode('00000001ffffffff','hex'),B'00',B'10');
 IF saved.state_version<>1 THEN RAISE EXCEPTION 'save failed'; END IF;
 UPDATE public.passes SET ends_at=now()-interval '1 second' WHERE user_id=u;
 BEGIN PERFORM public.adaptive_resume(u,a.id,ARRAY[]::bigint[]); RAISE EXCEPTION 'expired resume accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_submit(u,a.id,1,'10',decode('00000001ffffffff','hex'),B'00',B'10'); RAISE EXCEPTION 'expired submit accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 INSERT INTO public.site_access VALUES(now()+interval '1 hour');
 r:=public.adaptive_resume(u,a.id,ARRAY[]::bigint[]);
 IF r->'attempt'->>'answers'<>'10' THEN RAISE EXCEPTION 'trial resume lost answer'; END IF;
 UPDATE public.site_access SET free_trial_until=now()-interval '1 second';
 UPDATE public.passes SET ends_at=now()+interval '1 hour' WHERE user_id=u;
 UPDATE public.mcq_papers SET status='draft' WHERE set_id='p11-stage-paid-rehearsal';
 BEGIN PERFORM public.adaptive_resume(u,a.id,ARRAY[]::bigint[]); RAISE EXCEPTION 'draft resume accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 UPDATE public.mcq_papers SET status='live' WHERE set_id='p11-stage-paid-rehearsal';
 done:=public.adaptive_submit(u,a.id,1,'10',decode('00000001ffffffff','hex'),B'00',B'10');
 IF done.correct<>1 OR done.score_milli<>1000 OR done.completed_at IS NULL THEN RAISE EXCEPTION 'server scoring failed'; END IF;
 IF (public.adaptive_submit(u,a.id,1,'10',decode('00000001ffffffff','hex'),B'00',B'10')).id<>done.id THEN RAISE EXCEPTION 'submit replay failed'; END IF;
 BEGIN PERFORM public.adaptive_review(v,a.id); RAISE EXCEPTION 'foreign review accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 IF public.adaptive_review(u,a.id) IS NULL THEN RAISE EXCEPTION 'review unavailable'; END IF;
END $$;
ROLLBACK;
SELECT 'PHASE11_HOSTED_PAID_ENTITLEMENT_SQL_OK' AS result;
