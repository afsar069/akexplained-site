import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';

const site='https://akexplained.com';
const rows=Array.from({length:5},(_,i)=>({id:'fixture-'+i,name:'Fixture '+i,role:'Student',stars:5,heading:'Review '+i,text:'Synthetic review '+i}));
const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined});
try {
  for(const mode of ['web','android']){
    const context=await browser.newContext({viewport:{width:mode==='web'?1280:390,height:900},serviceWorkers:'block'});
    await context.addInitScript(mode=>{
      window.AK_SUPABASE={url:'https://fixture.invalid',publishableKey:'synthetic'};
      if(mode==='android')sessionStorage.setItem('ak:android-package','com.akexplained.app');
    },mode);
    await context.route('**/*',async route=>{
      const url=new URL(route.request().url());
      if(url.origin==='https://fixture.invalid'&&url.pathname==='/rest/v1/reviews')return route.fulfill({json:rows,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'apikey, authorization'}});
      if(url.origin!==site)return route.abort();
      const path=url.pathname==='/'?'/index.html':url.pathname;
      if(path.endsWith('.js')&&!['/assets/home.js','/assets/android-home.js','/assets/android-mode.js'].includes(path))return route.abort();
      const type={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'}[extname(path)];
      if(!type)return route.abort();
      try{return route.fulfill({contentType:type,body:await readFile(resolve('_site','.'+path))});}catch{return route.fulfill({status:404,body:'missing'});}
    });
    const page=await context.newPage();
    await page.clock.install();
    await page.goto(site);
    const track=page.locator('#reviewTrack');
    await track.locator('.rvcard:not(.placeholder)').first().waitFor({state:'attached'});
    const carousel=mode==='web'?page.locator('#reviewTrack').locator('..'):page.locator('.android-review-carousel');
    if(mode==='android')await carousel.locator('.android-review-dot').first().waitFor();
    const position=()=>mode==='web'?track.evaluate(el=>el.style.transform):carousel.locator('.android-review-dot[aria-pressed="true"]').getAttribute('aria-label');
    await carousel.scrollIntoViewIfNeeded();
    await page.mouse.move(0,0);
    const first=await position();
    await page.clock.runFor(3000);
    assert.equal(await position(),first,mode+' moved before 4 seconds');
    await page.clock.runFor(1200);
    assert.notEqual(await position(),first,mode+' did not move after 4 seconds');
    await carousel.hover();
    const held=await position();
    await page.clock.runFor(9000);
    assert.equal(await position(),held,mode+' moved while hovering');
    await page.mouse.move(0,0);
    await page.clock.runFor(3000);
    assert.equal(await position(),held,mode+' resumed too soon');
    await page.clock.runFor(1200);
    assert.notEqual(await position(),held,mode+' did not resume');
    await context.close();
  }
  console.log('REVIEW_CAROUSEL_4S_HOVER_OK');
} finally {await browser.close();}
