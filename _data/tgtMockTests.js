// Public UP TGT mock papers: a slot opens only when its question file exists.
const fs = require("fs");
const path = require("path");
const base = "/exams/tgt/up-tgt/mock-tests/";
const tests = Array.from({length: 10}, (_, i) => {
  const number = i + 1;
  const setId = "up-tgt-mock-test-" + number;
  const file = path.join(__dirname, "..", "assets", "questions", setId + ".json");
  let questionCount = 0;
  if (fs.existsSync(file)) {
    const d = JSON.parse(fs.readFileSync(file, "utf8"));
    if (d.setId !== setId || !Array.isArray(d.questions) || !d.questions.length ||
        d.questions.some(q => !Array.isArray(q.options) || q.options.length !== 4 ||
          new Set(q.options).size !== 4 || !Number.isInteger(q.correct_option_id) ||
          q.correct_option_id < 0 || q.correct_option_id > 3)) {
      throw new Error("Invalid public UP TGT mock paper: " + setId);
    }
    questionCount = d.questions.length;
  }
  return {number, setId, questionCount, live: questionCount > 0, url: base + "test-" + number + "/"};
});
module.exports = {base, tests, liveTests: tests.filter(t => t.live)};
