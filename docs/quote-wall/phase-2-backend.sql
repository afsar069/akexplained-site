-- Phase 2 REVIEW DRAFT. Run only after database-foundation.sql in staging.
-- No client can execute these RPCs. The Edge Function verifies the user first.
begin;
create function public.qw_reserve_post(p_user uuid,p_id uuid,p_category text,p_theme smallint,p_words integer)
returns public.qw_posts language plpgsql security invoker set search_path='' as $$
declare r public.qw_posts; n integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_user::text, 0));
  if not exists(select 1 from public.qw_profiles where user_id=p_user and not is_suspended and terms_version='quote-wall-v1') then
    raise exception 'Profile required' using errcode='42501';
  end if;
  select * into r from public.qw_posts where id=p_id;
  if found then
    if r.author_id<>p_user or r.category<>p_category or r.theme<>p_theme or r.word_count<>p_words then
      raise exception 'Submission conflict' using errcode='23505';
    end if;
    return r;
  end if;
  select count(*) into n from public.qw_posts where author_id=p_user and created_at>=now()-interval '24 hours';
  if n>=3 then raise exception 'Daily submission limit' using errcode='P0001'; end if;
  insert into public.qw_posts(id,author_id,category,theme,word_count)
    values(p_id,p_user,p_category,p_theme,p_words) returning * into r;
  return r;
end $$;
revoke all on function public.qw_reserve_post(uuid,uuid,text,smallint,integer) from public,anon,authenticated;
grant execute on function public.qw_reserve_post(uuid,uuid,text,smallint,integer) to service_role;

create function public.qw_feed(p_user uuid,p_before timestamptz default null,p_before_id uuid default null,p_mode text default 'all')
returns table(id uuid, author_id uuid, handle text, display_name text, category text, theme smallint, object_path text, approved_at timestamptz)
language sql stable security invoker set search_path='' as $$
  select p.id,p.author_id,a.handle,a.display_name,p.category,p.theme,p.object_path,p.approved_at
  from public.qw_posts p join public.qw_profiles a on a.user_id=p.author_id
  where p.status='approved' and not a.is_suspended and a.terms_version='quote-wall-v1'
    and exists(select 1 from public.qw_profiles v where v.user_id=p_user and not v.is_suspended and v.terms_version='quote-wall-v1')
    and not exists(select 1 from public.qw_blocks b where
      (b.blocker_id=p_user and b.blocked_id=p.author_id) or (b.blocker_id=p.author_id and b.blocked_id=p_user))
    and (p_mode='all' or (p_mode='following' and exists(select 1 from public.qw_follows f where f.follower_id=p_user and f.followed_id=p.author_id)))
    and ((p_before is null and p_before_id is null) or (p.approved_at,p.id)<(p_before,p_before_id))
  order by p.approved_at desc,p.id desc limit 11
$$;
revoke all on function public.qw_feed(uuid,timestamptz,uuid,text) from public,anon,authenticated;
grant execute on function public.qw_feed(uuid,timestamptz,uuid,text) to service_role;
commit;
