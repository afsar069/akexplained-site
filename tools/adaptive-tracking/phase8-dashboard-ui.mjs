// Staging-only student analytics. Read-only, no writes to legacy progress/rank.
const num=n=>Number(n).toLocaleString("en-IN");
const pct=n=>n===null?"Not available":num(n)+"%";
const labels={exam:"Exam",revision:"Revision",daily:"Daily Quiz"};
const dimensions={topic:"Topics",writer:"Writers",period:"Literary periods"};
const stateLabels={strength:"Strength",needs_practice:"Needs practice",insufficient:"Not enough answers",untagged:"No verified tag"};
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function metric(label,value,caption){const x=el("div",undefined,"p8-metric");x.append(el("span",label),el("strong",value));if(caption)x.append(el("small",caption));return x;}
function heading(text){return el("h3",text,"p8-heading");}
function listItem(label,value){const row=el("div",undefined,"p8-row");row.append(el("span",label),el("strong",value));return row;}
function note(s){return el("p",s,"small p8-note");}
function button(s,cb){const b=el("button",s,"btn");b.type="button";b.onclick=cb;return b;}
function selectControl(label,values,selected,onchange){
 const wrap=el("label",undefined,"p8-select"),s=el("select");wrap.append(el("span",label),s);
 for(const [v,name] of Object.entries(values)){const o=el("option",name);o.value=v;s.append(o);}s.value=selected;s.onchange=()=>onchange(s.value);return wrap;
}
export function mountStudentAnalytics({root,gate,loadNames,isCurrent=()=>true}){
 const panel=el("section",undefined,"acctcard dashcard p8-analytics");panel.id="p8StudentAnalytics";panel.setAttribute("aria-labelledby","p8AnalyticsTitle");
 const h=el("h2","Learning analytics");h.id="p8AnalyticsTitle";panel.append(h,note("Saved completed attempts. Separate from your existing progress and rank."));
 const status=el("p","Loading learning analytics…");status.setAttribute("role","status");
 const summary=el("div"),detail=el("div");panel.append(status,summary,detail);root.append(panel);
 let client=null,invalid=false,epoch=0,overview=null,mode="exam",dimension="topic",data=null,names=new Map(),loading=false;
 const alive=()=>!invalid&&panel.isConnected&&isCurrent()&&(!client||!client.snapshot().invalidated);
 function invalidate(){if(invalid)return;invalid=true;epoch++;client?.invalidate();overview=null;data=null;names.clear();panel.replaceChildren(el("p","Your account changed. Log in again."));}
 function failure(err,where){
   if(err?.status===401||client?.snapshot().invalidated){invalidate();return;}
   if(!alive())return;
   const target=where==="summary"?status:detail;target.replaceChildren(note(err?.status===503?"Learning analytics are unavailable right now.":"Could not load learning analytics."));
   target.append(button("Try again",where==="summary"?loadOverview:loadDetail));
 }
 function renderOverview(){
   summary.replaceChildren();const x=overview,h=x.historical_unique,m=x.notebook,r=x.recent_30d,c=x.recent_linked_revision,l=x.legacy_claims;
   if(!Object.values(x.mode_totals).some(t=>t.completed_attempts))summary.append(note("No completed tracked attempts yet. Your earlier dashboard progress is unchanged."));
   const grid=el("div",undefined,"p8-metrics");grid.append(metric("Unique questions answered",num(h.unique_answered),"Historical tracked attempts"),metric("Latest answers correct",num(h.latest_answer_correct),"One latest answer per question"),metric("Unresolved mistakes",num(m.unresolved),num(m.repeated_unresolved)+" repeated"),metric("Mastered questions",num(m.mastered),"Two qualifying revision corrections"));summary.append(grid);
   summary.append(heading("Performance by activity"));
   for(const [k,label] of Object.entries(labels)){const t=x.mode_totals[k];const row=el("div",undefined,"p8-mode");row.append(listItem(label,pct(t.accuracy_pct)),note(num(t.completed_attempts)+" completed · "+num(t.correct)+" correct / "+num(t.question_opportunities)+" assigned · "+num(t.unanswered)+" unanswered"));summary.append(row);}
   summary.append(note("Accuracy above includes unanswered questions. Repeated attempts count as activity, not unique progress."));
   const recent=el("div",undefined,"p8-block");recent.append(heading("Last 30 days"),listItem("Completed attempts",num(r.completed_attempts)),listItem("Active UTC days",num(r.active_utc_days)),listItem("Answers recorded",num(r.answered)));summary.append(recent);
   const linked=el("div",undefined,"p8-block");linked.append(heading("Revision improvement"));
   if(c.comparable_attempts===0)linked.append(note("No directly comparable linked revisions yet."));
   else linked.append(listItem("Selected-question accuracy",pct(c.selected_subset_accuracy_pct)),note(num(c.corrected_wrong)+" mistakes corrected · "+num(c.corrected_unanswered)+" previously unanswered corrected · "+num(c.matched_opportunities)+" matched opportunities in "+num(c.comparable_attempts)+" comparable revisions."),note("Last ten linked revisions only. Not overall exam improvement or unique mastery."));
   summary.append(linked);
   const legacy=el("details",undefined,"p8-block");legacy.append(el("summary","Earlier records (separate)"),note(num(l.answer_claims)+" recovered answer claims · "+num(l.run_claims)+" run claims · "+num(l.result_claims)+" result claims. Not server-scored; not included in these totals."),note("Current syllabus coverage and your existing rank remain in the earlier dashboard cards."));summary.append(legacy);
 }
 function paintGroups(target){
   const g=data.taxonomy[dimension];target.replaceChildren();
   if(!g.groups.length)target.append(note("No verified "+dimensions[dimension].toLowerCase()+" recorded for this activity yet."));
   for(const item of g.groups){
     const row=el("div",undefined,"p8-topic");const name=names.get(item.group_id)||"Name unavailable";
     row.append(listItem(name,pct(item.latest_accuracy_pct)),note(num(item.unique_answered)+" distinct questions answered · "+stateLabels[item.assessment]));
     if(item.latest_accuracy_pct!==null){const bar=el("div",undefined,"p8-bar"),fill=el("span");fill.style.width=item.latest_accuracy_pct+"%";fill.className=item.assessment==="needs_practice"?"p8-needs":item.assessment==="strength"?"p8-strong":"p8-neutral";bar.setAttribute("aria-hidden","true");bar.append(fill);row.append(bar);}
     target.append(row);
   }
   if(g.untagged)target.append(note(num(g.untagged.opportunities)+" assigned questions without a verified "+dimension+" tag."));
   if(g.group_count>g.groups.length)target.append(note("Showing "+g.groups.length+" of "+g.group_count+" groups."));
 }
 function renderDetail(){
   detail.replaceChildren();detail.append(heading("Strengths and areas to improve"),note("Latest answer per distinct question within each historical group. At least 3 distinct answers; strength at 70% or above."));
   const choices=el("div",undefined,"p8-controls");
   const groupContainer=el("div",undefined,"p8-groups");
   choices.append(selectControl("Activity",labels,mode,v=>{mode=v;data=null;loadDetail();}),selectControl("Group by",dimensions,dimension,v=>{dimension=v;paintGroups(groupContainer);}));
   detail.append(choices,groupContainer);paintGroups(groupContainer);
   const tr=el("details",undefined,"p8-block");tr.append(el("summary","Last 28 days (UTC)"),note("Completed activity by week. Accuracy includes unanswered slots; no activity has no accuracy."));
   for(let i=0;i<28;i+=7){const slice=data.trend_utc_28d.slice(i,i+7),n=slice.reduce((s,d)=>s+d.opportunities,0),c=slice.reduce((s,d)=>s+d.correct,0);tr.append(listItem(slice[0].day+" to "+slice[6].day,n?num(c)+" / "+num(n)+" correct":"No activity"));}
   const days=el("details",undefined,"p8-days");days.append(el("summary","Daily breakdown"));for(const d of data.trend_utc_28d)days.append(listItem(d.day,d.opportunities?num(d.correct)+" / "+num(d.opportunities)+" · "+pct(d.accuracy_pct):"No activity"));tr.append(days);detail.append(tr);
   const t=data.timing;const tm=el("div",undefined,"p8-block");tm.append(heading("Question timing"),listItem("Average recorded answer time",t.mean_ms===null?"Not available":num(Math.round(t.mean_ms/10)/100)+" s"),note(num(t.recorded_slots)+" timed / "+num(t.answered_slots)+" answered · "+num(t.unknown_slots)+" unknown. Client-reported timing, not verified attention."));detail.append(tm);
   if(mode==="exam"){const comp=el("details",undefined,"p8-block");comp.append(el("summary","Comparable exam attempts"),note("Consecutive completed attempts on the same unchanged standard test; up to ten pairs."));
     if(!data.same_bank_exam_pairs.length)comp.append(note("No comparable exam attempts yet."));
     for(const p of data.same_bank_exam_pairs)comp.append(listItem(p.previous_at.slice(0,10)+" → "+p.completed_at.slice(0,10),num(p.previous_correct)+" → "+num(p.correct)+" / "+num(p.question_count)+" ("+(p.gain_pp>0?"+":"")+num(p.gain_pp)+" pp)"));detail.append(comp);
   }
   detail.append(note("Historical analytics do not measure current accessible syllabus coverage."));
 }
 function loadingDetail(){
   detail.replaceChildren(heading("Strengths and areas to improve"),selectControl("Activity",labels,mode,v=>{mode=v;data=null;loadDetail();}),note("Loading detailed analytics…"));
 }
 async function loadDetail(){
   if(!alive()||!client||!overview)return;const seq=++epoch,selected=mode;data=null;loadingDetail();
   try{const result=await client.studentDetail(selected);if(!alive()||seq!==epoch)return;
     const ids=[...new Set(Object.values(result.taxonomy).flatMap(g=>g.groups.map(x=>x.group_id)))];
     let found={};try{found=await loadNames(ids);}catch{}
     if(!alive()||seq!==epoch)return;data=result;names=new Map(ids.filter(id=>Object.hasOwn(found,id)&&typeof found[id]?.name==="string"&&found[id].name.trim()).map(id=>[id,found[id].name]));renderDetail();
   }catch(e){if(seq===epoch)failure(e,"detail");}
 }
 async function loadOverview(){
   if(!alive()||loading)return;loading=true;epoch++;summary.replaceChildren();detail.replaceChildren();status.textContent="Loading learning analytics…";
   try{
     if(!client){client=await gate.createClient();if(!alive()){client?.invalidate();return;}if(!client){status.textContent="Log in to view learning analytics.";return;}}
     const result=await client.studentOverview();if(!alive())return;overview=result;renderOverview();status.textContent="";await loadDetail();
   }catch(e){failure(e,"summary");}finally{loading=false;}
 }
 loadOverview();
 return {invalidate};
}
