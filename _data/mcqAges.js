/* =========================================================
   MCQ ages — registry (mcqSpec.json) plus everything worked out from it
   and from the notes articles. The MCQ templates under quizzes/mcq/_templates/
   read this; nothing here is typed by hand twice.

   Naya set live karna: mcqSpec.json me us set par "live": true, aur
   assets/questions/ me uski files. Page, hub row aur build page apne aap bante hain.
   Notes me jo heading hai wahi link banta hai — jo heading nahi hai uska link nahi banta.
   ========================================================= */
const fs = require("fs");
const path = require("path");
const spec = require("./mcqSpec.json");

function slugify(text) {
  return text.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "section";
}

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
function words(n) {
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10), o = n % 10;
  return o ? TENS[t] + "-" + ONES[o] : TENS[t];
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const ORDINALS = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth",
  "ninth", "tenth", "eleventh", "twelfth", "thirteenth", "fourteenth", "fifteenth", "sixteenth",
  "seventeenth", "eighteenth", "nineteenth", "twentieth"];

// Article ke title ke bracket ke saal ("Renaissance Literature (1500-1603)" -> "1500 to 1603").
// Kai ages ek article baantte hain, isliye card par article ke saal dikhte hain, age ke nahi.
function articleYears(article) {
  try {
    const raw = fs.readFileSync(path.join(__dirname, "..", "notes", article, "index.md"), "utf8");
    const t = (raw.match(/^title:\s*(.+)$/m) || [])[1] || "";
    const y = (t.match(/\(([^)]*)\)/) || [])[1];
    return y ? y.replace(/\s*[-\u2013]\s*/, " to ") : "";
  } catch (e) { return ""; }
}

