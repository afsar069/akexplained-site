/* AK Explained — turn the site into an installable app (owner, 2026-12-02).
 *
 * Yeh sirf service worker ko register karta hai. Kuch bhi gate nahi karta,
 * kuch bhi badalta nahi: agar service worker chale hi na, site bilkul pehle
 * jaisi chalti hai.
 *
 * What the worker does, and the rules it keeps, are written in /sw.js.
 * Turning the app off again is also explained there.
 */
(function () {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/sw.js').catch(function () {
      /* A browser that refuses it just gets the plain website. */
    });
  });
})();
