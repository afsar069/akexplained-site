-- Disposable PostgreSQL only; tests real Quote Wall SQL with synthetic auth/storage metadata.
\set ON_ERROR_STOP on
begin;
insert into auth.users(id) values ('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002');
set local role service_role;
do $$
declare
 a uuid:='00000000-0000-4000-8000-000000000001';
 b uuid:='00000000-0000-4000-8000-000000000002';
 p uuid:='10000000-0000-4000-8000-000000000001';
 c uuid:='20000000-0000-4000-8000-000000000001';
 rep uuid:='20000000-0000-4000-8000-000000000002';
 r uuid; r2 uuid; rejected boolean; n integer; i integer; reserved public.qw_posts;
begin
 insert into public.qw_profiles(user_id,handle,display_name,terms_version) values(a,'demo_a','Demo A','quote-wall-v1'),(b,'demo_b','Demo B','quote-wall-v1');
 reserved:=public.qw_reserve_post(a,p,'quote',0::smallint,300);
 if reserved.status<>'uploading' or reserved.object_path<>a::text||'/'||p::text||'.json' then raise exception 'Reservation failed';end if;
 reserved:=public.qw_reserve_post(a,p,'quote',0::smallint,300);
 if (select count(*) from public.qw_posts where author_id=a)<>1 then raise exception 'Duplicate reservation';end if;
 for i in 2..5 loop perform public.qw_reserve_post(a,gen_random_uuid(),'poem',0::smallint,350); end loop;
 rejected:=false;
 begin perform public.qw_reserve_post(a,gen_random_uuid(),'quote',0::smallint,1); exception when sqlstate 'P0001' then rejected:=true;end;
 if not rejected then raise exception 'Sixth post was accepted';end if;
 if exists(select 1 from public.qw_feed(b)) then raise exception 'Unapproved post leaked';end if;
 update public.qw_posts set status='approved',approved_at=now() where id=p;
 if (select count(*) from public.qw_feed(b))<>1 then raise exception 'Approved feed failed';end if;
 insert into public.qw_follows(follower_id,followed_id) values(b,a);
 if (select count(*) from public.qw_feed(b,null,null,'following'))<>1 then raise exception 'Following feed failed';end if;
 insert into public.qw_stars(post_id,user_id) values(p,b);
 if (public.qw_social_counts(b,p)->>'stars')::int<>1 then raise exception 'Star count failed';end if;
 if (public.qw_profile_counts(a,a)->>'followers')::int<>1 then raise exception 'Follower count failed';end if;
 perform public.qw_add_critique(b,p,c,null,'Thoughtful critique');
 if exists(select 1 from public.qw_list_critiques(a,p)) then raise exception 'Unapproved critique leaked';end if;
 update public.qw_critiques set status='approved' where id=c;
 perform public.qw_add_critique(a,p,rep,c,'A thoughtful reply');
 update public.qw_critiques set status='approved' where id=rep;
 if (select count(*) from public.qw_list_critiques(a,p))<>2 then raise exception 'Reply visibility failed';end if;
 rejected:=false;
 begin perform public.qw_add_critique(b,p,gen_random_uuid(),rep,'Nested reply'); exception when insufficient_privilege then rejected:=true;end;
 if not rejected then raise exception 'Nested reply accepted';end if;
 insert into public.qw_reposts(post_id,user_id,thoughts,status) values(p,b,'','approved');
 if not exists(select 1 from public.qw_activity(a) where kind='repost' and is_unread) then raise exception 'Repost activity missing';end if;
 perform public.qw_mark_activity(a,now());
 if exists(select 1 from public.qw_activity(a) where is_unread) then raise exception 'Read marker failed';end if;
 r:=public.qw_add_report(b,'other','Fixture report',p);
 r2:=public.qw_add_report(b,'other','Duplicate',p);
 if r is distinct from r2 then raise exception 'Report dedup failed';end if;
 perform public.qw_set_block(a,b,true);
 if public.qw_post_visible(b,p) or exists(select 1 from public.qw_feed(b)) or exists(select 1 from public.qw_activity(a)) then raise exception 'Block privacy failed';end if;
 if exists(select 1 from public.qw_follows where follower_id=b and followed_id=a) then raise exception 'Block did not remove follow';end if;
 perform public.qw_set_block(a,b,false);
 for i in 1..120 loop if not public.qw_take_request(b) then raise exception 'Rate limit early';end if; end loop;
 if public.qw_take_request(b) then raise exception 'Rate limit failed';end if;
 perform public.qw_begin_account_deletion(a);
 if public.qw_post_visible(b,p) then raise exception 'Deleted account remains visible';end if;
 if (select count(*) from public.qw_storage_cleanup where object_path like a::text||'/%')<>5 then raise exception 'Deletion cleanup paths missing';end if;
 if public.qw_take_request(a) then raise exception 'Deletion guard failed';end if;
 raise notice 'Quote Wall behavioral SQL assertions passed';
end $$;
reset role;
delete from auth.users where id='00000000-0000-4000-8000-000000000001';
do $$ begin
 if exists(select 1 from public.qw_posts where author_id='00000000-0000-4000-8000-000000000001') then raise exception 'Cascade failed';end if;
 if not exists(select 1 from public.qw_storage_cleanup) then raise exception 'Cleanup queue lost on cascade';end if;
end $$;
rollback;
