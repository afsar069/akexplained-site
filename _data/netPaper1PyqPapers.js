// UGC NET Paper 1 (General Paper) PYQs that are FREE and need no login. OLDEST first (CLAUDE.md rule 18).
// Same idea as _data/netPyqPapers.js (English Paper 2), kept apart so the English hub is untouched.
//
// Since 2026-12-03 there is NO registry line to write: every public file assets/questions/ugc-net-paper-1-<year>-<mon>[-<label>].json
// is a free paper (owner: "free aur login dono engine"; the free upload page /admin/upload-paper1-free/ writes exactly such a file,
// like the free MCQ engine, rule 25). The set id carries the year, the month (jan..dec) and an optional label (shift-1, set-w, ...);
// the page address is <year>-<monthname>[-<label>] (so ugc-net-paper-1-2004-dec is /exams/net/paper-1-pyqs/2004-december/, as before).
// The title, session and question count are read from the file. The build STOPS with a plain message if a file is not scoreable
// (exactly four options and one right option, 0 to 3). Questions need NO topic tag here (the taxonomy has no Paper 1 topics, rule 11).
// LOGIN Paper 1 papers are not here: their questions are only in mcq_papers (rule 15) and they open from one page by ?id= (rule 18).
const fs = require("fs");
const path = require("path");
const MONTHS = ["January", "February", "March", "April", "May", "June", "July",
  "August", "September", "October", "November", "December"];
const MON3 = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const BASE = "/exams/net/paper-1-pyqs/";
const SET_ID = /^ugc-net-paper-1-(\d{4})-(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)(?:-([a-z0-9]+(?:-[a-z0-9]+)*))?$/;

module.exports = function () {
  const root = path.join(__dirname, "..");
  const dir = path.join(root, "assets", "questions");
  // Only the year papers (ugc-net-paper-1-<year>-...). The Paper 1 MCQ sets share the prefix but end in
  // "-<unit>-set-<n>" (no year); they are a different series (_data/netPaper1Mcq.js), so they are left out here.
  const files = fs.readdirSync(dir).filter(function (f) { return /^ugc-net-paper-1-\d{4}-.*\.json$/.test(f); }).sort();
  const slugs = new Set();
  const papers = files.map(function (file) {
    const setId = file.replace(/\.json$/, "");
    const rel = "assets/questions/" + file;
    const m = SET_ID.exec(setId);
    if (!m) throw new Error(rel + ": the file name must look like ugc-net-paper-1-<year>-<jan..dec>[-<label>].json (for example ugc-net-paper-1-2019-jun-shift-1.json)");
    const year = parseInt(m[1], 10);
    const month = MON3.indexOf(m[2]) + 1;
    const variantSlug = m[3] || "";
    const data = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
    if (data.setId !== setId) throw new Error(rel + ": setId \"" + data.setId + "\" must equal the file name \"" + setId + "\"");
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
    const slug = year + "-" + MONTHS[month - 1].toLowerCase() + (variantSlug ? "-" + variantSlug : "");
    if (slugs.has(slug)) throw new Error(rel + ": the page address " + slug + " is used twice");
    slugs.add(slug);
    return {
      slug: slug, year: year, month: month, monthName: MONTHS[month - 1], variant: String(data.variant || ""),
      variantSlug: variantSlug, setId: setId, title: data.title, paper: data.paper, session: data.session,
      count: data.questions.length, access: "free", live: true,
      href: BASE + slug + "/", reviewHref: BASE + slug + "/review/",
    };
  });
  papers.sort(function (a, b) { return a.year - b.year || a.month - b.month || a.slug.localeCompare(b.slug); });
  return papers;
};
