// A withdrawal hides the page immediately, even while Pages is rebuilding.
export async function onRequest({ params, env, next }) {
  const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' };
  const id = params.id;
  if (
    !env.PUBLISHER ||
    env.PUBLISHER_ENABLED !== 'true' ||
    !/^[a-f0-9-]{36}$/.test(id) ||
    !(await env.PUBLISHER.prepare("select id from works where id=? and state='published'").bind(id).first())
  )
    return new Response('This work is unavailable.', { status: 404, headers });
  const res = await next();
  const out = new Response(res.body, res);
  out.headers.set('Cache-Control', 'private, no-store');
  return out;
}
