// Full JSON transport + real disposable Supabase Auth, REST, RLS and Postgres.
import assert from 'node:assert/strict';
import {execFileSync, spawn} from 'node:child_process';
import {once} from 'node:events';
import {createProductionEdge, productionRef} from './phase12-production-edge.mjs';
import {createAttemptClient} from './phase5-client.mjs';

const {API_URL, DB_URL, ANON_KEY, SERVICE_ROLE_KEY} = process.env;
assert.ok([API_URL, DB_URL].every(value => ['127.0.0.1','localhost'].includes(new URL(value).hostname)));
const root = new URL(API_URL).origin;
const migration = process.argv[2];
assert.match(migration, /^supabase\/migrations\/\d{14}_adaptive_handoff_candidate\.sql$/);
const psql = ['-X', '-qAt', '-v', 'ON_ERROR_STOP=1', DB_URL];
const sql = code => execFileSync('psql', [...psql, '-c', code], {encoding: 'utf8', stdio: ['ignore','pipe','pipe']}).trim();
const origin = 'https://akexplained.com';
const production = `https://${productionRef}.supabase.co`;
const endpoint = production + '/functions/v1/adaptive-tracking';

async function login(label, create = true) {
  const email = `synthetic-phase12-${label}@example.test`, password = 'SyntheticHandoff-2026-Only!';
  if (create) {
    const response = await fetch(root + '/auth/v1/admin/users', {method:'POST', headers:{apikey:SERVICE_ROLE_KEY,
      authorization:'Bearer ' + SERVICE_ROLE_KEY, 'content-type':'application/json'}, body:JSON.stringify({email,password,email_confirm:true})});
    assert.equal(response.status, 200);
  }
  const response = await fetch(root + '/auth/v1/token?grant_type=password', {method:'POST', headers:{apikey:ANON_KEY,
    'content-type':'application/json'}, body:JSON.stringify({email,password})});
  assert.equal(response.status, 200);
  const session = await response.json();
  assert.match(session.user.id, /^[0-9a-f-]{36}$/);
  return {id:session.user.id, token:session.access_token};
}

const learner = await login('learner'), otherDevice = await login('learner', false), foreign = await login('foreign');
assert.equal(otherDevice.id, learner.id);
assert.notEqual(otherDevice.token, learner.token);
const sid = 'p12-handoff';
const q = i => `${sid}-${i}`;
const questions = [0, 1].map(i => ({id:q(i),question:`Synthetic question ${i}`,options:['A','B','C','D'],correct_option_id:0}));
const catalogue = new Map([[sid + '|all', {id:sid,level:'all',pace:40,examId:null,body:{setId:sid,level:'all',rev:1,questions}}]]);

// Project policies relevant to the legacy REST calls. The disposable prerequisite
// table uses explicit fixture IDs instead of the production sequences.
sql(`-- The previous disposable ranking test intentionally leaves a frozen marker.
 DELETE FROM adaptive_private.ranking_cutover;
 UPDATE adaptive_private.legacy_answer_evidence SET ranking_baseline=false WHERE ranking_baseline;
 GRANT INSERT ON public.attempts, public.quiz_runs TO authenticated;
 CREATE POLICY p12_fixture_attempts_insert ON public.attempts FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid())=user_id);
 CREATE POLICY p12_fixture_runs_insert ON public.quiz_runs FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid())=user_id);`);
const oldHeaders = {apikey:ANON_KEY, authorization:'Bearer ' + learner.token, 'content-type':'application/json'};
async function oldWrite(table, row, headers = oldHeaders) {
  const response = await fetch(root + '/rest/v1/' + table, {method:'POST',headers,body:JSON.stringify(row)});
  return response.status;
}
let oldId = -120000;
function answer(question, correct, user = learner.id) {
  return {id:oldId--,user_id:user,question_id:question,source:'cbt',is_correct:correct,answered_at:new Date().toISOString()};
}
async function oldBoard() {
  const response = await fetch(root + '/rest/v1/rpc/leaderboard', {method:'POST',headers:oldHeaders,body:'{}'});
  assert.equal(response.status,200);
  return response.json();
}

