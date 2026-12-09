// Phase 4, isolated only. Call with an account-owned database evidence row and
// trusted immutable source metadata, never student-provided bank metadata.
// A legacy client result remains a reported result, NOT a server-scored attempt.
const isObject=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
const own=(o,k)=>Object.hasOwn(o,k);
const id=v=>typeof v==="string"&&v.length>0&&v.length<=200;
const uuid=v=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const positive=v=>Number.isSafeInteger(v)&&v>0;
const incomplete=reason=>({status:"partial",reason});
function sparse(value,n,valid,optional=false){
 if(value===undefined&&optional)return Object.create(null);
 if(!isObject(value))return null;
 const out=Object.create(null);
 for(const [k,v] of Object.entries(value)){
  if(!/^(0|[1-9][0-9]*)$/.test(k)||Number(k)>=n||!valid(v))return null;
  out[k]=v;
 }
 return out;
}
export function classifySavedResult({ownerId,row,provenance,lookupBank}){
 if(!uuid(ownerId)||!isObject(row)||row.user_id!==ownerId||provenance!=="account_owned_database")
   return {status:"denied",reason:"unverified_ownership"};
 const s=row.state;
 if(!isObject(s)||s.done!==true||!id(s.setId)||s.setId!==row.set_id||!positive(s.endedAt)||String(s.endedAt)!==String(row.ended_at)||!positive(s.count)||s.count>10000||!Array.isArray(s.questionIds)||s.questionIds.length!==s.count||!s.questionIds.every(id)||new Set(s.questionIds).size!==s.count||!id(s.level))
   return incomplete("invalid_saved_state");
 // Custom composite revs/refs and mixed levels need separately verified manifests.
 // Do not fabricate missing moreRev (including expired legacy attempts).
 if(s.custom!==undefined||s.setId.endsWith("-custom"))return incomplete("custom_manifest_required");
 if(!positive(s.rev))return incomplete("missing_source_revision");
 if(s.more!==undefined&&s.more!==""&&!id(s.more))return incomplete("invalid_more_level");
 if(s.more&&(s.more===s.level||!positive(s.moreRev)))return incomplete("missing_additional_revision");
 const pick=sparse(s.pick,s.count,v=>Number.isInteger(v)&&v>=0&&v<4);
 const spent=sparse(s.spent,s.count,v=>Number.isSafeInteger(v)&&v>=0,true);
 if(!pick||!spent)return incomplete("invalid_answer_or_timing");
 if(typeof lookupBank!=="function")return incomplete("trusted_catalogue_unavailable");
 const specs=[{level:s.level,rev:s.rev},...(s.more?[{level:s.more,rev:s.moreRev}]:[])];
 const pool=new Map();
 for(const spec of specs){
   const bank=lookupBank(s.setId,spec.level,spec.rev);
   // Match the original SOURCE revision; never substitute internal bank rev.
   if(!bank||bank.setId!==s.setId||bank.level!==spec.level||bank.sourceRev!==spec.rev||bank.immutable!==true||!Array.isArray(bank.questions)||bank.questions.length<1)
     return incomplete("source_revision_unavailable");
   if(bank.allowed!==true)return {status:"denied",reason:"source_access_denied"};
   if(!positive(bank.bankVersionId))return incomplete("invalid_trusted_manifest");
   for(const q of bank.questions){
     if(!isObject(q)||!id(q.id)||!positive(q.questionVersionId)||!Array.isArray(q.options)||q.options.length!==4||!q.options.every(o=>typeof o==="string")||pool.has(q.id))
       return incomplete("ambiguous_or_unsupported_manifest");
     pool.set(q.id,{questionVersionId:q.questionVersionId,bankVersionId:bank.bankVersionId});
   }
 }
 if(s.questionIds.some(q=>!pool.has(q)))return incomplete("question_identity_mismatch");
 // Preserve original slot order, including valid shorter/reordered tests.
 // A missing pick in a validated completed state is a reported skip, while
 // missing timing is unknown. No server correctness, marks or run ID inferred.
 return {status:"recoverable_reported_result",provenance:"account_owned_database",setId:s.setId,endedAt:s.endedAt,slots:s.questionIds.map((questionId,i)=>({questionId,...pool.get(questionId),selectedOption:own(pick,String(i))?pick[i]:null,reportedSkipped:!own(pick,String(i)),elapsedSeconds:own(spent,String(i))?spent[i]:null})),serverScored:false,legacyRunId:null};
}
// Existing akq keys are device scoped, not account scoped. A browser cache
// cannot establish who answered it, even when a logged-in user presents it.
export function classifyLegacyBrowserCache(){return {status:"denied",reason:"device_cache_ownership_unverified"};}
