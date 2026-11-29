-- Global free trial for everyone — one switch opens every paid test to all logged-in students
-- (owner, 2026-11-29)
-- --------------------------------------------------------------------------------------------
-- WHAT THE OWNER WANTED
--   A switch on /admin/payments/: set a number of days (e.g. 5), press Start, and from then on
--   EVERY logged-in student can open EVERY paid test (MCQ sets, mock tests, PYQs, MCQ days) with
--   no pass, for free — a trial. When the time is over the paid tests lock again for everyone, by
--   themselves. A student who signs up during the trial gets it too. Guests still log in first.
--
-- HOW IT IS DONE (and why it is safe)
--   The real lock on a paid paper is the RLS policy mcq_papers_paid_read: today a logged-in student
--   reads a paid paper only while a pass of theirs is running. This migration adds ONE more way in —
--   while a global trial is running — without touching passes, orders or prices. One tiny table holds
--   the trial's end time; an admin sets it, anyone may read it (it is only a timestamp, no private
--   data). When free_trial_until is null or in the past, nothing changes and the site behaves exactly
--   as before. The trial branch of the policy does not look at auth.uid(), but the policy is still
--   `to authenticated`, so a logged-out visitor (the anon role) never gets a paid paper.
--
-- One transaction. Safe to run twice.

begin;

-- ---------------------------------------------------------------------------
-- 1. The one-row switch
-- ---------------------------------------------------------------------------
create table if not exists public.site_access (
  id               boolean     primary key default true check (id),   -- only one row can ever exist
  free_trial_until timestamptz,                                         -- null or past = no trial
  updated_by       uuid        references auth.users (id) on delete set null,
  updated_at       timestamptz not null default now()
);

comment on table public.site_access is
  'Site-wide access switches. free_trial_until: while it is in the future, every logged-in student can open every paid test for free (owner, 2026-11-29). An admin sets it on /admin/payments/.';

insert into public.site_access (id, free_trial_until) values (true, null)
on conflict (id) do nothing;

alter table public.site_access enable row level security;
revoke all on public.site_access from public, anon, authenticated;
grant select on public.site_access to anon, authenticated;
grant update on public.site_access to authenticated;   -- admins only, by policy

-- Anyone may read the trial end time (it is only a timestamp; the student banner and the gates read it).
drop policy if exists "site_access_public_read" on public.site_access;
create policy "site_access_public_read" on public.site_access
  for select to anon, authenticated using ( true );

-- Only an admin may change it.
drop policy if exists "site_access_admin_update" on public.site_access;
create policy "site_access_admin_update" on public.site_access
  for update to authenticated
  using ( exists (select 1 from public.paper_admins a where a.user_id = (select auth.uid())) )
  with check ( exists (select 1 from public.paper_admins a where a.user_id = (select auth.uid())) );

-- ---------------------------------------------------------------------------
-- 2. Paid papers: readable with a running pass OR while the global trial is on
-- ---------------------------------------------------------------------------
drop policy if exists "mcq_papers_paid_read" on public.mcq_papers;
create policy "mcq_papers_paid_read" on public.mcq_papers
  for select to authenticated
  using (
    access = 'paid' and status = 'live'
    and (
      exists (
        select 1 from public.passes p
        where p.user_id = (select auth.uid()) and p.starts_at <= now() and p.ends_at > now()
      )
      or exists (
        select 1 from public.site_access s
        where s.free_trial_until is not null and s.free_trial_until > now()
      )
    )
  );

commit;

-- Checks (read back after applying):
--   select id, free_trial_until from public.site_access;                               -- true, null
--   select policyname from pg_policies where tablename = 'site_access' order by 1;      -- public_read, admin_update
--   select policyname from pg_policies where tablename = 'mcq_papers' and policyname = 'mcq_papers_paid_read';
--
-- Turn the trial ON for N days (what the admin page does):
--   update public.site_access set free_trial_until = now() + interval '5 days', updated_at = now() where id;
-- Turn it OFF now:
--   update public.site_access set free_trial_until = now(), updated_at = now() where id;
--
-- Undo (only with the owner's word; re-run 20261118130000 for the pass-only paid read policy):
--   drop table public.site_access;
