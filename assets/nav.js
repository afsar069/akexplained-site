/* ==========================================================
   AK Explained — sidebar menu
   Desktop: always open on the left.  Mobile: hamburger drawer.
   ========================================================== */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    /* App tab bar (installed app only, see "APP MODE" in site.css): mark the tab you are on.
       Done first, so it works even on a page with no sidebar. Home is only the home page
       itself; the other tabs cover everything under their folder. */
    (function () {
      const bar = document.querySelector('.app-tabs');
      const quoteWallEnabled = location.pathname.indexOf('/quote-wall/') === 0 || !!document.querySelector('meta[name="ak-quote-wall-beta"][content="enabled"]');
      if(quoteWallEnabled && bar && !bar.querySelector('[data-tab="feed"]')){const home=bar.querySelector('[data-tab="home"]');if(home){const feed=document.createElement('a');feed.href='/quote-wall/';feed.dataset.tab='feed';feed.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/></svg><span>Feed</span>';home.after(feed);}}
      const tabs = document.querySelectorAll('.app-tabs a[data-tab]');
      if (!tabs.length) return;
      const android = document.documentElement.classList.contains('ak-android');
      if (android) {
        const header = document.querySelector('.site-header');
        if (header && !document.querySelector('.android-header-backdrop')) {
          const backdrop = document.createElement('div');
          backdrop.className = 'android-header-backdrop';
          backdrop.setAttribute('aria-hidden', 'true');
          header.before(backdrop);
        }
        const symbols = {home:'●',feed:'▣',notes:'▤',quizzes:'◈',dashboard:'▥'};
        tabs.forEach(function (tab, index) {
          if (tab.getAttribute('data-tab') === 'notes') tab.setAttribute('href', '/english-literature/');
          if (tab.getAttribute('data-tab') === 'quizzes') tab.setAttribute('href', '/quizzes/mcq/');
          const symbol = document.createElement('span');
          symbol.className = 'android-tab-symbol';
          symbol.setAttribute('aria-hidden', 'true');
          symbol.textContent = symbols[tab.getAttribute('data-tab')] || '';
          tab.prepend(symbol);
        });
        const tagline = document.querySelector('.topbar .tagline');
        if (tagline) tagline.textContent = 'The Students’ Library';
      }
      const p = location.pathname.replace(/\/+$/, '/') || '/';
      const on = p === '/' ? 'home'
        : p.indexOf('/quote-wall/') === 0 ? 'feed'
        : p.indexOf('/notes/') === 0 || (android && p.indexOf('/english-literature/') === 0) ? 'notes'
        : p.indexOf('/quizzes/') === 0 ? 'quizzes'
        : p.indexOf('/dashboard/') === 0 ? 'dashboard' : '';
      tabs.forEach(function (a) {
        if (a.getAttribute('data-tab') === on) a.setAttribute('aria-current', 'page');
      });
    })();

    const body = document.body;
    const btn = document.getElementById('navToggle');
    const nav = document.getElementById('sideNav');
    const scrim = document.getElementById('navScrim');
    if (!btn || !nav) return;

    function setOpen(open) {
      body.classList.toggle('nav-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }

    btn.addEventListener('click', function () {
      setOpen(!body.classList.contains('nav-open'));
    });

    if (scrim) scrim.addEventListener('click', function () { setOpen(false); });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && body.classList.contains('nav-open')) {
        setOpen(false);
        btn.focus();
      }
    });

    // Following a link on mobile should close the drawer behind you.
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && window.matchMedia('(max-width:1023px)').matches) setOpen(false);
    });

    /* Submenus (Exams, Quizzes) — click to expand, keyboard friendly. */
    nav.querySelectorAll('.subtoggle').forEach(function (t) {
      t.addEventListener('click', function () {
        const group = t.closest('.navgroup');
        const open = group.classList.toggle('open');
        t.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });

    /* Mark the page you are on. Thik woh link na mile — jaise
       /quizzes/mcq/old-english/ — to uske sabse nazdeeki parent ko
       mark karo, taaki andar ke page par bhi menu me jagah dikhe. */
    const here = location.pathname.replace(/\/+$/, '/') || '/';
    const links = Array.prototype.slice.call(nav.querySelectorAll('ul a[href]'));
    let best = null;

    links.forEach(function (a) {
      const href = a.getAttribute('href');
      if (href === here) { best = a; return; }
      if (best && best.getAttribute('href') === here) return;
      /* Home ("/") sab ka parent hai, usse kabhi nahi chunte. */
      if (href !== '/' && here.indexOf(href) === 0 &&
          (!best || href.length > best.getAttribute('href').length)) best = a;
    });

    if (best) {
      best.setAttribute('aria-current', 'page');
      const group = best.closest('.navgroup');
      if (group) { group.classList.add('open'); }
    }
  });
})();