assert.equal(await oldWrite('attempts',answer(q(0),false)),201);
const baseline = await oldBoard();
assert.equal(baseline.you.questions,1);

const providerPub = 'sb_publishable_synthetic_p12', providerSecret = 'sb_secret_synthetic_p12';
const env = {SUPABASE_URL: production, DENO_DEPLOYMENT_ID: productionRef + '_synthetic_1',
  SUPABASE_PUBLISHABLE_KEYS: JSON.stringify({default:providerPub}), SUPABASE_SECRET_KEYS: JSON.stringify({default:providerSecret}),
  ADAPTIVE_RELEASE_ENABLED:'true', ADAPTIVE_RELEASE_USERS:learner.id};
async function transport(url, options) {
  const target = new URL(url);
  assert.equal(target.origin,production);
  assert.equal(options.redirect,'error');
  const headers = new Headers(options.headers);
  if (headers.get('apikey') === providerSecret) {
    assert.equal(headers.has('authorization'),false);
    headers.set('apikey',SERVICE_ROLE_KEY);
    headers.set('authorization','Bearer ' + SERVICE_ROLE_KEY);
  } else {
    assert.equal(headers.get('apikey'),providerPub);
    headers.set('apikey',ANON_KEY);
  }
  return fetch(root + target.pathname,{...options,headers});
}
const edge = createProductionEdge(env,catalogue,transport);
const send = (body, account = learner, requestOrigin = origin, handler = edge) => handler(new Request(endpoint,{method:'POST',
  headers:{origin:requestOrigin,'content-type':'application/json',authorization:'Bearer ' + account.token},body:JSON.stringify(body)}));
async function call(body, status = 200, account = learner) {
  const response = await send(body,account);
  const result = await response.json();
  assert.equal(response.status,status,`${body.action}: ${result.error ?? 'response'}`);
  assert.equal(response.headers.get('cache-control'),'private, no-store');
  return result.data;
}
const start = {action:'start',requestId:crypto.randomUUID(),setId:sid,level:'all',mode:'exam'};
assert.equal((await send(start,learner,origin,createProductionEdge({},catalogue))).status,503);
assert.equal((await send(start,learner,origin,createProductionEdge({...env,SUPABASE_URL:'https://zxzdcrteovjcixpluuyc.supabase.co'},catalogue))).status,503);
assert.equal((await send(start,learner,'https://untrusted.invalid')).status,403);
await call(start,500); // Valid session on the nine old migrations must not start an attempt.
assert.equal(sql(`SELECT count(*) FROM public.adaptive_attempts WHERE set_id='${sid}'`),'0');
execFileSync('psql', [...psql, '-f', migration], {stdio:['ignore','pipe','pipe']});
sql("NOTIFY pgrst, 'reload schema'");
// Wait for PostgREST's asynchronous catalogue update, with a bounded probe.
for (let retry=0;;retry++) {
  const response = await send({action:'history',setId:sid,limit:20,beforeId:null,beforeTime:null});
  if (response.ok) break;
  assert.equal(response.status,500);
  if (retry===20) throw Error('Release session RPC not visible in disposable PostgREST');
  await new Promise(resolve=>setTimeout(resolve,250));
}
assert.deepEqual(await oldBoard(),baseline);
assert.throws(() => sql('SELECT adaptive_private.set_release_writes(true)'), /ranking baseline required/);
assert.match(sql(`SELECT bool_and(NOT has_function_privilege(r,'adaptive_private.set_release_writes(boolean)','EXECUTE'))
 FROM unnest(ARRAY['anon','authenticated','service_role']) r;`),/^t$/);
