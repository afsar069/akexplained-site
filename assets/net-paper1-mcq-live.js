/* =========================================================
   UGC NET PAPER 1 MCQ HUB — paid sets join each unit from the LIVE paper catalog
   (CLAUDE.md rules 17 and 18; owner, 2026-12-03)

   The free Paper 1 MCQ sets are printed in the page at build time (one card each, from the public files).
   A PAID set has no page of its own and no registry line: its questions are rows of public.mcq_papers and all of
   them open on ONE page, /exams/net/paper-1-mcqs/set/?id=<set id>. So when this hub opens, this script asks the live
   public.paper_catalog (public read of status = 'live' rows, no questions) for every set whose id starts with
   ugc-net-paper-1- that looks like a unit MCQ set (ugc-net-paper-1-<unit>-set-<n>) and puts a card into that unit's
   grid. The owner uploads a set, marks it Live on /admin/papers/, and its card is here with no rebuild; Draft hides it.

   A card shows the padlock to a guest and Start to a student (auth.js swaps them: data-guest-only / data-auth-only); Start
   carries data-pass-start for a paid set so a student with no pass sees "Get access" (assets/pass-gate.js, rule 22).
   If Supabase is off or the read fails nothing changes: the free cards printed at build stay, the page is never blank.
   ========================================================= */
(function () {
  'use strict';

  var units = document.querySelector('[data-p1m-units]');
  if (!units) return;

  /* ugc-net-paper-1-<unit-slug>-set-<n>. The unit slug starts with a letter, so a YEAR paper (…-2004-dec) never matches. */
  var SET = /^ugc-net-paper-1-([a-z][a-z0-9]*(?:-[a-z0-9]+)*)-set-(\d+)$/;
  var PAGE = '/exams/net/paper-1-mcqs/set/';

  function esc(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }

  function whenAuth() {
    return new Promise(function (resolve) {
      var tries = 0;
      (function check() {
        if (window.akAuth) return resolve(window.akAuth);
        if (tries++ > 100) return resolve(null);
        setTimeout(check, 30);
      })();
    });
  }

  var LOCK_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';

  function cardHtml(r) {
    var href = PAGE + '?id=' + encodeURIComponent(r.setId);
    var title = r.title || ('UGC NET Paper 1 — Set ' + r.number);
    var gate = r.access === 'paid' ? 'Needs the All Access pass' : 'Needs a free login';
    return '<div class="net-pyq-card net-pyq-card-login" aria-label="' + esc(title) + '">' +
      '<span class="net-pyq-step" aria-hidden="true"></span>' +
      '<span class="net-pyq-card-copy"><strong>Set ' + r.number + '</strong>' +
      '<span>' + (r.count > 0 ? plural(r.count, 'question') : 'Questions') + ' &middot; ' + gate + '</span></span>' +
      '<span class="net-pyq-actions">' +
      '<a class="net-pyq-go net-pyq-go-lock" data-guest-only hidden href="/login/?next=' + encodeURIComponent(href) + '" aria-label="' + esc(title) +
      ' needs a login. Log in to open it." title="Log in to open ' + esc(title) + '">' + LOCK_SVG + '</a>' +
      '<a class="net-pyq-go" data-practice-id="' + esc(r.setId) + '" data-auth-only' + (r.access === 'paid' ? ' data-pass-start' : '') + ' hidden href="' + esc(href) + '" aria-label="Start ' + esc(title) + '">Start</a>' +
      '</span></div>';
  }

  /* After cards change: order a unit's sets by number, renumber the steps, update the two counts, open it, hide "coming soon". */
  function tidy(unit) {
    var grid = unit.querySelector('[data-p1m-grid]');
    var items = Array.prototype.slice.call(grid.children);
    items.sort(function (a, b) {
      return (parseInt(a.getAttribute('data-p1m-set'), 10) || 0) - (parseInt(b.getAttribute('data-p1m-set'), 10) || 0);
    });
    items.forEach(function (li, i) {
      grid.appendChild(li);
      var step = li.querySelector('.net-pyq-step');
      if (step) step.textContent = li.hasAttribute('data-p1m-login') ? '' : String(i + 1);
    });
    var label = plural(items.length, 'set');
    var uc = unit.querySelector('[data-p1m-unit-count]'), sc = unit.querySelector('[data-p1m-section-count]');
    if (uc) uc.textContent = label;
    if (sc) sc.textContent = label;
    var empty = unit.querySelector('[data-p1m-empty]');
    if (empty && items.length) empty.hidden = true;
    if (items.length) unit.setAttribute('open', '');
  }

  whenAuth().then(function (a) {
    if (!a || !a.configured || !a.client) return;   /* Supabase off: keep the free cards */
    a.client.from('paper_catalog').select('set_id,title,question_count,access')
      .eq('status', 'live').like('set_id', 'ugc-net-paper-1-%').order('set_id')
      .then(function (res) {
        if (res.error || !Array.isArray(res.data)) return;   /* read failed: keep the free cards */
        var added = 0, touched = {};
        res.data.forEach(function (row) {
          var m = SET.exec(String(row && row.set_id || ''));
          if (!m) return;                                    /* a year PYQ row, or something else: skip */
          var slug = m[1], number = parseInt(m[2], 10);
          var unit = units.querySelector('[data-p1m-unit="' + slug + '"]');
          if (!unit) return;                                 /* not one of the ten units */
          var grid = unit.querySelector('[data-p1m-grid]');
          /* A free card with the same set number wins: never show a set twice. */
          if (grid.querySelector('li[data-p1m-set="' + number + '"]')) return;
          var li = document.createElement('li');
          li.setAttribute('data-p1m-set', String(number));
          li.setAttribute('data-p1m-login', '');
          li.innerHTML = cardHtml({ setId: row.set_id, title: row.title, access: row.access, count: parseInt(row.question_count, 10) || 0, number: number });
          grid.appendChild(li);
          touched[slug] = unit;
          added++;
        });
        if (!added) return;
        Object.keys(touched).forEach(function (s) { tidy(touched[s]); });
        var total = units.querySelectorAll('[data-p1m-grid] > li').length;
        var t = document.querySelector('[data-p1m-total]');
        if (t) t.textContent = plural(total, 'set');
        var note = document.querySelector('[data-p1m-lock-note]');
        if (note) note.hidden = false;
        /* The new buttons were printed hidden: let auth.js paint them for the login state, then the pass gate. */
        if (window.akAuth && window.akAuth.refreshHeader && window.akAuth.session) {
          window.akAuth.session().then(function (s) {
            try { window.akAuth.refreshHeader(s); } catch (e) {}
          }, function () {});
        }
        try { if (window.akPass) window.akPass.refresh(); } catch (e) {}
      }, function () { /* ignore: keep the free cards */ });
  });
})();
