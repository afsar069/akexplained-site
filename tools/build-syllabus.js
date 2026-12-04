/* ============================================================
   Build the British-literature syllabus file for the dashboard.

   WHY
   The dashboard's "Your level in English literature" needs to know, per age,
   how many Daily questions make up that age (the denominator for "60% covered")
   and which question-id prefix identifies it. That count lives only in the Daily
   question files, so we read them at build time and write one small JSON the
   browser can fetch: assets/syllabus-british.json.

   THE MODEL (owner's, 2026-11-04; MCQs added 2026-11-06)
   British literature = the 20 ages, each worth an equal 5% (20 x 5 = 100%).
   An age is "cleared" when the learner has COVERED at least `coverGate` of its
   questions AND answered at least `accGate` of those correctly (latest answer).
   Five stages, Beginner -> Master, one per 20% band (4 ages each).

   WHAT "ITS QUESTIONS" MEANS (owner, 2026-11-06: MCQ answers must count too)
   An age's pool = its Daily questions + the questions of its LIVE MCQ sets.
   So a Daily answer and an MCQ answer in the same age count the same way,
   for coverage and for accuracy. A set that is not live is not in the pool.
   The MCQ registry (_data/mcqSpec.json) lists the same 20 ages in the same
   order as ORDER below (CLAUDE.md, section 3), so the two lists are matched by
   position; the MCQ age slug can differ from the Daily slug (old-english is
   served by the anglo-saxon Daily bank, augustan-age by augustan, and so on).

   Renaissance and Neoclassical span two ages in the taxonomy, so their questions
   are tagged to other period nodes — the id PREFIX (rn-, nc-) is the only clean
   per-age key, which is why the dashboard groups by prefix, not by period_id.

   The build fails loudly if an age's questions do not share one single prefix,
   so a tagging slip can never ship a wrong denominator.
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');

// The 20 ages in the site's chronological order (same order as the Daily page /
// home.js). The first age, "Old English", is served by the `anglo-saxon` bank.
const ORDER = [
  'anglo-saxon', 'anglo-norman', 'age-of-chaucer', 'fifteenth-century', 'renaissance',
  'early-tudor', 'elizabethan', 'jacobean', 'caroline', 'commonwealth', 'neoclassical',
  'restoration', 'augustan', 'age-of-sensibility', 'romantic', 'victorian', 'edwardian',
  'georgian', 'modern', 'postmodern'
];

// The live MCQ questions of each age, from the registry and the question files.
// Returns [{ slug, total }] in registry order (one per age; total 0 = no live set yet).
function mcqPools(root, tradition) {
  const spec = JSON.parse(fs.readFileSync(path.join(root, '_data', 'mcqSpec.json'), 'utf8'));
  const qdir = path.join(root, 'assets', 'questions');
  // One series at a time. British = no "tradition", or "british". World Literature = "world" (owner,
  // 2026-12-04: "dashboard level me bhi World Literature add kar do") and it has its own level, its own
  // file and its own ladder; its answers never enter the British pool. The American ("american", owner
  // 2026-11-23), Indian English ("indian", 2026-11-24) and Literary Criticism series have no level yet.
  const want = tradition || 'british';
  return (spec.ages || []).filter(function (age) {
    const t = age.tradition || 'british';
    return t === want;
  }).map(function (age) {
    let total = 0;
    const ids = {};
    const liveSets = [];                                        // what went into `total`, set by set (see below)
    (age.sets || []).forEach(function (set) {
      if (!set.live) return;                                    // only live sets count
      const setId = age.slug + '-set-' + set.n;
      if (set.access) {                                         // login set: no file in the repo; count from the registry
        const n = (set.count | 0) * (set.levels || []).length;  // (the load tool checks each level has exactly `count` questions)
        total += n;
        liveSets.push({ id: setId, access: 'login', count: n });
        return;
      }
      const before = total;
      (set.levels || []).forEach(function (lvl) {
        const f = path.join(qdir, setId + '-' + lvl + '.json');
        if (!fs.existsSync(f)) throw new Error('[syllabus] live MCQ set file missing: ' + path.relative(root, f));
        const d = JSON.parse(fs.readFileSync(f, 'utf8'));
        (d.questions || []).forEach(function (q) {
          const ok = new RegExp('^' + age.slug.replace(/[-]/g, '\\-') + '-set-' + set.n + '-[emh]-\\d+$').test(String(q.id || ''));
          if (!ok) throw new Error('[syllabus] MCQ id "' + q.id + '" does not look like ' + setId + '-<e|m|h>-NN');
          if (ids[q.id]) throw new Error('[syllabus] MCQ id used twice: ' + q.id);
          ids[q.id] = 1;
          total++;
        });
      });
      liveSets.push({ id: setId, access: 'free', count: total - before });
    });
    return { slug: age.slug, total: total, liveSets: liveSets };
  });
}

/* ------------------------------------------------------------
   World Literature (owner, 2026-12-04). Same model, second journey.

   The 14 regions of /world-literature/, each worth an equal share (100 / 14).
   A region is "cleared" on the same two gates as a British age: 60% of its
   questions answered and 60% of those right, by the latest answer.

   What is DIFFERENT, and why it is not a new model:
     - A region has NO Daily bank, so `dailyTotal` is 0 and there is no id
       prefix. The pool is only its live MCQ sets. `prefix` is left out, so the
       dashboard registers no Daily key for it (a Daily id can never carry a
       hyphen in its first part anyway).
     - A region's MCQ slug IS its own slug, so an id like
       `greek-literature-set-3-m-07` is matched by the dashboard's existing MCQ
       rule with no change.

   Nothing is promised that does not exist: with no live set a region's total is
   0, and the dashboard shows the World level card only once the pool is real.
   Because `applyLiveCatalog` adds any live set of a known `mcqSlug`, the card
   appears the moment the owner marks the first World set Live, with no rebuild.
   ------------------------------------------------------------ */
