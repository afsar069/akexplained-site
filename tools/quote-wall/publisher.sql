-- Isolated test database only. Readers never acquire direct grants.
begin;
insert into auth.users(id) values ('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002');
set local role service_role;
do $$
declare
 a uuid:='00000000-0000-4000-8000-000000000001';
 b uuid:='00000000-0000-4000-8000-000000000002';
 p uuid:=gen_random_uuid(); c uuid:=gen_random_uuid(); r uuid:=gen_random_uuid();
begin
 perform public.qw_save_writer(a,'writer_a','Private A','',true);
 perform public.qw_save_writer(b,'writer_b','Private B','',true);
 perform public.qw_reserve_post(a,p,'poem',1::smallint,1);
 perform public.qw_publish_post(a,p);
 if exists(select from public.qw_guest_page(null,null,null,null,null)) then raise exception 'Missing public permission';end if;
 update public.qw_profiles set public_pen_name='Public A' where user_id=a;
 if (select count(*) from public.qw_guest_page('poem',null,null,null,null) where display_name='Public A')<>1 then raise exception 'Public poem missing';end if;
 if exists(select from public.qw_guest_page('quote',null,null,null,null)) then raise exception 'Category';end if;
 perform public.qw_add_critique(b,p,c,null,'Comment');
 perform public.qw_add_critique(a,p,r,c,'Reply');
 if exists(select from public.qw_public_discussion) then raise exception 'Private comment or reply';end if;
 update public.qw_profiles set public_pen_name='Public B' where user_id=b;
 if (select count(*) from public.qw_public_discussion)<>2 then raise exception 'Public discussion';end if;
 update public.qw_critiques set status='removed' where id=c;
 if exists(select from public.qw_public_discussion) then raise exception 'Removed parent';end if;
 perform public.qw_set_block(a,b,true);
 if exists(select from public.qw_category_page(b,'poem',null,null)) then raise exception 'Blocked';end if;
 update public.qw_profiles set is_suspended=true where user_id=a;
 if exists(select from public.qw_guest_page(null,null,p,null,null)) then raise exception 'Suspended author';end if;
 update public.qw_profiles set is_suspended=false where user_id=a;
 update public.qw_posts set status='removed' where id=p;
 if exists(select from public.qw_guest_page(null,null,p,null,null)) then raise exception 'Removed';end if;
end $$;
rollback;
