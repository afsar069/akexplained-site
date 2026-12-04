// World Literature series (owner, 2026-12-04). Owner ke apne shabd:
//   "ek alag section banega word literature ka ek pura page jo literary theory ki trah menu me
//    list hoga .. ye ek hub page hoga jisme greek roman african australiaan or jo bhi list m aata
//    hai unke cards honge jab usar unko kholega to unke andar topic milenge hai country ke"
// aur pehle: "world wise bnana hai cards", "pehle article plan kro ... topic plan baad m krenge".
//
// Isliye dhancha bilkul Literary Theory / Cultural Studies / Indian Poetics jaisa hi hai: ek
// registry se hub ke cards, region pages aur sitemap — koi number ya card page par haath se nahi.
// Farq sirf itna: yahan "part" ka matlab ek REGION hai (Greek, Roman, French ...), aur `unit`
// ke zariye shared include _includes/ltx-part.njk "Part" ki jagah "Region" likhta hai.
//
// NET KYA KEHTA HAI (verify, 2026-12-04, official PDF padh kar):
// UGC NET Bureau ka asli English syllabus (code 30) —
// https://ugcnetonline.in/showPdf.php?p1=NTA_All_R_Syllabus/30/English_English.pdf — SIRF das
// unit ke title deta hai, uske neeche ek bhi topic ya writer ka naam nahi. World Literature naam
// ki koi unit nahi hai, aur syllabus me Greek, Roman, Ibsen, Chekhov, African, Australian — kuch
// bhi likha nahi hai. Ulta uska NOTE kehta hai: "These four units will cover all literatures in
// English." Isliye site par kabhi ye NAHI likhna ki world literature NET syllabus me hai.
// Jo SACH hai aur jo site kehti hai: asli NET ke purane paper in writers ke sawal poochhte hain.
// Hamare apne free 2012 ke paper isi repo me hain, aur unme —
//   Jun 2012 Paper III Q8  : "World Literature" ka concept kisse juda hai (key: Goethe aur Herder)
//   Jun 2012 Paper II  Q8  : "Who of the following poets is Australian?" (key: Judith Wright)
//   Jun 2012 Paper III Q28 : Patrick White, David Malouf
//   Jun 2012 Paper III Q29 : Tolstoy ki Anna Karenina ki pehli line
//   Jun 2012 Paper III Q41 : Goethe ka Faust
//   Jun 2012 Paper III Q49 : Dante, Inferno Canto 17
//   Jun 2012 Paper III Q75 : Brecht ka Epic Theatre
//   Dec 2012 Paper III Q7  : Kafka ka The Trial
//   Dec 2012 Paper III Q8  : Homer, Chekhov, Dostoevsky, Balzac ke characters
//   Dec 2012 Paper III Q9  : Rilke
//   Dec 2012 Paper III Q10 : Aristophanes ka The Clouds
//   Dec 2012 Paper III Q11 : Dostoevsky ka Raskolnikov
//   Dec 2012 Paper III Q12 : Borges
//   Dec 2012 Paper III Q21 : Aristotle ki Poetics
// Poora record: docs/world-literature-scope.md
//
// TAGGING (rule 11): `node` = us region ka taxonomy node.
//   African, Australian, Canadian, Caribbean ke node PEHLE SE hain — area
//   `new-literatures-in-english` ke neeche (kyunki ye English me likhi gayi literature hai).
//   Unhe chhua nahi gaya; naya node sirf un das traditions ke liye chahiye jo translation me
//   padhi jaati hain, aur wo `world-literature` area ke neeche aate hain. Owner ki manzoori
//   ke bina koi node nahi banta, aur kisi purane node ko hilaya nahi jata.
//
// ARTICLE: /notes/<slug>/. Article file aa jaate hi card khud link ban jata hai
// (tools/article-live.js) — koi `live: true` haath se nahi likhna.
// PICTURE: assets/world-literature/<naam>.webp (480 x 300, 200 KB se kam) + <naam>-240.webp
// (240 x 150), phir `image` aur `alt`. Tasveer na ho to card number dikhata hai — ye adhoora
// nahi, poora look hai.
//
// Sab kuch owner ka hai: koi bhi region, chapter ya topic ka naam badalna, jodna, hatana ya
// milana unka haq hai (rule 2 — ye plan Claude ne banaya hai, owner ne approve karna hai).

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
        people: "",
        slug: "greek-literature-introduction",
        image: "greek-literature-introduction",
        alt: "Painted interpretation of a reader beside a painted Greek vase.",
        sub: [
          "What Greek literature is, and when it was written",
          "The archaic, classical and Hellenistic periods",
          "How Greek books reached English readers",
          "Why English papers ask about Greek writers"
        ]
      },
      {
        title: "Homer and Greek Epic",
        people: "Homer &middot; <i>The Iliad</i> &middot; <i>The Odyssey</i> &middot; Hesiod",
        slug: "greek-epic-homer-and-hesiod",
        image: "greek-epic-homer-and-hesiod",
        alt: "Painted interpretation of an ancient sailing ship at sunrise.",
        sub: [
          "The Iliad: the anger of Achilles",
          "The Odyssey: the return of Odysseus",
          "The Homeric question",
          "Epic conventions: the invocation, the epithet, the epic simile, in medias res",
          "Hesiod: Theogony and Works and Days"
        ]
      },
      {
        title: "Greek Tragedy",
        people: "Aeschylus &middot; Sophocles &middot; Euripides",
        slug: "greek-tragedy",
        image: "greek-tragedy",
        alt: "Painted interpretation of masked actors on a torchlit Greek stage.",
        sub: [
          "The festival of Dionysus and the shape of the Greek theatre",
          "Aeschylus: the Oresteia and Prometheus Bound",
          "Sophocles: Oedipus Rex, Antigone and Electra",
          "Euripides: Medea, Hippolytus and The Bacchae",
          "The chorus, the messenger and the mask",
          "Hamartia, peripeteia, anagnorisis and catharsis"
        ]
      },
      {
        title: "Greek Comedy",
        people: "Aristophanes &middot; Menander",
        slug: "greek-comedy",
        image: "greek-comedy",
        alt: "Painted interpretation of a comic actor and a laughing audience in a Greek theatre.",
        sub: [
          "Old Comedy and New Comedy",
          "Aristophanes: The Clouds, The Frogs, Lysistrata and The Birds",
          "The parabasis and the comic chorus",
          "Menander and the comedy of manners",
          "What Roman and English comedy took from it"
        ]
      },
      {
        title: "Greek Lyric, History and Philosophy",
        people: "Sappho &middot; Pindar &middot; Herodotus &middot; Thucydides &middot; Plato &middot; Aristotle",
        slug: "greek-lyric-and-prose",
        image: "greek-lyric-and-prose",
        alt: "Painted interpretation of a lyre player beside a group in conversation.",
        sub: [
          "Sappho, Pindar and Anacreon",
          "The ode and the Sapphic stanza",
          "Herodotus, Thucydides and Plutarch",
          "Plato on poetry, Aristotle's Poetics, Longinus on the sublime",
          "Where to read these critics in the Literary Criticism notes"
        ]
      }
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
        people: "",
        slug: "roman-literature-introduction",
        image: "roman-literature-introduction",
        alt: "Painted interpretation of wax tablets and a stylus on the steps of a Roman forum.",
        sub: [
          "Latin literature and its Greek models",
          "The Golden Age and the Silver Age",
          "How Latin books reached English readers",
          "Why English papers ask about Roman writers"
        ]
      },
      {
        title: "Roman Epic and Lyric",
        people: "Virgil &middot; Ovid &middot; Horace &middot; Catullus &middot; Lucretius",
        slug: "roman-epic-and-lyric",
        image: "roman-epic-and-lyric",
        alt: "Painted interpretation of a lyre and a laurel on a ship at sunset.",
        sub: [
          "Virgil: the Aeneid, the Eclogues and the Georgics",
          "Ovid: Metamorphoses, Amores and Ars Amatoria",
          "Horace: the Odes, the Epistles and the Ars Poetica",
          "Catullus and the Latin love lyric",
          "Lucretius: De Rerum Natura",
          "The pastoral, the epic simile and the Horatian ode in English"
        ]
      },
      {
        title: "Roman Drama",
        people: "Plautus &middot; Terence &middot; Seneca",
        slug: "roman-drama",
        image: "roman-drama",
        alt: "Painted interpretation of a Roman comic actor in front of an audience.",
        sub: [
          "Plautus and Terence: Roman comedy from Greek plots",
          "The five-act structure",
          "Seneca: Phaedra, Medea and Thyestes",
          "Senecan tragedy and the English revenge play",
          "Closet drama"
        ]
      },
      {
        title: "Roman Satire and Prose",
        people: "Juvenal &middot; Martial &middot; Petronius &middot; Apuleius &middot; Cicero &middot; Quintilian",
        slug: "roman-satire-and-prose",
        image: "roman-satire-and-prose",
        alt: "Painted interpretation of a Roman speaker holding a scroll in a market.",
        sub: [
          "Horatian and Juvenalian satire",
          "Juvenal, Persius and Martial",
          "Petronius: the Satyricon; Apuleius: The Golden Ass",
          "Cicero and Quintilian on rhetoric",
          "Tacitus, Livy and Suetonius",
          "What Dryden, Pope and Swift took from Roman satire"
        ]
      }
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
        people: "",
        slug: "french-literature-introduction",
        image: "french-literature-introduction",
        alt: "Painted interpretation of books and a quill beside a rainy window.",
        sub: [
          "French literature and English literature, side by side",
          "The periods, from the medieval to the modern",
          "Translation, and what English writers took from French",
          "Why English papers ask about French writers"
        ]
      },
      {
        title: "Medieval and Renaissance France",
        people: "<i>The Song of Roland</i> &middot; Chretien de Troyes &middot; Francois Villon &middot; Rabelais &middot; Montaigne",
        slug: "french-medieval-and-renaissance",
        image: "french-medieval-and-renaissance",
        alt: "Painted interpretation of a storyteller reading from a manuscript at a French court.",
        sub: [
          "The Song of Roland and the chanson de geste",
          "Chretien de Troyes and the Arthurian romance",
          "The Roman de la Rose and the dream allegory",
          "Francois Villon and the ballade",
          "Rabelais: Gargantua and Pantagruel",
          "Montaigne and the birth of the essay",
          "Ronsard, Du Bellay and the Pleiade"
        ]
      },
      {
        title: "French Classical Drama",
        people: "Pierre Corneille &middot; Jean Racine &middot; Moliere",
        slug: "french-classical-drama",
        image: "french-classical-drama",
        alt: "Painted interpretation of actors in seventeenth-century dress on a French stage.",
        sub: [
          "The three unities and the French neoclassical rules",
          "Corneille: Le Cid",
          "Racine: Phedre, Andromaque and Berenice",
          "Moliere: Tartuffe, The Misanthrope and The Would-be Gentleman",
          "The comedy of manners and the English Restoration stage"
        ]
      },
      {
        title: "The Enlightenment and the Realist Novel",
        people: "Voltaire &middot; Rousseau &middot; Stendhal &middot; Balzac &middot; Flaubert &middot; Zola &middot; Victor Hugo",
        slug: "french-enlightenment-and-realism",
        image: "french-enlightenment-and-realism",
        alt: "Painted interpretation of people discussing a book in a French salon.",
        sub: [
          "Voltaire: Candide; Diderot and the Encyclopedie",
          "Rousseau: the Confessions and The Social Contract",
          "Stendhal: The Red and the Black",
          "Balzac and La Comedie Humaine",
          "Flaubert: Madame Bovary",
          "Zola, naturalism and Germinal",
          "Victor Hugo and Guy de Maupassant"
        ]
      },
      {
        title: "Symbolism, Modernism and Existentialism",
        people: "Baudelaire &middot; Rimbaud &middot; Mallarme &middot; Proust &middot; Camus &middot; Sartre",
        slug: "french-symbolism-and-modern",
        image: "french-symbolism-and-modern",
        alt: "Painted interpretation of a writer at a Paris café with faces forming in the smoke.",
        sub: [
          "Baudelaire: Les Fleurs du Mal",
          "Verlaine, Rimbaud and Mallarme; Symbolism and the English poets",
          "Proust: In Search of Lost Time",
          "Gide, Malraux and the modern French novel",
          "Camus: The Outsider and The Myth of Sisyphus",
          "Sartre, Simone de Beauvoir and existentialism",
          "Ionesco, Genet and the Theatre of the Absurd"
        ]
      }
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
        people: "",
        slug: "russian-literature-introduction",
        image: "russian-literature-introduction",
        alt: "Painted interpretation of a notebook on the bank of a broad Russian river.",
        sub: [
          "Russian literature and its English readers",
          "The nineteenth century: the golden age of the Russian novel",
          "Translation, and the Russian book in England",
          "Why English papers ask about Russian writers"
        ]
      },
      {
        title: "Pushkin, Lermontov and Gogol",
        people: "Alexander Pushkin &middot; Mikhail Lermontov &middot; Nikolai Gogol",
        slug: "russian-pushkin-and-gogol",
        image: "russian-pushkin-and-gogol",
        alt: "Painted interpretation of a horse-drawn carriage at a snowy Russian post station.",
        sub: [
          "Pushkin: Eugene Onegin and The Bronze Horseman",
          "The Onegin stanza and the novel in verse",
          "Lermontov: A Hero of Our Time",
          "Gogol: Dead Souls, The Overcoat and The Government Inspector",
          "The superfluous man"
        ]
      },
      {
        title: "The Great Russian Novel",
        people: "Ivan Turgenev &middot; Fyodor Dostoevsky &middot; Leo Tolstoy",
        slug: "russian-great-novel",
        image: "russian-great-novel",
        alt: "Painted interpretation of a family at supper in a Russian country house.",
        sub: [
          "Turgenev: Fathers and Sons; nihilism",
          "Dostoevsky: Crime and Punishment and The Brothers Karamazov",
          "Notes from Underground and the underground man",
          "Tolstoy: War and Peace and Anna Karenina",
          "Tolstoy's What Is Art?",
          "Polyphony, and the Russian novel in criticism"
        ]
      },
      {
        title: "Chekhov and the Russian Stage",
        people: "Anton Chekhov &middot; Maxim Gorky &middot; Konstantin Stanislavski",
        slug: "russian-chekhov-and-drama",
        image: "russian-chekhov-and-drama",
        alt: "Painted interpretation of a samovar on a veranda set for a play.",
        sub: [
          "Chekhov: The Seagull, Uncle Vanya, Three Sisters and The Cherry Orchard",
          "The Chekhovian short story",
          "Indirect action, subtext and the pause",
          "Gorky: The Lower Depths",
          "Stanislavski and the Moscow Art Theatre"
        ]
      },
      {
        title: "The Soviet Century",
        people: "Anna Akhmatova &middot; Boris Pasternak &middot; Mikhail Bulgakov &middot; Aleksandr Solzhenitsyn",
        slug: "russian-soviet-century",
        image: "russian-soviet-century",
        alt: "Painted interpretation of a typewriter in front of a Soviet-era industrial window.",
        sub: [
          "Mayakovsky, Blok and the poets of the revolution",
          "Anna Akhmatova and Marina Tsvetaeva",
          "Pasternak: Doctor Zhivago",
          "Bulgakov: The Master and Margarita",
          "Solzhenitsyn: One Day in the Life of Ivan Denisovich",
          "Socialist realism",
          "Russian Formalism and Bakhtin: where to read them"
        ]
      }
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
        people: "",
        slug: "german-literature-introduction",
        image: "german-literature-introduction",
        alt: "Painted interpretation of a reader under a tree in a German town.",
        sub: [
          "German literature and the idea of world literature",
          "Sturm und Drang, Weimar classicism, Romanticism, modernism",
          "Translation, and the German book in England",
          "Why English papers ask about German writers"
        ]
      },
      {
        title: "Goethe, Schiller and Weimar",
        people: "J. W. von Goethe &middot; Friedrich Schiller &middot; G. E. Lessing &middot; J. G. Herder",
        slug: "german-goethe-and-schiller",
        image: "german-goethe-and-schiller",
        alt: "Painted interpretation of two writers reading a manuscript in a Weimar study.",
        sub: [
          "Goethe: Faust, Parts One and Two",
          "The Sorrows of Young Werther, and the Bildungsroman",
          "Weltliteratur: Goethe's idea of world literature",
          "Schiller: The Robbers and On the Aesthetic Education of Man",
          "Lessing's Laocoon; Herder on nations and poetry",
          "Sturm und Drang"
        ]
      },
      {
        title: "German Romanticism and the Nineteenth Century",
        people: "Novalis &middot; Friedrich Holderlin &middot; Heinrich Heine &middot; the Schlegel brothers",
        slug: "german-romanticism",
        image: "german-romanticism",
        alt: "Painted interpretation of a lone walker beneath a moonlit forest arch.",
        sub: [
          "The Jena circle: Friedrich and A. W. Schlegel",
          "Novalis and the blue flower",
          "Holderlin and the German ode",
          "Heine's Book of Songs",
          "Kleist, and Buchner's Woyzeck",
          "Romantic irony and the fragment"
        ]
      },
      {
        title: "Twentieth-century German Literature",
        people: "Rainer Maria Rilke &middot; Franz Kafka &middot; Thomas Mann &middot; Bertolt Brecht",
        slug: "german-twentieth-century",
        image: "german-twentieth-century",
        alt: "Painted interpretation of a book beside a tram stop in Berlin.",
        sub: [
          "Rilke: the Duino Elegies and the Sonnets to Orpheus",
          "Kafka: The Trial, The Castle and The Metamorphosis",
          "What the word Kafkaesque means",
          "Thomas Mann: Death in Venice and The Magic Mountain",
          "Hermann Hesse: Siddhartha and Steppenwolf",
          "Brecht: epic theatre and the alienation effect",
          "Mother Courage and The Caucasian Chalk Circle",
          "Gunter Grass: The Tin Drum"
        ]
      }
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
        people: "",
        slug: "italian-literature-introduction",
        image: "italian-literature-introduction",
        alt: "Painted interpretation of a bookbinder working in an Italian arcade.",
        sub: [
          "Italian literature and English literature",
          "The three crowns of Florence",
          "What Chaucer and the Elizabethans took from Italy",
          "Why English papers ask about Italian writers"
        ]
      },
      {
        title: "Dante, Petrarch and Boccaccio",
        people: "Dante Alighieri &middot; Francesco Petrarch &middot; Giovanni Boccaccio",
        slug: "italian-three-crowns",
        image: "italian-three-crowns",
        alt: "Painted interpretation of illuminated manuscripts and a laurel wreath overlooking Florence.",
        sub: [
          "Dante: the Divine Comedy, from Inferno to Paradiso",
          "Terza rima, and the allegory of the journey",
          "La Vita Nuova and Beatrice",
          "Petrarch: the Canzoniere and Laura",
          "The Petrarchan sonnet and the English sonneteers",
          "Boccaccio: The Decameron and the frame story"
        ]
      },
      {
        title: "The Italian Renaissance",
        people: "Niccolo Machiavelli &middot; Baldassare Castiglione &middot; Ludovico Ariosto &middot; Torquato Tasso",
        slug: "italian-renaissance",
        image: "italian-renaissance",
        alt: "Painted interpretation of a Renaissance artist studying a geometric drawing.",
        sub: [
          "Machiavelli: The Prince; the Machiavel on the English stage",
          "Castiglione: The Book of the Courtier",
          "Ariosto: Orlando Furioso",
          "Tasso: Jerusalem Delivered",
          "Pico della Mirandola: Oration on the Dignity of Man",
          "Humanism, and the Italian novella"
        ]
      },
      {
        title: "Modern Italian Literature",
        people: "Luigi Pirandello &middot; Italo Calvino &middot; Primo Levi &middot; Umberto Eco",
        slug: "italian-modern",
        image: "italian-modern",
        alt: "Painted interpretation of a notebook and coffee pot at an Italian railway café.",
        sub: [
          "Leopardi, and Manzoni's The Betrothed",
          "Pirandello: Six Characters in Search of an Author",
          "Futurism and Marinetti",
          "Calvino: Invisible Cities and If on a Winter's Night a Traveller",
          "Primo Levi: If This Is a Man",
          "Umberto Eco: The Name of the Rose"
        ]
      }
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
        people: "",
        slug: "spanish-literature-introduction",
        image: "spanish-literature-introduction",
        alt: "Painted interpretation of a bookseller under a stone arch in a Spanish square.",
        sub: [
          "One language, two histories",
          "The Golden Age, the Generation of 1898, and the Boom",
          "Translation, and the Spanish book in English",
          "Why English papers ask about these writers"
        ]
      },
      {
        title: "The Spanish Golden Age",
        people: "Miguel de Cervantes &middot; Lope de Vega &middot; Pedro Calderon de la Barca",
        slug: "spanish-golden-age",
        image: "spanish-golden-age",
        alt: "Painted interpretation of an open folio and a windmill at the end of a dusty road.",
        sub: [
          "Cervantes: Don Quixote",
          "The picaresque, and Lazarillo de Tormes",
          "Lope de Vega and the comedia",
          "Calderon: Life Is a Dream",
          "Tirso de Molina and the Don Juan story",
          "Gongora, Quevedo and the baroque"
        ]
      },
      {
        title: "Modern Spanish Literature",
        people: "Miguel de Unamuno &middot; Federico Garcia Lorca &middot; Antonio Machado",
        slug: "spanish-modern",
        image: "spanish-modern",
        alt: "Painted interpretation of a notebook under an orange tree in a Spanish square.",
        sub: [
          "The Generation of 1898, and Unamuno",
          "Machado and Juan Ramon Jimenez",
          "Lorca: Blood Wedding, Yerma and The House of Bernarda Alba",
          "Duende, and the Spanish ballad",
          "The Civil War and its writers"
        ]
      },
      {
        title: "Latin America and Magic Realism",
        people: "Jorge Luis Borges &middot; Gabriel Garcia Marquez &middot; Pablo Neruda &middot; Octavio Paz",
        slug: "latin-american-boom",
        image: "latin-american-boom",
        alt: "Painted interpretation of golden butterflies rising above a town square at dusk.",
        sub: [
          "Borges: Ficciones and Labyrinths",
          "Magic realism, and lo real maravilloso",
          "Garcia Marquez: One Hundred Years of Solitude",
          "Neruda: Twenty Love Poems and a Song of Despair",
          "Octavio Paz: The Labyrinth of Solitude",
          "Cortazar, Fuentes and Vargas Llosa: the Boom",
          "Isabel Allende: The House of the Spirits"
        ]
      }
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
        people: "",
        slug: "scandinavian-literature-introduction",
        image: "scandinavian-literature-introduction",
        alt: "Painted interpretation of a reader on the shore opposite a Scandinavian town.",
        sub: [
          "The Nordic languages and their literatures",
          "Old Norse beside Old English",
          "The modern breakthrough in Nordic writing",
          "Why English papers ask about Nordic writers"
        ]
      },
      {
        title: "Old Norse Literature",
        people: "Snorri Sturluson &middot; <i>The Poetic Edda</i> &middot; <i>Njal's Saga</i>",
        slug: "old-norse-literature",
        image: "old-norse-literature",
        alt: "Painted interpretation of an Old Norse storyteller in a firelit hall.",
        sub: [
          "The Poetic Edda and the Prose Edda",
          "Snorri Sturluson",
          "The Icelandic family sagas: Njal's Saga and Egil's Saga",
          "Skaldic poetry and the kenning",
          "Norse myth in English poetry"
        ]
      },
      {
        title: "Ibsen and Modern Drama",
        people: "Henrik Ibsen &middot; Bjornstjerne Bjornson",
        slug: "ibsen-and-modern-drama",
        image: "ibsen-and-modern-drama",
        alt: "Painted interpretation of a woman standing at an open door in a Norwegian parlour.",
        sub: [
          "Ibsen: A Doll's House",
          "Ghosts, Hedda Gabler and The Wild Duck",
          "Peer Gynt and Brand",
          "The problem play and the well-made play",
          "Ibsen, Shaw and the English stage",
          "Ibsen in Indian theatre"
        ]
      },
      {
        title: "Strindberg and the Nordic Novel",
        people: "August Strindberg &middot; Knut Hamsun &middot; Soren Kierkegaard &middot; Hans Christian Andersen",
        slug: "strindberg-and-nordic-prose",
        image: "strindberg-and-nordic-prose",
        alt: "Painted interpretation of a writer at a desk overlooking a pine-lined Nordic lake.",
        sub: [
          "Strindberg: Miss Julie and The Father",
          "Naturalism and expressionism on the Nordic stage",
          "Hamsun: Hunger and Growth of the Soil",
          "Selma Lagerlof and Sigrid Undset",
          "Hans Christian Andersen and the literary fairy tale",
          "Kierkegaard: Either/Or and Fear and Trembling"
        ]
      }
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
        people: "",
        slug: "east-asian-literature-introduction",
        image: "east-asian-literature-introduction",
        alt: "Painted interpretation of three books bound with different papers and cloth.",
        sub: [
          "China, Japan and Korea: three traditions",
          "The classical and the modern",
          "Translation, Imagism and the English poets",
          "Why English papers ask about East Asian writers"
        ]
      },
      {
        title: "Chinese Literature",
        people: "Li Bai &middot; Du Fu &middot; <i>Journey to the West</i> &middot; <i>Dream of the Red Chamber</i>",
        slug: "chinese-literature",
        image: "chinese-literature",
        alt: "Painted interpretation of a Chinese scholar painting a landscape in ink.",
        sub: [
          "The Book of Songs (Shijing)",
          "Confucius: the Analects; Laozi: the Tao Te Ching",
          "Tang poetry: Li Bai, Du Fu and Wang Wei",
          "The four great classical novels",
          "Journey to the West, and Dream of the Red Chamber",
          "Lu Xun and modern Chinese fiction"
        ]
      },
      {
        title: "Japanese Literature",
        people: "Murasaki Shikibu &middot; Matsuo Basho &middot; Yasunari Kawabata &middot; Haruki Murakami",
        slug: "japanese-literature",
        image: "japanese-literature",
        alt: "Painted interpretation of a printmaker working on a Japanese woodblock print.",
        sub: [
          "The Man'yoshu; tanka and renga",
          "Murasaki Shikibu: The Tale of Genji",
          "Sei Shonagon: The Pillow Book",
          "Haiku, and Matsuo Basho",
          "Noh and Zeami; Bunraku and Chikamatsu; Kabuki",
          "Haiku, Imagism and the English poets",
          "Soseki, Kawabata, Mishima, Oe and Murakami"
        ]
      },
      {
        title: "Korean Literature",
        people: "Hwang Chini &middot; Kim Sowol &middot; <i>The Song of Chunhyang</i>",
        slug: "korean-literature",
        image: "korean-literature",
        alt: "Painted interpretation of a scholar writing in a Korean study during snowfall.",
        sub: [
          "Sijo: the classical Korean lyric",
          "Jeong Cheol, Yi Hwang and Hwang Chini",
          "Pansori, and The Song of Chunhyang",
          "Kim Sowol and Han Yong-un: modern Korean verse",
          "Korean fiction in English translation"
        ]
      }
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
        people: "",
        slug: "west-asian-literature-introduction",
        image: "west-asian-literature-introduction",
        alt: "Painted interpretation of decorated books on a travelling reader’s table.",
        sub: [
          "Arabic, Persian, Hebrew and Turkish: four traditions",
          "The classical and the modern",
          "Translation, FitzGerald and the English readers of the East",
          "Why English papers ask about these writers"
        ]
      },
      {
        title: "Arabic Literature",
        people: "<i>One Thousand and One Nights</i> &middot; Ibn Khaldun &middot; Naguib Mahfouz &middot; Mahmoud Darwish",
        slug: "arabic-literature",
        image: "arabic-literature",
        alt: "Painted interpretation of a storyteller reading in a lamplit Arabic bookshop.",
        sub: [
          "The pre-Islamic ode: the qasida and the Mu'allaqat",
          "One Thousand and One Nights, and the frame story",
          "Al-Mutanabbi and classical Arabic verse",
          "Ibn Khaldun: the Muqaddimah",
          "Naguib Mahfouz: the Cairo Trilogy",
          "Mahmoud Darwish and Adonis"
        ]
      },
      {
        title: "Persian Literature",
        people: "Firdausi &middot; Rumi &middot; Hafiz &middot; Saadi &middot; Omar Khayyam",
        slug: "persian-literature",
        image: "persian-literature",
        alt: "Painted interpretation of a poet beside a tiled pool in a Persian garden.",
        sub: [
          "Firdausi: the Shahnameh",
          "Rumi: the Masnavi, and the ghazal",
          "Hafiz and Saadi: the Divan and the Gulistan",
          "Nizami, and Attar's The Conference of the Birds",
          "Omar Khayyam, and Edward FitzGerald's Rubaiyat",
          "Amir Khusrau, and Persian in India",
          "The ghazal in English and in Indian poetry"
        ]
      },
      {
        title: "Hebrew and Turkish Literature",
        people: "Yehuda Amichai &middot; Amos Oz &middot; Nazim Hikmet &middot; Orhan Pamuk",
        slug: "hebrew-and-turkish-literature",
        image: "hebrew-and-turkish-literature",
        alt: "Painted interpretation of two books and a reed pen overlooking the Bosphorus.",
        sub: [
          "The Hebrew Bible as literature in English",
          "S. Y. Agnon and modern Hebrew fiction",
          "Yehuda Amichai and Amos Oz",
          "Yunus Emre and the Turkish lyric",
          "Nazim Hikmet",
          "Orhan Pamuk: My Name Is Red"
        ]
      }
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
        people: "",
        slug: "african-literature-introduction",
        image: "african-literature-introduction",
        alt: "Painted interpretation of two readers in conversation in an African library.",
        sub: [
          "Africa's many literatures: oral, colonial and modern",
          "Writing in English, in French and in African languages",
          "The language question",
          "Where African literature sits in the English syllabus"
        ]
      },
      {
        title: "Negritude and Francophone Africa",
        people: "Leopold Sedar Senghor &middot; Aime Cesaire &middot; Frantz Fanon",
        slug: "african-negritude",
        image: "african-negritude",
        alt: "Painted interpretation of a poet reading aloud beside a microphone and a red curtain.",
        sub: [
          "Negritude: the idea, and the quarrel about it",
          "Senghor and Leon Damas",
          "Cesaire: Notebook of a Return to the Native Land; Discourse on Colonialism",
          "Fanon: Black Skin, White Masks and The Wretched of the Earth",
          "Negritude, the Harlem Renaissance and Indian writing"
        ]
      },
      {
        title: "The West African Novel",
        people: "Chinua Achebe &middot; Amos Tutuola &middot; Buchi Emecheta &middot; Ben Okri &middot; Chimamanda Ngozi Adichie",
        slug: "african-west-african-novel",
        image: "african-west-african-novel",
        alt: "Painted interpretation of a bookseller wrapping a novel at a West African market.",
        sub: [
          "Achebe: Things Fall Apart",
          "Arrow of God and No Longer at Ease",
          "Achebe on Conrad: An Image of Africa",
          "Tutuola: The Palm-Wine Drinkard",
          "Emecheta: The Joys of Motherhood",
          "Okri: The Famished Road; Adichie: Half of a Yellow Sun"
        ]
      },
      {
        title: "African Drama and Poetry",
        people: "Wole Soyinka &middot; Christopher Okigbo &middot; Athol Fugard",
        slug: "african-drama-and-poetry",
        image: "african-drama-and-poetry",
        alt: "Painted interpretation of actors rehearsing with a drummer in a small theatre.",
        sub: [
          "Soyinka: Death and the King's Horseman",
          "A Dance of the Forests, and The Lion and the Jewel",
          "Yoruba ritual and the African stage",
          "Okigbo, Kofi Awoonor and Gabriel Okara",
          "Fugard: Sizwe Banzi Is Dead"
        ]
      },
      {
        title: "East and Southern African Literature",
        people: "Ngugi wa Thiong'o &middot; J. M. Coetzee &middot; Nadine Gordimer &middot; Bessie Head &middot; Tsitsi Dangarembga",
        slug: "african-east-and-south",
        image: "african-east-and-south",
        alt: "Painted interpretation of a reader and a bookseller comparing covers by an East African waterfront.",
        sub: [
          "Ngugi: Weep Not, Child and A Grain of Wheat",
          "Petals of Blood, and Decolonising the Mind",
          "Apartheid and the South African novel",
          "Gordimer: July's People",
          "Coetzee: Waiting for the Barbarians, Foe and Disgrace",
          "Bessie Head; Dangarembga: Nervous Conditions"
        ]
      }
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
        people: "",
        slug: "australian-literature-introduction",
        image: "australian-literature-introduction",
        alt: "Painted interpretation of a traveller unwrapping a book beside a ship’s window.",
        sub: [
          "Two settler literatures written in English",
          "The bush, the city and the land",
          "Aboriginal and Maori voices",
          "Where they sit in the English syllabus"
        ]
      },
      {
        title: "Australian Poetry",
        people: "Henry Lawson &middot; Judith Wright &middot; A. D. Hope &middot; Les Murray &middot; Oodgeroo Noonuccal",
        slug: "australian-poetry",
        image: "australian-poetry",
        alt: "Painted interpretation of a poet writing near Australian grasslands at sunset.",
        sub: [
          "The bush ballad: Henry Lawson and Banjo Paterson",
          "Kenneth Slessor and the modern Australian lyric",
          "Judith Wright and the land",
          "A. D. Hope and Les Murray",
          "Oodgeroo Noonuccal: We Are Going",
          "The Jindyworobak movement"
        ]
      },
      {
        title: "The Australian Novel",
        people: "Patrick White &middot; David Malouf &middot; Peter Carey &middot; Thomas Keneally",
        slug: "australian-novel",
        image: "australian-novel",
        alt: "Painted interpretation of a writer on a veranda with gum trees outside.",
        sub: [
          "Miles Franklin: My Brilliant Career",
          "Henry Handel Richardson and Christina Stead",
          "Patrick White: Voss, The Tree of Man and The Solid Mandala",
          "David Malouf and Tim Winton",
          "Peter Carey: Oscar and Lucinda",
          "Thomas Keneally: Schindler's Ark"
        ]
      },
      {
        title: "New Zealand Literature",
        people: "Katherine Mansfield &middot; Janet Frame &middot; Keri Hulme &middot; Witi Ihimaera",
        slug: "new-zealand-literature",
        image: "new-zealand-literature",
        alt: "Painted interpretation of a writer looking out over green New Zealand hills.",
        sub: [
          "Katherine Mansfield: The Garden Party and Bliss",
          "Allen Curnow and the New Zealand poem",
          "Janet Frame",
          "Keri Hulme: The Bone People",
          "Witi Ihimaera, and Maori writing in English"
        ]
      }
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
        people: "",
        slug: "canadian-literature-introduction",
        image: "canadian-literature-introduction",
        alt: "Painted interpretation of books on a desk looking out at a Canadian city.",
        sub: [
          "Canadian literature in English and in French",
          "Survival, the garrison and the wilderness",
          "Immigrant and First Nations writing",
          "Where it sits in the English syllabus"
        ]
      },
      {
        title: "Canadian Poetry and Criticism",
        people: "Northrop Frye &middot; E. J. Pratt &middot; Al Purdy",
        slug: "canadian-poetry-and-criticism",
        image: "canadian-poetry-and-criticism",
        alt: "Painted interpretation of an annotated poem beside a radio microphone.",
        sub: [
          "Frye: The Bush Garden, and the garrison mentality",
          "Atwood: Survival",
          "E. J. Pratt, Al Purdy and Earle Birney",
          "The Confederation poets"
        ]
      },
      {
        title: "The Canadian Novel and Short Story",
        people: "Margaret Atwood &middot; Alice Munro &middot; Michael Ondaatje &middot; Margaret Laurence",
        slug: "canadian-novel",
        image: "canadian-novel",
        alt: "Painted interpretation of a writer with a notebook at a Canadian ferry landing.",
        sub: [
          "Atwood: Surfacing, The Handmaid's Tale and The Blind Assassin",
          "Munro and the Canadian short story",
          "Ondaatje: The English Patient",
          "Laurence: The Stone Angel",
          "Robertson Davies, Mordecai Richler and Carol Shields",
          "Rohinton Mistry and the South Asian Canadian novel"
        ]
      }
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
        people: "",
        slug: "caribbean-literature-introduction",
        image: "caribbean-literature-introduction",
        alt: "Painted interpretation of a librarian carrying books on a Caribbean veranda.",
        sub: [
          "The Caribbean: many islands, many languages",
          "Slavery, indenture and the plantation past",
          "Creole, patois and nation language",
          "Where it sits in the English syllabus"
        ]
      },
      {
        title: "Caribbean Poetry",
        people: "Derek Walcott &middot; Kamau Brathwaite &middot; Louise Bennett &middot; Grace Nichols",
        slug: "caribbean-poetry",
        image: "caribbean-poetry",
        alt: "Painted interpretation of a poet reading aloud in a Caribbean courtyard.",
        sub: [
          "Walcott: A Far Cry from Africa, and Omeros",
          "Dream on Monkey Mountain",
          "Brathwaite: The Arrivants, and nation language",
          "Louise Bennett, and poetry in Jamaican Creole",
          "Grace Nichols and Linton Kwesi Johnson"
        ]
      },
      {
        title: "The Caribbean Novel",
        people: "V. S. Naipaul &middot; George Lamming &middot; Jean Rhys &middot; Jamaica Kincaid",
        slug: "caribbean-novel",
        image: "caribbean-novel",
        alt: "Painted interpretation of a writer looking out at a rain-washed Caribbean street.",
        sub: [
          "Naipaul: A House for Mr Biswas and A Bend in the River",
          "Lamming: In the Castle of My Skin",
          "Jean Rhys: Wide Sargasso Sea, and Jane Eyre",
          "Sam Selvon: The Lonely Londoners, and the Windrush novel",
          "Earl Lovelace, Wilson Harris and Caryl Phillips",
          "Jamaica Kincaid"
        ]
      }
    ]
  }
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

let counter = 0;

module.exports = regions.map(function (r, i) {
  const prev = regions[i - 1];
  const next = regions[i + 1];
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
  // Region page ka pehla line: kitne chapter, aur ye literature translation me padhi jaati hai
  // ya English me likhi gayi hai. Shared include ise `series.note` ki tarah chhapta hai.
  const note =
    (r.chapters.length === 1 ? "One chapter" : r.chapters.length + " chapters") +
    ", in order. Each one is a separate article, and the topics under it are what that article " +
    "covers. " + r.reading + ".";
  return Object.assign({}, r, {
    number: i + 1,
    href: BASE + r.slug + "/",
    count: r.chapters.length,
    chapters: chapters,
    liveCount: chapters.filter(function (c) { return c.live; }).length,
    note: note,
    picture: pic(r.image, r.alt),
    prev: prev ? { name: prev.name, href: BASE + prev.slug + "/", number: i } : null,
    next: next ? { name: next.name, href: BASE + next.slug + "/", number: i + 2 } : null
  });
});
