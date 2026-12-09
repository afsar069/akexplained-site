# Phase 3 secure persistence foundation — 2026-12-09

Status: implementation candidate in feature branch; isolated PostgreSQL CI initiated (run 48237765650). No production migration, no API activation.

## Files
- tools/adaptive-tracking/phase3-schema.sql: additive schema/RPC migration candidate, not in supabase/migrations yet; generate proper migration and validate against actual Supabase staging before use.
- tools/adaptive-tracking/phase3.test.sql: isolated fixture with mock auth.users, auth.uid(), entitlement tables and roles.
- .github/workflows/adaptive-tracking-benchmark.yml: disposable PostgreSQL test service, no live credentials.

## Security boundary
Private bank/answer key schema inaccessible to anon/authenticated; never expose it via Data API. Own-row read RLS on public.adaptive_attempts, no client INSERT/UPDATE/DELETE, service-role-only invoker RPCs. Server must authenticate caller and derive p_user from validated Auth identity (never accept browser-supplied owner), enforce start/save/finish/review and payload limits. Server calculates correct and negative score from immutable bank, not client marks; row locks and expected state version protect conflicting updates; duplicate start/identical save retry and repeated finish are idempotent. Server-generated deadline; saves after deadline rejected; finish uses last acknowledged state. Review checks ownership, completed state and current paid entitlement for every source, including mixed banks. Revision mode distinct from exam, no existing leaderboard write. No arbitrary question-bank content from user; trusted publishing integration required. Completed attempt updates blocked. Historical versions immutable.

## Remaining gates before P3 can be complete
- Verify CI log and fix failures. Test SQL functions on actual isolated Supabase environment, including real grants, auth.uid(), service-role auth.users visibility, pass/trial and catalog schema, PostgREST RPC serialization and access.
- Implement trusted authenticated API adapter deriving user ID from validated JWT, explicit input validation and request limits, never exposing service credentials. Test endpoint cross-account, expired/invalid token, client score tampering, anonymous, stale state, replay and access denial. Do not deploy to live.
- Trusted bank publishing/manifest resolution: validate stable IDs, displayed option order (including shuffled options), immutable source version, canonical content hash, set/access/level consistency, paid gate per source and live registry synchronization; ensure old versions cannot be selected for new exams except permitted practice. Non-four-option formats and legacy partial recovery need separate explicit support. No actual student bank imported.
- Resolve active save/finish race and deadline handling in client integration; current finish uses last acknowledged save, no atomic final answer payload. Verify actual simultaneous requests, session revocation, current mode eligibility and historical review policy. Keep score separate from current leaderboard.
- Generate additive migration via Supabase CLI in staging, review advisors and migration history. No production migration, no merge of runtime into main. P1 backup/identity/reset blockers remain; P9 actual 80% target not met in prototype.
