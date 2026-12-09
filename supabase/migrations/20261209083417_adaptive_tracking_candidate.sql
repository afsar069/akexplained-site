-- Phase 3 migration candidate, isolated testing only. Not a live migration.
-- Supabase prerequisites: auth.users, auth.uid(), public.passes, public.site_access,
-- public.mcq_papers, anon/authenticated/service_role. Never expose adaptive_private.
BEGIN;
-- Existing hosted ACLs do not grant service_role these reads. Grant only
-- the columns needed by the invoker RPCs (never auth credentials).
GRANT SELECT (id) ON auth.users TO service_role;
GRANT SELECT (set_id,access,status) ON public.mcq_papers TO service_role;
GRANT SELECT (user_id,starts_at,ends_at) ON public.passes TO service_role;
GRANT SELECT (free_trial_until) ON public.site_access TO service_role;
CREATE SCHEMA adaptive_private;
REVOKE ALL ON SCHEMA adaptive_private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA adaptive_private TO service_role;

CREATE TABLE adaptive_private.source_registry (
 set_id text PRIMARY KEY, access text NOT NULL CHECK (access IN ('free','login','paid')),
 live boolean NOT NULL DEFAULT false
);
CREATE TABLE adaptive_private.question_versions (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY CHECK(id BETWEEN 1 AND 4294967295),
 stable_id text NOT NULL, source_set text NOT NULL REFERENCES adaptive_private.source_registry,
 version integer NOT NULL CHECK(version>0), body jsonb NOT NULL,
 correct_slot smallint NOT NULL CHECK(correct_slot BETWEEN 1 AND 4),
 UNIQUE(stable_id,version),
 CHECK(jsonb_typeof(body)='object' AND body ? 'options' AND jsonb_typeof(body->'options')='array' AND jsonb_array_length(body->'options')=4)
);
CREATE TABLE adaptive_private.bank_versions (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 set_id text NOT NULL, level text NOT NULL, revision integer NOT NULL CHECK(revision>0),
 question_refs bigint[] NOT NULL CHECK(cardinality(question_refs) BETWEEN 1 AND 10000),
 duration_seconds integer NOT NULL CHECK(duration_seconds BETWEEN 1 AND 86400),
 correct_milli integer NOT NULL CHECK(correct_milli BETWEEN 0 AND 100000),
 wrong_milli integer NOT NULL CHECK(wrong_milli BETWEEN 0 AND 100000),
 kind text NOT NULL CHECK(kind IN ('standard','custom','daily')),
 UNIQUE(set_id,level,revision)
);
CREATE FUNCTION adaptive_private.immutable_version() RETURNS trigger
LANGUAGE plpgsql SET search_path='' AS $$ BEGIN
 RAISE EXCEPTION 'immutable historical version' USING ERRCODE='55000';
END $$;
CREATE TRIGGER immutable_questions BEFORE UPDATE OR DELETE ON adaptive_private.question_versions
FOR EACH ROW EXECUTE FUNCTION adaptive_private.immutable_version();
CREATE TRIGGER immutable_banks BEFORE UPDATE OR DELETE ON adaptive_private.bank_versions
FOR EACH ROW EXECUTE FUNCTION adaptive_private.immutable_version();

CREATE TABLE public.adaptive_attempts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 request_id uuid NOT NULL, bank_version_id bigint NOT NULL REFERENCES adaptive_private.bank_versions,
 set_id text NOT NULL, mode text NOT NULL CHECK(mode IN ('exam','revision','daily')),
 state_version integer NOT NULL DEFAULT 0 CHECK(state_version>=0),
 encoding_version smallint NOT NULL DEFAULT 1 CHECK(encoding_version=1),
 question_count integer NOT NULL CHECK(question_count BETWEEN 1 AND 10000),
 answers text NOT NULL, timing bytea NOT NULL, marked varbit NOT NULL, seen varbit NOT NULL,
 started_at timestamptz NOT NULL, deadline timestamptz NOT NULL CHECK(deadline>started_at),
 completed_at timestamptz, answered integer, correct integer, score_milli bigint,
 UNIQUE(user_id,request_id),
 CHECK(answers ~ '^[0-4]+$' AND length(answers)=question_count),
 CHECK(octet_length(timing)=question_count*4 AND bit_length(marked)=question_count AND bit_length(seen)=question_count),
 CHECK((completed_at IS NULL AND answered IS NULL AND correct IS NULL AND score_milli IS NULL)
    OR (completed_at IS NOT NULL AND answered IS NOT NULL AND correct IS NOT NULL AND score_milli IS NOT NULL
       AND correct BETWEEN 0 AND answered AND answered BETWEEN 0 AND question_count AND completed_at>=started_at))
);
CREATE INDEX adaptive_attempts_user_set ON public.adaptive_attempts(user_id,set_id,completed_at DESC);
CREATE INDEX adaptive_attempts_user_completed ON public.adaptive_attempts(user_id,completed_at DESC);

