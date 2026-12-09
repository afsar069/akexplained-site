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
