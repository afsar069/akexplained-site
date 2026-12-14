-- Phase 7: revision from an owned, completed immutable attempt.
-- No hosted application. Never accept client-selected question IDs or scores.
BEGIN;
CREATE TABLE adaptive_private.attempt_revision_links (
 attempt_id uuid PRIMARY KEY REFERENCES public.adaptive_attempts(id) ON DELETE CASCADE,
 parent_attempt_id uuid NOT NULL REFERENCES public.adaptive_attempts(id) ON DELETE CASCADE,
 criteria text NOT NULL CHECK(criteria IN ('wrong','unanswered','both')),
 CHECK(attempt_id<>parent_attempt_id)
);
ALTER TABLE adaptive_private.attempt_revision_links ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON adaptive_private.attempt_revision_links FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT,INSERT ON adaptive_private.attempt_revision_links TO service_role;

-- Reserved groups cannot be used to manufacture an exam-ranked attempt.
CREATE FUNCTION adaptive_private.guard_revision_group() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 IF NEW.set_id IN ('notebook-revision','attempt-revision') AND
 (NEW.mode<>'revision' OR NOT EXISTS(SELECT 1 FROM adaptive_private.bank_versions b WHERE b.id=NEW.bank_version_id AND b.kind='custom' AND b.set_id=NEW.set_id))
 THEN RAISE EXCEPTION 'reserved revision group' USING ERRCODE='22023'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER adaptive_revision_group_guard BEFORE INSERT ON public.adaptive_attempts
 FOR EACH ROW EXECUTE FUNCTION adaptive_private.guard_revision_group();
REVOKE ALL ON FUNCTION adaptive_private.guard_revision_group() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION adaptive_private.guard_revision_group() TO service_role;

-- Return only counts from stored server-certified slots, not question content.
CREATE FUNCTION public.adaptive_attempt_revision_options(p_user uuid,p_id uuid,p_public_current bigint[])
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE a public.adaptive_attempts; b adaptive_private.bank_versions;
BEGIN
 SELECT * INTO a FROM public.adaptive_attempts WHERE user_id=p_user AND id=p_id AND completed_at IS NOT NULL AND mode IN ('exam','revision');
 IF NOT FOUND OR NOT adaptive_private.attempt_current_access(p_user,p_id,p_public_current)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 SELECT * INTO STRICT b FROM adaptive_private.bank_versions WHERE id=a.bank_version_id;
 IF b.kind NOT IN ('standard','custom') THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 RETURN jsonb_build_object('attempt_id',a.id,'wrong',a.answered-a.correct,'unanswered',a.question_count-a.answered,'both',a.question_count-a.correct,'max_questions',1000);
END $$;

CREATE FUNCTION public.adaptive_attempt_revision(p_user uuid,p_request uuid,p_id uuid,p_criteria text,p_public_current bigint[])
RETURNS public.adaptive_attempts LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE parent public.adaptive_attempts; a public.adaptive_attempts; b adaptive_private.bank_versions;
 link adaptive_private.attempt_revision_links; refs bigint[]; sources bigint[]; bid bigint; rev integer; n integer;
BEGIN
 IF p_user IS NULL OR p_id IS NULL OR p_request IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_criteria IS NULL OR p_criteria NOT IN ('wrong','unanswered','both') THEN RAISE EXCEPTION 'invalid revision' USING ERRCODE='22023'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user::text||':'||p_request::text,0));
 SELECT * INTO parent FROM public.adaptive_attempts WHERE id=p_id AND user_id=p_user AND completed_at IS NOT NULL AND mode IN ('exam','revision');
 IF NOT FOUND OR NOT adaptive_private.attempt_current_access(p_user,p_id,p_public_current)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 SELECT * INTO a FROM public.adaptive_attempts WHERE user_id=p_user AND request_id=p_request;
 IF FOUND THEN
   SELECT * INTO link FROM adaptive_private.attempt_revision_links WHERE attempt_id=a.id;
   IF NOT FOUND OR link.parent_attempt_id<>p_id OR link.criteria<>p_criteria OR a.set_id<>'attempt-revision' OR a.mode<>'revision'
   THEN RAISE EXCEPTION 'request conflict' USING ERRCODE='PT409'; END IF;
   IF NOT adaptive_private.attempt_current_access(p_user,a.id,p_public_current) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
   RETURN a;
 END IF;
 SELECT * INTO STRICT b FROM adaptive_private.bank_versions WHERE id=parent.bank_version_id;
 IF b.kind='standard' THEN sources:=ARRAY[b.id];
 ELSIF b.kind='custom' THEN SELECT source_banks INTO sources FROM adaptive_private.selected_manifests WHERE bank_id=b.id;
 ELSE RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF sources IS NULL OR cardinality(sources) NOT BETWEEN 1 AND 24 THEN RAISE EXCEPTION 'invalid source manifest' USING ERRCODE='22023'; END IF;
 -- Preserve original question and option order, not the browser's claims.
 SELECT array_agg(q.id ORDER BY r.ord) INTO refs
 FROM unnest(b.question_refs) WITH ORDINALITY r(qid,ord)
 JOIN adaptive_private.question_versions q ON q.id=r.qid
 CROSS JOIN LATERAL (SELECT substring(parent.answers,r.ord::integer,1)::integer AS picked) x
 WHERE (p_criteria IN ('wrong','both') AND x.picked<>0 AND x.picked<>q.correct_slot)
 OR (p_criteria IN ('unanswered','both') AND x.picked=0);
 n:=coalesce(cardinality(refs),0);
 IF n NOT BETWEEN 1 AND 1000 THEN RAISE EXCEPTION 'empty or oversized revision' USING ERRCODE='22023'; END IF;
 -- New revisions require the original exact version to remain in a currently
 -- authorised constituent bank. No silent substitution or withdrawn content.
 IF EXISTS(SELECT 1 FROM unnest(refs) r(qid)
 JOIN adaptive_private.question_versions q ON q.id=r.qid
 WHERE EXISTS(SELECT 1 FROM adaptive_private.question_versions newer WHERE newer.stable_id=q.stable_id AND newer.version>q.version)
 OR NOT EXISTS(
   SELECT 1 FROM unnest(sources) s(bid)
   JOIN adaptive_private.bank_versions old ON old.id=s.bid AND old.kind='standard' AND q.id=ANY(old.question_refs)
   JOIN adaptive_private.current_banks c ON c.set_id=old.set_id AND c.level=old.level
   JOIN adaptive_private.bank_versions current ON current.id=c.bank_id AND current.kind='standard' AND q.id=ANY(current.question_refs)
   WHERE adaptive_private.legacy_current_access(p_user,c.bank_id,p_public_current)
 )) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('gated:attempt-revision',0));
 PERFORM pg_advisory_xact_lock(hashtextextended('attempt-revision:all',0));
 SELECT coalesce(max(revision),0)+1 INTO rev FROM adaptive_private.bank_versions WHERE set_id='attempt-revision' AND level='all';
 INSERT INTO adaptive_private.bank_versions(set_id,level,revision,question_refs,duration_seconds,correct_milli,wrong_milli,kind)
 VALUES('attempt-revision','all',rev,refs,n*60,1000,0,'custom') RETURNING id INTO bid;
 INSERT INTO adaptive_private.selected_manifests(bank_id,source_banks,primary_count,layout) VALUES(bid,sources,1,'custom');
 IF NOT adaptive_private.passages_complete(bid) OR NOT adaptive_private.selected_access(p_user,bid,p_public_current)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 a:=public.adaptive_start(p_user,p_request,bid,'revision');
 INSERT INTO adaptive_private.attempt_revision_links VALUES(a.id,parent.id,p_criteria);
 RETURN a;
