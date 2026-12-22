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
      p.setDefaultTimeout(30000);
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
    assert.equal(await p.locator('#quizzes + #literary-galaxies').count(),1);
    await p.click('#literary-galaxies button');
    await p.waitForSelector('#galaxy-viewer[open]');
    const checks = await p.evaluate(async () => {
      const css = document.querySelector('link[href$="/explorer.css"]').href;
      const {galaxies,writers,lifeEnd} = await import(new URL('library.js',css).href);
      const notes = new Set();
      const get = q => document.querySelector('#galaxy-viewer '+q);
      const all = q => Array.from(document.querySelectorAll('#galaxy-viewer '+q));
      function check(condition,reason) { if (!condition) throw Error(reason); }
      function verify(item,author) {
        const title = item.title || author.name;
        check(get('h3').textContent===title,title);
        if (author.periodText) check(get('.lg-life').hidden,'uncertain dates '+title);
        else check(get('.lg-life input').value===String(item.year || author.born),'year '+title);
        check(get('.lg-active .lg-star').getAttribute('aria-label')===author.name,title);
        check(all('.lg-system:not([hidden]):not([inert])').length===1,'inactive systems');
        if (author.periodText) check(!get('.lg-others'),'unknown lifetime '+title);
        const notesLink=get('aside a');
        if (notesLink) notes.add(notesLink.href);
        else check(get('.lg-unlinked'),'missing notes message');
        if (author.born) check(get('.lg-life output').textContent.includes('After death')===(item.year>lifeEnd(author)),'lifespan '+title);
      }
      // Step reduced-motion frames synchronously to cover the full catalogue.
      const raf=window.requestAnimationFrame;
      const tasks=[];
      window.requestAnimationFrame=cb=>tasks.push(cb);
      const paint=()=>{ for(const cb of tasks.splice(0)) cb(performance.now()); };
      check(!get('.lg-system'),'chooser loaded systems');
      check(all('.lg-picker option').length===3,'galaxy selection');
      check(new Set(writers.map(w=>w.id)).size===writers.length,'unique portraits');
      for (const galaxy of galaxies) {
        const {ages}=galaxy;
        get('.lg-picker select').value=galaxy.id;
        get('.lg-picker select').dispatchEvent(new Event('change'));
        get('.lg-enter').click();
        await paint();
        const list=ages.flatMap(a=>a.writers);
        check(get('.lg-auto').hidden && get('.lg-auto').getAttribute('aria-pressed')==='false','reduced motion disables automatic travel');
        check(all('.lg-system').length===list.length,'only the current galaxy');
        check(get('.lg-title .lg-kicker').textContent.includes(galaxy.name),'galaxy name');
        check(get('.lg-gap span').textContent===list.at(-1).name, 'present first');
        check(get('.lg-gap em').textContent.includes((new Date().getFullYear()-list.at(-1).born)+' years before the present'), 'first year gap');
        for (let i=list.length-1;i>=0;i--) {
          const author=list[i], prior=list[i+1], next=list[i-1];
          check(get('.lg-gap span').textContent===author.name,'travelling to '+author.name);
          if (author.periodText || prior?.periodText) {
            check(get('.lg-gap em').textContent.includes('unknown'), 'unknown birth '+author.name);
          } else if (prior) {
            const delta=prior.born-author.born;
            const gap=get('.lg-gap em').textContent;
            check(gap.includes(delta ? delta+' year'+(delta===1?'':'s')+' before '+prior.name : 'Same birth year as '+prior.name), gap);
          }
          const portraits=all('.lg-near:not([hidden]) .lg-star');
          const paired=next?.born && author.born && author.born-next.born<=3;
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
        if (galaxy.syllabus) {
          const syllabus=await (await fetch('/assets/syllabus-british.json')).json();
          check(galaxy.syllabus.length===syllabus.ages.length,'syllabus count');
          for (const [i,[name,id]] of galaxy.syllabus.entries()) {
            check(syllabus.ages[i].name===name,'syllabus '+name);
            const menu=get('.lg-period');
            menu.value=id;
            menu.dispatchEvent(new Event('change'));
            await paint();
            const author=list.find(w=>w.id===id);
            verify(author,author);
            get('.lg-close').click();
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
          check(get('.lg-transit').hidden,'no rush with reduced motion');
          check(age.writers.some(w=>w.id===age.lead),'lead');
          for (const [i,writer] of age.writers.entries()) {
            if (writer.born) check(writer.born>=earliest,'birth order '+writer.name);
            if (writer.born) earliest=writer.born;
            const group = all('.lg-system[data-period="'+index+'"]')[i];
            if (i) { get('.lg-next').click(); await paint(); }
            check(!group.hidden && group.classList.contains('lg-near'),'writer step '+writer.name);
            group.querySelector('.lg-star').click();
            await paint();
            verify(writer,writer);
            let lastYear = writer.born;
            for (const [j,item] of writer.works.entries()) {
              if (writer.born && item.year) check(item.year>=lastYear && (item.year<=lifeEnd(writer) || item.event.includes('posthumously')),'orbit order '+writer.id);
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
        check(all('.lg-distant:not([hidden])').length===(list.length>24 ? ages.at(-1).writers.length : list.length),'map '+galaxy.id);
        get('.lg-home').click();
        check(!get('.lg-universe').hidden && !get('.lg-system'),'back to chooser');
      }
      window.requestAnimationFrame=raf;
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
    assert.equal(await p.textContent('#galaxy-viewer .lg-title h2'),'Restoration & Early Prose');
    await p.keyboard.press('Escape');
    await p.keyboard.press('ArrowRight');
    await p.waitForSelector('.lg-gap span:has-text("John Locke")');
    assert.equal(await p.textContent('.lg-gap em'),'1 year after John Dryden');
    await p.selectOption('.lg-period',{label:'Romantic'});
    await p.waitForSelector('.lg-title h2:has-text("Romantic")');
    await p.keyboard.press('Escape');
    assert.equal(await p.isVisible('.lg-universe'),true);
    await p.click('.lg-enter');
    // Replay the same encounters offered by the flight, including a
    // same-year pair approached from the opposite end of the timeline.
    const discover=label=>p.selectOption('.lg-discover',{label});
    const pair=await p.locator('.lg-discover option').filter({hasText:'1564'}).textContent();
    await discover(pair);
    await p.waitForSelector('.lg-twins:has-text("Both born in 1564")');
    assert.equal(await p.locator('.lg-near:not([hidden]) .lg-star').count(),2);
    assert.equal(await p.locator('.lg-grand .lg-planet[data-surface="rust"]').count(),3);
    await p.click('.lg-spark');
    assert.match(await p.textContent('.lg-moment p'),/Shakespeare/);
    await discover('Lake poets');
    await p.waitForSelector('.lg-links button');
    assert.equal(await p.locator('.lg-links button').count(),3);
    await p.click('.lg-links button[aria-label="Samuel Taylor Coleridge"]');
    assert.equal(await p.textContent('aside h3'),'Samuel Taylor Coleridge');
    await p.click('.lg-close');
    await discover('1789 · The French Revolution begins');
    await p.waitForSelector('.lg-history:has-text("1789")');
    await p.click('.lg-prev');
    await p.waitForSelector('.lg-gap span:has-text("Byron")');
    assert.match(await p.textContent('.lg-history'),/1789/);
    await p.click('.lg-next');
    await p.waitForSelector('.lg-gap span:has-text("Shelley")');
    assert.match(await p.textContent('.lg-history'),/1789/);
    await p.click('[data-order="1"]');
    await p.click('.lg-home');
    assert.match(await p.textContent('.lg-saved'),/1 discovery/);
    await p.reload();
    await p.click('#literary-galaxies button');
    await p.waitForSelector('.lg-resume');
    await p.click('.lg-resume');
    await p.waitForSelector('.lg-gap span:has-text("Shelley")');
    assert.equal(await p.getAttribute('[data-order="1"]','aria-pressed'),'true');
    await p.selectOption('.lg-picker select','indian');
    await p.click('.lg-enter');
    await discover('Rabindranath Tagore');
    await p.waitForSelector('.lg-grand .lg-star[aria-label="Rabindranath Tagore"]');
    await p.click('.lg-spark');
    assert.match(await p.textContent('.lg-moment p'),/Gitanjali/);
    await p.selectOption('.lg-picker select','american');
    await p.click('.lg-enter');
    await discover('American modernists');
    await p.waitForSelector('.lg-links button');
    assert.equal(await p.locator('.lg-links button').count(),4);
    await p.click('.lg-home');
    await p.selectOption('.lg-picker select','indian');
    assert.match(await p.textContent('.lg-resume'),/Tagore/);
    await p.click('.lg-enter');
    await p.waitForSelector('.lg-gap span:has-text("Raja Rammohan Roy")');
    await p.click('.lg-home');
    await p.keyboard.press('Escape');
    assert.equal(await p.isVisible('#galaxy-viewer'),false);
    await p.close();
    const privatePage=await page({reducedMotion:'reduce'});
    await privatePage.addInitScript(()=>{
      const deny=()=>{throw new DOMException('Disabled','SecurityError');};
      const original=Storage.prototype.getItem;
      const write=Storage.prototype.setItem;
      Storage.prototype.getItem=function(key){return key.startsWith('lg.') ? deny() : original.call(this,key);};
      Storage.prototype.setItem=function(key,value){return key.startsWith('lg.') ? deny() : write.call(this,key,value);};
    });
    await privatePage.goto(origin+'/#literary-galaxies');
    await privatePage.click('.lg-enter');
    await privatePage.click('.lg-spark');
    await privatePage.click('.lg-home');
    assert.match(await privatePage.textContent('.lg-resume'),/Zadie/);
    await privatePage.close();
    console.log('Discoveries, constellations, twins, history, per-galaxy resume and blocked storage passed.');
    // Step the frame clock to test long idle intervals and a handoff in
    // mid-flight without making these checks depend on the machine's FPS.
    const flight=await page({viewport:{width:1024,height:680}});
    await flight.goto(origin+'/#literary-galaxies');
    await flight.waitForSelector('.lg-disc canvas');
    await flight.evaluate(()=>{
      const get=q=>document.querySelector('#galaxy-viewer '+q);
      const check=(condition,label)=>{if(!condition) throw Error(label);};
      let clock=0,id=0;
      const tasks=new Map();
      window.requestAnimationFrame=cb=>{tasks.set(++id,cb);return id;};
      window.cancelAnimationFrame=n=>tasks.delete(n);
      function advance(ms) {
        for(let i=0;i<ms;i+=60) {
          const frame=[...tasks.values()];
          tasks.clear();
          clock+=60;
          frame.forEach(cb=>cb(clock));
        }
      }
      const writer=()=>get('.lg-gap span').textContent;
      const auto=()=>get('.lg-auto').getAttribute('aria-pressed')==='true';
      const wheel=deltaY=>get('.lg-space').dispatchEvent(new WheelEvent('wheel',{bubbles:true,deltaY}));
      const width=()=>get('.lg-star[aria-label="Zadie Smith"]').getBoundingClientRect().width;
      get('.lg-enter').click();
      advance(3200);
      check(auto() && writer()==='Zadie Smith','starts in the selected direction');
      const base=width();
      advance(3600);
      const during=width();
      check(during>base,'automatic approach');
      get('.lg-motion').click();
      advance(9500);
      check(width()===during,'pause holds the camera');
      get('.lg-motion').click();
      advance(120);
      wheel(35);
      advance(1800);
      const held=width();
      check(!auto() && held>during,'first wheel takes over without resetting the zoom');
      advance(12000);
      check(width()===held && writer()==='Zadie Smith' && !auto(),'no idle restart');
      get('.lg-auto').click();
      advance(7200);
      check(auto() && writer()==='Sarah Kane','explicit resume follows the current path');
      get('.lg-home').click();
      get('[data-order="1"]').click();
      get('.lg-enter').click();
      advance(3200);
      check(auto() && writer()==='Aldhelm','past to present start');
      advance(8900);
      check(auto() && writer().includes('Bede'),'past to present advances');
      get('.lg-next').click();
      advance(1800);
      check(!auto(),'manual navigation cancels auto flight');
    });
    await flight.close();
    console.log('Both flight directions, pause, wheel takeover, idle hold and explicit resume passed.');
    const animated = await page();
    const portraits=new Set(), modules=new Set();
    animated.on('request',r=>{
      const path=new URL(r.url()).pathname;
      if (/^\/assets\/galaxy\/.*\.(js|css)$/.test(path)) modules.add(path);
      if (/galaxy\/.*webp/.test(path) && !path.endsWith('sky.webp')) portraits.add(path);
    });
    await animated.goto(origin+'/#literary-galaxies');
    await animated.waitForSelector('.lg-disc canvas');
    assert.equal(await animated.inputValue('.lg-picker select'),'british');
    assert.equal(await animated.locator('.lg-system').count(),0);
    assert.equal(await animated.locator('.lg-fly,.lg-reverse').count(),0);
    assert.equal(await animated.getAttribute('.lg-audio','aria-pressed'),'false');
    await animated.click('.lg-audio');
    assert.equal(await animated.getAttribute('.lg-audio','aria-pressed'),'true');
    await animated.click('.lg-enter');
    await animated.waitForSelector('.lg-universe',{state:'hidden'});
    assert.equal(await animated.locator('.lg-near:not([hidden])').count(),0);
    const rest=()=>animated.waitForSelector('.lg-space:not(.lg-moving)');
    await rest();
    const entry = [...modules].find(path=>path.endsWith('/explorer.js'));
    assert.match(entry,/^\/assets\/galaxy\/[a-f0-9]{12}\/explorer\.js$/);
    for (const name of ['disc.js','explorer.css','library.js','light.js','moments.js','scene.js','sound.js']) {
      assert.ok(modules.has(entry.replace('explorer.js',name)), 'versioned '+name);
    }
    assert.ok(portraits.size<=3,'download only neighbouring portraits');
    const star=animated.locator('.lg-star[aria-label="Zadie Smith"]');
    const planet=animated.locator('.lg-near:not([hidden]) .lg-planet').first();
    const turning=animated.locator('.lg-turning-sky');
    const angle=()=>turning.evaluate(node=>getComputedStyle(node).rotate);
    const initialAngle=await angle();
    assert.ok(await animated.isVisible('.lg-aurora'));
    const pos=await planet.boundingBox();
    await animated.waitForTimeout(320);
    assert.notDeepEqual(await planet.boundingBox(),pos);
    assert.notEqual(await angle(),initialAngle,'distant stars rotate');
    await animated.click('.lg-motion');
    await animated.waitForTimeout(180);
    const still=await planet.boundingBox();
    const frozen=await angle();
    await animated.waitForTimeout(180);
    assert.deepEqual(await planet.boundingBox(),still);
    assert.equal(await angle(),frozen,'pause also holds the distant sky');
    // Record the actual sky transform throughout wheel travel, including
    // frames between stops. Checking only the endpoints misses camera shake.
    const sky=animated.locator('.lg-space canvas').first();
    await sky.evaluate(canvas=>{
      const context=canvas.getContext('2d');
      const translate=context.translate;
      canvas.centres=[];
      context.translate=function(x,y) {
        canvas.centres.push([x,y]);
        return translate.call(this,x,y);
      };
    });
    const start=await star.boundingBox();
    await animated.mouse.move(360,345);
    await animated.mouse.wheel(0,90);
    await animated.waitForFunction(([s,width])=>s.offsetWidth>width*1.25,[await star.elementHandle(),start.width]);
    await rest();
    const mid=await star.boundingBox();
    await animated.waitForTimeout(1100);
    assert.deepEqual(await star.boundingBox(),mid,'no drift after scrolling');
    await animated.mouse.wheel(0,-90);
    await animated.waitForFunction(([s,w])=>s.offsetWidth<=w,[await star.elementHandle(),start.width]);
    await rest();
    await animated.mouse.wheel(0,360);
    await animated.waitForSelector('.lg-gap span:has-text("Sarah Kane")');
    await rest();
    assert.equal(await animated.textContent('.lg-gap em'),'4 years before Zadie Smith');
    // Zoom out after the entire writer pass, then back in. At the same
    // fractional position the portrait must be in precisely the same place.
    await animated.mouse.wheel(0,-270);
    await animated.waitForSelector('.lg-gap span:has-text("Zadie Smith")');
    await rest();
    assert.deepEqual(await star.boundingBox(),mid,'reverse retraces the zoom');
    await animated.mouse.wheel(0,270);
    await animated.waitForSelector('.lg-gap span:has-text("Sarah Kane")');
    await rest();
    const centres=await sky.evaluate(canvas=>{
      delete canvas.getContext('2d').translate;
      return canvas.centres;
    });
    assert.ok(centres.length>10 && centres.every(([x,y])=>
      Math.abs(x-centres[0][0])<.01 && Math.abs(y-centres[0][1])<.01),'fixed sky centre');
    await animated.click('[data-order="1"]');
    await animated.mouse.move(360,345);
    await animated.mouse.wheel(0,360);
    await animated.waitForSelector('.lg-gap span:has-text("Zadie Smith")');
    await rest();
    assert.equal(await animated.textContent('.lg-gap em'),'4 years after Sarah Kane');
    // Both timeline directions use the actual destination even when
    // scrolling is configured in the opposite direction.
    const jump=async(label,mode,destination)=>{
      await animated.locator('.lg-track button:visible').filter({hasText:label}).click();
      await animated.waitForSelector('.lg-transit:not([hidden])');
      assert.match(await animated.textContent('.lg-transit span'),mode);
      assert.equal(await animated.textContent('.lg-transit i'),destination);
      await rest();
      assert.equal(await animated.isVisible('.lg-transit'),false);
      assert.equal(await animated.textContent('.lg-title h2'),destination);
    };
    await jump('Postwar',/Rewind/,'Postwar');
    assert.equal(await animated.textContent('.lg-gap span'),'Anthony Burgess');
    await animated.waitForSelector('.lg-history:has-text("1939")');
    await animated.click('.lg-audio');
    assert.equal(await animated.getAttribute('.lg-audio','aria-pressed'),'false');
    await animated.click('.lg-map');
    await animated.waitForSelector('.lg-title h2:has-text("Postwar map")');
    await jump('Contemporary',/Fast forward/,'Contemporary');
    assert.equal(await animated.textContent('.lg-gap span'),'Angela Carter');
    await animated.click('.lg-map');
    await animated.waitForSelector('.lg-title h2:has-text("Contemporary map")');
    const mantel=animated.locator('.lg-star[aria-label="Hilary Mantel"]');
    const before=await mantel.boundingBox();
    await animated.mouse.move(170,120);
    await animated.mouse.down();
    await animated.mouse.move(230,140,{steps:4});
    await animated.mouse.up();
    await animated.waitForTimeout(150);
    assert.notDeepEqual(await mantel.boundingBox(),before);
    await mantel.click();
    await animated.waitForSelector('.lg-active .lg-planet:not([hidden])');
    // Reading inside the panel keeps it open. The first wheel event
    // over the scene both dismisses it and moves to the next writer.
    const details=animated.locator('#galaxy-viewer aside');
    await details.hover();
    await animated.mouse.wheel(0,120);
    assert.ok(await details.isVisible());
    await animated.mouse.move(290,340);
    await animated.mouse.wheel(0,360);
    await details.waitFor({state:'hidden'});
    await animated.waitForSelector('.lg-gap span:has-text("Kazuo Ishiguro")');
    await rest();
    await animated.locator('.lg-near:not([hidden]) .lg-planet:not([hidden])').first().click();
    await details.waitFor();
    assert.match(await animated.textContent('.lg-meta span'),/Work/);
    await animated.mouse.move(280,340);
    await animated.mouse.wheel(0,-360);
    await details.waitFor({state:'hidden'});
    await animated.waitForSelector('.lg-gap span:has-text("Hilary Mantel")');
    await rest();
    assert.ok(await animated.isVisible('.lg-track'));
    await animated.selectOption('.lg-picker select','indian');
    await animated.waitForSelector('.lg-universe:not([inert])');
    await animated.mouse.move(360,345);
    await animated.mouse.wheel(0,120);
    await animated.waitForSelector('.lg-universe',{state:'hidden'});
    assert.match(await animated.textContent('.lg-title .lg-kicker'), /Indian/);
    assert.equal(await animated.textContent('.lg-gap span'),'Raja Rammohan Roy');
    assert.equal(await animated.getAttribute('.lg-auto','aria-pressed'),'false','wheel entry is manual');
    await animated.setViewportSize({width:900,height:700});
    await animated.waitForSelector('#galaxy-viewer',{state:'hidden'});
    assert.deepEqual(errors,[]);
    console.log('Desktop navigation, focus, timeline, search, motion, mobile and touch checks passed.');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode=1; });