ALTER TABLE adaptive_private.source_registry ENABLE ROW LEVEL SECURITY;
ALTER TABLE adaptive_private.question_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE adaptive_private.bank_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.adaptive_attempts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA adaptive_private FROM PUBLIC,anon,authenticated;
REVOKE ALL ON public.adaptive_attempts FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.adaptive_attempts TO authenticated;
CREATE POLICY adaptive_attempts_own_read ON public.adaptive_attempts FOR SELECT TO authenticated
 USING ((SELECT auth.uid())=user_id);
GRANT SELECT,INSERT,UPDATE ON adaptive_private.source_registry TO service_role;
GRANT SELECT,INSERT ON adaptive_private.question_versions,adaptive_private.bank_versions TO service_role;
GRANT USAGE,SELECT ON ALL SEQUENCES IN SCHEMA adaptive_private TO service_role;
GRANT SELECT,INSERT,UPDATE ON public.adaptive_attempts TO service_role;

-- Completed state cannot be overwritten, even by the trusted service's normal update path.
CREATE FUNCTION adaptive_private.guard_attempt() RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$
BEGIN
 IF OLD.completed_at IS NOT NULL OR NEW.id<>OLD.id OR NEW.user_id<>OLD.user_id OR NEW.request_id<>OLD.request_id
 OR NEW.bank_version_id<>OLD.bank_version_id OR NEW.set_id<>OLD.set_id OR NEW.mode<>OLD.mode
 OR NEW.question_count<>OLD.question_count OR NEW.started_at<>OLD.started_at OR NEW.deadline<>OLD.deadline
 OR NEW.state_version<>OLD.state_version+1 THEN RAISE EXCEPTION 'invalid attempt transition' USING ERRCODE='55000'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER adaptive_attempt_guard BEFORE UPDATE ON public.adaptive_attempts FOR EACH ROW EXECUTE FUNCTION adaptive_private.guard_attempt();

-- All source permissions checked for each bank; gated content also checked against current live catalogue.
CREATE FUNCTION adaptive_private.allowed(p_user uuid,p_bank bigint) RETURNS boolean
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT EXISTS(SELECT 1 FROM auth.users u WHERE u.id=p_user)
 AND EXISTS (
 SELECT 1 FROM adaptive_private.bank_versions b
 WHERE b.id=p_bank
 AND cardinality(b.question_refs)=(SELECT count(DISTINCT x) FROM unnest(b.question_refs) x)
 AND NOT EXISTS (
 SELECT 1 FROM unnest(b.question_refs) ref
 LEFT JOIN adaptive_private.question_versions q ON q.id=ref
 LEFT JOIN adaptive_private.source_registry s ON s.set_id=q.source_set
 WHERE q.id IS NULL OR s.set_id IS NULL OR NOT s.live
 OR (s.access<>'free' AND NOT EXISTS(SELECT 1 FROM public.mcq_papers m WHERE m.set_id=s.set_id AND m.status='live' AND m.access=s.access))
 OR (s.access='paid' AND NOT (
 EXISTS(SELECT 1 FROM public.passes p WHERE p.user_id=p_user AND p.starts_at<=now() AND p.ends_at>now())
 OR EXISTS(SELECT 1 FROM public.site_access st WHERE st.free_trial_until>now())
 ))
 ));
$$;
-- Public RPCs are exclusively server-role callable. p_user comes from verified Auth,
-- never from the browser body. Adapter and real Supabase integration remain required.
CREATE FUNCTION public.adaptive_start(p_user uuid,p_request uuid,p_bank bigint,p_mode text)
RETURNS public.adaptive_attempts LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE b adaptive_private.bank_versions; a public.adaptive_attempts; n integer; t timestamptz;
BEGIN
 IF p_user IS NULL OR p_request IS NULL OR p_mode IS NULL OR NOT adaptive_private.allowed(p_user,p_bank) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 SELECT * INTO STRICT b FROM adaptive_private.bank_versions WHERE id=p_bank;
 IF p_mode NOT IN ('exam','revision','daily') OR (p_mode='exam' AND b.kind='daily') OR (p_mode='daily' AND b.kind<>'daily') THEN RAISE EXCEPTION 'invalid mode' USING ERRCODE='22023'; END IF;
 n:=cardinality(b.question_refs); t:=clock_timestamp();
 INSERT INTO public.adaptive_attempts(user_id,request_id,bank_version_id,set_id,mode,question_count,answers,timing,marked,seen,started_at,deadline)
 VALUES(p_user,p_request,p_bank,b.set_id,p_mode,n,repeat('0',n),decode(repeat('ffffffff',n),'hex'),repeat('0',n)::varbit,repeat('0',n)::varbit,t,t+b.duration_seconds*interval '1 second')
 ON CONFLICT(user_id,request_id) DO NOTHING;
 SELECT * INTO STRICT a FROM public.adaptive_attempts WHERE user_id=p_user AND request_id=p_request;
 IF a.bank_version_id<>p_bank OR a.mode<>p_mode THEN RAISE EXCEPTION 'request conflict' USING ERRCODE='22023'; END IF;
 RETURN a;
