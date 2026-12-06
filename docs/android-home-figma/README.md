# Android home — current Figma design, 6 December 2026

The Play Store app home now follows the approved cream/green Figma screen: the
hero and working search, four exam shortcuts, four practice shortcuts, nine
literature subjects, Study & Support, four social links, five swipeable video
lessons, student reviews and the existing four bottom tabs.

The exact `android-app://com.akexplained.app` boundary and tab-scoped
sessionStorage in `assets/android-mode.js` are unchanged. The ordinary website
and independently installed PWA retain their original presentation. Above
1023px the original heading/search positions are restored.

Every complete button/card links to its existing destination. Theory, Cultural
Studies, Indian Poetics and Key Terms use the existing section anchors on the
Literary Criticism hub. All topics opens the Notes index. The existing drawer
button remains beside the wordmark so the menu and three legal links stay
available; signed-in account and notification controls keep their existing logic.

Reviews come from the existing public feed in `home.js`, with no second API
request. The Android carousel mirrors its escaped text, real rating, name,
preparation and report link; it does not publish the design's sample reviews.
It rotates every seven seconds, pauses during interaction or while hidden, and
respects reduced motion. Long reviews can be expanded; an empty/unavailable feed
shows an invitation instead of an invented testimonial.

## Assets

- 21 SVGs in `assets/icons/android-home/` are exact Figma exports, with their
  original dimensions. The existing site logo is reused.
- The five approved thumbnails in `assets/android-home/` are the design's
  original 320 × 180 images, converted to WebP without reframing. Each is under
  31 KB. Video IDs and durations come from the existing Video Lessons registry.
- Inria Serif, Inika, Instrument Sans and Inter are self-hosted Latin/punctuation
  subsets from the official Google Fonts repository. Their OFL licenses are
  included beside the five WOFF2 files in `assets/fonts/android-home/`.
- No temporary Figma URLs are shipped.

## Verification

- Clean Eleventy 3.1.6 build.
- `checks.json`: **115 passed, zero failures, zero page JavaScript errors**.
  Includes all 39 approved destinations, internal tap navigation and section
  anchors, search results, video scrolling, review selection/rotation/reduced
  motion, escaped review content, empty state, signed-in account menu, drawer
  legal links, viewport resizing and the exact-package boundary.
- Screens at 320, 360, 375, 390, 412 and 768px: no sideways page overflow;
  every static asset loads locally and all SVGs retain their intended geometry.
- `browser-pwa-comparison.json`: original Android CSS/JS from `722482e`
  compared with the update under identical clock, motion and network conditions.
  Browser/PWA layout and computed styles match at 390 and 1280px. Neither
  downloads the new image, icon or font files.
- `internal-links.json`: **154,038 resolving internal references across
  1,637 HTML files**, including deferred Android assets; zero missing targets.
- `design-390.webp` is the full design comparison capture; `phone-*.webp`
  show real viewport captures. Reviews in captures use the Figma examples as
  local test fixtures only. Supabase requests were mocked and no data was written.

The user authorized merging to main, which triggers Cloudflare Pages. This is a
web presentation update; no new Android package or Play Console upload is needed.
External video/social availability and a physical Play-installed launch still
need a real-device check; network policy blocks those external destinations here.