END $$;
REVOKE ALL ON FUNCTION public.adaptive_attempt_revision_options(uuid,uuid,bigint[]),public.adaptive_attempt_revision(uuid,uuid,uuid,text,bigint[]) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.adaptive_attempt_revision_options(uuid,uuid,bigint[]),public.adaptive_attempt_revision(uuid,uuid,uuid,text,bigint[]) TO service_role;
COMMIT;
-- P7 improvement: derive owner-only comparison and separate mode totals.
-- Metadata only; no answers, question IDs, keys, content or legacy leaderboard writes.
BEGIN;
CREATE FUNCTION public.adaptive_revision_improvement(p_user uuid,p_id uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE child public.adaptive_attempts; parent public.adaptive_attempts;
 link adaptive_private.attempt_revision_links; cb adaptive_private.bank_versions; pb adaptive_private.bank_versions;
 n integer; before_right integer; after_right integer; corrected integer; attempted_skips integer; recovered_skips integer;
 remaining_wrong integer; remaining_skip integer; wrong_n integer; skip_n integer; lost_right integer;
BEGIN
 SELECT * INTO child FROM public.adaptive_attempts WHERE id=p_id AND user_id=p_user AND mode='revision' AND completed_at IS NOT NULL;
 IF NOT FOUND THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 SELECT * INTO link FROM adaptive_private.attempt_revision_links WHERE attempt_id=child.id;
 IF NOT FOUND THEN RETURN jsonb_build_object('attempt_id',child.id,'comparable',false,'reason','no_linked_baseline'); END IF;
 SELECT * INTO parent FROM public.adaptive_attempts WHERE id=link.parent_attempt_id AND user_id=p_user AND completed_at IS NOT NULL;
 IF NOT FOUND OR child.started_at<parent.completed_at THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 SELECT * INTO STRICT cb FROM adaptive_private.bank_versions WHERE id=child.bank_version_id;
 SELECT * INTO STRICT pb FROM adaptive_private.bank_versions WHERE id=parent.bank_version_id;
 -- Compare only identical immutable version IDs, never stable IDs across a key edit.
 WITH before_slots AS (
   SELECT r.qid,substring(parent.answers,r.ord::integer,1)::integer picked
   FROM unnest(pb.question_refs) WITH ORDINALITY r(qid,ord)
 ), after_slots AS (
   SELECT r.qid,substring(child.answers,r.ord::integer,1)::integer picked
   FROM unnest(cb.question_refs) WITH ORDINALITY r(qid,ord)
 ), pairs AS (
   SELECT b.picked old_pick,a.picked new_pick,q.correct_slot
   FROM before_slots b JOIN after_slots a USING(qid)
   JOIN adaptive_private.question_versions q ON q.id=a.qid
 )
 SELECT count(*),count(*) FILTER(WHERE old_pick=correct_slot),count(*) FILTER(WHERE new_pick=correct_slot),
 count(*) FILTER(WHERE old_pick<>0 AND old_pick<>correct_slot AND new_pick=correct_slot),
 count(*) FILTER(WHERE old_pick=0 AND new_pick<>0),
 count(*) FILTER(WHERE old_pick=0 AND new_pick=correct_slot),
 count(*) FILTER(WHERE new_pick<>0 AND new_pick<>correct_slot),count(*) FILTER(WHERE new_pick=0),
 count(*) FILTER(WHERE old_pick<>0 AND old_pick<>correct_slot),count(*) FILTER(WHERE old_pick=0),
 count(*) FILTER(WHERE old_pick=correct_slot AND new_pick<>correct_slot)
 INTO n,before_right,after_right,corrected,attempted_skips,recovered_skips,remaining_wrong,remaining_skip,wrong_n,skip_n,lost_right FROM pairs;
 IF n<>child.question_count OR n<1 OR before_right<>0 OR after_right<>child.correct OR remaining_wrong<>child.answered-child.correct
 OR remaining_skip<>child.question_count-child.answered
 OR (link.criteria='wrong' AND skip_n<>0) OR (link.criteria='unanswered' AND wrong_n<>0)
 THEN RETURN jsonb_build_object('attempt_id',child.id,'comparable',false,'reason','inconsistent_baseline'); END IF;
 RETURN jsonb_build_object('attempt_id',child.id,'parent_attempt_id',parent.id,'criteria',link.criteria,'comparable',true,
 'matched_questions',n,'before_correct',before_right,'after_correct',after_right,
 'baseline_wrong',wrong_n,'baseline_unanswered',skip_n,'corrected_wrong',corrected,
 'attempted_previous_skips',attempted_skips,'corrected_previous_skips',recovered_skips,
 'remaining_wrong',remaining_wrong,'remaining_unanswered',remaining_skip,'regressed_correct',lost_right,
 'before_accuracy_pct',round(100.0*before_right/n,2),'after_accuracy_pct',round(100.0*after_right/n,2),
 'accuracy_gain_pp',round(100.0*(after_right-before_right)/n,2));
END $$;

-- Attempt-weighted activity summary, not unique mastery, exam rank or lifetime
-- change in accuracy. Explicit separate mode buckets, completed attempts only.
CREATE FUNCTION public.adaptive_learning_totals(p_user uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE result jsonb;
BEGIN
 IF p_user IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 SELECT jsonb_object_agg(m.mode,jsonb_build_object('completed_attempts',coalesce(t.runs,0),'question_opportunities',coalesce(t.questions,0),
 'answered',coalesce(t.answered,0),'correct',coalesce(t.correct,0),'wrong',coalesce(t.answered-t.correct,0),
 'unanswered',coalesce(t.questions-t.answered,0),'accuracy_pct',CASE WHEN t.questions>0 THEN round(100.0*t.correct/t.questions,2) END))
 INTO result FROM (VALUES ('exam'),('revision'),('daily')) m(mode)
 LEFT JOIN (SELECT mode,count(*) runs,sum(question_count) questions,sum(answered) answered,sum(correct) correct
 FROM public.adaptive_attempts WHERE user_id=p_user AND completed_at IS NOT NULL GROUP BY mode) t USING(mode);
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.adaptive_revision_improvement(uuid,uuid),public.adaptive_learning_totals(uuid) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.adaptive_revision_improvement(uuid,uuid),public.adaptive_learning_totals(uuid) TO service_role;
COMMIT;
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
-- Phase 7 instant quiz: trusted free standard source, per-run immutable daily manifest.
-- All first answers committed before feedback. No legacy writes or browser score input.
BEGIN;
-- Preserve true/false and other short instant questions without fabricating options.
DO $$
DECLARE n text; matches integer;
BEGIN
 SELECT count(*),min(conname) INTO matches,n FROM pg_constraint WHERE conrelid='adaptive_private.question_versions'::regclass AND contype='c' AND pg_get_constraintdef(oid) LIKE '%jsonb_array_length%';
 IF matches<>1 THEN RAISE EXCEPTION 'unexpected question options constraint'; END IF;
 EXECUTE format('ALTER TABLE adaptive_private.question_versions DROP CONSTRAINT %I',n);
END $$;
ALTER TABLE adaptive_private.question_versions ADD CONSTRAINT question_versions_options_shape CHECK(
 jsonb_typeof(body)='object' AND body ? 'options' AND jsonb_typeof(body->'options')='array'
 AND (CASE WHEN starts_with(source_set,'iq-') THEN jsonb_array_length(body->'options') BETWEEN 2 AND 4 ELSE jsonb_array_length(body->'options')=4 END)
 AND correct_slot<=jsonb_array_length(body->'options'));
CREATE OR REPLACE FUNCTION public.adaptive_register_bank(p_set text,p_level text,p_revision integer,p_kind text,
 p_duration integer,p_correct integer,p_wrong integer,p_questions jsonb)
RETURNS bigint LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE q jsonb; s text; v integer; k integer; qid bigint; refs bigint[]:=ARRAY[]::bigint[];
 oldq adaptive_private.question_versions; b adaptive_private.bank_versions; current_rev integer;
BEGIN
 IF p_set IS NULL OR length(p_set) NOT BETWEEN 1 AND 200 OR p_level IS NULL OR length(p_level) NOT BETWEEN 1 AND 50
 OR p_revision IS NULL OR p_revision<1 OR p_kind IS NULL OR p_kind NOT IN ('standard','daily','custom')
 OR p_duration IS NULL OR p_correct IS NULL OR p_wrong IS NULL
 OR p_questions IS NULL OR jsonb_typeof(p_questions)<>'array' OR jsonb_array_length(p_questions) NOT BETWEEN 1 AND 10000
 THEN RAISE EXCEPTION 'invalid registration' USING ERRCODE='22023'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_set||':'||p_level,0));
 FOR q IN SELECT value FROM jsonb_array_elements(p_questions) LOOP
   s:=q->>'source_set'; v:=(q->>'version')::integer; k:=(q->>'correct_slot')::integer;
   IF q->>'stable_id' IS NULL OR length(q->>'stable_id') NOT BETWEEN 1 AND 300 OR s IS NULL OR v IS NULL OR v<1
      OR k IS NULL OR k NOT BETWEEN 1 AND 4 OR (p_kind<>'custom' AND s<>p_set)
      OR NOT EXISTS(SELECT 1 FROM adaptive_private.source_registry sr WHERE sr.set_id=s AND sr.live)
      OR q->'body' IS NULL OR jsonb_typeof(q->'body')<>'object'
      OR jsonb_typeof(q->'body'->'options') IS DISTINCT FROM 'array'
      OR (CASE WHEN starts_with(s,'iq-') THEN jsonb_array_length(q->'body'->'options') NOT BETWEEN 2 AND 4 ELSE jsonb_array_length(q->'body'->'options')<>4 END)
      OR k>jsonb_array_length(q->'body'->'options')
      OR (SELECT count(DISTINCT x) FROM jsonb_array_elements(q->'body'->'options') x)<>jsonb_array_length(q->'body'->'options')
   THEN RAISE EXCEPTION 'invalid question version' USING ERRCODE='22023'; END IF;
   INSERT INTO adaptive_private.question_versions(stable_id,source_set,version,body,correct_slot)
   VALUES(q->>'stable_id',s,v,q->'body',k) ON CONFLICT(stable_id,version) DO NOTHING RETURNING id INTO qid;
   IF qid IS NULL THEN
     SELECT * INTO STRICT oldq FROM adaptive_private.question_versions WHERE stable_id=q->>'stable_id' AND version=v;
     IF oldq.source_set<>s OR oldq.body IS DISTINCT FROM q->'body' OR oldq.correct_slot<>k
     THEN RAISE EXCEPTION 'question version conflict' USING ERRCODE='22023'; END IF;
     qid:=oldq.id;
   END IF;
   IF qid=ANY(refs) OR EXISTS(SELECT 1 FROM adaptive_private.question_versions x WHERE x.id=ANY(refs) AND x.stable_id=q->>'stable_id')
   THEN RAISE EXCEPTION 'duplicate question identity' USING ERRCODE='22023'; END IF;
   refs:=array_append(refs,qid);
 END LOOP;
 INSERT INTO adaptive_private.bank_versions(set_id,level,revision,question_refs,duration_seconds,correct_milli,wrong_milli,kind)
 VALUES(p_set,p_level,p_revision,refs,p_duration,p_correct,p_wrong,p_kind) ON CONFLICT(set_id,level,revision) DO NOTHING RETURNING * INTO b;
 IF b.id IS NULL THEN
   SELECT * INTO STRICT b FROM adaptive_private.bank_versions WHERE set_id=p_set AND level=p_level AND revision=p_revision;
   IF b.question_refs<>refs OR b.duration_seconds<>p_duration OR b.correct_milli<>p_correct OR b.wrong_milli<>p_wrong OR b.kind<>p_kind
   THEN RAISE EXCEPTION 'bank version conflict' USING ERRCODE='22023'; END IF;
 END IF;
 SELECT bv.revision INTO current_rev FROM adaptive_private.current_banks cb JOIN adaptive_private.bank_versions bv ON bv.id=cb.bank_id WHERE cb.set_id=p_set AND cb.level=p_level;
 IF current_rev IS NULL OR p_revision>current_rev THEN
   INSERT INTO adaptive_private.current_banks VALUES(p_set,p_level,b.id)
   ON CONFLICT(set_id,level) DO UPDATE SET bank_id=EXCLUDED.bank_id;
 END IF;
 RETURN b.id;
