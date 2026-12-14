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
