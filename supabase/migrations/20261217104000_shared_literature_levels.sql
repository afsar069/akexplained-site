begin;
alter table public.qw_profiles
  add column if not exists share_levels boolean not null default false;
create or replace view public.qw_public_writers with (security_invoker=true) as
 select user_id,handle,public_pen_name as display_name,bio,share_picture,share_works,share_levels
 from public.qw_profiles a
 where public_pen_name is not null and handle is not null and terms_version='quote-wall-v1'
 and not is_suspended and not exists(select from public.qw_deletion_guard g where g.user_id=a.user_id);
revoke all on public.qw_public_writers from public,anon,authenticated;
grant select on public.qw_public_writers to service_role;

-- The gateway supplies the site's two generated syllabuses. The browser never
-- supplies a score, an account ID, a syllabus or a paid-access decision.
-- Match dashboard.js loadAttempts, applyLiveCatalog and computeBritish.
grant select (user_id,id,question_id,is_correct) on public.attempts to service_role;
grant select (set_id,kind,status,question_count) on public.paper_catalog to service_role;
create or replace function public.qw_shared_levels(p_user uuid,p_syllabi jsonb)
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare
  paid boolean;
  result jsonb;
begin
  if not exists (select from public.qw_public_writers where user_id=p_user and share_levels)
  then return '{}'::jsonb; end if;

  paid := exists(select from public.paper_admins where user_id=p_user)
    or exists(select from public.site_access where free_trial_until>now())
    or exists(select from public.passes where user_id=p_user and starts_at<=now() and ends_at>now());

  with units as materialized (
    select j.key journey, a->>'slug' slug, a->>'prefix' prefix, a->>'mcqSlug' mcq,
      (a->>'dailyTotal')::int daily, a->'liveSets' sets
    from jsonb_each(p_syllabi) j cross join lateral jsonb_array_elements(j.value->'ages') a
  ), free_sets as (
    select journey,slug,s->>'id' set_id,(s->>'count')::int n
    from units cross join lateral jsonb_array_elements(sets) s where s->>'access' <> 'login'
  ), pools as (
    select u.*,daily + coalesce((select sum(n) from free_sets f where f.journey=u.journey and f.slug=u.slug),0)
      + case when paid then coalesce((select sum(c.question_count) from public.paper_catalog c
        where c.kind='mcq-set' and c.status='live' and substring(c.set_id from '^(.+)-set-[0-9]+$')=u.mcq
        and not exists(select from free_sets f where f.set_id=c.set_id)),0) else 0 end total
    from units u
  ), recent as (
    select id,question_id,is_correct from public.attempts where user_id=p_user order by id desc limit 10000
  ), latest as (
    select distinct on (question_id) question_id,is_correct from recent order by question_id,id desc
  ), answers as materialized (
    select is_correct,substring(question_id from '^([a-z]+)-[eh]-[0-9]+$') prefix,
      substring(question_id from '^(.+)-set-[0-9]+-[emh]-[0-9]+$') mcq,
      substring(question_id from '^(.+-set-[0-9]+)-[emh]-[0-9]+$') set_id from latest
  ), progress as (
    select u.journey,u.slug,u.total,count(a.is_correct) attempted,
      count(*) filter(where a.is_correct) correct
    from pools u left join answers a on a.prefix=u.prefix or
      (a.mcq=u.mcq and (paid or a.set_id in (select set_id from free_sets)))
    group by u.journey,u.slug,u.total
  ), stages as (
    select journey, count(*) units,
      count(*) filter(where total>0 and attempted>=total*(p_syllabi->journey->>'coverGate')::numeric
        and correct>=attempted*(p_syllabi->journey->>'accGate')::numeric) cleared
    from progress group by journey having sum(total)>0 and sum(attempted)>0
  )
  select jsonb_object_agg(journey,ladder->>least(jsonb_array_length(ladder)-1,
    (cleared*jsonb_array_length(ladder)/units)::int)) into result
  from stages cross join lateral (select p_syllabi->journey->'ladder' ladder) l;
  return coalesce(result,'{}'::jsonb);
end $$;
revoke all on function public.qw_shared_levels(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.qw_shared_levels(uuid,jsonb) to service_role;
commit;
