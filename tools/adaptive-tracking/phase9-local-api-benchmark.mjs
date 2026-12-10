// Phase 9: local-only authenticated API and logical JSON body measurement.
// No tokens, user IDs, question bodies or answer data emitted. Not billed egress or hosted latency.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {performance} from "node:perf_hooks";
import {createHandler,supabaseDependencies} from "./phase3-api.mjs";
import {localPublicPublisher,combinedPublicCatalogue,notebookPublicExamMap} from "./public-bank-resolver.mjs";
const {API_URL,DB_URL,ANON_KEY,SERVICE_ROLE_KEY}=process.env;
const api=new URL(API_URL),db=new URL(DB_URL);
assert.ok(api.protocol==="http:"&&["127.0.0.1","localhost"].includes(api.hostname)&&["127.0.0.1","localhost"].includes(db.hostname));
const root=api.origin,bytes=s=>Buffer.byteLength(s,"utf8");
const sql=s=>execFileSync("psql",[DB_URL,"-X","-v","ON_ERROR_STOP=1","-At","-c",s],{encoding:"utf8",stdio:["ignore","pipe","pipe"]});
async function login(email,password){
 const r=await fetch(root+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:ANON_KEY,"content-type":"application/json"},body:JSON.stringify({email,password})});
 assert.ok(r.ok);const x=await r.json();assert.match(x.user.id,/^[0-9a-f-]{36}$/);
 return {id:x.user.id,token:x.access_token};
}
const learner=await login("synthetic-p7-1@example.test","SyntheticP7-2026-Only!");
const empty=await login("synthetic-p8-empty@example.test","SyntheticP8-2026-Only!");
const admin=await login("synthetic-p8-admin@example.test","SyntheticP8-2026-Only!");
const catalogue=combinedPublicCatalogue(), byId=new Map([...catalogue.values()].flatMap(x=>x.body.questions.map(q=>[q.id,q])));
let active=null;const samples=[],hops=[];
async function meteredFetch(input,init={}){
 const url=new URL(input);
 assert.equal(url.origin,root,"non-local upstream");
 const operation=url.pathname==="/auth/v1/user"?"auth_user":url.pathname.replace("/rest/v1/rpc/","");
 assert.ok(operation==="auth_user"||/^adaptive_[a-z_]+$/.test(operation));
 const t=performance.now(),r=await fetch(input,init);
 const responseBytes=(await r.clone().arrayBuffer()).byteLength;
 if(active){
  const row={action:active.action,operation,status:r.status,ms:performance.now()-t,requestBytes:typeof init.body==="string"?bytes(init.body):0,responseBytes};
  active.hops.push(row);
 }
 return r;
}
const deps=supabaseDependencies({url:root,anonKey:ANON_KEY,serviceKey:SERVICE_ROLE_KEY,fetcher:meteredFetch});
const preparePublicBank=localPublicPublisher({url:root,serviceKey:SERVICE_ROLE_KEY,fetcher:meteredFetch,includeInstant:true});
const handler=createHandler({enabled:true,historyEnabled:true,selectionEnabled:true,notebookEnabled:true,revisionEnabled:true,instantEnabled:true,analyticsEnabled:true,adminAnalyticsEnabled:true,...deps,preparePublicBank,publicExamMap:()=>notebookPublicExamMap(catalogue)});
async function invoke(account,body,status=200,record=true){
 assert.equal(active,null);active={action:body.action,hops:[]};
 const serialized=JSON.stringify(body),t=performance.now();
 try{
  const r=await handler(new Request(root+"/api",{method:"POST",headers:{"content-type":"application/json",...(account?{authorization:"Bearer "+account.token}:{})},body:serialized}));
  const raw=await r.text(), elapsed=performance.now()-t,x=JSON.parse(raw);
  assert.equal(r.status,status,body.action);
  assert.equal(r.headers.get("cache-control"),"no-store");
  if(account){
   assert.ok(active.hops.some(h=>h.operation==="auth_user"));
   assert.ok(active.hops.some(h=>h.operation==="adaptive_session_active"));
  }
  if(record){samples.push({action:body.action,status,ms:elapsed,requestBytes:bytes(serialized),responseBytes:bytes(raw),upstreamCalls:active.hops.length,upstreamRequestBytes:active.hops.reduce((n,h)=>n+h.requestBytes,0),upstreamResponseBytes:active.hops.reduce((n,h)=>n+h.responseBytes,0)});hops.push(...active.hops);}
  return x.data;
 }finally{active=null;}
}
const overview={action:"studentOverview"},detail={action:"studentDetail",mode:"daily"};
const history={action:"history",limit:20,beforeTime:null,beforeId:null,setId:null};
const notebook={action:"notebook",source:null,state:"all",after:null,limit:20,topic:null,period:null,writer:null,untagged:false,exam:null};
const aggregate={action:"adminOverview",mode:"daily"};
const original=await invoke(learner,overview,200,false);
assert.ok(original.historical_unique.unique_answered>0);
assert.equal((await invoke(empty,overview,200,false)).historical_unique.unique_answered,0);
await invoke(learner,aggregate,403);
await invoke(admin,aggregate,403);
await invoke(learner,{...overview,userId:empty.id},400);
sql("INSERT INTO public.paper_admins(user_id) VALUES ('"+admin.id+"')");
try{
 // Warm read paths once; never remove per-request Auth or session verification.
 const reads=[[learner,overview],[learner,detail],[learner,history],[learner,notebook],[admin,aggregate]];
 for(const [account,body] of reads)await invoke(account,body,200,false);
 for(let i=0;i<12;i++)for(const [account,body] of reads)await invoke(account,body);
 // Actual write and review lifecycle on an existing disposable synthetic account.
 for(let i=0;i<3;i++){
  const a=await invoke(empty,{action:"instantStart",requestId:crypto.randomUUID(),setId:"iq-age-of-chaucer",level:"easy",count:10});
  assert.equal(a.question_count,10);
  const before=await invoke(empty,{action:"instantResume",attemptId:a.id});
  const q=before.questions[0],canonical=byId.get(q.id);assert.ok(canonical);
  assert.ok(!Object.hasOwn(q,"correct_slot")&&!Object.hasOwn(q,"correct_option_id")&&!Object.hasOwn(q,"explanation"));
  const wrong=canonical.correct_option_id===0?2:1;
  const payload={action:"instantAnswer",attemptId:a.id,expected:a.state_version,index:1,slot:wrong};
  const answered=await invoke(empty,payload);
  assert.equal(answered.correct_slot,canonical.correct_option_id+1);
  const replay=await invoke(empty,payload);assert.equal(replay.attempt.state_version,answered.attempt.state_version);
  await invoke(learner,{action:"instantResume",attemptId:a.id},403);
  const complete=await invoke(empty,{action:"instantFinish",attemptId:a.id,expected:answered.attempt.state_version});
  assert.equal(complete.answered,1);assert.equal(complete.correct,0);
  const options=await invoke(empty,{action:"revisionOptions",attemptId:a.id});assert.equal(options.wrong,1);
  const rev=await invoke(empty,{action:"startRevision",requestId:crypto.randomUUID(),attemptId:a.id,criteria:"wrong"});
  assert.equal(rev.question_count,1);
  const picked=String(canonical.correct_option_id+1),state={attemptId:rev.id,expected:rev.state_version,answers:picked,timingHex:"000003e8",marked:"0",seen:"1"};
  const saved=await invoke(empty,{action:"save",...state});
  const submitted=await invoke(empty,{action:"submit",...state,expected:saved.state_version});
  assert.equal(submitted.correct,1);assert.equal(submitted.answered,1);
  await invoke(empty,{action:"review",attemptId:rev.id});
  const improvement=await invoke(empty,{action:"revisionImprovement",attemptId:rev.id});
  assert.equal(improvement.corrected_wrong,1);
 }
}finally{sql("DELETE FROM public.paper_admins WHERE user_id='"+admin.id+"'");}
await invoke(admin,aggregate,403);
const round=x=>Math.round(x*1000)/1000;
const mean=(rows,k)=>round(rows.reduce((n,r)=>n+r[k],0)/rows.length);
const percentile=(rows,p)=>{const a=rows.map(r=>r.ms).sort((a,b)=>a-b);return round(a[Math.max(0,Math.ceil(p*a.length)-1)]);};
function summarize(rows,keys,metrics){
 const groups=new Map();for(const row of rows){const key=keys.map(k=>row[k]).join("|");if(!groups.has(key))groups.set(key,[]);groups.get(key).push(row);}
 return [...groups.values()].map(a=>({ ...Object.fromEntries(keys.map(k=>[k,a[0][k]])),samples:a.length,meanMs:mean(a,"ms"),p50Ms:percentile(a,.5),p95Ms:percentile(a,.95),...Object.fromEntries(metrics.map(k=>["mean_"+k,mean(a,k)]))}));
}
assert.ok(samples.length>=90&&samples.some(x=>x.action==="adminOverview"&&x.status===403));
for(const r of summarize(samples,["action","status"],["requestBytes","responseBytes","upstreamCalls","upstreamRequestBytes","upstreamResponseBytes"]))console.log("PHASE9_API_LATENCY_BYTES",JSON.stringify(r));
for(const r of summarize(hops,["operation","status"],["requestBytes","responseBytes"]))console.log("PHASE9_UPSTREAM_LATENCY_BYTES",JSON.stringify(r));
console.log("PHASE9_API_BENCHMARK_OK",JSON.stringify({samples:samples.length,upstreamCalls:hops.length,localOnly:true,logicalBodyBytes:true}));
