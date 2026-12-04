// World Literature ke kul aankde: koi number page par haath se nahi likha jata (rule 2).
// `chapters` = sab cards, `writers` = un cards me se jo ek-ek writer ke hain,
// `topics` = sab cards ke andar ki topic lines ka jod.
const regions = require("./worldLiterature.js");

module.exports = {
  regions: regions.length,
  chapters: regions.reduce(function (n, r) { return n + r.count; }, 0),
  writers: regions.reduce(function (n, r) { return n + r.writerCount; }, 0),
  topics: regions.reduce(function (n, r) {
    return n + r.chapters.reduce(function (m, c) { return m + (c.sub ? c.sub.length : 0); }, 0);
  }, 0),
  live: regions.reduce(function (n, r) { return n + r.liveCount; }, 0)
};
