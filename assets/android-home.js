/* Play Store home: reuse search, auth and the public review feed. */
(function () {
  'use strict';
  if (!document.documentElement.classList.contains('ak-android')) return;
  document.addEventListener('DOMContentLoaded', function () {
    var home = document.querySelector('.android-home');
    var search = document.querySelector('.hero .searchbox');
    var heading = document.querySelector('.hero h1');
    if (!home || !search || !heading) return;
    var searchPlace = document.createComment('Website search position');
    var headingPlace = document.createComment('Website heading position');
    search.before(searchPlace);
    heading.before(headingPlace);
    var originalHeading = heading.innerHTML;
    var tagline = document.querySelector('.topbar .tagline');
    var originalTagline = tagline ? tagline.textContent : '';
    var input = search.querySelector('input');
    var placeholder = input.placeholder;
    var phone = window.matchMedia('(max-width:1023px)');
    var active = false;
    function layout() {
      if (phone.matches) {
        home.querySelector('[data-android-search]').appendChild(search);
        home.querySelector('[data-android-heading]').appendChild(heading);
        heading.textContent = 'English Literature for\nNET/JRF, SET & More.';
        if (tagline) tagline.textContent = 'The Students’ Library';
        input.placeholder = 'Search authors, ages, quizzes…';
        home.querySelectorAll('[data-android-src]').forEach(function (img) {
          img.src = img.getAttribute('data-android-src');
          img.removeAttribute('data-android-src');
        });
      } else if (active) {
        searchPlace.after(search);
        headingPlace.after(heading);
        heading.innerHTML = originalHeading;
        if (tagline) tagline.textContent = originalTagline;
        input.placeholder = placeholder;
      }
      active = phone.matches;
      home.hidden = !active;
      document.body.classList.toggle('android-home-ready', active);
    }
    layout();
    phone.addEventListener('change', layout);

    // Keep the existing four destinations and their current-tab marking.
    var symbols = ['●', '▤', '◈', '▥'];
    document.querySelectorAll('.app-tabs a').forEach(function (tab, i) {
      var symbol = document.createElement('span');
      symbol.className = 'android-tab-symbol';
      symbol.setAttribute('aria-hidden', 'true');
      symbol.textContent = symbols[i] || '';
      tab.prepend(symbol);
    });

    // home.js is the only reader of public.reviews. Use its real, escaped
    // cards instead of publishing the sample review from the design.
    var source = document.getElementById('reviewTrack');
    var carousel = home.querySelector('.android-review-carousel');
    if (!source || !carousel) return;
    var list = carousel.querySelector('.android-review-list');
    var dots = carousel.querySelector('.android-review-dots');
    var cards = [], current = 0, timer = null;
    var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    function stop() { if (timer) window.clearInterval(timer); timer = null; }
    function start() {
      stop();
      if (cards.length > 1 && active && !motion.matches && !document.hidden &&
          !carousel.matches(':hover') && !carousel.contains(document.activeElement)) {
        timer = window.setInterval(function () { show((current + 1) % cards.length); }, 7000);
      }
    }
    function show(index) {
      current = index;
      cards.forEach(function (card, i) { card.hidden = i !== index; });
      Array.from(dots.children).forEach(function (button, i) {
        button.setAttribute('aria-pressed', String(i === index));
      });
    }
    function text(parent, selector) {
      var node = parent.querySelector(selector);
      return node ? node.textContent : '';
    }
    function element(tag, className, content) {
      var node = document.createElement(tag);
      node.className = className;
      if (content) node.textContent = content;
      return node;
    }
    function render() {
      stop();
      list.replaceChildren();
      dots.replaceChildren();
      cards = [];
      Array.from(source.children).filter(function (card) {
        return card.classList.contains('rvcard') && !card.classList.contains('placeholder');
      }).forEach(function (review, index) {
        var card = element('article', 'android-review');
        var name = text(review, '.who b');
        card.setAttribute('aria-label', 'Review ' + (index + 1) + ' by ' + name);
        var rating = element('p', 'android-review-stars');
        var originalStars = review.querySelector('.stars');
        if (originalStars) Array.from(originalStars.childNodes).forEach(function (node) { rating.append(node.cloneNode(true)); });
        card.append(rating);
        var title = text(review, '.rvhead');
        if (title) card.append(element('h4', 'android-review-heading', title));
        var copy = element('p', 'android-review-copy', text(review, '.txt'));
        card.append(copy);
        var more = element('button', 'android-review-more', 'Read more');
        more.type = 'button';
        more.hidden = copy.textContent.length < 140;
        more.setAttribute('aria-expanded', 'false');
        more.addEventListener('click', function () {
          var expanded = more.getAttribute('aria-expanded') !== 'true';
          more.setAttribute('aria-expanded', String(expanded));
          more.textContent = expanded ? 'Show less' : 'Read more';
          copy.classList.toggle('expanded', expanded);
          stop();
        });
        card.append(more);
        var footer = element('footer', 'android-review-footer');
        footer.append(element('strong', 'android-review-name', name));
        footer.append(element('span', 'android-review-role', text(review, '.who i')));
        var report = review.querySelector('.rvflag');
        if (report) {
          var flag = report.cloneNode(true);
          flag.className = 'android-review-report';
          footer.append(flag);
        }
        card.append(footer);
        list.append(card);
        cards.push(card);
        var dot = element('button', 'android-review-dot');
        dot.type = 'button';
        dot.setAttribute('aria-label', 'Show review ' + (index + 1));
        dot.addEventListener('click', function () { show(index); stop(); });
        dots.append(dot);
      });
      if (!cards.length) {
        list.append(element('p', 'android-review-empty', 'Your review could help another student. Share your experience using Write a Review.'));
      } else {
        show(0);
        start();
      }
    }
    new MutationObserver(render).observe(source, { childList: true });
    if (source.children.length) render();
    carousel.addEventListener('mouseenter', stop);
    carousel.addEventListener('mouseleave', start);
    carousel.addEventListener('focusin', stop);
    carousel.addEventListener('focusout', function () { window.setTimeout(start, 0); });
    document.addEventListener('visibilitychange', start);
    motion.addEventListener('change', start);
    phone.addEventListener('change', start);
  });
})();