// Notes article ki headings, site jaisi ids ke saath
function headings(article) {
  let raw = "";
  try { raw = fs.readFileSync(path.join(__dirname, "..", "notes", article, "index.md"), "utf8"); } catch (e) { return []; }
  const body = raw.split("---").slice(2).join("---");
  const used = new Set(), out = [];
  body.split("\n").forEach((line) => {
    const m = line.match(/^(#{2,3})\s+(.+?)\s*$/);
    if (!m) return;
    const text = m[2].replace(/[*_`]/g, "");
    const base = slugify(text);
    let id = base, n = 2;
    while (used.has(id)) id = base + "-" + n++;
    used.add(id);
    out.push({ text, id });
  });
  return out;
}

// Live set ki files se rev padho (spec me alag se likhna nahi padta, isliye mel khane ka darr nahi).
// File na ho, ya levels ki rev alag ho, to build yahin rok deta hai — adhoora set live nahi hota.
function fileRev(setId, levels, s) {
  // Login wala set: uski file public repo me nahi rakhte (repo public hai), sawal Supabase ki table
  // mcq_papers me hain. Isliye rev yahan registry se aata hai; load karte waqt tool dono ko milata hai.
  if (s && s.access) {
    if (!Number.isInteger(s.rev) || s.rev < 1) throw new Error("mcqSpec: " + setId + ' has "access" but no "rev" (a whole number, 1 or more)');
    return s.rev;
  }
  const revs = levels.map((l) => {
    const f = path.join(__dirname, "..", "assets", "questions", setId + "-" + l + ".json");
    if (!fs.existsSync(f)) throw new Error("mcqSpec: " + setId + " is live but assets/questions/" + setId + "-" + l + ".json is missing");
    const d = JSON.parse(fs.readFileSync(f, "utf8"));
    if (d.setId !== setId) throw new Error("mcqSpec: " + setId + "-" + l + '.json has setId "' + d.setId + '"');
    if (d.level !== l) throw new Error("mcqSpec: " + setId + "-" + l + '.json has level "' + d.level + '"');
    return d.rev;
  });
  if (new Set(revs).size !== 1) throw new Error("mcqSpec: " + setId + " has different rev in its level files");
  return revs[0];
}

/* Free set ki files maujood hain? (owner, 2026-11-27)
   Article ki tarah hi: ek planned FREE set apni question files aate hi live ho jata hai, registry me
   `live: true` likhe bina — /admin/upload-mcq/ se file chadhti hai, agli build par set khul jata hai.
   Login/paid set par ye laagu nahi (uske sawal table me hain, file repo me kabhi nahi: rule 15). */
function freeFilesPresent(setId, levels) {
  return (levels || []).length > 0 && levels.every((l) =>
    fs.existsSync(path.join(__dirname, "..", "assets", "questions", setId + "-" + l + ".json")));
}

const levelsText = (levels) => levels.join(" or ");
const yearsText = (y) => y.replace("–", " to ");

/* Ages ki alag series hain (owner, 2026-11-23/24): British (registry me bina "tradition" wale, 20 ages),
   "tradition": "american" (5 ages) aur "tradition": "indian" (Indian English, har article ek card: Introduction
   + periods). "Ye 20 me se kaun sa age hai" aur agla/pichhla age har series ke andar hi gine jate hain, isliye
   naye series ke aane se British ke 20 ki ginti ya uske shabd nahi badalte. */
const tradeOf = (a) => a.tradition || "british";

/* Series ka apna shabd: "Colonial ... is the first of five American ages". Indian English me pehla card Introduction
   hai (period nahi), isliye wahan "parts" likhte hain. British ka shabd purana hi hai ("ages"), neeche. */
const SERIES_WORDS = {
  american: "American ages", indian: "Indian English parts",
  // Literary Criticism series (owner, 2026-11-30): one registry entry per hub of the Literary Criticism pages
  history: "History of Literary Criticism periods", theory: "Literary Theory parts", "cultural-studies": "Cultural Studies parts",
  "indian-poetics": "Indian Poetics parts", "key-terms": "Key Terms and Concepts parts",
  // World Literature (owner, 2026-12-04): ek hub per region card, /world-literature/ ke 14 cards jaisa
  world: "World Literature regions"
};

module.exports = function () {
  const sizes = {}, seen = {};
  spec.ages.forEach((a) => { sizes[tradeOf(a)] = (sizes[tradeOf(a)] || 0) + 1; });
  const ages = spec.ages.map((a) => {
    const trade = tradeOf(a);
    const total = sizes[trade];
    const hs = a.notesHref && a.notesHref.indexOf("/notes/") !== 0 ? [] : headings(a.article);   // a part page has no article anchors
    const has = (id) => hs.some((h) => h.id === id);
    const notes = a.notesHref || ("/notes/" + a.article + "/");   // notesHref: a hub of several chapters points at its part page
    const sets = (a.sets || []).map((s) => {
      const id = a.slug + "-set-" + s.n;
      // access: "login" = sawal table me, sirf logged-in student padhe. "paid" abhi bana nahi, isliye build rokta hai.
      if (s.access && s.access !== "login") throw new Error("mcqSpec: " + id + ' has access "' + s.access + '"; only "login" is built (paid is not built yet)');
      if (s.access && !s.live) throw new Error("mcqSpec: " + id + ' has "access" but is not live');
      // Login wale set par hub me "Login needed" ka tag nahi lagta (owner, 2026-11-07): login tab maanga jata hai jab student Start dabata hai.
      const tags = s.levels.map(cap).concat(s.extraTags || []);
      // Free set: files hain to live. (Registry ka `live: true` bhi chalta hai — purani lines waisi hi.)
      const isLive = s.access ? !!s.live : (s.live === true || freeFilesPresent(id, s.levels));
      return Object.assign({}, s, {
        id, live: isLive, tags, rev: isLive ? fileRev(id, s.levels, s) : undefined,
        topicAttr: s.topics.join(" "), levelAttr: s.levels.join(" "),
        countWords: cap(words(s.count)), levelsText: levelsText(s.levels),
        defaultLevel: s.levels[0],
        titleCase: s.titleCase || s.title,
        // Owner ne lede na likha ho to set ki apni ginti aur levels se ek saaf line (rule 15:
        // "use only the file's own setName, topic names, count and levels, and say so").
        lede: s.lede || (cap(words(s.count)) + " questions on " + s.title.toLowerCase() +
          ", at " + levelsText(s.levels) + " level."),
      });
    });
    /* "Fifty questions in each set" used to be typed into the hub template, but a set may be any size
       (the Literary Criticism test sets are twenty a level), so the line is counted here instead. */
    const setCounts = sets.map((s) => s.count).filter((v, i, all) => all.indexOf(v) === i);
    const countsText = setCounts.length === 1
      ? cap(words(setCounts[0])) + " questions in each set"
      : "Each set has its own number of questions";
    const liveSets = sets.filter((s) => s.live);
    const levels = ["easy", "medium", "hard"].filter((l) => liveSets.some((s) => s.levels.includes(l)));
    const gatedIds = sets.filter((s) => s.live && s.access).map((s) => s.id).join(",");

    const qq = hs.find((h) => /^quick quiz/i.test(h.text));
    const qn = qq && (qq.text.match(/(\d+)\s+questions/i) || [])[1];
    const quickQuiz = qq && qn ? { anchor: qq.id, words: cap(words(+qn)) } : null;

    const subs = Object.assign({
      notes: articleYears(a.article) || "The full notes for this age",
      revision: "The whole age on one screen",
      writers: "Who wrote what, and when — as a table",
      terms: "The terms to know",
      criticism: "Who studied the age, and what they argued",
    }, a.readSubs || {});
    if (a.notesSub) subs.notes = a.notesSub;
    const read = [{ href: notes, title: a.notesName + " &mdash; the full notes", sub: subs.notes, icon: "book" }];
    if (has("quick-revision-50-points")) read.push({ href: notes + "#quick-revision-50-points", title: "Quick revision &mdash; 50 points", sub: subs.revision, icon: "revision" });
    if (has("writers-and-works")) read.push({ href: notes + "#writers-and-works", title: "Writers and works", sub: subs.writers, icon: "person" });
    if (has("key-terms")) read.push({ href: notes + "#key-terms", title: "Key terms", sub: subs.terms, icon: "terms" });
    if (has("criticism-and-scholarship")) read.push({ href: notes + "#criticism-and-scholarship", title: "Criticism and scholarship", sub: subs.criticism, icon: "search" });

    const hubIn = a.hub || {};
    const hub = {
      title: hubIn.title || (a.name + " MCQ Practice (" + a.years.replace("–", "&ndash;") + ") | AK Explained"),
      description: hubIn.description || (a.name + " literature MCQ practice (" + a.years + "). The questions are being written; the notes are ready to read."),
      ogTitle: hubIn.ogTitle || (a.name + " MCQ Practice — AK Explained"),
      ogDescription: hubIn.ogDescription || ("MCQ practice for " + a.name + " literature. The questions are being written; read the notes in the meantime."),
      heroSub: hubIn.heroSub || (yearsText(a.years) + (sets.length
        ? " &middot; " + words(sets.length) + " sets of fifty questions"
        : " &middot; questions coming soon")),
    };

    // A planned series can acquire free sets before its editorial copy is revised.
    const freeCount = liveSets.filter((set) => !set.access).length;
    if (freeCount && hub.heroSub.includes("questions coming soon")) {
      const available = freeCount + " free " + (freeCount === 1 ? "set" : "sets") + " available";
      hub.heroSub = hub.heroSub.split(" &middot; ")[0] + " &middot; " + available;
      hub.description = hub.description.replace(/The questions are being written.*/i, available + " now.");
      hub.ogDescription = hub.description;
    }

    const pos = seen[trade] = (seen[trade] || 0) + 1;
    const sw = SERIES_WORDS[trade];
    const posText = sw
      ? (pos === 1 ? a.name + " is the first of " + words(total) + " " + sw + ". " + cap(words(total - 1)) + " more follow it."
        : pos === total ? a.name + " is the last of " + words(total) + " " + sw + "."
        : a.name + " is the " + ORDINALS[pos] + " of " + words(total) + " " + sw + ".")
      : (pos === 1 ? a.name + " is the first. " + cap(words(total - 1)) + " more follow it."
        : pos === total ? a.name + " is the last of " + words(total) + "."
        : a.name + " is the " + ORDINALS[pos] + " of " + words(total) + " ages.");

    return Object.assign({}, a, {
      pos, posText, notes, notesName: a.notesName, yearsText: yearsText(a.years),
      // image bare slug ho to /assets/ages/<slug>.webp; poora path ("/assets/topics/..") ho to waisa hi
      image: a.image.charAt(0) === "/" ? a.image : "/assets/ages/" + a.image + ".webp",
      sets, liveSets, gatedIds, levels, levelAttr: levels.join(","), countsText, hasPlan: sets.length > 0, hasLive: liveSets.length > 0,
      setsWord: words(sets.length), totalQuestions: sets.reduce((n, s) => n + s.count, 0),
      quickQuiz, read, hub, topics: a.topics || [],
    });
  });

  // Agla / pichhla age (apni hi series me): sets planned ho to uska hub, warna uske notes
  ages.forEach((a, i) => {
    const link = (b) => b && tradeOf(b) === tradeOf(a)
      ? { name: b.name, yearsText: b.yearsText, href: b.hasPlan ? "/quizzes/mcq/" + b.slug + "/" : b.notes }
      : undefined;
    a.next = link(ages[i + 1]);
    a.prev = link(ages[i - 1]);
  });
  return ages;
};
