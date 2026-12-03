# The Android app — plan and handover

**For the next session: read this file and CLAUDE.md rule 28 before touching anything.**
Step 1 is finished and live. Steps 2 and 3 have not been started and are written out below.

Owner asked for this on 2026-12-02 ("Android app ki building start karo") and asked on
2026-12-03 for the rest of the plan to be written down, because the Android app itself
will be built in a new session.

Last updated: 2026-12-03.

---

## 1. The approach, in one line

**The website itself becomes the app. Nothing is rewritten.**

Three steps:

| Step | What it is | State |
| --- | --- | --- |
| 1 | **Installable app (PWA)** — the site can be added to the home screen and opens with no browser bar | **DONE, live on `main`** (PR #321, merge commit `97258ce`) **and installed on the owner's phone**, 2026-12-03 |
| 2 | **App mode** — how the site looks while running as an app (bottom tab bar, smaller header) | **Not started.** Needs the owner's answer on the footer |
| 3 | **The Android package** — a Trusted Web Activity on the Play Store | **Not started.** Needs a Play developer account and a payment decision |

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
| `assets/icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | The app icons |
| `tools/make-app-icons.py` | Makes those three again from `assets/logo.png` |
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

### The icons are stretched, and the owner knows

The only logo in the repo is `assets/logo.png`, **120 x 120**. Android wants 192 and 512.
The owner's answer on 2026-12-02 was "abhi jo hai usi se kam chala lo baad me change kar
lenge", so the icons are made by stretching that file (LANCZOS plus a mild unsharp mask —
resampling, not new artwork). At 512 it is a little soft; the logo is a flat drawing, so it
holds up better than a photograph would.

Checked and nothing bigger exists: the repo (the logo inside `tools/share-card-source.webp`
is about 130 px too) and Google Drive. **The likeliest bigger copy is the YouTube channel's
profile picture** — YouTube Studio -> Customisation -> Branding -> Picture.

**When a bigger logo arrives:** replace `assets/logo.png` (or point `SOURCE` in
`tools/make-app-icons.py` at the new file), run `python3 tools/make-app-icons.py`, and
nothing else changes. A 512 icon is also needed for the Play Store listing in step 3, so
this is worth chasing before step 3.

The maskable icon sits on the logo's own yellow (`#FFC641`) with the logo at 86%, because
Android crops a maskable icon to a circle or squircle and the logo's hair reaches about 7%
from the top. At 86% it comes in to about 13%, inside the safe area.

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

## 3. Step 2 — app mode (not started)

The site already works on a phone. App mode is about how it feels once it is running
**without a browser bar**, where there is no back button and no address bar.

### What to build

CSS under `@media (display-mode: standalone)` so **nothing changes for ordinary web
visitors**:

- A **bottom tab bar** — the usual four or five: Home, Notes, Quizzes, Dashboard, Account.
  (The owner has not chosen these; ask.)
- A **smaller header**, since there is no browser bar above it.
- **Bigger tap targets** where they are tight.
- Possibly an **app home route** (`/app/`) as `start_url`, if the landing page turns out to
  be the wrong first screen in an app. Decide after seeing it on a phone, not before.

### The decision only the owner can make

**CLAUDE.md rule 3 says the default footer belongs on every public page** (owner,
2026-11-07). A bottom tab bar in app mode would normally replace the footer there. **Ask
before hiding the footer in app mode.** Do not decide this.

### Rules that still apply

- Every word a visitor reads is **simple English** (rule 1), the tab labels included.
- The default footer rule above.
- `npx @11ty/eleventy` clean, no internal link 404s (rule 4).
- Browser-test at 375 px and on a desktop, and test **both** display modes: Playwright can
  emulate standalone with `--app`-style testing, or simply test the CSS by forcing the media
  feature. Prove an ordinary browser visit is unchanged.

### Risk

Low. It is CSS plus a small amount of markup, behind a media query, and it can be reverted
on its own branch. It does not touch the quiz engines, the pass gate or the admin area.

---

## 4. Step 3 — the Android package for the Play Store (not started)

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
`developer.android.com` was reachable but did not carry the payment rules.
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

1. **App mode and the footer** (step 2). Rule 3 says the default footer belongs on every
   public page; a bottom tab bar would normally replace it in app mode.
2. **Which tabs** the bottom bar should hold.
3. **Whether the pass is sold inside the app at all** (step 3a) — after Google's own pages
   have been read.
4. **The Google Play developer account** — the owner said on 2026-12-03 they will deal with
   it **in the next session**. Raise it early there: approval takes days and step 3 waits on it.
5. **A logo bigger than 120 x 120** — likewise, the owner said **next session**. Needed for
   the Play Store listing, so chase it before step 3's listing work.
6. ~~How did the install test go?~~ **Answered 2026-12-03: it worked.** (See section 2.)

---

## 6. Order of work for the next session

1. Step 1 is live and the owner has installed it on a phone, so nothing there is waiting.
   Two things the owner carried over to this session on purpose: the **Play developer
   account** and a **bigger logo**. Ask for both early — each takes time outside the session.
2. If the owner reports anything wrong with the app on the live site, fix that first.
3. **Step 2 (app mode)** can start as soon as the footer and tabs are answered. It is
   self-contained and does not wait on Google.
4. **Step 3** starts in parallel on the owner's side (developer account) and on Claude's
   side only once the payment rules have actually been read.
5. Each step on its own branch, tested, merged only when the owner says so (rule 5).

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
