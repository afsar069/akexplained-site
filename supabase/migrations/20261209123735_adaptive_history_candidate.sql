-- Phase 5 isolated candidate. No hosted application or route activation.
BEGIN;
-- Metadata history survives expired entitlements; question content does not.
-- Keyset pagination avoids offset drift and avoids sending compact answer payloads.
CREATE FUNCTION public.adaptive_history(p_user uuid,p_before_time timestamptz,p_before_id uuid,p_limit integer,p_set text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE items jsonb;
BEGIN
 IF p_user IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 OR (p_before_time IS NULL)<>(p_before_id IS NULL)
 OR (p_set IS NOT NULL AND length(p_set) NOT BETWEEN 1 AND 200) THEN RAISE EXCEPTION 'invalid history query' USING ERRCODE='22023'; END IF;
 SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.started_at DESC,x.id DESC),'[]'::jsonb) INTO items FROM (
 SELECT a.id,a.set_id,b.level,b.kind,a.mode,a.question_count,a.started_at,a.deadline,a.completed_at,a.answered,a.correct,a.score_milli,
 CASE WHEN a.completed_at IS NOT NULL THEN 'completed' WHEN a.deadline<=statement_timestamp() THEN 'expired' ELSE 'in_progress' END AS status
 FROM public.adaptive_attempts a JOIN adaptive_private.bank_versions b ON b.id=a.bank_version_id
 WHERE a.user_id=p_user AND (p_set IS NULL OR a.set_id=p_set)
 AND (p_before_time IS NULL OR (a.started_at,a.id)<(p_before_time,p_before_id))
 ORDER BY a.started_at DESC,a.id DESC LIMIT p_limit
 ) x;
 RETURN jsonb_build_object('items',items,'next_cursor',CASE WHEN jsonb_array_length(items)=p_limit THEN jsonb_build_object('started_at',items->(p_limit-1)->>'started_at','id',items->(p_limit-1)->>'id') END);
END $$;
CREATE FUNCTION public.adaptive_attempt_locator(p_user uuid,p_id uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT jsonb_build_object('setId',a.set_id,'level',b.level,'kind',b.kind)
 FROM public.adaptive_attempts a JOIN adaptive_private.bank_versions b ON b.id=a.bank_version_id
 WHERE a.user_id=p_user AND a.id=p_id;
$$;
-- Restore acknowledged state using original immutable order and deadline.
-- Public content requires current catalogue proof from the trusted resolver;
-- gated content needs live canonical fingerprint and current entitlement.
CREATE FUNCTION public.adaptive_resume(p_user uuid,p_id uuid,p_public_current bigint[])
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE a public.adaptive_attempts; b adaptive_private.bank_versions; cb bigint; questions jsonb; t timestamptz:=statement_timestamp();
BEGIN
 SELECT * INTO a FROM public.adaptive_attempts WHERE id=p_id AND user_id=p_user;
 IF NOT FOUND THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 SELECT * INTO STRICT b FROM adaptive_private.bank_versions WHERE id=a.bank_version_id;
 -- Selected/custom manifests need a separate multi-source validator in P5.
 IF b.kind<>'standard' THEN RAISE EXCEPTION 'unsupported resume manifest' USING ERRCODE='22023'; END IF;
 SELECT bank_id INTO cb FROM adaptive_private.current_banks WHERE set_id=b.set_id AND level=b.level;
 IF NOT coalesce(adaptive_private.legacy_current_access(p_user,cb,p_public_current),false)
 OR NOT adaptive_private.allowed(p_user,b.id)
 OR EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources WHERE bank_id=b.id)
 IS DISTINCT FROM EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources WHERE bank_id=cb)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 -- Reject unsupported passage manifests rather than silently omitting a passage.
 IF EXISTS(SELECT 1 FROM unnest(b.question_refs) r JOIN adaptive_private.question_versions q ON q.id=r
 WHERE q.body ? 'passageId' OR q.body ? 'passage') THEN RAISE EXCEPTION 'passage manifest not supported yet' USING ERRCODE='22023'; END IF;
 -- Allowlist fields, not a denylist: never return key/explanation from a live attempt.
 SELECT jsonb_agg(jsonb_build_object('id',q.stable_id,'question',q.body->'question','options',q.body->'options') ORDER BY refs.ord)
 INTO questions FROM unnest(b.question_refs) WITH ORDINALITY refs(qid,ord)
 JOIN adaptive_private.question_versions q ON q.id=refs.qid AND q.source_set=b.set_id;
 IF jsonb_array_length(questions) IS DISTINCT FROM a.question_count THEN RAISE EXCEPTION 'invalid immutable manifest' USING ERRCODE='22023'; END IF;
 RETURN jsonb_build_object('attempt',to_jsonb(a),'questions',questions,'level',b.level,'duration_seconds',b.duration_seconds,
 'correct_milli',b.correct_milli,'wrong_milli',b.wrong_milli,'server_now',t,
 'status',CASE WHEN a.completed_at IS NOT NULL THEN 'completed' WHEN a.deadline<=t THEN 'expired' ELSE 'in_progress' END,
 'remaining_seconds',CASE WHEN a.completed_at IS NOT NULL THEN 0 ELSE greatest(0,ceil(extract(epoch FROM a.deadline-t)))::integer END);
