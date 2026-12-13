// File 5 only. Never start a notebook action or historical copy from this tool.
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {prepare,readInputs} from './check.mjs';
import {afterSql as historySql,verifyFourth} from './apply-fourth.mjs';
import {requirePass,checkWeb} from './guards.mjs';

const base=historySql.replace("where version<'20261209123735'","where version<'20261209152418'");
const referenceChecks=`,
  (select count(*)=3 and bool_and(relrowsecurity) from pg_class where oid in
    ('public.topics'::regclass,'public.exams'::regclass,'public.paper_catalog'::regclass)) as reference_rls,
  (select count(*)=9 and bool_and(has_column_privilege(current_user,t,c,'select with grant option'))
    from (values ('public.topics','id'),('public.topics','parent_id'),('public.topics','kind'),
     ('public.topics','name'),('public.exams','id'),('public.exams','kind'),('public.exams','name'),
     ('public.paper_catalog','set_id'),('public.paper_catalog','exam_id')) v(t,c)) as reference_grantable,
  (select count(*) from public.topics) as topics_count,
  (select count(*) from public.exams) as exams_count,
  (select count(*) from public.paper_catalog) as papers_count`;
export const beforeSql=base+referenceChecks;
export const afterSql=base
  .replace('count(*)=42 and count(*) filter','count(*)=43 and count(*) filter')
  .replace('count(*)=14 from pg_class','count(*)=15 from pg_class')
  .replace('f689d87390e92246fd5667c2243c2ef3db3292918da90c4546c2cf7297b236df',
    'f722bec843433a55d82daefd7d2f7adaf0c06ef2d665d94f5638f7c1e34c3d4a')+referenceChecks+`,
  (select count(*)=1 from supabase_migrations.schema_migrations
    where version='20261209152418' and name='adaptive_notebook_candidate' and cardinality(statements)=42
      and encode(sha256(convert_to(array_to_json(statements)::text,'UTF8')),'hex')=
      'c4a7aa693e3c19a66986ba2309daf4ee2c68b71dde97e737f68b5110570c20a6') as fifth_version,
  (select count(*)=1 and bool_and(relrowsecurity
    and has_table_privilege('service_role',oid,'select') and has_table_privilege('service_role',oid,'insert')
    and has_table_privilege('service_role',oid,'update') and has_table_privilege('service_role',oid,'delete')
    and not has_table_privilege('service_role',oid,'truncate,references,trigger')
    and not has_table_privilege('anon',oid,'select,insert,update,delete,truncate,references,trigger')
    and not has_table_privilege('authenticated',oid,'select,insert,update,delete,truncate,references,trigger'))
   from pg_class where relnamespace='adaptive_private'::regnamespace and relkind='r'
     and relname='notebook_overrides') as notebook_acl,
  not exists(select from adaptive_private.notebook_overrides) as notebook_empty,
  (select bool_and(has_column_privilege('service_role',t,c,'select')) from (values
    ('public.topics','id'),('public.topics','parent_id'),('public.topics','kind'),('public.topics','name'),
    ('public.exams','id'),('public.exams','name'),('public.exams','kind'),
    ('public.paper_catalog','set_id'),('public.paper_catalog','exam_id')) v(t,c)) as reference_reads,
  (select count(*)=13 and bool_and(not prosecdef
    and has_function_privilege('service_role',oid,'execute')
    and not has_function_privilege('anon',oid,'execute')
    and not has_function_privilege('authenticated',oid,'execute'))
   from pg_proc where (pronamespace='public'::regnamespace and proname in
    ('adaptive_notebook','adaptive_notebook_set','adaptive_notebook_view','adaptive_notebook_filtered',
     'adaptive_notebook_retry','adaptive_notebook_sources','adaptive_notebook_legacy',
     'adaptive_notebook_reference','adaptive_notebook_preview'))
   or (pronamespace='adaptive_private'::regnamespace and proname in
    ('notebook_mistakes','notebook_taxonomy','notebook_learning','notebook_exam'))) as notebook_rpc`;

export function verifyFifth(row,before) {
  verifyFourth(row,before ?? row);
  for(const key of ['reference_rls','reference_grantable',...(before ?
    ['fifth_version','notebook_acl','notebook_empty','reference_reads','notebook_rpc']:[])]) {
    requirePass(row[key]===true,key.toUpperCase());
  }
  for(const key of ['topics_count','exams_count','papers_count']) {
    requirePass(Number.isSafeInteger(Number(row[key])) && Number(row[key])>=0,'REFERENCE_COUNTS');
    if(before) requirePass(Number(row[key])>=Number(before[key]),'REFERENCE_COUNT_DECREASE');
  }
}
async function main() {
  const config=await readInputs(5);
  console.log('Checking 42 entries, reference grants, website and the file 5 dry run.');
  const session=prepare(config,5);
  await checkWeb(fetch,'7883906bc7d77357117cf8dd2419329874b400da');
  const before=session.query(beforeSql,'PREREQUISITES');
  verifyFifth(before);
  session.snapshot('FINAL_PREFLIGHT');
  session.verifyFiles();
  console.log('Applying only 20261209152418. Do not close this window or run again.');
  try {
    session.run(['db','push','--yes'],'PUSH');
    verifyFifth(session.query(afterSql,'READBACK'),before);
    await checkWeb(fetch,'7883906bc7d77357117cf8dd2419329874b400da');
  } catch(e) {
    throw new Error('INSPECT_BEFORE_RETRY_'+(/^[A-Z_]+$/.test(e.message)?e.message:'UNKNOWN'));
  }
  console.log('AK_PHASE12_FILE_5_OK | history=43 | version=20261209152418 | stop=ADVISOR_REVIEW');
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  main().catch(e=>{
    console.error('AK_PHASE12_STOP | '+(/^[A-Z_]+$/.test(e.message)?e.message:'LOCAL_OR_NETWORK_CHECK'));
    process.exitCode=1;
  });
}
