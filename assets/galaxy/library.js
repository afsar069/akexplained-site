// Selected births mark the stops, not boundaries between movements.
// Within each system the first date controls the orbit. See docs/literary-galaxies.md.
const work = (year, title, short, genre, event = 'Published', date = String(year), notes) =>
  ({ year, title, short: short || title, genre, event, date, notes });

// Birth order within the reading route. Where a birth is unknown, the
// dated text or activity places a writer, without assigning a birth or age.
const british = [
  { name: 'Old English', label: 'Old English', lead: 'bede', writers: [
    {
      id: 'aldhelm', name: 'Aldhelm', short: 'Aldhelm', born: 639, died: 709, circa: true,
      notes: 'old-english', intro: 'Aldhelm wrote in Latin. His riddles turn ordinary objects into speakers.',
      works: [
        work(null, 'De virginitate', 'On Virginity', 'Latin prose', '', 'Date uncertain')
      ]
    },
    {
      id: 'bede', name: 'Bede', short: 'Bede', born: 673, died: 735, circa: true,
      notes: 'old-english', intro: 'Bede tells the story of Cædmon and preserves an account of his first song.',
      works: [
        work(731, 'Ecclesiastical History of the English People', 'History', 'History')
      ]
    },
    {
      id: 'caedmon', name: 'Cædmon', short: 'Cædmon', born: null, periodText: 'Late 7th century',
      notes: 'old-english', intro: 'Bede tells how a herdsman learned to sing about creation. His birth year is unknown.',
      works: [
        work(null, 'Cædmon’s Hymn', 'Hymn', 'Poem', '', 'Date uncertain')
      ]
    },
    {
      id: 'cynewulf', name: 'Cynewulf', short: 'Cynewulf', born: null, periodText: 'Possibly 9th century',
      notes: 'old-english', intro: 'Cynewulf worked a runic signature into his poems. Their precise dates and order are uncertain.',
      works: [
        work(null, 'Elene', null, 'Poem', '', 'Date uncertain'),
        work(null, 'Juliana', null, 'Poem', '', 'Date uncertain'),
        work(null, 'Christ II', null, 'Poem', '', 'Date uncertain')
      ]
    },
    {
      id: 'alfred', name: 'Alfred the Great', short: 'Alfred', born: 849, died: 899,
      notes: 'old-english', intro: 'Alfred promoted translations into English. The exact role he played in individual works is debated.',
      works: [
        work(null, 'Pastoral Care', null, 'Translation', '', 'Date uncertain')
      ]
    },
    {
      id: 'aelfric', name: 'Ælfric of Eynsham', short: 'Ælfric', born: 955, died: 1010, circa: true, endCirca: true,
      notes: 'old-english', intro: 'Ælfric wrote sermons in English and a grammar to help students learn Latin.',
      works: [
        work(990, 'Catholic Homilies', 'Homilies', 'Sermons', 'First series', 'c. 990')
      ]
    }
  ] },
  { name: 'Anglo-Norman', label: 'Norman', lead: 'marie', writers: [
    {
      id: 'monmouth', name: 'Geoffrey of Monmouth', short: 'Geoffrey', born: null, periodText: '1138–40',
      notes: null, intro: 'Geoffrey wrote in Latin. Wace later retold this account of Britain’s kings in French.',
      works: [
        work(1138, 'History of the Kings of Britain', 'Kings of Britain', 'Chronicle', 'Written', 'c. 1138–40')
      ]
    },
    {
      id: 'wace', name: 'Wace', short: 'Wace', born: null, periodText: '1155',
      notes: null, intro: 'Wace retold Geoffrey of Monmouth’s history in French and described Arthur’s Round Table.',
      works: [
        work(1155, 'Roman de Brut', 'Brut', 'Verse chronicle', 'Completed')
      ]
    },
    {
      id: 'marie', name: 'Marie de France', short: 'Marie de France', born: null, periodText: 'Late 12th century',
      notes: null, intro: 'Marie wrote short narrative poems in French. Her identity and dates remain uncertain.',
      works: [
        work(null, 'Lais', null, 'Verse tales', '', 'Date uncertain')
      ]
    }
  ] },
  { name: 'Middle English', label: 'Middle English', lead: 'chaucer', writers: [
    {
      id: 'layamon', name: 'Layamon', short: 'Layamon', born: null, periodText: 'c. 1200',
      notes: 'middle-english', intro: 'Layamon drew on Wace to retell the history of Britain in English verse.',
      works: [
        work(null, 'Brut', null, 'Verse chronicle', '', 'Date uncertain')
      ]
    },
    {
      id: 'orm', name: 'Orm', short: 'Orm', born: null, periodText: 'c. 1200',
      notes: 'middle-english', intro: 'Orm explained Gospel readings in English verse using a distinctive spelling system.',
      works: [
        work(null, 'Ormulum', null, 'Religious verse', '', 'Date uncertain')
      ]
    },
    {
      id: 'gower', name: 'John Gower', short: 'J. Gower', born: 1330, died: 1408, circa: true,
      notes: 'middle-english', intro: 'Gower wrote a major poem in each of three languages. Follow his orbits from French to Latin to English.',
      works: [
        work(1376, 'Mirour de l’Omme', 'Mirour', 'French poem', 'Written', 'c. 1376–78'),
        work(1379, 'Vox Clamantis', 'Vox Clamantis', 'Latin poem', 'Written', 'c. 1379–81'),
        work(1390, 'Confessio Amantis', 'Confessio', 'English poem', 'Written', 'c. 1390')
      ]
    },
    {
      id: 'langland', name: 'William Langland', short: 'W. Langland', born: 1330, died: 1386, circa: true, endCirca: true,
      notes: 'middle-english', intro: 'The dreamer Will searches for the meaning of a good life. The poem survives in several versions.',
      works: [
        work(1360, 'Piers Plowman', null, 'Dream vision', 'Early version', '1360s')
      ]
    },
    {
      id: 'julian', name: 'Julian of Norwich', short: 'Julian', born: 1342, died: 1416, after: true, circa: true,
      notes: 'middle-english', intro: 'Julian described sixteen visions she experienced in 1373. Her account survives in two versions. The exact dates of writing are uncertain.',
      works: [
        work(1385, 'Revelations of Divine Love (Short Text)', 'Short Text', 'Spiritual prose', 'Possibly written', 'mid-1380s'),
        work(1393, 'Revelations of Divine Love (Long Text)', 'Long Text', 'Spiritual prose', 'Revision began', '1393 or later')
      ]
    },
    {
      id: 'chaucer', name: 'Geoffrey Chaucer', short: 'G. Chaucer', born: 1343, died: 1400, circa: true,
      notes: 'middle-english', intro: 'Chaucer gave the pilgrims in The Canterbury Tales very different voices. Their journey holds their stories together.',
      works: [
        work(1368, 'The Book of the Duchess', 'The Duchess', 'Dream vision', 'Written', 'c. 1368–72'),
        work(1382, 'Troilus and Criseyde', 'Troilus', 'Narrative poem', 'Written', 'c. 1382–86'),
        work(1387, 'The Canterbury Tales', 'Canterbury Tales', 'Frame narrative', 'Begun', 'c. 1387–92')
      ]
    },
    {
      id: 'hoccleve', name: 'Thomas Hoccleve', short: 'T. Hoccleve', born: 1368, died: 1426, circa: true,
      notes: 'middle-english', intro: 'Hoccleve addresses a future king in a poem about how a ruler should live.',
      works: [
        work(1411, 'The Regement of Princes', 'Regement', 'Verse', 'Written', '1411–12')
      ]
    },
    {
      id: 'lydgate', name: 'John Lydgate', short: 'J. Lydgate', born: 1370, died: 1450, circa: true,
      notes: 'middle-english', intro: 'This monk and admirer of Chaucer retold the story of the Trojan War.',
      works: [
        work(1412, 'Troy Book', null, 'Poem', 'Begun', '1412')
      ]
    },
    {
      id: 'kempe', name: 'Margery Kempe', short: 'M. Kempe', born: 1373, died: 1438, circa: true, after: true,
      notes: 'middle-english', intro: 'Kempe dictated an account of her religious experiences and journeys.',
      works: [
        work(1430, 'The Book of Margery Kempe', 'Her Book', 'Autobiography', 'Dictated', '1430s')
      ]
    },
    {
      id: 'caxton', name: 'William Caxton', short: 'W. Caxton', born: 1422, died: 1491, circa: true,
      notes: 'middle-english', intro: 'Caxton translated a French history of Troy and later set up a printing press at Westminster.',
      works: [
        work(1473, 'Recuyell of the Historyes of Troye', 'Recuyell', 'Translation', 'Printed', 'c. 1473–74')
      ]
    }
  ] },
  { name: 'Tudor Renaissance', label: 'Tudor', lead: 'more', writers: [
    {
      id: 'skelton', name: 'John Skelton', short: 'J. Skelton', born: 1460, died: 1529, circa: true,
      notes: 'renaissance', intro: 'Skelton used short lines and quick chains of rhymes to sharpen his satire.',
      works: [
        work(1522, 'Colin Clout', null, 'Satire', 'Written', 'c. 1522')
      ]
    },
    {
      id: 'malory', name: 'Thomas Malory', short: 'T. Malory', born: null, periodText: 'c. 1470',
      notes: 'middle-english', intro: 'Malory brought Arthurian tales together in English prose. Caxton printed the work in 1485.',
      works: [
        work(1470, 'Le Morte d’Arthur', 'Morte d’Arthur', 'Prose romance', 'Completed', 'c. 1470')
      ]
    },
    {
      id: 'more', name: 'Thomas More', short: 'T. More', born: 1478, died: 1535,
      notes: 'renaissance', intro: 'More asks what makes a just society through the account of an imaginary island.',
      works: [
        work(1516, 'Utopia', null, 'Latin prose')
      ]
    },
    {
      id: 'tyndale', name: 'William Tyndale', short: 'W. Tyndale', born: 1494, died: 1536, circa: true,
      notes: 'renaissance', intro: 'Tyndale translated the New Testament from Greek into English.',
      works: [
        work(1526, 'The New Testament', 'New Testament', 'Translation')
      ]
    },
    {
      id: 'wyatt', name: 'Thomas Wyatt', short: 'T. Wyatt', born: 1503, died: 1542,
      notes: 'renaissance', intro: 'Wyatt adapted Italian verse forms for the English court. This lyric appeared in Tottel’s Miscellany.',
      works: [
        work(1557, 'They Flee from Me', null, 'Lyric', 'Printed posthumously')
      ]
    },
    {
      id: 'surrey', name: 'Henry Howard, Earl of Surrey', short: 'Surrey', born: 1517, died: 1547, circa: true,
      notes: 'renaissance', intro: 'Surrey developed the English sonnet and used blank verse to translate Virgil.',
      works: [
        work(1557, 'Sonnets in Tottel’s Miscellany', 'Sonnets', 'Sonnets', 'Printed posthumously')
      ]
    }
  ] },
  { name: 'Elizabethan Age', label: 'Elizabethan', lead: 'shakespeare', writers: [
    {
      id: 'spenser', name: 'Edmund Spenser', short: 'E. Spenser', born: 1552, died: 1599, circa: true,
      notes: 'renaissance', intro: 'Spenser built a cycle of twelve pastoral poems around the months of the year.',
      works: [
        work(1579, 'The Shepheardes Calender', 'Calender', 'Pastoral'),
        work(1590, 'The Faerie Queene', 'Faerie Queene', 'Epic', 'First three books'),
        work(1595, 'Amoretti', null, 'Sonnets')
      ]
    },
    {
      id: 'sidney', name: 'Philip Sidney', short: 'P. Sidney', born: 1554, died: 1586,
      notes: 'renaissance', intro: 'Sidney wrote a sonnet sequence and defended poetry against attacks on its moral value.',
      works: [
        work(1582, 'Astrophil and Stella', 'Astrophil', 'Sonnets', 'Written', 'c. 1582'),
        work(1595, 'The Defence of Poesy', 'Defence', 'Criticism', 'Printed posthumously')
      ]
    },
    {
      id: 'lyly', name: 'John Lyly', short: 'J. Lyly', born: 1554, died: 1606, circa: true,
      notes: 'renaissance', intro: 'Lyly’s balanced phrases and elaborate comparisons gave the style called euphuism its name.',
      works: [
        work(1578, 'Euphues: The Anatomy of Wit', 'Euphues', 'Prose fiction')
      ]
    },
    {
      id: 'kyd', name: 'Thomas Kyd', short: 'T. Kyd', born: 1558, died: 1594,
      notes: 'renaissance', intro: 'Kyd put a play inside a play to stage a father’s revenge.',
      works: [
        work(1592, 'The Spanish Tragedy', 'Spanish Tragedy', 'Revenge tragedy', 'Printed')
      ]
    },
    {
      id: 'greene', name: 'Robert Greene', short: 'R. Greene', born: 1558, died: 1592,
      notes: 'renaissance', intro: 'Greene wrote plays and prose tales. Pandosto supplied a story for Shakespeare’s The Winter’s Tale.',
      works: [
        work(1588, 'Pandosto', null, 'Prose romance')
      ]
    },
    {
      id: 'bacon', name: 'Francis Bacon', short: 'F. Bacon', born: 1561, died: 1626,
      notes: 'renaissance', intro: 'Bacon compressed observations about public and private life into short essays.',
      works: [
        work(1597, 'Essays', null, 'Essays'),
        work(1605, 'The Advancement of Learning', 'Learning', 'Prose'),
        work(1620, 'Novum Organum', null, 'Philosophy')
      ]
    },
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
      id: 'marlowe', name: 'Christopher Marlowe', short: 'C. Marlowe', born: 1564, died: 1593,
      notes: 'renaissance', intro: 'Marlowe gave blank verse a forceful voice on the Elizabethan stage.',
      works: [
        work(1587, 'Tamburlaine the Great', 'Tamburlaine', 'Drama', 'Staged', 'c. 1587'),
        work(1604, 'Doctor Faustus', 'Faustus', 'Tragedy', 'Printed posthumously')
      ]
    },
    {
      id: 'nashe', name: 'Thomas Nashe', short: 'T. Nashe', born: 1567, died: 1601, endCirca: true,
      notes: 'renaissance', intro: 'Nashe follows a young traveller through a series of European adventures.',
      works: [
        work(1594, 'The Unfortunate Traveller', 'Traveller', 'Prose fiction')
      ]
    },
    {
      id: 'lanyer', name: 'Aemilia Lanyer', short: 'A. Lanyer', born: 1569, died: 1645,
      notes: 'jacobean-and-caroline-age', intro: 'Lanyer retold the Passion of Christ and addressed her volume to women.',
      works: [
        work(1611, 'Salve Deus Rex Judaeorum', 'Salve Deus', 'Poetry')
      ]
    }
  ] },
  { name: 'Jacobean & Caroline', label: 'Jacobean', lead: 'milton', writers: [
    {
      id: 'john-donne', name: 'John Donne', short: 'J. Donne', born: 1572, died: 1631,
      notes: 'jacobean-and-caroline-age', intro: 'A central figure in metaphysical poetry, Donne also wrote sermons and meditations on illness and death.',
      works: [
        work(1610, 'Pseudo-Martyr', '', 'Prose'),
        work(1611, 'An Anatomy of the World', 'Anatomy', 'Poem'),
        work(1624, 'Devotions upon Emergent Occasions', 'Devotions', 'Meditations')
      ]
    },
    {
      id: 'jonson', name: 'Ben Jonson', short: 'Ben Jonson', born: 1572, died: 1637,
      notes: 'jacobean-and-caroline-age', intro: 'Jonson’s comedies show how greed makes people easy targets for a trick.',
      works: [
        work(1598, 'Every Man in His Humour', 'Every Man', 'Comedy', 'Staged'),
        work(1606, 'Volpone', null, 'Comedy', 'Staged'),
        work(1610, 'The Alchemist', 'Alchemist', 'Comedy', 'Staged')
      ]
    },
    {
      id: 'burton', name: 'Robert Burton', short: 'R. Burton', born: 1577, died: 1640,
      notes: 'jacobean-and-caroline-age', intro: 'Burton drew on medicine, philosophy and literature to investigate melancholy.',
      works: [
        work(1621, 'The Anatomy of Melancholy', 'Melancholy', 'Prose')
      ]
    },
    {
      id: 'fletcher', name: 'John Fletcher', short: 'J. Fletcher', born: 1579, died: 1625,
      notes: 'jacobean-and-caroline-age', intro: 'Fletcher collaborated with Francis Beaumont and later with William Shakespeare.',
      works: [
        work(1619, 'The Maid’s Tragedy', 'Maid’s Tragedy', 'Tragedy', 'Printed')
      ]
    },
    {
      id: 'webster', name: 'John Webster', short: 'J. Webster', born: 1580, died: 1634, circa: true, endCirca: true,
      notes: 'jacobean-and-caroline-age', intro: 'Webster’s tragedies explore violence and corruption in Italian courts.',
      works: [
        work(1612, 'The White Devil', 'White Devil', 'Tragedy'),
        work(1614, 'The Duchess of Malfi', 'Malfi', 'Tragedy', 'Staged', 'c. 1614')
      ]
    },
    {
      id: 'middleton', name: 'Thomas Middleton', short: 'T. Middleton', born: 1580, died: 1627,
      notes: 'jacobean-and-caroline-age', intro: 'Middleton wrote The Changeling with William Rowley.',
      works: [
        work(1622, 'The Changeling', 'Changeling', 'Tragedy', 'Staged')
      ]
    },
    {
      id: 'beaumont', name: 'Francis Beaumont', short: 'F. Beaumont', born: 1584, died: 1616,
      notes: 'jacobean-and-caroline-age', intro: 'Beaumont wrote this tragedy in collaboration with John Fletcher.',
      works: [
        work(1619, 'The Maid’s Tragedy', 'Maid’s Tragedy', 'Tragedy', 'Printed posthumously')
      ]
    },
    {
      id: 'ford', name: 'John Ford', short: 'J. Ford', born: 1586, died: 1640, circa: true, endCirca: true,
      notes: 'jacobean-and-caroline-age', intro: 'Ford explored forbidden desire in a tragedy set in Parma.',
      works: [
        work(1633, '’Tis Pity She’s a Whore', '’Tis Pity', 'Tragedy', 'Printed')
      ]
    },
    {
      id: 'wroth', name: 'Mary Wroth', short: 'M. Wroth', born: 1587, died: 1651, circa: true, endCirca: true,
      notes: 'jacobean-and-caroline-age', intro: 'Wroth explored relationships at court through a long prose romance.',
      works: [
        work(1621, 'The Countess of Montgomery’s Urania', 'Urania', 'Prose romance')
      ]
    },
    {
      id: 'hobbes', name: 'Thomas Hobbes', short: 'T. Hobbes', born: 1588, died: 1679,
      notes: 'jacobean-and-caroline-age', intro: 'Hobbes asked why people give authority to a government.',
      works: [
        work(1651, 'Leviathan', null, 'Philosophy')
      ]
    },
    {
      id: 'herrick', name: 'Robert Herrick', short: 'R. Herrick', born: 1591, died: 1674,
      notes: 'jacobean-and-caroline-age', intro: 'Herrick often turns flowers and the passing seasons into reminders of time.',
      works: [
        work(1648, 'Hesperides', null, 'Poetry')
      ]
    },
    {
      id: 'herbert', name: 'George Herbert', short: 'G. Herbert', born: 1593, died: 1633,
      notes: 'jacobean-and-caroline-age', intro: 'Herbert used the shape of a poem on the page to express religious experience.',
      works: [
        work(1633, 'The Temple', null, 'Poetry', 'Published posthumously')
      ]
    },
    {
      id: 'browne', name: 'Thomas Browne', short: 'T. Browne', born: 1605, died: 1682,
      notes: 'jacobean-and-caroline-age', intro: 'The discovery of burial urns led Browne to reflect on memory and death.',
      works: [
        work(1658, 'Hydriotaphia, Urn-Burial', 'Urn-Burial', 'Essay')
      ]
    },
    {
      id: 'milton', name: 'John Milton', short: 'J. Milton', born: 1608, died: 1674,
      notes: 'jacobean-and-caroline-age', intro: 'Milton wrote poetry as well as political prose. His epic Paradise Lost appeared after the Restoration.',
      works: [
        work(1637, 'Lycidas', '', 'Pastoral elegy', 'Written'),
        work(1644, 'Areopagitica', '', 'Prose'),
        work(1667, 'Paradise Lost', '', 'Epic', 'Published', '1667', 'restoration-age')
      ]
    },
    {
      id: 'crashaw', name: 'Richard Crashaw', short: 'R. Crashaw', born: 1613, died: 1649, circa: true,
      notes: 'jacobean-and-caroline-age', intro: 'Crashaw wrote devotional poetry rich in sensory imagery.',
      works: [
        work(1646, 'Steps to the Temple', 'Steps', 'Poetry')
      ]
    },
    {
      id: 'lovelace', name: 'Richard Lovelace', short: 'R. Lovelace', born: 1617, died: 1657,
      notes: 'jacobean-and-caroline-age', intro: 'Lovelace contrasts physical imprisonment with freedom of the mind.',
      works: [
        work(1642, 'To Althea, from Prison', 'To Althea', 'Lyric', 'Written')
      ]
    },
    {
      id: 'vaughan', name: 'Henry Vaughan', short: 'H. Vaughan', born: 1621, died: 1695,
      notes: 'jacobean-and-caroline-age', intro: 'Vaughan’s religious poems often find signs of a spiritual world in nature.',
      works: [
        work(1650, 'Silex Scintillans', 'Silex', 'Poetry')
      ]
    },
    {
      id: 'marvell', name: 'Andrew Marvell', short: 'A. Marvell', born: 1621, died: 1678,
      notes: 'jacobean-and-caroline-age', intro: 'Marvell wrote lyrics as well as political satire. His collected poems appeared after his death.',
      works: [
        work(1681, 'Miscellaneous Poems', 'Poems', 'Poetry', 'Printed posthumously')
      ]
    }
  ] },
  { name: 'Restoration & Early Prose', label: 'Restoration', lead: 'dryden', writers: [
    {
      id: 'bunyan', name: 'John Bunyan', short: 'J. Bunyan', born: 1628, died: 1688,
      notes: 'restoration-age', intro: 'Bunyan turned spiritual trials into a journey through an imagined landscape.',
      works: [
        work(1666, 'Grace Abounding', null, 'Autobiography'),
        work(1678, 'The Pilgrim’s Progress', 'Pilgrim’s Progress', 'Allegory', 'First part')
      ]
    },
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
      id: 'locke', name: 'John Locke', short: 'J. Locke', born: 1632, died: 1704,
      notes: 'restoration-age', intro: 'Locke explored how experience shapes knowledge.',
      works: [
        work(1690, 'An Essay Concerning Human Understanding', 'Human Understanding', 'Philosophy', 'Title page dated')
      ]
    },
    {
      id: 'pepys', name: 'Samuel Pepys', short: 'S. Pepys', born: 1633, died: 1703,
      notes: 'restoration-age', intro: 'Pepys recorded London life during the plague and the Great Fire.',
      works: [
        work(1660, 'Diary', null, 'Diary', 'Written', '1660–69')
      ]
    },
    {
      id: 'behn', name: 'Aphra Behn', short: 'A. Behn', born: 1640, died: 1689,
      notes: 'restoration-age', intro: 'Behn earned a living by writing for the theatre and for readers of prose fiction.',
      works: [
        work(1677, 'The Rover', null, 'Comedy', 'Staged'),
        work(1688, 'Oroonoko', null, 'Prose fiction')
      ]
    },
    {
      id: 'wycherley', name: 'William Wycherley', short: 'W. Wycherley', born: 1641, died: 1715,
      notes: 'restoration-age', intro: 'Wycherley used comedy to expose the gap between public manners and private behaviour.',
      works: [
        work(1675, 'The Country Wife', 'Country Wife', 'Comedy', 'Staged'),
        work(1676, 'The Plain Dealer', 'Plain Dealer', 'Comedy', 'Staged')
      ]
    },
    {
      id: 'otway', name: 'Thomas Otway', short: 'T. Otway', born: 1652, died: 1685,
      notes: 'restoration-age', intro: 'Otway brought personal loyalty and political conspiracy together on stage.',
      works: [
        work(1680, 'The Orphan', 'Orphan', 'Tragedy', 'Staged'),
        work(1682, 'Venice Preserv’d', 'Venice', 'Tragedy', 'Staged')
      ]
    },
    {
      id: 'defoe', name: 'Daniel Defoe', short: 'D. Defoe', born: 1660, died: 1731, circa: true,
      notes: 'augustan-age', intro: 'Defoe used everyday detail to give fictional accounts the feel of eyewitness reports.',
      works: [
        work(1719, 'Robinson Crusoe', 'Crusoe', 'Novel'),
        work(1722, 'Moll Flanders', null, 'Novel'),
        work(1722, 'A Journal of the Plague Year', 'Plague Year', 'Prose fiction')
      ]
    },
    {
      id: 'swift', name: 'Jonathan Swift', short: 'J. Swift', born: 1667, died: 1745,
      notes: 'augustan-age', intro: 'Swift made invented voyages and seemingly reasonable proposals into sharp political satire.',
      works: [
        work(1726, 'Gulliver’s Travels', 'Gulliver', 'Satire'),
        work(1729, 'A Modest Proposal', 'Modest Proposal', 'Satire')
      ]
    },
    {
      id: 'congreve', name: 'William Congreve', short: 'W. Congreve', born: 1670, died: 1729,
      notes: 'restoration-age', intro: 'Congreve’s comedies turn courtship into a contest of wit.',
      works: [
        work(1695, 'Love for Love', null, 'Comedy', 'Staged'),
        work(1700, 'The Way of the World', 'Way of the World', 'Comedy', 'Staged')
      ]
    }
  ] },
  { name: 'Augustan Age', label: 'Augustan', lead: 'pope', writers: [
    {
      id: 'addison', name: 'Joseph Addison', short: 'J. Addison', born: 1672, died: 1719,
      notes: 'augustan-age', intro: 'Addison worked with Richard Steele on The Spectator.',
      works: [
        work(1711, 'The Spectator essays', 'Spectator', 'Essays', 'Begun'),
        work(1713, 'Cato', null, 'Tragedy', 'Staged')
      ]
    },
    {
      id: 'steele', name: 'Richard Steele', short: 'R. Steele', born: 1672, died: 1729,
      notes: 'augustan-age', intro: 'Steele brought observations of social life to both periodical essays and the stage.',
      works: [
        work(1709, 'The Tatler', 'Tatler', 'Periodical', 'Founded'),
        work(1722, 'The Conscious Lovers', 'Conscious Lovers', 'Comedy', 'Staged')
      ]
    },
    {
      id: 'gay', name: 'John Gay', short: 'J. Gay', born: 1685, died: 1732,
      notes: 'augustan-age', intro: 'Gay used popular songs to satirise politics and fashionable opera.',
      works: [
        work(1716, 'Trivia', null, 'Poetry'),
        work(1728, 'The Beggar’s Opera', 'Beggar’s Opera', 'Ballad opera', 'Staged')
      ]
    },
    {
      id: 'pope', name: 'Alexander Pope', short: 'A. Pope', born: 1688, died: 1744,
      notes: 'augustan-age', intro: 'Pope used the heroic couplet for criticism, satire and philosophy. The Rape of the Lock turns a social quarrel into a mock epic.',
      works: [
        work(1711, 'An Essay on Criticism', 'On Criticism', 'Verse essay'),
        work(1712, 'The Rape of the Lock', 'The Lock', 'Mock epic', 'First published'),
        work(1728, 'The Dunciad', '', 'Verse satire'),
        work(1733, 'An Essay on Man', 'Essay on Man', 'Philosophical poem', 'Published', '1733–34')
      ]
    },
    {
      id: 'richardson', name: 'Samuel Richardson', short: 'S. Richardson', born: 1689, died: 1761,
      notes: 'augustan-age', intro: 'Richardson built his novels from letters that reveal different versions of events.',
      works: [
        work(1740, 'Pamela', null, 'Novel'),
        work(1747, 'Clarissa', null, 'Novel', 'Published', '1747–48')
      ]
    },
    {
      id: 'thomson', name: 'James Thomson', short: 'J. Thomson', born: 1700, died: 1748,
      notes: 'augustan-age', intro: 'Thomson organised a long descriptive poem around the changing year.',
      works: [
        work(1726, 'The Seasons', null, 'Poetry', 'Published', '1726–30')
      ]
    },
    {
      id: 'fielding', name: 'Henry Fielding', short: 'H. Fielding', born: 1707, died: 1754,
      notes: 'augustan-age', intro: 'Fielding answered Richardson’s Pamela with a parody and developed his own comic novels.',
      works: [
        work(1741, 'Shamela', null, 'Parody'),
        work(1742, 'Joseph Andrews', null, 'Novel'),
        work(1749, 'Tom Jones', null, 'Novel')
      ]
    }
  ] },
  { name: 'Age of Johnson', label: 'Johnson', lead: 'johnson', writers: [
    {
      id: 'johnson', name: 'Samuel Johnson', short: 'S. Johnson', born: 1709, died: 1784,
      notes: 'augustan-age', intro: 'Johnson illustrated word meanings with quotations from English writers.',
      works: [
        work(1755, 'A Dictionary of the English Language', 'Dictionary', 'Dictionary'),
        work(1765, 'Preface to Shakespeare', 'Preface', 'Criticism'),
        work(1779, 'Lives of the Poets', 'Lives', 'Biography', 'Published', '1779–81')
      ]
    },
    {
      id: 'sterne', name: 'Laurence Sterne', short: 'L. Sterne', born: 1713, died: 1768,
      notes: 'augustan-age', intro: 'Sterne repeatedly interrupts his narrator’s life story with digressions.',
      works: [
        work(1759, 'Tristram Shandy', 'Shandy', 'Novel', 'Published', '1759–67'),
        work(1768, 'A Sentimental Journey', 'Sentimental Journey', 'Novel')
      ]
    },
    {
      id: 'gray', name: 'Thomas Gray', short: 'T. Gray', born: 1716, died: 1771,
      notes: 'augustan-age', intro: 'Gray’s Elegy turns from a quiet churchyard to the lives of ordinary people whose talents went unrecognised.',
      works: [
        work(1747, 'Ode on a Distant Prospect of Eton College', 'Eton Ode', 'Ode'),
        work(1751, 'Elegy Written in a Country Churchyard', 'Elegy', 'Elegy'),
        work(1757, 'The Bard', '', 'Pindaric ode')
      ]
    },
    {
      id: 'walpole', name: 'Horace Walpole', short: 'H. Walpole', born: 1717, died: 1797,
      notes: 'augustan-age', intro: 'Walpole brought supernatural events into the setting of a medieval castle.',
      works: [
        work(1764, 'The Castle of Otranto', 'Otranto', 'Gothic novel')
      ]
    },
    {
      id: 'smollett', name: 'Tobias Smollett', short: 'T. Smollett', born: 1721, died: 1771,
      notes: 'augustan-age', intro: 'Smollett used travel and misadventure to satirise British society.',
      works: [
        work(1748, 'The Adventures of Roderick Random', 'Roderick Random', 'Novel'),
        work(1771, 'The Expedition of Humphry Clinker', 'Humphry Clinker', 'Novel')
      ]
    },
    {
      id: 'goldsmith', name: 'Oliver Goldsmith', short: 'O. Goldsmith', born: 1728, died: 1774,
      notes: 'augustan-age', intro: 'Goldsmith wrote fiction, poetry and stage comedy about social manners.',
      works: [
        work(1766, 'The Vicar of Wakefield', 'Wakefield', 'Novel'),
        work(1770, 'The Deserted Village', 'Village', 'Poem'),
        work(1773, 'She Stoops to Conquer', 'She Stoops', 'Comedy', 'Staged')
      ]
    },
    {
      id: 'burke', name: 'Edmund Burke', short: 'E. Burke', born: 1729, died: 1797,
      notes: 'augustan-age', intro: 'Burke distinguished the experience of the sublime from the experience of beauty.',
      works: [
        work(1757, 'A Philosophical Enquiry into the Origin of Our Ideas of the Sublime and Beautiful', 'Sublime', 'Philosophy'),
        work(1790, 'Reflections on the Revolution in France', 'Reflections', 'Political prose')
      ]
    },
    {
      id: 'cowper', name: 'William Cowper', short: 'W. Cowper', born: 1731, died: 1800,
      notes: 'augustan-age', intro: 'Cowper used blank verse to follow the thoughts prompted by daily life.',
      works: [
        work(1785, 'The Task', null, 'Poem')
      ]
    },
    {
      id: 'boswell', name: 'James Boswell', short: 'J. Boswell', born: 1740, died: 1795,
      notes: 'augustan-age', intro: 'Boswell preserved conversations with Samuel Johnson in his biography.',
      works: [
        work(1791, 'The Life of Samuel Johnson', 'Life of Johnson', 'Biography')
      ]
    },
    {
      id: 'sheridan', name: 'Richard Brinsley Sheridan', short: 'R. Sheridan', born: 1751, died: 1816,
      notes: 'augustan-age', intro: 'Sheridan used gossip and verbal mistakes to expose social pretensions.',
      works: [
        work(1775, 'The Rivals', 'Rivals', 'Comedy', 'Staged'),
        work(1777, 'The School for Scandal', 'Scandal', 'Comedy', 'Staged')
      ]
    },
    {
      id: 'burney', name: 'Frances Burney', short: 'F. Burney', born: 1752, died: 1840,
      notes: 'augustan-age', intro: 'A young woman describes her entry into fashionable society in letters.',
      works: [
        work(1778, 'Evelina', null, 'Novel')
      ]
    }
  ] },
  { name: 'Romantic', label: 'Romantic', lead: 'wordsworth', writers: [
    {
      id: 'blake', name: 'William Blake', short: 'W. Blake', born: 1757, died: 1827,
      notes: 'romantic-age', intro: 'Blake paired poems and pictures to show contrasting ways of seeing the world.',
      works: [
        work(1789, 'Songs of Innocence', 'Innocence', 'Poetry'),
        work(1794, 'Songs of Experience', 'Experience', 'Poetry')
      ]
    },
    {
      id: 'burns', name: 'Robert Burns', short: 'R. Burns', born: 1759, died: 1796,
      notes: 'augustan-age', intro: 'Burns brought Scots speech and song into print.',
      works: [
        work(1786, 'Poems, Chiefly in the Scottish Dialect', 'Scottish Poems', 'Poetry')
      ]
    },
    {
      id: 'wollstonecraft', name: 'Mary Wollstonecraft', short: 'Wollstonecraft', born: 1759, died: 1797,
      notes: 'augustan-age', intro: 'Wollstonecraft argued that women should have access to a serious education.',
      works: [
        work(1792, 'A Vindication of the Rights of Woman', 'Vindication', 'Political prose')
      ]
    },
    {
      id: 'radcliffe', name: 'Ann Radcliffe', short: 'A. Radcliffe', born: 1764, died: 1823,
      notes: 'augustan-age', intro: 'Radcliffe used landscape and suspense to make apparently supernatural events feel possible.',
      works: [
        work(1794, 'The Mysteries of Udolpho', 'Udolpho', 'Gothic novel')
      ]
    },
    {
      id: 'wordsworth', name: 'William Wordsworth', short: 'W. Wordsworth', born: 1770, died: 1850,
      notes: 'romantic-age', intro: 'Wordsworth published Lyrical Ballads with Samuel Taylor Coleridge. In The Prelude he traced the growth of his own mind.',
      works: [
        work(1798, 'Lyrical Ballads', '', 'Poetry with S. T. Coleridge'),
        work(1807, 'Poems, in Two Volumes', 'Poems', 'Poetry collection'),
        work(1814, 'The Excursion', '', 'Long poem'),
        work(1850, 'The Prelude', '', 'Autobiographical poem', 'Published posthumously')
      ]
    },
    {
      id: 'scott', name: 'Walter Scott', short: 'W. Scott', born: 1771, died: 1832,
      notes: 'romantic-age', intro: 'Scott moved from verse romances to historical novels.',
      works: [
        work(1808, 'Marmion', null, 'Narrative poem'),
        work(1814, 'Waverley', null, 'Novel'),
        work(1819, 'Ivanhoe', null, 'Novel')
      ]
    },
    {
      id: 'coleridge', name: 'Samuel Taylor Coleridge', short: 'S. Coleridge', born: 1772, died: 1834,
      notes: 'romantic-age', intro: 'Coleridge contributed a supernatural sea voyage to Lyrical Ballads.',
      works: [
        work(1798, 'The Rime of the Ancient Mariner', 'Mariner', 'Poem'),
        work(1816, 'Kubla Khan', null, 'Poem'),
        work(1817, 'Biographia Literaria', 'Biographia', 'Criticism')
      ]
    },
    {
      id: 'southey', name: 'Robert Southey', short: 'R. Southey', born: 1774, died: 1843,
      notes: 'romantic-age', intro: 'Southey wrote narrative poetry as well as prose biographies.',
      works: [
        work(1801, 'Thalaba the Destroyer', 'Thalaba', 'Poem'),
        work(1813, 'Life of Nelson', 'Nelson', 'Biography')
      ]
    },
    {
      id: 'jane-austen', name: 'Jane Austen', short: 'J. Austen', born: 1775, died: 1817,
      notes: 'romantic-age', intro: 'Austen used irony to examine courtship, money and social rank in the English countryside.',
      works: [
        work(1811, 'Sense and Sensibility', 'Sense', 'Novel'),
        work(1813, 'Pride and Prejudice', 'Pride', 'Novel'),
        work(1815, 'Emma', '', 'Novel')
      ]
    },
    {
      id: 'lamb', name: 'Charles Lamb', short: 'C. Lamb', born: 1775, died: 1834,
      notes: 'romantic-age', intro: 'Charles and his sister Mary retold Shakespeare’s plays for young readers.',
      works: [
        work(1807, 'Tales from Shakespear', 'Tales', 'Retellings'),
        work(1823, 'Essays of Elia', 'Elia', 'Essays')
      ]
    },
    {
      id: 'hazlitt', name: 'William Hazlitt', short: 'W. Hazlitt', born: 1778, died: 1830,
      notes: 'romantic-age', intro: 'Hazlitt brought the personal voice of the essay into literary criticism.',
      works: [
        work(1817, 'Characters of Shakespear’s Plays', 'Characters', 'Criticism'),
        work(1821, 'Table-Talk', null, 'Essays', 'Published', '1821–22')
      ]
    },
    {
      id: 'quincey', name: 'Thomas De Quincey', short: 'De Quincey', born: 1785, died: 1859,
      notes: 'romantic-age', intro: 'De Quincey wrote about addiction, dreams and memory.',
      works: [
        work(1821, 'Confessions of an English Opium-Eater', 'Confessions', 'Autobiography', 'Serialised')
      ]
    },
    {
      id: 'byron', name: 'Lord Byron', short: 'Lord Byron', born: 1788, died: 1824,
      notes: 'romantic-age', intro: 'Byron’s restless travellers helped shape the idea of the Byronic hero.',
      works: [
        work(1812, 'Childe Harold’s Pilgrimage', 'Childe Harold', 'Poem', 'Published', '1812–18'),
        work(1817, 'Manfred', null, 'Dramatic poem'),
        work(1819, 'Don Juan', null, 'Satire', 'Published', '1819–24')
      ]
    },
    {
      id: 'shelley', name: 'Percy Bysshe Shelley', short: 'P. B. Shelley', born: 1792, died: 1822,
      notes: 'romantic-age', intro: 'Shelley wrote about freedom and resistance to tyranny. He mourned John Keats in Adonais.',
      works: [
        work(1813, 'Queen Mab', '', 'Poem'),
        work(1820, 'Prometheus Unbound', 'Prometheus', 'Lyrical drama'),
        work(1821, 'Adonais', '', 'Elegy')
      ]
    },
    {
      id: 'clare', name: 'John Clare', short: 'J. Clare', born: 1793, died: 1864,
      notes: 'romantic-age', intro: 'Clare recorded changes in the countryside through local speech and close observation.',
      works: [
        work(1820, 'Poems Descriptive of Rural Life and Scenery', 'Rural Life', 'Poetry'),
        work(1827, 'The Shepherd’s Calendar', 'Calendar', 'Poetry')
      ]
    },
    {
      id: 'hemans', name: 'Felicia Hemans', short: 'F. Hemans', born: 1793, died: 1835,
      notes: 'romantic-age', intro: 'Hemans retold stories of women drawn from history and legend.',
      works: [
        work(1828, 'Records of Woman', 'Records', 'Poetry')
      ]
    },
    {
      id: 'keats', name: 'John Keats', short: 'Keats', born: 1795, died: 1821,
      notes: 'romantic-age', intro: 'Keats explored beauty and the passing of time. His last collection brought several of his great odes together.',
      works: [
        work(1817, 'Poems', '', 'Poetry collection'),
        work(1818, 'Endymion', '', 'Narrative poem'),
        work(1820, 'Lamia, Isabella, The Eve of St. Agnes, and Other Poems', 'Lamia et al.', 'Poetry collection')
      ]
    },
    {
      id: 'carlyle', name: 'Thomas Carlyle', short: 'T. Carlyle', born: 1795, died: 1881,
      notes: 'victorian-age', intro: 'Carlyle compared medieval life with industrial society.',
      works: [
        work(1833, 'Sartor Resartus', 'Sartor', 'Prose', 'Serialised', '1833–34'),
        work(1843, 'Past and Present', null, 'Essays')
      ]
    },
    {
      id: 'mary-shelley', name: 'Mary Shelley', short: 'Mary Shelley', born: 1797, died: 1851,
      notes: 'romantic-age', intro: 'Shelley asked what responsibility a creator bears for a life brought into the world.',
      works: [
        work(1818, 'Frankenstein', null, 'Novel'),
        work(1826, 'The Last Man', 'Last Man', 'Novel')
      ]
    }
  ] },
  { name: 'Victorian', label: 'Victorian', lead: 'dickens', writers: [
    {
      id: 'ebb', name: 'Elizabeth Barrett Browning', short: 'E. B. Browning', born: 1806, died: 1861,
      notes: 'victorian-age', intro: 'Aurora Leigh follows a woman who wants to become a poet.',
      works: [
        work(1850, 'Sonnets from the Portuguese', 'Sonnets', 'Sonnets'),
        work(1856, 'Aurora Leigh', null, 'Verse novel')
      ]
    },
    {
      id: 'tennyson', name: 'Alfred, Lord Tennyson', short: 'Tennyson', born: 1809, died: 1892,
      notes: 'victorian-age', intro: 'Tennyson explored grief in In Memoriam and retold Arthurian legends in verse.',
      works: [
        work(1850, 'In Memoriam A.H.H.', 'In Memoriam', 'Elegy'),
        work(1859, 'Idylls of the King', 'Idylls', 'Poetry', 'Published', '1859–85')
      ]
    },
    {
      id: 'gaskell', name: 'Elizabeth Gaskell', short: 'E. Gaskell', born: 1810, died: 1865,
      notes: 'victorian-age', intro: 'Gaskell wrote about both industrial conflict and small-town life.',
      works: [
        work(1848, 'Mary Barton', null, 'Novel'),
        work(1851, 'Cranford', null, 'Novel', 'Serialised', '1851–53'),
        work(1854, 'North and South', null, 'Novel', 'Serialised', '1854–55')
      ]
    },
    {
      id: 'thackeray', name: 'William Makepeace Thackeray', short: 'W. Thackeray', born: 1811, died: 1863,
      notes: 'victorian-age', intro: 'Vanity Fair follows social ambition through a changing world of money and rank.',
      works: [
        work(1847, 'Vanity Fair', null, 'Novel', 'Serialised', '1847–48')
      ]
    },
    {
      id: 'dickens', name: 'Charles Dickens', short: 'C. Dickens', born: 1812, died: 1870,
      notes: 'victorian-age', intro: 'Many of Dickens’s novels first reached readers in instalments. His stories show how poverty and class shaped daily life.',
      works: [
        work(1837, 'Oliver Twist', '', 'Novel', 'Serialised', '1837–39'),
        work(1849, 'David Copperfield', 'Copperfield', 'Novel', 'Serialised', '1849–50'),
        work(1852, 'Bleak House', '', 'Novel', 'Serialised', '1852–53'),
        work(1860, 'Great Expectations', 'Expectations', 'Novel', 'Serialised', '1860–61')
      ]
    },
    {
      id: 'browning', name: 'Robert Browning', short: 'R. Browning', born: 1812, died: 1889,
      notes: 'victorian-age', intro: 'Browning’s speakers reveal more about themselves than they intend.',
      works: [
        work(1842, 'Dramatic Lyrics', 'Lyrics', 'Poetry'),
        work(1868, 'The Ring and the Book', 'The Ring', 'Verse narrative', 'Published', '1868–69')
      ]
    },
    {
      id: 'trollope', name: 'Anthony Trollope', short: 'A. Trollope', born: 1815, died: 1882,
      notes: 'victorian-age', intro: 'Trollope turned rivalries in a cathedral town into social comedy.',
      works: [
        work(1857, 'Barchester Towers', 'Barchester', 'Novel')
      ]
    },
    {
      id: 'charlotte', name: 'Charlotte Brontë', short: 'C. Brontë', born: 1816, died: 1855,
      notes: 'victorian-age', intro: 'Brontë used first-person narration to explore women’s work, independence and love.',
      works: [
        work(1847, 'Jane Eyre', null, 'Novel'),
        work(1853, 'Villette', null, 'Novel')
      ]
    },
    {
      id: 'emily', name: 'Emily Brontë', short: 'E. Brontë', born: 1818, died: 1848,
      notes: 'victorian-age', intro: 'The story of two families on the Yorkshire moors reaches us through several narrators.',
      works: [
        work(1847, 'Wuthering Heights', null, 'Novel')
      ]
    },
    {
      id: 'george-eliot', name: 'George Eliot', short: 'G. Eliot', born: 1819, died: 1880,
      notes: 'victorian-age', intro: 'Mary Ann Evans published her novels as George Eliot. Middlemarch follows the intersecting lives of people in a provincial town.',
      works: [
        work(1859, 'Adam Bede', '', 'Novel'),
        work(1871, 'Middlemarch', '', 'Novel', 'Published in parts', '1871–72')
      ]
    },
    {
      id: 'ruskin', name: 'John Ruskin', short: 'J. Ruskin', born: 1819, died: 1900,
      notes: 'victorian-age', intro: 'Ruskin connected questions about art with the conditions of work and society.',
      works: [
        work(1843, 'Modern Painters', 'Painters', 'Art criticism', 'First volume'),
        work(1860, 'Unto This Last', null, 'Essays', 'Serialised')
      ]
    },
    {
      id: 'anne', name: 'Anne Brontë', short: 'A. Brontë', born: 1820, died: 1849,
      notes: 'victorian-age', intro: 'A diary reveals why a woman has arrived in a new community with her son.',
      works: [
        work(1848, 'The Tenant of Wildfell Hall', 'Wildfell Hall', 'Novel')
      ]
    },
    {
      id: 'arnold', name: 'Matthew Arnold', short: 'M. Arnold', born: 1822, died: 1888,
      notes: 'victorian-age', intro: 'Arnold wrote about religious doubt in verse and the purpose of culture in prose.',
      works: [
        work(1867, 'Dover Beach', null, 'Poem'),
        work(1869, 'Culture and Anarchy', 'Culture', 'Criticism')
      ]
    },
    {
      id: 'collins', name: 'Wilkie Collins', short: 'W. Collins', born: 1824, died: 1889,
      notes: 'victorian-age', intro: 'Collins built mysteries by letting different witnesses tell parts of the story.',
      works: [
        work(1859, 'The Woman in White', 'Woman in White', 'Novel', 'Serialised', '1859–60'),
        work(1868, 'The Moonstone', 'Moonstone', 'Novel')
      ]
    },
    {
      id: 'dgr', name: 'Dante Gabriel Rossetti', short: 'D. G. Rossetti', born: 1828, died: 1882,
      notes: 'victorian-age', intro: 'Rossetti worked as a painter and a poet in the Pre-Raphaelite movement.',
      works: [
        work(1870, 'Poems', null, 'Poetry')
      ]
    },
    {
      id: 'rossetti', name: 'Christina Rossetti', short: 'C. Rossetti', born: 1830, died: 1894,
      notes: 'victorian-age', intro: 'The title poem tells of two sisters and the temptation of forbidden fruit.',
      works: [
        work(1862, 'Goblin Market and Other Poems', 'Goblin Market', 'Poetry')
      ]
    },
    {
      id: 'carroll', name: 'Lewis Carroll', short: 'L. Carroll', born: 1832, died: 1898,
      notes: 'victorian-age', intro: 'Charles Dodgson published his stories of Alice under the name Lewis Carroll.',
      works: [
        work(1865, 'Alice’s Adventures in Wonderland', 'Wonderland', 'Fantasy')
      ]
    },
    {
      id: 'swinburne', name: 'Algernon Charles Swinburne', short: 'A. Swinburne', born: 1837, died: 1909,
      notes: 'victorian-age', intro: 'Swinburne experimented with repeated sounds and elaborate verse rhythms.',
      works: [
        work(1866, 'Poems and Ballads', 'Ballads', 'Poetry')
      ]
    }
  ] },
  { name: 'Late Victorian', label: 'Late Victorian', lead: 'thomas-hardy', writers: [
    {
      id: 'thomas-hardy', name: 'Thomas Hardy', short: 'T. Hardy', born: 1840, died: 1928,
      notes: 'victorian-age', intro: 'Hardy set much of his fiction in Wessex. After Jude the Obscure he turned his attention to poetry.',
      works: [
        work(1891, 'Tess of the d’Urbervilles', 'Tess', 'Novel'),
        work(1895, 'Jude the Obscure', 'Jude', 'Novel'),
        work(1898, 'Wessex Poems', '', 'Poetry collection')
      ]
    },
    {
      id: 'hopkins', name: 'Gerard Manley Hopkins', short: 'G. Hopkins', born: 1844, died: 1889,
      notes: 'victorian-age', intro: 'Hopkins used a pattern of stressed syllables that he called sprung rhythm.',
      works: [
        work(1875, 'The Wreck of the Deutschland', 'The Wreck', 'Poem', 'Written', '1875–76'),
        work(1918, 'Poems of Gerard Manley Hopkins', 'Poems', 'Poetry', 'Published posthumously')
      ]
    },
    {
      id: 'stoker', name: 'Bram Stoker', short: 'B. Stoker', born: 1847, died: 1912,
      notes: 'victorian-age', intro: 'Letters, diaries and newspaper reports tell the story of Dracula.',
      works: [
        work(1897, 'Dracula', null, 'Gothic novel')
      ]
    },
    {
      id: 'stevenson', name: 'Robert Louis Stevenson', short: 'R. Stevenson', born: 1850, died: 1894,
      notes: 'victorian-age', intro: 'Stevenson explored the divided self through a mystery set in London.',
      works: [
        work(1886, 'Strange Case of Dr Jekyll and Mr Hyde', 'Jekyll and Hyde', 'Novella')
      ]
    },
    {
      id: 'oscar-wilde', name: 'Oscar Wilde', short: 'O. Wilde', born: 1854, died: 1900,
      notes: 'victorian-age', intro: 'Wilde wrote a novel about beauty and corruption and comedies that make fun of social conventions.',
      works: [
        work(1890, 'The Picture of Dorian Gray', 'Dorian Gray', 'Novel', 'First published'),
        work(1895, 'The Importance of Being Earnest', 'Earnest', 'Comedy', 'First performed')
      ]
    },
    {
      id: 'shaw', name: 'George Bernard Shaw', short: 'G. Shaw', born: 1856, died: 1950,
      notes: 'modern-age', intro: 'Shaw made arguments about class, language and society part of the drama.',
      works: [
        work(1903, 'Man and Superman', 'Superman', 'Drama'),
        work(1913, 'Pygmalion', null, 'Comedy', 'Staged'),
        work(1923, 'Saint Joan', null, 'Drama', 'Staged')
      ]
    },
    {
      id: 'conrad', name: 'Joseph Conrad', short: 'J. Conrad', born: 1857, died: 1924,
      notes: 'modern-age', intro: 'Conrad wrote in English about political conflict and divided loyalties.',
      works: [
        work(1904, 'Nostromo', null, 'Novel'),
        work(1907, 'The Secret Agent', 'Secret Agent', 'Novel'),
        work(1911, 'Under Western Eyes', 'Western Eyes', 'Novel')
      ]
    },
    {
      id: 'doyle', name: 'Arthur Conan Doyle', short: 'Conan Doyle', born: 1859, died: 1930,
      notes: 'victorian-age', intro: 'This novel introduces Sherlock Holmes and Dr Watson.',
      works: [
        work(1887, 'A Study in Scarlet', 'Scarlet', 'Detective novel')
      ]
    }
  ] },
  { name: 'Modern', label: 'Modern', lead: 'virginia-woolf', writers: [
    {
      id: 'yeats', name: 'W. B. Yeats', short: 'W. B. Yeats', born: 1865, died: 1939,
      notes: 'modern-age', intro: 'Yeats drew on Irish legend and history as well as his own changing beliefs.',
      works: [
        work(1919, 'The Wild Swans at Coole', 'Wild Swans', 'Poetry', 'Expanded edition'),
        work(1925, 'A Vision', null, 'Prose'),
        work(1928, 'The Tower', null, 'Poetry')
      ]
    },
    {
      id: 'kipling', name: 'Rudyard Kipling', short: 'R. Kipling', born: 1865, died: 1936,
      notes: 'victorian-age', intro: 'Kipling wrote stories, poetry and novels shaped by the British Empire.',
      works: [
        work(1888, 'Plain Tales from the Hills', 'Plain Tales', 'Stories'),
        work(1894, 'The Jungle Book', 'Jungle Book', 'Stories'),
        work(1901, 'Kim', null, 'Novel')
      ]
    },
    {
      id: 'wells', name: 'H. G. Wells', short: 'H. G. Wells', born: 1866, died: 1946,
      notes: 'modern-age', intro: 'Wells imagined distant futures and wrote about class in his own time.',
      works: [
        work(1895, 'The Time Machine', 'Time Machine', 'Science fiction'),
        work(1905, 'Kipps', null, 'Novel'),
        work(1909, 'Tono-Bungay', null, 'Novel')
      ]
    },
    {
      id: 'galsworthy', name: 'John Galsworthy', short: 'J. Galsworthy', born: 1867, died: 1933,
      notes: 'modern-age', intro: 'Galsworthy traced the changing fortunes of a wealthy family.',
      works: [
        work(1906, 'The Man of Property', 'Property', 'Novel'),
        work(1922, 'The Forsyte Saga', 'Forsyte Saga', 'Novel cycle', 'Collected')
      ]
    },
    {
      id: 'synge', name: 'J. M. Synge', short: 'J. Synge', born: 1871, died: 1909,
      notes: 'modern-age', intro: 'Synge drew on the speech of rural Ireland in his plays.',
      works: [
        work(1904, 'Riders to the Sea', 'Riders', 'Drama', 'Staged'),
        work(1907, 'The Playboy of the Western World', 'Playboy', 'Drama', 'Staged')
      ]
    },
    {
      id: 'forster', name: 'E. M. Forster', short: 'E. Forster', born: 1879, died: 1970,
      notes: 'modern-age', intro: 'Forster explored the limits of friendship across class and colonial divisions.',
      works: [
        work(1910, 'Howards End', null, 'Novel'),
        work(1924, 'A Passage to India', 'Passage to India', 'Novel'),
        work(1927, 'Aspects of the Novel', 'Aspects', 'Criticism')
      ]
    },
    {
      id: 'virginia-woolf', name: 'Virginia Woolf', short: 'V. Woolf', born: 1882, died: 1941,
      notes: 'modern-age', intro: 'Woolf followed thoughts and memories as they passed through the minds of her characters. Mrs Dalloway takes place in a single day.',
      works: [
        work(1925, 'Mrs Dalloway', '', 'Novel'),
        work(1927, 'To the Lighthouse', 'Lighthouse', 'Novel'),
        work(1928, 'Orlando', '', 'Novel'),
        work(1931, 'The Waves', '', 'Novel')
      ]
    },
    {
      id: 'james-joyce', name: 'James Joyce', short: 'J. Joyce', born: 1882, died: 1941,
      notes: 'modern-age', intro: 'Joyce returned to Dublin in his writing. In Ulysses he used the journeys of Homer’s Odyssey to shape a day in the city.',
      works: [
        work(1914, 'Dubliners', '', 'Short stories'),
        work(1922, 'Ulysses', '', 'Novel'),
        work(1939, 'Finnegans Wake', 'Finnegans Wake', 'Novel')
      ]
    },
    {
      id: 'lawrence', name: 'D. H. Lawrence', short: 'D. Lawrence', born: 1885, died: 1930,
      notes: 'modern-age', intro: 'Lawrence explored family relationships and the effects of industrial life.',
      works: [
        work(1913, 'Sons and Lovers', null, 'Novel'),
        work(1915, 'The Rainbow', 'Rainbow', 'Novel'),
        work(1920, 'Women in Love', null, 'Novel')
      ]
    },
    {
      id: 'sassoon', name: 'Siegfried Sassoon', short: 'S. Sassoon', born: 1886, died: 1967,
      notes: 'modern-age', intro: 'Sassoon wrote satirical war poems and later drew on his own experiences in fiction.',
      works: [
        work(1918, 'Counter-Attack and Other Poems', 'Counter-Attack', 'Poetry'),
        work(1928, 'Memoirs of a Fox-Hunting Man', 'Memoirs', 'Novel')
      ]
    },
    {
      id: 'ts-eliot', name: 'T. S. Eliot', short: 'T. S. Eliot', born: 1888, died: 1965,
      notes: 'modern-age', intro: 'A poet, critic and dramatist, Eliot brought fragments of different languages and voices together in The Waste Land.',
      works: [
        work(1917, 'Prufrock and Other Observations', 'Prufrock', 'Poetry collection'),
        work(1922, 'The Waste Land', '', 'Poem'),
        work(1925, 'The Hollow Men', 'Hollow Men', 'Poem')
      ]
    },
    {
      id: 'mansfield', name: 'Katherine Mansfield', short: 'K. Mansfield', born: 1888, died: 1923,
      notes: 'modern-age', intro: 'Mansfield used small moments to reveal sudden changes in perception.',
      works: [
        work(1920, 'Bliss and Other Stories', 'Bliss', 'Stories'),
        work(1922, 'The Garden Party and Other Stories', 'Garden Party', 'Stories')
      ]
    },
    {
      id: 'rhys', name: 'Jean Rhys', short: 'J. Rhys', born: 1890, died: 1979,
      notes: 'contemporary-age', intro: 'Rhys revisited Jane Eyre from the perspective of Rochester’s first wife.',
      works: [
        work(1966, 'Wide Sargasso Sea', 'Sargasso Sea', 'Novel')
      ]
    },
    {
      id: 'tolkien', name: 'J. R. R. Tolkien', short: 'Tolkien', born: 1892, died: 1973,
      notes: null, intro: 'Tolkien drew on his study of languages and medieval literature to create Middle-earth.',
      works: [
        work(1937, 'The Hobbit', null, 'Fantasy'),
        work(1954, 'The Lord of the Rings', 'Lord of the Rings', 'Fantasy', 'Published', '1954–55')
      ]
    },
    {
      id: 'owen', name: 'Wilfred Owen', short: 'W. Owen', born: 1893, died: 1918,
      notes: 'modern-age', intro: 'Owen wrote about the experience of soldiers in the First World War.',
      works: [
        work(1920, 'Poems', null, 'Poetry', 'Published posthumously')
      ]
    },
    {
      id: 'huxley', name: 'Aldous Huxley', short: 'A. Huxley', born: 1894, died: 1963,
      notes: 'modern-age', intro: 'Huxley imagined a society that uses pleasure and conditioning to control its citizens.',
      works: [
        work(1921, 'Crome Yellow', null, 'Novel'),
        work(1932, 'Brave New World', null, 'Dystopian novel')
      ]
    },
    {
      id: 'priestley', name: 'J. B. Priestley', short: 'J. Priestley', born: 1894, died: 1984,
      notes: 'modern-age', intro: 'Priestley used dramatic experiments with time to explore responsibility.',
      works: [
        work(1937, 'Time and the Conways', 'Time', 'Drama', 'Staged'),
        work(1945, 'An Inspector Calls', 'Inspector', 'Drama', 'Staged')
      ]
    },
    {
      id: 'lewis', name: 'C. S. Lewis', short: 'C. S. Lewis', born: 1898, died: 1963,
      notes: null, intro: 'Lewis used a journey through a wardrobe to take readers into Narnia.',
      works: [
        work(1950, 'The Lion, the Witch and the Wardrobe', 'The Wardrobe', 'Fantasy')
      ]
    }
  ] },
  { name: 'Twentieth Century', label: '20th century', lead: 'orwell', writers: [
    {
      id:'orwell', name:'George Orwell', short:'G. Orwell', born:1903, died:1950,
      notes: 'contemporary-age', intro:'In a farmyard fable and a novel of constant surveillance, Orwell asked how those in power can change what people believe.',
      works:[
        work(1945, 'Animal Farm', '', 'Political fable'),
        work(1949, 'Nineteen Eighty-Four', '1984', 'Dystopian novel')
      ]
    },
    {
      id: 'waugh', name: 'Evelyn Waugh', short: 'E. Waugh', born: 1903, died: 1966,
      notes: 'modern-age', intro: 'Waugh used dark comedy to expose the habits of the English upper classes.',
      works: [
        work(1928, 'Decline and Fall', null, 'Novel'),
        work(1934, 'A Handful of Dust', 'Handful of Dust', 'Novel')
      ]
    },
    {
      id: 'greene-graham', name: 'Graham Greene', short: 'G. Greene', born: 1904, died: 1991,
      notes: 'modern-age', intro: 'Greene used the suspense of a thriller to explore questions of faith and guilt.',
      works: [
        work(1938, 'Brighton Rock', null, 'Novel'),
        work(1940, 'The Power and the Glory', 'Power and Glory', 'Novel')
      ]
    },
    {
      id: 'beckett', name: 'Samuel Beckett', short: 'S. Beckett', born: 1906, died: 1989,
      notes: 'contemporary-age', intro: 'Two men wait beside a tree for someone who never arrives.',
      works: [
        work(1953, 'Waiting for Godot', 'Godot', 'Drama', 'First staged in French')
      ]
    },
    {
      id: 'auden', name: 'W. H. Auden', short: 'W. H. Auden', born: 1907, died: 1973,
      notes: 'modern-age', intro: 'Auden moved between public events and private experience in his poems of the 1930s.',
      works: [
        work(1930, 'Poems', null, 'Poetry'),
        work(1932, 'The Orators', 'Orators', 'Poetry'),
        work(1936, 'Look, Stranger!', null, 'Poetry')
      ]
    },
    {
      id: 'golding', name: 'William Golding', short: 'W. Golding', born: 1911, died: 1993,
      notes: 'contemporary-age', intro: 'A group of stranded schoolboys tries to govern itself on an island.',
      works: [
        work(1954, 'Lord of the Flies', null, 'Novel')
      ]
    },
    {
      id: 'thomas', name: 'Dylan Thomas', short: 'D. Thomas', born: 1914, died: 1953,
      notes: 'modern-age', intro: 'Thomas drew on the sounds and rhythms of speech in his poetry.',
      works: [
        work(1934, '18 Poems', null, 'Poetry'),
        work(1936, 'Twenty-five Poems', '25 Poems', 'Poetry')
      ]
    },
    {
      id:'penelope', name:'Penelope Fitzgerald', short:'P. Fitzgerald', born:1916, died:2000, notes:null,
      intro:'Fitzgerald found stories in small communities. In Offshore, her neighbours live on houseboats on the Thames.',
      works:[
        work(1978, 'The Bookshop', '', 'Novel'),
        work(1979, 'Offshore', '', 'Novel')
      ]
    }
  ] },
  { name: 'Postwar', label: 'Postwar', lead: 'lessing', writers: [
    {
      id: 'burgess', name: 'Anthony Burgess', short: 'A. Burgess', born: 1917, died: 1993,
      notes: 'contemporary-age', intro: 'Burgess gave his narrator an invented slang to tell a story about violence and free will.',
      works: [
        work(1962, 'A Clockwork Orange', 'Clockwork Orange', 'Novel')
      ]
    },
    {
      id: 'spark', name: 'Muriel Spark', short: 'M. Spark', born: 1918, died: 2006,
      notes: 'contemporary-age', intro: 'Spark moves between schooldays and later life to show a teacher’s influence on her pupils.',
      works: [
        work(1961, 'The Prime of Miss Jean Brodie', 'Jean Brodie', 'Novel')
      ]
    },
    {
      id:'lessing', name:'Doris Lessing', short:'D. Lessing', born:1919, died:2013,
      notes: 'contemporary-age', intro:'In The Golden Notebook, a writer keeps different parts of her life in notebooks of different colours.',
      works:[
        work(1950, 'The Grass Is Singing', 'The Grass', 'Novel'),
        work(1962, 'The Golden Notebook', 'Golden Notebook', 'Novel')
      ]
    },
    {
      id: 'murdoch', name: 'Iris Murdoch', short: 'I. Murdoch', born: 1919, died: 1999,
      notes: 'contemporary-age', intro: 'Murdoch brought philosophical questions into comic fiction.',
      works: [
        work(1954, 'Under the Net', null, 'Novel')
      ]
    },
    {
      id: 'larkin', name: 'Philip Larkin', short: 'P. Larkin', born: 1922, died: 1985,
      notes: 'contemporary-age', intro: 'Larkin’s poems turn ordinary scenes into reflections on time and loss.',
      works: [
        work(1955, 'The Less Deceived', 'Less Deceived', 'Poetry'),
        work(1964, 'The Whitsun Weddings', 'Whitsun', 'Poetry'),
        work(1974, 'High Windows', null, 'Poetry')
      ]
    },
    {
      id: 'amis', name: 'Kingsley Amis', short: 'K. Amis', born: 1922, died: 1995,
      notes: 'contemporary-age', intro: 'Amis used a young lecturer’s troubles to satirise university life.',
      works: [
        work(1954, 'Lucky Jim', null, 'Novel')
      ]
    },
    {
      id: 'fowles', name: 'John Fowles', short: 'J. Fowles', born: 1926, died: 2005,
      notes: 'contemporary-age', intro: 'Fowles invites readers to consider more than one ending to a Victorian love story.',
      works: [
        work(1969, 'The French Lieutenant’s Woman', 'French Lieutenant', 'Novel')
      ]
    },
    {
      id: 'osborne', name: 'John Osborne', short: 'J. Osborne', born: 1929, died: 1994,
      notes: 'contemporary-age', intro: 'Osborne put postwar frustration and class conflict on the London stage.',
      works: [
        work(1956, 'Look Back in Anger', 'Look Back', 'Drama', 'Staged')
      ]
    },
    {
      id: 'pinter', name: 'Harold Pinter', short: 'H. Pinter', born: 1930, died: 2008,
      notes: 'contemporary-age', intro: 'Pinter made pauses and everyday conversation carry a sense of threat.',
      works: [
        work(1958, 'The Birthday Party', 'Birthday Party', 'Drama', 'Staged')
      ]
    },
    {
      id: 'ted-hughes', name: 'Ted Hughes', short: 'T. Hughes', born: 1930, died: 1998,
      notes: 'contemporary-age', intro: 'Hughes used encounters with animals to explore the force of the natural world.',
      works: [
        work(1957, 'The Hawk in the Rain', 'The Hawk', 'Poetry')
      ]
    },
    {
      id: 'stoppard', name: 'Tom Stoppard', short: 'T. Stoppard', born: 1937, died: 2025,
      notes: 'contemporary-age', intro: 'Stoppard retold Hamlet from the perspective of two minor figures.',
      works: [
        work(1966, 'Rosencrantz and Guildenstern Are Dead', 'Rosencrantz', 'Drama', 'Staged')
      ]
    },
    {
      id: 'churchill', name: 'Caryl Churchill', short: 'C. Churchill', born: 1938,
      notes: 'contemporary-age', intro: 'Churchill brings women from different centuries together at one dinner table.',
      works: [
        work(1982, 'Top Girls', null, 'Drama', 'Staged')
      ]
    },
    {
      id: 'heaney', name: 'Seamus Heaney', short: 'S. Heaney', born: 1939, died: 2013,
      notes: 'contemporary-age', intro: 'Heaney drew on memories of rural life and the history of Ireland.',
      works: [
        work(1966, 'Death of a Naturalist', 'Naturalist', 'Poetry'),
        work(1975, 'North', null, 'Poetry')
      ]
    }
  ] },
  { name: 'Contemporary', label: 'Contemporary', lead: 'ishiguro', writers: [
    {
      id:'carter', name:'Angela Carter', short:'A. Carter', born:1940, died:1992,
      notes: 'contemporary-age', intro:'Carter retold fairy tales from unexpected points of view. A winged circus performer tells her own story in Nights at the Circus.',
      works:[
        work(1979, 'The Bloody Chamber', 'Bloody Chamber', 'Short stories'),
        work(1984, 'Nights at the Circus', 'Nights', 'Novel'),
        work(1991, 'Wise Children', '', 'Novel')
      ]
    },
    {
      id: 'mcewan', name: 'Ian McEwan', short: 'I. McEwan', born: 1948,
      notes: null, intro: 'A novelist looks back at the consequences of an accusation made in childhood.',
      works: [
        work(2001, 'Atonement', null, 'Novel')
      ]
    },
    {
      id: 'mantel', name: 'Hilary Mantel', short: 'H. Mantel', born: 1952, died: 2022,
      notes: 'contemporary-age', intro: 'Mantel retold Tudor history through the eyes of Thomas Cromwell.',
      works: [
        work(2009, 'Wolf Hall', null, 'Novel'),
        work(2012, 'Bring Up the Bodies', null, 'Novel')
      ]
    },
    {
      id: 'ishiguro', name: 'Kazuo Ishiguro', short: 'K. Ishiguro', born: 1954,
      notes: 'contemporary-age', intro: 'A butler recalls his years of service and the choices he made.',
      works: [
        work(1989, 'The Remains of the Day', 'Remains', 'Novel')
      ]
    },
    {
      id: 'duffy', name: 'Carol Ann Duffy', short: 'C. Duffy', born: 1955,
      notes: 'contemporary-age', intro: 'Duffy gives women in familiar myths and stories a chance to speak for themselves.',
      works: [
        work(1999, 'The World’s Wife', 'World’s Wife', 'Poetry')
      ]
    },
    {
      id: 'evaristo', name: 'Bernardine Evaristo', short: 'B. Evaristo', born: 1959,
      notes: 'contemporary-age', intro: 'Evaristo links the stories of twelve people across generations in Britain.',
      works: [
        work(2019, 'Girl, Woman, Other', null, 'Novel')
      ]
    },
    {
      id: 'winterson', name: 'Jeanette Winterson', short: 'J. Winterson', born: 1959,
      notes: null, intro: 'Winterson draws on a religious upbringing to tell a story of growing up and finding a voice.',
      works: [
        work(1985, 'Oranges Are Not the Only Fruit', 'Oranges', 'Novel')
      ]
    },
    {
      id: 'kane', name: 'Sarah Kane', short: 'S. Kane', born: 1971, died: 1999,
      notes: 'contemporary-age', intro: 'Kane brought the violence of war into the setting of a hotel room.',
      works: [
        work(1995, 'Blasted', null, 'Drama', 'Staged')
      ]
    },
    {
      id: 'zadie', name: 'Zadie Smith', short: 'Zadie Smith', born: 1975,
      notes: 'contemporary-age', intro: 'Smith follows the intertwined histories of families in north London.',
      works: [
        work(2000, 'White Teeth', null, 'Novel')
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
export const lifeEnd = author => author.periodText ? null : author.died ?? new Date().getFullYear();
export const lifespan = author =>
  author.periodText ? 'Active · '+author.periodText : (author.circa ? 'c. ' : '') + author.born + ' – ' + (author.after ? 'after ' : author.endCirca ? 'c. ' : '') + (author.died ?? 'present');

// These are reading routes, not claims about citizenship. Notes are optional.
// A writer with notes:null has no matching section in the period article.
// A syllabus period and a birth cohort can overlap. These shortcuts open
// a representative writer without changing the chronology of the route.
const britishSyllabus = [
  ['Anglo-Saxon Period', 'bede'],
  ['Anglo-Norman Period', 'marie'],
  ['Age of Chaucer', 'chaucer'],
  ['Fifteenth Century', 'caxton'],
  ['Renaissance Period', 'spenser'],
  ['Early Tudor Period', 'more'],
  ['Elizabethan Age', 'shakespeare'],
  ['Jacobean Age', 'jonson'],
  ['Caroline Age', 'herbert'],
  ['Commonwealth Period', 'milton'],
  ['Neoclassical Period', 'dryden'],
  ['Restoration Age', 'behn'],
  ['Augustan Age', 'pope'],
  ['Age of Sensibility', 'gray'],
  ['Romantic Period', 'wordsworth'],
  ['Victorian Period', 'dickens'],
  ['Edwardian Period', 'forster'],
  ['Georgian Period', 'owen'],
  ['Modern Period', 'virginia-woolf'],
  ['Postmodern Period', 'carter']
];

export const galaxies = [
  {id:'british', name:'British', ages:british, syllabus:britishSyllabus, tint:'161,150,255', core:'255,212,169',
    hues:['135,192,255','146,226,217','255,183,88','237,144,219','255,111,140','161,150,255','242,157,86','255,208,106','141,225,185','83,212,255','187,141,255','244,172,134','97,245,195','255,152,112','160,184,255','249,190,211']},
  {id:'american', name:'American', ages:american, tint:'70,208,255', core:'174,255,241',
    hues:['112,226,248','149,154,255','245,160,91','70,226,191','235,112,168','92,185,255']},
  {id:'indian', name:'Indian', ages:indian, tint:'255,138,91', core:'255,225,139',
    hues:['251,151,78','246,201,85','252,118,137','113,235,177','174,133,255','255,143,78']}
];
export const writers = galaxies.flatMap(g => g.ages.flatMap(age => age.writers));
