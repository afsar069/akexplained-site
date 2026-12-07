import assert from 'node:assert/strict';
import fs from 'node:fs';
const root=new URL('../../',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
assert.equal(read('assets/quote-wall-rules.mjs'),read('supabase/functions/_shared/quote-wall-rules.mjs'));
const api=read('supabase/functions/quote-wall/index.ts'),sql=read('docs/quote-wall/phase-2-backend.sql'),html=read('quote-wall/index.html');
for(const s of ['auth.getUser','qw_reserve_post','qw_feed','upsert:false','paper_admins','qw_publish_post','Cache-Control":"no-store'])assert.ok(api.includes(s),s);
for(const s of ['pg_advisory_xact_lock','grant execute','to service_role','from public,anon,authenticated','qw_blocks','limit 11'])assert.ok(sql.includes(s),s);
for(const s of ['qw-submit','qw-feed','qw-join','qw-admin','class="site-header"','quote-wall-client.mjs'])assert.ok(html.includes(s),s);
console.log('Phase 2 source contract checks passed; integration tests still required.');

assert.ok(read('eleventy.config.js').includes('/assets/auth.js'),'Shared chrome injects auth; generated HTML is checked after build.');
