# World Literature MCQs: the plan, and what it rests on

Written 2026-12-04, after the owner asked what was left to plan inside the World Literature cards
("topic cards ke andar ke sets me kya plan karna baki hai, kya kar sakte hia usme ham") and chose the
full plan now, with the 75 untagged topic cards tagged to their region node.

**This plan is the owner's to change.** Every set title and every block boundary was chosen by Claude
from the region's own cards, not supplied by the owner. The plan is data, in
`tools/world-literature-mcq-plan.js`, and the tables below are printed from that file by
`node tools/world-literature-mcq-plan.js --md`, so the two cannot disagree.

## What was there before, and what is there now

Before this, World Literature had **no MCQ anything**: no hub in `_data/mcqSpec.json`, no planned set, no
upload destination, no card on `/quizzes/mcq/`. The owner had said the sets inside the cards would come
later; this is that.

Now: **14 hubs, one per region, and 65 planned sets** — 14 free (set 1 of every region) and 51 paid.
Nothing is live: no question has been written, so every set says "Coming soon" and every hub is noindex
and out of the sitemap until its first set opens.

## Why the sets could be planned without a single article

The Literary Criticism plan has a rule the owner approved: *a chapter whose article is not written is not
planned*, because a set's scope is checked against the article's own sub-headings. No World Literature
article is written (0 of 359).

That rule exists to make sure a set's scope is checkable against something real. Here it is: **the 359
cards are the scope.** Every card is one writer or one shared topic, and every card already carries its
own four or five topic lines, written and reviewed when the cards were planned. So
`node tools/world-literature-mcq-plan.js --check` proves what the article rule was protecting — that
every card of every region sits in **exactly one** set — without needing an article at all.

The 2026-12-03 precedent is the same idea: Cultural Studies, Indian Poetics and Key Terms each got a
manual slot whose scope is the part's own chapters, because their articles were not written.

## The shape, which is not new

This is the fifth copy of the series pattern, so nothing was invented:

- **One hub per region.** The hub slug **is** the region's slug (`greek-literature`), which is also its
  taxonomy `period` node — exactly as for the American and Indian English ages. A set id is
  `<region>-set-N` (`greek-literature-set-3`).
- **Set 1 of every hub covers the whole region** (easy + medium). The rest are contiguous blocks of that
  region's own cards, in the order of time the region's hub section already runs in.
- **Fifty questions at each level**, as for the British, American and Indian English sets.
- **The first two sets of a hub are easy + medium, the later ones medium + hard** (the American and
  Indian English pattern).
- **Set 1 of every hub is free, the rest paid.** As for the other series, the registry does not say which:
  a slot is filled either through `/admin/upload-mcq/` (free, a public file) or `/admin/upload-paper/`
  (paid, a database row).

## Tagging (rule 11): what is ready, and what the owner decided

This is the part that is **better here than in any other new series**, because of the taxonomy work done
earlier the same day:

- **`periodId` = the hub's own slug**, which is the region's `period` node. All 14 exist.
- **`topicId` = the writer's own node for a writer card.** All **266** writer cards have one (219 added on
  2026-12-04, 47 already there). So a World Literature question can be tagged properly from the first set,
  and the dashboard's by-topic and by-period views, strengths and areas to improve all work for it. (UGC
  NET Paper 1 had to ship untagged because its topics are not in the taxonomy at all.)
- **A topic card without a node takes the region node as its `topicId`.** 18 of the 93 topic cards already
  have a node (the 14 introductions are the region node itself; Naturalism, The Theatre of the Absurd, The
  Bildungsroman, Magic Realism and Negritude are nodes in other areas). The other **75 have none**, and the
  owner chose (2026-12-04) to tag those questions to the region node rather than wait: rule 12 allows the
  period as the last rung, no migration is needed, and a question can be re-tagged later without touching
  its frozen id. **Nothing was invented for them.**

## Four card-order mistakes found while planning, and fixed

Grouping the cards into contiguous blocks showed four places where a writer added on 2026-12-04 had been
inserted at the wrong point in the chronological spine. All four were fixed (no article exists, so no
address broke; only the card numbers moved):

