// Actual local Supabase trusted RPC, two sessions; no production endpoints.
import assert from "node:assert/strict";
import {createHandler,supabaseDependencies} from "./phase3-api.mjs";
import {publicCatalogue,localPublicPublisher} from "./public-bank-resolver.mjs";
const {API_URL,ANON_KEY,SERVICE_ROLE_KEY}=process.env, root=new URL(API_URL).origin;
assert.ok(["localhost","127.0.0.1"].includes(new URL(root).hostname));
async function login(n){
 const r=await fetch(root+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:ANON_KEY,"content-type":"application/json"},body:JSON.stringify({email:"synthetic-"+n+"@example.test",password:"SyntheticTest-2026-Only!"})});
 assert.ok(r.ok);return r.json();
}
const a=await login(2), other=await login(2), foreign=await login(1), owner=a.user.id;
const publish=localPublicPublisher({url:root,serviceKey:SERVICE_ROLE_KEY}), catalogue=publicCatalogue();
const sources=["old-english-set-1","old-english-set-2"], levels=["easy","medium"];
const bodies=sources.map(s=>levels.map(l=>catalogue.get(s+"|"+l).body));
const first=await publish(sources[0],"easy"), second=await publish(sources[1],"easy"), extra=await publish(sources[0],"medium");
async function start(params,status=200,token=SERVICE_ROLE_KEY,key=SERVICE_ROLE_KEY){
 const r=await fetch(root+"/rest/v1/rpc/adaptive_start_selected",{method:"POST",redirect:"error",headers:{apikey:key,authorization:"Bearer "+token,"content-type":"application/json"},body:JSON.stringify(params)});
 if(status===200)assert.equal(r.status,200,await r.clone().text());else assert.equal(r.status,status,await r.clone().text());
 return r.json();
}
const opts={enabled:true,historyEnabled:true,origin:"https://staging.example.test",...supabaseDependencies({url:root,anonKey:ANON_KEY,serviceKey:SERVICE_ROLE_KEY}),preparePublicBank:publish};
async function invoke(auth,body,status=200,h=createHandler(opts)){
 const r=await h(new Request(root+"/adaptive",{method:"POST",headers:{authorization:"Bearer "+auth.access_token,"content-type":"application/json"},body:JSON.stringify(body)}));
 assert.equal(r.status,status,await r.clone().text());return (await r.json()).data;
}
const p={p_user:owner,p_request:crypto.randomUUID(),p_group:sources[0],p_level:"easy",p_layout:"selected",p_sources:[first],p_primary:1,p_count:10,p_minutes:7,p_negative:250,p_public_current:[first]};
const selected=await start(p);
assert.equal(selected.question_count,10);
assert.equal((await start(p)).id,selected.id);
await start({...p,p_count:11},409);
await start({...p,p_request:crypto.randomUUID(),p_negative:200},400);
await start({...p,p_request:crypto.randomUUID(),p_public_current:[]},403);
const show=await invoke(other,{action:"resume",attemptId:selected.id});
assert.deepEqual(show.questions.map(q=>q.id),bodies[0][0].questions.slice(0,10).map(q=>q.id));
assert.equal(show.wrong_milli,250);assert.equal(show.duration_seconds,420);
assert.ok(show.questions.every(q=>Object.keys(q).sort().join(",")==="id,options,question"));
const mixed=await start({...p,p_request:crypto.randomUUID(),p_count:55,p_sources:[first,extra],p_public_current:[first,extra]});
const mixedShow=await invoke(a,{action:"resume",attemptId:mixed.id});
assert.deepEqual(mixedShow.questions.map(q=>q.id),[...bodies[0][0].questions,...bodies[0][1].questions].slice(0,55).map(q=>q.id));
const customParams={...p,p_request:crypto.randomUUID(),p_group:"old-english-custom",p_layout:"custom",p_sources:[first,second],p_primary:2,p_public_current:[first,second],p_count:20,p_minutes:15,p_negative:330};
const custom=await start(customParams);
const saved=await invoke(a,{action:"resume",attemptId:custom.id}), resumed=await invoke(other,{action:"resume",attemptId:custom.id});
assert.deepEqual(saved.questions,resumed.questions);
assert.equal(saved.questions.length,20);
const pool=new Set([...bodies[0][0].questions,...bodies[1][0].questions].map(q=>q.id));
assert.ok(saved.questions.every(q=>pool.has(q.id)));
assert.equal(new Set(saved.questions.map(q=>q.id)).size,20);
assert.equal(saved.wrong_milli,330);assert.equal(saved.duration_seconds,900);
assert.equal((await start(customParams)).id,custom.id);
const n=custom.question_count;
await invoke(a,{action:"save",attemptId:custom.id,expected:0,answers:"2"+"0".repeat(n-1),timingHex:"00000001"+"ffffffff".repeat(n-1),marked:"0".repeat(n),seen:"1"+"0".repeat(n-1)});
assert.equal((await invoke(other,{action:"resume",attemptId:custom.id})).attempt.answers,"2"+"0".repeat(n-1));
const removed=createHandler({...opts,preparePublicBank:async(s,l)=>s===sources[1]?null:publish(s,l)});
await invoke(other,{action:"resume",attemptId:custom.id},403,removed);
await invoke(foreign,{action:"resume",attemptId:custom.id},403);
await start({...customParams,p_request:crypto.randomUUID(),p_group:"other-age-custom"},400);
await start({...customParams,p_request:crypto.randomUUID(),p_sources:[first,first]},400);
const fresh=await start({...customParams,p_request:crypto.randomUUID()});
assert.notEqual(fresh.id,custom.id);assert.equal(fresh.answers,"0".repeat(n));
const completed=await invoke(other,{action:"finish",attemptId:custom.id,expected:1});
assert.equal(completed.answered,1);
assert.equal((await invoke(a,{action:"resume",attemptId:custom.id})).remaining_seconds,0);
const forbidden=await fetch(root+"/rest/v1/rpc/adaptive_start_selected",{method:"POST",headers:{apikey:ANON_KEY,authorization:"Bearer "+a.access_token,"content-type":"application/json"},body:JSON.stringify({...p,p_request:crypto.randomUUID()})});
assert.ok(!forbidden.ok);
console.log("PHASE5_SELECTED_CUSTOM_MANIFEST_OK");
