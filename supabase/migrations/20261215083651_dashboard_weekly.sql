-- Web dashboard. Keep leaderboard() and the staged adaptive ranking independent.
-- Seven calendar dates including today in India, shared by all participants.
-- Return the same public fields as leaderboard() and only the caller's own placement.
-- Keep the cross-student query outside the exposed schema. No input selects another caller.
create schema if not exists dashboard_private;
revoke all on schema dashboard_private from public, anon;
grant usage on schema dashboard_private to authenticated;

create or replace function dashboard_private.weekly_leaderboard()
returns jsonb language sql stable security definer set search_path = ''
as $$
  with recent as (
    select a.user_id, a.question_id, a.is_correct, a.id, a.answered_at
    from public.attempts a
    join auth.users u on u.id = a.user_id
    where auth.uid() is not null
      and u.last_sign_in_at is not null and u.deleted_at is null
      and a.answered_at >= (date_trunc('day', now() at time zone 'Asia/Kolkata')
                            - interval '6 days') at time zone 'Asia/Kolkata'
      and a.answered_at <= now()
  ), latest as (
    select distinct on (user_id, question_id)
      user_id, question_id, is_correct, min(answered_at) over (partition by user_id) as started_at
    from recent
    order by user_id, question_id, answered_at desc, id desc
  ), scores as (
    select user_id, count(*) as questions, count(*) filter (where is_correct) as score,
      round(100.0 * count(*) filter (where is_correct) / count(*)) as accuracy,
      min(started_at) as started_at
    from latest group by user_id
  ), ranked as (
    select *, row_number() over (
      order by score desc, accuracy desc, questions desc, started_at, user_id
    ) as pos from scores
  )
  select jsonb_build_object(
    'min_questions', 1,
    'total_ranked', (select count(*) from ranked),
    'board', coalesce((
      select jsonb_agg(jsonb_build_object(
        'rank', r.pos, 'score', r.score, 'accuracy', r.accuracy, 'is_you', r.user_id = auth.uid(),
        'name', coalesce(nullif(btrim(p.display_name), ''),
                         nullif(btrim(u.raw_user_meta_data ->> 'display_name'), ''),
                         nullif(btrim(u.raw_user_meta_data ->> 'name'), ''),
                         nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''), 'Student'),
        'avatar', case when p.avatar_id ~ '^a([1-9]|10)$' then p.avatar_id end,
        'photo', p.photo_path
      ) order by r.pos)
      from ranked r join auth.users u on u.id = r.user_id
      left join public.profiles p on p.id = r.user_id
      where r.pos <= 10
    ), '[]'::jsonb),
    'you', coalesce((
      select jsonb_build_object('rank', pos, 'questions', questions, 'score', score,
        'accuracy', accuracy, 'eligible', true, 'needed', 0)
      from ranked where user_id = auth.uid()
    ), '{"rank":null,"questions":0,"score":0,"accuracy":null,"eligible":false,"needed":1}'::jsonb)
  );
$$;
revoke execute on function dashboard_private.weekly_leaderboard() from public, anon;
grant execute on function dashboard_private.weekly_leaderboard() to authenticated;

create or replace function public.dashboard_weekly_leaderboard()
returns jsonb language sql stable security invoker set search_path = ''
as $$ select dashboard_private.weekly_leaderboard(); $$;
revoke execute on function public.dashboard_weekly_leaderboard() from public, anon;
grant execute on function public.dashboard_weekly_leaderboard() to authenticated;

-- Called only when the detail view hits its 10,000-answer cap. The caller's
-- own RLS policies still apply. Aggregate by local date before sending to JS.
create or replace function public.dashboard_activity_history(p_zone text)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  with mine as (
    select (answered_at at time zone p_zone)::date as day, is_correct,
      row_number() over (partition by question_id order by answered_at desc, id desc) as recency
    from public.attempts where user_id = (select auth.uid())
  ), days as (
    select day, count(*) as n, count(*) filter (where is_correct) as ok,
      count(*) filter (where recency = 1) as questions,
      count(*) filter (where recency = 1 and is_correct) as marks
    from mine group by day
  )
  select coalesce(jsonb_agg(to_jsonb(d) order by d.day), '[]'::jsonb) from days d;
$$;
revoke execute on function public.dashboard_activity_history(text) from public, anon;
grant execute on function public.dashboard_activity_history(text) to authenticated;
