/* 79th Story Maker (Matt, 2026-12-09). FB and IG stories, 1080 x 1920, in the induction look.
   Every story carries JCI Philippines, JCI Cebu, SALAMAT and the gold 79 in one lockup at the top, and a gold
   bottom line, all inside the area Instagram and Facebook keep clear (220 px top, 250 px bottom).
   Six kinds: moment (full photo), announce (big word), count, spot (arch portrait), salamat, quote.
   Saves a JPG, or an 8 s moving story (MP4) where the browser can record one. Photos never leave the phone. */
'use strict';
const $ = s => document.querySelector(s);
const cv = $('#cv'); let ctx = cv.getContext('2d');
const form = $('#f');
const W = 1080, H = 1920, CX = 540, SAFE_T = 220, SAFE_B = 1670, DUR = 8;
const NAVY = '#00172f';
const NUMF = '"Cinzel", Georgia, serif'; // lining figures for the countdown (Cormorant's and Playfair's numbers are old-style)
const SANS = '"Arimo", "Helvetica Neue", Arial, sans-serif', SERIF = '"Cormorant Garamond", Georgia, "Times New Roman", serif';
const EVENT_UTC = Date.UTC(2026, 11, 12);
const SIGS = {
  induction: ['79TH INDUCTION AND TURNOVER CEREMONIES', '12 DECEMBER 2026  ·  MACTAN EXPO'],
  year: ['JCI CEBU  ·  CHARTERED 1948', 'OUR 79TH YEAR'],
};
function daysToGo() { // counted on the Cebu calendar, not the phone's
  const n = new Date(Date.now() + 8 * 3600e3);
  return Math.max(0, Math.round((EVENT_UTC - Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate())) / 864e5));
}

// the 'kicker' and 'name' inputs are shared on the form but kept per kind in state
const KICK = { moment: 'mkick', announce: 'akick', spot: 'skick', salamat: 'tkick', frame: 'fkick' }, NAME = { spot: 'sname', salamat: 'tname' };
const DEFAULTS = {
  moment: { mkick: 'Live from Mactan Expo', head: 'Our 79th year begins tonight', sub: '79th Induction and Turnover Ceremonies' },
  announce: { akick: 'Saturday, 12 December', word: 'Tonight', atitle: '79th Induction and Turnover Ceremonies', details: '# Ceremonies start\n7:00 PM\n\n# Venue\nMactan Expo, Mactan Newtown' },
  count: { clabel: 'Days to go', cline: 'to our 79th Induction and Turnover Ceremonies' },
  spot: { skick: 'Guest of Honour', sname: 'Full Name', role: 'Title or office\nOrganization' },
  salamat: { tkick: 'Our 2027 Partner', tname: 'Partner Name', tline: 'for saying yes to JCI Cebu’s 79th year.' },
  quote: { quote: 'Type the line here, the way they said it.', qname: 'Full Name', qrole: 'Role, JCI Cebu' },
  frame: { fkick: 'See you on 12 December', fhead: 'I’ll be there' },
};
const STARTS = { // wording only, never facts
  moment: {
    'Event day': DEFAULTS.moment,
    'Behind the scenes': { mkick: 'Behind the scenes', head: 'Getting ready for the 79th', sub: '' },
    'Thank you': { mkick: 'SALAMAT', head: 'Thank you for celebrating with us', sub: '' },
  },
  announce: {
    'Tonight': DEFAULTS.announce,
    'Dress code': { akick: '79th Induction', word: 'Dress code', atitle: '', details: '# Ladies\nBlack or blue gown\n\n# Gentlemen\nSuit and tie\n\n# JCI Cebu members\nRoyal blue tie' },
    'Save the date': { akick: 'You are invited', word: 'Save the date', atitle: '79th Induction and Turnover Ceremonies', details: 'Saturday, 12 December 2026\n7:00 PM\nMactan Expo, Mactan Newtown' },
    'We’re live': { akick: 'Happening now', word: 'We’re live', atitle: '79th Induction and Turnover Ceremonies', details: '' },
  },
  spot: {
    'Guest of Honour': { skick: 'Guest of Honour' }, 'Inducting Officer': { skick: 'Inducting Officer' }, 'Keynote Speaker': { skick: 'Keynote Speaker' },
    'Host': { skick: 'Master of Ceremonies' }, 'Performer': { skick: 'Performing Live' }, '2027 Board': { skick: '2027 Board of Directors' },
  },
  frame: {
    'I’ll be there': DEFAULTS.frame,
    'Proud member': { fkick: 'JCI Cebu · Our 79th year', fhead: 'Proud Jaycee' },
    'Inducted': { fkick: 'JCI Cebu · Our 79th year', fhead: 'Inducted tonight' },
    'Salamat': { fkick: 'JCI Cebu · 79 years', fhead: 'SALAMAT' },
  },
  salamat: {
    'Partner': { tkick: 'Our 2027 Partner', tline: 'for saying yes to JCI Cebu’s 79th year.' },
    'Guest': { tkick: 'Thank you for coming', tline: 'for celebrating our 79th Induction with us.' },
    'Volunteer': { tkick: 'Thank you', tline: 'for giving your time to JCI Cebu.' },
  },
};
const HINTS = {
  moment: 'Fills the whole story. A tall photo works best; move and zoom it below.',
  announce: 'Optional. It sits dark behind the words.',
  count: 'The countdown does not use a photo.',
  spot: 'Goes in the gold arch. One person, from the waist up.',
  salamat: 'Goes in the gold circle when no logo is picked.',
  quote: 'Optional. A small round photo of the person.',
  frame: 'Your own photo goes inside the gold frame. A selfie or a portrait works best; move and zoom it below.',
};
const PARTNERS = [ // files in assets/partners/ (the same set as the main maker's picker)
  ['aznar.png', 'Aznar Shipping'], ['levelup.jpg', 'Level Up Talent Solutions'], ['travelbee.png', 'Travelbee'], ['bighotel.png', 'BIG Hotel'],
  ['pillows.jpg', 'Pillows Hotel'], ['mangtinapay.jpg', 'Mang Tinapay'], ['darmas.png', "Darma's Giftdash"], ['cebuexpress.png', 'Cebu Express'],
  ['morningmart.jpg', 'Morning Mart Philippines'], ['java.jpg', 'Java Photography & Film'], ['jsu.png', 'JSU Financial Advisory Service'], ['ara.jpg', 'ARA Digital Printing Services'],
  ['vensu.jpg', 'Vensu PH'], ['vans.jpg', 'Vanstravel Tourism'], ['openmic.jpg', 'Open Mic Acoustic Lounge'], ['legalize.png', 'LegalizePH'], ['ganaeat.png', 'Gana Eat'],
  ['jcijapan.png', 'JCI Japan'], ['sdh.png', 'Static Data Hosting'], ['neri.jpg', 'Neri Audio'],
  ['sante.jpg', 'Santé Barley'], ['sandoni.png', 'Sandoni'], ['djryss.png', 'DJ Ryss'], ['dgx.png', 'DGX Embroidery King'], ['5ft.png', '5ft Cebu'],
  ['selecta.png', 'Selecta Ice Cream'], ['inspirex.png', 'InspireX Philippines'],
];

let state = { kind: 'moment', look: 'midnight', sig: 'induction', partners: true, px: 50, py: 45, pz: 100, useSample: true, logoKey: '', days: daysToGo() };
for (const k of Object.keys(DEFAULTS)) Object.assign(state, DEFAULTS[k]);
const images = { photo: null, logo: null };
const A = {};
let guides = false, recording = false;

