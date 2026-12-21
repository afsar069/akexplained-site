// Run from the repository root after Eleventy. Node 24 and Playwright.
// All HTTP requests are intercepted. No external credentials or writes.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { readFileSync, existsSync } = require("node:fs");
const { stripTypeScriptTypes } = require("node:module");
const { resolve } = require("node:path");
const files = new Map();
let handler,
  admin = true,
  request;
const source = readFileSync(
  "supabase/functions/publish-article/index.ts",
  "utf8",
).replace(/^import .*createClient.*$/m, "");
const client = () => ({
  auth: { getUser: async () => ({ data: { user: {} } }) },
  from: () => ({
    select: () => ({ maybeSingle: async () => ({ data: admin ? {} : null }) }),
  }),
});
const github = async (url, init) => {
  const path = new URL(url).pathname.split("/contents/")[1];
  assert.match(
    path,
    /^(assets\/questions\/[a-z0-9-]+\.json|_data\/mcqSpec.json|supabase\/data\/taxonomy-master-reference.csv)$/,
  );
  if (init.method === "PUT") {
    const body = JSON.parse(init.body);
    assert.equal(
      body.sha,
      existsSync(path) || files.has(path) ? "test-sha" : undefined,
    );
    files.set(path, Buffer.from(body.content, "base64").toString());
    return Response.json({});
  }
  if (!files.has(path) && !existsSync(path))
    return Response.json({}, { status: 404 });
  const content = Buffer.from(files.get(path) || readFileSync(path)).toString(
    "base64",
  );
  return Response.json({ content, type: "file", sha: "test-sha" });
};
new Function("Deno", "createClient", "fetch", stripTypeScriptTypes(source))(
  { serve: (f) => (handler = f), env: { get: () => "test" } },
  client,
  github,
);
const send = (payload) =>
  handler(
    new Request("https://localhost/functions/v1/publish-article", {
      method: "POST",
      headers: { Authorization: "Bearer test" },
      body: JSON.stringify(payload),
    }),
  );
