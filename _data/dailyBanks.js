const fs = require("node:fs");
const path = require("node:path");
const taxonomy = require("../tools/taxonomy-ids.js");
const groups = {
  british: "British Literature",
  american: "American Literature",
  indian: "Indian Writing in English",
  world: "World Literature",
  history: "Literary Criticism",
  theory: "Literary Theory",
  "cultural-studies": "Cultural Studies",
  "indian-poetics": "Indian Poetics",
  "key-terms": "Key Terms",
};
const aliases = {
  "old-english": "anglo-saxon",
  "augustan-age": "augustan",
  "romantic-age": "romantic",
  "victorian-age": "victorian",
};

module.exports = function () {
  const tags = taxonomy();
  const destinations = require("./mcqSpec.json").ages.map(
    ({ slug: id, name, tradition = "british" }) => ({
      id,
      name,
      alias: aliases[id] || id,
      group: groups[tradition] || tradition,
      topic: tags.ids.includes(id)
        ? id
        : id === "neoclassical"
          ? "british-literature"
          : tradition === "key-terms"
            ? "literary-terms-and-devices"
            : tradition === "indian-poetics"
              ? "indian-poetics"
              : "literary-criticism-and-theory",
    }),
  );
  const dir = path.join(__dirname, "../assets/instant");
  const banks = fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".json"))
    .sort()
    .map((file) => {
      const d = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
      const { bankId, level, period, rev, questions } = d;
      const dest = destinations.find((x) =>
        d.destination ? x.id === d.destination : x.alias === bankId,
      );
      if (!dest || file !== bankId + "-" + level + ".json" || !questions.length)
        throw Error("Invalid Daily destination: " + file);
      return {
        file,
        bankId,
        level,
        period,
        rev,
        destination: dest.id,
        group: dest.group,
        subject: dest.name,
        count: questions.length,
        missing: questions.filter((q) => !q.explanation?.trim()).length,
        hub: "/quizzes/daily/" + bankId + "/",
      };
    });
  const sets = banks.filter((b) => b.bankId.startsWith("set-"));
  const json = JSON.stringify({
    banks,
    destinations,
    topicIds: tags.ids,
    periodIds: tags.periods,
  }).replace(/</g, "\\u003c");
  return { banks, sets, count: banks.length, json };
};
