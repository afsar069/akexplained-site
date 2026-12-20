// Run after npx eleventy. All account/database responses are mocked; no live writes.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');

const site = path.resolve('_site');
const server = http.createServer((req, res) => {
  let file = path.join(site, decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
  if (!file.startsWith(site + path.sep)) { res.writeHead(403).end(); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) { res.writeHead(404).end(); return; }
  const mime = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
  res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});

const row = (id, user, source, completed, correct = 7) => ({
  id, user_id: user, source, completed_at: completed, bank_id: 'old-english-set-1',
  level: 'easy', total_questions: 10, answered: 9, correct
});
const runs = [
  row(1, 'student-a', 'cbt', '2026-12-06T10:00:00Z', 2),
  row(2, 'student-a', 'cbt', '2026-12-07T10:00:00Z'),
  row(3, 'student-a', 'daily', '2026-12-08T11:00:00Z', 9),
  row(4, 'student-b', 'cbt', '2026-12-08T12:00:00Z', 4)
];

async function fixture(page, options = {}) {
  await page.addInitScript(({ runs, options }) => {
    window.__runs = runs;
    window.__queries = [];
    window.__fail = options.fail || false;
    window.__catalogFail = options.catalogFail || false;
    window.__title = options.title || '';
    window.__delay = options.delay || 0;
    let user = options.guest ? null : { id: options.uid || 'student-a' };
    const listeners = [];
    const session = () => user ? { user } : null;
    window.__switchUser = id => {
      user = id ? { id } : null;
      listeners.forEach(cb => cb(id ? 'SIGNED_IN' : 'SIGNED_OUT', session()));
    };
    const client = {
      auth: {
        onAuthStateChange(cb) { listeners.push(cb); return { data: { subscription: { unsubscribe() {} } } }; },
        getSession() { return Promise.resolve({ data: { session: session() } }); }
      },
      rpc(name) {
        if (!options.history || name === 'dashboard_progress') return Promise.resolve({ data: null });
        const weekly = name === 'dashboard_weekly_leaderboard';
        const you = { rank: weekly ? 2 : 4, eligible: true, score: weekly ? 2 : 3, accuracy: 75, is_you: true };
        return Promise.resolve({ data: { you, board: [you], min_questions: 1, total_ranked: 10 } });
      },
      from(table) {
        const query = { table, filters: [], order: [] };
        let single = false;
        const builder = {
          select(fields, options) { query.fields = fields; query.options = options; return this; },
          eq(key, value) { query.filters.push([key, value]); return this; },
          order(key, options) { query.order.push([key, options]); return this; },
          limit(n) { query.limit = n; return this; },
          not() { return this; }, gt() { return this; }, lte() { return this; }, in() { return this; },
          maybeSingle() { single = true; return this; },
          then(resolve, reject) {
            window.__queries.push(query);
            let data = [];
            if (table === 'attempts' && options.history) {
              const now = new Date();
              data = [0, 0, 6, 8].map((days, index) => ({
                id: 4 - index,
                question_id: 'sample-' + index,
                answered_at: new Date(now.getFullYear(), now.getMonth(), now.getDate() - days).toISOString(),
                is_correct: index !== 1
              }));
            }
            if (table === 'quiz_runs') {
              data = window.__runs.filter(row => query.filters.every(([k, v]) => row[k] === v));
              data.sort((a, b) => {
                for (const [key, opt] of query.order) {
                  if (a[key] !== b[key]) return (a[key] < b[key] ? -1 : 1) * (opt.ascending ? 1 : -1);
                }
                return 0;
              });
              if (query.limit) data = data.slice(0, query.limit);
            }
            if (table === 'paper_catalog' && window.__title) data = [{ title: window.__title }];
            if (table === 'profiles') data = [{ display_name: 'Test Student' }];
            const error = table === 'quiz_runs' && window.__fail || table === 'paper_catalog' && window.__catalogFail;
            const response = { data: single ? data[0] || null : data, error: error ? { message: 'Mock failure' } : null, count: data.length };
            return new Promise(done => setTimeout(() => done(response), window.__delay)).then(resolve, reject);
          }
        };
        return builder;
      }
    };
    window.akAuth = {
      configured: !options.disabled, client,
      session() { return options.authFail ? Promise.reject(Error('Mock auth failure')) : Promise.resolve(session()); },
      nameFrom() { return 'Test Student'; },
      avatarUrl() { return '/assets/logo.png'; },
      pictureUrl() { return '/assets/logo.png'; }
    };
  }, { runs, options });
  // Keep real page, navigation, styles, dashboard and result logic. Replace only auth
  // and prevent any remote service or font requests during this test.
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/assets/auth.js') return route.fulfill({ contentType: 'application/javascript', body: '' });
    if (url.hostname !== '127.0.0.1') return route.abort();
    return route.continue();
  });
}

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + server.address().port;
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true });
    const context = await browser.newContext({ reducedMotion: 'reduce', serviceWorkers: 'block' });
    const errors = [];
    context.on('page', page => page.on('pageerror', error => errors.push(error.message)));
    let page = await context.newPage();
    await fixture(page, { history: true });
    await page.goto(origin + '/dashboard/');
    const tiles = page.locator('.dashkpis-6 button');
    await tiles.first().waitFor();
    assert.equal(await tiles.count(), 6);
    assert.match(await tiles.nth(2).innerText(), /Out of 4 questions/);
    assert.match(await page.locator('.study-ranks').innerText(), /2nd[\s\S]*4th/);
    assert.equal(await page.locator('#students-week').isVisible(), true);
    await page.locator('.study-periods button').last().click();
    assert.equal(await page.locator('#students-week').isVisible(), false);
    assert.match(await page.locator('#students-all').innerText(), /3 marks/);
    assert.equal(await page.locator('.study-flames > span').count(), 7);
    await tiles.nth(2).click();
    assert.match(await page.locator('.study-dialog strong').innerText(), /^3 .*Marks/);
    await page.keyboard.press('Escape');
    const period = page.getByRole('combobox', { name: 'Activity period' });
    for (const [value, count, total, right] of [['7', 7, '3', '2'], ['30', 10, '4', '3'], ['all', 9, '4', '3']]) {
      await period.selectOption(value);
      assert.equal(await page.locator('.study-lines button').count(), count);
      assert.deepEqual(await page.locator('.activity-summary b').allTextContents(), [total, right]);
      await page.locator('.study-lines button').first().click();
      assert.equal(await page.locator('.activity-plot').getAttribute('data-active'), '0');
    }
    await page.close();
    page = await context.newPage();
    await fixture(page);
    await page.goto(origin + '/dashboard/');
    const button = page.locator('.dashhero').getByRole('link', { name: 'Last Result' });
    await button.waitFor();
    assert.equal(await button.getAttribute('href'), '/dashboard/last-result/');
    await page.setViewportSize({ width: 320, height: 900 });
    await page.waitForFunction(() => document.documentElement.scrollWidth <= innerWidth);
    assert.equal(await button.isVisible(), true, 'dashboard button is visible on a small phone');
    await button.click();
    await page.locator('#lastResult:visible').waitFor();
    assert.equal(await page.locator('#resultScore').textContent(), '7 / 10');
    assert.equal(await page.locator('#resultIncorrect').textContent(), '2');
    assert.equal(await page.locator('#resultUnanswered').textContent(), '1');
    assert.equal(await page.locator('#resultPercent').textContent(), '70%');
    assert.match(await page.locator('#resultTest').textContent(), /Old English.*Across the whole age/);
    const query = await page.evaluate(() => window.__queries.find(q => q.table === 'quiz_runs'));
    assert.deepEqual(query.filters, [['user_id', 'student-a'], ['source', 'cbt']]);
    assert.deepEqual(query.order.map(entry => entry[0]), ['completed_at', 'id']);
    assert.equal(query.limit, 1);
    assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'), 'noindex');
    assert.equal(await page.locator('h1').count(), 1);
    assert.equal(await page.locator('main .pagehead').count(), 0, 'result has no illustrated header band');
    assert.equal(await page.locator('.last-result-heading').evaluate(el => getComputedStyle(el).backgroundImage), 'none');
    await page.evaluate(() => { window.__switchUser('student-b'); });
    await page.waitForFunction(() => document.getElementById('resultScore').textContent === '4 / 10');
    await page.evaluate(() => { window.__switchUser(null); });
    await page.locator('#resultSignin:visible').waitFor();
    assert.equal(await page.locator('#lastResult').isVisible(), false);
    await page.close();

    for (const options of [{ guest: true }, { uid: 'new-student' }, { fail: true }, { authFail: true }, { disabled: true }]) {
      page = await context.newPage(); await fixture(page, options);
      await page.goto(origin + '/dashboard/last-result/');
      const selector = options.guest ? '#resultSignin' : options.uid ? '#resultEmpty' : options.disabled ? '#resultNotice' : '#resultRetry';
      await page.locator(selector + ':visible').waitFor();
      assert.equal(await page.locator('#lastResult').isVisible(), false);
      if (options.guest) {
        assert.equal((await page.evaluate(() => window.__queries.filter(q => q.table === 'quiz_runs'))).length, 0);
        assert.match(await page.locator('#resultSignin a').getAttribute('href'), /next=%2Fdashboard%2Flast-result%2F/);
      }
      if (options.fail) {
        assert.match(await page.locator('#resultNotice').textContent(), /could not load/);
        await page.evaluate(() => { window.__fail = false; });
        await page.locator('#resultRetry').click();
        await page.locator('#lastResult:visible').waitFor();
      }
      await page.close();
    }

    page = await context.newPage(); await fixture(page, { delay: 100 });
    await page.goto(origin + '/dashboard/last-result/');
    await page.waitForFunction(() => window.__queries.some(q => q.table === 'quiz_runs'));
    await page.evaluate(() => window.__switchUser(null));
    await page.locator('#resultSignin:visible').waitFor();
    await page.waitForTimeout(250);
    assert.equal(await page.locator('#lastResult').isVisible(), false, 'late requests cannot reveal a signed-out result');
    await page.close();

    page = await context.newPage(); await fixture(page, { catalogFail: true });
    await page.goto(origin + '/dashboard/last-result/');
    await page.locator('#lastResult:visible').waitFor();
    assert.equal(await page.locator('#resultScore').textContent(), '7 / 10');
    await page.close();

    page = await context.newPage(); await fixture(page, { title: '<img src=x onerror="alert(1)"> Test' });
    await page.goto(origin + '/dashboard/last-result/');
    await page.waitForFunction(() => document.getElementById('resultTest').textContent.includes('<img'));
    assert.equal(await page.locator('#resultTest img').count(), 0, 'catalog titles are plain text');
    await page.evaluate(() => { window.__title = 'Updated paper title'; window.__switchUser('student-b'); });
    await page.waitForFunction(() => document.getElementById('resultTest').textContent === 'Updated paper title');
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      // The shared navigation animates its sidebar width on resize. Measure
      // the settled page rather than a frame in the desktop-to-phone transition.
      await page.waitForFunction(() => document.documentElement.scrollWidth <= innerWidth);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no overflow at ' + width);
    }
    await page.screenshot({ path: '/tmp/ak-last-result-desktop.png', fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await page.screenshot({ path: '/tmp/ak-last-result-mobile.png', fullPage: true });
    assert.deepEqual(errors, [], 'no JavaScript errors');
    console.log('Last Result browser checks passed: dashboard button, latest own CBT, counts, titles, cross-device summary, login/empty/errors/retry, account switching/sign-out races, XSS and responsive layouts.');
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
