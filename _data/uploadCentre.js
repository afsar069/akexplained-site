// Admin home: the "Upload centre" (owner, 2026-12-03).
//
// Owner's words: "alag alag card chhaiye ... Total MCQs ek jagah ... yahan chose karne ke liye do option
// free or paid, ese hi NET ke liye ... fir PGT fir Up AP ... jese jese target hai vese hi card or unke
// andar option".
//
// ONE place that says, for every target (a series, an exam resource), what the owner can do with a FREE
// file and with a PAID (pass) file. Everything is read from the site's own data, so a number or a range
// here can never drift from the pages (CLAUDE.md rule 2: nothing invented).
//
// An option is one of:
//   { kind: "link",   href, hint }   an upload page that exists today; the button opens it already set up
//   { kind: "claude", hint }         no admin engine yet: Claude adds it (a free file goes into the repo)
//   { kind: "none",   hint }         nothing to upload here (no such version, or the page is not built yet)
//
// The hrefs only carry a preselection (?dest=<id> on /admin/upload-paper/, ?series=<key> on /admin/upload-mcq/).
// The upload pages are still the real gate (database trigger / Edge Function), so a wrong or missing
// parameter can only change what is preselected, never what is allowed.

const spec = require("./mcqSpec.json");
const freeMcqSlots = require("./freeMcqSlots");
const pgtMcqSeries = require("./pgtMcqSeries");
const pgtMockTests = require("./pgtMockTests");
const pgtPyqSeries = require("./pgtPyqSeries");
const pgtPyqFree = require("./pgtPyqs.json");
const statePscMockTests = require("./statePscMockTests");
const netPyqPapers = require("./netPyqPapers")();
const netPaper1Papers = require("./netPaper1PyqPapers")();
const netPaper1Mcq = require("./netPaper1Mcq")();
const netMock = require("./netMockTests");
const netPaper1Mock = require("./netPaper1MockTests");

const link = (href, hint) => ({ kind: "link", href, hint });
const claude = (hint) => ({ kind: "claude", hint });
const none = (hint, short) => ({ kind: "none", hint, short: short || "not available" });

const plural = (n, one, many) => n + " " + (n === 1 ? one : many);

/* ---------- MCQ series (the literature and criticism sets) ---------- */

// key = the registry's "tradition" (none = British); dest = the id in _data/paperDestinations.js
const SERIES = [
  { key: "british", name: "British Literature", dest: "lit-mcq", unit: "age" },
  { key: "american", name: "American Literature", dest: "american-mcq", unit: "age" },
  { key: "indian", name: "Indian English Literature", dest: "indian-mcq", unit: "age" },
  { key: "history", name: "History of Literary Criticism", dest: "history-mcq", unit: "hub" },
  { key: "theory", name: "Literary Theory", dest: "theory-mcq", unit: "hub" },
  { key: "cultural-studies", name: "Cultural Studies", dest: "cultural-studies-mcq", unit: "hub" },
  { key: "indian-poetics", name: "Indian Poetics", dest: "indian-poetics-mcq", unit: "hub" },
  { key: "key-terms", name: "Key Terms & Concepts", dest: "key-terms-mcq", unit: "hub" },
  { key: "world", name: "World Literature", dest: "world-mcq", unit: "region" },
];

