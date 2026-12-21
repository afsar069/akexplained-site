// Run after Eleventy with Playwright. Synthetic records only. The preview hook supplies parsed files without publishing.
const { chromium } = require("playwright"),
  fs = require("fs"),
  assert = require("assert/strict");
(async () => {
  const b = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 375, height: 800 } });
    p.setDefaultTimeout(8000);
    const errors = [];
    p.on(
      "pageerror",
      (e) => console.log("ERROR", e.message) || errors.push(e.message),
    );
    await p.route("**/*", (r) => {
      const url = new URL(r.request().url()),
        path = url.pathname;
      if (url.hostname !== "localhost") return r.abort();
      if (path.endsWith(".js") && !/\/(admin|upload-[a-z1-]+)\.js/.test(path))
        return r.fulfill({ body: "", contentType: "application/javascript" });
      let file = "_site" + path + (path.endsWith("/") ? "index.html" : "");
      if (!fs.existsSync(file)) return r.abort();
      if (path.startsWith("/assets/upload-")) {
        const script = fs
          .readFileSync(file, "utf8")
          .replace(
            "function renderPreview() {",
            'window.previewForTest=qs=>{state.slot={levels:["hard"]};state.files={hard:{body:{questions:qs}}};state.built={body:{questions:qs}};renderPreview()};function renderPreview() {',
          );
        return r.fulfill({
          body: script,
          contentType: "application/javascript",
        });
      }
      return r.fulfill({ path: file });
    });
    await p.addInitScript(() => {
      const rows = Array.from({ length: 1002 }, (_, i) => ({
        id: String(i),
        set_id: "set-" + i,
        title: "Paper " + i,
        status: i % 2 ? "live" : "draft",
        access: "paid",
        exam_id: "pgt",
        kind: "mock-test",
        name: "Name " + i,
        display_name: "Name " + i,
        stars: i % 2 ? 3 : 5,
        visible: i % 2 === 1,
        created_at: "2026-02-14",
        days: 30,
        amount_paise: 300,
        rzp_payment_id: "test" + i,
      }));
      window.writes = 0;
      window.akAuth = {
        configured: true,
        session: async () => ({ user: { id: "1" } }),
        client: {
          from(table) {
            let data = [
              "paper_catalog",
              "profiles",
              "reviews",
              "pass_orders",
            ].includes(table)
              ? rows
              : [];
            if (table === "pass_orders")
              data = rows.map((r) => ({ ...r, status: "paid" }));
            const q = {
              then: (ok, no) => Promise.resolve({ data }).then(ok, no),
              range(a, b) {
                data = data.slice(a, b + 1);
                return this;
              },
              maybeSingle: async () => ({
                data: table === "paper_admins" ? { user_id: "1" } : null,
              }),
              insert() {
                window.writes++;
                return this;
              },
              update() {
                window.writes++;
                return this;
              },
            };
            for (let f of [
              "select",
              "not",
              "eq",
              "neq",
              "order",
              "limit",
              "single",
              "in",
              "gt",
              "gte",
            ])
              q[f] = () => q;
            return q;
          },
        },
      };
    });
    const open = async (page) =>
      p.goto("https://localhost/admin/" + page + "/");
    for (const [page, id, term] of [
      ["papers", "admPapers", "set-1001"],
      ["reviews", "admReviews", "Name 1001"],
      ["students", "admStudents", "Name 1001"],
      ["payments", "admOrders", "test1001"],
    ]) {
      await open(page);
      const bar = p.locator("#" + id + " .adm-find");
      await bar.waitFor().catch(async (e) => {
        console.log(
          await p
            .locator("#" + id)
            .innerText()
            .then((x) => x.slice(0, 90)),
        );
        throw e;
      });
      await bar.getByText("Next", { exact: true }).click();
      assert.match(await bar.locator("span").innerText(), /51–100/);
      await bar.locator("input").fill(term);
      assert.equal(await bar.locator("span").innerText(), "1–1 of 1");
      await bar.locator("select").first().selectOption({ index: 1 });
      await bar.getByText("Reset").click();
      console.log(page, await bar.locator("span").innerText());
    }
    await open("notify");
    await p.fill("#admTitle", "Cancel test");
    await p.selectOption("#admAudience", "all");
    let confirmed = false;
    p.once("dialog", async (d) => {
      confirmed = true;
      await d.dismiss();
    });
    await p.click("#admNotifyForm button[type=submit]");
    assert(confirmed);
    assert.equal(await p.evaluate(() => window.writes), 0);
    for (const key of ["mcq", "free-paper", "paper1-free", "paper1-mcq-free"]) {
      await open("upload-" + key);
      await p.evaluate(() =>
        window.previewForTest(
          Array.from({ length: 58 }, (_, n) => ({
            question: "Item " + n,
            options: ["A", "B", "C", "D"],
            correct_option_id: 0,
          })),
        ),
      );
      const bar = p.locator(".adm-find");
      await bar.locator("input").fill("Item 57");
      assert.equal(await p.locator(".fqq:visible").count(), 1);
      console.log(key, "last question found");
    }
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