END $$;
CREATE OR REPLACE FUNCTION public.adaptive_publish_free_bank(p_body jsonb,p_kind text,p_duration integer,p_correct integer,p_wrong integer)
RETURNS bigint LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE sid text; lv text; src_rev integer; q jsonb; opts jsonb; keyslot integer;
 oldq adaptive_private.question_versions; version_no integer; next_rev integer; bid bigint;
 fp text; items jsonb:='[]'::jsonb;
BEGIN
 sid:=p_body->>'setId'; lv:=p_body->>'level';
 IF jsonb_typeof(p_body) IS DISTINCT FROM 'object' OR nullif(btrim(sid),'') IS NULL OR length(sid)>200
 OR nullif(btrim(lv),'') IS NULL OR length(lv)>50 OR jsonb_typeof(p_body->'rev') IS DISTINCT FROM 'number'
 OR (p_body->>'rev') !~ '^[1-9][0-9]{0,8}$' OR p_kind NOT IN ('standard','daily')
 OR jsonb_typeof(p_body->'questions') IS DISTINCT FROM 'array'
 OR jsonb_array_length(p_body->'questions') NOT BETWEEN 1 AND 10000
 OR p_duration IS NULL OR p_correct IS NULL OR p_wrong IS NULL
 THEN RAISE EXCEPTION 'invalid public source' USING ERRCODE='22023'; END IF;
 src_rev:=(p_body->>'rev')::integer;
 PERFORM pg_advisory_xact_lock(hashtextextended('gated:'||sid,0));
 IF EXISTS(SELECT 1 FROM public.mcq_papers m WHERE m.set_id=sid)
 OR EXISTS(SELECT 1 FROM adaptive_private.source_registry s WHERE s.set_id=sid AND s.access<>'free')
 THEN RAISE EXCEPTION 'gated source collision' USING ERRCODE='42501'; END IF;
 INSERT INTO adaptive_private.source_registry VALUES(sid,'free',true)
 ON CONFLICT(set_id) DO UPDATE SET live=true;
 fp:=encode(sha256(convert_to(jsonb_build_object('body',p_body,'kind',p_kind,'duration',p_duration,'correct',p_correct,'wrong',p_wrong)::text,'UTF8')),'hex');
 SELECT f.bank_id INTO bid FROM adaptive_private.free_bank_sources f JOIN adaptive_private.current_banks cb ON cb.bank_id=f.bank_id
 WHERE f.set_id=sid AND f.level=lv AND f.fingerprint=fp;
 IF FOUND AND adaptive_private.passages_complete(bid) THEN RETURN bid; END IF;
 IF EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources f JOIN adaptive_private.current_banks cb ON cb.bank_id=f.bank_id WHERE f.set_id=sid AND f.level=lv AND f.source_rev>src_rev)
 THEN RAISE EXCEPTION 'stale public deployment' USING ERRCODE='PT409'; END IF;
 FOR q IN SELECT value FROM jsonb_array_elements(p_body->'questions') LOOP
   q:=adaptive_private.with_question_passage(p_body,q);
   opts:=q->'options';
   IF jsonb_typeof(q)<>'object' OR nullif(btrim(q->>'id'),'') IS NULL OR length(q->>'id')>300
   OR nullif(btrim(q->>'question'),'') IS NULL
   OR jsonb_typeof(opts) IS DISTINCT FROM 'array' OR (CASE WHEN starts_with(sid,'iq-') THEN jsonb_array_length(opts) NOT BETWEEN 2 AND 4 ELSE jsonb_array_length(opts)<>4 END)
   OR EXISTS(SELECT 1 FROM jsonb_array_elements(opts) o WHERE jsonb_typeof(o)<>'string' OR btrim(o#>>'{}')='')
   OR (SELECT count(DISTINCT o) FROM jsonb_array_elements(opts) o)<>jsonb_array_length(opts)
   OR jsonb_typeof(q->'correct_option_id') IS DISTINCT FROM 'number' OR (q->>'correct_option_id') !~ '^[0-3]$'
   THEN RAISE EXCEPTION 'unsupported or invalid question' USING ERRCODE='22023'; END IF;
   keyslot:=(q->>'correct_option_id')::integer+1;
   IF keyslot>jsonb_array_length(opts) THEN RAISE EXCEPTION 'invalid answer slot' USING ERRCODE='22023'; END IF;
   SELECT * INTO oldq FROM adaptive_private.question_versions WHERE stable_id=q->>'id' ORDER BY version DESC LIMIT 1;
   IF FOUND THEN
     IF oldq.source_set<>sid THEN RAISE EXCEPTION 'question source collision' USING ERRCODE='22023'; END IF;
     version_no:=CASE WHEN oldq.body=q AND oldq.correct_slot=keyslot THEN oldq.version ELSE oldq.version+1 END;
   ELSE version_no:=1; END IF;
   items:=items||jsonb_build_array(jsonb_build_object('stable_id',q->>'id','source_set',sid,'version',version_no,'correct_slot',keyslot,'body',q));
 END LOOP;
 SELECT coalesce(max(revision),0)+1 INTO next_rev FROM adaptive_private.bank_versions WHERE set_id=sid AND level=lv;
 bid:=public.adaptive_register_bank(sid,lv,next_rev,p_kind,p_duration,p_correct,p_wrong,items);
 INSERT INTO adaptive_private.free_bank_sources VALUES(bid,sid,lv,src_rev,fp);
 RETURN bid;
END $$;

-- A canonical slot must exist even when a short instant question is revisited
-- through CBT. Also prevent modification of an already revealed instant answer.
CREATE FUNCTION adaptive_private.guard_instant_slots() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 IF NEW.answers IS DISTINCT FROM OLD.answers AND EXISTS(
 SELECT 1 FROM adaptive_private.bank_versions b CROSS JOIN LATERAL unnest(b.question_refs) WITH ORDINALITY r(qid,ord)
 JOIN adaptive_private.question_versions q ON q.id=r.qid
 WHERE b.id=OLD.bank_version_id AND starts_with(q.source_set,'iq-')
 AND (substring(NEW.answers,r.ord::integer,1)::integer>jsonb_array_length(q.body->'options')
 OR (OLD.mode='daily' AND substring(OLD.answers,r.ord::integer,1)<>'0' AND substring(NEW.answers,r.ord::integer,1)<>substring(OLD.answers,r.ord::integer,1)))
 ) THEN RAISE EXCEPTION 'invalid or immutable instant answer' USING ERRCODE='22023'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER adaptive_instant_slots_guard BEFORE UPDATE OF answers ON public.adaptive_attempts FOR EACH ROW EXECUTE FUNCTION adaptive_private.guard_instant_slots();
REVOKE ALL ON FUNCTION adaptive_private.guard_instant_slots() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION adaptive_private.guard_instant_slots() TO service_role;

CREATE TABLE adaptive_private.instant_requests (
 attempt_id uuid PRIMARY KEY REFERENCES public.adaptive_attempts(id) ON DELETE CASCADE,
 requested_count integer NOT NULL CHECK(requested_count BETWEEN 1 AND 90)
);
ALTER TABLE adaptive_private.instant_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON adaptive_private.instant_requests FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT,INSERT ON adaptive_private.instant_requests TO service_role;

CREATE OR REPLACE FUNCTION adaptive_private.attempt_current_access(p_user uuid,p_id uuid,p_public_current bigint[])
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT coalesce((SELECT CASE WHEN b.kind IN ('custom','daily') THEN adaptive_private.selected_access(p_user,b.id,p_public_current)
 WHEN b.kind='standard' THEN adaptive_private.allowed(p_user,b.id)
 AND adaptive_private.legacy_current_access(p_user,c.bank_id,p_public_current)
 AND EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources WHERE bank_id=b.id)
 = EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources WHERE bank_id=c.bank_id)
 ELSE false END
 FROM public.adaptive_attempts a JOIN adaptive_private.bank_versions b ON b.id=a.bank_version_id
 LEFT JOIN adaptive_private.current_banks c ON c.set_id=b.set_id AND c.level=b.level
 WHERE a.user_id=p_user AND a.id=p_id),false);
