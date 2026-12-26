# Accounts / database / auth — where things stand

## Admin free pass extensions

[Feature code](https://github.com/afsar069/akexplained-site/commit/ea18fb691e1a8dea1c1aaf82b08be48a15419ebd) on `feature/admin-pass-extend`.
The Payments table in `admin/payments/index.html` uses a day-count dialog styled in `assets/site.css`.
`assets/admin.js` updates only the selected admin pass with no order, matching both original timestamps to reject stale edits.
Days run from the later of now, the existing end or a scheduled start. Separate passes can overlap.
The original start stays intact. No migration or live data change.
Eleventy built 1,690 files, internal links resolved with redirects, and mocked Chromium checks passed for open and ended passes,
invalid days, cancellation, mobile dialog width and stale edits.
Owner approved release. [PR #445](https://github.com/afsar069/akexplained-site/pull/445) merged as `426706b2`. Cloudflare Pages succeeded. Verified the live Payments form, script and styles without changing student records. No release steps remain.

## Literary Galaxies automatic flight and aurora, December 22, 2026

[Desktop changes 725c014a](https://github.com/afsar069/akexplained-site/commit/725c014af1acc91d3e56265ab2c1cebbdf0568ea) on `feature/literary-galaxies` include the earlier zoom fix. The owner approved publication. [PR #443](https://github.com/afsar069/akexplained-site/pull/443) merged the reviewed branch at `28601927` into [main aa4f3332](https://github.com/afsar069/akexplained-site/commit/aa4f3332ba87278da57bcbbb926dd32082104fae) to trigger Cloudflare Pages deployment. The owner requested no additional verification. The results below refer to the review build. No new downloads for imagery, account changes or database changes.

The updated desktop viewer in `assets/galaxy/` starts automatic travel in the chosen direction and gives control to the visitor on the first scroll. Eleventy, internal links and `tools/test-literary-galaxies.cjs` passed. See the [technical report](literary-galaxies.md#behaviour-and-checks).

## Literary Galaxies zoom review, December 22, 2026

[Zoom fix 77be9628](https://github.com/afsar069/akexplained-site/commit/77be962816f807659c83b71d8b3a446a7829a57d) on `feature/literary-galaxies` is ready for desktop review. Production remains [PR #442](https://github.com/afsar069/akexplained-site/pull/442). In `assets/galaxy/scene.js`, wheel travel keeps the sky centred, nearby stars grow and fade, and scrolling back retraces the same path. No new media downloads, account changes or database changes. The next step is owner review before publication.

Eleventy, the internal link check and the expanded Chromium tests in `tools/test-literary-galaxies.cjs` passed. See the [motion measurements](literary-galaxies.md#motion-and-verification).

## Literary Galaxies desktop release, December 22, 2026

Branch `feature/literary-galaxies`, [implementation 82e1c040](https://github.com/afsar069/akexplained-site/commit/82e1c040f605b0735265e84bbd90bdbce446a9e1). The owner approved publication. [PR #442](https://github.com/afsar069/akexplained-site/pull/442) merged the reviewed branch at `a525ccf5` into [main cc92fe0c](https://github.com/afsar069/akexplained-site/commit/cc92fe0ce9d3ae29e833a81d3e6fc380ecc95bf4). [Open the live desktop viewer](https://akexplained.com/#literary-galaxies). Cloudflare Pages confirmed the production deployment and all 222 public galaxy files matched the tested release. No account, access, database or Android changes.

The build, internal links and Chromium checks passed. See the [technical report and test results](literary-galaxies.md) for the files in `assets/galaxy/`, local browser storage and review steps. Next, incorporate the owner’s British writer list revisions when available.

## Desktop Literary Galaxies, December 21, 2026

Live on desktop via [PR #441](https://github.com/afsar069/akexplained-site/pull/441), tested `85207b6e` and merged `019aafdc`. [Open Literary Galaxies](https://akexplained.com/#literary-galaxies) below Quizzes & Practice Zone. The timeline travels forward or back to a selected age. Scrolling through the galaxy also dismisses an open writer or work. Cloudflare production succeeded and all 220 galaxy files matched. No account, database, access or app changes. Next, review the British writer list and illustrations when the owner supplies the planned edits. See the [release checks](literary-galaxies.md).

## Dashboard D4–D7, December 18, 2026

Branch `fix/dashboard-progress`, [implementation f85ce503](https://github.com/afsar069/akexplained-site/commit/f85ce503b4cda0d3c32a129ee2b59d615ab5b93e). Built and tested locally, pending production approval. Saved Daily and exam answers now contribute to dashboard progress. Weekly ranking follows the all-time duplicate rules within the seven India calendar days. Master level shows outstanding ages or regions until every one is cleared. The three saved-practice views use the dashboard profile.

- `supabase/migrations/20261218090000_dashboard_progress.sql` uses the current account, completed attempts after activation, answered slots and the original version's taxonomy. Activity counts repeat attempts. Distinct marks prefer the latest certified answer. The weekly function uses the existing continuity views. No new stored answers or changes to the all-time board.
- `assets/dashboard.js` uses the combined response, falls back to the old data path if the function is missing, and retains the 10,000 detail limit with full daily rollups. The level message and profile fixes share the existing components.
- Local production build, 162,345 internal links, `tools/test-dashboard-progress.mjs` in isolated PGlite, `tools/test-dashboard-session.mjs` in Chromium web and Android mode, header, Last Result and web practice checks passed. Synthetic data included the India cutoff, mixed records and 10,006 answers. No live writes or physical phone testing.
- Verify the final browser checks. After owner approval, apply the migration, verify the signed-in and anonymous permissions, then publish the web change. Production is still on #430.

## Dashboard results and notifications live, December 18, 2026

[PR #430](https://github.com/afsar069/akexplained-site/pull/430) on `fix/dashboard-result-and-bell` merged as [24a19521](https://github.com/afsar069/akexplained-site/commit/24a195211c10ddefc8b18c736783636a70438666). [Last Result](https://akexplained.com/dashboard/last-result/) opens the newest completed CBT with at least one answer across account and older saved results (D3). The bell retries failed read checks and counts only confirmed unread messages (D8).

- `assets/last-result.js` compares completion times from the student's own `adaptive_attempts` exam row, `latest_cbt_results` and CBT `quiz_runs`. The account query only selects metadata. `eleventy.config.js` builds the route index. The original test engine checks access before opening the attempt and review. `dashboard/last-result/index.njk` shows a summary if the test has no current route.
- `assets/account-menu.js` retries after 3, 10 and 30 seconds, on reconnect and on reopening the bell. The two Android buttons stay in sync. Account changes cancel retries. Quote Wall activity keeps its own count.
- [Browser checks](https://github.com/afsar069/akexplained-site/actions/runs/50127781869) passed. Local production build and 162,345 internal references passed. `tools/test-last-account-result.mjs`, `tools/test-last-result.cjs`, `tools/test-dashboard-session.mjs`, `tools/test-dashboard-header.mjs` and `tools/publisher/test-bell.cjs` covered the result, review, denied access, account switches and retry cases. Chromium used synthetic accounts on web and in Android app mode. No physical-device or live account test. No database writes or migrations.
- Cloudflare production deployment `0a4963b8` succeeded. Public dashboard, Last Result and NET July 2016 Paper II responded. All 686 route entries and the deployed dashboard, account menu and Last Result scripts matched the tested build. No release blockers. D4–D7 are still open. Await the owner's next selection before changing them.

## Current plan in My Account, December 17, 2026

[PR #429](https://github.com/afsar069/akexplained-site/pull/429) on `feature/account-plan-button` ([42f9b71](https://github.com/afsar069/akexplained-site/commit/42f9b7153d04537e0a770fa4c6ede0428df78850)) merged as [5b55136](https://github.com/afsar069/akexplained-site/commit/5b5513608e4d0145cc577a210bbc32c98a85d646) with owner approval. Cloudflare Pages deployed it to production.

- `account/index.html`, `assets/profile.css` and `assets/account.js` put the plan link below the account identity. Only an active personal All Access pass qualifies, including a gifted or promo pass. Admin permissions and global trials do not establish a personal subscription. Upcoming passes show their start in My Subscription. A failed lookup offers a retry.
- Account and `assets/pass.js` explicitly filter by the signed-in user because admin read policies cover multiple accounts. No changes to pricing, checkout, permissions, literary levels, public profiles or the database. These labels describe a plan and do not certify a payment or academic level.
- [GitHub run 50126139557](https://github.com/afsar069/akexplained-site/actions/runs/50126139557) passed on `851d5b5` with #428 included. Local production build and 162,345 internal link checks passed. `tools/publisher/test-profiles.cjs` covered keyboard, mobile, pass states, user scoping, public privacy and retry. A separate synthetic Chromium check verified automatic changes at start and expiry. No real account or purchase was used.
- Cloudflare preview `bff47639` and production `87cbbe4f` succeeded. Verified account, pass, profile and dashboard pages and three matching assets. No blockers. Before introducing a second paid plan, agree the access rules and update the single-pass mapping to distinguish plan IDs.

## Dashboard session changes, December 17, 2026

[PR #428](https://github.com/afsar069/akexplained-site/pull/428) on `fix/dashboard-session-privacy` ([242f9fe4](https://github.com/afsar069/akexplained-site/commit/242f9fe4)) covers the first two dashboard audit findings. Signing out or switching accounts clears the previous student's progress on Ages and Topics (D1) and resets both notification bells (D2). The new account gets its own notifications. Progress follows the main dashboard's existing account-change message until the page reloads.

`assets/dashboard.js` listens before loading the session and invalidates all dashboard views, including cached history entries. The separate Quote Wall widget keeps its DOM elements for its own sign-out handler. `assets/account-menu.js` detaches the panel and listeners, resets the indicators and ignores late loads and read responses. No database migration, native app build or account data change is needed.

Reproduced stale Ages rows on the prior build. The production build, 162,345 internal link references, syntax checks, `tools/test-dashboard-session.mjs`, `tools/test-dashboard-header.mjs`, `tools/publisher/test-bell.cjs` and both modes of `tools/adaptive-tracking/phase12-pilot-browser.test.mjs` passed locally. The new session test in `.github/workflows/account-practice-choice.yml` uses synthetic auth events and delayed responses in Chromium. Android coverage uses app mode. No physical device or production account was used.

[Browser checks](https://github.com/afsar069/akexplained-site/actions/runs/50125219214) passed. Merged as [39e129ac](https://github.com/afsar069/akexplained-site/commit/39e129ac34eff5b6a3cb88743357323f5f7f38af) with owner approval. Cloudflare published D1 and D2 and the live assets were verified.

## Dashboard notebook and profile photo

[PR #427](https://github.com/afsar069/akexplained-site/pull/427) on `fix/dashboard-notebook`, [implementation 16975bf9](https://github.com/afsar069/akexplained-site/commit/16975bf9). The button in `dashboard/index.html` opens the existing device notebook through `assets/study-tools.js`. Desktop shows the label and count. Small screens show an icon with a badge for saved questions. The account Mistake Notebook stays separate. The dashboard styles crop the image while letting the gold ring animate. In `assets/account-menu.js`, Android's app bar and dashboard share one notification panel and read state.

Local production build and link scan passed with 162,345 references. `tools/test-dashboard-header.mjs` uses a simulated account in Chromium at 320–1440 px and in Android app mode. It checks the button order, photo, device notebook and bell. The notification, study control and Mistake Notebook regression tests passed. No physical device or live account changes. Merged to `main` as [d00ebcce](https://github.com/afsar069/akexplained-site/commit/d00ebcce). No Supabase update required.

## Writer profile bug fixes live on December 17, 2026

[PR #426](https://github.com/afsar069/akexplained-site/pull/426) from `fix/profile-flow` passed [GitHub checks](https://github.com/afsar069/akexplained-site/actions/runs/50115578858) on [1bb01bc](https://github.com/afsar069/akexplained-site/commit/1bb01bcdc2cd5c7fea0cebf9915338d61dc88005) and merged with owner approval as [49d4b79](https://github.com/afsar069/akexplained-site/commit/49d4b79a001234e923b75f0dc87a6a92aa5eb456). Cloudflare Pages deployed it to production.

The account form locks during saves and rechecks sharing before publishing from a stale tab. On withdrawal, an invalid bio stays in the editor while the service keeps the saved bio. No database, Edge Function, account or default visibility changes were needed. [Files, verification and remaining live check](quote-wall/MY-PUBLISHER.md#writer-profile-bug-fixes-live-on-december-17-2026).

## Writer profiles live on December 17, 2026

[PR #423](https://github.com/afsar069/akexplained-site/pull/423) from `feature/unified-profile` merged as [8def5e4](https://github.com/afsar069/akexplained-site/commit/8def5e4aec11f5927193edd7144fddc229a92068) with owner approval. Cloudflare deployed it to production. This supersedes the earlier pre-release notes.

Both writer profile migrations and `publisher-reading` version 2 are live. New sharing choices default to off. No existing user was opted in, and there were no new security advisor findings. SQL, consent and service tests used synthetic accounts. Live checks covered public routes and access restrictions. [Release evidence, migration versions and next check](quote-wall/MY-PUBLISHER.md#writer-profiles-live-on-december-17-2026).

## Literature levels and writer discovery, December 17, 2026

[PR #423](https://github.com/afsar069/akexplained-site/pull/423) on `feature/unified-profile` now includes [8d5781c](https://github.com/afsar069/akexplained-site/commit/8d5781c04d4ebbb50ea1cd5c0a86c714a3661dfa). Writers can opt in to showing English and World Literature levels after starting each subject. My Publisher supports guest username search, and members can open both connection lists from profile counts. Isolated PostgreSQL, Edge, gateway and browser tests passed locally. Production is unchanged. Check the latest PR checks before seeking profile release approval. [Implementation and required migrations](quote-wall/MY-PUBLISHER.md#literature-levels-and-writer-discovery-december-17-2026).

## Unified profiles, December 17, 2026

On `feature/unified-profile`, [PR #423](https://github.com/afsar069/akexplained-site/pull/423) contains [implementation ead6f99](https://github.com/afsar069/akexplained-site/commit/ead6f99a76b2b4a83ab694696b34a44a0c8faa9a). Built and tested on synthetic accounts only. The six sections of `account/index.html` keep account editing and writer consent together. Optional college is stored as user-editable `ak_college` in Auth metadata and never used for access. Writer creation remains optional. The public page excludes college, email, exam choices, results and pass details. Existing review, leaderboard and member visibility rules continue. No live profile migration, service deployment or merge. Check PR status and follow the [profile release checklist](quote-wall/MY-PUBLISHER.md#unified-profiles-december-17-2026) after approval.

## My Publisher local preview

Branch `feature/my-publisher-community` through `eda8523` builds the shared mobile and desktop literary feed, consent-based guest reads, a private story queue, reviewed GitHub pages and guest story discussion. [Audit, evidence and release checks](quote-wall/MY-PUBLISHER.md). The local production build, internal links, isolated database, API and browser checks passed. No hosted resources, production migration, push, merge or new CI run. Next, review the offline screens with the owner before connected staging and release decisions.

## Web dashboard orbit update

December 15, 2026. [PR #409](https://github.com/afsar069/akexplained-site/pull/409) from `feature/dashboard-v3` at `764947e` merged as [e512521](https://github.com/afsar069/akexplained-site/commit/e512521771efdc18dddaea0da20ab29eeb184416). Cloudflare confirmed this production deployment on akexplained.com and www.akexplained.com. In `assets/dashboard-overview.css` and `assets/dashboard-overview.js`, the six lights pass in front of the portrait on roughly 6% narrower orbits. The lines remain behind the photo. Top students no longer mounts the animated trophy. Ranking and account data are unchanged.

The production build, 157,586 internal reference checks, `tools/test-last-result.cjs` and Cloudflare preview passed. Local Chromium with a sample profile verified complete orbits, foreground crossings, the clickable profile, pause, both standings and no trophy requests at 320, 390, 1024 and 1490 px. No real account was used. No further deployment step or pending CI for this update.

## Web dashboard release

December 15, 2026. The owner approved publication of V4 with the welcome portrait moved to the right. The `feature/dashboard-v3` branch includes [#406](https://github.com/afsar069/akexplained-site/pull/406). [49157d8](https://github.com/afsar069/akexplained-site/commit/49157d83d2277f7debe62bc95c36be6f604a22a2) updates `assets/dashboard-overview.js` and `assets/dashboard-overview.css` with the original left greeting, a linked student photo or avatar, three sparkling orbits, pause support and a reduced-motion layout.

- Supabase migration `20261215083651_dashboard_weekly.sql` was applied after two local passes in one disposable PostgreSQL database. The two public functions run as the caller. The cross-student query runs in `dashboard_private.weekly_leaderboard()` with fixed output and no user parameter. Readback confirmed authenticated execution, no anonymous grants and array results for both authenticated-role calls. The advisor check found no new issue. No student data was edited.
- Production build with the student tools and Quote Wall flags enabled wrote 1,671 files. `tools/adaptive-tracking/phase10-link-check.py` found no broken references across 1,670 pages. `tools/test-dashboard-weekly.cjs`, `tools/test-last-result.cjs` and `tools/announcement-bar-browser.test.mjs` passed. Local Chromium checks with sample data covered the picture and avatar fallback, motion, narrow and desktop layouts, 10,040 answers, standings, failed reads, study tools, account changes and quick links. No real student account was used.
- [PR #408](https://github.com/afsar069/akexplained-site/pull/408) passed preview checks and merged to main as [593c9a9](https://github.com/afsar069/akexplained-site/commit/593c9a9665776f51c163ec182010dcd867747da9). Cloudflare confirmed the same commit as the successful canonical deployment on akexplained.com and www.akexplained.com. GitHub reported the Pages check successful. No pending CI or rollout step remains. The next separate design task is the post-result celebration overlay, pending direction from the owner. The V4 and V3 notes below record the earlier previews.

## Web dashboard V4

December 15, 2026. Local `feature/dashboard-v3`, commit `83be602` after the V3 preview, based on [#405](https://github.com/afsar069/akexplained-site/pull/405). The owner requested revisions before publishing. No remote push, PR, CI run, database change or deployment was made for this preview.

- `assets/dashboard.js`, `assets/dashboard-overview.js` and `assets/dashboard-overview.css` show the existing photo with avatar fallback, quiz and question counts, distinct-question marks, activity over 7 days, 30 days or the full history, both ranks, animated streak flames, weekly and all-time top students, faceted stars and grouped links. The sidebar and Android experience stay separate. Activity uses local calendar days and includes repeats. The 30-day chart groups three days per point. The all-time chart groups the full range into up to ten intervals. A point reveals its dates and counts.
- Pending SQL in `supabase/migrations/20261215083651_dashboard_weekly.sql`. The new authenticated `dashboard_weekly_leaderboard()` uses today plus the six preceding dates in India, with at least one answer in the period. The latest answer per question earns one mark if correct. Ties use accuracy, distinct questions, earliest participation in the period and user ID. Only the top ten display fields and caller's own standing are returned. Existing all-time `leaderboard()` and staged ranking stay independent. If weekly data is missing the page labels this and falls back to all time.
- The invoker function `dashboard_activity_history(p_zone)` uses the caller's own attempts for daily counts and overall marks when detail exceeds 10,000 rows. Incomplete periods are labelled unavailable on failure. Detailed topics and levels retain the prior cap.
- Production-mode Eleventy wrote 1,671 files. A scan of 1,670 HTML pages checked 2,119 internal targets with zero missing. `node tools/test-last-result.cjs` passed with dashboard and result regressions. `tools/test-dashboard-weekly.cjs` passed in disposable PGlite 0.6.3 using `NODE_PATH` pointing at its temporary node_modules. Tests cover the IST boundary, repeats, tie order, deleted and inactive accounts, top ten, caller rank outside the ten, anonymous grants, own history and empty results.
- Local Chromium with simulated accounts passed 15 widths (320–1,490 px), uploaded image and failed-image fallback, both standings, history with 10,040 answers, missing RPCs, all 15 example shortcuts, notebook, revision, analytics, level switching, guest, sign-out and reduced motion. Offline HTML from the verified ZIP passed both period switches. Review artifacts use sample data. Real sign-in, live writes and production query performance remain unverified.
- Next action is owner review. After approval, reconcile main, review migration compatibility and cost, verify both functions with the deployment's roles, and run CI and release checks before making the web dashboard live. No pending CI run.

## Web dashboard preview

December 15, 2026. Built and tested locally on `feature/dashboard-v3`, commit `9f71bf8` based on [8bec90f](https://github.com/afsar069/akexplained-site/commit/8bec90f). No push, PR, CI run, staging deployment or production release for this change.

- `dashboard/index.html` loads `assets/dashboard-overview.css` and `assets/dashboard-overview.js`. The web main view in `assets/dashboard.js` uses eight local WebP illustrations in `assets/dash/`. The existing sidebar, account and notification controls, Android view, result page and shared navigation remain intact.
- Six buttons explain the student's current totals. The 7 and 14 day chart counts answers by local day, including repeats. The 8 week chart reuses Monday-based weekly buckets. Neither changes marks or rank. The original weekly accuracy chart remains available. A switch appears when both English and World levels have data. World still requires live questions. The original practice links keep their release and account checks. No database, API, access, saving or scoring changes.
- Production-mode Eleventy build with `CF_PAGES=1 CF_PAGES_BRANCH=main AK_ADAPTIVE_RELEASE_UI=true` wrote 1,671 files. A local scan of 1,670 HTML pages found zero missing internal targets among 2,119. `node tools/test-last-result.cjs` passed, including the new dashboard marks and period checks. `git diff --check` passed.
- Additional local Chromium checks with simulated accounts covered all six dialogs, pause/resume and reduced motion, all chart periods, both levels, guest, empty history, failed history, sign-out and 15 widths from 320 to 1,490 px. The review HTML includes sample data, including a World catalog entry. Notebook preview, keeping, filtering, retry, starting personalised practice, analytics filters and detailed topics/ages worked in the simulation. No real sign-in or account writes were exercised. ZIP integrity passed. Managed Chromium blocked direct file navigation. Loading the extracted HTML as an offline document passed, including notebook navigation and return.
- Superseded by the V4 preview above. The separate celebration overlay and mobile app stay out of this release.

## Earlier account updates

**December 15, 2026.** [Web test results V3](android-app.md#web-test-results-v3) passed local production-mode and browser checks on `feature/result-v3`. The owner requested publication. Account saving, exam access and the Android layout remain separate.

**December 14, 2026. Advanced Admin Analytics is live.** [PR #401](https://github.com/afsar069/akexplained-site/pull/401) added a read-only report above the [Students list](https://akexplained.com/admin/students/). Only the approved owner with current admin membership can read it. It covers completed account practice. Saving is still optional. [Release checks](adaptive-tracking-phase8.md#december-14-admin-release) · [Operating instructions](adaptive-tracking-phase12-runbook.md#operating-admin-analytics).

**December 14, 2026. Student learning tools are live.** [PR #400](https://github.com/afsar069/akexplained-site/pull/400) adds [Mistake Notebook](https://akexplained.com/dashboard/?view=notebook), [Personalised Revision](https://akexplained.com/dashboard/?view=revision) and [Advanced Analytics](https://akexplained.com/dashboard/?view=analytics) to the signed-in dashboard. Choose **Save progress to my account** before starting a Daily Quiz or CBT. Completed account attempts supply the new tools. Earlier records stay separate. The server now uses `ADAPTIVE_RELEASE_STUDENTS=learn`. [Release evidence](adaptive-tracking-phase11.md#december-14-student-learning-tools) · [Operation and containment](adaptive-tracking-phase12-runbook.md#operating-the-student-release).

**Earlier December 14, 2026. Optional account saving is live for signed-in students.** The owner approved the persistent Pages build setting, [PR #398](https://github.com/afsar069/akexplained-site/pull/398) and, after tests passed, publication of student saving in [PR #399](https://github.com/afsar069/akexplained-site/pull/399). Both merged. Use **Save progress to my account** on the Daily Quiz or CBT setup screen. Regular starts, guests, existing local work and paid entitlements continue as before. [Release evidence and limits](adaptive-tracking-phase11.md#december-14-student-account-saving). This supersedes older pilot and approval holds for this scope only.

**Earlier December 14 owner pilot.** Production Pages `2ad180c5-b63a-45ce-bca3-410337bba986` serves [66013af](https://github.com/afsar069/akexplained-site/commit/66013afcb01d4b3b24d1b7bfce416a92d0c208ec) with Android changes through main `c1cd952`. The owner reopened the saved result on a separate phone after signing in. Read-only checks confirmed the original completed attempt, two answers, the same score and no duplicate. [Mobile verification](adaptive-tracking-phase11.md#december-14-mobile-result-verification). All 128 ranking comparisons passed at recovery. [Recovery checks and current boundaries](adaptive-tracking-phase11.md#december-14-pilot-recovery-after-android-publication).

**Earlier December 14, 17:21 IST. Pilot writes paused during site recovery.** The automatic Pages build of main `7c0a6cf` replaced the opt-in site. One completed two-answer owner attempt is intact. Preserve Android 3B, 4A and 4B, the existing allowlist, master, freeze and initial activation. Restore the compatible build before owner verification. Keep PR #398 unmerged.

**Earlier December 14, 13:09 IST. Single-account activation.** The owner approved production deployment and activation for one admin. [Activation evidence](adaptive-tracking-phase11.md#december-14-approved-single-account-activation). Live Pages `33a28712-1cb1-488a-9b4d-fb7ebdfae2c1` serves the approved opt-in build `a1861d5`. Edge v3 admits only the verified admin, certified writes enabled, receipts and admin actions off. Normal links keep legacy behavior. Preserve the compatible pilot deployment on further releases. An automatic main build can replace it. [Owner quiz verification](adaptive-tracking-phase11.md#december-14-owner-quiz-verification) passed for save, database retry, second-tab resume, completion, score, history and all 128 leaderboard cases. Reopening the completed result on a separate physical device remains pending. Use the after-write pause if needed. Keep PR #398 draft and unmerged. All earlier access and approval holds below are historical.

A dated snapshot so a new session (or a different AI) can pick up without re-reading the chat history.
The **rules** live in `CLAUDE.md` (rules 9–14); this file is only *current state + what is pending*.
Keep it updated when the state changes.

## Earlier Phase 12 pilot preflight — 2026-12-14

One-administrator pilot authorized. Activation stopped before any production change. Management API token rejected (HTTP 401), Edge still returns disabled 503, writes paused, no adaptive attempts. All 128 board comparisons matched. Read-only reconciliation and preview found 484 late answers, 8 runs and 6 newer results with zero conflicts. Retain all six older versions. Refresh only the scoped Edge credential, then recheck and catch up before deployment. Do not refreeze. PR #398 remains draft and unmerged. [December 14 checks](adaptive-tracking-phase11.md#phase-12-one-account-pilot-preflight-december-14)

## Phase 12 release checks passed — 2026-12-13

[Draft PR #398](https://github.com/afsar069/akexplained-site/pull/398) includes reviewed main `b964276` on the feature branch. Both GitHub workflows passed on [bbe4ed8](https://github.com/afsar069/akexplained-site/commit/bbe4ed8fa693776e05216de91664deab420bad4d). Local builds retained Quote Wall, passed link checks and reproduced the pilot output. Canonical Pages serves main with the pilot flag absent. The frozen count, ledger, catalogue, paused writer, disabled 503 and all 128 board comparisons matched at the release check. Next is explicit pilot approval and fresh cutover checks. Merge requires separate approval. [Latest release checks](adaptive-tracking-phase11.md#phase-12-android-article-update-and-release-build).

## Phase 12 paused baseline complete — 2026-12-13

All ten approved production migrations passed independent review. The ledger has 48 entries, original history intact. The secure connected operator completed the historical procedure without another Windows command. All 17,813 answers, 326 runs and 20 results reconcile with zero missing or conflicts. A fresh catch-up sweep added zero rows. The baseline froze at 19:58 IST with 17,813 marked answers. All 128 same-snapshot leaderboard comparisons and the actual public RPC matched. Accounts, profiles and passes retained their checked counts.

Adaptive writes remain paused, activation time is null and there are zero adaptive attempts. Edge release flags remain unset and POST/OPTIONS returned disabled HTTP 503 at 19:59 IST. No adaptive advisor warnings or health issues. Main and canonical Pages remain at `9b75ff4`. Keep the pilot off and PR #398 draft and unmerged. [Completed evidence and remaining activation work](adaptive-tracking-phase11.md#phase-12-historical-reconciliation-and-paused-baseline-freeze).

## Adaptive disabled production endpoint — 2026-12-13

PR #398's disabled-endpoint milestone is verified. Saved-token Management API access succeeded; `adaptive-tracking` version 1 was deployed from feature `3f748f2` with all release flags unset (default-off). Credential-free POST and OPTIONS both returned HTTP 503, `adaptive tracking disabled`, and private/no-store at 10:27 IST. Seven existing functions remain unchanged. No migration, pilot activation or main merge occurred; the legacy Pages deployment still serves production. Next is the pinned additive migration/reconciliation sequence with the endpoint disabled. [Deployment evidence, scoped credential limitation and exact next action](adaptive-tracking-phase11.md#phase-12-disabled-production-endpoint-verified--2026-12-13).

## Adaptive release scope review — 2026-12-12

Handoff candidate added on the feature branch. Default-off production Edge, opt-in account pilot, shared leaderboard, and after-save pause are reviewed separately from the disabled hosted staging endpoint. A paused account attempt remains readable and legacy writing keeps its existing behavior. See [verification and next action](adaptive-tracking-phase11.md#production-transport-writer-handoff-and-recovery-candidate--2026-12-12). Production activation requires explicit owner approval.

Current continuation: staging disabled by independent HTTP 503 probe. Physical Android accepted in observed scope with two completed results, three unchanged legacy fixture answer rows and no legacy runs. Production catalogue compatible in the new read-only snapshot. No production adaptive schema. The feature candidate and [Phase 12 runbook](adaptive-tracking-phase12-runbook.md) are for review. Production routing, old-writer transition and safe after-write rollback remain open. See [latest evidence](adaptive-tracking-phase11.md#remaining-acceptance-review--2026-12-12). No production writes or additional spend.

Owner agreed to start the scoped plan. The first Android CBT implementation and local mock-browser checks are complete. Hosted build/isolation and the physical device gate are pending. See the latest [Phase 11 checkpoint](adaptive-tracking-phase11.md) for evidence and next action. The paragraph below is the earlier review snapshot.

[Phase 11 / Phase 12 review](phase11-phase12-release-scope-review.md) is a proposal awaiting owner approval, not a change to mandatory acceptance or permission to release. Review branch `review/phase11-phase12-scope`, source feature `6f7a3fb`, main `4609f5f`. Reused actual restore, backup readback, Google/TWA and unchanged successful integrated regression. Current merged-tree build/link audit passed (1,667 pages, zero failed references); 127 public banks/7,441 slots and read-only live gated 286 banks/18,381 slots passed checked compatibility/collision rules. Staging adaptive privilege boundaries passed; two advisor warnings remain for explicit disposition. Canonical production remains one public file behind main. No production changes or additional expenditure. P11 OPEN; P12 BLOCKED. Next: owner scope decision; narrowly isolated actual Android CBT UI interruption/reconnect/duplicate-submit, data/ranking/cutover and non-destructive rollback acceptance, then separate final release approval. No routine repeat restore, physical-copy expansion, Windows audit or unrelated tuning.

_Last updated: 2026-12-14 (Android 4B CBT Scoreboard & Review — Figma header & 3-square filters publication approved)_

## Android 4B CBT Scoreboard & Review (Figma 4B + Review Polish) — 2026-12-14 (publication approved)

- **Owner instruction**: Implement Figma `4B · CBT Scoreboard & Review` with tactile 3D buttons in the Android TWA app only (`html.ak-android`, up to `1023px`), including the Figma green review header card (`SCOREBOARD - SET ...`, score + percentage, `Time · Right · Wrong · Skipped`, `Retry Wrong (X)` + `Download PDF`) and a single-row 3-column softly-rounded square (`10px`) filter indicator strip (`All`, `Incorrect`, `Correct`), while keeping Chrome Desktop/Mobile Web, standalone Chrome PWA, and all scoring/review logic unchanged.
- **Branches & files changed**: `android-cbt-scoreboard` (`7c0a6cf`) and `android-cbt-review-filters` (merged to `main`), modifying `assets/android-home.css` and `assets/cbt.js` (`isTwa` guard only).
- **Verified**: `npx eleventy` clean build (`1668 files`), plus headless Chrome CDP (`verify-cbt-scoreboard.mjs`) across TWA widths `320px`, `360px`, `390px`, `768px` (`overflowX: 0`, `.cbt-cheer` and `.cbt-revtop` dark forest `#194a35`, `.cbt-revkicker` `SCOREBOARD - SET 1`, `#cbtCards` + `#cbtRevPdf`, `visibleFilters: 3` on a single Y-row with `10px` radius and `3px` 3D depth) and Chrome Web `390px`/`1280px` untouched (`hasAkAndroid: false`, `filterBottom: 1px`).
- **Next**: **5 · Daily Quiz** or **6 · Student Dashboard** (per owner's choice).

## Android 4A CBT Active Test (Figma 4A) — 2026-12-14 (publication approved)

- Implemented the **Figma `4A · CBT Active Test`** design (`xhFsoitAFaPQFARiR4T2hB`)
  with 3D tactile buttons across all CBT test pages (`body:has(.cbt-body)`
  covering MCQ set tests, custom `build/` tests, NET PYQs, UP PGT, and mock
  CBT engines) strictly for `html.ak-android` (up to 1023px) in
  `assets/android-home.css`, leaving Chrome website, standalone PWA, `cbt.js`
  scoring/submission logic, and `4B` Scoreboard untouched:
  - Pre-test `.cbt-start` screen: forest-green hero card, sage `.cbt-facts`
    tiles, 3D `Level` / `Negative marking` pills, and full-width Gold 3D
    `Begin the test` button.
  - Active test (`#main.cbt:has(.cbt-bar)`): hides `.pagehead` once active so
    the sticky `#194a35` forest-green `.cbt-bar` (white set title, gold meta,
    question count, and `.cbt-clock`) sits cleanly under the floating header.
  - Crisp `#fff` question card with 3D option rows (`.cbt-opt` and `.is-picked`
    soft teal highlight), 2×2 3D pill navigation (`Mark for review`, `Clear
    answer`, `← Previous`, forest-green `Next →`), flush `#edf1e7` sage
    palette grid (3D numbered cells), Gold 3D `Submit the test` button, and
    3D confirmation modal buttons.
- Checks: `npx eleventy` clean (`1,668` files written); headless Chrome verified
  start + live active test flow on `/quizzes/mcq/elizabethan/set-1/` across
  `320`, `360`, `390`, `768px` TWA (`0` overflow, flush `sideWidth == qcardWidth`,
  `3px` 3D borders) and Web (`390`, `1280px` — original `rgb(246, 235, 203)` /
  `rgb(17, 49, 47)` bars and hero untouched). Owner authorized implanting `4A`
  into the Android app (`main`, 2026-12-14). Next: Scoreboard (`4B`), Daily
  Quiz (`5`), or Dashboard (`6`).

## Android 3B Age Set List (Figma 3B) — 2026-12-14 (publication approved)

- Implemented the **Figma `3B · Set List (Age Hub)`** design
  (`xhFsoitAFaPQFARiR4T2hB`) across all `/quizzes/mcq/<age>/` pages
  (`body.mcq-sec-page:has(.agehub-body:not(.mcqb))`) strictly for
  `html.ak-android` (up to 1023px) in `assets/android-home.css`, leaving Chrome
  website and standalone PWA untouched:
  - Forest-green `#194a35` hero card with gold eyebrow, age heading, short sub,
    and compact Gold 3D pill `Read the notes first →`.
  - `#edf1e7` sage 4-tile progress strip (`Answered`, `Right`, `To redo`,
    `Still to see`, plus `#ageFresh` sage strip when empty).
  - Compact left-aligned 3D difficulty pills (`All`, `Easy`, `Medium`, `Hard`)
    without extra topic/label/paragraph clutter (`.agehub-ready`, topic
    dropdown, count/intro text, number badges, and tag chips hidden cleanly in
    TWA mode to match the minimal Figma `3B` frame).
  - Clean minimal Set Cards (`Set N · Title`, single-line clamped summary, and
    compact left-aligned 3D pill CTA: `#194a35` for `Start` / `Do it again`,
    Gold `#e9b957` for `Carry on` / Lock / `Get Access` on warm gold
    `#f4eacf` cards).
  - Compact `Build your own test` (`Build a test →` 3D pill) and flush
    `Read before you practise` / `Other ages` horizontal 3D button rows.
- Checks: `npx eleventy` clean (`1,668` files written); `306` internal links
  across `/quizzes/mcq/elizabethan/`, `/quizzes/mcq/old-english/`, and
  `/quizzes/mcq/american-colonial/` verified (`0` broken); headless Chrome
  verified TWA (`320`, `360`, `390`, `768px` — `0` overflow, `3px` 3D borders)
  and Web (`390`, `1280px` — original `1px` borders unchanged). Owner approved
  merging `android-age-set-list` to `main` on 2026-12-14. Next: CBT Active
  Test (`4A`), Scoreboard (`4B`), Daily Quiz (`5`), or Dashboard (`6`).

## Android MCQ Hub (Figma 3A) — 2026-12-13 (publication approved)

- Implemented the **Figma `3A · MCQ Hub`** design (`xhFsoitAFaPQFARiR4T2hB`) across
  `/quizzes/mcq/` and sibling MCQ category hubs (`body.mcq-sec-page:has(.mcq-modes)`)
  strictly for `html.ak-android` (up to 1023px) in `assets/android-home.css`,
  leaving Chrome website and standalone PWA untouched:
  - Forest-green `#194a35` hero card with gold eyebrow, `MCQ Practice` title,
    clean sage lede, and single-row 3D mode pills (`Daily Quiz`, gold active
    `MCQs`, `PYQs`, `Mock Tests`).
  - Dark `#182f43` 3D `Not Sure Where To Begin?` card with gold 3D `→` button.
  - `#edf1e7` sage container (`20px` radius) holding compact horizontal pastel
    category rows with 3D bottom borders, press animations, and right-aligned
    3D `Open` (`#194a35`) / `View plan` (`#fff`) pills.
  - Matching `#edf1e7` Practice Zone / Topic containers with 3D clickable
    cards and 3D `← All MCQ categories` / age cards on category hubs.
  - Single-line top announcement/trial green bar (`.site-ann-offer`) inside
    `html.ak-android` (`assets/announce-bar.js` + `assets/android-home.css`):
    wraps the entire announcement text in one full-width clickable link
    (`.site-ann-full-link` → `/login/`) on a single `28px`-tall row (`320`–
    `768px`, `0` truncation) across every Android app page.
- Checks: `npx eleventy` clean (`1,668` files written); `237` internal links
  across `/quizzes/mcq/` and `/quizzes/mcq/british-literature/` verified (`0`
  broken); headless Chrome verified TWA (`320`, `360`, `390`, `768px` — `0`
  overflow, `3px` 3D borders, `annHeight: 26–30px`, `annHref: /login/`,
  `annTruncated: false`, full-width link) and Web (`390`, `1280px` — original
  layout and `1px` borders unchanged). Owner approved merging `android-mcq-hub`
  to `main` on 2026-12-13. Next: Age Set List (`3B`) or Daily Quiz (`5`).

## Android Article Reading polish — 2026-12-13 (publication approved)

- Refined all `/notes/...` article reading pages (`layout: base.njk`,
  `body.android-article-page`) strictly for the Play Store TWA package
  (`html.ak-android`, up to 1023px) on branch `android-article-polish`, leaving
  desktop/mobile Chrome website and standalone PWA untouched:
  - Kept the article heading (`h1`) visible on all `body.android-article-page`
    templates (including articles without `hero_image` such as
    `/notes/literary-theory-deconstruction/`) and hid the subtitle (`p.lede`),
    eyebrow, and `UGC-NET / PGT / MA / BA / STATE PSC` exam tag pills so the
    hero consistently shows artwork (when present), heading, read time/date,
    and `Share` / `Print`. (`637` links verified across 4 article routes, `0`
    broken, `h1Visible: true` everywhere.)
  - Fixed Mind map contrast (`#article-study-map-title`) where the generic
    article `h2` color had overridden `.study-map-hub` styling: now dark forest
    green background with bright gold heading and white title.
  - Converted **Related articles** from plain list rows into full-width
    single-row horizontal 3D buttons (`.rellist a`).
  - Converted **Download important books for NET**, **Need guidance? Contact
    here** (slimmer dark teal bar), and single-line **Your progress** / **Create
    a free account** into uniform full-width horizontal 3D buttons (`a.railbox`).
- Owner approved the updated screenshots on 2026-12-13 and authorized merging
  `android-article-polish` to `main` for the Android app. Next: Priority Page 3
  (MCQ Hub & Set List).

## Android Article Reading — 2026-12-13 (publication approved)

- Redesigned all `/notes/...` article reading pages (`layout: base.njk`,
  `body.android-article-page` when `extras` is active) strictly for the Play
  Store TWA package (`html.ak-android`, up to 1023px) on branch
  `android-article-page`, keeping the shared floating header and bottom tabs
  untouched. Owner explicitly approved merging to `main` for the app.
- Compact forest-green `#194a35` hero card displays any `hero_image` cleanly at
  top (`148px` banner) instead of the 540px full-bleed mobile scrim, followed by
  white title, sage lede, metadata pills, and uniform `40px` 3D `Share` / `Print`
  buttons.
- Clean white `#fff` reading card (`#d4dfd0` border) with `#edf5ee` 3D `On this
  page` TOC, comfortable `Literata` reading typography, `#194a35` headings, 3D
  accordions/quiz option buttons, forest-green `Test your knowledge` CTA card
  with Gold 3D `Start MCQ practice` button, uniform 2-column 3D `Previous / Next`
  series buttons (`.serialnav`), and `#edf5ee` 3D study rail cards.
- Normal website and standalone Chrome PWA retain their exact original hero and
  article presentation.
- Checks: `npx eleventy` clean (`1,668` files written); `478` internal links
  across `/notes/ages/elizabethan/`, `/notes/romantic-age/`, and
  `/notes/literary-theory-introduction/` checked (`0` broken); headless Chrome
  verified TWA (`320`, `360`, `390`, `768px` — `0` overflow, uniform `40px`
  `Share`/`Print` and `66`/`71px` `Prev`/`Next` heights) and Web/PWA (`390`,
  `1280px` — original `rgb(250, 245, 233)` hero untouched). Next: Priority 1
  Page 3 (MCQ Hub & Set List).

## Android Notes Hub — 2026-12-13 (publication approved)

- Redesigned `/english-literature/` strictly for the Play Store TWA package
  (`html.ak-android`, up to 1023px) on branch `android-notes-hub` (`46246c8`),
  matching the approved Figma design (`xhFsoitAFaPQFARiR4T2hB`). Owner
  explicitly approved merging and pushing to `main` for the app.
- Keeps the existing shared floating header and bottom navigation bar unchanged.
  Adds the forest-green hero card, 3D section jump pills (`British (20)`,
  `American (5)`, `Indian (6)`), all 20 British ages (plus American 5 and Indian
  English 6) as uniform-size 3D pastel buttons with `:active` press animation,
  and bottom 3D navigation buttons (`Previous page: ← MCQs` → `/quizzes/mcq/`,
  `Next page: Literary Criticism →` → `/literary-criticism/`).
- Normal desktop/mobile browser and standalone Chrome PWA views stay unchanged
  (`.android-notes-jumps` and `.android-notes-pager` stay `hidden` outside
  `ak-android`).
- Checks: `npx eleventy` clean (`1,668` files written, `127` question files
  checked); `157` references on `/english-literature/` verified with `0` broken;
  headless Chrome verified TWA mode (`320`, `360`, `390`, `768px` — uniform
  heights `129`/`135`/`135`/`128px`, `0` overflow, `0` JS errors) and Web/PWA
  mode (`390`, `1280px` — unchanged). Next: Priority 1 Page 2 (Article Reading).

## Dashboard Last Result — 2026-12-08

- First shipped as a summary in PR #383. The owner clarified that **Last Result
  must reopen the existing full CBT scoreboard**, including question review,
  explanations, time, marking settings and PDF. Branch: `codex/full-last-result`;
  publication follows the owner's existing instruction to make this feature live.
- `/dashboard/last-result/` now redirects to the original test with its latest
  account-owned saved state. Scoreboard, all/incorrect review, question-number
  links and PDF use the same CBT engine. Only the most recent detailed test is
  retained; a new completed test replaces it. The illustrated header stays hidden.
- `latest_cbt_results` + invoker RPC `save_latest_cbt_result` (migration
  `20261208063427_latest_cbt_results.sql`) are applied in Supabase. One row per
  user, RLS own rows only, no anonymous read/write/execute, account delete cascades.
  Only ids/options/settings/timing are stored. Late older saves cannot replace a
  newer end time. Existing quiz counts and answer tracking are unchanged.
- Questions still load through their normal access rules. A saved paid result
  cannot bypass an expired pass. Revision mismatches show an unavailable message;
  they never attach old answers to changed questions. Remote restores stay in
  memory and do not overwrite a local running test or add another quiz run.
- Submission shows saving/saved/retry feedback. Result navigation waits for the
  save; a failed save can be retried without adding another quiz. Guests keep
  local results. Tests completed before this feature have only a server summary:
  their selected answers cannot be recreated. The fallback explains this clearly.
- `/privacy/` and `/terms/` describe the latest detailed record and revision limit.
  `docs/db-notes.md` describes the table. Security advisors add no new findings;
  pre-existing Quote Wall info and accepted project warnings are unchanged.
- Checks: `npx eleventy`; `node tools/test-last-result.cjs` (summary fallback,
  login/empty/errors/account races/mobile); `node tools/last-result/test-full-result.cjs`
  (real CBT submit → account save → new browser → dashboard → same full score,
  timing/negative marking, review/filter/explanations/PDF/question links, no extra
  runs or local writes, account isolation, latest replacement/retry, free MCQ,
  PYQ, custom/random order, mixed difficulty and paid access); scratch PostgreSQL
  tests via `tools/last-result/test-db.cjs`. Production user attempts are not used
  for tests. Deployment is verified through Cloudflare's GitHub check.

## Fixed Android header — 2026-12-07

- Header stays at its existing top position while content scrolls underneath,
  with opaque backing, safe-area space and matching offline shell spacing.
- Android online visits refresh only the cached offline fallback when shared
  assets change; saved articles and service-worker cache policies are retained.
- Clean build and 130 browser checks pass; see `docs/android-shared-bars/`.

## Shared Android bars — 2026-12-07

- The owner requested the same home header and bottom tabs on every app page.
  Shared styling now covers all pages, including login, tests, dashboard, 404
  and the offline fallback; earlier tab-hiding exceptions are superseded.
- Notes/Quizzes destinations are retained. Login actions clear the tab bar,
  and the dashboard keeps the shared account controls.
- Clean build; 1,637 pages each have one header and tab bar; 165 browser checks
  pass. Details and captures: `docs/android-shared-bars/`.

## Android Quizzes tab destination — 2026-12-07

- The owner requested that the bottom Quizzes button open
  `https://akexplained.com/quizzes/mcq/` directly.
- Shared navigation applies this destination in the existing Android package
  mode, including the copied 404 page. The earlier Notes fix is retained;
  browser/PWA Quizzes destinations stay as before.

## Android Notes tab destination — 2026-12-07

- The owner requested that the bottom Notes button open
  `https://akexplained.com/english-literature/` instead of the Notes index.
- Shared navigation applies this destination only in the existing exact Android
  package mode, including copied 404 pages. Notes is marked current on the
  English Literature hub and on note articles. Browser/PWA destinations stay as before.

## Telegram channel correction — 2026-12-06

- The owner supplied `https://t.me/literarytalks` as their correct channel. The
  shared `/go/telegram` redirect now uses it for the app, website and footer;
  the previous `t.me/akexplained` destination belonged to someone else.

## Current Figma Android home — 2026-12-06 (publication approved)

- The owner requested the current Figma home in the app and explicitly authorized
  merging to main. Nine literature subjects, four practice shortcuts, support,
  social links, five video lessons and live rotating reviews are implemented.
- All 39 approved controls link to existing destinations. The existing search,
  auth/account, notifications, menu and four bottom tabs remain in use. Reviews
  reuse the existing escaped public feed; the design sample is not hard-coded.
- Exact Android package detection is unchanged. Browser/PWA before-after layout
  and style checks pass. The database, payments, service worker and native package
  are unchanged.
- Clean build; 115 browser checks pass; 154,038 internal references across 1,637
  HTML files resolve. Responsive captures and limitations are in
  `docs/android-home-figma/`. A real Play-installed launch and external
  video/social availability are not proven by the local mocked checks.

## Desktop-only WhatsApp shortcut — 2026-12-05

- Owner requested a floating green WhatsApp icon in a corner on the web, hidden on mobile.
  Follow-ups: remove the extra surrounding round background, border and shadow; fill the
  actual WhatsApp speech bubble green with a white outline and handset, including on hover.
  The shared header and copied 404 have one link to the existing `/go/whatsapp` shortcut;
  its destination matches the existing Contact page. No message is sent automatically.
- The 56px logo has a transparent 64px click target fixed 24px from the bottom-right on desktop browser screens from
  1024px with a fine pointer and hover. Phones, touch-only tablets, Android package mode,
  installed PWAs and print do not show it. No script or external widget was added.
- Clean build, 25 browser checks, and 149,975 resolving internal references. Evidence is
  in `docs/desktop-whatsapp/`. Refinement branch: `codex/whatsapp-filled-logo`.

## Android-only home — 2026-12-05 (publication approved)

- The owner approved the revised mockup: no Today in literature bar; compact exam and practice
  shortcuts; British Literature, American Literature, Indian English Literature, Literary Criticism,
  Cultural Studies and World Literature cards in two columns; the existing four bottom tabs.
  The owner's follow-up replaces Literary Theory with the working World Literature hub link.
- `codex/android-home-design` implements this only for the exact `com.akexplained.app` launch
  referrer, remembered in tab-scoped sessionStorage. Ordinary browser and installed PWA views
  keep the existing home. Shared auth/menu/search, paid access, service worker and manifest
  are unchanged. Every card uses an existing route or verified section anchor.
- Clean Eleventy build; 46 browser checks passed; all 148,339 internal references across 1,637
  HTML files resolve. Responsive and signed-in/guest flows pass; browser/PWA before-after
  layout/styles match. Evidence and the remaining real-phone launch check are in
  `docs/android-home/README.md`. The owner explicitly approved publishing only the Android
  design, with no change to Chrome browsing. Deployment follows merge to main; no Play Console
  or native-package upload is included.

## Compact homepage practice cards — 2026-12-05

- **Quizzes & Practice Zone** now matches the compact exam cards with 46px icons, larger golden titles and
  captions, and golden text on navy buttons. The four existing destinations stay on their corresponding cards.
  Desktop cards are about 185–210px high, with four columns from 900px of content width. Phone rows are 50px.
- Validation passed at ten widths from 320 to 1920px with no overflow. All practice destinations open, the
  Eleventy build passes, and all 146,649 internal references resolve. Included with the exam cards in PR #361,
  branch `codex/compact-gold-exam-cards`.

## Compact homepage exam cards — 2026-12-05

- **Pick Your Exam** shows four main cards in one row when the content width reaches 900px. The Others
  destination is now the heading's **Explore All Exams** link, visible on phones too. Tablets use two columns.
- Smaller icons and padding reduce desktop card height from about 237px to 185px. Titles and captions are
  larger in dark gold, with light golden text on navy Explore buttons. Phone rows are 50px high.
- Validation passed at ten widths from 320 to 1920px, with no horizontal overflow. All exam destinations
  open, the Eleventy build passes, and all 146,649 internal references resolve.
  Branch: `codex/compact-gold-exam-cards`.

## Homepage promotions carousel — 2026-12-05

- The slot below **Pick Your Exam** now holds the existing All Access pass banner and the approved navy
  **Study Resources** banner. The new banner links to Notes, Daily Quiz, MCQs, Previous-Year Questions and
  Mock Tests. Its main link jumps to **Quizzes & Practice Zone**.
- The two banners alternate every five seconds. Hovering or focusing a banner pauses the timer. The owner
  asked to remove the Pause, All Access and Study Resources controls. Both banners display as static blocks
  with reduced motion or without JavaScript. The All Access price still comes from the current plan.
  Branch: `codex/home-promo-carousel`.

## Homepage All Access pass banner — 2026-12-05

- The approved navy and green **English Literature Exam Prep / Start Free** banner sits directly below
  **Pick Your Exam** and opens `/pass/`. It keeps the wide 1920:400 proportions on desktop and stacks the
  message and offer on narrow screens. Its text is HTML over the small WebP background.
- `assets/home-pass-ad.js` reads the active All Access plan's public price and duration from `pass_plans`.
  The current plan is ₹299 for 30 days. If the price cannot be loaded, the link stays usable without a price.
  Branch: `codex/home-all-access-ad`.

## Homepage Literary Criticism and World Literature — 2026-12-04 (feature branch)

- The owner asked to replace the History of Literary Criticism period preview with **Literary Criticism**,
  showing one image-and-name card for each hub. It has five cards, including the existing Key Terms & Concepts
  hub. The following **World Literature** section has all 14 regions. Each card opens its matching hub or
  section on the complete page. Both sections use five cards per row on wide screens and fill the final row.
- `_data/homeCriticismHubs.js` reuses existing criticism artwork; World Literature reads the region registry
  directly. `_includes/home-literature-hubs.njk` renders both sections. The cards contain a picture and title.
  All 38 responsive picture sources exist and are below 200 KB.
- Validation: clean Eleventy build; nine viewport widths from 320 to 1833px; all 19 card clicks reach their
  destinations; images load and the cards work without JavaScript. No horizontal overflow or page errors.
  All 150,339 internal references across 1,637 HTML pages resolve. Built output changes only the homepage
  and `assets/home.css`, ignoring cache stamps.
- Branch: `codex/home-literature-hub-cards`. Awaiting merge approval.

## Homepage literature previews — 2026-12-04 (feature branch)

- The owner asked to remove the More arrow from **Indian English Literature by Ages** and **History of
  Literary Criticism**, then to fill spare space with another available card or enlarge the existing cards.
  Each section now holds its first six cards in `.age-preview`. Six fit in one row from 1120px of content
  width, five fill the width from 900px, and tablets show six in complete rows of two or three. The first five
  form a list on phones. Cards grow to fill the row if fewer are available.
- The heading links open the complete Indian timeline and all criticism notes, including on phones. The
  complete pages hold all six Indian English cards and all eight History cards.
- Validation: clean Eleventy build and 28 section checks across 14 viewport widths from 320 to 1833px.
  Every row fills its container, the sixth card appears when space allows, and five cards grow across the
  row when no extra card is available. Both full-page links open, all original cards are present, and the
  previews also work without JavaScript. No sideways scroll or page errors. All internal references resolve.
  The built output changes only `index.html`, `assets/home.css` and `assets/home.js`, ignoring cache stamps.
  Branch: `codex/home-literature-previews`.

## Green trial countdown — 2026-12-04

- The top bar and dashboard welcome now filter trial passes by the signed-in account. Admin accounts can
  read every pass, so the missing filter let a new student's trial appear as five days left on an admin's page.
- The top bar counts down from the saved expiry in 24-hour steps on an open page and updates when a tab is
  revisited. At expiry, it checks access again. A student whose personal or site-wide trial has ended sees
  **Upgrade your plan to get full access** if they have no active pass. The message slides across the green
  bar, and the whole bar links to the pass page with the owner's 2013 UGC NET paper as the return address.
  The site-wide trial can still extend access. The guest message describes the duration offered at sign-up.
- The database check showed the site-wide trial ended on 2 Dec and the personal trial is set to five days.
  This fix only changes the display. No trial settings, pass records or database policies were changed.
- Upgrade banner layout, owner follow-up on 2026-12-04: reduced the height from about 45px to 25px. The moving
  message is clipped at the account bar's left and right edges. On the dashboard it aligns with `.dashtop`.
  Verified both layouts at seven widths from 320 to 1920px. The whole green strip links to the pass page.

## Homepage statistics strip — 2026-12-04 (PR #353)

- Owner confirmed the **homepage**, immediately beneath its header image: dark navy strip, light numbers and
  labels, gold separators, continuous **left-to-right** scrolling. The owner chose title case in the heading
  typeface and asked to remove the pause button. The strip keeps moving on hover. It shows a static wrapping
  list with reduced motion or without JavaScript.
- `_data/homeStats.js` counts articles and free question files using the existing published registries and
  gathers the pre-built paid slots. `assets/home-stats.js` fetches only public `paper_catalog` metadata,
  paginated and restricted to Live; it never fetches question bodies. Dynamic Paper 1 routes are also supported.
  Unknown slots, Draft rows and duplicate/free set ids are excluded. A failed catalog read shows only the
  verified free statistics, not stale paid totals. Newly published articles/free files update with their build;
  paid publications update on the next homepage visit or when returning to its tab.
- Verified on 2026-12-04: **55 articles; 18,732 practice questions** comprising **3,559 UGC NET, 8,353 UP PGT,
  890 UP AP, 3,930 general Literature MCQs and 2,000 free quick-quiz questions**. Also **58 mock tests** and
  **57 previous-year papers**. These are question entries across available papers, not a claim of unique stems;
  mock/PYQ counts overlap the exam question totals. All 163 live catalog rows were matched to usable routes.
- Validation: clean Eleventy build; browser checks at 320, 375, 768, 1280, 1440 and 1920px; animation direction
  and seamless copies, reduced motion, Draft, failed fetch and no-JavaScript fallback passed.
  No page errors or horizontal overflow; all **150,296 internal references** across **1,637 HTML pages** resolve.
  Only the homepage, `assets/home.css` and the new script differ in the built output (ignoring cache stamps).
- The owner approved merging **PR #353** to `main` on 2026-12-04. Cloudflare Pages publishes from `main`.

## World Literature text width — 2026-12-04 (PR #352)

- The owner asked for the **Jump to a region** paragraph and the text at the bottom of `/world-literature/`
  to fill the available content width. Both sections now use `wl-copy`; its direct paragraphs, including
  the count and linked-pages lines, override the shared `p{max-width:74ch}` with `max-width:none`.
- **Validation:** clean Eleventy build; browser checks at 320, 375, 768, 1000, 1280 and 1833px confirm all
  seven paragraphs fill their container without sideways scroll or page errors. At 1833px, the intro grows
  from 679px to the full 1136px content width. All 14 regions, 359 cards and 14 jump targets remain present.
  All **150,295 internal references** across **1,637 HTML pages** resolve. A before/after comparison of
  **3,673 built files** changes only `/world-literature/index.html` and `assets/site.css` (ignoring cache stamps).
- The owner approved merging **PR #352** to `main` on 2026-12-04. Cloudflare Pages publishes from `main`.

## Key Terms term-strip thumbnails — 2026-12-04 (PR #348)

- The owner asked for the remaining small thumbnails in the same style as the existing ones.
- Added **238 distinct painted thumbnails** to the seven remaining parts. All **271 terms** now have their own
  192 × 120 WebP, displayed by the existing 56px thumbnail layout. The original 33 Figures of Speech images
  and mappings are unchanged. New files total 1,804,536 bytes; each is 3,666–11,478 bytes.
- `_data/keyTerms.js` maps each existing term name to its new file and descriptive alt text. Term names,
  order, article addresses and live/coming-soon behaviour are unchanged. No template or CSS change was needed.
- **Validation:** clean Eleventy build; all 271 image files have the expected dimensions; the 238 additions
  have distinct file hashes; original files match `main` byte for byte. Browser checks passed for all eight
  parts at 320px, 375px and 1280px (24 page/viewport checks): images loaded, 56px thumbnails, no sideways
  scroll or clipped term labels. All **151,539 internal references** across **1,651 HTML pages** resolve.
- The owner approved merging PR #348 to `main` on 2026-12-04. Cloudflare Pages publishes from `main`.

## Article Previous / Next links — 2026-12-04 (merged to main, PR #338)

- Audited all **55 notes articles** on current main (`2030b76`): **19 had no navigation at the end** — all 5 American
  Literature articles, all 6 Indian English Literature articles and all 8 History of Literary Criticism articles.
- Extended the existing `_data/eleventyComputed.js` fallback to these three series. Their existing registries supply the order,
  `notesIndex.js` supplies the article titles, and only written articles are linked. Each series stays separate; the first and
  last articles have only the available neighbour. Explicit `prev:` / `next:` links still win.
- **Validation:** clean Eleventy build (1506 pages); all 55 articles now have end navigation; exactly the 19 affected HTML pages
  changed, with the other built files byte-identical. All **104,732 internal link occurrences** resolved, including redirects.
  Playwright with mocked Supabase passed **38 article/viewport checks** (375px and 1280px) and **64 forward/back link clicks**;
  labels, titles, end placement, series boundaries and touch targets passed. All **56 existing front-matter links** were preserved.
- No database or access changes. The owner approved merging PR #338 to `main` on 2026-12-04; Cloudflare Pages rebuilds from `main`.

## World Literature — a new section, 2026-12-04 (**merged to main**, PR #335, merge commit `4b3716d`; taxonomy applied)

- **What the owner asked for (Hinglish):** "ek alag section banega word literature ka ek pura page jo literary theory ki trah
  menu me list hoga .. ye ek hub page hoga jisme greek roman african australiaan or jo bhi list m aata hai unke cards honge jab
  usar unko kholega to unke andar topic milenge hai country ke . Ye english literature m aata hia or hamro website pura literature
  leke chalti hai na ke sirf ugc net or ye net m bhi hai to agr taggigg nahi to tagging plan bnao or tag bhi karna hai uska
  structure bhi dekho.. or build karo". Earlier: "world wise bnana hai cards", "pehle article plan kro ... topic plan baad m krenge".
- **What was built:** `/world-literature/`, a hub of **14 region cards**, each opening its own page of chapters and the topics
  under them. **Re-planned the same day on the owner's word** (the first version put three writers in one card, so a writer's
  life and works had nowhere to go): now **359 cards — 266 writers, each with a card of their own, and 93 shared topics** — every
  one Coming soon, in order of time, numbered from 1 inside each region. The 14 region cards themselves were approved and did not
  change, and nothing had been published (0 live), so no address broke. Ten regions are read in English translation (Greek, Roman,
  French, Russian, German, Italian, Spanish and Latin American, Scandinavian, East Asian, West Asian) and four are written in
  English (African, Australian and New Zealand, Canadian, Caribbean). Menu item added in all three places, right after Literary
  Criticism. One registry `_data/worldLiterature.js` drives everything; the sitemap lines are a loop, not typed. Full behaviour:
  CLAUDE.md rule 3. Full plan and evidence: `docs/world-literature-scope.md`.
- **The MCQ sets inside the cards: PLANNED, 2026-12-04** (owner: "topic cards ke andar ke sets me kya plan karna baki hai, kya kar
  sakte hia usme ham"; they picked the full plan now, and the region node for the untagged topic cards).
  - Before this World Literature had **no MCQ anything**: no hub in `_data/mcqSpec.json`, no planned set, no upload destination, no card
    on `/quizzes/mcq/`. Now **14 hubs (one per region) and 65 planned sets** &mdash; 14 free (set 1 of every region) and 51 paid.
    **Nothing is live**: no question is written, so every set says Coming soon and every hub is noindex and out of the sitemap.
  - **The hub slug is the region's slug** (`greek-literature`), which is also its taxonomy `period` node, as for the American and
    Indian English ages; a set id is `<region>-set-N`. The plan is data (`tools/world-literature-mcq-plan.js`) and the registry entries
    are written by `tools/build-world-literature-registry.js` &mdash; never hand-edited. Full plan: `docs/world-literature-mcq-plan.md`.
  - **Why it could be planned with no article written** (0 of 359): the Literary Criticism rule *no article, no plan* exists so a set's
    scope is checkable against something real, and here the **359 cards are that scope**. `--check` proves every card of every region
    sits in exactly one set.
  - **Tagging is ready, which is the real gain of the earlier work today:** `periodId` = the region node, `topicId` = the writer's own
    node (all 266 writer cards have one). For the 75 topic cards with no node the owner chose the **region node** (rule 12's last rung),
    so no node was invented and no migration was needed. World Literature is therefore the first new series that can be **tagged properly
    from its first set** &mdash; UGC NET Paper 1 had to ship untagged.
  - **Four card-order mistakes were found while grouping the cards and fixed** (Greek lyric poets after Aesop; Grimm after Heine and
    Nietzsche after Hauptmann; Perez Galdos and Ruben Dario before the Spanish Golden Age Comedia; Schreiner and Paton inside Negritude;
    Hedayat between Yunus Emre and the Hebrew Bible). No article existed, so only the card numbers moved.
  - **No new page pattern again:** the series page is one more row in `_data/mcqCriticismSeries.js` (the template was already generic);
    the fifth copy of the shape, nothing invented. Browser-tested: **133 checks** for the MCQ series and the 156 region-page checks
    still pass.
  - **The owner answered on 2026-12-04:** the **depth of 65 sets is approved** ("agr kam hogi to usko baad me detail me kiya ja sakta
    hai" &mdash; raise a region's set count later if it needs more; a set number is only ever appended, so nothing breaks), and the series
    **goes into the UGC NET skill zip** ("NET skill ko zip me lana"). The zip now carries 34 hubs (20 British ages + 14 regions) and all
    65 sets; `validate_mcq.py` learned the 14 hubs (`periodId` = the region's own slug) and accepts `/world-literature/<region>/` as a
    `notes` address; a 50-question Greek file passes it with no errors. **Still open:** whether World Literature joins a **dashboard
    level** (the owner answered only the skill-zip half), and whether to approve concept nodes for the 75 topic cards and re-tag later.
  - **It has its own dashboard level since 2026-12-04** (owner: "dashboard level me bhi World Literature add kar do"). Two level cards now:
    *Your level in English literature* (20 British ages) and *Your level in world literature* (14 regions). **The same model, not a new one** —
    the same two gates (60% answered, 60% right, by the latest answer), the same five-stage ladder and the same `computeBritish()`, which was
    already journey-agnostic. `tools/build-syllabus.js` writes a second file, `assets/syllabus-world.json`; a region has no Daily bank, so
    `dailyTotal` is 0 and it carries no id prefix, and its pool is only its live MCQ sets. The card's nouns come from the syllabus, so the
    British card reads exactly as before. **The World card is hidden until its pool is real** — with no live set it would measure nothing — and
    it appears the moment the owner marks the first World set Live, with **no rebuild** (rule 17), then hides again on Draft or for a student
    with no pass. Browser-tested: 37 checks. **Not built:** a "progress by region" card and a `/dashboard/regions/` list (ask the owner).
  - **The article and MCQ upload engines already cover it** (the owner asked for both on 2026-12-04; nothing new was needed):
    `/admin/upload-article/` checks a World Literature address against the 359 planned slugs in `_data/articlePlan.js`, `/admin/articles/`
    lists all 359 chapters still to write, and a card opens by itself once its article exists (rule 24). For the sets,
    `/admin/upload-mcq/?series=world` publishes a free set as a public file and `/admin/upload-paper/?dest=world-mcq` a paid one as a
    database row, both reached from the Upload centre's World Literature row (14 regions, 65 planned sets).
- **The artwork of the first plan, re-matched (2026-12-04).** While this branch was being finished, `main` gained 72 painted
  pictures for World Literature (PR #340): the 14 region cards and the 58 grouped chapter cards of the **first** plan. The
  re-plan had replaced those 58 cards, so the pictures were matched again by hand: **all 14 region pictures carry over**, and
  **16 chapter pictures** where the new card is the same card under a new slug (the fourteen introductions, `african-negritude`
  which kept its slug, and `latin-american-boom` &rarr; `spanish-the-latin-american-boom`). The other **42 files are kept unused
  on purpose** &mdash; a picture painted for a group (*Greek Tragedy*, *The Great Russian Novel*, *Japanese Literature*) does not
  honestly stand for one writer, so none was attached to a writer card; the owner can point any of them at a card with two lines
  in the registry. So 30 of the 359 cards have artwork and the rest show their number on a plain tinted panel, which is a
  finished look. The list of the 42 is in `docs/world-literature-scope.md`.
- **No new page pattern.** It is the fourth copy of the Literary Theory / Cultural Studies / Indian Poetics shape, through the same
  shared include `_includes/ltx-part.njk`, which learned two optional words (`series.unit`, `series.unitPlural`) so a "Part" can
  read as a "Region". Left out, the include prints its old text exactly: the built site was diffed against `main` and, apart from
  the new folder, **every existing page differs only by the new menu `<li>`** — 1490 pages checked, and only three changed for a
  real reason (`sitemap.xml`, and the two `/admin/` article pages, which now know the new planned chapters: 58 at first, 359 after the re-plan).
- **NET, checked from the source, not from memory (rule 14):** the official UGC NET Bureau syllabus for English (code 30) was
  downloaded and read in this session (`https://ugcnetonline.in/showPdf.php?p1=NTA_All_R_Syllabus/30/English_English.pdf`; the
  `www.` host is blocked by the environment's network policy, the bare host is allowed). **It gives only the ten unit titles, with
  no topic and no author under any of them**, and its own note says the first four units "will cover all literatures in English".
  **So the owner is right that there is no World Literature unit, but the second half of their sentence — that it is in the
  syllabus — is not true of the official text, and the site does not say it.** What the site says instead is what the papers do:
  our own free 2012 English papers carry **sixteen** questions on world writers (Goethe and Herder on the concept of "World
  Literature", Judith Wright, Patrick White, Tolstoy, Dante, Brecht, Kafka, Homer, Aristophanes, Dostoevsky, Borges, Aristotle,
  Rilke and more), each one listed with its question number in the scope doc.
- **Tagging — APPROVED AND APPLIED (owner said yes, 2026-12-04).** Four of the fourteen regions already had
  nodes: African, Australian, Canadian and Caribbean are `kind = 'period'` under `new-literatures-in-english`
  (they are written in English), with writers and works under them. Nothing about them was touched. The other
  ten got **one `period` node each under `world-literature`** (the area had no sub-structure at all — just nine
  writers sitting directly under it): `20261204120000_add_world_literature_region_nodes.sql`. Tested first on a
  scratch local Postgres 16 with every earlier topic migration run in order, then applied through the connector
  and **read back: 1738 rows before, 1748 after, 0 orphans, all 14 region card nodes `kind = 'period'`** (what
  `mcq_papers_check_body` needs of a `periodId`), children of `new-literatures-in-english` still 4.
- **The writer nodes: DONE, 2026-12-04** (owner: "major writers list ho gye cards me sabhi countries ke? unki texanomy add
  ho gyi, agr ya nahi hua to ye karo or fir live kar do"). Two halves, both answered honestly:
  - **The cards were not complete, so 34 writers were added** (Aesop, Theocritus, Martial, Apuleius, La Fontaine, Madame de
    Lafayette, Beaumarchais, Dumas, Babel, the Brothers Grimm, Nietzsche, Remarque, Verga, Perez Galdos, Ruben Dario, Rulfo,
    Laxness, Lao She, Mo Yan, Kobo Abe, Han Kang, Hedayat, Taha Hussein, Tawfiq al-Hakim, Schreiner, Paton, Mariama Ba, Aidoo,
    Nuruddin Farah, Grenville, Alexis Wright, Leonard Cohen, Thomas King, Merle Hodge, Olive Senior), plus a Roman Love Elegy
    topic card &mdash; each inserted at its own place in the region's chronological spine. 325 cards &rarr; **359**; 233 writer
    cards &rarr; **266**. Nothing published yet (0 live), so no address broke.
  - **Then the taxonomy: 219 nodes added, 47 reused, nothing moved.** 47 writer cards already had a node and **not one was
    re-parented** &mdash; Horace stays under `classical-criticism`, Frye under `archetypal-criticism`, Beauvoir under
    `feminist-criticism`, Fanon under `postcolonial-criticism`, Mansfield under `modern`, Mistry under `iwe-fiction`, Eco under
    `literary-criticism-and-theory`; each is where that writer is actually taught, and the card points at the series that owns
    them. The other **219 got a `kind = 'writer'` node under their own region node**:
    `20261204140000_add_world_literature_writer_nodes.sql` (`sort_order` 8021&ndash;8203 for the ten translated regions,
    5078&ndash;5113 for the four English-language ones). Tested on a fresh scratch Postgres 16 with every earlier topic
    migration first (**1748 &rarr; 1967 rows, 0 orphans, second run changed nothing**), then applied through the connector and
    **read back from the live database: 1967 rows, 0 orphans, 261 writer nodes under the 14 region nodes** (261, not 266: seven
    card writers keep a node elsewhere, and Jean Bodel and Jean Froissart have nodes but no card), and the seven outside-region
    writers confirmed still in place. **Advisors unchanged.**
  - **The 93 topic cards are deliberately NOT tagged.** A topic card is an introduction, a movement, a verse form or a shared
    idea, and several are already nodes in another area (the terms in Key Terms, the schools in Criticism). Nothing was guessed;
    the owner decides each (rule 11). **No `work` node was added either.**
- **The nine writers: seven moved, two stayed.** `20261204130000_reparent_world_literature_writers.sql`, same
  test-then-apply-then-read-back: Chekhov → `russian-literature`; Molière, Jean Bodel, Jean Froissart →
  `french-literature`; Petrarch, Pico della Mirandola → `italian-literature`; Ibsen → `scandinavian-literature`.
  **Erasmus and Hugh of Saint Victor were deliberately left under the area** — both wrote in Latin and belong to
  no one region's literature. Row count unchanged at 1748, 0 orphans, idempotent. **No id changed, only
  `parent_id`**, so every `attempts` row, every `topicId` and every `exam_topics` row works exactly as before.
- **Advisors: no new finding.** The two standing `SECURITY DEFINER` WARNs (`leaderboard()`, `admin_clear_photo`)
  are unchanged. A third WARN — leaked-password protection off in Auth — is an account setting unrelated to this
  work; the owner can switch it on in Supabase → Authentication if they want it.
- **Repo files updated in the same commit:** `taxonomy-world-literature.csv`, `taxonomy-master-reference.csv`,
  the tagger skill's copy at `tools/mcq-tagger-skill/references/`, and `python3 tools/build_skill_zip.py` was run
  so `--check` is clean again (it had been out of date since the 2026-12-03 `validate_mcq.py` fix; the rebuild
  carries both). With the 219 writer nodes the three CSVs and the zip were updated again, the build gate now reads **1967
  valid topic ids**, all 111 question files still pass, and the master reference gives the **same fingerprint as the live
  database over all 1967 rows and every column**: `4eab8086510a991d4cbb384a6bb05d61`.
- **The master-reference drift: FOUND, then FIXED the same day on the owner's word.** Comparing
  `taxonomy-master-reference.csv` with the live database row by row showed **49 rows disagreeing**: 23 whose
  `kind` the database calls `movement` and the CSV called `concept` (aestheticism, romanticism, modernism,
  the-lake-poets, university-wits, the-war-poets and the rest), and **26 writers the CSV filed under their school
  instead of their period** — the four Cavalier poets under `cavalier-poets` rather than `jacobean`, the war poets
  under `the-war-poets` rather than `modern`, the Beats and confessionals rather than `american-contemporary`, the
  Graveyard and Gothic writers rather than `augustan-age`, the Pre-Raphaelites rather than `victorian-age`, and
  Larkin, Beckett and Osborne rather than `contemporary`.
- **The database was right on both counts**, and this is checkable, not a judgement call: CLAUDE.md rule 11 states
  the convention outright — *"a writer sits directly under its period; named schools are `movement` siblings"* —
  and **the per-area CSVs needed no change at all** (`taxonomy-british-v2.csv`, `taxonomy-american.csv` and the
  rest were already correct), so only the master reference, which is built from them, had gone stale.
- **So NOTHING in the database was touched and there is no migration for this.** The two master copies
  (`supabase/data/` and `tools/mcq-tagger-skill/references/`) were corrected, the tagger skill zip was rebuilt, and
  the whole file was then compared against the live database: **all 1748 rows, every id, name, kind and parent, give
  the same fingerprint on both sides (`6c59ffb32c70686f9c2b5c8f0e6018db`)**. The build gate still reads 1748 valid
  topic ids, all 111 question files pass, and the 124 Playwright checks are still green.
- **Nothing had been broken by the drift** — `tools/check-topics.js` only asks whether a `topicId` exists and whether
  a `periodId` is `kind = 'period'`, and both of those always matched on both sides. It was a reference file that
  disagreed with the live data, which is a trap for whoever reads it next.


## UP PGT is COMPLETE — off the build list, 2026-12-04 (owner's word)

- **The owner's words:** "Up pgt ko exclude kr do q k vo complete ho chuka h", then, when asked what to take out,
  "Hatana kahin se nhi hai bas sb usko building list m nhi rakhna h".
- **So: nothing was removed, switched off or changed on the site or in the database.** The UP PGT hub, the MCQ days, the mock
  tests, the PYQs, the syllabus downloads and both upload destinations are exactly as they were, and the owner can still upload a
  day, a test or a year any time (all three are self-serve, rules 17 and 23). Only the **planning** changed: UP PGT is no longer
  something to build, so do not plan UP PGT work, and do not suggest it unasked.
- **Live on 2026-12-04** (read from `paper_catalog`): **43 MCQ days, 45 mock tests, 9 PYQ years**, plus the free days 1–10, the
  free mock tests 1–5 and the free PYQ years 2000, 2002 and 2006.
- **Not pending, by design:** the unfilled day and mock-test slots up to 60 show "Coming soon" and are meant to. They are the
  owner's to fill, not a build task.
- Recorded in `docs/future-plans.md` too (the section 3 bullet and section 7.1).

## UGC NET Paper 1 mock tests — free and paid engines, 2026-12-03 (**merged to main**, PR #332, merge commit `770f3e7`)

- **What the owner asked for (Hinglish):** a screenshot of the `/admin/` Upload centre showing the **Paper 1 mock tests** row as two dead labels, with "paper 1 ka mock test ka engine nahi bna hai, iska bhi bnao".
- **What was built:** the UGC NET English (Paper 2) mock-test series again, for the General Paper, in the same shape, so there is one thing to maintain and not two. New hub `/exams/net/paper-1-mock-tests/` with **60 slots in six groups of ten** (`_data/netPaper1MockTests.js`, `_data/netPaper1MockTestGroups.js`, `index.njk` / `test.njk` / `review.njk`, `_includes/net-paper1-mock-cbt.njk`). Tests **1 and 2 are FREE** (public files, no registry line); **3 to 60 are PAID and self-serve** (rule 17), pre-built with `data-gated` + `data-catalog-check`, hub cards flipped by `assets/paper-list.js` in slot mode.
- **Both upload engines:** FREE is one new row in `_data/freePaperSeries.js` and the twin row in `SERIES` of `supabase/functions/publish-free-paper/check.ts`; PAID is the new destination `net-paper1-mock` in `_data/paperDestinations.js` (`untagged: true`, numbers 3 to 60). Nothing else needed building: both pages are data-driven.
- **NO MIGRATION AND NO SCHEMA CHANGE.** Paper 1 questions carry no `topicId` (the master taxonomy has no Paper 1 topics, rule 11), and the live trigger already allows that for **every** id starting `ugc-net-paper-1-` (`20261203120000_net_paper_1_untagged.sql`, a prefix match), so these mock tests were covered the day they were named. A tag that IS given must still be a real node. The id has no 4-digit year, so the **normal** 10-shared-question duplicate rule applies, not the previous-year one.
- **The one live change: the Edge Function `publish-free-paper` was redeployed** (version 1 &rarr; **version 2**, 2026-12-03, `verify_jwt` still false). Only `check.ts` changed (the one new series row); `index.ts` was uploaded unchanged. Read back and compared, and the health check answers **"Please log in first."** with no token, which also proves both files parse and link. No secret moved.
- **The free page learned `?series=<id>`** (`assets/upload-free-paper.js`), because with two series none preselects itself any more. It only preselects: every series stays in the list, an unknown id is ignored.
- **Doors opened:** `paper-1-mock-tests` in `_data/netResources.json` is `available` with an **Open** badge; `/quizzes/mock-tests/` has its own **UGC NET Paper 1** card (Coming soon, no link, until a test is open); the Upload centre row is two real buttons; the hub has a sitemap line and live slots will add theirs.
- **Nothing was invented (rule 2):** no Paper 1 mock test exists yet. Both free slots say "Free &middot; Coming soon" and every paid slot says "Coming soon". The owner publishes the questions &mdash; free at `/admin/upload-free-paper/` (series **UGC NET Paper 1 — Mock Test**, numbers 1 to 2), paid at `/admin/upload-paper/` (destination **UGC NET Paper 1 — Mock Test**, numbers 3 to 60) then Live on `/admin/papers/`.
- **Checked:** `npx @11ty/eleventy` clean (1491 files, 121 new); no broken internal links across 1490 pages; **98 checks** &mdash; 29 on the hub and test pages, 42 on the two upload pages, 14 regressions (Paper 2 hub, NET hub, mock front door, Upload centre), 13 Node unit checks on `check.ts`.
- **Not proven from a session:** a real publish with the live GitHub token, and the live site itself (rule 14). The owner's first real publish is the end-to-end proof, as it was for `publish-paper1`.
- **Merged** on the owner's word ("Yes kr do"): `main` had moved on by 7 commits, so `origin/main` was merged into the branch first, the site rebuilt, the link check re-run and all 98 checks re-run green, then PR #332 was merged (merge commit `770f3e7`). Cloudflare Pages builds `main`, so the hub is live at **https://akexplained.com/exams/net/paper-1-mock-tests/** with every slot Coming soon until the owner publishes a test.

## Literary Criticism MCQs — the three set-less series opened, plus a free+paid demo pair, 2026-12-03 (**merged to main**, PR #328; the paid row is in the DB as **Draft** until the owner marks it Live)

- **What the owner asked for (Hinglish):** a screenshot of `/admin/` showing the **Cultural Studies**, **Indian Poetics** and **Key Terms & Concepts** rows as dead labels, with "admin page par jo screen shot me dikhai de rahe hai unka free or paid engine nahi bana hai, men chhata hu tum ek test bnao or ek ko free me lgao or ek paid me lagao or ese engine bnao, inka jese upar bna hua hai, agr tagging nahi to tagging bhi karo, matlab jo karna hai karo bas ye feature enable karo". They then chose the **Key Terms demo**: open all three series' engines, Claude writes one authentic free set and one paid set, the owner uploads their own for the other two series.
- **What was actually wrong:** not a missing engine. The five criticism upload destinations and the free MCQ page already supported all five series; those three series simply had **no planned slot** in `_data/mcqSpec.json` (their articles are not written, owner's rule of 2026-11-27), and `_data/uploadCentre.js` is data-driven, so with nothing planned it printed "Free &middot; no sets yet" / "Paid &middot; no sets yet". Planning the slots turned all six rows into real Free and Paid buttons with **no change to the Upload Centre**.
- **The slots:** a `MANUAL` table in `tools/criticism-mcq-plan.js` gives one hub of each series two slots (Set 1 free, Set 2 paid) &mdash; *Culture, class and ideology*, *Drama, rasa and the schools*, *Figures of speech*. Their scope is **the part's own chapters** (there is no article to take sub-headings from); `--check` still proves every chapter of the part sits in exactly one set, and `tools/build-criticism-registry.js` regenerates `mcqSpec.json` as before (87 sets now, was 81). CLAUDE.md rule 3 and `docs/literary-criticism-mcq-plan.md` carry the detail.
- **The demo pair (Key Terms &rarr; Figures of speech):** **Set 1 is FREE** &mdash; two public repo files, 20 questions each, no login, so the slot, the hub, its `build/` and `custom/` pages and the sitemap line opened by themselves. **Set 2 is PAID** &mdash; `key-terms-figures-of-speech-set-2`, 20 medium + 20 hard in `public.mcq_papers`, `access = 'paid'`, **`status = 'draft'`**, with a `paper_catalog` row the trigger wrote (40 questions, kind `mcq-set`, number 2, exam null). No question text of the paid set is in the repo (rule 15). Fingerprints read back and equal to the locally tested bodies: **medium `68eb6268826e95d704cb6c695985df77`, hard `961211c6db892326680435257c4f5aab`**.
- **What the owner must do to finish the demo:** open `/admin/papers/` and set *Exaggeration, contrast, symbol and irony* to **Live**. The card and its page then open with no rebuild (rule 17); Draft hides them again.
- **Tagging:** every question of both sets carries a real `topicId` from the master taxonomy &mdash; each Key Terms term is already a node (rule 11), so nothing had to be added &mdash; and, as the plan says, **no `periodId`**. No schema change, no migration, no new advisor (the two standing WARNs are the dashboard `leaderboard()` and `admin_clear_photo`, unchanged).
- **Authenticity:** all 80 questions were checked against the **5,851 public questions** on the site. Three repeated a free UP PGT Figures of Speech question (the Mercutio pun, "the pen is mightier than the sword", who coined "pathetic fallacy") and were replaced; two that share only a quotation with a question asking something else were kept. Sources are Wikipedia pages confirmed by search; where a term had no confirmed page of its own, the confirmed glossary page that defines it is used (nothing guessed).
- **Three tool fixes that this uncovered** (each predated the criticism series and wrongly failed a correct file): `validate_mcq.py` now accepts a part-page `notes` link and a registry chapter slug as a topic key; `make_gated_sql.py` takes `--access paid` (it only offered `login`, from before the pass launched), accepts a self-serve slot that states no `access`/`rev`, and no longer calls a criticism question untagged for lacking a `periodId` it must not have. One copy bug fixed too: the Upload Centre said "1 are already on the website".
- **Checked:** `node tools/criticism-mcq-plan.js --check` and the registry tool clean; `npx @11ty/eleventy` clean (1371 files); no broken internal links across 1370 pages; **47 Playwright checks** with Supabase mocked (guest and non-admin on `/admin/`, all six rows and their links, the MCQ hub card and series page, the hub with Set 2 draft / live-as-guest / live-as-student-without-a-pass, the free set opening and answering, the paid set saying "not open yet" while draft and opening from the database once live with a pass, 375px on three pages).
- **Merged** (rule 5): the owner said "Yes, main par merge kar do" on 2026-12-03, so PR #328 is merged to main (merge commit `b989a7b`) and Cloudflare has rebuilt. The free Set 1 is live on akexplained.com. **Set 2 is still Draft on purpose** &mdash; the owner publishes it from `/admin/papers/`, which is the point of the demo; now that the pages are on main, marking it Live is safe and needs no rebuild.

## UGC NET Paper 1 MCQs — topic-wise practice by unit, free and login/paid, 2026-12-03 (DB row for the test set + Edge Function live; site code merged to main)

- **What the owner asked for (Hinglish):** a free **and** paid engine for UGC NET Paper 1 MCQs; to prove it, make an authentic sample paper from the internet, upload one free and one paid, **then** build the engine — "net ki first unit se, research aptitude se", so both a test and a build in one go.
- **What it is:** topic-wise MCQ practice grouped by the **ten units** of the General Paper. Own hub `/exams/net/paper-1-mcqs/` (separate from the Paper 1 PYQ hub). **No registry line** — `_data/netPaper1Mcq.js` fixes the ten units and globs the free public files `assets/questions/ugc-net-paper-1-<unit>-set-<n>.json`; login/paid sets open on one pre-built dynamic page `/exams/net/paper-1-mcqs/set/?id=<set id>` and their cards come from the live catalog (`assets/net-paper1-mcq-live.js`). CBT mode `data-exam-mcq`. Untagged is fine (same DB rule as Paper 1 PYQs; a MCQ id has no year, so the normal 10-shared-question duplicate rule applies). Full behaviour: CLAUDE.md rule 18.
- **The two test sets (authentic Research Aptitude questions, 20 each):** **FREE Set 1 `ugc-net-paper-1-research-aptitude-set-1`** is a public repo file (all questions explained). **PAID Set 2 `ugc-net-paper-1-research-aptitude-set-2`** is a live `mcq_papers` + `paper_catalog` row (`access: paid`, `status: live`, exam `ugc-net`, kind `mcq-set`, 20 questions) — seeded directly, read back and confirmed. No question text of the paid set is in the repo (rule 15).
- **Free upload engine:** its own admin page `/admin/upload-paper1-mcq-free/` (`data-admin="paper1mcqfree"`, `assets/upload-paper1-mcq-free.js`, plan `_data/paper1McqFreePlan.js`, nav link added in `assets/admin.js`); pick the file, the unit and the set number; the server is the same Edge Function **`publish-paper1`** (redeployed **version 2**, `verify_jwt` off), now routed by id shape (`checkPaper1Mcq`/`PAPER1_MCQ_SET`/`paper1McqSlug` in `check.ts`, `isMcq` in `index.ts`) so a MCQ-by-unit id writes the public MCQ file and a year/month id still writes the PYQ file.
- **Paid upload engine:** the normal `/admin/upload-paper/`, destination **UGC NET Paper 1 — MCQ set** (`net-paper1-mcq` in `_data/paperDestinations.js`); `?dest=net-paper1-mcq` preselects it from the Upload centre.
- **Checked:** `npx @11ty/eleventy` clean (1235 files; the hub, the free Set 1 test + review pages, and the dynamic paid page all build). Playwright with Supabase mocked: **free admin page 38**, student engine 24, paid upload destination 16; sibling Paper 1 PYQ suites still green (hub 15, free page 36, login page 30). Edge Function v2 ACTIVE.
- **Not proven from a session:** a real free publish through `publish-paper1` (needs the owner's login + the GitHub token in Supabase); the owner's first real free MCQ publish is the end-to-end proof. The paid path is already proven — Set 2 is live and opens on the dynamic page.
- **Merge** (rule 5): the owner said "live kar do" on 2026-12-03, so the admin page, the hub and the engine are merged to main; the paid Set 2 row was already live in the database.

## UGC NET English (Paper 2) mock tests — free and paid engines, 2026-12-02 (Edge Function live; site code on branch, not merged)

- **What the owner asked for (Hinglish):** NET ke engines complete karne hain — Paper 2 English mock tests, phir Paper 1 mock tests, phir Paper 1 MCQs, **har ek ke free aur paid dono engine**, har hissa alag PR me. (Paper 2 English PYQ ka free engine **nahi** chahiye.) Shape: the site's own one — 60 slots, Paper 2 = 100 questions, the first tests free, the rest paid.
- **What is on the branch:** `/exams/net/mock-tests/` with 60 slots in six groups (`_data/netMockTests.js`, `_data/netMockTestGroups.js`, `_includes/net-mock-cbt.njk`, `test.njk` / `review.njk` pre-built for all 60). **Tests 1 and 2 are free slots** (public files, no registry line: a slot opens when its file lands). **Tests 3 to 60 are paid and self-serve** (rule 17, `data-paper-slot` + `data-catalog-check`): upload at `/admin/upload-paper/` (destination **UGC NET English — Mock Test**), mark Live, no rebuild. The NET hub band, the `/quizzes/mock-tests/` card and the sitemap all follow the data, so nothing is promised that a student cannot open. Rules: CLAUDE.md rule 3 and rule 27.
- **The free engine (new, general):** `/admin/upload-free-paper/` + Edge Function **`publish-free-paper`** (deployed 2026-12-02, version 1, `verify_jwt` off, same `ARTICLE_REPO_TOKEN`; health check: no token says "Please log in first."). It publishes a free test as a public file in about 2–3 minutes. The series it may write live in one table written twice (`_data/freePaperSeries.js` + `SERIES` in the function's `check.ts`), so the **Paper 1 mock tests only need one row in each** when that piece is built.
- **Checked:** `npx @11ty/eleventy` clean, no broken internal link on the new pages, Playwright with Supabase mocked **53/53** (hub, live row flips a slot, Draft and a failed read change nothing, free slots untouched, "not open yet", a live paid test opening for a student, the front doors, the free engine's blocks and payload, the Upload centre row, `?dest=net-mock`, 375px); the admin suite still passes **173/173**.
- **Not proven from a session:** a real publish through `publish-free-paper` (it needs the owner's login and the GitHub token) and a real paid mock-test upload. The owner's first of each is the end-to-end proof. **No question file was added to the repo** — there is no NET mock test yet, so every slot says Coming soon.
- **Next, in the owner's order:** Paper 1 mock tests, then Paper 1 MCQs (with the plan first, 10 units from the NET syllabus page, 5 sets each, Set 1 of each unit free). (Paper 1 MCQs built 2026-12-03 — see the top section.)

## Admin home: the Upload centre, 2026-12-03 (site code on branch, not merged; no database or Edge Function change)

- **What the owner asked for (Hinglish):** separate cards on the admin page so it is easy to see where to upload: all the MCQ series in one card (British, American, Indian English, and the Literary Criticism ones), a **Free / Paid** choice for each, and the same for NET (Paper 1, Paper 2 PYQs, mock tests), then UP PGT, then UP Assistant Professor.
- **What it is:** `admin/index.njk` (was `index.html`) draws four area cards from `_data/uploadCentre.js`; each row has a Free and a Paid option. A button opens the upload page already set up: `/admin/upload-paper/?dest=<id>` and `/admin/upload-mcq/?series=<key>` (small additions in `assets/upload-paper.js` and `assets/upload-mcq.js`; they only preselect). Rule 16 in `CLAUDE.md` has the full list.
- **Honest about what does not exist:** every free option that has no admin page yet (NET Paper 2 English PYQs, UP PGT MCQ days / mock tests / PYQs, UP AP English PYQ 2026) says **ask Claude**; pages not built yet say so. These are the next candidates for a free engine if the owner wants one.
- **Checked:** `npx @11ty/eleventy` clean; Playwright with Supabase mocked (Upload centre 58, Paper 1 free page 36, Paper 1 login upload 39). Not merged: the owner has not said "live kar do".

## UGC NET Paper 1 PYQs — free and login upload engines, 2026-12-03 (DB and Edge Function live; site code on branch, not merged)

- **What the owner asked for (Hinglish):** free and login engines for UGC NET Paper 1 PYQs on the admin page, easy to use, **with no topic tags**.
- **Live now (already in Supabase):** migration `20261203120000_net_paper_1_untagged.sql` (a Paper 1 question may have no `topicId`; a given tag must be real; `ugc-net-paper-1-<year>-...` follows the previous-year duplicate rules) — scratch Postgres 13/13, applied through a guarded replace, live function md5 equal to the tested one (`e9248878…`), advisors unchanged. New Edge Function **`publish-paper1`** (version 1, `verify_jwt` off; health check: no token says "Please log in first.", a fake token says "Please log in again."). It does nothing until the new admin page is live.
- **On the branch, not merged:** `/admin/upload-paper1-free/` (free engine: writes `assets/questions/ugc-net-paper-1-...json`, live in about 2–3 minutes), the Paper 1 destination in `/admin/upload-paper/` (login engine, year + session + label), the one login page `/exams/net/paper-1-pyqs/paper/?id=...`, the hub cards read from the live catalog (`assets/net-paper1-live.js`), `_data/netPaper1PyqPapers.js` now scans the files (the registry `_data/netPaper1Pyqs.json` was removed), two small attribute-gated additions in `assets/cbt.js`. Details and rules: CLAUDE.md rule 18.
- **Checked:** `npx @11ty/eleventy` clean; the December 2004 page address is unchanged; Playwright with Supabase mocked (hub 15, login page 30 + a full test-to-review run, login upload 39, free page 36, and the earlier 37 + 9 + 16 still pass); `check.ts` 32 unit checks and the whole handler with a mocked Deno, GitHub and Supabase 25 checks; a throw-away free file made the build produce the hub card, the test page, the review page and the sitemap lines (the file was removed afterwards, nothing was committed).
- **Not proven from a session:** a real publish through `publish-paper1` (it needs the owner's login and the GitHub token in Supabase) and a real login Paper 1 upload. The owner's first of each is the end-to-end proof. **No question text or question file was added to the repo.**
- **Not built:** Paper 1 mock tests; the `/pass/` free table does not count Paper 1.

## UP PGT English PYQs — upload by year, 2026-12-02 (site code on branch, not merged)

- **What the owner asked for (Hinglish):** the UP PGT PYQ files (2003, 2004, 2005, 2009, 2010, 2011, 2013, 2016, 2022) should go behind the login / paid wall through an admin-page upload engine, like the UP PGT mock tests and MCQ days.
- **What it does:** a new year needs no registry line, no rebuild and no Claude. `_data/pgtPyqSeries.js` (1990 to 2035) makes a pre-built, noindex, catalog-checked test and review page for every year that is not a free year; the upload page (`/admin/upload-paper/`, destination **UP PGT English — Previous-year paper**) asks for the **year**, guesses it from the file name, refuses the free years (2000, 2002, 2006) and years out of range, and saves the paper as paid. Mark it Live on `/admin/papers/` and the hub reveals that year's card at once (`assets/net-pyq-live.js`); Draft hides it again. Rules: CLAUDE.md rule 23.
- **Nothing was uploaded.** The question files are on the owner's computer only; **no question file or SQL was added to the repo** (rule 15). Live today: 2003 and 2004 only. 2005, 2009, 2010, 2011, 2013, 2016 and 2022 appear when the owner uploads them.
- **Checks:** `npx @11ty/eleventy` clean; the 2003 and 2004 pages are byte-identical to before; only PGT hub, upload page, PYQ include, one script and one CSS rule changed (other diffs are cache-version hashes). Playwright 53/53 with Supabase mocked. Not run: a real upload to the live database (needs the owner's login), so the owner's first real upload is the end-to-end proof; the database trigger and row shape are the same as the 2003 and 2004 loads, minus `setNumber`.
- **Not built:** several years in one upload (each year is one upload today); a year with two sessions.
- **Follow-up 2, 2026-12-02 (live in the database now):** the 2011 paper was stopped by the upload page: "this question is in the file twice" (six spelling questions share one stem, each with its own options, no real duplicate). A duplicate now means same text and same four options for previous-year papers: migration `20261202140000_previous_year_papers_same_stem_allowed.sql` (database, live), plus the upload page and `tools/pyq/check_upload_file.py` (**site code on the branch; the owner can upload 2011 only after it is merged**, because the old page still refuses the file). Scratch Postgres 9/9, real file accepted there, live function md5 equal to the tested one, advisors unchanged.
- **Follow-up, 2026-12-02 (live in the database now):** the first real upload (2005) was refused: "27 questions are already in another paper". Cause: the database's copy check counted questions by text only, limit 10. Facts: 17 exact repeats of 2004, 9 same text but other options, 1 same question with a different answer key (2005 q112 vs 2004 q084, owner to settle). The owner approved a rule change for previous-year papers only: migration `20261202120000_previous_year_papers_may_repeat.sql` (a repeat = same text and same four options; refused only when more than half of the paper repeats one other paper). Scratch Postgres 16/16, applied live, read back (function md5 equals the tested one), advisors unchanged, 170 rows untouched. **2005 can be uploaded again now**; the other planned years may hit the same message before this fix, not after.
- **Merge** is the owner's call (rule 5): the upload page and hub changes reach the live site only after the branch is merged.

## Global free trial for everyone — 2026-11-29 (RLS live; site code on branch, not merged)

- **What the owner asked for (Hinglish):** a switch on the admin dashboard to make **every paid test free for all logged-in students** for a chosen number of days (e.g. 5), a trial that **ends by itself** and locks the paid tests again; students who sign up during the trial get it too. Owner's AskUserQuestion answers: open **all paid content** (not only MCQ sets), and **show students a small banner**.
- **How it works (one switch, no change to passes/orders/prices):** a one-row table `public.site_access (free_trial_until timestamptz)`. The real lock is unchanged RLS — `mcq_papers_paid_read` now reads a paid paper for a logged-in student **with a running pass OR while `free_trial_until` is in the future**. Null/past = behaves exactly as before. Guests (anon role) never match the policy.
- **Backend (migration `20261129170000_global_free_trial.sql`, applied live + read back; advisors unchanged — only the pre-existing intentional 0029 definer + the auth leaked-password setting):** `site_access` seeded with `free_trial_until = null` (trial OFF), RLS enabled, **public read** (it is only a timestamp — the banner and the client gates read it), **admin-only update**. The paid-read policy was replaced to add the trial branch.
- **Front end (branch only):** `assets/pass-gate.js` and `assets/dashboard.js` each gained a `trialOn()` check — during a trial a hub card shows **Start** (not "Get access") and the dashboard level pool counts paid sets; a failed read falls back to the normal pass logic. **`cbt.js` needed no change** (the RLS change alone makes the test page open). New `assets/trial-banner.js` on `/pass/` and `/dashboard/` shows a thin teal line "Every paid test is free for everyone until &lt;date&gt;…" while the trial is on (`.trial-banner` in `site.css`). Admin control: a **"Free trial for everyone"** card on `/admin/payments/` (`admTrial*` in the HTML + `assets/admin.js` `paymentsSection`) — enter days → Start (confirm), live status "ON until &lt;date&gt;, N days left", **Stop the trial now** (sets `free_trial_until = now()`).
- **Tested:** RLS behaviour on scratch Postgres with auth/role/JWT stubs — paid papers open for a no-pass student only while the trial is in the future, a pass-holder always opens, **guest never**, expired trial locks again, a non-admin cannot flip the switch (all expectations met). Playwright against built `_site` with Supabase mocked — **8/8**: trial ON → Start visible, no "Get access", banner present + correct wording; trial OFF + no pass → Start hidden, "Get access" shown, no banner; guest + trial ON → banner shows. `npx eleventy` builds 934 files clean; `node --check` clean on all edited JS.
- **State:** the RLS/table is **live now but inert** (`free_trial_until` is null, so nothing changes and passes still work). The admin card, banner and Start/Get-access flip appear on the live site only **after the branch is merged to main**. To actually run a trial the owner then presses **Start the free trial** on `/admin/payments/`.
- **Not done / notes:** `supabase/full-setup.sql` not updated (live DB runs off migrations; add `site_access` there if a fresh project is ever built). The 20-age "level" bar still counts British ages only (unchanged). No per-course scoping — one global switch opens all paid papers, which is what the owner asked for.

## Site-wide announcement / offer bar — 2026-11-29 (DB live; site code on branch, not merged)

- **What the owner asked for:** the green top bar should be on **every page** (so an offer goes live to everyone); a logged-in student sees **their own trial days-left countdown**; the admin can **post / edit / delete / turn on-off** announcements and make one live; and the **lower dashboard welcome card** should be closeable with an **×**.
- **Data:** `public.announcements` (id, message ≤300, link_url same-site `^/…` + link_label — both or neither, active, created_by, timestamps). RLS: **public reads only `active` rows** (the bar runs for guests too), **admin reads all + insert/update/delete**. (Migration `20261129200000_announcements.sql`, applied live + read back; advisors unchanged.)
- **The bar** is now **site-wide**: `assets/announce-bar.js`, injected before `</body>` on every page by `eleventy.config.js` (932 pages), inserted **above the header**. Priority: a logged-in student **with a running trial** (sign-up trial pass or the global trial) sees **"Free trial · N days left · Every paid test is open · Browse tests"**; **everyone else** (guests + no-trial students) sees the **newest active announcement** (message + optional same-site link). Nothing if neither. Styles `.site-ann*` (replaced the old dashboard-only `.trial-strip*`). **Decision made:** trial students see their countdown, not the offer (they already have access); the offer reaches everyone else. Easy to flip or merge both if the owner wants.
- **`trial-status.js`** (dashboard only) now draws **just the lower welcome card** (the top strip moved to the site-wide bar) and the card has a **close ×** again (per-trial `localStorage` dismiss, so it stays closed across reloads and re-appears for a new trial).
- **Admin:** new page `/admin/announcements/` (in the admin nav + home card) with `announcementsSection` in `assets/admin.js`: a form (message, optional link + words, "show it now"), and a list with **Show it / Turn off**, **Edit**, **Delete**; the list marks which one is "Showing now". Same-site-link and both-or-neither validation client-side; the DB enforces it too.
- **Tested:** RLS on scratch Postgres (public sees active only, non-admin blocked from writing, external link rejected). Playwright **19/19** on the built site (guest sees announcement + link above the header; trial student sees the countdown and NOT the offer; no-trial student sees the offer; nothing → no bar; dashboard welcome × closes and stays closed; admin add payload, list, validation). `npx eleventy` builds 935 files clean.
- **State:** DB live but **no announcement rows yet** and all trials off, so **nothing shows** until the owner posts one or turns a trial on. Site code (the bar on every page, the admin page) appears live only **after merge**.
- **Notes:** the bar makes one small Supabase read per page load (announcements, public). No privacy change (announcements hold no user data). Not done: the top bar is not closeable (only the lower dashboard card is, as the owner asked).
- **Audience targeting added (owner, 2026-11-29, same day): guests can be shown a message too** (e.g. "Log in to start your free trial"). `announcements.audience` ('all' | 'guests' | 'students', default 'all'; migration `20261129210000_announcement_audience.sql`, applied live). The bar (`announce-bar.js`, now fetches the newest 10 active) shows the newest one matching the viewer: a guest sees 'all' or 'guests', a logged-in no-trial student sees 'all' or 'students'; a trial student still sees their countdown first. The admin form has a **"Who sees it?"** select (with a hint to make a guests login-invite to `/login/`), and the list shows "Seen by: …". Audience is a display filter only (the public read policy is unchanged — announcements are public marketing text). Browser-tested 6/6 (guest → login invite, no-trial student → the 'all' offer, trial student → countdown and no offer).

## Free trial for new students + dashboard trial UI — 2026-11-29 (DB live; site code on branch, not merged)

- **What the owner asked for (Hinglish):** besides the everyone-switch, (1) set a number of days so **every new student** gets a free trial automatically at sign-up; (2) after login, a **welcome message** telling them they got a free trial and what they can do; (3) on the dashboard, **the days left shown at the very top**. "Manage it professionally."
- **A new student's trial is a real pass** (`public.passes`, `source = 'trial'`), so every gate already opens paid tests for it — **no gate changes.** How many days lives in `site_access.signup_trial_days` (0 = off), admin-set on `/admin/payments/`. A trigger `grant_signup_trial` on `auth.users` (AFTER INSERT, SECURITY DEFINER, EXECUTE revoked, failure swallowed so it never blocks a sign-up) grants the pass. Only **future** sign-ups are affected; existing students unchanged. (Migration `20261129180000_signup_free_trial.sql`: also added `'trial'` to `passes_source_check`. Applied live + read back; advisors unchanged — my function is not callable by users, so it is **not** in the 0029 list.)
- **Admin:** a second card **"Free trial for new students"** on `/admin/payments/` (`admNewTrial*` + `assets/admin.js`) — enter days (0 = off), Save; it reads/writes `signup_trial_days`.
- **Dashboard (`assets/trial-status.js`, new; replaces `trial-banner.js` on `/dashboard/` — the global banner stays on `/pass/`):** reads the student's own running passes + the global `free_trial_until`. If a **trial** is running for them (a `source='trial'` pass OR the global trial — a paid/admin pass is **not** called a trial), it shows (a) a slim **top strip** above the dashboard bar: "Free trial · N days left · Every paid test is open — Browse tests", and (b) a **one-time welcome card** (per trial end date, `localStorage ak:trialWelcome:<end>`): "Welcome, &lt;name&gt;! … free trial for the next N days … mock tests, MCQ sets and previous-year papers … press Start." Styles `.trial-strip*` / `.trial-welcome*` in `site.css`.
- **Terms** got a short true line: a free trial opens every paid test at no cost for a set number of days (everyone, or new students at sign-up), gives the same access as the pass while it runs, ends by itself, and is a gift so the refund rules do not apply. Privacy needed no change (a trial collects no new data — it is a `passes` row the server writes).
- **Tested:** trigger on scratch Postgres (0 days → no pass; 7 days → one 7-day trial pass; sign-up succeeds when the grant fails — swallowed). Playwright 10/10 on the built site (trial pass → strip + welcome with name; welcome dismiss persists across reload while the strip stays; global-only → strip; paid-pass-only → no trial strip; nothing on → nothing). `npx eleventy` builds 934 files clean; `node --check` clean.
- **State:** DB is **live but inert** (`signup_trial_days = 0`). The admin card, strip and welcome appear on the live site only **after merge**. The owner then sets the days on `/admin/payments/`.
- **Notes:** the clock starts at sign-up (with Confirm email ON, an unconfirmed sign-up still gets a pass row but cannot log in — minor). Welcome + countdown are **dashboard-only**; if the owner wants the welcome on `/account/` too, that is a small add.
- **Welcome card → slim permanent info bar (owner, 2026-11-29, same day):** the owner wanted the welcome card to be a permanent dashboard info bar, shorter, with the buttons removed and just a small **"Practise MCQs →"** link in the corner. `trial-status.js`: dropped the one-time `localStorage` dismiss and the close ×, removed the two `.btn`s, put the message on one line with the corner link (`/quizzes/mcq/`); `.trial-welcome*` CSS slimmed (padding 12px, ~98px tall, down from ~180px). It still shows only while a trial runs. Open question for the owner: whether admin announcements (from `/admin/notify/`, today shown via the dashboard bell) should also appear in this bar when no trial is running. Browser-tested 7/7 (permanent across reload, no buttons/×, corner link, slim height).
- **ON/OFF switch added (owner, 2026-11-29, same day):** the owner wanted to choose the days AND turn the new-student trial fully on/off without losing the day count. New column `site_access.signup_trial_on` (default false); the trigger now grants only when **on AND days >= 1** (migration `20261129190000_signup_trial_on_switch.sql`, applied live + read back: `signup_trial_on=false, signup_trial_days=0`). The `/admin/payments/` card got a **"Give new students a free trial"** checkbox above the days field, a live status line, and the save writes both fields; turning it off keeps the day count. Browser-tested 10/10 (admin card reflects on/days, save sends `signup_trial_on`+`signup_trial_days`, off keeps the number, days 0 rejected) + the 10 dashboard checks still hold.

## Profile photo uploads — 2026-11-29 (on branch, not merged)

- **What the owner asked for:** besides the 10 ready-made avatars + the default graduation cap, let a student **upload their own photo**. The owner's own architecture call (correct): the image **file goes to a Storage bucket**, the database keeps only a short path — never the bytes in the ~500 MB Postgres. The owner chose (AskUserQuestion): the photo shows **everywhere** (account, header, dashboard, public reviews, Top students board), with an **admin "Remove photo"** tool for moderation. Avatars and the cap stay as the fallback and a free choice; a photo wins over the avatar wherever a picture shows.
- **Backend (applied live + read back, advisors clean apart from the intentional 0029 definer):**
  - Migration `20261129140000_profile_photos.sql`: `profiles.photo_path` + `reviews.photo_path` (nullable, with a `~ '^[0-9a-f-]{36}/[0-9]{8,}\.webp$'` check so only our own `<uid>/<ts>.webp` shape is accepted); a **public** Storage bucket `avatars` with **image/webp only** and a **100 KB file-size cap** (`20261129160000_avatars_bucket_100kb.sql` tightened it from 200 → 100 KB on the owner's word; a server-side hard gate); storage.objects policies — public read, a user writes/replaces/removes **only inside their own `<uid>/` folder** (`(storage.foldername(name))[1] = auth.uid()::text`), and an **admin may delete any** file; and `admin_clear_photo(target uuid)` (SECURITY DEFINER, admin-gated — nulls both `photo_path` columns for a student).
  - Migration `20261129150000_leaderboard_add_photo.sql`: the `leaderboard()` RPC returns each board student's `photo` too (public bucket, so no leak). Ranking/privacy unchanged.
  - Edge Function `delete-account` **redeployed (v8)**: before deleting the user it best-effort removes that user's own folder in the `avatars` bucket, so a deleted account leaves no photo behind (the DB cascade never covered Storage). Keeps the `/privacy/` "everything is removed" promise true.
- **Front end:** new `assets/photo-upload.js` (`window.akPhoto`) compresses a chosen photo in the browser to a **centre-cropped 288px square WebP aiming for ~20-30 KB** (owner's target; it squeezes quality, then size, to hit ~30 KB and never returns anything near the 100 KB cap — a detailed test photo came out 23 KB) and builds the public URL. Only the DP (square) area is kept; the rest is cropped. `auth.js` gains `photoUrl`/`pictureUrl`/`cachePhoto` and paints the header picture with an **onerror fallback to the avatar** (a removed/broken photo never shows a broken box). Account page (`account/index.html` + `account.js` `loadPicture`) has an **Upload a photo / Change photo / Remove photo** control above the avatar picker. Display priority **photo → avatar → cap** wired into the dashboard welcome card, top-bar button and Top students board (`dashboard.js`), the home reviews carousel (`home.js`, select now includes `photo_path`), and the review form (`review-form.js` snapshots the profile photo onto the review, like the avatar). Admin moderation on `/admin/students/` (`admin.js`): a Picture column, and a **Remove photo** button on a student with an uploaded photo → storage `remove()` + `admin_clear_photo` RPC.
- **Privacy page** updated (rule 10): an uploaded photo is stored in Supabase Storage, shown publicly on reviews and the Top students board, can be removed by the student, and is deleted with the account.
- **Tested:** constraint accept/reject on scratch Postgres; Playwright (Supabase mocked, built `_site`) — main flow **30/30** (compression of a detailed photo → 23 KB, 288px square; `pictureUrl` priority; account upload+remove with the right PATCHes / Storage POST+DELETE / preview + header update; existing-photo load; home reviews photo+fallback; dashboard board/welcome/top-bar photo+fallback) and admin moderation **7/7** (Remove photo → storage DELETE + `admin_clear_photo` with the right uid, avatar shows after), plus a 375px no-horizontal-scroll check. `npx eleventy` builds 931 files clean.
- **Not done / notes:** `supabase/full-setup.sql` (the consolidated one-shot) was **not** updated — the live DB runs off the migrations; add the bucket/columns there if a fresh project is ever set up from it. Moderation is "by exception", like reviews. No image-content scanning (admin remove is the safety valve, as the owner chose).

## Marks tile + a dropped index — 2026-11-29 (on branch, not merged)

- The owner asked to track every quiz and MCQ in a student's growth, including new ones, and wanted **one mark per correct question**. The raw tracking already covered everything (`track.js` writes an `attempts` row for a logged-in student on every Daily and CBT answer, whatever the age/exam), so this was a dashboard display change only — **no schema change, no new data, the database does not grow** (the owner chose to hold the summary-table and archive ideas for later).
- **The "Correct answers" tile became "Marks"** = distinct questions whose latest answer is correct, across all sources (Daily, British/American/Indian MCQ, PYQ, mock tests). `computeStats` gains `s.marks`; the tile shows `fmt(s.marks)`. Repeat-proof and new content counts automatically. CLAUDE.md rule 10 updated. The Top students board was **not** touched (still `points = right x accuracy`).
- **Top students board now ranks by marks** (owner, 2026-11-29): the leaderboard function's `score` field was changed to equal marks (distinct correct, latest answer), so the student with the most marks is first — matching the Marks tile. Accuracy is a tie-breaker and still shown. This replaced `points = right x accuracy` (owner, 2026-11-06). Migration `20261129130000_leaderboard_rank_by_marks.sql`, applied live and read back (board reads Somu Mishra 1003, Komal 663, …); security grants unchanged (EXECUTE to authenticated only, anon none), advisor 0029 is the same pre-existing intentional one. Dashboard labels "points" → "marks".
- **Caveat the owner knows:** the "Your level in English literature" bar still counts only the 20 British ages. American/Indian/PYQ/mock move Marks but not the level bar — that was the owner's earlier deferral. **Checked 2026-11-29: there are 0 live American and 0 live Indian MCQ sets, and no Literary Theory MCQs exist at all**, so those ages/theory have no questions to count yet — including them in the level is not possible until their questions are uploaded (and would then need a redesign of the "20 ages = 100%, 4 per stage" model). A separate decision when that content exists.
- **Live DB housekeeping:** dropped the unused `attempts_user_topic_idx` index (0 scans since stats began; dashboard groups by topic client-side, leaderboard does a full pass). Freed ~304 kB (attempts 1504 kB → 1200 kB). Reversible; the restore line is in the migration `20261129120000_drop_unused_attempts_topic_index.sql` (applied to the live project and read back).
- Verified: unit test of the marks rule (distinct, latest-wins, cross-source) passed; `node --check` clean; Eleventy built 930 files clean. Not browser-tested live (a one-tile relabel); the owner can eyeball `/dashboard/` after merge.

## UP PGT English 2004 login PYQ — 2026-11-29

- Owner requested the same treatment as 2003 and said all questions were verified. The supplied file passed the upload checker: **113 questions**, rev 1. Questions, answers, explanations, notes, tags and IDs are unchanged; only routing metadata (`examId: "pgt"`, `kind: "mcq-set"`) was added.
- `up-pgt-english-2004`, medium, is **live / paid** in `mcq_papers`; the catalog also reports 113 questions, `pgt`, `mcq-set`, live, paid. The full JSONB md5 matches the locally tested body: `f2ccfbc1e7aa839b21e253dc602090ed`. No schema, policy or access setting changed.
- The registry creates `/exams/pgt/up-pgt/pyqs/2004/` and its review route, both gated/noindex and outside the sitemap. The existing two-column hub, exam-specific upload picker, pass inventory and Live/Draft behavior include 2004 automatically. Questions and load SQL stay outside the public repo. Only the new row was added to the build-time catalog snapshot.
- Validation: local Postgres with current live trigger definitions verified the complete body, repeat-safe load and catalog Live/Draft synchronization. Eleventy built 939 pages; 69,507 internal link/asset references resolve. 104 Chromium checks passed, covering access, the full 113-question chooser, submission/review, upload selection, both paid PYQs in pass totals and responsive cards.

## UP PGT PYQ year-card layout — 2026-11-29

- The owner then asked to remove the missing-question details below every paper button. Those paragraphs and their unused CSS are removed; each year retains its heading, paper name, count and Start/login action. The source metadata is retained.

- Owner requested two cards in each laptop row, keeping the year headings above them. The PYQ hub now places year groups in two columns above 760px and one column below, with each paper filling its year card. The CSS is scoped to this hub.
- Checked at 320, 375, 760, 768, 1024, 1280 and 1440px: the expected one/two-column layout, oldest-first order, no sideways overflow, usable Start/login buttons, and mouse/keyboard year disclosure. The PGT MCQ hub layout is unchanged. Eleventy built 937 pages and the internal link check passed.

## UP PGT English 2003 login PYQ — 2026-11-29

- Owner requested the first UP PGT login PYQ with the same access as PGT MCQs and explicitly said not to re-verify questions. The supplied JSON passed the upload checker: 81 questions, rev 1. All question content, notes, tags and IDs remain unchanged; only `examId: "pgt"` and `kind: "mcq-set"` routing metadata were added.
- The database row `up-pgt-english-2003`, level `medium`, is **live / paid**, like PGT MCQ days. The complete saved JSONB md5 matches the locally tested body: `2e5679a5021f009493b501c4d0d93196`. The catalog reports 81 questions, `pgt`, `mcq-set`, live, paid. Existing RLS denies guests; pass, admin and trial access follow the existing policies. No schema, policy, price or trial setting changed.
- This change adds `/exams/pgt/up-pgt/pyqs/2003/` and its review route, both noindex and outside the sitemap. Live/Draft flips the card and page without a build, using the shared PYQ catalog script and CBT gate. The old years 2000, 2002 and 2006 remain free public files. The 2003 questions and load SQL never enter git or the public build.
- `/admin/upload-paper/` has **UP PGT English — Previous-year paper** with the planned 2003 slot. PGT and NET paper lists are filtered by exam and switching exams clears the selection. Future login years need a metadata registry row and one build. `/pass/` counts PGT paid PYQs as a separate series and excludes them from MCQ-day and free-paper counts. Only this paper was added to the build-time catalog snapshot; other series' snapshots were preserved.
- Local Postgres testing used the live validator/catalog trigger definitions, verified the whole body, repeat-safe insertion and Live/Draft catalog sync. 104 Chromium checks passed, including guest/pass/admin/trial access, runtime Live/Draft, test submission and full answer review, upload file acceptance, exam-specific paper selection, pass counts, and 320–1440px layouts. Eleventy built 937 pages; 69,359 internal link/asset references resolve (including configured redirects). Privacy checks confirm no public question file and noindex test/review routes outside the sitemap. Production page deployment follows merge to `main`.

## Student dashboard design — 2026-11-27

- **2026-11-29:** The welcome card has a gold Lottie trophy between the text and profile photo on desktop and beside the photo on mobile. It makes one continuous 360° turn in 6.4 seconds. The handles, engraved star and foot share one rotation axis. A transparent WebP shows the front view for reduced motion or a loading failure. The welcome pause button controls both the trophy and the avatar star.

- The owner approved the updated dashboard design for `main`. The welcome card comes first, with the student's chosen picture, an animated name and a books background. Top students follows Your daily streak.
- The welcome panel keeps its books artwork and Playfair Display name. The owner asked to remove the separate professor banner below the welcome note. The larger profile avatar has a looping gold star, with a pause button and a static ring for reduced motion. The practice link uses the same next British age as Your next goal. New students get Start a Daily Quiz. Profile editing still opens `/account/`.
- All existing blocks remain. Ranking, streak, quiz counts, the five levels, age/topic coverage, strengths, weak-topic hints and paid-access calculations are unchanged. Top students uses section order 35, directly after streak (30). Main-dashboard styling is isolated in `assets/dashboard.css`; detailed ages/topics pages keep their layout and controls.
- The returning student greeting includes 🙏. The greeting text, welcome note, name and avatar enter once. Bars grow from zero to their actual width on first viewport entry, and the weekly chart draws its actual line. Chart points support tap, click and keyboard focus to reveal the existing weekly percentage and answer count. Reduced motion shows final values, including when that preference changes while the page is open. The streak card uses a lighter teal with white text and red for missed days. Each level has its own pastel colour. The summary cards use faint leaf art, tighter rows and pale heading strips. The goal card has its own flag background.
- Validation: Eleventy built 930 pages, the full internal HTML link check found no unresolved destinations, and 120 Chromium checks passed. Checks compare every existing statistic, topic row, leaderboard entry, streak day, level and chart coordinate with the original renderer, cover 320–1920px, long/escaped names, chosen/default avatars, empty/error/complete states, notification reading, detailed pages, animation fallbacks and keyboard chart controls.
- Production uses the existing authenticated data loading. The sample data used for the local preview stays outside the repository.

## Taxonomy: 21 theory thinkers added — 2026-11-27

- The Literary Criticism MCQ plan (`docs/literary-criticism-mcq-plan.md`) found that 21 thinkers named in the ten live Literary Theory chapter articles had no `writer` node. The owner approved them ("i approve 21 nodes"). **No school, concept or period node was added** (none was approved).
- Repo: migration `supabase/migrations/20261127120000_add_theory_thinker_nodes.sql`, `supabase/data/taxonomy-criticism.csv`, `taxonomy-master-reference.csv` and the tagger skill's copy (21 lines each, CRLF kept), and the UGC NET skill zip rebuilt (`python3 tools/build_skill_zip.py`). Rule 11's count is now 1738.
- Placement: Rosenblatt and Holland under `reader-response-criticism`, Tynianov under `russian-formalism` (their peers sit there); the other 18 directly under `literary-criticism-and-theory`, as A. C. Bradley and the Leavises do. Re-parent with one UPDATE if the owner adds a school.
- Tested on a scratch Postgres (the real 1717-row master loaded, then the migration twice: 1717, 1738, 1738; no orphans). **Applied to the live database through the connector and read back:** 1738 rows, 21 new `writer` rows with the right parents, 0 orphans. A data insert only, so no new advisor was run.
- Nothing else from the plan is built (no registry entry, page or upload slot).

## CBT result page animations — 2026-11-27

- The score board keeps its stats, login or dashboard link, question analysis, review actions, PDF, journey and suggestions in their current order.
- The score card shows an open book below 50%, a progress chart at 50–74%, and a trophy from 75%. The five messages follow the existing thresholds at 30%, 50%, 75% and 90%, using the score after any negative marking. Each illustration plays once through the site's self-hosted Lottie player. The matching WebP is available immediately and stays visible with reduced motion or if the animation cannot load.
- The question analysis donut reveals its segments clockwise, and the journey bar and score marker travel from 0% to the result together. Each chart plays once when it comes into view. Reduced-motion and print views show the completed charts immediately.
- The Eleventy build and internal link check passed. Chromium checks covered submission, saved results, review navigation, PDF download, negative marking, the score thresholds and animation fallbacks. The result layout fit widths from 320px to 1440px.

## Article publish engine — `/admin/upload-article/` — 2026-11-26 (on the branch, NOT merged)
- Owner asked (Hinglish): the MCQ upload engine is a great help, can we have one for articles too — "men .md file du … or aasani se website par publish ho jaae". Their three choices: the article stays a **`.md` file in the repo** (not a database row), **text only** for now, and **preview then Publish** (no Draft step). Built as CLAUDE.md **rule 24**.
- How it works: the admin page reads the file, checks it, shows a true preview (the vendored `assets/markdown-it-14.3.3.js`, the same parser and options the build uses), then the Edge Function **`publish-article`** writes `notes/<slug>/index.md` to `main` through the GitHub Contents API. Cloudflare Pages rebuilds, so the article is live in about two to three minutes as a real, indexable page. It is not instant like a paper, and must not be: Google needs the HTML page.
- **The function is deployed already** (2026-11-26, `verify_jwt` off, version 1, ACTIVE) and health-checked from the session: a call with no token answers `Please log in first.` (401). It is **inert until the owner adds the secret `ARTICLE_REPO_TOKEN`** — a GitHub fine-grained token, this repo only, Contents: read & write — in Supabase → Edge Functions → Secrets. Without it the page says "the website key is missing" and nothing is written. **The token is a secret: never in the repo or in chat** (AGENTS.md rule 3).
- The real gate is the function, not the page's JavaScript: login token → `paper_admins` row → folder is `""` or `ages` → slug shape and reserved names → heading block with title and description → body not empty → no `<script>` → 400 KB. It can write nowhere but `notes/<slug>/index.md`.
- Three hand edits are gone, which is what makes one file enough: `_data/notesIndex.js` (reads the article folders from disk) now feeds the sitemap's `/notes/` lines and `/assets/notes-search.json`, which `assets/home.js` merges into the home search (addresses already listed keep their own labels); `tools/article-live.js` decides a series chapter's `live` from its article file, so a card stops saying "Coming soon" by itself, and a typed `live: true` without an article now stops the build instead of shipping a 404 card.
- Tested on the branch, not merged: `npx @11ty/eleventy` clean; **the whole built site is byte-identical to the build before, except `/admin/`** (the new card), and the sitemap holds the same 46 `/notes/` addresses the 43 hand-written lines gave; the link check finds the same 5 pre-existing placeholders as before and nothing new; a real end-to-end run (one test `.md` added → its card became a link, its sitemap line and search row appeared, the page built; file removed → everything back) ; 56 Playwright checks with a mocked Supabase and a mocked function (guest, non-admin, good file, `#` heading, missing description, missing picture, missing `layout` line, an address that already has an article, the ages folder, a server refusal, pasting, 375px).
- **LIVE since 2026-11-26** (merged in PRs 278, 279 and 280). The owner made the GitHub fine-grained token (this repo only, Contents: read & write, no expiry) and saved it in Supabase as `ARTICLE_REPO_TOKEN`.
- **First real publish: Phenomenology and Hermeneutics** (`/notes/phenomenology-hermeneutics/`, commit `f8e78f4`, written by the function itself). Two things broke and both are fixed:
  1. *"Could not check your account."* The function read `paper_admins` with the service key; that table grants SELECT to `authenticated` only (policy `paper_admins_read_own`), and `service_role` has **no** SELECT on it. The check now runs as the caller, like every admin page. Verified in the database: an admin's uid sees 1 row, another uid sees 0.
  2. *The card still said "Coming soon".* The article went to `/notes/phenomenology-hermeneutics/` while the registry named `literary-theory-phenomenology-hermeneutics`, so `tools/article-live.js` did not find it. The registry slug now points at the published address (never move a published article). To stop this repeating, the upload page carries the 75 planned chapters of Literary Theory, Cultural Studies and Indian Poetics (`_data/articlePlan.js` → `#arPlan`) and says whether the address matches the plan; that is why the page is now `index.njk`.
  Also: a file named `index_<topic>.md` was making the address `/notes/index-phenomenology-hermeneutics/`; the leading "index" is now dropped from the suggested address.
- **Second article, same mismatch (2026-11-26):** Reader-Response and Reception Theory went to `/notes/reader-response-reception-theory/` against the registry's `literary-theory-reader-response`, so its card stayed "Coming soon" again. The slug was pointed at the published address (9 Literary Theory chapters live now), and the rule was made automatic: `resolveChapter()` in `tools/article-live.js` now returns a chapter's `live` **and** its `slug`, falling back to the article whose title is exactly the chapter's title, wherever it sits. The card opens by itself with the right link, and the build prints one `[article-live]` line so the registry can be tidied later. A sweep of all 33 articles against the 75 planned chapters found no other mismatch.
- **Four additions, same day** (owner asked "isko advance banao"; all four chosen, all built, function **version 5**): (1) previous / next chapter links fill themselves from the series registry (`_data/eleventyComputed.js`; an article's own `prev:`/`next:` always wins) — the first two engine-published articles had none; (2) **editing a published article** from `/admin/upload-article/?edit=<slug>` (the function's new read-only `action: "read"`); (3) **`/admin/articles/`** — every article with its series and chapter, an Edit button, and the chapters still to write; (4) **pictures**: a missing picture is now a fix-it row, the browser converts the chosen file to WebP under 200 KB (max 1600px wide) and the function writes pictures first, article second, never overwriting a picture that exists. Only `/assets/….webp` addresses, 10 per publish.
- 92 Playwright checks pass. Against the build before, six pages change (two admin pages, four articles gaining their chapter links) and one page is new (`/admin/articles/`); the sitemap is identical and the link check is unchanged.
- The engine is in day-to-day use now: the owner hands over a `.md` file and it is live in two to three minutes.

## Free MCQ engine — `/admin/upload-mcq/` — 2026-11-27
- Owner asked for the same thing for the **free, no-login** MCQ sets. It fits, because a free set is a public file (`assets/questions/<setId>-<level>.json`), not a database row. Built as CLAUDE.md **rule 25**; function **version 6** (`action: "publish-questions"`), deployed and health-checked.
- Owner's choices: its own page (not a mode of `/admin/upload-paper/`, so paid questions can never be made public by a wrong click); **only the 114 free slots already planned** in `_data/mcqSpec.json`; MCQ sets only for now (Daily quiz files are not in it).
- A planned free set now goes live **when its files exist** (`_data/mcqAges.js`), like a chapter following its article — no `"live": true` to type, and `_data/mcqPendingSets.js` drops the slot by itself. `/assets/mcq-live-ages.json` (new, built from the registry) lets `assets/mcq.js` open an age card for a free set, which `catalogAges()` cannot see because there is no catalog row.
- Both gates check every question: the page (with the master topic ids embedded) and the function (which reads `_data/mcqSpec.json` and the taxonomy CSV from the repo — a login set's questions can never be written as a public file). Stricter than the article engine on purpose: a bad tag stops the whole build, and free is irreversible.
- Tested: 40 Playwright checks for the new page, the 92 article checks still green, the built site unchanged apart from `/admin/` plus the new page, sitemap identical, link check unchanged.
- **Not built on purpose:** a brand-new set slot (that is a registry edit, Claude does it once) and the Daily quiz files.
- Not built on purpose: pictures (still the old way; the page refuses an article whose picture is missing), a Draft step, and the timeline or landing-page card for a new **age** article (that stays a hand edit, CLAUDE.md rule 3).

## Daily quiz engine — `/admin/upload-daily/` — 2026-11-27 (LIVE)
- Owner asked, right after the free MCQ engine: "daily quiz wali function add karo lekin ek new section admin page par, ek new card means" — so it is its **own** admin page with its own card, not a mode of another page. Built as CLAUDE.md **rule 26**.
- It fits because a Daily quiz is a public file too (`assets/instant/<period>-<level>.json`, rule 8). What is different: all **40 banks already exist** (20 periods x easy/hard, 50 questions each, all rev 1), so the page **corrects a quiz students are already using** rather than making one. It reads the live file first and lists what would change, question by question, with a before/after view.
- Built around the two things rule 8 makes delicate: **ids are frozen** (a missing id is blocking — "Ids are never taken away"; the prefix is read from the live file, never typed), and **reasons may be missing but never lost** (the two Age of Chaucer banks have none; a file that drops a reason is blocking, a file that brings reasons is allowed with a warning that the quiz page's own text needs Claude). Two options are allowed for a True / False question. `rev` rises by itself. The rule 8 step 2 wrong-file check is in: 60% or more matching the other level of the same period is blocking.
- Parts: `_data/dailyBanks.js` (every bank read from its own file — count, rev, id prefix, reasons, hub address), `admin/upload-daily/index.njk` + `assets/upload-daily.js`, the shared taxonomy reader `tools/taxonomy-ids.js`, and the same Edge Function with `action: "publish-daily"` — which **only writes a file that already exists**, so no new bank can be made from a browser.
- **LIVE since 2026-11-27** (merged in PR 287, after merging main's artwork PRs 284 to 286 into the branch and re-running everything). The Edge Function was redeployed first (**version 7, ACTIVE**) and health-checked: a call with no token answers `Please log in first.` No secret, no SQL and no migration were needed.
- Tested on the branch: `npx @11ty/eleventy` clean; the whole built site byte-identical to `origin/main`'s build except `/admin/` and the new `assets/upload-daily.js`; the link check finds the same pre-existing placeholders and nothing new; **94 Playwright checks** for the new page, and the 92 article and 40 free-MCQ checks still pass.
- **Not built on purpose:** a brand-new Daily bank (including the planned "The Literature" second bank of rule 8 — it needs the hub page's words, buttons and counts), the Daily hub's own text, and a Draft step.

## Indian English Literature MCQ plan — 2026-11-24
- Owner asked (Hinglish): on `/quizzes/mcq/`, plan Indian English literature set by set, the way American literature was planned. Done (CLAUDE.md rule 3, `quizzes/mcq` note): six Indian English ages in `_data/mcqSpec.json` (`"tradition": "indian"`), one per notes article, the same six cards as the timeline: **Introduction 3 sets, Beginnings to 1857 4, 1857 to 1920 5, 1920 to 1947 5, 1947 to 1980 6, 1980 to 2000 6 = 29 planned sets, no questions yet**. The owner may change any title, scope or level.
- The plan is built only from each article's own text. A script compared every name, work, term and critic in all 29 scope lines with its article: none is missing; 14 are the plan's own wording of a fact the article states (for example "the proclamation of 1858" for Queen Victoria's proclamation of 1 November 1858).
- The page has the new **Indian English Literature By Age** section under the American one (six cards in one line from 1400px, three to a line from 761px, a list on a phone). Its cards open six noindex hub pages; 58 pre-built, noindex, catalog-checked set and review pages say "This set is not open yet" until the owner uploads a set at `/admin/upload-paper/` (**Indian English Literature — MCQ set**, then the age) and marks it Live (rule 17; no rebuild; the age's card opens by itself).
- Tested on the branch, not merged: `npx @11ty/eleventy` clean (879 files, 64 more than before); every other page byte-identical to the build before (1,344 files; only the MCQ page, `assets/mcq.js`, `assets/site.css` and the upload page changed, plus the page-wide `?v=` hash of `site.css`); no broken link on the 66 new or changed pages (anchors into the notes included); `tools/build_skill_zip.py --check` still OK; 23 Playwright checks with a mocked Supabase (a Live row opens its card and hub rows, a Draft and a failed read change nothing, "not open yet" pages, topic and level filters, the American cards still flip, 375px, no page errors).
- **Owner's answers, 2026-11-24:** the Introduction stays a hub of its own (3 sets) and 6 sets for both 1947 to 1980 and 1980 to 2000 is right (no change). The question of putting Indian English into the UGC NET skill zip and into a dashboard level is **deferred, to be decided later** (both stay out until the owner says).
- **Taxonomy period nodes added (owner: "if there is none, build it"):** the Indian area had no `period` node for the six articles, only five genre nodes. Six were added, ids = the articles' `age:` slugs (`indian-english-introduction`, `-beginnings`, `-early-growth`, `-freedom-years`, `-independence-era`, `-late-twentieth`), names = the hubs' names, under `indian-writing-in-english`. Repo: migration `supabase/migrations/20261124120000_add_indian_english_period_nodes.sql`, `taxonomy-indian.csv`, `taxonomy-master-reference.csv` and the tagger skill's copy (CRLF line endings kept; 6 lines added to each), `tools/mcq-tagger-skill/references/period-nodes.md`; the UGC NET skill zip was rebuilt because it bundles the taxonomy. Tested on a scratch Postgres (the real Indian load, then this migration twice: 118 then 124 rows both times, no orphans). **Applied to the live database through the connector and read back:** 1711 to 1717 rows, the six nodes with the right parent, 0 orphans, the 53 rows under the genre nodes unchanged. Nothing was moved or renamed. Security advisors: only two older warnings (the `leaderboard()` function is callable by signed-in students, which is the Top students board; leaked-password protection is off), none from this change.
- Still open: (1) the seventh article (2000 to the present) needs its registry entry, card, `SOON_HUBS` slug and period node when it is written (CLAUDE.md rule 3); (2) the hubs and the upload's final check still call a period an "age" ("Other ages", "Next age"), as on the American hubs; (3) the older PYQ tagger instructions (`tools/pyq/*-INSTRUCTIONS.md`) still list only the five genre Indian nodes, which stay valid.

## Indian English cards missing on the landing page — fixed 2026-11-23
- After the slider went live the owner sent a screenshot: the Indian band showed only the heading and a "Full timeline" arrow, no cards. Reproduced here: the **new HTML with the older `home.js`** (the PR 237 version, which looked for a different element) gives exactly that, while the British (20) and American (5) bands stay fine. The cause on the owner's side is not known (a browser or edge still serving an older `home.js` for the page is the likeliest; the live site cannot be opened from a session).
- Fix: the six cards are now plain HTML in `index.html`; `home.js` (`setupIndianSlider`) only runs the slide button. Checked with Playwright: new HTML + new JS (slider works), new HTML + the old JS (five cards show, scroll sideways, timeline link works), JavaScript switched off (five cards at 1280px and 375px), plus the full slider check and a sweep of 22 widths. The cards must now be kept in step with the timeline section by hand. On the branch until the owner says "live kar do".

## Indian English Literature on the landing page — 2026-11-23
- Owner asked for the Indian English Literature section on the landing page too, "like the American one". Done: a band "Indian English Literature by Ages" (`#indian-ages`, `index.html`) under the American one, (its six cards are plain HTML in `index.html` since the fix above; `home.js` only runs the slider) taken from the six timeline cards (introduction, Beginnings to 1857, 1857 to 1920, 1920 to 1947, 1947 to 1980, 1980 to 2000) with the same card files, so no new artwork. Later the same day, at the owner's request ("5 hi cards rakho"), it became a **slider**: five cards in view, the sixth waits off to the right, a round arrow slides the row on and, at the end, turns into a link to the timeline page (owner chose this from three options; a phone shows the first five cards and a timeline link). Styles in `assets/home.css` (`#indian-ages`, plus the phone rules). Details: CLAUDE.md rule 3 and `docs/age-card-artwork.md`.
- Tested with Playwright against the built site (mocked Supabase): at 1280px and 1000px five cards in view and the sixth out of sight; the slide arrow brings the sixth card in, then becomes the link to the timeline (caption "Full timeline") and the back arrow returns to the first five; works from the keyboard; the link opens the timeline's Indian section; at 800px three in view and one slide shows cards 4 to 6; at 375px five stacked cards and the link; no sideways scroll or page errors at any width; hover lift not cut off; British (20) and American (5) bands unchanged. While this waited, `main` gained the 1980 to 2000 article and card (PR 236); it was merged in and its card added. One more period article follows: add its card and nothing else changes. On the branch, not merged until the owner says "live kar do".

## American MCQs on the admin upload page — 2026-11-23
- Owner asked that American MCQ sets be uploadable on `/admin/upload-paper/` as easily as British ones. Checked first: the database (no age list in `mcq_papers_check_body`; the five `american-*` period nodes exist in `topics`; level `hard` allowed) and the page code already took an American age, so nothing was blocked. What was missing was a clear way in: the five American ages sat at the bottom of one 25-age list under "English Literature — MCQ set".
- Done: a separate destination **American Literature — MCQ set** (`_data/paperDestinations.js`, id `american-mcq`) beside **British Literature — MCQ set** (the old "English Literature — MCQ set", renamed so the two read as the two sections of `/quizzes/mcq/`). Each shows only its own ages: the age list is tagged `data-dest` in `admin/upload-paper/index.njk` and `assets/upload-paper.js` (`fillAges`) keeps only the chosen series' ages and clears the age when the series changes. The id is `<age>-set-N`, no exam, exactly as for British; the final check reads the registry plan (all 26 American sets are planned) and the pre-built pages.
- Tested on the branch with Playwright and a mocked Supabase (admin login, 1280px and 375px): both destinations listed; British offers 20 ages and no American one; American offers exactly the five; switching clears the age; an American bare-list file saves as `american-renaissance-set-1` at the chosen level with no `examId`, `kind` `mcq-set`, paid; the final check finds the test and review pages; Postwar and Contemporary set 6 has its pages; Colonial set 6 (not planned) is reported plainly; British and the UP PGT mock test destination unchanged; the American hub row and set page open when the catalog has the set live and say "not open yet" when it does not. Nothing was uploaded to the real database.
- The card on `/quizzes/mcq/` now opens by itself: `assets/mcq.js` `catalogAges()` reads the live `paper_catalog` and turns an American age's "Questions coming soon" card into a ready card as soon as one of its sets (`<age>-set-<n>`) is Live; Draft or a failed read keeps "coming soon". Tested with Playwright and a mocked catalog (nothing live, one age live, look-alike ids, read fails, a saved attempt, 375px). The four other cards, and every British card, stay as they were.
- Still needs Claude and a rebuild, once per American age, and only when the owner wants it: the hub's noindex flag and `sitemap.njk` line, and **Build your own test** for that age (its `build/` and `custom/` pages exist only for an age with a set marked `"live": true` in `_data/mcqSpec.json`, so an American age has none while all its sets are only planned; a British age has them because of its free sets, and a set a British age publishes self-serve also stays "Coming soon" on its build page until the registry marks it live). The sets themselves, their review pages and the hub rows open with no rebuild.

## Pass page numbers brought up to date — 2026-11-23
- Owner asked that `/pass/` show every newly added MCQ, PYQ and mock test with its current number. The **paid** numbers (cards, hero strip and the "plus N paid ..." words) were already read live from `paper_catalog` and need no edit; read from the live database on 2026-11-23 they are: 17 English Literature sets / 1,650 questions, 15 UP PGT mock tests / 1,350, 14 UP PGT MCQ days / 700, 8 UP AP Paper 2 mock tests / 800, 30 UGC NET PYQs / 2,321 (84 papers, 6,821 questions, 5 series). The older "snapshot" lines further down (4 MCQ days, 4 NET PYQs) are out of date.
- The **free** side is built from the site's own files and was missing two newer free items. Added to `_data/passFree.js` and to the "side by side" table: **UP PGT English previous-year papers** (3 papers: 2000, 2002, 2006; 292 questions) and **UP Assistant Professor English previous-year paper** (2026 paper, questions 31 to 120; 90 questions). The other free counts did not change: Daily 20 ages / 2,000; literature sets 22 / 2,200; UP PGT mock tests 5 / 450; MCQ days 10 / 500; NET 2012 papers 4 / 249.
- A small phone fix went in with it (`assets/site.css`, `.pass-cmp td{display:flow-root}`): a table cell whose text fills the line no longer drops its "FREE" label into the next cell.
- Tested: `npx eleventy` clean; Playwright with a mocked Supabase carrying the live rows (all paid cards, hero stats and both new rows right at 1280px and 375px, no sideways scroll, no page errors). Merged to `main` on 2026-11-23 (afsar069/akexplained-site#234) at the owner's "live kar do".

## American Literature MCQ plan — 2026-11-23
- Owner asked for an American Literature section on `/quizzes/mcq/` and a set plan for American literature "like British": at least 3 sets, at most 6, normally 5, more only for a big age.
- Done (CLAUDE.md rule 3, `quizzes/mcq` note): five American ages in `_data/mcqSpec.json` (`"tradition": "american"`), **26 planned sets, no questions yet**: Colonial and Early National 5, American Renaissance 5, Realism and Naturalism 5, American Modernism 5, **Postwar and Contemporary 6** (the biggest: 32 writers in its notes). Every writer, work and term in a set's scope line is in that age's own notes article. The owner may change any title, scope or level.
- The page has the new **American Literature By Age** section (five cards in one line); its cards open the five hub pages (noindex, every set "Coming soon"); 52 pre-built, noindex, catalog-checked set and review pages say "This set is not open yet" until the owner uploads a set at `/admin/upload-paper/` (**English Literature — MCQ set**, pick the age) and marks it Live (rule 17; no rebuild).
- Tested on the branch, not merged: `npx @11ty/eleventy` clean; every British page is byte-identical to before (only `assets/mcq.js`, the MCQ page and the upload page's age list changed); no new broken link; hub filters, next / previous links, "not open yet" pages and the 375px layout checked with Playwright and a mocked Supabase.
- Open points for the owner: (1) is 6 sets right only for Postwar and Contemporary (Colonial is the next candidate); (2) when the first American set goes live, its slug moves from `SOON_HUBS` to `LIVE_AGES` in `assets/mcq.js` and its hub line goes into `sitemap.njk`; (3) the dashboard level does not count American answers yet; (4) the `/quizzes/mcq/` lede under British Literature still says "Sets of twenty-five in every age", but the sets are fifty questions (not changed, owner's text).
- Found while testing, not caused by this work: on a phone (under 560px) the hub filters on **every** age hub, British too, change the "N of M sets" count but do not hide the other sets (`.mcq-sec-page .agehub-set{display:grid}` in `assets/site.css` beats `.agehub-set.is-hidden{display:none}`).

## Delete an ended free pass — 2026-11-21
- Owner asked: after stopping a free pass on `/admin/payments/`, be able to delete it from "Free passes you have given". Built: a red
  **Delete** button on every **Ended** row (a running row keeps **Stop now**). Page code `assets/admin.js` (`data-delgift`); the
  database rule is migration `20261121120000_admin_delete_ended_given_pass.sql` (policy `passes_admin_delete_given`, see rule 16 and
  `docs/db-notes.md`). **The migration is applied live; the page change is on the branch and goes live only when the owner says "live kar do".**
- Tested: the policy in a rolled-back transaction on the live database (student 0 rows; admin: ended free pass 1, stopped-before-start 1,
  running 0, payment pass 0); the page with Playwright and a mocked Supabase (50 checks: which rows get which button, the real DELETE
  request, a refusal, a server error, Cancel, no page errors). Security advisors: only the two old warnings.
- Nothing was deleted by Claude. The ended row the owner wants gone (a pass that ended on 19 Nov 2026) is still there until the owner presses Delete.
- Known and unchanged: on a 375px phone the admin payments page already scrolled sideways by about 130px before this change (same with the old file).

## Download hub — 2026-11-19
- `/download/` was a Coming soon page; it is now the hub for every download, **by exam** (CLAUDE.md rule 3): cards for UGC NET / JRF, UP PGT, UP Assistant Professor, BA and MA open a panel with Syllabus, Important Books and Notes. Only the two UP PGT syllabus PDFs are real downloads; the rest are links to existing pages (NET syllabus, UP PGT study guide, age-wise notes, MA / BA university page, UGC's official syllabus index) or Coming soon rows. Sitemap priority raised to 0.7. On the feature branch, not merged.

## Restoration article illustrations — 2026-11-19
- Nine distinct paintings in `/notes/restoration-age/`: small side portraits of Charles II, Aphra Behn and Dryden; six full-column scenes cover the Anglo-Dutch naval wars, a coffee house, the Great Fire, Royal Society experiments, the reopened theatre and The Pilgrim’s Progress.
- Late Baroque portrait, genre, marine and landscape treatments reflect the period. Captions identify modern interpretations, representative scenes and imagined reconstructions.
- WebP assets under 200 KB each in `assets/articles/restoration/`, with captions, alt text, intrinsic dimensions and lazy loading. Portraits wrap beside prose on larger screens and stack at full text width on phones. Original prose, metadata and hero variant remain intact.

## Jacobean and Caroline article illustrations — 2026-11-19
- Nine distinct paintings in `/notes/jacobean-and-caroline-age/`: small portraits of James I, Charles I, John Donne and the young John Milton; full-column scenes cover Naseby, Roe at Jahangir’s court, folio/quarto formats, Macbeth and the court masque.
- Early Stuart and Baroque treatments deepen light, shadow and perspective; the Mughal court scene uses a period-appropriate miniature treatment. Generated portraits are labelled modern interpretations, and reconstructions/literary scenes are identified in captions.
- WebP assets under 200 KB each in `assets/articles/jacobean-caroline/`, with captions, alt text, intrinsic dimensions and lazy loading. Portraits sit beside prose on larger screens and stack at full text width on phones. Existing prose, metadata and hero variants remain intact.

## Renaissance article illustrations — 2026-11-19
- Nine period-specific paintings in `/notes/renaissance/`: small portraits of Henry VIII, Elizabeth I and Shakespeare beside their paragraphs; six full-column scenes cover the Armada, humanist education, enclosure, the English Bible, The Faerie Queene and an Elizabethan playhouse.
- Renaissance oil-painting treatments use perspective and modelled figures, evolving from Middle English manuscript/tapestry styles. Portraits are labelled modern interpretations; literary and historical scenes are labelled imagined or representative.
- All assets are WebP under 200 KB each, with captions, alt text, lazy loading and intrinsic dimensions. Portraits use an opt-in 32% / 208px maximum width on larger screens and stack at full text width on phones. Original prose and hero variants remain intact.

## Middle English article illustrations — 2026-11-19
- Eight distinct scenes in `/notes/middle-english/`: Hastings, a guild workshop, the wool trade, church life, printing, the Green Knight, Canterbury pilgrims and a pageant play.
- Styles move from tapestry-inspired Hastings to Gothic manuscript painting and hand-coloured early woodcut treatments for printing and drama. These are representative reconstructions or imagined literary scenes, not historical artefacts.
- WebP assets under 200 KB each in `assets/articles/middle-english/`, with captions, alt text and lazy loading. The guild workshop and church images sit beside prose on wider screens and stack on phones; the other six fill the text column without cropping. Article wording and hero variants remain intact.

## Old English section illustrations — 2026-11-19
- Owner requested three representative paintings within `/notes/old-english/`: Political life (king and advisers), Social life (hall and scop), and Religion (monastic manuscript copying).
- Assets live in `assets/articles/old-english/`, as WebP under 200 KB each, with captions and lazy loading. The original three use 1200 × 800 source dimensions and fill the paragraph width.
- Four additional paintings cover Economic life, The language, How the writing survived and Beowulf. Economic life floats right and the language image floats left beside prose on wider screens; both stack on phones. The manuscript and Beowulf images use the full text column. Standalone article images must fill that column; smaller images are reserved for text-beside-image layouts (owner correction). All preserve their natural aspect ratios.
- Existing article wording and hero artwork remain intact. Captions describe representative scenes, not a named historical event.

## Full-width artwork on all age articles — authorized rollout (2026-11-19)
- Owner approved new continuous artwork and the Old English text fade for all British Literature age articles, including the period-specific query views. All new assets use WebP and must stay under 200,000 bytes at their original dimensions.
- The shared opt-in class is `hero-article-full`. Existing article copy, metadata, links and quiz content stay intact. The Old English artwork remains the approved version; all 19 remaining artwork assets are regenerated from their own references.
- Landing page, dashboard and other non-article headers retain their current designs.

## Website picture format — owner preference (2026-11-19)
- All new or changed website pictures should use WebP and stay around 200 KB or less. Avoid heavy JPG/JPEG. This rule is also in `AGENTS.md` and `CLAUDE.md`.
- The approved Old English painting was compressed from 569,780 to 189,362 bytes with its dimensions, artwork and fade treatment preserved. A fresh filename avoids reusing the cached heavier image.

## Old English full-art header — approved (2026-11-19)
- Owner requested a single-page pilot on `/notes/old-english/`: regenerate the original Old English painting at **2086 × 754**, with artwork across its entire width and a soft fade behind live text.
- Published artwork is optimized as `assets/ages/old-english-hero-full-light.webp` (189,362 bytes, 2086 × 754); the original `old-english-hero.webp` stays intact. The shared `hero-article-full` class now carries this approved treatment across age articles.
- The owner approved this Old English preview for publication via PR #166 on 2026-11-19. The owner subsequently authorized the same full-image treatment for every remaining British-age reading article on 2026-11-19.

## Header artwork update — 2026-11-19
- Existing illustrated headers now reuse `/quizzes/daily/` artwork and responsive sizing: quiz/test/review heads, period hubs, exam hubs, utility/admin heads and the 404 page.
- The dashboard keeps its original `assets/dash-banner.webp` banner and greeting panel (owner clarification after PR #162, 2026-11-19). It is excluded from the Daily-header changes.
- British Literature reading articles now use their own period paintings extended across the full header with the approved text fade, including period-specific image variants (owner rollout approval, 2026-11-19). The home page and pages without header artwork are unchanged. Shared styles are in `assets/site.css`; pages must opt in with `pagehead pagehead-practice`. Plain page heads that previously received a motif are opted in by `syncChrome`.
- The owner approved publication on 2026-11-19 via PR #162. All 10 reading articles and their 20 image routes were verified against the original desktop/mobile layouts; the other illustrated headers use the Daily artwork, except the dashboard.

## START HERE — state on 2026-11-19
- **UP PGT English PYQs, on branch `claude/wonderful-hawking-5kvei0`, not merged yet:** `/exams/pgt/up-pgt/pyqs/` lists papers year by year (free, no login, CLAUDE.md rule 23).
  First paper: **2006**, 122 of 125 questions (Q84, Q111, Q119 left out because their options are damaged in the supplied copy; the owner may send the originals).
  Tagged with master topics (language questions have no period), one key changed (Q118) and a few explanations corrected after web checks; audit trail in
  `tools/pyq/decisions/up-pgt-english-2006-notes.md`. The PYQ front door `/quizzes/pyq/` now has a live **UP PGT English** card. A small English disclaimer sits at the
  bottom of the hub and the test pages ("we corrected the doubtful ones ourselves, we are not responsible if anything is wrong").
  **Second paper (2026-11-19): 2000**, 98 questions, same way (free, no login, owner-verified, file copied as supplied). Its question numbers skip 39 and 45, so the hub says exactly that
  (`leftOutNote` in `_data/pgtPyqs.json`). Open points for the owner: the reason for the two missing numbers (or the two questions), the one-line template explanations, and the three passage
  cards that repeat the question text and say "Question 77" while the screen says 75 (`tools/pyq/decisions/up-pgt-english-2000-notes.md`).
  **Third paper (2026-11-19): 2002**, 72 questions (numbers 1 to 85, 13 missing; own `leftOutNote`), same way, on the branch, not merged yet. The checker's "Q81 in the file twice" is a false alarm
  (two different "Which sentence is correct-" questions). Notes: `tools/pyq/decisions/up-pgt-english-2002-notes.md`.
- **Download Syllabus (UP PGT), on branch `claude/modest-tesla-u0ryql`, not merged yet:** `/exams/pgt/up-pgt/syllabus-download/` is a real page with two side-by-side
  one-click PDF downloads: General Paper Syllabus (TGT/PGT General Knowledge) and English Literature Syllabus. Free, no login, files in `assets/downloads/`, not in Supabase.
  The hub card shows "Free PDFs" + Open. See CLAUDE.md rule 3.
- **The paid layer is LIVE and the pass is ON SALE.** Plan `all-access`: **Rs 199 per 30 days**, up to 6 periods, `active = true`
  (the owner set both on `/admin/payments/`). All 48 papers (64 `mcq_papers` rows) are `access = 'paid'`, none is `login`.
  A student without a running pass cannot open a paid paper; free files, the Daily quiz, articles and the dashboard are free.
- **Money:** Razorpay account + KYC done; **live** keys and a **live** webhook are in Supabase secrets. One Test Mode payment
  (Rs 25) passed end to end (webhook granted the pass, the browser verify made no second one). **No real-money payment yet**,
  so the live keys are unproven; the owner may pay a small amount and refund it in the Razorpay dashboard.
- **Promo codes (owner's):** FIRSTIME50 (Rs 50 off, once per student, shown to everyone on `/pass/`), UPPGT100 (Rs 100 off,
  once per student, no total limit, hidden; for the owner's own course students). One code per purchase.
- **What the paid papers are (snapshot):** 17 English Literature sets, 15 UP PGT mock tests, 8 UP AP Paper 2 mock tests, 4 UP PGT
  MCQ days, 4 UGC NET PYQs. **Free (files):** Daily quiz 20 ages / 2,000 questions; 22 literature sets / 2,200; UP PGT mock
  tests 1–5 / 450; MCQ days 1–10 / 500; NET 2012 papers 4 / 249. The pass page reads these itself; never type them.
- **The owner runs it alone** on `/admin/payments/`: price and On sale, promo codes (Show to everyone / Hide / Turn off), Give a
  free pass (and Stop now), orders with "Paid test opened?". A refund is made in the Razorpay dashboard; the webhook then marks
  the order Refunded and ends that pass (or the owner presses Mark refunded).
- **Merged this session:** afsar069/akexplained-site#153 (pages), #154 (launch + Give a free pass), #155 (notes), #156 (pass page
  redesign), #157 (FIRSTIME50 shown on the pass page). The branch `claude/optimistic-meitner-1vc2x3` equals `main`.
  Migrations applied live: `20261118130000_paid_pass`, `…140000_pass_price_visible`, `…150000_admin_give_pass`,
  `…160000_featured_promo`. Edge Functions deployed: `pass-checkout`, `razorpay-webhook`. Security advisors: only the two old
  warnings (leaderboard, leaked-password protection).
- **Owner's answers, 2026-11-19:** paid-card tag: not decided, parked in `docs/future-plans.md`; dashboard level counts only
  what the student can open (built, rule 10); footer line is now "for every literary student's need" (31 pages); UPPGT100 is for
  the owner's own students who bought his course; the real-money check is postponed; the owner saw the FIRSTIME50 strip live.
  The `/pass/` page was also shrunk to the site's normal type scale (the owner found it bigger than other pages).
- **Settled later the same day:** UPPGT100 is one use per student with no total limit (`max_uses` null); the Terms ("Other
  payments") and Contact lines about "no paid group" were reworded to what is true (the website takes payment only for the pass;
  the owner's own course or coaching is not sold or paid for here); on `/pass/` the stat boxes now sit at the bottom of the hero.
- **"Get access" built, on the branch until the owner says "live kar do" (2026-11-19):** a logged-in student with no pass sees
  Get access instead of Start on paid cards (4 hubs); guests keep the padlock; pass holders and admins keep Start. A paid test
  page opened by link sends a guest straight to login, and a student with no pass to the exam's page with a banner (free tests
  first, then Get access). Details and the rule for new series (`data-pass-start`): CLAUDE.md rules 17 and 22. Also fixed:
  the UP PGT mock-test hub said "More mock tests are open to logged-in students" (now "need the All Access pass").
- **Open with the owner** (full list and the working notes: CLAUDE.md rule 22): per-course passes later; the real-money check.
- Watch out after every upload: confirm `paper_catalog.access` is `paid` (rule 22).

## Paid layer — All Access pass, promo codes, Razorpay (2026-11-18; history of how it was built and launched)
- **Owner's decisions:** one pass for now ("All Access": every paid mock test); 30 days per period, 1 to 6 periods at a time;
  the price lives in the database and the owner sets it on `/admin/payments/` (at that time no price was chosen and the pass was not on sale; both changed later, see START HERE);
  all **login** mock tests become paid at launch, the free ones stay free; refund rule = `/refund-policy/` (no refund after a paid
  test is opened; 100% back if asked within 24 hours and no paid test opened; failed / wrongly taken / double payments returned;
  refund sent within 72 hours of approval). Razorpay account: **not made yet**.
- **Live in Supabase now (inert):** migration `20261118130000_paid_pass.sql` (tables `pass_plans`, `promo_codes`, `pass_orders`,
  `passes`, `paper_opens`; `paper_catalog.access`; policy `mcq_papers_paid_read`; server-only functions `pass_quote`,
  `pass_create_order`, `pass_grant`), Edge Functions `pass-checkout` and `razorpay-webhook` (verify_jwt off; they answer "not set
  up" until the Razorpay secrets are added). Read back: plan `all-access` price null, inactive; 0 paid papers; advisors show only
  the two old warnings (leaderboard, leaked-password).
- **On the branch:** `/pass/` (`assets/pass.js`), `/refund-policy/`, `/admin/payments/` (admin.js `paymentsSection`), paywall in
  `assets/cbt.js` (`needPass`, `paper_opens` note), upload page keeps a paid paper paid, Terms / Privacy / Contact / About updated,
  footer + sitemap links. Tested: migration twice on scratch Postgres (quotes, promos, stacking, double payment, refund ends the
  pass, RLS for student / admin / anon, paid re-upload refused) and 30 Playwright checks (guest / student / free promo / paywall /
  login test unchanged / admin page / 375px).
- **Done with the owner, 2026-11-18:** Razorpay account + KYC done. Test Mode keys + Test webhook set, one Test Mode
  payment of Rs 25 went through end to end (webhook granted the pass, the browser verify came after and made no second pass;
  that order carries the note "Razorpay Test Mode payment"). Then **Live keys** (`rzp_live_`) replaced the test keys in Supabase
  and a **Live webhook** with its own secret was added (same URL, same 4 events). Plan then: Rs 25 (a test price), not on sale; the owner later set Rs 199 and On sale.
  No real payment has been made yet.
- **LAUNCHED 2026-11-18** (owner: "launch karo"): `paidLayer.live = true`, About / Privacy / Terms / Anglo-Norman registry
  text and the CBT screens worded for the pass, every login paper made paid by the one-time UPDATE, and **Give a free pass**
  added to `/admin/payments/`. Still the owner's: the real price, On sale, and any launch promo code.
- **Launch steps (in order, each needs the owner):** 1. owner makes a Razorpay account; 2. owner adds `RAZORPAY_KEY_ID`,
  `RAZORPAY_KEY_SECRET` (Test Mode) and `RAZORPAY_WEBHOOK_SECRET` in Supabase → Edge Functions → Secrets, and the webhook URL
  `https://almlqoxcyzwieuwrgwry.supabase.co/functions/v1/razorpay-webhook` with events payment.captured, order.paid,
  payment.failed, refund.processed in Razorpay; 3. owner sets a price and "On sale" on `/admin/payments/`, test payment in Test
  Mode; 4. merge (owner's word) so Razorpay can review the live pages; 5. KYC → live keys replace test keys; 6. with the owner's
  word, the one-time UPDATE in rule 22 makes every login paper paid (48 papers on 2026-11-18: mock tests, UP PGT MCQ days,
  UGC NET login PYQs and 17 English Literature login sets) and `_data/paidLayer.js` goes to `live: true` in the same
  commit. New uploads for exams are saved paid automatically once the pass is On sale.
- **Owner, 2026-11-18 (final word):** everything free without a login stays free; everything behind a login goes behind the pay
  wall; one pass for all of it now, per-course passes later; the dashboard stays free.
- **Open questions for the owner:** the price; a launch promo for students who used these tests free; whether a paid set should count in a
  student's dashboard level pool when they have no pass (today every live set counts); the footer
  line "free for every student" (most of the site is still free — keep or reword?). Deleting an account also deletes its order
  records (rule 10 cascade); Razorpay keeps its own payment record.

## Upload check: a few similar questions are allowed (2026-11-18)

- Trigger: the owner's UGC NET Paper III, December 2013 upload was refused because one question was the same as a question in the
  already-loaded Paper II, December 2013. New rule (owner): **up to 10 questions** that match a question in another paper (exact text,
  counted once each) are allowed; **more than 10** is refused as a copy or a wrongly named file. Ids must still be unique.
- Applied to the live database with the connector as migration `allow_few_similar_questions` (same SQL as
  `supabase/migrations/20261118120000_allow_few_similar_questions.sql`). Tested first on a scratch Postgres: 1 and exactly 10 shared
  allowed, 11 and a full copy refused, same id still refused, re-saving a paper does not clash with itself, the report function shows
  10 rows to an admin, 0 to a normal user, and is refused for anon. Read back on the live project: new rule present, old message gone,
  the trigger still attached, 63 papers untouched. Security advisors show only the two older warnings (`leaderboard()` definer, leaked-password
  protection), nothing new.
- The upload page's final check now lists the shared questions as an information line (ids only; the paper stays Live, verdict stays
  green). The JS part needs the branch merged; the database part is already live.

## UGC NET English PYQ — full 2012–2025 archive planned as login slots (2026-11-18)

- From the owner's Drive folder "UGC NET PYQ" (the authoritative list of papers to upload), every UGC NET English paper 2012–2025
  is now a registry slot in `_data/netPyqs.json`: 4 free (the 2012 papers already in the repo) + 39 login. Each login slot is
  pre-built and "Coming soon" until the owner uploads its questions at `/admin/upload-paper/` and marks it Live (self-serve, rule 17).
  No questions were opened or verified — year / session / paper / shift all come from the Drive file names.
- Paper II + Paper III for June 2012 → November 2017; Paper II only (100 Q) from July 2018. Shifts, the merged cycles
  (grouped by the cycle they are FOR, not when they were held: December 2020 / June 2021 under 2020; December 2021 / June 2022 under
  2021; December 2024 held Jan 2025 under 2024), June 2024 (Cancelled) and its re-exams are all represented. Registry counts are the standard 50 / 75 / 100; `net-pyq-live.js` shows the exact
  catalog count once a paper is live.
- 56 Playwright checks passed (hub guest/student/not-live/read-fails/375px, catalog count override, test page flows, upload page,
  regressions). Build clean, no new broken link. **Pending: the owner uploads each paper's questions over time; nothing else is needed.**

## UGC NET English PYQ hub — all exam patterns + oldest-first order (2026-11-18)

- The PYQ registry and hub now carry every exam pattern, so the owner can publish papers from 2012 to the present:
  Paper II (50 old / 100 new), Paper III (75), and NTA-era shifts (optional `"shift"` on a login entry). The CBT engine
  already handled any question count; only `_data/netPyqPapers.js`, `netPyqYears.js` and the hub card changed (shift label,
  validation, sort). A new login paper is still one registry line + a build, then the owner uploads it — the upload
  destination lists every planned login PYQ, not just 2013.
- Order is now **oldest first**: the free 2012 papers stay at the top, newer years below; every year group is open by default.
- Pending (owner to decide): the full list of papers to plan (year, session, Paper II/III, shift). Each needs one registry
  line before the owner can self-upload it.

## UGC NET English PYQ — Paper II, June 2013, login-only (2026-11-18)

- **State: built on the branch, NOT merged, and the questions are NOT in the database yet.** This session had no Supabase connector, so the owner loads the
  questions at `/admin/upload-paper/` after the branch is merged (steps were given in chat). Until then the hub card says "Coming soon" and the test page says
  "This paper is not open yet".
- The owner supplied 50 tagged, verified questions and asked for them behind login. Facts were not re-checked. The supplied tags were **not** master nodes
  (all 50 `topicId`s and four `periodId`s were unknown to the database), so they were re-mapped under rule 12 (writer / work / concept ladder; pairing
  questions tagged to the shared group). Four questions are decisions under rule 18 (see there). The prepared file lives only in the session; the owner has
  it as a download. No question file or load SQL is in the repo (rule 15).
- Code: `_data/netPyqs.json` (login entry), `_data/netPyqPapers.js` (login branch, public-file guard), the hub card and `assets/net-pyq-live.js`,
  `_includes/net-pyq-cbt.njk` (gated + catalog-checked), the upload destination `net-pyq` in `_data/paperDestinations.js` with a "Which paper?" picker in
  `admin/upload-paper/` and `assets/upload-paper.js`, PYQ wording in `assets/cbt.js`, `_data/pyqHub.js`, `sitemap.njk`.
- Added the same day: a faint `note` line under a doubtful question (Q12, Q17, Q31, Q33, Q40), the generator instruction
  `tools/pyq/PYQ-TAGGER-INSTRUCTIONS.md` and the checker `tools/pyq/check_upload_file.py`. A read-only look at the live database (no write) found none of the 50
  questions or ids in another paper, all 61 tags real (18 of them period nodes), and the paper not yet loaded.
- Tested (Playwright, Supabase mocked): hub as guest / student / not live / read fails / 375px; test page as guest / student / not live; a full 50-question
  run (50/50) and its review; the free 2012 paper unchanged; the upload page end to end with the new destination. `npx eleventy` clean, no new broken link.

## UP PGT English MCQs Day 12 — Shakespeare major comedies (2026-11-17)

- The owner supplied 50 tagged, verified mixed-difficulty questions and requested a login-only CBT set. Facts and near-duplicates were not re-checked. The upload remains outside the public repository.
- The Day 12 lock card and gated test/review pages are generated from the login-day data. The database accepts only `easy`, `medium` or `hard` as a storage level, so the page uses `medium` while displaying the supplied mixed-difficulty label.
- The owner explicitly authorized loading Day 12 to the AK Explained Supabase project. Its `mcq_papers` row is live at rev 1, with 50 questions; a full read-back matched the uploaded question objects, and `paper_catalog` reports Day 12 live with 50 questions. No question file or load SQL is in the public repository.
- Eleventy, link checks, and local guest/logged-in CBT flows with a mocked database passed. Guests saw the login wall without question text; a signed-in mock session completed a 10-question attempt and review. Days 13–60 remain Coming soon.

## UP PGT English MCQs Day 11 — Shakespeare 2 (2026-11-17)

- The owner supplied 50 tagged, verified mixed-difficulty questions and requested a login-only CBT set. Facts and near-duplicates were not re-checked. The upload remains outside the public repository.
- The Day 11 lock card and gated test/review pages are generated from the login-day data. The uploaded question objects are unchanged. The database accepts only `easy`, `medium` or `hard` as a storage level, so the page uses `medium` while displaying the supplied mixed-difficulty label.
- The owner explicitly authorized loading the login-only set to the AK Explained Supabase project. Its `mcq_papers` row is live at rev 1, with 50 questions; a full read-back matched the uploaded question objects, and `paper_catalog` reports Day 11 live with 50 questions. No question file or load SQL is in the public repository.
- Eleventy, link checks, and local guest/logged-in CBT flows with a mocked database passed. Guests saw the login wall without question text; a signed-in mock session completed a 10-question attempt and review. At the time, Days 12–60 remained Coming soon.

## UP PGT English MCQs Day 10 — Shakespeare 1 (2026-11-17)

- The owner supplied 50 tagged, verified mixed-difficulty questions and requested Day 10 as a free CBT set outside login. Facts and near-duplicates were not re-checked.
- The public file `assets/questions/up-pgt-day-10-shakespeare-1-mixed.json` contains the unchanged uploaded question objects. `_data/pgtMcqLiveDays.js` opens its card and test/review routes; Days 11–60 remain Coming soon.
- Eleventy, topic/id checks, internal links, and a guest CBT and review flow passed locally.

## UP PGT English MCQs Day 9 — Renaissance and Reformation (2026-11-17)

- The owner supplied 50 tagged, verified mixed-difficulty questions and requested Day 9 as a free CBT set outside login. Facts and near-duplicates were not re-checked.
- The public file `assets/questions/up-pgt-day-09-renaissance-reformation-mixed.json` preserves the uploaded question content and tags. All question IDs had a Day 8 prefix in the Day 9 upload, so only that prefix was corrected to Day 9. `_data/pgtMcqLiveDays.js` opens its card and test/review routes; At the time, Days 10–60 remained Coming soon.
- Eleventy, topic/id checks, internal links, and a guest CBT and review flow passed locally.

## UP PGT English MCQs Day 8 — Chaucer 2 (2026-11-17)

- The owner supplied 50 tagged, verified mixed-difficulty questions and requested Day 8 as a free CBT set outside login. Facts and near-duplicates were not re-checked.
- The public file `assets/questions/up-pgt-day-08-chaucer-2-mixed.json` contains the unchanged uploaded question objects. `_data/pgtMcqLiveDays.js` opens its card and test/review routes; At the time, Days 9–60 remained Coming soon.
- Eleventy, topic/id checks, internal links, and a guest CBT and review flow passed locally.

## UP PGT English MCQs Day 7 — Chaucer 1 (2026-11-17)

- The owner supplied 50 tagged, verified mixed-difficulty questions and requested Day 7 as a free CBT set outside login. Facts and near-duplicates were not re-checked.
- The public file `assets/questions/up-pgt-day-07-chaucer-1-mixed.json` contains the unchanged uploaded question objects. `_data/pgtMcqLiveDays.js` opens its card and test/review routes; At the time, Days 8–60 remained Coming soon.
- Eleventy, topic/id checks, internal links, and a guest CBT and review flow passed locally.

## UP PGT English MCQs Day 6 — Major Stanza Forms (2026-11-17)

- The owner supplied 50 tagged, verified mixed-difficulty questions and requested Day 6 as a free CBT set outside login. Facts and near-duplicates were not re-checked.
- The public file `assets/questions/up-pgt-day-06-poetic-forms-mixed.json` contains the unchanged uploaded question objects. `_data/pgtMcqLiveDays.js` opens its card and test/review routes; At the time, Days 7–60 remained Coming soon.
- Eleventy, topic/id checks, internal links, and a guest CBT and review flow passed locally.

## UP PGT English MCQs Day 5 — Prosody 2: Rhyme & Stanza Forms (2026-11-17)

- The owner supplied 50 tagged, verified mixed-difficulty questions and requested Day 5 as a free CBT set outside login. Facts and near-duplicates were not re-checked.
- The public file `assets/questions/up-pgt-day-05-prosody-2-mixed.json` contains the unchanged uploaded question objects. `_data/pgtMcqLiveDays.js` opens its card and test/review routes; At the time, Days 6–60 remained Coming soon.
- Eleventy, topic/id checks, internal links, and a guest CBT and review flow passed locally.

## UP PGT English MCQs Day 4 — Rhetoric & Prosody 1 (2026-11-17)

- The owner supplied 50 tagged, verified mixed-difficulty questions and requested Day 4 as a free CBT set outside login. Facts and near-duplicates were not re-checked.
- The public file `assets/questions/up-pgt-day-04-rhetoric-prosody-mixed.json` contains the unchanged uploaded question objects. `_data/pgtMcqLiveDays.js` opens its card and test/review routes; At the time, Days 5–60 remained Coming soon.
- Eleventy, topic/id checks, internal links, and a guest CBT and review flow passed locally.

## UP PGT English MCQs Day 3 — Figure of Speech (2026-11-17)

- The owner supplied 50 tagged, verified easy questions and requested Day 3 as a free CBT set outside login. Facts and near-duplicates were not re-checked.
- The public file `assets/questions/up-pgt-figures-of-speech-day-3-easy.json` contains the unchanged uploaded question objects. `_data/pgtMcqLiveDays.js` opens its card and test/review routes; At the time, Days 4–60 remained Coming soon.
- Eleventy and topic/id checks passed. The guest CBT and review flow were tested locally.

## UP PGT English MCQs Day 2 — Figure of Speech (2026-11-17)

- The owner supplied 50 tagged, verified easy questions and requested Day 2 as a free CBT set outside login. Facts and near-duplicates were not re-checked.
- The public file `assets/questions/up-pgt-figures-of-speech-day-2-easy.json` contains the unchanged uploaded question objects. Day 2 and its review are generated from `_data/pgtMcqLiveDays.js` and `_includes/up-pgt-mcq-day-cbt.njk`. Day 1 uses the same shared template. At the time, Days 3–60 remained Coming soon.
- The Eleventy build and topic/id checks passed. A guest browser completed a 10-question Day 2 CBT attempt and review; Day 1 still opened.

## UP PGT English MCQs Day 1 — Figure of Speech (2026-11-16)

- The owner supplied 50 tagged, verified easy questions and requested Day 1 on `/exams/pgt/up-pgt/mcqs/` as a free CBT set outside login. Facts and near-duplicates were not re-checked.
- The public question file is `assets/questions/up-pgt-figures-of-speech-day-1-easy.json`. Its 50 question objects are unchanged from the upload. The Day 1 card names Figure of Speech and links to `/exams/pgt/up-pgt/mcqs/day-1/`; its review is at `day-1/review/`.
- At the time, Days 2–60 remained Coming soon. Day 1 uses `data-exam-day` in the shared CBT engine, with no login gate or catalog check. Eleventy build, question/topic ID checks, guest CBT and review browser flow, and 320–1440 px overflow checks passed.

## Self-serve publish — UP PGT login mock tests (2026-11-15, on the branch, NOT merged)

**Series 3 of the self-serve work** (rule 17; plan `docs/self-serve-publish-plan.md`). Branch `claude/confident-lovelace-lqsa7h`.

- **What the owner gets:** upload a UP PGT mock test at `/admin/upload-paper/` (number 6 to 60), mark it Live on
  `/admin/papers/`, and its card on `/exams/pgt/up-pgt/mock-tests/` turns from "Coming soon" into the padlock (guest) or
  Start (logged-in) and its page `test-N/` opens, with no rebuild and no Claude. Draft turns the card back to "Coming soon"
  and the page says "This test is not open yet".
- **Free Mock Tests 1–5 are untouched** (public files, hand-written pages, no catalog read).
- **Parts:** `_data/pgtMockTests.js` (60 slots; the login ones read their build-time state from `_data/paperCatalog.json`),
  `_data/pgtMockTestsLogin.js` (slots 6–60), `exams/pgt/up-pgt/mock-tests/login-test.njk` + `login-review.njk` (replace the
  hand-written `test-6..10.njk`, `review-6..10.njk` and the old Coming soon `test.njk`), `_includes/up-pgt-cbt.njk`
  (`data-catalog-check` on login pages; no question count printed for a slot that is not live at build),
  `assets/paper-list.js` (new slot mode + `status = 'live'` in the read), the hub `index.njk`, `sitemap.njk` (login lines now
  come from the data; the output is the same today).
- **Wording changed because the numbers now move without a rebuild:** the hub says "Log in with a free account to take the
  other open tests" (it named "6 to 10"), and the UP PGT card on `/quizzes/mock-tests/` says "5 free tests · 90 questions
  each · more with a free login" (it said "10 tests · … · 5 free, 5 with login"). The owner can ask for other words.
- **Upload page:** UP PGT and UP AP are marked self-serve, so the page says a Live paper shows at once; it refuses a number
  that has no page (UP PGT 1–5 and above 60; UP AP above 30) with a plain reason.
- **Live database checked (read only, 2026-11-15):** `paper_catalog` has `up-pgt-mock-test-6..10`, `exam_id = pgt`,
  `kind = mock-test`, 90 questions, all live; the public read policy is `status = 'live'` for `anon` and `authenticated`,
  and an admin reads all rows (hence the `status = 'live'` filter in the script). No SQL was run and nothing in the
  database changed: this series needed no migration.
- **Tested:** `npx eleventy` clean; built pages for Tests 1–10 differ from `main` only by `data-catalog-check` on 6–10;
  `sitemap.xml` is byte-identical; no new broken link. 63 Playwright checks with Supabase mocked: guest / student / admin,
  today's catalog, Test 11 made Live (card + page open, real count shown), Test 10 and Test 6 made Draft (hidden), catalog
  unreadable (the built page stays; a live test still opens), 375px and desktop, free Test 1 asks the database nothing,
  series-1 (UP AP) regression, upload-page number guard.
- **After a new test goes live self-serve:** run `tools/sync_catalog.py` and rebuild at some point, so the no-JS fallback
  card, the sitemap line and the page's noindex flag catch up. Students do not need it.
- **Same quirk still in series 2 (not changed here):** `assets/mcq-age.js` `catalogFlip` does not ask for `status = 'live'`,
  so the owner, as admin, still sees a Draft literature set as open on its age hub. Students are not affected.

## Postmodern Period Set 1 — free, easy and medium (2026-11-15)

- The owner supplied `postmodern-set-1-easy.json` and `-medium.json` (50 questions each) for the existing "Across the whole age" slot, chose **free, no login**, and said all questions are verified. Facts and near-duplicates were not rechecked. Both files match the site plan and were copied unchanged into `assets/questions/`.
- Strict structure validation passed with no errors or warnings. Set 1 is live in `_data/mcqSpec.json` with easy and medium levels and no `access` key. Postmodern Period moved from `SOON_HUBS` to `LIVE_AGES`; the hub was added to `sitemap.njk`, the syllabus count and UGC NET skill zip were regenerated. Sets 2 to 5 remain Coming soon.
- Eleventy built clean. Guest mobile browser tests passed at both levels: Start has no lock, each level loads a supplied question, and a ten-question run opens its ten-question review. All 39,223 local links and assets resolved.

## Modern Period Set 1 — free, easy and medium (2026-11-15)

- The owner supplied `modern-set-1-easy.json` and `-medium.json` (50 questions each) for the existing "Across the whole age" slot, chose **free, no login**, and said all questions are verified. Facts and near-duplicates were not rechecked. Both files match the site plan and were copied unchanged into `assets/questions/`.
- Strict structure validation passed with no errors or warnings. Set 1 is live in `_data/mcqSpec.json` with easy and medium levels and no `access` key. Modern Period moved from `SOON_HUBS` to `LIVE_AGES`; the hub was added to `sitemap.njk`, the syllabus count and UGC NET skill zip were regenerated. Sets 2 to 5 remain Coming soon.
- The result page's hardcoded "six in all" was replaced with "Browse the sets" because the planned set count differs by age. Eleventy built clean. Guest browser tests passed at both levels: Start has no lock, each level loads a supplied question, and a ten-question run opens its ten-question review. All 39,011 local links and assets resolved.

## Georgian Period Set 1 — free, easy and medium (2026-11-15)

- The owner supplied `georgian-set-1-easy.json` and `-medium.json` (50 questions each) for the existing "Across the whole age" slot, chose **free, no login**, and said all questions are verified. Facts and near-duplicates were not rechecked. Both files match the site plan and were copied unchanged into `assets/questions/`.
- Strict structure validation passed with no errors or warnings. Set 1 is live in `_data/mcqSpec.json` with easy and medium levels and no `access` key. Georgian Period moved from `SOON_HUBS` to `LIVE_AGES`; the hub was added to `sitemap.njk`, the syllabus count and UGC NET skill zip were regenerated. Sets 2 to 4 remain Coming soon.
- Eleventy built clean. The guest browser test passed at both levels: Start has no lock, each level loads its supplied first question, and a ten-question run opens a ten-question review. All 36,630 local links and assets resolved.

## UP Assistant Professor Paper 2 Mock Test 5 — login-only (2026-11-15)

- The owner supplied `up-ap-mock-test-5.json`, selected the login-only Mock Test 5 slot and marked all questions verified. Factual answers were not rechecked. Structure checks passed: 100 distinct ids and stems, four distinct options and a valid answer per question, explanations, real topic tags and valid period tags where supplied. The 24 questions with no period tag were left as supplied. No exact id or stem collided with public question files; the database validation trigger accepted the paper against its existing private papers.
- The upload destination requires `setId = up-ap-p2-mock-test-5`, so only that paper-level identifier was changed. The uploader's destination metadata was added (`examId = state-psc`, `kind = mock-test`, `title = Mock Test 5`); every question object and id remained as supplied. `public.mcq_papers` stores the 100 questions as `access = login`, `status = live`, `level = medium`, `rev = 1`. A full database read-back matched the prepared private JSON exactly. No question content or load SQL is in this public repository; the owner should keep the uploaded copy.
- The live `public.paper_catalog` row has the title, number 5 and 100-question count. `_data/paperCatalog.json` was synced so the static fallback card and sitemap include Test 5. The test and review routes were already pre-built by `statePscMockTests.range` and use the shared CBT and live-catalog check, so no separate Test 5 template is needed.
- Eleventy built clean. A local browser with Supabase mocked showed Test 5's guest lock and login return link, then a signed-in ten-question run with answer, mark, submit, score and review; no page errors. All 38,684 internal links and assets across 530 built pages resolved.

## Paper 2 mock tests list: Important Links band (2026-11-15, on the branch, NOT merged)

- The owner asked for the link section under the list at `/exams/state-psc/up-assistant-professor/paper-2-mock-tests/`. Done with `hub_links: true` in that page's front matter (the shared `_includes/hub-links.njk` band, "Pages that help you prepare alongside these mock tests."). The test and review pages have no band. All 7 links return 200; no sideways scroll at 1280 / 375 px; the paper list (login padlocks, self-serve cards) is unchanged.

## UP Assistant Professor page: Start button on the live card (2026-11-15, on the branch, NOT merged)

- The live resource card on `/exams/state-psc/up-assistant-professor/` (Paper 2 English Literature Mock Tests) now ends in a teal **Start** button instead of the arrow and the "Open" line; the four Coming-soon cards are unchanged. Template `exams/state-psc/up-assistant-professor/index.njk`, style `.state-psc-start` in `assets/state-psc.css`. A newly live resource gets the button by itself (`"live": true`).
- **Important Links band added under the cards (owner, same day):** the band is now the shared include `_includes/hub-links.njk` (used by the PYQ page, the Mock Tests page and this page); `state-psc-layout.njk` renders it when `hub_links: true`. All 7 links return 200 on all three pages; the other State PSC pages have no band.
- Tested on the built `_site` (Playwright, 1280 / 800 / 375 px): no sideways scroll, no page errors, only the live card has the button, and Start opens `/exams/state-psc/up-assistant-professor/paper-2-mock-tests/`.

## State PSC hub: other states as Coming soon (2026-11-15, on the branch, NOT merged)

- The owner asked for cards for other states' exams at the level of UP Assistant Professor, as Coming soon, chosen by web search (J&K named). Added six: **HPSC Haryana, HPPSC Himachal Pradesh, JKPSC Jammu and Kashmir, MPPSC Madhya Pradesh, RPSC Rajasthan, UKPSC Uttarakhand** (`_data/statePscExams.json`, `exams/state-psc/index.njk`, rule 21). The UP card now sits under a "State Assistant Professor Exams" heading with the six boxes below it.
- The search confirmed English Assistant Professor recruitment for these six (mostly news and coaching sites; official sites not opened). **Left out:** JPSC (Jharkhand), BPSC (Bihar), Punjab: English not confirmed. Cards show only the name and state, no counts or dates.
- **Open exam button (owner, same day):** the UP Assistant Professor card now ends in a white "Open exam →" button (the same `pgt-featured--listed` style as the UP PGT card on `/exams/pgt/`), so it reads as something to press. The whole card is still the link.
- Tested on the built `_site` (Playwright, 1280 / 800 / 375 px): 6 cards, none is a link, no sideways scroll, no page errors, the UP card still opens `/exams/state-psc/up-assistant-professor/`.

## Mock-test front door (2026-11-15, on the branch, NOT merged)

- The owner asked for `/quizzes/mock-tests/` to be built like the PYQ front door: every mock test we have linked from it, the possible ones as Coming soon. Built (rule 20): `quizzes/mock-tests/index.njk` (was hand-written HTML with one "coming soon" box) and `_data/mockHub.js`.
- Cards: **UP PGT English** (live, 10 tests, 90 questions each, 5 free + 5 with login, read from the data), **UP Assistant Professor English** (live, login, 100 questions each, no test count because it is self-serve), **UGC NET English** and **TGT English** (Coming soon, no link).
- The card styles were renamed from `.pyq-*` to neutral names (`.exam-cat*`, `.exam-pick`, `.hub-link*`, `.hub-links`) so both pages share them; the PYQ page was checked after the rename (3 cards, 7 links, band intact).
- Tested on the built `_site` (Playwright, 1280 / 800 / 375 px): no sideways scroll, no page errors, both live links return 200, Coming-soon cards are not links. The old meta description ("coming soon") was replaced. The owner then asked for the same Important Links band here: it now sits under the cards, from the shared `_data/hubLinks.json` (renamed from `pyqLinks.json`; both pages read it). All 7 links return 200 on both pages.

## PYQ front door (2026-11-15, merged in PR #110; text sections removed afterwards, on the branch, NOT merged)

- **Important Links (owner, same day, on the branch, NOT merged):** seven same-site links under the cards, from `_data/hubLinks.json` (NET hub, About UGC-NET, NET syllabus, English Literature MCQs, Quick Quizzes, PGT hub, State PSC hub). Tested at 1280 / 800 / 375 px; every link returns 200. No external links were added (none verified).
- **Partition (owner, same day, on the branch, NOT merged):** the Important Links sit in a tinted band with a thin gold tab on its top edge, so the exam cards read as the main part and the links as a section below. CSS only (`.hub-links`).
- **Follow-up (owner, same day):** the three text sections under the cards (why past papers matter, the method, where to find papers) were removed; the page is now head + exam cards only (rule 19).

- The owner asked for `/quizzes/pyq/` to be the page that links every PYQ we upload: students click an exam and land on that exam's PYQ page. UGC NET is live; PGT and TGT are Coming soon.
- Built (rule 19): `quizzes/pyq/index.njk` (was hand-written HTML), `_data/pyqHub.js` (the cards), `.exam-cat*` in `assets/site.css`. The NET card reads its count and years from `_data/netPyqPapers.js` (today 4 papers, 2012). Coming-soon cards have no link. The old "worked explanations are being added" paragraph was replaced with a plain "new papers appear in the cards above" line.
- Tested on the built `_site` (Playwright, 1280 / 800 / 375 px): no sideways scroll, no page errors, no failed requests, the NET card opens `/exams/net/english-pyqs/`, the two Coming-soon cards are not links. All internal links on the page resolve.
- Owner to confirm: the TGT card's exact name (written "UPSC TGT"; the card says "TGT English").

## Edwardian Period Set 1 — free, easy and medium (2026-11-15)

- The owner supplied `edwardian-set-1-easy.json` and `-medium.json` (50 questions each) for the existing "Across the whole age" slot, chose **free, no login**, and said all questions are verified. Facts and near-duplicates were not rechecked. Both files match the site plan and were copied unchanged into `assets/questions/`.
- Strict structure validation passed with no errors. It gave four advisory warnings about possible clues in question wording; the supplied questions were left unchanged. Set 1 is live in `_data/mcqSpec.json` with easy and medium levels and no `access` key. Edwardian Period moved from `SOON_HUBS` to `LIVE_AGES`; the hub was added to `sitemap.njk`, the syllabus count and UGC NET skill zip were regenerated. Sets 2 to 4 remain Coming soon.
- Eleventy built clean. The guest browser test passed at both levels: Start has no lock, each level loads its supplied first question, and a ten-question run opens a ten-question review. All 36,428 local links and assets resolved.

## Victorian Period Set 1 — free, easy and medium (2026-11-15)

- The owner supplied `victorian-age-set-1-easy.json` and `-medium.json` (50 questions each) for the existing "Across the whole age" slot, chose **free, no login**, and said all questions are verified. Facts and near-duplicates were not rechecked. Both files match the site plan and were copied unchanged into `assets/questions/`.
- Strict structure validation passed with no errors or warnings. Set 1 is live in `_data/mcqSpec.json` with easy and medium levels and no `access` key. Victorian Period moved from `SOON_HUBS` to `LIVE_AGES`; the hub was added to `sitemap.njk`, the syllabus count and UGC NET skill zip were regenerated. Sets 2 to 5 remain Coming soon.
- Eleventy built clean. The guest browser test passed at both levels: Start has no lock, each level loads its supplied first question, and a ten-question run opens a ten-question review. All 36,228 local links and assets resolved.

## Romantic Period Set 1 — free, easy and medium (2026-11-14)

- The owner supplied `romantic-age-set-1-easy.json` and `-medium.json` (50 questions each) for the existing "Across the whole age" slot, chose **free, no login**, and said all questions are verified. Facts and near-duplicates were not rechecked. Both files match the site plan and were copied unchanged into `assets/questions/`.
- Strict structure validation passed with no errors or warnings. Set 1 is live in `_data/mcqSpec.json` with easy and medium levels and no `access` key. Romantic Period moved from `SOON_HUBS` to `LIVE_AGES`; the hub was added to `sitemap.njk`, the syllabus count and UGC NET skill zip were regenerated. Sets 2 to 5 remain Coming soon.
- Eleventy built clean. The guest browser test passed at both levels: Start has no lock, each level loads its supplied first question, and a ten-question run opens a ten-question review. All 36,028 local links and assets resolved.

## Age of Sensibility Set 1 — free, easy and medium (2026-11-14)

- The owner supplied `age-of-sensibility-set-1-easy.json` and `-medium.json` (50 questions each) for the existing "Across the whole age" slot, chose **free, no login**, and said all questions are verified. Facts and near-duplicates were not rechecked. Both files match the site plan and were copied unchanged into `assets/questions/`.
- Strict structure validation passed with no errors. It gave one advisory tag suggestion (easy Q38); the supplied tag was left unchanged. Set 1 is live in `_data/mcqSpec.json` with easy and medium levels and no `access` key. Age of Sensibility moved from `SOON_HUBS` to `LIVE_AGES`; the hub was added to `sitemap.njk`, the syllabus count and UGC NET skill zip were regenerated. Sets 2 to 4 remain Coming soon.
- Eleventy built clean. The guest browser test passed at both levels: Start has no lock, each level loads its supplied first question, and a ten-question run opens a ten-question review. All 35,828 local links and assets resolved.

## Augustan Age Set 1 — free, easy and medium (2026-11-14)

- The owner supplied `augustan-age-set-1-easy.json` and `-medium.json` (50 questions each) for the existing "Across the whole age" slot, chose **free, no login**, and said all questions are verified. Facts and near-duplicates were not rechecked. Both files match the site plan and were copied unchanged into `assets/questions/`.
- Strict structure validation passed with no errors or warnings. Set 1 is live in `_data/mcqSpec.json` with easy and medium levels and no `access` key. Augustan Age moved from `SOON_HUBS` to `LIVE_AGES`; the hub was added to `sitemap.njk`, the syllabus count and UGC NET skill zip were regenerated. Sets 2 to 4 remain Coming soon.
- Eleventy built clean. The guest browser test passed at both levels: Start has no lock, each level loads its supplied first question, and a ten-question run opens a ten-question review. All 35,628 local links and assets resolved.

## Restoration Set 1 — free, easy and medium (2026-11-14)

- The owner supplied `restoration-set-1-easy.json` and `-medium.json` (50 questions each) for the existing "Across the whole age" slot, chose **free, no login**, and said all questions are verified. Facts and near-duplicates were not rechecked. Both files match the site plan and were copied unchanged into `assets/questions/`.
- Strict structure validation passed with no errors. It gave two advisory tag suggestions (easy Q33 and Q42); the supplied tags were left unchanged. Set 1 is live in `_data/mcqSpec.json` with easy and medium levels and no `access` key. Restoration moved from `SOON_HUBS` to `LIVE_AGES`; the hub was added to `sitemap.njk`, the syllabus count and UGC NET skill zip were regenerated. Sets 2 to 4 remain Coming soon.
- Eleventy built clean. The guest browser test passed at both levels: Start has no lock, each level loads its supplied first question, and a ten-question run opens a ten-question review. All 35,428 local links and assets resolved.

## Neoclassical Set 1 — free, easy and medium (2026-11-14)

- The owner first named the Restoration hub by mistake, then confirmed these two 50-question files belong on the Neoclassical page. Each supplied file identifies `age: neoclassical` and covers the Restoration, Augustan Age and Age of Sensibility. The owner said the questions are already verified, so their facts and near-duplicates were not rechecked.
- The files were adapted to the site's planned `neoclassical-set-1` slot: set ID, question ID prefix, set title and notes labels/link match the registry. Every question's wording, options, right answer, explanation and tags are unchanged. The `src` value was prefixed with `user-supplied:` to meet the site's required format; the original label was retained. Strict validation passed with no errors. It gave 18 advisory warnings, including 12 topic categories, tag suggestions, and all 50 medium questions having `qtype: direct`; these fields were left as supplied.
- Set 1 is live in `_data/mcqSpec.json` with easy and medium levels and no `access` key. Neoclassical moved from `SOON_HUBS` to `LIVE_AGES`; its hub was added to `sitemap.njk`, the syllabus count and UGC NET skill zip were regenerated. Sets 2 to 5 remain Coming soon.
- Eleventy built clean. The guest browser test passed at both levels: Start has no lock, each level loads its supplied first question, and a ten-question run opens a ten-question review. All 35,228 local links and assets resolved.

## UGC NET PYQs — UGC NET English PYQs hub (2026-11-14, on the branch, NOT merged)

**What the owner asked:** the UGC NET English Paper II December 2012 paper (50 questions, already verified) goes live behind
the **UGC NET English PYQs** button on `/exams/net/`, free and with no login, as a CBT test with the same engine as the
British MCQs. The button on the page is a hub that shows each PYQ by its full name (year, month); later PYQs will be added the
same way. Any question with two right ids becomes one.

**What was built (rule 18).** `/exams/net/english-pyqs/` (year groups, newest first, one card per paper), one test page and one
review page per paper, all made from `_data/netPyqs.json` (registry) + `_data/netPyqPapers.js` / `netPyqYears.js` (read the
question file, stop the build on a bad file). `_includes/net-pyq-cbt.njk`, `.net-pyq-*` in `assets/net.css`, sitemap lines from
the registry, `english-pyqs` marked `available: true` in `_data/netResources.json`. `assets/cbt.js`: a `data-exam-pyq` flag
(names only: "Previous-year paper", the paper's `setName`, "Paper complete", NET next-step links); everything else is the
British-MCQ engine. `tools/pyq/prepare_pyq.py` turns a tagged PYQ file into the site file and refuses to continue until every
question whose key is not "single" has a decision (`tools/pyq/decisions/<setId>.json`).

**The four questions that had more than one right id** (the file's `answerKey` said so; the engine scores one option):
Q10 (official c and d) counts **(c) Gyanpeeth**; Q45 (official a or c) counts **(c) Lucien Goldmann**; Q15 (official: marks to all)
counts **option "1", "a tragicomedy in two acts"**; Q32 (official: marks to all) counts **the first option, Swift's Battle of the
Books**. Each explanation says what the test counts. Checked by web search on 2026-11-14 (secondary sources: Britannica for
Ghosh's Jnanpith, booksellers and The Conversation for the Godot subtitle, Wikipedia / Gutenberg for the Battle of the Books, a
mix of academic pages for Goldmann's homology). The owner can flip any pick by editing the decisions file and re-running the tool.
Q10 is the closest call: both (c) and (d) are accepted by the official key.

**Tested.** `npx @11ty/eleventy` builds clean (497 files, check-topics OK, no clash of ids). Playwright on the built `_site`
(Supabase blocked, as a guest): 66 checks pass at 1280px and 375px — NET hub button is live, hub card shows the full name and
50 questions, start screen (no levels, "no sign-in needed", chooser up to 50), full 50-question run, result ("Paper complete",
paper name, no mock-test or UP PGT wording), review shows the four counted-answer explanations, review with no attempt, no
sideways scroll, no page errors, canonical and robots. The paper and key links in the file could not be opened from the
session (the answer-key host is blocked by the network policy), so the page does not show them.

**Not done / for later.** `/quizzes/pyq/` (the older general PYQ page) is unchanged and still says papers are "being added";
it could link to the new hub if the owner wants. Paper 1 PYQs are still "Coming soon". PYQs are not self-serve (rule 17): a new
paper needs a registry line and a build.

## Self-serve publish — English Literature login MCQ sets (2026-11-14, SHIPPED — merged to main, PR #76)

**Series 2 of the self-serve work.** The owner chose (2026-11-14) the **"flip planned sets live"** approach over
adding a `paper_catalog` metadata column: because every age already lists its sets in `mcqSpec.json` with full
rich cards (title, summary, topic tags) — including "Coming soon" slots — the richest possible card already
exists at build time. So a planned login set goes live the moment the owner uploads its questions and marks it
Live, with **no rebuild, no database change, and no upload-page change**. Draft hides it again.

**How it works.** A set row is "catalog-managed" when it is a login set (`access: "login"`) or a not-yet-live
planned slot. Such rows carry `data-catalog-set`; their real live/draft state comes from the live
`paper_catalog` (kind `mcq-set`), read in the browser with the publishable key (RLS gives a guest only live
rows). Free sets carry nothing and are untouched.
- **New `_data/mcqPendingSets.js`** lists every planned slot that is not yet live in the registry;
  **`set-pending-test.njk` / `set-pending-review.njk`** pre-build its `/set-N/` + `/set-N/review/` routes as
  login-gated, `data-catalog-check` pages with **no** `data-src` (no question file in the repo, rule 15). A free
  set that later fills a slot becomes a live registry set (built by `mcqLiveSets`) and drops out of
  `mcqPendingSets`, so the two never build the same route (verified: anglo-norman set-2 live-login + set-3
  pending both build cleanly).
- **`data-catalog-check`** added to the live-login `set-test.njk` / `set-review.njk` pages too, so drafting a
  live login set shows "This set is not open yet". Free set pages are unchanged (no `st.access`).
- **`assets/cbt.js`**: `notOpenYet` / `applyCatalogMeta` are now set-aware ("set" vs "mock test"). The
  `data-catalog-check` gate from series 1 is reused unchanged.
- **`assets/mcq-age.js`**: `catalogFlip()` reads the catalog once per hub and flips each `data-catalog-set` row
  — a Coming-soon slot whose set is live → `flipOn` (creates Start + padlock); a live login set gone Draft →
  `flipOff` (back to "Coming soon"). Fail-safe: any read failure leaves the build-time state untouched.

**Tested (Playwright on built `_site`, Supabase mocked):** 28 checks pass — guest hub: pending set-3 flips to a
padlock, or stays "Coming soon" when not live; student hub: Start; **draft proof**: a live login set-4 reverts
to "Coming soon" while set-5 stays; free set-1 never touched; the pending set **page**: guest+live → login wall,
guest+not-live → "This set is not open yet" (no login wall), student+live → opens; a drafted live-login page →
"not open yet"; free set page unaffected; 375px no sideways scroll; Supabase-off keeps the build-time state. The
series-1 suite (27) and the regression suite (5) are still green. Build clean (495 files), no broken internal
links, no route collisions.

**Known gap:** the dashboard age pool (rule 10) counts a login set only once it is `live` in the registry
(`tools/build-syllabus.js`), so a set published self-serve to a Coming-soon slot is playable but not in the pool
denominator until the registry is edited + rebuilt. Documented in rule 3 and the plan doc; not a blocker.

**Status:** merged to main (PR #76), live on akexplained.com. Future series (UP PGT, UGC NET) are planned for a
later session — the owner asked (2026-11-14) to record the plan and build them later; see
`docs/self-serve-publish-plan.md` → "Roadmap". Scratch Playwright tests live only in the session scratchpad.

## Self-serve publish — UP AP Paper 2 mock tests (2026-11-14, SHIPPED — merged to main, PR #75)

**What the owner asked:** after uploading a login paper and marking it **Live** on `/admin/papers/`, it should
appear on its page **with no rebuild and no Claude**, and this must work for **every series**. Built **one
series at a time**, starting with the UP Assistant Professor Paper 2 mock tests (already catalog-backed). Design:
`docs/self-serve-publish-plan.md`; rulebook: new **rule 17** in `CLAUDE.md` (and rules 3, 15, 16 updated).

**How it works now (this series).** The site is static with no service key / Edge Function, so the paper list
is rendered **in the browser from the live `public.paper_catalog`** (public read is `status = 'live'` only —
drafts stay hidden; confirmed in the DB: `anon` has SELECT, policy `paper_catalog_public_read` is
`status = 'live'`). The one approved exception to rule 3's "hub pages stay static".
- **New `assets/paper-list.js`** — reads the live catalog for a filter (`data-exam-id`, `data-kind`,
  `data-prefix`, `data-base`, `data-route`, `data-label`, `data-empty` on the hub's card grid) and draws the
  cards, reusing the guest-lock / Start swap (`data-guest-only` / `data-auth-only` + `refreshHeader`). Waits for
  `window.akAuth`, reads with the publishable key, and on any failure leaves the **static fallback cards**
  (the build-time live list) so the page is never blank.
- **`_data/statePscMockTests.js`** — added a `range` (1..`RANGE_MAX`=30). `test.njk` / `review.njk` now
  paginate over that fixed range, so `test-1..30` + `test-1..30/review` are pre-built (a static host 404s on an
  unbuilt path). `tests` (live only) still feeds the sitemap and the static fallback cards.
- **`_includes/state-psc-cbt.njk`** — the `[data-cbt]` div carries `data-catalog-check="<set_id>"`.
- **`assets/cbt.js`** — a `boot()` gate: if `data-catalog-check` is present, read the catalog first —
  live row → `load()` as before (login-gated); checked-and-not-live → `notOpenYet()` ("This test is not open
  yet", **no login wall**); read failed → **fail-open** to `load()` (a live test is never blocked by a network
  blip). `applyCatalogMeta` updates the banner count honestly. Pages **without** the attribute are untouched.
- **`index.njk`** — generic intro line ("take a mock test"), `data-paper-list` on the grid, loads
  `paper-list.js`. The sitemap (`statePscMockTests.tests`) is unchanged: only live tests.

**Tested.** `npx @11ty/eleventy` builds clean (355 files); all 30 `test-*` routes generated; sitemap lists only
the 4 live tests; a scratch internal-link scan found no real broken link (the only hits are `{level}` / `NAME`
template placeholders in pre-existing `data-src` attributes). **Playwright on the built `_site`, Supabase mocked
(auth storage key `sb-almlqoxcyzwieuwrgwry-auth-token`): 27 checks pass** — guest hub (5 live → 5 padlocks, 0
Start), student hub (5 Start, 0 padlock), **the proof** (catalog live=[1-4] → 4 cards, Test 5 card gone; live=
[1-6] → 6 cards incl. "Mock Test 06" — all with no rebuild), guest opens a live test-5 → login wall (not "not
open yet"), student opens live test-5 → test opens, guest **and** student open not-live test-9 → "not open yet"
with **no** login wall, not-live `test-20/review` → "not open yet", 375px no horizontal scroll, Supabase-off →
static fallback (4 cards) remains. **5 regression checks**: a free MCQ set and a UP PGT login mock test (both
**without** `data-catalog-check`) behave exactly as before. No console errors anywhere.

**Status:** **Merged to main via PR #75 (2026-11-14), live on akexplained.com.** The owner checks the live
links (a cloud session cannot open the site). The scratch Playwright tests live in the session scratchpad only
(they vanish with the session), as the repo keeps no committed browser tests.


## Mistake-proof upload + Mock Test 4 (2026-11-13, branch `claude/upload-paper-tool`)

- **Mock Test 4 (UP AP Paper 2) is live on main** (PR #70). The owner uploaded it, but it did not appear on the
  page: its file's `setId` was `up-ap-mock-test-4` (missing the `p2` that Tests 1–3 use), so
  `_data/statePscMockTests.js` could not match it, and the page is static (built from `_data/paperCatalog.json`,
  so a DB upload alone never shows). Fix: renamed the rows in Supabase to `up-ap-p2-mock-test-4` (delete-then-insert
  via the connector, because the validation trigger refuses a direct `set_id` change — it would see the old row as
  another paper with the same question ids), regenerated `_data/paperCatalog.json`, rebuilt. Four cards now (01–04).
- **The upload page no longer trusts the file's id** (to stop that happening again). The **Category** dropdown was
  replaced by a **Where does it go?** step (`_data/paperDestinations.js`, replacing `paperCategories.js`): the owner
  picks the series (UP AP Paper 2 Mock Test / UP PGT Mock Test / English Literature MCQ set), a number, and an age
  (for the MCQ set). `assets/upload-paper.js` builds the `set_id` from that and overwrites the file's `setId`,
  `setNumber`, `examId`, `kind` and `title`; question ids inside are left as supplied. A live preview shows the id
  ("It will be saved as up-ap-p2-mock-test-5") and the title auto-fills. The id-exists + rev guard now runs against
  the built id. **39 browser checks pass** (Playwright, Supabase mocked), the key one being that a file whose id is
  `up-ap-mock-test-99` is saved as `up-ap-p2-mock-test-5` when the owner picks UP AP + number 5.
- **Still pending (owner asked, 2026-11-13):** a self-serve "publish" so the owner does not need Claude for the last
  step. Today a new UP AP mock test still needs `tools/sync_catalog.py` + rebuild + merge (static site). The clean
  fix is to make the mock-test hub + test pages read the live catalog at runtime (changes rule 3's "hub pages stay
  static"); proposed to the owner, not yet built. Picking more than one category at once: skipped by the owner for now.

## Caroline Set 1 — free, easy and medium (2026-11-13)

- The owner supplied `caroline-set-1-easy.json` and `-medium.json` (50 questions each) for the existing "Across the whole age" slot, chose **free, no login**, and said the questions are already verified. Facts and near-duplicates were not rechecked. Strict structure validation passed with no errors or warnings: 50 unique questions per level, four options per question, valid answers and taxonomy tags.
- Both files were copied unchanged into `assets/questions/`. Set 1 is live in `_data/mcqSpec.json` with easy and medium levels and no `access` key. Caroline moved from `SOON_HUBS` to `LIVE_AGES` in `assets/mcq.js`; the hub was added to `sitemap.njk`, the syllabus count was regenerated, and the UGC NET skill zip was rebuilt. Sets 2 and 3 remain Coming soon.
- Eleventy built clean. Local guest browser checks passed: Set 1 has a Start link with no lock, easy and medium load their supplied first question, a ten-question run starts and opens a ten-question review at each level, and no page errors were seen. All 21,435 local links and assets resolved.

## Jacobean Set 1 — free, easy and medium (2026-11-13)

- The owner supplied `jacobean-set-1-easy.json` and `-medium.json` (50 questions each), named the existing "Across the whole age" slot, chose **free, no login**, and said the questions are already verified. Facts and near-duplicates were not rechecked. Strict structure validation passed with no errors or warnings: 50 unique questions per level, four options per question, valid answers and taxonomy tags.
- Both files were copied unchanged into `assets/questions/`. Set 1 is live in `_data/mcqSpec.json` with easy and medium levels and no `access` key. Jacobean moved from `SOON_HUBS` to `LIVE_AGES` in `assets/mcq.js`; the hub was added to `sitemap.njk`, the syllabus count was regenerated, and the UGC NET skill zip was rebuilt. Sets 2 to 4 remain Coming soon.
- Eleventy built clean. Local guest browser checks passed: Set 1 has a Start link, easy and medium load their supplied first question, a ten-question run starts and opens a ten-question review at each level, and no page errors were seen. All internal links and assets on the MCQ index, hub, set, review, build and custom pages resolved.

## Result PDF question summary (2026-11-13, PR #73)

The print rules in `assets/site.css` no longer hide the CBT result page's question-wise grid. Printed
numbers use visible correct, incorrect and unanswered colours. `npx eleventy` passes. A browser PDF check
is pending because headless Chromium stalled in this environment and the cloud browser blocked local files.
Release: PR #73.

## Admin area — notices, papers, students, reviews (2026-11-13, branch `claude/upload-paper-tool`)

The owner asked (2026-11-13) to grow the upload page into a small admin area, and chose to leave paid sets +
promo codes and big-PDF/R2 for next time (they are in the plan, rule 13/15). Built and tested; **not merged yet**.

**Live in the database** (migration `supabase/migrations/20261113120000_admin_dashboard.sql`, applied through the
connector; no new security-advisor finding — still the same two older warnings):
- `public.notifications` (dashboard-bell messages: `audience 'all'` broadcast or `'user'` one student; title,
  body, same-site `link`, `created_by`) and `public.notification_reads` (one row per student+notice opened, so the
  bell count clears on every device). RLS: a student reads a broadcast or their own + their own reads; an admin
  (a `paper_admins` row) reads all, inserts and deletes a notice; nobody updates one. No delete grant for students.
- Admin **read** policies added to `profiles`, `attempts`, `quiz_runs`, `reviews`; admin **update + delete** on
  `reviews` (students unchanged). No `auth.users` access and no `SECURITY DEFINER` function, so no email is exposed.
- Tested on a throwaway Postgres (roles anon/authenticated, `request.jwt.claims`): admin sends broadcast + personal
  (constraints reject a broadcast with a user_id, a user message with none, and off-site/`//` links); a student sees
  only broadcasts + their own, can't send/delete, marks read → unread 0; another student sees only the broadcast and
  can't read the first student's reads; admin reads all profiles/attempts/runs while a student sees only their own;
  admin hides a review (guest then sees it gone) and deletes it, a student can do neither. Migration idempotent.
  On the live project (rolled back): the owner admin inserts a notice and reads all 20 profiles; a real student sees
  the one broadcast and their own insert is refused. Nothing left behind (0 notifications, 0 reads).

**The admin area** `/admin/` (home) with `/admin/upload-paper/`, `/admin/papers/`, `/admin/notify/`,
`/admin/students/`, `/admin/reviews/` — all noindex, in no menu, in no sitemap, `/admin/` Disallowed in
`robots.txt`. `assets/admin.js` runs the gate (a `paper_admins` row) + the tools nav + every section except
upload (which keeps `assets/upload-paper.js`; admin.js there only adds the nav). A guest or ordinary student sees
only "You are not allowed to use this page." Papers: flip Live/Draft (updates `mcq_papers.status`). Notify: send a
notice to one student or everyone, delete a sent one. Students: name, joined, answers, accuracy, quizzes, last
active — **no email**. Reviews: read all, hide/show, delete (owner's rule 6: only for rude language).

**The dashboard bell** (`assets/dashboard.js` `wireBell`, `dashboard/index.html`): stays disabled with no dot while
the student has no notice; wakes up when there is one; a dot shows the unread count; opening the panel writes
`notification_reads` and clears the dot. Never a dot "for looks" (rule 10).

**Browser tests** (Playwright, Supabase mocked): **51 admin + bell checks** pass (gate for guest/student/admin;
papers list + toggle; notify broadcast + personal + off-site-link refusal + delete; students list with no email;
reviews hide + delete; bell disabled with none, enabled with a count, panel lists, opening marks exactly the unread
one read and clears the dot; no sideways scroll at 375px). The upload-paper suite still passes 68/68 (admin.js on
that page only adds the nav). `/privacy/` now lists dashboard notices.

**Pending:** add the owner (done — `paper_admins` has their row) is already in place, so the admin area works for
the owner as soon as the branch is merged. Merge to `main` is the owner's call (rule 5). Paid layer + R2 are next.

## Upload a paper — the owner-only tool (2026-11-12, branch `claude/upload-paper-tool`)

**Why:** a login paper used to be loaded by pasting a load SQL through the connector. Mock Test 3 was about
90 KB of SQL, read and pasted twice, and one wrong `set_id` in a WHERE clause cost a redo. The owner asked for
a page instead: no Edge Function, no service key, the browser writes with the publishable key and the owner's
own login, and the **database** decides who may write and whether the paper is sound.

**Live in the database already** (migration `supabase/migrations/20261112130000_paper_upload_admin.sql`, applied
2026-11-12 through the connector; the two function bodies on the live project are byte-identical (md5) to the
ones the repo file creates):
- `public.paper_admins (user_id → auth.users on delete cascade, added_at)`. RLS on; the only policy lets a user
  read **their own** row, which is how the page answers "am I allowed?". No insert / update / delete policy and
  no such grant: a row is added by SQL only. **The table is still EMPTY** — see "What is pending".
- `mcq_papers.status` — `draft` or `live`. Added with default `live`, so all 15 papers that were already loaded
  stayed live; the default is now `draft`, so a new upload is hidden until it is made live.
- Policies on `mcq_papers`: `mcq_papers_login_read` is now `access = 'login' AND status = 'live'` (students);
  `mcq_papers_admin_read` (all rows), `mcq_papers_admin_insert` and `mcq_papers_admin_update` (both demand an
  admin **and** `access = 'login'`). Grants: `authenticated` has SELECT, INSERT, UPDATE; `anon` has nothing.
  **No DELETE grant and no DELETE policy anywhere** in this work.
- Trigger `mcq_papers_check_body` (BEFORE INSERT OR UPDATE, SECURITY **INVOKER**, `search_path = ''`, EXECUTE
  revoked): refuses a paper unless every question has a non-empty id unique in this paper and across every other
  paper, a stem that is not already in another paper, exactly four different non-empty string options, a
  `correct_option_id` that is a whole number 0–3, an explanation, a `topicId` that exists in `topics` and (when
  given) a `periodId` whose node is `kind = period`; and unless the body names the same set, level and rev as the
  row, the access is `login`, the exam (if given) is a real `exams` row, the kind is `mock-test` or `mcq-set`, and
  the rev does not go backwards. A change to nothing but `status` does **not** re-read the body, so an old paper is
  never re-judged by a newer rule.
- `public.paper_catalog (set_id, title, exam_id → exams, kind, number, question_count, status, updated_at)` —
  **metadata only, no questions.** Kept in step by the AFTER trigger `mcq_papers_sync_catalog` (also INVOKER).
  Everyone may read the `status = 'live'` rows (those titles are already on the hub pages); an admin reads and
  writes all. `question_count` adds the levels together; `status` is `live` only when every level is live.
  `exam_id` falls back to what the catalog already holds, because the papers loaded before this tool carry no
  `examId` in their body.
- Backfill: 12 catalog rows for the 15 existing papers. Titles, numbers and counts were **read from the papers
  themselves** (`body -> setName` / `setNumber`), so nothing was invented; only the exam was named by hand, from
  the page each paper sits on (`up-ap-p2-*` → `state-psc`, `up-pgt-*` → `pgt`, the four literature sets → none).

**Tested before it was applied** (throwaway Postgres 16 under `/var/tmp`, roles `anon` / `authenticated`,
`request.jwt.claims`, the real `mcq_papers` migration first): the migration runs twice with no error; a guest
reads nothing and cannot write; a student reads live login papers only, cannot see a draft, cannot insert or
update (RLS), cannot delete (no grant); an admin inserts and updates and flips the status, and still cannot
delete, cannot write `access = 'paid'`, and cannot add anyone to `paper_admins`; the catalog row follows every
write; and the trigger rejected all 17 broken papers tried, each with its own plain-English message. On the live
project afterwards: all 15 papers are live, a signed-in student still reads all 15 (UP AP Tests 1–3 included) and
no draft, a logged-out visitor is refused outright, a dry run (rewrite every body, then roll back) proved all 15
existing papers pass the new checks unchanged, and the security advisors show the **same two** older warnings and
nothing new.

**The page** `/admin/upload-paper/` (`admin/upload-paper/index.njk` + `assets/upload-paper.js`): noindex, in no
menu and in no sitemap. A guest or an ordinary student sees only "You are not allowed to use this page." The
owner gets a file picker (one file per level, up to three), Title, Category and Status (**Draft** by default).
It reads the file and reports in simple English: count, level, rev, the tags checked against the live `topics`
table, whether the set is already there and at what rev, which levels are not being replaced, and a warning
before a live set is turned into a draft. A broken file cannot be uploaded at all. After the upload it reads the
rows back and shows a short code per level, computed over ids, questions, options, answers, reasons and tags, from
the file and from the database — matching codes prove the database holds exactly the file. The Category list comes
from `_data/paperCategories.js`, which **stops the build** if a listed exam's hub page is missing (today: UGC NET,
UP PGT, UP Assistant Professor, and "English Literature MCQ set (no exam)" for a login MCQ set under
`/quizzes/mcq/<age>/`, added 2026-11-13 — it writes no `examId`; TGT is not offered because it has no page).
**Browser test: 61 checks, all passing** (Playwright, Supabase mocked, guest / student / owner; broken file, file
that is not JSON, same rev, higher rev, unknown tag, two levels at once, a database refusal shown as it is, and no
sideways scroll at 375px).

**Pages built from the catalog.** `tools/sync_catalog.py` turns the live catalog rows into
`_data/paperCatalog.json` (it refuses a file carrying question text). `_data/statePscMockTests.js` turns those
into the UP Assistant Professor mock tests, and the hub cards, the `test.njk` and `review.njk` routes and the
`sitemap.njk` lines now all come from it — the six hand-written `test-N.njk` / `review-N.njk` files are gone, and
`sitemap.xml` became `sitemap.njk` (`.pages.yml` updated, Pages CMS still edits it as "Sitemap"). **Proof: the
built `_site` is byte-identical before and after the change, sitemap included.** Adding one catalog row for a
Mock Test 4 then produced its test page, its review page (noindex, right canonical), the hub card, the sitemap
line and the new meta description, with no page edited; that row was removed again. UP PGT and UGC NET were left
on their own data files for now, as the owner's brief allows.

**/privacy/ and /terms/ need no change**: `paper_admins` holds one user id (the owner's), and `paper_catalog`
holds titles that the hub pages already show. Nothing new is collected about a student.

**The allow list** `paper_admins` has **one row**: the owner's own account, added 2026-11-12 after the owner
named it (one INSERT by SQL, selected by email from `auth.users`; no email and no id is in the repo, rule 2).
Checked as that account: it sees its own allow-list row, reads all 15 papers, and a test upload was accepted
and then rolled back, so nothing was kept (`select count(*)` after: 15 papers, all live, no probe row).

**What is pending**
1. Merge to `main` — the owner said on 2026-11-12 to **keep it on the branch for now**, so the page is NOT on
   akexplained.com yet. The database half is live either way. Merge when the owner asks (rule 5).
2. First real use: do the owner's next paper together, on the page.
3. Later, if wanted: UP PGT and UGC NET pages from the same catalog, and a "make it live / make it draft"
   switch on the page (today a re-upload at a higher rev sets the status).

## UP Assistant Professor, Paper 2 Mock Test 3 — login CBT paper (2026-11-12)

- The owner supplied `up-ap-mock-test-3.json` (100 questions, marked verified) for `/exams/state-psc/up-assistant-professor/paper-2-mock-tests/`, to be playable only after login, and asked for it to be finished and merged to `main` in the same message. The questions are stored in `public.mcq_papers` as `set_id = up-ap-p2-mock-test-3`, `level = medium` (internal storage slot), `access = login`, `rev = 1`, `setNumber = 3`, visible level name "Full paper", `ageName` "UP Assistant Professor English", `setName` "Mock Test 3" (the same house values as Tests 1 and 2). **No question file or question-bearing SQL is in this public repository** (rule 15); the owner should keep the uploaded copy, because the table is the only live copy.
- **What was changed from the supplied file (and nothing else):** the file's `setId` `up-ap-mock-test-3` became `up-ap-p2-mock-test-3` (the slot the page reads and the table's `body_shape` check requires); the paper-level keys `examCode`, `examName`, `levelNote`, `topics` and the empty `passages` were not stored (Tests 1 and 2 have none of them); and the per-question `topic` key (`british-lit`, `theory`, ...) was not stored, because with it the result screen would switch on the topic-wise table and "strengths" links, which point at `/notes/#` for papers without a notes link, and Tests 1 and 2 do not show them. Every other question field is kept exactly: `id`, `question`, `options`, `correct_option_id`, `explanation`, `topicId`, `periodId`, `qtype`, `src`, `difficulty`. The supplied ids (`up-ap-mock-test-3-e-01` ... `-h-20`) were kept, as for Test 2.
- **Checks before loading:** 100 distinct ids and stems, four distinct options each, answer in range (23/23/24/30 on A/B/C/D), explanation on every question; every `topicId` is in the master reference and in the live `topics` table (123 distinct tags, none missing); every `periodId` present is a `period` node. 24 questions (theory and linguistics) carry no `periodId` in the supplied file, so none was invented (Tests 1 and 2 are the same). **No id and no exact stem collides** with the 14 live papers or with the 3,250 questions in the 61 public question files. Facts were not rechecked (owner: verified).
- **Load and read-back:** the row was loaded through the Supabase connector in four idempotent parts (each later part runs only if the array has the exact length expected), then read back: `access = login`, `rev = 1`, 100 questions, 100 distinct ids, body keys `ageName, level, levelName, questions, rev, setId, setName, setNumber`, and a fingerprint (md5 over id, question, options, answer, explanation, topicId, periodId, qtype, src and difficulty of every question, in order) of `fc32d891805f85c445e45d6aa5276753`, equal to the value computed from the supplied file. RLS is unchanged: only `authenticated` can read `access = 'login'` rows, `anon` has no grant. Security advisors show the same two warnings as before (`public.leaderboard()` executable by signed-in users; leaked-password protection off) and none from this change; a data load changes no schema.
- **Pages:** `test-3.njk` and `review-3.njk` (same shell as Tests 1 and 2, `_includes/state-psc-cbt.njk` with `mockNumber: 3`), a third card on the Mock Tests hub with the padlock for guests and Start for signed-in students, hub wording "Mock Tests 1, 2 and 3", and the `test-3/` entry in `sitemap.xml` (the review route is `noindex`). The built pages carry no question text. `CLAUDE.md` rule 3 now says Tests 1 to 3.
- **Browser test (Playwright on the built `_site`, Supabase mocked; the mocked student session was served the exact stored body):** a guest sees the padlock on all three cards, the Test 3 page shows only "Log in to take this test", no question text and no request for the questions; a signed-in student sees Start on all three, Test 3 opens with 100 questions, 67 minutes and "Full paper"; answering all 100 right scored 100/100, a mixed run scored 80/100 (80 right, 10 wrong, 10 skipped) at 375px; all 14 multi-line questions keep their line breaks; the review page shows all 100 questions with all 100 explanations and the "Incorrect" filter; no horizontal scroll at 375px; no console errors; 0 broken internal links on the hub, test and review pages.
- **Things that stood out while the file was read (left exactly as supplied, as the owner marked it verified):** (1) all 100 explanations open with "Per the Unit … notes" and 10 stems mention "the study notes" (for example "often described in the study notes" in `e-01`, and list headings such as "Identity and Background in the Study Notes" in `h-03`), so logged-in students will see the owner's own UP AP notes named (no third-party book is named); (2) `m-43` says the poem is "listed under P. K. Page in the UP AP syllabus, from Margaret Atwood's 'The Journals of Susanna Moodie'", naming two poets for one poem; (3) a few tags are loose: `m-42` (a New Zealand poem) is tagged `australian-literature`, `h-20` (a mixed Unit X statement question) is tagged `caribbean-literature`, `h-16` (an Indian Writing chronology) is tagged `our-casuarina-tree`. Say if any should be changed.

## Commonwealth Set 1 — free, easy and medium, prepared on the branch (2026-11-14)

- The owner supplied `commonwealth-set-1-easy-publish-format.json` and `-medium-publish-format.json` (50 questions each), asked for it on "Set 1 · Across the whole age", said the facts are already **verified**, and wrote "login free" (the same words they answered "Free (login-free)" to for Elizabethan Set 1, so it is **free, no login**). Facts and near-duplicates were **not** re-checked (rule 7); no other Commonwealth set is live, and no id or question repeats any live file.
- **Two edits were needed to the supplied files** (everything else is byte-identical; checked field by field): (1) `setName` "The Commonwealth and the Protectorate" became **"Across the whole age"**, because the test screen shows the file's own `setName` as its heading and the owner asked for that title (it is also the plan title); (2) all 100 `src` lines read "AK Explained practice question", which the checker refuses (a `src` must be a web address or "user-supplied: <title>"), so each became **"user-supplied: AK Explained practice question"**. No source was invented: the label is the owner's own, and it still names no outside book or page. Replace it with real sources (and raise `rev`) if the owner has them; the site does not show `src`.
- **Structure checks:** `validate_mcq.py --strict` gives **no errors** after those two edits: 50 questions per file, 4 options each, 50 distinct ids, every `topicId` and `periodId` in the master taxonomy. The build gate says "65 question files checked against 1711 valid topic ids — OK". The files use nine topic keys (`ground, milton, marvell, hobbes, browne, walton, vaughan, cowley, theatre`); the engine labels topics from the file, and the hub filter uses the registry's four (`ground, poetry, prose, terms`), so both work.
- **Registry (`_data/mcqSpec.json`):** Set 1 is `live`, with `titleCase`, `lede` and an age-level `hub` block that use only the plan's `meta`. No `access` key, so it is free. `assets/mcq.js`: `commonwealth` moved from `SOON_HUBS` to `LIVE_AGES`. `sitemap.njk`: hub added. `assets/syllabus-british.json` regenerated by the build (Commonwealth MCQ pool 100, total 200). Skill zip rebuilt. Sets 2 and 3 stay "Coming soon".
- **Fixed in the same commit: the Elizabethan `hub` block was in the wrong place.** In PR #69 it landed inside Set 1 instead of at age level, so the Elizabethan hub showed the default description. It now sits next to `topics` like Early Tudor's, and all three ages (Early Tudor, Elizabethan, Commonwealth) were checked to render their own description and hero line.
- **Checked in a browser as a guest, on the built `_site` with Supabase mocked:** the hub shows Set 1 with Start (no padlock) and Sets 2 and 3 "COMING SOON", not `noindex`; the `/quizzes/mcq/` card says "Ready when you are"; the test heading is "Across the whole age"; medium answered from the answer key scored 50/50 and easy with 10 wrong on purpose scored 40/50; the review page loads; no horizontal scroll at 375px; no page errors.
- **Things that stood out (left as supplied, as the owner marked them verified):** (1) the medium file is almost all direct recall (only 1 of 50 is a chronology, medium Q1, and it has no line breaks between its four events) where other medium sets run about half complex; (2) answer positions are uneven (easy A/B/C/D 11/16/9/14 with five B answers in a row; medium 13/17/6/14) and the right answer is the longest option in 32 of 50 medium questions; (3) topic `theatre` has 1 easy and 2 medium questions, too few for the result page to judge; (4) 11 easy and 12 medium questions are tagged at period level only, and several questions about George Herbert's influence are tagged `henry-vaughan`, easy Q11, Q14 and Q19 tag the work rather than the answer; (5) the file's `notesTitle` is "Jacobean and Caroline Literature (1603–1660)", not the usual "… — the full notes". Say if any should be changed.
- Not on `main` yet: the owner has not asked for this merge.

## Elizabethan Set 1 — free, easy and medium, on main (2026-11-13, PR #69)

- The owner supplied `elizabethan-set-1-easy.json` and `-medium.json` (50 questions each), named it "Set 1 · Across the whole age", said the facts are already **verified** and that the set is **free, no login** (asked first, because the layer cannot be undone once a file is public). It matches the planned Set 1 in `_data/mcqSpec.json` (same five topic keys `ground, poetry, drama, prose, terms`). Facts and near-duplicates were **not** re-checked (rule 7); no other Elizabethan set is live, so there was nothing to compare with.
- **Structure checks:** `validate_mcq.py <easy> <medium> --notes notes/renaissance/index.md --strict` gives **no errors**: 50 questions per file, 4 options each, answer positions 13/13/12/12 at both levels, 10 questions per topic at both levels, every `topicId` and `periodId` in the master taxonomy (the only question tagged at period level is one easy question), 5 + 25 complex (list, chronology, match) questions in easy and medium. All 100 `src` lines are "user-supplied: <the owner's book or note title>"; none points at our own notes article, and the site does not show `src`. The build gate says "63 question files checked against 1711 valid topic ids — OK".
- **The files are published exactly as supplied** (byte-identical to the uploads, checked with `cmp`). Public for good, as for every free set (rule 15). The files' `notes` link is `/notes/renaissance/` (Elizabethan shares that article).
- **Registry (`_data/mcqSpec.json`):** Set 1 is `live`, with `titleCase`, `lede` and a `hub` block (description, ogDescription, heroSub) that use only the plan's `meta`. No `access` key, so it is free; `rev` (1) is read from the files. `assets/mcq.js`: `elizabethan` moved from `SOON_HUBS` to `LIVE_AGES`. `sitemap.njk`: the hub line is added. `assets/syllabus-british.json` was regenerated by the build (Elizabethan MCQ pool 100, total 200). `tools/dist/ugc-net-mcq-generator-tagger.zip` rebuilt (`--check` says OK). Sets 2 to 5 stay "Coming soon".
- **Checked in a browser as a guest (no login), on the built `_site` with Supabase mocked:** the hub shows Set 1 with Start (no padlock) and Sets 2 to 5 "COMING SOON", and is not `noindex`; the `/quizzes/mcq/` card links to the hub and says "Ready when you are"; the set page offers Easy and Medium with the "Questions and time" chooser; medium answered from the answer key scored 50/50 and easy with 10 wrong on purpose scored 40/50 (so the files and the engine agree on every answer); no horizontal scroll at 375px; no page or console errors; no broken internal link on the hub, set, review, build and custom pages.
- **Things that stood out while the files were read (left exactly as supplied, as the owner marked them verified; not checked against a source):** (1) medium Q47 statement (B) puts a Dryden line, "Shakespeare himself might not have achieved so much, if Spenser had not lived and laboured", beside the well-known "the poetical son of Spenser"; the first could not be matched from memory, so it is worth a source check before students rely on it; (2) medium Q25 (T. S. Eliot) and Q45 (Dryden) are about later critics but carry the period `elizabethan`; (3) medium Q17 gives "fifteen rhyme-scheme variants" for *Astrophil and Stella*, an exact figure worth a source check. Say if any should be changed.
- **On `main`** since the owner asked for the merge (2026-11-13, [PR #69](https://github.com/afsar069/akexplained-site/pull/69)). Its `hub` block was misplaced in that PR and is fixed in the Commonwealth commit (see below).

## Early Tudor Set 1 — free, easy and medium, on main (2026-11-12)

- The owner supplied `early-tudor-set-1-easy.json` and `-medium.json` (50 questions each), named it "Set 1 · Across the whole age", said the facts are already **verified**, that the set is **free, no login**, and asked for it to be finished and merged to `main` in the same message (so rule 5's "only when asked" was met). It matches the planned Set 1 in `_data/mcqSpec.json` (same four topic keys `ground, poetry, prose, terms`). Facts and near-duplicates were **not** re-checked (rule 7); no other Early Tudor set is live, so there was nothing to compare with.
- **Structure checks:** `validate_mcq.py <easy> <medium> --notes notes/renaissance/index.md --strict` gives **no errors**: 50 questions per file, 4 options each, answer positions 13/13/12/12 at both levels, 50 distinct ids and stems per file, every `topicId` and `periodId` in the master taxonomy (every question is tagged `early-tudor` at period level), 5 + 25 complex (list, chronology, match) questions in easy and medium. No stem or reason names a book or guide, and no id clashes with a file already on the site. The build gate says "61 question files checked against 1711 valid topic ids — OK".
- **The files are published exactly as supplied** (byte-identical to the uploads; already in the cleaned format). Public for good, as for every free set (rule 15). All 100 `src` lines are "user-supplied: <the owner's book or note title>" (*World Literature in Your Fist*, *Utopia Study Guide (Course Hero)*, *A Glossary of Poetic Terms* and so on); none points at our own notes article, and the site does not show `src`. The files' `notes` link is `/notes/renaissance/` (Early Tudor shares that article).
- **Registry (`_data/mcqSpec.json`):** Set 1 is `live`, with `titleCase`, `lede` and a `hub` block (description, ogDescription, heroSub) that use only the plan's `meta`. No `access` key, so it is free; `rev` (1) is read from the files. `assets/mcq.js`: `early-tudor` moved from `SOON_HUBS` to `LIVE_AGES`. `sitemap.xml`: the hub is added (no longer `noindex`). `assets/syllabus-british.json` was regenerated by the build (Early Tudor MCQ pool 100, total 200). `tools/dist/ugc-net-mcq-generator-tagger.zip` rebuilt. Sets 2 and 3 stay "Coming soon".
- **Checked in a browser as a guest (no login), on the built `_site`:** the hub shows Set 1 with Start (no padlock) and Sets 2 and 3 "COMING SOON"; the `/quizzes/mcq/` card links to the hub and says "Ready when you are"; the set page offers Easy and Medium, 50 questions, 33 minutes; medium answered all right scored 50/50 and easy scored 40/50 as clicked (40 right, 5 wrong, 5 skipped); all 30 multi-line questions keep their line breaks; a mixed run scored 45/50 and its review page shows all 50 questions with all 50 reasons, no book or guide name, and the "Incorrect 5" filter; no horizontal scroll at 375px; no console errors; 0 broken internal links on the hub, set, review, build and custom pages (the `/go/*` links are Cloudflare redirects).
- **Things that stood out while the files were read (left exactly as supplied, as the owner marked them verified):** (1) medium Q43's answer is **Jasper** Heywood but the tag is `john-heywood` (his father; there is no `jasper-heywood` node in the master reference, so it needs a new node if the owner wants it exact); (2) many questions are about works after 1558 although the set is tagged Early Tudor: *Gorboduc* (1561), the Geneva Bible (1560), Ascham's *Scholemaster* (1570), Gascoigne's *Steele Glas* (1576), the *Paradise of Dainty Devices* (1576), *The Shepheardes Calender* (1579), *England's Helicon* (1600) and Campanella's *City of the Sun* (1623, medium Q44); (3) medium Q12 dates Heywood's *The Four PP* "c. 1544", which looks like its print date rather than the usual composition date of about 1520, worth a look. Say if any should be changed.

## Renaissance Set 1 — free, easy and medium, on main (2026-11-12, PR #62)

- The owner supplied `renaissance-set-1-easy.json` and `-medium.json` (50 questions each), named it "Set 1 · Across the whole age", said the facts are already **verified** and that the set is **free, no login**. It matches the planned Set 1 in `_data/mcqSpec.json` (the files' own topic keys `ground, drama, poetry, prose, terms` are the plan's). Facts and near-duplicates were **not** re-checked (rule 7); no other Renaissance set is live, so there was nothing to compare with.
- **Structure checks:** `validate_mcq.py <easy> <medium> --notes notes/renaissance/index.md --strict` gives **no errors**: 50 questions per file, 4 options each, answer positions 13/13/12/12 at both levels, 50 distinct ids and stems per file, every `topicId` and `periodId` in the master taxonomy (the tags run over five period nodes: `early-tudor`, `elizabethan`, `jacobean-era`, `caroline`, `commonwealth`, as the age spans two), 5 + 25 complex (list, chronology, match) questions in easy and medium. No stem or reason names a book or guide, and no id clashes with a file already on the site. The build gate says "59 question files checked against 1711 valid topic ids — OK".
- **The files are published exactly as supplied** (byte-identical to the uploads; they were already in the cleaned format: right `setId`, `age`, `ageName`, `setName`, `notes`, `topicRead`, no `examCode`, `difficulty`, empty `passages` or "Per <book>" openers). Public for good, as for every free set (rule 15). All 100 `src` lines are "user-supplied: <the owner's book or note title>" (*World Literature in Your Fist*, *A Brief History of British Literature*, *Literary Movements — Renaissance to Cavalier Poets* and so on); none points at our own notes article, and the site does not show `src`.
- **Registry (`_data/mcqSpec.json`):** Set 1 is `live`, with `titleCase`, `lede` and a `hub` block (description, ogDescription, heroSub) that use only the plan's `meta` and the file's own topic names. No `access` key, so it is free; `rev` (1) is read from the files. `assets/mcq.js`: `renaissance` moved from `SOON_HUBS` to `LIVE_AGES`. `sitemap.xml`: the hub is added (no longer `noindex`). `assets/syllabus-british.json` was regenerated by the build (Renaissance MCQ pool 100, total 200). `tools/dist/ugc-net-mcq-generator-tagger.zip` rebuilt. Sets 2 to 5 stay "Coming soon".
- **Checked in a browser as a guest (no login), on the built `_site`:** the hub shows Set 1 with Start (no padlock) and Sets 2 to 5 "COMING SOON"; the `/quizzes/mcq/` card links to the hub and says "Ready when you are"; the set page offers Easy and Medium, 50 questions, 33 minutes; medium answered all right scored 50/50 and easy scored 40/50 as clicked (40 right, 5 wrong, 5 skipped); all 30 multi-line questions keep their line breaks; a mixed run scored 45/50 and its review page shows all 50 questions with all 50 reasons, no book or guide name, and the "Incorrect 5" filter; no horizontal scroll at 375px; no console errors; 0 broken internal links on the hub, set, review, build and custom pages (the `/go/*` links are Cloudflare redirects).
- **Things that stood out while the files were read (left exactly as supplied, as the owner marked them verified):** medium Q13 (Nahum Tate's 1681 *King Lear*) is a Restoration question tagged `jacobean-era`; a few tags are loose, for example medium Q09 (a chronology of Bacon, the King James Bible and the two Folios) carries `topicId` `jacobean-drama`. Say if any should be changed.
- **On `main`** since the owner asked for the merge (2026-11-12, [PR #62](https://github.com/afsar069/akexplained-site/pull/62)); Cloudflare Pages builds it from there.

## Fifteenth Century Set 1 — free, easy and medium, on main (2026-11-12, PR #61)

- The owner supplied `fifteenth-century-set-1-easy.json` and `-medium.json` (50 questions each), named it "Set 1 · Across the whole age", said the questions are already **verified** and that the set is **free, no login**. It matches the planned Set 1 in `_data/mcqSpec.json` word for word. Facts and near-duplicates were **not** re-checked (rule 7); no other Fifteenth Century set is live, so there was nothing to compare with.
- **Structure checks:** `validate_mcq.py <easy> <medium> --notes notes/middle-english/index.md --strict` gives **no errors** (no warnings printed): 50 questions per file, 4 options each, answer positions 13/13/12/12 at both levels, every `topicId` and `periodId` in the master taxonomy, 5 + 25 complex (list, chronology, match) questions in easy and medium. The build gate says "57 question files checked against 1711 valid topic ids — OK".
- **The files are published exactly as supplied** (byte-identical to the uploads; they already had `setId`, `age`, `ageName`, `setName`, `notes`, `topicRead` right, and no `examCode`, `difficulty`, empty `passages` or "Per <book>" reason openers). Public for good, as for every free set (rule 15). `src` lines name the owner's own guide books ("user-supplied: World Literature in Your Fist (3rd edn)", "Upkar's UGC NET/JRF/SET English", and so on), as in the live Age of Chaucer files; the site does not show `src`, and no reason shown to students names a book.
- **Registry (`_data/mcqSpec.json`):** Set 1 is `live`, with `titleCase`, `lede` and a `hub` block (description, ogDescription, heroSub) that use only the set's own topic names and the plan's `meta`. No `access` key, so it is free; `rev` (1) is read from the files. `topics` and `levels` were not changed: the registry's topic keys (`ground, prose, poetry, drama, terms`) only drive the hub filter and are the owner's plan, while the files' own `topics` map (`ground, prose, poetry, scottish, drama`) drives the labels inside the test — Age of Chaucer already differs the same way. `assets/mcq.js`: `fifteenth-century` moved from `SOON_HUBS` to `LIVE_AGES`. `sitemap.xml`: the hub is added (it is no longer `noindex`). `assets/syllabus-british.json` was regenerated by the build (Fifteenth Century MCQ pool 100, total 200). `tools/dist/ugc-net-mcq-generator-tagger.zip` rebuilt (the site plan inside it changed). Sets 2 to 4 stay "Coming soon".
- **Checked in a browser as a guest (no login), on the built `_site`:** the hub shows Set 1 with Start (no padlock) and Sets 2 to 4 "COMING SOON"; the `/quizzes/mcq/` card links to the hub and says "Ready when you are"; the set page start screen offers Easy and Medium, 50 questions, 33 minutes; medium answered all right scored 50/50 and easy scored 40/50 as clicked (40 right, 5 wrong, 5 skipped); every one of the 30 multi-line questions keeps its line breaks; a mixed run scored 45/50 and its review page shows all 50 questions with all 50 reasons, no book or guide name, and the "Incorrect 5" filter; no horizontal scroll at 375px; no console errors; 0 broken internal links on the hub, set, review, build and custom pages (the `/go/*` links are Cloudflare redirects).
- **Things that stood out while the files were read (left exactly as supplied, as the owner marked them verified):** (1) easy Q46 reads "Which fifteen-century play" (typo for "fifteenth-century"); (2) easy Q47 reads "collects a collection from the audience"; (3) a few questions are about works just after 1500 though tagged to this age: Hawes's *Passetyme of Pleasure* (1509), Barclay's *Ship of Fools* and *Egloges*, Heywood's *Four PP* and *Play of the Weather*, Skelton's *Replycacion* (1528); (4) the registry's Set 1 lists a `terms` filter topic that no question in these two files carries. Say if any should be changed.
- **On `main`** since the owner asked for the merge (2026-11-12, [PR #61](https://github.com/afsar069/akexplained-site/pull/61)); Cloudflare Pages builds it from there. The branch was reset to equal `main` afterwards.

## Age of Chaucer Set 1 — live files cleaned (2026-11-12, on the branch)

- The owner asked for the live easy and medium files to be cleaned. Both now pass `validate_mcq.py --strict` with **no errors** (only advice is left: long stems and options on complex questions, a long medium level note, a few "stem may give the answer away" hints). `assets/questions/age-of-chaucer-set-1-easy.json` and `-medium.json`.
- **What changed (checked field by field; nothing else):** removed `examCode`, `examName`, the empty `passages` list and every `difficulty`; **all 100 explanations lost their "Per <book or guide>, " opening** (the reason itself stays, with its first letter capitalised, so no book or guide name is shown to students any more; this also removed the stray "Fist,Vox" and the page references); the easy `levelNote` lost "from the UGC NET Drive notes"; every `src` lost "UGC NET folder, " (it now reads `user-supplied: <book or note title>`); `notesTitle` now uses the em dash like the other sets. Three stems named their source and lost only that phrase (medium Q23 "According to the Course Hero study guide on ...", Q28 "noted in the UGC NET study materials", Q43 "as given in the UGC NET study notes"); the questions and answers are unchanged. Three tags were corrected to the owner's rule 12 ("when the right answer is a node, the answer is the subject"): easy Q23 Spenser and Q24 Dryden, medium Q14 Hoccleve (`geoffrey-chaucer` to `edmund-spenser`, `john-dryden`, `thomas-hoccleve`). Old attempts keep the tag they were made under.
- **Unchanged on purpose:** every `id`, question (apart from the three phrases), option, answer position, topic, `periodId`, `qtype` and **`rev` (1)**, so students' saved attempts and the hub progress are not reset. The two doubtful facts reported earlier (medium Q26 Langland's death year, Q13 essay title) were left as supplied, as the facts were not re-checked. `src` still names the guide books (it is the one place the skill allows); say if it should be made more general.
- **Checked:** `npx eleventy` clean (topic gate, 55 files); in a browser, medium answered fully right scored 50/50, easy scored 40/50 as clicked, both review pages show all 50 reasons with no source name, the three edited stems and the Hoccleve card read correctly, and no console errors.

## UGC NET MCQ skill: audited, fixed, added (2026-11-12, on the branch)

- **What was asked:** the owner uploaded `ugc-net-mcq-generator-tagger.zip` and asked whether it matches the site's tagging system and makes UGC NET MCQs that need no later editing; if not, add it and fix it to the site's MCQ format.
- **Audit result.** The zip is the repo's `mcq-tagger-skill` (same `tag_mcq.py`, taxonomy and period list, byte for byte) plus a new `SKILL.md` that generates from the Drive folder. **Tags were valid**: all 100 `topicId` values of the two Chaucer batches are in the master taxonomy and every `periodId` is an inner period. The site's own matcher (`tools/tagging/match_topics.py`) agreed with 70 of 100; where it differed the skill's tag was usually the better one (the matcher is weak on statement and match questions), but three were against rule 12 ("the answer is the subject"): the Hoccleve, Spenser and Dryden questions were tagged `geoffrey-chaucer`. **The format was not on spec**, which is why every batch needed hand edits: `batch-N` in `setId` and ids, `setNumber` and `setName` of the batch, `age` / `ageName` from the notes article instead of the hub slug, no `topicRead`, inert fields (`examCode`, `examName`, `difficulty`, empty `passages`), a "Medium & Hard Mix" file with `-h-` ids, explanations that name the guide book ("Per Upkar Guide Book ...", also Course Hero and LitCharts, which `tools/mcq-skill/SKILL.md` bans), and no real validator (`tag_mcq.py` checks only tags and ids). The tagging section was also a thin copy of rule 12 (no re-climb rule, "when unsure use the period").
- **Drive search (checked, the owner explained):** the skill searches `title contains 'UGC NET'`. The owner's real "UGC NET" folder is in **another Google Drive account** (the one used in Claude Work), so the connector on Claude Code's side cannot see it; from here the only matches are past papers ("UGC NET English Literature (2019 to 2024) - Solved Papers" and the "PYQs (Telegram Polls)" folder). The skill keeps a guard that costs nothing: pick the folder whose title is exactly "UGC NET", never take a fact from a past-paper file (pattern evidence only), and ask for the folder link when none or several match. (Only names were listed from the connector here; no file was opened.)
- **What was added:** `tools/ugc-net-mcq-skill/` (`SKILL.md` rewritten to the site format and rule 12, `references/question-types.md`, an owner `README.md`), `tools/build_skill_zip.py` (assembles the skill from the site's own files, generates `site-ages.md`, `site-plan.md` and `site-plan.json` from `_data/mcqSpec.json`, writes the zip, `--check` says when it is out of date) and the zip `tools/dist/ugc-net-mcq-generator-tagger.zip`. The skill's name is unchanged, so the owner must remove the old skill of that name before uploading the new zip. A batch is now read as one set with two level files; the plan's set title becomes `setName`.
- **`tools/mcq-skill/validate_mcq.py --strict`** (new files; without it everything new is only advice, so the old live files stay valid): file name `<setId>-<level>.json`, `setId`, hub-slug `age`, `ageName` / `notes` against the registry, `setName` not a batch or level label, ids `<setId>-<e|m|h>-NN` with the file's level letter, `id` / `topicId` / `periodId` / `qtype` required, `topicId` and `periodId` against the master taxonomy (a broad age node as `periodId` is an error), no inert fields, no source name or "Per ..." in a question, option, explanation or level note, and warnings for: more than a quarter of questions at the period, a `periodId` outside the age, the right answer being a taxonomy node that is not the `topicId`, statement questions without line breaks, a complex share far from 10 / 50 / 80%. It now reports every problem in one run, shows the first three of a repeated problem plus a count, and no longer warns about "?" or length on statement, chronology, match and passage questions. `tag_mcq.py --age` knows the hub slugs.
- **Two site bugs fixed on the way:** the build (`tools/build-syllabus.js`) and the dashboard (`assets/dashboard.js`) accepted only `-e-` and `-m-` in MCQ ids. A free set with a hard level stopped the build (proved in a throwaway copy: "does not look like ...-<e|m>-NN"), and the dashboard never counted answers to the **hard** level of Old English Set 6 and Anglo-Norman Set 2 (login sets) toward an age. Both now accept `h`; after this, those hard answers count in the age progress.
- **Tested:** the two original uploads fail `--strict` with the full list of faults (the ones fixed by hand above); the example file inside `SKILL.md` passes; 24 single-fault mutations of the example each trigger their own rule, a wrong file name is an error, and the same fault is only a warning without `--strict`; the live OE and Anglo-Norman files gain no error in normal mode; the unpacked skill finds its taxonomy and plan by itself; `npx eleventy` builds clean. **Not tested:** the skill running inside Claude with the Drive connector (it cannot be run from here), so the first real batch should be looked at.
- **The live Age of Chaucer Set 1 files** carried exactly the faults `--strict` lists ("Per ..." explanations, inert fields, a level note naming "UGC NET Drive notes"); the owner then asked for them to be cleaned, see the section above. Everything else of the skill is the owner's rule file made executable; nothing new was invented.

## Age of Chaucer Set 1 — medium level added, free (2026-11-12, on the branch)

- The owner supplied `age-of-chaucer-batch-2-medium.json` (50 medium questions) and said "set 1 medium", so it is the second level of the free Set 1. A set has one access layer (the registry sets `access` per set, not per level), so the medium level is free like the easy one. Public file: `assets/questions/age-of-chaucer-set-1-medium.json`. The owner did not repeat "verified" for this file; it was treated as verified like the easy file (same batch series), so **facts were not re-checked**. Structure checks: 50 distinct ids and stems, four options each, answer positions 13/13/12/12, every `topicId` (including `three-estates`) and `periodId` is in the master taxonomy, no stem shared with the easy file, validator pair check (easy + medium) with no errors and 59 advice warnings (long stems and no "?" on the 25 multi-statement, chronology and match questions, a few long options, a long level note), build gate "55 question files ... OK".
- **What was changed in the file (and nothing else, checked field by field):** `setId` and every id from `age-of-chaucer-batch-2` to `age-of-chaucer-set-1` (ids are `age-of-chaucer-set-1-m-NN`); `setNumber` 2 to 1 (the page prints "Set <setNumber>"); `age` / `ageName` to "age-of-chaucer" / "Age of Chaucer"; `setName` to "Across the whole age" (the same as the easy file, so the title does not change when the reader switches level); an empty `"topicRead": {}` added. The header fields shared with the easy file now match.
- **Registry:** Set 1 `levels` is `["easy", "medium"]`; `meta` says "at each level" again; `lede` and the hub description lines say easy and medium. `assets/syllabus-british.json` regenerated (Age of Chaucer MCQ pool 100).
- **Things in the file that stood out (left as supplied; say if you want them changed):** Q26 says both Chaucer and Langland died in 1400, but Langland's death year is not firmly known (the site's notes give only "born about 1330"). Q13 names the essay "A Study of Poetry"; the site's notes call it "The Study of Poetry" (1880). (Q19's missing space and the guide-book names in the reasons were removed later the same day, see the cleaning section.)
- **Checked in a browser as a guest:** Easy and Medium buttons; the title and "Set 1" stay the same across levels; all 50 medium questions answered right scored 50/50 and "Medium" shows on the result; the 25 multi-line questions keep their line breaks; the review page shows all 50 with their reasons; the easy level still works (12-question test); the hub tags show Easy and Medium, the level filter gives Easy: Sets 1 and 2, Medium: Sets 1 to 4, Hard: Sets 3 and 4; no padlock; the build page offers Set 1 Medium and a 20-question custom test from it starts; no horizontal scroll at 375px; no console errors.

## "Questions and time" chooser on every MCQ set (BUILT on the branch, 2026-11-12; merged to main as PR #57)

- The owner asked for the mock-test chooser (reader picks how many questions and how long) to be the **default of the CBT engine**, "jahan bhi CBT MCQs hon". It now shows on the start screen of **every CBT page except "Your own test"** (`data-custom`): the MCQ set pages (free and login sets, e.g. `/quizzes/mcq/age-of-chaucer/set-1/`) and the mock tests. No template change: it is `assets/cbt.js` only (`PLAN_CHOICE = !CUSTOM`). A custom test keeps its own count and time from the build page.
- Same limits and rule as the mock test: 10 to 100 questions (capped at the set's own size, so a 50-question level gives 10 to 50), 5 to 120 minutes, default ~40 seconds a question; a changed time is remembered as the new speed. Text says "set" on an MCQ set and "paper" on a mock test. The Level buttons stay on sets that have two levels; switching level resets the chooser to the whole level.
- **Questions are the first N of the set, in the set's own order** (as on the mock test). So a short test always covers the first topics of the set. Random picking would need the chosen question ids stored in the attempt record (as the custom test does) and changes in `begin`, `showReview` and `beginWrongOnly`; not built, ask first.
- The saved attempt keeps `count`, so a part-set attempt resumes on reload at the same count (`begin()` re-slices to `old.count` for every non-custom page now, not only mocks), the result and review use it, "Practise my mistakes" works, and "Do it again" returns to the chooser. A link `?n=<count>` (the hub's Continue link) and `?n=70&t=47` (two levels mixed) still work; a `?t=` in the link sets the starting time. Cosmetic: on the hub a finished 20-question attempt counts its unanswered questions as "still to see" out of 20, as a finished full set already did.
- Renamed in `cbt.js` (names no longer say "mock"): `planChoiceInit`, `planChoiceBlock`, `wirePlanChoice`, `CHOICE_Q_MIN/MAX`, `CHOICE_T_MIN/MAX`. The older section below uses the old names.
- **Checked in a browser** (Playwright on `_site`): defaults and limits on Age of Chaucer Set 1; the number boxes move each other and clamp; a 20-question, 13-minute test starts with a 13:00 clock, resumes on reload, scores out of 20, reviews 20; Anglo-Norman Set 1 (two levels): level switch resets the chooser, a 12-question Medium test starts, `?n=70&t=47` still opens a 70-question mixed test and resumes without the link; UP PGT Mock Test 1 unchanged ("paper", 90 q / 60 min, 25-question test resumes); the custom test has no chooser; a login set (mocked student session, synthetic questions) shows the chooser, switches level, resumes and reviews, and a guest still sees "Log in to take this test"; no horizontal scroll at 375px. The mocked session was incomplete (the header script wanted `nameFrom`), which is not a site fault.

## Age of Chaucer Set 1 — free, easy level (2026-11-12, merged to main as PR #56)

- The owner supplied `age-of-chaucer-batch-1-easy.json` (50 easy questions) and said to keep it **outside login**, and that questions and answers are already verified. It matches planned Set 1 "Across the whole age" word for word (the file's own level note names the same seven topics), so it is Set 1. Facts and near-duplicates were **not** re-checked (no other Age of Chaucer set is live, so there was nothing to compare with). Structure checks: 50 distinct ids and stems, four options each, answer positions 13/13/12/12, every `topicId` and `periodId` is in the master taxonomy, build gate "54 question files checked ... OK".
- **Public for good:** the file is `assets/questions/age-of-chaucer-set-1-easy.json` (the repo is public). Its `src` lines ("user-supplied: UGC NET folder, ...") and its reasons ("Per World Literature in Your Fist ...", "Per Upkar Guide Book ...", Course Hero, LitCharts) are the owner's own words and were left exactly as supplied; the reasons are shown to students on the review page. The owner may want to decide whether naming those guide books in public is what they want.
- **What was changed in the file (and nothing else, checked field by field):** `setId` and every question id from `age-of-chaucer-batch-1` to `age-of-chaucer-set-1` (the build needs `<age>-set-<n>`); `age` and `ageName` from "middle-english" / "Middle English" to "age-of-chaucer" / "Age of Chaucer" (as was done for Anglo-Norman); `setName` from "Age of Chaucer - Batch 1 (Easy)" to "Across the whole age" (the page title; the old text would have shown "Batch 1" under "Set 1"); an empty `"topicRead": {}` was added (the validator wants the key; Old English and Anglo-Norman files have it).
- **Registry (`_data/mcqSpec.json`):** Set 1 is `live` with `levels: ["easy"]` (the medium file arrived later the same day, see the section above; when it does, add the file, add `"medium"` to `levels` and put "at each level" back in `meta`). `lede`, `titleCase` and the hub description lines use only the file's own topic names. No `access` key, so it is free; `rev` (1) is read from the file. `assets/mcq.js`: `age-of-chaucer` moved from `SOON_HUBS` to `LIVE_AGES`. `sitemap.xml`: hub added. `assets/syllabus-british.json` was regenerated by the build (the Age of Chaucer MCQ pool is now 50). Sets 2 to 4 stay "Coming soon".
- **Validator (`tools/mcq-skill/validate_mcq.py`):** now accepts this generator's inert fields (`examCode`, `examName` at the top, `difficulty` on each question), an empty `"passages": []`, and the age `age-of-chaucer`, so the next batches of this kind pass. It reports no errors and 10 warnings: long stems and no "?" on the 5 combination, chronology and match questions (Q46 to Q50), the file's level note being long, and Q12 ("duchess" appears in the stem and in the right option only).
- **Checked in a browser as a guest (no login):** the start screen says no sign-in is needed; 50 questions load; the five multi-line questions keep their line breaks; answering 40 right, 5 wrong and 5 skipped scored 40/50; the review page shows all 50 with their reasons, and "only wrong" filters; the hub shows Set 1 with Start (no padlock) and Sets 2 to 4 "Coming soon"; the `/quizzes/mcq/` card opens the hub; the build page lists the set; no horizontal scroll at 375px; no console errors. The Age of Chaucer hub is now indexable (it was `noindex` while nothing was live).
- Merged to `main` as PR #56 on the owner's word (after merging the newer `main` in and retesting).

## MCQ plan for all 18 remaining ages — 76 sets (2026-11-12, merged to main as PR #54; Age of Chaucer Set 1 went live afterwards, see above)

- The owner asked for the Anglo-Saxon / Anglo-Norman style plan for every other age: at least 3 and at most 5 sets per age, covering the age, its writers and its works. It is in `_data/mcqSpec.json` (`sets` and hub `topics` for each age, same shape as the Anglo-Norman plan). **No set is live, no `access` is set** (free or login is decided when the files arrive, rule 15), and each hub stays `noindex`. Each hub shows its "Coming soon" rows; the topic and level filters work. `/quizzes/mcq/` cards still say "Questions coming soon" (`assets/mcq.js` unchanged).
- **Sets per age:** Age of Chaucer 4, Fifteenth Century 4, Renaissance 5, Early Tudor 3, Elizabethan 5, Jacobean 4, Caroline 3, Commonwealth 3, Neoclassical 5, Restoration 4, Augustan 4, Age of Sensibility 4, Romantic 5, Victorian 5, Edwardian 4, Georgian 4, Modern 5, Postmodern 5. Old English (6 sets, owner's plan) and Anglo-Norman (3) were not touched.
- **Shape (same in every age):** Set 1 is "Across the whole age". Later sets split the age by form or by group of writers (poetry, drama, the novel, prose and ideas) and the last set often takes terms, movements and criticism. 50 questions per level. **Levels (a proposal, change freely):** ages with 4 or 5 sets: Sets 1 and 2 are easy and medium, later sets medium and hard; ages with 3 sets follow Anglo-Norman (Set 1 easy and medium, Sets 2 and 3 medium and hard).
- **Where the words come from:** only writers and works named in the age's own Daily "It covers" line, its Daily questions, or its notes article (the "Writers and works" table, key terms and criticism sections). Every name was checked by script against those sources, and each name that was found only in the notes was checked by hand against the age's dates. Nothing was added from memory.
- **Left out on purpose:** Ascham's *The Scholemaster* (1570) and Foxe's *Acts and Monuments* (1563) are dated after 1558, so they are not in Early Tudor; they are not placed in the Elizabethan plan either (owner to say). Richardson and Fielding are named only in the Age of Sensibility and the Neoclassical plans, not in the Augustan one, because the tagging rule in CLAUDE.md rule 12 places them in the Age of Sensibility (the Augustan Daily line also names them).
- **Overlaps to expect when question files arrive (not a fault of the plan):** the Renaissance and Neoclassical sets span the same years as their sub-ages, as the Daily page already does; Georgian (1910-1936) and Modern (1914-1945) both name Joyce, Woolf and Lawrence; Skelton is named by both the Fifteenth Century and Early Tudor Daily banks. Run `validate_mcq.py --others` against the live sets of the age and its neighbours, as rule 7 says. The Renaissance hub's "Read before you practise" notes cover 1500 to 1603 only, while the set plan runs to 1660 (Donne, the Cavalier poets and Milton are in the Jacobean and Caroline notes).
- **NET side not checked:** no set is tagged "UGC NET level"; that tag is added only when the files match the official syllabus (see the Anglo-Norman note below).
- **Also fixed (a bug that was already live):** `_data/mcqAges.js` had ordinals only up to "twelfth", so the "Other ages" card on the hubs of the 13th to 19th ages (Age of Sensibility to Georgian, 7 pages) read "the undefined of twenty ages". The list now runs to "twentieth".
- **Checked:** `npx eleventy` builds clean; a before/after build differs only in the 18 hub pages; in a browser every topic option and level button on all 18 hubs gave the expected sets (182 checks, 0 problems, 0 console errors); no horizontal scroll at 375px.

## About UGC-NET page rewritten (2026-11-12)

- `/exams/net/about/` (`exams/net/about/index.njk`) is now a full guide: overview and three qualifying categories, eligibility (Master's and four-year bachelor's routes), age limit and relaxation, exam pattern and marking, how the result is decided (6% rule, 40% / 35% minimum), reservation table, benefits, a December 2026 dates and fee snapshot, how to apply, and the existing preparation steps. New styles are the "About UGC-NET" block in `assets/net.css` (`.net-jump`, `.net-facts`, `.net-cards`, `.net-steps`, `.net-callout`, table look inside `.net-reading`).
- **Source:** every figure comes from the NTA *Updated Information Bulletin of UGC-NET December 2026 as on 16.10.2026* (read in full from the NIC file host), plus NTA public notices of 27 Oct, 1 Nov and 2 Nov 2026 (application and fee extension, correction window, helpdesk). English = subject code 30 was checked in the bulletin's Annexure II.
- **Not on the page, on purpose:** the JRF fellowship amount. The bulletin only says "fellowship of UGC under various schemes", with no figure, and `ugc.gov.in` could not be opened from the session. Add it only from a UGC page the owner supplies or confirms.
- **Needs a refresh each cycle:** the "Dates, fees and how to apply" tables are a snapshot of the December 2026 cycle (registration already closed). Update the dates, fees, age-limit date (1 December 2026) and the source note when a new bulletin comes out. The rest follows the bulletin too, so re-read chapters 2, 3 and 11 each time.
- The session's cloud environment `akexplained-site` now allows `ugcnet.nta.ac.in`, `ugcnet.nta.nic.in`, `nta.ac.in`, `ugcnetonline.in`, `ugc.gov.in` and `cdnbbsr.s3waas.gov.in` (the official NTA, UGC and NIC hosts), so later sessions can read the bulletins. `ugc.gov.in` still resets the connection and `www.ugcnetonline.in` is not on the list.
- Build clean; internal link check clean (only the `/go/*` redirects, which are Cloudflare rules); browser check at 1440, 768 and 375px: no overflow, no console errors, footer present.

## "Arrange for" buttons removed (2026-11-12)

- The owner said the "Arrange for" row (Every exam / UGC NET / PGT / State PSC / MA-BA) on `/quizzes/mcq/` and `/quizzes/daily/` does nothing useful, so the markup is gone from both pages. `wireExams()` in `assets/mcq.js` returns early with no chips, and the `.mcq-exams` rules in `assets/site.css` are now unused. On the branch, not yet on `main`.

## NET hub links (2026-11-12)

- On `/exams/net/`, **English Literature MCQs** now opens `/quizzes/mcq/` and **British Ages Quick MCQs** opens `/quizzes/daily/` (owner's request). `_data/netResources.json` has an optional `href` that `_includes/net-action.njk` uses instead of `/exams/net/<slug>/`; both cards are `available: true`, so their Coming-soon pages are no longer built (`/exams/net/english-mcqs/` and `/exams/net/british-ages-quick-mcqs/` now 404).

## UP PGT Mock Test 10 — login CBT paper (2026-11-12)

- The owner supplied `PGT_batch_10.json` with 90 verified questions for Test 10, available only after login. The private paper preserves every question object and adds the same CBT metadata as Test 9. It is stored in `public.mcq_papers` with `set_id = up-pgt-mock-test-10`, `level = medium` (internal storage slot), `access = login`, `rev = 1`, `setNumber = 10`, and visible level name “Full paper.” No question file or question-bearing SQL is in this public repository; the owner should retain the uploaded copy.
- Structural checks found 90 distinct IDs and stems, four options and valid answer indexes, valid topic tags, and no public ID/text collisions. The 45 supplied period tags are valid; the other 45 questions have no period tag, and none was invented. Facts were not rechecked. A scratch PostgreSQL insert and exact JSONB comparison passed before the live load. Live read-back returned 90 questions, `exact_match = true`, and body fingerprint `580d8ff8938d82cd531b6c343e92ea06`. Security advisors are unchanged: the existing leaderboard function and leaked-password warnings remain.
- The hub marks Tests 6–10 as login-only. Test 10 and its review use the shared gated CBT flow; Tests 1–5 remain public, and Tests 11–60 remain Coming soon. The Eleventy build and all 18,206 internal references passed; no Test 10 question file is in the public build. In a mocked browser, a guest saw the login prompt and no questions; a signed-in student started, submitted and reviewed all 90, with no page errors or phone overflow. The database row is live; the site page is prepared on `feat/up-pgt-mock-test-10-login` for publication through `main`.

## UP PGT Mock Test 9 — login CBT paper (2026-11-12)

- The owner supplied `PGT_batch_9.json` with 90 verified questions for Test 9, available only after login. The private paper preserves every question object and adds the same CBT metadata as Test 8. It is stored in `public.mcq_papers` with `set_id = up-pgt-mock-test-9`, `level = medium` (internal storage slot), `access = login`, `rev = 1`, `setNumber = 9`, and visible level name “Full paper.” No question file or question-bearing SQL is in this public repository; the owner should retain the uploaded copy.
- Structural checks found 90 distinct IDs and stems, four options and valid answer indexes, valid topic tags, and no public ID/text collisions. The 44 supplied period tags are valid; the other 46 questions have no period tag, and none was invented. Facts were not rechecked. A scratch PostgreSQL insert and exact JSONB comparison passed before the live load. Live read-back returned 90 questions, `exact_match = true`, and body fingerprint `8430724144e7afc6a0afbd3de19f2a6a`. Security advisors are unchanged: the existing leaderboard function and leaked-password warnings remain.
- The hub marks Tests 6–9 as login-only. Test 9 and its review use the shared gated CBT flow; Tests 1–5 remain public, and Tests 10–60 remain Coming soon. The Eleventy build and all 18,145 internal references passed; no Test 9 question file is in the public build. In a mocked browser, a guest saw the login prompt and no questions; a signed-in student started, submitted and reviewed all 90, with no page errors or phone overflow. The database row is live, and the site page was published on `main` through PR #49.

## UP Assistant Professor, Paper 2 Mock Test 2 — login CBT paper (2026-11-11)

- The owner supplied `up_ap_mock_test_set_2 (1).json` for the existing Paper 2 Mock Tests page and chose the same access as Mock Test 1: login-only. The private `public.mcq_papers` row `up-ap-p2-mock-test-2` has `level = medium` (internal storage slot), `access = login`, `rev = 1`, `setNumber = 2`, visible level name "Full paper", and 100 questions. No question file or question-bearing SQL is in the public repository; the owner should keep the uploaded copy.
- The supplied question ids were kept. `correct_option_id` was added from the matching answer index; duplicate `answer`, `answer_index`, `answer_text` and empty `tags` fields were removed. The other supplied question fields were kept. Structure checks found 100 distinct ids and stems, four distinct options per question, matching answer letters/indexes/text, valid topic tags, and valid period tags where supplied. As in Test 1, 23 questions have no period tag in the supplied file and none was invented. There were no exact stem or id collisions with Test 1 or public question files. The file's `source_ref` values name study notes that were not supplied here, so factual answers were not independently checked.
- The database row was read back and its complete JSON body matched the prepared private source exactly. The page adds the second hub card, login return link, test route, review route and sitemap entry. These use the same CBT engine and start, timing, scoring and review functions as Test 1. Build and mocked-browser checks passed after merging the latest `main` into the feature branch.

## Delete my account (BUILT on the branch, function LIVE, 2026-11-11)

- **What the student sees:** `/account/` has a red "Delete account" card under Log out. "Delete my account" opens an inline panel that lists what goes; the red "Delete everything" button stays disabled until the student types `DELETE`. On success the page shows "Your account and all your data have been deleted." and the browser's saved `ak:*` and `akd:*` keys are cleared. Code: `assets/account.js` (`wireDelete`, `done`), `account/index.html`, `.acctdanger` / `.btn.danger` in `assets/site.css`.
- **How it deletes:** Supabase **Edge Function `delete-account`** (source `supabase/functions/delete-account/index.ts`, deployed with the connector, `verify_jwt = false` because the function checks the token itself with `auth.getUser`). It needs a valid login token **and** `{"confirm":"DELETE"}`, then hard-deletes only that token's user with the service role key that Supabase injects (it is never in the repo). CORS allows `https://akexplained.com` only, so a Cloudflare preview URL cannot call it. Changing the code means re-deploying with the connector (`deploy_edge_function`); the repo file is not auto-deployed.
- **What goes:** every table that points at `auth.users` has `on delete cascade`: `profiles`, `attempts`, `quiz_runs`, `reading_progress`, `user_exams`, `notify_requests` and **`reviews` (the public review goes too: owner's choice)**. A new table with a `user_id` must also cascade, or this feature leaves its rows behind.
- **Tested live (2026-11-11):** a throwaway user with one row in each of the 7 tables: no token, junk token, publishable key as token, wrong confirm word all refused; the real call returned 200; afterwards `auth.users` and all 7 tables had 0 rows for that id; the old token then got 401. The account page was tested in a browser with mocked Supabase (success, failure, `delete` in lower case stays disabled). Security advisors unchanged: the two known warnings only.
- `/privacy/` and `/terms/` now say a student can delete their own account (privacy "Last updated" moved to 11 November 2026). Not claimed anywhere: how long Supabase keeps backups. Check Supabase's own pages before writing a number.
- Signup is **not** broken: the "Error sending confirmation email" seen while testing came from using an `example.com` address, which Resend refuses (`550 Invalid 'to' field`). The test user above was inserted by SQL and removed by the function itself (see the testing tip in CLAUDE.md rule 14).

## Dashboard: avatars on Top students, one-line rule, direct links; PGT and UPSC CSE paths open (2026-11-11, on the branch)

- **Choose your path** (`/login/?path=1`): `public.exams` rows `pgt` and `upsc-cse` are now `status = 'active'`, so they are pickable like UGC NET (the picker is data-driven; no JS change). Saving (or Skip) still goes to `/dashboard/` (unless a `?next=` is stored). Migration `20261111140100_open_pgt_and_upsc_cse_paths.sql`, applied live and read back. **The site has a PGT hub but no UPSC CSE page yet**, so the dashboard shows UPSC CSE as a plain label, not a link.
- **Top students**: `public.leaderboard()` now returns `avatar` for each of the ten (`a1`..`a10`, else null = default cap; migration `20261111140000_leaderboard_add_avatar.sql`, tested on a scratch Postgres twice, applied live, grants unchanged, advisors show only the two known warnings). Cards were redesigned in `assets/site.css`/`assets/dashboard.js`: round avatar with a rank badge (gold/silver/bronze for 1-3), name, points, accuracy. The long note under the cards is now one short line ("Points = right answers × accuracy · each question counted once"), with "You are Nth of N" at its right end when you are outside the top ten. `/privacy/` now says the chosen picture is shown too.
- **Your paths** (last block): each picked path is a link where a page exists (`PATH_PAGE` in `dashboard.js`), and a second row "Go straight to" links Reading (`/notes/`), MCQs (`/quizzes/mcq/`) and Quick MCQs (`/quizzes/daily/`). Later the same day the "Go straight to" row got more links: Mock Tests, PYQs, Video Lessons, English Literature, Download, and PGT MCQs / PGT Mock Tests when PGT is picked (`QUICK_LINKS`, `PATH_LINKS`).

## Mock test — reader picks questions and time (BUILT on the branch, 2026-11-11)

The owner asked for the mock-test start screen (the second stage, where negative marking is chosen)
to let the reader choose **how many questions** and **how long**, like the MCQ "Build your own test"
page — but with no Easy/Hard choice (a mock test has one paper).

- **Where:** the "Questions and time" block is part of the shared CBT engine (`assets/cbt.js`
  `showStart` → `planChoiceBlock` / `wirePlanChoice`, renamed from `mockPlanBlock` / `wireMockPlan` on 2026-11-12), so it appears on **every** mock test automatically —
  UP PGT Mock Tests and the UP Assistant Professor Paper 2 mock test today, and any added later. No
  per-page template edit is needed; the engine is the template.
- ~~Only on mock tests~~ **Since 2026-11-12 it is on every CBT page except the custom test** (see the section above); MCQ sets also keep their Level choice and their own build page.
- **Limits (owner's):** 10 to 100 questions, 5 to 120 minutes. The question cap is also capped at the
  paper's own size (a 90-question paper tops out at 90).
- **Ratio:** the default is the full paper at ~40 seconds a question (so 100 questions → 67 minutes,
  90 → 60). Change the number of questions and the time moves with it at the same rate; change the
  time and that new rate is remembered for the next change. Both clamp to the limits above.
- The chosen count/time drive the test; the facts tiles at the top update live. A part-paper attempt
  in progress resumes at the same count on reload (`begin()` re-slices to `old.count`, now for every non-custom page).
- CSS: `.cbt-plan`, `.cbt-numrow`, `.cbt-unit` in `assets/site.css` (reuses the build page's number +
  slider look; slider is `tabindex="-1"`/`aria-hidden`, the number box is the real control).

## State PSC and UP Assistant Professor — publication approved (2026-11-11)

- The owner requested a State PSC hub following the UP PGT design, with only UP Assistant Professor active. The previous general State PSC placeholder is replaced by the hub. Its featured card opens `/exams/state-psc/up-assistant-professor/`.
- The UP Assistant Professor page shows five owner-specified resource cards: Download Syllabus, Paper 2 English Literature MCQs, Paper 2 English Literature Mock Tests, Paper 2 Study Notes and Paper 1 GK. Each card opens a noindex Coming soon page; no syllabus, notes, questions or test content was supplied.
- The default footer and existing site navigation remain. The owner explicitly asked to make PR #40 (`feat/state-psc-up-assistant-professor`) live on 2026-11-11; merging it to `main` triggers Cloudflare Pages publication. Visual and route checks are in `docs/state-psc-up-assistant-professor/`.

## Ready-made avatars for profiles and reviews (BUILT on the branch, 2026-11-11)

The owner chose ready-made avatars (not photo uploads) so there is no storage and no image
moderation. A student picks one of 10 character avatars; the choice shows on their review.
**The default is a neutral graduation cap** (`assets/avatars/default.svg`) — everyone who does not
choose shows this, stored as `avatar_id = null` (owner, 2026-11-11: "a9 tumhara graduate cap, usko
default").

- **Avatars = the owner's own art:** 10 character SVGs supplied by the owner (AK-Explained-Avatars.zip),
  installed as `assets/avatars/a1.svg`..`a10.svg` in the preview's reading order:
  a1 Male Student, a2 Male Class Clown, a3 Male Macho Man, a4 Male Scientist, a5 Male Professor,
  a6 Female Reader, a7 Female Teacher, a8 Female Scientist, a9 Female Professor, a10 Female Class Clown.
- **Default avatar:** `assets/avatars/default.svg` — a gold tile with a white graduation cap,
  gender-neutral. Shown wherever `avatar_id` is null. To change the default, replace that one file.
- **Shared helper `assets/avatars.js`** (`window.akAvatars`: `ids`, `defaultUrl`, `isValid`, `url`
  (null/invalid → default.svg), `buildPicker`). The picker's first tile is the default (graduation
  cap, `data-av=""`), then the 10 characters; picking it stores null. No uploads, no Supabase Storage
  (0 buckets), nothing to moderate.
- **Home section:** the "What Our Students Say" heading and intro are centred (`#reviews .sechead`
  rules in `site.css`); the intro is one line ("Log in and share how the notes and quizzes have helped
  you."); the carousel auto-advances one card every 7 seconds (`home.js`), only when there are more
  reviews than fit. The "Write a review" button sits in a centred thin pill strip (`.rvcta` in
  `site.css`): a pen icon + the button, no text, hugging the button's size.
- **Where it is chosen (owner's three places):**
  1. **New user, at signup** — the "Choose your path" screen (`#pathAvatars` in `login/index.html`,
     built in `assets/login.js` `buildPath`) now has a "Choose your picture" picker; the choice is
     saved to `profiles.avatar_id` in `commit()` (both Save and Skip). The default (graduation cap) tile is pre-selected.
  2. **Later, on the profile** — `/account/` "Your picture" card (`assets/account.js` `loadAvatar`)
     saves `profiles.avatar_id`.
  3. **On the review form** — `/write-a-review/` shows the picker (prefilled from the profile); the
     choice is snapshotted onto the review at submit and written back to the profile. A non-chooser's
     review stores null, so the graduation-cap default shows.
- **Storage:** `profiles.avatar_id` (existing) + `public.reviews.avatar_id` (migration
  `20261111130000_reviews_add_avatar_id.sql`; applied live; check `^a[0-9]{1,2}$`). The home carousel
  reads `avatar_id` and shows the chosen avatar, else the graduation-cap default.
- **Privacy:** `/privacy/` says a chosen ready-made avatar (never an uploaded photo) may be stored and
  shown.
- **Tested:** ALTER on throwaway local Postgres (valid/null accepted, junk rejected, idempotent).
  Build clean (246 files); link check clean. Playwright: 14/14 (picker = default tile + 10,
  url(null)→default.svg, home shows the cap for a null avatar, centred heading, review form
  default-submits null and pick-a3 submits a3, login signup step renders the picker with the default
  tile selected) plus the 15 earlier review checks.
- **Header + dashboard avatar (done, 2026-11-11):** the avatar shows next to the name in the header
  auth control (desktop side-nav `#navAuthLink` — the person icon is hidden when logged in; mobile
  topbar `.topauth`) and on `/dashboard/` (the top-bar profile button `#dashUser` and the hero
  greeting `.dashhero-ava`). `auth.js` fetches `avatar_id` with the name, caches it (`ak:avatar`),
  exposes `window.akAuth.avatarUrl(id)`, and paints every `[data-auth-avatar]` img; `dashboard.js`
  uses the same helper. Note: a global `img{display:block}` overrides the `hidden` attribute, so the
  avatar imgs are hidden with an explicit `.topauth-av[hidden],.navauth-av[hidden]{display:none}`.
- **Still open (easy follow-up if wanted):** the review keeps the avatar snapshotted at submit
  (changing the profile avatar later does not change an already-posted review, because a student has
  no client UPDATE on reviews).



## Student Reviews — login-gated, auto-live (BUILT on the branch, 2026-11-11)

Built on the feature branch and tested; **live table is in Supabase already** (the migration was
applied via the connector), and the site code is **live on `main`** (owner said "live kar do", 2026-11-11).

**What is live now vs. on the branch:**
- **Supabase (live):** `public.reviews` table + RLS created on the project via `apply_migration`
  (migration `20261111120000_add_reviews.sql`). Read-back confirmed: RLS on; `anon` has SELECT (visible
  rows only, by policy) and no INSERT; `authenticated` has INSERT, no UPDATE/DELETE; policies
  `reviews_insert_own`, `reviews_own_read`, `reviews_public_read`; 0 rows. Security advisors show only
  the two pre-existing warnings (leaderboard function, leaked-password) — no new finding.
- **Site code (branch, not `main`):** `/write-a-review/` turned on (ignore line removed); login-gated
  form writing to Supabase (`assets/review-form.js`); home carousel reads visible rows from Supabase
  (`assets/home.js`), empty state is a "Be the first" invite + link; home section lede + "Write a
  review" button; `/privacy/` updated; wording changed from "approved before shown" to auto-live; the
  old `assets/reviews.json` + Pages CMS "Student Reviews" collection retired.
- **Tested:** migration on a throwaway local Postgres with auth shims (insert-own ok, second review
  blocked by the one-per-user unique, cross-user insert refused by RLS, anon sees only visible, hide
  works, clients cannot update/delete, idempotent). `npx @11ty/eleventy` builds clean (246 files);
  internal link check clean (only pre-existing runtime-template placeholders remain). Playwright (Supabase
  mocked): 15/15 — guest gate, home renders reviews, empty invite, logged-in submit → live, name
  prefill, insert payload, already-reviewed state, duplicate (23505) handled.

**To remove a review (owner side only):** `update public.reviews set visible = false where id = '…';`
to hide, or `delete from public.reviews where id = '…';` to remove. Only for inappropriate language;
a low-star review is kept.

**Decision (owner, 2026-11-09, unchanged):**
- Reviews are **login-gated**: only a logged-in student can write one (a guest sees a login wall →
  `/login/?next=/write-a-review/`). Reason the owner gave: only serious, real students review, they
  stay authentic, and there is nothing to approve by hand.
- **Auto-live**: a submitted review appears on the site immediately. **No per-review approval step** —
  the owner does not want to open Pages CMS for each review.
- **Moderation by exception only**: the owner removes a review, or asks Claude to remove it via the
  Supabase connector. A **low-star review is NOT a reason to remove** — those are kept. **Delete only
  when a review uses inappropriate language.**
- **One review per student** (anti-spam).

**Honest caveat to carry into the build:** _(corrected 2026-11-11: this used to say "Confirm email is still OFF". It is ON
since 2026-11-03 with Resend SMTP; live check `mailer_autoconfirm = false`.)_ A review needs an email the student has
confirmed, or a Google account, so login is a real wall, though not a perfect one. The one-review-per-user limit and easy
removal are still the safety net.

**How it was built (all done on the branch; file paths for reference):**
1. **Supabase:** new `public.reviews` table (`id`, `user_id default auth.uid()`, `name`, `role`,
   `heading`, `stars`, `body`, `created_at`, `visible boolean default true`). RLS: INSERT authenticated
   with `user_id = auth.uid()` and one row per user; SELECT public only where `visible = true` (anon
   reads visible rows) plus a user's own rows; UPDATE/DELETE owner-only (hide/remove). Migration in
   `supabase/migrations/`, applied via the connector (rule 9), security advisors kept clean (rule 14).
2. **Enable the page:** remove the `write-a-review/**` ignore line in `eleventy.config.js`.
3. **`/write-a-review/`:** gate it like the CBT login flow — a guest sees "Log in to write a review";
   a logged-in student sees the form with the name prefilled from the profile; submit writes a row via
   the vendored supabase-js. It must wait for `window.akAuth` (as `cbt.js` does).
4. **Home carousel:** `assets/home.js` `loadReviews()` reads **visible reviews from Supabase** (the
   publishable key), not `assets/reviews.json`. The empty state becomes "Be the first to share your
   experience" + a link to `/write-a-review/` (not "Coming soon").
5. Keep the shared footer; simple English only (rule 1); **no seeded or fake reviews** (rule 2).
6. **Fix the wording that promises manual approval** so it matches auto-live: the `/write-a-review/`
   page's "He reads and approves it … only then does it appear" note, and any matching About-page line.
   New sense: the review appears once the student posts it, and the owner may remove any that break the
   rules.
7. **Privacy/Terms (rule 10):** state that a logged-in review stores the student's name (shown
   publicly), role, stars and review text, tied to their account, in Supabase — in the same commit.
8. **Old path to decide:** `assets/reviews.json` + the Pages CMS "Student Reviews" collection +
   `assets/review-form.js` (web3forms/WhatsApp). Likely retire, or keep as a manual override; the owner
   has not said.
9. Build clean + link check + browser test (guest wall, logged-in submit, auto-live on home,
   one-per-user, owner delete). Push the branch; `main` only when asked (rule 5).

**Status: LIVE on `main` (merged 2026-11-11). Reviews + ready-made avatars + graduation-cap default + centred heading + 7s carousel are all published to akexplained.com.**
## UP Assistant Professor, Paper 2 Mock Test 1 — login CBT paper (2026-11-11)

- The owner supplied `up_ap_mock_test_1.json` (100 questions, marked verified) for the page `/exams/state-psc/up-assistant-professor/paper-2-mock-tests/`, to be taken in the CBT and only after login. The questions are stored in `public.mcq_papers` as `set_id = up-ap-p2-mock-test-1`, `level = medium` (internal storage slot), `access = login`, `rev = 1`, `setNumber = 1`, visible level name "Full paper". No question file or question-bearing SQL is in this public repository. The owner should keep the uploaded copy.
- What was changed from the supplied file: ids became `up-ap-p2-mock-1-001` to `-100` (the file had plain numbers 1 to 100), `correct_option_id` (0 to 3) was added because the engine reads it, and the duplicate fields `answer`, `answer_index`, `answer_text` and the empty `tags` list were dropped to keep each load statement small. Every other field is kept as supplied (`question`, `options`, `explanation`, `topicId`, `periodId`, `unit`, `unit_title`, `source_ref`, `difficulty`, `type`).
- Structure checks: 100 distinct ids and stems, 4 distinct options each, letter, index and text of every answer agree, every `topicId` is in the master reference and every `periodId` is a `period` node. 23 questions (units V, VI and IX) carry no `periodId` in the supplied file, so none was invented. Facts were not rechecked (owner: verified). Things that stood out and were left as supplied: 60 of the 100 right answers are option B; question 66 reads "how Do the two ships" (capital D); question 74 has the lowercase name 'seeta' in option C.
- Live read-back: 100 questions, `access = login`, `rev = 1`, fingerprint `1c6ac32e4088624090e8749c69462ae8` (md5 over id, question, options, answer, explanation, topic, period, unit, unit title, source ref, difficulty and type), equal to the source file. A data load changes no schema.
- Pages: the Mock Tests card on `/exams/state-psc/up-assistant-professor/` now says "Open"; its hub shows a padlock for guests (login then back to the test) and Start for signed-in students. `test-1/` and `test-1/review/` use the shared CBT with `data-gated`. `assets/cbt.js` got three optional attributes (`data-exam-home`, `data-exam-home-label`, `data-exam-index-label`) so the result page links to the right exam; UP PGT pages are unchanged. Browser test (Playwright, Supabase mocked): guest sees the lock and no question text; signed-in student starts, answers all 100, submits (score 60/100 for all-B, as expected), and the review shows every question and explanation, with no console errors.
- Only this one test exists; no other numbers, counts or dates were supplied, so none are shown.

## UP PGT Mock Test 8 — login CBT paper (2026-11-09)

- The owner supplied `PGT_batch_8.json` with 90 verified questions for Test 8, available only after login. The private paper preserves every question object and adds the same CBT metadata as Tests 6–7. It is stored in `public.mcq_papers` with `set_id = up-pgt-mock-test-8`, `level = medium` (internal storage slot), `access = login`, `rev = 1`, `setNumber = 8`, and visible level name “Full paper.” No question file or question-bearing SQL is in this public repository. The owner should keep the uploaded copy.
- Structural checks found 90 distinct IDs and stems, valid options and answer indexes, valid topic tags, and no public ID/text collisions. The 43 literature questions carry valid period tags; the other 47 cover general grammar, linguistics, literary terms or criticism and have no period tag in the supplied file. No literary period was invented for them. Facts were not rechecked. Live read-back returned 90 questions and fingerprint `f8670dbf37e7ee80b96c54d07739dbbb`, matching the source paper. RLS and grants still restrict login rows to authenticated students, with no new security-advisor warning.
- Guests see the login lock on the hub and the login prompt on the test; signed-in students see Start. Test and review use the existing gated CBT and result layout. Tests 1–5 remain public, Tests 6–8 are login-only, and Tests 9–60 remain Coming soon.

## UP PGT Mock Test 7 — login CBT paper (2026-11-09)

- The owner supplied `PGT_batch_7.json` with 90 verified questions for Test 7, available only after login. Question objects were preserved in a private paper and loaded into `public.mcq_papers` as `set_id = up-pgt-mock-test-7`, `level = medium` (internal storage slot), `access = login`, `rev = 1`; the visible level name is “Full paper.” No question file or question-bearing SQL is in this public repository. The owner should retain the uploaded copy.
- Structural checks found 90 distinct IDs and stems, valid options, answer indexes and topic/period tags, with no public ID collisions. Facts were not rechecked. Live read-back returned 90 questions and fingerprint `faebb4a9d31ff3578209d2f6a2414137`, matching the source paper.
- The hub gives guests a lock that goes to login and back to Test 7; signed-in students see Start. The test and review use the existing gated CBT/result flow. Tests 1–5 remain public, Tests 6 and 8 remain login-only, and Tests 9–60 remain Coming soon.

## UP PGT Mock Test actions — corrected (2026-11-09)

- The owner reported that a signed-in student saw both the lock and Start on Test 6. The lock's `display:inline-flex` overrode the browser's default `[hidden]` style outside the Anglo-Norman hub. The Mock Tests card now explicitly hides `[hidden]` actions, and the lock begins hidden until auth resolves. Signed-in students see only Start; guests see only the lock on Test 6.
- Tests 1–5 now show a Start button for both guests and signed-in students. The test access rules and question storage are unchanged.

## UP PGT Mock Test 6 — login CBT paper (2026-11-09)

- The owner supplied `PGT_batch_6.json` with 90 verified questions for Test 6, available only to logged-in students. Question objects were preserved in a private paper and loaded into `public.mcq_papers` as `set_id = up-pgt-mock-test-6`, `level = medium` (an internal storage slot), `access = login`, `rev = 1`; the visible level name is “Full paper.” No question file or question-bearing SQL is committed to this public repository. The owner should retain their uploaded copy.
- Structural checks passed (90 distinct IDs and stems, four options per question, answer indexes, topic and period tags, no public ID collisions). Factual answers were not rechecked. Live read-back returned 90 questions and fingerprint `4ec64a75fa99ee696b1b4de588b579c3`, matching the source paper. RLS is enabled, `anon` has no SELECT grant, authenticated users do, and the existing `mcq_papers_login_read` policy covers login rows. Security advisors have only the two previously recorded warnings (leaderboard function and leaked-password protection).
- The Mock Tests hub places a lock button in Test 6's action slot for guests; it opens `/login/?next=%2Fexams%2Fpgt%2Fup-pgt%2Fmock-tests%2Ftest-6%2F`. Signed-in students see Start. The test and review use the shared CBT result layout with `data-gated`; Tests 1–5 stay public and 7–60 stay Coming soon.

## UP PGT Mock Test 5 — free CBT paper (2026-11-09)

- The owner supplied `PGT_batch_5.json` with 90 verified questions for Test 5, free without login. The public paper preserves every question object and adds only CBT metadata. Structural checks covered options, answer indexes, unique IDs, and topic/period tags; factual answers were not rechecked.
- The Mock Tests index marks Tests 1–5 free. `/exams/pgt/up-pgt/mock-tests/test-5/` uses the shared CBT and result layout, with answer review at `/test-5/review/`. Tests 6–60 remain Coming soon and noindex.

## UP PGT Mock Test 4 — free CBT paper (2026-11-09)

- The owner supplied `PGT_batch_4.json` with 90 verified questions for Test 4, free without login. All question objects are unchanged in the public paper; only CBT metadata was added. Structural checks covered options, answers, unique IDs and topic/period tags; factual answers were not rechecked.
- The Mock Tests index marks Tests 1–4 free. `/exams/pgt/up-pgt/mock-tests/test-4/` uses the shared CBT and result layout, with answer review at `/test-4/review/`. Tests 5–60 remain Coming soon and noindex.

## UP PGT Mock Test 3 — free CBT paper (2026-11-09)

- The owner supplied `PGT_batch_3_tagged.json` with 90 verified questions and requested Mock Test 3 outside login. The question objects are unchanged in the public JSON paper; only the CBT wrapper metadata was added. Structural and build checks were run without repeating fact review.
- The Mock Tests index marks Tests 1–3 free, and `/exams/pgt/up-pgt/mock-tests/test-3/` uses the shared CBT layout with a review route at `/test-3/review/`. Tests 4–60 remain Coming soon and noindex. The source change was prepared on `feat/up-pgt-mock-test-3` for publication through `main`.

## UP PGT Mock Test 1 — free CBT paper (2026-11-08)

- The owner supplied `paper_01.json` with 90 verified questions and requested Mock Test 1 for everyone without login. The question objects are preserved exactly; a CBT paper wrapper supplies only the test metadata. Structural checks passed, including unique IDs, four options and valid answers, and existing topic/period tags. No fact review was repeated.
- At that publication, the Mock Tests index marked only Test 1 available. `/exams/pgt/up-pgt/mock-tests/test-1/` loads `/assets/questions/up-pgt-mock-test-1.json` directly, without the login gate, and its review is at `/test-1/review/`.
- Owner correction: use the existing CBT result page, not a different scoreboard. The test and review now extend the same `mcq-page.njk` layout as the existing MCQ tests, through `up-pgt-cbt.njk`. Submission uses the same `showResult()` components and order (score, optional account prompt, analysis, actions, score scale and reading/next links) on the test URL. Only exam-specific wording and links differ; no separate result route or engine exists. Placeholder pages keep the PGT layout.

## UP PGT Mock Tests index — on main (2026-11-08)

- The owner asked for a 60-test page like the UP PGT MCQ day index. The Mock Tests card now opens six expandable groups of ten numbered tests, using the same compact illustrated header and shared footer. Every card and individual test route says Coming soon; no test questions or other details were supplied.
- The 60 test destinations are noindex until content is available. The owner asked to make this page live on 2026-11-08; PR #25 (`feat/up-pgt-mock-tests`) was merged to `main` as `c76e802`, which triggers Cloudflare Pages publication. Visual and route checks are in `docs/up-pgt-mock-tests/`.

## UP PGT MCQ day index — on main (2026-11-08)

- The owner selected the professional MCQ press design: a right-side quiz machine illustration in the existing compact hero, with live `UP PGT` / `English MCQs` text on the left. The MCQ card leads to a day index with six expandable groups of ten day links, all 60 present on one page. Every day says Coming soon; no topic is assigned until its questions are uploaded, as the owner instructed.
- Each day opens a noindex Coming soon page because MCQ questions were not supplied. All other UP PGT resource pages and the shared default footer remain. The owner explicitly asked to make this revised page live on 2026-11-08. PR #24 (`feat/up-pgt-mcq-days`) was merged to `main` as `695b83c`; Cloudflare Pages publishes `main`.
- Screenshots, responsive measurements, route checks and design QA evidence are in `docs/up-pgt-mcq-days/`.

## UP PGT card scale — publication approved (2026-11-07)

- The owner asked whether the new UP PGT page matches other pages and requested a fix if it does not. Current-run browser measurements found that the hero heading and 22px content insets already match, while the four resource titles (24.8px desktop, 20px phone), helper text and icons were larger than the PGT/NET card scale.
- The owner explicitly said “live kr do” for PR #23 (`feat/up-pgt-card-scale`). Merging it into `main` triggers Cloudflare Pages publication. The correction sets resource titles to 16.96px, helper/status text to 14.72px and icons to 34px; it also aligns card padding, gap, border and featured phone title with the PGT hub. Visual captures and measured before/after values are in `docs/up-pgt-card-scale/`.

## UP PGT resource cards — publication approved (2026-11-07)

- The owner selected an image proposal for five UP PGT resources: Complete course in 60 days, Download Syllabus, MCQs, Mock Tests and PYQs. `/exams/pgt/up-pgt/` now uses that composition: one featured course card and a two-column resource grid, with the existing faded header and shared footer. On phones the four resources stack in one column.
- No course, official syllabus file or question banks were supplied for these resources. Each card opens a clearly marked Coming soon route that is excluded from search indexing. The existing English study guidance moved intact to `/exams/pgt/up-pgt/study-guide/` and stays linked from the card page and placeholder pages. The study guide remains explicitly general, not an official UP PGT syllabus.
- The owner explicitly said “live kar do” for PR #22 (`feat/up-pgt-resource-cards`). Merging it into `main` triggers Cloudflare Pages publication. Screenshots, responsive measurements and design comparison are in `docs/up-pgt-cards/`.

## UP PGT detail header — publication approved (2026-11-07)

- The owner asked to carry the PGT hub's illustrated header onto `/exams/pgt/up-pgt/`, with a fade that signals a subpage. The detail page reuses the hub illustration and live text placement, at 58% image opacity and a shorter desktop height. Its breadcrumb, separate back link, four study sections and shared footer remain.
- The owner explicitly said “live kar do” for PR #21 (`feat/up-pgt-faded-hero`); merging that PR into `main` triggers Cloudflare Pages publication. Eleventy build and 7,556 internal references pass. Browser checks at 320, 390, 768, 1024 and 1440px found contained text, no overflow or console errors, and the shared footer. The back link opens the PGT hub. Evidence: `docs/up-pgt-hero/`.

## Anglo-Norman Set 2 — login set, merged to main (2026-11-07)

- The owner supplied 50 medium and 50 hard questions for the planned "Poetry and romance" Set 2, chose login access, and said the facts are verified. No fact or near-duplicate review was repeated. The files incorrectly said `middle-english-set-1`; only `setId`, `age`, `ageName`, `setNumber` and the 100 question IDs were changed in private scratch copies to `anglo-norman-set-2`. The question text, options, answer indices, explanations, tags, citations and five passage records stayed exactly as supplied. The corrected files and load SQL are not in the public repository; the owner should retain copies of the uploads.
- Both papers are in `public.mcq_papers` with `access = login` and `rev = 1`. Full JSON body hashes matched the local PostgreSQL test: hard `a113bfb89b5d5006b02f5a154fb9214e`, medium `69765a0e8599d7f598607db5ba250146`. Question fingerprints matched too: hard `8761753d84bb77d7f5411ae25064c58b`, medium `b73916e298a1c9390caba70136683774`. Each has 50 questions; hard has three passages and medium has two. The five existing Old English gated rows' hashes did not change.
- Validator: zero errors, 54 advisory warnings (mostly long stems; no corrections because the owner marked content verified). The loader checked IDs, tags, registry levels and public-question collisions. Its four SQL chunks were tested twice in local PGlite with no duplicates; guest read and student write were blocked, authenticated read succeeded. Live read-back confirms RLS on, no `anon` SELECT grant, authenticated SELECT only, and the existing login policy. Security advisors have the same two pre-existing warnings (leaderboard function and leaked-password protection), with no new finding.
- Eleventy build and topic gate passed; 7,089 internal links/assets resolved. Mocked-auth browser tests passed 386 checks: guest lock and no question fetch, signed-in start and all 50 questions at both levels, passages and line breaks, saved score and review, custom 100-question mix, mobile width, and free Set 1 regression. The owner asked to put Set 2 on the Anglo-Norman page; [PR #19](https://github.com/afsar069/akexplained-site/pull/19) was merged as `82a98e5`. Cloudflare Pages deploys `main`.

## Anglo-Norman Set 1 — free, merged to main (2026-11-07)

- The owner supplied 50 easy and 50 medium questions and explicitly chose free access without login. Both public files are in `assets/questions/`; no Supabase load or access rule change was needed. Set 1 is live in the registry on `main`; Set 2 is now login-only and Set 3 stays planned. The MCQ age card opens the hub, and guest visitors can start either Set 1 level. The owner approved merging [PR #17](https://github.com/afsar069/akexplained-site/pull/17), which was merged as `d289b0e`.
- The uploads used `middle-english-set-1` as the set ID while the MCQ page uses `anglo-norman`. Only `setId`, `age`, `ageName` and each question ID were changed to match the page; all question text, options, answer indices, explanations, sources and passages were preserved exactly. The Middle English notes link remains correct. Validator: zero errors, 58 advice warnings about length and answer clues. The topic/period build gate passed.
- The existing plan excludes the 1362 Statute of Pleading and later mystery/morality plays from this period. The owner reviewed this mismatch and explicitly chose to keep the uploaded comparative questions unchanged in Set 1. The cited Oxford Companion entries were not attached for independent fact checking; accessible Wikipedia/Gutenberg citations were spot checked. The quiz data is public in Git history once pushed.
- Eleventy build passed, 6,971 internal links and assets resolved. Guest-browser checks passed for the MCQ age card, free Start link, easy/medium test screens, a medium-level passage and the build page. The live website cannot be opened from this cloud session; production is checked through Cloudflare Pages.

## NET header matched to PGT — live (2026-11-07)

- The owner asked for the PGT hub's illustrated header on `/exams/net/`. The NET hub now reuses the exact PGT hero image and its desktop/phone proportions, with NET-specific, selectable HTML text on the illustration's left side. The older text-baked NET banner is no longer displayed. The NET cards, related pages and shared default footer are unchanged.
- The owner explicitly asked to make it live. PR #15 (`feat/net-pgt-hero`) was merged into `main` at `8e77322`, and the Cloudflare Pages check reports a successful deployment.
- Eleventy build and 7,114 internal href/src/srcset references pass; the four `/go/` links resolve through Cloudflare redirects. Browser checks at 320, 390, 768, 1024 and 1440px found a loaded image, contained text, no horizontal overflow or console errors, and the default footer. About and syllabus navigation works. Screenshots and measurements: `docs/net-pgt-hero/`.

## PGT shared-footer correction (2026-11-07)

- After the approved PGT release, the owner pointed out that the default footer must accompany every page. The custom PGT footer was an implementation mistake, not a new site-wide footer choice.
- `_includes/pgt-layout.njk` now uses the shared `site-footer` marker; the existing `syncChrome` transform inserts the complete default footer from `_includes/base.njk` on both `/exams/pgt/` and `/exams/pgt/up-pgt/`. Removed the unused custom footer styles. Recorded the every-page footer rule in `CLAUDE.md`.
- This is a correction to the owner's immediately preceding instruction to merge and publish the PGT page. The rest of the page design stays as approved.
- Build passed. Both routes at 390px and 1440px contain exactly the shared footer, all 24 footer links, visible Privacy/Terms and no overflow or console errors. Desktop pixels above the footer match the approved capture exactly. Evidence: `docs/pgt-footer/`.

## PGT exam hub — production release approved, PR #13 (2026-11-07)

- The owner approved the revised visual in `docs/pgt-hub/reference.png` and asked to build it. `/exams/pgt/` has the illustrated header, one active full-width UP PGT button, ten other state cards and three central cards. All thirteen other destinations say Coming soon and are non-interactive; no extra study/practice sections on the hub.
- UP PGT opens `/exams/pgt/up-pgt/`, retaining the previous general English study guidance without claiming it is an official UP-specific syllabus. All seven literature areas and the preparation method remain. Outdated UPSESSB and cross-board weighting assertions are not repeated as UP facts; UPESSC comes from the owner's list.
- Uses `_includes/pgt-layout.njk`, `_includes/pgt-exam-card.njk`, `_data/pgtExams.json`, `assets/pgt.css`, optimized generated artwork and licensed icons. Existing global navigation, NET pages, quizzes and backend are unchanged.
- Build and browser checks passed at 320, 390, 768, 1024, 1440 and 1920px: keyboard UP navigation, back navigation, mobile menu, local fonts/images, zero overflow, zero console errors and 62 resolved local references. Visual evidence: `docs/pgt-hub/`; latest `design-qa.md` result: passed.
- The owner explicitly instructed "merge karke live kar do now" on 2026-11-07. PR #13 is the release vehicle; merging publishes through the existing Cloudflare Pages main-branch deployment. Deployment results are attached to its merge commit in GitHub checks.
- Phone refinement: the owner approved desktop unchanged and asked for smaller hero text over the left side of the image on phones. Updated only the max-width 760px hero rules. Checked 320–760px text containment and confirmed the 1440px desktop screenshot is pixel-identical to the approved capture. Evidence: `docs/pgt-hub/mobile-top.png`, `mobile-hero-comparison.png`, `mobile-hero-checks.json`. Included in the approved PR #13 release.

## Anglo-Norman MCQ plan — Sets 1 and 2 live (2026-11-07)

- The owner asked for a plan like the Old English one, "Set 1, Set 2, Set 3", with the age prepared from the UGC NET point of view, and left the topics to Claude. The plan is in `_data/mcqSpec.json` (`anglo-norman`: three sets and five hub topics). Set 1 is free; Set 2 is live behind login; Set 3 remains "Coming soon". The hub topic and level filters work.
- Set 1 "Across the whole age" (easy, medium): the Conquest, the three languages, the chroniclers, the poems, the prose, the first plays. Set 2 "Poetry and romance" (medium, hard). Set 3 "Chronicles, religious writing and early drama" (medium, hard). 50 questions per level, so 300 questions in all if every level is filled.
- Where the words come from: the scope line the owner approved for the Daily Anglo-Norman page ("It covers the Norman Conquest and its languages, Wace, Layamon, Marie de France, the Arthurian chronicles, the early romances and the religious prose") and the works named in the 100 Daily questions, plus the Middle English notes. Only works those sources already name are in the meta lines.
- The NET side is **not** checked against the official syllabus text: `ugcnetonline.in` and the NTA site do not resolve from a cloud session. The unit mapping uses only the unit titles already on `/exams/net/syllabus/` (Unit I Drama, Unit II Poetry, Unit V Language). Check it against the official syllabus before calling a set "NET level" (Old English Set 6 carries the extra tag "UGC NET level"; add it only when the files match that pattern).
- The initial plan left out a criticism and scholarship set (the notes say almost nothing on criticism for this age; Old English had one as Set 6). It also excluded later mystery/morality plays and the Statute of Pleading (1362), which fall beyond this page's 1066–1340 period. The owner later approved keeping the supplied Set 1 questions that mention those topics as comparisons; this does not change the planned scope of Sets 2 and 3.
- The hub line "All 150 as one timed test · coming soon" adds the per-level count of each set (3 × 50), as for every age; it is not the number of questions if two levels are filled. Not changed.

## Old English Set 6 — login set, medium and hard (2026-11-07)

- Publication approved: the owner explicitly asked to merge and make [PR #11](https://github.com/afsar069/akexplained-site/pull/11) live on 2026-11-07. Database loading and verification are complete. Merging branch `feat/old-english-set-6-login` into main releases the registry changes through the existing Cloudflare Pages production deployment.
- The owner supplied two files and asked to correct format/rule issues and publish behind login, matching Sets 4 and 5. Set 6 is "Criticism and scholarship": 50 medium questions (the file describes a UGC NET pattern) and 50 hard questions, rev 1. The registry retains its planned title and UGC NET tag, adds medium alongside hard, and enables `live` with `access: login`. No engine or access-policy changes were needed.
- Question files and generated load SQL stayed outside the public repository. Both papers are in `public.mcq_papers`; Set 4 and Set 5 body hashes are unchanged. The complete JSON bodies, including headers, sources, question types and all six passages, were read back and compared exactly with the corrected input files. Tool fingerprints: medium `68c0d7cd544adbaefc43db65e2e23c56`; hard `683b08cb03c167ac25155d05b275636e`.
- Corrections before loading: 31 combination stems said TWO while the existing answer and explanation selected three or four statements; their counts now agree. Two hard stems were broadened to include the existing Leeds appointment and multiple critics they asked about. Two medium topic tags targeted King Alfred as background rather than the scholarly subject; they now use the existing Old English node. Stable IDs, answer indices, options, explanations and passages are unchanged. The validator reports zero errors; remaining advice concerns long stems/options and question marks on list-based questions. Cited Wikipedia articles were spot-checked for the scholarship, editions and translations; the cited user-supplied Oxford Companion pages were not attached, so those pages were not independently verified.
- The generated data load was tested twice in local embedded PostgreSQL (PGlite): full JSON equality and idempotency passed, authenticated reads succeeded, anonymous reads and student writes were denied. Live read-back confirms 100 Set 6 questions, no duplicate question IDs across gated papers, RLS enabled, anonymous SELECT denied and authenticated access read-only. Security advisors have the same two existing warnings (leaderboard function and leaked-password protection); no new finding.
- Browser validation used installed Chromium with Playwright and mocked Supabase: 392 checks passed. Guests see the lock in the Start slot and no question text; members see Start and can take either level. Both 50-question tests preserve every stem, option and referenced passage; deliberate wrong answers produce 48/50, 50 tagged attempt rows and a quiz completion. Review shows all 50 questions and seven passage cards per level. Both levels mix into a 100-question custom test; free Set 1 still works. No browser errors or horizontal overflow at 390/1200 px.
- Eleventy build passed; 6,607 internal link/asset references resolved. No Set 6 question IDs appear in the public build. The generated Anglo-Saxon pool now has 550 MCQ questions plus 100 Daily questions (650 total). A private backup ZIP of the corrected files was prepared for the owner; retain it because session scratch files are temporary. The live website cannot be reached from this environment, so deployment is checked through GitHub/Cloudflare status rather than a live browser session.

## NET compact layout — publication approved (2026-11-07)

- Release: PR #10 (`feat/net-compact-layout`). The owner asked for a thinner hero matching the newly attached wide crop and for NET text, buttons and side margins to match the other site pages, then explicitly approved publication with “live kar do” on 2026-11-07. Cloudflare Pages automatically builds and deploys `main` after the merge.
- The existing banner is displayed in a 14:5 frame with `object-fit: cover` and a 33% vertical focal position. At a 1440 px viewport it is approximately 1168 × 417 px, down from 1168 × 501 px. The original image files are unchanged; title, subtitle, statistics and lower text stay visible.
- `assets/net.css` now follows the shared typography and `.wrap` width: 22 px side padding, 1180 px maximum container, 36.8 px introductory heading, 27.52 px desktop section headings, 16.96 px action titles, 14.72 px helper text and 15.2 px mock-test button text. Paper/resource gaps, row padding, icon sizes and button corners are reduced to the site's normal scale. The related NET pages use the same container and heading scale.
- Verified against Quizzes at 1440 and 1920 px: computed heading/action/helper sizes and content edges match exactly. Viewports 320–2560 px, related pages, crop aspect ratio, image loading and mobile menu pass without overflow or browser errors. Evidence: `docs/net-compact/`; latest report: `design-qa.md`.

## NET preparation hub — publication approved (2026-11-07)

- Release: PR #9 (`feat/net-preparation-hub`). The owner selected the visual in `docs/net-hub/reference.png` and asked for a faithful build on `/exams/net/`, with About UGC-NET and View NET Syllabus available and all other NET hub resources coming soon. The owner explicitly approved publication with “live kar do” on 2026-11-07. Cloudflare Pages automatically builds and deploys `main` after the merge.
- Hub: four resource links, separate Paper 2 and Paper 1 practice sections, a mock-test band, and a full-width, text-only examination overview. The existing supplied banner and shared navigation/footer remain. Icons are licensed Feather plus Tabler's target-arrow; Literata and Source Sans 3 are self-hosted under `assets/fonts/net/` with OFL licenses.
- Available pages: `/exams/net/about/` and `/exams/net/syllabus/`. The latter has ten expandable English units, a Paper 1 outline, and jump links. Exam facts were checked against the official NTA December 2026 bulletin; syllabus unit summaries reuse the previous NET page, with the official UGC syllabus index linked as the source. The signed syllabus PDF links could not be fetched by the research tool; Paper 1 headings were cross-checked with Payyanur College's published UGC syllabus.
- Eight resource-specific coming-soon pages are generated from `_data/netResources.json` through `exams/net/coming-soon.njk`; they are `noindex,follow` and omitted from the sitemap. The existing global quiz pages are unchanged. Do not mark any NET hub resource available until its content exists.
- Implementation: `exams/net/index.njk`, `_includes/net-layout.njk`, `_includes/net-action.njk`, `assets/net.css`, `_data/netResources.json`, `_data/netComingSoon.js`. Do not recreate `exams/net/index.html`: it would collide with the template's output.
- Verification: build passed; all ten action-to-page-to-hub journeys passed; 36 local links resolved; widths 320–2560 px had no overflow; menu, keyboard unit expansion, paper jump links, print, fonts and images passed with no browser errors. Final screenshots and comparison are in `docs/net-hub/`; `design-qa.md` records the visual QA.

## Old English Set 5 — login set, medium only (2026-11-07, branch `claude/confident-sagan-52en96`; NOT on `main` yet)

- **What.** `old-english-set-5`: 50 questions, one level (medium), `access = login`, rev 1. The owner said "login ke andar", so
  rule 15 applied: the questions are rows in `public.mcq_papers` and are NOT in this repo (no question file, no load SQL).
- **Loaded** through the Supabase connector with `make_gated_sql.py --chunk 25` (2 parts) and read back. The table now has
  3 rows (Set 4 easy + medium untouched, Set 5 medium) and 150 distinct question ids. Data only, no schema change.
  Fingerprints that matched the file: tool md5 `573a02257c08df16c878b9978ab54030` (id, question, options, answer, reason, tags),
  plus three extra md5 for what that tool does not cover: passages `56dfefcb89e11a2c3f06c5bd8e60b2c7`, per-question
  `qtype / passageId / src / topic` `8a6f6fcdfb952acfb270014fdb639fc3`, header `937cae5972b03ab220b67197535bc46e`.
  Security advisors afterwards: two warnings, both unrelated to this data load (`public.leaderboard()` is a `SECURITY DEFINER`
  function that signed-in users can call; leaked-password protection is off). No schema was changed, so nothing new could come from this work.
- **Registry** (`_data/mcqSpec.json`, row 5): the owner's earlier plan (title "Terms, dates and sources", meta line, topic `terms`,
  medium, 50) was kept; added `live`, `access: login`, `rev: 1`, `titleCase`, `focus` (the title in lower case) and `lede`.
  The `lede` uses only the file's own `setName` words and level ("kenning, caesura, comitatus, wergild, futhorc, the Danelaw and
  Danegeld, at medium level"); nothing invented. The owner can send other words. `assets/syllabus-british.json` was regenerated by
  the build: Anglo-Saxon MCQ pool 400 to 450.
- **New file format** (from the "complex" MCQ generator): a top-level `passages` list (id, title, attribution, text, src) and, on 5 questions,
  `passageId`; every question has `qtype` (passage, direct, combination, match, chrono); 20 questions have line breaks (`\n`) for
  "List I / List II" and "A. B. C. D."; `topicRead` is `{}`. Two things the engine did not do and now does (`assets/cbt.js`, `assets/site.css`):
  1. **Passages.** Q1, Q2, Q31, Q32 and Q33 say "Read Passage p1/p2 above". `withPassages()` attaches the passage to its questions when a
     paper loads (single set and custom test alike) and `passageHtml()` draws a "Passage p1 · title" card above the question on the
     test screen, the review page and the wrong-answer cards. A file with no `passages` is untouched.
  2. **Line breaks.** `white-space: pre-line` on `.cbt-q`, `.cbt-fcq`, `.cbt-rq`. Older sets have no `\n`, so they look the same.
  `topicRead` is empty, so this set has no per-topic "Read this part of the notes" links (none were supplied; none invented).
- **`validate_mcq.py` does not know this format.** It reports "unknown field(s)" for `id`, `topicId`, `periodId`, `qtype`, `passageId`,
  `passages`, and "topicRead has no anchor" (same open item as rule 13). For a login set `make_gated_sql.py` is the real gate (ids,
  tags in the master, no repeat of a public question) and it passed. The validator's other findings were advice only (no `?` at the
  end of the multi-line stems, long stems).
- **Tested** (real file from the scratchpad, Supabase mocked, built `_site`): 37 of 37 checks. Hub row shows a padlock to a guest (link
  `/login/?next=…`) and only the "Medium" tag; a guest sees "Log in to take this test" and no question or passage text in the page;
  a logged-in student gets Begin, 50 questions, the passage card on exactly Q1, Q2, Q31, Q32, Q33, stems with line breaks (Q7, Q10),
  options in file order, result 48 of 50 for 2 deliberate wrong answers, the review page (50 questions, 5 passage cards), a custom
  test with Set 5 (5 passage questions, each with its passage), and no sideways scroll at 390 px and 1200 px. Free Set 1 and a free custom
  test: 7 of 7 (no passage card, no change). No JS error anywhere. `npx eleventy` is clean. Link check over the built site: 5 targets
  not found, none on an MCQ page (`/go/*` are Cloudflare redirects in `_redirects`; `/assets/topics/NAME.webp` is a placeholder on the Daily page).
- **Facts: spot-checked, not fully verified** (the owner did not say "verified"; the Britannica site did not open from the session, so
  its `src` pages were checked through search results only; the Oxford Companion could not be opened at all). Confirmed from other
  pages: heregeld 1012 to 1051 and the geld kept until 1162 (Q34, Q35); Vercelli Book found in 1822 (Q46); Cynewulf's four signed poems and
  where they are (Q26); Undley bracteate for the `ōs` rune and St Cuthbert's coffin 698 for the double-barred `hægl` (Q27 A, B);
  eight half-marks and 200 shillings (Q15); Sigeric, Ælfric and Æthelweard, £10,000 in 991 and £16,000 in 994 (Q31 to Q33); a foot cut off
  is 50 shillings (Q13); Roman comitatus as a short raiding company and the Germanic retinue (Q18). **Left as supplied, for the owner to
  decide** (nothing was proved wrong): Q13 the "50 sceattas" for pulling hair could not be found in the pages that opened; Q33 names
  Olaf Tryggvason as leader at Maldon, but the Chronicle does not name the Maldon leader (it is the usual scholarly identification, and he is a
  party to the 991 treaty); Q8 "more than six components" (Snorri's own wording is "to the fifth determinant", which is base-word plus five,
  so six elements, but the Oxford Companion page was not seen); Q27 C "fewer than 200 artifacts" was found only on a mirror of an older
  Wikipedia article; Q23 "94-line" was not confirmed (the 29 runes were). Q2, Q14, Q42, Q43 got the validator's "stem may give the answer
  away" advice (a shared word with the right option).
- **The owner should keep their own copy of the file** (the table is the live copy; the scratchpad vanishes).
- **Not done:** nothing on `main`. Merge only at the owner's word (rule 5). Open for the owner: the hub says "six sets" and Set 5 has one level only
  (set 6 is hard only), which the registry already planned.

## NET exam banner — publication approved (2026-11-07)

- Release: PR #5 (`feat/net-header-banner`). The owner approved publishing it to `main` on 2026-11-07. Cloudflare Pages automatically builds and deploys `main` after the merge.
- `/exams/net/` replaces its plain hero with the owner's supplied illustrated NET banner. Three WebP sizes (768, 1168, and 1915 px wide) keep the whole image visible at its natural ratio. At a 1440 px viewport, the banner image is 1168 × 501 px; the old hero was 1168 × 290 px. The mobile layout also shows the original HTML heading and description below the image for readability. Other exam headers and the NET page content are unchanged.
- Owner's follow-up (2026-11-07): remove the faded painting from “What the examination is” immediately below the NET banner, keeping just the existing text on the cream background across the full available page width. NET-only rules in `assets/net.css` remove the container and paragraph width limits, disable that decorative pseudo-element, and remove its reserved mobile bottom space; other pages retain their illustrations. PR #6 holds this follow-up. After the earlier automatic approval review block, the owner explicitly approved production publication with “yes live kar do” on 2026-11-07.
- Build and local browser checks passed at 320–2560 px, including mobile menu, 26 internal links/redirects, print, and no console errors. `design-qa.md` records the visual check and is excluded from public output. Live-site access remains blocked from the cloud session; check the deployment status and ask the owner to view `/exams/net/` after publishing.

## Live on `main` (akexplained.com)
- **Question tagging done.** All 2,000 Daily + 300 Old English MCQ questions carry `topicId` + `periodId`.
  Tracking is verified working end to end (logged-in answers land in `public.attempts`, fully tagged).
- **Topic tree = 1,711 rows, 9 areas.** Built by the migrations under `supabase/migrations/` (owner ran
  them; `select count(*) from public.topics` = 1711). Source of truth: `supabase/data/taxonomy-master-reference.csv`.
- **Security pass closed.** The two `SECURITY DEFINER` trigger functions have `EXECUTE` revoked from
  `anon`/`authenticated` (owner ran `20261103120000_…`; advisors 0028/0029 clear). `ensure_rls` safety
  net captured in `20261103130000_…`.
- **Google sign-in is live** — enabled in Supabase (OAuth client + consent screen in production). The
  button shows on `/login/` on its own.
- **Privacy/Terms are accurate** (accounts, Google, Supabase, Cloudflare; deletion on request).
  `/privacy/` also names **Resend** as the email provider for the sign-up confirmation and password-reset
  emails ("Five outside services"; "no newsletter" line untouched). **"Last updated" is now 4 November 2026**
  on the branch, for the leaderboard section.
- **Account emails are live** (owner, 2026-11-03): custom SMTP via **Resend** is on, **Confirm email is ON**,
  and the owner tested the full reset flow end to end (reset mail arrives, a new password can be set).
  The reset / confirm code (`60cac7e`, `assets/login.js`, `auth.js`) is on `main`.
- **www safety net** in `auth.js` sends `www.` visitors to the bare domain.
- **Login page redesign** (2026-11-06): `/login/` has a focused auth header, a desktop study preview,
  and a desktop gallery of writers from around the world. At widths of 900 px and below, the page
  shows a simple form layout without the two content images. The existing signup, sign-in, reset,
  and Google sign-in flows remain connected. The site's shared side menu stays available on the login
  page (fixed on desktop, hamburger drawer on mobile). On 2026-11-07 the desktop study preview was
  replaced with the owner's English Literature Study Space picture, whose benefits text is part of the image.
  The lower writers gallery was replaced with the owner's full “A World of Literature” banner;
  its heading, subtitle and six named portraits are part of the image. Both images remain hidden on mobile.

## Live since 2026-11-06: the dashboard (v3 layout)
The whole dashboard was merged to `main` at the owner's word on 2026-11-06, so everything described
in the three "Dashboard" blocks below is **now on akexplained.com**, not waiting on a branch:
`/dashboard/`, `/dashboard/ages/`, `/dashboard/topics/`, the top bar, the designed header and the
two header pictures. The name is set in **Playfair Display italic 700** (the owner's pick from five
faces shown on 2026-11-06); changing it means the `.dashhero-name` rule and `dashboard/index.html`'s
font link, both. Still open: the bell has nothing behind it, "Quizzes taken" waits for the
`quiz_runs` SQL (next block), and the other eight journeys have no syllabus.

## Dashboard fixes, 2026-11-06 — LIVE on `main` (merged at the owner's word). BOTH SQL files RUN by the owner (leaderboard and quiz_runs)
Done at the owner's word after a full check of the live dashboard (see the list the owner got in chat):
- **MCQs count in the level and the ages.** An age's pool = Daily questions + live MCQ questions
  (`tools/build-syllabus.js`; MCQ ages are matched to Daily ages by position). Today only Old English has live sets,
  so **Anglo-Saxon is now 400 questions** (100 Daily + 300 MCQ) and needs 240 answered to clear; every other age is
  still 100. It grows by itself when a set goes live. `/dashboard/ages/` shows "Daily quiz x of 100 · MCQ y of 300".
  The Literature banks (`asl-` …) are not in any pool yet; add them to `build-syllabus.js` when they go live.
- **Strengths / Areas to improve**: specific topics only (no whole periods, no "not sorted"), 3+ answers; areas show
  "N more right answers would bring this to 70%" (plain arithmetic on the person's own counts).
- **"Your paths" strip** stacks on a phone (the badge no longer squeezes or touches the link).
- **Quizzes taken is real**: `quiz_runs` (one row per finished quiz). **SQL: `supabase/migrations/20261106120000_add_quiz_runs.sql`
  — RUN by the owner on 2026-11-06 and checked live (read-only): table exists, RLS on, own-rows select + insert policies only,
  anon has no access, signed-in users cannot update or delete, the four checks and the cascade foreign key are in place, 0 rows
  at the time. Security advisors show only the two accepted WARNs (quiz_runs adds none).** The tile says "Quizzes taken" once
  the first finished quiz is on record; before that it says "Questions answered". Not retroactive.
- **Top students shows everyone ranked, up to ten, by POINTS.** **SQL:
  `supabase/migrations/20261106130000_leaderboard_rank_everyone.sql` — RUN by the owner on 2026-11-06 and checked live
  (read-only): the function carries `score`, floor 1, anon cannot execute, advisors show only the two accepted WARNs; the two
  live students read 34 points (58%) and 2 points (23%).** The floor drops from 100 different questions to 1, and the rank is no longer by accuracy alone: **points =
  right answers x accuracy** (= right x right / answered, each question once by its latest answer), so more questions AND
  better accuracy both lift a student and a lucky 1-of-1 is worth 1 point (owner's rule, 2026-11-06). Ties: accuracy, then
  more questions, then earlier start. Cards show rank, name, points and accuracy; `/privacy/` says points and accuracy
  together hint at how many questions a student has answered. If the function ever lacks `score`, the dashboard falls back to the
  accuracy wording.
- **Top students names (found 2026-11-06):** all three live accounts have an EMPTY `profiles.display_name`; their names
  live on the account (`auth.users.raw_user_meta_data`: Google `name`, email sign-up `display_name`), so the board showed
  "Student" for everyone. **SQL: `supabase/migrations/20261106140000_leaderboard_show_account_names.sql`** makes the board use
  profile name, else the account name, else "Student" (never an email). Status: RUN by the owner on 2026-11-06 and checked live
  (read-only): the board now reads "Mehak Nisar" 34 points (58%) and "Afsar khan" 3 points (25%), no email text in the
  answer, keys unchanged, anon cannot execute, advisors show only the two accepted WARNs. Students with zero answers are not on the board
  (no points); the owner then chose to show them at 0 points (next note).
- **Top students includes everyone who has logged in (owner, 2026-11-06): "only the top is shown, so a 0-point student shows
  until ten are above them".** **SQL: `supabase/migrations/20261106150000_leaderboard_include_everyone_logged_in.sql` — the owner
  must run it, AFTER the dashboard code below is live on `main`** (the code shows "No answers yet" for a student with no accuracy;
  the code already on `main` would print "null% correct"). "Logged in" = `auth.users.last_sign_in_at` is set and not deleted. The
  live account "Afsar Test 2" has never signed in (email never confirmed), so it will not appear until it signs in once. Tested on a
  scratch Postgres (answered, all-wrong and no-answer students, never-signed-in and deleted accounts absent, zero-point students fall
  off the top ten, exactly ten rows, anon denied, run twice).
- First real `quiz_runs` row seen live on 2026-11-06 (MCQ, old-english-set-2, easy, 50 questions, 21 answered, 6 right): the
  write path works end to end.
- `/privacy/` and `/terms/` now say quiz completions are kept and the list is on the dashboard (Last updated 6 Nov 2026).
- Tested: 123 dashboard checks and 26 quiz-engine checks in a browser with Supabase mocked; both migrations on a scratch
  Postgres 16 (run twice, RLS own-rows, anon denied, constraints, cascade, ten-student ranking). Security advisors must be
  re-run after the owner applies the SQL (the `leaderboard` WARN is still the accepted one; `quiz_runs` must add none).
- **Left for later (owner's word, 2026-11-06):** the bell (with the owner's own dashboard), the other journeys (only British
  for now), reading progress and exam-wise progress, tile PNGs (nothing to do until the owner has pictures).

## Waiting on a feature branch (the login-layer block below is already merged; kept here for its details)
- **Lock moved into the Start slot (follow-up, 2026-11-07, branch `claude/youthful-brown-vwwtyp`; NOT on `main` yet).** The owner saw the
  padlock before the title (merged in pull request 3) and said again: the lock must be where the Start button is, not in a
  corner. Now: a guest sees a padlock button in the Start slot of a login set (same position and height; checked in a browser,
  right edges equal and heights 43 px = 43 px), a logged-in student sees Start. The title padlock is gone. `/login/?next=…` shows
  one line saying they will come straight back. Returning student: back to the set page. **New student: signs up (or Google),
  sees "Choose your path" (the profile step), then Save or Skip returns to the set page** (this already worked since pull request 3;
  now covered by a test of the email sign-up that the page to come back to is remembered, and of the email link in a new tab).
  Tested on a scratch copy with the real Set 4 files, Supabase mocked: 25 of 25 new checks plus the earlier 21 of 21. Files:
  `age-hub.njk`, `site.css`, `mcq-age.js`, `login/index.html`, `login-page.css`, `login.js`.
- **Lock on login sets, and "login and come back" through every exit** (2026-11-07, branch `claude/youthful-brown-vwwtyp`; NOT on `main` yet).
  Owner's asks: (1) a login set should look locked from outside, a tap on the lock takes a guest straight to the login page;
  (2) after logging in the student lands exactly where they left ("login karke seedha wahin"); (3) write the rule changes down
  so another AI and the next session can carry on.
  - **Lock:** `quizzes/mcq/_templates/age-hub.njk` (padlock link before the title of a login set, `data-guest-only`, so a
    logged-in student does not see it), `.agehub-lock` in `assets/site.css`. Link: `/login/?next=%2Fquizzes%2Fmcq%2F<age>%2Fset-<n>%2F`.
    The text tag "Login needed" stays removed. The "Build your own test" page still says "Needs a free login" (not asked to change).
  - **Come back:** `assets/login.js`: `?next=` is kept in `localStorage` (`ak:next`) for one hour (survives Google and an email link
    opened in a new tab); all ten exits go through `goAfterLogin()`: password sign-in, already logged in, Google (new and returning),
    email-confirm landing, "Choose your path" Save and Skip, new password. A plain visit to `/login/` drops an old `next`. Only
    same-site paths are accepted. The email-confirm redirect URL is untouched.
  - **Tested** (scratch copy of the site, real Set 4 files, Supabase mocked): 18 of 18 new checks (lock shows to a guest only and
    only on Set 4; plain-words label; tap size 32 px on a phone and no sideways scroll; click goes to `/login/?next=…`; returns to
    the set page after password sign-in, Google (has a path and new person), email link in a new tab, password reset; a 2-hour-old
    `next` and a plain visit are ignored) plus the earlier 21 of 21.
  - **Notes for other AIs:** `AGENTS.md` (new, one page) and `CLAUDE.md` (top pointer; rule 5 has the merge steps; rule 7 the
    "owner says verified" exception; rule 14 what the session cannot reach; rule 15 the lock and the return rule).
    `tools/mcq-skill/README.md` has a login-set section. Not checked on the live site (the session cannot open it).
- **Login layer for MCQ sets** (2026-11-07; MERGED to `main` at the owner's word the same day, pull request 1, merge commit `191c802`, so it publishes to akexplained.com once Cloudflare has built it; the session cannot reach akexplained.com, so the live page was not checked by Claude). Owner's decisions (rule 15):
  free sets stay open (the 300 Old English MCQs and any set the owner calls free); a set the owner calls "login" is kept in the
  database, readable only by logged-in students; paid comes later (the owner picks which sets, and a promo code can give the
  paid pass for free); big PDFs will go to R2 (nothing built). **Claude now runs the SQL itself** (rules 9 and 14 changed).
  - **Database (LIVE, applied with the connector on 2026-11-07):** `supabase/migrations/20261107120000_add_mcq_papers.sql`.
    Read back live: table `mcq_papers` exists with 0 rows, RLS on, one policy (`mcq_papers_login_read`, SELECT, authenticated),
    only `authenticated: SELECT` granted. Security advisors: no new finding (still only `leaderboard` and leaked-password
    protection, both older). Tested first on a scratch Postgres 16: run twice, anon denied, logged-in reads only `login` rows,
    `paid` rows invisible, no write from a client, wrong-shape body refused.
  - **Code (now on `main`):** `assets/cbt.js` (reads a login set from the table; guests see "Log in to take this test"),
    `assets/login.js` (`?next=` returns a returning person to the page; same-site paths only), `_data/mcqAges.js` (`access`,
    `rev`, build stops on `"paid"`), the five MCQ templates (`data-gated`), `tools/build-syllabus.js`
    (a login set counts `count x levels`), `tools/mcq-skill/make_gated_sql.py` (checks the files, writes the load SQL).
  - **Text:** About, Privacy (Last updated 7 Nov 2026) and Terms (Accounts) now say "some MCQ sets ask you to log in first".
    They went live in the same merge as Set 4, so they are true. `/terms/` and `/contact/` still say "no paid tier",
    which stays true until paid is built.
  - **Tested** (scratch site with a fake login set, Supabase mocked, never published): guest sees the login screen, no
    question request and no question text; logged-in student gets the test; a missing row gives the "did not load" screen;
    free sets and custom tests of free sets are unchanged; custom test with a login set; `?next=` return and the refusal
    of `https://`, `//`, `/\` and `javascript:` targets; hub and build pages have no JS error. One real bug was found by this
    test and fixed: `cbt.js` runs before `auth.js`, so it now waits for `window.akAuth`.
  - **FIRST LOGIN SET LOADED (2026-11-07): Old English Set 4, easy + medium, 50 + 50 questions, access `login`, rev 1.**
    The owner sent files named `old-english-set-3-*`, which clashed with live free Set 3 (same `setId`, same 100 ids; the
    question text was different, a second bank on the same topics). At the owner's word ("this is set 4; the questions are
    verified, overlaps are fine") only `setId`, `setNumber` and the ids were renamed to `old-english-set-4` / `-e-NN` / `-m-NN`
    in a scratchpad copy (checked: nothing else changed). Loaded with `make_gated_sql.py --chunk 25` (4 parts) through the
    connector and read back: easy md5 `d42b150e3b43125c68e285840d6644ce`, medium md5 `4443e3e167bdedd7dc441c1f99923f66`, both
    equal to what the tool computed from the files; 100 distinct ids; policy and grants unchanged; advisors unchanged. The
    question files and load SQL are NOT in the repo. The registry row (hub text taken from the owner's own `setName` and
    topic names, nothing invented) is in `_data/mcqSpec.json`; the owner's earlier plan for row 4, "Manuscripts and survival"
    (meta "50 questions &middot; the four codices, the Ruthwell Cross, Sutton Hoo, the 1731 fire", topic `manuscripts`, levels
    medium and hard, 50 questions), was replaced by it and is kept here so it is not lost; re-add it as a new set number
    when the owner wants it (the hub text says "six sets" in four places, so a seventh row means editing those). The hub's
    "Manuscripts and survival" topic option now matches no set. The owner did not re-check facts (they are verified by
    the owner); the loader's own checks passed. Open for the owner: Set 3 and Set 4 both cover prose and its writers.
    Browser-tested against the real files (Supabase mocked) 21 of 21.
  - **Not done / next (after Set 4):** the paid layer (entitlements, promo codes, gateway) is not built; the owner will
    choose which sets become paid. Point 7 of the owner's message of 2026-11-07 was empty. The branch was merged on
    2026-11-07 (Set 4 and the About / Privacy / Terms text went live together). Still to check by the owner on the live
    site: the hub row of Set 4 has no "Login needed" tag (removed at the owner's word on 2026-11-07; login is asked only after Start); Set 4 shows "Log in to take this test" when logged out and the test
    when logged in; `/privacy/` says "Last updated: 7 November 2026".
- **"Choose your path" screen redesigned** (2026-11-07, branch `claude/fervent-wozniak-pz99op`; published to `main` at the owner's word the same day; the owner sent a
  screenshot of `/login/?path=1`). Causes found: `login-page.css` had `.pathscreen{padding:0}` while the card border stayed, so text
  touched the border; the big heading above still said "Welcome back"; `site.css` `section{padding:40px 0}` added 40px above and below
  every path group; "Coming soon" rows were taller and louder than the rows you can pick; and the Literature Journey sat at the very
  bottom under fourteen rows. Now (`login/index.html`, `assets/login-page.css`, `assets/login.js`; CSS is all under `.login-page`):
  heading says "Choose your path" (`openPath` sets it and adds `is-path`); no outer card; pickable rows first in each group, then
  one small "Coming soon" label with quiet rows (the per-row tag stays for screen readers); a group with something pickable comes before
  a group where everything is "Coming soon" (rule is in `render()`, follows the `exams` table, nothing typed per row); picked rows are
  highlighted (`is-on`); Save / Skip stay at the bottom of the screen while the list scrolls. Behaviour is unchanged (same save, same
  Notify, same redirect to `/dashboard/`). Tested in a browser with a mocked session and exams list (the real database is not reachable
  from the session): selection, Main tag, Save payload, Notify, empty Save, logged-out visit. Not seen against the live `exams` table.
- **MCQ page top strips fixed** (2026-11-07, branch `claude/fervent-wozniak-pz99op`; published to `main` at the owner's word the same day). Owner's two asks on `/quizzes/mcq/`:
  1. **"Carry On Where You Left"** led nowhere: "Continue" opened the age hub and "N You Got Wrong" opened
     `/quizzes/mcq/build/?only=wrong`, which 404s. Now (`assets/mcq.js`, no HTML change): Continue opens the
     running test itself (`/quizzes/mcq/<age>/set-<n>/?n=<count>`; the engine resumes only when `?n=` equals the saved
     count) and the wrong row opens the finished test with the most wrong answers (`…/set-<n>/?only=wrong`).
     A row appears only when its page can do that (a test whose clock ran out is not offered). Age and set come
     from the shape of the key (`<age>-set-<n>` / `<age>-custom`), the age name from its card, so a new live age needs
     no edit here (the old `AGE_NAMES` list is gone; it knew only 12 slugs, several of them not real ones).
     Not checked: an attempt saved before a question file's `rev` was raised is not detected here (the engine
     ignores it; the page would show its fresh start screen).
  2. **"Not Sure Where To Begin?"** now goes to `/login/?path=1` (owner's call; it used to go to `/quizzes/daily/`).
     Logged out: the login page. Logged in: straight to "Choose your path" (same link as "Change paths" on
     `/account/`). Strip text and button ("Choose Your Path") rewritten to match. Not browser-tested while logged
     in (Supabase is not reachable from the session); that screen is the existing `?path=1` behaviour.
  The Carry On strip's second line "Sign in later and it will follow you to your phone" promised something that is
  not built (guest answers are not moved to the account, rule 13; this strip reads only this browser). Owner said
  "write what is true" (2026-11-07): the line is now just "Kept on this device only." Bring the promise back only
  when the strip really reads from the account.
- **Dashboard v1 at `/dashboard/`** — on `claude/zen-hamilton-41vw9q`, **NOT on `main`** (the owner wants to see
  it first). Read-only; no migration, no new table or column. Files: `dashboard/index.html`,
  `assets/dashboard.js`, a "Dashboard" block at the end of the account section of `assets/site.css`, a
  logged-in-only "My Dashboard" menu item (`data-auth-only`, in `_includes/base.njk`, `index.html`, `404.html`,
  shown by `auth.js`), and a "Your progress" card on `/account/`. Shows, from the user's own `attempts` only:
  totals (labelled "Questions answered (including repeats)": every answer counts, a repeat counts again),
  answers today (visitor's calendar day) and in the last 7 days (rolling), by period and by topic (names
  from `topics`, never raw ids), and the paths picked (`user_exams`). Logged out: a "Sign in to see your
  progress" panel (login has no "return to" setting, so it lands on `/account/`). New user: an empty state
  with links into the quizzes. Sections are entries in a list in `dashboard.js` (`addSection({ id, order,
  title, needs, render })`), so a new section is an addition, not a rewrite.
  **Deliberately NOT shown** (the computation does not exist; `exam_topics` has 0 rows): mastery or level
  ladders, decay, a suggested next step, knowledge or exam-readiness meters, exam-wise progress. Do not
  approximate them.
  Tested in a browser with Supabase mocked (44 checks: totals, today / 7-day counts, names, empty, logged
  out, errors, paging with 2,350 rows and with a 500-row server cap, the 10,000-row safety cap, mobile
  width). Not yet seen against the live database from the browser; the owner reviews it before any merge.

- **Dashboard v2 (full) pass** — on `claude/compassionate-franklin-ypvye1`, **NOT yet on `main`** (owner's call).
  The owner (2026-11-04) asked for the full set of features *with working computations* on `/dashboard/`, and
  to change rule 8/10 so levels/rank/streak/strengths/areas are allowed now. Built, still read-only:
  - **Welcome hero** with the person's name ("Welcome back, <name>"; first-timer "Welcome, <name>"; main path).
  - **Your overall progress** (KPIs): Questions attempted / Correct answers / Accuracy.
  - **Your level in English literature** (owner's model, 2026-11-04, confirmed): **British literature = the
    20 Daily ages, each an equal 5%** (20×5 = 100%). An age is **cleared** when the learner has covered ≥60%
    of its questions **and** answered ≥60% of those right (each question once, by latest answer). Five stages
    (Beginner→Master), one per 20% band = 4 cleared ages each. Per-age denominators + the id prefix come from
    **`assets/syllabus-british.json`, generated at build** (`tools/build-syllabus.js`, called from
    `eleventy.config.js`; fails the build if an age's ids don't share one prefix). Grouped by **question_id
    prefix** (`as-`,`rn-`,`nc-`…), NOT period_id — Renaissance/Neoclassical tag to sub-age nodes, so only the
    prefix is a clean per-age key (each age = 100 Daily questions today). Card shows the ladder, an overall
    bar with the 4 stage marks, and an expandable per-age list (coverage + accuracy + a 60% gate marker, ✓ on
    clear). Reading is NOT used (reading_progress = 0 rows). **Only British literature is measured**; the other
    8 journeys (American, Indian, Linguistics, Theory, Criticism, Culture, World) + the NET grand-total are
    empty until their syllabus + content exist — shown later as "coming soon".
    **No-demotion caveat:** the level is live-computed, so if Daily questions are ever ADDED to an age its
    denominator rises and a cleared age could un-clear (level could dip). Adding questions is rare and
    owner-controlled; true no-demotion needs a stored high-water mark (a small `profiles`/new-table column) —
    a follow-up when it matters.
  - **Your rank** + **Top students**: from `public.leaderboard()` RPC — **confirmed live** (function exists;
    130 attempt rows, 2 users; nobody ranked yet as the floor is 100 different questions). Cards hide if the RPC
    is ever unavailable.
  - **Today's activity**: attempted / correct today. **Your daily streak**: days in a row + days this week +
    a Mon–Sun grid, all from the active-day set (visitor's local day). **By period**, **By topics**,
    **Your strengths** (topics 3+ answers, ≥70%), **Areas to improve** (3+ answers, <70%), **Your paths**.
  - New in `dashboard.js`: `question_id` in the select; `s.unique`/`s.days` + `computeStreak` + `dayKey` in
    `computeStats`; `loadBoard`, `loadProfileName`, `welcomeHero`, `kpi`/`icon`/`ordinal`/`stars`/`LADDER`/
    `levelIndex`/`measuredTopics` helpers. New styles in `site.css`: `.dashhero`, `.dashkpi*`, `.dashlevel*`,
    `.dashladder`, `.dashstreak`/`.dashweek`, `.dashboardlb`/`.dashlb`.
  - **Still NOT shown**: decay, a suggested next step, knowledge/exam-readiness meters, exam-wise progress.
  - Also this branch: **after choosing a journey, `/login/` sends the person to `/dashboard/`** (was `/account/`);
    the guest score board carries one login CTA; the Download-PDF button is back on the score board.
  - Browser-tested against `_site` with Supabase mocked (hero, all KPIs, the 11 sections in order, the British
    level — ladder, overall bar, per-age tiles with an age cleared at 60/60 and the right "answer N more" hint —
    rank, streak + week grid, strengths/areas split, top-students list, paths).
  **PENDING the owner**: review the British-literature level live, then say when to merge to `main`. Later:
  the other 8 journeys' syllabus + the NET grand-total; no-demotion high-water mark; align the MCQ generator.
  **Next up — a richer dashboard redesign** (owner shared a mockup): the plan, with what is real now vs what
  needs new tracking/features, is in **`docs/dashboard-redesign-plan.md`**.

- **Dashboard v3 layout** — on `claude/practical-heisenberg-6vt2n9`, **NOT on `main`**. The owner gave the
  row order (2026-11-06) and it is now built in `assets/dashboard.js` + the "Dashboard v2 layout" block at the
  end of `assets/site.css`. Same data, same read-only rule — only the arrangement and three new pieces:
  1 welcome header · 2 **six tiles in one line** (enrolled courses, questions answered, correct answers,
  average score, day streak, overall progress) · 3 Your rank | Today's activity · 4 daily streak (two tiles
  + the week line) · 5 Your level in English literature (the five stages) · 6 progress by British age |
  progress by topic · 7 strengths | areas to improve · 8 Top students | Your paths · 9 **Your performance** |
  **Your next goal**, side by side, last.
  - **Five rows per card** on rows 6 and 7 (owner's rule). The age card puts the age being worked on now
    first (the age of the newest answer), then the ages that are furthest along.
  - A **"+" button** in the corner of the age, topic, strengths and areas cards opens the full list:
    **`/dashboard/ages/`** (all 20 ages + answers by period) and **`/dashboard/topics/`** (every topic +
    strengths and areas in full). Both are `noindex`, both reuse `assets/dashboard.js` — the page's
    `#dashSections` carries `data-view="ages"` / `"topics"`, so there is one loader, not three.
  - **Week line colours**: green = answered, **red = missed**, plain with a border = still to come
    (today keeps a gold border until it is answered).
  - **Your performance** is a real weekly chart: 8 Monday-to-Sunday buckets from `attempts`, plotting
    correct-out-of-answered for each week that has answers (hidden until two weeks have data). Nothing is
    smoothed or guessed. The "Average score" tile shows the week-on-week change only when both weeks have
    at least 5 answers.
  - **Your next goal** = the next age in the site's own order that is not cleared, with what is still needed
    and a link to that Daily quiz.
  - **Pictures**: every tile asks `art(key, svg)` for its artwork and gets a line drawing today. When the
    owner's PNGs are ready, drop them in `/assets/dash/` and name them in `KPI_ART` at the top of
    `dashboard.js` — no other change. Suggested size about 96x96, see-through background.
  - **"Quizzes taken" is still not a real number** (plan bucket 2): we count answers, not finished tests,
    so that tile says "Questions answered". It needs a completion row before it can say anything else.
  - Browser-tested against `_site` with Supabase mocked (the six tiles, the five paired rows, the "+" links,
    the missed-day red, the chart, the two full-list pages, mobile width 390px). `npx @11ty/eleventy` builds
    clean; no new internal link 404s.
  - **Top students** takes a line of its own, the five students side by side right across the card
    (`.dashlbrow` / `.dashlbcard`, first place gold, "You" teal, two columns under 720px).
    **Your paths** is the last line of the page, one thin strip (`.dashstrip`).
  - **The header** (owner's design, 2026-11-06) — it had never been in this repo, so the dashboard was
    showing the older plain welcome box. Now: the banner painting `assets/dash-banner.webp` (Prof. AK, the
    university building and his own words, cut from the picture the owner sent), then "Your progress",
    "Welcome back," with the name large in `--accent` and a wave, "Continue your English literature
    journey." and the main path, all **centred on a painted panel** of their own
    (`assets/dash-box.webp`: cream paper, a gold frame, books at the left and leaves at the right).
    The **Study · Practice · Revise · Improve** line was dropped at the owner's word (2026-11-06).
    The name is set in **italic Literata 700**, which is why `dashboard/index.html` asks Google Fonts
    for `1,700` as well — do not drop it from that page's font link.
    A first-time reader gets "Welcome," and "Start your English literature journey.".
    **To replace either picture**: one file, same name, same shape, nothing else to change.
      - `assets/dash-banner.webp` — the wide painting, **2268 x 494 px** (shown at 1134 x 247).
      - `assets/dash-box.webp` — the panel behind the greeting, **1988 x 422 px** (about 4.7 : 1).
        It is stretched to the panel, so keep the art at the two ends and the middle clear, and leave
        the gold frame **out** of it: the frame is a 1px CSS border, so it stays hairline at any size.
    The quote and the frame live inside the pictures, so the page never repeats them.
    The **panel keeps its picture at every width** (the owner asked for it, 2026-11-06); on a phone the
    type steps down and the padding tightens instead, so the whole header is about 230px tall on a
    390px screen and the panel itself 131px. The art does stretch a little on a narrow screen — a
    phone-shaped panel picture would be the fix if the owner wants one.
    The **name is set in EB Garamond italic 600** — Garamond is the old-style face English literature
    has been printed in for centuries, which is why it was chosen over Literata here (the owner asked
    for something that represents English literature). Changing it means two places: the
    `.dashhero-name` rule and `dashboard/index.html`'s font link.
    Watch out: the site's `p{max-width:74ch}` pushed every centred line off-centre inside the panel,
    so `.dashhero-box p` clears it. Any new line added there needs the same.
  - **The dashboard's own top bar** (`.dashtop`, static markup in `dashboard/index.html`): "My Dashboard"
    (the page's `h1`) in the middle, a **bell** and the **profile button** on the right. The old `.pagehead`
    (the "Your progress / My Dashboard" strip with the reading-woman painting) and the breadcrumb were
    removed from this page so the header sits at the very top, as the owner drew it. The bar shows
    "Log in / Guest" until `dashboard.js` fills `#dashUser` with the real name (initial, name, "Student",
    link to `/account/`).
    **The bell is `disabled` and carries no dot or count** — nothing is behind it yet. To switch it on:
    drop `disabled`, change its two labels, add the handler, and only then show a count, from real rows.
    Careful: `.dashbar` was already taken (the thin progress bar), which is why the top bar is `.dashtop`.

## Known v1 limitation: the dashboard loads every attempt row into the browser
`/dashboard/` fetches all of the user's `attempts` rows (4 small columns: `id, is_correct, answered_at,
period_id, topic_id`; newest first, 1,000 per request, at most 10,000 rows) and works out totals and
breakdowns in the browser. That is fine at today's volume (100 rows, 1 user) but **will not scale**: a regular
student will have thousands of rows and pull all of them on every visit, on mobile. The owner accepted this
for v1 so as to avoid a schema change. **The fix, when the mastery computation (backlog item E) is built:**
a grouped database view or RPC (`security invoker`, so RLS still limits it to the caller's own rows) that
returns the totals, the today / 7-day counts and one row per period and topic with count and correct, so the
browser receives a few dozen rows and not thousands. Until then, past the 10,000-row cap the page says so
("These figures use your latest 10,000 answers"). When that view is added: write the migration, the owner runs
it (rule 9), run the security advisors (rule 14), then replace `loadAttempts`/`computeStats` in
`assets/dashboard.js`; the sections themselves need no change.

## Score Board honesty pass + leaderboard (done 2026-11-04, on the branch, NOT on `main`)
The MCQ result screen (`assets/cbt.js`, `showResult()`) was written before accounts existed and still
talked as if they were coming. Fixed in two commits on `claude/zen-hamilton-41vw9q`:

- **Real name.** `whoAmI()` read `window.AK.user.name`, which nothing on the site ever sets, so every
  logged-in student was shown as "Guest User". It now reads the cached header name (`ak:name`) and
  `paintAuthBits()` corrects it from the session and the `profiles` row.
- **Two-sided markup.** Anything that depends on login is written twice, `data-auth-in` and
  `data-auth-out`, and opened by the login state. `auth.js` gained `data-guest-only` (the opposite of
  the existing `data-auth-only`). The stale "Enrol now / Coming soon" rail box in `_includes/base.njk`
  is now two real boxes: sign up, or open your dashboard.
- **Topic-wise table unlocked.** It holds this paper's own numbers; no account was ever needed. Its
  box now points at the dashboard. `.cbt-lockbox` had to leave `position:absolute` or it would have
  covered the last rows.
- **`[hidden]` must be spelled out** where a class sets its own `display` (the pattern already used by
  `.mcq-body` and `.iq-body`). Added for `.cbt` and `.railbox`, or the hidden half of every pair stayed
  on screen. This bit once; check it whenever a new `data-auth-*` pair is added.

### The leaderboard — SQL IS WAITING FOR THE OWNER TO RUN
`supabase/migrations/20261104120000_add_leaderboard_function.sql` creates `public.leaderboard()`.
**Not applied.** Until the owner runs it the card and the rank cell simply stay hidden (tested), so the
branch is safe to publish either way.

The owner's rules (2026-11-04), encoded in the SQL:
- A student joins the ranking after **100 different questions**. (Without a floor, two correct answers
  would be 100% and top the board.)
- Ranking is **by accuracy**. **Names are shown** — the owner chose this over an anonymous board.
- **No minimum number of students.** It runs from the first eligible student and reorders as people
  pass each other. Today exactly one student qualifies (100 answers, 58%); the second has 10.
- One decision Claude took and flagged: **accuracy counts each question once, by its latest answer**,
  not every attempt, or one easy question answered 500 times is 100%. It also means fixing a wrong
  answer raises the score. Only the `latest` CTE changes if the owner wants another rule.

`SECURITY DEFINER` (RLS is own-rows-only, a board must look across students), so the function itself is
the privacy boundary: about another student it returns **only the display name they chose and their
accuracy** (owner's words, 2026-11-04: "name + score, nothing more, like a Telegram group leaderboard"),
top ten only. The question count was dropped from the board entries so it is not even in the network
response for someone else; the caller's own count stays in the `you` object. EXECUTE revoked from
`public`/`anon`, granted to `authenticated`.

**Applied and settled 2026-11-04.** The owner ran the first version, then the question-count tightening
(both confirmed; `create or replace`, so re-running the same file picked it up). A third version that also
dropped the accuracy was written and committed, but the owner decided against it and it was reverted — the
owner's final choice is **rank + chosen name + overall accuracy %**, which is what the live function
already returns and what the UI shows. No further re-run is needed; the migration file in the repo matches
the live function (board = rank, name, accuracy, is_you). Verified live 2026-11-04: board keys are exactly
those four; one student qualifies (100 answers, 58%); `anon` cannot execute, `authenticated` can.

**Security advisor — one expected WARN that will not clear, by design.** After applying, advisor 0029
(`authenticated_security_definer_function_executable`) flags `public.leaderboard()`: a signed-in user
can call a `SECURITY DEFINER` function. This is **intentional and cannot be removed without deleting the
feature** — the whole point is that signed-in students call it, and it cannot be `SECURITY INVOKER`
because RLS would then limit it to the caller's own rows and no board could be built. The function is
written as the privacy boundary (tightly fixed return shape, nothing leaks beyond name + accuracy of the
top ten), so leaving it callable is safe. Treat this WARN like the leaked-password one: **known, accepted,
do not raise it again.** (The other WARN, leaked-password protection, is the pre-existing one the owner
skipped on 2026-11-03.)

`/privacy/` changed in the same commit (rule 10): a new section says reaching the top ten makes the name
on the account and the accuracy visible to other logged-in students, nothing else is (not the question
count, not which questions, not email, not timing), and how to stay off.

### Still open on the Score Board
- The **level card** keeps five empty cells. Two of them can never be filled — **"Tests taken"** and
  **"Left unanswered"** are not in the database (`track.js` writes one row per *answered* question and no
  test id). "Your level" waits on the owner's cut-offs. Decide whether the card is rebuilt from the three
  honest numbers or dropped.
- The **streak card** is still empty, but days in a row / days this week *are* computable from
  `answered_at`. That is the next cheap win (release 2 of the plan).

## Owner to do in the dashboards (not code)
1. ~~Leaked-password protection~~ — **skipped on purpose** (owner, 2026-11-03: it needs the Supabase Pro plan
   and this is a small site). The Supabase advisor WARN for it stays; do not raise it again unless the plan changes.
2. ~~SMTP + Confirm email~~ — done. The 30/hour email rate limit **stays** (owner, 2026-11-03: plenty for now).
3. ~~Cloudflare www→apex 301~~ — **done** (owner, 2026-11-03). Rule "Redirect from WWW to root [Template]"
   (Cloudflare Rules → Redirect Rules → Single Redirects, enabled, 1 of 10 used): Wildcard pattern
   `https://www.*` → `https://${1}`, status 301, Preserve query string left OFF (the `*` already carries
   `?query`). DNS: `www` is a CNAME to `akexplained.pages.dev`, Proxied. On deploy Cloudflare warned "This
   rule may not apply to your traffic"; the owner chose "Ignore and deploy rule anyway" (the `www` record was
   already proxied; a second record would have clashed). **Tested** in the browser Network panel with a private
   window: `https://www.akexplained.com/about/?x=1` gave a real `301` first, then `200` on the bare domain, and
   `?x=1` survived. The `auth.js` JS net stays as a backup. This session cannot edit Cloudflare rules (no tool
   does) and cannot reach akexplained.com, so any later change to the rule is the owner's, in the dashboard.

## Decisions owed by the owner
- **Node-gaps batch 3** — the 21 quoted titles that recur in ≥2 questions, listed in
  `tools/tagging/reports/node-gaps.md`, awaiting a one-pass approval. The ~122 one-off quoted titles are
  deferred to a later "titles pass".

## Backlog (labels the owner uses)
- **C** — migrate a guest's `localStorage` attempts into the DB on login.
- **I** — dashboard v1 (show a user their attempts). **Built on the feature branch, awaiting the owner's
  review**; the server-side grouping that replaces its load-everything query is in "Known v1 limitation" above.
- **L** — leaderboard. Code is on the branch; **the SQL is waiting for the owner to run** (see above).
- **M** — streak section on the dashboard (days in a row / days this week from `answered_at`). Agreed, not built.
- **E** — mastery meter (roll attempts up the topic tree).
- **J** — fix the pre-existing `/quizzes/mcq/build/` and `/quizzes/mcq/topic/*` 404s.
- **D** — NET taxonomy mapping (owner supplies the data).

## Key facts a new session needs
- Supabase project ref: `almlqoxcyzwieuwrgwry`. Browser uses the **publishable** key in
  `assets/supabase-config.js` (public by design; RLS protects data). Secret key never in the repo.
- Auth: implicit flow; email links return to `/login/` with tokens in the URL hash. `auth.js` latches
  `PASSWORD_RECOVERY` and reads the link `type`.
- Identity linking is automatic on a verified email and cannot be switched off — one person, one `user_id`.
- Migrations are owner-run (rule 9). Test them on a local Postgres first (rule 14).

## NET hub buttons (2026-11-14, on the branch, NOT merged)
- On `/exams/net/` the three active Paper 2 cards (English Literature MCQs, UGC NET English PYQs, Quick Quizzes) now show a teal "Open" box where the arrow was (`badge` in `_data/netResources.json`, `.net-action-badge` in `assets/net.css`). The English Literature MCQs card is no longer the green primary row. "British Ages Quick MCQs" is now "Quick Quizzes".

## NET hub: Paper 1 Mock Tests card and dark headers (2026-11-14, on the branch, NOT merged)
- `/exams/net/` Paper 1 box has a third card, **Paper 1 Mock Tests** (Coming soon; `paper-1-mock-tests` in `_data/netResources.json`, its noindex Coming-soon page is built by `coming-soon.njk`). The Paper 1 and Paper 2 box headers are now dark green (`.net-paper-head`, `--teal-dark`) with white text.

## NET hub: resources section in two boxes (2026-11-14, on the branch, NOT merged)
- `/exams/net/` "Know the exam & get your resources" is now two boxes like the Paper boxes: **Know the exam** (About UGC-NET, View NET Syllabus; group `know`) and **Get your resources** (Download Important Books, Download Complete Syllabus; group `get`) in `_data/netResources.json`. They reuse `.net-paper-grid` / `.net-paper`; the old `.net-resource-grid` CSS is gone.

## Landing page: ages show two rows, "+" opens all (2026-11-14, on the branch, NOT merged)
- `index.html` "British Literature by Ages" (renamed from "English Literature by Ages", 2026-11-14) shows only the first two rows of age cards (10 on a wide screen, 6 on a tablet, 4 on a phone, by `nth-child` rules in `assets/home.css`); a round "+" button under the grid (`#ageMore`, wired in `renderAges()` in `assets/home.js`) opens all 20 and turns into a "−". If the column counts of `.agegrid` change, change the three `nth-child` limits with them.

## Landing page: Meet the Author photo and button (2026-11-14, on the branch, NOT merged)
- `index.html` "Meet the Author" uses the owner's new photo `assets/afsar-khan.webp` (cropped from the owner's upload; a stray strip along its top edge was cut off). The old `assets/prof_afsar.png` was removed (nothing else used it). The "Know more about me" button is now a small button in the bottom-right corner of the quote card (`.saysfoot` in `assets/home.css`), on the same row as "— AK". The bio text is unchanged, waiting for the owner's wording.

## Landing page: review strip, and one more rename (2026-11-14)
- Under the reviews on `index.html`, the pen icon + gold "Write a review" button was replaced by **one thin full-width strip** (`.rvcta` in `assets/site.css`, dark teal with a gold underline) that is the whole link to `/write-a-review/` and reads "Write your review or Share your ideas". The "Write a review" button inside the empty-state card (`home.js`) is unchanged.
- The card on `/video-lessons/` that links to the timeline is now titled "British Literature by Ages", like the landing page.

## UP PGT MCQ days: self-serve publishing (2026-11-17, on the branch, NOT merged)
- **What the owner can now do with no Claude and no rebuild:** upload a day's question file at `/admin/upload-paper/`
  (destination **UP PGT English — MCQ Day**, a day number 11–60, the day's topic as the Title), mark it **Live** on
  `/admin/papers/`, and the day's card on `/exams/pgt/up-pgt/mcqs/` and its page at `/exams/pgt/up-pgt/mcqs/day-N/` open
  at once for logged-in students. Draft hides both again. Days 1–10 stay free and are untouched.
- **How:** the hub's slots 11–60 are flipped from the live `paper_catalog` by `assets/paper-list.js` (slot mode), and
  every slot's page is pre-built with `data-catalog-check`, so a day that is not live says "This set is not open yet"
  instead of 404ing or showing a login wall (CLAUDE.md rule 17, series 4).
- **New, general bits:** a slot may name its own paper id (`data-slot-id`), slot mode now asks the catalog for exactly
  the ids on the page, a card's second line can be the paper's own title (`data-copy="title"`), and `cbt.js` takes a
  day's title from the catalog when the build did not know it. The upload page's final check also catches a file saved
  at a level the series' pages cannot read.
- **Ids:** a new day is `up-pgt-mcq-day-N`. Days 11 and 12 keep the ids they were loaded with
  (`up-pgt-day-11-shakespeare-comedies`, `up-pgt-day-12-shakespeare-major-comedies`); the registry holds them and the
  upload page reuses them, so re-uploading Day 11 with a raised rev replaces it instead of making a second copy. No
  database change was needed and none was made.
- **More than 60 days later:** raise `total` in `_data/pgtMcqSeries.js` and rebuild — the grid, the pre-built pages, the
  sitemap and the number the upload page accepts all follow.
- **Tested:** 60 Playwright checks against `_site` with a mocked Supabase (guest / student, live / not live / read
  fails, old and new ids, free days untouched, UP PGT mock-test and UP AP regressions, 375px). `npx eleventy` builds
  clean and no internal link 404s.
- **Open, for the owner to decide:** the two legacy day ids could be renamed to `up-pgt-mcq-day-11` / `-12` so every day
  shares one shape. It needs SQL on the live database (and leaves an unused old `paper_catalog` row), so it was not done
  unasked; nothing is broken without it.

## The upload page takes a plain list of questions (2026-11-17, on the branch)
- The owner's MCQ generator hands over a file that is **just the list of questions** (a JSON array), with no
  wrapper saying which set, level or rev it is. `/admin/upload-paper/` refused it with "This is not a question
  file." It now accepts it: the page wraps the list itself, shows a **Which level?** field (Medium first — the
  level every mock-test and MCQ-day page reads), and works out the rev (1 for a new paper, else the highest
  saved rev of that level plus one). A file that names its own level or rev still rules, and a rev that goes
  backwards is still refused. Only one such file at a time, because there is one level choice.
- Nothing else was loosened: the per-question checks, the tag check against `topics`, the fingerprint read-back
  and the database trigger all run exactly as before. The saved body carries the level and rev that were used,
  so it never disagrees with its row.
- Day 13 (Shakespeare Tragedies, 50 mixed questions) was the file that found this. Its questions, options,
  answers, explanations and ids are the owner's, unchanged; all seven topic tags are real master nodes; no
  `periodId` is present (allowed — those questions will not show in the dashboard's by-period view).
- Tested: 23 Playwright checks on the new path (the owner's real file, re-upload → rev 2, a lower named rev
  still refused, two files where one has no level, rubbish still refused) plus the earlier 23 + 37 checks green.

## Three fixes after the MCQ-day series (2026-11-17, on the branch)
1. **Period tags for Day 13.** The owner's Day 13 file (Shakespeare Tragedies) carried topic tags but no
   `periodId`. A rev 2 copy was prepared and handed to the owner to upload; nothing but the tags was added.
   The tags follow rule 12: Hamlet questions → `elizabethan` (c. 1600-01), Macbeth / Othello / King Lear →
   `jacobean-era`, and four questions that are about someone else's work take their own age — the 1919 T. S.
   Eliot essay → `modern-era`, Coleridge's "motiveless malignity" → `romantic`, Sidney's *Arcadia* as the
   Gloucester subplot's source → `elizabethan`, Nahum Tate's 1681 adaptation → `restoration-era` (the question
   itself says "Restoration playwright").
2. **Draft sets no longer look open to the owner.** `assets/mcq-age.js` asked `paper_catalog` without
   `status = 'live'`; an admin reads drafts by RLS, so the owner saw a Draft literature set as open. One line.
3. **The dashboard age pool follows the live catalog.** It was a build-time number, so a login set published
   self-serve was not in the denominator until the next registry edit + rebuild (the "known gap" of rule 17
   series 2). `tools/build-syllabus.js` now writes a per-age `liveSets` list, and `assets/dashboard.js`
   (`applyLiveCatalog`) re-adds the MCQ part of each pool against the live catalog: free sets are files and
   always count, a login set counts while it is live, a set published into a Coming-soon slot is added, and a
   failed read leaves the built pool alone.
- Tested: 9 new Playwright checks (pool unchanged / set drafted / set published / read fails / another age
  untouched / both hub reads ask for live rows) and the earlier 37 + 23 + 23 checks still green.

## Compact Admin home

Branch `design/admin-home`, implementation [0d7a6d37](https://github.com/afsar069/akexplained-site/commit/0d7a6d37). The home template `admin/index.njk` and page-only `assets/admin-home.css` replace the illustrated header and long navigation with a plain heading, All tools menu, expandable upload groups and ten tool cards. Direct paper and MCQ upload links remain in All tools. No changes to permissions, data, public pages or the editor. Local Eleventy wrote 1,680 files and 159,777 internal references resolved. Chromium with mocked accounts checked guest hiding, owner access, menu and four expandable groups, 20 rows, 40 options and no overflow at widths 320, 390, 980 and 1360. No production release. Merge after owner approval.

## Admin page headers

Branch `fix/admin-page-headers` removes the practice artwork from the top header of all 14 Admin tool pages through a `body[data-admin] > main > .pagehead` rule in `assets/site.css`. The Admin home and Publisher page already have plain headings. The rule also reduces header height on desktop and mobile. The article editor's nested preview header is outside this selector. No change to public pages, authentication, Admin controls, data, or the footer.

Local Eleventy build wrote 1,680 files. The link scan checked 159,777 root-relative references with zero missing. Chromium checked all 14 affected pages at 390px and 1360px, with no header artwork or horizontal overflow. The public Daily Quiz still displays its header art. No production release or hosted CI run has occurred. Next action is to merge after owner approval, then verify the live Admin headers.
