/* ==========================================================
   AK Explained — owner-only "publish a free Paper 1 PYQ" page
   ----------------------------------------------------------
   /admin/upload-paper1-free/ par chalti hai (owner, 2026-12-03: "UGC NET paper 1 PYQ ke liye free aur login dono engine ...
   un questions me koi tag nahi lagana padta"). Free paper ek PUBLIC file hoti hai
   (assets/questions/ugc-net-paper-1-<year>-<mon>[-<label>].json), database ki row nahi (rule 15), isliye raasta free MCQ jaisa hai:
   file repo me jaati hai, Cloudflare build karta hai, 2-3 minute me hub card + test + review page apne aap
   (_data/netPaper1PyqPapers.js file scan karta hai; koi registry line nahi).

   Sawalon par TOPIC TAG ZAROORI NAHI (taxonomy me Paper 1 ke topics nahi, rule 11). Jo tag diya ho wo asli hona chahiye,
   warna site ka build ruk jata hai (rule 12).

   Free hamesha ke liye public hai, isliye checks sakht hain aur owner ko ek tick dena padta hai. Asli darwaza server hai:
   Edge Function publish-paper1 har cheez dobara jaanchta hai (admin, setId ka shape, sawal, tag, login paper se takraav, replace).
   Login Paper 1 yahan nahi: wo /admin/upload-paper/ me "UGC NET Paper 1" destination se jaata hai.
   ========================================================== */
