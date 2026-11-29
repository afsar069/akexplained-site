-- Free trial for new students — every new sign-up gets a personal free trial (owner, 2026-11-29)
-- --------------------------------------------------------------------------------------------
-- WHAT THE OWNER WANTED
--   Besides the site-wide "free trial for everyone" switch, the owner wants to set a number of days
--   so that EVERY NEW STUDENT who signs up gets that many days of free access by themselves, counted
--   from the day they join. When their days are over, the paid tests lock again for them. Students who
--   already have an account are not touched.
--
-- HOW IT IS DONE (reusing the pass machinery, so no gate changes are needed)
--   A new student's trial is a real row in public.passes with source = 'trial'. Every gate already
--   opens a paid test for a student with a running pass (RLS mcq_papers_paid_read, pass-gate.js,
--   cbt.js, the dashboard pool), so a trial pass works everywhere with no extra code. How many days a
--   new student gets lives in public.site_access.signup_trial_days (0 = off); an admin sets it on
--   /admin/payments/. A trigger on auth.users grants the pass at sign-up. If the grant ever fails it
--   is swallowed, so it can never block a sign-up.
--
-- One transaction. Safe to run twice.

begin;

-- 1. 'trial' becomes an allowed pass source (besides payment / promo / admin).
alter table public.passes drop constraint if exists passes_source_check;
alter table public.passes
  add constraint passes_source_check check (source in ('payment', 'promo', 'admin', 'trial'));

-- 2. How many free days a NEW student gets (0 = off). An admin sets it (site_access is admin-update).
alter table public.site_access
  add column if not exists signup_trial_days integer not null default 0
  check (signup_trial_days between 0 and 3650);

comment on column public.site_access.signup_trial_days is
  'Days of free trial every NEW student gets at sign-up (0 = off). Set by an admin on /admin/payments/. Only future sign-ups are affected.';

-- 3. Grant the trial at sign-up. SECURITY DEFINER so it can write public.passes from an auth.users
--    trigger; a failure never blocks the sign-up. Execute is revoked (a trigger does not need it).
create or replace function public.grant_signup_trial()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_days int;
begin
  select signup_trial_days into v_days from public.site_access where id;
  if coalesce(v_days, 0) > 0 then
    begin
      insert into public.passes (user_id, plan_id, source, starts_at, ends_at)
      values (new.id, 'all-access', 'trial', now(), now() + make_interval(days => v_days));
    exception when others then
      null;   -- never block a sign-up if the trial grant fails
    end;
  end if;
  return new;
end
$$;
revoke execute on function public.grant_signup_trial() from public, anon, authenticated;

drop trigger if exists grant_signup_trial on auth.users;
create trigger grant_signup_trial
  after insert on auth.users
  for each row execute function public.grant_signup_trial();

commit;

-- Checks (read back after applying):
--   select signup_trial_days from public.site_access;                                  -- 0 (off)
--   select pg_get_constraintdef(oid) from pg_constraint where conname='passes_source_check';  -- includes 'trial'
--   select tgname from pg_trigger where tgrelid='auth.users'::regclass and tgname='grant_signup_trial';
--
-- Turn it on (what the admin page does): set the days for new students to, say, 7:
--   update public.site_access set signup_trial_days = 7, updated_at = now() where id;
-- Turn it off:
--   update public.site_access set signup_trial_days = 0, updated_at = now() where id;
--
-- Undo (only with the owner's word):
--   drop trigger grant_signup_trial on auth.users;
--   drop function public.grant_signup_trial();
--   alter table public.site_access drop column signup_trial_days;
--   alter table public.passes drop constraint passes_source_check,
--     add constraint passes_source_check check (source in ('payment','promo','admin'));
