-- Hosted isolated staging only. Caller verifies exact staging ref and disabled endpoint. All changes rolled back.
BEGIN;
DO $$
DECLARE u uuid; v uuid; bid bigint; daily_bid bigint; a public.adaptive_attempts; done public.adaptive_attempts;
 baseline jsonb; frozen jsonb; p jsonb; prev jsonb; oldboard jsonb;
 b jsonb:='{"setId":"p11-hosted-rank-synthetic","level":"medium","rev":1,"questions":[{"id":"p11-hosted-rank-shared","question":"Synthetic shared ID","options":["A","B","C","D"],"correct_option_id":0},{"id":"p11-hosted-rank-new","question":"Synthetic new ID","options":["A","B","C","D"],"correct_option_id":1}]}';
 d jsonb:='{"setId":"p11-hosted-rank-daily","level":"easy","rev":1,"questions":[{"id":"p11-hosted-rank-daily-q","question":"Synthetic daily ID","options":["A","B","C","D"],"correct_option_id":0}]}';
BEGIN
 SELECT id INTO STRICT u FROM auth.users WHERE email='synthetic-p11-learner@example.test';
 SELECT id INTO STRICT v FROM auth.users WHERE email='synthetic-p11-other@example.test';
 PERFORM set_config('p10.rank_test_user',u::text,true);
 PERFORM set_config('request.jwt.claim.sub',u::text,true);
 INSERT INTO public.profiles(id,display_name,avatar_id,photo_path) VALUES(u,'Synthetic Ranked Learner','a3','synthetic/rank.webp')
 ON CONFLICT(id) DO UPDATE SET display_name=excluded.display_name,avatar_id=excluded.avatar_id,photo_path=excluded.photo_path;
 UPDATE auth.users SET raw_user_meta_data=jsonb_build_object('full_name','Synthetic Fallback','private_sentinel','must-not-leak') WHERE id=v;
 -- Abort rather than delete any pre-existing data.
 IF u=v OR EXISTS(SELECT 1 FROM auth.users WHERE id NOT IN (u,v)) OR EXISTS(SELECT 1 FROM public.attempts) OR EXISTS(SELECT 1 FROM adaptive_private.legacy_answer_evidence) OR EXISTS(SELECT 1 FROM adaptive_private.ranking_cutover) OR EXISTS(SELECT 1 FROM public.passes WHERE ends_at>now()) OR (SELECT count(*) FROM public.adaptive_attempts)<>7 THEN RAISE EXCEPTION 'unexpected staging state'; END IF;
 INSERT INTO public.attempts(id,user_id,question_id,is_correct,source,answered_at) VALUES
 (-200010,u,'p11-hosted-rank-shared',true,'cbt',now()-interval '2 days'),
 (-200009,u,'p11-hosted-rank-shared',false,'cbt',now()-interval '2 days'),
 (-200008,u,'p11-hosted-rank-old',true,'daily',now()-interval '1 day'),
 (-200007,v,'p11-hosted-rank-shared',true,'cbt',now()-interval '1 day');
 BEGIN PERFORM public.adaptive_ranking_preview(u); RAISE EXCEPTION 'unfrozen preview accepted';
 EXCEPTION WHEN SQLSTATE 'PT409' THEN NULL; END;
 BEGIN PERFORM adaptive_private.freeze_ranking_baseline(); RAISE EXCEPTION 'incomplete baseline accepted';
 EXCEPTION WHEN SQLSTATE 'PT409' THEN NULL; END;
 PERFORM adaptive_private.backfill_legacy(u);
 PERFORM adaptive_private.backfill_legacy(v);
 -- Preserved-only evidence must never appear on baseline if removed from live source.
 INSERT INTO adaptive_private.legacy_answer_evidence(legacy_id,user_id,question_id,is_correct,source,answered_at)
 VALUES(-200006,u,'p11-hosted-preserved-only',true,'cbt',now());
 oldboard:=public.leaderboard();
 frozen:=adaptive_private.freeze_ranking_baseline();
 IF frozen->>'legacy_rows'<>'4' OR adaptive_private.freeze_ranking_baseline()<>frozen THEN RAISE EXCEPTION 'freeze not idempotent'; END IF;
 baseline:=public.adaptive_ranking_preview(u);
 IF baseline->'you' IS DISTINCT FROM oldboard->'you' OR baseline->'total_ranked' IS DISTINCT FROM oldboard->'total_ranked'
 OR baseline->'board' IS DISTINCT FROM oldboard->'board' OR baseline->'min_questions' IS DISTINCT FROM oldboard->'min_questions'
 OR baseline->'legacy_baseline' <> '{"questions":2,"score":1,"server_scored":false}'::jsonb
 OR baseline->'certified_exam' <> '{"questions":0,"score":0,"server_scored":true}'::jsonb THEN RAISE EXCEPTION 'legacy rank parity'; END IF;
 bid:=public.adaptive_publish_free_bank(b,'standard',600,1000,250);
 a:=public.adaptive_start(u,gen_random_uuid(),bid,'exam');
 done:=public.adaptive_submit(u,a.id,0,'10',decode('00000001ffffffff','hex'),B'00',B'10');
 IF done.correct<>1 THEN RAISE EXCEPTION 'server score mismatch'; END IF;
 p:=public.adaptive_ranking_preview(u);
 IF p->'you'->>'questions'<>'2' OR p->'you'->>'score'<>'2' OR p->>'overlap'<>'1'
 OR p->'certified_exam'->>'score'<>'1' OR p->>'certified_unique'<>'1' THEN RAISE EXCEPTION 'overlap credited twice or lost'; END IF;
 PERFORM public.adaptive_submit(u,a.id,0,'10',decode('00000001ffffffff','hex'),B'00',B'10');
 IF public.adaptive_ranking_preview(u)<>p THEN RAISE EXCEPTION 'duplicate submission changed rank'; END IF;
 a:=public.adaptive_start(u,gen_random_uuid(),bid,'revision');
 PERFORM public.adaptive_submit(u,a.id,0,'22',decode('0000000100000001','hex'),B'00',B'11');
 IF public.adaptive_ranking_preview(u)<>p THEN RAISE EXCEPTION 'revision changed rank'; END IF;
 a:=public.adaptive_start(u,gen_random_uuid(),bid,'exam');
 PERFORM public.adaptive_submit(u,a.id,0,'22',decode('0000000100000001','hex'),B'00',B'11');
 p:=public.adaptive_ranking_preview(u);
 IF p->'you'->>'questions'<>'3' OR p->'you'->>'score'<>'2' OR p->'certified_exam'->>'questions'<>'2' OR p->'certified_exam'->>'score'<>'1'
 OR p->>'overlap'<>'1' THEN RAISE EXCEPTION 'latest certified rank semantics mismatch'; END IF;
 daily_bid:=public.adaptive_publish_free_bank(d,'daily',600,1000,0);
 a:=public.adaptive_start(u,gen_random_uuid(),daily_bid,'daily');
 PERFORM public.adaptive_submit(u,a.id,0,'1',decode('00000001','hex'),B'0',B'1');
 prev:=public.adaptive_ranking_preview(u);
 IF prev->'you'->>'questions'<>'4' OR prev->'you'->>'score'<>'3'
 OR prev->'certified_exam' IS DISTINCT FROM p->'certified_exam' THEN RAISE EXCEPTION 'daily polluted exam metric'; END IF;
 -- A legacy writer (or subsequent maintenance backfill) cannot award credit after freeze.
 INSERT INTO public.attempts(id,user_id,question_id,is_correct,source,answered_at) VALUES
 (-200005,u,'p11-hosted-forged-new',true,'cbt',now()+interval '100 days'),
 (-200004,u,'p11-hosted-rank-shared',true,'cbt',now()+interval '100 days');
 PERFORM adaptive_private.backfill_legacy(u);
 IF public.adaptive_ranking_preview(u)<>prev OR adaptive_private.freeze_ranking_baseline()<>frozen
 OR EXISTS(SELECT 1 FROM adaptive_private.legacy_answer_evidence WHERE legacy_id IN (-200005,-200004,-200006) AND ranking_baseline)
 THEN RAISE EXCEPTION 'post-freeze legacy evidence changed ranking'; END IF;
 IF public.adaptive_ranking_preview(v)->'you'->>'questions'<>'1' OR public.adaptive_ranking_preview(v)->'you'->>'score'<>'1'
 THEN RAISE EXCEPTION 'cross-owner ranking changed'; END IF;
 IF (SELECT count(*) FROM adaptive_private.legacy_answer_evidence WHERE ranking_baseline)<>4 THEN RAISE EXCEPTION 'baseline count changed'; END IF;
