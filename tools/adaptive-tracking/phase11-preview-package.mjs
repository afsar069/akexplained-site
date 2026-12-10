// Build a server-only, deployment-neutral preview package. Never deploy automatically.
import {combinedPublicCatalogue,resolvePublicBank,notebookPublicExamMap} from "./public-bank-resolver.mjs";
import {mkdir,writeFile,readFile,lstat,realpath} from "node:fs/promises";
import {resolve,join,sep} from "node:path";
import {fileURLToPath} from "node:url";
import {createHash} from "node:crypto";
const source=fileURLToPath(new URL(".",import.meta.url));
const repo=resolve(source,"../..");
export async function buildPreviewPackage(destination){
 const out=resolve(destination);
 // Require a new external directory so generated server code cannot land
 // inside the site root, assets, or Eleventy output via a symlink.
 if(out===repo||out.startsWith(repo+sep))throw Error("preview package must be outside repository");
 const parent=await realpath(resolve(out,".."));
 if(parent===repo||parent.startsWith(repo+sep))throw Error("preview package parent must be outside repository");
 await mkdir(out,{recursive:false,mode:0o700});
 if((await lstat(out)).isSymbolicLink())throw Error("invalid output directory");
 const c=combinedPublicCatalogue(),rows=[...c.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0);
 if(!rows.length)throw Error("missing trusted public catalogue");
 const files={
  "catalogue.mjs":"// Generated public-only server catalogue.\nexport const catalogue = new Map("+JSON.stringify(rows)+");\n",
  "phase11-preview-runtime.mjs":await readFile(join(source,"phase11-preview-runtime.mjs"),"utf8"),
  "phase3-api.mjs":await readFile(join(source,"phase3-api.mjs"),"utf8"),
  "worker.mjs":`import {catalogue} from "./catalogue.mjs";
import {createPreviewRuntime} from "./phase11-preview-runtime.mjs";
// A candidate adapter, not installed on production Pages. All bindings
// supplied by the isolated preview environment. No bundled credentials.
let runtime, bindings;
export default {async fetch(request,env){
 if(!runtime||bindings!==env){bindings=env;runtime=createPreviewRuntime({env,catalogue});}
 return runtime(request);
}};
`
 };
 const examMap=notebookPublicExamMap(c);
 for(const [key,item] of rows){
  const payload=resolvePublicBank(c,item.id,item.level);
  if(!payload||key!==item.id+"|"+item.level||payload.p_body!==item.body||!Object.hasOwn(examMap,item.id))throw Error("catalogue contract mismatch");
 }
 const manifest={schemaVersion:1,banks:rows.length,questions:rows.reduce((n,[,item])=>n+item.body.questions.length,0),files:[]};
 for(const [name,data] of Object.entries(files)){
  await writeFile(join(out,name),data,{flag:"wx",mode:0o600});
  manifest.files.push({name,bytes:Buffer.byteLength(data),sha256:createHash("sha256").update(data).digest("hex")});
 }
 await writeFile(join(out,"manifest.json"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx",mode:0o600});
 return manifest;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(!process.argv[2])throw Error("Supply a new private output directory outside the repository");
 const m=await buildPreviewPackage(process.argv[2]);console.log(JSON.stringify({banks:m.banks,questions:m.questions,files:m.files.map(x=>({name:x.name,bytes:x.bytes}))}));
}
