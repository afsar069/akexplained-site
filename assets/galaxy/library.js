// Selected births mark the stops, not boundaries between movements.
// Within each system the first date controls the orbit. See docs/literary-galaxies.md.
const work = (year, title, short, genre, event = 'Published', date = String(year), notes) =>
  ({ year, title, short: short || title, genre, event, date, notes });

const british = [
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
  ] },
  { name: 'Postwar', lead: 'orwell', notes: 'contemporary-age', writers: [
    {
      id:'orwell', name:'George Orwell', short:'G. Orwell', born:1903, died:1950,
      intro:'In a farmyard fable and a novel of constant surveillance, Orwell asked how those in power can change what people believe.',
      works:[
        work(1945, 'Animal Farm', '', 'Political fable'),
        work(1949, 'Nineteen Eighty-Four', '1984', 'Dystopian novel')
      ]
    },
    {
      id:'penelope', name:'Penelope Fitzgerald', short:'P. Fitzgerald', born:1916, died:2000, notes:null,
      intro:'Fitzgerald found stories in small communities. In Offshore, her neighbours live on houseboats on the Thames.',
      works:[
        work(1978, 'The Bookshop', '', 'Novel'),
        work(1979, 'Offshore', '', 'Novel')
      ]
    },
    {
      id:'lessing', name:'Doris Lessing', short:'D. Lessing', born:1919, died:2013,
      intro:'In The Golden Notebook, a writer keeps different parts of her life in notebooks of different colours.',
      works:[
        work(1950, 'The Grass Is Singing', 'The Grass', 'Novel'),
        work(1962, 'The Golden Notebook', 'Golden Notebook', 'Novel')
      ]
    },
    {
      id:'carter', name:'Angela Carter', short:'A. Carter', born:1940, died:1992,
      intro:'Carter retold fairy tales from unexpected points of view. A winged circus performer tells her own story in Nights at the Circus.',
      works:[
        work(1979, 'The Bloody Chamber', 'Bloody Chamber', 'Short stories'),
        work(1984, 'Nights at the Circus', 'Nights', 'Novel'),
        work(1991, 'Wise Children', '', 'Novel')
      ]
    }
  ] }
];

