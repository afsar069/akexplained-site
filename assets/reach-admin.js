window.akReachDashboard = function ({ auth, uid }) {
  const by = (id) => document.getElementById(id);
  const metrics = by('metrics'),
    status = by('reachStatus'),
    google = by('gsc');
  const num = (n) => (n == null ? '—' : Number(n).toLocaleString('en-IN'));
  const rate = (a, b) => (b ? ((a * 100) / b).toFixed(1) + '%' : '—');
  let serial = 0,
    closed = false;
  function node(parent, tag, value, cls) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (value != null) el.textContent = value;
    parent.append(el);
    return el;
  }
  function section(parent, title, values) {
    const panel = node(parent, 'section');
    node(panel, 'h2', title);
    if (values) {
      const grid = node(panel, 'div', null, 'cards');
      for (const [label, value] of Object.entries(values)) {
        const card = node(grid, 'div', null, 'metric');
        node(card, 'b', typeof value === 'string' ? value : num(value));
        node(card, 'span', label);
      }
    }
    return panel;
  }
  function line(parent, label, count) {
    const row = node(parent, 'div', null, 'line');
    node(row, 'span', label);
    node(row, 'b', count);
  }
  function show({ accounts: a, stats: s, top, limits, google: clientId }) {
    status.textContent = 'From ' + a.since + ' through today · UTC · Includes today’s partial data';
    const panel = section(metrics, 'Registered students', {
      'New profiles': a.profiles,
      'Accounts answering': a.active,
      'Recorded quiz completions': a.runs,
    });
    for (const n of [7, 30]) {
      const c = a.returning?.[n];
      line(
        panel,
        'Returned within ' + n + ' days',
        c
          ? num(c.returned) + ' of ' + num(c.learners) + ' · ' + rate(c.returned, c.learners)
          : 'No eligible cohort',
      );
    }
    node(
      panel,
      'p',
      'Return rates use first recorded answers and a full follow-up window. Each cohort ends 7 or 30 complete days before today.',
    );
    if (limits?.capped) {
      const days = limits.capped === 1 ? '1 day' : limits.capped + ' days';
      node(metrics, 'p', 'Daily collection limit reached on ' + days + '. Counts may be incomplete.');
    }
    if (!limits?.firstDay) {
      node(
        metrics,
        'p',
        s
          ? 'No optional activity recorded for this period.'
          : 'Optional measurement storage is not connected.',
      );
    } else {
      const reach = section(metrics, 'Opted-in browsers', {
        'Unique browsers': s.visitors,
        India: s.india,
        'Outside India or unknown': s.visitors - s.india,
        'Page views': s.views,
        'UGC NET browsers': s.net,
        'India · UGC NET': s.netIndia,
        'Email signups': s.signups,
        'Signup rate': rate(s.signups, s.visitors),
      });
      node(
        reach,
        'p',
        (limits.daysSeen === 1
          ? 'Activity recorded on ' + limits.firstDay + ' (UTC)'
          : 'Activity recorded on ' + limits.daysSeen + ' UTC days from ' + limits.firstDay + ' to ' + limits.latest) +
          '. A browser is counted once per period. Clearing storage or using another device affects totals. India includes browsers seen in India at least once. Signup rate counts browsers with a successful immediate email signup.',
      );
      const practice = section(metrics, 'Practice and errors', {
        'Test starts': s.starts,
        Finished: s.finishes,
        'Completion rate': rate(s.finishes, s.starts),
        'Searches without results': s.empty,
        'Missing pages': s.missing,
        'Script errors': s.errors,
        'Save or practice errors': s.saves,
      });
      node(
        practice,
        'p',
        'Optional sample only. Finishes are matched to starts in the same browser tab. This can miss cross-device and later sessions. Missing pages count visits to the 404 screen. Internal means the browser reported a link from this site. Other visits may have no referral information.',
      );
      const grid = node(metrics, 'div', null, 'lists');
      for (const [kind, title] of Object.entries({
        view: 'Most viewed notes',
        start: 'Quiz starts · finished',
        search: 'Search results opened',
        missing: 'Missing pages by section',
        error: 'Script errors by page',
        save: 'Practice errors by page',
      })) {
        const group = section(grid, title),
          rows = top.filter((t) => t.kind === kind);
        if (!rows.length) node(group, 'p', 'No recorded events.');
        for (const r of rows)
          line(
            group,
            r.page === '/'
              ? 'Home'
              : r.page
                  .replace(/^\/|\/$/g, '')
                  .replaceAll('-', ' ')
                  .replaceAll('/', ' › '),
            num(r.n) + (kind === 'start' ? ' · ' + num(r.done) : ''),
          );
      }
    }
    if (clientId) enableGoogle(clientId);
    else
      by('googleNote').textContent =
        'Google Search Console is not connected. Add the Google web client ID in Pages settings to enable read-only access.';
  }
  function enableGoogle(clientId) {
    const note = by('googleNote'),
      current = serial;
    note.textContent =
      'Use the Google account with access to akexplained.com. Search Console dates use Pacific time.';
    google.hidden = false;
    google.onclick = () => {
      if (!window.google?.accounts?.oauth2) {
        google.disabled = true;
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.onload = () => {
          google.disabled = false;
          google.textContent = 'Continue with Google';
        };
        script.onerror = () => {
          google.disabled = false;
          note.textContent = 'Google sign-in could not load. Please retry.';
        };
        document.head.append(script);
        return;
      }
      window.google.accounts.oauth2
        .initTokenClient({
          client_id: clientId,
          scope: 'https://www.googleapis.com/auth/webmasters.readonly',
          callback: async (result) => {
            if (current !== serial || closed) return;
            by('keywords').replaceChildren();
            try {
              if (!result.access_token) throw Error();
              const date = (n) =>
                new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Los_Angeles' }).format(
                  new Date(Date.now() - 86400000 * n),
                );
              const query = {
                startDate: date(Number(by('period').value) - 1),
                endDate: date(0),
                dataState: 'all',
                dimensionFilterGroups: [
                  { filters: [{ dimension: 'country', operator: 'equals', expression: 'ind' }] },
                ],
              };
              const read = async (dimensions) => {
                for (const property of ['sc-domain:akexplained.com', 'https://akexplained.com/']) {
                  const response = await fetch(
                    'https://www.googleapis.com/webmasters/v3/sites/' +
                      encodeURIComponent(property) +
                      '/searchAnalytics/query',
                    {
                      method: 'POST',
                      headers: {
                        Authorization: 'Bearer ' + result.access_token,
                        'Content-Type': 'application/json',
                      },
                      body: JSON.stringify({ ...query, dimensions, rowLimit: 10 }),
                    },
                  );
                  if (response.status === 403) continue;
                  if (!response.ok) throw Error();
                  return (await response.json()).rows || [];
                }
                throw Error();
              };
              const [total, rows, pages] = await Promise.all([read([]), read(['query']), read(['page'])]);
              if (current !== serial || closed) return;
              note.textContent = total.length
                ? num(total[0].clicks) +
                  ' clicks · ' +
                  num(total[0].impressions) +
                  ' impressions · ' +
                  rate(total[0].clicks, total[0].impressions) +
                  ' CTR. Recent days may be incomplete.'
                : 'No data for these dates.';
              for (const [title, list] of [
                ['Top queries', rows],
                ['Landing pages', pages],
              ]) {
                if (list.length) node(by('keywords'), 'h3', title);
                for (const r of list)
                  line(
                    by('keywords'),
                    r.keys[0],
                    num(r.clicks) +
                      ' clicks · ' +
                      num(r.impressions) +
                      ' impressions · ' +
                      rate(r.clicks, r.impressions),
                  );
              }
            } catch {
              if (current === serial)
                note.textContent = 'Check Google consent and Search Console property access.';
            }
          },
        })
        .requestAccessToken();
    };
  }
  function clear() {
    serial++;
    metrics.replaceChildren();
    google.hidden = true;
    google.onclick = null;
    by('keywords').replaceChildren();
    by('googleNote').textContent = '';
  }
  function revoke() {
    closed = true;
    clear();
    by('adminBody').hidden = true;
    status.textContent = '';
  }
  auth.client.auth.onAuthStateChange((event, session) => {
    if (session?.user?.id !== uid) revoke();
  });
  window.addEventListener('pagehide', revoke);
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) location.reload();
  });
  async function load() {
    if (closed) return;
    clear();
    const current = serial;
    status.textContent = 'Loading report…';
    try {
      const session = await auth.session();
      if (session?.user?.id !== uid) return revoke();
      const r = await fetch('/api/reach?days=' + by('period').value, {
        headers: { Authorization: 'Bearer ' + session.access_token },
        cache: 'no-store',
      });
      if (!r.ok) throw Error();
      const data = await r.json();
      if (!closed && serial === current) show(data);
    } catch {
      if (current === serial)
        status.textContent = 'Report unavailable. Check your admin access and analytics setup, then refresh.';
    }
  }
  by('period').onchange = load;
  by('reloadReport').onclick = load;
  load();
};
