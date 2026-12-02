// The UP PGT PYQ papers grouped by year, OLDEST year first (same order as the NET PYQs).
// `show` = the year has a paper that is open at build time (a free paper, or a login paper that is live in the
// catalog). A year with no open paper stays in the page but hidden, so assets/net-pyq-live.js can reveal it the
// moment the owner publishes it (CLAUDE.md rules 17 and 23): there is no "Coming soon" card for a year nobody has promised.
module.exports = function () {
  const years = [];
  require("./pgtPyqPapers.js")().forEach(function (paper) {
    let group = years.find(function (g) { return g.year === paper.year; });
    if (!group) { group = { year: paper.year, papers: [], show: false }; years.push(group); }
    group.papers.push(paper);
    if (paper.live) group.show = true;
  });
  return years;
};
