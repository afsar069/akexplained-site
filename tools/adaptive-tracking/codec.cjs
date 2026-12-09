// Experimental v1 codec. Not loaded by the production site.
function packAttempt(slots, refs = null) {
  if (!Array.isArray(slots) || slots.length < 1 || slots.length > 10000) throw new Error("invalid slot count");
  const n=slots.length, marked=new Uint8Array(Math.ceil(n/8)), seen=new Uint8Array(Math.ceil(n/8)), timing=new Uint8Array(4*n), timingView=new DataView(timing.buffer);
  let answers="";
  for(let i=0;i<n;i++){
    const s=slots[i];
    if(!s||!Number.isInteger(s.answer)||s.answer<0||s.answer>4||typeof s.marked!=="boolean"||typeof s.seen!=="boolean")throw new Error("invalid slot");
    if(s.elapsedMs!==null&&(!Number.isInteger(s.elapsedMs)||s.elapsedMs<0||s.elapsedMs>0xfffffffe))throw new Error("invalid elapsed");
    answers+=String(s.answer);timingView.setUint32(4*i,s.elapsedMs===null?0xffffffff:s.elapsedMs,false);
    if(s.marked)marked[i>>3]|=1<<(7-(i%8));if(s.seen)seen[i>>3]|=1<<(7-(i%8));
  }
  let order=null;
  if(refs!==null){
    if(!Array.isArray(refs)||refs.length!==n||new Set(refs).size!==n)throw new Error("invalid ordered refs");
    order=new Uint8Array(4*n);const v=new DataView(order.buffer);
    for(let i=0;i<n;i++){if(!Number.isInteger(refs[i])||refs[i]<1||refs[i]>0xffffffff)throw new Error("invalid question version reference");v.setUint32(i*4,refs[i],false);}
  }
  return {version:1,count:n,answers,timing,marked,seen,order};
}

function unpackAttempt(p) {
  if(!p||p.version!==1||!Number.isInteger(p.count)||p.count<1||p.count>10000)throw new Error("invalid encoding");
  const n=p.count,k=Math.ceil(n/8);
  if(typeof p.answers!=="string"||p.answers.length!==n||!/^[0-4]+$/.test(p.answers))throw new Error("invalid answers");
  for(const [a,len] of [[p.timing,4*n],[p.marked,k],[p.seen,k]])if(!(a instanceof Uint8Array)||a.length!==len)throw new Error("invalid payload length");
  if(p.order!==null&&(!(p.order instanceof Uint8Array)||p.order.length!==4*n))throw new Error("invalid order length");
  if(n%8){const mask=(1<<(8-n%8))-1;if((p.marked[k-1]&mask)||(p.seen[k-1]&mask))throw new Error("nonzero padding");}
  const tv=new DataView(p.timing.buffer,p.timing.byteOffset,p.timing.byteLength),ov=p.order===null?null:new DataView(p.order.buffer,p.order.byteOffset,p.order.byteLength);
  const slots=[],refs=ov?[]:null;
  for(let i=0;i<n;i++){const t=tv.getUint32(i*4,false);slots.push({answer:Number(p.answers[i]),elapsedMs:t===0xffffffff?null:t,marked:!!(p.marked[i>>3]&(1<<(7-i%8))),seen:!!(p.seen[i>>3]&(1<<(7-i%8)))});if(ov)refs.push(ov.getUint32(4*i,false));}
  if(refs&&(refs.includes(0)||new Set(refs).size!==n))throw new Error("invalid ordered references");
  return {slots,refs};
}

function resolveOrder(payload,immutableManifest){
  const {slots,refs}=unpackAttempt(payload);
  if(!Array.isArray(immutableManifest)||!immutableManifest.length)throw new Error("manifest required");
  const manifestIds=immutableManifest.map(q=>q.versionId);
  if(manifestIds.some(x=>!Number.isInteger(x)||x<1||x>0xffffffff)||new Set(manifestIds).size!==manifestIds.length)throw new Error("invalid manifest identity");
  const ids=refs??manifestIds;
  if(ids.length!==slots.length)throw new Error("manifest count mismatch");
  const lookup=new Map(immutableManifest.map(q=>[q.versionId,q]));
  return ids.map((id,i)=>{const q=lookup.get(id);if(!q||!Array.isArray(q.optionIds)||q.optionIds.length!==4||new Set(q.optionIds).size!==4||!q.optionIds.includes(q.correctOptionId))throw new Error("unsupported manifest");const slot=slots[i];const selected=slot.answer===0?null:q.optionIds[slot.answer-1];return {questionVersionId:id,selectedOptionId:selected,isCorrect:selected===null?null:selected===q.correctOptionId,elapsedMs:slot.elapsedMs,marked:slot.marked,seen:slot.seen};});
}

module.exports = {packAttempt, unpackAttempt, resolveOrder};
