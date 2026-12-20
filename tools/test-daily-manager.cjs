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
    /^(assets\/instant\/[a-z0-9-]+\.json|_data\/mcqSpec.json|supabase\/data\/taxonomy-master-reference.csv)$/,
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
  return Response.json({ content, sha: "test-sha" });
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
          body: `window.AK_SUPABASE={url:location.origin,publishableKey:'test'};window.akAuth={configured:true,session:async()=>({user:{},access_token:'test'}),client:{from:()=>({select:()=>({maybeSingle:async()=>({data:{}})})})}};`,
        });
      if (
        path.endsWith(".js") &&
        !/\/(upload-daily|instant|daily)\.js$/.test(path)
      )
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
    await p.addInitScript(
      () => (window.akProgress = { scope: Promise.resolve((k) => k) }),
    );
    const click = (name) =>
      p
        .locator('[data-action="' + name + '"]')
        .first()
        .click();
    const tab = (i) => p.locator("#dqTabs button").nth(i).click();
    const upload = async (data) => {
      await p.setInputFiles("#dqFile", {
        name: "quiz.json",
        mimeType: "application/json",
        buffer: Buffer.from(JSON.stringify(data)),
      });
      await p.waitForFunction(() =>
        document
          .querySelector("#dqStatus")
          .textContent.startsWith("Check the destination"),
      );
    };
    const publish = async () => {
      await p.check("#dqConfirm");
      await click("publish");
      await p.waitForSelector("#dqStatus a");
      return JSON.parse(files.get("assets/instant/" + request.file));
    };
    const open = async () => {
      files.clear();
      await p.goto("https://localhost/admin/upload-daily/");
      await p.waitForSelector("#dqList article");
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    };
    const plan = require("../_data/dailyBanks.js")();
    for (const bank of plan.banks) {
      const original = JSON.parse(
        readFileSync("assets/instant/" + bank.file, "utf8"),
      );
      const edited = structuredClone(original);
      edited.questions[0].explanation = "Test correction";
      edited.rev++;
      const payload = {
        action: "publish-daily",
        file: bank.file,
        baseRev: original.rev,
        removed: [],
        text: JSON.stringify(edited),
      };
      const result = await send(payload);
      assert.equal(result.status, 200, bank.file + " " + (await result.text()));
      files.clear();
    }
    console.log("Simulated corrections passed for", plan.banks.length, "banks");
    const example = {
      question: "Synthetic test?",
      options: ["Yes", "No"],
      correct_option_id: 0,
      explanation: "Test explanation",
    };
    await open();
    await click("manage");
    await click("edit");
    await p.fill("#dqWhy", "Edited");
    await click("save");
    let edited = await publish();
    assert.equal(edited.questions[0].explanation, "Edited");
    assert.equal(edited.questions[0].id, "ac-e-01");
    assert.equal((await send(request)).status, 409);
    admin = false;
    assert.equal((await send(request)).status, 403);
    admin = true;
    await open();
    await click("manage");
    await click("remove");
    let removed = await publish();
    assert.equal(removed.questions.length, 49);
    files.clear();
    assert.equal((await send({ ...request, removed: [] })).status, 400);
    await open();
    await click("manage");
    await click("replace");
    await p.fill("#dqStem", example.question);
    await p.locator(".answer").first().fill("Yes");
    await p.locator(".answer").nth(1).fill("No");
    await p.locator('[name="dqAnswer"]').first().check();
    await click("save");
    assert.equal((await publish()).questions[0].id, "ac-e-51");
    await open();
    await tab(2);
    await upload({ bankId: "victorian", level: "hard", questions: [example] });
    await click("review");
    assert.equal((await publish()).questions.at(-1).id, "vc-h-51");
    await open();
    await tab(2);
    await upload({
      bankId: "victorian",
      level: "hard",
      questions: [{ id: "vc-h-01", explanation: "Revised explanation" }],
    });
    await p.selectOption("#dqMode", "update");
    await click("review");
    const corrected = await publish();
    assert.equal(corrected.questions[0].explanation, "Revised explanation");
    assert.equal(corrected.questions.length, 50);
    await open();
    await tab(3);
    await upload({
      destination: "russian-literature",
      level: "medium",
      title: "Synthetic quiz",
      questions: [example],
    });
    await click("review");
    let set = await publish();
    assert.equal(set.level, "medium");
    assert.equal(set.questions.length, 1);
    assert.equal((await send(request)).status, 409);
    console.log(
      "Manager, creation, ID checks, auth and conflict checks passed",
    );
    const urls = [
      "victorian",
      ...require("../_data/dailyBanks.js")().sets.map((b) => b.bankId),
    ];
    for (const id of urls) {
      await p.goto("https://localhost/quizzes/daily/" + id + "/");
      await p.fill("#iqCount", "1");
      await p.click("#iqStart");
      await p.locator("#iqOpts button").first().click();
      await p.click(id === "victorian" ? "#iqStop" : "#iqNext");
      await p.waitForSelector("#iqResult");
      assert.equal(await p.innerText("#iqRTotal"), "1");
      console.log("Quiz completed", id);
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