(function () {
  'use strict';

  var PREFIX = 'ugc-net-paper-1-';
  var MON3 = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var Q_KEYS = ['id', 'questionNumber', 'question', 'options', 'correct_option_id', 'explanation', 'note', 'passageId', 'qtype', 'src', 'topicId', 'periodId', 'topic'];

  function el(id) { return document.getElementById(id); }
  function show(x) { if (x) x.hidden = false; }
  function hide(x) { if (x) x.hidden = true; }
  function esc(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function row(kind, text) { return '<li class="' + kind + '">' + text + '</li>'; }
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
  function labelSlug(text) {
    return String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30).replace(/-+$/, '');
  }

  var PLAN = (function () {
    try { var b = el('pfPlan'); return b ? JSON.parse(b.textContent || '{}') : {}; } catch (e) { return {}; }
  })();
  var TOPIC_IDS = {}, PERIOD_IDS = {}, FREE = {};
  (PLAN.topicIds || []).forEach(function (id) { TOPIC_IDS[id] = true; });
  (PLAN.periodIds || []).forEach(function (id) { PERIOD_IDS[id] = true; });
  (PLAN.papers || []).forEach(function (p) { FREE[p.setId] = p; });

  var auth = null, client = null;
  var state = {
    fileName: '', questions: null, passages: [], fileRev: 1,
    yearGuess: 0, monthGuess: 0, labelGuess: '',
    touched: { year: false, month: false, label: false, title: false },
    existing: null,        // { rev } when the paper is already on the website as a free file
    loginClash: false,     // the same id is already a login paper in the database
    built: null, blocking: 0, lookKey: ''
  };

  /* ---------- 1. the file ---------- */
  function fileError(msg) {
    var box = el('pfFileError');
    if (!box) return;
    if (!msg) { hide(box); box.textContent = ''; return; }
    box.textContent = msg; show(box);
  }

  function readFile(f) {
    fileError('');
    state.questions = null;
    hide(el('pfWhichCard')); hide(el('pfChecksCard')); hide(el('pfGo')); hide(el('pfPreviewCard')); hide(el('pfDone'));
    var reader = new FileReader();
    reader.onload = function () {
      var parsed = null;
      try { parsed = JSON.parse(String(reader.result || '')); } catch (e) { /* below */ }
      var qs = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.questions) ? parsed.questions : null);
      if (!qs || !qs.length) {
        el('pfFileList').innerHTML = row('no', esc(f.name) + ' is not a question file this page can read.');
        fileError('This file cannot be used. Send a question file (a JSON list of questions).');
        return;
      }
      state.fileName = f.name;
      state.questions = qs;
      state.passages = (!Array.isArray(parsed) && Array.isArray(parsed.passages)) ? parsed.passages : [];
      state.fileRev = (!Array.isArray(parsed) && parseInt(parsed.rev, 10) >= 1) ? parseInt(parsed.rev, 10) : 1;
      guessFrom([f.name, (!Array.isArray(parsed) && parsed.setId) || '']);
      state.touched = { year: false, month: false, label: false, title: false };
      el('pfYear').value = state.yearGuess ? String(state.yearGuess) : '';
      el('pfMonth').value = state.monthGuess ? String(state.monthGuess) : '';
      el('pfLabel').value = state.labelGuess || '';
      el('pfTitle').value = '';
      el('pfFileList').innerHTML = row('ok', esc(f.name) + ' &mdash; ' + qs.length + ' question' + (qs.length === 1 ? '' : 's') + '.');
      show(el('pfWhichCard'));
      refresh();
    };
    reader.onerror = function () { fileError('The file could not be read.'); };
    reader.readAsText(f);
  }

  /* A year, a month and a label from the file's name or its set id ("ugc-net-paper-1-2019-jun-shift-1.json"). */
  function guessFrom(names) {
    state.yearGuess = 0; state.monthGuess = 0; state.labelGuess = '';
    var years = {};
    names.forEach(function (t) {
      var s = String(t || '').toLowerCase();
      var y = /(?:^|[^0-9])((?:19|20)\d\d)(?:[^0-9]|$)/.exec(s); if (y) years[y[1]] = 1;
      if (!state.monthGuess) { var m = /(?:^|[^a-z])(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*(?=[^a-z]|$)/.exec(s); if (m) state.monthGuess = MON3.indexOf(m[1]) + 1; }
      if (!state.labelGuess) {
        var l = /(?:^|[^a-z])((?:shift|set|day)[-_ ]*[a-z0-9]+)/.exec(s);
        if (l) state.labelGuess = l[1].replace(/[-_ ]+/g, ' ').replace(/(^| )[a-z]/g, function (c) { return c.toUpperCase(); });
      }
    });
    var ys = Object.keys(years);
    state.yearGuess = ys.length === 1 ? parseInt(ys[0], 10) : 0;
  }

  /* ---------- 2. which exam ---------- */
  function fields() {
    var year = parseInt(el('pfYear').value, 10) || 0;
    var month = parseInt(el('pfMonth').value, 10) || 0;
    var text = String(el('pfLabel').value || '').trim();
    return { year: year, month: month, labelText: text, labelSlug: labelSlug(text) };
  }
  function titleFor(f) {
    return 'UGC NET Paper 1 — ' + MONTHS[f.month - 1] + ' ' + f.year + (f.labelText ? ' (' + f.labelText + ')' : '');
  }

  /* The paper, built the way it will be saved. Question ids that do not start with the paper's own id are renamed
     (<paper id>-q01, q02 ...): the build needs every question id on the site to be different. */
  function build(f, rev) {
    var setId = PREFIX + f.year + '-' + MON3[f.month - 1] + (f.labelSlug ? '-' + f.labelSlug : '');
    var qs = state.questions;
    var allOwn = qs.every(function (q) { return q && typeof q.id === 'string' && q.id.indexOf(setId + '-') === 0; });
    var nums = qs.map(function (q) { return q && Number.isInteger(q.questionNumber) && q.questionNumber > 0 ? q.questionNumber : 0; });
    var seen = {}, useNums = nums.every(function (n) { if (!n || seen[n]) return false; seen[n] = 1; return true; });
    var width = String(useNums ? Math.max.apply(null, nums) : qs.length).length < 3 ? 2 : 3;
    var renamed = false;
    var out = qs.map(function (q, i) {
      var c = {};
      Q_KEYS.forEach(function (k) {
        var v = q && q[k];
        if (v === undefined || v === null || v === '') return;
        c[k] = v;
      });
      if (!allOwn) {
        var n = useNums ? nums[i] : i + 1;
        c.id = setId + '-q' + ('000' + n).slice(-width);
        renamed = true;
      }
      return c;
    });
    var session = MONTHS[f.month - 1] + ' ' + f.year;
    var title = String(el('pfTitle').value || '').trim() || titleFor(f);
    var body = {
      setId: setId, rev: rev, ageName: 'UGC NET Paper 1',
      setName: 'Paper I — ' + session + (f.labelText ? ' (' + f.labelText + ')' : ''),
      level: 'all', levelName: 'Full paper', title: title, exam: 'UGC NET',
      subject: 'General Paper on Teaching and Research Aptitude', paper: 'I', session: session
    };
    if (f.labelText) body.variant = f.labelText;
    body.topics = {}; body.topicRead = {};
    body.passages = state.passages || [];
    body.questions = out;
    return { setId: setId, body: body, renamed: renamed };
  }

  function refresh() {
    if (!state.questions) return;
    var f = fields();
    var idBox = el('pfId');
    if (!state.touched.title && f.year && f.month) el('pfTitle').value = titleFor(f);
    state.built = null;
    if (!f.year || f.year < 1990 || f.year > 2035) { idBox.textContent = f.year ? 'The year must be 1990 to 2035.' : 'Type the year of the exam.'; hide(el('pfChecksCard')); hide(el('pfGo')); return; }
    if (!f.month) { idBox.textContent = 'Now choose the session (the month the exam was held).'; hide(el('pfChecksCard')); hide(el('pfGo')); return; }
    if (f.labelText && !f.labelSlug) { idBox.textContent = 'The label needs at least one letter or digit.'; hide(el('pfChecksCard')); hide(el('pfGo')); return; }
    var probe = build(f, state.fileRev);
    var setId = probe.setId;
    idBox.innerHTML = 'It will be saved as <strong>' + esc(setId) + '</strong> and its page will be <strong>/exams/net/paper-1-pyqs/' +
      esc(setId.replace(PREFIX, '').replace(/^(\d{4})-([a-z]{3})/, function (m, y, mo) { return y + '-' + MONTHS[MON3.indexOf(mo)].toLowerCase(); })) + '/</strong>.';
    lookUp(setId, function () {
      var rev = state.existing ? Math.max(state.existing.rev + 1, state.fileRev) : state.fileRev;
      state.built = build(f, rev);
      runChecks();
    });
  }

  /* Is this paper already on the website as a free file, or already a login paper? (the server checks again) */
  function lookUp(setId, then) {
    state.lookKey = setId;
    var pre = FREE[setId] ? { rev: FREE[setId].rev } : null;
    var jobs = [
      fetch('/assets/questions/' + encodeURIComponent(setId) + '.json', { cache: 'no-store' }).then(function (r) {
        if (!r.ok) return pre; return r.json().then(function (d) { return { rev: parseInt(d && d.rev, 10) || 1 }; }, function () { return { rev: 1 }; });
      }, function () { return pre; }),
      client ? client.from('paper_catalog').select('set_id').eq('set_id', setId).limit(1).then(function (r) { return !r.error && !!(r.data && r.data.length); }, function () { return false; }) : Promise.resolve(false)
    ];
    Promise.all(jobs).then(function (got) {
      if (state.lookKey !== setId) return;       // the choice moved on
      state.existing = got[0] || null;
      state.loginClash = !!got[1];
      then();
    });
  }

  /* ---------- 3. checks ---------- */
  function runChecks() {
    var out = [], bad = 0;
    function nope(t) { bad++; out.push(row('no', t)); }
    var b = state.built && state.built.body;
    if (!b) return;
    var qs = b.questions;
    if (qs.length > 300) nope('A paper can have 300 questions at most. This file has ' + qs.length + '.');
    var trouble = [], seen = {}, ids = {}, noExp = 0, untagged = 0, notes = 0;
    var passageIds = {}; (b.passages || []).forEach(function (p) { if (p && p.id) passageIds[p.id] = 1; });
    for (var i = 0; i < qs.length; i++) {
      var q = qs[i], at = 'Question ' + (i + 1);
      if (typeof q.question !== 'string' || !q.question.trim()) { trouble.push(at + ' has no question.'); continue; }
      if (ids[q.id]) { trouble.push(at + ': the id ' + q.id + ' is used twice. Check the question numbers in the file.'); continue; }
      ids[q.id] = 1;
      var opts = q.options;
      if (!Array.isArray(opts) || opts.length !== 4) { trouble.push(at + ' does not have four options.'); continue; }
      if (opts.some(function (o) { return typeof o !== 'string'; })) { trouble.push(at + ': the options must be plain text.'); continue; }
      var clean = opts.map(function (o) { return o.trim(); });
      if (clean.some(function (o) { return !o; })) { trouble.push(at + ' has an empty option.'); continue; }
      var u = {}; clean.forEach(function (o) { u[o] = 1; });
      if (Object.keys(u).length !== 4) { trouble.push(at + ' has two options the same.'); continue; }
      var r = q.correct_option_id;
      if (!(r === 0 || r === 1 || r === 2 || r === 3)) { trouble.push(at + ': the right option is not marked 0 to 3.'); continue; }
      if (q.passageId && !passageIds[q.passageId]) { trouble.push(at + ' points at a passage (' + q.passageId + ') that is not in the file.'); continue; }
      if (q.note && String(q.note).length > 220) { trouble.push(at + ': the note is longer than 220 letters.'); continue; }
      if (q.topicId && !TOPIC_IDS[q.topicId]) { trouble.push(at + ': the topicId "' + q.topicId + '" is not in the topic list. Remove it, or fix it.'); continue; }
      if (q.periodId && !PERIOD_IDS[q.periodId]) { trouble.push(at + ': the periodId "' + q.periodId + '" is not a period.'); continue; }
      var key = q.question.trim().toLowerCase().replace(/\s+/g, ' ') + '\u001e' + clean.map(function (o) { return o.toLowerCase().replace(/\s+/g, ' '); }).sort().join('\u001f');
      if (seen[key]) { trouble.push(at + ' is the same as question ' + seen[key] + ' (same words and same options).'); continue; }
      seen[key] = i + 1;
      if (!q.explanation) noExp++;
      if (!q.topicId) untagged++;
      if (q.note) notes++;
    }
    if (trouble.length) {
      nope(trouble.length + ' thing' + (trouble.length === 1 ? '' : 's') + ' to fix:<ul><li>' + trouble.slice(0, 8).map(esc).join('</li><li>') + '</li></ul>' +
        (trouble.length > 8 ? '<em>and ' + (trouble.length - 8) + ' more.</em>' : ''));
    } else {
      out.push(row('ok', 'All ' + qs.length + ' questions have an id, four different options and a right answer.'));
    }
    if (untagged) out.push(row('info', untagged + ' question' + (untagged === 1 ? ' has' : 's have') + ' no topic tag. That is fine for Paper 1.'));
    if (noExp) out.push(row('warn', noExp + ' question' + (noExp === 1 ? ' has' : 's have') + ' no explanation. Students will see only right or wrong and the right answer. Nothing is made up for them.'));
    if (state.built.renamed) out.push(row('info', 'The question ids in the file did not belong to this paper, so they will be saved as ' + esc(state.built.setId) + '-q01, q02 &hellip; (every question id on the website must be different).'));
    if (state.loginClash) nope('This paper is already saved as a login paper in the database. A login paper can never become a free file. Use another year, session or label.');
    if (state.existing) out.push(row('warn', 'This paper is already on the website as a free paper (rev ' + state.existing.rev + '). Publishing will replace it with this file (rev ' + b.rev + '). Tick the replace box below.'));
    el('pfChecks').innerHTML = out.join('');
    state.blocking = bad;
    show(el('pfChecksCard')); show(el('pfGo'));
    if (qs.length) show(el('pfPreviewBtn'));
    if (state.existing) show(el('pfReplaceWrap')); else hide(el('pfReplaceWrap'));
    updateGo();
  }

  function updateGo() {
    var btn = el('pfButton'), sum = el('pfSummary');
    if (!btn || !state.built) return;
    var confirmed = el('pfConfirm').checked;
    var replaceOk = !state.existing || el('pfReplace').checked;
    btn.disabled = state.blocking > 0 || !confirmed || !replaceOk;
    if (state.blocking) sum.innerHTML = '<strong>' + state.blocking + ' thing' + (state.blocking === 1 ? '' : 's') + ' above must be fixed first.</strong>';
    else if (!confirmed) sum.textContent = 'Tick the box to say you know this paper becomes free for everyone.';
    else if (!replaceOk) sum.textContent = 'Tick the replace box: this paper is already on the website.';
    else sum.innerHTML = 'This will put <strong>' + esc(state.built.body.title) + '</strong> (' + state.built.body.questions.length + ' questions) on the website, open to everyone.';
  }

  /* ---------- 4. preview ---------- */
  function renderPreview() {
    if (!state.built) return;
    var html = '';
    state.built.body.questions.slice(0, 3).forEach(function (q, i) {
      html += '<div class="fqq"><p class="fqq-q">' + (i + 1) + '. ' + esc(q.question) + '</p><ol class="fqq-o">';
      (q.options || []).forEach(function (o, k) {
        html += '<li' + (k === q.correct_option_id ? ' class="right"' : '') + '>' + esc(o) + (k === q.correct_option_id ? ' <strong>&larr; the answer</strong>' : '') + '</li>';
      });
      html += '</ol>' + (q.explanation ? '<p class="fqq-x">' + esc(q.explanation) + '</p>' : '<p class="fqq-x"><em>No explanation.</em></p>') +
        '<p class="fqq-t">id: <code>' + esc(q.id) + '</code></p></div>';
    });
    el('pfPreview').innerHTML = html;
    show(el('pfPreviewCard'));
    el('pfPreviewCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- 5. publish ---------- */
  function showCopy(text) {
    var box = el('pfCopy'), area = el('pfCopyText');
    if (!box || !area) return;
    area.value = text; show(box);
    el('pfCopyBtn').onclick = function () {
      area.select();
      var note = el('pfCopyNote');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(area.value).then(function () { if (note) note.textContent = 'Copied.'; }, function () { if (note) note.textContent = 'Press Ctrl+C to copy.'; });
      } else if (note) { note.textContent = 'Press Ctrl+C to copy.'; }
    };
  }

  function done(okay, errMsg, data) {
    var card = el('pfDone'), verdict = el('pfVerdict'), rep = el('pfDoneReport');
    show(card);
    if (!okay) {
      el('pfDoneTitle').textContent = 'Not published';
      verdict.className = 'upverdict is-no';
      verdict.textContent = 'The paper was not published. Nothing on the website changed.';
      rep.innerHTML = row('no', esc(errMsg));
      hide(el('pfCheckBtn'));
      showCopy('Publishing a free Paper 1 paper failed on /admin/upload-paper1-free/.\n\nPaper: ' + (state.built ? state.built.setId : '(none)') +
        '\nFile: ' + state.fileName + '\nMessage: ' + errMsg);
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    el('pfDoneTitle').textContent = 'Published';
    verdict.className = 'upverdict is-ok';
    verdict.textContent = data.replaced ? 'Saved. This paper replaced the one that was there.' : 'Saved. The paper is on its way to the website.';
    var url = data.url || '/exams/net/paper-1-pyqs/';
    rep.innerHTML = [
      row('ok', 'Saved: ' + esc(data.setId) + ' (' + data.questions + ' questions).'),
      row('ok', 'Address: <a href="' + esc(url) + '">akexplained.com' + esc(url) + '</a>'),
      row('warn', 'The website is building now. The paper, its card on the Paper 1 page and its review page are usually ready in about two to three minutes.')
    ].join('');
    hide(el('pfCopy'));
    var btn = el('pfCheckBtn'); show(btn);
    btn.onclick = function () {
      var note = el('pfCheckNote'); note.textContent = 'Looking…';
      fetch(url, { cache: 'no-store' }).then(function (r) {
        note.innerHTML = r.ok ? 'It is live. <a href="' + esc(url) + '">Open the paper</a>' : 'Not ready yet. Wait a little and press again.';
      }).catch(function () { note.textContent = 'Could not check just now. Wait a little and press again.'; });
    };
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function publish() {
    var btn = el('pfButton'), errBox = el('pfError');
    hide(errBox);
    if (!state.built) return;
    btn.disabled = true; btn.textContent = 'Publishing…';
    var cfg = window.AK_SUPABASE || {};
    var sent = state.built;
    auth.session().then(function (s) {
      var token = s && s.access_token;
      if (!token) throw new Error('Please log in again.');
      return fetch(cfg.url + '/functions/v1/publish-paper1', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + token, 'apikey': cfg.publishableKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ setId: sent.setId, text: JSON.stringify(sent.body), replace: !!el('pfReplace').checked })
      });
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (d) { return { ok: res.ok, status: res.status, data: d }; });
    }).then(function (r) {
      btn.textContent = 'Publish this paper'; btn.disabled = false;
      if (!r.ok || !r.data.ok) {
        var msg = (r.data && r.data.error) || 'The paper could not be published (' + r.status + ').';
        errBox.textContent = msg; show(errBox); done(false, msg); return;
      }
      done(true, '', r.data);
    }).catch(function (e) {
      btn.textContent = 'Publish this paper'; btn.disabled = false;
      var msg = (e && e.message) || 'The paper could not be published.';
      errBox.textContent = msg; show(errBox); done(false, msg);
    });
  }

  /* ---------- start ---------- */
  function start() {
    var notice = el('pfNotice');
    whenAuth().then(function (a) {
      function no() { notice.textContent = 'You are not allowed to use this page.'; }
      if (!a || !a.configured || !a.client) return no();
      a.session().then(function (s) {
        if (!s || !s.user) return no();
        a.client.from('paper_admins').select('user_id').maybeSingle().then(function (res) {
          if (res.error || !res.data) return no();
          auth = a; client = a.client;
          hide(notice); show(el('pfBody'));
          el('pfFile').addEventListener('change', function (e) { var f = (e.target.files || [])[0]; if (f) readFile(f); });
          el('pfYear').addEventListener('input', function () { state.touched.year = true; refresh(); });
          el('pfMonth').addEventListener('change', function () { state.touched.month = true; refresh(); });
          el('pfLabel').addEventListener('input', function () { state.touched.label = true; refresh(); });
          el('pfTitle').addEventListener('input', function () { state.touched.title = true; refresh(); });
          el('pfPreviewBtn').addEventListener('click', renderPreview);
          el('pfConfirm').addEventListener('change', updateGo);
          el('pfReplace').addEventListener('change', updateGo);
          el('pfButton').addEventListener('click', publish);
        }, no);
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