/* ---------- helpers ---------- */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
function shrink(img, max = 2200) {
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height); return c;
}
function trim(img) { // cut the empty margin off a logo
  const c = document.createElement('canvas'); c.width = img.naturalWidth || img.width; c.height = img.naturalHeight || img.height;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0);
  let d; try { d = x.getImageData(0, 0, c.width, c.height).data; } catch { return img; }
  let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
  for (let yy = 0; yy < c.height; yy += 2) for (let xx = 0; xx < c.width; xx += 2) if (d[(yy * c.width + xx) * 4 + 3] > 16) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
  if (x1 <= x0 || y1 <= y0) return img;
  const o = document.createElement('canvas'); o.width = x1 - x0 + 2; o.height = y1 - y0 + 2;
  o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height); return o;
}
function tint(img, col) { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; }
// the gold 79 is thin outlines; on photos and gold backgrounds it melts away. This puts a navy edge and a soft
// shadow behind it and lifts the gold, so it reads at lockup size on any background.
function crisp79(img) {
  const r = Math.round(img.width * .022), pad = r * 4, c = document.createElement('canvas');
  c.width = img.width + pad * 2; c.height = img.height + pad * 2; const x = c.getContext('2d');
  const edge = tint(img, '#001634');
  x.save(); x.shadowColor = 'rgba(0,8,24,.75)'; x.shadowBlur = r * 3; x.drawImage(edge, pad, pad); x.restore();
  for (let a = 0; a < 24; a++) x.drawImage(edge, pad + Math.cos(a / 24 * Math.PI * 2) * r, pad + Math.sin(a / 24 * Math.PI * 2) * r);
  const gold = document.createElement('canvas'); gold.width = img.width; gold.height = img.height; const g = gold.getContext('2d');
  g.filter = 'brightness(1.12) contrast(1.15) saturate(1.2)'; g.drawImage(img, 0, 0);
  x.drawImage(gold, pad, pad); c.pad = pad; c.gold = gold; return c;
}
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const F = (w, s, fam = SANS, it = '') => { ctx.font = `${it} ${w} ${s}px ${fam}`; };
const hasLS = 'letterSpacing' in ctx;
const tw = (t, tr = 0) => ctx.measureText(t).width + tr * Math.max(0, [...t].length - 1);
function txt(t, x, y, tr = 0) {
  ctx.textAlign = 'left';
  if (!tr) return ctx.fillText(t, x, y);
  if (hasLS) { ctx.letterSpacing = tr + 'px'; ctx.fillText(t, x, y); ctx.letterSpacing = '0px'; return; }
  let cx = x; for (const ch of t) { ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + tr; }
}
const ctext = (t, cx, y, tr = 0) => txt(t, cx - tw(t, tr) / 2, y, tr);
function wrap(t, maxW, tr = 0) {
  const words = String(t || '').split(/\s+/).filter(Boolean), out = []; let cur = '';
  for (const w of words) { const n = cur ? cur + ' ' + w : w; if (!cur || tw(n, tr) <= maxW) cur = n; else { out.push(cur); cur = w; } }
  if (cur) out.push(cur); return out;
}
function fit(t, size, maxW, maxLines, weight, fam, it = '', tr = 0, min = size * .4) { // largest size that fits in maxLines
  for (let fs = size; ; fs -= Math.max(2, size * .03)) {
    F(weight, fs, fam, it); const lines = wrap(t, maxW, fs * tr);
    if (fs <= min || (lines.length <= maxLines && lines.every(l => tw(l, fs * tr) <= maxW))) return { fs, lines, tr: fs * tr };
  }
}
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
// zoomed out (z < 1) the photo no longer fills its box, so a soft blurred copy of it fills the gap.
// The blur is a tiny copy scaled back up: cheap enough for every video frame, and it works in every browser.
const blurCache = new WeakMap();
function blurOf(img) {
  let b = blurCache.get(img); if (b) return b;
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, k = 36 / Math.max(iw, ih);
  b = document.createElement('canvas'); b.width = Math.max(2, Math.round(iw * k)); b.height = Math.max(2, Math.round(ih * k));
  const x = b.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, b.width, b.height); blurCache.set(img, b); return b;
}
function cover(img, x, y, w, h, fx = .5, fy = .5, z = 1) {
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, s = Math.max(w / iw, h / ih) * z, dw = iw * s, dh = ih * s;
  if (dw < w - 1 || dh < h - 1) {
    const b = blurOf(img), bs = Math.max(w / b.width, h / b.height) * 1.08;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(b, x + (w - b.width * bs) / 2, y + (h - b.height * bs) / 2, b.width * bs, b.height * bs);
    ctx.fillStyle = 'rgba(0,14,34,.45)'; ctx.fillRect(x, y, w, h);
    shadow('rgba(0,0,0,.45)', 40, 0, 10); ctx.drawImage(img, x + (w - dw) * fx, y + (h - dh) * fy, dw, dh); ctx.restore();
    return;
  }
  ctx.drawImage(img, x + (w - dw) * fx, y + (h - dh) * fy, dw, dh);
}
function contain(img, x, y, w, h) { const iw = img.width, ih = img.height, s = Math.min(w / iw, h / ih); ctx.drawImage(img, x + (w - iw * s) / 2, y + (h - ih * s) / 2, iw * s, ih * s); }
const shadow = (col, blur, ox = 0, oy = 0) => { ctx.shadowColor = col; ctx.shadowBlur = blur; ctx.shadowOffsetX = ox; ctx.shadowOffsetY = oy; };
const noShadow = () => { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = ctx.shadowOffsetY = 0; };
function foil(y0, y1) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#f6e7ad'); g.addColorStop(.35, '#d8bc5e'); g.addColorStop(.62, '#a8861f'); g.addColorStop(.85, '#e2c977'); g.addColorStop(1, '#b8952c'); return g; }
function hfoil(x0, x1) { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, 'rgba(201,171,79,0)'); g.addColorStop(.2, '#a8861f'); g.addColorStop(.5, '#f3e2a4'); g.addColorStop(.8, '#a8861f'); g.addColorStop(1, 'rgba(201,171,79,0)'); return g; }
function glow(x, y, r, rgb, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function sparkle(x, y, r, a = 1) {
  if (a <= .02) return;
  ctx.save(); ctx.globalAlpha *= a; glow(x, y, r, '255,250,225', .95);
  for (const [dx, dy, l] of [[1, 0, r * 2.8], [0, 1, r * 1.6]]) {
    const g = ctx.createLinearGradient(x - dx * l, y - dy * l, x + dx * l, y + dy * l); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = g; ctx.lineWidth = Math.max(1, r * .09); ctx.beginPath(); ctx.moveTo(x - dx * l, y - dy * l); ctx.lineTo(x + dx * l, y + dy * l); ctx.stroke();
  }
  ctx.restore();
}
function ornament(y, half = 120, a = 1) { // ——◆—— in gold
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = hfoil(CX - half, CX - 14); ctx.fillRect(CX - half, y - 1, half - 16, 2);
  ctx.fillStyle = hfoil(CX + 14, CX + half); ctx.fillRect(CX + 16, y - 1, half - 16, 2);
  ctx.fillStyle = '#e2c977'; ctx.beginPath(); ctx.moveTo(CX, y - 7); ctx.lineTo(CX + 7, y); ctx.lineTo(CX, y + 7); ctx.lineTo(CX - 7, y); ctx.closePath(); ctx.fill();
  ctx.restore();
}

/* ---------- motion ---------- */
// T = seconds into the moving story. A still is drawn at T = 99, where everything has arrived and nothing shines.
const still = T => T >= 90;
function enter(T, delay, fn, rise = 34) {
  const k = still(T) ? 1 : ease((T - delay) / .85);
  if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * rise); fn(); ctx.restore();
}
function shineAt(T) { // a light that runs across the gold twice
  if (still(T)) return -1;
  for (const s of [1.6, 5.4]) if (T >= s && T <= s + 1.1) return (T - s) / 1.1;
  return -1;
}
function shineText(T, x0, x1, draw) { // redraw gold text with a bright band moving across it
  const p = shineAt(T); if (p < 0) return;
  const c = x0 - 260 + (x1 - x0 + 520) * p, g = ctx.createLinearGradient(c - 130, 0, c + 130, 0);
  g.addColorStop(0, 'rgba(255,248,220,0)'); g.addColorStop(.5, 'rgba(255,250,232,.9)'); g.addColorStop(1, 'rgba(255,248,220,0)');
  ctx.save(); noShadow(); ctx.fillStyle = g; draw(); ctx.restore();
}
let shineCv = null;
function drawShiny(T, img, x, y, w, h) { // an image (the gold 79) with the same band, clipped to its own pixels
  ctx.drawImage(img, x, y, w, h);
  const p = shineAt(T); if (p < 0) return;
  if (!shineCv) shineCv = document.createElement('canvas');
  shineCv.width = Math.ceil(w); shineCv.height = Math.ceil(h);
  const s = shineCv.getContext('2d'); s.clearRect(0, 0, w, h); s.drawImage(img, 0, 0, w, h); s.globalCompositeOperation = 'source-atop';
  const c = -200 + (w + 400) * p, g = s.createLinearGradient(c - 90, 0, c + 90, h * .3);
  g.addColorStop(0, 'rgba(255,250,230,0)'); g.addColorStop(.5, 'rgba(255,252,238,.85)'); g.addColorStop(1, 'rgba(255,250,230,0)');
  s.fillStyle = g; s.fillRect(0, 0, w, h); ctx.drawImage(shineCv, x, y);
}

