/* Homepage inventory: public counts only; no paid question bodies or user information. */
(function (root) {
  'use strict';
  const total = t => t.net + t.pgt + t.ap + t.lit + t.daily;
  function items(t, live) {
    const rows = live ? [
      [t.articles, 'Published articles'], [total(t), 'Practice questions'],
      [t.net, 'UGC NET MCQs'], [t.pgt, 'UP PGT MCQs'], [t.ap, 'UP AP MCQs'],
      [t.lit, 'Literature MCQs'], [t.daily, 'Free quick-quiz questions'],
      [t.mocks, 'Mock tests'], [t.pyq, 'Previous-year papers']
    ] : [[t.articles, 'Published articles'], [total(t), 'Free practice questions'], [t.daily, 'Free quick-quiz questions']];
    return rows.filter(r => r[0] > 0).map(r => ({ value: r[0].toLocaleString('en-IN'), label: r[1] }));
  }
  function tally(data, rows) {
    const t = { ...data.base }, seen = new Set(data.freeIds);
    rows.forEach(r => {
      const id = r.set_id, n = r.question_count;
      if (r.status !== 'live' || seen.has(id) || !Number.isSafeInteger(n) || n <= 0) return;
      let slot = Object.hasOwn(data.slots, id) ? data.slots[id] : null;
      // Paper 1 has dynamic ?id= routes, so it does not need a pre-built numbered slot.
      if (!slot && /^ugc-net-paper-1-\d{4}-(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)(?:-[a-z0-9]+)*$/.test(id)) slot = ['net', 'pyq'];
      if (!slot && data.paper1Units.some(u => new RegExp('^ugc-net-paper-1-' + u + '-set-[1-9]\\d*$').test(id))) slot = ['net', ''];
      if (!slot) return;
      seen.add(id);
      t[slot[0]] += n;
      if (slot[1]) t[slot[1]]++;
    });
    return t;
  }
  if (typeof module === 'object' && module.exports) module.exports = { items, tally };
  if (!root.document) return;

  function init() {
    const bar = document.querySelector('.stats-ticker');
    if (!bar) return;
    const data = JSON.parse(document.getElementById('homeStatsData').textContent);
    const track = bar.querySelector('.stats-track'), list = bar.querySelector('.stats-list');
    const button = bar.querySelector('.stats-pause');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let paused = false;
    function size() {
      bar.style.setProperty('--stats-width', bar.querySelector('.stats-window').clientWidth + 'px');
      track.style.setProperty('--stats-duration', (list.getBoundingClientRect().width / 38) + 's');
    }
    function layout() {
      track.querySelectorAll('[data-stats-copy]').forEach(el => el.remove());
      bar.classList.toggle('is-moving', !motion.matches);
      button.hidden = motion.matches;
      if (motion.matches) return;
      // One full list is wider than the viewport; its identical copy closes the loop.
      const copy = list.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.setAttribute('data-stats-copy', '');
      track.appendChild(copy);
      size();
    }
    function render(rows) {
      list.replaceChildren(...rows.map(r => {
        const li = document.createElement('li'), number = document.createElement('strong'), label = document.createElement('span');
        number.textContent = r.value; label.textContent = r.label;
        li.append(number, label); return li;
      }));
      layout();
    }
    button.addEventListener('click', () => {
      paused = !paused;
      bar.classList.toggle('is-paused', paused);
      button.setAttribute('aria-pressed', String(paused));
      button.setAttribute('aria-label', paused ? 'Resume scrolling statistics' : 'Pause scrolling statistics');
    });
    motion.addEventListener('change', layout);
    new ResizeObserver(size).observe(bar.querySelector('.stats-window'));
    layout();
    document.fonts.ready.then(size);

    async function refresh() {
      const cfg = root.AK_SUPABASE;
      if (!cfg || !cfg.url || !cfg.publishableKey) return;
      const rows = [], pageSize = 1000;
      // Read every page; never publish a partial total if a later request fails.
      try {
        for (let offset = 0; ; offset += pageSize) {
          const res = await fetch(cfg.url + '/rest/v1/paper_catalog?select=set_id,question_count,status&status=eq.live&order=set_id&limit=' + pageSize + '&offset=' + offset, {
            headers: { apikey: cfg.publishableKey }, cache: 'no-store', signal: AbortSignal.timeout(10000)
          });
          if (!res.ok) throw new Error('Catalog unavailable');
          const batch = await res.json();
          if (!Array.isArray(batch)) throw new Error('Invalid catalog');
          rows.push(...batch);
          if (batch.length < pageSize) break;
        }
        render(items(tally(data, rows), true));
      } catch (_) {
        // File-backed facts remain useful offline; never retain a stale paid total.
        render(items(data.base, false));
      }
    }
    refresh();
    // A returning tab refreshes self-serve publications without forcing a page reload.
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  }
  // Later deferred scripts supply AK_SUPABASE; wait for all of them before reading it.
  if (document.readyState !== 'complete') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window === 'object' ? window : {});