END $$;
REVOKE ALL ON FUNCTION public.adaptive_history(uuid,timestamptz,uuid,integer,text),public.adaptive_attempt_locator(uuid,uuid),public.adaptive_resume(uuid,uuid,bigint[]) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.adaptive_history(uuid,timestamptz,uuid,integer,text),public.adaptive_attempt_locator(uuid,uuid),public.adaptive_resume(uuid,uuid,bigint[]) TO service_role;
COMMIT;
-- Phase 5 selected/custom manifest foundation; isolated candidate only.
BEGIN;
CREATE TABLE adaptive_private.selected_manifests (
 bank_id bigint PRIMARY KEY REFERENCES adaptive_private.bank_versions,
 source_banks bigint[] NOT NULL CHECK(cardinality(source_banks) BETWEEN 1 AND 24),
 primary_count integer NOT NULL CHECK(primary_count BETWEEN 1 AND 12),
 layout text NOT NULL CHECK(layout IN ('selected','custom')),
 CHECK(primary_count<=cardinality(source_banks))
);
ALTER TABLE adaptive_private.selected_manifests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON adaptive_private.selected_manifests FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT,INSERT ON adaptive_private.selected_manifests TO service_role;
CREATE TRIGGER immutable_selected_manifests BEFORE UPDATE OR DELETE ON adaptive_private.selected_manifests
 FOR EACH ROW EXECUTE FUNCTION adaptive_private.immutable_version();

-- Historical selected refs use original source banks, never the latest
-- question order. Every constituent must still pass current access checks.
CREATE FUNCTION adaptive_private.selected_access(p_user uuid,p_bank bigint,p_public_current bigint[])
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT adaptive_private.allowed(p_user,p_bank) AND EXISTS(
 SELECT 1 FROM adaptive_private.selected_manifests m WHERE m.bank_id=p_bank AND NOT EXISTS(
 SELECT 1 FROM unnest(m.source_banks) sid
 LEFT JOIN adaptive_private.bank_versions b ON b.id=sid
 LEFT JOIN adaptive_private.current_banks c ON c.set_id=b.set_id AND c.level=b.level
 WHERE b.id IS NULL OR NOT coalesce(adaptive_private.allowed(p_user,b.id),false)
 OR NOT coalesce(adaptive_private.legacy_current_access(p_user,c.bank_id,p_public_current),false)
 OR EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources f WHERE f.bank_id=b.id)
 IS DISTINCT FROM EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources f WHERE f.bank_id=c.bank_id)
 ));
$$;
-- Trusted server supplies source IDs obtained from its catalogue, never
-- browser refs, scores or question bodies. Original CBT chooses ordered
-- prefix for standard, shuffled primary pool then extra pool for custom.
CREATE FUNCTION public.adaptive_start_selected(p_user uuid,p_request uuid,p_group text,p_level text,p_layout text,
 p_sources bigint[],p_primary integer,p_count integer,p_minutes integer,p_negative integer,p_public_current bigint[])
RETURNS public.adaptive_attempts LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE a public.adaptive_attempts; b adaptive_private.bank_versions; m adaptive_private.selected_manifests;
 sid bigint; bid bigint; rev integer; i integer:=0; primary_refs bigint[]:=ARRAY[]::bigint[];
 extra_refs bigint[]:=ARRAY[]::bigint[]; refs bigint[]; sets text[]:=ARRAY[]::text[]; extra_level text; n integer; v integer;
