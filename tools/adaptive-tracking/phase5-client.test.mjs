import assert from "node:assert/strict";
import {createAttemptClient,encodeSlots,decodeSlots} from "./phase5-client.mjs";
const u="00000000-0000-0000-0000-000000000001",v="00000000-0000-0000-0000-000000000002",id="00000000-0000-0000-0000-000000000003";
const slots=[{answer:0,elapsedMs:null,marked:false,seen:false},{answer:4,elapsedMs:1200,marked:true,seen:true}];
const enc=encodeSlots(slots);
assert.deepEqual(enc,{answers:"04",timingHex:"ffffffff000004b0",marked:"01",seen:"01"});
const a={id,user_id:u,question_count:2,state_version:0,completed_at:null,answers:enc.answers,timing:"\\x"+enc.timingHex,marked:enc.marked,seen:enc.seen};
assert.deepEqual(decodeSlots(a),slots);
let who=u,mode="ok",calls=[],state=a;
const fetcher=async(url,options)=>{
 const p=JSON.parse(options.body);calls.push(p);
 if(p.action==="resume")return Response.json({data:{attempt:state,questions:[{},{}]}});
 if(p.action==="save"||p.action==="submit"){
   if(mode==="conflict")return Response.json({error:"conflict"},{status:409});
   if(p.expected===state.state_version)state={...state,state_version:state.state_version+1,answers:p.answers,timing:"\\x"+p.timingHex,marked:p.marked,seen:p.seen};
   if(mode==="lost")throw Error("response lost");
   if(mode==="switch")who=v;
   return Response.json({data:state});
 }
 return Response.json({data:state});
};
const c=createAttemptClient({ownerId:u,session:async()=>({userId:who,accessToken:"synthetic"}),endpoint:"https://example.test/adaptive",fetcher});
await c.resume(id);
const changed=[{...slots[0],answer:1},slots[1]];
mode="lost";await assert.rejects(()=>c.save(changed),e=>e.status===0);assert.equal(c.snapshot().pending,true);
const lost=calls.at(-1);await assert.rejects(()=>c.save(slots),e=>e.status===409);await assert.rejects(()=>c.resume(id),e=>e.status===409);
mode="ok";const retried=await c.retry();assert.deepEqual(calls.at(-1),lost);assert.equal(retried.state_version,1);assert.equal(c.snapshot().pending,false);
mode="conflict";await assert.rejects(()=>c.save(slots),e=>e.status===409);assert.equal(c.snapshot().attempt,null);assert.equal(c.snapshot().pending,false);
mode="ok";await c.resume(id);mode="switch";await assert.rejects(()=>c.save(slots),e=>e.status===401);assert.equal(c.snapshot().invalidated,true);assert.equal(c.snapshot().attempt,null);
who=u;await assert.rejects(()=>c.resume(id),e=>e.status===401);
assert.throws(()=>encodeSlots([{answer:5,elapsedMs:null,marked:false,seen:false}]));
assert.throws(()=>decodeSlots({...a,timing:"bad"}));
console.log("PHASE5_CLIENT_ACKNOWLEDGEMENT_OK");
