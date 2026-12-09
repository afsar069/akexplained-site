// Real local Supabase Auth/PostgREST notebook acceptance. Synthetic accounts only.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {createHandler,supabaseDependencies} from "./phase3-api.mjs";
import {localPublicPublisher,notebookPublicExamMap,publicCatalogue,resolvePublicBank} from "./public-bank-resolver.mjs";
const {API_URL,ANON_KEY,SERVICE_ROLE_KEY,DB_URL}=process.env;
const url=new URL(API_URL),db=new URL(DB_URL);
assert.ok(url.protocol==="http:"&&["127.0.0.1","localhost"].includes(url.hostname)&&["127.0.0.1","localhost"].includes(db.hostname));
const root=url.origin;
const service={apikey:SERVICE_ROLE_KEY,authorization:"Bearer "+SERVICE_ROLE_KEY,"content-type":"application/json"};
const json=async(path,headers,body,method="POST")=>{const r=await fetch(root+path,{method,headers,...(body===undefined?{}:{body:JSON.stringify(body)})});return {status:r.status,ok:r.ok,data:await r.json()};};
async function login(n,create=false){
 const email="synthetic-notebook-"+n+"@example.test",password="SyntheticNotebook-2026-Only!";
 if(create){const r=await json("/auth/v1/admin/users",service,{email,password,email_confirm:true});assert.ok(r.ok,"local notebook account creation failed");}
 const r=await json("/auth/v1/token?grant_type=password",{apikey:ANON_KEY,"content-type":"application/json"},{email,password});
 assert.ok(r.ok,"local notebook login failed");return {id:r.data.user.id,token:r.data.access_token};
}
const a=await login(1,true),b=await login(2,true),second=await login(1);
assert.match(a.id,/^[0-9a-f-]{36}$/);assert.match(b.id,/^[0-9a-f-]{36}$/);
function sql(s){return execFileSync("psql",[DB_URL,"-X","-v","ON_ERROR_STOP=1","-At","-c",s],{encoding:"utf8",stdio:["ignore","pipe","pipe"]});}
const paidSet="local-notebook-paid";
const paidBody={setId:paidSet,level:"medium",rev:1,questions:[{id:"local-notebook-paid-q1",question:"Synthetic protected question stem",options:["Alpha","Beta","Gamma","Delta"],correct_option_id:0,explanation:"Synthetic protected explanation",topicId:"bede",periodId:"old-english"}]};
sql("INSERT INTO public.passes VALUES ('"+a.id+"',now()-interval '1 hour',now()+interval '1 day'); INSERT INTO public.paper_catalog VALUES ('"+paidSet+"','pgt'); INSERT INTO public.mcq_papers(set_id,level,access,status,rev,body) VALUES ('"+paidSet+"','medium','paid','live',1,'"+JSON.stringify(paidBody).replaceAll("'","''")+"'::jsonb);");
const deps=supabaseDependencies({url:root,anonKey:ANON_KEY,serviceKey:SERVICE_ROLE_KEY}),preparePublicBank=localPublicPublisher({url:root,serviceKey:SERVICE_ROLE_KEY}),publicExamMap=()=>notebookPublicExamMap();
let handler=createHandler({enabled:true,historyEnabled:true,selectionEnabled:true,notebookEnabled:true,origin:"https://staging.example.test",...deps,preparePublicBank,publicExamMap});
async function invoke(account,body,status=200){
 const r=await handler(new Request(root+"/api",{method:"POST",headers:{authorization:"Bearer "+account.token,"content-type":"application/json"},body:JSON.stringify(body)}));
 const value=await r.json();assert.equal(r.status,status,"action "+body.action+": "+JSON.stringify(value));return value.data;
}
const list=(account,extra={})=>invoke(account,{action:"notebook",source:null,state:"active",after:null,limit:20,topic:null,period:null,writer:null,untagged:false,exam:null,...extra});
const canon=resolvePublicBank(publicCatalogue(),"up-pgt-mock-test-1","all");
assert.ok(canon);const q=canon.p_body.questions[0],freeId=q.id,paidId=paidBody.questions[0].id;
assert.equal(typeof freeId,"string");assert.ok(Number.isInteger(q.correct_option_id));
const makeStart=(setId,level)=>({action:"start",requestId:crypto.randomUUID(),setId,level,mode:"exam"});
const free=await invoke(a,makeStart("up-pgt-mock-test-1","all")),paid=await invoke(a,makeStart(paidSet,"medium"));
const wrong=(correct)=>String(((correct+1)%4)+1);
function payload(attempt,answers){const n=attempt.question_count;return {action:"submit",attemptId:attempt.id,expected:attempt.state_version,answers,timingHex:"00000000".repeat(n),marked:"0".repeat(n),seen:"1".repeat(n)};}
const freeResult=await invoke(a,payload(free,wrong(q.correct_option_id)+"0".repeat(free.question_count-1)));
const paidResult=await invoke(a,payload(paid,"2"));
assert.equal(freeResult.correct,0);assert.equal(paidResult.correct,0);
const ref=await invoke(a,{action:"notebookReference"});assert.ok(ref.taxonomy.length>1000);assert.ok(ref.taxonomy.some(x=>x.id==="bede"&&x.kind==="writer"));assert.ok(ref.exams.some(x=>x.id==="pgt"));
const initial=await list(a);assert.equal(initial.items.length,2);assert.ok(initial.items.every(x=>x.wrong_count===1&&!x.mastered));
assert.equal((await list(a,{exam:"pgt"})).items.length,2);assert.equal((await list(a,{writer:"bede",source:paidSet})).items.length,1);
assert.equal((await list(b)).items.length,0);assert.ok(initial.items.every(x=>!Object.hasOwn(x,"question")&&!Object.hasOwn(x,"correct_slot")));
const preview={action:"notebookPreview",stableId:paidId};
const shown=await invoke(a,preview);assert.deepEqual(Object.keys(shown).sort(),["question","stable_id"]);assert.equal(shown.question,paidBody.questions[0].question);
await invoke(b,preview,403);await invoke(a,{...preview,ownerId:b.id},400);
await invoke(a,{action:"notebookSet",stableId:paidId,operation:"remove"});await invoke(a,preview,403);assert.equal((await list(a,{state:"removed"})).items.length,1);
await invoke(a,{action:"notebookSet",stableId:paidId,operation:"restore"});assert.equal((await list(a)).items.length,2);
await invoke(b,{action:"notebookSet",stableId:paidId,operation:"remove"},403);
const request={action:"notebookRetry",requestId:crypto.randomUUID(),items:[paidId,freeId]};
const concurrent=await Promise.all([invoke(a,request),invoke(a,request)]);const revision=concurrent[0];
assert.equal(revision.id,concurrent[1].id);assert.equal(revision.mode,"revision");
await invoke(a,{...request,items:[freeId,paidId]},409);await invoke(b,{...request,requestId:crypto.randomUUID()},403);
const resumed=await invoke(second,{action:"resume",attemptId:revision.id});
assert.deepEqual(resumed.questions.map(x=>x.id),[paidId,freeId]);
assert.ok(resumed.questions.every(x=>!Object.hasOwn(x,"correct_slot")&&!Object.hasOwn(x,"correct_option_id")&&!Object.hasOwn(x,"explanation")));
await invoke(b,{action:"resume",attemptId:revision.id},403);
const correct="1"+String(q.correct_option_id+1);
await invoke(a,payload(revision,correct));
const afterOne=await list(a);assert.ok(afterOne.items.every(x=>x.revision_correct_count===1&&!x.mastered));
const rev2=await invoke(second,{...request,requestId:crypto.randomUUID()});await invoke(second,payload(rev2,correct));
assert.equal((await list(a)).items.length,0);assert.equal((await list(a,{state:"mastered"})).items.length,2);
const rev3=await invoke(a,{...request,requestId:crypto.randomUUID()});await invoke(a,payload(rev3,"2"+wrong(q.correct_option_id)));
assert.equal((await list(a,{state:"repeated"})).items.length,2);assert.ok((await list(a)).items.every(x=>!x.mastered));
assert.equal((await invoke(a,{action:"history",limit:20,beforeTime:null,beforeId:null,setId:paidSet})).items[0].score_milli,paidResult.score_milli);
sql("UPDATE public.mcq_papers SET status='draft' WHERE set_id='"+paidSet+"'");
await invoke(a,preview,403);await invoke(a,{action:"review",attemptId:revision.id},403);await invoke(a,request,403);
sql("UPDATE public.mcq_papers SET status='live' WHERE set_id='"+paidSet+"'; UPDATE public.passes SET ends_at=now()-interval '1 minute' WHERE user_id='"+a.id+"'");
await invoke(a,preview,403);await invoke(a,{action:"resume",attemptId:revision.id},403);await invoke(a,{...request,requestId:crypto.randomUUID()},403);
assert.equal((await list(a)).items.length,2,"expired entitlement should preserve history metadata");
sql("UPDATE public.passes SET ends_at=now()+interval '1 day' WHERE user_id='"+a.id+"'");
await invoke(a,preview);
const browserHeaders={apikey:ANON_KEY,authorization:"Bearer "+a.token,"content-type":"application/json"};
for(const [fn,p] of [["adaptive_notebook_reference",{p_user:a.id}],["adaptive_notebook_preview",{p_user:a.id,p_stable:paidId,p_public_current:[]}],["adaptive_notebook_retry",{p_user:a.id,p_request:crypto.randomUUID(),p_items:[paidId],p_public_current:[]}]]){
 const r=await json("/rest/v1/rpc/"+fn,browserHeaders,p);assert.ok(!r.ok,"direct browser RPC exposed "+fn);
}
const foreignRows=await json("/rest/v1/adaptive_attempts?select=id&user_id=eq."+a.id,{apikey:ANON_KEY,authorization:"Bearer "+b.token},undefined,"GET");
assert.ok(foreignRows.ok);assert.equal(foreignRows.data.length,0);
await invoke({token:"invalid.synthetic.token"},{action:"notebookReference"},401);
const legacy=await invoke(a,{action:"notebookLegacy",after:null,limit:20});assert.equal(legacy.items.length,0);
console.log("PHASE6_REAL_AUTH_REST_SECURITY_OK");
let base;
const files={"/phase6-notebook-ui.mjs":"tools/adaptive-tracking/phase6-notebook-ui.mjs","/phase6-notebook.css":"tools/adaptive-tracking/phase6-notebook.css","/phase5-client.mjs":"tools/adaptive-tracking/phase5-client.mjs","/phase5-staging-auth.mjs":"tools/adaptive-tracking/phase5-staging-auth.mjs","/assets/site.css":"_site/assets/site.css","/assets/cbt.js":"_site/assets/cbt.js","/notebook/":"tools/adaptive-tracking/phase6-notebook-page.html"};
const trace=[];
const server=createServer(async(req,res)=>{
 try{const u=new URL(req.url,base);
 if(u.pathname==="/api"){
   let raw="";for await(const chunk of req){raw+=chunk;if(raw.length>120000){res.writeHead(413);res.end();return;}}
   const p=JSON.parse(raw),r=await handler(new Request(base+"/api",{method:"POST",headers:req.headers,body:raw}));
   trace.push({action:p.action,status:r.status});const data=await r.text();res.writeHead(r.status,Object.fromEntries(r.headers));res.end(data);return;
 }
 if(u.pathname==="/notebook-test/"){res.writeHead(200,{"content-type":"text/html"});res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/assets/site.css"></head><body><main class="wrap cbt-body" data-cbt data-adaptive-staging data-notebook-revision data-set="notebook-revision" data-back="/notebook/"></main><script src="/assets/cbt.js"></script></body></html>');return;}
 const file=files[u.pathname];if(!file){res.writeHead(404);res.end();return;}res.writeHead(200,{"content-type":file.endsWith(".html")?"text/html":file.endsWith(".css")?"text/css":"text/javascript","cache-control":"no-store"});res.end(await readFile(file));
 }catch{res.writeHead(500);res.end("local test error");}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));base="http://127.0.0.1:"+server.address().port;
handler=createHandler({enabled:true,historyEnabled:true,selectionEnabled:true,notebookEnabled:true,origin:base,...deps,preparePublicBank,publicExamMap});
const browser=await chromium.launch({headless:true});
async function page(account,width){
 const p=await browser.newPage({viewport:{width,height:820}});await p.route("**/*",r=>r.request().url().startsWith(base+"/")?r.continue():r.abort());
 await p.addInitScript(({account})=>{
 let active=account?{user:{id:account.id},access_token:account.token}:null;const listeners=[];
 const auth={configured:true,session:async()=>active,client:{auth:{onAuthStateChange(cb){listeners.push(cb);return {data:{subscription:{unsubscribe(){}}}};}}}};
 window.__logout=()=>{active=null;listeners.forEach(cb=>cb("SIGNED_OUT",null));};
 const gate={enabled:true,async createClient(){const {stagingGate}=await import("/phase5-staging-auth.mjs");return stagingGate({auth,endpoint:"/api",onAccountChange:()=>document.querySelector("[data-notebook],[data-cbt]")?.dispatchEvent(new Event("notebook-account-change"))}).createClient();}};
 window.akAdaptiveStaging=gate;window.akNotebookStaging={gate};window.__legacyWrites=0;window.akTrack={recordMany(){window.__legacyWrites++},recordRun(){window.__legacyWrites++}};
 },{account});return p;
}
try{
 const p=await page(a,375);await p.goto(base+"/notebook/");await p.getByText("2 question(s) shown.").waitFor();assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.getByLabel("Writer",{exact:true}).selectOption("bede");await p.getByText("1 question(s) shown.").waitFor();await p.getByRole("button",{name:"Preview",exact:true}).click();await p.getByText(paidBody.questions[0].question,{exact:true}).waitFor();
 assert.equal(await p.getByText(paidBody.questions[0].explanation,{exact:true}).count(),0);
 await p.getByRole("button",{name:"Retry",exact:true}).click();await p.waitForURL("**/notebook-test/?attempt=*");await p.locator("#cbtQ").waitFor();assert.equal(await p.locator("#cbtQ").textContent(),paidBody.questions[0].question);
 await p.locator("#cbtOpts label.cbt-opt").first().click();await p.getByText("Saved to your account.",{exact:true}).waitFor();
 const attemptUrl=p.url();const d=await page(second,1280);await d.goto(attemptUrl);await d.locator("#cbtQ").waitFor();assert.ok(await d.locator('input[name="opt"][value="0"]').isChecked());
 await d.getByRole("button",{name:"Submit the test"}).click();await d.getByRole("button",{name:"Submit test",exact:true}).click();await d.getByText("Result saved to your account.",{exact:true}).waitFor();assert.equal(await d.evaluate(()=>window.__legacyWrites),0);
 const outsider=await page(b,375);await outsider.goto(attemptUrl);await outsider.getByText("This attempt could not be opened.",{exact:false}).waitFor();assert.equal(await outsider.locator("#cbtQ").count(),0);
 const guest=await page(null,375);await guest.goto(base+"/notebook/");await guest.getByText("Log in to open your Mistake Notebook.").waitFor();
 await d.goto(base+"/notebook/");await d.getByText("2 question(s) shown.").waitFor();await d.evaluate(()=>window.__logout());await d.getByText("Your account changed. Log in again.").waitFor();assert.equal(await d.locator(".nb-card").count(),0);
 assert.ok(trace.some(x=>x.action==="notebookReference"&&x.status===200)&&trace.some(x=>x.action==="notebookPreview"&&x.status===200)&&trace.some(x=>x.action==="submit"&&x.status===200));
 console.log("PHASE6_REAL_LOCAL_NOTEBOOK_BROWSER_OK");
}finally{await browser.close();await new Promise(r=>server.close(r));}
