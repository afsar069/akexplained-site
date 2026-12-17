// Staging-only API adapter. No production route loads this module.
// Credentials are supplied exclusively by the server runtime.
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const key = /^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,199}$/;
const MAX_BODY=120000;
const fields={notebookQuestion:["action","stableId"],notebookAnswer:["action","stableId","version","previous","requestId","slot"],rankingPreview:["action"],adminOverview:["action","mode"],studentDetail:["action","mode"],studentOverview:["action"],instantStart:["action","requestId","setId","level","count"],instantResume:["action","attemptId"],instantAnswer:["action","attemptId","expected","index","slot"],instantFinish:["action","attemptId","expected"],startPriority:["action","requestId","count","includeUnanswered"],revisionImprovement:["action","attemptId"],learningTotals:["action"],revisionOptions:["action","attemptId"],startRevision:["action","attemptId","requestId","criteria"],notebookReference:["action"],notebookPreview:["action","stableId"],notebook:["action","source","state","after","limit","topic","period","writer","untagged","exam"],notebookSet:["action","stableId","operation"],notebookRetry:["action","requestId","items"],notebookLegacy:["action","after","limit"],start:["action","requestId","setId","level","mode"],save:["action","attemptId","expected","answers","timingHex","marked","seen"],submit:["action","attemptId","expected","answers","timingHex","marked","seen"],finish:["action","attemptId","expected"],review:["action","attemptId"],sourceMetadata:["action","setId","level"],legacyHistory:["action","limit","beforeId","setId"],history:["action","limit","beforeTime","beforeId","setId"],resume:["action","attemptId"],startSelection:["action","requestId","setId","level","layout","sources","primaryCount","count","minutes","negativeMilli"]};
class ApiError extends Error{constructor(status,message){super(message);this.status=status;}}
function invalid(){throw new ApiError(400,"invalid request");}
function requireId(v){if(typeof v!=="string"||!uuid.test(v))invalid();return v;}
function expected(v){if(!Number.isInteger(v)||v<0||v>2147483645)invalid();return v;}
function payload(b){
 const a=b.answers,n=typeof a==="string"?a.length:0;
 if(n<1||n>10000||!/^[0-4]+$/.test(a)||typeof b.timingHex!=="string"||b.timingHex.length!==8*n||!/^[a-fA-F0-9]+$/.test(b.timingHex)||typeof b.marked!=="string"||typeof b.seen!=="string"||b.marked.length!==n||b.seen.length!==n||!/^[01]+$/.test(b.marked)||!/^[01]+$/.test(b.seen))invalid();
 return {p_answers:a,p_timing:"\\x"+b.timingHex,p_marked:b.marked,p_seen:b.seen};
}
export function prepare(b,user){
 requireId(user);
 if(!b||typeof b!=="object"||Array.isArray(b)||!Object.hasOwn(fields,b.action)||Object.keys(b).length!==fields[b.action].length||Object.keys(b).some(k=>!fields[b.action].includes(k)))invalid();
 const p={p_user:user};
 if(b.action==="adminOverview"){if(!["exam","revision","daily"].includes(b.mode))invalid();return ["adaptive_admin_overview",{...p,p_mode:b.mode}];}
 if(b.action==="rankingPreview")return ["adaptive_ranking_preview",p];
 if(b.action==="studentOverview")return ["adaptive_student_overview",p];
 if(b.action==="studentDetail"){if(!["exam","revision","daily"].includes(b.mode))invalid();return ["adaptive_student_detail",{...p,p_mode:b.mode}];}
 if(b.action==="instantStart"){
   if(typeof b.setId!=="string"||b.setId.length>200||!/^iq-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(b.setId)||!["easy","hard","paper"].includes(b.level)||!Number.isInteger(b.count)||b.count<1||b.count>(b.level==="paper"?90:50))invalid();
   return ["adaptive_instant_start",{...p,p_request:requireId(b.requestId),p_set:b.setId,p_level:b.level,p_count:b.count}];
 }
 if(b.action==="instantResume")return ["adaptive_instant_resume",{...p,p_id:requireId(b.attemptId)}];
 if(b.action==="instantAnswer"){
   if(!Number.isInteger(b.index)||b.index<1||b.index>90||!Number.isInteger(b.slot)||b.slot<1||b.slot>4)invalid();
   return ["adaptive_instant_answer",{...p,p_id:requireId(b.attemptId),p_expected:expected(b.expected),p_index:b.index,p_slot:b.slot}];
 }
 if(b.action==="instantFinish")return ["adaptive_instant_finish",{...p,p_id:requireId(b.attemptId),p_expected:expected(b.expected)}];
 if(["start","startSelection"].includes(b.action)&&typeof b.setId==="string"&&b.setId.startsWith("iq-"))invalid();
 if(b.action==="startPriority"){
   if(!Number.isInteger(b.count)||b.count<1||b.count>50||typeof b.includeUnanswered!=="boolean")invalid();
   return ["adaptive_priority_start",{...p,p_request:requireId(b.requestId),p_count:b.count,p_include_unanswered:b.includeUnanswered}];
 }
 if(b.action==="revisionImprovement")return ["adaptive_revision_improvement",{...p,p_id:requireId(b.attemptId)}];
 if(b.action==="learningTotals")return ["adaptive_learning_totals",p];
 if(b.action==="revisionOptions")return ["adaptive_attempt_revision_options",{...p,p_id:requireId(b.attemptId)}];
 if(b.action==="startRevision"){
   if(!["wrong","unanswered","both"].includes(b.criteria))invalid();
   return ["adaptive_attempt_revision",{...p,p_id:requireId(b.attemptId),p_request:requireId(b.requestId),p_criteria:b.criteria}];
 }
 if(["start","startSelection"].includes(b.action)&&["attempt-revision","notebook-revision","priority-revision"].includes(b.setId))invalid();
 const nullableText=(v,n)=>v===null||(typeof v==="string"&&v.length>=1&&v.length<=n&&!/[\u0000-\u001f\u007f]/.test(v));
 const stable=v=>v!==null&&nullableText(v,300);
 if(b.action==="notebookReference")return ["adaptive_notebook_reference",p];
 if(b.action==="notebookQuestion"||b.action==="notebookAnswer"){
   if(!stable(b.stableId))invalid();
   const answer=b.action==="notebookAnswer";
   if(answer&&(!Number.isInteger(b.version)||b.version<1||b.version>2147483647||
     !Number.isInteger(b.slot)||b.slot<1||b.slot>4))invalid();
   return ["adaptive_notebook_drill",{...p,p_stable:b.stableId,p_version:answer?b.version:null,
     p_previous:answer&&b.previous!==null?requireId(b.previous):null,
     p_request:answer?requireId(b.requestId):null,p_slot:answer?b.slot:null}];
 }
 if(b.action==="notebookPreview"){
   if(!stable(b.stableId))invalid();
   return ["adaptive_notebook_preview",{...p,p_stable:b.stableId}];
 }
 if(b.action==="notebook"){
   if(!nullableText(b.source,200)||!nullableText(b.after,300)||![b.topic,b.period,b.writer,b.exam].every(v=>nullableText(v,200))||!["active","removed","all","keep","mastered","repeated"].includes(b.state)||!Number.isInteger(b.limit)||b.limit<1||b.limit>50||typeof b.untagged!=="boolean"||(b.untagged&&b.topic!==null))invalid();
   return ["adaptive_notebook_filtered",{...p,p_source:b.source,p_state:b.state,p_after:b.after,p_limit:b.limit,p_topic:b.topic,p_period:b.period,p_writer:b.writer,p_untagged:b.untagged,p_exam:b.exam}];
 }
 if(b.action==="notebookSet"){
   if(!stable(b.stableId)||!["keep","remove","restore"].includes(b.operation))invalid();
   return ["adaptive_notebook_set",{...p,p_stable:b.stableId,p_action:b.operation}];
 }
 if(b.action==="notebookRetry"){
   if(!Array.isArray(b.items)||b.items.length<1||b.items.length>50||!b.items.every(stable)||new Set(b.items).size!==b.items.length)invalid();
   return ["adaptive_notebook_retry",{...p,p_request:requireId(b.requestId),p_items:b.items}];
 }
 if(b.action==="notebookLegacy"){
   if(!nullableText(b.after,300)||!Number.isInteger(b.limit)||b.limit<1||b.limit>50)invalid();
   return ["adaptive_notebook_legacy",{...p,p_after:b.after,p_limit:b.limit}];
 }
 if(b.action==="startSelection"){
   const slug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
   const valid=(x,n)=>typeof x==="string"&&x.length<=n&&slug.test(x);
   if(!valid(b.setId,200)||!valid(b.level,50)||!["selected","custom"].includes(b.layout)||!Array.isArray(b.sources)||b.sources.length<1||b.sources.length>24||!Number.isInteger(b.primaryCount)||b.primaryCount<1||b.primaryCount>12||![b.primaryCount,b.primaryCount*2].includes(b.sources.length)||!Number.isInteger(b.count)||b.count<1||b.count>10000||!Number.isInteger(b.minutes)||b.minutes<1||b.minutes>120||![0,250,330].includes(b.negativeMilli)||b.sources.some(x=>!x||typeof x!=="object"||Array.isArray(x)||Object.keys(x).length!==2||!valid(x.setId,200)||!valid(x.level,50)))invalid();
   if(new Set(b.sources.map(x=>x.setId+"|"+x.level)).size!==b.sources.length)invalid();
   return ["adaptive_start_selection",{...p,p_request:requireId(b.requestId),p_group:b.setId,p_level:b.level,p_layout:b.layout,p_choices:b.sources,p_primary:b.primaryCount,p_count:b.count,p_minutes:b.minutes,p_negative:b.negativeMilli}];
 }
 if(b.action==="sourceMetadata"){
   if(typeof b.setId!=="string"||!key.test(b.setId)||typeof b.level!=="string"||b.level.length>50||!key.test(b.level))invalid();
   return ["adaptive_source_metadata",{...p,p_set:b.setId,p_level:b.level}];
 }
 if(b.action==="legacyHistory"){
   if(!Number.isInteger(b.limit)||b.limit<1||b.limit>50||(b.beforeId!==null&&(typeof b.beforeId!=="string"||!/^[1-9][0-9]{0,18}$/.test(b.beforeId)||BigInt(b.beforeId)>9223372036854775807n))||(b.setId!==null&&(typeof b.setId!=="string"||!key.test(b.setId))))invalid();
   return ["adaptive_legacy_history",{...p,p_before_id:b.beforeId,p_limit:b.limit,p_set:b.setId}];
 }
 if(b.action==="history"){
   if(!Number.isInteger(b.limit)||b.limit<1||b.limit>50||(b.beforeTime===null)!==(b.beforeId===null)|| (b.beforeTime!==null&&(typeof b.beforeTime!=="string"||b.beforeTime.length>40||!/^\d{4}-\d{2}-\d{2}T/.test(b.beforeTime)||!Number.isFinite(Date.parse(b.beforeTime))))|| (b.setId!==null&&(typeof b.setId!=="string"||!key.test(b.setId))))invalid();
   return ["adaptive_history",{...p,p_before_time:b.beforeTime,p_before_id:b.beforeId===null?null:requireId(b.beforeId),p_limit:b.limit,p_set:b.setId}];
 }
 if(b.action==="start"){
   if(typeof b.setId!=="string"||!key.test(b.setId)||typeof b.level!=="string"||b.level.length>50||!key.test(b.level)||!["exam","revision","daily"].includes(b.mode))invalid();
   return ["adaptive_start_registered",{...p,p_request:requireId(b.requestId),p_set:b.setId,p_level:b.level,p_mode:b.mode}];
 }
 p.p_id=requireId(b.attemptId);
 if(b.action==="review")return ["adaptive_review",p];
 if(b.action==="resume")return ["adaptive_resume",p];
 p.p_expected=expected(b.expected);
 if(b.action==="finish")return ["adaptive_finish",p];
 return ["adaptive_"+b.action,{...p,...payload(b)}];
}
async function body(req){
 const declared=req.headers.get("content-length");
 if(declared!==null&&(!/^\d+$/.test(declared)||Number(declared)>MAX_BODY))throw new ApiError(413,"payload too large");
 if(!req.body)invalid();
 const reader=req.body.getReader(),decoder=new TextDecoder("utf-8",{fatal:true});let bytes=0,s="";
 try{while(true){const r=await reader.read();if(r.done)break;bytes+=r.value.byteLength;if(bytes>MAX_BODY){await reader.cancel();throw new ApiError(413,"payload too large");}s+=decoder.decode(r.value,{stream:true});}s+=decoder.decode();return JSON.parse(s);}catch(e){if(e instanceof ApiError)throw e;invalid();}
}
export function createHandler({enabled=false,origin,authenticate,authorizeAction,rpc,preparePublicBank,historyEnabled=false,selectionEnabled=false,notebookEnabled=false,revisionEnabled=false,instantEnabled=false,analyticsEnabled=false,adminAnalyticsEnabled=false,rankingEnabled=false,publicExamMap}){
 if(typeof authenticate!=="function"||typeof rpc!=="function")throw Error("missing server dependencies");
 return async req=>{
  const requestOrigin=req.headers.get("origin");
  const headers={"content-type":"application/json","cache-control":"no-store","vary":"Origin","x-content-type-options":"nosniff"};
  if(requestOrigin&&requestOrigin===origin){headers["access-control-allow-origin"]=origin;headers["access-control-allow-headers"]="authorization,content-type";headers["access-control-allow-methods"]="POST,OPTIONS";}
  const res=(status,v)=>new Response(JSON.stringify(v),{status,headers});
  try{
    if(!enabled)return res(503,{error:"disabled"});
    if(requestOrigin&&requestOrigin!==origin)return res(403,{error:"not allowed"});
    if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
    if(req.method!=="POST")return res(405,{error:"method not allowed"});
    const auth=req.headers.get("authorization")||"";
    if(!/^Bearer [A-Za-z0-9._-]{16,8192}$/.test(auth))return res(401,{error:"authentication required"});
    const user=await authenticate(auth.slice(7));
    if(typeof user!=="string"||!uuid.test(user))return res(401,{error:"authentication required"});
    if(!(req.headers.get("content-type")||"").toLowerCase().startsWith("application/json"))return res(415,{error:"JSON required"});
    const input=await body(req);
    let [fn,params]=prepare(input,user);
    if(authorizeAction && authorizeAction(user,input.action)!==true)return res(403,{error:"not allowed"});
    if(["adaptive_history","adaptive_resume","adaptive_legacy_history"].includes(fn)&&!historyEnabled)return res(503,{error:"history disabled"});
    const proof=async (sources,max=24)=>{
      if(!Array.isArray(sources)||sources.length<1||sources.length>max)throw Error("invalid trusted source list");
      const banks=[];
      for(const source of sources){
        if(typeof source?.setId!=="string"||!key.test(source.setId)||typeof source.level!=="string"||!key.test(source.level))throw Error("invalid trusted source");
        const bank=preparePublicBank?await preparePublicBank(source.setId,source.level):null;
        if(bank!==null&&(!Number.isSafeInteger(bank)||bank<1))throw Error("invalid trusted bank id");
        if(bank!==null)banks.push(bank);
      }
      return [...new Set(banks)];
    };
    if(fn==="adaptive_ranking_preview"&&!rankingEnabled)return res(503,{error:"ranking preview disabled"});
    if(fn==="adaptive_admin_overview"&&(!adminAnalyticsEnabled||!analyticsEnabled||!historyEnabled||!revisionEnabled||!notebookEnabled))return res(503,{error:"admin analytics disabled"});
    if(["adaptive_student_overview","adaptive_student_detail"].includes(fn)&&(!analyticsEnabled||!historyEnabled||!revisionEnabled||!notebookEnabled))return res(503,{error:"analytics disabled"});
    if(fn.startsWith("adaptive_instant_")){
      if(!instantEnabled||!historyEnabled||!selectionEnabled||!revisionEnabled)return res(503,{error:"instant disabled"});
      if(typeof preparePublicBank!=="function")throw Error("missing trusted public resolver");
      if(fn==="adaptive_instant_start"){
        const banks=await proof([{setId:params.p_set,level:params.p_level}]);
        if(banks.length!==1)return res(403,{error:"not allowed"});
        params={...params,p_public_current:banks};
      }else{
        const loc=await rpc("adaptive_attempt_locator",{p_user:params.p_user,p_id:params.p_id});
        if(loc.error)return res(500,{error:"server error"});
        if(!loc.data||loc.data.kind!=="daily"||!Array.isArray(loc.data.sources)||loc.data.sources.length!==1||!loc.data.sources[0]?.setId?.startsWith("iq-"))return res(403,{error:"not allowed"});
        params={...params,p_public_current:await proof(loc.data.sources)};
      }
    }
    if(fn==="adaptive_priority_start"){
      if(!revisionEnabled||!selectionEnabled||!historyEnabled||!notebookEnabled)return res(503,{error:"priority disabled"});
      if(typeof preparePublicBank!=="function")throw Error("missing trusted public resolver");
      const loc=await rpc("adaptive_priority_sources",params);
      if(loc.error){const code=loc.error.code,status=code==="42501"?403:code==="PT409"?409:code==="22023"?400:500;return res(status,{error:status===403?"not allowed":status===409?"state conflict":status===400?"invalid request":"server error"});}
      if(!Array.isArray(loc.data)||loc.data.length>100)throw Error("invalid priority sources");
      if(!loc.data.length)return res(400,{error:"no eligible practice questions"});
      params={...params,p_public_current:await proof(loc.data,100)};
    }
    if(["adaptive_revision_improvement","adaptive_learning_totals"].includes(fn)&&(!revisionEnabled||!historyEnabled||!selectionEnabled))return res(503,{error:"revision disabled"});
    if(fn==="adaptive_attempt_revision"||fn==="adaptive_attempt_revision_options"){
      if(!revisionEnabled||!selectionEnabled||!historyEnabled)return res(503,{error:"revision disabled"});
      if(typeof preparePublicBank!=="function")throw Error("missing trusted public resolver");
      const loc=await rpc("adaptive_attempt_locator",{p_user:params.p_user,p_id:params.p_id});
      if(loc.error)return res(500,{error:"server error"});
      if(!loc.data)return res(403,{error:"not allowed"});
      params={...params,p_public_current:await proof(loc.data.sources??[{setId:loc.data.setId,level:loc.data.level}])};
    }
    if(fn.startsWith("adaptive_notebook_")){
      // Require the existing checked-action path, never issue notebook attempts
      // from a handler with unchecked save/review or disabled history.
      if(!notebookEnabled||!selectionEnabled||!historyEnabled)return res(503,{error:"notebook disabled"});
      if(fn==="adaptive_notebook_filtered"){
        if(typeof publicExamMap!=="function")throw Error("missing trusted exam catalogue");
        const map=await publicExamMap();
        if(!map||typeof map!=="object"||Array.isArray(map)||Object.keys(map).length>10000)throw Error("invalid trusted exam catalogue");
        params.p_public_exams=map;
      }
      if(["adaptive_notebook_retry","adaptive_notebook_preview","adaptive_notebook_drill"].includes(fn)){
        const loc=await rpc("adaptive_notebook_sources",fn!=="adaptive_notebook_retry"?{p_user:params.p_user,p_request:crypto.randomUUID(),p_items:[params.p_stable]}:params);
        if(loc.error){
          const code=loc.error.code;
          const status=code==="42501"?403:code==="PT409"?409:code==="22023"?400:500;
          return res(status,{error:status===403?"not allowed":status===409?"state conflict":status===400?"invalid request":"server error"});
        }
        if(!Array.isArray(loc.data)||!loc.data.length)return res(403,{error:"not allowed"});
        // Fail closed when no trusted public resolver is configured.
        if(typeof preparePublicBank!=="function")throw Error("missing trusted public resolver");
        params={...params,p_public_current:await proof(loc.data,100)};
      }
    }
    if(fn==="adaptive_source_metadata"){
      if(!historyEnabled||!selectionEnabled)return res(503,{error:"selection disabled"});
      params={...params,p_public_current:await proof([{setId:params.p_set,level:params.p_level}])};
    }
    if(fn==="adaptive_start_selection"){
      if(!historyEnabled||!selectionEnabled)return res(503,{error:"selection disabled"});
      params={...params,p_public_current:await proof(params.p_choices)};
    }
    const checked=selectionEnabled&&["adaptive_save","adaptive_submit","adaptive_finish","adaptive_review"].includes(fn);
    if(fn==="adaptive_resume"||checked){
      const loc=await rpc("adaptive_attempt_locator",{p_user:params.p_user,p_id:params.p_id});
      if(loc.error)return res(500,{error:"server error"});
      if(!loc.data)return res(403,{error:"not allowed"});
      const sources=loc.data.sources??[{setId:loc.data.setId,level:loc.data.level}];
      params={...params,p_public_current:await proof(sources)};
      if(checked){params.p_action=fn.slice("adaptive_".length);fn="adaptive_checked_action";}
    }
    // Optional trusted server resolver, never a browser-supplied source.
    if(fn==="adaptive_start_registered"&&(preparePublicBank||selectionEnabled)){
      const bank=preparePublicBank?await preparePublicBank(params.p_set,params.p_level):null;
      if(bank!==null&&(!Number.isSafeInteger(bank)||bank<1))throw Error("invalid trusted bank id");
      fn="adaptive_start_catalogued";
      params={...params,p_public_bank:bank};
    }
    const result=await rpc(fn,params);
    if(result.error){
      const code=result.error.code;
      const status=code==="PT503"?503:code==="42501"?403:code==="PT409"||code==="40001"||code==="55000"||code==="23505"?409:["22023","23514","22P02","22003"].includes(code)?400:500;
      return res(status,{error:status===503?"writes paused":status===403?"not allowed":status===409?"state conflict":status===400?"invalid request":"server error"});
    }
    return res(200,{data:result.data});
  }catch(e){return res(e instanceof ApiError?e.status:500,{error:e instanceof ApiError?e.message:"server error"});}
 };
}
// Supabase Auth server verifies the access token; no decoding-only trust.
// Service key is sent only to the configured server endpoint. Never log keys or token.
export function supabaseDependencies({url,anonKey,serviceKey,fetcher=fetch,requireReleaseSchema=false}){
 const base=new URL(url);
 if(base.protocol!=="https:"&&!(base.protocol==="http:"&&["localhost","127.0.0.1"].includes(base.hostname)))throw Error("invalid API URL");
 if(base.username||base.password||base.search||base.hash||base.pathname!=="/"||!anonKey||!serviceKey||anonKey===serviceKey)throw Error("invalid server configuration");
 const root=base.origin;
 const sessionRpc=requireReleaseSchema?"adaptive_release_session_active":"adaptive_session_active";
 return {
  authenticate:async token=>{
    const r=await fetcher(root+"/auth/v1/user",{headers:{apikey:anonKey,authorization:"Bearer "+token},redirect:"error"});
    if(r.status===401||r.status===403)return null;
    if(!r.ok)throw Error("auth service unavailable");
    const u=await r.json();
    if(u.is_anonymous===true||typeof u.id!=="string"||!uuid.test(u.id))return null;
    // The token was validated by Auth above; decoding here is ONLY to extract its session ID.
    let claims;
    try{const part=token.split(".")[1];claims=JSON.parse(atob(part.replace(/-/g,"+").replace(/_/g,"/")));}catch{return null;}
    if(claims.sub!==u.id||typeof claims.session_id!=="string"||!uuid.test(claims.session_id))return null;
    const session=await fetcher(root+"/rest/v1/rpc/"+sessionRpc,{method:"POST",redirect:"error",headers:{apikey:serviceKey,authorization:"Bearer "+serviceKey,"content-type":"application/json"},body:JSON.stringify({p_user:u.id,p_session:claims.session_id})});
    if(!session.ok)throw Error("session verification unavailable");
    return (await session.json())===true?u.id:null;
  },
  rpc:async (fn,p)=>{
    if(!["adaptive_start_registered","adaptive_start_catalogued","adaptive_save","adaptive_submit","adaptive_finish","adaptive_review","adaptive_history","adaptive_attempt_locator","adaptive_resume","adaptive_start_selection","adaptive_checked_action","adaptive_source_metadata","adaptive_legacy_history","adaptive_notebook_filtered","adaptive_notebook_set","adaptive_notebook_retry","adaptive_notebook_sources","adaptive_notebook_legacy","adaptive_notebook_reference","adaptive_notebook_preview","adaptive_notebook_drill","adaptive_attempt_revision","adaptive_attempt_revision_options","adaptive_revision_improvement","adaptive_learning_totals","adaptive_priority_start","adaptive_priority_sources","adaptive_instant_start","adaptive_instant_resume","adaptive_instant_answer","adaptive_instant_finish","adaptive_student_overview","adaptive_student_detail","adaptive_admin_overview","adaptive_ranking_preview"].includes(fn))throw Error("unapproved RPC");
    const r=await fetcher(root+"/rest/v1/rpc/"+fn,{method:"POST",redirect:"error",headers:{apikey:serviceKey,authorization:"Bearer "+serviceKey,"content-type":"application/json"},body:JSON.stringify(p)});
    const data=await r.json();return r.ok?{data}:{error:data};
  }
 };
}
