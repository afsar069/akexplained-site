// Approved Play Store home, 2026-12-05. These are existing destinations;
// the website and the separately installed PWA keep their current homepage.
module.exports = {
  exams: [
    { name: 'NET / JRF', href: '/exams/net/', icon: 'school', tone: 'blue' },
    { name: 'UP PGT', href: '/exams/pgt/up-pgt/', icon: 'book', tone: 'peach' },
    { name: 'State PSC', href: '/exams/state-psc/', icon: 'building-bank', tone: 'sage' },
    { name: 'MA / BA', href: '/exams/ma-ba/', icon: 'book-2', tone: 'lilac' }
  ],
  practice: [
    { name: 'MCQs', href: '/quizzes/mcq/', icon: 'clipboard-check', tone: 'teal' },
    { name: 'PYQs', href: '/quizzes/pyq/', icon: 'file-time', tone: 'sage' },
    { name: 'Mock Tests', href: '/quizzes/mock-tests/', icon: 'stopwatch', tone: 'blue' }
  ],
  literature: [
    { name: 'British Literature', href: '/english-literature/', icon: 'feather', tone: 'teal' },
    { name: 'American Literature', href: '/english-literature/#american-literature', icon: 'books', tone: 'blue' },
    { name: 'Indian English Literature', href: '/english-literature/#indian-english-literature', icon: 'writing', tone: 'peach' },
    { name: 'Literary Criticism', href: '/literary-criticism/', icon: 'file-search', tone: 'sage' },
    { name: 'Cultural Studies', href: '/literary-criticism/#cultural-studies', icon: 'users-group', tone: 'lilac' },
    { name: 'World Literature', href: '/world-literature/', icon: 'world', tone: 'gold' }
  ]
};
