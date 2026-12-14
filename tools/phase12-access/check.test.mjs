import assert from 'node:assert/strict';
import {sessionUrl, verifyPlan} from './check.mjs';

const uri = 'postgresql://postgres.almlqoxcyzwieuwrgwry:[YOUR-PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres';
const safe = sessionUrl(uri);
assert.equal(new URL(safe).password, '');
assert.equal(new URL(safe).searchParams.get('sslmode'), 'verify-full');
assert.equal(sessionUrl(uri.replace('YOUR-PASSWORD','YOUR-DATABASE-PASSWORD')), safe);
for (const invalid of [uri.replace('almlqox','staging'), uri.replace('5432','6543'),
  uri.replace('.com:', '.com.example.org:'), uri.replace('[YOUR-PASSWORD]','synthetic'), uri+'?sslmode=disable']) {
  assert.throws(()=>sessionUrl(invalid), /POOLER_TEMPLATE/);
}
const plan = 'DRY RUN\nWould push these migrations:\n • 20261209083417_adaptive_tracking_candidate.sql';
verifyPlan(plan);
for (const invalid of [plan+'\n • extra.sql', plan.replace('83417','83418'), 'Already up to date',
  plan.replace('DRY RUN',''), plan.replace('tracking','other')]) {
  assert.throws(()=>verifyPlan(invalid),/UNEXPECTED_PLAN/);
}
console.log('PHASE12_ACCESS_GUARDS_OK');
