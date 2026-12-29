/* =========================================================
   CBT TEST ENGINE  —  /quizzes/mcq/<age>/set-<n>/
   assets/cbt.js

   Ek waqt me ek sawal, upar ulti ginti wali ghadi, neeche
   Previous / Review / Next, side me poori palette. Submit
   dabane par hi result banta hai — pehle nahi.

   Page khud batata hai use kya chalana hai:
     <div data-cbt data-back="/quizzes/mcq/old-english/"
          data-set="old-english-set-1"
          data-levels="easy,medium"           (na likho to ek hi file)
          data-default-level="easy"
          data-src="/assets/questions/old-english-set-1-{level}.json">

   Ek set ke kai level ho sakte hain. Reader start screen par chunta
   hai; jo attempt browser me rakha hai uska level wahi rehta hai.
   Question file me "rev" hota hai: sawal badalne par rev badhao aur
   purane attempt apne aap bekar ho jaate hain (purane jawab naye
   sawalo par galat chipak jaate, warna).

   Hub se aaya hua ?n= aur ?t= yahan maana jata hai.

   Login wala set (data-gated): jis set ke sawal public file me nahi, Supabase ki
   table mcq_papers me hain, uski id page par data-gated="<id>,<id>" me aati hai
   (apna test me us age ke saare login sets). Aise set ki file yahan seedhe nahi
   uthti: logged-in student ke naam se table se padhi jati hai, aur database
   (RLS) tay karta hai ki kaun padh sakta hai. Login na ho to sawal ki jagah
   "Log in to take this test" wala screen dikhta hai (broke() me).

   Apna test (data-custom): kai sets ke sawal ek hi test me. Page par
     <div data-cbt data-custom data-age="old-english" data-levels="easy,medium"
          data-src="/assets/questions/{set}-{level}.json"
          data-back="/quizzes/mcq/old-english/"
          data-new="/quizzes/mcq/old-english/build/">
   Link: ?sets=a,b&lv=easy&more=medium&n=80&t=53 (build page banata hai).
   Sawal Begin dabane par random chune jate hain aur unki list (ref) record
   me rakhi jati hai, taaki review aur dobara khulna wahi sawal dikhaye.
   Record: akq:<age>-custom:v1.

   Sab kuch is browser me rehta hai, kahin bheja nahi jata:
     key   akq:<setId>:v1
     value { setId, level, rev, count, pick:{}, done, wrongCount,
             endedAt, marked:[], seen:[], at, endsAt }
   Pehle paanch field wahi hain jo hub (mcq-age.js) padhta hai.
   ========================================================= */
