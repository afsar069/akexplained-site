# Desktop-only WhatsApp shortcut — 2026-12-05

Release branch: `codex/desktop-whatsapp-button`. The owner requested a floating corner
WhatsApp icon on the web, without showing it on mobile, as a follow-up to the live changes.

- A 64px green circle with a white 32px WhatsApp mark, 3px white border and subtle shadow,
  fixed 24px from the bottom/right edges. `corner.webp` shows the result against the supplied
  reference style; `desktop.webp` shows the real homepage in Chromium.
- Uses the existing `/go/whatsapp` redirect, which matches the Contact page's existing
  WhatsApp number. It opens in a separate tab with `noopener noreferrer`. No external widget,
  new script, message automation or number copied into a second configuration.
- Shared markup lives in `_includes/base.njk`; the copied `404.html` stays in step.
  Eleventy's existing header transform puts exactly one button on pages with the shared header.
- `assets/site.css` hides it by default. Only desktop browser mode at 1024px and wider,
  with a fine pointer and hover support, shows it. Android package mode is explicitly excluded.
  It remains hidden on phones, touch-only tablets, installed PWAs and print.
- `checks.json`: 22 browser checks passed, including six page types, fixed position after
  scrolling, keyboard focus, clicking the shortcut in a new tab, four desktop widths,
  five narrower widths, two Android widths, wide touch-only tablet, installed-PWA mode
  and print. External WhatsApp is not contacted during tests: the popup route is fulfilled
  locally and the production redirect is checked against the Contact page. No message sent.
- Clean Eleventy build; `internal-links.json`: all 149,975 internal references across
  1,637 HTML files resolve, including the existing configured WhatsApp redirect.

Builds publish through the usual merge to `main`; no native app upload, database, paid
access, service-worker or Android-home change is included.
