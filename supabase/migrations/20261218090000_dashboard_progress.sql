-- Personal dashboard. Never accept a caller-supplied user ID or return question bodies.
create or replace function dashboard_private.progress(p_zone text)
returns jsonb language sql stable security definer set search_path = ''
as $$
  with saved as materialized (
    select a.id, a.completed_at, a.answers, a.bank_version_id
    from public.adaptive_attempts a
    join adaptive_private.release_control c on c.singleton and a.completed_at >= c.activated_at
    where a.user_id = (select auth.uid()) and a.mode in ('exam','daily') and a.answered > 0
  ), events as (
    select question_id, is_correct, answered_at, period_id, topic_id, id as legacy_id,
           null::uuid as attempt_id, null::bigint as version_id
    from public.attempts where user_id = (select auth.uid())
    union all
    select q.stable_id, substring(a.answers,r.ord::int,1)::int = q.correct_slot,
           a.completed_at, null, null, null, a.id, q.id
    from saved a join adaptive_private.bank_versions b on b.id=a.bank_version_id
    cross join lateral unnest(b.question_refs) with ordinality r(qid,ord)
    join adaptive_private.question_versions q on q.id=r.qid
    where substring(a.answers,r.ord::int,1) <> '0'
  ), ranked as materialized (
    select *, row_number() over (partition by question_id order by
      (attempt_id is not null) desc, answered_at desc, attempt_id desc, legacy_id desc) as priority,
      row_number() over (order by answered_at desc, attempt_id desc nulls last, legacy_id desc, question_id) as pos
    from events
  ), tags as materialized (
    select q.id, adaptive_private.notebook_taxonomy(q.body) as tax
    from adaptive_private.question_versions q
    where q.id in (select version_id from ranked where pos <= 10000)
  ), detail as (
    select e.pos, e.question_id, e.answered_at, e.is_correct, e.priority,
           coalesce(e.period_id,t.tax->>'period_id') as period_id,
           coalesce(e.topic_id,t.tax->>'topic_id') as topic_id
    from ranked e left join tags t on t.id=e.version_id where e.pos <= 10000
  ), days as (
    select (answered_at at time zone p_zone)::date as day, count(*) as n,
      count(*) filter (where is_correct) as ok,
      count(*) filter (where priority=1) as questions,
      count(*) filter (where priority=1 and is_correct) as marks
    from ranked group by 1
  )
  select jsonb_build_object(
    'rows', coalesce((select jsonb_agg(to_jsonb(d)-'pos' order by pos) from detail d),'[]'::jsonb),
    'runs', (select count(*) from saved) + (select count(*) from public.quiz_runs where user_id=(select auth.uid())),
    'history', case when exists(select from ranked where pos>10000)
      then (select jsonb_agg(to_jsonb(d) order by day) from days d) end
  );
$$;
revoke all on function dashboard_private.progress(text) from public, anon;
grant execute on function dashboard_private.progress(text) to authenticated;

create or replace function public.dashboard_progress(p_zone text)
returns jsonb language sql stable security invoker set search_path = ''
as $$ select dashboard_private.progress(p_zone); $$;
revoke all on function public.dashboard_progress(text) from public, anon;
grant execute on function public.dashboard_progress(text) to authenticated;

create or replace function dashboard_private.weekly_leaderboard()
returns jsonb language sql stable security definer set search_path = ''
as $$
  -- Use the all-time board's eligible events and certified precedence within the India week.
  with events as (
    select user_id, question_id, is_correct, answered_at, event_id, null::uuid as attempt_id
    from adaptive_private.continuity_legacy_events
    union all
    select user_id, question_id, is_correct, completed_at, null, attempt_id
    from adaptive_private.continuity_certified_events
  ), recent as (
    select a.* from events a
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
    order by user_id, question_id, (attempt_id is not null) desc, answered_at desc, attempt_id desc, event_id desc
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
