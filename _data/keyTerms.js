// Key Terms & Concepts series (owner, 2026-11-25: "Key Terms & Concepts wala section bhi isi format me
// banao"). Literary Theory / Cultural Studies / Indian Poetics jaisa hi dhancha: parts, har part ke
// chapters, har chapter ke subchapters (`sub`), aur ek hi registry se hub ke cards, part pages aur sitemap.
//
// NET KYA KEHTA HAI (verify, 2026-11-25): UGC NET Bureau ka asli English syllabus (code 30) sirf unit ke
// title deta hai; usme koi "key terms" ki list nahi hai. Isliye is series ka official NET breakdown
// nahi hai (docs/key-terms-scope.md).
//
// ASLI AADHAR: har subchapter ek term hai, aur har term ka naam owner ke approved master taxonomy se
// hai (supabase/data/taxonomy-master-reference.csv): "Literary Terms and Devices" ke 198 terms aur
// "Literary Criticism and Theory" ke 76 concept nodes, kul 271 (ek "Archetype" dono jagah hai, ek hi
// baar rakha). Koi term bahar se nahi joda gaya, aur taxonomy ka koi term chhoota nahi (script se
// match kiya gaya). Rule 11: "Invent no topics - the owner supplies them."
//
// EDITORIAL HISSA (owner badal sakta hai): parts aur chapters ke naam aur terms ka kaun sa
// chapter me jana, ye grouping hamari hai (taxonomy ke 8 groups aur 76 criticism concepts ko padhne
// me asaan clusters me bandha). Taxonomy ka ek hi "Decorum", "The Sublime" aur "Archetype" criticism
// wale chapters me hai, figures wale me nahi doharaya.
//
// `people` me sirf wahi naam hain jo inhi terms ke taxonomy ke parent-group ya hamare doosre series
// (Literary Theory, Indian Poetics) me pehle se likhe hain; baaki khali (rule 2).
// `sub` = chapter ke andar ke terms; card par chhoti list ban kar dikhte hain. Simple English.
// `n` yahan typed nahi hota: upar se neeche 1, 2, 3 ... khud banta hai.
// `slug` = article ka pata /notes/<slug>/. Abhi koi article nahi, isliye sab `live: false`
// (Coming soon). Article aane par us chapter ko `live: true` karo.
// PICTURE: `assets/key-terms/<naam>.webp` (480 x 300, 200 KB se kam) + `<naam>-240.webp`
// (240 x 150), phir `image` aur `alt`.

