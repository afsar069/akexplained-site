// Real disposable local Supabase Auth, PostgREST, checked server adapter, actual banks and Chromium.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {createHandler,supabaseDependencies} from "./phase3-api.mjs";
import {localPublicPublisher,combinedPublicCatalogue,notebookPublicExamMap} from "./public-bank-resolver.mjs";
import {instantPermutation} from "./phase7-instant-ui.mjs";
const {API_URL,ANON_KEY,SERVICE_ROLE_KEY,DB_URL}=process.env;
const url=new URL(API_URL),db=new URL(DB_URL);assert.ok(url.protocol==="http:"&&["127.0.0.1","localhost"].includes(url.hostname)&&["127.0.0.1","localhost"].includes(db.hostname));
const root=url.origin,service={apikey:SERVICE_ROLE_KEY,authorization:"Bearer "+SERVICE_ROLE_KEY,"content-type":"application/json"};
async function json(path,headers,body,method="POST"){const r=await fetch(root+path,{method,headers,...(body===undefined?{}:{body:JSON.stringify(body)})});return {ok:r.ok,status:r.status,data:await r.json()};}
async function login(n,create=false){const email="synthetic-p7-"+n+"@example.test",password="SyntheticP7-2026-Only!";if(create)assert.ok((await json("/auth/v1/admin/users",service,{email,password,email_confirm:true})).ok);const r=await json("/auth/v1/token?grant_type=password",{apikey:ANON_KEY,"content-type":"application/json"},{email,password});assert.ok(r.ok);return {id:r.data.user.id,token:r.data.access_token};}
const a=await login(1,true),b=await login(2,true),second=await login(1),ui=await login(3,true),uiSecond=await login(3);
for(const x of [a,b,second,ui,uiSecond])assert.match(x.id,/^[0-9a-f-]{36}$/);
const sql=s=>execFileSync("psql",[DB_URL,"-X","-v","ON_ERROR_STOP=1","-At","-c",s],{encoding:"utf8",stdio:["ignore","pipe","pipe"]});
const catalogue=combinedPublicCatalogue(),byId=new Map([...catalogue.values()].flatMap(x=>x.body.questions.map(q=>[q.id,q])));
const preparePublicBank=localPublicPublisher({url:root,serviceKey:SERVICE_ROLE_KEY,includeInstant:true}),publicExamMap=()=>notebookPublicExamMap(catalogue);
const deps=supabaseDependencies({url:root,anonKey:ANON_KEY,serviceKey:SERVICE_ROLE_KEY});
const flags={enabled:true,historyEnabled:true,selectionEnabled:true,notebookEnabled:true,revisionEnabled:true,instantEnabled:true,...deps,preparePublicBank,publicExamMap};
let handler=createHandler({...flags,origin:"https://staging.example.test"});
async function invoke(account,body,status=200){const r=await handler(new Request(root+"/api",{method:"POST",headers:{authorization:"Bearer "+account.token,"content-type":"application/json"},body:JSON.stringify(body)}));const x=await r.json();assert.equal(r.status,status,"action "+body.action+": "+JSON.stringify(x));return x.data;}
const newId=()=>crypto.randomUUID(),start=(setId,level,count)=>({action:"instantStart",requestId:newId(),setId,level,count});
const daily="iq-age-of-chaucer",ap="iq-up-ap-english-2026";
const req=start(daily,"easy",50),pair=await Promise.all([invoke(a,req),invoke(second,req)]),d=pair[0];
assert.equal(d.id,pair[1].id);assert.equal(d.question_count,50);assert.equal(d.mode,"daily");
await invoke(a,{...req,count:49},409);
const resume=id=>({action:"instantResume",attemptId:id}),data=await invoke(second,resume(d.id));
assert.equal(data.feedback.length,0);assert.ok(data.questions.every(q=>!Object.hasOwn(q,"correct_option_id")&&!Object.hasOwn(q,"correct_slot")&&!Object.hasOwn(q,"explanation")));
const short=data.questions.findIndex(q=>q.options.length===2);assert.ok(short>=0);
const q=data.questions[short],key=byId.get(q.id).correct_option_id+1,wrong=key===1?2:1;
const answer={action:"instantAnswer",attemptId:d.id,expected:d.state_version,index:short+1,slot:wrong};
await invoke(b,answer,403);await invoke(a,{...answer,slot:3},400);
const results=await Promise.all([invoke(a,answer),invoke(second,answer)]);assert.equal(results[0].attempt.state_version,results[1].attempt.state_version);assert.equal(results[0].correct_slot,key);
await invoke(a,{...answer,slot:key},409);
const restored=await invoke(second,resume(d.id));assert.equal(restored.feedback.length,1);assert.equal(restored.feedback[0].selected_slot,wrong);
await invoke(b,resume(d.id),403);
const payload=(attempt,answers)=>({action:"submit",attemptId:attempt.id,expected:attempt.state_version,answers,timingHex:"ffffffff".repeat(attempt.question_count),marked:"0".repeat(attempt.question_count),seen:"1".repeat(attempt.question_count)});
await invoke(a,payload(restored.attempt,"1".repeat(50)),403);
const completed=await invoke(a,{action:"instantFinish",attemptId:d.id,expected:restored.attempt.state_version});
assert.equal(completed.answered,1);assert.equal(completed.correct,0);
const options=await invoke(a,{action:"revisionOptions",attemptId:d.id});assert.equal(options.wrong,1);assert.equal(options.unanswered,49);
const revisionRequest={action:"startRevision",attemptId:d.id,requestId:newId(),criteria:"wrong"};
const rev=await invoke(a,revisionRequest);assert.equal((await invoke(second,revisionRequest)).id,rev.id);assert.equal(rev.question_count,1);
await invoke(a,{...revisionRequest,criteria:"both"},409);await invoke(b,{...revisionRequest,requestId:newId()},403);
const rr=await invoke(second,{action:"resume",attemptId:rev.id});assert.equal(rr.questions[0].id,q.id);assert.equal(rr.questions[0].options.length,2);
await invoke(a,payload(rev,"3"),400);await invoke(a,payload(rev,String(key)));
const improvement=await invoke(a,{action:"revisionImprovement",attemptId:rev.id});assert.equal(improvement.accuracy_gain_pp,100);assert.equal(improvement.corrected_wrong,1);
await invoke(b,{action:"revisionImprovement",attemptId:rev.id},403);
const priorityRequest={action:"startPriority",requestId:newId(),count:1,includeUnanswered:false};
const priority=await invoke(a,priorityRequest);assert.equal(priority.mode,"revision");assert.equal((await invoke(second,priorityRequest)).id,priority.id);
await invoke(a,{...priorityRequest,count:2},409);
const pr=await invoke(a,{action:"resume",attemptId:priority.id});assert.equal(pr.questions[0].id,q.id);
await invoke(a,payload(priority,String(key)));
await invoke(a,{...priorityRequest,requestId:newId()},400);
const apRun=await invoke(a,start(ap,"paper",90));assert.equal(apRun.question_count,90);
const apData=await invoke(a,resume(apRun.id));const apQ=apData.questions[0],apKey=byId.get(apQ.id).correct_option_id+1;
const apAnswer=await invoke(a,{action:"instantAnswer",attemptId:apRun.id,expected:0,index:1,slot:apKey});
await invoke(a,{action:"instantFinish",attemptId:apRun.id,expected:apAnswer.attempt.state_version});
const totals=await invoke(a,{action:"learningTotals"});assert.equal(totals.daily.completed_attempts,2);assert.equal(totals.daily.question_opportunities,140);assert.equal(totals.revision.completed_attempts,2);assert.equal(totals.exam.completed_attempts,0);
const paidSet="local-phase7-paid",paid={setId:paidSet,level:"medium",rev:1,questions:[{id:"local-phase7-paid-q",question:"Synthetic gated revision",options:["Alpha","Beta","Gamma","Delta"],correct_option_id:0}]};
sql("INSERT INTO public.passes VALUES ('"+a.id+"',now()-interval '1 hour',now()+interval '1 day'); INSERT INTO public.mcq_papers(set_id,level,access,status,rev,body) VALUES ('"+paidSet+"','medium','paid','live',1,'"+JSON.stringify(paid).replaceAll("'","''")+"'::jsonb);");
const exam=await invoke(a,{action:"start",requestId:newId(),setId:paidSet,level:"medium",mode:"exam"});
const examResult=await invoke(a,payload(exam,"2"));
const paidRev=await invoke(a,{action:"startRevision",attemptId:exam.id,requestId:newId(),criteria:"wrong"});
sql("UPDATE public.passes SET ends_at=now()-interval '1 minute' WHERE user_id='"+a.id+"'");
await invoke(a,{action:"resume",attemptId:paidRev.id},403);await invoke(a,{action:"startRevision",attemptId:exam.id,requestId:newId(),criteria:"wrong"},403);
assert.equal((await invoke(a,{action:"history",limit:20,beforeTime:null,beforeId:null,setId:paidSet})).items[0].score_milli,examResult.score_milli);
assert.equal((await invoke(a,{action:"learningTotals"})).exam.completed_attempts,1);
const browserHeaders={apikey:ANON_KEY,authorization:"Bearer "+a.token,"content-type":"application/json"};
for(const [fn,p] of [["adaptive_instant_resume",{p_user:a.id,p_id:d.id,p_public_current:[]}],["adaptive_instant_answer",{p_user:a.id,p_id:d.id,p_expected:0,p_index:1,p_slot:1,p_public_current:[]}],["adaptive_revision_improvement",{p_user:a.id,p_id:rev.id}],["adaptive_learning_totals",{p_user:a.id}],["adaptive_priority_start",{p_user:a.id,p_request:newId(),p_count:1,p_include_unanswered:false,p_public_current:[]}]]){
 assert.ok(!(await json("/rest/v1/rpc/"+fn,browserHeaders,p)).ok,"direct browser RPC exposed "+fn);
}
assert.equal((await json("/rest/v1/adaptive_attempts?select=id&user_id=eq."+a.id,{apikey:ANON_KEY,authorization:"Bearer "+b.token},undefined,"GET")).data.length,0);
const sessionId=JSON.parse(Buffer.from(second.token.split(".")[1],"base64url")).session_id;assert.match(sessionId,/^[0-9a-f-]{36}$/);
sql("DELETE FROM auth.sessions WHERE id='"+sessionId+"'");
await invoke(second,{action:"learningTotals"},401);await invoke(a,{action:"learningTotals"});
console.log("PHASE7_REAL_AUTH_REST_SECURITY_OK");
let base,legacyLoads=0;const trace=[];
const files={"/assets/instant.js":"_site/assets/instant.js","/assets/site.css":"_site/assets/site.css","/assets/cbt.js":"_site/assets/cbt.js","/phase7-instant-ui.mjs":"tools/adaptive-tracking/phase7-instant-ui.mjs","/phase5-client.mjs":"tools/adaptive-tracking/phase5-client.mjs","/phase5-staging-auth.mjs":"tools/adaptive-tracking/phase5-staging-auth.mjs","/attempt-revision-test/":"tools/adaptive-tracking/phase7-revision-page.html"};
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,base);
 if(u.pathname==="/api"){let body="";for await(const x of req)body+=x;const p=JSON.parse(body),out=await handler(new Request(base+"/api",{method:"POST",headers:req.headers,body}));trace.push({action:p.action,status:out.status});res.writeHead(out.status,Object.fromEntries(out.headers));res.end(await out.text());return;}
 if(u.pathname==="/daily/"||u.pathname==="/ap/"){
  const raw=await readFile(u.pathname==="/daily/"?"_site/quizzes/daily/anglo-saxon/index.html":"_site/exams/state-psc/up-assistant-professor/english-pyq-2026/index.html","utf8");
  const s=raw.indexOf('<div class="iq-main" data-iq'),end=raw.indexOf('id="iqRMissed"',s);if(s<0||end<0)throw Error("markup missing");
  const html=raw.slice(s,raw.indexOf("</section>",end)+10).replace("data-iq data-bank","data-iq data-adaptive-instant-staging data-bank");
  res.writeHead(200,{"content-type":"text/html"});res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/assets/site.css"></head><body>'+html+'</div><script src="/assets/instant.js"></script></body></html>');return;
 }
 if(/^\/assets\/instant\/anglo-saxon-(easy|hard)\.json$/.test(u.pathname)){legacyLoads++;res.writeHead(200,{"content-type":"application/json"});res.end(await readFile("_site"+u.pathname));return;}
 const path=files[u.pathname];if(!path){res.writeHead(404);res.end();return;}res.writeHead(200,{"content-type":path.endsWith(".html")?"text/html":path.endsWith(".css")?"text/css":"text/javascript","cache-control":"no-store"});res.end(await readFile(path));
}catch{res.writeHead(500);res.end("local test error");}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));base="http://127.0.0.1:"+server.address().port;handler=createHandler({...flags,origin:base});
const browser=await chromium.launch({headless:true});
async function page(account,width){const p=await browser.newPage({viewport:{width,height:850}});await p.route("**/*",r=>r.request().url().startsWith(base+"/")?r.continue():r.abort());await p.addInitScript(({account})=>{
 let active=account?{user:{id:account.id},access_token:account.token}:null;const listeners=[];
 const auth={configured:true,session:async()=>active,client:{auth:{onAuthStateChange(cb){listeners.push(cb);return {data:{subscription:{unsubscribe(){}}}};}}}};
 window.__logout=()=>{active=null;listeners.forEach(cb=>cb("SIGNED_OUT",null));};
 const gate={enabled:true,async createClient(){const {stagingGate}=await import("/phase5-staging-auth.mjs");return stagingGate({auth,endpoint:"/api",onAccountChange:()=>{const r=document.querySelector("[data-iq],[data-cbt]");r?.dispatchEvent(new Event(r.hasAttribute("data-iq")?"instant-account-change":"notebook-account-change"));}}).createClient();}};
 window.akInstantStaging=gate;window.akAdaptiveStaging=gate;window.__legacyWrites=0;window.akTrack={record(){window.__legacyWrites++},recordRun(){window.__legacyWrites++},recordMany(){window.__legacyWrites++}};
 },{account});return p;}
