-- Account-scoped untimed corrections. No question content or duplicate test attempts.
BEGIN;
CREATE TABLE adaptive_private.notebook_drills (
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 stable_id text NOT NULL,
 question_id bigint NOT NULL REFERENCES adaptive_private.question_versions(id),
 request_id uuid NOT NULL,
 picked smallint NOT NULL CHECK(picked BETWEEN 1 AND 4),
 wrong_count integer NOT NULL CHECK(wrong_count>=0),
 last_wrong timestamptz,
 corrected_at timestamptz,
 PRIMARY KEY(user_id, stable_id)
);
ALTER TABLE adaptive_private.notebook_drills ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER notebook_drill_write BEFORE INSERT OR UPDATE ON adaptive_private.notebook_drills
FOR EACH ROW EXECUTE FUNCTION adaptive_private.guard_release_attempt_write();
REVOKE ALL ON adaptive_private.notebook_drills FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT,INSERT,UPDATE ON adaptive_private.notebook_drills TO service_role;

-- A read returns only display fields. Recheck current access and version on every pick.
CREATE FUNCTION public.adaptive_notebook_drill(p_user uuid,p_stable text,p_public_current bigint[],
 p_version integer,p_previous uuid,p_request uuid,p_slot integer)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE q adaptive_private.question_versions; d adaptive_private.notebook_drills; correct boolean;
