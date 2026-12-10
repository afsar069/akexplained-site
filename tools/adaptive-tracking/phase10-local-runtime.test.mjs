// Phase 10: integrated staged runtime with actual local Auth and PostgREST.
// Synthetic accounts only. No hosted credentials, runtime deploy or production writes.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createStagedRuntime} from "./phase10-staged-runtime.mjs";
import {combinedPublicCatalogue} from "./public-bank-resolver.mjs";
const {API_URL,DB_URL,ANON_KEY,SERVICE_ROLE_KEY}=process.env;
const api=new URL(API_URL),db=new URL(DB_URL);
assert.ok(api.protocol==="http:"&&["localhost","127.0.0.1"].includes(api.hostname)&&["localhost","127.0.0.1"].includes(db.hostname));
const root=api.origin,origin="https://staging.example.test",service={apikey:SERVICE_ROLE_KEY,authorization:"Bearer "+SERVICE_ROLE_KEY,"content-type":"application/json"};
const sql=s=>execFileSync("psql",[DB_URL,"-X","-v","ON_ERROR_STOP=1","-At","-c",s],{encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();
async function json(path,headers,body){
 const r=await fetch(root+path,{method:"POST",headers,body:JSON.stringify(body)});return {ok:r.ok,status:r.status,data:await r.json()};
}
async function login(email,create=false){
 const password="SyntheticP10-2026-Only!";
 if(create)assert.ok((await json("/auth/v1/admin/users",service,{email,password,email_confirm:true})).ok);
 const r=await json("/auth/v1/token?grant_type=password",{apikey:ANON_KEY,"content-type":"application/json"},{email,password});
 assert.ok(r.ok);assert.match(r.data.user.id,/^[0-9a-f-]{36}$/);return {id:r.data.user.id,token:r.data.access_token};
}
const learner=await login("synthetic-p10-learner@example.test",true),second=await login("synthetic-p10-learner@example.test"),other=await login("synthetic-p10-other@example.test",true);
assert.equal(learner.id,second.id);assert.notEqual(learner.token,second.token);
const calls=[];
async function meteredFetch(input,init){
 const u=new URL(input);assert.equal(u.origin,root);calls.push(u.pathname);
 return fetch(input,init);
}
const opts={url:root,anonKey:ANON_KEY,serviceKey:SERVICE_ROLE_KEY,origin,fetcher:meteredFetch};
const disabled=createStagedRuntime(opts),original=createStagedRuntime({...opts,enabled:true}),optimized=createStagedRuntime({...opts,enabled:true,receiptEnabled:true});
assert.throws(()=>createStagedRuntime({...opts,url:"https://example.test",enabled:true}),/local runtime only/);
assert.throws(()=>createStagedRuntime({...opts,enabled:"true"}),/explicit staging flags/);
async function invoke(handler,account,body,status=200,requestOrigin=origin){
 const start=calls.length;
 const r=await handler(new Request(root+"/adaptive-test-api",{method:"POST",headers:{"content-type":"application/json",origin:requestOrigin,...(account?{authorization:"Bearer "+account.token}:{})},body:JSON.stringify(body)}));
 const j=await r.json();assert.equal(r.status,status,body.action);assert.equal(r.headers.get("cache-control"),"no-store");
 const hops=calls.slice(start);
 if(account&&status!==503&&requestOrigin===origin){
  assert.ok(hops.includes("/auth/v1/user"),"Auth verification omitted");
  if(status!==401)assert.ok(hops.includes("/rest/v1/rpc/adaptive_session_active"),"session verification omitted");
 }
 return {data:j.data,hops};
}
const overview={action:"studentOverview"};
const off=await invoke(disabled,learner,overview,503);assert.equal(off.hops.length,0);
await invoke(optimized,null,overview,401);
await invoke(optimized,learner,overview,403,"https://foreign.example.test");
const legacyBefore=sql("SELECT jsonb_build_array((SELECT count(*) FROM public.attempts),(SELECT count(*) FROM public.quiz_runs),(SELECT count(*) FROM public.latest_cbt_results))");
const catalogue=combinedPublicCatalogue(),setId="up-pgt-mock-test-1",level="all",bank=catalogue.get(setId+"|"+level).body;
const start={action:"start",requestId:crypto.randomUUID(),setId,level,mode:"exam"};
const a=(await invoke(original,learner,start)).data,n=a.question_count;
assert.equal((await invoke(optimized,second,start)).data.id,a.id);
const resume={action:"resume",attemptId:a.id},r1=(await invoke(original,learner,resume)).data,r2=await invoke(optimized,second,resume);
assert.deepEqual(r1.questions,r2.data.questions);assert.deepEqual(r1.attempt,r2.data.attempt);
assert.ok(r2.hops.includes("/rest/v1/rpc/adaptive_confirm_free_bank_receipt"));
assert.ok(!r2.hops.includes("/rest/v1/rpc/adaptive_publish_free_bank_receipt"));
assert.ok(r1.questions.every(q=>!Object.hasOwn(q,"correct_option_id")&&!Object.hasOwn(q,"correct_slot")&&!Object.hasOwn(q,"explanation")));
await invoke(optimized,other,resume,403);
await invoke(optimized,learner,{...resume,p_public_current:[a.bank_version_id]},400);
const key=bank.questions[0].correct_option_id+1,wrong=key===1?2:1;
const save={action:"save",attemptId:a.id,expected:0,answers:String(wrong)+"0".repeat(n-1),timingHex:"000003e8"+"ffffffff".repeat(n-1),marked:"1"+"0".repeat(n-1),seen:"1"+"0".repeat(n-1)};
const saved=(await invoke(optimized,learner,save)).data;
const restored=(await invoke(original,second,resume)).data;
assert.equal(restored.attempt.answers,save.answers);assert.equal(restored.attempt.deadline,a.deadline);assert.equal(restored.attempt.state_version,saved.state_version);
await invoke(original,second,{...save,answers:String(key)+"0".repeat(n-1)},409);
assert.equal((await invoke(optimized,second,save)).data.state_version,saved.state_version);
const submit={...save,action:"submit",expected:saved.state_version};
const done=(await invoke(original,second,submit)).data;
assert.equal(done.answered,1);assert.equal(done.correct,0);
assert.equal((await invoke(optimized,learner,submit)).data.id,done.id);
const revision=(await invoke(optimized,learner,{action:"startRevision",attemptId:done.id,requestId:crypto.randomUUID(),criteria:"wrong"})).data;
assert.equal(revision.question_count,1);assert.equal(revision.mode,"revision");
const retry=(await invoke(original,second,{action:"resume",attemptId:revision.id})).data;assert.equal(retry.questions[0].id,bank.questions[0].id);
await invoke(optimized,second,{action:"submit",attemptId:revision.id,expected:revision.state_version,answers:String(key),timingHex:"00000001",marked:"0",seen:"1"});
const improvement=(await invoke(original,learner,{action:"revisionImprovement",attemptId:revision.id})).data;assert.equal(improvement.corrected_wrong,1);
const daily=(await invoke(optimized,learner,{action:"instantStart",requestId:crypto.randomUUID(),setId:"iq-age-of-chaucer",level:"easy",count:10})).data;
const answered=(await invoke(original,second,{action:"instantAnswer",attemptId:daily.id,expected:daily.state_version,index:1,slot:1})).data;
await invoke(optimized,learner,{action:"instantFinish",attemptId:daily.id,expected:answered.attempt.state_version});
const totals=(await invoke(original,second,{action:"learningTotals"})).data;
for(const mode of ["exam","revision","daily"])assert.equal(totals[mode].completed_attempts,1);
const certified=(await invoke(optimized,learner,overview)).data;
assert.equal(certified.schema_version,1);assert.equal(certified.mode_totals.exam.completed_attempts,1);
assert.equal((await invoke(optimized,other,overview)).data.historical_unique.unique_answered,0);
await invoke(optimized,learner,{action:"adminOverview",mode:"exam"},403);
const hist=(await invoke(original,learner,{action:"history",limit:20,beforeTime:null,beforeId:null,setId:null})).data;
assert.ok(hist.items.some(x=>x.id===done.id));assert.ok(hist.items.some(x=>x.id===revision.id));assert.ok(hist.items.some(x=>x.id===daily.id));
assert.equal((await invoke(optimized,second,resume)).data.attempt.score_milli,done.score_milli);
assert.equal(sql("SELECT jsonb_build_array((SELECT count(*) FROM public.attempts),(SELECT count(*) FROM public.quiz_runs),(SELECT count(*) FROM public.latest_cbt_results))"),legacyBefore,"certified writes unexpectedly touched legacy tables");
// Revoking one actual session must not revoke the independent session.
const logout=await fetch(root+"/auth/v1/logout?scope=local",{method:"POST",headers:{apikey:ANON_KEY,authorization:"Bearer "+learner.token}});
assert.ok(logout.ok);await invoke(optimized,learner,overview,401);
await invoke(original,second,overview);
console.log("PHASE10_STAGED_RUNTIME_SWITCH_OK");
console.log("PHASE10_STAGED_CROSS_DEVICE_MODES_OK");
console.log("PHASE10_STAGED_LEGACY_NO_DUAL_WRITE_OK");
console.log("PHASE10_STAGED_RUNTIME_SECURITY_OK");
