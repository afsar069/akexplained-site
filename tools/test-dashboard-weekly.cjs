// Local PostgreSQL only. Install @electric-sql/pglite in a temporary directory and set NODE_PATH to its node_modules.
const { PGlite } = require('@electric-sql/pglite');
const { readFileSync } = require('node:fs');
const assert = require('node:assert/strict');
(async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create schema auth;
      create function auth.uid() returns int language sql as $$select current_setting('test.student')::int$$;
      create table auth.users(id int primary key, last_sign_in_at timestamptz, deleted_at timestamptz, raw_user_meta_data jsonb);
      create table public.profiles(id int primary key, display_name text, avatar_id text, photo_path text);
      create table public.attempts(id serial primary key, user_id int, question_id text, is_correct boolean, answered_at timestamptz);
      grant usage on schema auth to authenticated;
      grant select on public.attempts to authenticated;
      insert into auth.users select i, now(), null, '{}' from generate_series(1,15) i;
      update auth.users set deleted_at = now() where id=14;
      insert into public.profiles values (1, 'Student A', 'a1', 'profile.webp');
      begin;
      insert into public.attempts (user_id, question_id, is_correct, answered_at) values
       (1,'a',false,now()),(1,'a',true,now()),
       (1,'b',true,(date_trunc('day',now() at time zone 'Asia/Kolkata') - interval '6 days') at time zone 'Asia/Kolkata'),
       (1,'c',true,(date_trunc('day',now() at time zone 'Asia/Kolkata') - interval '6 days') at time zone 'Asia/Kolkata' - interval '1 second'),
       (15,'q',true,now()-interval '10 days');
      insert into public.attempts(user_id,question_id,is_correct,answered_at)
        select i,'q',true,now() from generate_series(2,14) i;
    `);
    const migration = readFileSync('supabase/migrations/20261215083651_dashboard_weekly.sql', 'utf8');
    await db.exec(migration);
    await db.exec(migration);
    const scalar = async (expression) => (await db.query('select ' + expression + ' as result')).rows[0].result;
    for (const fn of [
      'dashboard_private.weekly_leaderboard()',
      'dashboard_weekly_leaderboard()',
      'dashboard_activity_history(text)',
    ])
      assert.equal(await scalar("has_function_privilege('anon','" + fn + "','execute')"), false);
    await db.exec("set role authenticated; set test.student = '1'");
    const board = () => scalar('dashboard_weekly_leaderboard()');
    const weekly = await board();
    assert.equal(weekly.total_ranked, 13);
    assert.equal(weekly.board.length, 10);
    assert.deepEqual(weekly.board[0], {
      rank: 1,
      score: 2,
      accuracy: 100,
      is_you: true,
      name: 'Student A',
      avatar: 'a1',
      photo: 'profile.webp',
    });
    assert.equal(weekly.you.questions, 2);
    const days = await scalar("dashboard_activity_history('Asia/Kolkata')");
    assert.deepEqual(
      days.map((d) => d.n),
      [1, 1, 2],
    );
    assert.equal(
      days.reduce((n, d) => n + d.marks, 0),
      3,
    );
    await db.exec("set test.student='13'");
    assert.equal((await board()).you.rank, 13);
    await db.exec("set test.student='15'");
    assert.equal((await board()).you.eligible, false);
    await db.exec('reset role; delete from attempts');
    assert.deepEqual((await board()).board, []);
    console.log(
      'Weekly rank, IST boundary, latest answer, caller totals, top 10, inactive and empty states passed.',
    );
  } finally {
    await db.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
