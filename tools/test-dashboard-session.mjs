// Exercise the built pages with isolated accounts. All traffic stays in the fixture.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {resolve} from 'node:path';

const site = 'https://akexplained.com';
const browser = await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined});
const errors = [];
function fixture() {
  const watchers = [];
  let session;
  window.change = id => {
    session = id ? {user:{id}, access_token:id} : null;
    document.querySelectorAll('[data-auth-only]').forEach(el => { el.hidden = !session; });
    document.querySelectorAll('[data-guest-only]').forEach(el => { el.hidden = !!session; });
    for (const cb of watchers) cb(id ? 'SIGNED_IN' : 'SIGNED_OUT', session);
  };
  change('first');
  window.loads = [];
  window.receipts = [];
  const holds = new Map();
  const pause = async (key, result) => {
    if (key === window.delay) await new Promise(resolve => holds.set(key, resolve));
    return result;
  };
  window.paused = key => holds.has(key);
  window.release = key => { window.delay = null; holds.get(key)(); };
  const from = table => {
    const id = session?.user.id;
    const data = {
      attempts:[{id:1, question_id:'as-e-1', is_correct:true, answered_at:new Date().toISOString(), topic_id:'t', period_id:'p'}],
      profiles:{display_name:'Chosen '+id,photo_path:'portrait'},
      notifications:[{id, title:'Message for '+id}]
    };
    if (table === 'notifications') loads.push(id);
    const chain = new Proxy({}, {get(_, key) {
      if (key === 'then' && table === 'notification_reads') return (ok, fail) => {
        if (window.readState === 'offline') return fail(Error('offline'));
        if (window.readState === 'error') return ok({data:null,error:{message:'Unavailable'}});
        const data = window.readState === 'read' ? [{notification_id:id}] : [];
        return pause(id+':reads', {data}).then(ok,fail);
      };
      if (key === 'then') return (ok, fail) => pause(id+':'+table, {data:data[table] || [], count:0}).then(ok, fail);
      if (key === 'upsert') return rows => {
        receipts.push(rows[0].user_id);
        return pause(id+':save', {error:null});
      };
      return () => chain;
    }});
    return chain;
  };
  window.akAuth = {
    configured:true, session:() => pause('initial', session),
    nameFrom:(user,name) => name || user.id, pictureUrl:photo => photo ? '/assets/logo.png' : '/assets/avatars/default.svg', avatarUrl:() => '/assets/logo.png',
    client:{from, rpc:async name => {
      if (name !== 'dashboard_progress' || !window.coverage) return {data:null};
      const rows = ['british','world'].flatMap((group,i) =>
        Array.from({length:coverage[i]},(_,n) => ({question_id:group+n+'-set-1-e-01',
          priority:1,is_correct:true,answered_at:new Date().toISOString()})));
      rows.unshift({...rows[0],priority:2,is_correct:false});
      return {data:{runs:7,rows}};
    }, auth:{onAuthStateChange:cb => watchers.push(cb)}}
  };
  window.AK_SUPABASE = {url:'https://fixture.invalid', publishableKey:'fixture'};
  const original = window.fetch;
  window.fetch = (url, opts) => {
    if (!String(url).endsWith('/functions/v1/quote-wall')) return original(url, opts);
    const id = opts.headers.Authorization.split(' ')[1];
    if (JSON.parse(opts.body).action === 'activity') {
      return pause(id+':activity', Response.json(id === 'first' ? {unread:3,items:[{}],through:'now'} : {unread:0,items:[]}));
    }
    return Promise.resolve(Response.json({ok:true}));
  };
}

