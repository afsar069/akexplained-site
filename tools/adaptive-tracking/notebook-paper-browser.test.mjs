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
 // Exercise a lost reply even when the student closes the dialog instead of retrying.
 await page.setViewportSize({width:375,height:680});
 page.setDefaultTimeout(3500);
 const mount=async mode=>{
   await page.reload();
   await page.addStyleTag({content:css});
   await page.evaluate(async mode=>{
     const {mountNotebook}=await import('/ui.mjs');
     const questions=Array.from({length:mode==='full'?20:1},(_,i)=>({stable_id:'q'+i,wrong_count:1,mastered:false}));
     window.writes=[];
     const client={
       snapshot:()=>({invalidated:false}),
       notebook:async()=>{
         const items=questions.filter(q=>!q.mastered);
         return {items:structuredClone(items),totals:{active:items.length,repeated:items.filter(q=>q.wrong_count>=2).length,mastered:questions.length-items.length},
           next_cursor:items.length===20?items.at(-1).stable_id:null};
       },
       notebookPreview:async id=>({stable_id:id,question:'Preview '+id}),
       notebookQuestion:async id=>{
         if(mode==='denied')throw {status:403};
         return {stable_id:id,version:1,previous:questions[0].previous||null,question:'Practice '+id,options:['Alpha','Beta','Gamma','Delta']};
       },
       notebookAnswer:async(id,version,previous,request,slot)=>{
         const q=questions[0];
         writes.push(request);
         if(mode==='offline'&&writes.length===1)throw {status:0};
         if(mode==='conflict'){q.mastered=true;throw {status:409};}
         if(q.previous!==request){
           q.previous=request;
           q.mastered=slot===1;
           if(!q.mastered)q.wrong_count++;
         }
         if(mode==='slow'||mode==='late-loss')await new Promise(resolve=>{window.finishSave=resolve;});
         if(mode==='lost'||mode==='late-loss')throw {status:0};
         return {stable_id:id,request_id:request,correct_slot:1,mastered:q.mastered,explanation:'Feedback'};
       }
     };
     await mountNotebook({root:document.querySelector('#root'),gate:{enabled:true,createClient:async()=>client},taxonomy:[{id:'demo',name:'Demo',kind:'topic'}]});
   },mode);
 };
 const modal=page.getByRole('dialog');
 const close=async()=>{
   await modal.getByRole('button',{name:'Close practice'}).click();
   await page.locator('dialog.nb-drill').waitFor({state:'detached'});
 };
 const start=async mode=>{
   await mount(mode);
   await page.locator('.nb-retry').first().click();
 };
 const expectMastered=async()=>{
   await page.waitForFunction(()=>!document.querySelector('.nb-summary button').disabled);
   assert.deepEqual(await page.locator('.nb-summary strong').allTextContents(),['0','0','1']);
   assert.equal(await page.locator('.nb-card').count(),0);
 };
 await start('lost');
 await modal.getByText('Alpha').click();
 await modal.getByText('Retry save').waitFor();
 await close();
 await expectMastered();
 assert.equal(await page.evaluate(()=>writes.length),1);
 await start('offline');
 await modal.getByText('Alpha').click();
 await modal.getByText('Retry save').waitFor();
 await close();
 await page.getByText('Retry save',{exact:true}).click();
 await expectMastered();
 const ids=await page.evaluate(()=>writes);
 assert.equal(ids.length,2);
 assert.equal(ids[0],ids[1]);
 await start('slow');
 await modal.getByText('Alpha').click();
 await page.waitForFunction(()=>!!window.finishSave);
 await close();
 await page.evaluate(()=>finishSave());
 await expectMastered();
 assert.equal(await page.locator('.nb-status').textContent(),'');
 await start('late-loss');
 await modal.getByText('Alpha').click();
 await page.waitForFunction(()=>!!window.finishSave);
 await close();
 await page.evaluate(()=>finishSave());
 await expectMastered();
 assert.equal(await page.evaluate(()=>writes.length),1);
 await start('conflict');
 await modal.getByText('Beta').click();
 await modal.getByText('Reload question').waitFor();
 await close();
 await expectMastered();
 await start('denied');
 await modal.getByText(/no longer available/).waitFor();
 assert.equal(await modal.getByText('Next mistake').count(),0);
 await modal.getByText('Back to notebook').click();
 await page.locator('dialog.nb-drill').waitFor({state:'detached'});
 assert.equal(await page.locator('.nb-question').count(),0);
 await mount('full');
 assert.equal(await page.getByText('Load more').isVisible(),false);
 await page.getByText('Select questions',{exact:true}).click();
 await page.getByLabel('Select question 1',{exact:true}).check();
 await page.getByText('Retry selected (1)').click();
 await modal.getByText('Beta').click();
 await modal.getByText('Try again').waitFor();
 await close();
 assert.ok(await page.getByLabel('Select question 1',{exact:true}).isChecked());
 console.log('NOTEBOOK_CLOSE_RECOVERY_AND_SELECTION_OK');
}finally{await browser.close();}
