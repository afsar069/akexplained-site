// Publisher-only projection. No post, moderation or interaction operations.
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import { validateText, validateAuthorCredit } from "../_shared/quote-wall-rules.mjs";

import { fromPublisher } from "../_shared/publisher-gateway.mjs";
const TERMS = "quote-wall-v1";
const BUCKET = "quote-wall";
const ORIGIN = Deno.env.get("QUOTE_WALL_ORIGIN") || "https://akexplained.com";
const ENABLED = Deno.env.get("QUOTE_WALL_ENABLED") === "true";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HEADERS = {"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Cache-Control":"no-store","Vary":"Origin"};
class HttpError extends Error { constructor(public status:number,message:string){super(message);} }
function fail(status:number,message:string):never {throw new HttpError(status,message);}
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
type PostContent={text:string;author_credit:string|null};
async function loadContent(p:Post):Promise<PostContent>{
  const path=p.author_id+"/"+p.id+".json";
  if(p.object_path!==path)fail(503,"Post unavailable.");
  const file=ok(await store().download(path));if(!file||file.size>16384)fail(503,"Post unavailable.");
  let obj;try{obj=JSON.parse(await file.text());}catch{fail(503,"Post unavailable.");}
  const val=validateText(p.category,obj?.text);
  if(!val.ok||typeof val.text!=="string"||obj?.id!==p.id||obj?.category!==p.category||(p.word_count!==undefined&&p.word_count!==val.words))fail(503,"Post unavailable.");
  const credit=validateAuthorCredit(obj.author_credit);
  return {text:val.text!,author_credit:credit.name??null};
}
function publicPost(p:Post,content:PostContent){return {id:p.id,author_id:p.author_id,handle:p.handle,display_name:p.display_name,category:p.category,theme:p.theme,approved_at:p.approved_at,...content};}
// Resolve account pictures only for people already visible in the response.
async function pictureReply(body:Record<string,unknown>,status=200){
  const people=new Map<string,Record<string,unknown>[]>();
  function collect(value:unknown){
    if(!value||typeof value!=="object")return;
    const item=value as Record<string,unknown>;
    const id=item.author_id??item.user_id??item.actor_id;
    if(typeof id==="string"&&typeof item.display_name==="string"){
      const matches=people.get(id)??[];
      matches.push(item);people.set(id,matches);
    }
    Object.values(item).forEach(collect);
  }
  collect(body);
  if(people.size){
    const {data}=await db!.rpc("qw_profile_pictures",{p_users:[...people.keys()]});
    for(const picture of data??[]){
      for(const item of people.get(picture.user_id)??[]){
        item.avatar_id=picture.avatar_id;
        item.photo_path=picture.photo_path;
      }
    }
  }
  return reply(body,status);
}
// Only the rate-limited Pages gateway can enter here. Never reuse pictureReply,
// publicPost or qw_social_counts: those include account-specific data.
// Only the trusted Pages gateway receives the optional ownership key.
// Never use account names, email addresses or byline matches for guest profiles.
async function profilePage(b:Record<string,unknown>, viewer?:string) {
  const handle=typeof b.handle==="string"?b.handle.toLowerCase():"";
  if(!/^[a-z0-9_]{3,30}$/.test(handle))fail(404,"Writer unavailable.");
  const row=ok(await db!.from("qw_public_writers")
    .select("user_id,handle,display_name,bio,share_picture,share_works,share_levels").eq("handle",handle).maybeSingle());
  if(!row)fail(404,"Writer unavailable.");
  if(viewer && !ok(await db!.rpc("qw_user_visible",{p_viewer:viewer,p_target:row.user_id})))fail(404,"Writer unavailable.");
  // Only return stage names. Missing data or a failed calculation means no badge.
  let levels = {};
  if(row.share_levels && !b.more && b.syllabi){
    const {data,error}=await db!.rpc("qw_shared_levels",{p_user:row.user_id,p_syllabi:b.syllabi});
    if(!error && data)levels={english:data.english,world:data.world};
  }
  const writer={levels,handle:row.handle,display_name:row.display_name,bio:row.bio,avatar:"",picture:""};
  if(row.share_picture && !b.more && !b.summary) {
    // The service can only read picture fields through the existing restricted RPC.
    const {data:pictures}=await db!.rpc("qw_profile_pictures",{p_users:[row.user_id]});
    const p=pictures?.find((item:{user_id:string})=>item.user_id===row.user_id);
    if(p?.avatar_id && /^a(?:10|[1-9])$/.test(p.avatar_id))writer.avatar=p.avatar_id;
    // Return only the small WebP. Storage paths include the account UUID.
    if(p?.photo_path?.startsWith(row.user_id+"/") && /^\d+\.webp$/.test(p.photo_path.slice(row.user_id.length+1))){
      const {data}=await db!.storage.from("avatars").download(p.photo_path);
      if(data && data.size<=102400 && data.type==="image/webp"){
        let bytes="";
        for(const byte of new Uint8Array(await data.arrayBuffer()))bytes+=String.fromCharCode(byte);
        writer.picture="data:image/webp;base64,"+btoa(bytes);
      }
    }
  }
  return reply({writer,workOwner:row.share_works && !b.summary?row.user_id:null});
}

