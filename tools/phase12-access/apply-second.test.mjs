import assert from 'node:assert/strict';
import {verifyPlan} from './check.mjs';
import {verifySecond} from './apply-second.mjs';

const plan='DRY RUN\nWould push these migrations:\n • 20261209083418_adaptive_publishing_candidate.sql';
verifyPlan(plan,2);
assert.throws(()=>verifyPlan(plan),/UNEXPECTED_PLAN/);
for(const bad of [plan+'\n • extra.sql',plan.replace('publishing','tracking'),
  plan.replace('83418','83417'),plan.replace('DRY RUN','')]) {
  assert.throws(()=>verifyPlan(bad,2), /UNEXPECTED_PLAN/);
}

const before={answers:5,runs:4,latest:1,profiles:3,users:3,passes:2,prior:'a'.repeat(64),
  catalogue:true,legacy_ok:true,ledger_ok:true,access_ok:true,rpc_ok:true,triggers_ok:true,
  empty_ok:true,grants_ok:true,definitions:true,tables_ok:true,column_scope:true,ready:true};
const after={...before,answers:6,version_ok:true,publishing_access:true,publishing_empty:true,publishing_rpc:true};
verifySecond(before);
verifySecond(after,before);
for (const key in after) {
  if (typeof after[key]==='boolean') {
    if (key in before) assert.throws(()=>verifySecond({...before,[key]:false}));
    assert.throws(()=>verifySecond({...after,[key]:false},before));
  }
}
assert.throws(()=>verifySecond({...after,prior:'b'.repeat(64)},before),/LEDGER/);
assert.throws(()=>verifySecond({...after,users:2},before),/COUNT_DECREASE/);
console.log('PHASE12_SECOND_GUARDS_OK');