async function open(route, android, delay, coverage) {
  const page = await browser.newPage({serviceWorkers:'block', viewport:{width:android ? 390 : 1280, height:850}});
  page.setDefaultTimeout(6000);
  page.on('pageerror', e => errors.push(route+' '+e.message));
  await page.addInitScript(({android,delay,coverage}) => {
    window.coverage = coverage;
    window.delay = delay;
    if (android) sessionStorage.setItem('ak:android-package','com.akexplained.app');
  }, {android,delay,coverage});
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== site) return route.abort();
    if (coverage && url.pathname.includes('/assets/syllabus-')) {
      const group = url.pathname.includes('world') ? 'world' : 'british';
      const ages = Array.from({length:group === 'world' ? 14 : 20},(_,i) => ({
        name:group+i,slug:group+i,mcqSlug:group+i,total:1,dailyTotal:0,
        liveSets:[{id:group+i+'-set-1',access:'free',count:1}]
      }));
      return route.fulfill({json:{ages,ladder:['Beginner','Reader','Scholar','Critic','Master']}});
    }
    if (url.pathname === '/assets/auth.js') return route.fulfill({contentType:'text/javascript', body:'('+fixture+')()'});
    const path = url.pathname.endsWith('/') ? url.pathname+'index.html' : url.pathname;
    return route.fulfill({path:resolve('_site','.'+path)}).catch(() => route.abort());
  });
  await page.goto(site+'/dashboard/'+route);
  if (delay && delay !== 'first:save') await page.waitForFunction(key => paused(key), delay);
  return page;
}

