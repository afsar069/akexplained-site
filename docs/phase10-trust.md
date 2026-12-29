# Phase 10 trust and privacy

Published via [PR 451](https://github.com/afsar069/akexplained-site/pull/451) from feature/phase10-trust (2262b43c). Browser run 52307794039 and Cloudflare production 22104d8a passed.

- login/index.html and assets/login-page.css disclose top-ten visibility for email signup and Google sign-in. The notice links to the leaderboard section in privacy/index.html.
- account/index.html, assets/account.js and delete-account/index.html distinguish account deletion from editorial removal and persistence in Git history. The confirmation button and retry state share the same wording. No change to the deletion function.
- terms/index.html and privacy/index.html explain free access and pass requirements. The privacy page distinguishes server logs, Cloudflare performance measurement, and the guest cookie lifetime in functions/api/publisher.js (15552000 seconds).
- Eleventy and internal links passed. All 18 checks passed at 320, 390 and 1366 CSS pixels with mocked auth. Check Google, signup, terms, privacy, deletion information and the confirmation panel. Confirm DELETE enables the action and Escape cancels. Do not submit a real deletion.
- The scope is disclosure text and its presentation. Backend deletion, provider retention, payments, real identity provider login and legal compliance remain unverified. Verified five production pages and changed assets. All 18 checks passed again with production HTML, changed assets, local supporting files and mock authentication.
