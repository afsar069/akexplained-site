/* ==========================================================
   AK Explained — dashboard (v2 layout, 2026-11-06; MCQs, quiz count and top ten added 2026-11-06)
   Runs on /dashboard/, /dashboard/ages/ and /dashboard/topics/.
   Needs a logged-in user.
   ----------------------------------------------------------
   READ-ONLY. It shows only what public.attempts (and public.quiz_runs,
   the count of finished quizzes) can honestly support today: totals, a
   rank, today, the streak, the level model, progress by age and by
   topic, strengths and weak spots, the weekly accuracy trend and the
   next age to clear. It does NOT show study time, mastery decay or
   exam-readiness meters: that tracking does not exist yet. Do not
   approximate any of it here (CLAUDE.md rule 2).

   THE LAYOUT (owner's, updated 2026-11-27)
     1  Welcome header
     2  six tiles in one line  (courses, questions, marks, average, streak, progress)
        Web overview adds the activity chart and saved practice shortcuts here.
     3  Your rank  |  Today's activity            (two cards, two tiles each)
     4  Your daily streak      (two tiles + the week line)
     5  Top students
     6  English and World literature levels (five stages per journey)
     7  Progress by British age  |  Progress by topic   (five rows each, links open the full page)
     8  Your strengths  |  Areas to improve            (five rows each)
     9  Performance trend  |  Your next goal
    10  Your paths and study links

   HOW TO ADD A SECTION LATER
   Call addSection({ id, order, title, needs, col, bare, more, render }).
     id      short unique name
     order   number; sections are shown from low to high
     title   the card heading (simple English)
     needs   'attempts' = shown only when the user has answers
             ''         = always tried (it may still return '')
     col     'half' = this card shares its line with the next 'half' card
             (left out = the card takes the full width)
     bare    true = no card box and no heading, just the HTML
     more    { href, label } = a "+" button in the card corner that
             opens a page with the full list
     render  function (ctx) -> an HTML string, or '' to hide the card.
   ctx holds what was loaded once: ctx.rows (the attempts), ctx.stats
   (totals and groups worked out from them), ctx.names (topic names
   by id), ctx.exams, ctx.british (the level model), ctx.board (the
   ranking), ctx.now. A section that throws is skipped; the other
   sections still show.

   PICTURES ON THE TILES
   Every tile asks art() for its artwork. Today that returns a line
   drawing. To use a PNG instead, drop the file in /assets/dash/ and
   name it in KPI_ART below — nothing else changes.

   KNOWN v1 LIMIT (also in docs/accounts-status.md): every attempt row
   of the user is loaded into the browser (small columns, newest
   first, 1,000 per request, at most MAX_ROWS). The fix is a grouped
   view or RPC on the server; it is planned with the mastery work.
   ========================================================== */
