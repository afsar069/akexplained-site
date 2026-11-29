-- Rank the Top students board by MARKS (owner, 2026-11-29).
--
-- The board used score = right answers x accuracy (correct^2 / questions). The owner
-- asked that the student with the most MARKS come first, to match the new "Marks" tile
-- on the dashboard (one mark for each distinct question whose latest answer is correct).
-- "Most marks" still cannot be won by one lucky answer (it needs many correct answers);
-- the only change is that accuracy no longer drives the order, it is a tie-breaker and
-- is still shown on each card.
--
-- Only the `score` expression changes: it now equals the marks count. The ranking line
-- already orders by score desc, so it becomes marks desc, then accuracy desc, then more
-- questions, then the earlier joiner. Everything else (the privacy wall, the names, the
-- avatars, min_questions = 0 so every signed-in student is ranked) is unchanged.
--
-- SECURITY: CREATE OR REPLACE preserves the existing grants (EXECUTE to authenticated
-- only; anon and public have none), so a logged-out visitor still cannot read the board.
-- The advisor warning 0029 (a SECURITY DEFINER function callable by authenticated) is the
-- same pre-existing, intentional one: the dashboard RPC must be callable by signed-in
-- students, and the function is itself the privacy wall.
--
-- Reversible: the previous formula was
--   case when count(l.question_id) = 0 then 0
--        else round( (correct::numeric * correct::numeric) / questions )::int end as score

create or replace function public.leaderboard()
 returns jsonb
 language sql
 stable security definer
 set search_path to ''
as $function$
  with settings as (
    select 0 as min_questions
  ),
  people as (
    select u.id as user_id, u.created_at
    from auth.users u
    where u.last_sign_in_at is not null
      and u.deleted_at is null
  ),
  latest as (
    select distinct on (a.user_id, a.question_id)
           a.user_id, a.question_id, a.is_correct
    from public.attempts a
    order by a.user_id, a.question_id, a.answered_at desc, a.id desc
  ),
  per_user as (
    select pe.user_id,
           count(l.question_id)::int as questions,
           count(*) filter (where l.is_correct)::int as correct,
           case when count(l.question_id) = 0 then null
                else round(100.0 * count(*) filter (where l.is_correct) / count(l.question_id))::int end as accuracy,
           -- score = marks: one point for each distinct question whose latest answer is correct
           -- (owner, 2026-11-29). The board is ranked by this, so the student with the most
           -- marks is first; accuracy is only a tie-breaker and is still shown on each card.
           count(*) filter (where l.is_correct)::int as score,
           coalesce((select min(a2.answered_at) from public.attempts a2 where a2.user_id = pe.user_id), pe.created_at) as started_at
    from people pe
    left join latest l on l.user_id = pe.user_id
    group by pe.user_id, pe.created_at
  ),
  ranked as (
    select p.user_id, p.questions, p.accuracy, p.score,
           rank() over (order by p.score desc, p.accuracy desc nulls last, p.questions desc, p.started_at asc, p.user_id asc) as pos
    from per_user p, settings s
    where p.questions >= s.min_questions
  ),
  me as (
    select coalesce((select questions from per_user where user_id = auth.uid()), 0) as questions,
           (select accuracy from per_user where user_id = auth.uid())               as accuracy,
           (select score    from per_user where user_id = auth.uid())               as score,
           (select pos      from ranked   where user_id = auth.uid())               as pos
  )
  select jsonb_build_object(
    'min_questions', (select min_questions from settings),
    'total_ranked',  (select count(*) from ranked),
    'board', coalesce((
      select jsonb_agg(
               jsonb_build_object(
                 'rank',      r.pos,
                 'name',      coalesce(
                                nullif(btrim(pr.display_name), ''),
                                nullif(btrim(au.raw_user_meta_data ->> 'display_name'), ''),
                                nullif(btrim(au.raw_user_meta_data ->> 'name'), ''),
                                nullif(btrim(au.raw_user_meta_data ->> 'full_name'), ''),
                                'Student'),
                 'avatar',    case when pr.avatar_id in ('a1','a2','a3','a4','a5','a6','a7','a8','a9','a10')
                                   then pr.avatar_id end,
                 'score',     r.score,
                 'accuracy',  r.accuracy,
                 'is_you',    r.user_id = auth.uid()
               )
               order by r.pos
             )
      from ranked r
      left join public.profiles pr on pr.id = r.user_id
      left join auth.users au on au.id = r.user_id
      where r.pos <= 10
    ), '[]'::jsonb),
    'you', (
      select jsonb_build_object(
        'questions', m.questions,
        'accuracy',  m.accuracy,
        'score',     m.score,
        'rank',      m.pos,
        'eligible',  m.pos is not null,
        'needed',    greatest(0, (select min_questions from settings) - m.questions)
      )
      from me m
    )
  );
$function$;
