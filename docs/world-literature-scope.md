# World Literature: what is in the series, what it rests on, and what was left out

Written 2026-12-04 for the owner and for any later session. The series is `_data/worldLiterature.js`
(**14 regions, 359 cards &mdash; 266 writers and 93 topics &mdash; 1,529 topic lines**, every card Coming soon). Rule 2 applies: nothing here is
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

- `/world-literature/` — the hub. First it was one card per region (owner: "world wise bnana hai cards"). Since
  2026-12-04 it is laid out like the Literary Criticism hub (owner: "main section fir uske sare topics"), with the
  exact Literary Theory chapter card (owner: "mujhe vahi design chhaiye jo desgin literary theory ka bnaya hua hai"):
  **each region is a section and all of its cards are on the hub page**, each card labelled "Card N" with its topic list
  inside it, from the shared macro `_includes/ltx-chcards.njk`. A section is only the heading, the region's one
  paragraph and the cards (owner, 2026-12-04: the second paragraph and the painting were removed); the cards are small,
  five to a line on a wide screen, white on a section background that alternates soft teal and sand.
- `/world-literature/<region>/` — **no page any more** (owner, 2026-12-04: "region pages ko hub par redirect kar do").
  It first showed a region's chapters with the topics under each (owner: "unke andar topic milenge hai country ke"),
  but the hub section shows exactly the same cards, so it was a duplicate. `world-literature/region.njk` was deleted
  and `_redirects` sends each old address, with and without the trailing slash, with a 301 to
  `/world-literature/#<region>`. The sitemap lists only the hub, and every World MCQ hub's notes link is that anchor.
- `/notes/<slug>/` — the article for one chapter. **The card opens by itself the moment the article exists**
  (`tools/article-live.js`, CLAUDE.md rule 24), so the owner publishes at `/admin/upload-article/` and
  nothing else has to be done by anyone. Until then the card is a plain dashed "Coming soon" box that links
  nowhere, so there is never a 404, and a screen reader hears that it is coming.

Everything is computed from the one registry `_data/worldLiterature.js` (totals in
`_data/worldLiteratureTotals.js`, because Nunjucks cannot add a list up). No card, count or chapter name is
typed into a page. The hub draws its cards with the shared macro `_includes/ltx-chcards.njk`, the same one the
other three series use. (Until 2026-12-04 the region pages were drawn by `world-literature/region.njk` through
`_includes/ltx-part.njk`, which learned two optional words, `series.unit` and `series.unitPlural`, so that World
Literature read "Region 1 of 14"; the pages are gone and nothing passes those words now.) With those words left out the include prints exactly its old text, and the whole built site
was checked byte for byte: apart from the new `world-literature/` folder it is identical to `main`.

## The re-plan of 2026-12-04: one card per writer

The first version of this plan put several writers in one card &mdash; *The Great Russian Novel* held
Turgenev, Dostoevsky and Tolstoy together, and *The Soviet Century* held seven poets and novelists. The
owner read it and said no, in these words:

> "countiry wise card sahi bane hai lekin country ke andar jo topics hai jo ek card me ek se jyada hai ,
> jese russian literature me ek card me ek se jyada writers hai, q ke yahan par koi ages nahi hai to hame
> yahan literature ko alag trah se cover karna padega, yhan par jin topics me writers nahi hai unke alag
> cards or writers ko apna alg card milna chahye jisse fir ham unke works or live ko usi section me cover
> kar sakte hai , isi trah word literature ke har ek cards ke andar ke topic ko plan karo"

and then, on the sample: **"isi trah sb country ke cards ke andar topic distribution kar do."**

**The region cards themselves were approved and are unchanged** &mdash; their names, their order, their
summaries. What changed is what is inside them. Three rules now hold:

1. **Every writer has a card of their own.** The owner's reason is the important one: *"jisse fir ham unke
   works or live ko usi section me cover kar sakte hai"* &mdash; one card per writer so that writer's **life
   and works** sit in one place. Turgenev, Dostoevsky and Tolstoy are three cards, not one.
2. **A topic that is not a writer gets its own card too** &mdash; an introduction, a movement, a verse form,
   a theatre, a shared idea, the background of a period. Several of these were buried inside the old topic
   lists and have been lifted out: the superfluous man, the Onegin stanza, socialist realism, the Moscow Art
   Theatre, epic theatre, magic realism, nation language, and so on. The test applied to each line: a line
   that is really a fact about one writer's work stays inside that writer's card; a line that is an idea the
   whole region shares becomes a card.
3. **There are no ages here, so the spine is time.** Each region runs in order: the introduction and
   background cards first, then the writers in the order they wrote, with the topic cards set where they
   belong.

**It cost nothing.** Not one article had been published when this was re-planned (0 live), so every address
was still free. Nobody's link broke.

**The numbering is per region, not per series.** Russian's first card is Chapter 1, not Chapter 79. With 359
cards the running number would have been meaningless to a reader who opens one country.

### How deep each region goes

| Region | Cards | Writers | Topics |
| --- | ---: | ---: | ---: |
| 1. Greek | 22 | 14 | 8 |
| 2. Roman | 23 | 16 | 7 |
| 3. French | 40 | 31 | 9 |
| 4. Russian | 24 | 17 | 7 |
| 5. German | 26 | 19 | 7 |
| 6. Italian | 22 | 15 | 7 |
| 7. Spanish and Latin American | 30 | 22 | 8 |
| 8. Scandinavian | 17 | 10 | 7 |
| 9. East Asian | 34 | 25 | 9 |
| 10. West Asian | 28 | 22 | 6 |
| 11. African | 30 | 24 | 6 |
| 12. Australian and New Zealand | 27 | 22 | 5 |
| 13. Canadian | 17 | 14 | 3 |
| 14. Caribbean | 19 | 15 | 4 |
| **Total** | **359** | **266** | **93** |

The depth is Claude's proposal, not the owner's instruction: French runs to 40 because its canon is the one
English literature borrowed from longest, Canadian to 17 because its literature is younger. **Every number
here is the owner's to cut or raise.**

### What was deliberately NOT given a card, to avoid saying the same thing twice

One topic, one home. These are named inside a card and the reader is sent to the series that owns them:

- **Russian Formalism, and Bakhtin on polyphony** &mdash; chapters of **Literary Theory**. Named in the
  Russian introduction and inside Dostoevsky's card.
- **Plato, Aristotle and Longinus** &mdash; the **History of Literary Criticism** article on classical
  criticism. Named in the Greek introduction. Horace keeps a Roman card for his *poetry*, and his
  *Ars Poetica* is sent to Literary Criticism.
- **Fanon, Simone de Beauvoir, Eco** on theory &mdash; each keeps a card for their literary work, with the
  theory sent to **Literary Theory**.
- **Northrop Frye** keeps a Canadian card for *The Bush Garden* and the garrison mentality; *Anatomy of
  Criticism* is sent to Literary Criticism.
- **Beckett and Pinter** are British, and stay there; the French *Theatre of the Absurd* card points at them.
- **Ghalib, Mir and Persian in India** are **Indian Poetics**; the West Asian ghazal card points there.
- **The literary terms themselves** (catharsis, hamartia, the kenning, the sonnet) are **Key Terms &
  Concepts**; the Greek tragedy card and others name them and point there.

### Writers named inside another card rather than given one

So the owner can move any of them up: Anacreon, Alcaeus and Simonides (inside *The Greek Lyric Poets*);
Persius (inside *Horatian and Juvenalian Satire*); Ronsard and Du Bellay (inside *The Pleiade*); Boileau
(inside *The Three Unities*); the Schlegel brothers (inside *The Jena Circle*); Marinetti (inside
*Futurism*); Guillaume de Lorris and Jean de Meun (inside *The Roman de la Rose*); Imru' al-Qais (inside
*The Mu'allaqat*); Edward FitzGerald (inside the *Rubaiyat* card); Jeong Cheol and Yi Hwang (inside
*Sijo*); the four Confederation poets (inside their own card); Rex Ingamells (inside *The Jindyworobak
Movement*); Claude McKay (named in the Caribbean introduction, because the Harlem Renaissance is American).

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

## Tagging: the region nodes and the writer nodes (all applied, 2026-12-04)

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
second migration recorded below. **The writer nodes followed on the same day**, when the owner asked for
them ("unki texanomy add ho gyi, agr ya nahi hua to ye karo"): one node per writer card, recorded in its
own section below. **No `work` node is added** &mdash; a writer's works are named on their card and in this
plan, but each one becomes a node only when the owner approves it (rule 11).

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
the 2026-12-03 `validate_mcq.py` fix; the rebuild carries both). With the writer nodes below, the build
gate now reads **1967 valid topic ids** and all 111 question files still pass.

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

### The writer nodes: 219 added, 47 reused, nothing moved (2026-12-04)

The owner asked whether every region's major writers were listed and whether their taxonomy existed. Both
halves of the honest answer are recorded here.

**The listing was not complete, and 34 writers were added to the cards.** Reading each region against the
standard survey names showed real gaps. The writers added, in the region they went into (each at its own
place in the chronological spine, so no existing card moved):

| region | writers added |
| --- | --- |
| Greek | Aesop, Theocritus |
| Roman | Martial, Apuleius (and a *Roman Love Elegy* topic card) |
| French | La Fontaine, Madame de Lafayette, Beaumarchais, Alexandre Dumas |
| Russian | Isaac Babel |
| German | The Brothers Grimm, Nietzsche, Erich Maria Remarque |
| Italian | Giovanni Verga |
| Spanish and Latin American | Benito Perez Galdos, Ruben Dario, Juan Rulfo |
| Scandinavian | Halldor Laxness |
| East Asian | Lao She, Mo Yan, Kobo Abe, Han Kang |
| West Asian | Sadegh Hedayat, Taha Hussein, Tawfiq al-Hakim |
| African | Olive Schreiner, Alan Paton, Mariama Ba, Ama Ata Aidoo, Nuruddin Farah |
| Australian and New Zealand | Kate Grenville, Alexis Wright |
| Canadian | Leonard Cohen, Thomas King |
| Caribbean | Merle Hodge, Olive Senior |

That took the series from 325 cards to **359**, and the writer cards from 233 to **266**.

**Then every writer card was checked against the taxonomy.** 47 of the 266 already had a node, and **not one
of them was moved**: Horace stays under `classical-criticism`, Northrop Frye under `archetypal-criticism`,
Simone de Beauvoir under `feminist-criticism`, Frantz Fanon under `postcolonial-criticism`, Katherine
Mansfield under `modern`, Rohinton Mistry under `iwe-fiction`, Umberto Eco under
`literary-criticism-and-theory`. Each of those is where that writer is actually taught, and a card points at
the series that owns them; re-parenting any of them to a region would have broken that.

**219 nodes were therefore added**, `kind = 'writer'`, each under its own region node, in
`supabase/migrations/20261204140000_add_world_literature_writer_nodes.sql`. The ten translated regions' writers
take `sort_order` 8021&ndash;8203, next to their region nodes; the four English-language regions' writers take
5078&ndash;5113, next to the writers already under `new-literatures-in-english`.

Tested first on a fresh scratch local Postgres 16 with every earlier topic migration run in order
(1748 &rarr; 1967 rows, 0 orphans, a second run changed nothing), then applied through the Supabase connector
and read back from the live database: **1967 rows, 0 orphans, 261 writer nodes under the fourteen region
nodes**, and the seven writers whose nodes live elsewhere confirmed still in place. (261, not 266: seven card
writers keep their node outside a region, and two writers who have no card &mdash; Jean Bodel and Jean
Froissart &mdash; sit under `french-literature` from the earlier re-parent.) The security advisors show no new
finding. The three taxonomy CSVs carry the 219 rows and the skill zip was rebuilt, and the master reference
now gives the same fingerprint as the live database over all 1967 rows and every column
(`4eab8086510a991d4cbb384a6bb05d61`).

**What is still not tagged, on purpose:** the 93 topic cards. A topic card is an introduction, a movement, a
verse form or a shared idea, and several of them are already nodes in another area (the literary terms are in
Key Terms, the schools in Criticism). Nothing was guessed for them; the owner decides each, as rule 11 says.

### The artwork of the first plan, after the re-plan (2026-12-04)

