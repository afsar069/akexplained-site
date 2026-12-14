// Disposable merged-tree stack only; verify actual Auth, REST, checked API and browser rendering.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createServer} from "node:http";
import {readFile,stat} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import {chromium} from "playwright";
import {createStagedRuntime} from "./phase10-staged-runtime.mjs";
import {createAttemptClient} from "./phase5-client.mjs";
import {combinedPublicCatalogue} from "./public-bank-resolver.mjs";
const {API_URL,DB_URL,ANON_KEY,SERVICE_ROLE_KEY}=process.env;
assert.ok([API_URL,DB_URL].every(x=>["127.0.0.1","localhost"].includes(new URL(x).hostname)));
const root=new URL(API_URL).origin, site=resolve("_site");
const service={apikey:SERVICE_ROLE_KEY,authorization:"Bearer "+SERVICE_ROLE_KEY,"content-type":"application/json"};
const sql=s=>execFileSync("psql",[DB_URL,"-X","-v","ON_ERROR_STOP=1","-At","-c",s],{encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();
async function rpc(fn,token,body,apikey=ANON_KEY){
 const r=await fetch(root+"/rest/v1/rpc/"+fn,{method:"POST",headers:{apikey,authorization:"Bearer "+token,"content-type":"application/json"},body:JSON.stringify(body)});return {ok:r.ok,status:r.status,data:await r.json()};
}
async function login(label,create=true){
 const email="synthetic-p10-ranking-"+label+"@example.test",password="SyntheticRanking-2026-Only!";
 if(create){const r=await fetch(root+"/auth/v1/admin/users",{method:"POST",headers:service,body:JSON.stringify({email,password,email_confirm:true,user_metadata:{full_name:"Synthetic "+label,private_sentinel:"not-for-board"}})});assert.ok(r.ok);}
 const r=await fetch(root+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:ANON_KEY,"content-type":"application/json"},body:JSON.stringify({email,password})});
 assert.ok(r.ok);const a=await r.json();assert.match(a.user.id,/^[0-9a-f-]{36}$/);return {id:a.user.id,token:a.access_token};
}
const a=await login("learner"),second=await login("learner",false),b=await login("other");assert.equal(a.id,second.id);assert.notEqual(a.token,second.token);
const bank=combinedPublicCatalogue().get("up-pgt-mock-test-1|all").body;
const qid=bank.questions[0].id;assert.equal(typeof qid,"string");
const literal=v=>"'"+v.replaceAll("'","''")+"'";
const opts={url:root,anonKey:ANON_KEY,serviceKey:SERVICE_ROLE_KEY,enabled:true,receiptEnabled:true};
let base,handler,disabled,browser;
const calls=[];
const server=createServer(async(req,res)=>{try{
 const url=new URL(req.url,base);
 if(url.pathname==="/api"){let body="";for await(const part of req)body+=part;const h=await handler(new Request(base+"/api",{method:req.method,headers:req.headers,body}));calls.push({action:JSON.parse(body).action,status:h.status});res.writeHead(h.status,Object.fromEntries(h.headers));res.end(await h.text());return;}
 if(["/phase5-client.mjs","/phase5-staging-auth.mjs"].includes(url.pathname)){res.writeHead(200,{"content-type":"text/javascript","cache-control":"no-store"});res.end(await readFile("tools/adaptive-tracking"+url.pathname));return;}
 let path=resolve(site,"."+decodeURIComponent(url.pathname));if(!path.startsWith(site+sep)&&path!==site){res.writeHead(403);res.end();return;}
 if((await stat(path)).isDirectory())path=resolve(path,"index.html");
 const ext=extname(path);if(ext===".js"&&!["/assets/dashboard.js","/assets/cbt.js"].includes(url.pathname)){res.writeHead(404);res.end();return;}
 let body=await readFile(path);
 if(ext===".html"&&url.searchParams.get("ranking")==="1"){body=Buffer.from(body.toString().replace('id="dashSections"','id="dashSections" data-adaptive-ranking-staging').replace('data-cbt ','data-cbt data-adaptive-staging data-adaptive-ranking-staging '));}
 res.writeHead(200,{"content-type":{".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp",".woff2":"font/woff2"}[ext]||"application/octet-stream","cache-control":"no-store"});res.end(body);
 }catch{res.writeHead(404);res.end("not found");}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));base="http://127.0.0.1:"+server.address().port;
