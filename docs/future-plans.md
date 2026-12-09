# AK Explained — future plans (checked against `origin/main`, 2026-11-15; **section 7 added 2026-11-27**)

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
- Target **at least 80% reduction in additional test-history storage** against an equivalent conventional full-detail baseline. This is a benchmark target, not an achieved saving or a claim about the whole database. Measure the notebook, indexes, timing data, archive metadata and tracking overhead too; report both incremental and total-system costs. Never discard required history merely to meet a byte target.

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
- [x] P1 — Audit current engines, schema, tracking paths, ranking logic, RLS and storage; identify the reported student's account securely and establish what can be recovered. Back up recoverable data and document gaps. **DONE 2026-12-09; see 9.17 for accepted historical gaps.**
- [x] P2 — Design and benchmark compact encoding, immutable versioned bank references, schema/indexes, legacy compatibility and a rollback plan on representative data.
- [x] P3 — Build additive database migrations and secure persistence; implement idempotent writes, account ownership checks, conflict resolution, and historical attempt/review storage in a non-production environment. **DONE 2026-12-09; local foundation only, see 9.14.**
- [x] P4 — Implement safe legacy recovery/backfill using reliably attributable question IDs, existing runs, latest full results and available local attempts. Mark partial recovery honestly; never invent selected options, skipped answers, test associations or timings. **DONE 2026-12-09; non-production recovery foundation only, see 9.24.**
- [x] P5 — Implement cross-device resume, completed-set restoration, all-attempt history and fresh-attempt isolation for standard and custom tests. **DONE 2026-12-09; non-production acceptance only, see 9.33.**
- [x] P6 — Implement Mistake Notebook with category filters, deduplication, individual/bulk retry, keep/remove/restore, repeated mistakes and mastery states. **DONE 2026-12-09; non-production acceptance, see 9.40.**
- [ ] P7 — Implement adaptive wrong/unanswered revision and separate exam, mastery and improvement metrics; cover daily practice and other engines as applicable.
- [ ] P8 — Integrate student dashboard and admin aggregate analytics; preserve existing desktop/mobile/TWA UI, paid/free gates and all tracking behaviour.
- [ ] P9 — Benchmark actual bytes including indexes and notebook/revision metadata, read/write performance, network usage and representative growth; compare equivalent data against baseline; optimise and report actual saving.
- [ ] P10 — Pass migration/recovery, RLS and cross-account isolation, ranking integrity, duplicate submission, cross-device/offline, timer, question revision/reordering, guest, paid/free, browser/mobile and regression tests; run build and link checks.
- [ ] P11 — Complete staging/preview end-to-end verification, rollback rehearsal and owner review of the full working system; obtain explicit owner approval for activation.
- [ ] P12 — Deploy only after P1–P11 are verified and approved; confirm live behaviour and storage/security metrics. Keep the old path available until cutover is verified.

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
- [x] [CI 48353272098](https://github.com/afsar069/akexplained-site/actions/runs/48353272098), job 148479382383, tested ae25638f750f80c4a8607de056e49f0b7d065244, SUCCESS. Actual PHASE7_INSTANT_SQL_OK, PHASE7_INSTANT_CATALOGUE_OK 41 2090, PHASE7_INSTANT_API_CLIENT_OK, PHASE7_PRIORITY_BROWSER_UI_OK, PHASE7_REVISION_BROWSER_UI_OK, PHASE7_INSTANT_BROWSER_UI_OK. Earlier catalogue failed on two options and Chromium fixture missing result markup, both corrected. Enhanced two-option SQL fixture de919a6f4a71e924dc97d805ea040dca92994374 [CI 48353461675](https://github.com/afsar069/akexplained-site/actions/runs/48353461675), job 148480079306: steps 25–26 SUCCESS; repeated browser regression pending. No runtime changes after browser pass. [Technical report](https://github.com/afsar069/akexplained-site/blob/feature/adaptive-tracking-engine/docs/adaptive-tracking-phase7.md) 3109f65e639cf0cb9e046e583fb15ece12459a15.
- Next exact action: confirm enhanced final CI, then disposable local Supabase P7 migration (phase7-attempt-revision.sql, phase7-improvement.sql, phase7-priority.sql, phase7-instant.sql in order), real Auth/REST/browser incl actual instant catalogue/current proof, cross-device, short options and ownership/revocation/access, all revision/priority/improvement security tests, advisors, CLI candidate packaging and exact replay. P7 PARTIAL until final gate passes. No runtime merge, hosted schema, student changes or additional paid resources.

## Owner's permanent development and handover rules (2026-12-09)

- **Simple for students and admins; technical complexity belongs in the backend and AI-maintained automation.** Use familiar navigation, simple English, sensible defaults, clear feedback and minimal manual steps. Do not make the owner run SQL, terminal commands, sync scripts, or routine maintenance when an authorised automation can do it safely. Prefer reliable reusable architecture to unnecessary complexity; document any trade-offs.
- **Zero additional paid services or upgrades.** Stay within existing free-plan limits; use free public-repository standard GitHub Actions runners and disposable local Supabase/Postgres testing. Never create a billable hosted staging branch, resource, or subscription without a new explicit owner decision. Monitor capacity rather than silently increasing cost.
- **Repository is the durable handover, not chat memory.** Before each session, read AGENTS.md, CLAUDE.md, docs/accounts-status.md, docs/future-plans.md and the relevant feature-branch technical report. Verify the branch head and outstanding CI runs rather than trusting stale notes. At the end of every development session, update the master roadmap and relevant technical report with verified changes, branch, commit/PR links, file paths, tests and results, unresolved errors/blockers, assumptions and decisions, production state, and the exact next action. Mark done only after verification; distinguish built, tested, staged and live. Record a pending CI run ID and check its final result on resume. Do not restart completed work or repeat failed approaches without a reason. Keep handovers useful to any AI agent without access to previous chats.
- Preserve existing student data, access, ranking and live behavior. No adaptive-tracking production activation, schema migration or runtime merge before complete system verification and explicit owner approval. No credentials, personal records, or private/gated question content in this public repo. Docs-only checkpoints may be committed on main; runtime changes stay on the feature branch.


## Literary Theory chapter cards — 2026-12-09
Owner approved only four columns on desktop and the plain `Read chapter →` CTA from the two-change demo. Scope: all eight Literary Theory part pages only; tablet/phone grid, artwork, header, navigation, links, availability and other series stay unchanged. Scoped `.ltx-chcards-theory` in `assets/site.css`, conditional class in `_includes/ltx-part.njk`, optional `plainRead` macro argument in `_includes/ltx-chcards.njk`. Branch `design/literary-theory-four-card-read-link`. Source replacements checked; full Eleventy build/link checks and production deployment pending. No database changes or paid service. Next: verify build, review PR and deploy on owner's explicit approval (already given).
