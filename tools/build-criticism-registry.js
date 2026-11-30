#!/usr/bin/env node
/* Writes the Literary Criticism MCQ series into _data/mcqSpec.json (owner, 2026-11-30: "in sabke alag cards bnao mcqs hub me,
   or fir en ages ko isi trah plan karo jese american british or indian english ko plan kiya hai").
   The plan itself is tools/criticism-mcq-plan.js (docs/literary-criticism-mcq-plan.md); this file only turns it into registry
   entries, one per hub, with a "tradition" per section: history, theory, cultural-studies, indian-poetics, key-terms.
   Safe to run again: it removes the entries of these five traditions and writes them fresh. Nothing is invented: every set
   title is the plan's, every "covers" line is the article's own sub-headings, a part with no article has no sets yet.
   Usage: node tools/build-criticism-registry.js          (writes _data/mcqSpec.json)
          node tools/build-criticism-registry.js --check  (says whether the file is up to date) */
const fs = require("fs");
const path = require("path");
const plan = require("./criticism-mcq-plan.js");
const root = plan.root;
const SPEC = path.join(root, "_data", "mcqSpec.json");
const spec = JSON.parse(fs.readFileSync(SPEC, "utf8"));

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const words = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : ""));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const quiet = (f) => { const l = console.log; console.log = () => {}; try { return f(); } finally { console.log = l; } };
const arr = (m) => (Array.isArray(m) ? m : m.parts || m.series || m);

const PALETTE = ["#3F5165", "#7A5C3E", "#6B5A2E", "#5B4B6E", "#3E6258", "#7A4A4A", "#4A5E7A", "#6E5A3F"];
const SERIES = {
  history: { name: "History of Literary Criticism", noun: "period", palette: 1 },
  theory: { name: "Literary Theory", noun: "part", palette: 3 },
  "cultural-studies": { name: "Cultural Studies", noun: "part", palette: 4 },
  "indian-poetics": { name: "Indian Poetics", noun: "part", palette: 0 },
  "key-terms": { name: "Key Terms & Concepts", noun: "part", palette: 2 },
};
const REG = {
  theory: arr(quiet(() => require(path.join(root, "_data", "literaryTheory.js")))),
  "cultural-studies": arr(quiet(() => require(path.join(root, "_data", "culturalStudies.js")))),
  "indian-poetics": arr(quiet(() => require(path.join(root, "_data", "indianPoetics.js")))),
  "key-terms": arr(quiet(() => require(path.join(root, "_data", "keyTerms.js")))),
};
const history = require(path.join(root, "_data", "criticismHistory.json"));

