// Account-bound notebook and personalised practice.
// Uses metadata and optional current-access stem preview; full questions via checked CBT resume.
export async function mountNotebook({root,gate,taxonomy=[],exams=[],revisionPath="/notebook-test/",priorityPath=null,priorityOnly=false,navigate=url=>location.assign(url)}){
 const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!=null)x.textContent=text;if(cls)x.className=cls;return x;};
 const button=(text,fn)=>{const b=el("button",text,"cbt-btn");b.type="button";b.addEventListener("click",fn);return b;};
 const message=text=>{root.replaceChildren(el("p",text,"cbt-start"));};
 if(!gate||gate.enabled!==true){message("Mistake Notebook is unavailable.");return;}
 const target=new URL(revisionPath,location.origin);
 if(target.origin!==location.origin||target.username||target.password||target.search||target.hash)throw Error("invalid revision route");
 const priorityTarget=priorityPath?new URL(priorityPath,location.origin):null;
 if(priorityTarget&&(priorityTarget.origin!==location.origin||priorityTarget.username||priorityTarget.password||priorityTarget.search||priorityTarget.hash))throw Error("invalid priority route");
 let client;try{client=await gate.createClient();}catch{message("Could not verify your login.");return;}
 if(!client){message("Log in to open your Mistake Notebook.");return;}
 let invalid=false,busy=false,rows=[],selected=new Set(),cursor=null,legacy=false,pending=null;
 let filter={state:"active",exam:null,period:null,writer:null,topic:null,untagged:false};
 const reset=()=>{rows=[];selected.clear();cursor=null;};
 const invalidate=()=>{invalid=true;client.invalidate();reset();pending=null;message("Your account changed. Log in again.");};
 root.addEventListener("notebook-account-change",invalidate);
 if(!priorityOnly&&!taxonomy.length&&!exams.length){
   try{const refs=await client.notebookReference();if(invalid)return;if(!Array.isArray(refs?.taxonomy)||!Array.isArray(refs?.exams))throw Error("bad reference");taxonomy=refs.taxonomy;exams=refs.exams;}
   catch(e){if(!invalid){if(e?.status===401||client.snapshot().invalidated)invalidate();else message("Could not load notebook filters. Reload to try again.");}return;}
 }
 if(priorityOnly&&!priorityTarget)throw Error("missing priority route");
 const names=new Map([...taxonomy,...exams].map(x=>[x.id,x.name]));
 const label=id=>names.get(id)||id||"Not tagged";
 const panel=el("section",null,"nb-panel"),controls=el("div",null,"nb-filters"),actions=el("div",null,"nb-actions");
 const heading=el("h2","Your mistake notebook");const status=el("p","","nb-status");status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 const list=el("div",null,"nb-list");const navigation=el("div",null,"nb-actions");
 const info=el("p","Mistakes are collected from verified completed attempts. Choose questions to practise again.");
 root.replaceChildren(heading,info,panel);panel.append(controls,actions,status,list,navigation);
 // Account listener installed before loading reference data.
 const selects=[];
 function select(field,title,options){
   const wrap=el("label",null,"nb-field");wrap.append(el("span",title));const s=el("select");s.setAttribute("aria-label",title);
   for(const [value,text] of options){const o=el("option",text);o.value=value;s.append(o);}
   s.value=filter[field]??"";s.onchange=()=>{filter[field]=s.value||null;if(field==="topic"&&filter.topic){filter.untagged=false;untag.checked=false;}reset();load(false);};wrap.append(s);controls.append(wrap);selects.push(s);return s;
 }
 select("state","Status",[["active","Needs practice"],["all","All mistakes"],["repeated","Repeated mistakes"],["mastered","Mastered"],["keep","Kept"],["removed","Removed"]]);
 select("exam","Exam",[["","All exams"],...exams.map(x=>[x.id,x.name])]);
 for(const [field,title,kind] of [["period","Literary age","period"],["writer","Writer","writer"],["topic","Topic",null]]){
   select(field,title,[["","All "+title.toLowerCase()+"s"],...taxonomy.filter(x=>kind?x.kind===kind:true).map(x=>[x.id,x.name])]);
 }
 const untagLabel=el("label",null,"nb-check"),untag=el("input");untag.type="checkbox";untag.onchange=()=>{filter.untagged=untag.checked;if(untag.checked){filter.topic=null;selects[4].value="";}reset();load(false);};untagLabel.append(untag,el("span","Untagged only"));controls.append(untagLabel);
 const toggle=button("Older mistake evidence",()=>{legacy=!legacy;reset();load(false);});
 const selectPage=button("Select this page",()=>{for(const x of rows)if(x.disposition!=="removed"&&selected.size<50)selected.add(x.stable_id);render();});
 const clear=button("Clear selection",()=>{selected.clear();render();});
 const retry=button("Retry selected (0)",()=>start([...selected]));
 const retryPending=button("Retry same request",()=>pending?.priority?startPriority():start(pending?.items||[]));
 const smart=button("Start personalised practice",()=>startPriority());
 const skips=el("input");skips.type="checkbox";skips.checked=true;
 const skipsLabel=el("label",null,"nb-check");skipsLabel.append(skips,el("span","Include unanswered questions"));
 if(priorityTarget){panel.insertBefore(el("p","Practise up to 20 of your most important unresolved questions."),controls);panel.insertBefore(skipsLabel,controls);panel.insertBefore(smart,controls);}
 const next=button("Load more",()=>load(true));
 actions.append(toggle,selectPage,clear,retry,retryPending);navigation.append(next);
 function sync(){
   const locked=busy||!!pending;
   for(const s of selects)s.disabled=locked||legacy;
   untag.disabled=locked||legacy;toggle.disabled=locked;smart.disabled=locked||legacy;skips.disabled=locked||legacy;
   toggle.textContent=legacy?"Back to verified mistakes":"Older mistake evidence";
   selectPage.hidden=clear.hidden=retry.hidden=legacy;
   selectPage.disabled=locked;clear.disabled=locked||!selected.size;retry.disabled=locked||!selected.size;
   retry.textContent="Retry selected ("+selected.size+")";retryPending.hidden=!pending;retryPending.disabled=busy;
   next.hidden=!cursor;next.disabled=locked;
   list.querySelectorAll("button,input").forEach(b=>b.disabled=locked);
 }
 function render(){
   list.replaceChildren();
   if(!rows.length)list.append(el("p",legacy?"No matched historical claims.":"No mistakes match these filters.","nb-empty"));
   for(const x of rows){
     const card=el("article",null,"nb-card");const top=el("div",null,"nb-row");
     if(!legacy&&x.disposition!=="removed"){
       const check=el("input");check.type="checkbox";check.checked=selected.has(x.stable_id);check.setAttribute("aria-label","Select "+x.stable_id);
       check.onchange=()=>{if(check.checked&&selected.size<50)selected.add(x.stable_id);else selected.delete(x.stable_id);render();};top.append(check);
     }
     const title=el("div");title.append(el("strong",legacy?x.stable_id:label(x.taxonomy?.topic_id)||x.stable_id),el("p",x.source_set+" · "+x.stable_id,"nb-meta"));top.append(title);card.append(top);
     if(legacy){card.append(el("p",x.legacy_wrong_claims+" historical incorrect claim(s) · Not server verified"+(x.also_certified?" · Also in verified notebook":"")));list.append(card);continue;}
     card.append(el("p",x.wrong_count+" wrong · "+(x.mastered?"Mastered":Math.min(2,x.revision_correct_count||0)+"/2 correct revisions")+(x.disposition==="keep"?" · Kept":x.disposition==="removed"?" · Removed":"")));
     const labels=[x.exam_id,x.taxonomy?.period_id,x.taxonomy?.writer_id].filter(Boolean).map(label);if(labels.length)card.append(el("p",labels.join(" · "),"nb-meta"));
     const row=el("div",null,"nb-actions");
     if(x.disposition==="removed")row.append(button("Restore",()=>mutate(x.stable_id,"restore")));
     else{row.append(button("Preview",()=>preview(x.stable_id,card)),button("Retry",()=>start([x.stable_id])),button(x.disposition==="keep"?"Unkeep":"Keep",()=>mutate(x.stable_id,x.disposition==="keep"?"restore":"keep")),button("Remove",()=>mutate(x.stable_id,"remove")));}
     card.append(row);list.append(card);
   }
   sync();
 }
 function fail(e){if(e?.status===401||client.snapshot().invalidated){invalidate();return;}status.textContent=e?.status===403?"This question or source is no longer accessible.":e?.status===409?"The saved state changed. Reload this page to continue.":"Could not complete the request. Try again.";}
 async function load(append){
   if(invalid||busy||pending)return;busy=true;status.textContent="Loading…";sync();
   try{
     const data=legacy?await client.notebookLegacy({after:append?cursor:null,limit:20}):await client.notebook({...filter,after:append?cursor:null,limit:20});
     if(invalid)return;
     if(!Array.isArray(data?.items)||data.items.length>20)throw Error("invalid notebook response");
     rows=append?[...rows,...data.items.filter(x=>!rows.some(y=>y.stable_id===x.stable_id))]:data.items;
     cursor=data.next_cursor||null;
     status.textContent=legacy?data.reported_wrong_claims+" historical incorrect claim(s); "+data.unresolved_wrong_claims+" unresolved. Read only; not included in mastery.":rows.length+" question(s) shown.";
   }catch(e){if(!invalid)fail(e);}finally{busy=false;if(!invalid)render();}
 }
 async function preview(id,card){
   if(invalid||busy||pending)return;busy=true;sync();status.textContent="Checking access…";
   card.querySelector(".nb-preview")?.remove();
   try{const data=await client.notebookPreview(id);if(invalid)return;if(data?.stable_id!==id||typeof data.question!=="string")throw Error("invalid preview");card.append(el("p",data.question,"nb-preview"));status.textContent="Question preview";}
   catch(e){if(!invalid)fail(e);}finally{busy=false;if(!invalid)sync();}
 }
 async function mutate(id,op){
   if(invalid||busy||pending)return;busy=true;sync();status.textContent="Saving…";
   try{await client.notebookSet(id,op);if(invalid)return;reset();busy=false;await load(false);}
   catch(e){if(!invalid)fail(e);}finally{busy=false;if(!invalid)render();}
 }
 async function startPriority(){
   if(!priorityTarget||invalid||busy||legacy||(pending&&!pending.priority))return;
   if(!pending)pending={priority:true,requestId:crypto.randomUUID(),count:20,includeUnanswered:skips.checked};
   busy=true;sync();status.textContent="Starting personalised practice…";
   try{const a=await client.startPriority(pending.requestId,pending.count,pending.includeUnanswered);if(invalid)return;pending=null;priorityTarget.searchParams.set("attempt",a.id);navigate(priorityTarget.pathname+priorityTarget.search);}
   catch(e){if([400,401,403,409].includes(e?.status))pending=null;if(!invalid){if(e?.status===401)invalidate();else if(e?.status===400)status.textContent="No questions need revision right now. Try a new quiz with account saving on.";else{fail(e);if(pending)status.textContent="Start not confirmed. Retry the same request to avoid duplicate attempts.";}}}
   finally{busy=false;if(!invalid)render();}
 }
 async function start(ids){
   if(invalid||busy||!ids.length||legacy)return;
   if(!pending)pending={requestId:crypto.randomUUID(),items:[...ids]};
   busy=true;sync();status.textContent="Starting revision…";
   try{
     const a=await client.notebookRetry(pending.requestId,pending.items);
     if(invalid)return;pending=null;target.searchParams.set("attempt",a.id);navigate(target.pathname+target.search);
   }catch(e){
     if([400,401,403,409].includes(e?.status))pending=null;
     if(!invalid){fail(e);if(pending&&!invalid)status.textContent="Start not confirmed. Retry the same request to avoid duplicate attempts.";}
   }finally{busy=false;if(!invalid)render();}
 }
 if(priorityOnly){
   heading.textContent="Personalised Revision";
   info.textContent="Practise up to 20 questions. Repeated mistakes come first, followed by other mistakes and any unanswered questions you include.";
   panel.replaceChildren(skipsLabel,smart,status,retryPending);
   sync();
 }else await load(false);
 return {invalidate};
}
