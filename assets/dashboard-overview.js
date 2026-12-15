// Read-only presentation for the web dashboard. Detailed stats and the full-history fallback share the same answer rules.
window.akDashboardOverview = (function () {
  'use strict';
  function icon(path) {
    return (
      '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
      path +
      '"/></svg>'
    );
  }
  const arrow = icon('M4 12h16m-6-6 6 6-6 6');
  const paths = [
    'M5 3h14a1 1 0 0 1 1 1v16H6a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1m3 0v14m-4 1q0-1 2-1h14M11 8h6m-6 4h4',
    'M3 11A9 9 0 1 1 5 18M3 4v7h7m-1 1 2.5 2.5L16 10',
    'M3 3v18h18M8 16v-5m5 5V5m5 11V9',
  ];
  function welcome({ name, fresh, primary, href, action, picture, fallback, stats, failed, esc }) {
    const today = stats && stats.today;
    const message = failed
      ? 'Explore a quiz while your progress is unavailable.'
      : fresh
        ? 'Start your first quiz to see your progress here.'
        : today
          ? 'You got ' +
            stats.todayCorrect +
            ' of ' +
            today +
            (today === 1 ? ' answer' : ' answers') +
            ' right today.'
          : 'Ready for your first quiz of the day?';
    const stars = Array.from({ length: 42 }, (_, i) => {
      const x = (i * 41 + 7) % 99,
        y = (i * 79 + 13) % 92;
      return (
        '<i style="left:' +
        x +
        '%;top:' +
        y +
        '%;--d:-' +
        ((i * 17) % 30) / 10 +
        's;--r:' +
        (i % 5 === 0 ? 10 + (i % 11) : 1 + (i % 3)) +
        'px"></i>'
      );
    }).join('');
    return `<section class="dashhero study-hero" aria-labelledby="dashWelcomeTitle">
    <div class="study-scene" aria-hidden="true"><div class="study-sky">${stars}</div>
      <div class="study-orbits"><i></i><i></i><i></i></div>
      <div class="study-stack"><img class="study-books" src="/assets/dash/library.webp" alt=""><img class="study-cap" src="/assets/dash/cap.webp" alt=""></div>
    </div>
    <div class="study-copy">
      <div class="study-greeting">
        <a href="/account/" class="study-portrait" aria-label="My profile"><img src="${esc(picture)}" data-fallback="${esc(fallback)}" alt="" width="88" height="88"></a>
        <div><p class="study-path">${icon('M2 9l10-5 10 5-10 5zM6 11v5q6 5 12 0v-5m4-2v7')}${esc(primary ? primary.name : 'My learning journey')}</p>
      <h2 id="dashWelcomeTitle">${fresh ? 'Welcome' : 'Welcome back'}, <span>${esc(name)}!</span>${fresh ? '' : ' <i aria-hidden="true">🙏</i>'}</h2>
      </div></div>
      <p class="study-line">${esc(message)}</p>
      <div class="study-actions">
        <a href="${esc(href)}">${esc(action)} ${arrow}</a>
        <a href="/dashboard/last-result/">${icon('M6 4h12v16H6zM9 8h6m-6 4h6m-6 4h3')} Last Result</a>
        <a href="/quizzes/mcq/">Explore MCQs ${arrow}</a>
      </div>
    </div>
    <button type="button" class="dashwelcome-motion" aria-label="Pause welcome animations" title="Pause welcome animations"></button></section>`;
  }

  function activity() {
    return `<div class="study-hub">
      <section class="activity-card" aria-labelledby="activity-title">
        <div class="study-head"><h2 id="activity-title">Study activity</h2>
          <select aria-label="Activity period"><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="all">All time</option></select>
        </div>
        <div class="activity-summary"></div><div class="activity-plot"></div>
        <div class="activity-detail" role="status"></div>
      </section>
    </div>`;
  }

  function applyHistory(ctx, history, dayKey) {
    ctx.history = history;
    const s = ctx.stats;
    s.total = s.correct = s.unique = s.marks = 0;
    for (const row of history) {
      s.total += row.n;
      s.correct += row.ok;
      s.unique += row.questions;
      s.marks += row.marks;
      const d = new Date(row.day + 'T00:00:00');
      s.days[dayKey(d)] = true;
      if (dayKey(d) === dayKey(ctx.now)) {
        s.today = row.n;
        s.todayCorrect = row.ok;
      }
    }
  }

  function mountChart(card, ctx, helpers) {
    const { stamp, pct, fmt } = helpers;
    const select = card.querySelector('select'),
      plot = card.querySelector('.activity-plot');
    const summary = card.querySelector('.activity-summary'),
      detail = card.querySelector('.activity-detail');
    let chosen = 0,
      buckets = [];
    const dates = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
    const weekdays = new Intl.DateTimeFormat('en-GB', { weekday: 'short' });
    // Integer calendar days avoid DST gaps and duplicate local midnights.
    const day = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
    const date = (n) => {
      const d = new Date(n * 86400000);
      return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
    };
    const end = day(ctx.now);
    const rows = ctx.history
      ? ctx.history.map((r) => ({ day: day(new Date(r.day + 'T00:00:00')), n: r.n, ok: r.ok }))
      : ctx.rows.map((r) => ({
          day: day(new Date(stamp(r.answered_at))),
          n: 1,
          ok: Number(r.is_correct === true),
        }));
    const first = rows.reduce((n, r) => (Number.isFinite(r.day) ? Math.min(n, r.day) : n), end);
    function periods() {
      const all = select.value === 'all';
      const start = all ? first : end - Number(select.value) + 1;
      const length = end - start + 1;
      const size = all ? Math.ceil(length / 10) : select.value === '30' ? 3 : 1;
      const series = Array.from({ length: Math.ceil(length / size) }, (_, i) => ({
        start: date(start + i * size),
        end: date(Math.min(end, start + (i + 1) * size - 1)),
        n: 0,
        ok: 0,
      }));
      for (const r of rows) {
        const bin = series[Math.floor((r.day - start) / size)];
        if (bin && r.day <= end) {
          bin.n += r.n;
          bin.ok += r.ok;
        }
      }
      return series;
    }
    function label(b) {
      const format = (d) =>
        dates.format(d) +
        (select.value === 'all' && date(first).getFullYear() !== ctx.now.getFullYear()
          ? ' ' + d.getFullYear()
          : '');
      return format(b.start) + (b.start.getTime() !== b.end.getTime() ? ' – ' + format(b.end) : '');
    }
    function description(b) {
      return b.n
        ? fmt(b.ok) + ' of ' + fmt(b.n) + ' correct · ' + pct(b.ok, b.n) + '% accuracy'
        : 'No answers recorded';
    }
    function inspect(i) {
      const b = buckets[i];
      if (!b) return;
      if (plot.dataset.active === String(i)) return;
      plot.dataset.active = i;
      detail.textContent = label(b) + '  ·  ' + description(b);
      plot.querySelectorAll('button').forEach((el, j) => el.setAttribute('aria-pressed', String(i === j)));
    }
    function draw() {
      if (
        ctx.truncated &&
        !ctx.history &&
        (select.value === 'all' || first >= end - Number(select.value) + 1)
      ) {
        summary.textContent = 'Full history unavailable';
        plot.replaceChildren();
        detail.textContent = 'Refresh to load this period.';
        buckets = [];
        return;
      }
      buckets = periods();
      chosen = buckets.length - 1;
      const n = buckets.reduce((sum, b) => sum + b.n, 0),
        ok = buckets.reduce((sum, b) => sum + b.ok, 0);
      summary.innerHTML =
        '<span><i></i>Answered <b>' + fmt(n) + '</b></span><span><i></i>Correct <b>' + fmt(ok) + '</b></span>';
      const peak = Math.max(4, ...buckets.map((b) => b.n)),
        step = Math.pow(10, Math.floor(Math.log10(peak / 4)));
      const increment = Math.max(1, step / 2);
      const max = Math.ceil(peak / 4 / increment) * increment * 4;
      const x = (i) => (1000 * (i + 0.5)) / buckets.length,
        y = (v) => 150 * (1 - v / max);
      const lines = ['n', 'ok']
        .map((k, j) => {
          const points = buckets.map((b, i) => x(i) + ',' + y(b[k])).join(' ');
          return (
            '<polygon fill="url(#studyFill' +
            j +
            ')" points="' +
            x(0) +
            ',150 ' +
            points +
            ' ' +
            x(chosen) +
            ',150"/>' +
            '<polyline fill="none" stroke="' +
            (j ? '#9174dd' : '#119c86') +
            '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" points="' +
            points +
            '"/>'
          );
        })
        .join('');
      plot.innerHTML =
        '<div class="study-ticks">' +
        [4, 3, 2, 1, 0].map((i) => '<span>' + fmt((max * i) / 4) + '</span>').join('') +
        '</div>' +
        '<div class="study-lines"><svg viewBox="0 0 1000 150" preserveAspectRatio="none" aria-hidden="true"><defs>' +
        ['#24bb97', '#a989fa']
          .map(
            (c, i) =>
              '<linearGradient id="studyFill' +
              i +
              '" x1="0" y1="0" x2="0" y2="1"><stop stop-color="' +
              c +
              '" stop-opacity=".19"/><stop offset="1" stop-color="' +
              c +
              '" stop-opacity=".01"/></linearGradient>',
          )
          .join('') +
        '</defs>' +
        lines +
        '</svg>' +
        buckets
          .map((b, i) => {
            const day =
              select.value === '7'
                ? weekdays.format(b.start)
                : select.value === '30'
                  ? b.start.getDate()
                  : dates.format(b.start);
            return (
              '<button type="button" data-point="' +
              i +
              '" aria-label="' +
              label(b) +
              ', ' +
              description(b) +
              '"><i style="bottom:' +
              (b.n / max) * 100 +
              '%"></i><i style="bottom:' +
              (b.ok / max) * 100 +
              '%"></i><span>' +
              day +
              '</span></button>'
            );
          })
          .join('') +
        '</div>';
      delete plot.dataset.active;
      inspect(chosen);
    }
    function visit(e) {
      const b = e.target.closest('[data-point]');
      if (!b) return;
      const i = Number(b.dataset.point);
      if (e.type === 'click' || e.type === 'focusin') chosen = i;
      inspect(i);
    }
    ['click', 'pointerover', 'focusin'].forEach((event) => plot.addEventListener(event, visit));
    plot.addEventListener('pointerleave', () => inspect(chosen));
    select.addEventListener('change', draw);
    draw();
  }

  function wireTiles(root, ctx, helpers) {
    const grid = root.querySelector('.dashkpis-6');
    if (!grid) return;
    const s = ctx.stats,
      fmt = helpers.fmt;
    const details = [
      [
        'Your paths',
        (ctx.exams || []).map((e) => e.name + (e.primary ? ' (main path)' : '')).join(' · ') ||
          'Choose a course on your account page.',
        '/account/',
        'Manage courses',
      ],
      [
        'Your practice',
        fmt(s.total) +
          (s.total === 1 ? ' answer' : ' answers') +
          ', including repeats. You have tried ' +
          fmt(s.unique) +
          (s.unique === 1 ? ' different question.' : ' different questions.'),
        '/dashboard/last-result/',
        'View last result',
      ],
      [
        'How marks work',
        'You earn one mark for each different question you last answered correctly. Repeat answers can change your marks.',
        'board',
        'View top students',
      ],
      [
        'Your accuracy',
        fmt(s.correct) + ' correct out of ' + fmt(s.total) + ' answers, including repeats.',
        'trend',
        'View weekly scores',
      ],
      [
        'Your streak',
        'Answer at least one question each day to keep your streak going.',
        'streak',
        'View this week',
      ],
      [
        'English literature',
        'Clear an age by answering at least 60% of its questions with at least 60% accuracy.',
        '/dashboard/ages/',
        'View all ages',
      ],
    ];
    const dialog = document.createElement('dialog');
    dialog.className = 'study-dialog';
    dialog.setAttribute('aria-labelledby', 'study-detail-title');
    dialog.innerHTML =
      '<form method="dialog"><button aria-label="Close">×</button></form><img alt=""><h2 id="study-detail-title"></h2><strong></strong><p></p><a></a>';
    root.append(dialog);
    dialog.onclick = (e) => {
      if (e.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
          dialog.close();
      }
    };
    grid.querySelectorAll('.dashkpi').forEach((tile, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = tile.className;
      button.setAttribute('aria-haspopup', 'dialog');
      button.append(...tile.childNodes);
      tile.replaceWith(button);
      if (button.querySelector('.dashkpi-num').textContent.length >= 4) button.classList.add('long-value');
      button.addEventListener('click', () => {
        const [title, body, link, label] = details[i],
          a = dialog.querySelector('a');
        dialog.querySelector('img').src = button.querySelector('img').src;
        dialog.querySelector('h2').textContent = title;
        dialog.querySelector('strong').textContent =
          button.querySelector('.dashkpi-num').textContent +
          ' · ' +
          button.querySelector('.dashkpi-lbl').textContent;
        const note = button.querySelector('.dashkpi-sub').textContent;
        dialog.querySelector('p').textContent = body + ([3, 5].includes(i) ? ' ' + note + '.' : '');
        const anchor = root.querySelector('[data-section="' + link + '"]');
        a.hidden = !anchor && !link.startsWith('/');
        a.textContent = label + ' →';
        if (anchor) {
          a.href = '#study-' + link;
          anchor.id = 'study-' + link;
          a.onclick = (e) => {
            e.preventDefault();
            dialog.close();
            anchor.tabIndex = -1;
            anchor.focus({ preventScroll: true });
            anchor.scrollIntoView({
              block: 'center',
              behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth',
            });
          };
        } else {
          a.href = link.startsWith('/') ? link : '#';
          a.onclick = null;
        }
        dialog.showModal();
      });
    });
  }
  function mount(root, ctx, helpers) {
    const hero = root.querySelector('.study-hero');
    if (!hero) return;
    // Small light and shadow facets follow the original five-point star outline.
    root
      .querySelectorAll('.dashstar.on')
      .forEach((star) =>
        star.insertAdjacentHTML(
          'beforeend',
          '<path stroke="none" fill="#fff4ad" d="M12 2.6V12L9.1 8.8ZM2.5 9.6 12 12 7.4 14.2ZM12 12 21.5 9.6 14.9 8.8Z"/>' +
            '<path stroke="none" fill="#e9890d" d="M12 12 17.9 20.9 12 17.6ZM12 12 6.1 20.9 7.4 14.2ZM12 12 16.6 14.2 21.5 9.6Z"/>',
        ),
      );
    const portrait = hero.querySelector('.study-portrait img');
    const fallback = () => {
      if (portrait.getAttribute('src') !== portrait.dataset.fallback) portrait.src = portrait.dataset.fallback;
    };
    portrait.addEventListener('error', fallback, { once: true });
    if (portrait.complete && !portrait.naturalWidth) fallback();
    const hub = root.querySelector('.study-hub'),
      links = root.querySelector('.dash-practice');
    if (links) {
      const panel = document.createElement('section');
      panel.className = 'study-tools';
      panel.innerHTML = '<h2>Study tools</h2>';
      links.querySelectorAll('a').forEach((a, i) => {
        a.insertAdjacentHTML('afterbegin', '<i>' + icon(paths[i]) + '</i>');
        a.querySelector('strong span').innerHTML = arrow;
      });
      panel.append(links);
      if (hub) hub.append(panel);
      else hero.after(panel);
    }
    if (hub) mountChart(hub.querySelector('.activity-card'), ctx, helpers);
    const board = root.querySelector('[data-section="board"] .acctcard-head');
    if (board)
      board.insertAdjacentHTML(
        'beforeend',
        '<div class="dashwelcome-trophy" aria-hidden="true"><img alt="" src="/assets/animations/dashboard-trophy-turn.webp"><span class="dashwelcome-trophy-player"></span></div>',
      );
    const tabs = root.querySelectorAll('.study-periods button');
    tabs.forEach((btn, i) =>
      btn.addEventListener('click', () => {
        tabs.forEach((other, j) => other.setAttribute('aria-pressed', String(i === j)));
        root.querySelectorAll('.study-board').forEach((panel, j) => (panel.hidden = i !== j));
      }),
    );
    const english = root.querySelector('[data-section="level"]'),
      world = root.querySelector('[data-section="level-world"]');
    if (english && world) {
      const chooser = document.createElement('div');
      chooser.className = 'study-levels';
      chooser.innerHTML =
        '<h2>Literature levels</h2><div role="group" aria-label="Choose literature"><button type="button" aria-pressed="true">English</button><button type="button" aria-pressed="false">World</button></div>';
      english.before(chooser);
      world.hidden = true;
      const choices = chooser.querySelectorAll('button');
      [english, world].forEach((card, i) => {
        card.id = 'level-' + i;
        choices[i].setAttribute('aria-controls', card.id);
        choices[i].onclick = () => {
          english.hidden = Boolean(i);
          world.hidden = !i;
          choices.forEach((btn, j) => btn.setAttribute('aria-pressed', String(i === j)));
        };
      });
    }
    wireTiles(root, ctx, helpers);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    hero.addEventListener('pointermove', (ev) => {
      if (motion.matches || hero.classList.contains('is-orbit-paused') || ev.pointerType !== 'mouse') return;
      const box = hero.getBoundingClientRect();
      hero.style.setProperty('--drift', (ev.clientX - box.left - box.width / 2) / 55 + 'px');
      hero.style.setProperty('--lift', (ev.clientY - box.top - box.height / 2) / 20 + 'px');
    });
    hero.addEventListener('pointerleave', () => {
      hero.style.removeProperty('--drift');
      hero.style.removeProperty('--lift');
    });
  }
  function ranks(ctx, { fmt, ordinal }) {
    function place(b, title) {
      const you = b?.you;
      const ranked = you?.eligible && you.rank;
      const score = you?.score != null ? fmt(you.score) + (you.score === 1 ? ' mark' : ' marks') : '';
      const accuracy = you?.accuracy != null ? fmt(you.accuracy) + '% correct' : '';
      return `<div><span>${title}</span><strong>${ranked ? ordinal(Number(you.rank)) : '—'}</strong>
        ${ranked ? '<small> of ' + fmt(b.total_ranked) + ' students</small>' : ''}
        <p>${!you ? 'Rank unavailable' : ranked ? [score, accuracy].filter(Boolean).join(' · ') : 'Answer a question to join'}</p></div>`;
    }
    return (
      '<div class="study-ranks">' + place(ctx.weekly, 'Last 7 days') + place(ctx.board, 'All time') + '</div>'
    );
  }

  function leaders(ctx, render) {
    if (!ctx.weekly && !ctx.board) return '<p class="small">Rankings are temporarily unavailable.</p>';
    const weekly = !!ctx.weekly;
    const panel = (board, id, hidden) =>
      `<div id="students-${id}" class="study-board" ${hidden ? 'hidden' : ''}>${render(board)}</div>`;
    return `<div class="study-periods" role="group" aria-label="Top students period">
      <button type="button" aria-controls="students-week" aria-pressed="${weekly}" ${weekly ? '' : 'disabled'}>Last 7 days</button>
      <button type="button" aria-controls="students-all" aria-pressed="${!weekly}" ${ctx.board ? '' : 'disabled'}>All time</button></div>
      <p class="study-rule">${!weekly ? 'Weekly ranking unavailable.' : !ctx.board ? 'All-time ranking unavailable.' : 'Weekly ranks include today and the previous six days, India time.'}</p>
      ${panel(ctx.weekly, 'week', !weekly)}${panel(ctx.board, 'all', weekly)}`;
  }

  function streak(k, fmt) {
    const flame =
      '<svg aria-hidden="true" viewBox="0 0 54 65"><path fill="#e85a25" d="M28 1C36 16 47 16 43 31Q50 28 49 21C65 57 37 65 27 65S-8 54 5 21Q7 31 14 30C11 18 28 12 28 1Z"/><path fill="#ff9e18" d="M27 8C24 20 13 22 17 37Q9 36 7 31C2 49 13 61 27 61S52 52 48 32Q43 39 37 38C44 24 30 19 27 8Z"/><path fill="#ffe68a" d="M27 23Q25 33 13 42C6 57 20 62 27 62S46 57 42 43Q40 40 37 39Q39 44 35 45C34 36 30 33 27 23Z"/></svg>';
    const days = k.week
      .map((d, i) => {
        const state = d.active ? 'on' : d.future ? 'future' : d.today ? 'today' : 'missed';
        const label = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i];
        const status = d.active
          ? 'Answered'
          : d.future
            ? 'Upcoming'
            : d.today
              ? 'Today, no answer yet'
              : 'Missed';
        return `<span class="burn-${state}" title="${label} · ${status}" ${d.today ? 'aria-current="date"' : ''}>${flame}<b>${label}</b><i class="sr-only"> ${status}</i></span>`;
      })
      .join('');
    return `<div class="study-streak">
      <div class="run-total"><img src="/assets/dash/streak.webp" alt=""><div><strong>${fmt(k.run)} ${k.run === 1 ? 'day' : 'days'}</strong>In a row</div></div>
      <div class="run-week">${icon('M4 5h16v16H4zM8 3v5m8-5v5M4 11h16m-11 5 2 2 4-4')}<div><strong>${k.weekDone} / 7</strong>Days this week</div></div>
      <div class="study-flames">${days}</div></div>
      <div class="streak-key"><span>Answered</span><span>Missed</span><span>Still to come</span></div>`;
  }

  function shortcuts(extra, links, esc) {
    const groups = [
      ['Practise', [links[2], links[1], links[3], links[4], ...extra]],
      [
        'Study',
        [links[0], links[6], { href: '/world-literature/', label: 'World Literature' }, links[5], links[7]],
      ],
      [
        'My progress',
        [
          { href: '/dashboard/last-result/', label: 'Last Result' },
          { href: '/dashboard/ages/', label: 'British Ages' },
          { href: '/dashboard/topics/', label: 'All Topics' },
          { href: '/account/', label: 'My Account' },
        ],
      ],
    ];
    return (
      '<h2>Go straight to</h2><div class="study-links">' +
      groups
        .map(
          ([title, items], i) =>
            '<section><h3>' +
            icon(paths[i]) +
            title +
            '</h3>' +
            items.map((l) => '<a href="' + esc(l.href) + '">' + esc(l.label) + arrow + '</a>').join('') +
            '</section>',
        )
        .join('') +
      '</div>'
    );
  }

  return { welcome, activity, mount, ranks, leaders, streak, shortcuts, applyHistory };
})();