async function resume(page, key) {
  await page.evaluate(key => {
    release(key);
    return new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done())));
  }, key);
}
async function checkCleared(page) {
  assert.equal(await page.locator('.dashbell-panel,.dashbell-dot').count(), 0);
  assert.equal(await page.locator('.dashtop-bell:enabled,.homebar-bell:enabled,[aria-expanded=true].dashtop-bell,[aria-expanded=true].homebar-bell').count(), 0);
}
try {
  for (const android of [false,true]) {
    for (const complete of [false,true]) {
      const page = await open('',android,null,complete ? [20,14] : [16,13]);
      const level = page.locator('[data-section="level"]');
      assert.match(await level.textContent(),complete ? /mastered every age/ : /4 more ages to clear/);
      assert.match(await page.locator('[data-section="level-world"]').textContent(),
        complete ? /mastered every region/ : /1 more region to clear/);
      assert.match(await page.locator('.dashkpis-6').textContent(),/7.*Quizzes taken/);
      await page.close();
    }
    for (const view of ['','?view=notebook','?view=revision','?view=analytics']) {
      const page = await open(view,android);
      await page.locator('#dashUser img[src="/assets/logo.png"]').waitFor();
      assert.match(await page.locator('#dashUser').textContent(),/Chosen first/);
      await page.close();
    }
  }
  for (const route of ['ages/','topics/']) {
    for (const next of [null,'second']) {
      const delay = next && 'first:attempts';
      const page = await open(route, !!next, delay);
      if (!delay) await page.locator('#dashSections .acctcard').first().waitFor();
      await page.evaluate(id => change(id), next);
      const root = page.locator('#dashSections');
      assert.match(await root.innerText(), /Your account changed/, route);
      if (delay) await resume(page, delay);
      assert.equal(await root.locator('*').count(), 0);
      await page.close();
    }
  }
  for (const android of [false,true]) {
    const page = await open('', android, 'first:save');
    const bell = page.locator('.dashtop-bell');
    await bell.click();
    await page.getByText('Message for first').waitFor();
    await page.waitForFunction(() => paused('first:save'));
    await page.evaluate(() => change('first'));
    assert.ok(await page.getByText('Message for first').isVisible());
    await page.evaluate(() => change(null));
    await checkCleared(page);
    await page.evaluate(() => { change('second'); change('second'); });
    await bell.locator('.dashbell-dot').waitFor();
    await resume(page, 'first:save');
    assert.equal(await bell.locator('.dashbell-dot').innerText(), '1');
    assert.equal(await page.locator('.dashbell-panel').count(), 1);
    assert.equal(await page.getByText('Message for first').count(), 0);
    await bell.click();
    await page.getByText('Message for second').waitFor();
    assert.deepEqual(await page.evaluate(() => [loads,receipts]), [['first','second'],['first','second']]);
    await page.keyboard.press('Escape');
    await page.evaluate(() => change('third'));
    await page.getByText('Message for third').waitFor({state:'attached'});
    await page.locator(android ? '.homebar-bell' : '.dashtop-bell').click();
    await page.getByText('Message for third').waitFor();
    assert.equal(await page.getByText('Message for second').count(), 0);
    await page.evaluate(() => change(null));
    await checkCleared(page);
    await page.close();
  }
  for (const key of ['first:notifications','first:activity','initial']) {
    const page = await open(key === 'initial' ? 'topics/' : '', false, key);
    await page.evaluate(id => change(id), key === 'initial' ? null : 'second');
    await resume(page, key);
    if (key === 'initial') {
      await page.locator('#dashSignin').waitFor();
      assert.deepEqual(await page.evaluate(() => loads), []);
      await checkCleared(page);
    } else {
      await page.getByText('Message for second').waitFor({state:'attached'});
      assert.equal(await page.locator('.dashbell-panel').count(), 1);
      assert.equal(await page.locator('.dashtop-bell .dashbell-dot').innerText(), '1');
      assert.equal(await page.getByText('Message for first').count(), 0);
    }
    await page.close();
  }
  for (const android of [false,true]) {
    const page = await open('', android);
    await page.getByText('Message for first').waitFor({state:'attached'});
    const counts = () => page.locator('.dashbell-dot').allTextContents();
    // Unknown receipts must never turn all old messages into new ones.
    await page.evaluate(() => { window.readState = 'error'; change('second'); });
    await page.getByText('Message for second').waitFor({state:'attached'});
    assert.deepEqual(await counts(), []);
    await page.evaluate(() => { window.readState = 'read'; });
    await page.locator('.dashtop-bell').click();
    await page.getByText('Message for second').waitFor();
    assert.deepEqual(await page.evaluate(() => receipts), []);
    assert.deepEqual(await counts(), []);
    // A rejected request retries automatically and restores both indicators.
    await page.evaluate(() => { window.readState = 'offline'; change('third'); });
    await page.getByText('Message for third').waitFor({state:'attached'});
    assert.deepEqual(await counts(), []);
    await page.evaluate(() => { window.readState = 'unread'; });
    await page.locator('.dashtop-bell .dashbell-dot').waitFor();
    assert.deepEqual(await counts(), android ? ['1','1'] : ['1']);
    await page.locator(android ? '.homebar-bell' : '.dashtop-bell').click();
    await page.waitForFunction(() => !document.querySelector('.dashbell-dot'));
    assert.deepEqual(await page.evaluate(() => receipts), ['third']);
    // Confirmed Quote Wall activity remains visible during a receipt outage.
    await page.evaluate(() => { window.readState = 'error'; change('first'); });
    await page.locator('.dashtop-bell .dashbell-dot').waitFor();
    assert.deepEqual(await counts(), android ? ['3','3'] : ['3']);
    await page.evaluate(() => {
      window.delay = 'first:reads';
      window.readState = 'unread';
      dispatchEvent(new Event('online'));
    });
    await page.waitForFunction(() => paused('first:reads'));
    await page.evaluate(() => { window.readState = 'read'; change('second'); });
    await page.getByText('Message for second').waitFor({state:'attached'});
    await resume(page, 'first:reads');
    assert.deepEqual(await counts(), []);
    await page.close();
  }
  // A cached history entry must contain no personal rows or messages.
  const cached = await open('topics/', false);
  await cached.locator('#dashSections .acctcard').first().waitFor();
  await cached.getByText('Message for first').waitFor({state:'attached'});
  await cached.evaluate(() => dispatchEvent(new PageTransitionEvent('pagehide', {persisted:true})));
  await checkCleared(cached);
  assert.ok(await cached.locator('#dashBody').isHidden());
  assert.equal(await cached.locator('#dashSections *').count(), 0);
  await cached.close();
  assert.deepEqual(errors, []);
  console.log('Dashboard session checks passed for progress, both bells, account switches and delayed responses.');
} finally { await browser.close(); }
