# Phase 10 trust and privacy

Local review on feature/phase10-trust, based on 4e80bab8. Production remains at 89ebc8fd. No PR or remote CI for this preview.

- login/index.html and assets/login-page.css disclose top-ten visibility for email signup and Google sign-in. The notice links to the leaderboard section in privacy/index.html.
- account/index.html, assets/account.js and delete-account/index.html distinguish account deletion from editorial removal and persistence in Git history. The confirmation button and retry state share the same wording. No change to the deletion function.
- terms/index.html and privacy/index.html explain free access and pass requirements. The privacy page distinguishes server logs, Cloudflare performance measurement, and the guest cookie lifetime in functions/api/publisher.js (15552000 seconds).
- Eleventy and internal links passed. All 18 checks passed at 320, 390 and 1366 CSS pixels with mocked auth. Check Google, signup, terms, privacy, deletion information and the confirmation panel. Confirm DELETE enables the action and Escape cancels. Do not submit a real deletion.
- The scope is disclosure text and its presentation. Backend deletion, provider retention, payments, real identity provider login and legal compliance remain unverified. Next step is owner review before production release.
