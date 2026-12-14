// Real Chromium and built Students page; synthetic Auth, legacy roster and RPC.
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile,stat} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import {chromium} from "playwright";
import {createHandler} from "./phase3-api.mjs";
const u="84000000-0000-0000-0000-000000000001",v="84000000-0000-0000-0000-000000000002",token="synthetic.valid.token",other="synthetic.other.token";
const z={completed_attempts:0,question_opportunities:0,answered:0,correct:0,wrong:0,unanswered:0,accuracy_pct:null};
const data={schema_version:1,window_days:30,mode:"exam",activity:{tracked_learners:3,active_7d:3,active_30d:3},mode_totals:{exam:{completed_attempts:4,question_opportunities:20,answered:17,correct:10,wrong:7,unanswered:3,accuracy_pct:50},revision:z,daily:z},difficulty:{groups:[{group_id:"synthetic-topic",name:"Synthetic Topic",learners:3,samples:12,correct:7,accuracy_pct:58.33}],eligible_group_count:1,repeated_wrong_pairs:1},min_learners:3,min_samples:10,linked_limit:100,revision:{linked_considered:0,comparable_attempts:0,matched_opportunities:0,corrected_wrong:0,corrected_unanswered:0,selected_subset_accuracy_pct:null}};
let base,handler,member=true,failOnce=false,hold=null,release=null,entered=null;const trace=[];
const site=resolve("_site");
const server=createServer(async(req,res)=>{try{
 const url=new URL(req.url,base);
 if(url.pathname==="/api"){let b="";for await(const x of req)b+=x;const p=JSON.parse(b);const h=await handler(new Request(base+"/api",{method:"POST",headers:req.headers,body:b}));trace.push({action:p.action,mode:p.mode,status:h.status});res.writeHead(h.status,Object.fromEntries(h.headers));res.end(await h.text());return;}
 if(["/phase8-admin-ui.mjs","/phase8-admin.css","/phase5-client.mjs","/phase5-staging-auth.mjs"].includes(url.pathname)){res.writeHead(200,{"content-type":url.pathname.endsWith(".css")?"text/css":"text/javascript","cache-control":"no-store"});res.end(await readFile("tools/adaptive-tracking"+url.pathname));return;}
 let path=resolve(site,"."+decodeURIComponent(url.pathname));if(path!==site&&!path.startsWith(site+sep)){res.writeHead(403);res.end();return;}
 if((await stat(path)).isDirectory())path=resolve(path,"index.html");
 const ext=extname(path);if(ext===".js"&&url.pathname!=="/assets/admin.js"){res.writeHead(404);res.end();return;}
 let b=await readFile(path);if(ext===".html"&&url.searchParams.get("staging")==="1"){const s=b.toString().replace('id="admStudents"','id="admStudents" data-adaptive-admin-staging');assert.ok(s.includes("data-adaptive-admin-staging"));b=Buffer.from(s);}
 res.writeHead(200,{"content-type":{".html":"text/html",".js":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp"}[ext]||"application/octet-stream","cache-control":"no-store"});res.end(b);
}catch{res.writeHead(404);res.end("not found");}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));base="http://127.0.0.1:"+server.address().port;
handler=createHandler({enabled:true,analyticsEnabled:true,adminAnalyticsEnabled:true,historyEnabled:true,revisionEnabled:true,notebookEnabled:true,origin:base,authenticate:async t=>t===token?u:t===other?v:null,rpc:async(fn,p)=>{
 if(fn!=="adaptive_admin_overview"||p.p_user!==u||!member)return {error:{code:"42501"}};
 if(failOnce){failOnce=false;return {error:{code:"XX000"}};}
 if(hold===p.p_mode){hold=null;await new Promise(r=>{release=r;entered?.();});}
 return {data:p.p_mode==="exam"?data:{...data,mode:p.p_mode,difficulty:{groups:[],eligible_group_count:0,repeated_wrong_pairs:0}}};
}});
const browser=await chromium.launch({headless:true});
async function page(width,owner=u,enabled=true,legacyAdmin=true){
 const p=await browser.newPage({viewport:{width,height:850}});await p.route("**/*",r=>r.request().url().startsWith(base+"/")?r.continue():r.abort());
 await p.addInitScript(({owner,enabled,legacyAdmin,u,v,token,other})=>{
  let session=owner?{user:{id:owner},access_token:owner===u?token:other}:null;const listeners=[];
  const now=new Date().toISOString();
  const query=table=>{const q={select(){return q;},maybeSingle(){return q;},range(){return q;},then(ok,fail){let data=[];if(table==="paper_admins")data=legacyAdmin&&owner===u?{user_id:u}:null;if(table==="profiles")data=[{id:v,display_name:"Synthetic Learner",created_at:now,photo_path:"synthetic/photo.png"}];if(table==="attempts")data=[{user_id:v,is_correct:true,answered_at:now}];if(table==="quiz_runs")data=[{user_id:v,completed_at:now}];return Promise.resolve({data,error:null}).then(ok,fail);}};return q;};
  const auth={configured:true,session:async()=>session,client:{from:query,auth:{onAuthStateChange(cb){listeners.push(cb);return {data:{subscription:{unsubscribe(){}}}};}}}};
  window.akAuth=auth;window.akAdminAnalyticsStaging={enabled,async createClient(){const {stagingGate}=await import("/phase5-staging-auth.mjs");return stagingGate({auth,endpoint:"/api"}).createClient();}};
  window.__switch=()=>{session={user:{id:v},access_token:other};listeners.forEach(cb=>cb("SIGNED_IN",session));};
  window.__logout=()=>{session=null;listeners.forEach(cb=>cb("SIGNED_OUT",null));};
 },{owner,enabled,legacyAdmin,u,v,token,other});return p;
}
const panel=p=>p.locator("#p8AdminAnalytics");
async function baseline(p){await p.locator(".admtable").waitFor();return p.evaluate(()=>({table:document.querySelector(".admtable").textContent,stats:document.querySelector(".admstat").textContent,nav:[...document.querySelectorAll("#adminNav a")].map(a=>[a.textContent,a.getAttribute("href")]),photo:document.querySelector(".admphoto-rm")?.textContent}));}
try{
 const plain=await page(1280);await plain.goto(base+"/admin/students/");const orig=await baseline(plain);assert.equal(await panel(plain).count(),0);assert.equal(trace.length,0);
 const desktop=await page(1280);await desktop.goto(base+"/admin/students/?staging=1");await panel(desktop).getByText("Synthetic Topic",{exact:true}).waitFor();assert.deepEqual(await baseline(desktop),orig);assert.equal(await panel(desktop).getByText("58.33%",{exact:true}).count(),1);assert.equal(await panel(desktop).locator(".p8a-grid").evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(" ").length),3);
 await panel(desktop).getByLabel("Topic difficulty by activity").selectOption("daily");await panel(desktop).getByText("Not enough tracked evidence to show topic difficulty.",{exact:true}).waitFor();assert.equal(await panel(desktop).getByText("Synthetic Topic",{exact:true}).count(),0);assert.deepEqual(await baseline(desktop),orig);
 const mobile=await page(375);await mobile.goto(base+"/admin/students/?staging=1");await panel(mobile).getByText("Synthetic Topic",{exact:true}).waitFor();assert.equal(await panel(mobile).locator(".p8a-grid").evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(" ").length),2);assert.ok(await panel(mobile).evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 const denied=await page(375,v);await denied.goto(base+"/admin/students/?staging=1");await denied.getByText("You are not allowed to use this page.",{exact:true}).waitFor();assert.equal(await panel(denied).count(),0);
 const guest=await page(375,null);await guest.goto(base+"/admin/students/?staging=1");await guest.getByText("You are not allowed to use this page.",{exact:true}).waitFor();
 const disabled=await page(375,u,false);await disabled.goto(base+"/admin/students/?staging=1");await baseline(disabled);assert.equal(await panel(disabled).count(),0);
 failOnce=true;const retry=await page(375);await retry.goto(base+"/admin/students/?staging=1");await panel(retry).getByText("Could not load analytics. Use Refresh analytics to retry.",{exact:true}).waitFor();await panel(retry).getByRole("button",{name:"Refresh analytics"}).click();await panel(retry).getByText("Synthetic Topic",{exact:true}).waitFor();
 hold="revision";const seen=new Promise(r=>entered=r);await panel(mobile).getByLabel("Topic difficulty by activity").selectOption("revision");await seen;await panel(mobile).getByLabel("Topic difficulty by activity").selectOption("exam");await panel(mobile).getByText("Synthetic Topic",{exact:true}).waitFor();release();await mobile.waitForTimeout(100);assert.equal(await panel(mobile).getByLabel("Topic difficulty by activity").inputValue(),"exam");
 hold="daily";const seen2=new Promise(r=>entered=r);await panel(mobile).getByLabel("Topic difficulty by activity").selectOption("daily");await seen2;await mobile.evaluate(()=>window.__switch());await mobile.locator("#adminNotice").getByText("Admin access is no longer available. Log in again.").waitFor();release();await mobile.waitForTimeout(100);assert.equal(await panel(mobile).count(),0);assert.equal(await mobile.locator(".admtable").count(),0);
 member=false;await panel(desktop).getByRole("button",{name:"Refresh analytics"}).click();await desktop.getByText("Admin access is no longer available. Log in again.",{exact:true}).waitFor();assert.equal(await panel(desktop).count(),0);
 assert.ok(trace.some(x=>x.status===403));console.log("PHASE8_ADMIN_DASHBOARD_BROWSER_OK");
}finally{release?.();await browser.close();await new Promise(r=>server.close(r));}
