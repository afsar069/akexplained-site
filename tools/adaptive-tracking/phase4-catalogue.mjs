// Staging-only adapter. No endpoint or browser caller is registered.
// The public catalogue is resolved from a trusted checkout, not user input.
import {publicCatalogue,localPublicPublisher} from "./public-bank-resolver.mjs";
import {classifySavedResult} from "./phase4-saved-result.mjs";
export function localRecoveryCatalogue({url,serviceKey,fetcher=fetch}){
 const base=new URL(url);
 if(base.protocol!=="http:"||!["localhost","127.0.0.1"].includes(base.hostname)||base.pathname!=="/"||base.username||base.password||base.search||base.hash||!serviceKey)throw Error("local recovery only");
 const catalogue=publicCatalogue(),publish=localPublicPublisher({url,serviceKey,fetcher});
 const rpc=async(name,params)=>{
  const r=await fetcher(base.origin+"/rest/v1/rpc/"+name,{method:"POST",redirect:"error",headers:{apikey:serviceKey,authorization:"Bearer "+serviceKey,"content-type":"application/json"},body:JSON.stringify(params)});
  if(!r.ok)throw Error("legacy recovery RPC failed ("+r.status+")");
  return r.json();
 };
 return {
  async recover(ownerId,row){
   if(row?.user_id!==ownerId)return {status:"denied",reason:"unverified_ownership"};
   const s=row.state, cache=new Map();
   // Preflight classifier validates state before any publication.
   const check=classifySavedResult({ownerId,row,provenance:"account_owned_database",lookupBank:()=>null});
   if(check.reason!=="source_revision_unavailable")return check;
   const specs=[{level:s.level,rev:s.rev},...(s.more?[{level:s.more,rev:s.moreRev}]:[])];
   for(const spec of specs){
    const current=catalogue.has(s.setId+"|"+spec.level)?await publish(s.setId,spec.level):null;
    const data=await rpc("adaptive_legacy_manifest",{p_user:ownerId,p_set:s.setId,p_level:spec.level,p_source_rev:spec.rev,p_public_current:current===null?[]:[current]});
    if(data)cache.set(spec.level+"|"+spec.rev,data);
   }
   return classifySavedResult({ownerId,row,provenance:"account_owned_database",lookupBank:(_,level,rev)=>cache.get(level+"|"+rev)});
  },
  // A bounded trusted scan is for the next batch milestone. Never use client
  // provided IDs as proof a public bank is still listed.
  async matches(ownerId,publicSources){
   if(!Array.isArray(publicSources)||publicSources.length>100)throw Error("bounded public source list required");
   const current=[];
   for(const source of publicSources){
    if(!source||!catalogue.has(source.setId+"|"+source.level))continue;
    const bid=await publish(source.setId,source.level);
    if(bid!==null)current.push(bid);
   }
   return rpc("adaptive_legacy_matches",{p_user:ownerId,p_public_current:[...new Set(current)]});
  }
 };
}
