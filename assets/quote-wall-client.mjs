import {validateText} from './quote-wall-rules.mjs';
const el=id=>document.getElementById(id),status=el('qw-service-status');
let session=null,cursor=null,requestId=null,requestSignature=null,loading=false,joined=false;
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
function postCard(p){
 const card=element('article',undefined,'qw-post qw-feed-card');card.dataset.theme=String(p.theme);
 card.append(element('div',p.display_name+' · @'+p.handle,'qw-author'),element('span',p.category==='poem'?'SHORT POEM':'QUOTE','qw-type'));
 const body=element('div',p.text,'qw-preview-text');card.append(body);
 const read=element('button','Read full');read.type='button';read.setAttribute('aria-expanded','false');
 read.onclick=()=>{const open=card.classList.toggle('expanded');read.textContent=open?'Show less':'Read full';read.setAttribute('aria-expanded',String(open));};card.append(read);return card;
}
async function loadFeed(reset=false){
 if(loading)return;loading=true;try{
  if(reset){cursor=null;el('qw-feed').replaceChildren();}
  const d=await call('feed',{cursor});for(const p of d.items)el('qw-feed').append(postCard(p));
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
 show('qw-admin',d.admin);if(d.admin)await loadQueue();
 if(!d.profile){show('qw-join',true);el('qw-join-btn').onclick=()=>run(el('qw-join-btn'),async()=>{await call('join',{handle:el('qw-handle').value.trim(),displayName:el('qw-name').value,bio:el('qw-bio').value,accepted:el('qw-consent').checked,termsVersion:d.termsVersion});await start();});say('Create your literary profile to continue.');return;}
 show('qw-join',false);if(!joined){say('This literary profile is unavailable.');return;}
 el('qw-submit').disabled=false;show('qw-feed-panel',true);show('qw-my-panel',true);say('Your posts are reviewed before appearing in the feed.');await loadFeed(true);await loadMine();
}
el('qw-submit').onclick=()=>run(el('qw-submit'),async()=>{
 const category=el('qw-category').value, text=el('qw-text').value,theme=Number(document.querySelector('input[name="theme"]:checked').value);
 const v=validateText(category,text);if(!v.ok)throw Error(v.error);
 const sig=JSON.stringify([category,v.text,theme]);if(sig!==requestSignature){requestSignature=sig;requestId=crypto.randomUUID();}
 const d=await call('submit',{category,text:v.text,theme,id:requestId});say(d.status==='approved'?'Post approved.':'Submitted for editorial review.');requestId=null;requestSignature=null;el('qw-text').value='';el('qw-text').dispatchEvent(new Event('input'));await loadMine();
});
el('qw-more').onclick=()=>run(el('qw-more'),()=>loadFeed(false));el('qw-refresh').onclick=()=>run(el('qw-refresh'),loadMine);el('qw-review-refresh').onclick=()=>run(el('qw-review-refresh'),loadQueue);
window.addEventListener('DOMContentLoaded',()=>start().catch(e=>say(e.message||'Quote Wall is not available yet.')),{once:true});
