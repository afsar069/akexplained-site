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
