import { api, by, link, node, signIn, urlOf } from './publisher-common.mjs';
import { date, kinds } from './publisher-rules.mjs';

const handle = location.pathname.match(/^\/profile\/([a-z0-9_]{3,30})\/?$/i)?.[1].toLowerCase();
const page = document.querySelector('.writer-page');
const works = new Map();
let filter = 'all',
  cursor = null,
  next = null,
  owner;
const labels = {
  all: 'All',
  quote: 'Quotes',
  poem: 'Poems',
  story: 'Stories',
  essay: 'Essays',
  criticism: 'Criticism',
};
function render() {
  const list = by('workList');
  list.replaceChildren();
  for (const tab of by('workTabs').children) {
    tab.setAttribute('aria-pressed', String(filter === tab.dataset.kind));
  }
  const ordered = [...works.values()].sort((a, b) => new Date(b.published) - new Date(a.published));
  for (const w of ordered) {
    if (filter !== 'all' && w.kind !== filter) continue;
    const item = node('article');
    item.dir = 'auto';
    item.append(node('div', kinds[w.kind] + ' · ' + date(w.published), 'work-meta'));
    if (w.title) item.append(node('h3', w.title));
    const lead = Array.from(w.excerpt || '');
    item.append(node('p', lead.slice(0, 220).join('') + (lead.length > 220 ? '…' : '')));
    if (w.author) item.append(node('div', 'By ' + w.author, 'work-meta'));
    item.append(link('Read ' + kinds[w.kind].toLowerCase() + ' →', urlOf(w)));
    list.append(item);
  }
  by('moreWorks').hidden = !cursor && next == null;
  by('workNotice').textContent = list.childElementCount
    ? ''
    : by('moreWorks').hidden
      ? 'No published work here yet.'
      : 'No matches on this page. Load more work to keep looking.';
}
async function load(first) {
  const more = by('moreWorks');
  more.disabled = true;
  try {
    const [profile, posts] = await Promise.all([
      first || next != null ? api('profile_page', { handle, page: next ?? 0 }) : null,
      first || cursor ? api('wall', { query: { action: 'writer_posts', handle, cursor } }, false) : null,
    ]);
    if (first) {
      const w = profile.writer;
      if (w.handle !== handle) throw Error();
      by('writerName').textContent = w.display_name;
      by('writerHandle').textContent = '@' + handle;
      by('writerBio').textContent = w.bio || '';
      by('writerBio').hidden = !w.bio;
      const badges = by('writerLevels');
      for (const [key, label] of [
        ['english', 'English Literature'],
        ['world', 'World Literature'],
      ]) {
        const level = w.levels?.[key];
        if (!level) continue;
        const badge = node('div');
        badge.append(node('span', label), node('strong', level));
        badges.append(badge);
      }
      badges.hidden = !badges.childElementCount;
      by('writerPicture').src = w.picture?.startsWith('data:image/webp;base64,')
        ? w.picture
        : window.akAvatars.url(w.avatar);
      document.title = w.display_name + ' | AK Explained';
      by('pageStatus').hidden = true;
      page.hidden = false;
    }
    for (const w of profile?.items || []) works.set(w.id, w);
    for (const p of posts?.items || []) {
      if (p.handle === handle)
        works.set(p.id, {
          kind: p.category,
          id: p.id,
          published: p.approved_at,
          author: p.author_credit,
          excerpt: p.text,
        });
    }
    cursor = posts?.next ?? null;
    next = profile?.next ?? null;
    render();
  } finally {
    more.disabled = false;
  }
}

async function member(action, args) {
  const session = await window.akAuth.session();
  if (!session || session.user.id !== owner) throw Error();
  const cfg = window.AK_SUPABASE;
  const r = await fetch(cfg.url.replace(/\/$/, '') + '/functions/v1/quote-wall', {
    method: 'POST',
    cache: 'no-store',
    headers: {
      Authorization: 'Bearer ' + session.access_token,
      apikey: cfg.publishableKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ action, ...args }),
  });
  if (!r.ok) throw Error();
  return r.json();
}
async function followControl() {
  const follow = by('followWriter');
  if (!owner) {
    follow.hidden = false;
    follow.onclick = () => location.assign(signIn());
    return;
  }
  const d = await member('profile', { handle });
  if (d.writer.handle !== handle) return;
  function stats() {
    if (!d.stats) return;
    const stats = by('writerStats');
    stats.replaceChildren();
    for (const kind of ['followers', 'following']) {
      const count = d.stats[kind];
      if (!Number.isSafeInteger(count) || count < 0) continue;
      const a = link('', '/publish-with-us/?handle=' + handle + '&view=' + kind);
      const label = kind === 'following' ? 'Following' : count === 1 ? 'Follower' : 'Followers';
      a.append(node('strong', count.toLocaleString('en-IN')), node('span', label));
      stats.append(a);
    }
    stats.hidden = !stats.childElementCount;
  }
  stats();
  if (d.writer.user_id === owner) {
    by('manageWriter').hidden = false;
    return;
  }
  follow.hidden = false;
  function paint(value) {
    follow.textContent = value ? 'Unfollow' : 'Follow';
    follow.setAttribute('aria-pressed', String(value));
  }
  paint(!!d.following);
  follow.onclick = async () => {
    follow.disabled = true;
    try {
      const res = await member('follow', {
        userId: d.writer.user_id,
        enabled: follow.getAttribute('aria-pressed') !== 'true',
      });
      if (d.stats && !!d.following !== res.following) {
        d.stats.followers = Math.max(0, Number(d.stats.followers || 0) + (res.following ? 1 : -1));
        stats();
      }
      d.following = res.following;
      paint(res.following);
      by('profileMessage').textContent = res.following
        ? 'You are following this writer.'
        : 'You unfollowed this writer.';
    } catch {
      by('profileMessage').textContent = 'Could not update following. Try again.';
    } finally {
      follow.disabled = false;
    }
  };
}
by('copyProfile').onclick = async () => {
  const url = location.origin + '/profile/' + handle + '/';
  try {
    await navigator.clipboard.writeText(url);
    by('profileMessage').textContent = 'Profile link copied.';
  } catch {
    by('profileMessage').textContent = url;
  }
};
by('moreWorks').onclick = () =>
  load(false).catch(() => {
    by('workNotice').textContent = 'Could not load more. Try again.';
  });
for (const [kind, label] of Object.entries(labels)) {
  const tab = node('button', label);
  tab.dataset.kind = kind;
  tab.onclick = () => {
    filter = kind;
    render();
  };
  by('workTabs').append(tab);
}
async function start() {
  if (!handle) throw Error();
  const auth = window.akAuth;
  owner = (await auth?.session?.())?.user?.id;
  auth?.client?.auth?.onAuthStateChange((event, s) => {
    if (s?.user?.id !== owner) {
      page.hidden = true;
      location.reload();
    }
  });
  await load(true);
  followControl().catch(() => {
    by('profileMessage').textContent = 'Member controls are unavailable.';
  });
}
window.addEventListener('pageshow', (e) => {
  if (e.persisted) location.reload();
});
document.addEventListener('DOMContentLoaded', () =>
  start().catch(() => {
    by('pageStatus').textContent = 'This writer profile is private or unavailable.';
  }),
);
