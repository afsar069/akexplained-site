// Disposable local Auth + REST. The browser never supplies bank IDs or keys.
import assert from "node:assert/strict";
import {createHandler,supabaseDependencies} from "./phase3-api.mjs";
import {localPublicPublisher} from "./public-bank-resolver.mjs";
const {API_URL,ANON_KEY,SERVICE_ROLE_KEY}=process.env,root=new URL(API_URL).origin;
assert.ok(["127.0.0.1","localhost"].includes(new URL(root).hostname));
async function login(n){
 const r=await fetch(root+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:ANON_KEY,"content-type":"application/json"},body:JSON.stringify({email:"synthetic-"+n+"@example.test",password:"SyntheticTest-2026-Only!"})});
 assert.ok(r.ok);return r.json();
}
const a=await login(2),b=await login(2),foreign=await login(1);
const publish=localPublicPublisher({url:root,serviceKey:SERVICE_ROLE_KEY});
const opts={enabled:true,historyEnabled:true,selectionEnabled:true,origin:"https://staging.example.test",...supabaseDependencies({url:root,anonKey:ANON_KEY,serviceKey:SERVICE_ROLE_KEY}),preparePublicBank:publish};
const handler=createHandler(opts);
async function invoke(auth,body,status=200,h=handler){
 const r=await h(new Request(root+"/adaptive",{method:"POST",headers:{authorization:"Bearer "+auth.access_token,"content-type":"application/json"},body:JSON.stringify(body)}));
 assert.equal(r.status,status,await r.clone().text());return (await r.json()).data;
}
const plan={action:"startSelection",requestId:crypto.randomUUID(),setId:"old-english-custom",level:"easy",layout:"custom",sources:[{setId:"old-english-set-1",level:"easy"},{setId:"old-english-set-2",level:"easy"}],primaryCount:2,count:20,minutes:15,negativeMilli:250};
await invoke(a,plan,503,createHandler({...opts,selectionEnabled:false}));
await invoke(a,{...plan,bankVersionId:1},400);
await invoke(a,{...plan,sources:[{setId:"old-english-set-1",level:"easy",id:1}]},400);
const attempt=await invoke(a,plan),id=attempt.id,n=attempt.question_count;
assert.equal((await invoke(b,plan)).id,id);
await invoke(a,{...plan,count:21},409);
const save={action:"save",attemptId:id,expected:0,answers:"1"+"0".repeat(n-1),timingHex:"00000001"+"ffffffff".repeat(n-1),marked:"0".repeat(n),seen:"1"+"0".repeat(n-1)};
const removed=createHandler({...opts,preparePublicBank:async(s,l)=>s==="old-english-set-2"?null:publish(s,l)});
await invoke(a,plan,403,removed);
await invoke(a,save,403,removed);
await invoke(a,{...save,action:"submit"},403,removed);
await invoke(a,{action:"finish",attemptId:id,expected:0},403,removed);
await invoke(foreign,save,403);
await invoke(a,save);
const restored=await invoke(b,{action:"resume",attemptId:id});
assert.equal(restored.attempt.answers,save.answers);
await invoke(b,{action:"review",attemptId:id},403);
const done=await invoke(b,{action:"finish",attemptId:id,expected:1});
assert.equal(done.answered,1);
const review=await invoke(a,{action:"review",attemptId:id});
assert.equal(review.length,n);
await invoke(a,{action:"review",attemptId:id},403,removed);
await invoke(foreign,{action:"review",attemptId:id},403);
const r=await fetch(root+"/rest/v1/rpc/adaptive_checked_action",{method:"POST",headers:{apikey:ANON_KEY,authorization:"Bearer "+a.access_token,"content-type":"application/json"},body:JSON.stringify({p_user:a.user.id,p_id:id,p_action:"review",p_public_current:[]})});
assert.ok(!r.ok);
console.log("PHASE5_SECURE_SELECTION_ACTIONS_OK");
