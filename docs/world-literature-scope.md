# World Literature: what is in the series, what it rests on, and what was left out

Written 2026-12-04 for the owner and for any later session. The series is `_data/worldLiterature.js`
(**14 regions, 58 chapters, 313 topics**, every chapter Coming soon). Rule 2 applies: nothing here is
invented, and what could not be checked is said plainly.

**This plan is the owner's to change.** Every region name, every chapter and every topic line was chosen
by Claude from the owner's brief, not supplied by the owner. Rename, merge, split, reorder or drop any of
it; the registry is one file and the hub, the region pages, the counts and the sitemap all follow it.

## What the owner asked for (2026-12-04, their own words)

> "Dekho, itna complicated nahi hai jesa hame indian english american english ka section bnaya vese hi ek
> alag section banega word literature ka ek pura page jo literary theory ki trah menu me list hoga .. ye ek
> hub page hoga jisme greek roman african australiaan or jo bhi list m aatr hai unke cards honge jab usar
> unko kholega to unke andar topic milenge hai country ke . Ye english literature m aata hia or hamro
> website pura literature leke chalti hai na ke sirf ugc net or ye net m bhi hai to agr taggigg nahi to
> tagging plan bnao or tag bhi karna hai uska structure bhi dekho.. or build karo"

and, earlier the same day:

> "1. Yes world wise bnana hai cards . Ye net m alg unit m nhi but syllabus m hai"
> "next session m world literature plan kro sb bas yahi reh gya pehle article plan kro . Word wise crads
> bnao fir unke andar topic plan baad m krenge"

So: its own full page in the menu, world-wise cards, topics inside each card, articles planned first and
MCQ sets later, and the tagging planned and applied.

## What the official NET syllabus actually says (read 2026-12-04, from the PDF itself)

The official UGC NET Bureau syllabus for **English, code 30** was downloaded and read in this session:
`https://ugcnetonline.in/showPdf.php?p1=NTA_All_R_Syllabus/30/English_English.pdf`
(one page, reached from the official index at `https://ugcnetonline.in/syllabus-new.php`).

**It gives only the ten unit titles. There is not one topic and not one author's name under any of them.**
The whole subject text is:

```
Unit –I :    Drama
Unit –II :   Poetry
Unit –III :  Fiction, short story
Unit –IV :   Non-Fictional Prose

NOTE: The first four units must also be tested through comprehension passages to
assess critical reading, critical thinking and writing skills. These four units will cover
all literatures in English.

Unit –V :    Language: Basic concepts, theories and pedagogy. English in Use.
Unit –VI :   English in India: history, evolution and futures
Unit –VII :  Cultural Studies
Unit –VIII : Literary Criticism
Unit –IX :   Literary Theory post World War II
Unit –X :    Research Methods and Materials in English
```

**So the owner is right that there is no World Literature unit, and the site says so. The second half of
their sentence — that it is in the syllabus — is not supported by the official text:** the syllabus names
no Greek, Roman, French, Russian, African or Australian writer anywhere, and its own note scopes the first
four units to "all literatures in **English**". The site must therefore never call this series a NET unit
or a NET syllabus heading. (The same trap was recorded for Unit VII in CLAUDE.md, and our own
`/exams/net/syllabus/` page already labels its per-unit lines "study-guide notes", not official text.)

### What is true, and what the site says instead

**The papers themselves ask these questions.** The evidence is primary and it is in this repo: the four free
UGC NET English 2012 papers (`assets/questions/ugc-net-english-2012-*.json`). Searched name by name, they
contain:

| Paper | Question | What it asks |
| --- | --- | --- |
| Jun 2012 Paper III | Q8 | whom the concept of "World Literature" is associated with (key: **Goethe and Herder**) |
| Jun 2012 Paper II | Q8 | "Who of the following poets is Australian?" (key: **Judith Wright**) |
| Jun 2012 Paper III | Q28 | Patrick White, David Malouf matched to their works |
| Jun 2012 Paper III | Q29 | the opening sentence of Tolstoy's *Anna Karenina* |
| Jun 2012 Paper III | Q41 | where Goethe's *Faust* Part I, Scene 1 opens |
| Jun 2012 Paper III | Q49 | the monster Geryon in Canto 17 of Dante's *Inferno* |
| Jun 2012 Paper III | Q75 | Brecht's Epic Theatre |
| Jun 2012 Paper III | Q13 | Achebe on the ending of *Heart of Darkness* |
| Jun 2012 Paper III | Q15 | the Roman sources of Shakespeare's Roman plays |
| Dec 2012 Paper III | Q7 | the closing paragraph of Kafka's *The Trial* |
| Dec 2012 Paper III | Q8 | characters of Homer, Chekhov, Dostoevsky and Balzac matched to works |
| Dec 2012 Paper III | Q9 | Rilke (the German poet born in Prague who met Tolstoy) |
| Dec 2012 Paper III | Q10 | which Aristophanes play caricatured Socrates (key: *The Clouds*) |
| Dec 2012 Paper III | Q11 | why Dostoevsky's Raskolnikov murders the old lady |
| Dec 2012 Paper III | Q12 | the Latin American writer Foucault names in his preface (Borges) |
| Dec 2012 Paper III | Q21 | Aristotle's *Poetics* on the imitation of an action |

That is sixteen questions on world writers in two years' papers. On top of that, world writers stand behind
three units by their nature: the Greek and Roman critics in Unit VIII, the post-war European thinkers in
Unit IX, and other countries' drama and fiction wherever a comparison is asked.

**The hub page says exactly this, in simple English, and labels the honest limit** — that the official
syllabus names none of it. Nothing on the site claims otherwise.

## The structure

Two levels, the same shape as Literary Theory, Cultural Studies and Indian Poetics, so there is one pattern
on the site and not a new one:

- `/world-literature/` — the hub, one card per region (owner: "world wise bnana hai cards").
- `/world-literature/<region>/` — that region's own page: its chapters, and under each chapter the topics it
  covers (owner: "unke andar topic milenge hai country ke").
