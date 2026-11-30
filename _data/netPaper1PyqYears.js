// Paper 1 PYQs grouped by year, oldest first (same shape as netPyqYears.js, one paper section per year).
module.exports = function () {
  const years = [];
  require("./netPaper1PyqPapers.js")().forEach(function (paper) {
    let group = years.find(function (g) { return g.year === paper.year; });
    if (!group) { group = { year: paper.year, papers: [] }; years.push(group); }
    group.papers.push(paper);
  });
  return years;
};
