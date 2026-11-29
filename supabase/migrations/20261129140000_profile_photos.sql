-- Profile photos — uploaded pictures in Supabase Storage (owner, 2026-11-29).
--
-- Students could already pick one of the 10 ready-made avatars (or the default
-- graduation cap). The owner now wants to ALSO let a student upload their own photo.
-- The photo shows in place of the avatar wherever a picture is shown (account, header,
-- dashboard, reviews, the Top students board); avatars and the default cap stay as the
-- fallback and remain a free choice.
--
-- ARCHITECTURE (owner's instinct, and the right one): the image FILE goes into a Storage
-- BUCKET, never into the Postgres database. The database keeps only a short text path to
-- the file. The bucket itself hard-caps every file at 100 KB and to image/webp, so even a
-- bypassed browser cannot push a big or wrong-type file. The browser compresses the photo
-- to a centre-cropped square WebP aiming for ~20-30 KB (owner, 2026-11-29).
--
-- WHERE THE FILE LIVES: bucket `avatars`, object name `<user_id>/<timestamp>.webp`. The
-- folder is the owner's user id, which the Storage policies below pin down, so one student
-- can never write into another's folder. The timestamp in the file name changes on every
-- re-upload, so the public URL changes too and browsers never show a stale cached photo.
--
-- MODERATION: the bucket is public (a plain URL shows the photo everywhere, no signed URL
-- needed), and the photo shows on public surfaces (reviews, the Top students board). So an
-- admin (a public.paper_admins row, the one allow list) can delete ANY file in the bucket,
-- and admin_clear_photo() nulls the two columns for a student. That mirrors how reviews are
-- already moderated: by exception, only for inappropriate content.

-- 1. The columns: a short path, never the image bytes.
alter table public.profiles add column if not exists photo_path text;
alter table public.reviews  add column if not exists photo_path text;

-- Keep the path to the shape our code writes (<uuid>/<digits>.webp). It is cosmetic — the
-- file itself is pinned by the Storage policies — but it blocks junk/HTML in the column.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_photo_path_chk') then
    alter table public.profiles
      add constraint profiles_photo_path_chk
      check (photo_path is null or photo_path ~ '^[0-9a-f-]{36}/[0-9]{8,}\.webp$');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'reviews_photo_path_chk') then
    alter table public.reviews
      add constraint reviews_photo_path_chk
      check (photo_path is null or photo_path ~ '^[0-9a-f-]{36}/[0-9]{8,}\.webp$');
  end if;
end $$;

-- 2. The bucket: public read, 100 KB per file, WebP only (a server-side hard gate).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 102400, array['image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- 3. Storage policies on storage.objects (RLS is already on). Scoped to this bucket only.
drop policy if exists "avatars public read"      on storage.objects;
drop policy if exists "avatars user insert own"  on storage.objects;
drop policy if exists "avatars user update own"  on storage.objects;
drop policy if exists "avatars user delete own"  on storage.objects;
drop policy if exists "avatars admin delete"     on storage.objects;

-- Anyone may read (the bucket is public anyway; this also lets the Storage API list/download).
create policy "avatars public read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'avatars');

-- A student may write/replace/remove ONLY inside their own folder (first path part = their id).
create policy "avatars user insert own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "avatars user update own" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "avatars user delete own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- An admin may delete ANY photo in the bucket (moderation).
create policy "avatars admin delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'avatars'
    and exists (select 1 from public.paper_admins pa where pa.user_id = auth.uid())
  );

-- 4. Admin moderation helper: null a student's photo path on their profile and their review.
--    (The admin removes the file itself through the Storage API, allowed by the policy above.)
--    SECURITY DEFINER because an admin has no normal UPDATE on another student's rows; the
--    function is itself the gate (same intentional pattern as the leaderboard RPC, advisor 0029).
create or replace function public.admin_clear_photo(target uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $$
begin
  if not exists (select 1 from public.paper_admins pa where pa.user_id = auth.uid()) then
    raise exception 'Only an admin may clear a photo.';
  end if;
  update public.profiles set photo_path = null where id = target;
  update public.reviews  set photo_path = null where user_id = target;
end;
$$;

revoke all on function public.admin_clear_photo(uuid) from public, anon;
grant execute on function public.admin_clear_photo(uuid) to authenticated;
