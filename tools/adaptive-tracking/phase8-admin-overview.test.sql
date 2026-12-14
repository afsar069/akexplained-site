\set ON_ERROR_STOP on
-- Synthetic copy of actual paper_admins ACL, no owner IDs.
CREATE TABLE public.paper_admins(user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,added_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.paper_admins ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.paper_admins FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT ON public.paper_admins TO authenticated;
CREATE POLICY paper_admins_read_own ON public.paper_admins FOR SELECT TO authenticated USING(user_id=auth.uid());
-- Match the public taxonomy schema before the real migration; do not grant the permission in the test.
ALTER TABLE public.topics ADD COLUMN IF NOT EXISTS name text;
\ir phase8-admin-overview.sql
BEGIN;
-- Earlier isolated tests intentionally retain synthetic completed attempts. Reset
-- only the disposable fixture inside this rollback transaction for exact totals.
TRUNCATE public.adaptive_attempts CASCADE;
DO $p8_acl$ BEGIN
 IF NOT has_column_privilege('service_role','public.topics','name','SELECT') THEN RAISE EXCEPTION 'migration omitted topic label permission'; END IF;
END $p8_acl$;
INSERT INTO auth.users(id) VALUES ('84000000-0000-0000-0000-000000000001'),('84000000-0000-0000-0000-000000000002'),('84000000-0000-0000-0000-000000000003'),('84000000-0000-0000-0000-000000000004');
INSERT INTO public.paper_admins(user_id) VALUES ('84000000-0000-0000-0000-000000000001');
INSERT INTO public.topics(id,parent_id,kind,name) VALUES ('p8-admin-topic',NULL,'topic','Synthetic Admin Topic'),('p8-admin-small',NULL,'topic','Synthetic Small Topic');
SET LOCAL ROLE service_role;
DO $$
DECLARE admin uuid:='84000000-0000-0000-0000-000000000001'; u uuid; f bigint; a public.adaptive_attempts; b public.adaptive_attempts; j jsonb; g jsonb;
 body jsonb:='{"setId":"p8-admin","level":"medium","rev":1,"questions":[{"id":"p8-admin-q1","question":"Synthetic 1","options":["A","B","C","D"],"correct_option_id":0,"topicId":"p8-admin-topic"},{"id":"p8-admin-q2","question":"Synthetic 2","options":["A","B","C","D"],"correct_option_id":0,"topicId":"p8-admin-topic"},{"id":"p8-admin-q3","question":"Synthetic 3","options":["A","B","C","D"],"correct_option_id":0,"topicId":"p8-admin-topic"},{"id":"p8-admin-q4","question":"Synthetic 4","options":["A","B","C","D"],"correct_option_id":0,"topicId":"p8-admin-topic"},{"id":"p8-admin-q5","question":"Synthetic 5","options":["A","B","C","D"],"correct_option_id":0,"topicId":"p8-admin-small"}]}';
BEGIN
 j:=public.adaptive_admin_overview(admin,'exam');
 IF j->'activity'->>'tracked_learners'<>'0' OR j->'mode_totals'->'exam'->'accuracy_pct'<>'null'::jsonb THEN RAISE EXCEPTION 'empty aggregate invalid %',j; END IF;
 BEGIN PERFORM public.adaptive_admin_overview('84000000-0000-0000-0000-000000000002','exam'); RAISE EXCEPTION 'student allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.adaptive_admin_overview(admin,'all'); RAISE EXCEPTION 'invalid mode allowed'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 f:=public.adaptive_publish_free_bank(body,'standard',600,1000,0);
 FOR i IN 2..4 LOOP
 u:=('84000000-0000-0000-0000-00000000000'||i)::uuid;
 a:=public.adaptive_start(u,gen_random_uuid(),f,'exam');
 a:=public.adaptive_submit(u,a.id,0,'22110',decode(repeat('ffffffff',5),'hex'),B'00000',B'11110');
 END LOOP;
 u:='84000000-0000-0000-0000-000000000002';
 a:=public.adaptive_start(u,gen_random_uuid(),f,'exam');
 a:=public.adaptive_submit(u,a.id,0,'21111',decode(repeat('ffffffff',5),'hex'),B'00000',B'11111');
 PERFORM public.adaptive_start(u,gen_random_uuid(),f,'exam');
 b:=public.adaptive_attempt_revision(u,gen_random_uuid(),a.id,'wrong',ARRAY[f]);
 b:=public.adaptive_submit(u,b.id,0,'1',decode('ffffffff','hex'),B'0',B'1');
 j:=public.adaptive_admin_overview(admin,'exam');g:=j->'difficulty'->'groups'->0;
 IF j->'activity'->>'tracked_learners'<>'3' OR j->'activity'->>'active_7d'<>'3' OR j->'activity'->>'active_30d'<>'3'
 OR j->'mode_totals'->'exam'->>'completed_attempts'<>'4' OR j->'mode_totals'->'exam'->>'question_opportunities'<>'20'
 OR j->'mode_totals'->'exam'->>'correct'<>'10' OR j->'mode_totals'->'revision'->>'completed_attempts'<>'1'
 OR j->'difficulty'->>'eligible_group_count'<>'1' OR j->'difficulty'->>'repeated_wrong_pairs'<>'1'
 OR g->>'group_id'<>'p8-admin-topic' OR g->>'learners'<>'3' OR g->>'samples'<>'12' OR g->>'correct'<>'7'
 OR j->'revision'->>'comparable_attempts'<>'1' OR j->'revision'->>'corrected_wrong'<>'1' THEN RAISE EXCEPTION 'aggregate mismatch %',j; END IF;
 IF j::text LIKE '%84000000-%' OR j::text LIKE '%p8-admin-q%' OR j::text LIKE '%Synthetic 1%' THEN RAISE EXCEPTION 'individual details leaked'; END IF;
 j:=public.adaptive_admin_overview(admin,'revision');IF j->'difficulty'->>'eligible_group_count'<>'0' OR j->'difficulty'->>'repeated_wrong_pairs'<>'0' THEN RAISE EXCEPTION 'small group or mode leak'; END IF;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
DO $$ BEGIN
 BEGIN PERFORM public.adaptive_admin_overview('84000000-0000-0000-0000-000000000001','exam'); RAISE EXCEPTION 'direct RPC allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN INSERT INTO public.paper_admins(user_id) VALUES ('84000000-0000-0000-0000-000000000002'); RAISE EXCEPTION 'self escalation'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
DELETE FROM public.paper_admins WHERE user_id='84000000-0000-0000-0000-000000000001';
SET LOCAL ROLE service_role;
DO $$ BEGIN
 BEGIN PERFORM public.adaptive_admin_overview('84000000-0000-0000-0000-000000000001','exam'); RAISE EXCEPTION 'revoked admin allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 IF has_column_privilege('service_role','public.paper_admins','added_at','SELECT') OR has_table_privilege('service_role','public.paper_admins','INSERT,UPDATE,DELETE') THEN RAISE EXCEPTION 'excess admin ACL'; END IF;
END $$;
RESET ROLE;
ROLLBACK;
SELECT 'PHASE8_ADMIN_OVERVIEW_SQL_OK' AS result;
