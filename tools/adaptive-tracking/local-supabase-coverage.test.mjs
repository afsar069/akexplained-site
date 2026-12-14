// Local-only catalogue coverage and registration audit. No hosted credentials.
import assert from "node:assert/strict";
import {publicCatalogue,resolvePublicBank} from "./public-bank-resolver.mjs";
const {API_URL,SERVICE_ROLE_KEY}=process.env;
const base=new URL(API_URL);
assert.ok(base.protocol==="http:"&&["127.0.0.1","localhost"].includes(base.hostname)&&!base.username&&!base.password&&SERVICE_ROLE_KEY);
const excluded=[],catalogue=publicCatalogue(excluded);
assert.ok(catalogue.size>0);
assert.ok(catalogue.has("up-pgt-mock-test-1|all"));
assert.ok([...catalogue.values()].some(x=>x.id==="up-pgt-figures-of-speech-day-1"),"PGT day omitted");
assert.ok(![...catalogue.values()].some(x=>x.id==="up-pgt-mock-test-6"),"gated paper leaked");
const report=[],registered=[];
const ids=new Map();
for(const x of catalogue.values())for(const q of x.body.questions){
 if(typeof q.id!=="string")continue;
 if(!ids.has(q.id))ids.set(q.id,new Set());
 ids.get(q.id).add(x.id);
}
for(const x of catalogue.values()){
 const p=resolvePublicBank(catalogue,x.id,x.level);
 const qs=p.p_body.questions;
 const valid=qs.length<=10000&&new Set(qs.map(q=>q.id)).size===qs.length&&qs.every(q=>typeof q.id==="string"&&q.id.trim()&&q.id.length<=300&&typeof q.question==="string"&&q.question.trim()&&Array.isArray(q.options)&&q.options.length===4&&q.options.every(o=>typeof o==="string"&&o.trim())&&new Set(q.options).size===4&&Number.isInteger(q.correct_option_id)&&q.correct_option_id>=0&&q.correct_option_id<4);
 if(!valid){report.push({id:x.id,level:x.level,status:"unsupported_format"});continue;}
 if(qs.some(q=>ids.get(q.id)?.size>1)){report.push({id:x.id,level:x.level,status:"ambiguous_stable_id"});continue;}
 const r=await fetch(base.origin+"/rest/v1/rpc/adaptive_publish_free_bank",{method:"POST",redirect:"error",headers:{apikey:SERVICE_ROLE_KEY,authorization:"Bearer "+SERVICE_ROLE_KEY,"content-type":"application/json"},body:JSON.stringify(p)});
 const data=await r.json();
 if(!r.ok){
   // Expected catalogue conflicts remain explicit; unexpected transport/schema errors fail CI.
   if(!["22023","42501","PT409"].includes(data.code))throw Error("unexpected public sync failure: "+r.status+" "+String(data.code));
   report.push({id:x.id,level:x.level,status:"publication_blocked",code:data.code});continue;
 }
 assert.ok(Number.isSafeInteger(data)&&data>0);
 registered.push(data);report.push({id:x.id,level:x.level,status:"registered"});
}
assert.equal(report.length,catalogue.size);
assert.ok(registered.length>0);
assert.ok(report.some(x=>x.id==="up-pgt-mock-test-1"&&x.status==="registered"));
assert.ok(report.some(x=>x.id==="up-pgt-figures-of-speech-day-1"&&x.status==="registered"));
const counts=rows=>rows.reduce((a,x)=>(a[x.status]=(a[x.status]||0)+1,a),{});
console.log("PHASE4_PUBLIC_COVERAGE",JSON.stringify({eligible:catalogue.size,results:counts(report),excluded:counts(excluded)}));
for(const x of [...report.filter(x=>x.status!=="registered"),...excluded])console.log("PHASE4_COVERAGE_GAP",JSON.stringify(x));
console.log("PHASE4_PUBLIC_COVERAGE_OK");
