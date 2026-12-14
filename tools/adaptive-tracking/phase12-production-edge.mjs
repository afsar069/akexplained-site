// Server-only launch candidate, disabled by default. Never import in the website build.
import {createBoundAdaptiveRuntime, legacyKeyMatches} from './phase11-preview-runtime.mjs';

export const productionRef = 'almlqoxcyzwieuwrgwry';
const origin = 'https://akexplained.com';
const paths = new Set(['/adaptive-tracking', '/functions/v1/adaptive-tracking']);
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const error = (status, message) => new Response(JSON.stringify({error: message}), {status, headers: {
  'content-type': 'application/json', 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff'
}});

function providerKey(raw, prefix) {
  try {
    const key = JSON.parse(raw).default;
    return typeof key === 'string' && key.startsWith(prefix) && /^[A-Za-z0-9_-]+$/.test(key) ? key : null;
  } catch { return null; }
}

export function createProductionEdge(env, catalogue, fetcher = fetch) {
  if (env.ADAPTIVE_RELEASE_ENABLED !== 'true') return async () => error(503, 'adaptive tracking disabled');
  const deployment = env.DENO_DEPLOYMENT_ID;
  const users = typeof env.ADAPTIVE_RELEASE_USERS === 'string' ? env.ADAPTIVE_RELEASE_USERS.split(',') : [];
  // Missing student admission retains the original, separately verified pilot.
  const studentMode = env.ADAPTIVE_RELEASE_STUDENTS ?? 'off';
  const flags = [env.ADAPTIVE_RELEASE_RECEIPTS, env.ADAPTIVE_RELEASE_ADMIN];
  if (env.SUPABASE_URL !== `https://${productionRef}.supabase.co` || typeof deployment !== 'string' ||
      !['off','read','save','learn'].includes(studentMode) ||
      !deployment.startsWith(`${productionRef}_`) || users.length < 1 || users.length > 20 ||
      !users.every(user => uuid.test(user)) || new Set(users).size !== users.length ||
      flags.some(flag => flag !== undefined && flag !== 'true' && flag !== 'false') ||
      !(catalogue instanceof Map) || catalogue.size === 0 || catalogue.has('p11-hosted-smoke|all')) {
    return async () => error(503, 'invalid release configuration');
  }
  const publishable = providerKey(env.SUPABASE_PUBLISHABLE_KEYS, 'sb_publishable_');
  const secret = providerKey(env.SUPABASE_SECRET_KEYS, 'sb_secret_');
  const modern = !!(publishable && secret);
  const anonKey = modern ? publishable : env.SUPABASE_ANON_KEY;
  const serviceKey = modern ? secret : env.SUPABASE_SERVICE_ROLE_KEY;
  if (!modern && !(legacyKeyMatches(anonKey, productionRef, 'anon') && legacyKeyMatches(serviceKey, productionRef, 'service_role'))) {
    return async () => error(503, 'invalid release configuration');
  }
  const handler = createBoundAdaptiveRuntime({ref: productionRef, origin, anonKey, serviceKey, modern, users,
    catalogue, fetcher, studentMode, rankingEnabled: true, requireReleaseSchema: true, useReceipts: env.ADAPTIVE_RELEASE_RECEIPTS === 'true',
    adminEnabled: env.ADAPTIVE_RELEASE_ADMIN === 'true'});
  return async request => {
    const url = new URL(request.url);
    if (!paths.has(url.pathname) || url.search || request.headers.get('origin') !== origin) return error(403, 'not allowed');
    const mapped = new Request(`${origin}/api/adaptive-preview`, {
      method: request.method, headers: request.headers,
      ...(['GET','HEAD','OPTIONS'].includes(request.method) ? {} : {body: request.body, duplex: 'half'})
    });
    return handler(mapped);
  };
}
