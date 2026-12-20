// Explicit staging-only bridge for the existing window.akAuth interface.
// No production template loads this file. The client endpoint must be same-origin.
import {createAttemptClient} from "./phase5-client.mjs?v=drill2";
export function stagingGate({auth,endpoint,origin=location.origin,onAccountChange,fetcher=fetch}){
 const url=new URL(endpoint,origin);
 if(url.origin!==origin||url.username||url.password||url.hash||!auth?.configured||typeof auth.session!=="function")throw Error("staging auth unavailable");
 return {enabled:true,async createClient(){
   const s=await auth.session();
   if(!s)return null;
   const ownerId=s.user?.id;
   const session=async()=>{
     const now=await auth.session();
     return now?{userId:now.user?.id,accessToken:now.access_token}:null;
   };
   // On logout or switch, reload clears all in-memory question/answer state.
   // A fresh page must obtain its own account-bound client.
   let changed=false;
   const client=createAttemptClient({ownerId,session,endpoint:url.pathname+url.search,fetcher});
   auth.client.auth.onAuthStateChange((event,next)=>{
     if(changed||next?.user?.id===ownerId)return;
     changed=true;client.invalidate();onAccountChange?.();
   });
   return client;
 }};
}
