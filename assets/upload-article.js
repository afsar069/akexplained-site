/* ==========================================================
   AK Explained — owner-only "publish an article" page
   ----------------------------------------------------------
   /admin/upload-article/ par chalti hai (owner, 2026-11-26). Ek markdown
   file se notes article site par chadh jata hai: file repo ke
   notes/<slug>/index.md par likhi jati hai (Edge Function publish-article),
   Cloudflare Pages khud rebuild karta hai, aur 2-3 minute me article asli
   static page ban jata hai — poora design, Google ke liye indexable.

   MCQ paper se farq: wo database se turant khulta hai. Article ko rebuild
   chahiye, kyunki Google ko asli HTML page chahiye (CLAUDE.md rule 24).

   Yahan ke saare check SIRF jaldi feedback ke liye hain. Asli darwaza
   Edge Function hai: wahan admin hona, folder, slug, front matter aur
   <script> dobara jaanche jate hain. Browser ka code bypass ho sakta hai,
   wo nahi.

   Preview wahi markdown-it chalata hai jo site build karta hai (14.3.3,
   options { html: true } — Eleventy ka default), isliye preview aur asli
   page ek jaise padhte hain.

   Ye file auth.js se PEHLE chal sakti hai, isliye window.akAuth ka thoda
   intezaar — upload-paper.js aur cbt.js ki tarah.
   ========================================================== */
