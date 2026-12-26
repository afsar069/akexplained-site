(function () {
  const units = Array.from(document.querySelectorAll('.net-syllabus-unit'));
  const links = Array.from(document.querySelectorAll('.net-study-links a'));

  function remember() {
    const active = document.activeElement;
    const link = links.indexOf(active);
    const view = {
      open: units.map(unit => unit.open),
      link,
      offset: link < 0 ? null : active.getBoundingClientRect().top,
      y: window.scrollY
    };
    history.replaceState({ ...history.state, netSyllabus: view }, '');
  }

  // Save only this visit. A new tab or fresh syllabus visit keeps its usual defaults.
  function restore() {
    const view = history.state?.netSyllabus;
    if (!view) return;
    units.forEach((unit, index) => {
      if (typeof view.open[index] === 'boolean') unit.open = view.open[index];
    });
    const link = links[view.link];
    if (link) link.focus({ preventScroll: true });
    const y = link ? window.scrollY + link.getBoundingClientRect().top - view.offset : view.y;
    window.scrollTo({ top: y, behavior: 'instant' });
  }
  window.addEventListener('pagehide', remember);
  window.addEventListener('pageshow', () => {
    if (history.state?.netSyllabus) requestAnimationFrame(restore);
  });
})();
