// Owner-local preflight only. No apply mode. Do not share the encrypted work folder.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, mkdtempSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline/promises';

// Each launcher selects one pinned step. No automatic advancement or CLI file arguments.
const steps = Object.freeze({
  1: {
    file: '20261209083417_adaptive_tracking_candidate.sql',
    hash: '7a2b3faf587939b31b84384b943f080ebdecc8b87141228855a6f9da763d4048',
    ledger: '1c8cebb1e98a3c39b62829642288e47aef7450ff72345864376274cefe55498c',
    count: 38,
    state: "to_regnamespace('adaptive_private') is null and to_regclass('public.adaptive_attempts') is null"
  },
  2: {
    file: '20261209083418_adaptive_publishing_candidate.sql',
    hash: '2671d0e30bf150af2b4448fe9c9dab0fd5b4f1bcb61a2bfe9b340af6896f0961',
    ledger: '872844df9d5639ef85cb4e1cfb73688ec3c446fba81088a399a848ff1f290743',
    count: 39,
    state: "to_regclass('public.adaptive_attempts') is not null and to_regclass('adaptive_private.gated_publishing_config') is null"
  },
  3: {
    file: '20261209110527_adaptive_legacy_candidate.sql',
    hash: '5ecb6171b2a77d39ae25bb75b7baa5c47ecefcbbfc7a2d36379bd818d4a69b7b',
    ledger: 'e63838a3c864bc81e6264d4a92f6529def0cb19a10291a1b8f413589d090c37e',
    count: 40,
    state: "to_regclass('adaptive_private.gated_publishing_config') is not null and to_regclass('adaptive_private.legacy_answer_evidence') is null"
  },
  4: {
    file: '20261209123735_adaptive_history_candidate.sql',
    hash: '872ad26df3b26124e62e29a4374a23b352d14f54052de2e0d31a3d2c10bc3544',
    ledger: '94695834d1022dcc5f1105106a5fa5c85329185beb90c4deb0be2f3fc725b252',
    count: 41,
    state: "to_regclass('adaptive_private.legacy_answer_evidence') is not null and to_regclass('adaptive_private.selected_manifests') is null"
  },
  5: {
    file: '20261209152418_adaptive_notebook_candidate.sql',
    hash: '3b929fd3ff7fe6343688520e4000d1ecf28284eb309405e0eeb956645fa6e777',
    ledger: 'b75bbc275042e85d4c316c4fb49d9779ed05438d09e0bc66c0fb47486bd0e27d',
    count: 42,
    state: "to_regclass('adaptive_private.selected_manifests') is not null and to_regclass('adaptive_private.notebook_overrides') is null"
  },
  6: {
    file: '20261209170827_adaptive_revision_candidate.sql',
    hash: '9ee80326e78f67feef544e998bcbe06208cd2455753c4edfe4b9d49d030e26bf',
    ledger: '43a98c4c726077174b90b9c99bd51f558392547248d00c68dc0da42f89cf4c92',
    count: 43,
    state: "to_regclass('adaptive_private.notebook_overrides') is not null and to_regclass('adaptive_private.attempt_revision_links') is null"
  },
  7: {
    file: '20261210031819_adaptive_analytics_candidate.sql',
    hash: '762c2c0d7afe5b64dbc7efb0b0e9846b8e903718adfd40cbb3d6c819f1fa3390',
    ledger: '8ffdc29d94a10c587d84d943f0f5961832b5ba0a1cd914cc010e8299e21dcb16',
    count: 44,
    state: "to_regclass('adaptive_private.instant_requests') is not null and to_regprocedure('public.adaptive_student_overview(uuid)') is null"
  },
  8: {
    file: '20261210050423_adaptive_receipt_candidate.sql',
    hash: '63e78356d12a7fe8e00f3901919013403c71f51ba3dbe44270c4e19299e38286',
    ledger: '08475913f630016957ebc670a0571905f79adde59a252fb3f086d9e5bb44d8a3',
    count: 45,
    state: "to_regprocedure('public.adaptive_student_overview(uuid)') is not null and to_regprocedure('public.adaptive_publish_free_bank_receipt(jsonb,text,integer,integer,integer)') is null"
  },
  9: {
    file: '20261210082151_adaptive_ranking_candidate.sql',
    hash: '5b458ace047b2bd0a384d7e4ad4f80d0f6f4e2a3fd327cfb463e1bbff0d2e8d0',
    ledger: '029224454691b07ec65dd810cf0db5f50f30f63e9b2798d1d186fd71e770ca6e',
    count: 46,
    state: "to_regprocedure('public.adaptive_confirm_free_bank_receipt(text,text,bigint,text)') is not null and to_regclass('adaptive_private.ranking_cutover') is null"
  },
  10: {
    file: '20261212150142_adaptive_handoff_candidate.sql',
    hash: '1d895a6d2f30e9eb3626b60569ce13e85d79cffcbca56e1bb757e97ec75f2de7',
    ledger: '19b5b8fca7d759862832a0a9b37d226d3dbb43254d1e4625b7059da1c349ca3a',
    count: 47,
    state: "to_regclass('adaptive_private.ranking_cutover') is not null and to_regclass('adaptive_private.release_control') is null"
  }
});
const digest = data => createHash('sha256').update(data).digest('hex');
const check = (ok, stage) => { if (!ok) throw new Error(stage); };

