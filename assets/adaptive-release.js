/* Production-only account practice. Ordinary links always use the original engine. */
(function () {
  'use strict';
  var origin = 'https://akexplained.com';
  var endpoint = 'https://almlqoxcyzwieuwrgwry.supabase.co/functions/v1/adaptive-tracking';
  var params = new URLSearchParams(location.search);
  if (location.origin !== origin || params.has('saved') || params.has('only')) return;
  var attempt = params.get('attempt');
  var invalidAttempt = params.has('attempt') && !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(attempt);

  function hasLegacyAttempt(storageKey) {
    // Treat unreadable/unknown legacy state conservatively. Never delete or
    // reinterpret it as server-scored progress.
    try {
      var value = localStorage.getItem(storageKey);
      return value !== null && JSON.parse(value)?.done !== true;
    } catch (_) { return true; }
  }

  // Offer a separate link only at setup. A normal start never calls the
  // account API, requires login or transfers local work to another account.
  function accountLink(anchor, key, settings) {
    if (!anchor || !key || hasLegacyAttempt(key)) return;
    async function offer() {
      try {
        var auth = window.akAuth;
        if (!auth?.configured) return;
        var session = await auth.session();
        if (!session?.user?.id || session.user.is_anonymous || !anchor.isConnected ||
            hasLegacyAttempt(key) || anchor.parentElement.querySelector('[data-account-option]')) return;
        var note = document.createElement('p');
        note.className = 'small muted';
        note.dataset.accountOption = '';
        var link = document.createElement('a');
        link.textContent = 'Save progress to my account';
        function update() {
          var url = new URL(location.href);
          url.hash = '';
          url.searchParams.set('account-practice','1');
          for (var [name, value] of Object.entries(settings())) {
            if (value) url.searchParams.set(name, value);
          }
          link.href = url.href;
        }
        update();
        link.addEventListener('click', function (event) {
          if (hasLegacyAttempt(key)) {
            event.preventDefault();
            note.textContent = 'Finish the quiz already open on this device first.';
          } else update();
        });
        note.append(link, ' · Optional. Continue on another device when signed in.');
        anchor.after(note);
      } catch (_) { /* Unavailable session leaves ordinary practice unchanged. */ }
    }
    if (document.readyState === 'loading' || !window.akAuth) {
      document.addEventListener('DOMContentLoaded', offer, {once:true});
    } else offer();
  }
  // These routes have no local quiz to import or overwrite.
  var accountPage = location.pathname === '/dashboard/' || location.pathname === '/admin/students/';
  var revision = /^\/dashboard\/revision\/(notebook|priority|attempt)\/$/.test(location.pathname);
  if (!accountPage && !revision && params.get('account-practice') !== '1') {
    if (!params.has('attempt')) window.akOfferAccountPractice = accountLink;
    return;
  }

  function remember(id) {
    var url = new URL(location.href);
    url.searchParams.set('attempt', id);
    history.replaceState(null, '', url);
  }

  window.akAdaptiveRelease = function (storageKey, onAccountChange) {
    if (!accountPage && !revision && (!storageKey || (!params.has('attempt') && hasLegacyAttempt(storageKey)))) return null;
    return {
      enabled: true, attempt: attempt, remember: remember,
      async createClient() {
        if (invalidAttempt) throw Error('Invalid attempt link');
        if (!window.akAuth && document.readyState !== 'complete') {
          await new Promise(function (resolve) {
            var timer = setTimeout(done, 3000);
            function done() {
              clearTimeout(timer);
              document.removeEventListener('DOMContentLoaded', done);
              resolve();
            }
            document.addEventListener('DOMContentLoaded', done, {once: true});
          });
        }
        var auth = window.akAuth;
        if (!auth?.configured) throw Error('Account service unavailable');
        var {stagingGate} = await import('/assets/adaptive-release/phase5-staging-auth.mjs');
        var client = await stagingGate({auth: auth, endpoint: '/account-adaptive', onAccountChange: onAccountChange,
          fetcher: function (path, options) {
            if (path !== '/account-adaptive' || options.method !== 'POST') throw Error('Invalid account request');
            return fetch(endpoint, Object.assign({}, options, {credentials: 'omit', referrerPolicy: 'no-referrer'}));
          }
        }).createClient();
        if (!client) throw Error('Sign in to open account practice');
        return client;
      }
    };
  };
})();
