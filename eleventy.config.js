const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

// base.njk se asli (naya) header aur footer ek baar padh lo
const base = fs.readFileSync(path.join(__dirname, "_includes", "base.njk"), "utf8");
const NEW_HEADER = base.slice(
  base.indexOf('<header class="site-header">'),
  base.indexOf("</header>") + "</header>".length
);
const NEW_FOOTER = base.slice(
  base.indexOf('<footer class="site-footer">'),
  base.indexOf("</footer>") + "</footer>".length
);

const checkTopics = require("./tools/check-topics.js");
const buildSyllabus = require("./tools/build-syllabus.js");

// Link-card picture (owner, 2026-11-21: "jo maine diya tha wapas usi ko lagao"): when any page link is
// shared (WhatsApp, Facebook, X, LinkedIn, Telegram...) the card shows the owner's own card art (logo,
// "English Literature, explained.", the four exam areas): 1200 x 600, 2:1, a light JPEG made by
// tools/make-share-card.py from tools/share-card-source.webp. The portrait logo stays the site's logo
// (tab icon, header, JSON-LD logo), not the link card. If the picture is ever changed it needs a NEW file
// name, because the apps remember the old one. The alt text says only what the picture says (rule 2).
const SHARE_IMAGE = "https://akexplained.com/assets/share-card.jpg";
const SHARE_ALT = "AK Explained: English Literature, explained. Notes, literary timeline, topic-wise MCQs and PYQs for UGC NET/JRF, PGT/TGT, BA/MA and state exams.";

// The colour a phone paints its status bar with when the site runs as an installed app
// (owner, 2026-12-02). It is the cream of the site's own sticky top bar — rgba(250,245,233)
// in .topbar, assets/site.css — so the bar and the page read as one. The app's settings file
// manifest.webmanifest carries the same value; change both together.
const THEME_COLOR = "#FAF5E9";