| Region | What was wrong | Now |
| --- | --- | --- |
| Greek | *The Greek Lyric Poets* sat after Aesop, who is not a lyric poet | Sappho, Pindar, The Greek Lyric Poets, Aesop, Theocritus |
| German | The Brothers Grimm after Heine; Nietzsche after Hauptmann | Kleist, Grimm, Heine; Buchner, Nietzsche, Hauptmann |
| Spanish | Perez Galdos (1843) and Ruben Dario (1867) sat **before** *The Spanish Golden Age Comedia* | Calderon, the Comedia, then Galdos and Dario |
| African | Schreiner and Paton sat between *Negritude* and Senghor | Schreiner, Paton, then Negritude, Senghor, Cesaire, Fanon |
| West Asian | Sadegh Hedayat (1903) sat between Yunus Emre (14th century) and the Hebrew Bible | Hedayat with the moderns, after Nazim Hikmet |

## The owner's answers, 2026-12-04

- **The depth is approved.** "65 sets ki gehrahi agr kam hogi to usko baad me detail me kiya ja sakta hai" &mdash;
  65 stands, and if a region turns out to need more, its set count is raised in
  `tools/world-literature-mcq-plan.js` and the registry tool is run again. Adding sets later breaks nothing,
  because a set number is only ever appended.
