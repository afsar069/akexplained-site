// Actual local candidate A/B test; synthetic identities, no hosted or production access.
import assert from "node:assert/strict";
import {performance} from "node:perf_hooks";
import {createHandler,supabaseDependencies} from "./phase3-api.mjs";
import {localPublicPublisher,combinedPublicCatalogue,notebookPublicExamMap} from "./public-bank-resolver.mjs";
import {localReceiptPublisher} from "./phase9-receipt-publisher.mjs";
const {API_URL,DB_URL,ANON_KEY,SERVICE_ROLE_KEY}=process.env;
const api=new URL(API_URL),db=new URL(DB_URL);
assert.ok(api.protocol==="http:"&&["127.0.0.1","localhost"].includes(api.hostname)&&["127.0.0.1","localhost"].includes(db.hostname));
const root=api.origin,service={apikey:SERVICE_ROLE_KEY,authorization:"Bearer "+SERVICE_ROLE_KEY,"content-type":"application/json"};
const trace=[];
async function meteredFetch(input,init={}){
 const u=new URL(input);assert.equal(u.origin,root);
 const t=performance.now(),r=await fetch(input,init);
 const op=u.pathname==="/auth/v1/user"?"auth_user":u.pathname.replace("/rest/v1/rpc/","");
 trace.push({op,status:r.status,bytes:typeof init.body==="string"?Buffer.byteLength(init.body):0,ms:performance.now()-t});
 return r;
}
const catalogue=combinedPublicCatalogue();
const plain=localPublicPublisher({url:root,serviceKey:SERVICE_ROLE_KEY,fetcher:meteredFetch,includeInstant:true});
const fast=localReceiptPublisher({url:root,serviceKey:SERVICE_ROLE_KEY,fetcher:meteredFetch,catalogue});
const set="iq-age-of-chaucer",level="easy";
const bank=await plain(set,level);assert.equal(await fast(set,level),bank);
async function run(publisher){
 const start=trace.length,t=performance.now();
 for(let i=0;i<12;i++)assert.equal(await publisher(set,level),bank);
 const xs=trace.slice(start);assert.equal(xs.length,12);assert.ok(xs.every(x=>x.status===200));
 return {calls:xs.length,bytes:xs.reduce((n,x)=>n+x.bytes,0),ms:performance.now()-t};
}
const a=await run(plain),b=await run(fast);
assert.ok(b.bytes<a.bytes);
console.log("PHASE9_RECEIPT_PUBLISHER_AB",JSON.stringify({baseline:a,candidate:b,bodySavingPct:100*(1-b.bytes/a.bytes)}));
async function login(email,password){
 const r=await fetch(root+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:ANON_KEY,"content-type":"application/json"},body:JSON.stringify({email,password})});
 assert.ok(r.ok);const x=await r.json();return {id:x.user.id,token:x.access_token};
}
const learner=await login("synthetic-p7-1@example.test","SyntheticP7-2026-Only!");
const other=await login("synthetic-p8-empty@example.test","SyntheticP8-2026-Only!");
const deps=supabaseDependencies({url:root,anonKey:ANON_KEY,serviceKey:SERVICE_ROLE_KEY,fetcher:meteredFetch});
const flags={enabled:true,historyEnabled:true,selectionEnabled:true,notebookEnabled:true,revisionEnabled:true,instantEnabled:true,analyticsEnabled:true,adminAnalyticsEnabled:true,...deps,publicExamMap:()=>notebookPublicExamMap(catalogue)};
const h1=createHandler({...flags,preparePublicBank:plain}),h2=createHandler({...flags,preparePublicBank:fast});
async function invoke(h,account,body,status=200){
 const start=trace.length,t=performance.now();
 const r=await h(new Request(root+"/api",{method:"POST",headers:{authorization:"Bearer "+account.token,"content-type":"application/json"},body:JSON.stringify(body)}));
 const j=await r.json(),xs=trace.slice(start);
 assert.equal(r.status,status,body.action);assert.equal(r.headers.get("cache-control"),"no-store");
 assert.ok(xs.some(x=>x.op==="auth_user")&&xs.some(x=>x.op==="adaptive_session_active"));
 return {data:j.data,bytes:xs.reduce((n,x)=>n+x.bytes,0),calls:xs.length,ms:performance.now()-t};
}
const started=(await invoke(h1,other,{action:"instantStart",requestId:crypto.randomUUID(),setId:set,level,count:10})).data;
const resume={action:"instantResume",attemptId:started.id};
const read1=await invoke(h1,other,resume),read2=await invoke(h2,other,resume);
assert.deepEqual(read1.data.questions,read2.data.questions);
assert.deepEqual(read1.data.attempt,read2.data.attempt);
assert.deepEqual(read1.data.feedback,read2.data.feedback);
assert.ok(read2.bytes<read1.bytes);
await invoke(h2,learner,resume,403);
const answer={action:"instantAnswer",attemptId:started.id,expected:started.state_version,index:1,slot:1};
const x=await invoke(h2,other,answer),y=await invoke(h1,other,answer);
assert.equal(x.data.attempt.state_version,y.data.attempt.state_version);
assert.equal(x.data.correct_slot,y.data.correct_slot);
await invoke(h2,other,{...answer,slot:2},409);
await invoke(h2,other,{action:"instantFinish",attemptId:started.id,expected:x.data.attempt.state_version});
console.log("PHASE9_RECEIPT_REAL_API_AB",JSON.stringify({baselineResumeBytes:read1.bytes,candidateResumeBytes:read2.bytes,baselineCalls:read1.calls,candidateCalls:read2.calls,bodySavingPct:100*(1-read2.bytes/read1.bytes)}));
// Simulate a newer deployment using two trusted server-owned catalogue snapshots.
const sid="p9-receipt-synthetic",key=sid+"|medium";
function synthetic(rev){
 return new Map([[key,{pace:60,body:{setId:sid,level:"medium",rev,questions:[{id:"p9-receipt-synthetic-q",question:"Synthetic revision "+rev,options:["A","B","C","D"],correct_option_id:0}]}}]]);
}
const old=localReceiptPublisher({url:root,serviceKey:SERVICE_ROLE_KEY,catalogue:synthetic(1)});
const newer=localReceiptPublisher({url:root,serviceKey:SERVICE_ROLE_KEY,catalogue:synthetic(2)});
const first=await old(sid,"medium"),next=await newer(sid,"medium");assert.notEqual(first,next);
await assert.rejects(()=>old(sid,"medium"),/public bank registration failed/);
assert.equal(await newer(sid,"medium"),next);
async function rpc(fn,headers,p){
 const r=await fetch(root+"/rest/v1/rpc/"+fn,{method:"POST",headers,body:JSON.stringify(p)});
 return {ok:r.ok,status:r.status,data:await r.json()};
}
const p={p_set:sid,p_level:"medium",p_bank:next,p_fingerprint:"0".repeat(64)};
assert.equal((await rpc("adaptive_confirm_free_bank_receipt",service,p)).data,false);
const anon={apikey:ANON_KEY,"content-type":"application/json"};
const auth={...anon,authorization:"Bearer "+learner.token};
const publish={p_body:synthetic(2).get(key).body,p_kind:"standard",p_duration:300,p_correct:1000,p_wrong:0};
for(const headers of [anon,auth]){
 assert.equal((await rpc("adaptive_confirm_free_bank_receipt",headers,p)).ok,false);
 assert.equal((await rpc("adaptive_publish_free_bank_receipt",headers,publish)).ok,false);
}
console.log("PHASE9_RECEIPT_SECURITY_OK");
