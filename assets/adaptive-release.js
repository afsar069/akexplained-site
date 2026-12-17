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
        // Keep the existing Start button and its listener. Only present a
        // larger, explicit account choice on a fresh authenticated setup.
        var start = anchor.matches('button') ? anchor : anchor.querySelector('#iqStart');
        if (!start || start.closest('[data-account-option]')) return;
        if (!document.getElementById('ak-account-choice-style')) {
          var style = document.createElement('style');
          style.id = 'ak-account-choice-style';
          style.textContent = `
            .ak-account-choice{box-sizing:border-box;width:100%;flex:1 0 100%;min-width:0;
              display:grid;gap:12px;margin:16px 0 0;padding:16px;border:1px solid var(--mcq-line,#d7dfd8);
              border-radius:16px;text-align:left}
            .ak-account-choice .ak-choice-title{margin:0;text-align:center;font-size:1.12rem;font-weight:700}
            .ak-account-choice .ak-choice-save,.ak-account-choice button.ak-choice-local{
              box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;
              width:100%;min-height:72px;padding:9px 12px;margin:0;border:0;border-radius:12px;
              font:inherit;font-size:1rem;font-weight:700;line-height:1.35;text-align:center;
              text-decoration:none;color:#fff;background:#247448;cursor:pointer;
              transition:filter .15s,transform .15s}
            .ak-account-choice button.ak-choice-local{background:#4267a9}
            .ak-account-choice .ak-choice-save:hover,.ak-account-choice button.ak-choice-local:hover{
              color:#fff;filter:brightness(.94);transform:none;text-decoration:none}
            .ak-account-choice .ak-choice-save:active,.ak-account-choice button.ak-choice-local:active{transform:scale(.985)}
            .ak-account-choice .ak-choice-save:focus-visible,.ak-account-choice button.ak-choice-local:focus-visible{
              outline:3px solid currentColor;outline-offset:-6px;box-shadow:0 0 0 3px #4267a9}
            .ak-account-choice .ak-choice-caption,.ak-account-choice button.ak-choice-local::after{
              font-size:.78rem;font-weight:400;line-height:1.4;color:#fff;display:block;margin-top:3px}
            .ak-account-choice button.ak-choice-local::before{content:"▶";font-size:.78rem;line-height:1}
            .ak-account-choice button.ak-choice-local::after{content:"Quick practice without account tracking"}
            .ak-account-choice button.ak-choice-local:disabled::before,.ak-account-choice button.ak-choice-local:disabled::after{content:none}
            .ak-account-choice button.ak-choice-local[hidden]{display:none}
            .ak-account-choice .ak-choice-benefits{list-style:none;padding:0 4px;margin:0;display:grid;gap:6px;
              font-size:.9rem;color:var(--ink,#263a30)}
            .ak-account-choice .ak-choice-benefits li::before{content:"✓";color:#247448;font-weight:700;margin-right:8px}
            .ak-account-choice .ak-choice-or{display:flex;align-items:center;gap:10px;font-size:.8rem;font-weight:600;color:var(--ink,#263a30)}
            .ak-account-choice .ak-choice-or::before,.ak-account-choice .ak-choice-or::after{
              content:"";height:1px;flex:1;background:var(--mcq-line,#d7dfd8)}
            .ak-account-choice .ak-choice-status{margin:0;font-size:.85rem}
            .ak-account-choice .ak-choice-status[hidden]{display:none}
            @media(prefers-reduced-motion:reduce){.ak-account-choice .ak-choice-save,.ak-account-choice button.ak-choice-local{transition:none;transform:none}}
          `;
          document.head.appendChild(style);
        }
        var note = document.createElement('section');
        note.className = 'ak-account-choice';
        note.dataset.accountOption = '';
        note.setAttribute('aria-label', 'Choose how to practise');
        var instant = start.id === 'iqStart';
        var link = document.createElement('a');
        link.className = 'ak-choice-save';
        var label = document.createElement('span');
        label.textContent = instant ? 'Start & Save Progress' : '☁ Start & Save Progress';
        var caption = document.createElement('span');
        caption.className = 'ak-choice-caption';
        caption.textContent = instant ? 'Review mistakes in your account' : 'Recommended for better preparation';
        link.setAttribute('aria-label', 'Start & Save Progress');
        link.append(label, caption);
        var status = document.createElement('p');
        status.className = 'ak-choice-status';
        status.setAttribute('role', 'status');
        status.hidden = true;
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
            status.textContent = 'Finish the quiz already open on this device first.';
            status.hidden = false;
            return;
          }
          update();
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
          // Only a deliberate click in this tab can start the timer. A bookmark,
          // reload or shared account link still opens the ordinary setup.
          var token = crypto.randomUUID();
          try {
            sessionStorage.setItem('ak:launch', JSON.stringify({
              token: token, href: link.href, owner: session.user.id, key: key, time: Date.now()
            }));
          } catch (_) { return; }
          event.preventDefault();
          location.assign(link.href + '#launch-' + token);
        });
        start.before(note);
        start.classList.add('ak-choice-local');
        start.textContent = 'Continue Without Saving';
        if (instant) {
          note.append(link, start, status);
          offerQuizHistory(start.closest('[data-iq]'), auth);
        } else {
          var heading = document.createElement('p');
          heading.className = 'ak-choice-title';
          heading.textContent = 'Ready to begin?';
          var benefits = document.createElement('ul');
          benefits.className = 'ak-choice-benefits';
          for (var feature of ['Smart Mistake Notebook', 'Personalised Revision', 'Advanced Performance Analytics', 'Cross-device Progress Saving']) {
            var item = document.createElement('li');
            item.textContent = feature;
            benefits.appendChild(item);
          }
          var separator = document.createElement('span');
          separator.className = 'ak-choice-or';
          separator.textContent = 'OR';
          separator.setAttribute('aria-hidden', 'true');
          note.append(heading, link, benefits, separator, start, status);
        }
      } catch (_) { /* Unavailable session leaves ordinary practice unchanged. */ }
    }
    if (document.readyState === 'loading' || (document.readyState === 'interactive' && !window.akAuth)) {
      document.addEventListener('DOMContentLoaded', offer, {once:true});
    } else offer();
  }
  // History is optional. Opening it must never start a quiz or change the
  // current selection. Use the same session checks as saved attempt links.
  function offerQuizHistory(root, auth) {
    const aside = root?.closest('.iq-grid')?.querySelector('.iq-aside');
    if (!aside || aside.querySelector('.iq-history')) return;
    const bank = 'iq-' + root.dataset.bank;
    const history = document.createElement('details');
    history.className = 'iq-history';
    const title = document.createElement('summary');
    title.textContent = 'My quiz history';
    const list = document.createElement('div');
    list.setAttribute('role', 'status');
    history.append(title, list);
    aside.append(history);
    let reader, loading = false;
    history.addEventListener('toggle', async function () {
      if (!history.open || loading) return;
      loading = true;
      list.textContent = 'Loading saved quizzes…';
      try {
        reader ||= await accountClient(auth, () => history.remove());
        const {items} = await reader.history({setId:bank, limit:20});
        if (!history.isConnected || reader.snapshot().invalidated) return;
        list.replaceChildren();
        for (const item of items) {
          if (item.mode !== 'daily' || item.set_id !== bank ||
              !['completed', 'in_progress', 'expired'].includes(item.status)) continue;
          const resume = item.status === 'in_progress';
          const date = new Date(item.completed_at || item.started_at);
          const link = document.createElement('a');
          const url = new URL(location.pathname, location.origin);
          url.search = new URLSearchParams({'account-practice':'1', attempt:item.id});
          link.href = url.href;
          const action = resume ? 'Resume quiz' : item.status === 'expired' ? 'Finish expired quiz' : 'View result';
          link.textContent = action + ' · ' + date.toLocaleString();
          list.append(link);
        }
        if (!list.childElementCount) list.textContent = 'No saved quizzes yet.';
      } catch (_) {
        list.textContent = 'Could not load your quizzes. Close and reopen to try again.';
      } finally {
        loading = false;
      }
    });
  }
  // A separate read client never replaces the active CBT attempt.
  async function accountClient(auth, onAccountChange) {
    const {stagingGate} = await import('/assets/adaptive-release/phase5-staging-auth.mjs?v=drill1');
    return stagingGate({auth, endpoint:'/account-adaptive', onAccountChange,
      fetcher(path, options) {
        if(path !== '/account-adaptive' || options.method !== 'POST') throw Error('Invalid account request');
        return fetch(endpoint,Object.assign({},options,{credentials:'omit',referrerPolicy:'no-referrer'}));
      }
    }).createClient();
  }
  let notebookClient;
  window.akNotebookClient = async function () {
    notebookClient ||= await accountClient(window.akAuth, () => {
      notebookClient = null;
      document.querySelector('dialog.study-book')?.close();
    });
    return notebookClient;
  };
  // These routes have no local quiz to import or overwrite.
  var accountPage = !!document.querySelector('script[src*="/assets/pyq-progress.js"]') || location.pathname === '/dashboard/' || location.pathname === '/admin/students/';
  var revision = /^\/dashboard\/revision\/(notebook|priority|attempt)\/$/.test(location.pathname);
  if (!accountPage && !revision) {
    // An unfinished local quiz can also take precedence on a save link.
    // Keep the choice available when the student discards that local quiz.
    if (!params.has('attempt')) window.akOfferAccountPractice = accountLink;
    if (params.get('account-practice') !== '1') return;
  }

  function remember(id) {
    var url = new URL(location.href);
    url.searchParams.set('attempt', id);
    history.replaceState(null, '', url);
  }

  window.akAdaptiveRelease = function (storageKey, onAccountChange) {
    if (!accountPage && !revision && (!storageKey || (!params.has('attempt') && hasLegacyAttempt(storageKey)))) return null;
    var launch = null;
    if (!accountPage && !revision && !params.has('attempt') && location.hash.startsWith('#launch-')) {
      var token = location.hash.slice(8);
      history.replaceState(null, '', location.pathname + location.search);
      try {
        var intent = JSON.parse(sessionStorage.getItem('ak:launch'));
        sessionStorage.removeItem('ak:launch');
        if (intent && intent.token === token && intent.href === location.href &&
            intent.key === storageKey && Date.now() - intent.time < 120000) launch = intent;
      } catch (_) { /* Normal setup remains available. */ }
    }
    return {
      takeStart: function () { var ready = !!launch; launch = null; return ready; },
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
        var boundAuth = launch ? {
          configured: true, client: auth.client,
          session: async function () {
            var current = await auth.session();
            if (current?.user?.id !== intent.owner) throw Error('Account changed');
            return current;
          }
        } : auth;
        var client = await accountClient(boundAuth,onAccountChange);
        if (!client) throw Error('Sign in to open account practice');
        return client;
      }
    };
  };
})();
