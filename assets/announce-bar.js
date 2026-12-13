/* ==========================================================
   AK Explained — the site-wide top bar (owner, 2026-11-29)
   ----------------------------------------------------------
   One green bar at the very top of every page. What it shows:
     - a logged-in student who is on a free trial (their own sign-up trial, or
       the site-wide trial) sees their days-left countdown;
     - a student whose trial ended and who has no active pass sees the upgrade link;
     - everyone else sees the newest LIVE announcement for their audience, if any.
   It reads public announcements and, for a logged-in student, their own passes
   and the public trial timestamp. It is injected by eleventy.config.js.
   ========================================================== */
(function () {
  'use strict';

  var DAY_MS = 24 * 60 * 60 * 1000;
  var UPGRADE_PATH = '/pass/?next=%2Fexams%2Fnet%2Fenglish-pyqs%2F2013-june-paper-ii%2F';
  var UPGRADE_MESSAGE = 'Upgrade your plan to get full access';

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
    return bar;
  }

  function daysInner(n) {
    return '<b>' + n + '</b> ' + (n === 1 ? 'day' : 'days') + ' left';
  }
  function trialInner(n) {
    return '<span class="site-ann-badge">Free trial</span>' +
      '<span class="site-ann-days">' + daysInner(n) + '</span>' +
      '<span class="site-ann-msg">Every paid test is open to you.</span>' +
      '<a class="site-ann-link" href="/quizzes/mock-tests/">Browse tests</a>';
  }
  function watchTrial(end, onEnd) {
    var bar, timer, displayedDays;
    function tick() {
      clearTimeout(timer);
      var remaining = end - Date.now();
      if (remaining <= 0) {
        document.removeEventListener('visibilitychange', onVisible);
        window.removeEventListener('pageshow', tick);
        if (bar) bar.remove();
        onEnd();
        return;
      }
      var days = Math.ceil(remaining / DAY_MS);
      if (!bar) bar = insertBar(trialInner(days));
      else if (days !== displayedDays) bar.querySelector('.site-ann-days').innerHTML = daysInner(days);
      displayedDays = days;
      // Wake when the displayed day changes, including at the exact expiry.
      timer = setTimeout(tick, remaining - (days - 1) * DAY_MS);
    }
    function onVisible() { if (!document.hidden) tick(); }
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pageshow', tick);
    tick();
  }
  function annInner(a) {
    var hasLink = !!(a.link_url && safePath(a.link_url));
    if (document.documentElement.classList.contains('ak-android') && hasLink) {
      var msg = String(a.message || '');
      var lbl = String(a.link_label || '').trim();
      var suffix = (lbl && msg.toLowerCase().indexOf(lbl.toLowerCase()) === -1)
        ? ' \u00b7 <span class="site-ann-cta">' + esc(lbl) + '</span>' : '';
      return '<a class="site-ann-link site-ann-full-link" href="' + esc(a.link_url) + '">' + esc(msg) + suffix + '</a>';
    }
    var link = (hasLink && a.link_label)
      ? '<a class="site-ann-link" href="' + esc(a.link_url) + '">' + esc(a.link_label) + '</a>' : '';
    return '<span class="site-ann-msg site-ann-msg-wide">' + esc(a.message) + '</span>' + link;
  }
  function showUpgrade() {
    insertBar('<a class="site-ann-upgrade-link" href="' + UPGRADE_PATH + '">' +
      '<span class="site-ann-upgrade-window"><span class="site-ann-upgrade-track"><span>' + UPGRADE_MESSAGE + '</span>' +
      '<span aria-hidden="true">' + UPGRADE_MESSAGE + '</span></span></span></a>', 'site-ann-upgrade');
  }

  function showAfterTrial(client, userId, showAnnouncement) {
    var now = new Date().toISOString();
    client.from('passes').select('ends_at').eq('user_id', userId).neq('source', 'trial')
      .lte('starts_at', now).gt('ends_at', now).limit(1).maybeSingle().then(function (res) {
        if (res.error || res.data) showAnnouncement();
        else showUpgrade();
      }, showAnnouncement);
  }

  whenAuth().then(function (a) {
    if (!a || !a.configured || !a.client) return;
    var client = a.client;
    function refreshBar() {
      a.session().then(readBar, function () {});
    }
    function readBar(s) {
      var jobs = [
        client.from('announcements').select('message, link_url, link_label, audience')
          .eq('active', true).order('updated_at', { ascending: false }).limit(10)
      ];
      var user = s && s.user;
      if (user) {
        // Admins can read every pass. Always scope the countdown to the viewer's own trial.
        var nowIso = new Date().toISOString();
        jobs.push(client.from('passes').select('ends_at').eq('user_id', user.id).eq('source', 'trial')
          .lte('starts_at', nowIso).order('ends_at', { ascending: false }).limit(1).maybeSingle());
        jobs.push(client.from('site_access').select('free_trial_until').limit(1).maybeSingle());
      }
      Promise.all(jobs).then(function (r) {
        function showAnnouncement() {
          var audience = user ? 'students' : 'guests';
          var list = (r[0] && !r[0].error && Array.isArray(r[0].data)) ? r[0].data : [];
          var announcement = list.find(function (row) {
            return row && row.message && (!row.audience || row.audience === 'all' || row.audience === audience);
          });
          if (announcement) insertBar(annInner(announcement), 'site-ann-offer');
        }
        var pr = r[1], sa = r[2];
        var ownEnd = pr && !pr.error && pr.data ? stamp(pr.data.ends_at) || 0 : 0;
        var globalEnd = sa && !sa.error && sa.data ? stamp(sa.data.free_trial_until) || 0 : 0;
        var trialEnd = Math.max(ownEnd, globalEnd);
        if (trialEnd > Date.now()) {
          watchTrial(trialEnd, refreshBar);
          return;
        }
        // An account created after the site-wide trial ended never had that trial.
        var hadTrial = ownEnd > 0 || (globalEnd > 0 && stamp(user && user.created_at) < globalEnd);
        if (user && hadTrial && pr && !pr.error && sa && !sa.error) {
          showAfterTrial(client, user.id, showAnnouncement);
        } else showAnnouncement();
      }, function () {});
    }
    refreshBar();
  });
})();
