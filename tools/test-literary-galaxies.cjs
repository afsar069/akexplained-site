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
      const {galaxies,writers,lifeEnd} = await import('/assets/galaxy/library.js');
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
        const notesLink=get('aside a');
        if (notesLink) notes.add(notesLink.href);
        else check(get('.lg-unlinked'),'missing notes message');
        check(get('.lg-life output').textContent.includes('After death')===(item.year>lifeEnd(author)),'lifespan '+title);
      }
      const paint = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      check(!get('.lg-system'),'chooser loaded systems');
      check(all('.lg-choices button').length===3,'galaxy selection');
      check(new Set(writers.map(w=>w.id)).size===writers.length,'unique portraits');
      for (const galaxy of galaxies) {
        const {ages}=galaxy;
        get('[data-galaxy="'+galaxy.id+'"]').click();
        await paint();
        const list=ages.flatMap(a=>a.writers);
        check(all('.lg-system').length===list.length,'only the current galaxy');
        check(get('.lg-title .lg-kicker').textContent.includes(galaxy.name),'galaxy name');
        check(get('.lg-gap span').textContent===list.at(-1).name, 'present first');
        check(get('.lg-gap em').textContent.includes((new Date().getFullYear()-list.at(-1).born)+' years before the present'), 'first year gap');
        for (let i=list.length-1;i>=0;i--) {
          const author=list[i], prior=list[i+1], next=list[i-1];
          check(get('.lg-gap span').textContent===author.name,'travelling to '+author.name);
          if (prior) {
            const delta=prior.born-author.born;
            const gap=get('.lg-gap em').textContent;
            check(gap.includes(delta ? delta+' year'+(delta===1?'':'s')+' before '+prior.name : 'Same birth year as '+prior.name), gap);
          }
          const portraits=all('.lg-near:not([hidden]) .lg-star');
          const paired=next && author.born-next.born<=3;
          check(portraits.length===(paired?2:1), 'foreground '+author.name);
          const star=portraits.at(-1);
          check(star.getAttribute('aria-label')===author.name,author.name);
          if (paired) {
            const other=portraits[0];
            check(other.offsetWidth<star.offsetWidth && other.offsetWidth>star.offsetWidth*.65,'companion scale');
            const side=el=>el.getBoundingClientRect().x+el.offsetWidth/2-innerWidth/2;
            check(side(other)*side(star)<0,'opposite sides');
          }
          if (next) {
            get('.lg-prev').click();
            await paint();
          }
        }
        let earliest=0;
        await Promise.all(list.map(w=>{
          const img=new Image();
          img.src='/assets/galaxy/'+w.id+'.webp';
          return img.decode();
        }));
        for (const [index,age] of ages.entries()) {
          all('.lg-track button')[index].click();
          await paint();
          check(get('.lg-title h2').textContent===age.name,'period');
          check(age.writers.some(w=>w.id===age.lead),'lead');
          for (const [i,writer] of age.writers.entries()) {
            check(writer.born>=earliest,'birth order '+writer.name);
            earliest=writer.born;
            const group = all('.lg-system[data-period="'+index+'"]')[i];
            if (i) { get('.lg-next').click(); await paint(); }
            check(!group.hidden && group.classList.contains('lg-near'),'writer step '+writer.name);
            group.querySelector('.lg-star').click();
            await paint();
            verify(writer,writer);
            let lastYear = writer.born;
            for (const [j,item] of writer.works.entries()) {
              check(item.year>=lastYear && (item.year<=lifeEnd(writer) || item.event.includes('posthumously')),'orbit order '+writer.id);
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
        get('.lg-map').click();
        await paint();
        check(all('.lg-distant:not([hidden])').length===list.length,'map '+galaxy.id);
        get('.lg-home').click();
        check(!get('.lg-universe').hidden && !get('.lg-system'),'back to chooser');
      }
      for (const url of notes) {
        const response = await fetch(url);
        const html = await response.text();
        check(response.ok && html.includes('id="writers-and-works"'), url);
      }
      return {galaxies:galaxies.length,periods:galaxies.flatMap(g=>g.ages).length,writers:writers.length,works:writers.flatMap(w=>w.works).length,notes:notes.size};
    });
    console.log('Verified',checks);
    const search = p.getByRole('searchbox',{ name: 'Search writers or works' });
    await search.fill('Ocean Vuong');
    await search.press('Enter');
    assert.equal(await p.textContent('#galaxy-viewer h3'),'Ocean Vuong');
    assert.equal(await p.isVisible('#galaxy-viewer .lg-unlinked'),true);
    await search.fill('gitanjali');
    await p.click('#lg-results button');
    assert.match(await p.textContent('#galaxy-viewer .lg-title .lg-kicker'), /Indian/);
    assert.match(await p.textContent('.lg-life output'),/1912.*51/);
    await search.fill('hamlet');
    await p.click('#lg-results button');
    assert.equal(await p.textContent('#galaxy-viewer h3'),'Hamlet');
    assert.match(await p.textContent('.lg-life output'),/1600.*36/);
    await p.press('.lg-life input','ArrowRight');
    assert.match(await p.textContent('.lg-life output'),/1601.*37/);
    await p.click('.lg-others button:has-text("J. Milton")');
    assert.equal(await p.textContent('#galaxy-viewer h3'),'John Milton');
    await p.click('.lg-others button:has-text("J. Dryden")');
    assert.equal(await p.textContent('#galaxy-viewer .lg-title h2'),'Neoclassical');
    await p.keyboard.press('Escape');
    await p.keyboard.press('ArrowRight');
    await p.waitForSelector('.lg-gap span:has-text("Alexander Pope")');
    assert.equal(await p.textContent('.lg-gap em'),'57 years after John Dryden');
    await p.click('.lg-track button:nth-child(4)');
    await p.waitForSelector('.lg-title h2:has-text("Romantic")');
    await p.keyboard.press('Escape');
    assert.equal(await p.isVisible('.lg-universe'),true);
    await p.keyboard.press('Escape');
    assert.equal(await p.isVisible('#galaxy-viewer'),false);
    await p.close();
    const animated = await page();
    await animated.goto(origin+'/#literary-galaxies');
    await animated.click('[data-order="1"]');
    await animated.click('[data-galaxy="british"]');
    await animated.waitForSelector('.lg-universe',{state:'hidden'});
    const star = name => animated.locator('.lg-star[aria-label="'+name+'"]');
    const gower=star('John Gower');
    const julian=star('Julian of Norwich');
    const shakespeare=star('William Shakespeare');
    assert.equal(await animated.locator('.lg-near:not([hidden])').count(),0);
    await gower.waitFor();
    assert.ok((await gower.boundingBox()).width<25);
    const rest=()=>animated.waitForSelector('.lg-space:not(.lg-moving)');
    await rest();
    const planet=animated.locator('.lg-near:not([hidden]) .lg-planet').first();
    const pos=await planet.boundingBox();
    await animated.waitForTimeout(320);
    assert.notDeepEqual(await planet.boundingBox(),pos);
    await animated.click('.lg-motion');
    await animated.waitForTimeout(180);
    const still=await planet.boundingBox();
    await animated.waitForTimeout(180);
    assert.deepEqual(await planet.boundingBox(),still);
    const start=await gower.boundingBox();
    const far=await julian.boundingBox();
    assert.ok(start.width>100 && far.width<25);
    await animated.mouse.wheel(0,120);
    await animated.waitForFunction(([star,width])=>star.offsetWidth>width*1.28,[await gower.elementHandle(),start.width]);
    await gower.waitFor({state:'hidden'});
    await rest();
    assert.ok((await julian.boundingBox()).width>far.width*4);
    assert.equal(await animated.textContent('.lg-gap em'),'About 12 years after John Gower');
    await animated.mouse.wheel(0,-120);
    await animated.waitForFunction(([star,width])=>star.offsetWidth>width*1.25,[await julian.elementHandle(),start.width]);
    await rest();
    assert.equal(await animated.textContent('.lg-gap em'),'About 12 years before Julian of Norwich');
    assert.equal((await gower.boundingBox()).width,start.width);
    await animated.click('.lg-map');
    await animated.waitForSelector('.lg-title h2:has-text("All periods")');
    await animated.waitForFunction(()=>document.querySelectorAll('.lg-distant:not([hidden])').length===24);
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
    await animated.waitForSelector('.lg-active .lg-planet:not([hidden])');
    await animated.keyboard.press('Escape');
    await animated.click('.lg-fly');
    await animated.waitForSelector('.lg-fly[aria-pressed=true]');
    await animated.click('.lg-fly');
    await animated.waitForSelector('.lg-fly[aria-pressed=false]');
    await animated.click('.lg-reverse');
    await animated.waitForSelector('.lg-reverse[aria-pressed=true]');
    await animated.waitForSelector('.lg-gap span:has-text("Geoffrey Chaucer")');
    await animated.click('.lg-home');
    await animated.click('[data-galaxy="indian"]');
    await animated.waitForSelector('.lg-universe',{state:'hidden'});
    assert.match(await animated.textContent('.lg-title .lg-kicker'), /Indian/);
    await animated.setViewportSize({width:900,height:700});
    await animated.waitForSelector('#galaxy-viewer',{state:'hidden'});
    assert.deepEqual(errors,[]);
    console.log('Desktop navigation, focus, timeline, search, motion, mobile and touch checks passed.');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode=1; });
