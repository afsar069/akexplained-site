-- Phase 5 REVIEW DRAFT. Apply after phases 1–4 ONLY in isolated staging.
begin;
-- One short-lived request counter per auth user. No per-request history.
create table public.qw_request_limits (
 user_id uuid primary key references auth.users(id) on delete cascade,
 window_start timestamptz not null,
 request_count integer not null check(request_count>0)
);
create table public.qw_deletion_guard (
 user_id uuid primary key references auth.users(id) on delete cascade,
 requested_at timestamptz not null default now()
);
-- Cleanup survives deletion of the auth account and associated post rows.
-- It contains only object paths and retry timing, never the literary text.
create table public.qw_storage_cleanup (
 object_path text primary key check(object_path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.json$'),
 eligible_at timestamptz not null default now(),
 attempts integer not null default 0 check(attempts>=0)
);
create index qw_storage_cleanup_due on public.qw_storage_cleanup(eligible_at);
do $$ declare t text; begin
 foreach t in array array['qw_request_limits','qw_deletion_guard','qw_storage_cleanup'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on table public.%I from public,anon,authenticated',t);
  execute format('grant select,insert,update,delete on table public.%I to service_role',t);
 end loop;
end $$;

-- Auth hard deletes cascade through qw_posts under supabase_auth_admin, not
-- service_role. Allow that internal role to enqueue cleanup paths only.
-- No access to content tables and no permissions for browser roles.
grant select(object_path,eligible_at),insert(object_path,eligible_at),update(eligible_at)
 on public.qw_storage_cleanup to supabase_auth_admin;
create policy qw_auth_cascade_queue_select on public.qw_storage_cleanup
 for select to supabase_auth_admin using (true);
create policy qw_auth_cascade_queue_insert on public.qw_storage_cleanup
 for insert to supabase_auth_admin with check (true);
create policy qw_auth_cascade_queue_update on public.qw_storage_cleanup
 for update to supabase_auth_admin using (true) with check (true);

create function public.qw_take_request(p_user uuid)
returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
 if exists(select 1 from public.qw_deletion_guard where user_id=p_user) then return false; end if;
 insert into public.qw_request_limits(user_id,window_start,request_count)
 values(p_user,date_trunc('minute',clock_timestamp()),1)
 on conflict(user_id) do update set
 request_count=case when public.qw_request_limits.window_start=excluded.window_start then least(public.qw_request_limits.request_count+1,121) else 1 end,
 window_start=excluded.window_start returning request_count into n;
 return n<=120;
end $$;
-- Prevent a new literary identity after deletion begins; reserve shares the same user lock.
create function public.qw_guard_join() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 perform pg_advisory_xact_lock(hashtextextended(new.user_id::text,0));
 if exists(select 1 from public.qw_deletion_guard where user_id=new.user_id) then raise exception 'Account deletion in progress' using errcode='42501';end if;
 return new;
end $$;
create trigger qw_guard_join before insert on public.qw_profiles for each row execute function public.qw_guard_join();

create function public.qw_enqueue_removed_object() returns trigger language plpgsql security invoker set search_path='' as $$
declare path text;
begin
 if tg_op='DELETE' then path=old.object_path;
 elsif new.status='removed' and old.status is distinct from 'removed' then path=new.object_path;
 else return new;end if;
 -- Delay to allow an in-flight upload to finish; repeated failures remain queued.
 insert into public.qw_storage_cleanup(object_path,eligible_at)
 values(path,now()+interval '15 minutes')
 on conflict(object_path) do update set eligible_at=greatest(public.qw_storage_cleanup.eligible_at,excluded.eligible_at);
 if tg_op='DELETE' then return old;end if;return new;
end $$;
create trigger qw_enqueue_removed_object after update of status or delete on public.qw_posts for each row execute function public.qw_enqueue_removed_object();

create function public.qw_begin_account_deletion(p_user uuid)
returns void language plpgsql security invoker set search_path='' as $$
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,0));
 insert into public.qw_deletion_guard(user_id) values(p_user) on conflict do nothing;
 update public.qw_profiles set is_suspended=true where user_id=p_user;
 -- Hide immediately; trigger queues paths before cascade deletes rows.
 update public.qw_posts set status='removed',approved_at=null where author_id=p_user and status<>'removed';
 -- Also queue previously removed or rejected objects.
 insert into public.qw_storage_cleanup(object_path,eligible_at)
 select object_path,now()+interval '15 minutes' from public.qw_posts where author_id=p_user
 on conflict(object_path) do update set eligible_at=greatest(public.qw_storage_cleanup.eligible_at,excluded.eligible_at);
