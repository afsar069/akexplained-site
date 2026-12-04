/* Where an uploaded login paper goes — the "Where does it go?" picker on /admin/upload-paper/.
   ---------------------------------------------------------------------------------------------
   The owner picks a destination and a number; the upload page builds the paper's id ITSELF from
   that (never from the file), so a file made with the wrong id cannot land in the wrong place
   (owner, 2026-11-13: "upload hi aisa ho jo galti hi na ho"). Each destination names a page that is
   OPEN on the site, and the build STOPS if that page is missing, so the list never drifts.

   A destination builds the set id like this:
     - needsAge = false : id = prefix + number          (e.g. up-ap-p2-mock-test-5)
     - needsAge = true  : id = <age slug>-set-number     (e.g. elizabethan-set-1)
   examId must be a real public.exams row (null for the English Literature sets). kind is
   'mock-test' or 'mcq-set'. autoPage = true means a new live paper needs no page wiring.
   selfServe = true means more: the series is self-serve-published (CLAUDE.md rule 17), so a paper
   marked Live shows on its page AT ONCE, with no rebuild (UP AP Paper 2 and UP PGT mock tests).
   For the others the id is still made correct here; wiring the page is a separate step.

   needsPaper = true (UGC NET previous-year papers, rule 18): the paper has no number. The owner picks it from
   `papers` (the login PYQs planned in _data/netPyqs.json, each with its set id and its page address) and the id is
   exactly that paper's set id. The page is already built; Live shows it at once (rule 17).

   minNumber / maxNumber: the numbers that have a page. A self-serve series pre-builds its pages
   for a fixed range, so a paper saved outside it could never be opened; the upload page refuses
   such a number and shows numberNote. Both ends are read from the series' own data file, so they
   follow the range by themselves. */

const fs = require("fs");
const path = require("path");
const mcqSpec = require("./mcqSpec.json");

const pgtMockTests = require("./pgtMockTests");
const statePscMockTests = require("./statePscMockTests");
const pgtMcqSeries = require("./pgtMcqSeries");
const netMockTests = require("./netMockTests");
const netPaper1MockTests = require("./netPaper1MockTests");
const pgtMcqDays = require("./pgtMcqDays");
const pgtLoginNumbers = pgtMockTests.filter(function (t) { return t.access === "login"; }).map(function (t) { return t.number; });
const pgtFreeNumbers = pgtMockTests.filter(function (t) { return t.access === "free"; }).map(function (t) { return t.number; });
const apNumbers = statePscMockTests.range.map(function (t) { return t.number; });

/* UP PGT MCQ days: every login day (11 upward) has a page. Days 11 and 12 were loaded into the
   database under their own ids before this series became self-serve, so the id of a day is taken
   from the registry, not guessed: dayIds holds the ones that are not prefix + number. */
const pgtDayNumbers = pgtMcqDays.filter(function (d) { return d.managed; }).map(function (d) { return d.number; });
const pgtDayIds = {};
pgtMcqDays.forEach(function (d) {
  if (d.managed && d.setId !== pgtMcqSeries.prefix + d.number) pgtDayIds[d.number] = d.setId;
});

/* UGC NET previous-year papers that are login papers (no public file, rule 18). The owner picks one by name. */
const netLoginPapers = require("./netPyqPapers")().filter(function (p) { return p.access === "login"; });
/* UP PGT English previous-year papers (rule 23): the owner types the YEAR; the id is up-pgt-english-<year>. Every year of
   _data/pgtPyqSeries.js except the free years has its pages pre-built, so a login paper can be any of those years. */
const pgtPyqSeries = require("./pgtPyqSeries");
/* UGC NET Paper 1 (rule 18): the papers that are ALREADY free public files. A login upload with the same id is refused (rule 15). */
const netPaper1FreeIds = require("./netPaper1PyqPapers")().map(function (p) { return p.setId; });
/* UGC NET Paper 1 MCQ sets (rule 18, owner 2026-12-03): the ten units of the General Paper. The "age" picked on the upload
   page is a unit, whose slug is the full ugc-net-paper-1-<unit> so that <age>-set-N is ugc-net-paper-1-<unit>-set-N. */
const NET_P1_UNITS = require("./netPaper1Mcq")().units.map(function (u) {
  return { slug: "ugc-net-paper-1-" + u.slug, name: u.name };
});
const pgtPyqFreeYears = require("./pgtPyqs.json").map(function (e) { return e.year; }).sort(function (a, b) { return a - b; });

