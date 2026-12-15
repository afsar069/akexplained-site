const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const encoder = new TextEncoder();
const fail = (status, message = 'Writing unavailable.') => {
  throw Object.assign(Error(message), { status });
};
const checkId = (id) => {
  if (typeof id !== 'string' || !uuid.test(id)) fail(400);
  return id;
};
function toBase64(s) {
  const bytes = encoder.encode(s);
  let result = '';
  for (let i = 0; i < bytes.length; i += 4096) result += String.fromCharCode(...bytes.subarray(i, i + 4096));
  return btoa(result);
}
export async function commit(token, id, record) {
  if (!token)
    fail(503, 'GitHub publishing is disabled.');
  const url =
    'https://api.github.com/repos/afsar069/akexplained-site/contents/literature/' + checkId(id) + '.json';
  const headers = {
    Authorization: 'Bearer ' + token,
    'User-Agent': 'AK-Publisher',
    'Content-Type': 'application/json',
  };
  const existing = await fetch(url + '?ref=main', { headers });
  if (existing.status !== 404 && !existing.ok) fail(502, 'Could not check GitHub.');
  const prior = existing.ok ? await existing.json() : null;
  const content = record ? toBase64(JSON.stringify(record)) : null;
  if (record && prior) {
    if (prior.content?.replace(/\s/g, '') === content) return;
    fail(409, 'This address is already in use.');
  }
  if (!record && !prior) return;
  const response = await fetch(url, {
    method: record ? 'PUT' : 'DELETE',
    headers,
    body: JSON.stringify({
      message: (record ? 'Publish' : 'Withdraw') + ' reviewed literary work ' + id,
      branch: 'main',
      ...(record ? { content } : { sha: prior.sha }),
    }),
  });
  if (!response.ok) fail(502, 'GitHub could not finish. Retry from the review queue.');
}
