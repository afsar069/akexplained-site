-- Phase 7 instant quiz: trusted free standard source, per-run immutable daily manifest.
-- All first answers committed before feedback. No legacy writes or browser score input.
BEGIN;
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
