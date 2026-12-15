const wordsPerMinute = 200;
export const storyMin = 10 * wordsPerMinute;
export const limits = { story: 20 * wordsPerMinute, essay: 3000, criticism: 3000 };
export const kinds = {
  quote: 'Quote',
  poem: 'Short Poem',
  story: 'Short Story',
  essay: 'Essay',
  criticism: 'Literary Criticism',
};
export const words = (text) => text.trim().split(/\s+/u).filter(Boolean).length;
export const date = (t) =>
  new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const readTime = (n) => Math.max(1, Math.round(n / wordsPerMinute)) + ' min read';
export function validate(work) {
  if (!work || !Object.hasOwn(limits, work.kind)) throw Error('Choose a type of writing.');
  const result = { kind: work.kind };
  for (const [key, max] of Object.entries({
    title: 160,
    subtitle: 240,
    author: 80,
    place: 100,
    dedication: 180,
    language: 40,
    body: 120000,
  })) {
    const value = work[key] ?? '';
    if (
      typeof value !== 'string' ||
      value.length > max ||
      (!value.trim() && ['title', 'author', 'language', 'body'].includes(key))
    )
      throw Error('Check the ' + key + ' field.');
    result[key] = value.trim();
  }
  result.words = words(result.body);
  if (result.kind === 'story' && result.words < storyMin)
    throw Error('A short story needs at least ' + storyMin + ' words for a 10-minute read.');
  if (result.words > limits[result.kind]) throw Error('Maximum ' + limits[result.kind] + ' words.');
  if (work.cover) {
    if (
      typeof work.cover !== 'string' ||
      work.cover.length > 266690 ||
      !/^data:image\/webp;base64,[a-zA-Z0-9+/]+=*$/.test(work.cover)
    )
      throw Error('Choose a smaller WebP cover.');
    const data = atob(work.cover.split(',')[1]);
    if (
      data.length > 200000 ||
      !data.startsWith('RIFF') ||
      data.slice(8, 12) !== 'WEBP' ||
      !['VP8 ', 'VP8L', 'VP8X'].includes(data.slice(12, 16))
    )
      throw Error('Invalid cover.');
    result.cover = work.cover;
  }
  return result;
}
