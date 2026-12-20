// Account-filtered local history. Each tab owns a separate autosave slot.
// List metadata separately so opening history never loads every picture.
(function () {
  'use strict';
  const el = id => document.getElementById(id);
  function database() {
    return new Promise((resolve,reject) => {
      const request = indexedDB.open('ak-article-drafts',1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore('list').createIndex('owner','owner');
        request.result.createObjectStore('copies');
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  window.articleDrafts = function (api) {
    const dialog = el('draftDialog'), status = el('draftStatus');
    let db, timer, deadline, generation = 0, saved = -1, slot = crypto.randomUUID();
    const storage = () => db || (db = database());
    const key = id => [api.owner,id];
    const message = (text,error=false) => {
      status.textContent = text;
      status.classList.toggle('failed',error);
    };
    const date = ms => new Date(ms).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
    async function records() {
      const conn = await storage();
      return new Promise((resolve,reject) => {
        const req = conn.transaction('list').objectStore('list').index('owner').getAll(api.owner);
        req.onsuccess = () => resolve(req.result.filter(item => item.article === api.article).sort((a,b)=>b.time-a.time));
        req.onerror = () => reject(req.error);
      });
    }
    async function write(id,copy,kind) {
      const conn = await storage();
      return new Promise((resolve,reject) => {
        const tx = conn.transaction(['list','copies'],'readwrite');
        if (copy) {
          const meta = {id,owner:api.owner,article:api.article,kind,time:Date.now(),
            title:copy.title || copy.slug || 'Untitled article',count:Object.keys(copy.images).length};
          tx.objectStore('list').put(meta,key(id));
          tx.objectStore('copies').put(copy,key(id));
        } else {
          for (const store of ['list','copies']) tx.objectStore(store).delete(key(id));
        }
        tx.oncomplete = resolve;
        tx.onabort = () => reject(tx.error);
      });
    }
    function stop() {
      clearTimeout(timer);
      clearTimeout(deadline);
      deadline = null;
    }
    async function save(kind='Autosave') {
      if (!api.dirty() && kind==='Autosave') return true;
      stop();
      const version = generation;
      try {
        const copy = api.snapshot();
        if (!copy) throw Error();
        // Manual versions and pre-restore backups are never overwritten by typing.
        await write(kind==='Autosave' ? slot : crypto.randomUUID(),copy,kind);
        if (version===generation) {
          saved = version;
          message('Saved in this browser · '+new Date().toLocaleTimeString());
        }
        return true;
      } catch {
        message('Draft could not be saved. Check formatting and browser storage before leaving.',true);
        return false;
      }
    }
    function change() {
      generation++;
      message('Saving draft…');
      clearTimeout(timer);
      timer = setTimeout(()=>save(),1000);
      if (!deadline) deadline = setTimeout(()=>save(),8000);
    }
    function flush() {
      if (api.dirty() && saved!==generation) save();
    }
    document.addEventListener('visibilitychange',()=>{ if (document.hidden) flush(); });
    window.addEventListener('pagehide',flush);
    el('saveDraft').onclick = () => save('Manual save');
    document.addEventListener('keydown',e=>{
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='s' && !el('saveDraft').disabled && !document.querySelector('dialog[open]')) {
        e.preventDefault();
        save('Manual save');
      }
    });
    async function summary() {
      try {
        const rows = await records();
        if (rows.length && !api.dirty()) message(rows.length+' saved '+(rows.length===1?'copy':'copies')+' in this browser. Open history to restore.');
      } catch { message('Browser storage unavailable. Keep a separate copy.',true); }
    }
    function button(parent,label,action) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.onclick = async () => {
        el('draftError').textContent = '';
        dialog.inert = true;
        try { await action(); }
        catch (e) { el('draftError').textContent = e.message || 'Please try again.'; }
        finally { dialog.inert = false; }
      };
      parent.append(b);
      return b;
    }
    function row(parent,label,detail,load) {
      const line = document.createElement('div'), info = document.createElement('div');
      line.className = 'draft-row';
      const note = document.createElement('small');
      note.textContent = detail;
      info.textContent = label;
      info.append(note);
      line.append(info);
      button(line,'Restore',async()=>{
        const copy = await load();
        if (!copy || !dialog.open) throw Error('This copy is unavailable. Reopen history.');
        const warning = api.outdated(copy) ? 'The website has changed since this draft was saved. Check for newer edits before publishing. ' : '';
        if (!confirm(warning+'Restore this copy in the editor? The website will stay unchanged.')) return;
        if (api.dirty() && !await save('Before restore')) throw Error('Could not back up your edits. Restore cancelled.');
        if (!dialog.open) return;
        slot = crypto.randomUUID();
        api.restore(copy,api.article);
        dialog.close();
        change();
      });
      parent.append(line);
      return line;
    }
    async function local() {
      const list = el('draftList');
      list.textContent = 'Loading…';
      try {
        const rows = await records();
        list.textContent = rows.length ? '' : 'No local drafts yet.';
        for (const item of rows) {
          const line = row(list,item.title,item.kind+' · '+date(item.time)+' · '+item.count+(item.count===1?' picture':' pictures'),async()=>{
            const conn = await storage();
            return new Promise((resolve,reject)=>{
              const req = conn.transaction('copies').objectStore('copies').get(key(item.id));
              req.onsuccess = () => resolve(req.result);
              req.onerror = () => reject(req.error);
            });
          });
          button(line,'Delete',async()=>{
            if (!confirm('Delete this local copy and its saved pictures?')) return;
            await write(item.id,null);
            if (slot===item.id) { stop(); saved=generation; slot=crypto.randomUUID(); }
            await local();
            message('Local copy deleted.');
          }).className = 'discard';
        }
      } catch { list.textContent = 'Local storage is unavailable.'; }
    }
    async function published() {
      const list = el('revisionList');
      list.textContent = 'Loading…';
      try {
        const versions = await api.history();
        list.textContent = versions.length ? '' : 'No earlier versions found.';
        for (const v of versions) row(list,date(v.date),'Version '+v.id.slice(0,8),()=>api.revision(v.id));
      } catch { list.textContent = 'Website history is unavailable. Try again later.'; }
    }
    el('openDrafts').onclick = async () => {
      el('draftError').textContent = '';
      el('publishedHistory').hidden = !api.article;
      dialog.showModal();
      dialog.scrollTop = 0;
      if (api.article) published();
      if (api.dirty() && saved!==generation) await save();
      local();
    };
    el('closeDrafts').onclick = () => dialog.close();
    // Hide local records immediately if the signed-in owner changes in another tab.
    const auth = window.akAuth.client.auth;
    if (auth && auth.onAuthStateChange) auth.onAuthStateChange((event,session)=>{
      if (event==='SIGNED_OUT' || (session && session.user.id!==api.owner)) {
        stop();
        document.querySelectorAll('dialog[open]').forEach(d=>d.close());
        el('arBody').hidden = true;
        el('arNotice').hidden = false;
        el('arNotice').textContent = 'Account changed. Reload to open your own editor.';
      }
    });
    el('draftBar').hidden = false;
    summary();
    return {
      change,flush,
      ready(visual) {
        el('saveDraft').disabled = false;
        (visual ? el('arWriter') : el('draftHome')).append(el('draftBar'));
      },
      published(url) {
        api.article = url;
        generation++;
        stop();
        const previous = slot;
        slot = crypto.randomUUID();
        write(previous,null).catch(()=>message('Saved online. Local draft cleanup failed.',true));
        message('Saved for publishing.');
      }
    };
  };
})();
