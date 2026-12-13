// File 9 only. Do not invoke freeze or preview, or change the live leaderboard.
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {prepare,readInputs} from './check.mjs';
import {afterSql as receiptSql,verifyEighth} from './apply-eighth.mjs';
import {requirePass,checkWeb} from './guards.mjs';

const base=receiptSql.replace("where version<'20261210050423'","where version<'20261210082151'");
export const beforeSql=base+`,
  (select bool_and(has_column_privilege(current_user,'auth.users',c,'select with grant option'))
   from (values ('created_at'),('last_sign_in_at'),('deleted_at')) v(c))
  and has_table_privilege(current_user,'auth.users','select')
  and has_table_privilege(current_user,'public.profiles','select')
  and (select pg_has_role(current_user,relowner,'USAGE') from pg_class
    where oid='adaptive_private.legacy_answer_evidence'::regclass)
  and has_schema_privilege(current_user,'adaptive_private','create')
  and has_schema_privilege(current_user,'public','create') as ranking_ready`;
export const afterSql=base
  .replace('count(*)=46 and count(*) filter','count(*)=47 and count(*) filter')
  .replace('count(*)=18 from pg_class','count(*)=20 from pg_class')
  .replace("when 'auth.users'::regclass then attname='id'",
    "when 'auth.users'::regclass then attname in ('id','created_at','last_sign_in_at','deleted_at')")
  .replace('0fe2820ad0aa6c9f76a0d6e0463e524bc0270e3a61d335bab9da2b9d0e6b9e3f',
    'fb343db61008485630c3df240a11d95b8b5aab65a060ca4c706ef3e1a700445f')+`,
  (select count(*)=1 from supabase_migrations.schema_migrations
    where version='20261210082151' and name='adaptive_ranking_candidate' and cardinality(statements)=16
      and encode(sha256(convert_to(array_to_json(statements)::text,'UTF8')),'hex')=
      'ae6b1bed95760b566225fbae51c18ee277d998776473deebbb3e0832531c4dbb') as ninth_version,
  (select count(*)=1 and bool_and(relrowsecurity and has_table_privilege('service_role',oid,'select')
    and not has_table_privilege('service_role',oid,'insert,update,delete,truncate,references,trigger')
    and not has_table_privilege('anon',oid,'select,insert,update,delete,truncate,references,trigger')
    and not has_table_privilege('authenticated',oid,'select,insert,update,delete,truncate,references,trigger'))
   from pg_class where oid='adaptive_private.ranking_cutover'::regclass and relkind='r') as ranking_acl,
  not exists(select from adaptive_private.ranking_cutover)
    and not exists(select from adaptive_private.legacy_answer_evidence where ranking_baseline) as unfrozen,
  (select count(*)=1 and bool_and(a.atttypid='boolean'::regtype and a.attnotnull
      and pg_get_expr(d.adbin,d.adrelid)='false')
    from pg_attribute a join pg_attrdef d on d.adrelid=a.attrelid and d.adnum=a.attnum
    where a.attrelid='adaptive_private.legacy_answer_evidence'::regclass
      and a.attname='ranking_baseline' and not a.attisdropped) as baseline_column,
  (select count(*)=1 and bool_and('security_barrier=true'=any(reloptions)
    and 'security_invoker=false'=any(reloptions) and pg_get_userbyid(relowner)='postgres'
    and md5(pg_get_viewdef(oid,true))='5436ff3d4545403cb12286138e9e1e03'
    and has_table_privilege('service_role',oid,'select')
    and not has_table_privilege('service_role',oid,'insert,update,delete')
    and not has_table_privilege('anon',oid,'select,insert,update,delete')
    and not has_table_privilege('authenticated',oid,'select,insert,update,delete'))
   from pg_class where oid='adaptive_private.ranking_display_identity'::regclass and relkind='v') as identity_view,
  (select count(*)=1 and bool_and(not prosecdef
    and not has_function_privilege('service_role',oid,'execute')
    and not has_function_privilege('anon',oid,'execute')
    and not has_function_privilege('authenticated',oid,'execute'))
   from pg_proc where oid='adaptive_private.freeze_ranking_baseline()'::regprocedure) as freeze_acl,
  (select count(*)=1 and bool_and(not prosecdef and provolatile='s'
    and has_function_privilege('service_role',oid,'execute')
    and not has_function_privilege('anon',oid,'execute')
    and not has_function_privilege('authenticated',oid,'execute'))
   from pg_proc where oid='public.adaptive_ranking_preview(uuid)'::regprocedure) as preview_acl`;

export function verifyNinth(row,before) {
  verifyEighth(row,before ?? row);
  for(const key of before ? ['ninth_version','ranking_acl','unfrozen','baseline_column','identity_view','freeze_acl','preview_acl']
    : ['ranking_ready']) requirePass(row[key]===true,key.toUpperCase());
}
async function main() {
  const config=await readInputs(9);
  console.log('Checking 46 entries, ranking prerequisites, website and the file 9 dry run.');
  const session=prepare(config,9);
  await checkWeb(fetch,'9b75ff493e256ecaa9dec9236f35e7a8b2ddaee3');
  const before=session.query(beforeSql,'PREREQUISITES');
  verifyNinth(before);
  session.snapshot('FINAL_PREFLIGHT');
  session.verifyFiles();
  console.log('Applying only 20261210082151. Do not close this window or run again.');
  try {
    session.run(['db','push','--yes'],'PUSH');
    verifyNinth(session.query(afterSql,'READBACK'),before);
    await checkWeb(fetch,'9b75ff493e256ecaa9dec9236f35e7a8b2ddaee3');
  } catch(e) {
    throw new Error('INSPECT_BEFORE_RETRY_'+(/^[A-Z_]+$/.test(e.message)?e.message:'UNKNOWN'));
  }
  console.log('AK_PHASE12_FILE_9_OK | history=47 | version=20261210082151 | stop=ADVISOR_REVIEW');
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  main().catch(e=>{
    console.error('AK_PHASE12_STOP | '+(/^[A-Z_]+$/.test(e.message)?e.message:'LOCAL_OR_NETWORK_CHECK'));
    process.exitCode=1;
  });
}
