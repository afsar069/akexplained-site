// Stage-only Supabase Edge adapter. Never deploy to production.
import {createPreviewRuntime} from "./phase11-preview-runtime.mjs";
const STAGE_REF="zxzdcrteovjcixpluuyc";
const ROOT="https://"+STAGE_REF+".supabase.co";
const paths=new Set(["/adaptive-staging-smoke","/functions/v1/adaptive-staging-smoke"]);
const syntheticCatalogue=new Map([["p11-hosted-smoke|all",{
 id:"p11-hosted-smoke",level:"all",pace:40,examId:null,
 body:{setId:"p11-hosted-smoke",level:"all",rev:1,questions:[
  {id:"p11-hosted-smoke-q1",question:"Synthetic staging question 1",options:["A","B","C","D"],correct_option_id:0},
  {id:"p11-hosted-smoke-q2",question:"Synthetic staging question 2",options:["A","B","C","D"],correct_option_id:1}
 ]}
}]]);
const deny=(status,error)=>new Response(JSON.stringify({error}),{status,headers:{"content-type":"application/json","cache-control":"private, no-store","x-content-type-options":"nosniff"}});
export function createHostedEdgeAdapter(env={},fetcher=fetch,publicCatalogue=null){
 // Provider-bound URL is a hard guard. No credentials in source or browser.
 if(env.SUPABASE_URL!==ROOT||env.ADAPTIVE_STAGING_ENABLED!=="true")return async()=>deny(503,"staging disabled");
 const origin=env.ADAPTIVE_STAGING_ORIGIN;
 // Modern keys are read only from built-in provider-managed secret dictionaries.
 // Legacy keys remain valid only if the existing strict JWT check passes.
 const defaultKey=(raw,prefix)=>{
  try{const k=JSON.parse(raw).default;return typeof k==="string"&&k.startsWith(prefix)?k:null;}
  catch{return null;}
 };
 const publishable=defaultKey(env.SUPABASE_PUBLISHABLE_KEYS,"sb_publishable_");
 const secret=defaultKey(env.SUPABASE_SECRET_KEYS,"sb_secret_");
 const useModern=Boolean(publishable&&secret);
 const deploymentBound=typeof env.DENO_DEPLOYMENT_ID==="string"&&env.DENO_DEPLOYMENT_ID.startsWith(STAGE_REF+"_");
 if(useModern&&!deploymentBound)return async()=>deny(503,"preview configuration invalid");
 const anonKey=useModern?publishable:env.SUPABASE_ANON_KEY;
 const serviceKey=useModern?secret:env.SUPABASE_SERVICE_ROLE_KEY;
 // Only an internally generated public-only map may extend the synthetic bank.
 if(publicCatalogue!==null&&(!(publicCatalogue instanceof Map)||publicCatalogue.size===0||[...syntheticCatalogue.keys()].some(k=>publicCatalogue.has(k))))
  return async()=>deny(503,"preview configuration invalid");
 const catalogue=publicCatalogue===null?syntheticCatalogue:new Map([...publicCatalogue,...syntheticCatalogue]);
 const handler=createPreviewRuntime({env:{
 ADAPTIVE_PREVIEW_ENABLED:"true",ADAPTIVE_PREVIEW_PROJECT_REF:STAGE_REF,
 ADAPTIVE_PREVIEW_ORIGIN:origin,ADAPTIVE_PREVIEW_ANON_KEY:anonKey,
 ADAPTIVE_PREVIEW_SERVICE_ROLE_KEY:serviceKey,
 ADAPTIVE_PREVIEW_TEST_USERS:env.ADAPTIVE_STAGING_TEST_USERS,
 ADAPTIVE_PREVIEW_RECEIPTS:env.ADAPTIVE_STAGING_RECEIPTS,
 ADAPTIVE_PREVIEW_RANKING:env.ADAPTIVE_STAGING_RANKING,
 ADAPTIVE_PREVIEW_ADMIN:env.ADAPTIVE_STAGING_ADMIN
 },catalogue,fetcher,providerBoundStaging:useModern&&deploymentBound});
 return async request=>{
  const url=new URL(request.url);
  if(!paths.has(url.pathname)||url.search||request.headers.get("origin")!==origin||
   typeof origin!=="string"||!/^https:\/\/[a-z0-9-]+\.akexplained\.pages\.dev$/.test(origin))return deny(403,"not allowed");
  // Only the configured same-origin candidate request is forwarded internally.
  // Direct requests still need Auth verification and active allowlisted session.
  const mapped=new Request(origin+"/api/adaptive-preview",{
   method:request.method,headers:request.headers,
   ...(["GET","HEAD","OPTIONS"].includes(request.method)?{}:{body:request.body,duplex:"half"})
  });
  return handler(mapped);
 };
}
