// Assemble the production Edge artifact locally. Gives nothing network access.
import {mkdir, copyFile, writeFile, realpath} from 'node:fs/promises';
import {resolve, join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {combinedPublicCatalogue} from './public-bank-resolver.mjs';
import {decodePackedCatalogue} from './phase11-packed-catalogue.mjs';

if (process.argv.length !== 3) throw Error('Provide a new output directory outside the website build');
const release = resolve(process.argv[2]);
const repository = await realpath(fileURLToPath(new URL('../../', import.meta.url)));
const parent = await realpath(dirname(release));
if (parent === repository || parent.startsWith(repository + '/')) throw Error('Server artifact must be outside the repository');
const rows = [...combinedPublicCatalogue()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
const raw = Buffer.from(JSON.stringify(rows));
const compressed = gzipSync(raw, {level: 9});
const packed = {base64: compressed.toString('base64'), bytes: raw.length, banks: rows.length,
  questions: rows.reduce((count, [, item]) => count + item.body.questions.length, 0),
  sha256: createHash('sha256').update(compressed).digest('hex')};
await decodePackedCatalogue(packed);
await mkdir(release);
for (const file of ['phase12-production-edge.mjs', 'phase11-preview-runtime.mjs', 'phase3-api.mjs', 'phase11-packed-catalogue.mjs']) {
  await copyFile(new URL(file, import.meta.url), join(release, file));
}
await copyFile(new URL('phase12-production-entrypoint.ts', import.meta.url), join(release, 'index.ts'));
await writeFile(join(release, 'packed-public-catalogue.mjs'), 'export const packed = ' + JSON.stringify(packed) + ';\n');
console.log('PHASE12_RELEASE_ARTIFACT', JSON.stringify({banks: packed.banks, questions: packed.questions, sha256: packed.sha256}));
