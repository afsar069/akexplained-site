// World Literature series (owner, 2026-12-04).
//
// PEHLA PLAN (usi din, subah): 14 region cards, har region me 4-5 chapters, aur ek chapter me
// teen-teen writers bhare hue. Owner ne cards to rakhe par andar ka plan badalwaya:
//
//   "countiry wise card sahi bane hai lekin country ke andar jo topics hai jo ek card me ek se
//    jyada hai , jese russian literature me ek card me ek se jyada writers hai, q ke yahan par koi
//    ages nahi hai to hame yahan literature ko alag trah se cover karna padega, yhan par jin topics
//    me writers nahi hai unke alag cards or writers ko apna alg card milna chahye jisse fir ham
//    unke works or live ko usi section me cover kar sakte hai"
//
// To ab niyam ye hai:
//   1. HAR WRITER KA APNA CARD. Turgenev, Dostoevsky aur Tolstoy teen alag cards, ek nahi — taaki
//      us writer ki LIFE aur uske WORKS ek hi jagah par aa sakein (owner ki apni wajah).
//   2. JO TOPIC WRITER NAHI HAI uska bhi apna card: introduction, movement, form, theatre, term,
//      kisi daur ka background. Jo line kisi ek writer ke kaam ki baat hai wo usi writer ke card me
//      rehti hai; jo saanjha vichaar hai wo apna card ban jaata hai.
//   3. YAHAN AGES NAHI HAIN, isliye region ki reed samay ka kram hai: background aur introduction
//      pehle, phir writer samay ke hisaab se, aur beech-beech me topic cards jahan wo lagte hain.
//
// `kind` ("writer" ya "topic") sirf plan padhne walon ke liye hai; page par kuch nahi badalta.
//
// OWNER APPROVED: 14 region cards, unke naam, kram aur summary waise hi hain. Sirf andar ka plan
// badla hai. Us waqt ek bhi article publish nahi hua tha (0 live), isliye koi pata nahi toota.
//
// DOHRAO NAHI (rule: ek topic ka ek hi ghar): Russian Formalism aur Bakhtin pehle se Literary Theory
// ke chapters hain; Plato, Aristotle aur Longinus History of Literary Criticism me hain; Key Terms
// ke shabd apni series me hain. In cards ki sub-lines un series par bhejti hain, dobara nahi likhtin.
//
// NET KYA KEHTA HAI (verify, 2026-12-04, official PDF padh kar): UGC NET Bureau ka asli English
// syllabus (code 30) SIRF das unit ke title deta hai — ek bhi topic ya writer ka naam nahi, aur uska
// NOTE kehta hai "These four units will cover all literatures in English." Isliye site par kabhi ye
// NAHI likhna ki world literature NET syllabus me hai. Jo sach hai: asli NET ke purane paper in
// writers ke sawal poochhte hain (hamare apne free 2012 ke paper me solah sawal). Poora record:
// docs/world-literature-scope.md
//
// TAGGING (rule 11): har region ka `node` uska taxonomy node hai. African, Australian, Canadian aur
// Caribbean ke node pehle se `new-literatures-in-english` ke neeche the; baaki das `period` node
// 2026-12-04 ko jude (owner ne approve kiya). IN NAYE WRITER CARDS ke apne nodes abhi NAHI hain —
// owner ki manzoori ke bina koi node nahi banta.
//
// ARTICLE: /notes/<slug>/. Article file aa jaate hi card khud link ban jata hai
// (tools/article-live.js) — koi `live: true` haath se nahi likhna.
// PICTURE: assets/world-literature/<naam>.webp (480 x 300, 200 KB se kam) + <naam>-240.webp
// (240 x 150), phir `image` aur `alt`. Tasveer na ho to card number dikhata hai — ye adhoora nahi,
// poora look hai.
//
// Sab kuch owner ka hai: koi bhi card ka naam badalna, jodna, hatana ya milana unka haq hai.

const { resolveChapter } = require("../tools/article-live.js");

