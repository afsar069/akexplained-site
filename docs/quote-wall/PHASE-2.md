# Phase 2: authenticated submission and approved feed (staging candidate)

## Implemented in code
- Auth token is verified server-side with Supabase Auth getUser. Service key only from Edge Function environment. Existing login unchanged.
- Private quote-wall bucket, per-user object path, immutable JSON (no image/video). 16 KiB object cap, JSON-only MIME. Provision via Storage API or dashboard. Never insert into storage.objects.
- Opt-in literary identity and consent; no emails or academic information exposed.
- SQL reservation RPC uses per-user transaction lock, three submissions in rolling 24 hours, ID-based retry protection; feed RPC excludes suspended users and both directions of blocks, orders newest approved posts and returns 11 rows for 10-item cursor paging.
- Server revalidates word limits and total request/object size. Pending content never appears in feed. Review endpoint checks existing paper_admins allowlist. Owner can remove a post; status is removed before object deletion.
- UI uses existing akAuth, composer, submission status, personal submissions, moderation queue, vertical scroll snap and Read full. No fake posts/counts. Existing main branch unaffected.
- Critiques, stars, follows, reposts, reports/block UI, dashboard and notifications are NOT implemented in this phase. The following feed RPC is prepared, but no following UI yet.

## Staging setup
1. Use isolated local/staging Supabase, never production by default. Apply database-foundation.sql then phase-2-backend.sql. Generate tracked migrations with CLI after verification.
2. Create private quote-wall bucket (file size limit 16384, allowed MIME application/json). Do not create client Storage policies.
3. Deploy quote-wall Edge Function to staging with gateway verify-jwt disabled only because the function verifies every non-OPTIONS request using Auth getUser. Use staging-only origin/config in a local copy; currently CORS is restricted to https://akexplained.com. No secret in client, git, or log.
4. Confirm Edge Function dependency pin resolves and run deno check. Shared validator copied byte-for-byte from assets/quote-wall-rules.mjs; parity test below.
5. Test join, two distinct users, unauthenticated requests, duplicate ID/concurrent quota, private upload/read permissions, rejection/approval, cursor pagination, block/suspension filtering, removal, expired token, CORS, account deletion, and malicious input. Run Eleventy build, internal links and device checks.
6. Before production: full report/block controls and moderation policy, profile/name moderation, cleanup/retry for orphan objects, account deletion integration, rate limits on all read/write routes, consent/privacy updates, storage quota/load testing. The current implementation is deliberately not published. Profile terms and reading view remain subject to owner review.
7. No production SQL, bucket, endpoint deployment, or merge authorized/executed in this phase.

## Known limitations
A feed request can fail if an approved object is missing; reconcile stale objects in staging. Remove-versus-upload concurrency and account-deletion races need transactional state/cleanup tests. Feed reads are bounded to ten objects per request, not cached. Cursor is millisecond ISO timestamp from JS; verify Postgres timestamp precision in staging (preserve original cursor value if sub-millisecond). Public preview unavailable until isolated staging is configured.
