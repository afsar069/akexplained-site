// Server-only loader for a generated, gzip-compressed public catalogue.
export async function decodePackedCatalogue({base64,sha256,bytes,banks,questions}){
 if(typeof base64!=="string"||base64.length>12_000_000||!/^[A-Za-z0-9+/]+={0,2}$/.test(base64)||
  !/^[a-f0-9]{64}$/.test(sha256)||!Number.isSafeInteger(bytes)||bytes<1||bytes>16_000_000||
  !Number.isSafeInteger(banks)||banks<1||!Number.isSafeInteger(questions)||questions<1)throw Error("invalid catalogue manifest");
 const compressed=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",compressed)),n=>n.toString(16).padStart(2,"0")).join("");
 if(hash!==sha256)throw Error("catalogue integrity failure");
 const reader=new Blob([compressed]).stream().pipeThrough(new DecompressionStream("gzip")).getReader();
 const chunks=[];let length=0;
 try{while(true){const r=await reader.read();if(r.done)break;length+=r.value.length;if(length>bytes)throw Error("catalogue size limit");chunks.push(r.value);}}
 finally{await reader.cancel().catch(()=>{});}
 if(length!==bytes)throw Error("catalogue length mismatch");
 const buffer=new Uint8Array(length);let at=0;for(const c of chunks){buffer.set(c,at);at+=c.length;}
 const rows=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(buffer));
 if(!Array.isArray(rows)||rows.length!==banks)throw Error("catalogue bank count mismatch");
 const map=new Map(rows);
 if(map.size!==banks||[...map.values()].reduce((n,item)=>n+item.body.questions.length,0)!==questions)throw Error("catalogue manifest count mismatch");
 return map;
}
