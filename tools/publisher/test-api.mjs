// Node 22.13+ isolated SQLite. No network, login credentials or repository writes.
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { onRequest } from '../../functions/api/publisher.js';
import { onRequest as read } from '../../functions/publish-with-us/read/[id].js';
const db = new DatabaseSync(':memory:');
db.exec(fs.readFileSync('tools/publisher/d1.sql', 'utf8'));
const env = {
  PUBLISHER: {
    prepare(sql) {
      const s = db.prepare(sql);
      if (!sql.includes('?')) return { all: () => ({ results: s.all() }) };
      return {
        bind(...args) {
          return {
            first: () => s.get(...args),
            all: () => ({ results: s.all(...args) }),
            run: () => s.run(...args),
          };
        },
      };
    },
  },
  PUBLISHER_GATEWAY: crypto.randomUUID(),
  PUBLISHER_ENABLED: 'true',
  PUBLISHER_WALL_URL: 'https://wall.invalid/',
  PUBLISHER_RELEASE: 'enabled',
  PUBLISHER_REPO_TOKEN: crypto.randomUUID(),
};
import {commit} from '../../supabase/functions/publisher-commit/github.mjs';
import { createHmac } from 'node:crypto';
const authorId = crypto.randomUUID();
const remote = new Map();
global.fetch = async (url, opts) => {
  if(url==='https://wall.invalid/publisher-commit'){
    assert.equal(opts.headers.Authorization,'Bearer admin');
    assert.equal(opts.headers['x-publisher-gateway'],env.PUBLISHER_GATEWAY);
    const {id,record}=JSON.parse(opts.body);
    await commit(env.PUBLISHER_REPO_TOKEN,id,record);
    return Response.json({ok:true});
  }
  if (url === 'https://wall.invalid/publisher-reading') {
    assert.equal(opts.headers['x-publisher-gateway'],env.PUBLISHER_GATEWAY);
    const payload = JSON.parse(opts.body);
    if (payload.action === 'profile_page') {
      assert.equal(payload.syllabi.english.ladder[0], 'Beginner');
      return Response.json({
        writer: { handle: payload.handle, display_name: 'Pen', levels:{english:'Reader',world:'private',extra:'private'},user_id: authorId, email: 'private' },
        workOwner: payload.handle === 'river' ? authorId : null,
      });
    }
    if (!opts.headers.Authorization) return Response.json({ items: [] });
    if (opts.headers.Authorization === 'Bearer expired') return Response.json({}, { status: 401 });
    return Response.json({ admin: opts.headers.Authorization === 'Bearer admin', userId: 'test' });
  }
  assert.ok(url.startsWith('https://api.github.com/repos/afsar069/akexplained-site/contents/literature/'));
  const key = url.split('?')[0];
  if (opts.method === 'PUT') remote.set(key, JSON.parse(opts.body).content);
  else if (opts.method === 'DELETE') remote.delete(key);
  else if (!remote.has(key)) return new Response(null, { status: 404 });
  return Response.json({ content: remote.get(key), sha: 'sample' });
};
let cookie = '';
async function api(action, data = {}, status = 200, role = '', origin = 'https://akexplained.com') {
  const request = new Request(origin + '/api/publisher', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      origin,
      'CF-Connecting-IP': '127.0.0.1',
      cookie,
      ...(role ? { Authorization: 'Bearer ' + role } : {}),
    },
    body: JSON.stringify({ action, ...data }),
  });
  const res = await onRequest({ env, request });
  if (res.headers.has('set-cookie')) cookie = res.headers.get('set-cookie').split(';')[0];
  assert.match(res.headers.get('Cache-Control'), /no-store/);
  const json = await res.json();
  assert.equal(res.status, status, action + ' ' + JSON.stringify(json));
  return json;
}
const work = {
  kind: 'story',
  language: 'Hindi',
  title: 'Test',
  author: 'Test',
  body: 'कहानी '.repeat(2000).trim(),
  dedication: 'Test',
  secret: 'never',
};
await api('wall', { query: { action: 'star' } }, 403);
await api('wall', { query: { action: 'feed' } });
await api('wall', { query: { action: 'feed' } }, 403, 'expired');
await api('mine', {}, 401, 'expired');
await api('submit', { work }, 400);
await api('submit', { work: { ...work, kind: 'essay' }, consent: true }, 401);
for (const n of [1999, 4001]) {
  await api('submit', { work: { ...work, body: 'a '.repeat(n) }, consent: true }, 400);
}
await api('submit', { work: { ...work, body: 'a '.repeat(4000) }, consent: true }, 201);
const { id } = await api('submit', { work, consent: true }, 201);
const page = () => read({ params: { id }, env, next: async () => new Response('Page') });
assert.equal((await page()).status, 404);
await api('inspect', { id }, 403);
await api('review', {}, 403, 'reader');
await api('view', { id }, 404);
assert.equal((await api('mine')).items[0].state, 'pending');
const original = cookie;
cookie = '';
assert.equal((await api('mine')).items.length, 0);
cookie = original;
assert.equal((await api('list', { kind: 'all' })).items.length, 0);
assert.equal((await api('inspect', { id }, 200, 'admin')).work.body, work.body);
await api('publish', { id, confirm: true }, 403, 'admin', 'https://preview.invalid');
assert.equal(remote.size, 0);
await api('publish', { id, confirm: true }, 200, 'admin');
assert.equal((await page()).status, 404);
assert.equal((await api('list', { kind: 'all' })).items.length, 0);
env.ASSETS = { fetch: async () => new Response(null, { headers: { 'Content-Type': 'text/html' } }) };
assert.equal((await api('list', { kind: 'all' })).items.length, 1);
assert.equal((await page()).status, 200);
assert.equal(db.prepare('select manuscript from works where id=?').get(id).manuscript, null);
const file = JSON.parse(Buffer.from([...remote.values()][0], 'base64').toString());
assert.equal(file.body, work.body);
assert.equal(file.approved, true);
assert.equal(file.secret, undefined);
assert.equal((await api('list', { kind: 'story' })).items.length, 1);
await api('react', { id, kind: 'save', enabled: true }, 401);
await api('react', { id, kind: 'star', enabled: true });
assert.equal((await api('react', { id, kind: 'star', enabled: true })).counts[0].n, 1);
await api('comment', { id, body: 'Good' }, 201);
assert.equal((await api('view', { id })).items.length, 0);
await api('moderate', { id: 1, state: 'approved' }, 200, 'admin');
assert.equal((await api('discussion', { id })).items.length, 1);
await api('moderate', { id: 1, state: 'removed' }, 200, 'admin');
assert.equal((await api('discussion', { id })).items.length, 0);
await api('withdraw', { id, confirm: true }, 200, 'admin');
assert.equal(remote.size, 0);
assert.equal((await page()).status, 404);
await api('discussion', { id }, 404);
const rejected = await api('submit', { work, consent: true }, 201);
await api('reject', { id: rejected.id }, 200, 'admin');
await api('inspect', { id: rejected.id }, 404, 'admin');
await api('publish', { id: rejected.id, confirm: true }, 409, 'admin');
// Only public cards belonging to the verified account. No byline matching.
const owner = createHmac('sha256',env.PUBLISHER_GATEWAY).update('account:' + authorId).digest('hex');
for (const [key,state] of [[owner,'published'],[owner,'pending'],[owner,'withdrawn'],['guest','published']]) {
  const wid = crypto.randomUUID();
  const card = {id:wid,kind:'story',author:'Pen',title:'Title',published:1,secret:'private'};
  db.prepare('insert into works(id,owner,kind,title,created,state,card,published) values(?,?,?,?,?,?,?,?)')
    .run(wid,key,card.kind,card.title,1,state,JSON.stringify(card),1);
}
const profile = await api('profile_page', {handle:'river',syllabi:{english:{ladder:['private']}}});
assert.deepEqual(profile.writer.levels,{english:'Reader'});
assert.equal(profile.items.length,1);
assert.equal(profile.writer.display_name,'Pen');
for (const value of ['private',authorId,owner]) assert.ok(!JSON.stringify(profile).includes(value));
assert.deepEqual((await api('profile_page',{handle:'other',workOwner:authorId})).items,[]);
await api('profile_page',{handle:'bad/name'},404);
await api('wall',{query:{action:'profile_page',handle:'river'}},403);
await api('writer',{query:{action:'profile_page',handle:'river'}},403,'admin');
let code;
for (let i = 0; i < 65; i++) {
  const request = new Request('https://preview.invalid/api/publisher', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      origin: 'https://preview.invalid',
      'CF-Connecting-IP': '127.0.0.1',
    },
    body: '{"action":"mine"}',
  });
  code = (await onRequest({ env, request })).status;
  if (code === 429) break;
}
assert.equal(code, 429);
console.log('Publisher API and moderation checks passed');
