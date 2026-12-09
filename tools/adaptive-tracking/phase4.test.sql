\set ON_ERROR_STOP on
-- Runs after phase3.test.sql in a disposable Postgres service. Synthetic data only.
CREATE TABLE public.attempts(id bigint PRIMARY KEY,user_id uuid NOT NULL,question_id text,topic_id text,is_correct boolean,source text,answered_at timestamptz,period_id text);
CREATE TABLE public.quiz_runs(id bigint PRIMARY KEY,user_id uuid NOT NULL,source text,bank_id text,level text,total_questions integer,answered integer,correct integer,completed_at timestamptz);
CREATE TABLE public.latest_cbt_results(user_id uuid PRIMARY KEY,set_id text,test_url text,review_url text,ended_at bigint,state jsonb);
ALTER TABLE public.attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.latest_cbt_results ENABLE ROW LEVEL SECURITY;
\ir phase4-backfill.sql
INSERT INTO public.attempts VALUES
(1,'00000000-0000-0000-0000-000000000001','q1','topic',false,'cbt','2026-01-01T00:00:00Z','period'),
(2,'00000000-0000-0000-0000-000000000001','q2',NULL,true,'cbt','2026-01-01T00:01:00Z',NULL),
(3,'00000000-0000-0000-0000-000000000001','removed-q',NULL,false,'daily','2026-01-01T00:02:00Z',NULL),
(4,'00000000-0000-0000-0000-000000000001','q3',NULL,NULL,'cbt',NULL,NULL),
(5,'00000000-0000-0000-0000-000000000002','q1',NULL,false,'cbt','2026-01-01T00:00:00Z',NULL);
INSERT INTO public.quiz_runs VALUES
(1,'00000000-0000-0000-0000-000000000001','cbt','free-set','medium',5,3,1,'2026-01-01T00:03:00Z'),
(2,'00000000-0000-0000-0000-000000000002','cbt','free-set','medium',5,1,0,'2026-01-01T00:03:00Z');
INSERT INTO public.latest_cbt_results VALUES
('00000000-0000-0000-0000-000000000001','free-set','/quizzes/mcq/free/','/quizzes/mcq/free/',1000,'{"done":true,"rev":1,"count":2,"questionIds":["q1","q2"],"pick":[1,0],"spent":[100,200]}'),
('00000000-0000-0000-0000-000000000002','paid-set','/quizzes/mcq/paid/','/quizzes/mcq/paid/',1001,'{"done":true,"rev":1}');
DO $$
DECLARE u uuid:='00000000-0000-0000-0000-000000000001'; v uuid:='00000000-0000-0000-0000-000000000002'; before_count bigint; result jsonb;
BEGIN
 SELECT count(*) INTO before_count FROM public.adaptive_attempts;
 result:=adaptive_private.backfill_legacy(u);
 IF result<> '{"answers_added":4,"runs_added":1,"results_added":1}'::jsonb THEN RAISE EXCEPTION 'initial recovery count mismatch: %',result; END IF;
 IF adaptive_private.backfill_legacy(u)<>'{"answers_added":0,"runs_added":0,"results_added":0}'::jsonb THEN RAISE EXCEPTION 'replay duplicated evidence'; END IF;
 IF EXISTS(SELECT 1 FROM adaptive_private.legacy_answer_evidence WHERE user_id<>u) THEN RAISE EXCEPTION 'cross-account import'; END IF;
 IF (SELECT match_status FROM adaptive_private.legacy_question_matches WHERE legacy_id=1)<>'stable_id_only' OR (SELECT matched_source_set FROM adaptive_private.legacy_question_matches WHERE legacy_id=1)<>'free-set' THEN RAISE EXCEPTION 'stable identity mismatch'; END IF;
 IF (SELECT match_status FROM adaptive_private.legacy_question_matches WHERE legacy_id=3)<>'unmatched' OR (SELECT matched_source_set FROM adaptive_private.legacy_question_matches WHERE legacy_id=3) IS NOT NULL THEN RAISE EXCEPTION 'fabricated identity'; END IF;
 IF (SELECT is_correct FROM adaptive_private.legacy_answer_evidence WHERE legacy_id=4) IS NOT NULL OR (SELECT answered_at FROM adaptive_private.legacy_answer_evidence WHERE legacy_id=4) IS NOT NULL THEN RAISE EXCEPTION 'invented missing evidence'; END IF;
 IF (SELECT state FROM adaptive_private.legacy_result_evidence WHERE user_id=u AND ended_at=1000) IS DISTINCT FROM (SELECT state FROM public.latest_cbt_results WHERE user_id=u) THEN RAISE EXCEPTION 'latest raw state changed'; END IF;
 IF (SELECT total_questions FROM adaptive_private.legacy_run_evidence WHERE legacy_id=1)<>5 THEN RAISE EXCEPTION 'run summary changed'; END IF;
 IF (SELECT count(*) FROM public.adaptive_attempts)<>before_count THEN RAISE EXCEPTION 'fabricated new scored attempt'; END IF;
 IF adaptive_private.backfill_legacy(v)<>'{"answers_added":1,"runs_added":1,"results_added":1}'::jsonb THEN RAISE EXCEPTION 'second account mismatch'; END IF;
 BEGIN PERFORM adaptive_private.backfill_legacy(gen_random_uuid()); RAISE EXCEPTION 'unknown account accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
