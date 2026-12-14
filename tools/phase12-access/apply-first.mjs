// Separate owner-operated launcher. Never loop or retry a production push.
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { prepare, readInputs } from './check.mjs';

import {legacySnapshot,firstChecks,requirePass,checkWeb,verifyLegacy,verifyAfter} from './guards.mjs';

const legacy = legacySnapshot(1);
const afterSql = legacy + firstChecks(39);

const beforeSql = legacy + `,
       not exists(select from pg_proc where pronamespace='public'::regnamespace and proname like 'adaptive%')
       and not exists(select from pg_class where relnamespace='public'::regnamespace and relname like 'adaptive%')
       and has_column_privilege(current_user,'auth.users','id','select with grant option')
       and has_column_privilege(current_user,'auth.users','id','references')
       and has_table_privilege(current_user,'public.mcq_papers','select with grant option')
       and has_table_privilege(current_user,'public.site_access','select with grant option')
       and has_table_privilege(current_user,'public.passes','select with grant option')
       and has_function_privilege(current_user,'auth.uid()','execute')
       and has_schema_privilege('service_role','auth','usage')
       and (select rolbypassrls from pg_roles where rolname='service_role') as ready`;

async function main() {
  const config = await readInputs(1);
  requirePass(new URL(config.url).hostname==='aws-0-ap-southeast-1.pooler.supabase.com','POOLER_HOST');
  console.log('Checking history, dry run, live site and disabled endpoint. Please wait.');
  const session = prepare(config);
  await checkWeb();
  const before = session.query(beforeSql,'PREREQUISITES');
  verifyLegacy(before);
  requirePass(before.ready===true,'SCHEMA_OR_PERMISSIONS');
  session.snapshot('FINAL_PREFLIGHT');
  session.verifyFiles();
  console.log('Applying only 20261209083417. Do not close this window or run again.');
  try {
    session.run(['db','push','--yes'],'PUSH');
    const after = session.query(afterSql,'READBACK');
    verifyAfter(before,after);
    await checkWeb();
  } catch (e) {
    const reason = /^[A-Z_]+$/.test(e.message) ? e.message : 'UNKNOWN';
    throw new Error('INSPECT_BEFORE_RETRY_'+reason);
  }
  console.log('AK_PHASE12_FILE_1_OK | history=39 | version=20261209083417 | stop=ADVISOR_REVIEW');
}
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  main().catch(e=>{
    const stage=/^[A-Z_]+$/.test(e.message) ? e.message : 'LOCAL_OR_NETWORK_CHECK';
    console.error('AK_PHASE12_STOP | '+stage);
    process.exitCode=1;
  });
}