const american = [
  { name:'Colonial & Early National', label:'Early America', lead:'bradstreet', notes:'ages/american-colonial', writers:[
    {
      id:'smith', name:'John Smith', short:'J. Smith', born:1580, died:1631,
      intro:'Smith wrote accounts of the English settlement at Jamestown. His versions of events helped shape later stories about Virginia.',
      works:[
        work(1608, 'A True Relation', 'True Relation', 'Colonial account'),
        work(1624, 'The Generall Historie of Virginia, New-England, and the Summer Isles', 'Generall Historie', 'History')
      ]
    },
    {
      id:'bradstreet', name:'Anne Bradstreet', short:'A. Bradstreet', born:1612, died:1672, circa:true,
      intro:'Bradstreet wrote about faith, family and loss in New England. A second collection appeared six years after her death.',
      works:[
        work(1650, 'The Tenth Muse Lately Sprung Up in America', 'The Tenth Muse', 'Poetry collection'),
        work(1678, 'Several Poems', '', 'Poetry collection', 'Published posthumously')
      ]
    },
    {
      id:'franklin', name:'Benjamin Franklin', short:'B. Franklin', born:1706, died:1790,
      intro:'Franklin used the voice of Poor Richard to mix practical advice, humour and short sayings in his almanac.',
      works:[
        work(1732, 'Poor Richard’s Almanack', 'Poor Richard', 'Almanac', 'First issued'),
        work(1758, 'The Way to Wealth', 'Way to Wealth', 'Essay', 'Almanac edition'),
        work(1771, 'The Autobiography of Benjamin Franklin', 'Autobiography', 'Memoir', 'Written', '1771–90')
      ]
    },
    {
      id:'wheatley', name:'Phillis Wheatley', short:'P. Wheatley', born:1753, died:1784, circa:true,
      intro:'Wheatley gained wide attention with an elegy for George Whitefield. Her poetry collection appeared in London while she was still enslaved.',
      works:[
        work(1770, 'On the Death of the Rev. Mr. George Whitefield', 'Whitefield', 'Elegy'),
        work(1773, 'Poems on Various Subjects, Religious and Moral', 'Poems', 'Poetry collection')
      ]
    }
  ] },
  { name:'American Renaissance', label:'Renaissance', lead:'whitman', notes:'ages/american-renaissance', writers:[
    {
      id:'emerson', name:'Ralph Waldo Emerson', short:'R. W. Emerson', born:1803, died:1882,
      intro:'Emerson urged readers to trust their own judgement. His essays helped shape American Transcendentalism.',
      works:[
        work(1836, 'Nature', '', 'Essay'),
        work(1837, 'The American Scholar', 'The Scholar', 'Address', 'Delivered'),
        work(1841, 'Self-Reliance', '', 'Essay')
      ]
    },
    {
      id:'poe', name:'Edgar Allan Poe', short:'E. A. Poe', born:1809, died:1849,
      intro:'Poe used repeated sounds and narrators whose accounts are hard to trust to draw readers into a state of fear.',
      works:[
        work(1839, 'The Fall of the House of Usher', 'House of Usher', 'Gothic story'),
        work(1843, 'The Tell-Tale Heart', 'Tell-Tale Heart', 'Short story'),
        work(1845, 'The Raven', '', 'Poem')
      ]
    },
    {
      id:'douglass', name:'Frederick Douglass', short:'F. Douglass', born:1818, died:1895, circa:true,
      intro:'Douglass described how he learned to read and escaped slavery. His second autobiography expanded his account of the struggle for freedom.',
      works:[
        work(1845, 'Narrative of the Life of Frederick Douglass, an American Slave', 'Narrative', 'Autobiography'),
        work(1855, 'My Bondage and My Freedom', 'My Bondage', 'Autobiography')
      ]
    },
    {
      id:'whitman', name:'Walt Whitman', short:'W. Whitman', born:1819, died:1892,
      intro:'Whitman kept expanding Leaves of Grass throughout his life. His long lines bring many American voices together.',
      works:[
        work(1855, 'Leaves of Grass', '', 'Poetry collection', 'First edition'),
        work(1865, 'O Captain! My Captain!', 'O Captain!', 'Elegy')
      ]
    }
  ] },
  { name:'Realism & Naturalism', label:'Realism', lead:'twain', notes:'ages/american-realism', writers:[
    {
      id:'twain', name:'Mark Twain', short:'M. Twain', born:1835, died:1910,
      intro:'Samuel Clemens wrote as Mark Twain. He brought the sounds of everyday speech into stories set along the Mississippi River.',
      works:[
        work(1876, 'The Adventures of Tom Sawyer', 'Tom Sawyer', 'Novel'),
        work(1884, 'Adventures of Huckleberry Finn', 'Huck Finn', 'Novel', 'Published', '1884 (UK), 1885 (US)')
      ]
    },
    {
      id:'henry-james', name:'Henry James', short:'H. James', born:1843, died:1916,
      intro:'James followed American travellers into European society. His stories often turn on how one person interprets another.',
      works:[
        work(1878, 'Daisy Miller', '', 'Novella'),
        work(1881, 'The Portrait of a Lady', 'Portrait', 'Novel', 'Book edition'),
        work(1898, 'The Turn of the Screw', 'Turn of the Screw', 'Ghost story')
      ]
    },
    {
      id:'chopin', name:'Kate Chopin', short:'K. Chopin', born:1850, died:1904,
      intro:'Chopin explored the choices open to women within marriage. One of her shortest stories follows a single hour of a woman’s life.',
      works:[
        work(1894, 'The Story of an Hour', 'An Hour', 'Short story', 'First published'),
        work(1899, 'The Awakening', '', 'Novel')
      ]
    }
  ] },
  { name:'Modernism', lead:'hemingway', notes:'ages/american-modernism', writers:[
    {
      id:'scott-fitzgerald', name:'F. Scott Fitzgerald', short:'F. S. Fitzgerald', born:1896, died:1940,
      intro:'Fitzgerald wrote about the lives of the wealthy and the cost of trying to join their world.',
      works:[
        work(1925, 'The Great Gatsby', 'Gatsby', 'Novel'),
        work(1934, 'Tender Is the Night', 'Tender', 'Novel')
      ]
    },
    {
      id:'faulkner', name:'William Faulkner', short:'W. Faulkner', born:1897, died:1962,
      intro:'Faulkner let different narrators tell the same family’s story. Their memories take readers back and forth in time.',
      works:[
        work(1929, 'The Sound and the Fury', 'Sound & Fury', 'Novel'),
        work(1930, 'As I Lay Dying', '', 'Novel'),
        work(1932, 'Light in August', '', 'Novel')
      ]
    },
    {
      id:'hemingway', name:'Ernest Hemingway', short:'E. Hemingway', born:1899, died:1961,
      intro:'Hemingway often left strong feelings unspoken. Short sentences and spare dialogue carry the weight of his stories of war and loss.',
      works:[
        work(1926, 'The Sun Also Rises', 'Sun Also Rises', 'Novel'),
        work(1929, 'A Farewell to Arms', 'Farewell', 'Novel'),
        work(1940, 'For Whom the Bell Tolls', 'Bell Tolls', 'Novel'),
        work(1952, 'The Old Man and the Sea', 'Old Man', 'Novella')
      ]
    },
    {
      id:'hughes', name:'Langston Hughes', short:'L. Hughes', born:1901, died:1967,
      intro:'Hughes brought the rhythms of blues and jazz into poetry about Black life. He was a central voice of the Harlem Renaissance.',
      works:[
        work(1921, 'The Negro Speaks of Rivers', 'Rivers', 'Poem'),
        work(1926, 'The Weary Blues', 'Weary Blues', 'Poetry collection'),
        work(1951, 'Harlem', '', 'Poem')
      ]
    }
  ] },
  { name:'Postwar Literature', label:'Postwar', lead:'morrison', notes:'ages/american-contemporary', writers:[
    {
      id:'baldwin', name:'James Baldwin', short:'J. Baldwin', born:1924, died:1987,
      intro:'Baldwin drew on his Harlem childhood in his first novel. His essays speak directly to readers about race, faith and American life.',
      works:[
        work(1953, 'Go Tell It on the Mountain', 'Go Tell It', 'Novel'),
        work(1963, 'The Fire Next Time', 'Fire Next Time', 'Essays')
      ]
    },
    {
      id:'morrison', name:'Toni Morrison', short:'T. Morrison', born:1931, died:2019,
      intro:'Morrison explored how the past lives on in families and communities. In Beloved, a haunting brings memories of slavery into a home.',
      works:[
        work(1970, 'The Bluest Eye', '', 'Novel'),
        work(1973, 'Sula', '', 'Novel'),
        work(1987, 'Beloved', '', 'Novel')
      ]
    },
    {
      id:'plath', name:'Sylvia Plath', short:'S. Plath', born:1932, died:1963,
      intro:'Plath wrote about the pressures of growing up and making a life as a writer. Her collection Ariel appeared after her death.',
      works:[
        work(1963, 'The Bell Jar', '', 'Novel'),
        work(1965, 'Ariel', '', 'Poetry collection', 'Published posthumously')
      ]
    }
  ] },
  { name:'Contemporary Voices', label:'Contemporary', lead:'everett', writers:[
    {
      id:'everett', name:'Percival Everett', short:'P. Everett', born:1956,
      intro:'Everett plays with readers’ expectations about race and authorship. James retells Mark Twain’s river journey from Jim’s point of view.',
      works:[
        work(2001, 'Erasure', '', 'Novel'),
        work(2024, 'James', '', 'Novel')
      ]
    },
    {
      id:'whitehead', name:'Colson Whitehead', short:'C. Whitehead', born:1969, notes:'ages/american-contemporary',
      intro:'Whitehead imagines the Underground Railroad as a real railway. In The Nickel Boys, he returns to the history of a Florida reform school.',
      works:[
        work(2016, 'The Underground Railroad', 'Railroad', 'Novel'),
        work(2019, 'The Nickel Boys', 'Nickel Boys', 'Novel')
      ]
    },
    {
      id:'vuong', name:'Ocean Vuong', short:'O. Vuong', born:1988,
      intro:'Vuong writes about migration and family memory. His first novel takes the form of a letter from a son to his mother.',
      works:[
        work(2016, 'Night Sky with Exit Wounds', 'Night Sky', 'Poetry collection'),
        work(2019, 'On Earth We’re Briefly Gorgeous', 'On Earth', 'Novel')
      ]
    }
  ] }
];

