/* ==========================================================
   AK Explained — shared account bar and notification bell
   ----------------------------------------------------------
   The thin strip above the hero on the home page. For a
   logged-in student it shows their avatar, their name and a
   notification bell — the SAME bell as the dashboard — so they
   can read a notice and reach their account without opening the
   dashboard. Clicking the avatar opens a small menu (My account,
   My dashboard, Write a review, Log out). A guest sees the
   "Log in" and "Sign up" buttons instead.

   Login state (guest vs student), the name and the avatar are
   painted by assets/auth.js through the shared [data-auth-*]
   controls, so there is no flicker and no second source of truth.
   This file only adds the bell and the drop-down menu. It never
   gates anything: with accounts switched off it does nothing and
   the guest buttons simply stay.
   ========================================================== */
(function () {
  'use strict';

  var bar = document.querySelector('.homebar');
  var desktopDashboard = !document.documentElement.classList.contains('ak-android') && document.querySelector('.dashtop');
  if (!bar && !desktopDashboard) return;
  if (desktopDashboard && bar) bar.style.display = 'none';
  var quoteWallEnabled = !!document.querySelector('meta[name="ak-quote-wall-beta"][content="enabled"]');

  function waitForAuth(cb) {
    var n = 0;
    (function look() {
      if (window.akAuth) return cb(window.akAuth);
      if (n++ > 150) return cb(null);          // ~4.5s, then give up quietly
      setTimeout(look, 30);
    })();
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* ---------- the account drop-down (avatar → menu) ---------- */
  function wireMenu() {
    var btn = bar.querySelector('.homebar-user');
    var menu = bar.querySelector('.homebar-menu');
    if (!btn || !menu) return;
    function close() { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    function open() { menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); }
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      if (menu.hidden) open(); else close();
    });
    document.addEventListener('click', function (e) {
      if (menu.hidden) return;
      if (e.target === btn || btn.contains(e.target) || menu.contains(e.target)) return;
      close();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  // The name and avatar for the menu's header line. The button label itself is
  // painted by auth.js; this just mirrors it inside the open menu.
  function fillMenuHead(auth, name, avatar, photo) {
    var head = bar.querySelector('.homebar-menu-head');
    if (!head) return;
    var image = document.createElement('img');
    image.width = 40; image.height = 40; image.alt = '';
    image.addEventListener('error', function () { image.src = auth.avatarUrl(avatar); }, { once: true });
    image.src = auth.pictureUrl(photo, avatar);
    head.innerHTML = '<span><b>' + esc(name || 'Student') + '</b><i>You are logged in</i></span>';
    head.prepend(image);
  }

  function wireLogout(auth) {
    var out = bar.querySelector('[data-homebar-logout]');
    if (!out) return;
    out.addEventListener('click', function (e) {
      e.preventDefault();
      out.textContent = 'Logging out…';
      function done() {
        try { localStorage.removeItem('ak:name'); localStorage.removeItem('ak:avatar'); } catch (x) { /* ignore */ }
        location.replace('/');
      }
      try {
        if (auth && auth.client) auth.client.auth.signOut().then(done, done);
        else done();
      } catch (x) { done(); }
    });
  }

  /* ---------- the shared notification bell ----------
     Academic notices retain their existing read receipts. Quote Wall activity
     has its own link and read state in the same bell. */
  var NMON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function notifDate(v) {
    var d = new Date(v); if (isNaN(d.getTime())) return '';
    return d.getDate() + ' ' + NMON[d.getMonth()] + ' ' + d.getFullYear();
  }
  function safePath(p) {                         // only a same-site path may be a link
    return (typeof p === 'string' && /^\/[^/]/.test(p)) ? p : '';
  }

  async function quoteWallActivity(session, through) {
    var config = window.AK_SUPABASE;
    if (!quoteWallEnabled || !config?.url || !config?.publishableKey) return null;
    try {
      var response = await fetch(config.url.replace(/\/+$/, '') + '/functions/v1/quote-wall', {
        method: 'POST', cache: 'no-store',
        headers: { Authorization: 'Bearer ' + session.access_token, apikey: config.publishableKey, 'Content-Type': 'application/json' },
        keepalive: !!through,
        body: JSON.stringify(through ? { action: 'mark_activity', through: through } : { action: 'activity' })
      });
      if (!response.ok) return null;
      var result = await response.json();
      return through ? result : {unread:result.unread,through:result.through,hasActivity:!!result.items?.length};
    } catch (error) { return null; }
  }

  // An empty list confirms no receipts. A failed lookup tells us nothing.
  async function readIds(client, uid) {
    try {
      var result = await client.from('notification_reads').select('notification_id').eq('user_id', uid);
      if (!result.error && Array.isArray(result.data)) {
        return new Set(result.data.map(function (row) { return row.notification_id; }));
      }
    } catch (_) { /* Retry transient failures while this session is active. */ }
    return null;
  }

  function wireBell(client, session, signal) {
    var bell = desktopDashboard ? desktopDashboard.querySelector('.dashtop-bell') : bar.querySelector('.homebar-bell');
    if (!bell) return;
    // Android keeps the site header above the dashboard. Both bells use the
    // same panel, unread count and read receipts.
    var bells = [bell];
    var dashboardBell = document.querySelector('.student-dashboard .dashtop-bell');
    if (dashboardBell && dashboardBell !== bell) bells.push(dashboardBell);
    signal.addEventListener('abort', function () {
      bells.forEach(function (button) {
        button.disabled = true;
        button.title = 'No notifications yet';
        button.setAttribute('aria-label', button.title);
        button.setAttribute('aria-expanded', 'false');
        button.querySelector('.dashbell-dot')?.remove();
      });
    }, {once:true});
    var literaryActivity = quoteWallActivity(session);
    Promise.allSettled([
      client.from('notifications').select('id, title, body, link, created_at')
        .order('created_at', { ascending: false }).limit(50),
      readIds(client, session.user.id)
    ]).then(function (results) {
      if (signal.aborted) return;
      var notifs = results[0].value?.data || [];
      enableBell(bells, notifs, results[1].value, literaryActivity, client, session.user.id, signal);
    });
  }

  function enableBell(bells, notifs, read, literaryActivity, client, uid, signal) {
    var bell = bells[0];
    var panel = document.createElement('div');
    panel.className = desktopDashboard ? 'dashbell-panel' : 'dashbell-panel homebar-bellpanel';
    panel.hidden = true;
    var unread = [];
    panel.innerHTML = '<div class="dashbell-head">Notifications</div>' +
      '<ul class="dashbell-list">' + notifs.map(function (n) {
        var link = safePath(n.link);
        var inner = '<b>' + esc(n.title) + '</b>' +
          (n.body ? '<span>' + esc(n.body) + '</span>' : '') +
          '<i>' + notifDate(n.created_at) + '</i>';
        return '<li class="dashbell-item">' +
          (link ? '<a href="' + esc(link) + '">' + inner + '</a>' : '<div>' + inner + '</div>') +
          '</li>';
      }).join('') + '</ul>';
    bell.parentNode.appendChild(panel);
    signal.addEventListener('abort', function () {
      panel.hidden = true;
      panel.remove();
    }, {once:true});
    var noticeItems = panel.querySelectorAll('.dashbell-item');
    var literaryItem = document.createElement('li');
    literaryItem.className = 'dashbell-item';
    var literaryLink = document.createElement('a');
    literaryLink.href = '/quote-wall/?view=notifications';
    literaryItem.appendChild(literaryLink);
    panel.querySelector('.dashbell-list').prepend(literaryItem);
    var literary = null;
    var locallyUpdated = false;
    var saving = false, marking = false;
    var retry = document.createElement('small');
    retry.setAttribute('role', 'status');
    panel.appendChild(retry);
    var checking = false, timer, delays = [3000, 10000, 30000];
    function applyReceipts() {
      if (!read) {
        if (notifs.length && delays.length) timer = setTimeout(refreshReceipts, delays.shift());
        return;
      }
      unread = notifs.filter(function (notice, i) {
        var isNew = !read.has(notice.id);
        noticeItems[i].classList.toggle('is-unread', isNew);
        return isNew;
      });
    }
    async function refreshReceipts() {
      if (signal.aborted || read || checking || !notifs.length) return;
      checking = true;
      clearTimeout(timer);
      read = await readIds(client, uid);
      checking = false;
      if (signal.aborted) return;
      applyReceipts();
      updateIndicator();
      if (read && !panel.hidden) markShown();
    }
    applyReceipts();
    if (!read && notifs.length) {
      signal.addEventListener('abort', function () { clearTimeout(timer); }, {once:true});
      window.addEventListener('online', refreshReceipts, {signal:signal});
    }
    async function markShown() {
      if (!panel.hidden && unread.length && !saving) {
        saving = true;
        var rows = unread.map(function (notice) { return { user_id: uid, notification_id: notice.id }; });
        try {
          var result = await client.from('notification_reads').upsert(rows, {
            onConflict: 'user_id,notification_id', ignoreDuplicates: true
          });
          if (signal.aborted) return;
          if (result.error) throw result.error;
          unread = [];
          panel.querySelectorAll('.dashbell-item.is-unread').forEach(function (item) {
            if (item !== literaryItem) item.classList.remove('is-unread');
          });
          updateIndicator();
        } catch (_) { retry.textContent = 'Could not save. Reopen notifications to retry.'; }
        finally { saving = false; }
      }
      if (!panel.hidden && literary?.unread && literary.through && !marking) {
        marking = true;
        var shown = literary;
        try {
          var current = await window.akAuth.session();
          if (signal.aborted || current?.user?.id !== uid) return;
          var saved = await quoteWallActivity(current, shown.through);
          if (signal.aborted) return;
          if (!saved?.ok) throw Error();
          if (literary === shown) {
            literary = { unread: 0, hasActivity: true };
            updateIndicator();
          }
        } catch (_) { retry.textContent = 'Could not save. Reopen notifications to retry.'; }
        finally { marking = false; }
      }
    }

    function updateIndicator() {
      var literaryUnread = literary?.unread || 0;
      var total = unread.length + literaryUnread;
      bells.forEach(function (button) {
        button.disabled = !notifs.length && !literary?.hasActivity;
        button.title = button.disabled ? 'No notifications yet' : 'Notifications';
        button.setAttribute('aria-label', button.title + (total ? ' (' + total + ' new)' : ''));
        var dot = button.querySelector('.dashbell-dot');
        if (dot) dot.remove();
        if (total) {
          dot = document.createElement('span');
          dot.className = 'dashbell-dot';
          dot.textContent = total > 9 ? '9+' : String(total);
          button.appendChild(dot);
        }
      });
      literaryItem.hidden = !literary?.hasActivity;
      literaryItem.classList.toggle('is-unread', literaryUnread > 0);
      literaryLink.textContent = 'Quote Wall activity' + (literaryUnread ? ' (' + literaryUnread + ' new)' : '');
    }
    updateIndicator();
    literaryActivity.then(function (activity) {
      if (signal.aborted || locallyUpdated) return;
      literary = activity;
      updateIndicator();
      if (!panel.hidden) markShown();
    });
    document.addEventListener('ak:quote-wall-activity', function (event) {
      if (!quoteWallEnabled) return;
      locallyUpdated = true;
      literary = event.detail;
      updateIndicator();
    }, {signal:signal});
    function close() {
      panel.hidden = true;
      bells.forEach(function (button) { button.setAttribute('aria-expanded', 'false'); });
    }
    bells.forEach(function (button) {
      button.setAttribute('aria-expanded', 'false');
      button.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var wasOpen = button.getAttribute('aria-expanded') === 'true';
        close();
        if (wasOpen) return;
        panel.classList.toggle('homebar-bellpanel', button.classList.contains('homebar-bell'));
        if (panel.parentNode !== button.parentNode) button.parentNode.appendChild(panel);
        panel.hidden = false;
        button.setAttribute('aria-expanded', 'true');
        retry.textContent = '';
        refreshReceipts();
        markShown();
      }, {signal:signal});
    });
    document.addEventListener('click', function (ev) {
      if (panel.hidden) return;
      if (panel.contains(ev.target)) return;
      close();
    }, {signal:signal});
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') close(); }, {signal:signal});
  }

  /* ---------- go ---------- */
  if (!desktopDashboard) wireMenu();              // menu toggle works even before the network answers

  waitForAuth(function (auth) {
    if (!auth || !auth.configured) return;       // accounts off: the guest buttons simply stay
    if (!desktopDashboard) wireLogout(auth);
    var active, owner, version = 0, suspended = false;
    function setSession(session) {
      var uid = session?.user?.id;
      if (owner === uid) return;
      if (active) active.abort();
      owner = uid;
      if (!desktopDashboard) {
        bar.querySelector('.homebar-menu-head')?.replaceChildren();
        var menu = bar.querySelector('.homebar-menu');
        if (menu) menu.hidden = true;
        bar.querySelector('.homebar-user')?.setAttribute('aria-expanded', 'false');
      }
      if (!uid) return;
      active = new AbortController();
      var signal = active.signal;
      // Clear immediately, but start queries outside the auth callback.
      setTimeout(function () {
        if (signal.aborted) return;
        wireBell(auth.client, session, signal);
        if (desktopDashboard) return;
        var name = '', avatar = '', photo = '';
        try { name = localStorage.getItem('ak:name') || ''; } catch (e) { /* ignore */ }
        try { avatar = localStorage.getItem('ak:avatar') || ''; } catch (e) { /* ignore */ }
        try { photo = localStorage.getItem('ak:photo') || ''; } catch (e) { /* ignore */ }
        fillMenuHead(auth, name, avatar, photo);
      }, 0);
    }
    function checkSession() {
      var request = ++version;
      auth.session().then(function (session) {
        if (version === request) setSession(session);
      }, function () { /* leave the guest buttons */ });
    }
    auth.client?.auth?.onAuthStateChange?.(function (event, next) {
      version++;
      if (!suspended) setSession(next);
    });
    window.addEventListener('pagehide', function (event) {
      if (!event.persisted) return;
      suspended = true;
      version++;
      setSession(null);
    });
    window.addEventListener('pageshow', function (event) {
      if (!event.persisted) return;
      suspended = false;
      checkSession();
    });
    checkSession();
  });
})();
