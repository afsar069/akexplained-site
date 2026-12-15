// Only a production Pages approval with a current admin session can reach GitHub.
// No manuscript is persisted in Supabase. Never log the body or return provider errors.
import {createClient} from 'npm:@supabase/supabase-js@2.118.0';
import {fromPublisher} from '../_shared/publisher-gateway.mjs';
import {commit} from './github.mjs';
Deno.serve(async (req:Request)=>{
 const response=(status:number)=>Response.json({ok:status===200},{status,headers:{'Cache-Control':'no-store'}});
 if(req.method!=='POST'||!await fromPublisher(req))return response(403);
 const auth=req.headers.get('authorization');
 if(!auth?.startsWith('Bearer '))return response(401);
 try{
  const client=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_ANON_KEY')!,{
   auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:auth}}
  });
  const {data:{user},error}=await client.auth.getUser(auth.slice(7));
  if(error||!user)return response(401);
  const {data}=await client.from('paper_admins').select('user_id').eq('user_id',user.id).maybeSingle();
  if(data?.user_id!==user.id)return response(403);
  const body=await req.text();
  if(new TextEncoder().encode(body).length>420000)return response(413);
  const {id,record}=JSON.parse(body);
  if(record!==null&&(record?.id!==id||record?.approved!==true||!['story','essay','criticism'].includes(record.kind)))return response(400);
  await commit(Deno.env.get('ARTICLE_REPO_TOKEN'),id,record);
  return response(200);
 }catch{return response(502)}
});
