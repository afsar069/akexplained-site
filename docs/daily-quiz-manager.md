# Daily Quiz Manager

Implementation on branch `feature/daily-quiz-manager`, based on `f777b8de`. Owner approved release. No database migration required. This expands the original correction-only scope of rule 26.

## Owner workflow

Open **Admin → Daily Quiz Manager**. The dashboard shows bank counts and missing explanations. **Manage questions** searches the selected bank. Edit keeps the ID. Replace allocates a new ID. Remove excludes a question from the next version. A bank must keep at least one question. Download JSON saves the current bank.

**Upload questions** adds questions to an existing bank. Choose **Update matching IDs** to correct an exported file. Omitted questions stay in place. Use the explicit Remove action for deletions.

**New quiz set** accepts a list or an object containing `questions`. Optional `destination` (site slug), `level` (easy, medium or hard) and `title` prefill the form. A title, destination and level identify a separate set. A level can be published alone. Check the suggested fields and every change before confirming public access. Each question needs text, two or four distinct options and a zero-based integer `correct_option_id`. Supply explanations for banks that already have them throughout. Use valid taxonomy IDs when available. Missing topic IDs default to the destination or its broader subject. Each saved file must fit 400 KB.

## Implementation and release

- `_data/dailyBanks.js` reads the existing MCQ registry and public banks. `admin/upload-daily/index.njk`, `assets/upload-daily.js` and `assets/daily-manager.css` implement the editor and review. The publishing function checks admin membership, destination, revision, IDs, explicit removals and tags. GitHub stores the JSON and version history. A high-water mark prevents ID reuse.
- `quizzes/daily/set.njk`, the Daily index and sitemap generate standalone pages on build. `eleventy.config.js` updates the original period counts. `assets/instant.js` supports Medium and custom lengths. New sets use browser progress. The existing account catalogue supports the original quizzes and retains its per-attempt limit of 50. The original revision reset rules still apply. Enabling account practice on new sets would require a separate catalogue and account protocol review.
- Coordinate deploying `supabase/functions/publish-article/index.ts` with publishing the site. The new request includes baseRev and removed. Old admin tabs must reload. Preserve existing secrets and auth configuration. Check the actual admin login and a real owner-approved correction after deployment. The publisher targets main even from a preview. Never use live credentials for synthetic tests.

## Verification

Production-flagged Eleventy build wrote 1,683 files. Local root-relative link scan found zero missing targets across 153,144 references excluding redirects and comments. Run `node tools/test-daily-manager.cjs` after building with Node 24, Playwright and Chromium. It uses intercepted requests, a test admin and in-memory GitHub responses with the actual publisher logic. All 40 banks passed simulated corrections. Browser tests covered editing, replacement, removal, append, matching-ID uploads, creation, stale revisions, denied access and quiz completion. A temporary one-question Medium fixture also built a page, listing and sitemap entry and passed gameplay. It was removed before the final build. `python tools/test-student-workflows.py` passed mobile browser and Android emulation. Deno checked the publisher with a temporary import map to the npm Supabase client 2.118.0 because JSR was unreachable. No physical device or live publication test.