$$;
CREATE OR REPLACE FUNCTION public.adaptive_checked_action(p_user uuid,p_id uuid,p_public_current bigint[],p_action text,
 p_expected integer DEFAULT NULL,p_answers text DEFAULT NULL,p_timing bytea DEFAULT NULL,p_marked varbit DEFAULT NULL,p_seen varbit DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 IF NOT adaptive_private.attempt_current_access(p_user,p_id,p_public_current) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_action IN ('save','submit','finish') AND EXISTS(SELECT 1 FROM public.adaptive_attempts a WHERE a.id=p_id AND a.user_id=p_user AND a.mode='daily') THEN RAISE EXCEPTION 'use instant answer protocol' USING ERRCODE='42501'; END IF;
 CASE p_action
 WHEN 'save' THEN RETURN to_jsonb(public.adaptive_save(p_user,p_id,p_expected,p_answers,p_timing,p_marked,p_seen));
 WHEN 'submit' THEN RETURN to_jsonb(public.adaptive_submit(p_user,p_id,p_expected,p_answers,p_timing,p_marked,p_seen));
 WHEN 'finish' THEN RETURN to_jsonb(public.adaptive_finish(p_user,p_id,p_expected));
 WHEN 'review' THEN RETURN public.adaptive_review(p_user,p_id);
 ELSE RAISE EXCEPTION 'invalid action' USING ERRCODE='22023';
 END CASE;
END $$;
CREATE OR REPLACE FUNCTION public.adaptive_resume(p_user uuid,p_id uuid,p_public_current bigint[])
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE a public.adaptive_attempts; b adaptive_private.bank_versions; cb bigint; questions jsonb; t timestamptz:=statement_timestamp();
BEGIN
 SELECT * INTO a FROM public.adaptive_attempts WHERE id=p_id AND user_id=p_user;
 IF NOT FOUND THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 SELECT * INTO STRICT b FROM adaptive_private.bank_versions WHERE id=a.bank_version_id;
 IF b.kind IN ('custom','daily') THEN
   IF NOT adaptive_private.selected_access(p_user,b.id,p_public_current) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 ELSIF b.kind='standard' THEN
   SELECT bank_id INTO cb FROM adaptive_private.current_banks WHERE set_id=b.set_id AND level=b.level;
   IF NOT coalesce(adaptive_private.legacy_current_access(p_user,cb,p_public_current),false)
   OR NOT adaptive_private.allowed(p_user,b.id)
   OR EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources WHERE bank_id=b.id)
   IS DISTINCT FROM EXISTS(SELECT 1 FROM adaptive_private.free_bank_sources WHERE bank_id=cb)
   THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 ELSE RAISE EXCEPTION 'unsupported resume manifest' USING ERRCODE='22023'; END IF;
 IF NOT adaptive_private.passages_complete(b.id) THEN RAISE EXCEPTION 'incomplete passage manifest' USING ERRCODE='22023'; END IF;
 -- Allowlist fields, not a denylist: never return key/explanation from a live attempt.
 SELECT jsonb_agg(jsonb_build_object('id',q.stable_id,'question',q.body->'question','options',q.body->'options') || CASE WHEN q.body ? 'passage' THEN jsonb_build_object('passage',jsonb_strip_nulls(jsonb_build_object('id',q.body->'passage'->'id','title',q.body->'passage'->'title','attribution',q.body->'passage'->'attribution','text',q.body->'passage'->'text'))) ELSE '{}'::jsonb END ORDER BY refs.ord)
 INTO questions FROM unnest(b.question_refs) WITH ORDINALITY refs(qid,ord)
 JOIN adaptive_private.question_versions q ON q.id=refs.qid AND (b.kind IN ('custom','daily') OR q.source_set=b.set_id);
 IF jsonb_array_length(questions) IS DISTINCT FROM a.question_count THEN RAISE EXCEPTION 'invalid immutable manifest' USING ERRCODE='22023'; END IF;
 RETURN jsonb_build_object('attempt',to_jsonb(a),'questions',questions,'level',b.level,'duration_seconds',b.duration_seconds,
 'correct_milli',b.correct_milli,'wrong_milli',b.wrong_milli,'server_now',t,
 'status',CASE WHEN a.completed_at IS NOT NULL THEN 'completed' WHEN a.deadline<=t THEN 'expired' ELSE 'in_progress' END,
 'remaining_seconds',CASE WHEN a.completed_at IS NOT NULL THEN 0 ELSE greatest(0,ceil(extract(epoch FROM a.deadline-t)))::integer END);
