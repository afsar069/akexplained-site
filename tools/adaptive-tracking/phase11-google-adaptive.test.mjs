// Browser client control-flow test only; does not replace hosted Auth acceptance.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createContext,runInContext} from "node:vm";
import {randomUUID} from "node:crypto";
const html=readFileSync(new URL("./phase11-google-smoke.html",import.meta.url),"utf8");
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const tail='init().catch(()=>say("BLOCKED: staging client initialization failed."));';
assert.ok(script.includes(tail));
const root="https://zxzdcrteovjcixpluuyc.supabase.co";
const origin="https://feature-adaptive-tracking-en.akexplained.pages.dev";
const elements=new Map(["status","login","logout","adaptive","existing","isolation"].map(id=>[id,{disabled:true,textContent:"",value:""}]));
const store=new Map(),sessions=new Map(),attempts=new Map(),requests=new Map();
let disabled=false;
const respond=(status,data)=>new Response(JSON.stringify({data}),{status,headers:{"content-type":"application/json","cache-control":"private, no-store"}});
const fakeFetch=async(url,options)=>{
 assert.equal(new URL(url).origin,root);
 assert.equal(options.redirect,"error");
 const token=options.headers.authorization?.replace(/^Bearer /,"");
 const body=JSON.parse(options.body);
 const user=sessions.get(token);
 if(url.endsWith("/rest/v1/rpc/adaptive_review"))return respond(403,null);
 assert.ok(url.endsWith("/functions/v1/adaptive-staging-smoke"));
 if(disabled)return respond(503,null);
 if(!user)return respond(401,null);
 if(body.action==="rankingPreview")return respond(503,null);
 if(body.action==="studentOverview")return respond(200,{});
 if(body.action==="history")return respond(200,{items:[...attempts.values()].filter(a=>a.user===user&&a.done).map(a=>({id:a.id,question_count:2,completed_at:"synthetic"}))});
 if(body.action==="start"){
  const key=user+":"+body.requestId;
  if(!requests.has(key)){const id=randomUUID();requests.set(key,id);attempts.set(id,{id,user,question_count:2,state_version:0});}
  const a=attempts.get(requests.get(key));return respond(200,{id:a.id,question_count:2,state_version:a.state_version});
 }
 const a=attempts.get(body.attemptId);
 if(!a||a.user!==user)return respond(403,null);
 if(body.action==="resume")return respond(200,{questions:[{id:"q1"},{id:"q2"}]});
 if(body.action==="save"){assert.equal(body.expected,a.state_version);a.state_version++;return respond(200,{state_version:a.state_version});}
 if(body.action==="submit"){if(!a.done){assert.equal(body.expected,a.state_version);a.done=true;}return respond(200,{id:a.id,correct:1,answered:1,score_milli:1000});}
 if(body.action==="review")return respond(200,[{id:"q1"},{id:"q2"}]);
 throw Error("unexpected action "+body.action);
};
const context=createContext({document:{getElementById:id=>elements.get(id)},location:{origin,pathname:"/staging-smoke/google/"},navigator:{serviceWorker:{controller:null}},sessionStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},crypto:{randomUUID},fetch:fakeFetch,AbortSignal,URL,URLSearchParams,console});
runInContext(script.replace(tail,"")+"\nglobalThis.testRun=runAdaptive;globalThis.testIsolation=runIsolation;",context);
function clientFor(id,token){
 sessions.set(token,id);
 const user={id,identities:[{provider:"google"}]};
 return {auth:{getSession:async()=>({data:{session:sessions.has(token)?{access_token:token,user}:null}}),getUser:async()=>({data:{user}}),signOut:async()=>{sessions.delete(token);return {error:null};}}};
}
const status=()=>elements.get("status").textContent;
const first="google-mock-a",second="google-mock-b";
await context.testRun(clientFor(first,"mock-token-1"));
assert.match(status(),/PHASE11_GOOGLE_ADAPTIVE_FIRST_OK/);
assert.equal(attempts.size,1);assert.equal(sessions.size,0);assert.equal(store.size,1);
assert.ok([...store.values()].every(v=>/^[0-9a-f-]{36}$/.test(v)));
await context.testRun(clientFor(first,"mock-token-same"));
assert.match(status(),/FAILED:/);assert.doesNotMatch(status(),/PHASE11_HOSTED_GOOGLE_ADAPTIVE_BROWSER_OK/);
assert.equal(attempts.size,1);assert.equal(store.size,1);
await context.testRun(clientFor(second,"mock-token-2"));
assert.match(status(),/First account's attempt and review denied to second account/);
assert.match(status(),/Revoked Google session denied/);
assert.match(status(),/PHASE11_HOSTED_GOOGLE_ADAPTIVE_BROWSER_OK/);
assert.equal(attempts.size,2);assert.equal(store.size,0);assert.equal(sessions.size,0);
const pair=[...attempts.keys()].join(",");
for(const [i,id] of [first,second].entries()){
 elements.get("existing").value=pair;
 await context.testIsolation(clientFor(id,"mock-isolation-"+i));
 assert.match(status(),/PHASE11_GOOGLE_EXISTING_ATTEMPT_ISOLATION_OK/);
 assert.ok(status().includes("review allowed ("+(i+1)+")"));
 assert.match(status(),/Other account resume and review both denied/);
 assert.equal(attempts.size,2);assert.equal(sessions.size,0);assert.equal(store.size,0);
}
elements.get("existing").value=[...attempts.keys()][0]+","+randomUUID();
await context.testIsolation(clientFor(second,"mock-wrong-pair"));
assert.match(status(),/FAILED:/);assert.doesNotMatch(status(),/PHASE11_GOOGLE_EXISTING_ATTEMPT_ISOLATION_OK/);
assert.equal(attempts.size,2);assert.equal(sessions.size,0);
console.log("PHASE11_GOOGLE_EXISTING_ATTEMPT_ISOLATION_MOCK_OK");
disabled=true;
await context.testRun(clientFor(first,"mock-token-disabled"));
assert.match(status(),/FAILED:/);assert.equal(attempts.size,2);assert.equal(sessions.size,0);
assert.doesNotMatch(status(),/mock-token/);
console.log("PHASE11_GOOGLE_ADAPTIVE_CLIENT_MOCK_OK");
