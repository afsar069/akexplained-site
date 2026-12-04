#!/usr/bin/env node
/* Writes the World Literature MCQ series into _data/mcqSpec.json (owner, 2026-12-04: "topic cards ke
   andar ke sets ... poora plan ab"). The plan itself is tools/world-literature-mcq-plan.js; this file
   only turns it into registry entries, one per region hub, all with "tradition": "world".
   Safe to run again: it removes the "world" entries and writes them fresh. Nothing is invented: every
   set title is the plan's, every "covers" line is made of that block's own card titles.
   Usage: node tools/build-world-literature-registry.js          (writes _data/mcqSpec.json)
          node tools/build-world-literature-registry.js --check  (says whether the file is up to date)
          node tools/build-world-literature-registry.js --slugs  (prints the hub slugs for assets/mcq.js) */
const fs = require("fs");
const path = require("path");
const plan = require("./world-literature-mcq-plan.js");
const root = plan.root;
const SPEC = path.join(root, "_data", "mcqSpec.json");
const spec = JSON.parse(fs.readFileSync(SPEC, "utf8"));
const TRADITION = "world";
const SERIES_NAME = "World Literature";

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const words = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : ""));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* Region cards keep their own painted pictures where they have one; the plain tinted panel is a
   finished look for the rest (rule 3). The hub needs an image, so it takes the region card's. */
const PALETTE = ["#3F5165", "#7A5C3E", "#6B5A2E", "#5B4B6E", "#3E6258", "#7A4A4A", "#4A5E7A", "#6E5A3F"];

/* Is this FREE set already on the website? A free set is a public question file, one per level
   (rule 25), and _data/mcqAges.js opens it as soon as those files are there. The hub's own line
   must say the same, so it is read from the files and never typed. */
const liveFree = (setId, levels) => levels.length > 0 && levels.every((l) =>
  fs.existsSync(path.join(root, "assets", "questions", setId + "-" + l + ".json")));

const out = plan.hubs.map((h, hi) => {
  const r = h.region;
  /* The topic filter needs at least two values to be worth showing. A region's blocks are the
     natural values: one per set that covers a block of cards. */
  const blocks = h.sets.filter((s) => !s.whole);
  const topicsOn = blocks.length > 1;
  const topicKey = (s) => h.slug + "-part-" + (s.n - 1);
  const sets = h.sets.map((s) => {
    const names = s.cards.map((c) => c.title);
    const covers = s.whole
      ? "a review across the whole region: all " + h.count + " cards"
      : (names.length <= 5 ? names.map(esc).join("; ") : names.slice(0, 5).map(esc).join("; ") + "; and " + (names.length - 5) + " more");
    return {
      n: s.n, title: s.title,
      meta: s.count + " questions at each level &middot; " + covers,
      topics: topicsOn ? (s.whole ? blocks.map(topicKey) : [topicKey(s)]) : [],
      levels: s.levels, count: s.count, titleCase: s.title,
      lede: cap(words(s.count)) + " questions at each level on: " + s.title + ".",
    };
  });
  const nSets = sets.length;
  const nLive = sets.filter((s) => liveFree(h.slug + "-set-" + s.n, s.levels)).length;
  const first = cap(words(nSets)) + " sets planned" + (nLive ? ", " + words(nLive) + " open now" : ", questions coming soon");
  const years = h.count + " cards";
  return {
    slug: h.slug,
    name: h.name,
    years,
    article: r.chapters[0].slug,                      /* only a fallback; notesHref is what is used */
    notesName: SERIES_NAME + ": " + h.name,
    color: PALETTE[hi % PALETTE.length],
    image: r.picture ? r.picture.src : "/assets/world-literature/" + h.slug + ".webp",
    tradition: TRADITION,
    eyebrow: SERIES_NAME,
    noun: "region",
    notesHref: r.href,
    notesSub: "The cards of this region",
    sets,
    hub: {
      title: h.name + " MCQ Practice (" + SERIES_NAME + ") | AK Explained",
      description: SERIES_NAME + " MCQ practice: " + h.name + ". " + cap(words(nSets)) + " sets are planned. " +
        (nLive ? cap(words(nLive)) + " of them " + (nLive === 1 ? "is" : "are") + " open now, with the reason for every answer."
               : "The questions are being written; the region's own cards list what each set covers."),
      ogTitle: h.name + " MCQ Practice — AK Explained",
      ogDescription: "MCQ practice for " + SERIES_NAME + ": " + h.name + ". " + (nLive
        ? cap(words(nLive)) + " set" + (nLive === 1 ? " is" : "s are") + " open now; every answer carries its reason."
        : "The questions are being written; read the region's cards in the meantime."),
      heroSub: years + " &middot; " + first,
    },
    topics: topicsOn ? blocks.map((s) => ({ value: topicKey(s), label: s.title })) : [],
  };
});

if (process.argv[2] === "--slugs") { console.log(out.map((e) => "    '" + e.slug + "'").join(",\n")); process.exit(0); }
/* Replace each world entry WHERE IT ALREADY SITS, and append only the ones that are new. The criticism
   builder moves its own five traditions to the end of the list, so an "append everything" rewrite here
   would fight it: run either tool and the other one's --check would fail for no real reason. */
const next = JSON.parse(JSON.stringify(spec));
const bySlug = {};
out.forEach((e) => { bySlug[e.slug] = e; });
const placed = {};
next.ages = next.ages.map((a) => {
  if (a.tradition !== TRADITION) return a;
  if (!bySlug[a.slug]) return null;                 /* a region that is gone from the plan */
  placed[a.slug] = 1;
  return bySlug[a.slug];
}).filter(Boolean).concat(out.filter((e) => !placed[e.slug]));
const text = JSON.stringify(next, null, 2) + "\n";
if (process.argv[2] === "--check") {
  const same = text === fs.readFileSync(SPEC, "utf8");
  console.log(same ? "mcqSpec.json is up to date (" + out.length + " World Literature hubs)."
                   : "mcqSpec.json is OUT OF DATE: run node tools/build-world-literature-registry.js");
  process.exit(same ? 0 : 1);
}
fs.writeFileSync(SPEC, text);
console.log("Wrote " + out.length + " hubs, " + out.reduce((n, e) => n + e.sets.length, 0) + " sets.");
