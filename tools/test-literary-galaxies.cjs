// With _site served locally, run node tools/test-literary-galaxies.cjs [base URL].
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const origin = new URL(process.argv[2] || 'http://localhost:4173').origin;
const { CHROMIUM_PATH: executablePath } = process.env;

(async () => {
  const browser = await chromium.launch({ executablePath });
  try {
    const errors = [];
    async function page(options = {}) {
      const p = await browser.newPage(options);
      p.setDefaultTimeout(15000);
      p.on('pageerror', error => { console.error(error.message); errors.push(error.message); });
      await p.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.origin === origin) {
          if (route.request().resourceType() === 'image' && !url.pathname.includes('/assets/galaxy/')) return route.abort();
          return route.continue();
        }
        if (url.hostname.endsWith('.supabase.co')) return route.fulfill({json:[]});
        return route.abort();
      });
      return p;
    }
    for (const [width, touch] of [[390,true],[1023,false],[1180,true]]) {
      const p = await page({hasTouch:touch,viewport:{width,height:820}});
      const requests = [];
      p.on('request', req => { if(req.url().includes('/assets/galaxy/')) requests.push(req.url()); });
      await p.goto(origin+'/#literary-galaxies');
      assert.equal(await p.isVisible('#literary-galaxies'),false);
      assert.deepEqual(requests,[]);
      await p.close();
    }
    const p = await page({viewport:{width:1280,height:800}, reducedMotion:'reduce'});
    await p.goto(origin);
    assert.equal(await p.locator('#galaxy-viewer').count(),0);
    await p.click('#literary-galaxies button');
    await p.waitForSelector('#galaxy-viewer[open]');
    const checks = await p.evaluate(async () => {
      const {ages,writers} = await import('/assets/galaxy/library.js');
      const notes = new Set();
      const get = q => document.querySelector('#galaxy-viewer '+q);
      const all = q => Array.from(document.querySelectorAll('#galaxy-viewer '+q));
      function check(condition,reason) { if (!condition) throw Error(reason); }
      function verify(item,author) {
        const title = item.title || author.name;
        check(get('h3').textContent===title,title);
        check(get('.lg-life input').value===String(item.year || author.born),'year '+title);
        check(get('.lg-active .lg-star').getAttribute('aria-label')===author.name,title);
        check(all('.lg-system:not([hidden]):not([inert])').length===1,'inactive systems');
        check(all('.lg-others button').length>0,'contemporaries '+title);
        notes.add(get('aside a').href);
      }
      check(all('.lg-system').length===writers.length,'shared galaxy');
      const paint = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      for (const [index,age] of ages.entries()) {
        all('.lg-track button')[index].click();
        await paint();
        check(get('h2').textContent===age.name,'period');
        check(age.writers.some(w=>w.id===age.lead),'lead');
        for (const [i,writer] of age.writers.entries()) {
          const group = all('.lg-system[data-period="'+index+'"]')[i];
          group.querySelector('.lg-star').click();
          await paint();
          verify(writer,writer);
          let lastYear = writer.born;
          for (const [j,item] of writer.works.entries()) {
            check(item.year>=lastYear && item.year<=writer.died,'orbit order '+writer.id);
            lastYear = item.year;
            const button = group.querySelectorAll('.lg-planet')[j];
            const rect = button.getBoundingClientRect();
            check(button.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)), 'hit target '+item.title);
            button.click();
            verify(item,writer);
          }
          get('.lg-close').click();
        }
      }
      for (const url of notes) {
        const response = await fetch(url);
        const html = await response.text();
        check(response.ok && html.includes('id="writers-and-works"'), url);
      }
      return {writers:writers.length,works:writers.flatMap(w=>w.works).length,notes:notes.size};
    });
    console.log('Verified',checks);
    const search = p.getByRole('searchbox',{ name: 'Search writers or works' });
    await search.fill('hamlet');
    await p.click('#lg-results button');
    assert.equal(await p.textContent('#galaxy-viewer h3'),'Hamlet');
    assert.match(await p.textContent('.lg-life output'),/1600.*36/);
    await p.press('.lg-life input','ArrowRight');
    assert.match(await p.textContent('.lg-life output'),/1601.*37/);
    await p.click('.lg-others button:has-text("J. Milton")');
    assert.equal(await p.textContent('#galaxy-viewer h3'),'John Milton');
    await p.click('.lg-others button:has-text("J. Dryden")');
    assert.equal(await p.textContent('#galaxy-viewer h2'),'Neoclassical');
    await p.keyboard.press('Escape');
    await p.keyboard.press('ArrowRight');
    assert.equal(await p.textContent('#galaxy-viewer h2'),'Romantic');
    await p.keyboard.press('Escape');
    assert.equal(await p.isVisible('#galaxy-viewer'),false);
    await p.close();
    const animated = await page();
    await animated.goto(origin+'/#literary-galaxies');
    const planet = animated.locator('.lg-slot-0 .lg-planet').first();
    await planet.waitFor();
    const pos = await planet.boundingBox();
    await animated.waitForTimeout(320);
    assert.notDeepEqual(await planet.boundingBox(),pos);
    await animated.click('.lg-motion');
    await animated.waitForTimeout(180);
    const still = await planet.boundingBox();
    await animated.waitForTimeout(180);
    assert.deepEqual(await planet.boundingBox(),still);
    // A wheel notch moves the camera partway. The same physical nodes
    // grow, pass out of view, and can be approached again in reverse.
    const chaucer = await animated.locator('[aria-label="Geoffrey Chaucer"]').elementHandle();
    const shakespeare = await animated.locator('[aria-label="William Shakespeare"]').elementHandle();
    const start = await chaucer.boundingBox();
    const far = await shakespeare.boundingBox();
    await animated.mouse.wheel(0,120);
    await animated.waitForFunction(([star,width])=>star.offsetWidth>width*1.08,[chaucer,start.width]);
    assert.equal(await animated.textContent('.lg-title h2'),'Middle English');
    await animated.mouse.wheel(0,520);
    await animated.waitForFunction(([a,b,w])=>a.closest('.lg-system').hidden && b.offsetWidth>w*3,[chaucer,shakespeare,far.width]);
    assert.equal(await animated.textContent('.lg-title h2'),'Renaissance');
    await animated.mouse.wheel(0,-640);
    await animated.waitForFunction(([star,width])=>star.getBoundingClientRect().width>=width,[chaucer,start.width]);
    await animated.click('.lg-map');
    await animated.waitForSelector('.lg-title h2:has-text("All periods")');
    await animated.waitForFunction(()=>document.querySelectorAll('.lg-distant:not([hidden])').length===20);
    await animated.waitForTimeout(1500);
    const before = await shakespeare.boundingBox();
    await animated.mouse.move(170,120);
    await animated.mouse.down();
    await animated.mouse.move(310,150,{steps:4});
    await animated.mouse.up();
    await animated.waitForTimeout(150);
    assert.notDeepEqual(await shakespeare.boundingBox(),before);
    await shakespeare.click();
    assert.equal(await animated.textContent('#galaxy-viewer h3'),'William Shakespeare');
    await animated.waitForSelector('.lg-active .lg-planet');
    await animated.keyboard.press('Escape');
    await animated.click('.lg-fly');
    await animated.waitForSelector('.lg-fly[aria-pressed=true]');
    await animated.click('.lg-fly');
    await animated.waitForSelector('.lg-fly[aria-pressed=false]');
    await animated.setViewportSize({width:900,height:700});
    await animated.waitForSelector('#galaxy-viewer',{state:'hidden'});
    assert.deepEqual(errors,[]);
    console.log('Desktop navigation, focus, timeline, search, motion, mobile and touch checks passed.');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode=1; });
