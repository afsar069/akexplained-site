// Final schema file only. Writes stay paused. No backfill, freeze or activation.
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {prepare,readInputs} from './check.mjs';
import {afterSql as rankingSql,verifyNinth} from './apply-ninth.mjs';
import {requirePass,checkWeb} from './guards.mjs';
import {paritySql,verifyParity} from './parity.mjs';

const base=rankingSql.replace("where version<'20261210082151'","where version<'20261212150142'");
export const beforeSql=base+`,
  (select pg_has_role(current_user,proowner,'USAGE') from pg_proc
    where oid='public.leaderboard()'::regprocedure)
    and has_schema_privilege(current_user,'public','create')
    and has_schema_privilege(current_user,'adaptive_private','create') as handoff_ready`;
export const afterSql=base
  .replace('count(*)=47 and count(*) filter','count(*)=48 and count(*) filter')
  .replace('count(*)=20 from pg_class','count(*)=23 from pg_class')
  .replace('fb343db61008485630c3df240a11d95b8b5aab65a060ca4c706ef3e1a700445f',
    '3a3261e2f1eb0cc9e73e9913979a4144098c44b540170db58f565d8f86dfa8bd')
  .replace('ef2c8086f251144cda8f1ab4fc7bc76f','8c095baa82af73e12d3f3e7349286668')+`,
  (select count(*)=1 from supabase_migrations.schema_migrations
    where version='20261212150142' and name='adaptive_handoff_candidate' and cardinality(statements)=27
      and encode(sha256(convert_to(array_to_json(statements)::text,'UTF8')),'hex')=
      '36affd533d2254a067e7c651bcbcfefff0066ce664054061d189637bc33837a8') as tenth_version,
  (select count(*)=1 and bool_and(singleton and not writes_enabled and activated_at is null)
    from adaptive_private.release_control) as writes_paused,
  (select count(*)=1 and bool_and(relrowsecurity and has_table_privilege('service_role',oid,'select')
    and not has_table_privilege('service_role',oid,'insert,update,delete,truncate,references,trigger')
    and not has_table_privilege('anon',oid,'select,insert,update,delete,truncate,references,trigger')
    and not has_table_privilege('authenticated',oid,'select,insert,update,delete,truncate,references,trigger'))
   from pg_class where oid='adaptive_private.release_control'::regclass and relkind='r') as control_acl,
  (select count(*)=2 and bool_and('security_invoker=true'=any(reloptions)
    and not has_table_privilege('service_role',oid,'select,insert,update,delete')
    and not has_table_privilege('anon',oid,'select,insert,update,delete')
    and not has_table_privilege('authenticated',oid,'select,insert,update,delete'))
   from pg_class where relnamespace='adaptive_private'::regnamespace and relkind='v'
    and relname in ('continuity_legacy_events','continuity_certified_events')) as continuity_views,
  (select count(*)=2 and bool_and(not has_function_privilege('service_role',oid,'execute')
    and not has_function_privilege('anon',oid,'execute')
    and not has_function_privilege('authenticated',oid,'execute'))
   from pg_proc where pronamespace='adaptive_private'::regnamespace
    and proname in ('set_release_writes','guard_release_attempt_write')) as write_controls,
  (select count(*)=1 from pg_trigger where not tgisinternal and tgenabled='O'
    and tgrelid='public.adaptive_attempts'::regclass and tgname='adaptive_release_attempt_write'
    and tgfoid='adaptive_private.guard_release_attempt_write()'::regprocedure and tgtype=23) as write_guard,
  has_function_privilege('service_role','public.adaptive_release_session_active(uuid,uuid)','execute')
    and not has_function_privilege('anon','public.adaptive_release_session_active(uuid,uuid)','execute')
    and not has_function_privilege('authenticated','public.adaptive_release_session_active(uuid,uuid)','execute')
    and has_function_privilege('service_role','adaptive_private.continuity_projection(uuid)','execute')
    and not has_function_privilege('anon','adaptive_private.continuity_projection(uuid)','execute')
    and not has_function_privilege('authenticated','adaptive_private.continuity_projection(uuid)','execute')
    and not has_function_privilege('service_role','public.leaderboard()','execute') as handoff_acl`;

export function verifyTenth(row,before) {
  verifyNinth(row,before ?? row);
  for(const key of before ? ['tenth_version','writes_paused','control_acl','continuity_views','write_controls','write_guard','handoff_acl']
    : ['handoff_ready']) requirePass(row[key]===true,key.toUpperCase());
}
async function main() {
  const config=await readInputs(10);
  console.log('Checking 47 entries, paused handoff prerequisites and file 10 dry run.');
  const session=prepare(config,10);
  await checkWeb(fetch,'9b75ff493e256ecaa9dec9236f35e7a8b2ddaee3');
  const before=session.query(beforeSql,'PREREQUISITES');
  verifyTenth(before);
  verifyParity(session.query(paritySql(false),'PREFLIGHT_PARITY'));
  session.snapshot('FINAL_PREFLIGHT');
  session.verifyFiles();
  console.log('Applying only 20261212150142. Keep this window open. Writes remain paused.');
  try {
    session.run(['db','push','--yes'],'PUSH');
    verifyTenth(session.query(afterSql,'READBACK'),before);
    verifyParity(session.query(paritySql(true),'READBACK_PARITY'));
    await checkWeb(fetch,'9b75ff493e256ecaa9dec9236f35e7a8b2ddaee3');
  } catch(e) {
    throw new Error('INSPECT_BEFORE_RETRY_'+(/^[A-Z_]+$/.test(e.message)?e.message:'UNKNOWN'));
  }
  console.log('AK_PHASE12_FILE_10_OK | history=48 | version=20261212150142 | writes=PAUSED | parity=OK | stop=ADVISOR_REVIEW');
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  main().catch(e=>{
    console.error('AK_PHASE12_STOP | '+(/^[A-Z_]+$/.test(e.message)?e.message:'LOCAL_OR_NETWORK_CHECK'));
    process.exitCode=1;
  });
}