END $$;
CREATE OR REPLACE FUNCTION public.adaptive_attempt_revision_options(p_user uuid,p_id uuid,p_public_current bigint[])
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE a public.adaptive_attempts; b adaptive_private.bank_versions;
BEGIN
 SELECT * INTO a FROM public.adaptive_attempts WHERE user_id=p_user AND id=p_id AND completed_at IS NOT NULL AND mode IN ('exam','revision','daily');
 IF NOT FOUND OR NOT adaptive_private.attempt_current_access(p_user,p_id,p_public_current)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 SELECT * INTO STRICT b FROM adaptive_private.bank_versions WHERE id=a.bank_version_id;
 IF b.kind NOT IN ('standard','custom','daily') THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 RETURN jsonb_build_object('attempt_id',a.id,'wrong',a.answered-a.correct,'unanswered',a.question_count-a.answered,'both',a.question_count-a.correct,'max_questions',1000);
END $$;
CREATE OR REPLACE FUNCTION public.adaptive_attempt_revision(p_user uuid,p_request uuid,p_id uuid,p_criteria text,p_public_current bigint[])
RETURNS public.adaptive_attempts LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE parent public.adaptive_attempts; a public.adaptive_attempts; b adaptive_private.bank_versions;
 link adaptive_private.attempt_revision_links; refs bigint[]; sources bigint[]; bid bigint; rev integer; n integer;
