/* =========================================================
   UGC NET PAPER 1 PYQ HUB — login papers join the list from the LIVE paper catalog
   (CLAUDE.md rules 17 and 18; owner, 2026-12-03)

   The free Paper 1 papers are printed in the page at build time (one card each, from the public files).
   A LOGIN Paper 1 paper has no page of its own and no registry line: its questions are rows of public.mcq_papers and
   all of them open on ONE page, /exams/net/paper-1-pyqs/paper/?id=<set id> (the build cannot know which papers the owner
   will upload, and a static host cannot make a page later). So when this hub opens, this script asks the live
   public.paper_catalog (public read of status = 'live' rows, no questions) for every set whose id starts with
   ugc-net-paper-1- and puts a card for each into its year group, in order (month, then label). The owner uploads a paper,
   marks it Live on /admin/papers/, and its card is here with no rebuild; Draft hides it again.

   Set id = ugc-net-paper-1-<year>-<jan..dec>[-<label>]  (label: shift-1, set-w, day-2-shift-1 ...).
   A card shows the padlock to a guest and Start to a student (auth.js swaps them: data-guest-only / data-auth-only); Start carries
   data-pass-start so a student with no pass sees "Get access" (assets/pass-gate.js, rule 22).
   If Supabase is off or the read fails nothing changes: the free cards printed at build stay, the page is never blank.
   ========================================================= */
(function () {
  'use strict';

  var years = document.querySelector('[data-p1-years]');
  if (!years) return;

  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var MON3 = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  var SET = /^ugc-net-paper-1-(\d{4})-(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)(?:-([a-z0-9]+(?:-[a-z0-9]+)*))?$/;
  var PAGE = '/exams/net/paper-1-pyqs/paper/';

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

  /* "shift-1" -> "Shift 1"; the owner's own wording in the title's last brackets wins ("(Set W)"). */
  function labelText(slug, title) {
    var m = /\(([^()]+)\)\s*$/.exec(String(title || ''));
    if (m && m[1].trim()) return m[1].trim();
    return String(slug || '').split('-').filter(Boolean).map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ');
  }

  var LOCK_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';

  function cardHtml(r) {
    var href = PAGE + '?id=' + encodeURIComponent(r.setId);
    var title = r.title || ('UGC NET Paper 1 — ' + r.session);
    var gate = r.access === 'paid' ? 'Needs the All Access pass' : 'Needs a free login';
    return '<div class="net-pyq-card net-pyq-card-login" aria-label="' + esc(title) + '">' +
      '<span class="net-pyq-step" aria-hidden="true"></span>' +
      '<span class="net-pyq-card-copy"><strong>' + esc(r.session) + (r.variant ? ' · ' + esc(r.variant) : '') + '</strong>' +
      '<span>Paper 1 · ' + (r.count > 0 ? plural(r.count, 'question') : 'Questions') + ' · ' + gate + '</span></span>' +
      '<span class="net-pyq-actions">' +
      '<a class="net-pyq-go net-pyq-go-lock" data-guest-only hidden href="/login/?next=' + encodeURIComponent(href) + '" aria-label="' + esc(title) +
      ' needs a login. Log in to open it." title="Log in to open ' + esc(title) + '">' + LOCK_SVG + '</a>' +
      '<a class="net-pyq-go" data-practice-id="' + esc(r.setId) + '" data-auth-only' + (r.access === 'paid' ? ' data-pass-start' : '') + ' hidden href="' + esc(href) + '" aria-label="Start ' + esc(title) + '">Start</a>' +
      '</span></div>';
  }

  function groupHtml(year) {
    return '<details class="net-pyq-year" open data-p1-year="' + year + '">' +
      '<summary><span class="net-pyq-year-icon" aria-hidden="true"></span><span class="net-pyq-year-name">' + year + '</span>' +
      '<small data-p1-year-count></small>' +
      '<img class="net-pyq-chevron" src="/assets/icons/feather/chevron-down.svg" alt="" width="22" height="22"></summary>' +
      '<div class="net-pyq-sections net-pyq-sections-single"><section class="net-pyq-section" aria-labelledby="net-pyq-' + year + '-i">' +
      '<header class="net-pyq-section-head"><h3 id="net-pyq-' + year + '-i">Paper 1</h3><small data-p1-section-count></small></header>' +
      '<ol class="net-pyq-grid" data-p1-grid></ol></section></div></details>';
  }

  function groupFor(year) {
    var g = years.querySelector('[data-p1-year="' + year + '"]');
    if (g) return g;
    var tmp = document.createElement('div');
    tmp.innerHTML = groupHtml(year);
    g = tmp.firstChild;
    var before = null, all = years.querySelectorAll('[data-p1-year]');
    for (var i = 0; i < all.length; i++) {
      if (parseInt(all[i].getAttribute('data-p1-year'), 10) > year) { before = all[i]; break; }
    }
    years.insertBefore(g, before);
    return g;
  }

  /* Oldest first: month, then label. Free cards (printed at build) and login cards sit in one list, in one order. */
  function tidy(group) {
    var grid = group.querySelector('[data-p1-grid]');
    var items = Array.prototype.slice.call(grid.children);
    items.sort(function (a, b) {
      var d = (parseInt(a.getAttribute('data-p1-month'), 10) || 0) - (parseInt(b.getAttribute('data-p1-month'), 10) || 0);
      return d || String(a.getAttribute('data-p1-label')).localeCompare(String(b.getAttribute('data-p1-label')));
    });
    items.forEach(function (li, i) {
      grid.appendChild(li);
      var step = li.querySelector('.net-pyq-step');
      if (step) step.textContent = String(i + 1);
    });
    var yc = group.querySelector('[data-p1-year-count]'), sc = group.querySelector('[data-p1-section-count]');
    if (yc) yc.textContent = plural(items.length, 'paper');
    if (sc) sc.textContent = plural(items.length, 'paper') + ', oldest first';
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
          if (!m) return;
          var year = parseInt(m[1], 10), month = MON3.indexOf(m[2]) + 1, label = m[3] || '';
          var g = groupFor(year);
          /* A free card with the same year, month and label wins: never show a paper twice. */
          var dup = g.querySelector('li[data-p1-month="' + month + '"][data-p1-label="' + label + '"]');
          if (dup) return;
          var li = document.createElement('li');
          li.setAttribute('data-p1-month', String(month));
          li.setAttribute('data-p1-label', label);
          li.setAttribute('data-p1-login', '');
          li.innerHTML = cardHtml({
            setId: row.set_id, title: row.title, access: row.access, count: parseInt(row.question_count, 10) || 0,
            session: MONTHS[month - 1] + ' ' + year, variant: label ? labelText(label, row.title) : ''
          });
          g.querySelector('[data-p1-grid]').appendChild(li);
          touched[year] = g;
          added++;
        });
        if (!added) return;
        Object.keys(touched).forEach(function (y) { tidy(touched[y]); });
        var total = years.querySelectorAll('[data-p1-grid] > li').length;
        var t = document.querySelector('[data-p1-total]');
        if (t) t.textContent = plural(total, 'paper');
        var note = document.querySelector('[data-p1-lock-note]');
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
