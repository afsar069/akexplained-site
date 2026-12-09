-- Phase 7 deterministic priority; use only certified completed slots.
-- New starts choose exact observed current versions, excluding removed/mastered items.
BEGIN;
CREATE TABLE adaptive_private.priority_revision_requests (
 attempt_id uuid PRIMARY KEY REFERENCES public.adaptive_attempts(id) ON DELETE CASCADE,
 requested_count integer NOT NULL CHECK(requested_count BETWEEN 1 AND 50),
 include_unanswered boolean NOT NULL
);
ALTER TABLE adaptive_private.priority_revision_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON adaptive_private.priority_revision_requests FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT,INSERT ON adaptive_private.priority_revision_requests TO service_role;

CREATE OR REPLACE FUNCTION adaptive_private.guard_revision_group() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 IF NEW.set_id IN ('notebook-revision','attempt-revision','priority-revision') AND
 (NEW.mode<>'revision' OR NOT EXISTS(SELECT 1 FROM adaptive_private.bank_versions b WHERE b.id=NEW.bank_version_id AND b.kind='custom' AND b.set_id=NEW.set_id))
 THEN RAISE EXCEPTION 'reserved revision group' USING ERRCODE='22023'; END IF;
 RETURN NEW;
END $$;

-- Priority is per exact version, not an unverifiable historical claim. A wrong
-- event stays unresolved until P6 mastery; skipped-only items need a later
-- correct response to resolve. Removed overrides always win.
CREATE FUNCTION adaptive_private.priority_candidates(p_user uuid,p_include_unanswered boolean)
RETURNS TABLE(qid bigint,stable_id text,source_set text,wrong_count bigint,priority integer,last_issue timestamptz)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 WITH events AS MATERIALIZED (
  SELECT q.id qid,q.stable_id,q.source_set,q.correct_slot,a.id attempt_id,a.completed_at,
   substring(a.answers,r.ord::integer,1)::integer picked
  FROM public.adaptive_attempts a JOIN adaptive_private.bank_versions b ON b.id=a.bank_version_id
  CROSS JOIN LATERAL unnest(b.question_refs) WITH ORDINALITY r(qid,ord)
  JOIN adaptive_private.question_versions q ON q.id=r.qid
  WHERE a.user_id=p_user AND a.completed_at IS NOT NULL
 ), counts AS (
  SELECT e.qid,e.stable_id,e.source_set,
   count(*) FILTER(WHERE e.picked<>0 AND e.picked<>e.correct_slot) wrong_count,
   max(e.completed_at) FILTER(WHERE e.picked<>0 AND e.picked<>e.correct_slot) last_wrong,
   max(e.completed_at) FILTER(WHERE e.picked=0) last_skip,
   max(e.completed_at) FILTER(WHERE e.picked=e.correct_slot) last_correct
  FROM events e GROUP BY e.qid,e.stable_id,e.source_set
 ), learning AS MATERIALIZED (
  SELECT m.stable_id,m.mastered FROM adaptive_private.notebook_learning(p_user,NULL) m
 )
 SELECT c.qid,c.stable_id,c.source_set,c.wrong_count,
 CASE WHEN c.wrong_count>=2 THEN 1 WHEN c.wrong_count=1 THEN 2 ELSE 3 END,
 CASE WHEN c.wrong_count>0 THEN c.last_wrong ELSE c.last_skip END
 FROM counts c LEFT JOIN learning l ON l.stable_id=c.stable_id
 LEFT JOIN adaptive_private.notebook_overrides o ON o.user_id=p_user AND o.stable_id=c.stable_id
 WHERE o.disposition IS DISTINCT FROM 'removed' AND NOT coalesce(l.mastered,false)
 AND (c.wrong_count>0 OR (p_include_unanswered AND c.last_skip IS NOT NULL AND (c.last_correct IS NULL OR c.last_correct<=c.last_skip)))
 AND NOT EXISTS(SELECT 1 FROM adaptive_private.question_versions q JOIN adaptive_private.question_versions old ON old.id=c.qid
 WHERE q.stable_id=c.stable_id AND q.version>old.version)
 AND EXISTS(SELECT 1 FROM adaptive_private.current_banks cb JOIN adaptive_private.bank_versions b ON b.id=cb.bank_id
 WHERE cb.set_id=c.source_set AND b.kind='standard' AND c.qid=ANY(b.question_refs));