(function () {
  'use strict';

  var PAGE = 1000;                 // rows asked for per request
  var MAX_ROWS = 10000;            // safety cap for v1 (see the limit above)
  var TOP_TOPICS = 8;              // topic rows shown before "Show all" (detail page)
  var CARD_ROWS = 5;               // rows in a summary card on the main page (owner's rule)
  var BOARD_ROWS = 10;             // students on the Top students card (owner's rule, 2026-11-06)
  var NEED_ANSWERS = 3;            // a topic needs this many answers before it is judged
  var STRONG_AT = 70;              // % correct: at or above is a strength, below needs work
  var TREND_WEEKS = 8;             // weeks on the performance chart
  var DAY = 24 * 60 * 60 * 1000;

  var KIND_LABEL = {
    area: 'Area', period: 'Period', movement: 'Movement',
    writer: 'Writer', work: 'Work', concept: 'Concept'
  };

  /* ---------- small helpers ---------- */

  function waitForAuth(cb) {
    var tries = 0;
    (function check() {
      if (window.akAuth) return cb(window.akAuth);
      if (tries++ > 150) return cb(null);
      setTimeout(check, 30);
    })();
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function fmt(n) {
    try { return Number(n).toLocaleString('en-IN'); } catch (e) { return String(n); }
  }

  function answers(n) { return fmt(n) + (n === 1 ? ' answer' : ' answers'); }

  function pct(part, whole) { return whole ? Math.round(part * 100 / whole) : 0; }

  /* ---------- loading ---------- */

  // The user's attempts, newest first, 1,000 per request, until all are
  // loaded (or MAX_ROWS). Keyset paging on id, so rows that arrive while
  // we load can never be skipped or counted twice. Own rows only: RLS
  // enforces it, and the explicit user_id filter keeps the index in use.
  function loadAttempts(client, uid) {
    var rows = [], total = null, minId = null;
    function next() {
      var q = client.from('attempts')
        .select('id, is_correct, answered_at, period_id, topic_id, question_id', total === null ? { count: 'exact' } : {})
        .eq('user_id', uid)
        .order('id', { ascending: false })
        .limit(PAGE);
      if (minId !== null) q = q.lt('id', minId);
      return q.then(function (res) {
        if (res.error) throw res.error;
        var page = res.data || [];
        if (total === null) total = (typeof res.count === 'number') ? res.count : -1;
        for (var i = 0; i < page.length; i++) rows.push(page[i]);
        if (page.length) minId = page[page.length - 1].id;
        var all = total >= 0 && rows.length >= total;
        if (!page.length || all || rows.length >= MAX_ROWS) {
          return { rows: rows, truncated: total >= 0 ? rows.length < total : rows.length >= MAX_ROWS };
        }
        return next();
      });
    }
    return next();
  }

  // Human names for the period and topic ids that appear (public table).
  function loadTopicNames(client, idMap) {
    var out = {}, list = Object.keys(idMap), chunks = [];
    for (var i = 0; i < list.length; i += 80) chunks.push(list.slice(i, i + 80));
    return Promise.all(chunks.map(function (c) {
      return client.from('topics').select('id, name, kind').in('id', c).then(function (res) {
        if (res.error) throw res.error;
        (res.data || []).forEach(function (t) { out[t.id] = t; });
      });
    })).then(function () { return out; });
  }

  // The exams the user picked, by name (same query as /account/).
  function loadExams(client, uid) {
    return client.from('user_exams')
      .select('exam_id, is_primary, exams ( name )')
      .eq('user_id', uid)
      .then(function (res) {
        if (res.error) throw res.error;
        var rows = (res.data || []).slice();
        rows.sort(function (a, b) { return (b.is_primary ? 1 : 0) - (a.is_primary ? 1 : 0); });
        var out = [];
        rows.forEach(function (r) {
          var name = r.exams && r.exams.name;
          if (name) out.push({ id: r.exam_id, name: name, primary: !!r.is_primary });   // no name: skip, never show an id
        });
        return out;
      });
  }

  // The ranking: top students and where the caller stands. All-time RPC (public.leaderboard,
  // SECURITY DEFINER — the weekly function follows the same restricted response shape). null if it is not available
  // (migration not run, or the call failed). The web dashboard can still show the other period.
  function loadBoard(client, weekly) {
    return client.rpc(weekly ? 'dashboard_weekly_leaderboard' : 'leaderboard').then(function (res) {
      if (res && !res.error && res.data) return res.data;
      return null;
    }, function () { return null; });
  }

  // How many quizzes the person has finished (public.quiz_runs, own rows by RLS).
  // null when the table is not there yet or the call fails: the first tile then keeps
  // saying "Questions answered", which is always true.
  function loadRuns(client, uid) {
    return client.from('quiz_runs').select('id', { count: 'exact', head: true }).eq('user_id', uid)
      .then(function (res) { return (!res.error && typeof res.count === 'number') ? res.count : null; },
            function () { return null; });
  }

  // A journey's syllabus (per-age question counts + id prefixes), generated at
  // build time. null if it cannot be fetched — then that level card shows a
  // "could not load" line instead of a wrong number.
  // 'british' = the 20 ages; 'world' = the 14 World Literature regions
  // (owner, 2026-12-04). Each journey has its own file and its own ladder.
  function loadSyllabus(journey) {
    try {
      return fetch('/assets/syllabus-' + (journey || 'british') + '.json', { cache: 'no-cache' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    } catch (e) { return Promise.resolve(null); }
  }

  /* The login MCQ sets that are LIVE right now (public.paper_catalog; RLS gives a guest or a
     student only live rows, and we ask for them anyway so an admin sees what a student sees).
     Returns null when it cannot be read — then the pool stays exactly as the build made it. */
  function loadMcqCatalog(client) {
    try {
      return client.from('paper_catalog').select('set_id, question_count')
        .eq('kind', 'mcq-set').eq('status', 'live')
        .then(function (res) { return (res.error || !Array.isArray(res.data)) ? null : res.data; },
              function () { return null; });
    } catch (e) { return Promise.resolve(null); }
  }

  /* Can this student open the paid tests right now? (owner, 2026-11-19: "free student ke wohi question
     gine jaayenge jo wo open kar sakta hai".) Yes for an admin (RLS lets them read every paper) and for
     someone with a running pass. true / false, or null when it cannot be read — then nothing is held back. */
  /* The global free-trial switch (owner, 2026-11-29): while site_access.free_trial_until is in the
     future, every logged-in student can open every paid test, so every paid set counts in the pool —
     as if they held a pass. A failed read returns false and leaves normal pass logic to decide. */
  function trialOn(client) {
    try {
      return client.from('site_access').select('free_trial_until').limit(1).maybeSingle()
        .then(function (r) {
          if (!r || r.error || !r.data || !r.data.free_trial_until) return false;
          return stamp(r.data.free_trial_until) > Date.now();
        }, function () { return false; });
    } catch (e) { return Promise.resolve(false); }
  }

  function loadPaidAccess(client) {
    try {
      return client.from('paper_admins').select('user_id').maybeSingle().then(function (a) {
        if (a && a.error) return null;
        if (a && a.data) return true;
        return trialOn(client).then(function (t) {
          if (t === true) return true;                 // global free trial for everyone
          return client.from('passes').select('starts_at, ends_at').gt('ends_at', new Date().toISOString()).limit(20)
            .then(function (res) {
              if (res.error || !Array.isArray(res.data)) return null;
              var now = Date.now();
              return res.data.some(function (p) { return stamp(p.starts_at) <= now && stamp(p.ends_at) > now; });
            });
        });
      }).then(function (v) { return v; }, function () { return null; });
    } catch (e) { return Promise.resolve(null); }
  }

  /* Self-serve publish (rule 17) means a login set can go live, or be hidden again, without a new
     build — so the age pool in the syllabus file can be out of date the moment it is written.
     Here the MCQ part of each age's pool is added up again against the live catalog:
       - a free set is a file on the site and always counts;
       - a login set the build counted counts only while it is live;
       - a login set the build did not know about (published into a Coming-soon slot) is added.
     A paid set (every set that is not a free file) counts only for a student who can open it now
     (`paidOpen`: an admin, or a running pass). Without that, such sets are left out of the pool, and
     computeBritish leaves their answers out too (`paidLocked`, `freeSetIds`), so coverage stays true.
     The Daily questions are files and never change here. With no catalog, nothing is touched. */
  function applyLiveCatalog(syl, rows, paidOpen) {
    if (!syl || !syl.ages || !rows) return syl;
    var locked = (paidOpen === false), sawSets = false, freeIds = {};
    var live = {};
    rows.forEach(function (r) {
      if (r && r.set_id) live[String(r.set_id)] = (parseInt(r.question_count, 10) > 0) ? parseInt(r.question_count, 10) : 0;
    });
    syl.ages.forEach(function (a) {
      if (!a.liveSets) return;                      // an older syllabus file: leave it alone
      sawSets = true;
      var counted = {}, total = 0;
      a.liveSets.forEach(function (set) {
        counted[set.id] = 1;
        if (set.access === 'login') { if (!locked && live[set.id] != null) total += live[set.id]; }
        else { total += (set.count | 0); freeIds[set.id] = 1; }
      });
      Object.keys(live).forEach(function (id) {
        if (counted[id]) return;
        var m = /^(.+)-set-\d+$/.exec(id);
        if (m && m[1] === a.mcqSlug && !locked) total += live[id];
      });
      a.mcqTotal = total;
      a.total = (a.dailyTotal != null ? a.dailyTotal : 0) + total;
    });
    syl.paidLocked = locked && sawSets;
    syl.freeSetIds = freeIds;
    return syl;
  }

  // The person's display name, chosen avatar and uploaded photo (own row only, by RLS).
  function loadProfile(client, uid) {
    return client.from('profiles').select('display_name, avatar_id, photo_path').eq('id', uid).maybeSingle()
      .then(function (res) {
        var d = res.data || {};
        return { name: d.display_name || '', avatar: d.avatar_id || '', photo: d.photo_path || '' };
      })
      .catch(function () { return { name: '', avatar: '', photo: '' }; });
  }

  // The picture to show: uploaded photo first, else the chosen avatar, else the cap.
  function picUrl(photo, avatar) {
    return (window.akAuth && window.akAuth.pictureUrl) ? window.akAuth.pictureUrl(photo, avatar) : avaUrl(avatar);
  }
  function avaUrl(avatar) {
    return (window.akAuth && window.akAuth.avatarUrl) ? window.akAuth.avatarUrl(avatar) : '/assets/avatars/default.svg';
  }

  /* ---------- working the numbers out ---------- */

  // Timestamps from the server carry microseconds; trim them so every
  // browser parses the value.
  function stamp(v) { return Date.parse(String(v).replace(/(\.\d{3})\d+/, '$1')); }

  // Everything below is worked out from the one set of rows, so all the
  // numbers on the page always agree with each other.
  function computeStats(rows, now) {
    var startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();   // visitor's calendar day
    var w1Start = now.getTime() - 7 * DAY;                                                   // rolling 7 days
    var w2Start = now.getTime() - 14 * DAY;                                                  // the 7 days before that
    var s = { total: rows.length, correct: 0, today: 0, todayCorrect: 0,
      w1: { n: 0, ok: 0 }, w2: { n: 0, ok: 0 },
      periods: {}, topics: {}, days: {}, unique: 0, marks: 0 };
    var qseen = {};
    function bump(map, key, ok) {
      var m = map[key] || (map[key] = { n: 0, ok: 0 });
      m.n++; if (ok) m.ok++;
    }
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], ok = r.is_correct === true;
      if (ok) s.correct++;
      var t = stamp(r.answered_at);
      if (t >= startToday) { s.today++; if (ok) s.todayCorrect++; }
      if (t >= w1Start) { s.w1.n++; if (ok) s.w1.ok++; }
      else if (t >= w2Start) { s.w2.n++; if (ok) s.w2.ok++; }
      if (!isNaN(t)) { var d = new Date(t); s.days[dayKey(d)] = true; }   // active-day set (visitor's local day)
      // Certified answers take precedence. For legacy-only rows the first time a
      // question_id is seen is its LATEST answer. One mark for each distinct
      // question whose latest answer is correct — every source counts (Daily,
      // British/American/Indian MCQ, PYQ, mock tests), and a question answered
      // right then wrong later earns no mark. Repeat-proof, like the level model.
      if (!(r.priority > 1) && r.question_id && !qseen[r.question_id]) { qseen[r.question_id] = 1; s.unique++; if (ok) s.marks++; }
      bump(s.periods, r.period_id || '', ok);
      bump(s.topics, r.topic_id || '', ok);
    }
    return s;
  }

  // One key per calendar day, in the visitor's own time zone.
  function dayKey(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

  // The daily streak worked out from the active-day set.
  //  run      = days in a row ending today (or, if nothing today, ending yesterday)
  //  weekDone = how many days this week (Mon–Sun) had at least one answer
  //  week     = seven flags, Monday first: { active, future, today }
  //             a past day that is not active is a missed day (shown in red)
  function computeStreak(days, now) {
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var probe = new Date(today);
    if (!days[dayKey(probe)]) probe.setDate(probe.getDate() - 1);   // today still open: count the run up to yesterday
    var run = 0;
    while (days[dayKey(probe)]) { run++; probe.setDate(probe.getDate() - 1); }

    var mondayOffset = (today.getDay() + 6) % 7;                    // 0 = Mon … 6 = Sun
    var weekStart = new Date(today); weekStart.setDate(today.getDate() - mondayOffset);
    var week = [], weekDone = 0;
    for (var i = 0; i < 7; i++) {
      var dd = new Date(weekStart); dd.setDate(weekStart.getDate() + i);
      var active = !!days[dayKey(dd)];
      if (active) weekDone++;
      week.push({ active: active, future: dd > today, today: dd.getTime() === today.getTime() });
    }
    return { run: run, weekDone: weekDone, week: week };
  }

  /* ---------------------------------------------------------
     Your level in English literature  (owner's model, 2026-11-04)

     British literature = the 20 ages, each worth an equal 5% (20 x 5 = 100%).
     An age is CLEARED when the learner has covered at least `coverGate` of its
     questions AND answered at least `accGate` of those right (each question once,
     by its latest answer — repeat-proof, same rule as the leaderboard). Five
     stages, Beginner -> Master, one per 20% band (4 cleared ages each).

     "Its questions" = the age's Daily questions + the questions of its live MCQ
     sets (owner, 2026-11-06: MCQ answers count too). The pool sizes and the id
     rules come from assets/syllabus-british.json, generated at build time
     (tools/build-syllabus.js). Reading is not used (no data yet).
     Only British literature is measured for now; the other journeys are empty
     until their syllabus and questions exist.
     --------------------------------------------------------- */

  // Which age does a question id belong to? Daily ids look like "as-e-01" (prefix
  // per age); MCQ ids look like "old-english-set-1-e-01" (the MCQ age slug first).
  // Anything else (for example the Literature banks, "asl-e-01") belongs to no
  // age yet and is not counted here.
  function ageOfQuestion(qid, B) {
    var m = /^([a-z]+)-[eh]-\d+$/.exec(String(qid || ''));
    if (m) return { age: B.byDaily[m[1]] || null, mcq: false };
    m = /^(.+)-set-\d+-[emh]-\d+$/.exec(String(qid || ''));   // e / m / h: a hard level exists (Old English Set 6)
    if (m) return { age: B.byMcq[m[1]] || null, mcq: true };
    return { age: null, mcq: false };
  }

  // Work out, per age, what the learner has covered and how much is right.
  // rows are newest-first, so the FIRST time a question id is seen is its latest answer.
  function computeBritish(rows, syl) {
    if (!syl || !syl.ages) return null;
    var byDaily = {}, byMcq = {}, ages = syl.ages.map(function (a) {
      var o = { slug: a.slug, name: a.name, prefix: a.prefix, total: a.total,
        dailyTotal: a.dailyTotal != null ? a.dailyTotal : a.total, mcqTotal: a.mcqTotal || 0,
        answered: 0, correct: 0, dAnswered: 0, mAnswered: 0 };
      // A World Literature region has no Daily bank, so it has no prefix and no Daily key
      // (owner, 2026-12-04). Its pool is only its live MCQ sets.
      if (a.prefix) byDaily[a.prefix] = o;
      if (a.mcqSlug) byMcq[a.mcqSlug] = o;
      return o;
    });
    var B0 = { byDaily: byDaily, byMcq: byMcq };
    var seen = {};
    for (var i = 0; i < rows.length; i++) {
      var qid = rows[i].question_id;
      if (!qid || seen[qid] || rows[i].priority > 1) continue;
      if (syl.paidLocked) {                // a paid set this student cannot open is left out, as in the pool
        var ps = /^(.+-set-\d+)-[emh]-\d+$/.exec(String(qid));
        if (ps && !syl.freeSetIds[ps[1]]) continue;
      }
      var hit = ageOfQuestion(qid, B0);
      if (!hit.age) continue;             // not a question of any British age
      seen[qid] = 1;
      hit.age.answered++;
      if (hit.mcq) hit.age.mAnswered++; else hit.age.dAnswered++;
      if (rows[i].is_correct === true) hit.age.correct++;
    }
    var cover = syl.coverGate || 0.6, accG = syl.accGate || 0.6, clearedN = 0;
    ages.forEach(function (a) {
      a.coverage = a.total ? Math.min(1, a.answered / a.total) : 0;
      a.acc = a.answered ? a.correct / a.answered : 0;
      a.cleared = a.coverage >= cover && a.acc >= accG;
      if (a.cleared) clearedN++;
      // What is still needed to clear this age.
      if (a.cleared) a.hint = '';
      else if (a.coverage < cover) a.hint = 'Answer ' + Math.max(1, Math.ceil(cover * a.total) - a.answered) + ' more';
      else a.hint = Math.max(1, Math.ceil(accG * a.answered) - a.correct) + ' more right to clear';
    });
    var unit = 100 / ages.length;                       // 5% per age
    var pctClear = Math.round(clearedN * unit);
    var perBand = ages.length / syl.ladder.length;      // 20 ages / 5 stages = 4 ages per stage
    var levelIdx = Math.min(syl.ladder.length - 1, Math.floor(clearedN / perBand));
    return {
      ages: ages, cleared: clearedN, total: ages.length, pct: pctClear,
      levelIdx: levelIdx, levelName: syl.ladder[levelIdx], ladder: syl.ladder,
      perBand: perBand, coverGate: cover, accGate: accG, byDaily: byDaily, byMcq: byMcq
    };
  }

  // The age the learner is working on now: the one their newest answer
  // (Daily or MCQ) belongs to. '' when no answer belongs to a British age.
  function currentAge(rows, B) {
    if (!B) return '';
    for (var i = 0; i < rows.length; i++) {               // rows are newest first
      var hit = ageOfQuestion(rows[i].question_id, B);
      if (hit.age) return hit.age.slug;
    }
    return '';
  }

  // Weekly buckets (Monday to Sunday) for the performance chart.
  function weeklyTrend(rows, now, weeks) {
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var mon = new Date(today); mon.setDate(today.getDate() - ((today.getDay() + 6) % 7));
    var out = [];
    for (var i = weeks - 1; i >= 0; i--) {
      var st = new Date(mon); st.setDate(mon.getDate() - i * 7);
      var en = new Date(st); en.setDate(st.getDate() + 7);
      out.push({ start: st, from: st.getTime(), to: en.getTime(), n: 0, ok: 0 });
    }
    for (var r = 0; r < rows.length; r++) {
      var t = stamp(rows[r].answered_at);
      if (isNaN(t) || t < out[0].from) continue;
      for (var b = out.length - 1; b >= 0; b--) {
        if (t >= out[b].from && t < out[b].to) {
          out[b].n++; if (rows[r].is_correct === true) out[b].ok++;
          break;
        }
      }
    }
    return out;
  }

  /* ---------- pieces of markup ---------- */

  var sections = [];
  function addSection(def) { sections.push(def); }

  // One line-art icon for a tile.
  function icon(path) {
    return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" ' +
      'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  }

  var IC_LIST = '<path d="M4 6h16M4 12h16M4 18h10"/>';
  var IC_CHECK = '<circle cx="12" cy="12" r="9"/><path d="m8.4 12.2 2.4 2.4 4.8-5.2"/>';
  var IC_TARGET = '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.4"/>';
  var IC_CAL = '<rect x="4" y="5" width="16" height="16" rx="2.5"/><path d="M8 3v4M16 3v4M4 10h16"/>';
  var IC_CALOK = IC_CAL + '<path d="m9.2 15 1.7 1.7 3.9-3.9"/>';
  var IC_TROPHY = '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0Z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>';
  var IC_FLAME = '<path d="M12 3c1 3-1.5 4.5-1.5 7A3.5 3.5 0 0 0 14 13c0-1 .6-1.8.6-1.8.8 1 1.4 2.3 1.4 3.8a4 4 0 1 1-8 0c0-3.2 3-4.5 4-12Z"/>';
  var IC_BOOKS = '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H10v16H5.5A1.5 1.5 0 0 1 4 18.5Z"/><path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14Z"/><path d="M10 9h4M10 14h4"/>';
  var IC_CHART = '<path d="M4 19V5M4 19h16"/><path d="m7.5 15 3.5-4 3 2.5L19 8"/>';
  var IC_UP = '<path d="M4 17 10 11l3.5 3L20 7"/><path d="M15 7h5v5"/>';

  /* PICTURES
     Each tile and card asks art() for its artwork and gets a line drawing.
     When a PNG is ready, put it in /assets/dash/ and name it here, for
     example: courses: 'courses.png'. Nothing else needs to change. Keep the
     pictures square and small (about 96x96), with a see-through background. */
  var overview = !document.documentElement.classList.contains('ak-android') && window.akDashboardOverview;
  var ART_DIR = '/assets/dash/';
  var KPI_ART = {
    courses: '', questions: '', correct: '', average: '', streak: '', progress: '',
    rank: '', rankacc: '', today: '', todayok: '', week: '', trend: '', goal: ''
  };

  if (overview) Object.assign(KPI_ART, {
    courses: 'courses.webp', questions: 'questions.webp', correct: 'marks.webp',
    average: 'average.webp', streak: 'streak.webp', progress: 'progress.webp'
  });

  function art(key, fallback) {
    var file = KPI_ART[key];
    if (!file) return fallback;
    return '<img src="' + esc(ART_DIR + file) + '" alt="" width="44" height="44" loading="lazy">';
  }

  // A tile: artwork, the number, its label and a small note.
  function kpi(tone, ic, value, label, sub) {
    return '<div class="dashkpi ' + tone + '">' +
      '<span class="dashkpi-ic">' + ic + '</span>' +
      '<span class="dashkpi-body">' +
        '<b class="dashkpi-num">' + value + '</b>' +
        '<span class="dashkpi-lbl">' + esc(label) + '</span>' +
        (sub ? '<em class="dashkpi-sub">' + esc(sub) + '</em>' : '') +
      '</span>' +
    '</div>';
  }

  function ordinal(n) {
    var tens = n % 100;
    if (tens >= 11 && tens <= 13) return n + 'th';
    return n + ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
  }

  // One row: name, count and accuracy, and a thin bar for the accuracy.
  function groupRow(name, kind, g, extraClass, hidden, hint) {
    var p = pct(g.ok, g.n);
    return '<li class="dashrow' + (extraClass ? ' ' + extraClass : '') + '"' + (hidden ? ' hidden' : '') + '>' +
      '<div class="dashrow-top"><span class="dashname">' + esc(name) +
      (kind ? '<span class="dashkind">' + esc(kind) + '</span>' : '') + '</span>' +
      '<span class="dashmeta">' + answers(g.n) + ' &middot; ' + p + '% correct</span></div>' +
      '<div class="dashbar" aria-hidden="true"><span style="width:' + p + '%"></span></div>' +
      (hint ? '<p class="dashrow-hint">' + esc(hint) + '</p>' : '') + '</li>';
  }

  // Groups sorted by number of answers (most first), then by name.
  function sortedGroups(map, nameOf) {
    var out = Object.keys(map).map(function (k) { return { key: k, g: map[k], name: nameOf(k) }; });
    out.sort(function (a, b) { return (b.g.n - a.g.n) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0); });
    return out;
  }

  function periodName(ctx, key) {
    if (!key) return 'Not sorted into a period';
    return (ctx.names[key] && ctx.names[key].name) || 'Other period';   // never show the raw id
  }
  function topicName(ctx, key) {
    if (!key) return 'Not sorted into a topic';
    return (ctx.names[key] && ctx.names[key].name) || 'Other topic';
  }

  var NAMES_FAILED = '<p class="small">We could not load the period and topic names. Please refresh the page to try again.</p>';

  function stars(n) {
    var out = '';
    for (var i = 1; i <= 5; i++) {
      out += '<svg class="dashstar' + (i <= n ? ' on' : '') + '" viewBox="0 0 24 24" width="13" height="13" ' +
        'fill="currentColor" aria-hidden="true"><path d="m12 2.6 2.9 6.2 6.6.8-4.9 4.6 1.3 6.7L12 17.6 ' +
        '6.1 20.9l1.3-6.7L2.5 9.6l6.6-.8Z"/></svg>';
    }
    return '<span class="dashstars">' + out + '</span>';
  }

  // One age row for a summary card: how much of the age is answered, with the
  // 60% gate marked, plus how well it has been answered.
  function ageRow(a, B, isCurrent) {
    var cov = Math.round(a.coverage * 100), accPc = Math.round(a.acc * 100);
    return '<li class="dashrow dashrow-age' + (a.cleared ? ' is-cleared' : '') + '">' +
      '<div class="dashrow-top"><span class="dashname">' + esc(a.name) +
        (isCurrent ? '<span class="dashkind is-now">Now</span>' : '') +
        (a.cleared ? '<span class="dashkind is-ok">Cleared</span>' : '') + '</span>' +
      '<span class="dashmeta">' + cov + '% answered' + (a.answered ? ' &middot; ' + accPc + '% correct' : '') +
      '</span></div>' +
      '<div class="dashbar" aria-hidden="true"><span class="' + (a.cleared ? 'ok' : '') +
        '" style="width:' + cov + '%"></span>' +
        '<i class="dashbar-gate" style="left:' + Math.round(B.coverGate * 100) + '%"></i></div></li>';
  }

  // The five ages for the summary card: the age being worked on now first,
  // then the ages that are furthest along (owner's order).
  function cardAges(ctx) {
    var B = ctx.british;
    if (!B) return [];
    var head = null;
    if (ctx.currentAge) {
      B.ages.forEach(function (a) { if (a.slug === ctx.currentAge) head = a; });
    }
    var rest = B.ages.filter(function (a) { return a !== head; });
    rest.sort(function (a, b) { return (b.coverage - a.coverage) || (b.acc - a.acc); });
    return (head ? [head].concat(rest) : rest).slice(0, CARD_ROWS);
  }

  // Topic rows worth showing on the main page: the most specific tags only
  // (writer, work, movement, concept), never a whole period and never the
  // "not sorted" group, so these cards do not just repeat the ages beside them.
  function specificTopics(ctx) {
    var rows = sortedGroups(ctx.stats.topics, function (k) { return topicName(ctx, k); });
    return rows.filter(function (r) {
      return r.key && ctx.names[r.key] && ctx.names[r.key].kind !== 'period';
    });
  }

  // Specific topics measured enough to judge (at least NEED_ANSWERS answers),
  // split by accuracy. Strongest first; weakest first, and on a tie the one with
  // more answers (more evidence) first.
  function measuredTopics(ctx) {
    var measured = specificTopics(ctx).filter(function (r) { return r.g.n >= NEED_ANSWERS; });
    return {
      measured: measured.length,
      strong: measured.filter(function (r) { return pct(r.g.ok, r.g.n) >= STRONG_AT; })
        .sort(function (a, b) { return (pct(b.g.ok, b.g.n) - pct(a.g.ok, a.g.n)) || (b.g.n - a.g.n); }),
      weak: measured.filter(function (r) { return pct(r.g.ok, r.g.n) < STRONG_AT; })
        .sort(function (a, b) { return (pct(a.g.ok, a.g.n) - pct(b.g.ok, b.g.n)) || (b.g.n - a.g.n); })
    };
  }

  // How many more right answers would lift a weak topic to 70%: the smallest k with
  // (ok + k) / (n + k) >= 0.70, worked out in whole numbers. Plain arithmetic on the
  // person's own counts, nothing guessed.
  function rightToReach(g) {
    return Math.max(1, Math.ceil((7 * g.n - 10 * g.ok) / 3));
  }

  function topicRowOf(ctx, r, withHint) {
    var t = ctx.names[r.key];
    var hint = '';
    if (withHint) {
      var k = rightToReach(r.g);
      hint = k + ' more right ' + (k === 1 ? 'answer' : 'answers') + ' would bring this to ' + STRONG_AT + '%.';
    }
    return groupRow(r.name, t ? (KIND_LABEL[t.kind] || '') : '', r.g, '', false, hint);
  }

  var TOPIC_RULE = 'Only topics with at least ' + NEED_ANSWERS + ' answers are judged. ' +
    'A whole period is not listed here; see the ages for that.';
  var NOT_MEASURED_YET = '<p class="small">A topic is judged once you have given at least ' + NEED_ANSWERS +
    ' answers in it. Keep taking quizzes and your topics will show here.</p>';

  /* ---------- the sections, in the owner's order ---------- */

  // Row 2 — six tiles in one line.
  addSection({
    id: 'kpis', order: 10, title: '', needs: 'attempts', bare: true,
    render: function (ctx) {
      var s = ctx.stats, B = ctx.british;
      var main = (ctx.exams || []).filter(function (e) { return e.primary; })[0];

      // Average score, with the real change from last week when both weeks
      // have enough answers to compare (never a made-up trend).
      var acc = pct(s.correct, s.total), accSub = 'Correct out of all answers';
      if (s.w1.n >= 5 && s.w2.n >= 5) {
        var d = pct(s.w1.ok, s.w1.n) - pct(s.w2.ok, s.w2.n);
        accSub = d > 0 ? 'Up ' + d + ' points on last week'
          : d < 0 ? 'Down ' + (-d) + ' points on last week'
          : 'Same as last week';
      }
      var k = computeStreak(s.days, ctx.now);

      // "Quizzes taken" is a real count of finished quizzes (public.quiz_runs). Until the
      // first finished quiz is on record (or if the count cannot be read) the tile keeps
      // saying "Questions answered", which is always true.
      var quizTile = (typeof ctx.runs === 'number' && ctx.runs > 0)
        ? kpi('is-ink', art('questions', icon(IC_LIST)), fmt(ctx.runs), 'Quizzes taken',
            fmt(s.total) + (s.total === 1 ? ' question answered' : ' questions answered'))
        : kpi('is-ink', art('questions', icon(IC_LIST)), fmt(s.total), 'Questions answered', 'Including repeats');

      return '<div class="dashkpis dashkpis-6">' +
        kpi('is-ink', art('courses', icon(IC_BOOKS)), fmt((ctx.exams || []).length), 'Enrolled courses',
          main ? 'Main: ' + main.name : 'Pick a path on My Account') +
        quizTile +
        kpi('is-ok', art('correct', icon(IC_CHECK)), fmt(s.marks), 'Marks', overview ? 'Out of ' + fmt(s.unique) + (s.unique === 1 ? ' question' : ' questions') : 'One mark for each question you got right') +
        kpi('is-gold', art('average', icon(IC_TARGET)), acc + '%', 'Average score', accSub) +
        kpi('is-gold', art('streak', icon(IC_FLAME)), fmt(k.run), 'Day streak',
          k.run ? 'Days in a row' : 'Answer one question today') +
        kpi('is-ok', art('progress', icon(IC_UP)), (B ? B.pct + '%' : '—'), 'Overall progress',
          B ? B.cleared + ' of ' + B.total + ' ages cleared' : 'We could not load the syllabus') +
        '</div>' +
        (ctx.truncated ? '<p class="small dashnote">' + (ctx.history ? 'Topic, level and weekly score details use your latest ' : 'These figures use your latest ') + fmt(MAX_ROWS) + ' answers.</p>' : '');
    }
  });

  addSection({
    id: 'activity', order: 15, title: '', needs: 'attempts', bare: true,
    render: function () { return overview ? overview.activity() : ''; }
  });

  // Row 3, left — your rank on the all-ages ranking (leaderboard RPC).
  addSection({
    id: 'rank', order: 20, title: 'Your rank', needs: 'attempts', col: 'half',
    render: function (ctx) {
      if (ctx.periodRanks) return overview.ranks(ctx, {ordinal: ordinal, fmt: fmt});
      var b = ctx.board;
      if (!b || !b.you) return '';            // RPC not available: hide quietly
      var you = b.you, min = (b.min_questions != null ? b.min_questions : 1);
      if (you.eligible && you.rank) {
        return '<div class="dashkpis dashkpis-2">' +
          kpi('is-gold', art('rank', icon(IC_TROPHY)), ordinal(you.rank), 'Your rank',
            'of ' + fmt(b.total_ranked || you.rank) + ' ranked students') +
          (you.score != null
            ? kpi('is-ok', art('rankacc', icon(IC_TARGET)), fmt(you.score), 'Your marks',
                (you.accuracy != null ? you.accuracy + '% correct, ' : '') + 'each question once')
            // The database function has not been updated yet (no points sent): keep the accuracy tile.
            : kpi('is-ok', art('rankacc', icon(IC_TARGET)), (you.accuracy != null ? you.accuracy + '%' : '—'),
                'Your rank accuracy', 'Each question counted once')) +
          '</div>';
      }
      var needed = you.needed || Math.max(0, min - (you.questions || 0));
      return '<div class="dashkpis dashkpis-2">' +
        kpi('is-ink', art('rank', icon(IC_TROPHY)), fmt(needed),
          needed === 1 ? 'More question to get a rank' : 'More questions to get a rank',
          min <= 1 ? 'Answer one question to join the ranking'
            : 'Answer ' + fmt(min) + ' different questions to join the ranking') +
        kpi('is-ok', art('rankacc', icon(IC_LIST)), fmt(you.questions || 0), 'Different questions so far',
          'Each question counted once') +
        '</div>';
    }
  });

  // Row 3, right — what has been done since midnight (visitor's day).
  addSection({
    id: 'today', order: 21, title: "Today's activity", needs: 'attempts', col: 'half',
    render: function (ctx) {
      var s = ctx.stats;
      return '<div class="dashkpis dashkpis-2">' +
        kpi('is-ink', art('today', icon(IC_CAL)), fmt(s.today), 'Questions attempted today', 'Since midnight, your time') +
        kpi('is-ok', art('todayok', icon(IC_CALOK)), fmt(s.todayCorrect), 'Correct answers today',
          s.today ? 'Out of ' + answers(s.today) + ' today' : 'No answers yet today') +
        '</div>';
    }
  });

  // Row 4 — the daily streak: two tiles, then the week line.
  addSection({
    id: 'streak', order: 30, title: 'Your daily streak', needs: 'attempts',
    render: function (ctx) {
      var k = computeStreak(ctx.stats.days, ctx.now);
      if (overview) return overview.streak(k, fmt);
      var names = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
      var full = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
      var grid = '<div class="dashweek">' +
        k.week.map(function (d, i) {
          var cls = d.active ? 'is-on' : d.future ? 'is-future' : d.today ? 'is-today' : 'is-missed';
          var what = d.active ? 'answered' : d.future ? 'still to come' : d.today ? 'nothing yet today' : 'missed';
          return '<span class="' + cls + '"><b aria-hidden="true">' + names[i] + '</b>' +
            '<i class="sr-only">' + full[i] + ': ' + what + '</i></span>';
        }).join('') + '</div>' +
        '<p class="small dashnote">Green is a day you answered. Red is a day you missed. ' +
        'The days still to come are plain.</p>';
      return '<div class="dashstreak">' +
        '<div class="dashkpis dashkpis-2">' +
          kpi('is-gold', art('streak', icon(IC_FLAME)), fmt(k.run) + (k.run === 1 ? ' day' : ' days'), 'In a row',
            k.run ? 'Keep it going today' : 'Answer one question to start a streak') +
          kpi('is-ink', art('week', icon(IC_CAL)), fmt(k.weekDone) + ' / 7', 'Days this week', 'Monday to Sunday') +
        '</div>' + grid +
      '</div>';
    }
  });

  /* One level card, used by both journeys (owner, 2026-12-04: "dashboard level me bhi World
     Literature add kar do"). `words` carries only the nouns, so the British card reads exactly
     as it always did and the World card says "region" / "regions" and "World literature". */
  function levelCard(ctx, B, syl, words) {
    var unit = (words && words.unit) || 'age';
    var units = (words && words.units) || 'ages';
    var covered = (words && words.covered) || 'British literature covered';
    var cleared = (words && words.cleared) || 'Ages cleared';
    {
      var at = B.levelIdx, next = B.ladder[at + 1];
      var toNext = (at + 1) * B.perBand;                 // ages cleared needed for the next stage
      var left = Math.max(0, Math.ceil(toNext - B.cleared));
      var remaining = B.total - B.cleared;
      var need = next
        ? 'Clear ' + left + ' more ' + (left === 1 ? unit : units) + ' to reach ' + next
        : remaining > 0 ? remaining + ' more ' + (remaining === 1 ? unit : units) + ' to clear.'
        : 'You have mastered every ' + unit + '.';

      // Overall bar with the four stage boundaries at 20/40/60/80.
      var marks = [20, 40, 60, 80].map(function (m) {
        return '<span class="dashbarmark" style="left:' + m + '%"></span>';
      }).join('');

      return '<div class="dashlevel">' +
        '<div class="dashlevel-now">' +
          '<span class="dashlevel-badge" data-stage="' + at + '">' + stars(at + 1) + '<b>' + esc(B.levelName) + '</b></span>' +
          '<span class="dashlevel-next">' + esc(need) + '</span>' +
        '</div>' +
        '<div class="dashkpis dashkpis-2">' +
          kpi('is-gold', art('progress', icon(IC_TARGET)), B.pct + '%', covered,
            B.cleared + ' of ' + B.total + ' ' + units + ' cleared') +
          kpi('is-ink', art('questions', icon(IC_LIST)), B.cleared + ' / ' + B.total, cleared,
            'Each ' + unit + ' is 60% answered at 60% correct') +
        '</div>' +
        '<div class="dashbigbar" aria-hidden="true"><span style="width:' + B.pct + '%"></span>' + marks + '</div>' +
        '<p class="small dashnote">' +
          ((words && words.note) || 'Daily quiz answers and MCQ answers both count. Each question is counted once, by your latest answer.') +
          (syl && syl.paidLocked
            ? ' Tests that need the <a href="/pass/">All Access pass</a> are counted once you have a pass.' : '') +
          '</p>' +
        '<ol class="dashladder">' +
          B.ladder.map(function (L, i) {
            return '<li class="' + (i === at ? 'is-now' : i < at ? 'is-done' : '') + '" data-stage="' + i + '"' +
              (i === at ? ' aria-current="step"' : '') + '>' +
              '<i></i><b>' + esc(L) + '</b>' + stars(i + 1) + '</li>';
          }).join('') +
        '</ol>' +
      '</div>';
    }
  }

  // Row 5 — your level in English literature (five stages).
  addSection({
    id: 'level', order: 40, title: 'Your level in English literature', needs: 'attempts',
    render: function (ctx) {
      if (!ctx.british) {
        return '<p class="small">We could not load the syllabus for your level. Please refresh the page to try again.</p>';
      }
      return levelCard(ctx, ctx.british, ctx.syllabus, null);
    }
  });

  /* Row 5b — your level in world literature (owner, 2026-12-04). The same model and the same two
     gates, over the 14 regions of /world-literature/ instead of the 20 British ages; a region's pool
     is its live MCQ sets (there are no Daily world banks).

     It shows ONLY once the pool is real. With no World set live every region's total is 0, so a card
     here would measure nothing and say "answer 1 more" where there is nothing to answer — so the
     section renders '' and addSection drops it. Because the pool is re-added from the LIVE catalog
     (rule 17), the card appears the moment the owner marks the first World set Live, with no rebuild. */
  addSection({
    id: 'level-world', order: 41, title: 'Your level in world literature', needs: 'attempts',
    render: function (ctx) {
      var W = ctx.world, syl = ctx.syllabusWorld;
      if (!W || !syl || !syl.ages) return '';
      var pool = syl.ages.reduce(function (n, a) { return n + (a.total | 0); }, 0);
      if (!pool) return '';                            // nothing is open yet: say nothing
      return levelCard(ctx, W, syl, {
        unit: syl.unit || 'region', units: syl.unitPlural || 'regions',
        covered: 'World literature covered', cleared: 'Regions cleared',
        note: 'MCQ answers from the World Literature sets count. Each question is counted once, by your latest answer.'
      });
    }
  });

  // Row 6, left — five ages: the one in hand, then the furthest along.
  addSection({
    id: 'ages', order: 50, title: 'Your progress by British ages', needs: 'attempts', col: 'half',
    more: { href: '/dashboard/ages/', label: 'See all 20 ages' },
    render: function (ctx) {
      var B = ctx.british;
      if (!B) return '<p class="small">We could not load the ages. Please refresh the page to try again.</p>';
      var five = cardAges(ctx);
      if (!five.length) return '';
      return '<ul class="dashlist">' + five.map(function (a) {
        return ageRow(a, B, a.slug === ctx.currentAge);
      }).join('') + '</ul>' +
        '<p class="small dashnote">The gold line is the 60% you need to clear an age.</p>';
    }
  });

  // Row 6, right — five topics, the ones you have answered most.
  addSection({
    id: 'topics', order: 51, title: 'Your progress by topic', needs: 'attempts', col: 'half',
    more: { href: '/dashboard/topics/', label: 'See all your topics' },
    render: function (ctx) {
      if (ctx.namesError) return NAMES_FAILED;
      var rows = specificTopics(ctx);
      if (!rows.length) {
        return '<p class="small">Your answers are not sorted into single topics yet. They will show here as you take more quizzes.</p>';
      }
      return '<ul class="dashlist">' + rows.slice(0, CARD_ROWS).map(function (r) {
        return topicRowOf(ctx, r);
      }).join('') + '</ul>' +
        (rows.length > CARD_ROWS
          ? '<p class="small dashnote">' + fmt(rows.length) + ' topics in all.</p>' : '');
    }
  });

  // Row 7, left — topics you answer well (3+ answers, 70%+). Specific topics only.
  addSection({
    id: 'strengths', order: 60, title: 'Your strengths', needs: 'attempts', col: 'half',
    more: { href: '/dashboard/topics/', label: 'See all your topics' },
    render: function (ctx) {
      if (ctx.namesError) return '';
      var m = measuredTopics(ctx);
      if (!m.measured) return NOT_MEASURED_YET;
      if (!m.strong.length) {
        return '<p class="small">No topic has reached ' + STRONG_AT + '% yet. Keep going — they will show here.</p>';
      }
      return '<ul class="dashlist">' + m.strong.slice(0, CARD_ROWS).map(function (r) {
        return topicRowOf(ctx, r, false);
      }).join('') + '</ul>' +
        '<p class="small dashnote">' + esc(TOPIC_RULE) + '</p>';
    }
  });

  // Row 7, right — topics that need work (3+ answers, under 70%), the weakest first,
  // each with how many more right answers would lift it to 70%.
  addSection({
    id: 'areas', order: 61, title: 'Areas to improve', needs: 'attempts', col: 'half',
    more: { href: '/dashboard/topics/', label: 'See all your topics' },
    render: function (ctx) {
      if (ctx.namesError) return '';
      var m = measuredTopics(ctx);
      if (!m.measured) return NOT_MEASURED_YET;
      if (!m.weak.length) {
        return '<p class="small">Every topic you have been judged on is at ' + STRONG_AT + '% or more. Keep it that way.</p>';
      }
      return '<ul class="dashlist">' + m.weak.slice(0, CARD_ROWS).map(function (r) {
        return topicRowOf(ctx, r, true);
      }).join('') + '</ul>' +
        '<p class="small dashnote">' + esc(TOPIC_RULE) + '</p>';
    }
  });

  // Row 8 — the all-ages ranking, one line right across the page (owner's
  // layout). Rank, name, marks and accuracy only; the function is the privacy wall
  // (see its migration).
  addSection({
    id: 'board', order: 35, title: 'Top students', needs: 'attempts',
    render: function (ctx) {
      if (ctx.periodRanks) return overview.leaders(ctx, renderLeaders);
      return renderLeaders(ctx.board);
    }
  });

  function renderLeaders(b) {
      if (!b) return '';                                  // RPC not available: hide quietly
      var board = b.board || [];
      var min = (b.min_questions != null ? b.min_questions : 1);
      if (!board.length) {
        return '<p class="small">No student is ranked yet. ' +
          (min <= 1 ? 'Answer a question to be the first on the board.'
            : 'Answer ' + fmt(min) + ' different questions to be the first on the board.') + '</p>';
      }
      var shown = board.slice(0, BOARD_ROWS);
      var byPoints = shown.every(function (s) { return s.score != null; });   // false while the old database function is live
      var you = b.you || {};
      // Up to ten cards, five to a line (fewer cards stretch across the line). Each card: the student's
      // picture with the rank on a small badge, then name, points, accuracy (owner, 2026-11-11).
      var cards = '<ol class="dashlbrow" style="--lb-cols:' + Math.min(5, shown.length) + '">' + shown.map(function (s) {
        // A student's uploaded photo wins; if it fails to load, fall back to the avatar.
        var pic = picUrl(s.photo, s.avatar);
        var ava = avaUrl(s.avatar);
        var ringCount = [0, 3, 2, 1][s.rank] || 0;
        var orbits = '<span class="dashlb-orbit" aria-hidden="true"></span>'.repeat(ringCount);
        return '<li class="dashlbcard' + (s.is_you ? ' is-you' : '') + (s.rank <= 3 ? ' is-top is-top' + s.rank : '') + '">' +
          '<span class="dashlbcard-ava">' + orbits + '<img src="' + esc(pic) + '" alt="" width="64" height="64" loading="lazy" ' +
          'onerror="this.onerror=null;this.src=\'' + esc(ava) + '\'">' +
          '<b class="dashlbcard-rank" aria-label="Rank ' + esc(String(s.rank)) + '">' + esc(String(s.rank)) + '</b></span>' +
          '<span class="dashlbcard-name">' + esc(s.is_you ? 'You' : s.name) + '</span>' +
          (s.score != null ? '<span class="dashlbcard-pts">' + esc(fmt(s.score)) + (s.score === 1 ? ' mark' : ' marks') + '</span>' : '') +
          '<em class="dashlbcard-acc">' + (s.accuracy == null ? 'No answers yet' : esc(String(s.accuracy)) + '% correct') + '</em></li>';
      }).join('') + '</ol>';
      // One short line under the cards, side by side with your own place when you are outside the top ten.
      var rule = esc(byPoints ? 'Most marks first' : 'Ranked by accuracy') +
        '<span class="dashlb-more"> · each question counted once' +
        (min > 1 ? ' · you join after ' + esc(fmt(min)) + ' questions' : '') + '</span>';
      var foot = '<div class="dashlb-foot"><span>' + rule + '</span>' +
        (you.eligible && you.rank && you.rank > shown.length
          ? '<b>You are ' + esc(ordinal(you.rank)) + ' of ' + fmt(b.total_ranked || you.rank) + '</b>' : '') +
        '</div>';
      return cards + foot;
  }

  // Row 9, left — how your accuracy has moved, week by week. Real weekly
  // buckets from your answers; nothing is smoothed or guessed.
  addSection({
    id: 'trend', order: 90, title: 'Your performance', needs: 'attempts', col: 'half',
    render: function (ctx) {
      var weeks = weeklyTrend(ctx.rows, ctx.now, TREND_WEEKS);
      var live = weeks.filter(function (w) { return w.n > 0; });
      if (live.length < 2) {
        return '<p class="small">Your weekly score will be drawn here once you have answered questions in at least two different weeks.</p>';
      }
      var W = 360, H = 158, L = 34, R = 352, T = 12, Bm = 118;
      var step = (R - L) / Math.max(1, weeks.length - 1);
      var pts = [], dots = '', labels = '', weekButtons = '';
      weeks.forEach(function (w, i) {
        var x = L + i * step;
        if (w.n > 0) {
          var a = pct(w.ok, w.n);
          var y = Bm - (a / 100) * (Bm - T);
          pts.push(x.toFixed(1) + ',' + y.toFixed(1));
          dots += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.6" class="dashdot"><title>' +
            esc(weekLabel(w.start)) + ': ' + a + '% correct, ' + answers(w.n) + '</title></circle>';
          var detail = 'Week of ' + weekLabel(w.start) + ': ' + a + '% correct · ' + answers(w.n);
          weekButtons += '<button type="button" class="dashchart-point" style="left:' + (x / W * 100) + '%;top:' + (y / H * 100) + '%"' +
            ' data-week-detail="' + esc(detail) + '" aria-label="' + esc(detail) + '" aria-pressed="false"><span></span></button>';
        }
        if (i % 2 === 0 || i === weeks.length - 1) {
          labels += '<text x="' + x.toFixed(1) + '" y="' + (H - 8) + '" class="dashaxis" text-anchor="middle">' +
            esc(weekLabel(w.start)) + '</text>';
        }
      });
      var grid = [0, 50, 100].map(function (v) {
        var y = Bm - (v / 100) * (Bm - T);
        return '<line x1="' + L + '" x2="' + R + '" y1="' + y + '" y2="' + y + '" class="dashgrid"/>' +
          '<text x="' + (L - 6) + '" y="' + (y + 4) + '" class="dashaxis" text-anchor="end">' + v + '</text>';
      }).join('');
      var last = live[live.length - 1], prev = live[live.length - 2];
      var dlt = pct(last.ok, last.n) - pct(prev.ok, prev.n);
      var note = dlt > 0 ? 'Up ' + dlt + ' points on the week before.'
        : dlt < 0 ? 'Down ' + (-dlt) + ' points on the week before.'
        : 'The same as the week before.';
      return '<div class="dashchart">' +
        '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" ' +
          'aria-label="Your correct answers as a percentage, week by week">' +
          grid +
          '<polyline class="dashline" points="' + pts.join(' ') + '"/>' + dots + labels +
        '</svg>' + weekButtons + '</div>' +
        '<p class="dashchart-detail" aria-live="polite">Choose a chart point to see that week.</p>' +
        '<p class="small dashnote">Out of every 100 answers you gave that week, how many were right. ' + note + '</p>';
    }
  });

  // Row 9, right — the next age to clear, in the site's own order.
  addSection({
    id: 'goal', order: 91, title: 'Your next goal', needs: 'attempts', col: 'half',
    render: function (ctx) {
      var B = ctx.british;
      if (!B) return '';
      var next = null;
      for (var i = 0; i < B.ages.length; i++) { if (!B.ages[i].cleared) { next = B.ages[i]; break; } }
      if (!next) {
        return '<p class="small">You have cleared all ' + B.total + ' ages. There is no next age left — ' +
          'keep your scores up and watch this page for new question sets.</p>';
      }
      var cov = Math.round(next.coverage * 100);
      var stage = B.ladder[B.levelIdx + 1];
      var toStage = (B.levelIdx + 1) * B.perBand - B.cleared;
      return '<div class="dashgoal">' +
        '<div class="dashgoal-head">' +
          '<span class="dashkpi-ic">' + art('goal', icon(IC_CHART)) + '</span>' +
          '<div><b class="dashgoal-name">' + esc(next.name) + '</b>' +
          '<span class="dashgoal-sub">Next age in the English literature order</span></div>' +
        '</div>' +
        '<div class="dashbar dashbar-lg" aria-hidden="true"><span style="width:' + cov + '%"></span>' +
          '<i class="dashbar-gate" style="left:' + Math.round(B.coverGate * 100) + '%"></i></div>' +
        '<p class="dashgoal-line">' + esc(next.answered + ' of ' + next.total + ' questions answered') +
          (next.hint ? ' &middot; ' + esc(next.hint) : '') + '</p>' +
        (stage ? '<p class="small dashnote">Clear ' + toStage + ' more age' + (toStage === 1 ? '' : 's') +
          ' to reach ' + esc(stage) + '.</p>' : '') +
        '<div class="dashactions">' +
          '<a class="btn" href="/quizzes/daily/' + esc(next.slug) + '/">Start the ' + esc(next.name) + ' quiz</a>' +
        '</div>' +
      '</div>';
    }
  });

  // The last block of the page — the paths picked, each one a link where the site has a page for it,
  // and under them direct links to the study tools (owner, 2026-11-11). Paths are changed on My Account.
  // Only pages that exist are linked; a path with no page yet (UPSC CSE) is shown as a label, never a dead link.
  var PATH_PAGE = {
    'ugc-net': '/exams/net/', 'pgt': '/exams/pgt/', 'state-psc': '/exams/state-psc/',
    'ccsu-ba': '/exams/ma-ba/', 'ccsu-ma': '/exams/ma-ba/', 'du-ba': '/exams/ma-ba/', 'du-ma': '/exams/ma-ba/',
    'amu-ba': '/exams/ma-ba/', 'amu-ma': '/exams/ma-ba/', 'ignou-ba': '/exams/ma-ba/', 'ignou-ma': '/exams/ma-ba/',
    'literature-journey': '/english-literature/'
  };
  var QUICK_LINKS = [
    { href: '/notes/', label: 'Reading' },
    { href: '/quizzes/mcq/', label: 'MCQs' },
    { href: '/quizzes/daily/', label: 'Quick MCQs' },
    { href: '/quizzes/mock-tests/', label: 'Mock Tests' },
    { href: '/quizzes/pyq/', label: 'PYQs' },
    { href: '/video-lessons/', label: 'Video Lessons' },
    { href: '/english-literature/', label: 'English Literature' },
    { href: '/download/', label: 'Download' }
  ];
  // Extra links that show only when that path is picked (both pages are live).
  var PATH_LINKS = {
    'pgt': [
      { href: '/exams/pgt/up-pgt/mcqs/', label: 'PGT MCQs' },
      { href: '/exams/pgt/up-pgt/mock-tests/', label: 'PGT Mock Tests' }
    ]
  };

  addSection({
    id: 'paths', order: 120, title: '', needs: '', bare: true,
    render: function (ctx) {
      var picked = ctx.exams || [];
      var pathRow = picked.length
        ? '<div class="dashstrip-row">' +
            '<span class="dashstrip-lbl">Your paths</span>' +
            '<span class="dashstrip-items">' + picked.map(function (e) {
              var page = PATH_PAGE[e.id];
              var tag = e.primary ? '<i>Main path</i>' : '';
              return page
                ? '<a class="dashstrip-pill" href="' + page + '">' + esc(e.name) + tag + '</a>'
                : '<span class="dashstrip-pill is-plain">' + esc(e.name) + tag + '</span>';
            }).join('') + '</span>' +
            '<a class="dashstrip-link" href="/account/">Change on My Account</a>' +
          '</div>'
        : '';
      var extra = [];
      picked.forEach(function (e) { (PATH_LINKS[e.id] || []).forEach(function (l) { extra.push(l); }); });
      if (overview) return '<div class="dashstrip study-shortcuts">' + pathRow + overview.shortcuts(extra, QUICK_LINKS, esc) + '</div>';
      var quickRow = '<div class="dashstrip-row">' +
        '<span class="dashstrip-lbl">Go straight to</span>' +
        '<span class="dashstrip-items">' + extra.concat(QUICK_LINKS).map(function (l) {
          return '<a class="dashstrip-pill is-tool" href="' + l.href + '">' + esc(l.label) + '</a>';
        }).join('') + '</span>' +
      '</div>';
      return '<div class="dashstrip">' + pathRow + quickRow + '</div>';
    }
  });

  /* ---------- the page ---------- */

  var EMPTY_CARD =
    '<section class="acctcard dashempty">' +
    '<h2>You have not answered any questions yet</h2>' +
    '<p>Your dashboard fills in as you take quizzes while you are logged in. Answers you give when you are logged out are not counted here.</p>' +
    '<div class="dashactions">' +
    '<a class="btn" href="/quizzes/daily/">Start a Daily Quiz</a>' +
    '<a class="btn alt" href="/quizzes/mcq/">Try the MCQs</a>' +
    '</div></section>';

  var ERROR_CARD =
    '<section class="acctcard dashempty">' +
    '<h2>We could not load your progress</h2>' +
    '<p>Something went wrong while loading your answers. Please refresh the page to try again.</p>' +
    '</section>';

  // The welcome card uses the avatar and next age already on the dashboard.
  function welcomeHero(ctx) {
    var name = ctx.name || 'there';
    var fresh = !ctx.attemptsError && !ctx.rows.length;
    var line = ctx.attemptsError ? 'Your learning journey continues here.' : fresh
      ? 'Your English literature journey starts here. One question, one new idea, one step forward.'
      : 'A little practice today, a little more confidence tomorrow. Let’s keep your English literature journey going.';
    var primary = (ctx.exams || []).filter(function (e) { return e.primary; })[0];
    var next = !ctx.attemptsError && ctx.british && ctx.british.ages.filter(function (a) { return !a.cleared; })[0];
    var href = next && !fresh ? '/quizzes/daily/' + next.slug + '/' : '/quizzes/daily/';
    var action = next && !fresh ? 'Practise ' + next.name : fresh ? 'Start a Daily Quiz' : 'Explore Daily Quizzes';
    if (overview) return overview.welcome({name: name, fresh: fresh, primary: primary, href: href, action: action,
      picture: picUrl(ctx.photo, ctx.avatar), fallback: avaUrl(ctx.avatar), stats: ctx.stats, failed: ctx.attemptsError, esc: esc});
    var avatar = picUrl(ctx.photo, ctx.avatar);
    var avatarFallback = avaUrl(ctx.avatar);
    return '<section class="dashhero" aria-labelledby="dashWelcomeTitle">' +
      '<div class="dashwelcome">' +
       '<div class="dashwelcome-copy">' +
        '<h2 class="dashhero-title" id="dashWelcomeTitle">' +
          '<span class="dashhero-hi">' + (fresh ? 'Welcome,' : 'Welcome back, <span class="dashhero-namaste" aria-hidden="true">🙏</span>') + '</span>' +
          '<span class="dashhero-name">' + esc(name) + '</span>' +
        '</h2>' +
        '<p class="dashhero-line">' + esc(line) + '</p>' +
        (primary ? '<p class="dashhero-path">' + icon(IC_BOOKS) + ' Your main path <b>' + esc(primary.name) + '</b></p>' : '') +
        '<div class="dashwelcome-actions"><a class="btn" href="' + esc(href) + '">' + esc(action) + '<span aria-hidden="true">&rarr;</span></a>' +
          '<a class="btn alt" href="/dashboard/last-result/">Last Result <span aria-hidden="true">&rarr;</span></a>' +
          '<a class="dashwelcome-secondary" href="/quizzes/mcq/">Explore MCQs <span aria-hidden="true">&rarr;</span></a></div>' +
       '</div>' +
       '<div class="dashwelcome-trophy" aria-hidden="true">' +
        '<img src="/assets/animations/dashboard-trophy-turn.webp" alt="" width="200" height="200">' +
        '<span class="dashwelcome-trophy-player"></span>' +
       '</div>' +
       '<div class="dashwelcome-profile-wrap">' +
        '<a class="dashwelcome-profile" href="/account/">' +
          '<span class="dashwelcome-portrait">' +
            '<span class="dashwelcome-orbit" aria-hidden="true"></span>' +
            '<span class="dashwelcome-avatar"><img src="' + esc(avatar) + '" alt="" width="164" height="164" ' +
              'onerror="this.onerror=null;this.src=\'' + esc(avatarFallback) + '\'"></span>' +
          '</span>' +
          '<span class="dashwelcome-profile-label">My profile <span aria-hidden="true">&rarr;</span></span>' +
        '</a>' +
        '<button type="button" class="dashwelcome-motion" aria-label="Pause welcome animations" title="Pause welcome animations"></button>' +
       '</div>' +
      '</div>' +
    '</section>';
  }

  // One card, with its heading and the "+" button when it has a full page.
  function card(def, body) {
    var head = '';
    if (def.title || def.more) {
      head = '<div class="acctcard-head">' +
        (def.title ? '<h2>' + esc(def.title) + '</h2>' : '') +
        (def.more ? '<a class="dashplus" href="' + esc(def.more.href) + '" aria-label="' + esc(def.more.label) + '">' +
          '<span aria-hidden="true">' + (def.id === 'ages' ? 'See all ages' : 'See all topics') + ' &rarr;</span></a>' : '') +
        '</div>';
    }
    return '<section class="acctcard dashcard" data-section="' + esc(def.id) + '">' + head + body + '</section>';
  }

  // Sections in order. A run of 'half' cards is paired two to a line.
  function renderMain(ctx) {
    var html = welcomeHero(ctx) +
      (ctx.attemptsError ? ERROR_CARD : (ctx.rows.length ? '' : EMPTY_CARD));
    var hasAttempts = !ctx.attemptsError && ctx.rows.length > 0;

    // Work out every card first, so an empty one never leaves a hole in a pair.
    var made = [];
    sections.slice().sort(function (a, b) { return a.order - b.order; }).forEach(function (def) {
      if (def.needs === 'attempts' && !hasAttempts && !((ctx.periodRanks || (ctx.board && ctx.board.schema_version === 1)) && (def.id === 'rank' || def.id === 'board'))) return;
      var body = '';
      try { body = def.render(ctx) || ''; } catch (e) { body = ''; }    // one broken section never breaks the page
      if (!body) return;
      made.push({ def: def, html: def.bare ? body : card(def, body) });
    });

    for (var i = 0; i < made.length; i++) {
      if (made[i].def.col === 'half' && made[i + 1] && made[i + 1].def.col === 'half') {
        html += '<div class="dashpair">' + made[i].html + made[i + 1].html + '</div>';
        i++;
      } else {
        html += made[i].html;
      }
    }
    return html;
  }

  /* ---------- the two full-list pages ---------- */

  // /dashboard/ages/ — all 20 ages, one tile each, plus the period breakdown.
  function renderAges(ctx) {
    if (ctx.attemptsError) return ERROR_CARD;
    if (!ctx.rows.length) return EMPTY_CARD;
    var B = ctx.british, out = '';
    if (!B) {
      out += card({ id: 'ages', title: 'Your 20 ages' },
        '<p class="small">We could not load the syllabus. Please refresh the page to try again.</p>');
    } else {
      var tiles = B.ages.map(function (a) {
        var accPc = Math.round(a.acc * 100), cov = Math.round(a.coverage * 100);
        var state = a.cleared ? 'is-cleared' : a.answered ? 'is-doing' : '';
        var right = a.cleared
          ? '<span class="dashage-done">✓ Cleared</span>'
          : '<span class="dashage-hint">' + esc(a.hint) + '</span>';
        return '<li class="dashage ' + state + (a.slug === ctx.currentAge ? ' is-now' : '') + '">' +
          '<div class="dashage-top"><b>' + esc(a.name) + '</b>' + right + '</div>' +
          '<div class="dashage-meta">' + a.answered + ' / ' + a.total + ' answered (' + cov + '%)' +
            (a.answered ? ' &middot; ' + accPc + '% correct' : '') + '</div>' +
          (a.mcqTotal
            ? '<div class="dashage-split">Daily quiz ' + a.dAnswered + ' of ' + a.dailyTotal +
              ' &middot; MCQ ' + a.mAnswered + ' of ' + a.mcqTotal + '</div>' : '') +
          '<div class="dashbar" aria-hidden="true"><span class="' + (a.acc >= B.accGate ? 'ok' : '') +
            '" style="width:' + accPc + '%"></span><i class="dashbar-gate" style="left:' +
            Math.round(B.accGate * 100) + '%"></i></div>' +
          '<div class="dashage-foot"><a href="/quizzes/daily/' + esc(a.slug) + '/">Take this quiz</a></div>' +
        '</li>';
      }).join('');
      out += card({ id: 'agesall', title: 'Your 20 British ages' },
        '<p class="small">An age is cleared when you have answered 60% of its questions and got 60% of those right. ' +
        'Its questions are the Daily quiz questions and the MCQs of that age. ' +
        'The bar shows how well you have answered; the gold line is the 60% mark.</p>' +
        '<ol class="dashagelist">' + tiles + '</ol>');
    }
    if (!ctx.namesError) {
      var rows = sortedGroups(ctx.stats.periods, function (k) { return periodName(ctx, k); });
      if (rows.length) {
        out += card({ id: 'periodsall', title: 'Your answers by period' },
          '<ul class="dashlist">' + rows.map(function (r) { return groupRow(r.name, '', r.g); }).join('') + '</ul>');
      }
    }
    return out + backLink();
  }

  // /dashboard/topics/ — every topic, then strengths and weak spots in full.
  function renderTopics(ctx) {
    if (ctx.attemptsError) return ERROR_CARD;
    if (!ctx.rows.length) return EMPTY_CARD;
    if (ctx.namesError) return card({ id: 'topicsall', title: 'Your topics' }, NAMES_FAILED) + backLink();
    var out = '';
    var rows = sortedGroups(ctx.stats.topics, function (k) { return topicName(ctx, k); });
    if (rows.length) {
      out += card({ id: 'topicsall', title: 'Your answers by topic' },
        '<ul class="dashlist">' + rows.map(function (r, i) {
          var t = ctx.names[r.key];
          var kind = t ? (KIND_LABEL[t.kind] || '') : '';
          return groupRow(r.name, kind, r.g, i >= TOP_TOPICS ? 'dashrow-extra' : '', i >= TOP_TOPICS);
        }).join('') + '</ul>' +
        (rows.length > TOP_TOPICS
          ? '<button class="chip dashmore" type="button" data-dash-toggle aria-expanded="false" ' +
            'data-more="Show all ' + rows.length + ' topics" data-less="Show fewer">Show all ' +
            rows.length + ' topics</button>' : ''));
    }
    var m = measuredTopics(ctx);
    var rule = '<p class="small dashnote">' + esc(TOPIC_RULE) + '</p>';
    out += '<div class="dashpair">' +
      card({ id: 'strengthsall', title: 'Your strengths' },
        !m.measured ? NOT_MEASURED_YET
          : m.strong.length
            ? '<ul class="dashlist">' + m.strong.map(function (r) { return topicRowOf(ctx, r, false); }).join('') + '</ul>' + rule
            : '<p class="small">No topic has reached ' + STRONG_AT + '% yet.</p>') +
      card({ id: 'areasall', title: 'Areas to improve' },
        !m.measured ? NOT_MEASURED_YET
          : m.weak.length
            ? '<ul class="dashlist">' + m.weak.map(function (r) { return topicRowOf(ctx, r, true); }).join('') + '</ul>' + rule
            : '<p class="small">Every topic you have been judged on is at ' + STRONG_AT + '% or more.</p>') +
      '</div>';
    return out + backLink();
  }

  function backLink() {
    return '<p class="dashback"><a href="/dashboard/">&larr; Back to my dashboard</a></p>';
  }

  function renderAll(ctx, view) {
    if (view === 'ages') return renderAges(ctx);
    if (view === 'topics') return renderTopics(ctx);
    return renderMain(ctx);
  }

  // The profile button in the top bar. Until the name is known it keeps the
  // "Log in" wording the page ships with, so nothing is ever guessed.
  function fillUserButton(name, avatar, photo) {
    var el = document.getElementById('dashUser');
    if (!el || !name) return;
    var pic = picUrl(photo, avatar);
    var ava = avaUrl(avatar);
    el.setAttribute('href', '/account/');
    el.innerHTML = '<span class="dashtop-ava"><img src="' + esc(pic) + '" alt="" width="34" height="34" ' +
        'onerror="this.onerror=null;this.src=\'' + esc(ava) + '\'"></span>' +
      '<span class="dashtop-who"><b>' + esc(name) + '</b><i>Student</i></span>' +
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" ' +
      'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="m9 5 7 7-7 7"/></svg>';
    el.setAttribute('aria-label', 'My Account — ' + name);
  }

  function practiceLinks(view) {
    var links = [
      ['notebook', 'Mistake Notebook', 'Review and retry missed questions'],
      ['revision', 'Personalised Revision', 'Practise your most frequent mistakes first'],
      ['analytics', 'Advanced Analytics', 'See strengths, accuracy and timing']
    ];
    return '<nav class="dash-practice" aria-label="Saved practice">' + links.map(function (link) {
      return '<a href="/dashboard/?view=' + link[0] + '"' + (view === link[0] ? ' aria-current="page"' : '') +
        '><strong>' + link[1] + ' <span aria-hidden="true">→</span></strong><span>' + link[2] + '</span></a>';
    }).join('') + '</nav>';
  }

  async function openPractice(root, view, client, gate, isCurrent) {
    root.innerHTML = backLink() + practiceLinks(view) +
      '<p class="dashnote">Choose <b>Save progress to my account</b> before a Daily Quiz or test. Complete it to see your results here.</p>' +
      '<div id="dashPracticePanel" class="acctcard dashcard"><p role="status">Loading…</p></div>';
    var panel = root.querySelector('#dashPracticePanel');
    try {
      if (view === 'analytics') {
        var analytics = await import('/assets/adaptive-release/phase8-dashboard-ui.mjs');
        if (!isCurrent()) return;
        panel.replaceChildren();
        panel.className = '';
        return analytics.mountStudentAnalytics({root:panel,gate:gate,isCurrent:isCurrent,loadNames:function(ids){
          var map = Object.create(null);
          ids.forEach(function (id) { map[id] = 1; });
          return loadTopicNames(client, map);
        }});
      }
      var notebook = await import('/assets/adaptive-release/phase6-notebook-ui.mjs?v=drill2');
      if (!isCurrent()) return;
      if (view === 'revision') {
        panel.insertAdjacentHTML('afterend', '<section class="acctcard dashcard"><h2>Revision history</h2>' +
          '<p>Resume a session or review your answers.</p><div class="dashactions">' +
          '<a class="btn" href="/dashboard/revision/priority/">Personalised practice</a>' +
          '<a class="btn" href="/dashboard/revision/notebook/">Notebook retries</a>' +
          '<a class="btn" href="/dashboard/revision/attempt/">Test revisions</a></div></section>');
      }
      return await notebook.mountNotebook({root:panel,gate:gate,priorityOnly:view === 'revision',
        revisionPath:'/dashboard/revision/notebook/',priorityPath:view === 'revision' ? '/dashboard/revision/priority/' : null});
    } catch (_) {
      if (isCurrent()) panel.textContent = 'Could not open saved practice. Reload to try again.';
    }
  }

  function start(client, uid, root, user, auth, signal) {
    var view = root.getAttribute('data-view') || 'main';
    var release = view === 'main' && !user.is_anonymous && window.akAdaptiveRelease?.(null, accountChanged);
    var practice = new URLSearchParams(location.search).get('view');
    var staged = view === 'main' && root.hasAttribute('data-adaptive-dashboard-staging') &&
      window.akDashboardStaging && window.akDashboardStaging.enabled === true;
    var rankingStaged = view === 'main' && root.hasAttribute('data-adaptive-ranking-staging') &&
      window.akRankingStaging && window.akRankingStaging.enabled === true;
    var changed = false, analytics = null, rankingClient = null;
    signal.addEventListener('abort', accountChanged, {once:true});
    function accountChanged() {
        if (changed) return;
        changed = true;
        if (analytics) analytics.invalidate();
        if (rankingClient) rankingClient.invalidate();
        root.textContent = 'Your account changed. Log in again.';
        var quote = document.getElementById('qw-dashboard');
        // Keep the elements the independent Quote Wall session listener uses.
        if (quote) {
          quote.hidden = true;
          quote.querySelectorAll('#qw-dashboard-name, #qw-dashboard-stats').forEach(function (el) { el.replaceChildren(); });
        }
        var profile = document.getElementById('dashUser');
        if (profile) { profile.textContent = 'Log in'; profile.href = '/login/'; profile.removeAttribute('aria-label'); }
    }
    root.innerHTML = '<p class="dashloading">Loading your progress…</p>';
    var ctx = {
      now: new Date(), rows: [], truncated: false, stats: null,
      names: {}, namesError: false, exams: [], attemptsError: false,
      name: (auth && user && auth.nameFrom(user, '')) || '',  // quick name; refined by the profile below
      board: null, syllabus: null, british: null, currentAge: '', runs: null,
      syllabusWorld: null, world: null,          // the World Literature journey (owner, 2026-12-04)
      avatar: '',  // chosen avatar id; empty = default (graduation cap)
      photo: ''    // uploaded photo path; empty = no photo (avatar/cap shows)
    };

    fillUserButton(ctx.name, ctx.avatar, ctx.photo);        // the quick name, right away
    var pName = loadProfile(client, uid).then(function (p) {
      if (!changed && auth && user) {
        if (p.name) ctx.name = auth.nameFrom(user, p.name);
        ctx.avatar = p.avatar || '';
        ctx.photo = p.photo || '';
        fillUserButton(ctx.name, ctx.avatar, ctx.photo);
      }
    }, function () { /* keep the quick name */ });

    if (release && ['notebook','revision','analytics'].includes(practice)) {
      openPractice(root, practice, client, release, function () { return !changed; }).then(function (panel) {
        if (changed) panel?.invalidate();
        else analytics = panel;
      });
      return;
    }
    ctx.periodRanks = !!(overview && view === 'main' && !rankingStaged && !user.is_anonymous);
    var pWeekly = ctx.periodRanks ? loadBoard(client, true).then(function (b) {
      if (!changed && b && b.you && Array.isArray(b.board)) ctx.weekly = b;
    }) : null;
    var pBoard = (rankingStaged ? (async function () {
      rankingClient = await window.akRankingStaging.createClient();
      if (changed || !rankingClient) { if (rankingClient) rankingClient.invalidate(); return null; }
      return rankingClient.rankingPreview();
    })() : loadBoard(client)).then(function (b) { if (!changed) ctx.board = b; }, function () { ctx.board = null; });
    /* The syllabus file gives the pool as it was at the last build; the live catalog corrects the
       MCQ part of it, so a set published or hidden since then is counted right (rule 17). */
    var pSyl = Promise.all([loadSyllabus('british'), loadSyllabus('world'), loadMcqCatalog(client), loadPaidAccess(client)])
      .then(function (got) {
        ctx.syllabus = applyLiveCatalog(got[0], got[2], got[3]);
        ctx.syllabusWorld = applyLiveCatalog(got[1], got[2], got[3]);
      }, function () { ctx.syllabus = null; ctx.syllabusWorld = null; });
    var progress = client.rpc('dashboard_progress', {p_zone: Intl.DateTimeFormat().resolvedOptions().timeZone}).then(function (res) {
      // Keep the existing dashboard usable during a phased migration.
      if (res.error?.code === 'PGRST202' || (!res.error && res.data == null)) return null;
      if (res.error || !Array.isArray(res.data.rows)) throw Error('Progress unavailable');
      return res.data;
    });
    var pRuns = progress.then(function (data) {
      return data ? data.runs : loadRuns(client, uid);
    }).then(function (n) { ctx.runs = n; }, function () { ctx.runs = null; });

    var pAttempts = progress.then(function (data) {
      return data ? {rows:data.rows, truncated:!!data.history, history:data.history} : loadAttempts(client, uid);
    }).then(function (r) {
      ctx.rows = r.rows; ctx.truncated = r.truncated;
      ctx.stats = computeStats(r.rows, ctx.now);
      if (overview && r.history) overview.applyHistory(ctx, r.history, dayKey);
      var ids = {};
      Object.keys(ctx.stats.periods).concat(Object.keys(ctx.stats.topics)).forEach(function (k) { if (k) ids[k] = 1; });
      return loadTopicNames(client, ids).then(
        function (n) { ctx.names = n; },
        function () { ctx.namesError = true; }
      );
    }, function () { ctx.attemptsError = true; });

    var pExams = loadExams(client, uid).then(
      function (e) { ctx.exams = e; },
      function () { ctx.exams = []; }
    );

    var pHistory = pAttempts.then(function () {
      if (changed || !overview || ctx.history || !ctx.truncated || view !== 'main') return;
      return client.rpc('dashboard_activity_history', {p_zone: Intl.DateTimeFormat().resolvedOptions().timeZone})
        .then(function (res) {
          if (!changed && !res.error && Array.isArray(res.data) && res.data.length)
            overview.applyHistory(ctx, res.data, dayKey);
        });
    }).catch(function () { /* Retain the explicit latest-answers notice and hide incomplete periods. */ });

    Promise.all([pHistory, pExams, pName, pBoard, pWeekly, pSyl, pRuns]).then(function () {
      if (changed) return;
      try { ctx.british = computeBritish(ctx.rows, ctx.syllabus); } catch (e) { ctx.british = null; }
      try { ctx.world = computeBritish(ctx.rows, ctx.syllabusWorld); } catch (e) { ctx.world = null; }
      try { ctx.currentAge = currentAge(ctx.rows, ctx.british); } catch (e) { ctx.currentAge = ''; }
      root.innerHTML = renderAll(ctx, view);
      if (release) {
        var welcome = root.querySelector('.dashhero');
        (welcome || root).insertAdjacentHTML(welcome ? 'afterend' : 'afterbegin', practiceLinks());
      }
      if (rankingStaged && ctx.board) {
        var rankSection = root.querySelector('[data-section="rank"]');
        if (rankSection) {
          var rankNote = document.createElement('p');rankNote.className='small dashnote';
          rankNote.textContent='Ranking continuity: frozen historical claims plus server-scored exam and Daily answers. Revision is excluded.';
          rankSection.appendChild(rankNote);
        }
      }
      if (view === 'main') {
        if (overview) overview.mount(root, ctx, {stamp: stamp, pct: pct, fmt: fmt});
        enhanceDashboard(root);
      }
      if (staged) {
        (async function () {
          try {
            var current = await auth.session();
            if (changed || !current || !current.user || current.user.id !== uid) return;
            var module = await import('/phase8-dashboard-ui.mjs');
            if (changed) return;
            analytics = module.mountStudentAnalytics({root:root,gate:window.akDashboardStaging,isCurrent:function(){return !changed;},loadNames:function(ids){
              var map=Object.create(null);ids.forEach(function(id){map[id]=1;});return loadTopicNames(client,map);
            }});
          } catch (error) {
            if (!changed) { var note=document.createElement('p');note.className='small';note.textContent='Learning analytics could not be opened. Your existing progress is unchanged.';root.appendChild(note); }
          }
        })();
      }
    });
  }

  // Types out "Welcome back," and then the name, letter by letter, with a
  // blinking caret. Reduced-motion users (and anything without timers) keep the
  // full text exactly as rendered, so nothing is ever hidden from them.
  function typeGreeting(root, motion) {
    var wrap = root.querySelector('.dashwelcome');
    if (!wrap || motion.matches) return;
    var hi = wrap.querySelector('.dashhero-hi');
    var nameEl = wrap.querySelector('.dashhero-name');
    var lineEl = wrap.querySelector('.dashhero-line');
    if (!hi || !nameEl) return;

    var namaste = hi.querySelector('.dashhero-namaste');
    // The greeting text without the 🙏 and without a trailing space.
    var greet = (namaste ? hi.textContent.replace(namaste.textContent, '') : hi.textContent).replace(/\s+$/, '');
    var nameText = nameEl.textContent;
    var lineText = lineEl ? lineEl.textContent : '';
    if (!greet && !nameText) return;

    wrap.classList.add('is-typing');

    // Rebuild the greeting: a text holder, the (hidden for now) 🙏, the caret.
    hi.textContent = '';
    var hiText = document.createElement('span');
    hiText.className = 'dashtype-t';
    hi.appendChild(hiText);
    if (namaste) { namaste.style.opacity = '0'; hi.appendChild(namaste); }
    var caret = document.createElement('span');
    caret.className = 'dashtype-caret';
    caret.setAttribute('aria-hidden', 'true');
    hi.appendChild(caret);

    // Rebuild the name: just a text holder; the caret moves here next.
    nameEl.textContent = '';
    var nameText2 = document.createElement('span');
    nameText2.className = 'dashtype-t';
    nameEl.appendChild(nameText2);

    // Rebuild the subtitle, reserving its height first so nothing below jumps.
    var lineText2 = null;
    if (lineEl && lineText) {
      lineEl.style.minHeight = lineEl.offsetHeight + 'px';
      lineEl.textContent = '';
      lineText2 = document.createElement('span');
      lineText2.className = 'dashtype-t';
      lineEl.appendChild(lineText2);
    }

    var timers = [];
    function type(target, text, i, speed, done) {
      target.textContent = text.slice(0, i);
      if (i >= text.length) { done(); return; }
      timers.push(setTimeout(function () { type(target, text, i + 1, speed, done); }, speed));
    }
    function showAll() {
      timers.forEach(clearTimeout);
      hiText.textContent = greet;
      if (namaste) namaste.style.opacity = '';
      nameText2.textContent = nameText;
      if (lineText2) { lineText2.textContent = lineText; lineEl.style.minHeight = ''; }
      if (caret.parentNode) caret.parentNode.removeChild(caret);
      wrap.classList.add('is-typed');
    }
    // If the reader turns on reduced motion mid-animation, finish at once.
    if (motion.addEventListener) {
      motion.addEventListener('change', function (e) { if (e.matches) showAll(); });
    }

    function typeLine() {
      if (!lineText2) { done(); return; }
      lineEl.appendChild(caret);            // caret hops to the subtitle
      timers.push(setTimeout(function () {
        type(lineText2, lineText, 0, 26, function () {
          lineEl.style.minHeight = '';
          done();
        });
      }, 240));
    }
    function done() {
      timers.push(setTimeout(function () {
        if (caret.parentNode) caret.parentNode.removeChild(caret);
      }, lineText2 ? 900 : 1500));
    }

    type(hiText, greet, 0, 55, function () {
      if (namaste) namaste.style.opacity = '';
      nameEl.appendChild(caret);          // caret hops to the name
      timers.push(setTimeout(function () {
        type(nameText2, nameText, 0, 95, function () {
          wrap.classList.add('is-typed'); // underline sweeps in
          timers.push(setTimeout(typeLine, 320));
        });
      }, 280));
    });
  }

  // Load the self-hosted player only when the trophy is visible and motion is allowed.
  // The still stays in place if either the player or the animation file fails.
  function animateWelcomeTrophy(art, motion) {
    var player = art.querySelector('.dashwelcome-trophy-player');
    var animation, requested = false, ready = false, paused = false;
    var visible = !('IntersectionObserver' in window);

    function update() {
      var canPlay = visible && !document.hidden && !motion.matches && !paused;
      art.classList.toggle('is-animated', ready && !motion.matches);
      if (ready) {
        if (canPlay) animation.play();
        else animation.pause();
      } else if (canPlay && !requested) {
        requested = true;
        if (window.lottie) load();
        else {
          var script = document.createElement('script');
          script.src = '/assets/vendor/lottie-light-5.13.0.min.js';
          script.onload = load;
          document.head.appendChild(script);
        }
      }
    }

    function load() {
      if (!art.isConnected || !window.lottie) return;
      if (motion.matches) { requested = false; return; }
      try {
        animation = window.lottie.loadAnimation({
          container: player, renderer: 'svg', loop: true, autoplay: false,
          path: '/assets/animations/dashboard-trophy-turn.json',
          rendererSettings: { focusable: false }
        });
        animation.addEventListener('DOMLoaded', function () {
          ready = true;
          update();
        });
        animation.addEventListener('data_failed', restoreStill);
        animation.addEventListener('error', restoreStill);
      } catch (error) { restoreStill(); }
    }

    function restoreStill() {
      ready = false;
      art.classList.remove('is-animated');
      if (animation) animation.destroy();
    }

    if (!visible) {
      var observer = new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        update();
      });
      observer.observe(art);
    }
    document.addEventListener('visibilitychange', update);
    if (motion.addEventListener) motion.addEventListener('change', update);
    update();
    return function (isPaused) { paused = isPaused; update(); };
  }

  // All values remain visible without motion support. Each bar/line animates
  // once on entering the viewport, and reduced-motion users see its final state.
  function enhanceDashboard(root) {
    if (!document.body.classList.contains('student-dashboard')) return;
    var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var active = [];
    var observer = null;
    var motionButton = root.querySelector('.dashwelcome-motion');
    var trophy = root.querySelector('.dashwelcome-trophy');
    var pauseTrophy = trophy ? animateWelcomeTrophy(trophy, motion) : null;
    if (motionButton) {
      motionButton.addEventListener('click', function () {
        var paused = motionButton.parentNode.classList.toggle('is-orbit-paused');
        if (pauseTrophy) pauseTrophy(paused);
        var label = paused ? 'Resume welcome animations' : 'Pause welcome animations';
        motionButton.setAttribute('aria-label', label);
        motionButton.title = label;
      });
    }

    typeGreeting(root, motion);
    function animate(el, frames, options) {
      if (!el.animate || motion.matches) return;
      var animation = el.animate(frames, options);
      active.push(animation);
      animation.onfinish = animation.oncancel = function () {
        active = active.filter(function (a) { return a !== animation; });
      };
    }
    function reveal(section) {
      section.querySelectorAll('.dashbar > span, .dashbigbar > span:not(.dashbarmark)').forEach(function (bar) {
        animate(bar, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
          { duration: 1150, easing: 'cubic-bezier(.16,1,.3,1)' });
      });
      var line = section.querySelector('.dashline');
      if (line) {
        var length = line.getTotalLength();
        animate(line, [{ strokeDasharray: length, strokeDashoffset: length },
          { strokeDasharray: length, strokeDashoffset: 0 }], { duration: 1500, easing: 'ease-in-out' });
      }
    }
    if (!motion.matches && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          reveal(entry.target);
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.12 });
      root.querySelectorAll('.dashcard').forEach(function (card) { observer.observe(card); });
    }
    function reduceMotion() {
      if (!motion.matches) return;
      if (observer) observer.disconnect();
      active.slice().forEach(function (a) { a.cancel(); });
    }
    if (motion.addEventListener) motion.addEventListener('change', reduceMotion);
    function showWeek(ev) {
      var point = ev.target.closest('.dashchart-point');
      if (!point || !root.contains(point)) return;
      var card = point.closest('.dashcard');
      card.querySelectorAll('.dashchart-point').forEach(function (p) { p.setAttribute('aria-pressed', String(p === point)); });
      card.querySelector('.dashchart-detail').textContent = point.getAttribute('data-week-detail');
    }
    root.addEventListener('click', showWeek);
    root.addEventListener('focusin', showWeek);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var notice = document.getElementById('dashNotice');
    var signin = document.getElementById('dashSignin');
    var body = document.getElementById('dashBody');
    var root = document.getElementById('dashSections');
    if (!root) return;

    // "Show all topics" / "Show fewer"
    root.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('[data-dash-toggle]') : null;
      if (!btn) return;
      var card = btn.closest('.dashcard');
      var open = btn.getAttribute('aria-expanded') !== 'true';
      var extra = card.querySelectorAll('.dashrow-extra');
      for (var i = 0; i < extra.length; i++) extra[i].hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = btn.getAttribute(open ? 'data-less' : 'data-more');
    });

    waitForAuth(function (auth) {
      if (!auth || !auth.configured) {
        notice.hidden = false;
        notice.textContent = 'Accounts are not switched on yet. Please check back soon.';
        return;
      }
      // Watch every view, including Ages and Topics. An event during the
      // initial lookup takes precedence over the older session snapshot.
      var pending = true, latest, owner;
      var view = new AbortController();
      var canWatch = typeof auth.client?.auth?.onAuthStateChange === 'function';
      if (canWatch) auth.client.auth.onAuthStateChange(function (event, next) {
        if (pending) latest = next || null;
        else if (next?.user?.id !== owner) view.abort();
      });
      window.addEventListener('pagehide', function (event) {
        if (event.persisted) { body.hidden = true; view.abort(); }
      });
      window.addEventListener('pageshow', function (event) {
        if (event.persisted) location.reload();
      });
      auth.session().then(function (session) {
        pending = false;
        if (view.signal.aborted) return;
        if (latest !== undefined) session = latest;
        latest = null;
        if (!session || !session.user) { signin.hidden = false; return; }
        if (!canWatch) {
          notice.hidden = false;
          notice.textContent = 'Could not verify your account. Reload to try again.';
          return;
        }
        owner = session.user.id;
        body.hidden = false;
        start(auth.client, owner, root, session.user, auth, view.signal);
      }, function () {
        pending = false;
        notice.hidden = false;
        notice.textContent = 'We could not check your login. Please refresh the page to try again.';
      });
    });
  });

  // "Week of 3 Nov" style label for the chart.
  function weekLabel(d) {
    var m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return d.getDate() + ' ' + m[d.getMonth()];
  }
})();
