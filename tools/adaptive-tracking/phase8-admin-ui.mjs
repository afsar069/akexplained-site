// Read-only aggregate analytics. Explicit staging host only, no student IDs or answer keys.
const labels={exam:"Exam",revision:"Revision",daily:"Daily Quiz"};
const n=v=>Number(v).toLocaleString("en-IN"),pct=v=>v===null?"Not available":n(v)+"%";
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const note=s=>el("p",s,"small p8a-note");
function metric(label,value){const x=el("div",undefined,"p8a-metric");x.append(el("span",label),el("strong",value));return x;}
function row(label,value){const x=el("div",undefined,"p8a-row");x.append(el("span",label),el("strong",value));return x;}
export function mountAdminAnalytics({root,gate,isCurrent=()=>true,onDenied=()=>{}}){
 const panel=el("section",undefined,"acctcard p8a");panel.id="p8AdminAnalytics";panel.setAttribute("aria-labelledby","p8AdminTitle");root.append(panel);
 const title=el("h2","Tracked learning analytics");title.id="p8AdminTitle";
 const controls=el("div",undefined,"p8a-controls"),label=el("label","Topic difficulty by activity"),select=el("select");for(const [k,v] of Object.entries(labels)){const opt=el("option",v);opt.value=k;select.append(opt);}label.append(select);
 const refresh=el("button","Refresh analytics","btn");refresh.type="button";controls.append(label,refresh);
 const status=el("p","Loading analytics…");status.setAttribute("role","status");const dataBox=el("div");panel.append(title,note("Completed tracked attempts only. The student roster above keeps its existing records."),controls,status,dataBox);
 const css=el("link");css.rel="stylesheet";css.href="/phase8-admin.css";document.head.append(css);
 let client=null,invalid=false,epoch=0,mode="exam";
 const alive=()=>!invalid&&panel.isConnected&&isCurrent()&&(!client||!client.snapshot().invalidated);
 function invalidate(){if(invalid)return;invalid=true;epoch++;client?.invalidate();panel.replaceChildren(note("Admin access is no longer available. Log in again."));}
 function render(r){
   dataBox.replaceChildren();const a=r.activity,d=r.difficulty,c=r.revision;
   const grid=el("div",undefined,"p8a-grid");grid.append(metric("Tracked learners (all time)",n(a.tracked_learners)),metric("Active last 7 days",n(a.active_7d)),metric("Active last 30 days",n(a.active_30d)));dataBox.append(grid);
   if(!a.tracked_learners)dataBox.append(note("No completed tracked attempts yet."));
   dataBox.append(el("h3","Performance · last 30 days"));
   for(const [k,v] of Object.entries(labels)){const m=r.mode_totals[k];dataBox.append(row(v,pct(m.accuracy_pct)),note(n(m.completed_attempts)+" completed · "+n(m.correct)+" correct / "+n(m.question_opportunities)+" assigned · "+n(m.unanswered)+" unanswered"));}
   dataBox.append(note("Accuracy includes unanswered questions. These are activity totals, not unique questions or rank."));
   dataBox.append(el("h3","Topic difficulty · "+labels[mode]),row("Repeated wrong learner-question pairs",n(d.repeated_wrong_pairs)),note("At least 3 learners and 10 distinct learner-question-version answers per topic. Latest answer per learner and version; ordered lowest accuracy first."));
   if(!d.groups.length)dataBox.append(note("Not enough tracked evidence to show topic difficulty."));
   for(const g of d.groups){const block=el("div",undefined,"p8a-topic");block.append(row(g.name,pct(g.accuracy_pct)),note(n(g.learners)+" learners · "+n(g.samples)+" distinct learner-question-version answers"));dataBox.append(block);}
   if(d.eligible_group_count>d.groups.length)dataBox.append(note("Showing "+d.groups.length+" of "+d.eligible_group_count+" eligible topics."));
   dataBox.append(el("h3","Linked revision outcomes · last 30 days"));
   if(!c.comparable_attempts)dataBox.append(note("No comparable linked revisions yet."));
   else dataBox.append(row("Selected-question accuracy",pct(c.selected_subset_accuracy_pct)),row("Wrong answers corrected",n(c.corrected_wrong)),row("Previously unanswered corrected",n(c.corrected_unanswered)),note(n(c.comparable_attempts)+" comparable revisions · "+n(c.matched_opportunities)+" matched opportunities."));
   dataBox.append(note("Up to the 100 most recent linked revisions. This is not overall exam improvement or proof of causal impact."));
 }
 async function load(){
   if(!alive())return;const seq=++epoch,selected=mode;dataBox.replaceChildren();status.textContent="Loading analytics…";
   try{
     if(!client){const created=await gate.createClient();if(!alive()||seq!==epoch){created?.invalidate();return;}client=created;if(!client){invalidate();onDenied();return;}}
     const r=await client.adminOverview(selected);if(!alive()||seq!==epoch)return;render(r);status.textContent="";
   }catch(e){if(seq!==epoch)return;if(e?.status===401||e?.status===403||client?.snapshot().invalidated){invalidate();onDenied();return;}if(alive())status.textContent="Could not load analytics. Use Refresh analytics to retry.";}
 }
 select.onchange=()=>{mode=select.value;load();};refresh.onclick=load;
 load();return {invalidate};
}
