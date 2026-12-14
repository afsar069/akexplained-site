// Owner-local integrity helper. No network, upload, database connection or secret logging.
import {createHash} from "node:crypto";
import {createReadStream} from "node:fs";
import {lstat,readdir,readFile,writeFile,realpath} from "node:fs/promises";
import {resolve,join,relative,sep} from "node:path";
const MANIFEST="backup-manifest.json";
const REQUIRED=["roles.sql","schema.sql","data.sql","history_schema.sql","history_data.sql","auth-storage-changes.sql","storage-index.json","configuration-checklist.json"];
async function digest(file){
 const h=createHash("sha256");for await(const chunk of createReadStream(file))h.update(chunk);return h.digest("hex");
}
async function inventory(root){
 const rows=[];
 async function walk(dir){
  for(const name of (await readdir(dir)).sort()){
   const p=join(dir,name),rel=relative(root,p).split(sep).join("/");
   if(rel===MANIFEST)continue;
   const s=await lstat(p);
   if(s.isSymbolicLink())throw new Error("Backup must not contain symbolic links");
   if(s.isDirectory()){await walk(p);continue;}
   if(!s.isFile())throw new Error("Backup contains a non-regular file");
   rows.push({path:rel,bytes:s.size,sha256:await digest(p)});
  }
 }
 await walk(root);rows.sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
 const map=new Map(rows.map(r=>[r.path,r]));
 for(const p of REQUIRED)if(!map.has(p)||map.get(p).bytes===0)throw new Error("Missing required backup component: "+p);
 const index=JSON.parse(await readFile(join(root,"storage-index.json"),"utf8"));
 if(!Array.isArray(index.objects)||!Number.isSafeInteger(index.expectedCount)||index.expectedCount!==index.objects.length)throw new Error("Invalid Storage inventory");
 const seen=new Set();
 for(const o of index.objects){
  if(typeof o.path!=="string"||!o.path.startsWith("storage/")||!map.has(o.path)||seen.has(o.path)||!Number.isSafeInteger(o.bytes)||o.bytes<0||map.get(o.path).bytes!==o.bytes)throw new Error("Storage inventory mismatch");
  if(o.sha256!==undefined&&o.sha256!==map.get(o.path).sha256)throw new Error("Storage object digest differs from capture");
  seen.add(o.path);
 }
 if(rows.filter(r=>r.path.startsWith("storage/")).length!==seen.size)throw new Error("Unindexed Storage files");
 const config=JSON.parse(await readFile(join(root,"configuration-checklist.json"),"utf8"));
 if(!Array.isArray(config.edgeFunctions)||new Set(config.edgeFunctions).size!==config.edgeFunctions.length||config.edgeFunctions.some(n=>typeof n!=="string"||!/^[-a-zA-Z0-9_]+$/.test(n)||!rows.some(r=>r.path.startsWith("edge-functions/"+n+"/")&&r.bytes>0)))throw new Error("Edge Function source inventory mismatch");
 for(const key of ["auth","storagePolicies","extensions","realtime","paymentWebhooks","deployment","secretsRecovery","restoreTarget"])if(config[key]!=="recorded")throw new Error("Configuration inventory not acknowledged: "+key);
 return {schemaVersion:1,files:rows,storageObjects:seen.size,edgeFunctions:config.edgeFunctions.length};
}
async function main(){
 const [mode,folder]=process.argv.slice(2);
 if(!["seal","verify"].includes(mode)||!folder)throw new Error("Usage: node phase11-backup-manifest.mjs seal|verify <private-folder>");
 const root=await realpath(resolve(folder));
 if(!(await lstat(root)).isDirectory())throw new Error("Backup folder required");
 const actual=await inventory(root),target=join(root,MANIFEST);
 if(mode==="seal"){await writeFile(target,JSON.stringify(actual,null,2)+"\n",{flag:"wx",mode:0o600});}
 else{
  if(!(await lstat(target)).isFile())throw new Error("Manifest must be a regular file");
  const expected=JSON.parse(await readFile(target,"utf8"));
  if(JSON.stringify(expected)!==JSON.stringify(actual))throw new Error("Backup integrity mismatch");
 }
 console.log(JSON.stringify({status:mode==="seal"?"MANIFEST_CREATED":"INTEGRITY_VERIFIED",files:actual.files.length,storageObjects:actual.storageObjects,edgeFunctions:actual.edgeFunctions}));
}
main().catch(e=>{console.error("Backup check failed: "+(e.code?"filesystem operation failed":e.message));process.exitCode=1;});
