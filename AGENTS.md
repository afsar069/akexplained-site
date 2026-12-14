# AGENTS.md — start here if you are an AI agent (Claude, Codex or another)

**`CLAUDE.md` is the full rulebook. Read it before you change anything.** This page is the short version of the
rules that must never be broken, so that any agent, or a new session, can carry on the work.
Where things stand today: `docs/accounts-status.md`. What each database table is: `docs/db-notes.md`.

## What this is
AK Explained (akexplained.com): a static site built with Eleventy and published by Cloudflare Pages from the
`main` branch, plus a Supabase project (accounts, quiz answers, login-only MCQ sets). The owner, Prof. Afsar Khan,
is **not a programmer**: explain in plain words, and when something must be done by hand give click-by-click
steps, one at a time. Chat may be in Hinglish. **Everything a visitor reads on the site is simple English.**

## Never break these
1. **The GitHub repo is public.** Never commit the questions of a login (or paid) MCQ set, nor any SQL that
   contains them. A file committed here is public for good, even if deleted later.
2. **Paid layer (rule 22, launched 2026-11-18):** everything that is not a public free file is paid; the dashboard and the
   free files stay free. Never make a paid paper free or a free file paid without the owner's word.
2b. **Free or login? Ask.** When question files arrive, the owner says which. If not said, ask before writing
   anything into the repo. Never assume free.
3. **Never put the Supabase secret key, any Razorpay key or webhook secret, or the GitHub article token (`ARTICLE_REPO_TOKEN`, rule 24),** in the repo, a chat, or a file, and never
   ask the owner to paste one. The owner types Razorpay secrets into Supabase → Edge Functions → Secrets themselves. The
   browser uses the public (publishable) key only; row level security protects the data.
4. **Nothing is invented**: no dates, titles, counts, prices, limits or hub texts that were not supplied or
   checked. Leave a placeholder and ask. Verify a fact on the provider's own page.
5. **Merging to `main` publishes the site.** Work on the feature branch; merge only when the owner asks
   (how: `CLAUDE.md` rule 5). `npx eleventy` must build clean and no internal link may 404 (rule 4).
6. **Never gate content that is already free** (articles, the Daily quiz, the free MCQ sets).
7. Anything destructive in the database (drop, delete, truncate) needs the owner's word first.
8. **Pictures: WebP, about 200 KB or less each** (owner, 2026-11-19). No heavy JPG/JPEG. Compress, inspect and check actual bytes before adding or replacing website artwork; keep agreed dimensions. **Article image width:** a standalone image must fill the text column, aligned with both paragraph edges, preserving its full aspect ratio without cropping. Small images are for layouts with text beside them; stack them at full text width on phones. Do not centre a smaller standalone image unless the owner explicitly requests it.

9. **Article artwork:** change the style with the literary age and keep scenes distinct within each article. Match clothing, buildings and weapons to the period; identify imagined scenes and reconstructions. Use small portraits of relevant writers or rulers beside prose where useful, labelled as modern interpretations when generated (see `CLAUDE.md`).

10. **The service worker (`sw.js`, rule 28).** It handles **same-origin GET requests only**, so a paid paper — which lives in
   Supabase, not in this repo — can never be saved on a phone. Never add another origin to that file, and never let it save
   `/admin/`. Pages and question files must stay `cache: 'no-cache'`: a stale page after a self-serve publish, or a stale answer
   after a correction, is worse than having no service worker at all. To switch it off, use the three lines in its own comment.
11. **The footer is hidden in exactly one place: the installed app on a phone** (`display-mode: standalone`, up to 1023px, "APP MODE" in
   `assets/site.css`, rule 28). A web visitor always has it. If you touch the footer's legal links, keep the copy in the menu drawer
   (`.app-legal` in `_includes/base.njk` and `404.html`) in step, because in the app they live only there.

