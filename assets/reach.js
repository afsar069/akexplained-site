// Optional, first-party measurement. Never include typed searches, identity, answers or URL parameters.
(() => {
  'use strict';
  if (
    navigator.globalPrivacyControl ||
    navigator.doNotTrack === '1' ||
    location.pathname.startsWith('/admin/')
  )
    return;
  const key = 'ak:measurement:v1',
    path = location.pathname,
    missing = !!document.querySelector('[data-reach-404]');
  let consent;
  try {
    consent = JSON.parse(localStorage.getItem(key));
    if (consent && consent.until <= Date.now()) {
      localStorage.removeItem(key);
      consent = null;
    }
  } catch {
    return;
  }
  function send(kind, page = path, run = '') {
    try {
      if (
        !consent?.visitor ||
        consent.until <= Date.now() ||
        localStorage.getItem(key) !== JSON.stringify(consent)
      )
        return;
      return fetch('/api/reach', {
        method: 'POST',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitor: consent.visitor, kind, page, run }),
      }).catch(() => {});
    } catch {}
  }
  function view() {
    const section = path.split('/')[1];
    if (missing) {
      const target = ['notes', 'quizzes', 'exams', 'assets'].includes(section) ? section : 'other';
      const internal = document.referrer.startsWith(location.origin + '/');
      send('missing', internal ? 'internal-' + target : target);
    } else send('view');
  }
  function setup() {
    const place = document.querySelector('#measurement-choice') || document.querySelector('.site-footer');
    if (!place || (consent && !place.id)) return;
    const bar = document.createElement('div');
    bar.className = 'reach-choice';
    function render() {
      bar.replaceChildren();
      bar.append(
        consent
          ? 'Optional analytics are ' + (consent.visitor ? 'on. ' : 'off. ')
          : 'Help improve study pages? Allow optional analytics on this browser for 90 days. ',
      );
      if (!place.id) {
        const link = document.createElement('a');
        link.href = '/privacy/#measurement';
        link.textContent = 'Details';
        bar.append(link);
      }
      for (const allow of [true, false]) {
        if (consent && !!consent.visitor === allow) continue;
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = allow ? 'Allow analytics' : consent ? 'Turn off analytics' : 'No thanks';
        button.onclick = () => {
          try {
            consent = { visitor: allow ? crypto.randomUUID() : null, until: Date.now() + 90 * 86400000 };
            localStorage.setItem(key, JSON.stringify(consent));
            if (allow) view();
            if (place.id) render();
            else bar.remove();
          } catch {
            bar.textContent = 'Settings could not be saved. Analytics stay off.';
            consent = null;
          }
        };
        bar.append(button);
      }
    }
    render();
    place.append(bar);
  }
  if (!missing) setup();
  view();
  if (missing) return;
  let pending;
  const runKey = 'ak:metric-run:' + path;
  window.akMeasure = (kind) => {
    try {
      if (!consent?.visitor) return;
      if (kind === 'start') {
        const id = crypto.randomUUID();
        sessionStorage.setItem(runKey, id);
        pending = send(kind, path, id);
      } else if (kind === 'finish') {
        const id = sessionStorage.getItem(runKey);
        if (!id) return;
        sessionStorage.removeItem(runKey);
        Promise.resolve(pending).then(() => send(kind, path, id));
      } else send(kind);
    } catch {}
  };
  let failures = 0;
  function error() {
    if (failures++ < 2) send('error');
  }
  window.addEventListener('error', error);
  window.addEventListener('unhandledrejection', error);
  document.addEventListener(
    'click',
    (e) => {
      const link = e.target.closest?.('#searchPanel a');
      if (link && link.origin === location.origin) send('search', link.pathname);
    },
    true,
  );
})();
