// Scratch PostgreSQL (PGlite). Install @electric-sql/pglite in a scratch prefix and
// set PGLITE_MODULE to that package's absolute path; no live data is used.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { PGlite } = require(process.env.PGLITE_MODULE || '@electric-sql/pglite');
(async () => {
  const db = new PGlite();
  try {
    await db.exec(`create role anon; create role authenticated;
      create schema auth; create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as
        $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
      grant usage on schema auth,public to authenticated,anon;
      grant execute on function auth.uid() to authenticated,anon;
      insert into auth.users values('11111111-1111-1111-1111-111111111111'),('22222222-2222-2222-2222-222222222222');`);
    const sql = fs.readFileSync('supabase/migrations/20261208063427_latest_cbt_results.sql','utf8');
    await db.exec(sql); await db.exec(sql); // idempotent
    const a='11111111-1111-1111-1111-111111111111', b='22222222-2222-2222-2222-222222222222';
    const state = endedAt => ({setId:'test-1',done:true,count:2,pick:{0:1},questionIds:['q1','q2'],rev:1,endedAt});
    const save = (at, url='/exams/test/') => db.query('select public.save_latest_cbt_result($1,$2,$3::jsonb) as saved',[url,'/exams/test/review/',JSON.stringify(state(at))]);
    await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','${a}',false)`);
    assert.equal((await save(100)).rows[0].saved,true);
    assert.equal((await save(200)).rows[0].saved,true);
    assert.equal((await save(100)).rows[0].saved,false);
    assert.equal((await db.query('select ended_at from public.latest_cbt_results')).rows[0].ended_at,200);
    await assert.rejects(save(300,'//example.com/'));
    await assert.rejects(save(300,'/exams/\\bad'));
    await assert.rejects(db.query('select public.save_latest_cbt_result($1,$2,$3::jsonb)', ['/exams/test/','/exams/test/review/',JSON.stringify({...state(300),done:null})]));
    await db.exec(`select set_config('request.jwt.claim.sub','${b}',false)`);
    assert.equal((await db.query('select * from public.latest_cbt_results')).rows.length,0);
    await assert.rejects(db.query('insert into public.latest_cbt_results values($1,$2,$3,$4,$5,$6::jsonb)',[a,'test-1','/exams/test/','/exams/test/review/',300,JSON.stringify(state(300))]));
    await save(400);
    await assert.rejects(db.query('update public.latest_cbt_results set user_id=$1',[a]));
    await db.exec('reset role; set role anon');
    await assert.rejects(db.query('select * from public.latest_cbt_results'));
    await assert.rejects(save(500));
    await db.exec(`reset role; delete from auth.users where id='${a}'`);
    assert.equal((await db.query('select count(*)::int n from public.latest_cbt_results')).rows[0].n,1);
    console.log('PASS: scratch PostgreSQL migration twice, latest-only replacement, stale writes, validation, own-row RLS, forbidden cross-user/anonymous access, account cascade.');
  } finally { await db.close(); }
})().catch(e => { console.error(e); process.exitCode=1; });
