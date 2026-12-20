// Phase 5 isolated browser adapter. Not loaded by existing production CBT.
// Caller owns the authenticated session provider; never persist tokens or
// automatically import device-local legacy state into a signed-in account.
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export class AttemptError extends Error{
 constructor(status,message){super(message);this.status=status;}
}
export function encodeSlots(slots){
 if(!Array.isArray(slots)||slots.length<1||slots.length>10000)throw Error("invalid slots");
 let answers="",timingHex="",marked="",seen="";
 for(const s of slots){
   if(!s||!Number.isInteger(s.answer)||s.answer<0||s.answer>4||typeof s.marked!=="boolean"||typeof s.seen!=="boolean"||
      (s.elapsedMs!==null&&(!Number.isInteger(s.elapsedMs)||s.elapsedMs<0||s.elapsedMs>0xfffffffe)))throw Error("invalid slot");
   answers+=String(s.answer);timingHex+=(s.elapsedMs===null?0xffffffff:s.elapsedMs).toString(16).padStart(8,"0");
   marked+=s.marked?"1":"0";seen+=s.seen?"1":"0";
 }
 return {answers,timingHex,marked,seen};
}
export function decodeSlots(a){
 const n=a?.question_count,t=typeof a?.timing==="string"?a.timing.replace(/^\\x/,""):"";
 if(!Number.isInteger(n)||n<1||n>10000||typeof a.answers!=="string"||a.answers.length!==n||!/^[0-4]+$/.test(a.answers)||
 t.length!==8*n||!/^[0-9a-f]+$/i.test(t)||typeof a.marked!=="string"||typeof a.seen!=="string"||a.marked.length!==n||a.seen.length!==n||!/^[01]+$/.test(a.marked)||!/^[01]+$/.test(a.seen))throw Error("invalid saved state");
 return Array.from({length:n},(_,i)=>{const ms=parseInt(t.slice(i*8,i*8+8),16);return {answer:Number(a.answers[i]),elapsedMs:ms===0xffffffff?null:ms,marked:a.marked[i]==="1",seen:a.seen[i]==="1"};});
}
// Analytics are read-only and never change the active attempt or pending save.
const counts=(x,keys)=>!!x&&keys.every(k=>Number.isSafeInteger(x[k])&&x[k]>=0);
const ratio=(v,n,d)=>d===0?v===null:Number.isFinite(v)&&v>=0&&v<=100&&Math.abs(v-100*n/d)<=.011;
const validDate=v=>typeof v==="string"&&Number.isFinite(Date.parse(v));
function validModes(r){return ["exam","revision","daily"].every(mode=>{const x=r?.[mode];return counts(x,["completed_attempts","question_opportunities","answered","correct","wrong","unanswered"])&&x.correct+x.wrong===x.answered&&x.answered+x.unanswered===x.question_opportunities&&ratio(x.accuracy_pct,x.correct,x.question_opportunities);});}
function validOverview(r){
 const h=r?.historical_unique,m=r?.notebook,l=r?.legacy_claims,d=r?.recent_30d,c=r?.recent_linked_revision;
 return r?.schema_version===1&&validModes(r.mode_totals)&&
 counts(h,["unique_assigned","unique_answered","latest_answer_correct","latest_registered_version_answered","latest_registered_version_correct"])&&h.unique_answered<=h.unique_assigned&&h.latest_answer_correct<=h.unique_answered&&h.latest_registered_version_answered<=h.unique_answered&&h.latest_registered_version_correct<=Math.min(h.latest_answer_correct,h.latest_registered_version_answered)&&
 counts(m,["unique_mistakes","unresolved","repeated_unresolved","mastered","removed","kept"])&&m.unresolved+m.mastered+m.removed===m.unique_mistakes&&m.repeated_unresolved<=m.unresolved&&m.kept<=m.unique_mistakes-m.removed&&
 counts(l,["answer_claims","run_claims","result_claims"])&&l.server_scored===false&&
 counts(d,["completed_attempts","active_utc_days","question_opportunities","answered","correct"])&&d.correct<=d.answered&&d.answered<=d.question_opportunities&&d.active_utc_days<=Math.min(31,d.completed_attempts)&&(d.completed_attempts===0?d.last_completed_at===null:validDate(d.last_completed_at))&&
 counts(c,["linked_attempts_considered","comparable_attempts","matched_opportunities","corrected_wrong","corrected_unanswered"])&&c.comparable_attempts<=c.linked_attempts_considered&&c.linked_attempts_considered<=10&&c.corrected_wrong+c.corrected_unanswered<=c.matched_opportunities&&ratio(c.selected_subset_accuracy_pct,c.corrected_wrong+c.corrected_unanswered,c.matched_opportunities);
}
function validAdminOverview(r,mode){
 if(r?.schema_version!==1||r.window_days!==30||r.mode!==mode||r.min_learners!==3||r.min_samples!==10||r.linked_limit!==100||!validModes(r.mode_totals))return false;
 const a=r.activity,d=r.difficulty,c=r.revision;
 if(!counts(a,["tracked_learners","active_7d","active_30d"])||a.active_7d>a.active_30d||a.active_30d>a.tracked_learners)return false;
 if(!counts(d,["eligible_group_count","repeated_wrong_pairs"])||!Array.isArray(d.groups)||d.groups.length!==Math.min(20,d.eligible_group_count)||new Set(d.groups.map(g=>g?.group_id)).size!==d.groups.length)return false;
 if(!d.groups.every(g=>typeof g.group_id==="string"&&g.group_id.length>0&&typeof g.name==="string"&&g.name.trim()&&counts(g,["learners","samples","correct"])&&g.learners>=3&&g.samples>=10&&g.learners<=Math.min(g.samples,a.active_30d)&&g.correct<=g.samples&&ratio(g.accuracy_pct,g.correct,g.samples)))return false;
 return counts(c,["linked_considered","comparable_attempts","matched_opportunities","corrected_wrong","corrected_unanswered"])&&c.comparable_attempts<=c.linked_considered&&c.linked_considered<=100&&c.corrected_wrong+c.corrected_unanswered<=c.matched_opportunities&&ratio(c.selected_subset_accuracy_pct,c.corrected_wrong+c.corrected_unanswered,c.matched_opportunities);
}
function validDetail(r,mode){
 if(r?.schema_version!==1||r.mode!==mode||r.min_unique_answers!==3||r.strength_threshold_pct!==70||r.coverage_available!==false||r.coverage_reason!=="current_accessible_pool_not_verified")return false;
 const group=(g,untagged=false)=>counts(g,["opportunities","answered","correct","unanswered","unique_answered","latest_correct"])&&g.correct<=g.answered&&g.answered+g.unanswered===g.opportunities&&g.unique_answered<=g.answered&&g.latest_correct<=g.unique_answered&&ratio(g.latest_accuracy_pct,g.latest_correct,g.unique_answered)&&
 (untagged?g.group_id===null&&g.assessment==="untagged":typeof g.group_id==="string"&&g.group_id.length>0&&g.assessment===(g.unique_answered<3?"insufficient":10*g.latest_correct>=7*g.unique_answered?"strength":"needs_practice"));
 for(const key of ["topic","writer","period"]){const x=r.taxonomy?.[key];if(!counts(x,["group_count"])||!Array.isArray(x.groups)||x.groups.length!==Math.min(20,x.group_count)||new Set(x.groups.map(g=>g?.group_id)).size!==x.groups.length||!x.groups.every(g=>group(g))||(x.untagged!==null&&!group(x.untagged,true)))return false;}
 const t=r.timing;if(!counts(t,["answered_slots","recorded_slots","unknown_slots"])||t.client_reported!==true||t.recorded_slots+t.unknown_slots!==t.answered_slots||(t.recorded_slots===0?t.mean_ms!==null:!Number.isFinite(t.mean_ms)||t.mean_ms<0||t.mean_ms>4294967294))return false;
 const days=r.trend_utc_28d;if(!Array.isArray(days)||days.length!==28||!days.every((d,i)=>typeof d?.day==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d.day)&&validDate(d.day)&&(!i||Date.parse(d.day)-Date.parse(days[i-1].day)===86400000)&&counts(d,["completed_attempts","opportunities","answered","correct"])&&d.correct<=d.answered&&d.answered<=d.opportunities&&ratio(d.accuracy_pct,d.correct,d.opportunities)))return false;
 const pairs=r.same_bank_exam_pairs;if(!Array.isArray(pairs)||pairs.length>10||(mode!=="exam"&&pairs.length)||!pairs.every(p=>counts(p,["question_count","previous_correct","correct"])&&p.question_count>0&&p.previous_correct<=p.question_count&&p.correct<=p.question_count&&validDate(p.completed_at)&&validDate(p.previous_at)&&Date.parse(p.completed_at)>=Date.parse(p.previous_at)&&Number.isFinite(p.gain_pp)&&Math.abs(p.gain_pp-100*(p.correct-p.previous_correct)/p.question_count)<=.011))return false;
 return true;
}