try{
 const p=await page(ui,375);await p.goto(base+"/daily/");await p.locator("#iqStart").click();await p.locator(".iq-opt").first().waitFor();assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.equal(legacyLoads,0);
 const stem=await p.locator("#iqQ").textContent(),source=[...catalogue.values()].find(x=>x.id==="iq-anglo-saxon"&&x.level==="easy").body.questions.find(q=>q.question===stem);assert.ok(source);
 const wrongSlot=(source.correct_option_id+1)%source.options.length;
 await p.locator(".iq-opt").filter({hasText:source.options[wrongSlot]}).first().click();await p.getByText("Not quite",{exact:true}).waitFor();
 assert.equal(await p.evaluate(()=>window.__legacyWrites),0);
 const dsk=await page(uiSecond,1280);await dsk.goto(base+"/daily/");await dsk.locator("#iqResumeGo").click();await dsk.locator(".iq-opt").first().waitFor();await dsk.locator("#iqStop").click();await dsk.locator("#iqResult").waitFor();assert.equal(await dsk.locator("#iqRRight").textContent(),"0");
 await dsk.getByRole("button",{name:"Practise wrong and unanswered"}).click();await dsk.waitForURL("**/attempt-revision-test/?attempt=*");await dsk.locator("#cbtQ").waitFor();
 await dsk.locator("#cbtOpts label.cbt-opt").first().click();await dsk.getByText("Saved to your account.",{exact:true}).waitFor();await dsk.getByRole("button",{name:"Submit the test"}).click();await dsk.getByRole("button",{name:"Submit test",exact:true}).click();await dsk.getByText("Your Revision Score Board").waitFor();await dsk.getByText("Your improvement",{exact:true}).waitFor();await dsk.getByText("Same questions only; not a change in your overall exam score or rank.",{exact:true}).waitFor();
 assert.equal(await dsk.evaluate(()=>window.__legacyWrites),0);
 const foreign=await page(b,375);await foreign.goto(dsk.url());await foreign.getByText("This attempt could not be opened.",{exact:false}).waitFor();
 const apPage=await page(ui,375);await apPage.goto(base+"/ap/");await apPage.locator("#iqStart").click();await apPage.locator(".iq-opt").first().waitFor();await apPage.evaluate(()=>window.__logout());await apPage.getByText("Your account changed. Log in again.").waitFor();assert.equal(await apPage.locator("#iqQ").count(),0);
 const guest=await page(null,375);await guest.goto(base+"/daily/");await guest.locator("#iqStart").click();await guest.locator(".iq-opt").first().waitFor();assert.ok(legacyLoads>=2);await guest.locator(".iq-opt").first().click();await guest.locator("#iqFb").waitFor();
 assert.ok(trace.some(x=>x.action==="instantAnswer"&&x.status===200)&&trace.some(x=>x.action==="revisionImprovement"&&x.status===200));
 console.log("PHASE7_REAL_LOCAL_BROWSER_OK");
}finally{await browser.close();await new Promise(r=>server.close(r));}
