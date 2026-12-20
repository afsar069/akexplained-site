// Candidate only. No deployed Pages route imports this file. Server-only.
import {createHandler,supabaseDependencies} from "./phase3-api.mjs";
const PRODUCTION_REF="almlqoxcyzwieuwrgwry";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const refPattern=/^[a-z0-9]{20}$/;
const previewPattern=/^https:\/\/[a-z0-9-]+\.akexplained\.pages\.dev$/;
const route="/api/adaptive-preview";
function response(status,message){return new Response(JSON.stringify({error:message}),{status,headers:{"content-type":"application/json","cache-control":"private, no-store","x-content-type-options":"nosniff"}});}
export function legacyKeyMatches(value,ref,role){
 try{
  if(typeof value!=="string"||value.split(".").length!==3)return false;
  const part=value.split(".")[1];const claims=JSON.parse(atob(part.replace(/-/g,"+").replace(/_/g,"/")));
  return claims.ref===ref&&claims.role===role;
 }catch{return false;}
}
export function createPreviewRuntime({env={},catalogue,fetcher=fetch,providerBoundStaging=false}={}){
 // Modern opaque keys are allowed only for the explicit hosted staging adapter.
 // The adapter obtains them exclusively from provider-managed secrets and
 // verifies its own project binding. Generic Pages runtime remains JWT-only.
 // Default off, including on misconfiguration. No default project URL,
 // production key, localhost fallback, or user-controlled upstream.
 if(env.ADAPTIVE_PREVIEW_ENABLED!=="true")return async()=>response(503,"preview disabled");
 const origin=env.ADAPTIVE_PREVIEW_ORIGIN,ref=env.ADAPTIVE_PREVIEW_PROJECT_REF;
 const anonKey=env.ADAPTIVE_PREVIEW_ANON_KEY,serviceKey=env.ADAPTIVE_PREVIEW_SERVICE_ROLE_KEY;
 const modern=providerBoundStaging===true&&ref==="zxzdcrteovjcixpluuyc"&&
 typeof anonKey==="string"&&/^sb_publishable_[A-Za-z0-9_-]+$/.test(anonKey)&&
 typeof serviceKey==="string"&&/^sb_secret_[A-Za-z0-9_-]+$/.test(serviceKey);
 const raw=env.ADAPTIVE_PREVIEW_TEST_USERS;
 const users=typeof raw==="string"?raw.split(","):[]; 
 const flags=[env.ADAPTIVE_PREVIEW_RECEIPTS,env.ADAPTIVE_PREVIEW_RANKING,env.ADAPTIVE_PREVIEW_ADMIN];
 if(typeof origin!=="string"||!previewPattern.test(origin)||typeof ref!=="string"||!refPattern.test(ref)||ref===PRODUCTION_REF||
 (!modern&&(!legacyKeyMatches(anonKey,ref,"anon")||!legacyKeyMatches(serviceKey,ref,"service_role")))||anonKey===serviceKey||
 users.length<1||users.length>20||users.some(x=>!uuid.test(x))||new Set(users).size!==users.length||
 flags.some(x=>x!==undefined&&x!=="true"&&x!=="false")||!(catalogue instanceof Map))
 return async()=>response(503,"preview configuration invalid");
 return createBoundAdaptiveRuntime({ref,origin,anonKey,serviceKey,modern,users,catalogue,fetcher,
  useReceipts:env.ADAPTIVE_PREVIEW_RECEIPTS==="true",rankingEnabled:env.ADAPTIVE_PREVIEW_RANKING==="true",
  adminEnabled:env.ADAPTIVE_PREVIEW_ADMIN==="true"});
}

