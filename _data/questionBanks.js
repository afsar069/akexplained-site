// Only files already served publicly can appear here.
const fs = require("node:fs");
const groups = [
  [/^ugc-net-english-\d{4}-/, "net-pyq"],
  [/^up-pgt-.*day-/, "pgt-days"],
  [/^up-pgt-mock-test-/, "pgt-mocks"],
  [/^up-pgt-english-\d{4}$/, "pgt-pyq"],
  [/^up-ap-english-/, "up-ap"],
];
module.exports = () =>
  fs
    .readdirSync("assets/questions")
    .filter((file) => /^[a-z0-9-]+\.json$/.test(file))
    .map((file) => {
      const name = file.slice(0, -5);
      const bank = JSON.parse(
        fs.readFileSync("assets/questions/" + file, "utf8"),
      );
      return {
        name,
        count: bank.questions.length,
        label: name
          .replaceAll("-", " ")
          .replace(/\b\w/g, (c) => c.toUpperCase()),
        series: groups.find(([pattern]) => pattern.test(name))?.[1] || "other",
      };
    });
