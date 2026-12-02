// How many UP PGT PYQ papers are open at build time (free papers + login papers live in the catalog).
// The hub header prints this; the browser updates it when a paper goes live (assets/net-pyq-live.js).
module.exports = function () {
  return require("./pgtPyqPapers.js")().filter(function (p) { return p.live; }).length;
};
