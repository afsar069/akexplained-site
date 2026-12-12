import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve, extname} from 'node:path';
import {randomUUID} from 'node:crypto';
import {chromium} from 'playwright';

const site = 'https://akexplained.com';
const edge = 'https://almlqoxcyzwieuwrgwry.supabase.co/functions/v1/adaptive-tracking';
const daily = '/quizzes/daily/anglo-saxon/';
const id = randomUUID(), user = randomUUID();
const trace = [];
const legacyKey = 'akd:anglo-saxon:run:v1';
const attempt = {id,user_id:user,set_id:'iq-anglo-saxon',mode:'daily',question_count:10,state_version:2,
  started_at:'2026-12-12T12:00:00Z',completed_at:'2026-12-12T12:01:00Z',correct:1,answered:1,score_milli:1000,
  answers:'1000000000',timing:'ffffffff'.repeat(10),seen:'1000000000',marked:'0000000000'};
const questions = Array.from({length:10},(_,i)=>({id:`q-${i}`,question:`Synthetic question ${i}`,options:['A','B','C','D']}));
const browser = await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined});
try {
  const context = await browser.newContext({viewport:{width:390,height:820},serviceWorkers:'block'});
  await context.route('**/*',async route=>{
    const request = route.request(), url = new URL(request.url());
    if (url.href === edge) {
      const headers = {'access-control-allow-origin':site,'access-control-allow-headers':'content-type,authorization',
        'access-control-allow-methods':'POST, OPTIONS','cache-control':'private, no-store'};
      if (request.method() === 'OPTIONS') return route.fulfill({status:204,headers});
      const body = request.postDataJSON(); trace.push(body.action);
      assert.equal(request.headers().authorization,'Bearer synthetic-preview-token');
      assert.deepEqual(body,{action:'instantResume',attemptId:id});
      return route.fulfill({headers,json:{data:{attempt,questions,level:'easy',status:'completed',
        feedback:[{index:1,selected_slot:1,correct_slot:1,explanation:''}]}}});
    }
    if (url.origin !== site) return route.abort();
    if (url.pathname === '/assets/auth.js') return route.fulfill({contentType:'text/javascript',body:`window.akAuth={configured:true,
      session:async()=>({user:{id:${JSON.stringify(user)}},access_token:'synthetic-preview-token'}),
      client:{auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange(){}}}};`});
    const path = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
    const type = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json'}[extname(path)];
    if (!type) return route.abort();
    try { return route.fulfill({contentType:type,body:await readFile(resolve('_site','.'+path))}); }
    catch(error) { if(error.code!=='ENOENT')throw error; return route.fulfill({status:404,body:'missing fixture'}); }
  });
  const old = await context.newPage();
  await old.goto(site + daily);
  await old.locator('#iqStart').click();
  await old.locator('.iq-opt').first().click();
  const legacySnapshot = await old.evaluate(key=>JSON.parse(localStorage.getItem(key)),legacyKey);
  assert.equal(Object.keys(legacySnapshot.picks).length,1);
  await old.goto(site + daily + '?account-practice=1');
  assert.ok(await old.evaluate(key=>typeof window.akAdaptiveRelease === 'function' && window.akAdaptiveRelease(key,()=>{})===null,legacyKey));
  await old.locator('#iqResume').waitFor();
  assert.deepEqual(trace,[]);
  const reopened = await context.newPage();
  await reopened.goto(site + daily + '?account-practice=1&attempt=' + id);
  await reopened.getByText('Saved quiz restored.',{exact:true}).waitFor();
  assert.equal(await reopened.locator('#iqRRight').textContent(),'1');
  assert.deepEqual(await old.evaluate(key=>JSON.parse(localStorage.getItem(key)),legacyKey),legacySnapshot);
  assert.deepEqual(trace,['instantResume']);
  console.log('PHASE12_PILOT_BROWSER_HANDOFF_OK');
} finally { await browser.close(); }
