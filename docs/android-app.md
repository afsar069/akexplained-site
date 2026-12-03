# The Android app — plan, and where it stands

Owner asked for this on 2026-12-02: "Android app ki building start karo."
Last updated: 2026-12-02.

## The approach, in one line

The website itself becomes the app. Nothing is rewritten.

Three steps, in this order:

1. **Installable app (PWA)** — the site can be added to the home screen and opens
   with no browser bar. **DONE, on the branch `claude/pwa-android-step-1`.**
2. **App mode** — how the site looks when it is running as an app (a bottom tab
   bar, a smaller header). **NOT started.** It needs the owner's answer about the
   footer, below.
3. **The Android package (Play Store)** — a Trusted Web Activity, which is a thin
   Android app that shows this same site. **NOT started.** It needs a Google Play
   developer account and a decision about payment, below.

Why not Flutter, React Native or Kotlin: all three mean writing the CBT test
engine, the dashboard, the pass gate and the admin tools a second time, and then
keeping two copies correct for ever. The site already works on a phone.

## Step 1 — what was built (2026-12-02)

| File | What it is |
| --- | --- |
| `manifest.webmanifest` | The app's settings: name, icons, colours, start page, shortcuts. |
| `sw.js` | The service worker. Read the rules written at the top of it. |
| `offline.html` | The page shown when there is no connection. Copied, not built, so it needs no stylesheet. |
| `assets/pwa.js` | Three lines that switch the service worker on. |
| `assets/icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | The app icons. |
| `tools/make-app-icons.py` | Makes those three icons again from `assets/logo.png`. |
| `_headers` | Two response headers (see below). Cloudflare Pages reads this file. |
| `eleventy.config.js` | Passthrough copies, and the `appTags` transform. |
| `404.html` | Carries the app tags by hand, because it is copied and not built. |

**`appTags`** is its own transform, not part of `syncChrome`, because `syncChrome`
stops early on a page that has no site header — and those pages are part of the app
too. It adds the manifest link, `theme-color` and the Apple touch icon to every
built page, and `pwa.js` before `</body>`. A page that already sets one of them
keeps its own. It is added **before** `cacheBust`, so the script tag gets its
`?v=` stamp.

**`theme_color` is `#FAF5E9`**, the cream of the site's own sticky top bar
(`.topbar` in `assets/site.css`), so the phone's status bar and the page read as
one. It is written in two places — `manifest.webmanifest` and the `THEME_COLOR`
constant in `eleventy.config.js`. Change both together.

**`background_color` is `#FDFBF5`** (`--bg`), the page background, which the phone
paints behind the icon while the app opens.

### The icons are stretched, and the owner knows

The only logo in the repo is `assets/logo.png`, **120 × 120**. Android wants 192
and 512. The owner's answer on 2026-12-02 was "abhi jo hai usi se kam chala lo
baad me change kar lenge", so the icons are made by stretching that file
(LANCZOS plus a mild unsharp mask — resampling, not new artwork). At 512 it is a
little soft. The logo is a flat drawing, so it holds up better than a photograph
would.

Checked and not found anywhere bigger: the repo (the logo inside
`tools/share-card-source.webp` is about 130 px too) and Google Drive.
The likeliest bigger copy is the YouTube channel's profile picture, in
YouTube Studio → Customisation → Branding → Picture.

**When a bigger logo arrives:** replace `assets/logo.png` (or point `SOURCE` in
`tools/make-app-icons.py` at the new file), run `python3 tools/make-app-icons.py`,
and nothing else changes.

The maskable icon sits on the logo's own yellow (`#FFC641`) with the logo at 86%,
because Android crops a maskable icon to a circle or a squircle and the logo's
hair reaches about 7% from the top. At 86% it comes in to about 13%, inside the
safe area.

### What the service worker may and may not do

The rules are written at the top of `sw.js`; this is why they are there.

- **Paid papers are never saved.** A paid paper's questions are rows in Supabase,
  never a file here (rule 15). The worker handles **same-origin GET requests
  only**, so every Supabase call goes straight to the network. Never add another
  origin to that file.
- **`/admin/` is never saved.** The owner's tools must always be live.
- **Pages and question files are asked for with `cache: 'no-cache'`.** That does
  not skip the saved copy; it makes the browser check with the server every time,
  and the server answers "not changed" in a few bytes when nothing moved. A saved
  copy is used **only** when the request fails.

  This one was found by testing, and it matters. The first version used a plain
  `fetch`, and with the worker running (a) a page published self-serve (rule 17)
  still showed the old one, and (b) a corrected Daily quiz (rule 26) still gave
  the old answer — while the same site **without** the worker showed both
  correctly. A service worker that makes this site stale is worse than no service
  worker at all.