assert.equal(sql("SELECT has_table_privilege('service_role','adaptive_private.release_control','UPDATE,INSERT,DELETE');"),'f');
await call(start,401,foreign);
await call(start,503);
assert.equal(sql(`SELECT count(*) FROM public.adaptive_attempts WHERE set_id='${sid}'`),'0');
sql(`SELECT count(adaptive_private.backfill_legacy(id)) FROM auth.users; SELECT adaptive_private.freeze_ranking_baseline();
 SELECT adaptive_private.set_release_writes(true);`);
assert.deepEqual(await oldBoard(),baseline);

// A cached legacy app completes while the new writer is accepting starts.
assert.equal(await oldWrite('attempts',answer(q(2),true)),201);
assert.equal(await oldWrite('quiz_runs',{id:-120000,user_id:learner.id,source:'cbt',bank_id:sid,level:'all',
  total_questions:2,answered:2,correct:1,completed_at:new Date().toISOString()}),201);
assert.equal(await oldWrite('attempts',answer(q(3),true,foreign.id)),403);
const attempt = await call(start);
assert.equal((await call(start,200,otherDevice)).id,attempt.id);

const client = createAttemptClient({ownerId:learner.id,endpoint,session:async () => ({userId:learner.id,accessToken:learner.token}),
  fetcher:(_endpoint, options) => edge(new Request(endpoint,{...options,headers:{...options.headers,origin}}))});
await client.resume(attempt.id);
const slots = [1,0].map(n => ({answer:n,elapsedMs:n ? 100 : null,seen:!!n,marked:false}));
const saved = await client.save(slots);
assert.equal(saved.answers,'10');

// The write trigger holds the control-row lock until an in-flight write rolls
// back or commits. A timeout here proves the operator pause cannot overtake it.
const inFlight = spawn('psql',psql,{stdio:['pipe','pipe','pipe']});
const closed = once(inFlight,'close');
const locked = new Promise((resolve,reject) => {
  const timer = setTimeout(() => reject(Error('missing in-flight write acknowledgement')),5000);
  inFlight.stdout.once('data',data => {
    clearTimeout(timer);
    if (data.toString().trim() === 'write_locked') resolve();
    else reject(Error('unexpected in-flight write response'));
  });
});
try {
  inFlight.stdin.write(`BEGIN; UPDATE public.adaptive_attempts SET state_version=state_version+1 WHERE id='${attempt.id}'; SELECT 'write_locked';\n`);
  await locked;
  assert.throws(() => sql("SET lock_timeout='250ms'; SELECT adaptive_private.set_release_writes(false)"), /lock timeout/);
} finally { inFlight.stdin.end('ROLLBACK;\n'); await closed; }

const pause = () => sql('SELECT adaptive_private.set_release_writes(false)');
const unpause = () => sql('SELECT adaptive_private.set_release_writes(true)');
pause();
await assert.rejects(client.save(slots,{submit:true}),{status:503});
assert.equal(client.snapshot().pending,true);
const recovered = await call({action:'resume',attemptId:attempt.id},200,otherDevice);
assert.equal(recovered.attempt.answers,'10');
assert.equal(recovered.attempt.state_version,saved.state_version);
assert.equal(recovered.attempt.completed_at,null);
// A late legacy write is still accepted even during the adaptive-only pause.
assert.equal(await oldWrite('attempts',answer(q(3),true)),201);
assert.equal((await oldBoard()).you.score,2);

unpause();
const completed = await client.retry();
assert.equal(completed.id,attempt.id);
assert.equal(completed.score_milli,1000);
assert.equal(client.snapshot().pending,false);
assert.equal(await oldWrite('attempts',answer(q(0),false)),201);
const ranked = await call({action:'rankingPreview'});
assert.equal(ranked.you.score,3);
assert.equal(ranked.you.questions,3);
assert.equal(ranked.overlap,1);
assert.deepEqual((await oldBoard()).you,ranked.you);
assert.deepEqual((await oldBoard()).board,ranked.board);

