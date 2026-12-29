// Shared by MCQ, PYQ and mock-test lists. The test still checks access.
(async () => {
  'use strict';
  const localKey = await window.akProgress.scope;
  const selector = 'a[data-practice-id]';
  const original = new WeakMap(),
    recent = new Map();
  const { read, paperKey, group, link: linkRound } = window.akProgress;
  let owner = null,
    generation = 0,
    client = null,
    pending = null;
  function revisionURL(id) {
    const url = new URL('/dashboard/revision/attempt/', location.origin);
    url.searchParams.set('attempt', id);
    return url;
  }
  async function practise(anchor, record, g) {
    if (!client || pending) return;
    const version = generation,
      criteria = g.wrong && g.skip ? 'both' : g.wrong ? 'wrong' : 'unanswered';
    const request = 'ak:retry:' + owner + ':' + g.id + ':' + criteria;
    pending = anchor;
    anchor.setAttribute('aria-busy', 'true');
    try {
      const token = read(request) || crypto.randomUUID();
      try {
        localStorage.setItem(request, JSON.stringify(token));
      } catch {}
      const child = await client.startRevision(g.id, token, criteria);
      if (version !== generation || client.snapshot().invalidated) return;
      linkRound(owner, g.id === record.id ? record : { mode: 'revision', id: g.id }, criteria, child);
      try {
        localStorage.removeItem(request);
      } catch {}
      location.assign(revisionURL(child.id));
    } catch {
      if (version === generation) location.assign(anchor.href);
    } finally {
      pending = null;
      anchor.removeAttribute('aria-busy');
    }
  }
  function paint() {
    for (const link of document.querySelectorAll(selector)) {
      const id = link.dataset.practiceId;
      if (!id) continue;
      if (!original.has(link))
        original.set(link, { href: link.href, label: link.getAttribute('aria-label') || 'Start' });
      const base = original.get(link);
      let url = new URL(base.href),
        label = 'Start Test',
        retake = false,
        more = 0;
      const rev = link.closest('[data-rev]')?.dataset.rev;
      let local = read(localKey('akq:' + id + ':v1'));
      if (rev && String(local?.rev) !== rev) local = null;
      const hint = owner && read(paperKey(owner, id));
      let saved = recent.get(id);
      if (hint && (!saved || Date.parse(hint.started_at) >= Date.parse(saved.started_at))) {
        saved = saved?.id === hint.id ? { ...saved, ...hint } : hint;
        if (
          recent.get(id)?.status === 'completed' &&
          recent.get(id)?.id === hint.id &&
          hint.status !== 'completed'
        )
          saved = recent.get(id);
      }
      const active = local && !local.done;
      if (active || Date.parse(saved?.started_at) < local?.startedAt || id.endsWith('-custom')) saved = null;
      link.onclick = null;
      let counts;
      if (saved) {
        url.searchParams.set('account-practice', '1');
        url.searchParams.set('attempt', saved.id);
        if (saved.status !== 'completed') {
          label =
            Date.parse(saved.deadline) <= Date.now()
              ? 'View result'
              : resume(saved.answered, saved.question_count);
        } else if (Number.isInteger(saved.correct) && saved.question_count > 0) {
          retake = true;
          const groups = saved.groups || [group(saved)];
          const g = groups.find((x) => x.running) || groups[0];
          if (g?.running) {
            url = revisionURL(g.id);
            label = Date.parse(g.deadline) <= Date.now() ? 'View result' : resume(g.answered, g.count);
          } else {
            counts = g ? [g.wrong, g.skip] : [0, 0];
            // The service can only revise one submitted parent per request.
            more = groups.slice(1).reduce((sum, x) => sum + x.wrong + x.skip, 0);
            if (g && client) {
              if (g.id !== saved.id) url = revisionURL(g.id);
              link.onclick = (e) => {
                if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
                e.preventDefault();
                practise(link, saved, g);
              };
            }
          }
        } else {
          label = 'View result';
          retake = true;
        }
      } else if (local?.count > 0) {
        const answered = Object.keys(local.pick || {}).length;
        if (active) label = local.endsAt <= Date.now() ? 'View result' : resume(answered, local.count);
        else {
          retake = true;
          if (local.round) label = resume(Object.keys(local.round.pick).length, local.round.ids.length);
          else if (local.remaining) {
            const skipped = local.skippedIds?.length || 0;
            counts = [local.remaining.length - skipped, skipped];
          } else if (Number.isInteger(local.wrongCount)) counts = [local.wrongCount, local.count - answered];
          else label = 'View result';
          if (local.round || counts?.some((n) => n > 0)) url.searchParams.set('practice', '1');
        }
      }
      const badges = [];
      if (counts) {
        const [wrong, skip] = counts;
        if (wrong) badges.push(['wrong', wrong + (wrong === 1 ? ' mistake' : ' mistakes')]);
        if (skip) badges.push(['skip', skip + ' unanswered']);
        if (!wrong && !skip) badges.push(['mastered', 'Mastered ✓']);
        if (wrong && skip) label = 'Practise both';
        else if (wrong) label = 'Practise mistakes';
        else if (skip) label = 'Practise unanswered';
        else label = 'View result';
      } else if (label.startsWith('Resume')) {
        badges.push(['active', 'In progress']);
      }
      if (more) badges.push(['more', more + (more === 1 ? ' more question' : ' more questions') + ' after this round']);
      const row = link.closest('.agehub-set');
      if (row && (saved || local)) {
        const meta = row.querySelector('.agehub-setmeta');
        if (meta) {
          base.meta ??= meta.textContent;
          const total = saved?.question_count || local?.count;
          const done = saved ? saved.status === 'completed' : local.done;
          const answered = saved ? saved.answered : Object.keys(local.pick || {}).length;
          const correct = saved ? saved.correct : answered - local.wrongCount;
          const progress = done
            ? Number.isInteger(correct)
              ? 'Original score · ' + correct + '/' + total
              : 'Submitted'
            : Number.isInteger(answered)
              ? answered + ' of ' + total + ' answered'
              : 'Test in progress';
          meta.textContent = progress;
          const fill = row.querySelector('.mcq-bar i');
          if (fill && total && Number.isInteger(answered)) {
            fill.parentElement.hidden = false;
            const value = counts ? total - counts[0] - counts[1] - more : answered;
            fill.style.width = Math.min(100, (value / total) * 100) + '%';
          }
        }
      } else if (row && base.meta) {
        row.querySelector('.agehub-setmeta').textContent = base.meta;
        const bar = row.querySelector('.mcq-bar');
        if (bar) bar.hidden = true;
      }
      if (link.textContent !== label) link.textContent = label;
      const title = base.label.replace(/^(Start|Resume|View result)\b/, '');
      link.setAttribute('aria-label', [label + title, ...badges.map(([, text]) => text)].join(', '));
      if (link.href !== url.href) link.href = url.href;
      renderActions(link, base, badges, retake);
    }
  }

  function renderActions(link, base, badges, retake) {
    if (!badges.length && !retake) {
      if (base.panel) {
        base.panel.replaceWith(...base.panel.childNodes);
        base.status.remove();
        base.extra.remove();
        base.panel = null;
      }
      return;
    }
    if (!base.panel) {
      const panel = document.createElement('span');
      base.panel = panel;
      panel.className = 'study-actions';
      base.status = document.createElement('span');
      base.status.className = 'study-status';
      base.extra = document.createElement('button');
      base.extra.type = 'button';
      base.extra.className = 'study-retake';
      base.extra.textContent = 'Retake Test';
      base.extra.addEventListener('click', () => {
        const full = new URL(base.href);
        full.searchParams.set('retake', '1');
        location.assign(full.href);
      });
      // The pass gate expects its Get access link immediately after the test link.
      const twin = link.nextElementSibling;
      link.before(panel);
      panel.append(base.status, link);
      if (twin?.matches('[data-pass-getaccess]')) panel.append(twin);
    }
    base.status.replaceChildren(...badges.map(([kind, text]) => {
      const badge = document.createElement('span');
      badge.className = 'study-' + kind;
      badge.textContent = text;
      return badge;
    }));
    if (retake) {
      if (!base.extra.isConnected) link.before(base.extra);
    } else base.extra.remove();
  }
  function resume(n, total) {
    return Number.isInteger(n) && total ? 'Resume ' + n + '/' + total : 'Resume';
  }
  function clear() {
    generation++;
    owner = null;
    client = null;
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
      const account = await window
        .akAdaptiveRelease?.(null, () => {
          if (current === generation) clear();
        })
        ?.createClient();
      if (!account || current !== generation) return;
      client = account;
      paint();
      const history = await client.history({ limit: 50 });
      if (current !== generation || client.snapshot().invalidated) return;
      for (const item of history.items) {
        if (item.mode === 'exam' && !recent.has(item.set_id)) recent.set(item.set_id, item);
      }
      paint();
    } catch {
      /* Local progress stays available offline. */
    }
  }
  new MutationObserver((changes) => {
    if (
      changes.some((c) =>
        Array.from(c.addedNodes).some(
          (n) => n.nodeType === 1 && (n.matches(selector) || n.querySelector(selector)),
        ),
      )
    )
      paint();
  }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('ak:filter', () => {
    document.querySelectorAll('[data-agehub] ' + selector).forEach((a) => {
      if (original.has(a)) original.get(a).href = a.href;
    });
    paint();
  });
  window.addEventListener('storage', paint);
  if (document.readyState === 'complete') load();
  else window.addEventListener('pageshow', load, { once: true });
  paint();
})();
