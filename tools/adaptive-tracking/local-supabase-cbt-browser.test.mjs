// Real built Eleventy page + Chromium + disposable Supabase Auth/PostgREST.
// Local server injects the staging gate only in test responses. No deployed route.
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile,stat} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import {chromium} from "playwright";
import {createHandler,supabaseDependencies} from "./phase3-api.mjs";
import {localPublicPublisher} from "./public-bank-resolver.mjs";
const {API_URL,ANON_KEY,SERVICE_ROLE_KEY}=process.env;
const root=new URL(API_URL).origin;
assert.ok(["127.0.0.1","localhost"].includes(new URL(root).hostname));
async function login(n){
 const r=await fetch(root+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:ANON_KEY,"content-type":"application/json"},body:JSON.stringify({email:"synthetic-"+n+"@example.test",password:"SyntheticTest-2026-Only!"})});
 assert.ok(r.ok);const a=await r.json();return {userId:a.user.id,accessToken:a.access_token};
}
const first=await login(2),second=await login(2),foreign=await login(1);
assert.notEqual(first.accessToken,second.accessToken);
const site=resolve("_site"),route="/exams/pgt/up-pgt/mock-tests/test-1/";
const trace=[],legacyLoads=[];
let handler,base;
const server=createServer(async(req,res)=>{
 try{
 const u=new URL(req.url,base);
 if(u.pathname==="/adaptive-test-api"){
   let raw="";for await(const chunk of req){raw+=chunk;if(raw.length>120000){res.writeHead(413);res.end();return;}}
   const p=JSON.parse(raw);
   const out=await handler(new Request(base+u.pathname,{method:req.method,headers:req.headers,body:raw}));
   const data=await out.text();trace.push({action:p.action,status:out.status,attemptId:p.attemptId??null});
   if(p.action==="sourceMetadata"&&out.ok){const meta=JSON.parse(data).data;assert.deepEqual(Object.keys(meta).sort(),["count","durationSeconds","level","setId"]);}
   if(p.action==="resume"&&out.ok){const result=JSON.parse(data).data;assert.ok(result.questions.every(q=>!Object.hasOwn(q,"correct_option_id")&&!Object.hasOwn(q,"correct_slot")&&!Object.hasOwn(q,"explanation")));}
   res.writeHead(out.status,Object.fromEntries(out.headers));res.end(data);return;
 }
 if(u.pathname==="/__adaptive-client.mjs"){res.writeHead(200,{"content-type":"text/javascript"});res.end(await readFile("tools/adaptive-tracking/phase5-client.mjs"));return;}
 if(u.pathname.startsWith("/assets/questions/"))legacyLoads.push(u.pathname);
 let path=resolve(site,"."+decodeURIComponent(u.pathname));
 if(path!==site&&!path.startsWith(site+sep)){res.writeHead(403);res.end();return;}
 if((await stat(path)).isDirectory())path=resolve(path,"index.html");
 let bytes=await readFile(path);
 const type={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".json":"application/json",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp",".woff2":"font/woff2"}[extname(path)]||"application/octet-stream";
 if(type==="text/html")bytes=Buffer.from(bytes.toString("utf8").replace(/\bdata-cbt(?=\s|>)/, "data-cbt data-adaptive-staging"));
 res.writeHead(200,{"content-type":type});res.end(bytes);
 }catch(e){res.writeHead(e.code==="ENOENT"?404:500);res.end("local test error");}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));base="http://127.0.0.1:"+server.address().port;
handler=createHandler({enabled:true,historyEnabled:true,selectionEnabled:true,origin:base,...supabaseDependencies({url:root,anonKey:ANON_KEY,serviceKey:SERVICE_ROLE_KEY}),preparePublicBank:localPublicPublisher({url:root,serviceKey:SERVICE_ROLE_KEY})});
const browser=await chromium.launch({headless:true});
async function page(session,width){
 const p=await browser.newPage({viewport:{width,height:820}});
 await p.route("**/*",r=>r.request().url().startsWith(base+"/")?r.continue():r.abort());
 await p.addInitScript(({session})=>{
   // Actual verified local Auth token, supplied by the isolated test session.
   // No service-role key, production credentials, or persistence.
   window.akAdaptiveStaging={enabled:true,createClient:async()=>{
    if(!session)return null;
    const {createAttemptClient}=await import("/__adaptive-client.mjs");
    return createAttemptClient({ownerId:session.userId,session:async()=>session,endpoint:"/adaptive-test-api"});
   }};
   window.__legacyWrites=0;
   Object.defineProperty(window,"akTrack",{configurable:true,get(){return {recordMany(){window.__legacyWrites++},recordRun(){window.__legacyWrites++}}},set(){}});
 },{session});
 return p;
}
try{
 const p=await page(first,375);await p.goto(base+route);
 await p.getByRole("button",{name:"Begin the test"}).waitFor();
 assert.equal(legacyLoads.length,0,"signed-in start fetched legacy answer file");
 assert.ok(trace.some(t=>t.action==="sourceMetadata"&&t.status===200));
 await p.locator("#cbtPlanN").fill("10");await p.locator("#cbtPlanN").blur();
 await p.getByRole("button",{name:"Begin the test"}).click();await p.locator("#cbtQ").waitFor();
 await p.getByText("Saved to your account.",{exact:true}).waitFor();
 await p.locator('#cbtOpts label.cbt-opt').first().click();
 await p.getByText("Saved to your account.",{exact:true}).waitFor();
 assert.ok(await p.locator('input[name="opt"][value="0"]').isChecked());
 const aid=trace.filter(t=>t.action==="resume"&&t.status===200).at(-1).attemptId;
 assert.ok(aid);
 const q=await page(second,1280);await q.goto(base+route+"?attempt="+aid);
 await q.getByText("Saved to your account.",{exact:true}).waitFor();
 assert.ok(await q.locator('input[name="opt"][value="0"]').isChecked());
 const other=await page(foreign,375);await other.goto(base+route+"?attempt="+aid);
 await other.getByText("This attempt could not be opened.",{exact:false}).waitFor();assert.equal(await other.locator("#cbtQ").count(),0);
 await q.getByRole("button",{name:"Submit the test"}).click();await q.getByRole("button",{name:"Submit test",exact:true}).click();
 await q.getByText("Result saved to your account.",{exact:true}).waitFor();assert.equal(await q.evaluate(()=>window.__legacyWrites),0);
 await q.getByRole("button",{name:"Review answers"}).click();await q.getByRole("heading",{name:"Review your answers"}).waitFor();
 assert.equal(await q.locator(".cbt-review").count(),10);
 await q.getByRole("button",{name:"My test history"}).click();await q.getByRole("button",{name:/View result/}).first().waitFor();
 assert.equal(legacyLoads.length,0,"signed-in flow fetched legacy question file");
 const guest=await page(null,375);await guest.goto(base+route);await guest.getByRole("button",{name:"Begin the test"}).click();await guest.locator("#cbtQ").waitFor();
 assert.ok(legacyLoads.length>0,"guest legacy path not exercised");
 console.log("PHASE5_REAL_BUILT_PAGE_BROWSER_OK");
}finally{await browser.close();await new Promise(r=>server.close(r));}
