module.exports = () => require('./mcqLiveAges')()
  .filter(age => age.liveSets.some(set => !set.access))
  .map(age => age.slug);
