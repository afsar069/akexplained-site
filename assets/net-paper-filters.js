(function () {
  const form = document.querySelector('.paper-filters');
  const list = document.querySelector('.net-pyq-years');
  const years = Array.from(list.children);
  function count(n) { return n + (n === 1 ? ' paper' : ' papers'); }
  function update() {
    const { year, access, order } = form.elements;
    let total = 0;
    const sorted = order.value === 'desc' ? years.slice().reverse() : years;
    for (const group of sorted) {
      let shown = 0;
      for (const section of group.querySelectorAll('.net-pyq-section')) {
        let n = 0;
        for (const row of section.querySelectorAll('li[data-access]')) {
          row.hidden = !!access.value && row.dataset.access !== access.value;
          if (!row.hidden) n++;
        }
        section.hidden = !n;
        section.querySelector('small').textContent = count(n) + ', oldest first';
        shown += n;
      }
      group.hidden = !shown || !!year.value && group.dataset.year !== year.value;
      group.querySelector('summary small').textContent = count(shown);
      if (!group.hidden) total += shown;
      group.open = true;
      list.appendChild(group);
    }
    form.querySelector('output').textContent = total ? count(total) + ' listed' : 'No match. Try another year or reset.';
  }
  // The list URL belongs to this history entry. Do not carry choices into a new visit.
  const defaults = { year: '', access: '', order: 'asc' };
  function save() {
    const url = new URL(location.href);
    for (const [key, fallback] of Object.entries(defaults)) {
      const value = form.elements[key].value;
      if (value === fallback) url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    }
    history.replaceState(history.state, '', url);
    update();
  }
  function restore() {
    const params = new URLSearchParams(location.search);
    for (const [key, fallback] of Object.entries(defaults)) {
      const field = form.elements[key];
      const value = params.get(key);
      field.value = Array.from(field.options).some(o => o.value === value) ? value : fallback;
    }
    update();
  }
  form.addEventListener('change', save);
  form.addEventListener('reset', () => setTimeout(save, 0));
  form.addEventListener('submit', e => e.preventDefault());
  // Browsers may restore controls after pageshow, without dispatching change.
  window.addEventListener('pageshow', () => setTimeout(restore, 0));
  window.addEventListener('popstate', () => setTimeout(restore, 0));
  restore();
  form.hidden = false;
})();