BEGIN
 IF p_user IS NULL OR p_request IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_group IS NULL OR length(p_group) NOT BETWEEN 1 AND 200 OR p_group !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
 OR p_level IS NULL OR p_level !~ '^[a-z0-9]+(-[a-z0-9]+)*$' OR length(p_level)>50
 OR p_layout IS NULL OR p_layout NOT IN ('selected','custom') OR p_sources IS NULL OR array_ndims(p_sources) IS DISTINCT FROM 1 OR array_lower(p_sources,1)<>1
 OR cardinality(p_sources) NOT BETWEEN 1 AND 24 OR cardinality(p_sources)<>(SELECT count(DISTINCT z) FROM unnest(p_sources) z)
 OR p_primary IS NULL OR p_primary NOT BETWEEN 1 AND 12 OR cardinality(p_sources) NOT IN (p_primary,p_primary*2)
 OR p_count IS NULL OR p_count NOT BETWEEN 1 AND 10000 OR p_minutes IS NULL OR p_minutes NOT BETWEEN 1 AND 120
 OR p_negative IS NULL OR p_negative NOT IN (0,250,330)
 OR (p_layout='selected' AND (p_primary<>1 OR p_minutes<5))
 OR (p_layout='custom' AND right(p_group,7)<>'-custom')
 THEN RAISE EXCEPTION 'invalid selection' USING ERRCODE='22023'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user::text||':'||p_request::text,0));
 SELECT * INTO a FROM public.adaptive_attempts WHERE user_id=p_user AND request_id=p_request;
 IF FOUND THEN
   SELECT * INTO m FROM adaptive_private.selected_manifests WHERE bank_id=a.bank_version_id;
   SELECT * INTO STRICT b FROM adaptive_private.bank_versions WHERE id=a.bank_version_id;
   IF m.bank_id IS NULL OR m.layout<>p_layout OR m.source_banks<>p_sources OR m.primary_count<>p_primary
   OR a.set_id<>p_group OR b.level<>p_level OR a.mode<>'exam' OR a.question_count<>p_count OR b.duration_seconds<>p_minutes*60 OR b.wrong_milli<>p_negative
   THEN RAISE EXCEPTION 'request conflict' USING ERRCODE='PT409'; END IF;
   IF NOT adaptive_private.selected_access(p_user,b.id,p_public_current) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
   RETURN a;
 END IF;
 FOREACH sid IN ARRAY p_sources LOOP
   i:=i+1;
   SELECT * INTO b FROM adaptive_private.bank_versions WHERE id=sid AND kind='standard';
   IF NOT FOUND OR NOT adaptive_private.legacy_current_access(p_user,sid,p_public_current)
   THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
   IF p_layout='selected' AND b.set_id<>p_group THEN RAISE EXCEPTION 'selection source mismatch' USING ERRCODE='22023'; END IF;
   IF p_layout='custom' AND (NOT starts_with(b.set_id,left(p_group,-7)||'-set-') OR substring(b.set_id from length(left(p_group,-7)||'-set-')+1) !~ '^[0-9]+$')
   THEN RAISE EXCEPTION 'custom group mismatch' USING ERRCODE='22023'; END IF;
   IF i<=p_primary THEN
     IF b.level<>p_level OR b.set_id=ANY(sets) THEN RAISE EXCEPTION 'invalid primary source' USING ERRCODE='22023'; END IF;
     sets:=array_append(sets,b.set_id); primary_refs:=primary_refs||b.question_refs;
   ELSE
     IF b.set_id<>sets[i-p_primary] OR b.level=p_level OR (extra_level IS NOT NULL AND b.level<>extra_level)
     THEN RAISE EXCEPTION 'invalid additional level' USING ERRCODE='22023'; END IF;
     extra_level:=b.level; extra_refs:=extra_refs||b.question_refs;
   END IF;
 END LOOP;
 n:=cardinality(primary_refs);
 IF p_count>n+cardinality(extra_refs) OR (cardinality(extra_refs)>0 AND p_count<=n)
 OR (p_layout='selected' AND p_count<least(10,n+cardinality(extra_refs)))
 OR (p_layout='custom' AND (p_minutes<ceil(p_count*30.0/60) OR p_minutes>least(100,greatest(ceil(p_count*30.0/60),floor(p_count*60.0/60)))))
 THEN RAISE EXCEPTION 'invalid selection size or duration' USING ERRCODE='22023'; END IF;
 IF p_layout='selected' THEN refs:=(primary_refs||extra_refs)[1:p_count];
 ELSE
   SELECT ARRAY(SELECT z FROM unnest(primary_refs) z ORDER BY random() LIMIT least(n,p_count))
   ||ARRAY(SELECT z FROM unnest(extra_refs) z ORDER BY random() LIMIT greatest(0,p_count-n)) INTO refs;
   SELECT ARRAY(SELECT z FROM unnest(refs) z ORDER BY random()) INTO refs;
 END IF;
 IF cardinality(refs)<>p_count OR (SELECT count(DISTINCT q.stable_id) FROM unnest(refs) z JOIN adaptive_private.question_versions q ON q.id=z)<>p_count
 THEN RAISE EXCEPTION 'ambiguous selection' USING ERRCODE='22023'; END IF;
 IF EXISTS(SELECT 1 FROM unnest(refs) z JOIN adaptive_private.question_versions q ON q.id=z WHERE q.body ? 'passageId' OR q.body ? 'passage')
 THEN RAISE EXCEPTION 'passage manifest not supported yet' USING ERRCODE='22023'; END IF;
 -- Same lock order as trusted publishing. Selected banks never replace current pointers.
 PERFORM pg_advisory_xact_lock(hashtextextended('gated:'||p_group,0));
 PERFORM pg_advisory_xact_lock(hashtextextended(p_group||':'||p_level,0));
 SELECT coalesce(max(revision),0)+1 INTO rev FROM adaptive_private.bank_versions WHERE set_id=p_group AND level=p_level;
 INSERT INTO adaptive_private.bank_versions(set_id,level,revision,question_refs,duration_seconds,correct_milli,wrong_milli,kind)
 VALUES(p_group,p_level,rev,refs,p_minutes*60,1000,p_negative,'custom') RETURNING id INTO bid;
 INSERT INTO adaptive_private.selected_manifests VALUES(bid,p_sources,p_primary,p_layout);
 IF NOT adaptive_private.selected_access(p_user,bid,p_public_current) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 RETURN public.adaptive_start(p_user,p_request,bid,'exam');