- A page is fetched with `redirect: 'manual'`, so the old addresses in
  `_redirects` still move the address bar instead of being followed quietly.
- Everything else under `/assets/` (CSS, JS, pictures) is served from the saved
  copy and refreshed in the background. Safe, because the build stamps every CSS
  and JS link with `?v=<hash>`, and the picture rule already says a replaced
  picture gets a new file name.

### `_headers`

Two lines only; every other file is served exactly as before.

- `/manifest.webmanifest` → `Content-Type: application/manifest+json`, because a
  phone only accepts the settings file when it arrives as a manifest.
- `/sw.js` → `Cache-Control: no-cache`, so a correction — and the "turn it off"
  switch written inside `sw.js` — reaches people instead of waiting behind an old
  copy.

### If it ever goes wrong on the live site

Replace everything in `sw.js` with the three lines written in its own comment and
deploy. Every browser that has the worker removes it by itself on the next visit.
Nothing else has to change, and the site goes back to exactly what it was.

### Tested (2026-12-02, Playwright against `_site`, 48 checks, all passed)

Manifest and all three icons served; the three shortcut pages exist; manifest,
`theme-color` and the touch icon on the page; the worker installs, looks after
the whole site and takes control; the offline page is saved; **nothing from
`/admin/` and nothing from any other website is saved**; a page already opened
works offline; a page never opened shows the offline page; a Daily quiz and a
free MCQ set still run; **a newly published page shows at once**; **a corrected
question file is never answered from the saved copy**; offline, the last saved
questions still open the quiz; header, footer and the MCQ hub unchanged; no
sideways scroll at 375 px; no new console errors.

Not provable from a cloud session: how it behaves on the real akexplained.com
(the session cannot open the site, rule 14) and on a real phone.

## Step 2 — app mode (not started)

CSS under `@media (display-mode: standalone)`: a bottom tab bar, a smaller header,
bigger tap targets. Possibly an app home route.

**Owner's decision needed.** CLAUDE.md says the default footer belongs on every
public page (owner, 2026-11-07). A bottom tab bar in app mode would normally
replace it there. Ask before hiding the footer in app mode.

## Step 3 — the Android package (not started)

A Trusted Web Activity built with PWABuilder or Bubblewrap. It needs:

- A **Google Play developer account** (the owner's; there is a one-time fee and
  it takes some days to be approved). Not confirmed yet whether the owner has one.
- `/.well-known/assetlinks.json` in the repo, holding the SHA-256 fingerprint of
  the owner's app signing key. **The fingerprint is public and belongs in the
  repo; the signing key itself never goes in the repo or in chat.** Check that
  Eleventy copies the dot-folder — it is not copied today.
- Play Console listing: app name (the owner chose **AK Explained**), a 512 × 512
  icon, screenshots, and descriptions in simple English with nothing invented.
- Google sign-in tested inside the app on a real phone. A Trusted Web Activity
  runs on Chrome, so sign-in should behave as it does in the browser; a plain
  WebView often blocks Google sign-in, which is one more reason not to use one.

Existing students need nothing: a pass lives in `public.passes` by `user_id`, so
the same login carries the pass, the progress and the dashboard into the app.

### The payment question — unresolved, and the biggest risk

Google generally wants digital goods sold inside a Play app to go through Play
Billing, and there is an alternative-billing programme in India with conditions
attached. **The All Access pass is a digital product.**

**Nothing here is confirmed on Google's own pages**, and until it is, no fee or
rule may be stated to the owner as a fact (rule 2 and rule 14). This session
could open `developer.android.com` but **`support.google.com` and
`developer.chrome.com` were blocked by the environment's network policy**, and
those hold the payment rules. To read them, the owner adds those two hosts under
the cloud environment's Network access → Allowed domains.

The choices, once the rules have actually been read:

- **A.** Do not sell the pass inside the app at all. Students buy on the website
  and the pass works in the app. Simplest, and it is what step 1 already supports.
- **B.** India's alternative billing with Razorpay.
- **C.** Play Billing.
- **D.** Skip the Play Store and ship only the installable app from step 1.

## Decisions owed by the owner

1. App mode and the footer (step 2).
2. Whether to sell the pass inside the app at all (step 3).
3. Is there a Google Play developer account?
4. A bigger logo, whenever convenient.

## History

An earlier session wrote a first version of this plan on 2026-11-19 and the owner
parked it ("abhi future plan me rakho"). It was never merged; it lives on the
branch `claude/sharp-fermat-64qt7v`, commit `2fbd378`. This file replaces it.
