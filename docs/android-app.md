# The Android app — plan and handover

## Web test results V3

The owner approved the web result design for publication. [Implementation 1a14d10](https://github.com/afsar069/akexplained-site/commit/1a14d1050328e41950f4e9c8d31ca0be62ebba00) on `feature/result-v3` connects `assets/cbt.js` and `_includes/mcq-page.njk` to `assets/result-v3/`. The regular web result includes question filters, an answer chart, topic review, local practice, flashcards and the original review, retake and PDF actions. Account mode uses the saved server score and the existing review and revision controls. The shared sidebar, installed Android layout, Daily Quiz and database are unchanged.

Above 60% earns the trophy. Above 45% through 60% earns the medal. At 45% or below the shield breaks. The new 2.52-second cue is `assets/audio/quiz/v3/low-score.wav`. A fresh result attempts playback, subject to browser rules. Reopened results stay silent until replay. The sound control remembers mute on this browser. Answer sounds play during local revision only after an answer is revealed.

Verification on December 15 used `CF_PAGES=1 CF_PAGES_BRANCH=main AK_ADAPTIVE_RELEASE_UI=true npx eleventy` (1,671 files), a scan of 2,117 local targets with zero missing, and `node tools/test-last-result.cjs`. Serve `_site` on 127.0.0.1 port 3047 and run `python tools/test-result-v3.py` with Playwright and Chromium. Passed 16 widths, boundary and fractional scores, delayed audio and mute, PDF, review, flashcards, local revision and retake. Account tests use simulated responses. Physical phone playback and a real account write were not tested. Verify the script versions and WAV on akexplained.com after Cloudflare publishes main.

## Quiz sounds for the website and Android app

The owner approved the six original WAV files in `assets/audio/quiz/v2/` for future use. Local commit `d125ce3` on `work` preserves the approved pack. It includes the louder incorrect answer and a separate celebration with a main beat at 0.8 seconds. The pack uses synthesized sounds with no external samples.

Eleventy built successfully. All six output files matched the approved ZIP byte for byte. Local Chromium fetched each file with HTTP 200 and decoded non-silent audio. The original pack was saved without playback. Web integration is described above. Test timing on a phone before Android integration. Only play answer cues when the quiz already reveals correctness.

## CBT Scoreboard & Review (`/quizzes/mcq/.../set-<n>/` submitted & `/review/`, Figma 4B) — 2026-12-14 (publication approved)

- **Scope & Isolation**: Scoped exclusively to `html.ak-android` (`<=1023px`) in `assets/android-home.css` and guarded `isTwa` branch in `showReview()` inside `assets/cbt.js`; Chrome web, standalone Chrome PWA, shared header, bottom 5-tab bar, and scoring/review/saved-result behavior remain completely untouched.
- **Design**:
  - **Hero Score Card**: Hides `.pagehead` on Scoreboard/Review/Flashcard views (`#main.cbt:has(.cbt-bar,.cbt-top,.cbt-revtop,.cbt-fc) > section.pagehead{display:none!important}`), displaying the `#194a35` forest-green `.cbt-cheer` card with compact `84px` cup, `#123828` dark ring center + `#e9b957` gold progress fill, and gold status pill.
  - **KPI Grid & 3D Actions**: `.cbt-stats` inside `#edf1e7` sage container with pastel `.cbt-num` tiles (`ok`, `no`, `is-skip`, `is-acc`); `.cbt-after` 2-col grid with full-width `#194a35` `Review all questions` (`.is-lead`), full-width `#e9b957` `Back to ...` (`.is-gold`), full-width `Take a new test`, and side-by-side white 3D action pills (`Review incorrect only`, `Download result (PDF)`), plus rounded `18px` `.cbt-card`/`.cbt-pace`/`.cbt-hist`/`.cbt-journey` cards, 3D `.cbt-qcell` question map badges, and `prefers-reduced-motion: reduce` resets.
  - **Review View**: Figma forest-green `.cbt-revtop` card (`SCOREBOARD - SET ...` gold kicker, `right / total (pct%)`, `Time · Right · Wrong · Skipped`, and side-by-side 3D pills **Retry Wrong (X)** / **Score board** + **Download PDF**), single-row 3-column softly-rounded square (`10px`) 3D filter indicator buttons (`All`, `Incorrect`, `Correct`; `.cbt-filter[data-show="skip"]` hidden only in TWA), crisp white `.cbt-review` question cards, `.is-right` / `.is-yours` option rows, and `#edf5ee` `.cbt-why` callout with `4px` `#17685e` left bar.
- **Verification**: `npx eleventy` clean (`1668 files`), headless Chrome CDP verified TWA `320px`, `360px`, `390px`, `768px` (`overflowX: 0`, `visibleFilters: 3` on a single Y-row, `10px` radius) and Chrome Web `390px`/`1280px` unchanged (`hasAkAndroid: false`). Merged to `main` via `android-cbt-review-filters`. Next: **5 · Daily Quiz** or **6 · Student Dashboard**.

## CBT Active Test (`/quizzes/mcq/.../set-<n>/`, Figma 4A) — 2026-12-14 (publication approved)

- Implemented the `4A · CBT Active Test` Figma design with 3D tactile buttons
  across all CBT test screens (`html.ak-android`, `<=1023px`) in
  `assets/android-home.css`: pre-test `.cbt-start` 3D pills + Gold `Begin`,
  sticky `#194a35` sub-bar (`.cbt-bar`, hiding `.pagehead` during active test),
  3D option cards (`.cbt-opt`), 2×2 3D navigation buttons (`Mark for review`,
  `Clear answer`, `← Previous`, `Next →`), flush `#edf1e7` sage question
  palette with 3D tiles, Gold 3D `Submit the test` button, and 3D modal
  buttons. Preserves all `cbt.js` logic and leaves browser/PWA + `4B`
  Scoreboard unchanged. Owner authorized merging to `main`. Next: `4B`.

## Age Set List (`/quizzes/mcq/<age>/`, Figma 3B) — 2026-12-14 (publication approved)

- Implemented the minimal `3B · Set List (Age Hub)` Figma design with 3D
  tactile buttons across all `/quizzes/mcq/<age>/` pages strictly for
  `html.ak-android` (`<=1023px`) in `assets/android-home.css`: forest-green hero
  + compact Gold 3D `Read the notes first →`, `#edf1e7` 4-tile progress strip
  (`Answered`, `Right`, `To redo`, `Still to see`), compact 3D difficulty pills
  (`All`, `Easy`, `Medium`, `Hard`), minimal Set Cards (`Set N · Title`,
  1-line summary, left-aligned 3D `Start` / `Carry on` / lock / `Get Access`
  buttons, hiding redundant badges/tags/ready-bar clutter), compact Build CTA,
  and flush 3D reading links. Browser/PWA views remain unchanged. Owner approved
  merging `android-age-set-list` to `main` on 2026-12-14. Next: CBT (`4A/4B`)
  or Daily Quiz (`5`).

## MCQ Hub (`/quizzes/mcq/...`, Figma 3A) — 2026-12-13 (publication approved)

- Implemented the `3A · MCQ Hub` Figma design strictly for `html.ak-android`
  (`<=1023px`) in `assets/android-home.css`: forest-green hero card with 3D
  mode pills (gold active `MCQs`), dark 3D `Not Sure Where To Begin?` card with
  gold `→` button, `#edf1e7` sage container with horizontal pastel category
  rows and right-aligned 3D `Open`/`View plan` pills, plus matching 3D cards on
  Practice Zone and category hubs, plus a single-line full-width clickable
  `.site-ann-offer` login/announcement bar (`assets/announce-bar.js` +
  `assets/android-home.css`) across all Android app pages. Browser/PWA views
  remain unchanged. Owner approved merging `android-mcq-hub` to `main` on
  2026-12-13. Next: Age Set List (`3B`).

## Article Reading (`/notes/...`) polish — 2026-12-13 (publication approved)

- Owner-requested TWA-only polish across the shared `_includes/base.njk`
  article template (`html.ak-android`, `<=1023px`) in `assets/android-home.css`:
  kept the main heading visible across all `body.android-article-page` articles
  (both with and without header artwork) while hiding the subtitle/exam tags,
  fixed Mind map heading contrast (light gold text on dark forest
  background), and converted **Related articles**, **Download important books
  for NET**, a slimmer darker **Need guidance? Contact here**, and single-line
  **Your progress** / **Create a free account** into horizontal 3D single-row
  buttons.
- Owner approved and authorized merging `android-article-polish` to `main` on
  2026-12-13. Next: Priority Page 3 (MCQ Hub & Set List).

## Article Reading (`/notes/...`) — 2026-12-13 (publication approved)

All 55+ markdown notes articles (`layout: base.njk`, `body.android-article-page`
when `extras` is true) now have a dedicated TWA reading presentation scoped to
`html.ak-android` (<=1023px) in `assets/android-home.css` and `_includes/base.njk`:
compact forest-green hero with crisp `148px` banner art, 3D `Share`/`Print`
buttons, `#edf5ee` `On this page` card, clean white reading column, 3D quiz/FAQ
accordions, Gold 3D `Start MCQ practice` CTA, and uniform 2-column 3D `Previous /
Next` buttons. Shared header, bottom tabs, and browser/PWA views stay unchanged.
Owner authorized merging to `main`.

## Notes Hub (`/english-literature/`) — 2026-12-13 (publication approved)

The owner approved the Notes Hub Figma design (`xhFsoitAFaPQFARiR4T2hB?node-id=3-2`)
and authorized pushing it live for the Play Store app. All 20 British ages (plus
American and Indian English sections) render as uniform-height 3D pastel buttons
with `:active` press animation, 3D jump pills, and bottom `← MCQs` / `Literary
Criticism →` buttons, strictly scoped to `html.ak-android` (<=1023px) in
`assets/android-home.css` and `english-literature/index.html`. Existing shared
header and bottom tabs stay untouched, and browser/PWA views remain unchanged.

## Shared bars on every app page — 2026-12-07

The owner now requests the home header and bottom tabs everywhere in the Android
app, including login, tests, focused forms and offline fallback. This supersedes
the old exceptions below. Shared styling/navigation and a self-contained offline
shell implement it; browser/PWA presentation stays unchanged.
The header is also fixed at its existing top position while content scrolls
underneath (owner follow-up, same date). See `docs/android-shared-bars/README.md`
for the original 165 checks and 130 fixed-header checks.

## Current Figma home — 2026-12-06 (publication approved)

The owner requested replacing the app home with the current Figma design and
merging to main. This supersedes the six-subject layout below: the home now has
all nine literature subjects, four practice shortcuts, Study & Support, social
links, swipeable video lessons and a live review carousel. Existing auth, search,
menu, bottom tabs and exact-package detection are reused. Browser/PWA layouts
remain unchanged. All 115 browser checks and 154,038 internal references pass.
Evidence, assets and the remaining real-phone/external-link limits are recorded
in `docs/android-home-figma/README.md`.

## Android-only home — 2026-12-05 (publication approved)

The owner approved publishing the new home **only for the Play Store Android package**; the browser
website and separately installed PWA must keep their existing design. Built on
`codex/android-home-design`: compact search, illustrated Daily Quiz action, exam/practice
shortcuts, six subject cards (British Literature, American Literature, Indian English
Literature, Literary Criticism, Cultural Studies, World Literature), no Today in literature
bar, and the existing four bottom tabs. World Literature replaces Literary Theory on
the owner's follow-up; its card opens the existing `/world-literature/` hub.
The exact package referrer `android-app://com.akexplained.app` selects the presentation;
only tab-scoped sessionStorage carries it between pages. Do not use standalone mode,
shared localStorage, user-agent detection or query flags for this boundary.
46 browser checks and 148,339 internal reference checks passed. Browser/PWA layout and
styles were compared to the untouched build. **The actual Play-installed phone launch
still needs verification after deployment.** No native package or Play Console change
was made. See `docs/android-home/README.md`, screenshots and `checks.json` for details.

---

**For the next session: read this file and CLAUDE.md rule 28 before touching anything.**
Step 1 is **live**. Step 2 (app mode) is **merged and live on `main`**. Step 3 (the Play
Store package) is **built, uploaded to Internal testing, and verified working on a real
phone** — what is left before going live is only Play Console paperwork (store listing,
screenshots, app-content declarations) and the closed test, then production. **Read the
"START HERE" progress note right below first.** Play Billing (selling the pass inside the
app) is a later, separate build.

Owner asked for this on 2026-12-02 ("Android app ki building start karo"). The shell, app
mode and the TWA package are done; the remaining work is the Play Console steps and, later,
Play Billing.

Last updated: 2026-12-03 (evening) — the TWA package was built with PWABuilder, uploaded to
Internal testing, Play App Signing turned on, both fingerprints put live in
`.well-known/assetlinks.json` (merged to `main`, PR #327), and the app was proven to verify
on a second phone. See the START HERE note.

---

## START HERE — progress note 2026-12-03 (evening): the Play package is built, uploaded and VERIFIED

This session took step 3 from "not started" to "a signed app sitting in Internal testing
that opens with no browser bar". **Everything technical is done and proven.** What remains is
Play Console form-filling that only the owner can do (with click-by-click help) plus the
later Play Billing build.

**What was done this session:**

- **TWA package built in PWABuilder** from `https://akexplained.com/manifest.webmanifest`.
  **Watch out:** PWABuilder's first build defaulted the Package ID to `com.akexplained.twa`;
  the Play Console app was created as **`com.akexplained.app`** (permanent). The owner
  **rebuilt** in PWABuilder with the Package ID set to `com.akexplained.app` before
  uploading. If the package is ever rebuilt, it MUST stay `com.akexplained.app`.
- **`.aab` uploaded** to **Internal testing** and the release **published** (Release name
  "1 (1.0.0.0)", version 1, target SDK 36, ~2.37 MB). One warning ("no testers yet") is
  harmless.
- **Play App Signing is on.** Google re-signs every distributed build with its own key, so
  there are **two** certificates, and **both** SHA-256 fingerprints are in assetlinks:
  - **Play App Signing key (A2:E7:5B:…:10:9C)** — the "Classical key" App signing key
    certificate from Play Console (Protected with Play -> Play Store protection -> Protect
    app signing key -> Manage Play app signing -> App signing key certificate -> SHA-256).
    This is what a Play-installed app is signed with.
  - **PWABuilder upload key (6A:3D:EE:…:89:2B)** — from the `assetlinks.json` in the
    PWABuilder zip. This is what a **sideloaded** APK is signed with.
- **`.well-known/assetlinks.json` is LIVE on `main`** (PR #327, merged on the owner's "live
  kar do"). It holds `package_name: com.akexplained.app` and both fingerprints. Verified
  three ways: Google's Digital Asset Links API (`digitalassetlinks.googleapis.com`) returns
  both statements; the phone's Chrome opens the file directly; and the **APK's own
  `asset_statements`** (read by unzipping `AK Explained.apk`) is
  `"site": "https://akexplained.com"` — bare domain, matching the live file exactly. The
  www theory was checked and **ruled out** (manifest and APK both use the bare domain).
- **Verified working on a real phone.** On a **second** Android phone (the APK sideloaded),
  the browser bar **showed briefly on launch then disappeared** — that is a *successful* TWA
  verification (Chrome verifies in the first second, then hides the toolbar). The
  "Running in Chrome / Got it" toast is the normal one-time TWA notice, not an error.
- **Known, harmless quirk on the owner's FIRST phone:** that phone had installed the app at
  the exact minute assetlinks went live, so its Chrome cached a "not verified" result (held
  up to the ~1-hour DAL `maxAge`). Clearing Chrome cache, clearing Chrome **data**,
  reinstalling and restarting did **not** shift it on that one device. This does **not** mean
  anything is wrong — the config is proven correct, and the second phone works. It clears
  itself with time (the owner was told to check that phone the next morning). **Real users
  never see it**, because they install long after the file is live. If a future session is
  asked about a stuck bar on a test device: do not rebuild; it is the device's Chrome DAL
  cache, not the app.

**Assets ready for the listing (already on `main` via PR #327):**

- `docs/play-store-listing.md` — the store text (app name, short + full description, category
  Education, contact, privacy URL), simple English, nothing invented.
- `tools/play-feature-graphic.png` — the 1024 x 500 feature graphic, made by
  `tools/make-feature-graphic.py` from `assets/logo.png`. Subtitle reads "A Trusted Place for
  Every Literary Need." (the owner asked for "A trustful Place for Every Literary Needs"; it
  was corrected to standard English for a public asset — revert to the owner's exact words if
  they insist).

**The owner must keep the PWABuilder zip safe.** It holds `signing.keystore` +
`signing-key-info.txt` (the upload key and its passwords). Never put the keystore or its
passwords in the repo or in chat. If lost, the upload key can be reset (Play App Signing
holds the real key), but it is far easier to keep the zip.

### What is LEFT to go live (the next session's job, with the owner)

All of this is Play Console work; a cloud session cannot do it — give click-by-click steps,
one at a time (rule 9). None of it needs a rebuild of the app.

1. **Identity verification** — still processing at Google's end (a few days). Production and
   the closed-test requirement wait on it. Phone-number verification is blocked until it
   clears. Ask the owner whether it is approved yet.
2. **Store listing** (Console -> Grow -> Store presence -> Main store listing): paste the
   text from `docs/play-store-listing.md`; upload the **512 icon** (`assets/icon-512-v2.png`,
   or a sharper real 512 if the owner supplies the YouTube channel picture — see section 2),
   the **feature graphic** (`tools/play-feature-graphic.png`), and **at least 2 phone
   screenshots** the owner takes on the working second phone (home, a notes page, a quiz, the
   MCQ hub, the dashboard).
3. **App content** declarations (Console -> Policy -> App content): privacy policy URL
   (`https://akexplained.com/privacy/`), ads = **No**, Data safety (login email/name + quiz
   answers, stored in Supabase; no selling), content rating questionnaire (comes out
   Everyone/3+), target audience, news/COVID = No. Fill honestly (rules 2, 14).
4. **A new personal Play account needs a closed test**: ~12 testers opted in for ~14 days
   before production can be requested. Set up a **Closed testing** track and collect tester
   emails. (The Internal testing release already exists for the owner's own testing.)
5. **Then promote to Production** and submit for review.

### Testers already set up

- An Internal testing **email list "MY Phone"** with the owner's own Gmail
  (`afsarkhan069@gmail.com`) exists. The owner installed via the opt-in link.
- A CSV with one email per line is the reliable way to add testers if the "press enter"
  box misbehaves (it did for the owner; `Upload CSV file` worked).

### Payment / Play Billing — decided, not yet built

The owner **reconfirmed** (2026-12-03): the pass **will** be sold **inside the app via Google
Play Billing**; they will **not** send mobile users to Chrome to pay (bad experience, users
leave), and accept that commission applies only on actual sales. Razorpay stays on the
website; both grant the same `public.passes` row, so one pass works everywhere. **This is a
later, separate build** of three parts — a Console in-app product, the Digital Goods API in
the website's pass flow (feature-detected: Play Billing inside the TWA, Razorpay on the web),
and a server step that verifies the Google purchase and grants the pass in Supabase. **Do not
touch `/pass/` or the paid layer until then** (rule 22). The exact commission figure is still
to be read in the Console, not quoted (rules 2, 14).

### Design / feature ideas the owner raised (2026-12-03) — ALL post-launch, all website changes

Because the app IS the website, any of these is a website change that reaches the app
automatically, **with no new Play Store upload**. So they do not block launch. The owner
agreed: **launch first, then add features** in this order:

1. **Night / dark reading mode** — there is **none today** (checked: no `prefers-color-scheme`
   in the CSS, no theme toggle in the JS). High value for a study app. Build it with CSS
   variables on the shared `assets/site.css` + a toggle (and/or follow the phone's dark
   setting); test contrast and readability across the page types. Medium effort.
2. **Smoothness polish** — animations, transitions, faster feel. Small-to-medium, ongoing.
3. **Push notifications** — possible in a TWA via web push (Chrome on Android). **No push
   code in `sw.js` today.** Needs: a permission prompt (Android 13+), a `push`/`showNotification`
   handler in `sw.js` + VAPID keys, each subscription saved in Supabase, and a send path
   (extend `/admin/notify/`, which today only feeds the in-app dashboard bell). Medium build.
4. **Notebook page-turn effect** — technically possible, but cautioned: it fights long
   scrolling study reading, is heavy on low-end phones and can feel gimmicky. Optional /
   experimental only; do a subtle version at most, and only if the owner still wants it.

Do not start any of these unless the owner asks; they are recorded here so the plan is not lost.

---

## Progress note — 2026-12-03 (later the same day)

- **Google Play developer account CREATED** (Personal, "AK Explained",
  Account ID 5999173883120776094). The $25 fee is paid (an OR_CCR_123
  "different currency" card error came up and was resolved). Trader status
  declared (**trader** — the owner earns from the pass). Android-device check
  done. **Identity verification is in progress at Google's end (a few days);
  phone-number verification is blocked until that is approved** — both normal.
- **Package name CONFIRMED: `com.akexplained.app`** (permanent once published).
- **Payment decision MADE (owner):** the pass WILL be sold **inside the app via
  Google Play Billing** (plus Razorpay on the website; both grant the same
  `public.passes` row, so one pass works in both). The owner does not want users
  sent to Chrome to pay, and accepts that commission applies only on actual
  sales. The owner declined to spend time unblocking Google's policy pages. So
  the policy-safe path (Play Billing for in-app digital sales) is settled; the
  exact commission figure is still to be seen in the Console, not quoted here
  (rules 2, 14). **This is more than the plain shell** — it needs (1) a Play
  Console in-app product, (2) the Digital Goods API in the website's pass flow
  (feature-detected: Play Billing inside the TWA, Razorpay on the web), and (3) a
  server step that verifies the Google purchase and grants the pass in Supabase.
  Most of it needs the live Console, so it is built after the account is fully
  ready. **Do not touch `/pass/` or the paid layer until then** (rule 22).
- **Website-side prep DONE and pushed** (branch `claude/clever-cori-jwpkj1`, not
  merged): `.well-known/assetlinks.json` (placeholder SHA-256 until the signing
  key exists), the Eleventy passthrough for `.well-known`, the `_headers`
  JSON type, and `docs/play-store-listing.md` (store text, simple English,
  nothing invented).
- **Still to do:** build the TWA package with PWABuilder (owner-run, gives the
  signing-key SHA-256 → fill assetlinks; can be done before identity approval);
  make a 1024 x 500 feature graphic; take phone screenshots; then the Play
  Billing build (3 parts above) once the Console is usable.

---

## 1. The approach, in one line

**The website itself becomes the app. Nothing is rewritten.**

Three steps:

| Step | What it is | State |
| --- | --- | --- |
| 1 | **Installable app (PWA)** — the site can be added to the home screen and opens with no browser bar | **DONE, live on `main`** (PR #321, merge commit `97258ce`) **and installed on the owner's phone**, 2026-12-03 |
| 2 | **App mode** — how the site looks while running as an app (bottom tab bar, smaller header) | **DONE, merged and live on `main`.** Owner's answers: footer hidden in app mode; tabs Home, Notes, Quizzes, Dashboard. (Confirmed on `origin/main`: `app-tabs` is in `_includes/base.njk`.) |
| 3 | **The Android package** — a Trusted Web Activity on the Play Store | **BUILT, uploaded to Internal testing, assetlinks LIVE, verified on a phone** (2026-12-03). Package `com.akexplained.app`. Left: Play Console listing + app-content + closed test, then production; Play Billing later. See the START HERE note |

**The owner wants BOTH** (asked 2026-12-03): the Chrome "Add to home screen" app *and* a
Play Store app. They are not alternatives — the Play Store package shows the same site, so
one upload at `/admin/` reaches both, and a student's login, pass, progress and dashboard
are the same in both.

Why not Flutter, React Native or Kotlin: all three mean writing the CBT engine, the
dashboard, the pass gate and the admin tools a second time, then keeping two copies correct
for ever. Do not propose this again unless the owner asks.

---

## 2. Step 1 — what is already on the live site

| File | What it is |
| --- | --- |
| `manifest.webmanifest` | The app's settings: name, icons, colours, start page, three shortcuts |
| `sw.js` | The service worker. **Read the rules written at the top of it** |
| `offline.html` | Shown when there is no connection. Copied, not built, so it needs no stylesheet |
| `assets/pwa.js` | Three lines that switch the service worker on |
| `assets/icon-192-v2.png`, `icon-512-v2.png`, `icon-maskable-512-v2.png` | The app icons (the `-v2` names are explained below) |
| `tools/logo-source.png` | **The owner's own logo original** (250 x 250). `tools/` is left out of the build |
| `tools/make-app-icons.py` | Makes the site logo and all three icons again from that original |
| `_headers` | Two response headers. Cloudflare Pages reads this file |
| `eleventy.config.js` | Passthrough copies, the `THEME_COLOR` constant and the `appTags` transform |
| `404.html` | Carries the app tags by hand, because it is copied and not built |

**`appTags`** is its own transform, not part of `syncChrome`, because `syncChrome` stops
early on a page with no site header — and those pages are part of the app too. It adds the
manifest link, `theme-color` and the Apple touch icon to every built page, and `pwa.js`
before `</body>`. It sits **before** `cacheBust`, so the script tag gets its `?v=` stamp.
A page that already sets one of these keeps its own.

**Colours.** `theme_color` `#FAF5E9` is the cream of the site's own sticky top bar
(`.topbar` in `assets/site.css`), so the phone's status bar and the page read as one.
`background_color` `#FDFBF5` is `--bg`. The theme colour is written in **two** places —
`manifest.webmanifest` and the `THEME_COLOR` constant in `eleventy.config.js`. Change both
together.

### The logo: where it comes from, and what is still missing

**Everything published is made from one file, `tools/logo-source.png`** — the owner's own original, 250 x 250,
supplied on 2026-12-03. It lives in `tools/`, which the build leaves out, exactly as
`tools/share-card-source.webp` is kept for the share card. `python3 tools/make-app-icons.py`
writes all four published files from it:

| File | Size | What it is |
| --- | --- | --- |
| `assets/logo.png` | 250 | the site logo: tab icon, header, footer, JSON-LD |
| `assets/icon-192-v2.png` | 192 | Android home screen |
| `assets/icon-512-v2.png` | 512 | the Play Store listing and large tiles |
| `assets/icon-maskable-512-v2.png` | 512 | the same on the logo's own yellow |

**To change the logo: replace `tools/logo-source.png`, run the script. Nothing else changes.**

**The site logo got lighter, not heavier.** It is the original's own 250 px saved in 192 colours:
15 KB against the 23 KB of the 120 px file it replaced, at twice the size. Palette works here because
the art is flat — 64 colours banded the skin, 192 did not (checked at 4x zoom, not assumed). Measure
the quality on the *visible* pixels: the first measurement looked terrible only because it was counting
invisible fully-transparent pixels.

**Why the icons are `-v2`.** A phone keeps the icon it was installed with, and the service worker serves
anything under `/assets/` from its saved copy first. A new file name is the one way to be sure a replaced
picture actually reaches people, and the owner's picture rule says so. **The three old files are still in
`assets/`**, so nothing still sitting in a cache ever asks for a file that is gone; they can be deleted
once the owner confirms the new icon shows on their phone.

**It is still not a true 512, and this matters for step 3.** 250 to 512 is a 2.05x stretch — much better
than the 4.27x from the old 120 x 120, and the beard, the glasses frame and the collar are visibly
sharper — but the Play Store listing wants a real 512 x 512 image. **The likeliest bigger copy is the
YouTube channel's profile picture** (YouTube Studio -> Customisation -> Branding -> Picture); it is
usually 800 x 800. This session cannot fetch it: `www.youtube.com` and `yt3.googleusercontent.com` are
blocked by the network policy, as Drive was (rule 14). So the owner has to download it and hand it over.

**The maskable safe area was re-measured** against the new original, not assumed: the portrait's hair
reaches 4.4% from the top (4.2% in the old file), so at `MASKABLE_SCALE` 0.86, centred, it comes in to
10.8% — inside the 10% safe area. Re-measure it if the artwork is ever reframed.

**History:** on 2026-12-02 there was no original at all, and the icons were blown up from the 120 x 120
`assets/logo.png` (owner: "abhi jo hai usi se kam chala lo baad me change kar lenge"), which was soft at 512.

### What the service worker may and may not do

The rules are written at the top of `sw.js`. This is why they are there.

- **Paid papers are never saved.** A paid paper's questions are rows in Supabase, never a
  file here (rule 15). The worker handles **same-origin GET requests only**, so every
  Supabase call goes straight to the network. **Never add another origin to that file.**
- **`/admin/` is never saved.** The owner's tools must always be live.
- **Pages and question files are asked for with `cache: 'no-cache'`.** That does not skip
  the saved copy; it makes the browser check with the server every time, and the server
  answers "not changed" in a few bytes when nothing moved. A saved copy is used **only**
  when the request fails.

  This was found by testing and it matters. The first version used a plain `fetch`, and with
  the worker running (a) a page published self-serve (rule 17) still showed the old one, and
  (b) a corrected Daily quiz (rule 26) still gave the old answer — while the same site
  **without** the worker showed both correctly. **A service worker that makes this site
  stale is worse than no service worker at all.**
- A page is fetched with `redirect: 'manual'`, so the old addresses in `_redirects` still
  move the address bar instead of being followed quietly.
- Everything else under `/assets/` is served from the saved copy and refreshed in the
  background. Safe, because the build stamps every CSS and JS link with `?v=<hash>`, and the
  picture rule already says a replaced picture gets a new file name.

### `_headers`

Two lines only; every other file is served exactly as before.

- `/manifest.webmanifest` -> `Content-Type: application/manifest+json`, because a phone only
  accepts the settings file when it arrives as a manifest.
- `/sw.js` -> `Cache-Control: no-cache`, so a correction — and the off switch below —
  reaches people instead of waiting behind an old copy.

### If it ever goes wrong on the live site

Replace everything in `sw.js` with the three lines written in its own comment and deploy.
Every browser that has the worker removes it by itself on the next visit. Nothing else has
to change and the site goes back to exactly what it was.

### Tested (2026-12-02, Playwright against `_site`, 48 checks, all passed)

Manifest and all three icons served; the three shortcut pages exist; manifest, `theme-color`
and the touch icon on the page; the worker installs, looks after the whole site and takes
control; the offline page is saved; **nothing from `/admin/` and nothing from any other
website is saved**; a page already opened works offline; a page never opened shows the
offline page; a Daily quiz and a free MCQ set still run; **a newly published page shows at
once**; **a corrected question file is never answered from the saved copy**; offline, the
last saved questions still open the quiz; header, footer and the MCQ hub unchanged; no
sideways scroll at 375 px; no new console errors.

The test scripts were written in the session's scratchpad and are gone. A new session that
changes `sw.js` should write them again — the recipe is in section 7.

**Proven on a real phone (owner, 2026-12-03: "phone par install test ho gya").** The owner
installed the app from Chrome on the live site and it worked. That also proves the parts a
cloud session can never check itself: Cloudflare serves `manifest.webmanifest` as a manifest
(the `_headers` line works), the icons are accepted, Chrome offers the install, and the app
opens in standalone mode.

The owner did not separately report the **offline** check, so that one is still only proven
in the test browser. It is worth one question, not a blocker.

---

## 3. Step 2 — app mode (built 2026-12-03, not merged)

The site already worked on a phone. App mode is about how it feels once it runs **without a browser
bar**, where there is no back button and no address bar. **The owner's answers (2026-12-03):** hide the
footer in app mode; four tabs, **Home, Notes, Quizzes, Dashboard**.

### What was built

All of it is CSS behind `@media (display-mode: standalone) and (max-width:1023px)` ("APP MODE", the end of
`assets/site.css`), so **nothing changes for an ordinary web visitor, nor for the installed app on a
desktop**. Proof: the built HTML of 1349 pages differs from `main` only by the two new blocks below and
the `?v=` cache stamps; `offline.html` is untouched.

| Where | What |
| --- | --- |
| `_includes/base.njk` | `<nav class="app-tabs">` at the end of the header (4 links) and `<p class="app-legal">` in the drawer footer. `syncChrome` copies the header to every page |
| `404.html` | The same two blocks, **by hand** (the page is copied, not built) |
| `assets/nav.js` | Marks the current tab with `aria-current`. Home only for `/`; the others for everything under `/notes/`, `/quizzes/`, `/dashboard/` |
| `assets/site.css` | The "APP MODE" block |

On a phone in the app:

- **The footer is hidden**, and its **Privacy Policy, Terms and Refund Policy** links move into the menu
  drawer's footer (they had no other home, and a policy page must stay reachable).
- **Bottom tab bar**, fixed, 58–64px high, with `env(safe-area-inset-bottom)` for the gesture bar. It sits
  **under the drawer and its dark cover** (z-index 130 against 200 and 150), so opening the menu covers it.
  Labels are plain English (rule 1).
- **A smaller header:** the top bar and the account bar become **one thin row**: menu button, logo,
  account buttons. The brand is **the logo only**, because a signed-in name does not fit beside the full
  name at 320–375px. The name is still in the page (taken out of sight, not removed) so a screen reader
  still hears it. On a phone the account bar's own brand was already hidden by an older rule.
- **Tap targets:** the account buttons went from about 36px to 40px high; the menu button was already 44px.
- **The tab bar hides itself** on a test page (`[data-cbt]`, so a review too: the student should not leave a
  test by accident and the palette needs the room), on the login page (its Save / Skip bar sits at the
  bottom), and while a **text** box has focus (a radio button or checkbox does not count, so a quiz's
  options never hide it).
- There is **no "Account" tab**: log in, the bell and the account menu stay in the top bar.

### Not done, on purpose

- **The footer's four social icons** (YouTube, Telegram, WhatsApp, Instagram) are not in the drawer. It has
  Video Lessons and Contact Us. Ask the owner before adding them.
- **An app home route** (`/app/` as `start_url`). Decide after the owner has seen the landing page as an
  app on a phone, not before.
- **A sticky top bar.** The header scrolls away with the page, as it always did on a phone; only the tab
  bar stays. A persistent top bar plus the tab bar would take about 120px of a small screen.

### Tested (2026-12-03, Playwright, 186 checks, all passed)

Ordinary browser at 375 and 1280px unchanged (tab bar and legal links hidden, footer shown, header a plain
block); app mode at 375, 360, 320 and 412px (labels and links, bar on the bottom edge, one header row, no
overlap, no sideways scroll, the end of the page clears the bar); the current tab on ten addresses; the bar
hidden on a test, its review, the login page and while typing, and kept while a radio button or checkbox has
focus; the drawer covers the bar, a tap on its dark cover only closes the menu, the three legal links are
tappable; signed-in layout at 375 and 320; the dashboard.

**How to test it again — read this first.** Headless Chromium here **cannot** be put in standalone mode:
CDP media emulation and `--app` both leave `display-mode: browser`. So serve `_site` and, in Playwright,
`route` `**/assets/site.css*` and return the real file with only the text `(display-mode: standalone)`
replaced by `all`. Every other rule (`max-width`, `:has()`) is the shipped one. Run the same pages beside it
on the unchanged file as the control. The script was in the session's scratchpad and is gone.

**Not proven:** that the owner's installed app shows it (their phone), and whether a **Trusted Web
Activity** (step 3) reports `display-mode: standalone`. That second one decides whether app mode shows in
the Play Store app, so **check it on a real phone in step 3; do not assume it.**

### Rules that still apply

- Every word a visitor reads is **simple English** (rule 1), the tab labels included.
- The default footer rule (rule 3) now has this one exception, written into rule 3 itself.
- `npx @11ty/eleventy` clean, no internal link 404s (rule 4). All seven new links
  (`/`, `/notes/`, `/quizzes/`, `/dashboard/`, `/privacy/`, `/terms/`, `/refund-policy/`) answer 200.
- Risk: low. It is CSS and a little markup behind a media query; it does not touch the quiz engines, the
  pass gate or the admin area, and it can be reverted on its own.

---

## 4. Step 3 — the Android package for the Play Store (BUILT; this section is the original reference)

> **Current state is in the START HERE note at the top.** The package is built, uploaded to
> Internal testing, and verified. assetlinks is live. The payment question below is
> **decided** (Play Billing inside the app — see START HERE). This section is kept as the
> background reference for how a TWA works and what each piece is.

A **Trusted Web Activity (TWA)**: a thin Android app that shows akexplained.com in Chrome
with no browser bar. This is **Google's own format** — its guide is on
`developer.android.com` (that host IS reachable from a cloud session; it was opened on
2026-12-02). It is not a workaround.

Tools that build one: **PWABuilder** (a website, easiest) or **Bubblewrap** (a command-line
tool). Neither has been tried yet from this environment.

### 3a. First, settle the payment question — this is the blocker

**The All Access pass is a digital product.** Google generally wants digital goods sold
inside a Play app to go through Play Billing, and there is an alternative-billing programme
in India with conditions attached.

**None of that has been read on Google's own pages.** `support.google.com` and
`developer.chrome.com` were **blocked by this environment's network policy** on 2026-12-02;
`developer.android.com` was reachable but did not carry the payment rules. **Checked again 2026-12-03: `support.google.com` and `developer.chrome.com` are still blocked** (no connection), `developer.android.com` answers.
**So state no Google fee, percentage or rule as a fact** (rules 2 and 14).

To read them, the owner allows those two hosts: in the session's title bar open the cloud
environment menu, press **Edit**, under **Network access** add `support.google.com` and
`developer.chrome.com` to **Allowed domains**, leave **Allow package managers** ticked, save.
Then read the actual pages and only then advise.

The choices, once the rules have actually been read:

- **A. Do not sell the pass inside the app at all.** Students buy on the website; the pass
  works in the app because it lives in `public.passes` by `user_id`. Simplest, and step 1
  already supports it. **This is the likeliest answer, but it must be checked, not assumed.**
- **B.** India's alternative billing with Razorpay.
- **C.** Play Billing.
- **D.** Skip the Play Store and keep only the installable app from step 1.

Whatever is chosen, **`/pass/` and the paid layer are rule 22** — do not change prices,
plans or wording there without the owner's word.

### 3b. The owner's own jobs (they cannot be done from a session)

1. **A Google Play developer account.** There is a one-time fee and approval takes some
   days. **Asked on 2026-12-03; no answer yet — ask again first thing.** Start this early;
   everything else waits on it.
2. The **Play Console listing**: app name (**AK Explained**, the owner's choice,
   2026-12-02), a 512 x 512 icon, screenshots, short and long descriptions. Write the text
   in **simple English with nothing invented** (rules 1 and 2) and give it to the owner to
   paste; do not invent student numbers, ratings or claims.
3. **The signing key.** Normally Play App Signing holds it. The owner reads the SHA-256
   fingerprint out of the Play Console and gives it to Claude. **The fingerprint is public
   and belongs in the repo; the signing key itself never goes in the repo or in chat**
   (rule 3 of AGENTS.md).

### 3c. `/.well-known/assetlinks.json` — and the trap

The app and the website prove they belong to the same owner through
`https://akexplained.com/.well-known/assetlinks.json`, which holds the package name and that
SHA-256 fingerprint. Without it the app opens **with** a browser bar, which defeats the
whole thing.

**The trap: Eleventy does not copy dot-folders today.** `eleventy.config.js` passes through
`assets`, `404.html`, `_redirects`, `_headers`, `robots.txt`, `manifest.webmanifest`,
`sw.js` and `offline.html` — there is no `.well-known`. Add
`eleventyConfig.addPassthroughCopy(".well-known")` and **check `_site/.well-known/assetlinks.json`
actually exists after a build**, and that it is served as `application/json` (add a
`_headers` line if it is not).

### 3d. Building and testing the package

- Build with PWABuilder or Bubblewrap from `https://akexplained.com/manifest.webmanifest`.
- **A cloud session cannot upload to the Play Console** and cannot open a real phone. The
  owner does the Console work; give click-by-click steps, one at a time (rule 9).
- **Test on a real phone before release:** that the app opens with **no browser bar** (if a
  bar shows, assetlinks is wrong), that **Google sign-in works inside the app**, that a free
  quiz runs, that a paid test shows the right screen for a student with and without a pass,
  and that the back gesture behaves.
- **Google sign-in should work**, because a TWA runs on Chrome and carries its sign-ins. A
  plain **WebView** often blocks Google sign-in — one more reason never to use one.

### 3e. What existing students need

**Nothing.** A pass lives in `public.passes` by `user_id`, so the same login carries pass,
progress and dashboard into the app.

---

## 5. Decisions owed by the owner

Ask these; do not decide them.

1. ~~**App mode and the footer** (step 2)~~ **Answered 2026-12-03:** hide the footer in app mode; its legal
   links go to the menu drawer.
2. ~~**Which tabs** the bottom bar should hold.~~ **Answered 2026-12-03:** Home, Notes, Quizzes, Dashboard.
3. ~~**Whether the pass is sold inside the app**~~ **Answered 2026-12-03: YES, via Google Play
   Billing** inside the app (not Razorpay inside the app, which Google forbids; Razorpay stays
   on the website). Both grant the same `public.passes` row. Build is later (START HERE note).
4. ~~**The Google Play developer account**~~ **Answered 2026-12-03: CREATED** (Personal,
   "AK Explained", Account ID 5999173883120776094; $25 paid; identity verification still
   processing at Google's end).
5. ~~**A logo bigger than 120 x 120**~~ **Part-answered 2026-12-03: the owner supplied a 250 x 250**, and
   the logo and all three icons are rebuilt from it. **Still wanted: a real 512 x 512** for the Play Store
   listing — ask for the YouTube channel picture (Studio -> Customisation -> Branding -> Picture), which is
   usually 800 x 800. Chase it before step 3's listing work.
6. ~~How did the install test go?~~ **Answered 2026-12-03: it worked.** (See section 2.)

---

## 6. Order of work for the next session

Steps 1 and 2 are live; the step-3 package is built, uploaded and verified (START HERE note).
So the next session's job is the **Play Console paperwork to reach production**:

1. **Ask whether Google's identity verification is approved yet** (it was processing on
   2026-12-03). Production and the closed test wait on it.
2. **Store listing** — paste `docs/play-store-listing.md`; upload the 512 icon and
   `tools/play-feature-graphic.png`; the owner takes phone **screenshots** on the working
   phone. (Chase the real 512 / YouTube channel picture, section 2, if a sharper icon is
   wanted.)
3. **App content** declarations (privacy, ads = No, data safety, content rating, target
   audience) — honest, nothing invented.
4. **Closed testing** track: ~12 testers, ~14 days (new personal-account rule), then promote
   to **Production** and submit for review.
5. **After launch, Play Billing** (three parts, START HERE note) — a separate build; do not
   touch `/pass/` or the paid layer until then (rule 22).
6. **After launch, the feature ideas** (night mode first, then smoothness, push, page-turn —
   START HERE note), only when the owner asks. Each on its own branch, tested, merged only on
   the owner's word (rule 5).

---

## 7. Test recipe (the one used for step 1)

Playwright is pre-installed; serve `_site` and drive Chromium.

- A service worker needs a secure context: `http://127.0.0.1:<port>` counts.
- `python3 -m http.server` does **not** know the `.webmanifest` type; register it first
  (`mimetypes.add_type('application/manifest+json', '.webmanifest')`) or Chrome refuses the
  manifest.
- That local server sends only `Last-Modified`, to the **whole second**, and no `ETag`. Two
  file writes inside one second therefore look unchanged to the browser. **Wait about 1.2 s
  between writing a file and asking for it again**, or a freshness test lies. This cost real
  time on 2026-12-02; do not rediscover it.
- Always run the freshness tests **with and without** the worker (block `**/sw.js` with
  `ctx.route` to get the "without"), or a worker bug looks like normal browser caching.
- The checks worth keeping: nothing from `/admin/` and nothing cross-origin is ever saved; a
  newly published page shows at once; a corrected question file is never answered from the
  saved copy; a page already opened works offline; a Daily quiz and a free MCQ set still run.

---

## 8. Hard rules for this work

- **Paid papers must never be cached on a phone.** Same-origin GET only in `sw.js`.
- **Never state a Google fee, percentage or rule** that has not been read on Google's own
  page (rules 2 and 14).
- **Never put a signing key, token or secret** in the repo or in chat. A fingerprint is
  public and is fine.
- **Simple English** in every word a visitor or a Play Store reader sees (rule 1), and
  nothing invented in the listing (rule 2).
- **Merging to `main` publishes the site** — only when the owner says so (rule 5).
- The owner is **not a programmer**: click-by-click steps, one at a time (rule 9).

---

## 9. History

An earlier session wrote a first version of this plan on 2026-11-19 and the owner parked it
("abhi future plan me rakho"). It was never merged; it is on the branch
`claude/sharp-fermat-64qt7v`, commit `2fbd378`. This file replaces it.

Step 1 was built and merged on 2026-12-02/03 (branch `claude/pwa-android-step-1`, PR #321).


## December 15 announcement strip

**December 15, 2026: unified top announcement strip.** Owner approved the existing thin, bold, right-moving upgrade design for guest and signed-in announcements, trials and expired trials. [PR #406](https://github.com/afsar069/akexplained-site/pull/406) reuses the ticker renderer in `assets/announce-bar.js`, common CSS in `assets/site.css` and removes conflicting guest-only Android CSS. Same gradient, 2px padding, 700 weight, 12s mobile/18s desktop timing; existing audience selection, own-pass/trial lookup, expiry and safe links retained. Plain messages stay non-clickable. Existing Android home visibility and reduced-motion behavior remain unchanged. Mocked state/style tests in `tools/announcement-bar-browser.test.mjs` are included in production-mode browser CI; merge/deployment pending successful verification. No database or paid resource changes. Earlier [PR #405](https://github.com/afsar069/akexplained-site/pull/405) passed [CI](https://github.com/afsar069/akexplained-site/actions/runs/49484188218) and deployed as `8bec90f` (Cloudflare deployment `3b82c9a0-60dc-426a-842a-a04f7270c444`).
