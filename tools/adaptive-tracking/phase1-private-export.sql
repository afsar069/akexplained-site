-- Owner-controlled, READ-ONLY recovery snapshot. Never run with guessed identity.
-- Replace the placeholder privately in Supabase SQL Editor ONLY AFTER owner confirms account.
-- Never commit the edited query, identifier, output, hash or exported file.
-- Save the one returned row to owner-controlled encrypted storage; no shared/public Drive.
-- No authentication secrets, email, profile metadata or paper/question text are selected.
WITH target AS (
 SELECT id AS user_id FROM public.profiles
 WHERE id = '<verified-account-uuid>'::uuid
), payload AS (
 SELECT jsonb_build_object(
  'format_version',1,'captured_at',statement_timestamp(),'user_id',t.user_id,
  'attempts',coalesce((SELECT jsonb_agg(to_jsonb(a) ORDER BY a.id)
    FROM public.attempts a WHERE a.user_id=t.user_id),'[]'::jsonb),
  'quiz_runs',coalesce((SELECT jsonb_agg(to_jsonb(r) ORDER BY r.id)
    FROM public.quiz_runs r WHERE r.user_id=t.user_id),'[]'::jsonb),
  'latest_cbt_results',coalesce((SELECT jsonb_agg(to_jsonb(l) ORDER BY l.ended_at)
    FROM public.latest_cbt_results l WHERE l.user_id=t.user_id),'[]'::jsonb)
 ) AS snapshot FROM target t
)
SELECT jsonb_array_length(snapshot->'attempts') AS answer_rows,
 jsonb_array_length(snapshot->'quiz_runs') AS quiz_run_rows,
 jsonb_array_length(snapshot->'latest_cbt_results') AS latest_result_rows,
 octet_length(snapshot::text) AS utf8_bytes,
 encode(sha256(convert_to(snapshot::text,'UTF8')),'hex') AS sha256_utf8,
 snapshot::text AS snapshot_json
FROM payload;
-- Exactly one result row required. Zero rows means stop, never export a different account.
-- Export CSV securely; verify exact UTF-8 snapshot_json field bytes/hash and counts offline.
-- See docs/adaptive-tracking-phase1-recovery.md. This file is a recipe, not a backup.
