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
    await a.fill('#arTitle','Earlier version')
    await a.fill('#arDesc','Description')
    await a.focus('.ProseMirror')
    await a.keyboard.insertText('Recover this paragraph.')
    await a.click('[aria-label="Insert picture"]')
    await a.setInputFiles('#arPhoto',root+'/assets/logo.png')
    await a.fill('#arAlt','Local image')
    await a.click('#arApplyPhoto')
    await a.click('#saveDraft')
    await a.locator('#draftStatus').filter({hasText:'Saved in'}).waitFor()
    await a.fill('#arTitle','Current version')
    await a.locator('#draftStatus').filter({hasText:'Saved in'}).waitFor()
    await a.close()
    const b=await open()
    await b.click('#openDrafts')
    await b.waitForSelector('.draft-row:nth-child(2)')
    await b.screenshot({path:'/tmp/drafts.png'})
    b.once('dialog',d=>d.accept())
    await b.locator('.draft-row').filter({hasText:'Current version'}).first().getByText('Restore').click()
    await b.waitForSelector('.ProseMirror img')
    assert.equal(await b.inputValue('#arTitle'),'Current version')
    assert((await b.innerText('.ProseMirror')).includes('Recover this paragraph.'))
    assert((await b.getAttribute('.ProseMirror img','src')).startsWith('data:image/webp'))
    await b.fill('#arTitle','Unsaved edits')
    await b.click('#openDrafts')
    b.once('dialog',d=>d.accept())
    await b.locator('.draft-row').filter({hasText:'Earlier version'}).first().getByText('Restore').click()
    await b.waitForSelector('#draftDialog',{state:'hidden'})
    assert.equal(await b.inputValue('#arTitle'),'Earlier version')
    await b.click('#openDrafts')
    const backup=b.locator('.draft-row').filter({hasText:'Before restore'})
    await backup.waitFor()
    assert((await backup.innerText()).includes('Unsaved edits'))
    b.once('dialog',d=>d.accept())
    await backup.getByText('Delete').click()
    await backup.waitFor({state:'detached'})
    const c=await open('?different-owner')
    await c.click('#openDrafts')
    await c.getByText('No local drafts yet.').waitFor()
    assert.deepEqual(errors,[])
    console.log('Manual and automatic saves, reopen, WebP recovery, backup, delete and separate account passed')
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
