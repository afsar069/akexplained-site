// Real local Supabase Auth/PostgREST smoke test. No hosted endpoints or live data.
import assert from "node:assert/strict";
import {createHandler,supabaseDependencies} from "./phase3-api.mjs";
const {API_URL,ANON_KEY,SERVICE_ROLE_KEY}=process.env;
const url=new URL(API_URL);
assert.ok(["127.0.0.1","localhost"].includes(url.hostname),"local endpoints only");
const root=url.origin;
const serviceHeaders={apikey:SERVICE_ROLE_KEY,authorization:"Bearer "+SERVICE_ROLE_KEY,"content-type":"application/json"};
async function json(path,headers,body,method="POST"){
 const r=await fetch(root+path,{method,headers,...(body===undefined?{}:{body:JSON.stringify(body)})});
 return {status:r.status,ok:r.ok,data:await r.json()};
}
const publicHeaders={apikey:ANON_KEY,"content-type":"application/json"};
async function user(n){
 const email="synthetic-"+n+"@example.test",password="SyntheticTest-2026-Only!";
 const created=await json("/auth/v1/admin/users",serviceHeaders,{email,password,email_confirm:true});
 assert.ok(created.ok,"local admin create failed "+created.status);
 const login=await json("/auth/v1/token?grant_type=password",publicHeaders,{email,password});
 assert.ok(login.ok,"local login failed "+login.status);
 return {id:created.data.id,token:login.data.access_token};
}
const a=await user(1),b=await user(2);
const deps=supabaseDependencies({url:root,anonKey:ANON_KEY,serviceKey:SERVICE_ROLE_KEY});
const handler=createHandler({enabled:true,origin:"https://staging.example.test",...deps});
async function invoke(token,body,status=200){
 const r=await handler(new Request(root+"/adaptive",{method:"POST",headers:{authorization:"Bearer "+token,"content-type":"application/json"},body:JSON.stringify(body)}));
 assert.equal(r.status,status,"API status mismatch: "+await r.clone().text());
 return (await r.json()).data;
}
const start={action:"start",requestId:crypto.randomUUID(),setId:"local-free",level:"medium",mode:"exam"};
const attempt=await invoke(a.token,start);
assert.equal(attempt.user_id,a.id);
assert.equal((await invoke(a.token,start)).id,attempt.id);
await invoke(b.token,{action:"review",attemptId:attempt.id},403);
await invoke(a.token,{...start,userId:b.id},400);
await invoke("invalid.synthetic.token",start,401);
const payload={action:"submit",attemptId:attempt.id,expected:0,answers:"12",timingHex:"0000000100000002",marked:"00",seen:"11"};
await invoke(b.token,payload,403);
const result=await invoke(a.token,payload);
assert.equal(result.correct,2);assert.equal(result.score_milli,2000);
assert.equal((await invoke(a.token,payload)).id,result.id);
await invoke(a.token,{...payload,answers:"42"},409);
const review=await invoke(a.token,{action:"review",attemptId:attempt.id});
assert.equal(review[0].correct_slot,1);
await invoke(b.token,{action:"review",attemptId:attempt.id},403);
const userHeaders={apikey:ANON_KEY,authorization:"Bearer "+b.token};
const hidden=await json("/rest/v1/adaptive_attempts?select=id",userHeaders,undefined,"GET");
assert.ok(hidden.ok);assert.equal(hidden.data.length,0);
const forbidden=await json("/rest/v1/rpc/adaptive_start_registered",{...userHeaders,"content-type":"application/json"},{p_user:a.id,p_request:crypto.randomUUID(),p_set:"local-free",p_level:"medium",p_mode:"exam"});
assert.ok(!forbidden.ok);
const paid={...start,requestId:crypto.randomUUID(),setId:"local-paid"};
await invoke(a.token,paid,403);
console.log("PHASE3_REAL_LOCAL_AUTH_REST_OK");

// Actual concurrent HTTP requests against real PostgREST, not sequential mocks.
async function concurrentCall(body){
 const r=await handler(new Request(root+"/adaptive",{method:"POST",headers:{authorization:"Bearer "+a.token,"content-type":"application/json"},body:JSON.stringify(body)}));
 return {status:r.status,data:(await r.json()).data};
}
const newStart={...start,requestId:crypto.randomUUID()};
const starts=await Promise.all([concurrentCall(newStart),concurrentCall(newStart)]);
assert.deepEqual(starts.map(x=>x.status),[200,200]);
assert.equal(starts[0].data.id,starts[1].data.id);
const concurrentId=starts[0].data.id;
const competing={...payload,action:"save",attemptId:concurrentId};
const saves=await Promise.all([concurrentCall(competing),concurrentCall({...competing,answers:"42"})]);
assert.deepEqual(saves.map(x=>x.status).sort(),[200,409]);
const winning=saves.find(x=>x.status===200).data;
assert.equal(winning.state_version,1);
const final={...payload,attemptId:concurrentId,expected:1,answers:winning.answers};
const finishes=await Promise.all([concurrentCall(final),concurrentCall(final)]);
assert.deepEqual(finishes.map(x=>x.status),[200,200]);
assert.equal(finishes[0].data.id,finishes[1].data.id);
assert.equal(finishes[0].data.state_version,finishes[1].data.state_version);
assert.equal(finishes[0].data.answers,winning.answers);
const own=await json("/rest/v1/adaptive_attempts?select=id&request_id=eq."+newStart.requestId,{apikey:ANON_KEY,authorization:"Bearer "+a.token},undefined,"GET");
assert.ok(own.ok);assert.equal(own.data.length,1);
console.log("PHASE3_CONCURRENT_HTTP_OK");

