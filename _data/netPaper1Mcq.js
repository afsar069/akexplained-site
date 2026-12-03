// UGC NET Paper 1 (General Paper) MCQ practice sets, by unit (CLAUDE.md rule 18; owner, 2026-12-03:
// "paper 1 mcq paid or free engine banana hai ... net ki first unit se, research aptitude se").
//
// The General Paper has ten official units. This file lists all ten (so the hub is a complete scaffold:
// a unit with no set yet simply says "coming soon"), and discovers the FREE sets from the public files
// assets/questions/ugc-net-paper-1-<unit-slug>-set-<n>.json — like the free Paper 1 PYQs (netPaper1PyqPapers.js),
// there is NO registry line to write for a free set. PAID sets have no file and no line: their questions are
// rows of public.mcq_papers and they join the hub from the LIVE paper catalog in the browser (assets/net-paper1-mcq-live.js),
// opening on the one page /exams/net/paper-1-mcqs/set/?id=<set id>. Questions need NO topic tag (the taxonomy has no
// Paper 1 topics, rule 11; the database allows any ugc-net-paper-1-* set to be untagged).
//
// A set id is ugc-net-paper-1-<unit-slug>-set-<n>. The free page address is /exams/net/paper-1-mcqs/<unit-slug>-set-<n>/.
const fs = require("fs");
const path = require("path");

const BASE = "/exams/net/paper-1-mcqs/";

// The ten units of the UGC NET General Paper (Paper 1), in the order the Commission lists them.
const UNITS = [
  { slug: "teaching-aptitude", number: 1, name: "Teaching Aptitude", blurb: "The nature, aims and methods of teaching, the learner, and evaluation." },
  { slug: "research-aptitude", number: 2, name: "Research Aptitude", blurb: "Meaning and types of research, methods, steps, thesis writing and research ethics." },
  { slug: "comprehension", number: 3, name: "Comprehension", blurb: "Reading a passage and answering questions on its meaning." },
  { slug: "communication", number: 4, name: "Communication", blurb: "The meaning, types and barriers of communication, and mass media." },
  { slug: "mathematical-reasoning", number: 5, name: "Mathematical Reasoning and Aptitude", blurb: "Number series, letter series, codes and simple reasoning." },
  { slug: "logical-reasoning", number: 6, name: "Logical Reasoning", blurb: "Arguments, syllogisms, analogies, and Indian logic (Pramanas)." },
  { slug: "data-interpretation", number: 7, name: "Data Interpretation", blurb: "Reading tables, graphs and charts, and drawing conclusions from data." },
  { slug: "ict", number: 8, name: "Information and Communication Technology", blurb: "The basics of computers, the internet and ICT in teaching and research." },
  { slug: "people-development-environment", number: 9, name: "People, Development and Environment", blurb: "Development, human needs, pollution, natural hazards and sustainability." },
  { slug: "higher-education-system", number: 10, name: "Higher Education System", blurb: "The history, governance and administration of higher education in India." },
];
const BY_SLUG = {};
UNITS.forEach(function (u) { BY_SLUG[u.slug] = u; });

// A free set file: ugc-net-paper-1-<unit-slug>-set-<n>.json  (the slug must be one of the ten units above).
const SET_ID = new RegExp("^ugc-net-paper-1-(" + UNITS.map(function (u) { return u.slug; }).join("|") + ")-set-(\\d+)$");

module.exports = function () {
  const dir = path.join(__dirname, "..", "assets", "questions");
  const files = fs.readdirSync(dir).filter(function (f) { return /\.json$/.test(f) && SET_ID.test(f.replace(/\.json$/, "")); }).sort();

  const seen = new Set();
  const freeSets = files.map(function (file) {
    const setId = file.replace(/\.json$/, "");
    const rel = "assets/questions/" + file;
    const m = SET_ID.exec(setId);
    const unit = BY_SLUG[m[1]];
    const number = parseInt(m[2], 10);
    const data = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
    if (data.setId !== setId) throw new Error(rel + ": setId \"" + data.setId + "\" must equal the file name \"" + setId + "\"");
    if (!Array.isArray(data.questions) || !data.questions.length) throw new Error(rel + ": no questions");
    data.questions.forEach(function (q, i) {
      const w = rel + " question " + (q.questionNumber || i + 1);
      if (!Array.isArray(q.options) || q.options.length !== 4) throw new Error(w + ": needs exactly 4 options");
      if (!Number.isInteger(q.correct_option_id) || q.correct_option_id < 0 || q.correct_option_id > 3) {
        throw new Error(w + ": correct_option_id must be one option, 0 to 3");
      }
    });
    const slug = unit.slug + "-set-" + number;
    if (seen.has(slug)) throw new Error(rel + ": the page address " + slug + " is used twice");
    seen.add(slug);
    return {
      setId: setId, unitSlug: unit.slug, unit: unit.name, unitNumber: unit.number, number: number,
      title: data.title || ("UGC NET Paper 1 — " + unit.name + " (Set " + number + ")"),
      setName: data.setName || (unit.name + " — Set " + number),
      count: data.questions.length, access: "free", live: true,
      slug: slug, href: BASE + slug + "/", reviewHref: BASE + slug + "/review/",
    };
  });

  // Attach the free sets to their unit, in set-number order.
  const units = UNITS.map(function (u) {
    const sets = freeSets.filter(function (s) { return s.unitSlug === u.slug; })
      .sort(function (a, b) { return a.number - b.number; });
    return Object.assign({}, u, { sets: sets, live: sets.length > 0 });
  });

  return { units: units, freeSets: freeSets };
};
