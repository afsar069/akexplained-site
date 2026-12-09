-- P6 owner-bound source lookup and conservative legacy evidence. Isolated only.
BEGIN;
-- Never accept bank refs, source names or user identity from the student.
-- For exact retries resolve frozen source identities; for new starts resolve
-- only current banks containing the owner's selected mistaken IDs.
CREATE FUNCTION public.adaptive_notebook_sources(p_user uuid,p_request uuid,p_items text[])
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE a public.adaptive_attempts; existing text[]; sources jsonb; eligible bigint;
BEGIN
 IF p_user IS NULL OR p_request IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_items IS NULL OR array_ndims(p_items) IS DISTINCT FROM 1 OR array_lower(p_items,1)<>1
 OR cardinality(p_items) NOT BETWEEN 1 AND 50 OR EXISTS(SELECT 1 FROM unnest(p_items) x WHERE x IS NULL OR length(x) NOT BETWEEN 1 AND 300)
 OR cardinality(p_items)<>(SELECT count(DISTINCT x) FROM unnest(p_items) x)
 THEN RAISE EXCEPTION 'invalid retry' USING ERRCODE='22023'; END IF;
 SELECT * INTO a FROM public.adaptive_attempts WHERE user_id=p_user AND request_id=p_request;
 IF FOUND THEN
  SELECT array_agg(q.stable_id ORDER BY r.ord) INTO existing
  FROM adaptive_private.bank_versions b CROSS JOIN LATERAL unnest(b.question_refs) WITH ORDINALITY r(qid,ord)
  JOIN adaptive_private.question_versions q ON q.id=r.qid WHERE b.id=a.bank_version_id;
  IF a.mode<>'revision' OR a.set_id<>'notebook-revision' OR existing IS DISTINCT FROM p_items
  THEN RAISE EXCEPTION 'request conflict' USING ERRCODE='PT409'; END IF;
  RETURN public.adaptive_attempt_locator(p_user,a.id)->'sources';
 END IF;
 WITH eligible_items AS MATERIALIZED (
 SELECT m.stable_id,m.source_set FROM adaptive_private.notebook_mistakes(p_user,NULL) m
 LEFT JOIN adaptive_private.notebook_overrides o ON o.user_id=p_user AND o.stable_id=m.stable_id
 WHERE m.stable_id=ANY(p_items) AND o.disposition IS DISTINCT FROM 'removed'
 ), candidates AS (
 SELECT DISTINCT c.set_id,c.level
 FROM eligible_items e JOIN adaptive_private.current_banks c ON c.set_id=e.source_set
 JOIN adaptive_private.bank_versions b ON b.id=c.bank_id AND b.kind='standard'
 JOIN adaptive_private.question_versions q ON q.id=ANY(b.question_refs) AND q.source_set=e.source_set AND q.stable_id=e.stable_id
 )
 SELECT (SELECT count(*) FROM eligible_items),
 coalesce((SELECT jsonb_agg(jsonb_build_object('setId',c.set_id,'level',c.level) ORDER BY c.set_id,c.level) FROM candidates c),'[]'::jsonb)
 INTO eligible,sources;
 IF eligible<>cardinality(p_items) OR jsonb_array_length(sources)=0
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 -- Bounded discovery; final retry independently checks all versions, proof and entitlements.
 IF jsonb_array_length(sources)>100 THEN RAISE EXCEPTION 'too many candidate sources' USING ERRCODE='22023'; END IF;
 RETURN sources;
END $$;

-- Legacy incorrect claims are NOT certified wrong events. Show only distinct
-- exact stable-ID matches, separate counts and unresolved evidence totals.
-- No selected option, original version, score, question content or mastery invented.
CREATE FUNCTION public.adaptive_notebook_legacy(p_user uuid,p_after text,p_limit integer)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE items jsonb; unresolved bigint; total bigint;
BEGIN
 IF p_user IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 OR (p_after IS NOT NULL AND length(p_after) NOT BETWEEN 1 AND 300)
 THEN RAISE EXCEPTION 'invalid legacy notebook query' USING ERRCODE='22023'; END IF;
 SELECT count(*),count(*) FILTER (WHERE match_status<>'stable_id_only' OR question_id IS NULL OR length(question_id) NOT BETWEEN 1 AND 300)
 INTO total,unresolved FROM adaptive_private.legacy_question_matches WHERE user_id=p_user AND is_correct IS FALSE;
 SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.stable_id),'[]'::jsonb) INTO items FROM (
 SELECT e.question_id AS stable_id,e.matched_source_set AS source_set,count(*) AS legacy_wrong_claims,
 max(e.answered_at) AS last_reported_wrong,false AS server_scored,
 EXISTS(SELECT 1 FROM adaptive_private.notebook_mistakes(p_user,NULL) m WHERE m.stable_id=e.question_id) AS also_certified
 FROM adaptive_private.legacy_question_matches e
 WHERE e.user_id=p_user AND e.is_correct IS FALSE AND e.match_status='stable_id_only'
 AND length(e.question_id) BETWEEN 1 AND 300 AND (p_after IS NULL OR e.question_id>p_after)
 GROUP BY e.question_id,e.matched_source_set ORDER BY e.question_id LIMIT p_limit
 ) x;
 RETURN jsonb_build_object('items',items,'reported_wrong_claims',total,'unresolved_wrong_claims',unresolved,
 'next_cursor',CASE WHEN jsonb_array_length(items)=p_limit THEN items->(p_limit-1)->>'stable_id' END);
END $$;
REVOKE ALL ON FUNCTION public.adaptive_notebook_sources(uuid,uuid,text[]),public.adaptive_notebook_legacy(uuid,text,integer) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.adaptive_notebook_sources(uuid,uuid,text[]),public.adaptive_notebook_legacy(uuid,text,integer) TO service_role;
COMMIT;
