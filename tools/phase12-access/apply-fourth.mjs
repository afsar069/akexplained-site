// File 4 only. Keep each production push separate and stop for review.
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {prepare,readInputs} from './check.mjs';
import {afterSql as legacySql,verifyThird} from './apply-third.mjs';
import {requirePass,checkWeb} from './guards.mjs';

const base=legacySql.replace("where version<'20261209110527'","where version<'20261209123735'");
export const beforeSql=base+`,
  has_schema_privilege(current_user,'adaptive_private','create')
    and has_schema_privilege(current_user,'public','create')
    and has_table_privilege(current_user,'adaptive_private.bank_versions','references') as history_ready`;
export const afterSql=base
  .replace('count(*)=41 and count(*) filter','count(*)=42 and count(*) filter')
  .replace('count(*)=13 from pg_class','count(*)=14 from pg_class')
  .replace('a5347d4268516ccdfb48f9a13395e37314bb51d36f5b6804dcefe77358c9e9aa',
    'f689d87390e92246fd5667c2243c2ef3db3292918da90c4546c2cf7297b236df')+`,
  (select count(*)=1 from supabase_migrations.schema_migrations
    where version='20261209123735' and name='adaptive_history_candidate' and cardinality(statements)=47
      and encode(sha256(convert_to(array_to_json(statements)::text,'UTF8')),'hex')=
      '4a12c879b679ba3ccc716301b241761ebc3807f5204a9e0e6cca3abbcd361c8d') as fourth_version,
  (select count(*)=1 and bool_and(relrowsecurity
    and has_table_privilege('service_role',oid,'select') and has_table_privilege('service_role',oid,'insert')
    and not has_table_privilege('service_role',oid,'update,delete,truncate,references,trigger')
    and not has_table_privilege('anon',oid,'select,insert,update,delete,truncate,references,trigger')
    and not has_table_privilege('authenticated',oid,'select,insert,update,delete,truncate,references,trigger'))
   from pg_class where relnamespace='adaptive_private'::regnamespace and relkind='r'
     and relname='selected_manifests') as selected_acl,
  not exists(select from adaptive_private.selected_manifests) as selected_empty,
  (select count(*)=1 from pg_trigger where not tgisinternal and tgenabled='O'
    and tgrelid='adaptive_private.selected_manifests'::regclass and tgname='immutable_selected_manifests'
    and tgfoid='adaptive_private.immutable_version()'::regprocedure and tgtype=27) as selected_guard,
  (select count(*)=12 and bool_and(not prosecdef
    and has_function_privilege('service_role',oid,'execute')
    and not has_function_privilege('anon',oid,'execute')
    and not has_function_privilege('authenticated',oid,'execute'))
   from pg_proc where (pronamespace='public'::regnamespace and proname in
    ('adaptive_history','adaptive_attempt_locator','adaptive_resume','adaptive_start_selected',
     'adaptive_checked_action','adaptive_start_selection','adaptive_source_metadata','adaptive_legacy_history'))
   or (pronamespace='adaptive_private'::regnamespace and proname in
    ('selected_access','attempt_current_access','with_question_passage','passages_complete'))) as history_rpc`;

export function verifyFourth(row,before) {
  // Include every previously verified migration check in preflight and readback.
  verifyThird(row,before ?? row);
  for(const key of before ? ['fourth_version','selected_acl','selected_empty','selected_guard','history_rpc']
    : ['history_ready']) requirePass(row[key]===true,key.toUpperCase());
}
async function main() {
  const config=await readInputs(4);
  console.log('Checking 41 entries, permissions, website and the file 4 dry run.');
  const session=prepare(config,4);
  await checkWeb();
  const before=session.query(beforeSql,'PREREQUISITES');
  verifyFourth(before);
  session.snapshot('FINAL_PREFLIGHT');
  session.verifyFiles();
  console.log('Applying only 20261209123735. Do not close this window or run again.');
  try {
    session.run(['db','push','--yes'],'PUSH');
    verifyFourth(session.query(afterSql,'READBACK'),before);
    await checkWeb();
  } catch(e) {
    throw new Error('INSPECT_BEFORE_RETRY_'+(/^[A-Z_]+$/.test(e.message)?e.message:'UNKNOWN'));
  }
  console.log('AK_PHASE12_FILE_4_OK | history=42 | version=20261209123735 | stop=ADVISOR_REVIEW');
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  main().catch(e=>{
    console.error('AK_PHASE12_STOP | '+(/^[A-Z_]+$/.test(e.message)?e.message:'LOCAL_OR_NETWORK_CHECK'));
    process.exitCode=1;
  });
}