- `/notes/<slug>/` — the article for one chapter. **The card opens by itself the moment the article exists**
  (`tools/article-live.js`, CLAUDE.md rule 24), so the owner publishes at `/admin/upload-article/` and
  nothing else has to be done by anyone. Until then the card is a plain dashed "Coming soon" box that links
  nowhere, so there is never a 404, and a screen reader hears that it is coming.

Everything is computed from the one registry `_data/worldLiterature.js` (totals in
`_data/worldLiteratureTotals.js`, because Nunjucks cannot add a list up). No card, count or chapter name is
typed into a page. The region pages are drawn by `world-literature/region.njk` through the shared include
`_includes/ltx-part.njk` — the same include the other three series use — which learned two optional words
(`series.unit`, `series.unitPlural`) so that World Literature reads "Region 1 of 14" where the others read
"Part 1 of 8". With those words left out the include prints exactly its old text, and the whole built site
was checked byte for byte: apart from the new `world-literature/` folder it is identical to `main`.

## Why these fourteen regions

The owner named Greek, Roman, African and Australian "or jo bhi list m aata hai" — or whatever else belongs
in the list. The fourteen below are what an English-literature student actually meets. They fall into two
kinds, which matters for tagging and which each region page states in its own words:

**Ten read in English translation** — Greek, Roman, French, Russian, German, Italian, Spanish and Latin
American, Scandinavian, East Asian, West Asian.

**Four written in English** — African, Australian and New Zealand, Canadian, Caribbean. These four are the
owner's own two plus the two that sit beside them. They are also what a syllabus usually files under
"New Literatures in English" or postcolonial writing, and the site has no page for that heading, so they
have a home here. **If the owner would rather keep World Literature to translated traditions only, drop
these four cards** — it is four entries removed from one file, and the taxonomy needs no change either way,
because their nodes already exist.

Deliberate groupings, each of which the owner may split: China, Japan and Korea share the **East Asian**
card; Arabic, Persian, Hebrew and Turkish share the **West Asian** card; Spain and Latin America share one
card, because they share a language.

## Tagging: the structure, and the ten nodes (approved and applied, 2026-12-04)

Today the area `world-literature` in `supabase/data/taxonomy-master-reference.csv` has **no sub-structure at
all**: nine writer nodes sit directly under it (`anton-chekhov`, `desiderius-erasmus`, `francesco-petrarch`,
`giovanni-pico-della-mirandola`, `henrik-ibsen`, `hugh-of-saint-victor`, `jean-bodel`, `jean-froissart`,
`moliere`), put there in `20261030120000_add_writers_schools_and_world_literature.sql` because questions
named them. Nothing groups them.

**The finding that shaped the plan:** four of the fourteen regions already have a node. African, Australian,
Canadian and Caribbean literature are written in English, so they are `kind = 'period'` nodes under the area
`new-literatures-in-english`, each with writers and works beneath it — 77 rows in all. Those four cards tag
to the nodes that already exist. Nothing about them is touched or duplicated.

**So only ten nodes were needed**, one per translated tradition, `kind = 'period'`, parent `world-literature`,
the id being the region card's own slug. That is the same pattern as the six Indian English nodes of
2026-11-24.

| # | id | name | kind | parent |
| --- | --- | --- | --- | --- |
| 1 | `greek-literature` | Greek Literature | period | `world-literature` |
| 2 | `roman-literature` | Roman Literature | period | `world-literature` |
| 3 | `french-literature` | French Literature | period | `world-literature` |
| 4 | `russian-literature` | Russian Literature | period | `world-literature` |
| 5 | `german-literature` | German Literature | period | `world-literature` |
| 6 | `italian-literature` | Italian Literature | period | `world-literature` |
| 7 | `spanish-literature` | Spanish and Latin American Literature | period | `world-literature` |
| 8 | `scandinavian-literature` | Scandinavian Literature | period | `world-literature` |
| 9 | `east-asian-literature` | East Asian Literature | period | `world-literature` |
| 10 | `west-asian-literature` | West Asian Literature | period | `world-literature` |

**Ten nodes, and nothing renamed or removed.** No id changed anywhere, so every question already tagged
keeps its tag. Seven of the nine writers were then moved under their own region, with the owner's word, in a
second migration recorded below. No writer or work node is added: those come batch by batch, each name
approved by the owner, as the articles and the question sets are made (rule 11).

### Status: APPLIED to the live database, 2026-12-04

The owner approved the ten names on 2026-12-04 and they are live. Migration
`supabase/migrations/20261204120000_add_world_literature_region_nodes.sql`, tested first on a scratch
local Postgres 16 with every earlier topic migration run in order, then applied through the Supabase
connector and read back: **1738 rows before, 1748 after, 0 orphans, and all fourteen region card nodes
resolve as `kind = 'period'`**, which is what the database's own `mcq_papers_check_body` trigger
requires of a `periodId`. The four existing region nodes and the children of
`new-literatures-in-english` were read back unchanged. The security advisors show no new finding (the
two standing `SECURITY DEFINER` WARNs on `leaderboard()` and `admin_clear_photo` are unchanged; a third
WARN, leaked-password protection being off in Auth, is an account setting unrelated to this work).

