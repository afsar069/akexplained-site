// Run on the production build with intercepted account data and synthetic questions.
import {chromium} from 'playwright';
import {randomUUID} from 'node:crypto';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';

const site = 'https://akexplained.com';
const user = randomUUID();
const exam = {id:randomUUID(), user_id:user, mode:'exam', set_id:'ugc-net-english-2016-jul-paper-ii',
  started_at:'2026-12-03T11:00:00Z', completed_at:'2026-12-03T11:10:00Z',
  answered:1, correct:1, question_count:1, score_milli:1000, state_version:1, answers:'1', marked:'0', seen:'1', timing:'ffffffff'};
const paper = '/exams/net/english-pyqs/2016-july-paper-ii/';
const later = '2026-12-04T11:10:00Z';
const history = [exam, ...[{mode:'daily'}, {mode:'revision'}, {completed_at:null}, {answered:0},
  {user_id:randomUUID()}, {started_at:'2026-12-03T11:01:00Z',completed_at:'2026-12-03T11:02:00Z'}]
  .map(props => ({...exam,id:randomUUID(),completed_at:later,...props}))];
const summary = {id:1,user_id:user,bank_id:'old-english-set-1',source:'cbt',total_questions:10,answered:5,correct:3,completed_at:'2026-12-01T12:00:00Z'};
function saved(date) {
  const endedAt = Date.parse(date);
  return {user_id:user,set_id:summary.bank_id,test_url:'/quizzes/mcq/old-english/set-1/',
    review_url:'/quizzes/mcq/old-english/set-1/review/', ended_at:endedAt,
    state:{setId:summary.bank_id,done:true,count:1,questionIds:['q'],pick:{0:0},endedAt}};
}

function authFixture({tables,user}) {
  const session = {user:{id:user},access_token:'synthetic-preview-token'};
  function from(table) {
    let rows = tables[table] || [];
    const sorts = [];
    return {
      select(){return this;},lte(){return this;},in(){return this;},
      eq(key,value){ rows = rows.filter(row => row[key] === value); return this; },
      gt(key,value){ rows = rows.filter(row => row[key] > value); return this; },
      not(key,op,value){ rows = rows.filter(row => row[key] !== value); return this; },
      order(key){sorts.push(key);return this;},
      limit(n) {
        rows.sort((a,b) => {
          for (const k of sorts) if (a[k] !== b[k]) return a[k] === null || a[k] > b[k] ? -1 : 1;
          return 0;
        });
        rows = rows.slice(0,n); return this;
      },
      then(done){done({data:rows});},
      maybeSingle(){return Promise.resolve({data:rows[0] || null});}
    };
  }
  window.akAuth = {configured:true,nameFrom:()=> 'Student',pictureUrl:()=> '/assets/logo.png',avatarUrl:()=> '/assets/logo.png',session:async()=>session,client:{from,
    auth:{getSession:async()=>({data:{session}}),onAuthStateChange(){}}}};
}

const browser = await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined});
try {
  for (const android of [false,true]) {
    const page = await browser.newPage({serviceWorkers:'block',viewport:{width:android?390:1280,height:820}});
    page.setDefaultTimeout(8000);
    if (android) await page.addInitScript(()=>sessionStorage.setItem('ak:android-package','com.akexplained.app'));
    const errors = [], calls = [];
    page.on('pageerror', e=>errors.push(e.message));
    let tables, denied = false;
    await page.route('**/*', async route => {
      const request = route.request(), url = new URL(request.url());
      if (url.pathname.endsWith('/functions/v1/adaptive-tracking')) {
        const headers = {'access-control-allow-origin':site,'access-control-allow-headers':'content-type,authorization',
          'access-control-allow-methods':'POST, OPTIONS'};
        if (request.method() === 'OPTIONS') return route.fulfill({headers,status:204});
        const body = request.postDataJSON();
        calls.push(body.action);
        assert.equal(body.attemptId,exam.id);
        if (denied) return route.fulfill({headers,status:403,json:{error:'Access required'}});
        const question = {id:'q', question:'Sample review question', options:['A','B','C','D']};
        const data = {
          resume:{attempt:exam, status:'completed', questions:[question], level:'medium', remaining_seconds:0, wrong_milli:0, correct_milli:1000},
          review:[{stable_id:'q',body:question,correct_slot:1}],
          revisionOptions:{attempt_id:exam.id,wrong:0,unanswered:0,both:0,max_questions:50}
        };
        return route.fulfill({headers,json:{data:data[body.action]}});
      }
      if (url.origin !== site) return route.abort();
      if (url.pathname === '/assets/auth.js') return route.fulfill({contentType:'text/javascript',
        body:'('+authFixture+')('+JSON.stringify({tables,user})+')'});
      const path = url.pathname.endsWith('/') ? url.pathname+'index.html' : url.pathname;
      return route.fulfill({path:resolve('_site','.'+path)}).catch(()=>route.abort());
    });
    const open = async data => {
      tables = data;
      await page.goto(site+'/dashboard/last-result/',{waitUntil:'commit'});
    };
    const combined = {adaptive_attempts:history,quiz_runs:[summary],latest_cbt_results:[saved('2026-12-02T12:00:00Z')]};
    await open(android ? {adaptive_attempts:[exam]} : combined);
    await page.waitForURL(site+paper+'?account-practice=1&attempt='+exam.id);
    await page.locator('.ak-result-view #all').click();
    await page.getByText('Sample review question',{exact:false}).first().waitFor();
    assert.ok(calls.includes('resume') && calls.includes('review'));
    assert.equal(calls.includes('submit'), false);
    denied = true;
    calls.length = 0;
    await open(combined);
    await page.getByText(/This attempt could not be opened/).waitFor();
    assert.deepEqual(calls,['resume']);
    for (const [set_id, path] of [
      ['old-english-set-1','/quizzes/mcq/old-english/set-1/'],
      ['old-english-custom','/quizzes/mcq/old-english/custom/'],
      ['ugc-net-english-mock-test-1','/exams/net/mock-tests/test-1/'],
      ['ugc-net-paper-1-2026-jun-fixture','/exams/net/paper-1-pyqs/paper/'],
      ['ugc-net-paper-1-fixture-set-99','/exams/net/paper-1-mcqs/set/']
    ]) {
      await open({adaptive_attempts:[{...exam,set_id}]});
      await page.getByText(/This attempt could not be opened/).waitFor();
      const target = new URL(page.url());
      assert.equal(target.pathname,path);
      if (set_id.startsWith('ugc-net-paper-1-')) assert.equal(target.searchParams.get('id'),set_id);
    }
    await open({adaptive_attempts:[{...exam,set_id:'no-current-test-page'}]});
    await page.locator('#resultReviewUnavailable').waitFor();
    assert.equal(await page.locator('#resultScore').innerText(),'1 / 1');
    await open({...combined, quiz_runs:[{...summary,completed_at:later}]});
    await page.locator('#lastResult').waitFor();
    assert.equal(await page.locator('#resultScore').innerText(),'3 / 10');
    await open({...combined, latest_cbt_results:[saved(later)]});
    await page.waitForURL(site+saved(later).test_url+'?saved='+Date.parse(later));
    assert.deepEqual(errors,[]);
    await page.close();
  }
  console.log('Last Result selects the latest answered exam, preserves review and access, and compares legacy results on web and Android.');
} finally { await browser.close(); }
