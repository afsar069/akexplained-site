-- Synthetic passage cases in disposable local Supabase only.
\set ON_ERROR_STOP on
DO $$
DECLARE u uuid; v uuid; body jsonb:='{"setId":"synthetic-passage","level":"easy","rev":1,"passages":[{"id":"p1","text":"Original passage","title":"Example","correct_slot":4}],"questions":[{"id":"synthetic-passage-q1","question":"Which answer?","options":["A","B","C","D"],"correct_option_id":0,"passageId":"p1"}]}'; request_id uuid:=gen_random_uuid(); old_bank bigint; new_bank bigint; a public.adaptive_attempts; result jsonb;
BEGIN
 SELECT id INTO STRICT u FROM auth.users WHERE email='synthetic-2@example.test';
 SELECT id INTO STRICT v FROM auth.users WHERE email='synthetic-1@example.test';
 old_bank:=public.adaptive_publish_free_bank(body,'standard',600,1000,0);
 a:=public.adaptive_start_selection(u,request_id,'synthetic-passage','easy','selected','[{"setId":"synthetic-passage","level":"easy"}]',1,1,5,250,ARRAY[old_bank]);
 result:=public.adaptive_resume(u,a.id,ARRAY[old_bank]);
 IF result->'questions'->0->'passage'->>'text' IS DISTINCT FROM 'Original passage' OR result->'questions'->0->'passage' ? 'correct_slot' OR result->'questions'->0 ? 'correct_option_id' THEN RAISE EXCEPTION 'passage missing or key exposed'; END IF;
 body:=jsonb_set(jsonb_set(body,'{rev}','2'),'{passages,0,text}','"Updated passage"');
 new_bank:=public.adaptive_publish_free_bank(body,'standard',600,1000,0);
 IF new_bank=old_bank THEN RAISE EXCEPTION 'passage revision not preserved'; END IF;
 IF (public.adaptive_start_selection(u,request_id,'synthetic-passage','easy','selected','[{"setId":"synthetic-passage","level":"easy"}]',1,1,5,250,ARRAY[new_bank])).id IS DISTINCT FROM a.id THEN RAISE EXCEPTION 'logical retry after revision not idempotent'; END IF;
 result:=public.adaptive_resume(u,a.id,ARRAY[new_bank]);
 IF result->'questions'->0->'passage'->>'text' IS DISTINCT FROM 'Original passage' THEN RAISE EXCEPTION 'historical passage overwritten'; END IF;
 result:=public.adaptive_checked_action(u,a.id,ARRAY[new_bank],'finish',0);
 result:=public.adaptive_checked_action(u,a.id,ARRAY[new_bank],'review');
 IF result->0->'body'->'passage'->>'text' IS DISTINCT FROM 'Original passage' THEN RAISE EXCEPTION 'historical review lost passage'; END IF;
 BEGIN PERFORM public.adaptive_resume(v,a.id,ARRAY[new_bank]); RAISE EXCEPTION 'foreign passage exposed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_publish_free_bank(jsonb_set(jsonb_set(body,'{rev}','3'),'{passages}','[]'),'standard',600,1000,0); RAISE EXCEPTION 'missing passage accepted'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 IF public.adaptive_publish_free_bank(body,'standard',600,1000,0)<>new_bank THEN RAISE EXCEPTION 'valid retry not idempotent'; END IF;
END $$;
SELECT 'PHASE5_IMMUTABLE_PASSAGE_OK' AS result;
