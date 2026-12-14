// Final entitlement and timer matrix. Disposable loopback stack only.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createStagedRuntime} from "./phase10-staged-runtime.mjs";
const {API_URL,DB_URL,ANON_KEY,SERVICE_ROLE_KEY}=process.env;
assert.ok([API_URL,DB_URL].every(x=>["localhost","127.0.0.1"].includes(new URL(x).hostname)));
const root=new URL(API_URL).origin,origin="https://staging.example.test";
const sql=s=>execFileSync("psql",[DB_URL,"-X","-v","ON_ERROR_STOP=1","-At","-c",s],{encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();
const quote=s=>"'"+s.replaceAll("'","''")+"'";
async function login(label,create=true){
 const email="synthetic-p10-entitlement-"+label+"@example.test",password="SyntheticEntitlement-2026-Only!";
 if(create){const r=await fetch(root+"/auth/v1/admin/users",{method:"POST",headers:{apikey:SERVICE_ROLE_KEY,authorization:"Bearer "+SERVICE_ROLE_KEY,"content-type":"application/json"},body:JSON.stringify({email,password,email_confirm:true})});assert.ok(r.ok);}
 const r=await fetch(root+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:ANON_KEY,"content-type":"application/json"},body:JSON.stringify({email,password})});assert.ok(r.ok);const j=await r.json();
 assert.match(j.user.id,/^[0-9a-f-]{36}$/);return {id:j.user.id,token:j.access_token};
}
const a=await login("learner"),b=await login("learner",false),foreign=await login("other");
assert.equal(a.id,b.id);assert.notEqual(a.token,b.token);
const opts={url:root,anonKey:ANON_KEY,serviceKey:SERVICE_ROLE_KEY,origin,enabled:true};
const original=createStagedRuntime(opts),receipt=createStagedRuntime({...opts,receiptEnabled:true,rankingEnabled:true});
async function call(h,who,body,status=200){
 const r=await h(new Request(root+"/adaptive-test-api",{method:"POST",headers:{origin,"content-type":"application/json",...(who?{authorization:"Bearer "+who.token}:{})},body:JSON.stringify(body)}));
 const j=await r.json();assert.equal(r.status,status,body.action);assert.equal(r.headers.get("cache-control"),"no-store");
 if(status!==200)assert.deepEqual(Object.keys(j),["error"]);return j.data;
}
const sid="p10-final-paid",loginId="p10-final-login",lv="all";
function bank(id,rev=1,corrected=false){
 const questions=[{id:id+"-q1",question:"Synthetic question one",options:["A","B","C","D"],correct_option_id:0},{id:id+"-q2",question:"Synthetic question two",options:["A","B","C","D"],correct_option_id:1}];
 if(corrected){questions.reverse();questions[1].options=["D","C","B","A"];questions[1].correct_option_id=3;}
 return {setId:id,level:lv,rev,questions};
}
const make=(id,access)=>"INSERT INTO public.mcq_papers(set_id,level,access,status,rev,body) VALUES("+[quote(id),quote(lv),quote(access),"'live'","1",quote(JSON.stringify(bank(id)))+"::jsonb"].join(",")+")";
sql("DELETE FROM public.site_access; "+make(sid,"paid")+"; "+make(loginId,"login"));
const start=id=>({action:"start",requestId:crypto.randomUUID(),setId:id,level:lv,mode:"exam"});
const resume=id=>({action:"resume",attemptId:id});
const payload=(id,expected=0,answers="10")=>({action:"save",attemptId:id,expected,answers,timingHex:"00000001ffffffff",marked:"00",seen:"10"});
await call(receipt,null,start(sid),401);
await call(receipt,a,start(sid),403);
const l=await call(original,a,start(loginId));assert.equal((await call(receipt,b,resume(l.id))).questions.length,2);
await call(receipt,foreign,resume(l.id),403);
sql("INSERT INTO public.passes VALUES ('"+a.id+"',now()-interval '1 hour',now()+interval '1 hour')");
const req=start(sid),p=await call(original,a,req);
const old=await call(receipt,b,resume(p.id));assert.equal(old.questions[0].id,sid+"-q1");
assert.ok(old.questions.every(q=>!Object.hasOwn(q,"correct_option_id")&&!Object.hasOwn(q,"correct_slot")&&!Object.hasOwn(q,"explanation")));
const saved=await call(receipt,a,payload(p.id));assert.equal(saved.state_version,1);
await call(receipt,foreign,resume(p.id),403);
await call(receipt,foreign,payload(p.id,1),403);
sql("UPDATE public.passes SET ends_at=now()-interval '1 second' WHERE user_id='"+a.id+"'");
for(const h of [original,receipt]){
 await call(h,b,req,403);await call(h,b,resume(p.id),403);
 await call(h,b,payload(p.id,1),403);
 await call(h,b,{...payload(p.id,1),action:"submit"},403);
 await call(h,b,{action:"finish",attemptId:p.id,expected:1},403);
}
sql("INSERT INTO public.site_access VALUES(now()+interval '1 hour')");
assert.equal((await call(receipt,b,resume(p.id))).attempt.answers,"10");
sql("UPDATE public.site_access SET free_trial_until=now()-interval '1 second'");
await call(receipt,b,resume(p.id),403);
sql("UPDATE public.passes SET ends_at=now()+interval '1 hour' WHERE user_id='"+a.id+"'");
assert.equal((await call(original,b,resume(p.id))).attempt.state_version,1);
sql("UPDATE public.mcq_papers SET status='draft' WHERE set_id="+quote(sid));
await call(receipt,b,resume(p.id),403);await call(original,b,start(sid),403);
sql("UPDATE public.mcq_papers SET status='live',rev=2,body="+quote(JSON.stringify(bank(sid,2,true)))+"::jsonb WHERE set_id="+quote(sid));
 // Stale pointer cannot authorize an old resume before trusted re-publication.