END $$;

CREATE FUNCTION public.adaptive_save(p_user uuid,p_id uuid,p_expected integer,p_answers text,p_timing bytea,p_marked varbit,p_seen varbit)
RETURNS public.adaptive_attempts LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE a public.adaptive_attempts;
BEGIN
 SELECT * INTO a FROM public.adaptive_attempts WHERE id=p_id AND user_id=p_user FOR UPDATE;
 IF NOT FOUND OR NOT adaptive_private.allowed(p_user,a.bank_version_id) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF a.completed_at IS NOT NULL THEN RAISE EXCEPTION 'already completed' USING ERRCODE='55000'; END IF;
 IF p_expected IS NULL OR p_expected<0 OR p_answers IS NULL OR p_timing IS NULL OR p_marked IS NULL OR p_seen IS NULL THEN RAISE EXCEPTION 'invalid payload' USING ERRCODE='22023'; END IF;
 IF a.state_version=p_expected+1 AND a.answers=p_answers AND a.timing=p_timing AND a.marked=p_marked AND a.seen=p_seen THEN RETURN a; END IF;
 IF a.state_version<>p_expected THEN RAISE EXCEPTION 'stale state' USING ERRCODE='PT409'; END IF;
 IF clock_timestamp()>a.deadline THEN RAISE EXCEPTION 'deadline passed' USING ERRCODE='55000'; END IF;
 UPDATE public.adaptive_attempts SET answers=p_answers,timing=p_timing,marked=p_marked,seen=p_seen,state_version=state_version+1 WHERE id=p_id RETURNING * INTO a;
 RETURN a;
END $$;

CREATE FUNCTION public.adaptive_finish(p_user uuid,p_id uuid,p_expected integer)
RETURNS public.adaptive_attempts LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE a public.adaptive_attempts; b adaptive_private.bank_versions; ans integer; cor integer;
BEGIN
 SELECT * INTO a FROM public.adaptive_attempts WHERE id=p_id AND user_id=p_user FOR UPDATE;
 IF NOT FOUND OR NOT adaptive_private.allowed(p_user,a.bank_version_id) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF a.completed_at IS NOT NULL THEN RETURN a; END IF;
 IF p_expected IS NULL OR a.state_version<>p_expected THEN RAISE EXCEPTION 'stale state' USING ERRCODE='PT409'; END IF;
 SELECT * INTO STRICT b FROM adaptive_private.bank_versions WHERE id=a.bank_version_id;
 SELECT count(*) FILTER(WHERE substring(a.answers,i::int,1)<>'0'),
 count(*) FILTER(WHERE substring(a.answers,i::int,1)::int=q.correct_slot)
 INTO ans,cor FROM unnest(b.question_refs) WITH ORDINALITY as refs(ref,i)
 JOIN adaptive_private.question_versions q ON q.id=refs.ref;
 UPDATE public.adaptive_attempts SET answered=ans,correct=cor,score_milli=cor::bigint*b.correct_milli-(ans-cor)::bigint*b.wrong_milli,
 completed_at=clock_timestamp(),state_version=state_version+1 WHERE id=p_id RETURNING * INTO a;
 RETURN a;
END $$;