pause();
assert.equal((await call({action:'history',setId:sid,limit:20,beforeId:null,beforeTime:null},200,otherDevice)).items[0].id,completed.id);
const review = await call({action:'review',attemptId:attempt.id},200,otherDevice);
assert.equal(review[0].correct_slot,1);
assert.equal((await call({action:'resume',attemptId:attempt.id},200,otherDevice)).attempt.score_milli,1000);
assert.deepEqual((await oldBoard()).you,ranked.you);
assert.equal(sql(`SELECT count(*) FROM public.adaptive_attempts WHERE set_id='${sid}' AND user_id='${learner.id}' AND completed_at IS NOT NULL`),'1');
assert.equal(sql(`SELECT count(*) FROM public.quiz_runs WHERE user_id='${learner.id}'`),'1');
console.log('PHASE12_HANDOFF_PAUSE_AND_CREDIT_OK');

// The legacy pilot denies the second user. Public opt-in admits an authenticated
// student only for the saving protocol and still binds every action to its owner.
const studentEdge = mode => createProductionEdge({...env,ADAPTIVE_RELEASE_STUDENTS:mode},catalogue,transport);
const open = studentEdge('save'), readOnly = studentEdge('read');
const studentSend = (body, actor=foreign, service=open) => send(body,actor,origin,service);
const history = {action:'history',setId:sid,limit:20,beforeId:null,beforeTime:null};
assert.equal((await studentSend(history,foreign,studentEdge('true'))).status,503);
assert.equal((await studentSend(history,foreign,studentEdge('off'))).status,401);
assert.equal((await studentSend(history,{token:'not-a-valid-user'})).status,401);
assert.equal((await studentSend({action:'adminOverview',mode:'exam'})).status,403);
assert.equal((await studentSend({action:'studentOverview'})).status,403);
assert.equal((await studentSend({action:'resume',attemptId:completed.id})).status,403);
assert.deepEqual((await (await studentSend(history)).json()).data.items,[]);
const plan = {action:'startSelection',requestId:crypto.randomUUID(),setId:sid,level:'all',layout:'selected',
  sources:[{setId:sid,level:'all'}],primaryCount:1,count:2,minutes:5,negativeMilli:0};
assert.equal((await studentSend(plan,foreign,readOnly)).status,403);
assert.equal((await studentSend(plan)).status,503);
unpause();
const started = await studentSend(plan);
assert.equal(started.status,200);
const run = (await started.json()).data;
assert.equal(run.user_id,foreign.id);
assert.equal((await (await studentSend(plan)).json()).data.id,run.id);
assert.equal((await studentSend({action:'resume',attemptId:run.id},learner)).status,403);
const studentClient = createAttemptClient({ownerId:foreign.id,endpoint,
  session:async()=>({userId:foreign.id,accessToken:foreign.token}),
  fetcher:(_endpoint,options)=>open(new Request(endpoint,{...options,headers:{...options.headers,origin}}))});
await studentClient.resume(run.id);
const finished = await studentClient.save([slots[0],{...slots[0],answer:2}],{submit:true});
assert.equal(finished.score_milli,1000);
assert.ok(finished.completed_at);

// Real non-allowlisted account using the production learning protocol.
const learn = studentEdge('learn');
const learning = createAttemptClient({ownerId:foreign.id,endpoint,
  session:async()=>({userId:foreign.id,accessToken:foreign.token}),
  fetcher:(_endpoint,options)=>learn(new Request(endpoint,{...options,headers:{...options.headers,origin}}))});
for(const action of [{action:'adminOverview',mode:'exam'},{action:'rankingPreview'},{action:'resume',attemptId:completed.id}])
  assert.equal((await studentSend(action,foreign,learn)).status,403);
