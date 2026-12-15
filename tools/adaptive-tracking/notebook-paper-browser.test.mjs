import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const css=await readFile('_site/assets/adaptive-release/phase6-notebook.css','utf8');
const js=await readFile('_site/assets/adaptive-release/phase6-notebook-ui.mjs','utf8');
const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined});
try{
 const page=await browser.newPage({viewport:{width:390,height:850}});
 await page.route('**/*',r=>{
   const p=new URL(r.request().url()).pathname;
   return p==='/ui.mjs'?r.fulfill({contentType:'text/javascript',body:js}):p==='/'?r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width"><main id="root"></main>'}):r.abort();
 });
 await page.goto('https://notebook.test/');
 await page.addStyleTag({content:css});
 await page.evaluate(async()=>{
   const {mountNotebook}=await import('/ui.mjs');
   window.trace=[];let invalidated=false;
   const rows=[
    {stable_id:'allowed',wrong_count:3,revision_correct_count:1,disposition:'auto',taxonomy:{period_id:'romantic'}},
    {stable_id:'denied',wrong_count:2,disposition:'auto'},
    {stable_id:'late',wrong_count:1,disposition:'auto'},
    {stable_id:'removed',wrong_count:1,disposition:'removed'}
   ];
   const client={
    snapshot:()=>({invalidated}),invalidate:()=>{invalidated=true},
    notebook:async()=>({items:rows}),
    notebookPreview:async id=>{
      window.trace.push(id);
      if(id==='denied')throw Object.assign(Error('denied'),{status:403});
      if(id==='late')return new Promise(resolve=>{window.releaseLate=()=>resolve({stable_id:id,question:'Late private question'});});
      return {stable_id:id,question:'<b>Literal question</b>'};
    }
   };
   const root=document.getElementById('root');
   await mountNotebook({root,gate:{enabled:true,createClient:async()=>client},taxonomy:[{id:'romantic',name:'Romantic Age',kind:'period'}]});
 });
 await page.locator('.nb-card').nth(0).scrollIntoViewIfNeeded();
 await page.getByText('<b>Literal question</b>',{exact:true}).waitFor();
 assert.equal(await page.locator('.nb-question b').count(),0);
 await page.locator('.nb-card').nth(1).scrollIntoViewIfNeeded();
 await page.getByText('This question or source is no longer accessible.',{exact:true}).waitFor();
 await page.locator('.nb-card').nth(2).scrollIntoViewIfNeeded();
 await page.waitForFunction(()=>typeof window.releaseLate==='function');
 await page.locator('.nb-card').nth(3).scrollIntoViewIfNeeded();
 assert.equal(await page.evaluate(()=>window.trace.includes('removed')),false);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.setViewportSize({width:1280,height:850});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.evaluate(()=>{document.querySelector('#root').dispatchEvent(new Event('notebook-account-change'));window.releaseLate();});
 await page.getByText('Your account changed. Log in again.',{exact:true}).waitFor();
 assert.equal(await page.locator('.nb-card').count(),0);
 assert.equal(await page.getByText('Late private question',{exact:true}).count(),0);
 console.log('NOTEBOOK_PAPER_ACCESS_AND_LAYOUT_OK');
}finally{await browser.close();}
