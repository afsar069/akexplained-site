import assert from "node:assert/strict";
import {createHandler,supabaseDependencies} from "./phase3-api.mjs";
const u="71000000-0000-0000-0000-000000000001",v="71000000-0000-0000-0000-000000000002",req="71000000-0000-0000-0000-000000000003";
const origin="https://staging.example.test",token="synthetic.valid.token";
let owner=u,loc={sources:[{setId:"p7-free",level:"medium"},{setId:"p7-paid",level:"medium"}]},error=null,calls=[];
const options={enabled:true,origin,authenticate:async t=>t===token?owner:null,historyEnabled:true,selectionEnabled:true,revisionEnabled:true,preparePublicBank:async s=>s==="p7-free"?7:null,rpc:async(fn,p)=>{calls.push({fn,p});if(fn==="adaptive_attempt_locator")return {data:loc};return error?{error}:{data:{ok:true}};}};
const handler=createHandler(options),start={action:"startRevision",attemptId:v,requestId:req,criteria:"both"},counts={action:"revisionOptions",attemptId:v};
async function check(status,b,h=handler,t=token){const r=await h(new Request(origin+"/adaptive",{method:"POST",headers:{authorization:"Bearer "+t,origin,"content-type":"application/json"},body:JSON.stringify(b)}));assert.equal(r.status,status);assert.equal(r.headers.get("cache-control"),"no-store");return r.json();}
await check(503,start,createHandler({...options,revisionEnabled:false}));
await check(503,counts,createHandler({...options,selectionEnabled:false}));
await check(503,start,createHandler({...options,historyEnabled:false}));
await check(401,start,handler,"synthetic.invalid.token");
for(const b of [{...start,criteria:"exam"},{...start,attemptId:"x"},{...start,p_user:v},{...start,p_public_current:[7]},{...start,items:["q1"]},{...start,score:1000},{...counts,requestId:req},{action:"start",requestId:req,setId:"attempt-revision",level:"all",mode:"exam"},{action:"start",requestId:req,setId:"notebook-revision",level:"all",mode:"exam"},{action:"startSelection",requestId:req,setId:"notebook-revision",level:"all",layout:"selected",sources:[{setId:"p7-free",level:"medium"}],primaryCount:1,count:1,minutes:5,negativeMilli:0}])await check(400,b);
assert.equal(calls.length,0);
await check(200,counts);assert.deepEqual(calls.slice(-2),[{fn:"adaptive_attempt_locator",p:{p_user:u,p_id:v}},{fn:"adaptive_attempt_revision_options",p:{p_user:u,p_id:v,p_public_current:[7]}}]);
await check(200,start);assert.deepEqual(calls.at(-1),{fn:"adaptive_attempt_revision",p:{p_user:u,p_id:v,p_request:req,p_criteria:"both",p_public_current:[7]}});
loc=null;await check(403,start);assert.equal(calls.at(-1).fn,"adaptive_attempt_locator");loc={sources:[{setId:"p7-free",level:"medium"}]};
await check(500,start,createHandler({...options,preparePublicBank:undefined}));
for(const [code,status] of [["42501",403],["PT409",409],["22023",400],["XX000",500]]){error={code,message:"protected detail"};assert.ok(!JSON.stringify(await check(status,start)).includes("protected detail"));}error=null;
owner=v;await check(200,start);assert.equal(calls.at(-1).p.p_user,v);
const sent=[];const deps=supabaseDependencies({url:"https://synthetic.supabase.example",anonKey:"anon-test",serviceKey:"service-test",fetcher:async(url,opts)=>{sent.push({url,opts});return new Response('{"ok":true}',{status:200});}});
for(const fn of ["adaptive_attempt_revision_options","adaptive_attempt_revision"]){await deps.rpc(fn,{p_user:u});assert.ok(sent.at(-1).url.endsWith("/rpc/"+fn));}
console.log("PHASE7_REVISION_AUTH_API_OK");
