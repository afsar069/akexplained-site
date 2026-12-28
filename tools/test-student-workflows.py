"""B1–B10 on the production Eleventy build. All requests are intercepted.
Use the release build flags documented in the Phase 12 runbook.
"""
import json
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

SITE = 'https://akexplained.com'
HUB = SITE + '/quizzes/mcq/american-colonial/'
TEST = HUB + 'set-1/?n=10'
DAILY = SITE + '/quizzes/daily/anglo-saxon/'
PAPER = SITE + '/exams/net/paper-1-pyqs/paper/?id=ugc-net-paper-1-2016-jul'
KEY = 'akq:american-colonial-set-1:v1'
QUESTIONS = json.loads(Path('assets/questions/american-colonial-set-1-easy.json').read_text())['questions']

# The client exposes only synthetic sessions and dummy questions for the ID route.
AUTH = """
const id = localStorage.getItem('fixture-user');
const session = id ? {user:{id}} : null;
window.akAuth = {configured:true,session:async()=>session,nameFrom:()=>'Example',client:{
  auth:{getSession:async()=>({data:{session}}),onAuthStateChange(){}},
  rpc:async(name)=>{recordWrite(name);return {data:true}},
  from:name=>({
    insert:async()=>{recordWrite(name);return{}},select(){return this},eq(){return this},
    then(resolve){return Promise.resolve({data:[]}).then(resolve)},
    limit:async()=>({data:location.search.includes('id=ugc-net-paper-1-2016-jul')?
      [{title:'Mock paper',access:'login',question_count:10}]:[]}),
    maybeSingle:async()=>({data:{access:'login',body:{
      setId:new URLSearchParams(location.search).get('id'),level:'medium',
      questions:Array.from({length:10},(_,i)=>({id:'q'+i,question:'Sample '+i,
        options:['A','B','C','D'],correct_option_id:0}))}}})
  })
}};
"""


def intercept(route):
    url = urlparse(route.request.url)
    if url.netloc != 'akexplained.com' or route.request.method != 'GET':
        return route.abort()
    if url.path == '/assets/auth.js':
        return route.fulfill(content_type='text/javascript', body=AUTH)
    if url.path in ['/assets/account-menu.js', '/assets/pass-gate.js', '/assets/announce-bar.js']:
        return route.fulfill(content_type='text/javascript', body='')
    file = Path('_site' + url.path)
    if file.is_dir():
        file = file / 'index.html'
    return route.fulfill(path=file) if file.is_file() else route.abort()


