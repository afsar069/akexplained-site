// Quote Wall Phase 2 staging candidate. Deploy only after schema, bucket and security tests.
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import { validateText, byteLength } from "../_shared/quote-wall-rules.mjs";

const TERMS = "quote-wall-v1";
const BUCKET = "quote-wall";
const ORIGIN = "https://akexplained.com";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HEADERS = {"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Cache-Control":"no-store","Vary":"Origin"};
class HttpError extends Error { constructor(public status:number,message:string){super(message);} }
const fail=(status:number,message:string):never=>{throw new HttpError(status,message);};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...HEADERS,"Content-Type":"application/json; charset=utf-8"}});
function validId(v:unknown):string { if(typeof v!=="string"||!UUID.test(v))fail(400,"Invalid ID.");return v as string; }
async function readBody(req:Request):Promise<Record<string,unknown>>{
  if(!req.body)fail(400,"Missing request.");
  const reader=req.body!.getReader();let size=0;const chunks:Uint8Array[]=[];
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>65536){await reader.cancel();fail(413,"Request too large.");}chunks.push(value);}
  const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.byteLength;}
  let body:unknown;try{body=JSON.parse(new TextDecoder().decode(bytes));}catch{fail(400,"Invalid request.");}
  if(!body||typeof body!=="object"||Array.isArray(body))fail(400,"Invalid request.");
  return body as Record<string,unknown>;
}
const url=Deno.env.get("SUPABASE_URL")||"", key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||"";
const db=url&&key?createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}}):null;
const store=()=>db!.storage.from(BUCKET);
function ok<T>(r:{data:T;error:unknown}):T {if(r.error)fail(503,"Quote Wall is temporarily unavailable.");return r.data;}
type Post={id:string;author_id:string;category:"quote"|"poem";theme:number;object_path:string;word_count?:number;status?:string;approved_at?:string;handle?:string;display_name?:string};
async function loadContent(p:Post):Promise<string>{
  const path=p.author_id+"/"+p.id+".json";
  if(p.object_path!==path)fail(503,"Post unavailable.");
  const file=ok(await store().download(path));if(!file||file.size>16384)fail(503,"Post unavailable.");
  let obj;try{obj=JSON.parse(await file.text());}catch{fail(503,"Post unavailable.");}
  const val=validateText(p.category,obj?.text);
  if(!val.ok||typeof val.text!=="string"||obj?.id!==p.id||obj?.category!==p.category||(p.word_count!==undefined&&p.word_count!==val.words))fail(503,"Post unavailable.");
  return val.text!;
}
function publicPost(p:Post,text:string){return {id:p.id,author_id:p.author_id,handle:p.handle,display_name:p.display_name,category:p.category,theme:p.theme,approved_at:p.approved_at,text};}
Deno.serve(async(req:Request)=>{
  if(req.headers.get("origin")&&req.headers.get("origin")!==ORIGIN)return reply({error:"Origin not allowed."},403);
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers:HEADERS});
  if(req.method!=="POST")return reply({error:"Method not allowed."},405);
  if(!db)return reply({error:"Quote Wall is not configured."},503);
  try{
    const token=req.headers.get("authorization")?.match(/^Bearer\s+(\S+)$/i)?.[1];
    if(!token)fail(401,"Please sign in.");
    const verified=await db.auth.getUser(token!);
    if(verified.error||!verified.data.user)fail(401,"Please sign in again.");
    const uid=verified.data.user!.id, b=await readBody(req), action=b.action;
    const profile=ok(await db.from("qw_profiles").select("user_id,handle,display_name,bio,terms_version,is_suspended").eq("user_id",uid).maybeSingle());
    const isAdmin=!!ok(await db.from("paper_admins").select("user_id").eq("user_id",uid).maybeSingle());
    if(action==="status")return reply({profile,admin:isAdmin,termsVersion:TERMS});
    if(action==="join"){
      if(profile?.is_suspended)fail(403,"Your Quote Wall account is suspended.");
      if(b.accepted!==true||b.termsVersion!==TERMS)fail(400,"Accept the community rules first.");
      if(typeof b.handle!=="string"||!/^[a-z0-9_]{3,30}$/.test(b.handle))fail(400,"Choose a handle of 3–30 lowercase letters, numbers or underscores.");
      if(typeof b.displayName!=="string"||!b.displayName.trim()||Array.from(b.displayName.trim()).length>80)fail(400,"Enter a display name of up to 80 characters.");
      const bio=validateText("bio",b.bio??"");if(!bio.ok)fail(400,bio.error||"Invalid bio.");
      // Do not allow repeated profile updates through join. Profile moderation/editing is a later phase.
      if(profile)fail(409,"Your literary profile already exists.");
      const result=await db.from("qw_profiles").insert({user_id:uid,handle:b.handle,display_name:b.displayName.trim(),bio:bio.text,terms_version:TERMS});
      if(result.error?.code==="23505")fail(409,"This handle is already taken.");
      ok(result);return reply({ok:true},201);
    }
    if(action==="moderation_queue"||action==="review"){
      if(!isAdmin)fail(403,"Admin access required.");
      if(action==="moderation_queue"){
        const rows=ok(await db.from("qw_posts").select("id,author_id,category,theme,word_count,object_path,created_at").eq("status","pending").order("created_at",{ascending:true}).limit(20)) as Post[];
        const items=await Promise.all(rows.map(async p=>({...p,text:await loadContent(p)})));
        return reply({items});
      }
      const id=validId(b.id);
      if(b.decision!=="approved"&&b.decision!=="rejected")fail(400,"Invalid review.");
      const p=ok(await db.from("qw_posts").select("*").eq("id",id).eq("status","pending").maybeSingle()) as Post|null;
      if(!p)fail(409,"This post is no longer pending.");
      const author=ok(await db.from("qw_profiles").select("is_suspended,terms_version").eq("user_id",p!.author_id).maybeSingle());
      if(b.decision==="approved"){if(!author||author.is_suspended||author.terms_version!==TERMS)fail(403,"This author cannot publish.");await loadContent(p!);}
      const now=new Date().toISOString();
      const reviewed=ok(await db.from("qw_posts").update({status:b.decision,reviewed_at:now,reviewed_by:uid,approved_at:b.decision==="approved"?now:null}).eq("id",id).eq("status","pending").select("id").maybeSingle());
      if(!reviewed)fail(409,"This post is no longer pending.");return reply({ok:true});
    }
    if(!profile||profile.is_suspended||profile.terms_version!==TERMS)fail(403,"Join Quote Wall and accept the community rules first.");
    if(action==="submit"){
      if(b.category!=="quote"&&b.category!=="poem")fail(400,"Choose a category.");
      const content=validateText(b.category,b.text);if(!content.ok)fail(400,content.error||"Invalid writing.");
      if(typeof b.theme!=="number"||!Number.isInteger(b.theme)||b.theme<0||b.theme>5)fail(400,"Invalid theme.");
      const id=validId(b.id);
      const json=JSON.stringify({id,category:b.category,text:content.text});
      if(byteLength(json)>16384)fail(413,"Post is too large.");
      const reservation=await db.rpc("qw_reserve_post",{p_user:uid,p_id:id,p_category:b.category,p_theme:b.theme,p_words:content.words});
      if(reservation.error?.code==="P0001")fail(429,"You may submit up to three posts in 24 hours.");
      if(reservation.error?.code==="23505")fail(409,"This submission ID has already been used.");
      const p=ok(reservation) as Post;
      if(!p||p.author_id!==uid||p.id!==id)fail(503,"Submission unavailable.");
      const path=uid+"/"+id+".json";
      if(p.status!=="uploading"){
        if(p.status==="pending"||p.status==="approved"){if(await loadContent(p)!==content.text)fail(409,"Submission content has changed.");return reply({id,status:p.status});}
        fail(409,"Start a new submission.");
      }
      const uploaded=await store().upload(path,new Blob([json],{type:"application/json"}),{contentType:"application/json",upsert:false,cacheControl:"0"});
      // A retry may encounter the immutable object from a previous attempt; compare before reusing.
      if(uploaded.error){const prior=await store().download(path);if(prior.error||!prior.data)fail(503,"Upload interrupted. Retry this submission.");if(await prior.data.text()!==json)fail(409,"Submission content has changed.");}
      const updated=ok(await db.from("qw_posts").update({status:"pending"}).eq("id",id).eq("author_id",uid).eq("status","uploading").select("status").maybeSingle());
      if(!updated){const current=ok(await db.from("qw_posts").select("status").eq("id",id).eq("author_id",uid).maybeSingle());if(!current||!["pending","approved"].includes(current.status))fail(409,"Submission status changed.");return reply({id,status:current.status});}
      return reply({id,status:"pending"},201);
    }
    if(action==="feed"){
      const mode=b.mode==="following"?"following":"all";
      let before:string|null=null,beforeId:string|null=null;
      if(b.cursor!==undefined&&b.cursor!==null){
        const c=b.cursor as Record<string,unknown>;
        if(!c||typeof c!=="object"||typeof c.at!=="string"||!Number.isFinite(Date.parse(c.at)))fail(400,"Invalid feed cursor.");
        before=new Date(c.at as string).toISOString();beforeId=validId(c.id);
      }
      const rows=ok(await db.rpc("qw_feed",{p_user:uid,p_before:before,p_before_id:beforeId,p_mode:mode})) as Post[];
      const page=rows.slice(0,10), last=page.at(-1);
      const items=await Promise.all(page.map(async p=>publicPost(p,await loadContent(p))));
      return reply({items,next:rows.length>10&&last?{at:last.approved_at,id:last.id}:null});
    }
    if(action==="my_posts"){
      const rows=ok(await db.from("qw_posts").select("id,category,status,created_at,word_count").eq("author_id",uid).order("created_at",{ascending:false}).limit(50));
      return reply({items:rows});
    }
    if(action==="remove_post"){
      const id=validId(b.id);
      const p=ok(await db.from("qw_posts").select("id,author_id").eq("id",id).eq("author_id",uid).maybeSingle());
      if(!p)fail(404,"Post not found.");
      ok(await db.from("qw_posts").update({status:"removed",approved_at:null}).eq("id",id).eq("author_id",uid));
      ok(await store().remove([uid+"/"+id+".json"]));return reply({ok:true});
    }
    fail(400,"Unknown action.");
  }catch(e){if(e instanceof HttpError)return reply({error:e.message},e.status);return reply({error:"Quote Wall is temporarily unavailable."},503);}
});