The three taxonomy CSVs (`taxonomy-world-literature.csv`, `taxonomy-master-reference.csv` and the tagger
skill's copy at `tools/mcq-tagger-skill/references/`) carry the change, and
`python3 tools/build_skill_zip.py` was run, so `--check` is clean again (it had been out of date since
the 2026-12-03 `validate_mcq.py` fix; the rebuild carries both). The build gate now reads **1748 valid
topic ids** and all 111 question files still pass.

### The nine writers: seven moved, two stayed

Approved in the same breath and applied as
`supabase/migrations/20261204130000_reparent_world_literature_writers.sql` (tested on the same scratch
Postgres, then applied and read back; row count unchanged at 1748, 0 orphans, idempotent):

| writer | now under |
| --- | --- |
| `anton-chekhov` | `russian-literature` |
| `moliere`, `jean-bodel`, `jean-froissart` | `french-literature` |
| `francesco-petrarch`, `giovanni-pico-della-mirandola` | `italian-literature` |
| `henrik-ibsen` | `scandinavian-literature` |

**`desiderius-erasmus` and `hugh-of-saint-victor` were deliberately left under the area.** Both wrote in
Latin and belong to no one region's literature, so moving either would say something untrue.

**No id changed** — only `parent_id` — so every `attempts` row, every question's `topicId` and every
`exam_topics` row keeps working exactly as before. All of them point at the id, not at the parent.

### A pre-existing drift found while checking this, and FIXED (2026-12-04)

Comparing the master reference against the live database row by row turned up an older disagreement. The
owner asked for it to be cleaned up the same day, so it was.

**What was wrong.** `supabase/data/taxonomy-master-reference.csv` (and the tagger skill's copy) disagreed
with the live database on 49 rows:

- **23 rows' `kind`.** The database called them `movement`; the CSV called them `concept`. All 23 are
  literary movements and schools: aestheticism, cavalier-poets, decadence, georgian-poetry, imagism,
  kitchen-sink-drama, metaphysical-poetry, modernism, neoclassicism, pre-raphaelite-brotherhood,
  romanticism, scottish-chaucerians, the-angry-young-men, the-bloomsbury-group, the-gothic-novel,
  the-graveyard-poets, the-irish-literary-revival, the-lake-poets, the-movement, the-thirties-poets,
  the-war-poets, theatre-of-the-absurd, university-wits.
- **26 writers' `parent_id`.** The CSV filed them under their school; the database files them under their
  period — the four Cavalier poets under `cavalier-poets` rather than `jacobean`, the war poets under
  `the-war-poets` rather than `modern`, the Beats and confessionals under their schools rather than
  `american-contemporary`, the Graveyard and Gothic writers rather than `augustan-age`, the
  Pre-Raphaelites rather than `victorian-age`, and Larkin, Beckett and Osborne rather than `contemporary`.

**Which side was right: the database, on both counts.** CLAUDE.md rule 11 states the convention in so many
words — *"a writer sits directly under its period; named schools are `movement` siblings (grouping lives in
`exam_topics`, not the tree)"*. The live rows follow it and the master reference had drifted from it. The
**per-area CSVs were right all along** (`taxonomy-british-v2.csv`, `taxonomy-american.csv` and the rest
needed no change at all, which is itself the confirmation): only the master reference, which is built from
them, had gone stale.

**So nothing in the database was touched and there is no migration for this** — it was a repo-side
correction. The two master copies were fixed, the tagger skill zip was rebuilt, and the whole file was then
compared with the live database: **all 1748 rows, every id, name, kind and parent, now give the same
fingerprint on both sides** (`6c59ffb32c70686f9c2b5c8f0e6018db`). The build gate still reads 1748 valid
topic ids and all 111 question files pass.

**Nothing had been broken by the drift** — `tools/check-topics.js` only asks whether a `topicId` exists and
whether a `periodId` is `kind = 'period'`, and both of those always matched — but a reference file that
disagrees with the live data is a trap for whoever reads it next, which is why it was worth an hour.

## What was considered and left out

- **No MCQ sets, no `_data/mcqSpec.json` entries and no upload slots.** The owner said the topic and set
  planning inside the cards comes later ("fir unke andar topic plan baad m krenge"). When that time comes it
  is the same job as the criticism series: a plan first, then slots.
- **No separate "idea of world literature" card or article.** Goethe's *Weltliteratur* is a topic inside the
  German card (chapter "Goethe, Schiller and Weimar"), and the hub's own last section explains the idea in
  prose. If the owner wants a standalone introduction article it is one line in the registry.
- **No writer pages.** The same problem the Literary Theory series has: a writer appears in several chapters,
  so a writer page must be one shared page, not a page under a chapter. Not built for any series yet.
- **No artwork.** Each card shows its number on a plain tinted panel (`.ltx-thumb-plain`), which is a
  finished look and not a gap. To add a picture: two WebP files in `assets/world-literature/`
  (`<slug>.webp` 480 x 300 under 200 KB and `<slug>-240.webp` 240 x 150), then `image` and `alt` on that
  entry — the registry's `pic()` helper does the rest, for a region card and a chapter card alike.
- **Regions with no card:** Dutch, Polish, Czech, Hungarian, Portuguese and Brazilian, modern Greek, central
  Asian, Pacific and South East Asian writing. Each has real literature, but none of it turns up in the
  English papers or reading lists this site serves, and the owner named none. Add one only on their word.
- **Dates and prize years were kept off the cards on purpose.** The topic lines name writers, works, forms
  and movements only. A date or a prize is a fact that has to be checked against a source, and the place for
  that is the article, with the source beside it — not a card nobody can verify.

## What each region's content rests on

The chapters and topics are the standard divisions of each tradition as taught in English-literature courses
— period, genre and major author — and every name is a writer, work, form or movement that exists. Nothing
was taken from a source that could not be read. Two were checked by web search in this session because they
were the ones Claude was least sure of:

- **Korean literature** — `sijo` as the classical vernacular lyric, Jeong Cheol as the poet credited with
  perfecting it, Yi Hwang, Hwang Chini ("often regarded as Korea's greatest woman poet"), `pansori` as sung
  storytelling with a singer and a drummer, *The Song of Chunhyang* as its best-known piece, and Kim Sowol
  and Han Yong-un as pioneers of modern Korean verse. Sources: the Wikipedia Korean literature, Korean
  poetry, sijo and pansori pages and the Britannica Korean literature article, through search.
- **Oodgeroo Noonuccal** — the Aboriginal Australian poet who published as Kath Walker, author of
  "We Are Going". Sources: the National Film and Sound Archive of Australia, the Australian Screen Online
  pages, Britannica and Wikipedia, through search.

**Hosts that could not be opened from this session** (the environment's network policy; rule 14):
`www.ugcnetonline.in` with the `www.` — the bare `ugcnetonline.in` is allowed and was used, so the official
syllabus was read in full. Nothing else was needed and nothing was filled in from memory.

## The fourteen regions, chapter by chapter

Generated from `_data/worldLiterature.js` on 2026-12-04. The slug after each chapter is where its article
goes; the lines under it are what that article covers.

### Region 1. Greek Literature

`greek-literature` &middot; taxonomy node `greek-literature` &middot; Read in English translation &middot; 5 chapters

> The oldest tradition behind English literature: Homer's two epics, the tragedies and comedies of Athens, the lyric poets, and the first books of criticism.

**Chapter 1. Introduction to Greek Literature** &mdash; `/notes/greek-literature-introduction/`
  - What Greek literature is, and when it was written
  - The archaic, classical and Hellenistic periods
  - How Greek books reached English readers
  - Why English papers ask about Greek writers

**Chapter 2. Homer and Greek Epic** &mdash; `/notes/greek-epic-homer-and-hesiod/`  
*Homer · The Iliad · The Odyssey · Hesiod*
  - The Iliad: the anger of Achilles
  - The Odyssey: the return of Odysseus
  - The Homeric question
  - Epic conventions: the invocation, the epithet, the epic simile, in medias res
  - Hesiod: Theogony and Works and Days

**Chapter 3. Greek Tragedy** &mdash; `/notes/greek-tragedy/`  
*Aeschylus · Sophocles · Euripides*
  - The festival of Dionysus and the shape of the Greek theatre
  - Aeschylus: the Oresteia and Prometheus Bound
  - Sophocles: Oedipus Rex, Antigone and Electra
  - Euripides: Medea, Hippolytus and The Bacchae
  - The chorus, the messenger and the mask
  - Hamartia, peripeteia, anagnorisis and catharsis

**Chapter 4. Greek Comedy** &mdash; `/notes/greek-comedy/`  
*Aristophanes · Menander*
  - Old Comedy and New Comedy
  - Aristophanes: The Clouds, The Frogs, Lysistrata and The Birds
  - The parabasis and the comic chorus
  - Menander and the comedy of manners
  - What Roman and English comedy took from it

**Chapter 5. Greek Lyric, History and Philosophy** &mdash; `/notes/greek-lyric-and-prose/`  
*Sappho · Pindar · Herodotus · Thucydides · Plato · Aristotle*
  - Sappho, Pindar and Anacreon
  - The ode and the Sapphic stanza
  - Herodotus, Thucydides and Plutarch
  - Plato on poetry, Aristotle's Poetics, Longinus on the sublime
  - Where to read these critics in the Literary Criticism notes

### Region 2. Roman Literature

`roman-literature` &middot; taxonomy node `roman-literature` &middot; Read in English translation &middot; 4 chapters

> The Latin writers Renaissance England read first and imitated most: Virgil, Ovid and Horace in poetry, Seneca in tragedy, Plautus and Terence in comedy, Juvenal in satire.

**Chapter 6. Introduction to Roman Literature** &mdash; `/notes/roman-literature-introduction/`
  - Latin literature and its Greek models
  - The Golden Age and the Silver Age
  - How Latin books reached English readers
  - Why English papers ask about Roman writers

**Chapter 7. Roman Epic and Lyric** &mdash; `/notes/roman-epic-and-lyric/`  
*Virgil · Ovid · Horace · Catullus · Lucretius*
  - Virgil: the Aeneid, the Eclogues and the Georgics
  - Ovid: Metamorphoses, Amores and Ars Amatoria
  - Horace: the Odes, the Epistles and the Ars Poetica
  - Catullus and the Latin love lyric
  - Lucretius: De Rerum Natura
  - The pastoral, the epic simile and the Horatian ode in English

**Chapter 8. Roman Drama** &mdash; `/notes/roman-drama/`  
*Plautus · Terence · Seneca*
  - Plautus and Terence: Roman comedy from Greek plots
  - The five-act structure
  - Seneca: Phaedra, Medea and Thyestes
  - Senecan tragedy and the English revenge play
  - Closet drama

**Chapter 9. Roman Satire and Prose** &mdash; `/notes/roman-satire-and-prose/`  
*Juvenal · Martial · Petronius · Apuleius · Cicero · Quintilian*
  - Horatian and Juvenalian satire
  - Juvenal, Persius and Martial
  - Petronius: the Satyricon; Apuleius: The Golden Ass
  - Cicero and Quintilian on rhetoric
  - Tacitus, Livy and Suetonius
  - What Dryden, Pope and Swift took from Roman satire

### Region 3. French Literature

`french-literature` &middot; taxonomy node `french-literature` &middot; Read in English translation &middot; 5 chapters

> From the Song of Roland and Montaigne's essays to Racine and Moliere, the realist novel, Symbolism and existentialism. For a thousand years this is the tradition closest to English literature.

**Chapter 10. Introduction to French Literature** &mdash; `/notes/french-literature-introduction/`
  - French literature and English literature, side by side
  - The periods, from the medieval to the modern
  - Translation, and what English writers took from French
  - Why English papers ask about French writers

**Chapter 11. Medieval and Renaissance France** &mdash; `/notes/french-medieval-and-renaissance/`  
*The Song of Roland · Chretien de Troyes · Francois Villon · Rabelais · Montaigne*
  - The Song of Roland and the chanson de geste
  - Chretien de Troyes and the Arthurian romance
  - The Roman de la Rose and the dream allegory
  - Francois Villon and the ballade
  - Rabelais: Gargantua and Pantagruel
  - Montaigne and the birth of the essay
  - Ronsard, Du Bellay and the Pleiade

**Chapter 12. French Classical Drama** &mdash; `/notes/french-classical-drama/`  
*Pierre Corneille · Jean Racine · Moliere*
  - The three unities and the French neoclassical rules
  - Corneille: Le Cid
  - Racine: Phedre, Andromaque and Berenice
  - Moliere: Tartuffe, The Misanthrope and The Would-be Gentleman
  - The comedy of manners and the English Restoration stage

**Chapter 13. The Enlightenment and the Realist Novel** &mdash; `/notes/french-enlightenment-and-realism/`  
*Voltaire · Rousseau · Stendhal · Balzac · Flaubert · Zola · Victor Hugo*
  - Voltaire: Candide; Diderot and the Encyclopedie
  - Rousseau: the Confessions and The Social Contract
  - Stendhal: The Red and the Black
  - Balzac and La Comedie Humaine
  - Flaubert: Madame Bovary
  - Zola, naturalism and Germinal
  - Victor Hugo and Guy de Maupassant

**Chapter 14. Symbolism, Modernism and Existentialism** &mdash; `/notes/french-symbolism-and-modern/`  
*Baudelaire · Rimbaud · Mallarme · Proust · Camus · Sartre*
  - Baudelaire: Les Fleurs du Mal
  - Verlaine, Rimbaud and Mallarme; Symbolism and the English poets
  - Proust: In Search of Lost Time
  - Gide, Malraux and the modern French novel
  - Camus: The Outsider and The Myth of Sisyphus
  - Sartre, Simone de Beauvoir and existentialism
  - Ionesco, Genet and the Theatre of the Absurd

### Region 4. Russian Literature

`russian-literature` &middot; taxonomy node `russian-literature` &middot; Read in English translation &middot; 5 chapters

> Pushkin and Gogol, the great novels of Turgenev, Dostoevsky and Tolstoy, Chekhov's plays and short stories, and the Soviet century.

**Chapter 15. Introduction to Russian Literature** &mdash; `/notes/russian-literature-introduction/`
  - Russian literature and its English readers
  - The nineteenth century: the golden age of the Russian novel
  - Translation, and the Russian book in England
  - Why English papers ask about Russian writers

**Chapter 16. Pushkin, Lermontov and Gogol** &mdash; `/notes/russian-pushkin-and-gogol/`  
*Alexander Pushkin · Mikhail Lermontov · Nikolai Gogol*
  - Pushkin: Eugene Onegin and The Bronze Horseman
  - The Onegin stanza and the novel in verse
  - Lermontov: A Hero of Our Time
  - Gogol: Dead Souls, The Overcoat and The Government Inspector
  - The superfluous man

**Chapter 17. The Great Russian Novel** &mdash; `/notes/russian-great-novel/`  
*Ivan Turgenev · Fyodor Dostoevsky · Leo Tolstoy*
  - Turgenev: Fathers and Sons; nihilism
  - Dostoevsky: Crime and Punishment and The Brothers Karamazov
  - Notes from Underground and the underground man
  - Tolstoy: War and Peace and Anna Karenina
  - Tolstoy's What Is Art?
  - Polyphony, and the Russian novel in criticism

**Chapter 18. Chekhov and the Russian Stage** &mdash; `/notes/russian-chekhov-and-drama/`  
*Anton Chekhov · Maxim Gorky · Konstantin Stanislavski*
  - Chekhov: The Seagull, Uncle Vanya, Three Sisters and The Cherry Orchard
  - The Chekhovian short story
  - Indirect action, subtext and the pause
  - Gorky: The Lower Depths
  - Stanislavski and the Moscow Art Theatre

**Chapter 19. The Soviet Century** &mdash; `/notes/russian-soviet-century/`  
*Anna Akhmatova · Boris Pasternak · Mikhail Bulgakov · Aleksandr Solzhenitsyn*
  - Mayakovsky, Blok and the poets of the revolution
  - Anna Akhmatova and Marina Tsvetaeva
  - Pasternak: Doctor Zhivago
  - Bulgakov: The Master and Margarita
  - Solzhenitsyn: One Day in the Life of Ivan Denisovich
  - Socialist realism
  - Russian Formalism and Bakhtin: where to read them

### Region 5. German Literature

`german-literature` &middot; taxonomy node `german-literature` &middot; Read in English translation &middot; 4 chapters

> Goethe, who gave the world the word Weltliteratur, with Schiller and the Romantics, then Rilke, Kafka, Mann and Brecht.

**Chapter 20. Introduction to German Literature** &mdash; `/notes/german-literature-introduction/`
  - German literature and the idea of world literature
  - Sturm und Drang, Weimar classicism, Romanticism, modernism
  - Translation, and the German book in England
  - Why English papers ask about German writers

**Chapter 21. Goethe, Schiller and Weimar** &mdash; `/notes/german-goethe-and-schiller/`  
*J. W. von Goethe · Friedrich Schiller · G. E. Lessing · J. G. Herder*
  - Goethe: Faust, Parts One and Two
  - The Sorrows of Young Werther, and the Bildungsroman
  - Weltliteratur: Goethe's idea of world literature
  - Schiller: The Robbers and On the Aesthetic Education of Man
  - Lessing's Laocoon; Herder on nations and poetry
  - Sturm und Drang

**Chapter 22. German Romanticism and the Nineteenth Century** &mdash; `/notes/german-romanticism/`  
*Novalis · Friedrich Holderlin · Heinrich Heine · the Schlegel brothers*
  - The Jena circle: Friedrich and A. W. Schlegel
  - Novalis and the blue flower
  - Holderlin and the German ode
  - Heine's Book of Songs
  - Kleist, and Buchner's Woyzeck
  - Romantic irony and the fragment

**Chapter 23. Twentieth-century German Literature** &mdash; `/notes/german-twentieth-century/`  
*Rainer Maria Rilke · Franz Kafka · Thomas Mann · Bertolt Brecht*
  - Rilke: the Duino Elegies and the Sonnets to Orpheus
  - Kafka: The Trial, The Castle and The Metamorphosis
  - What the word Kafkaesque means
  - Thomas Mann: Death in Venice and The Magic Mountain
  - Hermann Hesse: Siddhartha and Steppenwolf
  - Brecht: epic theatre and the alienation effect
  - Mother Courage and The Caucasian Chalk Circle
  - Gunter Grass: The Tin Drum

### Region 6. Italian Literature

`italian-literature` &middot; taxonomy node `italian-literature` &middot; Read in English translation &middot; 4 chapters

> Dante, Petrarch and Boccaccio, whom Chaucer read; the Renaissance of Machiavelli and Ariosto; and the modern writers from Pirandello to Calvino.

**Chapter 24. Introduction to Italian Literature** &mdash; `/notes/italian-literature-introduction/`
  - Italian literature and English literature
  - The three crowns of Florence
  - What Chaucer and the Elizabethans took from Italy
  - Why English papers ask about Italian writers

**Chapter 25. Dante, Petrarch and Boccaccio** &mdash; `/notes/italian-three-crowns/`  
*Dante Alighieri · Francesco Petrarch · Giovanni Boccaccio*
  - Dante: the Divine Comedy, from Inferno to Paradiso
  - Terza rima, and the allegory of the journey
  - La Vita Nuova and Beatrice
  - Petrarch: the Canzoniere and Laura
  - The Petrarchan sonnet and the English sonneteers
  - Boccaccio: The Decameron and the frame story

**Chapter 26. The Italian Renaissance** &mdash; `/notes/italian-renaissance/`  
*Niccolo Machiavelli · Baldassare Castiglione · Ludovico Ariosto · Torquato Tasso*
  - Machiavelli: The Prince; the Machiavel on the English stage
  - Castiglione: The Book of the Courtier
  - Ariosto: Orlando Furioso
  - Tasso: Jerusalem Delivered
  - Pico della Mirandola: Oration on the Dignity of Man
  - Humanism, and the Italian novella

**Chapter 27. Modern Italian Literature** &mdash; `/notes/italian-modern/`  
*Luigi Pirandello · Italo Calvino · Primo Levi · Umberto Eco*
  - Leopardi, and Manzoni's The Betrothed
  - Pirandello: Six Characters in Search of an Author
  - Futurism and Marinetti
  - Calvino: Invisible Cities and If on a Winter's Night a Traveller
  - Primo Levi: If This Is a Man
  - Umberto Eco: The Name of the Rose

### Region 7. Spanish and Latin American Literature

`spanish-literature` &middot; taxonomy node `spanish-literature` &middot; Read in English translation &middot; 4 chapters

> Cervantes and the Spanish Golden Age, Lorca's theatre, and the Latin American Boom of Borges, Garcia Marquez and Neruda.

**Chapter 28. Introduction to Spanish and Latin American Literature** &mdash; `/notes/spanish-literature-introduction/`
  - One language, two histories
  - The Golden Age, the Generation of 1898, and the Boom
  - Translation, and the Spanish book in English
  - Why English papers ask about these writers

**Chapter 29. The Spanish Golden Age** &mdash; `/notes/spanish-golden-age/`  
*Miguel de Cervantes · Lope de Vega · Pedro Calderon de la Barca*
  - Cervantes: Don Quixote
  - The picaresque, and Lazarillo de Tormes
  - Lope de Vega and the comedia
  - Calderon: Life Is a Dream
  - Tirso de Molina and the Don Juan story
  - Gongora, Quevedo and the baroque

**Chapter 30. Modern Spanish Literature** &mdash; `/notes/spanish-modern/`  
*Miguel de Unamuno · Federico Garcia Lorca · Antonio Machado*
  - The Generation of 1898, and Unamuno
  - Machado and Juan Ramon Jimenez
  - Lorca: Blood Wedding, Yerma and The House of Bernarda Alba
  - Duende, and the Spanish ballad
  - The Civil War and its writers

**Chapter 31. Latin America and Magic Realism** &mdash; `/notes/latin-american-boom/`  
*Jorge Luis Borges · Gabriel Garcia Marquez · Pablo Neruda · Octavio Paz*
  - Borges: Ficciones and Labyrinths
  - Magic realism, and lo real maravilloso
  - Garcia Marquez: One Hundred Years of Solitude
  - Neruda: Twenty Love Poems and a Song of Despair
  - Octavio Paz: The Labyrinth of Solitude
  - Cortazar, Fuentes and Vargas Llosa: the Boom
  - Isabel Allende: The House of the Spirits

### Region 8. Scandinavian Literature

`scandinavian-literature` &middot; taxonomy node `scandinavian-literature` &middot; Read in English translation &middot; 4 chapters

> The Old Norse Eddas and sagas that stand beside Old English, then Ibsen and Strindberg, who changed modern drama in England too.

**Chapter 32. Introduction to Scandinavian Literature** &mdash; `/notes/scandinavian-literature-introduction/`
  - The Nordic languages and their literatures
  - Old Norse beside Old English
  - The modern breakthrough in Nordic writing
  - Why English papers ask about Nordic writers

**Chapter 33. Old Norse Literature** &mdash; `/notes/old-norse-literature/`  
*Snorri Sturluson · The Poetic Edda · Njal's Saga*
  - The Poetic Edda and the Prose Edda
  - Snorri Sturluson
  - The Icelandic family sagas: Njal's Saga and Egil's Saga
  - Skaldic poetry and the kenning
  - Norse myth in English poetry

**Chapter 34. Ibsen and Modern Drama** &mdash; `/notes/ibsen-and-modern-drama/`  
*Henrik Ibsen · Bjornstjerne Bjornson*
  - Ibsen: A Doll's House
  - Ghosts, Hedda Gabler and The Wild Duck
  - Peer Gynt and Brand
  - The problem play and the well-made play
  - Ibsen, Shaw and the English stage
  - Ibsen in Indian theatre

**Chapter 35. Strindberg and the Nordic Novel** &mdash; `/notes/strindberg-and-nordic-prose/`  
*August Strindberg · Knut Hamsun · Soren Kierkegaard · Hans Christian Andersen*
  - Strindberg: Miss Julie and The Father
  - Naturalism and expressionism on the Nordic stage
  - Hamsun: Hunger and Growth of the Soil
  - Selma Lagerlof and Sigrid Undset
  - Hans Christian Andersen and the literary fairy tale
  - Kierkegaard: Either/Or and Fear and Trembling

### Region 9. East Asian Literature

`east-asian-literature` &middot; taxonomy node `east-asian-literature` &middot; Read in English translation &middot; 4 chapters

> The classical poetry and fiction of China, the Japanese Genji, haiku and Noh, and the Korean sijo and pansori.

**Chapter 36. Introduction to East Asian Literature** &mdash; `/notes/east-asian-literature-introduction/`
  - China, Japan and Korea: three traditions
  - The classical and the modern
  - Translation, Imagism and the English poets
  - Why English papers ask about East Asian writers

**Chapter 37. Chinese Literature** &mdash; `/notes/chinese-literature/`  
*Li Bai · Du Fu · Journey to the West · Dream of the Red Chamber*
  - The Book of Songs (Shijing)
  - Confucius: the Analects; Laozi: the Tao Te Ching
  - Tang poetry: Li Bai, Du Fu and Wang Wei
  - The four great classical novels
  - Journey to the West, and Dream of the Red Chamber
  - Lu Xun and modern Chinese fiction

**Chapter 38. Japanese Literature** &mdash; `/notes/japanese-literature/`  
*Murasaki Shikibu · Matsuo Basho · Yasunari Kawabata · Haruki Murakami*
  - The Man'yoshu; tanka and renga
  - Murasaki Shikibu: The Tale of Genji
  - Sei Shonagon: The Pillow Book
  - Haiku, and Matsuo Basho
  - Noh and Zeami; Bunraku and Chikamatsu; Kabuki
  - Haiku, Imagism and the English poets
  - Soseki, Kawabata, Mishima, Oe and Murakami

**Chapter 39. Korean Literature** &mdash; `/notes/korean-literature/`  
*Hwang Chini · Kim Sowol · The Song of Chunhyang*
  - Sijo: the classical Korean lyric
  - Jeong Cheol, Yi Hwang and Hwang Chini
  - Pansori, and The Song of Chunhyang
  - Kim Sowol and Han Yong-un: modern Korean verse
  - Korean fiction in English translation

### Region 10. West Asian Literature

`west-asian-literature` &middot; taxonomy node `west-asian-literature` &middot; Read in English translation &middot; 4 chapters

> The Arabic, Persian, Hebrew and Turkish traditions: the Thousand and One Nights, Rumi and Hafiz, Omar Khayyam, and modern writers from Mahfouz to Pamuk.

**Chapter 40. Introduction to West Asian Literature** &mdash; `/notes/west-asian-literature-introduction/`
  - Arabic, Persian, Hebrew and Turkish: four traditions
  - The classical and the modern
  - Translation, FitzGerald and the English readers of the East
  - Why English papers ask about these writers

**Chapter 41. Arabic Literature** &mdash; `/notes/arabic-literature/`  
*One Thousand and One Nights · Ibn Khaldun · Naguib Mahfouz · Mahmoud Darwish*
  - The pre-Islamic ode: the qasida and the Mu'allaqat
  - One Thousand and One Nights, and the frame story
  - Al-Mutanabbi and classical Arabic verse
  - Ibn Khaldun: the Muqaddimah
  - Naguib Mahfouz: the Cairo Trilogy
  - Mahmoud Darwish and Adonis

**Chapter 42. Persian Literature** &mdash; `/notes/persian-literature/`  
*Firdausi · Rumi · Hafiz · Saadi · Omar Khayyam*
  - Firdausi: the Shahnameh
  - Rumi: the Masnavi, and the ghazal
  - Hafiz and Saadi: the Divan and the Gulistan
  - Nizami, and Attar's The Conference of the Birds
  - Omar Khayyam, and Edward FitzGerald's Rubaiyat
  - Amir Khusrau, and Persian in India
  - The ghazal in English and in Indian poetry

**Chapter 43. Hebrew and Turkish Literature** &mdash; `/notes/hebrew-and-turkish-literature/`  
*Yehuda Amichai · Amos Oz · Nazim Hikmet · Orhan Pamuk*
  - The Hebrew Bible as literature in English
  - S. Y. Agnon and modern Hebrew fiction
  - Yehuda Amichai and Amos Oz
  - Yunus Emre and the Turkish lyric
  - Nazim Hikmet
  - Orhan Pamuk: My Name Is Red

### Region 11. African Literature

`african-literature` &middot; taxonomy node `african-literature` &middot; Mostly written in English, with French and African-language traditions beside it &middot; 5 chapters

> Achebe, Soyinka and Ngugi, the Negritude poets, and the South African writers. Most of it is written in English, and English papers ask about it often.

**Chapter 44. Introduction to African Literature** &mdash; `/notes/african-literature-introduction/`
  - Africa's many literatures: oral, colonial and modern
  - Writing in English, in French and in African languages
  - The language question
  - Where African literature sits in the English syllabus

**Chapter 45. Negritude and Francophone Africa** &mdash; `/notes/african-negritude/`  
*Leopold Sedar Senghor · Aime Cesaire · Frantz Fanon*
  - Negritude: the idea, and the quarrel about it
  - Senghor and Leon Damas
  - Cesaire: Notebook of a Return to the Native Land; Discourse on Colonialism
  - Fanon: Black Skin, White Masks and The Wretched of the Earth
  - Negritude, the Harlem Renaissance and Indian writing

**Chapter 46. The West African Novel** &mdash; `/notes/african-west-african-novel/`  
*Chinua Achebe · Amos Tutuola · Buchi Emecheta · Ben Okri · Chimamanda Ngozi Adichie*
  - Achebe: Things Fall Apart
  - Arrow of God and No Longer at Ease
  - Achebe on Conrad: An Image of Africa
  - Tutuola: The Palm-Wine Drinkard
  - Emecheta: The Joys of Motherhood
  - Okri: The Famished Road; Adichie: Half of a Yellow Sun

**Chapter 47. African Drama and Poetry** &mdash; `/notes/african-drama-and-poetry/`  
*Wole Soyinka · Christopher Okigbo · Athol Fugard*
  - Soyinka: Death and the King's Horseman
  - A Dance of the Forests, and The Lion and the Jewel
  - Yoruba ritual and the African stage
  - Okigbo, Kofi Awoonor and Gabriel Okara
  - Fugard: Sizwe Banzi Is Dead

**Chapter 48. East and Southern African Literature** &mdash; `/notes/african-east-and-south/`  
*Ngugi wa Thiong'o · J. M. Coetzee · Nadine Gordimer · Bessie Head · Tsitsi Dangarembga*
  - Ngugi: Weep Not, Child and A Grain of Wheat
  - Petals of Blood, and Decolonising the Mind
  - Apartheid and the South African novel
  - Gordimer: July's People
  - Coetzee: Waiting for the Barbarians, Foe and Disgrace
  - Bessie Head; Dangarembga: Nervous Conditions

### Region 12. Australian and New Zealand Literature

`australian-literature` &middot; taxonomy node `australian-literature` &middot; Written in English &middot; 4 chapters

> The bush ballads and Judith Wright, Patrick White's novels, Aboriginal writing, and the New Zealand writers from Katherine Mansfield to Keri Hulme.

**Chapter 49. Introduction to Australian and New Zealand Literature** &mdash; `/notes/australian-literature-introduction/`
  - Two settler literatures written in English
  - The bush, the city and the land
  - Aboriginal and Maori voices
  - Where they sit in the English syllabus

**Chapter 50. Australian Poetry** &mdash; `/notes/australian-poetry/`  
*Henry Lawson · Judith Wright · A. D. Hope · Les Murray · Oodgeroo Noonuccal*
  - The bush ballad: Henry Lawson and Banjo Paterson
  - Kenneth Slessor and the modern Australian lyric
  - Judith Wright and the land
  - A. D. Hope and Les Murray
  - Oodgeroo Noonuccal: We Are Going
  - The Jindyworobak movement

**Chapter 51. The Australian Novel** &mdash; `/notes/australian-novel/`  
*Patrick White · David Malouf · Peter Carey · Thomas Keneally*
  - Miles Franklin: My Brilliant Career
  - Henry Handel Richardson and Christina Stead
  - Patrick White: Voss, The Tree of Man and The Solid Mandala
  - David Malouf and Tim Winton
  - Peter Carey: Oscar and Lucinda
  - Thomas Keneally: Schindler's Ark

**Chapter 52. New Zealand Literature** &mdash; `/notes/new-zealand-literature/`  
*Katherine Mansfield · Janet Frame · Keri Hulme · Witi Ihimaera*
  - Katherine Mansfield: The Garden Party and Bliss
  - Allen Curnow and the New Zealand poem
  - Janet Frame
  - Keri Hulme: The Bone People
  - Witi Ihimaera, and Maori writing in English

### Region 13. Canadian Literature

`canadian-literature` &middot; taxonomy node `canadian-literature` &middot; Written in English, with a French-language tradition beside it &middot; 3 chapters

> Atwood, Munro and Ondaatje, with Northrop Frye's idea of what a Canadian imagination looks like.

**Chapter 53. Introduction to Canadian Literature** &mdash; `/notes/canadian-literature-introduction/`
  - Canadian literature in English and in French
  - Survival, the garrison and the wilderness
  - Immigrant and First Nations writing
  - Where it sits in the English syllabus

**Chapter 54. Canadian Poetry and Criticism** &mdash; `/notes/canadian-poetry-and-criticism/`  
*Northrop Frye · E. J. Pratt · Al Purdy*
  - Frye: The Bush Garden, and the garrison mentality
  - Atwood: Survival
  - E. J. Pratt, Al Purdy and Earle Birney
  - The Confederation poets

**Chapter 55. The Canadian Novel and Short Story** &mdash; `/notes/canadian-novel/`  
*Margaret Atwood · Alice Munro · Michael Ondaatje · Margaret Laurence*
  - Atwood: Surfacing, The Handmaid's Tale and The Blind Assassin
  - Munro and the Canadian short story
  - Ondaatje: The English Patient
  - Laurence: The Stone Angel
  - Robertson Davies, Mordecai Richler and Carol Shields
  - Rohinton Mistry and the South Asian Canadian novel

### Region 14. Caribbean Literature

`caribbean-literature` &middot; taxonomy node `caribbean-literature` &middot; Written in English, in Creole and in nation language &middot; 3 chapters

> Walcott and Brathwaite in poetry, Naipaul, Lamming and Jean Rhys in the novel, and the idea of nation language.

**Chapter 56. Introduction to Caribbean Literature** &mdash; `/notes/caribbean-literature-introduction/`
  - The Caribbean: many islands, many languages
  - Slavery, indenture and the plantation past
  - Creole, patois and nation language
  - Where it sits in the English syllabus

**Chapter 57. Caribbean Poetry** &mdash; `/notes/caribbean-poetry/`  
*Derek Walcott · Kamau Brathwaite · Louise Bennett · Grace Nichols*
  - Walcott: A Far Cry from Africa, and Omeros
  - Dream on Monkey Mountain
  - Brathwaite: The Arrivants, and nation language
  - Louise Bennett, and poetry in Jamaican Creole
  - Grace Nichols and Linton Kwesi Johnson

**Chapter 58. The Caribbean Novel** &mdash; `/notes/caribbean-novel/`  
*V. S. Naipaul · George Lamming · Jean Rhys · Jamaica Kincaid*
  - Naipaul: A House for Mr Biswas and A Bend in the River
  - Lamming: In the Castle of My Skin
  - Jean Rhys: Wide Sargasso Sea, and Jane Eyre
  - Sam Selvon: The Lonely Londoners, and the Windrush novel
  - Earl Lovelace, Wilson Harris and Caryl Phillips
  - Jamaica Kincaid

