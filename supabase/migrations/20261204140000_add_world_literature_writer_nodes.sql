-- Migration: a taxonomy node for every writer card of the World Literature series.
--
-- The owner asked for this on 2026-12-04, after the re-plan that gave each writer a card of their
-- own: "major writers list ho gye cards me sabhi countries ke? unki texanomy add ho gyi ... agr ya
-- nahi hua to ye karo". So each of the 266 writer cards needs a node it can be tagged with.
--
-- 47 of them ALREADY HAVE a node and are NOT touched. Some of those sit outside the world area and
-- stay there: Horace under classical-criticism, Simone de Beauvoir under feminist-criticism, Frantz
-- Fanon under postcolonial-criticism, Northrop Frye under archetypal-criticism, Umberto Eco under
-- the criticism area, Katherine Mansfield under modern, Rohinton Mistry under iwe-fiction. A card
-- tags to a node wherever that node lives; moving one would change live data for no gain.
--
-- The 219 nodes below are new. Each is a `writer` under its region's own `period` node:
--   greek-literature, roman-literature, french-literature, russian-literature, german-literature,
--   italian-literature, spanish-literature, scandinavian-literature, east-asian-literature and
--   west-asian-literature (added 2026-12-04, under the area `world-literature`), and
--   african-literature, australian-literature, canadian-literature and caribbean-literature
--   (which already sat under `new-literatures-in-english`, untouched).
--
-- Nothing is moved, renamed or removed, and NO EXISTING ID CHANGES. Every `attempts` row and every
-- question's `topicId` keeps working.
--
-- A few nodes are a pair rather than one person (The Brothers Grimm), which the tree already allows
-- (gilbert-and-gubar, wimsatt-and-beardsley). Konstantin Stanislavski is a director, kept as a
-- `writer` node because the tree has no better kind for a person.
--
-- Runs AFTER 20261204120000_add_world_literature_region_nodes.sql, which made the ten parents.
-- Idempotent: `on conflict (id) do nothing`. One transaction: all 219 rows land, or none do.
-- Before: 1748 rows. After: 1967.

begin;

