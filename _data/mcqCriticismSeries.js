// MCQ series pages: one page each under /quizzes/mcq/, with one card per hub of that series.
// Code comment, Hinglish allowed. Har series ek "tradition" hai _data/mcqSpec.json me.
// Pehle sirf Literary Criticism ke paanch series the (owner, 2026-11-30; tools/build-criticism-registry.js likhta hai);
// 2026-12-04 ko World Literature bhi isi list me jud gaya (tools/build-world-literature-registry.js), kyunki page
// bilkul generic hai — tradition ke hisaab se cards chunta hai. Page quizzes/mcq/criticism-series.njk saare bana deta hai.
module.exports = [
  {
    key: "history", path: "history-of-literary-criticism", name: "History of Literary Criticism", unit: "Period",
    title: "History of Literary Criticism MCQs — Practice by Period",
    description: "MCQ practice for the History of Literary Criticism, period by period, from the classical critics to the middle of the twentieth century.",
    lede: "Pick a period of criticism. Every answer carries its reason and a link back to the notes it came from.",
    seclede: "Each period has its own plan of sets of fifty questions. The questions are being written, so the sets open one at a time. Open a period to see its plan.",
    notesHref: "/literary-criticism/", icon: "feather/book-open"
  },
  {
    key: "theory", path: "literary-theory", name: "Literary Theory", unit: "Part",
    title: "Literary Theory MCQs — Practice by Part",
    description: "MCQ practice for Literary Theory, part by part, from form and structure to postmodern and contemporary theory.",
    lede: "Pick a part of Literary Theory. Every answer carries its reason and a link back to the notes it came from.",
    seclede: "Each part is planned chapter by chapter: a chapter gets its sets when its article is published. The questions are being written, so the sets open one at a time. Open a part to see its plan.",
    notesHref: "/literary-criticism/#literary-theory", icon: "feather/layers"
  },
  {
    key: "cultural-studies", path: "cultural-studies", name: "Cultural Studies", unit: "Part",
    title: "Cultural Studies MCQs — Practice by Part",
    description: "MCQ practice for Cultural Studies, part by part. The sets are planned chapter by chapter, as each article is published.",
    lede: "Pick a part of Cultural Studies. The notes are ready to read while the sets are being planned.",
    seclede: "No sets are planned yet. They are planned chapter by chapter, as each chapter's article is published. Open a part to read about it.",
    notesHref: "/literary-criticism/#cultural-studies", icon: "feather/target"
  },
  {
    key: "indian-poetics", path: "indian-poetics", name: "Indian Poetics", unit: "Part",
    title: "Indian Poetics MCQs — Practice by Part",
    description: "MCQ practice for Indian Poetics, part by part. The sets are planned chapter by chapter, as each article is published.",
    lede: "Pick a part of Indian Poetics. The notes are ready to read while the sets are being planned.",
    seclede: "No sets are planned yet. They are planned chapter by chapter, as each chapter's article is published. Open a part to read about it.",
    notesHref: "/literary-criticism/#indian-poetics", icon: "feather/file-text"
  },
  {
    key: "key-terms", path: "key-terms-and-concepts", name: "Key Terms & Concepts", unit: "Part",
    title: "Key Terms and Concepts MCQs — Practice by Part",
    description: "MCQ practice for Key Terms and Concepts, part by part. The sets are planned chapter by chapter, as each article is published.",
    lede: "Pick a part of Key Terms and Concepts. The notes are ready to read while the sets are being planned.",
    seclede: "No sets are planned yet. They are planned chapter by chapter, as the articles on the terms are published. Open a part to read about it.",
    notesHref: "/literary-criticism/#key-terms", icon: "feather/book-open"
  },
  // World Literature (owner, 2026-12-04). Iske hub region hain, chapters nahi: scope har region ke apne cards hain,
  // isliye set har hub ka pehle din se planned hai (article ka intezaar nahi).
  {
    key: "world", path: "world-literature", name: "World Literature", unit: "Region",
    title: "World Literature MCQs — Practice by Region",
    description: "MCQ practice for world literature, region by region: Greek, Roman, French, Russian, German, Italian, Spanish, Scandinavian, East Asian, West Asian, African, Australian, Canadian and Caribbean.",
    lede: "Pick a region. Every answer carries its reason and a link back to that region's own cards.",
    seclede: "Each region has its own plan of sets of fifty questions, drawn from the cards of that region. The questions are being written, so the sets open one at a time. Open a region to see its plan.",
    notesHref: "/world-literature/", icon: "feather/globe"
  }
];
