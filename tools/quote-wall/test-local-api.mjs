import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {writeFileSync} from 'node:fs';
const url=process.env.API_URL;
const anon=process.env.ANON_KEY;
const service=process.env.SERVICE_ROLE_KEY;
assert.ok(url&&['127.0.0.1','localhost'].includes(new URL(url).hostname),'Local stack only');
assert.ok(anon&&service,'Local keys required');
const password='Synthetic-fixture-'+randomUUID();
async function req(path,{method='GET',token=anon,key=anon,body,headers={}}={}){
 const response=await fetch(url+path,{method,headers:{apikey:key,Authorization:'Bearer '+token,...(body===undefined?{}:{'Content-Type':'application/json'}),...headers},body:body===undefined?undefined:JSON.stringify(body)});
 let data;const raw=await response.text();try{data=JSON.parse(raw)}catch{data=raw}
 return {status:response.status,data};
}
const good=r=>{assert.ok(r.status>=200&&r.status<300,'Unexpected HTTP '+r.status+' '+JSON.stringify(r.data));return r.data};
const bad=(r,status)=>assert.equal(r.status,status,JSON.stringify(r.data));
const denied=r=>assert.ok(r.status>=400,'Unexpectedly allowed '+r.status);
async function user(name){
 const email=name+'-'+randomUUID()+'@example.test';
 const u=good(await req('/auth/v1/admin/users',{method:'POST',key:service,token:service,body:{email,password,email_confirm:true}}));
 const auth=good(await req('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}}));
 return {id:u.id,token:auth.access_token,email};
}
async function call(u,action,args={}){return req('/functions/v1/quote-wall',{method:'POST',token:u?.token||anon,body:{action,...args}})}
const a=await user('writer'),b=await user('reader'),admin=await user('moderator');
good(await req('/rest/v1/paper_admins',{method:'POST',token:service,key:service,body:{user_id:admin.id}}));
good(await req('/storage/v1/bucket',{method:'POST',token:service,key:service,body:{id:'quote-wall',name:'quote-wall',public:false,file_size_limit:16384,allowed_mime_types:['application/json']}}));
bad(await req('/functions/v1/quote-wall',{method:'POST',token:'invalid',body:{action:'status'}}),401);
bad(await req('/functions/v1/quote-wall',{method:'POST',token:a.token,body:{action:'status'},headers:{Origin:'https://untrusted.example'}}),403);
for(const [u,handle] of [[a,'writer_a'],[b,'reader_b']]){
 const s=good(await call(u,'status'));assert.equal(s.profile,null);
 good(await call(u,'join',{handle,displayName:handle,bio:'Synthetic test',accepted:true,termsVersion:s.termsVersion}));
}
assert.equal(good(await call(admin,'status')).admin,true);
bad(await call(b,'admin_content',{kind:'post'}),403);
const post=randomUUID(),text='A synthetic original literary quote.';
assert.equal(good(await call(a,'submit',{id:post,category:'quote',theme:0,text})).status,'approved');
assert.equal(good(await call(a,'submit',{id:post,category:'quote',theme:0,text})).status,'approved');
let feed=good(await call(b,'feed'));assert.equal(feed.items.find(p=>p.id===post)?.text,text);
denied(await req('/rest/v1/qw_posts?select=id',{token:b.token}));
denied(await req('/storage/v1/object/authenticated/quote-wall/'+a.id+'/'+post+'.json',{token:b.token}));
assert.equal(good(await call(b,'star',{id:post,enabled:true})).social.stars,1);
assert.equal(good(await call(b,'star',{id:post,enabled:true})).social.stars,1);
assert.equal(good(await call(b,'view',{id:post})).views,1);
assert.equal(good(await call(b,'view',{id:post})).views,1);
const comment=randomUUID(),reply=randomUUID();
assert.equal(good(await call(b,'add_critique',{id:comment,postId:post,text:'word '.repeat(100)})).status,'approved');
bad(await call(b,'add_critique',{id:randomUUID(),postId:post,text:'word '.repeat(101)}),400);
assert.equal(good(await call(a,'add_critique',{id:reply,postId:post,parentId:comment,text:'A reply'})).status,'approved');
bad(await call(a,'add_critique',{id:randomUUID(),postId:post,parentId:reply,text:'Nested'}),404);
assert.equal(good(await call(b,'get_post',{id:post})).post.social.critiques,2);
assert.equal(good(await call(b,'get_post',{id:post})).post.social.latest_comment.id,comment);
assert.equal(good(await call(b,'repost',{id:post,enabled:true,text:''})).social.reposts,1);
assert.equal(good(await call(b,'follow',{userId:a.id,enabled:true})).following,true);
good(await call(b,'report',{targetType:'post',id:post,reason:'other'}));
good(await call(b,'report',{targetType:'post',id:post,reason:'other'}));
assert.equal(good(await call(admin,'reports_queue')).items.length,1);
bad(await call(b,'admin_remove',{id:post,targetType:'post'}),403);
good(await call(admin,'admin_remove',{id:reply,targetType:'critique'}));
assert.equal(good(await call(b,'get_post',{id:post})).post.social.critiques,1);
good(await call(a,'block',{userId:b.id,enabled:true}));
bad(await call(b,'get_post',{id:post}),404);
bad(await call(b,'view',{id:post}),404);
good(await call(a,'block',{userId:b.id,enabled:false}));
good(await call(admin,'admin_remove',{id:post,targetType:'post'}));
bad(await call(b,'get_post',{id:post}),404);
const queue=good(await req('/rest/v1/qw_storage_cleanup?select=object_path',{key:service,token:service}));
assert.ok(queue.some(x=>x.object_path===a.id+'/'+post+'.json'),'Removed file queued');
console.log('Real local Supabase Auth, Storage and Edge API integration assertions passed.');

const readerOnly=await user('reader-only');
const readerStatus=good(await call(readerOnly,'status'));
assert.equal(readerStatus.profile,null);
const publicPostId=randomUUID();
good(await call(a,'submit',{id:publicPostId,category:'quote',theme:0,text:'A quote for a reader without a literary profile.'}));
assert.ok(good(await call(readerOnly,'feed')).items.some(p=>p.id===publicPostId));
assert.equal(good(await call(readerOnly,'get_post',{id:publicPostId})).post.id,publicPostId);
bad(await call(readerOnly,'submit',{id:randomUUID(),category:'quote',theme:0,text:'Posting requires a profile.'}),403);
await Promise.all([1,2,3].map(async()=>assert.equal(good(await call(readerOnly,'view',{id:publicPostId})).views,1)));
assert.equal(good(await call(a,'view',{id:publicPostId})).views,1,'Opening your own post must not increment views');
assert.equal(good(await call(readerOnly,'star',{id:publicPostId,enabled:true})).social.stars,1);
const readerComment=randomUUID(),readerReply=randomUUID();
good(await call(readerOnly,'add_critique',{id:readerComment,postId:publicPostId,text:'Comment before creating a profile.'}));
good(await call(readerOnly,'add_critique',{id:readerReply,postId:publicPostId,parentId:readerComment,text:'Reply before creating a profile.'}));
const initialDiscussion=good(await call(readerOnly,'critiques',{id:publicPostId})).items;
assert.equal(initialDiscussion.find(x=>x.id===readerComment)?.display_name,readerOnly.email.split('@')[0]);
assert.equal(initialDiscussion.find(x=>x.id===readerReply)?.handle,null);
assert.equal(good(await call(readerOnly,'status')).profile,null);
bad(await call(a,'profile',{userId:readerOnly.id}),404);
good(await call(readerOnly,'join',{handle:'reader_joined',displayName:'New Literary Name',accepted:true,termsVersion:readerStatus.termsVersion}));
good(await call(readerOnly,'update_profile',{handle:'updated_reader',displayName:'One Account Name'}));
assert.equal(good(await call(a,'profile',{handle:'updated_reader'})).writer.display_name,'One Account Name');
assert.equal(good(await call(a,'find_writers',{query:'@updated_reader'})).items[0]?.user_id,readerOnly.id);
assert.equal(good(await req('/rest/v1/profiles?id=eq.'+readerOnly.id+'&select=display_name',{token:readerOnly.token}))[0]?.display_name,'One Account Name');
assert.equal(good(await call(a,'critiques',{id:publicPostId})).items.find(x=>x.id===readerComment)?.display_name,'One Account Name');
assert.equal(good(await call(a,'get_post',{id:publicPostId})).post.social.stars,1);
console.log('Reader participation, idempotent views, and shared account names passed.');

const doomed=await user('deletion');
const ds=good(await call(doomed,'status'));
good(await call(doomed,'join',{handle:'delete_fixture',displayName:'Deletion fixture',bio:'',accepted:true,termsVersion:ds.termsVersion}));
const dp=randomUUID();
good(await call(doomed,'submit',{id:dp,category:'quote',theme:0,text:'Disposable deletion fixture.'}));
good(await req('/functions/v1/delete-account',{method:'POST',token:doomed.token,body:{confirm:'DELETE'}}));
denied(await req('/auth/v1/user',{token:doomed.token}));
bad(await call(b,'get_post',{id:dp}),404);
const deletedRows=good(await req('/rest/v1/qw_profiles?user_id=eq.'+doomed.id+'&select=user_id',{key:service,token:service}));
assert.equal(deletedRows.length,0,'Deleted user profile remains');
const deletedObjects=good(await req('/storage/v1/object/list/quote-wall',{method:'POST',key:service,token:service,body:{prefix:doomed.id,limit:100,offset:0}}));
assert.equal(deletedObjects.length,0,'Deleted user object remains');
const dq=good(await req('/rest/v1/qw_storage_cleanup?select=object_path',{key:service,token:service}));
assert.ok(dq.some(x=>x.object_path===doomed.id+'/'+dp+'.json'),'Deletion cleanup queue lost');
console.log('Real account deletion, cascade, private object cleanup and durable queue passed.');
// Dashboard-style Auth deletion without the application deletion guard also preserves cleanup.
const direct=await user('direct-deletion');
const directStatus=good(await call(direct,'status'));
good(await call(direct,'join',{handle:'direct_delete_fixture',displayName:'Direct deletion fixture',bio:'',accepted:true,termsVersion:directStatus.termsVersion}));
const directPost=randomUUID();
good(await call(direct,'submit',{id:directPost,category:'quote',theme:0,text:'Direct account deletion fixture.'}));
good(await req('/auth/v1/admin/users/'+direct.id,{method:'DELETE',key:service,token:service}));
bad(await call(b,'get_post',{id:directPost}),404);
const directQueue=good(await req('/rest/v1/qw_storage_cleanup?select=object_path',{key:service,token:service}));
assert.ok(directQueue.some(x=>x.object_path===direct.id+'/'+directPost+'.json'),'Direct Auth deletion must queue file');
console.log('Direct Auth hard deletion and cleanup queue assertions passed.');
if(process.env.QW_BROWSER_FIXTURE){
 const newcomer=await user('newcomer');
 const emailOnly=await user('email-only');
 good(await req('/rest/v1/profiles?id=eq.'+newcomer.id,{method:'PATCH',token:newcomer.token,body:{display_name:'Saved Account Name'}}));
 good(await call(a,'follow',{userId:b.id,enabled:true}));
 const shortId=randomUUID(),longId=randomUUID();
 good(await call(a,'submit',{id:shortId,category:'quote',theme:2,text:'Books make distant worlds feel near.'}));
 good(await call(a,'submit',{id:longId,category:'quote',theme:0,text:Array.from({length:70},(_,i)=>'word'+(i+1)).join(' ')}));
 good(await call(a,'add_critique',{id:randomUUID(),postId:longId,text:'A concise original comment for mobile testing.'}));
 writeFileSync(process.env.QW_BROWSER_FIXTURE,JSON.stringify({email:b.email,newcomerEmail:newcomer.email,emailOnly:emailOnly.email,password,longId,shortId}),{mode:0o600});
}
