import assert from 'node:assert/strict';
import { checkWeb, verifyAfter } from './apply-first.mjs';

const approved = '4609f5fb0ca5a3a934c9b1af3ceab06976c45de9';
function web({sha=approved,site=200,status=503,error='adaptive tracking disabled',cache='private, no-store'}={}) {
  return async (url,options)=>{
    assert.equal(options.credentials,'omit');
    assert.equal(options.redirect,'error');
    if (url.startsWith('https://api.github.com/')) return Response.json({object:{sha}});
    if (url==='https://akexplained.com/') return new Response('AK Explained',{status:site});
    assert.equal(options.method,'POST');
    return Response.json({error},{status,headers:{'Cache-Control':cache}});
  };
}
await checkWeb(web());
for(const bad of [{sha:'changed'},{site:403},{status:200},{error:'unavailable'},{cache:'public'}]) {
  await assert.rejects(checkWeb(web(bad)),/MAIN_PIN|LEGACY_SITE|EDGE_GATE/);
}
await assert.rejects(checkWeb(async ()=>{throw new Error('private connection detail')}),/^Error: MAIN_NETWORK$/);

const before = {prior:'a'.repeat(64),answers:50,runs:10,latest:4,users:6,profiles:6,passes:1};
const after = {...before,answers:51,catalogue:true,legacy_ok:true,ledger_ok:true,access_ok:true,
  rpc_ok:true,triggers_ok:true,empty_ok:true,grants_ok:true};
verifyAfter(before,after);
for(const key of Object.keys(after)) {
  const changed = typeof after[key]==='boolean' ? false : key==='prior' ? 'b'.repeat(64) : before[key]-1;
  assert.throws(()=>verifyAfter(before,{...after,[key]:changed}));
}
console.log('PHASE12_FIRST_GUARDS_OK');
