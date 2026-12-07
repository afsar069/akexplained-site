/* AK Explained — turn the site into an installable app (owner, 2026-12-02).
 *
 * Registers the worker and refreshes only the Android offline fallback when
 * its shared shell assets change. Existing saved pages remain in their cache.
 * Registration/refresh failures leave the ordinary website working.
 *
 * What the worker does, and the rules it keeps, are written in /sw.js.
 * Turning the app off again is also explained there.
 */
(function () {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/sw.js').then(function () {
      if (!document.documentElement.classList.contains('ak-android') || !('caches' in window)) return;
      var css = document.querySelector('link[href*="/assets/android-home.css"]');
      var nav = document.querySelector('script[src*="/assets/nav.js"]');
      var version = (css ? css.href : '') + '|' + (nav ? nav.src : '');
      var key = 'ak:offline-shell-version';
      try { if (sessionStorage.getItem(key) === version) return; } catch (e) {}
      return navigator.serviceWorker.ready.then(function () {
        return fetch('/offline.html', { cache: 'no-cache', credentials: 'same-origin' });
      }).then(function (response) {
        if (!response.ok || response.type !== 'basic') return;
        return caches.keys().then(function (keys) {
          return Promise.all(keys.filter(function (name) {
            return name.indexOf('ak-pages-') === 0;
          }).map(function (name) {
            return caches.open(name).then(function (cache) {
              return cache.put('/offline.html', response.clone());
            });
          }));
        }).then(function () {
          try { sessionStorage.setItem(key, version); } catch (e) {}
        });
      });
    }).catch(function () {
      /* A browser that refuses it just gets the plain website. */
    });
  });
})();
