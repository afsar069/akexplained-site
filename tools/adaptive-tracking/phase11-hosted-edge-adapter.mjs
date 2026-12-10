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
export function createHostedEdgeAdapter(env={},fetcher=fetch){
 // Provider-bound URL is a hard guard. No credentials in source or browser.
 if(env.SUPABASE_URL!==ROOT||env.ADAPTIVE_STAGING_ENABLED!=="true")return async()=>deny(503,"staging disabled");
 const origin=env.ADAPTIVE_STAGING_ORIGIN;
 const handler=createPreviewRuntime({env:{
 ADAPTIVE_PREVIEW_ENABLED:"true",ADAPTIVE_PREVIEW_PROJECT_REF:STAGE_REF,
 ADAPTIVE_PREVIEW_ORIGIN:origin,ADAPTIVE_PREVIEW_ANON_KEY:env.SUPABASE_ANON_KEY,
 ADAPTIVE_PREVIEW_SERVICE_ROLE_KEY:env.SUPABASE_SERVICE_ROLE_KEY,
 ADAPTIVE_PREVIEW_TEST_USERS:env.ADAPTIVE_STAGING_TEST_USERS,
 ADAPTIVE_PREVIEW_RECEIPTS:env.ADAPTIVE_STAGING_RECEIPTS,
 ADAPTIVE_PREVIEW_RANKING:env.ADAPTIVE_STAGING_RANKING,
 ADAPTIVE_PREVIEW_ADMIN:env.ADAPTIVE_STAGING_ADMIN
 },catalogue:syntheticCatalogue,fetcher});
 return async request=>{
  const url=new URL(request.url);
  if(!paths.has(url.pathname)||url.search||request.headers.get("origin")!==origin||
   typeof origin!=="string"||!/^https:\/\/[a-z0-9-]+\.akexplained\.pages\.dev$/.test(origin))return deny(403,"not allowed");
  // Only the configured same-origin candidate request is forwarded internally.
  // Direct requests still need Auth verification and active allowlisted session.
  const mapped=new Request(origin+"/api/adaptive-preview",{
   method:request.method,headers:request.headers,
   ...(["GET","HEAD","OPTIONS"].includes(request.method)?{}:{body:await request.arrayBuffer()})
  });
  return handler(mapped);
 };
}
