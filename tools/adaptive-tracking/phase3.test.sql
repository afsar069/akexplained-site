\set ON_ERROR_STOP on
-- Standalone test cluster, fake Auth and entitlement tables; never run against live.
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE service_role NOLOGIN BYPASSRLS;
CREATE SCHEMA auth;
CREATE TABLE auth.users(id uuid PRIMARY KEY);
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
GRANT USAGE ON SCHEMA auth TO authenticated,service_role;
GRANT SELECT ON auth.users TO service_role;
CREATE TABLE public.passes(user_id uuid,starts_at timestamptz,ends_at timestamptz);
CREATE TABLE public.site_access(free_trial_until timestamptz);
CREATE TABLE public.mcq_papers(set_id text,access text,status text);
GRANT SELECT ON public.passes,public.site_access,public.mcq_papers TO service_role;
\ir phase3-schema.sql
INSERT INTO auth.users VALUES ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002');
INSERT INTO adaptive_private.source_registry VALUES ('free-set','free',true),('paid-set','paid',true);
INSERT INTO public.mcq_papers VALUES ('paid-set','paid','live');
INSERT INTO adaptive_private.question_versions(stable_id,source_set,version,body,correct_slot) VALUES
('q1','free-set',1,'{"options":["A","B","C","D"]}',1),('q2','free-set',1,'{"options":["A","B","C","D"]}',2),('q3','paid-set',1,'{"options":["A","B","C","D"]}',3),
('q1','free-set',2,'{"options":["D","C","B","A"]}',4);
INSERT INTO adaptive_private.bank_versions(set_id,level,revision,question_refs,duration_seconds,correct_milli,wrong_milli,kind) VALUES
('free-set','medium',1,ARRAY[1,2]::bigint[],60,1000,250,'standard'),('paid-set','medium',1,ARRAY[3]::bigint[],60,1000,250,'standard'),
('free-set','medium',2,ARRAY[4,2]::bigint[],60,1000,250,'standard'),('mixed','medium',1,ARRAY[3,1]::bigint[],60,1000,250,'custom'),
('bad','medium',1,ARRAY[1,1]::bigint[],60,1000,250,'custom');
SET ROLE service_role;
DO $$
DECLARE a public.adaptive_attempts; b public.adaptive_attempts; u uuid:='00000000-0000-0000-0000-000000000001'; v uuid:='00000000-0000-0000-0000-000000000002'; req uuid:='10000000-0000-0000-0000-000000000001';
BEGIN
 a:=public.adaptive_start(u,req,1,'exam');
 b:=public.adaptive_start(u,req,1,'exam');
 IF a.id<>b.id OR a.state_version<>0 THEN RAISE EXCEPTION 'start replay mismatch'; END IF;
 BEGIN PERFORM public.adaptive_start(u,req,3,'exam'); RAISE EXCEPTION 'conflict accepted'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 BEGIN PERFORM public.adaptive_start(u,gen_random_uuid(),2,'exam'); RAISE EXCEPTION 'paid allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_start(u,gen_random_uuid(),4,'revision'); RAISE EXCEPTION 'mixed paid allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_start(u,gen_random_uuid(),5,'exam'); RAISE EXCEPTION 'duplicate refs allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_save(v,a.id,0,'12',decode('0000000100000002','hex'),B'00',B'11'); RAISE EXCEPTION 'foreign save allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_save(u,a.id,0,'19',decode('0000000100000002','hex'),B'00',B'11'); RAISE EXCEPTION 'invalid answers accepted'; EXCEPTION WHEN check_violation THEN NULL; END;
 BEGIN PERFORM public.adaptive_review(u,a.id); RAISE EXCEPTION 'early review allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 a:=public.adaptive_save(u,a.id,0,'13',decode('0000000100000002','hex'),B'00',B'11');
 b:=public.adaptive_save(u,a.id,0,'13',decode('0000000100000002','hex'),B'00',B'11');
 IF a.state_version<>1 OR b.state_version<>1 THEN RAISE EXCEPTION 'save replay mismatch'; END IF;
 BEGIN PERFORM public.adaptive_save(u,a.id,0,'12',decode('0000000100000002','hex'),B'00',B'11'); RAISE EXCEPTION 'stale accepted'; EXCEPTION WHEN serialization_failure THEN NULL; END;
 BEGIN PERFORM public.adaptive_finish(v,a.id,1); RAISE EXCEPTION 'foreign finish allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 a:=public.adaptive_finish(u,a.id,1); b:=public.adaptive_finish(u,a.id,1);
 IF a.correct<>1 OR a.answered<>2 OR a.score_milli<>750 OR a.state_version<>2 OR b.state_version<>2 THEN RAISE EXCEPTION 'score/replay mismatch'; END IF;
 IF public.adaptive_review(u,a.id)->0->>'correct_slot'<>'1' THEN RAISE EXCEPTION 'historical key mismatch'; END IF;
 BEGIN PERFORM public.adaptive_review(v,a.id); RAISE EXCEPTION 'foreign review allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_save(u,a.id,2,'12',decode('0000000100000002','hex'),B'00',B'11'); RAISE EXCEPTION 'completed mutation accepted'; EXCEPTION WHEN object_not_in_prerequisite_state THEN NULL; END;
 BEGIN UPDATE public.adaptive_attempts SET score_milli=999,state_version=state_version+1 WHERE id=a.id; RAISE EXCEPTION 'direct completed mutation accepted'; EXCEPTION WHEN object_not_in_prerequisite_state THEN NULL; END;
