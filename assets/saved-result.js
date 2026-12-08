/* One account-owned finished CBT state. Questions are fetched through the normal access gate. */
(function () {
  'use strict';
  function route(value) {
    if (typeof value !== 'string' || !/^\/(?:exams\/|quizzes\/mcq\/)/.test(value) || /[\\\r\n]/.test(value)) throw Error('Invalid test address');
    var url = new URL(value, location.origin);
    if (url.origin !== location.origin) throw Error('Invalid test address');
    url.searchParams.delete('saved');
    url.hash = '';
    return url.pathname + url.search;
  }
  function link(value, state) {
    var url = new URL(route(value), location.origin);
    url.searchParams.set('saved', String(state.endedAt));
    return url.pathname + url.search;
  }
  async function account() {
    for (var i = 0; !window.akAuth && i < 150; i++) await new Promise(function (r) { setTimeout(r, 30); });
    var auth = window.akAuth;
    if (!auth || !auth.configured || !auth.client) throw Error('Could not check your login. Please try again.');
    var session = await auth.session();
    return { auth: auth, user: session && session.user };
  }
  async function latest() {
    var a = await account();
    if (!a.user) return null;
    var response = await a.auth.client.from('latest_cbt_results')
      .select('user_id,set_id,test_url,review_url,state,ended_at').eq('user_id', a.user.id).maybeSingle();
    if (response.error) throw response.error;
    var row = response.data;
    if (!row) return null;
    route(row.test_url); route(row.review_url);
    if (!row.state || row.state.done !== true || !Array.isArray(row.state.questionIds) ||
        row.state.count !== row.state.questionIds.length || row.state.count < 1 ||
        String(row.state.endedAt) !== String(row.ended_at) || row.state.setId !== row.set_id) throw Error('Invalid saved result');
    var now = await a.auth.session();
    if (!now || now.user.id !== a.user.id) throw Error('Your account changed. Please try again.');
    return row;
  }
  async function save(testUrl, reviewUrl, state) {
    var a = await account();
    if (!a.user) return false;
    var response = await a.auth.client.rpc('save_latest_cbt_result', {
      p_test_url: route(testUrl), p_review_url: route(reviewUrl), p_state: state
    });
    if (response.error) throw response.error;
    return true;
  }
  window.akSavedResult = { latest: latest, save: save, link: link, route: route };
})();
