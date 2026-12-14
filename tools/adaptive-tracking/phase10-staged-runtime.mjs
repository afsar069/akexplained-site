// Phase 10 explicit disposable staging server factory. Never loaded by production.
import {createHandler,supabaseDependencies} from "./phase3-api.mjs";
import {localPublicPublisher,combinedPublicCatalogue,notebookPublicExamMap} from "./public-bank-resolver.mjs";
import {localReceiptPublisher} from "./phase9-receipt-publisher.mjs";
export function createStagedRuntime({url,anonKey,serviceKey,origin,enabled=false,receiptEnabled=false,rankingEnabled=false,fetcher=fetch}={}){
 const base=new URL(url);
 if(base.protocol!=="http:"||!["localhost","127.0.0.1"].includes(base.hostname)||base.pathname!=="/"||base.username||base.password||base.search||base.hash)throw Error("disposable local runtime only");
 if(typeof enabled!=="boolean"||typeof receiptEnabled!=="boolean"||typeof rankingEnabled!=="boolean")throw Error("explicit staging flags required");
 const catalogue=combinedPublicCatalogue();
 const args={url:base.origin,serviceKey,fetcher};
 // Operator-controlled fallback. On receipt mismatch the receipt publisher uses
 // the original full registration RPC wrapper; on errors it fails closed.
 // Never silently retry security/authorization failures or cache user auth.
 const preparePublicBank=receiptEnabled?localReceiptPublisher({...args,catalogue}):localPublicPublisher({...args,includeInstant:true});
 return createHandler({enabled,origin,historyEnabled:enabled,selectionEnabled:enabled,notebookEnabled:enabled,revisionEnabled:enabled,instantEnabled:enabled,analyticsEnabled:enabled,adminAnalyticsEnabled:enabled,rankingEnabled:enabled&&rankingEnabled,...supabaseDependencies({url:base.origin,anonKey,serviceKey,fetcher}),preparePublicBank,publicExamMap:()=>notebookPublicExamMap(catalogue)});
}
