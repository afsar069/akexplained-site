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
      if(body.action==='history'){
        assert.equal(body.setId,'iq-anglo-saxon');
        return route.fulfill({headers,json:{data:{items:[{...attempt,status:'completed'}]}}});
      }
      if(body.action==='sourceMetadata'){
        assert.equal(body.setId,'american-colonial-set-1');
        return route.fulfill({headers,json:{data:{setId:body.setId,level:body.level,count:50,durationSeconds:1980}}});
      }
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
  context.setDefaultTimeout(10000);
  const option = '[data-account-option] a';
  const student = await context.newPage();
  await student.goto(site + daily);
  await student.locator(option).waitFor();
  assert.deepEqual(trace,[]);
  await student.locator('input[value="hard"]').check({force:true});
  await student.locator('#iqCount').fill('15');
  await student.locator(option).click();
  await student.getByText('Recent quiz results').click();
  assert.equal(await student.locator('#iqCount').inputValue(),'15');
  assert.equal(await student.locator('input[name="iqLevel"]:checked').inputValue(),'hard');
  assert.deepEqual(trace,['history']);
  await student.getByRole('link',{name:/View result/}).click();
  await student.getByText('Saved quiz restored.',{exact:true}).waitFor();
  assert.deepEqual(trace,['history','instantResume']);
  const cbt=site+'/quizzes/mcq/american-colonial/set-1/';
  await student.goto(cbt);
  await student.locator(option).waitFor();
  assert.deepEqual(trace,['history','instantResume']);
  await student.locator('#cbtPlanN').fill('20');
  await student.locator(option).click();
  await student.getByText(/Your progress is saved to your account/).waitFor();
  assert.equal(await student.locator('#cbtPlanN').inputValue(),'20');
  assert.equal(trace.at(-1),'sourceMetadata');
  trace.length=0;
  const guest=await context.newPage();
  await guest.route('**/assets/auth.js*', r=>r.fulfill({contentType:'text/javascript',body:'window.akAuth={configured:true,session:async()=>null};'}));
  for(const page of [site+daily,cbt]){
    await guest.goto(page);
    await guest.locator('#iqStart, #cbtBegin').waitFor();
    assert.equal(await guest.locator(option).count(),0);
  }
  assert.deepEqual(trace,[]);
  const old = await context.newPage();
  await old.goto(site + daily);
  await old.locator('#iqStart').click();
  await old.locator('.iq-opt').first().click();
  const legacySnapshot = await old.evaluate(key=>JSON.parse(localStorage.getItem(key)),legacyKey);
  assert.equal(Object.keys(legacySnapshot.picks).length,1);
  await old.goto(site + daily + '?account-practice=1');
  assert.ok(await old.evaluate(key=>typeof window.akAdaptiveRelease === 'function' && window.akAdaptiveRelease(key,()=>{})===null,legacyKey));
  await old.locator('#iqResume').waitFor();
  assert.equal(await old.locator(option).count(),0);
  assert.deepEqual(trace,[]);
  const reopened = await context.newPage();
  await reopened.goto(site + daily + '?account-practice=1&attempt=' + id);
  await reopened.getByText('Saved quiz restored.',{exact:true}).waitFor();
  assert.equal(await reopened.locator('#iqRRight').textContent(),'1');
  assert.deepEqual(await old.evaluate(key=>JSON.parse(localStorage.getItem(key)),legacyKey),legacySnapshot);
  assert.deepEqual(trace,['instantResume']);
  console.log('PHASE12_PILOT_BROWSER_HANDOFF_OK');
} finally { await browser.close(); }
