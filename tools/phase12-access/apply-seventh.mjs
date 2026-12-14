// File 7 only. Analytics stays behind the disabled release gate.
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {prepare,readInputs} from './check.mjs';
import {afterSql as revisionSql,verifySixth} from './apply-sixth.mjs';
import {requirePass,checkWeb} from './guards.mjs';

const base=revisionSql.replace("where version<'20261209170827'","where version<'20261210031819'");
const references=`,
  has_column_privilege(current_user,'public.paper_admins','user_id','select with grant option')
    and has_column_privilege(current_user,'public.topics','name','select with grant option')
    and has_schema_privilege(current_user,'public','create') as analytics_ready,
  (select relrowsecurity from pg_class where oid='public.paper_admins'::regclass) as admins_rls,
  (select count(*) from public.paper_admins) as admin_members`;
export const beforeSql=base+references;
export const afterSql=base
  .replace('count(*)=44 and count(*) filter','count(*)=45 and count(*) filter')
  .replace('dbebc5a92f3c65f96a8d0d4e15e62c0f0fa1c5e9f76a7f78f910fe24825b4e5e',
    '0659383c60ad9ebfe84d27dded53d603de0f4366ac58f856a0f83e208775b115')+references+`,
  (select count(*)=1 from supabase_migrations.schema_migrations
    where version='20261210031819' and name='adaptive_analytics_candidate' and cardinality(statements)=17
      and encode(sha256(convert_to(array_to_json(statements)::text,'UTF8')),'hex')=
      'd9918337293d2beadc886713865a0042de1641c4c4d4b4aa7aae7fc1bbd4774a') as seventh_version,
  has_column_privilege('service_role','public.paper_admins','user_id','select')
    and has_column_privilege('service_role','public.topics','name','select') as analytics_reads,
  (select count(*)=3 and bool_and(not prosecdef and provolatile='s'
    and has_function_privilege('service_role',oid,'execute')
    and not has_function_privilege('anon',oid,'execute')
    and not has_function_privilege('authenticated',oid,'execute'))
   from pg_proc where pronamespace='public'::regnamespace and proname in
    ('adaptive_student_overview','adaptive_student_detail','adaptive_admin_overview')) as analytics_rpc`;

export function verifySeventh(row,before) {
  verifySixth(row,before ?? row);
  for(const key of ['analytics_ready','admins_rls',...(before ?
    ['seventh_version','analytics_reads','analytics_rpc']:[])]) requirePass(row[key]===true,key.toUpperCase());
  requirePass(Number.isSafeInteger(Number(row.admin_members)) && Number(row.admin_members)>=0,'ADMIN_COUNT');
  if(before) requirePass(Number(row.admin_members)>=Number(before.admin_members),'ADMIN_COUNT_DECREASE');
}
async function main() {
  const config=await readInputs(7);
  console.log('Checking 44 entries, analytics prerequisites, website and the file 7 dry run.');
  const session=prepare(config,7);
  await checkWeb(fetch,'bd0106e697906e358831b4406edf5f39a6902869');
  const before=session.query(beforeSql,'PREREQUISITES');
  verifySeventh(before);
  session.snapshot('FINAL_PREFLIGHT');
  session.verifyFiles();
  console.log('Applying only 20261210031819. Do not close this window or run again.');
  try {
    session.run(['db','push','--yes'],'PUSH');
    verifySeventh(session.query(afterSql,'READBACK'),before);
    await checkWeb(fetch,'bd0106e697906e358831b4406edf5f39a6902869');
  } catch(e) {
    throw new Error('INSPECT_BEFORE_RETRY_'+(/^[A-Z_]+$/.test(e.message)?e.message:'UNKNOWN'));
  }
  console.log('AK_PHASE12_FILE_7_OK | history=45 | version=20261210031819 | stop=ADVISOR_REVIEW');
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  main().catch(e=>{
    console.error('AK_PHASE12_STOP | '+(/^[A-Z_]+$/.test(e.message)?e.message:'LOCAL_OR_NETWORK_CHECK'));
    process.exitCode=1;
  });
}
