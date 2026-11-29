/* ==========================================================
   AK Explained — profile photo helper (shared)
   ----------------------------------------------------------
   Student apni photo chun sakta hai; yahin browser me usse ek
   chhoti SQUARE WebP me badal dete hain. Sirf utna hi hissa liya
   jaata hai jitna DP (profile picture) me dikhta hai — beech ka
   square crop — baaki kaat diya jaata hai. Takda compress: nishana
   ~20-30 KB, bucket khud 100 KB se badi ya non-WebP file reject
   karta hai (hard gate). File Supabase Storage ke `avatars` bucket
   me jaati hai; database me sirf uska chhota path "<uid>/<ts>.webp".

   Ye file sirf compression + URL banane ke chhote helpers deta hai.
   Asli upload/remove account.js (apni jagah) aur admin.js (moderation)
   karte hain, kyunki unke paas logged-in Supabase client hota hai.

   Display ki priority har jagah ek jaisi: uploaded photo > chosen
   avatar > default graduation cap. URL helper auth.js ke hi helpers
   ko aage badhata hai, taaki ek hi jagah se tay ho.
   ========================================================== */
(function () {
  'use strict';

  var SIZE = 288;                 // square px — crisp for the biggest DP (dashboard 164px) and keeps files tiny
  var TARGET_BYTES = 30 * 1024;   // nishana: 20-30 KB (owner, 2026-11-29)
  var MAX_BYTES = 100 * 1024;     // hard cap (bucket limit is the same)

  // File -> { blob, bytes } (square, centre-cropped, WebP). Rejects a non-image.
  // It squeezes quality (then, only if it must, the square's size) until the file is at
  // or under ~30 KB; the smallest step is a few KB, so it never returns anything near 100 KB.
  function toSquareWebp(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//.test(file.type || '')) {
        return reject(new Error('Please choose an image file.'));
      }
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        // Lower qualities first (keep the full DP size as long as we can), then shrink the square.
        var sides = [SIZE, 256, 224, 192, 160];
        var qualities = [0.82, 0.74, 0.66, 0.58, 0.5, 0.42, 0.36];
        var canvas = document.createElement('canvas');
        var si = 0, qi = 0;

        // Centre square crop from the source — only the part the DP shows, rest kaat do.
        var srcW = img.naturalWidth, srcH = img.naturalHeight;
        if (!srcW || !srcH) return reject(new Error('That picture could not be read.'));
        var side = Math.min(srcW, srcH);
        var sx = Math.round((srcW - side) / 2);
        var sy = Math.round((srcH - side) / 2);

        function attempt() {
          var s = sides[si];
          canvas.width = s; canvas.height = s;
          var ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, s, s);
          ctx.drawImage(img, sx, sy, side, side, 0, 0, s, s);
          canvas.toBlob(function (blob) {
            if (!blob) return reject(new Error('That picture could not be read.'));
            if (blob.size <= TARGET_BYTES) return resolve({ blob: blob, bytes: blob.size });
            qi++;
            if (qi >= qualities.length) { qi = 0; si++; }
            if (si >= sides.length) return resolve({ blob: blob, bytes: blob.size }); // smallest we managed
            attempt();
          }, 'image/webp', qualities[qi]);
        }
        attempt();
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('That picture could not be read.')); };
      img.src = url;
    });
  }

  // The object path we always write: the student's own folder, a fresh name each time
  // (so the public URL changes and no stale photo is cached).
  function newPath(uid) { return uid + '/' + Date.now() + '.webp'; }

  // Public URL of a stored photo ('' if none). Reuse auth.js's helper when it is loaded.
  function publicUrl(path) {
    if (window.akAuth && window.akAuth.photoUrl) return window.akAuth.photoUrl(path);
    var cfg = window.AK_SUPABASE || {};
    if (!path || !cfg.url || cfg.url.indexOf('__') === 0) return '';
    return cfg.url.replace(/\/+$/, '') + '/storage/v1/object/public/avatars/' + path;
  }

  // The picture to show: photo first, else chosen avatar, else default cap.
  function pictureUrl(path, avatarId) {
    if (window.akAuth && window.akAuth.pictureUrl) return window.akAuth.pictureUrl(path, avatarId);
    var p = publicUrl(path);
    if (p) return p;
    return (window.akAvatars && window.akAvatars.url) ? window.akAvatars.url(avatarId) : '/assets/avatars/default.svg';
  }

  // If a photo <img> fails (file gone / admin removed), fall back to the avatar once.
  function wireFallback(img, avatarId) {
    if (!img) return;
    img.onerror = function () {
      this.onerror = null;
      this.src = (window.akAvatars && window.akAvatars.url) ? window.akAvatars.url(avatarId) : '/assets/avatars/default.svg';
    };
  }

  window.akPhoto = {
    SIZE: SIZE,
    TARGET_BYTES: TARGET_BYTES,
    MAX_BYTES: MAX_BYTES,
    toSquareWebp: toSquareWebp,
    newPath: newPath,
    publicUrl: publicUrl,
    pictureUrl: pictureUrl,
    wireFallback: wireFallback
  };
})();
