// Run with integration.sh. Real login, RLS and Edge handler. Only the GitHub
// Contents transport is substituted, using an isolated local Git repository.
const {chromium} = require('playwright')
const {execFileSync, spawn} = require('node:child_process')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const http = require('node:http')
const os = require('node:os')
const {once} = require('node:events')
const root = path.resolve(__dirname,'../..')
const deps = process.env.EDITOR_TEST_DEPS || '/tmp/editor-tools'
const dir = fs.mkdtempSync(path.join(os.tmpdir(),'writer-'))
const source = path.join(dir,'repo')
fs.mkdirSync(source)
const git = (...args) => execFileSync('git',args,{cwd:source,encoding:'utf8'}).trim()
const article = slug => 'notes/'+slug+'/index.md'
const read = slug => fs.readFileSync(path.join(source,article(slug)),'utf8')
const regular = 'structuralism', age = 'ages/age-of-chaucer'
const origin = 'https://writer.test'
const endpoint = '/functions/v1/publish-article'
const auth = process.env.AUTH_URL, rest = process.env.REST_URL
for (const url of [auth,rest]) assert.match(url,/^http:\/\/127\.0\.0\.1:\d+$/)
let browser,edge,edgeURL,race=false
let output = path.join(root,'_site')
function rebuild() {
  // Overlay only the test articles on a disposable copy of tracked build inputs.
  const work = path.join(dir,'build')
  const files = execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean)
  for (const file of files) {
    const dest=path.join(work,file)
    fs.mkdirSync(path.dirname(dest),{recursive:true})
    fs.copyFileSync(path.join(root,file),dest)
  }
  const picture = read(regular).match(/src="(\/assets\/articles\/editor\/[\w-]+\.webp)"/)[1]
  fs.mkdirSync(path.dirname(path.join(work,picture)),{recursive:true})
  fs.copyFileSync(path.join(source,picture),path.join(work,picture))
  fs.symlinkSync(path.join(root,'node_modules'),path.join(work,'node_modules'),'dir')
  for (const slug of [regular,age]) fs.writeFileSync(path.join(work,article(slug)),read(slug))
  execFileSync(process.execPath,[path.join(root,'node_modules/@11ty/eleventy/cmd.cjs'),'--quiet'],{cwd:work})
  output=path.join(work,'_site')
  const bytes = fs.readFileSync(path.join(output,picture))
  assert(bytes.length <= 200*1024 && bytes.toString('ascii',8,12)==='WEBP')
  const page = fs.readFileSync(path.join(output,'notes',regular,'index.html'),'utf8')
  assert(page.includes('ak-study--exam') && page.includes('Test block for local verification') && page.includes('study-blocks.css'))
  assert(page.includes(picture) && page.includes('Edited caption') && page.includes('Portrait reference'))
  for (const slug of [regular,age]) {
    const html=fs.readFileSync(path.join(output,article(slug).replace('.md','.html')),'utf8')
    assert(html.includes(slug===regular?'Second revision. First revision.':'Age revision.'))
  }
}
const failures = []

function commit(message) {
  git('add','.')
  git('-c','user.name=Editor test','-c','user.email=editor@example.org','commit','-qm',message)
}
function github(req, body) {
  const url = new URL(req.url,'http://localhost')
  if (url.pathname.endsWith('/commits')) {
    const name = url.searchParams.get('path')
    assert.equal(name,article(regular))
    return Response.json(git('log','--format=%H','--',name).split('\n').map(sha=>({
      sha,commit:{committer:{date:git('show','-s','--format=%cI',sha)}}
    })))
  }
  const file = url.pathname.split('/contents/')[1]
  assert.match(file,/^(notes\/(ages\/)?[a-z0-9-]+\/index\.md|assets\/articles\/editor\/[a-f0-9-]+\.webp)$/)
  const ref = url.searchParams.get('ref')
  if (ref && /^[0-9a-f]{40}$/.test(ref)) {
    return Response.json({sha:git('rev-parse',ref+':'+file),content:Buffer.from(git('show',ref+':'+file)+'\n').toString('base64')})
  }
  const dest = path.join(source,file)
  if (race && req.method==='PUT') {
    race=false
    fs.appendFileSync(dest,'\nConcurrent change.\n')
    commit('concurrent')
  }
  const sha = fs.existsSync(dest) ? git('rev-parse','HEAD:'+file) : undefined
  if (req.method === 'GET') return sha ? Response.json({sha,content:fs.readFileSync(dest,'base64')}) :
    Response.json({message:'Missing'},{status:404})
  assert.equal(req.method,'PUT')
  const update = JSON.parse(body)
  if (sha !== update.sha) return Response.json({message:'Version mismatch'},{status:409})
  assert.equal(update.branch,'main')
  fs.mkdirSync(path.dirname(dest),{recursive:true})
  fs.writeFileSync(dest,Buffer.from(update.content,'base64'))
  commit('save')
  return Response.json({content:{sha:git('rev-parse','HEAD:'+file)},commit:{sha:git('rev-parse','HEAD')}})
}

