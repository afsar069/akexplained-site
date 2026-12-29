// Check the current full build, not files left behind by an earlier one.
module.exports = function checkDiscovery(results) {
  const sitemap = results.find(p => p.url === '/sitemap.xml');
  const notes = results.find(p => p.url === '/assets/notes-search.json');
  if (!sitemap || !notes || !results.some(p => p.url === '/')) return; // partial rebuild
  const paths = new Set();
  for (const [,location] of String(sitemap.content).matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const url = new URL(location);
    if (url.origin !== 'https://akexplained.com' || paths.has(url.pathname))
      throw Error('Unexpected or repeated sitemap entry: ' + location);
    paths.add(url.pathname);
  }
  const pages = new Map(results.filter(p => p.outputPath.endsWith('.html')).map(p => [p.url,p.content]));
  for (const path of paths) {
    if (!pages.has(path) || /<meta\s+name=["']robots["'][^>]*noindex/i.test(pages.get(path)))
      throw Error('Missing or noindex sitemap page: ' + path);
  }
  for (const {u} of JSON.parse(notes.content)) {
    if (!paths.has(u)) throw Error('Search result missing from sitemap: ' + u);
  }
  for (const [url,content] of pages) {
    if (!paths.has(url) && !/<meta\s+name=["']robots["'][^>]*noindex/i.test(content))
      throw Error('Add a sitemap entry or mark noindex: ' + url);
  }
  console.log('[discovery] Checked ' + paths.size + ' public pages and notes search destinations.');
};
