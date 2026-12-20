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
let sharing = false, blocked = false, updated;
globalThis.fetch = async (input, options) => {
  const url = new URL(input.url || input);
  assert.equal(url.host, '127.0.0.1:54321');
  if (url.pathname.endsWith('/qw_public_writers')) {
    return Response.json([{
      user_id: author, handle: 'river', display_name: 'Pen', bio: 'Poetry',
      share_picture: sharing, share_works: sharing, share_levels: sharing,
    }]);
  }
  if (url.pathname.endsWith('/rpc/qw_shared_levels')) {
    assert.ok(sharing);
    assert.equal(JSON.parse(options.body).p_user, author);
    return Response.json({english:'Scholar',world:'Reader',private_score:44});
  }
  if (url.pathname.endsWith('/rpc/qw_profile_pictures')) {
    assert.ok(sharing);
    assert.deepEqual(JSON.parse(options.body).p_users,[author]);
    return Response.json([{user_id:author,avatar_id:'a3',photo_path:crypto.randomUUID()+'/123.webp'}]);
  }
  if (url.pathname.endsWith('/rpc/qw_take_request')) return Response.json(true);
  if (url.pathname.endsWith('/rpc/qw_user_visible')) return Response.json(!blocked);
  if (url.pathname.endsWith('/qw_profile_details'))
    return Response.json([{handle:'river',bio:'Poetry',terms_version:'quote-wall-v1'}]);
  if (url.pathname.endsWith('/paper_admins')) return Response.json([]);
  if (url.pathname.endsWith('/qw_profiles') && options.method === 'PATCH') {
    assert.equal(url.searchParams.get('user_id'),'eq.' + author);
    updated = JSON.parse(options.body);
    return Response.json({handle:'river'});
  }
  if (url.pathname.endsWith('/auth/v1/user') && new Headers(options.headers).get('authorization') === 'Bearer valid')
    return Response.json({id:author});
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
const member = {'x-publisher-gateway':gateway,authorization:'Bearer valid'};
const query = {action:'profile_page',handle:'river',syllabi:{english:{},world:{}}};
await call(query,401,{});
const page = await call(query);
assert.equal(page.workOwner,null);
assert.deepEqual(page.writer.levels,{});
assert.equal(page.writer.avatar,'');
assert.ok(!JSON.stringify(page).includes(author));
sharing = true;
const shared = await call(query);
assert.equal(shared.workOwner,author);
assert.deepEqual(shared.writer.levels,{english:'Scholar',world:'Reader'});
const summary=await call({...query,summary:true},200,member);
assert.equal(summary.workOwner,null);
assert.equal(summary.writer.avatar,'');
assert.deepEqual(summary.writer.levels,shared.writer.levels);
assert.equal(shared.writer.avatar,'a3');
assert.equal(shared.writer.picture,'');
blocked = true;
await call(query,404,member);
const consent = {action:'public_consent',enabled:true,name:'Pen',picture:true,works:true,levels:true,bio:'My poetry'};
await call(consent,400,member);
await call({...consent,accepted:true},200,member);
assert.deepEqual(updated,{public_pen_name:'Pen',bio:'My poetry',share_picture:true,share_works:true,share_levels:true});
await call({...consent,enabled:false},200,member);
assert.deepEqual(updated,{public_pen_name:null,bio:'My poetry',share_picture:false,share_works:false,share_levels:false});
console.log('Guest projection, private object validation, authorization and cursor checks passed');