BEGIN
 IF p_user IS NULL OR p_id IS NULL OR p_request IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_criteria IS NULL OR p_criteria NOT IN ('wrong','unanswered','both') THEN RAISE EXCEPTION 'invalid revision' USING ERRCODE='22023'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user::text||':'||p_request::text,0));
 SELECT * INTO parent FROM public.adaptive_attempts WHERE id=p_id AND user_id=p_user AND completed_at IS NOT NULL AND mode IN ('exam','revision','daily');
 IF NOT FOUND OR NOT adaptive_private.attempt_current_access(p_user,p_id,p_public_current)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 SELECT * INTO a FROM public.adaptive_attempts WHERE user_id=p_user AND request_id=p_request;
 IF FOUND THEN
   SELECT * INTO link FROM adaptive_private.attempt_revision_links WHERE attempt_id=a.id;
   IF NOT FOUND OR link.parent_attempt_id<>p_id OR link.criteria<>p_criteria OR a.set_id<>'attempt-revision' OR a.mode<>'revision'
   THEN RAISE EXCEPTION 'request conflict' USING ERRCODE='PT409'; END IF;
   IF NOT adaptive_private.attempt_current_access(p_user,a.id,p_public_current) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
   RETURN a;
 END IF;
 SELECT * INTO STRICT b FROM adaptive_private.bank_versions WHERE id=parent.bank_version_id;
 IF b.kind='standard' THEN sources:=ARRAY[b.id];
 ELSIF b.kind IN ('custom','daily') THEN SELECT source_banks INTO sources FROM adaptive_private.selected_manifests WHERE bank_id=b.id;
 ELSE RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF sources IS NULL OR cardinality(sources) NOT BETWEEN 1 AND 24 THEN RAISE EXCEPTION 'invalid source manifest' USING ERRCODE='22023'; END IF;
 -- Preserve original question and option order, not the browser's claims.
 SELECT array_agg(q.id ORDER BY r.ord) INTO refs
 FROM unnest(b.question_refs) WITH ORDINALITY r(qid,ord)
 JOIN adaptive_private.question_versions q ON q.id=r.qid
 CROSS JOIN LATERAL (SELECT substring(parent.answers,r.ord::integer,1)::integer AS picked) x
 WHERE (p_criteria IN ('wrong','both') AND x.picked<>0 AND x.picked<>q.correct_slot)
 OR (p_criteria IN ('unanswered','both') AND x.picked=0);
 n:=coalesce(cardinality(refs),0);
 IF n NOT BETWEEN 1 AND 1000 THEN RAISE EXCEPTION 'empty or oversized revision' USING ERRCODE='22023'; END IF;
 -- New revisions require the original exact version to remain in a currently
 -- authorised constituent bank. No silent substitution or withdrawn content.
 IF EXISTS(SELECT 1 FROM unnest(refs) r(qid)
 JOIN adaptive_private.question_versions q ON q.id=r.qid
 WHERE EXISTS(SELECT 1 FROM adaptive_private.question_versions newer WHERE newer.stable_id=q.stable_id AND newer.version>q.version)
 OR NOT EXISTS(
   SELECT 1 FROM unnest(sources) s(bid)
   JOIN adaptive_private.bank_versions old ON old.id=s.bid AND old.kind='standard' AND q.id=ANY(old.question_refs)
   JOIN adaptive_private.current_banks c ON c.set_id=old.set_id AND c.level=old.level
   JOIN adaptive_private.bank_versions current ON current.id=c.bank_id AND current.kind='standard' AND q.id=ANY(current.question_refs)
   WHERE adaptive_private.legacy_current_access(p_user,c.bank_id,p_public_current)
 )) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('gated:attempt-revision',0));
 PERFORM pg_advisory_xact_lock(hashtextextended('attempt-revision:all',0));
 SELECT coalesce(max(revision),0)+1 INTO rev FROM adaptive_private.bank_versions WHERE set_id='attempt-revision' AND level='all';
 INSERT INTO adaptive_private.bank_versions(set_id,level,revision,question_refs,duration_seconds,correct_milli,wrong_milli,kind)
 VALUES('attempt-revision','all',rev,refs,n*60,1000,0,'custom') RETURNING id INTO bid;
 INSERT INTO adaptive_private.selected_manifests(bank_id,source_banks,primary_count,layout) VALUES(bid,sources,1,'custom');
 IF NOT adaptive_private.passages_complete(bid) OR NOT adaptive_private.selected_access(p_user,bid,p_public_current)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 a:=public.adaptive_start(p_user,p_request,bid,'revision');
 INSERT INTO adaptive_private.attempt_revision_links VALUES(a.id,parent.id,p_criteria);
 RETURN a;
