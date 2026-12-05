// Keep both homepage banners available as ordinary links before this script runs.
(() => {
  const carousel = document.getElementById('all-access-offer');
  if (!carousel) return;

  const track = carousel.querySelector('.home-ads__track');
  const slides = [...track.children];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let hovering = matchMedia('(any-hover: hover)').matches && carousel.matches(':hover');
  let focused = carousel.contains(document.activeElement);
  let active = 0;
  let timer;

  function show(index) {
    active = index;
    track.dataset.activeSlide = index;
    slides.forEach((slide, i) => {
      slide.inert = i !== index;
      if (slide.inert) slide.setAttribute('aria-hidden', 'true');
      else slide.removeAttribute('aria-hidden');
    });
  }

  function schedule() {
    clearTimeout(timer);
    if (motion.matches || hovering || focused || document.hidden) return;
    timer = setTimeout(() => {
      show((active + 1) % slides.length);
      schedule();
    }, 5000);
  }

  function updateMotion() {
    if (motion.matches) {
      // Both banners remain available when automatic rotation is disabled.
      delete track.dataset.activeSlide;
      slides.forEach(slide => {
        slide.inert = false;
        slide.removeAttribute('aria-hidden');
      });
    } else {
      const focusedSlide = slides.findIndex(slide => slide.contains(document.activeElement));
      show(focusedSlide < 0 ? active : focusedSlide);
    }
    schedule();
  }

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
  carousel.addEventListener('focusin', () => {
    focused = true;
    schedule();
  });
  carousel.addEventListener('focusout', event => {
    focused = carousel.contains(event.relatedTarget);
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', updateMotion);

  carousel.setAttribute('aria-roledescription', 'carousel');
  slides.forEach(slide => slide.setAttribute('aria-roledescription', 'slide'));
  updateMotion();
})();
