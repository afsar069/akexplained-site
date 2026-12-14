-- Isolated P6 authenticated reference and preview candidate.
BEGIN;
GRANT SELECT(name) ON public.topics TO service_role;
GRANT SELECT(name,kind) ON public.exams TO service_role;
CREATE FUNCTION public.adaptive_notebook_reference(p_user uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
BEGIN
 IF p_user IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 RETURN jsonb_build_object('taxonomy',coalesce((SELECT jsonb_agg(jsonb_build_object('id',id,'name',name,'kind',kind,'parent_id',parent_id) ORDER BY name,id) FROM public.topics),'[]'::jsonb),
 'exams',coalesce((SELECT jsonb_agg(jsonb_build_object('id',id,'name',name) ORDER BY name,id) FROM public.exams WHERE kind='exam'),'[]'::jsonb));
END $$;
-- Current question stem only, no options, answer, explanation or historical key.
-- Re-evaluate eligibility and current access at the point of content release.
CREATE FUNCTION public.adaptive_notebook_preview(p_user uuid,p_stable text,p_public_current bigint[])
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE src text; ref bigint; n bigint; stem text;
BEGIN
 IF p_user IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_stable IS NULL OR length(p_stable) NOT BETWEEN 1 AND 300 THEN RAISE EXCEPTION 'invalid question' USING ERRCODE='22023'; END IF;
 SELECT m.source_set INTO src FROM adaptive_private.notebook_mistakes(p_user,NULL) m
 LEFT JOIN adaptive_private.notebook_overrides o ON o.user_id=p_user AND o.stable_id=m.stable_id
 WHERE m.stable_id=p_stable AND o.disposition IS DISTINCT FROM 'removed';
 IF NOT FOUND THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 SELECT count(DISTINCT q.id),min(q.id) INTO n,ref FROM adaptive_private.current_banks c
 JOIN adaptive_private.bank_versions b ON b.id=c.bank_id AND b.kind='standard'
 JOIN adaptive_private.question_versions q ON q.id=ANY(b.question_refs)
 WHERE c.set_id=src AND q.source_set=src AND q.stable_id=p_stable;
 IF n<>1 OR EXISTS(SELECT 1 FROM adaptive_private.question_versions q JOIN adaptive_private.question_versions old ON old.id=ref WHERE q.stable_id=p_stable AND q.version>old.version)
 OR NOT EXISTS(SELECT 1 FROM adaptive_private.current_banks c JOIN adaptive_private.bank_versions b ON b.id=c.bank_id
 WHERE c.set_id=src AND ref=ANY(b.question_refs) AND b.kind='standard' AND adaptive_private.legacy_current_access(p_user,c.bank_id,p_public_current))
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 SELECT q.body->>'question' INTO stem FROM adaptive_private.question_versions q WHERE q.id=ref;
 IF stem IS NULL OR length(stem)=0 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 RETURN jsonb_build_object('stable_id',p_stable,'question',stem);
END $$;
REVOKE ALL ON FUNCTION public.adaptive_notebook_reference(uuid),public.adaptive_notebook_preview(uuid,text,bigint[]) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.adaptive_notebook_reference(uuid),public.adaptive_notebook_preview(uuid,text,bigint[]) TO service_role;
COMMIT;
