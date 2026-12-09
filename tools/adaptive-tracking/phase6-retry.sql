-- P6 trusted exam mapping and revision manifest. Isolated candidate only.
BEGIN;
GRANT SELECT(id) ON public.exams TO service_role;
GRANT SELECT(set_id,exam_id) ON public.paper_catalog TO service_role;
-- Gated exam metadata comes from the canonical catalogue, not a stale file.
-- Free exam metadata comes from server's checked-out public catalogue.
-- Generic literature and missing mappings remain NULL.
CREATE FUNCTION adaptive_private.notebook_exam(p_source text,p_public_exams jsonb)
RETURNS text LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT e.id FROM public.exams e WHERE e.id=(
 SELECT CASE WHEN s.access='free' THEN p_public_exams->>s.set_id
 ELSE (SELECT c.exam_id FROM public.paper_catalog c WHERE c.set_id=s.set_id) END
 FROM adaptive_private.source_registry s WHERE s.set_id=p_source
 );
$$;
CREATE FUNCTION public.adaptive_notebook_filtered(p_user uuid,p_source text,p_state text,p_after text,p_limit integer,
 p_topic text,p_period text,p_writer text,p_untagged boolean,p_exam text,p_public_exams jsonb)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE items jsonb;
BEGIN
 IF p_user IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 OR p_state IS NULL
 OR p_state NOT IN ('active','removed','all','keep','mastered','repeated')
 OR (p_source IS NOT NULL AND length(p_source) NOT BETWEEN 1 AND 200)
 OR (p_after IS NOT NULL AND length(p_after) NOT BETWEEN 1 AND 300)
 OR (p_exam IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.exams WHERE id=p_exam))
 OR jsonb_typeof(p_public_exams) IS DISTINCT FROM 'object'
 OR p_untagged IS NULL OR (p_untagged AND p_topic IS NOT NULL)
 OR (p_topic IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.topics WHERE id=p_topic))
 OR (p_period IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.topics WHERE id=p_period AND kind='period'))
 OR (p_writer IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.topics WHERE id=p_writer AND kind='writer'))
 THEN RAISE EXCEPTION 'invalid notebook query' USING ERRCODE='22023'; END IF;
 SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.stable_id),'[]'::jsonb) INTO items
 FROM (
 SELECT m.stable_id,m.source_set,m.wrong_count,m.last_wrong,m.revision_correct_count,m.mastered,
 m.taxonomy,adaptive_private.notebook_exam(m.source_set,p_public_exams) AS exam_id,coalesce(o.disposition,'auto') AS disposition
 FROM adaptive_private.notebook_learning(p_user,p_source) m
 LEFT JOIN adaptive_private.notebook_overrides o ON o.user_id=p_user AND o.stable_id=m.stable_id
 WHERE (p_after IS NULL OR m.stable_id>p_after)
 AND (p_exam IS NULL OR adaptive_private.notebook_exam(m.source_set,p_public_exams)=p_exam)
 AND (p_topic IS NULL OR m.taxonomy->>'topic_id'=p_topic)
 AND (p_period IS NULL OR m.taxonomy->>'period_id'=p_period)
 AND (p_writer IS NULL OR m.taxonomy->>'writer_id'=p_writer)
 AND (NOT p_untagged OR m.taxonomy->>'topic_id' IS NULL)
 AND (p_state='all' OR (p_state='active' AND o.disposition IS DISTINCT FROM 'removed' AND (NOT m.mastered OR o.disposition='keep'))
 OR (p_state='removed' AND o.disposition='removed') OR (p_state='keep' AND o.disposition='keep')
 OR (p_state='mastered' AND m.mastered AND o.disposition IS DISTINCT FROM 'removed')
 OR (p_state='repeated' AND m.wrong_count>=2 AND o.disposition IS DISTINCT FROM 'removed'))
 ORDER BY m.stable_id LIMIT p_limit
 ) x;
 RETURN jsonb_build_object('items',items,'next_cursor',CASE WHEN jsonb_array_length(items)=p_limit THEN items->(p_limit-1)->>'stable_id' END);
END $$;

-- Freeze ordered current refs in existing immutable custom bank and source manifest.
-- All actions reuse P5 checked resume/save/submit/finish/review and locator.
-- p_public_current comes ONLY from trusted server, never the request body.
CREATE FUNCTION public.adaptive_notebook_retry(p_user uuid,p_request uuid,p_items text[],p_public_current bigint[])
RETURNS public.adaptive_attempts LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE a public.adaptive_attempts; item text; src text; ref bigint; bid bigint; n bigint;
 refs bigint[]:=ARRAY[]::bigint[]; sources bigint[]:=ARRAY[]::bigint[]; existing text[]; rev integer;