function mcqItems() {
  const slots = freeMcqSlots().slots;
  return SERIES.map((s) => {
    const ages = spec.ages.filter((a) => (a.tradition || "british") === s.key);
    const planned = ages.reduce((n, a) => n + (a.sets || []).length, 0);
    const meta = planned
      ? plural(ages.length, s.unit, s.unit + "s") + " · " + plural(planned, "planned set", "planned sets")
      : plural(ages.length, s.unit, s.unit + "s") + " · no sets planned yet";
    const mine = slots.filter((x) => x.seriesKey === s.key);
    if (!planned) {
      // Nothing is planned (the articles are not live yet), so there is no slot to fill, free or paid.
      const why = "No sets are planned yet. They are planned when the articles are published.";
      return { name: s.name, meta, free: none(why, "no sets yet"), paid: none(why, "no sets yet") };
    }
    const waiting = mine.filter((x) => !x.published).length;
    return {
      name: s.name,
      meta,
      free: mine.length
        ? link("/admin/upload-mcq/?series=" + s.key,
            // The row's own line counts every planned set, free and paid, so say here how many of them are free.
            mine.length + " of these are free sets. " + (mine.length - waiting
              ? (mine.length - waiting) + (mine.length - waiting === 1 ? " is" : " are") + " already on the website."
              : "None is on the website yet."))
        : none("No free slots in this series.", "no free slots"),
      paid: link("/admin/upload-paper/?dest=" + s.dest, ""),
    };
  });
}

/* ---------- exam resources ---------- */

function netItems() {
  const p2Free = netPyqPapers.filter((p) => p.access !== "login").length;
  const p2Paid = netPyqPapers.filter((p) => p.access === "login").length;
  return [
    {
      name: "Paper 1 PYQs",
      meta: plural(netPaper1Papers.length, "free paper", "free papers") + " on the site · no topic tags needed",
      free: link("/admin/upload-paper1-free/", "Free for everyone, for good. Year, session and label are read from the file name."),
      paid: link("/admin/upload-paper/?dest=net-paper1", "Behind the All Access pass. Any year from 1990 to 2035."),
    },
    {
      name: "Paper 2 English PYQs",
      meta: plural(p2Free, "free paper", "free papers") + " · " + plural(p2Paid, "paid slot", "paid slots") + " planned",
      free: claude("A free paper is a public file in the website, so Claude adds it. There is no admin page for it yet."),
      paid: link("/admin/upload-paper/?dest=net-pyq", "Choose the planned paper by name. It opens at once when Live."),
    },
    {
      name: "Paper 1 MCQs",
      meta: plural(netPaper1Mcq.freeSets.length, "free set", "free sets") + " on the site · by unit · no topic tags needed",
      free: link("/admin/upload-paper1-mcq-free/", "Free for everyone, for good. Pick the unit and the set number."),
      paid: link("/admin/upload-paper/?dest=net-paper1-mcq", "Behind the All Access pass. Pick the unit and the set number."),
    },
    {
      name: "Paper 2 English mock tests",
      meta: "Tests 1 to " + netMock.freeMax + " free · Tests " + (netMock.freeMax + 1) + " to " + netMock.total + " paid",
      free: link("/admin/upload-free-paper/?series=net-mock", "Tests 1 to " + netMock.freeMax + ". Free for everyone, for good."),
      paid: link("/admin/upload-paper/?dest=net-mock", "Tests " + (netMock.freeMax + 1) + " to " + netMock.total + ". It opens at once when Live."),
    },
    {
      name: "Paper 1 mock tests",
      meta: "Tests 1 to " + netPaper1Mock.freeMax + " free · Tests " + (netPaper1Mock.freeMax + 1) + " to " + netPaper1Mock.total + " paid",
      free: link("/admin/upload-free-paper/?series=net-paper1-mock", "Tests 1 to " + netPaper1Mock.freeMax + ". Free for everyone, for good. No topic tags needed."),
      paid: link("/admin/upload-paper/?dest=net-paper1-mock", "Tests " + (netPaper1Mock.freeMax + 1) + " to " + netPaper1Mock.total + ". It opens at once when Live."),
    },
  ];
}

