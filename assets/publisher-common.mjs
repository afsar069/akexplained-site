import { kinds, date, readTime } from './publisher-rules.mjs';
export const by = (id) => document.getElementById(id);
export function node(tag, text, cls) {
  const el = document.createElement(tag);
  if (text != null) el.textContent = text;
  if (cls) el.className = cls;
  return el;
}
export function link(label, href, cls) {
  const a = node('a', label, cls);
  a.href = href;
  return a;
}
export const urlOf = (w) =>
  w.kind === 'poem' || w.kind === 'quote'
    ? '/publish-with-us/?post=' + w.id
    : '/publish-with-us/read/' + w.id + '/';
export function signIn() {
  return '/login/?next=' + encodeURIComponent(location.pathname + location.search);
}
export function button(label, fn, cls = 'mp-option') {
  const b = node('button', label, cls);
  b.type = 'button';
  b.onclick = async () => {
    b.disabled = true;
    try {
      await fn(b);
    } catch (e) {
      feedback(e.message);
    } finally {
      b.disabled = false;
    }
  };
  return b;
}
export function panel(title) {
  const box = by('mp-panel');
  if (!box.open) box.showModal();
  box.querySelector('h2').textContent = title;
  box.querySelector('.mp-close').onclick = () => box.close();
  box.querySelector('[role=alert]').textContent = '';
  const content = by('mp-content');
  content.replaceChildren();
  box.scrollTop = 0;
  return content;
}
export function feedback(text) {
  const error = by('mp-panel')?.open
    ? by('mp-panel').querySelector('[role=alert]')
    : by('mp-error') || by('qw-service-status');
  error.textContent = text;
  error.scrollIntoView({ block: 'nearest' });
}
export async function api(action, args = {}, member = true) {
  const session = member ? await window.akAuth?.session?.() : null;
  const r = await fetch('/api/publisher', {
    method: 'POST',
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...(session?.access_token ? { Authorization: 'Bearer ' + session.access_token } : {}),
    },
    body: JSON.stringify({ action, ...args }),
  });
  const d = await r.json().catch(() => null);
  if (!r.ok || !d) {
    throw Object.assign(Error(d?.error || 'The library is temporarily unavailable.'), { status: r.status });
  }
  return d;
}
export function heading(work, box) {
  box.append(node('h3', work.title));
  if (work.subtitle) box.append(node('span', work.subtitle));
  if (work.dedication) box.append(node('strong', 'Dedicated to ' + work.dedication, 'mp-dedication'));
  box.append(node('div', 'By ' + work.author + (work.place ? ' · ' + work.place : ''), 'mp-by'));
}
export function preview(w) {
  const box = node('article', null, 'mp-work');
  box.dir = 'auto';
  box.append(node('small', kinds[w.kind] + ' · ' + w.language + ' · ' + readTime(w.words)));
  heading(w, box);
  if (w.cover) {
    const img = node('img');
    img.src = w.cover;
    img.alt = '';
    box.append(img);
  }
  box.append(node('div', w.body, 'mp-body'));
  return box;
}
export function info(w) {
  return date(w.published) + ' · ' + readTime(w.words);
}
export async function share(w, b) {
  const url = new URL(urlOf(w), location.origin).href;
  if (navigator.share) await navigator.share({ title: w.title, url });
  else {
    await navigator.clipboard.writeText(url);
    b.textContent = 'Copied';
  }
}
