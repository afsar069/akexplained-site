/* ==========================================================
   AK Explained — account page
   Runs only on /account/. Requires a logged-in user.
   ========================================================== */
(function () {
  'use strict';

  function waitForAuth(cb) {
    var tries = 0;
    (function check() {
      if (window.akAuth) return cb(window.akAuth);
      if (tries++ > 150) return cb(null);
      setTimeout(check, 30);
    })();
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var notice = document.getElementById('acctNotice');
    var body   = document.getElementById('acctBody');

    waitForAuth(function (auth) {
      if (!auth || !auth.configured) {
        notice.hidden = false;
        notice.textContent = 'Accounts are not switched on yet. Please check back soon.';
        return;
      }
      var client = auth.client;

      auth.session().then(function (session) {
        if (!session || !session.user) { location.replace('/login/'); return; }
        body.hidden = false;
        var user = session.user;
        loadName(client, auth, user);
        loadPicture(client, auth, user);
        loadExams(client, user);
        wireLogout(client);
        wireDelete(client, auth);
      });
    });

    function loadName(client, auth, user) {
      var input = document.getElementById('nameInput');
      var form = document.getElementById('nameForm');
      var saved = document.getElementById('nameSaved');
      var box = form.querySelector('.formerror');
      var button = form.querySelector('button[type=submit]');
      var handleField = document.getElementById('account-quote-handle-field');
      var handleInput = document.getElementById('account-quote-handle');

      async function quoteProfile(action, fields) {
        var session = await auth.session(), config = window.AK_SUPABASE;
        if (!session?.access_token || !config?.url || !config?.publishableKey) throw Error('Please sign in again.');
        var response = await fetch(config.url.replace(/\/+$/, '') + '/functions/v1/quote-wall', {
          method: 'POST', cache: 'no-store',
          headers: { Authorization: 'Bearer ' + session.access_token, apikey: config.publishableKey, 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: action, ...fields })
        });
        var data = await response.json();
        if (!response.ok) throw Error(data.error || 'Could not save your literary profile.');
        return data;
      }

      if (handleField && document.querySelector('meta[name="ak-quote-wall-beta"][content="enabled"]')) {
        quoteProfile('status').then(function (data) {
          if (data.profile?.handle && !data.profile.is_suspended) {
            handleInput.value = data.profile.handle;
            handleField.hidden = false;
            document.getElementById('account-quote-profile').hidden = false;
            button.textContent = 'Save profile';
          }
        }).catch(function () { /* The account name can still be edited if Quote Wall is offline. */ });
      }

      client.from('profiles').select('display_name').eq('id', user.id).maybeSingle()
        .then(function (res) {
          if (!input.value) input.value = (res.data && res.data.display_name) || auth.nameFrom(user, '');
        });

      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        box.hidden = true; saved.hidden = true;
        var name = input.value.trim();
        if (!name) { box.textContent = 'Please enter a name.'; box.hidden = false; return; }
        button.disabled = true;
        try {
          if (handleField && !handleField.hidden) {
            var handle = handleInput.value.trim().replace(/^@/, '').toLowerCase();
            await quoteProfile('update_profile', { handle: handle, displayName: name });
            handleInput.value = handle;
          } else {
            var result = await client.from('profiles').update({ display_name: name }).eq('id', user.id);
            if (result.error) throw result.error;
          }
          auth.cacheName(name);
          if (auth.refreshHeader) auth.session().then(auth.refreshHeader);
          saved.hidden = false;
          setTimeout(function () { saved.hidden = true; }, 2500);
        } catch (err) {
          box.textContent = (err && err.message) || 'Could not save.';
          box.hidden = false;
        } finally {
          button.disabled = false;
        }
      });
    }

    // Your picture: upload your own photo (goes to Supabase Storage), or pick a
    // ready-made avatar. A photo wins over the avatar wherever a picture is shown.
    function loadPicture(client, auth, user) {
      var grid    = document.getElementById('avatarGrid');
      var saved   = document.getElementById('avatarSaved');
      var nowImg  = document.getElementById('pictureNow');
      var fileIn  = document.getElementById('photoFile');
      var upLabel = document.getElementById('photoUpLabel');
      var removeBtn = document.getElementById('photoRemove');
      var photoMsg  = document.getElementById('photoMsg');
      if (!grid || !window.akAvatars) return;

      var state = { avatar: '', photo: '' };

      function tell(kind, text) {
        if (!photoMsg) return;
        photoMsg.textContent = text || '';
        photoMsg.className = 'small photopick-msg' + (kind ? ' ' + kind : '');
        photoMsg.hidden = !text;
      }

      // Show the picture that actually shows elsewhere: photo first, else avatar, else cap.
      function paintNow() {
        if (nowImg) {
          if (window.akPhoto) window.akPhoto.wireFallback(nowImg, state.avatar);
          nowImg.src = window.akPhoto
            ? window.akPhoto.pictureUrl(state.photo, state.avatar)
            : window.akAvatars.url(state.avatar);
        }
        if (removeBtn) removeBtn.hidden = !state.photo;
        if (upLabel) upLabel.textContent = state.photo ? 'Change photo' : 'Upload a photo';
      }

      function flashSaved() {
        if (!saved) return;
        saved.hidden = false;
        setTimeout(function () { saved.hidden = true; }, 2000);
      }

      // Keep the header/dashboard in step after any change.
      function syncHeader() {
        if (auth.cachePhoto) auth.cachePhoto(state.photo);
        if (auth.refreshHeader) auth.session().then(auth.refreshHeader);
      }

      function buildPicker() {
        window.akAvatars.buildPicker(grid, state.avatar, function (id) {
          state.avatar = id || '';
          // '' = default (graduation cap) -> null; warna character id. Avatar hamesha
          // save hota hai (photo hatao to yahi fallback banta hai).
          client.from('profiles').update({ avatar_id: id || null }).eq('id', user.id)
            .then(function (res) { if (!res.error) { flashSaved(); } }, function () {});
          paintNow();           // photo na ho to turant badla dikhe
          syncHeader();
        });
      }

      // ---- upload a photo ----
      if (fileIn) {
        fileIn.addEventListener('change', function () {
          var file = fileIn.files && fileIn.files[0];
          fileIn.value = '';                       // same file dobara chun sako
          if (!file || !window.akPhoto) return;
          tell('', 'Getting your photo ready…');
          if (upLabel) upLabel.textContent = 'Working…';

          window.akPhoto.toSquareWebp(file).then(function (out) {
            var path = window.akPhoto.newPath(user.id);
            return client.storage.from('avatars')
              .upload(path, out.blob, { contentType: 'image/webp', upsert: false })
              .then(function (res) {
                if (res.error) throw new Error(res.error.message || 'upload failed');
                return client.from('profiles').update({ photo_path: path }).eq('id', user.id)
                  .then(function (r2) {
                    if (r2.error) {
                      // DB ne mana kiya: abhi-abhi chadhi file wapas hata do, taaki anaath na rahe.
                      client.storage.from('avatars').remove([path]);
                      throw new Error(r2.error.message || 'could not save');
                    }
                    var old = state.photo;
                    state.photo = path;
                    if (old && old !== path) client.storage.from('avatars').remove([old]);
                    paintNow(); syncHeader();
                    tell('ok', 'Your photo is set.');
                    setTimeout(function () { tell('', ''); }, 2500);
                  });
              });
          }).catch(function (err) {
            if (upLabel) upLabel.textContent = state.photo ? 'Change photo' : 'Upload a photo';
            tell('bad', friendly(err));
          });
        });
      }

      // ---- remove the photo ----
      if (removeBtn) {
        removeBtn.addEventListener('click', function () {
          if (!state.photo) return;
          var old = state.photo;
          removeBtn.disabled = true;
          tell('', 'Removing…');
          client.from('profiles').update({ photo_path: null }).eq('id', user.id)
            .then(function (res) {
              removeBtn.disabled = false;
              if (res.error) { tell('bad', 'Could not remove it. Please try again.'); return; }
              state.photo = '';
              client.storage.from('avatars').remove([old]);   // best-effort file cleanup
              paintNow(); syncHeader();
              tell('ok', 'Photo removed. Your ready-made picture shows now.');
              setTimeout(function () { tell('', ''); }, 2500);
            }, function () {
              removeBtn.disabled = false;
              tell('bad', 'Could not remove it. Please try again.');
            });
        });
      }

      function friendly(err) {
        var m = (err && err.message) || '';
        if (/exceeded|maximum|size|too large|413/i.test(m)) return 'That photo is too large even after shrinking. Please try a different one.';
        if (/mime|type|image\/webp|invalid/i.test(m)) return 'That file type is not allowed. Please choose a photo.';
        if (/network|fetch|failed to/i.test(m)) return 'Could not reach the server. Check your connection and try again.';
        return 'Sorry, that did not work. Please try a different photo.';
      }

      // Load the current picture, then build everything.
      client.from('profiles').select('avatar_id, photo_path').eq('id', user.id).maybeSingle()
        .then(function (res) {
          var d = (res && res.data) || {};
          state.avatar = d.avatar_id || '';
          state.photo  = d.photo_path || '';
          buildPicker(); paintNow();
        }, function () { buildPicker(); paintNow(); });
    }

    function loadExams(client, user) {
      var list = document.getElementById('examList');
      // Join exams for display names, mark the primary one.
      client.from('user_exams')
        .select('exam_id, is_primary, exams ( name, kind, institution, level )')
        .eq('user_id', user.id)
        .then(function (res) {
          if (res.error) { list.innerHTML = '<li class="small">Could not load your paths.</li>'; return; }
          var rows = res.data || [];
          if (!rows.length) {
            list.innerHTML = '<li class="small">You have not picked a path yet. ' +
              '<a href="/login/?path=1">Choose one</a>.</li>';
            return;
          }
          // Primary first, then the rest.
          rows.sort(function (a, b) { return (b.is_primary ? 1 : 0) - (a.is_primary ? 1 : 0); });
          list.innerHTML = rows.map(function (r) {
            var e = r.exams || {};
            var name = e.name || r.exam_id;
            return '<li class="examitem">' +
              '<span class="examname">' + esc(name) + '</span>' +
              (r.is_primary ? '<span class="primtag">Main path</span>' : '') +
              '</li>';
          }).join('');
        });
    }

    // Account delete: browser sirf token bhejta hai; asli delete Edge Function `delete-account` karta hai
    // (supabase/functions/delete-account). Baaki data cascade se apne-aap hat jaata hai.
    function wireDelete(client, auth) {
      var openBtn = document.getElementById('deleteBtn');
      var panel   = document.getElementById('deletePanel');
      var input   = document.getElementById('delConfirm');
      var go      = document.getElementById('delGo');
      var cancel  = document.getElementById('delCancel');
      var box     = document.getElementById('delError');
      if (!openBtn || !panel) return;

      function close() {
        panel.hidden = true; box.hidden = true; input.value = ''; go.disabled = true;
        openBtn.hidden = false; openBtn.setAttribute('aria-expanded', 'false');
        openBtn.focus({ preventScroll: true });
      }
      openBtn.addEventListener('click', function () {
        panel.hidden = false; openBtn.hidden = true; openBtn.setAttribute('aria-expanded', 'true');
        input.focus({ preventScroll: true });
      });
      cancel.addEventListener('click', close);
      panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
      input.addEventListener('input', function () {
        go.disabled = input.value.trim() !== 'DELETE';
      });

      function fail(msg) {
        box.textContent = msg; box.hidden = false;
        go.disabled = input.value.trim() !== 'DELETE'; cancel.disabled = false; go.textContent = 'Delete everything';
      }

      go.addEventListener('click', function () {
        if (input.value.trim() !== 'DELETE') return;
        box.hidden = true; go.disabled = true; cancel.disabled = true; go.textContent = 'Deleting…';
        var cfg = window.AK_SUPABASE || {};
        client.auth.getSession().then(function (r) {
          var token = r && r.data && r.data.session && r.data.session.access_token;
          if (!token) { fail('Please log in again, then try once more.'); return; }
          return fetch(cfg.url + '/functions/v1/delete-account', {
            method: 'POST',
            headers: { 'Authorization': 'Bearer ' + token, 'apikey': cfg.publishableKey, 'Content-Type': 'application/json' },
            body: JSON.stringify({ confirm: 'DELETE' })
          }).then(function (res) {
            if (!res.ok) { fail('We could not delete your account. Please try again in a moment.'); return; }
            done(client, r.data.session.user?.id);
          });
        }).catch(function () {
          fail('We could not reach the server. Check your connection and try again.');
        });
      });
    }

    function done(client, userId) {
      // Account ab server par nahi hai; is browser ka saved data bhi saaf karo.
      var finish = function () {
        try {
          var gone = [];
          for (var i = 0; i < localStorage.length; i++) {
            var k = localStorage.key(i);
            if (k && (k.indexOf('ak:') === 0 || k.indexOf('akd:') === 0 || (userId && k.startsWith('ak-local:' + userId + ':')))) gone.push(k);
          }
          gone.forEach(function (k) { localStorage.removeItem(k); });
        } catch (e) {}
        document.getElementById('acctBody').hidden = true;
        var notice = document.getElementById('acctNotice');
        notice.hidden = false;
        notice.innerHTML = 'Your account and all your data have been deleted. <a href="/">Go to the home page</a>.';
        notice.setAttribute('tabindex', '-1');
        notice.focus({ preventScroll: true });
      };
      client.auth.signOut({ scope: 'local' }).then(finish, finish);
    }

    function wireLogout(client) {
      document.getElementById('logoutBtn').addEventListener('click', function () {
        var btn = this;
        btn.disabled = true; btn.textContent = 'Logging out…';
        client.auth.signOut().then(function () {
          try { localStorage.removeItem('ak:name'); } catch (e) {}
          location.replace('/');
        }).catch(function () {
          btn.disabled = false; btn.textContent = 'Log out';
        });
      });
    }
  });
})();
