const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const root=path.resolve(__dirname,'../..')
const origin='https://draft.test'
const url=origin+'/admin/upload-article/'
async function test(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
  const context=await browser.newContext({serviceWorkers:'block'})
  const errors=[]
  context.on('page',page=>page.on('pageerror',e=>errors.push(e.message)))
  await context.route('**/*',route=>{
    const req=route.request(), {pathname}=new URL(req.url())
    if(pathname.includes('/functions/')){
      assert.equal(req.postDataJSON().action,'read')
      return route.fulfill({status:404,json:{code:'article_missing'}})
    }
    if(req.resourceType()==='script' && !/\/(article-drafts|article-editor|upload-article|markdown-it-14.3.3)\.js$/.test(pathname))
      return route.fulfill({body:'',contentType:'application/javascript'})
    const file=root+'/_site'+pathname+(pathname.endsWith('/')?'index.html':'')
    return fs.existsSync(file)?route.fulfill({path:file}):route.fulfill({status:404,body:''})
  })
  await context.addInitScript(()=>{
    window.AK_SUPABASE={url:location.origin}
    window.akAuth={configured:true,session:async()=>({user:{id:location.search||'owner'},access_token:'mock'}),
      client:{from:()=>({select:()=>({maybeSingle:async()=>({data:{}})})})}}
  })
  const open=async(suffix='')=>{
    const page=await context.newPage()
    page.setDefaultTimeout(6000)
    await page.goto(url+suffix)
    await page.waitForSelector('#openDrafts')
    return page
  }
  try {
    const a=await open()
    await a.click('#arNew')
    await a.fill('#arTitle','Study blocks')
    await a.fill('#arDesc','Practice article')
    await a.click('#arExpand')
    const choose=async name=>{
      await a.click('[aria-label="Study blocks"]')
      if(name==='Important note') await a.screenshot({path:'/tmp/block-options.png'})
      await a.locator('#blockChoices').getByText(name,{exact:true}).click()
    }
    const apply=async()=>{await a.click('#blockSave');await a.waitForSelector('#blockDialog',{state:'hidden'})}
    for(const [name,title,body] of [
      ['Important note','','Compare the narrator’s account with what the other characters say.'],
      ['Definition','Narrator','The voice that tells the story.'],
      ['Exam point','','Identify who speaks and whose perspective shapes the scene.'],
      ['Writer profile','Writer','Profile text'],
      ['Important quotation','Source','Sample <script> & text']
    ]){
      await choose(name)
      if(title) await a.fill('#blockFields input',title)
      await a.fill('#blockFields textarea',body)
      await apply()
    }
    await a.evaluate(()=>{document.getElementById('arScroll').scrollTop=0})
    await a.screenshot({path:'/tmp/blocks-writing.png'})
    await choose('Timeline')
    for (let i=0;i<2;i++){
      if(i) await a.click('#blockAdd')
      await a.locator('#blockFields input').nth(2*i).fill('Period '+i)
      await a.locator('#blockFields input').nth(2*i+1).fill('Event '+i)
    }
    await apply()
    await choose('Related articles')
    await a.selectOption('#blockFields select','/notes/structuralism/')
    await a.click('#blockAdd')
    await a.locator('#blockFields select').last().selectOption('/notes/structuralism/')
    await a.click('#blockSave')
    assert((await a.innerText('#blockError')).includes('once'))
    await a.locator('#blockFields select').last().selectOption('/notes/narratology/')
    await apply()
    await choose('MCQ practice')
    await a.selectOption('#blockFields select','/quizzes/mcq/old-english/set-1/')
    await apply()
    await choose('Image with text')
    await a.setInputFiles('#arPhoto',root+'/assets/logo.png')
    await a.fill('#arAlt','Test artwork')
    await a.fill('#arBeside','Text beside this picture.')
    await a.click('#arApplyPhoto')
    await a.waitForSelector('.ProseMirror figure.article-illustration--float')
    assert((await a.innerText('.ProseMirror')).includes('Text beside this picture.'))
    await a.click('.ProseMirror .ak-study--note')
    await a.fill('#blockFields textarea','Edited note.')
    await apply()
    await a.click('[aria-label=Undo]')
    assert((await a.innerText('.ProseMirror .ak-study--note')).includes('Compare'))
    await a.click('[aria-label=Redo]')
    assert.equal(await a.innerText('.ProseMirror .ak-study--note p'),'Edited note.')
    await a.click('#arReview')
    await a.waitForSelector('#arPvBody .ak-study')
    assert.equal(await a.locator('#arPvBody .ak-study').count(),8)
    assert.equal(await a.locator('#arPvBody .ak-study--timeline li').count(),2)
    assert.equal(await a.locator('#arPvBody .ak-study--related a').count(),2)
    assert.equal(await a.locator('#arPvBody .ak-study--mcq a').getAttribute('href'),'/quizzes/mcq/old-english/set-1/')
    assert.equal(await a.locator('#arPvBody .ak-study--quote p').innerText(),'Sample <script> & text')
    assert.equal(await a.locator('#arPvBody script').count(),0)
    await a.click('#saveDraft')
    await a.locator('#draftStatus').filter({hasText:'Saved in'}).waitFor()
    const b=await open()
    await b.click('#openDrafts')
    b.once('dialog',d=>d.accept())
    await b.locator('.draft-row button').first().click()
    await b.waitForSelector('.ProseMirror .ak-study')
    assert.equal(await b.locator('.ProseMirror .ak-study').count(),8)
    await b.setViewportSize({width:375,height:800})
    await b.click('.ProseMirror .ak-study--timeline')
    assert.equal(await b.locator('#blockFields input').nth(3).inputValue(),'Event 1')
    assert(await b.evaluate(()=>document.documentElement.scrollWidth<=375 && blockDialog.scrollWidth<=blockDialog.clientWidth))
    b.once('dialog',d=>d.accept())
    await b.click('#blockRemove')
    assert.equal(await b.locator('.ProseMirror .ak-study').count(),7)
    assert.deepEqual(errors,[])
    console.log('Nine blocks, preview, editing, undo/redo, draft reload, mobile and removal passed')
  } finally {await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
