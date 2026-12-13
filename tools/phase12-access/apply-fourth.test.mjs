import assert from 'node:assert/strict';
import {verifyPlan} from './check.mjs';
import {verifyFourth} from './apply-fourth.mjs';
const plan='DRY RUN\nWould push these migrations:\n • 20261209123735_adaptive_history_candidate.sql';
verifyPlan(plan,4);
for(const bad of [plan+'\n • extra.sql',plan.replace('history','other'),plan.replace('123735','110527'),plan.replace('DRY RUN','')]) {
  assert.throws(()=>verifyPlan(bad,4),/UNEXPECTED_PLAN/);
}
assert.throws(()=>verifyPlan(plan,3),/UNEXPECTED_PLAN/);
const before={answers:10,runs:3,latest:1,users:4,profiles:4,passes:2,prior:'a'.repeat(64)};
for(const key of ['catalogue','legacy_ok','ledger_ok','access_ok','rpc_ok','triggers_ok','empty_ok','grants_ok',
  'definitions','tables_ok','column_scope','ready','version_ok','publishing_access','publishing_empty','publishing_rpc',
  'third_version','evidence_acl','evidence_empty','view_acl','maintenance_acl','legacy_rpc','history_ready']) before[key]=true;
const after={...before,answers:11,fourth_version:true,selected_acl:true,selected_empty:true,selected_guard:true,history_rpc:true};
verifyFourth(before);
verifyFourth(after,before);
for(const key of Object.keys(before).filter(k=>typeof before[k]==='boolean')) {
  assert.throws(()=>verifyFourth({...before,[key]:false}));
}
for(const key of Object.keys(after).filter(k=>typeof after[k]==='boolean'&&k!=='history_ready')) {
  assert.throws(()=>verifyFourth({...after,[key]:false},before));
}
assert.throws(()=>verifyFourth({...after,prior:'b'.repeat(64)},before),/LEDGER/);
assert.throws(()=>verifyFourth({...after,users:3},before),/COUNT_DECREASE/);
console.log('PHASE12_FOURTH_GUARDS_OK');
