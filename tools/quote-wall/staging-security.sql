-- Run ONLY in a disposable local/staging database after all five drafts.
-- Rollback even if assertions fail; no production user fixtures.
begin;
do $$
declare t text; f record;
begin
 foreach t in array array['qw_profiles','qw_posts','qw_stars','qw_follows','qw_blocks','qw_critiques','qw_critique_stars','qw_reposts','qw_reports','qw_notification_state','qw_request_limits','qw_deletion_guard','qw_storage_cleanup','qw_post_views','qw_view_revisits'] loop
   if not exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname=t and c.relrowsecurity) then raise exception 'RLS disabled: %',t;end if;
   if has_table_privilege('anon','public.'||t,'SELECT,INSERT,UPDATE,DELETE') or has_table_privilege('authenticated','public.'||t,'SELECT,INSERT,UPDATE,DELETE') then raise exception 'Unexpected client grant: %',t;end if;
 end loop;
 for f in select p.oid,p.proname,p.prosecdef from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'qw\_%' escape '\' loop
   if f.prosecdef or has_function_privilege('anon',f.oid,'EXECUTE') or has_function_privilege('authenticated',f.oid,'EXECUTE') then raise exception 'Unsafe RPC: %',f.proname;end if;
 end loop;
 if has_schema_privilege('anon','quote_wall_private','USAGE') or has_schema_privilege('authenticated','quote_wall_private','USAGE') then raise exception 'Private Quote Wall schema is exposed';end if;
 if has_table_privilege('anon','public.qw_profile_details','SELECT') or has_table_privilege('authenticated','public.qw_profile_details','SELECT') then raise exception 'Private Quote Wall identity view is exposed';end if;
 if not has_column_privilege('supabase_auth_admin','public.qw_storage_cleanup','object_path','INSERT') or not has_column_privilege('supabase_auth_admin','public.qw_storage_cleanup','eligible_at','UPDATE') then raise exception 'Auth cleanup permission missing';end if;
 if has_table_privilege('supabase_auth_admin','public.qw_storage_cleanup','DELETE') or has_column_privilege('supabase_auth_admin','public.qw_storage_cleanup','attempts','UPDATE') then raise exception 'Excess Auth queue permissions';end if;
 if public.qw_word_count(' one  two three ')<>3 then raise exception 'Word-count regression';end if;
 if not exists(select 1 from storage.buckets where id='quote-wall' and not public and file_size_limit=16384 and 'application/json'=any(allowed_mime_types)) then raise exception 'Private JSON bucket not configured';end if;
end $$;
rollback;
