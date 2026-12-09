const {packAttempt, unpackAttempt, resolveOrder} = require("./codec.cjs");
function runCodecTests() {
  let passed=0;
  const equal=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw new Error("mismatch");passed++;};
  const rejects=f=>{let thrown=false;try{f()}catch(e){thrown=true;}if(!thrown)throw new Error("expected rejection");passed++;};
  for(const n of [1,7,8,9,50,90,100,150]){
    const slots=Array.from({length:n},(_,i)=>({answer:i%5,elapsedMs:i%13===0?null:(i*7919)%180000,marked:i%11===0,seen:i%13!==0}));
    for(const refs of [null,Array.from({length:n},(_,i)=>n-i)]){
      const p=packAttempt(slots,refs);equal(unpackAttempt(p),{slots,refs});equal(p.timing.length,4*n);equal(p.marked.length,Math.ceil(n/8));equal(p.order?.length??0,refs?4*n:0);
    }
  }
  const a={answer:1,elapsedMs:0,marked:false,seen:true},b={answer:0,elapsedMs:null,marked:true,seen:false};
  const old=[{versionId:1,optionIds:["A","B","C","D"],correctOptionId:"A"},{versionId:2,optionIds:["D","C","B","A"],correctOptionId:"A"}];
  const p=packAttempt([a,b],[2,1]);
  const decoded=resolveOrder(p,old);
  equal(decoded.map(x=>[x.questionVersionId,x.selectedOptionId,x.isCorrect]),[[2,"D",false],[1,null,null]]);
  rejects(()=>resolveOrder(p,[{...old[0],versionId:3},{...old[1],versionId:4}]));
  equal(resolveOrder(packAttempt([a,b]),old)[0].isCorrect,true);
  rejects(()=>packAttempt([{...a,answer:5}]));rejects(()=>packAttempt([{...a,answer:null}]));rejects(()=>packAttempt([{...a,elapsedMs:-1}]));rejects(()=>packAttempt([{...a,elapsedMs:0xffffffff}]));rejects(()=>packAttempt([a,b],[1,1]));rejects(()=>packAttempt([a],[0]));rejects(()=>packAttempt([]));rejects(()=>unpackAttempt({...p,version:9}));rejects(()=>unpackAttempt({...p,answers:"10x"}));rejects(()=>unpackAttempt({...p,timing:new Uint8Array(1)}));rejects(()=>unpackAttempt({...p,marked:new Uint8Array([1])}));rejects(()=>unpackAttempt({...p,order:new Uint8Array(1)}));
  equal(unpackAttempt(packAttempt([{...a,elapsedMs:0xfffffffe}],[0xffffffff])).slots[0].elapsedMs,0xfffffffe);
  return passed;
}
console.log("Assertions passed:", runCodecTests());
