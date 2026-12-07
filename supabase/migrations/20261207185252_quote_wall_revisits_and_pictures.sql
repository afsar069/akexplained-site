-- Quote Wall view revisits and account pictures. Existing view counts are preserved.
begin;

create table public.qw_view_revisits (
  post_id uuid not null references public.qw_posts(id) on delete cascade,
  viewer_id uuid not null references auth.users(id) on delete cascade,
  impression_id uuid not null,
  primary key(post_id,viewer_id,impression_id)
);
create index qw_view_revisits_viewer_idx on public.qw_view_revisits(viewer_id);
alter table public.qw_view_revisits enable row level security;
revoke all on public.qw_view_revisits from public,anon,authenticated;
grant select,insert on public.qw_view_revisits to service_role;

-- A first view uses the existing receipt. Each deliberate revisit gets its own receipt
-- so retrying a request cannot increment the counter twice.
create function quote_wall_private.record_view(p_viewer uuid,p_post uuid,p_impression uuid)
returns bigint language plpgsql security invoker set search_path='' as $$
declare post public.qw_posts; current_count bigint;
begin
  if not public.qw_user_visible(p_viewer,p_viewer) or not public.qw_post_visible(p_viewer,p_post) then
    raise exception 'Post unavailable' using errcode='42501';
  end if;
  select * into post from public.qw_posts where id=p_post and status='approved' for update;
  if not found then raise exception 'Post unavailable' using errcode='42501'; end if;
  if post.author_id=p_viewer then return post.view_count; end if;
  if p_impression is null then
    insert into public.qw_post_views(post_id,viewer_id) values(p_post,p_viewer) on conflict do nothing;
  else
    insert into public.qw_view_revisits(post_id,viewer_id,impression_id)
    values(p_post,p_viewer,p_impression) on conflict do nothing;
  end if;
  if not found then return post.view_count; end if;
  update public.qw_posts set view_count=view_count+1 where id=p_post returning view_count into current_count;
  return current_count;
end $$;
revoke all on function quote_wall_private.record_view(uuid,uuid,uuid) from public,anon,authenticated;
grant execute on function quote_wall_private.record_view(uuid,uuid,uuid) to service_role;

create or replace function public.qw_record_view(p_viewer uuid,p_post uuid)
returns bigint language sql security invoker set search_path='' as $$
  select quote_wall_private.record_view(p_viewer,p_post,null)
$$;
create function public.qw_record_view(p_viewer uuid,p_post uuid,p_impression uuid)
returns bigint language sql security invoker set search_path='' as $$
  select quote_wall_private.record_view(p_viewer,p_post,p_impression)
$$;
revoke all on function public.qw_record_view(uuid,uuid,uuid) from public,anon,authenticated;
grant execute on function public.qw_record_view(uuid,uuid,uuid) to service_role;

-- The Edge Function passes only author IDs from its already-filtered responses.
-- Read the two public-facing picture fields without granting access to profile rows.
create function quote_wall_private.profile_pictures(p_users uuid[])
returns table(user_id uuid,avatar_id text,photo_path text)
language sql stable security definer set search_path='' as $$
  select p.id,p.avatar_id,p.photo_path from public.profiles p where p.id=any(p_users)
$$;
revoke all on function quote_wall_private.profile_pictures(uuid[]) from public,anon,authenticated;
grant execute on function quote_wall_private.profile_pictures(uuid[]) to service_role;

create function public.qw_profile_pictures(p_users uuid[])
returns table(user_id uuid,avatar_id text,photo_path text)
language sql stable security invoker set search_path='' as $$
  select * from quote_wall_private.profile_pictures(p_users)
$$;
revoke all on function public.qw_profile_pictures(uuid[]) from public,anon,authenticated;
grant execute on function public.qw_profile_pictures(uuid[]) to service_role;

commit;
