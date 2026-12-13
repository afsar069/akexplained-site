import assert from 'node:assert/strict';
import {verifyPlan} from './check.mjs';
import {verifyEighth} from './apply-eighth.mjs';
const plan='DRY RUN\nWould push these migrations:\n • 20261210050423_adaptive_receipt_candidate.sql';
verifyPlan(plan,8);
for(const bad of [plan+'\n • extra.sql',plan.replace('receipt','other'),plan.replace('050423','050424'),plan.replace('DRY RUN','')]) {
  assert.throws(()=>verifyPlan(bad,8),/UNEXPECTED_PLAN/);
}
assert.throws(()=>verifyPlan(plan,7),/UNEXPECTED_PLAN/);
const before={answers:10,runs:3,latest:1,users:4,profiles:4,passes:2,prior:'a'.repeat(64)};
for(const key of ['catalogue','legacy_ok','ledger_ok','access_ok','rpc_ok','triggers_ok','empty_ok','grants_ok',
  'definitions','tables_ok','column_scope','ready','version_ok','publishing_access','publishing_empty','publishing_rpc',
  'third_version','evidence_acl','evidence_empty','view_acl','maintenance_acl','legacy_rpc','fourth_version','selected_acl','selected_empty','selected_guard','history_rpc','reference_rls','reference_grantable','fifth_version','notebook_acl','notebook_empty','reference_reads','notebook_rpc','sixth_version','revision_acl','revision_empty','revision_guards','options_constraint','revision_rpc','analytics_ready','admins_rls','seventh_version','analytics_reads','analytics_rpc','receipt_ready']) before[key]=true;
Object.assign(before,{topics_count:4,exams_count:1,papers_count:3,admin_members:1});
const after={...before,answers:11,eighth_version:true,receipt_rpc:true};
verifyEighth(before);
verifyEighth(after,before);
for(const key of Object.keys(before).filter(k=>typeof before[k]==='boolean')) {
  assert.throws(()=>verifyEighth({...before,[key]:false}));
}
for(const key of Object.keys(after).filter(k=>typeof after[k]==='boolean'&&k!=='receipt_ready')) {
  assert.throws(()=>verifyEighth({...after,[key]:false},before));
}
assert.throws(()=>verifyEighth({...after,prior:'b'.repeat(64)},before),/LEDGER/);
assert.throws(()=>verifyEighth({...after,users:3},before),/COUNT_DECREASE/);
console.log('PHASE12_EIGHTH_GUARDS_OK');

assert.throws(()=>verifyEighth({...after,topics_count:3},before),/REFERENCE_COUNT_DECREASE/);
assert.throws(()=>verifyEighth({...before,topics_count:-1}),/REFERENCE_COUNTS/);

// Keep the current main pin and fail on a different release.
const {checkWeb}=await import('./guards.mjs');
const refreshed='bd0106e697906e358831b4406edf5f39a6902869';
const mock=async(url,options)=>url.startsWith('https://api.github.com/')
  ? Response.json({object:{sha:refreshed}})
  : options.method==='POST' ? Response.json({error:'adaptive tracking disabled'},
    {status:503,headers:{'cache-control':'private, no-store'}}) : new Response('AK Explained');
await checkWeb(mock,refreshed);
await assert.rejects(checkWeb(mock),/MAIN_PIN/);

assert.throws(()=>verifyEighth({...after,admin_members:0},before),/ADMIN_COUNT_DECREASE/);
assert.throws(()=>verifyEighth({...before,admin_members:-1}),/ADMIN_COUNT/);
