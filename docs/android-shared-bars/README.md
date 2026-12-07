# Shared Android bars — 7 December 2026

At the owner's request, all Android app pages use the home page header and four
bottom tabs. This supersedes the earlier exceptions for login, tests and focused
form fields. The exact-package boundary remains unchanged.

Header sizing, wordmark, menu, guest login, signed-in account and tab styling
are shared through android-home.css. Navigation adds the same four symbols on
every page; Notes opens English Literature and Quizzes opens the MCQ hub.
The dashboard also retains the shared account control.

Login's sticky Save/Skip actions sit above the tabs, and pages reserve bottom
space. Existing page content, test engines, database access and payments are
unchanged. Browser/PWA styles and destinations retain their existing behavior.

The offline fallback is assembled after the build from the same header,
navigation and CSS sources. Its Android styles/scripts are inline, so it does
not require an external stylesheet or script request while offline. The
non-Android fallback keeps its original styling.

Verification:

- Clean Eleventy build; all 1,637 HTML pages have exactly one shared header and
  one bottom navigation bar, including the copied 404 and offline fallback.
- 165 browser checks passed at 320, 390 and 768px across Home, literature,
  notes, MCQs, a test, login, account, dashboard, 404 and offline pages.
- Both bars match the home geometry; no horizontal overflow; tabs stay visible
  while typing; signed-in dashboard controls and corrected destinations work.
- Browser checks preserve the old hidden tab bar and Quizzes destination.
- Supabase was mocked and the Android package referrer simulated. These checks
  do not establish physical-device keyboard behavior.

The WebP captures show the article, login and offline views.

## Fixed header follow-up — 7 December 2026

The Android header now stays fixed at its existing top position while page
content scrolls underneath, matching the fixed bottom tabs. An opaque backing
keeps scrolling text out of the header; safe-area spacing reserves its initial
space and anchor targets clear it. Test controls sit below it.

The inline offline shell uses the same spacing. On an Android online visit,
changed shell assets refresh only the cached offline fallback; previously saved
articles stay available and the worker's origin/admin policies are unchanged.

130 browser checks passed across 320, 390 and 768px, covering eight routes,
scrolling, header/bottom tab positions, menu opening after scrolling, overflow,
script errors and unchanged browser/PWA behavior. The Android referrer was
simulated and Supabase was mocked.

A real service-worker check also replaced an older cached fallback, verified
that a previously saved article remained, and opened an uncached route with
the network disabled: both fixed bars remained visible.