END $$;
REVOKE ALL ON FUNCTION adaptive_private.selected_access(uuid,bigint,bigint[]),public.adaptive_start_selected(uuid,uuid,text,text,text,bigint[],integer,integer,integer,integer,bigint[]) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION adaptive_private.selected_access(uuid,bigint,bigint[]),public.adaptive_start_selected(uuid,uuid,text,text,text,bigint[],integer,integer,integer,integer,bigint[]) TO service_role;
-- Owner-scoped constituent source identities for server-side proof resolution.
CREATE OR REPLACE FUNCTION public.adaptive_attempt_locator(p_user uuid,p_id uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT jsonb_build_object('setId',a.set_id,'level',b.level,'kind',b.kind,'sources',
 CASE WHEN m.bank_id IS NULL THEN jsonb_build_array(jsonb_build_object('setId',b.set_id,'level',b.level))
 ELSE (SELECT jsonb_agg(jsonb_build_object('setId',s.set_id,'level',s.level) ORDER BY r.ord)
 FROM unnest(m.source_banks) WITH ORDINALITY r(bid,ord) JOIN adaptive_private.bank_versions s ON s.id=r.bid) END)
 FROM public.adaptive_attempts a JOIN adaptive_private.bank_versions b ON b.id=a.bank_version_id
 LEFT JOIN adaptive_private.selected_manifests m ON m.bank_id=b.id
 WHERE a.user_id=p_user AND a.id=p_id;
$$;
CREATE OR REPLACE FUNCTION public.adaptive_resume(p_user uuid,p_id uuid,p_public_current bigint[])
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE a public.adaptive_attempts; b adaptive_private.bank_versions; cb bigint; questions jsonb; t timestamptz:=statement_timestamp();
BEGIN
 SELECT * INTO a FROM public.adaptive_attempts WHERE id=p_id AND user_id=p_user;
 IF NOT FOUND THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 SELECT * INTO STRICT b FROM adaptive_private.bank_versions WHERE id=a.bank_version_id;
 IF b.kind='custom' THEN
   IF NOT adaptive_private.selected_access(p_user,b.id,p_public_current) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 ELSIF b.kind='standard' THEN
   SELECT bank_id INTO cb FROM adaptive_private.current_banks WHERE set_id=b.set_id AND level=b.level;
   IF NOT coalesce(adaptive_private.legacy_current_access(p_user,cb,p_public_current),false)
   OR NOT adaptive_private.allowed(p_user,b.id)
   OR EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources WHERE bank_id=b.id)
   IS DISTINCT FROM EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources WHERE bank_id=cb)
   THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 ELSE RAISE EXCEPTION 'unsupported resume manifest' USING ERRCODE='22023'; END IF;
 -- Reject unsupported passage manifests rather than silently omitting a passage.
 IF EXISTS(SELECT 1 FROM unnest(b.question_refs) r JOIN adaptive_private.question_versions q ON q.id=r
 WHERE q.body ? 'passageId' OR q.body ? 'passage') THEN RAISE EXCEPTION 'passage manifest not supported yet' USING ERRCODE='22023'; END IF;
 -- Allowlist fields, not a denylist: never return key/explanation from a live attempt.
 SELECT jsonb_agg(jsonb_build_object('id',q.stable_id,'question',q.body->'question','options',q.body->'options') ORDER BY refs.ord)
 INTO questions FROM unnest(b.question_refs) WITH ORDINALITY refs(qid,ord)
 JOIN adaptive_private.question_versions q ON q.id=refs.qid AND (b.kind='custom' OR q.source_set=b.set_id);
 IF jsonb_array_length(questions) IS DISTINCT FROM a.question_count THEN RAISE EXCEPTION 'invalid immutable manifest' USING ERRCODE='22023'; END IF;
 RETURN jsonb_build_object('attempt',to_jsonb(a),'questions',questions,'level',b.level,'duration_seconds',b.duration_seconds,
 'correct_milli',b.correct_milli,'wrong_milli',b.wrong_milli,'server_now',t,
 'status',CASE WHEN a.completed_at IS NOT NULL THEN 'completed' WHEN a.deadline<=t THEN 'expired' ELSE 'in_progress' END,
 'remaining_seconds',CASE WHEN a.completed_at IS NOT NULL THEN 0 ELSE greatest(0,ceil(extract(epoch FROM a.deadline-t)))::integer END);
END $$;
COMMIT;
-- Isolated Phase 5 candidate. Trusted server only.
BEGIN;
CREATE FUNCTION adaptive_private.attempt_current_access(p_user uuid,p_id uuid,p_public_current bigint[])
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT coalesce((SELECT CASE WHEN b.kind='custom' THEN adaptive_private.selected_access(p_user,b.id,p_public_current)
 WHEN b.kind='standard' THEN adaptive_private.allowed(p_user,b.id)
 AND adaptive_private.legacy_current_access(p_user,c.bank_id,p_public_current)
 AND EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources WHERE bank_id=b.id)
 = EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources WHERE bank_id=c.bank_id)
 ELSE false END
 FROM public.adaptive_attempts a JOIN adaptive_private.bank_versions b ON b.id=a.bank_version_id
 LEFT JOIN adaptive_private.current_banks c ON c.set_id=b.set_id AND c.level=b.level
 WHERE a.user_id=p_user AND a.id=p_id),false);
