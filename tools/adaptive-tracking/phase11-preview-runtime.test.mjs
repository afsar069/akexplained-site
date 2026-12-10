// Mock upstream only; proves routing/config/session gates, not hosted readiness.
import assert from "node:assert/strict";
import {createPreviewRuntime} from "./phase11-preview-runtime.mjs";
const ref="abcdefghijklmnopqrst",prod="almlqoxcyzwieuwrgwry",origin="https://synthetic-preview.akexplained.pages.dev",route="/api/adaptive-preview";
const u="00000000-0000-4000-8000-000000000001",v="00000000-0000-4000-8000-000000000002",session="00000000-0000-4000-8000-000000000003";
const jwt=o=>"eyJhbGciOiJIUzI1NiJ9."+Buffer.from(JSON.stringify(o)).toString("base64url")+".synthetic-signature";
const key=(r,role)=>jwt({ref:r,role});
const env={ADAPTIVE_PREVIEW_ENABLED:"true",ADAPTIVE_PREVIEW_ORIGIN:origin,ADAPTIVE_PREVIEW_PROJECT_REF:ref,ADAPTIVE_PREVIEW_ANON_KEY:key(ref,"anon"),ADAPTIVE_PREVIEW_SERVICE_ROLE_KEY:key(ref,"service_role"),ADAPTIVE_PREVIEW_TEST_USERS:u};
const token=jwt({sub:u,session_id:session}),foreign=jwt({sub:v,session_id:session});
const catalogue=new Map([["synthetic|all",{id:"synthetic",level:"all",pace:40,examId:null,body:{setId:"synthetic",level:"all",rev:1,questions:[{id:"synthetic-q",question:"Synthetic",options:["A","B","C","D"],correct_option_id:0}]}}]]);
let calls=[],active=true,confirmed=true;
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{"content-type":"application/json"}});
const fetcher=async(input,init)=>{
 const url=new URL(input);assert.equal(url.origin,"https://"+ref+".supabase.co");assert.equal(init.redirect,"error");
 const name=url.pathname.split("/").at(-1),h=new Headers(init.headers),body=init.body?JSON.parse(init.body):null;calls.push({name,body});
 if(name==="user"){assert.equal(h.get("apikey"),env.ADAPTIVE_PREVIEW_ANON_KEY);return json({id:h.get("authorization")==="Bearer "+foreign?v:u,is_anonymous:false});}
 assert.equal(h.get("apikey"),env.ADAPTIVE_PREVIEW_SERVICE_ROLE_KEY);
 if(name==="adaptive_session_active")return json(active);
 if(name==="adaptive_publish_free_bank")return json(12);
 if(name==="adaptive_publish_free_bank_receipt")return json({bank_id:12,fingerprint:"a".repeat(64)});
 if(name==="adaptive_confirm_free_bank_receipt")return json(confirmed);
 if(name==="adaptive_start_catalogued"){assert.equal(body.p_user,u);assert.equal(body.p_public_bank,12);return json({id:"synthetic-attempt"});}
 if(name==="adaptive_student_overview")return json({synthetic:true});
 if(name==="adaptive_ranking_preview")return json({synthetic:true});
 throw Error("unexpected RPC "+name);
};
const handler=(overrides={},cat=catalogue)=>createPreviewRuntime({env:{...env,...overrides},catalogue:cat,fetcher});
async function invoke(h,status,body={action:"studentOverview"},url=origin+route,reqOrigin=origin,t=token){
 const before=calls.length,headers={"content-type":"application/json",authorization:"Bearer "+t};if(reqOrigin!==null)headers.origin=reqOrigin;
 const r=await h(new Request(url,{method:"POST",headers,body:JSON.stringify(body)}));assert.equal(r.status,status);assert.match(r.headers.get("cache-control"),/no-store/);return calls.slice(before);
}
for(const bad of [{ADAPTIVE_PREVIEW_ENABLED:undefined},{ADAPTIVE_PREVIEW_PROJECT_REF:prod,ADAPTIVE_PREVIEW_ANON_KEY:key(prod,"anon"),ADAPTIVE_PREVIEW_SERVICE_ROLE_KEY:key(prod,"service_role")},{ADAPTIVE_PREVIEW_ANON_KEY:key(prod,"anon")},{ADAPTIVE_PREVIEW_SERVICE_ROLE_KEY:key(ref,"anon")},{ADAPTIVE_PREVIEW_ORIGIN:"https://akexplained.com"},{ADAPTIVE_PREVIEW_ORIGIN:"https://akexplained.pages.dev"},{ADAPTIVE_PREVIEW_TEST_USERS:""},{ADAPTIVE_PREVIEW_RECEIPTS:"yes"}])assert.equal((await invoke(handler(bad),503)).length,0);
const h=handler();
for(const [url,o] of [["https://akexplained.com"+route,origin],[origin+"/api/other",origin],[origin+route+"?project=other",origin],[origin+route,"https://foreign.example.test"],[origin+route,null]])assert.equal((await invoke(h,403,undefined,url,o)).length,0);
assert.deepEqual((await invoke(h,401,undefined,origin+route,origin,foreign)).map(x=>x.name),["user","adaptive_session_active"]);
active=false;assert.deepEqual((await invoke(h,401)).map(x=>x.name),["user","adaptive_session_active"]);active=true;
assert.deepEqual((await invoke(h,200)).map(x=>x.name),["user","adaptive_session_active","adaptive_student_overview"]);
assert.deepEqual((await invoke(h,503,{action:"rankingPreview"})).map(x=>x.name),["user","adaptive_session_active"]);
const start={action:"start",requestId:"00000000-0000-4000-8000-000000000004",setId:"synthetic",level:"all",mode:"exam"};
assert.deepEqual((await invoke(h,200,start)).map(x=>x.name),["user","adaptive_session_active","adaptive_publish_free_bank","adaptive_start_catalogued"]);
const receipt=handler({ADAPTIVE_PREVIEW_RECEIPTS:"true",ADAPTIVE_PREVIEW_RANKING:"true"});
assert.deepEqual((await invoke(receipt,200,start)).map(x=>x.name),["user","adaptive_session_active","adaptive_publish_free_bank_receipt","adaptive_start_catalogued"]);
assert.deepEqual((await invoke(receipt,200,start)).map(x=>x.name),["user","adaptive_session_active","adaptive_confirm_free_bank_receipt","adaptive_start_catalogued"]);
confirmed=false;assert.deepEqual((await invoke(receipt,200,start)).map(x=>x.name),["user","adaptive_session_active","adaptive_confirm_free_bank_receipt","adaptive_publish_free_bank_receipt","adaptive_start_catalogued"]);
assert.deepEqual((await invoke(receipt,200,{action:"rankingPreview"})).map(x=>x.name),["user","adaptive_session_active","adaptive_ranking_preview"]);
console.log("PHASE11_PREVIEW_ISOLATION_MOCK_OK");