-- Legacy corrections conflict rather than overwrite, and abort the full batch.
UPDATE public.attempts SET is_correct=true WHERE id=1;
INSERT INTO public.attempts VALUES(6,'00000000-0000-0000-0000-000000000001','q2',NULL,false,'cbt',now(),NULL);
DO $$ BEGIN
 BEGIN PERFORM adaptive_private.backfill_legacy('00000000-0000-0000-0000-000000000001'); RAISE EXCEPTION 'changed evidence accepted'; EXCEPTION WHEN SQLSTATE 'PT409' THEN NULL; END;
 IF EXISTS(SELECT 1 FROM adaptive_private.legacy_answer_evidence WHERE legacy_id=6) OR (SELECT is_correct FROM adaptive_private.legacy_answer_evidence WHERE legacy_id=1) IS DISTINCT FROM false THEN RAISE EXCEPTION 'conflict mutated evidence'; END IF;
END $$;
UPDATE public.attempts SET is_correct=false WHERE id=1;
UPDATE public.latest_cbt_results SET ended_at=1002,state='{"done":true,"rev":2}' WHERE user_id='00000000-0000-0000-0000-000000000001';
DO $$ BEGIN
 IF adaptive_private.backfill_legacy('00000000-0000-0000-0000-000000000001')<>'{"answers_added":1,"runs_added":0,"results_added":1}'::jsonb THEN RAISE EXCEPTION 'incremental replay mismatch'; END IF;
 IF (SELECT count(*) FROM adaptive_private.legacy_result_evidence WHERE user_id='00000000-0000-0000-0000-000000000001')<>2 THEN RAISE EXCEPTION 'older result lost'; END IF;
END $$;
-- A reused stable ID with a different source must not be resolved as unique.
INSERT INTO adaptive_private.question_versions(stable_id,source_set,version,body,correct_slot) VALUES('q1','paid-set',99,'{"options":["A","B","C","D"]}',1);
DO $$ BEGIN
 IF (SELECT match_status FROM adaptive_private.legacy_question_matches WHERE legacy_id=1)<>'ambiguous' OR (SELECT matched_source_set FROM adaptive_private.legacy_question_matches WHERE legacy_id=1) IS NOT NULL THEN RAISE EXCEPTION 'ambiguous source guessed'; END IF;
 IF (SELECT count(*) FROM public.attempts)<>6 OR (SELECT count(*) FROM public.quiz_runs)<>2 THEN RAISE EXCEPTION 'legacy data changed'; END IF;
END $$;
SET ROLE service_role;
DO $$ BEGIN
 IF (SELECT count(*) FROM adaptive_private.legacy_answer_evidence)<>6 THEN RAISE EXCEPTION 'server read unavailable'; END IF;
 BEGIN PERFORM adaptive_private.backfill_legacy('00000000-0000-0000-0000-000000000001'); RAISE EXCEPTION 'service role can run maintenance'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN DELETE FROM adaptive_private.legacy_answer_evidence; RAISE EXCEPTION 'service role can erase backup'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SET ROLE authenticated;
DO $$ BEGIN
 BEGIN PERFORM count(*) FROM adaptive_private.legacy_answer_evidence; RAISE EXCEPTION 'student reads private evidence'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM count(*) FROM adaptive_private.legacy_question_matches; RAISE EXCEPTION 'student reads mapping'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SET ROLE anon;
DO $$ BEGIN
 BEGIN PERFORM count(*) FROM adaptive_private.legacy_result_evidence; RAISE EXCEPTION 'guest reads evidence'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SELECT 'PHASE4_LEGACY_EVIDENCE_OK' AS result;