$$;
CREATE FUNCTION public.adaptive_checked_action(p_user uuid,p_id uuid,p_public_current bigint[],p_action text,
 p_expected integer DEFAULT NULL,p_answers text DEFAULT NULL,p_timing bytea DEFAULT NULL,p_marked varbit DEFAULT NULL,p_seen varbit DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 IF NOT adaptive_private.attempt_current_access(p_user,p_id,p_public_current) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 CASE p_action
 WHEN 'save' THEN RETURN to_jsonb(public.adaptive_save(p_user,p_id,p_expected,p_answers,p_timing,p_marked,p_seen));
 WHEN 'submit' THEN RETURN to_jsonb(public.adaptive_submit(p_user,p_id,p_expected,p_answers,p_timing,p_marked,p_seen));
 WHEN 'finish' THEN RETURN to_jsonb(public.adaptive_finish(p_user,p_id,p_expected));
 WHEN 'review' THEN RETURN public.adaptive_review(p_user,p_id);
 ELSE RAISE EXCEPTION 'invalid action' USING ERRCODE='22023';
 END CASE;
END $$;

-- Resolve logical choices on the trusted server. An existing request reuses
-- its original source IDs, but checks the logical settings and current access.
CREATE FUNCTION public.adaptive_start_selection(p_user uuid,p_request uuid,p_group text,p_level text,p_layout text,
 p_choices jsonb,p_primary integer,p_count integer,p_minutes integer,p_negative integer,p_public_current bigint[])
RETURNS public.adaptive_attempts LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE a public.adaptive_attempts; old_choices jsonb; c jsonb; sid text; lv text; bid bigint; ids bigint[]:=ARRAY[]::bigint[];
BEGIN
 IF p_user IS NULL OR p_request IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF jsonb_typeof(p_choices) IS DISTINCT FROM 'array' OR jsonb_array_length(p_choices) NOT BETWEEN 1 AND 24
 THEN RAISE EXCEPTION 'invalid source choices' USING ERRCODE='22023'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user::text||':'||p_request::text,0));
 SELECT * INTO a FROM public.adaptive_attempts WHERE user_id=p_user AND request_id=p_request;
 IF FOUND THEN
 SELECT m.source_banks,(SELECT jsonb_agg(jsonb_build_object('setId',b.set_id,'level',b.level) ORDER BY r.ord)
 FROM unnest(m.source_banks) WITH ORDINALITY r(id,ord) JOIN adaptive_private.bank_versions b ON b.id=r.id)
 INTO ids,old_choices FROM adaptive_private.selected_manifests m WHERE m.bank_id=a.bank_version_id;
 IF old_choices IS DISTINCT FROM p_choices THEN RAISE EXCEPTION 'request conflict' USING ERRCODE='PT409'; END IF;
 ELSE
 FOR c IN SELECT value FROM jsonb_array_elements(p_choices) LOOP
 IF jsonb_typeof(c) IS DISTINCT FROM 'object' OR NOT (c ? 'setId' AND c ? 'level') OR c-'setId'-'level'<>'{}'::jsonb
 OR jsonb_typeof(c->'setId') IS DISTINCT FROM 'string' OR jsonb_typeof(c->'level') IS DISTINCT FROM 'string'
 THEN RAISE EXCEPTION 'invalid source choices' USING ERRCODE='22023'; END IF;
 sid:=c->>'setId'; lv:=c->>'level';
 IF length(sid) NOT BETWEEN 1 AND 200 OR length(lv) NOT BETWEEN 1 AND 50 OR sid !~ '^[a-z0-9]+(-[a-z0-9]+)*$' OR lv !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
 THEN RAISE EXCEPTION 'invalid source choices' USING ERRCODE='22023'; END IF;
 SELECT bank_id INTO bid FROM adaptive_private.current_banks WHERE set_id=sid AND level=lv;
 -- If not a trusted public pointer, only a canonical gated source is eligible.
 IF NOT coalesce(bid=ANY(p_public_current),false) THEN
 IF NOT EXISTS(SELECT 1 FROM public.mcq_papers m WHERE m.set_id=sid AND m.level=lv AND m.status='live' AND m.access IN ('login','paid')
 AND (m.access='login' OR EXISTS(SELECT 1 FROM public.passes p WHERE p.user_id=p_user AND p.starts_at<=now() AND p.ends_at>now()) OR EXISTS(SELECT 1 FROM public.site_access s WHERE s.free_trial_until>now())))
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 bid:=public.adaptive_sync_gated_bank(sid,lv);
 END IF;
 IF NOT coalesce(adaptive_private.legacy_current_access(p_user,bid,p_public_current),false) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 ids:=array_append(ids,bid);
 END LOOP;
 END IF;
 RETURN public.adaptive_start_selected(p_user,p_request,p_group,p_level,p_layout,ids,p_primary,p_count,p_minutes,p_negative,p_public_current);
END $$;
REVOKE ALL ON FUNCTION adaptive_private.attempt_current_access(uuid,uuid,bigint[]),public.adaptive_checked_action(uuid,uuid,bigint[],text,integer,text,bytea,varbit,varbit),public.adaptive_start_selection(uuid,uuid,text,text,text,jsonb,integer,integer,integer,integer,bigint[]) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION adaptive_private.attempt_current_access(uuid,uuid,bigint[]),public.adaptive_checked_action(uuid,uuid,bigint[],text,integer,text,bytea,varbit,varbit),public.adaptive_start_selection(uuid,uuid,text,text,text,jsonb,integer,integer,integer,integer,bigint[]) TO service_role;
COMMIT;
-- Phase 5 immutable passage support, isolated candidate.
BEGIN;
-- Canonical passage only; browser never supplies the original content.
CREATE FUNCTION adaptive_private.with_question_passage(p_body jsonb,p_q jsonb) RETURNS jsonb
LANGUAGE plpgsql IMMUTABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE passage jsonb; n integer;
BEGIN
 IF p_q ? 'passageId' THEN
   IF jsonb_typeof(p_q->'passageId') IS DISTINCT FROM 'string' OR nullif(p_q->>'passageId','') IS NULL
   OR jsonb_typeof(p_body->'passages') IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'invalid passage reference' USING ERRCODE='22023'; END IF;
   SELECT count(*) INTO n FROM jsonb_array_elements(p_body->'passages') x WHERE x->>'id'=p_q->>'passageId';
   IF n<>1 THEN RAISE EXCEPTION 'missing or ambiguous passage' USING ERRCODE='22023'; END IF;
   SELECT x INTO passage FROM jsonb_array_elements(p_body->'passages') x WHERE x->>'id'=p_q->>'passageId';
 ELSIF p_q ? 'passage' THEN passage:=p_q->'passage';
 ELSE RETURN p_q; END IF;
 IF jsonb_typeof(passage) IS DISTINCT FROM 'object' OR jsonb_typeof(passage->'text') IS DISTINCT FROM 'string'
 OR nullif(btrim(passage->>'text'),'') IS NULL OR length(passage->>'text')>100000
 OR EXISTS(SELECT 1 FROM jsonb_each(passage) e WHERE e.key IN ('id','title','attribution') AND jsonb_typeof(e.value)<>'string')
 THEN RAISE EXCEPTION 'invalid passage' USING ERRCODE='22023'; END IF;
 RETURN jsonb_set(p_q,'{passage}',jsonb_strip_nulls(jsonb_build_object('id',passage->'id','title',passage->'title','attribution',passage->'attribution','text',passage->'text')));
