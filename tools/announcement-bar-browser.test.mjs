import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';

const [css,android,script] = await Promise.all(
  ['assets/site.css','assets/android-home.css','assets/announce-bar.js'].map(p=>readFile('_site/'+p,'utf8')));
const browser = await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined});
const guestOffer = {message:'Join AK Explained',link_url:'/login/',link_label:'Sign up',audience:'guests'};
const studentOffer = {message:'Student announcement',link_url:'/notes/',link_label:'Read notes',audience:'students'};
const scenarios = [
  {name:'guest',user:false,rows:[studentOffer,guestOffer],message:'Join AK Explained · Sign up',href:'/login/'},
  {name:'student',user:true,rows:[guestOffer,studentOffer],message:'Student announcement · Read notes',href:'/notes/'},
  {name:'expired',user:true,trialDays:-2,rows:[studentOffer],message:'Upgrade your plan to get full access',href:'/pass/?next=%2Fexams%2Fnet%2Fenglish-pyqs%2F2013-june-paper-ii%2F'},
  {name:'paid',user:true,trialDays:-2,paid:true,rows:[studentOffer],message:'Student announcement · Read notes',href:'/notes/'},
  {name:'trial',user:true,trialDays:3,rows:[studentOffer],message:'Free trial · 3 days left · Every paid test is open to you. · Browse tests',href:'/quizzes/mock-tests/'},
  {name:'plain',user:false,rows:[{message:'<b>Plain text</b>',audience:'all',link_url:'//outside.example'}],message:'<b>Plain text</b>',href:null},
  {name:'no announcement',user:false,rows:[studentOffer],message:null}
];
try {
  for (const [width,mode] of [[390,'web'],[390,'android'],[1280,'web']]) {
    const context=await browser.newContext({viewport:{width,height:900}});
    await context.route('**/*',r=>r.abort());
    let baseline;
    for(const scenario of scenarios){
      const page=await context.newPage();
      await page.setContent('<html class="'+(mode==='android'?'ak-android':'')+'"><head></head><body><header class="site-header"></header><main>Fixture</main></body></html>');
      await page.addStyleTag({content:css});
      if(mode==='android')await page.addStyleTag({content:android});
      await page.evaluate(s=>{
        const now=Date.now(), date=days=>new Date(now+days*86400000).toISOString();
        window.akAuth={configured:true,session:async()=>s.user?{user:{id:'fixture-user',created_at:date(-30)}}:null,
          client:{from(table){
            let trial=false;
            const q={select(){return q},eq(k,v){if(k==='source'&&v==='trial')trial=true;return q},neq(){return q},lte(){return q},gt(){return q},limit(){return q},order(){return q},maybeSingle(){return q},then(resolve){
              if(table==='announcements')return Promise.resolve({data:s.rows}).then(resolve);
              if(table==='site_access')return Promise.resolve({data:null}).then(resolve);
              const data=trial?(s.trialDays===undefined?null:{ends_at:date(s.trialDays)}):(s.paid?{ends_at:date(30)}:null);
              return Promise.resolve({data}).then(resolve);
            }};return q;
          }}};
      },scenario);
      await page.addScriptTag({content:script});
      if(scenario.message===null){
        await page.waitForFunction(()=>!!window.akAuth);
        assert.equal(await page.locator('.site-ann').count(),0);
        await page.close();continue;
      }
      const bar=page.locator('.site-ann');
      await bar.waitFor({state:'visible'});
      assert.equal(await bar.count(),1);
      const track=bar.locator('.site-ann-upgrade-track'), item=track.locator(':scope > span');
      assert.equal(await item.count(),2);
      for(const text of await item.allTextContents())assert.equal(text,scenario.message);
      assert.equal(await item.nth(1).getAttribute('aria-hidden'),'true');
      const link=bar.locator('.site-ann-upgrade-link');
      assert.equal(await link.getAttribute('href'),scenario.href);
      assert.equal(await link.evaluate(el=>el.tagName),scenario.href?'A':'SPAN');
      const appearance=await bar.evaluate(el=>{
        const a=getComputedStyle(el), l=getComputedStyle(el.querySelector('.site-ann-upgrade-link')), t=getComputedStyle(el.querySelector('.site-ann-upgrade-track'));
        return {background:a.backgroundImage,height:el.getBoundingClientRect().height,font:l.fontWeight,padding:l.paddingTop,duration:t.animationDuration,name:t.animationName,direction:t.animationDirection,timing:t.animationTimingFunction};
      });
      assert.equal(appearance.font,'700');
      assert.equal(appearance.padding,'2px');
      assert.equal(appearance.name,'site-ann-slide');
      assert.equal(appearance.duration,width<=560?'12s':'18s');
      if(!baseline)baseline=appearance;else assert.deepEqual(appearance,baseline,scenario.name+' differs from shared ticker');
      assert.ok(appearance.height<=32,JSON.stringify(appearance));
      // Preserve reduced-motion access, duplicate hiding and original target.
      await page.emulateMedia({reducedMotion:'reduce'});
      assert.equal(await track.evaluate(el=>getComputedStyle(el).animationName),'none');
      assert.equal(await item.nth(1).isVisible(),false);
      await page.close();
    }
    await context.close();
  }
  console.log('UNIFIED_ANNOUNCEMENT_BAR_OK');
} finally {await browser.close();}
