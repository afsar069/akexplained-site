from playwright.sync_api import sync_playwright
from pathlib import Path
import os
base='https://akexplained.com'
events=[]
result={'accounts':{'since':'2026-12-01','profiles':41,'active':56,'runs':180,'returning':{'7':{'learners':20,'returned':9},'30':{'learners':18,'returned':10}}},'google':'test','limits':{'daysSeen':28,'firstDay':'2026-12-01','latest':'2026-12-28','capped':0},'stats':dict(visitors=720,india=610,net=268,netIndia=244,views=3025,signups=30,starts=310,finishes=231,empty=18,missing=5,errors=6,saves=1),'top':[dict(kind=k,page=v,n=20,done=14) for k,v in [('view','/notes/structuralism/'),('start','/quizzes/mcq/age-of-chaucer/set-1/'),('search','/exams/net/english-pyqs/'),('missing','exams')]]}
def route(r):
 u=r.request.url.split('?')[0]
 if u.startswith('https://www.googleapis.com/'):
  if r.request.method=="OPTIONS":return r.fulfill(status=204,headers={"access-control-allow-origin":base,"access-control-allow-headers":"authorization,content-type","access-control-allow-methods":"POST"})
  assert r.request.post_data_json['dimensionFilterGroups'][0]['filters'][0]['expression']=='ind'
  return r.fulfill(json={'rows':[{'clicks':15,'impressions':45,'keys':['Demo search']}]},headers={'access-control-allow-origin':base,'access-control-allow-headers':'authorization,content-type'})
 if not u.startswith(base+'/'):return r.abort()
 x=u[len(base):]
 if x=='/assets/auth.js':
  return r.fulfill(content_type='text/javascript',body="""const mock={user:{id:'demo'},access_token:'dummy'};
  window.akAuth={pictureUrl:()=>"/assets/logo.png",avatarUrl:()=>"/assets/logo.png",configured:true,session:async()=>location.pathname.startsWith("/admin/")?mock:null,client:{auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange(fn){(window.listeners??=[]).push(fn)}},from:()=>({select:()=>({order(){return this},limit(){return this},lte(){return this},gt(){return this},then(fn){return Promise.resolve({data:[]}).then(fn)},eq(){return this},maybeSingle:async()=>({data:{user_id:'demo'}})})})}}""")
 if x=='/api/reach':
  if r.request.method=='POST':
   events.append(r.request.post_data_json);return r.fulfill(json=True)
  return r.fulfill(json=result)
 f=Path('_site'+x)
 if f.is_dir():f=f/'index.html'
 if f.is_file():return r.fulfill(path=f)
 return r.abort()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 for w in (1366,390):
  p=b.new_page(viewport={'width':w,'height':880},service_workers='block')
  p.route('**/*',route);p.set_default_timeout(6000)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(base+'/admin/analytics/')
  p.wait_for_selector('#metrics .metric')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.evaluate("""()=>{const s=document.createElement('strong');s.textContent='PREVIEW · SAMPLE DATA';s.style='color:#7e3a13;background:#fff1cf;padding:6px 12px;display:inline-block';document.querySelector('.reach').prepend(s)}""")
  if folder:=os.getenv('PREVIEW_DIR'):p.locator('.reach').screenshot(path=Path(folder)/f'dashboard-{w}.png')
  for d in ['1','7','90','28']:
   p.select_option('#period',d);p.wait_for_selector('#metrics .metric')
  result['limits']={'firstDay':None,'latest':None,'daysSeen':0,'capped':1}
  p.click('#reloadReport');p.get_by_text('No optional activity recorded',exact=False).wait_for()
  assert 'Unique browsers' not in p.inner_text('#metrics')
  assert 'Daily collection limit reached on 1 day.' in p.inner_text('#metrics')
  assert 'Registered students' in p.inner_text('#metrics')
  result['limits']={'firstDay':'2026-12-28','latest':'2026-12-28','daysSeen':1,'capped':0}
  p.click('#reloadReport');p.get_by_text('Activity recorded on 2026-12-28 (UTC)',exact=False).wait_for()
  assert 'Daily collection limit' not in p.inner_text('#metrics')
  result['limits']={'daysSeen':28,'firstDay':'2026-12-01','latest':'2026-12-28','capped':0}
  p.click('#reloadReport');p.get_by_text('Unique browsers',exact=True).wait_for()
  p.evaluate("""window.google={accounts:{oauth2:{initTokenClient:({callback})=>({requestAccessToken:()=>callback({access_token:'mock'})})}}}""")
  p.click('#gsc');p.wait_for_selector('#keywords .line')
  p.evaluate("window.listeners.forEach(fn=>fn('SIGNED_OUT',null))")
  assert p.is_hidden('#adminBody') and not p.text_content('#metrics')
  assert not errors,errors
  p.close()
  print(w,'admin, ranges, Google sample, logout PASS',flush=True)
 p=b.new_page(service_workers='block');p.route('**/*',route);p.set_default_timeout(7000)
 p.goto(base+'/');p.wait_for_timeout(300);assert not events
 p.get_by_text('No thanks',exact=True).click();p.reload();assert not events
 p.goto(base+'/privacy/');p.get_by_text('Allow analytics',exact=True).click()
 p.goto(base+'/');p.fill('#siteSearch','Shakespeare');p.press('#siteSearch','Enter');p.wait_for_url('**/notes/ages/elizabethan/')
 p.goto(base+'/quizzes/mcq/american-colonial/set-1/?n=10');p.click('#cbtBegin');p.locator('.cbt-opt').first.click();p.click('#cbtNext');p.click('#cbtSubmit');p.click('.cbt-modal-yes');p.wait_for_selector('#score')
 p.wait_for_timeout(300);print([x['kind'] for x in events])
 assert [e['run'] for e in events if e['kind']=='start']==[e['run'] for e in events if e['kind']=='finish'] and any(e['kind']=='finish' for e in events)
 assert any(e['kind']=='search' for e in events) and 'Shakespeare' not in str(events)
 p.goto(base+'/404.html',referer=base+'/notes/?private=value');p.wait_for_timeout(250)
 assert any(e['kind']=='missing' and e['page']=='internal-other' for e in events) and 'private' not in str(events)
 p.goto(base+'/privacy/');p.get_by_text('Turn off analytics',exact=True).click();n=len(events);p.goto(base+'/');p.wait_for_timeout(200);assert len(events)==n
 print('Opt in, opt out, search, completed MCQ PASS')
 b.close()
