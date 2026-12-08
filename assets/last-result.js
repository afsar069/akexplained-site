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

    async function load(userId) {
      uid = userId;
      var request = ++generation;
      reset(userId ? 'Loading your last result…' : '');
      if (!userId) { signin.hidden = false; return; }
      try {
        var full = await window.akSavedResult.latest();
        if (request !== generation) return;
        if (full) {
          location.replace(window.akSavedResult.link(full.test_url, full.state));
          return;
        }
        var response = await client.from('quiz_runs')
          .select('id,bank_id,level,total_questions,answered,correct,completed_at')
          .eq('user_id', userId).eq('source', 'cbt')
          .order('completed_at', { ascending: false }).order('id', { ascending: false }).limit(1);
        if (request !== generation) return;
        if (response.error) throw response.error;
        var row = response.data && response.data[0];
        if (!row) { reset(); empty.hidden = false; return; }
        if (!valid(row)) throw new Error('Invalid result');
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
