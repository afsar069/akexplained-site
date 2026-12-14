// Actual HTTPS probe of the explicitly isolated, disabled staging function.
// No credentials, no test accounts, no data mutations, no production requests.
import assert from "node:assert/strict";
const endpoint="https://zxzdcrteovjcixpluuyc.supabase.co/functions/v1/adaptive-staging-smoke";
assert.equal(new URL(endpoint).hostname,"zxzdcrteovjcixpluuyc.supabase.co");
for(const method of ["GET","POST"]){
 const r=await fetch(endpoint,{method,redirect:"error",signal:AbortSignal.timeout(15000),headers:{"content-type":"application/json",origin:"https://akexplained.com"},...(method==="POST"?{body:JSON.stringify({action:"studentOverview"})}:{})});
 assert.equal(r.status,503,"disabled staging endpoint must fail closed");
 assert.match(r.headers.get("cache-control")??"",/no-store/i);
 assert.deepEqual(await r.json(),{error:"staging disabled"});
}
console.log("PHASE11_HOSTED_DISABLED_HTTP_OK");
