// /admin/upload-paper1-mcq-free/ ke liye (owner, 2026-12-03): UGC NET Paper 1 ke FREE MCQ set, unit ke hisaab se.
// Master taxonomy ki id list (jo tag diya ho wo asli ho — galat tag se build ruk jata hai, rule 12; tag zaroori nahi, rule 11),
// dus units, aur jo free MCQ set pehle se site par hain (naam aur rev). Koi sawal ya uska text yahan nahi aata.
const fs = require("fs");
const path = require("path");
const tags = require("../tools/taxonomy-ids.js");
const netP1Mcq = require("./netPaper1Mcq");

module.exports = function () {
  const t = tags();
  const data = netP1Mcq();
  const units = data.units.map(function (u) { return { slug: u.slug, name: u.name, number: u.number }; });
  const free = data.freeSets.map(function (s) {
    let rev = 1;
    try { rev = Number(JSON.parse(fs.readFileSync(path.join(__dirname, "..", "assets", "questions", s.setId + ".json"), "utf8")).rev) || 1; } catch (e) { /* rev nahi mila to 1 */ }
    return { setId: s.setId, unitSlug: s.unitSlug, number: s.number, count: s.count, rev: rev };
  });
  return {
    units: units,
    free: free,
    json: JSON.stringify({ topicIds: t.ids, periodIds: t.periods, units: units, free: free })
      .replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026")
  };
};
