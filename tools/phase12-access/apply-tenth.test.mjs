import assert from 'node:assert/strict';
import {verifyPlan} from './check.mjs';
import {verifyTenth} from './apply-tenth.mjs';
const plan='DRY RUN\nWould push these migrations:\n • 20261212150142_adaptive_handoff_candidate.sql';
verifyPlan(plan,10);
for(const bad of [plan+'\n • extra.sql',plan.replace('handoff','other'),plan.replace('150142','150143'),plan.replace('DRY RUN','')]) {
  assert.throws(()=>verifyPlan(bad,10),/UNEXPECTED_PLAN/);
}
assert.throws(()=>verifyPlan(plan,9),/UNEXPECTED_PLAN/);
const before={answers:10,runs:3,latest:1,users:4,profiles:4,passes:2,prior:'a'.repeat(64)};
for(const key of ['catalogue','legacy_ok','ledger_ok','access_ok','rpc_ok','triggers_ok','empty_ok','grants_ok',
  'definitions','tables_ok','column_scope','ready','version_ok','publishing_access','publishing_empty','publishing_rpc',
  'third_version','evidence_acl','evidence_empty','view_acl','maintenance_acl','legacy_rpc','fourth_version','selected_acl','selected_empty','selected_guard','history_rpc','reference_rls','reference_grantable','fifth_version','notebook_acl','notebook_empty','reference_reads','notebook_rpc','sixth_version','revision_acl','revision_empty','revision_guards','options_constraint','revision_rpc','analytics_ready','admins_rls','seventh_version','analytics_reads','analytics_rpc','eighth_version','receipt_rpc','ninth_version','ranking_acl','unfrozen','baseline_column','identity_view','freeze_acl','preview_acl','handoff_ready']) before[key]=true;
Object.assign(before,{topics_count:4,exams_count:1,papers_count:3,admin_members:1});
const after={...before,answers:11,tenth_version:true,writes_paused:true,control_acl:true,continuity_views:true,write_controls:true,write_guard:true,handoff_acl:true};
verifyTenth(before);
verifyTenth(after,before);
for(const key of Object.keys(before).filter(k=>typeof before[k]==='boolean')) {
  assert.throws(()=>verifyTenth({...before,[key]:false}));
}
for(const key of Object.keys(after).filter(k=>typeof after[k]==='boolean'&&k!=='handoff_ready')) {
  assert.throws(()=>verifyTenth({...after,[key]:false},before));
}
assert.throws(()=>verifyTenth({...after,prior:'b'.repeat(64)},before),/LEDGER/);
assert.throws(()=>verifyTenth({...after,users:3},before),/COUNT_DECREASE/);
console.log('PHASE12_TENTH_GUARDS_OK');

assert.throws(()=>verifyTenth({...after,topics_count:3},before),/REFERENCE_COUNT_DECREASE/);
assert.throws(()=>verifyTenth({...before,topics_count:-1}),/REFERENCE_COUNTS/);

// Keep the current main pin and fail on a different release.
const {checkWeb}=await import('./guards.mjs');
const refreshed='9b75ff493e256ecaa9dec9236f35e7a8b2ddaee3';
const mock=async(url,options)=>url.startsWith('https://api.github.com/')
  ? Response.json({object:{sha:refreshed}})
  : options.method==='POST' ? Response.json({error:'adaptive tracking disabled'},
    {status:503,headers:{'cache-control':'private, no-store'}}) : new Response('AK Explained');
await checkWeb(mock,refreshed);
await assert.rejects(checkWeb(mock),/MAIN_PIN/);

assert.throws(()=>verifyTenth({...after,admin_members:0},before),/ADMIN_COUNT_DECREASE/);
assert.throws(()=>verifyTenth({...before,admin_members:-1}),/ADMIN_COUNT/);

const {verifyParity}=await import('./parity.mjs');
verifyParity({snapshots:128,mismatches:0});
for(const bad of [{snapshots:128,mismatches:1},{snapshots:0,mismatches:0},{snapshots:1.5,mismatches:0},{snapshots:2}]) {
  assert.throws(()=>verifyParity(bad),/LEADERBOARD_PARITY/);
}
