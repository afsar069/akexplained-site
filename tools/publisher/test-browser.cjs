// Playwright browser test. Serve only local build output, intercept every remote call.
const { chromium } = require('playwright'),
  fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const dir = path.resolve(process.env.TEST_SITE || '_site');
const capture = async (page, label, opts = {}) => {
  if (process.env.CAPTURES)
    await page.screenshot({ path: path.join(process.env.CAPTURES, label + '.png'), ...opts });
};
const id = '10000000-0000-4000-8000-000000000001';
const sample = {
  kind: 'story',
  id,
  title: 'The Last Letter',
  subtitle: 'A story from the hills',
  author: 'Preview Writer',
  place: 'Mussoorie',
  dedication: 'the keepers of old letters',
  words: 2000,
  language: 'English',
  published: 1797292800000,
  excerpt:
    'The letter arrived on the first day of rain. By then, the little post office had been a bookshop for nearly ten years.',
  views: 0,
};
const poem = {
  id: '20000000-0000-4000-8000-000000000001',
  display_name: 'Preview Writer',
  handle: 'preview',
  author_credit: 'Emily Dickinson',
  category: 'poem',
  theme: 2,
  approved_at: '2026-12-15T00:00:00Z',
  text: '“Hope” is the thing with feathers –\nThat perches in the soul –\nAnd sings the tune without the words –\nAnd never stops – at all –',
  social: {},
};
const quote = {
  ...poem,
  id: '20000000-0000-4000-8000-000000000002',
  category: 'quote',
  theme: 1,
  author_credit: 'William Shakespeare',
  text: 'We are such stuff\nAs dreams are made on, and our little life\nIs rounded with a sleep.',
};
const origin = 'https://preview.invalid';
(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  });
  try {
    const errors = [],
      calls = [];
    async function open(member, width = 1440, pagePath = '/publish-with-us/') {
      const context = await browser.newContext({
        viewport: { width, height: width < 700 ? 854 : 1050 },
        serviceWorkers: 'block',
        hasTouch: width < 700,
      });
      const p = await context.newPage();
      p.setDefaultTimeout(5000);
      p.on('pageerror', (e) => {
        console.log(e.message);
        errors.push(e.message);
      });
      await p.route('**/*', async (route) => {
        const req = route.request(),
          u = new URL(req.url()),
          url = u.pathname;
        if (url === '/assets/auth.js')
          return route.fulfill({
            contentType: 'application/javascript',
            body: `
 window.AK_SUPABASE={url:'https://mock.invalid',publishableKey:'test'};
 window.akAuth={configured:true,session:async()=>${member ? "({access_token:'local',user:{id:'user'}})" : 'null'},avatarUrl:()=>'/assets/logo.png',pictureUrl:()=>'/assets/logo.png',client:{from:t=>{const q={select:()=>q,eq:()=>q,neq:()=>q,gt:()=>q,lte:()=>q,limit:()=>q,order:()=>q,maybeSingle:async()=>({data:t==='paper_admins'?{user_id:'user'}:null}),then:(ok,err)=>Promise.resolve({data:[]}).then(ok,err)};return q},auth:{onAuthStateChange:fn=>{(window.listeners??=[]).push(fn);window.change=(...args)=>window.listeners.forEach(cb=>cb(...args))}}}};`,
          });
        if (url === '/api/publisher' || url === '/functions/v1/quote-wall') {
          const b = req.postDataJSON(),
            d = b.action === 'wall' ? b.query : b;
          calls.push(d.action);
          const json = (x) => route.fulfill({ json: x });
          switch (d.action) {
            case 'status':
              return json({
                admin: true,
                profile: { handle: 'writer', display_name: 'Preview Writer', terms_version: 'v1' },
                termsVersion: 'v1',
              });
            case 'feed':
              return json({
                items: d.category === 'quote' ? [quote] : d.category === 'poem' ? [poem] : [poem, quote],
              });
            case 'list':
              return json({ items: ['story', 'all'].includes(d.kind) ? [sample] : [] });
            case 'get_post':
              return json({ post: poem });
            case 'profile_page':
              return json({ writer: {...poem,levels:{english:'Critic'}} });
            case 'profile':
              return json({ writer: { ...poem, user_id:member?id:undefined }, stats:{followers:2,following:1} });
            case 'follow':
              return json({ following:d.enabled });
            case 'network':
              return json({items:[{display_name:'Writer on list',handle:'other',user_id:poem.id}]});
            case 'find_writers':
              return json({items:[poem]});
            case 'writer_posts':
              return json({ items: [poem] });
            case 'submit':
              return json({ state: 'pending', status: 'approved' });
            case 'review':
              return json({ items: [{ ...sample, state: 'pending' }] });
            case 'inspect':
              return json({ work: { ...sample, body: sample.excerpt } });
            case 'star':
              return json({ social: { stars: 1, starred: true } });
            default:
              return json({ items: [], counts: [], views: 0 });
          }
        }
        if (u.origin !== origin) return route.abort();
        const file = path.join(dir, url, url.endsWith('/') ? 'index.html' : '');
        if (!file.startsWith(dir + '/') || !fs.existsSync(file) || !fs.statSync(file).isFile())
          return route.abort();
        const mime = {
          '.html': 'text/html',
          '.mjs': 'text/javascript',
          '.js': 'text/javascript',
          '.css': 'text/css',
          '.png': 'image/png',
          '.webp': 'image/webp',
          '.svg': 'image/svg+xml',
        };
        return route.fulfill({
          path: file,
          contentType: mime[path.extname(file)] || 'application/octet-stream',
        });
      });
      await p.goto(origin + pagePath);
      await p.waitForTimeout(280);
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(overflow <= 1, 'overflow ' + width + ' ' + overflow);
      return p;
    }
    async function aligned(page) {
      await page.locator('#qw-feed').waitFor({state:'visible'});
      const bounds = await page.evaluate(() => {
        const rect = s => {const r=document.querySelector(s).getBoundingClientRect();return {top:r.top,bottom:r.bottom,height:r.height};};
        return ['.mp-explore','#qw-feed','.mp-personal'].map(rect);
      });
      for (const b of [bounds[0],bounds[2]]) {
        assert.ok(Math.abs(b.top-bounds[1].top)<=1,JSON.stringify(bounds));
        assert.ok(Math.abs(b.bottom-bounds[1].bottom)<=1,JSON.stringify(bounds));
      }
      assert.equal(await page.locator('.mp-personal [data-mp=activity]').count(),0);
      const controls = await page.evaluate(() => {
        const visible = e => !!e.getClientRects().length;
        return ['.mp-explore','.mp-personal'].map(sel=>{
          const panel=document.querySelector(sel),r=panel.getBoundingClientRect();
          const last=panel.querySelector(sel==='.mp-explore'?'a[href="#guidelines"]':'.mp-library-link');
          const padding=parseFloat(getComputedStyle(panel).paddingBottom);
          return {bottomGap:r.bottom-last.getBoundingClientRect().bottom-padding,
            buttons:[...panel.querySelectorAll('button,a:not(.mp-primary)')].filter(visible).map(b=>({height:b.getBoundingClientRect().height,border:getComputedStyle(b).borderTopWidth,width:b.getBoundingClientRect().width,available:panel.clientWidth-parseFloat(getComputedStyle(panel).paddingLeft)-parseFloat(getComputedStyle(panel).paddingRight)}))};
        });
      });
      for(const panel of controls) {
        assert.ok(Math.abs(panel.bottomGap)<=3,JSON.stringify(panel));
        assert.ok(panel.buttons.every(b=>b.height>=32 && b.border==='1px' && Math.abs(b.width-b.available)<=2),JSON.stringify(panel));
      }
      console.log('PUBLISHER_FULL_HEIGHT_BUTTONS_OK');
    }
    async function shelves(page) {
      for (const kind of ['story', 'poem', 'prose'])
        await page.locator('[data-shelf=' + kind + ']').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => !document.querySelector('#library').innerText.includes('Loading'));
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    }
    const p = await open(false);
    await p.locator('#qw-feed .qw-feed-card').first().waitFor();
    await aligned(p);
    await capture(p, 'desktop');
    await p.click('#mp-guest [data-mp=writers]');
    await p.fill('#qw-search','preview');
    await p.click('#qw-search-form button');
    await p.getByRole('button',{name:'View profile'}).waitFor();
    await p.click('[data-qw-close=qw-explore]');
    await shelves(p);
    await capture(p, 'library', { fullPage: true });
    await p.locator('#qw-feed [data-action=star]').first().click();
    assert.ok(await p.locator('#qw-signin').isVisible());
    assert.ok((await p.locator('#qw-signin-link').getAttribute('href')).includes(poem.id));
    assert.ok(!calls.includes('star'));
    await p.keyboard.press('Escape');
    await p.click('[data-filter=story]');
    await p.waitForSelector('#qw-feed .mp-dedication');
    await capture(p, 'story');
    await p.click('#mp-start');
    await p.getByRole('button', { name: 'Short Story', exact: true }).click();
    await p.fill('#mp-panel input[name=title]', sample.title);
    await p.fill('#mp-panel input[name=author]', sample.author);
    await p.fill('#mp-panel input[name=language]', sample.language);
    await p.fill('#mp-panel textarea', 'word '.repeat(2000));
    assert.match(await p.locator('#mp-panel output').textContent(), /2000 words · 10 min read/);
    await p.locator('#mp-panel output').scrollIntoViewIfNeeded();
    await capture(p,'story-limit');
    await p.check('#mp-panel input[type=checkbox]');
    await p.click('#mp-panel .mp-primary');
    await p.waitForSelector('#mp-panel .mp-work');
    await p.click('#mp-panel .mp-primary');
    await p.getByText('Sent for review').waitFor();
    const m = await open(false, 390);
    await shelves(m);
    await capture(m, 'mobile', { fullPage: true });
    await m.click('#mp-start');
    await capture(m, 'writing');
    for (const w of [320, 768, 1024]) await open(false, w);
    const q = await open(false, 390, '/quote-wall/');
    await capture(q, 'quote-wall');
    await q.locator('.qw-writer-button').first().click();
    await q.waitForSelector('#qw-writer');
    await q.click('#qw-writer-close');
    await q.click('#qw-new');
    await q.waitForSelector('#qw-signin');
    await q.keyboard.press('Escape');
    await q.locator('#qw-feed [data-action=comment]').first().click();
    await q.click('#qw-send-critique');
    await q.waitForSelector('#qw-signin');
    const signedWall = await open(true, 390, '/quote-wall/');
    await signedWall.click('#qw-new');
    await signedWall.waitForSelector('#qw-compose');
    await signedWall.fill('#qw-text', 'Test immediate quote');
    await signedWall.click('#qw-submit');
    await signedWall.waitForSelector('#qw-compose', { state: 'hidden' });
    const a = await open(true);
    await a.locator('#mp-account').waitFor({state:'visible'});
    await aligned(a);
    await capture(a, 'member');
    await a.locator('#qw-feed .qw-writer-button').first().click();
    await a.getByText('English Literature · Critic').waitFor();
    assert.equal(await a.locator('.mp-profile-summary a').getAttribute('href'), '/profile/preview/');
    await a.locator('#qw-writer-details').getByRole('button',{name:'Follow',exact:true}).click();
    await a.locator('#qw-writer-details').getByRole('button',{name:'Unfollow',exact:true}).waitFor();
    assert.equal(await a.locator('#qw-writer-details .qw-stats-grid strong').nth(2).textContent(),'3');
    await a.click('#qw-writer-close');
    for(const tab of ['following','followers']){
      const net=await open(true,390,'/publish-with-us/?handle=preview&view='+tab);
      await net.waitForSelector('#qw-writer-'+tab+'-tab[aria-pressed=true]');
      await net.getByText('Writer on list').waitFor();
      await net.close();
    }
    const narrowDesktop = await open(true, 1024);
    await aligned(narrowDesktop);
    console.log('PUBLISHER_EQUAL_PANELS_OK');
    await a.locator('#qw-feed [data-action=star]').first().click();
    await a.waitForSelector('[data-action=star][aria-pressed=true]');
    await a.click('#mp-start');
    await a.getByRole('button', { name: 'Short Poem', exact: true }).click();
    await a.fill('#qw-text', 'Local test');
    await a.click('#qw-submit');
    await a.waitForSelector('#qw-compose', { state: 'hidden' });
    const feed = a.locator('#qw-feed');
    await feed.focus();
    await a.keyboard.press('ArrowDown');
    await a.waitForFunction(() => document.querySelector('#qw-feed').scrollTop > 0);
    await Promise.all([a.waitForEvent('load'), a.evaluate(() => window.change('SIGNED_OUT', null))]);
    await a.waitForSelector('#mp-account');
    await Promise.all([
      a.waitForEvent('load'),
      a.evaluate(() => window.change('SIGNED_IN', { user: { id: 'another' } })),
    ]);
    const admin = await open(true, 1200, '/admin/publisher/');
    await admin.getByText('Review manuscript').click();
    await admin.getByText('Approve and publish on GitHub').waitFor();
    await capture(admin, 'review');
    if (fs.existsSync(path.join(dir, 'publish-with-us/read', id, 'index.html'))) {
      const work = await open(false, 1200, '/publish-with-us/read/' + id + '/');
      await work.waitForSelector('#mp-social button');
      await capture(work, 'reader', { fullPage: true });
      await work.locator('#mp-social button').first().click();
      await work.fill('#mp-comment textarea', 'Test story comment');
      await work.click('#mp-comment .mp-primary');
      await work.getByText('Thank you. Your comment is waiting for review.').waitFor();
      assert.ok(calls.includes('react') && calls.includes('comment'));
    }
    assert.deepEqual(errors, []);
    console.log('Guest, account, editor, moderation and layout checks passed');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
