// node tools/reach/check.mjs after an AK_REACH=true build. Local SQLite and synthetic responses only.
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { onRequest } from '../../functions/api/reach.js';
const db = new DatabaseSync(':memory:');
db.exec(readFileSync('tools/reach/schema.sql', 'utf8'));
const env = {
  ASSETS: {
    async fetch(url) {
      return new Response(readFileSync('_site' + new URL(url).pathname));
    },
  },
  REACH: {
    prepare(sql) {
      const q = db.prepare(sql);
      return {
        bind(...args) {
          return {
            first: () => q.get(...args),
            run: () => q.run(...args),
            all: () => ({ results: q.all(...args) }),
          };
        },
      };
    },
    batch: async (statements) => statements.map((stmt) => stmt.all()),
  },
};
const origin = 'https://akexplained.com',
  endpoint = origin + '/api/reach',
  page = '/exams/net/';
const visitor = crypto.randomUUID(),
  run = crypto.randomUUID();
function post(kind, fields = {}, country = 'IN') {
  const body = JSON.stringify({ visitor, kind, page, ...fields });
  const request = new Request(endpoint, {
    method: 'POST',
    headers: { origin, 'content-type': 'application/json' },
    body,
  });
  request.cf = { country };
  return onRequest({ env, request });
}
globalThis.fetch = async (url, options) =>
  Response.json({ authorized: options.headers.Authorization === 'Bearer owner' });
const get = async (who = 'owner', days = 28) =>
  onRequest({
    env,
    request: new Request(endpoint + '?days=' + days, { headers: { Authorization: 'Bearer ' + who } }),
  });
assert.equal((await get('guest')).status, 403);
assert.equal((await get('owner', 500)).status, 400);
assert.equal((await post('view', { page: '/private?name=sample' })).status, 400);
assert.equal((await post('view', { page: '/admin/' })).status, 400);
const coverage = async (days = 28) => (await (await get('owner', days)).json()).limits;
const empty = { firstDay: null, latest: null, daysSeen: 0, capped: 0 };
assert.deepEqual(await coverage(), empty);
// A finish without a saved start uses budget but leaves no activity row.
assert.equal((await post('finish', { run })).status, 200);
assert.deepEqual(await coverage(), empty);
for (const kind of ['view', 'view', 'signup', 'search', 'empty', 'error', 'save'])
  assert.equal((await post(kind)).status, 200);
await post('view', { visitor: crypto.randomUUID(), page: '/' }, 'AU');
assert.equal((await post('view', { extra: 'x'.repeat(513) })).status, 413);
await post('missing', { page: 'notes' });
await post('start', { run });
await post('start', { run });
await post('finish', { run, visitor: crypto.randomUUID() });
assert.equal((await (await get()).json()).stats.finishes, 0);
await post('finish', { run });
await post('finish', { run });
for (const n of [1, 7, 28, 90]) {
  const r = await (await get('owner', n)).json();
  assert.deepEqual(r.stats, {
    visitors: 2,
    india: 1,
    net: 1,
    netIndia: 1,
    views: 3,
    starts: 1,
    finishes: 1,
    missing: 1,
    empty: 1,
    errors: 1,
    saves: 1,
    signups: 1,
  });
  assert.ok(!JSON.stringify(r).includes(visitor));
}
const today = new Date().toISOString().slice(0, 10);
const earlier = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);
assert.deepEqual(await coverage(), { firstDay: today, latest: today, daysSeen: 1, capped: 0 });
db.prepare("INSERT INTO reach VALUES (?, ?, 1, 'view', '/', '', 1, 0)").run(earlier, visitor);
db.prepare('INSERT INTO reach_limit VALUES (?, 6000)').run(earlier);
assert.deepEqual(await coverage(7), { firstDay: earlier, latest: today, daysSeen: 2, capped: 1 });
db.prepare('DELETE FROM reach WHERE day = ?').run(today);
assert.deepEqual(await coverage(1), empty);
assert.deepEqual(await coverage(7), { firstDay: earlier, latest: earlier, daysSeen: 1, capped: 1 });
db.exec('update reach_limit set events=6000');
assert.deepEqual(await coverage(1), { ...empty, capped: 1 });
assert.equal((await post('view')).status, 429);
db.close();
console.log(
  'PASS admin gate, event validation, distinct visitors, country, NET, signup, matched attempts, duplicates, errors, limits and four periods',
);
