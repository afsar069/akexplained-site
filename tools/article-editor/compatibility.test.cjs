// Local built site, simulated owner and isolated update responses.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const root=path.resolve(__dirname,'../..')
const file=fs.readFileSync(root+'/notes/ages/age-of-chaucer/index.md','utf8')
const section='\n\n## Revision\n\n> A quotation\n\n- One\n- Two\n\n| Date | Work |\n| --- | --- |\n| 1400 | *Title* |\n\n'+'Literature and language. '.repeat(80)
const large=file+section.repeat(Math.floor((390*1024-Buffer.byteLength(file))/Buffer.byteLength(section)))+'\n\nLast paragraph.\n'
async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
  try {
    for(const [width,height] of [[320,568],[768,1024],[1440,900]]){
      const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000,serviceWorkers:'block'})
      const article=width===768?file:large
      const errors=[], updates=[]
      page.on('pageerror',e=>errors.push(e.message))
      await page.route('**/*',route=>{
        const req=route.request(), {pathname}=new URL(req.url())
        if(pathname==='/functions/v1/publish-article'){
          const input=req.postDataJSON()
          if(input.action==='read') return route.fulfill({json:{ok:true,content:article,version:'a'.repeat(40)}})
          updates.push(input)
          return route.fulfill({json:{ok:true,replaced:true,version:'b'.repeat(40)}})
        }
        if(req.resourceType()==='script'&&!/\/(article-drafts|article-editor|upload-article|markdown-it-14.3.3)\.js$/.test(pathname))
          return route.fulfill({body:'',contentType:'application/javascript'})
        const local=root+'/_site'+pathname+(pathname.endsWith('/')?'index.html':'')
        return fs.existsSync(local)?route.fulfill({path:local}):route.fulfill({status:404,body:''})
      })
      await page.addInitScript(()=>{
        window.AK_SUPABASE={url:location.origin}
        window.akAuth={configured:true,session:async()=>({user:{id:'owner'},access_token:'mock'}),
          client:{from:()=>({select:()=>({maybeSingle:async()=>({data:{}})})})}}
      })
      await page.goto('https://local.test/admin/upload-article/?edit=age-of-chaucer&folder=ages')
      await page.waitForSelector('.ProseMirror figure')
      await page.click('#arExpand')
      for(const size of [{width,height},{width:height,height:width},{width,height}]){
        await page.setViewportSize(size)
        const dims=await page.evaluate(()=>[arScroll.clientHeight,arWriter.scrollWidth-arWriter.clientWidth,arWriter.scrollHeight-arWriter.clientHeight])
        console.log(size,dims)
        assert(dims[0]>=100 && dims[1]<=1 && dims[2]<=1,'Focus mode clips the editor')
      }
      await page.focus('.ProseMirror')
      await page.keyboard.press('Control+End')
      await page.keyboard.insertText(' हिंदी परीक्षण')
      await page.click('#arReview')
      await page.waitForSelector('#arPvBody figure')
      if(article===large) assert(await page.locator('#arPvBody table').count()>150)
      await page.click('#arButton')
      await page.waitForSelector('#arDoneTitle')
      assert.equal(updates.length,1)
      assert.equal(updates[0].action,'update')
      const output=updates[0].content
      assert(output.includes('हिंदी परीक्षण'))
      if(article===large) assert(output.trim()===article.trim()+' हिंदी परीक्षण','Unrelated content changed')
      if(width===1440){
        await page.focus('.ProseMirror')
        await page.keyboard.press('Control+End')
        await page.keyboard.insertText(' extra'.repeat(2000))
        await page.click('#arReview')
        await page.locator('#arChecks').filter({hasText:'The limit is 400 KB'}).waitFor()
        await page.locator('#arSummary').filter({hasText:'must be fixed'}).waitFor()
        assert(await page.isDisabled('#arButton'))
        assert.equal(updates.length,1)
        console.log('Oversize update blocked')
      }
      assert.deepEqual(errors,[])
      console.log(width,Buffer.byteLength(output),'bytes saved')
      await page.close()
    }
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