/* The literature MCQ ages, kept in three lists because the site keeps them as three series (/quizzes/mcq/ has
   "British Literature By Age", "American Literature By Age" and "Indian English Literature By Age"). An age in
   the registry that says "tradition": "american" is American, "tradition": "indian" is Indian English; every
   other age is British. */
const CRIT = ["history", "theory", "cultural-studies", "indian-poetics", "key-terms"];   // the Literary Criticism series (owner, 2026-11-30)
const ALL_AGES = (mcqSpec.ages || []).map(function (a) {
  return { slug: a.slug, name: a.name, tradition: a.tradition || "british" };
});
const BRITISH_AGES = ALL_AGES.filter(function (a) { return a.tradition === "british"; });
const AMERICAN_AGES = ALL_AGES.filter(function (a) { return a.tradition === "american"; });
const INDIAN_AGES = ALL_AGES.filter(function (a) { return a.tradition === "indian"; });
const CRIT_AGES = {};
CRIT.forEach(function (t) { CRIT_AGES[t] = ALL_AGES.filter(function (a) { return a.tradition === t; }); });
const WORLD_AGES = ALL_AGES.filter(function (a) { return a.tradition === "world"; });

const DESTINATIONS = [
  {
    id: "up-ap-p2-mock",
    label: "UP Assistant Professor — Paper 2 Mock Test",
    examId: "state-psc",
    kind: "mock-test",
    prefix: "up-ap-p2-mock-test-",
    titleWord: "Mock Test",
    needsAge: false,
    autoPage: true,
    selfServe: true,
    minNumber: Math.min.apply(null, apNumbers),
    maxNumber: Math.max.apply(null, apNumbers),
    pageBase: "/exams/state-psc/up-assistant-professor/paper-2-mock-tests/",
    pageRoute: "test-{n}/",
    pageLevels: ["medium"],
    numberNote: "Pages are ready for Mock Tests " + Math.min.apply(null, apNumbers) + " to " + Math.max.apply(null, apNumbers) +
      ". For a higher number, ask Claude to make more pages first.",
    hub: "exams/state-psc/up-assistant-professor/paper-2-mock-tests/index.njk"
  },
  {
    id: "up-pgt-mock",
    label: "UP PGT English — Mock Test",
    examId: "pgt",
    kind: "mock-test",
    prefix: "up-pgt-mock-test-",
    titleWord: "Mock Test",
    needsAge: false,
    autoPage: true,
    selfServe: true,
    minNumber: Math.min.apply(null, pgtLoginNumbers),
    maxNumber: Math.max.apply(null, pgtLoginNumbers),
    pageBase: "/exams/pgt/up-pgt/mock-tests/",
    pageRoute: "test-{n}/",
    pageLevels: ["medium"],
    numberNote: "Mock Tests " + Math.min.apply(null, pgtFreeNumbers) + " to " + Math.max.apply(null, pgtFreeNumbers) +
      " are the free tests. A login test here must be number " + Math.min.apply(null, pgtLoginNumbers) + " to " +
      Math.max.apply(null, pgtLoginNumbers) + ".",
    hub: "exams/pgt/up-pgt/mock-tests/index.njk"
  },
  {
    id: "up-pgt-day",
    label: "UP PGT English — MCQ Day",
    examId: "pgt",
    kind: "mcq-set",
    prefix: pgtMcqSeries.prefix,
    titleWord: "Day",
    needsAge: false,
    autoPage: true,
    selfServe: true,
    ids: pgtDayIds,
    minNumber: Math.min.apply(null, pgtDayNumbers),
    maxNumber: Math.max.apply(null, pgtDayNumbers),
    pageBase: pgtMcqSeries.base,
    pageRoute: "day-{n}/",
    pageLevels: ["medium"],
    titleNote: "Type the day's topic here, for example \u201cShakespeare 3: Tragedies\u201d. Students see this on the day's card.",
    numberNote: "Days 1 to " + pgtMcqSeries.freeMax + " are the free days. A login day here must be number " +
      Math.min.apply(null, pgtDayNumbers) + " to " + Math.max.apply(null, pgtDayNumbers) + ".",
    hub: "exams/pgt/up-pgt/mcqs/index.njk"
  },
  {
    id: "pgt-pyq",
    label: "UP PGT English \u2014 Previous-year paper",
    examId: "pgt",
    kind: "mcq-set",
    prefix: pgtPyqSeries.prefix,
    titleWord: "Paper",
    isPyq: true,   // a previous-year paper: it may repeat questions of another year (migration 20261202120000)
    titleTemplate: pgtPyqSeries.titleBefore + "{n}" + pgtPyqSeries.titleAfter,
    needsAge: false,
    autoPage: true,
    selfServe: true,
    /* The "number" is the paper's year: no setNumber is saved with it (2003 and 2004 were loaded without one),
       it is not a count, and the free years may not be used (their questions are public files, rule 15). */
    numberLabel: "Year of the paper",
    numberHint: "The year the paper was held, for example 2005. The paper's id is made from it.",
    noSetNumber: true,
    yearFromFile: true,
    blocked: pgtPyqFreeYears,
    minNumber: pgtPyqSeries.firstYear,
    maxNumber: pgtPyqSeries.lastYear,
    pageBase: pgtPyqSeries.base,
    pageRoute: "{n}/",
    pageLevels: ["medium"],
    titleNote: "Filled in from the year. Students see this name on the paper's pages.",
    numberNote: "Pages are ready for the years " + pgtPyqSeries.firstYear + " to " + pgtPyqSeries.lastYear + ". " +
      pgtPyqFreeYears.join(", ") + " are free papers (public files), so they cannot be uploaded here as login papers. " +
      "For another year, ask Claude to change the range first.",
    hub: "exams/pgt/up-pgt/pyqs/index.njk"
  },
  /* UGC NET Paper 1 login papers (owner, 2026-12-03): the owner picks the file, types the YEAR, chooses the SESSION (the month) and may add a
     LABEL (Shift 1, Set W ...). The id is ugc-net-paper-1-<year>-<jan..dec>[-<label>]. The questions need NO topic tags (the taxonomy has
     no Paper 1 topics, rule 11): `untagged`. All login Paper 1 papers open on ONE page, /exams/net/paper-1-pyqs/paper/?id=<id>, which
     is pre-built; a paper marked Live shows on the hub and opens at once, with no rebuild (rule 17). */
  {
    id: "net-paper1",
    label: "UGC NET Paper 1 \u2014 Previous-year paper",
    examId: "ugc-net",
    kind: "mcq-set",
    prefix: "ugc-net-paper-1-",
    titleWord: "Paper",
    needsAge: false,
    autoPage: true,
    selfServe: true,
    isPyq: true,
    paper1: true,
    untagged: true,
    freeIds: netPaper1FreeIds,
    numberLabel: "Year of the paper",
    numberHint: "The year of the exam, for example 2019. Then choose the session below. The paper's id is made from both.",
    noSetNumber: true,
    yearFromFile: true,
    minNumber: 1990,
    maxNumber: 2035,
    pageBase: "/exams/net/paper-1-pyqs/paper/",
    pageLevels: ["medium"],
    titleNote: "Filled in from the year, session and label. Students see this name on the paper's pages.",
    numberNote: "Years 1990 to 2035 can be used. For another year, ask Claude to change the range first.",
    hub: "exams/net/paper-1-pyqs/index.njk"
  },
  /* UGC NET Paper 1 MCQ sets, by unit (owner, 2026-12-03). The owner picks the unit and a set number; the id is
     ugc-net-paper-1-<unit-slug>-set-<n> (needsAge builds <age>-set-<n>, and the "age" slug is the full ugc-net-paper-1-<unit>).
     Questions need NO topic tags (rule 11): untagged. Every paid set opens on ONE pre-built page,
     /exams/net/paper-1-mcqs/set/?id=<id> (dynamicPage), so a set marked Live shows on the hub at once, with no rebuild (rule 17).
     No number range: the page is dynamic, so any set number can open. */
  {
    id: "net-paper1-mcq",
    label: "UGC NET Paper 1 \u2014 MCQ set",
    examId: "ugc-net",
    kind: "mcq-set",
    prefix: null,
    titleWord: "Set",
    needsAge: true,
    ageLabel: "Which unit?",
    ages: NET_P1_UNITS,
    untagged: true,
    autoPage: true,
    selfServe: true,
    dynamicPage: true,
    pageBase: "/exams/net/paper-1-mcqs/set/",
    pageLevels: ["medium"],
    titleNote: "Filled in from the unit and set number. Students see this name on the set's card and page.",
    hub: "exams/net/paper-1-mcqs/index.njk"
  },
  {
    id: "net-pyq",
    label: "UGC NET English \u2014 Previous-year paper",
    examId: "ugc-net",
    kind: "mcq-set",
    prefix: null,
    titleWord: "Paper",
    needsAge: false,
    needsPaper: true,
    isPyq: true,
    papers: netLoginPapers.map(function (p) { return { id: p.setId, title: p.title, path: p.href }; }),
    autoPage: true,
    selfServe: true,
    pageBase: "/exams/net/english-pyqs/",
    pageLevels: ["medium"],
    titleNote: "Filled in from the paper you choose. Students see this name on the paper's pages.",
    hub: "exams/net/english-pyqs/index.njk"
  },
  {
    id: "net-mock",
    label: "UGC NET English \u2014 Mock Test",
    examId: netMockTests.examId,
    kind: netMockTests.kind,
    prefix: netMockTests.prefix,
    titleWord: "Mock Test",
    needsAge: false,
    autoPage: true,
    selfServe: true,
    minNumber: netMockTests.paidTests[0].number,
    maxNumber: netMockTests.paidTests[netMockTests.paidTests.length - 1].number,
    pageBase: netMockTests.base,
    pageRoute: "test-{n}/",
    pageLevels: ["medium"],
    numberNote: "Mock Tests 1 to " + netMockTests.freeMax + " are the free tests. A paid test here must be number " +
      netMockTests.paidTests[0].number + " to " + netMockTests.paidTests[netMockTests.paidTests.length - 1].number + ".",
    hub: "exams/net/mock-tests/index.njk"
  },
  {
    /* UGC NET Paper 1 mock tests (owner, 2026-12-03). The English series above, for the General Paper.
       untagged: Paper 1 questions carry no topicId — the master taxonomy has no Paper 1 topics (rule 11),
       and the database already allows this for every id that starts with ugc-net-paper-1-
       (migration 20261203120000_net_paper_1_untagged.sql), so no new migration was needed. */
    id: "net-paper1-mock",
    label: "UGC NET Paper 1 \u2014 Mock Test",
    examId: netPaper1MockTests.examId,
    kind: netPaper1MockTests.kind,
    prefix: netPaper1MockTests.prefix,
    titleWord: "Mock Test",
    needsAge: false,
    untagged: true,
    autoPage: true,
    selfServe: true,
    minNumber: netPaper1MockTests.paidTests[0].number,
    maxNumber: netPaper1MockTests.paidTests[netPaper1MockTests.paidTests.length - 1].number,
    pageBase: netPaper1MockTests.base,
    pageRoute: "test-{n}/",
    pageLevels: ["medium"],
    numberNote: "Mock Tests 1 to " + netPaper1MockTests.freeMax + " are the free tests. A paid test here must be number " +
      netPaper1MockTests.paidTests[0].number + " to " + netPaper1MockTests.paidTests[netPaper1MockTests.paidTests.length - 1].number + ".",
    hub: "exams/net/paper-1-mock-tests/index.njk"
  },
  {
    id: "lit-mcq",
    label: "British Literature — MCQ set",
    examId: null,
    kind: "mcq-set",
    prefix: null,
    titleWord: "Set",
    needsAge: true,
    autoPage: false,
    usesRegistryPlan: true,
    ages: BRITISH_AGES,
    hub: "quizzes/mcq/british-literature/index.njk"
  },
  /* American Literature MCQ sets (owner, 2026-11-23): the same upload as the British sets, with its own age
     list. The id is <age>-set-N (american-renaissance-set-1) and there is no exam, exactly as for a British
     set. Every American set is already planned in the registry, and its test and review pages are pre-built
     (set-pending-*.njk), so a set marked Live opens at once with no rebuild (CLAUDE.md rule 17). */
  {
    id: "american-mcq",
    label: "American Literature — MCQ set",
    examId: null,
    kind: "mcq-set",
    prefix: null,
    titleWord: "Set",
    needsAge: true,
    autoPage: false,
    usesRegistryPlan: true,
    ages: AMERICAN_AGES,
    hub: "quizzes/mcq/american-literature/index.njk"
  },
  /* Indian English Literature MCQ sets (owner, 2026-11-24): the same upload again, with its own age list (the
     Introduction and the five period articles). The id is <age>-set-N (indian-english-freedom-years-set-1) and
     there is no exam. Every set is already planned in the registry and its pages are pre-built, so a set
     marked Live opens at once with no rebuild (CLAUDE.md rule 17). */
  {
    id: "indian-mcq",
    label: "Indian English Literature — MCQ set",
    examId: null,
    kind: "mcq-set",
    prefix: null,
    titleWord: "Set",
    needsAge: true,
    autoPage: false,
    usesRegistryPlan: true,
    ages: INDIAN_AGES,
    hub: "quizzes/mcq/indian-english-literature/index.njk"
  },
  /* The five Literary Criticism series (owner, 2026-11-30): History of Literary Criticism, Literary Theory, Cultural Studies,
     Indian Poetics, Key Terms & Concepts. Same upload as the literature sets, each with its own list of hubs (the "age" is a
     hub of the series). The id is <hub>-set-N (theory-reader-and-meaning-set-2) and there is no exam. Every planned set already
     has its pages (set-pending-*.njk), so a set marked Live opens with no rebuild (rule 17). */
  {
    id: "history-mcq",
    label: "History of Literary Criticism — MCQ set",
    examId: null,
    kind: "mcq-set",
    prefix: null,
    titleWord: "Set",
    needsAge: true,
    autoPage: false,
    usesRegistryPlan: true,
    ages: CRIT_AGES["history"],
    hub: "quizzes/mcq/criticism-series.njk"
  },
  {
    id: "theory-mcq",
    label: "Literary Theory — MCQ set",
    examId: null,
    kind: "mcq-set",
    prefix: null,
    titleWord: "Set",
    needsAge: true,
    autoPage: false,
    usesRegistryPlan: true,
    ages: CRIT_AGES["theory"],
    hub: "quizzes/mcq/criticism-series.njk"
  },
  {
    id: "cultural-studies-mcq",
    label: "Cultural Studies — MCQ set",
    examId: null,
    kind: "mcq-set",
    prefix: null,
    titleWord: "Set",
    needsAge: true,
    autoPage: false,
    usesRegistryPlan: true,
    ages: CRIT_AGES["cultural-studies"],
    hub: "quizzes/mcq/criticism-series.njk"
  },
  {
    id: "indian-poetics-mcq",
    label: "Indian Poetics — MCQ set",
    examId: null,
    kind: "mcq-set",
    prefix: null,
    titleWord: "Set",
    needsAge: true,
    autoPage: false,
    usesRegistryPlan: true,
    ages: CRIT_AGES["indian-poetics"],
    hub: "quizzes/mcq/criticism-series.njk"
  },
  {
    id: "key-terms-mcq",
    label: "Key Terms & Concepts — MCQ set",
    examId: null,
    kind: "mcq-set",
    prefix: null,
    titleWord: "Set",
    needsAge: true,
    autoPage: false,
    usesRegistryPlan: true,
    ages: CRIT_AGES["key-terms"],
    hub: "quizzes/mcq/criticism-series.njk"
  },
  /* World Literature MCQ sets (owner, 2026-12-04): one hub per region of /world-literature/, the id is
     <region>-set-N (greek-literature-set-3) and there is no exam. Every set is already planned in the
     registry and its pages are pre-built, so a set marked Live opens at once with no rebuild (rule 17).
     Set 1 of every region is free and goes through /admin/upload-mcq/ instead. */
  {
    id: "world-mcq",
    label: "World Literature — MCQ set",
    examId: null,
    kind: "mcq-set",
    prefix: null,
    titleWord: "Set",
    needsAge: true,
    autoPage: false,
    usesRegistryPlan: true,
    ages: WORLD_AGES,
    hub: "quizzes/mcq/criticism-series.njk"
  }
];

/* No planned login PYQ = nothing to pick, so the destination is not offered. */
module.exports = DESTINATIONS.filter(function (d) { return !d.needsPaper || d.papers.length; }).map(function (d) {
  if (!fs.existsSync(path.join(__dirname, "..", d.hub))) {
    throw new Error(
      "[paperDestinations] " + d.label + " is offered on the upload page, but its page " +
      d.hub + " is not in the repo. Open the page first, or remove the destination."
    );
  }
  /* ids is printed on the page as one attribute, so it must be safe inside HTML. */
  d.idsJson = JSON.stringify(d.ids || {});
  return d;
});