export function createAttemptClient({ownerId,session,endpoint,fetcher=fetch}){
 if(!uuid.test(ownerId)||typeof session!=="function"||typeof endpoint!=="string"||!endpoint)throw Error("invalid configuration");
 let current=null,pending=null,busy=false,invalidated=false;
 async function auth(){
   if(invalidated)throw new AttemptError(401,"account changed");
   const s=await session();
   if(!s||s.userId!==ownerId||typeof s.accessToken!=="string"||!s.accessToken){invalidated=true;current=null;pending=null;throw new AttemptError(401,"account changed");}
   return s.accessToken;
 }
 async function call(body){
   const token=await auth();
   // A stalled popup request must not keep the notebook locked after close.
   // Answer retries keep the same request ID even if the server already saved it.
   const signal=["notebook","notebookQuestion","notebookAnswer","notebookPreview"].includes(body.action)
     ?globalThis.AbortSignal?.timeout?.(20000):undefined;
   let response;
   try{response=await fetcher(endpoint,{signal,method:"POST",redirect:"error",cache:"no-store",headers:{"content-type":"application/json",authorization:"Bearer "+token},body:JSON.stringify(body)});}catch{await auth();throw new AttemptError(0,"connection unavailable");}
   await auth(); // discard responses received after account switch
   if(response.status===401){invalidated=true;current=null;pending=null;}
   if(!response.ok)throw new AttemptError(response.status,response.status===409?"saved state changed":"request failed");
   let result;try{result=await response.json();}catch{throw new AttemptError(0,"response unavailable");}
   await auth();return result.data;
 }
 function accept(a,id){
   if(!a||a.user_id!==ownerId||!uuid.test(a.id)||(id&&a.id!==id)||!Number.isInteger(a.state_version)||a.state_version<0)throw new AttemptError(0,"invalid acknowledgement");
   decodeSlots(a);current=structuredClone(a);return structuredClone(current);
 }
 async function exclusive(work){
   if(busy)throw new AttemptError(409,"save already in progress");
   busy=true;try{return await work();}finally{busy=false;}
 }
 async function sendPending(){
   const p=pending;
   if(!p)throw new AttemptError(400,"no pending save");
   try{const a=await call(p);const out=accept(a,p.attemptId);pending=null;return out;}
   catch(e){ // keep identical request for ambiguous failures; conflicts require resume
     if(e.status!==0&&e.status!==500&&e.status!==502&&e.status!==503&&e.status!==504)pending=null;
     if(e.status===409)current=null;
     throw e;
   }
 }
 return {
   async start(plan){return exclusive(async()=>{if(pending)throw new AttemptError(409,"resolve pending save first");return accept(await call(plan));});},
   async resume(attemptId){return exclusive(async()=>{
     if(!uuid.test(attemptId))throw Error("invalid attempt ID");
     if(pending)throw new AttemptError(409,"retry pending save or explicitly discard");
     const data=await call({action:"resume",attemptId});accept(data.attempt,attemptId);return {...data,slots:decodeSlots(current)};
   });},
   async instantStart(requestId,setId,level,count){return exclusive(async()=>{
     if(!uuid.test(requestId)||typeof setId!=="string"||!/^iq-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(setId)||!["easy","hard","paper"].includes(level)||!Number.isInteger(count)||count<1||count>(level==="paper"?90:50))throw new AttemptError(400,"invalid quiz settings");
     if(pending)throw new AttemptError(409,"resolve pending save first");
     const a=await call({action:"instantStart",requestId,setId,level,count});
     if(a?.mode!=="daily"||a.set_id!==setId||a.request_id!==requestId||a.question_count>count)throw new AttemptError(0,"invalid quiz acknowledgement");
     return accept(a);
   });},
   async instantResume(attemptId){return exclusive(async()=>{
     if(!uuid.test(attemptId))throw new AttemptError(400,"invalid attempt");
     const r=await call({action:"instantResume",attemptId}),a=r?.attempt;
     if(a?.mode!=="daily"||!a.set_id?.startsWith("iq-")||!Array.isArray(r.questions)||r.questions.length!==a.question_count||!Array.isArray(r.feedback))throw new AttemptError(0,"invalid quiz response");
     const slots=decodeSlots(a),indexes=new Set();
     for(const f of r.feedback){if(!Number.isInteger(f.index)||f.index<1||f.index>slots.length||indexes.has(f.index)||f.selected_slot!==slots[f.index-1].answer||f.selected_slot<1||!Number.isInteger(f.correct_slot)||f.correct_slot<1||f.correct_slot>4)throw new AttemptError(0,"invalid feedback");indexes.add(f.index);}
     if(indexes.size!==slots.filter(s=>s.answer>0).length)throw new AttemptError(0,"incomplete feedback");
     accept(a,attemptId);return {...r,slots};
   });},
   async instantAnswer(attemptId,expected,index,slot){return exclusive(async()=>{
     if(!uuid.test(attemptId)||!Number.isInteger(expected)||expected<0||!Number.isInteger(index)||index<1||index>90||!Number.isInteger(slot)||slot<1||slot>4)throw new AttemptError(400,"invalid answer");
     const r=await call({action:"instantAnswer",attemptId,expected,index,slot});
     if(r?.attempt?.mode!=="daily"||r.index!==index||r.selected_slot!==slot||!Number.isInteger(r.correct_slot)||r.correct_slot<1||r.correct_slot>4||r.attempt.answers?.[index-1]!==String(slot))throw new AttemptError(0,"invalid answer acknowledgement");
     return {...r,attempt:accept(r.attempt,attemptId)};
   });},
   async instantFinish(attemptId,expected){return exclusive(async()=>{
     if(!uuid.test(attemptId)||!Number.isInteger(expected)||expected<0)throw new AttemptError(400,"invalid quiz finish");
     const a=await call({action:"instantFinish",attemptId,expected});
     if(a?.mode!=="daily"||!a.completed_at)throw new AttemptError(0,"invalid finish acknowledgement");
     return accept(a,attemptId);
   });},
   async startPriority(requestId,count=20,includeUnanswered=true){return exclusive(async()=>{
     if(!uuid.test(requestId)||!Number.isInteger(count)||count<1||count>50||typeof includeUnanswered!=="boolean")throw new AttemptError(400,"invalid priority request");
     if(pending)throw new AttemptError(409,"resolve pending save first");
     const a=await call({action:"startPriority",requestId,count,includeUnanswered});
     if(a?.mode!=="revision"||a.set_id!=="priority-revision"||a.request_id!==requestId||!Number.isInteger(a.question_count)||a.question_count<1||a.question_count>count)throw new AttemptError(0,"invalid priority acknowledgement");
     return accept(a);
   });},
   async revisionImprovement(attemptId){
     if(!uuid.test(attemptId))throw new AttemptError(400,"invalid attempt ID");
     const r=await call({action:"revisionImprovement",attemptId});
     if(r?.attempt_id!==attemptId||typeof r.comparable!=="boolean")throw new AttemptError(0,"invalid comparison");
     if(r.comparable){
       const keys=["matched_questions","before_correct","after_correct","baseline_wrong","baseline_unanswered","corrected_wrong","attempted_previous_skips","corrected_previous_skips","remaining_wrong","remaining_unanswered","regressed_correct"];
       if(!keys.every(k=>Number.isInteger(r[k])&&r[k]>=0)||!uuid.test(r.parent_attempt_id)||r.matched_questions<1||r.matched_questions>1000||
          r.before_correct!==0||r.baseline_wrong+r.baseline_unanswered!==r.matched_questions||
          r.after_correct+r.remaining_wrong+r.remaining_unanswered!==r.matched_questions||
          r.corrected_wrong+r.corrected_previous_skips!==r.after_correct||
          r.corrected_wrong>r.baseline_wrong||r.corrected_previous_skips>r.attempted_previous_skips||r.attempted_previous_skips>r.baseline_unanswered||
          r.regressed_correct!==0||r.before_accuracy_pct!==0||!Number.isFinite(r.after_accuracy_pct)||r.after_accuracy_pct<0||r.after_accuracy_pct>100||
          Math.abs(r.after_accuracy_pct-100*r.after_correct/r.matched_questions)>.011||r.accuracy_gain_pp!==r.after_accuracy_pct)throw new AttemptError(0,"invalid comparison");
     }
     return r;
   },
   async adminOverview(mode="exam"){
     if(!["exam","revision","daily"].includes(mode))throw new AttemptError(400,"invalid mode");
     const r=await call({action:"adminOverview",mode});
     if(!validAdminOverview(r,mode))throw new AttemptError(0,"invalid admin overview");
     return r;
   },
   async rankingPreview(){
     const r=await call({action:"rankingPreview"});
     const n=v=>Number.isSafeInteger(v)&&v>=0;
     const stat=x=>x&&n(x.questions)&&n(x.score)&&x.score<=x.questions;
     const acc=v=>v===null||n(v)&&v<=100;
     const y=r?.you;
     if(r?.schema_version!==1||!Number.isFinite(Date.parse(r.frozen_at))||r.min_questions!==0||
        !n(r.total_ranked)||!r.total_ranked||!stat(y)||!n(y.rank)||y.rank<1||y.rank>r.total_ranked||
        y.eligible!==true||y.needed!==0||!acc(y.accuracy)||(y.questions===0?y.accuracy!==null:y.accuracy!==Math.round(y.score*100/y.questions))||
        !stat(r.legacy_baseline)||r.legacy_baseline.server_scored!==false||!stat(r.certified_exam)||r.certified_exam.server_scored!==true||
        !n(r.certified_unique)||!n(r.overlap)||r.overlap>Math.min(r.certified_unique,r.legacy_baseline.questions)||
        y.questions!==r.certified_unique+r.legacy_baseline.questions-r.overlap||r.certified_exam.questions>r.certified_unique||
        !Array.isArray(r.board)||r.board.length!==Math.min(10,r.total_ranked)||
        r.board.some((b,i)=>!b||b.rank!==i+1||typeof b.name!=="string"||!b.name.trim()||!n(b.score)||!acc(b.accuracy)||
          !(b.avatar===null||/^a(?:[1-9]|10)$/.test(b.avatar))||!(b.photo===null||typeof b.photo==="string")||
          b.is_you!==(b.rank===y.rank)||(b.is_you&&(b.score!==y.score||b.accuracy!==y.accuracy))))
       throw new AttemptError(0,"invalid ranking preview");
     return r;
   },
   async studentOverview(){
     const r=await call({action:"studentOverview"});
     if(!validOverview(r))throw new AttemptError(0,"invalid student overview");
     return r;
   },
   async studentDetail(mode="exam"){
     if(!["exam","revision","daily"].includes(mode))throw new AttemptError(400,"invalid mode");
     const r=await call({action:"studentDetail",mode});
     if(!validDetail(r,mode))throw new AttemptError(0,"invalid student detail");
     return r;
   },
   async learningTotals(){
     const r=await call({action:"learningTotals"});
     for(const mode of ["exam","revision","daily"]){
       const x=r?.[mode];if(!x||!["completed_attempts","question_opportunities","answered","correct","wrong","unanswered"].every(k=>Number.isSafeInteger(x[k])&&x[k]>=0)||x.correct+x.wrong!==x.answered||x.answered+x.unanswered!==x.question_opportunities||
       (x.question_opportunities===0?x.accuracy_pct!==null:!Number.isFinite(x.accuracy_pct)||Math.abs(x.accuracy_pct-100*x.correct/x.question_opportunities)>.011))throw new AttemptError(0,"invalid learning totals");
     }
     return r;
   },
   async revisionOptions(attemptId){
     if(!uuid.test(attemptId))throw new AttemptError(400,"invalid attempt ID");
     const r=await call({action:"revisionOptions",attemptId});
     if(r?.attempt_id!==attemptId||!["wrong","unanswered","both","max_questions"].every(k=>Number.isInteger(r[k])&&r[k]>=0)||r.wrong+r.unanswered!==r.both)throw new AttemptError(0,"invalid revision options");
     return r;
   },
   async startRevision(attemptId,requestId,criteria){return exclusive(async()=>{
     if(!uuid.test(attemptId)||!uuid.test(requestId)||!["wrong","unanswered","both"].includes(criteria))throw new AttemptError(400,"invalid revision");
     if(pending)throw new AttemptError(409,"resolve pending save first");
     const a=await call({action:"startRevision",attemptId,requestId,criteria});
     if(a?.mode!=="revision"||a.set_id!=="attempt-revision"||a.request_id!==requestId||!Number.isInteger(a.question_count)||a.question_count<1||a.question_count>1000)throw new AttemptError(0,"invalid revision acknowledgement");
     return accept(a);
   });},
   async notebookReference(){return call({action:"notebookReference"});},
   async notebookQuestion(stableId){return call({action:"notebookQuestion",stableId});},
   async notebookAnswer(stableId,version,previous,requestId,slot){
     return exclusive(()=>call({action:"notebookAnswer",stableId,version,previous,requestId,slot}));
   },
   async notebookPreview(stableId){return call({action:"notebookPreview",stableId});},
   async notebook({source=null,state="active",after=null,limit=20,topic=null,period=null,writer=null,untagged=false,exam=null}={}){return call({action:"notebook",source,state,after,limit,topic,period,writer,untagged,exam});},
   async notebookSet(stableId,operation){return call({action:"notebookSet",stableId,operation});},
   async notebookLegacy({after=null,limit=20}={}){return call({action:"notebookLegacy",after,limit});},
   async notebookRetry(requestId,items){return exclusive(async()=>{
     if(!uuid.test(requestId)||!Array.isArray(items)||!items.length||items.length>50||new Set(items).size!==items.length||items.some(x=>typeof x!=="string"||!x.length||x.length>300))throw new AttemptError(400,"invalid retry");
     if(pending)throw new AttemptError(409,"resolve pending save first");
     const a=await call({action:"notebookRetry",requestId,items});
     if(a?.mode!=="revision"||a.set_id!=="notebook-revision"||a.question_count!==items.length||a.request_id!==requestId)throw new AttemptError(0,"invalid notebook acknowledgement");
     return accept(a);
   });},
   invalidate(){invalidated=true;current=null;pending=null;},
   async sourceMetadata(setId,level){return call({action:"sourceMetadata",setId,level});},
   async legacyHistory({limit=20,beforeId=null,setId=null}={}){return call({action:"legacyHistory",limit,beforeId,setId});},
   async history({limit=20,beforeTime=null,beforeId=null,setId=null}={}){return call({action:"history",limit,beforeTime,beforeId,setId});},
   async save(slots,{submit=false}={}){return exclusive(async()=>{
     if(pending)throw new AttemptError(409,"retry pending save first");
     if(!current||current.completed_at!==null||slots.length!==current.question_count)throw new AttemptError(409,"resume active attempt first");
     pending={action:submit?"submit":"save",attemptId:current.id,expected:current.state_version,...encodeSlots(slots)};
     return sendPending();
   });},
   async finish(){return exclusive(async()=>{
     if(pending)throw new AttemptError(409,"resolve pending save first");
     if(!current)throw new AttemptError(409,"resume attempt first");
     return accept(await call({action:"finish",attemptId:current.id,expected:current.state_version}),current.id);
   });},
   async retry(){return exclusive(sendPending);},
   discardPending(){if(busy)throw new AttemptError(409,"save in progress");pending=null;current=null;},
   async review(attemptId){if(!uuid.test(attemptId))throw Error("invalid attempt ID");return call({action:"review",attemptId});},
   snapshot(){return {attempt:current?structuredClone(current):null,pending:!!pending,busy,invalidated};}
 };
}
