import assert from "node:assert/strict";
import {createHostedEdgeAdapter} from "./phase11-hosted-edge-adapter.mjs";
const ref="zxzdcrteovjcixpluuyc",root="https://"+ref+".supabase.co",origin="https://synthetic-preview.akexplained.pages.dev";
const u="00000000-0000-4000-8000-000000000001",session="00000000-0000-4000-8000-000000000002";
const jwt=o=>"eyJhbGciOiJIUzI1NiJ9."+Buffer.from(JSON.stringify(o)).toString("base64url")+".synthetic-signature";
const token=jwt({sub:u,session_id:session});
const env={SUPABASE_URL:root,SUPABASE_ANON_KEY:jwt({ref,role:"anon"}),SUPABASE_SERVICE_ROLE_KEY:jwt({ref,role:"service_role"}),ADAPTIVE_STAGING_ENABLED:"true",ADAPTIVE_STAGING_ORIGIN:origin,ADAPTIVE_STAGING_TEST_USERS:u};
const calls=[];const json=body=>new Response(JSON.stringify(body),{status:200});
const fetcher=async(input,init)=>{const url=new URL(input);assert.equal(url.origin,root);assert.equal(init.redirect,"error");const name=url.pathname.split("/").at(-1);calls.push(name);if(name==="user")return json({id:u,is_anonymous:false});if(name==="adaptive_session_active")return json(true);if(name==="adaptive_student_overview")return json({synthetic:true});throw Error("unexpected upstream");};
const adapter=(e=env)=>createHostedEdgeAdapter(e,fetcher);
const path="/functions/v1/adaptive-staging-smoke";
const req=(p=path,o=origin,t=token,method="POST")=>new Request(root+p,{method,headers:{origin:o,...(t?{authorization:"Bearer "+t}:{}),"content-type":"application/json"},...(["GET","OPTIONS"].includes(method)?{}:{body:JSON.stringify({action:"studentOverview"})})});
for(const e of [{},{...env,SUPABASE_URL:"https://almlqoxcyzwieuwrgwry.supabase.co"},{...env,ADAPTIVE_STAGING_ENABLED:"false"}])assert.equal((await adapter(e)(req())).status,503);
assert.equal((await adapter()(req("/other"))).status,403);
assert.equal((await adapter()(req(path,"https://akexplained.com"))).status,403);
assert.equal((await adapter()(req(path+"?q=1"))).status,403);
assert.equal((await adapter()(req(path,origin,null))).status,401);
assert.equal(calls.length,0);
const preflight=await adapter()(req(path,origin,null,"OPTIONS"));assert.equal(preflight.status,204);assert.equal(preflight.headers.get("access-control-allow-origin"),origin);
const r=await adapter()(req());assert.equal(r.status,200);assert.equal(r.headers.get("cache-control"),"private, no-store");assert.deepEqual(calls,["user","adaptive_session_active","adaptive_student_overview"]);
console.log("PHASE11_HOSTED_EDGE_ADAPTER_MOCK_OK");

const modernEnv={...env,SUPABASE_ANON_KEY:undefined,SUPABASE_SERVICE_ROLE_KEY:undefined,DENO_DEPLOYMENT_ID:ref+"_synthetic_1",SUPABASE_PUBLISHABLE_KEYS:JSON.stringify({default:"sb_publishable_mock"}),SUPABASE_SECRET_KEYS:JSON.stringify({default:"sb_secret_mock"})};
const modernCalls=[];
const modernFetch=async(input,init)=>{
 const url=new URL(input);assert.equal(url.origin,root);assert.equal(init.redirect,"error");
 const name=url.pathname.split("/").at(-1);
 if(name==="user"){assert.equal(init.headers.apikey,"sb_publishable_mock");assert.equal(init.headers.authorization,"Bearer "+token);}
 else {assert.equal(init.headers.apikey,"sb_secret_mock");assert.equal(init.headers.authorization,undefined);}
 modernCalls.push(name);return json(name==="user"?{id:u,is_anonymous:false}:name==="adaptive_session_active"?true:{synthetic:true});
};
const modernAdapter=createHostedEdgeAdapter(modernEnv,modernFetch);
assert.equal((await modernAdapter(req(path,origin,null,"OPTIONS"))).status,204);
assert.equal((await modernAdapter(req(path,origin,null))).status,401);
assert.equal((await modernAdapter(req())).status,200);
assert.deepEqual(modernCalls,["user","adaptive_session_active","adaptive_student_overview"]);
for(const e of [{...modernEnv,DENO_DEPLOYMENT_ID:undefined},{...modernEnv,DENO_DEPLOYMENT_ID:"almlqoxcyzwieuwrgwry_mock_1"},{...modernEnv,SUPABASE_SECRET_KEYS:'{}'},{...modernEnv,SUPABASE_URL:"https://almlqoxcyzwieuwrgwry.supabase.co"}]){
 assert.equal((await createHostedEdgeAdapter(e,modernFetch)(req())).status,503);
}
assert.equal(modernCalls.length,3);
console.log("PHASE11_HOSTED_MODERN_KEYS_MOCK_OK");