export function sessionUrl(template) {
  const found = /^postgresql:\/\/postgres\.almlqoxcyzwieuwrgwry:\[YOUR-(?:DATABASE-)?PASSWORD\]@(aws-\d+-[a-z0-9-]+\.pooler\.supabase\.com):5432\/postgres(?:\?sslmode=(?:require|verify-full))?$/.exec(template.trim());
  check(found, 'POOLER_TEMPLATE');
  return 'postgresql://postgres.almlqoxcyzwieuwrgwry@' + found[1] + ':5432/postgres?sslmode=verify-full';
}

const preflight = step => [
  "select current_database()='postgres' and current_user='postgres' and not pg_is_in_recovery()",
  "and current_setting('transaction_read_only')='off'",
  "and has_database_privilege(current_user,current_database(),'CREATE')",
  "and has_schema_privilege(current_user,'public','CREATE')",
  "and has_table_privilege(current_user,'supabase_migrations.schema_migrations','INSERT') as operator_ok,",
  step.state + " as expected_state,",
  "count(*)=" + step.count + " and bool_and(coalesce(cardinality(statements),0)>0 and coalesce(name,'') ~ '^[A-Za-z0-9_-]+$') as complete,",
  "encode(sha256(convert_to(string_agg(version,',' order by version),'UTF8')),'hex') as ledger",
  "from supabase_migrations.schema_migrations"
].join(' ');

export function verifyPlan(output, number=1) {
  const pending = output.match(/[A-Za-z0-9_-]+\.sql\b/gi) ?? [];
  check(/DRY RUN/i.test(output) && /Would push these migrations/i.test(output) &&
    pending.length===1 && pending[0]===steps[number].file,'UNEXPECTED_PLAN');
}

export function prepare({cli, url, password, root, sql, expectedLedger, env = process.env}, number=1) {
  const step = steps[number];
  const {file,hash,count} = step;
  expectedLedger ??= step.ledger;
  check(digest(sql) === hash, 'FILE_HASH');
  const cwd = mkdtempSync(join(root, 'AK-Private-DryRun-'));
  const childEnv = {PGPASSWORD:password, SUPABASE_HOME:join(cwd,'cli'), DO_NOT_TRACK:'1',
    SUPABASE_TELEMETRY_DISABLED:'1', TEMP:cwd, TMP:cwd, TMPDIR:cwd};
  for (const key of ['SystemRoot','WINDIR','USERPROFILE','LOCALAPPDATA','APPDATA','PATH','LANG']) {
    if (env[key]) childEnv[key] = env[key];
  }
  function run(args, stage) {
    const result = spawnSync(cli, [...args, '--db-url', url], {cwd, env:childEnv, encoding:'utf8',
      windowsHide:true, timeout:90000, stdio:['ignore','pipe','pipe']});
    if (result.status !== 0) {
      const hint = /password authentication failed/i.test(result.stderr) ? '_AUTH' :
        /certificate|x509/i.test(result.stderr) ? '_TLS' : '';
      throw new Error(stage + hint);
    }
    return result;
  }
  function query(statement,stage) {
    const response = run(['db','query',statement,'--output','json'],stage);
    const output = JSON.parse(response.stdout);
    const rows = output.rows ?? output;
    check(rows.length===1,stage);
    return rows[0];
  }
  function snapshot(stage) {
    const row = query(preflight(step),stage);
    check(row.operator_ok===true, 'OPERATOR_PRIVILEGES');
    check(row.expected_state===true && row.complete===true && row.ledger===expectedLedger,'HISTORY_DRIFT');
  }
  snapshot('CONNECTION');
  run(['migration','fetch','--yes'],'FETCH');
  const migrations = join(cwd,'supabase','migrations');
  const versions = readdirSync(migrations,{withFileTypes:true}).map(entry=>{
    check(entry.isFile() && /^\d{14}_[A-Za-z0-9_-]+\.sql$/.test(entry.name),'FETCHED_NAME');
    return entry.name.slice(0,14);
  });
  check(versions.length===count && digest(versions.sort().join(','))===expectedLedger,'FETCHED_HISTORY');
  writeFileSync(join(migrations, file),sql,{flag:'wx',mode:0o600});
  const plan = run(['db','push','--dry-run'],'PLAN');
  verifyPlan(plan.stdout + '\n' + plan.stderr,number);
  snapshot('READBACK');
  function verifyFiles() {
    const files = readdirSync(migrations,{withFileTypes:true});
    check(files.length===count+1 && files.every(f=>f.isFile() && /^\d{14}_[A-Za-z0-9_-]+\.sql$/.test(f.name)),
      'DIRECTORY_DRIFT');
    const old = files.filter(f=>f.name!==file).map(f=>f.name.slice(0,14));
    check(old.length===count && digest(old.sort().join(','))===expectedLedger,'FETCHED_HISTORY');
    check(digest(readFileSync(join(migrations,file)))===hash,'FILE_HASH');
  }
  verifyFiles();
  return {run,query,snapshot,verifyFiles};
}

