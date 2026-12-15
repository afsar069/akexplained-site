// SHA-256 verifier only. The random gateway key lives in encrypted Pages settings.
const fingerprint='528fc208b606afc6ae8f4eb0239e055096aa4739a967d10a5ede3a9cd84058c4';
export async function fromPublisher(req){
 const value=req.headers.get('x-publisher-gateway');
 if(!value||value.length<32||value.length>128)return false;
 const configured=Deno.env.get('PUBLISHER_GATEWAY');
 if(configured)return configured===value;
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
 return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')===fingerprint;
}
