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
