import assert from 'node:assert/strict';
import {verifyPlan} from './check.mjs';
import {verifySixth} from './apply-sixth.mjs';
const plan='DRY RUN\nWould push these migrations:\n • 20261209170827_adaptive_revision_candidate.sql';
verifyPlan(plan,6);
for(const bad of [plan+'\n • extra.sql',plan.replace('revision','other'),plan.replace('170827','152418'),plan.replace('DRY RUN','')]) {
  assert.throws(()=>verifyPlan(bad,6),/UNEXPECTED_PLAN/);
}
assert.throws(()=>verifyPlan(plan,5),/UNEXPECTED_PLAN/);
const before={answers:10,runs:3,latest:1,users:4,profiles:4,passes:2,prior:'a'.repeat(64)};
for(const key of ['catalogue','legacy_ok','ledger_ok','access_ok','rpc_ok','triggers_ok','empty_ok','grants_ok',
  'definitions','tables_ok','column_scope','ready','version_ok','publishing_access','publishing_empty','publishing_rpc',
  'third_version','evidence_acl','evidence_empty','view_acl','maintenance_acl','legacy_rpc','fourth_version','selected_acl','selected_empty','selected_guard','history_rpc','reference_rls','reference_grantable','fifth_version','notebook_acl','notebook_empty','reference_reads','notebook_rpc','revision_ready']) before[key]=true;
Object.assign(before,{topics_count:4,exams_count:1,papers_count:3});
const after={...before,answers:11,sixth_version:true,revision_acl:true,revision_empty:true,revision_guards:true,options_constraint:true,revision_rpc:true};
verifySixth(before);
verifySixth(after,before);
for(const key of Object.keys(before).filter(k=>typeof before[k]==='boolean')) {
  assert.throws(()=>verifySixth({...before,[key]:false}));
}
for(const key of Object.keys(after).filter(k=>typeof after[k]==='boolean'&&k!=='revision_ready')) {
  assert.throws(()=>verifySixth({...after,[key]:false},before));
}
assert.throws(()=>verifySixth({...after,prior:'b'.repeat(64)},before),/LEDGER/);
assert.throws(()=>verifySixth({...after,users:3},before),/COUNT_DECREASE/);
console.log('PHASE12_SIXTH_GUARDS_OK');

assert.throws(()=>verifySixth({...after,topics_count:3},before),/REFERENCE_COUNT_DECREASE/);
assert.throws(()=>verifySixth({...before,topics_count:-1}),/REFERENCE_COUNTS/);

// This release moved main after file 4. File 5 must use the refreshed pin.
const {checkWeb}=await import('./guards.mjs');
const refreshed='bd0106e697906e358831b4406edf5f39a6902869';
const mock=async(url,options)=>url.startsWith('https://api.github.com/')
  ? Response.json({object:{sha:refreshed}})
  : options.method==='POST' ? Response.json({error:'adaptive tracking disabled'},
    {status:503,headers:{'cache-control':'private, no-store'}}) : new Response('AK Explained');
await checkWeb(mock,refreshed);
await assert.rejects(checkWeb(mock),/MAIN_PIN/);
