"""Simulated saved attempts. Run against localhost:3047, production build."""
from playwright.sync_api import sync_playwright
base='http://127.0.0.1:3047'
hub=base+'/exams/net/english-pyqs/'
fixture="""
const sampleId='ugc-net-english-2016-jul-paper-ii';
window.akAdaptiveRelease=()=>({enabled:true,remember(){},createClient:async()=>({
 snapshot:()=>({}),history:async()=>({items:[]}),
 startRevision:async(parent,token,criteria)=>{
   if(parent!=='original'||criteria!=='both')throw Error('Invalid parent or criteria');
   return {id:'child',question_count:12,deadline:new Date(Date.now()+600000).toISOString()}
 },
 resume:async id=>{
  const questions=Array.from({length:12},(_,i)=>({id:'q'+i,question:'Example '+i,options:['A','B','C','D']}));
  const a={id,mode:'revision',user_id:'sample',set_id:'attempt-revision',question_count:12,answers:'0'.repeat(12),started_at:new Date().toISOString(),deadline:new Date(Date.now()+600000).toISOString()};
  return {attempt:a,questions,status:'in_progress',slots:questions.map(()=>({answer:0})),correct_milli:1000,wrong_milli:0,remaining_seconds:600};
 }
})})
"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 p=b.new_page(viewport={'width':360,'height':780},service_workers='block')
 p.set_default_timeout(6000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script("sessionStorage.setItem('ak:android-package','com.akexplained.app')")
 p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base+'/') else r.abort())
 p.route('**/assets/adaptive-release.js*',lambda r:r.fulfill(content_type='text/javascript',body=fixture))
 p.route('**/assets/auth.js*',lambda r:r.fulfill(content_type='text/javascript',body="window.akAuth={configured:false,session:async()=>({user:{id:'sample'}})}"))
 p.goto(hub)
 card=p.locator('[data-practice-id=ugc-net-english-2016-jul-paper-ii]')
 p.evaluate("""()=>{
 window.a={id:'original',mode:'exam',user_id:'sample',set_id:sampleId,question_count:50,started_at:new Date().toISOString(),deadline:new Date(Date.now()+900000).toISOString(),answers:'1'.repeat(15)+'0'.repeat(35)};
 akProgress.remember(a);dispatchEvent(new Event('storage'));
 }""")
 assert card.text_content()=='Resume 15/50'
 p.evaluate("""()=>{Object.assign(a,{completed_at:new Date().toISOString(),answered:48,correct:38});akProgress.remember(a);dispatchEvent(new Event('storage'))}""")
 assert card.text_content()=='Practise mistakes (10) + 2 unanswered'
 card.evaluate('e=>e.click()')
 p.wait_for_url('**/dashboard/revision/attempt/?attempt=child')
 p.wait_for_selector('#cbtQ')
 p.get_by_text('Save question',exact=True).click()
 assert 'Example' not in p.evaluate("localStorage['ak:device-notebook:1']")
 p.evaluate("""()=>{
 const a={mode:'revision',user_id:'sample',set_id:'attempt-revision',id:'child',question_count:12,answered:12,correct:7,completed_at:new Date().toISOString()};
 akProgress.remember(a);
 }""")
 p.goto(hub)
 assert card.text_content()=='Practise mistakes (5)'
 p.evaluate("""()=>{
 const a={mode:'revision',user_id:'sample',set_id:'attempt-revision',id:'next',question_count:5,answered:5,correct:5,completed_at:new Date().toISOString()};
 akProgress.link('sample',{mode:'revision',id:'child'},'wrong',a);akProgress.remember(a);dispatchEvent(new Event('storage'))
 }""")
 assert card.text_content()=='Mastered ✓'
 assert not errors,errors
 print('PASS account resume, combined revision, protected bookmark, 12 → 5 → 0')
 b.close()