END $$;

CREATE FUNCTION public.adaptive_instant_start(p_user uuid,p_request uuid,p_set text,p_level text,p_count integer,p_public_current bigint[])
RETURNS public.adaptive_attempts LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE a public.adaptive_attempts; b adaptive_private.bank_versions; req adaptive_private.instant_requests;
 sid bigint; bid bigint; refs bigint[]; rev integer; n integer;
BEGIN
 IF p_user IS NULL OR p_request IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_set IS NULL OR p_set !~ '^iq-[a-z0-9]+(-[a-z0-9]+)*$' OR p_level IS NULL OR p_level NOT IN ('easy','hard','paper') OR p_count IS NULL OR p_count NOT BETWEEN 1 AND 90 OR (p_level<>'paper' AND p_count>50)
 THEN RAISE EXCEPTION 'invalid quiz settings' USING ERRCODE='22023'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user::text||':'||p_request::text,0));
 SELECT * INTO a FROM public.adaptive_attempts WHERE user_id=p_user AND request_id=p_request;
 IF FOUND THEN
  SELECT * INTO req FROM adaptive_private.instant_requests WHERE attempt_id=a.id;
  IF NOT FOUND OR a.mode<>'daily' OR a.set_id<>p_set OR req.requested_count<>p_count OR NOT EXISTS(SELECT 1 FROM adaptive_private.bank_versions x WHERE x.id=a.bank_version_id AND x.level=p_level)
  THEN RAISE EXCEPTION 'request conflict' USING ERRCODE='PT409'; END IF;
  IF NOT adaptive_private.attempt_current_access(p_user,a.id,p_public_current) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
  RETURN a;
 END IF;
 SELECT cb.bank_id INTO sid FROM adaptive_private.current_banks cb JOIN adaptive_private.free_bank_sources f ON f.bank_id=cb.bank_id WHERE cb.set_id=p_set AND cb.level=p_level;
 IF sid IS NULL OR NOT adaptive_private.legacy_current_access(p_user,sid,p_public_current) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 SELECT * INTO STRICT b FROM adaptive_private.bank_versions WHERE id=sid AND kind='standard';
 n:=least(p_count,cardinality(b.question_refs));
 -- Retain the instant engine's fresh, last missed, last correct selection; shuffle chosen order.
 WITH observed AS (
  SELECT DISTINCT ON (q.id) q.id,substring(x.answers,r.ord::integer,1)::integer picked,q.correct_slot
  FROM public.adaptive_attempts x JOIN adaptive_private.bank_versions bv ON bv.id=x.bank_version_id
  CROSS JOIN LATERAL unnest(bv.question_refs) WITH ORDINALITY r(qid,ord)
  JOIN adaptive_private.question_versions q ON q.id=r.qid
  WHERE x.user_id=p_user AND x.completed_at IS NOT NULL AND q.id=ANY(b.question_refs)
  AND substring(x.answers,r.ord::integer,1)<>'0'
  ORDER BY q.id,x.completed_at DESC,x.id DESC
 ), picked AS (
  SELECT z.qid FROM unnest(b.question_refs) z(qid) LEFT JOIN observed o ON o.id=z.qid
  ORDER BY CASE WHEN o.id IS NULL THEN 0 WHEN o.picked<>o.correct_slot THEN 1 ELSE 2 END,random() LIMIT n
 )
 SELECT array_agg(qid ORDER BY random()) INTO refs FROM picked;
 IF cardinality(refs) IS DISTINCT FROM n THEN RAISE EXCEPTION 'invalid quiz manifest' USING ERRCODE='22023'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('gated:'||p_set,0));
 PERFORM pg_advisory_xact_lock(hashtextextended(p_set||':'||p_level,0));
 SELECT coalesce(max(revision),0)+1 INTO rev FROM adaptive_private.bank_versions WHERE set_id=p_set AND level=p_level;
 INSERT INTO adaptive_private.bank_versions(set_id,level,revision,question_refs,duration_seconds,correct_milli,wrong_milli,kind)
 VALUES(p_set,p_level,rev,refs,86400,1000,0,'daily') RETURNING id INTO bid;
 INSERT INTO adaptive_private.selected_manifests VALUES(bid,ARRAY[sid],1,'selected');
 IF NOT adaptive_private.passages_complete(bid) OR NOT adaptive_private.selected_access(p_user,bid,p_public_current) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 a:=public.adaptive_start(p_user,p_request,bid,'daily');
 INSERT INTO adaptive_private.instant_requests VALUES(a.id,p_count);
 RETURN a;
