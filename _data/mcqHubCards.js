// The category cards on /quizzes/mcq/ (the MCQ hub, owner 2026-11-30). Code comment, Hinglish allowed.
// Har card ya to LIVE hai (seedha link) ya Coming soon (link nahi, 404 nahi). Kuch bhi haath se type nahi hota:
//  - British / American / Indian English: registry (_data/mcqSpec.json + mcqAges.js) se — kisi age me live set hai to card khulta hai.
//    Build ke baad bhi card khud khul jata hai: assets/mcq-hub.js live paper_catalog aur /assets/mcq-live-ages.json padhta hai.
//  - UP PGT MCQs: hamesha live (/exams/pgt/up-pgt/mcqs/).
//  - UGC NET Paper 1 MCQs: _data/netResources.json me "paper-1-mcqs" ka available true hote hi live.
//  - UP Assistant Professor Paper 2 MCQs: _data/statePscResources.json me "paper-2-mcqs" par "live": true hote hi live.
//  - Literary Criticism ke paanch series (History, Theory, Cultural Studies, Indian Poetics, Key Terms): registry me tradition se, American jaisa.
// Naya MCQ category: neeche ek entry jodo.
module.exports = function () {
  const spec = require("./mcqSpec.json");
  const ages = require("./mcqAges.js")();
  const bySlug = {};
  ages.forEach(function (a) { bySlug[a.slug] = a; });
  const series = { british: [], american: [], indian: [], history: [], theory: [], "cultural-studies": [], "indian-poetics": [], "key-terms": [] };
  (spec.ages || []).forEach(function (a) { series[a.tradition || "british"].push(a.slug); });
  function seriesLive(key) {
    return series[key].some(function (s) { return bySlug[s] && bySlug[s].hasLive; });
  }
  const net = require("./netResources.json").find(function (r) { return r.slug === "paper-1-mcqs"; }) || {};
  const ap = require("./statePscResources.json").find(function (r) { return r.slug === "paper-2-mcqs"; }) || {};
  const pgtSeries = require("./pgtMcqSeries.js");
  const cards = [
    {
      key: "british", title: "British Literature MCQs", icon: "feather/book-open",
      blurb: "Practice sets for every British literary age, with the reason for every answer.",
      meta: series.british.length + " literary ages · Old English to Postmodern",
      href: "/quizzes/mcq/british-literature/", ages: series.british, live: seriesLive("british"), internal: true
    },
    {
      key: "american", title: "American Literature MCQs", icon: "feather/layers",
      blurb: "Practice sets for the American literary ages, from the Colonial period to today.",
      meta: series.american.length + " literary ages",
      href: "/quizzes/mcq/american-literature/", ages: series.american, live: seriesLive("american"), internal: true
    },
    {
      key: "indian", title: "Indian English Literature MCQs", icon: "feather/file-text",
      blurb: "Practice sets for Indian English literature, from its beginnings to the end of the twentieth century.",
      meta: series.indian.length + " parts · Introduction to 2000",
      href: "/quizzes/mcq/indian-english-literature/", ages: series.indian, live: seriesLive("indian"), internal: true
    },
    // World Literature (owner, 2026-11-30: "ab ek section bacha vo hai world literature"). Site par abhi iska koi article, hub ya syllabus
    // nahi hai (taxonomy me sirf 9 non-English writers hain), isliye plan nahi bana: Coming soon, link nahi (404 nahi).
    // Jab owner scope bataye aur articles aayein: registry me ek tradition jodo (British/American jaisa) aur live: true karo.
    {
      key: "world", title: "World Literature MCQs", icon: "feather/layers",
      blurb: "Practice sets on world literature will be added here.",
      meta: "", live: false
    },
    // The five Literary Criticism series (owner, 2026-11-30): one card each, named as on the Literary Criticism pages.
    {
      key: "history", title: "History of Literary Criticism", icon: "feather/book-open",
      blurb: "Practice sets for each period of criticism, from the classical critics to the middle of the twentieth century.",
      meta: series.history.length + " periods",
      href: "/quizzes/mcq/history-of-literary-criticism/", ages: series.history, live: seriesLive("history"), internal: true
    },
    {
      key: "theory", title: "Literary Theory", icon: "feather/layers",
      blurb: "Practice sets for each part of Literary Theory, chapter by chapter.",
      meta: series.theory.length + " parts",
      href: "/quizzes/mcq/literary-theory/", ages: series.theory, live: seriesLive("theory"), internal: true
    },
    {
      key: "cultural-studies", title: "Cultural Studies", icon: "feather/target",
      blurb: "Practice sets for Cultural Studies, planned chapter by chapter as the articles are published.",
      meta: series["cultural-studies"].length + " parts",
      href: "/quizzes/mcq/cultural-studies/", ages: series["cultural-studies"], live: seriesLive("cultural-studies"), internal: true
    },
    {
      key: "indian-poetics", title: "Indian Poetics", icon: "feather/file-text",
      blurb: "Practice sets for Indian Poetics, planned chapter by chapter as the articles are published.",
      meta: series["indian-poetics"].length + " parts",
      href: "/quizzes/mcq/indian-poetics/", ages: series["indian-poetics"], live: seriesLive("indian-poetics"), internal: true
    },
    {
      key: "key-terms", title: "Key Terms & Concepts", icon: "feather/book-open",
      blurb: "Practice sets on literary terms and concepts, planned as the articles on the terms are published.",
      meta: series["key-terms"].length + " parts",
      href: "/quizzes/mcq/key-terms-and-concepts/", ages: series["key-terms"], live: seriesLive("key-terms"), internal: true
    },
    {
      key: "up-pgt", title: "UP PGT English MCQs", icon: "tabler/school",
      blurb: "Day-by-day practice sets for the UP PGT English exam. The first " + pgtSeries.freeMax + " days are free.",
      meta: pgtSeries.total + " practice days",
      href: pgtSeries.base, live: true
    },
    {
      key: "net-paper-1", title: "UGC NET Paper 1 MCQs", icon: "tabler/list-check",
      blurb: "Practice for the General Paper, which is common to all NET subjects.",
      meta: "", href: net.href || "/exams/net/paper-1-mcqs/", live: !!net.available
    },
    {
      key: "up-ap", title: "UP Assistant Professor Paper 2 MCQs", icon: "tabler/building-bank",
      blurb: "English Literature practice for the UP Assistant Professor exam, Paper 2.",
      meta: "", href: "/exams/state-psc/up-assistant-professor/paper-2-mcqs/", live: !!ap.live
    }
  ];
  // American and Indian English: the card always opens its series page, which shows the plan of every age
  // (owner, 2026-11-30: "cards khulne par plan dikhai dena chahiye, usme coming soon aana chahiye").
  // `plan` = opens, but no set is live yet (chip says "View plan"); `live` = a set is live (chip says "Open").
  cards.forEach(function (c) {
    if (c.internal) {
      c.plan = !c.live;
      if (!c.live) c.meta += " · Questions coming soon";
    }
  });
  const bySeries = {};
  cards.forEach(function (c) { if (c.internal) bySeries[c.key] = c; });
  return { cards: cards, bySeries: bySeries };
};
