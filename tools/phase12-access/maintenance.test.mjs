import assert from 'node:assert/strict';
import {batchSql,inspectBatch} from './maintenance.mjs';
const id='00000000-0000-0000-0000-000000000001';
const inventory=()=>Object.fromEntries(['answers','runs','results'].map(k=>[k,{source:2,missing:2,conflicts:0,preserved_only:0}]));
const row={checked:1,body:{dry_run:true,accounts:[{user_id:id,status:'preview',inventory:inventory(),added:null}],next_cursor:null,may_have_more:false}};
assert.equal(inspectBatch(row,null,true).summary.source.answers,2);
const copy=structuredClone(row);copy.body.dry_run=false;copy.body.accounts[0].status='applied';copy.body.accounts[0].added={answers_added:2,runs_added:2,results_added:2};
for(const k of ['answers','runs','results'])copy.body.accounts[0].inventory[k].missing=0;
assert.equal(inspectBatch(copy,null,false).summary.added.results,2);
for(const key of ['answers','runs','results']) {
 const conflict=structuredClone(copy);conflict.body.accounts[0].inventory[key].conflicts=1;
 assert.throws(()=>inspectBatch(conflict,null,false),/CONFLICT/);
}
assert.throws(()=>inspectBatch(row,id,true),/ORDER/);
const changed=structuredClone(copy);changed.body.accounts[0].added.answers_added=-1;
assert.throws(()=>inspectBatch(changed,null,false),/ADDED_COUNT/);
const cursor=structuredClone(row);cursor.body.next_cursor=id;
assert.throws(()=>inspectBatch(cursor,null,true),/BATCH_CURSOR/);
assert.throws(()=>inspectBatch(copy,null,true),/SHAPE/);
assert.throws(()=>batchSql("'; SELECT 1;--",false),/CURSOR/);
assert.throws(()=>batchSql(null,null),/EXPLICIT_MODE/);
assert.match(batchSql(null,true),/legacy_batch\(NULL,50,true\)/);
assert.match(batchSql(id,false),/50,false/);
assert.match(batchSql(null,false),/1 \/ CASE WHEN/);
console.log('PHASE12_MAINTENANCE_GUARDS_OK');
