// Run from the site root with node tools/pyq/check_matching.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('assets/cbt.js','utf8');
const helpers = source.slice(source.indexOf('  function esc('),source.indexOf('  function clamp('));
const { questionHtml, optionHtml } = vm.runInNewContext(helpers + '\n({questionHtml,optionHtml})');
for (const [paper, total] of Object.entries({
  'english-2012-jun-paper-ii':5, 'english-2012-jun-paper-iii':9,
  'english-2012-dec-paper-ii':3, 'english-2012-dec-paper-iii':7, 'paper-1-2004-dec':3
})) {
  const {questions} = JSON.parse(fs.readFileSync('assets/questions/ugc-net-'+paper+'.json','utf8'));
  const before = JSON.stringify(questions);
  const matches = questions.filter(q=>questionHtml(q).includes('class="match-lists"'));
  assert.equal(matches.length,total,paper);
  for (const q of matches) {
    const html = questionHtml(q);
    assert.equal(html.split('class="match-list"').length,3,q.id);
    assert.ok(html.split('class="match-row"').length>=9,q.id);
    q.options.forEach((_,i)=>assert.ok(optionHtml(q,i)));
    if (q.id.endsWith('2012-jun-paper-iii-63')) {
      assert.ok(html.includes('A. K. Ramanujan') && html.includes('The Bhagavad Gita'));
      assert.ok(optionHtml(q,0).includes('II–d'));
    }
  }
  assert.equal(JSON.stringify(questions),before);
}
const sample = {id:'ugc-net-english-example',qtype:'match',
  question:'Match List I with List II\nA. One I. Red\nB. Two II. Blue\nC. Three III. Green\nD. Four IV. <test>',
  options:['I II III IV','II III IV I','IV I II III','III IV I II']};
const html = questionHtml(sample);
assert.ok(html.includes('&lt;test&gt;') && html.indexOf('Four')<html.indexOf('Red'));
assert.ok(optionHtml(sample,1).includes('A–II'));
assert.equal(optionHtml({...sample,options:['I II III',...sample.options.slice(1)]},0),'I II III');
assert.equal(questionHtml({...sample,question:'Match the following'}),'Match the following');
console.log('NET matching layout checks passed');
