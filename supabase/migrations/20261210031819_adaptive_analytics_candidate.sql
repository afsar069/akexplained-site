-- P8 first increment: owner-only analytics, metadata derived from immutable attempts.
-- No new per-question/user rows, no legacy leaderboard or coverage-denominator writes.
BEGIN;
CREATE FUNCTION public.adaptive_student_overview(p_user uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE activity jsonb; mistakes jsonb; legacy jsonb; recent jsonb; comparisons jsonb;
BEGIN
 IF p_user IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user) THEN
   RAISE EXCEPTION 'not allowed' USING ERRCODE='42501';
 END IF;
 -- All completed modes are counted separately elsewhere. Unique stable IDs
 -- below count historical observed answers across modes, not current coverage.
 WITH events AS MATERIALIZED (
  SELECT q.stable_id,q.version,q.id qid,a.id attempt_id,a.completed_at,
   substring(a.answers,r.ord::integer,1)::integer picked,q.correct_slot
  FROM public.adaptive_attempts a JOIN adaptive_private.bank_versions b ON b.id=a.bank_version_id
  CROSS JOIN LATERAL unnest(b.question_refs) WITH ORDINALITY r(qid,ord)
  JOIN adaptive_private.question_versions q ON q.id=r.qid
  WHERE a.user_id=p_user AND a.completed_at IS NOT NULL
 ), latest_answer AS (
  SELECT DISTINCT ON (stable_id) stable_id,version,qid,picked,correct_slot
  FROM events WHERE picked<>0 ORDER BY stable_id,completed_at DESC,attempt_id DESC
 ), counted AS (
  SELECT count(*) FILTER(WHERE picked=correct_slot) AS latest_correct,count(*) AS answered_unique,
    count(*) FILTER(WHERE NOT EXISTS(SELECT 1 FROM adaptive_private.question_versions newer WHERE newer.stable_id=l.stable_id AND newer.version>l.version)) AS latest_version_answered,
    count(*) FILTER(WHERE picked=correct_slot AND NOT EXISTS(SELECT 1 FROM adaptive_private.question_versions newer WHERE newer.stable_id=l.stable_id AND newer.version>l.version)) AS latest_version_correct
  FROM latest_answer l
 )
 SELECT jsonb_build_object('unique_assigned',(SELECT count(DISTINCT stable_id) FROM events),
  'unique_answered',answered_unique,'latest_answer_correct',latest_correct,
  'latest_registered_version_answered',latest_version_answered,'latest_registered_version_correct',latest_version_correct)
 INTO activity FROM counted;
 SELECT jsonb_build_object('unique_mistakes',count(*),
   'unresolved',count(*) FILTER(WHERE NOT m.mastered AND o.disposition IS DISTINCT FROM 'removed'),
   'repeated_unresolved',count(*) FILTER(WHERE m.wrong_count>=2 AND NOT m.mastered AND o.disposition IS DISTINCT FROM 'removed'),
   'mastered',count(*) FILTER(WHERE m.mastered AND o.disposition IS DISTINCT FROM 'removed'),
   'removed',count(*) FILTER(WHERE o.disposition='removed'),
   'kept',count(*) FILTER(WHERE o.disposition='keep'))
 INTO mistakes FROM adaptive_private.notebook_learning(p_user,NULL) m
 LEFT JOIN adaptive_private.notebook_overrides o ON o.user_id=p_user AND o.stable_id=m.stable_id;
 SELECT jsonb_build_object('answer_claims',(SELECT count(*) FROM adaptive_private.legacy_answer_evidence WHERE user_id=p_user),
 'run_claims',(SELECT count(*) FROM adaptive_private.legacy_run_evidence WHERE user_id=p_user),
 'result_claims',(SELECT count(*) FROM adaptive_private.legacy_result_evidence WHERE user_id=p_user),'server_scored',false)
 INTO legacy;
 -- Rolling 30 days by server completion time, not local calendar streaks.
 -- Include all visible completions since the cutoff, including within this statement.
 SELECT jsonb_build_object('completed_attempts',count(*),'active_utc_days',count(DISTINCT (completed_at AT TIME ZONE 'UTC')::date),
 'question_opportunities',coalesce(sum(question_count),0),'answered',coalesce(sum(answered),0),
 'correct',coalesce(sum(correct),0),'last_completed_at',max(completed_at))
 INTO recent FROM public.adaptive_attempts
 WHERE user_id=p_user AND completed_at IS NOT NULL AND completed_at>=statement_timestamp()-interval '30 days';
 -- Last ten linked completed revisions, aggregate only comparable subsets.
 -- Unlinked notebook/priority practice is not attributed an invented baseline.
 WITH selected AS MATERIALIZED (
  SELECT a.id FROM public.adaptive_attempts a JOIN adaptive_private.attempt_revision_links l ON l.attempt_id=a.id
  WHERE a.user_id=p_user AND a.mode='revision' AND a.completed_at IS NOT NULL
  ORDER BY a.completed_at DESC,a.id DESC LIMIT 10
 ), compared AS MATERIALIZED (
  SELECT public.adaptive_revision_improvement(p_user,id) v FROM selected
 ), valid AS (SELECT v FROM compared WHERE v->>'comparable'='true')
 SELECT jsonb_build_object('linked_attempts_considered',(SELECT count(*) FROM selected),
 'comparable_attempts',count(*),'matched_opportunities',coalesce(sum((v->>'matched_questions')::bigint),0),
 'corrected_wrong',coalesce(sum((v->>'corrected_wrong')::bigint),0),
 'corrected_unanswered',coalesce(sum((v->>'corrected_previous_skips')::bigint),0),
 'selected_subset_accuracy_pct',CASE WHEN sum((v->>'matched_questions')::bigint)>0 THEN
 round(100.0*sum((v->>'after_correct')::bigint)/sum((v->>'matched_questions')::bigint),2) END)
 INTO comparisons FROM valid;
 RETURN jsonb_build_object('schema_version',1,'mode_totals',public.adaptive_learning_totals(p_user),
 'historical_unique',activity,'notebook',mistakes,'legacy_claims',legacy,'recent_30d',recent,'recent_linked_revision',comparisons);
