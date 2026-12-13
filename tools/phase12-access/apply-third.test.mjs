import assert from 'node:assert/strict';
import {verifyPlan} from './check.mjs';
import {verifyThird} from './apply-third.mjs';

const plan='DRY RUN\nWould push these migrations:\n • 20261209110527_adaptive_legacy_candidate.sql';
verifyPlan(plan,3);
assert.throws(()=>verifyPlan(plan),/UNEXPECTED_PLAN/);
for(const bad of [plan+'\n • extra.sql',plan.replace('legacy','tracking'),
  plan.replace('110527','110526'),plan.replace('DRY RUN','')]) {
  assert.throws(()=>verifyPlan(bad,3), /UNEXPECTED_PLAN/);
}

const before={answers:5,runs:4,latest:1,profiles:3,users:3,passes:2,prior:'a'.repeat(64),
  catalogue:true,legacy_ok:true,ledger_ok:true,access_ok:true,rpc_ok:true,triggers_ok:true,
  empty_ok:true,grants_ok:true,definitions:true,tables_ok:true,column_scope:true,ready:true,version_ok:true,publishing_access:true,publishing_empty:true,publishing_rpc:true,maintenance_ready:true};
const after={...before,answers:6,third_version:true,evidence_acl:true,evidence_empty:true,view_acl:true,maintenance_acl:true,legacy_rpc:true};
verifyThird(before);
verifyThird(after,before);
for (const key in after) {
  if (typeof after[key]==='boolean') {
    if (key in before && key!=='maintenance_ready') assert.throws(()=>verifyThird({...before,[key]:false}));
    if(key!=='maintenance_ready') assert.throws(()=>verifyThird({...after,[key]:false},before));
  }
}
assert.throws(()=>verifyThird({...after,prior:'b'.repeat(64)},before),/LEDGER/);
assert.throws(()=>verifyThird({...after,users:2},before),/COUNT_DECREASE/);
console.log('PHASE12_THIRD_GUARDS_OK');

assert.throws(()=>verifyThird({...before,maintenance_ready:false}),/MAINTENANCE_READY/);
