// Run after the Eleventy build. Requests stay within _site.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve('_site');
const origin = 'http://localhost';
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH || '/usr/bin/chromium'});
  try {
    const p = await browser.newPage({serviceWorkers:'block', reducedMotion:'reduce'});
    await p.route('**/*', route => {
      const url = new URL(route.request().url());
      const file = path.join(root, url.pathname, url.pathname.endsWith('/') ? 'index.html' : '');
      return url.origin === origin && file.startsWith(root + path.sep) && fs.existsSync(file)
        ? route.fulfill({path:file}) : route.abort();
    });
    const snap = async name => {
      if (process.env.P0_SHOTS) await p.screenshot({path:path.join(process.env.P0_SHOTS,name+'.png'),animations:'disabled'});
    };
    const input = p.locator('#siteSearch');
    const button = p.locator('.searchbox button[type=submit]');
    const panel = p.locator('#searchPanel');
    const wa = p.locator('.desktop-whatsapp');
    for (const width of [390,1366]) {
      await p.setViewportSize({width,height:width===390?844:850});
      await p.goto(origin);
      assert.equal(await button.evaluate(el=>getComputedStyle(el).color),'rgb(255, 255, 255)');
      await input.fill('zzzxyz');
      await button.click();
      assert.match(await panel.innerText(),/Nothing found/);
      await input.fill('UGC NET');
      await input.press('Escape');
      assert(await panel.isHidden());
      await input.press('ArrowDown');
      await input.press('ArrowDown');
      assert.equal(await input.getAttribute('aria-activedescendant'),'search-result-1');
      await snap('keyboard-'+width);
      await input.press('Enter');
      await p.waitForURL(origin+'/exams/net/syllabus/');
      await p.goto(origin);
      await input.fill('UGC NET');
      await button.click();
      await p.waitForURL(origin+'/exams/net/');
      await p.goto(origin);
      await input.fill('UGC NET English PYQ');
      await input.press('Enter');
      await p.waitForURL(origin+'/exams/net/english-pyqs/');
      console.log(width,'click, Enter, keyboard selection, no matches, Escape and white text passed');
    }
    for (const width of [1366,1024,1440,768,390,320]) {
      await p.setViewportSize({width,height:width===1366?850:700});
      await p.evaluate(()=>window.scrollTo(0,0));
      await p.waitForTimeout(350);
      assert.equal(await wa.count(),1);
      assert.equal(await wa.isVisible(),width>=1024);
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      if (width<1024) continue;
      if (width===1366) await snap('papers-desktop');
      assert.equal(await wa.getAttribute('href'),'/go/whatsapp');
      for (const top of [0,350,900,2000]) {
        await p.evaluate(y=>window.scrollTo(0,y),top);
        assert(await wa.evaluate(el=>{
          const r=el.getBoundingClientRect();
          return getComputedStyle(el).position === 'fixed'
            && innerWidth-r.right === 24 && innerHeight-r.bottom === 24
            && el.contains(document.elementFromPoint(r.x+32,r.y+32));
        }));
      }
      console.log(width,'WhatsApp retained in bottom-right corner');
    }
  } finally { await browser.close(); }
})();