const parts = [
  {
    slug: "figures-of-speech",
    name: "Figures of speech",
    summary:
      "Ways of using words beyond their plain meaning: comparison, substitution, exaggeration, contrast, symbol and irony.",
    image: "figures-of-speech",
    alt: "Painted interpretation of a golden lion taking shape from ink above an open page.",
    chapters: [
      {
        title: "Comparing One Thing to Another",
        people: "",
        slug: "key-terms-comparison",
        image: "key-terms-comparison",
        alt: "Painted interpretation of a sunflower and the sun echoing one another over an open folio.",
        sub: [
          "Simile",
          "Metaphor",
          "Extended Metaphor",
          "Vehicle and Tenor",
          "Conceit",
          "Personification",
          "Pathetic Fallacy",
          "Transferred Epithet"
        ]
      },
      {
        title: "Substitution and Address",
        people: "",
        slug: "key-terms-substitution",
        image: "key-terms-substitution",
        alt: "Painted interpretation of a seal and rolled message beside the outline of a face.",
        sub: [
          "Metonymy",
          "Synecdoche",
          "Apostrophe",
          "Periphrasis",
          "Euphemism"
        ]
      },
      {
        title: "Exaggeration, Understatement and Contrast",
        people: "",
        slug: "key-terms-exaggeration-contrast",
        image: "key-terms-exaggeration-contrast",
        alt: "Painted interpretation of a large apple and a tiny apple on a balance scale.",
        sub: [
          "Hyperbole",
          "Litotes",
          "Meiosis",
          "Oxymoron",
          "Paradox",
          "Antithesis",
          "Zeugma",
          "Hyperbaton"
        ]
      },
      {
        title: "Symbol, Allegory and Hidden Meaning",
        people: "",
        slug: "key-terms-symbol-allegory",
        image: "key-terms-symbol-allegory",
        alt: "Painted interpretation of a keyhole-shaped lantern casting the image of a path.",
        sub: [
          "Symbol",
          "Allegory",
          "Allusion",
          "Ambiguity",
          "Synaesthesia"
        ]
      },
      {
        title: "Irony and Wit",
        people: "",
        slug: "key-terms-irony-wit",
        image: "key-terms-irony-wit",
        alt: "Painted interpretation of a jester holding a smiling mask up to a frowning face.",
        sub: [
          "Irony",
          "Verbal Irony",
          "Situational Irony",
          "Dramatic Irony",
          "Sarcasm",
          "Innuendo",
          "Pun"
        ]
      }
    ]
  },
  {
    slug: "sound-metre-and-rhyme",
    name: "Sound, metre and rhyme",
    summary:
      "How a poem sounds and moves: sound devices, repetition, metre and feet, lines, rhyme and stanzas.",
    image: "sound-metre-and-rhyme",
    alt: "Painted interpretation of sound ripples crossing a pattern of verse lines beside a metronome.",
    chapters: [
      {
        title: "Sound Devices",
        people: "",
        slug: "key-terms-sound-devices",
        image: "key-terms-sound-devices",
        alt: "Painted interpretation of a quill making ripples in dark ink.",
        sub: [
          "Alliteration",
          "Assonance",
          "Consonance",
          "Sibilance",
          "Onomatopoeia",
          "Cacophony",
          "Euphony"
        ]
      },
      {
        title: "Repetition and Balance",
        people: "",
        slug: "key-terms-repetition",
        image: "key-terms-repetition",
        alt: "Painted interpretation of two rows of bells repeating across the pages of a book.",
        sub: [
          "Anaphora",
          "Epistrophe",
          "Chiasmus",
          "Refrain"
        ]
      },
      {
        title: "Metre and the Foot",
        people: "",
        slug: "key-terms-metre-and-feet",
        image: "key-terms-metre-and-feet",
        alt: "Painted interpretation of footprints beside a brass metronome.",
        sub: [
          "Metre",
          "Foot",
          "Scansion",
          "Iamb",
          "Trochee",
          "Spondee",
          "Dactyl",
          "Anapest",
          "Pyrrhic"
        ]
      },
      {
        title: "Lines and Verse Types",
        people: "",
        slug: "key-terms-lines-and-verse",
        image: "key-terms-lines-and-verse",
        alt: "Painted interpretation of long and short ribbons arranged like lines of verse.",
        sub: [
          "Iambic Pentameter",
          "Blank Verse",
          "Free Verse",
          "Heroic Couplet",
          "Alexandrine",
          "Tetrameter",
          "Hexameter",
          "Caesura",
          "Enjambment",
          "End-stopped Line"
        ]
      },
      {
        title: "Rhyme",
        people: "",
        slug: "key-terms-rhyme",
        image: "key-terms-rhyme",
        alt: "Painted interpretation of two tuning forks sending matching sound waves across a valley.",
        sub: [
          "Rhyme",
          "Rhyme Scheme",
          "Internal Rhyme",
          "Half Rhyme (Slant Rhyme)",
          "Eye Rhyme",
          "Feminine Rhyme",
          "Masculine Rhyme"
        ]
      },
      {
        title: "Stanzas",
        people: "",
        slug: "key-terms-stanzas",
        image: "key-terms-stanzas",
        alt: "Painted interpretation of four sets of verse lines on separate folded sheets.",
        sub: [
          "Stanza",
          "Couplet",
          "Tercet",
          "Quatrain",
          "Ottava Rima",
          "Terza Rima",
          "Rhyme Royal",
          "Spenserian Stanza"
        ]
      }
    ]
  },
  {
    slug: "poetic-forms",
    name: "Poetic forms",
    summary:
      "The named shapes of poetry, from the sonnet and the ode to the epic, the ballad and the haiku.",
    image: "poetic-forms",
    alt: "Painted interpretation of three manuscripts with different arrangements of verse lines.",
    chapters: [
      {
        title: "The Sonnet and Its Kinds",
        people: "",
        slug: "key-terms-sonnet",
        image: "key-terms-sonnet",
        alt: "Painted interpretation of a page with two groups of verse lines and a red ribbon.",
        sub: [
          "Sonnet",
          "Petrarchan Sonnet",
          "Shakespearean Sonnet",
          "Spenserian Sonnet"
        ]
      },
      {
        title: "Songs and Laments: Lyric, Ode, Elegy and Ballad",
        people: "",
        slug: "key-terms-lyric-ode-elegy",
        image: "key-terms-lyric-ode-elegy",
        alt: "Painted interpretation of a singer with a lute beside a wilting flower.",
        sub: [
          "Lyric",
          "Ode",
          "Elegy",
          "Dirge",
          "Ballad",
          "Aubade"
        ]
      },
      {
        title: "Epic and Pastoral",
        people: "",
        slug: "key-terms-epic-pastoral",
        image: "key-terms-epic-pastoral",
        alt: "Painted interpretation of a traveller looking down on shepherds in a valley.",
        sub: [
          "Epic",
          "Mock-epic",
          "Pastoral",
          "Eclogue",
          "Idyll"
        ]
      },
      {
        title: "Fixed and Short Forms",
        people: "",
        slug: "key-terms-fixed-forms",
        image: "key-terms-fixed-forms",
        alt: "Painted interpretation of folded poetry cards beside a Japanese ink painting.",
        sub: [
          "Villanelle",
          "Sestina",
          "Haiku",
          "Limerick",
          "Epigram",
          "Ghazal"
        ]
      },
      {
        title: "Other Poetic Forms",
        people: "",
        slug: "key-terms-other-forms",
        image: "key-terms-other-forms",
        alt: "Painted interpretation of a notebook with patterns drawn in coloured ink.",
        sub: [
          "Acrostic",
          "Concrete Poetry",
          "Dramatic Monologue",
          "Blazon"
        ]
      }
    ]
  },
  {
    slug: "genres-and-modes",
    name: "Genres and modes",
    summary:
      "The kinds of literature: the forms of drama, the kinds of fiction, imaginative modes and life writing.",
    image: "genres-and-modes",
    alt: "Painted interpretation of comedy and tragedy masks beside a novel and a diary.",
    chapters: [
      {
        title: "Drama: Tragedy, Comedy and Their Kinds",
        people: "",
        slug: "key-terms-drama-kinds",
        image: "key-terms-drama-kinds",
        alt: "Painted interpretation of a tragic mask and a comic mask against a theatre curtain.",
        sub: [
          "Tragedy",
          "Comedy",
          "Tragicomedy",
          "Farce",
          "Melodrama",
          "Comedy of Humours",
          "Absurdist Drama"
        ]
      },
      {
        title: "Fiction: The Novel and Its Kinds",
        people: "",
        slug: "key-terms-fiction-kinds",
        image: "key-terms-fiction-kinds",
        alt: "Painted interpretation of several novels beside a book that opens into a small landscape.",
        sub: [
          "Novel",
          "Novella",
          "Short Story",
          "Romance",
          "Bildungsroman",
          "Kunstlerroman",
          "Picaresque Novel",
          "Gothic Fiction"
        ]
      },
      {
        title: "Satire, Myth and Imaginative Modes",
        people: "",
        slug: "key-terms-imaginative-modes",
        image: "key-terms-imaginative-modes",
        alt: "Painted interpretation of a jester beside a winged creature in a painted miniature.",
        sub: [
          "Satire",
          "Fable",
          "Parable",
          "Myth",
          "Legend",
          "Utopian Literature",
          "Dystopian Literature",
          "Science Fiction",
          "Magic Realism",
          "Metafiction",
          "Detective Fiction"
        ]
      },
      {
        title: "Life Writing and Prose",
        people: "",
        slug: "key-terms-life-writing",
        image: "key-terms-life-writing",
        alt: "Painted interpretation of an open diary and sealed letters on a writer’s desk.",
        sub: [
          "Autobiography",
          "Biography",
          "Memoir",
          "Essay",
          "Travelogue"
        ]
      }
    ]
  },
  {
    slug: "drama-and-narrative",
    name: "Drama and narrative",
    summary:
      "The terms for how a play is built and how a story is told: plot, character, stage conventions, narrators and techniques.",
    image: "drama-and-narrative",
    alt: "Painted interpretation of an actor on stage and scenes sketched in a script in the foreground.",
    chapters: [
      {
        title: "The Shape of a Play",
        people: "",
        slug: "key-terms-shape-of-a-play",
        image: "key-terms-shape-of-a-play",
        alt: "Painted interpretation of a theatre stage with performers arranged along a rising path.",
        sub: [
          "Exposition",
          "Climax",
          "Denouement",
          "Catastrophe",
          "Three-act Structure",
          "Prologue",
          "Epilogue"
        ]
      },
      {
        title: "Characters in Drama",
        people: "",
        slug: "key-terms-drama-characters",
        image: "key-terms-drama-characters",
        alt: "Painted interpretation of a lead actor in a spotlight with supporting actors around him.",
        sub: [
          "Protagonist",
          "Antagonist",
          "Tragic Hero",
          "Tragic Flaw",
          "Foil",
          "Comic Relief",
          "Recognition Scene"
        ]
      },
      {
        title: "Stage Conventions",
        people: "",
        slug: "key-terms-stage-conventions",
        image: "key-terms-stage-conventions",
        alt: "Painted interpretation of a stagehand adjusting a painted scenery flat under a lantern.",
        sub: [
          "Soliloquy",
          "Aside",
          "Chorus",
          "Deus ex Machina",
          "Poetic Justice",
          "Alienation Effect (Verfremdungseffekt)",
          "Well-made Play",
          "The Fourth Wall"
        ]
      },
      {
        title: "Plot, Character and Theme in Fiction",
        people: "",
        slug: "key-terms-plot-character-theme",
        image: "key-terms-plot-character-theme",
        alt: "Painted interpretation of a traveller facing several paths through a valley.",
        sub: [
          "Plot",
          "Subplot",
          "Character",
          "Flat and Round Characters",
          "Theme",
          "Motif",
          "Leitmotif",
          "Setting",
          "Closure"
        ]
      },
      {
        title: "Narrator and Point of View",
        people: "",
        slug: "key-terms-narrator-point-of-view",
        image: "key-terms-narrator-point-of-view",
        alt: "Painted interpretation of two people looking at a bridge from different windows.",
        sub: [
          "Point of View",
          "First-person Narration",
          "Third-person Narration",
          "Omniscient Narrator",
          "Unreliable Narrator",
          "Narrative Voice"
        ]
      },
      {
        title: "Narrative Techniques",
        people: "",
        slug: "key-terms-narrative-techniques",
        image: "key-terms-narrative-techniques",
        alt: "Painted interpretation of the same winding road in different seasons across three pages.",
        sub: [
          "Free Indirect Discourse",
          "Interior Monologue",
          "Flashback",
          "Foreshadowing",
          "In Medias Res",
          "Frame Narrative",
          "Verisimilitude"
        ]
      }
    ]
  },
  {
    slug: "rhetoric-and-general-terms",
    name: "Rhetoric and general terms",
    summary:
      "Terms of persuasion, imitation and taste, and the basic words of criticism: canon, genre, trope and palimpsest.",
    image: "rhetoric-and-general-terms",
    alt: "Painted interpretation of a speaker addressing an audience from a wooden lectern.",
    chapters: [
      {
        title: "Rhetoric, Wit and Attack",
        people: "",
        slug: "key-terms-rhetoric-wit",
        image: "key-terms-rhetoric-wit",
        alt: "Painted interpretation of a speaker gesturing from a lectern before a crowd.",
        sub: [
          "Rhetoric",
          "Ethos, Pathos and Logos",
          "Wit",
          "Invective",
          "Lampoon"
        ]
      },
      {
        title: "Parody and Imitation",
        people: "",
        slug: "key-terms-parody-imitation",
        image: "key-terms-parody-imitation",
        alt: "Painted interpretation of an artist mimicking the pose of a formal portrait.",
        sub: [
          "Bathos",
          "Burlesque",
          "Parody",
          "Pastiche"
        ]
      },
      {
        title: "Aesthetic Categories and Attitudes",
        people: "",
        slug: "key-terms-aesthetic-categories",
        image: "key-terms-aesthetic-categories",
        alt: "Painted interpretation of a rose and a cracked theatre mask beside a waterfall.",
        sub: [
          "The Grotesque",
          "The Picturesque",
          "Sentimentalism",
          "Didacticism"
        ]
      },
      {
        title: "Basic Ideas of Criticism",
        people: "",
        slug: "key-terms-basic-ideas",
        image: "key-terms-basic-ideas",
        alt: "Painted interpretation of two readers marking a book under a lamp.",
        sub: [
          "The Literary Canon",
          "Genre",
          "Trope",
          "Palimpsest"
        ]
      }
    ]
  },
  {
    slug: "terms-of-criticism",
    name: "Terms of criticism",
    summary:
      "The key terms of classical, Indian and formalist criticism, from mimesis and catharsis to close reading.",
    image: "terms-of-criticism",
    alt: "Painted interpretation of a Greek vase, a palm-leaf manuscript and a marked-up book.",
    chapters: [
      {
        title: "Classical Criticism: Aristotle, Horace and Longinus",
        people: "Aristotle · Horace · Longinus",
        slug: "key-terms-classical",
        image: "key-terms-classical",
        alt: "Painted interpretation of three scrolls beside a classical column and bust.",
        sub: [
          "Mimesis",
          "Catharsis",
          "Hamartia",
          "Peripeteia",
          "Anagnorisis",
          "The Three Unities",
          "Hubris",
          "Dulce et Utile",
          "Decorum",
          "The Sublime"
        ]
      },
      {
        title: "Terms of Indian Poetics",
        people: "Bharata Muni · Vamana · Anandavardhana · Abhinavagupta · Kuntaka · Kshemendra · Bhartrhari",
        slug: "key-terms-indian-poetics",
        image: "key-terms-indian-poetics",
        alt: "Painted interpretation of palm-leaf manuscripts beside a lamp and an Indian stage scene.",
        sub: [
          "Rasa",
          "The Nine Rasas (Navarasa)",
          "Bhava",
          "Riti",
          "Dhvani",
          "Rasa-Dhvani",
          "Shanta Rasa",
          "Vakrokti",
          "Aucitya",
          "Sphota",
          "Alankara"
        ]
      },
      {
        title: "Formalism and New Criticism",
        people: "Shklovsky · Jakobson · Cleanth Brooks · Wimsatt and Beardsley",
        slug: "key-terms-formalism-new-criticism",
        image: "key-terms-formalism-new-criticism",
        alt: "Painted interpretation of a magnifying glass over an ornate page.",
        sub: [
          "Defamiliarization (Ostranenie)",
          "The Poetic Function of Language",
          "Fabula and Syuzhet",
          "Literariness",
          "The Heresy of Paraphrase",
          "The Intentional Fallacy",
          "The Affective Fallacy",
          "Close Reading"
        ]
      }
    ]
  },
  {
    slug: "terms-of-modern-theory",
    name: "Terms of modern theory",
    summary:
      "The key terms of structuralism, post-structuralism, psychoanalysis, Marxism, feminism, reader-response, new historicism and postcolonial theory.",
    image: "terms-of-modern-theory",
    alt: "Painted interpretation of a diagram, a human profile and a city rising from an open book.",
    chapters: [
      {
        title: "Structuralism and Narratology",
        people: "Saussure · Lévi-Strauss · Genette · Greimas",
        slug: "key-terms-structuralism",
        image: "key-terms-structuralism",
        alt: "Painted interpretation of a brass network of story motifs above a sequence of pages.",
        sub: [
          "Sign, Signifier and Signified",
          "Langue and Parole",
          "Synchrony and Diachrony",
          "Mytheme",
          "Narratology",
          "The Actantial Model",
          "Binary Opposition"
        ]
      },
      {
        title: "Post-structuralism and Deconstruction",
        people: "Derrida · Kristeva",
        slug: "key-terms-post-structuralism",
        image: "key-terms-post-structuralism",
        alt: "Painted interpretation of a paper maze threaded with red string.",
        sub: [
          "Deconstruction",
          "Differance",
          "Logocentrism",
          "Trace",
          "Aporia",
          "Intertextuality",
          "The Semiotic and the Symbolic"
        ]
      },
      {
        title: "Psychoanalysis and Myth",
        people: "Freud · Jung · Lacan · Joseph Campbell",
        slug: "key-terms-psychoanalysis-myth",
        image: "key-terms-psychoanalysis-myth",
        alt: "Painted interpretation of a mirror, a key and a maze rising from a book.",
        sub: [
          "The Unconscious",
          "The Oedipus Complex",
          "Id, Ego and Superego",
          "The Collective Unconscious",
          "The Mirror Stage",
          "The Imaginary, Symbolic and Real",
          "Archetype",
          "The Monomyth (Hero's Journey)"
        ]
      },
      {
        title: "Marxism, Culture and Ideology",
        people: "Marx · Gramsci · Althusser · Benjamin · Williams · Hall",
        slug: "key-terms-marxism-culture",
        image: "key-terms-marxism-culture",
        alt: "Painted interpretation of a printing press and uneven stacks of books in a workshop.",
        sub: [
          "Base and Superstructure",
          "Hegemony",
          "Ideology and Interpellation",
          "Aura",
          "Structures of Feeling",
          "Cultural Materialism",
          "Encoding and Decoding"
        ]
      },
      {
        title: "Gender Theory",
        people: "Showalter · Cixous · Butler",
        slug: "key-terms-gender",
        image: "key-terms-gender",
        alt: "Painted interpretation of two outfits and a mirror in a dressing room.",
        sub: [
          "Gynocriticism",
          "Ecriture Feminine",
          "Gender Performativity",
          "Heteronormativity"
        ]
      },
      {
        title: "Readers, History and Discourse",
        people: "Iser · Jauss · Fish · Greenblatt · Foucault",
        slug: "key-terms-readers-history",
        image: "key-terms-readers-history",
        alt: "Painted interpretation of readers of different ages annotating an open book.",
        sub: [
          "The Implied Reader",
          "Horizon of Expectations",
          "Interpretive Communities",
          "Self-Fashioning",
          "Discourse",
          "Power/Knowledge",
          "Episteme"
        ]
      },
      {
        title: "Postcolonial and Postmodern Terms",
        people: "Spivak · Bhabha · Lyotard · Baudrillard · Hutcheon",
        slug: "key-terms-postcolonial-postmodern",
        image: "key-terms-postcolonial-postmodern",
        alt: "Painted interpretation of a torn map and pages between two differently bound books.",
        sub: [
          "The Other",
          "The Subaltern",
          "Hybridity",
          "Mimicry and Ambivalence",
          "The Metanarrative",
          "Hyperreality",
          "Historiographic Metafiction"
        ]
      }
    ]
  }
];