insert into public.topics (id, name, parent_id, kind, sort_order) values
  -- Greek Literature (14)
  ('aeschylus', 'Aeschylus', 'greek-literature', 'writer', 8021),
  ('aesop', 'Aesop', 'greek-literature', 'writer', 8022),
  ('aristophanes', 'Aristophanes', 'greek-literature', 'writer', 8023),
  ('euripides', 'Euripides', 'greek-literature', 'writer', 8024),
  ('herodotus', 'Herodotus', 'greek-literature', 'writer', 8025),
  ('hesiod', 'Hesiod', 'greek-literature', 'writer', 8026),
  ('homer', 'Homer', 'greek-literature', 'writer', 8027),
  ('menander', 'Menander', 'greek-literature', 'writer', 8028),
  ('pindar', 'Pindar', 'greek-literature', 'writer', 8029),
  ('plutarch', 'Plutarch', 'greek-literature', 'writer', 8030),
  ('sappho', 'Sappho', 'greek-literature', 'writer', 8031),
  ('sophocles', 'Sophocles', 'greek-literature', 'writer', 8032),
  ('theocritus', 'Theocritus', 'greek-literature', 'writer', 8033),
  ('thucydides', 'Thucydides', 'greek-literature', 'writer', 8034),
  -- Roman Literature (15)
  ('apuleius', 'Apuleius', 'roman-literature', 'writer', 8035),
  ('catullus', 'Catullus', 'roman-literature', 'writer', 8036),
  ('cicero', 'Cicero', 'roman-literature', 'writer', 8037),
  ('juvenal', 'Juvenal', 'roman-literature', 'writer', 8038),
  ('livy', 'Livy', 'roman-literature', 'writer', 8039),
  ('lucretius', 'Lucretius', 'roman-literature', 'writer', 8040),
  ('martial', 'Martial', 'roman-literature', 'writer', 8041),
  ('ovid', 'Ovid', 'roman-literature', 'writer', 8042),
  ('petronius', 'Petronius', 'roman-literature', 'writer', 8043),
  ('plautus', 'Plautus', 'roman-literature', 'writer', 8044),
  ('quintilian', 'Quintilian', 'roman-literature', 'writer', 8045),
  ('seneca', 'Seneca', 'roman-literature', 'writer', 8046),
  ('tacitus', 'Tacitus', 'roman-literature', 'writer', 8047),
  ('terence', 'Terence', 'roman-literature', 'writer', 8048),
  ('virgil', 'Virgil', 'roman-literature', 'writer', 8049),
  -- French Literature (29)
  ('albert-camus', 'Albert Camus', 'french-literature', 'writer', 8050),
  ('alexandre-dumas', 'Alexandre Dumas', 'french-literature', 'writer', 8051),
  ('andre-gide', 'Andre Gide', 'french-literature', 'writer', 8052),
  ('arthur-rimbaud', 'Arthur Rimbaud', 'french-literature', 'writer', 8053),
  ('charles-baudelaire', 'Charles Baudelaire', 'french-literature', 'writer', 8054),
  ('chretien-de-troyes', 'Chretien de Troyes', 'french-literature', 'writer', 8055),
  ('denis-diderot', 'Denis Diderot', 'french-literature', 'writer', 8056),
  ('emile-zola', 'Emile Zola', 'french-literature', 'writer', 8057),
  ('eugene-ionesco', 'Eugene Ionesco', 'french-literature', 'writer', 8058),
  ('francois-rabelais', 'Francois Rabelais', 'french-literature', 'writer', 8059),
  ('francois-villon', 'Francois Villon', 'french-literature', 'writer', 8060),
  ('gustave-flaubert', 'Gustave Flaubert', 'french-literature', 'writer', 8061),
  ('guy-de-maupassant', 'Guy de Maupassant', 'french-literature', 'writer', 8062),
  ('honore-de-balzac', 'Honore de Balzac', 'french-literature', 'writer', 8063),
  ('jean-de-la-fontaine', 'Jean de La Fontaine', 'french-literature', 'writer', 8064),
  ('jean-genet', 'Jean Genet', 'french-literature', 'writer', 8065),
  ('jean-jacques-rousseau', 'Jean-Jacques Rousseau', 'french-literature', 'writer', 8066),
  ('jean-paul-sartre', 'Jean-Paul Sartre', 'french-literature', 'writer', 8067),
  ('jean-racine', 'Jean Racine', 'french-literature', 'writer', 8068),
  ('madame-de-lafayette', 'Madame de Lafayette', 'french-literature', 'writer', 8069),
  ('marcel-proust', 'Marcel Proust', 'french-literature', 'writer', 8070),
  ('michel-de-montaigne', 'Michel de Montaigne', 'french-literature', 'writer', 8071),
  ('paul-verlaine', 'Paul Verlaine', 'french-literature', 'writer', 8072),
  ('pierre-beaumarchais', 'Pierre Beaumarchais', 'french-literature', 'writer', 8073),
  ('pierre-corneille', 'Pierre Corneille', 'french-literature', 'writer', 8074),
  ('stendhal', 'Stendhal', 'french-literature', 'writer', 8075),
  ('stephane-mallarme', 'Stephane Mallarme', 'french-literature', 'writer', 8076),
  ('victor-hugo', 'Victor Hugo', 'french-literature', 'writer', 8077),
  ('voltaire', 'Voltaire', 'french-literature', 'writer', 8078),
  -- Russian Literature (16)
  ('aleksandr-solzhenitsyn', 'Aleksandr Solzhenitsyn', 'russian-literature', 'writer', 8079),
  ('alexander-blok', 'Alexander Blok', 'russian-literature', 'writer', 8080),
  ('alexander-pushkin', 'Alexander Pushkin', 'russian-literature', 'writer', 8081),
  ('anna-akhmatova', 'Anna Akhmatova', 'russian-literature', 'writer', 8082),
  ('boris-pasternak', 'Boris Pasternak', 'russian-literature', 'writer', 8083),
  ('fyodor-dostoevsky', 'Fyodor Dostoevsky', 'russian-literature', 'writer', 8084),
  ('isaac-babel', 'Isaac Babel', 'russian-literature', 'writer', 8085),
  ('ivan-turgenev', 'Ivan Turgenev', 'russian-literature', 'writer', 8086),
  ('konstantin-stanislavski', 'Konstantin Stanislavski', 'russian-literature', 'writer', 8087),
  ('leo-tolstoy', 'Leo Tolstoy', 'russian-literature', 'writer', 8088),
  ('marina-tsvetaeva', 'Marina Tsvetaeva', 'russian-literature', 'writer', 8089),
  ('maxim-gorky', 'Maxim Gorky', 'russian-literature', 'writer', 8090),
  ('mikhail-bulgakov', 'Mikhail Bulgakov', 'russian-literature', 'writer', 8091),
  ('mikhail-lermontov', 'Mikhail Lermontov', 'russian-literature', 'writer', 8092),
  ('nikolai-gogol', 'Nikolai Gogol', 'russian-literature', 'writer', 8093),
  ('vladimir-mayakovsky', 'Vladimir Mayakovsky', 'russian-literature', 'writer', 8094),
  -- German Literature (19)
  ('bertolt-brecht', 'Bertolt Brecht', 'german-literature', 'writer', 8095),
  ('erich-maria-remarque', 'Erich Maria Remarque', 'german-literature', 'writer', 8096),
  ('franz-kafka', 'Franz Kafka', 'german-literature', 'writer', 8097),
  ('friedrich-holderlin', 'Friedrich Holderlin', 'german-literature', 'writer', 8098),
  ('friedrich-nietzsche', 'Friedrich Nietzsche', 'german-literature', 'writer', 8099),
  ('friedrich-schiller', 'Friedrich Schiller', 'german-literature', 'writer', 8100),
  ('georg-buchner', 'Georg Buchner', 'german-literature', 'writer', 8101),
  ('gerhart-hauptmann', 'Gerhart Hauptmann', 'german-literature', 'writer', 8102),
  ('gotthold-ephraim-lessing', 'Gotthold Ephraim Lessing', 'german-literature', 'writer', 8103),
  ('gunter-grass', 'Gunter Grass', 'german-literature', 'writer', 8104),
  ('heinrich-heine', 'Heinrich Heine', 'german-literature', 'writer', 8105),
  ('heinrich-von-kleist', 'Heinrich von Kleist', 'german-literature', 'writer', 8106),
  ('hermann-hesse', 'Hermann Hesse', 'german-literature', 'writer', 8107),
  ('johann-gottfried-herder', 'Johann Gottfried Herder', 'german-literature', 'writer', 8108),
  ('johann-wolfgang-von-goethe', 'Johann Wolfgang von Goethe', 'german-literature', 'writer', 8109),
  ('novalis', 'Novalis', 'german-literature', 'writer', 8110),
  ('rainer-maria-rilke', 'Rainer Maria Rilke', 'german-literature', 'writer', 8111),
  ('the-brothers-grimm', 'The Brothers Grimm', 'german-literature', 'writer', 8112),
  ('thomas-mann', 'Thomas Mann', 'german-literature', 'writer', 8113),
  -- Italian Literature (12)
  ('alessandro-manzoni', 'Alessandro Manzoni', 'italian-literature', 'writer', 8114),
  ('baldassare-castiglione', 'Baldassare Castiglione', 'italian-literature', 'writer', 8115),
  ('dante-alighieri', 'Dante Alighieri', 'italian-literature', 'writer', 8116),
  ('giacomo-leopardi', 'Giacomo Leopardi', 'italian-literature', 'writer', 8117),
  ('giovanni-boccaccio', 'Giovanni Boccaccio', 'italian-literature', 'writer', 8118),
  ('giovanni-verga', 'Giovanni Verga', 'italian-literature', 'writer', 8119),
  ('italo-calvino', 'Italo Calvino', 'italian-literature', 'writer', 8120),
  ('ludovico-ariosto', 'Ludovico Ariosto', 'italian-literature', 'writer', 8121),
  ('luigi-pirandello', 'Luigi Pirandello', 'italian-literature', 'writer', 8122),
  ('niccolo-machiavelli', 'Niccolo Machiavelli', 'italian-literature', 'writer', 8123),
  ('primo-levi', 'Primo Levi', 'italian-literature', 'writer', 8124),
  ('torquato-tasso', 'Torquato Tasso', 'italian-literature', 'writer', 8125),
  -- Spanish and Latin American Literature (22)
  ('alejo-carpentier', 'Alejo Carpentier', 'spanish-literature', 'writer', 8126),
  ('antonio-machado', 'Antonio Machado', 'spanish-literature', 'writer', 8127),
  ('benito-perez-galdos', 'Benito Perez Galdos', 'spanish-literature', 'writer', 8128),
  ('carlos-fuentes', 'Carlos Fuentes', 'spanish-literature', 'writer', 8129),
  ('federico-garcia-lorca', 'Federico Garcia Lorca', 'spanish-literature', 'writer', 8130),
  ('francisco-de-quevedo', 'Francisco de Quevedo', 'spanish-literature', 'writer', 8131),
  ('gabriel-garcia-marquez', 'Gabriel Garcia Marquez', 'spanish-literature', 'writer', 8132),
  ('isabel-allende', 'Isabel Allende', 'spanish-literature', 'writer', 8133),
  ('jorge-luis-borges', 'Jorge Luis Borges', 'spanish-literature', 'writer', 8134),
  ('juan-ramon-jimenez', 'Juan Ramon Jimenez', 'spanish-literature', 'writer', 8135),
  ('juan-rulfo', 'Juan Rulfo', 'spanish-literature', 'writer', 8136),
  ('julio-cortazar', 'Julio Cortazar', 'spanish-literature', 'writer', 8137),
  ('lope-de-vega', 'Lope de Vega', 'spanish-literature', 'writer', 8138),
  ('luis-de-gongora', 'Luis de Gongora', 'spanish-literature', 'writer', 8139),
  ('mario-vargas-llosa', 'Mario Vargas Llosa', 'spanish-literature', 'writer', 8140),
  ('miguel-de-cervantes', 'Miguel de Cervantes', 'spanish-literature', 'writer', 8141),
  ('miguel-de-unamuno', 'Miguel de Unamuno', 'spanish-literature', 'writer', 8142),
  ('octavio-paz', 'Octavio Paz', 'spanish-literature', 'writer', 8143),
  ('pablo-neruda', 'Pablo Neruda', 'spanish-literature', 'writer', 8144),
  ('pedro-calderon-de-la-barca', 'Pedro Calderon de la Barca', 'spanish-literature', 'writer', 8145),
  ('ruben-dario', 'Ruben Dario', 'spanish-literature', 'writer', 8146),
  ('tirso-de-molina', 'Tirso de Molina', 'spanish-literature', 'writer', 8147),
  -- Scandinavian Literature (9)
  ('august-strindberg', 'August Strindberg', 'scandinavian-literature', 'writer', 8148),
  ('bjornstjerne-bjornson', 'Bjornstjerne Bjornson', 'scandinavian-literature', 'writer', 8149),
  ('halldor-laxness', 'Halldor Laxness', 'scandinavian-literature', 'writer', 8150),
  ('hans-christian-andersen', 'Hans Christian Andersen', 'scandinavian-literature', 'writer', 8151),
  ('knut-hamsun', 'Knut Hamsun', 'scandinavian-literature', 'writer', 8152),
  ('selma-lagerlof', 'Selma Lagerlof', 'scandinavian-literature', 'writer', 8153),
  ('sigrid-undset', 'Sigrid Undset', 'scandinavian-literature', 'writer', 8154),
  ('snorri-sturluson', 'Snorri Sturluson', 'scandinavian-literature', 'writer', 8155),
  ('soren-kierkegaard', 'Soren Kierkegaard', 'scandinavian-literature', 'writer', 8156),
  -- East Asian Literature (25)
  ('cao-xueqin', 'Cao Xueqin', 'east-asian-literature', 'writer', 8157),
  ('chikamatsu-monzaemon', 'Chikamatsu Monzaemon', 'east-asian-literature', 'writer', 8158),
  ('confucius', 'Confucius', 'east-asian-literature', 'writer', 8159),
  ('du-fu', 'Du Fu', 'east-asian-literature', 'writer', 8160),
  ('han-kang', 'Han Kang', 'east-asian-literature', 'writer', 8161),
  ('han-yong-un', 'Han Yong-un', 'east-asian-literature', 'writer', 8162),
  ('haruki-murakami', 'Haruki Murakami', 'east-asian-literature', 'writer', 8163),
  ('hwang-chini', 'Hwang Chini', 'east-asian-literature', 'writer', 8164),
  ('kenzaburo-oe', 'Kenzaburo Oe', 'east-asian-literature', 'writer', 8165),
  ('kim-sowol', 'Kim Sowol', 'east-asian-literature', 'writer', 8166),
  ('kobo-abe', 'Kobo Abe', 'east-asian-literature', 'writer', 8167),
  ('lao-she', 'Lao She', 'east-asian-literature', 'writer', 8168),
  ('laozi', 'Laozi', 'east-asian-literature', 'writer', 8169),
  ('li-bai', 'Li Bai', 'east-asian-literature', 'writer', 8170),
  ('lu-xun', 'Lu Xun', 'east-asian-literature', 'writer', 8171),
  ('matsuo-basho', 'Matsuo Basho', 'east-asian-literature', 'writer', 8172),
  ('mo-yan', 'Mo Yan', 'east-asian-literature', 'writer', 8173),
  ('murasaki-shikibu', 'Murasaki Shikibu', 'east-asian-literature', 'writer', 8174),
  ('natsume-soseki', 'Natsume Soseki', 'east-asian-literature', 'writer', 8175),
  ('sei-shonagon', 'Sei Shonagon', 'east-asian-literature', 'writer', 8176),
  ('wang-wei', 'Wang Wei', 'east-asian-literature', 'writer', 8177),
  ('wu-chengen', 'Wu Cheng''en', 'east-asian-literature', 'writer', 8178),
  ('yasunari-kawabata', 'Yasunari Kawabata', 'east-asian-literature', 'writer', 8179),
  ('yukio-mishima', 'Yukio Mishima', 'east-asian-literature', 'writer', 8180),
  ('zeami', 'Zeami', 'east-asian-literature', 'writer', 8181),
  -- West Asian Literature (22)
  ('adonis', 'Adonis', 'west-asian-literature', 'writer', 8182),
  ('al-mutanabbi', 'Al-Mutanabbi', 'west-asian-literature', 'writer', 8183),
  ('amir-khusrau', 'Amir Khusrau', 'west-asian-literature', 'writer', 8184),
  ('amos-oz', 'Amos Oz', 'west-asian-literature', 'writer', 8185),
  ('attar-of-nishapur', 'Attar of Nishapur', 'west-asian-literature', 'writer', 8186),
  ('firdausi', 'Firdausi', 'west-asian-literature', 'writer', 8187),
  ('hafiz', 'Hafiz', 'west-asian-literature', 'writer', 8188),
  ('ibn-khaldun', 'Ibn Khaldun', 'west-asian-literature', 'writer', 8189),
  ('mahmoud-darwish', 'Mahmoud Darwish', 'west-asian-literature', 'writer', 8190),
  ('naguib-mahfouz', 'Naguib Mahfouz', 'west-asian-literature', 'writer', 8191),
  ('nazim-hikmet', 'Nazim Hikmet', 'west-asian-literature', 'writer', 8192),
  ('nizami-ganjavi', 'Nizami Ganjavi', 'west-asian-literature', 'writer', 8193),
  ('omar-khayyam', 'Omar Khayyam', 'west-asian-literature', 'writer', 8194),
  ('orhan-pamuk', 'Orhan Pamuk', 'west-asian-literature', 'writer', 8195),
  ('rumi', 'Rumi', 'west-asian-literature', 'writer', 8196),
  ('s-y-agnon', 'S. Y. Agnon', 'west-asian-literature', 'writer', 8197),
  ('saadi', 'Saadi', 'west-asian-literature', 'writer', 8198),
  ('sadegh-hedayat', 'Sadegh Hedayat', 'west-asian-literature', 'writer', 8199),
  ('taha-hussein', 'Taha Hussein', 'west-asian-literature', 'writer', 8200),
  ('tawfiq-al-hakim', 'Tawfiq al-Hakim', 'west-asian-literature', 'writer', 8201),
  ('yehuda-amichai', 'Yehuda Amichai', 'west-asian-literature', 'writer', 8202),
  ('yunus-emre', 'Yunus Emre', 'west-asian-literature', 'writer', 8203),
  -- African Literature (11)
  ('aime-cesaire', 'Aime Cesaire', 'african-literature', 'writer', 5078),
  ('alan-paton', 'Alan Paton', 'african-literature', 'writer', 5079),
  ('ama-ata-aidoo', 'Ama Ata Aidoo', 'african-literature', 'writer', 5080),
  ('amos-tutuola', 'Amos Tutuola', 'african-literature', 'writer', 5081),
  ('christopher-okigbo', 'Christopher Okigbo', 'african-literature', 'writer', 5082),
  ('dennis-brutus', 'Dennis Brutus', 'african-literature', 'writer', 5083),
  ('gabriel-okara', 'Gabriel Okara', 'african-literature', 'writer', 5084),
  ('kofi-awoonor', 'Kofi Awoonor', 'african-literature', 'writer', 5085),
  ('mariama-ba', 'Mariama Ba', 'african-literature', 'writer', 5086),
  ('nuruddin-farah', 'Nuruddin Farah', 'african-literature', 'writer', 5087),
  ('olive-schreiner', 'Olive Schreiner', 'african-literature', 'writer', 5088),
  -- Australian and New Zealand Literature (13)
  ('a-b-paterson', 'A. B. Paterson', 'australian-literature', 'writer', 5089),
  ('alexis-wright', 'Alexis Wright', 'australian-literature', 'writer', 5090),
  ('allen-curnow', 'Allen Curnow', 'australian-literature', 'writer', 5091),
  ('christina-stead', 'Christina Stead', 'australian-literature', 'writer', 5092),
  ('henry-handel-richardson', 'Henry Handel Richardson', 'australian-literature', 'writer', 5093),
  ('janet-frame', 'Janet Frame', 'australian-literature', 'writer', 5094),
  ('kate-grenville', 'Kate Grenville', 'australian-literature', 'writer', 5095),
  ('kenneth-slessor', 'Kenneth Slessor', 'australian-literature', 'writer', 5096),
  ('keri-hulme', 'Keri Hulme', 'australian-literature', 'writer', 5097),
  ('miles-franklin', 'Miles Franklin', 'australian-literature', 'writer', 5098),
  ('oodgeroo-noonuccal', 'Oodgeroo Noonuccal', 'australian-literature', 'writer', 5099),
  ('tim-winton', 'Tim Winton', 'australian-literature', 'writer', 5100),
  ('witi-ihimaera', 'Witi Ihimaera', 'australian-literature', 'writer', 5101),
  -- Canadian Literature (5)
  ('al-purdy', 'Al Purdy', 'canadian-literature', 'writer', 5102),
  ('e-j-pratt', 'E. J. Pratt', 'canadian-literature', 'writer', 5103),
  ('earle-birney', 'Earle Birney', 'canadian-literature', 'writer', 5104),
  ('leonard-cohen', 'Leonard Cohen', 'canadian-literature', 'writer', 5105),
  ('thomas-king', 'Thomas King', 'canadian-literature', 'writer', 5106),
  -- Caribbean Literature (7)
  ('grace-nichols', 'Grace Nichols', 'caribbean-literature', 'writer', 5107),
  ('linton-kwesi-johnson', 'Linton Kwesi Johnson', 'caribbean-literature', 'writer', 5108),
  ('louise-bennett', 'Louise Bennett', 'caribbean-literature', 'writer', 5109),
  ('merle-hodge', 'Merle Hodge', 'caribbean-literature', 'writer', 5110),
  ('olive-senior', 'Olive Senior', 'caribbean-literature', 'writer', 5111),
  ('samuel-selvon', 'Samuel Selvon', 'caribbean-literature', 'writer', 5112),
  ('wilson-harris', 'Wilson Harris', 'caribbean-literature', 'writer', 5113)
on conflict (id) do nothing;

commit;

-- Check (run after): the first should return 1967, the second 266, the third 0.
--   select count(*) from public.topics;
--   select count(*) from public.topics where kind = 'writer' and parent_id in
--     ('greek-literature','roman-literature','french-literature','russian-literature',
--      'german-literature','italian-literature','spanish-literature','scandinavian-literature',
--      'east-asian-literature','west-asian-literature','african-literature','australian-literature',
--      'canadian-literature','caribbean-literature');
--   select count(*) from public.topics t where t.parent_id is not null
--     and not exists (select 1 from public.topics p where p.id = t.parent_id);
