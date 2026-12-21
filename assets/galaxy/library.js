// Selected births mark the stops, not boundaries between movements.
// Within each system the first date controls the orbit. See docs/literary-galaxies.md.
const work = (year, title, short, genre, event = 'Published', date = String(year), notes) =>
  ({ year, title, short: short || title, genre, event, date, notes });

export const ages = [
  { name: 'Middle English', lead: 'chaucer', notes: 'middle-english', writers: [
    {
      id: 'gower', name: 'John Gower', short: 'J. Gower', born: 1330, died: 1408, circa: true,
      intro: 'Gower wrote a major poem in each of three languages. Follow his orbits from French to Latin to English.',
      works: [
        work(1376, 'Mirour de l’Omme', 'Mirour', 'French poem', 'Written', 'c. 1376–78'),
        work(1379, 'Vox Clamantis', 'Vox Clamantis', 'Latin poem', 'Written', 'c. 1379–81'),
        work(1390, 'Confessio Amantis', 'Confessio', 'English poem', 'Written', 'c. 1390')
      ]
    },
    {
      id: 'julian', name: 'Julian of Norwich', short: 'Julian', born: 1342, died: 1416, after: true, circa: true,
      intro: 'Julian described sixteen visions she experienced in 1373. Her account survives in two versions. The exact dates of writing are uncertain.',
      works: [
        work(1385, 'Revelations of Divine Love (Short Text)', 'Short Text', 'Spiritual prose', 'Possibly written', 'mid-1380s'),
        work(1393, 'Revelations of Divine Love (Long Text)', 'Long Text', 'Spiritual prose', 'Revision began', '1393 or later')
      ]
    },
    {
      id: 'chaucer', name: 'Geoffrey Chaucer', short: 'G. Chaucer', born: 1343, died: 1400, circa: true,
      intro: 'Chaucer gave the pilgrims in The Canterbury Tales very different voices. Their journey holds their stories together.',
      works: [
        work(1368, 'The Book of the Duchess', 'The Duchess', 'Dream vision', 'Written', 'c. 1368–72'),
        work(1382, 'Troilus and Criseyde', 'Troilus', 'Narrative poem', 'Written', 'c. 1382–86'),
        work(1387, 'The Canterbury Tales', 'Canterbury Tales', 'Frame narrative', 'Begun', 'c. 1387–92')
      ]
    }
  ] },
  { name: 'Renaissance', lead: 'shakespeare', notes: 'jacobean-and-caroline-age', writers: [
    {
      id: 'shakespeare', name: 'William Shakespeare', short: 'Will Shakespeare', born: 1564, died: 1616, notes: 'renaissance',
      intro: 'Shakespeare wrote for the stage under Elizabeth I and James I. These orbits follow the estimated dates of writing.',
      works: [
        work(1595, 'Romeo and Juliet', 'Romeo & Juliet', 'Tragedy', 'Written', 'c. 1595–96'),
        work(1600, 'Hamlet', '', 'Tragedy', 'Written', 'c. 1600'),
        work(1606, 'Macbeth', '', 'Tragedy', 'Written', 'c. 1606', 'jacobean-and-caroline-age'),
        work(1611, 'The Tempest', '', 'Romance', 'Written', 'c. 1611', 'jacobean-and-caroline-age')
      ]
    },
    {
      id: 'john-donne', name: 'John Donne', short: 'J. Donne', born: 1572, died: 1631,
      intro: 'A central figure in metaphysical poetry, Donne also wrote sermons and meditations on illness and death.',
      works: [
        work(1610, 'Pseudo-Martyr', '', 'Prose'),
        work(1611, 'An Anatomy of the World', 'Anatomy', 'Poem'),
        work(1624, 'Devotions upon Emergent Occasions', 'Devotions', 'Meditations')
      ]
    },
    {
      id: 'milton', name: 'John Milton', short: 'J. Milton', born: 1608, died: 1674,
      intro: 'Milton wrote poetry as well as political prose. His epic Paradise Lost appeared after the Restoration.',
      works: [
        work(1637, 'Lycidas', '', 'Pastoral elegy', 'Written'),
        work(1644, 'Areopagitica', '', 'Prose'),
        work(1667, 'Paradise Lost', '', 'Epic', 'Published', '1667', 'restoration-age')
      ]
    }
  ] },
  { name: 'Neoclassical', lead: 'pope', notes: 'augustan-age', writers: [
    {
      id: 'dryden', name: 'John Dryden', short: 'J. Dryden', born: 1631, died: 1700, notes: 'restoration-age',
      intro: 'A poet, critic and dramatist of the Restoration, Dryden used rhyming couplets to turn political disputes into satire.',
      works: [
        work(1667, 'Annus Mirabilis', '', 'Historical poem'),
        work(1668, 'Of Dramatic Poesie', 'Dramatic Poesie', 'Criticism'),
        work(1681, 'Absalom and Achitophel', 'Absalom', 'Verse satire')
      ]
    },
    {
      id: 'pope', name: 'Alexander Pope', short: 'A. Pope', born: 1688, died: 1744,
      intro: 'Pope used the heroic couplet for criticism, satire and philosophy. The Rape of the Lock turns a social quarrel into a mock epic.',
      works: [
        work(1711, 'An Essay on Criticism', 'On Criticism', 'Verse essay'),
        work(1712, 'The Rape of the Lock', 'The Lock', 'Mock epic', 'First published'),
        work(1728, 'The Dunciad', '', 'Verse satire'),
        work(1733, 'An Essay on Man', 'Essay on Man', 'Philosophical poem', 'Published', '1733–34')
      ]
    },
    {
      id: 'gray', name: 'Thomas Gray', short: 'T. Gray', born: 1716, died: 1771,
      intro: 'Gray’s Elegy turns from a quiet churchyard to the lives of ordinary people whose talents went unrecognised.',
      works: [
        work(1747, 'Ode on a Distant Prospect of Eton College', 'Eton Ode', 'Ode'),
        work(1751, 'Elegy Written in a Country Churchyard', 'Elegy', 'Elegy'),
        work(1757, 'The Bard', '', 'Pindaric ode')
      ]
    }
  ] },
  { name: 'Romantic', lead: 'wordsworth', notes: 'romantic-age', writers: [
    {
      id: 'wordsworth', name: 'William Wordsworth', short: 'W. Wordsworth', born: 1770, died: 1850,
      intro: 'Wordsworth published Lyrical Ballads with Samuel Taylor Coleridge. In The Prelude he traced the growth of his own mind.',
      works: [
        work(1798, 'Lyrical Ballads', '', 'Poetry with S. T. Coleridge'),
        work(1807, 'Poems, in Two Volumes', 'Poems', 'Poetry collection'),
        work(1814, 'The Excursion', '', 'Long poem'),
        work(1850, 'The Prelude', '', 'Autobiographical poem', 'Published posthumously')
      ]
    },
    {
      id: 'jane-austen', name: 'Jane Austen', short: 'J. Austen', born: 1775, died: 1817,
      intro: 'Austen used irony to examine courtship, money and social rank in the English countryside.',
      works: [
        work(1811, 'Sense and Sensibility', 'Sense', 'Novel'),
        work(1813, 'Pride and Prejudice', 'Pride', 'Novel'),
        work(1815, 'Emma', '', 'Novel')
      ]
    },
    {
      id: 'shelley', name: 'Percy Bysshe Shelley', short: 'P. B. Shelley', born: 1792, died: 1822,
      intro: 'Shelley wrote about freedom and resistance to tyranny. He mourned John Keats in Adonais.',
      works: [
        work(1813, 'Queen Mab', '', 'Poem'),
        work(1820, 'Prometheus Unbound', 'Prometheus', 'Lyrical drama'),
        work(1821, 'Adonais', '', 'Elegy')
      ]
    },
    {
      id: 'keats', name: 'John Keats', short: 'Keats', born: 1795, died: 1821,
      intro: 'Keats explored beauty and the passing of time. His last collection brought several of his great odes together.',
      works: [
        work(1817, 'Poems', '', 'Poetry collection'),
        work(1818, 'Endymion', '', 'Narrative poem'),
        work(1820, 'Lamia, Isabella, The Eve of St. Agnes, and Other Poems', 'Lamia et al.', 'Poetry collection')
      ]
    }
  ] },
  { name: 'Victorian', lead: 'dickens', notes: 'victorian-age', writers: [
    {
      id: 'dickens', name: 'Charles Dickens', short: 'C. Dickens', born: 1812, died: 1870,
      intro: 'Many of Dickens’s novels first reached readers in instalments. His stories show how poverty and class shaped daily life.',
      works: [
        work(1837, 'Oliver Twist', '', 'Novel', 'Serialised', '1837–39'),
        work(1849, 'David Copperfield', 'Copperfield', 'Novel', 'Serialised', '1849–50'),
        work(1852, 'Bleak House', '', 'Novel', 'Serialised', '1852–53'),
        work(1860, 'Great Expectations', 'Expectations', 'Novel', 'Serialised', '1860–61')
      ]
    },
    {
      id: 'george-eliot', name: 'George Eliot', short: 'G. Eliot', born: 1819, died: 1880,
      intro: 'Mary Ann Evans published her novels as George Eliot. Middlemarch follows the intersecting lives of people in a provincial town.',
      works: [
        work(1859, 'Adam Bede', '', 'Novel'),
        work(1871, 'Middlemarch', '', 'Novel', 'Published in parts', '1871–72')
      ]
    },
    {
      id: 'thomas-hardy', name: 'Thomas Hardy', short: 'T. Hardy', born: 1840, died: 1928,
      intro: 'Hardy set much of his fiction in Wessex. After Jude the Obscure he turned his attention to poetry.',
      works: [
        work(1891, 'Tess of the d’Urbervilles', 'Tess', 'Novel'),
        work(1895, 'Jude the Obscure', 'Jude', 'Novel'),
        work(1898, 'Wessex Poems', '', 'Poetry collection')
      ]
    },
    {
      id: 'oscar-wilde', name: 'Oscar Wilde', short: 'O. Wilde', born: 1854, died: 1900,
      intro: 'Wilde wrote a novel about beauty and corruption and comedies that make fun of social conventions.',
      works: [
        work(1890, 'The Picture of Dorian Gray', 'Dorian Gray', 'Novel', 'First published'),
        work(1895, 'The Importance of Being Earnest', 'Earnest', 'Comedy', 'First performed')
      ]
    }
  ] },
  { name: 'Modern', lead: 'virginia-woolf', notes: 'modern-age', writers: [
    {
      id: 'virginia-woolf', name: 'Virginia Woolf', short: 'V. Woolf', born: 1882, died: 1941,
      intro: 'Woolf followed thoughts and memories as they passed through the minds of her characters. Mrs Dalloway takes place in a single day.',
      works: [
        work(1925, 'Mrs Dalloway', '', 'Novel'),
        work(1927, 'To the Lighthouse', 'Lighthouse', 'Novel'),
        work(1928, 'Orlando', '', 'Novel'),
        work(1931, 'The Waves', '', 'Novel')
      ]
    },
    {
      id: 'james-joyce', name: 'James Joyce', short: 'J. Joyce', born: 1882, died: 1941,
      intro: 'Joyce returned to Dublin in his writing. In Ulysses he used the journeys of Homer’s Odyssey to shape a day in the city.',
      works: [
        work(1914, 'Dubliners', '', 'Short stories'),
        work(1922, 'Ulysses', '', 'Novel'),
        work(1939, 'Finnegans Wake', 'Finnegans Wake', 'Novel')
      ]
    },
    {
      id: 'ts-eliot', name: 'T. S. Eliot', short: 'T. S. Eliot', born: 1888, died: 1965,
      intro: 'A poet, critic and dramatist, Eliot brought fragments of different languages and voices together in The Waste Land.',
      works: [
        work(1917, 'Prufrock and Other Observations', 'Prufrock', 'Poetry collection'),
        work(1922, 'The Waste Land', '', 'Poem'),
        work(1925, 'The Hollow Men', 'Hollow Men', 'Poem')
      ]
    }
  ] }
];

export const writers = ages.flatMap(age => age.writers);
export const lifespan = author =>
  (author.circa ? 'c. ' : '') + author.born + ' – ' + (author.after ? 'after ' : '') + author.died;
