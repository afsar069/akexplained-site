// Staging-only trusted public source resolver. Never load this in a browser.
// Build allowlist from the same checked-out repository data used by Eleventy.
// No user-supplied file paths, URLs, answer keys or marking values.
import {readFileSync,existsSync,readdirSync} from "node:fs";
import {join} from "node:path";
import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
const require=createRequire(import.meta.url);
const root=fileURLToPath(new URL("../../",import.meta.url));
const data=name=>require(join(root,"_data",name));
const valid=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const key=(id,level)=>id+"|"+level;
function fail(message){throw new Error(message);}
export function publicCatalogue(report=null){
 const map=new Map(), considered=new Set();
 const gated=new Set(data("paperCatalog.json").papers.map(p=>p.setId));
 const add=(id,level,file,pace=40,examId=null)=>{
   if(!valid.test(id)||!valid.test(file))throw Error("invalid trusted catalogue identifier");
   considered.add(file+".json");
   if(gated.has(id)){report?.push({id,level,file,status:"gated_collision"});return;}
   const path=join(root,"assets","questions",file+".json");
   if(!existsSync(path)){report?.push({id,level,file,status:"missing_file"});return;}
   const body=JSON.parse(readFileSync(path,"utf8"));
   if(body.setId!==id||!valid.test(body.level||"")||!Number.isInteger(body.rev)||body.rev<1||!Array.isArray(body.questions)||!body.questions.length)
     fail("invalid public bank metadata: "+id);
   if(level!==null&&body.level!==level)fail("public bank level mismatch: "+id);
   const lv=body.level;
   const item={file,id,level:lv,body,pace,examId};
   if(map.has(key(id,lv))&&map.get(key(id,lv)).file!==file)fail("ambiguous public source");
   map.set(key(id,lv),item);
 };
 for(const age of data("mcqSpec.json").ages){
   for(const set of age.sets||[]){
     if(set.access&&set.access!=="free")continue;
     const id=age.slug+"-set-"+set.n, levels=set.levels||[];
     // Match the existing mcqAges freeFilesPresent rule; a planned free
     // slot opens automatically once all canonical level files exist.
     const present=levels.length>0&&levels.every(lv=>valid.test(lv)&&valid.test(id)&&existsSync(join(root,"assets","questions",id+"-"+lv+".json")));
     if(set.live!==true&&!present)continue;
     for(const lv of levels)add(id,lv,id+"-"+lv);
   }
 }
 for(const p of data("pgtMcqLiveDays.js"))if(p.access==="free"&&typeof p.questionFile==="string"&&p.questionFile.endsWith(".json"))add(p.setId,null,p.questionFile.slice(0,-5),40,"pgt");
 for(const p of data("netPaper1MockTests.js").freeTests)if(p.live)add(p.setId,null,p.setId,40,"ugc-net");
 for(const p of data("pgtMockTests.js"))if(p.access==="free"&&p.live)add(p.setId,null,p.setId,40,"pgt");
 for(const p of data("tgtMockTests.js").liveTests)add(p.setId,null,p.setId,57.6,"tgt");
 for(const p of data("netMockTests.js").freeTests)if(p.live)add(p.setId,null,p.setId,40,"ugc-net");
 for(const [papers,exam] of [[data("netPyqPapers.js")(),"ugc-net"],[data("pgtPyqPapers.js")(),"pgt"],[data("netPaper1PyqPapers.js")(),"ugc-net"],[data("netPaper1Mcq.js")().freeSets,"ugc-net"]]){
   for(const p of papers)if(p.access==="free"&&p.live)add(p.setId,null,p.setId,40,exam);
 }
 if(report)for(const file of readdirSync(join(root,"assets","questions")).filter(f=>f.endsWith(".json")).sort())if(!considered.has(file))report.push({file,status:"not_in_trusted_cbt_catalogue"});
 return map;
}
export function resolvePublicBank(catalogue,setId,level){
 const item=catalogue.get(key(setId,level));
 if(!item)return null;
 const n=item.body.questions.length;
 const duration=60*Math.max(5,Math.min(120,Math.round(n*item.pace/60)));
 return {p_body:item.body,p_kind:"standard",p_duration:duration,p_correct:1000,p_wrong:0};
}
export function localPublicPublisher({url,serviceKey,fetcher=fetch}){
 const base=new URL(url);
 if(base.protocol!=="http:"||!["localhost","127.0.0.1"].includes(base.hostname)||base.pathname!=="/"||base.username||base.password||base.search||base.hash||!serviceKey)
   fail("staging publisher accepts local endpoints only");
 const catalogue=publicCatalogue();
 return async (setId,level)=>{
   const params=resolvePublicBank(catalogue,setId,level);
   if(!params)return null;
   const response=await fetcher(base.origin+"/rest/v1/rpc/adaptive_publish_free_bank",{
     method:"POST",redirect:"error",headers:{apikey:serviceKey,authorization:"Bearer "+serviceKey,"content-type":"application/json"},body:JSON.stringify(params)});
   if(!response.ok)fail("public bank registration failed ("+response.status+")");
   return response.json();
 };
}

// Only the trusted checked-out catalogue supplies this metadata, not requests.
export function notebookPublicExamMap(catalogue=publicCatalogue()){
 const map=Object.create(null);
 for(const x of catalogue.values()){
   if(Object.hasOwn(map,x.id)&&map[x.id]!==x.examId)fail("ambiguous exam catalogue");
   map[x.id]=x.examId;
 }
 return map;
}