function frontMatter(slug, key) {
  const f = path.join(root, "notes", slug, "index.md");
  if (!fs.existsSync(f)) return "";
  const m = fs.readFileSync(f, "utf8").match(new RegExp("^" + key + ":\\s*(.+)$", "m"));
  return m ? m[1].replace(/^["']|["']$/g, "").trim() : "";
}
const periodText = (p) => p.replace(/(\d)-(\d)/g, "$1 to $2").replace(/BCE-/g, "BCE to ");

const out = [];
plan.SECTIONS.forEach((sec) => {
  const S = SERIES[sec.id];
  sec.hubs.forEach((hub, hi) => {
    const part = sec.id === "history" ? null : REG[sec.id][hi];
    const h = sec.id === "history" ? history[hi] : null;
    const chapters = hub.chapters;
    const nCh = chapters.length;
    const years = sec.id === "history" ? periodText(frontMatter("literary-criticism-" + h.slug, "period") || "") : nCh + " chapter" + (nCh === 1 ? "" : "s");
    const image = sec.id === "history" ? "/assets/literary-criticism/" + h.slug + ".webp" : part.picture.src;
    const notesHref = sec.id === "history" ? "/notes/literary-criticism-" + h.slug + "/" : part.href;
    const topicsOn = chapters.filter((c) => (c.sets || []).length).length > 1;   // a topic filter only helps when two chapters have sets
    const sets = [];
    const add = (k, title, meta, topics, levels, count) => sets.push({ n: k, title, meta, topics, levels, count, titleCase: title,
      lede: cap(words(count)) + " questions at each level on: " + title + "." });
    if (hub.whole) {
      const w = hub.whole;
      add(w.k, "Across the whole part",
        "50 questions at each level &middot; " + (w.ready ? "a review across the whole part: " + w.names.map(esc).join(", ")
          : "planned when every chapter of this part has an article"),
        chapters.map((c) => c.slug), ["easy", "medium"], 50);
    }
    chapters.forEach((c) => (c.sets || []).forEach((s) => {
      let covers;
      if (s.nc) covers = "New Criticism and Russian Formalism side by side";
      else {
        const t = [];
        s.u.forEach(([a, b]) => { for (let i = a; i <= b; i++) t.push(c.units[i - 1].title); });
        covers = t.length <= 5 ? t.map(esc).join("; ") : t.slice(0, 5).map(esc).join("; ") + "; and " + (t.length - 5) + " more";
      }
      add(s.k, s.t, (s.n || 50) + " questions at each level &middot; " + (nCh > 1 ? esc(c.title) + " &middot; " : "") + covers,
        topicsOn ? [c.slug] : [], s.levels, s.n || 50);
    }));
    const slug = sec.id + "-" + (sec.id === "history" ? h.slug : part.slug);
    const name = sec.id === "history" ? h.title : part.name;
    const nSets = sets.length;
    const first = nSets ? cap(words(nSets)) + " set" + (nSets === 1 ? "" : "s") + " planned, questions coming soon" : "questions coming soon";
    const entry = {
      slug, name, years, article: sec.id === "history" ? "literary-criticism-" + h.slug : chapters[0].slug,
      notesName: sec.id === "history" ? (frontMatter("literary-criticism-" + h.slug, "title") || name) : S.name + ": " + name,
      color: PALETTE[(hi + S.palette) % PALETTE.length], image, tradition: sec.id,
      eyebrow: S.name, noun: S.noun, notesHref,
      notesSub: sec.id === "history" ? "The notes behind this hub" : "The chapters of this part",
      sets,
      hub: {
        title: name + " MCQ Practice (" + S.name + ") | AK Explained",
        description: S.name + " MCQ practice: " + name + ". " + (nSets ? cap(words(nSets)) + " set" + (nSets === 1 ? " is" : "s are") + " planned. " : "") +
          "The questions are being written; the notes are ready to read.",
        ogTitle: name + " MCQ Practice — AK Explained",
        ogDescription: "MCQ practice for " + S.name + ": " + name + ". The questions are being written; read the notes in the meantime.",
        heroSub: years + " &middot; " + first,
      },
      topics: topicsOn ? chapters.filter((c) => (c.sets || []).length).map((c) => ({ value: c.slug, label: c.title })) : [],
    };
    if (!nSets) entry.hub.description = S.name + " MCQ practice: " + name + ". No sets are planned yet: they are planned chapter by chapter, as each chapter's article is published. The notes are ready to read.";
    out.push(entry);
  });
});

if (process.argv[2] === "--slugs") { console.log(out.map((e) => "    '" + e.slug + "'").join(",\n")); process.exit(0); }
const TRAD = Object.keys(SERIES);
const next = JSON.parse(JSON.stringify(spec));
next.ages = next.ages.filter((a) => TRAD.indexOf(a.tradition) < 0).concat(out);
const text = JSON.stringify(next, null, 2) + "\n";
if (process.argv[2] === "--check") {
  const same = text === fs.readFileSync(SPEC, "utf8");
  console.log(same ? "mcqSpec.json is up to date (" + out.length + " criticism hubs)." : "mcqSpec.json is OUT OF DATE: run node tools/build-criticism-registry.js");
  process.exit(same ? 0 : 1);
}
fs.writeFileSync(SPEC, text);
console.log("Wrote " + out.length + " hubs, " + out.reduce((n, e) => n + e.sets.length, 0) + " sets.");
