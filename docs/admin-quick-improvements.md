# Admin filters and upload previews

Branch `feature/admin-quick-improvements` from `0c8eeb82`. Local only. Release after owner approval. No database migration, external messages or production writes.

`assets/admin.js` supplies search, 50-row pages and filters in Papers, Reviews, Students and Payments. Papers and orders use ordered reads in batches of 1,000. The other screens filter their existing results. Incomplete checkout records remain excluded. A broadcast and a Live/Draft switch now ask for confirmation. Shared styles are in `assets/site.css`.

The upload-mcq, upload-free-paper, upload-paper1-free and upload-paper1-mcq-free pages and scripts expose all validation messages and searchable previews. Validation rules and publishing permissions are unchanged.

Production-mode Eleventy wrote 1,683 files. The link checker passed 163,206 references. Run `node tools/test-admin-filters.cjs` with Chromium and Playwright after building. At 375px, synthetic lists of 1,002 records passed search, reset and pagination. All four renderers found the last of 58 questions using injected parsed data. Cancelling a broadcast produced zero writes. No real accounts or file publications tested.

## Phase 2 and combined release

The owner approved both phases for release together. Phase 1 commit `dddd547a` adds list controls and complete previews. Phase 2 adds the public content snapshot on the admin home from `_data/contentProgress.js`. Planned chapters and total published articles have different scopes. No invented targets for Daily. Content checks cover missing Daily explanations, incomplete free MCQ levels and unexpected bank counts.

The article editor now checks internal page paths beyond the former 40-link limit and resolves relative links. It does not check external websites or fragment IDs. Notices and announcements show audience and text before submission. Five static publishers poll for up to 17 attempts while their result stays open. They check article versions, full MCQ payloads or paper IDs, revisions and counts before confirming the page is available. A manual retry remains available.

The combined production build wrote 1,683 files. The internal checker passed 163,225 references. The synthetic admin browser test additionally checked dashboard counts, notice and announcement previews, 46 article links and rejection of a stale revision followed by a successful retry. No backend or access policy changes. Verify deployed asset hashes and guest access after merge.
