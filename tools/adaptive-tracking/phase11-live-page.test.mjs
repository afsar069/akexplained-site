// Read-only deployed preview verification. Never enter credentials here.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const origin="https://feature-adaptive-tracking-en.akexplained.pages.dev";
const page=await fetch(origin+"/staging-smoke/",{redirect:"error",signal:AbortSignal.timeout(20000)});
assert.equal(page.status,200);assert.match(page.headers.get("cache-control")??"",/no-store/i);
assert.match(page.headers.get("x-robots-tag")??"",/noindex/i);
assert.equal(await page.text(),readFileSync("tools/adaptive-tracking/phase11-browser-smoke.html","utf8"));
const api=await fetch("https://zxzdcrteovjcixpluuyc.supabase.co/functions/v1/adaptive-staging-smoke",{method:"POST",redirect:"error",signal:AbortSignal.timeout(15000),headers:{"content-type":"application/json",origin},body:JSON.stringify({action:"studentOverview"})});
assert.equal(api.status,503);assert.match(api.headers.get("cache-control")??"",/no-store/i);assert.deepEqual(await api.json(),{error:"staging disabled"});
console.log("PHASE11_LIVE_PAGE_AND_DISABLED_API_OK");
