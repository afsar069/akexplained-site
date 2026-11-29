-- Free trial for new students — an explicit ON/OFF switch (owner, 2026-11-29)
-- --------------------------------------------------------------------------------------------
-- The owner wanted to CHOOSE the number of days on /admin/payments/ AND turn the new-student trial
-- fully on or off with its own switch — so the day count can be kept while the trial is paused, and
-- switched back on later without retyping. A new boolean site_access.signup_trial_on does that: a new
-- student gets a trial only when the switch is ON and the days are 1 or more. (0 days still means none.)
--
-- One transaction. Safe to run twice.

begin;

alter table public.site_access
  add column if not exists signup_trial_on boolean not null default false;

comment on column public.site_access.signup_trial_on is
  'Master ON/OFF for the new-student sign-up trial. A new student gets signup_trial_days free days only while this is true and the days are >= 1. Set by an admin on /admin/payments/.';

create or replace function public.grant_signup_trial()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_on   boolean;
  v_days int;
begin
  select signup_trial_on, signup_trial_days into v_on, v_days from public.site_access where id;
  if coalesce(v_on, false) and coalesce(v_days, 0) > 0 then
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

commit;

-- Checks:
--   select signup_trial_on, signup_trial_days from public.site_access;   -- false, 0
-- Turn the new-student trial ON for 7 days (what the admin page does):
--   update public.site_access set signup_trial_on = true, signup_trial_days = 7, updated_at = now() where id;
-- Turn it OFF (keeps the day count):
--   update public.site_access set signup_trial_on = false, updated_at = now() where id;