CREATE FUNCTION public.adaptive_review(p_user uuid,p_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE a public.adaptive_attempts; result jsonb;
BEGIN
 SELECT * INTO a FROM public.adaptive_attempts WHERE id=p_id AND user_id=p_user AND completed_at IS NOT NULL;
 IF NOT FOUND OR NOT adaptive_private.allowed(p_user,a.bank_version_id) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 SELECT jsonb_agg(jsonb_build_object('question_version_id',q.id,'stable_id',q.stable_id,'body',q.body,'correct_slot',q.correct_slot,'selected_slot',substring(a.answers,r.i::int,1)::int) ORDER BY r.i)
 INTO result FROM adaptive_private.bank_versions b CROSS JOIN LATERAL unnest(b.question_refs) WITH ORDINALITY r(ref,i)
 JOIN adaptive_private.question_versions q ON q.id=r.ref WHERE b.id=a.bank_version_id;
 RETURN result;
END $$;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA adaptive_private FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION adaptive_private.allowed(uuid,bigint) TO service_role;
REVOKE ALL ON FUNCTION public.adaptive_start(uuid,uuid,bigint,text),public.adaptive_save(uuid,uuid,integer,text,bytea,varbit,varbit),public.adaptive_finish(uuid,uuid,integer),public.adaptive_review(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.adaptive_start(uuid,uuid,bigint,text),public.adaptive_save(uuid,uuid,integer,text,bytea,varbit,varbit),public.adaptive_finish(uuid,uuid,integer),public.adaptive_review(uuid,uuid) TO service_role;
-- auth.users read for existence check must be validated in real Supabase staging;
-- service role has existing privileges on passes/site_access/mcq_papers.
-- Registration: service-only, immutable normalized input from a trusted publisher.
-- No browser route accepts these inputs. Revision identity is checked by full equality.
CREATE TABLE adaptive_private.current_banks (
 set_id text NOT NULL, level text NOT NULL, bank_id bigint NOT NULL REFERENCES adaptive_private.bank_versions,
 PRIMARY KEY(set_id,level)
);
ALTER TABLE adaptive_private.current_banks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON adaptive_private.current_banks FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,UPDATE ON adaptive_private.current_banks TO service_role;
CREATE FUNCTION public.adaptive_register_bank(p_set text,p_level text,p_revision integer,p_kind text,
 p_duration integer,p_correct integer,p_wrong integer,p_questions jsonb)
RETURNS bigint LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE q jsonb; s text; v integer; k integer; qid bigint; refs bigint[]:=ARRAY[]::bigint[];
 oldq adaptive_private.question_versions; b adaptive_private.bank_versions; current_rev integer;
BEGIN
 IF p_set IS NULL OR length(p_set) NOT BETWEEN 1 AND 200 OR p_level IS NULL OR length(p_level) NOT BETWEEN 1 AND 50
 OR p_revision IS NULL OR p_revision<1 OR p_kind IS NULL OR p_kind NOT IN ('standard','daily','custom')
 OR p_duration IS NULL OR p_correct IS NULL OR p_wrong IS NULL
 OR p_questions IS NULL OR jsonb_typeof(p_questions)<>'array' OR jsonb_array_length(p_questions) NOT BETWEEN 1 AND 10000
 THEN RAISE EXCEPTION 'invalid registration' USING ERRCODE='22023'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_set||':'||p_level,0));
 FOR q IN SELECT value FROM jsonb_array_elements(p_questions) LOOP
   s:=q->>'source_set'; v:=(q->>'version')::integer; k:=(q->>'correct_slot')::integer;
   IF q->>'stable_id' IS NULL OR length(q->>'stable_id') NOT BETWEEN 1 AND 300 OR s IS NULL OR v IS NULL OR v<1
      OR k IS NULL OR k NOT BETWEEN 1 AND 4 OR (p_kind<>'custom' AND s<>p_set)
      OR NOT EXISTS(SELECT 1 FROM adaptive_private.source_registry sr WHERE sr.set_id=s AND sr.live)
      OR q->'body' IS NULL OR jsonb_typeof(q->'body')<>'object'
      OR jsonb_typeof(q->'body'->'options') IS DISTINCT FROM 'array'
      OR jsonb_array_length(q->'body'->'options')<>4
      OR (SELECT count(DISTINCT x) FROM jsonb_array_elements(q->'body'->'options') x)<>4
   THEN RAISE EXCEPTION 'invalid question version' USING ERRCODE='22023'; END IF;
   INSERT INTO adaptive_private.question_versions(stable_id,source_set,version,body,correct_slot)
   VALUES(q->>'stable_id',s,v,q->'body',k) ON CONFLICT(stable_id,version) DO NOTHING RETURNING id INTO qid;
   IF qid IS NULL THEN
     SELECT * INTO STRICT oldq FROM adaptive_private.question_versions WHERE stable_id=q->>'stable_id' AND version=v;
     IF oldq.source_set<>s OR oldq.body IS DISTINCT FROM q->'body' OR oldq.correct_slot<>k
     THEN RAISE EXCEPTION 'question version conflict' USING ERRCODE='22023'; END IF;
     qid:=oldq.id;
   END IF;
   IF qid=ANY(refs) OR EXISTS(SELECT 1 FROM adaptive_private.question_versions x WHERE x.id=ANY(refs) AND x.stable_id=q->>'stable_id')
   THEN RAISE EXCEPTION 'duplicate question identity' USING ERRCODE='22023'; END IF;
   refs:=array_append(refs,qid);
 END LOOP;
 INSERT INTO adaptive_private.bank_versions(set_id,level,revision,question_refs,duration_seconds,correct_milli,wrong_milli,kind)
 VALUES(p_set,p_level,p_revision,refs,p_duration,p_correct,p_wrong,p_kind) ON CONFLICT(set_id,level,revision) DO NOTHING RETURNING * INTO b;
 IF b.id IS NULL THEN
   SELECT * INTO STRICT b FROM adaptive_private.bank_versions WHERE set_id=p_set AND level=p_level AND revision=p_revision;
   IF b.question_refs<>refs OR b.duration_seconds<>p_duration OR b.correct_milli<>p_correct OR b.wrong_milli<>p_wrong OR b.kind<>p_kind
   THEN RAISE EXCEPTION 'bank version conflict' USING ERRCODE='22023'; END IF;
 END IF;
 SELECT bv.revision INTO current_rev FROM adaptive_private.current_banks cb JOIN adaptive_private.bank_versions bv ON bv.id=cb.bank_id WHERE cb.set_id=p_set AND cb.level=p_level;
 IF current_rev IS NULL OR p_revision>current_rev THEN
   INSERT INTO adaptive_private.current_banks VALUES(p_set,p_level,b.id)
   ON CONFLICT(set_id,level) DO UPDATE SET bank_id=EXCLUDED.bank_id;
 END IF;
 RETURN b.id;
