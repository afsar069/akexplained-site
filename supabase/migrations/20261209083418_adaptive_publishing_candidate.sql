-- Phase 3 candidate: trusted gated publishing integration. Isolated tests only.
-- The existing admin upload/live/draft workflow remains the source of truth.
-- No trigger on legacy publishing, no student-supplied content or scoring rules.
BEGIN;
GRANT SELECT (level,rev,body) ON public.mcq_papers TO service_role;
CREATE TABLE adaptive_private.gated_publishing_config (
 set_id text NOT NULL, level text NOT NULL,
 duration_seconds integer NOT NULL CHECK(duration_seconds BETWEEN 1 AND 86400),
 correct_milli integer NOT NULL CHECK(correct_milli BETWEEN 0 AND 100000),
 wrong_milli integer NOT NULL CHECK(wrong_milli BETWEEN 0 AND 100000),
 PRIMARY KEY(set_id,level)
);
CREATE TABLE adaptive_private.gated_bank_sources (
 bank_id bigint PRIMARY KEY REFERENCES adaptive_private.bank_versions,
 set_id text NOT NULL, level text NOT NULL, source_rev integer NOT NULL,
 fingerprint text NOT NULL
);
CREATE TABLE adaptive_private.gated_question_sources (
 question_version_id bigint PRIMARY KEY REFERENCES adaptive_private.question_versions,
 set_id text NOT NULL, level text NOT NULL
);
ALTER TABLE adaptive_private.gated_question_sources ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON adaptive_private.gated_question_sources FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT ON adaptive_private.gated_question_sources TO service_role;
ALTER TABLE adaptive_private.gated_publishing_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE adaptive_private.gated_bank_sources ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON adaptive_private.gated_publishing_config,adaptive_private.gated_bank_sources FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,UPDATE ON adaptive_private.gated_publishing_config TO service_role;
GRANT SELECT,INSERT ON adaptive_private.gated_bank_sources TO service_role;

