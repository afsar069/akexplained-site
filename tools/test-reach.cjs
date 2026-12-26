// Run after Eleventy with Playwright and Chromium installed. No network requests.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const papers = require('../_data/netPyqPapers')();
const free = papers.filter(p => p.access === 'free');
const net = '/exams/net/';
const pyq = net + 'english-pyqs/';
const cases = {
  'UGC NET English': net, 'UGC NET': net, 'UGC-NET': net, JRF: net, PYQ: '/quizzes/pyq/',
  'UGC NET English PYQ': pyq, 'Paper 2': net + 'syllabus/',
  Shakespeare: '/notes/ages/elizabethan/', 'literary theory': '/notes/literary-theory-introduction/',
  'mock test': '/quizzes/mock-tests/', 'ugcnet paper II previous year questions': pyq,
  'net paper 1 mock': net + 'paper-1-mock-tests/', 'UGC NET syllabus': net + 'syllabus/'
};
(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH || '/usr/bin/chromium'});
  try {
    for (const width of [390, 1366]) {
      const p = await browser.newPage({viewport:{width,height:840}, serviceWorkers:'block'});
      p.setDefaultTimeout(30000);
      await p.route('**/*', route => {
        const u = new URL(route.request().url());
        const file = '_site' + u.pathname + (u.pathname.endsWith('/') ? 'index.html' : '');
        return u.hostname === 'localhost' && fs.existsSync(file) ? route.fulfill({path:file}) : route.abort();
      });
      const visit = path => p.goto('http://localhost' + path);
      await Promise.all([p.waitForResponse('**/notes-search.json*'),visit('/')]);
      for (const [q,url] of Object.entries(cases)) {
        await p.fill('#siteSearch',q);
        const hit = await p.locator('#searchPanel a').first().getAttribute('href');
        assert.equal(hit,url,q+' got '+hit);
      }
      await visit(pyq);
      assert((await p.locator('.net-pyq-intro').innerText()).includes(free.length+' of '+papers.length));
      assert(!(await p.content()).includes('Most papers are free'));
      const select = (name,value) => p.selectOption('.paper-filters select[name='+name+']',value);
      const count = async n => assert.equal(await p.locator('li[data-access]:visible').count(),n);
      await count(papers.length);
      await select('access','free');
      await count(free.length);
      await select('year',String(papers.find(x => !free.some(f => f.year === x.year)).year));
      await count(0);
      await p.click('.paper-filters button');
      await p.waitForSelector('li[data-access]:visible');
      await count(papers.length);
      await select('access','login');
      await count(papers.length-free.length);
      await select('order','desc');
      assert.equal(await p.locator('.net-pyq-year').first().getAttribute('data-year'),String(Math.max(...papers.map(x=>x.year))));
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await visit(net+'syllabus/');
      assert.equal(await p.locator('.net-syllabus-unit .net-study-links').count(),10);
      await visit('/quizzes/mcq/british-literature/');
      await p.locator('[data-age="old-english"][href]').click();
      await p.waitForURL('**/old-english/');
      assert.equal(await p.locator('[data-set="old-english-set-1"] a.agehub-go').count(),1);
      console.log(width,'passed',Object.keys(cases).length,'searches, filters, syllabus and free MCQ');
      await p.close();
    }
  } finally {await browser.close();}
})();