END $$;
-- Select latest trusted registered version only, except already-created idempotent starts.
CREATE FUNCTION public.adaptive_start_registered(p_user uuid,p_request uuid,p_set text,p_level text,p_mode text)
RETURNS public.adaptive_attempts LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE bid bigint; a public.adaptive_attempts;
BEGIN
 IF p_user IS NULL OR p_request IS NULL THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 SELECT * INTO a FROM public.adaptive_attempts WHERE user_id=p_user AND request_id=p_request;
 IF FOUND THEN
   IF a.set_id IS DISTINCT FROM p_set OR a.mode IS DISTINCT FROM p_mode OR NOT EXISTS(SELECT 1 FROM adaptive_private.bank_versions b WHERE b.id=a.bank_version_id AND b.level=p_level)
   THEN RAISE EXCEPTION 'request conflict' USING ERRCODE='22023'; END IF;
   RETURN public.adaptive_start(p_user,p_request,a.bank_version_id,p_mode);
 END IF;
 SELECT bank_id INTO bid FROM adaptive_private.current_banks WHERE set_id=p_set AND level=p_level;
 IF bid IS NULL THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 RETURN public.adaptive_start(p_user,p_request,bid,p_mode);
END $$;
-- A final payload is saved and scored in one transaction. Identical retry returns
-- the completed row; a different final payload cannot alter it.
CREATE FUNCTION public.adaptive_submit(p_user uuid,p_id uuid,p_expected integer,p_answers text,p_timing bytea,p_marked varbit,p_seen varbit)
RETURNS public.adaptive_attempts LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE a public.adaptive_attempts;
BEGIN
 SELECT * INTO a FROM public.adaptive_attempts WHERE id=p_id AND user_id=p_user FOR UPDATE;
 IF NOT FOUND OR NOT adaptive_private.allowed(p_user,a.bank_version_id) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF a.completed_at IS NOT NULL THEN
   IF a.answers IS DISTINCT FROM p_answers OR a.timing IS DISTINCT FROM p_timing OR a.marked IS DISTINCT FROM p_marked OR a.seen IS DISTINCT FROM p_seen
   THEN RAISE EXCEPTION 'completed submission conflict' USING ERRCODE='55000'; END IF;
   RETURN a;
 END IF;
 a:=public.adaptive_save(p_user,p_id,p_expected,p_answers,p_timing,p_marked,p_seen);
 RETURN public.adaptive_finish(p_user,p_id,a.state_version);
END $$;
REVOKE ALL ON FUNCTION public.adaptive_register_bank(text,text,integer,text,integer,integer,integer,jsonb),public.adaptive_start_registered(uuid,uuid,text,text,text),public.adaptive_submit(uuid,uuid,integer,text,bytea,varbit,varbit) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.adaptive_register_bank(text,text,integer,text,integer,integer,integer,jsonb),public.adaptive_start_registered(uuid,uuid,text,text,text),public.adaptive_submit(uuid,uuid,integer,text,bytea,varbit,varbit) TO service_role;

COMMIT;
