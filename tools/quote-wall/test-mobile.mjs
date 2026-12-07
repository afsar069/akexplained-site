import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const {chromium}=createRequire(process.env.QW_PLAYWRIGHT_PACKAGE)('playwright');
const fixture=JSON.parse(readFileSync(process.env.QW_BROWSER_FIXTURE,'utf8'));
const api=process.env.API_URL,anon=process.env.ANON_KEY;
assert.ok(['127.0.0.1','localhost'].includes(new URL(api).hostname),'Only local Supabase permitted');
const browser=await chromium.launch({headless:true});
async function newMobileContext(){
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'});
 await context.addInitScript(()=>sessionStorage.setItem('ak:android-package','com.akexplained.app'));
 await context.route('**/*',route=>{
   const u=new URL(route.request().url());
   if(!['localhost','127.0.0.1'].includes(u.hostname))return route.abort();
   if(u.pathname==='/assets/supabase-config.js')return route.fulfill({contentType:'application/javascript',body:'window.AK_SUPABASE='+JSON.stringify({url:api,publishableKey:anon})+';'});
   return route.continue();
 });
 return context;
}
async function openJoin(email){
 const context=await newMobileContext();
 const page=await context.newPage(),errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto('http://localhost:8080/quote-wall/');
 await page.waitForFunction(()=>window.akAuth?.configured);
 const loginError=await page.evaluate(async ({email,password})=>{
  const {error}=await window.akAuth.client.auth.signInWithPassword({email,password});
  return error?.message??null;
 },{email,password:fixture.password});
 assert.equal(loginError,null);
 await page.reload();
 const form=page.locator('#qw-join-form');
 await page.locator('#qw-feed-panel').waitFor();
 assert.equal(await form.isVisible(),false,'Join is only prompted when opening the composer');
 await page.locator('#qw-new').click();
 await form.waitFor();
 return {context,page,form,errors};
}
function quoteWallResponse(page,action){
 return page.waitForResponse(response=>response.url().includes('/functions/v1/quote-wall')
  &&response.request().method()==='POST'&&response.request().postDataJSON().action===action);
}
try {
 const saved=await openJoin(fixture.newcomerEmail);
 const savedHandle=saved.form.locator('#qw-handle'),savedName=saved.form.locator('#qw-name');
 const consent=saved.form.locator('#qw-consent'),feedback=saved.form.getByRole('alert');
 const create=saved.form.getByRole('button',{name:'Create my literary profile'});
 const assignedHandle=await savedHandle.inputValue();
 assert.match(assignedHandle,/^writer_[a-f0-9]{20}$/);
 assert.equal(await savedName.inputValue(),'Saved Account Name');
 await saved.page.reload();
 await saved.page.locator('#qw-new').click();
 await saved.form.waitFor();
 assert.equal(await savedHandle.inputValue(),assignedHandle,'The handle should be stable before joining');
 await savedHandle.fill('two words');
 assert.equal(await create.isDisabled(),true);
 await consent.check();
 assert.equal(await saved.form.isVisible(),true,'Accepting the rules alone must not create a profile');
 await create.click();
 assert.match(await feedback.textContent(),/Use 3–30 letters/);
 assert.equal(await savedHandle.getAttribute('aria-invalid'),'true');
 await savedHandle.fill('@WRITER_A');
 await create.click();
 await saved.form.getByText('This handle is already taken.').waitFor();
 await savedHandle.fill('@New_Test_Writer');
 await savedName.fill('Chosen Literary Name');
 await saved.form.locator('#qw-bio').fill('I read and write poetry.');
 const joined=quoteWallResponse(saved.page,'join');
 await create.click();
 assert.equal((await joined).status(),201);
 await saved.page.getByText('Your literary profile is ready.').waitFor();
 const savedStatus=quoteWallResponse(saved.page,'status');
 await saved.page.reload();
 const {profile}=await (await savedStatus).json();
 assert.equal(profile.handle,'new_test_writer');
 assert.equal(profile.display_name,'Chosen Literary Name');
 assert.equal(profile.bio,'I read and write poetry.');
 await saved.page.locator('#qw-feed-panel').waitFor();
 assert.equal(await saved.form.isVisible(),false);
 // Production enables the account integration with this build marker.
 await saved.page.route('**/account/',async route=>{
  const response=await route.fetch();
  const body=(await response.text()).replace('</head>','<meta name="ak-quote-wall-beta" content="enabled"></head>');
  await route.fulfill({response,body});
 });
 await saved.page.goto('http://localhost:8080/account/');
 const accountHandle=saved.page.locator('#account-quote-handle');
 await accountHandle.waitFor();
 assert.equal(await accountHandle.inputValue(),'new_test_writer');
 await saved.page.waitForFunction(()=>document.querySelector('#nameInput')?.value==='Chosen Literary Name');
 await accountHandle.fill('@Edited_Test_Writer');
 await saved.page.locator('#nameInput').fill('Edited Account Name');
 const updated=quoteWallResponse(saved.page,'update_profile');
 await saved.page.getByRole('button',{name:'Save profile'}).click();
 assert.equal((await updated).status(),200);
 await saved.page.locator('#nameSaved').waitFor();
 await saved.page.getByRole('link',{name:'Open my writer profile'}).click();
 await saved.page.locator('#qw-profile-panel').waitFor();
 await saved.page.locator('#qw-stats').getByText('Edited Account Name · @edited_test_writer').waitFor();
 await saved.page.goto('http://localhost:8080/quote-wall/?handle=edited_test_writer');
 await saved.page.locator('#qw-writer-details').getByRole('heading',{name:'Edited Account Name'}).waitFor();
 assert.deepEqual(saved.errors,[],'Unexpected JavaScript errors during profile creation');
 await saved.context.close();

 const emailOnly=await openJoin(fixture.emailOnly);
 const emailHandle=await emailOnly.form.locator('#qw-handle').inputValue();
 const emailName=fixture.emailOnly.split('@')[0];
 assert.match(emailHandle,/^writer_[a-f0-9]{20}$/);
 assert.notEqual(emailHandle,assignedHandle);
 assert.equal(await emailOnly.form.locator('#qw-name').inputValue(),emailName);
 assert.equal(await emailOnly.form.locator('#qw-bio').inputValue(),'');
 await emailOnly.page.locator('[data-qw-close="qw-join"]').click();
 const readerCard=emailOnly.page.locator('#qw-feed .qw-feed-card[data-id="'+fixture.longId+'"]');
 await readerCard.scrollIntoViewIfNeeded();
 await readerCard.getByRole('button',{name:'Share or download'}).click();
 const [file]=await Promise.all([emailOnly.page.waitForEvent('download'),emailOnly.page.locator('#qw-download').click()]);
 assert.equal(file.suggestedFilename(),'quote-'+fixture.longId+'.txt');
 await emailOnly.page.locator('#qw-new').click();
 const emailJoined=quoteWallResponse(emailOnly.page,'join');
 await emailOnly.form.locator('#qw-consent').check();
 await emailOnly.form.getByRole('button',{name:'Create my literary profile'}).click();
 assert.equal((await emailJoined).status(),201);
 await emailOnly.page.getByText('Your literary profile is ready.').waitFor();
 const emailStatus=quoteWallResponse(emailOnly.page,'status');
 await emailOnly.page.reload();
 const emailProfile=(await (await emailStatus).json()).profile;
 assert.equal(emailProfile.handle,emailHandle);
 assert.equal(emailProfile.display_name,emailName);
 assert.equal(emailProfile.bio,'');
 assert.deepEqual(emailOnly.errors,[],'Unexpected JavaScript errors during one-step profile creation');
 await emailOnly.context.close();

 const context=await newMobileContext();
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
 // Enable the production bell integration only on this page. The earlier routes
 // still verify the default build, and academic notification fixtures stay local.
 await page.route(/\/quote-wall\/(?:\?.*)?$/,async route=>{
  const response=await route.fetch();
  const body=(await response.text()).replace('</head>','<meta name="ak-quote-wall-beta" content="enabled"></head>');
  await route.fulfill({response,body});
 });
 await page.route('**/storage/v1/object/public/avatars/**',route=>route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="green"/></svg>'}));
 await page.route('**/rest/v1/notifications?*',route=>route.fulfill({json:[{id:'fixture-notice',title:'Academic notice',created_at:'2026-12-07T16:00:00Z'}]}));
 await page.route('**/rest/v1/notification_reads*',route=>route.request().method()==='POST'?route.fulfill({status:201,body:''}):route.fulfill({json:[]}));
 await page.goto('http://localhost:8080/quote-wall/');
 await page.waitForFunction(()=>window.akAuth?.configured===true||!!window.akAuth?.configured);
 const result=await page.evaluate(async ({email,password})=>{const r=await window.akAuth.client.auth.signInWithPassword({email,password});return r.error?.message||null;},fixture);
 assert.equal(result,null);
 const viewFor=(revisit)=>page.waitForResponse(response=>{
  if(!response.url().includes('/functions/v1/quote-wall')||response.request().method()!=='POST')return false;
  const body=response.request().postDataJSON();
  return body.action==='view'&&body.id===fixture.longId&&Boolean(body.impressionId)===revisit;
 });
 const firstView=viewFor(false);
 let countedViewRequests=0;
 page.on('request',request=>{
  if(!request.url().includes('/functions/v1/quote-wall')||request.method()!=='POST')return;
  const body=request.postDataJSON();
  if(body.action==='view'&&body.id===fixture.longId)countedViewRequests++;
 });
 await page.reload();
 try{await page.locator('#qw-feed-panel').waitFor({state:'visible',timeout:15000});}catch(e){console.log('Feed boot status:',await page.locator('#qw-service-status').textContent());console.log('Browser errors:',JSON.stringify(errors));console.log('Auth state:',await page.evaluate(async()=>({configured:!!window.akAuth?.configured,signedIn:!!(await window.akAuth?.session?.())})));throw e;}
 await page.waitForFunction(()=>document.querySelectorAll('#qw-feed .qw-feed-card').length>=2);
 assert.deepEqual(await page.locator('.app-tabs a').evaluateAll(a=>a.map(n=>n.dataset.tab)),['home','feed','notes','quizzes','dashboard']);
 assert.equal(await page.locator('.app-tabs a[data-tab=feed]').getAttribute('aria-current'),'page');
 assert.ok(await page.locator('.site-header').isVisible());
 assert.ok(await page.locator('#qw-new').isVisible());
 const card=page.locator('#qw-feed .qw-feed-card[data-id="'+fixture.longId+'"]');
 await card.scrollIntoViewIfNeeded();
 const firstCount=(await (await firstView).json()).views;
 await page.waitForFunction(({id,firstCount})=>Number(document.querySelector('[data-id="'+id+'"] .qw-view-count')?.textContent)===firstCount,{id:fixture.longId,firstCount});
 await page.waitForTimeout(1150);
 assert.equal(countedViewRequests,1,'An idle visible quote must not send another view');
 const nextCard=page.locator('#qw-feed .qw-feed-card[data-id="'+fixture.shortId+'"]');
 await nextCard.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}));
 await page.waitForFunction(id=>{
  const box=document.querySelector('[data-id="'+id+'"]').getBoundingClientRect();
  const feed=document.querySelector('#qw-feed').getBoundingClientRect();
  return box.bottom<=feed.top+5||box.top>=feed.bottom-5;
 },fixture.longId);
 const revisit=viewFor(true);
 await card.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}));
 assert.equal((await (await revisit).json()).views,firstCount+1);
 assert.equal(countedViewRequests,2,'A genuine revisit adds one view');
 await card.getByRole('button',{name:'Read Full',exact:true}).click();
 await page.locator('#qw-read-dialog').waitFor({state:'visible'});
 assert.ok((await page.locator('#qw-read-text').textContent()).includes('word70'));
 await page.locator('#qw-read-close').click();
 const rail=await card.locator('.qw-rail').boundingBox(),bottom=await card.locator('.qw-bottom').boundingBox(),header=await page.locator('.site-header').boundingBox(),nav=await page.locator('.app-tabs').boundingBox();
 const share=await card.getByRole('button',{name:'Share or download'}).boundingBox();
 const eye=await card.locator('.qw-eye').boundingBox();
 assert.ok(rail&&bottom&&header&&nav);
 assert.ok(rail.x>250&&share&&eye);
 const railGap=await card.locator('.qw-rail').evaluate(node=>parseFloat(getComputedStyle(node).rowGap));
 assert.ok(Math.abs(eye.y-(share.y+share.height)-railGap)<=1,'Views and the share button must use the same gap as the other actions');
 assert.ok(Math.abs(eye.y+eye.height/2-(bottom.y+bottom.height/2))<=3,'Views must sit beside the comment strip');
 assert.equal(await card.locator('.qw-writer-name').textContent(),'writer_a','Only the display name should appear on quote cards');
 assert.match(await card.locator('img.qw-avatar').getAttribute('src'),/\/storage\/v1\/object\/public\/avatars\//);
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
 assert.ok(await page.locator('#qw-discussion-list img.qw-mini-avatar[src$="/assets/avatars/a2.svg"]').count());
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
 const menu=page.locator('#qw-menu');
 await menu.click();
 await page.locator('[data-qw-open="qw-explore"]').click();
 await page.locator('#qw-search').fill('writer_a');
 await page.locator('#qw-search-form button[type="submit"]').click();
 await page.locator('#qw-search-results').getByText('writer_a · @writer_a').waitFor();
 assert.equal(await page.locator('[data-qw-open="qw-activity"],[data-qw-open="qw-profile-panel"]').count(),0);
 await page.locator('.homebar-bell').click();
 await page.getByText('Academic notice',{exact:true}).waitFor();
 await page.getByRole('link',{name:'Quote Wall activity (1 new)'}).click();
 assert.equal(await page.locator('#qw-explore').isVisible(),false,'Writer Search must close when opening Notifications');
 const markRead=page.locator('#qw-mark-read');
 await page.waitForFunction(()=>document.querySelector('#qw-unread')?.textContent==='(1 unread)');
 await markRead.click();
 await page.waitForFunction(()=>document.querySelector('#qw-unread')?.textContent==='');
 assert.equal(await markRead.isDisabled(),true,'Mark all shown as read must stay disabled after the final notification is read');
 await page.locator('#qw-activity-refresh').click();
 assert.equal(await markRead.isDisabled(),true,'Refreshing read notifications must keep the action disabled');
 assert.deepEqual(errors,[],'Unexpected browser JS errors');
 console.log('Built mobile frontend, real local login, profile creation, navigation, rail, reading, comment, star, repost, publishing, revisit views, account pictures and shared bell assertions passed.');
} finally {await browser.close();}
