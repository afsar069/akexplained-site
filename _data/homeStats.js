// Homepage facts come from published files and the same slots that build the test pages.
// Paid counts are deliberately NOT taken from the build-time catalog: the browser reads live metadata.
const fs = require('fs');
const path = require('path');
const stats = require('../assets/home-stats.js');

module.exports = function () {
  const base = { articles: require('./notesIndex.js')().length, net: 0, pgt: 0, ap: 0, lit: 0, daily: 0, mocks: 0, pyq: 0 };
  const freeIds = new Set(), files = new Set(), slots = {};
  const countFile = file => {
    if (files.has(file)) throw new Error('[homeStats] Question file counted twice: ' + file);
    files.add(file);
    return JSON.parse(fs.readFileSync(path.join(__dirname, '..', file), 'utf8')).questions.length;
  };
  function free(id, group, kind, file) {
    freeIds.add(id);
    base[group] += countFile('assets/questions/' + file);
    if (kind) base[kind]++;
  }
  function slot(id, group, kind) { slots[id] = [group, kind || '']; }

  require('./mcqAges.js')().forEach(age => age.sets.forEach(s => {
    const id = age.slug + '-set-' + s.n;
    if (s.live && s.access !== 'login') {
      s.levels.forEach(level => free(id, 'lit', '', id + '-' + level + '.json'));
    } else slot(id, 'lit');
  }));
  fs.readdirSync(path.join(__dirname, '..', 'assets/instant')).filter(f => f.endsWith('.json')).forEach(f => {
    base.daily += countFile('assets/instant/' + f);
  });
  require('./pgtMcqLiveDays.js').forEach(d => free(d.setId, 'pgt', '', d.questionFile));
  require('./pgtMcqGatedDays.js').forEach(d => slot(d.setId, 'pgt'));
  require('./pgtMockTests.js').forEach(t => {
    if (t.access === 'free' && t.live) free(t.setId, 'pgt', 'mocks', t.setId + '.json');
    else if (t.access !== 'free') slot(t.setId, 'pgt', 'mocks');
  });
  require('./statePscMockTests.js').range.forEach(t => slot(t.setId, 'ap', 'mocks'));
  if (require('./statePscResources.json').some(r => r.slug === 'english-pyq-2026' && r.live)) {
    free('up-ap-english-2026', 'ap', 'pyq', 'up-ap-english-2026.json');
  }
  for (const [name, group] of [['netPyqPapers', 'net'], ['pgtPyqPapers', 'pgt']]) {
    require('./' + name + '.js')().forEach(p => {
      if (p.access === 'free') free(p.setId, group, 'pyq', p.setId + '.json');
      else slot(p.setId, group, 'pyq');
    });
  }
  for (const name of ['netMockTests', 'netPaper1MockTests']) {
    require('./' + name + '.js').tests.forEach(t => {
      if (t.access === 'free' && t.live) free(t.setId, 'net', 'mocks', t.setId + '.json');
      else if (t.access !== 'free') slot(t.setId, 'net', 'mocks');
    });
  }
  require('./netPaper1PyqPapers.js')().forEach(p => free(p.setId, 'net', 'pyq', p.setId + '.json'));
  const paper1 = require('./netPaper1Mcq.js')();
  paper1.freeSets.forEach(s => free(s.setId, 'net', '', s.setId + '.json'));

  const data = { base, freeIds: [...freeIds], slots, paper1Units: paper1.units.map(u => u.slug) };
  return {
    fallback: stats.items(base, false),
    json: JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
  };
};
