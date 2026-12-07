// The cached fallback carries its own Android shell, without needing a network
// request for CSS or navigation scripts. Browser/PWA fallback styling stays local.
const fs = require('fs');
const path = require('path');

module.exports = function buildOfflineShell(root, output, header) {
  const read = name => fs.readFileSync(path.join(root, name), 'utf8');
  const site = read('assets/site.css');
  const end = site.indexOf('\nmain{display:block}');
  if (end < 0) throw new Error('Offline shell: shared header CSS boundary missing');
  const css = site.slice(0, end) + '\n' + read('assets/android-home.css') +
    '\nhtml.ak-android body{display:block;padding:calc(82px + env(safe-area-inset-top,0px)) 0 calc(70px + env(safe-area-inset-bottom,0px))}' +
    '\nhtml.ak-android .box{margin:30px auto;padding:20px}' +
    '\nhtml.ak-android .site-header img{margin:0}';
  const head = '<style>.android-offline-shell{display:none}html.ak-android .android-offline-shell{display:contents}</style>' +
    '<script>' + read('assets/android-mode.js') + '\nif(document.documentElement.classList.contains("ak-android")){' +
    'const style=document.createElement("style");style.textContent=' + JSON.stringify(css).replace(/</g, '\\u003c') +
    ';document.head.appendChild(style);}</script>';
  const html = read('offline.html')
    .replace('</head>', head + '\n</head>')
    .replace('<body>', '<body>\n<div class="android-offline-shell">' + header + '</div>')
    .replace('</body>', '<script>' + read('assets/nav.js') + '</script>\n</body>');
  fs.writeFileSync(path.join(output, 'offline.html'), html);
};
