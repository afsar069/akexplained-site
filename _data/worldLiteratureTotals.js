// World Literature ke kul aankde (Indian Poetics / Theory / Cultural Studies jaisa): koi number
// page par haath se nahi likha jata (rule 2). `topics` = sab chapters ke topics ka jod.
const regions = require("./worldLiterature.js");

module.exports = {
  regions: regions.length,
  chapters: regions.reduce(function (n, r) { return n + r.count; }, 0),
  topics: regions.reduce(function (n, r) {
    return n + r.chapters.reduce(function (m, c) { return m + (c.sub ? c.sub.length : 0); }, 0);
  }, 0),
  live: regions.reduce(function (n, r) { return n + r.liveCount; }, 0)
};
