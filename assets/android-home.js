/* Reuse the actual homepage search and h1 in the Android-only composition.
 * Nothing is moved or changed for a browser visitor or an installed PWA.
 */
(function () {
  'use strict';
  if (!document.documentElement.classList.contains('ak-android')) return;
  document.addEventListener('DOMContentLoaded', function () {
    var home = document.querySelector('.android-home');
    if (!home) return;
    var search = document.querySelector('.hero .searchbox');
    var heading = document.querySelector('.hero h1');
    if (!search || !heading) return;
    var searchPlace = document.createComment('Website search position');
    var headingPlace = document.createComment('Website heading position');
    search.before(searchPlace);
    heading.before(headingPlace);
    var input = search.querySelector('input');
    var placeholder = input.placeholder;
    var phone = window.matchMedia('(max-width:1023px)');
    function layout() {
      if (phone.matches) {
        home.querySelector('[data-android-search]').appendChild(search);
        home.querySelector('[data-android-heading]').appendChild(heading);
        input.placeholder = 'Search literature and exams';
        home.querySelectorAll('[data-android-src]').forEach(function (img) {
          img.src = img.getAttribute('data-android-src');
          img.removeAttribute('data-android-src');
        });
      } else {
        searchPlace.after(search);
        headingPlace.after(heading);
        input.placeholder = placeholder;
      }
      home.hidden = !phone.matches;
      document.body.classList.toggle('android-home-ready', phone.matches);
    }
    layout();
    phone.addEventListener('change', layout);

    // Keep auth.js and account-menu.js as the single source of login/notice
    // state. Guest icons are real links, not pretend unread notifications.
    var guest = document.querySelector('.homebar-guest');
    if (guest) {
      var links = [
        { href: '/login/?next=%2Fdashboard%2F', icon: 'bell', label: 'Log in to view notifications' },
        { href: '/login/?next=%2Faccount%2F', icon: 'user', label: 'Log in to your account' }
      ];
      links.forEach(function (item) {
        var a = document.createElement('a');
        a.className = 'android-guest-icon';
        a.href = item.href;
        a.setAttribute('aria-label', item.label);
        var img = document.createElement('img');
        img.src = '/assets/icons/android/' + item.icon + '.svg';
        img.width = 24; img.height = 24; img.alt = '';
        a.appendChild(img);
        guest.appendChild(a);
      });
    }
  });
})();
