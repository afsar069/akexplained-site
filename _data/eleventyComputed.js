// Series ke article ke neeche "previous / next chapter" ke link — apne aap (owner, 2026-11-26).
//
// Kyun: ye link article ki front matter me `prev:` / `next:` se aate hain, aur unhe abhi tak haath se
// likha jata tha. /admin/upload-article/ se publish hue pehle do articles (Phenomenology aur
// Reader-Response) me ye reh hi gaye, yaani padhne wala us chapter se aage nahi badh sakta tha.
// Ab series ki registry (jo chapter ka kram pehle se janti hai) se ye khud ban jate hain.
//
// Niyam:
//   * Article ki apni front matter HAMESHA jeetti hai. `prev:` ya `next:` likha ho to use haath nahi lagta.
//   * Link sirf us chapter par jata hai jiska article maujood hai; jo likha nahi gaya use chhod kar
//     aage/peeche wale par chala jata hai (warna 404 par bhej dete).
//   * Ek series ke andar hi — Literary Theory ka aakhri chapter Cultural Studies se nahi judta.
//   * American / Indian English ages aur History of Literary Criticism bhi apni registry ke kram me
//     judte hain. Unke link "Previous article" / "Next article" kehte hain.
//   * Baaki pages waise hi rehte hain; British ages ki apni front matter pehle ki tarah jeetti hai.
//
// Ye file har page ke liye chalti hai (global eleventyComputed), isliye yahan sirf prev/next tay hote
// hain aur baaki har page ka data jaisa tha waisa hi laut jata hai.

const chapters = require("./articlePlan.js")().chapters.map((c) => ({
  ...c,
  url: "/notes/" + c.slug + "/",
  unit: "chapter",
}));
const notesByUrl = new Map(require("./notesIndex.js")().map((a) => [a.url, a]));

// In series ka kram hub ki maujooda registry se lo, aur label article ke apne title se.
// Sirf likhe hue articles jodo; ek planned / missing file kabhi link nahi banti.
function addArticles(series, urls) {
  for (const url of urls) {
    const article = notesByUrl.get(url);
    if (article) chapters.push({ series, url, title: article.title, live: true, unit: "article" });
  }
}

addArticles("History of Literary Criticism", require("./criticismHistory.json").map(
  (c) => "/notes/literary-criticism-" + c.slug + "/"
));
const ages = require("./mcqSpec.json").ages;
for (const tradition of ["american", "indian"]) {
  addArticles(tradition, ages.filter((a) => a.tradition === tradition).map(
    (a) => "/notes/" + a.article + "/"
  ));
}

// Jis pate par article hai, us chapter ko pehchanne ke liye: "/notes/<slug>/" -> chapter
const byUrl = new Map();
for (const c of chapters) byUrl.set(c.url, c);

/* Ek chapter se step (-1 = pichhla, +1 = agla) ki disha me chalte hue pehla aisa chapter
   jiska article maujood hai. Usi series ke andar. */
function neighbour(chapter, step) {
  const list = chapters.filter((c) => c.series === chapter.series);
  const at = list.findIndex((c) => c.url === chapter.url);
  if (at === -1) return null;
  for (let i = at + step; i >= 0 && i < list.length; i += step) {
    if (list[i].live) return list[i];
  }
  return null;
}

function link(data, step) {
  const own = step < 0 ? data.prev : data.next;
  if (own && own.href) return own;              // article ne khud likha hai — wahi rakho
  const url = data.page && data.page.url;
  if (!url) return own;
  const chapter = byUrl.get(url);
  if (!chapter || !chapter.live) return own;
  const found = neighbour(chapter, step);
  if (!found) return own;
  return {
    label: found.title,
    href: found.url,
    direction: (step < 0 ? "Previous " : "Next ") + chapter.unit,
  };
}

module.exports = {
  prev: (data) => link(data, -1),
  next: (data) => link(data, 1),
};
