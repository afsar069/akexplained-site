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
  form.addEventListener('change', update);
  form.addEventListener('reset', () => setTimeout(update, 0));
  form.addEventListener('submit', e => e.preventDefault());
  update();
  form.hidden = false;
})();
