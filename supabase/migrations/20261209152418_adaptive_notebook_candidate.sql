-- Phase 6 initial isolated candidate. Never apply to hosted production.
-- Derive mistakes from immutable completed attempts, not client claims.
BEGIN;
CREATE TABLE adaptive_private.notebook_overrides (
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 stable_id text NOT NULL CHECK(length(stable_id) BETWEEN 1 AND 300),
 disposition text NOT NULL CHECK(disposition IN ('keep','removed')),
 PRIMARY KEY(user_id,stable_id)
);
ALTER TABLE adaptive_private.notebook_overrides ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON adaptive_private.notebook_overrides FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT,INSERT,UPDATE,DELETE ON adaptive_private.notebook_overrides TO service_role;

-- One logical question per stable identity, even if its historical version changes.
-- A wrong answer is a nonzero slot different from the original immutable key.
-- Only metadata is returned; no text, correct key, explanation or selected answer.
CREATE FUNCTION adaptive_private.notebook_mistakes(p_user uuid,p_source text)
RETURNS TABLE(stable_id text,source_set text,wrong_count bigint,last_wrong timestamptz)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT q.stable_id,q.source_set,count(*),max(a.completed_at)
 FROM public.adaptive_attempts a
 JOIN adaptive_private.bank_versions b ON b.id=a.bank_version_id
 CROSS JOIN LATERAL unnest(b.question_refs) WITH ORDINALITY r(qid,ord)
 JOIN adaptive_private.question_versions q ON q.id=r.qid
 WHERE a.user_id=p_user AND a.completed_at IS NOT NULL
 AND (p_source IS NULL OR q.source_set=p_source)
 AND substring(a.answers,r.ord::integer,1)<>'0'
 AND substring(a.answers,r.ord::integer,1)::integer<>q.correct_slot
 GROUP BY q.stable_id,q.source_set;
$$;
CREATE FUNCTION public.adaptive_notebook(p_user uuid,p_source text,p_state text,p_after text,p_limit integer)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE items jsonb;
BEGIN
 IF p_user IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 OR p_state IS NULL
 OR p_state NOT IN ('active','removed','all','keep')
 OR (p_source IS NOT NULL AND length(p_source) NOT BETWEEN 1 AND 200)
 OR (p_after IS NOT NULL AND length(p_after) NOT BETWEEN 1 AND 300)
 THEN RAISE EXCEPTION 'invalid notebook query' USING ERRCODE='22023'; END IF;
 SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.stable_id),'[]'::jsonb) INTO items
 FROM (
 SELECT m.stable_id,m.source_set,m.wrong_count,m.last_wrong,
 coalesce(o.disposition,'auto') AS disposition
 FROM adaptive_private.notebook_mistakes(p_user,p_source) m
 LEFT JOIN adaptive_private.notebook_overrides o ON o.user_id=p_user AND o.stable_id=m.stable_id
 WHERE (p_after IS NULL OR m.stable_id>p_after)
 AND (p_state='all' OR (p_state='active' AND o.disposition IS DISTINCT FROM 'removed')
 OR (p_state='removed' AND o.disposition='removed') OR (p_state='keep' AND o.disposition='keep'))
 ORDER BY m.stable_id LIMIT p_limit
 ) x;
 RETURN jsonb_build_object('items',items,'next_cursor',CASE WHEN jsonb_array_length(items)=p_limit THEN items->(p_limit-1)->>'stable_id' END);
END $$;
-- Explicit manual choices persist across future mistakes. Restore clears the
-- override, returning the item to automatic membership. Never delete history.
CREATE FUNCTION public.adaptive_notebook_set(p_user uuid,p_stable text,p_action text)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 IF p_user IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_stable IS NULL OR length(p_stable) NOT BETWEEN 1 AND 300 OR p_action IS NULL
 OR p_action NOT IN ('keep','remove','restore')
 THEN RAISE EXCEPTION 'invalid notebook action' USING ERRCODE='22023'; END IF;
 IF NOT EXISTS(SELECT 1 FROM adaptive_private.notebook_mistakes(p_user,NULL) m WHERE m.stable_id=p_stable)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_action='restore' THEN
 DELETE FROM adaptive_private.notebook_overrides WHERE user_id=p_user AND stable_id=p_stable;
 ELSE
 INSERT INTO adaptive_private.notebook_overrides(user_id,stable_id,disposition)
 VALUES(p_user,p_stable,CASE WHEN p_action='remove' THEN 'removed' ELSE 'keep' END)
 ON CONFLICT(user_id,stable_id) DO UPDATE SET disposition=excluded.disposition;
 END IF;
 RETURN jsonb_build_object('stable_id',p_stable,'disposition',CASE p_action WHEN 'restore' THEN 'auto' WHEN 'remove' THEN 'removed' ELSE 'keep' END);
END $$;
REVOKE ALL ON FUNCTION adaptive_private.notebook_mistakes(uuid,text),public.adaptive_notebook(uuid,text,text,text,integer),public.adaptive_notebook_set(uuid,text,text) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION adaptive_private.notebook_mistakes(uuid,text),public.adaptive_notebook(uuid,text,text,text,integer),public.adaptive_notebook_set(uuid,text,text) TO service_role;
COMMIT;
-- Phase 6 taxonomy and mastery candidate; isolated only.
BEGIN;
-- Existing canonical taxonomy is reference data. No student-writable tags.
GRANT SELECT(id,parent_id,kind) ON public.topics TO service_role;

