// Read-only presentation for the web dashboard. All totals belong to dashboard.js.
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
  function welcome({ name, fresh, primary, href, action, stats, failed, esc }) {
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
      <p class="study-path">${icon('M2 9l10-5 10 5-10 5zM6 11v5q6 5 12 0v-5m4-2v7')}${esc(primary ? primary.name : 'My learning journey')}</p>
      <h2 id="dashWelcomeTitle">${fresh ? 'Welcome' : 'Welcome back'}, <span>${esc(name)}!</span>${fresh ? '' : ' <i aria-hidden="true">🙏</i>'}</h2>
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
          <select aria-label="Activity period"><option value="7">Last 7 days</option><option value="14">Last 14 days</option><option value="weeks">Last 8 weeks</option></select>
        </div>
        <div class="activity-summary"></div><div class="activity-plot"></div>
        <div class="activity-detail" role="status"></div>
      </section>
    </div>`;
  }

  function mountChart(card, ctx, helpers) {
    const { dayKey, weeklyTrend, stamp, pct, fmt } = helpers;
    const select = card.querySelector('select'),
      plot = card.querySelector('.activity-plot');
    const summary = card.querySelector('.activity-summary'),
      detail = card.querySelector('.activity-detail');
    let chosen = 0,
      buckets = [];
    const dates = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
    const weekdays = new Intl.DateTimeFormat('en-GB', { weekday: 'short' });
    function days(count) {
      const series = Array.from({ length: count }, (_, i) => ({
        start: new Date(ctx.now.getFullYear(), ctx.now.getMonth(), ctx.now.getDate() - count + 1 + i),
        n: 0,
        ok: 0,
      }));
      const map = new Map(series.map((b) => [dayKey(b.start), b]));
      for (const row of ctx.rows) {
        const bin = map.get(dayKey(new Date(stamp(row.answered_at))));
        if (bin) {
          bin.n++;
          if (row.is_correct === true) bin.ok++;
        }
      }
      return series;
    }
    function label(b) {
      return (select.value === 'weeks' ? 'Week of ' : '') + dates.format(b.start);
    }
    function description(b) {
      return b.n
        ? fmt(b.ok) + ' of ' + fmt(b.n) + ' correct · ' + pct(b.ok, b.n) + '% accuracy'
        : 'No answers recorded';
    }
    function inspect(i) {
      const b = buckets[i];
      if (plot.dataset.active === String(i)) return;
      plot.dataset.active = i;
      detail.textContent = label(b) + '  ·  ' + description(b);
      plot.querySelectorAll('button').forEach((el, j) => el.setAttribute('aria-pressed', String(i === j)));
    }
    function draw() {
      buckets = select.value === 'weeks' ? weeklyTrend(ctx.rows, ctx.now, 8) : days(Number(select.value));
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
                : select.value === '14'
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
  return { welcome, activity, mount };
})();
