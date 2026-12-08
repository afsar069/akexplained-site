const fs = require('fs');
const path = require('path');

// Only public titles, never questions or answers, are embedded in the page.
module.exports = function () {
  const root = path.join(__dirname, '..', '..');
  const names = Object.create(null);
  const registry = require(path.join(root, '_data', 'mcqSpec.json'));
  for (const age of registry.ages) {
    names[age.slug + '-custom'] = age.name + ' — Custom test';
    for (const set of age.sets || []) {
      names[age.slug + '-set-' + set.n] = age.name + ' — ' + set.title;
    }
  }
  const folder = path.join(root, 'assets', 'questions');
  for (const file of fs.readdirSync(folder).filter(name => name.endsWith('.json'))) {
    const paper = JSON.parse(fs.readFileSync(path.join(folder, file), 'utf8'));
    if (paper.setId && paper.setName) {
      names[paper.setId] = [paper.ageName, paper.setName].filter(Boolean).join(' — ');
    }
  }
  return { lastResultNames: { json: JSON.stringify(names).replace(/</g, '\\u003c') } };
};
