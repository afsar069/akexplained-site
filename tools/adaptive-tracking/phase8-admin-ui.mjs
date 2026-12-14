// Read-only aggregate analytics. No student IDs or answer keys.
const labels={exam:"Exam",revision:"Revision",daily:"Daily Quiz"};
const n=v=>Number(v).toLocaleString("en-IN"),pct=v=>v===null?"Not available":n(v)+"%";
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const note=s=>el("p",s,"small p8a-note");
function metric(label,value){const x=el("div",undefined,"p8a-metric");x.append(el("span",label),el("strong",value));return x;}
function row(label,value){const x=el("div",undefined,"p8a-row");x.append(el("span",label),el("strong",value));return x;}
export function mountAdminAnalytics({root,gate,isCurrent=()=>true,onDenied=()=>{}}){
 const panel=el("section",undefined,"acctcard p8a");panel.id="p8AdminAnalytics";panel.setAttribute("aria-labelledby","p8AdminTitle");root.append(panel);
 const title=el("h2","Advanced Admin Analytics");title.id="p8AdminTitle";
 const controls=el("div",undefined,"p8a-controls"),label=el("label","Topic difficulty by activity"),select=el("select");for(const [k,v] of Object.entries(labels)){const opt=el("option",v);opt.value=k;select.append(opt);}label.append(select);
 const refresh=el("button","Refresh analytics","btn");refresh.type="button";controls.append(label,refresh);
 const jump=el("a","Go to student list ↓","p8a-jump");
 jump.href="#admStudents";
 const head=el("div",undefined,"p8a-head");head.append(title,jump);
 const status=el("p","Loading analytics…");status.setAttribute("role","status");const dataBox=el("div");panel.append(head,note("Only completed quizzes and tests saved to an account are included. The student list below uses the original quiz records."),controls,status,dataBox);
 const css=el("link");css.rel="stylesheet";css.href=new URL("./phase8-admin.css",import.meta.url).href;document.head.append(css);
 let client=null,invalid=false,epoch=0,mode="exam";
 const alive=()=>!invalid&&panel.isConnected&&isCurrent()&&(!client||!client.snapshot().invalidated);
 function invalidate(){if(invalid)return;invalid=true;epoch++;client?.invalidate();panel.replaceChildren(note("Admin access is no longer available. Log in again."));}
 function render(r){
   dataBox.replaceChildren();const a=r.activity,d=r.difficulty,c=r.revision;
   const grid=el("div",undefined,"p8a-grid");grid.append(metric("Tracked learners (all time)",n(a.tracked_learners)),metric("Active last 7 days",n(a.active_7d)),metric("Active last 30 days",n(a.active_30d)));dataBox.append(grid);
   if(!a.tracked_learners)dataBox.append(note("No completed tracked attempts yet."));
   const columns=el("div",undefined,"p8a-columns"),performance=el("div"),topics=el("div");
   columns.append(performance,topics);dataBox.append(columns);
   performance.append(el("h3","Performance · last 30 days"));
   for(const [k,v] of Object.entries(labels)){const m=r.mode_totals[k];performance.append(row(v,pct(m.accuracy_pct)),note(n(m.completed_attempts)+" completed · "+n(m.correct)+" correct / "+n(m.question_opportunities)+" assigned · "+n(m.unanswered)+" unanswered"));}
   performance.append(note("Unanswered questions count towards accuracy. Repeat attempts count separately."));
   topics.append(el("h3","Topic difficulty · "+labels[mode]+" · last 30 days"),
     row("Repeated mistakes",n(d.repeated_wrong_pairs)),
     note("Each question a learner got wrong twice or more counts once for that learner."),
     note("A topic needs at least 3 learners and 10 answers. Only the latest answer per learner and question version counts. Lowest accuracy appears first."));
   if(!d.groups.length)topics.append(note("Not enough tracked evidence to show topic difficulty."));
   for(const g of d.groups){const block=el("div",undefined,"p8a-topic");block.append(row(g.name,pct(g.accuracy_pct)),note(n(g.learners)+" learners · "+n(g.samples)+" answers"));topics.append(block);}
   if(d.eligible_group_count>d.groups.length)topics.append(note("Showing "+d.groups.length+" of "+d.eligible_group_count+" eligible topics."));
   performance.append(el("h3","Test revision · last 30 days"));
   if(!c.comparable_attempts)performance.append(note("No comparable test revisions yet."));
   else performance.append(row("Revision accuracy",pct(c.selected_subset_accuracy_pct)),row("Wrong answers corrected",n(c.corrected_wrong)),row("Previously unanswered corrected",n(c.corrected_unanswered)),note(n(c.comparable_attempts)+" comparable revisions · "+n(c.matched_opportunities)+" questions compared."));
   performance.append(note("Compares questions from the 100 most recent revisions linked to earlier attempts."));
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
