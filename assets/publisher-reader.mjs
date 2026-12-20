import { api, by, node, link, button, share, feedback, signIn } from './publisher-common.mjs';
const { id, kind } = by('main').dataset;
const work = { id, kind, title: document.querySelector('.mp-work h1').textContent };
const form = by('mp-comment'),
  input = form.querySelector('textarea');
let parent = null;
function promptLogin() {
  by('mp-error').replaceChildren(link('Sign in to continue', signIn()));
  by('mp-error').scrollIntoView({ block: 'nearest' });
}
async function start() {
  const session = await window.akAuth?.session?.();
  window.akAuth?.client?.auth.onAuthStateChange((event, next) => {
    if (event === 'SIGNED_OUT' || (event === 'SIGNED_IN' && next?.user?.id !== session?.user?.id))
      location.reload();
  });
  const allowed = !!session || kind === 'story';
  form.hidden = !allowed;
  if (!allowed) form.after(link('Sign in to comment', signIn()));
  const thread = by('mp-thread');
  function comments(items, page) {
    for (const c of items) {
      const entry = node('article', null, 'mp-box');
      entry.append(
        node('small', c.parent ? 'Reply to comment ' + c.parent : 'Comment ' + c.id),
        node('p', c.body),
      );
      if (!c.parent && allowed)
        entry.append(
          button(
            'Reply',
            () => {
              parent = c.id;
              input.focus();
              cancel.hidden = false;
              cancel.textContent = 'Cancel reply to ' + parent;
            },
            'mp-link',
          ),
        );
      thread.append(entry);
    }
    if (!page && !items.length) thread.append(node('p', 'No comments yet.'));
    if (items.length === 20)
      thread.append(
        button('More comments', async (b) => {
          const d = await api('discussion', { id, page: page + 1 });
          b.remove();
          comments(d.items, page + 1);
        }),
      );
  }
  const cancel = button('Cancel reply', () => {
    parent = null;
    cancel.hidden = true;
  });
  cancel.hidden = true;
  form.prepend(cancel);
  function social(d) {
    const row = by('mp-social');
    row.replaceChildren();
    for (const [name, label] of [
      ['star', '☆ Star'],
      ['repost', 'Repost'],
      ['save', 'Save'],
    ]) {
      const r = d.counts.find((c) => c.kind === name);
      const b = button(
        (r?.active ? { star: '★ Starred', save: 'Saved', repost: 'Reposted' }[name] : label) +
          (name === 'save' ? '' : ' · ' + (r?.n || 0)),
        async () => {
          if (!session && (name !== 'star' || !allowed)) return promptLogin();
          social(await api('react', { id, kind: name, enabled: !r?.active }));
        },
        '',
      );
      b.setAttribute('aria-pressed', String(!!r?.active));
      row.append(b);
    }
    row.append(
      button(
        'Comment',
        () => {
          if (allowed) input.focus();
          else promptLogin();
        },
        '',
      ),
      button('Share', (b) => share(work, b), ''),
      node('small', d.views + ' views'),
    );
  }
  form.onsubmit = async (e) => {
    e.preventDefault();
    const submit = form.querySelector('.mp-primary');
    submit.disabled = true;
    try {
      await api('comment', { id, parent, body: input.value });
      input.value = '';
      parent = null;
      cancel.hidden = true;
      feedback('Thank you. Your comment is waiting for review.');
    } catch (e) {
      feedback(e.message);
    } finally {
      submit.disabled = false;
    }
  };
  const d = await api('view', { id });
  social(d);
  comments(d.items, 0);
}
window.addEventListener('DOMContentLoaded', () => start().catch((e) => feedback(e.message)), { once: true });
