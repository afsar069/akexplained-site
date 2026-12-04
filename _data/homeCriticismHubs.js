// The five sections of the Literary Criticism hub, with their existing painted card artwork.
const introduction = require('./criticismHistory.json').find(article => article.slug === 'introduction');

module.exports = [
  {
    name: 'Literary Criticism',
    href: '/literary-criticism/',
    picture: {
      src: '/assets/literary-criticism/introduction.webp',
      small: '/assets/literary-criticism/introduction-240.webp',
      alt: introduction.alt
    }
  },
  {
    name: 'Literary Theory',
    href: '/literary-criticism/#literary-theory',
    picture: require('./literaryTheory.js')[0].chapters[0].picture
  },
  {
    name: 'Cultural Studies',
    href: '/literary-criticism/#cultural-studies',
    picture: require('./culturalStudies.js')[0].chapters[0].picture
  },
  {
    name: 'Indian Poetics',
    href: '/literary-criticism/#indian-poetics',
    picture: require('./indianPoetics.js')[0].chapters[0].picture
  },
  {
    name: 'Key Terms & Concepts',
    href: '/literary-criticism/#key-terms',
    picture: require('./keyTerms.js')[0].picture
  }
];