/* ---------- backgrounds ---------- */
let grainTile = null;
function grain(a = .07) {
  if (!grainTile) { const c = document.createElement('canvas'); c.width = c.height = 240; const x = c.getContext('2d'), d = x.createImageData(240, 240), r = rng(7); for (let i = 0; i < d.data.length; i += 4) { const v = r() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = r() * 70; } x.putImageData(d, 0, 0); grainTile = c; }
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = ctx.createPattern(grainTile, 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore();
}
function bgMidnight() {
  ctx.fillStyle = NAVY; ctx.fillRect(0, 0, W, H);
  glow(CX, 760, 1100, '12,58,118', .62); glow(CX, 1500, 700, '0,103,177', .12);
  ctx.save(); ctx.globalAlpha = .55; const w = 1500, h = w * A.wm79.height / A.wm79.width; ctx.drawImage(A.wm79, 250, 980, w, h); ctx.restore();
  const g = ctx.createLinearGradient(0, H * .6, 0, H); g.addColorStop(0, 'rgba(0,8,22,0)'); g.addColorStop(1, 'rgba(0,8,22,.6)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  grain();
}
function bgFoil() {
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#031c3d'); g.addColorStop(.55, '#00142c'); g.addColorStop(1, '#000a1a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  glow(CX, 820, 1000, '14,60,120', .45);
  ctx.save(); // two soft gold beams falling across the page
  for (const [x0, a] of [[-260, .16], [-120, .08]]) {
    const b = ctx.createLinearGradient(x0, 0, x0 + 900, 600); b.addColorStop(0, 'rgba(214,185,85,0)'); b.addColorStop(.5, `rgba(226,201,119,${a})`); b.addColorStop(1, 'rgba(214,185,85,0)');
    ctx.fillStyle = b; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + 520, 0); ctx.lineTo(x0 + 1700, H); ctx.lineTo(x0 + 1180, H); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  const r = rng(79); ctx.save();
  for (let i = 0; i < 900; i++) { const x = r() * W, y = r() * H, near = Math.abs((y / H) * 1100 - x + 120) < 260; if (!near && r() > .15) continue; ctx.globalAlpha = (near ? .5 : .2) * r(); ctx.fillStyle = r() < .3 ? '#fff1b8' : '#d6b955'; const s = .7 + r() * 1.6; ctx.fillRect(x, y, s, s); }
  ctx.restore();
  // the double gold frame
  ctx.save(); ctx.strokeStyle = foil(0, H); ctx.lineWidth = 3; ctx.strokeRect(34, 34, W - 68, H - 68); ctx.globalAlpha = .55; ctx.lineWidth = 1.5; ctx.strokeRect(48, 48, W - 96, H - 96); ctx.restore();
  for (const [x, y] of [[34, 34], [W - 34, 34], [34, H - 34], [W - 34, H - 34]]) { ctx.fillStyle = '#e2c977'; ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x + 10, y); ctx.lineTo(x, y + 10); ctx.lineTo(x - 10, y); ctx.closePath(); ctx.fill(); }
  grain(.08);
}
function bgStar() {
  const g = ctx.createLinearGradient(0, 0, W * .4, H); g.addColorStop(0, '#0a1230'); g.addColorStop(.5, '#131a40'); g.addColorStop(1, '#070f25'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const r = rng(1948);
  for (let i = 0; i < 18; i++) glow(r() * W, r() * H, 240 + r() * 320, '46,42,124', .16 + r() * .14);
  for (let i = 0; i < 10; i++) glow(r() * W, r() * H, 200 + r() * 260, '3,7,24', .3 + r() * .2);
  for (let i = 0; i < 220; i++) { ctx.globalAlpha = .12 + r() * .4; ctx.fillStyle = r() < .4 ? '#e7d98c' : '#dfe6ff'; const s = .7 + r() * 1.6; ctx.fillRect(r() * W, r() * H, s, s); }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 50; i++) { const big = r() < .16; glow(r() * W, r() * H, big ? 12 + r() * 8 : 3 + r() * 6, '214,198,96', big ? .36 + r() * .2 : .4 + r() * .45); }
  grain(.09);
}
const bgCache = {};
function background() {
  let c = bgCache[state.look];
  if (!c) {
    c = bgCache[state.look] = document.createElement('canvas'); c.width = W; c.height = H;
    const keep = ctx; ctx = c.getContext('2d');
    try { if (state.look === 'foil') bgFoil(); else if (state.look === 'star') bgStar(); else bgMidnight(); } finally { ctx = keep; }
  }
  ctx.drawImage(c, 0, 0);
}
function twinkles(T) { // live sparkles in the moving story
  if (still(T)) return;
  const r = rng(12);
  for (let i = 0; i < 9; i++) { const x = 80 + r() * 920, y = 380 + r() * 1150, ph = r() * 6.28, sp = 1.2 + r() * 1.6; sparkle(x, y, 7 + r() * 9, Math.max(0, Math.sin(T * sp + ph)) * .75); }
}
function photoBg(T, img, dark) {
  const kb = still(T) ? 1 : 1 + .07 * clamp(T / DUR, 0, 1);
  ctx.fillStyle = NAVY; ctx.fillRect(0, 0, W, H);
  cover(img, 0, 0, W, H, state.px / 100, state.py / 100, state.pz / 100 * kb);
  if (dark) {
    ctx.fillStyle = 'rgba(0,18,42,.74)'; ctx.fillRect(0, 0, W, H);
    const v = ctx.createRadialGradient(CX, H * .45, 200, CX, H * .45, 1200); v.addColorStop(0, 'rgba(0,10,26,0)'); v.addColorStop(1, 'rgba(0,10,26,.7)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  } else {
    let g = ctx.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, 'rgba(0,14,34,.9)'); g.addColorStop(.5, 'rgba(0,14,34,.72)'); g.addColorStop(1, 'rgba(0,14,34,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 640);
    g = ctx.createLinearGradient(0, H * .3, 0, H); g.addColorStop(0, 'rgba(0,14,34,0)'); g.addColorStop(.3, 'rgba(0,14,34,.62)'); g.addColorStop(.55, 'rgba(0,14,34,.88)'); g.addColorStop(1, 'rgba(0,14,34,.97)'); ctx.fillStyle = g; ctx.fillRect(0, H * .3, W, H);
  }
  grain(.05);
}

/* ---------- the fixed parts: lockup, bottom line, partners ---------- */
function lockup(T) {
  enter(T, .1, () => {
    const y = SAFE_T + 2, hJ = 74, hS = 114, h7 = 146, mid = y + h7 / 2;
    const wP = hJ * A.jcip.width / A.jcip.height, wC = hJ * A.jci.width / A.jci.height, wS = hS * A.sal.width / A.sal.height, w7 = h7 * A.g79.width / A.g79.height;
    const gap = 36, div = 36, total = wP + gap + wC + div * 2 + 2 + wS + 32 + w7;
    let x = CX - total / 2;
    ctx.save(); shadow('rgba(0,0,0,.45)', 16, 0, 2);
    ctx.drawImage(A.jcip, x, mid - hJ / 2 - 4, wP, hJ); x += wP + gap;
    ctx.drawImage(A.jci, x, mid - hJ / 2 - 4, wC, hJ); x += wC + div;
    noShadow(); ctx.fillStyle = foil(mid - 60, mid + 60); ctx.fillRect(x, mid - 60, 2, 120); x += 2 + div;
    shadow('rgba(0,0,0,.45)', 16, 0, 2); ctx.drawImage(A.sal, x, mid - hS / 2, wS, hS); x += wS + 32; noShadow();
    const k = w7 / A.g79.width, p = A.c79.pad * k;
    ctx.drawImage(A.c79, x - p, mid - h7 / 2 - p, A.c79.width * k, A.c79.height * k);
    drawShiny(T, A.c79.gold, x, mid - h7 / 2, w7, h7);
    ctx.restore();
  }, 0);
}
function partnerBox() { // the white card with the confirmed-partners footer, sitting just above the bottom safe line
  if (!state.partners || !A.partners) return null;
  const w = 1016, iw = 1000, ih = iw * A.partners.height / A.partners.width, h = ih + 16;
  return { x: (W - w) / 2, y: SAFE_B - h, w, h, iw, ih };
}
function partnersCard(T, b) {
  if (!b) return;
  enter(T, .9, () => {
    ctx.save(); shadow('rgba(0,0,0,.45)', 30, 0, 10); ctx.fillStyle = '#fff'; rr(b.x, b.y, b.w, b.h, 22); ctx.fill(); noShadow();
    rr(b.x, b.y, b.w, b.h, 22); ctx.clip(); ctx.drawImage(A.partners, (W - b.iw) / 2, b.y + 8, b.iw, b.ih); ctx.restore();
  }, 20);
}
function signature(T, bottom) { // returns the top of the block
  const [l1, l2] = SIGS[state.sig] || SIGS.induction, top = bottom - 78;
  enter(T, .8, () => {
    ornament(top, 70);
    ctx.textBaseline = 'alphabetic';
    F(700, 25); ctx.fillStyle = '#e2c977'; ctext(l1, CX, top + 40, 25 * .2);
    F(400, 24); ctx.fillStyle = 'rgba(255,255,255,.82)'; ctext(l2, CX, top + 74, 24 * .16);
  }, 16);
  return top - 12;
}

/* ---------- the six kinds ---------- */
function chip(T, delay, text, y) { // gold outline pill, centred; returns its bottom
  if (!text) return y;
  const t = text.toUpperCase(); F(700, 26); const w = tw(t, 26 * .24) + 64, h = 58;
  enter(T, delay, () => {
    ctx.save(); ctx.lineWidth = 2; ctx.strokeStyle = foil(y, y + h); rr(CX - w / 2, y, w, h, h / 2); ctx.stroke();
    ctx.fillStyle = 'rgba(0,18,42,.55)'; rr(CX - w / 2, y, w, h, h / 2); ctx.fill();
    ctx.fillStyle = '#e9d58e'; ctx.textBaseline = 'middle'; ctext(t, CX, y + h / 2 + 1, 26 * .24); ctx.textBaseline = 'alphabetic'; ctx.restore();
  });
  return y + h;
}
function goldText(T, lines, fs, lh, y, fam, w, it, align = 'center', x = CX) { // gold foil lines with a soft shadow and the moving shine
  F(w, fs, fam, it);
  const draw = () => lines.forEach((l, i) => { const yy = y + i * lh; align === 'center' ? ctext(l, x, yy) : txt(l, x, yy); });
  const top = y - fs * .8, bot = y + (lines.length - 1) * lh + fs * .2;
  ctx.save(); shadow('rgba(0,0,0,.5)', 24, 0, 6); ctx.fillStyle = foil(top, bot); draw(); ctx.restore();
  const xs = lines.map(l => tw(l)), mw = Math.max(...xs, 0);
  shineText(T, align === 'center' ? x - mw / 2 : x, align === 'center' ? x + mw / 2 : x + mw, draw);
}

function drawMoment(T, top, bot) {
  const X = 76, MW = 928;
  const k = (state.mkick || '').toUpperCase(); const hd = fit(state.head || '', 132, MW, 3, 700, SERIF);
  F(400, 38); const sub = wrap(state.sub, MW).slice(0, 3);
  const hLH = hd.fs * 1.0, H1 = (k ? 64 : 0) + hd.lines.length * hLH + (sub.length ? 28 + sub.length * 50 : 0);
  let y = bot - H1;
  if (k) enter(T, .35, () => { ctx.fillStyle = foil(y, y + 30); ctx.fillRect(X, y + 12, 54, 3); F(700, 28); ctx.fillStyle = '#e9d58e'; txt(k, X + 74, y + 24, 28 * .24); });
  y += k ? 64 : 0;
  enter(T, .55, () => { F(700, hd.fs, SERIF); ctx.save(); shadow('rgba(0,0,0,.55)', 28, 0, 6); ctx.fillStyle = '#fff'; hd.lines.forEach((l, i) => txt(l, X - 4, y + hd.fs * .78 + i * hLH)); ctx.restore(); });
  y += hd.lines.length * hLH + 28;
  if (sub.length) enter(T, .8, () => { F(400, 38); ctx.fillStyle = 'rgba(255,255,255,.88)'; sub.forEach((l, i) => txt(l, X, y + 32 + i * 50)); });
  // a hairline gold frame around the photo
  ctx.save(); ctx.globalAlpha = .75; ctx.strokeStyle = foil(0, H); ctx.lineWidth = 2; ctx.strokeRect(30, 30, W - 60, H - 60); ctx.restore();
}

function drawAnnounce(T, top, bot) {
  const k = (state.akick || '').toUpperCase();
  const rows = String(state.details || '').split('\n');
  for (let sc = 1; sc >= .55; sc -= .05) {
    const wd = fit(state.word || '', 250 * sc, 940, 2, 600, SERIF, 'italic');
    const ti = fit((state.atitle || '').toUpperCase(), 46 * sc, 900, 3, 700, SANS, '', .1);
    const rh = rows.map(r => r.trim() === '' ? 26 * sc : r.startsWith('#') ? 52 * sc : 64 * sc);
    const hK = k ? 60 : 0, hW = wd.lines.length * wd.fs * .98, hT = ti.lines.length ? 36 + ti.lines.length * ti.fs * 1.28 : 0;
    const hD = rows.some(r => r.trim()) ? 70 + rh.reduce((a, b) => a + b, 0) : 0, total = hK + hW + hT + hD;
    if (total > bot - top && sc > .56) continue;
    let y = top + Math.max(0, (bot - top - total) / 2);
    if (k) enter(T, .3, () => { F(700, 28); ctx.fillStyle = '#e9d58e'; ctext(k, CX, y + 26, 28 * .28); });
    y += hK;
    enter(T, .5, () => goldText(T, wd.lines, wd.fs, wd.fs * .98, y + wd.fs * .78, SERIF, 600, 'italic'));
    y += hW;
    if (ti.lines.length) enter(T, .7, () => { F(700, ti.fs); ctx.fillStyle = '#fff'; ti.lines.forEach((l, i) => ctext(l, CX, y + 36 + ti.fs * .9 + i * ti.fs * 1.28, ti.tr)); });
    y += hT;
    if (hD) enter(T, .9, () => {
      ornament(y + 34, 110); let yy = y + 70;
      rows.forEach((r, i) => {
        const t = r.trim();
        if (!t) { yy += rh[i]; return; }
        if (r.startsWith('#')) { F(700, 25 * sc); ctx.fillStyle = '#e2c977'; ctext(t.replace(/^#+\s*/, '').toUpperCase(), CX, yy + 34 * sc, 25 * sc * .24); }
        else { F(600, 54 * sc, SERIF); ctx.fillStyle = '#fff'; ctext(t, CX, yy + 46 * sc); }
        yy += rh[i];
      });
    });
    return;
  }
}

function drawCount(T, top, bot) {
  const d = Number.isFinite(+state.days) ? Math.max(0, Math.round(+state.days)) : daysToGo();
  const s = String(d), fs = d === 0 ? 250 : s.length > 2 ? 420 : 560, cap = d === 0 ? fs * .62 : fs * .72;
  F(600, 54, SERIF, 'italic'); const cl = state.cline ? wrap(state.cline, 860).slice(0, 2) : [];
  const hLabel = d === 0 ? 0 : 110, hLine = cl.length ? 70 + cl.length * 66 : 0, total = cap + hLabel + hLine;
  const y0 = top + Math.max(0, (bot - top - total) / 2), base = y0 + cap;
  // the big gold 79, faint, behind the number
  ctx.save(); ctx.globalAlpha = .13; const w7 = 900, h7 = w7 * A.g79.height / A.g79.width; ctx.drawImage(A.g79, CX - w7 / 2, y0 + cap / 2 - h7 / 2, w7, h7); ctx.restore();
  if (d === 0) enter(T, .4, () => goldText(T, ['Tonight'], fs, 0, base, SERIF, 600, 'italic'));
  else {
    enter(T, .4, () => goldText(T, [s], fs, 0, base, NUMF, 700, ''));
    enter(T, .7, () => { F(700, 46); ctx.fillStyle = '#fff'; ctext((state.clabel || '').toUpperCase(), CX, base + 92, 46 * .34); });
  }
  if (cl.length) enter(T, .9, () => {
    const y = base + hLabel + 30; ornament(y, 110);
    F(600, 54, SERIF, 'italic'); ctx.fillStyle = 'rgba(255,255,255,.92)'; cl.forEach((l, i) => ctext(l, CX, y + 70 + i * 66));
  });
}

function placeholder(x, y, w, h) { // shown until a photo is added
  ctx.save(); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#0b3570'); g.addColorStop(1, '#041a3a'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = .35; const w7 = w * .55, h7 = w7 * A.g79.height / A.g79.width; ctx.drawImage(A.g79, x + (w - w7) / 2, y + h * .42 - h7 / 2, w7, h7);
  ctx.globalAlpha = .8; F(700, 30); ctx.fillStyle = '#cdd8ec'; ctext('ADD A PHOTO', x + w / 2, y + h * .42 + h7 / 2 + 60, 30 * .2); ctx.restore();
}
function drawSpot(T, top, bot) {
  const nm = fit(state.sname || '', 104, 920, 2, 700, SERIF); F(400, 36); const roles = String(state.role || '').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 3);
  const hText = nm.lines.length * nm.fs * .98 + (roles.length ? 26 + roles.length * 46 : 0);
  const cb = chip(T, .3, state.skick, top);
  const aTop = cb + 40, aBot = bot - hText - 46, aH = Math.max(380, aBot - aTop), aW = Math.min(660, aH * .74), x = CX - aW / 2, R = aW / 2;
  const arch = (inset = 0) => { ctx.beginPath(); ctx.moveTo(x + inset, aTop + aH - inset); ctx.lineTo(x + inset, aTop + R); ctx.arc(CX, aTop + R, R - inset, Math.PI, 0); ctx.lineTo(x + aW - inset, aTop + aH - inset); ctx.closePath(); };
  enter(T, .45, () => {
    glow(CX, aTop + aH * .45, aW * .95, '214,185,85', .22);
    ctx.save(); shadow('rgba(0,0,0,.55)', 40, 0, 16); ctx.fillStyle = NAVY; arch(); ctx.fill(); ctx.restore();
    ctx.save(); arch(); ctx.clip();
    if (images.photo) { const kb = still(T) ? 1 : 1 + .06 * clamp(T / DUR, 0, 1); cover(images.photo, x, aTop, aW, aH, state.px / 100, state.py / 100, state.pz / 100 * kb); } else placeholder(x, aTop, aW, aH);
    const g = ctx.createLinearGradient(0, aTop + aH * .7, 0, aTop + aH); g.addColorStop(0, 'rgba(0,14,34,0)'); g.addColorStop(1, 'rgba(0,14,34,.55)'); ctx.fillStyle = g; ctx.fillRect(x, aTop, aW, aH);
    ctx.restore();
    ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = foil(aTop, aTop + aH); arch(); ctx.stroke(); ctx.globalAlpha = .55; ctx.lineWidth = 1.5; arch(-16); ctx.stroke(); ctx.restore();
    sparkle(x + aW * .86, aTop + R * .32, 13, still(T) ? .8 : .4 + .4 * Math.sin(T * 2));
  }, 40);
  let y = aTop + aH + 40;
  enter(T, .75, () => { F(700, nm.fs, SERIF); ctx.save(); shadow('rgba(0,0,0,.5)', 20, 0, 4); ctx.fillStyle = '#fff'; nm.lines.forEach((l, i) => ctext(l, CX, y + nm.fs * .8 + i * nm.fs * .98)); ctx.restore(); });
  y += nm.lines.length * nm.fs * .98 + 26;
  if (roles.length) enter(T, .95, () => roles.forEach((r, i) => { F(i ? 400 : 700, 36); ctx.fillStyle = i ? 'rgba(255,255,255,.8)' : '#e9d58e'; ctext(r, CX, y + 34 + i * 46); }));
}

function drawSalamat(T, top, bot) {
  const nm = fit(state.tname || '', 74, 920, 2, 700, SANS); F(600, 46, SERIF, 'italic'); const tl = wrap(state.tline, 880).slice(0, 3);
  const sal = fit('SALAMAT,', 220, 920, 1, 700, SERIF);
  const hText = sal.fs * .95 + 18 + nm.lines.length * nm.fs * 1.12 + (tl.length ? 22 + tl.length * 58 : 0);
  const cb = chip(T, .3, state.tkick, top);
  const avail = bot - hText - cb - 80, D = clamp(avail, 260, 460), cy = cb + 40 + D / 2;
  enter(T, .45, () => {
    glow(CX, cy, D * .95, '214,185,85', .26);
    ctx.save(); shadow('rgba(0,0,0,.5)', 36, 0, 14); ctx.fillStyle = images.logo ? '#fff' : NAVY; ctx.beginPath(); ctx.arc(CX, cy, D / 2, 0, 7); ctx.fill(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(CX, cy, D / 2 - 2, 0, 7); ctx.clip();
    if (images.logo) contain(images.logo, CX - D * .34, cy - D * .34, D * .68, D * .68);
    else if (images.photo) cover(images.photo, CX - D / 2, cy - D / 2, D, D, state.px / 100, state.py / 100, state.pz / 100);
    else { const w7 = D * .6, h7 = w7 * A.g79.height / A.g79.width; ctx.drawImage(A.g79, CX - w7 / 2, cy - h7 / 2, w7, h7); }
    ctx.restore();
    ctx.save(); ctx.lineWidth = 8; ctx.strokeStyle = foil(cy - D / 2, cy + D / 2); ctx.beginPath(); ctx.arc(CX, cy, D / 2 + 4, 0, 7); ctx.stroke();
    ctx.globalAlpha = .5; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(CX, cy, D / 2 + 22, 0, 7); ctx.stroke(); ctx.restore();
    sparkle(CX + D * .36, cy - D * .38, 14, still(T) ? .85 : .4 + .45 * Math.sin(T * 2.2));
  }, 40);
  let y = cy + D / 2 + 40 + Math.max(0, (bot - (cy + D / 2 + 40) - hText) / 2);
  enter(T, .65, () => goldText(T, sal.lines, sal.fs, 0, y + sal.fs * .78, SERIF, 700, ''));
  y += sal.fs * .95 + 18;
  enter(T, .85, () => { F(700, nm.fs); ctx.fillStyle = '#fff'; nm.lines.forEach((l, i) => ctext(l, CX, y + nm.fs * .85 + i * nm.fs * 1.12)); });
  y += nm.lines.length * nm.fs * 1.12 + 22;
  if (tl.length) enter(T, 1.0, () => { F(600, 46, SERIF, 'italic'); ctx.fillStyle = 'rgba(255,255,255,.9)'; tl.forEach((l, i) => ctext(l, CX, y + 42 + i * 58)); });
}

function drawQuote(T, top, bot) {
  const X = 96, MW = 890;
  const q = fit(state.quote || '', 112, MW, 8, 600, SERIF, 'italic', 0, 44), lh = q.fs * 1.16;
  const hasP = !!images.photo, hQ = 170 + q.lines.length * lh, hA = 150, total = hQ + hA;
  let y = top + Math.max(0, (bot - top - total) / 2);
  enter(T, .3, () => { F(700, 340, SERIF); ctx.save(); ctx.globalAlpha = .95; ctx.fillStyle = foil(y, y + 240); txt('“', X - 18, y + 250); ctx.restore(); });
  y += 170;
  enter(T, .5, () => { F(600, q.fs, SERIF, 'italic'); ctx.save(); shadow('rgba(0,0,0,.45)', 18, 0, 4); ctx.fillStyle = '#fff'; q.lines.forEach((l, i) => txt(l, X, y + q.fs * .8 + i * lh)); ctx.restore(); });
  y += q.lines.length * lh + 50;
  enter(T, .8, () => {
    let x = X;
    if (hasP) {
      const d = 120; ctx.save(); ctx.beginPath(); ctx.arc(x + d / 2, y + d / 2, d / 2, 0, 7); ctx.clip(); cover(images.photo, x, y, d, d, state.px / 100, state.py / 100, state.pz / 100); ctx.restore();
      ctx.save(); ctx.lineWidth = 4; ctx.strokeStyle = foil(y, y + d); ctx.beginPath(); ctx.arc(x + d / 2, y + d / 2, d / 2 + 2, 0, 7); ctx.stroke(); ctx.restore(); x += d + 32;
    } else { ctx.fillStyle = foil(y, y + 60); ctx.fillRect(x, y + 20, 64, 3); x += 0; }
    const ty = hasP ? y + 50 : y + 76;
    F(700, 32); ctx.fillStyle = '#e9d58e'; txt((state.qname || '').toUpperCase(), x, ty, 32 * .16);
    F(400, 30); ctx.fillStyle = 'rgba(255,255,255,.78)'; txt(state.qrole || '', x, ty + 44);
  });
}

/* ---------- render ---------- */
/* ---------- the frame (our own twibbon) ---------- */
// dark at the top for the logos, dark at the bottom for the words, the photo shows through the middle.
// clear=true leaves everything else transparent: that PNG is the one to upload to Twibbonize.
function frameOverlay() {
  let g = ctx.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, 'rgba(0,14,34,.94)'); g.addColorStop(.45, 'rgba(0,14,34,.7)'); g.addColorStop(1, 'rgba(0,14,34,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 640);
  g = ctx.createLinearGradient(0, H * .56, 0, H); g.addColorStop(0, 'rgba(0,14,34,0)'); g.addColorStop(.4, 'rgba(0,14,34,.78)'); g.addColorStop(.7, 'rgba(0,14,34,.95)'); g.addColorStop(1, 'rgba(0,14,34,.98)');
  ctx.fillStyle = g; ctx.fillRect(0, H * .56, W, H * .44);
  // a double gold frame with small diamonds at the corners
  ctx.save(); ctx.strokeStyle = foil(0, H); ctx.lineWidth = 4; ctx.strokeRect(30, 30, W - 60, H - 60);
  ctx.globalAlpha = .7; ctx.lineWidth = 1.5; ctx.strokeRect(48, 48, W - 96, H - 96); ctx.globalAlpha = 1;
  ctx.fillStyle = foil(0, H);
  for (const [x, y] of [[30, 30], [W - 30, 30], [30, H - 30], [W - 30, H - 30]]) { ctx.beginPath(); ctx.moveTo(x, y - 16); ctx.lineTo(x + 16, y); ctx.lineTo(x, y + 16); ctx.lineTo(x - 16, y); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function drawFrame(T, top, bot) {
  const k = (state.fkick || '').toUpperCase(), hd = fit(state.fhead || '', 170, 900, 2, 600, SERIF, 'italic');
  const lh = hd.fs * .98, hH = hd.lines.length * lh, y0 = bot - hH - (k ? 70 : 0);
  if (k) enter(T, .35, () => { F(700, 28); ctx.fillStyle = '#e9d58e'; ctext(k, CX, y0 + 20, 28 * .22); });
  enter(T, .55, () => goldText(T, hd.lines, hd.fs, lh, y0 + (k ? 70 : 0) + hd.fs * .78, SERIF, 600, 'italic'));
}

const KINDS = { moment: drawMoment, announce: drawAnnounce, count: drawCount, spot: drawSpot, salamat: drawSalamat, quote: drawQuote, frame: drawFrame };
function photoFor() { return images.photo || ((state.kind === 'moment' || state.kind === 'frame') && state.useSample ? A.sample : null); }
let clear = false; // true while exporting the empty frame for Twibbonize
function renderCore(T = 99) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; noShadow(); ctx.textBaseline = 'alphabetic';
  const k = state.kind, p = photoFor();
  if (k === 'frame') {
    if (clear) ctx.clearRect(0, 0, W, H);
    else { ctx.fillStyle = NAVY; ctx.fillRect(0, 0, W, H); if (p) cover(p, 0, 0, W, H, state.px / 100, state.py / 100, state.pz / 100 * (still(T) ? 1 : 1 + .07 * clamp(T / DUR, 0, 1))); else background(); }
    frameOverlay();
  }
  else if (k === 'moment') { if (p) photoBg(T, p, false); else background(); }
  else if (k === 'announce' && p) photoBg(T, p, true);
  else background();
  if (k !== 'moment' && k !== 'frame') twinkles(T);
  const box = k === 'frame' ? null : partnerBox(); // a twibbon is a member's own photo: no partners card on it
  const sigTop = signature(T, (box ? box.y : SAFE_B) - 30);
  KINDS[k](T, SAFE_T + 196, sigTop - 34);
  lockup(T);
  partnersCard(T, box);
  if (guides && !recording) drawGuides();
}
function drawGuides() {
  ctx.save(); ctx.fillStyle = 'rgba(255,60,60,.28)'; ctx.fillRect(0, 0, W, SAFE_T); ctx.fillRect(0, SAFE_B, W, H - SAFE_B);
  ctx.setLineDash([14, 10]); ctx.strokeStyle = '#ff5a5a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, SAFE_T); ctx.lineTo(W, SAFE_T); ctx.moveTo(0, SAFE_B); ctx.lineTo(W, SAFE_B); ctx.stroke();
  F(700, 30); ctx.fillStyle = '#fff'; ctext('Instagram: your name and the progress bar', CX, 130); ctext('Instagram: the reply box and buttons', CX, SAFE_B + 140); ctx.restore();
}
const mini = $('#mini'), big = $('#big');
function syncMini() { if (!$('#dock').hidden) { const m = mini.getContext('2d'); m.clearRect(0, 0, mini.width, mini.height); m.drawImage(cv, 0, 0, mini.width, mini.height); } }
function render() { try { renderCore(); } catch (e) { console.error(e); } syncMini(); if (window.Draft) Draft.soon(); }

/* ---------- form ---------- */
const FIELDS = ['fhead', 'kicker', 'head', 'sub', 'word', 'atitle', 'details', 'days', 'clabel', 'cline', 'name', 'role', 'tline', 'quote', 'qname', 'qrole', 'px', 'py', 'pz', 'sig'];
const keyOf = n => n === 'kicker' ? KICK[state.kind] : n === 'name' ? NAME[state.kind] : n;
function fill() {
  for (const n of FIELDS) { const el = form.elements[n], k = keyOf(n); if (el && k) el.value = state[k] ?? ''; }
  form.elements.partners.checked = !!state.partners;
  form.querySelector(`input[name=kind][value=${state.kind}]`).checked = true;
  form.querySelector(`input[name=look][value=${state.look}]`).checked = true;
}
function applyKind() {
  document.querySelectorAll('[data-only]').forEach(el => { el.hidden = !el.dataset.only.split(' ').includes(state.kind); });
  $('#photoHint').textContent = HINTS[state.kind];
  const p = photoFor(); $('#photoNote').textContent = images.photo ? ($('#photoNote').dataset.name || 'Your photo') : p ? 'Example photo' : 'No photo';
  $('#photoX').hidden = !p;
  cv.style.touchAction = hasPhoto() ? 'none' : ''; cv.style.cursor = hasPhoto() ? 'grab' : '';
  const st = $('#starts'); st.innerHTML = '';
  for (const [label, v] of Object.entries(STARTS[state.kind] || {})) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = label;
    b.onclick = () => { Object.assign(state, v); fill(); render(); }; st.appendChild(b);
  }
  fill();
}
form.addEventListener('input', e => {
  const t = e.target; if (!t.name) return;
  if (t.name === 'kind') { state.kind = t.value; applyKind(); }
  else if (t.name === 'look') state.look = t.value;
  else if (t.name === 'partners') state.partners = t.checked;
  else if (FIELDS.includes(t.name) && keyOf(t.name)) state[keyOf(t.name)] = t.type === 'range' || t.type === 'number' ? +t.value : t.value;
  render();
});
// move and zoom the photo right on the preview: drag with one finger or the mouse, pinch or scroll to zoom
const ZMIN = 30, ZMAX = 300, pts = new Map(); let pinch = null;
const hasPhoto = () => !!photoFor() && ['moment', 'announce', 'spot', 'salamat', 'quote', 'frame'].includes(state.kind) && !(state.kind === 'salamat' && images.logo);
const setZoom = z => { state.pz = Math.round(clamp(z, ZMIN, ZMAX)); form.elements.pz.value = state.pz; };
cv.addEventListener('pointerdown', e => { if (!hasPhoto()) return; try { cv.setPointerCapture(e.pointerId); } catch {} pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: state.pz }; } });
cv.addEventListener('pointermove', e => {
  const p = pts.get(e.pointerId); if (!p) return;
  if (pts.size === 1) {
    const r = cv.getBoundingClientRect(), sg = state.pz >= 100 ? -1 : 1;
    state.px = clamp(state.px + sg * (e.clientX - p.x) / r.width * 160, 0, 100); state.py = clamp(state.py + sg * (e.clientY - p.y) / r.height * 160, 0, 100);
    form.elements.px.value = state.px; form.elements.py.value = state.py;
  } else if (pinch) { p.x = e.clientX; p.y = e.clientY; const [a, b] = [...pts.values()]; setZoom(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d); }
  p.x = e.clientX; p.y = e.clientY; render();
});
const lift = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; };
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
cv.addEventListener('wheel', e => { if (!hasPhoto()) return; e.preventDefault(); setZoom(state.pz * Math.exp(-e.deltaY * .0015)); render(); }, { passive: false });
$('#zOut').onclick = () => { setZoom(state.pz / 1.15); render(); };
$('#zIn').onclick = () => { setZoom(state.pz * 1.15); render(); };
$('#zFit').onclick = () => { // the whole photo shows, nothing cut off (for the full-story kinds)
  const p = photoFor(); if (!p) return; const iw = p.naturalWidth || p.width, ih = p.naturalHeight || p.height;
  setZoom(100 * Math.min(W / iw, H / ih) / Math.max(W / iw, H / ih)); state.px = 50; state.py = 50; fill(); render();
};
$('#zFill').onclick = () => { setZoom(100); state.px = 50; state.py = 45; fill(); render(); };
$('#guides').onchange = e => { guides = e.target.checked; render(); };
$('#photoIn').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try { images.photo = shrink(await loadImg(URL.createObjectURL(f))); $('#photoNote').dataset.name = f.name; state.px = 50; state.py = 45; state.pz = 100; applyKind(); render(); } catch { toast('That photo could not be opened'); }
  e.target.value = '';
};
$('#photoX').onclick = () => { images.photo = null; state.useSample = false; applyKind(); render(); };
$('#reset').onclick = () => { Object.assign(state, DEFAULTS[state.kind]); if (state.kind === 'count') state.days = daysToGo(); fill(); render(); };

// partner logos for the SALAMAT kind
const picker = $('#picker');
PARTNERS.forEach(([file, name]) => {
  const b = document.createElement('button'); b.type = 'button'; b.title = name; b.setAttribute('aria-label', name); b.setAttribute('aria-pressed', 'false');
  const i = document.createElement('img'); i.src = 'assets/partners/' + file; i.alt = ''; i.loading = 'lazy'; b.appendChild(i);
  b.onclick = async () => {
    try {
      images.logo = trim(await loadImg('assets/partners/' + file)); state.logoKey = file;
      if (!state.tname || state.tname === DEFAULTS.salamat.tname || PARTNERS.some(p => p[1] === state.tname)) state.tname = name;
      markPicked(); fill(); render();
    } catch { toast('That logo could not be loaded'); }
  };
  picker.appendChild(b);
});
function markPicked() { picker.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(PARTNERS[i][0] === state.logoKey))); }
$('#logoIn').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try { images.logo = trim(shrink(await loadImg(URL.createObjectURL(f)), 1400)); state.logoKey = ''; markPicked(); render(); } catch { toast('That logo could not be opened'); }
  e.target.value = '';
};
$('#logoX').onclick = () => { images.logo = null; state.logoKey = ''; markPicked(); render(); };

