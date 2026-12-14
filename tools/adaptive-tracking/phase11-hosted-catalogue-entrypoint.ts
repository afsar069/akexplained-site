import {createHostedEdgeAdapter} from "./phase11-hosted-edge-adapter.mjs";
import {decodePackedCatalogue} from "./phase11-packed-catalogue.mjs";
import {packed} from "./packed-public-catalogue.mjs";
const env = Object.fromEntries(["SUPABASE_URL","SUPABASE_ANON_KEY","SUPABASE_SERVICE_ROLE_KEY","SUPABASE_PUBLISHABLE_KEYS","SUPABASE_SECRET_KEYS","DENO_DEPLOYMENT_ID","ADAPTIVE_STAGING_ENABLED","ADAPTIVE_STAGING_ORIGIN","ADAPTIVE_STAGING_TEST_USERS","ADAPTIVE_STAGING_RECEIPTS","ADAPTIVE_STAGING_RANKING","ADAPTIVE_STAGING_ADMIN"].map(name=>[name,Deno.env.get(name)]));
const disabled=createHostedEdgeAdapter({...env,ADAPTIVE_STAGING_ENABLED:"false"});
let handler=disabled;
if(env.SUPABASE_URL==="https://zxzdcrteovjcixpluuyc.supabase.co"&&env.DENO_DEPLOYMENT_ID?.startsWith("zxzdcrteovjcixpluuyc_")){
 try{
  const catalogue=await decodePackedCatalogue(packed);
  console.info("PHASE11_HOSTED_PUBLIC_CATALOGUE_VERIFIED",JSON.stringify({banks:catalogue.size,questions:packed.questions,sha256:packed.sha256}));
  handler=createHostedEdgeAdapter(env,fetch,catalogue);
 }catch{
  console.error("PHASE11_HOSTED_PUBLIC_CATALOGUE_INVALID");
  handler=disabled;
 }
}
Deno.serve(handler);