def check(browser, android):
    context = browser.new_context(viewport={'width': 375, 'height': 812},
                                  service_workers='block', reduced_motion='reduce')
    context.set_default_timeout(7000)
    context.route('**/*', intercept)
    if android:
        context.add_init_script("if(location.origin==='https://akexplained.com') sessionStorage.setItem('ak:android-package','com.akexplained.app')")
    calls, errors = [], []
    context.expose_function('recordWrite', lambda name: calls.append(name))
    context.on('page', lambda page: page.on('pageerror', lambda exc: errors.append(str(exc))))
    p = context.new_page()
    loc = p.locator

    def login(user):
        p.evaluate("""id=>id ? localStorage.setItem('fixture-user',id) :
                    localStorage.removeItem('fixture-user')""", user)

    def state():
        return p.evaluate("async key=>akProgress.read((await akProgress.scope)(key))", KEY)

    def submit():
        p.click('#cbtSubmit')
        p.click('.cbt-modal-yes')
        loc('#score').wait_for()

    def card():
        p.goto(HUB)
        return loc('[data-practice-id=american-colonial-set-1]')

    p.goto(TEST)
    login('studentA')
    p.reload()
    expect(loc('#cbtBegin')).to_have_text('Continue Without Saving')
    p.click('#cbtBegin')
    correct = QUESTIONS[0]['correct_option_id']
    loc('.cbt-opt').nth((correct+1) % 4).click()
    p.click('#cbtNext')
    login('studentB')
    expect(card()).to_have_text('Start Test')
    p.goto(TEST)
    loc('#cbtBegin').wait_for()
    assert state() is None
    login(None)
    p.goto(TEST)
    loc('#cbtBegin').wait_for()
    assert state() is None
    login('studentA')
    expect(card()).to_have_text('Resume 1/10')
    p.goto(TEST)
    loc('#cbtQ').wait_for()
    assert state()['at'] == 1 and len(state()['pick']) == 1
    other = context.new_page()
    other.goto(TEST)
    other.wait_for_selector('#cbtQ')
    submit()
    before = state()
    other.click('#cbtNext')
    other.wait_for_selector('#score')
    assert before['done'] and state() == before
    other.close()
    print('PASS B2 B3 session isolation and stale tab', flush=True)

    p.click('[data-start=wrong]')
    p.click(f'[data-opt="{correct}"]')
    p.click('#practiceNext')
    expect(loc('.practice')).to_contain_text('9 unanswered')
    expect(loc('.practice')).not_to_contain_text('Practice complete')
    expect(loc('[data-start=skip]')).to_contain_text('(9)')
    p.click('#saved')
    expect(loc('[data-start=both]')).to_contain_text('(9)')
    p.click('[data-start=both]')
    p.click('[data-opt="0"]')
    p.click('#practiceNext')
    expect(loc('#dialogTitle')).to_contain_text('2 of 9')
    checkpoint = state()['round']
    p.reload()
    expect(loc('#dialogTitle')).to_contain_text('2 of 9')
    assert state()['round'] == checkpoint
    p.click('.exit')
    p.click('[data-start=skip]')
    expect(loc('#dialogTitle')).to_contain_text('2 of 9')
    p.click('.exit')
    p.click('#retry')
    loc('#cbtBegin').wait_for()
    assert state()['round'] == checkpoint
    expect(card()).to_have_text('Resume 1/9')
    retake = loc('[data-set="american-colonial-set-1"] .study-retake')
    expect(retake).to_have_count(1)
    expect(retake).to_have_role('button')
    expect(retake).to_have_accessible_name('Retake Test')
    retake.click()
    p.click('#cbtBegin')
    loc('#cbtQ').wait_for()
    assert not state()['done'] and not state()['pick']
    print('PASS B5 B6 B8 retake, checkpoint and remaining questions', flush=True)

    p.get_by_role('button', name='Notebook', exact=False).first.click()
    loc('.study-book[open]').wait_for()
    p.evaluate("()=>{const now=Date.now;Date.now=()=>now()+3600000}")
    loc('#score').wait_for()
    expect(loc('.study-book[open]')).to_have_count(0)
    expect(p.get_by_text('Time is up.', exact=False)).to_be_visible()
    print('PASS B10 timer and modal', flush=True)

    p.goto(PAPER)
    p.click('#cbtBegin')
    loc('.cbt-opt').first.click()
    submit()
    p.click('#retry')
    loc('#cbtBegin').wait_for()
    assert 'id=ugc-net-paper-1-2016-jul' in p.url
    expect(loc('[data-cbt]')).to_have_attribute('data-set','ugc-net-paper-1-2016-jul')
    print('PASS B4 paper ID', flush=True)

    p.goto(DAILY)
    expect(loc('#iqStart')).to_have_text('Continue Without Saving')
    p.click('#iqStart')
    loc('.iq-opt').first.click()
    p.click('#iqNext')
    p.reload()
    loc('#iqResumeGo').wait_for()
    for selector in ['#iqStart', '#iqCount', '.iq-levels']:
        expect(loc(selector)).to_be_hidden()
    p.click('#iqResumeGo')
    expect(loc('#iqMeta')).to_contain_text('2 of 10')
    login('studentB')
    p.goto(DAILY)
    expect(loc('.ak-choice-save')).to_be_visible()
    expect(loc('#iqResumeGo')).to_be_hidden()
    login('studentA')
    p.goto(DAILY + ('?account-practice=1' if android else ''))
    p.click('#iqResumeDrop')
    expect(loc('.ak-choice-save')).to_be_visible()
    expect(loc('#iqStart')).to_have_text('Continue Without Saving')
    p.click('[data-n="20"]')
    p.click('#iqStart')
    expect(loc('#iqMeta')).to_contain_text('1 of 20')
    loc('.iq-opt').first.click()
    other = context.new_page()
    other.goto(DAILY)
    other.click('#iqResumeGo')
    other.wait_for_selector('#iqNext')
    p.click('#iqStop')
    loc('#iqResult').wait_for()
    other.click('#iqNext')
    other.wait_for_selector('.ak-choice-save')
    expect(other.locator('#iqResume')).to_be_hidden()
    other.close()
    assert not calls, calls
    assert not errors, errors
    print('PASS B1 B7 B9 no account writes, daily resume and restart', flush=True)
    context.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    for app in [False, True]:
        print('Android mode' if app else 'Mobile browser', flush=True)
        check(browser, app)
    browser.close()