function pgtItems() {
  const freeTests = pgtMockTests.filter((t) => t.access === "free").map((t) => t.number);
  const paidTests = pgtMockTests.filter((t) => t.access === "login").map((t) => t.number);
  const lo = (a) => Math.min.apply(null, a), hi = (a) => Math.max.apply(null, a);
  const freeYears = pgtPyqFree.map((e) => e.year).sort((a, b) => a - b);
  return [
    {
      name: "MCQ days",
      meta: "Days 1 to " + pgtMcqSeries.freeMax + " free · Days " + (pgtMcqSeries.freeMax + 1) + " to " + pgtMcqSeries.total + " paid",
      free: claude("Days 1 to " + pgtMcqSeries.freeMax + " are public files, so Claude adds them. There is no admin page for them yet."),
      paid: link("/admin/upload-paper/?dest=up-pgt-day", "Days " + (pgtMcqSeries.freeMax + 1) + " to " + pgtMcqSeries.total + ". Type the day's topic as the title."),
    },
    {
      name: "Mock tests",
      meta: "Tests " + lo(freeTests) + " to " + hi(freeTests) + " free · Tests " + lo(paidTests) + " to " + hi(paidTests) + " paid",
      free: claude("Tests " + lo(freeTests) + " to " + hi(freeTests) + " are public files, so Claude adds them. There is no admin page for them yet."),
      paid: link("/admin/upload-paper/?dest=up-pgt-mock", "Tests " + lo(paidTests) + " to " + hi(paidTests) + ". It opens at once when Live."),
    },
    {
      name: "PYQs",
      meta: "Free years " + freeYears.join(", ") + " · paid: any other year " + pgtPyqSeries.firstYear + " to " + pgtPyqSeries.lastYear,
      free: claude("The free years (" + freeYears.join(", ") + ") are public files, so Claude adds a new one. There is no admin page for them yet."),
      paid: link("/admin/upload-paper/?dest=pgt-pyq", "Type the year of the paper. The year group appears when it is Live."),
    },
  ];
}

function apItems() {
  const nums = statePscMockTests.range.map((t) => t.number);
  return [
    {
      name: "Paper 2 mock tests",
      meta: "Tests " + Math.min.apply(null, nums) + " to " + Math.max.apply(null, nums) + " · all paid",
      free: none("Every Paper 2 mock test is behind the All Access pass. There is no free version.", "no free version"),
      paid: link("/admin/upload-paper/?dest=up-ap-p2-mock", "Tests " + Math.min.apply(null, nums) + " to " + Math.max.apply(null, nums) + ". It opens at once when Live."),
    },
    {
      name: "English PYQ 2026",
      meta: "Free Quick Quiz · live",
      free: claude("This is a public quiz file, so Claude changes it. There is no admin page for it yet."),
      paid: none("This quiz is free for everyone. There is no paid version.", "no paid version"),
    },
    {
      name: "Paper 2 MCQs, Study Notes, Paper 1 GK",
      meta: "Not built yet",
      free: none("These pages are not built yet (Coming soon).", "not built yet"),
      paid: none("These pages are not built yet (Coming soon).", "not built yet"),
    },
  ];
}

// When the Free and the Paid option give the same reason (both "not built yet", both "no sets yet"), say it once under the pair.
function shareHints(areas) {
  areas.forEach((a) => a.items.forEach((it) => {
    if (it.free.kind !== "link" && it.paid.kind !== "link" && it.free.hint && it.free.hint === it.paid.hint) {
      it.shared = it.free.hint;
      it.free = Object.assign({}, it.free, { hint: "" });
      it.paid = Object.assign({}, it.paid, { hint: "" });
    }
  }));
  return areas;
}

module.exports = function () {
  return {
    areas: shareHints([
      {
        id: "mcq",
        title: "MCQ sets",
        wide: true,
        blurb: "British, American and Indian English literature, the five Literary Criticism series and World Literature. Pick Free or Paid for the series you are adding to.",
        items: mcqItems(),
      },
      {
        id: "net",
        title: "UGC NET",
        blurb: "Paper 1 and Paper 2 (English). The English Literature MCQs for NET are in the MCQ sets card.",
        items: netItems(),
      },
      {
        id: "pgt",
        title: "UP PGT English",
        blurb: "MCQ days, mock tests and previous-year papers.",
        items: pgtItems(),
      },
      {
        id: "ap",
        title: "UP Assistant Professor",
        blurb: "English Paper 2.",
        items: apItems(),
      },
    ]),
  };
};
