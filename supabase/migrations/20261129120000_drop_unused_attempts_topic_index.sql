-- Drop the unused (user_id, topic_id) index on public.attempts.
--
-- Verified 2026-11-29 on the live project: pg_stat_user_indexes.idx_scan = 0 for
-- attempts_user_topic_idx since statistics began, while the same table's other
-- indexes show thousands of scans (so the stats were not recently reset). The
-- dashboard (assets/dashboard.js) loads a user's own rows ordered by id and groups
-- by topic in the browser; the leaderboard function does a full table pass. Nothing
-- reads this index, and it was ~20% of the attempts table's on-disk size.
--
-- Not data-destructive: no rows are removed. Fully reversible — recreate with the
-- CREATE INDEX line at the foot if a future server-side query ever needs it.

drop index if exists public.attempts_user_topic_idx;

-- To restore later:
-- create index attempts_user_topic_idx on public.attempts using btree (user_id, topic_id);