const fs = require("fs");
const path = require("path");

const BASE = "/literary-criticism/key-terms/";
const ASSETS = "/assets/key-terms/";

// Term-strip thumbnails for all eight parts, kept by name so article URL overrides do not affect them.
const termArtwork = {
  "Simile": { image: "term-simile", alt: "Painted interpretation of a dancer and a feather curving in the same way." },
  "Metaphor": { image: "term-metaphor", alt: "Painted interpretation of a heart carved from stone resting on an open book." },
  "Extended Metaphor": { image: "term-extended-metaphor", alt: "Painted interpretation of a path continuing across two pages, past mountains and a bridge." },
  "Vehicle and Tenor": { image: "term-vehicle-and-tenor", alt: "Painted interpretation of a runner and a cheetah joined by a brushstroke." },
  "Conceit": { image: "term-conceit", alt: "Painted interpretation of a drawing compass spanning two small buildings." },
  "Personification": { image: "term-personification", alt: "Painted interpretation of the wind taking the shape of a face as it blows a leaf." },
  "Pathetic Fallacy": { image: "term-pathetic-fallacy", alt: "Painted interpretation of a sorrowful figure beside a rain-streaked window." },
  "Transferred Epithet": { image: "term-transferred-epithet", alt: "Painted interpretation of a tired traveller resting beside a winding road." },
  "Metonymy": { image: "term-metonymy", alt: "Painted interpretation of a royal crown on a cushion with a court behind it." },
  "Synecdoche": { image: "term-synecdoche", alt: "Painted interpretation of sailors' hands pulling a rope on a ship." },
  "Apostrophe": { image: "term-apostrophe", alt: "Painted interpretation of a poet turning to speak to the moon." },
  "Periphrasis": { image: "term-periphrasis", alt: "Painted interpretation of a gold crown of rays rising from an open scroll." },
  "Euphemism": { image: "term-euphemism", alt: "Painted interpretation of soft cloth laid over a jagged stone." },
  "Hyperbole": { image: "term-hyperbole", alt: "Painted interpretation of an enormous teacup beside a tiny person." },
  "Litotes": { image: "term-litotes", alt: "Painted interpretation of a thumbs-up beside a frowning face crossed out in red." },
  "Meiosis": { image: "term-meiosis", alt: "Painted interpretation of a person with a tiny umbrella in a large storm." },
  "Oxymoron": { image: "term-oxymoron", alt: "Painted interpretation of a snowflake inside a flame." },
  "Paradox": { image: "term-paradox", alt: "Painted interpretation of a climber on a staircase that loops back on itself." },
  "Antithesis": { image: "term-antithesis", alt: "Painted interpretation of a tree with leafy branches in sunlight and bare branches in moonlight." },
  "Zeugma": { image: "term-zeugma", alt: "Painted interpretation of one key reaching toward both a door and a heart." },
  "Hyperbaton": { image: "term-hyperbaton", alt: "Painted interpretation of a hand lifting an ink-marked tile from a row." },
  "Symbol": { image: "term-symbol", alt: "Painted interpretation of a white dove carrying an olive sprig." },
  "Allegory": { image: "term-allegory", alt: "Painted interpretation of a traveller at a fork between a bright hill and a dark gate." },
  "Allusion": { image: "term-allusion", alt: "Painted interpretation of a wooden Trojan horse rising from the pages of a book." },
  "Ambiguity": { image: "term-ambiguity", alt: "Painted interpretation of a shape that can look like a vase or two faces." },
  "Synaesthesia": { image: "term-synaesthesia", alt: "Painted interpretation of coloured ribbons of sound flowing from a violin." },
  "Irony": { image: "term-irony", alt: "Painted interpretation of an umbrella raining on the person beneath it." },
  "Verbal Irony": { image: "term-verbal-irony", alt: "Painted interpretation of a smiling person in rain whose speech bubble shows the sun." },
  "Situational Irony": { image: "term-situational-irony", alt: "Painted interpretation of a locksmith with a bunch of keys standing outside a locked shop." },
  "Dramatic Irony": { image: "term-dramatic-irony", alt: "Painted interpretation of a figure hiding behind a curtain while an actor looks away." },
  "Sarcasm": { image: "term-sarcasm", alt: "Painted interpretation of a stern person clapping beside a flattened cake." },
  "Innuendo": { image: "term-innuendo", alt: "Painted interpretation of two people sharing a whisper behind a fan." },
  "Pun": { image: "term-pun", alt: "Painted interpretation of a flying bat beside a wooden cricket bat." },
  "Alliteration": { image: "term-alliteration", alt: "Painted interpretation of golden birds facing the same way on a branch." },
  "Assonance": { image: "term-assonance", alt: "Painted interpretation of golden singing bowls with overlapping sound rings." },
  "Consonance": { image: "term-consonance", alt: "Painted interpretation of bronze bells hanging side by side." },
  "Sibilance": { image: "term-sibilance", alt: "Painted interpretation of a silver snake curving through tall reeds." },
  "Onomatopoeia": { image: "term-onomatopoeia", alt: "Painted interpretation of a bronze bell being struck with painted sound ripples." },
  "Cacophony": { image: "term-cacophony", alt: "Painted interpretation of cymbals and a trumpet surrounded by jagged red sound strokes." },
  "Euphony": { image: "term-euphony", alt: "Painted interpretation of a harp with flowing golden ribbons of sound." },
  "Anaphora": { image: "term-anaphora", alt: "Painted interpretation of flowing ribbons each starting with a gold bead." },
  "Epistrophe": { image: "term-epistrophe", alt: "Painted interpretation of flowing ribbons each ending with a gold bead." },
  "Chiasmus": { image: "term-chiasmus", alt: "Painted interpretation of ivory and gold ribbons crossing in an X." },
  "Refrain": { image: "term-refrain", alt: "Painted interpretation of a circular ribbon returning to a golden bell." },
  "Metre": { image: "term-metre", alt: "Painted interpretation of a metronome next to evenly spaced stepping stones." },
  "Foot": { image: "term-foot", alt: "Painted interpretation of alternating small and large footprints in sand." },
  "Scansion": { image: "term-scansion", alt: "Painted interpretation of a quill above short and long strokes on parchment." },
  "Iamb": { image: "term-iamb", alt: "Painted interpretation of a small ivory pebble followed by a larger golden stone." },
  "Trochee": { image: "term-trochee", alt: "Painted interpretation of a large golden stone followed by a smaller ivory pebble." },
  "Spondee": { image: "term-spondee", alt: "Painted interpretation of two large golden stones side by side." },
  "Dactyl": { image: "term-dactyl", alt: "Painted interpretation of a large golden stone followed by two small ivory pebbles." },
  "Anapest": { image: "term-anapest", alt: "Painted interpretation of two small ivory pebbles followed by a large golden stone." },
  "Pyrrhic": { image: "term-pyrrhic", alt: "Painted interpretation of two small ivory pebbles on dark teal cloth." },
  "Iambic Pentameter": { image: "term-iambic-pentameter", alt: "Painted interpretation of an arched bridge reflected in still water." },
  "Blank Verse": { image: "term-blank-verse", alt: "Painted interpretation of golden stepping stones beside an unbound scroll." },
  "Free Verse": { image: "term-free-verse", alt: "Painted interpretation of white feathers drifting above an open book." },
  "Heroic Couplet": { image: "term-heroic-couplet", alt: "Painted interpretation of two golden quills standing together on a closed book." },
  "Alexandrine": { image: "term-alexandrine", alt: "Painted interpretation of golden lamps suspended in an elegant row." },
  "Tetrameter": { image: "term-tetrameter", alt: "Painted interpretation of small golden drums on a dark stage." },
  "Hexameter": { image: "term-hexameter", alt: "Painted interpretation of ivory columns along a classical colonnade." },
  "Caesura": { image: "term-caesura", alt: "Painted interpretation of a flowing golden ribbon with a gap in its middle." },
  "Enjambment": { image: "term-enjambment", alt: "Painted interpretation of a golden stream flowing from one open book to another." },
  "End-stopped Line": { image: "term-end-stopped-line", alt: "Painted interpretation of an ivory ribbon ending at a golden gate." },
  "Rhyme": { image: "term-rhyme", alt: "Painted interpretation of matching golden bells hanging side by side." },
  "Rhyme Scheme": { image: "term-rhyme-scheme", alt: "Painted interpretation of red and gold threads on a wooden loom." },
  "Internal Rhyme": { image: "term-internal-rhyme", alt: "Painted interpretation of matching ivory pearls within a long open scroll." },
  "Half Rhyme (Slant Rhyme)": { image: "term-half-rhyme-slant-rhyme", alt: "Painted interpretation of two similar bronze keys with different teeth." },
  "Eye Rhyme": { image: "term-eye-rhyme", alt: "Painted interpretation of matching closed books with different coloured ribbons." },
  "Feminine Rhyme": { image: "term-feminine-rhyme", alt: "Painted interpretation of a large golden bell beside a smaller bell." },
  "Masculine Rhyme": { image: "term-masculine-rhyme", alt: "Painted interpretation of a large golden bell with one bright sound ring." },
  "Stanza": { image: "term-stanza", alt: "Painted interpretation of a small cottage with glowing windows." },
  "Couplet": { image: "term-couplet", alt: "Painted interpretation of two ivory scrolls tied together with one gold ribbon." },
  "Tercet": { image: "term-tercet", alt: "Painted interpretation of swallows flying above an open book." },
  "Quatrain": { image: "term-quatrain", alt: "Painted interpretation of four candles arranged together on a wooden desk." },
  "Ottava Rima": { image: "term-ottava-rima", alt: "Painted interpretation of golden leaves circling an open book." },
  "Terza Rima": { image: "term-terza-rima", alt: "Painted interpretation of three interlocking gold chain links beside a quill." },
  "Rhyme Royal": { image: "term-rhyme-royal", alt: "Painted interpretation of a golden crown resting on a closed book." },
  "Spenserian Stanza": { image: "term-spenserian-stanza", alt: "Painted interpretation of small candles surrounding a tall central candle." },
  "Sonnet": { image: "term-sonnet", alt: "Painted interpretation of a rose laid across an open small poetry book." },
  "Petrarchan Sonnet": { image: "term-petrarchan-sonnet", alt: "Painted interpretation of a Renaissance Italian poet looking across a river toward a distant woman." },
  "Shakespearean Sonnet": { image: "term-shakespearean-sonnet", alt: "Painted interpretation of an Elizabethan quill beside a rose and a theatre curtain." },
  "Spenserian Sonnet": { image: "term-spenserian-sonnet", alt: "Painted interpretation of three intertwined ribbons linking a Tudor rose to a quill." },
  "Lyric": { image: "term-lyric", alt: "Painted interpretation of a singer holding a small lyre under a moon." },
  "Ode": { image: "term-ode", alt: "Painted interpretation of a golden laurel wreath around an urn." },
  "Elegy": { image: "term-elegy", alt: "Painted interpretation of a pale lily beside an extinguished candle." },
  "Dirge": { image: "term-dirge", alt: "Painted interpretation of a slow procession carrying a covered bier with small lamps." },
  "Ballad": { image: "term-ballad", alt: "Painted interpretation of a travelling minstrel singing with a lute." },
  "Aubade": { image: "term-aubade", alt: "Painted interpretation of two lovers parting beside a window at sunrise." },
  "Epic": { image: "term-epic", alt: "Painted interpretation of an ancient hero standing with a shield beside a long unrolled scroll." },
  "Mock-epic": { image: "term-mock-epic", alt: "Painted interpretation of a tiny knight solemnly confronting an enormous teacup." },
  "Pastoral": { image: "term-pastoral", alt: "Painted interpretation of a shepherd and sheep on a soft green hillside." },
  "Eclogue": { image: "term-eclogue", alt: "Painted interpretation of two shepherds talking beside a grazing flock." },
  "Idyll": { image: "term-idyll", alt: "Painted interpretation of a quiet cottage beside a stream in a peaceful meadow." },
  "Villanelle": { image: "term-villanelle", alt: "Painted interpretation of two ribbons looping back around a central songbird." },
  "Sestina": { image: "term-sestina", alt: "Painted interpretation of six coloured threads woven around a small wooden wheel." },
  "Haiku": { image: "term-haiku", alt: "Painted interpretation of a single frog beside a pond beneath a plum blossom." },
  "Limerick": { image: "term-limerick", alt: "Painted interpretation of a jolly traveller with a crooked hat balancing five stones." },
  "Epigram": { image: "term-epigram", alt: "Painted interpretation of a small sharp golden pin beside a folded note." },
  "Ghazal": { image: "term-ghazal", alt: "Painted interpretation of two nightingales separated by a rose-covered arch." },
  "Acrostic": { image: "term-acrostic", alt: "Painted interpretation of small gold stars forming a vertical column at the left edge of an open page." },
  "Concrete Poetry": { image: "term-concrete-poetry", alt: "Painted interpretation of small ivory stones arranged in the silhouette of a leaf." },
  "Dramatic Monologue": { image: "term-dramatic-monologue", alt: "Painted interpretation of one Renaissance speaker gesturing while a listener remains in shadow." },
  "Blazon": { image: "term-blazon", alt: "Painted interpretation of a rose, pearls and a golden braid beside a portrait frame." },
  "Tragedy": { image: "term-tragedy", alt: "Painted interpretation of a solemn theatre mask with a single tear under dark red curtains." },
  "Comedy": { image: "term-comedy", alt: "Painted interpretation of a smiling theatre mask with a laurel sprig under gold curtains." },
  "Tragicomedy": { image: "term-tragicomedy", alt: "Painted interpretation of one half-smiling half-weeping theatre mask." },
  "Farce": { image: "term-farce", alt: "Painted interpretation of a comic actor slipping among several half-open doors." },
  "Melodrama": { image: "term-melodrama", alt: "Painted interpretation of a theatrical villain in a dark cloak gesturing beside a distressed heroine." },
  "Comedy of Humours": { image: "term-comedy-of-humours", alt: "Painted interpretation of four theatrical characters wearing red, gold, blue and green costumes." },
  "Absurdist Drama": { image: "term-absurdist-drama", alt: "Painted interpretation of two tiny figures beside a bare tree beneath an oversized moon." },
  "Novel": { image: "term-novel", alt: "Painted interpretation of a thick open novel with a winding path emerging from its pages." },
  "Novella": { image: "term-novella", alt: "Painted interpretation of a slim bound book beside a reading lamp." },
  "Short Story": { image: "term-short-story", alt: "Painted interpretation of a small open book with one bright scene of a cottage." },
  "Romance": { image: "term-romance", alt: "Painted interpretation of two travellers approaching a distant enchanted castle." },
  "Bildungsroman": { image: "term-bildungsroman", alt: "Painted interpretation of a child stepping onto a path that leads toward an adult silhouette." },
  "Kunstlerroman": { image: "term-kunstlerroman", alt: "Painted interpretation of a young painter at an easel beside an open book." },
  "Picaresque Novel": { image: "term-picaresque-novel", alt: "Painted interpretation of a roguish traveller with a patched coat and a bundle on a stick." },
  "Gothic Fiction": { image: "term-gothic-fiction", alt: "Painted interpretation of a candlelit ruined castle beneath storm clouds." },
  "Satire": { image: "term-satire", alt: "Painted interpretation of a fox holding a crooked mirror toward a crowned lion." },
  "Fable": { image: "term-fable", alt: "Painted interpretation of a fox and a crow beside a tree and a piece of cheese." },
  "Parable": { image: "term-parable", alt: "Painted interpretation of a farmer scattering golden seeds beside a field." },
  "Myth": { image: "term-myth", alt: "Painted interpretation of a winged horse above ancient mountains." },
  "Legend": { image: "term-legend", alt: "Painted interpretation of a sword rising from a stone beside a forest lake." },
  "Utopian Literature": { image: "term-utopian-literature", alt: "Painted interpretation of a peaceful garden city with open gates." },
  "Dystopian Literature": { image: "term-dystopian-literature", alt: "Painted interpretation of a dark crowded city watched by an enormous cold searchlight." },
  "Science Fiction": { image: "term-science-fiction", alt: "Painted interpretation of a silver spacecraft passing a ringed planet." },
  "Magic Realism": { image: "term-magic-realism", alt: "Painted interpretation of a small yellow fish floating above an ordinary kitchen table." },
  "Metafiction": { image: "term-metafiction", alt: "Painted interpretation of an open book containing a smaller open book within its pages." },
  "Detective Fiction": { image: "term-detective-fiction", alt: "Painted interpretation of a magnifying glass beside a footprint and an old key." },
  "Autobiography": { image: "term-autobiography", alt: "Painted interpretation of a person painting their own reflection while writing in a book." },
  "Biography": { image: "term-biography", alt: "Painted interpretation of a writer looking at a framed portrait beside an open notebook." },
  "Memoir": { image: "term-memoir", alt: "Painted interpretation of a small keepsake box with a faded family photograph." },
  "Essay": { image: "term-essay", alt: "Painted interpretation of a quill, an inkwell and a few loose thoughtful pages." },
  "Travelogue": { image: "term-travelogue", alt: "Painted interpretation of a travel journal beside a compass and a winding road." },
  "Exposition": { image: "term-exposition", alt: "Painted interpretation of a stage curtain opening to reveal a furnished room." },
  "Climax": { image: "term-climax", alt: "Painted interpretation of a traveller reaching a steep mountain summit in gold light." },
  "Denouement": { image: "term-denouement", alt: "Painted interpretation of hands calmly untying a tangled golden cord." },
  "Catastrophe": { image: "term-catastrophe", alt: "Painted interpretation of a broken crown beside a fallen stone column." },
  "Three-act Structure": { image: "term-three-act-structure", alt: "Painted interpretation of three small theatre arches linked by a red ribbon." },
  "Prologue": { image: "term-prologue", alt: "Painted interpretation of a figure lifting the first edge of a theatre curtain." },
  "Epilogue": { image: "term-epilogue", alt: "Painted interpretation of a lone actor bowing as the stage curtain closes." },
  "Protagonist": { image: "term-protagonist", alt: "Painted interpretation of a determined traveller holding a lantern at the centre of a winding path." },
  "Antagonist": { image: "term-antagonist", alt: "Painted interpretation of a cloaked figure blocking a path with a dark staff." },
  "Tragic Hero": { image: "term-tragic-hero", alt: "Painted interpretation of a noble figure looking at a golden crown." },
  "Tragic Flaw": { image: "term-tragic-flaw", alt: "Painted interpretation of a tiny crack spreading through a polished golden shield." },
  "Foil": { image: "term-foil", alt: "Painted interpretation of two contrasting theatrical figures standing side by side in light and shadow." },
  "Comic Relief": { image: "term-comic-relief", alt: "Painted interpretation of a jester holding a little flower beside a solemn court." },
  "Recognition Scene": { image: "term-recognition-scene", alt: "Painted interpretation of two travellers lowering their masks as they recognise each other." },
  "Soliloquy": { image: "term-soliloquy", alt: "Painted interpretation of a lone actor speaking to an empty candlelit stage." },
  "Aside": { image: "term-aside", alt: "Painted interpretation of an actor turning toward the viewer with one hand beside their mouth." },
  "Chorus": { image: "term-chorus", alt: "Painted interpretation of a small group of masked singers standing in a semicircle." },
  "Deus ex Machina": { image: "term-deus-ex-machina", alt: "Painted interpretation of a golden theatre crane lowering a luminous figure onto a stage." },
  "Poetic Justice": { image: "term-poetic-justice", alt: "Painted interpretation of a golden scale holding a crown and a broken chain." },
  "Alienation Effect (Verfremdungseffekt)": { image: "term-alienation-effect-verfremdungseffekt", alt: "Painted interpretation of an actor lifting a mask to show the stage ropes and lamps behind." },
  "Well-made Play": { image: "term-well-made-play", alt: "Painted interpretation of precisely interlocking wooden gears beside a theatre mask." },
  "The Fourth Wall": { image: "term-the-fourth-wall", alt: "Painted interpretation of an actor reaching through a transparent theatre frame toward the viewer." },
  "Plot": { image: "term-plot", alt: "Painted interpretation of a winding gold path linking three small houses." },
  "Subplot": { image: "term-subplot", alt: "Painted interpretation of a smaller red path branching from and rejoining a larger golden path." },
  "Character": { image: "term-character", alt: "Painted interpretation of a richly dressed figure standing beside a collection of masks." },
  "Flat and Round Characters": { image: "term-flat-and-round-characters", alt: "Painted interpretation of a flat paper silhouette beside a rounded sculpted portrait bust." },
  "Theme": { image: "term-theme", alt: "Painted interpretation of a strong golden thread running through an open book." },
  "Motif": { image: "term-motif", alt: "Painted interpretation of the same small red leaf appearing on a book, a cup and a window." },
  "Leitmotif": { image: "term-leitmotif", alt: "Painted interpretation of a golden musical ribbon reappearing beside a small traveller." },
  "Setting": { image: "term-setting", alt: "Painted interpretation of a quiet village and river beneath a sunset sky." },
  "Closure": { image: "term-closure", alt: "Painted interpretation of a closed book with a ribbon neatly tied around it." },
  "Point of View": { image: "term-point-of-view", alt: "Painted interpretation of two windows showing the same distant tree from different angles." },
  "First-person Narration": { image: "term-first-person-narration", alt: "Painted interpretation of a traveller writing in a journal beside a small hand mirror." },
  "Third-person Narration": { image: "term-third-person-narration", alt: "Painted interpretation of a writer observing two travellers from a balcony." },
  "Omniscient Narrator": { image: "term-omniscient-narrator", alt: "Painted interpretation of an eye-shaped golden cloud overlooking several tiny houses." },
  "Unreliable Narrator": { image: "term-unreliable-narrator", alt: "Painted interpretation of a storyteller's mask reflected differently in a cracked mirror." },
  "Narrative Voice": { image: "term-narrative-voice", alt: "Painted interpretation of a glowing speech ribbon flowing from a storyteller toward an open book." },
  "Free Indirect Discourse": { image: "term-free-indirect-discourse", alt: "Painted interpretation of two differently coloured speech ribbons blending over a reader's head." },
  "Interior Monologue": { image: "term-interior-monologue", alt: "Painted interpretation of a thoughtful person with a glowing spiral within their silhouette." },
  "Flashback": { image: "term-flashback", alt: "Painted interpretation of a sepia childhood scene reflected inside an older person's mirror." },
  "Foreshadowing": { image: "term-foreshadowing", alt: "Painted interpretation of a distant storm cloud casting a shadow across a sunlit road." },
  "In Medias Res": { image: "term-in-medias-res", alt: "Painted interpretation of a traveller already halfway across a rushing river." },
  "Frame Narrative": { image: "term-frame-narrative", alt: "Painted interpretation of a little painted story scene enclosed within a larger open book." },
  "Verisimilitude": { image: "term-verisimilitude", alt: "Painted interpretation of a painted apple beside a real-looking apple and a small artist's brush." },
  "Rhetoric": { image: "term-rhetoric", alt: "Painted interpretation of an orator addressing a small audience from a wooden platform." },
  "Ethos, Pathos and Logos": { image: "term-ethos-pathos-and-logos", alt: "Painted interpretation of a balanced triangle made of a mask, a heart and a golden compass." },
  "Wit": { image: "term-wit", alt: "Painted interpretation of a clever fox holding a tiny sparkling quill." },
  "Invective": { image: "term-invective", alt: "Painted interpretation of a stern speaker with sharp red brushstrokes streaming from their mouth." },
  "Lampoon": { image: "term-lampoon", alt: "Painted interpretation of a playful puppet in a crooked crown beside a caricature mirror." },
  "Bathos": { image: "term-bathos", alt: "Painted interpretation of a majestic mountain path ending at a tiny puddle." },
  "Burlesque": { image: "term-burlesque", alt: "Painted interpretation of a pompous theatrical figure wearing an absurdly oversized feather hat." },
  "Parody": { image: "term-parody", alt: "Painted interpretation of two theatrical masks, one solemn and one playfully imitating it." },
  "Pastiche": { image: "term-pastiche", alt: "Painted interpretation of a patchwork quilt assembled from small different painted landscapes." },
  "The Grotesque": { image: "term-the-grotesque", alt: "Painted interpretation of a strange friendly creature with mismatched rounded features beside an old mask." },
  "The Picturesque": { image: "term-the-picturesque", alt: "Painted interpretation of a ruined stone arch beside a winding stream and trees." },
  "Sentimentalism": { image: "term-sentimentalism", alt: "Painted interpretation of a person holding a small keepsake close to their heart." },
  "Didacticism": { image: "term-didacticism", alt: "Painted interpretation of a teacher pointing toward a sapling beside an open book." },
  "The Literary Canon": { image: "term-the-literary-canon", alt: "Painted interpretation of a row of old richly bound books under a golden arch." },
  "Genre": { image: "term-genre", alt: "Painted interpretation of several differently shaped books arranged in neat small groups." },
  "Trope": { image: "term-trope", alt: "Painted interpretation of a gold ribbon transforming into a bird above an open page." },
  "Palimpsest": { image: "term-palimpsest", alt: "Painted interpretation of a parchment showing faint erased ink patterns beneath fresh painted marks, no legible writing." },
  "Mimesis": { image: "term-mimesis", alt: "Painted interpretation of a painter reflecting a small tree onto a canvas." },
  "Catharsis": { image: "term-catharsis", alt: "Painted interpretation of a theatre mask releasing silver tears into a clear flowing stream." },
  "Hamartia": { image: "term-hamartia", alt: "Painted interpretation of a crack in a hero's polished bronze helmet." },
  "Peripeteia": { image: "term-peripeteia", alt: "Painted interpretation of a golden wheel turning between a rising crown and a fallen crown." },
  "Anagnorisis": { image: "term-anagnorisis", alt: "Painted interpretation of a figure holding up a recovered locket beside a newly lifted mask." },
  "The Three Unities": { image: "term-the-three-unities", alt: "Painted interpretation of a clock, a single theatre stage and a tied story ribbon arranged together." },
  "Hubris": { image: "term-hubris", alt: "Painted interpretation of a crowned figure climbing an impossibly tall narrow tower." },
  "Dulce et Utile": { image: "term-dulce-et-utile", alt: "Painted interpretation of a golden honeycomb beside a small practical wooden tool and a book." },
  "Decorum": { image: "term-decorum", alt: "Painted interpretation of a theatre costume hanging neatly beside its matching mask." },
  "The Sublime": { image: "term-the-sublime", alt: "Painted interpretation of a tiny traveller facing enormous mountains beneath a star-filled sky." },
  "Rasa": { image: "term-rasa", alt: "Painted interpretation of a golden bowl with rising colourful painted ribbons of emotion." },
  "The Nine Rasas (Navarasa)": { image: "term-the-nine-rasas-navarasa", alt: "Painted interpretation of nine small theatre masks arranged in a clear three-by-three grid." },
  "Bhava": { image: "term-bhava", alt: "Painted interpretation of an expressive face beside a gentle wave of coloured light." },
  "Riti": { image: "term-riti", alt: "Painted interpretation of three different flowing gold ribbon paths across an open page." },
  "Dhvani": { image: "term-dhvani", alt: "Painted interpretation of a bronze bell whose soft echo becomes an open lotus." },
  "Rasa-Dhvani": { image: "term-rasa-dhvani", alt: "Painted interpretation of coloured ribbons rising from a lotus above an open book." },
  "Shanta Rasa": { image: "term-shanta-rasa", alt: "Painted interpretation of a still white lotus floating on a calm moonlit pond." },
  "Vakrokti": { image: "term-vakrokti", alt: "Painted interpretation of a winding quill stroke curling playfully around a small golden bird." },
  "Aucitya": { image: "term-aucitya", alt: "Painted interpretation of a balanced golden scale beside a neatly matched theatre mask and costume." },
  "Sphota": { image: "term-sphota", alt: "Painted interpretation of lotuses unfolding in warm golden light." },
  "Alankara": { image: "term-alankara", alt: "Painted interpretation of a plain golden bowl adorned with pearls and a curling vine." },
  "Defamiliarization (Ostranenie)": { image: "term-defamiliarization-ostranenie", alt: "Painted interpretation of an ordinary teapot casting an unexpected bird-shaped shadow." },
  "The Poetic Function of Language": { image: "term-the-poetic-function-of-language", alt: "Painted interpretation of a quill curving into a decorative golden ribbon above an open page." },
  "Fabula and Syuzhet": { image: "term-fabula-and-syuzhet", alt: "Painted interpretation of a straight row of ivory stones beside the same stones rearranged into a spiral." },
  "Literariness": { image: "term-literariness", alt: "Painted interpretation of a book whose pages unfold into a small theatre stage." },
  "The Heresy of Paraphrase": { image: "term-the-heresy-of-paraphrase", alt: "Painted interpretation of an intricate woven tapestry beside a single plain thread." },
  "The Intentional Fallacy": { image: "term-the-intentional-fallacy", alt: "Painted interpretation of a sealed letter from an author beside a closed book and a magnifying glass." },
  "The Affective Fallacy": { image: "term-the-affective-fallacy", alt: "Painted interpretation of a tearful reader beside a closed book under a pool of lamplight." },
  "Close Reading": { image: "term-close-reading", alt: "Painted interpretation of a magnifying glass studying tiny painted marks on an open page." },
  "Sign, Signifier and Signified": { image: "term-sign-signifier-and-signified", alt: "Painted interpretation of a painted tree, its shadow and a small wooden sign linked by gold thread." },
  "Langue and Parole": { image: "term-langue-and-parole", alt: "Painted interpretation of a branching tree of gold lines beside a single singing bird." },
  "Synchrony and Diachrony": { image: "term-synchrony-and-diachrony", alt: "Painted interpretation of a stack of old clock faces beside a single clock with visible gears." },
  "Mytheme": { image: "term-mytheme", alt: "Painted interpretation of several small mythic creature silhouettes joined into a larger pattern." },
  "Narratology": { image: "term-narratology", alt: "Painted interpretation of a ribbon connecting a traveller, a bridge and a distant castle." },
  "The Actantial Model": { image: "term-the-actantial-model", alt: "Painted interpretation of a traveller in the centre of a six-spoked compass with a goal at the far end." },
  "Binary Opposition": { image: "term-binary-opposition", alt: "Painted interpretation of a black swan facing a white swan across a still pool." },
  "Deconstruction": { image: "term-deconstruction", alt: "Painted interpretation of a woven ribbon being gently unravelled to reveal its many strands." },
  "Differance": { image: "term-differance", alt: "Painted interpretation of two footprints fading into a path toward a distant golden horizon." },
  "Logocentrism": { image: "term-logocentrism", alt: "Painted interpretation of a single glowing golden book surrounded by shadowy closed scrolls." },
  "Trace": { image: "term-trace", alt: "Painted interpretation of a faint footprint remaining on a half-erased sandy path." },
  "Aporia": { image: "term-aporia", alt: "Painted interpretation of a traveller hesitating at two paths that both loop back toward a closed gate." },
  "Intertextuality": { image: "term-intertextuality", alt: "Painted interpretation of golden threads connecting the pages of several open books." },
  "The Semiotic and the Symbolic": { image: "term-the-semiotic-and-the-symbolic", alt: "Painted interpretation of flowing coloured brush ribbons passing through a precise golden lattice." },
  "The Unconscious": { image: "term-the-unconscious", alt: "Painted interpretation of an iceberg with a small visible peak and a vast blue shape below the water." },
  "The Oedipus Complex": { image: "term-the-oedipus-complex", alt: "Painted interpretation of an ancient Greek mask beside a family tree and a broken golden crown." },
  "Id, Ego and Superego": { image: "term-id-ego-and-superego", alt: "Painted interpretation of three masks, impulsive red, thoughtful ivory and stern gold, arranged together." },
  "The Collective Unconscious": { image: "term-the-collective-unconscious", alt: "Painted interpretation of several sleeping silhouettes linked by a shared starry sky." },
  "The Mirror Stage": { image: "term-the-mirror-stage", alt: "Painted interpretation of a young child looking at their reflection in a tall mirror." },
  "The Imaginary, Symbolic and Real": { image: "term-the-imaginary-symbolic-and-real", alt: "Painted interpretation of three overlapping frames holding a mirror reflection, a geometric lattice and a rough stone." },
  "Archetype": { image: "term-archetype", alt: "Painted interpretation of a traveller, a wise elder and a shadow figure appearing as three small story emblems." },
  "The Monomyth (Hero's Journey)": { image: "term-the-monomyth-heros-journey", alt: "Painted interpretation of a circular mountain path leaving a cottage and returning to it through a distant sunlit gate." },
  "Base and Superstructure": { image: "term-base-and-superstructure", alt: "Painted interpretation of a strong stone foundation supporting a delicate library and theatre." },
  "Hegemony": { image: "term-hegemony", alt: "Painted interpretation of a soft golden ribbon circling a group of people who hold its ends." },
  "Ideology and Interpellation": { image: "term-ideology-and-interpellation", alt: "Painted interpretation of a person turning toward a lantern held above a doorway." },
  "Aura": { image: "term-aura", alt: "Painted interpretation of a single old painted portrait glowing softly inside an ornate frame." },
  "Structures of Feeling": { image: "term-structures-of-feeling", alt: "Painted interpretation of warm coloured ribbons joining several people in a small street." },
  "Cultural Materialism": { image: "term-cultural-materialism", alt: "Painted interpretation of a theatre stage standing above visible books, coins and workers' tools." },
  "Encoding and Decoding": { image: "term-encoding-and-decoding", alt: "Painted interpretation of a folded message passing between two hands, with a wax seal and an opened scroll." },
  "Gynocriticism": { image: "term-gynocriticism", alt: "Painted interpretation of a woman studying a shelf of books beside a female portrait." },
  "Ecriture Feminine": { image: "term-ecriture-feminine", alt: "Painted interpretation of a woman's hand writing flowing gold brushstrokes that turn into leaves." },
  "Gender Performativity": { image: "term-gender-performativity", alt: "Painted interpretation of a figure choosing between several theatrical costumes and masks." },
  "Heteronormativity": { image: "term-heteronormativity", alt: "Painted interpretation of paired silhouettes inside a golden frame with other silhouettes beyond it." },
  "The Implied Reader": { image: "term-the-implied-reader", alt: "Painted interpretation of an empty reading chair with a warmly lit open book waiting on it." },
  "Horizon of Expectations": { image: "term-horizon-of-expectations", alt: "Painted interpretation of a reader looking toward a sunrise across a broad horizon." },
  "Interpretive Communities": { image: "term-interpretive-communities", alt: "Painted interpretation of a diverse small group gathered around the same open book." },
  "Self-Fashioning": { image: "term-self-fashioning", alt: "Painted interpretation of a person choosing a mask before a mirror beside a neatly dressed portrait." },
  "Discourse": { image: "term-discourse", alt: "Painted interpretation of interweaving speech ribbons moving between several people." },
  "Power/Knowledge": { image: "term-power-knowledge", alt: "Painted interpretation of a golden key beside an open book beneath a watchful eye." },
  "Episteme": { image: "term-episteme", alt: "Painted interpretation of a constellation of connected books and lenses under a broad arch." },
  "The Other": { image: "term-the-other", alt: "Painted interpretation of a solitary figure standing outside a brightly lit circular gathering." },
  "The Subaltern": { image: "term-the-subaltern", alt: "Painted interpretation of a quiet figure behind a high window holding a small closed book." },
  "Hybridity": { image: "term-hybridity", alt: "Painted interpretation of two different climbing plants intertwining around a shared arch." },
  "Mimicry and Ambivalence": { image: "term-mimicry-and-ambivalence", alt: "Painted interpretation of a theatre mask beside its reflection in a cracked mirror." },
  "The Metanarrative": { image: "term-the-metanarrative", alt: "Painted interpretation of one enormous scroll arching over several different small books." },
  "Hyperreality": { image: "term-hyperreality", alt: "Painted interpretation of a glowing painted garden inside a mirror brighter than the garden outside it." },
  "Historiographic Metafiction": { image: "term-historiographic-metafiction", alt: "Painted interpretation of an old history book opening into a stage while a hand arranges its little scenery." },
};

