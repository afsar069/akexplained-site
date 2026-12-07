-- REVIEW DRAFT ONLY: test in a local/staging project before applying as a migration.
-- No existing MCQ, auth, profiles or avatar policies are changed.
begin;
create function public.qw_word_count(value text) returns integer
language sql immutable strict security invoker set search_path = ''
as $$ select case when btrim(regexp_replace(value,'[[:space:]]+',' ','g'))='' then 0 else cardinality(regexp_split_to_array(btrim(regexp_replace(value,'[[:space:]]+',' ','g')),' ')) end $$;
revoke all on function public.qw_word_count(text) from public, anon, authenticated;
grant execute on function public.qw_word_count(text) to service_role;

create table public.qw_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 handle text not null unique check(handle ~ '^[a-z0-9_]{3,30}$'),
 display_name text not null check(char_length(display_name) between 1 and 80),
 bio text not null default '' check(public.qw_word_count(bio)<=300 and octet_length(bio)<=12288),
 terms_version text not null check(char_length(terms_version) between 1 and 40),
 terms_accepted_at timestamptz not null default now(),
 is_suspended boolean not null default false, created_at timestamptz not null default now()
);
create table public.qw_posts (
 id uuid primary key default gen_random_uuid(),
 author_id uuid not null references public.qw_profiles(user_id) on delete cascade,
 category text not null check(category in ('quote','poem')),
 theme smallint not null default 0 check(theme between 0 and 5),
 view_count bigint not null default 0 check(view_count>=0),
 word_count integer not null check((category='quote' and word_count between 1 and 300) or (category='poem' and word_count between 1 and 350)),
 object_path text generated always as (author_id::text || '/' || id::text || '.json') stored unique,
 status text not null default 'uploading' check(status in ('uploading','pending','approved','rejected','removed')),
 created_at timestamptz not null default now(), reviewed_at timestamptz,
 reviewed_by uuid references auth.users(id) on delete set null, approved_at timestamptz,
 check(status<>'approved' or approved_at is not null)
);
create index qw_posts_feed on public.qw_posts(approved_at desc,id desc) where status='approved';
create index qw_posts_author on public.qw_posts(author_id,created_at desc);
create index qw_posts_moderation on public.qw_posts(status,created_at);

create table public.qw_stars (
 post_id uuid not null references public.qw_posts(id) on delete cascade,
 user_id uuid not null references public.qw_profiles(user_id) on delete cascade,
 created_at timestamptz not null default now(), primary key(post_id,user_id)
);
create index qw_stars_user on public.qw_stars(user_id);
create table public.qw_follows (
 follower_id uuid not null references public.qw_profiles(user_id) on delete cascade,
 followed_id uuid not null references public.qw_profiles(user_id) on delete cascade,
 created_at timestamptz not null default now(), primary key(follower_id,followed_id),
 check(follower_id<>followed_id)
);
create index qw_follows_followed on public.qw_follows(followed_id);
create table public.qw_blocks (
 blocker_id uuid not null references public.qw_profiles(user_id) on delete cascade,
 blocked_id uuid not null references public.qw_profiles(user_id) on delete cascade,
 created_at timestamptz not null default now(), primary key(blocker_id,blocked_id),
 check(blocker_id<>blocked_id)
);
create index qw_blocks_blocked on public.qw_blocks(blocked_id);

create table public.qw_critiques (
 id uuid primary key default gen_random_uuid(),
 post_id uuid not null references public.qw_posts(id) on delete cascade,
 author_id uuid not null references public.qw_profiles(user_id) on delete cascade,
 parent_id uuid,
 body text not null check(public.qw_word_count(body) between 1 and 100 and octet_length(body)<=12288),
 status text not null default 'pending' check(status in ('pending','approved','rejected','removed')),
 created_at timestamptz not null default now(),
 unique(post_id,id), foreign key(post_id,parent_id) references public.qw_critiques(post_id,id) on delete cascade,
 check(parent_id is distinct from id)
);
create index qw_critiques_post on public.qw_critiques(post_id,created_at);
create index qw_critiques_author on public.qw_critiques(author_id);
create index qw_critiques_parent on public.qw_critiques(post_id,parent_id);
create table public.qw_critique_stars (
 critique_id uuid not null references public.qw_critiques(id) on delete cascade,
 user_id uuid not null references public.qw_profiles(user_id) on delete cascade,
 created_at timestamptz not null default now(), primary key(critique_id,user_id)
);
create index qw_critique_stars_user on public.qw_critique_stars(user_id);
create table public.qw_reposts (
 post_id uuid not null references public.qw_posts(id) on delete cascade,
 user_id uuid not null references public.qw_profiles(user_id) on delete cascade,
 thoughts text not null default '' check(public.qw_word_count(thoughts)<=300 and octet_length(thoughts)<=12288),
 status text not null default 'pending' check(status in ('pending','approved','rejected','removed')),
 created_at timestamptz not null default now(), primary key(post_id,user_id)
);
create index qw_reposts_wall on public.qw_reposts(user_id,created_at desc);
create table public.qw_reports (
 id uuid primary key default gen_random_uuid(),
 reporter_id uuid not null references public.qw_profiles(user_id) on delete cascade,
 post_id uuid references public.qw_posts(id) on delete cascade,
 critique_id uuid references public.qw_critiques(id) on delete cascade,
 reported_user_id uuid references public.qw_profiles(user_id) on delete cascade,
 repost_post_id uuid, repost_user_id uuid,
 reason text not null check(reason in ('abuse','spam','copyright','privacy','other')),
 details text not null default '' check(char_length(details)<=500),
 status text not null default 'open' check(status in ('open','resolved','dismissed')),
 created_at timestamptz not null default now(),
 foreign key(repost_post_id,repost_user_id) references public.qw_reposts(post_id,user_id) on delete cascade,
 check((repost_post_id is null)=(repost_user_id is null)),
 check(num_nonnulls(post_id,critique_id,reported_user_id,repost_post_id)=1)
);
create index qw_reports_queue on public.qw_reports(status,created_at);
create index qw_reports_reporter on public.qw_reports(reporter_id);
-- No client privileges or permissive RLS policies. All future operations require a verified server API.
do $$ declare tbl text; begin
 foreach tbl in array array['qw_profiles','qw_posts','qw_stars','qw_follows','qw_blocks','qw_critiques','qw_critique_stars','qw_reposts','qw_reports'] loop
 execute format('alter table public.%I enable row level security',tbl);
 execute format('revoke all on table public.%I from public, anon, authenticated',tbl);
 execute format('grant select,insert,update,delete on table public.%I to service_role',tbl);
 end loop;
end $$;
-- Create private quote-wall bucket through Storage API, MIME application/json, 16 KiB object cap.
-- No direct browser grants; object key is user UUID/post UUID.json. Existing avatars bucket stays unchanged.
commit;
