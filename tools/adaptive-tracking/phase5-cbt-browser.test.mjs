// Real Chromium, existing cbt.js and real browser-compatible controller.
// HTTP backend is a deterministic synthetic double; local Supabase tests are separate.
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {chromium} from "playwright";
const uid="00000000-0000-0000-0000-000000000001",id="00000000-0000-0000-0000-000000000002";
const questions=Array.from({length:10},(_,i)=>({id:"q"+i,question:"Question text "+(i+1),options:["A","B","C","D"],correct_option_id:0,explanation:"Synthetic explanation"}));
const paper={setId:"demo-set",level:"all",rev:1,setName:"Synthetic test",ageName:"Demo",questions};
const rows=[],requests=[];let loseSave=false;
const clone=x=>structuredClone(x);
const send=(res,data,status=200)=>{res.writeHead(status,{"content-type":"application/json","cache-control":"no-store"});res.end(JSON.stringify(data));};
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,"http://localhost");
 if(url.pathname==="/adaptive"){
  let raw="";for await(const chunk of req)raw+=chunk;const p=JSON.parse(raw);requests.push(p);
  if(req.headers.authorization!=="Bearer synthetic")return send(res,{error:"auth"},401);
  if(p.action==="sourceMetadata")return send(res,{data:{setId:p.setId,level:p.level,count:questions.length,durationSeconds:300}});
  if(p.action==="startSelection"){
   let a=rows.find(x=>x.request_id===p.requestId);
   if(!a){a={id:rows.length?crypto.randomUUID():id,user_id:uid,request_id:p.requestId,set_id:p.setId,question_count:p.count,state_version:0,started_at:new Date().toISOString(),deadline:new Date(Date.now()+300000).toISOString(),completed_at:null,answers:"0".repeat(p.count),timing:"\\x"+"ffffffff".repeat(p.count),marked:"0".repeat(p.count),seen:"0".repeat(p.count),score_milli:null,answered:null,correct:null};rows.push(a);}
   return send(res,{data:a});
  }
  if(p.action==="legacyHistory")return send(res,{data:{items:[],saved_result_evidence_count:0,next_cursor:null}});
  if(p.action==="history")return send(res,{data:{items:rows.slice().reverse().map(a=>({...a,status:a.completed_at?"completed":"in_progress"})),next_cursor:null}});
  const a=rows.find(x=>x.id===p.attemptId);
  if(!a)return send(res,{error:"denied"},403);
  if(p.action==="resume")return send(res,{data:{attempt:a,questions:questions.slice(0,a.question_count).map(({id,question,options})=>({id,question,options})),status:a.completed_at?"completed":"in_progress",remaining_seconds:a.completed_at?0:300,level:"all",wrong_milli:0}});
  if(p.action==="review"){if(!a.completed_at)return send(res,{error:"denied"},403);return send(res,{data:questions.slice(0,a.question_count).map(q=>({stable_id:q.id,body:q,correct_slot:1}))});}
  if(p.action==="save"||p.action==="submit"||p.action==="finish"){
   if(a.state_version===p.expected&&!a.completed_at){
    if(p.action!=="finish")Object.assign(a,{answers:p.answers,timing:"\\x"+p.timingHex,marked:p.marked,seen:p.seen});
    a.state_version++;
    if(p.action!=="save"){a.completed_at=new Date().toISOString();a.answered=[...a.answers].filter(x=>x!=="0").length;a.correct=[...a.answers].filter(x=>x==="1").length;a.score_milli=a.correct*1000;}
   }else if(p.action==="save"&&(a.state_version!==p.expected+1||a.answers!==p.answers))return send(res,{error:"conflict"},409);
   if(loseSave&&p.action==="save"){loseSave=false;return send(res,{error:"acknowledgement unavailable"},503);}
   return send(res,{data:a});
  }
  return send(res,{error:"unknown"},400);
 }
 if(url.pathname==="/paper.json")return send(res,paper);
 if(url.pathname==="/cbt.js"||url.pathname==="/client.mjs"){
  res.writeHead(200,{"content-type":"text/javascript"});return res.end(await readFile(url.pathname==="/cbt.js"?"assets/cbt.js":"tools/adaptive-tracking/phase5-client.mjs"));
 }
 res.writeHead(200,{"content-type":"text/html"});
 res.end('<!doctype html><meta charset="utf-8"><div data-cbt data-set="demo-set" data-src="/paper.json" data-adaptive-staging data-exam-mock></div><script>window.akTrack={recordMany:()=>window.legacyWrites++,recordRun:()=>window.legacyWrites++};window.legacyWrites=0;</script><script type="module">import {createAttemptClient} from "/client.mjs"; if(new URL(location.href).searchParams.has("signed"))window.akAdaptiveStaging={enabled:true,createClient:async()=>createAttemptClient({ownerId:"'+uid+'",session:async()=>({userId:"'+uid+'",accessToken:"synthetic"}),endpoint:"/adaptive"})};const s=document.createElement("script");s.src="/cbt.js";document.head.appendChild(s);</script>');
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));const base="http://127.0.0.1:"+server.address().port;
const browser=await chromium.launch({headless:true});
try{
 const guest=await browser.newPage();await guest.goto(base+"/");await guest.getByRole("button",{name:"Begin the test"}).click();await guest.locator("#cbtQ").waitFor();assert.equal(await guest.evaluate(()=>localStorage.getItem("akq:demo-set:v1")!==null),true);assert.equal(requests.length,0);await guest.close();
 const one=await browser.newPage({viewport:{width:375,height:812}});
 await one.goto(base+"/?signed");await one.getByRole("button",{name:"Begin the test"}).click();await one.locator("#cbtQ").waitFor();await one.getByText("Saved to your account.",{exact:true}).waitFor();
 assert.equal(await one.evaluate(()=>localStorage.getItem("akq:demo-set:v1")),null);
 assert.equal(await one.locator("#cbtQ").textContent(),"Question text 1");
 loseSave=true;await one.locator('input[name="opt"][value="0"]').check();await one.getByRole("button",{name:"Retry save"}).waitFor({timeout:10000}).catch(async e=>{console.log('SYNTHETIC_BROWSER_DIAGNOSTIC',await one.locator('#cbtAdaptiveStatus').textContent(),requests.map(p=>p.action),rows[0].state_version);throw e;});const lost=clone(requests.at(-1));await one.getByRole("button",{name:"Retry save"}).click();await one.getByText("Saved to your account.",{exact:true}).waitFor();assert.deepEqual(requests.at(-1),lost);
 const two=await browser.newPage({viewport:{width:1280,height:800}});await two.goto(base+"/?signed");await two.getByRole("button",{name:"My test history"}).click();await two.getByRole("button",{name:/Continue test/}).click();await two.getByText("Saved to your account.",{exact:true}).waitFor();assert.ok(await two.locator('input[name="opt"][value="0"]').isChecked());
 await two.getByRole("button",{name:"Submit the test"}).click();await two.getByRole("button",{name:"Submit test",exact:true}).click();await two.getByText("Result saved to your account.",{exact:true}).waitFor();assert.equal(rows[0].correct,1);assert.equal(await two.evaluate(()=>window.legacyWrites),0);
 await two.getByRole("button",{name:"Review answers"}).click();await two.getByRole("heading",{name:"Review your answers"}).waitFor();assert.equal(await two.locator(".cbt-review").count(),10);
 await two.getByRole("button",{name:"My test history"}).click();await two.getByRole("link",{name:"Start a new test"}).click();await two.getByRole("button",{name:"Begin the test"}).click();await two.getByText("Saved to your account.",{exact:true}).waitFor();assert.equal(rows.length,2);assert.equal(rows[0].correct,1);assert.equal(rows[1].answers,"0".repeat(10));assert.equal(await two.evaluate(()=>window.legacyWrites),0);
 console.log("PHASE5_EXISTING_CBT_BROWSER_OK");
}finally{await browser.close();await new Promise(r=>server.close(r));}
