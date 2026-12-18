// End-to-end browser flow using real CBT/track/saved-result scripts and a fake database.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');
const root = path.resolve('_site');
const server = http.createServer((req,res) => {
  let file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!file.startsWith(root+path.sep)) return res.writeHead(403).end();
  if(fs.existsSync(file)&&fs.statSync(file).isDirectory()) file=path.join(file,'index.html');
  if(!fs.existsSync(file)) return res.writeHead(404).end();
  res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json'})[path.extname(file)]||'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
const latest = new Map(), runs=[], errors=[];
let failSave=false;
const publicPaper=JSON.parse(fs.readFileSync('assets/questions/old-english-set-1-easy.json','utf8'));
const paidPaper={...publicPaper,setId:'up-pgt-mock-test-6',level:'medium',setNumber:6,rev:1,questions:publicPaper.questions.slice(0,10)};
async function context(browser, uid='student-a', paidOpen=false) {
  const c=await browser.newContext({serviceWorkers:'block',reducedMotion:'reduce'});
  c.setDefaultTimeout(10000);
  c.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
  await c.exposeBinding('fakeDb',async(source,query)=>{
    const {table,rpc,params,filters=[],insert,single}=query;
    if(rpc==='save_latest_cbt_result') {
      if(failSave) return {data:null,error:{message:'Mock save failure'}};
      if(!uid) return {data:null,error:{message:'Not signed in'}};
      const prior=latest.get(uid), state=structuredClone(params.p_state);
      if(!prior || prior.ended_at<=state.endedAt) latest.set(uid,{user_id:uid,set_id:state.setId,test_url:params.p_test_url,review_url:params.p_review_url,state,ended_at:state.endedAt});
      return {data:true,error:null};
    }
    if(rpc) return {data:null,error:null};
    if(insert) { if(table==='quiz_runs') runs.push(insert); return {data:null,error:null}; }
    let data=[];
    if(table==='latest_cbt_results') {
      const row=latest.get(uid);
      if(row && filters.every(([k,v])=>row[k]===v)) data=[structuredClone(row)];
    }
    if(table==='profiles') data=[{display_name:'Test Student'}];
    if(table==='mcq_papers' && paidOpen) data=[{body:paidPaper,access:'paid'}];
    if(table==='paper_catalog') data=[{set_id:paidPaper.setId,title:'Fixture paid test',question_count:10,access:'paid',status:'live'}];
    return {data:single?data[0]||null:data,error:null,count:data.length};
  });
  await c.addInitScript(uid=>{
    let user=uid?{id:uid}:null;
    const listeners=[], session=()=>user?{user}:null;
    window.testSignout=()=>{user=null;listeners.forEach(cb=>cb('SIGNED_OUT',null));};
    const client={
      auth:{getSession:()=>Promise.resolve({data:{session:session()}}),onAuthStateChange(cb){listeners.push(cb);return {data:{subscription:{unsubscribe(){}}}};}},
      rpc:(rpc,params)=>window.fakeDb({rpc,params}),
      from(table){
        const q={table,filters:[]};
        const builder={
          select(){return this;}, eq(k,v){q.filters.push([k,v]);return this;},
          not(){return this;},gt(){return this;},lte(){return this;},in(){return this;},order(){return this;},limit(){return this;},
          maybeSingle(){q.single=true;return this;},single(){q.single=true;return this;},
          insert(v){q.insert=v;return this;},
          then(a,b){return window.fakeDb(q).then(a,b);}
        };return builder;
      }
    };
    window.akAuth={configured:true,client,session:()=>Promise.resolve(session()),nameFrom:()=> 'Test Student',avatarUrl:()=>'/assets/logo.png',pictureUrl:()=>'/assets/logo.png'};
  },uid);
  await c.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.pathname==='/assets/auth.js') return route.fulfill({contentType:'application/javascript',body:''});
    if(url.hostname!=='127.0.0.1') return route.abort();
    return route.continue();
  });
  return c;
}
async function submit(page, origin, url, paper, count=10) {
  await page.goto(origin+url);
  await page.locator('#cbtBegin').waitFor();
  await page.locator('[data-neg="0.25"]').click();
  await page.locator('#cbtBegin').click();
  for(let i=0;i<count;i++) {
    if(i<count-1) {
      const stem=await page.locator('#cbtQ').textContent();
      const question=paper.questions.find(q=>q.question===stem);
      const choice=i===1?(question.correct_option_id+1)%question.options.length:question.correct_option_id;
      await page.locator('#cbtOpts .cbt-opt').nth(choice).click();
    }
    if(i<count-1) await page.locator('#cbtNext').click();
  }
  await page.locator('#cbtSubmit').click();
  await page.getByRole('button',{name:'Submit test',exact:true}).click();
  await page.locator('.cbt-top').waitFor();
}
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port;
  let browser;
  try{
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true});
    const first=await context(browser), page=await first.newPage();
    const paper=JSON.parse(fs.readFileSync('assets/questions/old-english-set-1-easy.json','utf8'));
    await submit(page,origin,'/quizzes/mcq/old-english/set-1/?n=10&t=5',paper);
    await page.getByText('Full result saved.',{exact:false}).waitFor();
    assert.equal(latest.size,1);
    const record=structuredClone(latest.get('student-a'));
    assert.equal(record.state.questionIds.length,10);
    assert.equal(record.state.neg,0.25);
    assert.equal(record.state.pick[1],(paper.questions[1].correct_option_id+1)%4);
    assert.ok(!JSON.stringify(record).includes(paper.questions[0].question),'question text is not saved');
    const score=await page.locator('.cbt-ringtxt b').textContent();
    const timing=await page.locator('.cbt-nums .is-time').textContent();
    assert.equal(score,'7.75/10');
    const runCount=runs.length;
    await first.close();

    // A new browser context has no local progress or question state.
    const second=await context(browser), restored=await second.newPage();
    await restored.goto(origin+'/dashboard/');
    await restored.getByRole('link',{name:'Last Result'}).click();
    await restored.locator('.cbt-top').waitFor();
    assert.match(restored.url(),/saved=/);
    assert.equal(await restored.locator('.cbt-ringtxt b').textContent(),score);
    assert.equal(await restored.locator('.cbt-nums .is-time').textContent(),timing);
    assert.equal(await restored.locator('.pagehead').isVisible(),false);
    assert.equal(await restored.evaluate(()=>localStorage.getItem('akq:old-english-set-1:v1')),null,'remote restore never writes local attempt state');
    assert.equal(runs.length,runCount,'reopening does not count another quiz');
    await restored.getByRole('link',{name:'Review all questions',exact:true}).click();
    await restored.locator('#cbtReview .cbt-review').first().waitFor();
    assert.equal(await restored.locator('#cbtReview .cbt-review').count(),10);
    assert.equal(await restored.locator('#cbtReview [data-state="right"]').count(),8);
    assert.equal(await restored.locator('#cbtReview [data-state="wrong"]').count(),1);
    assert.equal(await restored.locator('#cbtReview [data-state="skip"]').count(),1);
    assert.ok(await restored.locator('#cbtReview .cbt-why').count()>0);
    await restored.getByRole('button',{name:'Incorrect 1',exact:true}).click();
    assert.equal(await restored.locator('#cbtReview .cbt-review:visible').count(),1);
    await restored.getByRole('link',{name:'Back to the score board',exact:true}).click();
    await restored.locator('.cbt-top').waitFor();
    await restored.getByRole('link',{name:'Review incorrect only',exact:true}).click();
    await restored.locator('#cbtReview .cbt-review:visible').waitFor();
    assert.equal(await restored.locator('#cbtReview .cbt-review:visible').count(),1);
    await restored.getByRole('link',{name:'Back to the score board',exact:true}).click();
    await restored.locator('.cbt-top').waitFor();
    const download=restored.waitForEvent('download');
    await restored.getByRole('button',{name:'Download result (PDF)',exact:true}).click();
    assert.match((await download).suggestedFilename(),/result\.pdf$/);
    await restored.locator('.cbt-qgrid [data-go="1"]').click();
    await restored.waitForURL(/saved=.*#q2/);
    await restored.locator('#cbtReview').waitFor();
    assert.equal(runs.length,runCount);
    await second.close();

    const stranger=await context(browser,'student-b'), strangerPage=await stranger.newPage();
    await strangerPage.goto(origin+record.test_url+'&saved='+record.ended_at);
    await strangerPage.getByText('Full result unavailable',{exact:true}).waitFor();
    assert.equal(await strangerPage.locator('.cbt-top').count(),0);
    await stranger.close();

    // Failed saves can be retried without changing quiz counts; latest is replaced.
    const third=await context(browser), newer=await third.newPage();
    failSave=true;
    await submit(newer,origin,'/quizzes/mcq/old-english/set-1/?n=10&t=5',paper);
    await newer.getByRole('button',{name:'Try saving again',exact:true}).waitFor();
    assert.equal(latest.get('student-a').ended_at,record.ended_at);
    failSave=false;
    await newer.getByRole('button',{name:'Try saving again',exact:true}).click();
    await newer.getByText('Full result saved.',{exact:false}).waitFor();
    assert.ok(latest.get('student-a').ended_at>record.ended_at);
    assert.equal(latest.size,1);
    await newer.goto(origin+record.test_url+'&saved='+record.ended_at);
    await newer.getByText('Full result unavailable',{exact:true}).waitFor();
    assert.equal(runs.length,runCount+1);
    await third.close();

    // Full previous-year papers, random custom tests and mixed difficulty use
    // the same renderer and preserve the submitted question order.
    const cases=[
      ['/exams/net/english-pyqs/2012-june-paper-iii/?n=10&t=5',JSON.parse(fs.readFileSync('assets/questions/ugc-net-english-2012-jun-paper-iii.json','utf8')),10],
      ['/quizzes/mcq/old-english/custom/?sets=old-english-set-1&lv=easy&n=10&t=7',publicPaper,10],
      ['/quizzes/mcq/old-english/set-1/?n=60&t=40',{questions:publicPaper.questions.concat(JSON.parse(fs.readFileSync('assets/questions/old-english-set-1-medium.json','utf8')).questions)},60]
    ];
    for(const [url,bank,count] of cases) {
      const c=await context(browser),p=await c.newPage();
      await submit(p,origin,url,bank,count);
      await p.getByText('Full result saved.',{exact:false}).waitFor();
      const before=await p.locator('.cbt-ringtxt b').textContent();
      const state=structuredClone(latest.get('student-a').state);
      await c.close();
      const d=await context(browser),q=await d.newPage();
      await q.goto(origin+'/dashboard/last-result/'); await q.locator('.cbt-top').waitFor();
      assert.equal(await q.locator('.cbt-ringtxt b').textContent(),before);
      await q.getByRole('link',{name:'Review all questions',exact:true}).click();
      await q.locator('#cbtReview').waitFor();
      assert.equal(await q.locator('#cbtReview .cbt-review').count(),count);
      const ids=state.questionIds;
      assert.deepEqual(await q.locator('#cbtReview .cbt-rq').allTextContents(),ids.map(id=>bank.questions.find(x=>x.id===id).question));
      await d.close();
    }

    const paid=await context(browser,'student-a',true),paidPage=await paid.newPage();
    await submit(paidPage,origin,'/exams/pgt/up-pgt/mock-tests/test-6/?n=10&t=5',paidPaper);
    await paidPage.getByText('Full result saved.',{exact:false}).waitFor();
    await paid.close();
    const member=await context(browser,'student-a',true),memberPage=await member.newPage();
    await memberPage.goto(origin+'/dashboard/last-result/'); await memberPage.locator('.cbt-top').waitFor();
    await memberPage.getByRole('link',{name:'Review all questions',exact:true}).click();
    await memberPage.locator('#cbtReview').waitFor();
    assert.equal(await memberPage.locator('#cbtReview .cbt-review').count(),10);
    await member.close();
    const expired=await context(browser),expiredPage=await expired.newPage();
    await expiredPage.goto(origin+'/dashboard/last-result/');
    await expiredPage.waitForURL('**/exams/pgt/up-pgt/mock-tests/');
    assert.equal(await expiredPage.locator('.cbt-top').count(),0,'saved answers do not bypass a paid paper gate');
    await expired.close();

    assert.deepEqual(errors,[]);
    console.log('PASS: free MCQ/PYQ/custom/mixed/paid submit → dashboard → identical full scoreboard and question order on another device; right/wrong/skipped review, explanations, PDF, question links, no extra runs/local state, account isolation, latest-only replacement/retry and paid gate.');
  }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
