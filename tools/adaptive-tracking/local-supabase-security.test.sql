-- Final adaptive schema boundary checks. Disposable local stack only.
\set ON_ERROR_STOP on
DO $$
DECLARE r record; role_name text;
BEGIN
 FOREACH role_name IN ARRAY ARRAY['anon','authenticated'] LOOP
  IF has_schema_privilege(role_name,'adaptive_private','USAGE') THEN RAISE EXCEPTION 'private schema accessible'; END IF;
  FOR r IN SELECT p.oid,p.proname FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname LIKE 'adaptive_%' LOOP
   IF has_function_privilege(role_name,r.oid,'EXECUTE') THEN RAISE EXCEPTION 'client can execute %',r.proname; END IF;
  END LOOP;
  IF has_table_privilege(role_name,'public.adaptive_attempts','INSERT,UPDATE,DELETE,TRUNCATE') THEN RAISE EXCEPTION 'client can mutate attempts'; END IF;
 END LOOP;
 IF has_table_privilege('anon','public.adaptive_attempts','SELECT') THEN RAISE EXCEPTION 'anonymous read'; END IF;
 IF NOT has_table_privilege('authenticated','public.adaptive_attempts','SELECT') THEN RAISE EXCEPTION 'owner read unavailable'; END IF;
 FOR r IN SELECT c.relname,c.relrowsecurity FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE c.relkind='r' AND (n.nspname='adaptive_private' OR (n.nspname='public' AND c.relname='adaptive_attempts')) LOOP
  IF NOT r.relrowsecurity THEN RAISE EXCEPTION 'RLS disabled on %',r.relname; END IF;
 END LOOP;
 FOR r IN SELECT p.oid,p.proname,p.prosecdef,p.proconfig,n.nspname FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='adaptive_private' OR (n.nspname='public' AND p.proname LIKE 'adaptive_%') LOOP
  IF NOT EXISTS(SELECT 1 FROM unnest(r.proconfig) x WHERE x='search_path=""') THEN RAISE EXCEPTION 'unsafe search path %',r.proname; END IF;
  -- Handoff has two private exceptions. The trigger holds the operator row
  -- lock, and the ranking projection never grants the server raw Auth metadata.
  IF r.prosecdef THEN
   IF r.nspname<>'adaptive_private' OR NOT (
    r.oid IS NOT DISTINCT FROM to_regprocedure('adaptive_private.guard_release_attempt_write()')::oid
    OR r.oid IS NOT DISTINCT FROM to_regprocedure('adaptive_private.continuity_projection(uuid)')::oid
   ) OR has_function_privilege('anon',r.oid,'EXECUTE') OR has_function_privilege('authenticated',r.oid,'EXECUTE')
   OR has_function_privilege('service_role',r.oid,'EXECUTE') IS DISTINCT FROM (r.proname='continuity_projection')
   THEN RAISE EXCEPTION 'unsafe privileged function %',r.proname; END IF;
  END IF;
 END LOOP;
 IF has_column_privilege('service_role','auth.users','email','SELECT') OR has_column_privilege('service_role','public.mcq_papers','body','UPDATE') THEN RAISE EXCEPTION 'excess legacy privileges'; END IF;
END $$;
SELECT 'PHASE3_SECURITY_BOUNDARY_OK' AS result;
