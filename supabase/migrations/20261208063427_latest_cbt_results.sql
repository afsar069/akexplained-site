-- One detailed CBT attempt per account, replaced by the next completed test.
-- Only answers/ids/timing/settings are stored, never question or explanation text.
create table if not exists public.latest_cbt_results (
  user_id uuid primary key references auth.users(id) on delete cascade,
  set_id text not null check (length(set_id) between 1 and 200),
  test_url text not null check (test_url ~ '^/(exams/|quizzes/mcq/)' and length(test_url) <= 2048 and position(chr(92) in test_url) = 0 and test_url !~ '[[:cntrl:]]'),
  review_url text not null check (review_url ~ '^/(exams/|quizzes/mcq/)' and length(review_url) <= 2048 and position(chr(92) in review_url) = 0 and review_url !~ '[[:cntrl:]]'),
  ended_at bigint not null check (ended_at > 0),
  state jsonb not null check (coalesce(
    jsonb_typeof(state) = 'object' and octet_length(state::text) <= 100000
    and state->>'done' = 'true' and state->>'setId' = set_id
    and (state->>'endedAt')::bigint = ended_at
    and jsonb_typeof(state->'pick') = 'object'
    and jsonb_typeof(state->'questionIds') = 'array'
    and (state->>'count')::integer between 1 and 300
    and jsonb_array_length(state->'questionIds') = (state->>'count')::integer
  , false))
);
alter table public.latest_cbt_results enable row level security;
revoke all on public.latest_cbt_results from public, anon, authenticated;
grant select, insert, update on public.latest_cbt_results to authenticated;
drop policy if exists latest_cbt_select_own on public.latest_cbt_results;
create policy latest_cbt_select_own on public.latest_cbt_results for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists latest_cbt_insert_own on public.latest_cbt_results;
create policy latest_cbt_insert_own on public.latest_cbt_results for insert to authenticated
  with check ((select auth.uid()) = user_id);
drop policy if exists latest_cbt_update_own on public.latest_cbt_results;
create policy latest_cbt_update_own on public.latest_cbt_results for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- An older request arriving late cannot replace a newer completed test.
create or replace function public.save_latest_cbt_result(p_test_url text, p_review_url text, p_state jsonb)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare saved boolean;
begin
  if auth.uid() is null then raise exception 'Please log in first'; end if;
  if p_state is null or not (p_state ?& array['done','setId','endedAt','count','pick','questionIds','rev']) then
    raise exception 'Incomplete test result';
  end if;
  insert into public.latest_cbt_results(user_id,set_id,test_url,review_url,ended_at,state)
  values(auth.uid(),p_state->>'setId',p_test_url,p_review_url,(p_state->>'endedAt')::bigint,p_state)
  on conflict(user_id) do update set
    set_id=excluded.set_id,test_url=excluded.test_url,review_url=excluded.review_url,
    ended_at=excluded.ended_at,state=excluded.state
  where excluded.ended_at >= public.latest_cbt_results.ended_at
  returning true into saved;
  return coalesce(saved,false);
end;
$$;
revoke all on function public.save_latest_cbt_result(text,text,jsonb) from public, anon, authenticated;
grant execute on function public.save_latest_cbt_result(text,text,jsonb) to authenticated;
comment on table public.latest_cbt_results is 'Only the latest full CBT answer state per user. Current questions are loaded through normal test access rules.';