async function guest(b:Record<string,unknown>){
  const action=b.action;
  if(action==="profile_page")return profilePage(b);
  const handle=typeof b.handle==="string"?b.handle.toLowerCase():"";
  if((action==="profile"||action==="writer_posts")&&!/^[a-z0-9_]{3,30}$/.test(handle))fail(404,"Writer unavailable.");
  if(action==="profile"){
    const writer=ok(await db!.from("qw_public_writers").select("handle,display_name,bio").eq("handle",handle).maybeSingle());
    if(!writer)fail(404,"Writer unavailable.");
    return reply({writer});
  }
  const offset=b.offset??0;
  if(typeof offset!=="number"||!Number.isInteger(offset)||offset<0||offset>3000)return fail(400,"Invalid page.");
  if(action==="find_writers"){
    const query=typeof b.query==="string"?b.query.trim().replace(/^@/,""):"";
    if(!/^[a-z0-9_]{2,30}$/i.test(query))fail(400,"Enter at least two letters of the handle.");
    const rows=ok(await db!.from("qw_public_writers").select("display_name,handle").ilike("handle","%"+query.replaceAll("_","\\_")+"%").order("handle").range(offset,offset+20))??[];
    return reply({items:rows.slice(0,20),next:rows.length>20?offset+20:null});
  }
  if(action==="critiques"){
    const rows=ok(await db!.from("qw_public_discussion").select("id,parent_id,display_name,body").eq("post_id",validId(b.id)).order("created_at").order("id").range(offset,offset+20))??[];
    return reply({items:rows.slice(0,20),next:rows.length>20?offset+20:null});
  }
  if(action!=="feed"&&action!=="writer_posts"&&action!=="get_post")fail(403,"Please sign in.");
  const c=b.cursor as {at:string,id:string}|null;
  if(c!=null&&(typeof c.at!=="string"||!Number.isFinite(Date.parse(c.at))))fail(400,"Invalid page.");
  const rows=ok(await db!.rpc("qw_guest_page",{
    p_category:b.category==="quote"||b.category==="poem"?b.category:null,
    p_handle:action==="writer_posts"?handle:null,p_id:action==="get_post"?validId(b.id):null,
    p_before:c?.at??null,p_before_id:c?validId(c.id):null
  })) as (Post & {social:{stars:number,reposts:number,views:number,critiques:number}})[];
  const page=rows.slice(0,10),last=page.at(-1);
  const items=await Promise.all(page.map(async p=>{
    const {stars,reposts,views,critiques}=p.social;
    const {text,author_credit}=await loadContent(p);
    return {id:p.id,handle:p.handle,display_name:p.display_name,category:p.category,theme:p.theme,
      approved_at:p.approved_at,text,author_credit,social:{stars,reposts,views,critiques}};
  }));
  if(action==="get_post"){
    if(!items.length)fail(404,"This post is not public.");
    return reply({post:items[0]});
  }
  return reply({items,next:rows.length>10&&last?{at:last.approved_at,id:last.id}:null});
}
Deno.serve(async(req:Request)=>{
  if(req.headers.get("origin")&&req.headers.get("origin")!==ORIGIN)return reply({error:"Origin not allowed."},403);
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers:HEADERS});
  if(req.method!=="POST")return reply({error:"Method not allowed."},405);
  if(!db||!ENABLED)return reply({error:"Quote Wall is not available yet."},503);
  try{
    if(!await fromPublisher(req))fail(401,"Gateway required.");
    if(!req.headers.has("authorization")){
      return await guest(await readBody(req));
    }
    const token=req.headers.get("authorization")?.match(/^Bearer\s+(\S+)$/i)?.[1];
    if(!token)fail(401,"Please sign in.");
    const verified=await db.auth.getUser(token!);
    if(verified.error||!verified.data.user)fail(401,"Please sign in again.");
    const uid=verified.data.user!.id, b=await readBody(req), action=b.action;
    if(!ok(await db.rpc("qw_take_request",{p_user:uid})))fail(429,"Please try again later.");
    const profile=ok(await db.from("qw_profile_details").select("user_id,handle,display_name,bio,terms_version,is_suspended").eq("user_id",uid).maybeSingle());
    const isAdmin=!!ok(await db.from("paper_admins").select("user_id").eq("user_id",uid).maybeSingle());
    if(action==="status")return reply({userId:uid,suspended:profile?.is_suspended??false,admin:isAdmin});
    if(profile?.is_suspended||(profile?.handle&&profile.terms_version!==TERMS))fail(403,"Your Quote Wall account is unavailable.");
    if(action==="profile_page")return await profilePage(b,uid);
    if(action==="public_consent"){
      if(!profile?.handle||typeof b.enabled!=="boolean")fail(403,"Create a literary profile first.");
      const name=typeof b.name==="string"?b.name.trim():"";
      if(b.enabled&&(!name||name.length>80||b.accepted!==true))fail(400,"Confirm your public name and permission.");
      const bio=validateText("bio",b.bio===undefined?profile.bio:b.bio);
      if(!bio.ok)fail(400,bio.error||"Invalid bio.");
      const changes={public_pen_name:b.enabled?name:null, bio:bio.text,
        share_picture:b.enabled && b.picture===true,share_works:b.enabled && b.works===true,share_levels:b.enabled && b.levels===true};
      ok(await db.from("qw_profiles").update(changes).eq("user_id",uid).eq("is_suspended",false).select("handle").single());
      return reply({ok:true});
    }
    if(action==="public_settings"){
      const row=ok(await db.from("qw_profiles").select("public_pen_name,share_picture,share_works,share_levels").eq("user_id",uid).maybeSingle());
      return reply({name:row?.public_pen_name??null,picture:!!row?.share_picture,works:!!row?.share_works,levels:!!row?.share_levels});
    }
    const counts=async(id:string)=>ok(await db.rpc("qw_social_counts",{p_viewer:uid,p_post:id}));
    if(action==="feed"){
      if(b.category!=="quote"&&b.category!=="poem")fail(400,"Category required.");
      let before:string|null=null,beforeId:string|null=null;
      if(b.cursor!==undefined&&b.cursor!==null){
        const c=b.cursor as Record<string,unknown>;
        if(!c||typeof c!=="object"||typeof c.at!=="string"||!Number.isFinite(Date.parse(c.at)))fail(400,"Invalid feed cursor.");
        before=c.at as string;beforeId=validId(c.id);
      }
      const rows=ok(await db.rpc("qw_category_page",{p_user:uid,p_category:b.category,p_before:before,p_before_id:beforeId})) as Post[];
      const page=rows.slice(0,10), last=page.at(-1);
      const items=await Promise.all(page.map(async p=>({...publicPost(p,await loadContent(p)),social:await counts(p.id)})));
      return pictureReply({items,next:rows.length>10&&last?{at:last.approved_at,id:last.id}:null});
    }
    fail(400,"Unknown action.");
  }catch(e){if(e instanceof HttpError)return reply({error:e.message},e.status);return reply({error:"Quote Wall is temporarily unavailable."},503);}
});
