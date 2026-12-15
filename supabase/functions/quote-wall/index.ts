// Quote Wall release candidate. Default off; enable only after staging tests.
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import { validateText, validateAuthorCredit, byteLength, MAX_THEME } from "../_shared/quote-wall-rules.mjs";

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
async function guest(b:Record<string,unknown>){
  const action=b.action;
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
    const gateway=Deno.env.get("PUBLISHER_GATEWAY");
    if(gateway&&gateway.length>=32&&!req.headers.has("authorization")&&req.headers.get("x-publisher-gateway")===gateway){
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
    if(action==="status")return reply({userId:uid,profile:profile?.handle?profile:null,suspended:profile?.is_suspended??false,admin:isAdmin,termsVersion:TERMS});
    if(action==="join"||action==="update_profile"){
      const joining=action==="join";
      if(profile?.is_suspended)fail(403,"Your Quote Wall account is suspended.");
      if(joining&&(b.accepted!==true||b.termsVersion!==TERMS))fail(400,"Accept the community rules first.");
      if(typeof b.handle!=="string"||!/^[a-z0-9_]{3,30}$/.test(b.handle))fail(400,"Choose a handle of 3–30 lowercase letters, numbers or underscores.");
      if(typeof b.displayName!=="string"||!b.displayName.trim()||Array.from(b.displayName.trim()).length>80)fail(400,"Enter a display name of up to 80 characters.");
      const bio=validateText("bio",b.bio??"");if(joining&&!bio.ok)fail(400,bio.error||"Invalid bio.");
      const result=await db.rpc("qw_save_writer",{p_user:uid,p_handle:b.handle,p_name:b.displayName.trim(),p_bio:joining?bio.text:null,p_join:joining});
      if(result.error?.code==="23505")fail(409,"This handle is already taken.");
      if(result.error?.code==="P0001")fail(409,"Your literary profile already exists.");
      if(result.error?.code==="42501")fail(403,"Your literary profile is unavailable.");
      ok(result);return reply({ok:true},joining?201:200);
    }
    if(action==="admin_content"||action==="admin_remove"){
      if(!isAdmin)fail(403,"Admin access required.");
      if(action==="admin_remove"){
        const id=validId(b.id);
        if(b.targetType==="post")ok(await db.from("qw_posts").update({status:"removed",approved_at:null,reviewed_at:new Date().toISOString(),reviewed_by:uid}).eq("id",id).in("status",["pending","approved"]));
        else if(b.targetType==="critique")ok(await db.from("qw_critiques").update({status:"removed"}).eq("id",id).in("status",["pending","approved"]));
        else if(b.targetType==="repost")ok(await db.from("qw_reposts").update({status:"removed"}).eq("post_id",id).eq("user_id",validId(b.userId)));
        else fail(400,"Invalid content type.");
        return reply({ok:true});
      }
      const offset=b.offset??0;if(typeof offset!=="number"||!Number.isInteger(offset)||offset<0||offset>100000)fail(400,"Invalid page.");
      const kind=b.kind??"post";let items;
      if(kind==="post"){
        const rows=ok(await db.from("qw_posts").select("id,author_id,category,theme,object_path,word_count,status,created_at,view_count").in("status",["approved","pending"]).order("created_at",{ascending:false}).order("id").range(offset,offset+20)) as Post[];
        items=await Promise.all(rows.map(async row=>{
          const writer=ok(await db.from("qw_profile_details").select("display_name,handle").eq("user_id",row.author_id).maybeSingle());
          const content=await loadContent(row).catch(()=>({text:"[Stored text unavailable]",author_credit:null}));
          return {...row,...writer,...content};
        }));
      }else if(kind==="critique"){
        items=ok(await db.from("qw_critiques").select("id,post_id,author_id,parent_id,body,status,created_at").in("status",["approved","pending"]).order("created_at",{ascending:false}).order("id").range(offset,offset+20))??[];
        items=await Promise.all(items.map(async (row:any)=>({...row,...ok(await db.from("qw_profile_details").select("display_name,handle").eq("user_id",row.author_id).maybeSingle())})));
      }else if(kind==="repost"){
        items=ok(await db.from("qw_reposts").select("post_id,user_id,thoughts,status,created_at").in("status",["approved","pending"]).order("created_at",{ascending:false}).order("post_id").order("user_id").range(offset,offset+20))??[];
      }else fail(400,"Invalid content type.");
      return reply({items:items.slice(0,20),next:items.length>20?offset+20:null});
    }
    if(action==="storage_cleanup"){
      if(!isAdmin)fail(403,"Admin access required.");
      const rows=ok(await db.rpc("qw_prepare_cleanup")) as {object_path:string;attempts:number}[];
      let removed=0,failed=0;
      for(const row of rows){
        // Delete using Storage API only. Keep retry state until deletion succeeds.
        const stillActive=ok(await db.from("qw_posts").select("id").eq("object_path",row.object_path).in("status",["uploading","pending","approved"]).maybeSingle());
        if(stillActive)continue;
        const result=await store().remove([row.object_path]);
        if(result.error){
          failed++;ok(await db.from("qw_storage_cleanup").update({attempts:row.attempts+1,eligible_at:new Date(Date.now()+3600000).toISOString()}).eq("object_path",row.object_path));
        }else{
          removed++;ok(await db.from("qw_storage_cleanup").delete().eq("object_path",row.object_path));
        }
      }
      return reply({removed,failed,checked:rows.length});
    }
    if(action==="moderation_queue"||action==="review"){
      if(!isAdmin)fail(403,"Admin access required.");
      if(action==="moderation_queue"){
        const rows=ok(await db.from("qw_posts").select("id,author_id,category,theme,word_count,object_path,created_at").eq("status","pending").order("created_at",{ascending:true}).limit(20)) as Post[];
        const items=await Promise.all(rows.map(async p=>({...p,...await loadContent(p)})));
        return reply({items});
      }
      const id=validId(b.id);
      if(b.decision!=="approved"&&b.decision!=="rejected")fail(400,"Invalid review.");
      const p=ok(await db.from("qw_posts").select("*").eq("id",id).eq("status","pending").maybeSingle()) as Post|null;
      if(!p)fail(409,"This post is no longer pending.");
      const author=ok(await db.from("qw_profile_details").select("is_suspended,terms_version").eq("user_id",p!.author_id).maybeSingle());
      if(b.decision==="approved"){if(!author||author.is_suspended||author.terms_version!==TERMS)fail(403,"This author cannot publish.");await loadContent(p!);}
      const now=new Date().toISOString();
      const reviewed=ok(await db.from("qw_posts").update({status:b.decision,reviewed_at:now,reviewed_by:uid,approved_at:b.decision==="approved"?now:null}).eq("id",id).eq("status","pending").select("id").maybeSingle());
      if(!reviewed)fail(409,"This post is no longer pending.");return reply({ok:true});
    }
    if(action==="social_queue"||action==="social_review"||action==="reports_queue"||action==="resolve_report"){
      if(!isAdmin)fail(403,"Admin access required.");
      if(action==="social_queue"){
        const critiques=ok(await db.from("qw_critiques").select("id,post_id,author_id,parent_id,body,created_at").eq("status","pending").order("created_at").limit(30));
        const reposts=ok(await db.from("qw_reposts").select("post_id,user_id,thoughts,created_at").eq("status","pending").order("created_at").limit(30));return reply({critiques,reposts});
      }
      if(action==="reports_queue"){
        const items=ok(await db.from("qw_reports").select("*").eq("status","open").order("created_at").limit(50));return reply({items});
      }
      if(action==="resolve_report"){
        const id=validId(b.id),decision=b.decision;if(decision!=="resolved"&&decision!=="dismissed")fail(400,"Invalid decision.");
        const row=ok(await db.from("qw_reports").select("*").eq("id",id).eq("status","open").maybeSingle());if(!row)fail(404,"Report unavailable.");
        if(decision==="resolved"){
          if(row.post_id)ok(await db.from("qw_posts").update({status:"removed",approved_at:null}).eq("id",row.post_id));
          else if(row.critique_id)ok(await db.from("qw_critiques").update({status:"removed"}).eq("id",row.critique_id));
          else if(row.reported_user_id)ok(await db.from("qw_profiles").update({is_suspended:true}).eq("user_id",row.reported_user_id));
          else if(row.repost_post_id)ok(await db.from("qw_reposts").update({status:"removed"}).eq("post_id",row.repost_post_id).eq("user_id",row.repost_user_id));
        }
        ok(await db.from("qw_reports").update({status:decision}).eq("id",id).eq("status","open"));return reply({ok:true});
      }
      const decision=b.decision;if(decision!=="approved"&&decision!=="rejected")fail(400,"Invalid decision.");
      if(b.targetType==="critique"){
        const id=validId(b.id),row=ok(await db.from("qw_critiques").select("post_id,author_id,parent_id").eq("id",id).eq("status","pending").maybeSingle());if(!row)fail(404,"Submission unavailable.");
        if(decision==="approved"){
          if(!ok(await db.rpc("qw_post_visible",{p_viewer:row.author_id,p_post:row.post_id}))||!ok(await db.rpc("qw_user_visible",{p_viewer:row.author_id,p_target:row.author_id})))fail(409,"Discussion unavailable.");
          if(row.parent_id){const parent=ok(await db.from("qw_critiques").select("author_id").eq("id",row.parent_id).eq("status","approved").maybeSingle());if(!parent||!ok(await db.rpc("qw_user_visible",{p_viewer:row.author_id,p_target:parent.author_id})))fail(409,"Parent critique unavailable.");}
        }
        ok(await db.from("qw_critiques").update({status:decision}).eq("id",id).eq("status","pending"));
      }else if(b.targetType==="repost"){
        const id=validId(b.id),who=validId(b.userId);
        if(decision==="approved"&&(!ok(await db.rpc("qw_post_visible",{p_viewer:who,p_post:id}))||!ok(await db.rpc("qw_user_visible",{p_viewer:who,p_target:who}))))fail(409,"Repost unavailable.");
        ok(await db.from("qw_reposts").update({status:decision}).eq("post_id",id).eq("user_id",who).eq("status","pending"));
      }else fail(400,"Invalid target.");return reply({ok:true});
    }
    if(profile?.is_suspended||(profile?.handle&&profile.terms_version!==TERMS))fail(403,"Your Quote Wall account is unavailable.");
    // Interactions need an account, but only publishing needs a public literary profile.
    if(!profile&&typeof action==="string"&&["star","follow","add_critique","critique_star","repost","mark_activity","block","report"].includes(action)){
      const result=await db.rpc("qw_ensure_reader",{p_user:uid});
      if(result.error?.code==="42501")fail(403,"Your Quote Wall account is unavailable.");
      ok(result);
    }
    if(action==="public_consent"){
      if(!profile?.handle||typeof b.enabled!=="boolean")fail(403,"Create a literary profile first.");
      const name=typeof b.name==="string"?b.name.trim():"";
      if(b.enabled&&(!name||name.length>80||b.accepted!==true))fail(400,"Confirm your public name and permission.");
      ok(await db.from("qw_profiles").update({public_pen_name:b.enabled?name:null}).eq("user_id",uid).eq("is_suspended",false));
      return reply({ok:true});
    }
    if(action==="public_settings"){
      const row=ok(await db.from("qw_profiles").select("public_pen_name").eq("user_id",uid).maybeSingle());
      return reply({name:row?.public_pen_name??null});
    }
    const visiblePost=async(id:string)=>{
      if(!ok(await db.rpc("qw_post_visible",{p_viewer:uid,p_post:id})))fail(404,"Post not available.");
      const p=ok(await db.from("qw_posts").select("*").eq("id",id).eq("status","approved").maybeSingle()) as Post|null;
      if(!p)fail(404,"Post not available.");return p!;
    };
    const visibleUser=async(id:string)=>{
      if(!ok(await db.rpc("qw_user_visible",{p_viewer:uid,p_target:id})))fail(404,"Writer not available.");
    };
    const enabled=()=>{if(typeof b.enabled!=="boolean")fail(400,"Invalid action.");return b.enabled as boolean;};
    const counts=async(id:string)=>ok(await db.rpc("qw_social_counts",{p_viewer:uid,p_post:id}));
    if(action==="view"){
      const id=validId(b.id);
      const args={p_viewer:uid,p_post:id};
      const r=await db.rpc("qw_record_view",b.impressionId===undefined?args:{...args,p_impression:validId(b.impressionId)});
      if(r.error?.code==="42501")fail(404,"Post unavailable.");
      return reply({views:ok(r)});
    }
    if(action==="star"){
      const id=validId(b.id),p=await visiblePost(id),on=enabled();
      if(p.author_id===uid)fail(400,"You cannot star your own post.");
      if(on)ok(await db.from("qw_stars").upsert({post_id:id,user_id:uid},{onConflict:"post_id,user_id",ignoreDuplicates:true}));
      else ok(await db.from("qw_stars").delete().eq("post_id",id).eq("user_id",uid));
      return pictureReply({social:await counts(id)});
    }
    if(action==="follow"){
      const target=validId(b.userId),on=enabled();if(target===uid)fail(400,"You cannot follow yourself.");
      if(on){await visibleUser(target);ok(await db.from("qw_follows").upsert({follower_id:uid,followed_id:target},{onConflict:"follower_id,followed_id",ignoreDuplicates:true}));}
      else ok(await db.from("qw_follows").delete().eq("follower_id",uid).eq("followed_id",target));
      return reply({following:on});
    }
    if(action==="critiques"){
      const id=validId(b.id);await visiblePost(id);
      const offset=b.offset??0;if(typeof offset!=="number"||!Number.isInteger(offset)||offset<0||offset>3000)fail(400,"Invalid page.");
      const rows=ok(await db.rpc("qw_list_critiques",{p_viewer:uid,p_post:id,p_offset:offset}));
      return pictureReply({items:rows.slice(0,30),next:rows.length>30?offset+30:null});
    }
    if(action==="add_critique"){
      const id=validId(b.id),post=validId(b.postId),parent=b.parentId==null?null:validId(b.parentId);
      await visiblePost(post);
      const v=validateText(parent?"reply":"critique",b.text);if(!v.ok)fail(400,v.error||"Invalid text.");
      const r=await db.rpc("qw_add_critique",{p_user:uid,p_post:post,p_id:id,p_parent:parent,p_body:v.text});
      if(r.error?.code==="P0001")fail(429,"Daily critique and reply limit reached.");
      if(r.error?.code==="23505")fail(409,"Submission ID already used.");
      if(r.error?.code==="42501")fail(404,"Discussion is unavailable.");
      ok(r);const saved=ok(await db.from("qw_critiques").select("status").eq("id",id).eq("author_id",uid).single());if(!saved)fail(503,"Comment unavailable.");return pictureReply({id,status:saved.status,social:await counts(post)},201);
    }
    if(action==="critique_star"){
      const id=validId(b.id),on=enabled();
      const c=ok(await db.from("qw_critiques").select("id,post_id,author_id,parent_id,status").eq("id",id).eq("status","approved").maybeSingle());
      if(!c)fail(404,"Critique unavailable.");await visiblePost(c.post_id);await visibleUser(c.author_id);
      if(c.parent_id){const parent=ok(await db.from("qw_critiques").select("author_id,status").eq("id",c.parent_id).eq("status","approved").maybeSingle());if(!parent)fail(404,"Critique unavailable.");await visibleUser(parent.author_id);}
      if(c.author_id===uid)fail(400,"You cannot star your own critique.");
      if(on)ok(await db.from("qw_critique_stars").upsert({critique_id:id,user_id:uid},{onConflict:"critique_id,user_id",ignoreDuplicates:true}));
      else ok(await db.from("qw_critique_stars").delete().eq("critique_id",id).eq("user_id",uid));
      return reply({starred:on});
    }
    if(action==="repost"){
      const id=validId(b.id),on=enabled();if(!on){ok(await db.from("qw_reposts").update({status:"removed"}).eq("post_id",id).eq("user_id",uid));return pictureReply({social:await counts(id)});}const p=await visiblePost(id);if(p.author_id===uid)fail(400,"You cannot repost your own post.");
      if(on){
        const v=validateText("repost",b.text??"");if(!v.ok)fail(400,v.error||"Invalid text.");
        const prior=ok(await db.from("qw_reposts").select("status,thoughts").eq("post_id",id).eq("user_id",uid).maybeSingle());
        if(prior&&["pending","approved"].includes(prior.status)){if(prior.thoughts!==v.text)fail(409,"Remove the existing repost first.");}
        else ok(await db.from("qw_reposts").upsert({post_id:id,user_id:uid,thoughts:v.text,status:v.text?"pending":"approved"},{onConflict:"post_id,user_id"}));
      } else ok(await db.from("qw_reposts").update({status:"removed"}).eq("post_id",id).eq("user_id",uid));
      return pictureReply({social:await counts(id)});
    }
    if(action==="writer_posts"){
      const target=b.userId==null?uid:validId(b.userId);await visibleUser(target);
      let before:string|null=null,beforeId:string|null=null;
      if(b.cursor!=null){const c=b.cursor as Record<string,unknown>;if(!c||typeof c!=="object"||typeof c.at!=="string"||!Number.isFinite(Date.parse(c.at)))fail(400,"Invalid cursor.");before=c.at as string;beforeId=validId(c.id);}
      const rows=ok(await db.rpc("qw_writer_posts",{p_viewer:uid,p_target:target,p_before:before,p_before_id:beforeId})) as Post[];
      const page=rows.slice(0,10),last=page.at(-1);
      return pictureReply({items:await Promise.all(page.map(async p=>({...publicPost(p,await loadContent(p)),social:await counts(p.id)}))),next:rows.length>10&&last?{at:last.approved_at,id:last.id}:null});
    }
    if(action==="network"||action==="find_writers"){
      const offset=b.offset??0;if(typeof offset!=="number"||!Number.isInteger(offset)||offset<0||offset>3000)fail(400,"Invalid page.");
      let rows;
      if(action==="network"){
        const target=b.userId==null?uid:validId(b.userId);await visibleUser(target);
        if(b.kind!=="followers"&&b.kind!=="following")fail(400,"Invalid list.");
        rows=ok(await db.rpc("qw_network",{p_viewer:uid,p_target:target,p_kind:b.kind,p_offset:offset}));
      }else{
        const query=typeof b.query==="string"?b.query.trim().replace(/^@/, ""):"";
        if(query.length<2||query.length>80)fail(400,"Enter 2–80 characters.");
        rows=ok(await db.rpc("qw_find_writers",{p_viewer:uid,p_query:query,p_offset:offset}));
      }
      return pictureReply({items:rows.slice(0,30),next:rows.length>30?offset+30:null});
    }
    if(action==="activity"||action==="activity_summary"||action==="mark_activity"){
      if(action==="mark_activity"){
        if(typeof b.through!=="string"||!Number.isFinite(Date.parse(b.through)))fail(400,"Invalid activity timestamp.");
        ok(await db.rpc("qw_mark_activity",{p_viewer:uid,p_through:b.through}));return reply({ok:true});
      }
      const items=ok(await db.rpc("qw_activity",{p_viewer:uid}));
      const unread=items.filter((item:{is_unread:boolean})=>item.is_unread).length;
      if(action==="activity_summary")return reply({unread,hasActivity:items.length>0});
      return pictureReply({items,unread,through:items[0]?.happened_at??null});
    }
    if(action==="get_post"){
      const id=validId(b.id),p=await visiblePost(id);
      const writer=ok(await db.from("qw_profile_details").select("handle,display_name").eq("user_id",p.author_id).maybeSingle());
      return pictureReply({post:{...publicPost({...p,...writer},await loadContent(p)),social:await counts(id)}});
    }
    if(action==="dashboard_summary"){
      const stats=ok(await db.rpc("qw_profile_counts",{p_viewer:uid,p_target:uid}));
      const activity=ok(await db.rpc("qw_activity",{p_viewer:uid}));
      return reply({stats,unread:activity.filter((item:{is_unread:boolean})=>item.is_unread).length});
    }
    if(action==="profile"){
      let query=db.from("qw_profile_details").select("user_id,handle,display_name,bio").not("handle","is",null);
      if(b.handle!==undefined){
        const handle=typeof b.handle==="string"?b.handle.trim().replace(/^@/, "").toLowerCase():"";
        if(!/^[a-z0-9_]{3,30}$/.test(handle))fail(404,"Writer not available.");
        query=query.eq("handle",handle);
      }else query=query.eq("user_id",b.userId==null?uid:validId(b.userId));
      const writer=ok(await query.maybeSingle());
      if(!writer)fail(404,"Writer not available.");
      const target=writer.user_id;await visibleUser(target);
      const stats=ok(await db.rpc("qw_profile_counts",{p_viewer:uid,p_target:target}));
      const following=!!ok(await db.from("qw_follows").select("followed_id").eq("follower_id",uid).eq("followed_id",target).maybeSingle());return pictureReply({writer,stats,following});
    }
    if(action==="wall_reposts"){
      const target=b.userId==null?uid:validId(b.userId);await visibleUser(target);
      const rows=ok(await db.from("qw_reposts").select("post_id,thoughts,status,created_at").eq("user_id",target).in("status",target===uid?["approved","pending"]:["approved"]).order("created_at",{ascending:false}).limit(20))??[];
      const items=[];
      for(const r of rows){
        if(!ok(await db.rpc("qw_post_visible",{p_viewer:uid,p_post:r.post_id})))continue;
        const p=await visiblePost(r.post_id);
        const writer=ok(await db.from("qw_profile_details").select("handle,display_name").eq("user_id",p.author_id).maybeSingle());
        items.push({post:publicPost({...p,...writer},await loadContent(p)),thoughts:r.thoughts,status:r.status});
      }return pictureReply({items});
    }
    if(action==="block"){
      const target=validId(b.userId),on=enabled();if(target===uid)fail(400,"You cannot block yourself.");if(on)await visibleUser(target);
      ok(await db.rpc("qw_set_block",{p_user:uid,p_target:target,p_enabled:on}));return reply({blocked:on});
    }
    if(action==="blocked_users"){
      const rows=ok(await db.from("qw_blocks").select("blocked_id").eq("blocker_id",uid).limit(100));return reply({items:rows});
    }
    if(action==="report"){
      const type=b.targetType,id=validId(b.id),reason=b.reason;
      if(typeof reason!=="string"||!["abuse","spam","copyright","privacy","other"].includes(reason))fail(400,"Choose a reason.");
      const details=b.details??"";if(typeof details!=="string"||Array.from(details).length>500)fail(400,"Report details too long.");
      const target:Record<string,string>={};
      if(type==="post"){await visiblePost(id);target.post_id=id;}
      else if(type==="user"){await visibleUser(id);target.reported_user_id=id;}
      else if(type==="critique"){
        const c=ok(await db.from("qw_critiques").select("post_id,author_id,parent_id").eq("id",id).eq("status","approved").maybeSingle());
        if(!c)fail(404,"Critique unavailable.");await visiblePost(c.post_id);await visibleUser(c.author_id);
        if(c.parent_id){const parent=ok(await db.from("qw_critiques").select("author_id").eq("id",c.parent_id).eq("status","approved").maybeSingle());if(!parent)fail(404,"Critique unavailable.");await visibleUser(parent.author_id);}target.critique_id=id;
      }else if(type==="repost"){
        const who=validId(b.userId);await visiblePost(id);await visibleUser(who);
        if(!ok(await db.from("qw_reposts").select("post_id").eq("post_id",id).eq("user_id",who).eq("status","approved").maybeSingle()))fail(404,"Repost unavailable.");
        target.repost_post_id=id;target.repost_user_id=who;
      }else fail(400,"Invalid report.");
      const result=await db.rpc("qw_add_report",{p_user:uid,p_reason:reason,p_details:details,p_post:target.post_id??null,p_critique:target.critique_id??null,p_reported_user:target.reported_user_id??null,p_repost_post:target.repost_post_id??null,p_repost_user:target.repost_user_id??null});
      if(result.error?.code==="P0001")fail(429,"Daily report limit reached.");
      ok(result);return reply({ok:true},201);
    }
    if(action==="submit"){
      if(!profile?.handle||profile.terms_version!==TERMS)fail(403,"Create a literary profile before publishing a quote.");
      if(b.category!=="quote"&&b.category!=="poem")fail(400,"Choose a category.");
      const content=validateText(b.category,b.text);if(!content.ok)fail(400,content.error||"Invalid writing.");
      const credit=validateAuthorCredit(b.authorCredit);if(!credit.ok)fail(400,credit.error!);
      if(typeof b.theme!=="number"||!Number.isInteger(b.theme)||b.theme<0||b.theme>MAX_THEME)fail(400,"Invalid theme.");
      const id=validId(b.id);
      const json=JSON.stringify({id,category:b.category,text:content.text,...(credit.name?{author_credit:credit.name}:{})});
      if(byteLength(json)>16384)fail(413,"Post is too large.");
      const reservation=await db.rpc("qw_reserve_post",{p_user:uid,p_id:id,p_category:b.category,p_theme:b.theme,p_words:content.words});
      if(reservation.error?.code==="P0001")fail(429,"You may submit up to five posts in 24 hours.");
      if(reservation.error?.code==="23505")fail(409,"This submission ID has already been used.");
      const p=ok(reservation) as Post;
      if(!p||p.author_id!==uid||p.id!==id)fail(503,"Submission unavailable.");
      const path=uid+"/"+id+".json";
      if(p.status!=="uploading"){
        if(p.status==="pending"||p.status==="approved"){
          const prior=await loadContent(p);
          if(prior.text!==content.text||prior.author_credit!==credit.name)fail(409,"Submission content has changed.");
          return reply({id,status:p.status});
        }
        fail(409,"Start a new submission.");
      }
      const uploaded=await store().upload(path,new Blob([json],{type:"application/json"}),{contentType:"application/json",upsert:false,cacheControl:"0"});
      // A retry may encounter the immutable object from a previous attempt; compare before reusing.
      if(uploaded.error){const prior=await store().download(path);if(prior.error||!prior.data)fail(503,"Upload interrupted. Retry this submission.");if(await prior.data.text()!==json)fail(409,"Submission content has changed.");}
      const published=await db.rpc("qw_publish_post",{p_user:uid,p_id:id});
      if(published.error?.code==="42501"){await store().remove([path]);fail(409,"Submission status changed.");}
      return reply({id,status:ok(published)},201);
    }
    if(action==="feed"){
      const mode=b.mode==="following"?"following":"all";
      let before:string|null=null,beforeId:string|null=null;
      if(b.cursor!==undefined&&b.cursor!==null){
        const c=b.cursor as Record<string,unknown>;
        if(!c||typeof c!=="object"||typeof c.at!=="string"||!Number.isFinite(Date.parse(c.at)))fail(400,"Invalid feed cursor.");
        before=c.at as string;beforeId=validId(c.id);
      }
      const rows=ok(b.category==="poem"||b.category==="quote"
        ?await db.rpc("qw_category_page",{p_user:uid,p_category:b.category,p_before:before,p_before_id:beforeId})
        :await db.rpc("qw_feed",{p_user:uid,p_before:before,p_before_id:beforeId,p_mode:mode})) as Post[];
      const page=rows.slice(0,10), last=page.at(-1);
      const items=await Promise.all(page.map(async p=>({...publicPost(p,await loadContent(p)),social:await counts(p.id)})));
      return pictureReply({items,next:rows.length>10&&last?{at:last.approved_at,id:last.id}:null});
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