/* ---------- save ---------- */
const fileName = ext => `jci-cebu-story-${state.kind}-${new Date().toISOString().slice(0, 10)}.${ext}`;
async function jpg() { const g = guides; guides = false; renderCore(); const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', .93)); guides = g; render(); return b; }
$('#frameDl').onclick = async () => {
  const g = guides; guides = false; clear = true; renderCore();
  const b = await new Promise(r => cv.toBlob(r, 'image/png')); clear = false; guides = g; render();
  PhoneSave.save([new File([b], 'jci-cebu-79th-story-frame-twibbonize.png', { type: 'image/png' })], toast);
};
$('#dl').onclick = async () => PhoneSave.save([new File([await jpg()], fileName('jpg'), { type: 'image/jpeg' })], toast);
if (navigator.canShare && navigator.canShare({ files: [new File([''], 'a.jpg', { type: 'image/jpeg' })] })) {
  const s = $('#share'); s.hidden = false;
  s.onclick = async () => { try { await navigator.share({ files: [new File([await jpg()], fileName('jpg'), { type: 'image/jpeg' })] }); } catch {} };
}

// the moving story: the same picture, recorded for 8 s with the words arriving, a slow push-in and a light across the gold
const VID = (() => {
  if (!window.MediaRecorder || !cv.captureStream) return null;
  for (const m of ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4']) if (MediaRecorder.isTypeSupported(m)) return m;
  return null;
})();
if (VID) $('#vid').hidden = false;
$('#vid').onclick = async () => {
  if (recording) return;
  const btn = $('#vid'), bar = $('#prog'), fillBar = bar.firstElementChild, note = $('#vidNote');
  recording = true; btn.disabled = true; bar.hidden = false; note.hidden = false; note.textContent = 'Recording your moving story… keep this tab open for 8 seconds.';
  try {
    const stream = cv.captureStream(30), rec = new MediaRecorder(stream, { mimeType: VID, videoBitsPerSecond: 12e6 }), parts = [];
    rec.ondataavailable = e => e.data.size && parts.push(e.data);
    const done = new Promise(r => rec.onstop = r);
    renderCore(0); rec.start(250);
    const t0 = performance.now();
    await new Promise(res => { const tick = now => { const T = (now - t0) / 1000; renderCore(Math.min(T, DUR)); fillBar.style.width = Math.min(100, T / DUR * 100) + '%'; if (T < DUR + .15) requestAnimationFrame(tick); else res(); }; requestAnimationFrame(tick); });
    rec.stop(); await done; stream.getTracks().forEach(t => t.stop());
    const file = new File([new Blob(parts, { type: 'video/mp4' })], fileName('mp4'), { type: 'video/mp4' });
    if (PhoneSave.PHONE && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); } catch {} }
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); }
    note.textContent = 'Saved. Post it as a story; it plays for 8 seconds.';
  } catch (e) { console.error(e); note.textContent = 'This browser could not record the moving story. Download the picture instead.'; }
  finally { recording = false; btn.disabled = false; setTimeout(() => { bar.hidden = true; fillBar.style.width = '0'; }, 800); render(); }
};
if (!VID) { const n = $('#vidNote'); n.hidden = false; n.textContent = 'Moving stories need Chrome, Edge or Safari on a recent phone or laptop. The picture works everywhere.'; }