const regions = [
  {
    slug: "greek-literature",
    image: "greek-literature",
    alt: "Painted interpretation of a Greek theatre overlooking the Aegean Sea.",
    name: "Greek Literature",
    node: "greek-literature",
    reading: "Read in English translation",
    summary:
      "The oldest tradition behind English literature: Homer's two epics, the tragedies and comedies of Athens, the lyric poets, and the first books of criticism.",
    chapters: [
      {
        title: "Introduction to Greek Literature",
        kind: "topic",
        people: "",
        slug: "greek-introduction",
        image: "greek-literature-introduction",
        alt: "Painted interpretation of a reader beside a painted Greek vase.",
        sub: [
          "What Greek literature is, and when it was written",
          "The archaic, classical and Hellenistic periods",
          "How Greek books reached English readers",
          "Plato, Aristotle and Longinus: read them in the Literary Criticism notes",
        ]
      },
      {
        title: "Greek Literature and the English Writers",
        kind: "topic",
        people: "",
        slug: "greek-literature-and-the-english-writers",
        image: "greek-literature-and-the-english-writers-painted",
        alt: "Painted illustration. An English folio and a Greek scroll side by side.",
        sub: [
          "Translation, from Chapman's Homer onwards",
          "Greek myth in English poetry",
          "Greek tragedy on the modern English stage",
          "Why English papers ask about Greek writers",
        ]
      },
      {
        title: "Homer",
        kind: "writer",
        people: "<i>The Iliad</i> &middot; <i>The Odyssey</i>",
        slug: "greek-homer",
        image: "greek-homer-painted",
        alt: "Modern painted interpretation of Homer.",
        sub: [
          "Who Homer was, as far as anyone knows",
          "The Iliad: the anger of Achilles",
          "The Odyssey: the return of Odysseus",
          "Homer in English: Chapman, Pope and the modern versions",
        ]
      },
      {
        title: "The Homeric Question",
        kind: "topic",
        people: "",
        slug: "greek-the-homeric-question",
        image: "greek-the-homeric-question-painted",
        alt: "Painted illustration. Greek singers passing on stories beneath a moonlit portico.",
        sub: [
          "Was there one Homer, or many singers",
          "Oral composition and the formula",
          "What the question changed in the reading of epic",
        ]
      },
      {
        title: "Epic Conventions",
        kind: "topic",
        people: "",
        slug: "greek-epic-conventions",
        image: "greek-epic-conventions-painted",
        alt: "Painted illustration. A lyre, a scroll and an ancient sailing ship beneath the figure of a Muse.",
        sub: [
          "The invocation of the Muse",
          "In medias res",
          "The epic simile and the fixed epithet",
          "The catalogue and the descent to the underworld",
          "What Virgil and Milton took from them",
        ]
      },
      {
        title: "Hesiod",
        kind: "writer",
        people: "<i>Theogony</i> &middot; <i>Works and Days</i>",
        slug: "greek-hesiod",
        image: "greek-hesiod-painted",
        alt: "Modern painted interpretation of Hesiod.",
        sub: [
          "His life and his quarrel with his brother",
          "Theogony: the birth of the gods",
          "Works and Days: the farmer's year, and the ages of man",
        ]
      },
      {
        title: "Sappho",
        kind: "writer",
        people: "the fragments &middot; the Sapphic stanza",
        slug: "greek-sappho",
        image: "greek-sappho-painted",
        alt: "Modern painted interpretation of Sappho.",
        sub: [
          "Her life on Lesbos, and what survives",
          "The fragments, and how they reach us",
          "The Sapphic stanza",
          "Sappho in English poetry",
        ]
      },
      {
        title: "Pindar",
        kind: "writer",
        people: "the <i>Epinician Odes</i>",
        slug: "greek-pindar",
        image: "greek-pindar-painted",
        alt: "Modern painted interpretation of Pindar.",
        sub: [
          "His life, and the victory ode",
          "The shape of a Pindaric ode",
          "The Pindaric ode in English: Jonson, Gray and Wordsworth",
        ]
      },
      {
        title: "The Greek Lyric Poets",
        kind: "topic",
        people: "Anacreon &middot; Alcaeus &middot; Simonides",
        slug: "greek-the-greek-lyric-poets",
        image: "greek-the-greek-lyric-poets-painted",
        alt: "Painted illustration. A lyre beside a painted Greek vase and a scroll.",
        sub: [
          "What lyric meant to the Greeks",
          "Anacreon, and the Anacreontic in English",
          "Alcaeus and Simonides",
          "Melic, elegiac and iambic verse",
        ]
      },
      {
        title: "Aesop",
        kind: "writer",
        people: "the <i>Fables</i>",
        slug: "greek-aesop",
        image: "greek-aesop-painted",
        alt: "Modern painted interpretation of Aesop.",
        sub: [
          "What is known, and what is only told, of his life",
          "The fables, and the beasts in them",
          "The moral at the end",
          "Caxton, L'Estrange, and the fable in English",
        ]
      },
      {
        title: "Theocritus",
        kind: "writer",
        people: "the <i>Idylls</i>",
        slug: "greek-theocritus",
        image: "greek-theocritus-painted",
        alt: "Modern painted interpretation of Theocritus.",
        sub: [
          "His life, and Sicily",
          "The Idylls",
          "The first pastoral poems",
          "What Virgil, Spenser and Milton took from him",
        ]
      },
      {
        title: "The Festival of Dionysus and the Greek Theatre",
        kind: "topic",
        people: "",
        slug: "greek-the-festival-of-dionysus-and-the-greek-theatre",
        image: "greek-the-festival-of-dionysus-and-the-greek-theatre-painted",
        alt: "Painted illustration. A procession approaching a Greek theatre, with a mask and vine leaves in the foreground.",
        sub: [
          "The City Dionysia and the competition",
          "The shape of the Greek theatre: orchestra, skene, parodos",
          "The chorus, the masks and the actors",
          "The satyr play",
        ]
      },
      {
        title: "Aeschylus",
        kind: "writer",
        people: "the <i>Oresteia</i> &middot; <i>Prometheus Bound</i> &middot; <i>The Persians</i>",
        slug: "greek-aeschylus",
        image: "greek-aeschylus-painted",
        alt: "Modern painted interpretation of Aeschylus.",
        sub: [
          "His life, and the wars he fought in",
          "The Oresteia: Agamemnon, The Libation Bearers, The Eumenides",
          "Prometheus Bound, and the Romantic poets",
          "What he added to tragedy",
        ]
      },
      {
        title: "Sophocles",
        kind: "writer",
        people: "<i>Oedipus Rex</i> &middot; <i>Antigone</i> &middot; <i>Electra</i>",
        slug: "greek-sophocles",
        image: "greek-sophocles-painted",
        alt: "Modern painted interpretation of Sophocles.",
        sub: [
          "His life and his long career",
          "Oedipus Rex: the model tragedy for Aristotle",
          "Antigone: law against conscience",
          "Electra, Ajax and Philoctetes",
          "The third actor, and the tragic irony named after him",
        ]
      },
      {
        title: "Euripides",
        kind: "writer",
        people: "<i>Medea</i> &middot; <i>Hippolytus</i> &middot; <i>The Bacchae</i>",
        slug: "greek-euripides",
        image: "greek-euripides-painted",
        alt: "Modern painted interpretation of Euripides.",
        sub: [
          "His life, and his reputation in his own time",
          "Medea and Hippolytus",
          "The Bacchae",
          "The deus ex machina, and the questioning of the gods",
        ]
      },
      {
        title: "The Shape of a Greek Tragedy",
        kind: "topic",
        people: "",
        slug: "greek-the-shape-of-a-greek-tragedy",
        image: "greek-the-shape-of-a-greek-tragedy-painted",
        alt: "Painted illustration. A chorus approaching the stage of an ancient Greek theatre.",
        sub: [
          "Prologue, parodos, episode, stasimon, exodos",
          "The chorus and the messenger speech",
          "Hamartia, peripeteia, anagnorisis and catharsis",
          "The terms themselves are explained in Key Terms and Concepts",
        ]
      },
      {
        title: "Aristophanes",
        kind: "writer",
        people: "<i>The Clouds</i> &middot; <i>The Frogs</i> &middot; <i>Lysistrata</i> &middot; <i>The Birds</i>",
        slug: "greek-aristophanes",
        image: "greek-aristophanes-painted",
        alt: "Modern painted interpretation of Aristophanes.",
        sub: [
          "His life, and comedy as public argument",
          "The Clouds, and the caricature of Socrates",
          "The Frogs: Aeschylus against Euripides",
          "Lysistrata and The Birds",
          "The parabasis and the comic chorus",
        ]
      },
      {
        title: "Menander",
        kind: "writer",
        people: "<i>Dyskolos</i> (The Bad-Tempered Man)",
        slug: "greek-menander",
        image: "greek-menander-painted",
        alt: "Modern painted interpretation of Menander.",
        sub: [
          "His life, and what survives of his plays",
          "The comedy of ordinary people",
          "Stock characters and the recognition plot",
          "What Plautus, Terence and English comedy took from him",
        ]
      },
      {
        title: "Old Comedy and New Comedy",
        kind: "topic",
        people: "",
        slug: "greek-old-comedy-and-new-comedy",
        image: "greek-old-comedy-and-new-comedy-painted",
        alt: "Painted illustration. Greek theatre masks above two comedy scenes, one outside and one at a household doorway.",
        sub: [
          "Old Comedy: politics, fantasy and personal attack",
          "Middle Comedy",
          "New Comedy: love, money and mistaken identity",
          "The line that runs to Shakespeare's comedies",
        ]
      },
      {
        title: "Herodotus",
        kind: "writer",
        people: "<i>The Histories</i>",
        slug: "greek-herodotus",
        image: "greek-herodotus-painted",
        alt: "Modern painted interpretation of Herodotus.",
        sub: [
          "His life and his travels",
          "The Histories, and the Persian Wars",
          "Story-telling, hearsay and the father of history",
        ]
      },
      {
        title: "Thucydides",
        kind: "writer",
        people: "<i>History of the Peloponnesian War</i>",
        slug: "greek-thucydides",
        image: "greek-thucydides-painted",
        alt: "Modern painted interpretation of Thucydides.",
        sub: [
          "His life, and his exile",
          "The History of the Peloponnesian War",
          "The speeches, and the Funeral Oration of Pericles",
          "His idea of evidence",
        ]
      },
      {
        title: "Plutarch",
        kind: "writer",
        people: "<i>Parallel Lives</i> &middot; <i>Moralia</i>",
        slug: "greek-plutarch",
        image: "greek-plutarch-painted",
        alt: "Modern painted interpretation of Plutarch.",
        sub: [
          "His life and his purpose",
          "The Parallel Lives",
          "North's translation, and Shakespeare's Roman plays",
        ]
      },
    ]
  },
  {
    slug: "roman-literature",
    image: "roman-literature",
    alt: "Painted interpretation of a reader with a scroll in a Roman portico.",
    name: "Roman Literature",
    node: "roman-literature",
    reading: "Read in English translation",
    summary:
      "The Latin writers Renaissance England read first and imitated most: Virgil, Ovid and Horace in poetry, Seneca in tragedy, Plautus and Terence in comedy, Juvenal in satire.",
    chapters: [
      {
        title: "Introduction to Roman Literature",
        kind: "topic",
        people: "",
        slug: "roman-introduction",
        image: "roman-literature-introduction",
        alt: "Painted interpretation of wax tablets and a stylus on the steps of a Roman forum.",
        sub: [
          "Latin literature and its Greek models",
          "From the Republic to the Empire",
          "How Latin books reached English readers",
          "Why English papers ask about Roman writers",
        ]
      },
      {
        title: "The Golden Age and the Silver Age",
        kind: "topic",
        people: "",
        slug: "roman-the-golden-age-and-the-silver-age",
        image: "roman-the-golden-age-and-the-silver-age-painted",
        alt: "Painted illustration. Two arches frame Roman buildings in gold and silver light, with writing tablets in front.",
        sub: [
          "What the two names mean, and who put them there",
          "The Augustan age at Rome",
          "The Silver Age after Augustus",
          "Why English critics borrowed the word Augustan",
        ]
      },
      {
        title: "Plautus",
        kind: "writer",
        people: "<i>Miles Gloriosus</i> &middot; <i>Menaechmi</i> &middot; <i>Aulularia</i>",
        slug: "roman-plautus",
        image: "roman-plautus-painted",
        alt: "Modern painted interpretation of Plautus.",
        sub: [
          "His life, and comedy for a Roman crowd",
          "Menaechmi, and The Comedy of Errors",
          "The braggart soldier and the clever slave",
          "Song, slapstick and the Roman stage",
        ]
      },
      {
        title: "Terence",
        kind: "writer",
        people: "<i>Andria</i> &middot; <i>Adelphoe</i> &middot; <i>Eunuchus</i>",
        slug: "roman-terence",
        image: "roman-terence-painted",
        alt: "Modern painted interpretation of Terence.",
        sub: [
          "His life, from slave to playwright",
          "The double plot",
          "His Latin, and the schoolroom",
          "Terence and the English comedy of manners",
        ]
      },
      {
        title: "Roman Comedy and the English Stage",
        kind: "topic",
        people: "",
        slug: "roman-comedy-and-the-english-stage",
        image: "roman-comedy-and-the-english-stage-painted",
        alt: "Painted illustration. A Roman comedy mask beside an illustration of an English playhouse.",
        sub: [
          "The five-act structure",
          "Stock characters from Rome to the Renaissance",
          "What Shakespeare and Jonson took from Plautus and Terence",
        ]
      },
      {
        title: "Cicero",
        kind: "writer",
        people: "<i>De Oratore</i> &middot; the letters &middot; the orations",
        slug: "roman-cicero",
        image: "roman-cicero-painted",
        alt: "Modern painted interpretation of Cicero.",
        sub: [
          "His life, and the end of the Republic",
          "The orations",
          "De Oratore, and the training of a speaker",
          "Ciceronian prose and the English sentence",
        ]
      },
      {
        title: "Lucretius",
        kind: "writer",
        people: "<i>De Rerum Natura</i>",
        slug: "roman-lucretius",
        image: "roman-lucretius-painted",
        alt: "Modern painted interpretation of Lucretius.",
        sub: [
          "His life, as little as is known of it",
          "De Rerum Natura: the nature of things",
          "Epicurean thought in verse",
          "Lucretius and the English poets",
        ]
      },
      {
        title: "Catullus",
        kind: "writer",
        people: "the <i>Carmina</i>",
        slug: "roman-catullus",
        image: "roman-catullus-painted",
        alt: "Modern painted interpretation of Catullus.",
        sub: [
          "His life, and the circle of the new poets",
          "The Lesbia poems",
          "The short poem, the insult and the wedding song",
          "Catullus in English translation",
        ]
      },
      {
        title: "The Roman Love Elegy",
        kind: "topic",
        people: "Propertius &middot; Tibullus &middot; Gallus",
        slug: "roman-the-roman-love-elegy",
        image: "roman-the-roman-love-elegy-painted",
        alt: "Painted illustration. Folded love poems, a stylus and a rose.",
        sub: [
          "What a Latin elegy is, and its couplet",
          "Propertius and Cynthia",
          "Tibullus and Delia",
          "Ovid's Amores in the same line",
          "The elegy in English, and how its meaning changed",
        ]
      },
      {
        title: "Virgil",
        kind: "writer",
        people: "<i>The Aeneid</i> &middot; <i>Eclogues</i> &middot; <i>Georgics</i>",
        slug: "roman-virgil",
        image: "roman-virgil-painted",
        alt: "Modern painted interpretation of Virgil.",
        sub: [
          "His life, and the age of Augustus",
          "The Eclogues, and the pastoral",
          "The Georgics",
          "The Aeneid: Rome's epic",
          "Virgil in Dante, Spenser and Milton",
        ]
      },
      {
        title: "The Pastoral and the Epic Simile",
        kind: "topic",
        people: "",
        slug: "roman-the-pastoral-and-the-epic-simile",
        image: "roman-the-pastoral-and-the-epic-simile-painted",
        alt: "Painted illustration. A shepherd plays a pipe near his flock while a ship appears in the clouds.",
        sub: [
          "What a pastoral is, from Theocritus to Virgil",
          "The shepherd, the singing match and the golden age",
          "The epic simile, from Homer to Milton",
          "The English pastoral: Spenser, Milton and after",
        ]
      },
      {
        title: "Horace",
        kind: "writer",
        people: "the <i>Odes</i> &middot; the <i>Satires</i> &middot; the <i>Ars Poetica</i>",
        slug: "roman-horace",
        image: "roman-horace-painted",
        alt: "Modern painted interpretation of Horace.",
        sub: [
          "His life, and his farm",
          "The Odes, and the Horatian stanza in English",
          "The Satires and the Epistles",
          "Carpe diem and the golden mean",
          "The Ars Poetica is treated in the Literary Criticism notes",
        ]
      },
      {
        title: "Livy",
        kind: "writer",
        people: "<i>Ab Urbe Condita</i> (The History of Rome)",
        slug: "roman-livy",
        image: "roman-livy-painted",
        alt: "Modern painted interpretation of Livy.",
        sub: [
          "His life and his great history",
          "The founding stories: Romulus, Lucretia, Horatius",
          "Livy in Shakespeare and in Machiavelli",
        ]
      },
      {
        title: "Ovid",
        kind: "writer",
        people: "<i>Metamorphoses</i> &middot; <i>Amores</i> &middot; <i>Ars Amatoria</i>",
        slug: "roman-ovid",
        image: "roman-ovid-painted",
        alt: "Modern painted interpretation of Ovid.",
        sub: [
          "His life, and his exile to the Black Sea",
          "Metamorphoses: the book of changes",
          "Amores, Heroides and Ars Amatoria",
          "Ovid and the Elizabethans",
        ]
      },
      {
        title: "Seneca",
        kind: "writer",
        people: "<i>Phaedra</i> &middot; <i>Medea</i> &middot; <i>Thyestes</i> &middot; the <i>Letters</i>",
        slug: "roman-seneca",
        image: "roman-seneca-painted",
        alt: "Modern painted interpretation of Seneca.",
        sub: [
          "His life at Nero's court",
          "The tragedies",
          "The Stoic letters and essays",
          "Closet drama",
        ]
      },
      {
        title: "Senecan Tragedy and the English Revenge Play",
        kind: "topic",
        people: "",
        slug: "roman-senecan-tragedy-and-the-english-revenge-play",
        image: "roman-senecan-tragedy-and-the-english-revenge-play-painted",
        alt: "Painted illustration. A lantern and a Roman tragedy scroll beside a shadow cast on an English stage.",
        sub: [
          "What the Elizabethans took from Seneca",
          "The ghost, the revenger and the blood on stage",
          "Kyd, Marlowe and Hamlet",
          "The chorus and the sententious speech",
        ]
      },
      {
        title: "Petronius",
        kind: "writer",
        people: "<i>Satyricon</i>",
        slug: "roman-petronius",
        image: "roman-petronius-painted",
        alt: "Modern painted interpretation of Petronius.",
        sub: [
          "His life, and Nero's court",
          "The Satyricon, and what survives of it",
          "Trimalchio's feast",
          "The first novel in Europe, as some call it",
        ]
      },
      {
        title: "Quintilian",
        kind: "writer",
        people: "<i>Institutio Oratoria</i>",
        slug: "roman-quintilian",
        image: "roman-quintilian-painted",
        alt: "Modern painted interpretation of Quintilian.",
        sub: [
          "His life, and teaching as a trade",
          "The Institutio Oratoria",
          "Rhetoric, and the Renaissance schoolroom",
        ]
      },
      {
        title: "Martial",
        kind: "writer",
        people: "the <i>Epigrams</i>",
        slug: "roman-martial",
        image: "roman-martial-painted",
        alt: "Modern painted interpretation of Martial.",
        sub: [
          "His life in Rome and in Spain",
          "The Epigrams",
          "The shape of an epigram, and its sting",
          "Martial, Jonson and the English epigram",
        ]
      },
      {
        title: "Tacitus",
        kind: "writer",
        people: "<i>Annals</i> &middot; <i>Histories</i> &middot; <i>Agricola</i> &middot; <i>Germania</i>",
        slug: "roman-tacitus",
        image: "roman-tacitus-painted",
        alt: "Modern painted interpretation of Tacitus.",
        sub: [
          "His life, and writing under emperors",
          "The Annals and the Histories",
          "Agricola and Germania",
          "His short, hard sentences, and the English historians",
        ]
      },
      {
        title: "Juvenal",
        kind: "writer",
        people: "the <i>Satires</i>",
        slug: "roman-juvenal",
        image: "roman-juvenal-painted",
        alt: "Modern painted interpretation of Juvenal.",
        sub: [
          "His life, as far as it is known",
          "The Satires, and the anger in them",
          "Bread and circuses",
          "Johnson's London and The Vanity of Human Wishes",
        ]
      },
      {
        title: "Horatian and Juvenalian Satire",
        kind: "topic",
        people: "",
        slug: "roman-horatian-and-juvenalian-satire",
        image: "roman-horatian-and-juvenalian-satire-painted",
        alt: "Painted illustration. A laughing mask and an angry mask alongside Roman writing tablets.",
        sub: [
          "The smiling satirist and the angry one",
          "Persius between them",
          "Dryden on satire",
          "Pope, Swift and the English satirists",
        ]
      },
      {
        title: "Apuleius",
        kind: "writer",
        people: "<i>The Golden Ass</i> (Metamorphoses)",
        slug: "roman-apuleius",
        image: "roman-apuleius-painted",
        alt: "Modern painted interpretation of Apuleius.",
        sub: [
          "His life, and his trial for magic",
          "The Golden Ass",
          "Cupid and Psyche",
          "The tale within the tale",
        ]
      },
    ]
  },
  {
    slug: "french-literature",
    image: "french-literature",
    alt: "Painted interpretation of a bookseller beside the Seine.",
    name: "French Literature",
    node: "french-literature",
    reading: "Read in English translation",
    summary:
      "From the Song of Roland and Montaigne's essays to Racine and Moliere, the realist novel, Symbolism and existentialism. For a thousand years this is the tradition closest to English literature.",
    chapters: [
      {
        title: "Introduction to French Literature",
        kind: "topic",
        people: "",
        slug: "french-introduction",
        image: "french-literature-introduction",
        alt: "Painted interpretation of books and a quill beside a rainy window.",
        sub: [
          "French literature and English literature, side by side",
          "The periods, from the medieval to the modern",
          "Translation, and what English writers took from French",
          "Why English papers ask about French writers",
        ]
      },
      {
        title: "The Song of Roland and the Chanson de Geste",
        kind: "topic",
        people: "",
        slug: "french-the-song-of-roland-and-the-chanson-de-geste",
        image: "french-the-song-of-roland-and-the-chanson-de-geste-painted",
        alt: "Painted illustration. A horn and an illuminated manuscript at a rocky pass.",
        sub: [
          "What a chanson de geste is",
          "The Song of Roland: Roncevaux and the rearguard",
          "The laisse and the assonance",
          "The matter of France, and the English romances",
        ]
      },
      {
        title: "Chretien de Troyes",
        kind: "writer",
        people: "<i>Yvain</i> &middot; <i>Lancelot</i> &middot; <i>Perceval</i>",
        slug: "french-chretien-de-troyes",
        image: "french-chretien-de-troyes-painted",
        alt: "Modern painted interpretation of Chretien de Troyes.",
        sub: [
          "His life, as little as is known of it",
          "The Arthurian romances",
          "Lancelot, and courtly love",
          "Perceval, and the grail",
          "Chretien, Malory and the English Arthur",
        ]
      },
      {
        title: "The Roman de la Rose and the Dream Allegory",
        kind: "topic",
        people: "Guillaume de Lorris &middot; Jean de Meun",
        slug: "french-the-roman-de-la-rose-and-the-dream-allegory",
        image: "french-the-roman-de-la-rose-and-the-dream-allegory-painted",
        alt: "Painted illustration. A dreamer approaching a rose in a walled garden.",
        sub: [
          "The two parts, and their two writers",
          "The dream vision as a shape",
          "Allegory and the garden",
          "Chaucer's Romaunt of the Rose",
        ]
      },
      {
        title: "Francois Villon",
        kind: "writer",
        people: "<i>Le Testament</i> &middot; <i>Ballade des dames du temps jadis</i>",
        slug: "french-francois-villon",
        image: "french-francois-villon-painted",
        alt: "Modern painted interpretation of Francois Villon.",
        sub: [
          "His life, and his crimes",
          "Le Testament and Le Lais",
          "The ballade, and its refrain",
          "Rossetti's translation and the English taste for Villon",
        ]
      },
      {
        title: "Francois Rabelais",
        kind: "writer",
        people: "<i>Gargantua and Pantagruel</i>",
        slug: "french-francois-rabelais",
        image: "french-francois-rabelais-painted",
        alt: "Modern painted interpretation of Francois Rabelais.",
        sub: [
          "His life: monk, doctor, writer",
          "Gargantua and Pantagruel",
          "The abbey of Theleme",
          "The word Rabelaisian",
        ]
      },
      {
        title: "Michel de Montaigne",
        kind: "writer",
        people: "the <i>Essais</i>",
        slug: "french-michel-de-montaigne",
        image: "french-michel-de-montaigne-painted",
        alt: "Modern painted interpretation of Michel de Montaigne.",
        sub: [
          "His life, and his tower",
          "The Essais, and the birth of the essay",
          "Of Cannibals, Of Experience, Of the Education of Children",
          "Florio's translation, Shakespeare and Bacon",
        ]
      },
      {
        title: "The Pleiade: Ronsard and Du Bellay",
        kind: "topic",
        people: "Pierre de Ronsard &middot; Joachim du Bellay",
        slug: "french-the-pleiade-ronsard-and-du-bellay",
        image: "french-the-pleiade-ronsard-and-du-bellay-painted",
        alt: "Painted illustration. A poet's folios and quill beneath seven stars.",
        sub: [
          "The group, and its programme",
          "Du Bellay's Defence and Illustration of the French Language",
          "Ronsard's sonnets and odes",
          "The Pleiade and the English sonneteers",
        ]
      },
      {
        title: "The Three Unities and French Neoclassical Rule",
        kind: "topic",
        people: "Nicolas Boileau",
        slug: "french-the-three-unities-and-french-neoclassical-rule",
        image: "french-the-three-unities-and-french-neoclassical-rule-painted",
        alt: "Painted illustration. Two actors beneath a clock on a single French theatre set.",
        sub: [
          "Action, time and place",
          "Boileau's Art Poetique",
          "The quarrel over Le Cid",
          "Dryden's Essay of Dramatick Poesie, and the English answer",
        ]
      },
      {
        title: "Pierre Corneille",
        kind: "writer",
        people: "<i>Le Cid</i> &middot; <i>Horace</i> &middot; <i>Cinna</i>",
        slug: "french-pierre-corneille",
        image: "french-pierre-corneille-painted",
        alt: "Modern painted interpretation of Pierre Corneille.",
        sub: [
          "His life, and the quarrel over Le Cid",
          "Le Cid: love against honour",
          "The Roman tragedies",
          "His idea of the tragic hero",
        ]
      },
      {
        title: "Moliere",
        kind: "writer",
        people: "<i>Tartuffe</i> &middot; <i>The Misanthrope</i> &middot; <i>The Miser</i>",
        slug: "french-moliere",
        image: "french-moliere-painted",
        alt: "Modern painted interpretation of Moliere.",
        sub: [
          "His life in the theatre",
          "Tartuffe, and the trouble it caused",
          "The Misanthrope and The Would-be Gentleman",
          "The comedy of manners, and the English Restoration stage",
        ]
      },
      {
        title: "Jean Racine",
        kind: "writer",
        people: "<i>Phedre</i> &middot; <i>Andromaque</i> &middot; <i>Berenice</i>",
        slug: "french-jean-racine",
        image: "french-jean-racine-painted",
        alt: "Modern painted interpretation of Jean Racine.",
        sub: [
          "His life, and Port-Royal",
          "Phedre",
          "Andromaque and Berenice",
          "The plain stage, the few characters, the single day",
        ]
      },
      {
        title: "Madame de Lafayette",
        kind: "writer",
        people: "<i>The Princess of Cleves</i>",
        slug: "french-madame-de-lafayette",
        image: "french-madame-de-lafayette-painted",
        alt: "Modern painted interpretation of Madame de Lafayette.",
        sub: [
          "Her life at court",
          "The Princess of Cleves",
          "Why it is called the first modern French novel",
          "Feeling kept hidden",
        ]
      },
      {
        title: "Jean de La Fontaine",
        kind: "writer",
        people: "the <i>Fables</i>",
        slug: "french-jean-de-la-fontaine",
        image: "french-jean-de-la-fontaine-painted",
        alt: "Modern painted interpretation of Jean de La Fontaine.",
        sub: [
          "His life, and his patrons",
          "The Fables",
          "Aesop retold in French verse",
          "The fable as a form in Europe",
        ]
      },
      {
        title: "Voltaire",
        kind: "writer",
        people: "<i>Candide</i> &middot; <i>Letters on England</i>",
        slug: "french-voltaire",
        image: "french-voltaire-painted",
        alt: "Modern painted interpretation of Voltaire.",
        sub: [
          "His life, his exile and his fame",
          "Candide, and the best of all possible worlds",
          "Letters on England",
          "Voltaire on Shakespeare",
        ]
      },
      {
        title: "Jean-Jacques Rousseau",
        kind: "writer",
        people: "<i>The Confessions</i> &middot; <i>The Social Contract</i> &middot; <i>Emile</i>",
        slug: "french-jean-jacques-rousseau",
        image: "french-jean-jacques-rousseau-painted",
        alt: "Modern painted interpretation of Jean-Jacques Rousseau.",
        sub: [
          "His life, told in his own book",
          "The Confessions, and modern autobiography",
          "The Social Contract and Emile",
          "Rousseau and the English Romantics",
        ]
      },
      {
        title: "Denis Diderot",
        kind: "writer",
        people: "the <i>Encyclopedie</i> &middot; <i>Rameau's Nephew</i>",
        slug: "french-denis-diderot",
        image: "french-denis-diderot-painted",
        alt: "Modern painted interpretation of Denis Diderot.",
        sub: [
          "His life, and the Encyclopedie",
          "Rameau's Nephew and Jacques the Fatalist",
          "His writing on the theatre",
          "The Enlightenment in one career",
        ]
      },
      {
        title: "Pierre Beaumarchais",
        kind: "writer",
        people: "<i>The Barber of Seville</i> &middot; <i>The Marriage of Figaro</i>",
        slug: "french-pierre-beaumarchais",
        image: "french-pierre-beaumarchais-painted",
        alt: "Modern painted interpretation of Pierre Beaumarchais.",
        sub: [
          "His life, and his many trades",
          "The Barber of Seville",
          "The Marriage of Figaro",
          "A servant who answers back, before the revolution",
        ]
      },
      {
        title: "Stendhal",
        kind: "writer",
        people: "<i>The Red and the Black</i> &middot; <i>The Charterhouse of Parma</i>",
        slug: "french-stendhal",
        image: "french-stendhal-painted",
        alt: "Modern painted interpretation of Stendhal.",
        sub: [
          "His life, and Napoleon's armies",
          "The Red and the Black",
          "The Charterhouse of Parma",
          "The novel as a mirror on the road",
        ]
      },
      {
        title: "Honore de Balzac",
        kind: "writer",
        people: "<i>La Comedie Humaine</i> &middot; <i>Pere Goriot</i> &middot; <i>Eugenie Grandet</i>",
        slug: "french-honore-de-balzac",
        image: "french-honore-de-balzac-painted",
        alt: "Modern painted interpretation of Honore de Balzac.",
        sub: [
          "His life, and his debts",
          "La Comedie Humaine: one world in many books",
          "Pere Goriot and Eugenie Grandet",
          "The recurring character",
          "Balzac and the English realists",
        ]
      },
      {
        title: "Victor Hugo",
        kind: "writer",
        people: "<i>Les Miserables</i> &middot; <i>Notre-Dame de Paris</i> &middot; the poems",
        slug: "french-victor-hugo",
        image: "french-victor-hugo-painted",
        alt: "Modern painted interpretation of Victor Hugo.",
        sub: [
          "His life, his politics and his exile",
          "Notre-Dame de Paris",
          "Les Miserables",
          "The preface to Cromwell, and French Romantic drama",
          "Hugo the poet",
        ]
      },
      {
        title: "Alexandre Dumas",
        kind: "writer",
        people: "<i>The Three Musketeers</i> &middot; <i>The Count of Monte Cristo</i>",
        slug: "french-alexandre-dumas",
        image: "french-alexandre-dumas-painted",
        alt: "Modern painted interpretation of Alexandre Dumas.",
        sub: [
          "His life, and his workshop of collaborators",
          "The Three Musketeers",
          "The Count of Monte Cristo",
          "The serial novel, and its English readers",
        ]
      },
      {
        title: "Gustave Flaubert",
        kind: "writer",
        people: "<i>Madame Bovary</i> &middot; <i>Sentimental Education</i> &middot; <i>Three Tales</i>",
        slug: "french-gustave-flaubert",
        image: "french-gustave-flaubert-painted",
        alt: "Modern painted interpretation of Gustave Flaubert.",
        sub: [
          "His life, and his years over one book",
          "Madame Bovary, and the trial",
          "Sentimental Education and A Simple Heart",
          "Le mot juste, and free indirect style",
          "Flaubert and the English novel",
        ]
      },
      {
        title: "Charles Baudelaire",
        kind: "writer",
        people: "<i>Les Fleurs du Mal</i> &middot; <i>Le Spleen de Paris</i>",
        slug: "french-charles-baudelaire",
        image: "french-charles-baudelaire-painted",
        alt: "Modern painted interpretation of Charles Baudelaire.",
        sub: [
          "His life in Paris",
          "Les Fleurs du Mal, and the trial",
          "Correspondences, and the idea of the symbol",
          "The flaneur and the modern city",
          "Baudelaire, Swinburne and Eliot",
        ]
      },
      {
        title: "Symbolism and the English Poets",
        kind: "topic",
        people: "",
        slug: "french-symbolism-and-the-english-poets",
        image: "french-symbolism-and-the-english-poets-painted",
        alt: "Painted illustration. A swan and its reflection beside a book on a moonlit shore.",
        sub: [
          "What the Symbolists wanted",
          "Suggestion against statement",
          "Arthur Symons and The Symbolist Movement in Literature",
          "Yeats, Eliot and the English inheritance",
        ]
      },
      {
        title: "Paul Verlaine",
        kind: "writer",
        people: "<i>Romances sans paroles</i> &middot; <i>Art poetique</i>",
        slug: "french-paul-verlaine",
        image: "french-paul-verlaine-painted",
        alt: "Modern painted interpretation of Paul Verlaine.",
        sub: [
          "His life, and Rimbaud",
          "Music before everything",
          "His verse, and what English poets heard in it",
        ]
      },
      {
        title: "Arthur Rimbaud",
        kind: "writer",
        people: "<i>Une Saison en Enfer</i> &middot; <i>Illuminations</i> &middot; <i>Le Bateau ivre</i>",
        slug: "french-arthur-rimbaud",
        image: "french-arthur-rimbaud-painted",
        alt: "Modern painted interpretation of Arthur Rimbaud.",
        sub: [
          "His short writing life, and his silence after it",
          "Le Bateau ivre",
          "A Season in Hell and Illuminations",
          "The letters on the seer",
        ]
      },
      {
        title: "Stephane Mallarme",
        kind: "writer",
        people: "<i>L'Apres-midi d'un faune</i> &middot; <i>Un Coup de des</i>",
        slug: "french-stephane-mallarme",
        image: "french-stephane-mallarme-painted",
        alt: "Modern painted interpretation of Stephane Mallarme.",
        sub: [
          "His life, and his Tuesday evenings",
          "The difficult poem",
          "A Throw of the Dice, and the page as a space",
          "Mallarme and modern poetics",
        ]
      },
      {
        title: "Emile Zola",
        kind: "writer",
        people: "<i>Germinal</i> &middot; <i>Nana</i> &middot; <i>Therese Raquin</i>",
        slug: "french-emile-zola",
        image: "french-emile-zola-painted",
        alt: "Modern painted interpretation of Emile Zola.",
        sub: [
          "His life, and the Dreyfus affair",
          "The Rougon-Macquart novels",
          "Germinal and Nana",
          "The Experimental Novel",
          "J'accuse",
        ]
      },
      {
        title: "Naturalism",
        kind: "topic",
        people: "",
        slug: "french-naturalism",
        image: "french-naturalism-painted",
        alt: "Painted illustration. A writer studying factory rooftops from a room with an open notebook.",
        sub: [
          "What naturalism claims about people",
          "Heredity, environment and the moment",
          "Zola's theory, and the Goncourt brothers",
          "Naturalism on the stage, and in English fiction",
        ]
      },
      {
        title: "Guy de Maupassant",
        kind: "writer",
        people: "<i>Boule de Suif</i> &middot; <i>The Necklace</i> &middot; <i>Bel-Ami</i>",
        slug: "french-guy-de-maupassant",
        image: "french-guy-de-maupassant-painted",
        alt: "Modern painted interpretation of Guy de Maupassant.",
        sub: [
          "His life, and Flaubert's teaching",
          "The short stories",
          "Boule de Suif and The Necklace",
          "The twist, and the plain telling",
        ]
      },
      {
        title: "Marcel Proust",
        kind: "writer",
        people: "<i>In Search of Lost Time</i>",
        slug: "french-marcel-proust",
        image: "french-marcel-proust-painted",
        alt: "Modern painted interpretation of Marcel Proust.",
        sub: [
          "His life, and his cork-lined room",
          "In Search of Lost Time: the seven parts",
          "Swann's Way, and the madeleine",
          "Involuntary memory",
          "Proust in English: Scott Moncrieff and after",
        ]
      },
      {
        title: "Andre Gide",
        kind: "writer",
        people: "<i>The Immoralist</i> &middot; <i>The Counterfeiters</i>",
        slug: "french-andre-gide",
        image: "french-andre-gide-painted",
        alt: "Modern painted interpretation of Andre Gide.",
        sub: [
          "His life, and his journals",
          "The Immoralist and Strait is the Gate",
          "The Counterfeiters, and the novel inside the novel",
          "The acte gratuit",
        ]
      },
      {
        title: "Jean-Paul Sartre",
        kind: "writer",
        people: "<i>Nausea</i> &middot; <i>Being and Nothingness</i> &middot; <i>No Exit</i>",
        slug: "french-jean-paul-sartre",
        image: "french-jean-paul-sartre-painted",
        alt: "Modern painted interpretation of Jean-Paul Sartre.",
        sub: [
          "His life, and the Nobel Prize he refused",
          "Nausea",
          "No Exit and The Flies",
          "Existentialism is a Humanism",
          "What is Literature?, and the committed writer",
        ]
      },
      {
        title: "Simone de Beauvoir",
        kind: "writer",
        people: "<i>The Second Sex</i> &middot; <i>The Mandarins</i>",
        slug: "french-simone-de-beauvoir",
        image: "french-simone-de-beauvoir-painted",
        alt: "Modern painted interpretation of Simone de Beauvoir.",
        sub: [
          "Her life and her memoirs",
          "The Second Sex",
          "One is not born, but rather becomes, a woman",
          "The Mandarins",
          "Her place in feminist theory: see the Literary Theory notes",
        ]
      },
      {
        title: "Existentialism",
        kind: "topic",
        people: "",
        slug: "french-existentialism",
        image: "french-existentialism-painted",
        alt: "Painted illustration. A lone figure facing a fork in a Paris street at night.",
        sub: [
          "Existence before essence",
          "Freedom, choice and bad faith",
          "The absurd",
          "What English and Indian writers took from it",
        ]
      },
      {
        title: "Albert Camus",
        kind: "writer",
        people: "<i>The Outsider</i> &middot; <i>The Myth of Sisyphus</i> &middot; <i>The Plague</i>",
        slug: "french-albert-camus",
        image: "french-albert-camus-painted",
        alt: "Modern painted interpretation of Albert Camus.",
        sub: [
          "His life, and Algeria",
          "The Outsider",
          "The Myth of Sisyphus",
          "The Plague and The Rebel",
          "His quarrel with Sartre",
        ]
      },
      {
        title: "Eugene Ionesco",
        kind: "writer",
        people: "<i>The Bald Soprano</i> &middot; <i>Rhinoceros</i> &middot; <i>The Chairs</i>",
        slug: "french-eugene-ionesco",
        image: "french-eugene-ionesco-painted",
        alt: "Modern painted interpretation of Eugene Ionesco.",
        sub: [
          "His life, and the English phrasebook that began it",
          "The Bald Soprano",
          "Rhinoceros and The Chairs",
          "Language that has stopped meaning anything",
        ]
      },
      {
        title: "The Theatre of the Absurd",
        kind: "topic",
        people: "",
        slug: "french-the-theatre-of-the-absurd",
        image: "french-the-theatre-of-the-absurd-painted",
        alt: "Painted illustration. Two mismatched chairs on a bare stage beneath a distorted clock.",
        sub: [
          "Martin Esslin and the name",
          "A world without sense, and a stage to match",
          "Ionesco, Genet, Adamov",
          "Beckett and Pinter: read them in the British notes",
        ]
      },
      {
        title: "Jean Genet",
        kind: "writer",
        people: "<i>The Maids</i> &middot; <i>The Balcony</i> &middot; <i>The Thief's Journal</i>",
        slug: "french-jean-genet",
        image: "french-jean-genet-painted",
        alt: "Modern painted interpretation of Jean Genet.",
        sub: [
          "His life, from prison to the stage",
          "The Maids and The Balcony",
          "The Thief's Journal",
          "Ritual, role and the theatre of cruelty",
        ]
      },
    ]
  },
  {
    slug: "russian-literature",
    image: "russian-literature",
    alt: "Painted interpretation of a writer at a frosted window.",
    name: "Russian Literature",
    node: "russian-literature",
    reading: "Read in English translation",
    summary:
      "Pushkin and Gogol, the great novels of Turgenev, Dostoevsky and Tolstoy, Chekhov's plays and short stories, and the Soviet century.",
    chapters: [
      {
        title: "Introduction to Russian Literature",
        kind: "topic",
        people: "",
        slug: "russian-introduction",
        image: "russian-literature-introduction",
        alt: "Painted interpretation of a notebook on the bank of a broad Russian river.",
        sub: [
          "Russian literature and its English readers",
          "The nineteenth century: the golden age of the Russian novel",
          "The Soviet century, and writing under the state",
          "Russian Formalism and Bakhtin: read them in the Literary Theory notes",
        ]
      },
      {
        title: "The Russian Novel in English Translation",
        kind: "topic",
        people: "Constance Garnett",
        slug: "russian-the-russian-novel-in-english-translation",
        image: "russian-the-russian-novel-in-english-translation-painted",
        alt: "Painted illustration. Two books side by side on a desk beneath a snowy window.",
        sub: [
          "How the Russian novel reached England",
          "Constance Garnett, and the translators after her",
          "What changes between one translation and another",
          "Why English papers ask about Russian writers",
        ]
      },
      {
        title: "Alexander Pushkin",
        kind: "writer",
        people: "<i>Eugene Onegin</i> &middot; <i>The Bronze Horseman</i> &middot; <i>Boris Godunov</i>",
        slug: "russian-alexander-pushkin",
        image: "russian-alexander-pushkin-painted",
        alt: "Modern painted interpretation of Alexander Pushkin.",
        sub: [
          "His life, and the duel that ended it",
          "Eugene Onegin",
          "The Bronze Horseman and Boris Godunov",
          "The Queen of Spades and the tales",
          "Why Russians call him the beginning",
        ]
      },
      {
        title: "The Onegin Stanza and the Novel in Verse",
        kind: "topic",
        people: "",
        slug: "russian-the-onegin-stanza-and-the-novel-in-verse",
        image: "russian-the-onegin-stanza-and-the-novel-in-verse-painted",
        alt: "Painted illustration. A page of verse beside a carriage in a winter landscape.",
        sub: [
          "The fourteen lines, and how they rhyme",
          "Telling a story in stanzas",
          "The narrator who talks to the reader",
          "Nabokov, Arndt and the trouble of translating it",
        ]
      },
      {
        title: "Mikhail Lermontov",
        kind: "writer",
        people: "<i>A Hero of Our Time</i> &middot; <i>The Demon</i>",
        slug: "russian-mikhail-lermontov",
        image: "russian-mikhail-lermontov-painted",
        alt: "Modern painted interpretation of Mikhail Lermontov.",
        sub: [
          "His life, and his own early duel",
          "A Hero of Our Time, and its five parts",
          "Pechorin",
          "The Demon and the lyrics",
        ]
      },
      {
        title: "The Superfluous Man",
        kind: "topic",
        people: "",
        slug: "russian-the-superfluous-man",
        image: "russian-the-superfluous-man-painted",
        alt: "Painted illustration. A solitary man sitting at the edge of a dimly lit salon.",
        sub: [
          "Where the name comes from",
          "Onegin, Pechorin, Oblomov, Rudin",
          "The clever man with nothing to do",
          "What the type says about its century",
        ]
      },
      {
        title: "Nikolai Gogol",
        kind: "writer",
        people: "<i>Dead Souls</i> &middot; <i>The Overcoat</i> &middot; <i>The Government Inspector</i>",
        slug: "russian-nikolai-gogol",
        image: "russian-nikolai-gogol-painted",
        alt: "Modern painted interpretation of Nikolai Gogol.",
        sub: [
          "His life, and the burning of the second part",
          "Dead Souls",
          "The Overcoat and The Nose",
          "The Government Inspector",
          "Laughter, and the grotesque",
        ]
      },
      {
        title: "Ivan Turgenev",
        kind: "writer",
        people: "<i>Fathers and Sons</i> &middot; <i>A Sportsman's Sketches</i> &middot; <i>Rudin</i>",
        slug: "russian-ivan-turgenev",
        image: "russian-ivan-turgenev-painted",
        alt: "Modern painted interpretation of Ivan Turgenev.",
        sub: [
          "His life, and his years abroad",
          "A Sportsman's Sketches",
          "Fathers and Sons, and Bazarov",
          "Rudin and On the Eve",
          "Turgenev, James and the English novel",
        ]
      },
      {
        title: "Nihilism and the Russian Novel",
        kind: "topic",
        people: "",
        slug: "russian-nihilism-and-the-russian-novel",
        image: "russian-nihilism-and-the-russian-novel-painted",
        alt: "Painted illustration. An anatomical sketch beside a closed book in a dim room.",
        sub: [
          "Where the word entered Russian fiction",
          "Bazarov, and what he refuses",
          "The answer in Dostoevsky's Demons",
          "Nihilism as a word in criticism",
        ]
      },
      {
        title: "Fyodor Dostoevsky",
        kind: "writer",
        people: "<i>Crime and Punishment</i> &middot; <i>The Brothers Karamazov</i> &middot; <i>Notes from Underground</i>",
        slug: "russian-fyodor-dostoevsky",
        image: "russian-fyodor-dostoevsky-painted",
        alt: "Modern painted interpretation of Fyodor Dostoevsky.",
        sub: [
          "His life: the mock execution, Siberia, the debts",
          "Notes from Underground, and the underground man",
          "Crime and Punishment, and Raskolnikov",
          "The Idiot and Demons",
          "The Brothers Karamazov, and the Grand Inquisitor",
          "Bakhtin on his polyphony: see the Literary Theory notes",
        ]
      },
      {
        title: "Leo Tolstoy",
        kind: "writer",
        people: "<i>War and Peace</i> &middot; <i>Anna Karenina</i> &middot; <i>The Death of Ivan Ilyich</i>",
        slug: "russian-leo-tolstoy",
        image: "russian-leo-tolstoy-painted",
        alt: "Modern painted interpretation of Leo Tolstoy.",
        sub: [
          "His life at Yasnaya Polyana, and his late change",
          "War and Peace",
          "Anna Karenina",
          "The Death of Ivan Ilyich and the late stories",
          "What Is Art?",
          "Tolstoy and the English novelists",
        ]
      },
      {
        title: "Anton Chekhov",
        kind: "writer",
        people: "<i>The Cherry Orchard</i> &middot; <i>Three Sisters</i> &middot; <i>The Seagull</i>",
        slug: "russian-anton-chekhov",
        image: "russian-anton-chekhov-painted",
        alt: "Modern painted interpretation of Anton Chekhov.",
        sub: [
          "His life as doctor and writer",
          "The Seagull and Uncle Vanya",
          "Three Sisters and The Cherry Orchard",
          "The short stories",
          "Indirect action, subtext and the pause",
        ]
      },
      {
        title: "Maxim Gorky",
        kind: "writer",
        people: "<i>The Lower Depths</i> &middot; <i>Mother</i> &middot; <i>My Childhood</i>",
        slug: "russian-maxim-gorky",
        image: "russian-maxim-gorky-painted",
        alt: "Modern painted interpretation of Maxim Gorky.",
        sub: [
          "His life, and the name he chose",
          "The Lower Depths",
          "Mother",
          "The autobiographies",
          "His place under the new state",
        ]
      },
      {
        title: "Konstantin Stanislavski",
        kind: "writer",
        people: "<i>An Actor Prepares</i> &middot; <i>My Life in Art</i>",
        slug: "russian-konstantin-stanislavski",
        image: "russian-konstantin-stanislavski-painted",
        alt: "Modern painted interpretation of Konstantin Stanislavski.",
        sub: [
          "His life, and the Moscow Art Theatre",
          "The system, and what it asked of an actor",
          "His work on Chekhov's plays",
          "Method acting after him",
        ]
      },
      {
        title: "Symbolism, Futurism and Acmeism",
        kind: "topic",
        people: "",
        slug: "russian-symbolism-futurism-and-acmeism",
        image: "russian-symbolism-futurism-and-acmeism-painted",
        alt: "Painted illustration. A star, angular blocks of colour and a rose on overlapping sheets.",
        sub: [
          "Three movements in Russian poetry",
          "The Symbolists",
          "The Futurists, and the shock they wanted",
          "The Acmeists, and the return to the thing itself",
        ]
      },
      {
        title: "Alexander Blok",
        kind: "writer",
        people: "<i>The Twelve</i> &middot; <i>The Stranger</i>",
        slug: "russian-alexander-blok",
        image: "russian-alexander-blok-painted",
        alt: "Modern painted interpretation of Alexander Blok.",
        sub: [
          "His life, and the revolution",
          "The Twelve",
          "The Stranger and the early lyrics",
          "Symbolism in his hands",
        ]
      },
      {
        title: "Vladimir Mayakovsky",
        kind: "writer",
        people: "<i>A Cloud in Trousers</i> &middot; <i>The Bedbug</i>",
        slug: "russian-vladimir-mayakovsky",
        image: "russian-vladimir-mayakovsky-painted",
        alt: "Modern painted interpretation of Vladimir Mayakovsky.",
        sub: [
          "His life, and its end",
          "A Cloud in Trousers",
          "The Bedbug and The Bathhouse",
          "Poetry for the platform, and the stepped line",
        ]
      },
      {
        title: "Isaac Babel",
        kind: "writer",
        people: "<i>Red Cavalry</i> &middot; <i>Odessa Stories</i>",
        slug: "russian-isaac-babel",
        image: "russian-isaac-babel-painted",
        alt: "Modern painted interpretation of Isaac Babel.",
        sub: [
          "His life, and his end",
          "Red Cavalry",
          "The Odessa Stories",
          "The very short story, cut to the bone",
        ]
      },
      {
        title: "Anna Akhmatova",
        kind: "writer",
        people: "<i>Requiem</i> &middot; <i>Poem Without a Hero</i>",
        slug: "russian-anna-akhmatova",
        image: "russian-anna-akhmatova-painted",
        alt: "Modern painted interpretation of Anna Akhmatova.",
        sub: [
          "Her life, and the years she could not publish",
          "The early lyrics",
          "Requiem",
          "Poem Without a Hero",
        ]
      },
      {
        title: "Marina Tsvetaeva",
        kind: "writer",
        people: "<i>Poem of the End</i> &middot; the lyrics",
        slug: "russian-marina-tsvetaeva",
        image: "russian-marina-tsvetaeva-painted",
        alt: "Modern painted interpretation of Marina Tsvetaeva.",
        sub: [
          "Her life, her exile and her return",
          "The lyrics",
          "Poem of the End",
          "Her letters",
        ]
      },
      {
        title: "Boris Pasternak",
        kind: "writer",
        people: "<i>Doctor Zhivago</i> &middot; <i>My Sister, Life</i>",
        slug: "russian-boris-pasternak",
        image: "russian-boris-pasternak-painted",
        alt: "Modern painted interpretation of Boris Pasternak.",
        sub: [
          "His life, and the prize he could not take",
          "My Sister, Life, and the early poems",
          "Doctor Zhivago",
          "The poems of Yuri Zhivago",
          "His translations of Shakespeare",
        ]
      },
      {
        title: "Mikhail Bulgakov",
        kind: "writer",
        people: "<i>The Master and Margarita</i> &middot; <i>Heart of a Dog</i>",
        slug: "russian-mikhail-bulgakov",
        image: "russian-mikhail-bulgakov-painted",
        alt: "Modern painted interpretation of Mikhail Bulgakov.",
        sub: [
          "His life, and the plays that were stopped",
          "The Master and Margarita",
          "Heart of a Dog and The White Guard",
          "Satire, and the devil in Moscow",
        ]
      },
      {
        title: "Aleksandr Solzhenitsyn",
        kind: "writer",
        people: "<i>One Day in the Life of Ivan Denisovich</i> &middot; <i>The Gulag Archipelago</i>",
        slug: "russian-aleksandr-solzhenitsyn",
        image: "russian-aleksandr-solzhenitsyn-painted",
        alt: "Modern painted interpretation of Aleksandr Solzhenitsyn.",
        sub: [
          "His life: the war, the camps, the exile",
          "One Day in the Life of Ivan Denisovich",
          "Cancer Ward and The First Circle",
          "The Gulag Archipelago",
        ]
      },
      {
        title: "Socialist Realism",
        kind: "topic",
        people: "",
        slug: "russian-socialist-realism",
        image: "russian-socialist-realism-painted",
        alt: "Painted illustration. A foreground worker and an idealised construction site in warm sunlight.",
        sub: [
          "What the state asked writers to produce",
          "The positive hero",
          "The Writers' Union, and what happened to those outside it",
          "Writing that got round it",
        ]
      },
    ]
  },
  {
    slug: "german-literature",
    image: "german-literature",
    alt: "Painted interpretation of a printer arranging type at a press.",
    name: "German Literature",
    node: "german-literature",
    reading: "Read in English translation",
    summary:
      "Goethe, who gave the world the word Weltliteratur, with Schiller and the Romantics, then Rilke, Kafka, Mann and Brecht.",
    chapters: [
      {
        title: "Introduction to German Literature",
        kind: "topic",
        people: "",
        slug: "german-introduction",
        image: "german-literature-introduction",
        alt: "Painted interpretation of a reader under a tree in a German town.",
        sub: [
          "German literature and the idea of world literature",
          "Sturm und Drang, Weimar classicism, Romanticism, modernism",
          "Translation, and the German book in England",
          "Why English papers ask about German writers",
        ]
      },
      {
        title: "Sturm und Drang",
        kind: "topic",
        people: "",
        slug: "german-sturm-und-drang",
        image: "german-sturm-und-drang-painted",
        alt: "Painted illustration. A young poet stands on a ridge as lightning breaks over windblown trees.",
        sub: [
          "Storm and stress: where the name comes from",
          "Feeling against rule",
          "The young Goethe and the young Schiller",
          "What the English Romantics took from it",
        ]
      },
      {
        title: "Gotthold Ephraim Lessing",
        kind: "writer",
        people: "<i>Laocoon</i> &middot; <i>Hamburg Dramaturgy</i> &middot; <i>Nathan the Wise</i>",
        slug: "german-gotthold-ephraim-lessing",
        image: "german-gotthold-ephraim-lessing-painted",
        alt: "Modern painted interpretation of Gotthold Ephraim Lessing.",
        sub: [
          "His life, and the theatre at Hamburg",
          "Laocoon: what poetry can do and painting cannot",
          "Hamburg Dramaturgy, and his case against the French rules",
          "Nathan the Wise",
        ]
      },
      {
        title: "Johann Gottfried Herder",
        kind: "writer",
        people: "<i>Treatise on the Origin of Language</i> &middot; the essays on Shakespeare",
        slug: "german-johann-gottfried-herder",
        image: "german-johann-gottfried-herder-painted",
        alt: "Modern painted interpretation of Johann Gottfried Herder.",
        sub: [
          "His life, and his meeting with Goethe",
          "Nations, folk song and the spirit of a people",
          "His essay on Shakespeare",
          "Herder and the idea of world literature",
        ]
      },
      {
        title: "Johann Wolfgang von Goethe",
        kind: "writer",
        people: "<i>Faust</i> &middot; <i>The Sorrows of Young Werther</i> &middot; <i>Wilhelm Meister</i>",
        slug: "german-johann-wolfgang-von-goethe",
        image: "german-johann-wolfgang-von-goethe-painted",
        alt: "Modern painted interpretation of Johann Wolfgang von Goethe.",
        sub: [
          "His life, and the long years at Weimar",
          "The Sorrows of Young Werther",
          "Faust, Part One and Part Two",
          "Wilhelm Meister's Apprenticeship",
          "The poems, and Goethe in English",
        ]
      },
      {
        title: "Weltliteratur: the Idea of World Literature",
        kind: "topic",
        people: "",
        slug: "german-weltliteratur-the-idea-of-world-literature",
        image: "german-weltliteratur-the-idea-of-world-literature-painted",
        alt: "Painted illustration. An open book and globe sit before a world map with illuminated routes between continents.",
        sub: [
          "Goethe's word, and what he meant by it",
          "Herder before him",
          "How the idea travelled",
          "World literature in the exam papers",
        ]
      },
      {
        title: "The Bildungsroman",
        kind: "topic",
        people: "",
        slug: "german-the-bildungsroman",
        image: "german-the-bildungsroman-painted",
        alt: "Painted illustration. A young traveler carries books along a winding road toward a city at sunrise.",
        sub: [
          "The novel of growing up",
          "Wilhelm Meister, and the pattern it set",
          "The English examples: Dickens, Bronte, Joyce",
          "Kunstlerroman, the novel of the artist",
        ]
      },
      {
        title: "Friedrich Schiller",
        kind: "writer",
        people: "<i>The Robbers</i> &middot; <i>Mary Stuart</i> &middot; <i>On the Aesthetic Education of Man</i>",
        slug: "german-friedrich-schiller",
        image: "german-friedrich-schiller-painted",
        alt: "Modern painted interpretation of Friedrich Schiller.",
        sub: [
          "His life, and his friendship with Goethe",
          "The Robbers and Don Carlos",
          "Mary Stuart and Wallenstein",
          "On the Aesthetic Education of Man",
          "On Naive and Sentimental Poetry",
        ]
      },
      {
        title: "The Jena Circle and German Romanticism",
        kind: "topic",
        people: "Friedrich Schlegel &middot; A. W. Schlegel",
        slug: "german-the-jena-circle-and-german-romanticism",
        image: "german-the-jena-circle-and-german-romanticism-painted",
        alt: "Painted illustration. Young poets talk around a candlelit table with a moonlit window behind them.",
        sub: [
          "The circle at Jena, and its journal",
          "Friedrich Schlegel, the fragment and Romantic irony",
          "A. W. Schlegel's lectures, and his Shakespeare",
          "What Coleridge took from them",
        ]
      },
      {
        title: "Novalis",
        kind: "writer",
        people: "<i>Hymns to the Night</i> &middot; <i>Heinrich von Ofterdingen</i>",
        slug: "german-novalis",
        image: "german-novalis-painted",
        alt: "Modern painted interpretation of Novalis.",
        sub: [
          "His short life",
          "Hymns to the Night",
          "Heinrich von Ofterdingen, and the blue flower",
          "The fragments",
        ]
      },
      {
        title: "Friedrich Holderlin",
        kind: "writer",
        people: "<i>Hyperion</i> &middot; the late hymns",
        slug: "german-friedrich-holderlin",
        image: "german-friedrich-holderlin-painted",
        alt: "Modern painted interpretation of Friedrich Holderlin.",
        sub: [
          "His life, and his long illness",
          "Hyperion",
          "The odes and the late hymns",
          "Greece in his poetry, and his readers in the next century",
        ]
      },
      {
        title: "Heinrich von Kleist",
        kind: "writer",
        people: "<i>The Prince of Homburg</i> &middot; <i>Michael Kohlhaas</i> &middot; <i>The Marquise of O</i>",
        slug: "german-heinrich-von-kleist",
        image: "german-heinrich-von-kleist-painted",
        alt: "Modern painted interpretation of Heinrich von Kleist.",
        sub: [
          "His life, and its end",
          "The Prince of Homburg and Penthesilea",
          "Michael Kohlhaas and the stories",
          "On the Marionette Theatre",
        ]
      },
      {
        title: "The Brothers Grimm",
        kind: "writer",
        people: "<i>Children's and Household Tales</i>",
        slug: "german-the-brothers-grimm",
        image: "german-the-brothers-grimm-painted",
        alt: "Modern painted interpretation of The Brothers Grimm.",
        sub: [
          "Their lives, and their work on the language",
          "Children's and Household Tales",
          "Collecting, and how much they edited",
          "The fairy tale in English",
        ]
      },
      {
        title: "Heinrich Heine",
        kind: "writer",
        people: "<i>Book of Songs</i> &middot; <i>Germany: A Winter's Tale</i>",
        slug: "german-heinrich-heine",
        image: "german-heinrich-heine-painted",
        alt: "Modern painted interpretation of Heinrich Heine.",
        sub: [
          "His life, and his years in Paris",
          "Book of Songs, and the lieder set to music",
          "Germany: A Winter's Tale",
          "Wit, politics and exile",
        ]
      },
      {
        title: "Georg Buchner",
        kind: "writer",
        people: "<i>Woyzeck</i> &middot; <i>Danton's Death</i>",
        slug: "german-georg-buchner",
        image: "german-georg-buchner-painted",
        alt: "Modern painted interpretation of Georg Buchner.",
        sub: [
          "His very short life",
          "Danton's Death",
          "Woyzeck, and the unfinished scenes",
          "Why modern theatre claims him",
        ]
      },
      {
        title: "Friedrich Nietzsche",
        kind: "writer",
        people: "<i>The Birth of Tragedy</i> &middot; <i>Thus Spoke Zarathustra</i>",
        slug: "german-friedrich-nietzsche",
        image: "german-friedrich-nietzsche-painted",
        alt: "Modern painted interpretation of Friedrich Nietzsche.",
        sub: [
          "His life, and his collapse",
          "The Birth of Tragedy: the Apollonian and the Dionysian",
          "Thus Spoke Zarathustra",
          "What Yeats, Lawrence and Mann took from him",
          "His place in later theory: see the Literary Theory notes",
        ]
      },
      {
        title: "Gerhart Hauptmann",
        kind: "writer",
        people: "<i>The Weavers</i> &middot; <i>Before Dawn</i>",
        slug: "german-gerhart-hauptmann",
        image: "german-gerhart-hauptmann-painted",
        alt: "Modern painted interpretation of Gerhart Hauptmann.",
        sub: [
          "His life and his long career",
          "The Weavers",
          "Naturalism on the German stage",
          "His later symbolic plays",
        ]
      },
      {
        title: "Rainer Maria Rilke",
        kind: "writer",
        people: "<i>Duino Elegies</i> &middot; <i>Sonnets to Orpheus</i> &middot; <i>Letters to a Young Poet</i>",
        slug: "german-rainer-maria-rilke",
        image: "german-rainer-maria-rilke-painted",
        alt: "Modern painted interpretation of Rainer Maria Rilke.",
        sub: [
          "His life, and his patrons",
          "New Poems, and the thing-poem",
          "Duino Elegies",
          "Sonnets to Orpheus",
          "Letters to a Young Poet",
        ]
      },
      {
        title: "Thomas Mann",
        kind: "writer",
        people: "<i>The Magic Mountain</i> &middot; <i>Death in Venice</i> &middot; <i>Buddenbrooks</i>",
        slug: "german-thomas-mann",
        image: "german-thomas-mann-painted",
        alt: "Modern painted interpretation of Thomas Mann.",
        sub: [
          "His life, and his exile",
          "Buddenbrooks",
          "Death in Venice",
          "The Magic Mountain",
          "Doctor Faustus",
          "The artist against the citizen",
        ]
      },
      {
        title: "Franz Kafka",
        kind: "writer",
        people: "<i>The Trial</i> &middot; <i>The Castle</i> &middot; <i>The Metamorphosis</i>",
        slug: "german-franz-kafka",
        image: "german-franz-kafka-painted",
        alt: "Modern painted interpretation of Franz Kafka.",
        sub: [
          "His life in Prague, and his office work",
          "The Metamorphosis",
          "The Trial",
          "The Castle",
          "The short pieces, and the letter to his father",
          "Max Brod, and the books that were not burnt",
        ]
      },
      {
        title: "The Kafkaesque",
        kind: "topic",
        people: "",
        slug: "german-the-kafkaesque",
        image: "german-the-kafkaesque-painted",
        alt: "Painted illustration. A lone figure stands beneath a vast maze of shadowed stairways and stone arches.",
        sub: [
          "What the word has come to mean",
          "The law that cannot be reached",
          "Guilt without a charge",
          "How critics use the word, and how loosely",
        ]
      },
      {
        title: "Hermann Hesse",
        kind: "writer",
        people: "<i>Siddhartha</i> &middot; <i>Steppenwolf</i> &middot; <i>The Glass Bead Game</i>",
        slug: "german-hermann-hesse",
        image: "german-hermann-hesse-painted",
        alt: "Modern painted interpretation of Hermann Hesse.",
        sub: [
          "His life, and his reading in Indian thought",
          "Siddhartha",
          "Steppenwolf",
          "Narcissus and Goldmund, and The Glass Bead Game",
        ]
      },
      {
        title: "Bertolt Brecht",
        kind: "writer",
        people: "<i>Mother Courage</i> &middot; <i>The Caucasian Chalk Circle</i> &middot; <i>Galileo</i>",
        slug: "german-bertolt-brecht",
        image: "german-bertolt-brecht-painted",
        alt: "Modern painted interpretation of Bertolt Brecht.",
        sub: [
          "His life, and his years away from Germany",
          "The Threepenny Opera",
          "Mother Courage and Her Children",
          "The Life of Galileo and The Good Person of Szechwan",
          "The Caucasian Chalk Circle",
        ]
      },
      {
        title: "Erich Maria Remarque",
        kind: "writer",
        people: "<i>All Quiet on the Western Front</i>",
        slug: "german-erich-maria-remarque",
        image: "german-erich-maria-remarque-painted",
        alt: "Modern painted interpretation of Erich Maria Remarque.",
        sub: [
          "His life, and his exile",
          "All Quiet on the Western Front",
          "The war novel, beside the English war poets",
        ]
      },
      {
        title: "Epic Theatre and the Alienation Effect",
        kind: "topic",
        people: "",
        slug: "german-epic-theatre-and-the-alienation-effect",
        image: "german-epic-theatre-and-the-alienation-effect-painted",
        alt: "Painted illustration. A stagehand raises a placard while an actor holds a mask on a stage with its rigging exposed.",
        sub: [
          "What Brecht wanted the audience to do",
          "The alienation effect",
          "Songs, placards and the broken illusion",
          "Epic theatre against dramatic theatre",
          "Brecht in English and Indian theatre",
        ]
      },
      {
        title: "Gunter Grass",
        kind: "writer",
        people: "<i>The Tin Drum</i> &middot; <i>Cat and Mouse</i> &middot; <i>Dog Years</i>",
        slug: "german-gunter-grass",
        image: "german-gunter-grass-painted",
        alt: "Modern painted interpretation of Gunter Grass.",
        sub: [
          "His life, and the war he wrote about",
          "The Tin Drum",
          "The Danzig Trilogy",
          "Coming to terms with the past",
        ]
      },
    ]
  },
  {
    slug: "italian-literature",
    image: "italian-literature",
    alt: "Painted interpretation of an illuminated manuscript overlooking Florence.",
    name: "Italian Literature",
    node: "italian-literature",
    reading: "Read in English translation",
    summary:
      "Dante, Petrarch and Boccaccio, whom Chaucer read; the Renaissance of Machiavelli and Ariosto; and the modern writers from Pirandello to Calvino.",
    chapters: [
      {
        title: "Introduction to Italian Literature",
        kind: "topic",
        people: "",
        slug: "italian-introduction",
        image: "italian-literature-introduction",
        alt: "Painted interpretation of a bookbinder working in an Italian arcade.",
        sub: [
          "Italian literature and English literature",
          "From Latin to the Italian of Tuscany",
          "What Chaucer and the Elizabethans took from Italy",
          "Why English papers ask about Italian writers",
        ]
      },
      {
        title: "The Three Crowns of Florence",
        kind: "topic",
        people: "Dante &middot; Petrarch &middot; Boccaccio",
        slug: "italian-the-three-crowns-of-florence",
        image: "italian-the-three-crowns-of-florence-painted",
        alt: "Painted illustration. Dante, Petrarch, and Boccaccio converse in front of the rooftops and cathedral of Florence.",
        sub: [
          "Who the three are, and why they are counted together",
          "The making of a literary language",
          "Their reach into English poetry",
        ]
      },
      {
        title: "Dante Alighieri",
        kind: "writer",
        people: "<i>The Divine Comedy</i> &middot; <i>La Vita Nuova</i>",
        slug: "italian-dante-alighieri",
        image: "italian-dante-alighieri-painted",
        alt: "Modern painted interpretation of Dante Alighieri.",
        sub: [
          "His life, and his exile from Florence",
          "La Vita Nuova, and Beatrice",
          "Inferno",
          "Purgatorio and Paradiso",
          "De Vulgari Eloquentia",
          "Dante in English: Cary, Longfellow, Eliot",
        ]
      },
      {
        title: "Terza Rima and the Allegory of the Journey",
        kind: "topic",
        people: "",
        slug: "italian-terza-rima-and-the-allegory-of-the-journey",
        image: "italian-terza-rima-and-the-allegory-of-the-journey-painted",
        alt: "Painted illustration. Dante and Virgil follow a winding stone path from a dark ravine toward a hilltop in sunlight.",
        sub: [
          "The three-line stanza, and its chain of rhyme",
          "Terza rima in English",
          "The journey as allegory",
          "The guide, and the four levels of meaning",
        ]
      },
      {
        title: "Francesco Petrarch",
        kind: "writer",
        people: "the <i>Canzoniere</i> &middot; <i>Secretum</i>",
        slug: "italian-francesco-petrarch",
        image: "italian-francesco-petrarch-painted",
        alt: "Modern painted interpretation of Francesco Petrarch.",
        sub: [
          "His life, and his letters",
          "The Canzoniere, and Laura",
          "His Latin works, and the laurel crown",
          "Petrarch and the humanists",
        ]
      },
      {
        title: "The Petrarchan Sonnet in English",
        kind: "topic",
        people: "",
        slug: "italian-the-petrarchan-sonnet-in-english",
        image: "italian-the-petrarchan-sonnet-in-english-painted",
        alt: "Painted illustration. A sonnet manuscript, golden quill, and laurel branch sit beside a window with a view of timbered buildings.",
        sub: [
          "The octave and the sestet",
          "Wyatt and Surrey bring it over",
          "The Petrarchan conceit, and the catalogue of beauties",
          "Shakespeare's answer in Sonnet 130",
        ]
      },
      {
        title: "Giovanni Boccaccio",
        kind: "writer",
        people: "<i>The Decameron</i> &middot; <i>Il Filostrato</i> &middot; <i>Teseida</i>",
        slug: "italian-giovanni-boccaccio",
        image: "italian-giovanni-boccaccio-painted",
        alt: "Modern painted interpretation of Giovanni Boccaccio.",
        sub: [
          "His life, and his friendship with Petrarch",
          "The Decameron",
          "Il Filostrato, and Chaucer's Troilus",
          "Teseida, and The Knight's Tale",
        ]
      },
      {
        title: "The Frame Story and the Italian Novella",
        kind: "topic",
        people: "",
        slug: "italian-the-frame-story-and-the-italian-novella",
        image: "italian-the-frame-story-and-the-italian-novella-painted",
        alt: "Painted illustration. Young Florentines trade stories in a villa loggia overlooking a garden and the city beyond.",
        sub: [
          "What a frame story does",
          "The Decameron's ten days",
          "The novella as a form",
          "Painter's Palace of Pleasure, and the Elizabethan plots",
        ]
      },
      {
        title: "Niccolo Machiavelli",
        kind: "writer",
        people: "<i>The Prince</i> &middot; <i>The Discourses</i> &middot; <i>Mandragola</i>",
        slug: "italian-niccolo-machiavelli",
        image: "italian-niccolo-machiavelli-painted",
        alt: "Modern painted interpretation of Niccolo Machiavelli.",
        sub: [
          "His life in and out of office",
          "The Prince",
          "The Discourses on Livy",
          "Mandragola",
        ]
      },
      {
        title: "The Machiavel on the English Stage",
        kind: "topic",
        people: "",
        slug: "italian-the-machiavel-on-the-english-stage",
        image: "italian-the-machiavel-on-the-english-stage-painted",
        alt: "Painted illustration. A schemer studies a chessboard under the red curtains of an Elizabethan theater.",
        sub: [
          "How his name turned into a stage villain",
          "Gentillet, and the English misreading",
          "Marlowe's Barabas, and Shakespeare's Richard III",
          "The difference between Machiavelli and the Machiavel",
        ]
      },
      {
        title: "Baldassare Castiglione",
        kind: "writer",
        people: "<i>The Book of the Courtier</i>",
        slug: "italian-baldassare-castiglione",
        image: "italian-baldassare-castiglione-painted",
        alt: "Modern painted interpretation of Baldassare Castiglione.",
        sub: [
          "His life at Urbino",
          "The Book of the Courtier",
          "Sprezzatura",
          "Hoby's translation, and the English gentleman",
        ]
      },
      {
        title: "Giovanni Pico della Mirandola",
        kind: "writer",
        people: "<i>Oration on the Dignity of Man</i>",
        slug: "italian-giovanni-pico-della-mirandola",
        image: "italian-giovanni-pico-della-mirandola-painted",
        alt: "Modern painted interpretation of Giovanni Pico della Mirandola.",
        sub: [
          "His life, and his nine hundred theses",
          "The Oration on the Dignity of Man",
          "Humanism, and what it says about people",
        ]
      },
      {
        title: "Ludovico Ariosto",
        kind: "writer",
        people: "<i>Orlando Furioso</i>",
        slug: "italian-ludovico-ariosto",
        image: "italian-ludovico-ariosto-painted",
        alt: "Modern painted interpretation of Ludovico Ariosto.",
        sub: [
          "His life at the court of Ferrara",
          "Orlando Furioso",
          "The interlaced story",
          "Harington's translation, and Spenser",
        ]
      },
      {
        title: "Torquato Tasso",
        kind: "writer",
        people: "<i>Jerusalem Delivered</i> &middot; <i>Aminta</i>",
        slug: "italian-torquato-tasso",
        image: "italian-torquato-tasso-painted",
        alt: "Modern painted interpretation of Torquato Tasso.",
        sub: [
          "His life, and his long confinement",
          "Jerusalem Delivered",
          "Aminta, and the pastoral play",
          "Fairfax's translation, and Milton",
        ]
      },
      {
        title: "Giacomo Leopardi",
        kind: "writer",
        people: "the <i>Canti</i> &middot; <i>Operette morali</i>",
        slug: "italian-giacomo-leopardi",
        image: "italian-giacomo-leopardi-painted",
        alt: "Modern painted interpretation of Giacomo Leopardi.",
        sub: [
          "His life, and his illness",
          "The Canti",
          "L'Infinito",
          "Operette morali, and his pessimism",
        ]
      },
      {
        title: "Alessandro Manzoni",
        kind: "writer",
        people: "<i>The Betrothed</i>",
        slug: "italian-alessandro-manzoni",
        image: "italian-alessandro-manzoni-painted",
        alt: "Modern painted interpretation of Alessandro Manzoni.",
        sub: [
          "His life, and the language question",
          "The Betrothed",
          "The historical novel in Italy, after Scott",
        ]
      },
      {
        title: "Giovanni Verga",
        kind: "writer",
        people: "<i>The House by the Medlar Tree</i> &middot; <i>Cavalleria Rusticana</i>",
        slug: "italian-giovanni-verga",
        image: "italian-giovanni-verga-painted",
        alt: "Modern painted interpretation of Giovanni Verga.",
        sub: [
          "His life, and Sicily",
          "Verismo",
          "The House by the Medlar Tree",
          "Cavalleria Rusticana",
        ]
      },
      {
        title: "Luigi Pirandello",
        kind: "writer",
        people: "<i>Six Characters in Search of an Author</i> &middot; <i>Henry IV</i>",
        slug: "italian-luigi-pirandello",
        image: "italian-luigi-pirandello-painted",
        alt: "Modern painted interpretation of Luigi Pirandello.",
        sub: [
          "His life, and his wife's illness",
          "Six Characters in Search of an Author",
          "Henry IV, and Right You Are",
          "The play about a play",
          "Mask, face and the humour he called umorismo",
        ]
      },
      {
        title: "Futurism and Marinetti",
        kind: "topic",
        people: "Filippo Tommaso Marinetti",
        slug: "italian-futurism-and-marinetti",
        image: "italian-futurism-and-marinetti-painted",
        alt: "Painted illustration. An early racing car cuts through slanted bands of color and electric city lights.",
        sub: [
          "The Futurist manifesto",
          "Speed, machines and the noise of the city",
          "Words set free on the page",
          "Futurism, Vorticism and the English avant-garde",
        ]
      },
      {
        title: "Primo Levi",
        kind: "writer",
        people: "<i>If This Is a Man</i> &middot; <i>The Periodic Table</i>",
        slug: "italian-primo-levi",
        image: "italian-primo-levi-painted",
        alt: "Modern painted interpretation of Primo Levi.",
        sub: [
          "His life, and Auschwitz",
          "If This Is a Man",
          "The Truce, and The Drowned and the Saved",
          "The Periodic Table",
          "Witness, and plain language",
        ]
      },
      {
        title: "Italo Calvino",
        kind: "writer",
        people: "<i>Invisible Cities</i> &middot; <i>If on a Winter's Night a Traveller</i>",
        slug: "italian-italo-calvino",
        image: "italian-italo-calvino-painted",
        alt: "Modern painted interpretation of Italo Calvino.",
        sub: [
          "His life, and the partisans",
          "Our Ancestors",
          "Invisible Cities",
          "If on a Winter's Night a Traveller",
          "Six Memos for the Next Millennium",
        ]
      },
      {
        title: "Umberto Eco",
        kind: "writer",
        people: "<i>The Name of the Rose</i> &middot; <i>Foucault's Pendulum</i>",
        slug: "italian-umberto-eco",
        image: "italian-umberto-eco-painted",
        alt: "Modern painted interpretation of Umberto Eco.",
        sub: [
          "His life as scholar and novelist",
          "The Name of the Rose",
          "Foucault's Pendulum",
          "His work on signs: see the Literary Theory notes",
        ]
      },
    ]
  },
  {
    slug: "spanish-literature",
    image: "spanish-literature",
    alt: "Painted interpretation of two books in front of an Atlantic map.",
    name: "Spanish and Latin American Literature",
    node: "spanish-literature",
    reading: "Read in English translation",
    summary:
      "Cervantes and the Spanish Golden Age, Lorca's theatre, and the Latin American Boom of Borges, Garcia Marquez and Neruda.",
    chapters: [
      {
        title: "Introduction to Spanish and Latin American Literature",
        kind: "topic",
        people: "",
        slug: "spanish-introduction",
        image: "spanish-literature-introduction",
        alt: "Painted interpretation of a bookseller under a stone arch in a Spanish square.",
        sub: [
          "One language, two histories",
          "The Golden Age, the Generation of 1898, and the Boom",
          "Translation, and the Spanish book in English",
          "Why English papers ask about these writers",
        ]
      },
      {
        title: "The Picaresque and Lazarillo de Tormes",
        kind: "topic",
        people: "",
        slug: "spanish-the-picaresque-and-lazarillo-de-tormes",
        image: "spanish-the-picaresque-and-lazarillo-de-tormes-painted",
        alt: "Painted illustration. A boy accompanies a blind traveler carrying a staff by a stone bridge in Renaissance Spain.",
        sub: [
          "What a picaro is",
          "Lazarillo de Tormes",
          "Guzman de Alfarache",
          "The picaresque in English: Nashe, Defoe, Fielding, Smollett",
        ]
      },
      {
        title: "Miguel de Cervantes",
        kind: "writer",
        people: "<i>Don Quixote</i> &middot; <i>Exemplary Novels</i>",
        slug: "spanish-miguel-de-cervantes",
        image: "spanish-miguel-de-cervantes-painted",
        alt: "Modern painted interpretation of Miguel de Cervantes.",
        sub: [
          "His life: the soldier, the captive, the clerk",
          "Don Quixote, Part One",
          "Don Quixote, Part Two, and the false sequel",
          "Sancho Panza, and the pair",
          "Shelton's translation, and the English novel",
        ]
      },
      {
        title: "Lope de Vega",
        kind: "writer",
        people: "<i>Fuenteovejuna</i> &middot; <i>The Dog in the Manger</i>",
        slug: "spanish-lope-de-vega",
        image: "spanish-lope-de-vega-painted",
        alt: "Modern painted interpretation of Lope de Vega.",
        sub: [
          "His life, and how much he wrote",
          "Fuenteovejuna",
          "The New Art of Writing Plays",
          "Honour, and the three-act comedia",
        ]
      },
      {
        title: "Tirso de Molina",
        kind: "writer",
        people: "<i>The Trickster of Seville</i>",
        slug: "spanish-tirso-de-molina",
        image: "spanish-tirso-de-molina-painted",
        alt: "Modern painted interpretation of Tirso de Molina.",
        sub: [
          "His life as friar and playwright",
          "The Trickster of Seville",
          "Don Juan enters literature",
        ]
      },
      {
        title: "The Don Juan Story",
        kind: "topic",
        people: "",
        slug: "spanish-the-don-juan-story",
        image: "spanish-the-don-juan-story-painted",
        alt: "Painted illustration. Don Juan faces a stone statue across a candlelit banquet table.",
        sub: [
          "From Tirso to Moliere",
          "Mozart's Don Giovanni",
          "Byron's Don Juan, and what he changed",
          "Shaw's Man and Superman",
        ]
      },
      {
        title: "Luis de Gongora",
        kind: "writer",
        people: "the <i>Solitudes</i> &middot; <i>Polifemo</i>",
        slug: "spanish-luis-de-gongora",
        image: "spanish-luis-de-gongora-painted",
        alt: "Modern painted interpretation of Luis de Gongora.",
        sub: [
          "His life, and his quarrels",
          "The Solitudes",
          "Culteranismo, and the difficult style",
          "Gongorism as a word in criticism",
        ]
      },
      {
        title: "Francisco de Quevedo",
        kind: "writer",
        people: "<i>El Buscon</i> &middot; the <i>Suenos</i>",
        slug: "spanish-francisco-de-quevedo",
        image: "spanish-francisco-de-quevedo-painted",
        alt: "Modern painted interpretation of Francisco de Quevedo.",
        sub: [
          "His life at court, and in prison",
          "El Buscon",
          "The Suenos (Dreams)",
          "Conceptismo, against Gongora",
        ]
      },
      {
        title: "Pedro Calderon de la Barca",
        kind: "writer",
        people: "<i>Life Is a Dream</i> &middot; <i>The Mayor of Zalamea</i>",
        slug: "spanish-pedro-calderon-de-la-barca",
        image: "spanish-pedro-calderon-de-la-barca-painted",
        alt: "Modern painted interpretation of Pedro Calderon de la Barca.",
        sub: [
          "His life, and the court theatre",
          "Life Is a Dream",
          "The Mayor of Zalamea",
          "The auto sacramental",
          "Shelley and the German Romantics on Calderon",
        ]
      },
      {
        title: "The Spanish Golden Age Comedia",
        kind: "topic",
        people: "",
        slug: "spanish-the-spanish-golden-age-comedia",
        image: "spanish-the-spanish-golden-age-comedia-painted",
        alt: "Painted illustration. Actors perform before spectators in an open Spanish courtyard theater with balconies.",
        sub: [
          "Three acts, and a full theatre",
          "The corral de comedias",
          "Honour, disguise and the gracioso",
          "What it shares with the Elizabethan stage, and what it does not",
        ]
      },
      {
        title: "Benito Perez Galdos",
        kind: "writer",
        people: "<i>Fortunata and Jacinta</i>",
        slug: "spanish-benito-perez-galdos",
        image: "spanish-benito-perez-galdos-painted",
        alt: "Modern painted interpretation of Benito Perez Galdos.",
        sub: [
          "His life, and Madrid",
          "Fortunata and Jacinta",
          "The National Episodes",
          "The Spanish realist novel, beside Dickens and Balzac",
        ]
      },
      {
        title: "Ruben Dario",
        kind: "writer",
        people: "<i>Azul</i> &middot; <i>Prosas Profanas</i>",
        slug: "spanish-ruben-dario",
        image: "spanish-ruben-dario-painted",
        alt: "Modern painted interpretation of Ruben Dario.",
        sub: [
          "His life, and his travels",
          "Azul, and Prosas Profanas",
          "Modernismo, and what it changed in Spanish verse",
          "His debt to the French Symbolists",
        ]
      },
      {
        title: "Miguel de Unamuno",
        kind: "writer",
        people: "<i>Mist</i> &middot; <i>The Tragic Sense of Life</i>",
        slug: "spanish-miguel-de-unamuno",
        image: "spanish-miguel-de-unamuno-painted",
        alt: "Modern painted interpretation of Miguel de Unamuno.",
        sub: [
          "His life, and his exile",
          "The Tragic Sense of Life",
          "Mist, and the character who argues with his author",
          "The nivola",
        ]
      },
      {
        title: "The Generation of 1898",
        kind: "topic",
        people: "",
        slug: "spanish-the-generation-of-1898",
        image: "spanish-the-generation-of-1898-painted",
        alt: "Painted illustration. Writers debate around a café table with Castilian scenery visible through the window.",
        sub: [
          "The defeat of 1898, and the question it raised",
          "Who is counted in the group",
          "Castile, and the search for Spain",
          "The Generation of 1927 after them",
        ]
      },
      {
        title: "Antonio Machado",
        kind: "writer",
        people: "<i>Campos de Castilla</i> &middot; <i>Soledades</i>",
        slug: "spanish-antonio-machado",
        image: "spanish-antonio-machado-painted",
        alt: "Modern painted interpretation of Antonio Machado.",
        sub: [
          "His life, and his flight to France",
          "Soledades",
          "Campos de Castilla",
          "The road made by walking",
        ]
      },
      {
        title: "Juan Ramon Jimenez",
        kind: "writer",
        people: "<i>Platero and I</i> &middot; the later poems",
        slug: "spanish-juan-ramon-jimenez",
        image: "spanish-juan-ramon-jimenez-painted",
        alt: "Modern painted interpretation of Juan Ramon Jimenez.",
        sub: [
          "His life, and his exile",
          "Platero and I",
          "Pure poetry, and his revisions",
          "His influence on younger Spanish poets",
        ]
      },
      {
        title: "Federico Garcia Lorca",
        kind: "writer",
        people: "<i>Blood Wedding</i> &middot; <i>Yerma</i> &middot; <i>The House of Bernarda Alba</i>",
        slug: "spanish-federico-garcia-lorca",
        image: "spanish-federico-garcia-lorca-painted",
        alt: "Modern painted interpretation of Federico Garcia Lorca.",
        sub: [
          "His life, and his death in 1936",
          "Gypsy Ballads",
          "Blood Wedding and Yerma",
          "The House of Bernarda Alba",
          "Poet in New York",
          "His lecture on duende",
        ]
      },
      {
        title: "Duende and the Spanish Ballad",
        kind: "topic",
        people: "",
        slug: "spanish-duende-and-the-spanish-ballad",
        image: "spanish-duende-and-the-spanish-ballad-painted",
        alt: "Painted illustration. A singer raises her hands beside a guitarist in a lamplit Andalusian courtyard.",
        sub: [
          "What Lorca meant by duende",
          "The romance, and the ballad tradition",
          "Cante jondo",
          "The ballad in English, for comparison",
        ]
      },
      {
        title: "Pablo Neruda",
        kind: "writer",
        people: "<i>Twenty Love Poems</i> &middot; <i>Canto General</i>",
        slug: "spanish-pablo-neruda",
        image: "spanish-pablo-neruda-painted",
        alt: "Modern painted interpretation of Pablo Neruda.",
        sub: [
          "His life, his politics and his posts abroad",
          "Twenty Love Poems and a Song of Despair",
          "Residence on Earth",
          "Canto General",
          "The odes to ordinary things",
        ]
      },
      {
        title: "Jorge Luis Borges",
        kind: "writer",
        people: "<i>Ficciones</i> &middot; <i>The Aleph</i> &middot; <i>Labyrinths</i>",
        slug: "spanish-jorge-luis-borges",
        image: "spanish-jorge-luis-borges-painted",
        alt: "Modern painted interpretation of Jorge Luis Borges.",
        sub: [
          "His life, the library and his blindness",
          "Ficciones",
          "The Library of Babel, and The Garden of Forking Paths",
          "Pierre Menard, Author of the Quixote",
          "The Aleph",
          "Borges and later theory",
        ]
      },
      {
        title: "Juan Rulfo",
        kind: "writer",
        people: "<i>Pedro Paramo</i> &middot; <i>The Burning Plain</i>",
        slug: "spanish-juan-rulfo",
        image: "spanish-juan-rulfo-painted",
        alt: "Modern painted interpretation of Juan Rulfo.",
        sub: [
          "His life, and how little he published",
          "The Burning Plain",
          "Pedro Paramo",
          "The village of the dead, and what later writers took from it",
        ]
      },
      {
        title: "Magic Realism",
        kind: "topic",
        people: "",
        slug: "spanish-magic-realism",
        image: "spanish-magic-realism-painted",
        alt: "Painted illustration. A woman rises above a village clothesline as yellow butterflies flutter around her.",
        sub: [
          "Where the term comes from",
          "Carpentier's lo real maravilloso",
          "The marvellous told as plain fact",
          "Magic realism in Indian and English fiction",
        ]
      },
      {
        title: "Alejo Carpentier",
        kind: "writer",
        people: "<i>The Kingdom of This World</i> &middot; <i>The Lost Steps</i>",
        slug: "spanish-alejo-carpentier",
        image: "spanish-alejo-carpentier-painted",
        alt: "Modern painted interpretation of Alejo Carpentier.",
        sub: [
          "His life, and his years in Europe",
          "The Kingdom of This World, and its preface",
          "The Lost Steps",
          "The baroque in the New World",
        ]
      },
      {
        title: "Octavio Paz",
        kind: "writer",
        people: "<i>The Labyrinth of Solitude</i> &middot; <i>Sunstone</i>",
        slug: "spanish-octavio-paz",
        image: "spanish-octavio-paz-painted",
        alt: "Modern painted interpretation of Octavio Paz.",
        sub: [
          "His life, and his years as a diplomat",
          "The Labyrinth of Solitude",
          "Sunstone",
          "The Bow and the Lyre",
          "Mexico, and his reading in India",
        ]
      },
      {
        title: "Julio Cortazar",
        kind: "writer",
        people: "<i>Hopscotch</i> &middot; <i>Blow-Up and Other Stories</i>",
        slug: "spanish-julio-cortazar",
        image: "spanish-julio-cortazar-painted",
        alt: "Modern painted interpretation of Julio Cortazar.",
        sub: [
          "His life in Argentina and Paris",
          "Hopscotch, and its two ways of reading",
          "The short stories",
          "Blow-Up, and the film after it",
        ]
      },
      {
        title: "Gabriel Garcia Marquez",
        kind: "writer",
        people: "<i>One Hundred Years of Solitude</i> &middot; <i>Love in the Time of Cholera</i>",
        slug: "spanish-gabriel-garcia-marquez",
        image: "spanish-gabriel-garcia-marquez-painted",
        alt: "Modern painted interpretation of Gabriel Garcia Marquez.",
        sub: [
          "His life, and journalism",
          "One Hundred Years of Solitude",
          "Macondo, and the Buendia family",
          "Chronicle of a Death Foretold",
          "Love in the Time of Cholera",
        ]
      },
      {
        title: "The Latin American Boom",
        kind: "topic",
        people: "",
        slug: "spanish-the-latin-american-boom",
        image: "latin-american-boom",
        alt: "Painted interpretation of golden butterflies rising above a town square at dusk.",
        sub: [
          "What the Boom was, and when",
          "The four names most often given",
          "Translation, and the world audience",
          "What came after it",
        ]
      },
      {
        title: "Carlos Fuentes",
        kind: "writer",
        people: "<i>The Death of Artemio Cruz</i> &middot; <i>Aura</i>",
        slug: "spanish-carlos-fuentes",
        image: "spanish-carlos-fuentes-painted",
        alt: "Modern painted interpretation of Carlos Fuentes.",
        sub: [
          "His life, and Mexico",
          "The Death of Artemio Cruz",
          "Aura",
          "The Old Gringo",
        ]
      },
      {
        title: "Mario Vargas Llosa",
        kind: "writer",
        people: "<i>The Time of the Hero</i> &middot; <i>Conversation in the Cathedral</i>",
        slug: "spanish-mario-vargas-llosa",
        image: "spanish-mario-vargas-llosa-painted",
        alt: "Modern painted interpretation of Mario Vargas Llosa.",
        sub: [
          "His life, and his politics",
          "The Time of the Hero",
          "Conversation in the Cathedral",
          "Aunt Julia and the Scriptwriter",
          "The War of the End of the World",
        ]
      },
      {
        title: "Isabel Allende",
        kind: "writer",
        people: "<i>The House of the Spirits</i> &middot; <i>Eva Luna</i>",
        slug: "spanish-isabel-allende",
        image: "spanish-isabel-allende-painted",
        alt: "Modern painted interpretation of Isabel Allende.",
        sub: [
          "Her life, and Chile",
          "The House of the Spirits",
          "Of Love and Shadows, and Eva Luna",
          "Her place after the Boom",
        ]
      },
    ]
  },
  {
    slug: "scandinavian-literature",
    image: "scandinavian-literature",
    alt: "Painted interpretation of a storyteller by a timber hall beside a fjord.",
    name: "Scandinavian Literature",
    node: "scandinavian-literature",
    reading: "Read in English translation",
    summary:
      "The Old Norse Eddas and sagas that stand beside Old English, then Ibsen and Strindberg, who changed modern drama in England too.",
    chapters: [
      {
        title: "Introduction to Scandinavian Literature",
        kind: "topic",
        people: "",
        slug: "scandinavian-introduction",
        image: "scandinavian-literature-introduction",
        alt: "Painted interpretation of a reader on the shore opposite a Scandinavian town.",
        sub: [
          "The Nordic languages and their literatures",
          "Old Norse beside Old English",
          "The modern breakthrough",
          "Why English papers ask about Nordic writers",
        ]
      },
      {
        title: "The Poetic Edda and the Prose Edda",
        kind: "topic",
        people: "",
        slug: "scandinavian-the-poetic-edda-and-the-prose-edda",
        image: "scandinavian-the-poetic-edda-and-the-prose-edda-painted",
        alt: "Painted illustration. An illustrated Icelandic manuscript is open against a backdrop of snowy mountains and a fjord.",
        sub: [
          "The Poetic Edda: the poems of gods and heroes",
          "The Voluspa and the Havamal",
          "The Prose Edda, and why it was written",
          "The Norse myths in short",
        ]
      },
      {
        title: "Snorri Sturluson",
        kind: "writer",
        people: "<i>Prose Edda</i> &middot; <i>Heimskringla</i>",
        slug: "scandinavian-snorri-sturluson",
        image: "scandinavian-snorri-sturluson-painted",
        alt: "Modern painted interpretation of Snorri Sturluson.",
        sub: [
          "His life, and Icelandic politics",
          "The Prose Edda",
          "Heimskringla, the sagas of the kings",
          "What we would not know without him",
        ]
      },
      {
        title: "The Icelandic Sagas",
        kind: "topic",
        people: "<i>Njal's Saga</i> &middot; <i>Egil's Saga</i> &middot; <i>Laxdaela Saga</i>",
        slug: "scandinavian-the-icelandic-sagas",
        image: "scandinavian-the-icelandic-sagas-painted",
        alt: "Painted illustration. Two figures talk outside a turf-roofed Icelandic farmhouse with a boat on the fjord behind them.",
        sub: [
          "What a family saga is",
          "Njal's Saga",
          "Egil's Saga and Laxdaela Saga",
          "Plain telling, feud and fate",
          "Morris, Auden and the English translators",
        ]
      },
      {
        title: "Skaldic Poetry and the Kenning",
        kind: "topic",
        people: "",
        slug: "scandinavian-skaldic-poetry-and-the-kenning",
        image: "scandinavian-skaldic-poetry-and-the-kenning-painted",
        alt: "Painted illustration. A Norse poet recites beneath an image of a whale and a longship, evoking the whale-road kenning.",
        sub: [
          "The skald, and his patron",
          "The kenning",
          "Alliteration and strict metre",
          "The kenning in Old English verse",
        ]
      },
      {
        title: "Norse Myth in English Poetry",
        kind: "topic",
        people: "",
        slug: "scandinavian-norse-myth-in-english-poetry",
        image: "scandinavian-norse-myth-in-english-poetry-painted",
        alt: "Painted illustration. A poet looks up from an open book toward ravens and a rainbow bridge over a northern mountain range.",
        sub: [
          "Gray's Norse odes",
          "William Morris and the saga translations",
          "Ragnarok, Odin and the modern retellings",
          "Why Old English students meet it",
        ]
      },
      {
        title: "Hans Christian Andersen",
        kind: "writer",
        people: "<i>Fairy Tales</i>",
        slug: "scandinavian-hans-christian-andersen",
        image: "scandinavian-hans-christian-andersen-painted",
        alt: "Modern painted interpretation of Hans Christian Andersen.",
        sub: [
          "His life, and his travels",
          "The Little Mermaid and The Ugly Duckling",
          "The Emperor's New Clothes",
          "The literary fairy tale, against the folk tale",
        ]
      },
      {
        title: "Soren Kierkegaard",
        kind: "writer",
        people: "<i>Either/Or</i> &middot; <i>Fear and Trembling</i>",
        slug: "scandinavian-soren-kierkegaard",
        image: "scandinavian-soren-kierkegaard-painted",
        alt: "Modern painted interpretation of Soren Kierkegaard.",
        sub: [
          "His life, and his broken engagement",
          "Either/Or",
          "Fear and Trembling",
          "The aesthetic, the ethical and the religious",
          "His place before existentialism",
        ]
      },
      {
        title: "Henrik Ibsen",
        kind: "writer",
        people: "<i>A Doll's House</i> &middot; <i>Hedda Gabler</i> &middot; <i>Ghosts</i>",
        slug: "scandinavian-henrik-ibsen",
        image: "scandinavian-henrik-ibsen-painted",
        alt: "Modern painted interpretation of Henrik Ibsen.",
        sub: [
          "His life, and his years out of Norway",
          "Brand and Peer Gynt",
          "A Doll's House",
          "Ghosts and An Enemy of the People",
          "The Wild Duck",
          "Hedda Gabler and The Master Builder",
        ]
      },
      {
        title: "The Problem Play and the Well-Made Play",
        kind: "topic",
        people: "",
        slug: "scandinavian-the-problem-play-and-the-well-made-play",
        image: "scandinavian-the-problem-play-and-the-well-made-play-painted",
        alt: "Painted illustration. Three people face one another in a tense discussion in a late nineteenth-century parlor.",
        sub: [
          "Scribe, Sardou and the well-made play",
          "What Ibsen kept of it, and what he changed",
          "The problem play",
          "The retrospective method",
        ]
      },
      {
        title: "Ibsen, Shaw and the English Stage",
        kind: "topic",
        people: "",
        slug: "scandinavian-ibsen-shaw-and-the-english-stage",
        image: "scandinavian-ibsen-shaw-and-the-english-stage-painted",
        alt: "Painted illustration. Two playwrights speak in theater seats in front of a Victorian drawing-room set.",
        sub: [
          "William Archer's translations",
          "Shaw's The Quintessence of Ibsenism",
          "The row over Ghosts in London",
          "Ibsen in Indian theatre",
        ]
      },
      {
        title: "Bjornstjerne Bjornson",
        kind: "writer",
        people: "<i>Synnove Solbakken</i> &middot; the plays",
        slug: "scandinavian-bjornstjerne-bjornson",
        image: "scandinavian-bjornstjerne-bjornson-painted",
        alt: "Modern painted interpretation of Bjornstjerne Bjornson.",
        sub: [
          "His life, and his public work",
          "The peasant tales",
          "His plays beside Ibsen's",
          "The Norwegian national anthem",
        ]
      },
      {
        title: "August Strindberg",
        kind: "writer",
        people: "<i>Miss Julie</i> &middot; <i>The Father</i> &middot; <i>A Dream Play</i>",
        slug: "scandinavian-august-strindberg",
        image: "scandinavian-august-strindberg-painted",
        alt: "Modern painted interpretation of August Strindberg.",
        sub: [
          "His life, and his crises",
          "The Father and Miss Julie",
          "The preface to Miss Julie",
          "A Dream Play and The Ghost Sonata",
          "From naturalism to expressionism",
        ]
      },
      {
        title: "Knut Hamsun",
        kind: "writer",
        people: "<i>Hunger</i> &middot; <i>Growth of the Soil</i>",
        slug: "scandinavian-knut-hamsun",
        image: "scandinavian-knut-hamsun-painted",
        alt: "Modern painted interpretation of Knut Hamsun.",
        sub: [
          "His life, and the disgrace at the end of it",
          "Hunger",
          "Pan and Mysteries",
          "Growth of the Soil",
          "The mind told from inside",
        ]
      },
      {
        title: "Selma Lagerlof",
        kind: "writer",
        people: "<i>Gosta Berling's Saga</i> &middot; <i>The Wonderful Adventures of Nils</i>",
        slug: "scandinavian-selma-lagerlof",
        image: "scandinavian-selma-lagerlof-painted",
        alt: "Modern painted interpretation of Selma Lagerlof.",
        sub: [
          "Her life, and her teaching",
          "Gosta Berling's Saga",
          "The Wonderful Adventures of Nils",
          "Legend and landscape",
        ]
      },
      {
        title: "Sigrid Undset",
        kind: "writer",
        people: "<i>Kristin Lavransdatter</i>",
        slug: "scandinavian-sigrid-undset",
        image: "scandinavian-sigrid-undset-painted",
        alt: "Modern painted interpretation of Sigrid Undset.",
        sub: [
          "Her life, and her exile in the war",
          "Kristin Lavransdatter",
          "The Master of Hestviken",
          "The medieval novel, and faith",
        ]
      },
      {
        title: "Halldor Laxness",
        kind: "writer",
        people: "<i>Independent People</i>",
        slug: "scandinavian-halldor-laxness",
        image: "scandinavian-halldor-laxness-painted",
        alt: "Modern painted interpretation of Halldor Laxness.",
        sub: [
          "His life in Iceland",
          "Independent People",
          "Iceland's Bell, and the later novels",
          "The saga manner in a modern novel",
        ]
      },
    ]
  },
  {
    slug: "east-asian-literature",
    image: "east-asian-literature",
    alt: "Painted interpretation of ink brushes beside a misty landscape.",
    name: "East Asian Literature",
    node: "east-asian-literature",
    reading: "Read in English translation",
    summary:
      "The classical poetry and fiction of China, the Japanese Genji, haiku and Noh, and the Korean sijo and pansori.",
    chapters: [
      {
        title: "Introduction to East Asian Literature",
        kind: "topic",
        people: "",
        slug: "east-asian-introduction",
        image: "east-asian-literature-introduction",
        alt: "Painted interpretation of three books bound with different papers and cloth.",
        sub: [
          "China, Japan and Korea: three traditions",
          "The classical and the modern",
          "Translation, and the English reader",
          "Why English papers ask about East Asian writers",
        ]
      },
      {
        title: "The Book of Songs (Shijing)",
        kind: "topic",
        people: "",
        slug: "east-asian-the-book-of-songs-shijing",
        image: "east-asian-the-book-of-songs-shijing-painted",
        alt: "Painted illustration. A singer and a qin player sit among reeds beside a river in ancient China.",
        sub: [
          "The oldest collection of Chinese poetry",
          "Airs, odes and hymns",
          "Its place among the Confucian classics",
          "Pound's and Waley's versions",
        ]
      },
      {
        title: "Confucius",
        kind: "writer",
        people: "the <i>Analects</i>",
        slug: "east-asian-confucius",
        image: "east-asian-confucius-painted",
        alt: "Modern painted interpretation of Confucius.",
        sub: [
          "His life, and his pupils",
          "The Analects",
          "The gentleman, ritual and the right name for a thing",
          "Confucius in English translation",
        ]
      },
      {
        title: "Laozi",
        kind: "writer",
        people: "the <i>Tao Te Ching</i>",
        slug: "east-asian-laozi",
        image: "east-asian-laozi-painted",
        alt: "Modern painted interpretation of Laozi.",
        sub: [
          "What is known, and what is only said, of his life",
          "The Tao Te Ching",
          "The way, and doing by not doing",
          "Its many English versions",
        ]
      },
      {
        title: "Li Bai",
        kind: "writer",
        people: "the <i>shi</i> poems",
        slug: "east-asian-li-bai",
        image: "east-asian-li-bai-painted",
        alt: "Modern painted interpretation of Li Bai.",
        sub: [
          "His life, and his wandering",
          "Wine, the moon and the road",
          "Quiet Night Thought",
          "Pound's Cathay, and Li Bai in English",
        ]
      },
      {
        title: "Du Fu",
        kind: "writer",
        people: "the <i>shi</i> poems",
        slug: "east-asian-du-fu",
        image: "east-asian-du-fu-painted",
        alt: "Modern painted interpretation of Du Fu.",
        sub: [
          "His life, and the An Lushan rebellion",
          "The poems of war and hunger",
          "Spring View, and the late poems",
          "The regulated verse he perfected",
        ]
      },
      {
        title: "Wang Wei",
        kind: "writer",
        people: "the quatrains &middot; the Wang River poems",
        slug: "east-asian-wang-wei",
        image: "east-asian-wang-wei-painted",
        alt: "Modern painted interpretation of Wang Wei.",
        sub: [
          "His life as official and recluse",
          "Poems of mountain and water",
          "Buddhism in his verse",
          "Poetry and painting in one hand",
        ]
      },
      {
        title: "Tang Poetry and the English Translators",
        kind: "topic",
        people: "",
        slug: "east-asian-tang-poetry-and-the-english-translators",
        image: "east-asian-tang-poetry-and-the-english-translators-painted",
        alt: "Painted illustration. A translator looks up from a desk as two Tang poets gather beside a moonlit river.",
        sub: [
          "Why the Tang is called the great age",
          "The regulated verse and the quatrain",
          "Arthur Waley and Ezra Pound",
          "What is lost, and what is gained, in English",
        ]
      },
      {
        title: "The Four Great Classical Chinese Novels",
        kind: "topic",
        people: "",
        slug: "east-asian-the-four-great-classical-chinese-novels",
        image: "east-asian-the-four-great-classical-chinese-novels-painted",
        alt: "Painted illustration. The Monkey King, a Red Chamber garden, armed warriors, and riverside outlaws share a mountain landscape.",
        sub: [
          "Which four, and when they were written",
          "Romance of the Three Kingdoms",
          "Water Margin",
          "Journey to the West, and Dream of the Red Chamber",
          "The chapter novel, and the storyteller's voice",
        ]
      },
      {
        title: "Wu Cheng'en",
        kind: "writer",
        people: "<i>Journey to the West</i>",
        slug: "east-asian-wu-chengen",
        image: "east-asian-wu-chengen-painted",
        alt: "Modern painted interpretation of Wu Cheng'en.",
        sub: [
          "What is known of his life",
          "Journey to the West",
          "The Monkey King",
          "Waley's Monkey, and the story in English",
        ]
      },
      {
        title: "Cao Xueqin",
        kind: "writer",
        people: "<i>Dream of the Red Chamber</i>",
        slug: "east-asian-cao-xueqin",
        image: "east-asian-cao-xueqin-painted",
        alt: "Modern painted interpretation of Cao Xueqin.",
        sub: [
          "His life, and his family's fall",
          "Dream of the Red Chamber",
          "The great house, and the two cousins",
          "Redology: the study of one book",
        ]
      },
      {
        title: "Lu Xun",
        kind: "writer",
        people: "<i>The True Story of Ah Q</i> &middot; <i>A Madman's Diary</i>",
        slug: "east-asian-lu-xun",
        image: "east-asian-lu-xun-painted",
        alt: "Modern painted interpretation of Lu Xun.",
        sub: [
          "His life, and his turn from medicine",
          "A Madman's Diary",
          "The True Story of Ah Q",
          "Writing in the plain spoken language",
          "The father of modern Chinese literature",
        ]
      },
      {
        title: "Lao She",
        kind: "writer",
        people: "<i>Rickshaw Boy</i> &middot; <i>Teahouse</i>",
        slug: "east-asian-lao-she",
        image: "east-asian-lao-she-painted",
        alt: "Modern painted interpretation of Lao She.",
        sub: [
          "His life, and his years in London",
          "Rickshaw Boy",
          "Teahouse",
          "Peking speech on the page",
        ]
      },
      {
        title: "Mo Yan",
        kind: "writer",
        people: "<i>Red Sorghum</i> &middot; <i>Life and Death Are Wearing Me Out</i>",
        slug: "east-asian-mo-yan",
        image: "east-asian-mo-yan-painted",
        alt: "Modern painted interpretation of Mo Yan.",
        sub: [
          "His life, and the name he writes under",
          "Red Sorghum",
          "Life and Death Are Wearing Me Out",
          "The village, the century and the tall tale",
        ]
      },
      {
        title: "The Man'yoshu, Tanka and Renga",
        kind: "topic",
        people: "",
        slug: "east-asian-the-manyoshu-tanka-and-renga",
        image: "east-asian-the-manyoshu-tanka-and-renga-painted",
        alt: "Painted illustration. Court poets write and read together beside a folding screen and autumn leaves.",
        sub: [
          "The Man'yoshu, the oldest Japanese collection",
          "The tanka: thirty-one syllables",
          "Linked verse, and how renga is made",
          "How haiku grew out of renga",
        ]
      },
      {
        title: "Murasaki Shikibu",
        kind: "writer",
        people: "<i>The Tale of Genji</i>",
        slug: "east-asian-murasaki-shikibu",
        image: "east-asian-murasaki-shikibu-painted",
        alt: "Modern painted interpretation of Murasaki Shikibu.",
        sub: [
          "Her life at the Heian court",
          "The Tale of Genji",
          "Mono no aware",
          "Waley's and Seidensticker's translations",
        ]
      },
      {
        title: "Sei Shonagon",
        kind: "writer",
        people: "<i>The Pillow Book</i>",
        slug: "east-asian-sei-shonagon",
        image: "east-asian-sei-shonagon-painted",
        alt: "Modern painted interpretation of Sei Shonagon.",
        sub: [
          "Her life at court, beside Murasaki",
          "The Pillow Book",
          "The list as a literary form",
          "Zuihitsu, the following of the brush",
        ]
      },
      {
        title: "Matsuo Basho",
        kind: "writer",
        people: "<i>The Narrow Road to the Deep North</i> &middot; the haiku",
        slug: "east-asian-matsuo-basho",
        image: "east-asian-matsuo-basho-painted",
        alt: "Modern painted interpretation of Matsuo Basho.",
        sub: [
          "His life, and his journeys on foot",
          "The old pond, and the frog",
          "The Narrow Road to the Deep North",
          "Haibun: prose and haiku together",
          "The season word, and the cutting word",
        ]
      },
      {
        title: "Haiku, Imagism and the English Poets",
        kind: "topic",
        people: "",
        slug: "east-asian-haiku-imagism-and-the-english-poets",
        image: "east-asian-haiku-imagism-and-the-english-poets-painted",
        alt: "Painted illustration. A frog leaps toward a pond with ripples below and a flowering branch above.",
        sub: [
          "What a haiku is, and what it is not",
          "Pound's In a Station of the Metro",
          "The Imagist rules",
          "Haiku written in English, and in Indian languages",
        ]
      },
      {
        title: "Zeami",
        kind: "writer",
        people: "<i>Fushikaden</i> (The Transmission of the Flower)",
        slug: "east-asian-zeami",
        image: "east-asian-zeami-painted",
        alt: "Modern painted interpretation of Zeami.",
        sub: [
          "His life, and the shogun's favour",
          "Noh as he shaped it",
          "Fushikaden, and the idea of the flower",
          "Yugen",
          "Yeats, Pound and the Noh in English",
        ]
      },
      {
        title: "Noh, Bunraku and Kabuki",
        kind: "topic",
        people: "",
        slug: "east-asian-noh-bunraku-and-kabuki",
        image: "east-asian-noh-bunraku-and-kabuki-painted",
        alt: "Painted illustration. A Noh mask, a Bunraku puppet, and a painted Kabuki performer stand side by side.",
        sub: [
          "Noh: mask, chorus and slow time",
          "Kyogen between the plays",
          "Bunraku, the puppet theatre",
          "Kabuki, and its actors",
          "What Western theatre borrowed",
        ]
      },
      {
        title: "Chikamatsu Monzaemon",
        kind: "writer",
        people: "<i>The Love Suicides at Sonezaki</i>",
        slug: "east-asian-chikamatsu-monzaemon",
        image: "east-asian-chikamatsu-monzaemon-painted",
        alt: "Modern painted interpretation of Chikamatsu Monzaemon.",
        sub: [
          "His life, and the puppet stage",
          "The Love Suicides at Sonezaki",
          "The domestic play, and the history play",
          "Duty against feeling",
        ]
      },
      {
        title: "Natsume Soseki",
        kind: "writer",
        people: "<i>Kokoro</i> &middot; <i>I Am a Cat</i> &middot; <i>Botchan</i>",
        slug: "east-asian-natsume-soseki",
        image: "east-asian-natsume-soseki-painted",
        alt: "Modern painted interpretation of Natsume Soseki.",
        sub: [
          "His life, and his years in London",
          "I Am a Cat, and Botchan",
          "Kokoro",
          "The lonely modern self in Japan",
        ]
      },
      {
        title: "Yasunari Kawabata",
        kind: "writer",
        people: "<i>Snow Country</i> &middot; <i>Thousand Cranes</i>",
        slug: "east-asian-yasunari-kawabata",
        image: "east-asian-yasunari-kawabata-painted",
        alt: "Modern painted interpretation of Yasunari Kawabata.",
        sub: [
          "His life, and his Nobel address",
          "Snow Country",
          "Thousand Cranes, and The Sound of the Mountain",
          "Beauty, silence and loss",
        ]
      },
      {
        title: "Yukio Mishima",
        kind: "writer",
        people: "<i>The Temple of the Golden Pavilion</i> &middot; <i>Confessions of a Mask</i>",
        slug: "east-asian-yukio-mishima",
        image: "east-asian-yukio-mishima-painted",
        alt: "Modern painted interpretation of Yukio Mishima.",
        sub: [
          "His life, and its end",
          "Confessions of a Mask",
          "The Temple of the Golden Pavilion",
          "The Sea of Fertility",
          "Beauty, the body and the past",
        ]
      },
      {
        title: "Kobo Abe",
        kind: "writer",
        people: "<i>The Woman in the Dunes</i>",
        slug: "east-asian-kobo-abe",
        image: "east-asian-kobo-abe-painted",
        alt: "Modern painted interpretation of Kobo Abe.",
        sub: [
          "His life, and Manchuria",
          "The Woman in the Dunes",
          "The Face of Another",
          "The trap, and the man who cannot leave it",
        ]
      },
      {
        title: "Kenzaburo Oe",
        kind: "writer",
        people: "<i>A Personal Matter</i> &middot; <i>The Silent Cry</i>",
        slug: "east-asian-kenzaburo-oe",
        image: "east-asian-kenzaburo-oe-painted",
        alt: "Modern painted interpretation of Kenzaburo Oe.",
        sub: [
          "His life, and his son",
          "A Personal Matter",
          "The Silent Cry",
          "Hiroshima Notes",
          "The village, the war and the outsider",
        ]
      },
      {
        title: "Haruki Murakami",
        kind: "writer",
        people: "<i>Norwegian Wood</i> &middot; <i>Kafka on the Shore</i> &middot; <i>The Wind-Up Bird Chronicle</i>",
        slug: "east-asian-haruki-murakami",
        image: "east-asian-haruki-murakami-painted",
        alt: "Modern painted interpretation of Haruki Murakami.",
        sub: [
          "His life, and the jazz bar",
          "Norwegian Wood",
          "The Wind-Up Bird Chronicle",
          "Kafka on the Shore",
          "The ordinary and the strange, side by side",
        ]
      },
      {
        title: "Sijo: the Classical Korean Lyric",
        kind: "topic",
        people: "Jeong Cheol &middot; Yi Hwang",
        slug: "east-asian-sijo-the-classical-korean-lyric",
        image: "east-asian-sijo-the-classical-korean-lyric-painted",
        alt: "Painted illustration. A Korean scholar holds a poem in a pavilion overlooking mountain peaks and a flowering branch.",
        sub: [
          "What a sijo is, and its three lines",
          "Jeong Cheol, who is credited with perfecting it",
          "Yi Hwang, and the nature sijo",
          "The gasa, a longer form beside it",
        ]
      },
      {
        title: "Hwang Chini",
        kind: "writer",
        people: "the sijo",
        slug: "east-asian-hwang-chini",
        image: "east-asian-hwang-chini-painted",
        alt: "Modern painted interpretation of Hwang Chini.",
        sub: [
          "Her life, as far as the record allows",
          "Her sijo",
          "Why she is called Korea's greatest woman poet",
        ]
      },
      {
        title: "Pansori and The Song of Chunhyang",
        kind: "topic",
        people: "",
        slug: "east-asian-pansori-and-the-song-of-chunhyang",
        image: "east-asian-pansori-and-the-song-of-chunhyang-painted",
        alt: "Painted illustration. A singer holding a fan performs beside a drummer, with Chunhyang seated in a pavilion behind them.",
        sub: [
          "Pansori: one singer and one drummer",
          "The Song of Chunhyang",
          "From sung story to printed tale",
          "Its later life on stage and screen",
        ]
      },
      {
        title: "Kim Sowol",
        kind: "writer",
        people: "<i>Azaleas</i>",
        slug: "east-asian-kim-sowol",
        image: "east-asian-kim-sowol-painted",
        alt: "Modern painted interpretation of Kim Sowol.",
        sub: [
          "His short life",
          "Azaleas",
          "Folk rhythm in modern Korean verse",
        ]
      },
      {
        title: "Han Yong-un",
        kind: "writer",
        people: "<i>The Silence of Love</i>",
        slug: "east-asian-han-yong-un",
        image: "east-asian-han-yong-un-painted",
        alt: "Modern painted interpretation of Han Yong-un.",
        sub: [
          "His life as monk and patriot",
          "The Silence of Love",
          "Buddhism, longing and the nation",
        ]
      },
      {
        title: "Han Kang",
        kind: "writer",
        people: "<i>The Vegetarian</i> &middot; <i>Human Acts</i>",
        slug: "east-asian-han-kang",
        image: "east-asian-han-kang-painted",
        alt: "Modern painted interpretation of Han Kang.",
        sub: [
          "Her life, and her family of writers",
          "The Vegetarian",
          "Human Acts",
          "The body, violence and refusal",
        ]
      },
    ]
  },
  {
    slug: "west-asian-literature",
    image: "west-asian-literature",
    alt: "Painted interpretation of a brass lamp and manuscripts in a tiled courtyard.",
    name: "West Asian Literature",
    node: "west-asian-literature",
    reading: "Read in English translation",
    summary:
      "The Arabic, Persian, Hebrew and Turkish traditions: the Thousand and One Nights, Rumi and Hafiz, Omar Khayyam, and modern writers from Mahfouz to Pamuk.",
    chapters: [
      {
        title: "Introduction to West Asian Literature",
        kind: "topic",
        people: "",
        slug: "west-asian-introduction",
        image: "west-asian-literature-introduction",
        alt: "Painted interpretation of decorated books on a travelling reader’s table.",
        sub: [
          "Arabic, Persian, Hebrew and Turkish: four traditions",
          "The classical and the modern",
          "Translation, and the English reader",
          "Why English papers ask about these writers",
        ]
      },
      {
        title: "The Mu'allaqat and the Pre-Islamic Qasida",
        kind: "topic",
        people: "Imru' al-Qais",
        slug: "west-asian-the-muallaqat-and-the-pre-islamic-qasida",
        image: "west-asian-the-muallaqat-and-the-pre-islamic-qasida-painted",
        alt: "Painted illustration. An early Arabian poet sits beside a tent as a camel caravan crosses the desert at sunrise.",
        sub: [
          "The qasida, and its three movements",
          "The Mu'allaqat, the hanging odes",
          "Imru' al-Qais",
          "The desert, the camp and the beloved",
        ]
      },
      {
        title: "One Thousand and One Nights",
        kind: "topic",
        people: "",
        slug: "west-asian-one-thousand-and-one-nights",
        image: "west-asian-one-thousand-and-one-nights-painted",
        alt: "Painted illustration. Scheherazade gestures as she tells a story in a palace lit by lanterns.",
        sub: [
          "How the collection grew",
          "Shahrazad, and the frame story",
          "Sindbad, Aladdin and Ali Baba",
          "Galland, Lane and Burton in Europe",
          "Its mark on English and Indian fiction",
        ]
      },
      {
        title: "Al-Mutanabbi",
        kind: "writer",
        people: "the <i>Diwan</i>",
        slug: "west-asian-al-mutanabbi",
        image: "west-asian-al-mutanabbi-painted",
        alt: "Modern painted interpretation of Al-Mutanabbi.",
        sub: [
          "His life, and his patrons",
          "The praise poem, and the boast",
          "Why Arabic readers rank him first",
        ]
      },
      {
        title: "Firdausi",
        kind: "writer",
        people: "<i>Shahnameh</i>",
        slug: "west-asian-firdausi",
        image: "west-asian-firdausi-painted",
        alt: "Modern painted interpretation of Firdausi.",
        sub: [
          "His life, and the thirty years of work",
          "The Shahnameh, the book of kings",
          "Rustam and Sohrab",
          "Arnold's Sohrab and Rustum",
        ]
      },
      {
        title: "Omar Khayyam",
        kind: "writer",
        people: "the <i>Rubaiyat</i>",
        slug: "west-asian-omar-khayyam",
        image: "west-asian-omar-khayyam-painted",
        alt: "Modern painted interpretation of Omar Khayyam.",
        sub: [
          "His life as mathematician and astronomer",
          "The rubai, a four-line stanza",
          "The quatrains, and what they say",
          "The question of which are really his",
        ]
      },
      {
        title: "FitzGerald's Rubaiyat and the Victorians",
        kind: "topic",
        people: "Edward FitzGerald",
        slug: "west-asian-fitzgeralds-rubaiyat-and-the-victorians",
        image: "west-asian-fitzgeralds-rubaiyat-and-the-victorians-painted",
        alt: "Painted illustration. An open book, wine glass, and rose sit beside an illuminated Persian manuscript in a Victorian study.",
        sub: [
          "How FitzGerald made his version",
          "Translation, or a poem of his own",
          "Its fame in Victorian England",
          "The Rubaiyat stanza in English",
        ]
      },
      {
        title: "Nizami Ganjavi",
        kind: "writer",
        people: "<i>Khamsa</i> &middot; <i>Layla and Majnun</i>",
        slug: "west-asian-nizami-ganjavi",
        image: "west-asian-nizami-ganjavi-painted",
        alt: "Modern painted interpretation of Nizami Ganjavi.",
        sub: [
          "His life in Ganja",
          "The Khamsa, his five poems",
          "Layla and Majnun",
          "Khusrau and Shirin",
          "The romance in Persian, and in India",
        ]
      },
      {
        title: "Attar of Nishapur",
        kind: "writer",
        people: "<i>The Conference of the Birds</i>",
        slug: "west-asian-attar-of-nishapur",
        image: "west-asian-attar-of-nishapur-painted",
        alt: "Modern painted interpretation of Attar of Nishapur.",
        sub: [
          "His life, as the sources give it",
          "The Conference of the Birds",
          "The seven valleys",
          "Allegory in Sufi poetry",
        ]
      },
      {
        title: "Rumi",
        kind: "writer",
        people: "<i>Masnavi</i> &middot; <i>Divan-e Shams</i>",
        slug: "west-asian-rumi",
        image: "west-asian-rumi-painted",
        alt: "Modern painted interpretation of Rumi.",
        sub: [
          "His life, and his meeting with Shams",
          "The Masnavi",
          "The reed flute, and the opening lines",
          "The Divan-e Shams",
          "Rumi in English, and his modern readers",
        ]
      },
      {
        title: "The Ghazal in English and Indian Poetry",
        kind: "topic",
        people: "",
        slug: "west-asian-the-ghazal-in-english-and-indian-poetry",
        image: "west-asian-the-ghazal-in-english-and-indian-poetry-painted",
        alt: "Painted illustration. A nightingale perches above roses as two writing tables face moonlit arches.",
        sub: [
          "What a ghazal is: sher, radif, qafia, maqta",
          "The Persian ghazal, and the Urdu one",
          "Ghalib and Mir: see the Indian Poetics notes",
          "The ghazal written in English",
        ]
      },
      {
        title: "Saadi",
        kind: "writer",
        people: "<i>Gulistan</i> &middot; <i>Bustan</i>",
        slug: "west-asian-saadi",
        image: "west-asian-saadi-painted",
        alt: "Modern painted interpretation of Saadi.",
        sub: [
          "His life, and his travels",
          "Gulistan, the rose garden",
          "Bustan",
          "Prose mixed with verse",
          "The lines on the children of Adam",
        ]
      },
      {
        title: "Hafiz",
        kind: "writer",
        people: "the <i>Divan</i>",
        slug: "west-asian-hafiz",
        image: "west-asian-hafiz-painted",
        alt: "Modern painted interpretation of Hafiz.",
        sub: [
          "His life in Shiraz",
          "The Divan",
          "Wine, the beloved and the hypocrite",
          "Goethe's West-Eastern Divan, and Emerson",
        ]
      },
      {
        title: "Ibn Khaldun",
        kind: "writer",
        people: "<i>Muqaddimah</i>",
        slug: "west-asian-ibn-khaldun",
        image: "west-asian-ibn-khaldun-painted",
        alt: "Modern painted interpretation of Ibn Khaldun.",
        sub: [
          "His life, and his offices",
          "The Muqaddimah",
          "Asabiyyah, and the rise and fall of states",
          "Why later historians claim him",
        ]
      },
      {
        title: "Amir Khusrau",
        kind: "writer",
        people: "the Persian divans &middot; the Hindavi verses",
        slug: "west-asian-amir-khusrau",
        image: "west-asian-amir-khusrau-painted",
        alt: "Modern painted interpretation of Amir Khusrau.",
        sub: [
          "His life at the Delhi courts",
          "His Persian poetry",
          "The riddles and songs in Hindavi",
          "Persian in India: see the Indian Poetics notes",
        ]
      },
      {
        title: "Yunus Emre",
        kind: "writer",
        people: "the <i>Divan</i>",
        slug: "west-asian-yunus-emre",
        image: "west-asian-yunus-emre-painted",
        alt: "Modern painted interpretation of Yunus Emre.",
        sub: [
          "His life, as tradition gives it",
          "Poems in plain Turkish",
          "Love of God, and love of people",
          "His place in Turkish verse",
        ]
      },
      {
        title: "The Hebrew Bible as Literature in English",
        kind: "topic",
        people: "",
        slug: "west-asian-the-hebrew-bible-as-literature-in-english",
        image: "west-asian-the-hebrew-bible-as-literature-in-english-painted",
        alt: "Painted illustration. A scroll and an open printed Bible rest side by side beneath a sunlit window.",
        sub: [
          "Reading it as literature, beside reading it as scripture",
          "Job, Psalms, Ecclesiastes and the Song of Songs",
          "Hebrew parallelism",
          "The King James Version, and English prose",
        ]
      },
      {
        title: "S. Y. Agnon",
        kind: "writer",
        people: "<i>Only Yesterday</i> &middot; <i>A Simple Story</i>",
        slug: "west-asian-s-y-agnon",
        image: "west-asian-s-y-agnon-painted",
        alt: "Modern painted interpretation of S. Y. Agnon.",
        sub: [
          "His life, and his two homes",
          "Only Yesterday",
          "A Simple Story, and the short fiction",
          "Old Hebrew for a new novel",
        ]
      },
      {
        title: "Nazim Hikmet",
        kind: "writer",
        people: "<i>Human Landscapes from My Country</i>",
        slug: "west-asian-nazim-hikmet",
        image: "west-asian-nazim-hikmet-painted",
        alt: "Modern painted interpretation of Nazim Hikmet.",
        sub: [
          "His life, his prison years and his exile",
          "Free verse in Turkish",
          "Human Landscapes from My Country",
          "The prison poems",
        ]
      },
      {
        title: "Sadegh Hedayat",
        kind: "writer",
        people: "<i>The Blind Owl</i>",
        slug: "west-asian-sadegh-hedayat",
        image: "west-asian-sadegh-hedayat-painted",
        alt: "Modern painted interpretation of Sadegh Hedayat.",
        sub: [
          "His life, and his end in Paris",
          "The Blind Owl",
          "The modern Persian novel begins",
          "What he took from Europe, and what he did not",
        ]
      },
      {
        title: "Naguib Mahfouz",
        kind: "writer",
        people: "the <i>Cairo Trilogy</i> &middot; <i>Midaq Alley</i>",
        slug: "west-asian-naguib-mahfouz",
        image: "west-asian-naguib-mahfouz-painted",
        alt: "Modern painted interpretation of Naguib Mahfouz.",
        sub: [
          "His life in Cairo",
          "Midaq Alley",
          "The Cairo Trilogy",
          "Children of Gebelawi",
          "The Arabic novel comes of age",
        ]
      },
      {
        title: "Taha Hussein",
        kind: "writer",
        people: "<i>The Days</i>",
        slug: "west-asian-taha-hussein",
        image: "west-asian-taha-hussein-painted",
        alt: "Modern painted interpretation of Taha Hussein.",
        sub: [
          "His life, and his blindness",
          "The Days",
          "His work on pre-Islamic poetry, and the row it caused",
          "Education, and the modern Arabic essay",
        ]
      },
      {
        title: "Tawfiq al-Hakim",
        kind: "writer",
        people: "<i>The People of the Cave</i> &middot; <i>Fate of a Cockroach</i>",
        slug: "west-asian-tawfiq-al-hakim",
        image: "west-asian-tawfiq-al-hakim-painted",
        alt: "Modern painted interpretation of Tawfiq al-Hakim.",
        sub: [
          "His life, and his years in Paris",
          "The People of the Cave",
          "Theatre of the mind",
          "The Arabic play as a form",
        ]
      },
      {
        title: "Yehuda Amichai",
        kind: "writer",
        people: "<i>Poems of Jerusalem</i>",
        slug: "west-asian-yehuda-amichai",
        image: "west-asian-yehuda-amichai-painted",
        alt: "Modern painted interpretation of Yehuda Amichai.",
        sub: [
          "His life, and his wars",
          "The everyday voice in his poems",
          "Jerusalem in his work",
          "Love, war and irony",
        ]
      },
      {
        title: "Mahmoud Darwish",
        kind: "writer",
        people: "<i>Identity Card</i> &middot; <i>Memory for Forgetfulness</i>",
        slug: "west-asian-mahmoud-darwish",
        image: "west-asian-mahmoud-darwish-painted",
        alt: "Modern painted interpretation of Mahmoud Darwish.",
        sub: [
          "His life, and his exiles",
          "Identity Card",
          "Memory for Forgetfulness",
          "Land, loss and the long poem",
        ]
      },
      {
        title: "Adonis",
        kind: "writer",
        people: "<i>The Songs of Mihyar the Damascene</i>",
        slug: "west-asian-adonis",
        image: "west-asian-adonis-painted",
        alt: "Modern painted interpretation of Adonis.",
        sub: [
          "His life, and the name he took",
          "The Songs of Mihyar the Damascene",
          "His case for a modern Arabic poetry",
          "The prose poem in Arabic",
        ]
      },
      {
        title: "Amos Oz",
        kind: "writer",
        people: "<i>My Michael</i> &middot; <i>A Tale of Love and Darkness</i>",
        slug: "west-asian-amos-oz",
        image: "west-asian-amos-oz-painted",
        alt: "Modern painted interpretation of Amos Oz.",
        sub: [
          "His life, and the kibbutz",
          "My Michael",
          "A Tale of Love and Darkness",
          "The family, and the country",
        ]
      },
      {
        title: "Orhan Pamuk",
        kind: "writer",
        people: "<i>My Name Is Red</i> &middot; <i>Snow</i> &middot; <i>Istanbul</i>",
        slug: "west-asian-orhan-pamuk",
        image: "west-asian-orhan-pamuk-painted",
        alt: "Modern painted interpretation of Orhan Pamuk.",
        sub: [
          "His life, and Istanbul",
          "My Name Is Red",
          "Snow",
          "Istanbul: Memories and the City",
          "East and West in one city",
        ]
      },
    ]
  },
  {
    slug: "african-literature",
    image: "african-literature",
    alt: "Painted interpretation of a storyteller speaking with readers in a bookshop.",
    name: "African Literature",
    node: "african-literature",
    reading: "Mostly written in English, with French and African-language traditions beside it",
    summary:
      "Achebe, Soyinka and Ngugi, the Negritude poets, and the South African writers. Most of it is written in English, and English papers ask about it often.",
    chapters: [
      {
        title: "Introduction to African Literature",
        kind: "topic",
        people: "",
        slug: "african-introduction",
        image: "african-literature-introduction",
        alt: "Painted interpretation of two readers in conversation in an African library.",
        sub: [
          "Africa's many literatures: oral, colonial and modern",
          "Writing in English, in French and in African languages",
          "The African Writers Series",
          "Where African literature sits in the English syllabus",
        ]
      },
      {
        title: "Oral Literature in Africa",
        kind: "topic",
        people: "",
        slug: "african-oral-literature-in-africa",
        image: "african-oral-literature-in-africa-painted",
        alt: "Painted illustration. A storyteller gestures as children and adults listen in a West African courtyard.",
        sub: [
          "The spoken story, the praise poem and the proverb",
          "The griot in West Africa",
          "Performance, and the audience that answers",
          "What written African literature kept from it",
        ]
      },
      {
        title: "The Language Question",
        kind: "topic",
        people: "",
        slug: "african-the-language-question",
        image: "african-the-language-question-painted",
        alt: "Painted illustration. Two writers discuss books in a school courtyard beside a chalkboard with an outline of Africa.",
        sub: [
          "Should an African write in English",
          "Achebe's answer",
          "Ngugi's answer, and his turn to Gikuyu",
          "What the argument means for Indian writers too",
        ]
      },
      {
        title: "Olive Schreiner",
        kind: "writer",
        people: "<i>The Story of an African Farm</i>",
        slug: "african-olive-schreiner",
        image: "african-olive-schreiner-painted",
        alt: "Modern painted interpretation of Olive Schreiner.",
        sub: [
          "Her life, and her politics",
          "The Story of an African Farm",
          "Woman and Labour",
          "The first South African novel to be widely read abroad",
        ]
      },
      {
        title: "Alan Paton",
        kind: "writer",
        people: "<i>Cry, the Beloved Country</i>",
        slug: "african-alan-paton",
        image: "african-alan-paton-painted",
        alt: "Modern painted interpretation of Alan Paton.",
        sub: [
          "His life, and the reformatory he ran",
          "Cry, the Beloved Country",
          "Too Late the Phalarope",
          "The book that put apartheid before the world",
        ]
      },
      {
        title: "Negritude",
        kind: "topic",
        people: "",
        slug: "african-negritude",
        image: "african-negritude",
        alt: "Painted interpretation of a poet reading aloud beside a microphone and a red curtain.",
        sub: [
          "The idea, and the three who began it",
          "Paris in the 1930s",
          "Soyinka's objection to it",
          "Negritude, the Harlem Renaissance and Indian writing",
        ]
      },
      {
        title: "Leopold Sedar Senghor",
        kind: "writer",
        people: "<i>Chants d'ombre</i> &middot; <i>Hosties noires</i>",
        slug: "african-leopold-sedar-senghor",
        image: "african-leopold-sedar-senghor-painted",
        alt: "Modern painted interpretation of Leopold Sedar Senghor.",
        sub: [
          "His life, and his presidency",
          "His poems",
          "His case for Negritude",
          "Rhythm, and the African voice in French",
        ]
      },
      {
        title: "Aime Cesaire",
        kind: "writer",
        people: "<i>Notebook of a Return to the Native Land</i> &middot; <i>Discourse on Colonialism</i>",
        slug: "african-aime-cesaire",
        image: "african-aime-cesaire-painted",
        alt: "Modern painted interpretation of Aime Cesaire.",
        sub: [
          "His life in Martinique",
          "Notebook of a Return to the Native Land",
          "Discourse on Colonialism",
          "A Tempest, his answer to Shakespeare",
        ]
      },
      {
        title: "Frantz Fanon",
        kind: "writer",
        people: "<i>Black Skin, White Masks</i> &middot; <i>The Wretched of the Earth</i>",
        slug: "african-frantz-fanon",
        image: "african-frantz-fanon-painted",
        alt: "Modern painted interpretation of Frantz Fanon.",
        sub: [
          "His life, and Algeria",
          "Black Skin, White Masks",
          "The Wretched of the Earth",
          "His place in postcolonial theory: see the Literary Theory notes",
        ]
      },
      {
        title: "Amos Tutuola",
        kind: "writer",
        people: "<i>The Palm-Wine Drinkard</i>",
        slug: "african-amos-tutuola",
        image: "african-amos-tutuola-painted",
        alt: "Modern painted interpretation of Amos Tutuola.",
        sub: [
          "His life, and how the book was received",
          "The Palm-Wine Drinkard",
          "Yoruba folk tale in English",
          "The quarrel about his English",
        ]
      },
      {
        title: "Chinua Achebe",
        kind: "writer",
        people: "<i>Things Fall Apart</i> &middot; <i>Arrow of God</i> &middot; <i>No Longer at Ease</i>",
        slug: "african-chinua-achebe",
        image: "african-chinua-achebe-painted",
        alt: "Modern painted interpretation of Chinua Achebe.",
        sub: [
          "His life, and Biafra",
          "Things Fall Apart",
          "No Longer at Ease, and Arrow of God",
          "A Man of the People, and Anthills of the Savannah",
          "Proverbs, and English shaped to carry Igbo",
        ]
      },
      {
        title: "Achebe on Conrad, and Writing Back",
        kind: "topic",
        people: "",
        slug: "african-achebe-on-conrad-and-writing-back",
        image: "african-achebe-on-conrad-and-writing-back-painted",
        alt: "Painted illustration. A writer reads by a window overlooking a steamer on the Congo River.",
        sub: [
          "An Image of Africa",
          "What the essay changed in the reading of Heart of Darkness",
          "Writing back to the centre",
          "The same move in Caribbean and Indian writing",
        ]
      },
      {
        title: "Wole Soyinka",
        kind: "writer",
        people: "<i>Death and the King's Horseman</i> &middot; <i>A Dance of the Forests</i>",
        slug: "african-wole-soyinka",
        image: "african-wole-soyinka-painted",
        alt: "Modern painted interpretation of Wole Soyinka.",
        sub: [
          "His life, and his imprisonment",
          "The Lion and the Jewel",
          "A Dance of the Forests",
          "Death and the King's Horseman",
          "The Road, and Madmen and Specialists",
          "Yoruba ritual, and Ogun",
        ]
      },
      {
        title: "Christopher Okigbo",
        kind: "writer",
        people: "<i>Labyrinths</i> &middot; <i>Heavensgate</i>",
        slug: "african-christopher-okigbo",
        image: "african-christopher-okigbo-painted",
        alt: "Modern painted interpretation of Christopher Okigbo.",
        sub: [
          "His short life, and his death in the war",
          "Heavensgate",
          "Labyrinths",
          "The difficulty of his poems",
        ]
      },
      {
        title: "Gabriel Okara",
        kind: "writer",
        people: "<i>The Voice</i> &middot; the poems",
        slug: "african-gabriel-okara",
        image: "african-gabriel-okara-painted",
        alt: "Modern painted interpretation of Gabriel Okara.",
        sub: [
          "His life and his long career",
          "The Voice",
          "Ijaw syntax carried into English",
          "Piano and Drums",
        ]
      },
      {
        title: "Kofi Awoonor",
        kind: "writer",
        people: "<i>This Earth, My Brother</i> &middot; the poems",
        slug: "african-kofi-awoonor",
        image: "african-kofi-awoonor-painted",
        alt: "Modern painted interpretation of Kofi Awoonor.",
        sub: [
          "His life, and its end",
          "Ewe dirge, and his poems",
          "This Earth, My Brother",
          "The poet as mourner",
        ]
      },
      {
        title: "Ngugi wa Thiong'o",
        kind: "writer",
        people: "<i>A Grain of Wheat</i> &middot; <i>Petals of Blood</i> &middot; <i>Decolonising the Mind</i>",
        slug: "african-ngugi-wa-thiongo",
        image: "african-ngugi-wa-thiongo-painted",
        alt: "Modern painted interpretation of Ngugi wa Thiong'o.",
        sub: [
          "His life, his detention and his exile",
          "Weep Not, Child, and The River Between",
          "A Grain of Wheat",
          "Petals of Blood",
          "Decolonising the Mind",
          "His turn to Gikuyu, and the theatre at Kamiriithu",
        ]
      },
      {
        title: "Buchi Emecheta",
        kind: "writer",
        people: "<i>The Joys of Motherhood</i> &middot; <i>Second-Class Citizen</i>",
        slug: "african-buchi-emecheta",
        image: "african-buchi-emecheta-painted",
        alt: "Modern painted interpretation of Buchi Emecheta.",
        sub: [
          "Her life, in Nigeria and London",
          "Second-Class Citizen",
          "The Joys of Motherhood",
          "Motherhood, marriage and work",
        ]
      },
      {
        title: "Mariama Ba",
        kind: "writer",
        people: "<i>So Long a Letter</i>",
        slug: "african-mariama-ba",
        image: "african-mariama-ba-painted",
        alt: "Modern painted interpretation of Mariama Ba.",
        sub: [
          "Her life in Senegal",
          "So Long a Letter",
          "The letter as a novel",
          "Polygamy, friendship and a woman's choices",
        ]
      },
      {
        title: "Ama Ata Aidoo",
        kind: "writer",
        people: "<i>The Dilemma of a Ghost</i> &middot; <i>Our Sister Killjoy</i>",
        slug: "african-ama-ata-aidoo",
        image: "african-ama-ata-aidoo-painted",
        alt: "Modern painted interpretation of Ama Ata Aidoo.",
        sub: [
          "Her life in Ghana",
          "The Dilemma of a Ghost, and Anowa",
          "Our Sister Killjoy",
          "Return, and the African woman abroad",
        ]
      },
      {
        title: "Bessie Head",
        kind: "writer",
        people: "<i>A Question of Power</i> &middot; <i>When Rain Clouds Gather</i>",
        slug: "african-bessie-head",
        image: "african-bessie-head-painted",
        alt: "Modern painted interpretation of Bessie Head.",
        sub: [
          "Her life, and her exile in Botswana",
          "When Rain Clouds Gather",
          "Maru",
          "A Question of Power",
        ]
      },
      {
        title: "Nadine Gordimer",
        kind: "writer",
        people: "<i>July's People</i> &middot; <i>Burger's Daughter</i>",
        slug: "african-nadine-gordimer",
        image: "african-nadine-gordimer-painted",
        alt: "Modern painted interpretation of Nadine Gordimer.",
        sub: [
          "Her life under apartheid",
          "The Conservationist",
          "Burger's Daughter",
          "July's People",
          "The writer and the state",
        ]
      },
      {
        title: "Apartheid and the South African Writer",
        kind: "topic",
        people: "",
        slug: "african-apartheid-and-the-south-african-writer",
        image: "african-apartheid-and-the-south-african-writer-painted",
        alt: "Painted illustration. Two readers browse a bookstall in apartheid-era South Africa as a guard stands beside a dividing wall.",
        sub: [
          "What apartheid was, in short",
          "Censorship, banning and exile",
          "Writing during it, and writing after it",
          "The Truth and Reconciliation years",
        ]
      },
      {
        title: "Athol Fugard",
        kind: "writer",
        people: "<i>Sizwe Banzi Is Dead</i> &middot; <i>Master Harold and the Boys</i>",
        slug: "african-athol-fugard",
        image: "african-athol-fugard-painted",
        alt: "Modern painted interpretation of Athol Fugard.",
        sub: [
          "His life, and the Serpent Players",
          "Sizwe Banzi Is Dead",
          "The Island",
          "Master Harold and the Boys",
          "Plays made with the actors",
        ]
      },
      {
        title: "Dennis Brutus",
        kind: "writer",
        people: "<i>Sirens, Knuckles, Boots</i> &middot; <i>Letters to Martha</i>",
        slug: "african-dennis-brutus",
        image: "african-dennis-brutus-painted",
        alt: "Modern painted interpretation of Dennis Brutus.",
        sub: [
          "His life, prison and exile",
          "Sirens, Knuckles, Boots",
          "Letters to Martha",
          "The sporting boycott, and the poem as protest",
        ]
      },
      {
        title: "J. M. Coetzee",
        kind: "writer",
        people: "<i>Disgrace</i> &middot; <i>Waiting for the Barbarians</i> &middot; <i>Foe</i>",
        slug: "african-j-m-coetzee",
        image: "african-j-m-coetzee-painted",
        alt: "Modern painted interpretation of J. M. Coetzee.",
        sub: [
          "His life, and his move to Australia",
          "Waiting for the Barbarians",
          "Life and Times of Michael K",
          "Foe, and Robinson Crusoe",
          "Disgrace",
          "The plain, cold sentence",
        ]
      },
      {
        title: "Tsitsi Dangarembga",
        kind: "writer",
        people: "<i>Nervous Conditions</i>",
        slug: "african-tsitsi-dangarembga",
        image: "african-tsitsi-dangarembga-painted",
        alt: "Modern painted interpretation of Tsitsi Dangarembga.",
        sub: [
          "Her life, and her film work",
          "Nervous Conditions",
          "The title, and Fanon's words",
          "Education, gender and the family",
        ]
      },
      {
        title: "Ben Okri",
        kind: "writer",
        people: "<i>The Famished Road</i>",
        slug: "african-ben-okri",
        image: "african-ben-okri-painted",
        alt: "Modern painted interpretation of Ben Okri.",
        sub: [
          "His life, and the Biafran war",
          "The Famished Road",
          "Azaro, the abiku child",
          "Songs of Enchantment, and Infinite Riches",
        ]
      },
      {
        title: "Chimamanda Ngozi Adichie",
        kind: "writer",
        people: "<i>Half of a Yellow Sun</i> &middot; <i>Purple Hibiscus</i> &middot; <i>Americanah</i>",
        slug: "african-chimamanda-ngozi-adichie",
        image: "african-chimamanda-ngozi-adichie-painted",
        alt: "Modern painted interpretation of Chimamanda Ngozi Adichie.",
        sub: [
          "Her life, in Nigeria and America",
          "Purple Hibiscus",
          "Half of a Yellow Sun",
          "Americanah",
          "The Danger of a Single Story",
          "We Should All Be Feminists",
        ]
      },
      {
        title: "Nuruddin Farah",
        kind: "writer",
        people: "<i>Maps</i> &middot; <i>From a Crooked Rib</i>",
        slug: "african-nuruddin-farah",
        image: "african-nuruddin-farah-painted",
        alt: "Modern painted interpretation of Nuruddin Farah.",
        sub: [
          "His life, and his long exile from Somalia",
          "From a Crooked Rib",
          "Maps",
          "The Blood in the Sun trilogy",
        ]
      },
    ]
  },
  {
    slug: "australian-literature",
    image: "australian-literature",
    alt: "Painted interpretation of two books overlooking a coastline.",
    name: "Australian and New Zealand Literature",
    node: "australian-literature",
    reading: "Written in English",
    summary:
      "The bush ballads and Judith Wright, Patrick White's novels, Aboriginal writing, and the New Zealand writers from Katherine Mansfield to Keri Hulme.",
    chapters: [
      {
        title: "Introduction to Australian and New Zealand Literature",
        kind: "topic",
        people: "",
        slug: "australian-introduction",
        image: "australian-literature-introduction",
        alt: "Painted interpretation of a traveller unwrapping a book beside a ship’s window.",
        sub: [
          "Two settler literatures written in English",
          "The bush, the city and the land",
          "Aboriginal and Maori voices",
          "Where they sit in the English syllabus",
        ]
      },
      {
        title: "The Bush Ballad and the Bulletin",
        kind: "topic",
        people: "",
        slug: "australian-the-bush-ballad-and-the-bulletin",
        image: "australian-the-bush-ballad-and-the-bulletin-painted",
        alt: "Painted illustration. A rider carrying a folded newspaper looks out across the Australian bush at sunset.",
        sub: [
          "What a bush ballad is",
          "The Bulletin, and the writers it printed",
          "The Bulletin debate between Lawson and Paterson",
          "Mateship, drought and the outback",
        ]
      },
      {
        title: "Henry Lawson",
        kind: "writer",
        people: "<i>While the Billy Boils</i> &middot; <i>The Drover's Wife</i>",
        slug: "australian-henry-lawson",
        image: "australian-henry-lawson-painted",
        alt: "Modern painted interpretation of Henry Lawson.",
        sub: [
          "His life, and his hard years",
          "The Drover's Wife",
          "The short stories",
          "The ballads",
          "The bush as it really was, in his telling",
        ]
      },
      {
        title: "A. B. Paterson",
        kind: "writer",
        people: "<i>The Man from Snowy River</i> &middot; <i>Waltzing Matilda</i>",
        slug: "australian-a-b-paterson",
        image: "australian-a-b-paterson-painted",
        alt: "Modern painted interpretation of A. B. Paterson.",
        sub: [
          "His life, and the name Banjo",
          "The Man from Snowy River",
          "Clancy of the Overflow",
          "Waltzing Matilda",
        ]
      },
      {
        title: "Miles Franklin",
        kind: "writer",
        people: "<i>My Brilliant Career</i>",
        slug: "australian-miles-franklin",
        image: "australian-miles-franklin-painted",
        alt: "Modern painted interpretation of Miles Franklin.",
        sub: [
          "Her life, and the name she published under",
          "My Brilliant Career",
          "Her later work",
          "The award that carries her name",
        ]
      },
      {
        title: "Henry Handel Richardson",
        kind: "writer",
        people: "<i>The Fortunes of Richard Mahony</i>",
        slug: "australian-henry-handel-richardson",
        image: "australian-henry-handel-richardson-painted",
        alt: "Modern painted interpretation of Henry Handel Richardson.",
        sub: [
          "Her life, and the name she took",
          "Maurice Guest",
          "The Fortunes of Richard Mahony",
          "The migrant who never settles",
        ]
      },
      {
        title: "Kenneth Slessor",
        kind: "writer",
        people: "<i>Five Bells</i> &middot; <i>Beach Burial</i>",
        slug: "australian-kenneth-slessor",
        image: "australian-kenneth-slessor-painted",
        alt: "Modern painted interpretation of Kenneth Slessor.",
        sub: [
          "His life, and his war reporting",
          "Five Bells",
          "Beach Burial",
          "Time, water and the modern Australian lyric",
        ]
      },
      {
        title: "The Jindyworobak Movement",
        kind: "topic",
        people: "Rex Ingamells",
        slug: "australian-the-jindyworobak-movement",
        image: "australian-the-jindyworobak-movement-painted",
        alt: "Painted illustration. Papers and books on a desk frame a view of a river red gum and ochre hills.",
        sub: [
          "What the group wanted",
          "The word, and where it comes from",
          "Aboriginal words and images in settler poetry",
          "The objections to it",
        ]
      },
      {
        title: "Christina Stead",
        kind: "writer",
        people: "<i>The Man Who Loved Children</i> &middot; <i>For Love Alone</i>",
        slug: "australian-christina-stead",
        image: "australian-christina-stead-painted",
        alt: "Modern painted interpretation of Christina Stead.",
        sub: [
          "Her life abroad",
          "The Man Who Loved Children",
          "For Love Alone",
          "The family seen without mercy",
        ]
      },
      {
        title: "A. D. Hope",
        kind: "writer",
        people: "<i>The Wandering Islands</i> &middot; <i>Australia</i>",
        slug: "australian-a-d-hope",
        image: "australian-a-d-hope-painted",
        alt: "Modern painted interpretation of A. D. Hope.",
        sub: [
          "His life, and his criticism",
          "Australia",
          "The Wandering Islands",
          "Classical form in a new country",
        ]
      },
      {
        title: "Judith Wright",
        kind: "writer",
        people: "<i>The Moving Image</i> &middot; <i>Woman to Man</i>",
        slug: "australian-judith-wright",
        image: "australian-judith-wright-painted",
        alt: "Modern painted interpretation of Judith Wright.",
        sub: [
          "Her life, and her work for the land",
          "The Moving Image",
          "Woman to Man",
          "Bullocky, and South of My Days",
          "Conservation, and Aboriginal land rights",
        ]
      },
      {
        title: "Patrick White",
        kind: "writer",
        people: "<i>Voss</i> &middot; <i>The Tree of Man</i> &middot; <i>The Solid Mandala</i>",
        slug: "australian-patrick-white",
        image: "australian-patrick-white-painted",
        alt: "Modern painted interpretation of Patrick White.",
        sub: [
          "His life, and the Nobel Prize",
          "The Tree of Man",
          "Voss",
          "Riders in the Chariot, and The Solid Mandala",
          "The Vivisector",
          "The visionary in an ordinary street",
        ]
      },
      {
        title: "Oodgeroo Noonuccal",
        kind: "writer",
        people: "<i>We Are Going</i>",
        slug: "australian-oodgeroo-noonuccal",
        image: "australian-oodgeroo-noonuccal-painted",
        alt: "Modern painted interpretation of Oodgeroo Noonuccal.",
        sub: [
          "Her life, and the name she took in 1970",
          "We Are Going",
          "The Dawn Is at Hand",
          "Poetry and the campaign for Aboriginal rights",
        ]
      },
      {
        title: "Aboriginal Writing in English",
        kind: "topic",
        people: "",
        slug: "australian-aboriginal-writing-in-english",
        image: "australian-aboriginal-writing-in-english-painted",
        alt: "Painted illustration. An Aboriginal Australian writer reads from loose pages to an audience beneath a river red gum.",
        sub: [
          "The oral tradition before the printed book",
          "Life writing and testimony",
          "Poetry, drama and fiction since the 1960s",
          "Reading it with care, and on its own terms",
        ]
      },
      {
        title: "David Malouf",
        kind: "writer",
        people: "<i>An Imaginary Life</i> &middot; <i>Remembering Babylon</i>",
        slug: "australian-david-malouf",
        image: "australian-david-malouf-painted",
        alt: "Modern painted interpretation of David Malouf.",
        sub: [
          "His life, in Brisbane and abroad",
          "An Imaginary Life",
          "Fly Away Peter",
          "Remembering Babylon",
          "Language, and the edge of the known",
        ]
      },
      {
        title: "Les Murray",
        kind: "writer",
        people: "<i>The Vernacular Republic</i> &middot; <i>Translations from the Natural World</i>",
        slug: "australian-les-murray",
        image: "australian-les-murray-painted",
        alt: "Modern painted interpretation of Les Murray.",
        sub: [
          "His life, and the farm he returned to",
          "The Vernacular Republic",
          "Translations from the Natural World",
          "Fredy Neptune",
          "Sprawl, and the country against the city",
        ]
      },
      {
        title: "Thomas Keneally",
        kind: "writer",
        people: "<i>Schindler's Ark</i> &middot; <i>The Chant of Jimmie Blacksmith</i>",
        slug: "australian-thomas-keneally",
        image: "australian-thomas-keneally-painted",
        alt: "Modern painted interpretation of Thomas Keneally.",
        sub: [
          "His life and his many books",
          "The Chant of Jimmie Blacksmith",
          "Schindler's Ark",
          "History told as a novel",
        ]
      },
      {
        title: "Peter Carey",
        kind: "writer",
        people: "<i>Oscar and Lucinda</i> &middot; <i>True History of the Kelly Gang</i>",
        slug: "australian-peter-carey",
        image: "australian-peter-carey-painted",
        alt: "Modern painted interpretation of Peter Carey.",
        sub: [
          "His life, in Australia and New York",
          "Illywhacker",
          "Oscar and Lucinda",
          "True History of the Kelly Gang",
          "Jack Maggs, and Great Expectations",
        ]
      },
      {
        title: "Kate Grenville",
        kind: "writer",
        people: "<i>The Secret River</i> &middot; <i>The Idea of Perfection</i>",
        slug: "australian-kate-grenville",
        image: "australian-kate-grenville-painted",
        alt: "Modern painted interpretation of Kate Grenville.",
        sub: [
          "Her life, and her research for the novel",
          "The Idea of Perfection",
          "The Secret River",
          "Settlement, and the argument the book started",
        ]
      },
      {
        title: "Tim Winton",
        kind: "writer",
        people: "<i>Cloudstreet</i> &middot; <i>Dirt Music</i>",
        slug: "australian-tim-winton",
        image: "australian-tim-winton-painted",
        alt: "Modern painted interpretation of Tim Winton.",
        sub: [
          "His life, and the Western Australian coast",
          "Cloudstreet",
          "The Riders, and Dirt Music",
          "Sea, family and class",
        ]
      },
      {
        title: "Alexis Wright",
        kind: "writer",
        people: "<i>Carpentaria</i>",
        slug: "australian-alexis-wright",
        image: "australian-alexis-wright-painted",
        alt: "Modern painted interpretation of Alexis Wright.",
        sub: [
          "Her life, and her Waanyi people",
          "Carpentaria",
          "The Swan Book",
          "Time, country and a story told the long way",
        ]
      },
      {
        title: "Katherine Mansfield",
        kind: "writer",
        people: "<i>The Garden Party</i> &middot; <i>Bliss</i> &middot; <i>Prelude</i>",
        slug: "australian-katherine-mansfield",
        image: "australian-katherine-mansfield-painted",
        alt: "Modern painted interpretation of Katherine Mansfield.",
        sub: [
          "Her life, and her short one",
          "Prelude and At the Bay",
          "The Garden Party",
          "Bliss, and The Daughters of the Late Colonel",
          "The modern short story, and the moment of seeing",
        ]
      },
      {
        title: "Allen Curnow",
        kind: "writer",
        people: "<i>Island and Time</i> &middot; the anthologies",
        slug: "australian-allen-curnow",
        image: "australian-allen-curnow-painted",
        alt: "Modern painted interpretation of Allen Curnow.",
        sub: [
          "His life, and his editing",
          "The poems",
          "His anthology prefaces, and the argument about a national voice",
          "Landfall in Unknown Seas",
        ]
      },
      {
        title: "Janet Frame",
        kind: "writer",
        people: "<i>Owls Do Cry</i> &middot; <i>An Angel at My Table</i>",
        slug: "australian-janet-frame",
        image: "australian-janet-frame-painted",
        alt: "Modern painted interpretation of Janet Frame.",
        sub: [
          "Her life, and the hospital years",
          "Owls Do Cry",
          "Faces in the Water",
          "An Angel at My Table",
          "Language that will not sit still",
        ]
      },
      {
        title: "Keri Hulme",
        kind: "writer",
        people: "<i>The Bone People</i>",
        slug: "australian-keri-hulme",
        image: "australian-keri-hulme-painted",
        alt: "Modern painted interpretation of Keri Hulme.",
        sub: [
          "Her life, and her Maori and Pakeha descent",
          "The Bone People",
          "The three at the centre of it",
          "Maori words inside an English novel",
        ]
      },
      {
        title: "Witi Ihimaera",
        kind: "writer",
        people: "<i>The Whale Rider</i> &middot; <i>Tangi</i>",
        slug: "australian-witi-ihimaera",
        image: "australian-witi-ihimaera-painted",
        alt: "Modern painted interpretation of Witi Ihimaera.",
        sub: [
          "His life, and his place as a first",
          "Tangi, and Pounamu Pounamu",
          "The Whale Rider",
          "The Matriarch",
        ]
      },
      {
        title: "Maori Writing in English",
        kind: "topic",
        people: "",
        slug: "australian-maori-writing-in-english",
        image: "australian-maori-writing-in-english-painted",
        alt: "Painted illustration. A Māori writer reads to a group beside a coastal meeting house.",
        sub: [
          "Oral forms: whaikorero and waiata",
          "The Maori Renaissance from the 1970s",
          "Land, language and the marae in fiction and poetry",
          "Reading it with care, and on its own terms",
        ]
      },
    ]
  },
  {
    slug: "canadian-literature",
    image: "canadian-literature",
    alt: "Painted interpretation of a reading desk beside a snowy city street.",
    name: "Canadian Literature",
    node: "canadian-literature",
    reading: "Written in English, with a French-language tradition beside it",
    summary:
      "Atwood, Munro and Ondaatje, with Northrop Frye's idea of what a Canadian imagination looks like.",
    chapters: [
      {
        title: "Introduction to Canadian Literature",
        kind: "topic",
        people: "",
        slug: "canadian-introduction",
        image: "canadian-literature-introduction",
        alt: "Painted interpretation of books on a desk looking out at a Canadian city.",
        sub: [
          "Canadian literature in English and in French",
          "The land, the winter and the frontier",
          "Immigrant and First Nations writing",
          "Where it sits in the English syllabus",
        ]
      },
      {
        title: "The Confederation Poets",
        kind: "topic",
        people: "Charles G. D. Roberts &middot; Archibald Lampman &middot; Bliss Carman &middot; Duncan Campbell Scott",
        slug: "canadian-the-confederation-poets",
        image: "canadian-the-confederation-poets-painted",
        alt: "Painted illustration. Poets read and write beside a Canadian river framed by autumn trees.",
        sub: [
          "Who they were, and the name",
          "Landscape, and the Canadian seasons",
          "Their debt to the English Romantics",
          "The first national voice in verse",
        ]
      },
      {
        title: "E. J. Pratt",
        kind: "writer",
        people: "<i>Brebeuf and His Brethren</i> &middot; <i>The Titanic</i>",
        slug: "canadian-e-j-pratt",
        image: "canadian-e-j-pratt-painted",
        alt: "Modern painted interpretation of E. J. Pratt.",
        sub: [
          "His life, in Newfoundland and Toronto",
          "The narrative poems",
          "The Titanic, and Towards the Last Spike",
          "Brebeuf and His Brethren",
        ]
      },
      {
        title: "Northrop Frye",
        kind: "writer",
        people: "<i>The Bush Garden</i> &middot; <i>Anatomy of Criticism</i>",
        slug: "canadian-northrop-frye",
        image: "canadian-northrop-frye-painted",
        alt: "Modern painted interpretation of Northrop Frye.",
        sub: [
          "His life, and his teaching",
          "The Bush Garden, and his Canadian essays",
          "The garrison mentality",
          "Anatomy of Criticism is treated in the Literary Criticism notes",
        ]
      },
      {
        title: "The Garrison Mentality and Survival",
        kind: "topic",
        people: "",
        slug: "canadian-the-garrison-mentality-and-survival",
        image: "canadian-the-garrison-mentality-and-survival-painted",
        alt: "Painted illustration. An open book looks out on a palisaded settlement at the edge of a snowy boreal forest.",
        sub: [
          "Frye's phrase, and what it describes",
          "Atwood's Survival, and the victim positions",
          "The argument against both",
          "Why the idea still turns up in exam questions",
        ]
      },
      {
        title: "Earle Birney",
        kind: "writer",
        people: "<i>David</i> &middot; <i>Bushed</i>",
        slug: "canadian-earle-birney",
        image: "canadian-earle-birney-painted",
        alt: "Modern painted interpretation of Earle Birney.",
        sub: [
          "His life and his travels",
          "David",
          "Bushed, and the poems of the north",
          "His experiments with the look of a poem",
        ]
      },
      {
        title: "Robertson Davies",
        kind: "writer",
        people: "<i>Fifth Business</i> &middot; the Deptford Trilogy",
        slug: "canadian-robertson-davies",
        image: "canadian-robertson-davies-painted",
        alt: "Modern painted interpretation of Robertson Davies.",
        sub: [
          "His life as editor, professor and novelist",
          "Fifth Business",
          "The Deptford Trilogy",
          "Myth, magic and the small town",
        ]
      },
      {
        title: "Margaret Laurence",
        kind: "writer",
        people: "<i>The Stone Angel</i> &middot; <i>The Diviners</i>",
        slug: "canadian-margaret-laurence",
        image: "canadian-margaret-laurence-painted",
        alt: "Modern painted interpretation of Margaret Laurence.",
        sub: [
          "Her life, in Africa and in Canada",
          "The Stone Angel",
          "A Jest of God, and The Fire-Dwellers",
          "The Diviners",
          "Manawaka, the town she invented",
        ]
      },
      {
        title: "Mordecai Richler",
        kind: "writer",
        people: "<i>The Apprenticeship of Duddy Kravitz</i> &middot; <i>Solomon Gursky Was Here</i>",
        slug: "canadian-mordecai-richler",
        image: "canadian-mordecai-richler-painted",
        alt: "Modern painted interpretation of Mordecai Richler.",
        sub: [
          "His life, in Montreal and London",
          "The Apprenticeship of Duddy Kravitz",
          "St Urbain's Horseman",
          "Solomon Gursky Was Here",
          "Satire, and the Jewish Montreal he wrote from",
        ]
      },
      {
        title: "Al Purdy",
        kind: "writer",
        people: "<i>The Cariboo Horses</i> &middot; <i>In Search of Owen Roblin</i>",
        slug: "canadian-al-purdy",
        image: "canadian-al-purdy-painted",
        alt: "Modern painted interpretation of Al Purdy.",
        sub: [
          "His life, and the A-frame at Ameliasburgh",
          "The Cariboo Horses",
          "Place, history and plain speech",
        ]
      },
      {
        title: "Leonard Cohen",
        kind: "writer",
        people: "<i>Beautiful Losers</i> &middot; the poems",
        slug: "canadian-leonard-cohen",
        image: "canadian-leonard-cohen-painted",
        alt: "Modern painted interpretation of Leonard Cohen.",
        sub: [
          "His life, in Montreal and after",
          "Let Us Compare Mythologies, and the early poems",
          "Beautiful Losers",
          "The songs, and the line between poem and lyric",
        ]
      },
      {
        title: "Alice Munro",
        kind: "writer",
        people: "<i>Dance of the Happy Shades</i> &middot; <i>Lives of Girls and Women</i>",
        slug: "canadian-alice-munro",
        image: "canadian-alice-munro-painted",
        alt: "Modern painted interpretation of Alice Munro.",
        sub: [
          "Her life, and small-town Ontario",
          "Dance of the Happy Shades",
          "Lives of Girls and Women",
          "The Moons of Jupiter, and the later collections",
          "A short story that holds a whole life",
        ]
      },
      {
        title: "Margaret Atwood",
        kind: "writer",
        people: "<i>The Handmaid's Tale</i> &middot; <i>Surfacing</i> &middot; <i>The Blind Assassin</i>",
        slug: "canadian-margaret-atwood",
        image: "canadian-margaret-atwood-painted",
        alt: "Modern painted interpretation of Margaret Atwood.",
        sub: [
          "Her life, and her many kinds of writing",
          "The Edible Woman, and Surfacing",
          "Survival, her thematic guide",
          "The Handmaid's Tale",
          "Cat's Eye, and Alias Grace",
          "The Blind Assassin",
        ]
      },
      {
        title: "Michael Ondaatje",
        kind: "writer",
        people: "<i>The English Patient</i> &middot; <i>Running in the Family</i>",
        slug: "canadian-michael-ondaatje",
        image: "canadian-michael-ondaatje-painted",
        alt: "Modern painted interpretation of Michael Ondaatje.",
        sub: [
          "His life, from Sri Lanka to Canada",
          "The Collected Works of Billy the Kid",
          "Running in the Family",
          "In the Skin of a Lion",
          "The English Patient",
          "Poetry inside the novel",
        ]
      },
      {
        title: "Carol Shields",
        kind: "writer",
        people: "<i>The Stone Diaries</i> &middot; <i>Larry's Party</i>",
        slug: "canadian-carol-shields",
        image: "canadian-carol-shields-painted",
        alt: "Modern painted interpretation of Carol Shields.",
        sub: [
          "Her life, in America and Canada",
          "The Stone Diaries",
          "Larry's Party",
          "An ordinary life, told as a document",
        ]
      },
      {
        title: "Rohinton Mistry",
        kind: "writer",
        people: "<i>A Fine Balance</i> &middot; <i>Such a Long Journey</i>",
        slug: "canadian-rohinton-mistry",
        image: "canadian-rohinton-mistry-painted",
        alt: "Modern painted interpretation of Rohinton Mistry.",
        sub: [
          "His life, from Bombay to Toronto",
          "Tales from Firozsha Baag",
          "Such a Long Journey",
          "A Fine Balance",
          "Family Matters",
          "The Parsi community, and the Emergency",
        ]
      },
      {
        title: "Thomas King",
        kind: "writer",
        people: "<i>Green Grass, Running Water</i> &middot; <i>The Inconvenient Indian</i>",
        slug: "canadian-thomas-king",
        image: "canadian-thomas-king-painted",
        alt: "Modern painted interpretation of Thomas King.",
        sub: [
          "His life, and his Cherokee descent",
          "Green Grass, Running Water",
          "The Truth About Stories",
          "First Nations story-telling inside a novel",
        ]
      },
    ]
  },
  {
    slug: "caribbean-literature",
    image: "caribbean-literature",
    alt: "Painted interpretation of a poet overlooking a Caribbean harbour.",
    name: "Caribbean Literature",
    node: "caribbean-literature",
    reading: "Written in English, in Creole and in nation language",
    summary:
      "Walcott and Brathwaite in poetry, Naipaul, Lamming and Jean Rhys in the novel, and the idea of nation language.",
    chapters: [
      {
        title: "Introduction to Caribbean Literature",
        kind: "topic",
        people: "",
        slug: "caribbean-introduction",
        image: "caribbean-literature-introduction",
        alt: "Painted interpretation of a librarian carrying books on a Caribbean veranda.",
        sub: [
          "The Caribbean: many islands, many languages",
          "Writing in English, French and Spanish",
          "Caribbean Voices, and the BBC programme that helped begin it",
          "Where it sits in the English syllabus",
        ]
      },
      {
        title: "Slavery, Indenture and the Plantation Past",
        kind: "topic",
        people: "",
        slug: "caribbean-slavery-indenture-and-the-plantation-past",
        image: "caribbean-slavery-indenture-and-the-plantation-past-painted",
        alt: "Painted illustration. Caribbean plantation workers stand among rows of sugarcane in front of a colonial estate.",
        sub: [
          "The middle passage, and the plantation",
          "Indenture, and the Indian arrival",
          "The past as a subject for Caribbean writers",
          "History, memory and silence",
        ]
      },
      {
        title: "Creole, Patois and Nation Language",
        kind: "topic",
        people: "",
        slug: "caribbean-creole-patois-and-nation-language",
        image: "caribbean-creole-patois-and-nation-language-painted",
        alt: "Painted illustration. A storyteller draws in listeners beside bright Caribbean shutters.",
        sub: [
          "What a creole language is",
          "Brathwaite's nation language",
          "The continuum between creole and standard English",
          "Writing a spoken language down",
        ]
      },
      {
        title: "Louise Bennett",
        kind: "writer",
        people: "<i>Jamaica Labrish</i>",
        slug: "caribbean-louise-bennett",
        image: "caribbean-louise-bennett-painted",
        alt: "Modern painted interpretation of Louise Bennett.",
        sub: [
          "Her life, and her broadcasting",
          "Poems in Jamaican Creole",
          "Colonization in Reverse",
          "Performance, and the case for the people's language",
        ]
      },
      {
        title: "George Lamming",
        kind: "writer",
        people: "<i>In the Castle of My Skin</i> &middot; <i>The Pleasures of Exile</i>",
        slug: "caribbean-george-lamming",
        image: "caribbean-george-lamming-painted",
        alt: "Modern painted interpretation of George Lamming.",
        sub: [
          "His life, in Barbados and London",
          "In the Castle of My Skin",
          "The Pleasures of Exile",
          "Caliban, and reading The Tempest from the Caribbean",
        ]
      },
      {
        title: "Samuel Selvon",
        kind: "writer",
        people: "<i>The Lonely Londoners</i> &middot; <i>A Brighter Sun</i>",
        slug: "caribbean-samuel-selvon",
        image: "caribbean-samuel-selvon-painted",
        alt: "Modern painted interpretation of Samuel Selvon.",
        sub: [
          "His life, in Trinidad and London",
          "A Brighter Sun",
          "The Lonely Londoners",
          "Moses Ascending",
          "A whole novel in a creole voice",
        ]
      },
      {
        title: "The Windrush Generation and the London Novel",
        kind: "topic",
        people: "",
        slug: "caribbean-the-windrush-generation-and-the-london-novel",
        image: "caribbean-the-windrush-generation-and-the-london-novel-painted",
        alt: "Painted illustration. Two Windrush-era travelers stand with their luggage between a passenger ship and a London street.",
        sub: [
          "The Empire Windrush, and the years after",
          "Caribbean writers in London",
          "The cold, the room and the colour bar",
          "What the novels of that decade share",
        ]
      },
      {
        title: "Jean Rhys",
        kind: "writer",
        people: "<i>Wide Sargasso Sea</i> &middot; <i>Good Morning, Midnight</i>",
        slug: "caribbean-jean-rhys",
        image: "caribbean-jean-rhys-painted",
        alt: "Modern painted interpretation of Jean Rhys.",
        sub: [
          "Her life, from Dominica to Europe",
          "The early novels",
          "Good Morning, Midnight",
          "Wide Sargasso Sea",
          "Antoinette, and Jane Eyre answered",
        ]
      },
      {
        title: "V. S. Naipaul",
        kind: "writer",
        people: "<i>A House for Mr Biswas</i> &middot; <i>A Bend in the River</i>",
        slug: "caribbean-v-s-naipaul",
        image: "caribbean-v-s-naipaul-painted",
        alt: "Modern painted interpretation of V. S. Naipaul.",
        sub: [
          "His life, from Trinidad to England",
          "The Mystic Masseur, and Miguel Street",
          "A House for Mr Biswas",
          "The Mimic Men",
          "A Bend in the River",
          "The travel books, and the arguments about them",
        ]
      },
      {
        title: "Wilson Harris",
        kind: "writer",
        people: "<i>Palace of the Peacock</i>",
        slug: "caribbean-wilson-harris",
        image: "caribbean-wilson-harris-painted",
        alt: "Modern painted interpretation of Wilson Harris.",
        sub: [
          "His life, and his years as a surveyor",
          "Palace of the Peacock",
          "The Guyana Quartet",
          "The river, the crew and the difficult vision",
        ]
      },
      {
        title: "Derek Walcott",
        kind: "writer",
        people: "<i>Omeros</i> &middot; <i>A Far Cry from Africa</i> &middot; <i>Dream on Monkey Mountain</i>",
        slug: "caribbean-derek-walcott",
        image: "caribbean-derek-walcott-painted",
        alt: "Modern painted interpretation of Derek Walcott.",
        sub: [
          "His life in St Lucia, and the theatre he built",
          "A Far Cry from Africa",
          "Dream on Monkey Mountain",
          "Another Life",
          "Omeros",
          "The Antilles, his Nobel lecture",
        ]
      },
      {
        title: "Kamau Brathwaite",
        kind: "writer",
        people: "<i>The Arrivants</i> &middot; <i>History of the Voice</i>",
        slug: "caribbean-kamau-brathwaite",
        image: "caribbean-kamau-brathwaite-painted",
        alt: "Modern painted interpretation of Kamau Brathwaite.",
        sub: [
          "His life, and his years in Ghana",
          "The Arrivants: Rights of Passage, Islands, Masks",
          "History of the Voice",
          "Nation language, and the calypso rhythm",
          "His quarrel, and his common ground, with Walcott",
        ]
      },
      {
        title: "Earl Lovelace",
        kind: "writer",
        people: "<i>The Dragon Can't Dance</i> &middot; <i>Salt</i>",
        slug: "caribbean-earl-lovelace",
        image: "caribbean-earl-lovelace-painted",
        alt: "Modern painted interpretation of Earl Lovelace.",
        sub: [
          "His life, and his staying in Trinidad",
          "The Dragon Can't Dance",
          "The Wine of Astonishment",
          "Salt",
          "Carnival, the yard and the community",
        ]
      },
      {
        title: "Jamaica Kincaid",
        kind: "writer",
        people: "<i>Annie John</i> &middot; <i>A Small Place</i> &middot; <i>Lucy</i>",
        slug: "caribbean-jamaica-kincaid",
        image: "caribbean-jamaica-kincaid-painted",
        alt: "Modern painted interpretation of Jamaica Kincaid.",
        sub: [
          "Her life, from Antigua to New York",
          "At the Bottom of the River",
          "Annie John",
          "A Small Place",
          "Lucy",
          "Mother, island and anger",
        ]
      },
      {
        title: "Merle Hodge",
        kind: "writer",
        people: "<i>Crick Crack, Monkey</i>",
        slug: "caribbean-merle-hodge",
        image: "caribbean-merle-hodge-painted",
        alt: "Modern painted interpretation of Merle Hodge.",
        sub: [
          "Her life in Trinidad",
          "Crick Crack, Monkey",
          "A child between two kinds of family",
          "Creole and the schoolroom",
        ]
      },
      {
        title: "Caryl Phillips",
        kind: "writer",
        people: "<i>Crossing the River</i> &middot; <i>Cambridge</i>",
        slug: "caribbean-caryl-phillips",
        image: "caribbean-caryl-phillips-painted",
        alt: "Modern painted interpretation of Caryl Phillips.",
        sub: [
          "His life, from St Kitts to England",
          "The Final Passage",
          "Cambridge",
          "Crossing the River",
          "Many voices, many centuries",
        ]
      },
      {
        title: "Grace Nichols",
        kind: "writer",
        people: "<i>i is a long memoried woman</i> &middot; <i>The Fat Black Woman's Poems</i>",
        slug: "caribbean-grace-nichols",
        image: "caribbean-grace-nichols-painted",
        alt: "Modern painted interpretation of Grace Nichols.",
        sub: [
          "Her life, from Guyana to England",
          "i is a long memoried woman",
          "The Fat Black Woman's Poems",
          "Creole and standard English, side by side",
        ]
      },
      {
        title: "Linton Kwesi Johnson",
        kind: "writer",
        people: "<i>Dread Beat an Blood</i> &middot; <i>Inglan Is a Bitch</i>",
        slug: "caribbean-linton-kwesi-johnson",
        image: "caribbean-linton-kwesi-johnson-painted",
        alt: "Modern painted interpretation of Linton Kwesi Johnson.",
        sub: [
          "His life, from Jamaica to Brixton",
          "Dread Beat an Blood",
          "Inglan Is a Bitch",
          "Dub poetry",
          "Poetry written to be heard",
        ]
      },
      {
        title: "Olive Senior",
        kind: "writer",
        people: "<i>Summer Lightning</i> &middot; the poems",
        slug: "caribbean-olive-senior",
        image: "caribbean-olive-senior-painted",
        alt: "Modern painted interpretation of Olive Senior.",
        sub: [
          "Her life, in Jamaica and Canada",
          "Summer Lightning",
          "The poems",
          "Village childhood, and the voices in it",
        ]
      },
    ]
  },
];

