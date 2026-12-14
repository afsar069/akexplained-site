-- Run after phase4.test.sql, on disposable postgres only.
\set ON_ERROR_STOP on
\ir phase4-batch.sql
DO $$
DECLARE u uuid:='00000000-0000-0000-0000-000000000001'; v uuid:='00000000-0000-0000-0000-000000000002';
 p jsonb; b jsonb; c uuid; before_a bigint; before_r bigint; before_l bigint;
BEGIN
 SELECT count(*) INTO before_a FROM adaptive_private.legacy_answer_evidence;
 SELECT count(*) INTO before_r FROM adaptive_private.legacy_run_evidence;
 SELECT count(*) INTO before_l FROM adaptive_private.legacy_result_evidence;
 p:=adaptive_private.legacy_reconcile(u);
 IF p->'answers'->>'source'<>'5' OR p->'answers'->>'missing'<>'0' OR p->'results'->>'preserved_only'<>'1' THEN RAISE EXCEPTION 'initial preview mismatch: %',p; END IF;
 INSERT INTO public.attempts VALUES(7,u,'new-synthetic',NULL,false,'cbt',now(),NULL),(8,v,'q2',NULL,true,'cbt',now(),NULL);
 UPDATE public.attempts SET is_correct=true WHERE id=1;
 p:=adaptive_private.legacy_reconcile(u);
 IF p->'answers'->>'missing'<>'1' OR p->'answers'->>'conflicts'<>'1' THEN RAISE EXCEPTION 'dry run conflict mismatch: %',p; END IF;
 b:=adaptive_private.legacy_batch(NULL,1);
 IF b->>'dry_run'<>'true' OR jsonb_array_length(b->'accounts')<>1 OR b->'accounts'->0->>'status'<>'preview' OR b->'accounts'->0->>'user_id'<>u::text THEN RAISE EXCEPTION 'first preview page mismatch'; END IF;
 c:=(b->>'next_cursor')::uuid;
 b:=adaptive_private.legacy_batch(c,1,true);
 IF jsonb_array_length(b->'accounts')<>1 OR b->'accounts'->0->>'user_id'<>v::text THEN RAISE EXCEPTION 'second preview page mismatch'; END IF;
 b:=adaptive_private.legacy_batch((b->>'next_cursor')::uuid,1,true);
 IF jsonb_array_length(b->'accounts')<>0 OR b->>'next_cursor' IS NOT NULL THEN RAISE EXCEPTION 'end page mismatch'; END IF;
 IF (SELECT count(*) FROM adaptive_private.legacy_answer_evidence)<>before_a OR (SELECT count(*) FROM adaptive_private.legacy_run_evidence)<>before_r OR (SELECT count(*) FROM adaptive_private.legacy_result_evidence)<>before_l THEN RAISE EXCEPTION 'dry run wrote evidence'; END IF;
 b:=adaptive_private.legacy_batch(NULL,50,false);
 IF b->'accounts'->0->>'status'<>'conflict' OR b->'accounts'->1->>'status'<>'applied' THEN RAISE EXCEPTION 'batch conflict isolation failed: %',b; END IF;
 IF EXISTS(SELECT 1 FROM adaptive_private.legacy_answer_evidence WHERE legacy_id=7) OR NOT EXISTS(SELECT 1 FROM adaptive_private.legacy_answer_evidence WHERE legacy_id=8 AND user_id=v) THEN RAISE EXCEPTION 'batch did not isolate account conflict'; END IF;
 UPDATE public.attempts SET is_correct=false WHERE id=1;
 b:=adaptive_private.legacy_batch(NULL,50,false);
 IF b->'accounts'->0->'added'->>'answers_added'<>'1' OR b->'accounts'->1->'added'->>'answers_added'<>'0' THEN RAISE EXCEPTION 'retry not idempotent: %',b; END IF;
 b:=adaptive_private.legacy_batch(NULL,50,false);
 IF b->'accounts'->0->'added'->>'answers_added'<>'0' OR b->'accounts'->1->'added'->>'answers_added'<>'0' THEN RAISE EXCEPTION 'duplicate evidence'; END IF;
 DELETE FROM public.attempts WHERE id=7;
 p:=adaptive_private.legacy_reconcile(u);
 IF p->'answers'->>'preserved_only'<>'1' OR NOT EXISTS(SELECT 1 FROM adaptive_private.legacy_answer_evidence WHERE legacy_id=7) THEN RAISE EXCEPTION 'deleted source evidence lost'; END IF;
 -- Existing evidence must never transfer ownership when legacy source IDs are reused.
 UPDATE public.attempts SET user_id=v WHERE id=1;
 BEGIN PERFORM adaptive_private.backfill_legacy(v); RAISE EXCEPTION 'cross-account source conflict accepted'; EXCEPTION WHEN SQLSTATE 'PT409' THEN NULL; END;
 IF (SELECT user_id FROM adaptive_private.legacy_answer_evidence WHERE legacy_id=1)<>u THEN RAISE EXCEPTION 'ownership rewritten'; END IF;
 UPDATE public.attempts SET user_id=u WHERE id=1;
 BEGIN PERFORM adaptive_private.legacy_batch(NULL,51,true); RAISE EXCEPTION 'invalid limit accepted'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 BEGIN PERFORM adaptive_private.legacy_batch(NULL,1,NULL); RAISE EXCEPTION 'null dry run accepted'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
END $$;
SET ROLE service_role;
DO $$ BEGIN
 BEGIN PERFORM adaptive_private.legacy_batch(NULL,1,false); RAISE EXCEPTION 'service role maintenance allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM adaptive_private.legacy_reconcile(gen_random_uuid()); RAISE EXCEPTION 'service role preview allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SET ROLE authenticated;
DO $$ BEGIN
 BEGIN PERFORM adaptive_private.legacy_batch(NULL,1,true); RAISE EXCEPTION 'student maintenance allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SELECT 'PHASE4_BOUNDED_BATCH_OK' AS result;
