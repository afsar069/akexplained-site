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
