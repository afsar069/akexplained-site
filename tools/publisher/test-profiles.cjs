// Production-mode Eleventy output, intercepted requests and synthetic accounts only.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
// Resolve the generated Pages rules instead of assuming the dynamic URL works.
const routes = fs
  .readFileSync('_site/_redirects', 'utf8')
  .split('\n')
  .filter((line) => line.startsWith('/profile/'))
  .map((line) => line.trim().split(/\s+/));
function template(path) {
  for (const [rule, target, status] of routes) {
    if (status === '200' && new RegExp('^' + rule.replace(':handle', '[^/]+') + '$').test(path))
      return target;
  }
  return path;
}
assert.equal(template('/profile/river/'), '/profile/');
assert.equal(template('/profile/river'), '/profile/');
assert.equal(template('/profile/river/other/'), '/profile/river/other/');
const origin = 'https://akexplained.com';
const user = '10000000-0000-4000-8000-000000000001';
const writer = {
  handle: 'river',
  display_name: 'River Lane',
  bio: 'I write poems about rivers and the places I grew up.',
};
const calls = [],
  errors = [];
async function check() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    let member = true,
      joined = true,
      visible = false;
    let failAction = '',
      failAfterJoin = false,
      slowSave,
      extraPage = false;
    const activePass = { starts_at: '2020-01-01', ends_at: '2099-01-01' };
    let passes = [activePass];
    const page = await browser.newPage({
      viewport: { width: 1366, height: 900 },
      serviceWorkers: 'block',
    });
    page.setDefaultTimeout(5000);
    const el = (s) => page.locator(s);
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/*', async (route) => {
      const req = route.request(),
        u = new URL(req.url()),
        path = u.pathname;
      const js = (body) => route.fulfill({ contentType: 'text/javascript', body });
      if (path === '/assets/auth.js')
        return js(`
        const session=${member ? JSON.stringify({ access_token: 'fixture', user: { id: user, email: 'private@example.invalid' } }) : 'null'};
        window.passes=${JSON.stringify(passes)};
        window.AK_SUPABASE={url:location.origin,publishableKey:'test'};
        window.akAuth={configured:true,onRecovery(){},session:async()=>session,nameFrom:(u,v)=>v,cacheName(){},client:{
          auth:{onAuthStateChange(fn){window.changed=fn},async signOut({scope}){window.scope=scope;return{}},
          async updateUser(x){window.meta=x.data;return{}}},
          from(table){return {limit(){return this},select(){return this},eq(k,v){if(k==='user_id')this.owner=v;return this},gt(){return this},
            update(data){window.updated=data;return this},
            async order(){
              if(table!=='passes')return {data:[]};
              window.passOwner=this.owner;
              // An unfiltered admin query would also see another account's active pass.
              if(this.owner!==session.user.id)return {data:[${JSON.stringify(activePass)}]};
              return window.passes===null ? {error:{message:'offline'}} : {data:window.passes};
            },
            async maybeSingle(){return {data:{display_name:'Asha Sharma',avatar_id:'a6'}}},
            then(ok){return Promise.resolve(ok({data:table==='user_exams'?[{exams:{name:'UGC NET English'},is_primary:true}]:[]}))}
          }}
        }};
      `);
      if (
        [
          '/assets/account-menu.js',
          '/assets/announce-bar.js',
          '/assets/pass-gate.js',
          '/assets/track.js',
        ].includes(path)
      )
        return js('');
      if (u.origin !== origin) return route.abort();
      if (req.method() === 'POST') {
        const data = req.postDataJSON(),
          q = data.query || data;
        calls.push(q);
        if (q.action === failAction) {
          return route.fulfill({ status: 503, json: { error: 'Temporarily unavailable' } });
        }
        const ok = (json) => route.fulfill({ json });
        switch (q.action) {
          case 'status':
            return ok({
              termsVersion: 'v1',
              profile: joined ? { ...writer, terms_version: 'v1' } : null,
            });
          case 'join':
            joined = true;
            if (failAfterJoin) failAction = 'status';
            return ok({ ok: true });
          case 'public_settings':
            return ok({
              name: visible ? writer.display_name : null,
              picture: false,
              works: false,
              levels: false,
            });
          case 'public_consent':
            if (slowSave) await slowSave;
            visible = q.enabled;
            return ok({ ok: true });
          case 'update_profile':
            return ok({ ok: true });
          case 'profile_page':
            return visible
              ? ok({
                  writer: { ...writer, avatar: 'a6', levels: { english: 'Scholar', world: 'Reader' } },
                  items: q.summary
                    ? []
                    : [
                        {
                          kind: 'essay',
                          title: 'The river in winter',
                          id: crypto.randomUUID(),
                          author: 'River Lane',
                          published: 1767052800000,
                          excerpt: 'The river is quiet this morning.',
                        },
                      ],
                })
              : route.fulfill({ status: 404, json: { error: 'Unavailable' } });
          case 'profile':
            return ok({
              writer: { ...writer, user_id: 'other' },
              following: false,
              stats: { posts: 1, followers: 3, following: 12 },
            });
          case 'follow':
            return ok({ following: q.enabled });
          case 'writer_posts':
            return ok({
              next: extraPage && !q.cursor ? { at: '2026-12-12', id: crypto.randomUUID() } : null,
              items: [
                {
                  category: 'poem',
                  handle: 'river',
                  text: 'Under a yellow sky, the last train leaves.',
                  approved_at: '2026-12-12',
                  id: crypto.randomUUID(),
                },
              ],
            });
          default:
            errors.push(q.action);
            return route.abort();
        }
      }
      let file = '_site' + template(path);
      if (file.endsWith('/')) file += 'index.html';
      if (!fs.existsSync(file)) return route.abort();
      return route.fulfill({
        path: file,
        ...(file.endsWith('.mjs') ? { contentType: 'text/javascript' } : {}),
      });
    });
    async function capture(name) {
      if (process.env.CAPTURES)
        await el('main').screenshot({ path: process.env.CAPTURES + '/' + name + '.png' });
    }
    const fit = async () =>
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.goto(origin + '/account/');
    await el('#accountHandle').waitFor();
    assert.equal(await el('#deleteBtn').isVisible(), false);
    const checkPlan = async (tier, text) => {
      await el('#accountPlan').getByText(text, { exact: true }).waitFor();
      assert.equal(await el('#accountPlan').getAttribute('data-plan'), tier);
      assert.equal(await page.evaluate(() => window.passOwner), user);
      assert.ok((await el('#accountPlan').boundingBox()).height >= 44);
      await fit();
    };
    await checkPlan('paid', 'Paid Learner Plan');
    await capture('account');
    await el('#accountPlan').focus();
    await page.keyboard.press('Enter');
    await el('#subscription[open] #passStatus').waitFor();
    assert.equal(new URL(page.url()).hash, '#subscription');
    await el('#subscription summary').click();
    await el('#accountPlan').click();
    await el('#subscription[open] #passStatus').waitFor();
    await el('#editProfile').click();
    await el('#nameInput').fill('Asha');
    await el('#college').fill('Private College');
    await el('#nameForm button').click();
    await el('#nameSaved').waitFor();
    assert.equal(await page.evaluate(() => meta.ak_college), 'Private College');
    await el('[data-av=a3]').click();
    await page.waitForFunction(() => document.querySelector('#accountPicture').src.endsWith('a3.svg'));
    await el('#exams summary').click();
    await page.getByText('UGC NET English').waitFor();
    await el('#subscription summary').click();
    await el('#passStatus')
      .getByText(/active until/)
      .waitFor();
    await el('#settings summary').click();
    await el('#deleteBtn').click();
    assert.ok(await el('#delGo').isDisabled());
    await el('#delCancel').click();
    await el('#privacy summary').click();
    await el('#otherSessions').click();
    assert.equal(await page.evaluate(() => scope), 'others');
    await page.getByText('Manage public reading').click();
    assert.equal(await el('#publicLink').isVisible(), false);
    await el('[name=enabled]').check();
    await el('[name=pen]').fill('River Lane');
    assert.ok(!(await el('[name=levels]').isChecked()));
    await el('[name=levels]').check();
    await el('[name=works]').check();
    await capture('writer');
    let finishSave;
    slowSave = new Promise((resolve) => {
      finishSave = resolve;
    });
    const saving = page.waitForRequest(
      (req) => req.method() === 'POST' && req.postDataJSON().query?.action === 'public_consent',
    );
    await el('#writerForm button').click();
    await saving;
    try {
      assert.ok(await el('[name=enabled]').isDisabled());
      assert.ok(await el('[name=bio]').isDisabled());
    } finally {
      finishSave();
      slowSave = null;
    }
    await el('#publicLink').waitFor();
    assert.equal(calls.at(-1).picture, false);
    assert.equal(calls.at(-1).works, true);
    assert.equal(calls.at(-1).levels, true);
    assert.equal(await el('#publicLink').getAttribute('href'), '/profile/river/');
    await el('#publicLink').click();
    await el('#followWriter').click();
    await page.getByRole('button', { name: 'Unfollow', exact: true }).waitFor();
    assert.equal(
      await el('#writerStats strong')
        .allTextContents()
        .then((v) => v.join(',')),
      '4,12',
    );
    assert.equal(
      await el('#writerStats a').last().getAttribute('href'),
      '/publish-with-us/?handle=river&view=following',
    );
    assert.deepEqual(await el('#writerLevels strong').allTextContents(), ['Scholar', 'Reader']);
    await capture('reader');
    await el('#followWriter').click();
    await page.getByRole('button', { name: 'Follow', exact: true }).waitFor();
    assert.equal(await el('#writerStats strong').first().textContent(), '3');
    await el('[data-kind=essay]').click();
    assert.equal(await el('#workList article').count(), 1);
    member = false;
    await page.reload();
    await el('#writerName').waitFor();
    assert.doesNotMatch(
      await el('main').innerText(),
      /Asha|Private College|UGC NET|private@|All Access|Learner Plan|Beginner Plan/,
    );
    assert.ok(await el('#writerStats').isHidden());
    assert.ok(await el('#writerLevels').isVisible());
    await capture('public');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(500);
    await capture('public-mobile');
    await fit();
    await el('#followWriter').click();
    await page.waitForURL('**/login/?next=*');
    assert.equal(new URL(page.url()).searchParams.get('next'), '/profile/river/');
    failAction = 'profile_page';
    await page.goto(origin + '/profile/river/');
    await el('#retryProfile').waitFor();
    assert.ok(await el('#writerName').isHidden());
    assert.doesNotMatch(await el('#pageStatus').innerText(), /private/);
    failAction = 'writer_posts';
    await el('#retryProfile').click();
    await page.getByText('Retry quotes and poems').waitFor();
    assert.equal(await el('#writerName').textContent(), writer.display_name);
    assert.equal(await el('#workList article').count(), 1);
    failAction = '';
    extraPage = true;
    await el('#moreWorks').click();
    await el('#workList article').nth(1).waitFor();
    assert.equal(await el('#workList article').count(), 2);
    // Recheck visibility even when only short posts remain.
    visible = false;
    await el('#moreWorks').click();
    await page.getByText(/private or unavailable/).waitFor();
    assert.ok(await el('#writerName').isHidden());
    extraPage = false;
    member = true;
    visible = true;
    await page.goto(origin + '/account/#writer');
    await el('#publicLink').waitFor();
    // Another tab withdrew sharing while this form was open.
    visible = false;
    await el('[name=bio]').fill('Another draft');
    await el('#writerForm button').click();
    await page.getByText(/Sharing changed elsewhere/).waitFor();
    assert.ok(!visible && !(await el('[name=enabled]').isChecked()));
    visible = true;
    await page.reload();
    await el('[name=enabled]').uncheck();
    failAction = 'public_consent';
    await el('#writerForm button').click();
    await page.getByText(/may still be public/).waitFor();
    assert.ok(visible);
    assert.ok(await el('[name=enabled]').isEnabled());
    failAction = '';
    await el('[name=bio]').fill('word '.repeat(301));
    await el('#writerForm button').click();
    await page.getByText(/edited bio was not saved/).waitFor();
    assert.ok(!visible);
    assert.equal(calls.at(-1).bio, undefined);
    assert.equal(await el('[name=bio]').inputValue(), 'word '.repeat(301));
    await el('#writerForm button').click();
    await page.getByText('Maximum 300 words.').waitFor();
    await el('[name=bio]').fill('A valid member bio');
    await el('#writerForm button').click();
    await page.getByText('Saved. Public reading is off.').waitFor();
    assert.equal(calls.at(-1).works, false);
    assert.equal(calls.at(-1).levels, false);
    assert.equal(await el('#publicLink').isVisible(), false);
    member = false;
    await page.goto(origin + '/profile/river/');
    await page.getByText(/private or unavailable/).waitFor();
    assert.ok(await el('#writerName').isHidden());
    member = true;
    joined = false;
    await page.goto(origin + '/account/#writer');
    await el('#joinWriter [name=handle]').fill('river');
    await el('#joinWriter input[type=checkbox]').check();
    failAfterJoin = true;
    await el('#joinWriter button').click();
    await el('#retryWriter').waitFor();
    assert.ok(await el('#joinWriter').isHidden());
    failAction = '';
    await el('#retryWriter').click();
    await el('#writerForm').waitFor();
    assert.equal(calls.filter((q) => q.action === 'join').length, 1);
    assert.ok(!visible);
    await el('#writer summary').click();
    await checkPlan('paid', 'Paid Learner Plan');
    await capture('account-mobile');
    await page.goto(origin + '/pass/');
    await el('#passMine').waitFor();
    assert.equal(await page.evaluate(() => window.passOwner), user);
    passes = [];
    await page.goto(origin + '/account/');
    await checkPlan('free', 'Free Beginner Plan');
    await capture('free-mobile');
    await el('#accountPlan').click();
    await el('#subscription[open] #passStatus').getByText(/no active/).waitFor();
    await el('#subscription summary').click();
    passes = [
      { starts_at: '2000-01-01', ends_at: '2001-01-01' },
      { starts_at: '2095-01-01', ends_at: '2096-01-01' },
    ];
    await page.reload();
    await checkPlan('free', 'Free Beginner Plan');
    await el('#passStatus').getByText(/next pass starts on .*2095/).waitFor();
    passes = null;
    await page.reload();
    await checkPlan(null, 'Check my plan');
    await page.evaluate((pass) => { window.passes = [pass]; }, activePass);
    await el('#retryPlan').click();
    await checkPlan('paid', 'Paid Learner Plan');
    assert.ok(await el('#retryPlan').isHidden());
    await el('#subscription summary').click();
    await page.setViewportSize({ width: 320, height: 700 });
    for (const section of ['profile', 'exams', 'writer', 'subscription', 'settings', 'privacy']) {
      await el('#' + section + ' summary').click();
      await fit();
    }
    assert.deepEqual(errors, []);
    console.log(
      'PASS account sections, profile editing, privacy, public works, follow, join, login return and mobile layout.',
    );
  } finally {
    await browser.close();
  }
}
check().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
