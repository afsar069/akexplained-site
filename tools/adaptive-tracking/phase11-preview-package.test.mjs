import assert from "node:assert/strict";
import {mkdtemp,readFile,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {pathToFileURL} from "node:url";
import {createHash} from "node:crypto";
import {buildPreviewPackage} from "./phase11-preview-package.mjs";
import {combinedPublicCatalogue,publicCatalogue,instantCatalogue} from "./public-bank-resolver.mjs";
const temp=await mkdtemp(join(tmpdir(),"adaptive-preview-package-"));
try{
 const first=join(temp,"first"),second=join(temp,"second");
 const a=await buildPreviewPackage(first),b=await buildPreviewPackage(second);
 assert.deepEqual(a,b);
 const original=combinedPublicCatalogue();
 const {catalogue}=await import(pathToFileURL(join(first,"catalogue.mjs")).href);
 assert.equal(catalogue.size,original.size);
 assert.equal(catalogue.size,publicCatalogue().size+instantCatalogue().size);
 for(const [key,item] of original)assert.deepEqual(catalogue.get(key),item);
 for(const f of a.files){
  const bytes=await readFile(join(first,f.name));assert.equal(bytes.length,f.bytes);assert.equal(createHash("sha256").update(bytes).digest("hex"),f.sha256);
  if(f.name!=="catalogue.mjs")assert.ok(!/from ["']node:/.test(bytes.toString()),"server bundle must not import Node APIs");
 }
 const {default:worker}=await import(pathToFileURL(join(first,"worker.mjs")).href);
 const r=await worker.fetch(new Request("https://akexplained.com/api/adaptive-preview"),{});
 assert.equal(r.status,503);assert.match(r.headers.get("cache-control"),/no-store/);
 await assert.rejects(()=>buildPreviewPackage(first));
 await assert.rejects(()=>buildPreviewPackage(join(process.cwd(),"_site","unsafe-preview")));
 console.log("PHASE11_PREVIEW_PACKAGE_OK "+JSON.stringify({cbt:publicCatalogue().size,instant:instantCatalogue().size,banks:a.banks,questions:a.questions,bytes:a.files.reduce((n,x)=>n+x.bytes,0)}));
}finally{await rm(temp,{recursive:true,force:true});}
