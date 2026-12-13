// File 2 only. No user-selectable project, migration, retries or feature flags.
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {prepare, readInputs} from './check.mjs';
import {legacySnapshot,firstChecks,requirePass,checkWeb,verifyAfter} from './guards.mjs';

const schema = after => `,
  (select encode(sha256(convert_to(string_agg(pg_get_functiondef(oid),'' order by proname collate "C"),'UTF8')),'hex') from pg_proc where pronamespace='adaptive_private'::regnamespace or (pronamespace='public'::regnamespace and proname like 'adaptive%')) =
    '${after?'7a6caf607ea1ba09f9006fff51ae11c682de71d779e6d5c53af26d66faa07a11':'d725e4e39634187f30823d8bede4f0dad76c0e778eb6131594f698461b1035dc'}' as definitions,
  (select count(*)=${after?9:5} from pg_class where relkind in ('r','p','v','m','f')
    and (relnamespace='adaptive_private'::regnamespace or
      (relnamespace='public'::regnamespace and relname like 'adaptive%'))) as tables_ok,
  (select bool_and(has_column_privilege('service_role',attrelid,attnum,'select') =
     (case attrelid
       when 'auth.users'::regclass then attname='id'
       when 'auth.sessions'::regclass then ${after?"attname in ('id','user_id','not_after')":"false"}
       else attname in ('set_id','status','access'${after?",'body','rev','level'":""}) end))
   from pg_attribute where attrelid in ('auth.users'::regclass,'auth.sessions'::regclass,'public.mcq_papers'::regclass)
    and attnum>0 and not attisdropped) as column_scope,
  (select bool_and(has_column_privilege(current_user,t,c,'select with grant option')) from (values
    ('auth.sessions','id'),('auth.sessions','user_id'),('auth.sessions','not_after'),
    ('public.mcq_papers','level'),('public.mcq_papers','rev'),('public.mcq_papers','body')) v(t,c))
    and has_schema_privilege(current_user,'adaptive_private','create')
    and has_schema_privilege('service_role','auth','usage')
    and (select rolbypassrls from pg_roles where rolname='service_role') as ready`;

export const beforeSql = legacySnapshot(2) + firstChecks(39) + schema(false);
export const afterSql = legacySnapshot(2) + firstChecks(40) + schema(true) + `,
  (select count(*)=1 from supabase_migrations.schema_migrations
    where version='20261209083418' and name='adaptive_publishing_candidate' and cardinality(statements)=33
      and encode(sha256(convert_to(array_to_json(statements)::text,'UTF8')),'hex')=
        '6bb0c0624edda1c2e60453a0aa0dce4b16e227eac1c4489269e48ffbfa0a200f') as version_ok,
  (select count(*)=4 and bool_and(relrowsecurity
    and not has_table_privilege('anon',oid,'select,insert,update,delete,truncate,references,trigger')
    and not has_table_privilege('authenticated',oid,'select,insert,update,delete,truncate,references,trigger')
    and has_table_privilege('service_role',oid,'select')
    and has_table_privilege('service_role',oid,'insert')
    and (relname<>'gated_publishing_config' or has_table_privilege('service_role',oid,'update')))
   from pg_class where relnamespace='adaptive_private'::regnamespace and relkind='r'
     and relname in ('gated_publishing_config','gated_bank_sources','gated_question_sources','free_bank_sources'))
   as publishing_access,
  not exists(select from adaptive_private.gated_publishing_config)
    and not exists(select from adaptive_private.gated_bank_sources)
    and not exists(select from adaptive_private.gated_question_sources)
    and not exists(select from adaptive_private.free_bank_sources) as publishing_empty,
  (select count(*)=4 and bool_and(not prosecdef and has_function_privilege('service_role',oid,'execute')
    and not has_function_privilege('anon',oid,'execute') and not has_function_privilege('authenticated',oid,'execute'))
   from pg_proc where pronamespace='public'::regnamespace and proname in
   ('adaptive_sync_gated_bank','adaptive_publish_free_bank','adaptive_session_active','adaptive_start_catalogued'))
   as publishing_rpc`;

export function verifySecond(row, before) {
  verifyAfter(before ?? row,row);
  const keys=['definitions','tables_ok','column_scope','ready'];
  if (before) keys.push('version_ok','publishing_access','publishing_empty','publishing_rpc');
  for (const key of keys) requirePass(row[key]===true,key.toUpperCase());
}

async function main() {
  const config = await readInputs(2);
  console.log('Checking the 39 entries, website, disabled endpoint and file 2 dry run.');
  const session = prepare(config,2);
  await checkWeb();
  const before = session.query(beforeSql,'PREREQUISITES');
  verifySecond(before);
  session.snapshot('FINAL_PREFLIGHT');
  session.verifyFiles();
  console.log('Applying only 20261209083418. Do not close the window or run again.');
  try {
    session.run(['db','push','--yes'],'PUSH');
    verifySecond(session.query(afterSql,'READBACK'),before);
    await checkWeb();
  } catch (e) {
    const reason = /^[A-Z_]+$/.test(e.message) ? e.message : 'UNKNOWN';
    throw new Error('INSPECT_BEFORE_RETRY_'+reason);
  }
  console.log('AK_PHASE12_FILE_2_OK | history=40 | version=20261209083418 | stop=ADVISOR_REVIEW');
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  main().catch(e=>{
    const stage=/^[A-Z_]+$/.test(e.message) ? e.message : 'LOCAL_OR_NETWORK_CHECK';
    console.error('AK_PHASE12_STOP | '+stage);
    process.exitCode=1;
  });
}
