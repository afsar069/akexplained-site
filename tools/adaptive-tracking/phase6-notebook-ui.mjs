// Account-bound notebook and personalised practice.
// Stems are viewport-scoped. Untimed practice fetches one authorized question at a time.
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
 let dialog=null,totals=null,selecting=false;
 const previews=new Map(), questionNodes=new Map(), queue=[];
 let generation=0, activePreviews=0, observer=null;
 const reset=()=>{generation++;observer?.disconnect();queue.length=0;previews.clear();questionNodes.clear();rows=[];selected.clear();cursor=null;};
 const invalidate=()=>{invalid=true;dialog?.close();client.invalidate();reset();pending=null;message("Your account changed. Log in again.");};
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
   s.value=filter[field]??"";s.onchange=()=>{selecting=false;filter[field]=s.value||null;if(field==="topic"&&filter.topic){filter.untagged=false;untag.checked=false;}reset();load(false);};wrap.append(s);controls.append(wrap);selects.push(s);return s;
 }
 select("state","Status",[["active","Needs practice"],["all","All mistakes"],["repeated","Repeated mistakes"],["mastered","Mastered"],["keep","Kept"],["removed","Removed"]]);
 select("exam","Exam",[["","All exams"],...exams.map(x=>[x.id,x.name])]);
 for(const [field,title,kind] of [["period","Literary age","period"],["writer","Writer","writer"],["topic","Topic",null]]){
   select(field,title,[["","All "+title.toLowerCase()+"s"],...taxonomy.filter(x=>kind?x.kind===kind:true).map(x=>[x.id,x.name])]);
 }
 const untagLabel=el("label",null,"nb-check"),untag=el("input");untag.type="checkbox";untag.onchange=()=>{filter.untagged=untag.checked;if(untag.checked){filter.topic=null;selects[4].value="";}reset();load(false);};untagLabel.append(untag,el("span","Untagged only"));controls.append(untagLabel);
 const toggle=button("Older mistake evidence",()=>{legacy=!legacy;selecting=false;reset();load(false);});
 const selectPage=button("Select this page",()=>{for(const x of rows)if(x.disposition!=="removed"&&selected.size<50)selected.add(x.stable_id);render();});
 const clear=button("Clear selection",()=>{selected.clear();render();});
 const retry=button("Retry selected (0)",()=>totals?openPractice(null,true):start([...selected]));
 const retryPending=button("Retry same request",()=>pending?.priority?startPriority():start(pending?.items||[]));
 const smart=button("Start personalised practice",()=>startPriority());
 const skips=el("input");skips.type="checkbox";skips.checked=true;
 const skipsLabel=el("label",null,"nb-check");skipsLabel.append(skips,el("span","Include unanswered questions"));
 if(priorityTarget){panel.insertBefore(el("p","Practise up to 20 of your most important unresolved questions."),controls);panel.insertBefore(skipsLabel,controls);panel.insertBefore(smart,controls);}
 const next=button("Load more",()=>load(true));
 actions.append(toggle,selectPage,retry,retryPending);footer.append(clear);navigation.append(next);
 const summary=el("div",null,"nb-summary");
 const cards=new Map();
 for(const [key,title] of [["active","Needs practice"],["repeated","Repeated mistakes"],["mastered","Mastered"]]){
   const b=button("",()=>{selects[0].value=key;selects[0].onchange();});
   const num=el("strong","0");
   b.append(num,el("span",title));summary.append(b);cards.set(key,{b,num});
 }
 const practise=button("Practise all",()=>openPractice());
 const choose=button("Select questions",()=>{
   selecting=!selecting;
   if(!selecting)selected.clear();
   render();
 });
 const toolbar=el("div",null,"nb-actions nb-toolbar");
 const filters=el("details",null,"nb-options");
 const filterTitle=el("summary","Filters");
 let installed=false;
 function setupSummary(data){
   if(!data || !["active","repeated","mastered"].every(k=>Number.isInteger(data[k])&&data[k]>=0))return;
   totals=data;
   if(installed)return;
   installed=true;
   root.classList.add("nb-interactive");
   info.remove();
   cover.querySelector(".nb-page").hidden=true;
   coverText.querySelector("p").textContent="Correct a mistake to master it. Your original score stays the same.";
   toolbar.append(practise,choose);
   filters.append(filterTitle,controls,toggle);
   paper.insertBefore(summary,pageLine);
   paper.insertBefore(toolbar,pageLine);
   paper.insertBefore(filters,pageLine);
   paper.insertBefore(actions,pageLine);
   paper.insertBefore(status,pageLine);
 }
 function sync(){
   const locked=busy||!!pending;
   if(installed){
     for(const [key,{b,num}] of cards){
       num.textContent=String(totals[key]);
       b.disabled=locked||legacy;
       b.setAttribute("aria-pressed",String(filter.state===key&&!legacy));
     }
     summary.hidden=toolbar.hidden=legacy;
     choose.textContent=selecting?"Cancel selection":"Select questions";
     choose.disabled=locked||filter.state==="removed";
     const total=totals[filter.state];
     practise.textContent="Practise all"+(total==null?"":" ("+total+")");
     practise.disabled=locked||!rows.some(x=>x.disposition!=="removed");
     practise.hidden=filter.state==="removed";
     footer.hidden=!selecting||legacy;
     paper.classList.toggle("nb-selecting",selecting);
     filterTitle.textContent=filter.state==="active"?"Filters":"Filters · "+selects[0].selectedOptions[0].textContent;
   }
   for(const s of selects)s.disabled=locked||legacy;
   untag.disabled=locked||legacy;toggle.disabled=locked;smart.disabled=locked||legacy;skips.disabled=locked||legacy;
   toggle.textContent=legacy?"Back to verified mistakes":"Older mistake evidence";
   selectPage.hidden=clear.hidden=retry.hidden=legacy||(installed&&!selecting);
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
         if(previews.get(id)?.error===403)return;
         if(data?.stable_id!==id||typeof data.question!=="string")throw Error("invalid preview");
         previews.set(id,{text:data.question});paintQuestion(id);
       }catch(e){
         if(invalid)return;
         if(e?.status===401||client.snapshot().invalidated){invalidate();return;}
         if(version!==generation||!root.isConnected)return;
         if(previews.get(id)?.error===403)return;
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
     gutter.append(el("span",(installed?"":"Q.")+(i+1),"nb-number"));
     if(!legacy&&x.disposition!=="removed"&&(!installed||selecting)){
       const check=el("input");check.type="checkbox";check.checked=selected.has(x.stable_id);check.setAttribute("aria-label","Select question "+(i+1));
       check.onchange=()=>{if(check.checked&&selected.size<50)selected.add(x.stable_id);else selected.delete(x.stable_id);check.checked=selected.has(x.stable_id);sync();};gutter.append(check);
     }
     card.append(gutter,content);
     if(legacy){content.append(el("p","Historical mistake evidence","nb-meta"),el("p",x.legacy_wrong_claims+" historical incorrect claim(s) · Not server verified"+(x.also_certified?" · Also in verified notebook":"")));list.append(card);continue;}
     const labels=[x.taxonomy?.period_id,x.taxonomy?.writer_id,x.taxonomy?.topic_id,x.exam_id].filter(Boolean).map(label);
     if(x.source_set){
       const source=x.source_set.replace(/[-_]+/g," ").replace(/\b(ugc|net|pyq|pgt|tgt|mcq|ii|iii)\b/gi,t=>t.toUpperCase()).replace(/\b[a-z]/g,t=>t.toUpperCase());
       labels.unshift(source);
     }
     const meta=el("div",null,"nb-question-meta");meta.append(el("span",[...new Set(labels)].join(" · ")||"Not tagged","nb-meta"),el("span","Wrong × "+x.wrong_count,"nb-wrong"));content.append(meta);
     const question=el("div",null,"nb-question-slot");questionNodes.set(x.stable_id,question);content.append(question);
     if(x.disposition==="removed")question.append(el("p","Removed question. Restore to practise again.","nb-question-state"));
     else paintQuestion(x.stable_id);
     const progress=el("div",null,"nb-mastery"),ticks=el("span",null,"nb-ticks");
     const n=x.mastered?2:Math.max(0,Math.min(2,x.revision_correct_count||0));
     for(let j=0;j<2;j++){const tick=el("span",j<n?"✓":"",j<n?"nb-tick done":"nb-tick");tick.setAttribute("aria-hidden","true");ticks.append(tick);}
     ticks.append(el("span",n+"/2"));progress.append(el("span",x.mastered?"Mastered":"Mastery progress"),ticks);content.append(progress);
     const row=el("div",null,"nb-actions nb-card-actions");
     if(x.disposition==="removed")row.append(button("Restore",()=>mutate(x.stable_id,"restore")));
     else{row.append(action("Retry","retry",()=>totals?openPractice(x.stable_id):start([x.stable_id])),action(x.disposition==="keep"?"Unkeep":"Keep","keep",()=>mutate(x.stable_id,x.disposition==="keep"?"restore":"keep")),action("Remove","remove",()=>mutate(x.stable_id,"remove")));}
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
     if(!legacy)setupSummary(data.totals);
     rows=append?[...rows,...data.items.filter(x=>!rows.some(y=>y.stable_id===x.stable_id))]:data.items;
     cursor=data.next_cursor||null;
     // The server also returns a cursor on an exactly full final page.
     if(!legacy&&rows.length===totals?.[filter.state])cursor=null;
     status.textContent=legacy?data.reported_wrong_claims+" historical incorrect claim(s); "+data.unresolved_wrong_claims+" unresolved. Read only; not included in mastery.":installed?"":rows.length+" question(s) shown.";
   }catch(e){
     if(!invalid)fail(e);
     if(!invalid)status.append(" ",button("Try again",()=>load(append)));
   }finally{busy=false;if(!invalid)render();}
 }
 // A session is just a queue of IDs in memory. Opening or closing it has no scoring side effects.
 function openPractice(first,only=false){
   if(invalid||busy||pending||dialog||!totals)return;
   const ids=rows.filter(x=>x.disposition!=="removed"&&(!only||selected.has(x.stable_id))).map(x=>x.stable_id);
   if(!ids.length)return;
   const startAt=first?ids.indexOf(first):0;
   if(startAt<0)return;
   const queue=ids.slice(startAt);
   const wrap=only?[]:ids.slice(0,startAt);
   const total=only?ids.length:totals[filter.state];
   const modal=el("dialog",null,"nb-drill");
   dialog=modal;
   const counter=el("span",null,"nb-position");
   const sound=button("",()=>{
     window.akStudy?.toggleSound();
     soundLabel();
   });
   function soundLabel(){
     const on=window.akStudy?.sound;
     sound.textContent=on?"Sound on":"Sound off";
     sound.setAttribute("aria-pressed",String(!!on));
     sound.hidden=!window.akStudy;
   }
   soundLabel();
   const close=button("×",()=>modal.close());
   close.setAttribute("aria-label","Close practice");
   const head=el("header");
   head.append(counter,sound,close);
   const content=el("div",null,"nb-drill-body");
   modal.append(head,content);
   modal.setAttribute("aria-label","Practise mistakes");
   root.append(modal);
   let index=0,saving=false,closed=false,changed=false,refresh=false,unconfirmed=null;
   const mounted=()=>!invalid&&root.isConnected;
   function refreshList(){
     if(!mounted())return;
     busy=false;
     reset();
     load(false);
   }
   // The server might have committed the pick before the response was lost.
   // Check its request ID on close. Only a deliberate retry can resubmit it.
   async function reconcile(retry=false){
     if(!mounted()||!unconfirmed)return;
     const {id,version,previous,request,slot}=unconfirmed;
     status.textContent=retry?"Saving your answer…":"Checking your saved progress…";
     try{
       if(retry){
         const result=await client.notebookAnswer(id,version,previous,request,slot);
         if(result?.stable_id===id&&result.request_id===request)return refreshList();
       }else{
         const latest=await client.notebookQuestion(id);
         // A newer answer or version also supersedes this retry.
         if(latest?.stable_id===id&&(latest.previous!==previous||latest.version!==version))return refreshList();
       }
     }catch(e){
       if(e?.status===401||client.snapshot().invalidated){invalidate();return;}
       if([403,409].includes(e?.status))return refreshList();
     }
     if(!mounted())return;
     const retrySave=button("Retry save",()=>reconcile(true));
     status.replaceChildren("Save not confirmed. ",retrySave," ",button("Reload notebook",refreshList));
     retrySave.focus();
   }
   const active=()=>!invalid&&modal.open&&root.isConnected&&dialog===modal;
   const release=()=>{
     if(invalid||!root.isConnected)return;
     if(refresh&&!unconfirmed)return refreshList();
     busy=!!unconfirmed;
     if(changed){
       // Prune only after the final answer, including a retry within the Mastered view.
       if(["active","repeated"].includes(filter.state))rows=rows.filter(x=>!x.mastered);
       if(filter.state==="mastered")rows=rows.filter(x=>x.mastered);
       const anchor=window.scrollY;
       render();
       window.scrollTo(0,anchor);
     }else sync();
     if(unconfirmed)return reconcile();
     if(!rows.length&&cursor)load(true);
   };
   modal.onclose=()=>{
     closed=true;
     dialog=null;
     modal.remove();
     if(!saving)release();
     else status.textContent="Saving your answer…";
   };
   modal.showModal();
   busy=true;sync();
   function advanceButton(){
     const more=index+1<queue.length||wrap.length||(!only&&cursor&&index+1!==total);
     return more?button("Next mistake",nextQuestion):button("Back to notebook",()=>modal.close());
   }
   function problem(e,retry){
     if(e?.status===401||client.snapshot().invalidated){invalidate();return;}
     if(!active()&&!saving)return;
     if(e?.status===409)refresh=true;
     if(e?.status===403&&queue[index]){
       // Access may have changed since the preview was fetched.
       status.textContent="";
       previews.set(queue[index],{error:403});
       selected.delete(queue[index]);
       changed=true;
     }
     if(!active())return;
     const error=el("p",e?.status===403?"This question is no longer available.":
       e?.status===409?"Your progress changed. Reload this question.":
       "Could not confirm this request. Check your connection and try again.");
     error.setAttribute("role","alert");
     content.replaceChildren(error);
     if(e?.status!==403)content.append(button(e?.status===409?"Reload question":"Try again",e?.status===409?show:retry));
     if(e?.status===403)content.append(advanceButton());
   }
   async function show(){
     counter.textContent="Question "+(index+1)+(total!=null?" of "+total:"");
     const loading=el("p","Loading question…");
     loading.setAttribute("role","status");
     content.replaceChildren(loading);
     try{
       while(index>=queue.length&&!only&&cursor){
         const page=await client.notebook({...filter,after:cursor,limit:20});
         if(!active())return;
         if(!Array.isArray(page?.items)||page.next_cursor===cursor)throw Error("Invalid page");
         cursor=page.next_cursor||null;
         for(const item of page.items){
           if(rows.some(r=>r.stable_id===item.stable_id))continue;
           rows.push(item);
           if(item.disposition!=="removed")queue.push(item.stable_id);
         }
         if(rows.length===total)cursor=null;
         changed=true;
       }
       if(index>=queue.length&&wrap.length)queue.push(...wrap.splice(0));
       const id=queue[index];
       if(!id){
         counter.textContent="Practice complete";
         content.replaceChildren(el("h2","You reached the end."),button("Back to notebook",()=>modal.close()));
         return;
       }
       const q=await client.notebookQuestion(id);
       if(!active())return;
       if(q?.stable_id!==id||!Number.isInteger(q.version)||!q.question||!Array.isArray(q.options)||q.options.length!==4)
         throw Error("Invalid question");
       draw(q);
     }catch(e){problem(e,show);}
   }
   function nextQuestion(){index++;show();}
   function draw(q){
     const title=el("h2",q.question);
     title.tabIndex=-1;
     content.replaceChildren();
     if(q.passage?.text){
       const passage=el("details",null,"nb-passage");
       passage.open=true;
       passage.append(el("summary",q.passage.title||"Read the passage"),el("p",q.passage.text));
       if(q.passage.attribution)passage.append(el("small",q.passage.attribution));
       content.append(passage);
     }
     content.append(title);
     if(q.note)content.append(el("p",q.note));
     const choices=el("div",null,"nb-choices");
     const feedback=el("div",null,"nb-feedback");
     feedback.setAttribute("aria-live","polite");
     const actions=el("div",null,"nb-drill-actions");
     const buttons=q.options.map((option,i)=>{
       const pick=button("",()=>answer(i+1,crypto.randomUUID()));
       pick.append(el("span","ABCD"[i]),el("span",option));
       choices.append(pick);
       return pick;
     });
     content.append(choices,feedback,actions);
     title.focus({preventScroll:true});
     content.scrollTop=0;
     async function answer(slot,request){
       if(!active()||saving)return;
       saving=true;
       buttons.forEach((b,i)=>{b.disabled=true;b.classList.toggle("picked",i===slot-1);});
       actions.replaceChildren();
       feedback.textContent="Checking and saving…";
       try{
         const result=await client.notebookAnswer(q.stable_id,q.version,q.previous,request,slot);
         if(invalid||!root.isConnected)return;
         const key=result?.correct_slot;
         if(result?.stable_id!==q.stable_id||result.request_id!==request||
           !Number.isInteger(key)||key<1||key>4||result.mastered!==(key===slot))throw Error("Invalid feedback");
         const ok=key===slot;
         unconfirmed=null;
         q.previous=request;
         changed=true;
         updateProgress(q.stable_id,ok);
         if(!active())return;
         window.akStudy?.tone(ok?"right":"wrong");
         buttons[key-1].classList.add("right");
         if(!ok)buttons[slot-1].classList.add("wrong");
         feedback.className="nb-feedback "+(ok?"correct":"incorrect");
         feedback.replaceChildren(el("strong",ok?"Correct!  ·  2/2 Mastered":"Incorrect  ·  0/2"));
         if(!ok)feedback.append(el("p","Correct answer — "+"ABCD"[key-1]+". "+q.options[key-1]));
         feedback.append(el("h3","Explanation"),el("p",result.explanation||"No explanation is available for this question."));
         const action=ok?advanceButton():
           button("Try again",()=>draw(q));
         actions.append(action);
         action.focus({preventScroll:true});
         feedback.scrollIntoView({block:"nearest"});
       }catch(e){
         if(e?.status===401||client.snapshot().invalidated){invalidate();return;}
         if([403,409].includes(e?.status)){unconfirmed=null;problem(e,show);return;}
         unconfirmed={id:q.stable_id,version:q.version,previous:q.previous,request,slot};
         if(!active())return;
         feedback.textContent="Save not confirmed. Check your connection and retry.";
         actions.append(button("Retry save",()=>answer(slot,request)));
       }finally{
         saving=false;
         if(closed)release();
       }
     }
   }
   show();
 }
 function updateProgress(id,correct){
   const item=rows.find(x=>x.stable_id===id);
   if(!item)return;
   const repeated=!item.mastered&&item.wrong_count>=2;
   if(Boolean(item.mastered)!==correct){
     totals.active+=correct?-1:1;
     totals.mastered+=correct?1:-1;
   }
   if(!correct)item.wrong_count++;
   item.mastered=correct;
   item.revision_correct_count=correct?2:0;
   totals.repeated+=Number(!correct&&item.wrong_count>=2)-Number(repeated);
   if(correct||filter.state==="mastered")selected.delete(id);
   status.textContent="";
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
