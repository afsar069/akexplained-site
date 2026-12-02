/* /admin/upload-free-paper/ ke liye: wo series jinka FREE paper owner khud publish kar sakta hai.
   ---------------------------------------------------------------------------------------------
   Ek free paper ek PUBLIC file hoti hai (assets/questions/<setId>.json, rule 15), database ki row nahi, isliye raasta
   free MCQ / free Paper 1 PYQ jaisa hai: file repo me jaati hai, Cloudflare build karta hai, 2-3 minute me page khud ban
   jata hai. Har range site ke apne data se padhi jaati hai (kabhi likhi nahi), taaki page aur series kabhi alag na ho jayein.

   YEH TABLE server ke table ka jodidar hai: supabase/functions/publish-free-paper/check.ts ka SERIES.
   Nayi series jodo to dono jagah ek hi baat likho; asli darwaza server hai. */

const fs = require("fs");
const path = require("path");
const tags = require("../tools/taxonomy-ids.js");
const netMockTests = require("./netMockTests");

function revOf(setId) {
  try {
    const f = path.join(__dirname, "..", "assets", "questions", setId + ".json");
    return Number(JSON.parse(fs.readFileSync(f, "utf8")).rev) || 1;
  } catch (e) { return 0; }
}

module.exports = function () {
  const t = tags();
  const series = [
    {
      id: "net-mock",
      label: "UGC NET English — Mock Test",
      word: "Mock Test",
      prefix: netMockTests.prefix,
      min: netMockTests.freeTests[0].number,
      max: netMockTests.freeTests[netMockTests.freeTests.length - 1].number,
      ageName: "UGC NET English",
      level: "all",
      levelName: "Full paper",
      needsTags: true,
      pageBase: netMockTests.base,
      pageRoute: "test-{n}/",
      note: "Mock Tests " + netMockTests.freeTests[0].number + " to " + netMockTests.freeMax +
        " are the free tests. Tests " + (netMockTests.freeMax + 1) + " to " + netMockTests.total +
        " are paid and go to Upload a paper.",
      slots: netMockTests.freeTests.map(function (s) {
        return {
          n: s.number,
          setId: s.setId,
          published: !!s.live,
          count: s.questionCount || 0,
          rev: s.live ? revOf(s.setId) : 0,
          page: netMockTests.base + "test-" + s.number + "/",
        };
      }),
    },
  ];
  return {
    series: series,
    json: JSON.stringify({ topicIds: t.ids, periodIds: t.periods, series: series })
      .replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026"),
  };
};
