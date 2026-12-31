/* The logo shelf: one list of the 2027 logos, each with Copy and a PNG download.
   Used by logos.html (the full page) and by the Logos sheet inside the maker (index.html), so the two never drift.
   The list itself is logos/logos.json, written by tools/build_logos.py.
   LogoShelf.mount(box, { level: 2 | 3, jump: true })  draws it into `box`.
   Copy puts a real PNG on the clipboard (clear background kept). Where the browser refuses (Messenger / Facebook
   in-app browsers, old phones), it opens the press-and-hold sheet from save.js instead of failing quietly. */
(() => {
  const BASE = 'logos/';
  const SHORT = { 'SALAMAT · our 79th year': 'SALAMAT', '79th Induction and Turnover': 'Induction', 'JCI Cebu and JCI Philippines': 'JCI',
    'Champion Genuine Impact · El Vinta': 'National theme · El Vinta', '4CTIVATED · Area 4 theme': '4CTIVATED', '2027 logo line-up': 'Line-up' };
  const ON = { light: 'for light backgrounds', dark: 'for dark backgrounds', black: 'for dark backgrounds', photo: '' };
  const PS = () => window.PhoneSave || {};
  const canCopy = !!(window.ClipboardItem && navigator.clipboard && navigator.clipboard.write);

  const css = document.createElement('style');
  css.textContent = `
.lg{position:relative}
.lg-jump{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 4px}
.lg-jump button{font:inherit;font-weight:700;font-size:13.5px;min-height:40px;padding:6px 14px;border-radius:999px;border:1px solid var(--line);background:var(--panel2);color:var(--ink);cursor:pointer}
.lg .lg-h{font-size:14px;letter-spacing:.04em;text-transform:uppercase;color:var(--teal);margin:26px 0 10px;scroll-margin-top:12px}
.lg .lg-h:first-of-type{margin-top:14px}
.lg-grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(var(--lg-min,250px),1fr))}
.lg-card{background:var(--panel);border:1px solid var(--line);border-radius:16px;overflow:hidden;display:flex;flex-direction:column}
.lg-card .lg-sw{all:unset;box-sizing:border-box;width:100%;height:var(--lg-h,190px);display:flex;align-items:center;justify-content:center;padding:16px;cursor:pointer}
.lg-sw.light{background:#fff}.lg-sw.dark{background:#0b1a3a}.lg-sw.black{background:#130F2D}.lg-card .lg-sw.photo{background:#0b1a3a;padding:0}
.lg-sw img{max-width:100%;max-height:100%;object-fit:contain;display:block}
.lg-sw.photo img{width:100%;height:100%}
.lg-meta{padding:10px 12px 12px;display:flex;flex-direction:column;gap:8px;flex:1}
.lg-meta b{font-size:14.5px;line-height:1.3;font-weight:700}
.lg-meta small{color:var(--mute);font-size:12.5px;line-height:1.35}
.lg-act{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:auto}
.lg-act>:nth-child(n+3){grid-column:1/-1}
.lg-act button,.lg-act a{font:inherit;font-weight:700;font-size:13.5px;line-height:1.2;min-height:42px;min-width:0;padding:8px 6px;border-radius:10px;border:1px solid var(--line);background:var(--panel2);color:var(--ink);text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;white-space:nowrap;box-sizing:border-box}
.lg-act .pri{background:#0079b0;border-color:#0079b0;color:#fff}
.lg-act [data-copied]{background:#12784f;border-color:#12784f}
.lg-act [data-failed]{background:#8a2c2c;border-color:#8a2c2c}
.lg :focus-visible{outline:3px solid var(--yellow);outline-offset:2px}
.lg-card .lg-sw:focus-visible{outline-offset:-4px}
.lg-say{position:sticky;bottom:12px;z-index:2;width:fit-content;max-width:100%;margin:14px auto 0;background:#fff;color:#130F2D;font-weight:700;font-size:14.5px;padding:10px 16px;border-radius:999px;box-shadow:0 10px 30px rgba(0,0,0,.45);opacity:0;transition:opacity .2s;pointer-events:none;text-align:center}
.lg-say.on{opacity:1}
@media (prefers-reduced-motion:reduce){.lg-say{transition:none}}`;
  document.head.append(css);

  const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props || {}); n.append(...kids); return n; };
  let list;
  const load = () => list || (list = fetch(BASE + 'logos.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { list = null; throw e; }));

  const raw = it => fetch(BASE + it.file).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); });
  // the clipboard only takes PNG, so the one JPG (the induction key visual) is redrawn as a PNG first
  async function png(it) {
    const b = await raw(it); if (b.type === 'image/png') return b;
    const bmp = await createImageBitmap(b), c = el('canvas', { width: bmp.width, height: bmp.height });
    c.getContext('2d').drawImage(bmp, 0, 0); return new Promise(r => c.toBlob(r, 'image/png'));
  }
  const asFile = async it => { const b = await raw(it); return new File([b], it.file, { type: b.type || 'image/png' }); };
  const sheetOpts = it => ({ what: 'this logo', keep: true, bg: it.on === 'light' ? '#fff' : '#0b1a3a' });

  function mount(box, opt = {}) {
    const H = 'h' + (opt.level || 2);
    box.classList.add('lg'); box.replaceChildren(el('p', { textContent: 'Loading the logos…', style: 'color:var(--mute);margin:0' }));
    const say = el('div', { className: 'lg-say' }); say.setAttribute('role', 'status');
    let st, last = '';
    const tell = m => { // short, and never the same string twice in a row or VoiceOver skips it
      if (m === last) m += '\u00A0'; last = m; clearTimeout(st); say.textContent = m; say.classList.add('on');
      st = setTimeout(() => { say.classList.remove('on'); say.textContent = ''; }, 2400);
    };
    const timers = new WeakMap();
    const mark = (btn, ok) => {
      if (!btn) return; clearTimeout(timers.get(btn)); btn.removeAttribute('data-copied'); btn.removeAttribute('data-failed');
      btn.setAttribute(ok ? 'data-copied' : 'data-failed', ''); btn.firstChild.textContent = ok ? 'Copied' : 'Failed';
      timers.set(btn, setTimeout(() => { btn.removeAttribute('data-copied'); btn.removeAttribute('data-failed'); btn.firstChild.textContent = 'Copy'; }, 2000));
    };

    async function copy(it, btn) {
      let ok = false;
      if (canCopy) {
        try { // Safari only allows the write when the ClipboardItem is made inside the tap, so it gets a promise, not a finished blob
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': png(it) })]); ok = true;
        } catch {
          try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': await png(it) })]); ok = true; } catch {}
        }
      }
      if (ok) { mark(btn, true); tell('Logo copied. Paste it in Canva or your chat.'); return; }
      mark(btn, false);
      if (PS().PHONE) { tell('Press and hold the logo to copy or save it'); try { await PS().save([await asFile(it)], tell, sheetOpts(it)); } catch { tell('Could not load that logo. Check your signal.'); } }
      else tell('Copying pictures is not allowed here. Use the PNG button.');
    }
    async function savePhone(it) {
      tell('Getting the logo…');
      try { await PS().save([await asFile(it)], tell, sheetOpts(it)); } catch { tell('Could not load that logo. Check your signal.'); }
    }

    load().then(items => {
      const groups = new Map(); for (const it of items) { if (!groups.has(it.group)) groups.set(it.group, []); groups.get(it.group).push(it); }
      const out = [];
      if (opt.jump) {
        const nav = el('nav', { className: 'lg-jump' }); nav.setAttribute('aria-label', 'Jump to a logo set');
        let i = 0; for (const g of groups.keys()) { const id = 'lg-g' + i++; nav.append(el('button', { type: 'button', textContent: SHORT[g] || g.split(' · ')[0], onclick: () => { const h = box.querySelector('#' + id); h.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); h.focus({ preventScroll: true }); } })); }
        out.push(nav);
      }
      let gi = 0;
      for (const [g, arr] of groups) {
        const h = el(H, { className: 'lg-h', id: 'lg-g' + gi++, textContent: g, tabIndex: -1 }); out.push(h);
        const grid = el('div', { className: 'lg-grid' }); out.push(grid);
        for (const it of arr) {
          const ext = it.file.split('.').pop().toUpperCase();
          const cBtn = el('button', { type: 'button', className: 'pri' }, 'Copy'); cBtn.setAttribute('aria-label', 'Copy ' + it.title); cBtn.onclick = () => copy(it, cBtn);
          const sw = el('button', { type: 'button', className: 'lg-sw ' + it.on, onclick: () => copy(it, cBtn) }, el('img', { src: BASE + it.thumb, alt: '', loading: 'lazy', width: it.w, height: it.h }));
          sw.setAttribute('aria-label', 'Copy ' + it.title);
          const dl = el('a', { href: BASE + it.file, download: it.file }, '⬇ ' + ext); dl.setAttribute('aria-label', '⬇ ' + ext + ', download ' + it.title);
          dl.onclick = e => { if (PS().PHONE) { e.preventDefault(); savePhone(it); } else tell('Downloaded ' + it.file); };
          const act = el('div', { className: 'lg-act' }, cBtn, dl);
          if (it.svg) { const v = el('a', { href: BASE + it.svg, download: it.svg }, '⬇ ' + it.svg.split('.').pop().toUpperCase()); v.setAttribute('aria-label', v.textContent + ', download ' + it.title); act.append(v); }
          const note = [ON[it.on], `${it.w} × ${it.h} px`].filter(Boolean).join(' · ');
          grid.append(el('article', { className: 'lg-card' }, sw, el('div', { className: 'lg-meta' }, el('b', { textContent: it.title }), el('small', { textContent: note }), act)));
        }
      }
      box.replaceChildren(...out, say);
    }).catch(() => {
      box.replaceChildren(el('p', { style: 'margin:0' }, 'The logos did not load. Check your signal, then ', el('button', { type: 'button', textContent: 'try again', onclick: () => mount(box, opt) })));
    });
  }
  window.LogoShelf = { mount };
})();
