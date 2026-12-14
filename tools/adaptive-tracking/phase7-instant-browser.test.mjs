// Real Chromium + actual legacy instant page markup, adapter, client and HTTP API.
// Synthetic accounts/RPCs only; public guest question file is the checked-out file.
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {createHandler} from "./phase3-api.mjs";
const u="75000000-0000-0000-0000-000000000001",v="75000000-0000-0000-0000-000000000002",token="synthetic.valid.token",other="synthetic.other.token";
const daily="iq-anglo-saxon",ap="iq-up-ap-english-2026";
let base,handler,serial=20,lost=false,legacyLoads=0;
const records=new Map(),starts=[],answers=[],trace=[];
const questions=Array.from({length:10},(_,i)=>({id:"iq-synthetic-"+i,question:"Synthetic instant question "+(i+1),options:["Alpha","Bravo","Charlie","Delta"]}));
const now=()=>new Date().toISOString(),nextId=()=>"75000000-0000-0000-0000-"+String(serial++).padStart(12,"0");
const rpc=async(fn,p)=>{
 trace.push({fn,p:structuredClone(p)});
 const r=records.get(p.p_id);
 if(fn==="adaptive_attempt_locator")return {data:r&&r.a.user_id===p.p_user?{kind:"daily",sources:[{setId:r.a.set_id,level:r.level}]}:null};
 if(fn==="adaptive_history")return {data:{items:[...records.values()].filter(x=>x.a.user_id===p.p_user&&x.a.set_id===p.p_set).reverse().map(x=>({...x.a,mode:"daily",status:x.a.completed_at?"completed":"in_progress"})),next_cursor:null}};
 if(fn==="adaptive_instant_start"){
  starts.push(structuredClone(p));
  let found=[...records.values()].find(x=>x.a.user_id===p.p_user&&x.a.request_id===p.p_request);
  if(!found){const n=10,id=nextId();found={level:p.p_level,a:{id,user_id:p.p_user,request_id:p.p_request,set_id:p.p_set,mode:"daily",question_count:n,state_version:0,answers:"0".repeat(n),timing:"\\x"+"ffffffff".repeat(n),marked:"0".repeat(n),seen:"0".repeat(n),started_at:now(),deadline:new Date(Date.now()+86400000).toISOString(),completed_at:null,correct:null,answered:null,score_milli:null}};records.set(id,found);}
  return {data:found.a};
 }
 if(!r||r.a.user_id!==p.p_user)return {error:{code:"42501"}};
 const feedback=()=>Array.from(r.a.answers,(x,i)=>x==="0"?null:{index:i+1,selected_slot:Number(x),correct_slot:1,explanation:"Synthetic reason"}).filter(Boolean);
 if(fn==="adaptive_instant_resume")return {data:{attempt:r.a,questions,feedback:feedback(),level:r.level,status:r.a.completed_at?"completed":"in_progress"}};
 if(fn==="adaptive_instant_answer"){
  answers.push(structuredClone(p));
  const old=Number(r.a.answers[p.p_index-1]);if(old&&old!==p.p_slot)return {error:{code:"PT409"}};
  if(!old){if(r.a.state_version!==p.p_expected||r.a.completed_at)return {error:{code:"PT409"}};const s=r.a.answers.split("");s[p.p_index-1]=String(p.p_slot);r.a={...r.a,answers:s.join(""),state_version:r.a.state_version+1};}
  if(lost){lost=false;return {error:{code:"XX000"}};}
  return {data:{attempt:r.a,...feedback().find(f=>f.index===p.p_index)}};
 }
 if(fn==="adaptive_instant_finish"){r.a={...r.a,completed_at:now(),answered:r.a.answers.replaceAll("0","").length,correct:r.a.answers.split("").filter(x=>x==="1").length};r.a.score_milli=1000*r.a.correct;return {data:r.a};}
 if(fn==="adaptive_attempt_revision")return {data:{...r.a,id:nextId(),request_id:p.p_request,set_id:"attempt-revision",mode:"revision",completed_at:null,question_count:10}};
 return {error:{code:"XX000"}};
};
const files={"/assets/instant.js":"assets/instant.js","/assets/site.css":"assets/site.css","/phase7-instant-ui.mjs":"tools/adaptive-tracking/phase7-instant-ui.mjs","/phase5-client.mjs":"tools/adaptive-tracking/phase5-client.mjs","/phase5-staging-auth.mjs":"tools/adaptive-tracking/phase5-staging-auth.mjs"};
const server=createServer(async(req,res)=>{try{
 const url=new URL(req.url,base);
 if(url.pathname==="/api"){let body="";for await(const x of req)body+=x;const out=await handler(new Request(base+"/api",{method:"POST",headers:req.headers,body}));res.writeHead(out.status,Object.fromEntries(out.headers));res.end(await out.text());return;}
 if(url.pathname==="/daily/"||url.pathname==="/ap/"){
   const raw=await readFile(url.pathname==="/daily/"?"quizzes/daily/anglo-saxon/index.html":"exams/state-psc/up-assistant-professor/english-pyq-2026/index.njk","utf8");
   const start=raw.indexOf('<div class="iq-main" data-iq'),end=raw.indexOf('id="iqRMissed"',start);if(start<0||end<0)throw Error("instant markup missing");
   // Actual root markup through result controls; close all ancestors with browser HTML parser.
   const html=raw.slice(start,raw.indexOf("</section>",end)+10).replace("data-iq data-bank","data-iq data-adaptive-instant-staging data-bank");
   res.writeHead(200,{"content-type":"text/html"});res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/assets/site.css"></head><body>'+html+'</section></div><script src="/assets/instant.js"></script></body></html>');return;
 }
 if(url.pathname==="/attempt-revision-test/"){res.writeHead(200,{"content-type":"text/html"});res.end("revision navigation");return;}
 if(/^\/assets\/instant\/anglo-saxon-(easy|hard)\.json$/.test(url.pathname)){legacyLoads++;res.writeHead(200,{"content-type":"application/json"});res.end(await readFile(url.pathname.slice(1)));return;}
 const path=files[url.pathname];if(!path){res.writeHead(404);res.end();return;}res.writeHead(200,{"content-type":path.endsWith(".css")?"text/css":"text/javascript"});res.end(await readFile(path));
}catch(e){res.writeHead(500);res.end("test error: "+e.message);}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));base="http://127.0.0.1:"+server.address().port;
handler=createHandler({enabled:true,instantEnabled:true,revisionEnabled:true,historyEnabled:true,selectionEnabled:true,origin:base,authenticate:async t=>t===token?u:t===other?v:null,rpc,preparePublicBank:async s=>[daily,ap].includes(s)?7:null});
const browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined});
async function page(width,owner=u){
 const p=await browser.newPage({viewport:{width,height:850}});await p.route("**/*",r=>r.request().url().startsWith(base+"/")?r.continue():r.abort());
 await p.addInitScript(({owner,u,v,token,other})=>{
  let session=owner?{user:{id:owner},access_token:owner===u?token:other}:null;const listeners=[];
  const auth={configured:true,session:async()=>session,client:{auth:{onAuthStateChange(cb){listeners.push(cb);return {data:{subscription:{unsubscribe(){}}}};}}}};
  window.__logout=()=>{session=null;listeners.forEach(cb=>cb("SIGNED_OUT",null));};
  window.akInstantStaging={enabled:true,async createClient(){const {stagingGate}=await import("/phase5-staging-auth.mjs");return stagingGate({auth,endpoint:"/api",onAccountChange:()=>document.querySelector("[data-iq]")?.dispatchEvent(new Event("instant-account-change"))}).createClient();}};
  window.__legacyWrites=0;window.akTrack={record(){window.__legacyWrites++},recordRun(){window.__legacyWrites++}};
 },{owner,u,v,token,other});return p;
}
try{
 const p=await page(375);
 let releaseModule;
 const release=new Promise(resolve=>{releaseModule=resolve;});
 await p.route(base+"/phase7-instant-ui.mjs",async route=>{
  await release;await route.continue();
 });
 try{
  await Promise.all([p.waitForRequest(base+"/phase7-instant-ui.mjs"),p.goto(base+"/daily/",{waitUntil:"domcontentloaded"})]);
  assert.equal(await p.locator("#iqStart").isDisabled(),true,"Start must wait for the account quiz handler");
 }
 finally{releaseModule();}
 await p.locator("#iqStart").click();await p.getByText("Synthetic instant question 1",{exact:true}).waitFor();
 assert.equal(legacyLoads,0);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const firstOrder=await p.locator(".iq-text").allTextContents();lost=true;await p.getByRole("button",{name:/Bravo/}).click();await p.getByRole("button",{name:"Retry same request"}).waitFor();assert.equal(await p.locator("#iqFb").isVisible(),false);await p.getByRole("button",{name:"Retry same request"}).click();await p.getByText("Not quite",{exact:true}).waitFor();assert.deepEqual(answers.at(-1),answers.at(-2));assert.equal(answers.at(-1).p_slot,2);
 const id=answers.at(-1).p_id;assert.equal(records.get(id).a.answers[0],"2");assert.equal(await p.evaluate(()=>window.__legacyWrites),0);
 const q=await page(1280);await q.goto(base+"/daily/");await q.locator("#iqResumeGo").click();await q.getByText("Synthetic instant question 2",{exact:true}).waitFor();await q.getByRole("button",{name:/Alpha/}).click();await q.getByText("Correct",{exact:true}).waitFor();await q.locator("#iqStop").click();await q.locator("#iqResult").waitFor();assert.equal(await q.locator("#iqRRight").textContent(),"1");assert.equal(records.get(id).a.answered,2);assert.equal(records.get(id).a.correct,1);
 assert.equal(await q.evaluate(()=>window.__legacyWrites),0);await q.getByRole("button",{name:"Practise wrong and unanswered"}).click();await q.waitForURL("**/attempt-revision-test/?attempt=*");
 const a=await page(375);await a.goto(base+"/ap/");await a.locator("#iqStart").click();await a.getByText("Synthetic instant question 1",{exact:true}).waitFor();assert.equal(starts.at(-1).p_set,ap);assert.equal(starts.at(-1).p_level,"paper");await a.evaluate(()=>window.__logout());await a.getByText("Your account changed. Log in again.").waitFor();assert.equal(await a.locator("#iqQ").count(),0);
 const guest=await page(375,null);await guest.goto(base+"/daily/");await guest.locator("#iqStart").click();await guest.locator(".iq-opt").first().waitFor();assert.ok(legacyLoads>=2);assert.ok(!(await guest.locator("#iqQ").textContent()).includes("Synthetic"));await guest.locator(".iq-opt").first().click();await guest.locator("#iqFb").waitFor();assert.equal(await guest.getByRole("button",{name:"Retry same request"}).count(),0);
 assert.ok(trace.some(x=>x.fn==="adaptive_instant_finish"));console.log("PHASE7_INSTANT_BROWSER_UI_OK");
}finally{await browser.close();await new Promise(r=>server.close(r));}
