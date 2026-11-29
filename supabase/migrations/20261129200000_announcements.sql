-- Site-wide announcement / offer bar (owner, 2026-11-29)
-- --------------------------------------------------------------------------------------------
-- The owner wants a green bar at the very top of EVERY page where they can post an offer or notice
-- that everyone sees, and manage it (add / edit / delete / turn on-off) from the admin area. The
-- same top bar also carries each logged-in student's own free-trial countdown (handled in the
-- browser): a trial student sees their days-left; everyone else sees the live announcement.
--
-- This migration is only the announcements store. One row per message; `active` decides whether it
-- shows. The bar reads the newest active row. Anyone may read active rows (the bar runs for guests
-- too, and it is just a short public message); only an admin writes.
--
-- One transaction. Safe to run twice.

begin;

create table if not exists public.announcements (
  id         uuid        primary key default gen_random_uuid(),
  message    text        not null check (btrim(message) <> '' and length(message) <= 300),
  link_url   text        check (link_url is null or link_url ~ '^/[^[:space:]]*$'),   -- same-site path only
  link_label text        check (link_label is null or (btrim(link_label) <> '' and length(link_label) <= 40)),
  active     boolean     not null default false,
  created_by uuid        default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint announcements_link check ((link_url is null) = (link_label is null))   -- a link needs both, or neither
);
create index if not exists announcements_active_idx on public.announcements (active, updated_at desc);

comment on table public.announcements is
  'Messages for the site-wide top bar (owner, 2026-11-29). The bar shows the newest row with active = true. link_url is a same-site path (one "/"), with link_label its text. Managed by an admin at /admin/announcements/.';

alter table public.announcements enable row level security;
revoke all on public.announcements from public, anon, authenticated;
grant select on public.announcements to anon, authenticated;
grant insert, update, delete on public.announcements to authenticated;   -- admins only, by policy

-- Anyone may read an ACTIVE announcement (the bar runs on every page, for guests too).
drop policy if exists "announcements_public_read" on public.announcements;
create policy "announcements_public_read" on public.announcements
  for select to anon, authenticated using ( active );

-- An admin reads, writes and removes any.
drop policy if exists "announcements_admin_read" on public.announcements;
create policy "announcements_admin_read" on public.announcements
  for select to authenticated
  using ( exists (select 1 from public.paper_admins a where a.user_id = (select auth.uid())) );

drop policy if exists "announcements_admin_insert" on public.announcements;
create policy "announcements_admin_insert" on public.announcements
  for insert to authenticated
  with check ( exists (select 1 from public.paper_admins a where a.user_id = (select auth.uid())) );

drop policy if exists "announcements_admin_update" on public.announcements;
create policy "announcements_admin_update" on public.announcements
  for update to authenticated
  using ( exists (select 1 from public.paper_admins a where a.user_id = (select auth.uid())) )
  with check ( exists (select 1 from public.paper_admins a where a.user_id = (select auth.uid())) );

drop policy if exists "announcements_admin_delete" on public.announcements;
create policy "announcements_admin_delete" on public.announcements
  for delete to authenticated
  using ( exists (select 1 from public.paper_admins a where a.user_id = (select auth.uid())) );

commit;

-- Checks:
--   select count(*) from public.announcements;                                   -- 0
--   select policyname, cmd from pg_policies where tablename='announcements' order by 1;
--
-- Undo (owner's word): drop table public.announcements;