// Server-only shared transport. Callers authenticate their deployment and validate config first.
export function createBoundAdaptiveRuntime({ref,origin,anonKey,serviceKey,modern,users,catalogue,fetcher,
 useReceipts=false,rankingEnabled=false,adminEnabled=false,requireReleaseSchema=false,studentMode="off"}){
 const root="https://"+ref+".supabase.co",allowed=new Set(users),receipts=new Map();
 // Snapshot trusted server-built public catalogue; never accept an upstream
 // URL, bank body or service key from a request.
 const banks=new Map(),examMap=Object.create(null);
 try{
  for(const [key,item] of catalogue){
   if(typeof item?.id!=="string"||typeof item.level!=="string"||key!==item.id+"|"+item.level||
     item.body?.setId!==item.id||item.body?.level!==item.level||!Array.isArray(item.body.questions)||
     !item.body.questions.length||!Number.isFinite(item.pace)||item.pace<=0||
     !(item.examId===null||typeof item.examId==="string"))throw Error("invalid catalogue");
   if(Object.hasOwn(examMap,item.id)&&examMap[item.id]!==item.examId)throw Error("ambiguous catalogue");
   examMap[item.id]=item.examId;
   banks.set(key,{p_body:structuredClone(item.body),p_kind:"standard",p_duration:60*Math.max(5,Math.min(120,Math.round(item.body.questions.length*item.pace/60))),p_correct:1000,p_wrong:0});
  }
 }catch{return async()=>response(503,"preview configuration invalid");}
 if(!banks.size)return async()=>response(503,"preview configuration invalid");
 const safeFetch=(input,init)=>{
  if(new URL(input).origin!==root)throw Error("unexpected upstream");
  // Opaque elevated keys are sent on apikey only, never as bearer JWTs.
  // Auth user JWTs retain their original Authorization header.
  if(modern&&init?.headers?.apikey===serviceKey){
   const headers={...init.headers};
   if(headers.authorization==="Bearer "+serviceKey)delete headers.authorization;
   return fetcher(input,{...init,headers,redirect:"error"});
  }
  return fetcher(input,{...init,redirect:"error"});
 };
 const deps=supabaseDependencies({url:root,anonKey,serviceKey,fetcher:safeFetch,requireReleaseSchema});
 async function rpc(fn,params){
  const r=await safeFetch(root+"/rest/v1/rpc/"+fn,{method:"POST",headers:{apikey:serviceKey,authorization:"Bearer "+serviceKey,"content-type":"application/json"},body:JSON.stringify(params)});
  if(!r.ok)throw Error("trusted publication unavailable");return r.json();
 }
 async function preparePublicBank(setId,level){
  const key=setId+"|"+level,params=banks.get(key);
  if(!params)return null;
  if(!useReceipts)return rpc("adaptive_publish_free_bank",params);
  const old=receipts.get(key);
  if(old&&await rpc("adaptive_confirm_free_bank_receipt",{p_set:setId,p_level:level,p_bank:old.bank_id,p_fingerprint:old.fingerprint})===true)return old.bank_id;
  receipts.delete(key);
  const result=await rpc("adaptive_publish_free_bank_receipt",params);
  if(!Number.isSafeInteger(result?.bank_id)||result.bank_id<1||!(/^[0-9a-f]{64}$/).test(result.fingerprint))throw Error("invalid receipt");
  receipts.set(key,result);return result.bank_id;
 }
 // Only production may admit other authenticated students. Never expand preview,
 // admin, analytics or revision privileges through the account saving switch.
 const students = requireReleaseSchema && ref===PRODUCTION_REF && origin==="https://akexplained.com" &&
   ["read","save","learn"].includes(studentMode);
 const readActions=new Set(["history","legacyHistory","sourceMetadata","resume","review","instantResume"]);
 const saveActions=new Set(["startSelection","save","submit","finish","instantStart","instantAnswer","instantFinish"]);
 const learningActions=new Set(["studentOverview","studentDetail","notebookReference","notebook","notebookLegacy",
   "notebookPreview","notebookQuestion","notebookAnswer","notebookSet","notebookRetry","startPriority","revisionOptions","startRevision","revisionImprovement"]);
 const handler=createHandler({enabled:true,origin,...deps,
 authorizeAction:(user,action)=>allowed.has(user) || (students &&
   (readActions.has(action) || (studentMode!=="read" && saveActions.has(action)) ||
    (studentMode==="learn" && learningActions.has(action)))),
 authenticate:async token=>{
  const u=await deps.authenticate(token);return allowed.has(u)||students?u:null;
 },preparePublicBank,publicExamMap:()=>examMap,historyEnabled:true,selectionEnabled:true,notebookEnabled:true,revisionEnabled:true,instantEnabled:true,analyticsEnabled:true,adminAnalyticsEnabled:adminEnabled,rankingEnabled});
 return async req=>{
  const url=new URL(req.url);
  if(url.origin!==origin||url.pathname!==route||url.search||req.headers.get("origin")!==origin)return response(403,"not allowed");
  const r=await handler(req);const headers=new Headers(r.headers);headers.set("cache-control","private, no-store");
  return new Response(r.body,{status:r.status,headers});
 };
}
