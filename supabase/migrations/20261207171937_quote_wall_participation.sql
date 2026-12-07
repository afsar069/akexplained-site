-- Quote Wall participation release. Apply after phase-5-hardening.sql.
begin;
-- Keep literary handles separate from the account name. Rows with no handle
-- support participation without claiming the user accepted writer terms.
alter table public.qw_profiles
  alter column handle drop not null,
  alter column display_name drop not null,
  alter column terms_version drop not null,
  alter column terms_accepted_at drop not null,
  add constraint qw_writer_terms check (
    (handle is null and terms_version is null and terms_accepted_at is null)
    or (handle is not null and terms_version is not null and terms_accepted_at is not null)
  );

-- Keep an explicitly saved account name. Recover the literary name if there was no account name.
insert into public.profiles as p (id, display_name)
select user_id, display_name from public.qw_profiles where nullif(btrim(display_name), '') is not null
on conflict (id) do update set display_name=excluded.display_name
where nullif(btrim(p.display_name), '') is null;

create schema quote_wall_private;
revoke all on schema quote_wall_private from public,anon,authenticated;
grant usage on schema quote_wall_private to service_role;

create function quote_wall_private.account_name(p_user uuid)
returns text language sql stable security definer set search_path='' as $$
  select coalesce(nullif(btrim(p.display_name), ''),
    nullif(btrim(u.raw_user_meta_data->>'display_name'), ''),
    nullif(btrim(u.raw_user_meta_data->>'name'), ''),
    nullif(split_part(u.email, '@', 1), ''), 'Reader')
  from auth.users u left join public.profiles p on p.id=u.id where u.id=p_user
$$;
revoke all on function quote_wall_private.account_name(uuid) from public,anon,authenticated;
grant execute on function quote_wall_private.account_name(uuid) to service_role;

create view public.qw_profile_details with (security_invoker=true) as
  select user_id,handle,quote_wall_private.account_name(user_id) as display_name,bio,terms_version,is_suspended
  from public.qw_profiles;
revoke all on table public.qw_profile_details from public,anon,authenticated;
grant select on table public.qw_profile_details to service_role;

create function public.qw_ensure_reader(p_user uuid)
returns void language sql security invoker set search_path='' as $$
  insert into public.qw_profiles(user_id,terms_accepted_at)
  values(p_user,null) on conflict(user_id) do nothing
$$;
revoke all on function public.qw_ensure_reader(uuid) from public,anon,authenticated;
grant execute on function public.qw_ensure_reader(uuid) to service_role;

create function quote_wall_private.save_writer(p_user uuid,p_handle text,p_name text,p_bio text,p_join boolean)
returns void language plpgsql security definer set search_path='' as $$
declare current_profile public.qw_profiles;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_user::text,0));
  select * into current_profile from public.qw_profiles where user_id=p_user for update;
  if current_profile.is_suspended or exists(select 1 from public.qw_deletion_guard where user_id=p_user) then
    raise exception 'Profile unavailable' using errcode='42501';
  end if;
  if p_handle is null or p_handle !~ '^[a-z0-9_]{3,30}$' or p_name is null or char_length(btrim(p_name)) not between 1 and 80 then
    raise exception 'Invalid profile details' using errcode='22023';
  end if;
  if p_join then
    if current_profile.handle is not null then raise exception 'Profile already exists' using errcode='P0001'; end if;
    insert into public.qw_profiles(user_id,handle,bio,terms_version,terms_accepted_at)
    values(p_user,p_handle,coalesce(p_bio,''),'quote-wall-v1',now())
    on conflict(user_id) do update set handle=excluded.handle,bio=excluded.bio,
      terms_version=excluded.terms_version,terms_accepted_at=excluded.terms_accepted_at;
  else
    if current_profile.handle is null or current_profile.terms_version is distinct from 'quote-wall-v1' then
      raise exception 'Literary profile required' using errcode='42501';
    end if;
    update public.qw_profiles set handle=p_handle where user_id=p_user;
  end if;
  insert into public.profiles(id,display_name) values(p_user,btrim(p_name))
  on conflict(id) do update set display_name=excluded.display_name;
