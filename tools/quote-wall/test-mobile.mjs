import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const {chromium}=createRequire(process.env.QW_PLAYWRIGHT_PACKAGE)('playwright');
const fixture=JSON.parse(readFileSync(process.env.QW_BROWSER_FIXTURE,'utf8'));
const api=process.env.API_URL,anon=process.env.ANON_KEY;
assert.ok(['127.0.0.1','localhost'].includes(new URL(api).hostname),'Only local Supabase permitted');
const browser=await chromium.launch({headless:true});
try {
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'});
 await context.addInitScript(()=>sessionStorage.setItem('ak:android-package','com.akexplained.app'));
 await context.route('**/*',route=>{
   const u=new URL(route.request().url());
   if(!['localhost','127.0.0.1'].includes(u.hostname))return route.abort();
   if(u.pathname==='/assets/supabase-config.js')return route.fulfill({contentType:'application/javascript',body:'window.AK_SUPABASE='+JSON.stringify({url:api,publishableKey:anon})+';'});
   return route.continue();
 });
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')console.log('Browser console:',m.text().slice(0,300));});
 page.on('response',r=>{const u=new URL(r.url());if(u.pathname.includes('/functions/v1/quote-wall'))console.log('Quote Wall HTTP',r.status());});
 // Existing academic routes must retain their original four tabs when the beta flag is off.
 for(const [path,active] of [['/','home'],['/english-literature/','notes'],['/quizzes/mcq/','quizzes'],['/dashboard/','dashboard']]){
   await page.goto('http://localhost:8080'+path);
   await page.waitForFunction(()=>document.querySelector('.app-tabs a .android-tab-symbol'));
   assert.deepEqual(await page.locator('.app-tabs a').evaluateAll(a=>a.map(n=>n.dataset.tab)),['home','notes','quizzes','dashboard'],'Existing tabs changed at '+path);
   assert.equal(await page.locator('.app-tabs a[data-tab="'+active+'"]').getAttribute('aria-current'),'page','Wrong active tab at '+path);
 }
 errors.length=0;
 await page.goto('http://localhost:8080/quote-wall/');
 await page.waitForFunction(()=>window.akAuth?.configured===true||!!window.akAuth?.configured);
 const result=await page.evaluate(async ({email,password})=>{const r=await window.akAuth.client.auth.signInWithPassword({email,password});return r.error?.message||null;},fixture);
 assert.equal(result,null);
 await page.reload();
 try{await page.locator('#qw-feed-panel').waitFor({state:'visible',timeout:15000});}catch(e){console.log('Feed boot status:',await page.locator('#qw-service-status').textContent());console.log('Browser errors:',JSON.stringify(errors));console.log('Auth state:',await page.evaluate(async()=>({configured:!!window.akAuth?.configured,signedIn:!!(await window.akAuth?.session?.())})));throw e;}
 await page.waitForFunction(()=>document.querySelectorAll('#qw-feed .qw-feed-card').length>=2);
 assert.deepEqual(await page.locator('.app-tabs a').evaluateAll(a=>a.map(n=>n.dataset.tab)),['home','feed','notes','quizzes','dashboard']);
 assert.equal(await page.locator('.app-tabs a[data-tab=feed]').getAttribute('aria-current'),'page');
 assert.ok(await page.locator('.site-header').isVisible());
 assert.ok(await page.locator('#qw-new').isVisible());
 const card=page.locator('#qw-feed .qw-feed-card[data-id="'+fixture.longId+'"]');
 await card.scrollIntoViewIfNeeded();
 await card.getByRole('button',{name:'Read Full',exact:true}).click();
 await page.locator('#qw-read-dialog').waitFor({state:'visible'});
 assert.ok((await page.locator('#qw-read-text').textContent()).includes('word70'));
 await page.locator('#qw-read-close').click();
 const rail=await card.locator('.qw-rail').boundingBox(),bottom=await card.locator('.qw-bottom').boundingBox(),header=await page.locator('.site-header').boundingBox(),nav=await page.locator('.app-tabs').boundingBox();
 assert.ok(rail&&bottom&&header&&nav);
 assert.ok(rail.x>250&&rail.y+rail.height<=bottom.y+5,'Action rail must end above comment strip');
 assert.ok(header.y+header.height<=bottom.y&&bottom.y+bottom.height<=nav.y+3,'Post must fit between fixed chrome');
 assert.ok(await card.locator('.qw-latest').textContent());
 await card.locator('[data-action=star]').click();
 await page.waitForFunction(id=>document.querySelector('[data-id="'+id+'"] [data-action=star] .qw-number')?.textContent==='1',fixture.longId);
 await card.locator('[data-action=comment]').click();
 await page.locator('#qw-discussion').waitFor({state:'visible'});
 await page.locator('#qw-discussion-list .qw-review').first().waitFor();
 await page.locator('#qw-critique-text').fill('A real comment from the mobile browser.');
 await page.locator('#qw-send-critique').click();
 await page.waitForFunction(()=>document.querySelector('#qw-discussion-list')?.textContent.includes('A real comment from the mobile browser.'));
 await page.locator('#qw-close-discussion').click();
 await page.waitForFunction(id=>document.querySelector('[data-id="'+id+'"] .qw-latest')?.textContent.includes('A real comment from the mobile browser.'),fixture.longId);
 await card.locator('[data-action=repost]').click();
 await page.waitForFunction(id=>document.querySelector('[data-id="'+id+'"] [data-action=repost] .qw-number')?.textContent==='1',fixture.longId);
 await page.locator('#qw-new').click();
 await page.locator('#qw-text').fill('word '.repeat(301));
 await page.locator('#qw-submit').click();
 await page.waitForFunction(()=>document.querySelector('#qw-service-status')?.textContent.includes('300 words'));
 await page.locator('#qw-text').fill('A new quote published through the real mobile interface.');
 await page.locator('#qw-submit').click();
 await page.waitForFunction(()=>document.querySelector('#qw-feed')?.textContent.includes('A new quote published through the real mobile interface.'));
 assert.deepEqual(errors,[],'Unexpected browser JS errors');
 console.log('Built mobile frontend, real local login, navigation, rail, reading, comment, star, repost and publishing assertions passed.');
} finally {await browser.close();}
