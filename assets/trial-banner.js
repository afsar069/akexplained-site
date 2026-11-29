/* ==========================================================
   AK Explained — free-trial banner (owner, 2026-11-29)
   ----------------------------------------------------------
   While the global free trial is on (public.site_access.free_trial_until
   is in the future), show one small line so students know every paid test
   is open for free right now. It reads only that public timestamp; if the
   trial is off, or the read fails, it shows nothing and changes nothing.
   Included on /pass/ and /dashboard/.
   ========================================================== */
(function () {
  'use strict';

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function niceDate(v) {
    var d = new Date(v);
    if (isNaN(d.getTime())) return '';
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }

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

  whenAuth().then(function (a) {
    if (!a || !a.configured || !a.client) return;
    a.client.from('site_access').select('free_trial_until').limit(1).maybeSingle().then(function (r) {
      if (!r || r.error || !r.data || !r.data.free_trial_until) return;
      var until = new Date(r.data.free_trial_until);
      if (!(until.getTime() > Date.now())) return;                  // trial off or expired
      var main = document.getElementById('main') || document.querySelector('main');
      if (!main) return;
      var box = document.createElement('div');
      box.className = 'trial-banner';
      box.setAttribute('role', 'status');
      box.innerHTML =
        '<div class="wrap trial-banner-in">' +
          '<span class="trial-banner-badge">Free now</span>' +
          '<p>Every paid test is <strong>free for everyone</strong> until ' + niceDate(until) +
          '. Log in and open any test — no pass needed.</p>' +
        '</div>';
      main.insertBefore(box, main.firstChild);
    }, function () {});
  });
})();
