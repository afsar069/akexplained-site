// UGC NET Paper 1 (General Paper) PYQs, free and no login (owner, 2026-11-30). OLDEST first.
// Same idea as _data/netPyqPapers.js (English Paper 2), kept apart so the English hub is untouched.
// _data/netPaper1Pyqs.json lists each paper (slug, year, month, question file); the title, session and
// question count are read from the file itself. The build stops if a file is missing or a question
// is not scoreable (exactly four options and one right option, 0 to 3).
const fs = require("fs");
const path = require("path");
const MONTHS = ["January", "February", "March", "April", "May", "June", "July",
  "August", "September", "October", "November", "December"];
const BASE = "/exams/net/paper-1-pyqs/";

module.exports = function () {
  const root = path.join(__dirname, "..");
  const slugs = new Set();
  const papers = require("./netPaper1Pyqs.json").map(function (entry) {
    const where = "_data/netPaper1Pyqs.json (" + (entry.slug || "an entry without a slug") + ")";
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(entry.slug || "")) throw new Error(where + ": slug must be lower-case letters, digits and hyphens");
    if (slugs.has(entry.slug)) throw new Error(where + ": slug is used twice");
    slugs.add(entry.slug);
    if (!Number.isInteger(entry.year) || !Number.isInteger(entry.month) || entry.month < 1 || entry.month > 12) {
      throw new Error(where + ": year and month must be whole numbers (month 1 to 12)");
    }
    const rel = "assets/questions/" + entry.file + ".json";
    const abs = path.join(root, rel);
    if (!fs.existsSync(abs)) throw new Error(where + ": the question file " + rel + " is missing");
    const data = JSON.parse(fs.readFileSync(abs, "utf8"));
    if (data.setId !== entry.file) throw new Error(rel + ": setId \"" + data.setId + "\" must equal the file name \"" + entry.file + "\"");
    ["title", "paper", "session", "setName", "ageName"].forEach(function (k) {
      if (!data[k]) throw new Error(rel + ": the file has no \"" + k + "\"");
    });
    if (!Array.isArray(data.questions) || !data.questions.length) throw new Error(rel + ": no questions");
    data.questions.forEach(function (q, i) {
      const w = rel + " question " + (q.questionNumber || i + 1);
      if (!Array.isArray(q.options) || q.options.length !== 4) throw new Error(w + ": needs exactly 4 options");
      if (!Number.isInteger(q.correct_option_id) || q.correct_option_id < 0 || q.correct_option_id > 3) {
        throw new Error(w + ": correct_option_id must be one option, 0 to 3");
      }
    });
    return {
      slug: entry.slug, year: entry.year, month: entry.month, monthName: MONTHS[entry.month - 1],
      setId: data.setId, title: data.title, paper: data.paper, session: data.session,
      count: data.questions.length, access: "free", live: true,
      href: BASE + entry.slug + "/", reviewHref: BASE + entry.slug + "/review/",
    };
  });
  papers.sort(function (a, b) { return a.year - b.year || a.month - b.month || a.slug.localeCompare(b.slug); });
  return papers;
};