(function () {
  'use strict';

  var SEC_PER_Q = 40;          /* default raftaar, hub wali hi */
  var SEC_MIN = 30, SEC_MAX = 60, MINUTES_CAP = 100;

  /* Start screen par reader khud chunta hai kitne sawal aur kitna waqt — har
     CBT page par (mock test ho ya MCQ set), siwaye "apna test" ke (us par ye
     chunav build page par pehle hi ho chuka hota hai). Hadd malik ne di: 10 se
     100 sawal, 5 se 120 minute. Default raftaar SEC_PER_Q (40 sec/sawal) hi hai —
     sawal kam karne par waqt usi ratio se ghat-badh jata hai, jab tak reader
     waqt khud na badle. Sawal set ke order me pehle n liye jate hain. */
  var CHOICE_Q_MIN = 10, CHOICE_Q_MAX = 100, CHOICE_T_MIN = 5, CHOICE_T_MAX = 120;

  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) {
    return Array.prototype.slice.call((r || document).querySelectorAll(s));
  };
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function parseLists(q) {
    if (!/^ugc-net-(?:english-|paper-1-)(?!.*(?:-set-|-mock-))/.test(q.id) || !(q.qtype === 'match' || /match.*list|column II/i.test(q.question))) return;
    // Keep existing paragraph breaks (a passage may precede the lists).
    var text = q.question.replace(/\r/g, '');
    if (q.id === 'ugc-net-english-paper-2-dec-2014-q15') text = text.replace('Il.', 'II.').replace('List-Iwith','List-I with');
    var extraChoice = q.id === 'ugc-net-paper-1-2004-dec-q10';
    var groups = ['A B C D E','I II III IV V','i ii iii iv v','1 2 3 4 5','a b c d e','5 6 7 8'];
    var markers = Array.from(text.matchAll(/(?:^|\s)(?:\(([A-Ea-e1-8]|IV|I{1,3}|V|iv|i{1,3}|v)\)|([A-Ea-e1-8]|IV|I{1,3}|V|iv|i{1,3}|v)[.,]|([A-E]|IV|I{1,3}|V|iv|i{1,3}|v)(?=\s))/g), function(m) {
      return { label:m[1] || m[2] || m[3], bare:!!m[3], start:m.index, end:m.index+m[0].length };
    });
    // Try punctuated labels first, so a word like “I” is never preferred to “I.”
    for (var bare of [false,true]) {
      for (var count of [5,4]) {
        for (var l of groups) for (var r of groups) {
          if (l === r) continue;
          var left=l.split(' ').slice(0,count), right=r.split(' ').slice(0,count);
          if (left.length !== count || right.length !== count) continue;
          if (extraChoice && count===4 && r.startsWith('i ')) right.push('v');
          if (q.id === 'ugc-net-english-paper-2-dec-2022-q71' && r.startsWith('I ')) right=['III','I','IV','II'];
          for (var alternating of [true,false]) {
            if (alternating && left.length!==right.length) continue;
            var order=alternating ? left.flatMap(function(x,i){return [x,right[i]];}) : left.concat(right);
            var found=[];
            for (var m of markers) {
              if ((!bare && m.bare) || m.label!==order[found.length]) continue;
              if (found.length && !text.slice(found.at(-1).end,m.start).trim()) continue;
              found.push(m);
            }
            if (found.length!==order.length) continue;
            var items=found.map(function(m,i){return text.slice(m.end,found[i+1]?.start).trim();});
            if (items.some(function(x){return !x;})) continue;
            return formatLists(q,left,right,items,alternating,text.slice(0,found[0].start).trim());
          }
        }
      }
    }
  }

  // Legacy OCR sometimes moved a continuation across the column boundary.
  // Only store word positions here, never the contents of private papers.
  function formatLists(q, left, right, items, alternating, head) {
    var last = items.length - 1;
    var reverse = /code is\s*:\s*I II III IV\s*$/i.test(items[last]) && left[0]==='A' && right[0]==='I';
    items[last] = items[last].replace(/\s+(?:Chooser? the correct|Which is the correct combination|The right (?:combination|matching) according|The correct combination|Codes?\s*:|Codes i ii|\| I I\]).*$/is,'')
      .replace(/(?:\s+(?:I II III IV|A B C D|\(A\) \(B\) \(C\) \(D\)|\(1\) \(2\) \(3\) \(4\)))+$/,'');
    function move(row, start, count) {
      var words = items[row*2+1].split(/\s+/);
      items[row*2] += ' ' + words.splice(start,count).join(' ');
      items[row*2+1] = words.join(' ');
    }
    if (alternating && left.length===4) switch (q.id) {
      case 'ugc-net-english-paper-2-dec-2013-q33': move(3,4,5); move(3,8,1); break;
      case 'ugc-net-english-paper-2-jun-2013-q25': move(2,2,6); move(3,3,2); head=head.split(' List')[0]; break;
      case 'ugc-net-english-paper-2-jun-2013-q40': move(0,1,1); break;
      case 'ugc-net-english-paper-2-dec-2018-q91': move(0,1,1); break;
      case 'ugc-net-english-paper-2-dec-2019-q65': move(1,2,1); move(2,2,1); break;
    }
    var titles = ['List I','List II'];
    if (alternating) {
      var pair = head.match(/\s+List\s*[-–]?\s*I\s+(\([^()]+\)|[\w /]+?)\s+List\s*[-–]?\s*II\s+(\([^()]+\)|[\w /-]+)$/i);
      if (!pair) pair = head.match(/\s+(?:List\s*[-–]?\s*I\s+List\s*[-–]?\s*II?\s+)?(\([^()]+\))\s+(\([^()]+\))$/i);
      if (pair && !/\bwith\b/i.test(pair[1])) {
        titles = ['List I '+pair[1],'List II '+pair[2]];
        head = head.slice(0,pair.index);
      }
    } else {
      var middle = left.length - 1;
      var split = items[middle].match(/(?:\n+| (?=List (?:II|B)\b))([^\n]+)$/);
      if (split) {
        titles[1] = split[1];
        items[middle] = items[middle].slice(0,split.index);
        var first = head.match(/\n([^\n]+)$| (List (?:I|A)\b.*:)$/);
        if (first) {
          titles[0] = first[1] || first[2];
          head = head.slice(0,first.index);
        }
      }
    }
    if (items.some(function(x){return !x.trim();})) return;
    function column(keys, side) {
      return '<span class="match-list"><strong>'+esc(titles[side])+'</strong>'+
        keys.map(function(key,i){
          var value=items[alternating ? i*2+side : i+side*left.length];
          return '<span class="match-row"><b>'+esc(key)+'</b><span>'+(side && numeric?'('+(i+1)+') ':'')+esc(value.trim().replace(/\s+/g,' '))+'</span></span>';
        }).join('')+'</span>';
    }
    head = head.trim().replace(/\s+List\s*[-–]?\s*I\s*List\s*[-–]?\s*II\s*$/i,'');
    var keys = reverse ? right : left;
    var targets = reverse ? left : right;
    var numeric = /^ugc-net-english-paper-2-aug-2024-shift-2-/.test(q.id) && targets.join(' ')==='I II III IV' && q.options.every(function(o){return /^[1-4](?:\s+[1-4]){3}$/.test(o);});
    var options=q.options.map(function(opt){
      var codes=opt.trim().split(/\s+/).map(function(x){return x.replace(/^\((.+)\)$/,'$1');});
      if (numeric) return codes.map(function(x,i){return keys[i]+'–'+x;});
      if (codes.length!==keys.length || !codes.every(function(x){return targets.includes(x);})) return;
      return codes.map(function(x,i){return keys[i]+'–'+x;});
    });
    return {html:esc(head)+'<span class="match-lists">'+column(left,0)+column(right,1)+'</span>',
      codes:options.every(Boolean) ? options : null};
  }

  function questionHtml(q) {
    var lists = matchingLayout(q);
    return lists ? lists.html : esc(q.question);
  }

  function optionHtml(q,k) {
    var codes = matchingLayout(q)?.codes;
    return codes ? '<span class="match-codes">'+codes[k].map(function(pair){
      return '<span>'+esc(pair)+'</span>';
    }).join(' ')+'</span>' : groupedOption(q,k);
  }

  var listCache = new WeakMap();
  function matchingLayout(q) {
    if (!listCache.has(q)) listCache.set(q,parseLists(q));
    return listCache.get(q);
  }

  function groupedOption(q,k) {
    var value = q.options[k];
    switch (q.id) {
      case 'ugc-net-english-paper-3-dec-2013-q28': value=value.replace(/, /g,',\n'); break;
      case 'ugc-net-english-paper-3-dec-2013-q60': value=value.replace(/\)(,?) /g,')$1\n'); break;
      case 'ugc-net-english-paper-2-jun-2014-q14': value=value.replace(/(\d{4}) /g,'$1\n'); break;
      case 'ugc-net-english-paper-3-jun-2014-q67':
        var breaks=[[4,7,11,15,21],[3,7,12,15,20,27],[5,8,11,15,23,27],[4,7,11,16,23,30]][k];
        value=value.split(' ').map(function(word,i){return (breaks.includes(i)?'\n':i?' ':'')+word;}).join('');
        break;
    }
    return /^ugc-net-/.test(q.id) ? esc(value).replace(/\n/g,'<br>') : esc(value);
  }


  function clamp(n, lo, hi) { return n < lo ? lo : n > hi ? hi : n; }

  /* Passage: kuch sawal ("Read Passage p1 above") ek chhote text par tike hote hain. File me "passages"
     ki list hoti hai (id, title, attribution, text) aur sawal par "passageId". Yahan har sawal par uska
     passage chipka dete hain (q.passage), taaki wo custom test (kai sets ka mel) me bhi sath chale.
     Jis file me passages nahi, wahan kuch nahi badalta. */
  function withPassages(d) {
    if (d && Array.isArray(d.passages) && Array.isArray(d.questions)) {
      var by = {};
      d.passages.forEach(function (p) { if (p && p.id) by[p.id] = p; });
      d.questions.forEach(function (q) { if (q && q.passageId && by[q.passageId]) q.passage = by[q.passageId]; });
    }
    return d;
  }
  /* Sawal ke neeche ek halki, chhoti line (q.note): jab UGC ki key do option maanti hai, sawal drop hua tha,
     ya sawal me chhapai ki kami hai. Sahi option yahan nahi likhte (test ke dauran dikhti hai); wo explanation me
     jaata hai. note na ho to khali string. */
  function noteHtml(q) {
    return q && q.note ? '<p class="cbt-note">' + esc(q.note) + '</p>' : '';
  }
  /* Passage ka dabba (sawal ke upar). Passage na ho to khali string. */
  function passageHtml(q) {
    var p = q && q.passage;
    if (!p || !p.text) return '';
    return '<div class="cbt-passage" role="group" aria-label="Passage">' +
      '<p class="cbt-passage-k">Passage' + (p.id ? ' ' + esc(p.id) : '') + (p.title ? ' &middot; ' + esc(p.title) : '') + '</p>' +
      '<p class="cbt-passage-t">' + esc(p.text) + '</p>' +
      (p.attribution ? '<p class="cbt-passage-a">' + esc(p.attribution) + '</p>' : '') +
      '</div>';
  }

  var root = $('[data-cbt]');
  if (!root) return;

  /* Optional exam-specific pace. UP TGT: 125 questions in 120 minutes. */
  var examPace = Number(root.getAttribute('data-seconds-per-question'));
  if (Number.isFinite(examPace) && examPace > 0 && examPace <= 60) {
    SEC_PER_Q = examPace;
    MINUTES_CAP = CHOICE_T_MAX;
  }

  var arrived = 0;             /* is sawal par kab pahunche */
  var paper = null;            /* file se aaya hua set (custom me: milaya hua) */
  var CUSTOM = root.hasAttribute('data-custom');
  /* PYQ = ek purana exam paper (UGC NET ka previous-year paper), data-exam-pyq (CLAUDE.md rule 18).
     Wo mock test ki tarah ek hi file ka poora paper hai (koi level nahi, "Paper" label, age ke notes ke link nahi),
     isliye EXAM_MOCK bhi on hota hai; bas naam aur kuch lines PYQ ki hain ("Previous-year paper", paper ka naam). */
  var PYQ = root.hasAttribute('data-exam-pyq');
  var EXAM_DAY = root.hasAttribute('data-exam-day');
  /* MCQEXAM = ek NET Paper 1 ka MCQ set (data-exam-mcq, CLAUDE.md rule 18, owner 2026-12-03). PYQ ki tarah
     ek hi file/row ka poora set hai (koi level nahi, age ke notes ke link nahi), isliye EXAM_MOCK on; par naam
     set ka apna hai ("Research Aptitude — Set 1"), "Previous-year paper" nahi. */
  var MCQEXAM = root.hasAttribute('data-exam-mcq');
  var EXAM_MOCK = root.hasAttribute('data-exam-mock') || PYQ || EXAM_DAY || MCQEXAM;
  /* "Kitne sawal, kitna waqt" ka chunav: mock test aur MCQ set dono par, custom par nahi. */
  var PLAN_CHOICE = !CUSTOM;
  var AGE = root.getAttribute('data-age') || '';
  var cfg = null;              /* custom: URL ya rakhe hue attempt se aaya mel */
  var cpapers = {};            /* custom: 'set|level' -> file */
  var Q = [];                  /* is attempt ke sawal */
  var key = '';
  var st = { pick: {}, marked: {}, seen: {}, at: 0, endsAt: 0, done: false };
  var tick = null;
  var restored = null;         /* account's latest finished test; never overwrites a running local test */
  var freshlyFinished = false;
  var localKey, lastLocal;
  var savedToken = new URLSearchParams(location.search).get('saved');
  // Isolated staging or an explicitly enabled account pilot can supply a client.
  var adaptive = null, adaptiveRun = null, adaptiveBusy = false, adaptiveFailed = false;
  var releaseGate = null;
  var adaptivePlan = null, adaptiveExpired = false;
  var adaptiveAccountChanged = false, revisionPending = null;
  var ATTEMPT_REVISION = root.hasAttribute('data-attempt-revision');
  var PRIORITY_REVISION = root.hasAttribute('data-priority-revision');
  var NOTEBOOK_REVISION = root.hasAttribute('data-notebook-revision');
  var REVISION_UI = root.hasAttribute('data-adaptive-revision-enabled') || ATTEMPT_REVISION || PRIORITY_REVISION;

  /* ---------------------------------------------------------
     File uthao

     Level na likha ho to purani tarah ek hi file (data-src seedha).
     Ek baar uthayi file dobara nahi uthti — level badalne par bhi nahi.
     --------------------------------------------------------- */
  var SET_ID = root.getAttribute('data-set') || '';
  var LEVELS = (root.getAttribute('data-levels') || '').split(',')
    .map(function (x) { return x.trim(); }).filter(Boolean);
  var DEFAULT_LEVEL = root.getAttribute('data-default-level') || LEVELS[0] || '';
  var papers = {};
  var level = '';
  var more = '';      /* sawal is level se kam pade to jis doosre level se bhare gaye */

  function srcFor(lv) {
    var src = root.getAttribute('data-src') || '';
    return lv ? src.replace('{level}', lv) : src;
  }

  function getJson(url) {
    return fetch(url, { cache: 'no-cache' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        if (!data || !Array.isArray(data.questions) || !data.questions.length) {
          throw new Error('no questions in the file');
        }
        return withPassages(data);
      });
  }

  /* Login wale sets: kaun se, page batata hai (public jaankari hai, sawal nahi). */
  var GATED = (root.getAttribute('data-gated') || '').split(',')
    .map(function (x) { return x.trim(); }).filter(Boolean);
  function isGated(sid) { return GATED.indexOf(sid) > -1; }

  /* Login nahi hai to ye error: broke() ise pehchan kar login screen dikhata hai. */
  function needLoginError() {
    var e = new Error('login needed');
    e.needsLogin = true;
    return e;
  }

  /* Login wale set ki ek level-file: table mcq_papers se, logged-in student ke naam se.
     Login na ho ya Supabase na chale to needLoginError; row na mile to saaf sandesh. */
  /* cbt.js login wali scripts (auth.js) se PEHLE chalti hai, isliye window.akAuth abhi bana nahi hota.
     Thodi der (~3 second tak) uska intezaar; na bane to guest maan lo. */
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

  /* Paid paper (owner, 2026-11-18): logged-in student ke paas chalta hua pass nahi — RLS row nahi deta.
     Tab catalog batata hai ki paper 'paid' hai, aur broke() "Get the pass" screen dikhata hai. */
  function needPassError() {
    var e = new Error('pass needed');
    e.needsPass = true;
    return e;
  }

  function gatedPaper(sid, lv, metadataOnly) {
    var a = null, uid = null;
    return whenAuth().then(function (auth) {
      a = auth;
      if (!a || !a.configured || !a.client) throw needLoginError();
      return a.session();
    }).then(function (s) {
      if (!s || !s.user) {
        var ge = needLoginError();
        ge.guest = true;          /* auth works and nobody is logged in: broke() sends them straight to login */
        throw ge;
      }
      uid = s.user.id;
      return a.client.from('mcq_papers').select(metadataOnly ? 'access' : 'body, access').eq('set_id', sid).eq('level', lv).maybeSingle();
    }).then(function (res) {
      if (res.error) throw new Error(res.error.message || 'could not read the questions');
      var data = res.data && res.data.body;
      if (!res.data || (!metadataOnly && (!data || !Array.isArray(data.questions) || !data.questions.length))) {
        /* Row nahi mila: paid paper hai aur pass nahi? Catalog se poochho. */
        return a.client.from('paper_catalog').select('access').eq('set_id', sid).maybeSingle()
          .then(function (c) {
            if (c && !c.error && c.data && c.data.access === 'paid') throw needPassError();
            throw new Error('This set is not open to you yet.');
          });
      }
      /* Paid paper pehli baar khula: refund rule ke liye note (fire-and-forget, test kabhi na ruke). */
      if (res.data.access === 'paid') {
        try {
          a.client.from('paper_opens')
            .upsert({ user_id: uid, set_id: sid }, { onConflict: 'user_id,set_id', ignoreDuplicates: true })
            .then(function () {}, function () {});
        } catch (e) {}
      }
      return metadataOnly ? null : withPassages(data);
    });
  }

  function fetchPaper(lv) {
    if (papers[lv]) return Promise.resolve(papers[lv]);
    if (adaptive) return adaptivePaperMetadata(SET_ID, lv || 'all').then(function(d){ papers[lv]=d; return d; });
    var job = isGated(SET_ID) ? gatedPaper(SET_ID, lv) : getJson(srcFor(lv));
    return job.then(function (data) { papers[lv] = data; return data; });
  }

  /* ---------------------------------------------------------
     SELF-SERVE PUBLISH — page build ke waqt banta hai, par "khulta" tabhi
     jab uski set_id paper_catalog me LIVE ho (owner, 2026-11-14).

     Mock-test ke routes pehle hi bana diye jate hain (test-1..30), kyunki
     static host na-bane pate par 404 deta hai. Jis page par data-catalog-check
     hota hai, wo khulte hi catalog dekhta hai:
       - row LIVE mila        -> test normal tarah chalta hai (login-gated),
       - checked, live nahi    -> "This test is not open yet" (koi login wall nahi),
       - padha hi na ja saka   -> fail-open: test khul jata hai (live test
                                   kabhi network blip se na ruke).
     paper_catalog par guest/student ko RLS sirf live row dikhata hai; draft
     chhupa rehta hai. Isliye upload -> Live karte hi card/page apne aap aata hai,
     aur Draft karte hi chhup jata hai — bina rebuild, bina Claude ke.
     --------------------------------------------------------- */
  function catalogLookup(sid) {
    return whenAuth().then(function (a) {
      if (!a || !a.configured || !a.client) return { checked: false };
      return a.client.from('paper_catalog')
        .select('set_id,title,question_count,access').eq('set_id', sid).limit(1)
        .then(function (res) {
          if (res.error) return { checked: false };
          return { checked: true, row: (res.data && res.data[0]) || null };
        }, function () { return { checked: false }; });
    });
  }

  /* Live nahi (ya hai hi nahi) — na login wall, na khali page. Banner bhi theek kar do,
     kyunki wo [data-cbt] ke bahar hai (sirf root.innerHTML badalne se nahi badalta). */
  function notOpenYet() {
    var thing = PYQ ? 'paper' : EXAM_MOCK ? 'test' : 'set';
    var longName = PYQ ? 'paper' : EXAM_MOCK ? 'mock test' : 'practice set';
    var backLabel = root.getAttribute('data-back-label') || (EXAM_MOCK ? 'the tests' : 'the age');
    var title = document.getElementById('cbtTitle');
    var lede = document.getElementById('cbtLede');
    if (title) title.textContent = 'Not open yet';
    if (lede) lede.textContent = 'This ' + longName + ' has not been published yet.';
    root.innerHTML =
      '<div class="cbt-start">' +
        '<h1>This ' + thing + ' is not open yet</h1>' +
        '<p class="lede">This ' + longName + ' has not been published yet. Please check back soon.</p>' +
        '<p><a class="btn" href="' + esc(root.getAttribute('data-back') || '/') +
        '">Back to ' + esc(backLabel) + '</a></p>' +
      '</div>';
  }

  /* Catalog me paper ka apna naam: MCQ day ka topic. Sirf "Day 13" ho to naam nahi mana jata. */
  function dayTitleFrom(row) {
    var t = String(row && row.title != null ? row.title : '').trim();
    return /^day\s*\d+$/i.test(t) ? '' : t;
  }

  /* Live row mila: upar ke banner me sahi ginti dikhao, taaki build-time ki ginti galat ho to bhi sach rahe. */
  /* Catalog batata hai paper login hai ya paid (rule 22): screens ke shabd isi se. */
  var CAT_PAID = false;
  function applyCatalogMeta(row) {
    if (row && row.access === 'paid') CAT_PAID = true;
    /* Ek hi page jo ?id= se alag-alag paper kholta hai (UGC NET Paper 1 login papers) build ke waqt paper ka naam nahi jaanta:
       data-title-from-catalog ho to heading aur tab ka title live catalog ke paper-title se bharta hai. Attribute na ho to kuch nahi badalta. */
    if (row && root.hasAttribute('data-title-from-catalog') && String(row.title || '').trim()) {
      var isRev = root.getAttribute('data-mode') === 'review';
      var ttl = String(row.title).trim();
      var h = document.getElementById('cbtTitle');
      if (h && !isRev) h.textContent = ttl;
      document.title = ttl + (isRev ? ' \u2014 Review your answers' : '') + ' | AK Explained';
    }
    if (!row || root.getAttribute('data-mode') === 'review') return;
    var qn = parseInt(row.question_count, 10);
    if (!(qn > 0)) return;
    var lede = document.getElementById('cbtLede');
    if (!lede) return;
    /* Jis din ka naam build ke waqt pata hi nahi tha (paper abhi upload hua hai), wo naam
       live catalog se aata hai. "Day 13" jaisa naam dohrane ka koi fayda nahi, to use chhod do. */
    var dayTitle = root.getAttribute('data-day-title') || dayTitleFrom(row);
    if (EXAM_DAY && dayTitle) {
      lede.textContent = dayTitle + ' · ' + qn + ' ' + (root.getAttribute('data-day-level-label') || '') + ' questions · ' +
        (CAT_PAID ? 'All Access pass required.' : 'Free login required.');
    } else {
      lede.textContent = qn + ' questions. ' + (CAT_PAID
        ? 'This ' + (PYQ ? 'paper' : EXAM_MOCK ? 'test' : 'set') + ' needs the All Access pass.'
        : 'Log in with a free account to take this ' + (PYQ ? 'paper.' : EXAM_MOCK ? 'test.' : 'set.'));
    }
  }

  /* Doosra level (abhi do hi hain). Ginti isse zyada maangi jaye to
     bache hue sawal wahin se aate hain. */
  function otherLevel() {
    for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i] !== level) return LEVELS[i];
    return '';
  }

  /* Doosre level ki file tab uthao jab zaroorat ho: ?n= is level se bada ho,
     ya rakha hua attempt usse bana ho. Pehle wale me file na aaye to bas
     itne hi sawal milte hain; doosre me attempt adhoora dikhta, isliye error. */
  function wantMore() {
    var other = otherLevel();
    if (!other || papers[other]) return Promise.resolve();
    if (adaptive) { var n = parseInt(new URLSearchParams(location.search).get('n'), 10); return n > paper.questions.length ? fetchPaper(other).catch(function () {}) : Promise.resolve(); }
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(localKey(key)) || 'null'); } catch (e) {}
    if (restored) saved = restored.state;
    if (saved && saved.more === other) return fetchPaper(other);
    var n = parseInt(new URLSearchParams(location.search).get('n'), 10);
    if (n > paper.questions.length) return fetchPaper(other).catch(function () {});
    return Promise.resolve();
  }

  /* Pehle n sawal: is level ke, phir (ho to) doosre level ke. */
  function questionsFor(n, mix) {
    var list = paper.questions;
    if (mix && papers[mix]) list = list.concat(papers[mix].questions);
    return list.slice(0, n);
  }

  /* "Easy" ya, mila hua ho to, "Easy + Medium". */
  function levelLabel() {
    var name = paper.levelName || 'Mixed';
    if (CUSTOM) return more && paper.moreName ? name + ' + ' + paper.moreName : name;
    return more && papers[more] ? name + ' + ' + (papers[more].levelName || more) : name;
  }

  /* "Set 2" ya custom me "Your own test"; "this set" / "this test". */
  function setTag() { return PRIORITY_REVISION ? 'Personalised practice' : ATTEMPT_REVISION ? 'Test revision' : root.hasAttribute('data-notebook-revision') ? 'Mistake practice' : PYQ ? 'Previous-year paper' : MCQEXAM ? (paper.setName || 'MCQ set') : EXAM_DAY ? 'Day ' + (paper.setNumber || 1) : EXAM_MOCK ? 'Mock Test ' + (paper.setNumber || 1) : CUSTOM ? 'Your own test' : 'Set ' + String(paper.setNumber || 1); }
  /* PYQ: paper ka apna naam (file ka setName, jaise "Paper II — December 2012"); upar ageName "UGC NET English" judta hai.
     MCQEXAM: set ka apna naam (setName, jaise "Research Aptitude — Set 1"). */
  function testName() { return PYQ ? (paper.setName || 'Previous-year paper') : MCQEXAM ? (paper.setName || setTag()) : EXAM_DAY ? (paper.setName || setTag()) : EXAM_MOCK ? setTag() : CUSTOM ? 'Your own test' : 'Practice Test ' + (paper.setNumber || 1); }
  function thisSet() { return CUSTOM || EXAM_MOCK ? 'this test' : 'this set'; }

  /* Kaun sa level kholna hai: pehle jo attempt is browser me rakha hai
     uska (taaki adhoora test wahin se chale), phir ?level=, phir default. */
  function chooseLevel() {
    if (!LEVELS.length) return '';
    if (adaptive) { var asked = new URLSearchParams(location.search).get('level'); return LEVELS.indexOf(asked) >= 0 ? asked : DEFAULT_LEVEL; }
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(localKey(key)) || 'null'); } catch (e) {}
    if (restored) saved = restored.state;
    if (saved && LEVELS.indexOf(saved.level) > -1) return saved.level;
    var asked = new URLSearchParams(location.search).get('level');
    if (asked && LEVELS.indexOf(asked) > -1) return asked;
    return DEFAULT_LEVEL;
  }

  function load() {
    if (CUSTOM) { loadCustom(); return; }
    if (SET_ID) key = 'akq:' + SET_ID + ':v1';
    level = chooseLevel();
    fetchPaper(level)
      .then(function (data) {
        paper = data;
        if (!paper.setId) paper.setId = SET_ID;
        if (!key) key = 'akq:' + (data.setId || 'set') + ':v1';
        return wantMore();
      })
      .then(function () {
        if (restored) { showSaved(); return; }
        if (root.getAttribute('data-mode') === 'review') { showReview(); return; }
        begin();
      })
      .catch(function (e) { broke(e); });
  }

  /* Start screen par level badalna */
  function switchLevel(next) {
    if (next === level || LEVELS.indexOf(next) < 0) return;
    fetchPaper(next)
      .then(function (data) {
        paper = data; level = next;
        return wantMore();
      })
      .then(function () {
        /* window.history likhna zaroori hai — is file me history() naam ka
           apna function hai jo seedhe likhne par isse dab jata. */
        try {
          var q = new URLSearchParams(location.search);
          q.set('level', next);
          window.history.replaceState(null, '', location.pathname + '?' + q.toString() + location.hash);
        } catch (e) {}
        begin();
      })
      .catch(function (e) { broke(e); });
  }

  /* File na mile to khali page nahi — saaf baat aur wapas jane ka rasta. */
  function broke(e) {
    if (e && e.needsLogin) {
      /* Owner, 2026-11-19: someone who comes by a link goes straight to the login page, and comes back here after. */
      if (e.guest && toLogin()) return;
      needLogin(); return;
    }
    if (e && e.needsPass) { needPass(); return; }
    root.innerHTML =
      '<div class="cbt-start">' +
        '<h1>The questions did not load</h1>' +
        '<p class="lede">Something went wrong on the way to this test. ' +
        'Check that you are online and try once more.</p>' +
        '<p class="small muted">' + esc(e && e.message ? e.message : 'unknown') + '</p>' +
        '<p><a class="btn" href="' + esc(root.getAttribute('data-back') || '/quizzes/mcq/') +
        '">Back to ' + esc(root.getAttribute('data-back-label') || 'the age') + '</a></p>' +
      '</div>';
  }

  /* Login wale set par guest: sawal ki jagah login ka rasta. Login ke baad
     ?next= se isi test par wapas aate hain (login.js wapas bhejta hai). */
  function needLogin() {
    var back = location.pathname + location.search;
    var thing = PYQ ? 'paper' : EXAM_MOCK ? 'mock test' : 'set';
    var why = CAT_PAID
      ? 'This ' + thing + ' needs the All Access pass. Log in first; then you can open it with your pass, or get one. '
      : (PYQ ? 'This paper is for students with a free account. ' : EXAM_MOCK ? 'This mock test is for students with a free account. ' : 'This set is for students with a free account. ') +
        'Log in, or create an account, to open it.';
    root.innerHTML =
      '<div class="cbt-start">' +
        '<h1>Log in to take this test</h1>' +
        '<p class="lede">' + why + '</p>' +
        '<p><a class="btn" href="/login/?next=' + encodeURIComponent(back) + '">Log in or create a free account</a></p>' +
        '<p><a href="' + esc(root.getAttribute('data-back') || '/quizzes/mcq/') + '">Back to ' + esc(root.getAttribute('data-back-label') || 'the age') + '</a></p>' +
      '</div>';
  }

  function toLogin() {
    try { location.replace('/login/?next=' + encodeURIComponent(location.pathname + location.search)); return true; }
    catch (e) { return false; }
  }

  /* Paid test, logged-in student, pass nahi (ya khatam). Owner, 2026-11-19: seedha link se aaye student ko
     beech wala page nahi dikhta; use is exam ke page par bhej do (wahan free tests try kar sake) aur ek note
     chhod do — assets/pass-gate.js use banner banakar dikhata hai ("That test needs the All Access pass") jiska
     Get access button /pass/?next= se isi test par wapas laata hai. Redirect na ho paye to purani screen niche hai. */
  function needPass() {
    var back = location.pathname + location.search;
    var hub = root.getAttribute('data-back') || '';
    if (/^\/(?![\/\\])/.test(hub) && hub !== location.pathname) {
      try { sessionStorage.setItem('ak:passNeeded', JSON.stringify({ next: back, t: Date.now() })); } catch (e) {}
      try { location.replace(hub); return; } catch (e) {}
    }
    var thing = PYQ ? 'paper' : EXAM_MOCK ? 'mock test' : 'set';
    root.innerHTML =
      '<div class="cbt-start">' +
        '<h1>This ' + thing + ' needs the All Access pass</h1>' +
        '<p class="lede">One pass opens every paid test on the site for as long as it runs: every MCQ practice set, mock test, MCQ day and previous-year paper that is not free. ' +
        'If your pass has ended, you can buy more days.</p>' +
        '<p><a class="btn" href="/pass/?next=' + encodeURIComponent(back) + '">See the pass and the price</a></p>' +
        '<p><a href="' + esc(root.getAttribute('data-back') || '/quizzes/mcq/') + '">Back to ' + esc(root.getAttribute('data-back-label') || 'the age') + '</a></p>' +
      '</div>';
  }

  /* ---------------------------------------------------------
     Kitne sawal, kitna waqt
     Hub ka ?n= aur ?t= yahan chalta hai; na ho to poora set
     aur 40 second per sawal.
     --------------------------------------------------------- */
  function plan() {
    var all = paper.questions.length;
    var other = CUSTOM ? (cfg.more || '') : otherLevel();
    var pool = CUSTOM ? all + (other ? paper.extra.length : 0)
                      : all + (other && papers[other] ? papers[other].questions.length : 0);
    var q = new URLSearchParams(location.search);

    var n = parseInt(q.get('n'), 10);
    n = n ? clamp(n, 1, pool) : all;

    var lo = Math.ceil(n * SEC_MIN / 60);
    var hi = Math.min(MINUTES_CAP, Math.max(lo, Math.floor(n * SEC_MAX / 60)));
    var t = parseInt(q.get('t'), 10);
    t = t ? clamp(t, lo, hi) : clamp(Math.round(n * SEC_PER_Q / 60), lo, hi);

    return { n: n, minutes: t, more: n > all ? other : '' };
  }

  function begin() {
    if (adaptive) { if (new URLSearchParams(location.search).get('only') === 'wrong') { adaptiveMessage('Wrong-only practice will be available through the new revision engine.'); return; } var ap=plan(); more=ap.more; Q=Array.from({length:ap.n},function(){return {};}); showStart(ap); return; }
    if (restored) { showSaved(); return; }
    var address = new URL(location.href);
    const retake = address.searchParams.get('retake') === '1' || address.searchParams.get('fresh') === '1';
    if (retake) {
      address.searchParams.delete('retake');
      address.searchParams.delete('fresh');
      window.history.replaceState(null, '', address.pathname + address.search);
    }
    if (new URLSearchParams(location.search).get('only') === 'wrong') { beginWrongOnly(); return; }

    var p = plan();
    more = p.more;
    Q = questionsFor(p.n, more);

    var old = read();
    if (old?.done && retake) old = null;
    // The plain hub link may omit the extra level used by a saved selection.
    if (old && old.more && papers[old.more]) more = old.more;
    if (old && !old.more) more = '';
    if (old && (old.more || '') !== more) old = null;
    /* Reader ne jitne sawal chune the (old.count), attempt unhi pehle sawalo ka
       hai. Resume ke liye Q ko usi ginti par le aao, warna (Q poora set/paper
       hone se) adhoora/poora test pakad me nahi aata. Custom me sawal record ki
       apni list se aate hain, isliye wahan ye nahi. */
    if (PLAN_CHOICE && old && old.count && old.count !== Q.length) {
      var reQ = questionsFor(old.count, more);
      if (reQ.length === old.count) Q = reQ;
    }
    if (old && !old.done && old.endsAt > Date.now() && old.count === Q.length) {
      st = old;
      runTest();              /* adhoora test chhoda tha — wahin se */
      return;
    }
    if (old && !old.done && old.endsAt > 0 && old.endsAt <= Date.now() && old.count === Q.length) {
      st = old;
      closeExpired();
      return;
    }
    if (old && old.done && old.count === Q.length) {
      st = old;
      showResult();           /* pehle de chuke hain — result dikhao */
      return;
    }
    showStart(p);
  }

  /* ---------------------------------------------------------
     Apna test — kai sets ke sawal ek test me (data-custom)

     Kaun se sets, kaun sa level, kitne sawal aur kitna waqt — ye sab
     build page link me bhejta hai. Sawal Begin dabane par random chune
     jate hain, aur unki list record me rakhi jati hai.
     --------------------------------------------------------- */
  function slug(t) { return String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'other'; }

  function shuffle(a) {
    var r = a.slice();
    for (var i = r.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = r[i]; r[i] = r[j]; r[j] = t;
    }
    return r;
  }

  function fetchSet(sid, lv) {
    var k = sid + '|' + lv;
    if (cpapers[k]) return Promise.resolve(cpapers[k]);
    if (adaptive) return adaptivePaperMetadata(sid,lv).then(function(d){cpapers[k]=d;return d;});
    var url = (root.getAttribute('data-src') || '').replace('{set}', sid).replace('{level}', lv);
    var job = isGated(sid) ? gatedPaper(sid, lv) : getJson(url);
    return job.then(function (d) { cpapers[k] = d; return d; });
  }

  /* Link se mel. Galat ya adhoori ho to null — tab rakha hua attempt dekha jata hai. */
  function cfgFromUrl() {
    var q = new URLSearchParams(location.search);
    var raw = q.get('sets'), lv = q.get('lv');
    if (!raw || LEVELS.indexOf(lv) < 0) return null;
    var re = new RegExp('^' + AGE + '-set-[0-9]+$'), sets = [];
    raw.split(',').forEach(function (s) {
      s = s.trim();
      if (re.test(s) && sets.indexOf(s) < 0 && sets.length < 12) sets.push(s);
    });
    if (!sets.length) return null;
    var more = q.get('more');
    if (LEVELS.indexOf(more) < 0 || more === lv) more = '';
    return { sets: sets, level: lv, more: more,
             sig: sets.join(',') + '|' + lv + '|' + more + '|' + (q.get('n') || '') + '|' + (q.get('t') || '') };
  }

  function loadCustom() {
    key = 'akq:' + AGE + '-custom:v1';
    var saved = null;
    if (!adaptive) { try { saved = JSON.parse(localStorage.getItem(localKey(key)) || 'null'); } catch (e) {} }
    if (restored) saved = restored.state;
    if (!saved || !saved.custom || !Array.isArray(saved.custom.sets)) saved = null;

    var fromUrl = cfgFromUrl();
    cfg = fromUrl || (saved && { sets: saved.custom.sets, level: saved.custom.level,
                                 more: saved.custom.more || '', sig: saved.custom.sig });
    if (!cfg || LEVELS.indexOf(cfg.level) < 0) { noCustom(); return; }

    var jobs = [];
    cfg.sets.forEach(function (sid) {
      jobs.push(fetchSet(sid, cfg.level));
      if (cfg.more) jobs.push(fetchSet(sid, cfg.more));
    });
    Promise.all(jobs).then(function () {
      makeCustomPaper();
      level = cfg.level;
      if (restored) { showSaved(); return; }
      if (root.getAttribute('data-mode') === 'review') { showReview(); return; }
      beginCustom(fromUrl);
    }).catch(function (e) { broke(e); });
  }

  /* Chune hue sets ki files ko ek "paper" me milao. Topic naam se milte hain
     (do sets ka "Poetry" ek hi topic), taaki result me ek hi row bane. */
  function makeCustomPaper() {
    var topics = {}, topicRead = {}, pool = [], extra = [], revs = [], names = [], first = null;

    function add(lv, into, plus) {
      cfg.sets.forEach(function (sid) {
        var p = cpapers[sid + '|' + lv];
        if (!first) first = p;
        if (!plus) names.push({ n: p.setNumber, name: p.setName });
        revs.push(sid + (plus ? '+' : ':') + lv + ':' + p.rev);
        p.questions.forEach(function (q, i) {
          var label = (p.topics && p.topics[q.topic]) || q.topic || 'Other';
          var tk = slug(label), c = {}, k;
          topics[tk] = label;
          if (!topicRead[tk] && p.topicRead && p.topicRead[q.topic]) topicRead[tk] = p.topicRead[q.topic];
          for (k in q) c[k] = q[k];
          c.topic = tk; c.ref = [sid, lv, i];
          into.push(c);
        });
      });
    }
    add(cfg.level, pool, false);
    if (cfg.more) add(cfg.more, extra, true);

    var moreFile = cfg.more ? cpapers[cfg.sets[0] + '|' + cfg.more] : null;
    paper = {
      setId: AGE + '-custom', rev: revs.join('|'),
      age: first.age, ageName: first.ageName, setNumber: 0, setName: 'Your own test',
      notes: first.notes, notesTitle: first.notesTitle,
      topics: topics, topicRead: topicRead,
      level: cfg.level, levelName: first.levelName, levelNote: '',
      moreName: moreFile ? (moreFile.levelName || cfg.more) : '',
      questions: pool, extra: extra, sets: names
    };
  }

  function pickCustom(n) {
    var main = shuffle(paper.questions), out = main.slice(0, n);
    if (n > main.length) out = out.concat(shuffle(paper.extra).slice(0, n - main.length));
    return shuffle(out);
  }

  /* Rakhe hue attempt ke sawal, ref ki list se. Koi ref na mile to null. */
  function questionsOfRecord(rec) {
    var idx = {};
    paper.questions.concat(paper.extra).forEach(function (q) { idx[q.ref.join('|')] = q; });
    var refs = (rec.custom && rec.custom.refs) || [];
    var out = refs.map(function (r) { return idx[r.join('|')]; }).filter(Boolean);
    return out.length === refs.length ? out : [];
  }

  function beginCustom(fromUrl) {
    if (adaptive) { if (!fromUrl) { adaptiveMessage('Build a new test or open your account history.'); adaptiveHistoryButton(); return; } var ap=plan(); more=ap.more; showStart(ap); return; }
    if (!fromUrl && new URLSearchParams(location.search).get('only') === 'wrong') { beginWrongOnly(); return; }

    var rec = read();                                   /* rev aur level mile to hi */
    if (rec && fromUrl && (!rec.custom || rec.custom.sig !== fromUrl.sig)) rec = null;
    if (rec && rec.custom) {
      var qs = questionsOfRecord(rec);
      if (qs.length && qs.length === rec.count) {
        st = rec; Q = qs; more = rec.more || '';
        if (st.done && new URLSearchParams(location.search).has('retake')) {
          showStart({n:st.count,minutes:Math.max(1, Math.round((st.endsAt-st.startedAt)/60000)),more:more});
          return;
        }
        if (st.done) { showResult(); return; }
        if (st.endsAt > Date.now()) { runTest(); return; }
        closeExpired();                                 /* waqt khatam, page band tha */
        return;
      }
    }
    if (!fromUrl) { noCustom(); return; }

    var p = plan();
    more = p.more;
    Q = [];
    showStart(p);
  }

  /* Page band tha aur waqt khatam ho gaya: jo jawab diye, wahi jama. */
  function closeExpired() {
    st.done = true; st.ranOut = true; st.endedAt = st.endsAt;
    st.questionIds = Q.map(function (q) { return q.id; });
    freshlyFinished = true;
    st.wrongCount = Q.reduce(function (n, q, i) {
      return n + (st.pick[i] !== undefined && st.pick[i] !== q.correct_option_id ? 1 : 0);
    }, 0);
    if (save() === false) return;
    showResult();
  }

  function noCustom() {
    root.innerHTML =
      '<div class="cbt-start">' +
        '<h1>No custom test here yet</h1>' +
        '<p class="lede">Choose the sets, how many questions and how long on the build page, ' +
          'and your test will open here.</p>' +
        '<p><a class="btn" href="' + esc(root.getAttribute('data-new') || root.getAttribute('data-back') || '/quizzes/mcq/') +
          '">Build a test</a></p>' +
      '</div>';
  }

  /* Start screen: kin sets se bana, aur badalne ka rasta (wahi chunav bhar kar). */
  function customBlock() {
    var q = new URLSearchParams(location.search);
    var again = (root.getAttribute('data-new') || '') +
      (q.get('sets') ? '?' + q.toString() : '');
    var other = null;
    if (!adaptive) { try { other = JSON.parse(localStorage.getItem(localKey(key)) || 'null'); } catch (e) {} }
    var busy = other && other.custom && !other.done && other.endsAt > Date.now() &&
               (!cfg || other.custom.sig !== cfg.sig);

    return '<div class="cbt-neg cbt-lvl cbt-custom">' +
      '<p class="lbl">Made from</p>' +
      '<ul class="cbt-madefrom">' +
        paper.sets.map(function (s) {
          return '<li>Set ' + esc(String(s.n)) + ' &middot; ' + esc(s.name) + '</li>';
        }).join('') +
      '</ul>' +
      '<p class="cbt-neghint">The questions are picked at random, so each test is different.' +
      (more && paper.moreName
        ? ' The ' + esc(paper.levelName || level) + ' questions in these sets come to ' + paper.questions.length +
          ', so the other ' + (plan().n - paper.questions.length) + ' come from the ' + esc(paper.moreName) + ' level.'
        : '') + '</p>' +
      (busy ? '<p class="cbt-neghint cbt-lvlmix">You have another custom test in progress. Beginning this one replaces it.</p>' : '') +
      (again ? '<p class="cbt-neghint"><a href="' + esc(again) + '">Change these choices</a></p>' : '') +
    '</div>';
  }

  /* ---------------------------------------------------------
     Sirf galat waale — hub ke "Practise my mistakes" se

     Ye pichhle poore attempt me se wahi sawal uthata hai jo galat
     gaye the. Iska hisaab alag chabhi me jata hai (akqx:, akq: nahi),
     taaki set ka asli record aur hub ki ginti is dobara-abhyas se
     na badle.
     --------------------------------------------------------- */
  function beginWrongOnly() {
    var main = null;
    try { main = JSON.parse(localStorage.getItem(localKey(CUSTOM ? 'akq:' + AGE + '-custom:v1' : 'akq:' + paper.setId + ':v1')) || 'null'); } catch (e) {}
    if (!validFor(main)) main = null;      /* purane sawalo ka record yahan kaam nahi aata */

    var wrong = [];
    more = (main && main.more) || '';
    if (main && main.done && main.pick) {
      (CUSTOM ? questionsOfRecord(main) : questionsFor(main.count || paper.questions.length, more)).forEach(function (q, i) {
        var p = main.pick[i];
        if (p !== undefined && p !== q.correct_option_id) wrong.push(q);
      });
    }

    if (!wrong.length) {
      root.innerHTML =
        '<div class="cbt-start">' +
          '<h1>Nothing to go back over</h1>' +
          '<p class="lede">You have no wrong answers saved for ' + thisSet() + ' on this device. ' +
          (CUSTOM ? 'Build a test first' : 'Take the set first') + ', and anything you get wrong will be waiting here.</p>' +
          '<p><a class="btn" href="' + esc(CUSTOM ? (root.getAttribute('data-new') || location.pathname) : location.pathname) +
            '">' + (CUSTOM ? 'Build a test' : 'Take the set') + '</a></p>' +
        '</div>';
      return;
    }

    Q = wrong;
    key = 'akqx:' + paper.setId + ':' + (paper.level || 'all') + (more ? '+' + more : '') + ':wrong:v1';
    var minutes = Math.max(1, Math.round(Q.length * SEC_PER_Q / 60));

    var old = read();
    if (old && !old.done && old.endsAt > Date.now() && old.count === Q.length) { st = old; runTest(); return; }

    root.innerHTML =
      '<div class="cbt-start">' +
        '<p class="eyebrow">' + esc(paper.ageName || '') + ' &middot; ' + esc(setTag()) + '</p>' +
        '<h1>The ' + Q.length + ' you got wrong</h1>' +
        '<p class="lede">Only the questions you missed last time, in the same test screen. ' +
          'Your score for the full ' + (CUSTOM ? 'test' : 'set') + ' stays as it was.</p>' +
        '<div class="cbt-facts">' +
          '<div class="cbt-fact"><b>' + Q.length + '</b><span>Questions</span></div>' +
          '<div class="cbt-fact"><b>' + minutes + ' min</b><span>Time</span></div>' +
          '<div class="cbt-fact"><b>' + esc(levelLabel()) + '</b><span>' + (EXAM_MOCK ? 'Paper' : 'Level') + '</span></div>' +
        '</div>' +
        '<button type="button" class="cbt-begin" id="cbtBegin">Begin</button>' +
      '</div>';

    $('#cbtBegin').addEventListener('click', function () {
      st = { pick: {}, marked: {}, seen: {}, spent: {}, at: 0, done: false, count: Q.length,
             startedAt: Date.now(), endsAt: Date.now() + minutes * 60000 };
      if (save() === false) { window.akMeasure?.('save'); return; }
      window.akMeasure?.('start');
      runTest();
    });
  }

  /* ---------------------------------------------------------
     Parda 1 — shuru karne se pehle
     --------------------------------------------------------- */
  /* Start screen ka chunav (kitne sawal, kitna waqt). PLAN_CHOICE par banta hai
     (mock test aur MCQ set); apna test (custom) par null rehta hai. */
  var mp = null;
  function planChoiceInit(p) {
    var all = paper.questions.length;
    /* Doosre level ke sawal pool me tabhi, jab link ke ?n= ne is level se bada maanga ho (p.more). */
    var pool = all + (p.more && papers[p.more] ? papers[p.more].questions.length : 0);
    /* PYQ = ek asli exam paper: poora paper chunna ho sakta hai, chahe 100 se bada ho (UP PGT 2006 me 122 sawal hain). */
    var qmax = Math.min((PYQ || root.hasAttribute('data-full-paper')) ? Math.max(CHOICE_Q_MAX, pool) : CHOICE_Q_MAX, pool);
    var qmin = Math.min(CHOICE_Q_MIN, qmax);
    var n = clamp(p.n, qmin, qmax);
    /* Link me ?t= ho to wahi waqt aur uski raftaar; warna default raftaar. */
    var asked = parseInt(new URLSearchParams(location.search).get('t'), 10);
    var minutes = clamp(asked || Math.round(n * SEC_PER_Q / 60), CHOICE_T_MIN, CHOICE_T_MAX);
    mp = { pool: pool, qmin: qmin, qmax: qmax, n: n, minutes: minutes,
           rate: asked ? clamp(Math.round(minutes * 60 / n), 1, 3600) : SEC_PER_Q };
  }

  function showStart(p) {
    if (PLAN_CHOICE) planChoiceInit(p);
    if (adaptive && releaseGate?.takeStart?.()) {
      try { negRate = parseFloat(localStorage.getItem(NEG_KEY)) || 0; } catch (_) { negRate = 0; }
      continueAccountTest(p);
      return;
    }

    root.innerHTML =
      '<div class="cbt-start">' +
        '<p class="eyebrow">' + esc(paper.ageName || '') + ' &middot; ' + esc(setTag()) + '</p>' +
        '<h1>' + esc(paper.setName || 'Practice set') + '</h1>' +
        '<p class="lede">Read each question, pick one answer, and move on. ' +
          'You can go back to any question until you press Submit.</p>' +
        levelBlock() +
        '<div class="cbt-facts">' +
          '<div class="cbt-fact"><b' + (PLAN_CHOICE ? ' id="cbtFactN"' : '') + '>' + (PLAN_CHOICE ? mp.n : p.n) + '</b><span>Questions</span></div>' +
          '<div class="cbt-fact"><b' + (PLAN_CHOICE ? ' id="cbtFactT"' : '') + '>' + (PLAN_CHOICE ? mp.minutes : p.minutes) + ' min</b><span>Time</span></div>' +
          '<div class="cbt-fact"><b>' + esc(levelLabel()) + '</b><span>' + (EXAM_MOCK ? 'Paper' : 'Level') + '</span></div>' +
        '</div>' +
        '<ul class="cbt-rules">' +
          '<li>One question on the screen at a time. The clock runs from the moment you begin.</li>' +
          '<li>Use <b>Mark for review</b> on anything you want to come back to.</li>' +
          '<li>The grid on the side shows every question and how it stands. Tap a number to jump.</li>' +
          '<li>Nothing is marked until you press <b>Submit</b>. When the clock runs out it submits itself.</li>' +
          '<li>' + (adaptive ? 'Your account saves this attempt on the server.' : EXAM_MOCK && GATED.length ? 'A free account is needed to take this test. This browser saves your current attempt.' : EXAM_MOCK ? 'No sign-in is needed. This browser saves your current attempt.' :
            'Your answers stay in this browser. Nothing is sent anywhere, and no sign-in is needed.') + '</li>' +
        '</ul>' +

        /* Reader khud chunta hai kitne sawal aur kitna waqt (mock test aur MCQ set
           dono par). Apna test (custom) par nahi: wahan ye build page par chuna ja chuka hai. */
        planChoiceBlock() +

        /* Har exam negative marking nahi lagata, isliye ye chunav reader ka
           hai aur default band hai. Jo laga, wo yaad rakha jata hai. */
        '<div class="cbt-neg">' +
          '<p class="lbl" id="cbtNegLbl">Negative marking</p>' +
          '<div class="cbt-negrow" role="group" aria-labelledby="cbtNegLbl">' +
            '<button type="button" class="cbt-negbtn" data-neg="0">None</button>' +
            '<button type="button" class="cbt-negbtn" data-neg="0.25">\u2212 0.25</button>' +
            '<button type="button" class="cbt-negbtn" data-neg="0.33">\u2212 0.33</button>' +
          '</div>' +
          '<p class="cbt-neghint" id="cbtNegHint"></p>' +
        '</div>' +

        '<button type="button" class="cbt-begin" id="cbtBegin">Begin the test</button>' +
      '</div>';

    wireNeg();
    wirePlanChoice();
    $$('.cbt-lvlbtn').forEach(function (b) {
      b.addEventListener('click', function () { switchLevel(b.getAttribute('data-level')); });
    });

    if (!adaptive && !restored && (CUSTOM || SET_ID)) {
      window.akOfferAccountPractice?.($('#cbtBegin'), localKey(key), function () {
        return PLAN_CHOICE ? {level: level, n: mp.n, t: mp.minutes} : {};
      });
    }
    if (adaptive) { adaptiveHistoryButton(); var hint=document.createElement('p'); hint.className='small muted'; hint.textContent='Your progress is saved to your account. Wait for the saved confirmation before leaving.'; root.appendChild(hint); }
    $('#cbtBegin').addEventListener('click', function () {
      if (adaptive) { adaptiveStart(p); return; }
      var minutes = PLAN_CHOICE ? mp.minutes : p.minutes;
      if (CUSTOM) Q = pickCustom(p.n);
      else {
        /* Reader ki chuni ginti ke pehle n sawal. Doosre level ke sawal tabhi,
           jab ginti is level se badi ho; warna record me "more" khali rehta hai. */
        more = mp.n > paper.questions.length ? more : '';
        Q = questionsFor(mp.n, more);
      }
      st = { pick: {}, marked: {}, seen: {}, spent: {}, at: 0, done: false, count: Q.length,
             neg: negRate, startedAt: Date.now(), endsAt: Date.now() + minutes * 60000 };
      if (CUSTOM) {
        st.custom = { sig: cfg.sig, sets: cfg.sets, level: cfg.level, more: more,
                      refs: Q.map(function (q) { return q.ref; }) };
      }
      if (save() === false) { window.akMeasure?.('save'); return; }
      window.akMeasure?.('start');
      runTest();
    });
  }

  /* Mock test ka "kitne sawal, kitna waqt" dabba. Number box asli control hai
     (keyboard aur screen reader uske saath), slider usi ka doosra roop. */
  /* Mock test ko reader "paper" kehta hai, MCQ set ko "set". */
  function planWord() { return EXAM_MOCK ? 'paper' : 'set'; }

  function planChoiceBlock() {
    if (!PLAN_CHOICE) return '';
    return '<div class="cbt-neg cbt-plan">' +
      '<p class="lbl" id="cbtPlanLbl">Questions and time</p>' +
      '<p class="cbt-neghint">Take the full ' + planWord() + ', or a shorter test. Change the number of questions and the time to suit you.</p>' +
      '<div class="cbt-planrow" role="group" aria-labelledby="cbtPlanLbl">' +
        '<div class="cbt-planfield">' +
          '<label for="cbtPlanN">How many questions</label>' +
          '<div class="cbt-numrow">' +
            '<input type="number" id="cbtPlanN" min="' + mp.qmin + '" max="' + mp.qmax + '" step="1" inputmode="numeric" value="' + mp.n + '">' +
            '<input type="range" id="cbtPlanNRange" min="' + mp.qmin + '" max="' + mp.qmax + '" step="1" value="' + mp.n + '" tabindex="-1" aria-hidden="true">' +
          '</div>' +
        '</div>' +
        '<div class="cbt-planfield">' +
          '<label for="cbtPlanT">How long</label>' +
          '<div class="cbt-numrow">' +
            '<input type="number" id="cbtPlanT" min="' + CHOICE_T_MIN + '" max="' + CHOICE_T_MAX + '" step="1" inputmode="numeric" value="' + mp.minutes + '">' +
            '<span class="cbt-unit">minutes</span>' +
            '<input type="range" id="cbtPlanTRange" min="' + CHOICE_T_MIN + '" max="' + CHOICE_T_MAX + '" step="1" value="' + mp.minutes + '" tabindex="-1" aria-hidden="true">' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<p class="cbt-neghint" id="cbtPlanHint"></p>' +
    '</div>';
  }

  function wirePlanChoice() {
    if (!PLAN_CHOICE || !mp) return;
    var nBox = $('#cbtPlanN'), nBar = $('#cbtPlanNRange');
    var tBox = $('#cbtPlanT'), tBar = $('#cbtPlanTRange');
    var hint = $('#cbtPlanHint');
    var factN = $('#cbtFactN'), factT = $('#cbtFactT');
    if (!nBox || !nBar || !tBox || !tBar) return;

    function paint() {
      nBox.value = nBar.value = mp.n;
      tBox.value = tBar.value = mp.minutes;
      if (factN) factN.textContent = mp.n;
      if (factT) factT.textContent = mp.minutes + ' min';
      var each = Math.round(mp.minutes * 60 / mp.n);
      if (hint) {
        hint.textContent = mp.n + (mp.n === 1 ? ' question' : ' questions') + ' in ' +
          mp.minutes + (mp.minutes === 1 ? ' minute' : ' minutes') +
          ' \u2014 about ' + each + ' seconds a question.' +
          (mp.qmax < CHOICE_Q_MAX && mp.n === mp.qmax ? ' That is the whole ' + planWord() + '.' :
           mp.qmax < CHOICE_Q_MAX ? ' This ' + planWord() + ' has ' + mp.qmax + ' questions in all.' : '');
      }
    }

    /* Sawal badle: waqt usi raftaar se ghat-badh (ratio wahi). */
    function setN(v) {
      v = parseInt(v, 10);
      if (isNaN(v)) return;
      mp.n = clamp(v, mp.qmin, mp.qmax);
      mp.minutes = clamp(Math.round(mp.n * mp.rate / 60), CHOICE_T_MIN, CHOICE_T_MAX);
      paint();
    }
    /* Waqt badla: ab yahi raftaar yaad rahegi. */
    function setT(v) {
      v = parseInt(v, 10);
      if (isNaN(v)) return;
      mp.minutes = clamp(v, CHOICE_T_MIN, CHOICE_T_MAX);
      mp.rate = clamp(Math.round(mp.minutes * 60 / mp.n), 1, 3600);
      paint();
    }

    /* Range turant, number box khoon-khula: galat beech ki value par kabja nahi. */
    nBar.addEventListener('input', function () { setN(nBar.value); });
    nBox.addEventListener('input', function () {
      var v = parseInt(nBox.value, 10);
      if (!isNaN(v) && v >= mp.qmin && v <= mp.qmax) setN(v);
    });
    nBox.addEventListener('change', function () { setN(nBox.value); });
    nBox.addEventListener('blur', function () { setN(nBox.value); });

    tBar.addEventListener('input', function () { setT(tBar.value); });
    tBox.addEventListener('input', function () {
      var v = parseInt(tBox.value, 10);
      if (!isNaN(v) && v >= CHOICE_T_MIN && v <= CHOICE_T_MAX) setT(v);
    });
    tBox.addEventListener('change', function () { setT(tBox.value); });
    tBox.addEventListener('blur', function () { setT(tBox.value); });

    paint();
  }

  /* Level ka chunav: sirf tab dikhta hai jab ek se zyada level likhe hon.
     Naam page ke data-levels se aate hain, samjhane wali line chune hue
     level ki file se (paper.levelNote). */
  function levelBlock() {
    if (CUSTOM) return customBlock();
    if (LEVELS.length < 2) return '';
    return '<div class="cbt-neg cbt-lvl">' +
      '<p class="lbl" id="cbtLvlLbl">Level</p>' +
      '<div class="cbt-negrow" role="group" aria-labelledby="cbtLvlLbl">' +
        LEVELS.map(function (lv) {
          return '<button type="button" class="cbt-lvlbtn" data-level="' + esc(lv) + '" aria-pressed="' +
            (lv === level) + '">' + esc(lv.charAt(0).toUpperCase() + lv.slice(1)) + '</button>';
        }).join('') +
      '</div>' +
      (paper.levelNote ? '<p class="cbt-neghint">' + esc(paper.levelNote) + '</p>' : '') +
      (more && papers[more]
        ? '<p class="cbt-neghint cbt-lvlmix">One level holds ' + paper.questions.length + ' questions. ' +
          'The first ' + paper.questions.length + ' here are ' + esc(paper.levelName || level) +
          '; the other ' + (Q.length - paper.questions.length) + ' come from the ' +
          esc(papers[more].levelName || more) + ' level.</p>'
        : '') +
    '</div>';
  }

  /* Negative marking: 0 (band), 0.25 ya 0.33 har galat jawab par.
     Chunav is browser me yaad rehta hai, taaki har baar na chunna pade. */
  var negRate = 0;
  var NEG_KEY = 'ak:neg';

  function wireNeg() {
    try { negRate = parseFloat(localStorage.getItem(NEG_KEY)) || 0; } catch (e) { negRate = 0; }

    function paint() {
      $$('.cbt-negbtn').forEach(function (b) {
        b.setAttribute('aria-pressed',
          parseFloat(b.getAttribute('data-neg')) === negRate ? 'true' : 'false');
      });
      var hint = $('#cbtNegHint');
      if (hint) {
        hint.textContent = negRate
          ? 'Every wrong answer takes off ' + negRate + ' of a mark. Questions you leave blank cost nothing.'
          : 'Nothing is taken off for a wrong answer. Turn this on to match an exam that does.';
      }
      try { localStorage.setItem(NEG_KEY, String(negRate)); } catch (e) {}
    }

    $$('.cbt-negbtn').forEach(function (b) {
      b.addEventListener('click', function () {
        negRate = parseFloat(b.getAttribute('data-neg')) || 0;
        paint();
      });
    });
    paint();
  }

  /* ---------------------------------------------------------
     Parda 2 — test
     --------------------------------------------------------- */
  function runTest() {
    root.innerHTML =
      '<div class="cbt-bar">' +
        '<div class="cbt-bar-name">' + esc(paper.setName || 'Practice set') +
          '<span>' + esc(paper.ageName || '') + ' &middot; ' + esc(setTag()) +
          ' &middot; ' + esc(levelLabel()) + '</span>' +
        '</div>' +
        '<p class="cbt-count" id="cbtCount"></p>' +
        '<div class="cbt-clock" id="cbtClock" role="timer" aria-label="Time left">' +
          '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
          'stroke-width="2.1" stroke-linecap="round" aria-hidden="true">' +
          '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.4l3.3 2"/></svg>' +
          '<span id="cbtTime">--:--</span>' +
        '</div>' +
      '</div>' +

      '<div class="cbt-layout">' +
        '<div>' +
          '<div class="cbt-qcard">' +
            '<p class="cbt-qnum" id="cbtQNum"></p>' +
            '<div id="cbtPassage"></div>' +
            '<p class="cbt-q" id="cbtQ"></p>' +
            '<div id="cbtNote"></div>' +
            '<fieldset class="cbt-opts" id="cbtOpts">' +
              '<legend>Choose one answer</legend>' +
            '</fieldset>' +
            '<div class="cbt-nav">' +
              '<button type="button" class="cbt-btn" id="cbtPrev">&larr; Previous</button>' +
              '<button type="button" class="cbt-btn is-mark" id="cbtMark" aria-pressed="false">Mark for review</button>' +
              '<button type="button" class="cbt-btn" id="cbtClear">Clear answer</button>' +
              '<button type="button" class="cbt-btn is-next" id="cbtNext">Next &rarr;</button>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<aside class="cbt-side">' +
          '<h2>All questions</h2>' +
          '<div class="cbt-legend">' +
            '<div><span class="cbt-dot done"></span>Answered</div>' +
            '<div><span class="cbt-dot is-skip"></span>Seen, not answered</div>' +
            '<div><span class="cbt-dot mark"></span>Marked for review</div>' +
            '<div><span class="cbt-dot"></span>Not opened yet</div>' +
          '</div>' +
          '<div class="cbt-pal" id="cbtPal" role="group" aria-label="Jump to a question"></div>' +
          '<p class="cbt-tally" id="cbtTally"></p>' +
          '<button type="button" class="cbt-submit" id="cbtSubmit">Submit the test</button>' +
        '</aside>' +
      '</div>';

    window.akStudy?.mount($('#cbtQNum'));
    $('#cbtPrev').addEventListener('click', function () { go(st.at - 1); });
    $('#cbtNext').addEventListener('click', function () { go(st.at + 1); });
    $('#cbtClear').addEventListener('click', function () {
      delete st.pick[st.at]; save(); paintQ(); paintPal();
    });
    $('#cbtMark').addEventListener('click', function () {
      st.marked[st.at] ? delete st.marked[st.at] : (st.marked[st.at] = 1);
      save(); paintQ(); paintPal();
    });
    $('#cbtSubmit').addEventListener('click', askSubmit);
    document.addEventListener('keydown', keys);

    buildPal();
    arrived = Date.now();
    if (adaptive) {
      // Opening an acknowledged attempt on another device must not advance its
      // server version. The next answer, navigation or submit saves this view.
      st.seen[st.at] = 1;
      paintQ();
      paintPal();
      adaptiveStatus('Saved to your account.');
    } else {
      go(st.at || 0);
    }
    startClock();
  }

  function buildPal() {
    var pal = $('#cbtPal');
    pal.innerHTML = Q.map(function (_, i) {
      return '<button type="button" class="cbt-cell" data-i="' + i + '">' + (i + 1) + '</button>';
    }).join('');
    pal.addEventListener('click', function (e) {
      var cell = e.target.closest('.cbt-cell');
      if (cell) go(parseInt(cell.getAttribute('data-i'), 10));
    });
  }

  /* Jo sawal chhod rahe hain, uske khate me beeta hua waqt jod do.
     Isi se baad me pata chalta hai kis sawal ne sabse zyada waqt liya. */
  function bank() {
    if (!arrived) return;
    var sec = Math.round((Date.now() - arrived) / 1000);
    if (sec > 0 && sec < 3600) {
      st.spent = st.spent || {};
      st.spent[st.at] = (st.spent[st.at] || 0) + sec;
    }
    arrived = Date.now();
  }

  function go(i) {
    if (i < 0 || i >= Q.length) return;
    bank();
    st.at = i;
    if (adaptive && adaptiveRun) {
      try { localStorage.setItem('ak:position:' + adaptiveRun.id, String(i)); } catch (_) {}
    }
    st.seen[i] = 1;
    if (save() === false) return;
    paintQ();
    paintPal();
  }

  function paintQ() {
    var i = st.at, q = Q[i];
    const source=CUSTOM && q.ref ? q.ref[0] : SET_ID || paper.setId;
    const sourceLevel=CUSTOM && q.ref ? q.ref[1] : more && i>=paper.questions.length ? more : level;
    window.akStudy?.question(q,{set:source,level:sourceLevel,index:i,attempt:adaptiveRun?.id,
      locked:isGated(source),label:paper.setName || setTag()});
    $('#cbtQNum').textContent = 'Question ' + (i + 1) + ' of ' + Q.length;
    $('#cbtCount').textContent = 'Question ' + (i + 1) + ' of ' + Q.length;
    $('#cbtPassage').innerHTML = passageHtml(q);
    $('#cbtQ').innerHTML = questionHtml(q);
    $('#cbtNote').innerHTML = noteHtml(q);

    var box = $('#cbtOpts');
    $$('.cbt-opt', box).forEach(function (n) { n.remove(); });
    q.options.forEach(function (opt, k) {
      var on = st.pick[i] === k;
      var lab = document.createElement('label');
      lab.className = 'cbt-opt' + (on ? ' is-picked' : '');
      lab.innerHTML =
        '<input type="radio" name="opt" value="' + k + '"' + (on ? ' checked' : '') + '>' +
        '<span class="key" aria-hidden="true">' + LETTERS[k] + '</span>' +
        '<span class="txt">' + optionHtml(q,k) + '</span>';
      lab.querySelector('input').addEventListener('change', function () {
        window.akStudy?.tone('pick'); st.pick[i] = k; save(); paintQ(); paintPal();
      });
      box.appendChild(lab);
    });

    var mark = $('#cbtMark');
    mark.setAttribute('aria-pressed', st.marked[i] ? 'true' : 'false');
    mark.textContent = st.marked[i] ? 'Marked for review' : 'Mark for review';

    $('#cbtPrev').disabled = i === 0;
    $('#cbtNext').disabled = i === Q.length - 1;
    $('#cbtClear').disabled = st.pick[i] === undefined;
  }

  function paintPal() {
    $$('.cbt-cell', $('#cbtPal')).forEach(function (cell, i) {
      var has = st.pick[i] !== undefined;
      cell.className = 'cbt-cell' +
        (st.marked[i] ? ' s-mark' + (has ? ' has-ans' : '')
          : has ? ' s-done'
          : st.seen[i] ? ' s-skip' : '') +
        (i === st.at ? ' is-here' : '');
      cell.setAttribute('aria-label', 'Question ' + (i + 1) + ', ' +
        (st.marked[i] ? (has ? 'answered and marked for review' : 'marked for review')
          : has ? 'answered' : st.seen[i] ? 'seen but not answered' : 'not opened yet'));
      cell.setAttribute('aria-current', i === st.at ? 'true' : 'false');
    });

    var done = Object.keys(st.pick).length;
    var mk = Object.keys(st.marked).length;
    $('#cbtTally').innerHTML =
      '<span><b>' + done + '</b> answered</span>' +
      '<span><b>' + (Q.length - done) + '</b> left</span>' +
      '<span><b>' + mk + '</b> marked</span>';
  }

  /* Number keys answer chunte hain, teer nishan aage-peeche le jate hain. */
  function keys(e) {
    if (st.done || !$('#cbtOpts') || (adaptive && (adaptiveBusy || adaptiveFailed))) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' && e.target.type !== 'radio') return;

    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= Q[st.at].options.length) {
      window.akStudy?.tone('pick'); st.pick[st.at] = n - 1; save(); paintQ(); paintPal(); e.preventDefault(); return;
    }
    if (e.key === 'ArrowRight') { go(st.at + 1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { go(st.at - 1); e.preventDefault(); }
    else if (e.key.toLowerCase() === 'm') { $('#cbtMark').click(); e.preventDefault(); }
  }

  /* ---------------------------------------------------------
     Ghadi
     Bacha hua waqt ghadi ke time par tika hai, ginti par nahi —
     isliye tab badalne ya page refresh hone se waqt nahi badalta.
     --------------------------------------------------------- */
  function startClock() {
    stopClock();
    paintClock();
    tick = setInterval(paintClock, 1000);
  }
  function stopClock() { if (tick) { clearInterval(tick); tick = null; } }

  function paintClock() {
    var left = Math.max(0, Math.round((st.endsAt - Date.now()) / 1000));
    var box = $('#cbtClock'), out = $('#cbtTime');
    if (!box || !out) return;

    var m = Math.floor(left / 60), s = left % 60;
    out.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    if (left > 0 && left <= 300 && st.endsAt-st.startedAt > 300000 && !st.warned) {
      st.warned=true;
      const warningKey='ak:warn:'+(adaptiveRun?.id || key);
      let warned=false;
      try { warned=sessionStorage.getItem(warningKey)===String(st.startedAt); sessionStorage.setItem(warningKey,String(st.startedAt)); } catch {}
      if(!warned) {
        const alert=document.createElement('div');
        alert.className='study-warning'; alert.setAttribute('role','alert');
        alert.textContent=left===300?'5 minutes left':'Less than 5 minutes left';
        (document.querySelector('dialog.study-book[open]') || document.body).append(alert);
        window.akStudy?.tone('warning');
        setTimeout(()=>alert.remove(),6000);
      }
    }
    box.className = 'cbt-clock' + (left <= 60 ? ' is-out' : left <= 300 ? ' is-low' : '');
    box.setAttribute('aria-label', 'Time left: ' + m + ' minutes ' + s + ' seconds');

    if (left <= 0) { stopClock(); finish(true); }
  }

  /* ---------------------------------------------------------
     Submit
     --------------------------------------------------------- */
  function askSubmit() {
    var left = Q.length - Object.keys(st.pick).length;
    var mk = Object.keys(st.marked).length;
    var lines = [];
    if (left) lines.push(left + ' question' + (left === 1 ? '' : 's') + ' not answered.');
    if (mk) lines.push(mk + ' still marked for review.');
    lines.push('You cannot change your answers after this.');
    openConfirm({
      title: 'Submit the test now?',
      lines: lines,
      yes: 'Submit test',
      no: 'Keep working',
      onYes: function () { finish(false); }
    });
  }

  /* ---------------------------------------------------------
     Confirmation box inside the page (owner, 2026-11-19): no browser pop-up window.
     Escape, a tap outside, or "Keep working" closes it without submitting.
     --------------------------------------------------------- */
  var confirmEl = null, confirmReturn = null;

  function closeConfirm() {
    if (!confirmEl) return;
    var back = confirmReturn;
    confirmEl.remove();
    confirmEl = null;
    confirmReturn = null;
    document.body.style.overflow = '';
    if (back && back.focus) { try { back.focus({ preventScroll: true }); } catch (e) {} }
  }

  function openConfirm(opt) {
    if (confirmEl) return;
    confirmReturn = document.activeElement;
    var box = document.createElement('div');
    box.className = 'cbt-modal';
    box.innerHTML =
      '<div class="cbt-modal-card" role="alertdialog" aria-modal="true" aria-labelledby="cbtModalT" aria-describedby="cbtModalD" tabindex="-1">' +
        '<h2 id="cbtModalT">' + esc(opt.title) + '</h2>' +
        '<div id="cbtModalD">' + opt.lines.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '</div>' +
        '<div class="cbt-modal-actions">' +
          '<button type="button" class="cbt-modal-no">' + esc(opt.no) + '</button>' +
          '<button type="button" class="cbt-modal-yes">' + esc(opt.yes) + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(box);
    confirmEl = box;
    document.body.style.overflow = 'hidden';

    var yes = box.querySelector('.cbt-modal-yes');
    var no = box.querySelector('.cbt-modal-no');
    yes.addEventListener('click', function () { closeConfirm(); opt.onYes(); });
    no.addEventListener('click', closeConfirm);
    box.addEventListener('click', function (e) { if (e.target === box) closeConfirm(); });
    // The test's own keyboard shortcuts must not fire while the box is open.
    box.addEventListener('keydown', function (e) {
      e.stopPropagation();
      if (e.key === 'Escape') { e.preventDefault(); closeConfirm(); return; }
      if (e.key === 'Tab') {
        e.preventDefault();
        (document.activeElement === no ? yes : no).focus();
      }
    });
    // Focus starts on the safe choice, so a stray Enter does not submit the test.
    no.focus({ preventScroll: true });
  }

  function finish(ranOut) {
    if (ranOut) document.querySelector('dialog.study-book[open]')?.close();
    if (adaptive) { adaptiveFinish(ranOut); return; }
    closeConfirm();
    bank();
    arrived = 0;
    stopClock();
    document.removeEventListener('keydown', keys);
    st.done = true;
    st.ranOut = ranOut;
    st.endedAt = Date.now();
    st.questionIds = Q.map(function (q) { return q.id; });
    if (more && papers[more]) st.moreRev = papers[more].rev;
    freshlyFinished = true;
    st.wrongCount = Q.reduce(function (n, q, i) {
      return n + (st.pick[i] !== undefined && st.pick[i] !== q.correct_option_id ? 1 : 0);
    }, 0);
    if (save() === false) { window.akMeasure?.('save'); return; }
    window.akMeasure?.('finish');
    // Account attempts are submitted exclusively by adaptiveFinish().
    showResult();
    window.scrollTo(0, 0);
  }

  /* ---------------------------------------------------------
     Parda 3 — result
     --------------------------------------------------------- */
  // Regular exams share the full result on web and in the installed app.
  function webResults() {
    return window.akTestResult && Element.prototype.attachShadow &&
      !(adaptiveRun?.mode === 'revision' && !ATTEMPT_REVISION && document.documentElement.classList.contains('ak-android') && window.innerWidth <= 1023);
  }

  function webGrade(pc) {
    if (pc > 60) return {name:'Outstanding work', art:'trophy', sound:'celebration'};
    if (pc > 45) return {name:'Good work', art:'medal', sound:'high-score'};
    return {name:'Very Poor! Try again', art:'broken', sound:'low-score'};
  }

  function mountResult(options) {
    var host = document.createElement('div');
    host.className = 'ak-result-view';
    options.esc = esc;
    options.grade = webGrade;
    options.clock = clock;
    options.name = whoAmI();
    options.back = root.getAttribute('data-back') || '/quizzes/mcq/';
    options.backLabel = root.getAttribute('data-back-label') || paper.ageName || 'MCQs';
    options.labels = options.account && !paper.ageName
      ? [root.getAttribute('data-back-label'), paper.setName || setTag(), paper.level]
      : [paper.ageName, testName(), levelLabel()];
    if (options.practiceRound) {
      options.labels = ['Practice', options.Q.length + (options.Q.length === 1 ? ' question' : ' questions')];
      options.backLabel = ATTEMPT_REVISION ? 'Revision' : options.backLabel;
    }
    try {
      var view = window.akTestResult(host, options);
      root.replaceChildren(host);
      paintAuthBits(view);
      if (options.st.ranOut) {
        const notice = document.createElement('p');
        notice.setAttribute('role', 'status');
        notice.tabIndex = -1;
        notice.textContent = 'Time is up. Your test was submitted automatically.';
        view.querySelector('.title').after(notice);
        notice.focus();
      }
      return true;
    } catch (error) {
      console.warn('Using standard result screen.', error.name);
      return false;
    }
  }

  // Only offsets into this immutable original attempt are stored. Never write
  // practice picks into the original test or its account result.
  function remaining() {
    return st.remaining || Q.map((q,i)=>i).filter(i=>st.pick[i]!==Q[i].correct_option_id);
  }
  // Always use indices in the original paper, even on a subset result.
  function practiceOptions() {
    const both = remaining();
    const skipped = new Set(st.skippedIds || both.filter(i => st.pick[i] === undefined));
    return {
      questions: Q,
      both,
      skip: both.filter(i => skipped.has(i)),
      wrong: both.filter(i => !skipped.has(i)),
      get round() { return st.round; }
    };
  }
  function practiceIntent() {
    const url = new URL(location.href);
    if (restored) return;
    if (url.searchParams.has('practice')) {
      url.searchParams.delete('practice');
      window.history.replaceState(null, '', url);
      const ids = remaining();
      if (!st.round && ids.length) return { ids, pick: {}, pos: 0, startedAt: Date.now() };
    }
    // Refresh and direct links resume the same checkpoint as the test list.
    return st.round;
  }
  function checkpointPractice(round) {
    st.round = round;
    if (!restored && key.startsWith('akq:')) return save();
  }
  var localRevisions = [];
  function showWebResult(t) {
    // Use the unrounded marks for band boundaries.
    var summary = Object.assign({}, t, {pc: +(t.net * 100 / Q.length).toFixed(2)});
    return mountResult({
      Q: Q, paper: paper, st: st, t: summary, fresh: freshlyFinished && !restored,
      past: history(t.right), suggestions: suggestRow(t), passage: passageHtml, note: noteHtml,
      finishPractice: showLocalPracticeResult, revisions: localRevisions,
      practice: practiceOptions(), resumePractice: practiceIntent(), checkpoint: checkpointPractice,
      retry: retakeResult,
      pdf: function () { downloadResult(summary); },
      review: function (wrong) {
        location.href = reviewUrl(wrong ? 'only=wrong' : '');
      }
    });
  }

  // Revision is an independent round. Never replace the original test record,
  // score, PDF inputs or history with the subset being practised.
  function showLocalPracticeResult(questions, picks, startedAt) {
    var endedAt = Date.now();
    var round = {pick:picks, seen:{}, marked:{}, spent:{}, neg:0, done:true,
      startedAt:startedAt, endedAt:endedAt, endsAt:endedAt, count:questions.length};
    const pending = new Set(remaining());
    const skipped = new Set(practiceOptions().skip);
    questions.forEach((q,i) => {
      const index = Q.indexOf(q);
      if (index < 0) return;
      if (picks[i] === q.correct_option_id) pending.delete(index);
      else pending.add(index);
      if (picks[i] === undefined) skipped.add(index);
      else skipped.delete(index);
    });
    st.remaining = [...pending];
    st.skippedIds = [...skipped];
    delete st.round;
    if (!restored && key.startsWith('akq:') && save() === false) return;
    var summary = tally(questions, round);
    summary.pc = +(summary.net * 100 / questions.length).toFixed(2);
    var mounted = mountResult({
      practiceRound:true, fresh:true, Q:questions, paper:paper, st:round, t:summary,
      past:{banner:''}, suggestions:'', passage:passageHtml, note:noteHtml,
      practice:practiceOptions(), finishPractice:showLocalPracticeResult, checkpoint:checkpointPractice,
      original:function () {
        freshlyFinished = false;
        showResult();
        window.scrollTo(0, 0);
      },
      pdf:function () { downloadResult(summary, questions, round); }
    });
    if (mounted) {
      localRevisions.unshift({msg:summary.right + ' / ' + questions.length + ' correct'});
      localRevisions.splice(10);
      window.scrollTo(0, 0);
    }
  }

  function showResult() {
    var t = tally();

    /* Malik (2026-11-15): result page par upar ki tasveer wali patti (pagehead) nahi chahiye.
       Text pehle jaisa set rehta hai (screen reader / tab ke liye), bas patti chhupi rehti hai. */
    setHead('Your Final Score Board',
      (paper.ageName || '') + ' — ' + testName(),
      'You have completed the test. Here is your detailed performance analysis.');
    var topBand = document.querySelector('.pagehead');
    if (topBand) topBand.style.display = 'none';

    if (webResults() && showWebResult(t)) {
      return;
    }

    /* Malik (2026-11-04): score board saaf kar diya. Guest ko sirf iss paper
       ka apna hisaab dikhta hai, aur ek patti jo login ki taraf le jati hai.
       Jo cheezein hata di gayi — rank, daily streak, top students, topic-wise
       performance, strengths, areas to improve, level, download PDF — wo ab
       dashboard ka kaam hain. Unke function (streakStrip, boardCard, topicRow,
       strongWeak, levelCard, rankCell, loadBoard/paintBoard) neeche bane rehte
       hain: wahi se dashboard par le jaaye jaayenge, isliye mitaye nahi. */
    root.innerHTML =
      cheerRow(t) + ctaRow() + analysisRow(t) +
      actionRow() + journeyRow(t) + suggestRow(t);

    wireResult(t);
    paintAuthBits(root);
    animateResultArt();
  }

  function savedUnavailable(message) {
    root.innerHTML = '<div class="cbt-start"><h1>Full result unavailable</h1><p class="lede">' +
      esc(message) + '</p><p><a class="btn" href="/dashboard/">Back to My Dashboard</a></p></div>';
    var band = document.querySelector('.pagehead');
    if (band) band.style.display = 'none';
  }

  function savedQuestions(record) {
    if (!validFor(record)) return [];
    if (record.moreRev != null && (!papers[record.more] || papers[record.more].rev !== record.moreRev)) return [];
    var pool = CUSTOM ? paper.questions.concat(paper.extra) : questionsFor(10000, record.more || '');
    var ids = Object.create(null);
    pool.forEach(function (q) { ids[q.id] = q; });
    var result = record.questionIds.map(function (id) { return ids[id]; }).filter(Boolean);
    return result.length === record.count ? result : [];
  }

  function showSaved() {
    st = JSON.parse(JSON.stringify(restored.state));
    more = st.more || '';
    Q = savedQuestions(st);
    if (!Q.length) {
      savedUnavailable('This paper has changed since you took the test. Its saved answers cannot be matched to the current questions.');
      return;
    }
    if (root.getAttribute('data-mode') === 'review') showReview();
    else showResult();
  }

  /* Decorative art plays once. The matching still is present before loading and after playback. */
  function animateResultArt() {
    var art = $('[data-result-art]', root);
    var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!art || motion.matches) return;

    function play() {
      if (!window.lottie || motion.matches || !art.isConnected) return;
      var scene = document.createElement('span');
      scene.className = 'cbt-cup-motion';
      art.appendChild(scene);

      var animation;
      function restoreStill() {
        motion.removeEventListener('change', onMotionChange);
        art.classList.remove('is-animated');
        if (animation) animation.destroy();
        scene.remove();
      }
      function onMotionChange(event) {
        if (event.matches) restoreStill();
      }

      try {
        animation = window.lottie.loadAnimation({
          container: scene, renderer: 'svg', loop: false, autoplay: false,
          path: '/assets/animations/result-' + art.dataset.resultArt + '.json?v=1',
          rendererSettings: { focusable: false }
        });
      } catch (error) {
        restoreStill();
        return;
      }
      motion.addEventListener('change', onMotionChange);
      animation.addEventListener('DOMLoaded', function () {
        if (motion.matches || !scene.isConnected) { restoreStill(); return; }
        art.classList.add('is-animated');
        animation.play();
      });
      animation.addEventListener('complete', restoreStill);
      animation.addEventListener('data_failed', restoreStill);
      animation.addEventListener('error', restoreStill);
    }

    if (window.lottie) { play(); return; }
    var script = document.createElement('script');
    script.src = '/assets/vendor/lottie-light-5.13.0.min.js';
    script.onload = play;
    document.head.appendChild(script);
  }

  /* Let the reader see each chart fill when it comes into view. */
  function animateResultCharts() {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var charts = $$('.cbt-donut, .cbt-track', root);
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.intersectionRatio < 0.25) return;
        observer.unobserve(entry.target);
        entry.target.classList.remove('is-motion-pending');
      });
    }, { threshold: 0.25 });
    charts.forEach(function (chart) {
      chart.classList.add('is-motion-pending');
      observer.observe(chart);
    });
  }

  /* ---------- Login/dashboard ki ek patli patti ----------
     Ye hi ek cheez score board par login ki baat karti hai. Guest ko login
     par le jati hai (login -> course chuno -> dashboard). Jo pehle se logged-in
     hai use seedha dashboard ka rasta. paintAuthBits dono me se sahi wala
     kholta hai. */
  function ctaRow() {
    return '<section class="cbt-cta" aria-label="Keep your progress">' +
      '<a class="cbt-ctalink" href="/login/" data-auth-out>' +
        '<span class="cbt-ctatxt">' +
          '<b>' + (EXAM_MOCK ? 'Log in to record your progress' : 'Log in to record your progress and learn chronologically') + '</b>' +
          '<em>' + (EXAM_MOCK ? 'Keep future test results with your account. Taking this test is free without login.' : 'Save every test, choose your course, and move age by age.') + '</em>' +
        '</span>' +
        '<span class="cbt-ctago">Log in →</span>' +
      '</a>' +
      '<a class="cbt-ctalink" href="/dashboard/" data-auth-in hidden>' +
        '<span class="cbt-ctatxt">' +
          '<b>See all your progress on your dashboard</b>' +
          '<em>Every test you take, by age and topic, kept with your account.</em>' +
        '</span>' +
        '<span class="cbt-ctago">Open dashboard →</span>' +
      '</a>' +
    '</section>';
  }

  /* Pagehead ke teen text badal do (start, test aur result ke liye alag). */
  function setHead(title, eyebrow, lede) {
    var h = $('#cbtTitle'), e = $('#cbtEyebrow'), l = $('#cbtLede');
    if (h) h.textContent = title;
    if (e) e.textContent = eyebrow;
    if (l) l.textContent = lede;
  }

  /* ---------------------------------------------------------
     Sab ginti ek jagah
     --------------------------------------------------------- */
  function tally(questions = Q, attempt = st) {
    var right = 0, wrong = 0, skipped = 0, byTopic = {};

    questions.forEach(function (q, i) {
      var k = q.topic || 'other';
      var o = byTopic[k] || (byTopic[k] = { key: k, right: 0, total: 0,
        read: (paper.topicRead && paper.topicRead[k]) || q.read });
      o.total++;
      if (attempt.pick[i] === undefined) skipped++;
      else if (attempt.pick[i] === q.correct_option_id) { right++; o.right++; }
      else wrong++;
    });

    var neg = attempt.neg || 0;
    var net = Math.max(0, right - wrong * neg);

    return {
      right: right, wrong: wrong, skipped: skipped,
      answered: right + wrong,
      acc: (right + wrong) ? Math.round(right / (right + wrong) * 100) : 0,
      neg: neg, lost: +(wrong * neg).toFixed(2), net: +net.toFixed(2),
      pc: Math.round(net / questions.length * 100),
      topics: Object.keys(byTopic).map(function (k) {
        var o = byTopic[k];
        o.pc = Math.round(o.right / o.total * 100);
        o.name = (paper.topics && paper.topics[k]) || k;
        return o;
      }).sort(function (a, b) { return a.pc - b.pc || b.total - a.total; })
    };
  }

  /* ---------- 1. sabse upar, saada: teen pankti, koi tasveer nahi ---------- */
  function pageHead() {
    /* Patti hai, par iske peeche koi tasveer nahi — abhi ke liye saada. */
    return '<header class="cbt-head">' +
      '<span class="cbt-headmark" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" ' +
        'stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M9 11.5l2.2 2.2L16 9"/><rect x="4" y="3.5" width="16" height="17" rx="2.5"/></svg>' +
      '</span>' +
      '<div class="cbt-headtxt">' +
        '<h1>Your Final Score Board</h1>' +
        '<h2>' + esc(paper.ageName || '') + ' — ' + esc(testName()) + '</h2>' +
        '<h3>You have completed the test. Here is your detailed performance analysis.</h3>' +
      '</div>' +
    '</header>';
  }

  /* ---------- 2. jashn ka card, aur bagal me dono pattiyan ---------- */
  function cheerRow(t) {
    var g = grade(t.pc);
    var message = t.answered ? g.line :
      'Try answering a few questions next time. Use the explanations to guide your revision.';
    var score = t.max ? t.net + '/' + t.max : t.neg ? t.net + '/' + Q.length : t.right + '/' + Q.length;
    var used = (st.startedAt && st.endedAt)
      ? Math.max(1, Math.round((st.endedAt - st.startedAt) / 1000)) : 0;
    var allowed = (st.endsAt && st.startedAt)
      ? Math.round((st.endsAt - st.startedAt) / 1000) : 0;

    return '<div class="cbt-top">' +
      '<section class="cbt-cheer ' + g.cls + '" aria-label="Your score">' +
        '<div class="cbt-cheertop">' +
          '<span class="cbt-cup" data-result-art="' + g.art + '" aria-hidden="true">' +
            '<img src="/assets/animations/result-' + g.art + '.webp" alt="" width="240" height="240">' +
          '</span>' +
          '<div class="cbt-ringwrap">' +
            '<svg class="cbt-ring" viewBox="0 0 120 120" aria-hidden="true">' +
              '<circle class="track" cx="60" cy="60" r="52"></circle>' +
              '<circle class="fill" cx="60" cy="60" r="52"></circle>' +
            '</svg>' +
            '<p class="cbt-ringtxt"><em>Your score</em><b' +
              (score.length > 6 ? ' class="is-long"' : '') + '>' + score +
              '</b><span>' + t.pc + '%</span></p>' +
          '</div>' +
        '</div>' +
        '<p class="cbt-who">' + esc(whoAmI()) + '</p>' +
        '<p class="cbt-badge">' + esc(resultLabel(g)) + '</p>' +
        '<p class="cbt-cheermsg">' + (EXAM_MOCK ? '<strong>' + g.name + '</strong>' : '') + message + '</p>' +
        (t.neg ? '<p class="cbt-negnote">' + t.right + ' right, less ' + t.lost +
          ' for ' + t.wrong + ' wrong at −' + t.neg + ' each.</p>' : '') +
        /* history() attempt ko ek hi baar darj karta hai, isliye yahan aur
           neeche dono jagah bulana surakshit hai. */
        history(t.right).banner +
      '</section>' +

      '<div class="cbt-stats">' +
        '<section class="cbt-nums" aria-label="How the paper went">' +
          numCell('ok', ic('<circle cx="12" cy="12" r="9"/><path d="m8.4 12.2 2.5 2.5 4.7-4.9"/>'),
            t.right, 'Correct') +
          numCell('no', ic('<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>'),
            t.wrong, 'Incorrect') +
          numCell('is-skip', ic('<circle cx="12" cy="12" r="9"/><path d="M8.5 12h7"/>'),
            t.skipped, 'Unanswered') +
          numCell('is-time', ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5.3l3.3 2"/>'),
            (used ? clock(used) : '—'), 'Time taken',
            allowed ? 'out of ' + clock(allowed) : '') +
        '</section>' +
        '<section class="cbt-nums cbt-nums2" aria-label="' + (EXAM_MOCK ? 'Accuracy and paper' : 'Accuracy and level') + '">' +
          numCell('is-acc', ic('<path d="M4 19V9M10 19V5M16 19v-6M3 20h18"/>'),
            t.acc + '%', 'Your accuracy', 'of the ' + t.answered + ' you answered',
            '<span class="cbt-meter"><i style="width:' + t.acc + '%"></i></span>') +
          numCell('is-diff', ic('<path d="M5 20v-5M12 20V8M19 20v-9M3 20h18"/>'),
            esc(levelLabel()), EXAM_MOCK ? 'Question set' : 'Difficulty level',
            Q.length + ' questions in this test') +
        '</section>' +
      '</div>' +
    '</div>';
  }

  /* ------------------------------------------------------------
     Login ab zinda hai. Score board synchronously banta hai, isliye
     pehle wahi naam lagta hai jo header ne localStorage me rakha tha
     ('ak:name', auth.js ka cacheName) — isse koi flicker nahi hota.
     Uske baad paintAuthBits() asli session se naam aur dono taraf ke
     dabbe theek kar deta hai.
     ------------------------------------------------------------ */
  function cachedName() {
    try { return localStorage.getItem('ak:name') || ''; } catch (e) { return ''; }
  }

  function whoAmI() {
    return cachedName() || 'Literary Learner';
  }

  /* Jo cheezein login par nirbhar hain wo HTML me dono roop me bani
     hoti hain: data-auth-in (sirf logged-in) aur data-auth-out (sirf
     guest). Yahan asli session dekh kar sahi wala khola jata hai.
     auth.js ka paintHeader score board se pehle chal chuka hota hai,
     isliye ye kaam yahin dobara karna padta hai. */
  function showAuthBits(scope, loggedIn) {
    var inBits = scope.querySelectorAll('[data-auth-in]');
    var outBits = scope.querySelectorAll('[data-auth-out]');
    var i;
    for (i = 0; i < inBits.length; i++) inBits[i].hidden = !loggedIn;
    for (i = 0; i < outBits.length; i++) outBits[i].hidden = loggedIn;
  }

  function paintAuthBits(scope) {
    if (!scope) return;
    showAuthBits(scope, !!cachedName());          // pehla anumaan
    var auth = window.akAuth;
    if (!auth || !auth.configured) { showAuthBits(scope, false); return; }
    auth.session().then(function (session) {
      var user = session && session.user;
      showAuthBits(scope, !!user);
      if (!user) return;
      var name = auth.nameFrom(user, '');
      var who = scope.querySelector('.cbt-who');
      if (who) who.textContent = name;
      // Profile ka naam network se aata hai; aate hi badal dein.
      auth.client.from('profiles').select('display_name').eq('id', user.id).maybeSingle()
        .then(function (res) {
          var better = auth.nameFrom(user, (res.data && res.data.display_name) || '');
          if (who && better) who.textContent = better;
        }, function () { /* naam na mila to pehla hi rahega */ });
    }, function () { /* session na mila to guest hi maan lein */ });
  }

  /* ============================================================
     Leaderboard — "Top students"

     Aankde public.leaderboard() se aate hain (ek hi RPC call, migration
     20261104120000). Wo function hi privacy ki deewar hai: sirf upar ke
     das students ka naam, ginti aur accuracy lautata hai — na koi id,
     na email, na kisi ek aadmi ke baare me poochhne ka raasta.

     Malik ke niyam: rank accuracy se; 100 alag-alag sawal ke baad hi
     rank milti hai; naam dikhte hain; students ki koi kam se kam ginti
     nahi — pehle hi din se chalta hai aur apne aap badalta rehta hai.

     Agar SQL abhi nahi chali (ya call nakaam rahi) to dono cheezein
     chup-chaap chhupi rehti hain — score board baaki poora chalta hai.
     ============================================================ */

  function ordinal(n) {
    var tens = n % 100;
    if (tens >= 11 && tens <= 13) return n + 'th';
    return n + ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
  }

  /* Upar ki patti ka teesra khana. Shuru me khali, RPC aate hi bhar jata hai. */
  function rankCell() {
    return '<div class="cbt-num is-rank" id="cbtRankCell" hidden>' +
      '<span class="cbt-numic" aria-hidden="true">' +
        ic('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0Z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>') +
      '</span>' +
      '<span class="cbt-numtxt">' +
        '<b data-rank-big>—</b><span>Your rank</span>' +
        '<em data-rank-note></em>' +
      '</span>' +
    '</div>';
  }

  /* Das students ki ek patti. Shuru me band. */
  function boardCard() {
    return '<section class="cbt-card cbt-board" id="cbtBoard" hidden aria-label="Top students">' +
      '<div class="cbt-boardhead">' +
        '<h2>Top students</h2>' +
        '<a class="cbt-streaklink" href="/dashboard/" data-auth-in hidden>Open your dashboard</a>' +
      '</div>' +
      '<p class="sub" id="cbtBoardSub"></p>' +
      '<ol class="cbt-lbrow" id="cbtBoardRow"></ol>' +
      '<p class="cbt-boardnote" id="cbtBoardNote" hidden></p>' +
    '</section>';
  }

  function paintBoard(scope, data) {
    var board = (data && data.board) || [];
    var you = (data && data.you) || {};
    var min = (data && data.min_questions) || 0;
    var card = scope.querySelector('#cbtBoard');
    var row = scope.querySelector('#cbtBoardRow');
    var sub = scope.querySelector('#cbtBoardSub');
    var note = scope.querySelector('#cbtBoardNote');
    var cell = scope.querySelector('#cbtRankCell');

    // Upar ka chhota khana
    if (cell) {
      var big = cell.querySelector('[data-rank-big]');
      var small = cell.querySelector('[data-rank-note]');
      if (you.eligible && you.rank) {
        big.textContent = ordinal(you.rank);
        small.textContent = 'of ' + (data.total_ranked || you.rank) + ' ranked students';
        cell.hidden = false;
      } else if (you.needed) {
        big.textContent = you.needed;
        small.textContent = 'more questions to get a rank';
        cell.hidden = false;
      }
    }

    // Patti tabhi dikhao jab usme koi ho
    if (!card || !row || !board.length) return;
    row.innerHTML = board.map(function (s) {
      return '<li class="cbt-lb' + (s.is_you ? ' is-you' : '') + '">' +
        '<b>' + esc(ordinal(s.rank)) + '</b>' +
        '<span class="cbt-lbname">' + esc(s.is_you ? 'You' : s.name) + '</span>' +
        '<em>' + esc(String(s.accuracy)) + '%</em>' +
      '</li>';
    }).join('');
    sub.textContent = 'Ranked by accuracy. Each question counts once, by your latest answer. ' +
      'You join the list after answering ' + min + ' different questions.';
    if (!you.eligible && you.needed) {
      note.textContent = 'Answer ' + you.needed + ' more question' + (you.needed === 1 ? '' : 's') +
        ' to take your place on this list.';
      note.hidden = false;
    } else if (you.eligible && you.rank > board.length) {
      note.textContent = 'You are ' + ordinal(you.rank) + ' of ' + data.total_ranked + ' ranked students.';
      note.hidden = false;
    }
    card.hidden = false;
  }

  function loadBoard(scope) {
    var auth = window.akAuth;
    if (!auth || !auth.configured || !scope) return;
    auth.session().then(function (session) {
      if (!session || !session.user) return;      // guest: patti hai hi nahi
      return auth.client.rpc('leaderboard').then(function (res) {
        // SQL abhi nahi chali, ya call nakaam: kuch mat dikhao, kuch mat kaho.
        if (res && !res.error && res.data) paintBoard(scope, res.data);
      });
    }).then(null, function () { /* chup-chaap */ });
  }

  /* Ginti wala ek dabba: bagal me nishaan, phir badi ginti aur uska naam. */
  function numCell(cls, icon, big, label, note, extra) {
    return '<div class="cbt-num ' + cls + '">' +
      '<span class="cbt-numic" aria-hidden="true">' + icon + '</span>' +
      '<span class="cbt-numtxt">' +
        '<b>' + big + '</b><span>' + label + '</span>' +
        (note ? '<em>' + note + '</em>' : '') +
        (extra || '') +
      '</span>' +
    '</div>';
  }

  function ic(path) {
    return '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" ' +
      'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + path + '</svg>';
  }

  function lockIcon() {
    return '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" ' +
      'stroke-width="2.2" stroke-linecap="round" aria-hidden="true" class="cbt-lockico">' +
      '<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/>' +
      '<path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/></svg>';
  }

  /* ---------- 3. topic ka poora hisaab (band) | majboot aur kamzor (khula) ---------- */
  function topicRow(t) {
    if (t.topics.length < 2) return '';

    var rows = t.topics.map(function (o) {
      var tone = o.pc >= 80 ? 'ok' : o.pc >= 55 ? 'mid' : 'low';
      return '<tr><td>' + esc(o.name) + '</td>' +
        '<td class="num">' + o.right + ' / ' + o.total + '</td>' +
        '<td><span class="cbt-tbar"><i class="' + tone + '" style="width:' + o.pc + '%"></i></span></td>' +
        '<td class="num ' + tone + '">' + o.pc + '%</td></tr>';
    }).join('');

    /* Ye table iss paper ka apna hisaab hai — apna result dekhne ke liye
       khaata kyon chahiye. Isliye khula hai. Neeche wala dabba sirf aage
       ka rasta batata hai: dashboard har test ka jod dikhata hai. */
    return '<div class="cbt-two cbt-two-wide">' +
      '<section class="cbt-card cbt-topics" aria-label="Topic by topic">' +
        '<h2>Topic-wise performance</h2>' +
        '<p class="sub">Every question is tagged by topic. This is how each one went on this paper.</p>' +
        '<table class="cbt-ttable"><thead><tr>' +
          '<th scope="col">Topic</th><th scope="col">Correct / Total</th>' +
          '<th scope="col">How it went</th><th scope="col">Accuracy</th>' +
        '</tr></thead><tbody>' + rows + '</tbody></table>' +
        '<div class="cbt-lockbox">' +
          '<p><b>' + t.topics.length + ' topics measured on this paper.</b> ' +
            'Your dashboard adds up every test you take, so you can see how each topic moves over time.</p>' +
          '<a class="cbt-begin" href="/dashboard/" data-auth-in hidden>Open your dashboard</a>' +
          '<a class="cbt-begin" href="/login/" data-auth-out>Create a free account to keep this</a>' +
        '</div>' +
      '</section>' +
      strongWeak(t) +
    '</div>';
  }

  /* ---------------------------------------------------------
     3. Kya dikhega "Your strengths" aur "Areas to improve" me

     Niyam ek hi hai, aur har naapa hua topic kahin na kahin jata hai:
       tin ya zyada sawal + 70% ya upar  -> strengths
       tin ya zyada sawal + 70% se neeche -> areas
       tin se kam sawal                   -> kisi me nahi, alag likha
     Har pankti me teen cheezein: naam, ginti (7 of 8), aur wahi patli
     patti jo topic table me hai. Isliye dono box kabhi khali nahi dikhte.
     --------------------------------------------------------- */
  function strongWeak(t) {
    var measured = t.topics.filter(function (o) { return o.total >= 3; });
    var thin     = t.topics.filter(function (o) { return o.total < 3; });
    var solid = measured.filter(function (o) { return o.pc >= 70; })
      .sort(function (a, b) { return b.pc - a.pc; });
    var weak  = measured.filter(function (o) { return o.pc < 70; })
      .sort(function (a, b) { return a.pc - b.pc; });

    var li = function (o, tone) {
      return '<li class="' + tone + '">' +
        '<span class="cbt-liTop">' +
          '<a href="' + esc(paper.notes || '/notes/') + '#' + esc(o.read || '') + '">' +
            esc(o.name) + '</a>' +
          '<em>' + o.right + ' of ' + o.total + '</em>' +
          '<b>' + o.pc + '%</b>' +
        '</span>' +
        '<span class="cbt-tbar"><i class="' + tone + '" style="width:' + o.pc + '%"></i></span>' +
      '</li>';
    };

    return '<div class="cbt-sw">' +
      '<section class="cbt-card">' +
        '<h2><span class="cbt-ic ok" aria-hidden="true">✓</span>Your strengths</h2>' +
        (solid.length
          ? '<ul class="cbt-list">' + solid.map(function (o) { return li(o, 'ok'); }).join('') + '</ul>'
          : '<p class="sub">No topic reached seventy per cent on this paper. Everything measured is in the box below.</p>') +
      '</section>' +
      '<section class="cbt-card">' +
        '<h2><span class="cbt-ic low" aria-hidden="true">!</span>Areas to improve</h2>' +
        (weak.length
          ? '<ul class="cbt-list">' + weak.map(function (o) { return li(o, 'low'); }).join('') + '</ul>'
          : '<p class="sub">Every measured topic cleared seventy per cent. Keep it that way.</p>') +
        (thin.length ? '<p class="cbt-thin">Too few questions to judge: ' + thin.map(function (o) {
            return esc(o.name) + ' (' + o.right + '/' + o.total + ')'; }).join(', ') + '.</p>' : '') +
      '</section>' +
    '</div>';
  }

  /* ---------- 4. gol hisaab | sawal ki patti ---------- */
  function analysisRow(t) {
    var C = 2 * Math.PI * 42;
    var seg = function (n, from, cls) {
      var len = n / Q.length * C;
      return '<circle class="' + cls + '" cx="60" cy="60" r="42" stroke-dasharray="' +
        len.toFixed(1) + ' ' + (C - len).toFixed(1) + '" stroke-dashoffset="' +
        (-from / Q.length * C).toFixed(1) + '"></circle>';
    };
    var pct = function (n) { return Math.round(n / Q.length * 100); };

    var grid = Q.map(function (q, i) {
      var state = st.pick[i] === undefined ? 'skip'
        : st.pick[i] === q.correct_option_id ? 'right' : 'wrong';
      return '<button type="button" class="cbt-qcell q-' + state + '" data-go="' + i + '" ' +
        'aria-label="Question ' + (i + 1) + ', ' + state + '">' + (i + 1) + '</button>';
    }).join('');

    return '<div class="cbt-two cbt-two-an">' +
      '<section class="cbt-card">' +
        '<h2>Question analysis</h2>' +
        '<div class="cbt-anrow cbt-anside">' +
          '<div class="cbt-donutwrap cbt-donutbig">' +
            '<svg class="cbt-donut" viewBox="0 0 120 120" aria-hidden="true">' +
              '<defs><mask id="cbtDonutReveal" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="120">' +
                '<circle class="cbt-donut-sweep" cx="60" cy="60" r="42" pathLength="100" fill="none" ' +
                  'stroke="white" stroke-dasharray="100 100" stroke-dashoffset="0"></circle>' +
              '</mask></defs>' +
              '<circle class="cbt-donut-track" cx="60" cy="60" r="42"></circle>' +
              '<g mask="url(#cbtDonutReveal)">' +
                seg(t.right, 0, 'd-ok') + seg(t.wrong, t.right, 'd-no') +
                seg(t.skipped, t.right + t.wrong, 'd-skip') +
              '</g>' +
            '</svg>' +
            '<p class="cbt-donuttxt"><b>' + Q.length + '</b><span>Questions</span></p>' +
          '</div>' +
          '<ul class="cbt-key">' +
            '<li><i class="k-ok"></i>' + t.right + ' correct (' + pct(t.right) + '%)</li>' +
            '<li><i class="k-no"></i>' + t.wrong + ' incorrect (' + pct(t.wrong) + '%)</li>' +
            '<li><i class="k-skip"></i>' + t.skipped + ' unanswered (' + pct(t.skipped) + '%)</li>' +
          '</ul>' +
        '</div>' +
      '</section>' +
      '<section class="cbt-card">' +
        '<h2>Question-wise summary</h2>' +
        '<p class="sub">Tap a number to read that one.</p>' +
        '<div class="cbt-qgrid">' + grid + '</div>' +
      '</section>' +
    '</div>';
  }

  /* ---------- 5. paanch button ----------
     Review ab isi page par nahi khulta — uske liye apna page hai,
     taaki score board yahin khatam ho jaye. */
  /* Review ka address: seedha <page>/review/. Jis page ka paper address me ?id= se aata hai (UGC NET Paper 1 login papers,
     ek hi page sabke liye) wo data-review-href deta hai, jaise /exams/net/paper-1-pyqs/paper/review/?id=<set>. Attribute na ho to
     bilkul purana tarika. `extra` (jaise only=wrong) ?/& dekh kar judta hai. */
  function reviewBase() {
    if (restored) return window.akSavedResult.link(restored.review_url, restored.state);
    return root.getAttribute('data-review-href') || (location.pathname.replace(/\/+$/, '') + '/review/');
  }
  function reviewUrl(extra) {
    var b = reviewBase();
    return extra ? b + (b.indexOf('?') > -1 ? '&' : '?') + extra : b;
  }
  function actionRow() {
    var rev = reviewBase();
    return '<div class="cbt-after">' +
      '<a class="cbt-btn is-lead" href="' + esc(rev) + '">Review all questions</a>' +
      '<a class="cbt-btn" href="' + esc(reviewUrl('only=wrong')) + '">Review incorrect only</a>' +
      '<button type="button" class="cbt-btn" id="cbtPrint">Download result (PDF)</button>' +
      '<button type="button" class="cbt-btn" id="cbtAgain">Take a new test</button>' +
      '<a class="cbt-btn is-gold" href="' + esc(root.getAttribute('data-back') || '/quizzes/mcq/') +
        '">Back to ' + esc(root.getAttribute('data-back-label') || paper.ageName || 'the age') + '</a>' +
    '</div>';
  }

  /* ---------- 6. aage ka rasta: ek patli patti, sifar se sau tak ---------- */
  function journeyRow(t) {
    var at = Math.max(0, Math.min(100, t.pc));
    var marks = [
      { pc: 30, label: 'Getting started' },
      { pc: 50, label: 'Good effort' },
      { pc: 75, label: 'Strong ground' },
      { pc: 90, label: EXAM_MOCK ? 'High score' : 'Exam ready' }
    ];
    var next = marks.filter(function (m) { return m.pc > at; })[0];

    return '<section class="cbt-card cbt-journey">' +
      '<div class="cbt-jhead">' +
        '<div>' +
          '<h2>' + (EXAM_MOCK ? 'Your score in ' + esc(testName()) : 'Your journey through ' + esc(paper.ageName || 'this age')) + '</h2>' +
          '<p class="sub">Where this paper puts you on the scale for ' + thisSet() + '.</p>' +
        '</div>' +
        '<p class="cbt-jnow"><b>' + at + '%</b>' +
          '<span>' + (next ? (next.pc - at) + ' more to reach ' + esc(next.label).toLowerCase()
                            : 'the top of the scale') + '</span></p>' +
      '</div>' +
      '<div class="cbt-track" style="--cbt-journey-score:' + at + '%">' +
        '<span class="cbt-trackfill"></span>' +
        marks.map(function (m) {
          return '<span class="cbt-tick' + (at >= m.pc ? ' is-past' : '') + '" style="left:' + m.pc + '%">' +
            '<i></i><b>' + m.pc + '%</b><em>' + esc(m.label) + '</em></span>';
        }).join('') +
        '<span class="cbt-you"><i></i></span>' +
      '</div>' +
      '<p class="cbt-scale"><span>0%</span><span>100%</span></p>' +
    '</section>';
  }

  /* ---------------------------------------------------------
     7. English literature me darja — poore page par, aur band

     Ye ginti sach me ek hi khaate ki ho sakti hai. Ek browser ka
     hisaab phone aur laptop ke beech toot jata hai, isliye yahan
     koi aankda bhara nahi gaya — sirf khaane bane hain aur unke
     naam, taaki khaata chalu hote hi bhar jaayein.
     --------------------------------------------------------- */
  /* Paanch darje, pehle se aakhri tak. Har agle darje par ek sitara
     zyada — isliye Beginner ek, Master paanch. */
  /* Naam LADDER hai, LEVELS nahi: LEVELS ab page ke Easy/Medium hain. */
  var LADDER = ['Beginner', 'Reader', 'Scholar', 'Critic', 'Master'];

  function stars(n) {
    var out = '';
    for (var i = 1; i <= 5; i++) {
      out += '<svg class="' + (i <= n ? 'on' : '') + '" viewBox="0 0 24 24" width="13" height="13" ' +
        'fill="currentColor" aria-hidden="true"><path d="m12 2.6 2.9 6.2 6.6.8-4.9 4.6 1.3 6.7L12 17.6 ' +
        '6.1 20.9l1.3-6.7L2.5 9.6l6.6-.8Z"/></svg>';
    }
    return '<span class="cbt-stars">' + out + '</span>';
  }

  function levelCard() {
    /* "Left unanswered" hata diya (malik, 2026-11-04): chhoda hua sawal DB me
       koi row nahi likhta, isliye wo ginti kabhi ho hi nahi sakti. Bache
       chaar khane wahi hain jo abhi ya aage ke kaam se bhare ja sakte hain. */
    var cells = [
      ['Tests taken', 'across every age'],
      ['Questions answered', 'all sets together'],
      ['Answered wrongly', 'waiting to be fixed'],
      ['Your level', 'in English literature']
    ];

    return '<section class="cbt-card cbt-level is-locked" aria-label="Your level, locked">' +
      '<div class="cbt-levelhead">' +
        '<div>' +
          '<h2>' + lockIcon() + 'Your level in English literature</h2>' +
          '<p class="sub">Everything you have done, in one line — kept with your account, not with this browser.</p>' +
        '</div>' +
        '<a class="cbt-streaklink" href="/dashboard/" data-auth-in hidden>Open your dashboard</a>' +
        '<a class="cbt-streaklink" href="/login/" data-auth-out>Create a free account</a>' +
      '</div>' +
      '<div class="cbt-levelrow">' +
        cells.map(function (c) {
          return '<div class="cbt-levelcell"><b>—</b><span>' + c[0] + '</span><em>' + c[1] + '</em></div>';
        }).join('') +
      '</div>' +
      '<ol class="cbt-ladder">' +
        LADDER.map(function (n, i) {
          return '<li><i></i><b>' + n + '</b>' + stars(i + 1) + '</li>';
        }).join('') +
      '</ol>' +
    '</section>';
  }

  /* ---------------------------------------------------------
     8. Aage kya padhein, aage kya karein — ek patli patti, do dabbe
     --------------------------------------------------------- */
  function suggestRow(t) {
    var weak = t.topics.filter(function (o) { return o.total >= 3 && o.pc < 70; })
      .sort(function (a, b) { return a.pc - b.pc; }).slice(0, 3);
    var pick = EXAM_MOCK ? [] : weak.length ? weak : t.topics.slice(0, 3);

    return '<div class="cbt-two cbt-suggest">' +
      '<section class="cbt-card">' +
        '<h2>Suggested reading</h2>' +
        '<ul class="cbt-sug">' +
          pick.map(function (o) {
            return '<li><a href="' + esc(paper.notes || '/notes/') + '#' + esc(o.read || '') + '">' +
              esc(o.name) + '</a><span>' + o.right + ' of ' + o.total + ' here</span></li>';
          }).join('') +
          (EXAM_MOCK
            ? (PYQ ? (root.getAttribute('data-suggest-href')
                ? '<li><a href="' + esc(root.getAttribute('data-suggest-href')) + '">' + esc(root.getAttribute('data-suggest-label') || 'Syllabus') + '</a><span>' + esc(root.getAttribute('data-suggest-note') || 'See what is covered') + '</span></li>'
                : '<li><a href="/exams/net/syllabus/">NET English syllabus</a><span>See what each unit covers</span></li>')
              : root.hasAttribute('data-exam-home') ? ''
              : '<li><a href="/exams/pgt/up-pgt/study-guide/">UP PGT English study guide</a><span>General English study guidance</span></li>')
            : '<li><a href="' + esc(paper.notes || '/notes/') + '#quick-revision-50-points">' +
              'Quick revision — 50 points</a><span>the whole age on one screen</span></li>') +
        '</ul>' +
      '</section>' +
      '<section class="cbt-card">' +
        '<h2>Where to go next</h2>' +
        '<ul class="cbt-sug">' +
          (EXAM_MOCK
            ? '<li><a href="' + esc(root.getAttribute('data-exam-home') || '/exams/pgt/up-pgt/') + '">' +
              esc(root.getAttribute('data-exam-home-label') || 'UP PGT English preparation') + '</a><span>Browse study resources</span></li>'
            : '<li><a href="' + esc(paper.notes || '/notes/') + '">' +
              esc(paper.ageName || 'This age') + ' — the full notes</a><span>the reading behind this age</span></li>') +
          '<li><a href="' + esc(root.getAttribute('data-back') || '/quizzes/mcq/') + '">' +
            (EXAM_MOCK ? esc(root.getAttribute('data-exam-index-label') || 'UP PGT Mock Tests') + '</a><span>' + (PYQ ? 'Browse the papers' : EXAM_DAY ? 'Browse the practice days' : MCQEXAM ? 'Browse the MCQ sets' : 'Browse the mock tests') : 'More sets in ' + esc(paper.ageName || 'this age') + '</a><span>Browse the sets') + '</span></li>' +
          '<li><a href="/quizzes/mcq/">Every age</a><span>Old English to the present day</span></li>' +
        '</ul>' +
      '</section>' +
    '</div>';
  }

  /* ---------------------------------------------------------
     11. Roz ki laga-taar — abhi band

     Ye sach me kaam tabhi karega jab khaata hoga: ek hi browser ki
     ginti phone aur laptop ke beech toot jati hai. Isliye yahan koi
     ginti dikhane ke bajay saaf likha hai ke ye kiske saath aayega.
     --------------------------------------------------------- */
  function streakStrip() {
    var days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    return '<section class="cbt-card cbt-streak" aria-label="Daily streak, locked">' +
      '<div class="cbt-streakhead">' +
        '<h2>' + lockIcon() + 'Your daily streak</h2>' +
        '<a class="cbt-streaklink" href="/dashboard/" data-auth-in hidden>Open your dashboard</a>' +
        '<a class="cbt-streaklink" href="/login/" data-auth-out>Create a free account</a>' +
      '</div>' +
      '<div class="cbt-streakrow">' +
        '<div class="cbt-streaknum"><b>—</b><span>Days in a row</span></div>' +
        '<div class="cbt-streaknum"><b>—</b><span>Days this week</span></div>' +
        '<div class="cbt-streakweek" aria-hidden="true">' +
          days.map(function (d) { return '<i>' + d + '</i>'; }).join('') +
        '</div>' +
        '<div class="cbt-streaknum"><b>—</b><span>Level across all ages</span></div>' +
      '</div>' +
    '</section>';
  }

  /* ---------------------------------------------------------
     Result messages follow the existing score bands and use the net score
     percentage when negative marking is enabled.
     --------------------------------------------------------- */
  function grade(pc) {
    if (pc >= 90) return { cls: 'b5', art: 'trophy', name: 'Outstanding work',
      line: 'Keep what you learned fresh with a short practice session, then move on to a new set.' };
    if (pc >= 75) return { cls: 'b4', art: 'trophy', name: 'Strong performance',
      line: 'Review any questions you missed, then try another set to build on your score.' };
    if (pc >= 50) return { cls: 'b3', art: 'progress', name: 'Good progress',
      line: 'Review the questions you missed and practise the topic you found hardest.' };
    if (pc >= 30) return { cls: 'b2', art: 'book', name: 'Keep practising',
      line: 'Pick one topic you found difficult, review it, then try questions on that topic again.' };
    return { cls: 'b1', art: 'book', name: 'Build your foundation',
      line: 'Start with a few questions. Read the explanations, then try a short practice set.' };
  }

  function resultLabel(grade) {
    if (!EXAM_MOCK) return grade.name;
    return PYQ ? 'Paper complete' : testName() + ' complete';
  }

  /* ---------------------------------------------------------
     Raftaar
     Asli exam me waqt hi haraata hai, isliye wo dikhana zaroori
     hai. Sab kuch us attempt ke apne hisaab se nikla hai.
     --------------------------------------------------------- */
  function clock(sec) {
    var m = Math.floor(sec / 60), r = sec % 60;
    return m ? m + ' min ' + (r ? r + ' sec' : '') : sec + ' sec';
  }

  function pace() {
    var used = (st.startedAt && st.endedAt)
      ? Math.max(1, Math.round((st.endedAt - st.startedAt) / 1000)) : 0;
    if (!used) return '';   /* purane attempt me ye hisaab nahi tha */

    var allowed = st.endsAt && st.startedAt
      ? Math.round((st.endsAt - st.startedAt) / 1000) : 0;
    var each = Math.max(1, Math.round(used / Q.length));

    /* Sabse lamba sawal — par tabhi dikhao jab wo sach me alag se bada ho */
    var worst = -1, worstSec = 0;
    Object.keys(st.spent || {}).forEach(function (i) {
      if (st.spent[i] > worstSec) { worstSec = st.spent[i]; worst = +i; }
    });
    /* Teesra khana: koi ek sawal sach me bhaari pada ho to wo dikhao.
       Warna ghadi par kitna bacha tha — wo khud ek kaam ki baat hai, aur
       doosre khane ki nakal nahi hoti. */
    var left = allowed ? Math.max(0, allowed - used) : 0;
    var slow = (worst >= 0 && worstSec >= Math.max(20, each * 2))
      ? '<div><span>Longest on one</span><b>' + clock(worstSec) +
        '</b><em>Question ' + (worst + 1) + '</em></div>'
      : '<div><span>Clock left</span><b>' + (left ? clock(left) : 'None') +
        '</b><em>' + (left ? 'still to spare' : 'you used every minute') + '</em></div>';

    return '<section class="cbt-pace" aria-label="How the time went">' +
      '<div><span>Time used</span><b>' + clock(used) + '</b>' +
        (allowed ? '<em>of ' + clock(allowed) + ' allowed</em>' : '') + '</div>' +
      '<div><span>Per question</span><b>' + each + ' sec</b><em>on average</em></div>' +
      slow +
      '</section>';
  }

  /* ---------------------------------------------------------
     Pichhle attempt
     Alag chabhi me (akqh:, akq: nahi), taaki hub ki ginti par
     koi asar na pade. Sirf is browser me, aakhri dus attempt.
     --------------------------------------------------------- */
  function history(right) {
    if (restored) return { banner: '', chart: '' };
    /* Sirf-galat wali dobara-koshish set ki history me nahi jati: uska
       total alag hota hai (4 me se 4), aur wo poore paper ke 38 me se 50
       ke saath ek hi chart me rakhna galat tasveer deta hai. */
    if (key.indexOf('akqx:') === 0 || CUSTOM) return { banner: '', chart: '' };

    /* Easy aur Medium ke score ek chart me milte to "pichhli baar se behtar"
       jhooth bolta. Har level ki apni list, aur rev badalne par nayi. */
    var hkey = localKey('akqh:' + paper.setId + ':' + (paper.level || 'all') + (more ? '+' + more : '') + ':r' + (paper.rev || 1));
    var list = [];
    try { list = JSON.parse(localStorage.getItem(hkey) || '[]'); } catch (e) {}
    if (!Array.isArray(list)) list = [];
    list = list.filter(function (a) {
      return a && Number.isFinite(a.at) && Number.isFinite(a.score) && Number.isFinite(a.total);
    });

    /* Ek hi attempt do baar darj na ho — result page dobara khul sakta hai. */
    var stamp = st.endedAt || Date.now();
    if (!list.some(function (a) { return a.at === stamp; })) {
      list.push({ at: stamp, score: right, total: Q.length });
      list = list.slice(-10);
      try { localStorage.setItem(hkey, JSON.stringify(list)); } catch (e) {}
    }

    if (list.length < 2) return { banner: '', chart: '', entries: list };

    var best = list.reduce(function (a, b) { return b.score > a.score ? b : a; });
    var prev = list[list.length - 2];
    var diff = right - prev.score;

    var move = diff > 0 ? '<b>' + diff + ' better</b> than last time'
      : diff < 0 ? '<b>' + (-diff) + ' fewer</b> than last time'
      : 'the same as last time';

    var banner = '<p class="cbt-best">' +
      '<span>Attempt <b>' + list.length + '</b></span>' +
      '<span>Your best: <b>' + best.score + '/' + best.total + '</b></span>' +
      '<span>' + move + '</span>' +
      '</p>';

    var top = Math.max(1, best.score);
    var chart = '<section class="cbt-hist" aria-label="Your past attempts at this set">' +
      '<h2>Every time you have taken this set</h2>' +
      '<p class="sub">Kept in this browser only. Oldest on the left.</p>' +
      '<div class="cbt-bars">' +
      list.map(function (a, i) {
        var now = i === list.length - 1;
        var isBest = !now && a.score === best.score;
        return '<div class="' + (now ? 'is-now' : isBest ? 'is-best' : '') + '">' +
          '<i style="height:' + Math.max(4, Math.round(a.score / top * 100)) + '%"></i>' +
          '<small>' + a.score + '</small></div>';
      }).join('') +
      '</div></section>';

    return { banner: banner, chart: chart, entries: list };
  }

  /* Salah sirf usi par jo is paper me asal me hua. */
  function advice(right, wrong, skipped, acc) {
    var out = [];
    if (skipped) {
      out.push('You left <b>' + skipped + '</b> unanswered. Nothing is taken away for a wrong guess here, ' +
        'so on a question you half-know it is worth narrowing the options and choosing.');
    }
    if (wrong) {
      out.push('<b>' + wrong + '</b> went the wrong way. Read the reason under each one below &mdash; ' +
        'a wrong answer you understand is worth more than a right one you guessed.');
    }
    if (right + wrong > 0 && acc < 60 && skipped === 0) {
      out.push('You answered everything but got ' + acc + '% of them right. ' +
        'Slowing down on the ones you are unsure of will lift that more than extra speed will.');
    }
    if (st.ranOut) {
      out.push('The clock ran out before you finished. Try ' + (CUSTOM ? 'another test' : 'the same set again') + ' and watch where the ' +
        'time goes &mdash; most of it usually goes on two or three questions.');
    }
    var marked = Object.keys(st.marked).filter(function (i) { return st.pick[i] === undefined; }).length;
    if (marked) {
      out.push('<b>' + marked + '</b> question' + (marked === 1 ? ' you marked for review was' : 's you marked for review were') +
        ' never answered. Marking helps only if you leave time at the end to come back.');
    }
    if (!out.length) {
      out.push('Every question answered, and a clean paper. Come back to ' + thisSet() + ' in a week ' +
        'and see how much has stayed.');
    }
    return '<ul class="cbt-advice"><li>' + out.join('</li><li>') + '</li></ul>';
  }

  /* ---------------------------------------------------------
     Result ka PDF — ek tap me seedha download

     Pehle ye button window.print() chalata tha. Mobile browser me print
     ka dialog khulta hai aur file nahi utarti. Ab PDF yahin banti hai
     (koi library nahi, sirf Helvetica ki saadi PDF) aur <a download> se
     seedha phone me utar jati hai. Kuch bhi fail ho to purana print chalta hai.
     Likha sirf wahi jata hai jo score board par pehle se dikhta hai (rule 2).
     --------------------------------------------------------- */
  function plainText(html) {
    var d = document.createElement('div');
    d.innerHTML = html;
    return d.textContent || '';
  }

  function makeResultPdf(t, questions = Q, attempt = st) {
    var W = 595, H = 842, M = 40;                 // A4 (pt), margin
    var pages = [], ops = [], y = 0;
    var TEAL = [0.03, 0.47, 0.43], RED = [0.725, 0.11, 0.11], GREY = [0.35, 0.35, 0.35],
        INK = [0.07, 0.07, 0.07], SAND = [0.93, 0.91, 0.87];

    /* Text ko PDF ke WinAnsi bytes me badalna; jo akshar nahi milta use '?' */
    var MAP = { 8212: 151, 8211: 150, 8217: 146, 8216: 145, 8220: 147, 8221: 148, 8226: 149, 8722: 45, 8230: 133 };
    function enc(s) {
      var out = '';
      s = String(s);
      for (var i = 0; i < s.length; i++) {
        var c = s.charCodeAt(i);
        if (MAP[c]) c = MAP[c];
        else if (c > 255 || (c < 32 && c !== 10)) c = c === 160 ? 32 : 63;
        var ch = String.fromCharCode(c);
        out += (ch === '(' || ch === ')' || ch === '\\') ? '\\' + ch : ch;
      }
      return out;
    }

    /* Chaudai naapna: canvas me Arial (Helvetica jaisa naap), na mile to andaaza. */
    var ctx = null;
    try { ctx = document.createElement('canvas').getContext('2d'); } catch (e) {}
    function width(s, size, bold) {
      if (ctx) {
        ctx.font = (bold ? 'bold ' : '') + '100px Arial, Helvetica, sans-serif';
        return ctx.measureText(s).width * size / 100;
      }
      return String(s).length * size * (bold ? 0.58 : 0.54);
    }
    function wrap(s, size, bold, maxW) {
      var words = String(s).split(/\s+/), lines = [], cur = '';
      words.forEach(function (w) {
        var tryIt = cur ? cur + ' ' + w : w;
        if (cur && width(tryIt, size, bold) > maxW) { lines.push(cur); cur = w; }
        else cur = tryIt;
      });
      if (cur) lines.push(cur);
      return lines;
    }

    function col(c, stroke) { return c.map(function (n) { return n.toFixed(3); }).join(' ') + (stroke ? ' RG' : ' rg'); }
    function text(x, ty, s, size, bold, c, align, boxW) {
      var w = width(s, size, bold);
      if (align === 'center') x += (boxW - w) / 2;
      else if (align === 'right') x += boxW - w;
      ops.push('BT /' + (bold ? 'F2' : 'F1') + ' ' + size + ' Tf ' + col(c || INK) + ' ' +
        x.toFixed(2) + ' ' + (H - ty).toFixed(2) + ' Td (' + enc(s) + ') Tj ET');
    }
    function rect(x, ry, w, h, fill, stroke) {
      var o = '';
      if (fill) o += col(fill) + ' ';
      if (stroke) o += col(stroke, true) + ' 0.8 w ';
      o += x.toFixed(2) + ' ' + (H - ry - h).toFixed(2) + ' ' + w.toFixed(2) + ' ' + h.toFixed(2) + ' re ' +
        (fill && stroke ? 'B' : fill ? 'f' : 'S');
      ops.push(o);
    }
    function hline(ry, c, lw) {
      ops.push(col(c, true) + ' ' + (lw || 1) + ' w ' + M + ' ' + (H - ry).toFixed(2) + ' m ' + (W - M) + ' ' + (H - ry).toFixed(2) + ' l S');
    }

    function footer(n, total) {
      hline(H - 38, SAND, 0.8);
      text(M, H - 24, 'AK Explained  -  akexplained.com', 8.5, false, GREY);
      text(M, H - 24, 'Page ' + n + ' of ' + total, 8.5, false, GREY, 'right', W - 2 * M);
    }
    function header() {
      text(M, 46, 'AK Explained', 15, true, TEAL);
      text(M, 46, "The Student's Library", 9.5, false, GREY, 'right', W - 2 * M);
      hline(56, INK, 1.5);
      y = 84;
    }
    function newPage() { if (ops.length) pages.push(ops); ops = []; header(); }
    function need(h) { if (y + h > H - 56) newPage(); }

    /* ---- sabse upar ---- */
    newPage();
    text(M, y, 'Your Final Score Board', 22, true, INK);
    y += 22;
    wrap(plainText((paper.ageName ? paper.ageName + ' - ' : '') + testName()), 12, false, W - 2 * M).forEach(function (ln) {
      text(M, y, ln, 12, false, GREY); y += 16;
    });
    var when = '';
    try { when = new Date(attempt.endedAt || Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) {}
    text(M, y, plainText(whoAmI()) + (when ? '  -  ' + when : ''), 10.5, false, GREY);
    y += 26;

    /* ---- score ka dabba ---- */
    var score = t.max ? t.net + '/' + t.max : t.neg ? t.net + '/' + questions.length : t.right + '/' + questions.length;
    rect(M, y, W - 2 * M, 92, [0.96, 0.98, 0.97], TEAL);
    text(M + 18, y + 24, 'YOUR SCORE', 9, true, GREY);
    text(M + 18, y + 66, score, 36, true, TEAL);
    text(M + 24 + width(score, 36, true), y + 66, t.pc + '%', 18, true, INK);
    var gName = webResults() ? webGrade(t.pc).name : resultLabel(grade(t.pc));
    wrap(gName, 13, true, 250).slice(0, 2).forEach(function (ln, i) {
      text(W - M - 18 - 250, y + 38 + i * 17, ln, 13, true, INK, 'right', 250);
    });
    if (t.neg) text(W - M - 18 - 250, y + 76, t.right + ' right, less ' + t.lost + ' for ' + t.wrong + ' wrong at -' + t.neg + ' each', 8.5, false, GREY, 'right', 250);
    y += 92 + 18;

    /* ---- chhe ginti ---- */
    var used = (attempt.startedAt && attempt.endedAt) ? Math.max(1, Math.round((attempt.endedAt - attempt.startedAt) / 1000)) : 0;
    var allowed = (attempt.endsAt && attempt.startedAt) ? Math.round((attempt.endsAt - attempt.startedAt) / 1000) : 0;
    var cells = [
      ['Correct', String(t.right), TEAL],
      ['Incorrect', String(t.wrong), RED],
      ['Unanswered', String(t.skipped), GREY],
      ['Accuracy', t.acc + '%', INK],
      ['Time taken', used ? clock(used) : '-', INK],
      ['Questions', String(questions.length), INK]
    ];
    var cw = (W - 2 * M - 10 * 2) / 3, chh = 52;
    cells.forEach(function (c, i) {
      var cx = M + (i % 3) * (cw + 10), cy = y + Math.floor(i / 3) * (chh + 10);
      rect(cx, cy, cw, chh, [1, 1, 1], SAND);
      text(cx + 12, cy + 19, c[0], 9, false, GREY);
      text(cx + 12, cy + 41, c[1], 17, true, c[2]);
    });
    y += chh * 2 + 10 + 22;
    if (allowed && used) {
      text(M, y, 'Time allowed: ' + clock(allowed).trim() + '.   Level: ' + plainText(levelLabel()) + '.', 9.5, false, GREY);
      y += 30;
    } else y += 8;

    /* ---- sawal-wise patti ---- */
    need(60);
    text(M, y, 'Question-wise summary', 13, true, INK); y += 8;
    hline(y, SAND, 1); y += 18;
    var per = 15, gap = 4, sz = (W - 2 * M - gap * (per - 1)) / per;
    var gridRows = Math.ceil(questions.length / per);
    questions.forEach(function (q, i) {
      var r = Math.floor(i / per);
      if (i % per === 0) need(sz + gap + 4);
      var state = attempt.pick[i] === undefined ? 'skip' : attempt.pick[i] === q.correct_option_id ? 'right' : 'wrong';
      var gx = M + (i % per) * (sz + gap);
      rect(gx, y, sz, sz,
        state === 'right' ? [0.85, 0.93, 0.91] : state === 'wrong' ? [0.97, 0.87, 0.87] : [0.93, 0.91, 0.87],
        state === 'right' ? TEAL : state === 'wrong' ? RED : [0.55, 0.53, 0.48]);
      text(gx, y + sz / 2 + 3, String(i + 1), 8, false, INK, 'center', sz);
      if (i % per === per - 1 || i === questions.length - 1) y += sz + gap;
    });
    y += 16;
    need(24);
    [['Correct', [0.85, 0.93, 0.91], TEAL], ['Incorrect', [0.97, 0.87, 0.87], RED], ['Unanswered', [0.93, 0.91, 0.87], [0.55, 0.53, 0.48]]]
      .forEach(function (k, i) {
        var lx = M + i * 110;
        rect(lx, y - 8, 10, 10, k[1], k[2]);
        text(lx + 15, y, k[0], 9, false, GREY);
      });
    y += 26;

    /* ---- topic ke hisaab se ---- */
    var topics = t.topics.filter(function (o) { return o.name && o.name !== 'other'; });
    if (topics.length > 1) {
      need(60);
      text(M, y, 'Topic-wise result', 13, true, INK); y += 8;
      hline(y, SAND, 1); y += 18;
      topics.forEach(function (o) {
        var lines = wrap(plainText(o.name), 10, false, W - 2 * M - 150);
        var rowH = lines.length * 13 + 8;
        need(rowH);
        lines.forEach(function (ln, i) { text(M, y + i * 13, ln, 10, false, INK); });
        text(W - M - 130, y, o.right + '/' + o.total, 10, false, GREY, 'right', 50);
        text(W - M - 70, y, o.pc + '%', 10, true, o.pc >= 70 ? TEAL : o.pc < 40 ? RED : INK, 'right', 70);
        y += rowH;
      });
    }

    pages.push(ops);
    var total = pages.length;
    pages.forEach(function (p, i) { ops = p; footer(i + 1, total); });

    /* ---- PDF ki file khud jodna ---- */
    var objs = [];
    objs.push('<< /Type /Catalog /Pages 2 0 R >>');
    var kids = pages.map(function (_, i) { return (5 + i * 2) + ' 0 R'; }).join(' ');
    objs.push('<< /Type /Pages /Kids [' + kids + '] /Count ' + total + ' >>');
    objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    pages.forEach(function (p, i) {
      var body = p.join('\n');
      objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + '] ' +
        '/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' + (6 + i * 2) + ' 0 R >>');
      objs.push('<< /Length ' + body.length + ' >>\nstream\n' + body + '\nendstream');
    });
    var out = '%PDF-1.4\n', offs = [];
    objs.forEach(function (o, i) { offs.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
    var xref = out.length;
    out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
    offs.forEach(function (o) { out += ('0000000000' + o).slice(-10) + ' 00000 n \n'; });
    out += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';

    var bytes = new Uint8Array(out.length);
    for (var i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
    return new Blob([bytes], { type: 'application/pdf' });
  }

  function downloadResult(t, questions, attempt) {
    try {
      var blob = makeResultPdf(t, questions, attempt);
      var name = plainText((paper.ageName ? paper.ageName + ' ' : '') + testName())
        .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      var a = document.createElement('a');
      var url = URL.createObjectURL(blob);
      a.href = url;
      a.download = 'ak-explained-' + (name || 'test') + '-result.pdf';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 4000);
    } catch (e) {
      window.print();        // purana raasta, agar PDF bani hi nahi
    }
  }

  /* ---------------------------------------------------------
     Result ke sab button
     --------------------------------------------------------- */
  function wireResult(t) {
    animateResultCharts();
    /* Gol agle frame me bharta hai, warna browser shuruati haalat
       dikhata hi nahi aur animation gayab ho jati hai. */
    var ring = $('.cbt-ring .fill');
    if (ring) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          ring.style.strokeDashoffset = (327 - 327 * t.pc / 100).toFixed(1);
        });
      });
    }

    /* Ginti wali patti se seedha us sawal ke review par, agle page par. */
    var grid = $('.cbt-qgrid');
    if (grid) {
      grid.addEventListener('click', function (e) {
        var cell = e.target.closest('[data-go]');
        if (!cell) return;
        var target = reviewBase() + '#q' + (+cell.getAttribute('data-go') + 1);
        location.href = target;
      });
    }

    var pr = $('#cbtPrint');
    if (pr) pr.addEventListener('click', function () { downloadResult(t); });

    var again = $('#cbtAgain');
    if (again) again.addEventListener('click', retakeResult);
  }

  function retakeResult() {
    if (CUSTOM) {
      location.assign(root.getAttribute('data-new') || root.getAttribute('data-back') || '/quizzes/mcq/');
      return;
    }
    // Keep the paper ID and settings. Only Begin replaces the previous result.
    const url = new URL(restored?.test_url || location.href, location.origin);
    for (const param of ['attempt','account-practice','saved','only','fresh','practice']) url.searchParams.delete(param);
    url.searchParams.set('retake','1');
    location.assign(url.pathname + url.search);
  }

  /* ---------------------------------------------------------
     Review ka apna page

     Score board wahin khatam ho jata hai. Ye page wahi attempt
     padhta hai jo browser me rakha hai, aur saare sawal dikhata hai.
     ?only=wrong ke saath seedha galat waalo par khulta hai.
     --------------------------------------------------------- */
  function showReview() {
    var done = read();
    if (!done || !done.done || !done.pick) {
      root.innerHTML =
        '<div class="cbt-start">' +
          '<h1>Nothing to review yet</h1>' +
          '<p class="lede">This page shows the answers from your last ' + (PYQ ? 'attempt at this paper' : EXAM_DAY ? 'practice day' : EXAM_MOCK ? 'mock test' : CUSTOM ? 'custom test' : 'run at this set') + ', ' +
            'and there is no finished run saved in this browser.</p>' +
          '<p><a class="btn" href="' + esc(CUSTOM ? (root.getAttribute('data-new') || root.getAttribute('data-back') || '/quizzes/mcq/')
                                                 : (root.getAttribute('data-back') || '/quizzes/mcq/')) +
            '">' + (CUSTOM ? 'Build a test' : EXAM_MOCK ? 'Take the test first' : 'Take the set first') + '</a></p>' +
        '</div>';
      return;
    }

    st = done;
    more = st.more || '';
    Q = restored ? savedQuestions(st) : CUSTOM ? questionsOfRecord(st) : questionsFor(st.count || paper.questions.length, more);
    if (restored && !Q.length) { savedUnavailable('This paper has changed since you took the test. Its saved answers cannot be matched to the current questions.'); return; }

    var right = 0, wrong = 0, skipped = 0;
    Q.forEach(function (q, i) {
      if (st.pick[i] === undefined) skipped++;
      else if (st.pick[i] === q.correct_option_id) right++;
      else wrong++;
    });

    var want = new URLSearchParams(location.search).get('only') === 'wrong' ? 'wrong' : 'all';
    setHead(want === 'wrong' ? 'The ones you got wrong' : 'Review your answers',
      (paper.ageName || '') + ' — ' + testName(),
      want === 'wrong'
        ? 'Only the questions that went the wrong way, with the reason behind each right answer.'
        : 'Every question from ' + thisSet() + ', with your answer beside the right one.');

    var t = tally();
    var isTwa = document.documentElement.classList.contains('ak-android') && window.innerWidth <= 1023;
    var used = (st.startedAt && st.endedAt)
      ? Math.max(1, Math.round((st.endedAt - st.startedAt) / 1000)) : 0;
    var cm = Math.floor(used / 60), cr = used % 60;
    var shortTime = used ? (cm ? cm + 'm ' + cr + 's' : cr + 's') : '';
    var revKicker = (!PYQ && !MCQEXAM && !EXAM_DAY && !EXAM_MOCK && !CUSTOM && paper.setNumber)
      ? ('SCOREBOARD - SET ' + paper.setNumber)
      : ('SCOREBOARD - ' + testName().toUpperCase());
    var revBackUrl = restored ? window.akSavedResult.link(restored.test_url, restored.state)
      : (root.getAttribute('data-back') || '/quizzes/mcq/');

    root.innerHTML =
      (isTwa
        ? '<div class="cbt-revtop is-twa">' +
            '<p class="cbt-revkicker">' + esc(revKicker) + '</p>' +
            '<p class="cbt-revscore"><b>' + (t.neg ? t.net : right) + ' / ' + Q.length +
              ' <span class="cbt-revpct">(' + t.pc + '%)</span></b>' +
              '<span>' + (shortTime ? 'Time: ' + shortTime + ' · ' : '') +
                'Right: ' + right + ' · Wrong: ' + wrong + ' · Skipped: ' + skipped + '</span></p>' +
            '<div class="cbt-revacts">' +
              (wrong
                ? '<button type="button" class="cbt-btn is-lead" id="cbtCards">Retry Wrong (' + wrong + ')</button>'
                : '<a class="cbt-btn is-lead" href="' + esc(revBackUrl) + '">Score board</a>') +
              '<button type="button" class="cbt-btn" id="cbtRevPdf">Download PDF</button>' +
            '</div>' +
          '</div>'
        : '<div class="cbt-revtop">' +
            '<p class="cbt-revscore"><b>' + right + '/' + Q.length + '</b>' +
              '<span>' + right + ' right · ' + wrong + ' wrong · ' + skipped + ' unanswered</span></p>' +
            '<div class="cbt-revacts">' +
              (wrong ? '<button type="button" class="cbt-btn is-lead" id="cbtCards">Take them one at a time</button>' : '') +
              '<a class="cbt-btn" href="' + esc(revBackUrl) + '">Back to the score board</a>' +
            '</div>' +
          '</div>') +

      '<div class="cbt-filters" role="group" aria-label="Which questions to show">' +
        '<button type="button" class="cbt-filter" data-show="all" aria-pressed="' +
          (want === 'all') + '">All ' + Q.length + '</button>' +
        '<button type="button" class="cbt-filter" data-show="wrong" aria-pressed="' +
          (want === 'wrong') + '">Incorrect ' + wrong + '</button>' +
        '<button type="button" class="cbt-filter" data-show="skip" aria-pressed="false">' +
          'Unanswered ' + skipped + '</button>' +
        '<button type="button" class="cbt-filter" data-show="right" aria-pressed="false">' +
          'Correct ' + right + '</button>' +
      '</div>' +

      '<div id="cbtReview">' + Q.map(card).join('') + '</div>';

    function apply(show) {
      $$('.cbt-filter').forEach(function (o) {
        o.setAttribute('aria-pressed', o.getAttribute('data-show') === show ? 'true' : 'false');
      });
      $$('#cbtReview .cbt-review').forEach(function (c) {
        c.classList.toggle('is-hidden', show !== 'all' && c.getAttribute('data-state') !== show);
      });
    }

    $$('.cbt-filter').forEach(function (b) {
      b.addEventListener('click', function () { apply(b.getAttribute('data-show')); });
    });
    apply(want);

    var cards = $('#cbtCards');
    if (cards) {
      var wrongIdx = Q.map(function (q, i) { return i; }).filter(function (i) {
        return st.pick[i] !== undefined && st.pick[i] !== Q[i].correct_option_id;
      });
      cards.addEventListener('click', function () { flashcards(wrongIdx); });
    }

    var revPdf = $('#cbtRevPdf');
    if (revPdf) revPdf.addEventListener('click', function () { downloadResult(t); });

    /* Score board ki ginti se seedha #q17 par aaye hain to wahin le jao. */
    var m = /^#q(\d+)$/.exec(location.hash);
    if (m) {
      var el = $$('#cbtReview .cbt-review')[+m[1] - 1];
      if (el) {
        el.scrollIntoView({ block: 'center' });
        el.classList.add('is-lit');
      }
    }
  }

  /* ---------------------------------------------------------
     Galat jawaabon ko ek-ek karke dekhna

     Pehle sirf sawal dikhta hai, taaki dimag use dobara uthane ki
     koshish kare. Khud khol kar hi jawab aata hai — padh lene se
     yaad nahi hota, yaad karne ki koshish se hota hai.
     --------------------------------------------------------- */
  function flashcards(list) {
    var back = root.innerHTML;    /* result waapas lane ke liye */
    var at = 0, shown = false;

    function draw(stay) {
      var i = list[at], q = Q[i];
      root.innerHTML =
        '<div class="cbt-fc">' +
          '<div class="cbt-fctop">' +
            '<p>Wrong answer <b>' + (at + 1) + '</b> of <b>' + list.length + '</b></p>' +
            '<button type="button" class="cbt-btn" id="fcBack">Back to the result</button>' +
          '</div>' +
          '<div class="cbt-fccard">' +
            '<p class="cbt-qnum">Question ' + (i + 1) +
              (q.topic && paper.topics ? ' · ' + esc(paper.topics[q.topic] || '') : '') + '</p>' +
            passageHtml(q) +
            '<p class="cbt-fcq">' + questionHtml(q) + '</p>' + noteHtml(q) +
            (shown
              ? '<div class="cbt-fcans">' +
                  '<p class="cbt-fcrow is-right"><span class="key">' +
                    LETTERS[q.correct_option_id] + '</span>' +
                    optionHtml(q,q.correct_option_id) +
                    '<span class="note">The answer</span></p>' +
                  (st.pick[i] !== undefined && st.pick[i] !== q.correct_option_id
                    ? '<p class="cbt-fcrow is-yours"><span class="key">' + LETTERS[st.pick[i]] +
                      '</span>' + optionHtml(q,st.pick[i]) + '<span class="note">You chose</span></p>'
                    : '') +
                  (q.explanation ? '<p class="cbt-why"><b>Why:</b> ' + esc(q.explanation) + '</p>' : '') +
                  (q.read ? '<p class="cbt-read"><a href="' + esc(paper.notes || '/notes/') + '#' +
                    esc(q.read) + '">Read this part of the notes →</a></p>' : '') +
                '</div>'
              : '<button type="button" class="cbt-begin" id="fcShow">Show the answer</button>') +
          '</div>' +
          '<div class="cbt-fcnav">' +
            '<button type="button" class="cbt-btn" id="fcPrev"' + (at === 0 ? ' disabled' : '') + '>&larr; Previous</button>' +
            '<span class="cbt-fcdots">' + list.map(function (_, k) {
              return '<i class="' + (k === at ? 'is-here' : k < at ? 'is-done' : '') + '"></i>'; }).join('') + '</span>' +
            '<button type="button" class="cbt-btn is-lead" id="fcNext">' +
              (at === list.length - 1 ? 'Finish' : 'Next &rarr;') + '</button>' +
          '</div>' +
        '</div>';

      var show = $('#fcShow');
      if (show) show.addEventListener('click', function () { shown = true; draw(true); });
      $('#fcPrev').addEventListener('click', function () { if (at > 0) { at--; shown = false; draw(); } });
      $('#fcNext').addEventListener('click', function () {
        if (at < list.length - 1) { at++; shown = false; draw(); } else leave();
      });
      $('#fcBack').addEventListener('click', leave);
      /* Showing the answer keeps the page where it is; a new card starts at the top. */
      if (!stay) window.scrollTo(0, 0);
    }

    function leave() {
      root.innerHTML = back;
      /* Score board par ring aur ginti dobara jodni padti hai; review
         page par wo hai hi nahi, isliye wahan page naye sire se bana lo. */
      if (root.getAttribute('data-mode') === 'review') showReview();
      else wireResult(tally());
      window.scrollTo(0, 0);
    }

    draw();
  }

  function card(q, i) {
    var picked = st.pick[i];
    var state = picked === undefined ? 'skip'
      : picked === q.correct_option_id ? 'right' : 'wrong';
    var tag = state === 'right' ? '<span class="cbt-tag ok">Right</span>'
      : state === 'wrong' ? '<span class="cbt-tag no">Wrong</span>'
      : '<span class="cbt-tag is-skip">Not answered</span>';

    var opts = q.options.map(function (o, k) {
      var isRight = k === q.correct_option_id;
      var isYours = k === picked;
      var note = isRight && isYours ? 'Your answer &middot; correct'
        : isRight ? 'Correct answer'
        : isYours ? 'Your answer' : '';
      return '<div class="cbt-ropt' + (isRight ? ' is-right' : isYours ? ' is-yours' : '') + '">' +
        '<span class="key" aria-hidden="true">' + LETTERS[k] + '</span>' +
        '<span>' + optionHtml(q,k) + '</span>' +
        (note ? '<span class="note">' + note + '</span>' : '') +
        '</div>';
    }).join('');

    return '<article class="cbt-review" id="q' + (i + 1) + '" data-state="' + state + '">' +
      '<div class="cbt-rtop"><span class="cbt-qnum">Question ' + (i + 1) + '</span>' + tag +
        (q.topic && paper.topics ? '<span class="cbt-rtopic">' +
          esc(paper.topics[q.topic] || '') + '</span>' : '') + '</div>' +
      passageHtml(q) +
      '<p class="cbt-rq">' + questionHtml(q) + '</p>' + noteHtml(q) + opts +
      (q.explanation ? '<p class="cbt-why"><b>Why:</b> ' + esc(q.explanation) +
        (q.read ? ' <a href="' + esc(paper.notes || '/notes/') + '#' + esc(q.read) +
          '">Read this part \u2192</a>' : '') + '</p>' : '') +
      '</article>';
  }

  // Phase 5 staged bridge: existing question UI, server-authoritative completion.
  async function adaptivePaperMetadata(sid, lv) {
    // Keep the existing paper-open record for the pass refund rule. Only
    // access metadata is needed here. The server checks entitlement again.
    if (releaseGate && isGated(sid)) await gatedPaper(sid, lv, true);
    var m=await adaptive.sourceMetadata(sid,lv);
    if(!m||m.setId!==sid||m.level!==lv||!Number.isInteger(m.count)||m.count<1||m.count>10000)throw Error('invalid source metadata');
    // Count-only placeholders let existing plan UI compute limits. They never
    // render questions; the immutable resume manifest replaces them on start.
    return {setId:sid,level:lv,setName:($('#cbtTitle')&& !CUSTOM ? $('#cbtTitle').textContent : sid),setNumber:Number(sid.split('-').pop())||1,questions:Array.from({length:m.count},function(){return {};})};
  }
  function adaptiveGroup() { return CUSTOM ? AGE + '-custom' : SET_ID; }
  function adaptiveMessage(message) {
    stopClock(); document.removeEventListener('keydown', keys); closeConfirm();
    root.innerHTML = '<div class="cbt-start"><h1>Account test</h1><p role="status">' + esc(message) + '</p></div>';
  }
  function adaptiveStatus(message, retry) {
    var box = $('#cbtAdaptiveStatus', root);
    if (!box) { box = document.createElement('div'); box.id = 'cbtAdaptiveStatus'; box.className = 'authnotice'; root.appendChild(box); }
    box.replaceChildren();
    var label = document.createElement('span'); label.setAttribute('role', 'status'); label.textContent = message; box.appendChild(label);
    if (retry) { var b = document.createElement('button'); b.type = 'button'; b.className = 'cbt-btn'; b.textContent = retry.label; b.addEventListener('click', retry.run); box.appendChild(b); }
    var layout = $('.cbt-layout', root); if (layout) layout.inert = adaptiveBusy || adaptiveFailed;
  }
  // Dedicated notebook retries return to the notebook, never a generic quiz hub.
  function notebookReturnLink() {
    var back=document.createElement('a');back.className='cbt-btn is-gold';
    back.textContent='Back to Mistake Notebook';
    back.href=root.getAttribute('data-back')||'/dashboard/?view=notebook';
    back.id='cbtNotebookReturn';return back;
  }
  function adaptiveHistoryButton() {
    var button = document.createElement('button'); button.className = 'cbt-btn'; button.type = 'button'; button.textContent = 'My test history';
    button.addEventListener('click', function () { adaptiveHistory(); }); root.appendChild(button);
  }
  async function adaptiveHistory(cursor) {
    if (adaptiveAccountChanged || revisionPending || adaptiveBusy || adaptive.snapshot().pending) return;
    adaptiveBusy = true; stopClock(); document.removeEventListener('keydown', keys);
    try {
      var data = await adaptive.history({limit:20,setId:adaptiveGroup() || null,beforeTime:cursor ? cursor.started_at : null,beforeId:cursor ? cursor.id : null});
      if(adaptiveAccountChanged)return;
      root.innerHTML = '<div class="cbt-start"><h1>My test history</h1><p>Each attempt is kept separately.</p><div id="cbtHistoryList"></div></div>';
      var list = $('#cbtHistoryList',root);
      data.items.forEach(function (item) {
        var row = document.createElement('p'), b = document.createElement('button'); b.type = 'button'; b.className = 'cbt-btn';
        b.textContent = (item.status === 'completed' ? 'View result' : item.status === 'expired' ? 'Close expired test' : 'Continue test') + ' · ' + new Date(item.started_at).toLocaleString();
        b.addEventListener('click', function () { adaptiveOpen(item.id); }); row.appendChild(b); list.appendChild(row);
      });
      if (!data.items.length) list.textContent = 'No saved attempts yet.';
      if (data.next_cursor) { var moreButton = document.createElement('button'); moreButton.textContent = 'Older attempts'; moreButton.className = 'cbt-btn'; moreButton.onclick = function () { adaptiveHistory(data.next_cursor); }; list.appendChild(moreButton); }
      if(ATTEMPT_REVISION||PRIORITY_REVISION||NOTEBOOK_REVISION){var back=document.createElement('a');back.className='cbt-btn';back.textContent=NOTEBOOK_REVISION?'Back to Mistake Notebook':'Back to practice';back.href=root.getAttribute('data-back')||'/quizzes/mcq/';list.appendChild(back);return;}
      var oldButton=document.createElement('button'); oldButton.type='button'; oldButton.className='cbt-btn'; oldButton.textContent='Older saved test summaries'; oldButton.onclick=function(){adaptiveLegacyHistory();}; list.appendChild(oldButton);
      var fresh = document.createElement('a'); fresh.className = 'cbt-btn'; fresh.textContent = 'Start a new test'; var url = new URL(location.href); url.searchParams.delete('attempt'); url.searchParams.delete('saved'); url.searchParams.delete('only'); fresh.href = CUSTOM && !cfgFromUrl() ? (root.getAttribute('data-new') || root.getAttribute('data-back') || '/quizzes/mcq/') : (root.getAttribute('data-mode')==='review' ? (root.getAttribute('data-back') || url.pathname.replace(/review\/$/,'')) : url.pathname) + url.search; list.appendChild(fresh);
    } catch (e) { if(adaptiveAccountChanged)return; adaptiveMessage('Could not load history. Your saved attempts have not been deleted.'); adaptiveHistoryButton(); }
    finally { adaptiveBusy = false; }
  }
  async function adaptiveLegacyHistory(cursor) {
    if(adaptiveBusy||adaptive.snapshot().pending)return;
    adaptiveBusy=true;stopClock();document.removeEventListener('keydown',keys);
    try{
      var data=await adaptive.legacyHistory({limit:20,beforeId:cursor||null,setId:adaptiveGroup()||null});
      root.innerHTML='<div class="cbt-start"><h1>Older saved test summaries</h1><p>These are earlier reported results, not newly verified scores. Missing answers and timing cannot be reconstructed.</p><div id="cbtLegacyList"></div></div>';
      var list=$('#cbtLegacyList',root);
      if(!data.items.length)list.textContent='No earlier test summaries available.';
      data.items.forEach(function(item){
        var row=document.createElement('p');
        row.textContent=(item.completed_at?new Date(item.completed_at).toLocaleString():'Date unavailable')+' · '+(item.correct==null?'Unknown':item.correct)+' correct · '+(item.answered==null?'Unknown':item.answered)+' answered';
        list.appendChild(row);
      });
      var count=document.createElement('p');count.textContent=data.saved_result_evidence_count+' preserved detailed result record(s). Full historical review is not guaranteed.';list.appendChild(count);
      if(data.next_cursor){var b=document.createElement('button');b.className='cbt-btn';b.textContent='Older summaries';b.onclick=function(){adaptiveLegacyHistory(data.next_cursor);};list.appendChild(b);}
      adaptiveHistoryButton();
    }catch(e){adaptiveMessage('Earlier summaries are unavailable. Your saved records have not been deleted.');adaptiveHistoryButton();}
    finally{adaptiveBusy=false;}
  }
  function adaptiveSlots() {
    return Q.map(function (_, i) { return {answer:st.pick[i] === undefined ? 0 : st.pick[i]+1, elapsedMs:st.spent[i] === undefined ? null : Math.min(0xfffffffe,Math.round(st.spent[i]*1000)), marked:!!st.marked[i], seen:!!st.seen[i]}; });
  }
  function adaptiveRestore(data) {
    if (!data || !data.attempt || data.attempt.set_id !== adaptiveGroup() || ((NOTEBOOK_REVISION || ATTEMPT_REVISION || PRIORITY_REVISION) && data.attempt.mode !== 'revision') || !Array.isArray(data.questions) || data.questions.length !== data.slots.length) throw Error('wrong test');
    adaptiveRun=data.attempt; Q=data.questions; adaptiveFailed=false; adaptiveExpired=false;
    if (releaseGate) releaseGate.remember(adaptiveRun.id);
    rememberPaper(adaptiveRun);
    st={correctMilli:data.correct_milli,pick:{},marked:{},seen:{},spent:{},at:0,done:data.status==='completed',count:Q.length,neg:data.wrong_milli/1000,startedAt:Date.parse(adaptiveRun.started_at),endsAt:Date.now()+data.remaining_seconds*1000};
    data.slots.forEach(function (slot,i) { if(slot.answer)st.pick[i]=slot.answer-1; if(slot.marked)st.marked[i]=1; if(slot.seen)st.seen[i]=1; if(slot.elapsedMs!==null)st.spent[i]=slot.elapsedMs/1000; });
    if (!paper) paper={setId:adaptiveRun.set_id,setName:NOTEBOOK_REVISION?'Mistake revision':PRIORITY_REVISION?'Personalised revision':ATTEMPT_REVISION?'Test revision':adaptiveRun.set_id,level:data.level,questions:Q};
    if (st.done) { adaptiveResult(adaptiveRun); return; }
    var position;
    try { position = parseInt(localStorage.getItem('ak:position:' + adaptiveRun.id),10); } catch (_) {}
    var unanswered = data.slots.findIndex(function (slot) { return !slot.answer; });
    st.at = position >= 0 && position < Q.length ? position : Math.max(0, unanswered);
    if (data.status==='expired') { adaptiveExpired=true; adaptiveFinish(true); return; }
    runTest();
  }
  async function adaptiveOpen(id) {
    if (adaptiveBusy) return;
    adaptiveBusy=true;
    try { var data=await adaptive.resume(id); adaptiveBusy=false; if(adaptiveAccountChanged)return; adaptiveRestore(data); }
    catch(e){adaptiveBusy=false; if(adaptiveAccountChanged)return; adaptiveMessage('This attempt could not be opened. Check your account and access.'); adaptiveHistoryButton();}
  }
  // Custom tests share one group per age. Match the exact selection on this
  // device instead of resuming a different combination of sets.
  function customAttemptKey(sig) { return localKey('ak:custom-run:' + sig); }
  async function continueAccountTest(p) {
    if (adaptiveBusy || adaptiveAccountChanged) return;
    adaptiveBusy = true;
    adaptiveMessage('Checking for a saved test…');
    try {
      var customId;
      if (CUSTOM) {
        try { customId = localStorage.getItem(customAttemptKey(cfg.sig)); } catch (_) {}
      }
      var history = await adaptive.history({setId: adaptiveGroup(), limit: 50});
      if (adaptiveAccountChanged) return;
      var active = history.items.find(function (item) {
        return item.mode === 'exam' && item.status === 'in_progress' &&
          item.set_id === adaptiveGroup() && (CUSTOM ? item.id === customId : item.level === paper.level);
      });
      adaptiveBusy = false;
      if (active) { await adaptiveOpen(active.id); return; }
      adaptiveMessage('Starting your test…');
      await adaptiveStart(p);
    } catch (_) {
      adaptiveBusy = false;
      if (adaptiveAccountChanged) return;
      adaptiveMessage('Could not check your saved tests.');
      adaptiveStatus('Check your connection and try again.', {label:'Retry',run:function(){continueAccountTest(p);}});
      adaptiveHistoryButton();
    }
  }
  async function adaptiveStart(p) {
    if (adaptiveBusy) return;
    var n=PLAN_CHOICE?mp.n:p.n, minutes=PLAN_CHOICE?mp.minutes:p.minutes;
    var primary=CUSTOM?cfg.sets:[paper.setId], lv=CUSTOM?cfg.level:paper.level, other=CUSTOM?(n>paper.questions.length?cfg.more:''):(n>paper.questions.length?more:'');
    var sources=primary.map(function(id){return {setId:id,level:lv};});
    if(other)sources=sources.concat(primary.map(function(id){return {setId:id,level:other};}));
    var planBody={action:'startSelection',setId:adaptiveGroup(),level:lv,layout:CUSTOM?'custom':'selected',sources:sources,primaryCount:primary.length,count:n,minutes:minutes,negativeMilli:Math.round(negRate*1000)};
    if (!adaptivePlan) adaptivePlan=Object.assign({requestId:crypto.randomUUID()},planBody);
    // Ambiguous start must retry the exact logical plan, not create a duplicate.
    adaptiveBusy=true;
    var beginButton=$('#cbtBegin');
    if (beginButton) beginButton.disabled=true;
    try {
      var a=await adaptive.start(adaptivePlan);
      if (adaptiveAccountChanged) return;
      adaptiveRun=a;
      window.akMeasure?.('start');
      if (CUSTOM && releaseGate) {
        try { localStorage.setItem(customAttemptKey(cfg.sig),a.id); } catch (_) {}
      }
      if (releaseGate) releaseGate.remember(a.id);
      var data=await adaptive.resume(a.id);
      adaptivePlan=null; adaptiveBusy=false;
      if (!adaptiveAccountChanged) adaptiveRestore(data);
    }
    catch(e){
      adaptiveBusy=false;
      if (adaptiveAccountChanged) return;
      if(e.status===400||e.status===403||e.status===409)adaptivePlan=null;
      if (beginButton) beginButton.disabled=false;
      else adaptiveMessage('Could not open the test.');
      adaptiveStatus('Retry to recover the same request.',beginButton ? null :
        {label:'Retry',run:function(){adaptiveStart(p);}});
      if (!beginButton) adaptiveHistoryButton();
    }
  }
  function adaptiveFailure(e) {
    window.akMeasure?.('save');
    adaptiveBusy=false; adaptiveFailed=true; stopClock();
    if(e.status===401){adaptiveRun=null; Q=[]; st={}; adaptiveMessage('Your account changed. Log in again.'); return;}
    if(e.status===403){adaptiveRun=null; Q=[]; st={}; adaptiveMessage('Access to this test is unavailable.'); adaptiveHistoryButton(); return;}
    if(adaptive.snapshot().pending) adaptiveStatus('Not yet confirmed. Retry the same save.',{label:'Retry save',run:adaptiveRetry});
    else adaptiveStatus('Your saved state may have changed. Reload the last confirmed answers.',{label:'Restore saved progress',run:function(){adaptiveFailed=false;adaptiveOpen(adaptiveRun.id);}});
  }
  async function adaptiveRetry() {
    if(adaptiveBusy)return; adaptiveBusy=true; adaptiveStatus('Retrying…');
    try{var a=await adaptive.retry();adaptiveRun=a;adaptiveBusy=false;adaptiveFailed=false;if(a.completed_at)adaptiveResult(a,true);else if(adaptiveExpired||Date.now()>=st.endsAt)adaptiveFinish(true);else{adaptiveStatus('Saved to your account.');startClock();}}
    catch(e){adaptiveFailure(e);}
  }
  async function adaptiveSave() {
    if (!adaptiveRun || adaptiveBusy || adaptiveFailed || st.done) return;
    if(Date.now()>=st.endsAt){adaptiveFinish(true);return;}
    adaptiveBusy=true;adaptiveStatus('Saving…');
    try{adaptiveRun=await adaptive.save(adaptiveSlots());rememberPaper(adaptiveRun);adaptiveBusy=false;adaptiveStatus('Saved to your account.');if(adaptiveExpired)adaptiveFinish(true);}
    catch(e){adaptiveFailure(e);}
  }
  async function adaptiveFinish(expired) {
    closeConfirm(); stopClock();
    if (expired) {
      adaptiveExpired = true;
      document.querySelector('dialog.study-book[open]')?.close();
    }
    if(adaptiveBusy||adaptiveFailed||!adaptiveRun||st.done)return;
    bank(); arrived=0; adaptiveBusy=true; adaptiveStatus('Submitting…');
    try{var a=expired?await adaptive.finish():await adaptive.save(adaptiveSlots(),{submit:true});adaptiveRun=a;adaptiveBusy=false;window.akMeasure?.('finish');adaptiveResult(a,true);}
    catch(e){adaptiveFailure(e);}
  }
  // Only explicit staging pages expose the new completed-result actions.
  // An uncertain response retains the exact parent/criteria/request UUID.
  function adaptiveClearAccount() {
    adaptiveAccountChanged=true;if(adaptive)adaptive.invalidate();revisionPending=null;adaptivePlan=null;adaptiveRun=null;Q=[];paper=null;st={};adaptiveMessage('Your account changed. Log in again.');
  }
  function adaptiveRevisionActions(a, view) {
    if(!REVISION_UI||!a.completed_at||!['exam','revision'].includes(a.mode)||adaptiveAccountChanged)return;
    var panel=document.createElement('section');panel.className='cbt-start';panel.id='cbtRevisionActions';panel.setAttribute('aria-label','Practise again');
    var title=document.createElement('h2');title.textContent='Practise again';panel.appendChild(title);
    var note=document.createElement('p');note.className='small muted';note.textContent='Revision is separate from your original test score.';panel.appendChild(note);
    var status=document.createElement('p');status.setAttribute('role','status');status.textContent='Checking available questions…';panel.appendChild(status);
    var options=document.createElement('div');options.className='cbt-actions';panel.appendChild(options);
    var historyLink=document.createElement('a');historyLink.className='cbt-btn';historyLink.textContent='View revision history';historyLink.href=releaseGate?'/dashboard/revision/attempt/':'/attempt-revision-test/';panel.appendChild(historyLink);
    if (view) {
      panel = view.querySelector('.practice');
      panel.id = 'cbtRevisionActions';
      options.className = 'practiceBtns';
      panel.querySelector('.practiceBtns').before(status);
      var flash = view.querySelector('#flash');
      flash.parentElement.replaceWith(options);
      options.appendChild(flash);
    } else root.appendChild(panel);
    function active(){return !adaptiveAccountChanged && panel.isConnected && adaptiveRun && adaptiveRun.id===a.id && !adaptive.snapshot().invalidated;}
    function locked(on){
      if (view) {
        view.querySelectorAll('#result > :not(.practice), #flash, #saved').forEach(function(el){el.inert=on;});
      } else root.querySelectorAll('button').forEach(function(b){if(!panel.contains(b))b.disabled=on;});
    }
    function button(label,fn){var b=document.createElement('button');b.type='button';b.className='cbt-btn';b.textContent=label;b.onclick=fn;options.appendChild(b);return b;}
    var data=null;
    function render(){
      options.replaceChildren();
      if(revisionPending){
        button('Retry same request',function(){start(revisionPending.criteria);}).disabled=adaptiveBusy;
        return;
      }
      [['wrong','Practise Wrong Questions'],['unanswered','Practise Unanswered Questions'],['both','Practise Both']].forEach(function(pair){
        var count=data[pair[0]];
        if (ATTEMPT_REVISION && (!count || (pair[0] === 'both' && (!data.wrong || !data.unanswered)))) return;
        var b=button(pair[1]+' ('+count+')',function(){start(pair[0]);});
        b.disabled=adaptiveBusy||count===0||count>data.max_questions;
      });
      if (flash && (!ATTEMPT_REVISION || data.wrong)) options.appendChild(flash);
    }
    async function load(){
      if (ATTEMPT_REVISION && a.correct === a.question_count) {
        status.textContent='All questions correct. Practice complete.';
        options.replaceChildren();
        return;
      }
      status.textContent='Checking available questions…';options.replaceChildren();
      try{data=await adaptive.revisionOptions(a.id);if(!active())return;status.textContent=data.both===0?'No wrong or unanswered questions.':data.both>data.max_questions?'Choose an available revision category. Large revisions are limited.':'Choose questions to practise.';render();}
      catch(e){if(e.status===401){adaptiveClearAccount();return;}if(!active())return;status.textContent=e.status===503?'Revision is unavailable.':e.status===403?'This result is no longer eligible for revision.':'Could not load revision choices.';if(e.status!==503&&e.status!==403)button('Retry loading choices',load);}
    }
    async function start(criteria){
      if(!active()||adaptiveBusy)return;
      if(!revisionPending)revisionPending={attemptId:a.id,criteria:criteria,requestId:crypto.randomUUID()};
      if(revisionPending.attemptId!==a.id||revisionPending.criteria!==criteria)return;
      adaptiveBusy=true;locked(true);render();status.textContent='Starting revision…';
      try{
        var result=await adaptive.startRevision(revisionPending.attemptId,revisionPending.requestId,revisionPending.criteria);
        if(!active())return;
        if(releaseGate)window.akProgress?.link(a.user_id,a,criteria,result);
        revisionPending=null;
        var target=new URL(historyLink.href);target.searchParams.set('attempt',result.id);location.assign(target.pathname+target.search);
      }catch(e){
        if(e.status===401){adaptiveClearAccount();return;}
        if(!active())return;
        if([400,403,409].includes(e.status)){
          revisionPending=null;locked(false);
          status.textContent=e.status===403?'These questions are no longer available.':e.status===409?'The request conflicts with a saved attempt. Open your revision history.':'This revision could not be started.';
        }else status.textContent='Start not confirmed. Retry the same request to avoid a duplicate, or check your revision history.';
      }finally{adaptiveBusy=false;if(active())render();}
    }
    load();
  }
  async function adaptiveImprovementPanel(a) {
    if(!REVISION_UI||a.mode!=='revision'||!a.completed_at||adaptiveAccountChanged||typeof adaptive.revisionImprovement!=='function')return;
    var panel=document.createElement('section');panel.id='cbtImprovement';panel.className='cbt-start';
    var heading=document.createElement('h2');heading.textContent='Your improvement';panel.appendChild(heading);
    var status=document.createElement('p');status.setAttribute('role','status');status.textContent='Checking comparable answers…';panel.appendChild(status);
    root.appendChild(panel);
    try{
      var r=await adaptive.revisionImprovement(a.id);
      if(adaptiveAccountChanged||!panel.isConnected||!adaptiveRun||adaptiveRun.id!==a.id)return;
      if(!r.comparable){status.textContent='No directly comparable original attempt. Your practice result is saved separately.';return;}
      status.textContent=r.before_correct+' / '+r.matched_questions+' before · '+r.after_correct+' / '+r.matched_questions+' after (+'+r.accuracy_gain_pp+' percentage points).';
      var detail=document.createElement('p');detail.textContent=r.corrected_wrong+' mistakes corrected · '+r.corrected_previous_skips+' previously unanswered corrected · '+r.remaining_wrong+' still wrong · '+r.remaining_unanswered+' still unanswered.';panel.appendChild(detail);
      var note=document.createElement('p');note.className='small muted';note.textContent='Same questions only; not a change in your overall exam score or rank.';panel.appendChild(note);
    }catch(e){if(e.status===401){adaptiveClearAccount();return;}if(!adaptiveAccountChanged&&panel.isConnected)status.textContent='Improvement comparison is unavailable. Your result remains saved.';}
  }
  // Only the completed attempt's authorised review may supply answer keys.
  async function completedQuestions(a) {
    var rows = await adaptive.review(a.id);
    if (!Array.isArray(rows) || rows.length !== a.question_count) throw Error('Incomplete review');
    return rows.map(function (row, i) {
      var body = row.body;
      if (!Array.isArray(body?.options) || !Number.isInteger(row.correct_slot) ||
          row.correct_slot < 1 || row.correct_slot > body.options.length ||
          (Q[i]?.id && row.stable_id !== Q[i].id)) throw Error('Invalid review');
      return Object.assign({}, Q[i], body, {id:row.stable_id, correct_option_id:row.correct_slot-1});
    });
  }

  function retakeAccountTest() {
    var url = new URL(location.href);
    ['attempt','account-practice','saved','only','fresh'].forEach(function(k){url.searchParams.delete(k);});
    url.searchParams.set('retake','1');
    location.assign(CUSTOM && !cfgFromUrl() ? root.getAttribute('data-new') || root.getAttribute('data-back') : url.pathname + url.search);
  }

  function showAccountResult(a, fresh, detailed) {
    var max = a.question_count * st.correctMilli / 1000;
    if (!(max > 0) || !a.completed_at || a.score_milli == null) return false;
    var net = a.score_milli / 1000;
    var revision = a.mode === 'revision';
    var summary = {
      net: net, pc: +(net * 100 / max).toFixed(2), answered: a.answered, right: a.correct,
      skipped: a.question_count - a.answered, wrong: a.answered - a.correct,
      acc: a.answered ? Math.round(a.correct * 100 / a.answered) : 0
    };
    var state = Object.assign({}, st, {ranOut: adaptiveExpired, endedAt: Date.parse(a.completed_at), endsAt: Date.parse(a.deadline) || st.endsAt});
    if (detailed) {
      st.endedAt = state.endedAt;
      st.endsAt = state.endsAt;
      summary.max = max;
      summary.topics = tally().topics;
      if (max === Q.length && st.neg) {
        summary.neg = st.neg;
        summary.lost = +(summary.wrong * st.neg).toFixed(2);
      }
    }
    var review = $('#cbtAdaptiveReview', root);
    if (!mountResult({
      account: true, title: revision ? 'Revision result' : 'Test result', fresh: fresh,
      st: state, Q: Q, paper: paper, max: max, t: summary,
      notebookReturn: NOTEBOOK_REVISION, detailed: detailed,
      passage: passageHtml, note: noteHtml, past: {banner:''},
      practiceRound: ATTEMPT_REVISION,
      suggestions: detailed && !revision ? suggestRow(summary) : '',
      retry: retakeAccountTest, history: function(){ adaptiveHistory(); },
      pdf: function(){ downloadResult(summary); },
      review: function () { review.click(); }
    })) return false;
    // Keep the existing lock, account checks and review handler on the original button.
    review.hidden = true;
    root.appendChild(review);
    return true;
  }

  function rememberPaper(a) {
    if(releaseGate && !adaptiveAccountChanged)window.akProgress?.remember(a);
  }
  async function adaptiveResult(a, fresh) {
    if(adaptiveAccountChanged)return;
    rememberPaper(a);
    try { localStorage.removeItem('ak:position:' + a.id); } catch (_) {}
    stopClock(); document.removeEventListener('keydown',keys); st.done=true; adaptiveRun=a;
    st.pick={}; for(var i=0;i<a.answers.length;i++)if(a.answers[i]!=='0')st.pick[i]=Number(a.answers[i])-1;
    var detailed = false;
    if ((a.mode === 'exam' || ATTEMPT_REVISION) && a.completed_at && webResults() && releaseGate) {
      adaptiveMessage('Result saved. Loading your question summary…');
      try {
        var questions = await completedQuestions(a);
        if (adaptiveAccountChanged || adaptiveRun !== a) return;
        var correct = questions.filter(function(q,i){return st.pick[i] === q.correct_option_id;}).length;
        if (correct === a.correct && Object.keys(st.pick).length === a.answered) {
          Q = questions;
          detailed = true;
        }
      } catch (err) {
        if (err.status === 401) { adaptiveClearAccount(); return; }
        // Keep the confirmed score visible even when review access has expired.
      }
      if (adaptiveAccountChanged || adaptiveRun !== a) return;
      var band = document.querySelector('.pagehead');
      if (band) band.style.display = 'none';
    }
    root.innerHTML='<div class="cbt-start"><h1>'+ (a.mode==='revision'?'Your Revision Score Board':'Your Final Score Board') +'</h1><p role="status">Result saved to your account.</p><p><b>'+esc(a.score_milli/1000)+'</b> marks · '+esc(a.correct)+' correct · '+esc(a.answered)+' answered</p><button class="cbt-btn" type="button" id="cbtAdaptiveReview">Review answers</button></div>';
    if(NOTEBOOK_REVISION)root.querySelector('.cbt-start').insertBefore(notebookReturnLink(),$('#cbtAdaptiveReview'));
    $('#cbtAdaptiveReview').onclick=async function(){if(adaptiveBusy||revisionPending||adaptiveAccountChanged)return;adaptiveBusy=true;try{var rows=await adaptive.review(a.id);if(adaptiveAccountChanged)return;if(!Array.isArray(rows)||rows.length!==a.question_count)throw Error('invalid review');Q=rows.map(function(x){return Object.assign({},x.body,{id:x.stable_id,correct_option_id:x.correct_slot-1});});root.innerHTML='<div class="cbt-start"><h1>Review your answers</h1></div><div id="cbtReview">'+Q.map(card).join('')+'</div>';if(NOTEBOOK_REVISION)root.querySelector('.cbt-start').appendChild(notebookReturnLink());adaptiveHistoryButton();}catch(e){if(!adaptiveAccountChanged){adaptiveMessage('Review is unavailable. Your result remains saved.');if(NOTEBOOK_REVISION)root.querySelector('.cbt-start').appendChild(notebookReturnLink());adaptiveHistoryButton();}}finally{adaptiveBusy=false;}};
    var enhanced = webResults() && showAccountResult(a, fresh, detailed);
    if (enhanced && fresh) window.scrollTo(0, 0);
    var view = enhanced && detailed && root.querySelector('.ak-result-view').shadowRoot;
    if (!view) adaptiveHistoryButton();
    adaptiveRevisionActions(a, view);
    if (!ATTEMPT_REVISION || !view) adaptiveImprovementPanel(a);
    if (root.hasAttribute('data-adaptive-ranking-staging') && window.akRankingStaging && window.akRankingStaging.enabled === true && a.mode==='exam') {
      var holder=document.createElement('div');holder.innerHTML=boardCard();root.appendChild(holder);
      adaptive.rankingPreview().then(function (r) {
        if (adaptiveAccountChanged || !holder.isConnected || adaptiveRun.id!==a.id) return;
        paintBoard(holder,r);
        var note=holder.querySelector('#cbtBoardSub');
        if(note)note.textContent='Ranked by unique correct answers: frozen historical claims and latest certified exam or Daily answers. Revision does not count.';
      }).catch(function(e){if(e.status===401&&!adaptiveAccountChanged)adaptiveClearAccount();});
    }
  }

  /* --------------------------------------------------------- */
  function save() {
    if (adaptive) { adaptiveSave(); return; }
    if (restored) return;
    st.setId = paper.setId;
    st.count = Q.length;
    st.level = paper.level;
    st.rev = paper.rev;
    st.more = more;
    try {
      // Another tab may have submitted, retaken or advanced this test since
      // our last read. Never put an older snapshot back over its result.
      const storageKey = localKey(key);
      if (localStorage.getItem(storageKey) !== lastLocal) {
        stopClock();
        document.removeEventListener('keydown', keys);
        location.reload();
        return false;
      }
      const next = JSON.stringify(st);
      localStorage.setItem(storageKey, next);
      lastLocal = next;
    } catch (e) { /* Private browsing can still run the test in memory. */ }
  }

  /* Ye attempt isi file ka hai? Level aur rev dono milne chahiye. Purane
     attempt (jab sawal kuch aur the) me ye nahi hote, isliye wo bekar. */
  function validFor(d) {
    if (!d || typeof d !== 'object') return false;
    if (paper && paper.rev != null && d.rev !== paper.rev) return false;
    if (paper && paper.level && d.level !== paper.level) return false;
    return true;
  }

  function read() {
    if (restored) return validFor(restored.state) ? JSON.parse(JSON.stringify(restored.state)) : null;
    try {
      var raw = localStorage.getItem(localKey(key));
      lastLocal = raw;
      var d = raw ? JSON.parse(raw) : null;
      if (!validFor(d)) return null;
      d.pick = d.pick || {}; d.marked = d.marked || {}; d.seen = d.seen || {}; d.spent = d.spent || {};
      return d;
    } catch (e) { return null; }
  }

  /* Jis page par data-catalog-check nahi, wo seedha load() — purana vyavhaar bilkul waisa hi.
     Jis par hai (self-serve publish wale mock-test routes), pehle catalog dekho. */
  function boot() {
    // Signed-in metadata already enforces canonical live source and entitlement.
    // Do not let the legacy public catalogue block or override that decision.
    if (adaptive) { load(); return; }
    var want = root.getAttribute('data-catalog-check');
    if (!want) { load(); return; }
    catalogLookup(want).then(function (r) {
      if (!r.checked) { load(); return; }     /* check na ho paya — fail-open */
      if (!r.row) { notOpenYet(); return; }    /* checked, live nahi — not open yet */
      applyCatalogMeta(r.row);
      load();
    }).catch(function () { load(); });
  }

  // A normal bookmark has no attempt ID. Reuse the owner's existing attempt
  // link so the server still validates access, answers and the deadline.
  async function resumeFromTestLink(storageKey) {
    const url = new URL(location.href);
    const progress = window.akProgress;
    if (!storageKey || !progress ||
        !(window.akOfferAccountPractice || window.akAdaptiveRelease) ||
        NOTEBOOK_REVISION || ATTEMPT_REVISION || PRIORITY_REVISION ||
        root.dataset.mode === 'review' || url.hash.startsWith('#launch-') ||
        ['attempt','saved','only','fresh','retake','practice'].some(k => url.searchParams.has(k))) return false;
    const local = progress.read(storageKey);
    if (local && !local.done) return false;
    try {
      const auth = await whenAuth();
      if (!auth?.configured) return false;
      const session = await auth.session();
      if (!session?.user?.id || session.user.is_anonymous) return false;
      const saved = progress.read(progress.paperKey(session.user.id, adaptiveGroup()));
      if (saved?.status !== 'in_progress' || !saved.id ||
          Date.parse(saved.started_at) < local?.startedAt) return false;
      const selection = CUSTOM && cfgFromUrl();
      if (selection && localStorage.getItem(customAttemptKey(selection.sig)) !== saved.id) return false;
      url.searchParams.set('account-practice', '1');
      url.searchParams.set('attempt', saved.id);
      location.replace(url.href);
      return true;
    } catch (_) { return false; }
  }

  async function startEngine() {
    localKey = root.hasAttribute('data-adaptive-staging') ? key => key : await window.akProgress.scope;
    var storageKey = CUSTOM ? 'akq:' + AGE + '-custom:v1' : SET_ID && 'akq:' + SET_ID + ':v1';
    if (storageKey) storageKey = localKey(storageKey);
    if (await resumeFromTestLink(storageKey)) return;
    releaseGate = window.akAdaptiveRelease?.(storageKey, adaptiveClearAccount) || null;
    var gate = releaseGate || window.akAdaptiveStaging;
    // Account switch invalidates every explicitly staged CBT, including result actions.
    if(root.hasAttribute('data-adaptive-staging'))root.addEventListener('notebook-account-change',adaptiveClearAccount);
    // Dedicated revision routes must never fall through to legacy mode.
    if (releaseGate) REVISION_UI = true;
    if (NOTEBOOK_REVISION || ATTEMPT_REVISION || PRIORITY_REVISION) {
      if ((!releaseGate && !root.hasAttribute('data-adaptive-staging')) || !gate || gate.enabled !== true) {
        adaptiveMessage(NOTEBOOK_REVISION?'Mistake Notebook is unavailable.':'Revision is unavailable.'); return;
      }
      try {
        adaptive = await gate.createClient();
        if(adaptiveAccountChanged){if(adaptive)adaptive.invalidate();return;}
        var retryId = new URLSearchParams(location.search).get('attempt');
        if (!adaptive || adaptive.snapshot().invalidated) { adaptiveMessage(NOTEBOOK_REVISION?'Log in and start a revision from your Mistake Notebook.':'Log in to open your revision.'); return; }
        if(!retryId){if(releaseGate||ATTEMPT_REVISION||PRIORITY_REVISION){await adaptiveHistory();return;}adaptiveMessage('Log in and start a revision from your Mistake Notebook.');return;}
        await adaptiveOpen(retryId); return;
      } catch(e) {
        if (!adaptiveAccountChanged) adaptiveMessage('Could not open this revision. Check your login and try again.');
        return;
      }
    }
    if ((releaseGate || root.hasAttribute('data-adaptive-staging')) && gate && gate.enabled === true) {
      try {
        adaptive = await gate.createClient();
        if(adaptiveAccountChanged){if(adaptive)adaptive.invalidate();return;}
        if (adaptive) {
          if (savedToken) { adaptiveMessage('Legacy results remain separate from account history.'); adaptiveHistoryButton(); return; }
          if (root.getAttribute('data-mode') === 'review' || new URLSearchParams(location.search).has('attempt')) {
            var aid = new URLSearchParams(location.search).get('attempt');
            if (aid) await adaptiveOpen(aid); else await adaptiveHistory();
            return;
          }
          if (CUSTOM && !cfgFromUrl()) { await adaptiveHistory(); return; }
        }
      } catch (e) { adaptiveMessage('Could not open account recovery. Please reload and try again.'); return; }
    }
    if (savedToken) {
      root.innerHTML = '<p role="status">Loading your full result…</p>';
      try {
        restored = await window.akSavedResult.latest();
        if (!restored || String(restored.ended_at) !== savedToken) {
          savedUnavailable('Only your latest saved test is available. Open Last Result on your dashboard.'); return;
        }
        var expected = root.getAttribute('data-mode') === 'review' ? restored.review_url : restored.test_url;
        if (new URL(expected, location.origin).pathname !== location.pathname || restored.state.setId !== (CUSTOM ? AGE + '-custom' : SET_ID)) {
          savedUnavailable('This is not the page for your latest test. Open Last Result on your dashboard.'); return;
        }
        window.akAuth.client.auth.onAuthStateChange(function (event, session) {
          if (!session || session.user.id !== restored.user_id) {
            root.innerHTML = '';
            location.replace('/dashboard/last-result/');
          }
        });
      } catch (e) {
        savedUnavailable('We could not load your saved test. Check your login and connection, then try again.'); return;
      }
    }
    boot();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startEngine);
  } else {
    startEngine();
  }
})();
