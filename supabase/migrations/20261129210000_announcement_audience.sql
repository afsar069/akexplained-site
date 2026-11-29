-- Announcement audience — who sees each bar message (owner, 2026-11-29)
-- --------------------------------------------------------------------------------------------
-- The owner wants to show a message to GUESTS (people who are not logged in) too — for example
-- "Log in to start your free trial" — or any message aimed at one group. So each announcement gets
-- an audience: everyone, only guests (logged-out), or only logged-in students. The site-wide bar
-- (announce-bar.js) picks the newest active announcement that matches the viewer. (A trial student
-- still sees their own countdown first.) The audience is only a display choice; the message is public
-- marketing text, so the public read policy is unchanged.
--
-- One transaction. Safe to run twice.

begin;

alter table public.announcements
  add column if not exists audience text not null default 'all'
  check (audience in ('all', 'guests', 'students'));

comment on column public.announcements.audience is
  'Who sees this bar message: all (everyone), guests (only not-logged-in visitors), students (only logged-in students). A trial student always sees their countdown instead.';

commit;

-- Checks:
--   select pg_get_constraintdef(oid) from pg_constraint where conrelid='public.announcements'::regclass and conname like '%audience%';
--   select count(*) from public.announcements where audience not in ('all','guests','students');  -- 0