export function dryRun(config) {
  prepare(config);
  return 'AK_PHASE12_DRY_RUN_OK | history=38 | pending=1 | first=20261209083417 | applied=0';
}

export async function readInputs(number=0) {
  const {file:name,hash} = steps[number || 1];
  check(process.platform==='win32' && process.stdin.isTTY,'WINDOWS_CONSOLE');
  const cli = join(process.env.LOCALAPPDATA,'SupabaseCLI','supabase.exe');
  check(existsSync(cli),'CLI_PATH');
  const root = 'V:\\';
  check(existsSync(root),'MOUNT_ENCRYPTED_V');
  const file = new URL('./' + name,import.meta.url);
  const sql = readFileSync(existsSync(file) ? file : new URL('../../supabase/migrations/' + name,import.meta.url));
  check(digest(sql)===hash,'FILE_HASH');
  console.log(number ? 'PRODUCTION CHANGE. Apply migration '+number+' of 10 only. Keep the pilot off.' : 'Read-only check.');
  console.log('Use the encrypted V: drive. Keep the private work folder on V: only.');
  const rl = createInterface({input:process.stdin,output:process.stdout,terminal:true,historySize:0});
  let url;
  try {
    const confirmation = number ? 'APPLY '+number : 'YES';
    check((await rl.question('Type '+confirmation+' if V: is mounted and encrypted. ')).trim()===confirmation,'CANCELLED');
    url = number>=2
      ? sessionUrl('postgresql://postgres.almlqoxcyzwieuwrgwry:[YOUR-PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres')
      : sessionUrl(await rl.question('Paste the Session pooler URI with its password placeholder. Press Enter. '));
  } finally { rl.close(); }
  // Read locally with echo off. No password in argv, output, history or working files.
  const password = await new Promise((accept,reject)=>{
    let value='';
    const input=process.stdin;
    const finish=()=>{
      input.off('data',collect);
      input.setRawMode(false);
      input.pause();
      console.log();
    };
    function collect(chunk) {
      for (const c of chunk) {
        if (c==='\r'||c==='\n') {finish();accept(value);return;}
        if (c==='\x03'||c==='\x1b') {finish();reject(new Error('CANCELLED'));return;}
        if (c==='\b'||c==='\x7f') {
          if (value) {
            value=Array.from(value).slice(0,-1).join('');
            process.stdout.write('\b \b');
          }
        } else if (c>=' ') {
          value+=c;
          process.stdout.write('*');
        }
      }
    }
    input.setRawMode(true);
    input.setEncoding('utf8');
    input.on('data',collect);
    input.resume();
    console.log('Use the Supabase database password. The V: drive has a separate password.');
    console.log('Each character shows as *. Use Backspace to correct it, then press Enter.');
    process.stdout.write('Database password > ');
  });
  check(password.length>0,'EMPTY_INPUT');
  return {cli,url,password,root,sql};
}

async function main() {
  const config = await readInputs();
  console.log('Checking production access and migration history. No migrations will be applied.');
  console.log(dryRun(config));
}
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  main().catch(e=>{
    const stage=/^[A-Z_]+$/.test(e.message) ? e.message : 'LOCAL_CHECK';
    console.error('AK_PHASE12_STOP | ' + stage);
    process.exitCode=1;
  });
}
