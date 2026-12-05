// Keep both homepage banners available as ordinary links before this script runs.
(() => {
  const carousel = document.getElementById('all-access-offer');
  if (!carousel) return;

  const track = carousel.querySelector('.home-ads__track');
  const slides = [...track.children];
  const controls = carousel.querySelector('.home-ads__controls');
  const buttons = [...controls.querySelectorAll('[data-home-ads-show]')];
  const toggle = controls.querySelector('[data-home-ads-toggle]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let pausedByUser;
  let hovering = matchMedia('(any-hover: hover)').matches && carousel.matches(':hover');
  let focused = pausesOnFocus(document.activeElement);
  let active = 0;
  let timer;

  function isPaused() { return pausedByUser ?? motion.matches; }

  function pausesOnFocus(target) {
    // A click or tap on a stationary control should not block auto-advance after leaving it.
    return carousel.contains(target) && (track.contains(target) || target.matches(':focus-visible'));
  }

  function show(index) {
    active = index;
    track.dataset.activeSlide = index;
    slides.forEach((slide, i) => {
      slide.inert = i !== index;
      if (slide.inert) slide.setAttribute('aria-hidden', 'true');
      else slide.removeAttribute('aria-hidden');
    });
    buttons.forEach((button, i) => {
      if (i === index) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  }

  function schedule() {
    clearTimeout(timer);
    if (isPaused() || hovering || focused || document.hidden) return;
    timer = setTimeout(() => {
      show((active + 1) % slides.length);
      schedule();
    }, 5000);
  }

  function updatePlayback() {
    const action = isPaused() ? 'Play' : 'Pause';
    toggle.textContent = action;
    toggle.setAttribute('aria-label', `${action} banner rotation`);
    schedule();
  }

  buttons.forEach((button, index) => button.addEventListener('click', () => {
    // A pointer click may not focus the button in some browsers.
    if (slides[active].contains(document.activeElement)) button.focus({ preventScroll: true });
    show(index);
    schedule();
  }));
  toggle.addEventListener('click', () => {
    pausedByUser = !isPaused();
    updatePlayback();
  });
  carousel.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch') return;
    hovering = true;
    schedule();
  });
  carousel.addEventListener('pointerleave', event => {
    if (event.pointerType === 'touch') return;
    hovering = false;
    schedule();
  });
  carousel.addEventListener('focusin', event => {
    focused = pausesOnFocus(event.target);
    schedule();
  });
  carousel.addEventListener('focusout', event => {
    focused = pausesOnFocus(event.relatedTarget);
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', updatePlayback);

  show(0);
  carousel.setAttribute('aria-roledescription', 'carousel');
  slides.forEach(slide => slide.setAttribute('aria-roledescription', 'slide'));
  controls.hidden = false;
  updatePlayback();
})();