handler=createStagedRuntime({...opts,origin:base,rankingEnabled:true});disabled=createStagedRuntime({...opts,origin:base});
async function invoke(h,who,body,status=200,origin=base){
 const r=await h(new Request(base+"/api",{method:"POST",headers:{"content-type":"application/json",origin,...(who?{authorization:"Bearer "+who.token}:{})},body:JSON.stringify(body)}));
 assert.equal(r.status,status,body.action);assert.equal(r.headers.get("cache-control"),"no-store");return (await r.json()).data;
}
const action={action:"rankingPreview"};
try{
 await invoke(disabled,a,action,503);await invoke(handler,null,action,401);
 await invoke(handler,a,action,403,"https://foreign.example.test");
 await invoke(handler,a,{...action,userId:b.id},400);
 await invoke(handler,a,action,409);
 // All pre-existing fixture data is synthetic and disposable. Isolate the ranking
 // cohort after earlier recovery tests, then freeze an exact backfilled baseline.
 sql(`BEGIN;
 DELETE FROM public.attempts;
 DELETE FROM adaptive_private.legacy_answer_evidence;
 INSERT INTO public.attempts(id,user_id,question_id,is_correct,source,answered_at) VALUES
 (-300001,'${a.id}',${literal(qid)},false,'cbt',now()-interval '2 days'),
 (-300002,'${a.id}','p10-rank-api-old',true,'daily',now()-interval '1 day'),
 (-300003,'${b.id}','p10-rank-api-peer',true,'cbt',now()-interval '1 day');
 INSERT INTO public.profiles(id,display_name,avatar_id,photo_path) VALUES ('${a.id}','Synthetic ranked learner','a3',NULL);
 SELECT adaptive_private.backfill_legacy('${a.id}'::uuid);
 SELECT adaptive_private.backfill_legacy('${b.id}'::uuid);
 SELECT adaptive_private.freeze_ranking_baseline();
 COMMIT;`);
 const legacy=(await rpc("leaderboard",a.token,{})).data;
 const before=await invoke(handler,a,action);
 for(const k of ["board","you","total_ranked","min_questions"])assert.deepEqual(before[k],legacy[k],k);
 assert.equal(before.you.score,1);assert.equal(before.you.questions,2);
 assert.equal(JSON.stringify(before).includes("not-for-board"),false);
 assert.equal((await rpc("adaptive_ranking_preview",a.token,{p_user:a.id})).ok,false);
 assert.equal((await rpc("adaptive_ranking_preview",ANON_KEY,{p_user:a.id})).ok,false);
 const attempt=await invoke(handler,a,{action:"start",requestId:crypto.randomUUID(),setId:bank.setId,level:bank.level,mode:"exam"});
 const n=attempt.question_count,slot=bank.questions[0].correct_option_id+1;
 const submit={action:"submit",attemptId:attempt.id,expected:attempt.state_version,answers:String(slot)+"0".repeat(n-1),timingHex:"00000001"+"ffffffff".repeat(n-1),marked:"0".repeat(n),seen:"1"+"0".repeat(n-1)};
 const done=await invoke(handler,second,submit);assert.equal(done.correct,1);
 const after=await invoke(handler,a,action);
 assert.equal(after.you.score,2);assert.equal(after.you.questions,2);assert.equal(after.overlap,1);assert.equal(after.certified_exam.score,1);
 await invoke(handler,a,submit);assert.deepEqual(await invoke(handler,second,action),after);
 assert.deepEqual((await rpc("leaderboard",a.token,{})).data,legacy);
 assert.equal((await invoke(handler,b,action)).you.score,1);
 const revision=await invoke(handler,a,{action:"startRevision",attemptId:done.id,requestId:crypto.randomUUID(),criteria:"unanswered"});
 const rn=revision.question_count;
 await invoke(handler,a,{action:"submit",attemptId:revision.id,expected:revision.state_version,answers:"1".repeat(rn),timingHex:"00000001".repeat(rn),marked:"0".repeat(rn),seen:"1".repeat(rn)});
 assert.deepEqual(await invoke(handler,a,action),after);
 await invoke(handler,a,{...action,score:999},400);
 const client=createAttemptClient({ownerId:a.id,session:async()=>({userId:a.id,accessToken:a.token}),endpoint:base+"/api"});
 assert.deepEqual(await client.rankingPreview(),after);
 const fake=createAttemptClient({ownerId:a.id,session:async()=>({userId:a.id,accessToken:a.token}),endpoint:base+"/api",fetcher:async()=>new Response(JSON.stringify({data:{...after,overlap:99999}}),{status:200})});
 await assert.rejects(()=>fake.rankingPreview(),/invalid ranking preview/);
 console.log("PHASE10_RANKING_AUTH_API_OK");
 browser=await chromium.launch({headless:true});
 async function page(width,account){
  const p=await browser.newPage({viewport:{width,height:850},reducedMotion:"reduce"});
  await p.route("**/*",r=>r.request().url().startsWith(base+"/")?r.continue():r.abort());
  await p.addInitScript(({account,other})=>{
   let session={user:{id:account.id},access_token:account.token};const listeners=[];
   const q={select(){return q;},eq(){return q;},order(){return q;},limit(){return q;},lt(){return q;},gt(){return q;},in(){return q;},range(){return q;},maybeSingle(){return q;},then(ok,fail){return Promise.resolve({data:[],count:0,error:null}).then(ok,fail);}};
   const auth={configured:true,session:async()=>session,nameFrom:(u,n)=>n||"Synthetic learner",client:{from:()=>q,rpc:async()=>({data:null,error:null}),auth:{onAuthStateChange(cb){listeners.push(cb);return {data:{subscription:{unsubscribe(){}}}};}}}};
   window.akAuth=auth;const gate={enabled:true,async createClient(){const {stagingGate}=await import("/phase5-staging-auth.mjs");return stagingGate({auth,endpoint:"/api"}).createClient();}};
   window.akRankingStaging=gate;window.akAdaptiveStaging=gate;
   window.__switch=()=>{session={user:{id:other.id},access_token:other.token};listeners.forEach(cb=>cb("SIGNED_IN",session));};
  },{account,other:b});return p;
 }
 for(const width of [375,1280]){
  const p=await page(width,a);await p.goto(base+"/dashboard/?ranking=1");
  const board=p.locator('[data-section="board"]');await board.locator(".dashlbcard.is-you").waitFor();
  assert.match(await board.locator(".dashlbcard.is-you").textContent(),/2 marks/);
  await p.locator('[data-section="rank"]').getByText(/Ranking continuity/).waitFor();
  await p.evaluate(()=>window.__switch());await p.getByText("Your account changed. Log in again.",{exact:true}).waitFor();assert.equal(await board.count(),0);
  await p.close();
 }
 const unflagged=await page(375,a);await unflagged.goto(base+"/dashboard/");await unflagged.locator(".dashwelcome").waitFor();assert.equal(await unflagged.locator('[data-section="board"]').count(),0);await unflagged.close();
 const pageResult=await page(375,second);await pageResult.goto(base+"/exams/pgt/up-pgt/mock-tests/test-1/?attempt="+done.id+"&ranking=1");
 await pageResult.locator("#cbtBoard .cbt-lb.is-you").waitFor();
 await pageResult.locator("#cbtBoardSub").getByText(/Revision does not count/).waitFor();
 assert.ok(calls.filter(x=>x.action==="rankingPreview"&&x.status===200).length>=3);
 const logout=await fetch(root+"/auth/v1/logout?scope=local",{method:"POST",headers:{apikey:ANON_KEY,authorization:"Bearer "+a.token}});assert.ok(logout.ok);
 await invoke(handler,a,action,401);assert.deepEqual(await invoke(handler,second,action),after);
 console.log("PHASE10_RANKING_BUILT_BROWSER_OK");
 console.log("PHASE10_RANKING_REVOKED_SESSION_OK");
}finally{await browser?.close();await new Promise(r=>server.close(r));}
