// Exploratory local-only publisher. No production route imports this module.
// The receipt is tied to the trusted catalogue's exact registration payload;
// every hit is confirmed by the database, never accepted as authorization.
import {combinedPublicCatalogue,resolvePublicBank} from "./public-bank-resolver.mjs";
export function localReceiptPublisher({url,serviceKey,fetcher=fetch,catalogue=combinedPublicCatalogue()}){
 const base=new URL(url);
 if(base.protocol!=="http:"||!["localhost","127.0.0.1"].includes(base.hostname)||base.pathname!=="/"||base.username||base.password||base.search||base.hash||!serviceKey)throw Error("local receipt publisher only");
 const receipts=new Map();
 async function rpc(fn,params){
  const r=await fetcher(base.origin+"/rest/v1/rpc/"+fn,{method:"POST",redirect:"error",headers:{apikey:serviceKey,authorization:"Bearer "+serviceKey,"content-type":"application/json"},body:JSON.stringify(params)});
  if(!r.ok)throw Error("public bank registration failed ("+r.status+")");
  return r.json();
 }
 return async(setId,level)=>{
  const params=resolvePublicBank(catalogue,setId,level);
  if(!params)return null;
  const key=setId+"|"+level,serialized=JSON.stringify(params),old=receipts.get(key);
  if(old&&old.serialized===serialized){
   const confirmed=await rpc("adaptive_confirm_free_bank_receipt",{p_set:setId,p_level:level,p_bank:old.bank_id,p_fingerprint:old.fingerprint});
   if(confirmed===true)return old.bank_id;
  }
  receipts.delete(key);
  const receipt=await rpc("adaptive_publish_free_bank_receipt",params);
  if(!Number.isSafeInteger(receipt?.bank_id)||receipt.bank_id<1||typeof receipt.fingerprint!=="string"||!/^[0-9a-f]{64}$/.test(receipt.fingerprint))throw Error("invalid trusted receipt");
  receipts.set(key,{serialized,bank_id:receipt.bank_id,fingerprint:receipt.fingerprint});
  return receipt.bank_id;
 };
}