END $$;
-- Do not reuse pre-P5 versions whose passage references were not captured.
CREATE FUNCTION adaptive_private.passages_complete(p_bank bigint) RETURNS boolean
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT NOT EXISTS(SELECT 1 FROM adaptive_private.bank_versions b CROSS JOIN LATERAL unnest(b.question_refs) r
 JOIN adaptive_private.question_versions q ON q.id=r WHERE b.id=p_bank AND (q.body ? 'passageId' OR q.body ? 'passage')
 AND (jsonb_typeof(q.body->'passage'->'text') IS DISTINCT FROM 'string' OR nullif(btrim(q.body->'passage'->>'text'),'') IS NULL));
$$;

CREATE OR REPLACE FUNCTION public.adaptive_sync_gated_bank(p_set text,p_level text) RETURNS bigint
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
 IF FOUND AND adaptive_private.passages_complete(bank_id) THEN RETURN bank_id; END IF;
 FOR q IN SELECT value FROM jsonb_array_elements(m.body->'questions') LOOP
   q:=adaptive_private.with_question_passage(m.body,q);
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
CREATE OR REPLACE FUNCTION public.adaptive_publish_free_bank(p_body jsonb,p_kind text,p_duration integer,p_correct integer,p_wrong integer)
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
 IF FOUND AND adaptive_private.passages_complete(bid) THEN RETURN bid; END IF;
 IF EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources f JOIN adaptive_private.current_banks cb ON cb.bank_id=f.bank_id WHERE f.set_id=sid AND f.level=lv AND f.source_rev>src_rev)
 THEN RAISE EXCEPTION 'stale public deployment' USING ERRCODE='PT409'; END IF;
 FOR q IN SELECT value FROM jsonb_array_elements(p_body->'questions') LOOP
   q:=adaptive_private.with_question_passage(p_body,q);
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
CREATE OR REPLACE FUNCTION public.adaptive_start_selected(p_user uuid,p_request uuid,p_group text,p_level text,p_layout text,
 p_sources bigint[],p_primary integer,p_count integer,p_minutes integer,p_negative integer,p_public_current bigint[])
RETURNS public.adaptive_attempts LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE a public.adaptive_attempts; b adaptive_private.bank_versions; m adaptive_private.selected_manifests;
 sid bigint; bid bigint; rev integer; i integer:=0; primary_refs bigint[]:=ARRAY[]::bigint[];
 extra_refs bigint[]:=ARRAY[]::bigint[]; refs bigint[]; sets text[]:=ARRAY[]::text[]; extra_level text; n integer; v integer;
