// Run in an isolated Deno process. Exercise the real Edge handler and Supabase
// client against fake HTTP responses only. No environment credentials needed.
import assert from 'node:assert/strict';
const gateway = crypto.randomUUID();
const author = crypto.randomUUID();
const ids = Array.from({ length: 11 }, () => crypto.randomUUID());
const rows = ids.map((id) => ({
  id,
  category: 'poem',
  word_count: 2,
  object_path: author + '/' + id + '.json',
  author_id: author,
  handle: 'writer',
  display_name: 'Public name',
  theme: 2,
  approved_at: '2026-12-12T12:12:12.123456Z',
  social: { stars: 3, views: 2, critiques: 1, reposts: 0, latest_comment: { author_id: author } },
}));
const settings = {
  PUBLISHER_GATEWAY: gateway,
  QUOTE_WALL_ENABLED: 'true',
  SUPABASE_URL: 'http://127.0.0.1:54321',
  SUPABASE_SERVICE_ROLE_KEY: crypto.randomUUID(),
};
let handler,
  downloads = 0;
Deno.env.get = (name) => settings[name];
Deno.serve = (fn) => {
  handler = fn;
};
globalThis.fetch = async (input, options) => {
  const url = new URL(input.url || input);
  assert.equal(url.host, '127.0.0.1:54321');
  if (url.pathname.endsWith('/rpc/qw_guest_page')) {
    const b = JSON.parse(options.body);
    return Response.json(b.p_before_id ? [] : rows);
  }
  if (url.pathname.startsWith('/storage/v1/object/')) {
    const id = url.pathname.split('/').at(-1).split('.')[0];
    assert.ok(ids.includes(id));
    downloads++;
    return Response.json({ id, category: 'poem', text: 'Sample text', author_id: author });
  }
  if (url.pathname.endsWith('/auth/v1/user'))
    return Response.json({ message: 'Invalid session' }, { status: 401 });
  throw Error('Unexpected provider call');
};
await import('../../supabase/functions/publisher-reading/index.ts');
async function call(body, status = 200, headers = { 'x-publisher-gateway': gateway }) {
  const res = await handler(
    new Request('https://example.invalid/', { method: 'POST', headers, body: JSON.stringify(body) }),
  );
  assert.equal(res.status, status, body.action);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  return res.json();
}
await call({ action: 'feed' }, 401, {});
await call({ action: 'feed' }, 401, { 'x-publisher-gateway': gateway, authorization: 'Bearer expired' });
for (const action of [
  'status',
  'submit',
  'star',
  'report',
  'admin_content',
  'review',
  'mark_activity',
  'public_consent',
])
  await call({ action }, 403);
const feed = await call({ action: 'feed' });
assert.equal(feed.items.length, 10);
assert.equal(downloads, 10);
assert.equal(feed.next.id, ids[9]);
assert.equal(feed.next.at, rows[9].approved_at);
assert.equal(feed.items[0].text, 'Sample text');
assert.ok(!JSON.stringify(feed).includes(author));
assert.deepEqual((await call({ action: 'feed', cursor: feed.next })).items, []);
await call({ action: 'feed', cursor: { at: 'invalid' } }, 400);
console.log('Guest projection, private object validation, authorization and cursor checks passed');
