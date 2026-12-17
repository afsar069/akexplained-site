import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve, extname} from 'node:path';
import {randomUUID} from 'node:crypto';
import {chromium} from 'playwright';

import {overview,detail} from './phase8-dashboard-fixtures.mjs';

const site = 'https://akexplained.com';
const edge = 'https://almlqoxcyzwieuwrgwry.supabase.co/functions/v1/adaptive-tracking';
const daily = '/quizzes/daily/anglo-saxon/';
const id = randomUUID(), user = randomUUID();
const trace = [], runs = new Map();
const legacyKey = 'ak-local:' + user + ':akd:anglo-saxon:run:v1';
const attempt = {id,user_id:user,set_id:'iq-anglo-saxon',mode:'daily',question_count:10,state_version:2,
  started_at:'2026-12-12T12:00:00Z',completed_at:'2026-12-12T12:01:00Z',correct:1,answered:1,score_milli:1000,
  answers:'1000000000',timing:'ffffffff'.repeat(10),seen:'1000000000',marked:'0000000000'};
const questions = Array.from({length:10},(_,i)=>({id:`q-${i}`,question:`Synthetic question ${i}`,options:['A','B','C','D']}));
const browser = await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined});
try {
  const context = await browser.newContext({viewport:{width:390,height:820},serviceWorkers:'block'});
  const android = process.env.AK_ANDROID_PRACTICE === '1';
  if (android) await context.addInitScript(() => {
    if (!location.pathname.startsWith('/dashboard/')) sessionStorage.setItem('ak:android-package','com.akexplained.app');
  });
  await context.route('**/*',async route=>{
    const request = route.request(), url = new URL(request.url());
    if (url.href === edge) {
      const headers = {'access-control-allow-origin':site,'access-control-allow-headers':'content-type,authorization',
        'access-control-allow-methods':'POST, OPTIONS','cache-control':'private, no-store'};
      if (request.method() === 'OPTIONS') return route.fulfill({status:204,headers});
      const body = request.postDataJSON(); trace.push(body.action);
      assert.equal(request.headers().authorization,'Bearer synthetic-preview-token');
      if(body.action==='history'){
        const items=[...runs.values()].filter(x=>x.set_id===body.setId);
        if(body.setId===attempt.set_id)items.push({...attempt,status:'completed'});
        return route.fulfill({headers,json:{data:{items}}});
      }
      if(body.action==='sourceMetadata'){

        return route.fulfill({headers,json:{data:{setId:body.setId,level:body.level,count:50,durationSeconds:1980}}});
      }
      if(['instantStart','startSelection'].includes(body.action)){
        const n=body.count;
        const run={id:randomUUID(),user_id:user,set_id:body.setId,level:body.level,mode:body.action==='instantStart'?'daily':'exam',
          request_id:body.requestId,status:'in_progress',started_at:new Date().toISOString(),completed_at:null,
          state_version:0,question_count:n,answers:'0'.repeat(n),timing:'ffffffff'.repeat(n),seen:'0'.repeat(n),marked:'0'.repeat(n)};
        runs.set(run.id,run);
        return route.fulfill({headers,json:{data:run}});
      }
      const run=runs.get(body.attemptId);
      if(run&&body.action==='save'){
        Object.assign(run,{state_version:run.state_version+1,answers:body.answers,seen:body.seen,marked:body.marked,timing:body.timingHex});
        return route.fulfill({headers,json:{data:run}});
      }
      if(run&&['instantResume','resume'].includes(body.action)){
        return route.fulfill({headers,json:{data:{attempt:run,level:run.level,remaining_seconds:1000,wrong_milli:0,correct_milli:1000,
          status:'in_progress',feedback:[],questions:Array.from({length:run.question_count},(_,i)=>({...questions[0],id:'q-'+i}))}}});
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
  const option = '[data-account-option] .ak-choice-save';
  async function checkAccountChoices(page, startId) {
    assert.equal(await page.locator('html').evaluate(el=>el.classList.contains('ak-android')),android);
    const panel = page.locator('[data-account-option]');
    await panel.waitFor();
    assert.equal(await panel.count(), 1);
    const green = panel.locator('a.ak-choice-save'), blue = panel.locator(startId);
    assert.equal(await green.getAttribute('aria-label'), 'Start & Save Progress');
    assert.equal((await blue.textContent()).trim(), 'Continue Without Saving');
    assert.equal(await green.evaluate(el=>getComputedStyle(el).backgroundColor), 'rgb(36, 116, 72)');
    assert.equal(await blue.evaluate(el=>getComputedStyle(el).backgroundColor), 'rgb(66, 103, 169)');
    const a=await green.boundingBox(), b=await blue.boundingBox();
    assert.ok(a && b && a.y < b.y && Math.abs(a.width-b.width)<2 && a.width>200);
    assert.ok(a.height>=68 && b.height>=68 && a.height<=84 && b.height<=84, JSON.stringify({green:a.height,blue:b.height}));
    assert.equal(await panel.locator('a, button').count(),2);
    assert.equal(await panel.locator('.ak-choice-benefits li').count(),startId === '#iqStart' ? 0 : 4);
    assert.ok((await green.getAttribute('href')).includes('account-practice=1'));
  }
  const student = await context.newPage();
  await student.goto(site + daily);
  await checkAccountChoices(student, '#iqStart');
  await student.setViewportSize({width:1280,height:900});
  const saveBox = await student.locator(option).boundingBox(), localBox = await student.locator('#iqStart').boundingBox();
  assert.ok(saveBox.x < localBox.x && saveBox.y === localBox.y);
  await student.setViewportSize({width:320,height:700});
  assert.ok(await student.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await student.setViewportSize({width:390,height:820});
  assert.deepEqual(trace,[]);
  await student.locator('input[value="hard"]').check({force:true});
  await student.locator('#iqCount').fill('15');
  await student.locator(option).click();
  await student.locator('#iqPlay').waitFor();
  assert.deepEqual(trace,['history','instantStart','instantResume']);
  await student.goto(site+daily);
  await student.locator('input[value="hard"]').check({force:true});
  await student.locator(option).click();
  await student.locator('#iqPlay').waitFor();
  assert.deepEqual(trace.splice(0),['history','instantStart','instantResume','history','instantResume']);
  await student.goto(site+daily);
  await student.locator('input[value="hard"]').check({force:true});
  await student.locator('#iqCount').fill('15');
  assert.equal(await student.getByText('Saved attempts and results').count(),0);
  assert.equal(await student.locator('main a[href^="/notes/"]').count(),1);
  assert.equal(await student.locator('.iq-aside a:visible').count(),0);
  await student.getByText('My quiz history').click();
  await student.getByRole('link',{name:/Resume quiz/}).waitFor();
  assert.equal(student.url(),site+daily);
  assert.equal(await student.locator('#iqCount').inputValue(),'15');
  assert.equal(await student.locator('input[name="iqLevel"]:checked').inputValue(),'hard');
  assert.deepEqual(trace,['history']);
  const resumed = await context.newPage();
  await resumed.goto(await student.getByRole('link',{name:/Resume quiz/}).getAttribute('href'));
  await resumed.locator('#iqPlay').waitFor();
  assert.match(await resumed.locator('#iqMeta').textContent(), /hard · Question 1 of 15/);
  assert.equal(trace.pop(),'instantResume');
  await resumed.close();
  await student.getByRole('link',{name:/View result/}).click();
  await student.getByText('Saved quiz restored.',{exact:true}).waitFor();
  assert.deepEqual(trace,['history','instantResume']);
  const cbt=site+'/quizzes/mcq/american-colonial/set-1/';
  await student.goto(cbt);
  await checkAccountChoices(student, '#cbtBegin');
  async function checkTestHeader(page) {
    const head = page.locator('main.cbt .pagehead-practice');
    await head.waitFor();
    assert.equal(await head.evaluate(el=>getComputedStyle(el,'::before').backgroundImage),'none');
    assert.equal(await head.evaluate(el=>getComputedStyle(el,'::before').display),'none');
    assert.equal(await head.evaluate(el=>getComputedStyle(el).minHeight),'0px');
    assert.ok(await head.locator('h1').isVisible());
  }
  await checkTestHeader(student);
  await student.setViewportSize({width:1280,height:900});
  await checkTestHeader(student);
  await student.setViewportSize({width:390,height:820});
  // Inspect built PYQ/mock headers without starting tests or calling any API.
  const headerPage = await context.newPage();
  await headerPage.route('**/*',r=>r.request().resourceType()==='script'?r.abort():r.fallback());
  for(const url of ['/exams/net/english-pyqs/2013-june-paper-ii/','/exams/up-tgt/mock-tests/test-1/']){
    await headerPage.goto(site+url);
    await checkTestHeader(headerPage);
    await headerPage.setViewportSize({width:1280,height:900});
    await checkTestHeader(headerPage);
    await headerPage.setViewportSize({width:390,height:820});
  }
  await headerPage.setViewportSize({width:1280,height:900});
  await headerPage.goto(site+'/quizzes/mcq/');
  assert.ok((await headerPage.locator('.pagehead-practice').first().evaluate(el=>getComputedStyle(el,'::before').backgroundImage)).includes('daily-header'));
  await headerPage.close();
  assert.deepEqual(trace,['history','instantResume']);
  await student.locator('#cbtPlanN').fill('20');
  await student.locator(option).click();
  await student.locator('#cbtQ').waitFor();
  assert.equal(await student.locator('#cbtBegin').count(),0);
  assert.match(await student.locator('#cbtQNum').textContent(),/1 of 20/);
  assert.deepEqual(trace.slice(-4),['sourceMetadata','history','startSelection','resume']);
  const savedURL=student.url();
  await student.locator('.cbt-cell[data-i="4"]').click();
  await student.getByText('Saved to your account.',{exact:true}).waitFor();
  await student.locator('.cbt-opt').nth(1).click();
  await student.getByText('Saved to your account.',{exact:true}).waitFor();
  await student.goto(cbt);
  await student.locator('#cbtQ').waitFor();
  assert.equal(await student.locator('#cbtPlanN,#cbtBegin').count(),0);
  assert.equal(trace.at(-1),'resume');
  assert.equal(student.url().split('attempt=')[1],savedURL.split('attempt=')[1]);
  assert.match(await student.locator('#cbtQNum').textContent(),/5 of 20/);
  assert.ok(await student.locator('.cbt-opt input').nth(1).isChecked());
  assert.match(await student.locator('#cbtTime').textContent(),/^16:[34]/);
  await student.reload();
  await student.locator('#cbtQ').waitFor();
  assert.equal(trace.filter(x=>x==='startSelection').length,1);
  for(const path of ['/exams/net/english-pyqs/2012-june-paper-ii/','/exams/up-tgt/mock-tests/test-1/']){
    await student.goto(site+path);
    await student.locator(option).click();
    await student.locator('#cbtQ').waitFor();
    assert.deepEqual(trace.slice(-4),['sourceMetadata','history','startSelection','resume']);
    const current = student.url();
    await student.locator('.cbt-cell[data-i="6"]').click();
    await student.getByText('Saved to your account.',{exact:true}).waitFor();
    await student.goto(site+path+'?n=10&t=5');
    await student.locator('#cbtQ').waitFor();
    assert.equal(new URL(student.url()).searchParams.get('attempt'),new URL(current).searchParams.get('attempt'));
    assert.match(await student.locator('#cbtQNum').textContent(),/7 of 50/);
    assert.equal(await student.locator('#cbtBegin,#cbtPlanN').count(),0);
  }
  trace.length=0;
  const guest=await context.newPage();
  await guest.route('**/assets/auth.js*', r=>r.fulfill({contentType:'text/javascript',body:'window.akAuth={configured:true,session:async()=>null};'}));
  for(const page of [site+daily,cbt]){
    await guest.goto(page);
    await guest.locator('#iqStart, #cbtBegin').waitFor();
    assert.equal(await guest.locator(option).count(),0);
  }
  assert.deepEqual(trace,[]);
  await guest.locator('#cbtBegin').click();
  await guest.locator('.cbt-cell[data-i="3"]').click();
  await guest.reload();
  await guest.locator('#cbtQ').waitFor();
  assert.match(await guest.locator('#cbtQNum').textContent(),/4 of /);
  const localKey='akq:american-colonial-set-1:v1';
  await guest.evaluate(key=>{
    const state=JSON.parse(localStorage.getItem(key));
    state.endsAt=Date.now()-1;
    localStorage.setItem(key,JSON.stringify(state));
  },localKey);
  await guest.reload();
  await guest.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).done,localKey);
  assert.equal(await guest.locator('#cbtBegin').count(),0);
  const old = await context.newPage();
  await old.goto(site + daily);
  await checkAccountChoices(old, '#iqStart');
  await old.locator('#iqStart').click();
  await old.locator('#iqPlay').waitFor();
  assert.ok(await old.locator('.iq-aside').isHidden());
  await old.locator('.iq-opt').first().click();
  const legacySnapshot = await old.evaluate(key=>JSON.parse(localStorage.getItem(key)),legacyKey);
  assert.equal(Object.keys(legacySnapshot.picks).length,1);
  await old.goto(site + daily + '?account-practice=1');
  assert.ok(await old.evaluate(key=>typeof window.akAdaptiveRelease === 'function' && window.akAdaptiveRelease(key,()=>{})===null,legacyKey));
  await old.locator('#iqResume').waitFor();
  assert.equal(await old.locator(option).count(),0);
  assert.equal(await old.locator('#iqStart').isVisible(),false);
  assert.equal(await old.locator('#iqCount').isVisible(),false);
  await old.locator('#iqResumeGo').click();
  await old.locator('#iqPlay').waitFor();
  assert.deepEqual(await old.evaluate(key=>JSON.parse(localStorage.getItem(key)),legacyKey),legacySnapshot);
  assert.deepEqual(trace,[]);
  const reopened = await context.newPage();
  await reopened.goto(site + daily + '?account-practice=1&attempt=' + id);
  await reopened.getByText('Saved quiz restored.',{exact:true}).waitFor();
  assert.equal(await reopened.locator('#iqRRight').textContent(),'1');
  assert.deepEqual(await old.evaluate(key=>JSON.parse(localStorage.getItem(key)),legacyKey),legacySnapshot);
  assert.deepEqual(trace,['instantResume']);
  console.log('PHASE12_PILOT_BROWSER_HANDOFF_OK',android?'Android app mode':'Web');
  // Exercise the dashboard and dedicated revision routes on a production build.
  // Serve only built files. Account details and API responses are synthetic.
  const dashboard = site + '/dashboard/';
  await guest.goto(dashboard + '?view=notebook');
  await guest.locator('#dashSignin').waitFor();
  assert.equal(await guest.locator('.dash-practice').count(),0);
  const p = await context.newPage();
  await p.route('**/assets/auth.js*', r=>r.fulfill({contentType:'text/javascript',body:`
    const query = new Proxy({}, {get:(_,k)=>k==='then'?(ok,fail)=>Promise.resolve({data:[],count:0}).then(ok,fail):()=>query});
    const watchers=[];
    window.signOut=()=>watchers.forEach(cb=>cb('SIGNED_OUT',null));
    window.akAuth={configured:true,session:async()=>({user:{id:'${user}'},access_token:'synthetic-preview-token'}),
      nameFrom:()=> 'Test Student',pictureUrl:()=> '/assets/logo.png',avatarUrl:()=> '/assets/logo.png',client:{from:()=>query,rpc:async()=>({data:null}),
      auth:{onAuthStateChange:cb=>watchers.push(cb)}}};`}));
  const calls=[];
  let current, completedRetries=0, drill=null, dropAck=false;
  await p.route(edge, r=>{
    const request=r.request();
    const headers={'access-control-allow-origin':site,'access-control-allow-headers':'content-type,authorization',
      'access-control-allow-methods':'POST, OPTIONS','cache-control':'private, no-store'};
    if(request.method()==='OPTIONS')return r.fulfill({status:204,headers});
    assert.equal(request.headers().authorization,'Bearer synthetic-preview-token');
    const body=request.postDataJSON();
    calls.push(body.action);
    const ok=data=>r.fulfill({headers,json:{data}});
    if(drill && body.action==='notebook'){
      const active=drill.filter(q=>!q.mastered);
      const items=body.state==='mastered'?drill.filter(q=>q.mastered):active;
      return ok({items,totals:{active:active.length,repeated:active.filter(q=>q.wrong_count>1).length,mastered:drill.length-active.length}});
    }
    if(drill && body.action==='notebookPreview')return ok({stable_id:body.stableId,question:'Practice question '+body.stableId});
    if(drill && body.action==='notebookQuestion'){
      const q=drill.find(q=>q.stable_id===body.stableId);
      return ok({stable_id:q.stable_id,version:1,previous:q.previous||null,question:'Practice question '+q.stable_id,options:['Alpha','Beta','Gamma','Delta']});
    }
    if(drill && body.action==='notebookAnswer'){
      const q=drill.find(q=>q.stable_id===body.stableId);
      if(q.previous!==body.requestId){
        assert.equal(body.previous,q.previous||null);
        q.previous=body.requestId;
        q.mastered=body.slot===1;
        if(!q.mastered)q.wrong_count++;
      }
      if(dropAck){dropAck=false;return r.abort();}
      return ok({stable_id:q.stable_id,request_id:body.requestId,mastered:q.mastered,correct_slot:1,explanation:'Alpha is correct. <b>Literal text</b>'});
    }
    switch(body.action){
      case 'notebookReference': return ok({taxonomy:[],exams:[]});
      case 'notebook': return ok({items:[{stable_id:'q-0',source_set:'fixture',wrong_count:2}]});
      case 'notebookPreview': return ok({stable_id:'q-0',question:'Synthetic preview'});
      case 'studentOverview': return ok(overview);
      case 'studentDetail': return ok(detail);
      case 'history': return ok({items:[]});
      case 'notebookRetry':
      case 'startPriority':
        current={id:randomUUID(),user_id:user,request_id:body.requestId,mode:'revision',question_count:1,
          state_version:0,answers:'0',timing:'ffffffff',marked:'0',seen:'0',started_at:new Date().toISOString(),completed_at:null,
          set_id:body.action==='startPriority'?'priority-revision':'notebook-revision'};
        return ok(current);
      case 'resume':
        assert.equal(body.attemptId,current.id);
        return ok({attempt:current,questions:questions.slice(0,1),level:'all',remaining_seconds:120,
          wrong_milli:0,correct_milli:1000,status:current.completed_at?'completed':'in_progress'});
      case 'save':
      case 'submit':
        assert.equal(body.attemptId,current.id);
        assert.equal(body.expected,current.state_version);
        current={...current,state_version:current.state_version+1,answers:body.answers,timing:body.timingHex,marked:body.marked,seen:body.seen};
        if(body.action==='submit'){
          completedRetries++;
          current={...current,completed_at:new Date().toISOString(),correct:1,answered:1,score_milli:1000};
        }
        return ok(current);
      case 'review':
        assert.equal(body.attemptId,current.id);
        return ok([{stable_id:'q-0',body:{question:'Synthetic question 0',options:['A','B','C','D']},correct_slot:1}]);
      case 'revisionOptions':
        return ok({attempt_id:current.id,wrong:0,unanswered:0,both:0,max_questions:50});
      case 'revisionImprovement':
        return ok({attempt_id:current.id,comparable:false});
      default: throw Error('Unexpected dashboard action '+body.action);
    }
  });
  await p.goto(dashboard);
  await p.locator('.dash-practice').getByText(/Mistake Notebook/).click();
  await p.locator('.nb-card').first().scrollIntoViewIfNeeded();
  await p.locator('.nb-question').waitFor();
  assert.equal(await p.locator('.nb-question').textContent(),'Synthetic preview');
  assert.equal(await p.getByRole('button',{name:'Preview',exact:true}).count(),0);
  assert.equal(await p.locator('.nb-paper h2').textContent(),'My Mistake Notebook');
  assert.equal(await p.locator('.nb-paper').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(247, 241, 227)');
  assert.equal(await p.locator('.nb-card-actions button').allTextContents().then(xs=>xs.join(',')),'Retry,Keep,Remove');
  await p.getByLabel('Select question 1',{exact:true}).check();
  await p.getByText('1 question selected',{exact:true}).waitFor();
  await p.getByLabel('Select question 1',{exact:true}).uncheck();
  assert.equal(calls.filter(x=>x==='notebookPreview').length,1);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.getByRole('button',{name:'Retry',exact:true}).click();
  await p.locator('#cbtQ').waitFor();
  const retryUrl=dashboard+'revision/notebook/?attempt='+current.id;
  assert.equal(p.url(),retryUrl);
  await p.locator('#cbtOpts label.cbt-opt').first().click();
  await p.getByText('Saved to your account.',{exact:true}).waitFor();
  await p.getByRole('button',{name:'Submit the test'}).click();
  await p.getByRole('button',{name:'Submit test',exact:true}).click();
  await p.getByText('Result saved to your account.',{exact:true}).waitFor();
  const backToNotebook=()=>p.getByRole('link',{name:'Back to Mistake Notebook',exact:true});
  await p.locator('.ak-result-view #notebookReturn').waitFor();
  await backToNotebook().waitFor();
  assert.equal(await backToNotebook().getAttribute('href'),'/dashboard/?view=notebook');
  assert.equal(completedRetries,1);
  await backToNotebook().click();
  await p.waitForURL(dashboard+'?view=notebook');
  await p.locator('.nb-card').first().scrollIntoViewIfNeeded();
  await p.locator('.nb-question').waitFor();
  assert.ok(await p.getByRole('button',{name:'Retry',exact:true}).isEnabled());
  // Reopening a completed retry must retain the same return destination.
  await p.goto(retryUrl);
  await backToNotebook().waitFor();
  await p.getByRole('button',{name:'Review answers',exact:true}).click();
  await p.locator('#cbtReview').waitFor();
  await backToNotebook().click();
  await p.waitForURL(dashboard+'?view=notebook');
  // Exercise the standard/Android-style fallback result with the web renderer unavailable.
  await p.route('**/assets/result-v3/result.js*',r=>r.abort());
  await p.goto(retryUrl);
  await p.locator('#cbtNotebookReturn').waitFor();
  await p.locator('#cbtNotebookReturn').click();
  await p.waitForURL(dashboard+'?view=notebook');
  await p.unroute('**/assets/result-v3/result.js*');
  assert.equal(completedRetries,1);
  await p.goto(dashboard+'?view=revision');
  await p.getByRole('button',{name:'Start personalised practice'}).click();
  await p.locator('#cbtQ').waitFor();
  assert.equal(p.url(),dashboard+'revision/priority/?attempt='+current.id);
  await p.goto(dashboard+'revision/attempt/');
  await p.getByText('No saved attempts yet.').waitFor();
  await p.getByText('Back to practice').click();
  await p.locator('.dash-practice').getByText(/Advanced Analytics/).click();
  await p.getByText('Question timing',{exact:true}).waitFor();
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.evaluate(()=>window.signOut());
  await p.getByText('Your account changed. Log in again.').waitFor();
  assert.equal(await p.locator('#p8StudentAnalytics').count(),0);
  assert.equal(calls.filter(x=>x==='submit').length,1);
  assert.equal(calls.filter(x=>x==='notebookRetry').length,1);
  assert.ok(calls.includes('review')&&calls.includes('startPriority')&&calls.includes('studentDetail'));
  assert.deepEqual(calls.slice(-3),['history','studentOverview','studentDetail']);
  console.log('NOTEBOOK_RESULT_RETURN_OK');
  // The popup-capable service adds counts. Older response coverage above
  // keeps existing notebook revision URLs usable during rollout.
  drill=['one','two','three'].map(stable_id=>({stable_id,source_set:'ugc-net-2016',wrong_count:1,mastered:false}));
  const nb=dashboard+'?view=notebook';
  if(android)await p.addInitScript(()=>sessionStorage.setItem('ak:android-package','com.akexplained.app'));
  await p.goto(nb);
  assert.equal(await p.locator('html').evaluate(el=>el.classList.contains('ak-android')),android);
  const popup=p.getByRole('dialog',{name:'Practise mistakes'});
  const retryCard=()=>p.locator('.nb-retry').first().click();
  const checkWidth=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&
    [...document.querySelectorAll('.nb-drill-body,.nb-choices,.nb-summary')].every(x=>x.scrollWidth<=x.clientWidth+1)));
  await p.locator('.nb-summary').waitFor();
  await p.evaluate(()=>{window.tones=[];const current=akStudy.tone;akStudy.tone=k=>{tones.push(k);current(k)};});
  await checkWidth();
  await p.locator('.nb-card').first().scrollIntoViewIfNeeded();
  await p.getByText('Practice question one').waitFor();
  if(process.env.NB_SCREEN)await p.locator('.nb-paper').screenshot({path:'/tmp/nb-list.png'});
  await retryCard();
  await popup.getByText('Practice question one').waitFor();
  assert.equal(await popup.locator('[role=timer],#cbtClock,#cbtSubmit').count(),0);
  await popup.getByText('Sound on').click();
  assert.equal(await p.evaluate(()=>localStorage.getItem('ak:result-sound')),'off');
  await popup.getByText('Sound off').click();
  assert.equal(await p.evaluate(()=>localStorage.getItem('ak:result-sound')),'on');
  await popup.getByText('Beta').click();
  await popup.getByText(/Incorrect/).waitFor();
  assert.equal(await popup.locator('.nb-feedback b').count(),0);
  await popup.getByText('Alpha is correct.',{exact:false}).waitFor();
  await checkWidth();
  if(process.env.NB_SCREEN)await popup.screenshot({path:'/tmp/nb-drill.png'});
  await popup.getByText('Try again').click();
  dropAck=true;
  await popup.getByText('Alpha',{exact:true}).click();
  await popup.getByText('Retry save').click();
  await popup.getByText(/2\/2 Mastered/).waitFor();
  assert.equal(p.url(),nb);
  assert.deepEqual(await p.evaluate(()=>tones),['wrong','right']);
  await popup.getByText('Next mistake').click();
  await popup.getByText('Practice question two').waitFor();
  await popup.getByRole('button',{name:'Close practice'}).click();
  await p.waitForFunction(()=>document.querySelectorAll('.nb-card').length===2);
  assert.deepEqual(await p.locator('.nb-summary strong').allTextContents(),['2','0','1']);
  await p.reload();
  await p.getByText('Practise all (2)').click();
  await popup.getByText('Practice question two').waitFor();
  await popup.getByText('Alpha',{exact:true}).click();
  await popup.getByText(/2\/2 Mastered/).waitFor();
  await popup.getByText('Next mistake').click();
  await popup.getByText('Practice question three').waitFor();
  await popup.getByText('Delta').click();
  await popup.getByText('Try again').waitFor();
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>document.querySelectorAll('.nb-card').length===1);
  assert.deepEqual(await p.locator('.nb-summary strong').allTextContents(),['1','1','2']);
  await p.locator('.nb-summary').getByText('Mastered').click();
  await p.waitForFunction(()=>document.querySelectorAll('.nb-card').length===2);
  await p.setViewportSize({width:1280,height:815});
  await p.getByText('Select questions',{exact:true}).click();
  await p.getByText('Select this page').click();
  await p.getByText('Retry selected (2)').click();
  await popup.getByText('Practice question one').waitFor();
  await checkWidth();
  await popup.getByText('Beta').click();
  await popup.getByText('Try again').click();
  await popup.getByText('Alpha',{exact:true}).click();
  await popup.getByText(/2\/2 Mastered/).waitFor();
  await popup.getByText('Next mistake').click();
  await popup.getByText('Practice question two').waitFor();
  await p.evaluate(()=>window.signOut());
  await popup.waitFor({state:'hidden'});
  assert.equal(calls.filter(x=>x==='submit').length,1);
  assert.equal(calls.filter(x=>x==='notebookRetry').length,1);
  console.log('NOTEBOOK_POPUP_SAVE_MASTERY_OK');
  console.log('PHASE12_PUBLIC_LEARNING_BROWSER_OK');
  // Actual release page, module URLs and account transport. No staging opt-in.
  const students = site + '/admin/students/';
  const admin = await context.newPage();
  const adminCalls = [];
  let revoked = false;
  await admin.route('**/assets/auth.js*',r=>r.fulfill({contentType:'text/javascript',body:`
    const from=table=>{
      const data=table==='paper_admins'?{user_id:'${user}'}:[];
      const q={select:()=>q,maybeSingle:()=>q,range:()=>q,
        then:(ok,fail)=>Promise.resolve({data,error:null}).then(ok,fail)};
      return q;
    };
    window.akAuth={configured:true,session:async()=>({user:{id:'${user}'},access_token:'synthetic-preview-token'}),
      pictureUrl:()=>'/assets/logo.png',avatarUrl:()=>'/assets/logo.png',nameFrom:()=>'Test Admin',
      client:{from,auth:{onAuthStateChange(){}}}};
  `}));
  await admin.route(edge,r=>{
    const request=r.request();
    const headers={'access-control-allow-origin':site,'access-control-allow-headers':'content-type,authorization',
      'access-control-allow-methods':'POST, OPTIONS','cache-control':'private, no-store'};
    if(request.method()==='OPTIONS')return r.fulfill({status:204,headers});
    assert.equal(request.headers().authorization,'Bearer synthetic-preview-token');
    const {mode}=request.postDataJSON();
    assert.deepEqual(request.postDataJSON(),{action:'adminOverview',mode});
    adminCalls.push(mode);
    if(revoked)return r.fulfill({headers,status:403,json:{error:'not allowed'}});
    return r.fulfill({headers,json:{data:{mode,schema_version:1,window_days:30,min_learners:3,min_samples:10,
      linked_limit:100,activity:{tracked_learners:1,active_7d:1,active_30d:1},mode_totals:overview.mode_totals,
      difficulty:{repeated_wrong_pairs:0,eligible_group_count:0,groups:[]},
      revision:{linked_considered:0,comparable_attempts:0,matched_opportunities:0,corrected_wrong:0,
        corrected_unanswered:0,selected_subset_accuracy_pct:null}}}});
  });
  await guest.goto(students);
  await guest.getByText('You are not allowed to use this page.',{exact:true}).waitFor();
  assert.equal(await guest.locator('#analytics').count(),0);
  // The synthetic student client returns an empty array for membership. Fail closed.
  await p.goto(students);
  await p.getByText('You are not allowed to use this page.',{exact:true}).waitFor();
  await admin.goto(students);
  const report=admin.locator('#p8AdminAnalytics');
  await report.getByText('Advanced Admin Analytics').waitFor();
  await report.getByText('Not enough tracked evidence to show topic difficulty.').waitFor();
  await admin.locator('.admtable').waitFor();
  assert.ok(await report.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await report.getByLabel('Topic difficulty by activity').selectOption('revision');
  await report.getByText(/Topic difficulty · Revision/).waitFor();
  await report.getByLabel('Topic difficulty by activity').selectOption('daily');
  await report.getByText(/Topic difficulty · Daily Quiz/).waitFor();
  assert.equal(await report.locator('.p8a-columns').evaluate(e=>getComputedStyle(e).display),'grid');
  revoked=true;
  await report.getByRole('button',{name:'Refresh analytics'}).click();
  await admin.getByText('Admin access is no longer available. Log in again.').waitFor();
  assert.equal(await admin.locator('#p8AdminAnalytics, .admtable').count(),0);
  assert.deepEqual(adminCalls,['exam','revision','daily','daily']);
  console.log('PHASE12_RELEASE_ADMIN_BROWSER_OK');
} finally { await browser.close(); }
