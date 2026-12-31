/* Saving pubmats on phones (shared by index.html and induction.html).
   Why: a plain <a download> puts the file in Files/Downloads on iPhone (never in Photos), and inside the
   Messenger / Facebook / Instagram in-app browser it saves nothing at all. Members open the maker from the GC,
   so that is where most of them are. On phones, Download now opens a sheet with:
   - iPhone: "Save to Photos" -> the share sheet, then Save Image (lands in Photos)
   - Android: "Save to Gallery" (Chrome download, shows in Gallery > Download) + "Send to Photos app"
   - in-app browsers: press-and-hold to save, and a button to reopen the page in Chrome / Safari
   Test hooks: ?inapp=1 fakes an in-app browser, ?phone=ios / ?phone=android fakes the phone. */
(() => {
  const UA = navigator.userAgent || '', Q = location.search;
  const fake = (Q.match(/[?&]phone=(ios|android)/) || [])[1];
  const IOS = fake ? fake === 'ios' : /iPad|iPhone|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const ANDROID = fake ? fake === 'android' : /Android/i.test(UA);
  const PHONE = IOS || ANDROID;
  const INAPP = /[?&]inapp=1/.test(Q) || /FBAN|FBAV|FB_IAB|FBIOS|FB4A|Orca|Messenger|Instagram|Line\/|MicroMessenger|musical_ly|TikTok|Snapchat/i.test(UA);
  const APP = /Orca|Messenger/i.test(UA) ? 'Messenger' : /Instagram/i.test(UA) ? 'Instagram' : /TikTok|musical_ly/i.test(UA) ? 'TikTok' : 'Facebook';
  const BROWSER = IOS ? 'Safari' : 'Chrome';

  const css = document.createElement('style');
  css.textContent = `
.ps-bar{position:sticky;top:0;z-index:50;display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 14px;background:#EFC40F;color:#130F2D;font:600 14px/1.35 system-ui,sans-serif}
.ps-bar b{font-weight:800}.ps-bar span{flex:1 1 220px}
.ps-bar a,.ps-bar button{font:800 14px system-ui,sans-serif;border-radius:999px;padding:8px 14px;border:0;background:#130F2D;color:#fff;text-decoration:none;cursor:pointer}
.ps-bar button.x{background:transparent;color:#130F2D;padding:8px}
dialog.ps{border:0;padding:0;background:#0d1530;color:#eef3fb;border-radius:16px;width:min(560px,calc(100vw - 20px));max-height:calc(100dvh - 20px);font:15px/1.45 system-ui,sans-serif}
dialog.ps::backdrop{background:rgba(0,0,0,.8)}
.ps-in{display:flex;flex-direction:column;gap:12px;padding:16px;max-height:calc(100dvh - 20px);overflow:auto;box-sizing:border-box}
.ps h2{margin:0;font-size:20px}
.ps p{margin:0;color:#c9d5ea}.ps p b{color:#fff}
.ps .imgs{display:grid;gap:10px}.ps .imgs.many{grid-template-columns:1fr 1fr}
.ps img{display:block;width:100%;height:auto;border-radius:10px;background:#fff;-webkit-touch-callout:default;user-select:auto}
.ps .btns{display:flex;flex-direction:column;gap:8px}
.ps button,.ps a.btn{font:800 16px system-ui,sans-serif;border-radius:12px;padding:14px;border:1px solid #2a3a6b;background:#1a2852;color:#fff;text-align:center;text-decoration:none;cursor:pointer}
.ps button.go,.ps a.btn.go{background:#0097D7;border-color:#0097D7}
.ps .warn{background:#3a2c05;border:1px solid #EFC40F;border-radius:12px;padding:12px;color:#fbe9a6}
.ps .warn b{color:#fff}
.ps .step{font-size:14px;color:#9fb0cf}`;
  document.head.append(css);

  // reopen this page in the real browser, where downloads and the share sheet work
  function outLink() {
    const here = location.href.replace(/[?&]inapp=1/, '');
    if (ANDROID) {
      const u = new URL(here);
      return `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(here)};end`;
    }
    return 'x-safari-' + here; // iOS 17+: opens Safari; older iOS ignores it, so the text steps are shown too
  }
  const outSteps = IOS ? `tap <b>•••</b> at the top or bottom of the screen, then <b>Open in Safari</b> (or Open in external browser)`
    : `tap <b>⋮</b> at the top right, then <b>Open in Chrome</b> (or Open in external browser)`;

  // banner for in-app browsers, shown as soon as the page opens, before anyone types
  function banner() {
    if (!INAPP || !PHONE) return;
    try { if (sessionStorage.getItem('ps-bar-off')) return; } catch {}
    const bar = document.createElement('div'); bar.className = 'ps-bar'; bar.setAttribute('role', 'note');
    bar.innerHTML = `<span>You opened this inside <b>${APP}</b>, which can't save pictures to your phone. Open it in <b>${BROWSER}</b> first, then make your pubmat.</span>
      <a href="${outLink()}">Open in ${BROWSER}</a><button class="x" type="button" aria-label="Close">✕</button>`;
    bar.querySelector('.x').onclick = () => { bar.remove(); try { sessionStorage.setItem('ps-bar-off', '1'); } catch {} };
    document.body.prepend(bar);
  }
  if (document.body) banner(); else document.addEventListener('DOMContentLoaded', banner);

  const asData = f => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(f); });
  function anchor(f) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000);
  }
  async function anchorAll(files) { for (const f of files) { anchor(f); await new Promise(r => setTimeout(r, 450)); } }

  let dlg;
  async function sheet(files, toast, o = {}) {
    if (dlg) dlg.remove();
    dlg = document.createElement('dialog'); dlg.className = 'ps'; dlg.setAttribute('aria-label', 'Save to your phone');
    const n = files.length, one = n === 1, it = one ? 'it' : 'each one';
    const canShare = !!(navigator.canShare && navigator.share && navigator.canShare({ files }));
    const urls = await Promise.all(files.map(asData));
    let btns = '', lead = '';
    if (INAPP) {
      lead = `<div class="warn"><b>${APP} blocks downloads.</b> Press and hold the picture${one ? '' : 's'} below and tap <b>${IOS ? 'Save to Photos' : 'Download image'}</b>. If that doesn't show up, open this page in ${BROWSER}: ${outSteps}.</div>`;
      btns = `<a class="btn go" href="${outLink()}">Open in ${BROWSER}</a>`;
    } else if (IOS) {
      lead = canShare ? `<p>Tap <b>Save to Photos</b>, then <b>Save Image${one ? '' : 's'}</b> on the next screen.</p>`
        : `<p>Press and hold the picture${one ? '' : 's'} below and tap <b>Save to Photos</b>${o.what ? ' or <b>Copy</b>' : ''}.</p>`;
      if (canShare) btns = `<button class="go" type="button" data-do="share">Save to Photos</button>`;
    } else {
      lead = `<p>Tap <b>Save to Gallery</b>. You'll find ${one ? 'it' : 'them'} in Gallery, in the <b>Download</b> album.</p>`;
      btns = `<button class="go" type="button" data-do="dl">⬇ Save to Gallery${one ? '' : ` (${n})`}</button>` +
        (canShare ? `<button type="button" data-do="share">Send to the Photos app</button>` : '');
    }
    dlg.innerHTML = `<div class="ps-in">
      <h2>Save ${one ? (o.what || 'your pubmat') : `your ${n} photos`}</h2>${lead}
      <div class="btns">${btns}</div>
      <div class="imgs${one ? '' : ' many'}">${urls.map((u, i) => `<img src="${u}" alt="${files[i].name}"${o.bg ? ` style="background:${o.bg}"` : ''}>`).join('')}</div>
      ${INAPP || !btns ? '' : `<p class="step">Or press and hold ${one ? 'the picture' : it} and tap ${IOS ? '<b>Save to Photos</b>' : '<b>Download image</b>'}${o.what ? ' or <b>Copy</b>' : ''}.</p>`}
      <div class="btns"><button type="button" data-do="close">Done</button></div></div>`;
    dlg.addEventListener('click', async e => {
      const d = e.target.closest('[data-do]')?.dataset.do;
      if (e.target === dlg || d === 'close') { dlg.close(); return; }
      if (d === 'dl') { await anchorAll(files); toast && toast(one ? 'Saved. Look in Gallery › Download' : `Saved ${n} photos. Look in Gallery › Download`); }
      if (d === 'share') { try { await navigator.share({ files }); } catch (err) { if (err && err.name !== 'AbortError') toast && toast('That didn\'t work. Press and hold the picture instead.'); } }
    });
    document.body.append(dlg); dlg.showModal();
  }

  // o (optional): { what: 'this logo' } names the thing in the sheet, { keep: true } leaves the dialog behind it open,
  // { bg: '#0b1a3a' } is the colour shown behind a see-through picture (a white logo is invisible on white)
  async function save(files, toast, o = {}) {
    if (!PHONE) { await anchorAll(files); toast && toast(files.length > 1 ? `Downloaded ${files.length} photos` : 'Downloaded'); return; }
    const open = document.querySelector('dialog[open]:not(.ps)'); if (open && !o.keep) open.close();
    await sheet(files, toast, o);
  }
  window.PhoneSave = { save, IOS, ANDROID, PHONE, INAPP };
})();
