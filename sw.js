/* AK Explained — service worker (owner, 2026-12-02: Android app, step 1)
 *
 * Isse site "install hone wala app" ban jati hai aur network girne par bhi
 * padhi hui cheezen khulti hain.
 *
 * ===================== THE RULES THIS FILE MUST KEEP =====================
 *
 * 1. PAID PAPERS ARE NEVER SAVED. A paid paper's questions never exist as a
 *    file on this site: they are rows in Supabase, fetched from another origin
 *    (CLAUDE.md rule 15). This worker touches SAME-ORIGIN GET requests only, so
 *    every Supabase call — questions, pass, login, catalog — goes straight to
 *    the network and is never stored. Do not ever add another origin here.
 *
 * 2. /admin/ IS NEVER SAVED. The owner's tools must always be live.
 *
 * 3. NOTHING IS EVER ANSWERED FROM AN OLDER COPY WHILE THE NETWORK IS UP.
 *    A page published self-serve (rule 17), a corrected Daily quiz (rule 26) or
 *    a corrected free set (rule 25) must show at once. So pages and question
 *    files are asked for with "no-cache", which makes the browser check with the
 *    server every time, and a saved copy is used ONLY when the request fails.
 *    This was tested on 2026-12-02: without it, both a new page and a corrected
 *    answer came back stale, which this site cannot afford.
 *
 * 4. Everything else under /assets/ (CSS, JS, pictures) is served from the saved
 *    copy and refreshed in the background. Safe, because the build stamps every
 *    CSS and JS link with ?v=<hash> — a changed file is a new address — and the
 *    picture rule already says a replaced picture gets a new file name.
 *
 * ============================ TO TURN IT OFF ============================
 * If this worker ever misbehaves on the live site, replace EVERYTHING in this
 * file with the three lines below and deploy. Every browser that has it will
 * remove it by itself on the next visit; nothing else needs to change.
 *
 *   self.addEventListener('install', () => self.skipWaiting());
 *   self.addEventListener('activate', (e) => e.waitUntil(
 *     self.registration.unregister().then(() => self.clients.claim())));
 *
 * Raise VERSION below whenever this file changes, so old copies are dropped.
 */

const VERSION = 'v2';
const PAGES = 'ak-pages-' + VERSION;
const ASSETS = 'ak-assets-' + VERSION;
const KEEP = [PAGES, ASSETS];

const OFFLINE = '/offline.html';

// Question data: checked with the server every time, so a correction is never missed.
const DATA = ['/assets/questions/', '/assets/instant/'];

// Never saved: owner tools, one-off downloads, and future same-origin private APIs.
const SKIP = ['/admin/', '/assets/downloads/', '/api/'];

const startsWithAny = (path, list) => list.some((p) => path.startsWith(p));

// Only a plain, whole, same-origin answer is worth saving.
const keepable = (res) => res && res.ok && res.type === 'basic' &&
  !/(?:^|,)\s*(?:private|no-store)\b/i.test(res.headers.get('cache-control') || '');

/* The request this worker actually sends.
 *
 * `cache: 'no-cache'` does NOT mean "skip the saved copy": it means "ask the
 * server whether the copy is still right". The server answers "not changed" in
 * a few bytes when nothing moved, so this is cheap, and it is what keeps rule 3.
 *
 * `redirect: 'manual'` for a page hands the redirect back to the browser, so the
 * old addresses in _redirects still change the address bar instead of being
 * followed quietly behind the reader's back.
 */
const ask = (req, isPage) => new Request(req.url, {
  cache: 'no-cache',
  credentials: 'same-origin',
  redirect: isPage ? 'manual' : 'follow'
});

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(PAGES)
      .then((cache) => cache.add(OFFLINE))
      .catch(() => {})            // a missing offline page must never block install
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith('ak-') && KEEP.indexOf(k) === -1)
            .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }

  // Rule 1: same origin only. Supabase, Google Fonts and YouTube are untouched.
  if (url.origin !== self.location.origin) return;
  // Rule 2.
  if (startsWithAny(url.pathname, SKIP) || url.pathname === '/api' ||
      url.pathname === '/admin' || url.pathname === '/adaptive-test-api' ||
      req.headers.has('authorization') || req.cache === 'no-store') return;

  if (req.mode === 'navigate') {            // a page
    event.respondWith(fromNetwork(event, { store: PAGES, page: true, offline: true }));
    return;
  }
  if (startsWithAny(url.pathname, DATA)) {  // a question file
    event.respondWith(fromNetwork(event, { store: ASSETS }));
    return;
  }
  if (url.pathname.startsWith('/assets/')) { // CSS, JS, pictures
    event.respondWith(fromSavedThenUpdate(event));
    return;
  }
  // Anything else (the manifest, robots.txt, ...) goes straight to the network.
});

// The network decides. A saved copy is only ever used when the request fails.
async function fromNetwork(event, opt) {
  const req = event.request;
  try {
    const res = await fetch(ask(req, opt.page));
    if (keepable(res)) {
      const copy = res.clone();
      event.waitUntil(
        caches.open(opt.store).then((c) => c.put(req, copy)).catch(() => {})
      );
    } else if (res && /(?:^|,)\s*(?:private|no-store)\b/i.test(res.headers.get('cache-control') || '')) {
      event.waitUntil(caches.open(opt.store).then((c) => c.delete(req)).catch(() => {}));
    }
    return res;
  } catch (err) {
    const hit = await caches.match(req);
    if (hit) return hit;
    if (opt.offline) {
      const off = await caches.match(OFFLINE);
      if (off) return off;
    }
    throw err;
  }
}

// Serve the saved copy at once, and quietly fetch a fresh one for next time.
async function fromSavedThenUpdate(event) {
  const req = event.request;
  const cache = await caches.open(ASSETS);
  const hit = await cache.match(req);

  const live = fetch(req)
    .then((res) => {
      if (keepable(res)) event.waitUntil(cache.put(req, res.clone()).catch(() => {}));
      else if (res && /(?:^|,)\s*(?:private|no-store)\b/i.test(res.headers.get('cache-control') || ''))
        event.waitUntil(cache.delete(req).catch(() => {}));
      return res;
    })
    .catch(() => null);

  if (hit) {
    event.waitUntil(live);
    return hit;
  }
  const res = await live;
  if (res) return res;
  throw new Error('offline and not saved: ' + req.url);
}
