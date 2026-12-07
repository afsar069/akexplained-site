// Shared browser/server validator; server must revalidate every write.
export const LIMITS=Object.freeze({"quote":300,"poem":350,"critique":300,"reply":300,"repost":300,"bio":300});
export const MAX_BYTES=12288;
export function countWords(value){return typeof value==="string"&&value.trim()?value.trim().split(/\s+/u).length:0;}
export function byteLength(value){let n=0;for(const c of value){const cp=c.codePointAt(0);n+=cp<=127?1:cp<=2047?2:cp<=65535?3:4;}return n;}
export function validateText(kind,value){if(!Object.prototype.hasOwnProperty.call(LIMITS,kind)||typeof value!=="string")return {ok:false,error:"Invalid content type."};const text=value.trim(),words=countWords(text);if(!text&&kind!=="bio"&&kind!=="repost")return {ok:false,error:"Write something first.",words};if(words>LIMITS[kind])return {ok:false,error:"Maximum "+LIMITS[kind]+" words.",words};if(kind==="critique"&&Array.from(text).length>1800)return {ok:false,error:"Maximum 1,800 characters.",words};if(byteLength(text)>MAX_BYTES)return {ok:false,error:"Text is too large.",words};return {ok:true,text,words,limit:LIMITS[kind]};}
