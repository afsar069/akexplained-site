import { kinds, words, date, readTime } from './publisher-rules.mjs';
import {
  by,
  node,
  link,
  urlOf,
  signIn,
  button,
  panel,
  feedback,
  api,
  heading,
  info,
  share,
} from './publisher-common.mjs';
import { chooser } from './publisher-editor.mjs';

const convert = (p) => ({
  id: p.id,
  kind: p.category,
  title: p.text.trim().split(/\s+/).slice(0, 7).join(' '),
  author: p.author_credit || p.display_name,
  excerpt: p.text,
  words: words(p.text),
  published: p.approved_at,
});
function book(w) {
  const box = link('', urlOf(w), 'mp-book');
  box.dir = 'auto';
  const cover = node('div', w.kind === 'poem' ? '❧' : w.kind === 'story' ? '✒' : '¶', 'mp-cover');
  cover.setAttribute('aria-hidden', 'true');
  box.append(cover);
  heading(w, box);
  box.append(
    node('span', w.excerpt.slice(0, 90) + (w.excerpt.length > 90 ? '…' : '')),
    node('small', info(w) + ' · Read →'),
  );
  return box;
}
function writerSettings(ctx) {
  const box = panel('Settings');
  if (!ctx.joined) {
    box.append(
      button('Create my literary profile', () => {
        by('mp-panel').close();
        by('qw-new').click();
      }),
    );
    return;
  }
  const p = ctx.status.profile;
  const form = node('form');
  form.innerHTML =
    '<label>Handle<input name="handle" required></label><label>Display name<input name="displayName" maxlength="80" required></label><p>This also changes your account display name.</p><button class="mp-primary">Save profile</button>';
  form.elements.handle.value = p.handle;
  form.elements.displayName.value = p.display_name;
  form.onsubmit = async (e) => {
    e.preventDefault();
    try {
      await ctx.call('update_profile', Object.fromEntries(new FormData(form)));
      location.reload();
    } catch (err) {
      feedback(err.message);
    }
  };
  box.append(form, node('h3', 'Public reading'));
  return ctx.call('public_settings').then(({ name }) => {
    if (!form.isConnected) return;
    const choice = node('form');
    choice.innerHTML =
      '<p>Guests can read your approved quotes, poems, comments and replies, including older ones. They can see your handle, bio, bylines and public name. Blocking applies to signed-in accounts. Anyone can read public work while signed out.</p><label>Public pen name<input name="name" maxlength="80"></label><label><input type="checkbox" name="enabled"> I agree to public reading</label><button class="mp-primary">Save visibility</button>';
    choice.elements.name.value = name || '';
    choice.elements.enabled.checked = !!name;
    choice.onsubmit = async (e) => {
      e.preventDefault();
      try {
        await ctx.call('public_consent', {
          name: choice.elements.name.value,
          enabled: choice.elements.enabled.checked,
          accepted: true,
        });
        by('mp-panel').close();
        ctx.say('Visibility saved.');
      } catch (err) {
        feedback(err.message);
      }
    };
    box.append(
      choice,
      button('Profile and blocked accounts', async () => {
        by('mp-panel').close();
        ctx.openToolSheet('qw-profile-panel');
        await ctx.loadProfile();
      }),
    );
  });
}
export function setup(ctx) {
  const { call, session, askLogin } = ctx,
    feed = by('qw-feed'),
    more = by('qw-more');
  let filter = 'all',
    generation = 0,
    busy = false,
    queues = [],
    saved = new Set(),
    single = new URLSearchParams(location.search).get('post');
  const user = !!session;
  by('mp-account').hidden = !user;
  by('mp-guest').hidden = user;
  by('mp-admin').hidden = !ctx.status.admin;
  by('mp-login').href = signIn();
  by('mp-start').onclick = () => chooser(ctx);
  by('mp-receipts').hidden = user;
  const rules = by('guidelines');
  document.querySelector('a[href="#guidelines"]').onclick = () => (rules.open = true);
  async function getSaved() {
    const d = await api('saved');
    saved = new Set(d.items.map((i) => i.work));
    for (const el of document.querySelectorAll('[data-save]'))
      el.setAttribute('aria-pressed', String(saved.has(el.dataset.save)));
  }
  if (user) getSaved().catch(() => {});
  function decorate(p, card) {
    const key = 'short:' + p.id,
      box = card.querySelector('.qw-reading');
    const save = button(
      '♡',
      async (b) => {
        if (!user) return askLogin(p.id);
        const enabled = !saved.has(key);
        await api('bookmark', { id: p.id, enabled });
        if (enabled) saved.add(key);
        else saved.delete(key);
        document
          .querySelectorAll('[data-save]')
          .forEach((x) => x.setAttribute('aria-pressed', String(saved.has(x.dataset.save))));
      },
      'mp-save',
    );
    save.dataset.save = key;
    save.setAttribute('aria-label', 'Save work');
    save.setAttribute('aria-pressed', String(saved.has(key)));
    card.querySelector('.qw-author-bar').append(save);
    if (single === p.id && card.dataset.id === single) {
      card.classList.add('mp-compact');
      box.querySelector('.qw-post-text').textContent = p.text;
      box.querySelector('button')?.remove();
      box.append(node('small', info(convert(p))));
    } else {
      box.querySelector('button')?.remove();
      box.append(link('Read full work', urlOf(convert(p))));
    }
  }
  function source(kind) {
    return {
      kind,
      data: [],
      cursor: null,
      end: false,
      async fill() {
        if (this.end || this.data.length) return;
        const isWall = ['wall', 'quote', 'poem', 'following'].includes(kind);
        const d = isWall
          ? await call('feed', {
              cursor: this.cursor,
              mode: kind === 'following' ? 'following' : 'all',
              category: kind,
            })
          : await api('list', { kind, cursor: this.cursor }, user);
        this.data = d.items;
        this.cursor = d.next;
        this.end = !d.next;
      },
    };
  }
  function story(w) {
    const card = node('article', null, 'qw-post qw-feed-card');
    card.dataset.theme = w.kind === 'story' ? '1' : '9';
    const label = node(
      'div',
      kinds[w.kind] + ' · ' + w.language + ' · ' + readTime(w.words),
      'qw-author-bar',
    );
    const box = node('div', null, 'qw-reading');
    box.dir = 'auto';
    heading(w, box);
    box.append(
      node('div', w.excerpt.slice(0, 148) + (w.excerpt.length > 148 ? '…' : ''), 'mp-preview'),
      link('Read Full Work →', urlOf(w)),
    );
    const rail = node('div', null, 'qw-rail');
    for (const [name, icon] of [
      ['star', '☆'],
      ['comment', '◯'],
      ['repost', '↻'],
      ['save', '♡'],
      ['share', '↗'],
    ]) {
      const b = button(
        icon,
        async (btn) => {
          if (name === 'share') {
            await share(w, btn);
            return;
          }
          if (name === 'comment') {
            location.href = urlOf(w) + '#comments';
            return;
          }
          if (!user && (name !== 'star' || w.kind !== 'story')) return askLogin(null, urlOf(w));
          const d = await api('react', {
            id: w.id,
            kind: name,
            enabled: btn.getAttribute('aria-pressed') !== 'true',
          });
          const r = d.counts.find((c) => c.kind === name);
          if (name === 'save') {
            if (r?.active) saved.add(w.id);
            else saved.delete(w.id);
          }
          btn.setAttribute('aria-pressed', String(!!r?.active));
          if (btn.querySelector('.qw-number'))
            btn.querySelector('.qw-number').textContent = String(r?.n || 0);
        },
        'qw-rail-button',
      );
      if (name !== 'save') b.replaceChildren(ctx.iconNode(name));
      else b.classList.add('mp-symbol');
      if (['star', 'repost'].includes(name)) b.append(node('span', w[name + 's'] || 0, 'qw-number'));
      if (!['comment', 'share'].includes(name))
        b.setAttribute('aria-pressed', String(!!w.active?.includes(name)));
      b.setAttribute('aria-label', name);
      b.title = name;
      if (name === 'save') {
        b.dataset.save = w.id;
        b.setAttribute('aria-pressed', String(saved.has(w.id)));
      }
      rail.append(b);
    }
    card.append(label, box, rail, node('div', date(w.published) + ' · ' + w.views + ' views', 'qw-bottom'));
    return card;
  }
  const time = (w) => w.published || Date.parse(w.approved_at);
  async function load(reset) {
    if (reset) {
      generation++;
      busy = false;
      more.hidden = true;
      feed.querySelectorAll('.qw-feed-card').forEach((card) => ctx.viewer.unobserve(card));
      feed.replaceChildren();
      feed.scrollTop = 0;
      queues = filter === 'all' ? [source('wall'), source('all')] : [source(filter)];
    }
    if (busy) return;
    busy = true;
    const ticket = generation;
    try {
      if (single) {
        feed.classList.add('mp-single');
        const back = link('← Back to My Publisher', '/publish-with-us/', 'mp-back');
        feed.append(back);
        const d = await call('get_post', { id: single });
        if (ticket === generation) feed.append(ctx.postCard(d.post));
        return;
      }
      feed.classList.remove('mp-single');
      const results = await Promise.allSettled(queues.map((q) => q.fill()));
      if (ticket !== generation) return;
      results.forEach((r, i) => {
        if (r.status === 'rejected') {
          queues[i].end = true;
          ctx.say(r.reason.message);
        }
      });
      for (let i = 0; i < 10; i++) {
        const next = queues.filter((q) => q.data.length).sort((a, b) => time(b.data[0]) - time(a.data[0]))[0];
        if (!next) break;
        const w = next.data.shift();
        feed.append(w.kind ? story(w) : ctx.postCard(w));
        if (!next.data.length && !next.end) break;
      }
      more.hidden = !queues.some((q) => q.data.length || !q.end);
      if (!feed.childElementCount)
        feed.append(
          node(
            'p',
            results.some((r) => r.status === 'rejected')
              ? 'Could not load all writing. Try again later.'
              : 'No public writing here yet.',
            'qw-empty',
          ),
        );
    } catch (e) {
      ctx.say(e.message);
    } finally {
      if (ticket === generation) busy = false;
    }
  }
  function choose(kind) {
    filter = kind;
    single = null;
    history.replaceState(null, '', location.pathname);
    ctx.say('');
    for (const b of document.querySelectorAll('[data-filter]'))
      b.setAttribute('aria-pressed', String(b.dataset.filter === kind));
    load(true);
  }
  by('mp-filters').onclick = (e) => {
    if (e.target.dataset.filter) choose(e.target.dataset.filter);
  };
  feed.onkeydown = (e) => {
    if (single || e.target !== feed || !['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp'].includes(e.key))
      return;
    const down = e.key.endsWith('Down');
    if (down ? feed.scrollTop + feed.clientHeight >= feed.scrollHeight - 2 : feed.scrollTop <= 1) return;
    e.preventDefault();
    feed.scrollBy({ top: (down ? 1 : -1) * feed.clientHeight, behavior: 'instant' });
  };
  feed.addEventListener(
    'scroll',
    () => {
      if (!more.hidden && feed.scrollTop + feed.clientHeight * 1.8 >= feed.scrollHeight) load(false);
    },
    { passive: true },
  );
  async function personal(action) {
    if (action === 'following') {
      choose('following');
      ctx.say('Following · posts from writers you follow.');
      return;
    }
    if (action === 'settings') return writerSettings(ctx);
    if (action === 'submissions') {
      const box = panel('Submissions');
      async function submissions(page) {
        const { items } = await api('mine', { page });
        for (const w of items) {
          const label = w.title + ' · ' + w.state;
          box.append(w.state === 'published' ? link(label, urlOf(w), 'mp-option') : node('p', label));
        }
        if (!page && !items.length) box.append(node('p', 'No submissions here yet.'));
        if (items.length === 30)
          box.append(
            button('Load more', (b) => {
              b.remove();
              return submissions(page + 1);
            }),
          );
      }
      await submissions(0);
      if (!user)
        box.append(
          node(
            'p',
            'Guest submissions are linked to this browser. Clearing cookies removes access to their status.',
          ),
        );
      return;
    }
    if (action === 'saved' || action === 'reposted') {
      const box = panel(action === 'saved' ? 'Saved Works' : 'My Reposts');
      if (action === 'reposted')
        box.append(
          button('Quote Wall reposts', async () => {
            by('mp-panel').close();
            ctx.openToolSheet('qw-profile-panel');
            await ctx.loadProfile();
          }),
        );
      async function showPage(page) {
        const { items } = await api(action, { page });
        for (const { work: key, title } of items) {
          const isShort = key.startsWith('short:'),
            id = key.split(':').at(-1);
          const a = link(
            isShort ? 'Saved post' : title,
            urlOf({ kind: isShort ? 'quote' : 'story', id }),
            'mp-option',
          );
          box.append(a);
          if (isShort)
            call('get_post', { id })
              .then((d) => (a.textContent = convert(d.post).title))
              .catch(() => a.remove());
        }
        if (!page && !items.length)
          box.append(
            node('p', action === 'saved' ? 'Save a work to read it later.' : 'No long-form reposts yet.'),
          );
        if (items.length === 30)
          box.append(
            button('Load more', (b) => {
              b.remove();
              return showPage(page + 1);
            }),
          );
      }
      await showPage(0);
      return;
    }
    if (action === 'mine') {
      ctx.openToolSheet('qw-my-panel');
      await ctx.loadMine();
      return;
    }
    if (action === 'activity') {
      ctx.openToolSheet('qw-activity');
      await ctx.loadActivity();
      return;
    }
    ctx.openToolSheet('qw-explore');
  }
  for (const b of document.querySelectorAll('[data-mp]'))
    b.onclick = () => personal(b.dataset.mp).catch((e) => feedback(e.message));
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach(async (e) => {
        if (!e.isIntersecting) return;
        const shelf = e.target;
        observer.unobserve(shelf);
        const grid = shelf.querySelector('.mp-books'),
          src = source(shelf.dataset.shelf);
        try {
          await src.fill();
          const works = src.data.map((w) => (w.kind ? w : convert(w)));
          grid.replaceChildren(...works.slice(0, 4).map(book));
          if (!works.length) grid.append(node('p', 'No published works here yet.'));
        } catch {
          grid.replaceChildren(node('p', 'This shelf is temporarily unavailable.'));
        }
      }),
    { rootMargin: '180px' },
  );
  for (const shelf of document.querySelectorAll('[data-shelf]')) {
    observer.observe(shelf);
    shelf.querySelector('button').onclick = () => {
      choose(shelf.dataset.shelf);
      by('community').scrollIntoView();
    };
  }
  return {
    load,
    decorate,
    updateProfile(status, joined) {
      ctx.status = status;
      ctx.joined = joined;
    },
    published() {
      choose('all');
      by('community').scrollIntoView();
    },
  };
}