function buildWorld(root) {
  const mcq = mcqPools(root, 'world');
  const regions = require(path.join(root, '_data', 'worldLiterature.js'));
  if (mcq.length !== regions.length) {
    throw new Error('[syllabus] the MCQ registry has ' + mcq.length + ' World Literature hubs but the registry has ' +
      regions.length + ' regions — the two must stay in step (CLAUDE.md, section 3)');
  }
  const byRegion = {};
  regions.forEach(function (r) { byRegion[r.slug] = r; });
  const ages = mcq.map(function (m) {
    const r = byRegion[m.slug];
    if (!r) throw new Error('[syllabus] World Literature hub "' + m.slug + '" is not a region of _data/worldLiterature.js');
    return {
      slug: m.slug, name: r.name,
      dailyTotal: 0, mcqSlug: m.slug, mcqTotal: m.total,
      liveSets: m.liveSets || [],
      total: m.total
    };
  });
  const out = {
    journey: 'world',
    name: 'World Literature',
    unit: 'region',                                    // the dashboard's wording: "region" / "regions"
    unitPlural: 'regions',
    coverGate: 0.6,
    accGate: 0.6,
    ladder: ['Beginner', 'Reader', 'Scholar', 'Critic', 'Master'],
    ages: ages
  };
  fs.writeFileSync(path.join(root, 'assets', 'syllabus-world.json'), JSON.stringify(out, null, 2) + '\n');
  return {
    regions: ages.length,
    mcq: ages.reduce(function (n, a) { return n + a.mcqTotal; }, 0),
    open: ages.filter(function (a) { return a.mcqTotal > 0; }).map(function (a) { return a.slug + ' (' + a.mcqTotal + ')'; })
  };
}

module.exports = function buildSyllabus(root) {
  const dir = path.join(root, 'assets', 'instant');
  const mcq = mcqPools(root, 'british');
  if (mcq.length !== ORDER.length) {
    throw new Error('[syllabus] the MCQ registry has ' + mcq.length + ' ages but the Daily list has ' + ORDER.length +
      ' — the two lists must stay in step (CLAUDE.md, section 3)');
  }
  const ages = ORDER.map(function (slug, idx) {
    const prefixes = {};
    let total = 0, name = slug;
    ['easy', 'hard'].forEach(function (lvl) {
      const f = path.join(dir, slug + '-' + lvl + '.json');       // the Age bank only, never -literature
      if (!fs.existsSync(f)) return;
      const d = JSON.parse(fs.readFileSync(f, 'utf8'));
      if (d.period) name = d.period;
      (d.questions || []).forEach(function (q) {
        total++;
        const m = /^([a-z]+)-/.exec(String(q.id || ''));
        if (m) prefixes[m[1]] = 1;
      });
    });
    const pref = Object.keys(prefixes);
    if (!total) throw new Error('[syllabus] no questions found for age "' + slug + '"');
    if (pref.length !== 1) {
      throw new Error('[syllabus] age "' + slug + '" must share one id prefix, found: ' + JSON.stringify(pref));
    }
    // total = the whole pool the dashboard measures (Daily + live MCQ).
    return {
      slug: slug, name: name, prefix: pref[0],
      dailyTotal: total, mcqSlug: mcq[idx].slug, mcqTotal: mcq[idx].total,
      /* Which MCQ sets that count is made of. The dashboard re-does this sum against the LIVE
         paper catalog (rule 17): a login set published self-serve is added, one hidden as Draft
         is taken out, so the pool follows the site with no rebuild. Free sets are files and
         always count. */
      liveSets: mcq[idx].liveSets || [],
      total: total + mcq[idx].total
    };
  });

  // Prefixes must be unique across ages, or an attempt could count twice.
  const seen = {};
  ages.forEach(function (a) {
    if (seen[a.prefix]) throw new Error('[syllabus] prefix "' + a.prefix + '" used by two ages');
    seen[a.prefix] = 1;
  });

  const out = {
    journey: 'british',
    name: 'British Literature',
    coverGate: 0.6,                                    // must answer 60% of an age's questions
    accGate: 0.6,                                      // ...and get 60% of those right (latest answer)
    ladder: ['Beginner', 'Reader', 'Scholar', 'Critic', 'Master'],
    ages: ages
  };
  fs.writeFileSync(path.join(root, 'assets', 'syllabus-british.json'), JSON.stringify(out, null, 2) + '\n');
  const world = buildWorld(root);
  return {
    world: world,
    ages: ages.length,
    questions: ages.reduce(function (n, a) { return n + a.dailyTotal; }, 0),
    mcq: ages.reduce(function (n, a) { return n + a.mcqTotal; }, 0),
    mcqAges: ages.filter(function (a) { return a.mcqTotal > 0; }).map(function (a) { return a.slug + '<-' + a.mcqSlug + ' (' + a.mcqTotal + ')'; })
  };
};
