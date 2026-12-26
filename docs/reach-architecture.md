# Reach and architecture, phases 1 and 2

Owner approved publication. [PR #447](https://github.com/afsar069/akexplained-site/pull/447) merged tested head 9eeabc4d at ecea951a. Cloudflare production deploy succeeded. Rebuilt after bringing in main 9832fbcb, checked 266 sitemap URLs and internal destinations, and passed tools/test-reach.cjs at both widths. On akexplained.com, mobile Chromium verified the UGC NET English PYQ result, four free papers after filtering and ten syllabus link groups. No entitlement changes. Next check hosted error response mapping separately.

## Earlier local checks

- assets/home.js handles exam punctuation, aliases and ranked word matches. The Android home reuses this search box.
- exams/net/english-pyqs/index.njk uses passFree for public counts. assets/net-paper-filters.js preserves the oldest-first default and filters listed slots, including coming-soon entries. Access still depends on the original catalogue and pass controls.
- exams/net/syllabus/index.njk and _includes/base.njk connect the ten units with related reading or support, all English papers and a route back. Papers are not classified by unit.
- _data/publicMcqAges.js, the three age card templates and age-hub.njk now emit public destinations before JavaScript runs. Privacy links to the deletion guide. Publish with us has a breadcrumb.
- error-pages.njk generates noindex error documents. A file alone does not bind an HTTP status. Keep API errors in JSON. Check hosting support and response codes before claiming production coverage.
- npx --no-install eleventy passed including tools/check-discovery.js. The full build validates 255 sitemap destinations and 56 notes search rows. An HTML link scan found all 255 within four links of Home and no missing page destinations after redirects. It does not validate anchors, external links or user permissions.
- node tools/test-reach.cjs passed in local Chromium at 390 and 1366 pixels with off-site requests blocked. Tests cover 13 queries per viewport, filter counts, empty and reset states, order, syllabus rows and an Old English free set. Requires Playwright and Chromium.
- Next steps are owner-authorised publication, hosted error checks, permission tests with separate test accounts and capacity testing in an isolated environment. Preserve all release flags. Do not enable paid resources.

Screenshot review found the hero clipped the open search list. assets/home.css now allows the open panel to extend over the ticker. Eleventy rebuilt successfully. With UGC NET at 390px six results were visible before scrolling the panel, and at 1280px all seven were visible. Local only.
