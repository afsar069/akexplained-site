/* ==========================================================
   AK Explained — owner-only "publish a free test" page
   ----------------------------------------------------------
   /admin/upload-free-paper/ par chalti hai (owner, 2026-12-02: "mock tests ... free and paid dono bnane hai").
   Free test ek PUBLIC file hoti hai (assets/questions/<setId>.json), database ki row nahi (rule 15), isliye raasta
   free MCQ / free Paper 1 PYQ jaisa hai: file repo me jaati hai, Cloudflare build karta hai, 2-3 minute me card aur
   test + review page apne aap (series ka data file scan karta hai; koi registry line nahi).

   Series ki list _data/freePaperSeries.js se aati hai (#fpPlan), aur wahi list server ke paas bhi hai
   (publish-free-paper/check.ts), isliye browser ki taraf se kuch bhi bheja jaye, bahar ki koi id nahi likhi ja sakti.
   Free hamesha ke liye public hai, isliye checks sakht hain aur owner ko ek tick dena padta hai.
   Paid test yahan nahi: wo /admin/upload-paper/ se jaata hai, database me.
   ========================================================== */
(function () {
  'use strict';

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

  var PLAN = (function () {
    try { var b = el('fpPlan'); return b ? JSON.parse(b.textContent || '{}') : {}; } catch (e) { return {}; }
  })();
  var SERIES = PLAN.series || [];
  var TOPIC_IDS = {}, PERIOD_IDS = {};
  (PLAN.topicIds || []).forEach(function (id) { TOPIC_IDS[id] = true; });
  (PLAN.periodIds || []).forEach(function (id) { PERIOD_IDS[id] = true; });

  var auth = null, client = null;
  var state = {
    series: null, slot: null,
    fileName: '', questions: null, passages: [], fileRev: 1,
    existing: null,        // { rev } when this test is already on the website as a free file
    paidClash: false,      // the same id is already a paper in the database
    built: null, blocking: 0, lookKey: ''
  };

  /* ---------- 1. where does it go? ---------- */

  /* The admin Upload centre links here with ?series=<id> (owner, 2026-12-03), so the owner lands with the
     right series already chosen. It only PRESELECTS: every series stays in the list, an id that is not a
     real series is ignored, and the checks and the server are unchanged. */
  function seriesFromCentre() {
    var want = '';
    try { want = new URLSearchParams(window.location.search).get('series') || ''; } catch (e) { want = ''; }
    return SERIES.filter(function (s) { return s.id === want; })[0] || null;
  }

  function fillSeries() {
    var sel = el('fpSeries');
    sel.innerHTML = '<option value="">Choose a series&hellip;</option>' + SERIES.map(function (s) {
      return '<option value="' + esc(s.id) + '">' + esc(s.label) + '</option>';
    }).join('');
    var want = seriesFromCentre();
    if (want) { sel.value = want.id; }
    else if (SERIES.length === 1) { sel.value = SERIES[0].id; }
    pickSeries();
  }

  function pickSeries() {
    var id = el('fpSeries').value;
    state.series = SERIES.filter(function (s) { return s.id === id; })[0] || null;
    var numSel = el('fpNumber');
    var hint = el('fpNumberHint');
    state.slot = null;
    if (!state.series) {
      numSel.innerHTML = '<option value="">Choose a series first&hellip;</option>';
      hint.textContent = '';
      el('fpWhere').textContent = '';
      hide(el('fpFileCard')); hide(el('fpChecksCard')); hide(el('fpGo')); hide(el('fpPreviewCard')); hide(el('fpDone'));
      return;
    }
    numSel.innerHTML = '<option value="">Choose&hellip;</option>' + state.series.slots.map(function (s) {
      return '<option value="' + s.n + '">' + esc(state.series.word + ' ' + s.n) +
        (s.published ? ' (already on the website)' : '') + '</option>';
    }).join('');
    hint.textContent = state.series.note || '';
    pickNumber();
  }

  function pickNumber() {
    var n = parseInt(el('fpNumber').value, 10) || 0;
    state.slot = (state.series && state.series.slots.filter(function (s) { return s.n === n; })[0]) || null;
    hide(el('fpChecksCard')); hide(el('fpGo')); hide(el('fpPreviewCard')); hide(el('fpDone'));
    var where = el('fpWhere');
    if (!state.slot) {
      where.textContent = 'Choose which test this file is.';
      hide(el('fpFileCard'));
      return;
    }
    where.innerHTML = 'It will be saved as <strong>' + esc(state.slot.setId) + '</strong> and its page will be <strong>' +
      esc(state.slot.page) + '</strong>.' +
      (state.slot.published ? ' <strong>A test is already there</strong> (' + state.slot.count + ' questions, rev ' + state.slot.rev + '), so publishing will replace it.' : '');
    show(el('fpFileCard'));
    if (state.questions) refresh();
  }

  /* ---------- 2. the file ---------- */
  function fileError(msg) {
    var box = el('fpFileError');
    if (!box) return;
    if (!msg) { hide(box); box.textContent = ''; return; }
    box.textContent = msg; show(box);
  }

  function readFile(f) {
    fileError('');
    state.questions = null;
    hide(el('fpChecksCard')); hide(el('fpGo')); hide(el('fpPreviewCard')); hide(el('fpDone'));
    var reader = new FileReader();
    reader.onload = function () {
      var parsed = null;
      try { parsed = JSON.parse(String(reader.result || '')); } catch (e) { /* below */ }
      var qs = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.questions) ? parsed.questions : null);
      if (!qs || !qs.length) {
        el('fpFileList').innerHTML = row('no', esc(f.name) + ' is not a question file this page can read.');
        fileError('This file cannot be used. Send a question file (a JSON list of questions).');
        return;
      }
      state.fileName = f.name;
      state.questions = qs;
      state.passages = (!Array.isArray(parsed) && Array.isArray(parsed.passages)) ? parsed.passages : [];
      state.fileRev = (!Array.isArray(parsed) && parseInt(parsed.rev, 10) >= 1) ? parseInt(parsed.rev, 10) : 1;
      el('fpFileList').innerHTML = row('ok', esc(f.name) + ' &mdash; ' + qs.length + ' question' + (qs.length === 1 ? '' : 's') + '.');
      refresh();
    };
    reader.onerror = function () { fileError('The file could not be read.'); };
    reader.readAsText(f);
  }

  /* The test, built the way it will be saved. The wrapper (its id, number, name and level) is always made here from
     the chosen slot, never taken from the file, so a file can never land in the wrong place. Question ids that do not
     start with the test's own id are renamed (<id>-q01, q02 ...): every question id on the website must be different. */
  function build(rev) {
    var s = state.series, slot = state.slot;
    var setId = slot.setId;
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
    var body = {
      setId: setId, rev: rev, ageName: s.ageName, setNumber: slot.n,
      setName: s.word + ' ' + slot.n, level: s.level, levelName: s.levelName
    };
    body.topics = {}; body.topicRead = {};
    body.passages = state.passages || [];
    body.questions = out;
    return { setId: setId, body: body, renamed: renamed };
  }

  function refresh() {
    if (!state.questions || !state.slot) return;
    state.built = null;
    lookUp(state.slot.setId, function () {
      var rev = state.existing ? Math.max(state.existing.rev + 1, state.fileRev) : state.fileRev;
      state.built = build(rev);
      runChecks();
    });
  }

  /* Is this test already on the website as a free file, or already a paper in the database? (the server checks again) */
  function lookUp(setId, then) {
    state.lookKey = setId;
    var pre = (state.slot && state.slot.published) ? { rev: state.slot.rev } : null;
    var jobs = [
      fetch('/assets/questions/' + encodeURIComponent(setId) + '.json', { cache: 'no-store' }).then(function (r) {
        if (!r.ok) return pre;
        return r.json().then(function (d) { return { rev: parseInt(d && d.rev, 10) || 1 }; }, function () { return { rev: 1 }; });
      }, function () { return pre; }),
      client ? client.from('paper_catalog').select('set_id').eq('set_id', setId).limit(1).then(function (r) {
        return !r.error && !!(r.data && r.data.length);
      }, function () { return false; }) : Promise.resolve(false)
    ];
    Promise.all(jobs).then(function (got) {
      if (state.lookKey !== setId) return;       // the choice moved on
      state.existing = got[0] || null;
      state.paidClash = !!got[1];
      then();
    });
  }

  /* ---------- 3. checks ---------- */
  function runChecks() {
    var out = [], bad = 0;
    function nope(t) { bad++; out.push(row('no', t)); }
    var b = state.built && state.built.body;
    if (!b) return;
    var needsTags = !!(state.series && state.series.needsTags);
    var qs = b.questions;
    if (qs.length > 300) nope('A test can have 300 questions at most. This file has ' + qs.length + '.');
    var trouble = [], seen = {}, ids = {}, noExp = 0, notes = 0;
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
      if (needsTags && !q.topicId) { trouble.push(at + ' has no topicId. Every question in this series needs one.'); continue; }
      if (q.topicId && !TOPIC_IDS[q.topicId]) { trouble.push(at + ': the topicId "' + q.topicId + '" is not in the topic list. Remove it, or fix it.'); continue; }
      if (q.periodId && !PERIOD_IDS[q.periodId]) { trouble.push(at + ': the periodId "' + q.periodId + '" is not a period.'); continue; }
      var key = q.question.trim().toLowerCase().replace(/\s+/g, ' ') + '\u001e' + clean.map(function (o) { return o.toLowerCase().replace(/\s+/g, ' '); }).sort().join('\u001f');
      if (seen[key]) { trouble.push(at + ' is the same as question ' + seen[key] + ' (same words and same options).'); continue; }
      seen[key] = i + 1;
      if (!q.explanation) noExp++;
      if (q.note) notes++;
    }
    if (trouble.length) {
      nope(trouble.length + ' thing' + (trouble.length === 1 ? '' : 's') + ' to fix:<ul><li>' + trouble.slice(0, 8).map(esc).join('</li><li>') + '</li></ul>' +
        (trouble.length > 8 ? '<em>and ' + (trouble.length - 8) + ' more.</em>' : ''));
    } else {
      out.push(row('ok', 'All ' + qs.length + ' questions have an id, four different options, a right answer' + (needsTags ? ' and a real topic tag.' : '.')));
    }
    if (noExp) out.push(row('warn', noExp + ' question' + (noExp === 1 ? ' has' : 's have') + ' no explanation. Students will see only right or wrong and the right answer. Nothing is made up for them.'));
    if (state.built.renamed) out.push(row('info', 'The question ids in the file did not belong to this test, so they will be saved as ' + esc(state.built.setId) + '-q01, q02 &hellip; (every question id on the website must be different).'));
    if (state.paidClash) nope('This test is already saved in the database as a paid paper. A paid paper can never become a free file. Use another number.');
    if (state.existing) out.push(row('warn', 'This test is already on the website as a free test (rev ' + state.existing.rev + '). Publishing will replace it with this file (rev ' + b.rev + '). Tick the replace box below.'));
    el('fpChecks').innerHTML = out.join('');
    state.blocking = bad;
    show(el('fpChecksCard')); show(el('fpGo'));
    if (qs.length) show(el('fpPreviewBtn'));
    if (state.existing) show(el('fpReplaceWrap')); else hide(el('fpReplaceWrap'));
    updateGo();
  }

  function updateGo() {
    var btn = el('fpButton'), sum = el('fpSummary');
    if (!btn || !state.built) return;
    var confirmed = el('fpConfirm').checked;
    var replaceOk = !state.existing || el('fpReplace').checked;
    btn.disabled = state.blocking > 0 || !confirmed || !replaceOk;
    if (state.blocking) sum.innerHTML = '<strong>' + state.blocking + ' thing' + (state.blocking === 1 ? '' : 's') + ' above must be fixed first.</strong>';
    else if (!confirmed) sum.textContent = 'Tick the box to say you know this test becomes free for everyone.';
    else if (!replaceOk) sum.textContent = 'Tick the replace box: this test is already on the website.';
    else sum.innerHTML = 'This will put <strong>' + esc(state.series.label.replace(' — ', ' ') + ' ' + state.slot.n) + '</strong> (' +
      state.built.body.questions.length + ' questions) on the website, open to everyone.';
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
        '<p class="fqq-t">id: <code>' + esc(q.id) + '</code>' + (q.topicId ? ' &middot; topic: <code>' + esc(q.topicId) + '</code>' : '') + '</p></div>';
    });
    el('fpPreview').innerHTML = html;
    show(el('fpPreviewCard'));
    el('fpPreviewCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- 5. publish ---------- */
  function showCopy(text) {
    var box = el('fpCopy'), area = el('fpCopyText');
    if (!box || !area) return;
    area.value = text; show(box);
    el('fpCopyBtn').onclick = function () {
      area.select();
      var note = el('fpCopyNote');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(area.value).then(function () { if (note) note.textContent = 'Copied.'; }, function () { if (note) note.textContent = 'Press Ctrl+C to copy.'; });
      } else if (note) { note.textContent = 'Press Ctrl+C to copy.'; }
    };
  }

  function done(okay, errMsg, data) {
    var card = el('fpDone'), verdict = el('fpVerdict'), rep = el('fpDoneReport');
    show(card);
    if (!okay) {
      el('fpDoneTitle').textContent = 'Not published';
      verdict.className = 'upverdict is-no';
      verdict.textContent = 'The test was not published. Nothing on the website changed.';
      rep.innerHTML = row('no', esc(errMsg));
      hide(el('fpCheckBtn'));
      showCopy('Publishing a free test failed on /admin/upload-free-paper/.\n\nTest: ' + (state.built ? state.built.setId : '(none)') +
        '\nFile: ' + state.fileName + '\nMessage: ' + errMsg);
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    el('fpDoneTitle').textContent = 'Published';
    verdict.className = 'upverdict is-ok';
    verdict.textContent = data.replaced ? 'Saved. This test replaced the one that was there.' : 'Saved. The test is on its way to the website.';
    var url = data.url || (state.slot && state.slot.page) || '/';
    rep.innerHTML = [
      row('ok', 'Saved: ' + esc(data.setId) + ' (' + data.questions + ' questions).'),
      row('ok', 'Address: <a href="' + esc(url) + '">akexplained.com' + esc(url) + '</a>'),
      row('warn', 'The website is building now. The test, its card on the list page and its review page are usually ready in about two to three minutes.')
    ].join('');
    hide(el('fpCopy'));
    var btn = el('fpCheckBtn'); show(btn);
    btn.onclick = function () {
      var note = el('fpCheckNote'); note.textContent = 'Looking…';
      fetch('/assets/questions/' + encodeURIComponent(data.setId) + '.json', { cache: 'no-store' }).then(function (r) {
        note.innerHTML = r.ok ? 'It is live. <a href="' + esc(url) + '">Open the test</a>' : 'Not ready yet. Wait a little and press again.';
      }).catch(function () { note.textContent = 'Could not check just now. Wait a little and press again.'; });
    };
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function publish() {
    var btn = el('fpButton'), errBox = el('fpError');
    hide(errBox);
    if (!state.built) return;
    btn.disabled = true; btn.textContent = 'Publishing…';
    var cfg = window.AK_SUPABASE || {};
    var sent = state.built;
    auth.session().then(function (s) {
      var token = s && s.access_token;
      if (!token) throw new Error('Please log in again.');
      return fetch(cfg.url + '/functions/v1/publish-free-paper', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + token, 'apikey': cfg.publishableKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ setId: sent.setId, text: JSON.stringify(sent.body), replace: !!el('fpReplace').checked })
      });
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (d) { return { ok: res.ok, status: res.status, data: d }; });
    }).then(function (r) {
      btn.textContent = 'Publish this test'; btn.disabled = false;
      if (!r.ok || !r.data.ok) {
        var msg = (r.data && r.data.error) || 'The test could not be published (' + r.status + ').';
        errBox.textContent = msg; show(errBox); done(false, msg); return;
      }
      done(true, '', r.data);
    }).catch(function (e) {
      btn.textContent = 'Publish this test'; btn.disabled = false;
      var msg = (e && e.message) || 'The test could not be published.';
      errBox.textContent = msg; show(errBox); done(false, msg);
    });
  }

  /* ---------- start ---------- */
  function start() {
    var notice = el('fpNotice');
    whenAuth().then(function (a) {
      function no() { notice.textContent = 'You are not allowed to use this page.'; }
      if (!a || !a.configured || !a.client) return no();
      a.session().then(function (s) {
        if (!s || !s.user) return no();
        a.client.from('paper_admins').select('user_id').maybeSingle().then(function (res) {
          if (res.error || !res.data) return no();
          auth = a; client = a.client;
          hide(notice); show(el('fpBody'));
          fillSeries();
          el('fpSeries').addEventListener('change', pickSeries);
          el('fpNumber').addEventListener('change', pickNumber);
          el('fpFile').addEventListener('change', function (e) { var f = (e.target.files || [])[0]; if (f) readFile(f); });
          el('fpPreviewBtn').addEventListener('click', renderPreview);
          el('fpConfirm').addEventListener('change', updateGo);
          el('fpReplace').addEventListener('change', updateGo);
          el('fpButton').addEventListener('click', publish);
        }, no);
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
