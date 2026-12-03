/* UGC NET English (Paper 2) mock tests — the 60 slots on /exams/net/mock-tests/.
   ---------------------------------------------------------------------------------------------
   Owner, 2026-12-02: "mock tests paper 1 and two free and paid dono bnane hai", in the site's own
   shape (the UP PGT mock tests, CLAUDE.md rule 3 and rule 17).

   Tests 1..FREE_MAX are FREE slots: the questions are a public file
   assets/questions/ugc-net-english-mock-test-N.json. There is no registry line — a slot is free and
   open the moment its file is in the repo (the free upload engine writes it and Cloudflare rebuilds,
   like the free Paper 1 PYQs, rule 18). Until then the slot says "Coming soon" and nothing is
   invented about it.

   Every other slot (FREE_MAX+1 .. TOTAL) is a PAID slot and is self-serve-published (rule 17): its
   questions are rows in Supabase (public.mcq_papers, `ugc-net-english-mock-test-N`), and whether it
   is open is decided by the LIVE public.paper_catalog when the page is viewed, not by the build:
     - the hub card flips between "Coming soon" and lock/Start (assets/paper-list.js, slot mode),
     - the pre-built test + review page opens only for a live row (assets/cbt.js, data-catalog-check),
       else "This test is not open yet".

   `live` and `questionCount` here are only the BUILD-TIME picture (the free files on disk plus the
   live rows of _data/paperCatalog.json): they make the static fallback cards, the sitemap lines and
   the counts on /quizzes/mock-tests/. No count is ever typed here. */

const fs = require("fs");
const path = require("path");
const catalog = require("./paperCatalog.json");

const TOTAL = 60;
const FREE_MAX = 2;                                   // owner, 2026-12-02: the first two tests are free
const PREFIX = "ugc-net-english-mock-test-";
const BASE = "/exams/net/mock-tests/";
const EXAM_ID = "ugc-net";

if (!catalog || !Array.isArray(catalog.papers)) {
  throw new Error("[netMockTests] _data/paperCatalog.json is missing or damaged. " +
    "Rebuild it with tools/sync_catalog.py --from <rows.json>.");
}

const liveRows = {};
catalog.papers.forEach(function (p) {
  if (p.status === "live" && String(p.setId).indexOf(PREFIX) === 0) liveRows[p.setId] = p;
});

/* A free slot's question file, read from disk. The build STOPS on a file that could not be scored,
   the same way the free Paper 1 PYQs do (rule 18), so a broken file is never published as a test. */
function freeFile(setId) {
  const rel = "assets/questions/" + setId + ".json";
  const full = path.join(__dirname, "..", "assets", "questions", setId + ".json");
  if (!fs.existsSync(full)) return null;
  const data = JSON.parse(fs.readFileSync(full, "utf8"));
  if (data.setId !== setId) {
    throw new Error(rel + ': setId "' + data.setId + '" must equal the file name "' + setId + '"');
  }
  if (!Array.isArray(data.questions) || !data.questions.length) throw new Error(rel + ": no questions");
  data.questions.forEach(function (q, i) {
    const w = rel + " question " + (q.questionNumber || i + 1);
    if (!Array.isArray(q.options) || q.options.length !== 4) throw new Error(w + ": needs exactly 4 options");
    if (!Number.isInteger(q.correct_option_id) || q.correct_option_id < 0 || q.correct_option_id > 3) {
      throw new Error(w + ": correct_option_id must be one option, 0 to 3");
    }
  });
  return { count: data.questions.length, title: String(data.title || "") };
}

const tests = Array.from({ length: TOTAL }, function (_, index) {
  const number = index + 1;
  const setId = PREFIX + number;
  const freeSlot = number <= FREE_MAX;
  const file = freeSlot ? freeFile(setId) : null;
  const row = freeSlot ? null : liveRows[setId];
  return {
    number: number,
    label: String(number).padStart(2, "0"),
    setId: setId,
    access: freeSlot ? "free" : "paid",          // what the slot is FOR; a free slot with no file is not open yet
    live: freeSlot ? !!file : !!row,
    questionCount: file ? file.count : (row ? row.questionCount : null),
    url: BASE + "test-" + number + "/",
    reviewUrl: BASE + "test-" + number + "/review/",
  };
});

module.exports = {
  total: TOTAL,
  freeMax: FREE_MAX,
  prefix: PREFIX,
  base: BASE,
  examId: EXAM_ID,
  kind: "mock-test",
  tests: tests,
  freeTests: tests.filter(function (t) { return t.access === "free"; }),
  paidTests: tests.filter(function (t) { return t.access === "paid"; }),
  liveTests: tests.filter(function (t) { return t.live; }),
};
