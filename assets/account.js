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
    const by = id => document.getElementById(id);
    var notice = by('acctNotice');
    var body   = document.getElementById('acctBody');

    waitForAuth(function (auth) {
      if (!auth || !auth.configured) {
        notice.hidden = false;
        notice.textContent = 'Accounts are not switched on yet. Please check back soon.';
        return;
      }
      var client = auth.client;

      auth.session().then(function (session) {
        if (!session || !session.user) { location.replace('/login/?next=' + encodeURIComponent(location.pathname + location.hash)); return; }
        notice.hidden = true;
        body.hidden = false;
        var user = session.user;
        wireSections(auth, user);
        loadName(client, auth, user);
        loadPicture(client, auth, user);
        loadExams(client, user);
        wireLogout(client);
        wireDelete(client, auth, user);
      }).catch(() => {
        body.hidden = true;
        notice.hidden = false;
        notice.textContent = 'Could not load your account. Please reload to try again.';
      });
    });

    function wireSections(auth, user) {
      const client = auth.client;
      by('accountEmail').textContent = user.email || 'Signed in';
      function openSection() {
        const section = by(location.hash.slice(1));
        if (!section?.matches('.account-sections details')) return;
        section.open = true;
        section.querySelector('summary').focus({preventScroll:true});
        section.scrollIntoView({block:'nearest'});
      }
      openSection();
      window.addEventListener('hashchange', openSection);
      for (const link of body.querySelectorAll('a[href^="#"]')) {
        link.onclick = () => { if (link.hash === location.hash) openSection(); };
      }
      by('otherSessions').onclick = async function () {
        this.disabled = true;
        try {
          const {error} = await client.auth.signOut({scope:'others'});
          if (error) throw error;
          by('securityNotice').textContent = 'Other sessions will end when their current access tokens expire.';
        } catch {
          by('securityNotice').textContent = 'Could not sign out other devices. Try again.';
        } finally { this.disabled = false; }
      };
      const plan = by('accountPlan'), label = by('planLabel'), status = by('passStatus');
      const retry = by('retryPlan');
      let checking = false, planTimer;
      async function passStatus() {
        if (checking || body.hidden) return;
        checking = true;
        clearTimeout(planTimer);
        retry.disabled = true;
        try {
          // Admins can read other passes too. Only the signed-in user's pass sets this label.
          const {data,error} = await client.from('passes').select('starts_at, ends_at')
            .eq('user_id', user.id).gt('ends_at', new Date().toISOString()).order('ends_at',{ascending:false});
          if (error || !Array.isArray(data)) throw error;
          const now = Date.now();
          let until = 0, next = Infinity;
          for (const row of data) {
            const start = Date.parse(row.starts_at), end = Date.parse(row.ends_at);
            if (!Number.isFinite(start) || !Number.isFinite(end)) throw Error('Invalid pass dates');
            if (end <= now || end <= start) continue;
            if (start <= now) until = Math.max(until, end);
            else next = Math.min(next, start);
          }
          const date = value => new Date(value).toLocaleDateString('en-GB',{dateStyle:'medium'});
          plan.dataset.plan = until ? 'paid' : 'free';
          label.textContent = until ? 'Paid Learner Plan' : 'Free Beginner Plan';
          status.textContent = until ? 'All Access is active until ' + date(until) + '.'
            : Number.isFinite(next) ? 'Your next pass starts on ' + date(next) + '.' : 'You have no active All Access pass.';
          retry.hidden = true;
          // A pass can start or expire while the account page stays open.
          const change = until || next;
          if (Number.isFinite(change)) planTimer = setTimeout(passStatus, Math.min(change - now, 2147483647));
        } catch {
          delete plan.dataset.plan;
          label.textContent = 'Check my plan';
          status.textContent = 'Could not check your plan. Please try again.';
          retry.hidden = false;
        } finally {
          checking = false;
          retry.disabled = false;
        }
      }
      passStatus();
      retry.onclick = passStatus;
      by('subscription').addEventListener('toggle', () => {
        if (by('subscription').open) passStatus();
      });
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) passStatus();
      });
      client.auth.onAuthStateChange?.((event,next) => {
        if (event === 'SIGNED_OUT' || (next?.user && next.user.id !== user.id)) {
          body.hidden = true;
          if (!by('logoutBtn').disabled && !by('delCancel').disabled) location.reload();
        }
      });
      window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
    }

    function loadName(client, auth, user) {
      const form = by('nameForm'), input = by('nameInput'), saved = by('nameSaved');
      const box = form.querySelector('.formerror'), button = form.querySelector('button');
      const handleField = by('account-quote-handle-field'), handleInput = by('account-quote-handle');
      const writer = by('writerForm'), join = by('joinWriter'), result = by('writerResult');
      const fields = writer.elements;
      let college = user.user_metadata?.ak_college || '', handle = '', terms;
      const writerEnabled = !!document.querySelector('meta[name="ak-quote-wall-beta"][content="enabled"]');
      by('college').value = college;
      async function request(action, args = {}, publisher = false) {
        const session = await auth.session(), cfg = window.AK_SUPABASE;
        if (!session?.access_token || session.user.id !== user.id) throw Error('Please sign in again.');
        const headers = {Authorization:'Bearer ' + session.access_token, 'Content-Type':'application/json'};
        if (!publisher) headers.apikey = cfg.publishableKey;
        const query = {action, ...args};
        const response = await fetch(publisher ? '/api/publisher' : cfg.url.replace(/\/$/,'')+'/functions/v1/quote-wall', {
          method:'POST', cache:'no-store', headers,
          body:JSON.stringify(publisher ? {action:'writer',query} : query)
        });
        const data = await response.json();
        if (!response.ok) throw Error(data.error || 'Could not save. Please try again.');
        return data;
      }
      function setHandle(value) {
        handle = handleInput.value = value;
        handleField.hidden = by('accountHandle').hidden = !value;
        by('accountHandle').textContent = '@' + value;
        by('publicLink').href = '/profile/' + encodeURIComponent(handle) + '/';
      }
      function visibility() {
        const on = fields.enabled.checked;
        by('publicOptions').hidden = !on;
        fields.pen.required = on;
      }
      let savedSharing;
      function showSharing(settings) {
        savedSharing = settings;
        fields.pen.value = settings.name || '';
        fields.enabled.checked = !!settings.name;
        fields.picture.checked = !!settings.picture;
        fields.levels.checked = !!settings.levels;
        fields.works.checked = !!settings.works;
        by('publicLink').hidden = !settings.name;
        visibility();
      }
      async function sharingSettings() {
        const settings = await request('public_settings', {}, true);
        if (typeof settings.picture !== 'boolean' || typeof settings.works !== 'boolean' ||
            typeof settings.levels !== 'boolean' ||
            !(settings.name === null || typeof settings.name === 'string')) throw Error('Reload writer settings.');
        return settings;
      }
      fields.enabled.onchange = visibility;
      writer.oninput = () => {
        result.textContent = savedSharing?.name && !fields.enabled.checked
          ? 'Your profile is still public. Save to turn public reading off.'
          : 'You have unsaved changes.';
      };
      async function loadWriter() {
        if (!writerEnabled) {
          by('writerNotice').textContent = 'Writer profiles are unavailable on this version of the site.';
          return;
        }
        try {
          const data = await request('status');
          terms = data.termsVersion;
          if (data.suspended || (data.profile && data.profile.terms_version !== terms)) throw Error();
          const p = data.profile;
          by('writerNotice').hidden = true;
          join.hidden = !!p;
          by('account-quote-profile').hidden = by('writerDetails').hidden = !p;
          if (!p) return;
          setHandle(p.handle);
          fields.bio.value = p.bio || '';
          showSharing(await sharingSettings());
          writer.hidden = false;
        } catch {
          by('writerNotice').hidden = false;
          by('writerNotice').textContent = 'Could not load writer settings.';
          by('retryWriter').hidden = false;
        }
      }
      by('retryWriter').onclick = async () => {
        by('retryWriter').hidden = true;
        by('writerNotice').textContent = 'Checking your writer profile…';
        result.textContent = '';
        await loadWriter();
      };
      let nameLoaded = false;
      const ready = client.from('profiles').select('display_name').eq('id',user.id).maybeSingle()
        .then(({data,error}) => {
          if (error) throw error;
          nameLoaded = true;
          input.value = by('accountName').textContent = auth.nameFrom(user,data?.display_name);
        }).catch(() => {
          box.textContent = 'Could not load your name. Reload before editing.';
          box.hidden = false;
        });
      Promise.all([ready,loadWriter()]).then(() => { button.disabled = !nameLoaded; });
      form.onsubmit = async event => {
        event.preventDefault();
        if (button.disabled || !nameLoaded) return;
        box.hidden = saved.hidden = true;
        const name = input.value.trim(), next = by('college').value.trim();
        const nextHandle = handleInput.value.trim().replace(/^@/,'').toLowerCase();
        button.disabled = true;
        try {
          if (!name) throw Error('Enter your name.');
          if (handle) await request('update_profile',{handle:nextHandle,displayName:name});
          else {
            const {error} = await client.from('profiles').update({display_name:name}).eq('id',user.id);
            if (error) throw Error('Could not save your name.');
          }
          if (handle) setHandle(nextHandle);
          by('accountName').textContent = name;
          auth.cacheName(name);
          if (auth.refreshHeader) auth.session().then(auth.refreshHeader);
          if (college !== next) {
            const {error} = await client.auth.updateUser({data:{ak_college:next || null}});
            if (error) throw Error('Name saved. Could not save your college. Try again.');
            college = next;
          }
          saved.hidden = false;
          setTimeout(() => saved.hidden = true,2500);
        } catch (err) {
          box.textContent = err.message || 'Could not save. Please try again.';
          box.hidden = false;
        } finally { button.disabled = false; }
      };
      async function saveWriter() {
        const enabled = fields.enabled.checked, name = fields.pen.value.trim();
        if (enabled && !name) throw Error('Enter your public pen name.');
        // A bad draft or a missing validator must never prevent withdrawal.
        // Omitting bio keeps the member bio already stored on the server.
        const withdrawing = !enabled && !!savedSharing.name;
        let bio;
        try {
          const {validateText} = await import('/assets/quote-wall-rules.mjs?v=3');
          const checked = validateText('bio',fields.bio.value);
          if (!checked.ok) throw Error(checked.error);
          bio = checked.text;
        } catch (err) {
          if (!withdrawing) throw err;
        }
        if (enabled) {
          // A stale tab must not silently restore sharing revoked on another device.
          const current = await sharingSettings();
          if (['name','picture','levels','works'].some(key => current[key] !== savedSharing[key])) {
            showSharing(current);
            throw Error('Sharing changed elsewhere. Review the updated choices before saving again.');
          }
        }
        const settings = {name:enabled ? name : null, levels:enabled && fields.levels.checked,
          picture:enabled && fields.picture.checked, works:enabled && fields.works.checked};
        const response = await request('public_consent',{enabled,accepted:true,bio,...settings},true);
        if (!response.ok) throw Error('Could not confirm your changes. Try again.');
        showSharing(settings);
        result.textContent = bio === undefined
          ? 'Public reading is off. Your edited bio was not saved. Check it and try again.'
          : enabled ? 'Saved. Public reading is on.' : 'Saved. Public reading is off.';
      }
      for (const f of [join,writer]) f.onsubmit = async event => {
        event.preventDefault();
        if (f.hidden || f.querySelector('button').disabled) return;
        const controls = Array.from(f.elements).filter(control => !control.disabled);
        controls.forEach(control => control.disabled = true);
        result.textContent = 'Saving…';
        try {
          if (f === join) {
            await ready;
            if (!nameLoaded) throw Error('Reload your account before creating a writer profile.');
            const created = await request('join',{termsVersion:terms,accepted:true,bio:'',
              handle:join.elements.handle.value.trim().replace(/^@/,'').toLowerCase(),
              displayName:by('accountName').textContent});
            if (!created.ok) throw Error('Could not confirm your writer profile. Reload to check.');
            // Creation succeeded even when the subsequent settings request fails.
            join.hidden = true;
            result.textContent = 'Writer profile created. Public reading is off.';
            await loadWriter();
          } else {
            await saveWriter();
          }
        } catch (err) {
          result.textContent = f === writer && !fields.enabled.checked && savedSharing?.name
            ? 'Could not confirm that public reading is off. Your profile may still be public. Try saving again.'
            : err.message || 'Could not save. Try again.';
        } finally { controls.forEach(control => control.disabled = false); }
      };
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
        const portrait = by('accountPicture');
        window.akPhoto?.wireFallback(portrait, state.avatar);
        portrait.src = nowImg.src;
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
        window.akAvatars.buildPicker(grid, state.avatar, async function (id) {
          const buttons = grid.querySelectorAll('button');
          buttons.forEach(b => b.disabled = true);
          try {
            const {error} = await client.from('profiles').update({avatar_id:id || null}).eq('id',user.id);
            if (error) throw error;
            state.avatar = id || '';
            paintNow();
            syncHeader();
            flashSaved();
            tell('', '');
          } catch {
            for (const b of buttons) {
              const selected = b.dataset.av === state.avatar;
              b.classList.toggle('sel',selected);
              b.setAttribute('aria-pressed',String(selected));
            }
            tell('error','Your picture could not be saved. Please try again.');
          } finally { buttons.forEach(b => b.disabled = false); }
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
            list.innerHTML = '<li class="small">You have not picked a path yet.</li>';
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
    function wireDelete(client, auth, user) {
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
        go.disabled = input.value.trim() !== 'DELETE'; cancel.disabled = false; go.textContent = 'Confirm account deletion';
      }

      go.addEventListener('click', function () {
        if (input.value.trim() !== 'DELETE') return;
        box.hidden = true; go.disabled = true; cancel.disabled = true; go.textContent = 'Deleting…';
        var cfg = window.AK_SUPABASE || {};
        client.auth.getSession().then(function (r) {
          var token = r && r.data && r.data.session && r.data.session.access_token;
          if (!token || r.data.session.user?.id !== user.id) { fail('Please log in again, then try once more.'); return; }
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