BEGIN
 IF p_user IS NULL OR p_request IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_group IS NULL OR length(p_group) NOT BETWEEN 1 AND 200 OR p_group !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
 OR p_level IS NULL OR p_level !~ '^[a-z0-9]+(-[a-z0-9]+)*$' OR length(p_level)>50
 OR p_layout IS NULL OR p_layout NOT IN ('selected','custom') OR p_sources IS NULL OR array_ndims(p_sources) IS DISTINCT FROM 1 OR array_lower(p_sources,1)<>1
 OR cardinality(p_sources) NOT BETWEEN 1 AND 24 OR cardinality(p_sources)<>(SELECT count(DISTINCT z) FROM unnest(p_sources) z)
 OR p_primary IS NULL OR p_primary NOT BETWEEN 1 AND 12 OR cardinality(p_sources) NOT IN (p_primary,p_primary*2)
 OR p_count IS NULL OR p_count NOT BETWEEN 1 AND 10000 OR p_minutes IS NULL OR p_minutes NOT BETWEEN 1 AND 120
 OR p_negative IS NULL OR p_negative NOT IN (0,250,330)
 OR (p_layout='selected' AND (p_primary<>1 OR p_minutes<5))
 OR (p_layout='custom' AND right(p_group,7)<>'-custom')
 THEN RAISE EXCEPTION 'invalid selection' USING ERRCODE='22023'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user::text||':'||p_request::text,0));
 SELECT * INTO a FROM public.adaptive_attempts WHERE user_id=p_user AND request_id=p_request;
 IF FOUND THEN
   SELECT * INTO m FROM adaptive_private.selected_manifests WHERE bank_id=a.bank_version_id;
   SELECT * INTO STRICT b FROM adaptive_private.bank_versions WHERE id=a.bank_version_id;
   IF m.bank_id IS NULL OR m.layout<>p_layout OR m.source_banks<>p_sources OR m.primary_count<>p_primary
   OR a.set_id<>p_group OR b.level<>p_level OR a.mode<>'exam' OR a.question_count<>p_count OR b.duration_seconds<>p_minutes*60 OR b.wrong_milli<>p_negative
   THEN RAISE EXCEPTION 'request conflict' USING ERRCODE='PT409'; END IF;
   IF NOT adaptive_private.selected_access(p_user,b.id,p_public_current) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
   RETURN a;
 END IF;
 FOREACH sid IN ARRAY p_sources LOOP
   i:=i+1;
   SELECT * INTO b FROM adaptive_private.bank_versions WHERE id=sid AND kind='standard';
   IF NOT FOUND OR NOT adaptive_private.legacy_current_access(p_user,sid,p_public_current)
   THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
   IF p_layout='selected' AND b.set_id<>p_group THEN RAISE EXCEPTION 'selection source mismatch' USING ERRCODE='22023'; END IF;
   IF p_layout='custom' AND (NOT starts_with(b.set_id,left(p_group,-7)||'-set-') OR substring(b.set_id from length(left(p_group,-7)||'-set-')+1) !~ '^[0-9]+$')
   THEN RAISE EXCEPTION 'custom group mismatch' USING ERRCODE='22023'; END IF;
   IF i<=p_primary THEN
     IF b.level<>p_level OR b.set_id=ANY(sets) THEN RAISE EXCEPTION 'invalid primary source' USING ERRCODE='22023'; END IF;
     sets:=array_append(sets,b.set_id); primary_refs:=primary_refs||b.question_refs;
   ELSE
     IF b.set_id<>sets[i-p_primary] OR b.level=p_level OR (extra_level IS NOT NULL AND b.level<>extra_level)
     THEN RAISE EXCEPTION 'invalid additional level' USING ERRCODE='22023'; END IF;
     extra_level:=b.level; extra_refs:=extra_refs||b.question_refs;
   END IF;
 END LOOP;
 n:=cardinality(primary_refs);
 IF p_count>n+cardinality(extra_refs) OR (cardinality(extra_refs)>0 AND p_count<=n)
 OR (p_layout='selected' AND p_count<least(10,n+cardinality(extra_refs)))
 OR (p_layout='custom' AND (p_minutes<ceil(p_count*30.0/60) OR p_minutes>least(100,greatest(ceil(p_count*30.0/60),floor(p_count*60.0/60)))))
 THEN RAISE EXCEPTION 'invalid selection size or duration' USING ERRCODE='22023'; END IF;
 IF p_layout='selected' THEN refs:=(primary_refs||extra_refs)[1:p_count];
 ELSE
   SELECT ARRAY(SELECT z FROM unnest(primary_refs) z ORDER BY random() LIMIT least(n,p_count))
   ||ARRAY(SELECT z FROM unnest(extra_refs) z ORDER BY random() LIMIT greatest(0,p_count-n)) INTO refs;
   SELECT ARRAY(SELECT z FROM unnest(refs) z ORDER BY random()) INTO refs;
 END IF;
 IF cardinality(refs)<>p_count OR (SELECT count(DISTINCT q.stable_id) FROM unnest(refs) z JOIN adaptive_private.question_versions q ON q.id=z)<>p_count
 THEN RAISE EXCEPTION 'ambiguous selection' USING ERRCODE='22023'; END IF;
 IF EXISTS(SELECT 1 FROM unnest(refs) z JOIN adaptive_private.question_versions q ON q.id=z WHERE (q.body ? 'passageId' OR q.body ? 'passage') AND (jsonb_typeof(q.body->'passage'->'text') IS DISTINCT FROM 'string' OR nullif(btrim(q.body->'passage'->>'text'),'') IS NULL))
 THEN RAISE EXCEPTION 'incomplete passage manifest' USING ERRCODE='22023'; END IF;
 -- Same lock order as trusted publishing. Selected banks never replace current pointers.
 PERFORM pg_advisory_xact_lock(hashtextextended('gated:'||p_group,0));
 PERFORM pg_advisory_xact_lock(hashtextextended(p_group||':'||p_level,0));
 SELECT coalesce(max(revision),0)+1 INTO rev FROM adaptive_private.bank_versions WHERE set_id=p_group AND level=p_level;
 INSERT INTO adaptive_private.bank_versions(set_id,level,revision,question_refs,duration_seconds,correct_milli,wrong_milli,kind)
 VALUES(p_group,p_level,rev,refs,p_minutes*60,1000,p_negative,'custom') RETURNING id INTO bid;
 INSERT INTO adaptive_private.selected_manifests VALUES(bid,p_sources,p_primary,p_layout);
 IF NOT adaptive_private.selected_access(p_user,bid,p_public_current) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 RETURN public.adaptive_start(p_user,p_request,bid,'exam');
