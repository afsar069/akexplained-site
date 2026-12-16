"""Run with the production build served on localhost port 3047. Simulated account only."""
from playwright.sync_api import sync_playwright
base='http://127.0.0.1:3047'
fixture="""
window.akAdaptiveRelease=()=>({enabled:true,remember(){},createClient:async()=>{
const id=new URLSearchParams(location.search).get('attempt');
const nums=id==='second'?[6,7,8,9,10]:[1,2,3,4,5,6,7,8,9,10];
const questions=nums.map(n=>({id:'q'+n,question:'Example '+n,options:['A','B','C','D']}));
let a={id,mode:'revision',set_id:'attempt-revision',question_count:nums.length,answers:'0'.repeat(nums.length),started_at:new Date(Date.now()-35000).toISOString(),deadline:new Date(Date.now()+90000).toISOString(),completed_at:null};
return {snapshot:()=>({}),invalidate(){},
resume:async()=>({attempt:a,questions,status:'in_progress',slots:nums.map(()=>({answer:0})),correct_milli:1000,wrong_milli:0,remaining_seconds:90}),
save:async(slots,opts)=>{
a.answers=slots.map(x=>x.answer).join('');
if(opts?.submit){a.completed_at=new Date().toISOString();a.answered=slots.filter(x=>x.answer).length;a.correct=slots.filter(x=>x.answer===1).length;a.score_milli=1000*a.correct}
return {...a}},
review:async()=>questions.map(q=>({stable_id:q.id,body:q,correct_slot:1})),
revisionOptions:async()=>({both:nums.length-a.correct,wrong:a.answered-a.correct,unanswered:0,max_questions:1000}),
startRevision:async(parent,token,criteria)=>{
if(parent!=='first'||criteria!=='wrong'||a.answers!=='1111122222')throw Error('Wrong selection');
return {id:'second'}},
}}})
"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 for android in [False,True]:
  p=b.new_page(service_workers='block',viewport={'width':390,'height':844},reduced_motion='reduce')
  p.set_default_timeout(10000)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base+'/') else r.abort())
  p.route('**/assets/adaptive-release.js*',lambda r:r.fulfill(content_type='text/javascript',body=fixture))
  if android:p.add_init_script("sessionStorage.setItem('ak:android-package','com.akexplained.app')")
  p.route('**/assets/auth.js*',lambda r:r.fulfill(content_type='text/javascript',body="window.akAuth={configured:false,session:async()=>({user:{id:'sample'}}),nameFrom:()=> 'Student',client:{from:()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:null})})}}"))
  p.goto(base+'/dashboard/revision/attempt/?attempt=first')
  for n in [10,5]:
   p.wait_for_selector('#cbtQ')
   p.evaluate('window.akAuth.configured=true')
   for i in range(n):
    p.locator('.cbt-cell[data-i="'+str(i)+'"]').click()
    assert p.locator('#cbtQ').inner_text()=='Example '+str(1+i+(5 if n==5 else 0))
    p.locator('#cbtOpts label.cbt-opt').nth(int(i>=5)).click()
   p.locator('#cbtSubmit').click()
   p.locator('.cbt-modal-yes').click()
   p.locator('.ak-result-view #questionGrid').wait_for()
   assert p.locator('.cell').count()==n and p.locator('.cell.wrong').count()==n-5
   assert p.locator('#retry,.resource,.bottom').count()==0
   if n==10:
    button=p.get_by_role('button',name='Practise Wrong Questions (5)',exact=True)
    button.wait_for()
    assert p.locator('.ak-result-view a[href="/dashboard/"]').is_visible()
    button.click()
    p.wait_for_url('**/?attempt=second')
   else:
    p.get_by_text('All questions correct. Practice complete.',exact=True).wait_for()
    assert not p.locator('.practiceBtns button').count()
  print('PASS Android' if android else 'PASS mobile',errors,flush=True)
  assert not errors
  p.close()
 b.close()
