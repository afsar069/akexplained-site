import {validateText,validateAuthorCredit,countWords,DISPLAY_LIMITS,excerpt} from './quote-wall-rules.mjs?v=3';
const el=id=>document.getElementById(id),status=el('qw-service-status');
let session=null,cursor=null,requestId=null,requestSignature=null,loading=false,joined=false,joinTerms=null,mode='all',discussionPost=null,parentId=null,critiqueOffset=null,critiqueRetry=null;
let publisher=null;
const signedIn=()=>!!session?.access_token;
function askLogin(id,workPath){
 const dialog=el('qw-signin');
 const url=new URL(workPath||location.href,location.origin);
 if(id){url.searchParams.set('post',id);}
 el('qw-signin-link').href='/login/?next='+encodeURIComponent(url.pathname+url.search);
 if(!dialog.open)dialog.showModal();
}
const say=s=>{status.textContent=s;};
const show=(id,yes)=>{el(id).hidden=!yes;};
function element(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
async function call(action,args={}){
 const current=await window.akAuth?.session?.();
 if(current?.user?.id!==session?.user?.id){location.reload();throw Error('Account changed.');}
 session=current;
 if(!signedIn()){
  if(!['feed','get_post','critiques','profile','writer_posts','find_writers'].includes(action)){
   askLogin(args.postId||args.id||discussionPost);throw Error('Please sign in to continue.');
  }
  const response=await fetch('/api/publisher',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'wall',query:{action,...args}}),cache:'no-store'});
  const data=await response.json().catch(()=>null);
  if(!response.ok||!data)throw Error(data?.error||'Public reading is temporarily unavailable.');
  return data;
 }
 if(action==='public_settings'||action==='public_consent'||(action==='feed'&&['quote','poem'].includes(args.category))){
  const response=await fetch('/api/publisher',{method:'POST',headers:{Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},body:JSON.stringify({action:'writer',query:{action,...args}}),cache:'no-store'});
  const data=await response.json().catch(()=>null);
  if(!response.ok||!data)throw Error(data?.error||'Reading is temporarily unavailable.');
  return data;
 }
 const cfg=window.AK_SUPABASE;
 const r=await fetch(cfg.url.replace(/\/+$/,'')+'/functions/v1/quote-wall',{method:'POST',headers:{Authorization:'Bearer '+session.access_token,apikey:cfg.publishableKey,'Content-Type':'application/json'},body:JSON.stringify({action,...args}),cache:'no-store'});
 let data;try{data=await r.json();}catch{throw Error('Quote Wall is not available yet.');}
 if(!r.ok)throw Error(data.error||'Quote Wall is not available yet.');return data;
}
async function run(button,fn){button.disabled=true;try{await fn();}catch(e){say(e.message||'Something went wrong.');}finally{button.disabled=false;}}

