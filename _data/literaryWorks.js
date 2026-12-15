const fs = require('node:fs');
const path = require('node:path');
module.exports = async function () {
  const { validate, kinds, date, readTime } = await import('../assets/publisher-rules.mjs');
  const dir = path.join(__dirname, '../literature');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.json'))
    .map((file) => {
      const data = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
      if (
        !/^[a-f0-9-]{36}\.json$/.test(file) ||
        data.id + '.json' !== file ||
        !Number.isSafeInteger(data.published) ||
        data.approved !== true
      )
        throw Error('Invalid publication record.');
      const work = validate(data);
      return {
        ...work,
        id: data.id,
        type: kinds[work.kind],
        date: date(data.published),
        duration: readTime(work.words),
      };
    });
};
