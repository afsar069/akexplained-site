# Website Phase 12 — reach and monitoring

Local branch `feature/phase12-analytics`, implementation ef80efeb on df1b555b. Released through [PR #453](https://github.com/afsar069/akexplained-site/pull/453) at 78f29ba9. Separate from the adaptive tracking programme.

## Production status

Initial Cloudflare production ac3e16eb succeeded. The custom domain served /admin/analytics/, the dashboard script and privacy settings. The guest report request returned 401 and the home page omitted optional measurement. Eight public checks passed, along with the PR browser check and [manual health workflow](https://github.com/afsar069/akexplained-site/actions/runs/52472952739).

Step 1 applied via Supabase as admin_reach_summary version 20261229062609 for the SQL file dated 20261228160000. Do not replay. Verified role grants and the admin check. Signed-in owner use remains untested. GSC_CLIENT_ID is absent. Verify owner notification delivery separately.

On 29 December 2026 the owner authorized free-tier storage and supplied a dashboard showing the Workers Free daily request allowance. Production deployment d2c1d89c rebuilt 78f29ba9 with AK_REACH=true and the dedicated ak-reach database bound as REACH. No upgrade. Publisher binding and prior variables preserved. The live home, NET and privacy pages loaded reach.js and admin analytics omitted it. Isolated Chromium with production HTML and script passed decline, allow and withdrawal checks. The single synthetic event posted to production was verified in D1 and removed by exact test identifier. The daily budget includes that request. All eight public checks passed. Monitor shared quotas.

## Setup reference

1. Check the existing database migration ledger and available capacity. Apply only `supabase/migrations/20261228160000_admin_reach_summary.sql` to the intended project. Check access as an owner and as a regular user. The Pages function uses the deployed public Supabase config and the current user's token. The database checks paper_admins.
2. Use a dedicated free D1 database with `tools/reach/schema.sql`. Bind it as REACH in production Pages. Keep previews isolated. Set AK_REACH=true for the build only once storage is ready. Redeploy and verify the privacy controls. Without the flag the public tracking script is omitted. Remove the flag and rebuild to stop collection. Unbind REACH to block old clients immediately. Manage deletion separately.
3. Enable Search Console API for a Google web OAuth client with the exact origin https://akexplained.com and configure GSC_CLIENT_ID in Pages. No client secret is used. An authorized owner opens Admin → Analytics and signs in via the [Google token flow](https://developers.google.com/identity/oauth2/web/guides/use-token-model). Verify India Web search totals, queries and landing pages against [Search Analytics](https://developers.google.com/webmaster-tools/v1/searchanalytics/query). Dates use Pacific time. Latest figures can be partial. Tokens and results stay in the browser.
4. After merge check the [GitHub schedule](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows) and owner Actions failure notifications. The workflow targets every 15 minutes. Schedules can be delayed. Verify manual run, notification delivery with a controlled failing test and recovery. Eight public checks retry twice. These checks cannot detect every 5xx or verify a signed-in purchase. No external email or SMS was sent in testing.

## Interpretation and limits

Account figures use recorded profiles, answers and quiz runs in UTC. Return cohorts start on first recorded answer and include only students with seven or thirty complete follow-up days. Reports include the partial current day for activity. The selected period controls cohort size in days.

Optional measures use a random browser code with a 90-day expiry. Missing-page reports use destination section and an internal referral flag. Search reports show selected public destinations and empty submissions. No typed query, referral URL, email, answer or exception text is stored by this counter. The NET segment means visits under /exams/net/. Browsers can repeat across devices. Signup conversion covers immediate email signups among browsers with a view. Quiz completion matches the start by browser, page and tab run ID. Cross-device finishes and uninstrumented flows may be missed. Counts are directional and public submissions can be spoofed.

Review [D1 allowances](https://developers.cloudflare.com/d1/platform/pricing/) and Pages Functions usage before activation and regularly afterwards. The 6,000 accepted events per UTC day cap limits ingestion, with partial days flagged. It does not guarantee available quota for reports or other workloads. Old rows are pruned on the next active day outside the 90-day window.

## Verification

Production-style Eleventy build with AK_REACH=true, discovery of 266 public pages and internal links passed. Node SQLite tests in tools/reach/check.mjs passed. The local accounts.mjs fixture ran with @electric-sql/pglite in a disposable directory, with owner, non-owner, anonymous, range and cohort cases. Run the fixture from the repository root after copying it beside that temporary dependency.

Playwright tools/reach/browser.py passed at 1366 and 390 pixels with intercepted requests, synthetic Google and account data, missing-data state, signout, consent withdrawal, search, MCQ and internal 404. tools/test-student-workflows.py passed B1–B10 in mobile and Android mode. tools/reach/health.py passed eight live read-only probes. Simulated recovery and three consecutive failures returned the expected exit codes. See production status above for subsequent live checks.

## Phase 15 empty reports

Local commit 65900b71 on feature/phase15-analytics. functions/api/reach.js counts days from retained events. assets/reach-admin.js shows the empty message separately from quota warnings. No schema changes. Production-style build, internal links, tools/reach/check.mjs and tools/reach/browser.py passed. Tests cover empty storage, budget-only dates, removed events, data across periods, cap warnings and mobile and desktop rendering with synthetic data. No deployment or live account change.

[PR #455](https://github.com/afsar069/akexplained-site/pull/455) merged cf3ec1cd at ede31424. Cloudflare preview and production passed. The public admin script matched the tested file, guests received 401 and all eight probes passed. Production D1 readback found zero saved activity days versus one budget day. No signed-in production test.
