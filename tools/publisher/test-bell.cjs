const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
 try {
  for (const uid of ['admin','student']) {
   const page=await browser.newPage();
   page.setDefaultTimeout(4000);
   const dashboard=uid==='student';
   await page.setContent('<meta name="ak-quote-wall-beta" content="enabled"><div class="'+(dashboard?'dashtop':'homebar')+'"><button class="'+(dashboard?'dashtop-bell':'homebar-bell')+'">Bell</button></div>');
   await page.evaluate(uid=>{
    const session={access_token:'fixture',user:{id:uid}};
    window.AK_SUPABASE={url:'https://example.invalid',publishableKey:'fixture'};
    window.akAuth={configured:true,session:async()=>session,client:{from:table=>({
     select(){return this},order(){return this},limit:async()=>({data:[{id:'notice',title:'Notice'}]}),
     eq:async()=>({data:[]}),
     upsert:async(rows,options)=>{window.receipt={rows,options};return {error:window.rejectSave?{}:null}}
    })}};
    window.rejectSave=uid==='student';
    window.fetch=async(url,options)=>{
     const body=JSON.parse(options.body);
     if(body.action==='activity')return Response.json({items:[{}],unread:1,through:'2026-12-01T01:23:00.123456Z'});
     window.mark=body;
     return Response.json({ok:true});
    };
   },uid);
   await page.addScriptTag({path:'_site/assets/account-menu.js'});
   const bell=page.locator('button').first();
   await page.waitForFunction(()=>document.querySelector('.dashbell-dot')?.textContent==='2');
   await bell.click();
   await page.waitForFunction(()=>window.mark);
   if(dashboard){
    await page.waitForFunction(()=>document.querySelector('.dashbell-dot')?.textContent==='1');
    await page.evaluate(()=>window.rejectSave=false);
    await bell.click();await bell.click();
   }
   await page.waitForFunction(()=>!document.querySelector('.dashbell-dot'));
   const {receipt,mark}=await page.evaluate(()=>({receipt,mark}));
   assert.equal(receipt.rows[0].user_id,uid);
   assert.ok(receipt.options.ignoreDuplicates);
   assert.deepEqual(mark,{action:'mark_activity',through:'2026-12-01T01:23:00.123456Z'});
   await page.evaluate(()=>document.dispatchEvent(new CustomEvent('ak:quote-wall-activity',{detail:{unread:1,hasActivity:true}})));
   assert.equal(await page.locator('.dashbell-dot').textContent(),'1');
   await page.close();
  }
  console.log('Admin and student bell, both read receipts, retry and new activity passed');
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