END $$;
CREATE OR REPLACE FUNCTION public.adaptive_resume(p_user uuid,p_id uuid,p_public_current bigint[])
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE a public.adaptive_attempts; b adaptive_private.bank_versions; cb bigint; questions jsonb; t timestamptz:=statement_timestamp();
BEGIN
 SELECT * INTO a FROM public.adaptive_attempts WHERE id=p_id AND user_id=p_user;
 IF NOT FOUND THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 SELECT * INTO STRICT b FROM adaptive_private.bank_versions WHERE id=a.bank_version_id;
 IF b.kind='custom' THEN
   IF NOT adaptive_private.selected_access(p_user,b.id,p_public_current) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 ELSIF b.kind='standard' THEN
   SELECT bank_id INTO cb FROM adaptive_private.current_banks WHERE set_id=b.set_id AND level=b.level;
   IF NOT coalesce(adaptive_private.legacy_current_access(p_user,cb,p_public_current),false)
   OR NOT adaptive_private.allowed(p_user,b.id)
   OR EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources WHERE bank_id=b.id)
   IS DISTINCT FROM EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources WHERE bank_id=cb)
   THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 ELSE RAISE EXCEPTION 'unsupported resume manifest' USING ERRCODE='22023'; END IF;
 IF NOT adaptive_private.passages_complete(b.id) THEN RAISE EXCEPTION 'incomplete passage manifest' USING ERRCODE='22023'; END IF;
 -- Allowlist fields, not a denylist: never return key/explanation from a live attempt.
 SELECT jsonb_agg(jsonb_build_object('id',q.stable_id,'question',q.body->'question','options',q.body->'options') || CASE WHEN q.body ? 'passage' THEN jsonb_build_object('passage',jsonb_strip_nulls(jsonb_build_object('id',q.body->'passage'->'id','title',q.body->'passage'->'title','attribution',q.body->'passage'->'attribution','text',q.body->'passage'->'text'))) ELSE '{}'::jsonb END ORDER BY refs.ord)
 INTO questions FROM unnest(b.question_refs) WITH ORDINALITY refs(qid,ord)
 JOIN adaptive_private.question_versions q ON q.id=refs.qid AND (b.kind='custom' OR q.source_set=b.set_id);
 IF jsonb_array_length(questions) IS DISTINCT FROM a.question_count THEN RAISE EXCEPTION 'invalid immutable manifest' USING ERRCODE='22023'; END IF;
 RETURN jsonb_build_object('attempt',to_jsonb(a),'questions',questions,'level',b.level,'duration_seconds',b.duration_seconds,
 'correct_milli',b.correct_milli,'wrong_milli',b.wrong_milli,'server_now',t,
 'status',CASE WHEN a.completed_at IS NOT NULL THEN 'completed' WHEN a.deadline<=t THEN 'expired' ELSE 'in_progress' END,
 'remaining_seconds',CASE WHEN a.completed_at IS NOT NULL THEN 0 ELSE greatest(0,ceil(extract(epoch FROM a.deadline-t)))::integer END);
END $$;
REVOKE ALL ON FUNCTION adaptive_private.with_question_passage(jsonb,jsonb),adaptive_private.passages_complete(bigint) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION adaptive_private.with_question_passage(jsonb,jsonb),adaptive_private.passages_complete(bigint) TO service_role;
COMMIT;
-- Phase 5 metadata-only bootstrap, isolated candidate.
BEGIN;
CREATE FUNCTION public.adaptive_source_metadata(p_user uuid,p_set text,p_level text,p_public_current bigint[])
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE bid bigint; b adaptive_private.bank_versions; body jsonb;
BEGIN
 IF p_user IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user)
 OR p_set IS NULL OR length(p_set) NOT BETWEEN 1 AND 200
 OR p_level IS NULL OR length(p_level) NOT BETWEEN 1 AND 50
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 SELECT bank_id INTO bid FROM adaptive_private.current_banks WHERE set_id=p_set AND level=p_level;
 IF NOT coalesce(bid=ANY(p_public_current),false) THEN
 SELECT m.body INTO body FROM public.mcq_papers m WHERE m.set_id=p_set AND m.level=p_level AND m.status='live' AND m.access IN ('login','paid')
 AND (m.access='login' OR EXISTS(SELECT 1 FROM public.passes p WHERE p.user_id=p_user AND p.starts_at<=now() AND p.ends_at>now()) OR EXISTS(SELECT 1 FROM public.site_access s WHERE s.free_trial_until>now()));
 IF NOT FOUND THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 bid:=public.adaptive_sync_gated_bank(p_set,p_level);
 END IF;
 IF NOT coalesce(adaptive_private.legacy_current_access(p_user,bid,p_public_current),false)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 SELECT * INTO STRICT b FROM adaptive_private.bank_versions WHERE id=bid AND kind='standard';
 RETURN jsonb_build_object('setId',b.set_id,'level',b.level,'count',cardinality(b.question_refs),'durationSeconds',b.duration_seconds);
END $$;
REVOKE ALL ON FUNCTION public.adaptive_source_metadata(uuid,text,text,bigint[]) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.adaptive_source_metadata(uuid,text,text,bigint[]) TO service_role;
COMMIT;
-- Phase 5 legacy summaries, never certify old client-reported results.
BEGIN;
CREATE FUNCTION public.adaptive_legacy_history(p_user uuid,p_before_id bigint,p_limit integer,p_set text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE rows jsonb; result_count bigint;
BEGIN
 IF p_user IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 OR (p_before_id IS NOT NULL AND p_before_id<1)
 OR (p_set IS NOT NULL AND length(p_set) NOT BETWEEN 1 AND 200) THEN RAISE EXCEPTION 'invalid legacy history query' USING ERRCODE='22023'; END IF;
 SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY r.legacy_id::bigint DESC),'[]'::jsonb) INTO rows FROM (
 SELECT legacy_id::text AS legacy_id,bank_id,level,source,total_questions,answered,correct,completed_at,
 'legacy_reported_summary'::text AS provenance,false AS server_scored
 FROM adaptive_private.legacy_run_evidence e
 WHERE e.user_id=p_user AND (p_set IS NULL OR e.bank_id=p_set) AND (p_before_id IS NULL OR e.legacy_id<p_before_id)
 ORDER BY e.legacy_id DESC LIMIT p_limit
 ) r;
 SELECT count(*) INTO result_count FROM adaptive_private.legacy_result_evidence WHERE user_id=p_user AND (p_set IS NULL OR set_id=p_set);
 RETURN jsonb_build_object('items',rows,'saved_result_evidence_count',result_count,
 'next_cursor',CASE WHEN jsonb_array_length(rows)=p_limit THEN rows->(p_limit-1)->>'legacy_id' END);
END $$;
REVOKE ALL ON FUNCTION public.adaptive_legacy_history(uuid,bigint,integer,text) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.adaptive_legacy_history(uuid,bigint,integer,text) TO service_role;
COMMIT;
