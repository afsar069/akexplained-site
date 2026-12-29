// Same-origin optional telemetry. No query strings, referrers, error text or account IDs.
const reply = (status, value) =>
  Response.json(value, {
    status,
    headers: { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
  });
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const kinds = new Set(['view', 'start', 'finish', 'signup', 'search', 'empty', 'error', 'save', 'missing']);
const day = (ago = 0) => new Date(Date.now() - 86400000 * ago).toISOString().slice(0, 10);
const sections = ['notes', 'quizzes', 'exams', 'assets', 'other'];
async function write(ctx) {
  const {
    request,
    env: { REACH: db, ASSETS },
  } = ctx;
  if (
    request.headers.get('origin') !== new URL(request.url).origin ||
    request.headers.get('sec-gpc') === '1' ||
    request.headers.get('content-type') !== 'application/json'
  )
    return reply(403, null);
  const length = Number(request.headers.get('content-length'));
  if (!request.body || length > 512) return reply(413, null);
  const reader = request.body.getReader(),
    bytes = new Uint8Array(512);
  let size = 0,
    payload;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (size + value.length > 512) {
      reader.cancel().catch(() => {});
      return reply(413, null);
    }
    bytes.set(value, size);
    size += value.length;
  }
  try {
    payload = JSON.parse(new TextDecoder().decode(bytes.subarray(0, size)));
  } catch {
    return reply(400, null);
  }
  const { visitor, kind, page, run = '' } = payload || {};
  if (
    typeof visitor !== 'string' ||
    !uuid.test(visitor) ||
    !kinds.has(kind) ||
    typeof page !== 'string' ||
    typeof run !== 'string' ||
    (['start', 'finish'].includes(kind) ? !uuid.test(run) : run !== '')
  )
    return reply(400, null);
  const routes = await ASSETS.fetch(new URL('/reach-paths.json', request.url).href).then((r) => r.json());
  if (!routes.length) return reply(503, null);
  if (kind === 'missing') {
    if (!sections.includes(page.replace(/^internal-/, ''))) return reply(400, null);
  } else {
    if (!routes.includes(page)) return reply(400, null);
  }
  const today = day(),
    since = day(89);
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(visitor));
  const id = Array.from(new Uint8Array(hash), (x) => x.toString(16).padStart(2, '0')).join('');
  // One daily budget across all event types. Stop before high traffic consumes the free write allowance.
  const budget = await db
    .prepare(
      'INSERT INTO reach_limit VALUES (?,1) ON CONFLICT(day) DO UPDATE SET events=events+1 WHERE events<6000 RETURNING events',
    )
    .bind(today)
    .first();
  if (!budget) return reply(429, null);
  if (budget.events === 1)
    await db.batch([
      db.prepare('DELETE FROM reach WHERE day<?').bind(since),
      db.prepare('DELETE FROM reach_limit WHERE day<?').bind(since),
    ]);
  if (kind === 'finish') {
    await db
      .prepare(
        "UPDATE reach SET finished=1 WHERE day>=? AND visitor=? AND kind='start' AND page=? AND run=? AND finished=0",
      )
      .bind(since, id, page, run)
      .run();
  } else {
    await db
      .prepare(
        'INSERT INTO reach(day,visitor,india,kind,page,run) VALUES(?,?,?,?,?,?) ON CONFLICT DO UPDATE SET hits=hits+1',
      )
      .bind(today, id, request.cf?.country === 'IN' ? 1 : 0, kind, page, run)
      .run();
  }
  return reply(200, true);
}
async function report({ env, request }) {
  const days = Number(new URL(request.url).searchParams.get('days'));
  if (![1, 7, 28, 90].includes(days)) return reply(400, null);
  const token = request.headers.get('Authorization');
  if (!/^Bearer [\w.-]+$/.test(token || '')) return reply(401, null);
  // Resolve only the public site configuration from the deployed static bundle.
  const cfg = await env.ASSETS.fetch(new URL('/assets/supabase-config.js', request.url).href).then((r) =>
    r.text(),
  );
  const host = cfg.match(/url:\s*"(https:\/\/[a-z0-9]+\.supabase\.co)"/)?.[1];
  const apikey = cfg.match(/publishableKey:\s*"([^"]+)"/)?.[1];
  if (!host || !apikey) return reply(503, null);
  const res = await fetch(host + '/rest/v1/rpc/admin_reach_summary', {
    method: 'POST',
    redirect: 'error',
    headers: { apikey, Authorization: token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ days_back: days }),
  });
  if (!res.ok) return reply([401, 403].includes(res.status) ? 403 : 503, null);
  const accounts = await res.json();
  if (accounts?.authorized !== true) return reply(403, null);
  const db = env.REACH;
  const google = env.GSC_CLIENT_ID || '';
  if (!db) return reply(200, { accounts, google });
  const since = day(days - 1);
  const [summary, top, budget] = await db.batch([
    db
      .prepare(
        `SELECT min(day) firstDay, max(day) latest, count(distinct day) daysSeen,
      count(distinct case when kind='view' then visitor end) visitors,
      count(distinct case when kind='view' and india=1 then visitor end) india,
      count(distinct case when kind='view' and page like '/exams/net/%' then visitor end) net,
      count(distinct case when kind='view' and india=1 and page like '/exams/net/%' then visitor end) netIndia,
      sum(case when kind='view' then hits else 0 end) views,
      count(case when kind='start' then 1 end) starts, sum(finished) finishes,
      sum(case when kind='missing' then hits else 0 end) missing,
      sum(case when kind='empty' then hits else 0 end) empty,
      sum(case when kind='error' then hits else 0 end) errors,
      sum(case when kind='save' then hits else 0 end) saves,
      count(distinct case when kind='signup' and visitor in
        (select visitor from reach where day>=? and kind='view') then visitor end) signups
      FROM reach WHERE day>=?`,
      )
      .bind(since, since),
    db
      .prepare(
        `WITH totals AS (SELECT kind,page,sum(CASE WHEN kind='start' THEN 1 ELSE hits END) n,sum(finished) done
      FROM reach WHERE day>=? AND (kind IN ('start','search','missing','error','save') OR (kind='view' AND page LIKE '/notes/%' AND page!='/notes/'))
      GROUP BY kind,page), ranked AS (SELECT *,row_number() OVER(PARTITION BY kind ORDER BY n DESC,page) pos FROM totals)
      SELECT * FROM ranked WHERE pos<=8 ORDER BY kind,pos`,
      )
      .bind(since),
    db
      .prepare(
        'SELECT count(*) capped FROM reach_limit WHERE day>=? AND events>=6000',
      )
      .bind(since),
  ]);
  // A request can consume budget without leaving a saved event.
  const { firstDay, latest, daysSeen, ...stats } = summary.results[0];
  return reply(200, {
    accounts,
    google,
    stats,
    top: top.results,
    limits: { firstDay, latest, daysSeen, capped: budget.results[0].capped },
  });
}
export async function onRequest(ctx) {
  try {
    if (ctx.request.method === 'GET') return await report(ctx);
    if (ctx.request.method === 'POST' && ctx.env.REACH) return await write(ctx);
    return reply(503, null);
  } catch {
    return reply(503, null);
  }
}
