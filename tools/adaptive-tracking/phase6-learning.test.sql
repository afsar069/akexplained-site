\set ON_ERROR_STOP on
-- Disposable PostgreSQL, following P6 notebook foundation.
CREATE TABLE public.topics(id text PRIMARY KEY,parent_id text REFERENCES public.topics(id),kind text NOT NULL);
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;
\ir phase6-learning.sql
BEGIN;
INSERT INTO public.topics VALUES ('p6-area',NULL,'area'),('p6-period','p6-area','period'),
 ('p6-writer','p6-period','writer'),('p6-work','p6-writer','work'),('p6-other-period','p6-area','period');
INSERT INTO auth.users(id) VALUES ('61000000-0000-0000-0000-000000000001'),('61000000-0000-0000-0000-000000000002');
SET LOCAL ROLE service_role;
DO $$
DECLARE u uuid:='61000000-0000-0000-0000-000000000001'; v uuid:='61000000-0000-0000-0000-000000000002';
 a public.adaptive_attempts; j jsonb; q1 bigint; q2 bigint; qnew bigint; bank bigint; banknew bigint; original uuid;
BEGIN
 INSERT INTO adaptive_private.source_registry VALUES('p6-synthetic','free',true);
 INSERT INTO adaptive_private.question_versions(stable_id,source_set,version,body,correct_slot)
 VALUES('p6-q1','p6-synthetic',1,'{"options":["A","B","C","D"],"topicId":"p6-work","periodId":"p6-other-period"}',1) RETURNING id INTO q1;
 INSERT INTO adaptive_private.question_versions(stable_id,source_set,version,body,correct_slot)
 VALUES('p6-q2','p6-synthetic',1,'{"options":["A","B","C","D"],"topicId":"unknown-topic"}',2) RETURNING id INTO q2;
 INSERT INTO adaptive_private.bank_versions(set_id,level,revision,question_refs,duration_seconds,correct_milli,wrong_milli,kind)
 VALUES('p6-synthetic','medium',1,ARRAY[q1,q2],60,1000,250,'standard') RETURNING id INTO bank;
 a:=public.adaptive_start(u,gen_random_uuid(),bank,'exam');
 a:=public.adaptive_submit(u,a.id,0,'21',decode('ffffffffffffffff','hex'),B'00',B'11'); original:=a.id;
 j:=public.adaptive_notebook_view(u,NULL,'active',NULL,50,'p6-work','p6-other-period','p6-writer',false);
 IF jsonb_array_length(j->'items')<>1 OR j->'items'->0->>'stable_id'<>'p6-q1' THEN RAISE EXCEPTION 'canonical topic/writer/explicit period mismatch: %',j; END IF;
 j:=public.adaptive_notebook_view(u,NULL,'active',NULL,50,NULL,NULL,NULL,true);
 IF jsonb_array_length(j->'items')<>1 OR j->'items'->0->>'stable_id'<>'p6-q2' THEN RAISE EXCEPTION 'unknown topic not untagged'; END IF;
 IF jsonb_array_length(public.adaptive_notebook_view(v,NULL,'all',NULL,50,NULL,NULL,NULL,false)->'items')<>0 THEN RAISE EXCEPTION 'foreign learning leak'; END IF;
 BEGIN PERFORM public.adaptive_notebook_view(u,NULL,'all',NULL,50,NULL,NULL,'p6-work',false); RAISE EXCEPTION 'wrong taxonomy kind accepted'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 a:=public.adaptive_start(u,gen_random_uuid(),bank,'exam');
 a:=public.adaptive_submit(u,a.id,0,'12',decode('ffffffffffffffff','hex'),B'00',B'11');
 a:=public.adaptive_start(u,gen_random_uuid(),bank,'revision');
 a:=public.adaptive_submit(u,a.id,0,'10',decode('ffffffffffffffff','hex'),B'00',B'10');
 a:=public.adaptive_submit(u,a.id,0,'10',decode('ffffffffffffffff','hex'),B'00',B'10');
 j:=public.adaptive_notebook_view(u,NULL,'all',NULL,50,'p6-work',NULL,NULL,false);
 IF j->'items'->0->>'revision_correct_count'<>'1' OR j->'items'->0->>'mastered'<>'false' THEN RAISE EXCEPTION 'exam/replay awarded mastery: %',j; END IF;
 a:=public.adaptive_start(u,gen_random_uuid(),bank,'revision');
 a:=public.adaptive_submit(u,a.id,0,'10',decode('ffffffffffffffff','hex'),B'00',B'10');
 j:=public.adaptive_notebook_view(u,NULL,'mastered',NULL,50,NULL,NULL,NULL,false);
 IF jsonb_array_length(j->'items')<>1 OR j->'items'->0->>'revision_correct_count'<>'2' THEN RAISE EXCEPTION 'two revision mastery mismatch: %',j; END IF;
 IF jsonb_array_length(public.adaptive_notebook_view(u,NULL,'active',NULL,50,NULL,NULL,NULL,false)->'items')<>1 THEN RAISE EXCEPTION 'mastered still auto active'; END IF;
 PERFORM public.adaptive_notebook_set(u,'p6-q1','keep');
 IF jsonb_array_length(public.adaptive_notebook_view(u,NULL,'active',NULL,50,NULL,NULL,NULL,false)->'items')<>2 THEN RAISE EXCEPTION 'keep precedence mismatch'; END IF;
 PERFORM public.adaptive_notebook_set(u,'p6-q1','remove');
 IF jsonb_array_length(public.adaptive_notebook_view(u,NULL,'mastered',NULL,50,NULL,NULL,NULL,false)->'items')<>0 THEN RAISE EXCEPTION 'remove precedence mismatch'; END IF;
 PERFORM public.adaptive_notebook_set(u,'p6-q1','restore');
 a:=public.adaptive_start(u,gen_random_uuid(),bank,'exam');
 a:=public.adaptive_submit(u,a.id,0,'20',decode('ffffffffffffffff','hex'),B'00',B'10');
 j:=public.adaptive_notebook_view(u,NULL,'repeated',NULL,50,NULL,NULL,NULL,false);
 IF jsonb_array_length(j->'items')<>1 OR j->'items'->0->>'mastered'<>'false' OR j->'items'->0->>'revision_correct_count'<>'0' THEN RAISE EXCEPTION 'later mistake did not reopen: %',j; END IF;
 FOR i IN 1..2 LOOP
 a:=public.adaptive_start(u,gen_random_uuid(),bank,'revision');
 a:=public.adaptive_submit(u,a.id,0,'10',decode('ffffffffffffffff','hex'),B'00',B'10');
 END LOOP;
 INSERT INTO adaptive_private.question_versions(stable_id,source_set,version,body,correct_slot)
 VALUES('p6-q1','p6-synthetic',2,'{"options":["A","B","C","D"],"topicId":"p6-work"}',3) RETURNING id INTO qnew;
 INSERT INTO adaptive_private.bank_versions(set_id,level,revision,question_refs,duration_seconds,correct_milli,wrong_milli,kind)
 VALUES('p6-synthetic','medium',2,ARRAY[qnew,q2],60,1000,250,'standard') RETURNING id INTO banknew;
 IF jsonb_array_length(public.adaptive_notebook_view(u,NULL,'mastered',NULL,50,NULL,NULL,NULL,false)->'items')<>0 THEN RAISE EXCEPTION 'new version did not reopen'; END IF;
 a:=public.adaptive_start(u,gen_random_uuid(),banknew,'revision');
 a:=public.adaptive_submit(u,a.id,0,'30',decode('ffffffffffffffff','hex'),B'00',B'10');
 j:=public.adaptive_notebook_view(u,NULL,'all',NULL,50,'p6-work','p6-period','p6-writer',false);
 IF j->'items'->0->>'revision_correct_count'<>'1' OR j->'items'->0->>'mastered'<>'false' THEN RAISE EXCEPTION 'old version credit or inferred period mismatch: %',j; END IF;
 a:=public.adaptive_start(u,gen_random_uuid(),banknew,'revision');
 a:=public.adaptive_submit(u,a.id,0,'30',decode('ffffffffffffffff','hex'),B'00',B'10');
 IF jsonb_array_length(public.adaptive_notebook_view(u,NULL,'mastered',NULL,50,NULL,NULL,NULL,false)->'items')<>1 THEN RAISE EXCEPTION 'new version mastery mismatch'; END IF;
 IF (SELECT score_milli FROM public.adaptive_attempts WHERE id=original)<>-500 THEN RAISE EXCEPTION 'original score changed'; END IF;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
DO $$ BEGIN
 BEGIN PERFORM public.adaptive_notebook_view('61000000-0000-0000-0000-000000000001',NULL,'all',NULL,50,NULL,NULL,NULL,false); RAISE EXCEPTION 'direct RPC allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
ROLLBACK;
SELECT 'PHASE6_NOTEBOOK_TAXONOMY_MASTERY_OK' AS result;
