import assert from "node:assert/strict";
import {createAttemptClient} from "./phase5-client.mjs";
const owner="10000000-0000-4000-8000-000000000001",foreign="10000000-0000-4000-8000-000000000002",parent="10000000-0000-4000-8000-000000000003",child="10000000-0000-4000-8000-000000000004",requestId="10000000-0000-4000-8000-000000000005";
let user=owner,mode="ok",calls=[];
const opts={attempt_id:parent,wrong:1,unanswered:1,both:2,max_questions:1000};
const childAttempt={id:child,user_id:owner,request_id:requestId,set_id:"attempt-revision",mode:"revision",state_version:0,question_count:2,completed_at:null,answers:"00",timing:"\\xffffffffffffff",marked:"00",seen:"00"};
childAttempt.timing="\\x"+"ff".repeat(8);
const client=createAttemptClient({ownerId:owner,session:async()=>({userId:user,accessToken:"synthetic"}),endpoint:"https://example.test/adaptive",fetcher:async(url,req)=>{
 const p=JSON.parse(req.body);calls.push(p);
 if(mode==="lost")throw Error("network");
 if(mode==="switch")user=foreign;
 if(p.action==="revisionOptions")return Response.json({data:mode==="badCounts"?{...opts,both:3}:opts});
 return Response.json({data:mode==="exam"?{...childAttempt,mode:"exam"}:mode==="foreign"?{...childAttempt,user_id:foreign}:mode==="wrongRequest"?{...childAttempt,request_id:parent}:childAttempt});
}});
assert.deepEqual(await client.revisionOptions(parent),opts);
mode="badCounts";await assert.rejects(()=>client.revisionOptions(parent),e=>e.status===0);
await assert.rejects(()=>client.startRevision(parent,requestId,"invalid"),e=>e.status===400);
mode="lost";await assert.rejects(()=>client.startRevision(parent,requestId,"both"),e=>e.status===0);
const first=calls.at(-1);
mode="ok";assert.equal((await client.startRevision(parent,requestId,"both")).id,child);assert.deepEqual(calls.at(-1),first);
for(const m of ["exam","foreign","wrongRequest"]){mode=m;await assert.rejects(()=>client.startRevision(parent,requestId,"both"),e=>e.status===0);}
mode="switch";await assert.rejects(()=>client.startRevision(parent,requestId,"both"),e=>e.status===401);assert.equal(client.snapshot().invalidated,true);assert.equal(client.snapshot().attempt,null);
user=owner;await assert.rejects(()=>client.revisionOptions(parent),e=>e.status===401);
console.log("PHASE7_REVISION_CLIENT_OK");
