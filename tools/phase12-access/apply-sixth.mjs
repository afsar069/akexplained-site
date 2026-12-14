// File 6 only. No revision, Daily Quiz or historical copy is started here.
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {prepare,readInputs} from './check.mjs';
import {afterSql as notebookSql,verifyFifth} from './apply-fifth.mjs';
import {requirePass,checkWeb} from './guards.mjs';

const base=notebookSql.replace("where version<'20261209152418'","where version<'20261209170827'");
export const beforeSql=base+`,
  (select count(*)=1 from pg_constraint where conrelid='adaptive_private.question_versions'::regclass
    and contype='c' and pg_get_constraintdef(oid) like '%jsonb_array_length%')
  and (select pg_has_role(current_user,relowner,'USAGE') from pg_class
    where oid='adaptive_private.question_versions'::regclass)
  and has_schema_privilege(current_user,'adaptive_private','create')
  and has_schema_privilege(current_user,'public','create')
  and has_table_privilege(current_user,'public.adaptive_attempts','trigger,references') as revision_ready`;
export const afterSql=base
  .replace('count(*)=43 and count(*) filter','count(*)=44 and count(*) filter')
  .replace('count(*)=15 from pg_class','count(*)=18 from pg_class')
  .replace('f722bec843433a55d82daefd7d2f7adaf0c06ef2d665d94f5638f7c1e34c3d4a',
    'dbebc5a92f3c65f96a8d0d4e15e62c0f0fa1c5e9f76a7f78f910fe24825b4e5e')+`,
  (select count(*)=1 from supabase_migrations.schema_migrations
    where version='20261209170827' and name='adaptive_revision_candidate' and cardinality(statements)=57
      and encode(sha256(convert_to(array_to_json(statements)::text,'UTF8')),'hex')=
      'f4813f8ec1f319a80f9fe40415ca3d6dc0e76cfe2e75fc89f3bbebdd223d1237') as sixth_version,
  (select count(*)=3 and bool_and(relrowsecurity
    and has_table_privilege('service_role',oid,'select') and has_table_privilege('service_role',oid,'insert')
    and not has_table_privilege('service_role',oid,'update,delete,truncate,references,trigger')
    and not has_table_privilege('anon',oid,'select,insert,update,delete,truncate,references,trigger')
    and not has_table_privilege('authenticated',oid,'select,insert,update,delete,truncate,references,trigger'))
   from pg_class where relnamespace='adaptive_private'::regnamespace and relkind='r' and relname in
     ('attempt_revision_links','priority_revision_requests','instant_requests')) as revision_acl,
  not exists(select from adaptive_private.attempt_revision_links)
    and not exists(select from adaptive_private.priority_revision_requests)
    and not exists(select from adaptive_private.instant_requests) as revision_empty,
  (select count(*)=2 and bool_and(tgenabled='O' and
     ((tgname='adaptive_revision_group_guard' and tgfoid='adaptive_private.guard_revision_group()'::regprocedure and tgtype=7)
      or (tgname='adaptive_instant_slots_guard' and tgfoid='adaptive_private.guard_instant_slots()'::regprocedure and tgtype=19)))
   from pg_trigger where not tgisinternal and tgrelid='public.adaptive_attempts'::regclass
     and tgname in ('adaptive_revision_group_guard','adaptive_instant_slots_guard')) as revision_guards,
  (select count(*)=1 and bool_and(convalidated and conname='question_versions_options_shape'
    and md5(pg_get_constraintdef(oid))='3a6819be8e327cf2cbb65ab82d7945e7')
   from pg_constraint where conrelid='adaptive_private.question_versions'::regclass and contype='c'
     and pg_get_constraintdef(oid) like '%jsonb_array_length%') as options_constraint,
  (select count(*)=13 and bool_and(not prosecdef
    and has_function_privilege('service_role',oid,'execute')
    and not has_function_privilege('anon',oid,'execute')
    and not has_function_privilege('authenticated',oid,'execute'))
   from pg_proc where (pronamespace='public'::regnamespace and proname in
    ('adaptive_attempt_revision_options','adaptive_attempt_revision','adaptive_revision_improvement',
     'adaptive_learning_totals','adaptive_priority_sources','adaptive_priority_start','adaptive_instant_start',
     'adaptive_instant_answer','adaptive_instant_resume','adaptive_instant_finish'))
   or (pronamespace='adaptive_private'::regnamespace and proname in
    ('guard_revision_group','priority_candidates','guard_instant_slots'))) as revision_rpc`;

export function verifySixth(row,before) {
  verifyFifth(row,before ?? row);
  for(const key of before ? ['sixth_version','revision_acl','revision_empty','revision_guards','options_constraint','revision_rpc']
    : ['revision_ready']) requirePass(row[key]===true,key.toUpperCase());
}
async function main() {
  const config=await readInputs(6);
  console.log('Checking 43 entries, constraint prerequisites, website and the file 6 dry run.');
  const session=prepare(config,6);
  await checkWeb(fetch,'bd0106e697906e358831b4406edf5f39a6902869');
  const before=session.query(beforeSql,'PREREQUISITES');
  verifySixth(before);
  session.snapshot('FINAL_PREFLIGHT');
  session.verifyFiles();
  console.log('Applying only 20261209170827. Do not close this window or run again.');
  try {
    session.run(['db','push','--yes'],'PUSH');
    verifySixth(session.query(afterSql,'READBACK'),before);
    await checkWeb(fetch,'bd0106e697906e358831b4406edf5f39a6902869');
  } catch(e) {
    throw new Error('INSPECT_BEFORE_RETRY_'+(/^[A-Z_]+$/.test(e.message)?e.message:'UNKNOWN'));
  }
  console.log('AK_PHASE12_FILE_6_OK | history=44 | version=20261209170827 | stop=ADVISOR_REVIEW');
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  main().catch(e=>{
    console.error('AK_PHASE12_STOP | '+(/^[A-Z_]+$/.test(e.message)?e.message:'LOCAL_OR_NETWORK_CHECK'));
    process.exitCode=1;
  });
}