-- Trusted overrides are optional; standard defaults are derived from the existing CBT. Read canonical content from the private DB,
-- not from the student request. Store only changed question versions.
CREATE FUNCTION public.adaptive_sync_gated_bank(p_set text,p_level text) RETURNS bigint
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE
 m public.mcq_papers; cfg adaptive_private.gated_publishing_config;
 q jsonb; oldq adaptive_private.question_versions; opts jsonb; keyslot integer;
 version_no integer; next_rev integer; bank_id bigint; v_fingerprint text;
 items jsonb:='[]'::jsonb; src_access text;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended('gated:'||p_set,0));
 SELECT * INTO cfg FROM adaptive_private.gated_publishing_config WHERE set_id=p_set AND level=p_level;
 SELECT set_id,level,access,status,rev,body INTO m.set_id,m.level,m.access,m.status,m.rev,m.body FROM public.mcq_papers WHERE set_id=p_set AND level=p_level;
 IF NOT FOUND OR m.status IS DISTINCT FROM 'live' OR m.access NOT IN ('login','paid')
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF m.rev IS NULL OR m.rev<1 OR m.body->>'setId' IS DISTINCT FROM p_set
 OR m.body->>'level' IS DISTINCT FROM p_level OR m.body->>'rev' IS DISTINCT FROM m.rev::text
 OR jsonb_typeof(m.body->'questions') IS DISTINCT FROM 'array'
 OR jsonb_array_length(m.body->'questions') NOT BETWEEN 1 AND 10000
 THEN RAISE EXCEPTION 'invalid source paper' USING ERRCODE='22023'; END IF;
 -- Existing CBT default: 40 seconds per question, rounded to minutes and clamped
 -- to 5–120 minutes, one mark per correct, no negative marking by default.
 -- Full-bank only here; user-selected count/time/negative marking is a later
 -- per-attempt manifest feature and must not silently change existing CBT.
 IF cfg.set_id IS NULL THEN
   cfg.duration_seconds:=60*greatest(5,least(120,round(jsonb_array_length(m.body->'questions')*40.0/60)::integer));
   cfg.correct_milli:=1000; cfg.wrong_milli:=0;
 END IF;
 -- Set-level source registry cannot safely represent conflicting access by level.
 IF EXISTS(SELECT 1 FROM public.mcq_papers x WHERE x.set_id=p_set AND x.access<>m.access)
 THEN RAISE EXCEPTION 'inconsistent source access' USING ERRCODE='22023'; END IF;
 SELECT access INTO src_access FROM adaptive_private.source_registry WHERE set_id=p_set;
 IF FOUND AND src_access<>m.access THEN RAISE EXCEPTION 'source access change requires reconciliation' USING ERRCODE='22023'; END IF;
 INSERT INTO adaptive_private.source_registry VALUES(p_set,m.access,true)
 ON CONFLICT(set_id) DO UPDATE SET live=true;
 v_fingerprint:=encode(sha256(convert_to(jsonb_build_object('body',m.body,'duration',cfg.duration_seconds,'correct',cfg.correct_milli,'wrong',cfg.wrong_milli,'access',m.access)::text,'UTF8')),'hex');
 SELECT g.bank_id INTO bank_id FROM adaptive_private.gated_bank_sources g
 JOIN adaptive_private.current_banks cb ON cb.bank_id=g.bank_id
 WHERE g.set_id=p_set AND g.level=p_level AND g.fingerprint=v_fingerprint;
 IF FOUND THEN RETURN bank_id; END IF;
 FOR q IN SELECT value FROM jsonb_array_elements(m.body->'questions') LOOP
   opts:=q->'options';
   IF jsonb_typeof(q)<>'object' OR nullif(btrim(q->>'id'),'') IS NULL OR length(q->>'id')>300
   OR nullif(btrim(q->>'question'),'') IS NULL
   OR jsonb_typeof(opts) IS DISTINCT FROM 'array' OR jsonb_array_length(opts)<>4
   OR EXISTS(SELECT 1 FROM jsonb_array_elements(opts) o WHERE jsonb_typeof(o)<>'string' OR btrim(o#>>'{}')='')
   OR (SELECT count(DISTINCT o) FROM jsonb_array_elements(opts) o)<>4
   OR jsonb_typeof(q->'correct_option_id') IS DISTINCT FROM 'number'
   OR (q->>'correct_option_id') !~ '^[0-3]$'
   THEN RAISE EXCEPTION 'unsupported or invalid question' USING ERRCODE='22023'; END IF;
   keyslot:=(q->>'correct_option_id')::integer+1;
   SELECT * INTO oldq FROM adaptive_private.question_versions WHERE stable_id=q->>'id' ORDER BY version DESC LIMIT 1;
   IF FOUND THEN
     IF oldq.source_set<>p_set THEN RAISE EXCEPTION 'question source collision' USING ERRCODE='22023'; END IF;
     version_no:=CASE WHEN oldq.body=q AND oldq.correct_slot=keyslot THEN oldq.version ELSE oldq.version+1 END;
   ELSE version_no:=1; END IF;
   items:=items||jsonb_build_array(jsonb_build_object('stable_id',q->>'id','source_set',p_set,'version',version_no,'correct_slot',keyslot,'body',q));
 END LOOP;
 SELECT coalesce(max(revision),0)+1 INTO next_rev FROM adaptive_private.bank_versions WHERE set_id=p_set AND level=p_level;
 bank_id:=public.adaptive_register_bank(p_set,p_level,next_rev,'standard',cfg.duration_seconds,cfg.correct_milli,cfg.wrong_milli,items);
 IF EXISTS (
  SELECT 1 FROM adaptive_private.bank_versions b CROSS JOIN LATERAL unnest(b.question_refs) ref
  JOIN adaptive_private.gated_question_sources g ON g.question_version_id=ref
  WHERE b.id=bank_id AND (g.set_id<>p_set OR g.level<>p_level)
 ) THEN RAISE EXCEPTION 'question level collision' USING ERRCODE='22023'; END IF;
 INSERT INTO adaptive_private.gated_question_sources
 SELECT ref,p_set,p_level FROM adaptive_private.bank_versions b CROSS JOIN LATERAL unnest(b.question_refs) ref
 WHERE b.id=bank_id ON CONFLICT(question_version_id) DO NOTHING;
 INSERT INTO adaptive_private.gated_bank_sources VALUES(bank_id,p_set,p_level,m.rev,v_fingerprint);
 RETURN bank_id;
END $$;

-- Gated history requires the exact source level to remain live. Do not let
-- a different live level grant access to a draft/unpublished historical paper.
CREATE OR REPLACE FUNCTION adaptive_private.allowed(p_user uuid,p_bank bigint) RETURNS boolean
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
 OR (s.access='free' AND EXISTS(SELECT 1 FROM public.mcq_papers m WHERE m.set_id=s.set_id))
 OR (s.access<>'free' AND NOT EXISTS(SELECT 1 FROM public.mcq_papers m WHERE m.set_id=s.set_id AND m.status='live' AND m.access=s.access
 AND m.level=(SELECT g.level FROM adaptive_private.gated_question_sources g WHERE g.question_version_id=q.id AND g.set_id=s.set_id)))
 OR (s.access='paid' AND NOT (
 EXISTS(SELECT 1 FROM public.passes p WHERE p.user_id=p_user AND p.starts_at<=now() AND p.ends_at>now())
 OR EXISTS(SELECT 1 FROM public.site_access st WHERE st.free_trial_until>now())
 ))
 ));
