// Run only on the owner's trusted machine, never public CI with credentials.
import assert from "node:assert/strict";
const root="https://zxzdcrteovjcixpluuyc.supabase.co";
const endpoint=root+"/functions/v1/adaptive-staging-smoke";
const {STAGING_PUBLIC_KEY:key,STAGING_TEST_ORIGIN:origin,STAGING_LEARNER_PASSWORD:password,STAGING_OTHER_PASSWORD:otherPassword}=process.env;
if(!key||!password||!otherPassword||password===otherPassword||!/^https:\/\/[a-z0-9-]+\.akexplained\.pages\.dev$/.test(origin??""))throw Error("Owner-local staging inputs required");
if(key.startsWith("sb_secret_"))throw Error("Public key only");
if(!key.startsWith("sb_publishable_")){
 let c;try{c=JSON.parse(Buffer.from(key.split(".")[1],"base64url").toString())}catch{throw Error("Invalid public key")}
 if(c.ref!=="zxzdcrteovjcixpluuyc"||c.role!=="anon")throw Error("Wrong project or role");
}
const request=async(path,body,token=null,requestOrigin=origin)=>{
 const r=await fetch(root+path,{method:"POST",redirect:"error",signal:AbortSignal.timeout(15000),headers:{"content-type":"application/json",apikey:key,origin:requestOrigin,...(token?{authorization:"Bearer "+token}:{})},body:JSON.stringify(body)});
 let data=null;if(r.status!==204){try{data=await r.json()}catch{throw Error("Unexpected non-JSON response")}}
 return {status:r.status,data,cache:r.headers.get("cache-control")};
};
const login=async(email,password)=>{
 const r=await request("/auth/v1/token?grant_type=password",{email,password});
 assert.equal(r.status,200,"Staging Auth failed");assert.ok(r.data.access_token&&r.data.user?.id);return r.data;
};
const a=await login("synthetic-p11-learner@example.test",password),b=await login("synthetic-p11-other@example.test",otherPassword);
const a2=await login("synthetic-p11-learner@example.test",password);
assert.notEqual(a.user.id,b.user.id);assert.equal(a.user.id,a2.user.id);assert.notEqual(a.access_token,a2.access_token);
const call=async(body,token,status=200,requestOrigin=origin)=>{
 const r=await request("/functions/v1/adaptive-staging-smoke",body,token,requestOrigin);
 assert.equal(r.status,status,body.action);assert.match(r.cache??"",/no-store/i);return r.data.data;
};
await call({action:"studentOverview"},null,401);
await call({action:"studentOverview"},a.access_token,403,"https://akexplained.com");
await call({action:"studentOverview"},a.access_token);
await call({action:"rankingPreview"},a.access_token,503);
const start={action:"start",requestId:crypto.randomUUID(),setId:"p11-hosted-smoke",level:"all",mode:"exam"};
const attempt=await call(start,a.access_token);
assert.ok(attempt.id);
const same=await call(start,a2.access_token);assert.equal(same.id,attempt.id);
const resumed=await call({action:"resume",attemptId:attempt.id},a2.access_token);assert.equal(resumed.questions.length,2);
assert.ok(resumed.questions.every(q=>!Object.hasOwn(q,"correct_slot")&&!Object.hasOwn(q,"correct_option_id")));
await call({action:"resume",attemptId:attempt.id},b.access_token,403);
const save={action:"save",attemptId:attempt.id,expected:0,answers:"10",timingHex:"00000001ffffffff",marked:"00",seen:"10"};
await call(save,b.access_token,403);
const saved=await call(save,a.access_token);assert.equal(saved.state_version,1);
const submit={...save,action:"submit",expected:1};
const done=await call(submit,a2.access_token);assert.equal(done.correct,1);
assert.deepEqual(await call(submit,a.access_token),done);
await call({action:"review",attemptId:attempt.id},b.access_token,403);
const review=await call({action:"review",attemptId:attempt.id},a.access_token);assert.ok(review);
const direct=await request("/rest/v1/rpc/adaptive_review",{p_user:a.user.id,p_id:attempt.id},a.access_token);assert.ok(direct.status>=400,"direct browser RPC must fail");
const logout=await request("/auth/v1/logout?scope=local",{},a.access_token);assert.ok([200,204].includes(logout.status));
await call({action:"studentOverview"},a.access_token,401);
await call({action:"studentOverview"},a2.access_token);
console.log("PHASE11_OWNER_HOSTED_AUTH_API_OK");
