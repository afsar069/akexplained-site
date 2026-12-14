// File 3 only. Never retry automatically after a push.
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {prepare,readInputs} from './check.mjs';
import {afterSql as publishingSql} from './apply-second.mjs';
import {requirePass,checkWeb,verifyAfter} from './guards.mjs';

const base = publishingSql.replace("where version<'20261209083418'","where version<'20261209110527'");
export const beforeSql = base + `,
  has_schema_privilege(current_user,'adaptive_private','create')
  and has_column_privilege(current_user,'auth.users','id','references')
  and has_table_privilege(current_user,'auth.users','select')
  and has_table_privilege(current_user,'public.attempts','select')
  and has_table_privilege(current_user,'public.quiz_runs','select')
  and has_table_privilege(current_user,'public.latest_cbt_results','select')
  and (select count(*)=23 from information_schema.columns where table_schema='public'
    and ((table_name='attempts' and column_name in
      ('id','user_id','question_id','topic_id','period_id','is_correct','source','answered_at'))
    or (table_name='quiz_runs' and column_name in
      ('id','user_id','source','bank_id','level','total_questions','answered','correct','completed_at'))
    or (table_name='latest_cbt_results' and column_name in
      ('user_id','ended_at','set_id','test_url','review_url','state')))) as maintenance_ready`;
export const afterSql = base
  .replace('count(*)=40 and count(*) filter','count(*)=41 and count(*) filter')
  .replace('count(*)=9 from pg_class','count(*)=13 from pg_class')
  .replace('7a6caf607ea1ba09f9006fff51ae11c682de71d779e6d5c53af26d66faa07a11',
           'a5347d4268516ccdfb48f9a13395e37314bb51d36f5b6804dcefe77358c9e9aa') + `,
  (select count(*)=1 from supabase_migrations.schema_migrations
   where version='20261209110527' and name='adaptive_legacy_candidate'
    and cardinality(statements)=27
    and encode(sha256(convert_to(array_to_json(statements)::text,'UTF8')),'hex')=
      'b8c74e0a9574a2b94c2b814882776cc2fe7f555f9ea07ec15f46e084f68e7b49') as third_version,
  (select count(*)=3 and bool_and(relrowsecurity and has_table_privilege('service_role',oid,'select')
    and not has_table_privilege('service_role',oid,'insert,update,delete,truncate,references,trigger')
    and not has_table_privilege('anon',oid,'select,insert,update,delete,truncate,references,trigger')
    and not has_table_privilege('authenticated',oid,'select,insert,update,delete,truncate,references,trigger'))
   from pg_class where relnamespace='adaptive_private'::regnamespace and relkind='r' and relname in
    ('legacy_answer_evidence','legacy_run_evidence','legacy_result_evidence')) as evidence_acl,
  not exists(select from adaptive_private.legacy_answer_evidence)
   and not exists(select from adaptive_private.legacy_run_evidence)
   and not exists(select from adaptive_private.legacy_result_evidence) as evidence_empty,
  (select count(*)=1 and bool_and('security_invoker=true'=any(reloptions)
    and has_table_privilege('service_role',oid,'select')
    and not has_table_privilege('service_role',oid,'insert,update,delete')
    and not has_table_privilege('anon',oid,'select,insert,update,delete')
    and not has_table_privilege('authenticated',oid,'select,insert,update,delete'))
   from pg_class where relnamespace='adaptive_private'::regnamespace and relkind='v'
     and relname='legacy_question_matches') as view_acl,
  (select count(*)=3 and bool_and(not prosecdef
    and not has_function_privilege('anon',oid,'execute')
    and not has_function_privilege('authenticated',oid,'execute')
    and not has_function_privilege('service_role',oid,'execute'))
   from pg_proc where pronamespace='adaptive_private'::regnamespace and proname in
    ('backfill_legacy','legacy_reconcile','legacy_batch')) as maintenance_acl,
  (select count(*)=3 and bool_and(not prosecdef
    and has_function_privilege('service_role',oid,'execute')
    and not has_function_privilege('anon',oid,'execute')
    and not has_function_privilege('authenticated',oid,'execute'))
   from pg_proc where (pronamespace='adaptive_private'::regnamespace and proname='legacy_current_access')
     or (pronamespace='public'::regnamespace and proname in ('adaptive_legacy_manifest','adaptive_legacy_matches')))
     as legacy_rpc`;

const baseKeys=['definitions','tables_ok','column_scope','ready','version_ok',
  'publishing_access','publishing_empty','publishing_rpc'];
export function verifyThird(row,before) {
  verifyAfter(before ?? row,row);
  const keys=before ? [...baseKeys,'third_version','evidence_acl','evidence_empty','view_acl',
    'maintenance_acl','legacy_rpc'] : [...baseKeys,'maintenance_ready'];
  for (const key of keys) requirePass(row[key]===true,key.toUpperCase());
}
async function main() {
  const config=await readInputs(3);
  console.log('Checking 40 entries, permissions, website and the file 3 dry run.');
  const session=prepare(config,3);
  await checkWeb();
  const before=session.query(beforeSql,'PREREQUISITES');
  verifyThird(before);
  session.snapshot('FINAL_PREFLIGHT');
  session.verifyFiles();
  console.log('Applying only 20261209110527. Do not close this window or run again.');
  try {
    session.run(['db','push','--yes'],'PUSH');
    verifyThird(session.query(afterSql,'READBACK'),before);
    await checkWeb();
  } catch(e) {
    throw new Error('INSPECT_BEFORE_RETRY_'+(/^[A-Z_]+$/.test(e.message)?e.message:'UNKNOWN'));
  }
  console.log('AK_PHASE12_FILE_3_OK | history=41 | version=20261209110527 | stop=ADVISOR_REVIEW');
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  main().catch(e=>{
    console.error('AK_PHASE12_STOP | '+(/^[A-Z_]+$/.test(e.message)?e.message:'LOCAL_OR_NETWORK_CHECK'));
    process.exitCode=1;
  });
}
