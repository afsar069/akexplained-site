# Play Store home — approved design, 5 December 2026

Release branch: `codex/android-home-design`. The owner **approved publication on 5 December 2026**,
only for the Android app. Merging to `main` triggers Cloudflare Pages; check the commit deployment
status for rollout. No Play Console or native-package upload is part of this release.

The owner approved `reference.webp`: cream/teal branding, a compact search, illustrated
Daily Quiz hero, four exam shortcuts, three practice shortcuts, six subject cards in two
columns, and Home / Notes / Quizzes / Dashboard tabs. There is **no Today in literature
bar** in this Android composition. The website and independently installed PWA keep it.

Owner's follow-up on 5 December: the six cards are **British Literature, American
Literature, Indian English Literature, Literary Criticism, Cultural Studies and World
Literature**. World Literature replaces Literary Theory and opens `/world-literature/`.
The original `reference.webp` remains the approved layout reference; this later category
list supersedes its older labels. `literature-cards-checks.json` records the follow-up checks.

## Files and boundaries

- `_data/androidHome.js` lists existing destinations; `_includes/android-home.njk` renders them.
- `assets/android-mode.js` checks the **exact** `android-app://com.akexplained.app` referrer,
  retaining it in **tab-scoped sessionStorage** for navigation and sign-in returns. It never
  uses a shared localStorage/cookie flag, an Android user agent, standalone mode, an installed-app
  lookup, or a public query parameter to select the design. This is presentation only; it
  never decides access to content or payments.
- The `appTags` transform adds this early script and the fully scoped `android-home.css`.
  `assets/android-home.js` moves the original single h1 and working search form into the
  Android composition on phones/tablets up to 1023px. A wide/narrow resize restores/moves them.
  Artwork and subject icons load only when this composition is used.
- The existing drawer, auth, account menu, notifications, login pages, quiz engines and
  routes remain in use. Guest account/bell icons open login with the appropriate return
  address. A signed-in bell follows real notification availability; it has no invented badge.
- Browser/PWA `site.css`, `home.css`, `home.js`, `nav.js`, `auth.js` and `account-menu.js`
  remain byte-identical. `manifest.webmanifest`, `sw.js`, assetlinks, payment code and the
  database are unchanged. No native package, app signing or Play Console settings were changed.
- `assets/android-home-literary-hero.webp` is a new modern watercolor interpretation based
  on the approved mock, 780 × 340, 43,832 bytes. The real logo is reused. Standard MIT-licensed
  Tabler icons are in `assets/icons/android/`; local existing Literata/Source Sans fonts are used.

## Link destinations

| Control | Existing destination |
| --- | --- |
| Take a Daily Quiz | `/quizzes/daily/` |
| NET / JRF | `/exams/net/` |
| UP PGT | `/exams/pgt/up-pgt/` |
| State PSC | `/exams/state-psc/` |
| MA / BA | `/exams/ma-ba/` |
| View all exams | `/exams/` |
| MCQs / PYQs / Mock Tests | `/quizzes/mcq/`, `/quizzes/pyq/`, `/quizzes/mock-tests/` |
| British Literature | `/english-literature/` |
| American Literature | `/english-literature/#american-literature` |
| Indian English Literature | `/english-literature/#indian-english-literature` |
| Literary Criticism | `/literary-criticism/` |
| Cultural Studies | `/literary-criticism/#cultural-studies` |
| World Literature | `/world-literature/` |

## Validation and evidence

Release verification against latest main `37d4e29` is recorded in
`release-validation.json`. It preserves the newer Chrome golden cards and promotions.
The browser/PWA recheck compares identical measured layout, styles and text; full-page
captures wait for lazy images and suppress only the changing quote. Tiny raster-only
image/compositor variation outside existing blur badges stays below 0.01%.

- Follow-up: `literature-cards-checks.json` verifies the current six names and destinations
  by clicking each card and returning Home, checking the American/Indian/Cultural Studies
  section anchors, and opening a region from World Literature. New captures at all six
  widths confirm the full Indian English Literature label fits without truncation; it
  wraps to three lines on the narrowest phones. No page JavaScript errors were found.

- Clean Eleventy build (3.1.6). `internal-links.json`: **148,339 internal references**
  across **1,637 HTML files**, all resolving, including Android's deferred artwork/icons.
- Initial `checks.json`: **46 browser checks passed** with mocked Supabase before this
  category follow-up. The current labels/links are covered by the follow-up above. Every card/CTA and
  the four tabs were clicked; subject fragments exist. Search results, empty state/Escape,
  drawer and its three legal links, guest login return addresses, signed-in account menu and
  notification panel work. Tabs hide while typing, on login, and on a real CBT page.
- Responsive captures at 320, 360, 375, 390, 412 and 768px: no sideways overflow, missing images,
  overflowing labels or page JavaScript errors. All six subject cards clear the bottom bar at
  the reference viewport. `390.webp` is the final screenshot; `drawer.webp` and `signed-in.webp`
  record additional states. `comparison.webp` and `subjects-comparison.webp` compare the
  approved design on the left with the rendered implementation on the right.
- Browser and PWA comparisons at 390 and 1280px: identical measured layout/styles and identical
  screenshot pixels outside the **existing backdrop-filter year badges**. Minor offscreen
  compositor raster differences inside those badges are recorded in `checks.json`; badge
  positions, text styles and blur values also match. The unrelated typing quote is hidden and
  fixed to the same height on both sides; reduced motion makes the statistics strip static.
  PWA standalone CSS is emulated by substituting only that media condition in the original
  stylesheet response, as documented in `docs/android-app.md`.

**Still to verify on a real Play-installed phone:** that this existing package supplies the
expected launch referrer, and the new home appears after deployment. Desktop checks simulate
the package referrer; they are not proof of a native-device launch. If a browser omits it, the
existing site remains the fallback; do not broaden detection to every PWA or Android visitor.