// Server deadlines: short bank created by trusted fixture; no client clock manipulation.
const short=await invoke(a.token,{...start,requestId:crypto.randomUUID(),setId:"local-short"});
const until=Date.parse(short.deadline)-Date.now()+1500;
assert.ok(until<=5000,"short test duration invalid");
await new Promise(resolve=>setTimeout(resolve,Math.max(0,until)));
await invoke(a.token,{...payload,attemptId:short.id},409);
const expired=await invoke(a.token,{action:"finish",attemptId:short.id,expected:0});
assert.equal(expired.answered,0);assert.equal(expired.correct,0);assert.equal(expired.answers,"0");
console.log("PHASE3_SERVER_DEADLINE_OK");

 // Exercise an actual public bank from the existing repository catalogue.
 // The API receives only setId/level, not the content or marking values.
const {publicCatalogue,resolvePublicBank,localPublicPublisher}=await import("./public-bank-resolver.mjs");
const catalogue=publicCatalogue();
const canonical=resolvePublicBank(catalogue,"up-pgt-mock-test-1","all");
assert.ok(canonical,"known free paper missing");
assert.equal(resolvePublicBank(catalogue,"up-pgt-mock-test-6","all"),null);
assert.equal(resolvePublicBank(catalogue,"../private","all"),null);
const publicHandler=createHandler({enabled:true,origin:"https://staging.example.test",...deps,preparePublicBank:localPublicPublisher({url:root,serviceKey:SERVICE_ROLE_KEY})});
async function publicInvoke(body,status=200){
 const r=await publicHandler(new Request(root+"/adaptive",{method:"POST",headers:{authorization:"Bearer "+a.token,"content-type":"application/json"},body:JSON.stringify(body)}));
 assert.equal(r.status,status,"public integration status: "+r.status);
 return (await r.json()).data;
}
const req={...start,requestId:crypto.randomUUID(),setId:"up-pgt-mock-test-1",level:"all"};
const pub=await publicInvoke(req),n=canonical.p_body.questions.length;
assert.equal(pub.question_count,n);
assert.equal(Date.parse(pub.deadline)-Date.parse(pub.started_at),canonical.p_duration*1000);
assert.equal((await publicInvoke(req)).id,pub.id);
assert.equal((await publicInvoke({...req,requestId:crypto.randomUUID()})).bank_version_id,pub.bank_version_id);
await publicInvoke({...req,p_body:{questions:[]}},400);
const picks=canonical.p_body.questions.map(q=>String(q.correct_option_id+1)).join("");
const graded=await publicInvoke({action:"submit",attemptId:pub.id,expected:0,answers:picks,timingHex:"00000001".repeat(n),marked:"0".repeat(n),seen:"1".repeat(n)});
assert.equal(graded.correct,n);assert.equal(graded.score_milli,n*1000);
console.log("PHASE3_REAL_PUBLIC_CATALOGUE_OK");
// Simulate a later trusted catalogue in which this paper is no longer listed.
// The previously registered free bank must never be used for new starts.
const removedHandler=createHandler({enabled:true,origin:"https://staging.example.test",...deps,preparePublicBank:async()=>null});
const removed=await removedHandler(new Request(root+"/adaptive",{method:"POST",headers:{authorization:"Bearer "+a.token,"content-type":"application/json"},body:JSON.stringify({...req,requestId:crypto.randomUUID()})}));
assert.equal(removed.status,403);
await publicInvoke({...req,requestId:crypto.randomUUID(),p_public_bank:pub.bank_version_id},400);
console.log("PHASE3_REMOVED_PUBLIC_SOURCE_OK");

// A genuinely revoked session cannot continue calling the tracking API even
// while the old access token's exp timestamp is still in the future.
const revoked=await fetch(root+"/auth/v1/logout?scope=local",{method:"POST",headers:{apikey:ANON_KEY,authorization:"Bearer "+a.token}});
assert.ok(revoked.ok,"local logout failed "+revoked.status);
await invoke(a.token,{...start,requestId:crypto.randomUUID()},401);
console.log("PHASE3_REVOKED_SESSION_OK");