end $$;
revoke all on function quote_wall_private.save_writer(uuid,text,text,text,boolean) from public,anon,authenticated;
grant execute on function quote_wall_private.save_writer(uuid,text,text,text,boolean) to service_role;

create function public.qw_save_writer(p_user uuid,p_handle text,p_name text,p_bio text,p_join boolean)
returns void language sql security invoker set search_path='' as $$
  select quote_wall_private.save_writer(p_user,p_handle,p_name,p_bio,p_join)
$$;
revoke all on function public.qw_save_writer(uuid,text,text,text,boolean) from public,anon,authenticated;
grant execute on function public.qw_save_writer(uuid,text,text,text,boolean) to service_role;

create or replace function public.qw_user_visible(p_viewer uuid,p_target uuid)
returns boolean language sql stable security invoker set search_path='' as $$
  select not exists(select 1 from public.qw_deletion_guard where user_id=p_target)
    and (exists(select 1 from public.qw_profiles where user_id=p_target and not is_suspended
                and (handle is null or terms_version='quote-wall-v1'))
      or (p_viewer=p_target and not exists(select 1 from public.qw_profiles where user_id=p_target)))
    and not exists(select 1 from public.qw_blocks where
      (blocker_id=p_viewer and blocked_id=p_target) or (blocker_id=p_target and blocked_id=p_viewer))
$$;

-- Keep the existing count, but count at most one new view per reader and post.
create table public.qw_post_views (
  post_id uuid not null references public.qw_posts(id) on delete cascade,
  viewer_id uuid not null references auth.users(id) on delete cascade,
  primary key(post_id,viewer_id)
);
create index qw_post_views_viewer_idx on public.qw_post_views(viewer_id);
alter table public.qw_post_views enable row level security;
revoke all on public.qw_post_views from public,anon,authenticated;
grant select,insert on public.qw_post_views to service_role;

create or replace function public.qw_record_view(p_viewer uuid,p_post uuid)
returns bigint language plpgsql security invoker set search_path='' as $$
declare post public.qw_posts; current_count bigint;
begin
  if not public.qw_user_visible(p_viewer,p_viewer) or not public.qw_post_visible(p_viewer,p_post) then
    raise exception 'Post unavailable' using errcode='42501';
  end if;
  select * into post from public.qw_posts where id=p_post and status='approved' for update;
  if not found then raise exception 'Post unavailable' using errcode='42501'; end if;
  if post.author_id=p_viewer then return post.view_count; end if;
  insert into public.qw_post_views(post_id,viewer_id) values(p_post,p_viewer) on conflict do nothing;
  if not found then return post.view_count; end if;
  update public.qw_posts set view_count=view_count+1 where id=p_post returning view_count into current_count;
  return current_count;
end $$;

create or replace function public.qw_feed(p_user uuid,p_before timestamptz default null,p_before_id uuid default null,p_mode text default 'all')
returns table(id uuid, author_id uuid, handle text, display_name text, category text, theme smallint, object_path text, approved_at timestamptz)
language sql stable security invoker set search_path='' as $$
  select p.id,p.author_id,a.handle,quote_wall_private.account_name(a.user_id),p.category,p.theme,p.object_path,p.approved_at
  from public.qw_posts p join public.qw_profiles a on a.user_id=p.author_id
  where p.status='approved' and not a.is_suspended and a.terms_version='quote-wall-v1'
    and public.qw_user_visible(p_user,p_user)
    and not exists(select 1 from public.qw_blocks b where
      (b.blocker_id=p_user and b.blocked_id=p.author_id) or (b.blocker_id=p.author_id and b.blocked_id=p_user))
    and (p_mode='all' or (p_mode='following' and exists(select 1 from public.qw_follows f where f.follower_id=p_user and f.followed_id=p.author_id)))
    and ((p_before is null and p_before_id is null) or (p.approved_at,p.id)<(p_before,p_before_id))
  order by p.approved_at desc,p.id desc limit 11
$$;