(function () {
  'use strict';

  var MAX_BYTES = 400 * 1024;
  const CHECK_WORKERS = 5;

  function whenAuth() {
    return new Promise(function (resolve) {
      var tries = 0;
      (function check() {
        if (window.akAuth) return resolve(window.akAuth);
        if (tries++ > 100) return resolve(null);
        setTimeout(check, 30);
      })();
    });
  }

  function el(id) { return document.getElementById(id); }

  /* ---------- the plan ----------
     Literary Theory / Cultural Studies / Indian Poetics ke planned chapters (naam + pata),
     build ke waqt #arPlan me daale jaate hain (_data/articlePlan.js). Inse page bata deta hai
     ki ye article kisi planned chapter ka hai ya nahi, aur uska pata plan se milta hai ya nahi.
     Milan na hone par article live to ho jata hai, par uska card "Coming soon" hi kehta rehta
     hai — wahi pehli publish par hua tha (owner, 2026-11-26). */
  var PLAN = (function () {
    try {
      var box = document.getElementById('arPlan');
      var data = box ? JSON.parse(box.textContent || '{}') : {};
      return Array.isArray(data.chapters) ? data.chapters : [];
    } catch (e) { return []; }
  })();

  function plain(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function show(x) { if (x) x.hidden = false; }
  function hide(x) { if (x) x.hidden = true; }

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* ---------- the file ---------- */

  var state = {
    content: '',       // file ka poora text (layout line jodne ke baad)
    front: {},         // front matter ke kuch kaam ke field
    body: '',          // article ka hissa
    name: '',          // file ka naam
    addedLayout: false,
    exists: false,     // is pate par pehle se article hai?
    blocking: 0,       // kitne check rok rahe hain
    images: {},        // gayab tasveer ka pata -> {data, bytes, w, h} (WebP me badla hua)
  };

  /* ---------- tasveerein ----------
     Gayab tasveer ke liye owner file chunta hai; yahin WebP me badal kar 200 KB se neeche
     laate hain (site ka niyam), phir article ke saath bhej dete hain. Column 720px ka hai,
     isliye 1600px se chaudi tasveer ka koi fayda nahi. (owner, 2026-11-26) */
  var IMG_MAX_BYTES = 200 * 1024;
  var IMG_MAX_WIDTH = 1600;

  function toWebp(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        var scales = [1, 0.85, 0.7, 0.55, 0.42];
        var qualities = [0.9, 0.82, 0.74, 0.66, 0.58, 0.5];
        var canvas = document.createElement('canvas');
        var si = 0, qi = 0;

        function attempt() {
          var base = Math.min(img.naturalWidth, IMG_MAX_WIDTH);
          var w = Math.max(1, Math.round(base * scales[si]));
          var h = Math.max(1, Math.round(img.naturalHeight * (w / img.naturalWidth)));
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          canvas.toBlob(function (blob) {
            if (!blob || blob.type !== 'image/webp') return reject(new Error('This picture could not be read.'));
            if (blob.size <= IMG_MAX_BYTES) return done(blob, w, h);
            qi++;
            if (qi >= qualities.length) { qi = 0; si++; }
            if (si >= scales.length) return reject(new Error('Choose a smaller image. The limit is 200 KB after compression.'));
            attempt();
          }, 'image/webp', qualities[qi]);
        }

        function done(blob, w, h) {
          var reader = new FileReader();
          reader.onload = function () {
            var out = String(reader.result || '');
            resolve({ data: out.replace(/^data:[^,]*,/, ''), bytes: blob.size, w: w, h: h });
          };
          reader.onerror = function () { reject(new Error('This picture could not be read.')); };
          reader.readAsDataURL(blob);
        }

        attempt();
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('That file is not a picture this page can read.'));
      };
      img.src = url;
    });
  }

  function slugify(s) {
    return String(s || '').toLowerCase()
      .replace(/[‘’'"]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80);
  }

  /* Front matter ka chhota reader. Poora YAML parse nahi karte — sirf wahi
     top-level field padhte hain jo page par dikhane aur jaanchne hain.
     Baaki sab Eleventy padhta hai. */
  function readFront(text) {
    var out = { ok: false, fields: {}, front: '', body: text };
    if (text.slice(0, 3) !== '---') return out;
    var end = text.indexOf('\n---', 3);
    if (end === -1) return out;
    out.ok = true;
    out.front = text.slice(3, end);
    out.body = text.slice(end + 4);
    out.front.split('\n').forEach(function (line) {
      var m = line.match(/^([A-Za-z_][A-Za-z0-9_]*):[ \t]*(.*)$/);
      if (!m) return;                       // nested lines (list, object) chhod do
      var v = m[2].trim();
      if (v.charAt(0) === '"') {
        try { v = JSON.parse(v); } catch (_) { v = v.slice(1, -1); }
      } else if (v.charAt(0) === "'") v = v.slice(1, -1).replace(/''/g, "'");
      out.fields[m[1]] = v;
    });
    return out;
  }

  var editor = window.articleEditor;
  var versions = new Map(), conflicts = new Map();
  var ownerId, drafts;
  function setupDrafts(article) {
    if (!window.articleDrafts || !ownerId) return;
    drafts = window.articleDrafts({
      owner: ownerId, article: article,
      dirty: function () { return dirty; },
      snapshot: function () {
        var content = visual && !el('arImport').open ? editor.serialize() : el('arPaste').value;
        if (!content) return null;
        var images = {};
        Object.keys(state.images).forEach(function (path) {
          if (content.includes(path)) images[path] = state.images[path];
        });
        return { content:content, images:images, title:readFront(content).fields.title,
          slug:slug(), folder:folder(), version:versions.get(pageUrl()) };
      },
      outdated: function (copy) { return copy.version && copy.version !== versions.get(pageUrl()); },
      restore: function (copy, lockedUrl) {
        if (!lockedUrl) {
          el('arFolder').value = copy.folder;
          el('arSlug').value = copy.slug;
        }
        state.images = copy.images;
        el('arReplace').checked = false;
        setContent(copy.content, '');
        dirty = true;
        if (visual) invalidate();
        if (visual) editor.status('Restored as a draft. Check the preview before publishing.');
      },
      history: async function () {
        return (await readArticle(slug(),folder(),'article-history')).revisions;
      },
      revision: async function (id) {
        var data = await readArticle(slug(),folder(),'read-revision',id);
        if (!data) return null;
        return { content:data.content, images:{} };
      }
    });
    if (state.content) drafts.ready(visual);
  }

  function validVersion(value) {
    return typeof value === 'string' && /^[0-9a-f]{40}$/.test(value);
  }

  function syncConflict() {
    var reason = conflicts.get(pageUrl());
    el('arConflict').hidden = !reason;
    if (!reason) return false;
    el('arConflictReason').textContent = reason;
    el('arLatest').href = '/admin/upload-article/?edit=' + encodeURIComponent(slug()) +
      (folder() ? '&folder=' + encodeURIComponent(folder()) : '');
    hide(el('arGo'));
    return true;
  }

  function downloadCopy() {
    var text = visual ? editor.serialize() : el('arPaste').value;
    if (!text) return;
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], {type:'text/markdown;charset=utf-8'}));
    a.download = slug() + '-my-edits.md';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 30000);
  }
  var visual = false, dirty = false, pending = false, revision = 0;

  function invalidate() {
    dirty = pending = true;
    if (drafts) drafts.change();
    revision++;
    hide(el('arGo'));
    hide(el('arDone'));
    hide(el('arChecksCard'));
    hide(el('arPreviewCard'));
    hide(el('arPicsCard'));
    el('arButton').disabled = true;
    el('arImport').open = false;
  }

  function review(content) {
    var read = readFront(content);
    state.content = el('arPaste').value = content;
    state.front = read.fields;
    state.body = read.body;
    state.frontOk = read.ok;
    pending = false;
    if (!slug()) el('arSlug').value = slugify(state.front.title);
    updateUrl();
    show(el('arWhere'));
    show(el('arChecksCard'));
    runChecks();
    renderPreview();
  }

  function setContent(text, name) {
    text = text.replace(/\r\n?/g, '\n');
    pending = false;
    state.name = name || '';
    state.addedLayout = false;
    var read = readFront(text);

    // layout line na ho to jod do (bina iske page article ka design nahi leta),
    // aur neeche check me saaf saaf bata do ki jodi gayi hai.
    if (read.ok && !read.fields.layout) {
      text = '---\nlayout: base.njk' + text.slice(3);
      state.addedLayout = true;
      read = readFront(text);
    }

    state.content = text;
    state.front = read.fields;
    state.body = read.body;
    state.frontOk = read.ok;

    el('arPaste').value = text;
    visual = !!editor && editor.load(text, read, {
      review: review, invalidate: invalidate, images: state.images, toWebp: toWebp
    });
    el('arImport').open = !visual;
    if (drafts) drafts.ready(visual);
    if (!visual) fileError('This file cannot be opened visually. Your original text is below.');
    hide(el('arStart'));

    // slug: file ke naam se, warna title se
    var guess = '';
    var base = String(name || '').replace(/\.(md|markdown|txt)$/i, '');
    // File ka naam aksar "index_<vishay>.md" hota hai (owner, 2026-11-26). "index" sirf
    // file ka naam hai, pate ka hissa nahi — hata do, warna pata
    // /notes/index-phenomenology-hermeneutics/ jaisa ban jata hai.
    base = base.replace(/^index[-_\s]+/i, '');
    if (base && base.toLowerCase() !== 'index') guess = slugify(base);
    if (!guess) guess = slugify(read.fields.title || '');
    var slugBox = el('arSlug');
    if (slugBox && !slugBox.value) slugBox.value = guess;

    show(el('arWhere'));
    show(el('arChecksCard'));
    hide(el('arPreviewCard'));
    hide(el('arDone'));
    updateUrl();
    runChecks();
  }

  function fileError(msg) {
    var box = el('arFileError');
    if (!box) return;
    if (!msg) { hide(box); box.textContent = ''; return; }
    box.textContent = msg;
    show(box);
  }

  function wireFile() {
    window.addEventListener('beforeunload', function (event) {
      if (dirty) { if (drafts) drafts.flush(); event.preventDefault(); event.returnValue = ''; }
    });
    el('arBack').onclick = function () {
      (visual ? el('arWriter') : el('arImport')).scrollIntoView({block:'start'});
    };
    el('arNew').onclick = function () {
      setContent('---\nlayout: base.njk\ntitle: ""\ndescription: ""\n---\n\n', '');
      if (visual) {
        hide(el('arGo')); hide(el('arChecksCard'));
        dirty = false;
        el('arTitle').focus();
      }
    };
    el('arImport').addEventListener('toggle', function () {
      if (!this.open || !visual || !pending) return;
      var current = editor.serialize();
      if (current) el('arPaste').value = current;
      else this.open = false;
    });
    var input = el('arFile');
    if (input) {
      input.addEventListener('change', function () {
        fileError('');
        var f = input.files && input.files[0];
        if (!f) return;
        if (f.size > MAX_BYTES) {
          fileError('This file is too big (' + Math.round(f.size / 1024) + ' KB). The limit is 400 KB.');
          return;
        }
        var reader = new FileReader();
        reader.onload = function () {
          if (dirty && !window.confirm('Replace your unpublished changes with this file?')) return;
          setContent(String(reader.result || ''), f.name);
          dirty = true;
          if (drafts) drafts.change();
        };
        reader.onerror = function () { fileError('That file could not be read. Please try again.'); };
        reader.readAsText(f);
      });
    }
    var paste = el('arPaste');
    if (paste) {
      paste.addEventListener('input', function () {
        dirty = true;
        if (drafts) drafts.change();
        revision++;
        hide(el('arGo'));
        hide(el('arPreviewCard'));
        hide(el('arChecksCard'));
      });
      paste.addEventListener('change', function () {
        fileError('');
        setContent(paste.value, '');
      });
    }
  }

  /* ---------- where it goes ---------- */

  function folder() {
    var sel = el('arFolder');
    return sel ? sel.value : '';
  }

  function slug() {
    var box = el('arSlug');
    return box ? box.value.trim().toLowerCase() : '';
  }

  function pageUrl() {
    var f = folder();
    return '/notes/' + (f ? f + '/' : '') + slug() + '/';
  }

  function updateUrl() {
    var note = el('arUrlPreview');
    var s = slug();
    syncConflict();
    if (!note) return;
    if (!s) { note.innerHTML = '<strong>Web address:</strong> not set yet.'; return; }
    note.innerHTML = '<strong>Web address:</strong> akexplained.com' + esc(pageUrl());
  }

  // Pin the version on first contact, including imports that target an existing URL.
  // A later preview must never silently adopt a different version.
  async function readArticle(name, kind, action, id) {
    var cfg = window.AK_SUPABASE || {};
    var s = await window.akAuth.session();
    if (!s || !s.access_token || !s.user || s.user.id !== ownerId) throw Error('Sign in again with the original account.');
    var res = await fetch(cfg.url + '/functions/v1/publish-article', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + s.access_token, 'apikey': cfg.publishableKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: action || 'read', revision: id, folder: kind, slug: name })
    });
    var data = await res.json();
    if (res.status === 404 && data.code === 'article_missing') return null;
    if (action === 'article-history' && res.ok && Array.isArray(data.revisions)) return data;
    if (!res.ok || !data.ok || !data.content) throw Error(data.error || 'Could not open this article.');
    if (!validVersion(data.version)) throw Error('The update service needs a newer version. Please try again later.');
    return data;
  }

  async function checkExists() {
    var url = pageUrl();
    if (versions.has(url)) return true;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug())) return false;
    var article = await readArticle(slug(), folder());
    if (!article) return false;
    if (!versions.has(url)) versions.set(url, article.version);
    return true;
  }

  /* ---------- the checks ---------- */

  /* Report ki ek line. Classes site ki apni hain: .uprep li.ok / .warn / .no / .info
     (nishaan CSS ::before se aata hai, markup me nahi). */
  function row(kind, text) {
    return '<li class="' + kind + '">' + text + '</li>';
  }

  // article me jo tasveerein aur site ke andar ke link hain, unke pate nikaalo
  function refs(text) {
    var imgs = [], links = [], m;
    var reImgMd = /!\[[^\]]*\]\(([^)\s]+)/g;
    var reImgTag = /<img\b[^>]*\bsrc="([^"]+)"/gi;
    var reSrcset = /\bsrcset="([^"]+)"/gi;
    var reLinkMd = /(^|[^!])\[[^\]]*\]\((\/[^)\s]*)/g;
    var reLinkTag = /<a\b[^>]*\bhref="(\/[^"]*)"/gi;
    while ((m = reImgMd.exec(text))) if (m[1].charAt(0) === '/') imgs.push(m[1]);
    while ((m = reImgTag.exec(text))) if (m[1].charAt(0) === '/') imgs.push(m[1]);
    while ((m = reSrcset.exec(text))) {
      m[1].split(',').forEach(function (part) {
        var p = part.trim().split(/\s+/)[0];
        if (p && p.charAt(0) === '/') imgs.push(p);
      });
    }
    // Read rendered links, including references and relative paths, without loading preview resources.
    if (window.markdownit) {
      const template = document.createElement('template');
      template.innerHTML = window.markdownit({html:true}).render(state.body);
      for (const a of template.content.querySelectorAll('a[href]')) {
        const href = a.getAttribute('href').trim();
        if (!href || href.startsWith('#')) continue;
        try {
          const url = new URL(href, new URL(pageUrl(), location.origin));
          if (url.origin === location.origin || url.origin === 'https://akexplained.com') {
            if (!url.pathname.startsWith('//')) links.push(url.pathname + url.search);
          }
        } catch (_) { /* Ignore malformed addresses outside the site. */ }
      }
    } else {
      while ((m = reLinkMd.exec(text))) links.push(m[2]);
      while ((m = reLinkTag.exec(text))) links.push(m[1]);
    }
    const local = paths => [...new Set(paths.map(p => p.split('#')[0]).filter(p => {
      try { return p && new URL(p, location.origin).origin === location.origin; }
      catch (_) { return false; }
    }))];
    return { imgs:local(imgs), links:local(links) };
  }

  async function checkPaths(paths, version) {
    const found = [];
    let cursor = 0;
    async function worker() {
      while (version === revision && cursor < paths.length) {
        const path = paths[cursor++];
        if (state.images[path]) {
          found.push({path, ok:!!state.images[path].saved});
          continue;
        }
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 12000);
        try {
          const response = await fetch(path, {cache:'no-store', signal:controller.signal});
          found.push({path, ok:response.ok, status:response.status});
        } catch (_) {
          found.push({path, ok:false, status:0});
        } finally { clearTimeout(timeout); }
      }
    }
    await Promise.all(Array.from({length:Math.min(CHECK_WORKERS, paths.length)}, worker));
    return found;
  }

  function runChecks() {
    if (pending) return;
    var version = ++revision;
    el('arButton').disabled = true;
    hide(el('arGo'));
    var list = el('arChecks');
    if (!list) return;
    var out = [];
    state.blocking = 0;
    function bad(t) { state.blocking++; out.push(row('no', t)); }
    function warn(t) { out.push(row('warn', t)); }
    function ok(t) { out.push(row('ok', t)); }

    var f = state.front || {};

    if (!state.frontOk) {
      bad('The heading block at the top is missing or not closed. An article starts with three dashes, then title, description and so on, then three dashes again.');
      list.innerHTML = out.join('');
      afterChecks();
      return;
    }
    if (!state.body.trim()) bad('Write the article before publishing.');
    if (Object.keys(state.images).filter(function (path) { return !state.images[path].saved && state.body.includes(path); }).length > 10)
      bad('You can add up to 10 new pictures at a time.');

    if (f.title) ok('Title: <strong>' + esc(f.title) + '</strong>');
    else bad('There is no title in the heading block.');

    if (!f.description) {
      bad('There is no description. Google shows this line under the heading, so an article needs one.');
    } else if (f.description.length < 50 || f.description.length > 160) {
      warn('The description is ' + f.description.length + ' letters long. Between 50 and 160 reads best on Google.');
    } else {
      ok('Description: ' + f.description.length + ' letters, a good length.');
    }

    if (state.addedLayout) warn('The file did not say <code>layout: base.njk</code>, so that line was added for you. Without it the page would not use the article design.');
    else if (f.layout === 'base.njk') ok('It uses the article design (<code>layout: base.njk</code>).');
    else warn('The layout line says <code>' + esc(f.layout) + '</code>, not <code>base.njk</code>. Check that this is what you want.');

    if (f.eyebrow) ok('Small label above the heading: ' + esc(f.eyebrow));
    else warn('There is no small label above the heading (<code>eyebrow</code>). The page works without it.');

    if (!f.updated) warn('There is no date (<code>updated</code>). The page will show no "last updated" line.');

    var s = slug();
    if (!s) bad('The web address is empty.');
    else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)) bad('The web address may use only small letters, numbers and hyphens, for example my-new-article.');
    else ok('Web address: akexplained.com' + esc(pageUrl()));

    if (/^#\s/m.test(state.body)) {
      bad('The article has a line starting with a single <code>#</code>. The page makes the big heading from the title, so a second one would be wrong on Google. Use <code>##</code> for the first heading inside the article.');
    } else {
      var h2 = (state.body.match(/^##\s/gm) || []).length;
      if (h2) ok(h2 + ' section heading' + (h2 === 1 ? '' : 's') + ' inside the article.');
      else warn('The article has no section headings (<code>##</code>). A long article reads better with them.');
    }

    if (/<script\b/i.test(state.content)) bad('The file has a <code>&lt;script&gt;</code> tag. An article page may not carry one.');

    // Kya ye kisi planned chapter ka article hai, aur pata wahi hai jo plan me likha hai?
    if (PLAN.length && s && !folder()) {
      var bySlug = null, byName = null;
      for (var i = 0; i < PLAN.length; i++) {
        if (PLAN[i].slug === s) bySlug = PLAN[i];
        if (f.title && plain(PLAN[i].title) === plain(f.title)) byName = PLAN[i];
      }
      if (bySlug) {
        ok('This is the planned address for <strong>' + esc(bySlug.series) + '</strong>, chapter ' + bySlug.n +
           ' (' + esc(bySlug.title) + '). Its card will open by itself.');
      } else if (byName) {
        warn('The plan has a chapter called <strong>' + esc(byName.title) + '</strong> (' + esc(byName.series) +
             ', chapter ' + byName.n + ') at the address <code>/notes/' + esc(byName.slug) + '/</code>. ' +
             'This file is going to <code>' + esc(pageUrl()) + '</code> instead. Both work, but the chapter&rsquo;s card ' +
             'will keep saying &ldquo;Coming soon&rdquo; until the two match. Either change the address above, or publish ' +
             'and tell Claude to point the plan at this address.');
      }
    }

    var bytes = new Blob([state.content]).size;
    if (bytes > MAX_BYTES) bad('The file is too big (' + Math.round(bytes / 1024) + ' KB). The limit is 400 KB.');
    else ok('Size: ' + Math.round(bytes / 1024) + ' KB.');

    var words = state.body.replace(/<[^>]*>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
    ok('About ' + words + ' words, roughly ' + Math.max(1, Math.round(words / 200)) + ' min read.');

    list.innerHTML = out.join('');

    // Jo cheezein site se poochhni hain (pehle se maujood article, tasveerein, link)
    var r = refs(state.content);
    var toCheck = [...new Set(r.imgs.concat(r.links))];
    list.innerHTML += row('info', 'Checking ' + toCheck.length + ' internal addresses…');
    Promise.all([checkExists(), checkPaths(toCheck, version)]).then(function ([exists, found]) {
      if (version !== revision) return;
      state.exists = exists;

      var extra = [];
      if (exists) {
        extra.push(row('warn', 'An article is already at this address. Check the replace box before publishing.'));
        show(el('arReplaceWrap'));
      } else {
        hide(el('arReplaceWrap'));
        var cb = el('arReplace');
        if (cb) cb.checked = false;
        extra.push(row('ok', 'This address is free &mdash; it will be a new article.'));
      }

      var missingImgs = found.filter(function (x) { return r.imgs.indexOf(x.path) !== -1 && !x.ok; });
      var missingLinks = found.filter(function (x) { return r.links.includes(x.path) && !x.ok; });

      if (r.imgs.length) {
        var waiting = missingImgs.filter(function (x) { return !state.images[x.path]; });
        var picked = missingImgs.length - waiting.length;
        if (waiting.length) {
          state.blocking += 1;
          extra.push(row('no', waiting.length + ' of the ' + r.imgs.length + ' pictures are not on the website yet: ' +
            waiting.map(function (x) { return '<code>' + esc(x.path) + '</code>'; }).join(', ') +
            '. Choose them below, or take them out of the file &mdash; otherwise the article shows empty boxes.'));
        } else if (picked) {
          extra.push(row('ok', picked + ' new picture' + (picked === 1 ? '' : 's') + ' will be saved with this article; the rest are already on the website.'));
        } else {
          extra.push(row('ok', 'All ' + r.imgs.length + ' picture' + (r.imgs.length === 1 ? ' is' : 's are') + ' on the website.'));
        }
      }
      renderPics(missingImgs.map(function (x) { return x.path; }));
      if (r.links.length) {
        if (missingLinks.length) {
          extra.push(row('warn', missingLinks.length + ' of the ' + r.links.length + ' internal links could not be confirmed. ' +
            missingLinks.map(function (x) { return '<code>' + esc(x.path) + '</code> (' + (x.status || 'unreachable') + ')'; }).join(', ') +
            '. That is fine if the page is still coming; otherwise fix the link.'));
        } else {
          extra.push(row('ok', 'All ' + r.links.length + ' link' + (r.links.length === 1 ? '' : 's') + ' inside the article open a real page.'));
        }
      }
      list.innerHTML = out.join('') + extra.join('');
      afterChecks();
    }).catch(function (error) {
      if (version !== revision) return;
      bad(esc(error.message || 'Could not check this article. Check the preview again.'));
      list.innerHTML = out.join('');
      afterChecks();
    });
  }

  /* Gayab tasveeron ka card: har pate ki ek line, aur uske liye file chunne ka box.
     Sirf /assets/... .webp pata yahan se bhara ja sakta hai (site ka niyam, aur function
     bhi yahi maanta hai); kisi aur roop ka pata ho to line bata deti hai kya karna hai. */
  function renderPics(paths) {
    var card = el('arPicsCard');
    var list = el('arPics');
    if (!card || !list) return;
    if (!paths.length) { hide(card); list.innerHTML = ''; return; }

    list.innerHTML = paths.map(function (p, i) {
      var fixable = /^\/assets\/[A-Za-z0-9/_-]+\.webp$/.test(p);
      var got = state.images[p];
      var status = got
        ? '<span class="arpic-ok">Ready &mdash; ' + Math.round(got.bytes / 1024) + ' KB, ' + got.w + ' &times; ' + got.h + '</span>'
        : (fixable ? '<span class="arpic-wait">No picture chosen yet</span>'
                   : '<span class="arpic-bad">This address is not a .webp file inside /assets/, so it cannot be added here. Change the address in the article, or ask Claude.</span>');
      return '<li><code>' + esc(p) + '</code>' + status +
        (fixable && !got ? '<input type="file" accept="image/*" data-pic="' + i + '">' : '') + '</li>';
    }).join('');

    Array.prototype.forEach.call(list.querySelectorAll('input[data-pic]'), function (input) {
      var path = paths[Number(input.getAttribute('data-pic'))];
      input.addEventListener('change', function () {
        var f = input.files && input.files[0];
        if (!f) return;
        var line = input.parentNode;
        var mark = line.querySelector('span');
        if (mark) { mark.className = 'arpic-wait'; mark.textContent = 'Making it smaller…'; }
        toWebp(f).then(function (out) {
          state.images[path] = out;
          dirty = true;
          if (drafts) drafts.change();
          runChecks();
        }).catch(function (e) {
          if (mark) { mark.className = 'arpic-bad'; mark.textContent = (e && e.message) || 'That picture could not be used.'; }
        });
      });
    });
    show(card);
  }

  function afterChecks() {
    if (syncConflict()) return;
    var go = el('arGo');
    var btn = el('arButton');
    var sum = el('arSummary');
    show(go);
    if (state.blocking) {
      if (btn) btn.disabled = true;
      if (sum) sum.innerHTML = '<strong>' + state.blocking + ' thing' + (state.blocking === 1 ? '' : 's') + ' above must be fixed first.</strong> Edit the article and check the preview again.';
      return;
    }
    if (btn) {
      btn.textContent = state.exists ? 'Update article' : 'Publish this article';
      btn.disabled = false;
    }
    if (sum) {
      sum.innerHTML = state.exists
        ? 'This will <strong>replace</strong> the article at akexplained.com' + esc(pageUrl()) + '.'
        : 'This will publish a <strong>new</strong> article at akexplained.com' + esc(pageUrl()) + '.';
    }
  }

  /* ---------- the preview ---------- */

  function renderPreview() {
    var box = el('arPvBody');
    if (!box) return;
    var html = '';
    if (window.markdownit) {
      // Site ka build bhi markdown-it ko inhi options se chalata hai (Eleventy default).
      html = window.markdownit({ html: true }).render(state.body);
    } else {
      html = '<p>The preview tool did not load, so the text is shown as it is.</p><pre>' + esc(state.body) + '</pre>';
    }
    if (editor) {
      box.innerHTML = editor.clean(html);
      editor.pictures(box);
    } else box.textContent = state.body;
    var f = state.front || {};
    el('arPvTitle').textContent = f.title || '';
    el('arPvDesc').textContent = f.description || '';
    var eb = el('arPvEyebrow');
    eb.textContent = f.eyebrow || '';
    eb.hidden = !f.eyebrow;
    show(el('arPreviewCard'));
    box.closest('.arpreview').scrollTop = 0;
    el('arPreviewCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- publishing ---------- */

  function publish(auth) {
    if (syncConflict() || pending || state.blocking || el('arButton').disabled) return;
    if (state.exists && !el('arReplace').checked) {
      el('arError').textContent = 'Tick the replace box to confirm this update.';
      show(el('arError'));
      return;
    }
    el('arBody').inert = true;
    var btn = el('arButton');
    var errBox = el('arError');
    hide(errBox);
    if (btn) { btn.disabled = true; btn.textContent = 'Publishing…'; }

    var cfg = window.AK_SUPABASE || {};
    return auth.session().then(function (s) {
      var token = s && s.access_token;
      if (!token || !s.user || s.user.id !== ownerId) throw new Error('Sign in again with the original account.');
      return fetch(cfg.url + '/functions/v1/publish-article', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + token, 'apikey': cfg.publishableKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: state.exists ? 'update' : 'publish',
          version: versions.get(pageUrl()),
          folder: folder(),
          slug: slug(),
          content: state.content,
          replace: state.exists && el('arReplace').checked,
          // sirf wahi tasveerein jinka pata is article me sach me likha hai
          images: Object.keys(state.images)
            .filter(function (p) { return !state.images[p].saved && state.content.indexOf(p) !== -1; })
            .map(function (p) { return { path: p, data: state.images[p].data }; })
        })
      });
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        return { ok: res.ok, status: res.status, data: data };
      });
    }).then(function (r) {
      if (btn) { btn.textContent = state.exists ? 'Update article' : 'Publish this article'; btn.disabled = false; }
      if (r.status === 409) {
        conflicts.set(pageUrl(), r.data.code === 'article_conflict' ? r.data.error :
          'Another article was saved at this address. Your changes have not been published.');
        syncConflict();
        hide(el('arDone'));
        if (visual) editor.status('A newer version is available. Your changes are still here.', true);
        el('arConflict').scrollIntoView({block:'center'});
        return;
      }
      if (!r.ok || !r.data.ok) {
        var msg = r.data && r.data.error ? r.data.error : 'The article could not be published (' + r.status + ').';
        if (errBox) { errBox.textContent = msg; show(errBox); }
        done(false, msg);
        return;
      }
      dirty = false;
      if (drafts) drafts.published(pageUrl());
      if (validVersion(r.data.version)) versions.set(pageUrl(), r.data.version);
      else conflicts.set(pageUrl(), 'Your article was saved. Reopen it before making another update.');
      state.exists = true;
      el('arSlug').readOnly = el('arFolder').disabled = true;
      el('arReplace').checked = true;
      hide(el('arGo'));
      Object.keys(state.images).forEach(function (path) {
        if (state.content.includes(path)) state.images[path].saved = true;
      });
      if (visual) editor.status('Saved. The website is rebuilding.');
      done(true, '', r.data);
    }).catch(function (e) {
      if (btn) { btn.textContent = state.exists ? 'Update article' : 'Publish this article'; btn.disabled = false; }
      var msg = (e && e.message) || 'The article could not be published.';
      if (errBox) { errBox.textContent = msg; show(errBox); }
      done(false, msg);
    }).finally(function () { el('arBody').inert = false; });
  }

  function done(okay, errMsg, data) {
    var card = el('arDone');
    var verdict = el('arVerdict');
    var rep = el('arDoneReport');
    var title = el('arDoneTitle');
    show(card);

    if (!okay) {
      title.textContent = 'Not published';
      verdict.className = 'upverdict is-no';
      verdict.textContent = 'The save was not confirmed. Check the article before trying again.';
      rep.innerHTML = row('no', esc(errMsg));
      hide(el('arCheckBtn'));
      showCopy('Publishing an article failed on /admin/upload-article/.\n\nAddress: ' + pageUrl() +
        '\nFile: ' + (state.name || '(pasted)') +
        '\nMessage: ' + errMsg);
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    title.textContent = 'Saved for publishing';
    verdict.className = 'upverdict is-ok';
    verdict.textContent = data.replaced
      ? 'Saved. This replaced the article that was there.'
      : 'Saved. The new article is on its way to the website.';
    var url = data.url || pageUrl();
    var pics = (data.images && data.images.length)
      ? [row('ok', data.images.length + ' picture' + (data.images.length === 1 ? '' : 's') + ' saved with it: ' +
          data.images.map(function (p) { return '<code>' + esc(p) + '</code>'; }).join(', '))]
      : [];
    rep.innerHTML = [
      row('ok', 'Saved to the website&rsquo;s files' + (data.commit ? ' (' + esc(data.commit) + ')' : '') + '.')].concat(pics).concat([
      row('ok', 'Address: <a href="' + esc(url) + '">akexplained.com' + esc(url) + '</a>'),
      row('warn', 'The website is building now. The page is usually ready in about two to three minutes. This page will check automatically.')
    ]).join('');
    hide(el('arCopy'));
    window.akWatchPublication('ar', url, async get => {
      const versions = await (await get('/admin/articles/versions.json')).json();
      return validVersion(data.version) && versions[url] === data.version;
    });
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function showCopy(text) {
    var box = el('arCopy');
    var area = el('arCopyText');
    if (!box || !area) return;
    area.value = text;
    show(box);
    var btn = el('arCopyBtn');
    btn.onclick = function () {
      area.select();
      var note = el('arCopyNote');
      function said(msg) { if (note) note.textContent = msg; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(area.value).then(function () { said('Copied.'); }, function () { said('Press Ctrl+C to copy.'); });
      } else {
        said('Press Ctrl+C to copy.');
      }
    };
  }

  /* ---------- ek published article ko kholna (owner, 2026-11-26) ----------
     /admin/articles/ ka Edit button yahan ?edit=<slug>&folder=ages ke saath bhejta hai.
     Function se uska text wapas maangte hain (sirf admin ko milta hai), box me daal dete hain,
     replace tick kar dete hain — phir baaki sab wahi: checks, preview, Publish. */
  function openForEdit(slug, folder) {
    var notice = el('arEditing');
    var url = '/notes/' + (folder ? folder + '/' : '') + slug + '/';
    hide(el('arStart')); hide(el('arImport'));
    if (notice) { notice.textContent = 'Opening ' + url + ' …'; show(notice); }

    return readArticle(slug, folder).then(function (data) {
      if (!data) throw Error('There is no article at this address.');
      versions.set(url, data.version);
      var fsel = el('arFolder');
      if (fsel) fsel.value = folder;
      var sbox = el('arSlug');
      if (sbox) sbox.value = slug;
      sbox.readOnly = fsel.disabled = true;
      show(el('arImport'));
      var paste = el('arPaste');
      if (paste) paste.value = data.content;
      setContent(data.content, slug + '.md');
      setupDrafts(url);
      var cb = el('arReplace');
      if (cb) cb.checked = true;
      if (notice) {
        notice.innerHTML = 'You are changing the article at <strong>' + esc(url) + '</strong>. ' +
          'Review your changes before publishing.';
      }
    }).catch(function (e) {
      show(el('arStart')); show(el('arImport'));
      setupDrafts('');
      if (notice) notice.textContent = (e && e.message) || 'That article could not be opened.';
    });
  }

  /* ---------- start ---------- */

  function start() {
    var notice = el('arNotice');
    whenAuth().then(function (auth) {
      if (!auth || !auth.configured || !auth.client) {
        notice.textContent = 'You are not allowed to use this page.';
        return;
      }
      auth.session().then(function (s) {
        if (!s || !s.user) {
          notice.textContent = 'You are not allowed to use this page.';
          return;
        }
        auth.client.from('paper_admins').select('user_id').maybeSingle().then(function (res) {
          if (res.error || !res.data) {
            notice.textContent = 'You are not allowed to use this page.';
            return;
          }
          hide(notice);
          show(el('arBody'));
          ownerId = s.user.id;
          el('arDownload').onclick = downloadCopy;
          wireFile();
          function addressChanged() {
            if (state.content && drafts) { dirty = true; drafts.change(); }
          }
          el('arFolder').addEventListener('change', addressChanged);
          el('arSlug').addEventListener('input', addressChanged);
          var fsel = el('arFolder');
          if (fsel) fsel.addEventListener('change', function () { el('arReplace').checked = false; updateUrl(); if (state.content) runChecks(); });
          var sbox = el('arSlug');
          if (sbox) {
            sbox.addEventListener('input', function () {
              revision++;
              hide(el('arGo'));
              el('arReplace').checked = false;
              updateUrl();
            });
            sbox.addEventListener('change', function () { if (state.content) runChecks(); });
          }
          var pv = el('arPreviewBtn');
          if (pv) pv.addEventListener('click', renderPreview);
          var go = el('arButton');
          if (go) go.addEventListener('click', function () { publish(auth); });

          // /admin/articles/ se "Edit" dabaya gaya ho to wo article khol do
          var qs = new URLSearchParams(window.location.search);
          var want = (qs.get('edit') || '').trim().toLowerCase();
          var wantFolder = (qs.get('folder') || '').trim();
          if (want && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(want) && (wantFolder === '' || wantFolder === 'ages')) {
            openForEdit(want, wantFolder);
          } else setupDrafts('');
        }, function () { notice.textContent = 'You are not allowed to use this page.'; });
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