async function run() {
  const catalog = require("../_data/questionBanks.js")();
  for (const { name } of catalog) {
    const file = name + ".json",
      path = "assets/questions/" + file;
    const bank = JSON.parse(readFileSync(path));
    const base = require("node:crypto")
      .createHash("sha256")
      .update(JSON.stringify(bank))
      .digest("hex");
    const q = bank.questions[0];
    const change = {
      ...q,
      index: 0,
      explanation: "Test correction",
      topicId: "ignored",
    };
    const payload = {
      action: "edit-public-bank",
      file,
      base,
      changes: [change],
    };
    assert.equal(
      (
        await send({
          ...payload,
          changes: [{ ...change, correct_option_id: 4 }],
        })
      ).status,
      400,
    );
    assert.equal((await send(payload)).status, 200, file);
    bank.rev++;
    q.explanation = change.explanation;
    assert.deepEqual(JSON.parse(files.get(path)), bank);
    files.clear();
  }
  console.log(
    "Simulated corrections passed for",
    catalog.length,
    "public files",
  );
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const p = await browser.newPage({ viewport: { width: 375, height: 812 } });
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on("pageerror", (err) => errors.push(err.message));
    p.on("dialog", async (d) => {
      errors.push(d.message());
      await d.dismiss();
    });
    await p.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.hostname !== "localhost") return route.abort();
      const path = url.pathname.slice(1);
      if (path === "functions/v1/publish-article") {
        request = route.request().postDataJSON();
        const r = await send(request);
        const body = await r.text();
        if (!r.ok) console.error(body);
        return route.fulfill({
          status: r.status,
          contentType: "application/json",
          body,
        });
      }
      if (path === "assets/auth.js")
        return route.fulfill({
          contentType: "application/javascript",
          body: `window.AK_SUPABASE={url:location.origin,publishableKey:'test'};
const row={set_id:"example",level:"easy",status:"live",access:"paid",rev:3,updated_at:"old",body:{rev:3,setId:"example",level:"easy",questions:[{id:"demo",question:"Synthetic",options:["a","b","c","d"],correct_option_id:1,explanation:"Test"}]}};
window.akAuth={configured:true,session:async()=>({user:{id:"admin"},access_token:'test'}),client:{auth:{onAuthStateChange(){}},from:table=>table==="paper_admins"?{select:()=>({maybeSingle:async()=>({data:{user_id:"admin"}})})}:{
select:()=>({eq:async()=>({data:[row]})}),
update(payload){window.change=payload;window.filters={};return {eq(k,v){filters[k]=v;return this},select(){return this},maybeSingle:async()=>({data:{rev:payload.rev,updated_at:"new"}})}}
}}};`,
        });
      if (path.endsWith(".js") && !/\/(question-manager|admin)\.js$/.test(path))
        return route.fulfill({
          contentType: "application/javascript",
          body: "",
        });
      if (files.has(path))
        return route.fulfill({
          contentType: "application/json",
          body: files.get(path),
        });
      const local = resolve(
        "_site",
        path + (path.endsWith("/") ? "index.html" : ""),
      );
      if (!local.startsWith(resolve("_site") + "/") || !existsSync(local))
        return route.abort();
      return route.fulfill({ path: local });
    });
    const go = async (query) => {
      await p.goto("http://localhost/admin/questions/?" + query);
      await p.waitForSelector("#openBank:enabled");
    };
    const save = async () => {
      assert(await p.isDisabled("#save"));
      await p.check("#confirm");
      await p.click("#save");
      await p.waitForSelector("#editor", { state: "hidden" });
    };
    for (const [series, n] of Object.entries({
      "net-pyq": 4,
      "pgt-days": 10,
      "pgt-mocks": 5,
      "pgt-pyq": 3,
      "up-ap": 1,
    })) {
      await go("series=" + series);
      assert.equal(await p.locator("#pick option").count(), n);
      if (n > 1) await p.click("#openBank");
      await p.waitForSelector("#results article");
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    const path = "assets/questions/up-ap-english-2026.json",
      old = JSON.parse(readFileSync(path));
    await p.fill("#search", old.questions[0].id);
    await p.click('[data-edit="0"]');
    await p.locator("textarea").last().fill("Demo <script> text");
    await p.click("#entry button");
    await p.click("#review");
    assert.equal(await p.locator("#editor script").count(), 0);
    await save();
    await p.waitForSelector("#qmCheckNote a");
    assert.equal((await send(request)).status, 409);
    assert.equal(
      (await send({ ...request, file: "../private.json" })).status,
      400,
    );
    admin = false;
    assert.equal((await send(request)).status, 403);
    admin = true;
    const next = JSON.parse(files.get(path));
    assert.equal(next.rev, old.rev + 1);
    assert.deepEqual(next.questions[0], {
      ...old.questions[0],
      explanation: "Demo <script> text",
    });
    next.questions[1].question = "Updated example";
    const upload = (bank) =>
      p.setInputFiles("#upload", {
        name: "paper.json",
        mimeType: "application/json",
        buffer: Buffer.from(JSON.stringify(bank)),
      });
    await upload({ ...next, rev: 0 });
    await p.waitForFunction(() =>
      document.querySelector("#dqStatus").textContent.includes("revision"),
    );
    await upload(next);
    await save();
    assert.deepEqual(JSON.parse(files.get(path)), {
      ...next,
      rev: next.rev + 1,
    });
    const last = request;
    await go("paper=example");
    assert.equal(await p.locator("#upload").count(), 0);
    await p.click("[data-replace]");
    let j = 0;
    for (const t of await p.locator("textarea").all())
      await t.fill("Value " + j++);
    await p.selectOption("#entry select", "2");
    await p.click("#entry button");
    await p.click("#review");
    await save();
    assert.equal(request, last);
    const [change, filters] = await p.evaluate(() => [
      window.change,
      window.filters,
    ]);
    assert.deepEqual(filters, {
      set_id: "example",
      level: "easy",
      status: "live",
      access: "paid",
      rev: 3,
      updated_at: "old",
    });
    assert.deepEqual(Object.keys(change).sort(), ["body", "rev"]);
    assert.equal(change.rev, 4);
    assert.match(change.body.questions[0].id, /^qm-/);
    assert.deepEqual(errors, []);
    console.log("Question Manager passed");
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
