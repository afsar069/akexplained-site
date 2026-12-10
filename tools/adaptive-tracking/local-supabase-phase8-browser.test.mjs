// Disposable local Auth/REST-backed Phase 8 analytics in actual built Chromium pages.
// Legacy dashboard/roster reads are isolated synthetic fixtures, not hosted requests.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createServer} from "node:http";
import {readFile,stat} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import {chromium} from "playwright";
import {createHandler,supabaseDependencies} from "./phase3-api.mjs";
const {API_URL,DB_URL,ANON_KEY,SERVICE_ROLE_KEY}=process.env;
const api=new URL(API_URL),db=new URL(DB_URL);
assert.ok(api.protocol==="http:"&&["127.0.0.1","localhost"].includes(api.hostname)&&["127.0.0.1","localhost"].includes(db.hostname));
const root=api.origin, site=resolve("_site");
async function login(email,password){
 const r=await fetch(root+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:ANON_KEY,"content-type":"application/json"},body:JSON.stringify({email,password})});
 assert.ok(r.ok);const x=await r.json();assert.match(x.user.id,/^[0-9a-f-]{36}$/);return {id:x.user.id,token:x.access_token};
}
const learner=await login("synthetic-p7-1@example.test","SyntheticP7-2026-Only!"),empty=await login("synthetic-p8-empty@example.test","SyntheticP8-2026-Only!"),admin=await login("synthetic-p8-admin@example.test","SyntheticP8-2026-Only!");
const sql=s=>execFileSync("psql",[DB_URL,"-X","-v","ON_ERROR_STOP=1","-At","-c",s],{encoding:"utf8",stdio:["ignore","pipe","pipe"]});
const deps=supabaseDependencies({url:root,anonKey:ANON_KEY,serviceKey:SERVICE_ROLE_KEY});
const flags={enabled:true,analyticsEnabled:true,adminAnalyticsEnabled:true,historyEnabled:true,revisionEnabled:true,notebookEnabled:true,...deps};
const trace=[];let base,handler;
const modules=new Set(["/phase8-dashboard-ui.mjs","/phase8-admin-ui.mjs","/phase8-admin.css","/phase5-client.mjs","/phase5-staging-auth.mjs"]);
const server=createServer(async(req,res)=>{try{
 const url=new URL(req.url,base);
 if(url.pathname==="/api"){
  let body="";for await(const x of req)body+=x;const payload=JSON.parse(body);
  const h=await handler(new Request(base+"/api",{method:"POST",headers:req.headers,body}));
  trace.push({action:payload.action,mode:payload.mode,status:h.status});
  res.writeHead(h.status,Object.fromEntries(h.headers));res.end(await h.text());return;
 }
 if(url.pathname==="/membership"){
  const r=await fetch(root+"/rest/v1/paper_admins?select=user_id",{headers:{apikey:ANON_KEY,authorization:req.headers.authorization||""}});
  res.writeHead(r.status,{"content-type":"application/json","cache-control":"no-store"});res.end(await r.text());return;
 }
 if(modules.has(url.pathname)){res.writeHead(200,{"content-type":url.pathname.endsWith(".css")?"text/css":"text/javascript","cache-control":"no-store"});res.end(await readFile("tools/adaptive-tracking"+url.pathname));return;}
 let path=resolve(site,"."+decodeURIComponent(url.pathname));if(path!==site&&!path.startsWith(site+sep)){res.writeHead(403);res.end();return;}
 if((await stat(path)).isDirectory())path=resolve(path,"index.html");
 const ext=extname(path);if(ext===".js"&&!["/assets/admin.js","/assets/dashboard.js"].includes(url.pathname)){res.writeHead(404);res.end();return;}
 let b=await readFile(path);
 if(ext===".html"&&url.searchParams.get("staging")==="1"){
  const s=b.toString().replace('id="dashSections"','id="dashSections" data-adaptive-dashboard-staging').replace('id="admStudents"','id="admStudents" data-adaptive-admin-staging');
  b=Buffer.from(s);
 }
 res.writeHead(200,{"content-type":{".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp",".woff2":"font/woff2"}[ext]||"application/octet-stream","cache-control":"no-store"});res.end(b);
}catch{res.writeHead(404);res.end("not found");}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));base="http://127.0.0.1:"+server.address().port;
handler=createHandler({...flags,origin:base});
async function call(account,body){
 const r=await handler(new Request(base+"/api",{method:"POST",headers:{authorization:"Bearer "+account.token,"content-type":"application/json"},body:JSON.stringify(body)}));
 assert.equal(r.status,200,body.action);assert.equal(r.headers.get("cache-control"),"no-store");return (await r.json()).data;
}
let browser;
async function page(width,account,adminPage=false){
 const p=await browser.newPage({viewport:{width,height:850},reducedMotion:"reduce"});
 await p.route("**/*",r=>r.request().url().startsWith(base+"/")?r.continue():r.abort());
 await p.addInitScript(({account,empty,adminPage})=>{
  let session=account?{user:{id:account.id},access_token:account.token}:null;const listeners=[];
  const query=table=>{const q={select(){return q;},eq(){return q;},order(){return q;},limit(){return q;},lt(){return q;},gt(){return q;},in(){return q;},range(){return q;},maybeSingle(){return q;},then(ok,fail){
   return (async()=>{let data=[],count=0,error=null;
    if(table==="paper_admins"){data=null;if(session){const r=await fetch("/membership",{headers:{authorization:"Bearer "+session.access_token}});if(r.ok){const rows=await r.json();data=rows[0]??null;}else error={message:"membership unavailable"};}}
    if(table==="site_access")data=null;
    if(table==="profiles")data=adminPage?[]:{display_name:"Synthetic Learner",avatar_id:"",photo_path:""};
    return {data,count,error};
   })().then(ok,fail);
  }};return q;};
  const auth={configured:true,session:async()=>session,nameFrom:(u,n)=>n||"Synthetic Learner",client:{from:query,rpc:async()=>({data:null,error:null}),auth:{onAuthStateChange(cb){listeners.push(cb);return {data:{subscription:{unsubscribe(){}}}};}}}};
  window.akAuth=auth;
  const gate={enabled:true,async createClient(){const {stagingGate}=await import("/phase5-staging-auth.mjs");return stagingGate({auth,endpoint:"/api"}).createClient();}};
  window.akDashboardStaging=gate;window.akAdminAnalyticsStaging=gate;
  window.__switch=()=>{session={user:{id:empty.id},access_token:empty.token};listeners.forEach(cb=>cb("SIGNED_IN",session));};
 },{account,empty,adminPage});return p;
}
try{
 browser=await chromium.launch({headless:true});
 const expected=await call(learner,{action:"studentOverview"});assert.ok(expected.historical_unique.unique_answered>0);
 const p=await page(1280,learner);await p.goto(base+"/dashboard/?staging=1");
 const panel=p.locator("#p8StudentAnalytics");
 const metric=panel.locator(".p8-metric").filter({hasText:"Unique questions answered"}).locator("strong");
 await metric.waitFor();assert.equal((await metric.textContent()).replaceAll(",",""),String(expected.historical_unique.unique_answered));
 await panel.getByLabel("Activity").selectOption("daily");await panel.getByText("Question timing",{exact:true}).waitFor();
 const fresh=await page(375,empty);await fresh.goto(base+"/dashboard/?staging=1");await fresh.locator("#p8StudentAnalytics").getByText(/No completed tracked attempts yet/).waitFor();
 assert.ok(await fresh.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.evaluate(()=>window.__switch());await p.getByText("Your account changed. Log in again.",{exact:true}).waitFor();assert.equal(await panel.count(),0);
 const denied=await page(375,learner,true);await denied.goto(base+"/admin/students/?staging=1");await denied.getByText("You are not allowed to use this page.",{exact:true}).waitFor();assert.equal(await denied.locator("#p8AdminAnalytics").count(),0);
 sql("INSERT INTO public.paper_admins(user_id) VALUES ('"+admin.id+"')");
 try{
  const aExpected=await call(admin,{action:"adminOverview",mode:"exam"});assert.ok(aExpected.activity.tracked_learners>0);
  const a=await page(1280,admin,true);await a.goto(base+"/admin/students/?staging=1");const ap=a.locator("#p8AdminAnalytics");
  const tracked=ap.locator(".p8a-metric").filter({hasText:"Tracked learners (all time)"}).locator("strong");await tracked.waitFor();assert.equal((await tracked.textContent()).replaceAll(",",""),String(aExpected.activity.tracked_learners));
  const mobile=await page(375,admin,true);await mobile.goto(base+"/admin/students/?staging=1");await mobile.locator("#p8AdminAnalytics .p8a-metric").first().waitFor();assert.ok(await mobile.locator("#p8AdminAnalytics").evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  sql("DELETE FROM public.paper_admins WHERE user_id='"+admin.id+"'");
  await ap.getByRole("button",{name:"Refresh analytics"}).click();await a.getByText("Admin access is no longer available. Log in again.",{exact:true}).waitFor();assert.equal(await ap.count(),0);
 }finally{sql("DELETE FROM public.paper_admins WHERE user_id='"+admin.id+"'");}
 assert.ok(trace.some(x=>x.action==="studentOverview"&&x.status===200)&&trace.some(x=>x.action==="studentDetail"&&x.status===200)&&trace.some(x=>x.action==="adminOverview"&&x.status===200)&&trace.some(x=>x.action==="adminOverview"&&x.status===403));
 console.log("PHASE8_REAL_LOCAL_BROWSER_OK");
}finally{await browser?.close();await new Promise(r=>server.close(r));}
