// Build exact public-only server payload, no secrets or hosted database data.
import assert from "node:assert/strict";
import {gzipSync} from "node:zlib";
import {createHash} from "node:crypto";
import {combinedPublicCatalogue,publicCatalogue,instantCatalogue,resolvePublicBank} from "./public-bank-resolver.mjs";
import {decodePackedCatalogue} from "./phase11-packed-catalogue.mjs";
import {createHostedEdgeAdapter} from "./phase11-hosted-edge-adapter.mjs";
const catalogue=combinedPublicCatalogue();
const rows=[...catalogue.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0);
const raw=Buffer.from(JSON.stringify(rows));
const compressed=gzipSync(raw,{level:9});
const manifest={sha256:createHash("sha256").update(compressed).digest("hex"),bytes:raw.length,banks:rows.length,questions:rows.reduce((n,[,x])=>n+x.body.questions.length,0),cbt:publicCatalogue().size,instant:instantCatalogue().size};
const base64=compressed.toString("base64");
const map=await decodePackedCatalogue({...manifest,base64});
assert.deepEqual(map,new Map(rows));
await assert.rejects(()=>decodePackedCatalogue({...manifest,base64,sha256:"0".repeat(64)}));
await assert.rejects(()=>decodePackedCatalogue({...manifest,base64,bytes:1}));
const ref="zxzdcrteovjcixpluuyc",root="https://"+ref+".supabase.co",origin="https://synthetic-preview.akexplained.pages.dev";
const u="00000000-0000-4000-8000-000000000001",session="00000000-0000-4000-8000-000000000002";
const token="eyJhbGciOiJIUzI1NiJ9."+Buffer.from(JSON.stringify({sub:u,session_id:session})).toString("base64url")+".synthetic-signature";
const env={SUPABASE_URL:root,DENO_DEPLOYMENT_ID:ref+"_synthetic_1",SUPABASE_PUBLISHABLE_KEYS:JSON.stringify({default:"sb_publishable_mock"}),SUPABASE_SECRET_KEYS:JSON.stringify({default:"sb_secret_mock"}),ADAPTIVE_STAGING_ENABLED:"true",ADAPTIVE_STAGING_ORIGIN:origin,ADAPTIVE_STAGING_TEST_USERS:u};
let expected,publications=0;
const json=data=>new Response(JSON.stringify(data));
const fetcher=async(url,init)=>{
 assert.equal(new URL(url).origin,root);assert.equal(init.redirect,"error");
 const name=new URL(url).pathname.split("/").at(-1);
 if(name==="user")return json({id:u,is_anonymous:false});
 assert.equal(init.headers.apikey,"sb_secret_mock");assert.equal(init.headers.authorization,undefined);
 if(name==="adaptive_session_active")return json(true);
 if(name==="adaptive_publish_free_bank"){assert.deepEqual(JSON.parse(init.body),expected);publications++;return json(123);}
 if(name==="adaptive_start_catalogued"){assert.equal(JSON.parse(init.body).p_public_bank,expected?123:null);return json({id:"synthetic-attempt"});}
 if(name==="adaptive_instant_start"){assert.deepEqual(JSON.parse(init.body).p_public_current,[123]);return json({id:"synthetic-instant-attempt"});}
 throw Error("unexpected upstream "+name);
};
const handler=createHostedEdgeAdapter(env,fetcher,map);
const invoke=(item,h=handler)=>h(new Request(root+"/functions/v1/adaptive-staging-smoke",{method:"POST",headers:{origin,authorization:"Bearer "+token,"content-type":"application/json"},body:JSON.stringify(item.id.startsWith("iq-")?{action:"instantStart",requestId:crypto.randomUUID(),setId:item.id,level:item.level,count:Math.min(5,item.body.questions.length)}:{action:"start",requestId:crypto.randomUUID(),setId:item.id,level:item.level,mode:"exam"})}));
for(const [,item] of rows){expected=resolvePublicBank(catalogue,item.id,item.level);const r=await invoke(item);assert.equal(r.status,200,item.id+"/"+item.level);assert.match(r.headers.get("cache-control"),/no-store/);}
assert.equal(publications,map.size);
assert.equal((await invoke(rows[0][1],createHostedEdgeAdapter({...env,ADAPTIVE_STAGING_ENABLED:"false"},fetcher,map))).status,503);
assert.equal((await invoke(rows[0][1],createHostedEdgeAdapter(env,fetcher,new Map()))).status,503);
console.log("PHASE11_FULL_CATALOGUE_MOCK_OK "+JSON.stringify({...manifest,compressedBytes:compressed.length,publications}));
// Public-only content already exists in the public repository. Transfer the
// deterministic compressed payload in bounded chunks through the build log;
// the deployer verifies count and SHA-256 before importing the generated module.
// No API keys, student data, private banks or privileged environment in this job.
if(process.argv.includes("--emit-public-payload")){
 const size=4000,parts=Math.ceil(base64.length/size);
 console.log("PHASE11_PUBLIC_PAYLOAD_MANIFEST "+JSON.stringify({...manifest,parts,compressedBytes:compressed.length}));
 for(let i=0;i<parts;i++)console.log("PHASE11_PUBLIC_PAYLOAD_CHUNK "+i+" "+base64.slice(i*size,(i+1)*size));
}
