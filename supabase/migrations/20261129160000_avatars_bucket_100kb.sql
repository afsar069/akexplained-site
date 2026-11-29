-- Tighten the avatars bucket cap to 100 KB (owner, 2026-11-29).
--
-- The owner wants uploaded photos to come out around 20-30 KB and never above 100 KB.
-- The browser already compresses to ~20-30 KB; this lowers the server-side hard gate from
-- 200 KB to 100 KB so the bucket itself refuses anything bigger, whatever a client sends.
-- WebP-only and public read are unchanged.
update storage.buckets set file_size_limit = 102400 where id = 'avatars';