create or replace function public.qw_social_counts(p_viewer uuid,p_post uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
 select case when public.qw_post_visible(p_viewer,p_post) then jsonb_build_object(
 'stars',(select count(*) from public.qw_stars s where s.post_id=p_post and public.qw_user_visible(p_viewer,s.user_id)),
 'starred',exists(select 1 from public.qw_stars s where s.post_id=p_post and s.user_id=p_viewer),
 'critiques',(select count(*) from public.qw_critiques c where c.post_id=p_post and c.status='approved' and public.qw_user_visible(p_viewer,c.author_id) and (c.parent_id is null or exists(select 1 from public.qw_critiques parent where parent.id=c.parent_id and parent.status='approved' and public.qw_user_visible(p_viewer,parent.author_id)))),
 'views',(select view_count from public.qw_posts where id=p_post),
 'latest_comment',(select jsonb_build_object('id',c.id,'author_id',c.author_id,'display_name',quote_wall_private.account_name(a.user_id),'handle',a.handle,'body',c.body) from public.qw_critiques c join public.qw_profiles a on a.user_id=c.author_id where c.post_id=p_post and c.status='approved' and c.parent_id is null and public.qw_user_visible(p_viewer,c.author_id) order by c.created_at desc,c.id desc limit 1),
 'reposts',(select count(*) from public.qw_reposts r where r.post_id=p_post and r.status='approved' and public.qw_user_visible(p_viewer,r.user_id)),
 'repost_status',(select r.status from public.qw_reposts r where r.post_id=p_post and r.user_id=p_viewer),
 'following',exists(select 1 from public.qw_follows f join public.qw_posts p on p.author_id=f.followed_id where p.id=p_post and f.follower_id=p_viewer)
 ) else null end
$$;

create or replace function public.qw_list_critiques(p_viewer uuid,p_post uuid,p_offset integer default 0)
returns table(id uuid,author_id uuid,handle text,display_name text,parent_id uuid,body text,created_at timestamptz,stars bigint,starred boolean)
language sql stable security invoker set search_path='' as $$
 select c.id,c.author_id,a.handle,quote_wall_private.account_name(a.user_id),c.parent_id,c.body,c.created_at,
 (select count(*) from public.qw_critique_stars s where s.critique_id=c.id and public.qw_user_visible(p_viewer,s.user_id)),
 exists(select 1 from public.qw_critique_stars s where s.critique_id=c.id and s.user_id=p_viewer)
 from public.qw_critiques c join public.qw_profiles a on a.user_id=c.author_id
 where c.post_id=p_post and c.status='approved' and public.qw_post_visible(p_viewer,p_post)
 and public.qw_user_visible(p_viewer,c.author_id)
 and (c.parent_id is null or exists(select 1 from public.qw_critiques parent where parent.id=c.parent_id and parent.status='approved' and parent.parent_id is null and public.qw_user_visible(p_viewer,parent.author_id)))
 order by c.created_at,c.id offset greatest(p_offset,0) limit 31
$$;

create or replace function public.qw_writer_posts(p_viewer uuid,p_target uuid,p_before timestamptz default null,p_before_id uuid default null)
returns table(id uuid,author_id uuid,handle text,display_name text,category text,theme smallint,object_path text,approved_at timestamptz)
language sql stable security invoker set search_path='' as $$
 select p.id,p.author_id,a.handle,quote_wall_private.account_name(a.user_id),p.category,p.theme,p.object_path,p.approved_at
 from public.qw_posts p join public.qw_profiles a on a.user_id=p.author_id
 where p.author_id=p_target and p.status='approved' and public.qw_user_visible(p_viewer,p_target)
 and public.qw_user_visible(p_viewer,p_viewer)
 and ((p_before is null and p_before_id is null) or (p.approved_at,p.id)<(p_before,p_before_id))
 order by p.approved_at desc,p.id desc limit 11
$$;

create or replace function public.qw_network(p_viewer uuid,p_target uuid,p_kind text,p_offset integer default 0)
returns table(user_id uuid,handle text,display_name text,following boolean)
language sql stable security invoker set search_path='' as $$
 select a.user_id,a.handle,quote_wall_private.account_name(a.user_id),exists(select 1 from public.qw_follows f where f.follower_id=p_viewer and f.followed_id=a.user_id)
 from public.qw_follows n join public.qw_profiles a on a.user_id=case when p_kind='followers' then n.follower_id else n.followed_id end
 where ((p_kind='followers' and n.followed_id=p_target) or (p_kind='following' and n.follower_id=p_target))
 and public.qw_user_visible(p_viewer,p_viewer) and public.qw_user_visible(p_viewer,p_target)
 and public.qw_user_visible(p_viewer,a.user_id)
 order by n.created_at desc,a.user_id offset greatest(p_offset,0) limit 31
$$;

create or replace function public.qw_find_writers(p_viewer uuid,p_query text,p_offset integer default 0)
returns table(user_id uuid,handle text,display_name text)
language sql stable security invoker set search_path='' as $$
 select a.user_id,a.handle,quote_wall_private.account_name(a.user_id) from public.qw_profiles a
 where a.handle is not null and public.qw_user_visible(p_viewer,p_viewer) and public.qw_user_visible(p_viewer,a.user_id)
 and (strpos(lower(a.handle),lower(p_query))>0 or strpos(lower(quote_wall_private.account_name(a.user_id)),lower(p_query))>0)
 order by a.handle,a.user_id offset greatest(p_offset,0) limit 31
$$;

create or replace function public.qw_activity(p_viewer uuid)
returns table(event_key text,kind text,actor_id uuid,handle text,display_name text,post_id uuid,happened_at timestamptz,is_unread boolean)
language sql stable security invoker set search_path='' as $$
 with events as (
   select 'follow:'||f.follower_id::text event_key,'follow'::text kind,f.follower_id actor_id,null::uuid post_id,f.created_at happened_at
     from public.qw_follows f where f.followed_id=p_viewer
   union all
   select 'star:'||s.post_id::text||':'||s.user_id::text,'star',s.user_id,s.post_id,s.created_at
     from public.qw_stars s join public.qw_posts p on p.id=s.post_id where p.author_id=p_viewer and p.status='approved'
   union all
   select 'critique:'||c.id::text,'critique',c.author_id,c.post_id,c.approved_at
     from public.qw_critiques c join public.qw_posts p on p.id=c.post_id where p.author_id=p_viewer and p.status='approved' and c.status='approved' and c.parent_id is null
   union all
   select 'reply:'||c.id::text,'reply',c.author_id,c.post_id,c.approved_at
     from public.qw_critiques c join public.qw_critiques parent on parent.id=c.parent_id
     where parent.author_id=p_viewer and parent.status='approved' and c.status='approved'
   union all
   select 'critique_star:'||s.critique_id::text||':'||s.user_id::text,'critique_star',s.user_id,c.post_id,s.created_at
     from public.qw_critique_stars s join public.qw_critiques c on c.id=s.critique_id
     where c.author_id=p_viewer and c.status='approved'
       and (c.parent_id is null or exists(select 1 from public.qw_critiques parent where parent.id=c.parent_id and parent.status='approved' and public.qw_user_visible(p_viewer,parent.author_id)))
   union all
   select 'repost:'||r.post_id::text||':'||r.user_id::text,'repost',r.user_id,r.post_id,r.approved_at
     from public.qw_reposts r join public.qw_posts p on p.id=r.post_id where p.author_id=p_viewer and r.status='approved' and p.status='approved'
 )
 select e.event_key,e.kind,e.actor_id,a.handle,quote_wall_private.account_name(a.user_id),e.post_id,e.happened_at,
 e.happened_at>coalesce((select seen_through from public.qw_notification_state where user_id=p_viewer),'-infinity'::timestamptz)
 from events e join public.qw_profiles a on a.user_id=e.actor_id
 where e.actor_id<>p_viewer and e.happened_at is not null and e.happened_at>=now()-interval '90 days'
 and public.qw_user_visible(p_viewer,p_viewer) and public.qw_user_visible(p_viewer,e.actor_id)
 and (e.post_id is null or public.qw_post_visible(p_viewer,e.post_id))
 order by e.happened_at desc,e.event_key desc limit 50
$$;

commit;
