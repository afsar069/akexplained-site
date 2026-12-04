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
const netPaper1MockTests = require("./netPaper1MockTests");

function revOf(setId) {
  try {
    const f = path.join(__dirname, "..", "assets", "questions", setId + ".json");
    return Number(JSON.parse(fs.readFileSync(f, "utf8")).rev) || 1;
  } catch (e) { return 0; }
}

module.exports = function () {
  const t = tags();
  // Ek mock-test series ki row. Dono NET series ek hi shape ki hain, isliye ek hi jagah likhi gayi hai:
  // free numbers, note aur slots sab us series ke apne data se aate hain, haath se kabhi nahi.
  function mockSeries(id, label, ageName, needsTags, S) {
    return {
      id: id,
      label: label,
      word: "Mock Test",
      prefix: S.prefix,
      min: S.freeTests[0].number,
      max: S.freeTests[S.freeTests.length - 1].number,
      ageName: ageName,
      level: "all",
      levelName: "Full paper",
      needsTags: needsTags,
      pageBase: S.base,
      pageRoute: "test-{n}/",
      note: "Mock Tests " + S.freeTests[0].number + " to " + S.freeMax +
        " are the free tests. Tests " + (S.freeMax + 1) + " to " + S.total +
        " are paid and go to Upload a paper." +
        (needsTags ? "" : " Paper 1 questions need no topic tags."),
      slots: S.freeTests.map(function (s) {
        return {
          n: s.number,
          setId: s.setId,
          published: !!s.live,
          count: s.questionCount || 0,
          rev: s.live ? revOf(s.setId) : 0,
          page: S.base + "test-" + s.number + "/",
        };
      }),
    };
  }

  const series = [
    mockSeries("net-mock", "UGC NET English \u2014 Mock Test", "UGC NET English", true, netMockTests),
    // Paper 1 ke sawalon par koi topic tag nahi lagta (rule 11: master taxonomy me Paper 1 ke topics hi nahi hain),
    // jaise free Paper 1 PYQs aur MCQ sets me hai.
    mockSeries("net-paper1-mock", "UGC NET Paper 1 \u2014 Mock Test", "UGC NET Paper 1", false, netPaper1MockTests),
  ];
  return {
    series: series,
    json: JSON.stringify({ topicIds: t.ids, periodIds: t.periods, series: series })
      .replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026"),
  };
};
