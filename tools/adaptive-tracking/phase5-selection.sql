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
