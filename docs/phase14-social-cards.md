# Phase 14 social cards

The owner's final screenshot supersedes the earlier checklist and answer sheet. Use the books on /exams/net/syllabus/, the printing press on /exams/net/english-pyqs/ and Aristotle on /notes/literary-criticism-classical/. The remaining 263 sitemap URLs keep the default card. The past paper card falls back to the default if the free count changes from four.

Branch feature/phase14-social-cards uses _includes/social-preview.njk, the NET and base layouts and three JPEGs under assets/social. The production-style build, link scan and 266-page metadata checks passed. All three files are 1200 × 630 and under 160 KB. Verify the production metadata and image bytes after deployment.

[PR #454](https://github.com/afsar069/akexplained-site/pull/454) merged 69173592 as 51307b5f. Cloudflare preview and production passed. After propagation all three live pages served the selected titles and image URLs. All three JPEGs matched the local bytes and the home page retained the general card. Eight public checks passed. External app caches were not tested.
