# Admin filters and upload previews

Branch `feature/admin-quick-improvements` from `0c8eeb82`. Local only. Release after owner approval. No database migration, external messages or production writes.

`assets/admin.js` supplies search, 50-row pages and filters in Papers, Reviews, Students and Payments. Papers and orders use ordered reads in batches of 1,000. The other screens filter their existing results. Incomplete checkout records remain excluded. A broadcast and a Live/Draft switch now ask for confirmation. Shared styles are in `assets/site.css`.

The upload-mcq, upload-free-paper, upload-paper1-free and upload-paper1-mcq-free pages and scripts expose all validation messages and searchable previews. Validation rules and publishing permissions are unchanged.

Production-mode Eleventy wrote 1,683 files. The link checker passed 163,206 references. Run `node tools/test-admin-filters.cjs` with Chromium and Playwright after building. At 375px, synthetic lists of 1,002 records passed search, reset and pagination. All four renderers found the last of 58 questions using injected parsed data. Cancelling a broadcast produced zero writes. No real accounts or file publications tested.
