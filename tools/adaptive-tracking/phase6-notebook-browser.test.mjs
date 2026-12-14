import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {createHandler} from "./phase3-api.mjs";
const u="63000000-0000-0000-0000-000000000001",v="63000000-0000-0000-0000-000000000002",aid="63000000-0000-0000-0000-000000000003";
const token="synthetic.valid.token",other="synthetic.other.token";
let base,handler,attempt=null,failStart=false,delayList=false;
const trace=[],starts=[],mutations=[],priorityStarts=[];
const initial=[{stable_id:"q1",source_set:"free-set",wrong_count:2,revision_correct_count:0,mastered:false,taxonomy:{topic_id:"bede",period_id:"old-english",writer_id:"bede"},exam_id:"pgt",disposition:"auto"},{stable_id:"q2",source_set:"free-set",wrong_count:1,revision_correct_count:1,mastered:false,taxonomy:{topic_id:null,period_id:null,writer_id:null},exam_id:null,disposition:"auto"}];
const rows=structuredClone(initial);
const rpc=async(fn,p)=>{
 trace.push({fn,p:structuredClone(p)});
 if(fn==="adaptive_notebook_filtered"){
   if(delayList)await new Promise(r=>setTimeout(r,200));
   let xs=p.p_user===u?rows.filter(x=>(p.p_state==="all"||p.p_state==="removed"&&x.disposition==="removed"||p.p_state==="keep"&&x.disposition==="keep"||p.p_state==="active"&&x.disposition!=="removed"||p.p_state==="repeated"&&x.wrong_count>=2&&x.disposition!=="removed"||p.p_state==="mastered"&&x.mastered)&&(p.p_exam===null||p.p_exam===x.exam_id)&&(p.p_topic===null||p.p_topic===x.taxonomy.topic_id)&&(p.p_period===null||p.p_period===x.taxonomy.period_id)&&(p.p_writer===null||p.p_writer===x.taxonomy.writer_id)&&(!p.p_untagged||x.taxonomy.topic_id===null)):[];if(p.p_after)xs=xs.filter(x=>x.stable_id>p.p_after);
   return {data:{items:xs,next_cursor:null}};
 }
 if(fn==="adaptive_notebook_set"){const x=rows.find(x=>x.stable_id===p.p_stable);if(p.p_user!==u||!x)return {error:{code:"42501"}};x.disposition=p.p_action==="restore"?"auto":p.p_action==="remove"?"removed":"keep";mutations.push(p.p_action);return {data:{stable_id:x.stable_id,disposition:x.disposition}};}
 if(fn==="adaptive_notebook_legacy")return {data:{items:p.p_user===u?[{stable_id:"old-q",source_set:"old-set",legacy_wrong_claims:2,also_certified:false,server_scored:false}]:[],reported_wrong_claims:2,unresolved_wrong_claims:1,next_cursor:null}};
 if(fn==="adaptive_notebook_sources"||fn==="adaptive_attempt_locator")return p.p_user===u?{data:fn==="adaptive_attempt_locator"?{sources:[{setId:"free-set",level:"medium"}]}:[{setId:"free-set",level:"medium"}]}:{error:{code:"42501"}};
 if(fn==="adaptive_priority_sources")return {data:p.p_user===u?[{setId:"free-set",level:"medium"}]:[]};
 if(fn==="adaptive_priority_start"){
   priorityStarts.push(structuredClone(p));
   if(!attempt||attempt.request_id!==p.p_request)attempt={id:aid,user_id:u,request_id:p.p_request,bank_version_id:9,set_id:"priority-revision",mode:"revision",question_count:2,state_version:0,answers:"00",timing:"\\x"+"ffffffff".repeat(2),marked:"00",seen:"00",completed_at:null,started_at:new Date().toISOString(),deadline:new Date(Date.now()+120000).toISOString(),correct:0,answered:0,score_milli:0};
   if(failStart){failStart=false;return {error:{code:"XX000"}};}
   return {data:attempt};
 }
 if(fn==="adaptive_notebook_retry"){
   starts.push(structuredClone(p));const n=p.p_items.length;
   if(!attempt||attempt.request_id!==p.p_request)attempt={id:aid,user_id:u,request_id:p.p_request,bank_version_id:9,set_id:"notebook-revision",mode:"revision",question_count:n,state_version:0,answers:"0".repeat(n),timing:"\\x"+"ffffffff".repeat(n),marked:"0".repeat(n),seen:"0".repeat(n),completed_at:null,started_at:new Date().toISOString(),deadline:new Date(Date.now()+60000*n).toISOString(),correct:0,answered:0,score_milli:0};
   if(failStart){failStart=false;return {error:{code:"XX000"}};}
   return {data:attempt};
 }
 if(fn==="adaptive_resume"){
   if(p.p_user!==u||!attempt||p.p_id!==aid)return {error:{code:"42501"}};
   return {data:{attempt,questions:Array.from({length:attempt.question_count},(_,i)=>({id:"q"+(i+1),question:"Synthetic revision question "+(i+1),options:["A","B","C","D"]})),level:"all",duration_seconds:120,correct_milli:1000,wrong_milli:0,remaining_seconds:100,status:attempt.completed_at?"completed":"in_progress"}};
 }
 if(fn==="adaptive_checked_action"){
   if(p.p_action==="review")return {data:Array.from({length:attempt.question_count},(_,i)=>({stable_id:"q"+(i+1),body:{question:"Synthetic revision question "+(i+1),options:["A","B","C","D"]},correct_slot:1}))};
   attempt={...attempt,state_version:attempt.state_version+1,answers:p.p_answers??attempt.answers,timing:p.p_timing??attempt.timing,marked:p.p_marked??attempt.marked,seen:p.p_seen??attempt.seen};
   if(p.p_action==="submit"||p.p_action==="finish")attempt={...attempt,completed_at:new Date().toISOString(),correct:1,answered:1,score_milli:1000};
   return {data:attempt};
 }
 return {error:{code:"XX000"}};
};
const files={"/priority-test/":"tools/adaptive-tracking/phase7-priority-page.html","/phase6-notebook-ui.mjs":"tools/adaptive-tracking/phase6-notebook-ui.mjs","/phase6-notebook.css":"tools/adaptive-tracking/phase6-notebook.css","/phase5-client.mjs":"tools/adaptive-tracking/phase5-client.mjs","/phase5-staging-auth.mjs":"tools/adaptive-tracking/phase5-staging-auth.mjs","/assets/site.css":"assets/site.css","/assets/cbt.js":"assets/cbt.js","/notebook/":"tools/adaptive-tracking/phase6-notebook-page.html"};
let legacyLoads=0;
const server=createServer(async(req,res)=>{
 try{const url=new URL(req.url,base);
 if(url.pathname==="/api"){let body="";for await(const x of req)body+=x;const out=await handler(new Request(base+"/api",{method:"POST",headers:req.headers,body}));res.writeHead(out.status,Object.fromEntries(out.headers));res.end(await out.text());return;}
 if(url.pathname==="/notebook-test/"){res.writeHead(200,{"content-type":"text/html"});res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/assets/site.css"></head><body><main class="wrap cbt-body" data-cbt data-adaptive-staging data-notebook-revision data-set="notebook-revision" data-back="/notebook/"></main><script src="/assets/cbt.js"></script></body></html>');return;}
 if(url.pathname.startsWith("/assets/questions/"))legacyLoads++;
 const file=files[url.pathname];if(!file){res.writeHead(404);res.end();return;}
 res.writeHead(200,{"content-type":file.endsWith(".html")?"text/html":file.endsWith(".css")?"text/css":"text/javascript"});res.end(await readFile(file));
 }catch(e){res.writeHead(500);res.end("test error");}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));base="http://127.0.0.1:"+server.address().port;
handler=createHandler({enabled:true,notebookEnabled:true,revisionEnabled:true,historyEnabled:true,selectionEnabled:true,origin:base,authenticate:async t=>t===token?u:t===other?v:null,rpc,publicExamMap:()=>({"free-set":"pgt"}),preparePublicBank:async()=>7});
const browser=await chromium.launch({headless:true});
async function page(width,active=u,enabled=true){
 const p=await browser.newPage({viewport:{width,height:850}});await p.route("**/*",r=>r.request().url().startsWith(base+"/")?r.continue():r.abort());
 await p.addInitScript(({active,enabled,u,v,token,other})=>{
 let session=active?{user:{id:active},access_token:active===u?token:other}:null;const listeners=[];
 const auth={configured:true,session:async()=>session,client:{auth:{onAuthStateChange(cb){listeners.push(cb);return {data:{subscription:{unsubscribe(){}}}};}}}};
 window.__logout=()=>{session=null;listeners.forEach(cb=>cb("SIGNED_OUT",null));};
 window.__switch=()=>{session={user:{id:v},access_token:other};listeners.forEach(cb=>cb("SIGNED_IN",session));};
 const gate={enabled,async createClient(){const {stagingGate}=await import("/phase5-staging-auth.mjs");return stagingGate({auth,endpoint:"/api",onAccountChange:()=>document.querySelector("[data-notebook],[data-cbt]")?.dispatchEvent(new Event("notebook-account-change"))}).createClient();}};
 window.akAdaptiveStaging=gate;window.akNotebookStaging={gate,priorityEnabled:true,taxonomy:[{id:"old-english",name:"Old English",kind:"period"},{id:"bede",name:"Bede",kind:"writer"}],exams:[{id:"pgt",name:"PGT"}]};
 window.__legacyWrites=0;window.akTrack={recordMany(){window.__legacyWrites++},recordRun(){window.__legacyWrites++}};
 },{active,enabled,u,v,token,other});return p;
}
try{
 const disabled=await page(375,u,false);await disabled.goto(base+"/notebook/");await disabled.getByText("Mistake Notebook is unavailable.").waitFor();
 const guest=await page(375,null);await guest.goto(base+"/notebook/");await guest.getByText("Log in to open your Mistake Notebook.").waitFor();
 await guest.goto(base+"/notebook-test/?attempt="+aid);await guest.getByText("Log in and start a revision from your Mistake Notebook.").waitFor();assert.equal(await guest.locator("#cbtQ").count(),0);
 const p=await page(375);await p.goto(base+"/notebook/");await p.getByText("2 question(s) shown.").waitFor();
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.getByLabel("Exam",{exact:true}).selectOption("pgt");await p.getByText("1 question(s) shown.").waitFor();
 await p.getByLabel("Writer",{exact:true}).selectOption("bede");await p.getByText("1 question(s) shown.").waitFor();
 await p.getByLabel("Writer",{exact:true}).selectOption("");await p.getByText("1 question(s) shown.").waitFor();
 await p.getByLabel("Exam",{exact:true}).selectOption("");await p.getByText("2 question(s) shown.").waitFor();
 await p.getByLabel("Untagged only").check();await p.getByText("1 question(s) shown.").waitFor();assert.equal(await p.locator(".nb-card").count(),1);
 await p.getByLabel("Untagged only").uncheck();await p.getByText("2 question(s) shown.").waitFor();
 await p.locator(".nb-card").first().getByRole("button",{name:"Keep",exact:true}).click();await p.getByText("2 question(s) shown.").waitFor();
 await p.locator(".nb-card").first().getByRole("button",{name:"Remove",exact:true}).click();await p.getByText("1 question(s) shown.").waitFor();
 await p.getByLabel("Status").selectOption("removed");await p.getByRole("button",{name:"Restore",exact:true}).waitFor();await p.getByRole("button",{name:"Restore",exact:true}).click();await p.getByText("0 question(s) shown.").waitFor();
 assert.deepEqual(mutations,["keep","remove","restore"]);
 await p.getByLabel("Status").selectOption("active");await p.getByText("2 question(s) shown.").waitFor();
 await p.getByRole("button",{name:"Older mistake evidence"}).click();await p.getByText("2 historical incorrect claim(s); 1 unresolved.",{exact:false}).waitFor();assert.equal(await p.getByRole("button",{name:"Retry",exact:true}).count(),0);
 await p.getByRole("button",{name:"Back to verified mistakes"}).click();await p.getByText("2 question(s) shown.").waitFor();
 await p.getByRole("button",{name:"Select this page"}).click();failStart=true;await p.getByRole("button",{name:"Retry selected (2)"}).click();await p.getByRole("button",{name:"Retry same request"}).waitFor();
 await p.getByRole("button",{name:"Retry same request"}).click();await p.waitForURL("**/notebook-test/?attempt="+aid);await p.locator("#cbtQ").waitFor();assert.deepEqual(starts.at(-2),starts.at(-1));assert.equal(await p.locator("#cbtQ").textContent(),"Synthetic revision question 1");
 await p.locator("#cbtOpts label.cbt-opt").first().click();await p.getByText("Saved to your account.",{exact:true}).waitFor();
 await p.getByRole("button",{name:"Submit the test"}).click();await p.getByRole("button",{name:"Submit test",exact:true}).click();await p.getByText("Result saved to your account.",{exact:true}).waitFor();assert.equal(await p.evaluate(()=>window.__legacyWrites),0);
 const desktop=await page(1280);await desktop.goto(base+"/notebook/");await desktop.getByText("2 question(s) shown.").waitFor();assert.ok(await desktop.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await desktop.locator(".nb-card").first().getByRole("button",{name:"Retry",exact:true}).click();await desktop.waitForURL("**/notebook-test/?attempt="+aid);await desktop.locator("#cbtQ").waitFor();assert.equal(starts.at(-1).p_items.length,1);
 await desktop.evaluate(()=>window.__logout());await desktop.getByText("Your account changed. Log in again.").waitFor();assert.equal(await desktop.locator("#cbtQ").count(),0);
 const switched=await page(375);delayList=true;await switched.goto(base+"/notebook/");await switched.waitForFunction(()=>typeof window.__switch==="function");await switched.getByText("Loading…",{exact:true}).waitFor();await switched.evaluate(()=>window.__switch());await switched.getByText("Your account changed. Log in again.").waitFor();await switched.waitForTimeout(300);assert.equal(await switched.locator(".nb-card").count(),0);
 const smart=await page(375);await smart.goto(base+"/notebook/");await smart.getByText("2 question(s) shown.").waitFor();await smart.getByLabel("Include unanswered questions").uncheck();failStart=true;
 await smart.getByRole("button",{name:"Start personalised practice"}).click();await smart.getByRole("button",{name:"Retry same request"}).waitFor();await smart.getByRole("button",{name:"Retry same request"}).click();await smart.waitForURL("**/priority-test/?attempt="+aid);await smart.locator("#cbtQ").waitFor();assert.deepEqual(priorityStarts.at(-1),priorityStarts.at(-2));assert.equal(priorityStarts.at(-1).p_count,20);assert.equal(priorityStarts.at(-1).p_include_unanswered,false);await smart.evaluate(()=>window.__logout());await smart.getByText("Your account changed. Log in again.").waitFor();assert.equal(await smart.locator("#cbtQ").count(),0);console.log("PHASE7_PRIORITY_BROWSER_UI_OK");
 assert.equal(legacyLoads,0);assert.ok(trace.some(t=>t.fn==="adaptive_checked_action"&&t.p.p_action==="submit"));console.log("PHASE6_NOTEBOOK_BROWSER_UI_OK");
}finally{await browser.close();await new Promise(r=>server.close(r));}