$$;

-- Normal start automatically syncs a configured gated source. Existing request
-- replay keeps original bank. Unconfigured gated rows cannot be started.
CREATE OR REPLACE FUNCTION public.adaptive_start_registered(p_user uuid,p_request uuid,p_set text,p_level text,p_mode text)
RETURNS public.adaptive_attempts LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE bid bigint; a public.adaptive_attempts; m public.mcq_papers;
BEGIN
 IF p_user IS NULL OR p_request IS NULL THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user::text||':'||p_request::text,0));
 SELECT * INTO a FROM public.adaptive_attempts WHERE user_id=p_user AND request_id=p_request;
 IF FOUND THEN
   IF a.set_id IS DISTINCT FROM p_set OR a.mode IS DISTINCT FROM p_mode OR NOT EXISTS(SELECT 1 FROM adaptive_private.bank_versions b WHERE b.id=a.bank_version_id AND b.level=p_level)
   THEN RAISE EXCEPTION 'request conflict' USING ERRCODE='22023'; END IF;
   RETURN public.adaptive_start(p_user,p_request,a.bank_version_id,p_mode);
 END IF;
 SELECT set_id,level,access,status,rev,body INTO m.set_id,m.level,m.access,m.status,m.rev,m.body FROM public.mcq_papers WHERE set_id=p_set AND level=p_level;
 IF FOUND THEN
   IF m.status<>'live' OR m.access NOT IN ('login','paid') OR NOT EXISTS(SELECT 1 FROM auth.users u WHERE u.id=p_user)
   OR (m.access='paid' AND NOT (
    EXISTS(SELECT 1 FROM public.passes p WHERE p.user_id=p_user AND p.starts_at<=now() AND p.ends_at>now())
    OR EXISTS(SELECT 1 FROM public.site_access st WHERE st.free_trial_until>now())))
   THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
   bid:=public.adaptive_sync_gated_bank(p_set,p_level);
 ELSE
   SELECT bank_id INTO bid FROM adaptive_private.current_banks WHERE set_id=p_set AND level=p_level;
 END IF;
 IF bid IS NULL THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 RETURN public.adaptive_start(p_user,p_request,bid,p_mode);
