"""Serve the production Eleventy build on localhost:3047, then run this file.
Only the public example and simulated account responses are used.
"""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

base = 'http://127.0.0.1:3047'
url = base + '/quizzes/mcq/age-of-chaucer/set-1/'
paper = json.loads(Path('assets/questions/age-of-chaucer-set-1-easy.json').read_text())
key = 'akq:age-of-chaucer-set-1:v1'
errors = []


def setup(page):
    page.set_default_timeout(5000)
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base + '/') else r.abort())
    page.add_init_script("""window.sounds=[];
      window.Audio=class extends Audio{constructor(url){super(url);window.sounds.push(this)}}""")


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    p = browser.new_page(viewport={'width':1490, 'height':960})
    setup(p)
    click = lambda s: p.locator(s).first.click()
    text = lambda s: p.locator(s).first.inner_text()
    p.goto(url)
    click('#cbtBegin')
    click('.cbt-opt')
    click('#cbtSubmit')
    # Delay the sound to ensure the badge waits for playback.
    def slow_sound(route):
        import time
        time.sleep(.55)
        route.continue_()
    p.route('**/v3/low-score.wav', slow_sound)
    click('.cbt-modal-yes')
    p.wait_for_selector('.pieces')
    assert p.evaluate('sounds[0].currentTime > .40')
    p.unroute('**/v3/low-score.wav')
    assert text('#heading') == 'Very Poor! Try again'
    assert p.locator('.shard').count() == 12
    p.wait_for_function('sounds[0]?.currentTime > .55')
    assert p.evaluate("sounds[0].src.endsWith('/v3/low-score.wav') && sounds[0].duration>2.4")
    click('#audio')
    click('#replay')
    assert p.evaluate('sounds.length === 1 && sounds[0].paused')
    p.reload()
    p.wait_for_selector('#audio')
    assert p.locator('#audio').get_attribute('aria-pressed') == 'false'
    assert p.evaluate('sounds.length') == 0
    click('#audio')
    p.emulate_media(reduced_motion='reduce')
    original = json.loads(p.evaluate('key=>localStorage.getItem(key)', key))

    def sample(n, correct, wrong, penalty, grade, pct):
        questions = paper['questions'][:n]
        answers = {str(i): (q['correct_option_id'] + int(i >= correct)) % len(q['options'])
                   for i, q in enumerate(questions) if i < correct + wrong}
        state = dict(original, count=n, pick=answers, neg=penalty,
                     questionIds=[q['id'] for q in questions])
        p.evaluate('([key,state])=>localStorage.setItem(key,JSON.stringify(state))', [key, state])
        p.reload()
        p.wait_for_selector('#heading')
        assert text('#score') == pct, text('#score')
        assert p.locator('.hero').get_attribute('data-art') == grade
        assert p.locator('.cell').count() == n
        assert p.locator('.cell.wrong').count() == wrong
        assert not p.locator('.homebar').is_visible()
        assert not p.locator('#previewControls').count()
        assert p.evaluate('sounds.length') == 0
        click('#replay')
        p.wait_for_function('sounds[0]?.currentTime > 0')
        assert p.evaluate('sounds[0].src').endswith(
            {'broken':'low-score.wav','medal':'high-score.wav','trophy':'celebration.wav'}[grade])
        for width in (320,375,390,500,706,768,876,930,1024,1050,1100,1192,1200,1320,1440,1551):
            p.set_viewport_size({'width':width,'height':900})
            p.wait_for_timeout(150)  # let the shared site header finish resizing
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'), (grade,width)
            assert p.locator('.hero').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1'), (grade,width)
        p.set_viewport_size({'width':1490,'height':960})
        print('Passed', grade, pct, flush=True)

    sample(20,9,6,0,'broken','45%')
    sample(20,10,6,0,'medal','50%')
    sample(20,12,6,0,'medal','60%')
    sample(50,31,3,.25,'trophy','60.5%')
    sample(50,42,5,0,'trophy','84%')
    assert p.locator('#sideNav').is_visible()
    click('#chart')
    click('#donut [data-filter=wrong]')
    assert p.locator('.cell').count() == 5
    click('.cell')
    assert text('#dialogTitle') == 'Question 43'
    click('#nextQ')
    assert text('#dialogTitle') == 'Question 44'
    p.keyboard.press('Escape')
    click('#sort')
    click('.topicRow')
    click('.exit')
    click('#flash')
    click('#reveal')
    assert p.locator('.explain').is_visible()
    click('.exit')
    click('[data-start=skip]')
    for i in range(3):
        answer = paper['questions'][47+i]['correct_option_id']
        click(f'[data-opt="{answer}"]')
        click('#practiceNext')
    p.wait_for_function("document.querySelector('.ak-result-view').shadowRoot.querySelector('#score').textContent === '100%'")
    assert text('#score') == '100%' and p.locator('.cell').count() == 3
    # This round fixed three skips. The original five mistakes are still pending.
    assert p.locator('[data-start]').count() == 1
    assert text('[data-start=wrong]') == 'Practise wrong questions (5)'
    click('#saved')
    assert text('#score') == '84%'
    click('#saved')
    assert 'Attempt history' in text('#dialogTitle')
    click('.exit')
    with p.expect_download() as dl:
        click('#pdf')
    assert dl.value.path().read_bytes().startswith(b'%PDF')
    click('#missed')
    p.wait_for_url('**/review/?only=wrong')
    p.wait_for_selector('#cbtReview')
    click_review = p.locator('#cbtReview .cbt-review:visible').count()
    assert click_review == 5, click_review
    p.goto(url)
    click('#retry')
    p.wait_for_selector('#cbtBegin')
    print('Passed chart, filters, review, flashcards, revision, PDF, history and retake')

    # Build the question grid from the completed review, keeping server marks.
    p = browser.new_page(reduced_motion='reduce')
    setup(p)
    p.route('**/assets/adaptive-release.js*', lambda r: r.fulfill(content_type='text/javascript', body="""
    window.calls=0;
    window.akAdaptiveRelease=(key,clear)=>({enabled:true, remember(){},createClient:async()=>({
      snapshot:()=>({}),invalidate(){},revisionOptions:async()=>({both:0}),
      resume:async()=>({attempt:{id:'test',set_id:'age-of-chaucer-set-1',mode:'exam',
        question_count:2,answered:2,correct:1,score_milli:1750,answers:'12',
        started_at:'2026-01-02T10:00:00Z',completed_at:'2026-01-02T10:02:00Z',deadline:'2026-01-02T10:05:00Z'},
        status:'completed',correct_milli:2000,wrong_milli:250,remaining_seconds:180,
        questions:[{},{}],slots:[{answer:1},{answer:2}]}),
      review:async()=>{calls++;return [1,2].map(n=>({stable_id:'q'+n,correct_slot:1,
        body:{question:'Example '+n,options:['A','B'],explanation:'Example'}}))}
    })});
    """))
    p.goto(url+'?attempt=test')
    p.wait_for_selector('#cbtRevisionActions')
    assert text('#marks') == '1.75 / 4 marks' and text('#score') == '43.75%'
    assert p.evaluate('calls===1 && sounds.length===0')
    assert p.locator('#questionGrid [data-q]').count()==2
    assert p.locator('#retry').is_visible() and p.locator('#pdf').is_visible()
    click('#all')
    p.wait_for_selector('#dialogTitle')
    assert p.evaluate('calls===1')
    assert not errors, errors
    print('Passed account score, revision actions and full answer grid')
    browser.close()
