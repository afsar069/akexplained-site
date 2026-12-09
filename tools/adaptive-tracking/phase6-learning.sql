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