end $$;
-- Serialize report submissions and deduplicate exact target for each reporter.
create function public.qw_add_report(p_user uuid,p_reason text,p_details text,p_post uuid default null,p_critique uuid default null,p_reported_user uuid default null,p_repost_post uuid default null,p_repost_user uuid default null)
returns uuid language plpgsql security invoker set search_path='' as $$
declare prior uuid; result uuid;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,2));
 if not public.qw_user_visible(p_user,p_user) then raise exception 'Profile unavailable' using errcode='42501';end if;
 select id into prior from public.qw_reports where reporter_id=p_user and status='open'
 and post_id is not distinct from p_post and critique_id is not distinct from p_critique
 and reported_user_id is not distinct from p_reported_user and repost_post_id is not distinct from p_repost_post
 and repost_user_id is not distinct from p_repost_user order by created_at desc limit 1;
 if found then return prior;end if;
 if (select count(*) from public.qw_reports where reporter_id=p_user and created_at>=now()-interval '24 hours')>=10 then
 raise exception 'Daily report limit' using errcode='P0001';end if;
 insert into public.qw_reports(reporter_id,reason,details,post_id,critique_id,reported_user_id,repost_post_id,repost_user_id)
 values(p_user,p_reason,p_details,p_post,p_critique,p_reported_user,p_repost_post,p_repost_user) returning id into result;
 return result;
end $$;

-- Admin queue preparation: reclaim abandoned reservations; all paths are immutable.
-- A pending/approved object is never selected. No direct SQL deletion of storage.objects.
create function public.qw_prepare_cleanup()
returns table(object_path text,attempts integer) language plpgsql security invoker set search_path='' as $$
begin
 update public.qw_posts set status='removed',approved_at=null
 where id in (select p.id from public.qw_posts p where p.status='uploading' and p.created_at<now()-interval '24 hours' order by p.created_at limit 100 for update skip locked);
 return query select q.object_path,q.attempts from public.qw_storage_cleanup q
 where q.eligible_at<=now() and not exists(select 1 from public.qw_posts p where p.object_path=q.object_path and p.status in ('uploading','pending','approved'))
 order by q.eligible_at,q.object_path limit 50;
end $$;
revoke all on function public.qw_take_request(uuid),public.qw_guard_join(),public.qw_enqueue_removed_object(),public.qw_begin_account_deletion(uuid),public.qw_add_report(uuid,text,text,uuid,uuid,uuid,uuid,uuid),public.qw_prepare_cleanup() from public,anon,authenticated;
grant execute on function public.qw_take_request(uuid),public.qw_guard_join(),public.qw_enqueue_removed_object(),public.qw_begin_account_deletion(uuid),public.qw_add_report(uuid,text,text,uuid,uuid,uuid,uuid,uuid),public.qw_prepare_cleanup() to service_role;
-- Called only after immutable object upload succeeds. Publication and account deletion
-- serialize on the same user lock; retrying an already published post is harmless.
create function public.qw_publish_post(p_user uuid,p_id uuid)
returns text language plpgsql security invoker set search_path='' as $$
declare s text;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,0));
 if not public.qw_user_visible(p_user,p_user) or exists(select 1 from public.qw_deletion_guard where user_id=p_user) then raise exception 'Profile unavailable' using errcode='42501';end if;
 update public.qw_posts set status='approved',approved_at=now() where id=p_id and author_id=p_user and status='uploading' returning status into s;
 if found then return s;end if;
 select status into s from public.qw_posts where id=p_id and author_id=p_user;
 if s='approved' then return s;end if;
 raise exception 'Submission unavailable' using errcode='42501';
end $$;
-- A repeat impression is valid; never create per-view history. One atomic increment.
create function public.qw_record_view(p_viewer uuid,p_post uuid)
returns bigint language plpgsql security invoker set search_path='' as $$
declare n bigint;
begin
 if not public.qw_user_visible(p_viewer,p_viewer) then raise exception 'Profile unavailable' using errcode='42501';end if;
 update public.qw_posts set view_count=view_count+1 where id=p_post and status='approved' and public.qw_post_visible(p_viewer,p_post) returning view_count into n;
 if not found then raise exception 'Post unavailable' using errcode='42501';end if;
 return n;
end $$;
revoke all on function public.qw_publish_post(uuid,uuid),public.qw_record_view(uuid,uuid) from public,anon,authenticated;
grant execute on function public.qw_publish_post(uuid,uuid),public.qw_record_view(uuid,uuid) to service_role;
commit;
