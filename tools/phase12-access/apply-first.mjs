// Separate owner-operated launcher. Never loop or retry a production push.
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { prepare, readInputs } from './check.mjs';

const legacy = `
select (select count(*)=286 and count(distinct (set_id,level))=286 and
        md5(string_agg(md5(body::text),'' order by set_id,level))='5000633b1d2df052a0b9590ba815e610'
        from public.mcq_papers where status='live') as catalogue,
       (select count(*)=8 and bool_and(relrowsecurity) from pg_class
        where oid in ('auth.users'::regclass,'public.mcq_papers'::regclass,'public.passes'::regclass,
          'public.site_access'::regclass,'public.attempts'::regclass,'public.quiz_runs'::regclass,
          'public.latest_cbt_results'::regclass,'public.profiles'::regclass))
       and md5(pg_get_functiondef('public.leaderboard()'::regprocedure))='ef2c8086f251144cda8f1ab4fc7bc76f'
       and has_function_privilege('authenticated','public.leaderboard()','execute')
       and not has_function_privilege('anon','public.leaderboard()','execute') as legacy_ok,
       (select count(*) from public.attempts) as answers,
       (select count(*) from public.quiz_runs) as runs,
       (select count(*) from public.latest_cbt_results) as latest,
       (select count(*) from public.profiles) as profiles,
       (select count(*) from auth.users) as users,
       (select count(*) from public.passes) as passes,
       (select encode(sha256(convert_to(string_agg(json_build_array(version,name,statements)::text,
         ',' order by version),'UTF8')),'hex') from supabase_migrations.schema_migrations
         where version<'20261209083417') as prior`;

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

const afterSql = legacy + `,
  (select count(*)=39 and count(*) filter(where version='20261209083417'
    and name='adaptive_tracking_candidate' and cardinality(statements)>0)=1
    from supabase_migrations.schema_migrations) as ledger_ok,
  (select count(*)=5 and bool_and(c.relrowsecurity
     and not has_table_privilege('anon',c.oid,'select,insert,update,delete,truncate,references,trigger')
     and not has_table_privilege('authenticated',c.oid,'insert,update,delete,truncate,references,trigger')
     and has_table_privilege('authenticated',c.oid,'select')=(c.oid='public.adaptive_attempts'::regclass)
     and has_table_privilege('service_role',c.oid,'select')
     and has_table_privilege('service_role',c.oid,'insert')
     and (c.relname in ('question_versions','bank_versions') or has_table_privilege('service_role',c.oid,'update')))
   from pg_class c where c.oid in ('public.adaptive_attempts'::regclass,
    'adaptive_private.source_registry'::regclass,'adaptive_private.question_versions'::regclass,
    'adaptive_private.bank_versions'::regclass,'adaptive_private.current_banks'::regclass))
  and not has_schema_privilege('anon','adaptive_private','usage')
  and not has_schema_privilege('authenticated','adaptive_private','usage')
  and has_schema_privilege('service_role','adaptive_private','usage')
  and (select count(*)=1 and bool_and(policyname='adaptive_attempts_own_read' and cmd='SELECT'
    and roles='{authenticated}' and qual like '%uid()%' and qual like '%user_id%')
    from pg_policies where schemaname='public' and tablename='adaptive_attempts')
  and not exists(select from pg_policies where schemaname='adaptive_private') as access_ok,
  (select count(*)=10 and bool_and(not p.prosecdef and
    not has_function_privilege('anon',p.oid,'execute') and
    not has_function_privilege('authenticated',p.oid,'execute') and
    (p.prorettype='trigger'::regtype or has_function_privilege('service_role',p.oid,'execute')))
   from pg_proc p where (p.pronamespace='public'::regnamespace and p.proname in
    ('adaptive_start','adaptive_save','adaptive_finish','adaptive_review','adaptive_register_bank',
     'adaptive_start_registered','adaptive_submit')) or (p.pronamespace='adaptive_private'::regnamespace
     and p.proname in ('immutable_version','guard_attempt','allowed'))) as rpc_ok,
  (select count(*)=3 from pg_trigger where not tgisinternal and tgenabled='O'
    and tgrelid in ('adaptive_private.question_versions'::regclass,'adaptive_private.bank_versions'::regclass,
        'public.adaptive_attempts'::regclass)
    and tgname in ('immutable_questions','immutable_banks','adaptive_attempt_guard')) as triggers_ok,
  not exists(select from public.adaptive_attempts) and not exists(select from adaptive_private.source_registry)
  and not exists(select from adaptive_private.question_versions) and not exists(select from adaptive_private.bank_versions)
  and not exists(select from adaptive_private.current_banks) as empty_ok,
  (select bool_and(has_column_privilege('service_role',t,c,'select')) from (values
    ('auth.users','id'),('public.passes','user_id'),('public.passes','starts_at'),('public.passes','ends_at'),
    ('public.site_access','free_trial_until'),('public.mcq_papers','access'),
    ('public.mcq_papers','status'),('public.mcq_papers','set_id')) v(t,c)) as grants_ok`;

function requirePass(value, stage) {
  if (!value) throw new Error(stage);
}

export async function checkWeb(request=fetch) {
  const options = {redirect:'error',credentials:'omit',cache:'no-store'};
  async function get(url,stage,method='GET') {
    try {
      return await request(url,{...options,method,signal:AbortSignal.timeout(20000)});
    } catch { throw new Error(stage); }
  }
  const main = await get('https://api.github.com/repos/afsar069/akexplained-site/git/ref/heads/main','MAIN_NETWORK');
  requirePass(main.status===200 && (await main.json()).object?.sha==='4609f5fb0ca5a3a934c9b1af3ceab06976c45de9','MAIN_PIN');
  const site = await get('https://akexplained.com/','LEGACY_NETWORK');
  requirePass(site.status===200 && /AK Explained/i.test(await site.text()),'LEGACY_SITE');
  const edge = await get('https://almlqoxcyzwieuwrgwry.supabase.co/functions/v1/adaptive-tracking',
    'EDGE_NETWORK','POST');
  const cache = edge.headers.get('cache-control') || '';
  requirePass(edge.status===503 && /private/i.test(cache) && /no-store/i.test(cache)
    && (await edge.json()).error==='adaptive tracking disabled','EDGE_GATE');
}

function verifyLegacy(row) {
  requirePass(row.catalogue===true,'CATALOGUE');
  requirePass(row.legacy_ok===true && /^[0-9a-f]{64}$/.test(row.prior),'LEGACY');
  for (const key of ['answers','runs','latest','profiles','users','passes']) {
    requirePass(Number.isSafeInteger(Number(row[key])) && Number(row[key])>0,'LEGACY_COUNTS');
  }
}

export function verifyAfter(before, after) {
  verifyLegacy(after);
  requirePass(after.ledger_ok===true && after.prior===before.prior,'LEDGER');
  for (const key of ['access_ok','rpc_ok','triggers_ok','empty_ok','grants_ok']) {
    requirePass(after[key]===true,key.toUpperCase());
  }
  for (const key of ['answers','runs','latest','profiles','users','passes']) {
    requirePass(Number(after[key])>=Number(before[key]),'COUNT_DECREASE');
  }
}

async function main() {
  const config = await readInputs(true);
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
