// UGC NET Paper 1 mock tests in groups of ten, for the <details> blocks on /exams/net/paper-1-mock-tests/.
const series = require("./netPaper1MockTests");
const SIZE = 10;
const groups = [];
for (let i = 0; i < series.tests.length; i += SIZE) {
  const part = series.tests.slice(i, i + SIZE);
  groups.push({
    startLabel: part[0].label,
    endLabel: part[part.length - 1].label,
    tests: part,
  });
}
module.exports = groups;
