"""Exercise the production build on localhost:3047 without real accounts."""
from playwright.sync_api import sync_playwright
import json
from pathlib import Path
base='http://127.0.0.1:3047'
hub=base+'/quizzes/mcq/american-colonial/'
sid='american-colonial-set-1'
paper=json.loads(Path('assets/questions/'+sid+'-easy.json').read_text())
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 p=b.new_page(viewport={'width':390,'height':844},service_workers='block',reduced_motion='reduce')
 p.set_default_timeout(7000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base+'/') else r.abort())
 p.add_init_script("""window.tones=[];window.AudioContext=class extends AudioContext{
 createOscillator(){const o=super.createOscillator();const fn=o.start.bind(o);o.start=t=>{tones.push(o.frequency.value);fn(t)};return o}
 }""")
 loc=p.locator
 def click(s):loc(s).first.click()
 card='[data-practice-id="'+sid+'"]'
 def check(expected):
  p.goto(hub)
  actual=loc(card).inner_text()
  print(actual,errors,flush=True)
  assert actual==expected
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 check('Start Test')
 click(card)
 loc('#cbtPlanN').fill('10')
 loc('#cbtPlanN').press('Tab')
 click('#cbtBegin')
 click('button:has-text("Save question")')
 click('#cbtNext')
 click('button:has-text("Save question")')
 click('button:has-text("Notebook (2)")')
 click('.study-book article button')
 assert loc('.study-book article p').first.inner_text()
 click('.study-book .study-tools input')
 assert loc('.study-book article input:checked').count()==2
 p.once('dialog',lambda d:d.dismiss())
 click('button:has-text("Delete selected")')
 assert loc('.study-book article').count()==2
 p.once('dialog',lambda d:d.accept())
 click('button:has-text("Delete selected")')
 assert p.evaluate("localStorage.getItem('ak:device-notebook:1')===null")
 click('.study-book button:has-text("Close")')
 size=lambda:loc('#cbtQ').evaluate('e=>parseFloat(getComputedStyle(e).fontSize)')
 initial=size()
 click('[aria-label="Larger text"]')
 p.wait_for_function("n=>parseFloat(getComputedStyle(document.querySelector('#cbtQ')).fontSize)>n",arg=initial)
 assert size()>initial
 click('[aria-label="Smaller text"]')
 p.wait_for_function("n=>parseFloat(getComputedStyle(document.querySelector('#cbtQ')).fontSize)===n",arg=initial)
 assert size()==initial
 click('button:has-text("Dark mode")')
 assert loc('body.study-dark').count()
 click('.cbt-opt')
 assert p.evaluate('tones.length')==1
 click('button:has-text("Sound on")')
 click('#cbtPrev')
 click('.cbt-opt')
 assert p.evaluate('tones.length')==1
 check('Resume 2/10')
 click(card)
 loc('#cbtQ').wait_for()
 assert loc('body.study-dark').count()
 click('button:has-text("Sound off")')
 for i,q in enumerate(paper['questions'][:10]):
  click(f'.cbt-cell[data-i="{i}"]')
  loc('.cbt-opt').nth((q['correct_option_id']+int(i<2))%4).click()
 check('Resume 10/10')
 click(card)
 click('#cbtClear')
 click('#cbtSubmit')
 click('.cbt-modal-yes')
 loc('.ak-result-view').wait_for()
 check('Practise both')
 assert loc('.study-status span').all_text_contents()==['2 mistakes','1 unanswered']
 assert loc('.study-retake').count()==1
 click(card)
 for i in [0,1,9]:
  q=paper['questions'][i]
  click('[data-opt="'+str(q['correct_option_id'])+'"]')
  if i==0:
   check('Resume 1/3')
   click(card)
  click('#practiceNext')
 check('View result')
 assert p.locator('.study-mastered').text_content()=='Mastered ✓'
 click('.study-retake')
 loc('#cbtBegin').wait_for()
 click('#cbtBegin')
 loc('#cbtQ').wait_for()
 p.evaluate("""()=>{const key='akq:american-colonial-set-1:v1',st=JSON.parse(localStorage[key]);st.startedAt=Date.now()-600000;st.endsAt=Date.now()+299000;localStorage[key]=JSON.stringify(st)}""")
 p.reload()
 loc('.study-warning').wait_for()
 assert p.evaluate('tones.length')==1
 p.goto(base+'/quizzes/daily/anglo-saxon/')
 click('#iqStart')
 click('.iq-opt')
 assert p.evaluate('tones.length')==1
 click('button:has-text("Sound on")')
 click('#iqNext')
 click('.iq-opt')
 assert p.evaluate('tones.length')==1
 assert not errors,errors
 print('PASS controls, notebook deletion, tones, timer and local progress')
 b.close()