assert.equal((await learning.studentOverview()).notebook.unresolved,1);
assert.equal((await learning.studentDetail('exam')).mode,'exam');
assert.ok(Array.isArray((await learning.notebookReference()).taxonomy));
const mistakes = await learning.notebook();
assert.equal(mistakes.items.length,1);
const wrong = mistakes.items[0].stable_id;
assert.equal((await learning.notebookPreview(wrong)).stable_id,wrong);
await learning.notebookSet(wrong,'remove');
assert.equal((await learning.notebook()).items.length,0);
await learning.notebookSet(wrong,'restore');
const retry = await learning.notebookRetry(crypto.randomUUID(),[wrong]);
assert.equal((await learning.resume(retry.id)).questions.length,1);
const practice = await learning.startPriority(crypto.randomUUID(),20,true);
assert.equal((await learning.resume(practice.id)).questions.length,1);
assert.equal((await learning.revisionOptions(run.id)).wrong,1);
const linked = await learning.startRevision(run.id,crypto.randomUUID(),'wrong');
await learning.resume(linked.id);
await learning.save([slots[0]],{submit:true});
assert.equal((await learning.revisionImprovement(linked.id)).corrected_wrong,1);
assert.equal((await learning.studentOverview()).mode_totals.revision.completed_attempts,1);
console.log('PHASE12_STUDENT_NOTEBOOK_PRIORITY_REVISION_ANALYTICS_OK');
pause();
const studentHistory=(await (await studentSend(history,foreign,readOnly)).json()).data.items;
assert.equal(studentHistory.length,1);
assert.equal(studentHistory[0].id,finished.id);
assert.equal((await studentSend({action:'resume',attemptId:run.id},foreign,readOnly)).status,200);
assert.equal((await studentSend({action:'review',attemptId:run.id},otherDevice)).status,403);
assert.equal((await studentSend({action:'instantStart',requestId:crypto.randomUUID(),setId:'iq-synthetic',level:'easy',count:10},foreign,readOnly)).status,403);
console.log('PHASE12_STUDENT_SCOPE_HISTORY_AND_PAUSE_OK');

// This entire suite runs against a disposable stack. Require both the release
// allowlist and live paper_admins membership, even when learn is enabled.
const report = {action:'adminOverview',mode:'exam'};
const adminEdge = createProductionEdge({...env,ADAPTIVE_RELEASE_STUDENTS:'learn',
  ADAPTIVE_RELEASE_ADMIN:'true'},catalogue,transport);
assert.equal((await send(report,learner,origin,learn)).status,503);
assert.equal((await send(report,learner,origin,adminEdge)).status,403);
assert.equal((await send(report,foreign,origin,adminEdge)).status,403);
sql(`INSERT INTO public.paper_admins(user_id) VALUES ('${learner.id}')`);
try {
  const adminClient = createAttemptClient({ownerId:learner.id,endpoint,
    session:async()=>({userId:learner.id,accessToken:learner.token}),
    fetcher:(_endpoint,options)=>adminEdge(new Request(endpoint,{...options,headers:{...options.headers,origin}}))});
  for(const mode of ['exam','daily','revision']){
    const aggregate=await adminClient.adminOverview(mode);
    assert.equal(aggregate.mode,mode);
    assert.ok(aggregate.activity.tracked_learners>=2);
    assert.doesNotMatch(JSON.stringify(aggregate),/"(user_id|display_name|photo_path|email|answers|correct_slot)":/);
  }
  assert.equal((await send(report,foreign,origin,adminEdge)).status,403);
  assert.equal((await send({action:'studentOverview'},foreign,origin,adminEdge)).status,200);
} finally {
  sql(`DELETE FROM public.paper_admins WHERE user_id='${learner.id}'`);
}
assert.equal((await send(report,learner,origin,adminEdge)).status,403);
console.log('PHASE12_ADMIN_RELEASE_MEMBERSHIP_AND_REVOCATION_OK');