const gateway = http.createServer(async (req,res) => {
  try {
    const chunks=[]
    for await (const part of req) chunks.push(part)
    const body=Buffer.concat(chunks)
    const headers = {'content-type':'application/json'}
    if (req.headers.authorization) headers.authorization=req.headers.authorization
    const options = {method:req.method,headers,body:body.length ? body : undefined}
    let response
    if (req.url.startsWith('/repos/')) response=github(req,body)
    else if (req.url.startsWith('/auth/v1/')) response=await fetch(auth+req.url.slice(8),options)
    else if (req.url.startsWith('/rest/v1/paper_admins')) response=await fetch(rest+req.url.slice(8),options)
    else if (req.url === endpoint) response=await fetch(edgeURL,options)
    else response=Response.json([])
    res.writeHead(response.status,{'content-type':'application/json'})
    res.end(Buffer.from(await response.arrayBuffer()))
  } catch(e) { failures.push(e);res.writeHead(500);res.end('{}') }
})

async function start() {
  git('init','-qb','main')
  for (const slug of [regular,age]) {
    const file=article(slug)
    fs.mkdirSync(path.dirname(path.join(source,file)),{recursive:true})
    fs.copyFileSync(path.join(root,file),path.join(source,file))
  }
  commit('initial')
  gateway.listen(0,'127.0.0.1')
  await once(gateway,'listening')
  const local='http://127.0.0.1:'+gateway.address().port
  // No project credentials. Limit Deno network access to loopback, and use the
  // same Supabase client version as the site via a local npm installation.
  fs.symlinkSync(path.join(deps,'node_modules'),path.join(dir,'node_modules'),'dir')
  const handler=fs.readFileSync(path.join(root,'supabase/functions/publish-article/index.ts'),'utf8')
    .replace('jsr:@supabase/supabase-js@2','npm:@supabase/supabase-js@2.118.0')
    .replace('https://api.github.com',local)
    .replace('Deno.serve(', 'Deno.serve({hostname:"127.0.0.1",port:0,onListen:({port})=>console.log(port)},')
  fs.writeFileSync(path.join(dir,'handler.ts'),handler)
  edge=spawn(path.join(deps,'node_modules/.bin/deno'),['run','--no-config','--cached-only','--node-modules-dir=manual','--allow-env','--allow-net=127.0.0.1','handler.ts'],{
    cwd:dir,stdio:['ignore','pipe','inherit'],env:{DENO_DIR:path.join(dir,'cache'),SUPABASE_URL:local,
      SUPABASE_SERVICE_ROLE_KEY:'test-only',ARTICLE_REPO_TOKEN:'local-only',SUPABASE_ANON_KEY:'local'}
  })
  const port=await Promise.race([once(edge.stdout,'data').then(([d])=>Number(d)),once(edge,'exit').then(()=>{throw Error('Handler stopped')})])
  edgeURL='http://127.0.0.1:'+port
  const guest=await fetch(edgeURL,{method:'POST'})
  assert.equal(guest.status,401)
  browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--no-sandbox']})
  async function login(role) {
    const ctx=await browser.newContext({serviceWorkers:'block'})
    ctx.setDefaultTimeout(8000)
    ctx.on('page',page=>page.on('pageerror',e=>failures.push(e)))
    await ctx.route('**/*',async route=>{
      const req=route.request()
      const {origin:site,pathname,search}=new URL(req.url())
      if (site!==origin) return route.abort()
      if (pathname==='/assets/supabase-config.js') return route.fulfill({contentType:'application/javascript',body:"window.AK_SUPABASE={url:location.origin,publishableKey:'local'}"})
      if (/^\/(auth|rest|functions)\/v1\//.test(pathname)) {
        const response=await fetch(local+pathname+search,{method:req.method(),headers:{authorization:req.headers().authorization||''},body:req.postDataBuffer()})
        return route.fulfill({status:response.status,contentType:'application/json',body:await response.text()})
      }
      const file=path.join(output,pathname,pathname.endsWith('/')?'index.html':'')
      if (fs.existsSync(file) && fs.statSync(file).isFile()) return route.fulfill({path:file})
      return route.fulfill({status:404,body:''})
    })
    const page=await ctx.newPage()
    await page.goto(origin+'/login/?next=/admin/articles/')
    await page.fill('#loginForm [name=email]',role+'@example.org')
    await page.fill('#loginForm [name=password]',process.env.TEST_PASSWORD)
    await page.click('#loginForm [type=submit]')
    await page.waitForURL(origin+'/admin/articles/')
    return page
  }
  const learner=await login('learner')
  await learner.getByText('You are not allowed',{exact:false}).first().waitFor()
  assert(await learner.isHidden('#alBody'))
  const call=(page,input)=>page.evaluate(async input=>{
    const session=await window.akAuth.session()
    const response=await fetch('/functions/v1/publish-article',{method:'POST',headers:{authorization:'Bearer '+session.access_token,'content-type':'application/json'},body:JSON.stringify(input)})
    return response.status
  },input)
  assert.equal(await call(learner,{action:'read',slug:regular}),403)
  assert.equal(await call(learner,{action:'publish',slug:regular}),403)
  const page=await login('owner')
  await page.waitForSelector('#alBody')
  console.log('Real sign-in, owner list, RLS, guest and learner denial passed')
  const edit=async (page,slug)=>{
    await page.bringToFront()
    await page.fill('#alFind',slug.split('/').pop().replaceAll('-',' '))
    await page.locator('#alList a[href*="?edit='+slug.split('/').pop()+'"]').click()
    await page.waitForSelector('.ProseMirror')
  }
  const change=async (page,text)=>{
    await page.bringToFront()
    // Let the editor finish restoring focus and selection after a dialog or save.
    await page.waitForSelector('#arBody:not([inert])')
    await page.locator('.ProseMirror').focus()
    await page.waitForTimeout(450)
    await page.keyboard.press('Control+Home')
    await page.waitForFunction(() => {
      const sel = window.getSelection()
      return sel.isCollapsed && sel.anchorOffset === 0 &&
        document.querySelector('.ProseMirror > p').contains(sel.anchorNode)
    })
    await page.keyboard.insertText(text)
    await page.waitForFunction(t => document.querySelector('.ProseMirror > p').textContent.startsWith(t), text.trim())
    await page.click('#arReview')
    await page.waitForSelector('#arPreviewCard')
    assert((await page.innerText('#arPvBody')).includes(text.trim()))
  }
  const save=async (page,status=200)=>{
    try {
      await page.bringToFront()
      await page.waitForSelector('#arButton:enabled')
      await page.locator('#arButton').scrollIntoViewIfNeeded()
      // Allow the preview scroll to settle before clicking the update button.
      await page.waitForTimeout(650)
      const [result]=await Promise.all([
        page.waitForResponse(r=>r.url().endsWith(endpoint) && r.request().postDataJSON().action==='update'),
        page.locator('#arButton').click()
      ])
      assert.equal(result.status(),status)
    } catch(e) {
      console.error(await page.locator('#arChecks,#arSummary,#arError,#arDoneTitle,#arConflictReason').allTextContents(),failures)
      throw e
    }
    await page.waitForSelector(status===200?'#arDone':'#arConflict')
  }
  await edit(page,regular)
  const other=await page.context().newPage()
  await other.goto(page.url())
  await other.waitForSelector('.ProseMirror')
  const original=read(regular)
  const update={action:'update',replace:true,slug:regular,content:original}
  assert.equal(await call(page,update),409)
  assert.equal(await call(page,{...update,action:'publish'}),409)
  assert.equal(await call(page,{...update,version:'0'.repeat(40)}),409)
  assert.equal(await call(page,{...update,replace:false}),400)
  assert.equal(await call(page,{...update,action:'publish',replace:false}),409)
  assert.equal(read(regular),original)
  await change(other,'My unsaved edit. ')
  await page.bringToFront()
  await page.click('#arManage')
  await page.locator('#arGrid button').first().click()
  await page.fill('#arCaption','Edited caption')
  await page.click('#arApplyPhoto')
  await page.click('#arManage')
  await page.locator('#arGrid button').last().click()
  await page.setInputFiles('#arPhoto',path.join(root,'assets/logo.png'))
  await page.fill('#arAlt','Test image')
  await page.fill('#arCaption','Local upload test')
  await page.waitForSelector('#arAttribution:visible')
  await page.check('#arConfirmCredit')
  await page.click('#arApplyPhoto')
  await page.waitForSelector('#arImageDialog',{state:'hidden'})
  await page.focus('.ProseMirror')
  await page.keyboard.press('Control+End')
  await page.click('[aria-label="Study blocks"]')
  await page.locator('#blockChoices').getByText('Exam point').click()
  await page.fill('#blockFields textarea','Test block for local verification')
  await page.click('#blockSave')
  await page.waitForSelector('.ProseMirror .ak-study--exam')
  await change(page,'First revision. ')
  await save(page)
  assert(read(regular).includes('First revision.'))
  await change(page,'Second revision. ')
  await save(page)
  const latest=read(regular)
  assert(latest.includes('Second revision. First revision.'))
  await save(other,409)
  assert.equal(read(regular),latest)
  const download=other.waitForEvent('download')
  await other.click('#arDownload')
  assert(fs.readFileSync(await (await download).path(),'utf8').includes('My unsaved edit.'))
  const next=other.context().waitForEvent('page')
  await other.click('#arLatest')
  const reopened=await next
  await reopened.waitForSelector('.ProseMirror')
  assert((await reopened.innerText('.ProseMirror')).includes('Second revision.'))
  await reopened.click('#arManage')
  await reopened.locator('#arGrid button').first().click()
  assert.equal(await reopened.inputValue('#arCaption'),'Edited caption')
  assert.equal(await reopened.inputValue('#arSourceLabel'),'Portrait reference')
  await reopened.click('#arImageCancel')
  assert.equal(await call(learner,{action:'article-history',slug:regular}),403)
  assert.equal(await call(reopened,{action:'read-revision',slug:regular,revision:'0'.repeat(40)}),404)
  await reopened.click('#openDrafts')
  await reopened.waitForSelector('#revisionList .draft-row:nth-child(3)')
  reopened.once('dialog',d=>d.accept())
  await reopened.locator('#revisionList button').last().click()
  await reopened.waitForSelector('#draftDialog',{state:'hidden'})
  assert(!(await reopened.innerText('.ProseMirror')).includes('Second revision.'))
  assert.equal(read(regular),latest)
  assert(!await reopened.isChecked('#arReplace'))
  console.log('Authorized history, unknown revision rejection and unpublished restore passed')
  await other.click('#arReview')
  assert(await other.isHidden('#arGo'))
  assert(await other.isVisible('#arConflict'))
  console.log('Two revisions, stale tab, safe download and reopen passed')
  await page.goto(origin+'/admin/articles/')
  await edit(page,age)
  await change(page,'Age revision. ')
  await save(page)
  assert(read(age).includes('Age revision.'))
  assert(read(age).includes('<figure'))
  await page.click('#arCheckBtn')
  await page.locator('#arCheckNote').filter({hasText:'not in the current build'}).waitFor()
  rebuild()
  await page.click('#arCheckBtn')
  await page.locator('#arCheckNote a').waitFor()
  console.log('Old release rejected, both rendered articles and the new build confirmed')
  await page.reload()
  await page.waitForSelector('.ProseMirror')
  assert((await page.innerText('.ProseMirror')).includes('Age revision.'))
  await change(page,'Race edit. ')
  race=true
  await save(page,409)
  assert(!read(age).includes('Race edit.'))
  assert(read(age).includes('Concurrent change.'))
  await page.screenshot({path:path.join(os.tmpdir(),'editor-conflict.png')})
  // Republish the restored draft only after confirming replacement.
  await reopened.bringToFront()
  await reopened.click('#arReview')
  await reopened.waitForSelector('#arReplace')
  assert(!await reopened.isChecked('#arReplace'))
  await reopened.click('#arButton')
  assert.match(await reopened.innerText('#arError'),/Tick the replace box/)
  assert(read(regular)===latest)
  await reopened.check('#arReplace')
  await save(reopened)
  assert(read(regular).trim()===original.trim(), 'Restored Markdown differs from the original')
  await reopened.reload()
  await reopened.waitForSelector('.ProseMirror')
  assert(!(await reopened.innerText('.ProseMirror')).includes('First revision.'))
  assert.equal(await reopened.locator('.ProseMirror .ak-study').count(),0)
  assert.equal(git('rev-list','--count','HEAD'),'7')
  console.log('Confirmed history restore, update and reload passed')
  assert.deepEqual(failures,[])
  console.log('Age update, reload and concurrent conditional PUT passed')
}
start().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{
  await browser?.close()
  edge?.kill()
  gateway.close()
  fs.rmSync(dir,{recursive:true,force:true})
})
