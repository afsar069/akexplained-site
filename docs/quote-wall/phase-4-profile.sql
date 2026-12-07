-- Phase 4 REVIEW DRAFT. Apply after phases 1–3 in isolated staging.
begin;
-- Only one read watermark per literary user; no duplicate notification content.
create table public.qw_notification_state (
 user_id uuid primary key references public.qw_profiles(user_id) on delete cascade,
 seen_through timestamptz not null
);
alter table public.qw_notification_state enable row level security;
revoke all on table public.qw_notification_state from public,anon,authenticated;
grant select,insert,update,delete on table public.qw_notification_state to service_role;

-- Approval time is the event time, not when an unreviewed draft was submitted.
alter table public.qw_critiques add column approved_at timestamptz;
alter table public.qw_reposts add column approved_at timestamptz;
update public.qw_critiques set approved_at=created_at where status='approved';
update public.qw_reposts set approved_at=created_at where status='approved';
create function public.qw_set_approval_time() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if new.status='approved' then
   if tg_op='INSERT' then new.approved_at=now();
   elsif old.status is distinct from 'approved' then new.approved_at=now();
   else new.approved_at=old.approved_at; end if;
 else new.approved_at=null; end if;
 return new;
end $$;
revoke all on function public.qw_set_approval_time() from public,anon,authenticated;
grant execute on function public.qw_set_approval_time() to service_role;
create trigger qw_critique_approval_time before insert or update on public.qw_critiques for each row execute function public.qw_set_approval_time();
create trigger qw_repost_approval_time before insert or update on public.qw_reposts for each row execute function public.qw_set_approval_time();

create function public.qw_writer_posts(p_viewer uuid,p_target uuid,p_before timestamptz default null,p_before_id uuid default null)
returns table(id uuid,author_id uuid,handle text,display_name text,category text,theme smallint,object_path text,approved_at timestamptz)
language sql stable security invoker set search_path='' as $$
 select p.id,p.author_id,a.handle,a.display_name,p.category,p.theme,p.object_path,p.approved_at
 from public.qw_posts p join public.qw_profiles a on a.user_id=p.author_id
 where p.author_id=p_target and p.status='approved' and public.qw_user_visible(p_viewer,p_target)
 and public.qw_user_visible(p_viewer,p_viewer)
 and ((p_before is null and p_before_id is null) or (p.approved_at,p.id)<(p_before,p_before_id))
 order by p.approved_at desc,p.id desc limit 11
$$;
create function public.qw_network(p_viewer uuid,p_target uuid,p_kind text,p_offset integer default 0)
returns table(user_id uuid,handle text,display_name text,following boolean)
language sql stable security invoker set search_path='' as $$
 select a.user_id,a.handle,a.display_name,exists(select 1 from public.qw_follows f where f.follower_id=p_viewer and f.followed_id=a.user_id)
 from public.qw_follows n join public.qw_profiles a on a.user_id=case when p_kind='followers' then n.follower_id else n.followed_id end
 where ((p_kind='followers' and n.followed_id=p_target) or (p_kind='following' and n.follower_id=p_target))
 and public.qw_user_visible(p_viewer,p_viewer) and public.qw_user_visible(p_viewer,p_target)
 and public.qw_user_visible(p_viewer,a.user_id)
 order by n.created_at desc,a.user_id offset greatest(p_offset,0) limit 31
$$;
create function public.qw_find_writers(p_viewer uuid,p_query text,p_offset integer default 0)
returns table(user_id uuid,handle text,display_name text)
language sql stable security invoker set search_path='' as $$
 select a.user_id,a.handle,a.display_name from public.qw_profiles a
 where public.qw_user_visible(p_viewer,p_viewer) and public.qw_user_visible(p_viewer,a.user_id)
 and (strpos(lower(a.handle),lower(p_query))>0 or strpos(lower(a.display_name),lower(p_query))>0)
 order by a.handle,a.user_id offset greatest(p_offset,0) limit 31
$$;
create function public.qw_activity(p_viewer uuid)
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
 select e.event_key,e.kind,e.actor_id,a.handle,a.display_name,e.post_id,e.happened_at,
 e.happened_at>coalesce((select seen_through from public.qw_notification_state where user_id=p_viewer),'-infinity'::timestamptz)
 from events e join public.qw_profiles a on a.user_id=e.actor_id
 where e.actor_id<>p_viewer and e.happened_at is not null and e.happened_at>=now()-interval '90 days'
 and public.qw_user_visible(p_viewer,p_viewer) and public.qw_user_visible(p_viewer,e.actor_id)
 and (e.post_id is null or public.qw_post_visible(p_viewer,e.post_id))
 order by e.happened_at desc,e.event_key desc limit 50
$$;
-- Mark only through the timestamp of the displayed snapshot; never move backwards.
create function public.qw_mark_activity(p_viewer uuid,p_through timestamptz)
returns void language sql security invoker set search_path='' as $$
 insert into public.qw_notification_state(user_id,seen_through)
 select p_viewer,least(p_through,now()) where public.qw_user_visible(p_viewer,p_viewer)
 on conflict(user_id) do update set seen_through=greatest(public.qw_notification_state.seen_through,excluded.seen_through)
$$;
revoke all on function public.qw_writer_posts(uuid,uuid,timestamptz,uuid),public.qw_network(uuid,uuid,text,integer),public.qw_find_writers(uuid,text,integer),public.qw_activity(uuid),public.qw_mark_activity(uuid,timestamptz) from public,anon,authenticated;
grant execute on function public.qw_writer_posts(uuid,uuid,timestamptz,uuid),public.qw_network(uuid,uuid,text,integer),public.qw_find_writers(uuid,text,integer),public.qw_activity(uuid),public.qw_mark_activity(uuid,timestamptz) to service_role;
commit;