/* ---------- phone bar ---------- */
const dock = $('#dock'), peek = $('#peek');
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => { dock.hidden = e.isIntersecting; document.body.classList.toggle('docked', !e.isIntersecting); syncMini(); }, { threshold: .25 }).observe(cv);
  $('#dockDl').onclick = () => $('#dl').click(); $('#peekDl').onclick = () => $('#dl').click();
  $('#dockPeek').onclick = () => { render(); big.getContext('2d').drawImage(cv, 0, 0); peek.showModal(); };
  $('#peekClose').onclick = () => peek.close();
  peek.addEventListener('click', e => { if (e.target === peek) peek.close(); });
}
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200); }

/* ---------- start ---------- */
(async () => {
  try { await Promise.all(['400 40px Arimo', '700 40px Arimo', '600 40px "Cormorant Garamond"', '700 40px "Cormorant Garamond"', 'italic 600 40px "Cormorant Garamond"', '700 40px "Cinzel"'].map(f => document.fonts.load(f))); } catch {}
  const day = Math.floor(Date.now() / 864e5); // the partners strip changes when a partner is added
  const [g79, jci, jcip, sal, partners, sample] = await Promise.all(['logos/Gold-79.png', 'logos/JCI-Cebu-white.png', 'logos/JCI-Philippines-white.png', 'logos/SALAMAT-logo-white.png', 'assets/partner-footer.png?d=' + day, 'assets/story-sample.jpg'].map(s => loadImg(s).catch(() => null)));
  A.g79 = trim(g79); A.jci = trim(jci); A.jcip = trim(jcip); A.sal = trim(sal); A.partners = partners; A.sample = sample;
  A.wm79 = tint(A.g79, '#00102a'); A.c79 = crisp79(A.g79);
  const q = new URLSearchParams(location.search);
  if (KINDS[q.get('kind')]) state.kind = q.get('kind');
  if (['midnight', 'foil', 'star'].includes(q.get('look'))) state.look = q.get('look');
  const d = window.Draft ? await Draft.get('story') : null;
  if (d && d.state) {
    state = { ...state, ...d.state }; if (KINDS[q.get('kind')]) state.kind = q.get('kind'); images.photo = await Draft.imgOf(d.photo); images.logo = await Draft.imgOf(d.logo);
    if (images.photo) $('#photoNote').dataset.name = 'Your photo from last time';
    applyKind(); markPicked(); render(); Draft.banner(d.at, 'story'); return;
  }
  applyKind(); render();
})();
if (window.Draft) Draft.start(async () => ['story', {
  v: 1, state: JSON.parse(JSON.stringify(state)), photo: await Draft.blobOf(images.photo), logo: await Draft.blobOf(images.logo, true),
}]);
