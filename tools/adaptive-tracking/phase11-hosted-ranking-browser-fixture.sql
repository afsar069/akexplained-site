-- Hosted synthetic staging only. Caller verifies exact staging ref and disabled endpoint.
BEGIN;
DO $$
DECLARE u uuid; v uuid; oldboard jsonb; baseline jsonb; frozen jsonb;
BEGIN
 SELECT id INTO STRICT u FROM auth.users WHERE email='synthetic-p11-learner@example.test' AND last_sign_in_at IS NOT NULL AND deleted_at IS NULL;
 SELECT id INTO STRICT v FROM auth.users WHERE email='synthetic-p11-other@example.test' AND last_sign_in_at IS NOT NULL AND deleted_at IS NULL;
 IF u=v OR EXISTS(SELECT 1 FROM auth.users WHERE id NOT IN (u,v)) OR EXISTS(SELECT 1 FROM public.attempts) OR EXISTS(SELECT 1 FROM adaptive_private.legacy_answer_evidence) OR EXISTS(SELECT 1 FROM adaptive_private.ranking_cutover) OR EXISTS(SELECT 1 FROM public.passes WHERE ends_at>now()) OR (SELECT count(*) FROM public.adaptive_attempts)<>7 THEN RAISE EXCEPTION 'unexpected staging fixture state'; END IF;
 INSERT INTO public.attempts(id,user_id,question_id,is_correct,source,answered_at) VALUES
 (-311001,u,'p11-hosted-smoke-q1',false,'cbt',now()-interval '2 days'),
 (-311002,u,'p11-browser-ranking-legacy-only',true,'daily',now()-interval '1 day'),
 (-311003,v,'p11-browser-ranking-peer',true,'cbt',now()-interval '1 day');
 PERFORM adaptive_private.backfill_legacy(u);
 PERFORM adaptive_private.backfill_legacy(v);
 PERFORM set_config('request.jwt.claim.sub',u::text,true);
 oldboard:=public.leaderboard();
 frozen:=adaptive_private.freeze_ranking_baseline();
 baseline:=public.adaptive_ranking_preview(u);
 IF frozen->>'legacy_rows'<>'3' OR baseline->'you' IS DISTINCT FROM oldboard->'you' OR baseline->'board' IS DISTINCT FROM oldboard->'board' OR baseline->'total_ranked' IS DISTINCT FROM oldboard->'total_ranked' OR baseline->'min_questions' IS DISTINCT FROM oldboard->'min_questions' OR baseline->'you'->>'score'<>'1' OR baseline->'you'->>'questions'<>'2' OR baseline->>'certified_unique'<>'0' OR baseline->>'overlap'<>'0' THEN RAISE EXCEPTION 'baseline parity failed'; END IF;
END $$;
COMMIT;
SELECT 'PHASE11_RANKING_BROWSER_FIXTURE_READY' AS result;