## The jobs you will meet most
- **Publish an MCQ set**: free = `CLAUDE.md` rule 7 (files in `assets/questions/`, registry row in
  `_data/mcqSpec.json`; check new files with `python3 tools/mcq-skill/validate_mcq.py <files> --strict`; files from the UGC NET skill
  must already pass it). Login = rule 15: the owner normally
  uploads the file themselves at `/admin/upload-paper/` (the database checks it and writes the rows; nothing
  enters the repo), and `tools/mcq-skill/make_gated_sql.py` is the older SQL route. Either way the questions
  live only in the Supabase table `mcq_papers`, and the paper's pages are built from `_data/paperCatalog.json`
  (`tools/sync_catalog.py`). **Self-serve series need no build at all** (rule 17): the UP Assistant Professor Paper 2
  mock tests, the UP PGT mock tests, the UP PGT MCQ days (Days 11–60) and the planned English Literature login sets
  appear the moment the owner marks the paper Live, and disappear on Draft.
- **Publish a UP PGT English PYQ**: `CLAUDE.md` rule 23. Free years use public files; a login year has `access: "login"` and metadata only in `_data/pgtPyqs.json`, with questions only in `mcq_papers` (paid, like the PGT MCQ days). Run `tools/pyq/check_upload_file.py` first. The upload destination **UP PGT English — Previous-year paper** lists planned login years; Live/Draft opens/hides their cards and pre-built pages without a rebuild. 2000, 2002 and 2006 stay free.
- **Publish a UGC NET PYQ** (previous-year paper, free, no login): `CLAUDE.md` rule 18. Run `tools/pyq/prepare_pyq.py` on the tagged file; a
  question with two or more right ids becomes ONE (the owner's rule), recorded in `tools/pyq/decisions/`; then one line in `_data/netPyqs.json`.
  **A login-only PYQ** (`"access": "login"`) has no file in the repo: one registry line, and the owner uploads the questions at `/admin/upload-paper/` (rule 18).
  The generator's instruction is `tools/pyq/PYQ-TAGGER-INSTRUCTIONS.md`; check its file with `python3 tools/pyq/check_upload_file.py <file>` first.
  The registry carries Paper II/III, single 100-Q papers and NTA shifts (optional `shift`), oldest-first (2012 free on top).
- **Change the database**: rules 9 and 14. Test the SQL on a scratch local Postgres first, then apply it,
  read it back, run the security advisors, keep the migration file in `supabase/migrations/`. If you have no
  Supabase connection, write the SQL and give the owner the steps to paste it in Supabase → SQL Editor.

## How to check your work
- `npm install` once, then `npx eleventy` (the build also checks every question's topic and period tags).
- Browser tests: Playwright against `_site`, with Supabase mocked (`CLAUDE.md` rule 14).
- A cloud session cannot open akexplained.com: give the owner the live links to look at.

## Where the rules live
Question ids and tags: rules 11 and 12. Accounts, login, dashboard: rule 10. Access layers (free, login, paid):
rule 15. The owner-only **admin area** (`/admin/...`: upload, papers, notices to the dashboard bell, students,
reviews, payments — one allow list, `public.paper_admins`): rule 16. The paid layer (All Access pass, promo codes,
Razorpay; Razorpay secrets never in the repo or chat): rule 22. What is not built yet (R2 for big PDFs): rule 13. Daily quiz: rule 8. NET PYQs: rule 18. Self-serve publishing (a live paper shows with no rebuild): rule 17.
The installable app and the Android plan: rule 28 and `docs/android-app.md`.

## Owner's permanent development and handover rules (2026-12-09)

- **Simple for students and admins; technical complexity belongs in the backend and AI-maintained automation.** Use familiar navigation, simple English, sensible defaults, clear feedback and minimal manual steps. Do not make the owner run SQL, terminal commands, sync scripts, or routine maintenance when an authorised automation can do it safely. Prefer reliable reusable architecture to unnecessary complexity; document any trade-offs.
- **Zero additional paid services or upgrades.** Stay within existing free-plan limits; use free public-repository standard GitHub Actions runners and disposable local Supabase/Postgres testing. Never create a billable hosted staging branch, resource, or subscription without a new explicit owner decision. Monitor capacity rather than silently increasing cost.
- **Repository is the durable handover, not chat memory.** Before each session, read AGENTS.md, CLAUDE.md, docs/accounts-status.md, docs/future-plans.md and the relevant feature-branch technical report. Verify the branch head and outstanding CI runs rather than trusting stale notes. At the end of every development session, update the master roadmap and relevant technical report with verified changes, branch, commit/PR links, file paths, tests and results, unresolved errors/blockers, assumptions and decisions, production state, and the exact next action. Mark done only after verification; distinguish built, tested, staged and live. Record a pending CI run ID and check its final result on resume. Do not restart completed work or repeat failed approaches without a reason. Keep handovers useful to any AI agent without access to previous chats.
- Preserve existing student data, access, ranking and live behavior. No adaptive-tracking production activation, schema migration or runtime merge before complete system verification and explicit owner approval. No credentials, personal records, or private/gated question content in this public repo. Docs-only checkpoints may be committed on main; runtime changes stay on the feature branch.

## Adaptive tracking storage optimisation — owner rule, 2026-12-10

Storage optimisation rule (owner, 2026-12-10): maximise easily achievable, practical lossless storage savings; no mandatory percentage (80% is withdrawn as a release target). Preserve every existing function, feature, historical record, security boundary, score and access rule. Prefer minimal complexity for users and admins, existing free infrastructure, and measured benefits over invasive codec/schema changes. Do not delete information, weaken security, or add paid resources to chase storage numbers.
This supersedes any earlier numerical storage-saving target in historical plans or reports.

### Current adaptive tracking handover (2026-12-14)

**December 14, 2026. Advanced Admin Analytics is live.** [PR #401](https://github.com/afsar069/akexplained-site/pull/401) added a read-only report above the [Students list](https://akexplained.com/admin/students/). Only the approved owner with current admin membership can read it. It covers completed account practice. Saving is still optional. [Release checks](docs/adaptive-tracking-phase8.md#december-14-admin-release) · [Operating instructions](docs/adaptive-tracking-phase12-runbook.md#operating-admin-analytics).

**December 14, 2026. Student learning tools are live.** [PR #400](https://github.com/afsar069/akexplained-site/pull/400) adds [Mistake Notebook](https://akexplained.com/dashboard/?view=notebook), [Personalised Revision](https://akexplained.com/dashboard/?view=revision) and [Advanced Analytics](https://akexplained.com/dashboard/?view=analytics) to the signed-in dashboard. Choose **Save progress to my account** before starting a Daily Quiz or CBT. Completed account attempts supply the new tools. Earlier records stay separate. The server now uses `ADAPTIVE_RELEASE_STUDENTS=learn`. [Release evidence](adaptive-tracking-phase11.md#december-14-student-learning-tools) · [Operation and containment](adaptive-tracking-phase12-runbook.md#operating-the-student-release).

Signed-in students can choose account saving on Daily Quiz and CBT setup screens. Both [PR #398](https://github.com/afsar069/akexplained-site/pull/398) and [PR #399](https://github.com/afsar069/akexplained-site/pull/399) merged. Preserve regular practice, saved links, the production build flag, session checks and entitlements. Read the [release evidence](docs/adaptive-tracking-phase11.md#december-14-student-account-saving) and [operating instructions](docs/adaptive-tracking-phase12-runbook.md#operating-the-student-release). The initial migrations and baseline freeze are complete.

### Historical adaptive tracking handover (2026-12-12)

Read [Phase 11 actual database recovery checkpoint](docs/adaptive-tracking-phase11.md#phase-11-owner-local-actual-database-recovery--2026-12-12-database-row-count-verification-pass-release-gate-open) and [acceptance checklist](docs/phase11-final-acceptance.md) before continuing. Owner-local original SQL restore, migration history and custom policy restore returned 0; 72 tables matched counts, zero mismatches. Do not repeat the completed database restore by default. Owner reported Force Unmount after an error; do not treat shutdown as clean. Keep Docker off with the encrypted recovery volume unmounted. Next perform minimal read-only sealed backup integrity/readback verification; then remaining Gate A evidence, physical adaptive TWA offline/reconnect, catalogue/cutover and rollback review. Phase 11 remains OPEN; Phase 12 requires explicit approval. No secrets, private records, backups or credentials in the repository; no live changes or additional paid resources.
