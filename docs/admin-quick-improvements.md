# Admin filters and upload previews

Branch `feature/admin-quick-improvements` from `0c8eeb82`. Local only. Release after owner approval. No database migration, external messages or production writes.

`assets/admin.js` supplies search, 50-row pages and filters in Papers, Reviews, Students and Payments. Papers and orders use ordered reads in batches of 1,000. The other screens filter their existing results. Incomplete checkout records remain excluded. A broadcast and a Live/Draft switch now ask for confirmation. Shared styles are in `assets/site.css`.

The upload-mcq, upload-free-paper, upload-paper1-free and upload-paper1-mcq-free pages and scripts expose all validation messages and searchable previews. Validation rules and publishing permissions are unchanged.

Production-mode Eleventy wrote 1,683 files. The link checker passed 163,206 references. Run `node tools/test-admin-filters.cjs` with Chromium and Playwright after building. At 375px, synthetic lists of 1,002 records passed search, reset and pagination. All four renderers found the last of 58 questions using injected parsed data. Cancelling a broadcast produced zero writes. No real accounts or file publications tested.

## Phase 2 and combined release

The owner approved both phases for release together. Phase 1 commit `dddd547a` adds list controls and complete previews. Phase 2 adds the public content snapshot on the admin home from `_data/contentProgress.js`. Planned chapters and total published articles have different scopes. No invented targets for Daily. Content checks cover missing Daily explanations, incomplete free MCQ levels and unexpected bank counts.

The article editor now checks internal page paths beyond the former 40-link limit and resolves relative links. It does not check external websites or fragment IDs. Notices and announcements show audience and text before submission. Five static publishers poll for up to 17 attempts while their result stays open. They check article versions, full MCQ payloads or paper IDs, revisions and counts before confirming the page is available. A manual retry remains available.

The combined production build wrote 1,683 files. The internal checker passed 163,225 references. The synthetic admin browser test additionally checked dashboard counts, notice and announcement previews, 46 article links and rejection of a stale revision followed by a successful retry. No backend or access policy changes. Verify deployed asset hashes and guest access after merge.

## Phase 3 • Question Manager

Open /admin/questions/ to choose an existing free paper, or use Edit questions in All papers for a login or paid paper. Search by ID, question, option or explanation. Edit keeps the ID. Replace retires it and assigns a fresh ID. Keep replacements within the same topic, source and passage. Review shows the old and new content before confirmation. Download always exports the saved version. Keep private exports off GitHub.

The Upload centre now links the five outstanding free destinations to their existing files. Download the selected free paper, edit question, options, correct_option_id (0 to 3) or explanation, then upload that JSON. The editor preserves paper size, order, tags, passage links, printed numbers and source metadata. It cannot allocate new free years or change the access plan. Daily sets retain their own manager.

The edit-public-bank action in publish-article checks the admin, existing file, base digest, IDs and editable fields. It uses the GitHub file SHA for the write and increments the revision. The browser checks the deployed JSON. Protected rows use the existing admin policies and conditional updates by set, level, revision, update time, status and access. No schema change.

After the production Eleventy build run node tools/test-question-manager.cjs, node tools/test-admin-filters.cjs, node tools/test-daily-manager.cjs and python tools/adaptive-tracking/phase10-link-check.py. The manager tests use mocked GitHub and Supabase with the actual function handler, all 99 public files and a synthetic protected row. No production paper writes. Deno check used the cached npm Supabase JS 2.118.0 mapping for the JSR import.

### Question Manager corrections after #438

Use #12 to find printed question 12 even where dropped questions leave gaps. Passage and note context appears with the question. Existing Paper 1 entries without an explanation can be corrected without inserting an empty field. Duplicate options after trimming are blocked. The editor keeps pending changes if another file fails to open and re-reads the selected protected level when opened. During a public rebuild, reopening a paper in the same manager session keeps the newer confirmed revision. Publication still requires the exact deployed JSON. Regression checks are in tools/test-question-manager.cjs.
