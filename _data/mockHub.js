// Exam cards on /quizzes/mock-tests/ (the mock-test front door). Code comment, Hinglish allowed.
// Naya exam jodna ho: neeche ek entry add karo. Jab uske mock tests ban jayein to `href` + `meta` do aur `live: true` karo.
// `live: false` card sirf "Coming soon" dikhata hai, koi link nahi (404 nahi).
// Counts file/catalog se aate hain, haath se nahi likhe. UP AP self-serve hai (rule 17): uske tests runtime par badalte hain,
// isliye uske card par tests ki ginti nahi dikhate, sirf "har test me kitne sawal" (build ke time ke catalog se).
// UP PGT ke login tests bhi ab self-serve hain (2026-11-15): free tests ki ginti pakki hai (files), par login tests ki
// ginti bina rebuild badal sakti hai — isliye card par sirf "N free tests" aur "more with a free login" likha jata hai.
const fs = require("fs");
const path = require("path");

module.exports = function () {
  const root = path.join(__dirname, "..");
  const catalog = require("./paperCatalog.json").papers;
  const pgtTests = require("./pgtMockTests.js").filter(function (t) { return t.live; });

  // UP PGT: free tests are public files, login tests are in the catalog. Say "N questions each" only if all agree.
  const pgtCounts = pgtTests.map(function (t) {
    if (t.access === "free") {
      const f = path.join(root, "assets", "questions", "up-pgt-mock-test-" + t.number + ".json");
      return JSON.parse(fs.readFileSync(f, "utf8")).questions.length;
    }
    const row = catalog.find(function (p) { return p.setId === "up-pgt-mock-test-" + t.number && p.status === "live"; });
    return row ? row.questionCount : null;
  });
  const pgtSame = pgtCounts.length && pgtCounts.every(function (c) { return c && c === pgtCounts[0]; });
  const pgtFree = pgtTests.filter(function (t) { return t.access === "free"; }).length;
  const pgtLogin = pgtTests.length - pgtFree;

  /* UGC NET English (Paper 2) mock tests, rule 3. Free slots are public files and paid slots are
     self-serve (rule 17), so the card goes live when the first test is open and never names a number
     that can change without a rebuild: free tests are counted from their files, the paid side is only
     named. Nothing is open yet -> the card stays "Coming soon" and links nowhere (no 404). */
  function netSeries(S) {
    const free = S.freeTests.filter(function (t) { return t.live; });
    const paidLive = S.paidTests.filter(function (t) { return t.live; }).length;
    const counts = free.map(function (t) { return t.questionCount; })
      .filter(function (v, i, a) { return a.indexOf(v) === i; });
    const open = free.length + paidLive;
    return {
      open: open,
      meta: open
        ? [
            free.length ? free.length + " free test" + (free.length === 1 ? "" : "s") : "",
            counts.length === 1 ? counts[0] + " questions each" : "",
            paidLive ? (require("./paidLayer.js").live ? "more with the All Access pass" : "more with a free login") : ""
          ].filter(Boolean).join(" \u00b7 ")
        : null,
    };
  }
  const netMock = netSeries(require("./netMockTests.js"));
  const netP1Mock = netSeries(require("./netPaper1MockTests.js"));

  const ap = require("./statePscMockTests.js");
  const apCounts = ap.tests.map(function (t) { return t.questionCount; }).filter(function (v, i, a) { return a.indexOf(v) === i; });

  return [
    {
      slug: "up-pgt",
      title: "UP PGT English",
      icon: "target",
      blurb: "Full-length UP PGT English mock tests, with a clock and a full review.",
      meta: pgtFree + " free tests" + (pgtSame ? " · " + pgtCounts[0] + " questions each" : "") +
        (pgtLogin ? (require("./paidLayer.js").live ? " · more with the All Access pass" : " · more with a free login") : ""),
      href: "/exams/pgt/up-pgt/mock-tests/",
      live: true
    },
    {
      slug: "up-assistant-professor",
      title: "UP Assistant Professor English",
      icon: "layers",
      blurb: "Paper 2 English Literature mock tests, with a clock and a full review.",
      meta: (apCounts.length === 1 ? apCounts[0] + " questions each · " : "") + (require("./paidLayer.js").live ? "Needs the All Access pass" : "Log in to take them"),
      href: "/exams/state-psc/up-assistant-professor/paper-2-mock-tests/",
      live: true
    },
    {
      slug: "net",
      title: "UGC NET English",
      icon: "book-open",
      blurb: netMock.open
        ? "Full-length UGC NET English Paper 2 mock tests, with a clock and a full review."
        : "UGC-NET English mock tests will be added here.",
      meta: netMock.meta,
      href: netMock.open ? "/exams/net/mock-tests/" : null,
      live: !!netMock.open
    },
    {
      slug: "net-paper-1",
      title: "UGC NET Paper 1",
      icon: "target",
      blurb: netP1Mock.open
        ? "Full-length UGC NET Paper 1 mock tests, the General Paper every subject takes."
        : "UGC-NET Paper 1 mock tests will be added here.",
      meta: netP1Mock.meta,
      href: netP1Mock.open ? "/exams/net/paper-1-mock-tests/" : null,
      live: !!netP1Mock.open
    },
    {
      slug: "tgt",
      title: "UP TGT English",
      icon: "file-text",
      blurb: "Full-length UP TGT English mock tests, with a clock and a full review.",
      meta: require("./tgtMockTests.js").liveTests.length + " free test" +
        (require("./tgtMockTests.js").liveTests.length === 1 ? "" : "s") + " · No login",
      href: require("./tgtMockTests.js").base,
      live: require("./tgtMockTests.js").liveTests.length > 0
    }
  ];
};