END $$;
DO $$ BEGIN
 IF has_column_privilege('service_role','auth.users','raw_user_meta_data','SELECT') OR
 has_table_privilege('authenticated','adaptive_private.ranking_display_identity','SELECT') OR
 has_table_privilege('anon','adaptive_private.ranking_display_identity','SELECT') THEN RAISE EXCEPTION 'excess ranking identity permissions'; END IF;
END $$;
SET LOCAL ROLE service_role;
DO $$ BEGIN
 IF public.adaptive_ranking_preview(current_setting('p10.rank_test_user')::uuid)->'you'->>'questions'<>'4' THEN RAISE EXCEPTION 'service preview failed'; END IF;
 BEGIN PERFORM adaptive_private.freeze_ranking_baseline(); RAISE EXCEPTION 'service freeze exposed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
DO $$ BEGIN
 BEGIN PERFORM public.adaptive_ranking_preview(current_setting('p10.rank_test_user')::uuid); RAISE EXCEPTION 'student preview RPC exposed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM adaptive_private.freeze_ranking_baseline(); RAISE EXCEPTION 'student freeze exposed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SET LOCAL ROLE anon;
DO $$ BEGIN
 BEGIN PERFORM public.adaptive_ranking_preview(current_setting('p10.rank_test_user')::uuid); RAISE EXCEPTION 'anon preview exposed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
ROLLBACK;
SELECT 'PHASE11_HOSTED_RANKING_TRANSITION_SQL_OK' AS result;
