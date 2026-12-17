// Device-only study controls. No answer keys or protected question text in storage.
(() => {
  'use strict';
  const read = (key, fallback) => {
    try {
      return localStorage.getItem(key) ?? fallback;
    } catch {
      return fallback;
    }
  };
  let size = Math.min(5, Math.max(-2, Number(read('ak:reading-size', 0)) || 0));
  let dark = read('ak:reading-dark') === 'yes';
  let sound = read('ak:result-sound') !== 'off';
  let context, current, book, save, notice;
  function tone(kind) {
    if (!sound) return;
    try {
      context ||= new AudioContext();
      if (context.state === 'suspended') context.resume().catch(() => {});
      const osc = context.createOscillator(),
        gain = context.createGain(),
        t = context.currentTime;
      const [from, to, duration] = {
        pick: [630, 630, 0.075],
        right: [540, 900, 0.21],
        wrong: [310, 160, 0.24],
        warning: [880, 550, 0.48],
      }[kind];
      osc.frequency.setValueAtTime(from, t);
      osc.frequency.setValueAtTime(to, t + duration * 0.45);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.085, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
      osc.connect(gain).connect(context.destination);
      osc.start(t);
      osc.stop(t + duration);
    } catch {
      /* Audio is optional. */
    }
  }
  document.addEventListener(
    'pointerdown',
    () => {
      try {
        if (sound) {
          context ||= new AudioContext();
          context.resume().catch(() => {});
        }
      } catch {}
    },
    { once: true },
  );
  const key = 'ak:device-notebook:1';
  function entries() {
    return JSON.parse(localStorage.getItem(key) || '[]');
  }
  function write(list) {
    if (list.length) localStorage.setItem(key, JSON.stringify(list));
    else localStorage.removeItem(key);
    refresh();
  }
  function button(parent, label, fn) {
    const el = document.createElement('button');
    el.type = 'button';
    el.textContent = label;
    el.onclick = fn;
    parent.append(el);
    return el;
  }
  function updateBookLabel(count) {
    const label = count == null ? 'Notebook unavailable' : 'Notebook (' + count + ')';
    if (book.id !== 'dashNotebook') {
      book.textContent = label;
      return;
    }
    book.querySelector('span').textContent = label;
    book.title = label;
    book.setAttribute('aria-label', label);
    if (count) book.dataset.count = count > 99 ? '99+' : String(count);
    else delete book.dataset.count;
  }
  function refresh() {
    if (!book) return;
    try {
      const list = entries(),
        saved = list.some((x) => x.key === current?.key);
      updateBookLabel(list.length);
      if (save) {
        save.textContent = saved ? 'Saved ✓' : 'Save question';
        save.setAttribute('aria-pressed', String(saved));
      }
    } catch {
      updateBookLabel(null);
    }
  }
  async function resolve(item) {
    if (item.question) return item;
    if (current?.key === item.key && save?.isConnected) return current.body;
    if (item.attempt) {
      const client = await window.akNotebookClient?.();
      if (!client) throw Error();
      const data = await client.resume(item.attempt);
      return data.questions[item.index];
    }
    const { data } = await window.akAuth.client
      .from('mcq_papers')
      .select('body')
      .eq('set_id', item.set)
      .eq('level', item.level)
      .maybeSingle();
    return data.body.questions.find((q) => q.id === item.id);
  }
  function openBook() {
    const dialog = document.createElement('dialog');
    dialog.className = 'study-book';
    dialog.innerHTML =
      '<h2>My notebook</h2><p>Saved on this device. Your test timer keeps running.</p><div class="study-tools"><label><input type="checkbox"> Select all</label></div><p role="status"></p><div class="study-list"></div>';
    if (!document.querySelector('#cbtClock')) dialog.querySelector('p').textContent = 'Saved on this device.';
    const controls = dialog.querySelector('div'),
      all = controls.querySelector('input');
    const list = dialog.querySelector('.study-list'),
      status = dialog.querySelector('[role=status]');
    const selected = new Set();
    const del = button(controls, 'Delete selected', () => {
      if (
        !selected.size ||
        !confirm('Delete ' + selected.size + ' saved question(s) from this device? This cannot be undone.')
      )
        return;
      try {
        write(entries().filter((x) => !selected.has(x.key)));
        selected.clear();
        render();
      } catch {
        status.textContent = 'Could not delete. Try again.';
      }
    });
    button(controls, 'Close', () => dialog.close());
    function render() {
      list.replaceChildren();
      const rows = entries();
      status.textContent = rows.length ? '' : 'No saved questions yet.';
      function update() {
        all.disabled = !rows.length;
        all.checked = !!rows.length && selected.size === rows.length;
        all.indeterminate = selected.size > 0 && !all.checked;
        del.disabled = !selected.size;
        del.textContent = 'Delete selected (' + selected.size + ')';
      }
      rows.forEach((item) => {
        const row = document.createElement('article'),
          label = document.createElement('label'),
          cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.onchange = () => {
          if (cb.checked) selected.add(item.key);
          else selected.delete(item.key);
          update();
        };
        label.append(cb, ' ' + item.label);
        const body = document.createElement('p');
        row.append(label);
        const show = button(row, 'View', async () => {
          if (body.textContent) {
            body.textContent = '';
            show.textContent = 'View';
            return;
          }
          show.disabled = true;
          try {
            const q = await resolve(item);
            body.textContent = [
              q.passage?.text || (typeof q.passage === 'string' ? q.passage : ''),
              q.question,
              ...q.options.map((v, i) => String.fromCharCode(65 + i) + '. ' + v),
            ]
              .filter(Boolean)
              .join('\n');
          } catch {
            body.textContent = 'Question unavailable. Check your login and access.';
          }
          show.disabled = false;
          show.textContent = 'Hide';
        });
        row.append(body);
        list.append(row);
      });
      // Capture the state before updating individual rows.
      all.onchange = () => {
        const checked = all.checked;
        list.querySelectorAll('input').forEach((cb) => {
          cb.checked = checked;
          cb.onchange();
        });
      };
      update();
    }
    try {
      render();
    } catch {
      status.textContent = 'Device storage is unavailable.';
    }
    dialog.onclose = () => dialog.remove();
    dialog.onkeydown = (e) => e.stopPropagation();
    document.body.append(dialog);
    dialog.showModal();
  }
  function mount(before) {
    if (!before) return;
    const bar = document.createElement('div');
    bar.className = 'study-tools';
    before.before(bar);
    const minus = button(bar, 'A−', () => {
        size--;
        apply();
      }),
      plus = button(bar, 'A+', () => {
        size++;
        apply();
      });
    minus.setAttribute('aria-label', 'Smaller text');
    plus.setAttribute('aria-label', 'Larger text');
    const theme = button(bar, 'Dark mode', () => {
      dark = !dark;
      apply();
    });
    const audio = button(bar, 'Sound', () => {
      sound = !sound;
      apply();
      tone('pick');
    });
    function apply(persist = true) {
      document.body.classList.toggle('study-dark', dark);
      document.body.style.setProperty('--study-size', 1 + size * 0.1 + 'rem');
      minus.disabled = size <= -2;
      plus.disabled = size >= 5;
      theme.setAttribute('aria-pressed', String(dark));
      audio.textContent = sound ? 'Sound on' : 'Sound off';
      audio.setAttribute('aria-pressed', String(sound));
      if (persist)
        try {
          localStorage.setItem('ak:reading-size', size);
          localStorage.setItem('ak:reading-dark', dark ? 'yes' : 'no');
          localStorage.setItem('ak:result-sound', sound ? 'on' : 'off');
        } catch {}
    }
    sound = read('ak:result-sound') !== 'off';
    apply(false);
    save = button(bar, 'Save question', () => {
      if (!current) return;
      try {
        const list = entries(),
          next = list.filter((x) => x.key !== current.key);
        if (next.length === list.length) {
          const { body, ...ref } = current;
          next.unshift(ref);
        }
        write(next);
      } catch {
        notice.textContent = 'Could not save. Check device storage.';
      }
    });
    book = button(bar, 'Notebook', openBook);
    notice = document.createElement('span');
    notice.setAttribute('role', 'status');
    bar.append(notice);
    refresh();
  }
  function question(q, ref) {
    const { set, level, index, attempt, label, locked } = ref;
    const id = q.id ?? index;
    current = {
      key: JSON.stringify([set, level, id]),
      label: label + ' · Q' + (index + 1),
      set,
      level,
      index,
      id,
      body: q,
    };
    if (attempt) current.attempt = attempt;
    else if (!locked)
      Object.assign(current, { question: q.question, options: q.options, passage: q.passage });
    refresh();
  }
  window.akStudy = { mount, question, tone,
    get sound() { return sound; },
    toggleSound() {
      sound = !sound;
      try { localStorage.setItem('ak:result-sound', sound ? 'on' : 'off'); } catch {}
      tone('pick');
    }
  };
  window.addEventListener('storage', refresh);
  if (document.querySelector('#iqPlay')) mount(document.querySelector('#iqQ'));
  else {
    const dashboardBook = document.getElementById('dashNotebook');
    if (dashboardBook) {
      book = dashboardBook;
      book.onclick = openBook;
      refresh();
      book.hidden = false;
    }
  }
})();