BEGIN
 IF p_user IS NULL OR p_request IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_items IS NULL OR array_ndims(p_items) IS DISTINCT FROM 1 OR array_lower(p_items,1)<>1
 OR cardinality(p_items) NOT BETWEEN 1 AND 50 OR EXISTS(SELECT 1 FROM unnest(p_items) x WHERE x IS NULL OR length(x) NOT BETWEEN 1 AND 300)
 OR cardinality(p_items)<>(SELECT count(DISTINCT x) FROM unnest(p_items) x)
 THEN RAISE EXCEPTION 'invalid retry' USING ERRCODE='22023'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user::text||':'||p_request::text,0));
 SELECT * INTO a FROM public.adaptive_attempts WHERE user_id=p_user AND request_id=p_request;
 IF FOUND THEN
  SELECT array_agg(q.stable_id ORDER BY r.ord) INTO existing
  FROM adaptive_private.bank_versions b CROSS JOIN LATERAL unnest(b.question_refs) WITH ORDINALITY r(qid,ord)
  JOIN adaptive_private.question_versions q ON q.id=r.qid WHERE b.id=a.bank_version_id;
  IF a.mode<>'revision' OR a.set_id<>'notebook-revision' OR existing IS DISTINCT FROM p_items
  THEN RAISE EXCEPTION 'request conflict' USING ERRCODE='PT409'; END IF;
  IF NOT adaptive_private.attempt_current_access(p_user,a.id,p_public_current) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
  RETURN a;
 END IF;
 -- Eligibility is owned historical wrong evidence plus current manual state.
 -- Mastered items may be explicitly practised again; removed items require restore.
 FOREACH item IN ARRAY p_items LOOP
  SELECT m.source_set INTO src FROM adaptive_private.notebook_mistakes(p_user,NULL) m
  LEFT JOIN adaptive_private.notebook_overrides o ON o.user_id=p_user AND o.stable_id=m.stable_id
  WHERE m.stable_id=item AND o.disposition IS DISTINCT FROM 'removed';
  IF NOT FOUND THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
  -- Never substitute a different version from a stale or ambiguous level.
  SELECT count(DISTINCT q.id),min(q.id) INTO n,ref
  FROM adaptive_private.current_banks c JOIN adaptive_private.bank_versions b ON b.id=c.bank_id
  JOIN adaptive_private.question_versions q ON q.id=ANY(b.question_refs)
  WHERE c.set_id=src AND b.kind='standard' AND q.source_set=src AND q.stable_id=item;
  IF n<>1 OR EXISTS(SELECT 1 FROM adaptive_private.question_versions q JOIN adaptive_private.question_versions old ON old.id=ref WHERE q.stable_id=item AND q.version>old.version)
  THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
  SELECT min(c.bank_id) INTO bid FROM adaptive_private.current_banks c
  JOIN adaptive_private.bank_versions b ON b.id=c.bank_id
  WHERE c.set_id=src AND ref=ANY(b.question_refs) AND b.kind='standard'
  AND adaptive_private.legacy_current_access(p_user,c.bank_id,p_public_current);
  IF bid IS NULL THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
  refs:=array_append(refs,ref);
  IF NOT bid=ANY(sources) THEN sources:=array_append(sources,bid); END IF;
 END LOOP;
 IF cardinality(sources)>24 THEN RAISE EXCEPTION 'too many source banks' USING ERRCODE='22023'; END IF;
 -- Lock reserved group; revision scores are never exam mode.
 PERFORM pg_advisory_xact_lock(hashtextextended('gated:notebook-revision',0));
 PERFORM pg_advisory_xact_lock(hashtextextended('notebook-revision:all',0));
 SELECT coalesce(max(revision),0)+1 INTO rev FROM adaptive_private.bank_versions WHERE set_id='notebook-revision' AND level='all';
 INSERT INTO adaptive_private.bank_versions(set_id,level,revision,question_refs,duration_seconds,correct_milli,wrong_milli,kind)
 VALUES('notebook-revision','all',rev,refs,greatest(60,cardinality(refs)*60),1000,0,'custom') RETURNING id INTO bid;
 INSERT INTO adaptive_private.selected_manifests(bank_id,source_banks,primary_count,layout) VALUES(bid,sources,1,'custom');
 IF NOT adaptive_private.passages_complete(bid) OR NOT adaptive_private.selected_access(p_user,bid,p_public_current)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 RETURN public.adaptive_start(p_user,p_request,bid,'revision');
END $$;
REVOKE ALL ON FUNCTION adaptive_private.notebook_exam(text,jsonb),public.adaptive_notebook_filtered(uuid,text,text,text,integer,text,text,text,boolean,text,jsonb),public.adaptive_notebook_retry(uuid,uuid,text[],bigint[]) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION adaptive_private.notebook_exam(text,jsonb),public.adaptive_notebook_filtered(uuid,text,text,text,integer,text,text,text,boolean,text,jsonb),public.adaptive_notebook_retry(uuid,uuid,text[],bigint[]) TO service_role;
COMMIT;
