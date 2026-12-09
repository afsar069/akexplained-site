import assert from "node:assert/strict";
import {createHandler,prepare,supabaseDependencies} from "./phase3-api.mjs";

const u="00000000-0000-0000-0000-000000000001",v="00000000-0000-0000-0000-000000000002";
const token="synthetic.valid.token",origin="https://staging.example.test";
const start={action:"start",requestId:v,setId:"free-set",level:"medium",mode:"exam"};
const save={action:"save",attemptId:v,expected:0,answers:"12",timingHex:"0000000100000002",marked:"00",seen:"11"};
const calls=[];
let response={data:{id:v}}, authResult=u;
const auth=async t=>t===token?authResult:null;
const rpc=async (name,params)=>{calls.push({name,params});return response;};
const handler=createHandler({enabled:true,origin,authenticate:auth,rpc});
const disabled=createHandler({origin,authenticate:auth,rpc});
let passed=0;
async function check(name,fn){await fn();passed++;console.log("PASS",name);}
function req(payload,options={}){
 const headers={"content-type":"application/json",authorization:"Bearer "+token,origin,...options.headers};
 const method=options.method??"POST";
 return new Request(origin+"/adaptive",{method,headers,...(!["GET","HEAD","OPTIONS"].includes(method)?{body:options.raw??JSON.stringify(payload)}:{})});
}
async function status(expected,payload,options={},h=handler){
 const r=await h(req(payload,options));assert.equal(r.status,expected);return r;
}
await check("disabled default",async()=>{await status(503,start,{},disabled);assert.equal(calls.length,0);});
await check("unauthenticated requests do not call RPC",async()=>{await status(401,start,{headers:{authorization:""}});await status(401,start,{headers:{authorization:"Bearer expired.fake.token"}});assert.equal(calls.length,0);});
await check("invalid verified user rejected",async()=>{authResult="bad";await status(401,start);authResult=u;assert.equal(calls.length,0);});
await check("origin and HTTP method",async()=>{await status(403,start,{headers:{origin:"https://other.example.test"}});await status(405,start,{method:"GET"});const r=await status(204,start,{method:"OPTIONS"});assert.equal(r.headers.get("access-control-allow-origin"),origin);});
await check("malformed body and content type",async()=>{await status(415,start,{headers:{"content-type":"text/plain"}});await status(400,start,{raw:"{"});await status(400,null);await status(400,[]);});
await check("body size limits",async()=>{await status(413,start,{headers:{"content-length":"120001"}});await status(413,start,{raw:"x".repeat(120001)});});
await check("client owner and score tampering rejected",async()=>{const before=calls.length;for(const extra of [{p_user:v},{userId:v},{score:1000},{correct:2},{bankVersionId:4}])await status(400,{...start,...extra});await status(400,{...save,score_milli:2000});assert.equal(calls.length,before);});
await check("start uses authenticated owner",async()=>{const r=await status(200,start);assert.equal(r.headers.get("cache-control"),"no-store");assert.deepEqual(calls.at(-1),{name:"adaptive_start_registered",params:{p_user:u,p_request:v,p_set:"free-set",p_level:"medium",p_mode:"exam"}});});
await check("invalid IDs and mode",async()=>{await status(400,{...start,requestId:"fake"});await status(400,{...start,mode:"admin"});await status(400,{...start,setId:"../secret"});await status(400,{...start,level:"x".repeat(51)});});
await check("save and submit forward strict payload",async()=>{for(const action of ["save","submit"]){await status(200,{...save,action});assert.deepEqual(calls.at(-1),{name:"adaptive_"+action,params:{p_user:u,p_id:v,p_expected:0,p_answers:"12",p_timing:"\\x0000000100000002",p_marked:"00",p_seen:"11"}});}});
await check("invalid answers timing masks versions",async()=>{const before=calls.length;for(const p of [{answers:"19"},{answers:""},{timingHex:"xyz"},{marked:"12"},{seen:"1"},{expected:-1},{expected:1.5},{expected:2147483646}])await status(400,{...save,...p});assert.equal(calls.length,before);});
await check("finish and review restrict parameters",async()=>{await status(200,{action:"finish",attemptId:v,expected:2});assert.equal(calls.at(-1).name,"adaptive_finish");await status(200,{action:"review",attemptId:v});assert.deepEqual(calls.at(-1),{name:"adaptive_review",params:{p_user:u,p_id:v}});await status(400,{action:"register",attemptId:v});});
await check("database denial/conflicts and safe errors",async()=>{for(const [code,http] of [["42501",403],["PT409",409],["40001",409],["55000",409],["23505",409],["22023",400],["23514",400],["22P02",400],["XX000",500]]){response={error:{code,message:"PRIVATE_DB_DETAIL"}};const r=await status(http,save);assert.ok(!(await r.text()).includes("PRIVATE_DB_DETAIL"));}response={data:{id:v}};});
await check("authentication service failure fails closed",async()=>{const h=createHandler({enabled:true,origin,authenticate:async()=>{throw Error("private");},rpc});const before=calls.length;const r=await status(500,start,{},h);assert.ok(!(await r.text()).includes("private"));assert.equal(calls.length,before);});
const sent=[];let authStatus=200,identity={id:u},rpcStatus=200,sessionActive=true;
const jwt="synthetic."+btoa(JSON.stringify({sub:u,session_id:v})).replace(/=/g,"")+".signature";
const fetcher=async(url,opts)=>{sent.push({url,opts});return url.endsWith("/auth/v1/user")?new Response(JSON.stringify(identity),{status:authStatus}):url.endsWith("/adaptive_session_active")?new Response(JSON.stringify(sessionActive),{status:200}):new Response(JSON.stringify(rpcStatus===200?{id:v}:{code:"42501"}),{status:rpcStatus});};
const deps=supabaseDependencies({url:"https://synthetic.supabase.example",anonKey:"synthetic-public-key",serviceKey:"synthetic-service-key",fetcher});
await check("Auth transport verifies token and checks active session",async()=>{assert.equal(await deps.authenticate(jwt),u);assert.equal(sent.at(-2).opts.headers.apikey,"synthetic-public-key");assert.equal(sent.at(-2).opts.headers.authorization,"Bearer "+jwt);assert.equal(sent.at(-1).url,"https://synthetic.supabase.example/rest/v1/rpc/adaptive_session_active");assert.deepEqual(JSON.parse(sent.at(-1).opts.body),{p_user:u,p_session:v});sessionActive=false;assert.equal(await deps.authenticate(jwt),null);sessionActive=true;authStatus=401;assert.equal(await deps.authenticate(jwt),null);authStatus=200;identity={id:u,is_anonymous:true};assert.equal(await deps.authenticate(jwt),null);identity={id:u};assert.equal(await deps.authenticate(token),null);});
await check("service key confined to fixed RPC endpoint",async()=>{const [name,p]=prepare(save,u);assert.deepEqual(await deps.rpc(name,p),{data:{id:v}});const r=sent.at(-1);assert.equal(r.url,"https://synthetic.supabase.example/rest/v1/rpc/adaptive_save");assert.equal(r.opts.headers.apikey,"synthetic-service-key");assert.equal(r.opts.redirect,"error");assert.equal(JSON.parse(r.opts.body).p_user,u);await assert.rejects(()=>deps.rpc("adaptive_register_bank",{}));rpcStatus=403;assert.deepEqual(await deps.rpc(name,p),{error:{code:"42501"}});});
await check("invalid server configuration rejected",async()=>{for(const url of ["http://remote.example","https://user:pass@remote.example","https://remote.example/other"])assert.throws(()=>supabaseDependencies({url,anonKey:"a",serviceKey:"b",fetcher}));assert.throws(()=>supabaseDependencies({url:"https://remote.example",anonKey:"same",serviceKey:"same",fetcher}));});
console.log("PHASE3_API_ADAPTER_OK",passed,"test groups");
