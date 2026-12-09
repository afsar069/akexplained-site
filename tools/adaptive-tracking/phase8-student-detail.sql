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
