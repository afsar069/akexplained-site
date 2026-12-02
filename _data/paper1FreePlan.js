// /admin/upload-paper1-free/ ke liye (owner, 2026-12-03): master taxonomy ki list (jo tag diya ho wo asli ho — galat tag se
// site ka build ruk jata hai, rule 12) aur jo Paper 1 papers pehle se FREE file ke roop me site par hain (naam aur rev).
// Koi sawal ya sawal ka text yahan nahi aata. Questions par tag zaroori nahi (taxonomy me Paper 1 topics nahi, rule 11).
const fs = require("fs");
const path = require("path");
const tags = require("../tools/taxonomy-ids.js");

module.exports = function () {
  const t = tags();
  const papers = require("./netPaper1PyqPapers.js")().map(function (p) {
    let rev = 1;
    try { rev = Number(JSON.parse(fs.readFileSync(path.join(__dirname, "..", "assets", "questions", p.setId + ".json"), "utf8")).rev) || 1; } catch (e) { /* rev nahi mila to 1 */ }
    return { setId: p.setId, session: p.session, variant: p.variant, count: p.count, rev: rev };
  });
  return {
    papers: papers,
    json: JSON.stringify({ topicIds: t.ids, periodIds: t.periods, papers: papers })
      .replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026")
  };
};
