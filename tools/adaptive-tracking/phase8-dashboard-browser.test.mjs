// Built dashboard HTML, actual dashboard.js/CSS and real Chromium; synthetic legacy reads/Auth/RPC.
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile,stat} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import {chromium} from "playwright";
import {createHandler} from "./phase3-api.mjs";
const u="83000000-0000-0000-0000-000000000001",v="83000000-0000-0000-0000-000000000002",token="synthetic.valid.token",other="synthetic.other.token";
const z={completed_attempts:0,question_opportunities:0,answered:0,correct:0,wrong:0,unanswered:0,accuracy_pct:null};
const exam={completed_attempts:1,question_opportunities:4,answered:3,correct:2,wrong:1,unanswered:1,accuracy_pct:50};
const overview={schema_version:1,mode_totals:{exam,revision:z,daily:z},historical_unique:{unique_assigned:4,unique_answered:3,latest_answer_correct:2,latest_registered_version_answered:3,latest_registered_version_correct:2},notebook:{unique_mistakes:1,unresolved:1,repeated_unresolved:0,mastered:0,removed:0,kept:0},legacy_claims:{answer_claims:12,run_claims:2,result_claims:0,server_scored:false},recent_30d:{completed_attempts:1,active_utc_days:1,question_opportunities:4,answered:3,correct:2,last_completed_at:"2026-12-09T00:00:00Z"},recent_linked_revision:{linked_attempts_considered:0,comparable_attempts:0,matched_opportunities:0,corrected_wrong:0,corrected_unanswered:0,selected_subset_accuracy_pct:null}};
const group={group_id:"synthetic-topic",opportunities:4,answered:3,correct:2,unanswered:1,unique_answered:3,latest_correct:2,latest_accuracy_pct:66.67,assessment:"needs_practice"},empty={groups:[],group_count:0,untagged:null};
const days=Array.from({length:28},(_,i)=>({day:new Date(Date.UTC(2026,10,12+i)).toISOString().slice(0,10),completed_attempts:0,opportunities:0,answered:0,correct:0,accuracy_pct:null}));
const detail={schema_version:1,mode:"exam",min_unique_answers:3,strength_threshold_pct:70,taxonomy:{topic:{groups:[group],group_count:1,untagged:null},writer:{groups:[{...group,group_id:"synthetic-writer"}],group_count:1,untagged:null},period:{groups:[{...group,group_id:"synthetic-period"}],group_count:1,untagged:null}},trend_utc_28d:days,timing:{answered_slots:3,recorded_slots:1,unknown_slots:2,mean_ms:1000,client_reported:true},same_bank_exam_pairs:[{completed_at:"2026-12-09T00:00:00Z",previous_at:"2026-12-08T00:00:00Z",question_count:4,previous_correct:1,correct:2,gain_pp:25}],coverage_available:false,coverage_reason:"current_accessible_pool_not_verified"};
const emptyOverview={...overview,mode_totals:{exam:z,revision:z,daily:z},historical_unique:{unique_assigned:0,unique_answered:0,latest_answer_correct:0,latest_registered_version_answered:0,latest_registered_version_correct:0},notebook:{unique_mistakes:0,unresolved:0,repeated_unresolved:0,mastered:0,removed:0,kept:0},legacy_claims:{answer_claims:0,run_claims:0,result_claims:0,server_scored:false},recent_30d:{completed_attempts:0,active_utc_days:0,question_opportunities:0,answered:0,correct:0,last_completed_at:null}};
let base,handler,failOnce=false,hold=null,release=null,entered=null,deny=false;const trace=[];
const site=resolve("_site");
const server=createServer(async(req,res)=>{try{
 const url=new URL(req.url,base);
 if(url.pathname==="/api"){let body="";for await(const x of req)body+=x;const p=JSON.parse(body);const h=await handler(new Request(base+"/api",{method:"POST",headers:req.headers,body}));trace.push({action:p.action,mode:p.mode,status:h.status});res.writeHead(h.status,Object.fromEntries(h.headers));res.end(await h.text());return;}
 if(["/phase8-dashboard-ui.mjs","/phase5-client.mjs","/phase5-staging-auth.mjs"].includes(url.pathname)){res.writeHead(200,{"content-type":"text/javascript","cache-control":"no-store"});res.end(await readFile("tools/adaptive-tracking"+url.pathname));return;}
 let path=resolve(site,"."+decodeURIComponent(url.pathname));if(path!==site&&!path.startsWith(site+sep)){res.writeHead(403);res.end();return;}
 if((await stat(path)).isDirectory())path=resolve(path,"index.html");
 const ext=extname(path);if(ext===".js"&&!["/assets/dashboard.js"].includes(url.pathname)){res.writeHead(404);res.end();return;}
 let b=await readFile(path);if(ext===".html"&&url.searchParams.get("staging")==="1"){const s=b.toString().replace('id="dashSections"','id="dashSections" data-adaptive-dashboard-staging');assert.ok(s.includes("data-adaptive-dashboard-staging"));b=Buffer.from(s);}
 const type={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp",".woff2":"font/woff2"}[ext]||"application/octet-stream";
 res.writeHead(200,{"content-type":type,"cache-control":"no-store"});res.end(b);
}catch{res.writeHead(404);res.end("not found");}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));base="http://127.0.0.1:"+server.address().port;
handler=createHandler({enabled:true,analyticsEnabled:true,historyEnabled:true,revisionEnabled:true,notebookEnabled:true,origin:base,authenticate:async t=>t===token?u:t===other?v:null,rpc:async(fn,p)=>{
 if(deny)return {error:{code:"42501"}};
 if(fn==="adaptive_student_overview"){if(failOnce){failOnce=false;return {error:{code:"XX000"}};}return {data:p.p_user===u?overview:emptyOverview};}
 if(fn==="adaptive_student_detail"){
  if(hold===p.p_mode){hold=null;await new Promise(r=>{release=r;entered?.();});}
  const full=p.p_user===u&&p.p_mode==="exam";
  return {data:full?detail:{...detail,mode:p.p_mode,taxonomy:{topic:empty,writer:empty,period:empty},timing:{answered_slots:0,recorded_slots:0,unknown_slots:0,mean_ms:null,client_reported:true},same_bank_exam_pairs:[]}};
 }
 return {error:{code:"XX000"}};
}});
const browser=await chromium.launch({headless:true});
async function page(width,owner=u,enabled=true){
 const p=await browser.newPage({viewport:{width,height:850},reducedMotion:"reduce"});await p.route("**/*",r=>r.request().url().startsWith(base+"/")?r.continue():r.abort());
 await p.addInitScript(({owner,enabled,u,v,token,other})=>{
  let session=owner?{user:{id:owner},access_token:owner===u?token:other}:null;const listeners=[];
  const now=new Date().toISOString();
  const legacy=[{id:3,is_correct:true,answered_at:now,period_id:"synthetic-period",topic_id:"synthetic-topic",question_id:"synthetic-legacy-1"},{id:2,is_correct:false,answered_at:now,period_id:"synthetic-period",topic_id:"synthetic-topic",question_id:"synthetic-legacy-2"},{id:1,is_correct:true,answered_at:now,period_id:"synthetic-period",topic_id:"synthetic-topic",question_id:"synthetic-legacy-3"}];
  const names=[{id:"synthetic-topic",name:"Synthetic Topic",kind:"work"},{id:"synthetic-writer",name:"Synthetic Writer",kind:"writer"},{id:"synthetic-period",name:"Synthetic Period",kind:"period"}];
  const query=table=>{const q={select(){return q;},eq(){return q;},order(){return q;},limit(){return q;},lt(){return q;},gt(){return q;},in(){return q;},maybeSingle(){return q;},then(ok,fail){let r={data:[],count:0,error:null};if(table==="attempts")r={data:legacy,count:3,error:null};if(table==="quiz_runs")r.count=2;if(table==="topics")r.data=names;if(table==="profiles")r.data={display_name:"Synthetic Student",avatar_id:"",photo_path:""};if(table==="paper_admins"||table==="site_access")r.data=null;return Promise.resolve(r).then(ok,fail);}};return q;};
  const auth={configured:true,session:async()=>session,nameFrom:(u,n)=>n||"Synthetic Student",client:{from:query,rpc:async name=>({data:name==="leaderboard"?{you:{eligible:true,rank:2,score:2,accuracy:67,questions:3},min_questions:1,total_ranked:8,board:[]}:null,error:null}),auth:{onAuthStateChange(cb){listeners.push(cb);return {data:{subscription:{unsubscribe(){}}}};}}}};
  window.akAuth=auth;
  window.__switch=()=>{session={user:{id:v},access_token:other};listeners.forEach(cb=>cb("SIGNED_IN",session));};
  window.__logout=()=>{session=null;listeners.forEach(cb=>cb("SIGNED_OUT",null));};
  window.akDashboardStaging={enabled,async createClient(){const {stagingGate}=await import("/phase5-staging-auth.mjs");return stagingGate({auth,endpoint:"/api"}).createClient();}};
 },{owner,enabled,u,v,token,other});return p;
}
const panel=p=>p.locator("#p8StudentAnalytics");
async function baseline(p){await p.locator('[data-section="rank"]').waitFor();return p.locator("#dashSections").evaluate(root=>({sections:[...root.querySelectorAll("[data-section]")].map(x=>({id:x.dataset.section,text:x.textContent,links:[...x.querySelectorAll("a")].map(a=>a.getAttribute("href"))})),hero:root.querySelector(".dashwelcome")?.textContent}));}
try{
 const plain=await page(1280);await plain.goto(base+"/dashboard/");const original=await baseline(plain);assert.equal(await panel(plain).count(),0);assert.equal(trace.length,0);
 const desktop=await page(1280);await desktop.goto(base+"/dashboard/?staging=1");assert.deepEqual(await baseline(desktop),original);await panel(desktop).getByText("Synthetic Topic",{exact:true}).waitFor();assert.equal(await desktop.locator("#qw-dashboard").count(),1);assert.equal(await panel(desktop).getByText("66.67%",{exact:true}).count(),1);
 assert.ok(await desktop.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.equal(await panel(desktop).locator(".p8-metrics").evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(" ").length),4);
 await panel(desktop).getByLabel("Group by").selectOption("writer");await panel(desktop).getByText("Synthetic Writer",{exact:true}).waitFor();assert.equal(await panel(desktop).getByText("Synthetic Topic",{exact:true}).count(),0);
 await panel(desktop).getByLabel("Group by").selectOption("period");await panel(desktop).getByText("Synthetic Period",{exact:true}).waitFor();
 await panel(desktop).getByLabel("Activity").selectOption("daily");await panel(desktop).getByText("No verified literary periods recorded for this activity yet.",{exact:true}).waitFor();
 assert.equal(await panel(desktop).locator(".p8-block").filter({hasText:"Question timing"}).getByText("Not available",{exact:true}).count(),1);
 await panel(desktop).getByLabel("Activity").selectOption("exam");await panel(desktop).getByText("Synthetic Period",{exact:true}).waitFor();
 await panel(desktop).getByText("Comparable exam attempts",{exact:true}).click();await panel(desktop).getByText("1 → 2 / 4 (+25 pp)",{exact:true}).waitFor();
 await panel(desktop).getByText("Earlier records (separate)",{exact:true}).click();await panel(desktop).getByText(/12 recovered answer claims/).waitFor();
 assert.deepEqual(await baseline(desktop),original);
 const mobile=await page(375);await mobile.goto(base+"/dashboard/?staging=1");await panel(mobile).getByText("Synthetic Topic",{exact:true}).waitFor();assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.equal(await panel(mobile).locator(".p8-metrics").evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(" ").length),2);
 const disabled=await page(375,u,false);await disabled.goto(base+"/dashboard/?staging=1");await baseline(disabled);assert.equal(await panel(disabled).count(),0);
 const guest=await page(375,null);await guest.goto(base+"/dashboard/?staging=1");await guest.getByText("Sign in to see your progress",{exact:true}).waitFor();assert.equal(await panel(guest).count(),0);
 const fresh=await page(375,v);await fresh.goto(base+"/dashboard/?staging=1");await panel(fresh).getByText(/No completed tracked attempts yet/).waitFor();await panel(fresh).getByText(/No verified topics recorded/).waitFor();assert.equal(await panel(fresh).getByText("Synthetic Topic",{exact:true}).count(),0);
 failOnce=true;const retry=await page(375);await retry.goto(base+"/dashboard/?staging=1");await panel(retry).getByRole("button",{name:"Try again"}).click();await panel(retry).getByText("Synthetic Topic",{exact:true}).waitFor();
 const race=await page(375);await race.goto(base+"/dashboard/?staging=1");await panel(race).getByText("Synthetic Topic",{exact:true}).waitFor();
 hold="revision";const seen=new Promise(r=>entered=r);await panel(race).getByLabel("Activity").selectOption("revision");await seen;await panel(race).getByLabel("Activity").selectOption("exam");await panel(race).getByText("Synthetic Topic",{exact:true}).waitFor();release();await race.waitForTimeout(150);assert.equal(await panel(race).getByLabel("Activity").inputValue(),"exam");
 hold="daily";const seen2=new Promise(r=>entered=r);await panel(race).getByLabel("Activity").selectOption("daily");await seen2;await race.evaluate(()=>window.__switch());await race.getByText("Your account changed. Log in again.",{exact:true}).waitFor();release();await race.waitForTimeout(150);assert.equal(await panel(race).count(),0);assert.equal(await race.locator('[data-section="rank"]').count(),0);assert.equal(await race.locator("#dashUser").textContent(),"Log in");
 await mobile.evaluate(()=>window.__logout());await mobile.getByText("Your account changed. Log in again.",{exact:true}).waitFor();assert.equal(await panel(mobile).count(),0);
 assert.ok(trace.some(x=>x.action==="studentDetail"&&x.mode==="daily"&&x.status===200));console.log("PHASE8_STUDENT_DASHBOARD_BROWSER_OK");
}finally{release?.();await browser.close();await new Promise(r=>server.close(r));}
