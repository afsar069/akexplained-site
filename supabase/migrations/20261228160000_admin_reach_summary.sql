-- Owner-only counts. Never return student records or a list of identifiers.
create or replace function public.admin_reach_summary(days_back integer)
returns jsonb language plpgsql stable security definer set search_path = ''
set timezone = 'UTC'
as $$
declare
  first_day date := current_date - (days_back - 1);
begin
  if not exists(select 1 from public.paper_admins where user_id=auth.uid()) then
    raise insufficient_privilege;
  end if;
  if days_back is null or days_back not in (1,7,28,90) then raise invalid_parameter_value; end if;
  return (
    with first_answer as (
      select user_id,min(answered_at)::date as d from public.attempts
      where user_id is not null group by user_id
    ), cohorts as (
      select n, count(*) as learners,
        count(*) filter(where exists (
          select 1 from public.attempts a where a.user_id=f.user_id
          and a.answered_at >= f.d+1 and a.answered_at < f.d+n+1
        )) as returned
      from (values (7),(30)) windows(n)
      join first_answer f on f.d between first_day-n-1 and current_date-n-1
      group by n
    )
    select jsonb_build_object(
      'authorized',true,'since',first_day,
      'profiles',(select count(*) from public.profiles where created_at>=first_day),
      'active',(select count(distinct user_id) from public.attempts where answered_at>=first_day),
      'runs',(select count(*) from public.quiz_runs where completed_at>=first_day),
      'returning',(select jsonb_object_agg(n,jsonb_build_object('learners',learners,'returned',returned)) from cohorts)
    )
  );
end;
$$;
revoke all on function public.admin_reach_summary(integer) from public,anon;
grant execute on function public.admin_reach_summary(integer) to authenticated;