const BASE = "/world-literature/";

// Region card aur chapter card, dono ki tasveer isi se banti hai.
function pic(image, alt) {
  if (!image) return null;
  return {
    src: "/assets/world-literature/" + image + ".webp",
    small: "/assets/world-literature/" + image + "-240.webp",
    alt: alt || ""
  };
}

module.exports = regions.map(function (r, i) {
  const prev = regions[i - 1];
  const next = regions[i + 1];
  // Card number har region me 1 se shuru hota hai (owner ka faisla): Russian ka pehla card 1 hai, 79 nahi.
  let counter = 0;
  const chapters = r.chapters.map(function (c) {
    counter += 1;
    // `live` aur `slug` dono article se aate hain (tools/article-live.js): article us pate par
    // na ho par wahi title kisi aur pate par ho, to card us asli pate par jud jata hai.
    const at = resolveChapter("worldLiterature.js", c);
    return Object.assign({}, c, {
      n: counter,
      live: at.live,
      slug: at.slug,
      picture: pic(c.image, c.alt)
    });
  });
  const writers = r.chapters.filter(function (c) { return c.kind === "writer"; }).length;
  const hasWriterPortraits = chapters.some(c => c.kind === "writer" && c.picture);
  // Region page ka pehla line: kitne cards, kitne writer cards, aur ye literature translation me
  // padhi jaati hai ya English me likhi gayi hai. Shared include ise `series.note` ki tarah chhapta hai.
  const note =
    r.chapters.length + " chapters, in order of time. " + writers +
    " of them are writers, with that writer's life and works in one place; the rest are topics " +
    "the whole region shares. " + r.reading + "." +
    (hasWriterPortraits ? " Writer portraits are modern painted interpretations." : "");
  return Object.assign({}, r, {
    number: i + 1,
    href: BASE + r.slug + "/",
    count: r.chapters.length,
    writerCount: writers,
    chapters: chapters,
    liveCount: chapters.filter(function (c) { return c.live; }).length,
    note: note,
    picture: pic(r.image, r.alt),
    prev: prev ? { name: prev.name, href: BASE + prev.slug + "/", number: i } : null,
    next: next ? { name: next.name, href: BASE + next.slug + "/", number: i + 2 } : null
  });
});
