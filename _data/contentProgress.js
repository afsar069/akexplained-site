// Count public registry entries, never private questions or student records.
const fs = require("node:fs");
const path = require("node:path");

function group(rows, key, published, link) {
  const groups = new Map();
  for (const row of rows) {
    const name = key(row);
    if (!groups.has(name)) groups.set(name, {name, url:link(row), total:0, live:0});
    const item = groups.get(name);
    item.total++;
    if (published(row)) item.live++;
  }
  return [...groups.values()];
}

module.exports = function () {
  const chapters = require("./articlePlan")().chapters;
  const mcqs = require("./freeMcqSlots")().slots;
  const mocks = require("./freePaperSeries")().series;
  const sections = [
    {name:"Planned chapters", url:"/admin/articles/", rows:group(chapters, c=>c.series, c=>c.live, ()=>"/admin/articles/")},
    {name:"Free MCQ sets", url:"/admin/upload-mcq/", rows:group(mcqs, s=>s.series, s=>s.published, s=>"/admin/upload-mcq/?series="+s.seriesKey)},
    {name:"Free UGC NET mocks", url:"/admin/upload-free-paper/", rows:mocks.map(m=>({
      name:m.label, url:"/admin/upload-free-paper/?series="+m.id, total:m.slots.length,
      live:m.slots.filter(s=>s.published).length
    }))}
  ];
  for (const section of sections) {
    for (const field of ["total","live"]) section[field]=section.rows.reduce((n,r)=>n+r[field],0);
  }
  const issues = [];
  for (const slot of mcqs) {
    for (const f of slot.files) {
      const url = "/admin/upload-mcq/?series="+slot.seriesKey;
      if (!f.there) {
        if (slot.files.some(x=>x.there)) issues.push({url, label:f.name+" is missing from a partial set"});
        continue;
      }
      const bank = JSON.parse(fs.readFileSync(path.join(__dirname,"../assets/questions",f.name),"utf8"));
      const count = (bank.questions || bank).length;
      if (count !== slot.count) issues.push({url,label:f.name+" has "+count+" questions, expected "+slot.count});
    }
  }
  const daily = require("./dailyBanks")().banks;
  for (const bank of daily) {
    if (bank.missing) issues.push({url:"/admin/upload-daily/",label:bank.period+" ("+bank.level+") · "+bank.missing+" without explanations"});
  }
  return {sections, issues, questions:daily.reduce((n,b)=>n+b.count,0)};
};
