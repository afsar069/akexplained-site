-- Owner-approved staging-only synthetic fixture. Never execute against production.
-- Caller must check project ref zxzdcrteovjcixpluuyc and disabled endpoint.
BEGIN;
DO $$
DECLARE u uuid; v uuid; a public.adaptive_attempts;
 b jsonb := '{"setId":"p11-stage-paid-browser","level":"all","rev":1,"questions":[{"id":"p11-stage-paid-browser-q1","question":"Synthetic paid question one","options":["A","B","C","D"],"correct_option_id":0},{"id":"p11-stage-paid-browser-q2","question":"Synthetic paid question two","options":["A","B","C","D"],"correct_option_id":1}]}';
 d jsonb := '{"setId":"p11-stage-draft-browser","level":"all","rev":1,"questions":[{"id":"p11-stage-draft-browser-q1","question":"Synthetic draft question","options":["A","B","C","D"],"correct_option_id":0}]}';
BEGIN
 SELECT id INTO STRICT u FROM auth.users WHERE email='synthetic-p11-learner@example.test' AND email_confirmed_at IS NOT NULL AND deleted_at IS NULL;
 SELECT id INTO STRICT v FROM auth.users WHERE email='synthetic-p11-other@example.test' AND email_confirmed_at IS NOT NULL AND deleted_at IS NULL;
 IF u=v OR EXISTS(SELECT 1 FROM auth.users WHERE id NOT IN (u,v)) OR EXISTS(SELECT 1 FROM public.passes) OR EXISTS(SELECT 1 FROM public.site_access) OR EXISTS(SELECT 1 FROM public.mcq_papers) OR EXISTS(SELECT 1 FROM public.adaptive_attempts WHERE set_id IN ('p11-stage-paid-browser','p11-stage-draft-browser')) THEN RAISE EXCEPTION 'unexpected staging fixture state'; END IF;
 INSERT INTO public.mcq_papers(set_id,level,access,status,rev,body) VALUES
 ('p11-stage-paid-browser','all','paid','live',1,b),
 ('p11-stage-draft-browser','all','paid','draft',1,d);
 INSERT INTO public.passes VALUES (u,now()-interval '1 hour',now()+interval '24 hours'),(v,now()-interval '1 hour',now()+interval '1 hour');
 a:=public.adaptive_start_catalogued(v,gen_random_uuid(),'p11-stage-paid-browser','all','exam',NULL);
 IF a.id IS NULL OR a.question_count<>2 THEN RAISE EXCEPTION 'expired-account seed attempt failed'; END IF;
 UPDATE public.passes SET ends_at=now()-interval '1 second' WHERE user_id=v;
 BEGIN PERFORM public.adaptive_resume(v,a.id,ARRAY[]::bigint[]); RAISE EXCEPTION 'expired resume accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
COMMIT;
SELECT 'PHASE11_PAID_BROWSER_FIXTURE_READY' AS result;