END $$;

-- Reuse the canonical saved answer, never permit a revealed answer to be changed.
CREATE FUNCTION public.adaptive_instant_answer(p_user uuid,p_id uuid,p_expected integer,p_index integer,p_slot integer,p_public_current bigint[])
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE a public.adaptive_attempts; q adaptive_private.question_versions; ref bigint; old_slot integer;
BEGIN
 SELECT * INTO a FROM public.adaptive_attempts WHERE user_id=p_user AND id=p_id AND mode='daily' FOR UPDATE;
 IF NOT FOUND OR NOT EXISTS(SELECT 1 FROM adaptive_private.instant_requests r WHERE r.attempt_id=a.id) OR NOT adaptive_private.attempt_current_access(p_user,p_id,p_public_current)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_index IS NULL OR p_index NOT BETWEEN 1 AND a.question_count OR p_slot IS NULL OR p_slot NOT BETWEEN 1 AND 4 OR p_expected IS NULL OR p_expected<0 THEN RAISE EXCEPTION 'invalid answer' USING ERRCODE='22023'; END IF;
 SELECT question_refs[p_index] INTO ref FROM adaptive_private.bank_versions WHERE id=a.bank_version_id;
 SELECT * INTO STRICT q FROM adaptive_private.question_versions WHERE id=ref;
 IF p_slot>jsonb_array_length(q.body->'options') THEN RAISE EXCEPTION 'invalid answer slot' USING ERRCODE='22023'; END IF;
 old_slot:=substring(a.answers,p_index,1)::integer;
 IF old_slot=0 THEN
  IF a.completed_at IS NOT NULL OR a.state_version<>p_expected THEN RAISE EXCEPTION 'state conflict' USING ERRCODE='PT409'; END IF;
  a:=public.adaptive_save(p_user,p_id,p_expected,overlay(a.answers placing p_slot::text from p_index for 1),a.timing,a.marked,set_bit(a.seen,p_index-1,1));
 ELSIF old_slot<>p_slot THEN RAISE EXCEPTION 'answer already recorded' USING ERRCODE='PT409'; END IF;
 RETURN jsonb_build_object('attempt',to_jsonb(a),'index',p_index,'selected_slot',p_slot,'correct_slot',q.correct_slot,'explanation',q.body->>'explanation');
END $$;

CREATE FUNCTION public.adaptive_instant_resume(p_user uuid,p_id uuid,p_public_current bigint[])
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE a public.adaptive_attempts; data jsonb; feedback jsonb;
BEGIN
 SELECT * INTO a FROM public.adaptive_attempts WHERE id=p_id AND user_id=p_user AND mode='daily';
 IF NOT FOUND OR NOT EXISTS(SELECT 1 FROM adaptive_private.instant_requests WHERE attempt_id=a.id) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 data:=public.adaptive_resume(p_user,p_id,p_public_current);
 SELECT coalesce(jsonb_agg(jsonb_build_object('index',r.ord,'selected_slot',substring(a.answers,r.ord::integer,1)::integer,'correct_slot',q.correct_slot,'explanation',q.body->>'explanation') ORDER BY r.ord),'[]'::jsonb)
 INTO feedback FROM adaptive_private.bank_versions b CROSS JOIN LATERAL unnest(b.question_refs) WITH ORDINALITY r(qid,ord)
 JOIN adaptive_private.question_versions q ON q.id=r.qid WHERE b.id=a.bank_version_id AND substring(a.answers,r.ord::integer,1)<>'0';
 RETURN data||jsonb_build_object('feedback',feedback);
END $$;
CREATE FUNCTION public.adaptive_instant_finish(p_user uuid,p_id uuid,p_expected integer,p_public_current bigint[])
RETURNS public.adaptive_attempts LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.adaptive_attempts a JOIN adaptive_private.instant_requests r ON r.attempt_id=a.id WHERE a.id=p_id AND a.user_id=p_user AND a.mode='daily') OR NOT adaptive_private.attempt_current_access(p_user,p_id,p_public_current)
 THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 RETURN public.adaptive_finish(p_user,p_id,p_expected);
END $$;
REVOKE ALL ON FUNCTION public.adaptive_instant_start(uuid,uuid,text,text,integer,bigint[]),public.adaptive_instant_answer(uuid,uuid,integer,integer,integer,bigint[]),public.adaptive_instant_resume(uuid,uuid,bigint[]),public.adaptive_instant_finish(uuid,uuid,integer,bigint[]) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.adaptive_instant_start(uuid,uuid,text,text,integer,bigint[]),public.adaptive_instant_answer(uuid,uuid,integer,integer,integer,bigint[]),public.adaptive_instant_resume(uuid,uuid,bigint[]),public.adaptive_instant_finish(uuid,uuid,integer,bigint[]) TO service_role;
COMMIT;