END $$;
REVOKE ALL ON FUNCTION public.adaptive_student_overview(uuid) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.adaptive_student_overview(uuid) TO service_role;
COMMIT;
-- P8 detailed analytics: one owner's completed attempts, one mode at a time.
-- Historical metadata only. No current coverage denominator, question content or rank writes.
BEGIN;
CREATE FUNCTION public.adaptive_student_detail(p_user uuid,p_mode text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE groups jsonb; trend jsonb; timing jsonb; comparisons jsonb; today_utc date:=(statement_timestamp() AT TIME ZONE 'UTC')::date;
BEGIN
 IF p_user IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_mode IS NULL OR p_mode NOT IN ('exam','revision','daily') THEN RAISE EXCEPTION 'invalid mode' USING ERRCODE='22023'; END IF;
 -- Use exact saved keys and canonical taxonomy from each immutable version.
 -- Latest answered stable ID within each dimension, not repeat-inflated strength.
 -- Historical tags can change; a stable question may appear in multiple historical groups.
 WITH events AS MATERIALIZED (
  SELECT a.id aid,a.completed_at,q.stable_id,q.correct_slot,
    substring(a.answers,r.ord::integer,1)::integer picked,
    adaptive_private.notebook_taxonomy(q.body) tax
  FROM public.adaptive_attempts a JOIN adaptive_private.bank_versions b ON b.id=a.bank_version_id
  CROSS JOIN LATERAL unnest(b.question_refs) WITH ORDINALITY r(qid,ord)
  JOIN adaptive_private.question_versions q ON q.id=r.qid
  WHERE a.user_id=p_user AND a.completed_at IS NOT NULL AND a.mode=p_mode
 ), expanded AS MATERIALIZED (
  SELECT e.*,d.dimension,d.group_id FROM events e CROSS JOIN LATERAL
  (VALUES ('topic',e.tax->>'topic_id'),('writer',e.tax->>'writer_id'),('period',e.tax->>'period_id')) d(dimension,group_id)
 ), activity AS (
  SELECT dimension,group_id,count(*) opportunities,count(*) FILTER(WHERE picked<>0) answered,
    count(*) FILTER(WHERE picked=correct_slot) correct,count(*) FILTER(WHERE picked=0) unanswered
  FROM expanded GROUP BY dimension,group_id
 ), latest AS (
  SELECT DISTINCT ON (dimension,group_id,stable_id) dimension,group_id,stable_id,picked,correct_slot
  FROM expanded WHERE picked<>0 ORDER BY dimension,group_id,stable_id,completed_at DESC,aid DESC
 ), unique_counts AS (
  SELECT dimension,group_id,count(*) unique_answered,count(*) FILTER(WHERE picked=correct_slot) latest_correct
  FROM latest GROUP BY dimension,group_id
 ), stats AS (
  SELECT a.*,coalesce(u.unique_answered,0) unique_answered,coalesce(u.latest_correct,0) latest_correct,
    CASE WHEN u.unique_answered>0 THEN round(100.0*u.latest_correct/u.unique_answered,2) END latest_accuracy_pct,
    CASE WHEN a.group_id IS NULL THEN 'untagged' WHEN coalesce(u.unique_answered,0)<3 THEN 'insufficient'
      WHEN 10*u.latest_correct>=7*u.unique_answered THEN 'strength' ELSE 'needs_practice' END assessment
  FROM activity a LEFT JOIN unique_counts u ON a.dimension=u.dimension AND a.group_id IS NOT DISTINCT FROM u.group_id
 ), numbered AS (
  SELECT s.*,row_number() OVER(PARTITION BY dimension ORDER BY
    CASE assessment WHEN 'needs_practice' THEN 0 WHEN 'strength' THEN 1 WHEN 'insufficient' THEN 2 ELSE 3 END,
    unique_answered DESC,group_id NULLS LAST) rn FROM stats s WHERE group_id IS NOT NULL
 )
 SELECT jsonb_object_agg(d.dimension,jsonb_build_object(
  'groups',coalesce((SELECT jsonb_agg(to_jsonb(n)-'dimension'-'rn' ORDER BY rn) FROM numbered n WHERE n.dimension=d.dimension AND rn<=20),'[]'::jsonb),
  'group_count',(SELECT count(*) FROM numbered n WHERE n.dimension=d.dimension),
  'untagged',(SELECT to_jsonb(s)-'dimension' FROM stats s WHERE s.dimension=d.dimension AND s.group_id IS NULL)))
 INTO groups FROM (VALUES ('topic'),('writer'),('period')) d(dimension);
 -- 28 UTC calendar days including today; zero activity is not zero accuracy.
 WITH days AS (SELECT today_utc-i AS day_key FROM generate_series(0,27) i),
 agg AS (
 SELECT (completed_at AT TIME ZONE 'UTC')::date AS day_key,count(*) completed_attempts,
 sum(question_count) opportunities,sum(answered) answered,sum(correct) correct
 FROM public.adaptive_attempts WHERE user_id=p_user AND mode=p_mode AND completed_at IS NOT NULL
 AND completed_at>=(today_utc-27)::timestamp AT TIME ZONE 'UTC'
 AND completed_at<(today_utc+1)::timestamp AT TIME ZONE 'UTC' GROUP BY 1
 )
 SELECT jsonb_agg(jsonb_build_object('day',d.day_key,'completed_attempts',coalesce(a.completed_attempts,0),
 'opportunities',coalesce(a.opportunities,0),'answered',coalesce(a.answered,0),'correct',coalesce(a.correct,0),
 'accuracy_pct',CASE WHEN a.opportunities>0 THEN round(100.0*a.correct/a.opportunities,2) END) ORDER BY d.day_key)
 INTO trend FROM days d LEFT JOIN agg a USING(day_key);
 -- Four-byte unsigned big-endian milliseconds; ffffffff is unknown, not zero.
 -- Only answered slots, client-reported, not a verified measure of attention.
 WITH slots AS (
 SELECT get_byte(a.timing,4*(i-1))::bigint*16777216+get_byte(a.timing,4*(i-1)+1)::bigint*65536
 +get_byte(a.timing,4*(i-1)+2)::bigint*256+get_byte(a.timing,4*(i-1)+3)::bigint ms
 FROM public.adaptive_attempts a CROSS JOIN LATERAL generate_series(1,a.question_count) i
 WHERE a.user_id=p_user AND a.mode=p_mode AND a.completed_at IS NOT NULL AND substring(a.answers,i,1)<>'0'
 )
 SELECT jsonb_build_object('answered_slots',count(*),'recorded_slots',count(*) FILTER(WHERE ms<>4294967295),
 'unknown_slots',count(*) FILTER(WHERE ms=4294967295),
 'mean_ms',round(avg(ms) FILTER(WHERE ms<>4294967295),2),
 'client_reported',true) INTO timing FROM slots;
 -- Last ten consecutive completed exam pairs for identical immutable STANDARD banks.
 -- No comparison of different revisions, custom selections or different scoring rules.
 IF p_mode='exam' THEN
 WITH ranked AS (
  SELECT a.id,a.bank_version_id,a.completed_at,a.question_count,a.correct,
   lag(a.completed_at) OVER w previous_at,lag(a.correct) OVER w previous_correct
  FROM public.adaptive_attempts a JOIN adaptive_private.bank_versions b ON b.id=a.bank_version_id
  WHERE a.user_id=p_user AND a.mode='exam' AND a.completed_at IS NOT NULL AND b.kind='standard'
  WINDOW w AS (PARTITION BY a.bank_version_id ORDER BY a.completed_at,a.id)
 ), pairs AS (
  SELECT completed_at,previous_at,question_count,previous_correct,correct,
   round(100.0*(correct-previous_correct)/question_count,2) gain_pp
  FROM ranked WHERE previous_at IS NOT NULL ORDER BY completed_at DESC,id DESC LIMIT 10
 )
 SELECT coalesce(jsonb_agg(to_jsonb(p) ORDER BY completed_at DESC),'[]'::jsonb) INTO comparisons FROM pairs p;
 ELSE comparisons:='[]'::jsonb; END IF;
 RETURN jsonb_build_object('schema_version',1,'mode',p_mode,'min_unique_answers',3,'strength_threshold_pct',70,
  'taxonomy',groups,'trend_utc_28d',trend,'timing',timing,'same_bank_exam_pairs',comparisons,
  'coverage_available',false,'coverage_reason','current_accessible_pool_not_verified');
END $$;
REVOKE ALL ON FUNCTION public.adaptive_student_detail(uuid,text) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.adaptive_student_detail(uuid,text) TO service_role;
COMMIT;
-- Phase 8 read-only admin aggregates, existing membership only.
-- No browser RPC privilege, new table, profile/email read or individual question exposure.
BEGIN;
GRANT SELECT(user_id) ON public.paper_admins TO service_role;
-- Phase 6 grants id, parent_id and kind; the aggregate also returns the public topic label.
GRANT SELECT(name) ON public.topics TO service_role;
CREATE FUNCTION public.adaptive_admin_overview(p_user uuid,p_mode text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE activity jsonb; totals jsonb; difficulty jsonb; revision jsonb; repeats bigint; cutoff timestamptz:=statement_timestamp()-interval '30 days';
BEGIN
 IF p_user IS NULL OR NOT EXISTS(SELECT 1 FROM public.paper_admins WHERE user_id=p_user) THEN RAISE EXCEPTION 'not allowed' USING ERRCODE='42501'; END IF;
 IF p_mode IS NULL OR p_mode NOT IN ('exam','revision','daily') THEN RAISE EXCEPTION 'invalid mode' USING ERRCODE='22023'; END IF;
 SELECT jsonb_build_object('tracked_learners',count(DISTINCT user_id),
 'active_7d',count(DISTINCT user_id) FILTER(WHERE completed_at>=statement_timestamp()-interval '7 days'),
 'active_30d',count(DISTINCT user_id) FILTER(WHERE completed_at>=cutoff))
 INTO activity FROM public.adaptive_attempts WHERE completed_at IS NOT NULL;
 SELECT jsonb_object_agg(m.mode,jsonb_build_object('completed_attempts',coalesce(t.runs,0),'question_opportunities',coalesce(t.questions,0),
 'answered',coalesce(t.answered,0),'correct',coalesce(t.correct,0),'wrong',coalesce(t.answered-t.correct,0),
 'unanswered',coalesce(t.questions-t.answered,0),'accuracy_pct',CASE WHEN t.questions>0 THEN round(100.0*t.correct/t.questions,2) END))
 INTO totals FROM (VALUES ('exam'),('revision'),('daily')) m(mode)
 LEFT JOIN (SELECT mode,count(*) runs,sum(question_count) questions,sum(answered) answered,sum(correct) correct
 FROM public.adaptive_attempts WHERE completed_at>=cutoff GROUP BY mode) t USING(mode);
 -- A learner contributes once per immutable question version per topic.
 -- Never combine different keys as though they were the same item.
 WITH events AS MATERIALIZED (
 SELECT a.user_id,a.id aid,a.completed_at,q.id qid,q.stable_id,q.correct_slot,
 substring(a.answers,r.ord::integer,1)::integer picked,
 adaptive_private.notebook_taxonomy(q.body)->>'topic_id' topic
 FROM public.adaptive_attempts a JOIN adaptive_private.bank_versions b ON b.id=a.bank_version_id
 CROSS JOIN LATERAL unnest(b.question_refs) WITH ORDINALITY r(qid,ord)
 JOIN adaptive_private.question_versions q ON q.id=r.qid
 WHERE a.completed_at>=cutoff AND a.mode=p_mode AND substring(a.answers,r.ord::integer,1)<>'0'
 ), latest AS (
 SELECT DISTINCT ON (user_id,qid,topic) user_id,qid,topic,picked,correct_slot
 FROM events WHERE topic IS NOT NULL ORDER BY user_id,qid,topic,completed_at DESC,aid DESC
 ), grouped AS (
 SELECT topic,count(DISTINCT user_id) learners,count(*) samples,count(*) FILTER(WHERE picked=correct_slot) correct
 FROM latest GROUP BY topic HAVING count(DISTINCT user_id)>=3 AND count(*)>=10
 ), eligible AS (
 SELECT g.topic group_id,t.name,g.learners,g.samples,g.correct,round(100.0*g.correct/g.samples,2) accuracy_pct
 FROM grouped g JOIN public.topics t ON t.id=g.topic
 ), top_groups AS (SELECT * FROM eligible ORDER BY accuracy_pct,samples DESC,group_id LIMIT 20)
 SELECT jsonb_build_object('groups',coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY accuracy_pct,samples DESC,group_id) FROM top_groups x),'[]'::jsonb),
 'eligible_group_count',(SELECT count(*) FROM eligible),
 'repeated_wrong_pairs',(SELECT count(*) FROM (SELECT user_id,stable_id FROM events WHERE picked<>correct_slot GROUP BY user_id,stable_id HAVING count(*)>=2) r))
 INTO difficulty;
 -- Recent linked revisions only, bounded comparison work; not a causal impact measure.
 WITH selected AS MATERIALIZED (
 SELECT a.id,a.user_id FROM public.adaptive_attempts a JOIN adaptive_private.attempt_revision_links l ON l.attempt_id=a.id
 WHERE a.mode='revision' AND a.completed_at>=cutoff ORDER BY a.completed_at DESC,a.id DESC LIMIT 100
 ), compared AS MATERIALIZED (
 SELECT public.adaptive_revision_improvement(user_id,id) v FROM selected
 ), valid AS (SELECT v FROM compared WHERE v->>'comparable'='true')
 SELECT jsonb_build_object('linked_considered',(SELECT count(*) FROM selected),'comparable_attempts',count(*),
 'matched_opportunities',coalesce(sum((v->>'matched_questions')::bigint),0),
 'corrected_wrong',coalesce(sum((v->>'corrected_wrong')::bigint),0),
 'corrected_unanswered',coalesce(sum((v->>'corrected_previous_skips')::bigint),0),
 'selected_subset_accuracy_pct',CASE WHEN sum((v->>'matched_questions')::bigint)>0 THEN round(100.0*sum((v->>'after_correct')::bigint)/sum((v->>'matched_questions')::bigint),2) END)
 INTO revision FROM valid;
 RETURN jsonb_build_object('schema_version',1,'window_days',30,'mode',p_mode,'activity',activity,'mode_totals',totals,
 'difficulty',difficulty,'min_learners',3,'min_samples',10,'linked_limit',100,'revision',revision);
END $$;
REVOKE ALL ON FUNCTION public.adaptive_admin_overview(uuid,text) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.adaptive_admin_overview(uuid,text) TO service_role;
COMMIT;