// Part card aur chapter card, dono ki tasveer isi se banti hai.
function pic(image, alt) {
  if (!image) return null;
  return {
    src: ASSETS + image + ".webp",
    small: ASSETS + image + "-240.webp",
    alt: alt || ""
  };
}

// TERM BUTTONS (owner, 2026-11-25: "ye jo list hai, unke buton bana do, ek patti jo puri idhar se udhar,
// uske beech naam, click karne se seedha article khulega"). Chapter card ke andar har term ek poori-chaudai
// wali patti hai. Har term ka apna article hota hai: /notes/term-<naam>/ (Pages CMS me folder ka naam
// `term-<naam>`, jaise term-simile). Jab tak article nahi, patti link nahi hoti (404 nahi chahiye).
//
// ARTICLE AANE PAR: us term ka naam yahan `liveTerms` me likho (bilkul waisa jaisa upar sub list me hai).
// Build tab tak nahi chalega jab tak notes/term-<naam>/index.md maujood na ho, ya naam galat ho.
const liveTerms = [
  // "Simile",
];
// Kisi term ka article kisi aur naam se likha ho to yahan override: { "Simile": "term-simile-and-metaphor" }
const termSlugOverrides = {};

function termSlug(name) {
  return termSlugOverrides[name] || "term-" + name
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/['\u2019]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

const seenSlugs = {};
const seenNames = {};
parts.forEach(function (p) {
  p.chapters.forEach(function (c) {
    (c.sub || []).forEach(function (t) {
      const slug = termSlug(t);
      if (seenSlugs[slug]) throw new Error("keyTerms.js: two terms make the article address '" + slug + "': " + seenSlugs[slug] + " and " + t);
      seenSlugs[slug] = t;
      seenNames[t] = slug;
    });
  });
});
liveTerms.forEach(function (name) {
  if (!seenNames[name]) throw new Error("keyTerms.js: liveTerms has '" + name + "', which is not a term in the lists");
  const file = path.join(__dirname, "..", "notes", seenNames[name], "index.md");
  if (!fs.existsSync(file)) throw new Error("keyTerms.js: '" + name + "' is in liveTerms but notes/" + seenNames[name] + "/index.md does not exist");
});

let counter = 0;

module.exports = parts.map(function (p, i) {
  const prev = parts[i - 1];
  const next = parts[i + 1];
  const chapters = p.chapters.map(function (c) {
    counter += 1;
    const terms = (c.sub || []).map(function (name) {
      const slug = termSlug(name);
      const artwork = termArtwork[name];
      return {
        name: name,
        slug: slug,
        href: "/notes/" + slug + "/",
        // Term ka strip khulta hai jab uska article maujood ho. `liveTerms` me likha naam
        // bhi chalta hai (purani lines waisi hi), par /admin/upload-article/ se naya
        // term article publish karne par kuch likhna nahi padta (owner, 2026-11-26).
        live: liveTerms.indexOf(name) !== -1 || fs.existsSync(path.join(__dirname, "..", "notes", slug, "index.md")),
        picture: artwork ? { src: ASSETS + artwork.image + ".webp", alt: artwork.alt } : null
      };
    });
    return Object.assign({}, c, {
      n: counter,
      picture: pic(c.image, c.alt),
      sub: terms,
      strips: true,
      termsLive: terms.filter(function (t) { return t.live; }).length
    });
  });
  return Object.assign({}, p, {
    number: i + 1,
    href: BASE + p.slug + "/",
    count: p.chapters.length,
    chapters: chapters,
    // Is series me khulne wali cheez term ka article hai (chapter ka card sirf dibba hai).
    liveCount: chapters.reduce(function (n, c) { return n + c.termsLive; }, 0),
    picture: pic(p.image, p.alt),
    prev: prev ? { name: prev.name, href: BASE + prev.slug + "/", number: i } : null,
    next: next ? { name: next.name, href: BASE + next.slug + "/", number: i + 2 } : null
  });
});
