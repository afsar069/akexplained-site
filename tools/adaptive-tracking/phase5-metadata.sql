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