module.exports = function (eleventyConfig) {
  const adaptiveRelease = process.env.CF_PAGES === "1" && process.env.CF_PAGES_BRANCH === "main" && process.env.AK_ADAPTIVE_RELEASE_UI === "true";
  // Publish-time safety: every question's topicId must exist in the master
  // taxonomy, and no two questions may share an id. Throwing fails the build.
  eleventyConfig.on("eleventy.before", function () {
    const r = checkTopics(__dirname);
    console.log("[check-topics] " + r.files + " question files checked against " + r.validTopics + " valid topic ids — OK");
    const s = buildSyllabus(__dirname);
    console.log("[syllabus] British literature: " + s.ages + " ages, " + s.questions + " Daily + " + s.mcq + " MCQ questions (" + (s.mcqAges.join(", ") || "no live MCQ set") + ") — assets/syllabus-british.json");
    console.log("[syllabus] World literature: " + s.world.regions + " regions, " + s.world.mcq + " MCQ questions (" + (s.world.open.join(", ") || "no live MCQ set yet") + ") — assets/syllabus-world.json");
  });

  // Article ke upar "X min read" dikhane ke liye. 200 words/minute
  // aam padhne ki raftaar hai.
  eleventyConfig.addFilter("readingTime", function (content) {
    const words = String(content).replace(/<[^>]*>/g, " ").trim().split(/\s+/).length;
    return Math.max(1, Math.round(words / 200));
  });

  // Literary-age articles estimate the main reading, excluding study aids.
  eleventyConfig.addFilter("mainReadingTime", function (content) {
    const main = String(content).split(/<h2\b[^>]*>\s*(?:Writers and works|Key terms|Important points to remember|Quick revision|Quick quiz|Frequently asked questions|Sources)\b/i)[0];
    const prose = main.replace(/<figure\b[\s\S]*?<\/figure>/gi, " ").replace(/<[^>]*>/g, " ");
    const words = prose.trim().split(/\s+/).length;
    return Math.max(1, Math.round(words / 200));
  });

  // "Updated" tarikh ko saaf roop me dikhane ke liye. Pages CMS date ko
  // 2026-10-12 likhta hai, aur YAML use Date bana deta hai — bina is filter ke
  // page par lambi technical date ("Mon Oct 12 2026 00:00:00 GMT...") dikhti hai.
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July",
    "August", "September", "October", "November", "December"];
  eleventyConfig.addFilter("niceDate", function (value) {
    if (!value) return "";
    const d = value instanceof Date ? value
      : /^\d{4}-\d{2}-\d{2}/.test(String(value)) ? new Date(String(value)) : null;
    if (!d || isNaN(d.getTime())) return String(value); // jaisa likha hai waisa hi dikhao
    return d.getUTCDate() + " " + MONTHS[d.getUTCMonth()] + " " + d.getUTCFullYear();
  });

  // Article ke extra hisse: On this page, Related articles, FAQ aur Quick revision patti.
  require("./eleventy.article.js")(eleventyConfig);

  eleventyConfig.ignores.add("404.html");
  // Offline page of the installable app (owner, 2026-12-02). Copied, not built,
  // exactly like 404.html: it must stay self-contained, because it is the page
  // the app shows when the network is down.
  eleventyConfig.ignores.add("offline.html");
  // Internal file hai — isse koi public page nahi banna chahiye.
  eleventyConfig.ignores.add("CLAUDE.md");
  eleventyConfig.ignores.add("AGENTS.md");   // dusre AI ke liye ek page ka note — site ka page nahi
  // Review system ab chalu hai (login-gated, auto-live). /write-a-review/ build hota hai.
  // tools/ me skill aur checker hain (maintainers ke liye) — site ka hissa nahi.
  eleventyConfig.ignores.add("tools/**");
  // docs/ me maintainers ke liye notes hain (DB notes, plans) — koi public page nahi banna chahiye.
  eleventyConfig.ignores.add("docs/**");
  eleventyConfig.ignores.add("design-qa.md");
  eleventyConfig.addPassthroughCopy("assets");

  // The homepage loads Galaxy with import(), outside the href/src transform.
  // Give its full module graph a shared content address. A query on the
  // entry alone would leave relative imports in the previous worker cache.
  let galaxyPath;
  eleventyConfig.on("eleventy.before", ({ directories, outputMode }) => {
    const source = path.join(__dirname, "assets/galaxy");
    const files = fs.readdirSync(source).filter(name => /\.(js|css)$/.test(name)).sort();
    const hash = crypto.createHash("sha256");
    for (const name of files) {
      hash.update(name).update("\0").update(fs.readFileSync(path.join(source, name)));
    }
    galaxyPath = "assets/galaxy/" + hash.digest("hex").slice(0, 12);
    if (outputMode !== "fs") return;
    const target = path.resolve(directories.output, galaxyPath);
    fs.mkdirSync(target, { recursive: true });
    for (const name of files) fs.copyFileSync(path.join(source, name), path.join(target, name));
  });
  eleventyConfig.addShortcode("galaxyEntry", () => "/" + galaxyPath + "/explorer.js");

  eleventyConfig.addGlobalData("revisionKinds", adaptiveRelease ? [
    {id:"notebook", title:"Mistake Notebook"},
    {id:"priority", title:"Personalised Revision"},
    {id:"attempt", title:"Test Revision"}
  ] : []);
  // Keep the original period pages and their hand-written descriptions.
  eleventyConfig.addTransform("dailyCounts", function (html) {
    const match = this.page?.url?.match(/^\/quizzes\/daily\/([a-z-]+)\/$/);
    if (!match || !html.includes("data-iq")) return html;
    const sizes = ["easy","hard"].map(level => {
      const bank = JSON.parse(fs.readFileSync(path.join(__dirname,"assets/instant",match[1]+"-"+level+".json"),"utf8"));
      const label = level === "easy" ? "Easy" : "Hard";
      const n = bank.questions.length;
      html = html.replace('name="iqLevel" value="'+level+'"', 'name="iqLevel" data-size="'+n+'" value="'+level+'"')
        .replace('id="iqInfo'+label+'">50 questions', 'id="iqInfo'+label+'">'+n+' questions')
        .replace('50 are '+label,n+' are '+label).replace('50 '+level,n+' '+level);
      return n;
    });
    const max = Math.min(50,sizes[0]);
    const min = Math.min(10,max);
    return html.replace(/100 (questions)/gi, (m, word) => (sizes[0]+sizes[1])+" "+word)
      .replace('min="10" max="50"', 'min="'+min+'" max="'+max+'"')
      .replace('from 10 to 50','from '+min+' to '+max);
  });
  eleventyConfig.addTransform("studyTools", function(content) {
    if (!this.page?.outputPath?.endsWith(".html")) return content;
    const tests = /src="\/assets\/(cbt|instant)\.js"/.test(content);
    const hub = /src="\/assets\/(mcq-build|mcq-age|paper-list|net-paper1-mcq-live|pyq-progress)\.js"/.test(content)
      || content.includes('data-practice-id=');
    const overview = content.includes('src="/assets/mcq.js"');
    if (!tests && !hub && !overview && this.page.url !== '/dashboard/') return content;
    let tags = '<link rel="stylesheet" href="/assets/study.css">';
    if (hub || tests || overview) tags += '<script src="/assets/test-progress.js" defer></script>';
    if (!hub && !overview) tags += '<script src="/assets/study-tools.js" defer></script>';
    if (hub && !content.includes('/assets/pyq-progress.js')) tags += '<script src="/assets/pyq-progress.js" defer></script>';
    return content.replace('</head>', tags + '</head>');
  });
  eleventyConfig.addTransform("adaptiveReleaseEntry", function (content) {
    if (!adaptiveRelease || !this.page?.outputPath?.endsWith(".html")) return content;
    if (this.page.url === "/dashboard/") {
      content = content.replace("</head>", '<link rel="stylesheet" href="/assets/adaptive-release/phase6-notebook.css?v=drill1"></head>');
    } else if (this.page.url !== "/admin/students/" && !content.includes("/assets/pyq-progress.js") && !/\bdata-(cbt|iq)(?=\s|>)/.test(content)) return content;
    return content.replace("</head>", '<script src="/assets/adaptive-release.js" defer></script></head>');
  });
  eleventyConfig.addPassthroughCopy("404.html");
  eleventyConfig.addPassthroughCopy("_redirects");
  eleventyConfig.addPassthroughCopy("_headers");
  eleventyConfig.addPassthroughCopy("robots.txt");
  // The installable app (owner, 2026-12-02): its settings file, its service
  // worker and its offline page. The worker must sit at the root, or it is
  // only allowed to look after part of the site.
  eleventyConfig.addPassthroughCopy("manifest.webmanifest");
  eleventyConfig.addPassthroughCopy("sw.js");
  eleventyConfig.addPassthroughCopy("_routes.json");
  eleventyConfig.addPassthroughCopy("offline.html");
  // The Play Store app (owner, 2026-12-03): assetlinks.json proves the app and
  // the website belong to the same owner, so the app opens with no browser bar.
  // Eleventy does not copy dot-folders by default, so name it explicitly.
  eleventyConfig.addPassthroughCopy(".well-known");

  // Purane pages ka header/footer nikaal kar base.njk wala naya laga do
  eleventyConfig.addTransform("syncChrome", function (content) {
    if (!(this.page && this.page.outputPath && this.page.outputPath.endsWith(".html"))) return content;
    if (!content.includes('<header class="site-header">')) return content; // yeh page pehle se base.njk use karta hai

    let out = content;

    const hStart = out.indexOf('<header class="site-header">');
    const hEnd = out.indexOf("</header>");
    if (hStart !== -1 && hEnd !== -1) {
      out = out.slice(0, hStart) + NEW_HEADER + out.slice(hEnd + "</header>".length);
    }

    const fStart = out.indexOf('<footer class="site-footer">');
    const fEnd = out.indexOf("</footer>", fStart);
    if (fStart !== -1 && fEnd !== -1) {
      out = out.slice(0, fStart) + NEW_FOOTER + out.slice(fEnd + "</footer>".length);
    }

    // Standalone plain page heads previously received reader-motif.webp here.
    // Article layouts already carry their original artwork or motif; preserve it.
    if (!out.includes('class="motif"')) {
      out = out.replace('<section class="pagehead">',
        '<section class="pagehead pagehead-practice">');
    }

    // Sidebar ko chalane ke liye nav.js chahiye. Purane pages me wo tag nahi hai,
    // isliye yahan jod dete hain — tabhi mobile ka hamburger aur submenu kaam karega.
    if (!out.includes("/assets/nav.js") && out.includes("</body>")) {
      out = out.replace("</body>", '<script src="/assets/nav.js" defer></script>\n</body>');
    }

    // Supabase auth glue on every page: header Login/name control + session.
    // Loads the vendored library, the (public) config, then our auth.js — in
    // that order. Never gates content; if unconfigured the header reads "Login".
    if (!out.includes("/assets/auth.js") && out.includes("</body>")) {
      out = out.replace("</body>",
        '<script src="/assets/pass-gate.js" defer></script>\n' +
        '<script src="/assets/supabase-2.118.0.js" defer></script>\n' +
        '<script src="/assets/supabase-config.js" defer></script>\n' +
        '<script src="/assets/auth.js" defer></script>\n' +
        '<script src="/assets/track.js" defer></script>\n</body>');
    }

    // The account bar (shared header) is wired by account-menu.js. Add it on its
    // own, not tied to the auth.js block above, so pages that already ship their
    // own auth.js (login, account) still get it. account-menu.js waits for
    // window.akAuth, so the load order does not matter.
    if (!out.includes("/assets/account-menu.js") && out.includes("</body>")) {
      out = out.replace("</body>", '<script src="/assets/account-menu.js" defer></script>\n</body>');
    }

    // The site-wide top bar (owner, 2026-11-29): a trial student's days-left countdown, or the
    // admin's live announcement. Its own block so every page gets it; it waits for window.akAuth.
    if (!out.includes("/assets/announce-bar.js") && out.includes("</body>")) {
      out = out.replace("</body>", '<script src="/assets/announce-bar.js" defer></script>\n</body>');
    }

    return out;
  });

  // SEO safety net (owner, 2026-11-19): every public page that Google may index gets a canonical
  // link and share tags (Open Graph + Twitter card). A page that already has a tag keeps its own;
  // this only fills the gaps, built from the page's own URL, <title> and meta description.
  // Pages marked noindex (admin, login, review, coming soon...) are left alone.
  eleventyConfig.addTransform("seoTags", function (content) {
    if (!(this.page && this.page.outputPath && this.page.outputPath.endsWith(".html"))) return content;
    if (!this.page.url || !content.includes("</head>")) return content;
    if (/<meta\s+name=["']robots["'][^>]*noindex/i.test(content)) return content;
    const url = "https://akexplained.com" + this.page.url;
    const title = (content.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1];
    const desc = (content.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i) || [])[1];
    const add = [];
    if (!/<link\s+rel=["']canonical["']/i.test(content)) add.push('<link rel="canonical" href="' + url + '">');
    if (!/property=["']og:title["']/i.test(content) && title) add.push('<meta property="og:title" content="' + title.trim() + '">');
    if (!/property=["']og:description["']/i.test(content) && desc) add.push('<meta property="og:description" content="' + desc + '">');
    if (!/property=["']og:image["']/i.test(content)) add.push('<meta property="og:image" content="' + SHARE_IMAGE + '">');
    if (!/property=["']og:url["']/i.test(content)) add.push('<meta property="og:url" content="' + url + '">');
    if (!/property=["']og:type["']/i.test(content)) add.push('<meta property="og:type" content="website">');
    if (!/name=["']twitter:card["']/i.test(content)) add.push('<meta name="twitter:card" content="summary_large_image">');
    if (!add.length) return content;
    return content.replace("</head>", add.join("\n") + "\n</head>");
  });

  // Link card on EVERY page, noindex ones too (owner, 2026-11-21: "har page ke link par vohi laga do").
  // seoTags above skips noindex pages (login, test, review, coming soon, admin...), so a shared link to
  // one of those used to show a card with no picture. Here every built page gets the card picture, its
  // size, its type and a plain alt text, and the wide "summary_large_image" card. The picture is 2:1;
  // Facebook and LinkedIn trim it to 1.91:1 (about 2.4% off each side), so all text and the logo stay
  // inside the middle of the art (checked 2026-11-21). A page that sets its own different og:image keeps
  // it, and gets no size tags.
  eleventyConfig.addTransform("shareImage", function (content) {
    if (!(this.page && this.page.outputPath && this.page.outputPath.endsWith(".html"))) return content;
    if (!content.includes("</head>")) return content;
    const add = [];
    const hasImage = /property=["']og:image["']/i.test(content);
    if (!hasImage) add.push('<meta property="og:image" content="' + SHARE_IMAGE + '">');
    if (!hasImage || content.includes('content="' + SHARE_IMAGE + '"')) {
      if (!/property=["']og:image:width["']/i.test(content)) add.push('<meta property="og:image:width" content="1200">');
      if (!/property=["']og:image:height["']/i.test(content)) add.push('<meta property="og:image:height" content="600">');
      if (!/property=["']og:image:type["']/i.test(content)) add.push('<meta property="og:image:type" content="image/jpeg">');
      if (!/property=["']og:image:alt["']/i.test(content)) add.push('<meta property="og:image:alt" content="' + SHARE_ALT + '">');
      if (!/name=["']twitter:card["']/i.test(content)) add.push('<meta name="twitter:card" content="summary_large_image">');
    }
    if (!add.length) return content;
    return content.replace("</head>", add.join("\n") + "\n</head>");
  });

  // The installable app, on EVERY built page (owner, 2026-12-02: "Android app ki building
  // start karo"). A phone can only offer "Add to home screen" when the page points at the
  // settings file, and the status bar only takes the site's colour from theme-color. This is
  // its own transform, not part of syncChrome above, because syncChrome stops early on a page
  // that carries no site header — and those pages are part of the app too.
  // A page that already sets one of these keeps its own.
  eleventyConfig.addTransform("appTags", function (content) {
    if (!(this.page && this.page.outputPath && this.page.outputPath.endsWith(".html"))) return content;
    if (!content.includes("</head>")) return content;
    const add = [];
    // Explicit opt-in: absent by default. Existing navigation/dashboard retain their normal behaviour.
    // This presentation flag is NOT an authorization check; the Edge API has its own default-off gate.
    if (process.env.QUOTE_WALL_BETA === "true") add.push('<meta name="ak-quote-wall-beta" content="enabled">');
    if (!/rel=["']manifest["']/i.test(content)) add.push('<link rel="manifest" href="/manifest.webmanifest">');
    if (!/name=["']theme-color["']/i.test(content)) add.push('<meta name="theme-color" content="' + THEME_COLOR + '">');
    if (!/rel=["']apple-touch-icon["']/i.test(content)) add.push('<link rel="apple-touch-icon" href="/assets/icon-192-v2.png">');
    // Play Store-only presentation is selected by the exact launching package,
    // not standalone mode (which would also redesign the owner's separate PWA).
    // Run in the head before rendering; every new rule is scoped to ak-android.
    if (!content.includes('/assets/android-mode.js')) {
      add.push('<script src="/assets/android-mode.js"></script>');
      add.push('<link rel="stylesheet" href="/assets/android-home.css">');
    }
    let out = add.length ? content.replace("</head>", add.join("\n") + "\n</head>") : content;
    if (!out.includes("/assets/pwa.js") && out.includes("</body>")) {
      out = out.replace("</body>", '<script src="/assets/pwa.js" defer></script>\n</body>');
    }
    return out;
  });

  // Cache se purani file na dikhe: har CSS/JS link me file ka chhota "version" jod do
  // (jaise /assets/site.css?v=1a2b3c4d). File badalte hi version badal jata hai,
  // isliye browser nayi file mangta hai — hard refresh ki zarurat nahi padti.
  const versions = new Map();
  const versionOf = (rel) => {
    if (!versions.has(rel)) {
      try {
        versions.set(rel, crypto.createHash("md5").update(fs.readFileSync(path.join(__dirname, rel))).digest("hex").slice(0, 8));
      } catch (e) { versions.set(rel, null); }
    }
    return versions.get(rel);
  };
  const reachEnabled = process.env.AK_REACH === "true";
  const measured = url => /^\/(?:$|(?:notes|exams|quizzes|login|pass|english-literature|literary-criticism|world-literature|privacy|video-lessons)\/)/.test(url);
  eleventyConfig.addTransform("reachConsent", function(content) {
    if (!reachEnabled || !this.page.outputPath?.endsWith(".html") || !measured(this.page.url)) return content;
    return content.replace("</body>", '<script src="/assets/reach.js" defer></script>\n</body>');
  });
  eleventyConfig.addTransform("cacheBust", function (content) {
    if (!(this.page && this.page.outputPath && this.page.outputPath.endsWith(".html"))) return content;
    return content.replace(/\b(href|src)="(\/assets\/[^"?#]+\.(?:css|js))"/g, (m, attr, url) => {
      const v = versionOf(url.slice(1));
      return v ? attr + '="' + url + "?v=" + v + '"' : m;
    });
  });

  eleventyConfig.on('eleventy.after', ({ dir, results }) => {
    if (!process.env.ELEVENTY_RUN_MODE || process.env.ELEVENTY_RUN_MODE === 'build') require('./tools/check-discovery')(results);
    if (reachEnabled) {
      const missing = fs.readFileSync('404.html', 'utf8');
      fs.writeFileSync(path.join(dir.output, '404.html'), missing.replace('</body>', '<script src="/assets/reach.js" data-reach-404 defer></script>\n</body>'));
    }
    const paths = results.filter(r => r.outputPath?.endsWith('.html') && measured(r.url)).map(r => r.url);
    fs.writeFileSync(path.join(dir.output, 'reach-paths.json'), JSON.stringify(reachEnabled ? paths : []));
    // Use the actual test pages for Last Result, including gated and custom
    // papers. Only public set identifiers and routes go into this index.
    const routes = Object.create(null);
    if (adaptiveRelease) {
      for (const {url, content} of results) {
        if (!/^\/(exams|quizzes\/mcq)\//.test(url) || url.endsWith('/review/')) continue;
        const tag = String(content).match(/<div\b[^>]*\sdata-cbt(?=\s|>)[^>]*>/)?.[0];
        if (!tag || tag.includes('data-mode="review"')) continue;
        const age = tag.match(/data-age="([^"]+)"/)?.[1];
        const key = tag.includes('data-custom') && age ? age + '-custom' : tag.match(/data-set="([^"]+)"/)?.[1];
        if (key) routes[key] = url;
      }
    }
    fs.writeFileSync(path.resolve(dir.output, 'assets/cbt-routes.json'), JSON.stringify({enabled:adaptiveRelease,routes}));
    require('./tools/build-offline-shell')(__dirname, dir.output, NEW_HEADER);
    // Raw isolated smoke page: no shared layout, Auth glue or PWA scripts.
    // Only this specific Cloudflare feature preview may publish it.
    const smokeDir = path.resolve(dir.output, "staging-smoke");
    const androidCbtDir = path.join(smokeDir, "android-cbt");
    const releaseClient = path.resolve(dir.output, "assets", "adaptive-release");
    if (adaptiveRelease) {
      fs.mkdirSync(releaseClient, { recursive: true });
      for (const file of ["phase5-client.mjs", "phase5-staging-auth.mjs", "phase7-instant-ui.mjs",
        "phase6-notebook-ui.mjs", "phase6-notebook.css", "phase8-dashboard-ui.mjs"]) {
        fs.copyFileSync(path.join(__dirname, "tools/adaptive-tracking", file), path.join(releaseClient, file));
      }
    } else fs.rmSync(releaseClient, { recursive: true, force: true });
    // Keep owner UI under /admin/ so the service worker always skips it.
    for (const file of ["phase8-admin-ui.mjs", "phase8-admin.css"]) {
      const dest = path.resolve(dir.output, "admin", "students", file);
      if (adaptiveRelease) fs.copyFileSync(path.join(__dirname, "tools/adaptive-tracking", file), dest);
      else fs.rmSync(dest, {force:true});
    }
    const association = path.resolve(dir.output, ".well-known", "assetlinks.json");
    fs.mkdirSync(path.dirname(association), { recursive: true });
    // Only the exact feature preview trusts the disposable test APK. Never add its key to the production origin.
    const stagingAssociation = process.env.CF_PAGES === "1" && process.env.CF_PAGES_BRANCH === "feature/adaptive-tracking-engine";
    fs.copyFileSync(path.join(__dirname, stagingAssociation ? "tools/adaptive-tracking/android-staging-twa/preview-assetlinks.json" : ".well-known/assetlinks.json"), association);
    if (stagingAssociation) {
      fs.mkdirSync(smokeDir, { recursive: true });
      fs.copyFileSync(path.join(__dirname, "tools/adaptive-tracking/phase11-browser-smoke.html"), path.join(smokeDir, "index.html"));
      fs.mkdirSync(path.join(smokeDir, "google"), { recursive: true });
      fs.copyFileSync(path.join(__dirname, "tools/adaptive-tracking/phase11-google-smoke.html"), path.join(smokeDir, "google", "index.html"));
      fs.mkdirSync(androidCbtDir, { recursive: true });
      for (const file of ["phase11-android-cbt.mjs", "phase5-staging-auth.mjs", "phase5-client.mjs"]) {
        fs.copyFileSync(path.join(__dirname, "tools/adaptive-tracking", file), path.join(androidCbtDir, file));
      }
    } else {
      fs.rmSync(androidCbtDir, { recursive: true, force: true });
      const google = path.join(smokeDir, "google", "index.html");
      if (fs.existsSync(google) && fs.readFileSync(google, "utf8").includes("PHASE11_HOSTED_GOOGLE_AUTH_SMOKE_OK")) fs.unlinkSync(google);
    }
    if (!(process.env.CF_PAGES === "1" && process.env.CF_PAGES_BRANCH === "feature/adaptive-tracking-engine") && fs.existsSync(path.join(smokeDir, "index.html"))) {
      const smoke = path.join(smokeDir, "index.html");
      if (fs.readFileSync(smoke, "utf8").includes("STAGING_LOGIN_OK")) fs.unlinkSync(smoke);
    }
  });

  return {
    dir: { input: ".", output: "_site", includes: "_includes", data: "_data" },
    htmlTemplateEngine: false,
    markdownTemplateEngine: false,
    templateFormats: ["html", "md", "njk"],
  };
};