$$;
-- Bounded owner-only discovery of source identities, never keys or question bodies.
-- If replay, resolve the original frozen manifest, irrespective of changed priority.
CREATE FUNCTION public.adaptive_priority_sources(p_user uuid,p_request uuid,p_count integer,p_include_unanswered boolean)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE a public.adaptive_attempts; req adaptive_private.priority_revision_requests; result jsonb;
BEGIN
 IF p_user IS NULL OR p_request IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_count IS NULL OR p_count NOT BETWEEN 1 AND 50 OR p_include_unanswered IS NULL THEN RAISE EXCEPTION 'invalid priority request' USING ERRCODE='22023'; END IF;
 SELECT * INTO a FROM public.adaptive_attempts WHERE user_id=p_user AND request_id=p_request;
 IF FOUND THEN
   SELECT * INTO req FROM adaptive_private.priority_revision_requests WHERE attempt_id=a.id;
   IF NOT FOUND OR a.set_id<>'priority-revision' OR a.mode<>'revision' OR req.requested_count<>p_count OR req.include_unanswered<>p_include_unanswered
   THEN RAISE EXCEPTION 'request conflict' USING ERRCODE='PT409'; END IF;
   RETURN public.adaptive_attempt_locator(p_user,a.id)->'sources';
 END IF;
 WITH candidates AS MATERIALIZED (
  SELECT * FROM adaptive_private.priority_candidates(p_user,p_include_unanswered)
  ORDER BY priority,wrong_count DESC,last_issue DESC,stable_id LIMIT 200
 ), sources AS (
  SELECT DISTINCT cb.set_id,cb.level FROM candidates c JOIN adaptive_private.current_banks cb ON cb.set_id=c.source_set
  JOIN adaptive_private.bank_versions b ON b.id=cb.bank_id AND b.kind='standard' AND c.qid=ANY(b.question_refs)
  ORDER BY cb.set_id,cb.level LIMIT 100
 )
 SELECT coalesce(jsonb_agg(jsonb_build_object('setId',set_id,'level',level) ORDER BY set_id,level),'[]'::jsonb) INTO result FROM sources;
 RETURN result;
END $$;

CREATE FUNCTION public.adaptive_priority_start(p_user uuid,p_request uuid,p_count integer,p_include_unanswered boolean,p_public_current bigint[])
RETURNS public.adaptive_attempts LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE a public.adaptive_attempts; req adaptive_private.priority_revision_requests; c record;
 refs bigint[]:=ARRAY[]::bigint[]; sources bigint[]:=ARRAY[]::bigint[]; chosen bigint; bid bigint; rev integer;
BEGIN
 IF p_user IS NULL OR p_request IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_count IS NULL OR p_count NOT BETWEEN 1 AND 50 OR p_include_unanswered IS NULL THEN RAISE EXCEPTION 'invalid priority request' USING ERRCODE='22023'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user::text||':'||p_request::text,0));
 SELECT * INTO a FROM public.adaptive_attempts WHERE user_id=p_user AND request_id=p_request;
 IF FOUND THEN
   SELECT * INTO req FROM adaptive_private.priority_revision_requests WHERE attempt_id=a.id;
   IF NOT FOUND OR a.set_id<>'priority-revision' OR a.mode<>'revision' OR req.requested_count<>p_count OR req.include_unanswered<>p_include_unanswered
   THEN RAISE EXCEPTION 'request conflict' USING ERRCODE='PT409'; END IF;
   IF NOT adaptive_private.attempt_current_access(p_user,a.id,p_public_current) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
   RETURN a;
 END IF;
 -- Re-evaluate all eligibility and current entitlement, never trust discovery.
 -- Skip unavailable items rather than disclose their content or block free items.
 FOR c IN SELECT * FROM adaptive_private.priority_candidates(p_user,p_include_unanswered)
 ORDER BY priority,wrong_count DESC,last_issue DESC,stable_id LIMIT 200 LOOP
   SELECT min(cb.bank_id) INTO chosen FROM adaptive_private.current_banks cb
   JOIN adaptive_private.bank_versions b ON b.id=cb.bank_id AND b.kind='standard' AND c.qid=ANY(b.question_refs)
   WHERE cb.set_id=c.source_set AND adaptive_private.legacy_current_access(p_user,cb.bank_id,p_public_current);
   IF chosen IS NULL THEN CONTINUE; END IF;
   IF NOT chosen=ANY(sources) THEN
     IF cardinality(sources)>=24 THEN CONTINUE; END IF;
     sources:=array_append(sources,chosen);
   END IF;
   refs:=array_append(refs,c.qid);
   EXIT WHEN cardinality(refs)>=p_count;
 END LOOP;
 IF cardinality(refs)=0 THEN RAISE EXCEPTION 'no eligible practice questions' USING ERRCODE='22023'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('gated:priority-revision',0));
 PERFORM pg_advisory_xact_lock(hashtextextended('priority-revision:all',0));
 SELECT coalesce(max(revision),0)+1 INTO rev FROM adaptive_private.bank_versions WHERE set_id='priority-revision' AND level='all';
 INSERT INTO adaptive_private.bank_versions(set_id,level,revision,question_refs,duration_seconds,correct_milli,wrong_milli,kind)
 VALUES('priority-revision','all',rev,refs,cardinality(refs)*60,1000,0,'custom') RETURNING id INTO bid;
 INSERT INTO adaptive_private.selected_manifests(bank_id,source_banks,primary_count,layout) VALUES(bid,sources,1,'custom');
 IF NOT adaptive_private.passages_complete(bid) OR NOT adaptive_private.selected_access(p_user,bid,p_public_current)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 a:=public.adaptive_start(p_user,p_request,bid,'revision');
 INSERT INTO adaptive_private.priority_revision_requests VALUES(a.id,p_count,p_include_unanswered);
 RETURN a;
END $$;
REVOKE ALL ON FUNCTION adaptive_private.priority_candidates(uuid,boolean),public.adaptive_priority_sources(uuid,uuid,integer,boolean),public.adaptive_priority_start(uuid,uuid,integer,boolean,bigint[]) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION adaptive_private.priority_candidates(uuid,boolean),public.adaptive_priority_sources(uuid,uuid,integer,boolean),public.adaptive_priority_start(uuid,uuid,integer,boolean,bigint[]) TO service_role;
COMMIT;
