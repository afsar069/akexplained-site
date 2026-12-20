// Account adapter for data-iq markup. No legacy writes or storage.
// Every displayed option maps to an immutable canonical slot (1..4).
export function instantPermutation(attemptId,q){
 const opts=q.options;if(!Array.isArray(opts)||(opts.length<2||opts.length>4))throw Error("unsupported options");
 const order=opts.map((_,i)=>i);
 if(opts.length===2&&opts.every(o=>/^(true|false|yes|no)$/i.test(o.trim())))return order;
 if(opts.some(o=>/\b(all|none|both|neither)\b[^,]*\b(above|below)\b/i.test(o)||/\bboth\s+[A-D]\b|\b[A-D]\s+(and|&)\s+[A-D]\b|^\s*[A-D]\s*$/.test(o)))return order;
 let h=2166136261;for(const ch of attemptId+"|"+q.id){h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;}
 for(let i=order.length-1;i>0;i--){h=(Math.imul(h,1664525)+1013904223)>>>0;const j=h%(i+1);[order[i],order[j]]=[order[j],order[i]];}
 return order;
}
export async function mountInstant({root,client,navigate=url=>location.assign(url),attemptId,remember,directStart=false,revisionEnabled=true}){
 const by=id=>root.querySelector("#"+id),e={};for(const id of ["iqSetup","iqPlay","iqResult","iqResume","iqResumeTxt","iqResumeGo","iqResumeDrop","iqCount","iqMinus","iqPlus","iqHint","iqSum","iqStart","iqLoadErr","iqMeta","iqScore","iqBar","iqQ","iqOpts","iqFb","iqVerdict","iqRight","iqWhy","iqNext","iqStop","iqRRight","iqRTotal","iqRPct","iqRNote","iqRSeen","iqRMissed","iqAgain","iqChange"])e[id]=by(id);
 const bank="iq-"+root.dataset.bank,levels=(root.dataset.levels||"easy,hard").split(","),max=Number(root.dataset.max)||50,letters=["A","B","C","D"];
 let invalid=false,busy=false,pending=null,a=null,questions=[],feedback=new Map(),i=0,last=null;
 const status=document.createElement("p");status.setAttribute("role","status");status.className="iq-sum";root.prepend(status);
 const retry=document.createElement("button");retry.type="button";retry.className="iq-btn";retry.textContent="Retry same request";retry.hidden=true;root.prepend(retry);
 const level=()=>root.querySelector('input[name="iqLevel"]:checked')?.value||levels[0];
 const count=()=>Math.max(10,Math.min(max,Math.trunc(Number(e.iqCount.value)||10)));
 const show=x=>["iqSetup","iqPlay","iqResult"].forEach(k=>e[k].hidden=k!==x);
 const live=()=>!invalid&&!client.snapshot().invalidated;
 const sync=()=>{const locked=busy||!!pending;root.querySelectorAll("button,input").forEach(b=>{if(b!==retry&&!b.closest(".study-tools"))b.disabled=locked||b.dataset.permanentDisabled==='true';});retry.hidden=!pending||busy;retry.disabled=busy;};
 function invalidate(){if(invalid)return;invalid=true;client.invalidate();a=null;questions=[];feedback.clear();pending=null;root.textContent="Your account changed. Log in again.";}
 root.addEventListener("instant-account-change",invalidate);
 function setup(){e.iqCount.value=count();e.iqHint.textContent="Choose any number from 10 to "+max+".";e.iqSum.textContent=level()+" · "+count()+" questions";show("iqSetup");}
 function changeCount(n){e.iqCount.value=n;setup();}
 e.iqMinus.onclick=()=>changeCount(count()-1);e.iqPlus.onclick=()=>changeCount(count()+1);e.iqCount.onchange=setup;e.iqCount.oninput=()=>{e.iqSum.textContent=level()+" · "+count()+" questions";};
 root.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>changeCount(Number(b.dataset.n)));root.querySelectorAll('input[name="iqLevel"]').forEach(b=>b.onchange=setup);
 function err(error){if(error?.status===401||client.snapshot().invalidated){invalidate();return;}if([400,403,409].includes(error?.status)){pending=null;status.textContent=error.status===409?"Saved state changed. Reload or continue your saved quiz.":"This quiz or question is no longer available.";}else status.textContent="Request not confirmed. Retry the same request to avoid duplicate answers.";}
 async function execute(){
   if(!live()||busy||!pending)return;busy=true;sync();const p=pending;status.textContent="Saving…";
   try{
     if(p.kind==="start"){
       const started=await client.instantStart(p.requestId,bank,p.level,p.count);
       if(!live())return;
       await restore(started.id);
     }else if(p.kind==="answer"){
       const r=await client.instantAnswer(p.id,p.expected,p.index,p.slot);
       if(!live())return;a=r.attempt;feedback.set(r.index,r);window.akStudy?.tone(r.selected_slot===r.correct_slot?"right":"wrong");paint();
     }else if(p.kind==="revision"){
       const r=await client.startRevision(p.id,p.requestId,"both");if(!live())return;navigate("/attempt-revision-test/?attempt="+encodeURIComponent(r.id));
     }else if(p.kind==="finish"){
       a=await client.instantFinish(p.id,p.expected);if(!live())return;result();
     }
     if(!live())return;pending=null;status.textContent="Saved to your account.";
   }catch(error){if(live()||error?.status===401)err(error);}
   finally{busy=false;if(live()){if(directStart&&!pending&&!a)setup();sync();}}
 }
 retry.onclick=execute;
 function start(l=level(),n=count()){if(!live()||busy||pending)return;last={level:l,count:n};pending={kind:"start",requestId:crypto.randomUUID(),level:l,count:n};execute();}
 async function restore(id){
   const r=await client.instantResume(id);if(!live())return;
   if(r.attempt.set_id!==bank||!levels.includes(r.level))throw Object.assign(Error("wrong quiz"),{status:403});
   a=r.attempt;questions=r.questions;feedback=new Map(r.feedback.map(f=>[f.index,f]));last={level:r.level,count:a.question_count};
   remember?.(a.id);
   if(a.completed_at){result();return;}
   if(r.status==="expired"){a=await client.instantFinish(a.id,a.state_version);if(live())result();return;}
   i=questions.findIndex((q,j)=>!feedback.has(j+1));if(i<0)i=questions.length-1;
   show("iqPlay");paint();
 }
 function paint(){
   const q=questions[i],perm=instantPermutation(a.id,q),f=feedback.get(i+1);
   window.akStudy?.question(q,{set:a.set_id,level:last?.level,index:i,label:"Daily Quiz · "+a.set_id});
   e.iqMeta.textContent=(last?.level||"")+" · Question "+(i+1)+" of "+questions.length;
   e.iqScore.textContent="Right so far: "+[...feedback.values()].filter(x=>x.selected_slot===x.correct_slot).length;
   e.iqBar.style.width=Math.round(100*feedback.size/questions.length)+"%";e.iqQ.textContent=q.question;
   e.iqOpts.replaceChildren();perm.forEach((canonical,k)=>{const li=document.createElement("li"),b=document.createElement("button");b.type="button";b.className="iq-opt";b.dataset.k=k;const letter=document.createElement("span"),txt=document.createElement("span");letter.className="iq-letter";letter.textContent=letters[k];txt.className="iq-text";txt.textContent=q.options[canonical];b.append(letter,txt);li.append(b);e.iqOpts.append(li);
    if(f){b.setAttribute("aria-disabled","true");b.classList.add(canonical+1===f.correct_slot?"is-right":canonical+1===f.selected_slot?"is-wrong":"is-dim");}
    b.onclick=()=>{if(!live()||busy||pending||feedback.has(i+1))return;pending={kind:"answer",id:a.id,expected:a.state_version,index:i+1,slot:canonical+1};execute();};
   });
   e.iqFb.hidden=!f;e.iqNext.hidden=!f;
   if(f){const ok=f.selected_slot===f.correct_slot;e.iqFb.className="iq-fb "+(ok?"is-right":"is-wrong");e.iqVerdict.textContent=ok?"Correct":"Not quite";e.iqRight.hidden=ok;e.iqRight.textContent="The right answer is "+letters[perm.indexOf(f.correct_slot-1)]+": "+q.options[f.correct_slot-1]+".";e.iqWhy.textContent=f.explanation||"";e.iqWhy.hidden=!f.explanation;e.iqNext.textContent=i<questions.length-1?"Next question →":"See your result →";}
 }
 function finish(){if(!live()||busy||pending||!a)return;pending={kind:"finish",id:a.id,expected:a.state_version};execute();}
 e.iqNext.onclick=()=>{if(!live()||busy||pending)return;if(i<questions.length-1){i++;paint();}else finish();};e.iqStop.onclick=finish;
 function result(){
   show("iqResult");e.iqRRight.textContent=a.correct;e.iqRTotal.textContent=a.answered;e.iqRPct.textContent=(a.answered?Math.round(100*a.correct/a.answered)+"% right of answered":"No questions answered")+" · "+(last?.level||"");
   e.iqRNote.textContent="Your result is saved to your account.";e.iqRSeen.textContent=a.answered+" answered · "+(a.question_count-a.answered)+" unanswered.";
   e.iqRMissed.replaceChildren();for(const [j,f] of feedback){if(f.selected_slot===f.correct_slot)continue;const q=questions[j-1],box=document.createElement("div");box.className="iq-miss";for(const t of [q.question,"Your answer: "+q.options[f.selected_slot-1],"Right answer: "+q.options[f.correct_slot-1],f.explanation||""]){const p=document.createElement("p");p.textContent=t;box.append(p);}e.iqRMissed.append(box);}
   if(revisionEnabled){const rev=document.createElement("button");rev.type="button";rev.className="iq-btn";rev.textContent="Practise wrong and unanswered";rev.dataset.permanentDisabled=String(a.correct===a.question_count);rev.disabled=a.correct===a.question_count;rev.onclick=()=>{if(!live()||busy||pending||a.correct===a.question_count)return;pending={kind:"revision",id:a.id,requestId:crypto.randomUUID()};execute();};e.iqRMissed.append(rev);}
 }
 e.iqStart.onclick=()=>start();e.iqAgain.onclick=()=>start(last?.level,last?.count);e.iqChange.onclick=setup;
 document.addEventListener("keydown",event=>{if(!live()||busy||pending||e.iqPlay.hidden||event.ctrlKey||event.metaKey||event.altKey||/INPUT|SELECT|TEXTAREA/.test(event.target?.tagName||""))return;let k="1234".indexOf(event.key);if(k<0)k="abcd".indexOf(event.key.toLowerCase());if(k>=0)e.iqOpts.querySelector('[data-k="'+k+'"]')?.click();});
 if (remember && !attemptId) {
   const options=new URLSearchParams(location.search);
   for (const input of root.querySelectorAll('input[name="iqLevel"]')) {
     if (input.value===options.get('level')) input.checked=true;
   }
   if (/^\d{1,2}$/.test(options.get('n'))) e.iqCount.value=options.get('n');
   const hint=document.createElement('p');
   hint.className='iq-sum';
   hint.append('Account saving is on. Wait for the save confirmation before leaving. ');
   const ordinary=document.createElement('a'), url=new URL(location.href);
   url.searchParams.delete('account-practice');
   ordinary.href=url.href;
   ordinary.textContent='Use regular practice';
   hint.append(ordinary);
   e.iqSetup.prepend(hint);
 }
 setup();e.iqResume.hidden=true;busy=true;sync();
 if(directStart){e.iqSetup.hidden=true;status.textContent="Checking for a saved quiz…";}
 if(attemptId){
   try{await restore(attemptId);if(live())status.textContent="Saved quiz restored.";}
   catch(error){if(live()||error?.status===401)err(error);if(live()){e.iqSetup.hidden=true;status.textContent="This saved quiz could not be opened. Reload to try again.";}}
   finally{busy=false;if(live())sync();}
   return {invalidate};
 }
 try{const h=await client.history({setId:bank,limit:directStart?50:20});if(!live())return;
   if(directStart){
     const active=h.items.find(x=>x.mode==="daily"&&x.set_id===bank&&x.status==="in_progress"&&x.level===level());
     if(active){
       await restore(active.id);
       if(live())status.textContent="Saved quiz restored.";
     }else{
       last={level:level(),count:count()};
       pending={kind:"start",requestId:crypto.randomUUID(),...last};
       busy=false;
       await execute();
     }
     return {invalidate};
   }
   if(remember){
     const results=h.items.filter(x=>x.mode==="daily"&&x.status==="completed");
     if(results.length){
       const list=document.createElement('details'), title=document.createElement('summary');
       title.textContent='Recent quiz results';
       list.append(title);
       for(const result of results){
         const row=document.createElement('p'),link=document.createElement('a'),url=new URL(location.href);
         url.searchParams.set('attempt',result.id);
         link.href=url.href;
         link.textContent='View result · '+new Date(result.completed_at).toLocaleString();
         row.append(link);list.append(row);
       }
       e.iqSetup.append(list);
     }
   }
   const item=h.items?.find(x=>x.mode==="daily"&&x.status!=="completed");if(item){e.iqResume.hidden=false;e.iqResumeTxt.textContent="You have a saved quiz in progress.";e.iqResumeGo.onclick=async()=>{if(!live()||busy||pending)return;busy=true;sync();try{await restore(item.id);if(live())status.textContent="Saved quiz restored.";}catch(error){if(live())err(error);}finally{busy=false;if(live())sync();}};e.iqResumeDrop.onclick=()=>{e.iqResume.hidden=true;};}}
 catch(error){if(error?.status===401)invalidate();else if(live())status.textContent="Could not load saved quizzes. Reload to try again.";}
 finally{
   busy=false;
   if(live()){
     if(directStart&&e.iqPlay.hidden&&e.iqResult.hidden&&!pending)setup();
     sync();
   }
 }
 return {invalidate};
}
