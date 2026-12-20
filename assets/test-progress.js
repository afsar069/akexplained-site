// The account service owns scores. These device hints only route the student
// to an existing attempt or to a server-approved subset of it.
(() => {
  const read = (key) => {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null;
    }
  };
  const paperKey = (owner, set) => 'ak:paper:' + owner + ':' + set;
  const parentKey = (owner, id) => 'ak:parent:' + owner + ':' + id;
  function group(a) {
    return { id: a.id, wrong: a.answered - a.correct, skip: a.question_count - a.answered };
  }
  function link(owner, parent, criteria, child) {
    if (!owner || !child?.id) return;
    try {
      const set = parent.mode === 'exam' ? parent.set_id : read(parentKey(owner, parent.id));
      if (!set) return;
      const key = paperKey(owner, set);
      let record = read(key);
      if (
        parent.mode === 'exam' &&
        (!record ||
          Date.parse(record.started_at) < Date.parse(parent.started_at) ||
          (record.id === parent.id && !record.groups))
      ) {
        const { id, started_at, deadline, answered, correct, question_count } = parent;
        record = {
          id,
          started_at,
          deadline,
          answered,
          correct,
          question_count,
          mode: 'exam',
          set_id: set,
          status: 'completed',
          groups: [group(parent)],
        };
      }
      if (!record) return;
      const groups = record.groups || [group(record)];
      const pos = groups.findIndex((g) => g.id === parent.id);
      if (pos < 0) return;
      const g = groups[pos];
      const wrong = criteria === 'unanswered' ? 0 : g.wrong,
        skip = criteria === 'wrong' ? 0 : g.skip;
      if (wrong + skip !== child.question_count) return;
      g.wrong -= wrong;
      g.skip -= skip;
      record.groups = [
        { id: child.id, running: true, count: child.question_count, answered: 0, deadline: child.deadline },
        ...groups.filter((x) => x.running || x.wrong + x.skip > 0),
      ];
      localStorage.setItem(parentKey(owner, child.id), JSON.stringify(set));
      localStorage.setItem(key, JSON.stringify(record));
      if (parent.mode !== 'exam' && !g.wrong && !g.skip) localStorage.removeItem(parentKey(owner, g.id));
    } catch {
      /* Account history remains available without device storage. */
    }
  }
  function remember(a) {
    if (!a?.user_id || !a.set_id) return;
    try {
      const set = a.mode === 'exam' ? a.set_id : read(parentKey(a.user_id, a.id));
      if (!set) return;
      const key = paperKey(a.user_id, set),
        prev = read(key);
      const answered = a.completed_at ? a.answered : (a.answers || '').replace(/0/g, '').length;
      if (a.mode === 'exam') {
        if (prev && Date.parse(prev.started_at) > Date.parse(a.started_at)) return;
        const record = {
          id: a.id,
          set_id: set,
          mode: a.mode,
          started_at: a.started_at,
          deadline: a.deadline,
          status: a.completed_at ? 'completed' : 'in_progress',
          question_count: a.question_count,
          answered,
          correct: a.completed_at ? a.correct : null,
        };
        if (a.completed_at) record.groups = (prev?.id === a.id && prev.groups) || [group(a)];
        if (prev && prev.id !== a.id) {
          for (const g of prev.groups || []) localStorage.removeItem(parentKey(a.user_id, g.id));
        }
        localStorage.setItem(key, JSON.stringify(record));
      } else if (prev?.groups) {
        const g = prev.groups.find((x) => x.id === a.id && x.running);
        if (!g) return;
        if (a.completed_at) {
          Object.assign(g, group(a), { running: false });
          prev.groups = prev.groups.filter((x) => x.running || x.wrong + x.skip > 0);
          if (!g.wrong && !g.skip) localStorage.removeItem(parentKey(a.user_id, a.id));
        } else g.answered = answered;
        localStorage.setItem(key, JSON.stringify(prev));
      }
    } catch {}
  }
  // The auth script is deferred after the quiz scripts. Bind this page to
  // one storage namespace before any list, launch or resume reads local work.
  // Old keys have no verifiable owner. Leave them in the guest namespace.
  async function localScope() {
    if (!window.akAuth && document.readyState !== 'complete') {
      await new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, { once: true }));
    }
    const auth = window.akAuth;
    const owner = session => session?.user?.id || '';
    let id;
    try {
      id = owner(await auth?.session?.());
    } catch {
      // Never guess who owns an attempt when the session check fails.
      id = 'unverified-' + crypto.randomUUID();
    }
    const prefix = id ? 'ak-local:' + id + ':' : '';
    auth?.client?.auth?.onAuthStateChange?.((event, session) => {
      if ((event === 'SIGNED_IN' || event === 'SIGNED_OUT') && owner(session) !== id) {
        document.querySelector('dialog.study-book[open]')?.close();
        location.reload();
      }
    });
    window.addEventListener('pageshow', event => {
      if (event.persisted) location.reload();
    });
    return key => prefix + key;
  }
  window.akProgress = { scope: localScope(), read, paperKey, group, link, remember };
})();
