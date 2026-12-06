// Approved Figma home, 2026-12-06. These are existing destinations;
// the website and the separately installed PWA keep their current homepage.
const lessons = require('./videoLessons').videos;

module.exports = {
  exams: [
    { name: 'NET / JRF', href: '/exams/net/', icon: 'exam-net', tone: 'blue' },
    { name: 'UP PGT', href: '/exams/pgt/up-pgt/', icon: 'exam-pgt', tone: 'peach' },
    { name: 'State PSC', href: '/exams/state-psc/', icon: 'exam-state', tone: 'sage' },
    { name: 'MA / BA', href: '/exams/ma-ba/', icon: 'exam-university', tone: 'lilac' }
  ],
  practice: [
    { name: 'Daily Quiz', href: '/quizzes/daily/', icon: 'practice-daily', tone: 'gold' },
    { name: 'MCQs', href: '/quizzes/mcq/', icon: 'practice-mcq', tone: 'teal' },
    { name: 'PYQs', href: '/quizzes/pyq/', icon: 'practice-pyq', tone: 'sage' },
    { name: 'Mock Tests', href: '/quizzes/mock-tests/', icon: 'practice-mock', tone: 'blue' }
  ],
  literature: [
    { name: 'British Literature', href: '/english-literature/', tone: 'teal' },
    { name: 'American Literature', href: '/english-literature/#american-literature', tone: 'blue' },
    { name: 'Indian English Literature', href: '/english-literature/#indian-english-literature', tone: 'peach' },
    { name: 'World Literature', href: '/world-literature/', tone: 'gold' },
    { name: 'Literary Theory', href: '/literary-criticism/#literary-theory', tone: 'lilac' },
    { name: 'Literary Criticism', href: '/literary-criticism/', tone: 'sage' },
    { name: 'Cultural Studies', href: '/literary-criticism/#cultural-studies', tone: 'rose' },
    { name: 'Indian Poetics', href: '/literary-criticism/#indian-poetics', tone: 'coral' },
    { name: 'Key Terms', href: '/literary-criticism/#key-terms', tone: 'slate', wide: true }
  ],
  support: [
    { name: 'Research Support', href: '/research-support/', icon: 'research' },
    { name: 'My Publisher', href: '/publish-with-us/', icon: 'publisher' },
    { name: 'Downloads', href: '/download/', icon: 'downloads' }
  ],
  social: [
    { name: 'YouTube', slug: 'youtube' },
    { name: 'Telegram', slug: 'telegram' },
    { name: 'WhatsApp', slug: 'whatsapp' },
    { name: 'Instagram', slug: 'instagram' }
  ],
  videos: [
    ['D9Smtxac0B4', 'The Rime of the Ancient Mariner', 'mariner'],
    ['sQ-PS8MT7cI', 'The Solitary Reaper', 'solitary-reaper'],
    ['95rzAsRpbEk', 'Philosophy of Paul de Man', 'paul-de-man'],
    ['M5gV6mMxf_k', 'Biography of Franz Kafka', 'franz-kafka'],
    ['5aWK0mof_Oc', 'Daffodils by William Wordsworth', 'daffodils']
  ].map(([id, name, image]) => {
    const lesson = lessons.find(video => video.id === id);
    if (!lesson) throw new Error('Android home video missing from videoLessons: ' + id);
    return { id, name, image, duration: lesson.duration, title: lesson.title };
  })
};
