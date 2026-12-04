#!/usr/bin/env node
/* World Literature MCQ plan (owner, 2026-12-04: "topic cards ke andar ke sets ... poora plan ab").
   ---------------------------------------------------------------------------------------------
   The plan as data, plus the checks that back it. `tools/build-world-literature-registry.js` turns
   this into the `world` entries of `_data/mcqSpec.json`; nothing here is typed into that file by hand.

   The owner's decisions (2026-12-04):
     - 14 hubs, one per region card of /world-literature/. The hub slug IS the region's slug, which is
       also its taxonomy `period` node, exactly as for the American and Indian English ages.
     - Set 1 of every hub covers the whole region (easy + medium). The rest are contiguous blocks of the
       region's own cards, in the order of time the region page already runs in.
     - Set 1 of every hub is FREE; every other set is paid.
     - 50 questions at each level, as for the British, American and Indian English sets.
     - Tagging: `periodId` = the hub's own slug (the region node). `topicId` = the writer's node for a
       writer card (all 266 have one since 2026-12-04), and the region node for a topic card that has no
       node of its own (rule 12 allows the period as the last rung; the owner chose this).

   Why a region's own cards are the scope, and not an article's sub-headings (the rule the Literary
   Criticism plan uses): no World Literature article is written yet, and every card already carries its
   own four or five topic lines. So the cards ARE the checkable scope, which is the condition that rule
   was protecting. `--check` proves every card of every region sits in exactly one set.

   Usage:
     node tools/world-literature-mcq-plan.js --check   verify the plan against the registry
     node tools/world-literature-mcq-plan.js --md      print the plan table (markdown)
     node tools/world-literature-mcq-plan.js --cards <region-slug>   numbered cards of one region
*/
const path = require("path");
const root = path.join(__dirname, "..");
const regions = require(path.join(root, "_data", "worldLiterature.js"));

/* Each block is a contiguous run of the region's cards: `from` and `to` are card numbers as the region
   page prints them. The titles name the block's own cards; they are editorial and the owner may change
   any of them. Levels follow the American and Indian English pattern: the first two sets of a hub are
   easy + medium, the later ones medium + hard. */
const EM = ["easy", "medium"];
const MH = ["medium", "hard"];

