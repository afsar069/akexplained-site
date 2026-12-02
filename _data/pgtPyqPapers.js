// UP PGT English PYQs (previous-year papers), OLDEST year first (same order as the NET PYQs, CLAUDE.md rules 3 and 23).
// Two kinds of paper, both read here so every page uses one list:
//  - FREE years: _data/pgtPyqs.json lists each (slug, year, question file, how many questions the printed paper had).
//    What the page shows (title, number of questions) is read from the public question file, so nothing is typed twice.
//  - LOGIN (paid) years: no registry line at all. Every other year from firstYear to lastYear in _data/pgtPyqSeries.js
//    is a login slot, made here from the year alone (self-serve, rule 17): its test and review pages are pre-built,
//    its questions are only in mcq_papers (rule 15) and the owner uploads and publishes it with no rebuild.
//    `live` and the question count are the build-time picture from _data/paperCatalog.json; the browser reads the
//    live catalog when a page is opened.
// The build STOPS with a plain message if a listed free file is missing or a question is not scoreable
// (the CBT engine needs exactly four options and one right option, 0 to 3).
const fs = require("fs");
const path = require("path");

const BASE = "/exams/pgt/up-pgt/pyqs/";

module.exports = function () {
  const root = path.join(__dirname, "..");
  const registry = require("./pgtPyqs.json");
  const series = require("./pgtPyqSeries.js");
  const catalog = require("./paperCatalog.json");
  const liveRows = new Map((catalog.papers || []).filter(p => p.status === "live").map(p => [p.setId, p]));
  const slugs = new Set();
  const setIds = new Set();
  const papers = registry.map(function (entry) {
    const where = "_data/pgtPyqs.json (" + (entry.slug || "an entry without a slug") + ")";
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(entry.slug || "")) throw new Error(where + ": slug must be lower-case letters, digits and hyphens");
    if (slugs.has(entry.slug)) throw new Error(where + ": slug is used twice");
    slugs.add(entry.slug);
    if (!Number.isInteger(entry.year)) throw new Error(where + ": year must be a whole number");
    if (entry.access && entry.access !== "free") {
      throw new Error(where + ": this list is for free papers only. A login year needs no line: it comes from _data/pgtPyqSeries.js and is uploaded at /admin/upload-paper/");
    }
    const rel = "assets/questions/" + entry.file + ".json";
    const abs = path.join(root, rel);
    if (!fs.existsSync(abs)) throw new Error(where + ": the question file " + rel + " is missing");
    const data = JSON.parse(fs.readFileSync(abs, "utf8"));
    if (data.setId !== entry.file) throw new Error(rel + ": setId \"" + data.setId + "\" must equal the file name \"" + entry.file + "\"");
    ["title", "session", "setName", "ageName"].forEach(function (k) {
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
    const count = data.questions.length;
    if (setIds.has(data.setId)) throw new Error(where + ": setId is used twice");
    setIds.add(data.setId);
    const printed = entry.printedCount || count;
    if (printed < count) throw new Error(where + ": printedCount is smaller than the number of questions in the file");
    return {
      slug: entry.slug,
      year: entry.year,
      setId: data.setId,
      title: data.title,
      session: data.session,
      count: count,
      access: "free",
      live: true,
      printedCount: printed,
      leftOut: printed - count,
      leftOutNote: entry.leftOutNote || "",   // optional own sentence (simple English) when the reason is not "damaged options"
      href: BASE + entry.slug + "/",
      reviewHref: BASE + entry.slug + "/review/",
    };
  });

  // The login years: every year of the series that is not a free year.
  const freeYears = new Set(papers.map(function (p) { return p.year; }));
  if (!Number.isInteger(series.firstYear) || !Number.isInteger(series.lastYear) || series.firstYear > series.lastYear) {
    throw new Error("_data/pgtPyqSeries.js: firstYear and lastYear must be whole numbers, first not after last");
  }
  for (let year = series.firstYear; year <= series.lastYear; year++) {
    if (freeYears.has(year)) continue;
    const slug = String(year);
    const setId = series.prefix + year;
    if (slugs.has(slug)) throw new Error("_data/pgtPyqs.json: the slug " + slug + " is a login year in _data/pgtPyqSeries.js, so it cannot also be a free paper");
    slugs.add(slug);
    if (fs.existsSync(path.join(root, "assets", "questions", setId + ".json"))) {
      throw new Error("assets/questions/" + setId + ".json: this year is a login year, so its questions must stay out of this public repo (rule 15). Remove the file, or list the year in _data/pgtPyqs.json as a free paper.");
    }
    if (setIds.has(setId)) throw new Error("_data/pgtPyqSeries.js: the set id " + setId + " is used twice");
    setIds.add(setId);
    const row = liveRows.get(setId);
    const count = row ? row.questionCount : 0;   // 0 = not live at build, so no count is printed
    papers.push({
      slug: slug,
      year: year,
      setId: setId,
      title: series.titleBefore + year + series.titleAfter,
      session: slug,
      count: count,
      access: "login",
      live: !!row,
      printedCount: count,
      leftOut: 0,
      leftOutNote: "",
      href: BASE + slug + "/",
      reviewHref: BASE + slug + "/review/",
    });
  }
  papers.sort(function (a, b) { return a.year - b.year || a.slug.localeCompare(b.slug); });
  return papers;
};
