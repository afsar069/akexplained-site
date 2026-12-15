// Account-bound notebook and personalised practice.
// Uses metadata and automatic, viewport-scoped current-access stem previews; full questions via checked CBT resume.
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
 // Question stems stay in memory only for this mounted account/view. Never persist them.
 const previews=new Map(), questionNodes=new Map(), queue=[];
 let generation=0, activePreviews=0, observer=null;
 const reset=()=>{generation++;observer?.disconnect();queue.length=0;previews.clear();questionNodes.clear();rows=[];selected.clear();cursor=null;};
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
 const paper=el("section",null,"nb-paper"),cover=el("header",null,"nb-cover"),coverText=el("div");
 const mark=el("span",null,"nb-cover-icon");
 mark.setAttribute("aria-hidden","true");
 mark.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="15" height="18" rx="2"/><path d="M8 1v4M15 1v4M8 9h7M8 13h5M8 17h4"/></svg>';
 heading.textContent="My Mistake Notebook";
 coverText.append(heading,el("p","Learn. Revise. Remember.","nb-subtitle"));
 cover.append(mark,coverText,el("span","Page 01","nb-page"));
 const pageLine=el("div",null,"nb-page-line"),count=el("span","0 questions");
 pageLine.append(el("span","My revision questions"),count);
 const footer=el("div",null,"nb-footer"),selectionCount=el("span","0 questions selected");
 footer.append(selectionCount);
 paper.append(cover,pageLine,list,footer);
 if(priorityOnly){root.replaceChildren(heading,info,panel);panel.append(controls,actions,status,navigation);}
 else{root.replaceChildren(info,panel);panel.append(controls,actions,status,paper,navigation);}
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
 actions.append(toggle,selectPage,retry,retryPending);footer.append(clear);navigation.append(next);
 function sync(){
   const locked=busy||!!pending;
   for(const s of selects)s.disabled=locked||legacy;
   untag.disabled=locked||legacy;toggle.disabled=locked;smart.disabled=locked||legacy;skips.disabled=locked||legacy;
   toggle.textContent=legacy?"Back to verified mistakes":"Older mistake evidence";
   selectPage.hidden=clear.hidden=retry.hidden=legacy;
   selectPage.disabled=locked;clear.disabled=locked||!selected.size;retry.disabled=locked||!selected.size;
   retry.textContent="Retry selected ("+selected.size+")";retryPending.hidden=!pending;retryPending.disabled=busy;
   next.hidden=!cursor;next.disabled=locked;
   selectionCount.textContent=selected.size+" question"+(selected.size===1?"":"s")+" selected";
   list.querySelectorAll("button,input").forEach(b=>b.disabled=locked);
 }
 // Only request stems near the viewport, at most two concurrent checked calls.
 function paintQuestion(id){
   const node=questionNodes.get(id), state=previews.get(id);
   if(!node)return;
   node.replaceChildren();
   if(state?.text!==undefined){node.append(el("h3",state.text,"nb-question"));return;}
   const hint=state?.error===403?"This question or source is no longer accessible.":state?.error?"Question could not be loaded.":"Loading question…";
   node.append(el("p",hint,"nb-question-state"));
   if(state?.error&&state.error!==403){
     const retryPreview=button("Load question",()=>{previews.delete(id);enqueuePreview(id);});
     retryPreview.classList.add("nb-preview-retry");retryPreview.disabled=busy||!!pending;node.append(retryPreview);
   }
 }
 function enqueuePreview(id){
   if(invalid||legacy||previews.has(id)||!root.isConnected)return;
   previews.set(id,{loading:true});queue.push({id,version:generation});paintQuestion(id);pumpPreviews();
 }
 function pumpPreviews(){
   while(!invalid&&root.isConnected&&activePreviews<2&&queue.length){
     const {id,version}=queue.shift();
     if(version!==generation)continue;
     activePreviews++;
     (async()=>{
       try{
         const data=await client.notebookPreview(id);
         if(invalid||version!==generation||!root.isConnected)return;
         if(data?.stable_id!==id||typeof data.question!=="string")throw Error("invalid preview");
         previews.set(id,{text:data.question});paintQuestion(id);
       }catch(e){
         if(invalid)return;
         if(e?.status===401||client.snapshot().invalidated){invalidate();return;}
         if(version!==generation||!root.isConnected)return;
         previews.set(id,{error:e?.status||500});paintQuestion(id);
       }finally{activePreviews--;pumpPreviews();}
     })();
   }
 }
 const icons={
   retry:'<path d="M3 12a9 9 0 1 1 3 7M3 4v8h8"/>',
   keep:'<path d="M6 3h12v18l-6-4-6 4z"/>',
   remove:'<path d="M3 6h18M8 6V3h8v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>'
 };
 function action(text,kind,fn){
   const b=button(text,fn);b.classList.add("nb-"+kind);
   const icon=el("span",null,"nb-action-icon");icon.setAttribute("aria-hidden","true");
   icon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[kind]+'</svg>';
   b.prepend(icon);return b;
 }
 function render(){
   observer?.disconnect();questionNodes.clear();list.replaceChildren();
   count.textContent=rows.length+" question"+(rows.length===1?"":"s");
   cover.querySelector(".nb-page").textContent="Page "+String(Math.max(1,Math.ceil(rows.length/20))).padStart(2,"0");
   if(!rows.length)list.append(el("p",legacy?"No matched historical claims.":"No mistakes match these filters.","nb-empty"));
   if(typeof IntersectionObserver==="function"){
     const version=generation;
     const currentObserver=new IntersectionObserver(entries=>{
       if(invalid||version!==generation||observer!==currentObserver)return;
       for(const entry of entries)if(entry.isIntersecting){currentObserver.unobserve(entry.target);enqueuePreview(entry.target.dataset.questionId);}
     },{rootMargin:"120px"});
     observer=currentObserver;
   }
   for(const [i,x] of rows.entries()){
     const card=el("article",null,"nb-card"),gutter=el("div",null,"nb-gutter"),content=el("div",null,"nb-entry");
     gutter.append(el("span","Q."+(i+1),"nb-number"));
     if(!legacy&&x.disposition!=="removed"){
       const check=el("input");check.type="checkbox";check.checked=selected.has(x.stable_id);check.setAttribute("aria-label","Select question "+(i+1));
       check.onchange=()=>{if(check.checked&&selected.size<50)selected.add(x.stable_id);else selected.delete(x.stable_id);check.checked=selected.has(x.stable_id);sync();};gutter.append(check);
     }
     card.append(gutter,content);
     if(legacy){content.append(el("p","Historical mistake evidence","nb-meta"),el("p",x.legacy_wrong_claims+" historical incorrect claim(s) · Not server verified"+(x.also_certified?" · Also in verified notebook":"")));list.append(card);continue;}
     const labels=[x.taxonomy?.period_id,x.taxonomy?.writer_id,x.taxonomy?.topic_id,x.exam_id].filter(Boolean).map(label);
     const meta=el("div",null,"nb-question-meta");meta.append(el("span",[...new Set(labels)].join(" · ")||"Not tagged","nb-meta"),el("span","Wrong × "+x.wrong_count,"nb-wrong"));content.append(meta);
     const question=el("div",null,"nb-question-slot");questionNodes.set(x.stable_id,question);content.append(question);
     if(x.disposition==="removed")question.append(el("p","Removed question. Restore to practise again.","nb-question-state"));
     else paintQuestion(x.stable_id);
     const progress=el("div",null,"nb-mastery"),ticks=el("span",null,"nb-ticks");
     const n=x.mastered?2:Math.max(0,Math.min(2,x.revision_correct_count||0));
     for(let j=0;j<2;j++){const tick=el("span",j<n?"✓":"",j<n?"nb-tick done":"nb-tick");tick.setAttribute("aria-hidden","true");ticks.append(tick);}
     ticks.append(el("span",n+"/2"));progress.append(el("span","Mastery progress"),ticks);content.append(progress);
     const row=el("div",null,"nb-actions nb-card-actions");
     if(x.disposition==="removed")row.append(button("Restore",()=>mutate(x.stable_id,"restore")));
     else{row.append(action("Retry","retry",()=>start([x.stable_id])),action(x.disposition==="keep"?"Unkeep":"Keep","keep",()=>mutate(x.stable_id,x.disposition==="keep"?"restore":"keep")),action("Remove","remove",()=>mutate(x.stable_id,"remove")));}
     content.append(row);list.append(card);
     if(x.disposition!=="removed"&&!previews.has(x.stable_id)){
       card.dataset.questionId=x.stable_id;
       if(observer)observer.observe(card);else enqueuePreview(x.stable_id);
     }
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
