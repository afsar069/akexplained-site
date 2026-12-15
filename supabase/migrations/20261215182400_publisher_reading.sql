begin;
-- Null means members only, including every pre-existing profile. No account-name fallback.
alter table public.qw_profiles add column if not exists public_pen_name text
  check (length(btrim(public_pen_name)) between 1 and 80);

create or replace view public.qw_public_writers with (security_invoker=true) as
 select user_id,handle,public_pen_name as display_name,bio
 from public.qw_profiles a
 where public_pen_name is not null and handle is not null and terms_version='quote-wall-v1'
 and not is_suspended and not exists(select from public.qw_deletion_guard g where g.user_id=a.user_id);
revoke all on public.qw_public_writers from public,anon,authenticated;
grant select on public.qw_public_writers to service_role;

-- For a known viewer this is strictly an additional filter on the current feed.
create or replace function public.qw_category_page(p_user uuid,p_category text,p_before timestamptz,p_before_id uuid)
returns table(id uuid,author_id uuid,handle text,display_name text,category text,theme smallint,object_path text,approved_at timestamptz)
language sql stable security invoker set search_path='' as $$
 select p.id,p.author_id,a.handle,a.display_name,p.category,p.theme,p.object_path,p.approved_at
 from public.qw_posts p join public.qw_profile_details a on a.user_id=p.author_id
 where p.category=p_category and p.status='approved' and a.terms_version='quote-wall-v1'
 and public.qw_user_visible(p_user,p_user) and public.qw_user_visible(p_user,p.author_id)
 and (p_before is null or (p.approved_at,p.id)<(p_before,p_before_id))
 order by p.approved_at desc,p.id desc limit 11
$$;

create or replace view public.qw_public_discussion with (security_invoker=true) as
 select c.id,c.post_id,c.parent_id,c.body,c.created_at,a.display_name
 from public.qw_critiques c join public.qw_public_writers a on a.user_id=c.author_id
 join public.qw_posts p on p.id=c.post_id and p.status='approved'
 join public.qw_public_writers w on w.user_id=p.author_id
 where c.status='approved' and public.qw_user_visible(p.author_id,c.author_id)
 and (c.parent_id is null or exists(
  select from public.qw_critiques r join public.qw_public_writers b on b.user_id=r.author_id
  where r.id=c.parent_id and r.post_id=c.post_id and r.status='approved' and r.parent_id is null
  and public.qw_user_visible(p.author_id,r.author_id) and public.qw_user_visible(c.author_id,r.author_id)));
revoke all on public.qw_public_discussion from public,anon,authenticated;
grant select on public.qw_public_discussion to service_role;

create or replace function public.qw_guest_page(p_category text,p_handle text,p_id uuid,p_before timestamptz,p_before_id uuid)
returns table(id uuid,author_id uuid,handle text,display_name text,category text,theme smallint,object_path text,approved_at timestamptz,word_count integer,social jsonb)
language sql stable security invoker set search_path='' as $$
 select p.id,p.author_id,a.handle,a.display_name,p.category,p.theme,p.object_path,p.approved_at,p.word_count::int,
 jsonb_build_object('views',p.view_count,
 'stars',(select count(*) from public.qw_stars s where s.post_id=p.id and public.qw_user_visible(p.author_id,s.user_id)),
 'reposts',(select count(*) from public.qw_reposts r where r.post_id=p.id and r.status='approved' and public.qw_user_visible(p.author_id,r.user_id)),
 'critiques',(select count(*) from public.qw_public_discussion c where c.post_id=p.id))
 from public.qw_posts p join public.qw_public_writers a on a.user_id=p.author_id
 where p.status='approved' and p.approved_at is not null
 and (p_category is null or p.category=p_category) and (p_handle is null or a.handle=p_handle)
 and (p_id is null or p.id=p_id)
 and (p_before is null or (p.approved_at,p.id)<(p_before,p_before_id))
 order by p.approved_at desc,p.id desc limit 11
$$;
revoke all on function public.qw_guest_page(text,text,uuid,timestamptz,uuid),public.qw_category_page(uuid,text,timestamptz,uuid) from public,anon,authenticated;
grant execute on function public.qw_guest_page(text,text,uuid,timestamptz,uuid),public.qw_category_page(uuid,text,timestamptz,uuid) to service_role;
commit;