const PLAN = {
  "greek-literature": [
    { t: "Epic, lyric and fable: Homer to Theocritus", from: 1, to: 11, levels: EM },
    { t: "The Athenian theatre: tragedy and comedy", from: 12, to: 19, levels: MH },
    { t: "The Greek historians and Plutarch", from: 20, to: 22, levels: MH },
  ],
  "roman-literature": [
    { t: "Roman comedy, oratory and the early poets", from: 1, to: 9, levels: EM },
    { t: "Virgil, Horace, Ovid, Livy and Seneca", from: 10, to: 16, levels: MH },
    { t: "Satire, the novel and the later prose writers", from: 17, to: 23, levels: MH },
  ],
  "french-literature": [
    { t: "From the Chanson de Geste to the Pleiade", from: 1, to: 8, levels: EM },
    { t: "The age of Louis XIV: Corneille, Moliere, Racine, La Fontaine and Lafayette", from: 9, to: 14, levels: MH },
    { t: "The Enlightenment: Voltaire, Rousseau, Diderot and Beaumarchais", from: 15, to: 18, levels: MH },
    { t: "The nineteenth-century novel: Stendhal to Flaubert", from: 19, to: 23, levels: MH },
    { t: "Symbolism and Naturalism: Baudelaire to Maupassant", from: 24, to: 31, levels: MH },
    { t: "Proust, Sartre, Camus and the Theatre of the Absurd", from: 32, to: 40, levels: MH },
  ],
  "russian-literature": [
    { t: "Pushkin, Gogol, Turgenev and the superfluous man", from: 1, to: 9, levels: EM },
    { t: "Dostoevsky, Tolstoy, Chekhov and the Moscow stage", from: 10, to: 14, levels: MH },
    { t: "The Soviet century: the poets, Bulgakov and Solzhenitsyn", from: 15, to: 24, levels: MH },
  ],
  "german-literature": [
    { t: "Lessing, Herder, Goethe and Schiller", from: 1, to: 8, levels: EM },
    { t: "German Romanticism: the Jena Circle to Buchner", from: 9, to: 15, levels: MH },
    { t: "Nietzsche, Hauptmann, Rilke, Mann and the Kafkaesque", from: 16, to: 21, levels: MH },
    { t: "Hesse, Brecht, Remarque and Grass: epic theatre and after", from: 22, to: 26, levels: MH },
  ],
  "italian-literature": [
    { t: "The Three Crowns: Dante, Petrarch and Boccaccio", from: 1, to: 8, levels: EM },
    { t: "The Renaissance: Machiavelli, Castiglione, Ariosto and Tasso", from: 9, to: 14, levels: MH },
    { t: "From Leopardi to Eco: the modern Italian writers", from: 15, to: 22, levels: MH },
  ],
  "spanish-literature": [
    { t: "The picaresque, Cervantes and the first dramatists", from: 1, to: 6, levels: EM },
    { t: "The Golden Age: Gongora, Quevedo, Calderon and the comedia", from: 7, to: 10, levels: MH },
    { t: "Galdos, Dario and the Generation of 1898", from: 11, to: 18, levels: MH },
    { t: "Latin America: Neruda, Borges, magic realism and the Boom", from: 19, to: 30, levels: MH },
  ],
  "scandinavian-literature": [
    { t: "Old Norse: the Eddas, the sagas and skaldic verse", from: 1, to: 6, levels: EM },
    { t: "Andersen, Kierkegaard, Ibsen, Strindberg and the Nordic novel", from: 7, to: 17, levels: MH },
  ],
  "east-asian-literature": [
    { t: "The Chinese classics and Tang poetry", from: 1, to: 8, levels: EM },
    { t: "The Chinese novel, Lu Xun and the modern writers", from: 9, to: 14, levels: MH },
    { t: "Japanese court writing, Basho and the haiku", from: 15, to: 19, levels: MH },
    { t: "The Japanese stage and the modern Japanese novel", from: 20, to: 28, levels: MH },
    { t: "Korean literature: sijo, pansori and the moderns", from: 29, to: 34, levels: MH },
  ],
  "west-asian-literature": [
    { t: "Arabic beginnings: the Mu'allaqat, the Nights and Al-Mutanabbi", from: 1, to: 4, levels: EM },
    { t: "The Persian poets: Firdausi, Khayyam, Nizami, Attar and Rumi", from: 5, to: 11, levels: MH },
    { t: "Saadi, Hafiz, Ibn Khaldun, Khusrau and Yunus Emre", from: 12, to: 16, levels: MH },
    { t: "The Hebrew, Arabic and Turkish moderns", from: 17, to: 28, levels: MH },
  ],
  "african-literature": [
    { t: "The background: oral literature, the language question and the first novels", from: 1, to: 5, levels: EM },
    { t: "Negritude: Senghor, Cesaire and Fanon", from: 6, to: 9, levels: MH },
    { t: "West African writing: Achebe, Soyinka and the poets", from: 10, to: 16, levels: MH },
    { t: "Ngugi, Emecheta, Mariama Ba, Aidoo and Bessie Head", from: 17, to: 21, levels: MH },
    { t: "Southern Africa, apartheid and the newer novelists", from: 22, to: 30, levels: MH },
  ],
  "australian-literature": [
    { t: "The bush ballad and the first Australian novelists", from: 1, to: 6, levels: EM },
    { t: "Slessor, the Jindyworobaks, Judith Wright and Patrick White", from: 7, to: 12, levels: MH },
    { t: "Oodgeroo to Alexis Wright: Aboriginal writing and the contemporary novel", from: 13, to: 21, levels: MH },
    { t: "New Zealand: Mansfield, Curnow, Frame, Hulme and Maori writing", from: 22, to: 27, levels: MH },
  ],
  "canadian-literature": [
    { t: "The Confederation Poets, Pratt, Frye and Birney", from: 1, to: 6, levels: EM },
    { t: "The Canadian novel: Davies, Laurence, Munro, Atwood and Ondaatje", from: 7, to: 17, levels: MH },
  ],
  "caribbean-literature": [
    { t: "The plantation past, nation language and the Windrush writers", from: 1, to: 7, levels: EM },
    { t: "Rhys, Naipaul, Harris, Walcott, Brathwaite and Lovelace", from: 8, to: 13, levels: MH },
    { t: "Kincaid, Hodge, Phillips, Nichols, Johnson and Senior", from: 14, to: 19, levels: MH },
  ],
};

const COUNT = 50;          /* questions at each level */
const WHOLE_TITLE = "Across the whole region";