END $$;
REVOKE ALL ON FUNCTION public.adaptive_sync_gated_bank(text,text),public.adaptive_start_registered(uuid,uuid,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.adaptive_sync_gated_bank(text,text),public.adaptive_start_registered(uuid,uuid,text,text,text) TO service_role;

-- Public-bank importer: trusted deployment worker only, never the student API.
-- Caller must obtain the file from the approved public catalogue at a trusted
-- deployment revision, not an arbitrary client URL/body. No paid file allowed.
CREATE TABLE adaptive_private.free_bank_sources (
 bank_id bigint PRIMARY KEY REFERENCES adaptive_private.bank_versions,
 set_id text NOT NULL, level text NOT NULL, source_rev integer NOT NULL, fingerprint text NOT NULL
);
ALTER TABLE adaptive_private.free_bank_sources ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON adaptive_private.free_bank_sources FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT ON adaptive_private.free_bank_sources TO service_role;
CREATE FUNCTION public.adaptive_publish_free_bank(p_body jsonb,p_kind text,p_duration integer,p_correct integer,p_wrong integer)
RETURNS bigint LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE sid text; lv text; src_rev integer; q jsonb; opts jsonb; keyslot integer;
 oldq adaptive_private.question_versions; version_no integer; next_rev integer; bid bigint;
 fp text; items jsonb:='[]'::jsonb;
BEGIN
 sid:=p_body->>'setId'; lv:=p_body->>'level';
 IF jsonb_typeof(p_body) IS DISTINCT FROM 'object' OR nullif(btrim(sid),'') IS NULL OR length(sid)>200
 OR nullif(btrim(lv),'') IS NULL OR length(lv)>50 OR jsonb_typeof(p_body->'rev') IS DISTINCT FROM 'number'
 OR (p_body->>'rev') !~ '^[1-9][0-9]{0,8}$' OR p_kind NOT IN ('standard','daily')
 OR jsonb_typeof(p_body->'questions') IS DISTINCT FROM 'array'
 OR jsonb_array_length(p_body->'questions') NOT BETWEEN 1 AND 10000
 OR p_duration IS NULL OR p_correct IS NULL OR p_wrong IS NULL
 THEN RAISE EXCEPTION 'invalid public source' USING ERRCODE='22023'; END IF;
 src_rev:=(p_body->>'rev')::integer;
 PERFORM pg_advisory_xact_lock(hashtextextended('gated:'||sid,0));
 IF EXISTS(SELECT 1 FROM public.mcq_papers m WHERE m.set_id=sid)
 OR EXISTS(SELECT 1 FROM adaptive_private.source_registry s WHERE s.set_id=sid AND s.access<>'free')
 THEN RAISE EXCEPTION 'gated source collision' USING ERRCODE='42501'; END IF;
 INSERT INTO adaptive_private.source_registry VALUES(sid,'free',true)
 ON CONFLICT(set_id) DO UPDATE SET live=true;
 fp:=encode(sha256(convert_to(jsonb_build_object('body',p_body,'kind',p_kind,'duration',p_duration,'correct',p_correct,'wrong',p_wrong)::text,'UTF8')),'hex');
 SELECT f.bank_id INTO bid FROM adaptive_private.free_bank_sources f JOIN adaptive_private.current_banks cb ON cb.bank_id=f.bank_id
 WHERE f.set_id=sid AND f.level=lv AND f.fingerprint=fp;
 IF FOUND THEN RETURN bid; END IF;
 IF EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources f JOIN adaptive_private.current_banks cb ON cb.bank_id=f.bank_id WHERE f.set_id=sid AND f.level=lv AND f.source_rev>src_rev)
 THEN RAISE EXCEPTION 'stale public deployment' USING ERRCODE='PT409'; END IF;
 FOR q IN SELECT value FROM jsonb_array_elements(p_body->'questions') LOOP
   opts:=q->'options';
   IF jsonb_typeof(q)<>'object' OR nullif(btrim(q->>'id'),'') IS NULL OR length(q->>'id')>300
   OR nullif(btrim(q->>'question'),'') IS NULL
   OR jsonb_typeof(opts) IS DISTINCT FROM 'array' OR jsonb_array_length(opts)<>4
   OR EXISTS(SELECT 1 FROM jsonb_array_elements(opts) o WHERE jsonb_typeof(o)<>'string' OR btrim(o#>>'{}')='')
   OR (SELECT count(DISTINCT o) FROM jsonb_array_elements(opts) o)<>4
   OR jsonb_typeof(q->'correct_option_id') IS DISTINCT FROM 'number' OR (q->>'correct_option_id') !~ '^[0-3]$'
   THEN RAISE EXCEPTION 'unsupported or invalid question' USING ERRCODE='22023'; END IF;
   keyslot:=(q->>'correct_option_id')::integer+1;
   SELECT * INTO oldq FROM adaptive_private.question_versions WHERE stable_id=q->>'id' ORDER BY version DESC LIMIT 1;
   IF FOUND THEN
     IF oldq.source_set<>sid THEN RAISE EXCEPTION 'question source collision' USING ERRCODE='22023'; END IF;
     version_no:=CASE WHEN oldq.body=q AND oldq.correct_slot=keyslot THEN oldq.version ELSE oldq.version+1 END;
   ELSE version_no:=1; END IF;
   items:=items||jsonb_build_array(jsonb_build_object('stable_id',q->>'id','source_set',sid,'version',version_no,'correct_slot',keyslot,'body',q));
 END LOOP;
 SELECT coalesce(max(revision),0)+1 INTO next_rev FROM adaptive_private.bank_versions WHERE set_id=sid AND level=lv;
 bid:=public.adaptive_register_bank(sid,lv,next_rev,p_kind,p_duration,p_correct,p_wrong,items);
 INSERT INTO adaptive_private.free_bank_sources VALUES(bid,sid,lv,src_rev,fp);
 RETURN bid;
END $$;
REVOKE ALL ON FUNCTION public.adaptive_publish_free_bank(jsonb,text,integer,integer,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.adaptive_publish_free_bank(jsonb,text,integer,integer,integer) TO service_role;


-- Strict session validity for an already Auth-verified identity/token.
-- Only these columns are readable by the service role; no auth token/credential data.
GRANT SELECT (id,user_id,not_after) ON auth.sessions TO service_role;
CREATE FUNCTION public.adaptive_session_active(p_user uuid,p_session uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT EXISTS(SELECT 1 FROM auth.sessions s WHERE s.id=p_session AND s.user_id=p_user
 AND (s.not_after IS NULL OR s.not_after>now()));
$$;
REVOKE ALL ON FUNCTION public.adaptive_session_active(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.adaptive_session_active(uuid,uuid) TO service_role;


-- Server-resolved catalogue start. A missing public source must not fall back
-- to a formerly registered free bank. Existing completed history is preserved.
-- Only a trusted server may supply p_public_bank; not a browser parameter.
CREATE FUNCTION public.adaptive_start_catalogued(p_user uuid,p_request uuid,p_set text,p_level text,p_mode text,p_public_bank bigint)
RETURNS public.adaptive_attempts LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 IF p_user IS NULL OR p_request IS NULL THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user::text||':'||p_request::text,0));
 PERFORM pg_advisory_xact_lock(hashtextextended('gated:'||p_set,0));
 IF p_public_bank IS NULL THEN
   IF NOT EXISTS(SELECT 1 FROM public.mcq_papers m WHERE m.set_id=p_set AND m.level=p_level AND m.status='live')
   THEN RAISE EXCEPTION 'source is unavailable' USING ERRCODE='42501'; END IF;
 ELSE
   IF EXISTS(SELECT 1 FROM public.mcq_papers m WHERE m.set_id=p_set)
   THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
   IF NOT EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources f JOIN adaptive_private.current_banks c ON c.bank_id=f.bank_id
    WHERE f.set_id=p_set AND f.level=p_level AND f.bank_id=p_public_bank)
   THEN RAISE EXCEPTION 'stale source' USING ERRCODE='PT409'; END IF;
 END IF;
 RETURN public.adaptive_start_registered(p_user,p_request,p_set,p_level,p_mode);
END $$;
REVOKE ALL ON FUNCTION public.adaptive_start_catalogued(uuid,uuid,text,text,text,bigint) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.adaptive_start_catalogued(uuid,uuid,text,text,text,bigint) TO service_role;

COMMIT;
