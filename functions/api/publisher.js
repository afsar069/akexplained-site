import { validate, words } from '../../assets/publisher-rules.mjs';
import english from '../../assets/syllabus-british.json' with { type: 'json' };
import world from '../../assets/syllabus-world.json' with { type: 'json' };
const syllabi = {english, world};
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const encoder = new TextEncoder();
const fail = (status, message = 'Writing unavailable.') => {
  throw Object.assign(Error(message), { status });
};
const checkId = (id) => {
  if (typeof id !== 'string' || !uuid.test(id)) fail(400);
  return id;
};
async function bodyOf(request) {
  if (!request.body || !request.headers.get('content-type')?.startsWith('application/json')) fail(400);
  const reader = request.body.getReader(),
    decoder = new TextDecoder();
  let size = 0,
    body = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 393216) {
      await reader.cancel();
      fail(413, 'Please shorten the text or use a smaller cover.');
    }
    body += decoder.decode(value, { stream: true });
  }
  try {
    return JSON.parse(body + decoder.decode());
  } catch {
    fail(400);
  }
}
async function digest(key, value) {
  const k = await crypto.subtle.importKey(
    'raw',
    encoder.encode(key),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC', k, encoder.encode(value))), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');
}
async function commit(env,auth,id,record) {
  const endpoint=new URL('publisher-commit',env.PUBLISHER_WALL_URL);
  const response=await fetch(endpoint.href,{
    method:'POST',
    headers:{'Content-Type':'application/json',Authorization:auth,'x-publisher-gateway':env.PUBLISHER_GATEWAY},
    body:JSON.stringify({id,record}),
  });
  if(!response.ok||!(await response.json()).ok)fail(502,'GitHub could not finish. Retry from the review queue.');
}
export async function onRequest({ request, env }) {
  const url = new URL(request.url),
    headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' };
  const reply = (v, status = 200) => Response.json(v, { headers, status });
  try {
    if (request.method !== 'POST' || request.headers.get('origin') !== url.origin) fail(403);
    const db = env.PUBLISHER,
      key = env.PUBLISHER_GATEWAY;
    if (!db || !key || key.length < 32 || env.PUBLISHER_ENABLED !== 'true')
      fail(503, 'My Publisher is not open yet.');
    const query = (sql, ...args) => (args.length ? db.prepare(sql).bind(...args) : db.prepare(sql));
    const one = (sql, ...args) => query(sql, ...args).first();
    const list = async (sql, ...args) => (await query(sql, ...args).all()).results;
    const run = (sql, ...args) => query(sql, ...args).run();
    const now = Date.now(),
      ip = request.headers.get('CF-Connecting-IP');
    if (!ip) fail(403);
    async function limit(scope, n, period) {
      const slot = Math.floor(now / period);
      const k = await digest(key, 'rate:' + scope + ':' + slot + ':' + ip);
      const row = await one(
        'insert into throttle values(?,1,?) on conflict(k) do update set n=n+1 where n<? returning n',
        k,
        (slot + 1) * period,
        n,
      );
      if (!row) fail(429, 'Please try again later.');
      if (row.n === 1)
        await run('delete from throttle where k in (select k from throttle where expires<? limit 50)', now);
    }
    await limit('requests', 60, 60000);
    const b = await bodyOf(request);
    if (!b || typeof b.action !== 'string') fail(400);
    const action = b.action,
      auth = request.headers.get('authorization');
    async function wall(payload, guest = false) {
      if (!env.PUBLISHER_WALL_URL) fail(503);
      const result = await fetch(new URL('publisher-reading',env.PUBLISHER_WALL_URL).href, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-publisher-gateway': key,
          ...(guest ? {} : { Authorization: auth }),
        },
        body: JSON.stringify(payload),
      });
      if (!result.ok)
        fail(
          result.status,
          result.status === 404 ? 'This post is unavailable.' : 'Quote Wall is unavailable.',
        );
      return result.json();
    }
    if (action === 'profile_page') {
      if (typeof b.handle !== 'string' || !/^[a-z0-9_]{3,30}$/.test(b.handle)) fail(404);
      const page = b.page ?? 0;
      if (!Number.isSafeInteger(page) || page < 0 || page > 10000) fail(400);
      const {writer, workOwner} = await wall({
        action, handle:b.handle, more:page > 0, summary:b.summary === true,
        syllabi:page === 0 ? syllabi : undefined,
      }, !auth);
      if (!writer || writer.handle !== b.handle) fail(404);
      const {handle, display_name, bio, avatar, picture} = writer;
      const levels = {};
      for (const [key, syllabus] of Object.entries(syllabi)) {
        if (syllabus.ladder.includes(writer.levels?.[key])) levels[key] = writer.levels[key];
      }
      const items = [];
      if (workOwner && b.summary !== true) {
        const owner = await digest(key, 'account:' + checkId(workOwner));
        const rows = await list(
          "select card from works where owner=? and state='published' order by published desc,id desc limit 11 offset ?",
          owner, page * 10,
        );
        for (const row of rows) {
          const {id,kind,title,author,published,excerpt} = JSON.parse(row.card);
          items.push({id,kind,title,author,published,excerpt});
        }
      }
      return reply({writer:{handle,display_name,bio,avatar,picture,levels},items:items.slice(0,10),
        next:items.length > 10 ? page + 1 : null});
    }
    if (action === 'writer') {
      if (!auth || !['public_settings','public_consent','feed'].includes(b.query?.action)) fail(403);
      return reply(await wall(b.query));
    }
    if (action === 'wall') {
      if (
        auth ||
        !['feed', 'get_post', 'profile', 'writer_posts', 'find_writers', 'critiques'].includes(
          b.query?.action,
        )
      )
        fail(403);
      if (JSON.stringify(b.query).length > 2048) fail(400);
      return reply(await wall(b.query, true));
    }
    let cookie = request.headers.get('cookie')?.match(/(?:^|; *)__Host-mp=([a-f0-9-]{36})(?:;|$)/)?.[1];
    if (!cookie || !uuid.test(cookie)) {
      cookie = crypto.randomUUID();
      if (!auth && !['list', 'mine'].includes(action))
        headers['Set-Cookie'] =
          '__Host-mp=' + cookie + '; HttpOnly; Secure; Path=/; SameSite=Strict; Max-Age=15552000';
    }
    const account = auth ? await wall({ action: 'status' }) : null;
    if (auth && (!account?.userId || account.suspended)) fail(403);
    const actor = await digest(key, account ? 'account:' + account.userId : 'guest:' + cookie);
    const admin = () => {
      if (!account?.admin) fail(403, 'Admin access required.');
    };
    const member = () => {
      if (!account) fail(401, 'Sign in to continue.');
    };
    const page = Number(b.page ?? 0);
    if (!Number.isSafeInteger(page) || page < 0 || page > 10000) fail(400);
    if (action === 'submit') {
      if (b.work?.kind !== 'story') member();
      if (b.consent !== true) fail(400, 'Confirm your permission first.');
      let work;
      try {
        work = validate(b.work);
      } catch (e) {
        fail(400, e.message);
      }
      await limit('submit', 5, 86400000);
      const id = crypto.randomUUID();
      await run(
        "insert into works(id,owner,kind,title,created,state,manuscript) values(?,?,?,?,?,'pending',?)",
        id,
        actor,
        work.kind,
        work.title,
        now,
        JSON.stringify(work),
      );
      return reply({ id, state: 'pending' }, 201);
    }
    // GitHub can accept a commit minutes before this deployment has its page.
    // Probe only the private static asset binding, never a URL from a client.
    if (
      ['list', 'mine', 'review'].includes(action) &&
      env.ASSETS &&
      url.origin === 'https://akexplained.com'
    ) {
      const waiting = await list(
        "select id from works where state='building' order by published desc limit 5",
      );
      for (const w of waiting) {
        const page = await env.ASSETS.fetch(
          new Request(url.origin + '/publish-with-us/read/' + checkId(w.id) + '/', { method: 'HEAD' }),
        );
        if (page.status === 200 && page.headers.get('content-type')?.includes('text/html'))
          await run("update works set state='published' where id=? and state='building'", w.id);
      }
    }
    if (action === 'mine')
      return reply({
        items: await list(
          'select id,title,state from works where owner=? order by created desc limit 30 offset ?',
          actor,
          page * 30,
        ),
      });
    if (action === 'review') {
      admin();
      if (b.type === 'comments')
        return reply({
          items: await list(
            "select c.id,c.body,c.state,w.title from comments c join works w on w.id=c.work where c.state in ('pending','approved') and w.state='published' order by c.state desc,c.id desc limit 20 offset ?",
            page * 20,
          ),
        });
      return reply({
        items: await list(
          "select id,title,kind,state,created from works where state in ('pending','publishing','building','published','withdrawing') order by created desc limit 20 offset ?",
          page * 20,
        ),
      });
    }
    if (action === 'moderate') {
      admin();
      if (!['approved', 'removed'].includes(b.state) || !Number.isInteger(b.id)) fail(400);
      const row = await one(
        "update comments set state=?,body=case when ?='removed' then '' else body end where id=? and (state='pending' or (state='approved' and ?='removed')) returning id",
        b.state,
        b.state,
        b.id,
        b.state,
      );
      if (!row) fail(409);
      return reply({ ok: true });
    }
    if (action === 'list') {
      const category = {
        all: '',
        story: "and kind='story'",
        essay: "and kind='essay'",
        criticism: "and kind='criticism'",
        prose: "and kind in ('essay','criticism')",
      };
      if (!Object.hasOwn(category, b.kind)) fail(400);
      const cursor = b.cursor;
      if (cursor && (!Number.isSafeInteger(cursor.at) || !uuid.test(cursor.id))) fail(400);
      const rows = await list(
        "select card,published,id,views, (select count(*) from reactions r where r.work=works.id and r.kind='star') stars,(select count(*) from reactions r where r.work=works.id and r.kind='repost') reposts,(select group_concat(kind) from reactions r where r.work=works.id and r.actor=?) active from works where state='published' " +
          category[b.kind] +
          ' and (published,id)<(?,?) order by published desc,id desc limit 11',
        actor,
        cursor?.at ?? Number.MAX_SAFE_INTEGER,
        cursor?.id ?? '',
      );
      return reply({
        items: rows.slice(0, 10).map((x) => ({
          ...JSON.parse(x.card),
          views: x.views,
          stars: x.stars,
          reposts: x.reposts,
          active: x.active?.split(',') || [],
        })),
        next: rows.length > 10 ? { at: rows[9].published, id: rows[9].id } : null,
      });
    }
    if (action === 'saved' || action === 'reposted') {
      member();
      const items = await list(
        "select r.work,w.title from reactions r left join works w on w.id=r.work where r.actor=? and r.kind=? and (w.state='published' or r.work like 'short:%') order by r.created desc limit 30 offset ?",
        actor,
        action === 'saved' ? 'save' : 'repost',
        page * 30,
      );
      return reply({ items });
    }
    const id = checkId(b.id);
    if (['inspect', 'publish', 'reject', 'withdraw'].includes(action)) {
      admin();
      if (action === 'reject') {
        if (
          !(await one(
            "update works set state='rejected',manuscript=null where id=? and state='pending' returning id",
            id,
          ))
        )
          fail(409);
        return reply({ state: 'rejected' });
      }
      if (action === 'inspect') {
        const w = await one(
          "select manuscript from works where id=? and state in ('pending','publishing')",
          id,
        );
        if (!w) fail(404);
        return reply({ work: JSON.parse(w.manuscript) });
      }
      if (
        url.origin !== 'https://akexplained.com' ||
        env.PUBLISHER_RELEASE !== 'enabled' ||
        !env.PUBLISHER_WALL_URL ||
        b.confirm !== true
      )
        fail(403, 'Publishing is disabled.');
      if (action === 'withdraw') {
        if (
          !(await one(
            "update works set state='withdrawing' where id=? and state in ('published','building','withdrawing') returning id",
            id,
          ))
        )
          fail(409);
        await commit(env, auth, id, null);
        await run("update works set state='removed',card=null where id=?", id);
        return reply({ state: 'removed' });
      }
      const w = await one(
        "update works set state='publishing',published=coalesce(published,?) where id=? and state in ('pending','publishing') returning manuscript,published",
        now,
        id,
      );
      if (!w) fail(409);
      const record = { approved: true, ...validate(JSON.parse(w.manuscript)), id, published: w.published };
      await commit(env, auth, id, record);
      const { body, cover, ...metadata } = record;
      const card = { ...metadata, excerpt: body.slice(0, 220), hasCover: !!cover };
      await run(
        "update works set state='building',manuscript=null,card=? where id=? and state='publishing'",
        JSON.stringify(card),
        id,
      );
      return reply({ state: 'building' });
    }
    if (action === 'bookmark') {
      member();
      await wall({ action: 'get_post', id });
      if (typeof b.enabled !== 'boolean') fail(400);
      if (b.enabled)
        await run("insert or ignore into reactions values(?,?,'save',?)", 'short:' + id, actor, now);
      else await run("delete from reactions where work=? and actor=? and kind='save'", 'short:' + id, actor);
      return reply({ ok: true });
    }
    const work = await one("select kind,views from works where id=? and state='published'", id);
    if (!work) fail(404);
    if (action === 'comment') {
      if (work.kind !== 'story') member();
      const body = typeof b.body === 'string' ? b.body.trim() : '';
      if (!body || body.length > 1800 || words(body) > 100) fail(400, 'Write up to 100 words.');
      if (
        b.parent != null &&
        (!Number.isInteger(b.parent) ||
          !(await one(
            "select id from comments where id=? and work=? and parent is null and state='approved'",
            b.parent,
            id,
          )))
      )
        fail(400);
      await limit('comments', 20, 86400000);
      await run(
        "insert into comments(work,actor,body,parent,created,state) values(?,?,?,?,?,'pending')",
        id,
        actor,
        body,
        b.parent ?? null,
        now,
      );
      return reply({ state: 'pending' }, 201);
    }
    if (action === 'react') {
      if (b.kind !== 'star' || work.kind !== 'story') member();
      if (!['star', 'repost', 'save'].includes(b.kind) || typeof b.enabled !== 'boolean') fail(400);
      await limit('reactions', 100, 3600000);
      if (b.enabled) await run('insert or ignore into reactions values(?,?,?,?)', id, actor, b.kind, now);
      else await run('delete from reactions where work=? and actor=? and kind=?', id, actor, b.kind);
    } else if (action === 'view') {
      await run("update works set views=views+1 where id=? and state='published'", id);
      work.views++;
    } else if (action !== 'discussion') fail(400);
    const counts = await list(
      "select kind,count(*) as n,max(actor=?) as active from reactions where work=? and (kind!='save' or actor=?) group by kind",
      actor,
      id,
    );
    const items = await list(
      "select id,body,parent from comments c where work=? and state='approved' and (parent is null or exists(select 1 from comments p where p.id=c.parent and p.state='approved')) order by id desc limit 20 offset ?",
      id,
      page * 20,
    );
    return reply({ counts, items, views: work.views });
  } catch (e) {
    return reply({ error: e.status ? e.message : 'Please try again later.' }, e.status || 503);
  }
}
