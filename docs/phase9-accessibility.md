# Phase 9 accessibility preview

Local branch feature/phase9-accessibility from a25157bb. Owner approved the tested preview for publication. Verify deployment on the production domain after merge.

- assets/site.css darkens gold on the tagline, review button and notes subheadings, plus secondary quiz text.
- _includes/home-promotions.njk lets visible content label the pass banner. index.html and assets/quiz-motion.js keep the visible button wording inside the exam animation control name.
- exams/net/english-pyqs/index.njk and assets/pyq-progress.js preserve the full visible card name when the action updates. Chromium reported the free June 2012 Paper II date, count, access and Start Test. No entitlement change.
- Eleventy built 1692 files and internal link checks passed. Local Chromium, guest mode with external requests blocked, axe-core 4.14.1, 390 and 1366px. Tested home, English literature, NET hub, syllabus, English PYQs, Chaucer and Structuralism notes, Chaucer set 1, login and pass. Contrast flags fell from 66 to zero and label mismatches from 11 to zero. Eight inline link and two scrolling region flags remain outside P1 scope. Signed-in progress and real assistive technology were not tested.

[PR 450](https://github.com/afsar069/akexplained-site/pull/450) merged as 89ebc8fd. Browser run 52265402054 and Cloudflare production passed. Production HTML and changed CSS/JS replayed with local supporting assets in Chromium at both widths. Zero targeted flags across 20 runs. P2 deferred.