CREATE FUNCTION adaptive_private.notebook_taxonomy(p_body jsonb)
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 WITH RECURSIVE chain(id,parent_id,kind) AS (
  SELECT t.id,t.parent_id,t.kind FROM public.topics t
  WHERE t.id=p_body->>'topicId'
  UNION
  SELECT t.id,t.parent_id,t.kind FROM public.topics t JOIN chain c ON c.parent_id=t.id
 )
 SELECT jsonb_build_object(
 'topic_id',(SELECT id FROM chain WHERE id=p_body->>'topicId'),
 'writer_id',(SELECT min(id) FROM chain WHERE kind='writer'),
 'period_id',coalesce(
  (SELECT id FROM public.topics WHERE id=p_body->>'periodId' AND kind='period'),
  (SELECT min(id) FROM chain WHERE kind='period')
 ));
$$;

-- Mastery is deliberately conservative: two distinct completed revision
-- attempts correct on the latest registered version, strictly after last wrong.
-- Exam/daily correct answers, unanswered slots and duplicate submissions do not
-- award mastery. A later wrong or newer version reopens it automatically.
CREATE FUNCTION adaptive_private.notebook_learning(p_user uuid,p_source text)
RETURNS TABLE(stable_id text,source_set text,wrong_count bigint,last_wrong timestamptz,
 revision_correct_count bigint,mastered boolean,taxonomy jsonb)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 WITH events AS MATERIALIZED (
  SELECT q.stable_id,q.source_set,q.id AS qid,q.version,a.id AS attempt_id,a.mode,a.completed_at,
  substring(a.answers,r.ord::integer,1)::integer AS picked,q.correct_slot
  FROM public.adaptive_attempts a
  JOIN adaptive_private.bank_versions b ON b.id=a.bank_version_id
  CROSS JOIN LATERAL unnest(b.question_refs) WITH ORDINALITY r(qid,ord)
  JOIN adaptive_private.question_versions q ON q.id=r.qid
  WHERE a.user_id=p_user AND a.completed_at IS NOT NULL
  AND (p_source IS NULL OR q.source_set=p_source)
 ), mistakes AS (
  SELECT e.stable_id,e.source_set,count(*) AS wrong_count,max(e.completed_at) AS last_wrong
  FROM events e WHERE e.picked<>0 AND e.picked<>e.correct_slot
  GROUP BY e.stable_id,e.source_set
 ), observed AS (
  SELECT DISTINCT ON (e.stable_id) e.stable_id,e.qid,e.version
  FROM events e ORDER BY e.stable_id,e.version DESC,e.completed_at DESC,e.attempt_id DESC
 )
 SELECT m.stable_id,m.source_set,m.wrong_count,m.last_wrong,learn.n,
 (learn.n>=2 AND NOT EXISTS(
   SELECT 1 FROM adaptive_private.question_versions newer
   WHERE newer.stable_id=m.stable_id AND newer.version>o.version
  )),adaptive_private.notebook_taxonomy(q.body)
 FROM mistakes m JOIN observed o ON o.stable_id=m.stable_id
 JOIN adaptive_private.question_versions q ON q.id=o.qid
 CROSS JOIN LATERAL (
  SELECT count(DISTINCT e.attempt_id) AS n FROM events e
  WHERE e.stable_id=m.stable_id AND e.qid=o.qid AND e.mode='revision'
  AND e.picked=e.correct_slot AND e.completed_at>m.last_wrong
 ) learn;
$$;

-- New service-only read contract, separate from first increment's metadata RPC.
-- No text, key, selected answer or unobserved version is returned.
-- Removed overrides everything, keep retains active membership even if mastered.
-- Untagged = no recognised canonical topic; null means no filter.
CREATE FUNCTION public.adaptive_notebook_view(p_user uuid,p_source text,p_state text,p_after text,p_limit integer,
 p_topic text,p_period text,p_writer text,p_untagged boolean)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE items jsonb;
BEGIN
 IF p_user IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 OR p_state IS NULL
 OR p_state NOT IN ('active','removed','all','keep','mastered','repeated')
 OR (p_source IS NOT NULL AND length(p_source) NOT BETWEEN 1 AND 200)
 OR (p_after IS NOT NULL AND length(p_after) NOT BETWEEN 1 AND 300)
 OR p_untagged IS NULL OR (p_untagged AND p_topic IS NOT NULL)
 OR (p_topic IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.topics WHERE id=p_topic))
 OR (p_period IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.topics WHERE id=p_period AND kind='period'))
 OR (p_writer IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.topics WHERE id=p_writer AND kind='writer'))
 THEN RAISE EXCEPTION 'invalid notebook query' USING ERRCODE='22023'; END IF;
 SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.stable_id),'[]'::jsonb) INTO items
 FROM (
 SELECT m.stable_id,m.source_set,m.wrong_count,m.last_wrong,m.revision_correct_count,m.mastered,
 m.taxonomy,coalesce(o.disposition,'auto') AS disposition
 FROM adaptive_private.notebook_learning(p_user,p_source) m
 LEFT JOIN adaptive_private.notebook_overrides o ON o.user_id=p_user AND o.stable_id=m.stable_id
 WHERE (p_after IS NULL OR m.stable_id>p_after)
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

REVOKE ALL ON FUNCTION adaptive_private.notebook_taxonomy(jsonb),adaptive_private.notebook_learning(uuid,text),
 public.adaptive_notebook_view(uuid,text,text,text,integer,text,text,text,boolean) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION adaptive_private.notebook_taxonomy(jsonb),adaptive_private.notebook_learning(uuid,text),
 public.adaptive_notebook_view(uuid,text,text,text,integer,text,text,text,boolean) TO service_role;
COMMIT;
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
