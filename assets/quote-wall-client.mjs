import {validateText,countWords} from './quote-wall-rules.mjs';
const el=id=>document.getElementById(id),status=el('qw-service-status');
let session=null,cursor=null,requestId=null,requestSignature=null,loading=false,joined=false,mode='all',discussionPost=null,parentId=null,critiqueOffset=null,critiqueRetry=null;
const say=s=>{status.textContent=s;};
const show=(id,yes)=>{el(id).hidden=!yes;};
function element(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
async function call(action,args={}){
 const auth=window.akAuth;session=await auth.session();
 if(!session?.access_token)throw Error('Please sign in.');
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
function socialBar(p){
 const row=element('div',undefined,'qw-social-tabs');const s=p.social||{};
 const own=p.author_id===session?.user?.id;
 if(!own){
  let starred=!!s.starred,following=!!s.following,reposted=['pending','approved'].includes(s.repost_status);
  const star=actionButton((starred?'★ ':'☆ ')+(s.stars??0),async b=>{const d=await call('star',{id:p.id,enabled:!starred});starred=d.social.starred;b.textContent=(starred?'★ ':'☆ ')+d.social.stars;b.setAttribute('aria-pressed',String(starred));});
  star.setAttribute('aria-label','Star post');star.setAttribute('aria-pressed',String(starred));row.append(star);
  row.append(actionButton(following?'Following':'Follow',async b=>{const d=await call('follow',{userId:p.author_id,enabled:!following});following=d.following;b.textContent=following?'Following':'Follow';}));
  row.append(actionButton(reposted?'Remove repost':'Repost',async b=>{
    const text=reposted?'':window.prompt('Add your thoughts (optional, 300 words maximum)','');if(text===null)return;
    const v=validateText('repost',text);if(!v.ok)throw Error(v.error);
    const d=await call('repost',{id:p.id,enabled:!reposted,text:v.text});reposted=['pending','approved'].includes(d.social?.repost_status);b.textContent=reposted?'Remove repost':'Repost';say(d.social?.repost_status==='pending'?'Repost submitted for review.':'Repost updated.');await loadProfile();
  }));
  row.append(actionButton('Block',async()=>{if(!window.confirm('Block this writer?'))return;await call('block',{userId:p.author_id,enabled:true});closeWriter();show('qw-single-post',false);show('qw-discussion',false);discussionPost=null;await Promise.all([loadFeed(true),loadProfile(),loadActivity()]);}));
 }
 else row.append(element('span',(s.stars??0)+' stars'));
 row.append(actionButton('Critiques '+(s.critiques??0),async()=>{discussionPost=p.id;parentId=null;critiqueRetry=null;el('qw-critique-text').value='';paintDiscussion();show('qw-discussion',true);await loadCritiques(true);el('qw-discussion').scrollIntoView({block:'start'});}));
 row.append(actionButton('Report',()=>report('post',p.id)));
 row.append(actionButton('Writer',async()=>openWriter(p.author_id)));
 return row;
}
function paintDiscussion(){
 const input=el('qw-critique-text'),n=countWords(input.value);
 el('qw-discussion-label').textContent=parentId?'Write a reply':'Write a critique';
 el('qw-critique-count').textContent=n+' / 300 words'+(parentId?'':' · '+Array.from(input.value).length+' / 1,800 characters');
 show('qw-cancel-reply',!!parentId);
}
async function loadCritiques(reset){
 if(!discussionPost)return;if(reset){critiqueOffset=0;el('qw-discussion-list').replaceChildren();}
 const d=await call('critiques',{id:discussionPost,offset:critiqueOffset});
 for(const c of d.items){
  const item=element('article',undefined,'qw-review');if(c.parent_id)item.classList.add('qw-reply');
  item.append(element('strong',c.display_name+' · @'+c.handle+(c.parent_id?' · Reply':'')),element('p',c.body,'qw-review-text'));
  if(c.author_id!==session?.user?.id){let starred=c.starred;item.append(actionButton((starred?'★ ':'☆ ')+c.stars,async()=>{await call('critique_star',{id:c.id,enabled:!starred});await loadCritiques(true);}));}
  if(!c.parent_id)item.append(actionButton('Reply',async()=>{parentId=c.id;paintDiscussion();el('qw-critique-text').focus();}));
  item.append(actionButton('Report',()=>report('critique',c.id)));el('qw-discussion-list').append(item);
 }
 if(!el('qw-discussion-list').childElementCount)el('qw-discussion-list').append(element('p','No approved critiques yet.'));
 critiqueOffset=d.next;show('qw-critique-more',critiqueOffset!==null);
}
async function loadProfile(){
 const d=await call('profile');const stats=el('qw-stats');stats.replaceChildren(element('strong',d.writer.display_name+' · @'+d.writer.handle),element('p',d.writer.bio||''));
 const grid=element('div',undefined,'qw-stats-grid');
 for(const [key,label] of Object.entries({posts:'Posts',stars:'Stars received',followers:'Followers',following:'Following',critiques:'Critiques',reposts:'Reposts'})){const cell=element('div');cell.append(element('strong',String(d.stats[key])),element('span',label));grid.append(cell);}stats.append(grid);
 const r=await call('wall_reposts');const wall=el('qw-reposts');wall.replaceChildren();for(const entry of r.items){const item=element('article',undefined,'qw-review');item.append(element('p','Reposted from '+entry.post.display_name+' · '+entry.status),element('p',entry.thoughts,'qw-review-text'),element('p',entry.post.text,'qw-review-text'),actionButton('Remove repost',async()=>{await call('repost',{id:entry.post.id,enabled:false});await loadProfile();}));wall.append(item);}if(!r.items.length)wall.append(element('p','No reposts yet.'));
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
 if(!discussionPost)throw Error('Open a discussion first.');const v=validateText(parentId?'reply':'critique',el('qw-critique-text').value);if(!v.ok)throw Error(v.error);
 const sig=JSON.stringify([discussionPost,parentId,v.text]);if(critiqueRetry?.sig!==sig)critiqueRetry={sig,id:crypto.randomUUID()};
 await call('add_critique',{id:critiqueRetry.id,postId:discussionPost,parentId,text:v.text});critiqueRetry=null;el('qw-critique-text').value='';parentId=null;paintDiscussion();say('Submitted for review.');
});
for(const [id,m] of [['qw-all','all'],['qw-following','following']])el(id).onclick=()=>run(el(id),async()=>{if(loading)return;mode=m;el('qw-all').setAttribute('aria-pressed',String(m==='all'));el('qw-following').setAttribute('aria-pressed',String(m==='following'));await loadFeed(true);});
el('qw-profile-refresh').onclick=()=>run(el('qw-profile-refresh'),loadProfile);


let writerTarget=null,writerTab='posts',writerPage=null,writerGeneration=0,searchQuery='',searchOffset=null,activityThrough=null;
function formatStats(d){
 const box=element('div',undefined,'qw-stats-grid');
 for(const [key,label] of Object.entries({posts:'Posts',stars:'Stars received',followers:'Followers',following:'Following',critiques:'Critiques',reposts:'Reposts'})){
  const cell=element('div');cell.append(element('strong',String(d[key]??0)),element('span',label));box.append(cell);
 }return box;
}
function writerRow(w){
 const row=element('div',undefined,'qw-review qw-writer-row');row.append(element('strong',w.display_name+' · @'+w.handle),actionButton('View wall',async()=>openWriter(w.user_id)));return row;
}
async function openWriter(target){
 const generation=++writerGeneration;writerTarget=target;writerTab='posts';writerPage=null;
 const d=await call('profile',{userId:target});if(generation!==writerGeneration)return;
 const detail=el('qw-writer-details');detail.replaceChildren(element('h3',d.writer.display_name),element('p','@'+d.writer.handle),element('p',d.writer.bio||''),formatStats(d.stats));
 if(target!==session?.user?.id){
  let following=d.following;detail.append(actionButton(following?'Following':'Follow',async b=>{const r=await call('follow',{userId:target,enabled:!following});following=r.following;b.textContent=following?'Following':'Follow';await loadProfile();}),actionButton('Report writer',()=>report('user',target)),actionButton('Block writer',async()=>{if(!window.confirm('Block this writer?'))return;await call('block',{userId:target,enabled:true});closeWriter();await loadFeed(true);await loadProfile();}));
 }
 const share=actionButton('Copy wall link',async()=>{const u=new URL('/quote-wall/',location.origin);u.searchParams.set('writer',target);await navigator.clipboard.writeText(u.href);say('Wall link copied.');});detail.append(share);
 show('qw-writer',true);await loadWriterTab(true);el('qw-writer').scrollIntoView({block:'start'});
}
function closeWriter(){writerGeneration++;writerTarget=null;show('qw-writer',false);}
async function loadWriterTab(reset){
 if(!writerTarget)return;
 const target=writerTarget,tab=writerTab,generation=++writerGeneration,content=el('qw-writer-content');
 if(reset){writerPage=null;content.replaceChildren();}
 for(const [id,t] of [['qw-writer-post-tab','posts'],['qw-writer-repost-tab','reposts'],['qw-writer-followers-tab','followers'],['qw-writer-following-tab','following']])el(id).setAttribute('aria-pressed',String(t===tab));
 let d;
 if(tab==='posts')d=await call('writer_posts',{userId:target,cursor:writerPage});
 else if(tab==='reposts')d=await call('wall_reposts',{userId:target});
 else d=await call('network',{userId:target,kind:tab,offset:writerPage??0});
 if(generation!==writerGeneration||target!==writerTarget||tab!==writerTab)return;
 for(const item of d.items){
  if(tab==='posts')content.append(postCard(item));
  else if(tab==='reposts'){const row=element('article',undefined,'qw-review');row.append(element('p','Reposted from '+item.post.display_name+(item.status==='pending'?' · Pending':'')),element('p',item.thoughts,'qw-review-text'),element('p',item.post.text,'qw-review-text'),actionButton('Open original',async()=>openSingle(item.post.id)));if(item.status==='approved'&&target!==session?.user?.id)row.append(actionButton('Report repost',()=>report('repost',item.post.id,target)));content.append(row);}
  else content.append(writerRow(item));
 }
 if(!content.childElementCount)content.append(element('p','Nothing here yet.'));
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
 const d=await call('activity'),list=el('qw-activity-list');list.replaceChildren();activityThrough=d.through;
 el('qw-unread').textContent=d.unread?'('+d.unread+' unread)':'';el('qw-mark-read').disabled=!d.unread;
 for(const a of d.items){const row=element('article',undefined,'qw-review'+(a.is_unread?' qw-unread':''));row.append(element('p',a.display_name+' '+(activityText[a.kind]||'interacted with your wall')),element('small',new Date(a.happened_at).toLocaleString()),actionButton('View writer',async()=>openWriter(a.actor_id)));if(a.post_id)row.append(actionButton('View post',async()=>openSingle(a.post_id)));list.append(row);}
 if(!d.items.length)list.append(element('p','No recent activity.'));
}
el('qw-writer-close').onclick=closeWriter;
el('qw-single-close').onclick=()=>show('qw-single-post',false);
el('qw-open-own-wall').onclick=()=>run(el('qw-open-own-wall'),()=>openWriter(session.user.id));
for(const [id,t] of [['qw-writer-post-tab','posts'],['qw-writer-repost-tab','reposts'],['qw-writer-followers-tab','followers'],['qw-writer-following-tab','following']])el(id).onclick=()=>run(el(id),async()=>{writerTab=t;await loadWriterTab(true);});
el('qw-writer-more').onclick=()=>run(el('qw-writer-more'),()=>loadWriterTab(false));
el('qw-search-form').onsubmit=e=>{e.preventDefault();const b=el('qw-search-form').querySelector('button');run(b,()=>searchWriters(true));};
el('qw-search-more').onclick=()=>run(el('qw-search-more'),()=>searchWriters(false));
el('qw-activity-refresh').onclick=()=>run(el('qw-activity-refresh'),loadActivity);
el('qw-mark-read').onclick=()=>run(el('qw-mark-read'),async()=>{if(activityThrough)await call('mark_activity',{through:activityThrough});await loadActivity();});

function postCard(p){
 const card=element('article',undefined,'qw-post qw-feed-card');card.dataset.theme=String(p.theme);
 card.append(element('div',p.display_name+' · @'+p.handle,'qw-author'),element('span',p.category==='poem'?'SHORT POEM':'QUOTE','qw-type'));
 const body=element('div',p.text,'qw-preview-text');card.append(body);
 const read=element('button','Read full');read.type='button';read.setAttribute('aria-expanded','false');
 read.onclick=()=>{const open=card.classList.toggle('expanded');read.textContent=open?'Show less':'Read full';read.setAttribute('aria-expanded',String(open));};card.append(read,socialBar(p));return card;
}
async function loadFeed(reset=false){
 if(loading)return;loading=true;try{
  if(reset){cursor=null;el('qw-feed').replaceChildren();}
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
 const d=await call('moderation_queue');const q=el('qw-queue');q.replaceChildren();for(const p of d.items){const row=element('article',undefined,'qw-review');row.append(element('p',p.category+' · '+p.word_count+' words'),element('p',p.text,'qw-review-text'));for(const decision of ['approved','rejected']){const b=element('button',decision==='approved'?'Approve':'Reject');b.type='button';b.onclick=()=>run(b,async()=>{await call('review',{id:p.id,decision});await loadQueue();if(joined)await loadFeed(true);});row.append(b);}q.append(row);}if(!d.items.length)q.append(element('p','No pending posts.'));
}
async function start(){
 if(!window.akAuth?.configured){say('Quote Wall preview: account service unavailable.');return;}
 session=await window.akAuth.session();if(!session){show('qw-login',true);say('Sign in to join the community.');return;}
 const d=await call('status');joined=!!d.profile&&!d.profile.is_suspended&&d.profile.terms_version===d.termsVersion;
 show('qw-admin',d.admin);if(d.admin){await loadQueue();await loadSocialQueue();}
 if(!d.profile){show('qw-join',true);el('qw-join-btn').onclick=()=>run(el('qw-join-btn'),async()=>{await call('join',{handle:el('qw-handle').value.trim(),displayName:el('qw-name').value,bio:el('qw-bio').value,accepted:el('qw-consent').checked,termsVersion:d.termsVersion});await start();});say('Create your literary profile to continue.');return;}
 show('qw-join',false);if(!joined){say('This literary profile is unavailable.');return;}
 el('qw-submit').disabled=false;show('qw-feed-panel',true);show('qw-my-panel',true);say('Your posts are reviewed before appearing in the feed.');show('qw-profile-panel',true);show('qw-explore',true);show('qw-activity',true);await Promise.all([loadFeed(true),loadMine(),loadProfile(),loadActivity()]);const params=new URLSearchParams(location.search);if(params.has('writer'))await openWriter(params.get('writer'));else if(params.has('post'))await openSingle(params.get('post'));else if(params.get('view')==='notifications')el('qw-activity').scrollIntoView({block:'start'});else if(params.get('view')==='wall')await openWriter(session.user.id);
}
el('qw-submit').onclick=()=>run(el('qw-submit'),async()=>{
 const category=el('qw-category').value, text=el('qw-text').value,theme=Number(document.querySelector('input[name="theme"]:checked').value);
 const v=validateText(category,text);if(!v.ok)throw Error(v.error);
 const sig=JSON.stringify([category,v.text,theme]);if(sig!==requestSignature){requestSignature=sig;requestId=crypto.randomUUID();}
 const d=await call('submit',{category,text:v.text,theme,id:requestId});say(d.status==='approved'?'Post approved.':'Submitted for editorial review.');requestId=null;requestSignature=null;el('qw-text').value='';el('qw-text').dispatchEvent(new Event('input'));await loadMine();
});
el('qw-more').onclick=()=>run(el('qw-more'),()=>loadFeed(false));el('qw-refresh').onclick=()=>run(el('qw-refresh'),loadMine);el('qw-review-refresh').onclick=()=>run(el('qw-review-refresh'),async()=>{await loadQueue();await loadSocialQueue();});
el('qw-clean-storage').onclick=()=>run(el('qw-clean-storage'),async()=>{
 if(!window.confirm('Run cleanup of queued deleted or abandoned posts?'))return;
 const d=await call('storage_cleanup');el('qw-clean-result').textContent=d.removed+' removed · '+d.failed+' retry needed · '+d.checked+' checked';
});
function boot(){
 start().catch(e=>say(e.message||'Quote Wall is not available yet.'));
 // Do not retain a previous account's private activity or draft after a sign-out/account switch.
 if(window.akAuth?.configured)window.akAuth.client.auth.onAuthStateChange((event,next)=>{
   if(event==='SIGNED_OUT'||(event==='SIGNED_IN'&&session?.user?.id&&next?.user?.id!==session.user.id))location.reload();
 });
}
if(document.readyState==='loading')window.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
