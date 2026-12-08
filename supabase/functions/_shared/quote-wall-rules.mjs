// Shared browser/server validator; server must revalidate every write.
export const LIMITS=Object.freeze({"quote":300,"poem":350,"critique":100,"reply":100,"repost":300,"bio":300});
export const MAX_BYTES=12288;
export const MAX_THEME=11;
export function countWords(value){return typeof value==="string"&&value.trim()?value.trim().split(/\s+/u).length:0;}
export function byteLength(value){let n=0;for(const c of value){const cp=c.codePointAt(0);n+=cp<=127?1:cp<=2047?2:cp<=65535?3:4;}return n;}
export function validateText(kind,value){if(!Object.prototype.hasOwnProperty.call(LIMITS,kind)||typeof value!=="string")return {ok:false,error:"Invalid content type."};const text=value.trim(),words=countWords(text);if(!text&&kind!=="bio"&&kind!=="repost")return {ok:false,error:"Write something first.",words};if(words>LIMITS[kind])return {ok:false,error:"Maximum "+LIMITS[kind]+" words.",words};if(byteLength(text)>MAX_BYTES)return {ok:false,error:"Text is too large.",words};return {ok:true,text,words,limit:LIMITS[kind]};}

export function validateAuthorCredit(value){
 if(value==null)return {ok:true,name:null};
 if(typeof value==="string"){
  const name=value.trim().replace(/\s+/gu," ");
  if(Array.from(name).length<=80&&!/\p{Cc}/u.test(name))return {ok:true,name:name||null};
 }
 return {ok:false,error:"Enter an author name of up to 80 characters."};
}

export const DISPLAY_LIMITS=Object.freeze({post:60,comment:35});
export function excerpt(value,limit){const parts=String(value).match(/\S+/gu)||[];if(parts.length<=limit)return String(value);const re=/\S+/gu;let last;for(let i=0;i<limit;i++)last=re.exec(value);return value.slice(0,last.index+last[0].length)+'…';}