BEGIN
 IF p_slot IS NOT NULL THEN
   IF p_slot NOT BETWEEN 1 AND 4 OR p_version IS NULL OR p_request IS NULL
   THEN RAISE EXCEPTION 'invalid answer' USING ERRCODE='22023'; END IF;
   PERFORM pg_advisory_xact_lock(hashtextextended(p_user::text||':drill:'||p_stable,0));
 END IF;
 -- Authorize and fetch in one snapshot. Preview rejects superseded or ambiguous versions.
 SELECT v.* INTO STRICT q FROM public.adaptive_notebook_preview(p_user,p_stable,p_public_current) AS proof(item)
 JOIN adaptive_private.question_versions v ON v.stable_id=proof.item->>'stable_id'
 ORDER BY v.version DESC LIMIT 1;
 SELECT * INTO d FROM adaptive_private.notebook_drills WHERE user_id=p_user AND stable_id=p_stable;
 IF p_slot IS NULL THEN
   RETURN jsonb_build_object('stable_id',p_stable,'version',q.version,'previous',d.request_id,
    'question',q.body->>'question','options',q.body->'options','passage',
    CASE WHEN q.body ? 'passage' THEN jsonb_build_object('title',q.body#>>'{passage,title}',
      'text',q.body#>>'{passage,text}','attribution',q.body#>>'{passage,attribution}') END,'note',q.body->>'note');
 END IF;
 IF q.version<>p_version THEN RAISE EXCEPTION 'version changed' USING ERRCODE='PT409'; END IF;
 correct:=p_slot=q.correct_slot;
 IF d.request_id=p_request THEN
   IF d.picked<>p_slot OR d.question_id<>q.id THEN RAISE EXCEPTION 'request conflict' USING ERRCODE='PT409'; END IF;
 ELSE
   IF d.request_id IS DISTINCT FROM p_previous THEN RAISE EXCEPTION 'stale retry' USING ERRCODE='PT409'; END IF;
   INSERT INTO adaptive_private.notebook_drills(user_id,stable_id,question_id,request_id,picked,wrong_count,last_wrong,corrected_at)
   VALUES(p_user,p_stable,q.id,p_request,p_slot,coalesce(d.wrong_count,0)+CASE WHEN correct THEN 0 ELSE 1 END,
     CASE WHEN correct THEN d.last_wrong ELSE clock_timestamp() END,CASE WHEN correct THEN clock_timestamp() END)
   ON CONFLICT(user_id,stable_id) DO UPDATE SET question_id=excluded.question_id,request_id=excluded.request_id,
    picked=excluded.picked,wrong_count=excluded.wrong_count,last_wrong=excluded.last_wrong,corrected_at=excluded.corrected_at;
 END IF;
 RETURN jsonb_build_object('stable_id',p_stable,'request_id',p_request,'correct_slot',q.correct_slot,
   'explanation',q.body->>'explanation','mastered',correct);
END $$;
REVOKE ALL ON FUNCTION public.adaptive_notebook_drill(uuid,text,bigint[],integer,uuid,uuid,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.adaptive_notebook_drill(uuid,text,bigint[],integer,uuid,uuid,integer) TO service_role;

CREATE OR REPLACE FUNCTION adaptive_private.notebook_learning(p_user uuid,p_source text)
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
 ), original AS (
  SELECT e.stable_id,e.source_set,count(*) AS wrong_count,max(e.completed_at) AS last_wrong
  FROM events e WHERE e.picked<>0 AND e.picked<>e.correct_slot
  GROUP BY e.stable_id,e.source_set
 ), mistakes AS (
  SELECT a.stable_id,a.source_set,a.wrong_count+coalesce(d.wrong_count,0) AS wrong_count,
    greatest(a.last_wrong,d.last_wrong) AS last_wrong,d.corrected_at,d.question_id
  FROM original a LEFT JOIN adaptive_private.notebook_drills d ON d.user_id=p_user AND d.stable_id=a.stable_id
 ), observed AS (
  SELECT DISTINCT ON (e.stable_id) e.stable_id,e.qid,e.version
  FROM events e ORDER BY e.stable_id,e.version DESC,e.completed_at DESC,e.attempt_id DESC
 )
 SELECT m.stable_id,m.source_set,m.wrong_count,m.last_wrong,CASE WHEN fixed.ok THEN 2 ELSE learn.n END,
 (fixed.ok OR (learn.n>=2 AND NOT EXISTS(
   SELECT 1 FROM adaptive_private.question_versions newer
   WHERE newer.stable_id=m.stable_id AND newer.version>o.version
  ))),adaptive_private.notebook_taxonomy(q.body)
 FROM mistakes m JOIN observed o ON o.stable_id=m.stable_id
 JOIN adaptive_private.question_versions q ON q.id=o.qid
 CROSS JOIN LATERAL (
  SELECT coalesce(m.corrected_at>m.last_wrong AND NOT EXISTS(
    SELECT 1 FROM adaptive_private.question_versions newer
    WHERE newer.stable_id=m.stable_id AND newer.id<>m.question_id AND newer.version>
     (SELECT v.version FROM adaptive_private.question_versions v WHERE v.id=m.question_id)
  ),false) AS ok
 ) fixed
 CROSS JOIN LATERAL (
  SELECT count(DISTINCT e.attempt_id) AS n FROM events e
  WHERE e.stable_id=m.stable_id AND e.qid=o.qid AND e.mode='revision'
  AND e.picked=e.correct_slot AND e.completed_at>m.last_wrong
 ) learn;
$$;

CREATE OR REPLACE FUNCTION public.adaptive_notebook_filtered(p_user uuid,p_source text,p_state text,p_after text,p_limit integer,
 p_topic text,p_period text,p_writer text,p_untagged boolean,p_exam text,p_public_exams jsonb)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE items jsonb; totals jsonb;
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
 WITH scoped AS MATERIALIZED (
 SELECT m.stable_id,m.source_set,m.wrong_count,m.last_wrong,m.revision_correct_count,m.mastered,
 m.taxonomy,adaptive_private.notebook_exam(m.source_set,p_public_exams) AS exam_id,coalesce(o.disposition,'auto') AS disposition
 FROM adaptive_private.notebook_learning(p_user,p_source) m
 LEFT JOIN adaptive_private.notebook_overrides o ON o.user_id=p_user AND o.stable_id=m.stable_id
 WHERE (p_exam IS NULL OR adaptive_private.notebook_exam(m.source_set,p_public_exams)=p_exam)
 AND (p_topic IS NULL OR m.taxonomy->>'topic_id'=p_topic)
 AND (p_period IS NULL OR m.taxonomy->>'period_id'=p_period)
 AND (p_writer IS NULL OR m.taxonomy->>'writer_id'=p_writer)
 AND (NOT p_untagged OR m.taxonomy->>'topic_id' IS NULL)
 ), page AS (
 SELECT * FROM scoped WHERE (p_after IS NULL OR stable_id>p_after) AND
 (p_state='all' OR (p_state='active' AND disposition<>'removed' AND NOT mastered)
 OR (p_state='removed' AND disposition='removed') OR (p_state='keep' AND disposition='keep')
 OR (p_state='mastered' AND mastered AND disposition<>'removed')
 OR (p_state='repeated' AND wrong_count>=2 AND NOT mastered AND disposition<>'removed'))
 ORDER BY stable_id LIMIT p_limit
 )
 SELECT (SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.stable_id),'[]'::jsonb) FROM page x),
 jsonb_build_object('active',count(*) FILTER(WHERE NOT mastered),
 'repeated',count(*) FILTER(WHERE NOT mastered AND wrong_count>=2),
 'mastered',count(*) FILTER(WHERE mastered)) INTO items,totals FROM scoped WHERE disposition<>'removed';
 RETURN jsonb_build_object('items',items,'totals',totals,'next_cursor',
  CASE WHEN jsonb_array_length(items)=p_limit THEN items->(p_limit-1)->>'stable_id' END);
END $$;
COMMIT;
