// Isolated PostgreSQL, with the same continuity views and taxonomy as production.
import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const migration = file => readFileSync('supabase/migrations/'+file+'.sql','utf8');
const db = new PGlite();
const uid = '00000000-0000-4000-8000-000000000001';
const other = '00000000-0000-4000-8000-000000000002';
const views = migration('20261212150142_adaptive_handoff_candidate');
const taxonomy = migration('20261209152418_adaptive_notebook_candidate');
try {
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth; create schema adaptive_private; create schema dashboard_private;
    grant usage on schema dashboard_private to authenticated;
    create function auth.uid() returns uuid language sql as $$ select '${uid}'::uuid $$;
    create table auth.users(id uuid, last_sign_in_at timestamptz,deleted_at timestamptz,raw_user_meta_data jsonb);
    insert into auth.users values ('${uid}',now(),null,'{}');
    create table public.profiles(id uuid,display_name text,avatar_id text,photo_path text);
    create table public.topics(id text,parent_id text,kind text);
    insert into topics values ('t','p','topic'),('p',null,'period');
    create table public.attempts(id bigint,user_id uuid,question_id text,is_correct boolean,answered_at timestamptz,topic_id text,period_id text);
    create table public.quiz_runs(user_id uuid);
    create table public.adaptive_attempts(id uuid,user_id uuid,mode text,completed_at timestamptz,bank_version_id bigint,answers text,answered int);
    create table adaptive_private.release_control(singleton boolean,activated_at timestamptz);
    insert into adaptive_private.release_control values(true,now()-interval '30 days');
    create table adaptive_private.legacy_answer_evidence(legacy_id bigint,user_id uuid,question_id text,is_correct boolean,answered_at timestamptz,ranking_baseline boolean);
    create table adaptive_private.bank_versions(id bigint, question_refs bigint[]);
    create table adaptive_private.question_versions(id bigint,stable_id text,correct_slot int,body jsonb);
    insert into adaptive_private.bank_versions values (1,'{1,2,3}');
    insert into adaptive_private.question_versions values(1,'a',1,'{"topicId":"t"}'),(2,'b',2,'{}'),(3,'c',3,'{}');
    ${views.slice(views.indexOf('CREATE VIEW adaptive_private.continuity_legacy_events'),views.indexOf('-- One board'))}
    ${taxonomy.slice(taxonomy.indexOf('CREATE FUNCTION adaptive_private.notebook_taxonomy'),taxonomy.indexOf('-- Mastery is'))}
    ${migration('20261218090000_dashboard_progress')}
    set role authenticated;
  `);
  const read = async () => (await db.query("select public.dashboard_progress('Asia/Kolkata') as p, dashboard_private.weekly_leaderboard()->'you' as w")).rows[0];
  assert.deepEqual((await read()).p,{runs:0,rows:[],history:null});
  await db.exec(`reset role;
    insert into adaptive_attempts values
      (gen_random_uuid(),'${uid}','exam',now()-interval '2 minutes',1,'120',2),
      (gen_random_uuid(),'${uid}','daily',now()-interval '1 minute',1,'200',1),
      (gen_random_uuid(),'${uid}','revision',now(),1,'123',3),
      (gen_random_uuid(),'${uid}','exam',null,1,'123',3),
      (gen_random_uuid(),'${uid}','exam',now(),1,'000',0),
      (gen_random_uuid(),'${other}','exam',now(),1,'123',3);
    set role authenticated;`);
  const fresh = await read();
  assert.equal(fresh.p.runs,2);
  assert.equal(fresh.p.rows.length,3);
  assert.equal(fresh.p.rows[0].period_id,'p');
  assert.equal(fresh.p.rows[0].topic_id,'t');
  assert.equal(fresh.w.questions,2);
  assert.equal(fresh.w.score,1);
  await db.exec(`reset role;
    insert into quiz_runs values ('${uid}'),('${other}');
    insert into attempts values (1,'${uid}','a',true,now(),null,null),
    (2,'${uid}','d',true,((date_trunc('day',now() at time zone 'Asia/Kolkata')-interval '6 days') at time zone 'Asia/Kolkata'),null,null),
    (3,'${uid}','e',true,((date_trunc('day',now() at time zone 'Asia/Kolkata')-interval '6 days') at time zone 'Asia/Kolkata')-interval '1 second',null,null);
    set role authenticated;`);
  const mixed = await read();
  assert.equal(mixed.p.runs,3);
  assert.equal(mixed.p.rows.length,6);
  assert.equal(mixed.p.rows.filter(r=>r.priority===1 && r.is_correct).length,3);
  assert.equal(mixed.w.questions,3);
  assert.equal(mixed.w.score,2);
  await db.exec(`reset role; insert into attempts select n,'${uid}','f',true,now()-interval '10 days',null,null from generate_series(4,10003) n; set role authenticated;`);
  const large = await read();
  assert.equal(large.p.rows.length,10000);
  assert.equal(large.p.history.reduce((n,d)=>n+d.n,0),10006);
  assert.equal(large.p.history.reduce((n,d)=>n+d.marks,0),4);
  await db.exec('reset role; set role anon');
  await assert.rejects(read,/permission denied/);
  console.log('Dashboard SQL passed for fresh, saved, mixed and large histories, weekly cutoff and anonymous denial.');
} finally { await db.close(); }
