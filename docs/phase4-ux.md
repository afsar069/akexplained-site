# Phase 4 P0 and P1

Local branch feature/phase4-ux, implementation 1178b493. No deployment. Owner requested only these changes. P2, Phase 3 layout and WhatsApp placement remain unchanged.

- assets/net-paper-filters.js restores year, access and year order from URL parameters on return. Reset removes those parameters. No entitlement changes.
- assets/net-syllabus-return.js stores expanded units and the reading link offset in this history entry. Separate visits retain normal defaults.
- index.html and assets/home.js use catalogue years and current free mock availability. NET PYQ 2012 filters the year. NET English notes leads to the syllabus with reading links. Romanticism leads to Romantic Age. Free mock test prioritises available mocks with the exam named. NET English free mocks are labelled coming soon until published.

Eleventy, 266 sitemap destinations and internal paths passed. Run node tools/test-phase4.cjs http://127.0.0.1:8763 with _site served there. Local Chromium passed 16 search destinations, back/forward/reload, no-match/reset and syllabus return for units IX and II at 390 and 1366 pixels. tools/test-reach.cjs also passed at both widths. Physical devices and production remain unverified. Next step is publication after owner approval.