END $$;
RESET ROLE;
INSERT INTO public.passes VALUES ('00000000-0000-0000-0000-000000000001',now()-interval '1 hour',now()+interval '1 hour');
SET ROLE service_role;
DO $$ DECLARE a public.adaptive_attempts; u uuid:='00000000-0000-0000-0000-000000000001'; BEGIN
 a:=public.adaptive_start(u,gen_random_uuid(),4,'revision');
 a:=public.adaptive_save(u,a.id,0,'31',decode('0000000100000002','hex'),B'00',B'11');
 a:=public.adaptive_finish(u,a.id,1);
 IF a.correct<>2 OR a.mode<>'revision' THEN RAISE EXCEPTION 'custom score mismatch'; END IF;
END $$;
RESET ROLE;
UPDATE public.passes SET ends_at=now()-interval '1 minute';
SET ROLE service_role;
DO $$ DECLARE u uuid:='00000000-0000-0000-0000-000000000001'; a uuid; BEGIN
 SELECT id INTO a FROM public.adaptive_attempts WHERE mode='revision';
 BEGIN PERFORM public.adaptive_review(u,a); RAISE EXCEPTION 'expired review allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
DO $$ BEGIN
 IF (SELECT count(*) FROM public.adaptive_attempts)<>0 THEN RAISE EXCEPTION 'cross account RLS leak'; END IF;
 BEGIN PERFORM public.adaptive_start('00000000-0000-0000-0000-000000000001',gen_random_uuid(),1,'exam'); RAISE EXCEPTION 'RPC publicly executable'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM count(*) FROM adaptive_private.question_versions; RAISE EXCEPTION 'question key leak'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN UPDATE public.adaptive_attempts SET score_milli=999; RAISE EXCEPTION 'client score mutation allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
DO $$ BEGIN IF (SELECT count(*) FROM public.adaptive_attempts)<>2 THEN RAISE EXCEPTION 'own read failure'; END IF; END $$;
RESET ROLE;
SET ROLE anon;
DO $$ BEGIN BEGIN PERFORM count(*) FROM public.adaptive_attempts; RAISE EXCEPTION 'anonymous leak'; EXCEPTION WHEN insufficient_privilege THEN NULL; END; END $$;
RESET ROLE;
SELECT 'PHASE3_SQL_FOUNDATION_OK' AS result;
