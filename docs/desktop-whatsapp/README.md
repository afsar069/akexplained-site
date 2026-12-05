# Desktop-only WhatsApp shortcut — 2026-12-05

Release branch: `codex/whatsapp-filled-logo`. The owner requested a floating corner
WhatsApp icon on the web, without showing it on mobile, as a follow-up to the live changes.

- On the owner's latest follow-up, the 56px WhatsApp speech bubble is filled green,
  with a white outline and handset. There is no extra round background, border or shadow.
  Its transparent 64px click target stays fixed
  24px from the bottom/right edges. Hover keeps the background transparent; keyboard focus
  remains visible. `corner.webp` and `desktop.webp` show the actual Chromium result.
- Uses the existing `/go/whatsapp` redirect, which matches the Contact page's existing
  WhatsApp number. It opens in a separate tab with `noopener noreferrer`. No external widget,
  new script, message automation or number copied into a second configuration.
- Shared markup lives in `_includes/base.njk`; the copied `404.html` stays in step.
  Eleventy's existing header transform puts exactly one button on pages with the shared header.
- `assets/site.css` hides it by default. Only desktop browser mode at 1024px and wider,
  with a fine pointer and hover support, shows it. Android package mode is explicitly excluded.
  It remains hidden on phones, touch-only tablets, installed PWAs and print.
- `checks.json`: 25 browser checks passed, including green/white SVG fills, no extra normal/hover
  decoration, six page types, fixed position after scrolling, keyboard focus, clicking the shortcut in a new tab, four desktop widths,
  five narrower widths, two Android widths, wide touch-only tablet, installed-PWA mode
  and print. External WhatsApp is not contacted during tests: the popup route is fulfilled
  locally and the production redirect is checked against the Contact page. No message sent.
- Clean Eleventy build; `internal-links.json`: all 149,975 internal references across
  1,637 HTML files resolve, including the existing configured WhatsApp redirect.

Builds publish through the usual merge to `main`; no native app upload, database, paid
access, service-worker or Android-home change is included.
