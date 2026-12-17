begin;
-- No new browser grants. Existing public readers must explicitly opt in to
-- each new field. A private, suspended or deleted writer has no public row.
alter table public.qw_profiles
  add column if not exists share_picture boolean not null default false,
  add column if not exists share_works boolean not null default false;

create or replace view public.qw_public_writers with (security_invoker=true) as
 select user_id,handle,public_pen_name as display_name,bio,share_picture,share_works
 from public.qw_profiles a
 where public_pen_name is not null and handle is not null and terms_version='quote-wall-v1'
 and not is_suspended and not exists(select from public.qw_deletion_guard g where g.user_id=a.user_id);
revoke all on public.qw_public_writers from public,anon,authenticated;
grant select on public.qw_public_writers to service_role;
commit;