const indian = [
  { name:'Early Indian Writing', label:'Beginnings', lead:'derozio', notes:'indian-english-beginnings', writers:[
    {
      id:'rammohan', name:'Raja Rammohan Roy', short:'Rammohan Roy', born:1772, died:1833,
      intro:'Roy used English prose to reach readers in debates on religion, inheritance and the rights of women.',
      works:[
        work(1820, 'The Precepts of Jesus, the Guide to Peace and Happiness', 'Precepts', 'Religious prose'),
        work(1822, 'Brief Remarks regarding Modern Encroachments on the Ancient Rights of Females according to the Hindu Law of Inheritance', 'Brief Remarks', 'Social criticism')
      ]
    },
    {
      id:'derozio', name:'Henry Louis Vivian Derozio', short:'H. Derozio', born:1809, died:1831,
      intro:'Derozio taught in Calcutta and encouraged his students to question received ideas. His pupils became known as Young Bengal.',
      works:[
        work(1827, 'Poems', '', 'Poetry collection'),
        work(1828, 'The Fakeer of Jungheera, a Metrical Tale and Other Poems', 'The Fakeer', 'Poetry collection')
      ]
    },
    {
      id:'madhusudan', name:'Michael Madhusudan Dutt', short:'M. M. Dutt', born:1824, died:1873,
      intro:'Dutt began his literary career in English. In Bengali, he retold part of the Ramayana from the side of Ravana’s family.',
      works:[
        work(1849, 'The Captive Ladie', 'Captive Ladie', 'English poem'),
        work(1861, 'Meghnadbadh Kavya', 'Meghnadbadh', 'Bengali epic', 'Written')
      ]
    }
  ] },
  { name:'Early Growth', lead:'tagore', notes:'indian-english-early-growth', writers:[
    {
      id:'toru', name:'Toru Dutt', short:'T. Dutt', born:1856, died:1877,
      intro:'Toru Dutt translated French poetry into English and retold stories from Indian traditions. Her ballads appeared after her death.',
      works:[
        work(1876, 'A Sheaf Gleaned in French Fields', 'A Sheaf', 'Verse translations'),
        work(1882, 'Ancient Ballads and Legends of Hindustan', 'Ancient Ballads', 'Poetry collection', 'Published posthumously')
      ]
    },
    {
      id:'tagore', name:'Rabindranath Tagore', short:'R. Tagore', born:1861, died:1941,
      intro:'Tagore translated a selection of his Bengali poems into English for Gitanjali. He received the Nobel Prize in Literature in 1913.',
      works:[
        work(1912, 'Gitanjali (Song Offerings)', 'Gitanjali', 'Poetry collection', 'English edition'),
        work(1919, 'The Home and the World', 'Home & World', 'Novel', 'English edition')
      ]
    },
    {
      id:'naidu', name:'Sarojini Naidu', short:'S. Naidu', born:1879, died:1949,
      intro:'Naidu used song rhythms and vivid colours to evoke the people and places of India, from bangle sellers to crowded bazaars.',
      works:[
        work(1905, 'The Golden Threshold', 'Threshold', 'Poetry collection'),
        work(1912, 'The Bird of Time', 'Bird of Time', 'Poetry collection'),
        work(1917, 'The Broken Wing', 'Broken Wing', 'Poetry collection')
      ]
    }
  ] },
  { name:'Freedom Years', lead:'narayan', notes:'indian-english-freedom-years', writers:[
    {
      id:'anand', name:'Mulk Raj Anand', short:'M. R. Anand', born:1905, died:2004,
      intro:'Anand wrote about people pushed to the edges of society by caste and poverty. Untouchable follows a single day in a young sweeper’s life.',
      works:[
        work(1935, 'Untouchable', '', 'Novel'),
        work(1936, 'Coolie', '', 'Novel'),
        work(1937, 'Two Leaves and a Bud', 'Two Leaves', 'Novel')
      ]
    },
    {
      id:'narayan', name:'R. K. Narayan', short:'R. K. Narayan', born:1906, died:2001,
      intro:'Narayan created Malgudi, a fictional South Indian town. Its schools, streets and railway station link stories of ordinary life.',
      works:[
        work(1935, 'Swami and Friends', 'Swami', 'Novel'),
        work(1937, 'The Bachelor of Arts', 'Bachelor', 'Novel'),
        work(1943, 'Malgudi Days', '', 'Short stories'),
        work(1958, 'The Guide', '', 'Novel')
      ]
    },
    {
      id:'raja-rao', name:'Raja Rao', short:'Raja Rao', born:1908, died:2006,
      intro:'In Kanthapura an elderly woman tells how the freedom movement reached her village. Her voice gives the English prose the rhythm of an oral story.',
      works:[
        work(1938, 'Kanthapura', '', 'Novel'),
        work(1960, 'The Serpent and the Rope', 'Serpent & Rope', 'Novel')
      ]
    }
  ] },
  { name:'After Independence', label:'Independence', lead:'ezekiel', notes:'indian-english-independence-era', writers:[
    {
      id:'ezekiel', name:'Nissim Ezekiel', short:'N. Ezekiel', born:1924, died:2004,
      intro:'Ezekiel wrote about city life, belonging and the search for precise words. His poems often turn a quietly ironic eye on the speaker himself.',
      works:[
        work(1952, 'A Time to Change', 'Time to Change', 'Poetry collection'),
        work(1965, 'The Exact Name', 'Exact Name', 'Poetry collection')
      ]
    },
    {
      id:'kamala', name:'Kamala Das', short:'K. Das', born:1934, died:2009,
      intro:'Das wrote in English and Malayalam. She brought an intimate voice to poems about love, identity and the expectations placed on women.',
      works:[
        work(1965, 'Summer in Calcutta', 'Summer', 'Poetry collection'),
        work(1976, 'My Story', '', 'Autobiography', 'English edition')
      ]
    },
    {
      id:'karnad', name:'Girish Karnad', short:'G. Karnad', born:1938, died:2019,
      intro:'Karnad drew on history and folk tales to ask questions about power and identity. The first two dates here are for his Kannada plays.',
      works:[
        work(1964, 'Tughlaq', '', 'Kannada play'),
        work(1971, 'Hayavadana', '', 'Kannada play'),
        work(1990, 'Naga-Mandala', '', 'Play', 'English edition')
      ]
    }
  ] },
  { name:'Late Twentieth Century', label:'Late 20th', lead:'rushdie', notes:'indian-english-late-twentieth', writers:[
    {
      id:'rushdie', name:'Salman Rushdie', short:'S. Rushdie', born:1947,
      intro:'In Midnight’s Children, a narrator born at the moment of Indian independence tries to tell his life story alongside the history of the nation.',
      works:[
        work(1981, 'Midnight’s Children', 'Midnight’s', 'Novel'),
        work(1983, 'Shame', '', 'Novel'),
        work(1988, 'The Satanic Verses', 'Satanic Verses', 'Novel')
      ]
    },
    {
      id:'ghosh', name:'Amitav Ghosh', short:'A. Ghosh', born:1956,
      intro:'Ghosh follows people and stories across borders. Family memories connect distant places in The Shadow Lines.',
      works:[
        work(1986, 'The Circle of Reason', 'The Circle', 'Novel'),
        work(1988, 'The Shadow Lines', 'Shadow Lines', 'Novel'),
        work(2004, 'The Hungry Tide', 'Hungry Tide', 'Novel')
      ]
    },
    {
      id:'thayil', name:'Jeet Thayil', short:'J. Thayil', born:1959, notes:null,
      intro:'Thayil moved from performance poetry to fiction. His first novel, Narcopolis, follows the changing life of Bombay.',
      works:[
        work(1997, 'Apocalypso', '', 'Poetry collection'),
        work(2012, 'Narcopolis', '', 'Novel'),
        work(2017, 'The Book of Chocolate Saints', 'Chocolate Saints', 'Novel')
      ]
    }
  ] },
  { name:'Contemporary Fiction', label:'Contemporary', lead:'arundhati', writers:[
    {
      id:'arundhati', name:'Arundhati Roy', short:'A. Roy', born:1961, notes:'indian-english-late-twentieth',
      intro:'Roy’s first novel moves between childhood and adulthood in Kerala. Twenty years separate her first two novels.',
      works:[
        work(1997, 'The God of Small Things', 'Small Things', 'Novel'),
        work(2017, 'The Ministry of Utmost Happiness', 'The Ministry', 'Novel')
      ]
    },
    {
      id:'desai', name:'Kiran Desai', short:'K. Desai', born:1971,
      intro:'Desai’s first novel follows a man who takes refuge in a tree. The Inheritance of Loss connects a Himalayan town with immigrant life in New York.',
      works:[
        work(1998, 'Hullabaloo in the Guava Orchard', 'Hullabaloo', 'Novel'),
        work(2006, 'The Inheritance of Loss', 'Inheritance', 'Novel')
      ]
    },
    {
      id:'adiga', name:'Aravind Adiga', short:'A. Adiga', born:1974,
      intro:'Adiga explores money and ambition in a changing India. A driver tells his own story in letters in The White Tiger.',
      works:[
        work(2008, 'The White Tiger', 'White Tiger', 'Novel'),
        work(2011, 'Last Man in Tower', 'Last Man', 'Novel'),
        work(2016, 'Selection Day', '', 'Novel')
      ]
    }
  ] }
];

// A missing death year marks a living writer. Keep posthumous publications
// on the timeline without assigning the author an age after death.
export const lifeEnd = author => author.died ?? new Date().getFullYear();
export const lifespan = author =>
  (author.circa ? 'c. ' : '') + author.born + ' – ' + (author.after ? 'after ' : '') + (author.died ?? 'present');

// These are reading routes, not claims about citizenship. Notes are optional.
// A writer with notes:null has no matching section in the period article.
export const galaxies = [
  {id:'british', name:'British', ages:british, tint:'161,150,255', core:'255,212,169',
    hues:['255,183,88','255,111,140','255,208,106','83,212,255','187,141,255','97,245,195','255,152,112']},
  {id:'american', name:'American', ages:american, tint:'70,208,255', core:'174,255,241',
    hues:['112,226,248','149,154,255','245,160,91','70,226,191','235,112,168','92,185,255']},
  {id:'indian', name:'Indian', ages:indian, tint:'255,138,91', core:'255,225,139',
    hues:['251,151,78','246,201,85','252,118,137','113,235,177','174,133,255','255,143,78']}
];
export const writers = galaxies.flatMap(g => g.ages.flatMap(age => age.writers));
