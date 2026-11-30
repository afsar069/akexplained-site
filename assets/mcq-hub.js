/* =========================================================
   MCQ HUB  —  /quizzes/mcq/   (owner, 2026-11-30)
   assets/mcq-hub.js

   The category cards are already in the HTML (made from _data/mcqHubCards.js). A card that is still
   "Coming soon" because no set was live at build time is opened here when a set of that category
   is live NOW, with no rebuild (CLAUDE.md rule 17):
     - a free set is a public file, listed in /assets/mcq-live-ages.json;
     - a login or paid set is a Live row of public.paper_catalog (set id = <age>-set-<n>).
   A card carries data-ages (the ages of its series) and data-href (its page). If a read fails, nothing
   changes. It also sends an old link such as /quizzes/mcq/#american-literature to its own page.
   ========================================================= */
(function () {
  'use strict';

  var OLD_HASH = {
    '#american-literature': '/quizzes/mcq/american-literature/',
    '#indian-english-literature': '/quizzes/mcq/indian-english-literature/'
  };
  if (OLD_HASH[location.hash]) { location.replace(OLD_HASH[location.hash]); return; }

  var cards = Array.prototype.slice.call(document.querySelectorAll('.mcq-cat.is-soon[data-ages][data-href]'));
  if (!cards.length) return;

  function open(card) {
    card.classList.remove('is-soon');
    card.removeAttribute('aria-disabled');
    card.setAttribute('href', card.getAttribute('data-href'));
    var st = card.querySelector('.mcq-cat-state');
    if (st) st.textContent = 'Open';
  }
  function slugsOf(card) { return (card.getAttribute('data-ages') || '').split(/\s+/).filter(Boolean); }
  function check(liveAges, setIds) {
    cards.forEach(function (card) {
      if (!card.classList.contains('is-soon')) return;
      var slugs = slugsOf(card);
      var hit = slugs.some(function (s) {
        if (liveAges.indexOf(s) >= 0) return true;
        var re = new RegExp('^' + s + '-set-\\d+$');
        return setIds.some(function (id) { return re.test(id); });
      });
      if (hit) open(card);
    });
  }

  var liveAges = [], setIds = [];
  if (window.fetch) {
    fetch('/assets/mcq-live-ages.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (list) { if (Array.isArray(list)) { liveAges = list; check(liveAges, setIds); } })
      .catch(function () {});
  }

  /* auth.js builds the Supabase client on every page; wait up to about 3 seconds for it. */
  var tries = 0;
  (function wait() {
    if (window.akAuth) return ask(window.akAuth);
    if (tries++ > 100) return;
    setTimeout(wait, 30);
  })();
  function ask(a) {
    if (!a || !a.configured || !a.client) return;
    a.client.from('paper_catalog').select('set_id').eq('kind', 'mcq-set').eq('status', 'live').is('exam_id', null)
      .then(function (res) {
        if (res.error || !Array.isArray(res.data)) return;
        setIds = res.data.map(function (r) { return String((r && r.set_id) || ''); });
        check(liveAges, setIds);
      }, function () {});
  }
})();
