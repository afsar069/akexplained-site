// Built dashboard with an isolated account and device notebook. No external requests.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {resolve} from 'node:path';

const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined});
const site='https://akexplained.com';
try {
  for(const android of [false,true]){
    const page=await browser.newPage({serviceWorkers:'block',viewport:{width:390,height:850}});
    page.setDefaultTimeout(6500);
    await page.route('**/*',async route=>{
      const url=new URL(route.request().url());
      if(url.origin!==site)return route.abort();
      if(url.pathname==='/assets/auth.js')return route.fulfill({contentType:'text/javascript',body:`
        const query = table => {
          const result={data:table==='notifications'?[{id:'notice',title:'New message'}]:[],count:0};
          const chain=new Proxy({}, {get:(_,k)=>k==='then'?(ok,fail)=>Promise.resolve(result).then(ok,fail):()=>chain});
          return chain;
        };
        window.akAuth={configured:true,session:async()=>({user:{id:'00000000-0000-4000-8000-000000000001'},access_token:'mock'}),
          nameFrom:()=> 'Admin',pictureUrl:()=>'/assets/logo.png',avatarUrl:()=>'/assets/logo.png',
          client:{from:query,rpc:async()=>({data:null}),auth:{onAuthStateChange(){}}}};
      `});
      const path=url.pathname.endsWith('/')?url.pathname+'index.html':url.pathname;
      return route.fulfill({path:resolve('_site','.'+path)}).catch(()=>route.abort());
    });
    if(android)await page.addInitScript(()=>sessionStorage.setItem('ak:android-package','com.akexplained.app'));
    await page.goto(site+'/dashboard/');
    await page.locator(android?'.dashhero':'.study-hero').first().waitFor();
    await page.locator('#dashUser img').evaluate(img=>img.decode());
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await page.locator('.authwrap > .study-tools').count(),0);
    const book=page.locator('#dashNotebook');
    await book.getByText('Notebook (0)').waitFor({state:'attached'});
    assert.equal(await page.locator('#dashUser').getAttribute('href'),'/account/');
    assert.equal(await page.locator('.dashtop-book + .dashtop-bell + #dashUser').count(),1);
    for(const width of android?[390,320]:[1440,768,390,360,320]){
      await page.setViewportSize({width,height:850});
      const fits=await page.locator('.dashtop').evaluate(header=>{
        const box=s=>header.querySelector(s).getBoundingClientRect();
        const title=box('h1'),book=box('#dashNotebook'),bell=box('.dashtop-bell'),profile=box('#dashUser');
        const photo=box('.dashtop-ava img'),frame=box('.dashtop-ava');
        const style=getComputedStyle(header.querySelector('.dashtop-ava img'));
        return title.right<=book.left&&book.right<=bell.left&&bell.right<=profile.left&&profile.right<=innerWidth
          &&book.width>=40&&photo.width===photo.height&&photo.width===frame.width&&photo.height===frame.height
          &&style.borderRadius==='50%'&&style.objectFit==='cover';
      });
      assert.ok(fits,'header at '+width+'px, Android '+android);
      if(process.env.HEADER_SCREEN)await page.locator('.dashtop').screenshot({path:'/tmp/header-'+(android?'app':'web')+width+'.png'});
    }
    await page.evaluate(()=>{
      localStorage.setItem('ak:device-notebook:1',JSON.stringify([{key:'demo',label:'Demo Q1',question:'Test question',options:['One','Two']}]));
      dispatchEvent(new Event('storage'));
    });
    assert.equal(await book.getAttribute('aria-label'),'Notebook (1)');
    await book.click();
    const dialog=page.locator('dialog.study-book');
    await dialog.getByText('View',{exact:true}).click();
    await dialog.getByText(/Test question/).waitFor();
    await dialog.getByLabel('Select all').check();
    page.once('dialog',d=>d.accept());
    await dialog.getByText('Delete selected (1)').click();
    await dialog.getByText('No saved questions yet.').waitFor();
    await dialog.getByText('Close',{exact:true}).click();
    assert.equal(await book.getAttribute('aria-label'),'Notebook (0)');
    assert.equal(await book.getAttribute('data-count'),null);
    await page.locator('.dashtop-bell .dashbell-dot').waitFor();
    await page.locator('.dashtop-bell').click();
    await page.locator('.dashtop .dashbell-panel').getByText('New message').waitFor();
    await page.waitForFunction(()=>!document.querySelector('.dashbell-dot'));
    if(android){
      await page.locator('.homebar-bell').evaluate(el=>el.click());
      await page.locator('.homebar .dashbell-panel').getByText('New message').waitFor({state:'attached'});
      assert.equal(await page.locator('.dashtop-bell').getAttribute('aria-expanded'),'false');
      assert.equal(await page.locator('.dashbell-panel').count(),1);
    }
    await page.close();
  }
  console.log('Dashboard toolbar, round photo, device notebook and bell passed');
} finally {await browser.close();}