/* The plan, resolved against the registry: one entry per hub, its sets numbered from 1. */
const hubs = regions.map(function (r) {
  const blocks = PLAN[r.slug] || [];
  const sets = [{ n: 1, title: WHOLE_TITLE, whole: true, levels: EM, count: COUNT, cards: r.chapters.slice() }];
  blocks.forEach(function (b, i) {
    sets.push({
      n: i + 2, title: b.t, whole: false, levels: b.levels, count: COUNT,
      from: b.from, to: b.to, cards: r.chapters.slice(b.from - 1, b.to),
    });
  });
  return { region: r, slug: r.slug, name: r.name, node: r.node, count: r.count, sets };
});

function check() {
  const bad = [];
  hubs.forEach(function (h) {
    const blocks = (PLAN[h.slug] || []);
    if (!blocks.length) { bad.push(h.slug + ": no sets planned"); return; }
    const seen = {};
    let want = 1;
    blocks.forEach(function (b) {
      if (b.from !== want) bad.push(h.slug + ": set " + (blocks.indexOf(b) + 2) + " starts at card " + b.from + ", expected " + want);
      if (b.to < b.from) bad.push(h.slug + ": block " + b.from + "-" + b.to + " runs backwards");
      if (b.to > h.count) bad.push(h.slug + ": block ends at card " + b.to + " but the region has " + h.count);
      for (let i = b.from; i <= b.to; i++) {
        if (seen[i]) bad.push(h.slug + ": card " + i + " is in two sets");
        seen[i] = 1;
      }
      want = b.to + 1;
    });
    if (want - 1 !== h.count) bad.push(h.slug + ": cards " + want + " to " + h.count + " are in no set");
    for (let i = 1; i <= h.count; i++) if (!seen[i]) bad.push(h.slug + ": card " + i + " is in no set");
    h.sets.forEach(function (s) {
      if (!s.cards.length) bad.push(h.slug + " set " + s.n + ": covers no card");
      if (s.levels.length !== 2) bad.push(h.slug + " set " + s.n + ": " + s.levels.length + " levels, expected 2");
    });
  });
  const nSets = hubs.reduce(function (n, h) { return n + h.sets.length; }, 0);
  const nCards = hubs.reduce(function (n, h) { return n + h.count; }, 0);
  if (bad.length) { console.log("PROBLEMS:\n  " + bad.join("\n  ")); process.exit(1); }
  console.log("OK: " + hubs.length + " hubs, " + nSets + " sets, every one of the " + nCards +
    " cards in exactly one set (besides each hub's whole-region set).");
  console.log("Free (set 1 of each hub): " + hubs.length + "   Paid: " + (nSets - hubs.length));
}

if (require.main === module) {
  const a = process.argv[2];
  if (a === "--check") check();
  else if (a === "--cards") {
    const r = regions.filter(function (x) { return x.slug === process.argv[3]; })[0];
    if (!r) { console.log("No such region. Slugs: " + regions.map(function (x) { return x.slug; }).join(", ")); process.exit(1); }
    r.chapters.forEach(function (c) { console.log(c.n + ". " + c.title + (c.kind === "writer" ? "" : "  [topic]")); });
  } else if (a === "--md") {
    console.log("| Region | Cards | Sets | Free | Paid |");
    console.log("| --- | ---: | ---: | ---: | ---: |");
    hubs.forEach(function (h) { console.log("| " + h.name + " | " + h.count + " | " + h.sets.length + " | 1 | " + (h.sets.length - 1) + " |"); });
    const nSets = hubs.reduce(function (n, h) { return n + h.sets.length; }, 0);
    console.log("| **Total** | **" + hubs.reduce(function (n, h) { return n + h.count; }, 0) + "** | **" + nSets + "** | **" + hubs.length + "** | **" + (nSets - hubs.length) + "** |");
    hubs.forEach(function (h) {
      console.log("\n### " + h.name + " (`" + h.slug + "`)\n");
      h.sets.forEach(function (s) {
        console.log("- **Set " + s.n + ". " + s.title + "** &mdash; " + s.levels.join(" + ") + " &mdash; " +
          (s.whole ? "all " + h.count + " cards" : "cards " + s.from + " to " + s.to + ": " + s.cards.map(function (c) { return c.title; }).join("; ")));
      });
    });
  } else console.log("Usage: --check | --md | --cards <region-slug>");
}

module.exports = { hubs, PLAN, COUNT, WHOLE_TITLE, root };
