/* ==========================================================
   AK Explained — the student's free-trial status on the dashboard
   (owner, 2026-11-29)
   ----------------------------------------------------------
   A logged-in student gets free access to every paid test either from the
   site-wide trial (public.site_access.free_trial_until) or from their own
   sign-up trial (a public.passes row with source = 'trial'). While either is
   running this shows, on /dashboard/:
     - a slim strip at the very top with the days left, and
     - a one-time welcome card telling them what they got and what they can do.
   Reads only the student's own passes and the one public trial timestamp. If
   nothing is on, or a read fails, it shows nothing and changes nothing. A paid
   or admin-given pass is NOT called a "trial".
   ========================================================== */
(function () {
  'use strict';

  function whenAuth() {
    return new Promise(function (resolve) {
      var n = 0;
      (function c() {
        if (window.akAuth) return resolve(window.akAuth);
        if (n++ > 100) return resolve(null);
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

  whenAuth().then(function (a) {
    if (!a || !a.configured || !a.client) return;
    a.session().then(function (s) {
      if (!s || !s.user) return;                              // dashboard needs a login anyway
      var client = a.client;
      Promise.all([
        client.from('passes').select('starts_at, ends_at, source').gt('ends_at', new Date().toISOString()).limit(50),
        client.from('site_access').select('free_trial_until').limit(1).maybeSingle(),
        client.from('profiles').select('display_name').eq('id', s.user.id).maybeSingle()
      ]).then(function (r) {
        var now = Date.now(), trialEnd = 0;
        // a personal sign-up trial pass
        if (r[0] && !r[0].error && Array.isArray(r[0].data)) {
          r[0].data.forEach(function (p) {
            if (p.source !== 'trial') return;
            var e = stamp(p.ends_at);
            if (stamp(p.starts_at) <= now && e > now && e > trialEnd) trialEnd = e;
          });
        }
        // the site-wide trial for everyone
        if (r[1] && !r[1].error && r[1].data && r[1].data.free_trial_until) {
          var g = stamp(r[1].data.free_trial_until);
          if (g > now && g > trialEnd) trialEnd = g;
        }
        if (!trialEnd) return;                                 // no free trial running for this student
        var name = (r[2] && r[2].data && r[2].data.display_name) ? r[2].data.display_name : '';
        render(trialEnd, name);
      }, function () {});
    }, function () {});
  });

  function render(end, name) {
    var main = document.getElementById('main');
    if (!main) return;
    var n = daysLeft(end);

    // 1) the slim strip at the very top
    if (!main.querySelector('.trial-strip')) {
      var strip = document.createElement('div');
      strip.className = 'trial-strip';
      strip.setAttribute('role', 'status');
      strip.innerHTML =
        '<div class="trial-strip-in">' +
          '<span class="trial-strip-badge">Free trial</span>' +
          '<span class="trial-strip-days"><b>' + n + '</b> ' + (n === 1 ? 'day' : 'days') + ' left</span>' +
          '<span class="trial-strip-msg">Every paid test is open to you.</span>' +
          '<a class="trial-strip-link" href="/quizzes/mock-tests/">Browse tests</a>' +
        '</div>';
      main.insertBefore(strip, main.firstChild);
    }

    // 2) the one-time welcome card (per trial end date), inside the content column, under the top bar
    var key = 'ak:trialWelcome:' + end;
    var seen = false;
    try { seen = !!localStorage.getItem(key); } catch (e) {}
    if (seen) return;

    var card = document.createElement('div');
    card.className = 'trial-welcome';
    card.setAttribute('role', 'status');
    card.innerHTML =
      '<div class="trial-welcome-in">' +
        '<button type="button" class="trial-welcome-x" aria-label="Close this message">&times;</button>' +
        '<h2>' + (name ? ('Welcome, ' + esc(name) + '! ') : 'Welcome! ') + '🎉</h2>' +
        '<p>You have a <strong>free trial</strong> for the next ' + n + ' ' + (n === 1 ? 'day' : 'days') +
        '. Every paid test — mock tests, MCQ practice sets and previous-year papers — is open to you, ' +
        'with no payment. Pick any locked test and press Start.</p>' +
        '<p class="trial-welcome-btns">' +
          '<a class="btn" href="/quizzes/mock-tests/">Start a mock test</a> ' +
          '<a class="btn alt" href="/quizzes/mcq/">Practise MCQs</a>' +
        '</p>' +
      '</div>';

    var authwrap = main.querySelector('.authwrap') || main;
    var top = authwrap.querySelector('.dashtop');
    if (top && top.parentNode) top.parentNode.insertBefore(card, top.nextSibling);
    else authwrap.insertBefore(card, authwrap.firstChild);

    card.querySelector('.trial-welcome-x').addEventListener('click', function () {
      try { localStorage.setItem(key, '1'); } catch (e) {}
      if (card.parentNode) card.parentNode.removeChild(card);
    });
  }
})();
