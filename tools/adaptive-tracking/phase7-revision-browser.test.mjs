// Real Chromium, actual adapter/client/CBT. Synthetic Auth and RPC, not hosted.
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {createHandler} from "./phase3-api.mjs";
const u="71000000-0000-0000-0000-000000000001",v="71000000-0000-0000-0000-000000000002",parent="71000000-0000-0000-0000-000000000003",perfect="71000000-0000-0000-0000-000000000004",token="synthetic.valid.token",other="synthetic.other.token";
const bank="p7-free",source=[{setId:bank,level:"medium"}];
const qs=[{id:"wrong",question:"Synthetic wrong question",options:["A","B","C","D"]},{id:"skip",question:"Synthetic skipped question",options:["A","B","C","D"]},{id:"right",question:"Synthetic correct question",options:["A","B","C","D"]}];
const now=new Date().toISOString();
function attempt(id,set_id,mode,items,answers,done,request_id=parent){return {id,user_id:u,request_id,set_id,mode,question_count:items.length,state_version:0,answers,timing:"\\x"+"ffffffff".repeat(items.length),marked:"0".repeat(items.length),seen:"1".repeat(items.length),started_at:now,deadline:new Date(Date.now()+600000).toISOString(),completed_at:done?now:null,correct:done?answers.split("").filter(x=>x==="1").length:null,answered:done?answers.split("").filter(x=>x!=="0").length:null,score_milli:done?1000:null};}
const records=new Map([[parent,{a:attempt(parent,bank,"exam",qs,"201",true),q:qs}],[perfect,{a:attempt(perfect,bank,"exam",qs,"111",true),q:qs}]]);
let base,handler,lost=false,delay=false,deny=false,legacyLoads=0,seq=10,releaseOptions=null,optionsEntered=null;
const starts=[],trace=[],requests=new Map();
const rpc=async(fn,p)=>{
 trace.push({fn,p});
 const a=records.get(p.p_id);
 if(fn==="adaptive_attempt_locator")return {data:a&&p.p_user===u?{sources:source}:null};
 if(fn==="adaptive_history")return {data:{items:[...records.values()].filter(x=>x.a.user_id===p.p_user&&x.a.set_id===p.p_set).map(x=>({...x.a,status:x.a.completed_at?"completed":"in_progress"})),next_cursor:null}};
 if(fn==="adaptive_resume")return {data:{attempt:a.a,questions:a.q,status:a.a.completed_at?"completed":"in_progress",remaining_seconds:120,wrong_milli:0,correct_milli:1000,level:"medium"}};
 if(fn==="adaptive_revision_improvement"){
   if(!a||p.p_user!==u)return {error:{code:"42501"}};
   return {data:{attempt_id:a.a.id,parent_attempt_id:parent,criteria:"both",comparable:true,matched_questions:2,before_correct:0,after_correct:1,baseline_wrong:1,baseline_unanswered:1,corrected_wrong:1,attempted_previous_skips:0,corrected_previous_skips:0,remaining_wrong:0,remaining_unanswered:1,regressed_correct:0,before_accuracy_pct:0,after_accuracy_pct:50,accuracy_gain_pp:50}};
 }
 if(fn==="adaptive_attempt_revision_options"){
   if(delay)await new Promise(r=>{const timer=setTimeout(r,15000);releaseOptions=()=>{clearTimeout(timer);r();};optionsEntered?.();});
   if(deny)return {error:{code:"42501"}};
   const wrong=a.a.answers.split("").filter(x=>x!=="0"&&x!=="1").length,unanswered=a.a.answers.split("").filter(x=>x==="0").length;
   return {data:{attempt_id:a.a.id,wrong,unanswered,both:wrong+unanswered,max_questions:1000}};
 }
 if(fn==="adaptive_attempt_revision"){
   starts.push({...p});
   if(deny)return {error:{code:"42501"}};
   let r=requests.get(p.p_request);
   if(!r){const items=a.q.filter((q,i)=>p.p_criteria==="both"?a.a.answers[i]!=="1":p.p_criteria==="wrong"?a.a.answers[i]!=="0"&&a.a.answers[i]!=="1":a.a.answers[i]==="0");const id="71000000-0000-0000-0000-"+String(seq++).padStart(12,"0");r={a:attempt(id,"attempt-revision","revision",items,"0".repeat(items.length),false,p.p_request),q:items};records.set(id,r);requests.set(p.p_request,r);}
   if(lost){lost=false;return {error:{code:"XX000"}};}
   return {data:r.a};
 }
 if(fn==="adaptive_checked_action"){
   if(p.p_action==="review")return {data:a.q.map(q=>({stable_id:q.id,body:q,correct_slot:1}))};
   const done=p.p_action==="submit"||p.p_action==="finish";
   a.a={...a.a,state_version:a.a.state_version+1,answers:p.p_answers??a.a.answers,timing:p.p_timing??a.a.timing,marked:p.p_marked??a.a.marked,seen:p.p_seen??a.a.seen};
   if(done){a.a.completed_at=now;a.a.correct=a.a.answers.split("").filter(x=>x==="1").length;a.a.answered=a.a.answers.split("").filter(x=>x!=="0").length;a.a.score_milli=a.a.correct*1000;}
   return {data:a.a};
 }
 return {error:{code:"XX000"}};
};
const paths={"/assets/cbt.js":"assets/cbt.js","/assets/site.css":"assets/site.css","/phase5-client.mjs":"tools/adaptive-tracking/phase5-client.mjs","/phase5-staging-auth.mjs":"tools/adaptive-tracking/phase5-staging-auth.mjs","/attempt-revision-test/":"tools/adaptive-tracking/phase7-revision-page.html"};
const server=createServer(async(req,res)=>{
 try{
   const url=new URL(req.url,base);
   if(url.pathname==="/api"){let body="";for await(const x of req)body+=x;const out=await handler(new Request(base+"/api",{method:"POST",headers:req.headers,body}));res.writeHead(out.status,Object.fromEntries(out.headers));res.end(await out.text());return;}
   if(url.pathname==="/result/"){res.writeHead(200,{"content-type":"text/html"});res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/assets/site.css"></head><body><main class="wrap cbt-body" data-cbt data-adaptive-staging data-adaptive-revision-enabled data-set="p7-free" data-back="/"></main><script src="/assets/cbt.js"></script></body></html>');return;}
   if(url.pathname.startsWith("/assets/questions/"))legacyLoads++;
   const path=paths[url.pathname];if(!path){res.writeHead(404);res.end();return;}
   res.writeHead(200,{"content-type":path.endsWith(".html")?"text/html":path.endsWith(".css")?"text/css":"text/javascript"});res.end(await readFile(path));
 }catch(e){res.writeHead(500);res.end("test error");}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));base="http://127.0.0.1:"+server.address().port;
handler=createHandler({enabled:true,revisionEnabled:true,historyEnabled:true,selectionEnabled:true,origin:base,authenticate:async t=>t===token?u:t===other?v:null,rpc,preparePublicBank:async()=>7});
const browser=await chromium.launch({headless:true});
async function page(width,owner=u,enabled=true){
 const p=await browser.newPage({viewport:{width,height:850}});await p.route("**/*",r=>r.request().url().startsWith(base+"/")?r.continue():r.abort());
 await p.addInitScript(({owner,enabled,u,v,token,other})=>{
  let session=owner?{user:{id:owner},access_token:owner===u?token:other}:null;const listeners=[];
  const auth={configured:true,session:async()=>session,client:{auth:{onAuthStateChange(cb){listeners.push(cb);return {data:{subscription:{unsubscribe(){}}}};}}}};
  window.__switch=()=>{session={user:{id:v},access_token:other};listeners.forEach(cb=>cb("SIGNED_IN",session));};
  window.__logout=()=>{session=null;listeners.forEach(cb=>cb("SIGNED_OUT",null));};
  window.akAdaptiveStaging={enabled,async createClient(){const {stagingGate}=await import("/phase5-staging-auth.mjs");return stagingGate({auth,endpoint:"/api",onAccountChange:()=>document.querySelector("[data-cbt]")?.dispatchEvent(new Event("notebook-account-change"))}).createClient();}};
  window.__legacyWrites=0;window.akTrack={recordMany(){window.__legacyWrites++},recordRun(){window.__legacyWrites++}};
 },{owner,enabled,u,v,token,other});return p;
}
try{
 const guest=await page(375,null);await guest.goto(base+"/attempt-revision-test/?attempt="+parent);await guest.getByText("Log in to open your revision.").waitFor();assert.equal(await guest.locator("#cbtQ").count(),0);
 const disabled=await page(375,u,false);await disabled.goto(base+"/attempt-revision-test/?attempt="+parent);await disabled.getByText("Revision is unavailable.",{exact:true}).waitFor();
 const foreign=await page(375,v);await foreign.goto(base+"/result/?attempt="+parent);await foreign.getByText("This attempt could not be opened.",{exact:false}).waitFor();assert.equal(await foreign.locator("#cbtRevisionActions").count(),0);
 const wrongRoute=await page(375);await wrongRoute.goto(base+"/attempt-revision-test/?attempt="+parent);await wrongRoute.getByText("This attempt could not be opened.",{exact:false}).waitFor();assert.equal(await wrongRoute.locator("#cbtQ").count(),0);
 const p=await page(375);await p.goto(base+"/result/?attempt="+parent);
 await p.getByRole("button",{name:"Practise Wrong Questions (1)"}).waitFor();await p.getByRole("button",{name:"Practise Unanswered Questions (1)"}).waitFor();
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 lost=true;await p.getByRole("button",{name:"Practise Both (2)"}).click();await p.getByRole("button",{name:"Retry same request"}).waitFor();assert.ok(await p.getByRole("button",{name:"Review answers"}).isDisabled());
 await p.getByRole("button",{name:"Retry same request"}).click();await p.waitForURL("**/attempt-revision-test/?attempt=*");await p.locator("#cbtQ").waitFor();
 assert.deepEqual(starts.at(-1),starts.at(-2));assert.equal(starts.at(-1).p_criteria,"both");assert.equal(await p.locator("#cbtQ").textContent(),"Synthetic wrong question");
 await p.locator("#cbtOpts label.cbt-opt").first().click();await p.getByText("Saved to your account.",{exact:true}).waitFor();
 await p.getByRole("button",{name:"Submit the test"}).click();await p.getByRole("button",{name:"Submit test",exact:true}).click();await p.getByText("Your Revision Score Board").waitFor();await p.getByRole("button",{name:"Practise Unanswered Questions (1)"}).waitFor();await p.locator("#cbtImprovement").getByText("0 / 2 before · 1 / 2 after (+50 percentage points).",{exact:true}).waitFor();assert.equal(await p.evaluate(()=>window.__legacyWrites),0);assert.equal(records.get(parent).a.answers,"201");
 await p.getByRole("button",{name:"My test history"}).click();await p.getByText("My test history",{exact:true}).waitFor();await p.getByRole("button",{name:/View result/}).first().click();await p.getByText("Your Revision Score Board").waitFor();
 const d=await page(1280);await d.goto(base+"/result/?attempt="+parent);await d.getByRole("button",{name:"Practise Wrong Questions (1)"}).click();await d.waitForURL("**/attempt-revision-test/?attempt=*");await d.locator("#cbtQ").waitFor();assert.equal(starts.at(-1).p_criteria,"wrong");assert.ok(await d.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await d.evaluate(()=>window.__logout());await d.getByText("Your account changed. Log in again.").waitFor();assert.equal(await d.locator("#cbtQ").count(),0);
 const skip=await page(375);await skip.goto(base+"/result/?attempt="+parent);await skip.getByRole("button",{name:"Practise Unanswered Questions (1)"}).click();await skip.waitForURL("**/attempt-revision-test/?attempt=*");await skip.locator("#cbtQ").waitFor();assert.equal(starts.at(-1).p_criteria,"unanswered");assert.equal(await skip.locator("#cbtQ").textContent(),"Synthetic skipped question");
 const allCorrect=await page(375);await allCorrect.goto(base+"/result/?attempt="+perfect);await allCorrect.getByText("No wrong or unanswered questions.").waitFor();assert.ok(await allCorrect.getByRole("button",{name:"Practise Both (0)"}).isDisabled());
 const stale=await page(375);await stale.goto(base+"/result/?attempt="+parent);await stale.getByRole("button",{name:"Practise Both (2)"}).waitFor();deny=true;await stale.getByRole("button",{name:"Practise Both (2)"}).click();await stale.getByText("These questions are no longer available.").waitFor();assert.ok(await stale.getByRole("button",{name:"Review answers"}).isEnabled());deny=false;
 const switching=await page(375);delay=true;const entered=new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error("revision options RPC not reached")),10000);optionsEntered=()=>{clearTimeout(timer);resolve();};});const pendingOptions=switching.waitForResponse(r=>r.url()===base+"/api"&&r.request().postDataJSON()?.action==="revisionOptions");await switching.goto(base+"/result/?attempt="+parent,{waitUntil:"domcontentloaded"});await entered;assert.ok(await switching.locator("#cbtRevisionActions").count());await switching.evaluate(()=>window.__switch());await switching.getByText("Your account changed. Log in again.").waitFor();releaseOptions?.();await pendingOptions;await switching.waitForTimeout(100);assert.equal(await switching.locator("#cbtRevisionActions").count(),0);delay=false;
 assert.equal(legacyLoads,0);assert.ok(trace.some(x=>x.fn==="adaptive_checked_action"&&x.p.p_action==="submit"));console.log("PHASE7_REVISION_BROWSER_UI_OK");
}finally{releaseOptions?.();await browser.close();await new Promise(r=>server.close(r));}
