// Local PostgreSQL only. Optional test dependency @electric-sql/pglite 0.6.3.
import { PGlite } from '@electric-sql/pglite';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read = (f) => fs.readFileSync(f, 'utf8');
const syllabi = {
  english: JSON.parse(read('assets/syllabus-british.json')),
  world: JSON.parse(read('assets/syllabus-world.json')),
};
const dashboard = read('assets/dashboard.js');
const model = {};
for (const name of ['applyLiveCatalog', 'ageOfQuestion', 'computeBritish']) {
  const start = dashboard.indexOf('  function ' + name + '(');
  assert.ok(start >= 0);
  vm.runInNewContext(dashboard.slice(start, dashboard.indexOf('\n  }', start) + 4), model);
}
const db = new PGlite();
const uid = '10000000-0000-4000-8000-000000000001';
await db.exec(`create role anon;create role authenticated;create role service_role;
create table qw_profiles(user_id uuid primary key,handle text,public_pen_name text,bio text,terms_version text,is_suspended boolean default false);
create table qw_deletion_guard(user_id uuid);
insert into qw_profiles values('${uid}','writer','Pen','Bio','quote-wall-v1',false);
create table attempts(id bigint generated always as identity,user_id uuid default '${uid}',question_id text,is_correct boolean);
create table passes(user_id uuid,starts_at timestamptz,ends_at timestamptz);
create table paper_admins(user_id uuid);
create table site_access(free_trial_until timestamptz);
create table paper_catalog(set_id text,kind text,status text,question_count int);
grant select on qw_profiles,qw_deletion_guard,passes,paper_admins,site_access to service_role;`);
for (const file of [
  '20261217092000_writer_profile_sharing.sql',
  '20261217104000_shared_literature_levels.sql',
  '20261217104000_shared_literature_levels.sql',
])
  await db.exec(read('supabase/migrations/' + file));
const call = async (role) => {
  await db.exec('set role ' + role);
  try {
    return (
      await db.query('select public.qw_shared_levels($1,$2) as levels', [uid, JSON.stringify(syllabi)])
    ).rows[0].levels;
  } finally {
    await db.exec('reset role');
  }
};
for (const role of ['anon', 'authenticated']) await assert.rejects(call(role), /permission denied/);
const actual = () => call('service_role');
async function parity(paid = false) {
  const rows = (
    await db.query('select question_id,is_correct from attempts order by id desc limit 10000')
  ).rows;
  const catalog = (
    await db.query(
      "select set_id,question_count from paper_catalog where kind='mcq-set' and status='live'",
    )
  ).rows;
  const expected = {};
  for (const [key, syl] of Object.entries(syllabi)) {
    const b = model.computeBritish(rows, model.applyLiveCatalog(structuredClone(syl), catalog, paid));
    if (b.ages.some((a) => a.total) && b.ages.some((a) => a.answered)) expected[key] = b.levelName;
  }
  assert.deepEqual(await actual(), expected);
  return expected;
}
assert.deepEqual(await actual(), {});
await db.exec('update qw_profiles set share_levels=true');
await parity();
const stages = new Set();
for (const a of syllabi.english.ages) {
  const free =
    a.dailyTotal + a.liveSets.filter((s) => s.access === 'free').reduce((n, s) => n + s.count, 0);
  const count = Math.ceil(free * syllabi.english.coverGate);
  await db.exec(
    `insert into attempts(question_id,is_correct) select '${a.prefix}-e-'||n, n<=ceil(${count}*.6) from generate_series(1,${count}) n`,
  );
  stages.add((await parity()).english);
}
assert.deepEqual([...stages], syllabi.english.ladder);
await db.exec(`insert into attempts(question_id,is_correct) values('as-e-1',false);
insert into paper_catalog values('old-english-set-4','mcq-set','live',100),('old-english-set-5','mcq-set','draft',50),('greek-literature-set-1','mcq-set','live',100);
insert into attempts(question_id,is_correct) values ('greek-literature-set-1-e-1',true)`);
await parity();
await db.exec("insert into site_access values(now()+interval '1 day')");
assert.equal((await parity(true)).world, 'Beginner');
await db.exec("update site_access set free_trial_until=now()-interval '1 day'");
await parity();
await db.exec(`insert into passes values('${uid}',now()-interval '1 day',now()+interval '1 day')`);
await parity(true);
await db.exec(
  "insert into attempts(question_id,is_correct) select 'unrelated',false from generate_series(1,10000)",
);
assert.deepEqual(await parity(true), {});
await db.exec("insert into attempts(question_id,is_correct) values('as-e-1',true)");
await parity(true);
for (const change of ['share_levels=false', 'is_suspended=true', 'public_pen_name=null']) {
  await db.exec('update qw_profiles set ' + change);
  assert.deepEqual(await actual(), {});
  await db.exec("update qw_profiles set share_levels=true,is_suspended=false,public_pen_name='Pen'");
}
await db.exec(`insert into qw_deletion_guard values('${uid}')`);
assert.deepEqual(await actual(), {});
console.log(
  'PASS PostgreSQL and dashboard parity for 5 stages, access, repeat answers, World, 10k cap and privacy guards',
);
await db.close();
