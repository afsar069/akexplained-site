// Card labels are hints only. The CBT still checks access and owns every attempt.
(function () {
  'use strict';
  const selector = 'a[data-practice-id]';
  const original = new WeakMap();
  const recent = new Map();
  let owner = null, generation = 0;

  function stored(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (_) { return null; }
  }
  function paint() {
    for (const link of document.querySelectorAll(selector)) {
      const id = link.dataset.practiceId;
      if (!id) continue;
      if (!original.has(link)) original.set(link, {href:link.href, label:link.getAttribute('aria-label') || 'Start'});
      const base = original.get(link);
      const url = new URL(base.href);
      const local = stored('akq:' + id + ':v1');
      const hint = owner && stored('ak:paper:' + owner + ':' + id);
      let saved = recent.get(id);
      if (hint && (!saved || Date.parse(hint.started_at) > Date.parse(saved.started_at))) saved = hint;
      const running = saved?.status === 'in_progress' && (!saved.deadline || Date.parse(saved.deadline) > Date.now());
      let label = 'Start';
      if (local && !local.done && local.endsAt > Date.now()) {
        label = 'Carry on';
      } else if (running) {
        label = 'Carry on';
        url.searchParams.set('account-practice','1');
        url.searchParams.set('attempt',saved.id);
      } else if (local?.done || saved?.status === 'completed') {
        label = 'Do it again';
        if (local?.done) url.searchParams.set('retake','1');
      }
      const button = link.querySelector('.net-pyq-go') || link;
      if (button.textContent !== label) button.textContent = label;
      link.setAttribute('aria-label',base.label.replace(/^Start\b/,label));
      link.href = url.href;
    }
  }
  function clear() {
    generation++;
    owner = null;
    recent.clear();
    paint();
  }
  async function load() {
    clear();
    const current = generation;
    try {
      const session = await window.akAuth?.session();
      if (current !== generation || !session?.user?.id || session.user.is_anonymous) return;
      owner = session.user.id;
      paint();
      const client = await window.akAdaptiveRelease?.(null, () => {
        if (generation === current) clear();
      })?.createClient();
      if (!client || current !== generation) return;
      // One recent-history request for the entire page, including pre-update attempts.
      const history = await client.history({limit:50});
      if (current !== generation || client.snapshot().invalidated) return;
      for (const item of history.items) {
        if (item.mode === 'exam' && !recent.has(item.set_id)) recent.set(item.set_id,item);
      }
      paint();
    } catch (_) { /* Local attempts and normal access links still work offline. */ }
  }
  const dynamic = document.querySelector('[data-p1-years]');
  if (dynamic) new MutationObserver(changes => {
    if (changes.some(change => Array.from(change.addedNodes).some(n => n.nodeType === 1))) paint();
  }).observe(dynamic,{childList:true,subtree:true});
  window.addEventListener('pageshow',load);
  window.addEventListener('storage',paint);
  paint();
})();
