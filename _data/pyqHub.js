// The exam cards on /quizzes/pyq/ (the PYQ front door). Code comment, Hinglish allowed.
// Naya exam jodna ho: neeche ek entry add karo. Jab uske papers ban jayein to `href` do aur `live: true` karo
// (card tab link ban jata hai). Jab tak `live` false hai card sirf "Coming soon" dikhata hai, koi link nahi (404 nahi).
// UGC NET ka count aur saal seedha netPyqPapers se aate hain, isliye naya NET paper judte hi card badal jata hai.
module.exports = function () {
  const net = require("./netPyqPapers.js")();
  const years = net.map(function (p) { return p.year; });
  const minY = Math.min.apply(null, years), maxY = Math.max.apply(null, years);
  const span = minY === maxY ? String(minY) : minY + "–" + maxY;   // "2012–2025" when there are many years
  const n = net.length;
  // How many need a login, so the card says it plainly (the free 2012 papers are open to all).
  const loginN = net.filter(function (p) { return p.access === "login"; }).length;
  // UP PGT English PYQs (rule 23): free, read from _data/pgtPyqPapers.js so a new year changes the card by itself.
  const pgt = require("./pgtPyqPapers.js")().filter(function (p) { return p.live; });   // only papers open now: the series has a slot for every year, most are empty
  const pgtYears = pgt.map(function (p) { return p.year; });
  const pgtN = pgt.length;
  const pgtLoginN = pgt.filter(function (p) { return p.access === "login"; }).length;
  const pgtSpan = Math.min.apply(null, pgtYears) === Math.max.apply(null, pgtYears) ? String(pgtYears[0]) : Math.min.apply(null, pgtYears) + "–" + Math.max.apply(null, pgtYears);
  // UGC NET Paper 1 (General Paper) PYQs (rule 18, owner 2026-11-30): free, read from _data/netPaper1PyqPapers.js.
  const p1 = require("./netPaper1PyqPapers.js")();
  const p1Years = p1.map(function (p) { return p.year; });
  const p1Min = Math.min.apply(null, p1Years), p1Max = Math.max.apply(null, p1Years);
  const p1Span = p1Min === p1Max ? String(p1Min) : p1Min + "–" + p1Max;
  const paid = require("./paidLayer.js").live;            // rule 22: launch switch
  const gate = paid ? "the All Access pass" : "a free login";
  const access = loginN === 0 ? "Free, no login"
    : loginN >= net.length - loginN ? "Some free, most need " + gate
    : "Free, some need " + gate;
  return [
    {
      slug: "net",
      title: "UGC NET English",
      icon: "book-open",
      blurb: "Real UGC-NET English papers as an online test, with a clock and a full review.",
      meta: n + " paper" + (n === 1 ? "" : "s") + " · " + span + " · " + access,
      href: "/exams/net/english-pyqs/",
      live: true
    },
    {
      slug: "net-paper-1",
      title: "UGC NET Paper 1",
      icon: "check-square",
      blurb: "Real UGC-NET Paper 1 (General Paper) papers as an online test, with a clock and a full review.",
      meta: p1.length + " free paper" + (p1.length === 1 ? "" : "s") + " · " + p1Span + " · Free, no login · More with " + gate,   // login Paper 1 papers are added with no rebuild (rule 18), so only the free ones are counted here
      href: "/exams/net/paper-1-pyqs/",
      live: true
    },
    {
      slug: "pgt",
      title: "UP PGT English",
      icon: "layers",
      blurb: "Real UP PGT English papers as an online test, with a clock and a full review.",
      meta: pgtN + " paper" + (pgtN === 1 ? "" : "s") + " · " + pgtSpan + " · " + (pgtLoginN ? "Free, some need " + gate : "Free, no login"),
      href: "/exams/pgt/up-pgt/pyqs/",
      live: true
    },
    {
      slug: "tgt",
      title: "TGT English",
      icon: "file-text",
      blurb: "Previous-year papers for TGT English will be added here.",
      live: false
    }
  ];
};
