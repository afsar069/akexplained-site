import {createProductionEdge, productionRef} from './phase12-production-edge.mjs';
import {decodePackedCatalogue} from './phase11-packed-catalogue.mjs';
import {packed} from './packed-public-catalogue.mjs';

const names = ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_PUBLISHABLE_KEYS',
  'SUPABASE_SECRET_KEYS', 'DENO_DEPLOYMENT_ID', 'ADAPTIVE_RELEASE_ENABLED', 'ADAPTIVE_RELEASE_USERS',
  'ADAPTIVE_RELEASE_RECEIPTS', 'ADAPTIVE_RELEASE_ADMIN', 'ADAPTIVE_RELEASE_STUDENTS'];
const env = Object.fromEntries(names.map(name => [name, Deno.env.get(name)]));
let handler = createProductionEdge({...env, ADAPTIVE_RELEASE_ENABLED: 'false'}, null);
if (env.ADAPTIVE_RELEASE_ENABLED === 'true' && env.SUPABASE_URL === `https://${productionRef}.supabase.co`) {
  try { handler = createProductionEdge(env, await decodePackedCatalogue(packed)); }
  catch { console.error('Adaptive release catalogue could not be verified'); }
}
Deno.serve(handler);