While this branch was being finished, `main` gained painted artwork for World Literature (PR #340): **72
pictures** in `assets/world-literature/`, each a 480 x 300 WebP with a 240 x 150 copy &mdash; the 14 region
cards and the 58 chapter cards of the **first** plan. The re-plan replaced those 58 grouped chapter cards with
359 single-subject ones, so the pictures had to be matched again by hand. Nothing was deleted and nothing was
guessed:

- **All 14 region pictures carry over** &mdash; the region cards, their slugs and their subjects never changed.
- **16 chapter pictures carry over**, where the new card is the same card under a new slug: the fourteen
  introductions (`<region>-literature-introduction` &rarr; `<region>-introduction`), *Negritude*
  (`african-negritude`, which kept its slug) and *The Latin American Boom* (`latin-american-boom` &rarr;
  `spanish-the-latin-american-boom`).
- **42 pictures are now unused, and were kept on purpose.** Each was painted for a grouped card that no longer
  exists &mdash; *Greek Tragedy*, *The Great Russian Novel*, *French Classical Drama*, *Japanese Literature* and
  so on. A picture of a group does not honestly stand for one writer, so none was attached to a writer card.
  They stay in `assets/world-literature/`, ready for the owner to point at any new card they do suit: add
  `image` and `alt` to that entry in the registry, nothing else. The files are:
  `african-drama-and-poetry`, `african-east-and-south`, `african-west-african-novel`, `arabic-literature`,
  `australian-novel`, `australian-poetry`, `canadian-novel`, `canadian-poetry-and-criticism`, `caribbean-novel`,
  `caribbean-poetry`, `chinese-literature`, `french-classical-drama`, `french-enlightenment-and-realism`,
  `french-medieval-and-renaissance`, `french-symbolism-and-modern`, `german-goethe-and-schiller`,
  `german-romanticism`, `german-twentieth-century`, `greek-comedy`, `greek-epic-homer-and-hesiod`,
  `greek-lyric-and-prose`, `greek-tragedy`, `hebrew-and-turkish-literature`, `ibsen-and-modern-drama`,
  `italian-modern`, `italian-renaissance`, `italian-three-crowns`, `japanese-literature`, `korean-literature`,
  `new-zealand-literature`, `old-norse-literature`, `persian-literature`, `roman-drama`, `roman-epic-and-lyric`,
  `roman-satire-and-prose`, `russian-chekhov-and-drama`, `russian-great-novel`, `russian-pushkin-and-gogol`,
  `russian-soviet-century`, `spanish-golden-age`, `spanish-modern`, `strindberg-and-nordic-prose`.

At the end of the re-plan, artwork remained on all 14 region cards and on 16 of the 359 cards inside the regions.

### Writer portraits and topic illustrations, first batch (2026-12-04)

Greek, Roman, French and Russian Literature now have pictures on every card. This batch added 78 writer portraits
and 27 topic illustrations. Across the 14 regions, 121 of the 359 cards inside the region pages now have artwork.

For new writer cards, use the owner's Tagore portrait as the style reference: a painted bust on cream paper with a
soft teal and ochre wash. Use known likenesses where available and describe the artwork as a modern painted
interpretation. Give shared topics a subject-specific scene or symbol. Keep separate 480 × 300 and 240 × 150 WebP
files for each card so smaller screens can load the smaller image. Set the card's `image` and `alt` in the registry.

### Writer portraits and topic illustrations, second batch (2026-12-04)

The remaining ten regions gained 188 writer portraits and 50 topic illustrations. All 359 chapter cards across
the 14 regions now have artwork. The new portraits use clearer directional light and distinct features to make
faces readable in the small card crop. Topics use scenes drawn from their literary subject. Each new card has
a lazy-loaded 480 × 300 WebP and a 240 × 150 WebP for smaller screens.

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

## The MCQ sets inside the cards (planned 2026-12-04)

The owner asked what was left to plan inside the cards and chose the full plan at once. There are now
**14 MCQ hubs, one per region, and 65 planned sets** (14 free, 51 paid), with nothing live yet. The plan,
why it could be made before any article is written, the tagging decision for the 75 topic cards with no
node, and the four card-order mistakes it turned up, are all in **`docs/world-literature-mcq-plan.md`**.

The card order in the listing below is the corrected one.

## The fourteen regions, card by card

Generated from `_data/worldLiterature.js` on 2026-12-04. Each card is marked *writer* or *topic*. The slug
after it is where its article goes; the lines under it are what that article covers.

### Region 1. Greek Literature

`greek-literature` &middot; taxonomy node `greek-literature` &middot; Read in English translation &middot; **22 cards: 14 writers, 8 topics**

> The oldest tradition behind English literature: Homer's two epics, the tragedies and comedies of Athens, the lyric poets, and the first books of criticism.

**1. Introduction to Greek Literature** &mdash; *topic* &mdash; `/notes/greek-introduction/`
  - What Greek literature is, and when it was written
  - The archaic, classical and Hellenistic periods
  - How Greek books reached English readers
  - Plato, Aristotle and Longinus: read them in the Literary Criticism notes

**2. Greek Literature and the English Writers** &mdash; *topic* &mdash; `/notes/greek-literature-and-the-english-writers/`
  - Translation, from Chapman's Homer onwards
  - Greek myth in English poetry
  - Greek tragedy on the modern English stage
  - Why English papers ask about Greek writers

**3. Homer** &mdash; *writer* &mdash; `/notes/greek-homer/`  
<i>The Iliad</i> &middot; <i>The Odyssey</i>
  - Who Homer was, as far as anyone knows
  - The Iliad: the anger of Achilles
  - The Odyssey: the return of Odysseus
  - Homer in English: Chapman, Pope and the modern versions

**4. The Homeric Question** &mdash; *topic* &mdash; `/notes/greek-the-homeric-question/`
  - Was there one Homer, or many singers
  - Oral composition and the formula
  - What the question changed in the reading of epic

**5. Epic Conventions** &mdash; *topic* &mdash; `/notes/greek-epic-conventions/`
  - The invocation of the Muse
  - In medias res
  - The epic simile and the fixed epithet
  - The catalogue and the descent to the underworld
  - What Virgil and Milton took from them

**6. Hesiod** &mdash; *writer* &mdash; `/notes/greek-hesiod/`  
<i>Theogony</i> &middot; <i>Works and Days</i>
  - His life and his quarrel with his brother
  - Theogony: the birth of the gods
  - Works and Days: the farmer's year, and the ages of man

**7. Sappho** &mdash; *writer* &mdash; `/notes/greek-sappho/`  
the fragments &middot; the Sapphic stanza
  - Her life on Lesbos, and what survives
  - The fragments, and how they reach us
  - The Sapphic stanza
  - Sappho in English poetry

**8. Pindar** &mdash; *writer* &mdash; `/notes/greek-pindar/`  
the <i>Epinician Odes</i>
  - His life, and the victory ode
  - The shape of a Pindaric ode
  - The Pindaric ode in English: Jonson, Gray and Wordsworth

**9. Aesop** &mdash; *writer* &mdash; `/notes/greek-aesop/`  
the <i>Fables</i>
  - What is known, and what is only told, of his life
  - The fables, and the beasts in them
  - The moral at the end
  - Caxton, L'Estrange, and the fable in English

**10. The Greek Lyric Poets** &mdash; *topic* &mdash; `/notes/greek-the-greek-lyric-poets/`  
Anacreon &middot; Alcaeus &middot; Simonides
  - What lyric meant to the Greeks
  - Anacreon, and the Anacreontic in English
  - Alcaeus and Simonides
  - Melic, elegiac and iambic verse

**11. Theocritus** &mdash; *writer* &mdash; `/notes/greek-theocritus/`  
the <i>Idylls</i>
  - His life, and Sicily
  - The Idylls
  - The first pastoral poems
  - What Virgil, Spenser and Milton took from him

**12. The Festival of Dionysus and the Greek Theatre** &mdash; *topic* &mdash; `/notes/greek-the-festival-of-dionysus-and-the-greek-theatre/`
  - The City Dionysia and the competition
  - The shape of the Greek theatre: orchestra, skene, parodos
  - The chorus, the masks and the actors
  - The satyr play

**13. Aeschylus** &mdash; *writer* &mdash; `/notes/greek-aeschylus/`  
the <i>Oresteia</i> &middot; <i>Prometheus Bound</i> &middot; <i>The Persians</i>
  - His life, and the wars he fought in
  - The Oresteia: Agamemnon, The Libation Bearers, The Eumenides
  - Prometheus Bound, and the Romantic poets
  - What he added to tragedy

**14. Sophocles** &mdash; *writer* &mdash; `/notes/greek-sophocles/`  
<i>Oedipus Rex</i> &middot; <i>Antigone</i> &middot; <i>Electra</i>
  - His life and his long career
  - Oedipus Rex: the model tragedy for Aristotle
  - Antigone: law against conscience
  - Electra, Ajax and Philoctetes
  - The third actor, and the tragic irony named after him

**15. Euripides** &mdash; *writer* &mdash; `/notes/greek-euripides/`  
<i>Medea</i> &middot; <i>Hippolytus</i> &middot; <i>The Bacchae</i>
  - His life, and his reputation in his own time
  - Medea and Hippolytus
  - The Bacchae
  - The deus ex machina, and the questioning of the gods

**16. The Shape of a Greek Tragedy** &mdash; *topic* &mdash; `/notes/greek-the-shape-of-a-greek-tragedy/`
  - Prologue, parodos, episode, stasimon, exodos
  - The chorus and the messenger speech
  - Hamartia, peripeteia, anagnorisis and catharsis
  - The terms themselves are explained in Key Terms and Concepts

**17. Aristophanes** &mdash; *writer* &mdash; `/notes/greek-aristophanes/`  
<i>The Clouds</i> &middot; <i>The Frogs</i> &middot; <i>Lysistrata</i> &middot; <i>The Birds</i>
  - His life, and comedy as public argument
  - The Clouds, and the caricature of Socrates
  - The Frogs: Aeschylus against Euripides
  - Lysistrata and The Birds
  - The parabasis and the comic chorus

**18. Menander** &mdash; *writer* &mdash; `/notes/greek-menander/`  
<i>Dyskolos</i> (The Bad-Tempered Man)
  - His life, and what survives of his plays
  - The comedy of ordinary people
  - Stock characters and the recognition plot
  - What Plautus, Terence and English comedy took from him

**19. Old Comedy and New Comedy** &mdash; *topic* &mdash; `/notes/greek-old-comedy-and-new-comedy/`
  - Old Comedy: politics, fantasy and personal attack
  - Middle Comedy
  - New Comedy: love, money and mistaken identity
  - The line that runs to Shakespeare's comedies

**20. Herodotus** &mdash; *writer* &mdash; `/notes/greek-herodotus/`  
<i>The Histories</i>
  - His life and his travels
  - The Histories, and the Persian Wars
  - Story-telling, hearsay and the father of history

**21. Thucydides** &mdash; *writer* &mdash; `/notes/greek-thucydides/`  
<i>History of the Peloponnesian War</i>
  - His life, and his exile
  - The History of the Peloponnesian War
  - The speeches, and the Funeral Oration of Pericles
  - His idea of evidence

**22. Plutarch** &mdash; *writer* &mdash; `/notes/greek-plutarch/`  
<i>Parallel Lives</i> &middot; <i>Moralia</i>
  - His life and his purpose
  - The Parallel Lives
  - North's translation, and Shakespeare's Roman plays

### Region 2. Roman Literature

`roman-literature` &middot; taxonomy node `roman-literature` &middot; Read in English translation &middot; **23 cards: 16 writers, 7 topics**

> The Latin writers Renaissance England read first and imitated most: Virgil, Ovid and Horace in poetry, Seneca in tragedy, Plautus and Terence in comedy, Juvenal in satire.

**1. Introduction to Roman Literature** &mdash; *topic* &mdash; `/notes/roman-introduction/`
  - Latin literature and its Greek models
  - From the Republic to the Empire
  - How Latin books reached English readers
  - Why English papers ask about Roman writers

**2. The Golden Age and the Silver Age** &mdash; *topic* &mdash; `/notes/roman-the-golden-age-and-the-silver-age/`
  - What the two names mean, and who put them there
  - The Augustan age at Rome
  - The Silver Age after Augustus
  - Why English critics borrowed the word Augustan

**3. Plautus** &mdash; *writer* &mdash; `/notes/roman-plautus/`  
<i>Miles Gloriosus</i> &middot; <i>Menaechmi</i> &middot; <i>Aulularia</i>
  - His life, and comedy for a Roman crowd
  - Menaechmi, and The Comedy of Errors
  - The braggart soldier and the clever slave
  - Song, slapstick and the Roman stage

**4. Terence** &mdash; *writer* &mdash; `/notes/roman-terence/`  
<i>Andria</i> &middot; <i>Adelphoe</i> &middot; <i>Eunuchus</i>
  - His life, from slave to playwright
  - The double plot
  - His Latin, and the schoolroom
  - Terence and the English comedy of manners

**5. Roman Comedy and the English Stage** &mdash; *topic* &mdash; `/notes/roman-comedy-and-the-english-stage/`
  - The five-act structure
  - Stock characters from Rome to the Renaissance
  - What Shakespeare and Jonson took from Plautus and Terence

**6. Cicero** &mdash; *writer* &mdash; `/notes/roman-cicero/`  
<i>De Oratore</i> &middot; the letters &middot; the orations
  - His life, and the end of the Republic
  - The orations
  - De Oratore, and the training of a speaker
  - Ciceronian prose and the English sentence

**7. Lucretius** &mdash; *writer* &mdash; `/notes/roman-lucretius/`  
<i>De Rerum Natura</i>
  - His life, as little as is known of it
  - De Rerum Natura: the nature of things
  - Epicurean thought in verse
  - Lucretius and the English poets

**8. Catullus** &mdash; *writer* &mdash; `/notes/roman-catullus/`  
the <i>Carmina</i>
  - His life, and the circle of the new poets
  - The Lesbia poems
  - The short poem, the insult and the wedding song
  - Catullus in English translation

**9. The Roman Love Elegy** &mdash; *topic* &mdash; `/notes/roman-the-roman-love-elegy/`  
Propertius &middot; Tibullus &middot; Gallus
  - What a Latin elegy is, and its couplet
  - Propertius and Cynthia
  - Tibullus and Delia
  - Ovid's Amores in the same line
  - The elegy in English, and how its meaning changed

**10. Virgil** &mdash; *writer* &mdash; `/notes/roman-virgil/`  
<i>The Aeneid</i> &middot; <i>Eclogues</i> &middot; <i>Georgics</i>
  - His life, and the age of Augustus
  - The Eclogues, and the pastoral
  - The Georgics
  - The Aeneid: Rome's epic
  - Virgil in Dante, Spenser and Milton

**11. The Pastoral and the Epic Simile** &mdash; *topic* &mdash; `/notes/roman-the-pastoral-and-the-epic-simile/`
  - What a pastoral is, from Theocritus to Virgil
  - The shepherd, the singing match and the golden age
  - The epic simile, from Homer to Milton
  - The English pastoral: Spenser, Milton and after

**12. Horace** &mdash; *writer* &mdash; `/notes/roman-horace/`  
the <i>Odes</i> &middot; the <i>Satires</i> &middot; the <i>Ars Poetica</i>
  - His life, and his farm
  - The Odes, and the Horatian stanza in English
  - The Satires and the Epistles
  - Carpe diem and the golden mean
  - The Ars Poetica is treated in the Literary Criticism notes

**13. Livy** &mdash; *writer* &mdash; `/notes/roman-livy/`  
<i>Ab Urbe Condita</i> (The History of Rome)
  - His life and his great history
  - The founding stories: Romulus, Lucretia, Horatius
  - Livy in Shakespeare and in Machiavelli

**14. Ovid** &mdash; *writer* &mdash; `/notes/roman-ovid/`  
<i>Metamorphoses</i> &middot; <i>Amores</i> &middot; <i>Ars Amatoria</i>
  - His life, and his exile to the Black Sea
  - Metamorphoses: the book of changes
  - Amores, Heroides and Ars Amatoria
  - Ovid and the Elizabethans

**15. Seneca** &mdash; *writer* &mdash; `/notes/roman-seneca/`  
<i>Phaedra</i> &middot; <i>Medea</i> &middot; <i>Thyestes</i> &middot; the <i>Letters</i>
  - His life at Nero's court
  - The tragedies
  - The Stoic letters and essays
  - Closet drama

**16. Senecan Tragedy and the English Revenge Play** &mdash; *topic* &mdash; `/notes/roman-senecan-tragedy-and-the-english-revenge-play/`
  - What the Elizabethans took from Seneca
  - The ghost, the revenger and the blood on stage
  - Kyd, Marlowe and Hamlet
  - The chorus and the sententious speech

**17. Petronius** &mdash; *writer* &mdash; `/notes/roman-petronius/`  
<i>Satyricon</i>
  - His life, and Nero's court
  - The Satyricon, and what survives of it
  - Trimalchio's feast
  - The first novel in Europe, as some call it

**18. Quintilian** &mdash; *writer* &mdash; `/notes/roman-quintilian/`  
<i>Institutio Oratoria</i>
  - His life, and teaching as a trade
  - The Institutio Oratoria
  - Rhetoric, and the Renaissance schoolroom

**19. Martial** &mdash; *writer* &mdash; `/notes/roman-martial/`  
the <i>Epigrams</i>
  - His life in Rome and in Spain
  - The Epigrams
  - The shape of an epigram, and its sting
  - Martial, Jonson and the English epigram

**20. Tacitus** &mdash; *writer* &mdash; `/notes/roman-tacitus/`  
<i>Annals</i> &middot; <i>Histories</i> &middot; <i>Agricola</i> &middot; <i>Germania</i>
  - His life, and writing under emperors
  - The Annals and the Histories
  - Agricola and Germania
  - His short, hard sentences, and the English historians

**21. Juvenal** &mdash; *writer* &mdash; `/notes/roman-juvenal/`  
the <i>Satires</i>
  - His life, as far as it is known
  - The Satires, and the anger in them
  - Bread and circuses
  - Johnson's London and The Vanity of Human Wishes

**22. Horatian and Juvenalian Satire** &mdash; *topic* &mdash; `/notes/roman-horatian-and-juvenalian-satire/`
  - The smiling satirist and the angry one
  - Persius between them
  - Dryden on satire
  - Pope, Swift and the English satirists

**23. Apuleius** &mdash; *writer* &mdash; `/notes/roman-apuleius/`  
<i>The Golden Ass</i> (Metamorphoses)
  - His life, and his trial for magic
  - The Golden Ass
  - Cupid and Psyche
  - The tale within the tale

### Region 3. French Literature

`french-literature` &middot; taxonomy node `french-literature` &middot; Read in English translation &middot; **40 cards: 31 writers, 9 topics**

> From the Song of Roland and Montaigne's essays to Racine and Moliere, the realist novel, Symbolism and existentialism. For a thousand years this is the tradition closest to English literature.

**1. Introduction to French Literature** &mdash; *topic* &mdash; `/notes/french-introduction/`
  - French literature and English literature, side by side
  - The periods, from the medieval to the modern
  - Translation, and what English writers took from French
  - Why English papers ask about French writers

**2. The Song of Roland and the Chanson de Geste** &mdash; *topic* &mdash; `/notes/french-the-song-of-roland-and-the-chanson-de-geste/`
  - What a chanson de geste is
  - The Song of Roland: Roncevaux and the rearguard
  - The laisse and the assonance
  - The matter of France, and the English romances

**3. Chretien de Troyes** &mdash; *writer* &mdash; `/notes/french-chretien-de-troyes/`  
<i>Yvain</i> &middot; <i>Lancelot</i> &middot; <i>Perceval</i>
  - His life, as little as is known of it
  - The Arthurian romances
  - Lancelot, and courtly love
  - Perceval, and the grail
  - Chretien, Malory and the English Arthur

**4. The Roman de la Rose and the Dream Allegory** &mdash; *topic* &mdash; `/notes/french-the-roman-de-la-rose-and-the-dream-allegory/`  
Guillaume de Lorris &middot; Jean de Meun
  - The two parts, and their two writers
  - The dream vision as a shape
  - Allegory and the garden
  - Chaucer's Romaunt of the Rose

**5. Francois Villon** &mdash; *writer* &mdash; `/notes/french-francois-villon/`  
<i>Le Testament</i> &middot; <i>Ballade des dames du temps jadis</i>
  - His life, and his crimes
  - Le Testament and Le Lais
  - The ballade, and its refrain
  - Rossetti's translation and the English taste for Villon

**6. Francois Rabelais** &mdash; *writer* &mdash; `/notes/french-francois-rabelais/`  
<i>Gargantua and Pantagruel</i>
  - His life: monk, doctor, writer
  - Gargantua and Pantagruel
  - The abbey of Theleme
  - The word Rabelaisian

**7. Michel de Montaigne** &mdash; *writer* &mdash; `/notes/french-michel-de-montaigne/`  
the <i>Essais</i>
  - His life, and his tower
  - The Essais, and the birth of the essay
  - Of Cannibals, Of Experience, Of the Education of Children
  - Florio's translation, Shakespeare and Bacon

**8. The Pleiade: Ronsard and Du Bellay** &mdash; *topic* &mdash; `/notes/french-the-pleiade-ronsard-and-du-bellay/`  
Pierre de Ronsard &middot; Joachim du Bellay
  - The group, and its programme
  - Du Bellay's Defence and Illustration of the French Language
  - Ronsard's sonnets and odes
  - The Pleiade and the English sonneteers

**9. The Three Unities and French Neoclassical Rule** &mdash; *topic* &mdash; `/notes/french-the-three-unities-and-french-neoclassical-rule/`  
Nicolas Boileau
  - Action, time and place
  - Boileau's Art Poetique
  - The quarrel over Le Cid
  - Dryden's Essay of Dramatick Poesie, and the English answer

**10. Pierre Corneille** &mdash; *writer* &mdash; `/notes/french-pierre-corneille/`  
<i>Le Cid</i> &middot; <i>Horace</i> &middot; <i>Cinna</i>
  - His life, and the quarrel over Le Cid
  - Le Cid: love against honour
  - The Roman tragedies
  - His idea of the tragic hero

**11. Moliere** &mdash; *writer* &mdash; `/notes/french-moliere/`  
<i>Tartuffe</i> &middot; <i>The Misanthrope</i> &middot; <i>The Miser</i>
  - His life in the theatre
  - Tartuffe, and the trouble it caused
  - The Misanthrope and The Would-be Gentleman
  - The comedy of manners, and the English Restoration stage

**12. Jean Racine** &mdash; *writer* &mdash; `/notes/french-jean-racine/`  
<i>Phedre</i> &middot; <i>Andromaque</i> &middot; <i>Berenice</i>
  - His life, and Port-Royal
  - Phedre
  - Andromaque and Berenice
  - The plain stage, the few characters, the single day

**13. Madame de Lafayette** &mdash; *writer* &mdash; `/notes/french-madame-de-lafayette/`  
<i>The Princess of Cleves</i>
  - Her life at court
  - The Princess of Cleves
  - Why it is called the first modern French novel
  - Feeling kept hidden

**14. Jean de La Fontaine** &mdash; *writer* &mdash; `/notes/french-jean-de-la-fontaine/`  
the <i>Fables</i>
  - His life, and his patrons
  - The Fables
  - Aesop retold in French verse
  - The fable as a form in Europe

**15. Voltaire** &mdash; *writer* &mdash; `/notes/french-voltaire/`  
<i>Candide</i> &middot; <i>Letters on England</i>
  - His life, his exile and his fame
  - Candide, and the best of all possible worlds
  - Letters on England
  - Voltaire on Shakespeare

**16. Jean-Jacques Rousseau** &mdash; *writer* &mdash; `/notes/french-jean-jacques-rousseau/`  
<i>The Confessions</i> &middot; <i>The Social Contract</i> &middot; <i>Emile</i>
  - His life, told in his own book
  - The Confessions, and modern autobiography
  - The Social Contract and Emile
  - Rousseau and the English Romantics

**17. Denis Diderot** &mdash; *writer* &mdash; `/notes/french-denis-diderot/`  
the <i>Encyclopedie</i> &middot; <i>Rameau's Nephew</i>
  - His life, and the Encyclopedie
  - Rameau's Nephew and Jacques the Fatalist
  - His writing on the theatre
  - The Enlightenment in one career

**18. Pierre Beaumarchais** &mdash; *writer* &mdash; `/notes/french-pierre-beaumarchais/`  
<i>The Barber of Seville</i> &middot; <i>The Marriage of Figaro</i>
  - His life, and his many trades
  - The Barber of Seville
  - The Marriage of Figaro
  - A servant who answers back, before the revolution

**19. Stendhal** &mdash; *writer* &mdash; `/notes/french-stendhal/`  
<i>The Red and the Black</i> &middot; <i>The Charterhouse of Parma</i>
  - His life, and Napoleon's armies
  - The Red and the Black
  - The Charterhouse of Parma
  - The novel as a mirror on the road

**20. Honore de Balzac** &mdash; *writer* &mdash; `/notes/french-honore-de-balzac/`  
<i>La Comedie Humaine</i> &middot; <i>Pere Goriot</i> &middot; <i>Eugenie Grandet</i>
  - His life, and his debts
  - La Comedie Humaine: one world in many books
  - Pere Goriot and Eugenie Grandet
  - The recurring character
  - Balzac and the English realists

**21. Victor Hugo** &mdash; *writer* &mdash; `/notes/french-victor-hugo/`  
<i>Les Miserables</i> &middot; <i>Notre-Dame de Paris</i> &middot; the poems
  - His life, his politics and his exile
  - Notre-Dame de Paris
  - Les Miserables
  - The preface to Cromwell, and French Romantic drama
  - Hugo the poet

**22. Alexandre Dumas** &mdash; *writer* &mdash; `/notes/french-alexandre-dumas/`  
<i>The Three Musketeers</i> &middot; <i>The Count of Monte Cristo</i>
  - His life, and his workshop of collaborators
  - The Three Musketeers
  - The Count of Monte Cristo
  - The serial novel, and its English readers

**23. Gustave Flaubert** &mdash; *writer* &mdash; `/notes/french-gustave-flaubert/`  
<i>Madame Bovary</i> &middot; <i>Sentimental Education</i> &middot; <i>Three Tales</i>
  - His life, and his years over one book
  - Madame Bovary, and the trial
  - Sentimental Education and A Simple Heart
  - Le mot juste, and free indirect style
  - Flaubert and the English novel

**24. Charles Baudelaire** &mdash; *writer* &mdash; `/notes/french-charles-baudelaire/`  
<i>Les Fleurs du Mal</i> &middot; <i>Le Spleen de Paris</i>
  - His life in Paris
  - Les Fleurs du Mal, and the trial
  - Correspondences, and the idea of the symbol
  - The flaneur and the modern city
  - Baudelaire, Swinburne and Eliot

**25. Symbolism and the English Poets** &mdash; *topic* &mdash; `/notes/french-symbolism-and-the-english-poets/`
  - What the Symbolists wanted
  - Suggestion against statement
  - Arthur Symons and The Symbolist Movement in Literature
  - Yeats, Eliot and the English inheritance

**26. Paul Verlaine** &mdash; *writer* &mdash; `/notes/french-paul-verlaine/`  
<i>Romances sans paroles</i> &middot; <i>Art poetique</i>
  - His life, and Rimbaud
  - Music before everything
  - His verse, and what English poets heard in it

**27. Arthur Rimbaud** &mdash; *writer* &mdash; `/notes/french-arthur-rimbaud/`  
<i>Une Saison en Enfer</i> &middot; <i>Illuminations</i> &middot; <i>Le Bateau ivre</i>
  - His short writing life, and his silence after it
  - Le Bateau ivre
  - A Season in Hell and Illuminations
  - The letters on the seer

**28. Stephane Mallarme** &mdash; *writer* &mdash; `/notes/french-stephane-mallarme/`  
<i>L'Apres-midi d'un faune</i> &middot; <i>Un Coup de des</i>
  - His life, and his Tuesday evenings
  - The difficult poem
  - A Throw of the Dice, and the page as a space
  - Mallarme and modern poetics

**29. Emile Zola** &mdash; *writer* &mdash; `/notes/french-emile-zola/`  
<i>Germinal</i> &middot; <i>Nana</i> &middot; <i>Therese Raquin</i>
  - His life, and the Dreyfus affair
  - The Rougon-Macquart novels
  - Germinal and Nana
  - The Experimental Novel
  - J'accuse

**30. Naturalism** &mdash; *topic* &mdash; `/notes/french-naturalism/`
  - What naturalism claims about people
  - Heredity, environment and the moment
  - Zola's theory, and the Goncourt brothers
  - Naturalism on the stage, and in English fiction

**31. Guy de Maupassant** &mdash; *writer* &mdash; `/notes/french-guy-de-maupassant/`  
<i>Boule de Suif</i> &middot; <i>The Necklace</i> &middot; <i>Bel-Ami</i>
  - His life, and Flaubert's teaching
  - The short stories
  - Boule de Suif and The Necklace
  - The twist, and the plain telling

**32. Marcel Proust** &mdash; *writer* &mdash; `/notes/french-marcel-proust/`  
<i>In Search of Lost Time</i>
  - His life, and his cork-lined room
  - In Search of Lost Time: the seven parts
  - Swann's Way, and the madeleine
  - Involuntary memory
  - Proust in English: Scott Moncrieff and after

**33. Andre Gide** &mdash; *writer* &mdash; `/notes/french-andre-gide/`  
<i>The Immoralist</i> &middot; <i>The Counterfeiters</i>
  - His life, and his journals
  - The Immoralist and Strait is the Gate
  - The Counterfeiters, and the novel inside the novel
  - The acte gratuit

**34. Jean-Paul Sartre** &mdash; *writer* &mdash; `/notes/french-jean-paul-sartre/`  
<i>Nausea</i> &middot; <i>Being and Nothingness</i> &middot; <i>No Exit</i>
  - His life, and the Nobel Prize he refused
  - Nausea
  - No Exit and The Flies
  - Existentialism is a Humanism
  - What is Literature?, and the committed writer

**35. Simone de Beauvoir** &mdash; *writer* &mdash; `/notes/french-simone-de-beauvoir/`  
<i>The Second Sex</i> &middot; <i>The Mandarins</i>
  - Her life and her memoirs
  - The Second Sex
  - One is not born, but rather becomes, a woman
  - The Mandarins
  - Her place in feminist theory: see the Literary Theory notes

**36. Existentialism** &mdash; *topic* &mdash; `/notes/french-existentialism/`
  - Existence before essence
  - Freedom, choice and bad faith
  - The absurd
  - What English and Indian writers took from it

**37. Albert Camus** &mdash; *writer* &mdash; `/notes/french-albert-camus/`  
<i>The Outsider</i> &middot; <i>The Myth of Sisyphus</i> &middot; <i>The Plague</i>
  - His life, and Algeria
  - The Outsider
  - The Myth of Sisyphus
  - The Plague and The Rebel
  - His quarrel with Sartre

**38. Eugene Ionesco** &mdash; *writer* &mdash; `/notes/french-eugene-ionesco/`  
<i>The Bald Soprano</i> &middot; <i>Rhinoceros</i> &middot; <i>The Chairs</i>
  - His life, and the English phrasebook that began it
  - The Bald Soprano
  - Rhinoceros and The Chairs
  - Language that has stopped meaning anything

**39. The Theatre of the Absurd** &mdash; *topic* &mdash; `/notes/french-the-theatre-of-the-absurd/`
  - Martin Esslin and the name
  - A world without sense, and a stage to match
  - Ionesco, Genet, Adamov
  - Beckett and Pinter: read them in the British notes

**40. Jean Genet** &mdash; *writer* &mdash; `/notes/french-jean-genet/`  
<i>The Maids</i> &middot; <i>The Balcony</i> &middot; <i>The Thief's Journal</i>
  - His life, from prison to the stage
  - The Maids and The Balcony
  - The Thief's Journal
  - Ritual, role and the theatre of cruelty

### Region 4. Russian Literature

`russian-literature` &middot; taxonomy node `russian-literature` &middot; Read in English translation &middot; **24 cards: 17 writers, 7 topics**

> Pushkin and Gogol, the great novels of Turgenev, Dostoevsky and Tolstoy, Chekhov's plays and short stories, and the Soviet century.

**1. Introduction to Russian Literature** &mdash; *topic* &mdash; `/notes/russian-introduction/`
  - Russian literature and its English readers
  - The nineteenth century: the golden age of the Russian novel
  - The Soviet century, and writing under the state
  - Russian Formalism and Bakhtin: read them in the Literary Theory notes

**2. The Russian Novel in English Translation** &mdash; *topic* &mdash; `/notes/russian-the-russian-novel-in-english-translation/`  
Constance Garnett
  - How the Russian novel reached England
  - Constance Garnett, and the translators after her
  - What changes between one translation and another
  - Why English papers ask about Russian writers

**3. Alexander Pushkin** &mdash; *writer* &mdash; `/notes/russian-alexander-pushkin/`  
<i>Eugene Onegin</i> &middot; <i>The Bronze Horseman</i> &middot; <i>Boris Godunov</i>
  - His life, and the duel that ended it
  - Eugene Onegin
  - The Bronze Horseman and Boris Godunov
  - The Queen of Spades and the tales
  - Why Russians call him the beginning

**4. The Onegin Stanza and the Novel in Verse** &mdash; *topic* &mdash; `/notes/russian-the-onegin-stanza-and-the-novel-in-verse/`
  - The fourteen lines, and how they rhyme
  - Telling a story in stanzas
  - The narrator who talks to the reader
  - Nabokov, Arndt and the trouble of translating it

**5. Mikhail Lermontov** &mdash; *writer* &mdash; `/notes/russian-mikhail-lermontov/`  
<i>A Hero of Our Time</i> &middot; <i>The Demon</i>
  - His life, and his own early duel
  - A Hero of Our Time, and its five parts
  - Pechorin
  - The Demon and the lyrics

**6. The Superfluous Man** &mdash; *topic* &mdash; `/notes/russian-the-superfluous-man/`
  - Where the name comes from
  - Onegin, Pechorin, Oblomov, Rudin
  - The clever man with nothing to do
  - What the type says about its century

**7. Nikolai Gogol** &mdash; *writer* &mdash; `/notes/russian-nikolai-gogol/`  
<i>Dead Souls</i> &middot; <i>The Overcoat</i> &middot; <i>The Government Inspector</i>
  - His life, and the burning of the second part
  - Dead Souls
  - The Overcoat and The Nose
  - The Government Inspector
  - Laughter, and the grotesque

**8. Ivan Turgenev** &mdash; *writer* &mdash; `/notes/russian-ivan-turgenev/`  
<i>Fathers and Sons</i> &middot; <i>A Sportsman's Sketches</i> &middot; <i>Rudin</i>
  - His life, and his years abroad
  - A Sportsman's Sketches
  - Fathers and Sons, and Bazarov
  - Rudin and On the Eve
  - Turgenev, James and the English novel

**9. Nihilism and the Russian Novel** &mdash; *topic* &mdash; `/notes/russian-nihilism-and-the-russian-novel/`
  - Where the word entered Russian fiction
  - Bazarov, and what he refuses
  - The answer in Dostoevsky's Demons
  - Nihilism as a word in criticism

**10. Fyodor Dostoevsky** &mdash; *writer* &mdash; `/notes/russian-fyodor-dostoevsky/`  
<i>Crime and Punishment</i> &middot; <i>The Brothers Karamazov</i> &middot; <i>Notes from Underground</i>
  - His life: the mock execution, Siberia, the debts
  - Notes from Underground, and the underground man
  - Crime and Punishment, and Raskolnikov
  - The Idiot and Demons
  - The Brothers Karamazov, and the Grand Inquisitor
  - Bakhtin on his polyphony: see the Literary Theory notes

**11. Leo Tolstoy** &mdash; *writer* &mdash; `/notes/russian-leo-tolstoy/`  
<i>War and Peace</i> &middot; <i>Anna Karenina</i> &middot; <i>The Death of Ivan Ilyich</i>
  - His life at Yasnaya Polyana, and his late change
  - War and Peace
  - Anna Karenina
  - The Death of Ivan Ilyich and the late stories
  - What Is Art?
  - Tolstoy and the English novelists

**12. Anton Chekhov** &mdash; *writer* &mdash; `/notes/russian-anton-chekhov/`  
<i>The Cherry Orchard</i> &middot; <i>Three Sisters</i> &middot; <i>The Seagull</i>
  - His life as doctor and writer
  - The Seagull and Uncle Vanya
  - Three Sisters and The Cherry Orchard
  - The short stories
  - Indirect action, subtext and the pause

**13. Maxim Gorky** &mdash; *writer* &mdash; `/notes/russian-maxim-gorky/`  
<i>The Lower Depths</i> &middot; <i>Mother</i> &middot; <i>My Childhood</i>
  - His life, and the name he chose
  - The Lower Depths
  - Mother
  - The autobiographies
  - His place under the new state

**14. Konstantin Stanislavski** &mdash; *writer* &mdash; `/notes/russian-konstantin-stanislavski/`  
<i>An Actor Prepares</i> &middot; <i>My Life in Art</i>
  - His life, and the Moscow Art Theatre
  - The system, and what it asked of an actor
  - His work on Chekhov's plays
  - Method acting after him

**15. Symbolism, Futurism and Acmeism** &mdash; *topic* &mdash; `/notes/russian-symbolism-futurism-and-acmeism/`
  - Three movements in Russian poetry
  - The Symbolists
  - The Futurists, and the shock they wanted
  - The Acmeists, and the return to the thing itself

**16. Alexander Blok** &mdash; *writer* &mdash; `/notes/russian-alexander-blok/`  
<i>The Twelve</i> &middot; <i>The Stranger</i>
  - His life, and the revolution
  - The Twelve
  - The Stranger and the early lyrics
  - Symbolism in his hands

**17. Vladimir Mayakovsky** &mdash; *writer* &mdash; `/notes/russian-vladimir-mayakovsky/`  
<i>A Cloud in Trousers</i> &middot; <i>The Bedbug</i>
  - His life, and its end
  - A Cloud in Trousers
  - The Bedbug and The Bathhouse
  - Poetry for the platform, and the stepped line

**18. Isaac Babel** &mdash; *writer* &mdash; `/notes/russian-isaac-babel/`  
<i>Red Cavalry</i> &middot; <i>Odessa Stories</i>
  - His life, and his end
  - Red Cavalry
  - The Odessa Stories
  - The very short story, cut to the bone

**19. Anna Akhmatova** &mdash; *writer* &mdash; `/notes/russian-anna-akhmatova/`  
<i>Requiem</i> &middot; <i>Poem Without a Hero</i>
  - Her life, and the years she could not publish
  - The early lyrics
  - Requiem
  - Poem Without a Hero

**20. Marina Tsvetaeva** &mdash; *writer* &mdash; `/notes/russian-marina-tsvetaeva/`  
<i>Poem of the End</i> &middot; the lyrics
  - Her life, her exile and her return
  - The lyrics
  - Poem of the End
  - Her letters

**21. Boris Pasternak** &mdash; *writer* &mdash; `/notes/russian-boris-pasternak/`  
<i>Doctor Zhivago</i> &middot; <i>My Sister, Life</i>
  - His life, and the prize he could not take
  - My Sister, Life, and the early poems
  - Doctor Zhivago
  - The poems of Yuri Zhivago
  - His translations of Shakespeare

**22. Mikhail Bulgakov** &mdash; *writer* &mdash; `/notes/russian-mikhail-bulgakov/`  
<i>The Master and Margarita</i> &middot; <i>Heart of a Dog</i>
  - His life, and the plays that were stopped
  - The Master and Margarita
  - Heart of a Dog and The White Guard
  - Satire, and the devil in Moscow

**23. Aleksandr Solzhenitsyn** &mdash; *writer* &mdash; `/notes/russian-aleksandr-solzhenitsyn/`  
<i>One Day in the Life of Ivan Denisovich</i> &middot; <i>The Gulag Archipelago</i>
  - His life: the war, the camps, the exile
  - One Day in the Life of Ivan Denisovich
  - Cancer Ward and The First Circle
  - The Gulag Archipelago

**24. Socialist Realism** &mdash; *topic* &mdash; `/notes/russian-socialist-realism/`
  - What the state asked writers to produce
  - The positive hero
  - The Writers' Union, and what happened to those outside it
  - Writing that got round it

### Region 5. German Literature

`german-literature` &middot; taxonomy node `german-literature` &middot; Read in English translation &middot; **26 cards: 19 writers, 7 topics**

> Goethe, who gave the world the word Weltliteratur, with Schiller and the Romantics, then Rilke, Kafka, Mann and Brecht.

**1. Introduction to German Literature** &mdash; *topic* &mdash; `/notes/german-introduction/`
  - German literature and the idea of world literature
  - Sturm und Drang, Weimar classicism, Romanticism, modernism
  - Translation, and the German book in England
  - Why English papers ask about German writers

**2. Sturm und Drang** &mdash; *topic* &mdash; `/notes/german-sturm-und-drang/`
  - Storm and stress: where the name comes from
  - Feeling against rule
  - The young Goethe and the young Schiller
  - What the English Romantics took from it

**3. Gotthold Ephraim Lessing** &mdash; *writer* &mdash; `/notes/german-gotthold-ephraim-lessing/`  
<i>Laocoon</i> &middot; <i>Hamburg Dramaturgy</i> &middot; <i>Nathan the Wise</i>
  - His life, and the theatre at Hamburg
  - Laocoon: what poetry can do and painting cannot
  - Hamburg Dramaturgy, and his case against the French rules
  - Nathan the Wise

**4. Johann Gottfried Herder** &mdash; *writer* &mdash; `/notes/german-johann-gottfried-herder/`  
<i>Treatise on the Origin of Language</i> &middot; the essays on Shakespeare
  - His life, and his meeting with Goethe
  - Nations, folk song and the spirit of a people
  - His essay on Shakespeare
  - Herder and the idea of world literature

**5. Johann Wolfgang von Goethe** &mdash; *writer* &mdash; `/notes/german-johann-wolfgang-von-goethe/`  
<i>Faust</i> &middot; <i>The Sorrows of Young Werther</i> &middot; <i>Wilhelm Meister</i>
  - His life, and the long years at Weimar
  - The Sorrows of Young Werther
  - Faust, Part One and Part Two
  - Wilhelm Meister's Apprenticeship
  - The poems, and Goethe in English

**6. Weltliteratur: the Idea of World Literature** &mdash; *topic* &mdash; `/notes/german-weltliteratur-the-idea-of-world-literature/`
  - Goethe's word, and what he meant by it
  - Herder before him
  - How the idea travelled
  - World literature in the exam papers

**7. The Bildungsroman** &mdash; *topic* &mdash; `/notes/german-the-bildungsroman/`
  - The novel of growing up
  - Wilhelm Meister, and the pattern it set
  - The English examples: Dickens, Bronte, Joyce
  - Kunstlerroman, the novel of the artist

**8. Friedrich Schiller** &mdash; *writer* &mdash; `/notes/german-friedrich-schiller/`  
<i>The Robbers</i> &middot; <i>Mary Stuart</i> &middot; <i>On the Aesthetic Education of Man</i>
  - His life, and his friendship with Goethe
  - The Robbers and Don Carlos
  - Mary Stuart and Wallenstein
  - On the Aesthetic Education of Man
  - On Naive and Sentimental Poetry

**9. The Jena Circle and German Romanticism** &mdash; *topic* &mdash; `/notes/german-the-jena-circle-and-german-romanticism/`  
Friedrich Schlegel &middot; A. W. Schlegel
  - The circle at Jena, and its journal
  - Friedrich Schlegel, the fragment and Romantic irony
  - A. W. Schlegel's lectures, and his Shakespeare
  - What Coleridge took from them

**10. Novalis** &mdash; *writer* &mdash; `/notes/german-novalis/`  
<i>Hymns to the Night</i> &middot; <i>Heinrich von Ofterdingen</i>
  - His short life
  - Hymns to the Night
  - Heinrich von Ofterdingen, and the blue flower
  - The fragments

**11. Friedrich Holderlin** &mdash; *writer* &mdash; `/notes/german-friedrich-holderlin/`  
<i>Hyperion</i> &middot; the late hymns
  - His life, and his long illness
  - Hyperion
  - The odes and the late hymns
  - Greece in his poetry, and his readers in the next century

**12. Heinrich von Kleist** &mdash; *writer* &mdash; `/notes/german-heinrich-von-kleist/`  
<i>The Prince of Homburg</i> &middot; <i>Michael Kohlhaas</i> &middot; <i>The Marquise of O</i>
  - His life, and its end
  - The Prince of Homburg and Penthesilea
  - Michael Kohlhaas and the stories
  - On the Marionette Theatre

**13. Heinrich Heine** &mdash; *writer* &mdash; `/notes/german-heinrich-heine/`  
<i>Book of Songs</i> &middot; <i>Germany: A Winter's Tale</i>
  - His life, and his years in Paris
  - Book of Songs, and the lieder set to music
  - Germany: A Winter's Tale
  - Wit, politics and exile

**14. The Brothers Grimm** &mdash; *writer* &mdash; `/notes/german-the-brothers-grimm/`  
<i>Children's and Household Tales</i>
  - Their lives, and their work on the language
  - Children's and Household Tales
  - Collecting, and how much they edited
  - The fairy tale in English

**15. Georg Buchner** &mdash; *writer* &mdash; `/notes/german-georg-buchner/`  
<i>Woyzeck</i> &middot; <i>Danton's Death</i>
  - His very short life
  - Danton's Death
  - Woyzeck, and the unfinished scenes
  - Why modern theatre claims him

**16. Gerhart Hauptmann** &mdash; *writer* &mdash; `/notes/german-gerhart-hauptmann/`  
<i>The Weavers</i> &middot; <i>Before Dawn</i>
  - His life and his long career
  - The Weavers
  - Naturalism on the German stage
  - His later symbolic plays

**17. Friedrich Nietzsche** &mdash; *writer* &mdash; `/notes/german-friedrich-nietzsche/`  
<i>The Birth of Tragedy</i> &middot; <i>Thus Spoke Zarathustra</i>
  - His life, and his collapse
  - The Birth of Tragedy: the Apollonian and the Dionysian
  - Thus Spoke Zarathustra
  - What Yeats, Lawrence and Mann took from him
  - His place in later theory: see the Literary Theory notes

**18. Rainer Maria Rilke** &mdash; *writer* &mdash; `/notes/german-rainer-maria-rilke/`  
<i>Duino Elegies</i> &middot; <i>Sonnets to Orpheus</i> &middot; <i>Letters to a Young Poet</i>
  - His life, and his patrons
  - New Poems, and the thing-poem
  - Duino Elegies
  - Sonnets to Orpheus
  - Letters to a Young Poet

**19. Thomas Mann** &mdash; *writer* &mdash; `/notes/german-thomas-mann/`  
<i>The Magic Mountain</i> &middot; <i>Death in Venice</i> &middot; <i>Buddenbrooks</i>
  - His life, and his exile
  - Buddenbrooks
  - Death in Venice
  - The Magic Mountain
  - Doctor Faustus
  - The artist against the citizen

**20. Franz Kafka** &mdash; *writer* &mdash; `/notes/german-franz-kafka/`  
<i>The Trial</i> &middot; <i>The Castle</i> &middot; <i>The Metamorphosis</i>
  - His life in Prague, and his office work
  - The Metamorphosis
  - The Trial
  - The Castle
  - The short pieces, and the letter to his father
  - Max Brod, and the books that were not burnt

**21. The Kafkaesque** &mdash; *topic* &mdash; `/notes/german-the-kafkaesque/`
  - What the word has come to mean
  - The law that cannot be reached
  - Guilt without a charge
  - How critics use the word, and how loosely

**22. Hermann Hesse** &mdash; *writer* &mdash; `/notes/german-hermann-hesse/`  
<i>Siddhartha</i> &middot; <i>Steppenwolf</i> &middot; <i>The Glass Bead Game</i>
  - His life, and his reading in Indian thought
  - Siddhartha
  - Steppenwolf
  - Narcissus and Goldmund, and The Glass Bead Game

**23. Bertolt Brecht** &mdash; *writer* &mdash; `/notes/german-bertolt-brecht/`  
<i>Mother Courage</i> &middot; <i>The Caucasian Chalk Circle</i> &middot; <i>Galileo</i>
  - His life, and his years away from Germany
  - The Threepenny Opera
  - Mother Courage and Her Children
  - The Life of Galileo and The Good Person of Szechwan
  - The Caucasian Chalk Circle

**24. Erich Maria Remarque** &mdash; *writer* &mdash; `/notes/german-erich-maria-remarque/`  
<i>All Quiet on the Western Front</i>
  - His life, and his exile
  - All Quiet on the Western Front
  - The war novel, beside the English war poets

**25. Epic Theatre and the Alienation Effect** &mdash; *topic* &mdash; `/notes/german-epic-theatre-and-the-alienation-effect/`
  - What Brecht wanted the audience to do
  - The alienation effect
  - Songs, placards and the broken illusion
  - Epic theatre against dramatic theatre
  - Brecht in English and Indian theatre

**26. Gunter Grass** &mdash; *writer* &mdash; `/notes/german-gunter-grass/`  
<i>The Tin Drum</i> &middot; <i>Cat and Mouse</i> &middot; <i>Dog Years</i>
  - His life, and the war he wrote about
  - The Tin Drum
  - The Danzig Trilogy
  - Coming to terms with the past

### Region 6. Italian Literature

`italian-literature` &middot; taxonomy node `italian-literature` &middot; Read in English translation &middot; **22 cards: 15 writers, 7 topics**

> Dante, Petrarch and Boccaccio, whom Chaucer read; the Renaissance of Machiavelli and Ariosto; and the modern writers from Pirandello to Calvino.

**1. Introduction to Italian Literature** &mdash; *topic* &mdash; `/notes/italian-introduction/`
  - Italian literature and English literature
  - From Latin to the Italian of Tuscany
  - What Chaucer and the Elizabethans took from Italy
  - Why English papers ask about Italian writers

**2. The Three Crowns of Florence** &mdash; *topic* &mdash; `/notes/italian-the-three-crowns-of-florence/`  
Dante &middot; Petrarch &middot; Boccaccio
  - Who the three are, and why they are counted together
  - The making of a literary language
  - Their reach into English poetry

**3. Dante Alighieri** &mdash; *writer* &mdash; `/notes/italian-dante-alighieri/`  
<i>The Divine Comedy</i> &middot; <i>La Vita Nuova</i>
  - His life, and his exile from Florence
  - La Vita Nuova, and Beatrice
  - Inferno
  - Purgatorio and Paradiso
  - De Vulgari Eloquentia
  - Dante in English: Cary, Longfellow, Eliot

**4. Terza Rima and the Allegory of the Journey** &mdash; *topic* &mdash; `/notes/italian-terza-rima-and-the-allegory-of-the-journey/`
  - The three-line stanza, and its chain of rhyme
  - Terza rima in English
  - The journey as allegory
  - The guide, and the four levels of meaning

**5. Francesco Petrarch** &mdash; *writer* &mdash; `/notes/italian-francesco-petrarch/`  
the <i>Canzoniere</i> &middot; <i>Secretum</i>
  - His life, and his letters
  - The Canzoniere, and Laura
  - His Latin works, and the laurel crown
  - Petrarch and the humanists

**6. The Petrarchan Sonnet in English** &mdash; *topic* &mdash; `/notes/italian-the-petrarchan-sonnet-in-english/`
  - The octave and the sestet
  - Wyatt and Surrey bring it over
  - The Petrarchan conceit, and the catalogue of beauties
  - Shakespeare's answer in Sonnet 130

**7. Giovanni Boccaccio** &mdash; *writer* &mdash; `/notes/italian-giovanni-boccaccio/`  
<i>The Decameron</i> &middot; <i>Il Filostrato</i> &middot; <i>Teseida</i>
  - His life, and his friendship with Petrarch
  - The Decameron
  - Il Filostrato, and Chaucer's Troilus
  - Teseida, and The Knight's Tale

**8. The Frame Story and the Italian Novella** &mdash; *topic* &mdash; `/notes/italian-the-frame-story-and-the-italian-novella/`
  - What a frame story does
  - The Decameron's ten days
  - The novella as a form
  - Painter's Palace of Pleasure, and the Elizabethan plots

**9. Niccolo Machiavelli** &mdash; *writer* &mdash; `/notes/italian-niccolo-machiavelli/`  
<i>The Prince</i> &middot; <i>The Discourses</i> &middot; <i>Mandragola</i>
  - His life in and out of office
  - The Prince
  - The Discourses on Livy
  - Mandragola

**10. The Machiavel on the English Stage** &mdash; *topic* &mdash; `/notes/italian-the-machiavel-on-the-english-stage/`
  - How his name turned into a stage villain
  - Gentillet, and the English misreading
  - Marlowe's Barabas, and Shakespeare's Richard III
  - The difference between Machiavelli and the Machiavel

**11. Baldassare Castiglione** &mdash; *writer* &mdash; `/notes/italian-baldassare-castiglione/`  
<i>The Book of the Courtier</i>
  - His life at Urbino
  - The Book of the Courtier
  - Sprezzatura
  - Hoby's translation, and the English gentleman

**12. Giovanni Pico della Mirandola** &mdash; *writer* &mdash; `/notes/italian-giovanni-pico-della-mirandola/`  
<i>Oration on the Dignity of Man</i>
  - His life, and his nine hundred theses
  - The Oration on the Dignity of Man
  - Humanism, and what it says about people

**13. Ludovico Ariosto** &mdash; *writer* &mdash; `/notes/italian-ludovico-ariosto/`  
<i>Orlando Furioso</i>
  - His life at the court of Ferrara
  - Orlando Furioso
  - The interlaced story
  - Harington's translation, and Spenser

**14. Torquato Tasso** &mdash; *writer* &mdash; `/notes/italian-torquato-tasso/`  
<i>Jerusalem Delivered</i> &middot; <i>Aminta</i>
  - His life, and his long confinement
  - Jerusalem Delivered
  - Aminta, and the pastoral play
  - Fairfax's translation, and Milton

**15. Giacomo Leopardi** &mdash; *writer* &mdash; `/notes/italian-giacomo-leopardi/`  
the <i>Canti</i> &middot; <i>Operette morali</i>
  - His life, and his illness
  - The Canti
  - L'Infinito
  - Operette morali, and his pessimism

**16. Alessandro Manzoni** &mdash; *writer* &mdash; `/notes/italian-alessandro-manzoni/`  
<i>The Betrothed</i>
  - His life, and the language question
  - The Betrothed
  - The historical novel in Italy, after Scott

**17. Giovanni Verga** &mdash; *writer* &mdash; `/notes/italian-giovanni-verga/`  
<i>The House by the Medlar Tree</i> &middot; <i>Cavalleria Rusticana</i>
  - His life, and Sicily
  - Verismo
  - The House by the Medlar Tree
  - Cavalleria Rusticana

**18. Luigi Pirandello** &mdash; *writer* &mdash; `/notes/italian-luigi-pirandello/`  
<i>Six Characters in Search of an Author</i> &middot; <i>Henry IV</i>
  - His life, and his wife's illness
  - Six Characters in Search of an Author
  - Henry IV, and Right You Are
  - The play about a play
  - Mask, face and the humour he called umorismo

**19. Futurism and Marinetti** &mdash; *topic* &mdash; `/notes/italian-futurism-and-marinetti/`  
Filippo Tommaso Marinetti
  - The Futurist manifesto
  - Speed, machines and the noise of the city
  - Words set free on the page
  - Futurism, Vorticism and the English avant-garde

**20. Primo Levi** &mdash; *writer* &mdash; `/notes/italian-primo-levi/`  
<i>If This Is a Man</i> &middot; <i>The Periodic Table</i>
  - His life, and Auschwitz
  - If This Is a Man
  - The Truce, and The Drowned and the Saved
  - The Periodic Table
  - Witness, and plain language

**21. Italo Calvino** &mdash; *writer* &mdash; `/notes/italian-italo-calvino/`  
<i>Invisible Cities</i> &middot; <i>If on a Winter's Night a Traveller</i>
  - His life, and the partisans
  - Our Ancestors
  - Invisible Cities
  - If on a Winter's Night a Traveller
  - Six Memos for the Next Millennium

**22. Umberto Eco** &mdash; *writer* &mdash; `/notes/italian-umberto-eco/`  
<i>The Name of the Rose</i> &middot; <i>Foucault's Pendulum</i>
  - His life as scholar and novelist
  - The Name of the Rose
  - Foucault's Pendulum
  - His work on signs: see the Literary Theory notes

### Region 7. Spanish and Latin American Literature

`spanish-literature` &middot; taxonomy node `spanish-literature` &middot; Read in English translation &middot; **30 cards: 22 writers, 8 topics**

> Cervantes and the Spanish Golden Age, Lorca's theatre, and the Latin American Boom of Borges, Garcia Marquez and Neruda.

**1. Introduction to Spanish and Latin American Literature** &mdash; *topic* &mdash; `/notes/spanish-introduction/`
  - One language, two histories
  - The Golden Age, the Generation of 1898, and the Boom
  - Translation, and the Spanish book in English
  - Why English papers ask about these writers

**2. The Picaresque and Lazarillo de Tormes** &mdash; *topic* &mdash; `/notes/spanish-the-picaresque-and-lazarillo-de-tormes/`
  - What a picaro is
  - Lazarillo de Tormes
  - Guzman de Alfarache
  - The picaresque in English: Nashe, Defoe, Fielding, Smollett

**3. Miguel de Cervantes** &mdash; *writer* &mdash; `/notes/spanish-miguel-de-cervantes/`  
<i>Don Quixote</i> &middot; <i>Exemplary Novels</i>
  - His life: the soldier, the captive, the clerk
  - Don Quixote, Part One
  - Don Quixote, Part Two, and the false sequel
  - Sancho Panza, and the pair
  - Shelton's translation, and the English novel

**4. Lope de Vega** &mdash; *writer* &mdash; `/notes/spanish-lope-de-vega/`  
<i>Fuenteovejuna</i> &middot; <i>The Dog in the Manger</i>
  - His life, and how much he wrote
  - Fuenteovejuna
  - The New Art of Writing Plays
  - Honour, and the three-act comedia

**5. Tirso de Molina** &mdash; *writer* &mdash; `/notes/spanish-tirso-de-molina/`  
<i>The Trickster of Seville</i>
  - His life as friar and playwright
  - The Trickster of Seville
  - Don Juan enters literature

**6. The Don Juan Story** &mdash; *topic* &mdash; `/notes/spanish-the-don-juan-story/`
  - From Tirso to Moliere
  - Mozart's Don Giovanni
  - Byron's Don Juan, and what he changed
  - Shaw's Man and Superman

**7. Luis de Gongora** &mdash; *writer* &mdash; `/notes/spanish-luis-de-gongora/`  
the <i>Solitudes</i> &middot; <i>Polifemo</i>
  - His life, and his quarrels
  - The Solitudes
  - Culteranismo, and the difficult style
  - Gongorism as a word in criticism

**8. Francisco de Quevedo** &mdash; *writer* &mdash; `/notes/spanish-francisco-de-quevedo/`  
<i>El Buscon</i> &middot; the <i>Suenos</i>
  - His life at court, and in prison
  - El Buscon
  - The Suenos (Dreams)
  - Conceptismo, against Gongora

**9. Pedro Calderon de la Barca** &mdash; *writer* &mdash; `/notes/spanish-pedro-calderon-de-la-barca/`  
<i>Life Is a Dream</i> &middot; <i>The Mayor of Zalamea</i>
  - His life, and the court theatre
  - Life Is a Dream
  - The Mayor of Zalamea
  - The auto sacramental
  - Shelley and the German Romantics on Calderon

**10. Benito Perez Galdos** &mdash; *writer* &mdash; `/notes/spanish-benito-perez-galdos/`  
<i>Fortunata and Jacinta</i>
  - His life, and Madrid
  - Fortunata and Jacinta
  - The National Episodes
  - The Spanish realist novel, beside Dickens and Balzac

**11. Ruben Dario** &mdash; *writer* &mdash; `/notes/spanish-ruben-dario/`  
<i>Azul</i> &middot; <i>Prosas Profanas</i>
  - His life, and his travels
  - Azul, and Prosas Profanas
  - Modernismo, and what it changed in Spanish verse
  - His debt to the French Symbolists

**12. The Spanish Golden Age Comedia** &mdash; *topic* &mdash; `/notes/spanish-the-spanish-golden-age-comedia/`
  - Three acts, and a full theatre
  - The corral de comedias
  - Honour, disguise and the gracioso
  - What it shares with the Elizabethan stage, and what it does not

**13. Miguel de Unamuno** &mdash; *writer* &mdash; `/notes/spanish-miguel-de-unamuno/`  
<i>Mist</i> &middot; <i>The Tragic Sense of Life</i>
  - His life, and his exile
  - The Tragic Sense of Life
  - Mist, and the character who argues with his author
  - The nivola

**14. The Generation of 1898** &mdash; *topic* &mdash; `/notes/spanish-the-generation-of-1898/`
  - The defeat of 1898, and the question it raised
  - Who is counted in the group
  - Castile, and the search for Spain
  - The Generation of 1927 after them

**15. Antonio Machado** &mdash; *writer* &mdash; `/notes/spanish-antonio-machado/`  
<i>Campos de Castilla</i> &middot; <i>Soledades</i>
  - His life, and his flight to France
  - Soledades
  - Campos de Castilla
  - The road made by walking

**16. Juan Ramon Jimenez** &mdash; *writer* &mdash; `/notes/spanish-juan-ramon-jimenez/`  
<i>Platero and I</i> &middot; the later poems
  - His life, and his exile
  - Platero and I
  - Pure poetry, and his revisions
  - His influence on younger Spanish poets

**17. Federico Garcia Lorca** &mdash; *writer* &mdash; `/notes/spanish-federico-garcia-lorca/`  
<i>Blood Wedding</i> &middot; <i>Yerma</i> &middot; <i>The House of Bernarda Alba</i>
  - His life, and his death in 1936
  - Gypsy Ballads
  - Blood Wedding and Yerma
  - The House of Bernarda Alba
  - Poet in New York
  - His lecture on duende

**18. Duende and the Spanish Ballad** &mdash; *topic* &mdash; `/notes/spanish-duende-and-the-spanish-ballad/`
  - What Lorca meant by duende
  - The romance, and the ballad tradition
  - Cante jondo
  - The ballad in English, for comparison

**19. Pablo Neruda** &mdash; *writer* &mdash; `/notes/spanish-pablo-neruda/`  
<i>Twenty Love Poems</i> &middot; <i>Canto General</i>
  - His life, his politics and his posts abroad
  - Twenty Love Poems and a Song of Despair
  - Residence on Earth
  - Canto General
  - The odes to ordinary things

**20. Jorge Luis Borges** &mdash; *writer* &mdash; `/notes/spanish-jorge-luis-borges/`  
<i>Ficciones</i> &middot; <i>The Aleph</i> &middot; <i>Labyrinths</i>
  - His life, the library and his blindness
  - Ficciones
  - The Library of Babel, and The Garden of Forking Paths
  - Pierre Menard, Author of the Quixote
  - The Aleph
  - Borges and later theory

**21. Juan Rulfo** &mdash; *writer* &mdash; `/notes/spanish-juan-rulfo/`  
<i>Pedro Paramo</i> &middot; <i>The Burning Plain</i>
  - His life, and how little he published
  - The Burning Plain
  - Pedro Paramo
  - The village of the dead, and what later writers took from it

**22. Magic Realism** &mdash; *topic* &mdash; `/notes/spanish-magic-realism/`
  - Where the term comes from
  - Carpentier's lo real maravilloso
  - The marvellous told as plain fact
  - Magic realism in Indian and English fiction

**23. Alejo Carpentier** &mdash; *writer* &mdash; `/notes/spanish-alejo-carpentier/`  
<i>The Kingdom of This World</i> &middot; <i>The Lost Steps</i>
  - His life, and his years in Europe
  - The Kingdom of This World, and its preface
  - The Lost Steps
  - The baroque in the New World

**24. Octavio Paz** &mdash; *writer* &mdash; `/notes/spanish-octavio-paz/`  
<i>The Labyrinth of Solitude</i> &middot; <i>Sunstone</i>
  - His life, and his years as a diplomat
  - The Labyrinth of Solitude
  - Sunstone
  - The Bow and the Lyre
  - Mexico, and his reading in India

**25. Julio Cortazar** &mdash; *writer* &mdash; `/notes/spanish-julio-cortazar/`  
<i>Hopscotch</i> &middot; <i>Blow-Up and Other Stories</i>
  - His life in Argentina and Paris
  - Hopscotch, and its two ways of reading
  - The short stories
  - Blow-Up, and the film after it

**26. Gabriel Garcia Marquez** &mdash; *writer* &mdash; `/notes/spanish-gabriel-garcia-marquez/`  
<i>One Hundred Years of Solitude</i> &middot; <i>Love in the Time of Cholera</i>
  - His life, and journalism
  - One Hundred Years of Solitude
  - Macondo, and the Buendia family
  - Chronicle of a Death Foretold
  - Love in the Time of Cholera

**27. The Latin American Boom** &mdash; *topic* &mdash; `/notes/spanish-the-latin-american-boom/`
  - What the Boom was, and when
  - The four names most often given
  - Translation, and the world audience
  - What came after it

**28. Carlos Fuentes** &mdash; *writer* &mdash; `/notes/spanish-carlos-fuentes/`  
<i>The Death of Artemio Cruz</i> &middot; <i>Aura</i>
  - His life, and Mexico
  - The Death of Artemio Cruz
  - Aura
  - The Old Gringo

**29. Mario Vargas Llosa** &mdash; *writer* &mdash; `/notes/spanish-mario-vargas-llosa/`  
<i>The Time of the Hero</i> &middot; <i>Conversation in the Cathedral</i>
  - His life, and his politics
  - The Time of the Hero
  - Conversation in the Cathedral
  - Aunt Julia and the Scriptwriter
  - The War of the End of the World

**30. Isabel Allende** &mdash; *writer* &mdash; `/notes/spanish-isabel-allende/`  
<i>The House of the Spirits</i> &middot; <i>Eva Luna</i>
  - Her life, and Chile
  - The House of the Spirits
  - Of Love and Shadows, and Eva Luna
  - Her place after the Boom

### Region 8. Scandinavian Literature

`scandinavian-literature` &middot; taxonomy node `scandinavian-literature` &middot; Read in English translation &middot; **17 cards: 10 writers, 7 topics**

> The Old Norse Eddas and sagas that stand beside Old English, then Ibsen and Strindberg, who changed modern drama in England too.

**1. Introduction to Scandinavian Literature** &mdash; *topic* &mdash; `/notes/scandinavian-introduction/`
  - The Nordic languages and their literatures
  - Old Norse beside Old English
  - The modern breakthrough
  - Why English papers ask about Nordic writers

**2. The Poetic Edda and the Prose Edda** &mdash; *topic* &mdash; `/notes/scandinavian-the-poetic-edda-and-the-prose-edda/`
  - The Poetic Edda: the poems of gods and heroes
  - The Voluspa and the Havamal
  - The Prose Edda, and why it was written
  - The Norse myths in short

**3. Snorri Sturluson** &mdash; *writer* &mdash; `/notes/scandinavian-snorri-sturluson/`  
<i>Prose Edda</i> &middot; <i>Heimskringla</i>
  - His life, and Icelandic politics
  - The Prose Edda
  - Heimskringla, the sagas of the kings
  - What we would not know without him

**4. The Icelandic Sagas** &mdash; *topic* &mdash; `/notes/scandinavian-the-icelandic-sagas/`  
<i>Njal's Saga</i> &middot; <i>Egil's Saga</i> &middot; <i>Laxdaela Saga</i>
  - What a family saga is
  - Njal's Saga
  - Egil's Saga and Laxdaela Saga
  - Plain telling, feud and fate
  - Morris, Auden and the English translators

**5. Skaldic Poetry and the Kenning** &mdash; *topic* &mdash; `/notes/scandinavian-skaldic-poetry-and-the-kenning/`
  - The skald, and his patron
  - The kenning
  - Alliteration and strict metre
  - The kenning in Old English verse

**6. Norse Myth in English Poetry** &mdash; *topic* &mdash; `/notes/scandinavian-norse-myth-in-english-poetry/`
  - Gray's Norse odes
  - William Morris and the saga translations
  - Ragnarok, Odin and the modern retellings
  - Why Old English students meet it

**7. Hans Christian Andersen** &mdash; *writer* &mdash; `/notes/scandinavian-hans-christian-andersen/`  
<i>Fairy Tales</i>
  - His life, and his travels
  - The Little Mermaid and The Ugly Duckling
  - The Emperor's New Clothes
  - The literary fairy tale, against the folk tale

**8. Soren Kierkegaard** &mdash; *writer* &mdash; `/notes/scandinavian-soren-kierkegaard/`  
<i>Either/Or</i> &middot; <i>Fear and Trembling</i>
  - His life, and his broken engagement
  - Either/Or
  - Fear and Trembling
  - The aesthetic, the ethical and the religious
  - His place before existentialism

**9. Henrik Ibsen** &mdash; *writer* &mdash; `/notes/scandinavian-henrik-ibsen/`  
<i>A Doll's House</i> &middot; <i>Hedda Gabler</i> &middot; <i>Ghosts</i>
  - His life, and his years out of Norway
  - Brand and Peer Gynt
  - A Doll's House
  - Ghosts and An Enemy of the People
  - The Wild Duck
  - Hedda Gabler and The Master Builder

**10. The Problem Play and the Well-Made Play** &mdash; *topic* &mdash; `/notes/scandinavian-the-problem-play-and-the-well-made-play/`
  - Scribe, Sardou and the well-made play
  - What Ibsen kept of it, and what he changed
  - The problem play
  - The retrospective method

**11. Ibsen, Shaw and the English Stage** &mdash; *topic* &mdash; `/notes/scandinavian-ibsen-shaw-and-the-english-stage/`
  - William Archer's translations
  - Shaw's The Quintessence of Ibsenism
  - The row over Ghosts in London
  - Ibsen in Indian theatre

**12. Bjornstjerne Bjornson** &mdash; *writer* &mdash; `/notes/scandinavian-bjornstjerne-bjornson/`  
<i>Synnove Solbakken</i> &middot; the plays
  - His life, and his public work
  - The peasant tales
  - His plays beside Ibsen's
  - The Norwegian national anthem

**13. August Strindberg** &mdash; *writer* &mdash; `/notes/scandinavian-august-strindberg/`  
<i>Miss Julie</i> &middot; <i>The Father</i> &middot; <i>A Dream Play</i>
  - His life, and his crises
  - The Father and Miss Julie
  - The preface to Miss Julie
  - A Dream Play and The Ghost Sonata
  - From naturalism to expressionism

**14. Knut Hamsun** &mdash; *writer* &mdash; `/notes/scandinavian-knut-hamsun/`  
<i>Hunger</i> &middot; <i>Growth of the Soil</i>
  - His life, and the disgrace at the end of it
  - Hunger
  - Pan and Mysteries
  - Growth of the Soil
  - The mind told from inside

**15. Selma Lagerlof** &mdash; *writer* &mdash; `/notes/scandinavian-selma-lagerlof/`  
<i>Gosta Berling's Saga</i> &middot; <i>The Wonderful Adventures of Nils</i>
  - Her life, and her teaching
  - Gosta Berling's Saga
  - The Wonderful Adventures of Nils
  - Legend and landscape

**16. Sigrid Undset** &mdash; *writer* &mdash; `/notes/scandinavian-sigrid-undset/`  
<i>Kristin Lavransdatter</i>
  - Her life, and her exile in the war
  - Kristin Lavransdatter
  - The Master of Hestviken
  - The medieval novel, and faith

**17. Halldor Laxness** &mdash; *writer* &mdash; `/notes/scandinavian-halldor-laxness/`  
<i>Independent People</i>
  - His life in Iceland
  - Independent People
  - Iceland's Bell, and the later novels
  - The saga manner in a modern novel

### Region 9. East Asian Literature

`east-asian-literature` &middot; taxonomy node `east-asian-literature` &middot; Read in English translation &middot; **34 cards: 25 writers, 9 topics**

> The classical poetry and fiction of China, the Japanese Genji, haiku and Noh, and the Korean sijo and pansori.

**1. Introduction to East Asian Literature** &mdash; *topic* &mdash; `/notes/east-asian-introduction/`
  - China, Japan and Korea: three traditions
  - The classical and the modern
  - Translation, and the English reader
  - Why English papers ask about East Asian writers

**2. The Book of Songs (Shijing)** &mdash; *topic* &mdash; `/notes/east-asian-the-book-of-songs-shijing/`
  - The oldest collection of Chinese poetry
  - Airs, odes and hymns
  - Its place among the Confucian classics
  - Pound's and Waley's versions

**3. Confucius** &mdash; *writer* &mdash; `/notes/east-asian-confucius/`  
the <i>Analects</i>
  - His life, and his pupils
  - The Analects
  - The gentleman, ritual and the right name for a thing
  - Confucius in English translation

**4. Laozi** &mdash; *writer* &mdash; `/notes/east-asian-laozi/`  
the <i>Tao Te Ching</i>
  - What is known, and what is only said, of his life
  - The Tao Te Ching
  - The way, and doing by not doing
  - Its many English versions

**5. Li Bai** &mdash; *writer* &mdash; `/notes/east-asian-li-bai/`  
the <i>shi</i> poems
  - His life, and his wandering
  - Wine, the moon and the road
  - Quiet Night Thought
  - Pound's Cathay, and Li Bai in English

**6. Du Fu** &mdash; *writer* &mdash; `/notes/east-asian-du-fu/`  
the <i>shi</i> poems
  - His life, and the An Lushan rebellion
  - The poems of war and hunger
  - Spring View, and the late poems
  - The regulated verse he perfected

**7. Wang Wei** &mdash; *writer* &mdash; `/notes/east-asian-wang-wei/`  
the quatrains &middot; the Wang River poems
  - His life as official and recluse
  - Poems of mountain and water
  - Buddhism in his verse
  - Poetry and painting in one hand

**8. Tang Poetry and the English Translators** &mdash; *topic* &mdash; `/notes/east-asian-tang-poetry-and-the-english-translators/`
  - Why the Tang is called the great age
  - The regulated verse and the quatrain
  - Arthur Waley and Ezra Pound
  - What is lost, and what is gained, in English

**9. The Four Great Classical Chinese Novels** &mdash; *topic* &mdash; `/notes/east-asian-the-four-great-classical-chinese-novels/`
  - Which four, and when they were written
  - Romance of the Three Kingdoms
  - Water Margin
  - Journey to the West, and Dream of the Red Chamber
  - The chapter novel, and the storyteller's voice

**10. Wu Cheng'en** &mdash; *writer* &mdash; `/notes/east-asian-wu-chengen/`  
<i>Journey to the West</i>
  - What is known of his life
  - Journey to the West
  - The Monkey King
  - Waley's Monkey, and the story in English

**11. Cao Xueqin** &mdash; *writer* &mdash; `/notes/east-asian-cao-xueqin/`  
<i>Dream of the Red Chamber</i>
  - His life, and his family's fall
  - Dream of the Red Chamber
  - The great house, and the two cousins
  - Redology: the study of one book

**12. Lu Xun** &mdash; *writer* &mdash; `/notes/east-asian-lu-xun/`  
<i>The True Story of Ah Q</i> &middot; <i>A Madman's Diary</i>
  - His life, and his turn from medicine
  - A Madman's Diary
  - The True Story of Ah Q
  - Writing in the plain spoken language
  - The father of modern Chinese literature

**13. Lao She** &mdash; *writer* &mdash; `/notes/east-asian-lao-she/`  
<i>Rickshaw Boy</i> &middot; <i>Teahouse</i>
  - His life, and his years in London
  - Rickshaw Boy
  - Teahouse
  - Peking speech on the page

**14. Mo Yan** &mdash; *writer* &mdash; `/notes/east-asian-mo-yan/`  
<i>Red Sorghum</i> &middot; <i>Life and Death Are Wearing Me Out</i>
  - His life, and the name he writes under
  - Red Sorghum
  - Life and Death Are Wearing Me Out
  - The village, the century and the tall tale

**15. The Man'yoshu, Tanka and Renga** &mdash; *topic* &mdash; `/notes/east-asian-the-manyoshu-tanka-and-renga/`
  - The Man'yoshu, the oldest Japanese collection
  - The tanka: thirty-one syllables
  - Linked verse, and how renga is made
  - How haiku grew out of renga

**16. Murasaki Shikibu** &mdash; *writer* &mdash; `/notes/east-asian-murasaki-shikibu/`  
<i>The Tale of Genji</i>
  - Her life at the Heian court
  - The Tale of Genji
  - Mono no aware
  - Waley's and Seidensticker's translations

**17. Sei Shonagon** &mdash; *writer* &mdash; `/notes/east-asian-sei-shonagon/`  
<i>The Pillow Book</i>
  - Her life at court, beside Murasaki
  - The Pillow Book
  - The list as a literary form
  - Zuihitsu, the following of the brush

**18. Matsuo Basho** &mdash; *writer* &mdash; `/notes/east-asian-matsuo-basho/`  
<i>The Narrow Road to the Deep North</i> &middot; the haiku
  - His life, and his journeys on foot
  - The old pond, and the frog
  - The Narrow Road to the Deep North
  - Haibun: prose and haiku together
  - The season word, and the cutting word

**19. Haiku, Imagism and the English Poets** &mdash; *topic* &mdash; `/notes/east-asian-haiku-imagism-and-the-english-poets/`
  - What a haiku is, and what it is not
  - Pound's In a Station of the Metro
  - The Imagist rules
  - Haiku written in English, and in Indian languages

**20. Zeami** &mdash; *writer* &mdash; `/notes/east-asian-zeami/`  
<i>Fushikaden</i> (The Transmission of the Flower)
  - His life, and the shogun's favour
  - Noh as he shaped it
  - Fushikaden, and the idea of the flower
  - Yugen
  - Yeats, Pound and the Noh in English

**21. Noh, Bunraku and Kabuki** &mdash; *topic* &mdash; `/notes/east-asian-noh-bunraku-and-kabuki/`
  - Noh: mask, chorus and slow time
  - Kyogen between the plays
  - Bunraku, the puppet theatre
  - Kabuki, and its actors
  - What Western theatre borrowed

**22. Chikamatsu Monzaemon** &mdash; *writer* &mdash; `/notes/east-asian-chikamatsu-monzaemon/`  
<i>The Love Suicides at Sonezaki</i>
  - His life, and the puppet stage
  - The Love Suicides at Sonezaki
  - The domestic play, and the history play
  - Duty against feeling

**23. Natsume Soseki** &mdash; *writer* &mdash; `/notes/east-asian-natsume-soseki/`  
<i>Kokoro</i> &middot; <i>I Am a Cat</i> &middot; <i>Botchan</i>
  - His life, and his years in London
  - I Am a Cat, and Botchan
  - Kokoro
  - The lonely modern self in Japan

**24. Yasunari Kawabata** &mdash; *writer* &mdash; `/notes/east-asian-yasunari-kawabata/`  
<i>Snow Country</i> &middot; <i>Thousand Cranes</i>
  - His life, and his Nobel address
  - Snow Country
  - Thousand Cranes, and The Sound of the Mountain
  - Beauty, silence and loss

**25. Yukio Mishima** &mdash; *writer* &mdash; `/notes/east-asian-yukio-mishima/`  
<i>The Temple of the Golden Pavilion</i> &middot; <i>Confessions of a Mask</i>
  - His life, and its end
  - Confessions of a Mask
  - The Temple of the Golden Pavilion
  - The Sea of Fertility
  - Beauty, the body and the past

**26. Kobo Abe** &mdash; *writer* &mdash; `/notes/east-asian-kobo-abe/`  
<i>The Woman in the Dunes</i>
  - His life, and Manchuria
  - The Woman in the Dunes
  - The Face of Another
  - The trap, and the man who cannot leave it

**27. Kenzaburo Oe** &mdash; *writer* &mdash; `/notes/east-asian-kenzaburo-oe/`  
<i>A Personal Matter</i> &middot; <i>The Silent Cry</i>
  - His life, and his son
  - A Personal Matter
  - The Silent Cry
  - Hiroshima Notes
  - The village, the war and the outsider

**28. Haruki Murakami** &mdash; *writer* &mdash; `/notes/east-asian-haruki-murakami/`  
<i>Norwegian Wood</i> &middot; <i>Kafka on the Shore</i> &middot; <i>The Wind-Up Bird Chronicle</i>
  - His life, and the jazz bar
  - Norwegian Wood
  - The Wind-Up Bird Chronicle
  - Kafka on the Shore
  - The ordinary and the strange, side by side

**29. Sijo: the Classical Korean Lyric** &mdash; *topic* &mdash; `/notes/east-asian-sijo-the-classical-korean-lyric/`  
Jeong Cheol &middot; Yi Hwang
  - What a sijo is, and its three lines
  - Jeong Cheol, who is credited with perfecting it
  - Yi Hwang, and the nature sijo
  - The gasa, a longer form beside it

**30. Hwang Chini** &mdash; *writer* &mdash; `/notes/east-asian-hwang-chini/`  
the sijo
  - Her life, as far as the record allows
  - Her sijo
  - Why she is called Korea's greatest woman poet

**31. Pansori and The Song of Chunhyang** &mdash; *topic* &mdash; `/notes/east-asian-pansori-and-the-song-of-chunhyang/`
  - Pansori: one singer and one drummer
  - The Song of Chunhyang
  - From sung story to printed tale
  - Its later life on stage and screen

**32. Kim Sowol** &mdash; *writer* &mdash; `/notes/east-asian-kim-sowol/`  
<i>Azaleas</i>
  - His short life
  - Azaleas
  - Folk rhythm in modern Korean verse

**33. Han Yong-un** &mdash; *writer* &mdash; `/notes/east-asian-han-yong-un/`  
<i>The Silence of Love</i>
  - His life as monk and patriot
  - The Silence of Love
  - Buddhism, longing and the nation

**34. Han Kang** &mdash; *writer* &mdash; `/notes/east-asian-han-kang/`  
<i>The Vegetarian</i> &middot; <i>Human Acts</i>
  - Her life, and her family of writers
  - The Vegetarian
  - Human Acts
  - The body, violence and refusal

### Region 10. West Asian Literature

`west-asian-literature` &middot; taxonomy node `west-asian-literature` &middot; Read in English translation &middot; **28 cards: 22 writers, 6 topics**

> The Arabic, Persian, Hebrew and Turkish traditions: the Thousand and One Nights, Rumi and Hafiz, Omar Khayyam, and modern writers from Mahfouz to Pamuk.

**1. Introduction to West Asian Literature** &mdash; *topic* &mdash; `/notes/west-asian-introduction/`
  - Arabic, Persian, Hebrew and Turkish: four traditions
  - The classical and the modern
  - Translation, and the English reader
  - Why English papers ask about these writers

**2. The Mu'allaqat and the Pre-Islamic Qasida** &mdash; *topic* &mdash; `/notes/west-asian-the-muallaqat-and-the-pre-islamic-qasida/`  
Imru' al-Qais
  - The qasida, and its three movements
  - The Mu'allaqat, the hanging odes
  - Imru' al-Qais
  - The desert, the camp and the beloved

**3. One Thousand and One Nights** &mdash; *topic* &mdash; `/notes/west-asian-one-thousand-and-one-nights/`
  - How the collection grew
  - Shahrazad, and the frame story
  - Sindbad, Aladdin and Ali Baba
  - Galland, Lane and Burton in Europe
  - Its mark on English and Indian fiction

**4. Al-Mutanabbi** &mdash; *writer* &mdash; `/notes/west-asian-al-mutanabbi/`  
the <i>Diwan</i>
  - His life, and his patrons
  - The praise poem, and the boast
  - Why Arabic readers rank him first

**5. Firdausi** &mdash; *writer* &mdash; `/notes/west-asian-firdausi/`  
<i>Shahnameh</i>
  - His life, and the thirty years of work
  - The Shahnameh, the book of kings
  - Rustam and Sohrab
  - Arnold's Sohrab and Rustum

**6. Omar Khayyam** &mdash; *writer* &mdash; `/notes/west-asian-omar-khayyam/`  
the <i>Rubaiyat</i>
  - His life as mathematician and astronomer
  - The rubai, a four-line stanza
  - The quatrains, and what they say
  - The question of which are really his

**7. FitzGerald's Rubaiyat and the Victorians** &mdash; *topic* &mdash; `/notes/west-asian-fitzgeralds-rubaiyat-and-the-victorians/`  
Edward FitzGerald
  - How FitzGerald made his version
  - Translation, or a poem of his own
  - Its fame in Victorian England
  - The Rubaiyat stanza in English

**8. Nizami Ganjavi** &mdash; *writer* &mdash; `/notes/west-asian-nizami-ganjavi/`  
<i>Khamsa</i> &middot; <i>Layla and Majnun</i>
  - His life in Ganja
  - The Khamsa, his five poems
  - Layla and Majnun
  - Khusrau and Shirin
  - The romance in Persian, and in India

**9. Attar of Nishapur** &mdash; *writer* &mdash; `/notes/west-asian-attar-of-nishapur/`  
<i>The Conference of the Birds</i>
  - His life, as the sources give it
  - The Conference of the Birds
  - The seven valleys
  - Allegory in Sufi poetry

**10. Rumi** &mdash; *writer* &mdash; `/notes/west-asian-rumi/`  
<i>Masnavi</i> &middot; <i>Divan-e Shams</i>
  - His life, and his meeting with Shams
  - The Masnavi
  - The reed flute, and the opening lines
  - The Divan-e Shams
  - Rumi in English, and his modern readers

**11. The Ghazal in English and Indian Poetry** &mdash; *topic* &mdash; `/notes/west-asian-the-ghazal-in-english-and-indian-poetry/`
  - What a ghazal is: sher, radif, qafia, maqta
  - The Persian ghazal, and the Urdu one
  - Ghalib and Mir: see the Indian Poetics notes
  - The ghazal written in English

**12. Saadi** &mdash; *writer* &mdash; `/notes/west-asian-saadi/`  
<i>Gulistan</i> &middot; <i>Bustan</i>
  - His life, and his travels
  - Gulistan, the rose garden
  - Bustan
  - Prose mixed with verse
  - The lines on the children of Adam

**13. Hafiz** &mdash; *writer* &mdash; `/notes/west-asian-hafiz/`  
the <i>Divan</i>
  - His life in Shiraz
  - The Divan
  - Wine, the beloved and the hypocrite
  - Goethe's West-Eastern Divan, and Emerson

**14. Ibn Khaldun** &mdash; *writer* &mdash; `/notes/west-asian-ibn-khaldun/`  
<i>Muqaddimah</i>
  - His life, and his offices
  - The Muqaddimah
  - Asabiyyah, and the rise and fall of states
  - Why later historians claim him

**15. Amir Khusrau** &mdash; *writer* &mdash; `/notes/west-asian-amir-khusrau/`  
the Persian divans &middot; the Hindavi verses
  - His life at the Delhi courts
  - His Persian poetry
  - The riddles and songs in Hindavi
  - Persian in India: see the Indian Poetics notes

**16. Yunus Emre** &mdash; *writer* &mdash; `/notes/west-asian-yunus-emre/`  
the <i>Divan</i>
  - His life, as tradition gives it
  - Poems in plain Turkish
  - Love of God, and love of people
  - His place in Turkish verse

**17. Sadegh Hedayat** &mdash; *writer* &mdash; `/notes/west-asian-sadegh-hedayat/`  
<i>The Blind Owl</i>
  - His life, and his end in Paris
  - The Blind Owl
  - The modern Persian novel begins
  - What he took from Europe, and what he did not

**18. The Hebrew Bible as Literature in English** &mdash; *topic* &mdash; `/notes/west-asian-the-hebrew-bible-as-literature-in-english/`
  - Reading it as literature, beside reading it as scripture
  - Job, Psalms, Ecclesiastes and the Song of Songs
  - Hebrew parallelism
  - The King James Version, and English prose

**19. S. Y. Agnon** &mdash; *writer* &mdash; `/notes/west-asian-s-y-agnon/`  
<i>Only Yesterday</i> &middot; <i>A Simple Story</i>
  - His life, and his two homes
  - Only Yesterday
  - A Simple Story, and the short fiction
  - Old Hebrew for a new novel

**20. Nazim Hikmet** &mdash; *writer* &mdash; `/notes/west-asian-nazim-hikmet/`  
<i>Human Landscapes from My Country</i>
  - His life, his prison years and his exile
  - Free verse in Turkish
  - Human Landscapes from My Country
  - The prison poems

**21. Naguib Mahfouz** &mdash; *writer* &mdash; `/notes/west-asian-naguib-mahfouz/`  
the <i>Cairo Trilogy</i> &middot; <i>Midaq Alley</i>
  - His life in Cairo
  - Midaq Alley
  - The Cairo Trilogy
  - Children of Gebelawi
  - The Arabic novel comes of age

**22. Taha Hussein** &mdash; *writer* &mdash; `/notes/west-asian-taha-hussein/`  
<i>The Days</i>
  - His life, and his blindness
  - The Days
  - His work on pre-Islamic poetry, and the row it caused
  - Education, and the modern Arabic essay

**23. Tawfiq al-Hakim** &mdash; *writer* &mdash; `/notes/west-asian-tawfiq-al-hakim/`  
<i>The People of the Cave</i> &middot; <i>Fate of a Cockroach</i>
  - His life, and his years in Paris
  - The People of the Cave
  - Theatre of the mind
  - The Arabic play as a form

**24. Yehuda Amichai** &mdash; *writer* &mdash; `/notes/west-asian-yehuda-amichai/`  
<i>Poems of Jerusalem</i>
  - His life, and his wars
  - The everyday voice in his poems
  - Jerusalem in his work
  - Love, war and irony

**25. Mahmoud Darwish** &mdash; *writer* &mdash; `/notes/west-asian-mahmoud-darwish/`  
<i>Identity Card</i> &middot; <i>Memory for Forgetfulness</i>
  - His life, and his exiles
  - Identity Card
  - Memory for Forgetfulness
  - Land, loss and the long poem

**26. Adonis** &mdash; *writer* &mdash; `/notes/west-asian-adonis/`  
<i>The Songs of Mihyar the Damascene</i>
  - His life, and the name he took
  - The Songs of Mihyar the Damascene
  - His case for a modern Arabic poetry
  - The prose poem in Arabic

**27. Amos Oz** &mdash; *writer* &mdash; `/notes/west-asian-amos-oz/`  
<i>My Michael</i> &middot; <i>A Tale of Love and Darkness</i>
  - His life, and the kibbutz
  - My Michael
  - A Tale of Love and Darkness
  - The family, and the country

**28. Orhan Pamuk** &mdash; *writer* &mdash; `/notes/west-asian-orhan-pamuk/`  
<i>My Name Is Red</i> &middot; <i>Snow</i> &middot; <i>Istanbul</i>
  - His life, and Istanbul
  - My Name Is Red
  - Snow
  - Istanbul: Memories and the City
  - East and West in one city

### Region 11. African Literature

`african-literature` &middot; taxonomy node `african-literature` &middot; Mostly written in English, with French and African-language traditions beside it &middot; **30 cards: 24 writers, 6 topics**

> Achebe, Soyinka and Ngugi, the Negritude poets, and the South African writers. Most of it is written in English, and English papers ask about it often.

**1. Introduction to African Literature** &mdash; *topic* &mdash; `/notes/african-introduction/`
  - Africa's many literatures: oral, colonial and modern
  - Writing in English, in French and in African languages
  - The African Writers Series
  - Where African literature sits in the English syllabus

**2. Oral Literature in Africa** &mdash; *topic* &mdash; `/notes/african-oral-literature-in-africa/`
  - The spoken story, the praise poem and the proverb
  - The griot in West Africa
  - Performance, and the audience that answers
  - What written African literature kept from it

**3. The Language Question** &mdash; *topic* &mdash; `/notes/african-the-language-question/`
  - Should an African write in English
  - Achebe's answer
  - Ngugi's answer, and his turn to Gikuyu
  - What the argument means for Indian writers too

**4. Negritude** &mdash; *topic* &mdash; `/notes/african-negritude/`
  - The idea, and the three who began it
  - Paris in the 1930s
  - Soyinka's objection to it
  - Negritude, the Harlem Renaissance and Indian writing

**5. Olive Schreiner** &mdash; *writer* &mdash; `/notes/african-olive-schreiner/`  
<i>The Story of an African Farm</i>
  - Her life, and her politics
  - The Story of an African Farm
  - Woman and Labour
  - The first South African novel to be widely read abroad

**6. Alan Paton** &mdash; *writer* &mdash; `/notes/african-alan-paton/`  
<i>Cry, the Beloved Country</i>
  - His life, and the reformatory he ran
  - Cry, the Beloved Country
  - Too Late the Phalarope
  - The book that put apartheid before the world

**7. Leopold Sedar Senghor** &mdash; *writer* &mdash; `/notes/african-leopold-sedar-senghor/`  
<i>Chants d'ombre</i> &middot; <i>Hosties noires</i>
  - His life, and his presidency
  - His poems
  - His case for Negritude
  - Rhythm, and the African voice in French

**8. Aime Cesaire** &mdash; *writer* &mdash; `/notes/african-aime-cesaire/`  
<i>Notebook of a Return to the Native Land</i> &middot; <i>Discourse on Colonialism</i>
  - His life in Martinique
  - Notebook of a Return to the Native Land
  - Discourse on Colonialism
  - A Tempest, his answer to Shakespeare

**9. Frantz Fanon** &mdash; *writer* &mdash; `/notes/african-frantz-fanon/`  
<i>Black Skin, White Masks</i> &middot; <i>The Wretched of the Earth</i>
  - His life, and Algeria
  - Black Skin, White Masks
  - The Wretched of the Earth
  - His place in postcolonial theory: see the Literary Theory notes

**10. Amos Tutuola** &mdash; *writer* &mdash; `/notes/african-amos-tutuola/`  
<i>The Palm-Wine Drinkard</i>
  - His life, and how the book was received
  - The Palm-Wine Drinkard
  - Yoruba folk tale in English
  - The quarrel about his English

**11. Chinua Achebe** &mdash; *writer* &mdash; `/notes/african-chinua-achebe/`  
<i>Things Fall Apart</i> &middot; <i>Arrow of God</i> &middot; <i>No Longer at Ease</i>
  - His life, and Biafra
  - Things Fall Apart
  - No Longer at Ease, and Arrow of God
  - A Man of the People, and Anthills of the Savannah
  - Proverbs, and English shaped to carry Igbo

**12. Achebe on Conrad, and Writing Back** &mdash; *topic* &mdash; `/notes/african-achebe-on-conrad-and-writing-back/`
  - An Image of Africa
  - What the essay changed in the reading of Heart of Darkness
  - Writing back to the centre
  - The same move in Caribbean and Indian writing

**13. Wole Soyinka** &mdash; *writer* &mdash; `/notes/african-wole-soyinka/`  
<i>Death and the King's Horseman</i> &middot; <i>A Dance of the Forests</i>
  - His life, and his imprisonment
  - The Lion and the Jewel
  - A Dance of the Forests
  - Death and the King's Horseman
  - The Road, and Madmen and Specialists
  - Yoruba ritual, and Ogun

**14. Christopher Okigbo** &mdash; *writer* &mdash; `/notes/african-christopher-okigbo/`  
<i>Labyrinths</i> &middot; <i>Heavensgate</i>
  - His short life, and his death in the war
  - Heavensgate
  - Labyrinths
  - The difficulty of his poems

**15. Gabriel Okara** &mdash; *writer* &mdash; `/notes/african-gabriel-okara/`  
<i>The Voice</i> &middot; the poems
  - His life and his long career
  - The Voice
  - Ijaw syntax carried into English
  - Piano and Drums

**16. Kofi Awoonor** &mdash; *writer* &mdash; `/notes/african-kofi-awoonor/`  
<i>This Earth, My Brother</i> &middot; the poems
  - His life, and its end
  - Ewe dirge, and his poems
  - This Earth, My Brother
  - The poet as mourner

**17. Ngugi wa Thiong'o** &mdash; *writer* &mdash; `/notes/african-ngugi-wa-thiongo/`  
<i>A Grain of Wheat</i> &middot; <i>Petals of Blood</i> &middot; <i>Decolonising the Mind</i>
  - His life, his detention and his exile
  - Weep Not, Child, and The River Between
  - A Grain of Wheat
  - Petals of Blood
  - Decolonising the Mind
  - His turn to Gikuyu, and the theatre at Kamiriithu

**18. Buchi Emecheta** &mdash; *writer* &mdash; `/notes/african-buchi-emecheta/`  
<i>The Joys of Motherhood</i> &middot; <i>Second-Class Citizen</i>
  - Her life, in Nigeria and London
  - Second-Class Citizen
  - The Joys of Motherhood
  - Motherhood, marriage and work

**19. Mariama Ba** &mdash; *writer* &mdash; `/notes/african-mariama-ba/`  
<i>So Long a Letter</i>
  - Her life in Senegal
  - So Long a Letter
  - The letter as a novel
  - Polygamy, friendship and a woman's choices

**20. Ama Ata Aidoo** &mdash; *writer* &mdash; `/notes/african-ama-ata-aidoo/`  
<i>The Dilemma of a Ghost</i> &middot; <i>Our Sister Killjoy</i>
  - Her life in Ghana
  - The Dilemma of a Ghost, and Anowa
  - Our Sister Killjoy
  - Return, and the African woman abroad

**21. Bessie Head** &mdash; *writer* &mdash; `/notes/african-bessie-head/`  
<i>A Question of Power</i> &middot; <i>When Rain Clouds Gather</i>
  - Her life, and her exile in Botswana
  - When Rain Clouds Gather
  - Maru
  - A Question of Power

**22. Nadine Gordimer** &mdash; *writer* &mdash; `/notes/african-nadine-gordimer/`  
<i>July's People</i> &middot; <i>Burger's Daughter</i>
  - Her life under apartheid
  - The Conservationist
  - Burger's Daughter
  - July's People
  - The writer and the state

**23. Apartheid and the South African Writer** &mdash; *topic* &mdash; `/notes/african-apartheid-and-the-south-african-writer/`
  - What apartheid was, in short
  - Censorship, banning and exile
  - Writing during it, and writing after it
  - The Truth and Reconciliation years

**24. Athol Fugard** &mdash; *writer* &mdash; `/notes/african-athol-fugard/`  
<i>Sizwe Banzi Is Dead</i> &middot; <i>Master Harold and the Boys</i>
  - His life, and the Serpent Players
  - Sizwe Banzi Is Dead
  - The Island
  - Master Harold and the Boys
  - Plays made with the actors

**25. Dennis Brutus** &mdash; *writer* &mdash; `/notes/african-dennis-brutus/`  
<i>Sirens, Knuckles, Boots</i> &middot; <i>Letters to Martha</i>
  - His life, prison and exile
  - Sirens, Knuckles, Boots
  - Letters to Martha
  - The sporting boycott, and the poem as protest

**26. J. M. Coetzee** &mdash; *writer* &mdash; `/notes/african-j-m-coetzee/`  
<i>Disgrace</i> &middot; <i>Waiting for the Barbarians</i> &middot; <i>Foe</i>
  - His life, and his move to Australia
  - Waiting for the Barbarians
  - Life and Times of Michael K
  - Foe, and Robinson Crusoe
  - Disgrace
  - The plain, cold sentence

**27. Tsitsi Dangarembga** &mdash; *writer* &mdash; `/notes/african-tsitsi-dangarembga/`  
<i>Nervous Conditions</i>
  - Her life, and her film work
  - Nervous Conditions
  - The title, and Fanon's words
  - Education, gender and the family

**28. Ben Okri** &mdash; *writer* &mdash; `/notes/african-ben-okri/`  
<i>The Famished Road</i>
  - His life, and the Biafran war
  - The Famished Road
  - Azaro, the abiku child
  - Songs of Enchantment, and Infinite Riches

**29. Chimamanda Ngozi Adichie** &mdash; *writer* &mdash; `/notes/african-chimamanda-ngozi-adichie/`  
<i>Half of a Yellow Sun</i> &middot; <i>Purple Hibiscus</i> &middot; <i>Americanah</i>
  - Her life, in Nigeria and America
  - Purple Hibiscus
  - Half of a Yellow Sun
  - Americanah
  - The Danger of a Single Story
  - We Should All Be Feminists

**30. Nuruddin Farah** &mdash; *writer* &mdash; `/notes/african-nuruddin-farah/`  
<i>Maps</i> &middot; <i>From a Crooked Rib</i>
  - His life, and his long exile from Somalia
  - From a Crooked Rib
  - Maps
  - The Blood in the Sun trilogy

### Region 12. Australian and New Zealand Literature

`australian-literature` &middot; taxonomy node `australian-literature` &middot; Written in English &middot; **27 cards: 22 writers, 5 topics**

> The bush ballads and Judith Wright, Patrick White's novels, Aboriginal writing, and the New Zealand writers from Katherine Mansfield to Keri Hulme.

**1. Introduction to Australian and New Zealand Literature** &mdash; *topic* &mdash; `/notes/australian-introduction/`
  - Two settler literatures written in English
  - The bush, the city and the land
  - Aboriginal and Maori voices
  - Where they sit in the English syllabus

**2. The Bush Ballad and the Bulletin** &mdash; *topic* &mdash; `/notes/australian-the-bush-ballad-and-the-bulletin/`
  - What a bush ballad is
  - The Bulletin, and the writers it printed
  - The Bulletin debate between Lawson and Paterson
  - Mateship, drought and the outback

**3. Henry Lawson** &mdash; *writer* &mdash; `/notes/australian-henry-lawson/`  
<i>While the Billy Boils</i> &middot; <i>The Drover's Wife</i>
  - His life, and his hard years
  - The Drover's Wife
  - The short stories
  - The ballads
  - The bush as it really was, in his telling

**4. A. B. Paterson** &mdash; *writer* &mdash; `/notes/australian-a-b-paterson/`  
<i>The Man from Snowy River</i> &middot; <i>Waltzing Matilda</i>
  - His life, and the name Banjo
  - The Man from Snowy River
  - Clancy of the Overflow
  - Waltzing Matilda

**5. Miles Franklin** &mdash; *writer* &mdash; `/notes/australian-miles-franklin/`  
<i>My Brilliant Career</i>
  - Her life, and the name she published under
  - My Brilliant Career
  - Her later work
  - The award that carries her name

**6. Henry Handel Richardson** &mdash; *writer* &mdash; `/notes/australian-henry-handel-richardson/`  
<i>The Fortunes of Richard Mahony</i>
  - Her life, and the name she took
  - Maurice Guest
  - The Fortunes of Richard Mahony
  - The migrant who never settles

**7. Kenneth Slessor** &mdash; *writer* &mdash; `/notes/australian-kenneth-slessor/`  
<i>Five Bells</i> &middot; <i>Beach Burial</i>
  - His life, and his war reporting
  - Five Bells
  - Beach Burial
  - Time, water and the modern Australian lyric

**8. The Jindyworobak Movement** &mdash; *topic* &mdash; `/notes/australian-the-jindyworobak-movement/`  
Rex Ingamells
  - What the group wanted
  - The word, and where it comes from
  - Aboriginal words and images in settler poetry
  - The objections to it

**9. Christina Stead** &mdash; *writer* &mdash; `/notes/australian-christina-stead/`  
<i>The Man Who Loved Children</i> &middot; <i>For Love Alone</i>
  - Her life abroad
  - The Man Who Loved Children
  - For Love Alone
  - The family seen without mercy

**10. A. D. Hope** &mdash; *writer* &mdash; `/notes/australian-a-d-hope/`  
<i>The Wandering Islands</i> &middot; <i>Australia</i>
  - His life, and his criticism
  - Australia
  - The Wandering Islands
  - Classical form in a new country

**11. Judith Wright** &mdash; *writer* &mdash; `/notes/australian-judith-wright/`  
<i>The Moving Image</i> &middot; <i>Woman to Man</i>
  - Her life, and her work for the land
  - The Moving Image
  - Woman to Man
  - Bullocky, and South of My Days
  - Conservation, and Aboriginal land rights

**12. Patrick White** &mdash; *writer* &mdash; `/notes/australian-patrick-white/`  
<i>Voss</i> &middot; <i>The Tree of Man</i> &middot; <i>The Solid Mandala</i>
  - His life, and the Nobel Prize
  - The Tree of Man
  - Voss
  - Riders in the Chariot, and The Solid Mandala
  - The Vivisector
  - The visionary in an ordinary street

**13. Oodgeroo Noonuccal** &mdash; *writer* &mdash; `/notes/australian-oodgeroo-noonuccal/`  
<i>We Are Going</i>
  - Her life, and the name she took in 1970
  - We Are Going
  - The Dawn Is at Hand
  - Poetry and the campaign for Aboriginal rights

**14. Aboriginal Writing in English** &mdash; *topic* &mdash; `/notes/australian-aboriginal-writing-in-english/`
  - The oral tradition before the printed book
  - Life writing and testimony
  - Poetry, drama and fiction since the 1960s
  - Reading it with care, and on its own terms

**15. David Malouf** &mdash; *writer* &mdash; `/notes/australian-david-malouf/`  
<i>An Imaginary Life</i> &middot; <i>Remembering Babylon</i>
  - His life, in Brisbane and abroad
  - An Imaginary Life
  - Fly Away Peter
  - Remembering Babylon
  - Language, and the edge of the known

**16. Les Murray** &mdash; *writer* &mdash; `/notes/australian-les-murray/`  
<i>The Vernacular Republic</i> &middot; <i>Translations from the Natural World</i>
  - His life, and the farm he returned to
  - The Vernacular Republic
  - Translations from the Natural World
  - Fredy Neptune
  - Sprawl, and the country against the city

**17. Thomas Keneally** &mdash; *writer* &mdash; `/notes/australian-thomas-keneally/`  
<i>Schindler's Ark</i> &middot; <i>The Chant of Jimmie Blacksmith</i>
  - His life and his many books
  - The Chant of Jimmie Blacksmith
  - Schindler's Ark
  - History told as a novel

**18. Peter Carey** &mdash; *writer* &mdash; `/notes/australian-peter-carey/`  
<i>Oscar and Lucinda</i> &middot; <i>True History of the Kelly Gang</i>
  - His life, in Australia and New York
  - Illywhacker
  - Oscar and Lucinda
  - True History of the Kelly Gang
  - Jack Maggs, and Great Expectations

**19. Kate Grenville** &mdash; *writer* &mdash; `/notes/australian-kate-grenville/`  
<i>The Secret River</i> &middot; <i>The Idea of Perfection</i>
  - Her life, and her research for the novel
  - The Idea of Perfection
  - The Secret River
  - Settlement, and the argument the book started

**20. Tim Winton** &mdash; *writer* &mdash; `/notes/australian-tim-winton/`  
<i>Cloudstreet</i> &middot; <i>Dirt Music</i>
  - His life, and the Western Australian coast
  - Cloudstreet
  - The Riders, and Dirt Music
  - Sea, family and class

**21. Alexis Wright** &mdash; *writer* &mdash; `/notes/australian-alexis-wright/`  
<i>Carpentaria</i>
  - Her life, and her Waanyi people
  - Carpentaria
  - The Swan Book
  - Time, country and a story told the long way

**22. Katherine Mansfield** &mdash; *writer* &mdash; `/notes/australian-katherine-mansfield/`  
<i>The Garden Party</i> &middot; <i>Bliss</i> &middot; <i>Prelude</i>
  - Her life, and her short one
  - Prelude and At the Bay
  - The Garden Party
  - Bliss, and The Daughters of the Late Colonel
  - The modern short story, and the moment of seeing

**23. Allen Curnow** &mdash; *writer* &mdash; `/notes/australian-allen-curnow/`  
<i>Island and Time</i> &middot; the anthologies
  - His life, and his editing
  - The poems
  - His anthology prefaces, and the argument about a national voice
  - Landfall in Unknown Seas

**24. Janet Frame** &mdash; *writer* &mdash; `/notes/australian-janet-frame/`  
<i>Owls Do Cry</i> &middot; <i>An Angel at My Table</i>
  - Her life, and the hospital years
  - Owls Do Cry
  - Faces in the Water
  - An Angel at My Table
  - Language that will not sit still

**25. Keri Hulme** &mdash; *writer* &mdash; `/notes/australian-keri-hulme/`  
<i>The Bone People</i>
  - Her life, and her Maori and Pakeha descent
  - The Bone People
  - The three at the centre of it
  - Maori words inside an English novel

**26. Witi Ihimaera** &mdash; *writer* &mdash; `/notes/australian-witi-ihimaera/`  
<i>The Whale Rider</i> &middot; <i>Tangi</i>
  - His life, and his place as a first
  - Tangi, and Pounamu Pounamu
  - The Whale Rider
  - The Matriarch

**27. Maori Writing in English** &mdash; *topic* &mdash; `/notes/australian-maori-writing-in-english/`
  - Oral forms: whaikorero and waiata
  - The Maori Renaissance from the 1970s
  - Land, language and the marae in fiction and poetry
  - Reading it with care, and on its own terms

### Region 13. Canadian Literature

`canadian-literature` &middot; taxonomy node `canadian-literature` &middot; Written in English, with a French-language tradition beside it &middot; **17 cards: 14 writers, 3 topics**

> Atwood, Munro and Ondaatje, with Northrop Frye's idea of what a Canadian imagination looks like.

**1. Introduction to Canadian Literature** &mdash; *topic* &mdash; `/notes/canadian-introduction/`
  - Canadian literature in English and in French
  - The land, the winter and the frontier
  - Immigrant and First Nations writing
  - Where it sits in the English syllabus

**2. The Confederation Poets** &mdash; *topic* &mdash; `/notes/canadian-the-confederation-poets/`  
Charles G. D. Roberts &middot; Archibald Lampman &middot; Bliss Carman &middot; Duncan Campbell Scott
  - Who they were, and the name
  - Landscape, and the Canadian seasons
  - Their debt to the English Romantics
  - The first national voice in verse

**3. E. J. Pratt** &mdash; *writer* &mdash; `/notes/canadian-e-j-pratt/`  
<i>Brebeuf and His Brethren</i> &middot; <i>The Titanic</i>
  - His life, in Newfoundland and Toronto
  - The narrative poems
  - The Titanic, and Towards the Last Spike
  - Brebeuf and His Brethren

**4. Northrop Frye** &mdash; *writer* &mdash; `/notes/canadian-northrop-frye/`  
<i>The Bush Garden</i> &middot; <i>Anatomy of Criticism</i>
  - His life, and his teaching
  - The Bush Garden, and his Canadian essays
  - The garrison mentality
  - Anatomy of Criticism is treated in the Literary Criticism notes

**5. The Garrison Mentality and Survival** &mdash; *topic* &mdash; `/notes/canadian-the-garrison-mentality-and-survival/`
  - Frye's phrase, and what it describes
  - Atwood's Survival, and the victim positions
  - The argument against both
  - Why the idea still turns up in exam questions

**6. Earle Birney** &mdash; *writer* &mdash; `/notes/canadian-earle-birney/`  
<i>David</i> &middot; <i>Bushed</i>
  - His life and his travels
  - David
  - Bushed, and the poems of the north
  - His experiments with the look of a poem

**7. Robertson Davies** &mdash; *writer* &mdash; `/notes/canadian-robertson-davies/`  
<i>Fifth Business</i> &middot; the Deptford Trilogy
  - His life as editor, professor and novelist
  - Fifth Business
  - The Deptford Trilogy
  - Myth, magic and the small town

**8. Margaret Laurence** &mdash; *writer* &mdash; `/notes/canadian-margaret-laurence/`  
<i>The Stone Angel</i> &middot; <i>The Diviners</i>
  - Her life, in Africa and in Canada
  - The Stone Angel
  - A Jest of God, and The Fire-Dwellers
  - The Diviners
  - Manawaka, the town she invented

**9. Mordecai Richler** &mdash; *writer* &mdash; `/notes/canadian-mordecai-richler/`  
<i>The Apprenticeship of Duddy Kravitz</i> &middot; <i>Solomon Gursky Was Here</i>
  - His life, in Montreal and London
  - The Apprenticeship of Duddy Kravitz
  - St Urbain's Horseman
  - Solomon Gursky Was Here
  - Satire, and the Jewish Montreal he wrote from

**10. Al Purdy** &mdash; *writer* &mdash; `/notes/canadian-al-purdy/`  
<i>The Cariboo Horses</i> &middot; <i>In Search of Owen Roblin</i>
  - His life, and the A-frame at Ameliasburgh
  - The Cariboo Horses
  - Place, history and plain speech

**11. Leonard Cohen** &mdash; *writer* &mdash; `/notes/canadian-leonard-cohen/`  
<i>Beautiful Losers</i> &middot; the poems
  - His life, in Montreal and after
  - Let Us Compare Mythologies, and the early poems
  - Beautiful Losers
  - The songs, and the line between poem and lyric

**12. Alice Munro** &mdash; *writer* &mdash; `/notes/canadian-alice-munro/`  
<i>Dance of the Happy Shades</i> &middot; <i>Lives of Girls and Women</i>
  - Her life, and small-town Ontario
  - Dance of the Happy Shades
  - Lives of Girls and Women
  - The Moons of Jupiter, and the later collections
  - A short story that holds a whole life

**13. Margaret Atwood** &mdash; *writer* &mdash; `/notes/canadian-margaret-atwood/`  
<i>The Handmaid's Tale</i> &middot; <i>Surfacing</i> &middot; <i>The Blind Assassin</i>
  - Her life, and her many kinds of writing
  - The Edible Woman, and Surfacing
  - Survival, her thematic guide
  - The Handmaid's Tale
  - Cat's Eye, and Alias Grace
  - The Blind Assassin

**14. Michael Ondaatje** &mdash; *writer* &mdash; `/notes/canadian-michael-ondaatje/`  
<i>The English Patient</i> &middot; <i>Running in the Family</i>
  - His life, from Sri Lanka to Canada
  - The Collected Works of Billy the Kid
  - Running in the Family
  - In the Skin of a Lion
  - The English Patient
  - Poetry inside the novel

**15. Carol Shields** &mdash; *writer* &mdash; `/notes/canadian-carol-shields/`  
<i>The Stone Diaries</i> &middot; <i>Larry's Party</i>
  - Her life, in America and Canada
  - The Stone Diaries
  - Larry's Party
  - An ordinary life, told as a document

**16. Rohinton Mistry** &mdash; *writer* &mdash; `/notes/canadian-rohinton-mistry/`  
<i>A Fine Balance</i> &middot; <i>Such a Long Journey</i>
  - His life, from Bombay to Toronto
  - Tales from Firozsha Baag
  - Such a Long Journey
  - A Fine Balance
  - Family Matters
  - The Parsi community, and the Emergency

**17. Thomas King** &mdash; *writer* &mdash; `/notes/canadian-thomas-king/`  
<i>Green Grass, Running Water</i> &middot; <i>The Inconvenient Indian</i>
  - His life, and his Cherokee descent
  - Green Grass, Running Water
  - The Truth About Stories
  - First Nations story-telling inside a novel

### Region 14. Caribbean Literature

`caribbean-literature` &middot; taxonomy node `caribbean-literature` &middot; Written in English, in Creole and in nation language &middot; **19 cards: 15 writers, 4 topics**

> Walcott and Brathwaite in poetry, Naipaul, Lamming and Jean Rhys in the novel, and the idea of nation language.

**1. Introduction to Caribbean Literature** &mdash; *topic* &mdash; `/notes/caribbean-introduction/`
  - The Caribbean: many islands, many languages
  - Writing in English, French and Spanish
  - Caribbean Voices, and the BBC programme that helped begin it
  - Where it sits in the English syllabus

**2. Slavery, Indenture and the Plantation Past** &mdash; *topic* &mdash; `/notes/caribbean-slavery-indenture-and-the-plantation-past/`
  - The middle passage, and the plantation
  - Indenture, and the Indian arrival
  - The past as a subject for Caribbean writers
  - History, memory and silence

**3. Creole, Patois and Nation Language** &mdash; *topic* &mdash; `/notes/caribbean-creole-patois-and-nation-language/`
  - What a creole language is
  - Brathwaite's nation language
  - The continuum between creole and standard English
  - Writing a spoken language down

**4. Louise Bennett** &mdash; *writer* &mdash; `/notes/caribbean-louise-bennett/`  
<i>Jamaica Labrish</i>
  - Her life, and her broadcasting
  - Poems in Jamaican Creole
  - Colonization in Reverse
  - Performance, and the case for the people's language

**5. George Lamming** &mdash; *writer* &mdash; `/notes/caribbean-george-lamming/`  
<i>In the Castle of My Skin</i> &middot; <i>The Pleasures of Exile</i>
  - His life, in Barbados and London
  - In the Castle of My Skin
  - The Pleasures of Exile
  - Caliban, and reading The Tempest from the Caribbean

**6. Samuel Selvon** &mdash; *writer* &mdash; `/notes/caribbean-samuel-selvon/`  
<i>The Lonely Londoners</i> &middot; <i>A Brighter Sun</i>
  - His life, in Trinidad and London
  - A Brighter Sun
  - The Lonely Londoners
  - Moses Ascending
  - A whole novel in a creole voice

**7. The Windrush Generation and the London Novel** &mdash; *topic* &mdash; `/notes/caribbean-the-windrush-generation-and-the-london-novel/`
  - The Empire Windrush, and the years after
  - Caribbean writers in London
  - The cold, the room and the colour bar
  - What the novels of that decade share

**8. Jean Rhys** &mdash; *writer* &mdash; `/notes/caribbean-jean-rhys/`  
<i>Wide Sargasso Sea</i> &middot; <i>Good Morning, Midnight</i>
  - Her life, from Dominica to Europe
  - The early novels
  - Good Morning, Midnight
  - Wide Sargasso Sea
  - Antoinette, and Jane Eyre answered

**9. V. S. Naipaul** &mdash; *writer* &mdash; `/notes/caribbean-v-s-naipaul/`  
<i>A House for Mr Biswas</i> &middot; <i>A Bend in the River</i>
  - His life, from Trinidad to England
  - The Mystic Masseur, and Miguel Street
  - A House for Mr Biswas
  - The Mimic Men
  - A Bend in the River
  - The travel books, and the arguments about them

**10. Wilson Harris** &mdash; *writer* &mdash; `/notes/caribbean-wilson-harris/`  
<i>Palace of the Peacock</i>
  - His life, and his years as a surveyor
  - Palace of the Peacock
  - The Guyana Quartet
  - The river, the crew and the difficult vision

**11. Derek Walcott** &mdash; *writer* &mdash; `/notes/caribbean-derek-walcott/`  
<i>Omeros</i> &middot; <i>A Far Cry from Africa</i> &middot; <i>Dream on Monkey Mountain</i>
  - His life in St Lucia, and the theatre he built
  - A Far Cry from Africa
  - Dream on Monkey Mountain
  - Another Life
  - Omeros
  - The Antilles, his Nobel lecture

**12. Kamau Brathwaite** &mdash; *writer* &mdash; `/notes/caribbean-kamau-brathwaite/`  
<i>The Arrivants</i> &middot; <i>History of the Voice</i>
  - His life, and his years in Ghana
  - The Arrivants: Rights of Passage, Islands, Masks
  - History of the Voice
  - Nation language, and the calypso rhythm
  - His quarrel, and his common ground, with Walcott

**13. Earl Lovelace** &mdash; *writer* &mdash; `/notes/caribbean-earl-lovelace/`  
<i>The Dragon Can't Dance</i> &middot; <i>Salt</i>
  - His life, and his staying in Trinidad
  - The Dragon Can't Dance
  - The Wine of Astonishment
  - Salt
  - Carnival, the yard and the community

**14. Jamaica Kincaid** &mdash; *writer* &mdash; `/notes/caribbean-jamaica-kincaid/`  
<i>Annie John</i> &middot; <i>A Small Place</i> &middot; <i>Lucy</i>
  - Her life, from Antigua to New York
  - At the Bottom of the River
  - Annie John
  - A Small Place
  - Lucy
  - Mother, island and anger

**15. Merle Hodge** &mdash; *writer* &mdash; `/notes/caribbean-merle-hodge/`  
<i>Crick Crack, Monkey</i>
  - Her life in Trinidad
  - Crick Crack, Monkey
  - A child between two kinds of family
  - Creole and the schoolroom

**16. Caryl Phillips** &mdash; *writer* &mdash; `/notes/caribbean-caryl-phillips/`  
<i>Crossing the River</i> &middot; <i>Cambridge</i>
  - His life, from St Kitts to England
  - The Final Passage
  - Cambridge
  - Crossing the River
  - Many voices, many centuries

**17. Grace Nichols** &mdash; *writer* &mdash; `/notes/caribbean-grace-nichols/`  
<i>i is a long memoried woman</i> &middot; <i>The Fat Black Woman's Poems</i>
  - Her life, from Guyana to England
  - i is a long memoried woman
  - The Fat Black Woman's Poems
  - Creole and standard English, side by side

**18. Linton Kwesi Johnson** &mdash; *writer* &mdash; `/notes/caribbean-linton-kwesi-johnson/`  
<i>Dread Beat an Blood</i> &middot; <i>Inglan Is a Bitch</i>
  - His life, from Jamaica to Brixton
  - Dread Beat an Blood
  - Inglan Is a Bitch
  - Dub poetry
  - Poetry written to be heard

**19. Olive Senior** &mdash; *writer* &mdash; `/notes/caribbean-olive-senior/`  
<i>Summer Lightning</i> &middot; the poems
  - Her life, in Jamaica and Canada
  - Summer Lightning
  - The poems
  - Village childhood, and the voices in it
