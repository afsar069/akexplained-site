/* ==========================================================
   AK Explained — the site-wide top bar (owner, 2026-11-29)
   ----------------------------------------------------------
   One green bar at the very top of every page. What it shows:
     - a logged-in student who is on a free trial (their own sign-up trial, or
       the site-wide trial) sees their days-left countdown;
     - everyone else (guests and students with no trial) sees the newest LIVE
       announcement the admin posted at /admin/announcements/, if there is one.
   If neither applies, no bar. It reads only the one public announcement row and,
   for a logged-in student, their own passes + the public trial timestamp. A
   failed read shows nothing. It is injected on every page by eleventy.config.js.
   ========================================================== */
(function () {
  'use strict';

  function whenAuth() {
    return new Promise(function (resolve) {
      var n = 0;
      (function c() {
        if (window.akAuth) return resolve(window.akAuth);
        if (n++ > 150) return resolve(null);
        setTimeout(c, 30);
      })();
    });
  }
  function stamp(v) { return Date.parse(String(v).replace(/(\.\d{3})\d+/, '$1')); }
  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function daysLeft(end) { return Math.max(1, Math.ceil((end - Date.now()) / 86400000)); }
  function safePath(u) { return typeof u === 'string' && /^\/(?![\/\\])/.test(u) && u.indexOf('javascript:') === -1; }

  function insertBar(inner, extraClass) {
    if (document.querySelector('.site-ann')) return;
    var bar = document.createElement('div');
    bar.className = 'site-ann' + (extraClass ? ' ' + extraClass : '');
    bar.setAttribute('role', 'status');
    bar.innerHTML = '<div class="site-ann-in">' + inner + '</div>';
    var header = document.querySelector('header.site-header');
    if (header && header.parentNode) header.parentNode.insertBefore(bar, header);
    else document.body.insertBefore(bar, document.body.firstChild);
  }

  function trialInner(n) {
    return '<span class="site-ann-badge">Free trial</span>' +
      '<span class="site-ann-days"><b>' + n + '</b> ' + (n === 1 ? 'day' : 'days') + ' left</span>' +
      '<span class="site-ann-msg">Every paid test is open to you.</span>' +
      '<a class="site-ann-link" href="/quizzes/mock-tests/">Browse tests</a>';
  }
  function annInner(a) {
    var link = (a.link_url && a.link_label && safePath(a.link_url))
      ? '<a class="site-ann-link" href="' + esc(a.link_url) + '">' + esc(a.link_label) + '</a>' : '';
    return '<span class="site-ann-msg site-ann-msg-wide">' + esc(a.message) + '</span>' + link;
  }

  whenAuth().then(function (a) {
    if (!a || !a.configured || !a.client) return;
    var client = a.client;
    a.session().then(function (s) {
      var jobs = [
        client.from('announcements').select('message, link_url, link_label, audience')
          .eq('active', true).order('updated_at', { ascending: false }).limit(10)
      ];
      var loggedIn = !!(s && s.user);
      if (loggedIn) {
        jobs.push(client.from('passes').select('starts_at, ends_at, source').gt('ends_at', new Date().toISOString()).limit(50));
        jobs.push(client.from('site_access').select('free_trial_until').limit(1).maybeSingle());
      }
      Promise.all(jobs).then(function (r) {
        var now = Date.now(), trialEnd = 0;
        if (loggedIn) {
          var pr = r[1], sa = r[2];
          if (pr && !pr.error && Array.isArray(pr.data)) {
            pr.data.forEach(function (p) {
              if (p.source !== 'trial') return;
              var e = stamp(p.ends_at);
              if (stamp(p.starts_at) <= now && e > now && e > trialEnd) trialEnd = e;
            });
          }
          if (sa && !sa.error && sa.data && sa.data.free_trial_until) {
            var g = stamp(sa.data.free_trial_until);
            if (g > now && g > trialEnd) trialEnd = g;
          }
        }
        if (trialEnd) { insertBar(trialInner(daysLeft(trialEnd))); return; }   // trial student: their countdown
        // everyone else: the newest active announcement meant for them.
        // a guest sees 'all' or 'guests'; a logged-in student (no trial) sees 'all' or 'students'.
        var want = loggedIn ? { all: 1, students: 1 } : { all: 1, guests: 1 };
        var list = (r[0] && !r[0].error && Array.isArray(r[0].data)) ? r[0].data : [];
        for (var i = 0; i < list.length; i++) {
          var a0 = list[i];
          if (a0 && a0.message && want[a0.audience || 'all']) { insertBar(annInner(a0), 'site-ann-offer'); return; }
        }
      }, function () {});
    }, function () {});
  });
})();
