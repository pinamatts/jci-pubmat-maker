/* Draft autosave (shared by index.html and induction.html).
   Why: on a phone, leaving the browser to check Gallery or Messenger often makes it reload the tab, and the maker
   kept nothing, so members lost a finished pubmat (Pidot, 6 Dec, membership pubmat). Now every change is kept on the
   phone itself (IndexedDB: the words and the photos), and the next visit opens on it with a "Start a new one" button.
   Nothing leaves the phone. A draft only starts once the member types, taps or adds a photo, so the example is never kept.
   API: Draft.start(collect) where collect() -> [key, value] | null; Draft.soon() after each render;
        Draft.get(key), Draft.blobOf(img, png), Draft.imgOf(blob), Draft.banner(savedAt, key, label). */
(() => {
  const DB = 'jcpm-drafts', ST = 'd', MAX_AGE = 30 * 864e5;
  let dbp;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(ST);
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = async (mode, fn) => {
    const db = await open();
    return new Promise((res, rej) => {
      const t = db.transaction(ST, mode), q = fn(t.objectStore(ST));
      t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error);
    });
  };
  async function get(k) {
    try { const v = await tx('readonly', s => s.get(k)); return v && v.at && Date.now() - v.at < MAX_AGE ? v : null; } catch { return null; }
  }
  const put = (k, v) => tx('readwrite', s => s.put(v, k)).then(() => true, () => false);
  const del = k => tx('readwrite', s => s.delete(k)).catch(() => {});

  // pictures are kept as JPEG (PNG for logos, which need the see-through edges); each one is encoded once
  const cache = new WeakMap();
  function blobOf(img, png) {
    if (!img) return Promise.resolve(null);
    if (cache.has(img)) return cache.get(img);
    const p = new Promise(res => {
      try {
        let c = img;
        if (!(img instanceof HTMLCanvasElement)) {
          c = document.createElement('canvas'); c.width = img.naturalWidth || img.width; c.height = img.naturalHeight || img.height;
          c.getContext('2d').drawImage(img, 0, 0);
        }
        c.toBlob(b => res(b), png ? 'image/png' : 'image/jpeg', .9);
      } catch { res(null); }
    });
    cache.set(img, p); return p;
  }
  const imgOf = b => !b ? Promise.resolve(null) : new Promise(res => {
    const i = new Image(); i.onload = () => { cache.set(i, Promise.resolve(b)); res(i); }; i.onerror = () => res(null); i.src = URL.createObjectURL(b);
  });

  let collect = null, touched = false, off = false, t = 0, busy = false, again = false, asked = false;
  async function run() {
    if (!collect || off || !touched) return;
    if (busy) { again = true; return; }
    busy = true;
    try {
      const kv = await collect();
      if (kv && !off) {
        kv[1].at = Date.now();
        if (!(await put(kv[0], kv[1]))) console.warn('draft: could not save');
        if (!asked) { asked = true; try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch {} }
      }
    } catch (e) { console.warn('draft', e); }
    busy = false; if (again) { again = false; run(); }
  }
  const soon = () => { if (!touched || off) return; clearTimeout(t); t = setTimeout(run, 500); };
  const now = () => { clearTimeout(t); run(); };
  function touch(e) { if (!e.isTrusted || off || (e.target.closest && e.target.closest('.dr-bar, .lgd, #gLogos'))) return; /* the Logos sheet is not part of the pubmat */ touched = true; soon(); }
  ['input', 'change'].forEach(n => document.addEventListener(n, touch, true));
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('button, label, input, select')) touch(e); }, true);
  addEventListener('pagehide', () => { if (touched) now(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && touched) now(); });

  const css = document.createElement('style');
  css.textContent = `.dr-bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:0 0 14px;padding:12px 14px;border-radius:14px;background:#0A1E3F;color:#fff;font:600 14px/1.4 system-ui,sans-serif;box-shadow:0 6px 18px rgba(10,30,63,.18)}
.dr-bar span{flex:1 1 200px}.dr-bar b{color:#EFC40F}
.dr-bar button{font:800 14px system-ui,sans-serif;border-radius:999px;padding:8px 14px;border:0;background:#EFC40F;color:#0A1E3F;cursor:pointer}
.dr-bar button.x{background:transparent;color:#fff;padding:8px}`;
  document.head.append(css);

  function when(at) {
    const d = new Date(at), today = new Date().toDateString() === d.toDateString();
    const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return today ? `today, ${time}` : `${d.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })}, ${time}`;
  }
  // "your last pubmat is back" with a way out; starting over wipes the draft and reloads the page fresh
  function banner(at, key, label = 'pubmat') {
    const bar = document.createElement('div'); bar.className = 'dr-bar'; bar.setAttribute('role', 'status');
    bar.innerHTML = `<span><b>Your last ${label} is back.</b> Saved on this phone ${when(at)}. Keep going, or start over.</span>
      <button type="button" data-new>Start a new one</button><button type="button" class="x" aria-label="Hide this note">✕</button>`;
    bar.querySelector('[data-new]').onclick = async () => {
      if (!confirm(`Clear your saved ${label} and start a new one?`)) return;
      off = true; clearTimeout(t); await del(key); location.reload();
    };
    bar.querySelector('.x').onclick = () => bar.remove();
    const main = document.querySelector('main') || document.body; main.prepend(bar);
  }

  window.Draft = { start(fn) { collect = fn; }, soon, now, get, del, blobOf, imgOf, banner, touched: () => touched };
})();
