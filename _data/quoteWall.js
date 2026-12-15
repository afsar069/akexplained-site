// Use exactly the mobile editor, sheets, feed and dialogs on My Publisher.
const fs = require('node:fs');
const wall = fs.readFileSync('quote-wall/index.html', 'utf8');
const match = wall.match(/<main id="main" class="qw-shell">([\s\S]*?)<\/main>/);
if (!match) throw Error('Quote Wall shell is missing');
module.exports = match[1];