await call(receipt,b,resume(p.id),403);
const fresh=await call(receipt,b,start(sid));
assert.notEqual(fresh.bank_version_id,p.bank_version_id);
const next=await call(original,b,resume(fresh.id));assert.equal(next.questions[0].id,sid+"-q2");
const preserved=await call(receipt,b,resume(p.id));assert.deepEqual(preserved.questions,old.questions);assert.equal(preserved.attempt.answers,"10");
const done=await call(original,b,{...payload(p.id,1),action:"submit"});
assert.equal(done.correct,1);assert.equal(done.score_milli,1000);
const review=await call(receipt,b,{action:"review",attemptId:p.id});assert.equal(review[0].correct_slot,1);
sql("UPDATE public.mcq_papers SET status='draft' WHERE set_id="+quote(sid));
await call(receipt,b,{action:"review",attemptId:p.id},403);
await call(receipt,b,{action:"startRevision",attemptId:p.id,requestId:crypto.randomUUID(),criteria:"unanswered"},403);
sql("UPDATE public.mcq_papers SET status='live' WHERE set_id="+quote(sid));
assert.deepEqual(await call(original,a,{action:"review",attemptId:p.id}),review);
console.log("PHASE10_ENTITLEMENT_CORRECTION_ROLLBACK_OK");
 // Controlled expired fixture from acknowledged state, no clock sleeps or live edits.
const expired=sql("INSERT INTO public.adaptive_attempts(user_id,request_id,bank_version_id,set_id,mode,state_version,encoding_version,question_count,answers,timing,marked,seen,started_at,deadline) SELECT user_id,gen_random_uuid(),bank_version_id,set_id,mode,state_version,encoding_version,question_count,answers,timing,marked,seen,now()-interval '10 minutes',now()-interval '1 minute' FROM public.adaptive_attempts WHERE id='"+p.id+"' RETURNING id");
 // psql -At with INSERT RETURNING emits a command tag; extract only the UUID.
const expiredId=expired.split("\n")[0];assert.match(expiredId,/^[0-9a-f-]{36}$/);
const ex=await call(receipt,b,resume(expiredId));assert.equal(ex.status,"expired");assert.equal(ex.remaining_seconds,0);assert.equal(ex.attempt.answers,"10");
await call(receipt,b,payload(expiredId,ex.attempt.state_version,"20"),409);
await call(original,b,{...payload(expiredId,ex.attempt.state_version,"20"),action:"submit"},409);
const closed=await call(receipt,b,{action:"finish",attemptId:expiredId,expected:ex.attempt.state_version});
assert.equal(closed.correct,1);assert.equal(closed.answers,"10");
assert.equal((await call(original,a,{action:"finish",attemptId:expiredId,expected:ex.attempt.state_version})).id,closed.id);
console.log("PHASE10_EXPIRED_ACKNOWLEDGED_STATE_OK");
const get=await receipt(new Request(root+"/adaptive-test-api",{method:"GET",headers:{authorization:"Bearer "+a.token,origin}}));
assert.equal(get.status,405);assert.equal(get.headers.get("cache-control"),"no-store");
const rpc=await fetch(root+"/rest/v1/rpc/adaptive_review",{method:"POST",headers:{apikey:ANON_KEY,authorization:"Bearer "+a.token,"content-type":"application/json"},body:JSON.stringify({p_user:a.id,p_id:p.id})});assert.equal(rpc.ok,false);
console.log("PHASE10_FINAL_API_BOUNDARY_OK");
