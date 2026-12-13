import assert from 'node:assert/strict';
import {verifyPlan} from './check.mjs';
import {verifyFifth} from './apply-fifth.mjs';
const plan='DRY RUN\nWould push these migrations:\n • 20261209152418_adaptive_notebook_candidate.sql';
verifyPlan(plan,5);
for(const bad of [plan+'\n • extra.sql',plan.replace('notebook','other'),plan.replace('152418','123735'),plan.replace('DRY RUN','')]) {
  assert.throws(()=>verifyPlan(bad,5),/UNEXPECTED_PLAN/);
}
assert.throws(()=>verifyPlan(plan,4),/UNEXPECTED_PLAN/);
const before={answers:10,runs:3,latest:1,users:4,profiles:4,passes:2,prior:'a'.repeat(64)};
for(const key of ['catalogue','legacy_ok','ledger_ok','access_ok','rpc_ok','triggers_ok','empty_ok','grants_ok',
  'definitions','tables_ok','column_scope','ready','version_ok','publishing_access','publishing_empty','publishing_rpc',
  'third_version','evidence_acl','evidence_empty','view_acl','maintenance_acl','legacy_rpc','fourth_version','selected_acl','selected_empty','selected_guard','history_rpc','reference_rls','reference_grantable']) before[key]=true;
Object.assign(before,{topics_count:4,exams_count:1,papers_count:3});
const after={...before,answers:11,fifth_version:true,notebook_acl:true,notebook_empty:true,reference_reads:true,notebook_rpc:true};
verifyFifth(before);
verifyFifth(after,before);
for(const key of Object.keys(before).filter(k=>typeof before[k]==='boolean')) {
  assert.throws(()=>verifyFifth({...before,[key]:false}));
}
for(const key of Object.keys(after).filter(k=>typeof after[k]==='boolean'&&k!=='history_ready')) {
  assert.throws(()=>verifyFifth({...after,[key]:false},before));
}
assert.throws(()=>verifyFifth({...after,prior:'b'.repeat(64)},before),/LEDGER/);
assert.throws(()=>verifyFifth({...after,users:3},before),/COUNT_DECREASE/);
console.log('PHASE12_FIFTH_GUARDS_OK');

assert.throws(()=>verifyFifth({...after,topics_count:3},before),/REFERENCE_COUNT_DECREASE/);
assert.throws(()=>verifyFifth({...before,topics_count:-1}),/REFERENCE_COUNTS/);

// This release moved main after file 4. File 5 must use the refreshed pin.
const {checkWeb}=await import('./guards.mjs');
const refreshed='7883906bc7d77357117cf8dd2419329874b400da';
const mock=async(url,options)=>url.startsWith('https://api.github.com/')
  ? Response.json({object:{sha:refreshed}})
  : options.method==='POST' ? Response.json({error:'adaptive tracking disabled'},
    {status:503,headers:{'cache-control':'private, no-store'}}) : new Response('AK Explained');
await checkWeb(mock,refreshed);
await assert.rejects(checkWeb(mock),/MAIN_PIN/);
