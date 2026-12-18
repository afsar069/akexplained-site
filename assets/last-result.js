/* Open the original full result; summaries remain for tests predating full saves. */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var notice = document.getElementById('resultNotice');
    var result = document.getElementById('lastResult');
    var signin = document.getElementById('resultSignin');
    var empty = document.getElementById('resultEmpty');
    var retry = document.getElementById('resultRetry');
    var names = {};
    try { names = JSON.parse(document.getElementById('resultNames').textContent); } catch (e) {}
    var uid = '', generation = 0, client, tries = 0;

    function reset(message) {
      result.hidden = signin.hidden = empty.hidden = retry.hidden = true;
      notice.textContent = message || '';
      notice.hidden = !message;
    }

    function fail(message) {
      reset(message);
      retry.hidden = false;
    }

    function valid(row) {
      return row && Number.isInteger(row.total_questions) && row.total_questions > 0 &&
        Number.isInteger(row.answered) && row.answered > 0 && row.answered <= row.total_questions &&
        Number.isInteger(row.correct) && row.correct >= 0 && row.correct <= row.answered &&
        Number.isFinite(new Date(row.completed_at).getTime());
    }

    function show(row) {
      var date = new Date(row.completed_at);
      document.getElementById('resultTest').textContent = names[row.bank_id] || 'Completed MCQ test';
      var time = document.getElementById('resultDate');
      time.dateTime = date.toISOString();
      time.textContent = date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
      var levels = { easy: 'Easy', medium: 'Medium', hard: 'Hard', all: 'Full paper', paper: 'Full paper' };
      document.getElementById('resultLevel').textContent = levels[row.level] ? ' · ' + levels[row.level] : '';
      document.getElementById('resultScore').textContent = row.correct + ' / ' + row.total_questions;
      document.getElementById('resultTotal').textContent = row.total_questions;
      document.getElementById('resultAnswered').textContent = row.answered;
      document.getElementById('resultCorrect').textContent = row.correct;
      document.getElementById('resultIncorrect').textContent = row.answered - row.correct;
      document.getElementById('resultUnanswered').textContent = row.total_questions - row.answered;
      document.getElementById('resultPercent').textContent = Math.round(row.correct / row.total_questions * 100) + '%';
      reset();
      result.hidden = false;
    }

    // The history API lists attempts by start time. Ask for just the latest
    // completion under the student's own-row policy, without any answer data.
    function newest(table, fields, userId) {
      var query = client.from(table).select(fields).eq('user_id', userId).gt('answered', 0);
      if (table === 'adaptive_attempts') query = query.eq('mode', 'exam').not('completed_at', 'is', null);
      else query = query.eq('source', 'cbt');
      return query.order('completed_at', { ascending:false }).order('id', { ascending:false }).limit(1);
    }

    async function attemptLink(row) {
      var response = await fetch('/assets/cbt-routes.json', {cache:'no-cache'});
      if (!response.ok) throw Error('Test list unavailable');
      var index = await response.json();
      if (!index.enabled || location.origin !== 'https://akexplained.com') return null;
      var id = row.set_id;
      var path = Object.hasOwn(index.routes, id) && index.routes[id];
      // Paper 1 also supports papers published after the site was built.
      if (!path && id.length <= 80) {
        if (/^ugc-net-paper-1-[0-9]{4}-(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)(-[a-z0-9]+)*$/.test(id))
          path = '/exams/net/paper-1-pyqs/paper/?id=' + encodeURIComponent(id);
        else if (/^ugc-net-paper-1-[a-z][a-z0-9]*(-[a-z0-9]+)*-set-[0-9]+$/.test(id))
          path = '/exams/net/paper-1-mcqs/set/?id=' + encodeURIComponent(id);
      }
      if (!path) return null;
      var url = new URL(window.akSavedResult.route(path), location.origin);
      url.searchParams.set('account-practice', '1');
      url.searchParams.set('attempt', row.id);
      return url.href;
    }

    async function load(userId) {
      uid = userId;
      var request = ++generation;
      reset(userId ? 'Loading your last result…' : '');
      if (!userId) { signin.hidden = false; return; }
      try {
        var [full, legacy, attempts] = await Promise.all([
          window.akSavedResult.latest(),
          newest('quiz_runs', 'id,bank_id,level,total_questions,answered,correct,completed_at', userId),
          newest('adaptive_attempts', 'id,set_id,question_count,answered,correct,completed_at', userId)
        ]);
        if (request !== generation) return;
        if (legacy.error || attempts.error) throw Error('Incomplete result history');
        var row = legacy.data?.[0];
        var exam = attempts.data?.[0];
        var summaryTime = row ? Date.parse(row.completed_at) : -Infinity;
        var fullTime = full && Object.keys(full.state.pick || {}).length ? Number(full.ended_at) : -Infinity;
        var examTime = exam ? Date.parse(exam.completed_at) : -Infinity;
        // Prefer a reviewable result if a summary has the same timestamp.
        var accountResult = exam && examTime >= Math.max(fullTime, summaryTime);
        if (accountResult) {
          var link = await attemptLink(exam);
          if (request !== generation) return;
          if (link) { location.replace(link); return; }
          row = { ...exam, bank_id:exam.set_id, total_questions:exam.question_count };
        } else if (fullTime > -Infinity && fullTime >= summaryTime) {
          location.replace(window.akSavedResult.link(full.test_url, full.state));
          return;
        }
        if (!row) { reset(); empty.hidden = false; return; }
        if (!valid(row)) throw new Error('Invalid result');
        document.getElementById('resultLegacyNote').hidden = !!accountResult;
        document.getElementById('resultReviewUnavailable').hidden = !accountResult;
        show(row);
        // Self-serve papers can change titles without a site rebuild. A title failure
        // must never hide an otherwise valid saved result.
        try {
          var title = await client.from('paper_catalog').select('title').eq('set_id', row.bank_id).limit(1);
          if (request === generation && !title.error && title.data && title.data[0] && title.data[0].title) {
            document.getElementById('resultTest').textContent = title.data[0].title;
          }
        } catch (e) { /* keep the public file title or the plain fallback */ }
      } catch (e) {
        if (request === generation) fail('We could not load your last result. Please try again.');
      }
    }

    retry.addEventListener('click', function () {
      if (client) load(uid);
      else location.reload();
    });

    (function waitForAuth() {
      var auth = window.akAuth;
      if (!auth) {
        if (tries++ < 150) { setTimeout(waitForAuth, 30); return; }
        fail('We could not check your login. Please try again.');
        return;
      }
      if (!auth.configured || !auth.client) {
        reset('Accounts are not switched on yet. Please check back soon.');
        return;
      }
      client = auth.client;
      var initial = generation;
      client.auth.onAuthStateChange(function (event, session) {
        var next = session && session.user ? session.user.id : '';
        if (next !== uid) load(next);
      });
      auth.session().then(function (session) {
        if (initial === generation) load(session && session.user ? session.user.id : '');
      }, function () {
        if (initial === generation) {
          client = null;
          fail('We could not check your login. Please try again.');
        }
      });
    })();
  });
})();
