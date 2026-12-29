# Phase 11 MCQ fixes

Local feature/phase11-mcq commit 7defe528. No push, PR or deployment. Production remains at 22104d8a pending owner approval.

- assets/mcq-age.js reuses each free start anchor to keep the existing progress action attached to the same element. tools/test-student-workflows.py now requires exactly one retake in the selected row.
- _data/mcqAges.js derives availability from live free sets for hubs with a coming-soon placeholder. quizzes/mcq/_templates/age-hub.njk omits the pending introduction when sets are live. Pending rows and access rules are unchanged.
- Production-mode build with adaptive practice enabled and static links passed. Verified eight headings, descriptions and all sixteen free test destinations. Student workflow checks B1–B10 passed on mobile and simulated Android. Guest retake passed after reload at 375, 390 and 1366px, with difficulty filtering at the latter two widths. No physical-device or production testing of the fixes yet.

## Retake button follow-up

Local commit 7005db60 on feature/phase11-mcq. assets/pyq-progress.js now creates a native button and reads the current test URL at activation. assets/study.css provides an outlined secondary action. tools/test-student-workflows.py checks the role and accessible name. Release build, link checks, both simulated student workflows and guest retake at 320, 375 (Android simulation), 390 and 1366px passed, including Space and Enter. Pending publication.

## Production verification

[PR 452](https://github.com/afsar069/akexplained-site/pull/452) merged as 3c3c4551. Cloudflare preview and production passed. Verified eight live hub headings, 16 free destinations and three updated assets. Chromium replay with production hub, test HTML and changed assets, local supporting files and simulated auth passed at 320, 375 (Android simulation), 390 and 1366px. One retake button after reload and successful restart at each width.
