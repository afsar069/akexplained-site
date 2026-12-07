// Standalone enhancement: failure never interrupts the academic dashboard.
(function(){
 'use strict';
 const el=id=>document.getElementById(id);
 let generation=0;
 function clear(){el('qw-dashboard').hidden=true;el('qw-dashboard-stats').replaceChildren();el('qw-dashboard-name').textContent='';el('qw-dashboard-notifications').hidden=true;}
 async function request(session,action){
  const cfg=window.AK_SUPABASE;
  if(!cfg?.url||!cfg?.publishableKey)throw Error('Unavailable');
  const r=await fetch(cfg.url.replace(/\/+$/,'')+'/functions/v1/quote-wall',{method:'POST',headers:{Authorization:'Bearer '+session.access_token,apikey:cfg.publishableKey,'Content-Type':'application/json'},body:JSON.stringify({action}),cache:'no-store'});
  if(!r.ok)throw Error('Unavailable');return r.json();
 }
 async function refresh(){
  const seq=++generation;clear();
  try{
   if(!window.akAuth?.configured)return;
   const session=await window.akAuth.session();if(!session?.access_token||seq!==generation)return;
   const data=await request(session,'status');if(seq!==generation)return;
   if(!data.profile){el('qw-dashboard-name').textContent='Read and discuss quotes. Create a literary profile when you want to publish.';el('qw-dashboard-open').textContent='Open Quote Wall';el('qw-dashboard-open').href='/quote-wall/';el('qw-dashboard').hidden=false;return;}
   if(data.profile.is_suspended||data.profile.terms_version!==data.termsVersion)return;
   const d=await request(session,'dashboard_summary');if(seq!==generation||!d.stats)return;
   el('qw-dashboard-name').textContent=data.profile.display_name+' · @'+data.profile.handle;
   const grid=el('qw-dashboard-stats');
   for(const [key,label] of Object.entries({posts:'Posts',stars:'Stars received',followers:'Followers',following:'Following',critiques:'Critiques',reposts:'Reposts'})){
    const item=document.createElement('div'),n=document.createElement('strong'),t=document.createElement('span');n.textContent=String(d.stats[key]??0);t.textContent=label;item.append(n,t);grid.append(item);
   }
   el('qw-dashboard-open').textContent='My Wall';el('qw-dashboard-open').href='/quote-wall/?view=wall';
   el('qw-dashboard-notifications').textContent=d.unread?'Notifications ('+d.unread+')':'Notifications';el('qw-dashboard-notifications').hidden=false;el('qw-dashboard').hidden=false;
  }catch{if(seq===generation)clear();}
 }
 function init(){
  // Until the explicit beta build flag is enabled, do not send Quote Wall requests from the academic dashboard.
  if(!document.querySelector('meta[name="ak-quote-wall-beta"][content="enabled"]'))return;
  if(!window.akAuth?.configured)return;
  refresh();window.akAuth.client.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){generation++;clear();}else if(event==='SIGNED_IN')setTimeout(refresh,0);});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