- **The series goes into the UGC NET skill zip.** "NET skill ko zip me lana". `tools/build_skill_zip.py` now
  accepts `tradition` `world`, so the zip's `site-ages.md` has 34 rows (20 British ages + 14 regions) and
  `site-plan.md` / `site-plan.json` carry all 65 sets, with each row's `notes` being its region's section on the hub (`/world-literature/#<region>`). Three
  gates in `tools/mcq-skill/validate_mcq.py` learned the series: the 14 hubs are in `HUB_PERIODS` as
  `{slug: {slug}}` (a region's only `periodId` is its own slug), and `/world-literature/#<region>` is accepted
  as a `notes` address (the old `/world-literature/<region>/` page was removed on 2026-12-04 and only redirects). A World Literature set leaves `topicRead` empty, because no region article is written
  yet. Proved the same day: a 50-question Greek file with `periodId: greek-literature` and `topicId: homer`
  passes `validate_mcq.py` with **no errors**.
- **It has its own dashboard level.** "dashboard level me bhi World Literature add kar do". Two level cards
  now: *Your level in English literature* (20 ages) and *Your level in world literature* (14 regions), the same
  two gates and the same ladder, from a second file `assets/syllabus-world.json`. A region has no Daily bank, so
  its pool is only its live MCQ sets. **The World card is hidden until that pool is real** and appears the moment
  the first set is marked Live, with no rebuild.
- **Still open** (ask, do not decide): a "progress by region" card beside the level, and a `/dashboard/regions/`
  full list &mdash; neither is built; and whether to approve concept nodes for the 75 topic cards later and re-tag
  their questions.

## The plan

| Region | Cards | Sets | Free | Paid |
| --- | ---: | ---: | ---: | ---: |
| Greek Literature | 22 | 4 | 1 | 3 |
| Roman Literature | 23 | 4 | 1 | 3 |
| French Literature | 40 | 7 | 1 | 6 |
| Russian Literature | 24 | 4 | 1 | 3 |
| German Literature | 26 | 5 | 1 | 4 |
| Italian Literature | 22 | 4 | 1 | 3 |
| Spanish and Latin American Literature | 30 | 5 | 1 | 4 |
| Scandinavian Literature | 17 | 3 | 1 | 2 |
| East Asian Literature | 34 | 6 | 1 | 5 |
| West Asian Literature | 28 | 5 | 1 | 4 |
| African Literature | 30 | 6 | 1 | 5 |
| Australian and New Zealand Literature | 27 | 5 | 1 | 4 |
| Canadian Literature | 17 | 3 | 1 | 2 |
| Caribbean Literature | 19 | 4 | 1 | 3 |
| **Total** | **359** | **65** | **14** | **51** |

### Greek Literature (`greek-literature`)

- **Set 1. Across the whole region** &mdash; easy + medium &mdash; all 22 cards
- **Set 2. Epic, lyric and fable: Homer to Theocritus** &mdash; easy + medium &mdash; cards 1 to 11: Introduction to Greek Literature; Greek Literature and the English Writers; Homer; The Homeric Question; Epic Conventions; Hesiod; Sappho; Pindar; The Greek Lyric Poets; Aesop; Theocritus
- **Set 3. The Athenian theatre: tragedy and comedy** &mdash; medium + hard &mdash; cards 12 to 19: The Festival of Dionysus and the Greek Theatre; Aeschylus; Sophocles; Euripides; The Shape of a Greek Tragedy; Aristophanes; Menander; Old Comedy and New Comedy
- **Set 4. The Greek historians and Plutarch** &mdash; medium + hard &mdash; cards 20 to 22: Herodotus; Thucydides; Plutarch

### Roman Literature (`roman-literature`)

- **Set 1. Across the whole region** &mdash; easy + medium &mdash; all 23 cards
- **Set 2. Roman comedy, oratory and the early poets** &mdash; easy + medium &mdash; cards 1 to 9: Introduction to Roman Literature; The Golden Age and the Silver Age; Plautus; Terence; Roman Comedy and the English Stage; Cicero; Lucretius; Catullus; The Roman Love Elegy
- **Set 3. Virgil, Horace, Ovid, Livy and Seneca** &mdash; medium + hard &mdash; cards 10 to 16: Virgil; The Pastoral and the Epic Simile; Horace; Livy; Ovid; Seneca; Senecan Tragedy and the English Revenge Play
- **Set 4. Satire, the novel and the later prose writers** &mdash; medium + hard &mdash; cards 17 to 23: Petronius; Quintilian; Martial; Tacitus; Juvenal; Horatian and Juvenalian Satire; Apuleius

### French Literature (`french-literature`)

- **Set 1. Across the whole region** &mdash; easy + medium &mdash; all 40 cards
- **Set 2. From the Chanson de Geste to the Pleiade** &mdash; easy + medium &mdash; cards 1 to 8: Introduction to French Literature; The Song of Roland and the Chanson de Geste; Chretien de Troyes; The Roman de la Rose and the Dream Allegory; Francois Villon; Francois Rabelais; Michel de Montaigne; The Pleiade: Ronsard and Du Bellay
- **Set 3. The age of Louis XIV: Corneille, Moliere, Racine, La Fontaine and Lafayette** &mdash; medium + hard &mdash; cards 9 to 14: The Three Unities and French Neoclassical Rule; Pierre Corneille; Moliere; Jean Racine; Madame de Lafayette; Jean de La Fontaine
- **Set 4. The Enlightenment: Voltaire, Rousseau, Diderot and Beaumarchais** &mdash; medium + hard &mdash; cards 15 to 18: Voltaire; Jean-Jacques Rousseau; Denis Diderot; Pierre Beaumarchais
- **Set 5. The nineteenth-century novel: Stendhal to Flaubert** &mdash; medium + hard &mdash; cards 19 to 23: Stendhal; Honore de Balzac; Victor Hugo; Alexandre Dumas; Gustave Flaubert
- **Set 6. Symbolism and Naturalism: Baudelaire to Maupassant** &mdash; medium + hard &mdash; cards 24 to 31: Charles Baudelaire; Symbolism and the English Poets; Paul Verlaine; Arthur Rimbaud; Stephane Mallarme; Emile Zola; Naturalism; Guy de Maupassant
- **Set 7. Proust, Sartre, Camus and the Theatre of the Absurd** &mdash; medium + hard &mdash; cards 32 to 40: Marcel Proust; Andre Gide; Jean-Paul Sartre; Simone de Beauvoir; Existentialism; Albert Camus; Eugene Ionesco; The Theatre of the Absurd; Jean Genet

### Russian Literature (`russian-literature`)

- **Set 1. Across the whole region** &mdash; easy + medium &mdash; all 24 cards
- **Set 2. Pushkin, Gogol, Turgenev and the superfluous man** &mdash; easy + medium &mdash; cards 1 to 9: Introduction to Russian Literature; The Russian Novel in English Translation; Alexander Pushkin; The Onegin Stanza and the Novel in Verse; Mikhail Lermontov; The Superfluous Man; Nikolai Gogol; Ivan Turgenev; Nihilism and the Russian Novel
- **Set 3. Dostoevsky, Tolstoy, Chekhov and the Moscow stage** &mdash; medium + hard &mdash; cards 10 to 14: Fyodor Dostoevsky; Leo Tolstoy; Anton Chekhov; Maxim Gorky; Konstantin Stanislavski
- **Set 4. The Soviet century: the poets, Bulgakov and Solzhenitsyn** &mdash; medium + hard &mdash; cards 15 to 24: Symbolism, Futurism and Acmeism; Alexander Blok; Vladimir Mayakovsky; Isaac Babel; Anna Akhmatova; Marina Tsvetaeva; Boris Pasternak; Mikhail Bulgakov; Aleksandr Solzhenitsyn; Socialist Realism

### German Literature (`german-literature`)

- **Set 1. Across the whole region** &mdash; easy + medium &mdash; all 26 cards
- **Set 2. Lessing, Herder, Goethe and Schiller** &mdash; easy + medium &mdash; cards 1 to 8: Introduction to German Literature; Sturm und Drang; Gotthold Ephraim Lessing; Johann Gottfried Herder; Johann Wolfgang von Goethe; Weltliteratur: the Idea of World Literature; The Bildungsroman; Friedrich Schiller
- **Set 3. German Romanticism: the Jena Circle to Buchner** &mdash; medium + hard &mdash; cards 9 to 15: The Jena Circle and German Romanticism; Novalis; Friedrich Holderlin; Heinrich von Kleist; The Brothers Grimm; Heinrich Heine; Georg Buchner
- **Set 4. Nietzsche, Hauptmann, Rilke, Mann and the Kafkaesque** &mdash; medium + hard &mdash; cards 16 to 21: Friedrich Nietzsche; Gerhart Hauptmann; Rainer Maria Rilke; Thomas Mann; Franz Kafka; The Kafkaesque
- **Set 5. Hesse, Brecht, Remarque and Grass: epic theatre and after** &mdash; medium + hard &mdash; cards 22 to 26: Hermann Hesse; Bertolt Brecht; Erich Maria Remarque; Epic Theatre and the Alienation Effect; Gunter Grass

### Italian Literature (`italian-literature`)

- **Set 1. Across the whole region** &mdash; easy + medium &mdash; all 22 cards
- **Set 2. The Three Crowns: Dante, Petrarch and Boccaccio** &mdash; easy + medium &mdash; cards 1 to 8: Introduction to Italian Literature; The Three Crowns of Florence; Dante Alighieri; Terza Rima and the Allegory of the Journey; Francesco Petrarch; The Petrarchan Sonnet in English; Giovanni Boccaccio; The Frame Story and the Italian Novella
- **Set 3. The Renaissance: Machiavelli, Castiglione, Ariosto and Tasso** &mdash; medium + hard &mdash; cards 9 to 14: Niccolo Machiavelli; The Machiavel on the English Stage; Baldassare Castiglione; Giovanni Pico della Mirandola; Ludovico Ariosto; Torquato Tasso
- **Set 4. From Leopardi to Eco: the modern Italian writers** &mdash; medium + hard &mdash; cards 15 to 22: Giacomo Leopardi; Alessandro Manzoni; Giovanni Verga; Luigi Pirandello; Futurism and Marinetti; Primo Levi; Italo Calvino; Umberto Eco

### Spanish and Latin American Literature (`spanish-literature`)

- **Set 1. Across the whole region** &mdash; easy + medium &mdash; all 30 cards
- **Set 2. The picaresque, Cervantes and the first dramatists** &mdash; easy + medium &mdash; cards 1 to 6: Introduction to Spanish and Latin American Literature; The Picaresque and Lazarillo de Tormes; Miguel de Cervantes; Lope de Vega; Tirso de Molina; The Don Juan Story
- **Set 3. The Golden Age: Gongora, Quevedo, Calderon and the comedia** &mdash; medium + hard &mdash; cards 7 to 10: Luis de Gongora; Francisco de Quevedo; Pedro Calderon de la Barca; The Spanish Golden Age Comedia
- **Set 4. Galdos, Dario and the Generation of 1898** &mdash; medium + hard &mdash; cards 11 to 18: Benito Perez Galdos; Ruben Dario; Miguel de Unamuno; The Generation of 1898; Antonio Machado; Juan Ramon Jimenez; Federico Garcia Lorca; Duende and the Spanish Ballad
- **Set 5. Latin America: Neruda, Borges, magic realism and the Boom** &mdash; medium + hard &mdash; cards 19 to 30: Pablo Neruda; Jorge Luis Borges; Juan Rulfo; Magic Realism; Alejo Carpentier; Octavio Paz; Julio Cortazar; Gabriel Garcia Marquez; The Latin American Boom; Carlos Fuentes; Mario Vargas Llosa; Isabel Allende

### Scandinavian Literature (`scandinavian-literature`)

- **Set 1. Across the whole region** &mdash; easy + medium &mdash; all 17 cards
- **Set 2. Old Norse: the Eddas, the sagas and skaldic verse** &mdash; easy + medium &mdash; cards 1 to 6: Introduction to Scandinavian Literature; The Poetic Edda and the Prose Edda; Snorri Sturluson; The Icelandic Sagas; Skaldic Poetry and the Kenning; Norse Myth in English Poetry
- **Set 3. Andersen, Kierkegaard, Ibsen, Strindberg and the Nordic novel** &mdash; medium + hard &mdash; cards 7 to 17: Hans Christian Andersen; Soren Kierkegaard; Henrik Ibsen; The Problem Play and the Well-Made Play; Ibsen, Shaw and the English Stage; Bjornstjerne Bjornson; August Strindberg; Knut Hamsun; Selma Lagerlof; Sigrid Undset; Halldor Laxness

### East Asian Literature (`east-asian-literature`)

- **Set 1. Across the whole region** &mdash; easy + medium &mdash; all 34 cards
- **Set 2. The Chinese classics and Tang poetry** &mdash; easy + medium &mdash; cards 1 to 8: Introduction to East Asian Literature; The Book of Songs (Shijing); Confucius; Laozi; Li Bai; Du Fu; Wang Wei; Tang Poetry and the English Translators
- **Set 3. The Chinese novel, Lu Xun and the modern writers** &mdash; medium + hard &mdash; cards 9 to 14: The Four Great Classical Chinese Novels; Wu Cheng'en; Cao Xueqin; Lu Xun; Lao She; Mo Yan
- **Set 4. Japanese court writing, Basho and the haiku** &mdash; medium + hard &mdash; cards 15 to 19: The Man'yoshu, Tanka and Renga; Murasaki Shikibu; Sei Shonagon; Matsuo Basho; Haiku, Imagism and the English Poets
- **Set 5. The Japanese stage and the modern Japanese novel** &mdash; medium + hard &mdash; cards 20 to 28: Zeami; Noh, Bunraku and Kabuki; Chikamatsu Monzaemon; Natsume Soseki; Yasunari Kawabata; Yukio Mishima; Kobo Abe; Kenzaburo Oe; Haruki Murakami
- **Set 6. Korean literature: sijo, pansori and the moderns** &mdash; medium + hard &mdash; cards 29 to 34: Sijo: the Classical Korean Lyric; Hwang Chini; Pansori and The Song of Chunhyang; Kim Sowol; Han Yong-un; Han Kang

### West Asian Literature (`west-asian-literature`)

- **Set 1. Across the whole region** &mdash; easy + medium &mdash; all 28 cards
- **Set 2. Arabic beginnings: the Mu'allaqat, the Nights and Al-Mutanabbi** &mdash; easy + medium &mdash; cards 1 to 4: Introduction to West Asian Literature; The Mu'allaqat and the Pre-Islamic Qasida; One Thousand and One Nights; Al-Mutanabbi
- **Set 3. The Persian poets: Firdausi, Khayyam, Nizami, Attar and Rumi** &mdash; medium + hard &mdash; cards 5 to 11: Firdausi; Omar Khayyam; FitzGerald's Rubaiyat and the Victorians; Nizami Ganjavi; Attar of Nishapur; Rumi; The Ghazal in English and Indian Poetry
- **Set 4. Saadi, Hafiz, Ibn Khaldun, Khusrau and Yunus Emre** &mdash; medium + hard &mdash; cards 12 to 16: Saadi; Hafiz; Ibn Khaldun; Amir Khusrau; Yunus Emre
- **Set 5. The Hebrew, Arabic and Turkish moderns** &mdash; medium + hard &mdash; cards 17 to 28: The Hebrew Bible as Literature in English; S. Y. Agnon; Nazim Hikmet; Sadegh Hedayat; Naguib Mahfouz; Taha Hussein; Tawfiq al-Hakim; Yehuda Amichai; Mahmoud Darwish; Adonis; Amos Oz; Orhan Pamuk

### African Literature (`african-literature`)

- **Set 1. Across the whole region** &mdash; easy + medium &mdash; all 30 cards
- **Set 2. The background: oral literature, the language question and the first novels** &mdash; easy + medium &mdash; cards 1 to 5: Introduction to African Literature; Oral Literature in Africa; The Language Question; Olive Schreiner; Alan Paton
- **Set 3. Negritude: Senghor, Cesaire and Fanon** &mdash; medium + hard &mdash; cards 6 to 9: Negritude; Leopold Sedar Senghor; Aime Cesaire; Frantz Fanon
- **Set 4. West African writing: Achebe, Soyinka and the poets** &mdash; medium + hard &mdash; cards 10 to 16: Amos Tutuola; Chinua Achebe; Achebe on Conrad, and Writing Back; Wole Soyinka; Christopher Okigbo; Gabriel Okara; Kofi Awoonor
- **Set 5. Ngugi, Emecheta, Mariama Ba, Aidoo and Bessie Head** &mdash; medium + hard &mdash; cards 17 to 21: Ngugi wa Thiong'o; Buchi Emecheta; Mariama Ba; Ama Ata Aidoo; Bessie Head
- **Set 6. Southern Africa, apartheid and the newer novelists** &mdash; medium + hard &mdash; cards 22 to 30: Nadine Gordimer; Apartheid and the South African Writer; Athol Fugard; Dennis Brutus; J. M. Coetzee; Tsitsi Dangarembga; Ben Okri; Chimamanda Ngozi Adichie; Nuruddin Farah

### Australian and New Zealand Literature (`australian-literature`)

- **Set 1. Across the whole region** &mdash; easy + medium &mdash; all 27 cards
- **Set 2. The bush ballad and the first Australian novelists** &mdash; easy + medium &mdash; cards 1 to 6: Introduction to Australian and New Zealand Literature; The Bush Ballad and the Bulletin; Henry Lawson; A. B. Paterson; Miles Franklin; Henry Handel Richardson
- **Set 3. Slessor, the Jindyworobaks, Judith Wright and Patrick White** &mdash; medium + hard &mdash; cards 7 to 12: Kenneth Slessor; The Jindyworobak Movement; Christina Stead; A. D. Hope; Judith Wright; Patrick White
- **Set 4. Oodgeroo to Alexis Wright: Aboriginal writing and the contemporary novel** &mdash; medium + hard &mdash; cards 13 to 21: Oodgeroo Noonuccal; Aboriginal Writing in English; David Malouf; Les Murray; Thomas Keneally; Peter Carey; Kate Grenville; Tim Winton; Alexis Wright
- **Set 5. New Zealand: Mansfield, Curnow, Frame, Hulme and Maori writing** &mdash; medium + hard &mdash; cards 22 to 27: Katherine Mansfield; Allen Curnow; Janet Frame; Keri Hulme; Witi Ihimaera; Maori Writing in English

### Canadian Literature (`canadian-literature`)

- **Set 1. Across the whole region** &mdash; easy + medium &mdash; all 17 cards
- **Set 2. The Confederation Poets, Pratt, Frye and Birney** &mdash; easy + medium &mdash; cards 1 to 6: Introduction to Canadian Literature; The Confederation Poets; E. J. Pratt; Northrop Frye; The Garrison Mentality and Survival; Earle Birney
- **Set 3. The Canadian novel: Davies, Laurence, Munro, Atwood and Ondaatje** &mdash; medium + hard &mdash; cards 7 to 17: Robertson Davies; Margaret Laurence; Mordecai Richler; Al Purdy; Leonard Cohen; Alice Munro; Margaret Atwood; Michael Ondaatje; Carol Shields; Rohinton Mistry; Thomas King

### Caribbean Literature (`caribbean-literature`)

- **Set 1. Across the whole region** &mdash; easy + medium &mdash; all 19 cards
- **Set 2. The plantation past, nation language and the Windrush writers** &mdash; easy + medium &mdash; cards 1 to 7: Introduction to Caribbean Literature; Slavery, Indenture and the Plantation Past; Creole, Patois and Nation Language; Louise Bennett; George Lamming; Samuel Selvon; The Windrush Generation and the London Novel
- **Set 3. Rhys, Naipaul, Harris, Walcott, Brathwaite and Lovelace** &mdash; medium + hard &mdash; cards 8 to 13: Jean Rhys; V. S. Naipaul; Wilson Harris; Derek Walcott; Kamau Brathwaite; Earl Lovelace
- **Set 4. Kincaid, Hodge, Phillips, Nichols, Johnson and Senior** &mdash; medium + hard &mdash; cards 14 to 19: Jamaica Kincaid; Merle Hodge; Caryl Phillips; Grace Nichols; Linton Kwesi Johnson; Olive Senior
