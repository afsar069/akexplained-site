/* ==========================================================
   AK Explained — owner-only "upload a paper" page
   ----------------------------------------------------------
   /admin/upload-paper/ par chalti hai. Login wala paper (mock test
   ya login MCQ set) seedha public.mcq_papers me jaata hai: browser
   publishable key aur owner ke apne login se likhta hai. Koi secret
   key nahi, koi Edge Function nahi.

   Yahan ke saare check SIRF jaldi feedback ke liye hain. Asli
   darwaza database ka trigger hai (mcq_papers_check_body) — browser
   ka code bypass ho sakta hai, trigger nahi. Isliye yahan ka check
   fail hone par upload rok dete hain, aur trigger ka sandesh
   jaisa aata hai waisa dikha dete hain.

   Ye file auth.js se PEHLE chal sakti hai, isliye window.akAuth ka
   thoda intezaar — bilkul cbt.js aur review-form.js ki tarah.
   ========================================================== */
(function () {
  'use strict';

  var LEVELS = ['easy', 'medium', 'hard'];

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

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function el(id) { return document.getElementById(id); }
  function show(x) { if (x) x.hidden = false; }
  function hide(x) { if (x) x.hidden = true; }

  /* ---------- the fingerprint ----------
     One short code for everything a student would see: ids, questions, options, the right
     answer, the reason and the tags. Uploaded file and the row read back from the database
     must give the same code, which proves the database holds exactly what was sent. */
  function canonical(body) {
    var qs = (body && body.questions) || [];
    var lines = qs.map(function (q) {
      return [
        q.id,
        String(q.question).replace(/\s+/g, ' ').trim(),
        (q.options || []).map(function (o) { return String(o).replace(/\s+/g, ' ').trim(); }).join('\u001f'),
        String(q.correct_option_id),
        String(q.explanation == null ? '' : q.explanation).replace(/\s+/g, ' ').trim(),
        q.topicId || '',
        q.periodId || '',
        String(q.note == null ? '' : q.note).replace(/\s+/g, ' ').trim()
      ].join('\u001e');
    });
    return [body.setId, body.level, String(body.rev), String(qs.length)].join('\u001e') + '\n' + lines.join('\n');
  }

  // sha256 jahan mile wahan; warna ek chhota apna hash (sirf milan dekhna hai).
  function fingerprint(text) {
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
        .then(function (buf) {
          return Array.prototype.map.call(new Uint8Array(buf), function (b) {
            return ('0' + b.toString(16)).slice(-2);
          }).join('').slice(0, 32);
        })
        .catch(function () { return Promise.resolve(simpleHash(text)); });
    }
    return Promise.resolve(simpleHash(text));
  }

  function simpleHash(text) {
    var a = 0x811c9dc5, b = 0x01000193, out = '';
    for (var i = 0; i < text.length; i++) {
      a = (a ^ text.charCodeAt(i)) >>> 0;
      a = (a * 16777619) >>> 0;
      b = (b + a + text.charCodeAt(i) * (i + 1)) >>> 0;
    }
    out = ('00000000' + a.toString(16)).slice(-8) + ('00000000' + b.toString(16)).slice(-8);
    return out + ('00000000' + (text.length >>> 0).toString(16)).slice(-8);
  }

  /* ---------- the quick checks ---------- */

  /* Some question makers hand over just the LIST of questions, with nothing around it. That is a
     real question file too: the set it belongs to is the owner's choice on this page anyway, and the
     level and the rev are asked for below. So a plain list is wrapped here and goes on as usual. */
  function unwrap(parsed) {
    if (Array.isArray(parsed)) return { questions: parsed, bare: true };
    return parsed;
  }

  function checkOneFile(name, body) {
    var problems = [];
    function bad(m) { problems.push(m); }

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      bad('This is not a question file.');
      return problems;
    }
    /* A file may leave the level and the rev out; it may not get them wrong. */
    if (body.level != null && LEVELS.indexOf(body.level) < 0) bad('The level must be easy, medium or hard. This says "' + body.level + '".');
    if (body.rev != null && !(parseInt(body.rev, 10) >= 1)) bad('The rev must be a whole number, 1 or more.');
    if (!Array.isArray(body.questions) || !body.questions.length) {
      bad('It has no questions.');
      return problems;
    }

    var seenId = {}, seenQ = {};
    body.questions.forEach(function (q, i) {
      var at = 'Question ' + (i + 1) + ' (' + (q && q.id ? q.id : 'no id') + '): ';
      if (!q || typeof q !== 'object') { bad(at + 'is not a question.'); return; }
      if (!q.id) bad(at + 'has no id.');
      else if (seenId[q.id]) bad(at + 'this id is used twice in this file.');
      else seenId[q.id] = 1;

      var stem = String(q.question == null ? '' : q.question).trim();
      /* The same question = the same words AND the same four options (order does not matter). A paper may use one
         stem for many different questions ("Choose the correctly spelled word."), each with its own options. */
      var optKey = Array.isArray(q.options)
        ? q.options.map(function (o) { return String(o == null ? '' : o).trim(); }).sort().join('\u001f') : '';
      var qKey = stem + '\u001e' + optKey;
      if (!stem) bad(at + 'has no question text.');
      else if (seenQ[qKey]) bad(at + 'this question is in the file twice (same words and same options).');
      else seenQ[qKey] = 1;

      if (!Array.isArray(q.options) || q.options.length !== 4) {
        bad(at + 'must have exactly 4 options.');
      } else {
        var opts = q.options.map(function (o) { return String(o == null ? '' : o).trim(); });
        if (opts.some(function (o) { return !o; })) bad(at + 'has an empty option.');
        var uniq = {}; opts.forEach(function (o) { uniq[o] = 1; });
        if (Object.keys(uniq).length !== 4) bad(at + 'has the same option twice.');
      }
      if (typeof q.correct_option_id !== 'number' || !/^[0-3]$/.test(String(q.correct_option_id))) {
        bad(at + 'must mark the right option as 0, 1, 2 or 3.');
      }
      if (!String(q.explanation == null ? '' : q.explanation).trim()) bad(at + 'has no explanation.');
      /* A missing topicId is NOT a file error: UGC NET Paper 1 papers have no tags (the taxonomy has no Paper 1 topics, rule 11).
         It is counted when the file is read and judged once the destination is known (see untaggedTotal). */
    });

    return problems;
  }

  /* The id a destination + number (+ age) make. The file's own id is ignored, so a wrong id in
     the file cannot send the paper to the wrong place. A series may name the id of a paper that
     was loaded before the series became self-serve (UP PGT MCQ Days 11 and 12): that id wins, so
     uploading the same day again replaces it instead of making a second copy. */
  var MON3 = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  /* "Shift 1" -> "shift-1", "Set W" -> "set-w": lower-case letters and digits with hyphens, at most 30 characters. */
  function labelSlug(text) {
    return String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30).replace(/-+$/, '');
  }
  function slugFor(dest, number, age, paperId, extra) {
    /* A previous-year paper has no number: its id is the paper the owner picked from the planned list. */
    if (dest && dest.needsPaper) return paperId || '';
    if (!dest || !(number >= 1)) return '';
    /* UGC NET Paper 1 (login): ugc-net-paper-1-<year>-<jan..dec>[-<label>]. The year is the number box. */
    if (dest.paper1) {
      var month = extra && extra.month >= 1 && extra.month <= 12 ? extra.month : 0;
      if (!month) return '';
      return dest.prefix + number + '-' + MON3[month - 1] + (extra.labelSlug ? '-' + extra.labelSlug : '');
    }
    if (dest.needsAge) return age ? age + '-set-' + number : '';
    if (dest.ids && dest.ids[String(number)]) return dest.ids[String(number)];
    return dest.prefix + number;
  }

  /* ---------- the page ---------- */

  document.addEventListener('DOMContentLoaded', function () {
    var notice = el('upNotice');
    var body = el('upBody');
    var filesInput = el('upFiles');
    if (!notice || !body || !filesInput) return;

    var fileError = el('upFileError');
    var report = el('upReport');
    var details = el('upDetails');
    var destSelect = el('upDest');
    var ageWrap = el('upAgeWrap');
    var ageSelect = el('upAge');
    var paperWrap = el('upPaperWrap');
    var paperSelect = el('upPaper');
    var numberWrap = el('upNumberWrap');
    var numberInput = el('upNumber');
    var sessionWrap = el('upSessionWrap');
    var sessionSelect = el('upSession');
    var labelWrap = el('upLabelWrap');
    var labelInput = el('upLabel');
    var numberLabelEl = el('upNumberLabel');
    var numberHintEl = el('upNumberHint');
    var numberLabelDefault = numberLabelEl ? numberLabelEl.textContent : '';
    var numberHintDefault = numberHintEl ? numberHintEl.textContent : '';
    var slugPreview = el('upSlugPreview');
    var levelWrap = el('upLevelWrap');
    var levelSelect = el('upLevel');
    var titleInput = el('upTitle');
    var titleNote = el('upTitleNote');
    var statusSelect = el('upStatus');
    var goCard = el('upGo');
    var goError = el('upError');
    var summary = el('upSummary');
    var goButton = el('upButton');
    var doneCard = el('upDone');
    var doneReport = el('upDoneReport');
    var doneTitle = el('upDoneTitle');
    var verdictBox = el('upVerdict');
    var copyBox = el('upCopy');
    var copyText = el('upCopyText');
    var copyBtn = el('upCopyBtn');
    var copyNote = el('upCopyNote');
    /* Registry ka plan (har English Literature set ke liye): levels, count, aur page ki haalat. */
    var plan = {};
    try { plan = JSON.parse(el('upPlan').textContent).sets || {}; } catch (e) { plan = {}; }

    /* The age list has the ages of every literature series (British, American), each tagged with the
       destination it belongs to. Take them out of the <select> and put back only those of the chosen
       series, so "British Literature" never offers an American age and the other way round. */
    var ageOptions = [];
    var ageFor = null;      // the destination the age list was last filled for
    if (ageSelect) {
      Array.prototype.slice.call(ageSelect.querySelectorAll('option[data-dest]')).forEach(function (o) {
        ageOptions.push({ value: o.value, text: o.textContent, dest: o.getAttribute('data-dest') });
        ageSelect.removeChild(o);
      });
    }
    function fillAges(destId) {
      if (!ageSelect || destId === ageFor) return;
      ageFor = destId;
      while (ageSelect.options.length > 1) ageSelect.remove(1);
      ageOptions.forEach(function (a) {
        if (a.dest !== destId) return;
        var op = document.createElement('option');
        op.value = a.value; op.textContent = a.text;
        ageSelect.appendChild(op);
      });
      ageSelect.value = '';   // another series: the age has to be chosen again
    }

    // PYQ exams have separate planned papers. Switching exams clears the previous choice.
    var paperOptions = [];
    var paperFor = null;
    if (paperSelect) {
      Array.prototype.slice.call(paperSelect.querySelectorAll('option[data-dest]')).forEach(function (o) {
        paperOptions.push({ value: o.value, text: o.textContent, dest: o.getAttribute('data-dest'),
          title: o.getAttribute('data-title'), path: o.getAttribute('data-path') });
        paperSelect.removeChild(o);
      });
    }
    function fillPapers(destId) {
      if (!paperSelect || destId === paperFor) return;
      paperFor = destId;
      while (paperSelect.options.length > 1) paperSelect.remove(1);
      paperOptions.forEach(function (p) {
        if (p.dest !== destId) return;
        var op = document.createElement('option');
        op.value = p.value; op.textContent = p.text;
        op.setAttribute('data-dest', p.dest);
        op.setAttribute('data-title', p.title);
        op.setAttribute('data-path', p.path);
        paperSelect.appendChild(op);
      });
      paperSelect.value = '';
    }

    var client = null;      // Supabase client, once we know the person is an admin
    var passOnSale = false; // the All Access pass is on sale -> new exam papers are paid (rule 22)
    var papers = [];        // one per chosen file: { name, body }
    var titleTouched = false;
    var numberTouched = false;   // the owner typed the year/number themselves
    var numberAuto = false;      // the number box holds a year this page filled in itself
    var monthGuess = 0, labelGuess = '';   // UGC NET Paper 1: a session month / label found in the file's name
    var sessionTouched = false, labelTouched = false;
    var untaggedTotal = 0;       // questions with no topicId in the chosen file(s): fine only for UGC NET Paper 1
    var yearGuess = 0;           // a year found in the file's name or set id (PGT previous-year papers)

    function line(kind, text) { return '<li class="' + kind + '">' + esc(text) + '</li>'; }
    function paint(items) { report.innerHTML = items.join(''); }
    function fail(box, text) { if (box) { box.textContent = text; show(box); } }
    function clearFail(box) { if (box) { box.textContent = ''; hide(box); } }

    function parseIds(raw) {
      if (!raw) return {};
      try { var v = JSON.parse(raw); return (v && typeof v === 'object') ? v : {}; } catch (e) { return {}; }
    }

    // The destination the owner picked, as a plain object read from the <option>.
    function currentDest() {
      var o = destSelect.options[destSelect.selectedIndex];
      if (!o || !o.value) return null;
      return {
        id: o.value,
        examId: o.getAttribute('data-exam') || '',
        kind: o.getAttribute('data-kind') || 'mcq-set',
        prefix: o.getAttribute('data-prefix') || '',
        needsAge: o.getAttribute('data-needs-age') === 'yes',
        needsPaper: o.getAttribute('data-needs-paper') === 'yes',
        titleWord: o.getAttribute('data-title-word') || 'Set',
        autoPage: o.getAttribute('data-auto') === 'yes',
        /* Self-serve series (rule 17): Live karte hi page par aa jata hai, bina rebuild.
           min/max = jin numbers ke page pehle se bane hain; bahar ka number kabhi khul nahi sakta. */
        selfServe: o.getAttribute('data-self-serve') === 'yes',
        min: parseInt(o.getAttribute('data-min'), 10) || 0,
        max: parseInt(o.getAttribute('data-max'), 10) || 0,
        numberNote: o.getAttribute('data-number-note') || '',
        pageBase: o.getAttribute('data-page-base') || '',
        /* How the page address is built, e.g. test-{n}/ or day-{n}/ */
        pageRoute: o.getAttribute('data-page-route') || 'test-{n}/',
        /* The levels the series' pages can read. A file saved at any other level is saved
           safely but the page would never show it, so the final check says so. */
        pageLevels: (o.getAttribute('data-page-levels') || '').split(',').filter(Boolean),
        /* Only the English Literature sets are planned set by set in the registry. */
        registryPlan: o.getAttribute('data-registry-plan') === 'yes',
        ids: parseIds(o.getAttribute('data-ids')),
        titleNote: o.getAttribute('data-title-note') || '',
        /* UP PGT previous-year papers (rule 23): the "number" is the paper's YEAR. The title comes from a
           template, the page's label is "Year of the paper", no setNumber is saved, the free years are
           refused (their questions are public files) and the year is guessed from the file's name. */
        titleTemplate: o.getAttribute('data-title-template') || '',
        numberLabel: o.getAttribute('data-number-label') || '',
        numberHint: o.getAttribute('data-number-hint') || '',
        noSetNumber: o.getAttribute('data-no-set-number') === 'yes',
        yearFromFile: o.getAttribute('data-year-from-file') === 'yes',
        /* A previous-year paper may repeat many questions of another year; the database only refuses a copy. */
        pyq: o.getAttribute('data-pyq') === 'yes',
        /* UGC NET Paper 1 (rule 18): year + session month + optional label; questions need NO topic tags; a paper that is already a
           free public file cannot also be uploaded as a login paper (rule 15). */
        paper1: o.getAttribute('data-paper1') === 'yes',
        untagged: o.getAttribute('data-untagged') === 'yes',
        /* A series whose paid sets all open on ONE pre-built page named by ?id= (UGC NET Paper 1 MCQs, rule 18):
           the final check looks for that one page, not a per-number route. ageLabel renames the "Which age?" field. */
        dynamicPage: o.getAttribute('data-dynamic-page') === 'yes',
        ageLabel: o.getAttribute('data-age-label') || '',
        freeIds: (o.getAttribute('data-free-ids') || '').split(',').filter(Boolean),
        blocked: (o.getAttribute('data-blocked') || '').split(',').map(function (v) { return parseInt(v, 10); }).filter(function (v) { return v > 0; }),
        label: (o.textContent || '').trim()
      };
    }
    // Is this number one the series has a page for? (No limits on a destination = any number.)
    function numberFits(dest, number) {
      if (!dest || !number) return true;
      if (dest.min && number < dest.min) return false;
      if (dest.max && number > dest.max) return false;
      if (dest.blocked && dest.blocked.indexOf(number) > -1) return false;
      return true;
    }
    /* The planned paper picked in the "Which paper?" list (only for a destination that needs one). */
    function chosenPaper() {
      var o = paperSelect && paperSelect.options[paperSelect.selectedIndex];
      var dest = currentDest();
      if (!o || !o.value || !dest || o.getAttribute('data-dest') !== dest.id) return null;
      return { id: o.value, title: o.getAttribute('data-title') || '', path: o.getAttribute('data-path') || '' };
    }
    /* Session month and the optional label of a UGC NET Paper 1 paper, as typed on the page. */
    function p1Extra() {
      var m = parseInt(sessionSelect && sessionSelect.value, 10) || 0;
      var text = String((labelInput && labelInput.value) || '').trim();
      return { month: m, labelText: text, labelSlug: labelSlug(text) };
    }
    function currentNumber() {
      var n = parseInt(numberInput.value, 10);
      return (n >= 1 && String(n) === String(numberInput.value).trim()) ? n : 0;
    }

    /* A file that does not name its level takes the one chosen on the page (Medium by default,
       which is what every CBT page of a mock series reads). */
    function needsLevel() {
      return papers.some(function (p) { return !p.body.level; });
    }
    function chosenLevel() {
      return (levelSelect && LEVELS.indexOf(levelSelect.value) > -1) ? levelSelect.value : 'medium';
    }

    /* The title and the paper's own names for UGC NET Paper 1: "UGC NET Paper 1 — June 2019 (Shift 1)". */
    function p1Title(year, extra) {
      return 'UGC NET Paper 1 \u2014 ' + MONTHS[extra.month - 1] + ' ' + year + (extra.labelText ? ' (' + extra.labelText + ')' : '');
    }

    // For literature sets, use a planned identity from the file before allowing metadata rewrites.
    function literatureIdentity() {
      var ids = {};
      var invalid = false;
      papers.forEach(function (p) {
        var b = p.body;
        var m = /^(.+)-set-([1-9]\d*)$/.exec(String(b.setId || ''));
        if (m) ids[m[0]] = true;
        if (b.age && Number.isInteger(Number(b.setNumber)) && Number(b.setNumber) > 0) {
          ids[b.age + '-set-' + Number(b.setNumber)] = true;
        }
        (b.questions || []).forEach(function (q) {
          var qid = /^(.+-set-[1-9]\d*)-(?:e|m|h|easy|medium|hard)-\d+$/.exec(String(q.id || ''));
          if (qid && plan[qid[1]]) ids[qid[1]] = true;
        });
      });
      var keys = Object.keys(ids);
      return { id: keys.length === 1 ? keys[0] : '', conflict: keys.length > 1 };
    }

    function literatureError(dest, slug) {
      var identity = literatureIdentity();
      if (identity.conflict && (dest.registryPlan || dest.needsAge)) return 'The file contains conflicting literature set IDs. Correct the JSON before uploading.';
      if (identity.id && plan[identity.id] && identity.id !== slug) return 'This file belongs to ' + identity.id + ', not ' + slug + '. Choose the correct destination.';
      if (!(dest.registryPlan || dest.needsAge)) return '';
      var p = plan[slug];
      if (!p) return 'No planned literature set exists for ' + slug + '.';
      if (p.state === 'free') return 'This set is already free. Use the free MCQ upload page instead.';
      if (identity.id && identity.id !== slug) return 'The file belongs to ' + identity.id + ', not ' + slug + '.';
      if (papers.some(function (f) { return p.levels.indexOf(f.body.level || chosenLevel()) === -1; })) return 'The uploaded difficulty is not planned for this set.';
      return '';
    }

    function selectLiteratureIdentity() {
      var identity = literatureIdentity();
      if (!identity.id || !plan[identity.id]) return;
      var m = /^(.+)-set-([1-9]\d*)$/.exec(identity.id);
      var choices = ageOptions.filter(function (a) { return a.value === m[1]; });
      if (choices.length !== 1) return;
      destSelect.value = choices[0].dest;
      fillAges(choices[0].dest);
      ageSelect.value = m[1];
      numberInput.value = m[2];
      numberAuto = true;
    }

    // Live preview: show the id that will be used, and fill the title unless the owner typed one.
    function refreshPreview() {
      var dest = currentDest();
      if (needsLevel()) { show(levelWrap); } else { hide(levelWrap); }
      /* The number field says "Year of the paper" for the PGT previous-year papers, and its usual words otherwise. */
      if (numberLabelEl) numberLabelEl.textContent = (dest && dest.numberLabel) || numberLabelDefault;
      if (numberHintEl) numberHintEl.textContent = (dest && dest.numberHint) || numberHintDefault;
      /* The year is read from the file's name or its set id ("up-pgt-english-2005") and put in the box, once,
         unless the owner has typed one. A wrong guess is caught below, where the two years are compared. */
      if (dest && dest.yearFromFile && yearGuess && !numberInput.value && !numberTouched) { numberInput.value = String(yearGuess); numberAuto = true; }
      /* UGC NET Paper 1: the session month and the label are read from the file name too ("ugc-net-paper-1-2019-jun-shift-1.json"). */
      if (dest && dest.paper1) {
        show(sessionWrap); show(labelWrap);
        if (monthGuess && sessionSelect && !sessionSelect.value && !sessionTouched) { sessionSelect.value = String(monthGuess); }
        if (labelGuess && labelInput && !labelInput.value && !labelTouched) { labelInput.value = labelGuess; }
      } else { hide(sessionWrap); hide(labelWrap); }
      var number = currentNumber();
      fillAges(dest && dest.needsAge ? dest.id : '');
      fillPapers(dest && dest.needsPaper ? dest.id : '');
      var age = ageSelect.value;
      var picked = chosenPaper();
      var extra = p1Extra();
      if (dest && dest.needsAge) {
        var ageLab = ageWrap.querySelector('span');
        if (ageLab) ageLab.textContent = (dest.ageLabel || 'Which age?');
        show(ageWrap);
      } else { hide(ageWrap); }
      if (dest && dest.needsPaper) { show(paperWrap); hide(numberWrap); } else { hide(paperWrap); show(numberWrap); }

      var slug = slugFor(dest, number, age, picked && picked.id, extra);
      var destinationError = dest && slug ? literatureError(dest, slug) : '';
      if (destinationError) {
        slugPreview.textContent = destinationError;
      } else if (!dest) {
        slugPreview.textContent = '';
      } else if (dest.needsPaper && !picked) {
        slugPreview.textContent = 'Now choose the paper.';
      } else if (!dest.needsPaper && !number) {
        slugPreview.textContent = dest.paper1 ? 'Now type the year.' : 'Now type the number.';
      } else if (dest.paper1 && !extra.month) {
        slugPreview.textContent = 'Now choose the session (the month the exam was held).';
      } else if (dest.paper1 && extra.labelText && !extra.labelSlug) {
        slugPreview.textContent = 'The label needs at least one letter or digit.';
      } else if (dest.paper1 && dest.freeIds.indexOf(slug) > -1) {
        slugPreview.textContent = 'This paper is already on the website as a FREE paper (' + slug + '), so it cannot also be a login paper.';
      } else if (dest.needsAge && !age) {
        slugPreview.textContent = 'Now choose the age.';
      } else if (!dest.needsPaper && !numberFits(dest, number)) {
        slugPreview.textContent = 'This number cannot be used here. ' + dest.numberNote;
      } else {
        slugPreview.innerHTML = 'It will be saved as <strong>' + esc(slug) + '</strong>' +
          (needsLevel() ? ' at the ' + esc(cap(chosenLevel())) + ' level' : '') +
          (dest.selfServe ? ' — once it is Live it shows on its page at once. No rebuild is needed.'
            : dest.autoPage ? ' — it will show on its page after the site is next built.'
                         : ' — the questions go into the database. When you upload, this page checks that the set has a page on the site.');
        /* If the file's own year is not the year chosen, say so before anything is saved. */
        if (dest.yearFromFile && yearGuess && yearGuess !== number) {
          slugPreview.innerHTML += '<br><strong>Check the year:</strong> the file says ' + esc(yearGuess) + ', but you chose ' + esc(number) + '.';
        }
      }

      if (dest && dest.needsPaper) {
        if (picked && !titleTouched) titleInput.value = picked.title;
      } else if (dest && dest.paper1) {
        if (!titleTouched && number && extra.month) titleInput.value = p1Title(number, extra);
      } else if (dest && number && !titleTouched) {
        titleInput.value = dest.titleTemplate ? dest.titleTemplate.replace('{n}', number) : dest.titleWord + ' ' + number;
      }
      if (titleNote) titleNote.textContent = dest ? dest.titleNote : '';
      updateReplaceNote();
    }

    /* Tell the owner, before they upload, whether a paper is already saved at this slug + level, so
       a replace (overwrite) is never a surprise. Debounced; a stale answer (the choice moved on
       while the read was in flight) is dropped. Owner, 2026-11-24. */
    var replaceTimer = null;
    function updateReplaceNote() {
      if (!summary) return;
      if (!client || !papers.length) { summary.textContent = ''; return; }
      var dest = currentDest();
      if (!dest) { summary.textContent = ''; return; }
      var number = currentNumber();
      var picked = chosenPaper();
      var slug = slugFor(dest, number, ageSelect.value, picked && picked.id, p1Extra());
      if (!slug || (!dest.needsPaper && !numberFits(dest, number))) { summary.textContent = ''; return; }
      var levels = papers.map(function (p) { return p.body.level || chosenLevel(); });
      clearTimeout(replaceTimer);
      var mySlug = slug;
      replaceTimer = setTimeout(function () {
        client.from('mcq_papers').select('level, rev, status').eq('set_id', mySlug).then(function (res) {
          var curSlug = slugFor(currentDest(), currentNumber(), ageSelect.value, (chosenPaper() || {}).id, p1Extra());
          if (curSlug !== mySlug) return;   // the choice moved on: drop this answer
          var rows = (!res.error && res.data) ? res.data : [];
          var hit = rows.filter(function (r) { return levels.indexOf(r.level) > -1; });
          var other = rows.filter(function (r) { return levels.indexOf(r.level) < 0; });
          if (!hit.length && !other.length) {
            summary.textContent = 'Nothing is saved here yet — this will be a new paper.';
            return;
          }
          if (!hit.length && other.length) {
            summary.textContent = '⚠ An old copy of this paper is saved here at the ' +
              other.map(function (r) { return cap(r.level); }).join(' and ') +
              ' level. Uploading will replace it with this file.';
            return;
          }
          var hr = hit.reduce(function (n, r) { return Math.max(n, r.rev); }, 0);
          var anyLive = hit.some(function (r) { return r.status === 'live'; });
          summary.textContent = '⚠ A paper is already saved here (' +
            hit.map(function (r) { return cap(r.level); }).join(' and ') + ', rev ' + hr + ', ' +
            (anyLive ? 'Live' : 'Draft') + '). Uploading will REPLACE it with this file.';
        }, function () { summary.textContent = ''; });
      }, 250);
    }

    destSelect && destSelect.addEventListener('change', function () { refreshPreview(); });
    ageSelect && ageSelect.addEventListener('change', function () { refreshPreview(); });
    paperSelect && paperSelect.addEventListener('change', function () { refreshPreview(); });
    sessionSelect && sessionSelect.addEventListener('change', function () { sessionTouched = true; refreshPreview(); });
    labelInput && labelInput.addEventListener('input', function () { labelTouched = true; refreshPreview(); });
    numberInput && numberInput.addEventListener('input', function () { numberTouched = true; numberAuto = false; refreshPreview(); });
    levelSelect && levelSelect.addEventListener('change', function () { refreshPreview(); });
    titleInput && titleInput.addEventListener('input', function () { titleTouched = true; });

    /* --- the admin Upload centre links here with ?dest=<destination id> (owner, 2026-12-03) ---
       Only a preselection: the destination can still be changed, and every check below stays as it was.
       An id that is not one of the options is ignored, so a wrong link can do nothing but show the page as usual. */
    (function preselectFromCentre() {
      var want = '';
      try { want = new URLSearchParams(window.location.search).get('dest') || ''; } catch (e) { want = ''; }
      if (!want || !destSelect) return;
      var found = null;
      Array.prototype.slice.call(destSelect.options).forEach(function (o) { if (o.value === want) found = o; });
      if (!found) return;
      destSelect.value = want;
      var from = el('upFrom');
      var name = el('upFromName');
      if (name) name.textContent = (found.textContent || '').trim();
      if (from) show(from);
      refreshPreview();
    })();

    /* --- who is this? --- */
    whenAuth().then(function (auth) {
      if (!auth || !auth.configured || !auth.client) { notice.textContent = 'You are not allowed to use this page.'; return; }
      return auth.session().then(function (s) {
        if (!s || !s.user) { notice.textContent = 'You are not allowed to use this page.'; return; }
        return auth.client.from('paper_admins').select('user_id').maybeSingle()
          .then(function (res) {
            if (res.error || !res.data) { notice.textContent = 'You are not allowed to use this page.'; return; }
            client = auth.client;
            // Paid layer (owner, 2026-11-18): once the pass is on sale, every new paper is saved as paid.
            client.from('pass_plans').select('id').eq('active', true).limit(1).then(function (r) {
              passOnSale = !r.error && !!(r.data && r.data.length);
            }, function () {});
            notice.textContent = 'Signed in as the owner. Choose a question file to begin.';
            show(body);
          });
      });
    }).catch(function () { notice.textContent = 'You are not allowed to use this page.'; });

    /* --- a file was chosen --- */
    filesInput.addEventListener('change', function () {
      clearFail(fileError); clearFail(goError);
      hide(details); hide(goCard); hide(doneCard);
      paint([]);
      papers = []; titleTouched = false; numberTouched = false; yearGuess = 0;
      monthGuess = 0; labelGuess = ''; sessionTouched = false; labelTouched = false; untaggedTotal = 0;
      if (sessionSelect) sessionSelect.value = '';
      if (labelInput) labelInput.value = '';
      if (numberAuto && numberInput) { numberInput.value = ''; }   // a year this page filled in for the last file is not kept
      numberAuto = false;

      var chosen = Array.prototype.slice.call(filesInput.files || []);
      if (!chosen.length) return;
      if (chosen.length > 3) { fail(fileError, 'Choose at most three files — one for each level.'); return; }

      paint([line('info', 'Reading ' + chosen.length + ' file(s)…')]);

      Promise.all(chosen.map(function (f) {
        return f.text().then(function (text) {
          var parsed = null, err = '';
          try { parsed = unwrap(JSON.parse(text)); } catch (e) { err = e.message || 'it is not readable JSON'; }
          return { name: f.name, body: parsed, err: err };
        });
      })).then(function (read) {
        var items = [], problems = [];

        read.forEach(function (r) {
          if (r.err) {
            problems.push(r.name + ': ' + r.err);
            items.push(line('no', r.name + ' — this file is not readable JSON.'));
            return;
          }
          var probs = checkOneFile(r.name, r.body);
          if (probs.length) {
            probs.slice(0, 12).forEach(function (p) { items.push(line('no', r.name + ' — ' + p)); });
            if (probs.length > 12) items.push(line('no', r.name + ' — and ' + (probs.length - 12) + ' more problem(s).'));
            problems = problems.concat(probs);
          } else {
            var told = (r.body.level ? r.body.level + ' level' : '') +
              (r.body.level && r.body.rev ? ', ' : '') + (r.body.rev ? 'rev ' + r.body.rev : '');
            items.push(line('ok', r.name + ' — ' + r.body.questions.length + ' questions' + (told ? ', ' + told : '') + '.'));
            if (!r.body.level) items.push(line('info', r.name + ' — it does not say which level it is. Choose the level below.'));
            if (!r.body.rev) items.push(line('info', r.name + ' — it does not say which rev it is. This page will use the next free rev.'));
            papers.push({ name: r.name, body: r.body });
          }
        });

        if (problems.length || !papers.length) {
          paint(items);
          fail(fileError, 'This file cannot be uploaded yet. Fix what is marked above, or ask for a corrected file.');
          return;
        }

        /* A year in the file's name or set id, such as up-pgt-english-2005.json (used by the PGT previous-year papers). */
        (function () {
          var found = {};
          read.forEach(function (r) {
            var from = [r.name, r.body && r.body.setId];
            from.forEach(function (t) {
              var m = /(?:^|[^0-9])((?:19|20)\d\d)(?:[^0-9]|$)/.exec(String(t || ''));
              if (m) found[m[1]] = 1;
            });
          });
          var ys = Object.keys(found);
          yearGuess = ys.length === 1 ? parseInt(ys[0], 10) : 0;
          /* UGC NET Paper 1: a month (jun, june, dec ...) and a label (shift-1, set-w, day-2) from the same names. */
          var names = [];
          read.forEach(function (r) { names.push(String(r.name || '').toLowerCase()); names.push(String(r.body && r.body.setId || '').toLowerCase()); });
          for (var ni = 0; ni < names.length && !monthGuess; ni++) {
            var mm = /(?:^|[^a-z])(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*(?=[^a-z]|$)/.exec(names[ni]);
            if (mm) monthGuess = MON3.indexOf(mm[1]) + 1;
          }
          for (var li = 0; li < names.length && !labelGuess; li++) {
            var lm = /(?:^|[^a-z])((?:shift|set|day)[-_ ]*[a-z0-9]+)/.exec(names[li]);
            if (lm) labelGuess = lm[1].replace(/[-_ ]+/g, ' ').replace(/(^| )[a-z]/g, function (c) { return c.toUpperCase(); }).replace(/^([A-Za-z]+) ([A-Za-z0-9]+)$/, '$1 $2');
          }
        })();
        papers.forEach(function (p) {
          p.body.questions.forEach(function (q) { if (!String(q && q.topicId || '').trim()) untaggedTotal++; });
        });
        if (untaggedTotal) {
          items.push(line('info', untaggedTotal + ' question' + (untaggedTotal === 1 ? ' has' : 's have') + ' no topic tag. That is fine for a UGC NET Paper 1 paper. For any other destination the upload will be stopped.'));
          paint(items);
        }

        // The files must be one set (same inner id), each level once, same rev. The inner id is a
        // sanity check that they belong together; it does NOT decide where the paper goes.
        /* A file with no level of its own takes the level chosen below, and there is only one such
           choice — so only one such file can be uploaded at a time. */
        var noLevel = papers.filter(function (p) { return !p.body.level; });
        if (noLevel.length && papers.length > 1) {
          paint(items);
          fail(fileError, 'One of these files does not say which level it is (' + noLevel[0].name +
            '). Upload that one on its own and choose its level, or ask for files that name their level.');
          return;
        }
        var sets = {}, levels = {};
        papers.forEach(function (p) { if (p.body.setId) sets[p.body.setId] = 1; if (p.body.level) levels[p.body.level] = (levels[p.body.level] || 0) + 1; });
        if (Object.keys(sets).length > 1) {
          paint(items);
          fail(fileError, 'These files look like different sets (' + Object.keys(sets).join(', ') + '). Upload the levels of one set at a time.');
          return;
        }
        var twice = Object.keys(levels).filter(function (l) { return levels[l] > 1; });
        if (twice.length) { paint(items); fail(fileError, 'Two files say they are the same level (' + twice.join(', ') + ').'); return; }
        var revs = {};
        papers.forEach(function (p) { if (p.body.rev) revs[String(p.body.rev)] = 1; });
        if (Object.keys(revs).length > 1) { paint(items); fail(fileError, 'The files are at different revs (' + Object.keys(revs).join(', ') + '). All levels of one set must share a rev.'); return; }

        items.push(line('info', papers.length + ' level(s) · ' +
          papers.reduce(function (n, p) { return n + p.body.questions.length; }, 0) + ' questions in all' +
          (papers[0].body.rev ? ' · rev ' + papers[0].body.rev : '') + '.'));
        paint(items);

        // Check the tags against the live topic list (this does not need to know where it goes).
        var tags = {};
        papers.forEach(function (p) {
          p.body.questions.forEach(function (q) {
            if (q.topicId) tags['t:' + q.topicId] = q.topicId;
            if (q.periodId) tags['p:' + q.periodId] = q.periodId;
          });
        });
        var topicIds = [], periodIds = [];
        Object.keys(tags).forEach(function (k) { if (k.charAt(0) === 't') topicIds.push(tags[k]); else periodIds.push(tags[k]); });
        var all = topicIds.concat(periodIds).filter(function (v, i, a) { return a.indexOf(v) === i; });

        (all.length ? client.from('topics').select('id, kind').in('id', all) : Promise.resolve({ data: [], error: null })).then(function (res) {
          var known = {};
          if (!res.error && res.data) res.data.forEach(function (r) { known[r.id] = r.kind; });
          var missingTopics = topicIds.filter(function (id) { return !known[id]; });
          var notPeriods = periodIds.filter(function (id) { return known[id] !== 'period'; });

          if (res.error) {
            items.push(line('info', 'Could not check the tags against the topic list: ' + res.error.message));
          } else if (missingTopics.length) {
            items.push(line('no', 'These topic tags are not in the topic list: ' + missingTopics.slice(0, 8).join(', ') + (missingTopics.length > 8 ? '…' : '')));
          } else if (notPeriods.length) {
            items.push(line('no', 'These period tags are not a period: ' + notPeriods.slice(0, 8).join(', ') + (notPeriods.length > 8 ? '…' : '')));
          } else if (all.length) {
            items.push(line('ok', 'All ' + all.length + ' tags are real nodes of the topic list.'));
          }
          paint(items);

          if (missingTopics.length || notPeriods.length) {
            fail(fileError, 'This file cannot be uploaded yet. Fix what is marked above, or ask for a corrected file.');
            return;
          }
          selectLiteratureIdentity();
          show(details);
          show(goCard);
          refreshPreview();
        }).catch(function (e) {
          paint(items);
          fail(fileError, 'Could not reach the database: ' + (e && e.message ? e.message : 'unknown error'));
        });
      }).catch(function (e) {
        fail(fileError, 'Could not read the file: ' + (e && e.message ? e.message : 'unknown error'));
      });
    });

    /* --- the final check (owner, 2026-11-15) ---
       Upload ke baad page khud dekhta hai ki paper sach me page par khulega ya nahi, aur jo kami hai
       saaf shabdon me likhta hai. Agar kuch theek karna ho to ek "Copy for Claude" text deta hai. */
    function pageUrlFor(dest, setId, number) {
      if (dest && dest.needsPaper && dest.paperPath) return dest.paperPath;
      /* UGC NET Paper 1 (login): one page for every paper, named by ?id= (rule 18). The page and its review page are what must exist. */
      if (dest && dest.paper1 && dest.pageBase) return dest.pageBase;
      /* UGC NET Paper 1 MCQ sets: one pre-built page for every paid set, named by ?id= (rule 18). */
      if (dest && dest.dynamicPage && dest.pageBase) return dest.pageBase;
      if (plan[setId] && plan[setId].path) return plan[setId].path;
      if (dest && dest.pageBase && number) return dest.pageBase + (dest.pageRoute || 'test-{n}/').replace('{n}', number);
      return '';
    }
    function getPage(url) {
      return fetch(url, { cache: 'no-store' }).then(
        function (r) { return { ok: r.ok, status: r.status }; },
        function () { return { ok: null, status: 0 }; }
      );
    }
    function cap(w) { return w ? w.charAt(0).toUpperCase() + w.slice(1) : w; }

    function finalChecks(ctx) {
      var items = [];
      var dest = ctx.dest, setId = ctx.setId, saved = ctx.saved || [];
      var p = plan[setId] || null;
      var isLit = !!dest.registryPlan;
      var url = pageUrlFor(dest, setId, ctx.number);

      return Promise.all([
        client.from('paper_catalog').select('set_id, status, question_count, title').eq('set_id', setId).maybeSingle()
          .then(function (r) { return r; }, function (e) { return { error: e }; }),
        url ? getPage(url) : Promise.resolve(null),
        url ? getPage(url + 'review/') : Promise.resolve(null)
      ]).then(function (got) {
        var cat = got[0], test = got[1], rev = got[2];

        // 1. Is it in the public paper list?
        if (cat.error) {
          items.push({ k: 'warn', t: 'Could not read the paper list to check it: ' + (cat.error.message || 'unknown error') + '.' });
        } else if (!cat.data) {
          items.push({ k: 'no', t: 'It is not in the public paper list. The database should add it by itself, so this needs Claude.' });
        } else if (cat.data.status === 'live') {
          items.push({ k: 'ok', t: 'It is in the public paper list as Live (' + cat.data.question_count + ' questions).' });
        } else {
          items.push({ k: 'info', t: 'It is in the paper list as Draft, so students do not see it.' });
        }

        // 2. Levels and count against the registry plan (English Literature sets).
        if (isLit) {
          if (!p) {
            items.push({ k: 'no', t: 'No page is planned for this set yet (' + setId + '). The questions are saved safely, but nobody can open this set until Claude adds the set to the registry. Send Claude the text below.' });
          } else {
            var have = saved.map(function (r) { return r.level; });
            var missing = p.levels.filter(function (l) { return have.indexOf(l) < 0; });
            var extra = have.filter(function (l) { return p.levels.indexOf(l) < 0; });
            if (!missing.length && !extra.length) {
              items.push({ k: 'ok', t: 'Levels match the plan: ' + p.levels.map(cap).join(' and ') + '.' });
            }
            if (missing.length) {
              items.push({ k: 'warn', t: 'The plan for this set has ' + p.levels.map(cap).join(' and ') + ', but ' + missing.map(cap).join(' and ') + (missing.length > 1 ? ' are' : ' is') + ' not uploaded yet. A student who picks ' + missing.map(cap).join(' or ') + ' will see "This set is not open to you yet." Upload the missing file (same age, same set number), or ask Claude to take that level out of the plan.' });
            }
            if (extra.length) {
              items.push({ k: 'warn', t: 'You uploaded ' + extra.map(cap).join(' and ') + ', which is not in the plan for this set. The page will not offer it until Claude adds it to the plan.' });
            }
            var badCount = saved.filter(function (r) {
              var n = (r.body && r.body.questions) ? r.body.questions.length : 0;
              return p.count && n !== p.count;
            });
            if (badCount.length) {
              items.push({ k: 'warn', t: 'The plan says ' + p.count + ' questions at each level, but ' + badCount.map(function (r) { return cap(r.level) + ' has ' + r.body.questions.length; }).join(' and ') + '. The page text may be wrong until Claude updates the plan.' });
            }
            var revSet = {};
            saved.forEach(function (r) { revSet[r.rev] = 1; });
            if (Object.keys(revSet).length > 1) {
              items.push({ k: 'warn', t: 'The levels of this set are saved at different revs (' + saved.map(function (r) { return r.level + ' rev ' + r.rev; }).join(', ') + '). It is tidier when they match. Tell Claude if this was not on purpose.' });
            }
            if (p.state === 'free') {
              items.push({ k: 'warn', t: 'Set ' + p.n + ' of this age is already open to everyone as a free set. This login copy will not replace it on the page. Check the set number.' });
            }
            if (p.state === 'login' && p.rev && saved.length && saved[0].rev !== p.rev) {
              items.push({ k: 'warn', t: 'The registry says rev ' + p.rev + ' for this set, but you saved rev ' + saved[0].rev + '. Tell Claude so the two match.' });
            }
          }
        }

        // 2b. Can the page read the levels that were saved? (Its page asks for one level only.)
        if (dest.pageLevels && dest.pageLevels.length) {
          var unread = saved.map(function (r) { return r.level; })
            .filter(function (l) { return dest.pageLevels.indexOf(l) < 0; });
          if (unread.length) {
            items.push({ k: 'no', t: 'The page for this paper only opens the ' + dest.pageLevels.map(cap).join(' and ') +
              ' level, but you saved ' + unread.map(cap).join(' and ') + '. Students would see nothing. Ask for the file at the ' +
              dest.pageLevels.map(cap).join(' or ') + ' level, or send Claude the text below.' });
          }
        }

        // 3. Does the page itself exist on the site?
        if (url && (!isLit || p)) {
          if (test && test.ok === true && rev && rev.ok === true) {
            items.push({ k: 'ok', t: 'Its test page and review page are on the site (' + url + ').' });
          } else if (test && test.ok === null) {
            items.push({ k: 'warn', t: 'Could not check whether the page ' + url + ' is on the site (no network answer). Open it yourself to be sure.' });
          } else {
            var which = (test && test.ok === false ? 'test page' : '') + (test && test.ok === false && rev && rev.ok === false ? ' and ' : '') + (rev && rev.ok === false ? 'review page' : '');
            items.push({ k: 'no', t: 'The ' + (which || 'page') + ' for this paper (' + url + ') is not on the site yet. If a new site build was only just started, wait a few minutes and check again by opening the link. If it is still missing, send Claude the text below.' });
          }
        }
        return items;
      });
    }

    /* A few questions may be the same as a question in another paper (owner, 2026-11-18; the database allows
       up to 10 and refuses a copy). They are saved and live; this only TELLS the owner which ones, as plain
       information (kind 'info'), never as a failure. Admin-only RPC, ids only. If it cannot be read, say nothing. */
    function similarCheck(setId, isPyq) {
      return client.rpc('paper_similar_questions', { p_set_id: setId }).then(function (res) {
        var rows = (!res.error && Array.isArray(res.data)) ? res.data : [];
        if (!rows.length) return [];
        var list = rows.slice(0, 10).map(function (r) { return r.question_id + ' = ' + r.other_set_id + ' ' + r.other_question_id; }).join('; ');
        if (isPyq) {
          /* Previous-year papers repeat questions of other years; only a copy (more than half the same) is refused. */
          return [{ k: 'info', t: rows.length + ' question' + (rows.length === 1 ? ' has' : 's have') +
            ' the same text as a question in another paper (some may have other options): ' + list +
            '. Papers of different years often repeat questions, so this is saved as it is. Nothing to fix.' }];
        }
        return [{ k: 'info', t: rows.length + ' question' + (rows.length === 1 ? ' is' : 's are') +
          ' the same as a question in another paper (up to 10 is allowed): ' + list +
          '. They are saved and the paper is live. Nothing to fix unless this was not meant to be shared.' }];
      }, function () { return []; });
    }

    function verdictFor(items, status) {
      var no = items.filter(function (i) { return i.k === 'no'; }).length;
      var warn = items.filter(function (i) { return i.k === 'warn'; }).length;
      if (no) return { k: 'no', t: 'Saved, but students cannot open it yet. See what is marked below.' };
      if (status === 'draft') {
        return warn
          ? { k: 'warn', t: 'Saved as a Draft. Check the points below before you make it Live.' }
          : { k: 'ok', t: 'Saved as a Draft. Students cannot see it yet. Make it Live on the All papers page when you are ready.' };
      }
      if (warn) return { k: 'warn', t: 'It is Live, but check the points below.' };
      return { k: 'ok', t: 'It is Live. Students can open it now (a paid paper: those with the All Access pass). No rebuild is needed.' };
    }

    function claudeText(ctx, verdict, items) {
      var tag = { ok: 'OK', warn: 'WARNING', no: 'PROBLEM', info: 'NOTE' };
      var out = [];
      out.push('Upload check from /admin/upload-paper/ (' + new Date().toISOString().slice(0, 10) + ')');
      out.push('Paper: ' + ctx.setId + ' (' + (ctx.title || '') + ')');
      out.push('Where: ' + (ctx.dest.label || ctx.dest.id));
      out.push('Status chosen: ' + ctx.status);
      if (ctx.saved && ctx.saved.length) {
        out.push('Saved in the database: ' + ctx.saved.map(function (r) {
          return r.level + ' (' + ((r.body && r.body.questions) ? r.body.questions.length : '?') + ' questions, rev ' + r.rev + ', ' + r.status + ')';
        }).join('; '));
      }
      out.push('Result: ' + verdict.t);
      out.push('');
      items.forEach(function (i) { out.push('[' + (tag[i.k] || i.k) + '] ' + i.t); });
      out.push('');
      out.push('Please look into the warnings and problems above, find the cause and fix it. Do not add any questions of your own.');
      return out.join('\n');
    }

    function showOutcome(ctx, verdict, items, heading) {
      doneTitle.textContent = heading || 'Done';
      verdictBox.className = 'upverdict is-' + verdict.k;
      verdictBox.textContent = verdict.t;
      doneReport.innerHTML = items.map(function (i) { return line(i.k, i.t); }).join('');
      var needsHelp = items.some(function (i) { return i.k === 'no' || i.k === 'warn'; }) || verdict.k === 'no';
      if (needsHelp) {
        copyText.value = claudeText(ctx, verdict, items);
        copyNote.textContent = '';
        show(copyBox);
      } else {
        hide(copyBox);
      }
      show(doneCard);
      doneCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    copyBtn && copyBtn.addEventListener('click', function () {
      var text = copyText.value;
      function done(ok) { copyNote.textContent = ok ? ' Copied. Now paste it to Claude.' : ' Could not copy by itself: select the text above and copy it.'; }
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { done(true); }, function () { copyText.select(); done(false); });
          return;
        }
      } catch (e) {}
      try { copyText.select(); done(document.execCommand('copy')); } catch (e) { done(false); }
    });

    /* --- upload --- */
    goButton && goButton.addEventListener('click', function () {
      clearFail(goError);
      if (!client || !papers.length) return;

      var dest = currentDest();
      var number = currentNumber();
      var age = ageSelect.value;
      var picked = chosenPaper();
      var title = String(titleInput.value || '').trim();
      var status = statusSelect.value === 'live' ? 'live' : 'draft';

      if (!dest) { fail(goError, 'Choose where this paper goes (the exam / series).'); return; }
      if (dest.needsAge && !age) { fail(goError, 'Choose the age for this MCQ set.'); return; }
      if (dest.needsPaper) {
        if (!picked) { fail(goError, 'Choose which paper this is.'); return; }
        dest.paperPath = picked.path;
        number = 0;       /* a previous-year paper has no number */
      } else {
        if (!number) { fail(goError, dest.paper1 ? 'Type the year of the paper.' : 'Type the test or set number (a whole number, 1 or more).'); return; }
        if (!numberFits(dest, number)) { fail(goError, 'This number cannot be used here. ' + dest.numberNote); return; }
      }
      var p1 = p1Extra();
      if (dest.paper1) {
        if (!p1.month) { fail(goError, 'Choose the session (the month the exam was held).'); return; }
        if (p1.labelText && !p1.labelSlug) { fail(goError, 'The label needs at least one letter or digit.'); return; }
      }
      if (!title) { fail(goError, 'Give the paper a title.'); return; }
      /* Only UGC NET Paper 1 may go without topic tags (rule 18); the database says the same. */
      if (untaggedTotal && !dest.untagged) {
        fail(goError, untaggedTotal + ' question' + (untaggedTotal === 1 ? ' has' : 's have') + ' no topic tag (topicId). Only a UGC NET Paper 1 paper can be uploaded without tags. Choose that destination, or ask for a tagged file.');
        return;
      }

      var setId = slugFor(dest, number, age, picked && picked.id, p1);
      var destinationError = literatureError(dest, setId);
      if (destinationError) { fail(goError, destinationError); return; }
      if (dest.paper1 && dest.freeIds.indexOf(setId) > -1) {
        fail(goError, 'This paper is already on the website as a FREE paper (' + setId + '). A free paper is public, so it cannot also be a login paper.');
        return;
      }
      /* A file may name its own level and rev. When it does not, the level is the one chosen above
         and the rev is worked out below, once we know what is already saved under this id. */
      var fileRev = parseInt(papers[0].body.rev, 10);
      var levelOf = function (p) { return p.body.level || chosenLevel(); };

      goButton.disabled = true;
      goButton.textContent = 'Checking…';

      // Is a paper already saved here? If so, this upload REPLACES it (owner, 2026-11-24).
      // The corrected or edited file need NOT carry a higher rev by hand: when its own rev is not
      // above what is already saved, the next free rev is used, so the replace always goes through.
      // The database refuses only a rev that goes DOWN, and never treats the same set + level as a
      // clash with "another paper". A STALE copy of this same paper sitting at a WRONG level (for
      // example Day 25 loaded as "easy" when the day page reads "medium") holds the same frozen
      // question ids, so the database would block the correct file; such a copy is removed first.
      client.from('mcq_papers').select('set_id, level, rev, status, access, body').eq('set_id', setId).then(function (res) {
        var chosenLevels = papers.map(levelOf);
        var existing = (!res.error && res.data) ? res.data : [];
        var same = existing.filter(function (r) { return chosenLevels.indexOf(r.level) > -1; });
        // The ids this upload carries. A row at ANOTHER level of the SAME slot that holds any of them
        // is a stale prior copy of this paper (the levels of a real set carry different ids), and it
        // must go before the correct file can be saved.
        var upIds = {};
        papers.forEach(function (p) { (p.body.questions || []).forEach(function (q) { if (q && q.id) upIds[q.id] = 1; }); });
        var stale = existing.filter(function (r) {
          if (chosenLevels.indexOf(r.level) > -1) return false;   // that level is replaced by the upsert
          var qs = (r.body && r.body.questions) || [];
          return qs.some(function (q) { return q && q.id && upIds[q.id]; });
        });
        var removed = stale.map(function (r) { return r.level; });
        var highest = same.reduce(function (n, r) { return Math.max(n, r.rev); }, 0);
        var replacing = same.length > 0 || stale.length > 0;
        // Honor a file that names a higher rev; otherwise take the next free rev above what is saved.
        var newRev = (fileRev >= 1 && fileRev > highest) ? fileRev : highest + 1;
        // Paid or login (owner, 2026-11-18): a paper that is already paid stays paid on a new upload
        // (the database refuses anything else). Once the pass is on sale, every new paper is paid
        // (owner: everything behind a login goes behind the pass; free files stay free).
        var access = (existing.some(function (r) { return r.access === 'paid'; }) ||
                      dest.access === 'paid' || passOnSale) ? 'paid' : 'login';

        // Build each level's row, with the id, the level, the rev and the catalog fields set from the
        // owner's choice, not from the file. Question ids inside are left exactly as supplied (frozen).
        var rows = papers.map(function (p) {
          var out = {};
          Object.keys(p.body).forEach(function (k) { out[k] = p.body[k]; });
          delete out.bare;
          out.setId = setId;
          if (number && !dest.noSetNumber) { out.setNumber = number; } else { delete out.setNumber; }
          out.title = title;
          if (dest.paper1) {
            /* The paper's own names, so the test page, the hub card and the review all read the same. */
            out.ageName = 'UGC NET Paper 1';
            out.paper = 'I';
            out.session = MONTHS[p1.month - 1] + ' ' + number;
            if (p1.labelText) { out.variant = p1.labelText; } else { delete out.variant; }
            out.setName = 'Paper I \u2014 ' + out.session + (p1.labelText ? ' (' + p1.labelText + ')' : '');
          }
          out.kind = dest.kind;
          out.level = levelOf(p);
          out.rev = newRev;
          if (dest.examId) { out.examId = dest.examId; } else { delete out.examId; }
          return { set_id: setId, level: out.level, access: access, rev: newRev, status: status, body: out };
        });

        goButton.textContent = removed.length ? 'Replacing…' : 'Uploading…';
        // Remove any stale wrong-level copy of this paper first, so the correct file is not blocked.
        var cleanup = removed.length
          ? Promise.all(stale.map(function (r) {
              return client.from('mcq_papers').delete().eq('set_id', setId).eq('level', r.level)
                .then(function (d) { if (d.error) throw new Error('Could not remove the old ' + r.level + ' copy that was blocking this upload: ' + d.error.message); });
            }))
          : Promise.resolve();
        cleanup
          .then(function () { return client.from('mcq_papers').upsert(rows, { onConflict: 'set_id,level' }); })
          .then(function (res2) {
            if (res2.error) throw new Error(res2.error.message || 'the database refused it');
            return client.from('mcq_papers').select('set_id, level, rev, status, body').eq('set_id', setId);
          })
          .then(function (res3) {
            if (res3.error) throw new Error(res3.error.message || 'could not read it back');
            var saved = res3.data || [];
            var jobs = rows.map(function (r) {
              var back = saved.filter(function (s) { return s.level === r.level; })[0];
              return Promise.all([
                fingerprint(canonical(r.body)),
                back ? fingerprint(canonical(back.body)) : Promise.resolve('')
              ]).then(function (f) {
                return { level: r.level, sent: f[0], got: f[1], count: (r.body.questions || []).length, back: back };
              });
            });
            return Promise.all(jobs).then(function (results) { return { results: results, saved: saved }; });
          })
          .then(function (out) {
            var results = out.results;
            var ctx = { dest: dest, setId: setId, number: number, title: title, status: status, saved: out.saved };
            var items = [], allMatch = true;
            results.forEach(function (r) {
              if (r.back && r.sent === r.got) {
                items.push({ k: 'ok', t: r.level + ': ' + r.count + ' questions saved, rev ' + r.back.rev + ', ' + r.back.status + '. Code ' + r.sent + '.' });
              } else {
                allMatch = false;
                items.push({ k: 'no', t: r.level + ': what the database holds does not match the file. Upload it again.' });
              }
            });
            goButton.textContent = 'Checking the site…';
            var next = allMatch
              ? Promise.all([finalChecks(ctx), similarCheck(setId, dest.pyq)]).then(function (got) {
                  var head = [];
                  if (removed.length) head.push({ k: 'ok', t: 'Removed the old copy of this paper that was saved at the ' + removed.map(cap).join(' and ') + ' level (the wrong level for this page) and put this file in its place.' });
                  else if (replacing) head.push({ k: 'ok', t: 'This replaced the paper that was already saved here (rev ' + highest + ' → rev ' + newRev + '). The old questions are gone; students now get this file.' });
                  head.push({ k: 'info', t: 'Saved as ' + setId + (access === 'paid' ? ', a paid paper: students need the All Access pass to open it.' : ', a login paper: any logged-in student can open it.') });
                  return items.concat(head, got[1], got[0]);
                })
              : Promise.resolve(items);
            return next.then(function (all) {
              var verdict = allMatch ? verdictFor(all, status)
                : { k: 'no', t: 'It was not saved correctly. Upload it again.' };
              showOutcome(ctx, verdict, all);
              goButton.textContent = 'Upload this paper';
              goButton.disabled = false;
            });
          })
          .catch(function (e) {
            var msg = 'It was not uploaded. The database said: ' + (e && e.message ? e.message : 'unknown error');
            fail(goError, msg);
            try {
              showOutcome({ dest: dest, setId: setId, number: number, title: title, status: status, saved: [] },
                { k: 'no', t: 'It was not uploaded.' }, [{ k: 'no', t: msg }], 'Not uploaded');
            } catch (e2) {}
            goButton.textContent = 'Upload this paper';
            goButton.disabled = false;
          });
      }).catch(function (e) {
        goButton.disabled = false; goButton.textContent = 'Upload this paper';
        fail(goError, 'Could not reach the database: ' + (e && e.message ? e.message : 'unknown error'));
      });
    });
  });
})();
