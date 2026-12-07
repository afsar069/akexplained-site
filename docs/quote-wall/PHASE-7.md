# Phase 7 — beta release gate
V5 isolated run #2 failed because the source contract expected an explicit auth.js tag although the shared Eleventy chrome injects it. Replace that stale assertion with a generated-page assertion, verify exactly one auth script, navigation, dashboard and asset output. Run #3 must pass before release. Added a separate disposable full local Supabase stack job (no hosted project, no production secrets, no production DB) to exercise real Auth, private Storage, Edge API, instant publication, comments, reply limits, repeat views, follows, reports, block and admin removal with synthetic accounts. The local Supabase CLI is pinned; runner availability and runtime success must be confirmed from actual logs. Do not interpret workflow creation as test success.

Release prerequisites: both workflows green; real account deletion/cleanup tests and manual mobile/TWA checks; production migration plan reviewed and security advisors; deploy with QUOTE_WALL_ENABLED absent/off; preserve existing student data; enable cleanup integration before beta. Actual beta deployment not performed. No paid resource created. Follow existing report/removal and privacy protections; admin moderation controls are not a substitute for an operational moderation policy.

## Phase 8 regression repair
Isolated run #3 and full Supabase run #1 both stopped at phase-5-hardening.sql:113, where four SQL dollar-quote delimiters were malformed. The shared-header JavaScript contract passed and the full local stack started successfully. Corrected all four delimiters, added source guard against regression, strengthened the visible-post update predicate, and separated the two repeat-view assertions. Both suites must rerun; no production deployment until current runs are verified. No production resources changed.


See PHASE-9.md for verified baseline and new release checks.