function actionButton(label,fn){const b=element('button',label);b.type='button';b.onclick=()=>run(b,fn.bind(null,b));return b;}
async function report(type,id,userId){
 const reason=window.prompt('Report reason: abuse, spam, copyright, privacy or other','other');
 if(reason===null)return;if(!['abuse','spam','copyright','privacy','other'].includes(reason))throw Error('Choose a listed reason.');
 await call('report',{targetType:type,id,userId,reason});say('Report submitted.');
}
const icons={
 star:'<path d="m12 2.8 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9Z"/>',
 comment:'<path d="M21 11.5a9 9 0 0 1-9.5 9L3 22l2-6a9 9 0 1 1 16-4.5Z"/>',
 repost:'<path d="m17 2 4 4-4 4M3 10V8a2 2 0 0 1 2-2h16M7 22l-4-4 4-4m14 0v2a2 2 0 0 1-2 2H3"/>',
 share:'<path d="M12 15V2m-5 5 5-5 5 5M5 12H3v10h18V12h-2"/>',
 eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'
};
function iconNode(name){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.7');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.innerHTML=icons[name];return svg;}
const fmt=n=>String(n??0);
function railButton(name,label,count,fn){const b=actionButton('',fn);b.className='qw-rail-button';b.setAttribute('aria-label',label);b.title=label;b.append(iconNode(name));if(count!==null)b.append(element('span',fmt(count),'qw-number'));return b;}
function updateSocial(id,s){if(!s)return;for(const card of document.querySelectorAll('.qw-feed-card')){if(card.dataset.id!==id)continue;const star=card.querySelector('[data-action=star]'),comment=card.querySelector('[data-action=comment]'),repost=card.querySelector('[data-action=repost]');star.querySelector('.qw-number').textContent=fmt(s.stars);star.setAttribute('aria-pressed',String(!!s.starred));comment.querySelector('.qw-number').textContent=fmt(s.critiques);repost.querySelector('.qw-number').textContent=fmt(s.reposts);repost.setAttribute('aria-pressed',String(['pending','approved'].includes(s.repost_status)));card.querySelector('.qw-view-count').textContent=fmt(s.views);paintLatest(card.querySelector('.qw-latest'),s.latest_comment);}}
function picture(person,small=false){
 const image=element('img',undefined,small?'qw-mini-avatar':'qw-avatar');
 image.alt='';image.decoding='async';
 const auth=window.akAuth;
 if(!auth?.avatarUrl||!auth?.pictureUrl){image.src='/assets/logo.png';return image;}
 const fallback=auth.avatarUrl(person.avatar_id);
 image.src=auth.pictureUrl(person.photo_path,person.avatar_id);
 image.addEventListener('error',()=>{image.src=fallback;},{once:true});
 return image;
}
function paintLatest(row,c){row.replaceChildren();if(!c){row.append(element('span','Be the first to comment.','qw-comment-line'));return;}row.append(picture(c,true),element('span',c.display_name+': '+c.body.replace(/\s+/g,' '),'qw-comment-line'));}
async function openDiscussion(p){discussionPost=p.id;parentId=null;critiqueRetry=null;el('qw-critique-text').value='';paintDiscussion();show('qw-discussion',true);await loadCritiques(true);}
let sharePost=null;
function creditName(post){return post.author_credit||post.display_name;}
function openShare(p){sharePost=p;el('qw-share-dialog').showModal();}
el('qw-share-close').onclick=()=>el('qw-share-dialog').close();
el('qw-share-link').onclick=()=>run(el('qw-share-link'),async()=>{if(!sharePost)return;const url=new URL(publisher?'/publish-with-us/':'/quote-wall/',location.origin);url.searchParams.set('post',sharePost.id);if(navigator.share)await navigator.share({title:'Quote Wall',text:creditName(sharePost),url:url.href});else await navigator.clipboard.writeText(url.href);el('qw-share-dialog').close();});
el('qw-download').onclick=()=>{if(!sharePost)return;const blob=new Blob([sharePost.text+'\n\n— '+creditName(sharePost)+'\nAK Explained · Quote Wall'],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=element('a');a.href=url;a.download='quote-'+sharePost.id+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);el('qw-share-dialog').close();};
el('qw-read-close').onclick=()=>el('qw-read-dialog').close();
function socialBar(p){
 const row=element('div',undefined,'qw-rail'),s=p.social||{},own=signedIn()&&p.author_id===session.user.id;
 const star=railButton('star','Star',s.stars,async b=>{const d=await call('star',{id:p.id,enabled:b.getAttribute('aria-pressed')!=='true'});updateSocial(p.id,d.social);});
 star.dataset.action='star';star.setAttribute('aria-pressed',String(!!s.starred));star.disabled=own;
 const comment=railButton('comment','Comments',s.critiques,()=>openDiscussion(p));comment.dataset.action='comment';
 const repost=railButton('repost','Repost',s.reposts,async b=>{const on=b.getAttribute('aria-pressed')!=='true';const d=await call('repost',{id:p.id,enabled:on,text:''});updateSocial(p.id,d.social);});
 repost.dataset.action='repost';repost.setAttribute('aria-pressed',String(['pending','approved'].includes(s.repost_status)));repost.disabled=own;
 const share=railButton('share','Share or download',null,()=>openShare(p));
 row.append(star,comment,repost,share);return row;
}
function authorBar(p){const a=element('div',undefined,'qw-author-bar'),who=actionButton('',()=>openWriter(p.author_id,p.author_id?null:p.handle));who.className='qw-writer-button';who.append(picture(p),element('span',p.display_name,'qw-writer-name'));a.append(who);if(!signedIn()||p.author_id!==session.user.id){let following=!!p.social?.following;const f=actionButton(following?'Following':'+ Follow',async b=>{if(!signedIn())return askLogin(p.id);const d=await call('follow',{userId:p.author_id,enabled:!following});following=d.following;b.textContent=following?'Following':'+ Follow';});f.className='qw-follow';a.append(f);}const more=actionButton('⋯',async()=>{if(!signedIn())return askLogin(p.id);const choice=window.prompt('Type report or block','report');if(choice==='report')await report('post',p.id);else if(choice==='block'&&p.author_id!==session?.user?.id&&window.confirm('Block this writer?')){await call('block',{userId:p.author_id,enabled:true});closeWriter();show('qw-single-post',false);show('qw-discussion',false);discussionPost=null;await loadFeed(true);}});more.className='qw-post-more';more.setAttribute('aria-label','Report or block');a.append(more);return a;}
function paintDiscussion(){
 const input=el('qw-critique-text'),n=countWords(input.value);
 el('qw-discussion-label').textContent=parentId?'Write a reply':'Write a comment';
 el('qw-critique-count').textContent=n+' / 100 words';
 show('qw-cancel-reply',!!parentId);
}
async function loadCritiques(reset){
 if(!discussionPost)return;if(reset){critiqueOffset=0;el('qw-discussion-list').replaceChildren();}
 const d=await call('critiques',{id:discussionPost,offset:critiqueOffset});
 for(const c of d.items){
  const item=element('article',undefined,'qw-review');if(c.parent_id)item.classList.add('qw-reply');
  const head=element('div',undefined,'qw-comment-author');head.append(picture(c,true),element('strong',c.display_name+(c.parent_id?' · Reply':'')));const body=element('p',excerpt(c.body,DISPLAY_LIMITS.comment),'qw-review-text');item.append(head,body);if(countWords(c.body)>DISPLAY_LIMITS.comment){let open=false;item.append(actionButton('Read more',async b=>{open=!open;body.textContent=open?c.body:excerpt(c.body,DISPLAY_LIMITS.comment);b.textContent=open?'Read less':'Read more';}));}
  if(signedIn()&&c.author_id!==session.user.id){let starred=c.starred;item.append(actionButton((starred?'★ ':'☆ ')+c.stars,async()=>{await call('critique_star',{id:c.id,enabled:!starred});await loadCritiques(true);}));}
  if(!c.parent_id)item.append(actionButton('Reply',async()=>{if(!signedIn())return askLogin(discussionPost);parentId=c.id;paintDiscussion();el('qw-critique-text').focus();}));
  if(signedIn())item.append(actionButton('Report',()=>report('critique',c.id)));el('qw-discussion-list').append(item);
 }
 if(!el('qw-discussion-list').childElementCount)el('qw-discussion-list').append(element('p','No comments yet.'));
 critiqueOffset=d.next;show('qw-critique-more',critiqueOffset!==null);
}
async function loadProfile(){
 const d=await call('profile');const stats=el('qw-stats');stats.replaceChildren(writerName(d.writer,'strong',true),element('p',d.writer.bio||''));
 const grid=element('div',undefined,'qw-stats-grid');
 for(const [key,label] of Object.entries({posts:'Posts',stars:'Stars received',followers:'Followers',following:'Following',critiques:'Critiques',reposts:'Reposts'})){const cell=element('div');cell.append(element('strong',String(d.stats[key])),element('span',label));grid.append(cell);}stats.append(grid);
 const r=await call('wall_reposts');const wall=el('qw-reposts');wall.replaceChildren();for(const entry of r.items){const item=element('article',undefined,'qw-review');item.append(element('p','Reposted from '+entry.post.display_name+' · '+entry.status),element('p',entry.thoughts,'qw-review-text'),element('p',entry.post.text,'qw-review-text'),byline(creditName(entry.post)),actionButton('Remove repost',async()=>{await call('repost',{id:entry.post.id,enabled:false});await loadProfile();}));wall.append(item);}if(!r.items.length)wall.append(element('p','No reposts yet.'));
 const blocks=await call('blocked_users');const list=el('qw-blocked');list.replaceChildren();for(const a of blocks.items){const item=element('p','Blocked account');item.append(' ',actionButton('Unblock',async()=>{await call('block',{userId:a.blocked_id,enabled:false});await loadProfile();await loadFeed(true);}));list.append(item);}if(!blocks.items.length)list.append(element('p','No blocked accounts.'));
}
async function loadSocialQueue(){
 const d=await call('social_queue'),q=el('qw-social-queue');q.replaceChildren();
 for(const [type,rows] of [['critique',d.critiques],['repost',d.reposts]])for(const x of rows){
  const item=element('article',undefined,'qw-review');item.append(element('p',type==='repost'?'Repost thoughts':x.parent_id?'Reply':'Critique'),element('p',x.body??x.thoughts,'qw-review-text'));
  for(const decision of ['approved','rejected'])item.append(actionButton(decision==='approved'?'Approve':'Reject',async()=>{await call('social_review',{targetType:type,id:x.id??x.post_id,userId:x.user_id,decision});await loadSocialQueue();}));q.append(item);
 }if(!q.childElementCount)q.append(element('p','No pending social content.'));
 const d2=await call('reports_queue'),rq=el('qw-report-queue');rq.replaceChildren();for(const x of d2.items){const item=element('article',undefined,'qw-review');item.append(element('p',x.reason+' · '+(x.post_id?'Post':x.critique_id?'Critique':x.reported_user_id?'Writer':'Repost')),element('p',x.details||'No additional details'),element('p','Target: '+(x.post_id??x.critique_id??x.reported_user_id??x.repost_post_id)));
  item.append(actionButton('Remove content / suspend writer',async()=>{if(!window.confirm('Apply this moderation action?'))return;await call('resolve_report',{id:x.id,decision:'resolved'});await loadSocialQueue();}),actionButton('Dismiss',async()=>{await call('resolve_report',{id:x.id,decision:'dismissed'});await loadSocialQueue();}));rq.append(item);}
 if(!rq.childElementCount)rq.append(element('p','No open reports.'));
}
el('qw-critique-text').addEventListener('input',paintDiscussion);
el('qw-close-discussion').onclick=()=>{discussionPost=null;parentId=null;show('qw-discussion',false);};
el('qw-cancel-reply').onclick=()=>{parentId=null;paintDiscussion();};
el('qw-critique-more').onclick=()=>run(el('qw-critique-more'),()=>loadCritiques(false));
el('qw-send-critique').onclick=()=>run(el('qw-send-critique'),async()=>{
 if(!signedIn())return askLogin(discussionPost);if(!discussionPost)throw Error('Open a discussion first.');const v=validateText(parentId?'reply':'critique',el('qw-critique-text').value);if(!v.ok)throw Error(v.error);
 const sig=JSON.stringify([discussionPost,parentId,v.text]);if(critiqueRetry?.sig!==sig)critiqueRetry={sig,id:crypto.randomUUID()};
 const post=discussionPost;const d=await call('add_critique',{id:critiqueRetry.id,postId:post,parentId,text:v.text});critiqueRetry=null;el('qw-critique-text').value='';parentId=null;paintDiscussion();updateSocial(post,d.social);await loadCritiques(true);say(d.status==='approved'?'Comment published.':'Comment unavailable.');
});
el('qw-profile-refresh').onclick=()=>run(el('qw-profile-refresh'),loadProfile);


let writerTarget=null,writerTab='posts',writerPage=null,writerGeneration=0,searchQuery='',searchOffset=null,activityThrough=null;
const markReadButton=el('qw-mark-read');
let markingActivity=false;
function formatStats(d){
 const box=element('div',undefined,'qw-stats-grid');
 for(const [key,label] of Object.entries({posts:'Posts',stars:'Stars received',followers:'Followers',following:'Following',critiques:'Critiques',reposts:'Reposts'})){
  const cell=element('div');cell.append(element('strong',String(d[key]??0)),element('span',label));box.append(cell);
 }return box;
}
function writerName(writer,tag,withHandle=false){
 const line=element(tag,undefined,'qw-picture-name');
 const label=withHandle&&writer.handle?writer.display_name+' · @'+writer.handle:writer.display_name;
 line.append(picture(writer,true),element('span',label));
 return line;
}
function writerRow(w){
 const row=element('div',undefined,'qw-review qw-writer-row');row.append(writerName(w,'strong',true));
 if(w.handle)row.append(actionButton(el('mp-wall')?'View profile':'View wall',()=>openWriter(w.user_id,w.user_id?null:w.handle)));
 return row;
}
async function openWriter(target,handle,tab='posts'){
 if(el('mp-wall')&&!signedIn()&&handle)return location.assign('/profile/'+encodeURIComponent(handle)+'/');
 const generation=++writerGeneration;
 writerTab=signedIn()&&['followers','following'].includes(tab)?tab:'posts';
 writerPage=null;
 const d=await call('profile',handle?{handle}:{userId:target});if(generation!==writerGeneration)return;
 target=d.writer.user_id||d.writer.handle;writerTarget=target;
 const detail=el('qw-writer-details');detail.replaceChildren(writerName(d.writer,'h3'),element('p','@'+d.writer.handle),element('p',d.writer.bio||''),formatStats(d.stats||{}));
 if(!signedIn()){
  detail.querySelector('.qw-stats-grid')?.remove();
  detail.append(actionButton('Follow',()=>askLogin()));
 }else if(target!==session?.user?.id){
  let following=d.following;detail.append(actionButton(following?'Unfollow':'Follow',async b=>{const r=await call('follow',{userId:target,enabled:!following});if(!b.isConnected||target!==writerTarget)return;
   if(d.stats&&!!following!==r.following){
    d.stats.followers=Math.max(0,Number(d.stats.followers||0)+(r.following?1:-1));
    detail.querySelector('.qw-stats-grid')?.replaceWith(formatStats(d.stats));
   }
   following=r.following;b.textContent=following?'Unfollow':'Follow';
   if(writerTab==='followers')await loadWriterTab(true);
   if(joined&&!el('qw-profile-panel').hidden)await loadProfile();}),actionButton('Report writer',()=>report('user',target)),actionButton('Block writer',async()=>{if(!window.confirm('Block this writer?'))return;await call('block',{userId:target,enabled:true});closeWriter();await loadFeed(true);if(joined&&!el('qw-profile-panel').hidden)await loadProfile();}));
 }
 // Keep member reporting and blocking here. Link to the public page only after consent.
 if(signedIn()&&el('mp-wall')){
  const handle=d.writer.handle;
  // Tab loads also increment writerGeneration. Tie this reply to its own mounted details.
  const summary=element('div',undefined,'mp-profile-summary');
  detail.append(summary);
  import('./publisher-common.mjs').then(({api})=>api('profile_page',{handle,summary:true}))
   .then(data=>{
    if(!summary.isConnected||writerTarget!==target||data.writer?.handle!==handle)return;
    for(const [key,label] of [['english','English Literature'],['world','World Literature']]){
     const level=data.writer.levels?.[key];
     if(level)summary.append(element('span',label+' · '+level));
    }
    const link=element('a','View public profile');link.href='/profile/'+encodeURIComponent(handle)+'/';
    summary.append(link);
   }).catch(()=>{ /* Private or unavailable. Keep the member actions. */ });
 }
 const share=actionButton('Copy wall link',async()=>{
  const u=new URL('/profile/'+encodeURIComponent(d.writer.handle)+'/',location.origin);
  if(signedIn()){
   u.pathname='/publish-with-us/';
   u.searchParams.set('handle',d.writer.handle);
  }
  await navigator.clipboard.writeText(u.href);say('Wall link copied.');
 });detail.append(share);
 show('qw-writer',true);await loadWriterTab(true);el('qw-writer').scrollIntoView({block:'start'});
}
function closeWriter(){writerGeneration++;writerTarget=null;show('qw-writer',false);}
async function loadWriterTab(reset){
 if(!writerTarget)return;
 const target=writerTarget,tab=writerTab,generation=++writerGeneration,content=el('qw-writer-content');
 if(reset){writerPage=null;content.replaceChildren();}
 for(const [id,t] of [['qw-writer-post-tab','posts'],['qw-writer-repost-tab','reposts'],['qw-writer-followers-tab','followers'],['qw-writer-following-tab','following']])el(id).setAttribute('aria-pressed',String(t===tab));
 let d;
 if(tab==='posts')d=await call('writer_posts',{...(signedIn()?{userId:target}:{handle:target}),cursor:writerPage});
 else if(tab==='reposts')d=await call('wall_reposts',{userId:target});
 else d=await call('network',{userId:target,kind:tab,offset:writerPage??0});
 if(generation!==writerGeneration||target!==writerTarget||tab!==writerTab)return;
 for(const item of d.items){
  if(tab==='posts')content.append(postCard(item));
  else if(tab==='reposts'){const row=element('article',undefined,'qw-review');row.append(element('p','Reposted from '+item.post.display_name+(item.status==='pending'?' · Pending':'')),element('p',item.thoughts,'qw-review-text'),element('p',item.post.text,'qw-review-text'),byline(creditName(item.post)),actionButton('Open original',async()=>openSingle(item.post.id)));if(item.status==='approved'&&target!==session?.user?.id)row.append(actionButton('Report repost',()=>report('repost',item.post.id,target)));content.append(row);}
  else content.append(writerRow(item));
 }
 if(!content.childElementCount){
  const empty={followers:'No visible followers yet.',following:'No visible accounts followed yet.'};
  content.append(element('p',empty[tab]||'Nothing here yet.'));
 }
 writerPage=d.next??null;show('qw-writer-more',writerPage!==null&&tab!=='reposts');
}
async function openSingle(id){const d=await call('get_post',{id});el('qw-single-content').replaceChildren(postCard(d.post));show('qw-single-post',true);el('qw-single-post').scrollIntoView({block:'start'});}
async function searchWriters(reset){
 if(reset){searchQuery=el('qw-search').value.trim();searchOffset=0;el('qw-search-results').replaceChildren();}
 const q=searchQuery,offset=searchOffset,d=await call('find_writers',{query:q,offset});if(q!==searchQuery)return;
 for(const item of d.items)el('qw-search-results').append(writerRow(item));
 if(!el('qw-search-results').childElementCount)el('qw-search-results').append(element('p','No matching writers.'));
 searchOffset=d.next;show('qw-search-more',searchOffset!==null);
}
const activityText={follow:'started following you',star:'gave your post a star',critique:'wrote a critique on your post',reply:'replied to your critique',critique_star:'gave your critique a star',repost:'reposted your writing'};
async function loadActivity(){
 const d=await call('activity'),list=el('qw-activity-list');list.replaceChildren();
 activityThrough=d.unread?d.through:null;
 el('qw-unread').textContent=d.unread?'('+d.unread+' unread)':'';
 document.dispatchEvent(new CustomEvent('ak:quote-wall-activity',{detail:{unread:d.unread,hasActivity:d.items.length>0}}));
 markReadButton.disabled=markingActivity||!activityThrough;
 for(const a of d.items){
  const row=element('article',undefined,'qw-review'+(a.is_unread?' qw-unread':''));
  const line=element('p',undefined,'qw-picture-name');
  line.append(picture(a,true),element('span',a.display_name+' '+(activityText[a.kind]||'interacted with your wall')));
  row.append(line,element('small',new Date(a.happened_at).toLocaleString()));
  if(a.handle)row.append(actionButton('View writer',()=>openWriter(a.actor_id)));
  if(a.post_id)row.append(actionButton('View post',()=>openSingle(a.post_id)));
  list.append(row);
 }
 if(!d.items.length)list.append(element('p','No recent activity.'));
 if(activityThrough&&!markingActivity&&!el('qw-activity').hidden)await markReadButton.onclick();
}
el('qw-writer-close').onclick=closeWriter;
el('qw-single-close').onclick=()=>show('qw-single-post',false);
el('qw-open-own-wall').onclick=()=>run(el('qw-open-own-wall'),()=>openWriter(session.user.id));
for(const [id,t] of [['qw-writer-post-tab','posts'],['qw-writer-repost-tab','reposts'],['qw-writer-followers-tab','followers'],['qw-writer-following-tab','following']])el(id).onclick=()=>run(el(id),async()=>{writerTab=t;await loadWriterTab(true);});
el('qw-writer-more').onclick=()=>run(el('qw-writer-more'),()=>loadWriterTab(false));
el('qw-search-form').onsubmit=e=>{e.preventDefault();const b=el('qw-search-form').querySelector('button');run(b,()=>searchWriters(true));};
el('qw-search-more').onclick=()=>run(el('qw-search-more'),()=>searchWriters(false));
el('qw-activity-refresh').onclick=()=>run(el('qw-activity-refresh'),loadActivity);
markReadButton.onclick=async()=>{
 const through=activityThrough;
 if(!through||markingActivity)return;
 markingActivity=true;
 await run(markReadButton,async()=>{
  await call('mark_activity',{through});
  await loadActivity();
 });
 markingActivity=false;
 markReadButton.disabled=!activityThrough;
};

const viewTimers=new Map(),viewsByCard=new WeakMap(),firstViews=new Set();
function visibleSurface(card){
 const cover=document.querySelector('.quote-wall-page dialog[open], .qw-sheet:not([hidden])');
 return !document.hidden&&(!cover||cover.contains(card));
}
function scrollPosition(card){
 const scrollArea=card.closest('#qw-feed,.qw-sheet');
 return window.scrollY+(scrollArea?.scrollTop??0);
}
const viewer=new IntersectionObserver(entries=>{
 for(const entry of entries){
  const card=entry.target,id=card.dataset.id;
  clearTimeout(viewTimers.get(card));viewTimers.delete(card);
  if(!card.isConnected||!visibleSurface(card))continue;
  let state=viewsByCard.get(card);
  if(!state){state={shownAt:null,away:false};viewsByCard.set(card,state);}
  if(entry.intersectionRatio<=.15&&state.shownAt!==null&&scrollPosition(card)!==state.shownAt)state.away=true;
  if(entry.intersectionRatio<.65)continue;
  if(!state.away&&firstViews.has(id)){
   if(state.shownAt===null)state.shownAt=scrollPosition(card);
   continue;
  }
  const timer=setTimeout(async()=>{
   viewTimers.delete(card);
   if(!card.isConnected||!visibleSurface(card))return;
   if(!state.away&&firstViews.has(id)){state.shownAt=scrollPosition(card);return;}
   const impressionId=state.away?crypto.randomUUID():undefined;
   state.away=false;state.shownAt=scrollPosition(card);firstViews.add(id);
   try{
    const result=await call('view',{id,impressionId});
    for(const shown of document.querySelectorAll('.qw-feed-card')){
     if(shown.dataset.id!==id)continue;
     const count=shown.querySelector('.qw-view-count');
     count.textContent=fmt(Math.max(Number(count.textContent)||0,result.views));
    }
   }catch{if(!impressionId)firstViews.delete(id);}
  },900);
  viewTimers.set(card,timer);
 }
},{threshold:[.15,.65]});
function byline(name){return element('p','— '+name,'qw-byline');}
function postCard(p){
 const card=element('article',undefined,'qw-post qw-feed-card');card.dataset.theme=String(p.theme);card.dataset.id=p.id;
 const content=element('div',undefined,'qw-reading');content.append(element('span',p.category==='poem'?'SHORT POEM':'QUOTE','qw-type'),element('div','“','qw-mark'));
 const body=element(p.category==='poem'?'div':'blockquote',excerpt(p.text,DISPLAY_LIMITS.post),'qw-post-text');
 content.append(body,byline(creditName(p)));
 if(countWords(p.text)>DISPLAY_LIMITS.post)content.append(actionButton('Read Full',async()=>{
  const dialog=el('qw-read-dialog');
  dialog.dataset.theme=String(p.theme);
  el('qw-read-author').textContent='— '+creditName(p);
  el('qw-read-text').textContent=p.text;
  dialog.showModal();
 }));
 const bottom=element('div',undefined,'qw-bottom'),latest=actionButton('',()=>openDiscussion(p));latest.className='qw-latest';latest.setAttribute('aria-label','Open latest comment');paintLatest(latest,p.social?.latest_comment);const eye=element('span',undefined,'qw-eye');eye.setAttribute('aria-label','Views');eye.append(iconNode('eye'),element('span',fmt(p.social?.views),'qw-view-count'));bottom.append(latest);
 const rail=socialBar(p);rail.append(eye);
 card.append(authorBar(p),content,rail,bottom);
 if(signedIn()&&p.author_id!==session.user.id)viewer.observe(card);
 publisher?.decorate(p,card);
 return card;
}
async function loadFeed(reset=false){
 if(publisher)return publisher.load(reset);
 if(loading)return;loading=true;try{
  if(reset){cursor=null;for(const card of el('qw-feed').querySelectorAll('.qw-feed-card')){viewer.unobserve(card);clearTimeout(viewTimers.get(card));viewTimers.delete(card);}el('qw-feed').replaceChildren();}
  const d=await call('feed',{cursor,mode});for(const p of d.items)el('qw-feed').append(postCard(p));
  cursor=d.next;show('qw-more',!!cursor);
  if(!el('qw-feed').childElementCount)el('qw-feed').append(element('p','No approved posts yet.','qw-empty'));
 }finally{loading=false;}
}
async function loadMine(){
 const d=await call('my_posts');const list=el('qw-mine');list.replaceChildren();
 for(const p of d.items){const li=element('li',(p.category==='poem'?'Short Poem':'Quote')+' · '+p.word_count+' words · '+p.status);if(p.status!=='removed'){const b=element('button','Remove');b.type='button';b.onclick=()=>run(b,async()=>{if(!window.confirm('Remove this post?'))return;await call('remove_post',{id:p.id});await loadMine();await loadFeed(true);});li.append(' ',b);}list.append(li);}
 if(!d.items.length)list.append(element('li','No submissions yet.'));
}
async function loadQueue(){
 const d=await call('moderation_queue');const q=el('qw-queue');q.replaceChildren();for(const p of d.items){const row=element('article',undefined,'qw-review');row.append(element('p',p.category+' · '+p.word_count+' words'),element('p',p.text,'qw-review-text'));if(p.author_credit)row.append(byline(p.author_credit));for(const decision of ['approved','rejected']){const b=element('button',decision==='approved'?'Approve':'Reject');b.type='button';b.onclick=()=>run(b,async()=>{await call('review',{id:p.id,decision});await loadQueue();if(joined)await loadFeed(true);});row.append(b);}q.append(row);}if(!d.items.length)q.append(element('p','No pending posts.'));
}
const joinForm=el('qw-join-form'),joinFields=el('qw-join-fields'),joinConsent=el('qw-consent');
const joinError=el('qw-join-error'),joinProgress=el('qw-join-progress'),joinButton=el('qw-join-btn');
function clearJoinError(){
 joinForm.querySelector('[aria-invalid="true"]')?.removeAttribute('aria-invalid');
 joinError.textContent='';
}
function showJoinError(message,field){
 if(field){
  field.setAttribute('aria-invalid','true');
  field.closest('.qw-join-field').append(joinError);
 }else joinProgress.before(joinError);
 joinError.textContent=message;
 field?.focus();
}
joinForm.addEventListener('input',clearJoinError);
joinConsent.onchange=()=>{joinButton.disabled=!joinConsent.checked;};
joinForm.onsubmit=event=>{event.preventDefault();return submitJoin(joinTerms);};
async function prepareJoin(user){
 const auth=window.akAuth;
 const [digest,savedName]=await Promise.all([
  crypto.subtle.digest('SHA-256',new TextEncoder().encode('quote-wall:'+user.id)),
  auth.client.from('profiles').select('display_name').eq('id',user.id).maybeSingle()
   .then(({data})=>data?.display_name?.trim(),()=>undefined)
 ]);
 const handleSuffix=Array.from(new Uint8Array(digest).slice(0,10),byte=>byte.toString(16).padStart(2,'0')).join('');
 const name=String(auth.nameFrom(user,savedName)).trim()||auth.nameFrom({email:user.email});
 el('qw-handle').value='writer_'+handleSuffix;
 el('qw-name').value=Array.from(name).slice(0,80).join('');
}
async function submitJoin(termsVersion){
 if(!joinConsent.checked||joinFields.disabled)return;
 clearJoinError();
 const handleField=el('qw-handle'),nameField=el('qw-name'),bioField=el('qw-bio');
 const handle=handleField.value.trim().replace(/^@/,'').toLowerCase();
 const displayName=nameField.value.trim(),bio=validateText('bio',bioField.value);
 let created=false;
 try{
  if(!/^[a-z0-9_]{3,30}$/.test(handle))return showJoinError('Use 3–30 letters, numbers or underscores for your handle.',handleField);
  if(!displayName||Array.from(displayName).length>80)return showJoinError('Enter a display name of up to 80 characters.',nameField);
  if(!bio.ok)return showJoinError(bio.error,bioField);
  handleField.value=handle;
  joinFields.disabled=true;
  joinProgress.textContent='Creating profile…';
  await call('join',{handle,displayName,bio:bio.text,accepted:true,termsVersion});
  created=true;
  show('qw-join',false);
  await start();
  if(joined){
   say('Your literary profile is ready.');
   openToolSheet('qw-compose');
   el('qw-text').focus();
  }
 }catch(e){
  if(created)say('Profile created. Reload the page to open Quote Wall.');
  else showJoinError(e.message||'Could not create your profile. Try again.');
 }finally{
  joinFields.disabled=false;
  joinButton.disabled=!joinConsent.checked;
  joinProgress.textContent='';
 }
}
const creditField=el('qw-author-credit'), previewAuthor=el('qw-preview-author');
let composerName='';
function paintComposerByline(){
 const name=validateAuthorCredit(creditField.value).name||composerName;
 previewAuthor.hidden=!name;
 previewAuthor.textContent=name?'— '+name:'';
}
creditField.addEventListener('input',()=>{
 creditField.setCustomValidity('');
 paintComposerByline();
});
async function start(){
 session=await window.akAuth?.session?.();
 const d=signedIn()?await call('status'):{admin:false};
 joined=!!d.profile&&!d.profile.is_suspended&&d.profile.terms_version===d.termsVersion;
 if(!signedIn()){
  document.querySelector('label[for="qw-search"]').textContent='Writer username';
  for(const tab of ['repost','followers','following'])show('qw-writer-'+tab+'-tab',false);
  el('qw-send-critique').textContent='Sign in to comment';
  el('qw-critique-text').hidden=true;
  show('qw-discussion-label',false);show('qw-critique-count',false);
  el('qw-tools').querySelector('[data-qw-open="qw-my-panel"]').hidden=true;
 }
 composerName=joined?d.profile.display_name:'';
 paintComposerByline();
 show('qw-admin-open',d.admin);
 joinTerms=d.termsVersion;
 show('qw-join',false);
 if(d.suspended||(d.profile&&!joined)){say('This Quote Wall account is unavailable.');return;}
 el('qw-submit').disabled=!joined;el('qw-new').disabled=false;el('qw-menu').disabled=false;
 if(el('mp-wall')){
  if(publisher){publisher.updateProfile(d,joined);return;}
  const {setup}=await import('./publisher.mjs?v=profile-1');
  publisher=setup({call,postCard,session,joined,status:d,iconNode,askLogin,openToolSheet,loadActivity,loadMine,loadProfile,openWriter,say,viewer});
 }
 show('qw-feed-panel',true);say('');document.body.classList.add('qw-ready');await loadFeed(true);
 const params=new URLSearchParams(location.search);
 if(signedIn()&&params.has('writer'))await openWriter(params.get('writer'));
 else if(params.has('handle'))await openWriter(null,params.get('handle'),params.get('view'));
 else if(!publisher&&params.has('post'))await openSingle(params.get('post'));
 else if(signedIn()&&params.get('view')==='notifications'){show('qw-activity',true);await loadActivity();}
 else if(params.get('view')==='profile'&&joined){openToolSheet('qw-profile-panel');await loadProfile();}
 else if(params.get('view')==='wall'&&joined)await openWriter(session.user.id);
 else if(params.get('view')==='admin'&&d.admin){show('qw-admin',true);await Promise.all([loadAdmin(true),loadQueue(),loadSocialQueue()]);}
}
el('qw-submit').onclick=()=>run(el('qw-submit'),async()=>{
 const category=el('qw-category').value, text=el('qw-text').value,theme=Number(document.querySelector('input[name="theme"]:checked').value);
 const v=validateText(category,text);if(!v.ok)throw Error(v.error);
 const credit=validateAuthorCredit(creditField.value);
 if(!credit.ok){creditField.setCustomValidity(credit.error);creditField.reportValidity();return;}
 const sig=JSON.stringify([category,v.text,theme,credit.name]);if(sig!==requestSignature){requestSignature=sig;requestId=crypto.randomUUID();}
 const d=await call('submit',{category,text:v.text,theme,authorCredit:credit.name,id:requestId});
 say(d.status==='approved'?'Published.':'Post unavailable.');
 requestId=null;requestSignature=null;creditField.value='';paintComposerByline();
 el('qw-text').value='';el('qw-text').dispatchEvent(new Event('input'));show('qw-compose',false);if(publisher)publisher.published();else await loadFeed(true);
});
el('qw-more').onclick=()=>run(el('qw-more'),()=>loadFeed(false));el('qw-refresh').onclick=()=>run(el('qw-refresh'),loadMine);el('qw-review-refresh').onclick=()=>run(el('qw-review-refresh'),async()=>{await Promise.all([loadAdmin(true),loadQueue(),loadSocialQueue()]);});
el('qw-clean-storage').onclick=()=>run(el('qw-clean-storage'),async()=>{
 if(!window.confirm('Run cleanup of queued deleted or abandoned posts?'))return;
 const d=await call('storage_cleanup');el('qw-clean-result').textContent=d.removed+' removed · '+d.failed+' retry needed · '+d.checked+' checked';
});
let adminOffset=0;
async function loadAdmin(reset){if(reset){adminOffset=0;el('qw-admin-content').replaceChildren();}const kind=el('qw-admin-kind').value,d=await call('admin_content',{kind,offset:adminOffset});for(const x of d.items){const row=element('article',undefined,'qw-review');row.append(element('strong',(x.display_name||x.user_id||'Writer')+' · '+(x.category||kind)),element('p',x.text??x.body??x.thoughts??'','qw-review-text'));if(x.author_credit)row.append(byline(x.author_credit));row.append(actionButton('Remove',async()=>{if(!window.confirm('Remove this content?'))return;await call('admin_remove',{targetType:kind,id:x.id??x.post_id,userId:x.user_id});await loadAdmin(true);await loadFeed(true);}));el('qw-admin-content').append(row);}if(!el('qw-admin-content').childElementCount)el('qw-admin-content').append(element('p','No content.'));adminOffset=d.next;show('qw-admin-more',adminOffset!==null);}
el('qw-admin-kind').onchange=()=>loadAdmin(true).catch(e=>say(e.message));
el('qw-admin-more').onclick=()=>run(el('qw-admin-more'),()=>loadAdmin(false));
function openToolSheet(id){
 show('qw-tools',false);
 closeWriter();
 for(const sheet of document.querySelectorAll('.qw-sheet'))sheet.hidden=sheet.id!==id;
}
el('qw-new').onclick=()=>run(el('qw-new'),async()=>{
 if(!signedIn())return askLogin();
 if(joined){openToolSheet('qw-compose');return;}
 if(!el('qw-handle').value)await prepareJoin(session.user);
 openToolSheet('qw-join');
});
el('qw-menu').onclick=()=>show('qw-tools',el('qw-tools').hidden);
document.querySelectorAll('[data-qw-close]').forEach(b=>b.onclick=()=>show(b.dataset.qwClose,false));
document.querySelectorAll('[data-qw-open]').forEach(b=>b.onclick=()=>run(b,async()=>{const id=b.dataset.qwOpen;openToolSheet(id);if(id==='qw-my-panel')await loadMine();if(id==='qw-admin')await Promise.all([loadAdmin(true),loadQueue(),loadSocialQueue()]);}));
el('qw-feed').addEventListener('scroll',()=>{const f=el('qw-feed');if(!publisher&&cursor&&!loading&&f.scrollTop+f.clientHeight>=f.scrollHeight-f.clientHeight*.8)loadFeed(false).catch(e=>say(e.message));},{passive:true});
function boot(){
 start().catch(e=>say(e.message||'Quote Wall is not available yet.'));
 // Do not retain a previous account's private activity or draft after a sign-out/account switch.
 if(window.akAuth?.configured)window.akAuth.client.auth.onAuthStateChange((event,next)=>{
   if(event==='SIGNED_OUT'||(event==='SIGNED_IN'&&next?.user?.id!==session?.user?.id))location.reload();
 });
}
if(document.readyState==='complete'||window.akAuth)boot();else window.addEventListener('DOMContentLoaded',boot,{once:true});
