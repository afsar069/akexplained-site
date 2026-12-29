// Run after Eleventy. Serve _site on loopback and pass that origin as the argument.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2];
assert(/^http:\/\/127\.0\.0\.1:\d+$/.test(base));
const papers='/exams/net/english-pyqs/', syllabus='/exams/net/syllabus/';
const terms={
  'UGC NET':'/exams/net/', 'NET English notes':syllabus,'Paper 1 syllabus':syllabus,
  'NET Paper 2':syllabus,'UGC NET English PYQ':papers,'free PYQ':papers,
  'UGC NET English previous year question paper':papers,
  'Shakespeare':'/notes/ages/elizabethan/','William Shakespeare':'/notes/ages/elizabethan/',
  'Shakespear':'/notes/ages/elizabethan/','Literary Theory':'/notes/literary-theory-introduction/',
  'literary criticism':'/literary-criticism/','romanticism':'/notes/romantic-age/',
  'UGC NET English mock test':'/exams/net/mock-tests/',
  'free mock test':require('../_data/netMockTests').freeTests.some(t=>t.live)
    ? '/exams/net/mock-tests/' : '/exams/pgt/up-pgt/mock-tests/',
  'NET PYQ 2012':papers+'?year=2012'
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium',
   args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
 try{
 for(const width of [390,1366]){
  const p=await browser.newPage({viewport:{width,height:844},serviceWorkers:'block'});
  p.setDefaultTimeout(9000);
  p.on('pageerror',e=>console.error(e.message));
  const settle=()=>p.waitForTimeout(300);
  const snap=async key=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+key+'-'+width+'.png',animations:'disabled'})};
  await p.goto(base+'/');
  await settle();
  for(const [term,url] of Object.entries(terms)){
    await p.fill('#siteSearch',term);
    assert.equal(await p.locator('#searchPanel a').first().getAttribute('href'),url,term);
  }
  console.log(width,'16 queries passed');
  await p.press('#siteSearch','Enter');
  await p.waitForURL(base+terms['NET PYQ 2012']);
  const select=(key,value)=>p.selectOption('.paper-filters [name='+key+']',value);
  const check=async()=>{
    await settle();
    assert.deepEqual(await p.locator('.paper-filters select').evaluateAll(es=>es.map(e=>e.value)),['2012','free','desc']);
    assert.equal(await p.locator('li[data-access]:visible').count(),4);
    assert.equal(await p.locator('.paper-filters output').innerText(),'4 papers listed');
  };
  assert.equal(await p.inputValue('select[name=year]'),'2012');
  await select('access','free');await select('order','desc');await check();
  await p.locator('li[data-access=free] a').first().click();
  await p.waitForURL('**/2012-june-paper-ii/');
  await p.goBack();await check();await snap('filters');
  await p.goForward();await p.goBack();await check();
  await p.reload();await check();
  await select('year','2013');
  assert.equal(await p.locator('li[data-access]:visible').count(),0);
  await p.click('.paper-filters button');await settle();
  assert.equal(p.url(),base+papers);
  assert.equal(await p.locator('li[data-access]:visible').count(),require('../_data/netPyqPapers')().length);
  console.log(width,'Back, Forward, reload, empty and reset passed');
  await p.goto(base+syllabus);
  for(const i of [8,1]){
    const unit=p.locator('.net-syllabus-unit').nth(i);
    await unit.locator('summary').click();
    const link=unit.locator('.net-study-links a').first();
    await link.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
    await settle();
    const before=(await link.boundingBox()).y;
    await link.click();await p.waitForURL('**/notes/**');
    await p.goBack();await settle();
    console.log(width,i+1,await p.evaluate(()=>history.state));
    assert(await link.isVisible());
    assert(Math.abs((await link.boundingBox()).y-before)<10);
    assert(await link.evaluate(e=>document.activeElement===e));
    if(i===8)await snap('unit');
    await p.reload();await settle();assert(await link.isVisible());
  }
  await p.close();
  console.log(width,'unit and position checks passed');
 }
 }finally{await browser.close()}
})();
