-- Phase 3 review draft. Apply after foundation and phase 2 in isolated staging.
begin;
create function public.qw_user_visible(p_viewer uuid,p_target uuid)
returns boolean language sql stable security invoker set search_path='' as $$
 select exists(select 1 from public.qw_profiles where user_id=p_target and not is_suspended and terms_version='quote-wall-v1')
 and not exists(select 1 from public.qw_blocks where
 (blocker_id=p_viewer and blocked_id=p_target) or (blocker_id=p_target and blocked_id=p_viewer))
$$;
create function public.qw_post_visible(p_viewer uuid,p_post uuid)
returns boolean language sql stable security invoker set search_path='' as $$
 select exists(select 1 from public.qw_posts p where p.id=p_post and p.status='approved'
 and public.qw_user_visible(p_viewer,p.author_id))
$$;
create function public.qw_social_counts(p_viewer uuid,p_post uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
 select case when public.qw_post_visible(p_viewer,p_post) then jsonb_build_object(
 'stars',(select count(*) from public.qw_stars s where s.post_id=p_post and public.qw_user_visible(p_viewer,s.user_id)),
 'starred',exists(select 1 from public.qw_stars s where s.post_id=p_post and s.user_id=p_viewer),
 'critiques',(select count(*) from public.qw_critiques c where c.post_id=p_post and c.status='approved' and public.qw_user_visible(p_viewer,c.author_id) and (c.parent_id is null or exists(select 1 from public.qw_critiques parent where parent.id=c.parent_id and parent.status='approved' and public.qw_user_visible(p_viewer,parent.author_id)))),
 'views',(select view_count from public.qw_posts where id=p_post),
 'latest_comment',(select jsonb_build_object('id',c.id,'author_id',c.author_id,'display_name',a.display_name,'handle',a.handle,'body',c.body) from public.qw_critiques c join public.qw_profiles a on a.user_id=c.author_id where c.post_id=p_post and c.status='approved' and c.parent_id is null and public.qw_user_visible(p_viewer,c.author_id) order by c.created_at desc,c.id desc limit 1),
 'reposts',(select count(*) from public.qw_reposts r where r.post_id=p_post and r.status='approved' and public.qw_user_visible(p_viewer,r.user_id)),
 'repost_status',(select r.status from public.qw_reposts r where r.post_id=p_post and r.user_id=p_viewer),
 'following',exists(select 1 from public.qw_follows f join public.qw_posts p on p.author_id=f.followed_id where p.id=p_post and f.follower_id=p_viewer)
 ) else null end
$$;
create function public.qw_profile_counts(p_viewer uuid,p_target uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
 select case when public.qw_user_visible(p_viewer,p_target) then jsonb_build_object(
 'posts',(select count(*) from public.qw_posts p where p.author_id=p_target and p.status='approved'),
 'stars',(select count(*) from public.qw_stars s join public.qw_posts p on p.id=s.post_id where p.author_id=p_target and p.status='approved' and public.qw_user_visible(p_viewer,s.user_id)),
 'followers',(select count(*) from public.qw_follows f where f.followed_id=p_target and public.qw_user_visible(p_viewer,f.follower_id)),
 'following',(select count(*) from public.qw_follows f where f.follower_id=p_target and public.qw_user_visible(p_viewer,f.followed_id)),
 'critiques',(select count(*) from public.qw_critiques c where c.author_id=p_target and c.status='approved' and c.parent_id is null and public.qw_post_visible(p_viewer,c.post_id)),
 'reposts',(select count(*) from public.qw_reposts r where r.user_id=p_target and r.status='approved' and public.qw_post_visible(p_viewer,r.post_id))
 ) else null end
$$;
create function public.qw_list_critiques(p_viewer uuid,p_post uuid,p_offset integer default 0)
returns table(id uuid,author_id uuid,handle text,display_name text,parent_id uuid,body text,created_at timestamptz,stars bigint,starred boolean)
language sql stable security invoker set search_path='' as $$
 select c.id,c.author_id,a.handle,a.display_name,c.parent_id,c.body,c.created_at,
 (select count(*) from public.qw_critique_stars s where s.critique_id=c.id and public.qw_user_visible(p_viewer,s.user_id)),
 exists(select 1 from public.qw_critique_stars s where s.critique_id=c.id and s.user_id=p_viewer)
 from public.qw_critiques c join public.qw_profiles a on a.user_id=c.author_id
 where c.post_id=p_post and c.status='approved' and public.qw_post_visible(p_viewer,p_post)
 and public.qw_user_visible(p_viewer,c.author_id)
 and (c.parent_id is null or exists(select 1 from public.qw_critiques parent where parent.id=c.parent_id and parent.status='approved' and parent.parent_id is null and public.qw_user_visible(p_viewer,parent.author_id)))
 order by c.created_at,c.id offset greatest(p_offset,0) limit 31
$$;
-- Serialize per-user text submissions. A block or removal is rechecked on the next read;
-- mutation/read races and all rate limits are part of staging verification.
create function public.qw_add_critique(p_user uuid,p_post uuid,p_id uuid,p_parent uuid,p_body text)
returns uuid language plpgsql security invoker set search_path='' as $$
declare prior public.qw_critiques;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text, 1));
 if not public.qw_user_visible(p_user,p_user) or not public.qw_post_visible(p_user,p_post) then raise exception 'Not available' using errcode='42501'; end if;
 if p_parent is not null and not exists(select 1 from public.qw_critiques c where c.id=p_parent and c.post_id=p_post and c.parent_id is null and c.status='approved' and public.qw_user_visible(p_user,c.author_id)) then raise exception 'Reply unavailable' using errcode='42501'; end if;
 select * into prior from public.qw_critiques where id=p_id;
 if found then
   if prior.author_id<>p_user or prior.post_id<>p_post or prior.parent_id is distinct from p_parent or prior.body<>p_body then raise exception 'Submission conflict' using errcode='23505';end if;
   return prior.id;
 end if;
 if (select count(*) from public.qw_critiques where author_id=p_user and created_at>=now()-interval '24 hours')>=30 then raise exception 'Daily critique limit' using errcode='P0001';end if;
 insert into public.qw_critiques(id,post_id,author_id,parent_id,body,status) values(p_id,p_post,p_user,p_parent,p_body,'approved');
 return p_id;
end $$;
create function public.qw_set_block(p_user uuid,p_target uuid,p_enabled boolean)
returns void language plpgsql security invoker set search_path='' as $$
begin
 if p_user=p_target then raise exception 'Cannot block yourself' using errcode='22023';end if;
 if p_enabled then
   insert into public.qw_blocks(blocker_id,blocked_id) values(p_user,p_target) on conflict do nothing;
   delete from public.qw_follows where (follower_id=p_user and followed_id=p_target) or (follower_id=p_target and followed_id=p_user);
 else delete from public.qw_blocks where blocker_id=p_user and blocked_id=p_target; end if;
end $$;
revoke all on function public.qw_user_visible(uuid,uuid),public.qw_post_visible(uuid,uuid),public.qw_social_counts(uuid,uuid),public.qw_profile_counts(uuid,uuid),public.qw_list_critiques(uuid,uuid,integer),public.qw_add_critique(uuid,uuid,uuid,uuid,text),public.qw_set_block(uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function public.qw_user_visible(uuid,uuid),public.qw_post_visible(uuid,uuid),public.qw_social_counts(uuid,uuid),public.qw_profile_counts(uuid,uuid),public.qw_list_critiques(uuid,uuid,integer),public.qw_add_critique(uuid,uuid,uuid,uuid,text),public.qw_set_block(uuid,uuid,boolean) to service_role;
commit;
