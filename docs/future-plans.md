# AK Explained — future plans (checked against `origin/main`, 2026-11-15; **section 7 added 2026-11-27**)

## Responsive practice cards

Local branch `work`, commit `93ca9665`. MCQ, PYQ, custom test and mock lists now separate progress from the practice and retake links. [Verification and release notes](adaptive-tracking-phase12-runbook.md#responsive-practice-cards). Ready for owner review. No deployment or database changes.

## Website Phase 15 analytics reporting

[Local verification](phase12-reach.md#phase-15-empty-reports) on feature/phase15-analytics at 65900b71. Awaiting publication.

## Website Phase 14 social previews

[Phase 14 verification](phase14-social-cards.md) on feature/phase14-social-cards. PR #454 deployed at 51307b5f. All three live social cards verified.

## Website Phase 12 analytics and monitoring

[Phase 12 release](phase12-reach.md) from feature/phase12-analytics at 667e6554 merged in [PR #453](https://github.com/afsar069/akexplained-site/pull/453) as 78f29ba9. Production and manual Actions run passed. Optional measurement active on production d2c1d89c with a dedicated D1 database and no upgrade. Google access, signed-in owner verification and failure notification delivery remain open.

## Phase 4 guest experience

[Local P0 and P1 checks](phase4-ux.md) passed on feature/phase4-ux at 1178b493. [PR #449](https://github.com/afsar069/akexplained-site/pull/449) deployed at ebd3a0dd and live checks passed. Phase 5 mobile Home lab CLS was 0.218. Next compare stable placeholder sizing before any production change.

## Phase 3 search

Owner approved feature/phase3-search for publication with the desktop WhatsApp shortcut unchanged in its original bottom-right corner. The earlier sidebar proposal was declined. The corner may still overlap controls. No P1 or P2 changes. Homepage form, assets/home.js and assets/home.css provide submission, arrow selection and white text. Eleventy, internal link scan and tools/test-phase3-p0.cjs passed locally. [PR #448](https://github.com/afsar069/akexplained-site/pull/448) merged 2d8bf685 at 2e331dd2. Cloudflare production deploy succeeded. Live Chromium verified mobile Search, desktop keyboard navigation, white label and unchanged WhatsApp placement. P1 and P2 remain deferred.

## Reach and architecture, phases 1 and 2

[Local checks and remaining work](reach-architecture.md) for feature/reach-architecture at bfcfcaaa. Search, public links and paper filters tested locally. Screenshot review also corrected clipped search results. No production release.

## Admin free pass extensions

[Feature code](https://github.com/afsar069/akexplained-site/commit/ea18fb691e1a8dea1c1aaf82b08be48a15419ebd) on `feature/admin-pass-extend`.
Custom days and a new end date preview are ready on Admin → Payments. See [verification](accounts-status.md#admin-free-pass-extensions).
Build, internal links and mocked browser checks passed.
Await owner approval before merging to main and publishing.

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

**December 15, 2026: student review carousel.** Owner requested 4-second rotation instead of 7 seconds, with hover pause and resume. Both `assets/home.js` and `assets/android-home.js` use 4000ms; existing expanded-review and reduced-motion behavior is retained, including an explicit expanded-review guard in Android and hover-capability guard for touch devices. Added mocked homepage browser regression in `tools/review-carousel-browser.test.mjs`. Feature branch `feature/review-carousel-4s`; verification and publication pending. No review data, database, layout or paid resource changes.

## Admin page headers

Built on `fix/admin-page-headers`. The illustrated header is removed from every Admin tool page using Admin-scoped CSS. The public practice artwork is unchanged. Local build and browser checks passed. Awaiting release approval. [Verification](accounts-status.md#admin-page-headers).

## Admin home redesign

Built and tested on `design/admin-home` at `0d7a6d37`. Hero removed from Admin home, upload groups collapse and article shortcuts come first among tool cards. No production change. Next, review and merge only with owner approval. [Checks](accounts-status.md#compact-admin-home).

## Admin article editor • Live

[PR #433](https://github.com/afsar069/akexplained-site/pull/433) merged as `c8e94579`. The fixes for literal numbered questions and links containing formatted text are live. Production assets passed both tests in an isolated browser. All 56 article versions stayed unchanged. [Verification details](admin-article-editor.md#numbering-and-hyperlink-fixes).

[PR #432](https://github.com/afsar069/akexplained-site/pull/432) merged as `c4806420`. Cloudflare production succeeded after Supabase publish-article v15. [Admin articles](https://akexplained.com/admin/articles/) now opens the visual editor for authorized owners. Public Edit controls remain deferred. Read-only checks passed. No live article edits were requested or performed. [Release evidence and next authorized edit](admin-article-editor.md#production-release).

## Dashboard D4–D7, December 18, 2026

Branch `fix/dashboard-progress`, [implementation f85ce503](https://github.com/afsar069/akexplained-site/commit/f85ce503b4cda0d3c32a129ee2b59d615ab5b93e). Built and tested locally, pending production approval. Saved Daily and exam answers now contribute to dashboard progress. Weekly ranking follows the all-time duplicate rules within the seven India calendar days. Master level shows outstanding ages or regions until every one is cleared. The three saved-practice views use the dashboard profile.

[Test evidence and deployment order](accounts-status.md#dashboard-d4d7-december-18-2026). Confirm checks and obtain release approval before applying the database and site updates.

## Dashboard results and notifications live, December 18, 2026

[PR #430](https://github.com/afsar069/akexplained-site/pull/430) on `fix/dashboard-result-and-bell` merged as [24a19521](https://github.com/afsar069/akexplained-site/commit/24a195211c10ddefc8b18c736783636a70438666). [Last Result](https://akexplained.com/dashboard/last-result/) opens the newest completed CBT with at least one answer across account and older saved results (D3). The bell retries failed read checks and counts only confirmed unread messages (D8).

[Verification and file details](accounts-status.md#dashboard-results-and-notifications-live-december-18-2026). D4–D7 remain open for separate selection by the owner.

## Current plan in My Account, December 17, 2026

[PR #429](https://github.com/afsar069/akexplained-site/pull/429) on `feature/account-plan-button` ([42f9b71](https://github.com/afsar069/akexplained-site/commit/42f9b7153d04537e0a770fa4c6ede0428df78850)) merged as [5b55136](https://github.com/afsar069/akexplained-site/commit/5b5513608e4d0145cc577a210bbc32c98a85d646) with owner approval. Cloudflare Pages deployed it to production.

[My Account](https://akexplained.com/account/) opens My Subscription from the grey Free Beginner Plan or gold Paid Learner Plan button. The plan stays private. The future Diamond idea is deferred. Next define its benefits and access rules before introducing another tier. [Release checks](accounts-status.md#current-plan-in-my-account-december-17-2026).

## Dashboard session changes, December 17, 2026

[PR #428](https://github.com/afsar069/akexplained-site/pull/428) on `fix/dashboard-session-privacy` ([242f9fe4](https://github.com/afsar069/akexplained-site/commit/242f9fe4)) covers the first two dashboard audit findings. Signing out or switching accounts clears the previous student's progress on Ages and Topics (D1) and resets both notification bells (D2). The new account gets its own notifications. Progress follows the main dashboard's existing account-change message until the page reloads.

[Browser checks](https://github.com/afsar069/akexplained-site/actions/runs/50125219214) passed. Merged as [39e129ac](https://github.com/afsar069/akexplained-site/commit/39e129ac34eff5b6a3cb88743357323f5f7f38af) with owner approval. Cloudflare published D1 and D2 and the live assets were verified.

## Dashboard notebook and profile photo

[PR #427](https://github.com/afsar069/akexplained-site/pull/427) on `fix/dashboard-notebook` moves saved questions into the header before notifications and the account link. The picture fits inside its animated circle. [Checks and release notes](accounts-status.md#dashboard-notebook-and-profile-photo). Merged to `main` as [d00ebcce](https://github.com/afsar069/akexplained-site/commit/d00ebcce).

## Writer profile bug fixes live on December 17, 2026

[PR #426](https://github.com/afsar069/akexplained-site/pull/426) from `fix/profile-flow` passed [GitHub checks](https://github.com/afsar069/akexplained-site/actions/runs/50115578858) on [1bb01bc](https://github.com/afsar069/akexplained-site/commit/1bb01bcdc2cd5c7fea0cebf9915338d61dc88005) and merged with owner approval as [49d4b79](https://github.com/afsar069/akexplained-site/commit/49d4b79a001234e923b75f0dc87a6a92aa5eb456). Cloudflare Pages deployed it to production.

Writers can withdraw public access with an invalid bio draft and retry a failed settings load after joining. A temporary problem loading quotes or poems leaves the public profile readable. [Test coverage and the next live check](quote-wall/MY-PUBLISHER.md#writer-profile-bug-fixes-live-on-december-17-2026).

## Writer profiles live on December 17, 2026

[PR #423](https://github.com/afsar069/akexplained-site/pull/423) from `feature/unified-profile` merged as [8def5e4](https://github.com/afsar069/akexplained-site/commit/8def5e4aec11f5927193edd7144fddc229a92068) with owner approval. Cloudflare deployed it to production. This supersedes the earlier pre-release notes.

[My Account](https://akexplained.com/account/) now manages writer visibility and optional literature levels. [My Publisher](https://akexplained.com/publish-with-us/) supports writer search. Both member connection lists open from a shared profile. Deployment checks passed. [Release evidence and next check](quote-wall/MY-PUBLISHER.md#writer-profiles-live-on-december-17-2026).

## Literature levels and writer discovery, December 17, 2026

[PR #423](https://github.com/afsar069/akexplained-site/pull/423) on `feature/unified-profile` now includes [8d5781c](https://github.com/afsar069/akexplained-site/commit/8d5781c04d4ebbb50ea1cd5c0a86c714a3661dfa). Writers can opt in to showing English and World Literature levels after starting each subject. My Publisher supports guest username search, and members can open both connection lists from profile counts. Isolated PostgreSQL, Edge, gateway and browser tests passed locally. Production is unchanged. Check the latest PR checks before seeking profile release approval. [Implementation and required migrations](quote-wall/MY-PUBLISHER.md#literature-levels-and-writer-discovery-december-17-2026).

## Unified profiles, December 17, 2026

On `feature/unified-profile`, [PR #423](https://github.com/afsar069/akexplained-site/pull/423) contains [implementation ead6f99](https://github.com/afsar069/akexplained-site/commit/ead6f99a76b2b4a83ab694696b34a44a0c8faa9a). Built and tested locally. My Account manages private details and optional writer sharing. A public page at `/profile/username/` shows approved work by consent. No profile release or production changes yet. Check the latest PR run, then get owner approval for the database, reading service and site release. [Checks and release order](quote-wall/MY-PUBLISHER.md#unified-profiles-december-17-2026).

## Mistake Notebook retry fixes

[PR #425](https://github.com/afsar069/akexplained-site/pull/425) on `fix/notebook-retry` handles network failures on close, stale progress and unavailable questions. [Test and release notes](adaptive-tracking-phase12-runbook.md#notebook-retry-recovery). Published with approval as `7eb0269`. The production files matched the tested build.

## Mistake Notebook popup

[PR #424](https://github.com/afsar069/akexplained-site/pull/424) on `feature/notebook-popup` adds instant feedback, sound and saved correction inside the notebook. One correct answer earns 2/2 and removes the active mistake. [Implementation, local checks and release order](adaptive-tracking-phase12-runbook.md#mistake-notebook-popup). Web and Android app mode passed locally. Released with owner approval as `27a587d` on December 17, 2026.

## Daily Quiz start and history

[PR #422](https://github.com/afsar069/akexplained-site/pull/422) on `fix/daily-quiz-start` follows the merged student workflow fixes in #421. Two start choices, separate quiz history and fewer distractions across all 20 Daily topics. [Implementation, checks and release steps](adaptive-tracking-phase12-runbook.md#daily-quiz-start-and-history). Merged as `fc875d9`.

## Student workflow fixes

[PR #421](https://github.com/afsar069/akexplained-site/pull/421) on `fix/student-workflows` covers the ten audit cases. [Implementation and test notes](adaptive-tracking-phase12-runbook.md#student-workflow-fixes). The production-mode local build and browser checks passed. Merged as `79699ea`. Keep I1–I6 for a separate phase.

## Direct CBT resume

[PR #420](https://github.com/afsar069/akexplained-site/pull/420) merged as `0efbddb`. Ordinary test links can recover saved attempts in the same browser. [Verification and release notes](adaptive-tracking-phase12-runbook.md#direct-cbt-resume).

## Smart test actions and device notebook

[PR #419](https://github.com/afsar069/akexplained-site/pull/419) on `feature/smart-practice` follows the deployed repeat-practice fix in #418. Local production build and simulated browser checks passed. [Test and release notes](adaptive-tracking-phase12-runbook.md#smart-test-actions). Await owner approval before production. Keep the proposed result redesign, automatic personal mistake collection, smart daily scheduling and new weak-topic analysis separate.

## Repeat missed questions

[PR #417](https://github.com/afsar069/akexplained-site/pull/417) released full exam results. Follow-up branch `fix/repeat-missed-questions` extends the same result to practice rounds. [Implementation and verification](adaptive-tracking-phase12-runbook.md#repeat-missed-questions).

## Full CBT results and PYQ progress

[PR #416](https://github.com/afsar069/akexplained-site/pull/416) released direct start and resume. The follow-up on `fix/cbt-full-results` adds the question grid, PDF, retake, revision and dashboard to completed account exams, removes the extra CBT setup link and updates PYQ cards. [Verification and remaining work](adaptive-tracking-phase12-runbook.md#full-cbt-results-and-pyq-progress).

## One click practice and resume

Branch `fix/mcq-continue` at [e475257](https://github.com/afsar069/akexplained-site/commit/e475257) passed local browser checks and link validation. Owner approved release for web and Android. The Android app uses the shared site scripts. [Scope, limits and release steps](adaptive-tracking-phase12-runbook.md#one-click-practice-and-resume).

### Full-height Publisher sidebar buttons — 2026-12-16

Owner requested full-width visible buttons distributed over the entire equal-height desktop side panels. Scoped CSS adds subtle existing-theme backgrounds, complete borders, rounded corners and flexible button heights, with guidelines and library links anchored at the bottom. Existing controls, mobile stacking, central feed, notification bell and data remain unchanged. Added assertions for bordered full-width controls and bottom spacing. Branch `feature/publisher-full-height-buttons`; browser verification and owner merge approval pending.

### My Publisher desktop alignment — 2026-12-16

Owner approved matching Explore and My Profile to the existing central feed viewport and removing the redundant sidebar Notifications button (existing account bell remains). On desktop, the same clamped viewport height governs all three panels; compact sidebar spacing and internal overflow preserve access to every button on shorter screens. Mobile stacking, expanded reading view, feed actions, data and backend remain unchanged. Branch `feature/publisher-equal-panels`; added layout and notification-bell regression checks to browser CI. Review and explicit main-merge approval remain pending.

## My Publisher local preview

Short stories now require 2,000–4,000 words for an estimated 10–20 minute read. Local commit `3458511` passed build, browser, API and Quote Wall rules checks. Review remains mandatory. No production changes.

Branch `feature/my-publisher-community` through `eda8523` builds the shared mobile and desktop literary feed, consent-based guest reads, a private story queue, reviewed GitHub pages and guest story discussion. [Audit, evidence and release checks](quote-wall/MY-PUBLISHER.md). The local production build, internal links, isolated database, API and browser checks passed. No hosted resources, production migration, push, merge or new CI run. Next, review the offline screens with the owner before connected staging and release decisions.

**December 15, 2026: Solid red Clear Progress button.** Owner approved design 2, white trash icon and bold label on solid #B84640 red. Shared MCQ age-hub aside uses a full-width 44px minimum button with hover, press and keyboard focus treatment. Existing `ageWipe` handler, hidden-until-local-progress behavior, confirmation and current-age localStorage-only reset remain unchanged. No Supabase data, ranking or entitlement changes. Production-mode regression checks visibility, cancellation, reset scope and preservation of other ages. Branch `feature/solid-red-clear-progress`; verification and release approval pending.

**December 15, 2026: notebook retry return loop.** Owner requested that a Mistake Notebook retry go to the saved result and then directly back to the notebook, ready for another question. The dedicated notebook revision template now uses `/dashboard/?view=notebook` for its trusted back URL and breadcrumb; priority/attempt revision routes are unchanged. `assets/cbt.js` provides Back to Mistake Notebook on the standard result, answer review, review-unavailable and history screens; `assets/result-v3/result.js` and its CSS provide a prominent primary return link in the enhanced account result hero. No automatic timeout/redirect; student can read the result and optionally review answers first. Existing submission acknowledgment, saved results, mastery, revision comparison, history, entitlement and score rules are unchanged. Production-mode synthetic browser regression submits a retry, returns to a refreshed notebook, reopens the saved result, reviews answers, tests the fallback result and checks that there is only one submission. Feature branch `feature/notebook-result-return`; CI and owner-approved merge pending. No database or paid resource changes.

**December 15, 2026: approved Mistake Notebook paper layout.** Owner selected the original plain cream notebook screenshot (not the ornate spiral variant). `phase6-notebook-ui.mjs` and `phase6-notebook.css` use one continuous notebook, compact title/subtitle, red margin and numbering, green mastery ticks, Retry/Keep/Remove labelled icons, selection footer and actual question stems. No sample data in production. Stems load near the viewport through existing `notebookPreview` access checks (maximum two concurrent requests; in-memory only; cleared on filter/account change). Denied sources show a message, removed and historical rows do not request stems. Filters, pagination, retry idempotency, mastery, keep/remove/restore, student records and Personalised Revision remain intact. Added isolated access/layout regression and production-mode dashboard test. No database migration, Edge Function change or new paid resource. Branch `feature/paper-mistake-notebook`; CI and merge pending. Merge only after verification and explicit owner release approval.

**December 15, 2026.** [Dashboard orbit update](accounts-status.md#web-dashboard-orbit-update) is live via [PR #409](https://github.com/afsar069/akexplained-site/pull/409). Stars cross in front of the profile photo and the rotating trophy has been removed from Top students.

**December 15, 2026. [Student dashboard](https://akexplained.com/dashboard/) is live.** [Release checks and database state](accounts-status.md#web-dashboard-release) cover the right-hand portrait, weekly ranking, activity history, streaks and grouped shortcuts. Supabase migration 20261215083651 is applied. [PR #408](https://github.com/afsar069/akexplained-site/pull/408) merged and Cloudflare confirmed production at `593c9a9`.

**December 15, 2026: unified top announcement strip.** Owner approved the existing thin, bold, right-moving upgrade design for guest and signed-in announcements, trials and expired trials. [PR #406](https://github.com/afsar069/akexplained-site/pull/406) reuses the ticker renderer in `assets/announce-bar.js`, common CSS in `assets/site.css` and removes conflicting guest-only Android CSS. Same gradient, 2px padding, 700 weight, 12s mobile/18s desktop timing; existing audience selection, own-pass/trial lookup, expiry and safe links retained. Plain messages stay non-clickable. Existing Android home visibility and reduced-motion behavior remain unchanged. Mocked state/style tests in `tools/announcement-bar-browser.test.mjs` are included in production-mode browser CI; merge/deployment pending successful verification. No database or paid resource changes. Earlier [PR #405](https://github.com/afsar069/akexplained-site/pull/405) passed [CI](https://github.com/afsar069/akexplained-site/actions/runs/49484188218) and deployed as `8bec90f` (Cloudflare deployment `3b82c9a0-60dc-426a-842a-a04f7270c444`).

**December 15, 2026: compact account-practice buttons.** [PR #404](https://github.com/afsar069/akexplained-site/pull/404) passed [build and browser checks](https://github.com/afsar069/akexplained-site/actions/runs/49481222844) (157,584 links, zero failures) and merged as `69fde4c`; Cloudflare production deployment `b3bfc9bc-510e-4083-b64b-1ea2d862f381` succeeded. Owner requested a slightly shorter design after seeing it. [PR #405](https://github.com/afsar069/akexplained-site/pull/405) reduces the shared button minimum height from 88 to 72px and vertical padding from 14 to 9px; labels, colors, full width, account handoff, and guest/local protections are unchanged. Browser dimension assertions updated. Compact change pending its own CI and production merge; no database or service changes. Follow-up owner instruction: remove the decorative painting only from actual MCQ/PYQ/mock test pages, not hubs, articles, Daily Quiz or dedicated review pages. `assets/site.css` scopes the rule to `main.cbt` with a non-review set/custom CBT root and removes the pseudo-element and reserved artwork height while preserving heading text. Initial compact check [49483663407](https://github.com/afsar069/akexplained-site/actions/runs/49483663407) failed its height assertion; reset inherited Daily Quiz flex gap to zero and retain compact bounds with measured-height diagnostics. Added mobile and desktop checks on MCQ, PYQ, mock and unchanged hub artwork. Final CI and publication pending.

**December 15, 2026: account practice choice redesign (implementation on feature branch; not live).** Owner approved two full-width colourful actions: green `#247448` **Start & Save Progress** above benefits, blue `#4267A9` **Continue Without Saving** below an OR divider. [PR #404](https://github.com/afsar069/akexplained-site/pull/404). Shared `assets/adaptive-release.js` serves Daily Quiz and CBT (MCQ/PYQ/Mock Test). Existing Start handlers, account opt-in handoff (opens saved-mode setup), guest access, unfinished local attempts, entitlements and score/rank behavior are unchanged. `assets/instant.js` preserves the local label after a load error. No Supabase or production change, new dependency or paid resource. Extended `tools/adaptive-tracking/phase12-pilot-browser.test.mjs` to verify button labels, order, colors, width, benefits and unchanged guest/local/account paths. Next: run production-mode build, link audit and mocked browser checks on exact PR head; resolve failures before any main merge. Physical signed-in student verification remains separate. 

**December 15, 2026.** [Web test results V3](android-app.md#web-test-results-v3) passed local production-mode and browser checks on `feature/result-v3`. The owner requested publication. Account saving, exam access and the Android layout remain separate.

**December 14, 2026. Advanced Admin Analytics is live.** [PR #401](https://github.com/afsar069/akexplained-site/pull/401) added a read-only report above the [Students list](https://akexplained.com/admin/students/). Only the approved owner with current admin membership can read it. It covers completed account practice. Saving is still optional. [Release checks](adaptive-tracking-phase8.md#december-14-admin-release) · [Operating instructions](adaptive-tracking-phase12-runbook.md#operating-admin-analytics).

**December 14, 2026. Student learning tools are live.** [PR #400](https://github.com/afsar069/akexplained-site/pull/400) adds [Mistake Notebook](https://akexplained.com/dashboard/?view=notebook), [Personalised Revision](https://akexplained.com/dashboard/?view=revision) and [Advanced Analytics](https://akexplained.com/dashboard/?view=analytics) to the signed-in dashboard. Choose **Save progress to my account** before starting a Daily Quiz or CBT. Completed account attempts supply the new tools. Earlier records stay separate. The server now uses `ADAPTIVE_RELEASE_STUDENTS=learn`. [Release evidence](adaptive-tracking-phase11.md#december-14-student-learning-tools) · [Operation and containment](adaptive-tracking-phase12-runbook.md#operating-the-student-release).

**Earlier December 14, 2026. Optional account saving is live for signed-in students.** The owner approved the persistent Pages build setting, [PR #398](https://github.com/afsar069/akexplained-site/pull/398) and, after tests passed, publication of student saving in [PR #399](https://github.com/afsar069/akexplained-site/pull/399). Both merged. Use **Save progress to my account** on the Daily Quiz or CBT setup screen. Regular starts, guests, existing local work and paid entitlements continue as before. [Release evidence and limits](adaptive-tracking-phase11.md#december-14-student-account-saving). This supersedes older pilot and approval holds for this scope only.

**Earlier December 14 owner pilot.** Production Pages `2ad180c5-b63a-45ce-bca3-410337bba986` serves [66013af](https://github.com/afsar069/akexplained-site/commit/66013afcb01d4b3b24d1b7bfce416a92d0c208ec) with Android changes through main `c1cd952`. The owner reopened the saved result on a separate phone after signing in. Read-only checks confirmed the original completed attempt, two answers, the same score and no duplicate. [Mobile verification](adaptive-tracking-phase11.md#december-14-mobile-result-verification). All 128 ranking comparisons passed at recovery. [Recovery checks and current boundaries](adaptive-tracking-phase11.md#december-14-pilot-recovery-after-android-publication).

**Earlier December 14, 17:21 IST. Pilot writes paused during site recovery.** The automatic Pages build of main `7c0a6cf` replaced the opt-in site. One completed two-answer owner attempt is intact. Preserve Android 3B, 4A and 4B, the existing allowlist, master, freeze and initial activation. Restore the compatible build before owner verification. Keep PR #398 unmerged.

**Earlier December 14, 13:09 IST. Single-account activation.** The owner approved production deployment and activation for one admin. [Activation evidence](adaptive-tracking-phase11.md#december-14-approved-single-account-activation). Live Pages `33a28712-1cb1-488a-9b4d-fb7ebdfae2c1` serves the approved opt-in build `a1861d5`. Edge v3 admits only the verified admin, certified writes enabled, receipts and admin actions off. Normal links keep legacy behavior. Preserve the compatible pilot deployment on further releases. An automatic main build can replace it. [Owner quiz verification](adaptive-tracking-phase11.md#december-14-owner-quiz-verification) passed for save, database retry, second-tab resume, completion, score, history and all 128 leaderboard cases. Reopening the completed result on a separate physical device remains pending. Use the after-write pause if needed. Keep PR #398 draft and unmerged. All earlier access and approval holds below are historical.

**Earlier pilot preflight — December 14, 2026.** One-administrator pilot authorized. Activation stopped before any production change. Management API token rejected (HTTP 401), Edge still returns disabled 503, writes paused, no adaptive attempts. All 128 board comparisons matched. Read-only reconciliation and preview found 484 late answers, 8 runs and 6 newer results with zero conflicts. Retain all six older versions. Refresh only the scoped Edge credential, then recheck and catch up before deployment. Do not refreeze. PR #398 remains draft and unmerged. [December 14 checks](adaptive-tracking-phase11.md#phase-12-one-account-pilot-preflight-december-14)

**Phase 12 preparation through paused freeze COMPLETE, December 13.** [Draft PR #398](https://github.com/afsar069/akexplained-site/pull/398) on `feature/adaptive-tracking-engine`. All 10 migrations verified, ledger 48. Historical copy and fresh catch-up passed, retaining 17,813 answers, 326 runs and 20 results with zero missing or conflicts. Baseline frozen at 19:58 IST, writes paused, zero differences in all 128 same-snapshot board cases. The secure existing operator connection handled maintenance. No eleventh migration or new Windows package is needed. [Procedure 798750e](https://github.com/afsar069/akexplained-site/commit/798750e) · [Completed evidence](adaptive-tracking-phase11.md#phase-12-historical-reconciliation-and-paused-baseline-freeze)

Both catalogue fingerprints matched. Edge release flags remain unset and POST/OPTIONS returned disabled HTTP 503 at 19:59 IST. Main and canonical Pages advanced to `b964276`. Both GitHub workflows passed on [bbe4ed8](https://github.com/afsar069/akexplained-site/commit/bbe4ed8fa693776e05216de91664deab420bad4d) after the Android article update. Verified the local opt-in build with Quote Wall preserved. No added cost. Next is explicit approval of the one-admin pilot and fresh cutover checks. Keep PR #398 draft until separate merge approval. [Latest release checks](adaptive-tracking-phase11.md#phase-12-android-article-update-and-release-build) · [Both reused verification reports](adaptive-tracking-phase11.md#phase-12-catalogue-match-and-migration-access) · [Current runbook](adaptive-tracking-phase12-runbook.md#resume-at-the-migration-access-gate)

**UP PGT is COMPLETE and off the build list (owner, 2026-12-04) — see section 3. Newest first: section 7 holds the four plans the owner asked for on 2026-11-27 (the first UP PGT paid PYQ was implemented on 2026-11-29) (UP PGT paid PYQs, UGC NET Paper 1 PYQs, UGC NET mock tests, Literary Theory MCQs). Sections 1 to 6 are older and were last checked on 2026-11-15.**

A maintainers' note. It lists what is **not built yet** and what the owner still has to decide.
Source of each line: the repo itself (data files, pages) first, then the older notes in
`docs/accounts-status.md`, `docs/self-serve-publish-plan.md` and `CLAUDE.md`.
Nothing here is invented: where a fact came only from an old note, it says so.
The live site (akexplained.com) cannot be opened from a cloud session (rule 14), so this list
reads the repo, not the live pages.

## What changed since the last list (found on `main`, 2026-11-15)
- **British MCQ Set 1 is now live for 17 of the 20 ages** (Victorian and Edwardian were added; all free, easy + medium).
  Only **Georgian, Modern and Postmodern** have no live set yet (`_data/mcqSpec.json`; their hubs are still in `SOON_HUBS`).
- **UGC NET English PYQs: 4 papers are live, not 1** — Paper II and Paper III for June 2012 and December 2012
  (`_data/netPyqs.json`; 50, 75, 50 and 74 questions). The older notes still say "first paper only".
- Header artwork and the home hero were changed (cosmetic; shared Daily picture on PYQ and Mock Tests pages).
- Catalog today (`_data/paperCatalog.json`): UP PGT mock tests 6–10 live, UP Assistant Professor Paper 2 mock tests 1–4 live,
  login MCQ sets live 2, 4, 5, 6 (Old English).

## 1. Self-serve publish (rule 17) — next series
1. **Series 3 — UP PGT login mock tests (6–60): BUILT 2026-11-15, on the branch, not merged.** Slot mode of
   `assets/paper-list.js` + pre-built login pages with `data-catalog-check`. Free Tests 1–5 untouched. See rule 17 and
   `docs/self-serve-publish-plan.md`. Same quirk still open in series 2: `assets/mcq-age.js` `catalogFlip` does not ask for
   `status = 'live'`, so the owner (admin) still sees a Draft literature set as open on the age hub; students do not.
2. **Series 4 — UGC NET mock tests and Paper 1 MCQs.** Blocked: those pages do not exist yet (`available: false` in
   `_data/netResources.json`), and the upload picker has no NET destination. The owner must first say what NET needs and whether it is free or login.
   **Update 2026-11-27:** the owner has now asked for NET mock tests and NET Paper 1 PYQs; see section 7.2 and 7.3.

## 2. Paid layer (rule 22) — LAUNCHED and on sale (2026-11-18); what is still ahead
The pass, promo codes and Razorpay are live (state: `docs/accounts-status.md` "START HERE"; rules: CLAUDE.md rule 22).
Ahead, none started:
- **Paid-card tag — BUILT 2026-11-19 as a "Get access" button** (`assets/pass-gate.js`, CLAUDE.md rule 22): the owner decided
  the same day to replace the idea of a tag and the middle "needs the pass" page with it. Nothing left to do here.
- **One pass per course** (owner: later, "alag alag course ke alag alag price or plan"): one more `pass_plans` row per course,
  the paid read policy (`mcq_papers_paid_read`) must then check the plan, `pass.js` has one `PLAN_ID` and must become a choice.
- **A real-money check of the live keys** (owner: "abhi nahi"): a small real payment, then a refund in Razorpay.
Big PDFs on **Cloudflare R2**: nothing built, ask first.

## 3. Content waiting for the owner's files
- **British MCQ sets:** Set 1 for Georgian, Modern, Postmodern. Later sets: most ages still have Sets 2 to 5 planned
  (the registry lists every planned slot; Old English is the only age with all its sets live).
- **UGC NET:** Paper 1 PYQs, Paper 1 MCQs, Paper 1 Mock Tests, NET Mock Tests, "Download Important Books", "Download Complete Syllabus"
  (all `available: false`). More English PYQ papers beyond 2012 can be added with a registry line (rule 18).
- **UP PGT: COMPLETE — out of the build list (owner, 2026-12-04: "Up pgt ko exclude kr do q k vo complete ho chuka h… bas sb usko building list m nhi rakhna h").**
  Nothing is removed from the site and nothing is switched off: the hub, the MCQ days, the mock tests, the PYQs and both upload
  destinations stay exactly as they are, and the owner can still upload a day, a test or a year whenever they like. It is only off
  the list of things to BUILD, so do not plan UP PGT work or suggest it unasked. Live on 2026-12-04: **43 MCQ days, 45 mock tests,
  9 PYQ years** (plus the free days 1–10, free mock tests 1–5 and the free years 2000, 2002, 2006). Still Coming soon by design,
  and not to be treated as pending: the unfilled day and mock-test slots up to 60, and the other state and central exam cards.
- **UP Assistant Professor:** four resource cards still Coming soon.
- **UPSC CSE:** no page exists (the dashboard shows it as a plain label).
- **Daily quiz second bank, "The Literature"** (Anglo-Saxon first): waiting for files. The three button names and the default are undecided.

## 4. Dashboard and accounts backlog
- Streak section (agreed, not built; computable from `answered_at`).
- Mastery meter (roll attempts up the topic tree), and the richer dashboard redesign (`docs/dashboard-redesign-plan.md`).
- "Your level" card waits for the owner's cut-offs; "Tests taken" and "Left unanswered" are not in the database.
- Move a guest's `localStorage` attempts into the account on login.
- Known gap: a login set published self-serve into a Coming-soon slot is not in the dashboard age pool until the next registry edit and rebuild.
- Fix the old 404s `/quizzes/mcq/build/` and `/quizzes/mcq/topic/*`.
- NET taxonomy mapping (the owner supplies the data).

## 5. Small clean-ups found in this check
- ~~`/quizzes/pyq/` stale~~ — **done 2026-11-15** (branch): it is now the PYQ front door with exam cards (rule 19). New exams are one entry in `_data/pyqHub.js`.
- ~~`/quizzes/mock-tests/` stale~~ — **done 2026-11-15** (branch): it is now the mock-test front door with exam cards (rule 20).
- `CLAUDE.md` rule 18 ("First paper …") and `docs/accounts-status.md` do not yet describe the June 2012 papers and the two Paper III papers. `tools/pyq/decisions/` has files for three of the four papers (none for December 2012 Paper III); not checked whether that paper needed one.
- Two old remote branches (`fix/pgt-shared-footer`, `fix/result-pdf-question-summary-20261113`) show commits not in `main`'s history; likely already merged by another route. Not verified.

## 6. Decisions owed by the owner
- Taxonomy node-gaps batch 3 (21 titles, `tools/tagging/reports/node-gaps.md`).
- "Meet the Author" bio wording.
- Names and default for the Literature-bank buttons.
- Random-N question picking in the CBT chooser (today the first N questions are used; ask before building).

## 7. The owner's new plans, 2026-11-27 — progress updated 2026-11-29
The owner's words: "UP PGT English PYQs paid upload bnana hai. UGC NET paper 1 pyq free and paid dono bnane hai. UGC NET mock
tests banana hai. or literary theory ke complete section ke free and paid mcqs bnane hai, but pehle unko plan karna hai. in sabko
future plan me rakh do." Nothing below is built, and nothing is decided beyond what the owner said; every "Decisions owed" line is
the owner's to answer (rule 2: no invented years, counts, titles or topics). Facts about today were read from the repo and from
the live database on 2026-11-27.

**What the admin can upload today** (so the gaps below are clear): `/admin/upload-paper/` takes paid papers for UP AP Paper 2 mock
tests (1–30), UP PGT mock tests (6–60), UP PGT MCQ days (11–60), the 39 planned login UGC NET English Paper II PYQs, and
British / American / Indian English literature MCQ sets. `/admin/upload-mcq/` takes the 136 planned free literature sets.
`/admin/upload-daily/` only corrects the 40 existing Daily quizzes. A free PYQ of any exam has **no upload page**: it is a
registry line plus a build (rules 18 and 23).

### 7.1 UP PGT English PYQs — paid
- **CLOSED 2026-12-04 on the owner's word: UP PGT is complete and off the build list** (see section 3). The engine is finished and
  self-serve, so uploading another year is the owner's own job, not a plan to carry out. Everything below is the record of how it
  was built, not work waiting to be done.
- **Self-serve by year since 2026-12-02** (owner: "inko admin page par upload engine bnao"): the owner uploads any year at `/admin/upload-paper/` (destination UP PGT English — Previous-year paper, then the year) and marks it Live; its card and pages open with no rebuild and no registry line (CLAUDE.md rule 23). The owner has files for 2005, 2009, 2010, 2011, 2013, 2016 and 2022 waiting to be uploaded this way (2003 and 2004 are already live). Not built: uploading several years in one go (each year is one upload today).
- **Implemented 2026-11-29:** 2003 is the first login/paid year (81 supplied, verified questions). The test/review routes, catalog-driven lock/Start card and UP PGT upload destination are ready. Questions are stored live in Supabase only; existing pass/trial rules apply. The public files for 2000, 2002 and 2006 remain free (rule 23).
- **The three free years stay free.** A file that went live is public in git history for good (rule 15); never move it to paid.
  Paid is for **new** years only.
- **Pattern to copy:** the UGC NET login PYQs (rule 18). (1) Plan each paid year as a registry line with `access: "login"` and no
  `file`. (2) Pre-build its test and review pages with `data-gated` + `data-catalog-check` (from `_includes/up-pgt-pyq-cbt.njk`),
  noindex until live. (3) On the hub, a paid year's card says Coming soon until its paper is a **live** `paper_catalog` row, then
  shows the padlock to a guest and Start (with `data-pass-start`, rule 22) to a student, flipped at view time like
  `assets/net-pyq-live.js`. (4) A new destination **UP PGT English — Previous-year paper** in `_data/paperDestinations.js`
  (examId `pgt`, the owner picks the planned paper by name, as for NET). (5) Update the `/quizzes/pyq/` card words (it says free
  today) and keep the PGT PYQ disclaimer (`_includes/pgt-pyq-disclaimer.njk`) on every paid page.
- **Tools that already exist:** `tools/pyq/UP-PGT-PYQ-TAGGER-INSTRUCTIONS.md` (ChatGPT can tag the paper) and
  `tools/pyq/check_upload_file.py`; the database trigger refuses a paid upload that fails its checks.
- **For future years:** the owner supplies the year and question count. If needed, decide how a printed-but-left-out question is
  worded (the free hub uses `printedCount` and `leftOutNote`).

### 7.2 UGC NET Paper 1 PYQs — free and paid
- **BUILT 2026-12-03 (owner: "free aur login dono engine ... bina kisi tag ke"):** a free engine (`/admin/upload-paper1-free/`) and a login engine (`/admin/upload-paper/`, destination UGC NET Paper 1), both with **no topic tags** (the taxonomy blocker below was settled by publishing untagged, as the December 2004 paper already is). See CLAUDE.md rule 18. Not built: Paper 1 mock tests, the `/pass/` free table does not count Paper 1, and the owner's first real publish of each engine is still the end-to-end proof. The older notes below are kept as history.

- **Today:** `paper-1-pyqs` is `available: false` in `_data/netResources.json`. `/exams/net/english-pyqs/` is Paper II only and rule 18
  says not to mix Paper 1 into it, so Paper 1 needs **its own hub**. The site's own NET pages already describe Paper 1 (common
  to all subjects; "General Paper on Teaching & Research Aptitude"; 50 questions, 100 marks as `/exams/net/about/` states).
- **Blocker, must be settled first: the master taxonomy has no Paper 1 topics.** Checked 2026-11-27: its areas are literature,
  criticism and theory, literary terms, ELT, research methods and world literature; there is nothing for teaching aptitude,
  reasoning, comprehension, data interpretation, ICT, environment or higher education. Every question needs a real `topicId`:
  the build gate (rule 12) stops a free file without one and the database trigger refuses a paid upload without one. Rule 11:
  invent no topics, the owner supplies them. So the order is: the owner approves new Paper 1 nodes, then one migration plus
  `taxonomy-master-reference.csv` (and the tagger skill's copy, `python3 tools/build_skill_zip.py`), then the papers.
- **Free part:** public files in `assets/questions/` plus a registry line and a build, like the NET and PGT PYQs today. An option
  to consider later, not decided: an upload page for free PYQs, in the style of `/admin/upload-mcq/` (rule 25).
- **Paid part:** the same pattern as 7.1 and the NET login PYQs: planned slots, pre-built gated pages, a destination in
  `_data/paperDestinations.js`, self-serve flip at view time (rule 17).
- **Also touches:** `_data/pyqHub.js` (the UGC NET card says English only) and `/quizzes/pyq/`; `netResources.json` card flips to
  available; sitemap lines for the free pages only.
- **Decisions owed:** which Paper 1 papers are free and which paid (decide **before** the first commit, because free is for
  good), which years exist, whether a paper that was held in shifts is listed by shift, and the taxonomy nodes above.

### 7.3 UGC NET mock tests
- **Today:** `mock-tests` and `paper-1-mock-tests` are both `available: false` in `_data/netResources.json`; the UGC NET English
  card on `/quizzes/mock-tests/` (`_data/mockHub.js`) is a non-link Coming soon card; there is no NET mock-test page and no
  upload destination. (`docs/self-serve-publish-plan.md`, Series 5, has the old notes.)
- **Pattern:** the mock-test self-serve pattern of UP AP and UP PGT (rule 17, series 1 and 3): a fixed range of pre-built pages
  with `data-catalog-check`, hub cards from `assets/paper-list.js`, `data-pass-start` on paid cards, a destination such as
  **UGC NET English — Mock Test** in `_data/paperDestinations.js` (examId `ugc-net` already exists because the NET PYQs use it),
  the NET hub card turned on, the `/quizzes/mock-tests/` card turned on, and sitemap lines for live free tests only.
- **Decisions owed:** English Paper II only, or Paper 1 mock tests as well (two cards exist); how many tests the range holds;
  how many questions a test has (never invent); which tests are free (a free test is a public file, like PGT Tests 1 to 5) and
  which paid (a new upload is paid by default while the pass is on sale). A Paper 1 mock test has the same taxonomy blocker as 7.2.

### 7.4 Literary Theory MCQs — free and paid; **plan first**
- **Today:** the Literary Theory series is 8 parts and 28 chapters (rule 3). **10 chapter articles are live** (chapters 1 to 10,
  Introduction to Literary Theory up to Post-structuralism), 18 are Coming soon (parts 4 to 8 and chapters 11 onward). Part 1
  (7) and Part 2 (2) are fully live, Part 3 is 1 of 2. MCQ practice exists only **by literary age** in three series (British 20,
  American 5, Indian English 6; `_data/mcqSpec.json`); there are no theory MCQs. The master taxonomy has the area
  *Literary Criticism and Theory* with schools and thinkers (for example structuralism, post-structuralism, psychoanalytic,
  Marxist and feminist criticism, each with writers and concepts under it).
- **PLAN VERSION 2, 2026-11-27: `docs/literary-criticism-mcq-plan.md`** (it replaces version 1, which covered Literary Theory only). The owner answered: cover **every section** of the
  Literary Criticism hub (History, Literary Theory, Cultural Studies, Indian Poetics, Key Terms); a chapter gets **as many sets as it needs, at least 3**; chapters with no article are **not planned until
  their article exists**; New Criticism is kept apart from Formalism in one small set; **Set 1 of every hub is free, the rest paid**; hub and section **keep their names** and appear section by section on
  `/quizzes/mcq/`; no `periodId`. **Ready now: 18 chapters, 62 sets** (History 27, Literary Theory 35); every sub-heading of every article is in exactly one set (`node tools/criticism-mcq-plan.js --check`).
  **Still to come at the owner's minimum: about 340 sets** (waiting chapters). **The 21 thinker nodes the owner approved are done** (live in the database, 1717 to 1738). Nothing else is built: no registry entry, page or slot.
  Open for the owner (plan section 7): whether History is meant by "sbko", the free set in the parts that are not complete, and the four school nodes (not approved, not added).
- **Step 1 is the plan, and nothing else starts until the owner approves it.** Follow the American and Indian English precedent
  (rule 3, `quizzes/mcq`): Claude drafts the plan **from the site's own chapter articles** (every thinker, work and term named in
  a set's one-line scope must be in that article; nothing from outside; checked name by name with a script), and the owner may
  change any title, scope or level. The scope rule for Literary Theory is NET Unit IX (rule 3); Cultural Studies, Indian Poetics
  and Key Terms are other series and are not part of this unless the owner says so.
- **Questions to put to the owner when planning:** (a) does "complete section" mean the 8-part Literary Theory series only, or the
  whole Literary Criticism hub; (b) sets per part, per chapter, or a mix (the age series use "Set 1 = the whole age", then one
  group per set); (c) for the 18 chapters with no article yet, wait for the article or plan from the registry's title and
  thinkers line only; (d) which sets are **free** and which **paid**, decided in the plan, because a free set is public forever
  (rule 15); (e) levels and counts per set (the British pattern is 50 per level, easy then medium and hard); (f) whether a
  Literary Theory part needs a `period` node the way the Indian English articles did (the owner's rule there: "if there is no
  node, build it"; it was not given for theory), and which `topicId` each question takes (writer, work or concept already in the
  master).
- **Step 2, after the plan is approved (needs Claude once):** a fourth series in `_data/mcqSpec.json` with a `tradition` value,
  the series words in `_data/mcqAges.js` and `_data/freeMcqSlots.js`, a section on `/quizzes/mcq/` and its hub slugs in
  `assets/mcq.js` `SOON_HUBS`, a **Literary Theory — MCQ set** destination in `_data/paperDestinations.js` for the paid sets
  (the free ones come through `/admin/upload-mcq/` once the slots are planned), and leaving the series out of the British
  dashboard pool and the UGC NET skill zip as the American and Indian ones are (`tools/build-syllabus.js`,
  `tools/build_skill_zip.py`). After that, publishing is self-serve (rule 17, rule 25).

### Suggested order (Claude's suggestion, not a decision)
1. **7.4 plan** and **7.1** can start at once: neither is blocked.
2. **7.3** NET Paper II mock tests next: the pattern is proven, only the owner's numbers are needed.
3. **7.2** and any Paper 1 mock test come last, because they wait for the Paper 1 taxonomy nodes.

## 8. The Android app (owner, 2026-12-02: "Android app ki building start karo")
Step 1, the installable app (PWA), is **done, merged and live on `main`** (PR #321, merge commit `97258ce`, 2026-12-03).
Step 2 (app mode) and step 3 (the Play Store package) are **not started, and are for a new session**
(owner, 2026-12-03). The owner wants **both** the Chrome-installed app and a Play Store app; they are
not alternatives, because the Play Store package shows the same site.
Everything about it — what was built, what was tested, how to turn the service worker off, and the open
decisions — is in **`docs/android-app.md`**. CLAUDE.md rule 28 is the short version.

Owed by the owner before step 2 and step 3 can move:
1. App mode vs the footer. Rule 3 says the default footer belongs on every public page; a bottom tab bar in
   app mode would normally replace it there. Ask, do not decide.
2. Whether the All Access pass is sold **inside** the app at all. This is the biggest risk and nothing about
   Google's payment rules has been read on Google's own pages yet (`support.google.com` and
   `developer.chrome.com` are blocked by the environment's network policy). State no Google fee or rule as a
   fact until it has been read (rules 2 and 14).
3. Is there a Google Play developer account?
4. A logo bigger than 120 x 120, whenever convenient — the app icons are stretched from it today.

## 9. Smart Adaptive Tracking Engine + Mistake Notebook (owner-approved plan, 2026-12-08)

**Status: APPROVED FOR PLANNING; implementation not started. Production activation is prohibited until the complete system works, has passed all acceptance checks, and the owner authorises rollout.** This is shared infrastructure, not a reopening of the completed UP PGT content build.

### 9.1 Problem and objectives
- A student reported that 29 completed mock tests now open fresh and their wrong questions are unavailable. The report is not yet independently reconciled to the student's account. Do not claim recovery until verified.
- Current source inspection: `assets/cbt.js` uses browser localStorage for normal per-set state and wrong-only practice; changed revisions, lost local state or a different device can invalidate access. Supabase retains question-level correctness in `attempts`, completion summaries in `quiz_runs`, and only the latest detailed result in `latest_cbt_results`.
- Read-only measurement on 2026-12-08: database 22,214,323 bytes; `attempts` 2,228,224 bytes (12,720 rows); `quiz_runs` 122,880 bytes; mean saved detailed state 1,298 bytes (7 results). These are a snapshot, not a future capacity guarantee.
- Preserve all existing tracking, access rules, rankings, historical scores and student progress; add permanent cross-device per-test history, adaptive revision, a personal Mistake Notebook, and richer analytics.
- Storage optimisation rule (owner, 2026-12-10): maximise easily achievable, practical lossless storage savings; no mandatory percentage (80% is withdrawn as a release target). Preserve every existing function, feature, historical record, security boundary, score and access rule. Prefer minimal complexity for users and admins, existing free infrastructure, and measured benefits over invasive codec/schema changes. Do not delete information, weaken security, or add paid resources to chase storage numbers. Measure equivalent full-detail history including indexes, notebook, timing, archives and tracking overhead; report incremental and total-system costs.

### 9.2 Architecture and behaviour
- Database-first compact attempt records: immutable attempt ID, owner ID, stable set ID, question-bank version, mode, ordered question references or a deterministic versioned selection, selected answers (0 = unanswered; 1–4 = A–D for four-option questions), timestamps, original score and required timing/marking metadata. Support other question types explicitly or keep the existing compatible representation. Never duplicate full question text, options, explanations or taxonomy per user.
- Versioned shared question bank: retain the exact original question and option identity/order needed to reconstruct old results after edits, reordering or corrections. Never reinterpret historical answers against changed keys; keep original score and correction history distinct. Paid content remains gated.
- Reuse existing `attempts`, `quiz_runs`, and taxonomy where possible. Benchmark derived queries versus compact summaries before adding redundant rows. Make submission idempotent and ranking/score validation server-authoritative; student-writable state must not award leaderboard credit.
- Cloud is the source of truth for signed-in progress; local cache enables responsive/offline work. Synchronise safely on resume, submit, sign-in, and reconnect; isolate accounts and resolve concurrent-device conflicts without replacing completed attempts. Keep guest behaviour and existing features intact.
- Completed set offers View Previous Result, Practise Wrong Questions, Practise Unanswered Questions, and Attempt Full Test Again. A fresh attempt must never erase earlier attempts. Resume unfinished tests with correct timer semantics.
- Mistake Notebook: automatically collect unique wrong questions across MCQs, PYQs, mock tests, custom tests and Daily Quiz where stable tracking exists. Group using existing exam, age, writer and topic tags (untagged content remains accessible; do not invent taxonomy). Offer individual/category/all revision, repeat-mistake counts, keep, remove, restore and mastered filters. Derive default membership and counts from history where practical; persist sparse manual overrides and any necessary compact mastery state. A new mistake can reopen a mastered item; define and test manual keep/remove precedence. Removing an item from the notebook never deletes source attempts.
- Adaptive revision: retry wrong and optionally unanswered questions, prioritise unresolved/repeated mistakes, track improvement and mastery separately from original exam scores; revision must not inflate exam ranking. Define mastery criteria before claiming mastery; one lucky correct answer is not proof of durable learning.
- Analytics: preserve existing age/topic progress, attempts and rankings; add attempt-to-attempt improvement, repeated mistakes, skipped questions, writer/topic weakness, question timing, revision history and aggregate question difficulty when data supports them. Avoid misleading causal claims or conflating exam accuracy, mastery and growth.
- Private compressed bucket archive is optional, only if benchmarked beneficial. Keep searchable metadata in the database; use user-ID scoped access and tested restoration. Never publish private records or gated question-bank snapshots in GitHub/public buckets.

### 9.3 Build checklist (mark done only after verification)
- [x] P1 — Audit current engines, schema, tracking paths, ranking logic, RLS and storage; identify the reported student's account securely and establish what can be recovered. Back up recoverable data and document gaps. DONE (2026-12-10): audit, identity, recovery inventory and verified encrypted account backup; owner waived historical reset-cause investigation. No live restoration.
- [x] P2 — Design and benchmark compact encoding, immutable versioned bank references, schema/indexes, legacy compatibility and a rollback plan on representative data.
- [x] P3 — Build additive database migrations and secure persistence; implement idempotent writes, account ownership checks, conflict resolution, and historical attempt/review storage in a non-production environment. **DONE 2026-12-09; local foundation only, see 9.14.**
- [x] P4 — Implement safe legacy recovery/backfill using reliably attributable question IDs, existing runs, latest full results and available local attempts. Mark partial recovery honestly; never invent selected options, skipped answers, test associations or timings. **DONE 2026-12-09; non-production recovery foundation only, see 9.24.**
- [x] P5 — Implement cross-device resume, completed-set restoration, all-attempt history and fresh-attempt isolation for standard and custom tests. **DONE 2026-12-09; non-production acceptance only, see 9.33.**
- [x] P6 — Implement Mistake Notebook with category filters, deduplication, individual/bulk retry, keep/remove/restore, repeated mistakes and mastery states. **DONE 2026-12-09; non-production acceptance, see 9.40.**
- [x] P7 — Implement adaptive wrong/unanswered revision and separate exam, mastery and improvement metrics; cover daily practice and other engines as applicable. **DONE 2026-12-09; non-production acceptance, see 9.47.**
- [x] P8 — Student dashboard and admin aggregate analytics: DONE in non-production (2026-12-10); verified packaged migration, real local Supabase Auth/REST, desktop/mobile Chromium, security and prior regressions. Hosted/TWA, ranking and coverage cutover parity remain P10/P11. [Final CI](https://github.com/afsar069/akexplained-site/actions/runs/48463512776).
- [x] P9 — Storage and performance optimisation: DONE in non-production (2026-12-10); actual matched storage, growth, API and payload benchmarks, practical lossless candidate selection and exact packaged migration/security replay verified. No mandatory saving percentage. [Final CI](https://github.com/afsar069/akexplained-site/actions/runs/48476872024).
- [x] P10 — DONE 2026-12-10 (isolated full-system acceptance). Pass migration/recovery, RLS and cross-account isolation, ranking integrity, duplicate submission, cross-device/offline, timer, question revision/reordering, guest, paid/free, browser/mobile and regression tests; run build and link checks. [Final verified CI](https://github.com/afsar069/akexplained-site/actions/runs/48509825659). Hosted staging and activation remain P11/P12.
- [x] P11 — Accepted for the [scoped release](phase11-phase12-release-scope-review.md). Recovery and rollback checks, Android evidence, owner pilot and mobile result verification recorded. Earlier deferrals still apply.
- [x] P12 — Optional account saving deployed for signed-in Daily Quiz and CBT students. Existing practice remains available. [Production checks](adaptive-tracking-phase11.md#december-14-student-account-saving).
- [x] [Mistake Notebook, Personalised Revision and student Advanced Analytics](adaptive-tracking-phase11.md#december-14-student-learning-tools) and [Advanced Admin Analytics](adaptive-tracking-phase8.md#december-14-admin-release) are live with separate permissions.
- [ ] Monitor storage, save failures and report availability during normal use. Check the new views on a physical phone during the next owner session.

### 9.4 Release and progress rules
- Build on a separate branch/staging environment with the new behaviour disabled in production. No partial rollout, live migration that changes existing behaviour, or enabling the new system before the complete acceptance gate. If production preparation becomes necessary, obtain separate owner approval and use only safe additive changes.
- Do not delete, reset or destructively migrate any existing user data. Preserve backups and make rollback possible without losing new attempts.
- After each verified milestone, update this checklist in GitHub with completion date, PR/commit, evidence and any remaining limitations. Leave partially completed or unverified items unchecked. Document failures/blockers rather than marking them done.
- This section records the approved design only. No code, database schema, production configuration or existing user data was changed by adding this plan.

### 9.5 Phase 1 audit evidence — 2026-12-09 (PARTIAL; read-only technical audit completed, recovery blocked)

Scope: main-branch source and live database metadata/aggregate SELECT queries only. No production data, schema, policies, runtime code or access rules changed. No student records or identifiers exported to this public repo. No live signed-in browser test, security impersonation test or independent backup was performed.

**Verified technical audit**
- [x] Inspect CBT lifecycle and retry logic: `assets/cbt.js` lines 518–553 (resume/completed result/fresh), 748–809 (wrong-only, distinct local key), 1323–1366 (submission and tracking), 2593–2604 (new test), 2815–2843 (local cache and revision validity), 2858–2879 (latest cloud result route). CBT normal keys are per set, not account-specific. Wrong-only excludes unanswered and relies on the original saved local attempt. Revision mismatch rejects the old state. These are plausible failure mechanisms, not proof of the reported student's specific trigger.
- [x] Inspect Daily/instant engine and tracker: `assets/instant.js` lines 85–91, 358–366, 397 onward; `assets/track.js` lines 38–97. Daily records answered questions as they occur; CBT batches answered questions at completion; guests have local storage. Tracker inserts attempts and run summaries independently, asynchronously, ignores failures, and has no common immutable attempt ID. CBT wrong-only submissions enter the same tracking path; separate exam versus practice mode is needed to prevent revision from changing exam-only ranking.
- [x] Inspect latest-result persistence: `assets/saved-result.js`, migration `20261208063427_latest_cbt_results.sql`, and live primary key on user_id. One latest result per account, not per set. Nine current rows each contain pick, questionIds, rev, spent, count and other state fields. Latest-result restoration still depends on compatible question-bank revision/order.
- [x] Inspect live ranking definition: `public.leaderboard()` is SECURITY DEFINER with empty search_path; selects latest attempt per (user_id, question_id), ordered by answered_at and id; score = distinct questions currently correct, then accuracy, question count, start date, user id. Not the sum of mock-test marks. Includes Daily and CBT without separating revision. Preserve current historical ranking baseline and define transition before new revision writes. No exploitation testing performed.
- [x] Inspect live RLS, grants, indexes and triggers for tracking tables: RLS enabled on profiles, attempts, quiz_runs, latest_cbt_results, mcq_papers; anon SELECT denied on each. Attempts own SELECT/INSERT/UPDATE and admin SELECT; quiz_runs own SELECT/INSERT and admin SELECT, authenticated UPDATE not granted; latest result own SELECT/INSERT/UPDATE. Paid paper SELECT requires live paper and active pass or site trial; admin access separate. Authenticated users can insert own correctness and update own attempts under current grants/policies; no non-internal triggers on attempts, quiz_runs or latest_cbt_results. Ownership does not validate correctness. New engine must validate scoring server-side, not trust user-supplied correctness. Existing indexes: attempts (id PK, user_id/answered_at, user_id/period_id); quiz_runs (id PK, user_id/completed_at DESC); latest_cbt_results (user_id PK). Actual cross-account adversarial tests and wider security advisors remain pending.
- [x] Measure baseline: database 22,279,859 bytes; 121 profiles; 13,010 attempts (2,293,760 bytes including indexes); 254 quiz_runs (122,880 bytes); 9 latest results (65,536 bytes). CBT: 12,453 answered-question rows, 3,171 wrong, 49 users, 5,924 distinct question IDs, 90 untagged rows; 219 runs, 15,180 offered questions, 12,433 answered, 9,276 correct. Daily: 557 rows, 199 wrong, 28 users, 393 distinct IDs; 35 runs, 475 offered, 461 answered, 318 correct. Counts are a live snapshot; sources differ in timing and completion semantics. CBT has 20 more question rows than summed run answers; Daily has 96 more. Do not assume exact matching or fabricate missing associations.
- [x] Establish recovery feasibility: attempt rows preserve question ID, correctness, timestamp, source and tags, but lack selected option, exact test-run ID, skipped question IDs and per-question timing. Run summaries preserve set/bank and totals but cannot independently reconstruct answers. Latest result can supply more detail if its version matches; older browser caches may still exist. Recoverable wrong IDs may populate a notebook after stable question identity and account ownership checks; full historical reconstruction cannot be guaranteed.

**Remaining P1 blockers**
- [ ] Securely identify the reported student: case-insensitive given-name lookup found zero matches in profiles and auth display-name/name/full-name metadata; current live leaderboard top 10 also had zero matches; no account had exactly 29 quiz_runs at audit time. The report may refer to another display name, account or locally counted tests. Obtain exact registered account identity privately from the owner; do not infer identity by rank/count alone.
- [ ] Verify that account's recovery inventory and preserve a secure recoverable-data backup outside this public repository. Until then ask the student not to clear browser storage, reset/reinstall the app or overwrite old attempts. No backup claimed or created.
- [ ] Confirm the specific reset cause from the student's browser/app state and relevant revisions if available; document unresolvable gaps. Run remaining security checks in a suitable test environment.

P1 remains unchecked; no production rollout permitted. Phase 2 design/benchmark may be prepared independently but does not waive P1 recovery or the final release gate.

### 9.6 Phase 1 recovery follow-up — 2026-12-09

**Recovery inventory verified; independent backup and ownership confirmation outstanding. P1 remains unchecked.** All queries were read-only; no student data, identifiers, emails, answer lists or private bank content are included in this public document.

- [x] Resolve the name-search blocker: a broader spelling/identity lookup found one strong candidate whose current leaderboard rank is 1 and whose 29 CBT runs cover 29 distinct mock banks, matching the owner's report. The account's display name differs from the reported name. Confirm ownership privately before an account-specific restoration; no data has been transferred between accounts.
- [x] Verify the candidate's stored inventory: 29 CBT runs (2,524 offered, 2,523 answered, 2,057 correct) and one Daily run (10 offered, 10 answered, seven correct). Across both, 2,533 answered-question rows and 469 distinct historical wrong IDs, all 469 still wrong by latest recorded answer. The one full latest CBT result has selected answers, ordered IDs and a matching current gated paper revision.
- [x] Cross-reference all 469 wrong IDs by exact identity: 438 uniquely matched current live gated sets in `mcq_papers`; the other 31 matched the current public banks (28 across the five free UP PGT mock files, three in the Chaucer easy Daily bank). No unmatched IDs in this inventory and no multiple-set matches in the respective checks. This verifies recovery of question references, not every original selected option, timing, question revision or per-attempt detailed scoreboard. No notebook backfill or UI change has been executed. Keep paid questions gated.
- [x] Run live security advisor: 14 informational RLS-with-no-policy findings on `qw_*` tables outside this engine; WARN for authenticated callable SECURITY DEFINER functions `leaderboard()` and `admin_clear_photo(uuid)`; WARN for leaked-password protection disabled. Review the privilege boundary in staging; do not change unrelated production policies. Source: Supabase security advisor readback on 2026-12-09. See https://supabase.com/docs/guides/database/database-linter and https://supabase.com/docs/guides/auth/password-security.
- [ ] Confirm the strong candidate is the reported student via the owner/account identity; establish whether the original browser still holds old per-set state. The exact reset trigger remains unknown and must not be invented.
- [ ] Create and verify an independent private backup of recoverable account records. The available database connector has no backup/export-to-private-file operation; no backup has been created or verified. Do not put actual exports, identifiers or answer data in this repo or a public bucket. Use an owner-controlled encrypted backup destination. The following is a read-only export recipe, not an executed backup:

  In the Supabase SQL editor, replace the placeholder with the privately verified account UUID; run the single statement and export the JSON result to a private encrypted file. It captures the three tracking sources in a single statement snapshot, excluding auth secrets and question text. Restrict access and verify record counts and restore-readability against the original. For full project backup use the platform's backup or authorised database-dump procedure separately.

  ```sql
  WITH target AS (
    SELECT id AS user_id FROM public.profiles
    WHERE id = '<verified-account-uuid>'::uuid
  )
  SELECT jsonb_build_object(
    'captured_at', statement_timestamp(),
    'user_id', t.user_id,
    'attempts', COALESCE((SELECT jsonb_agg(to_jsonb(a) ORDER BY a.id)
      FROM public.attempts a WHERE a.user_id = t.user_id), '[]'::jsonb),
    'quiz_runs', COALESCE((SELECT jsonb_agg(to_jsonb(r) ORDER BY r.id)
      FROM public.quiz_runs r WHERE r.user_id = t.user_id), '[]'::jsonb),
    'latest_cbt_results', COALESCE((SELECT jsonb_agg(to_jsonb(l))
      FROM public.latest_cbt_results l WHERE l.user_id = t.user_id), '[]'::jsonb)
  ) AS private_recovery_snapshot
  FROM target t;
  ```

Security/recovery acceptance tests in staging remain part of P10. Production activation is still prohibited under section 9.4; do not mark P1 complete until its remaining recovery and backup checks are resolved or the owner explicitly accepts a documented historical gap. No runtime code, schema, policy, score or ranking changes were made in this follow-up.

### 9.7 Phase 2 — started 2026-12-09 (PARTIAL)

Development branch: `feature/adaptive-tracking-engine`. Production remains unchanged. P1 backup and ownership/reset confirmation remain open.

- [x] Draft logical model for compact attempt storage, immutable question versions, custom order manifests, sparse notebook overrides, legacy import ledger, access control, indexes and rollback. See [Phase 2 design](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase2.md), commit `2030ade6d4e2cd16f00fb4e346bb8276f1115f30`.
- [x] Execute read-only synthetic payload benchmark (50, 90, 100, 150 questions, fixed/custom modes) using `pg_column_size`. Fixed payload savings 95.63–95.89%, custom 92.54–92.84% against verbose synthetic JSONB, not actual on-disk usage. Script commit `7830315a260b9609eae102daf5bd6ce3d6b9a689`. No student data included.
- [ ] Execute lean JSON baseline comparison; script committed as `29ce8f6e17f11cda64bb173b203c6745a847da0a`, Supabase connector returned unavailable twice.
- [ ] Verify physical storage including TOAST compression, indexes, common metadata, version snapshots and notebook/legacy overhead in isolated fixtures; complete codec/compatibility and rollback tests. P2 remains unchecked. The 80% target is not yet verified. No runtime implementation or live schema change.

### 9.8 Phase 2 — isolated physical benchmark initiated (2026-12-09)

- [x] Lean JSON comparison executed: fixed 89.25–89.82% and custom 87.95–88.37% logical payload saving, not physical disk saving.
- [x] Prototype codec: 80 assertions passed in JS execution, committed with tests on the feature branch.
- [x] Added synthetic physical benchmark (`225e04905452cbf8e55676a9d65bcaf132da7a87`) and branch-only CI workflow (`e2f1489ed69660159b2c22a1ad1237516a7a8e1b`). The workflow uses a disposable PostgreSQL 17 service, 4,000 synthetic attempts, equivalent lean/compact records, indexes, shared version, sparse notebook and legacy metadata, and exact slot roundtrip assertions. No production credentials or student data.
- [ ] Inspect CI run 48233433484 and verify results, fix any failures, review actual disk saving and limitations. At last check the workflow was in progress, no physical result yet. Local Postgres unavailable and package registry unreachable.
- [ ] Remaining compatibility/rollback validation; P2 remains unchecked. No production runtime/schema changes. P1 recovery backup/confirmation remains open.

### 9.9 Phase 2 — completed 2026-12-09 (design and benchmark)

- [x] Final isolated PostgreSQL 17 CI run [48234188543](https://github.com/afsar069/akexplained-site/actions/runs/48234188543), job 148065099675, commit `2d016c1d6a29dd95d4682da89de3d7ad3d1339ef`, successful. Verified logs: 80 codec assertions, ROUNDTRIP_OK for 4,000 synthetic attempts / 390,000 question slots, LEGACY_VERSION_ROLLBACK_OK, transaction ROLLBACK.
- [x] Legacy duplicate import rejected by uniqueness; unknown option/timing preserved; old and corrected question versions coexist; savepoint rollback preserves fixture records.
- [x] Reproducible physical measurement including indexes and TOAST: lean 7,815,168 bytes, compact 3,661,824 bytes, common shared metadata 606,208 bytes. Savings: 53.14% attempt-only and 49.32% with shared metadata. **80% physical saving target not met**; do not claim otherwise. Optimisation and full-system benchmarking remain P9, with owner acceptance required before release.
- [x] [Phase 2 technical report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase2.md) records design and verification, commit `47d33d14f3437d2dcbffdd05ea621804231c8c8e`.

P2 is DONE for design and representative benchmarking, not production implementation. P1 remains open for backup and identity/reset confirmation; P3 may proceed in staging. P9–P12 remain required. No production schema, data, runtime or ranking change; rollout prohibited until full acceptance and owner approval.

### 9.10 Phase 3 — secure persistence foundation (2026-12-09, PARTIAL)

- [x] Additive SQL candidate in feature branch, `tools/adaptive-tracking/phase3-schema.sql` (06bc487d38568aaa817bfd14316a7f6636b3e4df): private immutable question/bank versions, own-row attempt read RLS, service-only start/save/finish/review, score computed from historical keys, idempotent request and completion, optimistic state version, row locking, current source entitlement checks. Not an applied Supabase migration.
- [x] Isolated PostgreSQL CI run [48237765650](https://github.com/afsar069/akexplained-site/actions/runs/48237765650), job 148077008238, commit 5c9c0f4d6d562920dca49bb8abf1effef701a34d: log confirms PHASE3_SQL_FOUNDATION_OK, 80 codec assertions, 4,000 attempts / 390,000 slots roundtrip and legacy/rollback assertions. Synthetic role/entitlement fixtures only; no actual user data.
- [ ] Trusted authenticated API adapter, bank publishing/manifest resolution, real Supabase staging grants/auth/API validation, concurrent request and deadline integration, formal additive migration and advisors. See [P3 technical notes](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase3.md). P3 remains unchecked.
- P1 backup/confirmation remains open, P9 80% physical target unmet; no production change or feature activation.

### 9.11 Phase 3 checkpoint — 2026-12-09
- [x] Registration and atomic submission SQL tests passed, run 48241646778.
- [x] Authenticated API adapter 17 test groups passed, run 48242752486.
- [x] Free local Supabase real Auth and REST smoke tests passed, run [48244574275](https://github.com/afsar069/akexplained-site/actions/runs/48244574275), job 148099745226; log PHASE3_REAL_LOCAL_AUTH_REST_OK and local teardown verified. Synthetic dependencies only, no hosted staging branch created. No additional Supabase charges.
- [ ] Formal migration replay, schema security/advisor validation, trusted publishing and concurrency/deadline integration remain. Next action: extend free local CI, never apply to hosted production.
- Phase 1 backup/identity/reset and Phase 9 storage target remain open. No production activation.

### 9.12 Phase 3 security and publishing checkpoint — 2026-12-09

- [x] Real local Supabase concurrency, deadline and migration replay verified in run [48253601027](https://github.com/afsar069/akexplained-site/actions/runs/48253601027); regression 48254010004 passed.
- [x] Trusted gated and public SQL publishing, immutable historical scoring, correction version reuse, draft/paid access restrictions, invalid/unauthorised publishing rejection verified in [48258351661](https://github.com/afsar069/akexplained-site/actions/runs/48258351661).
- [x] Standard full-bank scoring defaults verified in [48259939321](https://github.com/afsar069/akexplained-site/actions/runs/48259939321).
- [x] Security review and durable technical handover recorded at [a7cd59f](https://github.com/afsar069/akexplained-site/commit/a7cd59ff5ac327e5593289bf2ec51a6d8cf5dd01), including discovered hosted ACL mismatch and candidate least-privilege corrections. No live permission changes.
- [ ] Latest combined integration/security verification: [48260786711](https://github.com/afsar069/akexplained-site/actions/runs/48260786711) failed on Docker port 54324 before tests. Corrected runner isolation and final security assertions, commit 83138ebdfa47ade04be9df1a07a3a511e536639a. Check [48261666763](https://github.com/afsar069/akexplained-site/actions/runs/48261666763), pending at checkpoint. Verify all markers from the technical report, including actual service-role access, real public catalogue and security boundary. Isolated benchmark 48260786652 succeeded.
- [ ] Final provider advisor results and formal migration packaging, full public catalogue/revocation and nonstandard formats, and safe per-attempt settings/custom manifest compatibility remain open. Do not claim production readiness. P3 remains unchecked. No paid staging resource or production migration. P1 backup/identity/reset and P9 storage benchmark remain unresolved.

### 9.13 Phase 3 verified security and migration packaging — 2026-12-09

- [x] Final combined local integration/security test [48261666763](https://github.com/afsar069/akexplained-site/actions/runs/48261666763), job 148157452073, passed all eight log markers: migration replay, security boundary, real Auth/REST, concurrency, server deadline, actual public catalogue, trusted publishing and restricted service-role access. Prior runner isolation run 48261585923 also passed. Docker conflict resolved.
- [x] Exact verified SQL candidates packaged on feature branch under supabase/migrations/20261209083417_adaptive_tracking_candidate.sql and 20261209083418_adaptive_publishing_candidate.sql; filenames generated by local CLI in successful run. No synthetic fixture packaged, no hosted migration applied.
- [ ] CI [48263606863](https://github.com/afsar069/akexplained-site/actions/runs/48263606863) in progress at checkpoint, commit d5ca0aaba97b74a61625463587955dbadcd5e408: exact packaged migration replay and pinned provider advisor CLI v3.0.0, local only. Inspect final logs and findings; do not mark advisors passed prematurely. Technical report updated in ffa10e581960f1e4c3c2c4680af0c56d0660f6e1.
- [ ] Remaining: provider advisor output and packaged migration verification, strict session revocation, full public catalogue lifecycle/nonstandard formats, selected/custom manifest compatibility. P3 remains unchecked. P1 backup/identity/reset and P9 physical storage goal remain open. No production changes, paid resources or runtime merge.

### 9.14 Phase 3 — DONE (non-production foundation, 2026-12-09)

- [x] Original P3 acceptance met: packaged additive migration candidates, secure persistence, ownership, conflict resolution, idempotency, historical attempt/review and server-side scoring. Final local Supabase run [48265976325](https://github.com/afsar069/akexplained-site/actions/runs/48265976325), job 148171397608, commit f06c8e6a7ca1a97630b21dc7912d14f995d87fa7, passed all eleven markers: migration replay, security boundary, Auth/REST, concurrency, server deadline, actual public catalogue, removed public source denial, revoked session rejection, trusted publishing, restricted service role and provider advisors. Local advisor findings INFO only, no WARN/ERROR in output. Final regression [48265976437](https://github.com/afsar069/akexplained-site/actions/runs/48265976437), job 148171393598, passed SQL foundation, registration/atomic submit and 17 API groups.
- [x] Both migration files confirmed identical to tested SQL; absent on main. Read-only hosted query confirmed adaptive schema/table absent. No production changes, no runtime merge or paid resource.
- [x] [Final technical acceptance and handover](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase3.md), commit b9fc25f22bafc395df4bd918e78aba133286a2e6. This checkpoint supersedes earlier partial P3 checkpoints. No claim that entire system is complete.
- Later mandatory release gates: P5 selected/custom manifests, passages, count/time/negative marking and cross-device UI; P7 daily/other engines; P9 actual storage/index performance; P10/P11 comprehensive catalogue lifecycle/format compatibility, historical access policy, security/regression and production-compatible staging. These are not waived. Existing CBT remains unchanged. P1 backup/identity/reset and P9 80% target still open. Next development P4 isolated safe legacy recovery/backfill, no live migration/backfill without backup and owner approval. No production activation before complete verification and explicit approval.

### 9.15 Phase 1 independent encrypted recovery backup — 2026-12-09

- [x] Candidate recovery inventory reverified; one matching display-name account, with the previously audited 29 distinct CBT banks and 30 total quiz runs. Strong match is not proof of the reported student's ownership.
- [x] Independent, single-statement read-only snapshot of attempts, quiz_runs and latest_cbt_results created at 09:49:53 UTC. Contains 2,533 answer records, 469 incorrect, 30 runs and one detailed latest result. OpenPGP RSA-3072 encryption subkey and AES-256 payload; 32,507 ciphertext bytes. Encryption occurred before export. No auth credentials, question text, student identifiers, private key, private backup URL or actual answer data included in the public repository.
- [x] Encrypted snapshot saved outside Supabase in owner-only Google Drive; readback verified no sharing and single owner permission. Retrieved Drive file into isolated container, reconstructed binary OpenPGP payload, SHA-256 matched original ciphertext; offline decryption succeeded, plaintext SHA-256 matched original, JSON parsed, counts matched and all rows belonged to the same source account. Independent fresh GPG keyring imported exported private key and successfully decrypted the same verified ciphertext. Recovery key handed separately to the owner for offline protected storage; owner retention not yet confirmed. This is a targeted account recovery backup, not a full project backup. Never expose the key or backup to the public repository or student-facing runtime.
- Earlier encryption failure caused by a certification-only key; subsequent parse failure caused by matching the opening tag mentioned in the connector preamble rather than the actual JSON boundary. Both fixed. Drive text paragraphs omitted line breaks on readback; decoded ciphertext hash verified and actual exported file successfully decrypted, so no corruption.
- [ ] Remaining P1 acceptance: privately confirm the reported student is the candidate account and owner has retained the separate recovery key; exact reset trigger cannot be established from current DB evidence, since historical client state/revision events are unavailable. Document the limitation and obtain owner acceptance if no browser evidence survives. Do not infer missing selected options, question timings or run associations. No restoration or live backfill performed; no production modifications or new paid resources. P1 remains unchecked until these confirmations/limitations are resolved. Phase 3 DONE for original local foundation; P4 staging development only, P9 physical storage target open.

### 9.16 Phase 1 final technical verification and owner acceptance — 2026-12-09

- [x] Independently repeated offline restore in a fresh temporary GPG keyring using the delivered recovery key and the exported Drive snapshot. Ciphertext 32,507 bytes and both original SHA-256 hashes matched; decrypted JSON contains 2,533 attempts (469 incorrect), 30 runs, one latest result, all owned by the same source account. Temporary decrypted data removed. No key, identifier, private link or payload in public repo.
- [x] Live read-only recheck confirms one matching candidate profile, 2,533 answers, 469 incorrect, 30 runs, 29 distinct CBT banks, one latest result; no observed loss relative to backup counts. This does not independently establish reported-student identity.
- [x] Historical log investigation: available edge logs for 2026-12-08 10:03:44–17:20:00 UTC contain 67 messages referencing tracking REST table paths (attempts, quiz_runs, latest_cbt_results), 18 POST mentions, zero DELETE or PATCH mentions. Aggregate text matching only; not proof that no deletion/update occurred outside the sampled paths/window, via RPC, SQL or earlier periods. Exact reset cause remains unresolvable from available records; browser-local reset, revision mismatch and overwritten local cache remain hypotheses. No student device or historical browser snapshot available. Original report names a student differently from the candidate display name, and prior conversation contains no verified account identifier or ownership confirmation.
- [ ] P1 owner acceptance only: confirm candidate identity privately, retain the separate recovery key in protected storage, and accept the documented unknown historical reset trigger if no client evidence survives. Do not treat a generic request to continue as identity confirmation or acceptance. P1 technical audit, recoverable inventory and verified backup complete; checklist remains unchecked until owner confirmation. No production restoration, migration, runtime merge or paid service. P4 development may proceed in isolation using synthetic data only; never backfill a candidate account before ownership confirmation and final rollout gates.

### 9.17 Phase 1 — DONE (owner acceptance, 2026-12-09)

- [x] Owner explicitly confirmed all three outstanding acceptance points from 9.16 and accepted that complete historical backups/reconstruction may be unavailable for the reported student or any other user. This closes P1's audit/recovery acceptance, not a claim that all historical records are complete or that the exact reset trigger was proven. The existing encrypted recovery backup is preserved; no requirement to destroy or skip preservation of available records.
- [x] Technical audit, candidate recovery inventory, verified targeted backup and documented historical limitations are recorded in 9.5–9.6 and 9.15–9.16. This checkpoint supersedes earlier unchecked P1 acceptance statements.
- P4 may now proceed on the isolated feature branch with synthetic records: recover only attributable evidence, preserve unknown fields explicitly, do not invent or overwrite historical records. Account-specific restoration and production backfill remain prohibited until full-system approval; retain existing data, access and leaderboard behavior. No production database changes or paid resources.

### 9.18 Phase 4 core legacy evidence backfill — 2026-12-09

- [x] Core isolated SQL backfill candidate implemented: original answer IDs/correctness/timestamps/tags, run summaries, raw latest CBT state, per-account transactional snapshot, idempotent repeat, explicit unknown/ambiguous question identity, conflicting-source atomic abort, retained older result snapshots. No guessed answers, skipped items, run associations, question versions, timing or scored adaptive attempts. Private RLS and maintenance-only write boundary; service read only.
- [x] Synthetic Postgres verification [48280042921](https://github.com/afsar069/akexplained-site/actions/runs/48280042921), job 148219875683, commit 0965a20d4a021b791b400ad45b9a00059037f1a5, passed PHASE4_LEGACY_EVIDENCE_OK and existing P3 SQL/API regressions. [Technical report and next steps](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase4.md), commit f52a8826e80e4c756565c1b2ea445291d7184a28.
- [ ] Remaining P4: strict account-owned saved-result recovery classifier, exact source revision/question-ID checks, local-cache ownership contract (no silent cross-account import), catalogue access filtering, dry-run/batch reconciliation, real local Supabase replay/security/advisors and migration packaging. P4 remains unchecked. Prototype evidence duplicates legacy rows; P9 must measure/optimize storage and preserve historical evidence. No live backfill, migrations, runtime merge or paid resources; next implement saved-result classifier and synthetic tests.

### 9.19 Phase 4 saved-result classifier — 2026-12-09

- [x] Reviewed actual CBT saved-state contract: sparse zero-based selected option and elapsed-seconds objects, ordered question IDs, independent moreRev for mixed levels, composite custom refs, device-scoped unowned browser cache. Implemented isolated classifier at tools/adaptive-tracking/phase4-saved-result.mjs (8cb0314babb2cfcf5a6b0b7a8ca22e853d67520f), including exact trusted immutable source revision, ownership, current-access and question-ID validation; no invented timings, scores or legacy run links. Unverified browser cache denied, custom or unsupported results retained as partial.
- [x] New 12-group synthetic classifier test eec2679a1f0e19b3746c883cae9b7a416666b4bd wired to regression workflow 2cf86fed74e91503607beba7e01a78c6a31c9298. [CI 48281269135](https://github.com/afsar069/akexplained-site/actions/runs/48281269135) completed SUCCESS (job 148224171517): PHASE4_SAVED_RESULT_CLASSIFIER_OK 12 groups, PHASE4_LEGACY_EVIDENCE_OK and P3 regression markers all present. [Technical checkpoint](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase4.md) a2162bc75d3e555d0cf49a85fb856850543f78b8. Actual execution logs verified.
- [ ] Next: trusted manifest lookup, access-filtered stable-ID reconciliation, exact custom manifest validation or explicit partial status, bounded dry-run/batch reconciliation, real local Supabase replay/security/advisors and migration packaging. P4 remains unchecked. No production writes, migration, merge or additional paid resources.

### 9.20 Phase 4 trusted catalogue integration — 2026-12-09

- [x] Built isolated catalogue lookup and access-filtered stable identity reconciliation, tools/adaptive-tracking/phase4-catalogue.sql and phase4-catalogue.mjs. Exact source rev, immutable bank, current public catalogue pointer, gated fingerprint, present account access and unique source identity are checked; ambiguous, missing, removed and stale data are not guessed. No legacy scoring or student-visible route.
- [x] Real local Supabase catalogue tests, [CI 48282170811](https://github.com/afsar069/akexplained-site/actions/runs/48282170811), workflow 8dddbda4aecd8df07bbfcc35505dd14a2466dae3, completed SUCCESS (job 148228077849); actual PHASE4_TRUSTED_CATALOGUE_SQL_OK and PHASE4_REAL_CATALOGUE_RECOVERY_OK plus all P3 regression and advisor markers verified. [Technical checkpoint](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase4.md) c44f34cafb74ab4b7cfbac07ea7885a0b17a9da6.
- [ ] Next: final catalogue CI verification, full trusted catalogue population/sync (current adapter expects registered gated sources and bounded nominated public sources), bounded dry-run/batch reconciliation, explicit partial status for unsupported custom/cache cases, migration packaging and security replay. P4 remains unchecked. No production writes, runtime merge, new charges or guessed historical data.

### 9.21 Phase 4 bounded recovery batch — 2026-12-09

- [x] Catalogue integration CI 48282170811 verified successfully. Code review found a separate-snapshot conflict race in core backfill. Same-snapshot comparison and maintenance serialization implemented in b4e14f83d49921e5141d32752455a862841c1bc6 and ca83e273af64cea42a6c442a4187403f238d21ff.
- [x] Private, maintenance-only bounded batch engine with read-only dry-run default, 1–50 accounts, UUID cursor, source/missing/conflict/preserved-only counts, account-local conflict rollback, idempotency and no evidence overwrite. Candidate 42e52e2870bae7384b05bec0addb2f5679bce412. Isolated [CI 48283209816](https://github.com/afsar069/akexplained-site/actions/runs/48283209816) SUCCESS, job 148230955029: PHASE4_BOUNDED_BATCH_OK and all previous regression markers. No scores or ranking changes.
- [x] Real disposable Supabase batch verification [CI 48283306944](https://github.com/afsar069/akexplained-site/actions/runs/48283306944), commit 661be8d07a9c89962121ddca1a6b98491e6225e1, completed SUCCESS, job 148232236900; actual PHASE4_LOCAL_BATCH_OK and catalogue/advisor markers verified. [Technical handover](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase4.md), 49f590eab564c81807b635820a3b0d1782581052.
- [ ] Next: verify real local CI, trusted full catalogue population/sync and explicit coverage/unavailable reports, package candidate migrations using CLI-generated names and replay/security verification. Custom legacy composite and unowned cache explicitly partial/denied. P4 remains unchecked; no hosted writes or paid resources. Final catch-up and full release gate remain mandatory.

### 9.22 Phase 4 trusted catalogue coverage — 2026-12-09

- [x] Real Supabase batch verification CI 48283306944 passed. Found missing public PGT MCQ days and NET Paper 1 mock catalogue families; resolver updated in e76e7c5be159d4bf82aff9f6b21be9239824d8ba. Unlisted files and gated collisions/missing files reported, never auto-authorized.
- [x] Full supported public CBT catalogue registration/coverage audit and synthetic gated sync tests wired in c54f35874082aac0b55970fdd7c09f3deb91856d. [CI 48287306811](https://github.com/afsar069/akexplained-site/actions/runs/48287306811) completed SUCCESS, job 148246084122: 78/78 registered, three unlisted files, synthetic gated 3 synced/2 blocked; generated migration filename 20261209110527_adaptive_legacy_candidate.sql. [Technical handover](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase4.md) 7d51f3ded23985f48823ce27add9a922748ba838.
- [ ] Next: address actual coverage gaps; package backfill, catalogue, batch SQL into CLI-named candidate, replay exact packaged migration in disposable local Supabase, security/advisor verification. P4 remains unchecked. Unsupported formats and unowned cache remain partial/denied, not invented. No production migration or new paid resources.

### 9.23 Phase 4 coverage gap fix and packaged migration — 2026-12-09

- [x] Actual catalogue coverage test 48287306811 passed 78/78 eligible public CBT banks. Three files unlisted: two Key Terms/Figures of Speech files were omitted by the resolver's explicit-live-only logic, corrected using the existing all-level file presence rule (6a0c952a6417574120ddfceb10969e6be3e8c99a). UP AP 2026 uses separate data-iq/bankId engine; retain legacy evidence and defer engine-specific recovery to P7/P10, never manufacture a CBT manifest. Latest corrected coverage count still requires actual CI.
- [x] CLI-generated migration packaged on feature branch: supabase/migrations/20261209110527_adaptive_legacy_candidate.sql (adeee75759c450d6c5e3381c01ee3a9750e59839). Exact concatenated SQL parity confirmed, blob 1158bd4dc2e70e656d87d8ccd5a283cceafb33dc; absent on main. Workflow replays exact candidate against synthetic prerequisites, repeats migration up and verifies migrated schema. Removed psql-only fixture command (9164cf040dc94c5c86d329d344a98479ff0936dc).
- [ ] Final current branch [local CI 48288115511](https://github.com/afsar069/akexplained-site/actions/runs/48288115511) and isolated regression 48288115726 pending when checked; inspect actual packaged replay, corrected coverage, local batch/security/advisor logs. [Technical handover](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase4.md), 39f7eda6eeaf04a484d4e555feee2cc163. Prior isolated CI 48287833607 passed. P4 remains unchecked pending final acceptance; no production migration, merge, backfill or additional paid resources.

### 9.24 Phase 4 — DONE (non-production recovery foundation, 2026-12-09)

- [x] Original P4 recovery/backfill acceptance met: account-owned legacy answers, runs, available full results, explicit partial/denied classification, trusted source reconciliation, bounded read-only dry-run and idempotent operator-only batch recovery. No fabricated historical details or new certified scores.
- [x] Final packaged migration [CI 48288115511](https://github.com/afsar069/akexplained-site/actions/runs/48288115511), job 148248449843, commit 6a0c952a6417574120ddfceb10969e6be3e8c99a: SUCCESS. Exact migration 20261209110527_adaptive_legacy_candidate.sql applied locally, recorded in migration history, second replay up to date. All six P4 and eleven P3 integration/advisor markers verified. Corrected public catalogue 80/80 registered; excluded UP AP 2026 separate data-iq engine (P7/P10), synthetic gated 3 synced/2 intentionally blocked. Both omitted Figures of Speech files now verified.
- [x] Final regression [48288115726](https://github.com/afsar069/akexplained-site/actions/runs/48288115726), job 148248102533: SUCCESS, 12 recovery classifier groups, 17 API groups, legacy evidence/bounded batch and prior SQL tests. Packaged SQL exactly matches tested candidates, blob 1158bd4dc2e70e656d87d8ccd5a283cceafb33dc; absent on main. Advisors INFO only, no WARN/ERROR; index findings (including legacy evidence user_id FKs) in P9; intentional private RLS without student policies. Repeat on authorized staging.
- [x] [Final technical acceptance](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase4.md), commit 398f81ad847bc0af3238e799b7107fddf701edb5. Supersedes pending checkpoints. Scope: legacy custom composite remains partial, unowned browser cache denied, historical unknowns not invented; other engines P7, full custom/history P5, storage P9, full compatibility/release P10/P11. Actual gated production coverage, independent production backup/capacity review, approved live backfill and controlled catch-up remain release gates, not accomplished by local tests. No hosted changes, runtime merge or new paid resources.
- Next: P5 permanent all-attempt history, cross-device resume, completed-set restoration and fresh-attempt isolation for standard and custom tests. Feature branch only, preserve existing behavior, no production activation until owner approval and all release gates verified.

### 9.25 Phase 5 initial permanent history and resume — 2026-12-09

- [x] Built isolated candidate `tools/adaptive-tracking/phase5-history.sql` (1e8334e9bc3fcd4fe5107d23aea7e9c2cdac1278, timer fix f5849539c34991ff7aad0889442f8bc9f0e0e337). Owner-only paginated metadata history, attempt locator and immutable standard full-bank resume, current access checks, original state/order/deadline, no keys/explanations in resumed questions. Completed attempts retained independently of fresh starts. History summaries remain available to owner; content access checked separately.
- [x] API actions history/resume wired behind default-disabled historyEnabled flag (e998a4245d75b980e94715a0e4b94625b47fa163). Uses verified Auth/session and trusted public catalogue, rejects client owner/bank/score. No runtime route.
- [x] Two-session integration test and previous regression [local CI 48291324628](https://github.com/afsar069/akexplained-site/actions/runs/48291324628), isolated 48291324771, completed SUCCESS: local job 148259410629, isolated 148259250934; actual PHASE5_STANDARD_HISTORY_RESUME_OK and previous security/advisor/regression markers verified. [Technical report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase5.md) commit 6a9f45ef52d53dd34a6a9a9a0061620e108d310e.
- [ ] Remaining P5: selected/custom/mixed manifests, passage preservation, compatible count/time/negative marking, client controller and existing CBT integration, legacy history presentation, complete content access enforcement, real browser/security tests and CLI-generated migration packaging. P5 remains unchecked. No live data changes, runtime merge or new paid resources.

### 9.26 Phase 5 standard cross-device verification and selected/custom manifests — 2026-12-09

- [x] Standard history/resume [CI 48291324628](https://github.com/afsar069/akexplained-site/actions/runs/48291324628) SUCCESS (job 148259410629); actual two-session cross-device restoration, deadline/order, stale write rejection, completed/fresh isolation, history and access checks passed. Previous isolated CI 48291324771 passed.
- [x] Built private immutable selected/custom manifest foundation in phase5-selection.sql (593aae40c94ad3564fb6c71928018c5a91043cf8, 85ba7a634886bb9e67740cb86d6bd121caf50f6f). Trusted source-bank references, ordered selected prefix, primary/extra custom random selection frozen once, count/time and negative marking, original source proof, duplicate prevention, no overwrite of prior attempt. Resume API resolves all constituent source proofs (49e355fa9886052e246b9660c2e7aa2e948343b6). Passage-bearing manifests explicitly rejected pending context preservation. One bank per selection attempt, P9 storage benchmark required.
- [x] [Real local selected/custom CI 48292376766](https://github.com/afsar069/akexplained-site/actions/runs/48292376766), workflow 75cf2f9eae07e32cf50aee64705b734aa8ae1a19, completed SUCCESS, job 148263209579. Actual PHASE5_SELECTED_CUSTOM_MANIFEST_OK, prior tests and advisors verified. [Technical handover](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase5.md), 5a9fcd7b913872bc3cea8a87c92d9e931b916446.
- [ ] Remaining: authenticated logical selection start API with revision-independent replay and gated sync, current-source access proof on all write/review paths, passage preservation and exact route settings, full client/browser history/resume/review integration and migration packaging. P5 remains unchecked. No production changes or paid resources.

### 9.27 Phase 5 secure actions, passages and client controller — 2026-12-09

- [x] Custom/selected/mixed resume integration CI 48292376766 passed. Secure logical selection start and access-checked save/submit/finish/review implemented in phase5-secure-actions.sql (9d5ec78df57e11aeb6a1429cb5d769aee45d813d), API 921ca79c6ef3905232ee4dd4fefb19c852f99ac2, start fallback fix 392ee0dec06fe66193ac7facc513bfd75e1d14e4. Default-disabled feature; no production endpoint.
- [x] Immutable canonical passage context candidate phase5-passages.sql 8eca81fc582cb755079d9f217c2f46fabc559922, historical passage revision/replay tests. Account-bound unmounted phase5-client.mjs 037ddbf414074a62bcd1597293f4b3c73a2cae77, exact retry on lost response, stale conflict resume, account switch invalidation, no legacy cache import.
- [x] New CI [48293803366](https://github.com/afsar069/akexplained-site/actions/runs/48293803366), latest local 48294010740 and client/regression 48294020608 secure actions/passages SUCCESS (job 148268068846), client/regression SUCCESS (job 148268565437); actual PHASE5_SECURE_SELECTION_ACTIONS_OK, PHASE5_IMMUTABLE_PASSAGE_OK and PHASE5_CLIENT_ACKNOWLEDGEMENT_OK verified. Latest local run 48294010740 SUCCESS (job 148269298322), all four P5 backend markers verified. [Technical checkpoint](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase5.md) 8a569a60b7f51f28e92e335c7d288ff17e748624.
- [ ] P5 remains unchecked: client not mounted in existing CBT; actual server-scored result/review, progress/timer and history UI, account/guest compatibility, paid/draft/expiry tests, no duplicate tracking writes, migration packaging/replay and browser regression required. Next inspect CI and fix actual errors, then wire existing CBT in isolated browser path. No hosted writes, runtime merge or new paid resources.

### 9.28 Phase 5 existing CBT staged browser integration — 2026-12-09

- [x] Existing CBT bridge implemented on feature branch (588a04d5a945d4e773d08ed7d2e35758064facd9, f7ff018d2b85aac59aa79cd6c4aab15b0913fa7a, 5731c1edeeb813afd8b843cd4e2a7f0aa0f8436a), explicitly gated by both root staging attribute and injected client, no production template or endpoint. Account history, original question UI, confirmed-state save/retry, server completion/review and new attempts; no duplicate legacy tracking calls.
- [x] [Browser CI 48296035120](https://github.com/afsar069/akexplained-site/actions/runs/48296035120) SUCCESS, job 148275552262, actual PHASE5_EXISTING_CBT_BROWSER_OK. Real Chromium with synthetic HTTP backend verifies guest local cache unchanged, 375px signed-in test, 503 after committed save and identical retry, desktop continuation, server result/review, no duplicate legacy writes and independent fresh attempt. Initial browser runs 48295715422 and 48295839029 failed waiting for retry with socket-close injection; deterministic explicit 503 test cbaec701003fbb71c05e4f22f934e7d3d7579c58 passes. Socket-close behavior root cause not established. Isolated CI 48296035096 and local 48295707427 passed; local run 48296035094 SUCCESS (job 148275727911).
- [ ] Remaining P5: actual built-page bootstrap with real account/endpoint, metadata-only signed-in start (legacy question loader still includes keys), richer result/review and legacy evidence history, proper fresh navigation from review/custom, mixed/custom/gated browser tests with real local Supabase, account switch/logout/expiry and guest regressions; package exact P5 migration using CLI-generated name and replay/security. P5 remains unchecked. No production migration/merge or new paid resources. See [technical handover](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase5.md).

### 9.29 Phase 5 metadata-only start and real built-page browser — 2026-12-09

- [x] Previous local CI 48296035094 SUCCESS (job 148275727911), all four Phase 5 backend markers verified. Built service-only metadata API, client and CBT count-only startup (d64f2c26caca7634a29ae5dcd63ed531f8bb57e5, df34ef68dc68d32ab08fc87eec28285355094ec0, 569418241782f242397abd6bc9bc767540286805, 2aa2ba1afc8c4707d78f2513da8094d047dbbb7d); signed-in flow no longer loads legacy question files, actual immutable resume supplies questions. Updated synthetic browser CI 48302718818 and isolated CI 48302718824 passed; actual markers verified.
- [ ] Real built Eleventy page + Chromium + disposable local Auth/REST test 910a8e463cd8f3d61cb6ddcfc815f6ff154a1fd6; test server injects staging flag and verified local session provider, no production credentials, external network blocked. Workflow 1194793d9bce5ebcaf4e1b46a8e0c76095313a58 also generates/replays combined five-file Phase 5 candidate via CLI. [CI 48302935879](https://github.com/afsar069/akexplained-site/actions/runs/48302935879) completed with migration/backend PASS but real styled browser FAIL at hidden radio locator; see 9.30 for fix and latest expanded package verification. [Technical handover](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase5.md), b8330075f1cbcfeeb40556de32bafb861fdf62e0.
- [ ] Remaining: actual real browser verification, checked-in migration, real gated/custom/mixed/expiry/logout cases, existing Auth bootstrap, complete result/review and legacy evidence UX, compatibility and final security acceptance. P5 remains unchecked; no production merge/migration/activation or new paid resources.

### 9.30 Phase 5 packaged migration and legacy history checkpoint — 2026-12-09

- [x] Local CI 48302935879 generated CLI migration 20261209123735_adaptive_history_candidate.sql; replay and all four P5 backend markers passed. Overall real browser FAILED at hidden styled radio locator.check, not a database failure. Corrected to visible answer label click in ff20a12e40c06495c4a3f1d31fb1677dfab9c183. Actual browser pass still required.
- [x] Built existing akAuth-compatible staging adapter c710700863356cf328f72fdd9f5ff1faa93cf700, real local logout/owner-switch cleanup test e9769307a3314db7a8e84de09fae902776316bbe. Added service-only legacy summary API, client and history UI (3686c0ebcf73dcedd398311140625c37669c4b89, c79f2b968f40ad3a560eeb4d7f9256d343f395d7, 9c00b068558cdfc7ef4764e844d5218b930e62cc, 6022c861c5a5c0411e03636e7e3e598340fdd75c). Reported legacy summaries clearly separate from certified scores; unknown details remain unknown. Corrected fresh navigation from review/custom. New behavior requires full verification.
- [x] Packaged six-file candidate on isolated branch 29bbc9c38e9324cd76761ce77182f7618656390b, exact source parity verified blob 3e71bce99206874431380a563cffe45b9e696ed4, absent from main. Workflow 54a47cef6af30569aeecefe35d1ebce1361cc771 checks parity and replay. Isolated CI 48305328909 SUCCESS job 148308113260 (17 API, 12 classifier, legacy batch and client acknowledgement).
- [x] Latest [real CI 48305328993](https://github.com/afsar069/akexplained-site/actions/runs/48305328993) SUCCESS job 148308837627, [browser 48305328867](https://github.com/afsar069/akexplained-site/actions/runs/48305328867) SUCCESS job 148308114111; actual package/replay, real built-page and advisor markers verified. [Technical handover](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase5.md) commit 264a11a5c0dc62488aa2e59af51fd611e77d4ef9.
- [ ] Remaining: real gated/mixed/custom/expiry browser and populated legacy owner/pagination verification, complete result/review compatibility and actual staging Auth bootstrap. P5 remains unchecked; no production route activation, merge, migration, student write or paid resources.

### 9.31 Phase 5 verified real built-page replay and edge verification — 2026-12-09

- [x] [Real local CI 48305328993](https://github.com/afsar069/akexplained-site/actions/runs/48305328993) SUCCESS, job 148308837627. Actual final six-file packaged migration and repeated replay, four P5 backend markers, real built-page browser and provider advisors passed. Mobile-to-desktop resume, metadata-only startup, foreign denial, result/review, legacy summary view, actual local logout/token revocation, account-event cleanup, guest path and no duplicate tracking verified. Advisors INFO only; storage/index findings P9. Synthetic 48305328867 and isolated 48305328909 passed. Local test injection is not deployed Google Auth.
- [x] Added synthetic paid, expired-attempt and populated legacy history fixtures/test (0f9ecc376094d2cbb7eaa541e59fbf2e0577ca9d), signed-in authoritative metadata boot fix (8fec8061aef1b842f7cb67a91695d9cd8bc538ed) and real browser edge scenarios (5338dcffa5b7ed9032c528362f59fa1c5380ef54). Tests cover numeric legacy cursor and owner isolation, paid/draft/expired access, real custom mixed-level browser resume, paid submit/review and expired closure. No changes to packaged migration.
- [ ] Latest [edge CI 48308284436](https://github.com/afsar069/akexplained-site/actions/runs/48308284436), workflow 0a5666605c0487de49e9a99170a3c1bea3ef4b6b, FAILED at legacy summary privacy/order assertion after package and backend checks passed; corrected in 9.32. [Technical report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase5.md) dcd240bf4c3bb403488c9306a657866e73bcd6a6.
- [ ] P5 remains unchecked pending edge verification and original acceptance review; fuller result/analysis/download compatibility and actual hosted auth/bootstrap still need appropriate release verification. No production migration, merge, student write or new paid resources.

### 9.32 Phase 5 final edge verification correction — 2026-12-09

- Edge CI 48308284436 FAILED, job 148319132903: exact package replay and four P5 backend markers passed; synthetic legacy summary privacy/order assertion failed before edge browser/advisors. Found inner ORDER BY text alias rather than numeric legacy_id; fixed numeric qualified source sort and cursor in 1fff35fb793ca4bf486229d2917ac4b9a3d86b08, synchronized unpublished migration 728d3cc748a63e57d9e0d42e929a537451103de4 (blob 5fc0169d41a9f9a881d085d03595c5b66588a235).
- Independent read-only PostgreSQL synthetic VALUES reproduction confirmed old sort returns 909 first, fixed numeric sort returns 9010 first, next cursor returns 909. Exact six-source SQL migration parity rechecked (5fc0169d41a9f9a881d085d03595c5b66588a235), absent from main; read-only hosted schema check confirmed neither adaptive_attempts nor adaptive_private exists. No actual student data queried or written by the reproduction.
- [ ] Corrected [local CI 48309290359](https://github.com/afsar069/akexplained-site/actions/runs/48309290359) pending at checkpoint; inspect actual PHASE5_EDGE_FIXTURES_LEGACY_ACCESS_OK, PHASE5_REAL_BROWSER_EDGE_CASES_OK, PHASE5_REAL_BUILT_PAGE_BROWSER_OK, package replay, prior markers and provider advisors. Technical report fe8b7754c0bbfc1fd374f303f31558d0fba23f8c. P5 unchecked until verified. Original scope is standard/custom history, cross-device and completed restoration, independent fresh attempts. Full analytics/download parity, deployed authentication/bootstrap and production compatibility remain release gates. No production changes or paid resources.

### 9.33 Phase 5 — DONE (non-production final verification, 2026-12-09)

- [x] Corrected [final local CI 48309290359](https://github.com/afsar069/akexplained-site/actions/runs/48309290359), job 148322791974, tested commit 728d3cc748a63e57d9e0d42e929a537451103de4, SUCCESS. Raw execution logs confirm exact packaged migration 20261209123735_adaptive_history_candidate.sql, replay, all four P5 backend markers, PHASE5_EDGE_FIXTURES_LEGACY_ACCESS_OK, PHASE5_REAL_BROWSER_EDGE_CASES_OK, PHASE5_REAL_BUILT_PAGE_BROWSER_OK, P3 security boundary and provider advisors; all steps including teardown passed. Advisor output 27 INFO, zero WARN/ERROR; separate runner Node 20 action deprecation warning remains.
- [x] Original 9.3 P5 acceptance met locally: standard/custom permanent history, cross-device resume, completed result restoration, independent fresh attempts, real mixed 55-question and paid/expired browser scenarios, legacy numeric pagination and owner isolation. Legacy incomplete evidence remains explicitly partial. Tested commit compared to feature head before documentation update: only technical report changes, no runtime drift. [Final technical report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase5.md), commit 25bc8565bc73e0ece63b3259db84bcacb3d37fc7.
- P6 next: Mistake Notebook category filters, deduplication, individual/bulk retry, keep/remove/restore, repeat mistakes and mastery. Full analytics/download parity, actual deployed Auth/bootstrap, other engines, ranking, storage target and systemwide P8–P12 release gates remain open. No production migration, activation, runtime merge, student writes or additional paid resources in this verification session. Supersedes earlier P5 pending checkpoints; preserve failed-run evidence and existing behavior.

### 9.34 Phase 6 — started (2026-12-09, PARTIAL)

- [x] Initial private notebook SQL candidate c48c7f06e3d89ebd0e7f61332b5d088d47500f62 derives stable-ID unique mistakes and repeat counts from owner-only completed attempts and immutable historical keys; skips unanswered/in-progress, metadata only, source/state filters and pagination. Sparse keep/remove/restore overrides persist independently of history. Proposed precedence: explicit manual removal persists until restore/keep; no mastery claim yet.
- [x] Synthetic tests 55cc76b498e4186d0ef55c4ae9c736a323922ed4 and isolated workflow b34e681201dfbc16a6306fa69dfd72131b2d35c2 committed on feature/adaptive-tracking-engine. [Technical handover](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase6.md) 872c1a16cacfbbfceca167f7aa0720eb1e5aeb78.
- [x] [CI 48314428457](https://github.com/afsar069/akexplained-site/actions/runs/48314428457), job 148339909496, commit b34e681201dfbc16a6306fa69dfd72131b2d35c2, SUCCESS. Raw log confirms PHASE6_NOTEBOOK_FOUNDATION_OK plus prior P3 registration/atomic submission, P4 evidence/classifier/batch and P5 client acknowledgement. Standalone disposable PostgreSQL only, not real Auth/REST. [Verified handover](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase6.md), commit 0b6b9c22d9fea7dd8896b08fd32aafe8e84cf756. Next: trusted taxonomy filters, mastery/reopen and secure retry access.
- [ ] Remaining: taxonomy and untagged filters, safe legacy evidence, mastery/reopen rules, verified-session API, current-source/paid access and individual/bulk revision manifest, notebook UI, real local Auth/REST/browser/advisors, CLI migration packaging/replay. P6 unchecked. No production schema, data, runtime merge or new paid resources. P9 must measure actual storage/scan performance.

### 9.35 Phase 6 taxonomy and mastery increment — 2026-12-09 (PARTIAL)

- [x] Built isolated canonical topic/period/writer and untagged filters, derived repeated mistakes and conservative mastery in phase6-learning.sql (404e852207c67e9666ee80d5650970c4f46afd41). Two distinct correct completed revisions on the latest version after last wrong; new wrong/version reopens. Keep retains active membership, explicit remove wins until restore/keep. No history or ranking mutations. Exam identity mapping still requires trusted bank-level catalogue metadata.
- [x] Synthetic tests 3c8cbd096077cc1a12c1e3c262691ea153b8b3a7 and workflow 32504d47a95824628e15c1db1611fe6f6bed6522. [Technical checkpoint](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase6.md) f0ec5e34d21177f407f42696d32e8538710a190c.
- [x] [CI 48321457835](https://github.com/afsar069/akexplained-site/actions/runs/48321457835), job 148364807948, tested commit 32504d47a95824628e15c1db1611fe6f6bed6522, SUCCESS. Actual raw logs confirm PHASE6_NOTEBOOK_TAXONOMY_MASTERY_OK and PHASE6_NOTEBOOK_FOUNDATION_OK; prior P3/P4/P5 regressions also passed. [Verified technical report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase6.md), commit 50b4582d5e68bc8245645adf3680d4304b3f185f. Next trusted exam mapping and legacy evidence, secure retry/current-source access, authenticated API, notebook UI, local Supabase/browser/advisors and migration replay. P6 remains unchecked. No live database, runtime merge, student write or new paid resources.

### 9.36 Phase 6 exam mapping and secure retry — 2026-12-09 (PARTIAL)

- [x] Built trusted public catalogue exam mapping (59bda4ccddc8b9279d46919d0025d32f911f201a) and gated exam mapping from canonical paper_catalog/exams plus service-only ordered individual/bulk retry (02b448af59d352152d76a845e240a68491463e57). Owner mistakes only, removed items denied, one to 50 unique current refs and at most 24 source banks, immutable mode revision and exact request replay, P5 checked resume/actions reuse. Bounds/60 seconds per question/no negative marking are initial implementation defaults. Existing exam history/ranking unchanged. No browser exposure.
- [x] Synthetic tests b23f4c50c16b3c89e66156f39abff087582b6509, e38e3a8e3e002fd52e335bf6ff5e9e6112e9a28c, workflow 26bc26580c151dba13cff23c54ed8e15da5ec0c3. [Technical checkpoint](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase6.md) 90e9732aebf43d6451a5ddce62cbd5e465e6ccab.
- [x] Initial CI 48322856707 emitted PHASE6_PUBLIC_EXAM_MAP_OK 57; overall failed on single-dollar service-role test delimiter after main SQL test block. Corrected test-only syntax in 85fa64667ad0cb5d8b619338ed8a708279b5312f; [corrected CI 48323139599](https://github.com/afsar069/akexplained-site/actions/runs/48323139599), job 148370867033, in progress at checkpoint.
- [x] Corrected [CI 48323139599](https://github.com/afsar069/akexplained-site/actions/runs/48323139599), job 148370867033, tested commit 85fa64667ad0cb5d8b619338ed8a708279b5312f, SUCCESS. Raw logs confirm PHASE6_PUBLIC_EXAM_MAP_OK 57, PHASE6_NOTEBOOK_EXAM_RETRY_OK, prior notebook/mastery and P3–P5 regression markers. Standalone disposable PostgreSQL with actual prior candidate dependencies; service-role checks and browser-role denial passed. [Verified technical report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase6.md), commit db88eb16d518ed637b5a9762d839d372cac114ff. Next: authenticated notebook list/set/retry adapter, owner-bound current-source resolver, safe legacy evidence, UI, real local Supabase/browser/advisors and migration packaging. P6 remains unchecked; no production migration, runtime merge, student writes or new paid resources. Remaining authenticated API/current-source resolver, legacy evidence, notebook UI, real local Supabase/browser/advisors and migration packaging/replay. P6 unchecked. No production migration, runtime merge, student writes or additional paid resources.

### 9.37 Phase 6 authenticated notebook API and historical evidence — 2026-12-09 (PARTIAL)

- [x] Built owner-bound source discovery and distinct, read-only historical incorrect-claim evidence RPCs (861736e934331ff147291c53a70222e5a8775371). Exact replay resolves frozen sources; new requests derive current candidates from owned certified mistakes. Final retry independently rechecks public proof, immutable version and gated entitlement. Ambiguous/unmatched legacy counts separate; no inferred correctness, mastery, score or question content. Legacy-only practice remains deliberately blocked pending explicit safe practice policy.
- [x] Default-disabled authenticated notebook list/set/retry/legacy API (e6fe9f2053916209ee1ba1824287c54d426b138a), requires checked history/selection path, existing verified Auth+active session, server-only catalogue and proof; bounded discovery, strict payloads, sanitized errors. Stale gated publication fails closed, no publishing side effect. Synthetic SQL/API tests e87f61b91e916fa62180cad2bb378282978a3b82 and ca937612fd85cf19f322cff87192447d77a18c58, workflow e2d73ba5b5f0c8c3ad3b0f5b2105a3cfee3680c5. [Technical checkpoint](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase6.md) 10f81b7e8d662e9813fcce53742646e4f39371b9.
- [x] Initial CI 48327598243, job 148386877650, emitted PHASE6_NOTEBOOK_SOURCE_LEGACY_OK; failed adapter assertion due to shared mutable locator/retry payload. Corrected by new retry payload object in f5a1de93f3ca23bfb22797aba84c034ba61b4616.
- [x] Corrected [isolated CI 48327876870](https://github.com/afsar069/akexplained-site/actions/runs/48327876870), job 148387854062, tested commit f5a1de93f3ca23bfb22797aba84c034ba61b4616, SUCCESS. Actual logs confirm PHASE6_NOTEBOOK_SOURCE_LEGACY_OK and PHASE6_NOTEBOOK_AUTH_API_OK plus all prior isolated P6/P3–P5 markers. Auth/session transport tested with mocks; real P6 Auth/REST and browser acceptance pending. [Verified technical report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase6.md), a282c40b0c36608e124dba481cee1bb3f895aee9.
- [ ] [Local P3–P5 regression 48327877244](https://github.com/afsar069/akexplained-site/actions/runs/48327877244) pending at last inspection; verify on resume. Local workflow does not yet install P6 candidates; do not count as real notebook Auth/REST verification. Next notebook client/UI, explicit legacy-only practice policy, real local Supabase/browser/advisors and migration replay. P6 unchecked; no production schema, runtime merge, student writes or new paid resources.

### 9.38 Phase 6 student notebook UI — 2026-12-09 (PARTIAL)

- [x] Previous local P3–P5 regression 48327877244, job 148388356749, SUCCESS with actual built-page Chromium and advisor markers; not P6 DB acceptance.
- [x] Built isolated responsive notebook page/module/CSS, canonical-reference filter inputs, selection, keep/remove/restore, mastery/repeat states, separately labelled historical evidence and idempotent single/bulk revision handoff. Client 375aa85f6025e2d3c777f619ce338b66ccce17c8, staging auth c0b50919dce6d94cd140475f2ccf5a4cde58ada3, UI 29db649f06c24d4e69f58b24b81493d4d8415adb, CSS 9e78a08d8019a44892293dc851397af543b7e91f, page 15c904b3cdddaefd78a962eb57346e92a29bdfff, guarded CBT 87e1217ea09e8fa1b36f8d54422dfb8e2df6338f and 5c4c642f1d5d03cf2e7d23bc28a75f5c8863217d. No production route/navigation. Cards are metadata-only; secure preview and complete canonical bootstrap remain.
- [x] Initial CI 48332771340 job 148405482055 passed SQL/API steps; Chromium installation failed on ubuntu-latest (26.04) before browser test. Pinned proven ubuntu-24.04 runner e90d6801974e6642b19aa8bb73b97e2d22363551.
- [x] [Corrected CI 48333019719](https://github.com/afsar069/akexplained-site/actions/runs/48333019719), job 148406367795, tested commit e90d6801974e6642b19aa8bb73b97e2d22363551, SUCCESS; raw log confirms PHASE6_NOTEBOOK_BROWSER_UI_OK at 15:12:00 UTC plus prior isolated P3–P6 markers. Actual Chromium 375/1280px, filters, keep/remove/restore, legacy read-only, exact retry replay, single/bulk CBT handoff/submission, logout/account switch, guest fail-closed and no legacy writes tested. Auth/RPC synthetic; real P6 Supabase integration still pending. [Verified technical report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase6.md) df68aff37456369b32f82e2518b40de67417eb69. Test bf27433fbb00732938d885f9c6ba2393ef6f02a3, workflow 945d60aa94ebb27433318b885421045f21480d30. [Technical checkpoint](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase6.md) 305924d38c986c856543f04e0e852ed8e01d5f97. Next secure preview, canonical bootstrap, legacy-only practice policy, real P6 local Auth/REST/browser and CLI migration replay/advisors. P6 unchecked; no hosted writes, runtime merge or new paid resource.

### 9.39 Phase 6 real local Supabase integration — 2026-12-09 (VERIFIED)

- [x] Built local canonical-reference fixture, access-checked stem-only preview/reference SQL, session-bound adapter/client and UI bootstrap. Commits 28357b505edf1c104db4d7bf708317e6b720518d, a48b979e29540c5b59f8e254815528b697a0ca33, e983b17fdbf9d56acb070f7b156e4d304c28e740, 3b051b9960b3b9b8dcfcabc5485d06070e34380b, 6fc9b2deea9979a9485235e95bfdb7a3a056e673. Historical-only claims remain read-only; no invented mastery or original answer.
- [x] Real local Auth/PostgREST/Chromium acceptance test and CLI migration replay workflow added (3fdd8551e6e0cb7341b90babd6236d762ea64275, b2e27da67155f933e4917b7b4e394b399ff36094). [Technical checkpoint](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase6.md) 98cf2740756eae4dedb7c2ec382de88c87a033bc.
- [x] [Local CI 48334992163](https://github.com/afsar069/akexplained-site/actions/runs/48334992163), job 148414650019, SUCCESS on b2e27da67155f933e4917b7b4e394b399ff36094. Actual generated migration, replay, security boundary, real Auth/REST, Chromium notebook and provider advisor markers confirmed; 33 INFO, zero WARN/ERROR. Earlier local 48334615379 and isolated 48334934053 SUCCESS. No production changes.
- [x] Packaged exact CLI-generated `supabase/migrations/20261209152418_adaptive_notebook_candidate.sql` on feature branch commit 941280633a9ed07b254f2cca3b44b1c08f876b2a (blob 89d3cac9ecd1fe413b5453e37640ca158fbde3e4); read-back matches ordered five SQL candidates exactly. [Technical report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase6.md) 227c9fa0d203adb8ce9f347576226ff90671e532.
- [x] [Packaged replay CI 48337230944](https://github.com/afsar069/akexplained-site/actions/runs/48337230944), job 148421508496, tested commit 941280633a9ed07b254f2cca3b44b1c08f876b2a, completed SUCCESS. Raw logs confirm PHASE6_PACKAGED_MIGRATION 20261209152418_adaptive_notebook_candidate.sql, PHASE6_LOCAL_MIGRATION_REPLAY_OK, PHASE3_SECURITY_BOUNDARY_OK after P6, PHASE6_REAL_AUTH_REST_SECURITY_OK, PHASE6_REAL_LOCAL_NOTEBOOK_BROWSER_OK, PHASE6_PROVIDER_ADVISORS_OK. Canonical reference COPY 1967; 33 INFO, 0 WARN, 0 ERROR. Earlier P3–P5 regressions pass. Migration blob unchanged 89d3cac9ecd1fe413b5453e37640ca158fbde3e4.

### 9.40 Phase 6 final acceptance — DONE 2026-12-09 (non-production)

- [x] All eight local P6 milestones verified; [final technical report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase6.md) fcd072af8cbb441e092e4c5749d46bc74711988e. Certified deduplicated mistakes, canonical filters, manual disposition, mastery/reopen, secure preview, individual/bulk revision and real local Auth/REST/Chromium all tested. Legacy-only claims read-only; stale/ambiguous sources fail closed. Hosted login/TWA, daily/other unsupported engines, ranking parity, performance and final system/owner acceptance retain later gates. No hosted schema, runtime merge, student writes or additional paid resource.
- Next exact action P7: read rules and final P6 report; inspect completed-result actions, Daily Quiz and UP AP data-iq tracking/ranking contracts; implement owner-bound completed-attempt wrong/unanswered/both revision selector on immutable evidence, current-source proof, explicit revision mode and exact request idempotency; preserve original exam score/rank and use checked CBT resume/actions. Test priority/improvement and ranking separation. Inspect reserved notebook-revision group boundary. Isolated local CI only; record P7 separately and package verified CLI-generated migrations. No activation before P1–P11 and owner approval.

### 9.41 Phase 7 started — completed-attempt revision foundation (2026-12-09; PARTIAL)

- [x] Audited CBT/instant.js/legacy track and existing leaderboard contract. Leaderboard derives latest public.attempts per user/question, not adaptive exam scores; no revision writes into legacy table. Daily and UP AP data-iq need dedicated adapter and compatible feedback/permutations; no legacy guesses.
- [x] Implemented service-only immutable wrong/unanswered/both selection, parent-child link, current version/source proof, exact replay, reserved revision groups, API gate and client contract on feature/adaptive-tracking-engine. Commits 3434380c864caba4c59b84c5abfcafc528629c24, dd16025852371de16e9d3363d7fca3bdef2b68e9, 232cc00c3555952f189e112ef6a19664e80095da. Initial defaults: 1–1000 questions, 60s/question, no negative; stale/changed refs fail closed. No original exam score mutation or live changes.
- [x] Isolated SQL/API acceptance [CI 48342608007](https://github.com/afsar069/akexplained-site/actions/runs/48342608007), job 148440936615, tested f17f28e9bbfc41ab34ace20e30efab0ad92203c8, SUCCESS. Raw logs PHASE7_IMMUTABLE_ATTEMPT_REVISION_OK, PHASE7_REVISION_AUTH_API_OK, PHASE6_NOTEBOOK_BROWSER_UI_OK. Tests dd2165a8b22bd91e22366cb588c5220613e1141d, 53351b60035663c3338e26ad7247ba711e4bb766, workflow f17f28e9bbfc41ab34ace20e30efab0ad92203c8. Client CBT regression 48342656356 SUCCESS; isolated 48342656082 running and local 48342656365 pending (local still P3–P6 only). [Phase 7 technical report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase7.md) 94a4f0c086df91f0c87c65ffec414a0d13f51409.
- Next: check remaining regressions, test new client methods; build staged completed-result action buttons and revision-only route with replay and account isolation. Then same-version improvement/priority metrics, Daily/UP AP engine compatibility, real local Supabase integration/advisors and CLI candidate replay. P7 unchecked. Production untouched; zero additional paid resources.

### 9.42 Phase 7 completed-result interface — 2026-12-09 (VERIFIED; final evidence in 9.43)

- [x] Built staged wrong/unanswered/both server-counted result actions, separate revision route and score, history recovery, same-request retry and session invalidation. Runtime commits 57d4bd8784ae411a8708e41eb46deccc3a1b671d, aa5cd4cbb3a32c05e1af63c88a49fc07cc63b6df, b3364bcc015cc7dd6d0d160e21574d189de1ab24. No live route or existing guest change; request held in memory, history recovery after reload, no automatic cross-reload replay claim.
- [x] Dedicated client and actual Chromium synthetic Auth/RPC tests added (f9a1a2a685b01c1e99959d05460482d288a2dbf0, 1d79bad873d29906c35497382b5441c865bdfc29); workflow c8fcb88d84d609e573ea45aefbaa6e8107e63f1a, edcfc7109ed58a18c1ebed181a91bfd91350f67e. Earlier regressions 48342656082, 48342656365, 48344031930 SUCCESS. First UI run 48344400265 completed P7 SQL/API/client steps successfully; final browser pending.
- [ ] Latest [CI 48344575423](https://github.com/afsar069/akexplained-site/actions/runs/48344575423), job 148447997519, running. Confirm PHASE7_REVISION_CLIENT_OK, PHASE7_REVISION_BROWSER_UI_OK and job conclusion; fix failures. CBT/local regressions 48344480457, 48344480905, 48344032051 also outstanding (local tests still P3–P6). [Technical report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase7.md) c54048c3d1eff703080a9650b41e0e785219a73e.
- Next exact action after UI acceptance: same-version comparable parent/child improvement metrics from immutable attempts, separate exam/revision aggregates, then intelligent prioritisation, Daily/UP AP adapter, real local P7 Supabase/security and candidate packaging/replay. No hosted schema, production data, runtime merge or extra cost.

### 9.43 Phase 7 improvement measurement — 2026-12-09 (PARTIAL)

- [x] Revision interface final corrected [CI 48345640994](https://github.com/afsar069/akexplained-site/actions/runs/48345640994), job 148451839517, tested 768df4c5c6a4798fa726c870b671c4a0056cce68, SUCCESS; raw PHASE7_REVISION_CLIENT_OK, PHASE6_NOTEBOOK_BROWSER_UI_OK and PHASE7_REVISION_BROWSER_UI_OK. Earlier transient loading-text assertion failures corrected with actual server RPC barrier/account-switch/response-release verification, not skipped security check. See 9.42 historical checkpoint.
- [x] Implemented immutable same-version, linked completed-revision comparisons and separate exam/revision/daily completed-attempt aggregates. SQL 93099cb127824dfca47a61fdc3fc737a0a2246bb; authenticated API 01d79ac6c60f2a9b8d191c24c15d4504dbd498d0; client 2c6aad24a2e865fc74c479e8e5e6b803e0aa3797. Accuracy gain applies only to selected wrong/unanswered subset, not whole exam; unlinked revision noncomparable. No duplicated content or legacy score/rank mutation. Metadata-only owner access after pass expiry; counts repeated opportunities, not unique mastery.
- [x] [CI 48346017185](https://github.com/afsar069/akexplained-site/actions/runs/48346017185), job 148453198085, tested c91033f2f02c5c7851821cefe08f8d89a3d5b6a9, SUCCESS. Raw logs PHASE7_IMPROVEMENT_METRICS_OK, PHASE7_IMPROVEMENT_AUTH_CLIENT_OK, PHASE6_NOTEBOOK_BROWSER_UI_OK and PHASE7_REVISION_BROWSER_UI_OK. SQL test 92cbac44a833b911b3810c01bb5d305975f88257, API/client test 46e79e0f23f807be6348377d7a333551aa35aa9f, workflow c91033f2f02c5c7851821cefe08f8d89a3d5b6a9. Confirm PHASE7_IMPROVEMENT_METRICS_OK, PHASE7_IMPROVEMENT_AUTH_CLIENT_OK and overall conclusion. Prior P3–P6 local runs 48344032051/48344480905 outstanding at checkpoint. [Technical report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase7.md) 9fe9d41a1857b52c08eff9088ca054d9bb43ff83.
- Next exact action: add staged revision-result comparison display; implement intelligent priority for unresolved repeated mistakes and optional unanswered, current exact version/access, then Daily/UP AP dedicated secure integration, real local Supabase/advisors and packaged replay. P7 PARTIAL; no runtime merge, hosted schema, student writes or additional paid resource.

### 9.44 Phase 7 intelligent revision prioritisation — 2026-12-09 (PARTIAL)

- [x] Built deterministic certified current-version priority selector: repeated wrongs, single unresolved wrongs, optional unresolved skip-only, exclude removed/mastered; current entitlement, bounded discovery (200 candidates/100 logical sources), selection up to 50 and 24 banks. Default student start 20, optional unanswered enabled. Sparse request record and frozen manifest exact replay; separate priority-revision mode/group. SQL bbd4e04c9c20407c5e8ad09122fe99f5ac670448, API 353dc4e1d7e3d9914bb964dff390c6b04971578e, client 22f5c71275b9ed831c3255c048c95da407472a8d. Global priority, not notebook category filters; fewer questions possible. No new service, old score/rank mutation or live changes.
- [x] Staged comparison display and personalised practice UI/route implemented: 14771efb52d661dd0e61ac867bb3c43d755e0662, 916b764bd3d39b80941c894d4a3415b7e521ee94, e8f2095fe6df4c644f173d02206a220dcc3d372a, 9b0a91399d6cbd1f260260481125288ea545d5ee. No new production opt-in/route.
- [x] Initial [CI 48349560983](https://github.com/afsar069/akexplained-site/actions/runs/48349560983), job 148466004581, tested b61cd2157d671c219e0bfed529f27d06fe35e2c0, SUCCESS. Raw PHASE7_PRIORITY_SELECTION_OK, PHASE7_PRIORITY_AUTH_CLIENT_OK, previous improvement/client and revision browser checks including comparison rendering passed. CBT regression 48349214095 and prior real local P3–P6 regression 48344032051 SUCCESS.
- [x] Additional browser test 3eae43d2a384aa032254f12f80b307a84f7dfd97 [CI 48349631671](https://github.com/afsar069/akexplained-site/actions/runs/48349631671), job 148466268448, SUCCESS; actual PHASE7_PRIORITY_BROWSER_UI_OK and PHASE7_REVISION_BROWSER_UI_OK. Enhanced fixture CI 48349803570 failed on SQL dollar delimiter syntax, not candidate SQL; corrected fixture b9efcfc787fd65e8285156df32f412302e7c3ee8.
- [x] Corrected enhanced [CI 48350269937](https://github.com/afsar069/akexplained-site/actions/runs/48350269937), job 148468552224, tested b9efcfc787fd65e8285156df32f412302e7c3ee8: steps 23 (enhanced mastery/resolved skip/expired-paid SQL) and 24 (authenticated client) completed SUCCESS. Runtime unchanged from previously verified browser run.
- [x] Final repeated browser steps 25–26 and overall CI 48350269937 SUCCESS; actual priority and revision browser markers confirmed. Fourth milestone verified. Local regressions 48344480905/48349214109 no jobs yet; P3–P6 only. [Technical report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase7.md) 8b8b8994e2f950508653cb2e242eb86ae7018810.
- Next exact action: confirm latest CI, fix failures if any; implement compatible secure Daily Quiz and UP AP data-iq adapter preserving stable question IDs, permutations, immediate feedback, guest/paid behavior. Then P7 real local Supabase/security and exact packaged migration replay. Production untouched, no additional paid resource; P7 remains PARTIAL.

### 9.45 Phase 7 Daily Quiz and UP AP instant integration — 2026-12-09 (VERIFIED in isolated tests; P7 real local gate pending)

- [x] Fourth milestone final regression CI 48350269937, job 148468552224, SUCCESS; raw priority SQL/API/browser and revision browser markers. Earlier local P3–P6 runs 48344032051 and 48349214109 SUCCESS.
- [x] Implemented trusted opt-in instant catalogue, 20 Daily Quiz topics/40 levels plus UP AP public 90-question paper, total 41 levels/2,090 questions; unchanged stable IDs, separate iq- namespace, no cross-source collisions. Real two-option True/False compatibility without padding, unchanged four-option CBT contract. SQL 659d5d4726b71bd85ca974829dd2e7d2469b060e, 67842a49d0e776a6e3ed620a747b440743d632c8; resolver caf46087e2dacca4dc3b3583d954211067d10efb, ee44c98bd550c7db8f1ccb23ee0343294f12b1c6. Only public canonical instant sources, not arbitrary gated content.
- [x] Signed-in instant daily mode with immutable run/first answer, immediate server feedback, exact replay, current proof, history/early stop and skipped slots, daily notebook/priority/linked revision support, separate mode totals. Default 24h recovery deadline without visible timer; no invented per-question timing. Public files expose public answer keys, so practice evidence not exam integrity certification. API f05501e68c8a99a6c64f17c544662d1d7de3d64f; client 64586bac656c4cfe6d784e26fc84dbe558834698; opt-in existing markup adapter 284a4c01504145682295adbe748251d346fc07e3, 8b785a37326bb1e7820d42449019e144b935ebf9, fb1f8a7456afde592538b31e46d43c498ea53f5b, assets/instant.js 5c3dde0324f1d988998721c48dee8171382a1f9c. Guest unchanged; no production opt-in, no signed-in legacy writes or localStorage, no old data import. Final host/privacy/UX parity remains P8/P11.
- [x] [CI 48353272098](https://github.com/afsar069/akexplained-site/actions/runs/48353272098), job 148479382383, tested ae25638f750f80c4a8607de056e49f0b7d065244, SUCCESS. Actual PHASE7_INSTANT_SQL_OK, PHASE7_INSTANT_CATALOGUE_OK 41 2090, PHASE7_INSTANT_API_CLIENT_OK, PHASE7_PRIORITY_BROWSER_UI_OK, PHASE7_REVISION_BROWSER_UI_OK, PHASE7_INSTANT_BROWSER_UI_OK. Earlier catalogue failed on two options and Chromium fixture missing result markup, both corrected. Enhanced two-option SQL fixture de919a6f4a71e924dc97d805ea040dca92994374 [CI 48353461675](https://github.com/afsar069/akexplained-site/actions/runs/48353461675), job 148480079306, tested de919a6f4a71e924dc97d805ea040dca92994374, completed SUCCESS; actual PHASE7_INSTANT_SQL_OK, PHASE7_INSTANT_CATALOGUE_OK 41 2090, PHASE7_INSTANT_API_CLIENT_OK, PHASE7_PRIORITY_BROWSER_UI_OK, PHASE7_REVISION_BROWSER_UI_OK, PHASE7_INSTANT_BROWSER_UI_OK. Fifth milestone verified. [Technical report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase7.md) 900aba32f5780ed3e6613ede1fef305d4899c72b.
- Next exact action: disposable local Supabase P7 migration (phase7-attempt-revision.sql, phase7-improvement.sql, phase7-priority.sql, phase7-instant.sql in order), real Auth/REST/browser incl actual instant catalogue/current proof, cross-device, short options and ownership/revocation/access, all revision/priority/improvement security tests, advisors, CLI candidate packaging and exact replay. P7 PARTIAL until final gate passes. No runtime merge, hosted schema, student changes or additional paid resources.

### 9.46 Phase 7 final local Supabase acceptance — 2026-12-09 (VERIFIED)

- [x] Prior five milestones verified in isolated tests. Added real local Auth/REST/security/Chromium acceptance test f17310731dd71c5ee9d23a8e60d180b42f0db1a2, actual combined public catalogue and two-option question, exact start/answer/revision/priority replay, daily totals and improvement, synthetic paid expiry, real session revocation, cross-device resume, owner isolation and direct RPC denial, actual built instant and CBT browser flow. No hosted Google or production verification claim.
- [x] Local workflow cc28ec16c4e8668ab8ab7e022978e6451b98cb1d appends P7 migration (phase7-attempt-revision.sql, phase7-improvement.sql, phase7-priority.sql, phase7-instant.sql), CLI-generated candidate, up/list/up replay, boundary audit, real P7 test and advisor CLI; exact cmp for future packaged candidate. Added P6/P7/instant path triggers. [Technical report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase7.md) 2ec9c83728b8bff67142ac6ef4c14525b74f2a5d.
- [x] Preceding local regression [48356500043](https://github.com/afsar069/akexplained-site/actions/runs/48356500043), job 148491051069, SUCCESS through P6 (33 INFO, 0 WARN, 0 ERROR); isolated [48356499937](https://github.com/afsar069/akexplained-site/actions/runs/48356499937), job 148491045123, SUCCESS all P7 SQL/API/client/browser, 41 levels/2090 questions. Actual logs verified.
- [x] [Local CI 48356567982](https://github.com/afsar069/akexplained-site/actions/runs/48356567982), job 148493625522, tested cc28ec16c4e8668ab8ab7e022978e6451b98cb1d, SUCCESS. Raw PHASE7_GENERATED_MIGRATION 20261209170827_adaptive_revision_candidate.sql, PHASE7_LOCAL_MIGRATION_REPLAY_OK, PHASE7_SECURITY_BOUNDARY_OK, PHASE7_REAL_AUTH_REST_SECURITY_OK, PHASE7_REAL_LOCAL_BROWSER_OK, PHASE7_PROVIDER_ADVISORS_OK. 37 INFO (9 unindexed FK, 2 fixture tables no primary key, 1 unused index, 25 service-only/private/fixture RLS-without-policy), 0 WARN, 0 ERROR. P3–P6 regression PASS; P9 retains performance/index assessment.
- [x] Exact CLI-generated package committed f5e0ae2e9929ac5ed979fceb2e6d9510ebee3e79, supabase/migrations/20261209170827_adaptive_revision_candidate.sql, blob 64041388ea3baf83847ac9947973bd5f87abba0a, 52,410 characters. Four tested source blobs identical to branch, concatenated in order, exact GitHub read-back. [Updated technical report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase7.md) 7b88403d2fe91592d19390ec0dc3635878831510.
- [x] [Final packaged replay CI 48358491170](https://github.com/afsar069/akexplained-site/actions/runs/48358491170), job 148498183158, tested f5e0ae2e9929ac5ed979fceb2e6d9510ebee3e79, SUCCESS every step. Raw PHASE7_PACKAGED_MIGRATION 20261209170827_adaptive_revision_candidate.sql, PHASE7_LOCAL_MIGRATION_REPLAY_OK, PHASE7_SECURITY_BOUNDARY_OK, PHASE7_REAL_AUTH_REST_SECURITY_OK, PHASE7_REAL_LOCAL_BROWSER_OK, PHASE7_PROVIDER_ADVISORS_OK. 37 INFO, 0 WARN, 0 ERROR from database advisors. Prior P3–P6 regression PASS; exact migration blob unchanged 64041388ea3baf83847ac9947973bd5f87abba0a. Separate GitHub checkout Node.js 20 deprecation warning recorded for dependency review P10.

### 9.47 Phase 7 final acceptance — DONE (2026-12-09; non-production)

- [x] Six of six local milestones verified, including public instant integration (41 source levels / 2,090 questions), linked revision/improvement, priority, real disposable Supabase Auth/REST/security/Chromium and exact packaged replay. [Final P7 technical report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase7.md) fe4e6c104a51ab704ad904e16ad80de1193c9c0e.
- Next exact action: P8 student dashboard and admin aggregate analytics audit. Read permanent rules and P7 final report; inspect actual dashboard/admin routes, assets/dashboard.js, current progress, ranking, catalogue and entitlement contracts, and main-versus-feature changes. Establish desktop/mobile/TWA baseline and explicit metric definitions; distinguish unique progress from attempt-weighted activity, exam from revision/daily, and recovered legacy claims from certified evidence. Define owner-bound student metadata and least-privilege admin aggregates, reuse existing infrastructure, keep existing UI and ranking unchanged and new views behind staging flags. Implement and test isolated first increment, record technical report and CI. P8 not started.
- No hosted schema, runtime merge, production student writes or additional paid service. P9 performance/index and storage target, P10 full-system parity/security and migration tests, P11 staging/approval and P12 deployment remain required. No unsupported historical data or hosted Google/TWA verification claim.

### 9.48 Phase 8 started — student dashboard and admin analytics (2026-12-09; PARTIAL)

- [x] Source audit: main and feature dashboard/admin JS/HTML/CSS and existing leaderboard migration identical; existing dashboard legacy keyset max 10,000, latest unique marks, visitor-local streak, 3 answers/70% weak-topic threshold, British/World current live accessible pool, pass/trial/admin gating. Existing Students page uses profiles/attempts/runs, current paper_admins allowlist, photo moderation. Preserve legacy UI, rank, navigation and entitlement logic; browser baseline and real TWA verification remain later. New analytics separate, no legacy double-counting or guessed coverage. [P8 technical report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase8.md) afcac6b43ebb039767b491baa03b2ac1f697c43b.
- [x] Owner-only read-only certified student overview RPC and strict opt-in authenticated API implemented: SQL 873a0674cbbae0ee71315f4eb046b321c21bdab7, a0df9729294bbbf1ec4cf9498770c371cbd4d771; API c2464347bf2e657343e6ad7103aa0b8de2bd544d. Separate exam/revision/daily totals, historical unique assigned/answered/latest correct, latest registered version subset (not coverage), notebook mastery/repeated/unresolved/removed, 30-day UTC completion activity, last ten linked same-version revision comparisons, legacy claims explicitly not server scored. Metadata-only, no question IDs/content, no new table or rank writes.
- [x] [CI 48360287176](https://github.com/afsar069/akexplained-site/actions/runs/48360287176), job 148504671126, tested 2856b4f708314c7d0adad0f1bfe8ef62ae477630, SUCCESS. Actual PHASE8_STUDENT_OVERVIEW_SQL_OK and PHASE8_STUDENT_OVERVIEW_API_OK plus PHASE7_PRIORITY_BROWSER_UI_OK, PHASE7_REVISION_BROWSER_UI_OK, PHASE7_INSTANT_BROWSER_UI_OK. First isolated SQL/API foundation verified; no P8 real Supabase or client/UI acceptance yet. Next exact action: validated session-bound overview client, detailed topic/writer/period and timing/coverage/improvement metrics, then staged existing student dashboard integration/browser parity, owner-only admin aggregates + staged Students page, real local Supabase/advisors and exact CLI migration replay. P8 remains unchecked. Production untouched, additional cost zero.

### 9.49 Phase 8 detailed learning analytics — 2026-12-09 (VERIFIED; see 9.50)

- [x] Implemented owner-only mode-specific detail SQL 1524f6a3f77b4a47e7b00e57d313391fc86481dc: canonical topic/writer/period groups, separate historical opportunity counts and latest distinct answered stable IDs, minimum three distinct answers/70% strength threshold, untagged/insufficient explicit, max 20 groups per dimension + total; changed tags can occur across historical groups, never sum as unique. 28 UTC completion days (null if no accuracy), answered-slot client-reported timing with unknown sentinel excluded and sample counts; last ten consecutive completed same immutable standard bank exam comparisons, no cross-version/custom comparison. Existing linked revision comparison unchanged. Current accessible coverage not inferred; explicitly unavailable until trusted pool parity. Legacy progress/rank unchanged, no content or personal IDs, no new stored rows.
- [x] Authenticated strict studentDetail action 00d409500ac443d46494fac5fa303dc7109cb50d; account-bound validated overview/detail client 4a918f99f6321cb17d7f65d7f80d8f18d86845b1, no active-attempt mutation. Tests SQL 1b8074bd33c8820dde3300a4f96501b2a628ece2, API/client 8386bb35f327aab39aa26a2f97aae29e19d35e14, workflow 4d66cbe06fe00ff14694dec46fdbf1aa8bdc70a0.
- [ ] Initial CI 48363063497, job 148514573616, failed on UTC trend SQL day alias (prior overview SQL/API passed). Corrected SQL alias commit 38f612fdcffe37d04feb8da12d274cfae7f4bb26. [Corrected CI 48363377575](https://github.com/afsar069/akexplained-site/actions/runs/48363377575), job 148515692892, tested 38f612fdcffe37d04feb8da12d274cfae7f4bb26, verified steps 27–30 SUCCESS including detailed SQL and authenticated client. Final prior browser regression pending; require raw PHASE8_STUDENT_DETAIL_SQL_OK, PHASE8_STUDENT_DETAIL_API_CLIENT_OK and whole regression SUCCESS before closure. [Technical report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase8.md) 79ab1215d8698c839768afc4ddb0c3411580bd6c.
- Next exact action: after verification, staged student dashboard integration using validated overview/detail and canonical reference names; preserve current cards/rank/coverage and desktop/mobile UI, fail closed on auth changes, explicit empty/error/sample labels, actual built page browser parity. Then admin aggregates with existing paper_admins and real local provider verification/package. No hosted schema or runtime merge/student changes/additional paid resource. P8 remains unchecked.

### 9.50 Phase 8 student dashboard integration — 2026-12-09 (VERIFIED)

- [x] Second milestone corrected CI 48363377575, job 148515692892, tested 38f612fdcffe37d04feb8da12d274cfae7f4bb26, completed SUCCESS; raw PHASE8_STUDENT_DETAIL_SQL_OK, PHASE8_STUDENT_DETAIL_API_CLIENT_OK and prior browser regressions. 
- [x] Added staged student dashboard integration assets/dashboard.js d2d8e8e0773c8ffcd61d55d91885bbd9b5220958, scoped dashboard.css 94eebee09176d73c21c8934bee430106704c7fad, UI module 5238b73dc30e4c1a4c9c5282db64f866b4ebbd41. Explicit host opt-in on main dashboard only; unchanged production template/old cards/navigation/rank/coverage, canonical names, overview and mode/dimension details, historical/legacy distinctions, sample limits, null timing/accuracy, 28-day UTC breakdown, comparison, account invalidation and stale response isolation. Four columns desktop/two mobile; appended panel. No client data persisted.
- [x] Actual Eleventy-built dashboard browser test 23407215d8f9fbe9ffdf45853eb23e97d583d553 and workflow 1f5dba4b6e05e91a13f3e0af9b8e74aa63eb08d2. Initial CI 48365356673, job 148522741865, passed P8 SQL/API/client but failed site build (npm ci requires absent lockfile). Workflow fix eca691e5d5dd6a1af5cacba419ea715170643900 reuses verified pinned local build install. [Corrected CI 48365783089](https://github.com/afsar069/akexplained-site/actions/runs/48365783089), job 148524244313, tested eca691e5d5dd6a1af5cacba419ea715170643900, completed SUCCESS. Actual Eleventy build copied 2128/wrote 1661 files, raw PHASE8_STUDENT_DASHBOARD_BROWSER_OK at 17:48:35 UTC and all P8 SQL/API/client and prior browser regressions passed. Synthetic Auth/legacy reads/RPC with actual built UI and authenticated HTTP, external scripts excluded; no hosted header/quote-wall/TWA claim. Third milestone verified. [P8 report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase8.md) 8b940a55221c1cc00625552f05da07d87f144361.
- Next exact action: least-privilege admin aggregate analytics using existing paper_admins allowlist, server-side recheck/revocation, mode totals, activity, sampled difficulty and revision effectiveness, staged Students page. Then real local P8 Supabase and exact packaging/replay. Coverage/rank migration parity and actual hosted/TWA checks remain P10/P11; no production activation, runtime merge, student writes or additional paid resource.

### 9.51 Phase 8 admin analytics integration — 2026-12-09 (VERIFIED)

- [x] Actual paper_admins ACL/membership audit: existing own-row authenticated SELECT, RLS, membership managed by SQL. New minimal SELECT(user_id) for service_role only, no new client or membership-write permissions. SQL 32f346e372b862bb7a700dc65a8d2f3c31cd14da checks membership per request; strict default-off API bb059f80cbdceeb439594bde39517835355ed3d7, validated session-bound client e3a58658167b66e6fe2a6943bb68a3aab90f4d20. No profile/email/question/key exposure or new stored rows.
- [x] All-time tracked learners, rolling 7/30-day active learners; 30-day mode-separated activity, topic difficulty latest learner/version answer with >=3 learners and >=10 samples, max 20 lowest accuracy groups; repeated wrong learner/stable-ID pairs in selected mode and up to 100 comparable recent linked revisions. No causal, individual-question drill-down or ranking/coverage claim. Existing roster unaffected; staged aggregate panel 8c0d14f2bc27bfc0e3c4725982a604bb4263a380, CSS 30ac8c9321eac4aebb7f24e06fb9638b31c384f5, assets/admin.js 78eeef8d77c251dc665ba04adbd8547076568380. Explicit opt-in, refresh/mode, clear on denied request or account change; existing live template unchanged.
- [x] SQL/API/client/built Chromium tests 5784c99ef30b9a537ac44fd21d1099dc310e962d, 25e16e0351572631c7ef4df476e67db4dad98d76, 2b8e14fdd867897fd08bbdd6ee694cba2583bb7b, workflow ffb9265786956e7ddc4575ca31b7d7562a1fbd46. Initial CI 48368053746 job 148532321192 failed on missing topics.name in old isolated fixture. Test-only fix a8e462c07776e3caf6fe69c5f741e7d68fc1f379 adds name/grant and resets synthetic attempts within rollback. [Corrected CI 48368304069](https://github.com/afsar069/akexplained-site/actions/runs/48368304069), job 148533228260, tested a8e462c07776e3caf6fe69c5f741e7d68fc1f379, completed SUCCESS. Actual PHASE8_ADMIN_OVERVIEW_SQL_OK, PHASE8_ADMIN_OVERVIEW_API_CLIENT_OK and PHASE8_ADMIN_DASHBOARD_BROWSER_OK; full site build and previous student/browser regression PASS. Fourth milestone verified in isolated tests. [P8 report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase8.md) 967b045b35af70750755177de5c17ba00d3e3099.
- Next exact action: fifth milestone real disposable local Supabase P8 integration. Isolated paper_admins fixture; three SQL modules ordered student-overview, student-detail, admin-overview, CLI candidate, real Auth/REST and built student/admin browser membership/revocation/ownership tests, security/advisors, exact packaging/replay. Add phase8/admin/dashboard triggers to local workflow. No hosted schema, runtime merge, student changes or additional paid resource. P8 remains unchecked.

## Owner's permanent development and handover rules (2026-12-09)

- **Simple for students and admins; technical complexity belongs in the backend and AI-maintained automation.** Use familiar navigation, simple English, sensible defaults, clear feedback and minimal manual steps. Do not make the owner run SQL, terminal commands, sync scripts, or routine maintenance when an authorised automation can do it safely. Prefer reliable reusable architecture to unnecessary complexity; document any trade-offs.
- **Zero additional paid services or upgrades.** Stay within existing free-plan limits; use free public-repository standard GitHub Actions runners and disposable local Supabase/Postgres testing. Never create a billable hosted staging branch, resource, or subscription without a new explicit owner decision. Monitor capacity rather than silently increasing cost.
- **Repository is the durable handover, not chat memory.** Before each session, read AGENTS.md, CLAUDE.md, docs/accounts-status.md, docs/future-plans.md and the relevant feature-branch technical report. Verify the branch head and outstanding CI runs rather than trusting stale notes. At the end of every development session, update the master roadmap and relevant technical report with verified changes, branch, commit/PR links, file paths, tests and results, unresolved errors/blockers, assumptions and decisions, production state, and the exact next action. Mark done only after verification; distinguish built, tested, staged and live. Record a pending CI run ID and check its final result on resume. Do not restart completed work or repeat failed approaches without a reason. Keep handovers useful to any AI agent without access to previous chats.
- Preserve existing student data, access, ranking and live behavior. No adaptive-tracking production activation, schema migration or runtime merge before complete system verification and explicit owner approval. No credentials, personal records, or private/gated question content in this public repo. Docs-only checkpoints may be committed on main; runtime changes stay on the feature branch.


## Literary Theory chapter cards — 2026-12-09
Owner approved only four columns on desktop and the plain `Read chapter →` CTA from the two-change demo. Scope: all eight Literary Theory part pages only; tablet/phone grid, artwork, header, navigation, links, availability and other series stay unchanged. Scoped `.ltx-chcards-theory` in `assets/site.css`, conditional class in `_includes/ltx-part.njk`, optional `plainRead` macro argument in `_includes/ltx-chcards.njk`. Branch `design/literary-theory-four-card-read-link`. Source replacements checked; full Eleventy build/link checks and production deployment pending. No database changes or paid service. Next: verify build, review PR and deploy on owner's explicit approval (already given).

## Adaptive tracking — 2026-12-10 verified continuation

Historical sections above are preserved from main, including earlier superseded status reports and benchmark targets. The following newer verified checkpoints govern current status; the owner withdrew the mandatory 80% target. P1–P9 DONE in their defined scopes; P10 PARTIAL, P11/P12 release gates remain mandatory.

### Phase 8 final closure — 2026-12-10 (DONE; non-production)

- All five Phase 8 milestones accepted. [Technical report and full evidence](adaptive-tracking-phase8.md); closure commit e9e5fd5909554811495e36ee424db3df953cf621. [Final CI 48463512776](https://github.com/afsar069/akexplained-site/actions/runs/48463512776), job 148869594624, package commit 9466293fa26423bbfad7261729f115a978424432, completed SUCCESS on all steps. Exact candidate `supabase/migrations/20261210031819_adaptive_analytics_candidate.sql` replayed successfully; Auth/REST, security boundary, real built student/admin dashboard Chromium and previous regression markers verified. Advisors 37 INFO, 1 WARN (synthetic membership RLS performance), 0 ERROR.
- P9 is the next development step: actual storage (heap/index/TOAST and all persisted metadata), read/write latency, network and representative growth benchmark against equivalent baseline; investigate RLS/index performance; retain free plan and minimal user/admin complexity. No fabricated saving, hosted schema change, data mutation, paid resource or main merge. Production gates P1 and P10–P12 remain binding.
- Roadmap reconciliation note: current branch's `docs/future-plans.md` lacked historical sections after 9.6 compared with commit 4e71d328b76b4730bb11d449c7be6d9123f09c05; P2–P7 checkbox status in this copy is stale relative to their technical reports and historical checkpoints. Existing contents and unrelated checkbox values preserved during P8 closure; reconcile those earlier entries against their verified technical reports separately, without marking unverified recovery or release gates complete.


### Phase 9 final closure — 2026-12-10 (DONE; non-production)

- [Technical report](adaptive-tracking-phase9.md), closure commit ebd264b602f495183c4de4c63985d5a7a8080e58. Final CI 48476872024/job 148914484679, package commit 8070b34d768912d0d0bccf1ae14a20cbcf339e7e, all steps SUCCESS. Exact `supabase/migrations/20261210050423_adaptive_receipt_candidate.sql` replay/security/advisors passed (36 INFO, 1 WARN, 0 ERROR). Real mixed synthetic workload 280 attempts/18,800 slots, matched attempt physical saving 42.03%, illustrative shared growth saving 29.29%; warm repeated bank logical request reduction 98.89%, real resume upstream request reduction 96.50%, no security checks removed. These are local measurements, not live guarantees. Retain v1 encoding/default fillfactor; select database-confirmed receipt for staged integration. No production activation, main merge, paid resource or student data mutation.
- P10 next: staged full-system integration and migration/recovery/ranking/security/browser regression verification, including selected receipt and fallback, cross-device/offline/timer/guest/paid-free access. P1 account recovery/backup and P11/P12 release gates remain binding. Earlier stale roadmap entries preserved pending evidence reconciliation; no unverified milestones marked complete.


### Phase 10 start — 2026-12-10 (PARTIAL)

[Technical plan](adaptive-tracking-phase10.md). Integrated local runtime composition and explicit original/receipt publisher switch committed; actual cross-device/legacy isolation/security test and CI 48480851457 initiated; acceptance pending. Earlier stale P2–P7 checkboxes reconciled against their explicit final technical reports and CI references only, not a claim of hosted completion. Historical roadmap discrepancy remains recorded; did not replace the current file or erase newer notes. P1 recovery/backup and P11/P12 release gates remain open. No production changes or additional paid resources.


### Phase 1 renewed recovery verification — 2026-12-10 (PARTIAL)

[Recovery checkpoint and private backup procedure](adaptive-tracking-phase1-recovery.md), commit 23024b555ac6f8a7543d5ebda2ee32d721e1b8d6. Updated read-only inventory: 2,620 answer rows, 30 CBT and one Daily run, one latest result, 491 distinct historical/latest wrong IDs; 460 unique live gated and 31 unique public matches, no unmatched or ambiguous IDs in checked inventory. Exact one-statement export format validation (652,549 bytes, row count and SHA-256/JSON roundtrip checks passed); generic recipe `tools/adaptive-tracking/phase1-private-export.sql`, no student identifiers or raw data committed. Account identity confirmation and actual independent encrypted file/readback remain outstanding, original device reset trigger unknown. Do not mark P1 DONE or restore until verified. No live mutation or production activation.


### Phase 1 owner identity confirmation — 2026-12-10

The owner explicitly confirmed that the reported student and the matching candidate account display name refer to the same person. Identity milestone complete; [private recovery checkpoint](adaptive-tracking-phase1-recovery.md), commit 8b82443b0722fb47e7f23bebf63944d667b8501d. Earlier pending identity checkpoints are superseded. Independent encrypted backup/export readback and original device reset cause remain outstanding. No student identity, UUID or raw data committed, no production restoration authorized or applied. P1 PARTIAL, P11/P12 release gates binding.


### Phase 1 independent backup verified — 2026-12-10

Actual owner-confirmed account recovery snapshot (2,620 answers, 31 runs, one latest result; 652,549 UTF-8 bytes) encrypted inside DB with existing pgcrypto OpenPGP AES-256, 35,495 encrypted bytes. Exact decrypt comparison passed; owner-only unshared independent Drive destination and exact ciphertext read-back verified. No private identifiers, ciphertext, key, hash or backup link committed. Recovery passphrase delivered separately to owner, must be securely retained. [Phase 1 recovery checkpoint](adaptive-tracking-phase1-recovery.md), commit 0e64e9e8f71ea7d2abce0dc013ccbc6b8530d84d. Supersedes earlier backup blockers. No live restoration, schema change or paid resources. Not a full-project backup. Only original reset cause investigation or explicit owner acceptance of documented unresolved historical gap remains before P1 closure. P1 PARTIAL; other release gates unchanged.


### Phase 1 final closure — 2026-12-10 (DONE)

Owner explicitly waived the original student's historical reset-cause investigation as unnecessary for the main build. Cause remains unknown; do not invent a diagnosis. All other P1 acceptance tasks verified: technical audit, owner-confirmed identity, 491 unique mapped wrong IDs, independent encrypted snapshot (2,620 answers, 31 runs, one latest result) and exact readback/decryption validation. [Final Phase 1 report](adaptive-tracking-phase1-recovery.md), commit 7e73e0cbe0df09cfe7b289c5c6755df13d6b4862. P1 DONE; earlier open P1 checkpoints superseded. Retain mandatory future-loss prevention, recovery/ranking/security/regression verification in P10, full-project backup/rollback and owner review P11, explicit activation P12. No production restoration, main merge, schema changes or added paid resources. Resume P10 from recorded checkpoint.

### Phase 10 expanded regression verified — 2026-12-10

[CI 48492254123](https://github.com/afsar069/akexplained-site/actions/runs/48492254123), job 148966181093, all steps SUCCESS. Integrated recovery/backfill idempotence and conflict rollback, unchanged existing legacy leaderboard, offline save retry and lost submit acknowledgement, optimized-runtime desktop/mobile CBT, build and internal-link audit (1,660 pages; 153,885 references; 2,802 distinct paths; 0 failures) verified. Advisors 38 INFO, 1 WARN, 0 ERROR. Actual ranking transition for new certified exams still pending. Main merge rehearsal CI 48492358693 failed exclusively in AGENTS.md, CLAUDE.md, docs/future-plans.md; no runtime conflict reported. Reconciled main historical rules/checkpoints with current feature-branch decisions, retaining unrelated Literary Theory plan. Need guarded current-main rehearsal and merged-tree tests. No main merge, hosted changes or added paid resources.


### Phase 10 current-main compatibility verified — 2026-12-10

Guarded temporary merge with main 4e71d328b76b4730bb11d449c7be6d9123f09c05, actual build/links [CI 48498173410](https://github.com/afsar069/akexplained-site/actions/runs/48498173410) SUCCESS (1,661 HTML pages, 153,998 references, 0 failures), entire merged-tree regression [CI 48498305867](https://github.com/afsar069/akexplained-site/actions/runs/48498305867) SUCCESS, 37 INFO/1 WARN/0 ERROR. Existing code and earlier milestones verified in disposable scope. No actual main merge. Next candidate: legacy baseline freeze and deduplicated certified ranking preview, code b3dd9ebf844bc91f77163ee0fdf063d126dc94eb, tests 4619267d809a28216c7f023ad255e1748223d1ee; [CI 48498950298](https://github.com/afsar069/akexplained-site/actions/runs/48498950298) acceptance pending. See [technical report](adaptive-tracking-phase10.md) for evidence and remaining API/board, coverage, rollback and performance checks. P10 PARTIAL; no hosted activation or extra paid services.


### Phase 10 ranking foundation verified; staged API/display integration — 2026-12-10

[CI 48499237542](https://github.com/afsar069/akexplained-site/actions/runs/48499237542) job 148989759703 all SUCCESS, PHASE10_RANKING_TRANSITION_SQL_OK, 39 INFO/1 WARN/0 ERROR. Legacy baseline freeze, certified unique/latest overlap and revision exclusion verified. Expanded service-only top-ten contract and narrow private identity projection, explicit session-bound rankingPreview API and existing staged dashboard/CBT renderer integrated; full SQL/Auth/REST/browser/security CI 48501927908 pending. [Detailed report](adaptive-tracking-phase10.md). No production merge, migration, freeze or activation; no paid resource. Next verify latest guarded CI, package exact migration, benchmark ranking and finish remaining release gates. P10 PARTIAL.


### Phase 10 final closure — 2026-12-10 (DONE)

[Final full integration CI 48509825659](https://github.com/afsar069/akexplained-site/actions/runs/48509825659), job 149024950360, all steps SUCCESS on tested feature 0e69ad649b3bccb20240c192859c1bc956b28eea and guarded temporary main 4e71d328b76b4730bb11d449c7be6d9123f09c05. Actual final worker private-cache/public-offline markers, entitlement and expiry checks, packaged ranking migration and benchmark, recovery, ranking API/browser, prior migration, full build and links (1,661 pages, 153,998 references, zero failures), provider advisors 38 INFO/1 WARN/0 ERROR verified. [Final technical report](adaptive-tracking-phase10.md), commit 50a71958c63dd20873cbe4af32a7a9a469d2fa08. P1–P10 DONE in defined scope; earlier P10 PARTIAL checkpoints superseded. P11 staged/preview full-project backup, restore and rollback rehearsal, actual catalogue/ranking cutover, hosted Google/TWA and owner review remain mandatory. P12 explicit activation approval. No live migration, freeze, main merge, production restore or paid resources. Do not interpret local success as live readiness. Next start P11 read-only release preflight.

### Phase 11 production backup preparation — 2026-12-11 (OPEN)

The owner confirmed that the Windows C: volume is fully decrypted and BitLocker protection is off. Establish owner-only encrypted storage and run the reviewed offline Windows preflight before starting the owner-local export. The actual production snapshot, its independent encrypted copy and isolated restore are still pending. A fresh read-only staging probe returned OPTIONS 204 and unauthenticated POST 401 at 11:44 IST, so the owner needs to disable the staging master flag and the endpoint needs a follow-up check. The physical staging APK adaptive API smoke passed. Physical offline/reconnect testing of the actual adaptive UI is still open. No production access, changes or cost in this checkpoint. [Phase 11 report](adaptive-tracking-phase11.md) · [Backup guide](phase11-owner-backup-guide.md) · [Acceptance checklist](phase11-final-acceptance.md)

The owner subsequently mounted a 2 GiB VeraCrypt volume on Windows. The original backup helper stopped on native CLI stderr in Windows PowerShell 5.1 during offline preflight. The corrected helper and synthetic regression check are ready. Next obtain the corrected owner-local preflight success marker before export. [Phase 11 report](adaptive-tracking-phase11.md#encrypted-windows-workspace-mounted-and-preflight-repaired--2026-12-11)

### Phase 11 database recovery verified — 2026-12-12 (PARTIAL)

Owner-local production SQL backup restored in isolated encrypted local Supabase; main, migration history and custom policy restore exit codes 0. All 72 dumped tables match row counts; zero mismatches. Recovery report, SHA-256 inventory and procedure saved privately. Off-site encrypted archive and decrypted 52-file manifest previously verified. Owner clarified a forced unmount was necessary after a normal unmount error; post-unmount integrity not established. Do not repeat successful database restore as routine. Next minimal read-only manifest/hash readback with Docker off, reconcile independent-copy/physical-media and full-service restore requirements, then physical adaptive Android offline/reconnect, current catalogue and rollback/release review. Staging master disabled (HTTP 503), secondary flags false owner-attested; Google and basic TWA passed. P11 OPEN; P12 blocked until explicit owner approval. No production changes or new paid resources. [Technical checkpoint](adaptive-tracking-phase11.md) · [Acceptance checklist](phase11-final-acceptance.md).

### Phase 11 read-only continuation — 2026-12-12

GitHub re-audit: main unchanged at 4609f5fb0ca5a3a934c9b1af3ceab06976c45de9; last recorded canonical deployment differs by one public American Renaissance question file, live deployment not re-probed. Regression 48795231269, benchmark 48795231061 and Windows guard 48795231071 SUCCESS; only Markdown differences from tested commit to previous handover. Existing pinned manifest helper reviewed and ready; post-force-unmount verification requires owner-local V: read-only mount, with R: unmounted and Docker off. No new restore or software installation needed. [Technical report](adaptive-tracking-phase11.md). P11 OPEN, no production changes or costs.

### Phase 11 post-unmount readback — 2026-12-12

Both sealed backup trees and manifest hash equality passed by inference from the verification script reaching its final evidence readback. Report and SHA-256 inventory readable; local RECOVERY-PROCEDURE.md missing and combined final marker not emitted. Recovery sequence remains in technical report. Owner confirmed V: unmounted; no further force error reported. R: integrity not checked. Next reconcile remaining Gate A scope and prepare actual isolated Android adaptive UI interruption/reconnect plus final catalogue and rollback review. No repeated database restore, production change, main merge or additional paid resources. P11 OPEN. [Technical report](adaptive-tracking-phase11.md) · [Acceptance checklist](phase11-final-acceptance.md).

### Daily Quiz Manager on feature/daily-quiz-manager

The four requested workflows are implemented and tested locally against the 40 public banks. The existing admin URL stays the same. See [Daily Quiz Manager](daily-quiz-manager.md) for the release sequence and validation. The site and publishing function require coordinated release (owner approved). No live content changed. No history panel or new storage service is planned.

### Admin improvements in order of effort

1. Built locally on `feature/admin-quick-improvements` from #436. Shared search, filters, pagination, complete free upload previews and error lists, older orders, and confirmation before a broadcast or paper status change. [Tests and release notes](admin-quick-improvements.md).
2. Next, add automatic publication checks that verify the submitted revision, article link checks, audience previews and a content progress view using existing registries.
3. Add self-service public uploads for NET Paper 2 PYQs, UP PGT MCQ days, mocks and PYQs, and the UP Assistant Professor English quick quiz. Extend paper editing and downloads while preserving paid access and IDs.
4. Add student question reports linked to the editor, website health and question bank audits with separate PYQ repetition handling, then bulk uploads with per-file approval.
5. Add student subscription filters, order exports and summaries, targeted scheduling, announcement targeting and review replies.

Phase 2 on `feature/admin-quick-improvements` is built and tested with phase 1. The owner approved combined publication. The dashboard includes focused content checks. Wider site health reporting, the five remaining publishing destinations and direct paper editing remain on the roadmap. See [release notes](admin-quick-improvements.md).

Phase 3 built on `feature/admin-question-manager` for the owner-approved release. [Question Manager and five free upload routes](admin-quick-improvements.md) cover the existing paper slots. Next are the phase 4 reports and audits.

## NET PYQ matching layout

[Local CBT checks and remaining source issues](net-pyq-matching.md). Owner approved publication.

## Phase 9 accessibility preview

[Two P1 fixes](phase9-accessibility.md) verified locally on feature/phase9-accessibility. Published via PR 450 and production assets verified. P2 deferred.

## Phase 10 trust and privacy

[Disclosure changes](phase10-trust.md) published via PR 451. Production disclosure checks passed.

## Phase 11 functional tests

[MCQ retake and availability fixes](phase11-mcq.md) published via PR 452. Production pages verified.

Phase 11 update — [native Retake Test button](phase11-mcq.md) published via PR 452. Production pages verified.
