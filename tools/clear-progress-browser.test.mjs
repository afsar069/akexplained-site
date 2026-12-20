import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined});
try{
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 const origin='https://akexplained.com';
 await context.route('**/*',async r=>{
   const url=new URL(r.request().url());
   if(url.origin!==origin)return r.abort();
   const path=url.pathname.endsWith('/')?url.pathname+'index.html':url.pathname;
   const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.json':'application/json'}[extname(path)];
   if(!type)return r.abort();
   try{return r.fulfill({contentType:type,body:await readFile(resolve('_site','.'+path))});}catch{return r.fulfill({status:404,body:'Missing fixture'});}
 });
 const page=await context.newPage();
 await page.goto(origin+'/quizzes/mcq/old-english/');
 const button=page.locator('#ageWipe');
 await button.waitFor({state:'attached'});
 assert.equal(await button.isVisible(),false);
 const row=page.locator('.agehub-set[data-set]').first();
 const setId=await row.getAttribute('data-set'),rev=Number(await row.getAttribute('data-rev'))||0;
 assert.ok(setId);
 const key='akq:'+setId+':v1',otherKey='akq:synthetic-other-age:v1';
 await page.evaluate(({key,otherKey,rev})=>{localStorage.setItem(key,JSON.stringify({rev,count:10,pick:{0:1},wrongCount:0}));localStorage.setItem(otherKey,'preserve');},{key,otherKey,rev});
 await page.reload();
 await button.waitFor({state:'visible'});
 assert.equal(await page.locator('#agePerfList').innerText(),'');
 assert.equal(await page.locator('#ageRedo').isVisible(),false);
 assert.equal(await button.innerText(),'Clear Progress');
 assert.equal(await button.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(184, 70, 64)');
 assert.equal(await button.locator('svg').count(),1);
 assert.ok((await button.boundingBox()).height>=44);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await button.click();
 const dialog=page.getByRole('alertdialog');await dialog.waitFor();
 assert.ok(await dialog.getByText('This cannot be undone.').isVisible());
 await dialog.getByRole('button',{name:'Keep it'}).click();
 assert.ok(await page.evaluate(k=>localStorage.getItem(k),key));
 await button.click();
 await dialog.getByRole('button',{name:'Clear progress',exact:true}).click();
 await page.waitForLoadState('domcontentloaded');
 await button.waitFor({state:'hidden'});
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),null);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),otherKey),'preserve');
 console.log('SOLID_RED_CLEAR_PROGRESS_OK');
}finally{await browser.close();}
