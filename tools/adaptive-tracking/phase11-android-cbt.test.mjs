// Host isolation and real CBT UI behavior against a disposable in-memory API.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {randomUUID} from 'node:crypto';
import {chromium} from 'playwright';

const origin = 'https://feature-adaptive-tracking-en.akexplained.pages.dev';
const stage = 'https://zxzdcrteovjcixpluuyc.supabase.co';
const callback = '/staging-smoke/google/';
const user = {id: randomUUID(), identities: [{provider: 'google'}]};
const id = randomUUID();
const paper = 'up-pgt-mock-test-1';
const questions = Array.from({length: 10}, (_, i) => ({id: `question-${i}`, question: `Question ${i + 1}`, options: ['A', 'B', 'C', 'D']}));
const attempt = {id, user_id: user.id, set_id: paper, mode: 'exam', question_count: 10, state_version: 0,
  answers: '0'.repeat(10), timing: 'f'.repeat(80), marked: '0'.repeat(10), seen: '0'.repeat(10),
  started_at: new Date().toISOString(), completed_at: null};
const requests = [];
const outside = [];
let disabled = true;
let interruptSave = false;
let completions = 0;
let started = false;
const browser = await chromium.launch({executablePath: process.env.PHASE11_CHROMIUM_PATH || undefined});

async function openPage(host = origin) {
  const mockSession = {user, access_token: randomUUID()};
  const page = await browser.newPage({viewport: {width: 375, height: 820}, serviceWorkers: 'block'});
  await page.addInitScript(() => sessionStorage.setItem('ak-p11-google-smoke-code-verifier', 'synthetic-verifier'));
  await page.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.href === stage + '/functions/v1/adaptive-staging-smoke') {
      const headers = {'access-control-allow-origin': origin, 'access-control-allow-methods': 'POST, OPTIONS',
        'access-control-allow-headers': 'content-type, authorization', 'cache-control': 'private, no-store'};
      if (request.method() === 'OPTIONS') return route.fulfill({status: 204, headers});
      const body = request.postDataJSON();
      requests.push(body);
      const send = (data, status = 200) => route.fulfill({status, headers, json: {data}});
      assert.equal(request.headers().authorization, 'Bearer ' + mockSession.access_token);
      if (disabled) return send(null, 503);
      if (body.action === 'sourceMetadata') return send({setId: paper, level: 'all', count: 90, durationSeconds: 3600});
      if (body.action === 'startSelection') { assert.equal(body.count, 10); started = true; return send(attempt); }
      if (body.action === 'history') return send({items: started ? [{...attempt, status: attempt.completed_at ? 'completed' : 'active'}] : []});
      assert.equal(body.attemptId, id);
      if (body.action === 'resume') return send({attempt, questions, level: 'all', status: attempt.completed_at ? 'completed' : 'active', remaining_seconds: 240, wrong_milli: 0});
      if (body.action === 'save' && interruptSave) { interruptSave = false; return route.abort('internetdisconnected'); }
      if (body.action === 'save' || body.action === 'submit') {
        if (!attempt.completed_at) {
          assert.equal(body.expected, attempt.state_version);
          Object.assign(attempt, {answers: body.answers, timing: body.timingHex, marked: body.marked, seen: body.seen, state_version: attempt.state_version + 1});
          if (body.action === 'submit') {
            completions++;
            Object.assign(attempt, {completed_at: new Date().toISOString(), score_milli: 1000, correct: 1, answered: 1});
          }
        }
        return send(attempt);
      }
      throw Error(`Unexpected action ${body.action}`);
    }
    if (url.origin !== host || url.pathname.startsWith('/assets/questions/')) {
      outside.push(url.pathname);
      return route.abort();
    }
    if (url.pathname === '/assets/supabase-2.118.0.js') {
      const session = JSON.stringify(mockSession);
      return route.fulfill({contentType: 'text/javascript', body: `window.supabase={createClient:()=>({auth:{
        getSession:async()=>({data:{session:${session}}}),
        exchangeCodeForSession:async()=>({data:{session:${session}}}),
        getUser:async()=>({data:{user:${JSON.stringify(user)}}}),onAuthStateChange(){}}})};`});
    }
    const file = url.pathname === callback ? callback + 'index.html' : url.pathname;
    const type = file.endsWith('.html') ? 'text/html' : file.endsWith('.css') ? 'text/css' : 'text/javascript';
    return route.fulfill({contentType: type, body: await readFile(resolve('_site', '.' + file))});
  });
  await page.goto(host + callback + '?code=synthetic');
  return page;
}

try {
  const wrong = await openPage('https://akexplained.pages.dev');
  await wrong.getByText(/BLOCKED: wrong preview origin/).waitFor();
  assert.equal(requests.length, 0);
  await wrong.close();

  const phone = await openPage();
  const open = phone.getByRole('button', {name: 'Open Android tracking test'});
  await open.click();
  await phone.getByText(/The Android test could not open/).waitFor();
  assert.equal(await phone.locator('[data-cbt]').count(), 0);
  disabled = false;
  await open.click();
  await phone.locator('#cbtPlanN').fill('10');
  await phone.locator('#cbtPlanN').blur();
  await phone.getByRole('button', {name: 'Begin the test'}).click();
  await phone.getByText('Saved to your account.', {exact: true}).waitFor();

  interruptSave = true;
  await phone.locator('#cbtOpts label.cbt-opt').first().click();
  await phone.getByText('Not yet confirmed. Retry the same save.', {exact: true}).waitFor();
  assert.equal(attempt.answers[0], '0');
  await phone.getByRole('button', {name: 'Retry save', exact: true}).click();
  await phone.getByText('Saved to your account.', {exact: true}).waitFor();
  assert.equal(attempt.answers[0], '1');
  const saves = requests.filter(x => x.action === 'save');
  assert.deepEqual(saves.at(-1), saves.at(-2));

  const other = await openPage();
  const versionBeforeResume = attempt.state_version;
  await other.getByRole('button', {name: 'Open Android tracking test'}).click();
  await other.getByRole('button', {name: 'My test history'}).click();
  await other.getByRole('button', {name: /Continue test/}).click();
  await other.getByText('Saved to your account.', {exact: true}).waitFor();
  assert.ok(await other.locator('input[name="opt"][value="0"]').isChecked());
  assert.equal(attempt.state_version, versionBeforeResume);

  await phone.getByRole('button', {name: 'Drop next submit reply once'}).click();
  await phone.getByRole('button', {name: 'Submit the test'}).click();
  await phone.getByRole('button', {name: 'Submit test', exact: true}).click();
  await phone.getByText(/Submit reached the server/).waitFor();
  await phone.getByRole('button', {name: 'Retry save', exact: true}).click();
  await phone.getByText('Result saved to your account.', {exact: true}).waitFor();
  await phone.getByText('Submit retry confirmed the same saved result.', {exact: true}).waitFor();
  const submits = requests.filter(x => x.action === 'submit');
  assert.equal(submits.length, 2);
  assert.deepEqual(submits[0], submits[1]);
  assert.equal(completions, 1);
  assert.deepEqual(outside, []);
  console.log('PHASE11_ANDROID_CBT_BROWSER_MOCK_OK');
} finally {
  await browser.close();
}
