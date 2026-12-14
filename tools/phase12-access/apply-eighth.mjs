// File 8 only. Keep receipt and master release flags disabled.
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {prepare,readInputs} from './check.mjs';
import {afterSql as analyticsSql,verifySeventh} from './apply-seventh.mjs';
import {requirePass,checkWeb} from './guards.mjs';

const base=analyticsSql.replace("where version<'20261210031819'","where version<'20261210050423'");
export const beforeSql=base+`,
  has_schema_privilege(current_user,'public','create')
    and has_function_privilege(current_user,'public.adaptive_publish_free_bank(jsonb,text,integer,integer,integer)','execute')
    and has_function_privilege(current_user,'adaptive_private.passages_complete(bigint)','execute') as receipt_ready`;
export const afterSql=base
  .replace('count(*)=45 and count(*) filter','count(*)=46 and count(*) filter')
  .replace('0659383c60ad9ebfe84d27dded53d603de0f4366ac58f856a0f83e208775b115',
    '0fe2820ad0aa6c9f76a0d6e0463e524bc0270e3a61d335bab9da2b9d0e6b9e3f')+`,
  (select count(*)=1 from supabase_migrations.schema_migrations
    where version='20261210050423' and name='adaptive_receipt_candidate' and cardinality(statements)=6
      and encode(sha256(convert_to(array_to_json(statements)::text,'UTF8')),'hex')=
      '00fb3478123f37c0a30520d9e0177d6b463804b768f9fcd8c08be78b0b805c3c') as eighth_version,
  (select count(*)=2 and bool_and(not prosecdef
    and provolatile=case proname when 'adaptive_confirm_free_bank_receipt' then 's'::"char" else 'v'::"char" end
    and has_function_privilege('service_role',oid,'execute')
    and not has_function_privilege('anon',oid,'execute')
    and not has_function_privilege('authenticated',oid,'execute'))
   from pg_proc where pronamespace='public'::regnamespace and proname in
    ('adaptive_publish_free_bank_receipt','adaptive_confirm_free_bank_receipt')) as receipt_rpc`;

export function verifyEighth(row,before) {
  verifySeventh(row,before ?? row);
  for(const key of before ? ['eighth_version','receipt_rpc'] : ['receipt_ready']) {
    requirePass(row[key]===true,key.toUpperCase());
  }
}
async function main() {
  const config=await readInputs(8);
  console.log('Checking 45 entries, receipt prerequisites, website and the file 8 dry run.');
  const session=prepare(config,8);
  await checkWeb(fetch,'bd0106e697906e358831b4406edf5f39a6902869');
  const before=session.query(beforeSql,'PREREQUISITES');
  verifyEighth(before);
  session.snapshot('FINAL_PREFLIGHT');
  session.verifyFiles();
  console.log('Applying only 20261210050423. Do not close this window or run again.');
  try {
    session.run(['db','push','--yes'],'PUSH');
    verifyEighth(session.query(afterSql,'READBACK'),before);
    await checkWeb(fetch,'bd0106e697906e358831b4406edf5f39a6902869');
  } catch(e) {
    throw new Error('INSPECT_BEFORE_RETRY_'+(/^[A-Z_]+$/.test(e.message)?e.message:'UNKNOWN'));
  }
  console.log('AK_PHASE12_FILE_8_OK | history=46 | version=20261210050423 | stop=ADVISOR_REVIEW');
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  main().catch(e=>{
    console.error('AK_PHASE12_STOP | '+(/^[A-Z_]+$/.test(e.message)?e.message:'LOCAL_OR_NETWORK_CHECK'));
    process.exitCode=1;
  });
}
