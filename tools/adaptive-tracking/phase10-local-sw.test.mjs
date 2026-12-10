// Actual Chromium worker, disposable HTTP fixture only. No remote requests.
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {chromium} from "playwright";
const worker=await readFile("sw.js");
let version=1,base,outage=false;
let blockedRequests=0;
const hits=[];
const server=createServer((req,res)=>{
 const path=new URL(req.url,base).pathname;
 hits.push({path,method:req.method});
 // Chromium page emulation may not take the worker's separate network target
 // offline. Drop the actual origin connection for every client during outage.
 if(outage){blockedRequests++;req.socket.destroy();return;}
 const send=(body,type="text/plain",cache="public, max-age=0")=>{res.writeHead(200,{"content-type":type,"cache-control":cache});res.end(body);};
 if(path==="/sw.js")return send(worker,"text/javascript","no-cache");
 if(path==="/offline.html")return send("<h1>Offline fallback</h1>","text/html");
 if(path==="/")return send("<h1>Worker harness</h1>","text/html");
 if(path==="/public-page/")return send("<h1>Public "+version+"</h1>","text/html");
 if(path==="/private-page/")return send("<h1>Private response</h1>","text/html","private, no-store");
 if(path==="/assets/questions/synthetic.json")return send("public-question-"+version,"application/json");
 if(path==="/assets/instant/synthetic.json")return send("public-daily-"+version,"application/json");
 if(path==="/assets/private.json"||path==="/assets/questions/private.json")return send("private sentinel","application/json","private, no-store");
 if(path==="/assets/auth.json")return send("authorized sentinel","application/json","private, no-store");
 if(path==="/assets/public.js")return send("/* public script */","text/javascript");
 if(path==="/api/ranking"||path==="/adaptive-test-api"||path==="/admin/private")return send("private API sentinel","text/plain","no-store");
 res.writeHead(404);res.end();
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));base="http://127.0.0.1:"+server.address().port;
let browser;
try{
 browser=await chromium.launch({headless:true});
 const context=await browser.newContext({serviceWorkers:"allow"});
 const page=await context.newPage();
 await page.goto(base+"/");
 await page.evaluate(async()=>{
  const old=await caches.open("ak-pages-v1");await old.put("/private-page/",new Response("old private sentinel"));
  await navigator.serviceWorker.register("/sw.js");await navigator.serviceWorker.ready;
  if(!navigator.serviceWorker.controller)await new Promise(r=>navigator.serviceWorker.addEventListener("controllerchange",r,{once:true}));
 });
 assert.equal(await page.evaluate(async()=>(await caches.keys()).includes("ak-pages-v1")),false);
 const fetchText=(path,opts={})=>page.evaluate(async({path,opts})=>{try{return await (await fetch(path,opts)).text()}catch{return null}},{path,opts});
 const cached=path=>page.evaluate(async p=>Boolean(await caches.match(p)),path);
 const waitCached=async(path,want)=>{for(let i=0;i<50;i++){if(await cached(path)===want)return;await new Promise(r=>setTimeout(r,50));}assert.equal(await cached(path),want,path);};
 for(const path of ["/assets/questions/synthetic.json","/assets/instant/synthetic.json","/assets/public.js"]){assert.ok(await fetchText(path));await waitCached(path,true);}
 version=2;
 assert.equal(await fetchText("/assets/questions/synthetic.json"),"public-question-2");
 assert.equal(await fetchText("/assets/instant/synthetic.json"),"public-daily-2");
 // Let the latest cache writes finish before cutting the origin connection.
 for(const [p,want] of [["/assets/questions/synthetic.json","public-question-2"],["/assets/instant/synthetic.json","public-daily-2"]]){
  for(let i=0;i<50;i++){if(await page.evaluate(async path=>{const r=await caches.match(path);return r?await r.text():null;},p)===want)break;await new Promise(r=>setTimeout(r,50));}
  assert.equal(await page.evaluate(async path=>{const r=await caches.match(path);return r?await r.text():null;},p),want);
 }
 await page.goto(base+"/public-page/");assert.match(await page.locator("h1").textContent(),/Public 2/);await waitCached("/public-page/",true);
 await page.goto(base+"/private-page/");await waitCached("/private-page/",false);
 await page.goto(base+"/");
 for(const path of ["/assets/private.json","/assets/questions/private.json","/api/ranking","/adaptive-test-api","/admin/private"]){assert.ok(await fetchText(path));await waitCached(path,false);}
 assert.ok(await fetchText("/assets/auth.json",{headers:{Authorization:"Bearer synthetic-only"}}));await waitCached("/assets/auth.json",false);
 assert.ok(await fetchText("/adaptive-test-api",{method:"POST",body:"{}"}));
 // Check CacheStorage directly, then force a real origin outage. A successful
 // private request here is a failure even if Chromium's offline emulation lies.
 outage=true;
 await assert.rejects(()=>fetch(base+"/api/ranking"));
 assert.ok(blockedRequests>0);
 assert.equal(await fetchText("/assets/questions/synthetic.json"),"public-question-2");
 assert.equal(await fetchText("/assets/instant/synthetic.json"),"public-daily-2");
 assert.ok(await fetchText("/assets/public.js"));
 for(const path of ["/assets/private.json","/assets/questions/private.json","/api/ranking","/adaptive-test-api","/admin/private"]){assert.equal(await fetchText(path),null,path);}
 assert.equal(await fetchText("/assets/auth.json",{headers:{Authorization:"Bearer synthetic-only"}}),null);
 assert.equal(await fetchText("/adaptive-test-api",{method:"POST",body:"{}"}),null);
 await page.goto(base+"/public-page/");assert.match(await page.locator("h1").textContent(),/Public 2/);
 await page.goto(base+"/private-page/");assert.match(await page.locator("h1").textContent(),/Offline fallback/);
 assert.ok(blockedRequests>1);
 outage=false;
 await page.goto(base+"/");assert.ok(await fetchText("/api/ranking"));
 assert.ok(hits.some(h=>h.method==="POST"&&h.path==="/adaptive-test-api"));
 console.log("PHASE10_SW_PRIVATE_CACHE_BOUNDARY_OK");
 console.log("PHASE10_SW_PUBLIC_OFFLINE_REGRESSION_OK");
}finally{await browser?.close();await new Promise(r=>server.close(r));}
