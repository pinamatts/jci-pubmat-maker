// JCI Cebu Pubmat Maker: draws a 1080x1350 pubmat on a canvas from the form.
'use strict';
const W = 1080, H = 1350, COL_X = 650, CONTENT_BOTTOM = 1064, BAND_H = 90, FOOT_Y = 1154;
const $ = s => document.querySelector(s);
const cv = $('#cv'), ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
const form = $('#f');

const THEMES = {
  sky:   { name: 'Light + Blue', dark: false, bg: '#f7fafc', col: ['#0aa3e2', '#0097D7', '#0a86c4'], ink: '#130F2D', accent: '#0097D7', muted: '#4b5a75', label: '#6b7891',
           chipBg: '#130F2D', chipInk: '#fff', chipDot: '#57BCBC', rule: '#0097D7', strip: 'navy', dot: 'rgba(31,71,137,.09)', divider: '#cfdae6',
           band: '#130F2D', bandAccent: '#57BCBC', bandSub: '#b9c7dc', tag: '#EFC40F', tagInk: '#130F2D' },
  teal:  { name: 'Light + Teal', dark: false, bg: '#f5fbfb', col: ['#6ccaca', '#57BCBC', '#43a5a5'], ink: '#130F2D', accent: '#1F4789', muted: '#4b5a75', label: '#6b7891',
           chipBg: '#1F4789', chipInk: '#fff', chipDot: '#57BCBC', rule: '#57BCBC', strip: 'navy', dot: 'rgba(31,71,137,.08)', divider: '#cfdae6',
           band: '#1F4789', bandAccent: '#EFC40F', bandSub: '#c9d6e8', tag: '#fff', tagInk: '#1F4789' },
  navy:  { name: 'Navy + Teal', dark: true, bg: '#1F4789', bg2: '#132f63', col: ['#5fc2c2', '#57BCBC', '#3f9a9a'], ink: '#fff', accent: '#57BCBC', muted: '#c9d6e8', label: '#9fb4d0',
           chipBg: '#fff', chipInk: '#1F4789', chipDot: '#57BCBC', rule: '#57BCBC', strip: 'white', dot: 'rgba(255,255,255,.07)', divider: '#d6dee8',
           band: '#130F2D', bandAccent: '#57BCBC', bandSub: '#b9c7dc', tag: '#fff', tagInk: '#1F4789' },
  black: { name: 'Black + Blue', dark: true, bg: '#130F2D', bg2: '#0b0820', col: ['#0aa3e2', '#0097D7', '#0a86c4'], ink: '#fff', accent: '#0097D7', muted: '#c3c9d9', label: '#8f97b3',
           chipBg: '#0097D7', chipInk: '#fff', chipDot: '#fff', rule: '#0097D7', strip: 'white', dot: 'rgba(255,255,255,.06)', divider: '#d6dee8',
           band: '#1F4789', bandAccent: '#57BCBC', bandSub: '#c9d6e8', tag: '#fff', tagInk: '#130F2D' },
};

const STATS0 = { s1n: '', s1l: '', s2n: '', s2l: '', s3n: '', s3l: '' };
const EXAMPLE = {
  mode: 'announce', ...STATS0,
  chip: 'Impact Immersion', kicker: 'JCI Cebu community project', h1: 'Medical', h2: 'Mission', theme: 'sky',
  date: '2026-11-22', t1: '07:30', t2: '12:30', venue: 'Tabunok Central Elementary School', area: 'Tabunok, Talisay City', meet: '', outfit: 'White Community Shirt',
  partners: 'My Mountain Mover and its Greater Heights Foundation', pLabel: 'In partnership with',
  hz: 100, hx: 50, hy: 35, tag: 'Gratitude in motion', lead: '', pts: '', layout: 'split',
  scene: '', dTbc: false, vTbc: false,
  recOn: true, ry: 30, rLabel: 'On the record', rTitle: 'From San Remigio\nto Tabunok.', rBody: 'Our Impact Immersion went north in May 2025. This Sunday, it comes to Talisay City.',
  band: 'See you in', bandHi: 'Tabunok!', hashtag: 'ImpactImmersion',
};
const BLANK = {
  mode: 'announce', ...STATS0,
  chip: 'Community project', kicker: 'JCI Cebu', h1: 'Project', h2: 'Title', theme: 'sky',
  date: '', t1: '', t2: '', venue: '', area: '', meet: '', outfit: '', partners: '', pLabel: 'In partnership with',
  hz: 100, hx: 50, hy: 40, tag: 'Gratitude in motion', recOn: false, ry: 40, rLabel: 'On the record', rTitle: '', rBody: '',
  band: 'See you', bandHi: 'there!', hashtag: 'JCICebu', pname: '', pill: '', lead: '', pts: '', layout: 'split',
  scene: '', dTbc: false, vTbc: false, // scene: a ready-made background; the two flags say "not final yet"
};

// Post-op example: the San Remigio Impact Immersion group photo (May 2025). No numbers: only real counts go on.
const RECAP_EXAMPLE = {
  ...BLANK, mode: 'recap', chip: 'Impact Immersion', kicker: 'Successfully implemented', h1: 'Impact', h2: 'Immersion', theme: 'sky',
  date: '', venue: 'San Remigio', area: 'Cebu', partners: '', pLabel: 'Thank you to our partners', tag: 'Gratitude in motion',
  hz: 100, hx: 50, hy: 45, band: 'SALAMAT to everyone', bandHi: 'who made it happen!', hashtag: 'ImpactImmersion',
};
const MODE_DEFAULTS = {
  announce: { kicker: 'JCI Cebu community project', band: 'See you', bandHi: 'there!', pLabel: 'In partnership with' },
  recap: { kicker: 'Successfully implemented', band: 'SALAMAT to everyone', bandHi: 'who made it happen!', pLabel: 'Thank you to our partners' },
  photos: { kicker: 'Successfully implemented', band: 'SALAMAT to everyone', bandHi: 'who made it happen!', pLabel: 'Thank you to our partners' },
};
// Quick starts for the announcement: only labels, never facts
const STARTS = {
  project:    { chip: 'Community project', kicker: 'JCI Cebu community project', band: 'See you', bandHi: 'there!' },
  training:   { chip: 'Training', kicker: 'JCI Cebu training', band: 'See you', bandHi: 'there!' },
  oti:        { chip: 'Recruitment', kicker: 'JCI Cebu · open to non-members', h1: 'Opportunity', h2: 'to Impact', band: 'Bring a', bandHi: 'friend!', hashtag: 'OpportunityToImpact' },
  call:       { chip: 'Call for volunteers', kicker: 'JCI Cebu', band: 'Message us to', bandHi: 'join!' },
  wellness:   { chip: 'Wellness', kicker: 'JCI Cebu wellness project', band: 'See you', bandHi: 'there!' },
  health:     { chip: 'Health', kicker: 'JCI Cebu health project', band: 'See you', bandHi: 'there!' },
  environment: { chip: 'Environment', kicker: 'JCI Cebu environment project', band: 'See you', bandHi: 'there!' },
  sports:     { chip: 'Sports', kicker: 'JCI Cebu sports day', band: 'See you', bandHi: 'there!' },
  business:   { chip: 'Business', kicker: 'JCI Cebu business event', band: 'See you', bandHi: 'there!' },
  fellowship: { chip: 'Fellowship', kicker: 'JCI Cebu fellowship night', band: 'See you', bandHi: 'there!' },
};
// Ready-made backgrounds (drawn by tools/scenes, not photos of a real place): name, label, best up/down position
const SCENES = [['bowls', 'Singing bowls', 40], ['water', 'Night water', 40], ['coast', 'Sea and shore', 60], ['sunrise', 'Sunrise', 55], ['lights', 'Evening lights', 50], ['ripple', 'JCI ripple', 10]];
// Confirmed 2027 partners (same roster as the footer), so nobody has to hunt for a logo file.
const PARTNER_LOGOS = [
  ['aznar.png', 'Aznar Shipping'], ['levelup.jpg', 'Level Up Talent Solutions'], ['travelbee.png', 'Travelbee'], ['bighotel.png', 'BIG Hotel'],
  ['pillows.jpg', 'Pillows Hotel'], ['mangtinapay.jpg', 'Mang Tinapay'], ['darmas.png', "Darma's Giftdash"], ['cebuexpress.png', 'Cebu Express'],
  ['morningmart.jpg', 'Morning Mart Philippines'], ['java.jpg', 'Java Photography & Film'], ['vans.jpg', 'Vanstravel Tourism'], ['openmic.jpg', 'Open Mic Acoustic Lounge'],
  ['vensu.jpg', 'Vensu PH'], ['jcijapan.png', 'JCI Japan'], ['ganaeat.png', 'Gana Eat'], ['sdh.png', 'Static Data Hosting'],
  ['sante.jpg', 'Santé Barley'], ['ara.jpg', 'ARA Digital Printing Services'], ['legalize.png', 'LegalizePH'], ['neri.jpg', 'Neri Audio'],
  ['sandoni.png', 'Sandoni'], ['djryss.png', 'DJ Ryss'], ['dgx.png', 'DGX Embroidery King'], ['jsu.png', 'JSU Financial Advisory Service'], ['5ft.png', '5ft Cebu'], ['selecta.png', 'Selecta Ice Cream'], ['inspirex.png', 'InspireX Philippines']
];
let state = { ...EXAMPLE };
const images = { hero: null, rec: null, logos: [], photos: [], set: [], nphoto: null }; // set: the project-done photo set [{img, fy, z}]
let sel = 0; // which photo of the set is in the preview // logos: [{src, draw}], photos: [{src, img}]
const assets = {};
let captionEdited = false;

/* ---------- helpers ---------- */
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
const fileImg = file => loadImg(URL.createObjectURL(file));
// Shrink big phone photos so six of them stay light on a phone.
function shrink(img, max = 1600) {
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.min(1, max / Math.max(w, h));
  if (k === 1) return img;
  const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height); return c;
}
const F = (w, s) => { ctx.font = `${w} ${s}px "Plus Jakarta Sans", system-ui, sans-serif`; };
const hasLS = 'letterSpacing' in ctx;
const len = t => [...t].length;
const tw = (t, tr = 0) => ctx.measureText(t).width + tr * Math.max(0, len(t) - 1);
function txt(t, x, y, tr = 0) {
  if (!tr) return ctx.fillText(t, x, y);
  if (hasLS) { ctx.letterSpacing = tr + 'px'; ctx.fillText(t, x, y); ctx.letterSpacing = '0px'; return; }
  let cx = x; for (const ch of t) { ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + tr; }
}
function wrap(t, maxW, tr = 0) {
  const words = String(t).split(/\s+/).filter(Boolean), out = []; let cur = '';
  for (const w of words) { const n = cur ? cur + ' ' + w : w; if (!cur || tw(n, tr) <= maxW) cur = n; else { out.push(cur); cur = w; } }
  if (cur) out.push(cur); return out;
}
function rr(x, y, w, h, r) {
  const [a, b, c, d] = typeof r === 'number' ? [r, r, r, r] : r;
  ctx.beginPath(); ctx.moveTo(x + a, y); ctx.lineTo(x + w - b, y); ctx.quadraticCurveTo(x + w, y, x + w, y + b);
  ctx.lineTo(x + w, y + h - c); ctx.quadraticCurveTo(x + w, y + h, x + w - c, y + h); ctx.lineTo(x + d, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - d); ctx.lineTo(x, y + a); ctx.quadraticCurveTo(x, y, x + a, y); ctx.closePath();
}
function cover(img, x, y, w, h, fx = .5, fy = .5, z = 1) {
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const s = Math.max(w / iw, h / ih) * z, dw = iw * s, dh = ih * s;
  ctx.drawImage(img, x + (w - dw) * fx, y + (h - dh) * fy, dw, dh);
}
function placeholder(x, y, w, h, label) {
  ctx.fillStyle = '#dfe8f1'; ctx.fillRect(x, y, w, h);
  F(700, 24); ctx.fillStyle = '#6b7891'; ctx.textAlign = 'center'; ctx.fillText(label, x + w / 2, y + h / 2 + 8); ctx.textAlign = 'left';
}
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function fmtDate(v) {
  if (!v) return ''; const [y, m, d] = v.split('-').map(Number); const dt = new Date(y, m - 1, d);
  return `${DAYS[dt.getDay()]}, ${d} ${MONTHS[m - 1]} ${y}`;
}
function fmtT(v) { if (!v) return ''; let [h, m] = v.split(':').map(Number); const ap = h < 12 ? 'AM' : 'PM'; h = h % 12 || 12; return `${h}:${String(m).padStart(2, '0')} ${ap}`; }
const fmtTime = (a, b) => [fmtT(a), fmtT(b)].filter(Boolean).join(' – ');
const annDate = () => fmtDate(state.date) || (state.dTbc ? 'Date to be confirmed' : '');
const annTime = () => { const t = fmtTime(state.t1, state.t2); return state.dTbc && state.date ? [t, 'to be confirmed'].filter(Boolean).join(' · ') : t; };
const annVenue = () => { const v = (state.venue || '').trim(); return v ? (state.vTbc ? `${v} (proposed)` : v) : (state.vTbc ? 'Venue to be confirmed' : ''); };

// Trim empty edges off a logo, and turn an all-white logo navy so it shows on the white plate.
function prepLogo(img) {
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0);
  let d; try { d = x.getImageData(0, 0, c.width, c.height); } catch { return img; }
  const p = d.data; let minX = c.width, minY = c.height, maxX = 0, maxY = 0, lum = 0, n = 0;
  for (let yy = 0; yy < c.height; yy++) for (let xx = 0; xx < c.width; xx++) {
    const i = (yy * c.width + xx) * 4; if (p[i + 3] > 20) {
      if (xx < minX) minX = xx; if (xx > maxX) maxX = xx; if (yy < minY) minY = yy; if (yy > maxY) maxY = yy;
      lum += .2126 * p[i] + .7152 * p[i + 1] + .0722 * p[i + 2]; n++;
    }
  }
  if (!n) return img;
  if (lum / n > 228) { for (let i = 0; i < p.length; i += 4) { p[i] = 24; p[i + 1] = 44; p[i + 2] = 92; } x.putImageData(d, 0, 0); }
  const o = document.createElement('canvas'); o.width = maxX - minX + 1; o.height = maxY - minY + 1;
  o.getContext('2d').drawImage(c, minX, minY, o.width, o.height, 0, 0, o.width, o.height);
  return o;
}

/* ---------- drawing ---------- */
const SHIRT = new Path2D('M8 3 4 5 2 9l3 2 1-1v11h12V10l1 1 3-2-2-4-4-2c-.5 1.6-2 2.5-4 2.5S8.5 4.6 8 3Z');

function drawPartners(T, x, y, g, draw, maxW0) {
  const logos = images.logos;
  if (logos.length) {
    y += 22 * g; F(800, 13);
    const lab = (state.pLabel || '').toUpperCase().trim();
    if (lab) { if (draw) { ctx.fillStyle = T.label; txt(lab, x, y + 11, 2.9); } y += 13 + 10; }
    let items = logos.map(l => { const im = l.draw, a = im.width / im.height, h = Math.min(70, 230 / a); return { im, w: h * a, h }; });
    const gap = 42, total = items.reduce((s, it) => s + it.w, 0) + gap * (items.length - 1), maxW = T.dark ? maxW0 - 28 : maxW0;
    if (total > maxW) { const k2 = maxW / total; items = items.map(it => ({ ...it, w: it.w * k2, h: it.h * k2 })); }
    const rowH = Math.max(...items.map(it => it.h)), rowW = Math.min(total, maxW), pad = T.dark ? 14 : 0;
    if (draw) {
      if (T.dark) { ctx.fillStyle = '#fff'; rr(x, y, rowW + pad * 2, rowH + pad * 2, 14); ctx.fill(); }
      let cx = x + pad;
      items.forEach((it, i) => {
        if (i) { ctx.fillStyle = T.divider; ctx.fillRect(cx + gap / 2 - 1, y + pad + rowH * .1, 2, rowH * .8); cx += gap; }
        ctx.drawImage(it.im, cx, y + pad + (rowH - it.h) / 2, it.w, it.h); cx += it.w;
      });
    }
    y += rowH + pad * 2;
  } else if ((state.partners || '').trim()) {
    y += 20 * g; F(700, 24);
    const lines = wrap('with ' + state.partners.trim(), maxW0);
    lines.forEach((l, i) => { if (draw) { ctx.fillStyle = T.accent; txt(l, x, y + 22); } y += 32; });
  }
  return y;
}

function drawLeft(T, fs, g, draw) {
  const x = 64; let y = 160;
  const chip = (state.chip || '').toUpperCase().trim();
  if (chip) {
    F(800, 17); const w = tw(chip, 3) + 36 + 19;
    if (draw) {
      ctx.fillStyle = T.chipBg; rr(x, y, w, 42, 21); ctx.fill();
      ctx.fillStyle = T.chipDot; ctx.beginPath(); ctx.arc(x + 22.5, y + 21, 4.5, 0, 7); ctx.fill();
      ctx.fillStyle = T.chipInk; txt(chip, x + 37, y + 27.5, 3);
    }
    y += 42 + 24 * g;
  }
  const k = (state.kicker || '').toUpperCase().trim();
  if (k) { F(700, 18); if (draw) { ctx.fillStyle = T.muted; txt(k, x, y + 15, 2.9); } y += 18 + 12 * g; }

  const L = [state.h1, state.h2].map(s => (s || '').trim()).filter(Boolean);
  F(800, fs);
  L.forEach((l, i) => { if (draw) { ctx.fillStyle = i === 1 ? T.accent : T.ink; txt(l, x, y + fs * .8, -.035 * fs); } y += fs * .94; });

  if (state.mode === 'announce') {
    const lead = (state.lead || '').trim();
    if (lead) {
      y += 14 * g; F(500, 24);
      for (const l of wrap(lead, 530).slice(0, 4)) { if (draw) { ctx.fillStyle = T.muted; txt(l, x, y + 23); } y += 33; }
    }
    const pts = String(state.pts || '').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 4);
    if (pts.length) {
      y += 16 * g;
      for (const p of pts) {
        F(700, 23); const ls = wrap(p, 490).slice(0, 2);
        if (draw) {
          ctx.fillStyle = T.accent; ctx.beginPath(); ctx.arc(x + 13, y + 15, 13, 0, 7); ctx.fill();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.beginPath(); ctx.moveTo(x + 7, y + 15.5); ctx.lineTo(x + 11.5, y + 20); ctx.lineTo(x + 19.5, y + 10.5); ctx.stroke();
        }
        ls.forEach(l => { if (draw) { ctx.fillStyle = T.ink; txt(l, x + 38, y + 23); } y += 31; });
        y += 7 * g;
      }
    }
  }

  y = drawPartners(T, x, y, g, draw, 540);

  const d = annDate(), t = annTime(), v = annVenue(), a = (state.area || '').trim();
  if (d || t || v || a || (state.meet || '').trim()) {
    y += 26 * g; const y0 = y, bx = x + 28; y += 4;
    if (d) { F(800, 32); if (draw) { ctx.fillStyle = T.ink; txt(d, bx, y + 31, -.3); } y += 40; }
    if (t) { F(700, 26); if (draw) { ctx.fillStyle = T.accent; txt(t, bx, y + 25); } y += 34; }
    if (v) { y += 10; F(700, 22); for (const l of wrap(v, 500)) { if (draw) { ctx.fillStyle = T.ink; txt(l, bx, y + 21); } y += 30; } }
    if (a) { if (!v) y += 10; F(500, 22); for (const l of wrap(a, 500)) { if (draw) { ctx.fillStyle = T.muted; txt(l, bx, y + 21); } y += 30; } }
    const m = (state.meet || '').trim();
    if (m) {
      y += 10; F(800, 13); const lab = 'MEETING PLACE';
      if (draw) { ctx.fillStyle = T.accent; txt(lab, bx, y + 11, 2.6); } y += 13 + 8;
      F(600, 21); for (const l of wrap(m, 500)) { if (draw) { ctx.fillStyle = T.ink; txt(l, bx, y + 20); } y += 28; }
    }
    y += 4; if (draw) { ctx.fillStyle = T.rule; ctx.fillRect(x, y0, 6, y - y0); }
  }

  const o = (state.outfit || '').trim();
  if (o) {
    y += 20 * g; F(800, 22); const w = 12 + 48 + 16 + Math.max(tw(o), 90) + 22;
    if (draw) {
      ctx.save(); ctx.shadowColor = 'rgba(19,15,45,.10)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
      ctx.fillStyle = '#fff'; rr(x, y, w, 70, 18); ctx.fill(); ctx.restore();
      if (!T.dark) { ctx.strokeStyle = '#dce7f1'; ctx.lineWidth = 2; rr(x + 1, y + 1, w - 2, 68, 17); ctx.stroke(); }
      ctx.fillStyle = '#eaf6fc'; rr(x + 12, y + 11, 48, 48, 12); ctx.fill();
      ctx.save(); ctx.translate(x + 36 - 17, y + 35 - 17); ctx.scale(34 / 24, 34 / 24);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#0097D7'; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.fill(SHIRT); ctx.stroke(SHIRT); ctx.restore();
      F(800, 13); ctx.fillStyle = '#6b7891'; txt('OUTFIT', x + 76, y + 29, 2.6);
      F(800, 22); ctx.fillStyle = '#130F2D'; txt(o, x + 76, y + 55);
    }
    y += 70;
  }
  return y;
}

function drawTag(T, x, y) {
  const tag = (state.tag || '').toUpperCase().trim(); if (!tag) return;
  F(800, 17); const w = tw(tag, 2.4) + 32;
  ctx.save(); ctx.translate(x, y + 20); ctx.rotate(-2 * Math.PI / 180);
  ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 10;
  ctx.fillStyle = T.tag; rr(0, -20, w, 40, 8); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = T.tagInk; txt(tag, 16, 6.5, 2.4); ctx.restore();
}

function drawBandAndFooter(T) {
  ctx.fillStyle = T.band; ctx.fillRect(0, CONTENT_BOTTOM, W, BAND_H);
  const b1 = (state.band || '').trim(), b2 = (state.bandHi || '').trim(), mid = CONTENT_BOTTOM + BAND_H / 2 + 12;
  let bs = 36; F(800, bs);
  const bw = () => tw(b1 + (b1 && b2 ? ' ' : '')) + tw(b2);
  const sub = ['JCI Cebu · 79th year', state.hashtag ? '#' + state.hashtag.replace(/^#/, '').replace(/\s+/g, '') : ''].filter(Boolean).join(' · ');
  F(700, 20); const subW = tw(sub, 1.2);
  F(800, bs); while (bw() + subW + 40 > W - 128 && bs > 22) { bs -= 2; F(800, bs); }
  ctx.fillStyle = '#fff'; txt(b1 + (b1 && b2 ? ' ' : ''), 64, mid, -.3);
  ctx.fillStyle = T.bandAccent; txt(b2, 64 + tw(b1 + (b1 && b2 ? ' ' : '')), mid, -.3);
  F(700, 20); ctx.fillStyle = T.bandSub; txt(sub, W - 64 - subW, CONTENT_BOTTOM + BAND_H / 2 + 7, 1.2);
  // confirmed-partners footer (locked)
  if (assets.footer) ctx.drawImage(assets.footer, 0, FOOT_Y, W, H - FOOT_Y);
  else { ctx.fillStyle = '#fff'; ctx.fillRect(0, FOOT_Y, W, H - FOOT_Y); }
}

function drawBase(T, dotsW) {
  if (T.bg2) { const g = ctx.createLinearGradient(0, 0, 0, CONTENT_BOTTOM); g.addColorStop(0, T.bg); g.addColorStop(1, T.bg2); ctx.fillStyle = g; }
  else ctx.fillStyle = T.bg;
  ctx.fillRect(0, 0, W, CONTENT_BOTTOM);
  ctx.fillStyle = T.dot;
  for (let y = 13; y < CONTENT_BOTTOM * .6; y += 26) { ctx.globalAlpha = 1 - y / (CONTENT_BOTTOM * .6); for (let x = 13; x < dotsW; x += 26) { ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill(); } }
  ctx.globalAlpha = 1;
}
const drawStrip = T => { const strip = T.strip === 'white' ? assets.stripWhite : assets.stripNavy; if (strip) ctx.drawImage(strip, 64, 56, strip.width * 48 / strip.height, 48); };

/* ----- "Project done": the post-operation post. One big group photo, "successfully implemented",
   title, date and venue, thank-you logos and optional real numbers. (VP feedback, 21 Nov 2026: the
   post-op is still an announcement that the project happened, built around one photo of everyone.) ----- */
const statsList = () => [[state.s1n, state.s1l], [state.s2n, state.s2l], [state.s3n, state.s3l]].map(([n, l]) => [(n || '').trim(), (l || '').trim()]).filter(([n, l]) => n || l);
const RIGHT_X = 664, RIGHT_W = 352;

function drawChip(T, x, y, chip, draw) {
  F(800, 17); const w = tw(chip, 3) + 36 + 19;
  if (draw) {
    ctx.fillStyle = T.chipBg; rr(x, y, w, 42, 21); ctx.fill();
    ctx.fillStyle = T.chipDot; ctx.beginPath(); ctx.arc(x + 22.5, y + 21, 4.5, 0, 7); ctx.fill();
    ctx.fillStyle = T.chipInk; txt(chip, x + 37, y + 27.5, 3);
  }
  return w;
}

// Thank-you logos (or partner names) and the optional numbers, in the right-hand column.
function drawRecapRight(T, top, draw) {
  const x = RIGHT_X, w = RIGHT_W; let y = top;
  const lab = (state.pLabel || '').toUpperCase().trim();
  if (images.logos.length) {
    if (lab) { F(800, 13); if (draw) { ctx.fillStyle = T.label; txt(lab, x, y + 11, 2.6); } y += 13 + 14; }
    let items = images.logos.map(l => { const im = l.draw, a = im.width / im.height, h = Math.min(88, 230 / a); return { im, w: h * a, h }; });
    const gap = 30, pad = T.dark ? 14 : 0, maxW = w - pad * 2;
    const total = items.reduce((s, it) => s + it.w, 0) + gap * (items.length - 1);
    if (total > maxW) { const k = maxW / total; items = items.map(it => ({ ...it, w: it.w * k, h: it.h * k })); }
    const rowH = Math.max(...items.map(it => it.h)), rowW = Math.min(total, maxW);
    if (draw) {
      if (T.dark) { ctx.fillStyle = '#fff'; rr(x, y, rowW + pad * 2, rowH + pad * 2, 14); ctx.fill(); }
      let cx = x + pad;
      items.forEach((it, i) => {
        if (i) { ctx.fillStyle = T.divider; ctx.fillRect(cx + gap / 2 - 1, y + pad + rowH * .1, 2, rowH * .8); cx += gap; }
        ctx.drawImage(it.im, cx, y + pad + (rowH - it.h) / 2, it.w, it.h); cx += it.w;
      });
    }
    y += rowH + pad * 2;
  } else if ((state.partners || '').trim()) {
    if (lab) { F(800, 13); if (draw) { ctx.fillStyle = T.label; txt(lab, x, y + 11, 2.6); } y += 13 + 12; }
    F(700, 22); wrap(state.partners.trim(), w).slice(0, 3).forEach(l => { if (draw) { ctx.fillStyle = T.accent; txt(l, x, y + 21); } y += 30; });
  }
  const st = statsList();
  if (st.length) {
    if (y > top) y += 22;
    const cw = w / st.length;
    let rowH = 0;
    st.forEach(([n, l], i) => {
      const cx = x + i * cw; let yy = y;
      if (n) { let ns = 44; F(800, ns); while (tw(n, -1) > cw - 14 && ns > 24) { ns -= 2; F(800, ns); } if (draw) { ctx.fillStyle = T.accent; txt(n, cx, yy + ns * .8, -1); } yy += ns * .95; }
      F(600, 15); wrap(l, cw - 14).slice(0, 2).forEach(t => { if (draw) { ctx.fillStyle = T.muted; txt(t, cx, yy + 15); } yy += 20; });
      rowH = Math.max(rowH, yy - y);
    });
    y += rowH;
  }
  return y;
}

function drawRecapText(T, top, fs, g, draw) {
  const x = 64, hasRight = images.logos.length || (state.partners || '').trim() || statsList().length;
  const maxW = hasRight ? RIGHT_X - x - 40 : 952;
  let y = top;
  const chip = (state.chip || '').toUpperCase().trim(), k = (state.kicker || '').toUpperCase().trim();
  if (chip || k) {
    let kx = x;
    if (chip) kx += drawChip(T, x, y, chip, draw) + 16;
    if (k) {
      F(800, 17); const kt = '✓  ' + k, kw = tw(kt, 2.4) + 32;
      if (chip && kx + kw > x + maxW) { y += 42 + 12; kx = x; }
      if (draw) { ctx.fillStyle = T.accent; rr(kx, y, kw, 42, 21); ctx.fill(); ctx.fillStyle = '#fff'; txt(kt, kx + 16, y + 27.5, 2.4); }
    }
    y += 42 + 18 * g;
  }
  const L = [state.h1, state.h2].map(s => (s || '').trim()).filter(Boolean);
  F(800, fs);
  if (L.length === 2 && tw(L[0] + ' ' + L[1], -.035 * fs) <= maxW) {
    if (draw) { ctx.fillStyle = T.ink; txt(L[0] + ' ', x, y + fs * .8, -.035 * fs); ctx.fillStyle = T.accent; txt(L[1], x + tw(L[0] + ' ', -.035 * fs), y + fs * .8, -.035 * fs); }
    y += fs * .96;
  } else L.forEach((l, i) => { if (draw) { ctx.fillStyle = i === 1 ? T.accent : T.ink; txt(l, x, y + fs * .8, -.035 * fs); } y += fs * .94; });
  const d = fmtDate(state.date), place = [state.venue, state.area].map(s => (s || '').trim()).filter(Boolean).join(', ');
  if (d || place) {
    y += 14 * g; const y0 = y, bx = x + 26;
    if (d) { F(800, 24); if (draw) { ctx.fillStyle = T.ink; txt(d, bx, y + 23); } y += 32; }
    if (place) { F(600, 21); wrap(place, maxW - 26).slice(0, 2).forEach(l => { if (draw) { ctx.fillStyle = T.muted; txt(l, bx, y + 20); } y += 28; }); }
    if (draw) { ctx.fillStyle = T.rule; ctx.fillRect(x, y0 + 2, 6, y - y0 - 4); }
  }
  return y;
}

function renderRecap(T) {
  drawBase(T, W);
  drawStrip(T);
  const PT = 124, GAP_TXT = 34, BOTTOM = CONTENT_BOTTOM - 30, px = 40, pw = W - 80;
  // a group photo must show everyone, so the frame follows the photo's own shape instead of cropping the ends off
  const im = images.hero, ratio = im ? (im.naturalWidth || im.width) / (im.naturalHeight || im.height) : 1.5;
  const want = Math.round(pw / Math.min(Math.max(ratio, 1), 2.4));
  let fs = 110, g = 1.4;
  const blockH = () => Math.max(drawRecapText(T, 0, fs, g, false), drawRecapRight(T, 0, false));
  const room = () => BOTTOM - PT - GAP_TXT - blockH();
  while (room() < Math.min(want, 560) && fs > 50) fs -= 4;
  while (room() < Math.min(want, 560) && g > .3) g -= .1;
  const phH = Math.max(380, Math.min(want, room()));
  // whatever room the photo doesn't need goes above and below the text
  const spare = room() - phH, top = PT + phH + GAP_TXT + Math.round(spare * .35);

  ctx.save(); ctx.shadowColor = 'rgba(10,40,80,.28)'; ctx.shadowBlur = 44; ctx.shadowOffsetY = 18;
  ctx.fillStyle = '#fff'; rr(px, PT, pw, phH, 26); ctx.fill(); ctx.restore();
  ctx.save(); rr(px, PT, pw, phH, 26); ctx.clip();
  if (im) cover(im, px, PT, pw, phH, state.hx / 100, state.hy / 100, state.hz / 100);
  else placeholder(px, PT, pw, phH, 'Add the group photo');
  ctx.restore();
  drawTag(T, px + 24, PT + phH - 64);

  drawRecapText(T, top, fs, g, true);
  drawRecapRight(T, top + 4, true);
  drawBandAndFooter(T);
}

/* ----- BOD meeting attendance: tick who is coming, the pubmat sorts them into two groups ----- */
const BOARD_2027 = [
  ['matt-malagar', 'Matt Erikson Malagar', 'Pres. Matt Malagar', 'LO President'],
  ['daryl-jabil', 'Daryl Niño Jabil', 'IPP Daryl Jabil', 'Immediate Past President'],
  ['amiesteven-lao', 'Atty. Amiesteven Lao', 'Atty. Steve Lao', 'Executive Vice President, Internal'],
  ['johnel-luceno', 'Johnel Luceño', 'Nel Luceño', 'Executive Vice President, External'],
  ['ren-oliva', 'Ren Oliva', 'Ren Oliva', 'Executive Secretary'],
  ['pedro-fernan', 'Pedro Fernan III', 'Pidot Fernan', 'Executive Treasurer'],
  ['mark-veloso', 'Atty. Mark Jason Veloso', 'Atty. Mark Veloso', 'General Legal Counsel'],
  ['adrian-tan', 'Adrian Tan', 'Adrian Tan', 'Auditor'],
  ['gian-batiller', 'Gian Martin Batiller', 'Gian Batiller', 'VP, Organizational Development'],
  ['joshua-toledo', 'Joshua Toledo', 'Joshua Toledo', 'VP, Training'],
  ['martin-manalili', 'Martin Manalili', 'Martin Manalili', 'VP, Business Development'],
  ['jynx-chanjueco', 'Jynx King Chanjueco', 'Jynx Chanjueco', 'VP, Community Development'],
  ['jay-alegarbes', 'Jay Emanuel Alegarbes', 'Jay Alegarbes', 'VP, Linkages'],
  ['nino-miole', 'Niño Jan Miole', 'Niño Miole', 'VP, Communications'],
  ['juv-rivera', 'John Juv Rivera', 'Juv Rivera', 'Director for Recruitment & Engagements'],
  ['kim-mozo', 'Kim Ralph Mozo', 'Kim Mozo', 'Local Skills Development Director'],
  ['sukho-cho', 'Sukho Cho', 'Sukho Cho', 'Director for Business & Partnerships'],
  ['charles-ausejo', 'Charles Ausejo Jr.', 'Charles Ausejo', 'Director for Special Projects'],
  ['andreu-padernal', 'Andreu Padernal', 'Andreu Padernal', 'Director for International Relations'],
  ['glenn-java', 'Glenn Java', 'Glenn Java', 'Director for National Relations'],
].map(([id, name, short, role]) => ({ id, name, short, role, photo: `assets/bod/${id}.jpg`, on: false }));
const SOFT_PHOTOS = new Set(['martin-manalili', 'juv-rivera', 'sukho-cho', 'jynx-chanjueco', 'charles-ausejo']);
const BODM_DEFAULTS = {
  mode: 'bodm', mNo: '1st', mYear: '2027 JCI Cebu', mTitle: "Board of Directors' Meeting", theme: 'sky',
  date: '', t1: '18:30', t2: '', venue: 'JCI Annex Bldg.', area: 'Pelaez St., Kamagayan, Cebu City', showNames: true,
  band: 'Kindly confirm your', bandHi: 'attendance!', hashtag: 'JCICebu', tag: '',
};
const LS_ROSTER = 'jcpm-bodm-roster-v1', LS_MEET = 'jcpm-bodm-meeting-v1';
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
};
let roster = (store.get(LS_ROSTER) || BOARD_2027).map(m => ({ ...m }));
const faces = {}; // id -> loaded image
async function loadFace(m) {
  if (!m.photo) { faces[m.id] = null; return; }
  if (faces[m.id] && faces[m.id].src === new URL(m.photo, location.href).href) return;
  try { faces[m.id] = await loadImg(m.photo); } catch { faces[m.id] = null; }
}
const saveRoster = () => { if (!store.set(LS_ROSTER, roster)) toast('Could not save on this phone'); };
const saveMeeting = () => { const o = {}; for (const k of Object.keys(BODM_DEFAULTS)) o[k] = state[k]; store.set(LS_MEET, o); };
const loadMeeting = () => ({ ...STATS0, ...BLANK, ...BODM_DEFAULTS, ...(store.get(LS_MEET) || {}), mode: 'bodm' });

// Try every column count and keep the one that gives the biggest faces.
function bodmLayout(n1, n2, avail, showNames) {
  let best = { cols: 10, colW: 95.2, D: 56, nameH: 0, rowH: 70 };
  for (const cols of [5, 6, 7, 8, 9, 10]) {
    const colW = 952 / cols;
    for (let D = Math.min(150, colW - 16); D >= 56; D -= 2) {
      const nameH = showNames ? Math.max(14, Math.round(D * .15)) * 2 + 14 : 0;
      const rowH = D + nameH + 14, rows = Math.ceil(n1 / cols) + Math.ceil(n2 / cols);
      const heads = 60 + (n2 ? 60 + 18 : 0) + (n1 ? 0 : 40);
      if (heads + rows * rowH <= avail) { if (D > best.D) best = { cols, colW, D, nameH, rowH }; break; }
    }
  }
  return best;
}

function drawFace(m, cx, cy, D, ring, T) {
  ctx.save(); ctx.shadowColor = 'rgba(10,40,80,.18)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
  ctx.fillStyle = ring; ctx.beginPath(); ctx.arc(cx, cy, D / 2, 0, 7); ctx.fill(); ctx.restore();
  const r = D / 2 - Math.max(3, D * .045);
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
  const im = faces[m.id];
  if (im) cover(im, cx - r, cy - r, r * 2, r * 2, .5, .25);
  else {
    ctx.fillStyle = '#dfe8f1'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    const ini = m.name.replace(/^(Atty\.|Pres\.|Hon\.)\s*/i, '').split(/\s+/).filter(Boolean).map(s => s[0]).slice(0, 2).join('').toUpperCase();
    F(800, r * .8); ctx.fillStyle = '#6b7891'; ctx.textAlign = 'center'; ctx.fillText(ini, cx, cy + r * .28); ctx.textAlign = 'left';
  }
  ctx.restore();
}

function drawGroupHead(T, x, y, kind, label, count) {
  const cx = x + 22, cy = y + 22;
  if (kind === 'yes') {
    ctx.fillStyle = T.accent; ctx.beginPath(); ctx.arc(cx, cy, 20, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 9, cy + 1); ctx.lineTo(cx - 2.5, cy + 8); ctx.lineTo(cx + 10, cy - 7); ctx.stroke();
  } else {
    ctx.strokeStyle = T.ink; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(cx, cy, 18.5, 0, 7); ctx.stroke();
    F(800, 24); ctx.fillStyle = T.ink; ctx.textAlign = 'center'; ctx.fillText('?', cx, cy + 9); ctx.textAlign = 'left';
  }
  F(800, 32); ctx.fillStyle = T.ink; txt(label, x + 58, y + 34, -.4);
  const lw = tw(label, -.4); F(800, 18); const ct = String(count), pw = Math.max(40, tw(ct) + 24);
  ctx.fillStyle = kind === 'yes' ? T.accent : (T.dark ? 'rgba(255,255,255,.16)' : '#e3e9f2');
  rr(x + 58 + lw + 14, y + 9, pw, 30, 15); ctx.fill();
  ctx.fillStyle = kind === 'yes' ? '#fff' : T.ink; ctx.textAlign = 'center'; ctx.fillText(ct, x + 58 + lw + 14 + pw / 2, y + 30); ctx.textAlign = 'left';
}

function renderBodm(T) {
  drawBase(T, W);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, CONTENT_BOTTOM); ctx.clip();
  ctx.strokeStyle = T.dark ? 'rgba(255,255,255,.08)' : 'rgba(0,151,215,.10)'; ctx.lineWidth = 3;
  for (const r of [140, 230, 320]) { ctx.beginPath(); ctx.arc(W + 40, -40, r, 0, 7); ctx.stroke(); }
  ctx.restore();
  drawStrip(T);
  const x = 64; let y = 142;
  // title: "1ST 2027 JCI CEBU" over "BOARD OF DIRECTORS' MEETING"
  const l1 = [state.mNo, state.mYear].map(s => (s || '').trim()).filter(Boolean).join(' ').toUpperCase();
  const l2 = (state.mTitle || '').trim().toUpperCase();
  let f1 = 62; F(800, f1); while (tw(l1, -1.5) > 952 && f1 > 30) { f1 -= 2; F(800, f1); }
  if (l1) { ctx.fillStyle = T.ink; txt(l1, x, y + f1 * .8, -1.5); y += f1 * .98; }
  let f2 = 50; F(800, f2); while (tw(l2, -1) > 952 && f2 > 26) { f2 -= 2; F(800, f2); }
  if (l2) { ctx.fillStyle = T.accent; txt(l2, x, y + f2 * .8, -1); y += f2 * .98; }
  const d = fmtDate(state.date), t = fmtTime(state.t1, state.t2), place = [state.venue, state.area].map(s => (s || '').trim()).filter(Boolean).join(', ');
  const when = [d, t].filter(Boolean).join('  ·  ');
  if (when || place) {
    y += 14; const y0 = y, bx = x + 26;
    if (when) { F(800, 25); if (draw1(when, bx, y + 24, T.ink)) y += 34; }
    if (place) { F(600, 22); wrap(place, 952 - 26).slice(0, 2).forEach(l => { ctx.fillStyle = T.muted; txt(l, bx, y + 21); y += 30; }); }
    ctx.fillStyle = T.rule; ctx.fillRect(x, y0 + 2, 6, y - y0 - 4);
  }
  y += 30;

  const yes = roster.filter(m => m.on), wait = roster.filter(m => !m.on);
  const avail = CONTENT_BOTTOM - 26 - y, L = bodmLayout(yes.length, wait.length, avail, !!state.showNames);
  // spread any spare room so the faces don't bunch at the top
  const used = 60 + (wait.length ? 78 : 0) + (yes.length ? 0 : 40) + (Math.ceil(yes.length / L.cols) + Math.ceil(wait.length / L.cols)) * L.rowH;
  const spare = Math.max(0, avail - used); y += Math.min(40, spare * .3);
  const drawGroup = (list, kind, label) => {
    drawGroupHead(T, x, y, kind, label, list.length); y += 60;
    if (!list.length) { F(600, 20); ctx.fillStyle = T.muted; txt('No confirmations yet.', x + 58, y + 14); y += 40; return; }
    list.forEach((m, i) => {
      const c = i % L.cols, r = Math.floor(i / L.cols), cx = x + c * L.colW + L.colW / 2, top = y + r * L.rowH;
      drawFace(m, cx, top + L.D / 2, L.D, kind === 'yes' ? T.accent : (T.dark ? 'rgba(255,255,255,.35)' : '#c7d1de'), T);
      if (L.nameH) {
        const fsN = Math.max(14, Math.round(L.D * .15)); F(700, fsN); ctx.textAlign = 'center'; ctx.fillStyle = T.ink;
        wrap(m.short || m.name, L.colW - 6).slice(0, 2).forEach((l, k) => ctx.fillText(l, cx, top + L.D + 8 + fsN + k * (fsN + 3)));
        ctx.textAlign = 'left';
      }
    });
    y += Math.ceil(list.length / L.cols) * L.rowH;
  };
  drawGroup(yes, 'yes', 'Attending');
  if (wait.length) { y += 18 + Math.min(60, spare * .45); drawGroup(wait, 'wait', 'Waiting for confirmation'); }
  drawBandAndFooter(T);
}
/* ---------- Project done: the photo set ----------
   Like the chapter's own post-op posts (Biz D.A.K. Exchange, Nov 2026): every photo of the
   project gets the same frame, and they go up together as one album post. The frame: the
   2027 line-up split in two (JCIP + JCI Cebu top-left, Champion Genuine Impact | El Vinta +
   SALAMAT bottom-right), a JCI-blue glow down the left edge, the area pill bottom-left, and
   the confirmed-partners footer under the photo. */
function renderPhoto(i) {
  const ph = images.set[i], PH = FOOT_Y;
  ctx.fillStyle = '#0b1a3a'; ctx.fillRect(0, 0, W, PH);
  if (ph) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, PH); ctx.clip();
    if (ph.z < 100) { // zoomed out to show the whole group: a blurred, darker copy fills the gaps
      ctx.filter = 'blur(30px)'; cover(ph.img, -60, -60, W + 120, PH + 120, .5, .5, 1); ctx.filter = 'none';
      ctx.fillStyle = 'rgba(6,18,46,.35)'; ctx.fillRect(0, 0, W, PH);
      // the photo itself, with its edges feathered into the blur
      const iw = ph.img.naturalWidth || ph.img.width, ih = ph.img.naturalHeight || ph.img.height, k = Math.max(W / iw, PH / ih) * ph.z / 100;
      const dw = iw * k, dh = ih * k, dx = (W - dw) / 2, dy = (PH - dh) * ph.fy / 100;
      const oc = document.createElement('canvas'); oc.width = W; oc.height = PH; const o = oc.getContext('2d'); o.imageSmoothingQuality = 'high';
      o.drawImage(ph.img, dx, dy, dw, dh); o.globalCompositeOperation = 'destination-in';
      const fv = Math.min(80, dh * .1), fh = Math.min(80, dw * .1);
      const mv = o.createLinearGradient(0, dy, 0, dy + dh);
      mv.addColorStop(0, dy > 0 ? 'rgba(0,0,0,0)' : '#000'); mv.addColorStop(fv / dh, '#000'); mv.addColorStop(1 - fv / dh, '#000'); mv.addColorStop(1, dy + dh < PH ? 'rgba(0,0,0,0)' : '#000');
      o.fillStyle = mv; o.fillRect(0, 0, W, PH);
      if (dw < W) { const mh = o.createLinearGradient(dx, 0, dx + dw, 0); mh.addColorStop(0, 'rgba(0,0,0,0)'); mh.addColorStop(fh / dw, '#000'); mh.addColorStop(1 - fh / dw, '#000'); mh.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = mh; o.fillRect(0, 0, W, PH); }
      ctx.drawImage(oc, 0, 0);
    } else cover(ph.img, 0, 0, W, PH, .5, ph.fy / 100, ph.z / 100);
    ctx.restore();
  }
  else placeholder(0, 0, W, PH, 'Add your project photos');
  // JCI-blue glow down the left edge, a soft top for the logos, a soft bottom for the pill
  let g = ctx.createLinearGradient(0, 0, 360, 0);
  g.addColorStop(0, 'rgba(0,110,230,.52)'); g.addColorStop(.3, 'rgba(0,140,225,.26)'); g.addColorStop(1, 'rgba(0,151,215,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 360, PH);
  g = ctx.createRadialGradient(0, 0, 0, 0, 0, 520);
  g.addColorStop(0, 'rgba(0,90,200,.34)'); g.addColorStop(1, 'rgba(0,90,200,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 620, 520);
  g = ctx.createLinearGradient(0, PH - 260, 0, PH);
  g.addColorStop(0, 'rgba(6,18,46,0)'); g.addColorStop(1, 'rgba(6,18,46,.6)');
  ctx.fillStyle = g; ctx.fillRect(0, PH - 260, W, 260);
  // logos
  if (assets.frameTop) { const h = 92; ctx.drawImage(assets.frameTop, 52, 50, assets.frameTop.width * h / assets.frameTop.height, h); }
  const bh = 78, bw = assets.frameBot ? assets.frameBot.width * bh / assets.frameBot.height : 0;
  if (assets.frameBot) ctx.drawImage(assets.frameBot, W - 52 - bw, PH - 46 - bh, bw, bh);
  // area pill
  const pill = (state.pill || '').trim();
  if (pill) {
    const maxW = W - 52 - bw - 40 - 52; let t = pill;
    for (const fs of [27, 25, 23]) { F(600, fs); if (tw(t) + 64 <= maxW) break; }   // the line-up beside it is wider since 4CTIVATED joined
    while (tw(t) + 64 > maxW && t.length > 3) t = t.slice(0, -2) + '…';
    const pw = tw(t) + 64, ph2 = 62, px = 52, py = PH - 46 - ph2 - (bh - ph2) / 2;
    ctx.fillStyle = 'rgba(8,24,60,.28)'; rr(px, py, pw, ph2, ph2 / 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; rr(px, py, pw, ph2, ph2 / 2); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; txt(t, px + 32, py + ph2 / 2 + 1); ctx.textBaseline = 'alphabetic';
  }
  // confirmed-partners footer (locked)
  if (assets.footer) ctx.drawImage(assets.footer, 0, FOOT_Y, W, H - FOOT_Y);
}
function drawSetList() {
  const box = $('#setList'); if (!box) return; box.replaceChildren();
  images.set.forEach((p, i) => {
    const fig = document.createElement('figure'), img = document.createElement('img'), d = document.createElement('div');
    img.src = p.thumb; img.alt = `Photo ${i + 1}`; if (i === sel) fig.style.outline = '3px solid var(--yellow)';
    img.onclick = () => selectPhoto(i);
    const mk = (t, f, lab) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', lab); b.onclick = f; d.append(b); return b; };
    mk('Show', () => selectPhoto(i), `Show photo ${i + 1}`);
    mk('◀', () => { if (i > 0) { images.set.splice(i - 1, 0, images.set.splice(i, 1)[0]); sel = i - 1; drawSetList(); schedule(); } }, `Move photo ${i + 1} earlier`).disabled = i === 0;
    mk('▶', () => { if (i < images.set.length - 1) { images.set.splice(i + 1, 0, images.set.splice(i, 1)[0]); sel = i + 1; drawSetList(); schedule(); } }, `Move photo ${i + 1} later`).disabled = i === images.set.length - 1;
    mk('✕', () => { images.set.splice(i, 1); sel = Math.max(0, Math.min(sel, images.set.length - 1)); drawSetList(); syncSetSliders(); schedule(); }, `Remove photo ${i + 1}`);
    fig.append(img, d); box.append(fig);
  });
  const n = images.set.length;
  $('#setCount').textContent = n ? `Photo ${sel + 1} of ${n} in the preview` : 'No photos yet';
  $('#dl').textContent = state.mode === 'photos' && n > 1 ? `⬇ Download all ${n} photos` : '⬇ Download pubmat';
}
function syncSetSliders() { const p = images.set[sel]; $('#setFy').value = p ? p.fy : 40; $('#setZ').value = p ? p.z : 100; }
function selectPhoto(i) { sel = i; drawSetList(); syncSetSliders(); schedule(); $('.preview').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function thumbOf(img) { const c = document.createElement('canvas'), w = img.width, h = img.height, k = 240 / Math.max(w, h); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .8); }
function photosCaption() {
  const name = (state.pname || '').trim() || 'our project', pill = (state.pill || '').trim(), partners = (state.partners || '').trim();
  const d = fmtDate(state.date), place = [state.venue, state.area].map(s => (s || '').trim()).filter(Boolean).join(', ');
  const lines = [name + (pill ? ` | ${pill}` : ''), ''];
  lines.push(`${d ? 'On ' + d + ', ' : ''}JCI Cebu${partners ? ', together with ' + partners + ',' : ''} successfully implemented ${name}${place ? ' at ' + place : ''}.`);
  const close = [state.band, state.bandHi].map(s => (s || '').trim()).filter(Boolean).join(' ');
  if (close) lines.push('', close + (partners ? ` Thank you, ${partners}.` : ''));
  lines.push('', 'SALAMAT. Gratitude in Motion. 💙');
  const tags = ['#JCICebu', state.hashtag ? '#' + state.hashtag.replace(/^#/, '').replace(/\s+/g, '') : '', '#SALAMAT79', '#GratitudeInMotion', '#ChampionGenuineImpact'];
  lines.push('', [...new Set(tags.filter(Boolean))].join(' '));
  return lines.join('\n');
}
function draw1(t, x, y, col) { ctx.fillStyle = col; txt(t, x, y); return true; }


/* ---------- second announcement layout: big photo on top, title across the full width ---------- */
const hex3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mixHex = (a, b, t) => { const A = hex3(a), B = hex3(b); return A.map((v, i) => Math.round(v + (B[i] - v) * t)); };
function posterInfo(T, x, y, w, draw) { // the white card: date, time, place, outfit
  const d = annDate(), t = annTime(), v = annVenue(), a = (state.area || '').trim(), m = (state.meet || '').trim(), o = (state.outfit || '').trim();
  if (!(d || t || v || a || m || o)) return 0;
  const pad = 26, tx = x + pad + 10, iw = w - pad * 2 - 10, rows = [];
  if (d) { F(800, 30); wrap(d, iw, -.3).forEach(l => rows.push(['d', l, 38])); }
  if (t) rows.push(['t', t, 34]);
  if (v) { rows.push(['gap', '', 8]); F(700, 21); wrap(v, iw).forEach(l => rows.push(['v', l, 28])); }
  if (a) { if (!v) rows.push(['gap', '', 8]); F(500, 20); wrap(a, iw).forEach(l => rows.push(['a', l, 27])); }
  if (m) { rows.push(['gap', '', 12], ['lab', 'MEETING PLACE', 22]); F(600, 20); wrap(m, iw).forEach(l => rows.push(['m', l, 27])); }
  if (o) { rows.push(['gap', '', 12], ['lab', 'OUTFIT', 22]); F(700, 21); wrap(o, iw).forEach(l => rows.push(['o', l, 28])); }
  const h = pad * 2 - 6 + rows.reduce((s, r) => s + r[2], 0);
  if (draw) {
    const acc = /^#0a/.test(T.col[2]) ? '#0a86c4' : '#1F4789';
    ctx.save(); ctx.shadowColor = 'rgba(10,30,70,.30)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 22; ctx.fillStyle = '#fff'; rr(x, y, w, h, 22); ctx.fill(); ctx.restore();
    ctx.save(); rr(x, y, w, h, 22); ctx.clip(); ctx.fillStyle = T.col[1]; ctx.fillRect(x, y, 10, h); ctx.restore();
    let cy = y + pad - 4;
    for (const [k, s, lh] of rows) {
      if (k === 'd') { F(800, 30); ctx.fillStyle = '#130F2D'; txt(s, tx, cy + 29, -.3); }
      else if (k === 't') { F(700, 24); ctx.fillStyle = acc; txt(s, tx, cy + 24); }
      else if (k === 'v') { F(700, 21); ctx.fillStyle = '#130F2D'; txt(s, tx, cy + 21); }
      else if (k === 'a') { F(500, 20); ctx.fillStyle = '#4b5a75'; txt(s, tx, cy + 20); }
      else if (k === 'lab') { F(800, 13); ctx.fillStyle = acc; txt(s, tx, cy + 13, 2.6); }
      else if (k === 'm') { F(600, 20); ctx.fillStyle = '#130F2D'; txt(s, tx, cy + 20); }
      else if (k === 'o') { F(700, 21); ctx.fillStyle = '#130F2D'; txt(s, tx, cy + 21); }
      cy += lh;
    }
  }
  return h;
}
function posterLeft(T, x, y, w, g, draw) { // invitation, points, partner logos
  const y0 = y, lead = (state.lead || '').trim();
  if (lead) { F(500, 25); for (const l of wrap(lead, w).slice(0, 4)) { if (draw) { ctx.fillStyle = T.muted; txt(l, x, y + 24); } y += 34; } y += 10 * g; }
  const pts = String(state.pts || '').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 4);
  for (const p of pts) {
    F(700, 23); const ls = wrap(p, w - 40).slice(0, 2);
    if (draw) {
      ctx.fillStyle = T.accent; ctx.beginPath(); ctx.arc(x + 13, y + 15, 13, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x + 7, y + 15.5); ctx.lineTo(x + 11.5, y + 20); ctx.lineTo(x + 19.5, y + 10.5); ctx.stroke();
    }
    ls.forEach(l => { if (draw) { ctx.fillStyle = T.ink; txt(l, x + 38, y + 23); } y += 31; });
    y += 7 * g;
  }
  const hadText = y > y0;
  const yp = drawPartners(T, x, hadText ? y : y - 22 * Math.min(g, 1), g, draw, Math.min(w, 540));
  return Math.max(y, yp) - y0;
}
function posterBlock(T, fs, g, top, draw) {
  const x = 64; let y = top;
  const chip = (state.chip || '').toUpperCase().trim();
  if (chip) {
    F(800, 17); const w = tw(chip, 3) + 36 + 19;
    if (draw) {
      ctx.fillStyle = T.chipBg; rr(x, y, w, 42, 21); ctx.fill();
      ctx.fillStyle = T.chipDot; ctx.beginPath(); ctx.arc(x + 22.5, y + 21, 4.5, 0, 7); ctx.fill();
      ctx.fillStyle = T.chipInk; txt(chip, x + 37, y + 27.5, 3);
    }
    y += 42 + 22 * g;
  }
  const k = (state.kicker || '').toUpperCase().trim();
  if (k) { F(700, 18); if (draw) { ctx.fillStyle = T.muted; txt(k, x, y + 15, 2.9); } y += 18 + 12 * g; }
  const L = [state.h1, state.h2].map(s => (s || '').trim()).filter(Boolean);
  F(800, fs);
  L.forEach((l, i) => { if (draw) { ctx.fillStyle = i === 1 ? T.accent : T.ink; txt(l, x, y + fs * .8, -.035 * fs); } y += fs * .94; });
  y += 20 * g;
  const cw = 372, hasInfo = posterInfo(T, 0, 0, cw, false) > 0, lw = hasInfo ? 520 : 952;
  if (draw && hasInfo) { // the colour slab the card stands on
    const cg = ctx.createLinearGradient(0, y, 0, CONTENT_BOTTOM); T.col.forEach((c, i) => cg.addColorStop(i / (T.col.length - 1), c));
    ctx.save(); rr(W - 250, y - 26, 300, CONTENT_BOTTOM - y + 80, 44); ctx.clip();
    ctx.fillStyle = cg; ctx.fillRect(W - 250, y - 26, 250, CONTENT_BOTTOM - y + 26);
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 3;
    for (const r of [90, 160, 230, 300]) { ctx.beginPath(); ctx.arc(W + 40, CONTENT_BOTTOM + 40, r, 0, 7); ctx.stroke(); }
    ctx.restore();
  }
  const lh = posterLeft(T, x, y, lw, g, draw);
  const ch = hasInfo ? posterInfo(T, W - 64 - cw, y + 6, cw, draw) + 6 : 0;
  return y + Math.max(lh, ch) - top;
}
function renderPoster(T) {
  const BOT = 1036, MINTOP = 350;
  F(800, 100);
  const widest = Math.max(1, ...[state.h1, state.h2].map(s => (s || '').trim()).filter(Boolean).map(l => tw(l, -3.5)));
  let fs = Math.min(128, Math.floor(100 * 940 / widest)), g = 1;
  while (BOT - posterBlock(T, fs, g, 0, false) < MINTOP && fs > 60) fs -= 4;
  while (BOT - posterBlock(T, fs, g, 0, false) < MINTOP && g > .3) g -= .1;
  while (g < 2.2 && BOT - posterBlock(T, fs, g + .1, 0, false) >= 640) g += .1;
  const top = Math.max(230, Math.min(690, BOT - posterBlock(T, fs, g, 0, false))), PH = top + 44;

  // page colour, then the photo across the top
  if (T.bg2) { const bgG = ctx.createLinearGradient(0, 0, 0, CONTENT_BOTTOM); bgG.addColorStop(0, T.bg); bgG.addColorStop(1, T.bg2); ctx.fillStyle = bgG; }
  else ctx.fillStyle = T.bg;
  ctx.fillRect(0, 0, W, CONTENT_BOTTOM);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, PH); ctx.clip();
  if (images.hero) cover(images.hero, 0, 0, W, PH, state.hx / 100, state.hy / 100, state.hz / 100);
  else placeholder(0, 0, W, PH, 'Add your photo');
  ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 3;
  for (const r of [150, 240, 330, 420, 510]) { ctx.beginPath(); ctx.arc(W + 70, -70, r, 0, 7); ctx.stroke(); }
  ctx.restore();
  // a dark veil under the logos, and the photo fading into the page colour
  const veil = ctx.createLinearGradient(0, 0, 0, 220); veil.addColorStop(0, 'rgba(19,15,45,.72)'); veil.addColorStop(1, 'rgba(19,15,45,0)');
  ctx.fillStyle = veil; ctx.fillRect(0, 0, W, 220);
  const c = T.bg2 ? mixHex(T.bg, T.bg2, PH / CONTENT_BOTTOM) : hex3(T.bg), fade = ctx.createLinearGradient(0, PH - 210, 0, PH);
  fade.addColorStop(0, `rgba(${c},0)`); fade.addColorStop(.6, `rgba(${c},.72)`); fade.addColorStop(1, `rgba(${c},1)`);
  ctx.fillStyle = fade; ctx.fillRect(0, PH - 210, W, 211);

  if (assets.stripWhite) ctx.drawImage(assets.stripWhite, 64, 56, assets.stripWhite.width * 48 / assets.stripWhite.height, 48);
  const tag = (state.tag || '').toUpperCase().trim();
  if (tag) { F(800, 17); drawTag(T, W - 64 - (tw(tag, 2.4) + 32), 62); }

  // the second photo, as a small tilted print over the big one
  if (state.recOn && images.rec && top >= 330) {
    const iw = 300, ih = 214, lab = (state.rLabel || '').toUpperCase().trim(), capH = lab ? 40 : 0;
    ctx.save(); ctx.translate(W - 64 - iw / 2 - 8, top - 60); ctx.rotate(3 * Math.PI / 180);
    ctx.shadowColor = 'rgba(10,30,70,.40)'; ctx.shadowBlur = 44; ctx.shadowOffsetY = 20;
    ctx.fillStyle = '#fff'; rr(-iw / 2 - 9, -ih / 2 - 9, iw + 18, ih + 18 + capH, 8); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.save(); ctx.beginPath(); ctx.rect(-iw / 2, -ih / 2, iw, ih); ctx.clip(); cover(images.rec, -iw / 2, -ih / 2, iw, ih, .5, state.ry / 100); ctx.restore();
    if (lab) { F(800, 14); ctx.fillStyle = '#1F4789'; txt(lab, -iw / 2 + 4, ih / 2 + 27, 2.6); }
    ctx.restore();
  }

  posterBlock(T, fs, g, top, true);
  drawBandAndFooter(T);
}

/* ---------- third announcement layout: the picture fills the card, words over the lower half ---------- */
const FULL = { sky: ['#0a4a80', '#7fdcdc'], teal: ['#1F4789', '#7fd4d4'], navy: ['#132f63', '#57BCBC'], black: ['#130F2D', '#35b4ee'] };
function fullInfo(x, y, w, col, draw) { // when / where / outfit, side by side on glass
  const d = annDate(), t = annTime(), v = annVenue(), a = (state.area || '').trim(), m = (state.meet || '').trim(), o = (state.outfit || '').trim();
  const cols = [];
  if (d || t) cols.push(['calendar', 'WHEN', d || t, d ? t.split(' · ') : [], 1.05]);
  if (v || a || m) cols.push(['pin', 'WHERE', v || a || m, [v ? a : '', m && (v || a) ? 'Meet at ' + m : ''], 1.2]);
  if (o) cols.push(['shirt', 'OUTFIT', o, [], .85]);
  if (!cols.length) return 0;
  const pad = 26, sum = cols.reduce((n, c) => n + c[4], 0), laid = []; let cx = x, h = 0;
  for (const c of cols) {
    const cw = w * c[4] / sum, iw = cw - pad * 2 - 58;
    F(800, 25); const big_ = wrap(c[2], iw, -.2); F(500, 20); const small = c[3].filter(Boolean).flatMap(s => wrap(s, iw));
    laid.push([c, cx, big_, small]); h = Math.max(h, 24 + big_.length * 31 + small.length * 27); cx += cw;
  }
  h += pad * 2 - 6;
  if (draw) {
    ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.13)'; rr(x, y, w, h, 22); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.34)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
    laid.forEach(([c, lx, big_, small], i) => {
      if (i) { ctx.fillStyle = 'rgba(255,255,255,.26)'; ctx.fillRect(lx, y + 22, 1.5, h - 44); }
      drawIcon(c[0], lx + pad - 4, y + pad, 42, col, 1.7);
      const tx = lx + pad + 54; let ty = y + pad;
      F(800, 13); ctx.fillStyle = col; txt(c[1], tx, ty + 11, 2.8); ty += 22;
      F(800, 25); ctx.fillStyle = '#fff'; big_.forEach(l => { txt(l, tx, ty + 24, -.2); ty += 31; });
      F(500, 20); ctx.fillStyle = 'rgba(255,255,255,.86)'; small.forEach(l => { txt(l, tx, ty + 20); ty += 27; });
    });
  }
  return h;
}
function fullBlock(P, fs, g, top, draw) {
  const x = 64, [scrim, acc] = P; let y = top;
  const chip = (state.chip || '').toUpperCase().trim();
  if (chip) { drawChip({ chipBg: '#fff', chipDot: '#0097D7', chipInk: scrim }, x, y, chip, draw); y += 42 + 20 * g; }
  const k = (state.kicker || '').toUpperCase().trim();
  if (k) { F(700, 19); if (draw) { ctx.fillStyle = 'rgba(255,255,255,.9)'; txt(k, x, y + 16, 3); } y += 19 + 10 * g; }
  const L = [state.h1, state.h2].map(s => (s || '').trim()).filter(Boolean);
  L.forEach((l, i) => { F(800, fs); if (draw) { ctx.fillStyle = i === 1 ? acc : '#fff'; txt(l, x - fs * .03, y + fs * .8, -.04 * fs); } y += fs * .97; });
  const lead = (state.lead || '').trim();
  if (lead) { y += 8 * g; F(500, 27); for (const l of wrap(lead, 880).slice(0, 3)) { if (draw) { ctx.fillStyle = 'rgba(255,255,255,.94)'; txt(l, x, y + 27); } y += 38; } }
  const pts = String(state.pts || '').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 4);
  if (pts.length) {
    y += 14 * g; F(700, 22);
    for (let i = 0; i < pts.length; i += 2) {
      const pair = pts.slice(i, i + 2).map(p => wrap(p, pts.length > 1 ? 410 : 860).slice(0, 2));
      pair.forEach((ls, j) => { if (!draw) return; const px = x + j * 484;
        ctx.strokeStyle = acc; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(px + 2, y + 16); ctx.lineTo(px + 9, y + 23); ctx.lineTo(px + 22, y + 7); ctx.stroke();
        ctx.fillStyle = '#fff'; ls.forEach((l, n) => txt(l, px + 38, y + 22 + n * 29)); });
      y += Math.max(...pair.map(p => p.length)) * 29 + 8;
    }
  }
  const yi = y + 22 * g, h = fullInfo(x, yi, 952, acc, draw); if (h) y = yi + h;
  if (images.logos.length || (state.partners || '').trim()) y = drawPartners({ dark: true, label: 'rgba(255,255,255,.85)', divider: '#d6dee8', accent: acc }, x, y, Math.min(g, 1), draw, 952);
  return y - top;
}
function renderFull(T) {
  const P = FULL[state.theme] || FULL.black, BOT = 1034, MINTOP = 470;
  F(800, 100);
  const widest = Math.max(1, ...[state.h1, state.h2].map(s => (s || '').trim()).filter(Boolean).map(l => tw(l, -4)));
  let fs = Math.min(150, Math.floor(100 * 950 / widest)), g = 1;
  while (BOT - fullBlock(P, fs, g, 0, false) < MINTOP && fs > 72) fs -= 4;
  while (BOT - fullBlock(P, fs, g, 0, false) < MINTOP && g > .3) g -= .1;
  const top = Math.max(180, BOT - fullBlock(P, fs, g, 0, false));
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, CONTENT_BOTTOM); ctx.clip();
  if (images.hero) cover(images.hero, 0, 0, W, CONTENT_BOTTOM, state.hx / 100, state.hy / 100, state.hz / 100);
  else placeholder(0, 0, W, CONTENT_BOTTOM, 'Add your photo');
  const c = hex3(P[0]), s0 = top - 130, sg = ctx.createLinearGradient(0, s0, 0, CONTENT_BOTTOM), at = v => Math.min(1, Math.max(0, (v - s0) / (CONTENT_BOTTOM - s0)));
  sg.addColorStop(0, `rgba(${c},0)`); sg.addColorStop(at(top - 10), `rgba(${c},.30)`); sg.addColorStop(at(top + 90), `rgba(${c},.66)`); sg.addColorStop(at(top + 230), `rgba(${c},.86)`); sg.addColorStop(1, `rgba(${c},.95)`);
  ctx.fillStyle = sg; ctx.fillRect(0, s0, W, CONTENT_BOTTOM - s0);
  const veil = ctx.createLinearGradient(0, 0, 0, 230); veil.addColorStop(0, 'rgba(12,10,34,.72)'); veil.addColorStop(.5, 'rgba(12,10,34,.40)'); veil.addColorStop(1, 'rgba(12,10,34,0)');
  ctx.fillStyle = veil; ctx.fillRect(0, 0, W, 230); ctx.restore();
  if (assets.stripWhite) ctx.drawImage(assets.stripWhite, 64, 56, assets.stripWhite.width * 48 / assets.stripWhite.height, 48);
  const tag = (state.tag || '').toUpperCase().trim();
  if (tag) { F(800, 17); drawTag(T, W - 64 - (tw(tag, 2.4) + 32), 62); }
  fullBlock(P, fs, g, top, true);
  drawBandAndFooter(T);
}

/* ---------- Notice / reminder: a text-led call to the board or the members, no photo needed.
   Modelled on the 79th BOD "Have you taken your induction photo shoot?" post (Glenn, Nov 2026):
   audience line, a three-part question with one big word, a call-to-action pill, the details,
   and a closing line. Icons are Tabler (MIT), drawn as strokes. ---------- */
const ICONS = {
  camera: 'M5 7h1a2 2 0 0 0 2 -2a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1a2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2 M9 13a3 3 0 1 0 6 0a3 3 0 0 0 -6 0',
  calendar: 'M4 5m0 2a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z M16 3l0 4 M8 3l0 4 M4 11l16 0 M8 15h2v2h-2z',
  form: 'M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2 M9 3m0 2a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v0a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2z M9 14l2 2l4 -4',
  cash: 'M7 9m0 2a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2z M14 14m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0 M17 9v-2a2 2 0 0 0 -2 -2h-10a2 2 0 0 0 -2 2v6a2 2 0 0 0 2 2h2',
  shirt: 'M15 4l6 2v5h-3v8a1 1 0 0 1 -1 1h-10a1 1 0 0 1 -1 -1v-8h-3v-5l6 -2a3 3 0 0 0 6 0',
  megaphone: 'M18 8a3 3 0 0 1 0 6 M10 8v11a1 1 0 0 1 -1 1h-1a1 1 0 0 1 -1 -1v-5 M12 8h0l4.524 -3.77a.9 .9 0 0 1 1.476 .692v12.156a.9 .9 0 0 1 -1.476 .692l-4.524 -3.77h-8a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1h8',
  clock: 'M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0 M12 7v5l3 3',
  upload: 'M14 3v4a1 1 0 0 0 1 1h4 M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z M12 11v6 M9.5 13.5l2.5 -2.5l2.5 2.5',
  people: 'M9 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0 M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2 M16 3.13a4 4 0 0 1 0 7.75 M21 21v-2a4 4 0 0 0 -3 -3.85',
  badge: 'M7 12h3v4h-3z M10 6h-6a1 1 0 0 0 -1 1v12a1 1 0 0 0 1 1h16a1 1 0 0 0 1 -1v-12a1 1 0 0 0 -1 -1h-6 M10 3m0 1a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1z M14 16h2 M14 12h4',
  checklist: 'M9.615 20h-2.615a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v8 M14 19l2 2l4 -4 M9 8h4 M9 12h2',
  alert: 'M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0 M12 8v4 M12 16h.01',
  pin: 'M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0 M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z',
};
const ICON_NAMES = [['camera', 'Photo shoot'], ['calendar', 'Date'], ['form', 'Form'], ['cash', 'Payment'], ['shirt', 'Outfit'], ['megaphone', 'Announcement'],
  ['clock', 'Deadline'], ['upload', 'Submit'], ['people', 'Members'], ['badge', 'ID'], ['checklist', 'Checklist'], ['alert', 'Important'], ['none', 'No icon']];
const ICON_P = {};
const iconPath = k => ICONS[k] ? (ICON_P[k] ||= new Path2D(ICONS[k])) : null;
function drawIcon(k, x, y, size, col, lw = 2) {
  const p = iconPath(k); if (!p) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(size / 24, size / 24);
  ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(p); ctx.restore();
}
const FI = (w, s) => { ctx.font = `italic ${w} ${s}px "Plus Jakarta Sans", system-ui, sans-serif`; };

const NOTICE_BASE = {
  mode: 'notice', ...STATS0, theme: 'sky', chip: 'Reminder', nAud: 'Board of Directors', nIcon: 'camera',
  nQ1: '', nBig: '', nQ2: '', nCta: '', lead: '', pts: '', nWhen: 'Deadline',
  date: '', t1: '', t2: '', venue: '', area: '', nLink: '', nQrLab: 'Scan to open',
  nz: 100, nx: 50, ny: 40, band: '', bandHi: '', hashtag: '',
};
// The example is Glenn's own post (79th BOD GC), so the wording is real; it has no date on purpose.
const NOTICE_EXAMPLE = { ...NOTICE_BASE, nQ1: 'Have you taken your', nBig: 'Induction', nQ2: 'photo shoot?', nCta: 'Please schedule your photo shoot!', band: "Let's get you", bandHi: 'in the frame!' };
const NOTICE_BLANK = { ...NOTICE_BASE, chip: 'Reminder', nQ1: 'A short line', nBig: 'Big word', nQ2: 'and the rest', nCta: 'What you want them to do', band: 'SALAMAT,', bandHi: 'see you!' };
// Quick starts: wording only, never dates, amounts or names
const NOTICE_STARTS = {
  photo:    { nAud: 'Board of Directors', nIcon: 'camera', chip: 'Reminder', nQ1: 'Have you taken your', nBig: 'Induction', nQ2: 'photo shoot?', nCta: 'Please schedule your photo shoot!', nWhen: 'Until', nQrLab: 'Scan to book', band: "Let's get you", bandHi: 'in the frame!' },
  dues:     { nAud: 'All members', nIcon: 'cash', chip: 'Reminder', nQ1: 'Have you settled your', nBig: 'Dues', nQ2: 'for this year?', nCta: 'Please settle on or before the deadline', nWhen: 'Deadline', nQrLab: 'Scan to pay', band: 'SALAMAT for', bandHi: 'your support!' },
  form:     { nIcon: 'form', chip: 'Action needed', nQ1: 'Please fill out the', nBig: 'Form', nQ2: 'as soon as you can', nCta: 'Tap the link or scan the QR', nWhen: 'Deadline', nQrLab: 'Scan to open the form', band: 'SALAMAT', bandHi: 'for your time!' },
  submit:   { nIcon: 'upload', chip: 'Deadline', nQ1: "Don't forget to submit your", nBig: 'Report', nQ2: 'on time', nCta: 'Send it to the secretariat', nWhen: 'Deadline', nQrLab: 'Scan to upload', band: 'SALAMAT,', bandHi: 'Champion!' },
  attire:   { nIcon: 'shirt', chip: 'Dress code', nQ1: 'What to wear to the', nBig: 'Meeting', nQ2: '', nCta: 'Please come in the right attire', nWhen: 'Date', band: 'See you', bandHi: 'there!' },
  calling:  { nAud: 'All members', nIcon: 'megaphone', chip: 'Announcement', nQ1: 'Calling all', nBig: 'Members', nQ2: '', nCta: 'Read the details below', nWhen: 'Date', band: 'SALAMAT,', bandHi: 'see you!' },
};

let qrLib = null; // qrcode-generator, loaded from cdnjs only when a link is typed
function noticeQR() {
  const url = (state.nLink || '').trim(); if (!url || !window.qrcode) return null;
  if (qrLib && qrLib.url === url) return qrLib.m;
  let m = null; try { const q = window.qrcode(0, 'Q'); q.addData(url); q.make(); m = { n: q.getModuleCount(), dark: (r, c) => q.isDark(r, c) }; } catch {}
  qrLib = { url, m }; return m;
}
function drawQRAt(m, x, y, size) { // whole-pixel modules on a white tile, so phones can read it
  const quiet = 3, cells = m.n + quiet * 2, px = Math.floor(size / cells), full = px * cells;
  const X = Math.round(x + (size - full) / 2), Y = Math.round(y + (size - full) / 2);
  ctx.fillStyle = '#fff'; ctx.fillRect(X, Y, full, full); ctx.fillStyle = '#000';
  for (let r = 0; r < m.n; r++) for (let c = 0; c < m.n; c++) if (m.dark(r, c)) ctx.fillRect(X + (c + quiet) * px, Y + (r + quiet) * px, px, px);
}

function fitSize(t, max, maxW, setter, tr = 0) { let s = max; setter(s); while (s > 20 && tw(t, tr * s) > maxW) { s -= 2; setter(s); } return s; }

function noticeCard(T, x, y, w, k, draw) { // the white card: when, where, points, QR
  const d = fmtDate(state.date), t = fmtTime(state.t1, state.t2), v = (state.venue || '').trim(), a = (state.area || '').trim();
  const pts = String(state.pts || '').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 4);
  const qr = noticeQR(), qs = qr ? Math.round(196 * Math.max(k, .85)) : 0;
  if (!(d || t || v || a || pts.length || qr)) return 0;
  const pad = 30 * k, ix = x + pad, iw = w - pad * 2 - (qr ? qs + 28 : 0), tx = ix + 50 * k, tW = iw - 50 * k;
  const acc = T.dark ? '#1F4789' : T.accent, rows = [];
  if (d || t) {
    const lab = (state.nWhen || '').toUpperCase().trim();
    rows.push(['ico', 'calendar']); if (lab) rows.push(['lab', lab, 22 * k]);
    if (d) { F(800, 28 * k); wrap(d, tW, -.3).forEach(l => rows.push(['d', l, 36 * k])); }
    if (t) rows.push(['t', t, 32 * k]);
  }
  if (v || a) {
    if (rows.length) rows.push(['gap', '', 16 * k]);
    rows.push(['ico', 'pin']);
    if (v) { F(700, 23 * k); wrap(v, tW).slice(0, 2).forEach(l => rows.push(['v', l, 31 * k])); }
    if (a) { F(500, 21 * k); wrap(a, tW).slice(0, 2).forEach(l => rows.push(['a', l, 29 * k])); }
  }
  if (pts.length) {
    if (rows.length) rows.push(['gap', '', 16 * k]);
    for (const p of pts) { F(600, 23 * k); wrap(p, tW).slice(0, 2).forEach((l, i) => rows.push([i ? 'p2' : 'p', l, 31 * k])); rows.push(['gap', '', 6 * k]); }
  }
  const textH = rows.reduce((s, r) => s + (r[2] || 0), 0), qrH = qr ? qs + 34 : 0;
  const h = Math.max(textH, qrH) + pad * 2 - 4;
  if (!draw) return h;
  ctx.save(); ctx.shadowColor = 'rgba(10,30,70,.22)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20; ctx.fillStyle = '#fff'; rr(x, y, w, h, 24 * k); ctx.fill(); ctx.restore();
  ctx.save(); rr(x, y, w, h, 24 * k); ctx.clip(); ctx.fillStyle = T.col[1]; ctx.fillRect(x, y, 10, h); ctx.restore();
  let cy = y + pad + (Math.max(textH, qrH) - textH) / 2 - 2;
  for (const [kind, s, lh] of rows) {
    if (kind === 'ico') { drawIcon(s, ix, cy + 1, 34 * k, acc, 2); continue; }
    if (kind === 'lab') { F(800, 14 * k); ctx.fillStyle = acc; txt(s, tx, cy + 15 * k, 2.8); }
    else if (kind === 'd') { F(800, 28 * k); ctx.fillStyle = '#130F2D'; txt(s, tx, cy + 28 * k, -.3); }
    else if (kind === 't') { F(700, 23 * k); ctx.fillStyle = acc; txt(s, tx, cy + 24 * k); }
    else if (kind === 'v') { F(700, 23 * k); ctx.fillStyle = '#130F2D'; txt(s, tx, cy + 23 * k); }
    else if (kind === 'a') { F(500, 21 * k); ctx.fillStyle = '#4b5a75'; txt(s, tx, cy + 21 * k); }
    else if (kind === 'p' || kind === 'p2') {
      if (kind === 'p') {
        const r = 13 * k, cx = ix + 17 * k, ccy = cy + 15 * k;
        ctx.fillStyle = T.col[1]; ctx.beginPath(); ctx.arc(cx, ccy, r, 0, 7); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 3 * k; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(cx - 6 * k, ccy + .5 * k); ctx.lineTo(cx - 1.5 * k, ccy + 5 * k); ctx.lineTo(cx + 6.5 * k, ccy - 4.5 * k); ctx.stroke();
      }
      F(600, 23 * k); ctx.fillStyle = '#130F2D'; txt(s, tx, cy + 23 * k);
    }
    cy += lh || 0;
  }
  if (qr) {
    const qx = x + w - pad - qs, qy = y + (h - qrH) / 2;
    ctx.fillStyle = '#e9eef5'; rr(qx - 8, qy - 8, qs + 16, qs + 16, 14); ctx.fill();
    drawQRAt(qr, qx, qy, qs);
    const ql = (state.nQrLab || '').toUpperCase().trim();
    if (ql) { F(800, 13); let s = 13; while (tw(ql, 2) > qs + 16 && s > 9) { s -= 1; F(800, s); } ctx.fillStyle = acc; txt(ql, qx + qs / 2 - tw(ql, 2) / 2, qy + qs + 30, 2); }
  }
  return h;
}

function noticeBlock(T, k, top, draw) {
  const CX = W / 2, MW = 900; let y = top;
  const ic = state.nIcon && state.nIcon !== 'none' && ICONS[state.nIcon] ? state.nIcon : null;
  if (ic) {
    const D = 118 * k;
    if (draw) {
      ctx.save(); ctx.shadowColor = 'rgba(10,60,120,.28)'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 14;
      const g = ctx.createLinearGradient(CX - D / 2, y, CX + D / 2, y + D); T.col.forEach((c, i) => g.addColorStop(i / (T.col.length - 1), c));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(CX, y + D / 2, D / 2, 0, 7); ctx.fill(); ctx.restore();
      ctx.strokeStyle = T.dark ? 'rgba(255,255,255,.22)' : 'rgba(0,151,215,.18)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(CX, y + D / 2, D / 2 + 14 * k, 0, 7); ctx.stroke();
      drawIcon(ic, CX - D * .29, y + D * .21, D * .58, '#fff', 1.9);
    }
    y += D + 34 * k;
  }
  const aud = (state.nAud || '').toUpperCase().trim();
  if (aud) {
    const s = fitSize(aud, 26 * k, MW, z => F(800, z), .2);
    const aw = tw(aud, .2 * s);
    if (draw) {
      ctx.fillStyle = T.ink; txt(aud, CX - aw / 2, y + s * .8, .2 * s);
      ctx.fillStyle = T.accent; ctx.fillRect(CX - aw / 2, y + s + 14 * k, aw, 3);
    }
    y += s + 14 * k + 3 + 30 * k;
  }
  const q1 = (state.nQ1 || '').toUpperCase().trim(), big = (state.nBig || '').toUpperCase().trim(), q2 = (state.nQ2 || '').toUpperCase().trim();
  if (q1) { const s = fitSize(q1, 60 * k, MW, z => F(800, z), -.02); if (draw) { ctx.fillStyle = T.ink; txt(q1, CX - tw(q1, -.02 * s) / 2, y + s * .78, -.02 * s); } y += s * 1.02; }
  if (big) {
    let s = 172 * k; FI(800, s); while (s > 40 && tw(big, -.035 * s) + s * .34 > MW) { s -= 2; FI(800, s); }
    if (draw) {
      const bw = tw(big, -.035 * s), bx = CX - bw / 2;
      ctx.fillStyle = T.accent; txt(big, bx, y + s * .8, -.035 * s);
      // three short strokes fanning out from the last letter, the "attention" marks from the reference
      ctx.strokeStyle = T.accent; ctx.lineWidth = Math.max(4, s * .045); ctx.lineCap = 'round';
      const ox = bx + bw + s * .01, oy = y + s * .36;
      for (const a of [-70, -38, -8]) {
        const r = a * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r);
        ctx.beginPath(); ctx.moveTo(ox + c * s * .09, oy + sn * s * .09); ctx.lineTo(ox + c * s * .3, oy + sn * s * .3); ctx.stroke();
      }
    }
    y += s * .96;
  }
  if (q2) { const s = fitSize(q2, 84 * k, MW, z => FI(800, z), -.025); if (draw) { ctx.fillStyle = T.ink; txt(q2, CX - tw(q2, -.025 * s) / 2, y + s * .8, -.025 * s); } y += s * 1.02; }
  y += 26 * k;
  const lead = (state.lead || '').trim();
  if (lead) { F(500, 26 * k); const ls = wrap(lead, 780).slice(0, 3); ls.forEach(l => { if (draw) { ctx.fillStyle = T.muted; txt(l, CX - tw(l) / 2, y + 26 * k); } y += 37 * k; }); y += 18 * k; }
  const cta = (state.nCta || '').toUpperCase().trim();
  if (cta) {
    FI(800, 30 * k); const ls = wrap(cta, 720, 1).slice(0, 2), lh = 38 * k, th = ls.length * lh;
    const icW = ic ? 46 * k + 52 * k : 0, textW = Math.max(...ls.map(l => tw(l, 1))), pw = textW + icW + 72 * k, ph = th + 40 * k;
    if (draw) {
      ctx.save(); ctx.translate(CX, y + ph / 2); ctx.rotate(-2 * Math.PI / 180);
      ctx.shadowColor = 'rgba(10,20,50,.30)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
      ctx.fillStyle = T.chipBg; rr(-pw / 2, -ph / 2, pw, ph, 24 * k); ctx.fill(); ctx.shadowColor = 'transparent';
      let x0 = -pw / 2 + 36 * k;
      if (ic) {
        drawIcon(ic, x0, -23 * k, 46 * k, T.chipInk, 1.8); x0 += 46 * k + 26 * k;
        ctx.fillStyle = T.chipInk; ctx.globalAlpha = .45; ctx.fillRect(x0 - 2, -ph / 2 + 18 * k, 2.5, ph - 36 * k); ctx.globalAlpha = 1; x0 += 26 * k;
      }
      FI(800, 30 * k); ctx.fillStyle = T.chipInk;
      ls.forEach((l, i) => txt(l, x0 + (textW - tw(l, 1)) / 2, -th / 2 + i * lh + 29 * k, 1));
      ctx.restore();
    }
    y += ph + 34 * k;
  }
  const ch = noticeCard(T, CX - 390, y, 780, k, draw);
  if (ch) y += ch + 10 * k;
  return y - top;
}

function renderNotice(T) {
  drawBase(T, W);
  // the sweep in the top right, in the theme colours
  ctx.save();
  const sg = ctx.createLinearGradient(560, 0, W, 240); T.col.forEach((c, i) => sg.addColorStop(i / (T.col.length - 1), c));
  ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(540, 0); ctx.bezierCurveTo(700, 70, 900, 40, W, 190); ctx.lineTo(W, 0); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = .35; ctx.beginPath(); ctx.moveTo(470, 0); ctx.bezierCurveTo(680, 110, 900, 80, W, 236); ctx.lineTo(W, 190); ctx.bezierCurveTo(900, 40, 700, 70, 540, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
  drawStrip(T);
  const chip = (state.chip || '').toUpperCase().trim();
  if (chip) { F(800, 17); const w = tw(chip, 3) + 55; drawChip({ ...T, chipBg: T.dark ? '#fff' : '#130F2D', chipInk: T.dark ? '#130F2D' : '#fff', chipDot: T.dark ? T.col[1] : '#57BCBC' }, W - 64 - w, 59, chip, true); }

  const photo = images.nphoto, TOP = 150, MINPH = 250;
  const avail = (photo ? CONTENT_BOTTOM - MINPH : CONTENT_BOTTOM - 36) - TOP;
  let k = 1; while (noticeBlock(T, k, 0, false) > avail && k > .62) k -= .03;
  const h = noticeBlock(T, k, 0, false);
  if (photo) {
    const py = Math.round(TOP + h + 10), ph = CONTENT_BOTTOM - py;
    ctx.save(); ctx.beginPath(); ctx.rect(0, py, W, ph); ctx.clip();
    cover(photo, 0, py, W, ph, state.nx / 100, state.ny / 100, state.nz / 100);
    const fg = ctx.createLinearGradient(0, py, 0, py + Math.min(160, ph * .5)), [r, g, b] = T.bg2 ? mixHex(T.bg, T.bg2, py / CONTENT_BOTTOM) : hex3(T.bg);
    fg.addColorStop(0, `rgba(${r},${g},${b},1)`); fg.addColorStop(.12, `rgba(${r},${g},${b},.92)`); fg.addColorStop(1, `rgba(${r},${g},${b},0)`); ctx.fillStyle = fg; ctx.fillRect(0, py - 1, W, ph + 1);
    ctx.restore();
    noticeBlock(T, k, TOP, true);
  } else {
    // no photo: the icon, very large and faint, off the bottom-left corner
    const ic = state.nIcon && state.nIcon !== 'none' && ICONS[state.nIcon] ? state.nIcon : null;
    if (ic) { ctx.save(); ctx.globalAlpha = T.dark ? .10 : .08; ctx.translate(-70, CONTENT_BOTTOM - 330); ctx.rotate(-12 * Math.PI / 180); drawIcon(ic, 0, 0, 470, T.accent, 1.4); ctx.restore(); }
    noticeBlock(T, k, TOP + Math.max(0, (avail - h) * .5), true);
  }
  drawBandAndFooter(T);
}
function noticeCaption() {
  const lines = [];
  const aud = (state.nAud || '').trim(), chip = (state.chip || '').trim();
  lines.push('📌 ' + [chip, aud].filter(Boolean).join(' · ').toUpperCase());
  const q = [state.nQ1, state.nBig, state.nQ2].map(s => (s || '').trim()).filter(Boolean).join(' ');
  if (q) lines.push('', q);
  if ((state.lead || '').trim()) lines.push('', state.lead.trim());
  if ((state.nCta || '').trim()) lines.push('', '👉 ' + state.nCta.trim());
  const pts = String(state.pts || '').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 4);
  if (pts.length) lines.push('', ...pts.map(p => '✅ ' + p));
  const d = fmtDate(state.date), t = fmtTime(state.t1, state.t2), place = [state.venue, state.area].map(s => (s || '').trim()).filter(Boolean).join(', ');
  const wl = (state.nWhen || '').trim();
  if (d || t || place) lines.push('');
  if (d) lines.push(`📅 ${wl ? wl + ': ' : ''}${d}`);
  if (t) lines.push('🕢 ' + t);
  if (place) lines.push('📍 ' + place);
  if ((state.nLink || '').trim()) lines.push('', '🔗 ' + state.nLink.trim());
  const close = [state.band, state.bandHi].map(s => (s || '').trim()).filter(Boolean).join(' ');
  if (close) lines.push('', close);
  lines.push('', 'SALAMAT. Gratitude in Motion. 💙');
  if ((state.hashtag || '').trim()) lines.push('', ['#JCICebu', '#' + state.hashtag.replace(/^#/, '').replace(/\s+/g, ''), '#SALAMAT79'].join(' '));
  return lines.join('\n');
}

const mini = $('#mini'), big = $('#big'), peek = $('#peek');
function syncMini() {
  if (mini) { const m = mini.getContext('2d'); m.imageSmoothingQuality = 'high'; m.clearRect(0, 0, mini.width, mini.height); m.drawImage(cv, 0, 0, mini.width, mini.height); }
  if (big && peek && peek.open) big.getContext('2d').drawImage(cv, 0, 0);
}
function render() { renderCore(); syncMini(); if (window.afterRender) afterRender(); if (window.Draft) Draft.soon(); }
function renderCore() {
  const T = THEMES[state.theme] || THEMES.sky, recOn = !!state.recOn;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingQuality = 'high'; ctx.clearRect(0, 0, W, H); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  if (state.mode === 'photos') { renderPhoto(sel); if (!captionEdited) $('#cap').value = caption(); return; }
  if (state.mode === 'notice') { renderNotice(T); if (!captionEdited) $('#cap').value = caption(); return; }
  if (state.mode === 'recap' || state.mode === 'bodm') {
    state.mode === 'recap' ? renderRecap(T) : renderBodm(T);
    if (!captionEdited) $('#cap').value = caption(); return;
  }
  if (state.layout === 'full') { renderFull(T); if (!captionEdited) $('#cap').value = caption(); return; }
  if (state.layout === 'poster') { renderPoster(T); if (!captionEdited) $('#cap').value = caption(); return; }

  // background, dots and the colour column
  if (T.bg2) { const g = ctx.createLinearGradient(0, 0, 0, CONTENT_BOTTOM); g.addColorStop(0, T.bg); g.addColorStop(1, T.bg2); ctx.fillStyle = g; }
  else ctx.fillStyle = T.bg;
  ctx.fillRect(0, 0, W, CONTENT_BOTTOM);
  ctx.fillStyle = T.dot;
  for (let y = 13; y < CONTENT_BOTTOM * .6; y += 26) { ctx.globalAlpha = 1 - y / (CONTENT_BOTTOM * .6); for (let x = 13; x < COL_X; x += 26) { ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill(); } }
  ctx.globalAlpha = 1;
  const cg = ctx.createLinearGradient(0, 0, 0, CONTENT_BOTTOM); T.col.forEach((c, i) => cg.addColorStop(i / (T.col.length - 1), c));
  ctx.fillStyle = cg; ctx.fillRect(COL_X, 0, W - COL_X, CONTENT_BOTTOM);
  ctx.save(); ctx.beginPath(); ctx.rect(COL_X, 0, W - COL_X, CONTENT_BOTTOM); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 3;
  for (const r of [120, 200, 280, 360, 440]) { ctx.beginPath(); ctx.arc(W + 60, CONTENT_BOTTOM + 60, r, 0, 7); ctx.stroke(); }
  ctx.restore();

  // 2027 logo line-up (locked)
  const strip = T.strip === 'white' ? assets.stripWhite : assets.stripNavy;
  if (strip) ctx.drawImage(strip, 64, 56, strip.width * 48 / strip.height, 48);

  // left column, shrinking the title until everything fits
  const limit = recOn ? 830 : 1040;
  F(800, 100);
  const widest = Math.max(1, ...[state.h1, state.h2].map(s => (s || '').trim()).filter(Boolean).map(l => tw(l, -3.5)));
  let fs = Math.min(104, Math.floor(100 * 525 / widest)), g = 1;
  while (drawLeft(T, fs, g, false) > limit && fs > 60) fs -= 4;
  while (drawLeft(T, fs, g, false) > limit && g > .3) g -= .1;
  while (g < 2.2 && drawLeft(T, fs, g + .1, false) <= limit) g += .1;
  drawLeft(T, fs, g, true);

  // main photo, tilted, with a white border
  const hh = recOn ? 560 : 790, ow = 440, oh = hh + 20, cx = 612 + ow / 2, cy = 150 + oh / 2;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(2.2 * Math.PI / 180);
  ctx.shadowColor = 'rgba(10,40,80,.35)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 30;
  ctx.fillStyle = '#fff'; rr(-ow / 2, -oh / 2, ow, oh, 6); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.beginPath(); ctx.rect(-210, -hh / 2, 420, hh); ctx.clip();
  if (images.hero) cover(images.hero, -210, -hh / 2, 420, hh, state.hx / 100, state.hy / 100, state.hz / 100);
  else placeholder(-210, -hh / 2, 420, hh, 'Add your photo');
  ctx.restore();

  const tag = (state.tag || '').toUpperCase().trim();
  if (tag) {
    F(800, 17); const w = tw(tag, 2.4) + 32, ty = 150 + oh - 32;
    ctx.save(); ctx.translate(622, ty + 20); ctx.rotate(-2 * Math.PI / 180);
    ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 10;
    ctx.fillStyle = T.tag; rr(0, -20, w, 40, 8); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.fillStyle = T.tagInk; txt(tag, 16, 6.5, 2.4); ctx.restore();
  }

  // second photo panel
  if (recOn) {
    const rx = 64, ry = 850, rw = 952, rh = 194, pw = 372;
    ctx.save(); ctx.shadowColor = 'rgba(10,40,80,.18)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 24;
    ctx.fillStyle = '#fff'; rr(rx, ry, rw, rh, 22); ctx.fill(); ctx.restore();
    ctx.save(); rr(rx, ry, rw, rh, 22); ctx.clip();
    if (images.rec) cover(images.rec, rx, ry, pw, rh, .5, state.ry / 100); else placeholder(rx, ry, pw, rh, 'Second photo');
    ctx.restore();
    const tx = rx + pw + 34, tmax = rw - pw - 68;
    const lab = (state.rLabel || '').toUpperCase().trim();
    F(800, 30); const tl = String(state.rTitle || '').split('\n').flatMap(s => wrap(s, tmax)).slice(0, 2);
    F(400, 20); const bl = wrap(state.rBody || '', tmax).slice(0, 3);
    const hgt = (lab ? 24 : 0) + tl.length * 34 + (bl.length ? 10 + bl.length * 28 : 0);
    let y = ry + (rh - hgt) / 2;
    if (lab) { F(800, 14); ctx.fillStyle = '#3aa7a7'; txt(lab, tx, y + 12, 3.1); y += 24; }
    F(800, 30); ctx.fillStyle = '#130F2D'; tl.forEach(l => { txt(l, tx, y + 27, -.4); y += 34; });
    if (bl.length) { y += 10; F(400, 20); ctx.fillStyle = '#4b5a75'; bl.forEach(l => { txt(l, tx, y + 20); y += 28; }); }
  }

  // closing band
  ctx.fillStyle = T.band; ctx.fillRect(0, CONTENT_BOTTOM, W, BAND_H);
  const b1 = (state.band || '').trim(), b2 = (state.bandHi || '').trim(), mid = CONTENT_BOTTOM + BAND_H / 2 + 12;
  let bs = 36; F(800, bs);
  const bw = () => tw(b1 + (b1 && b2 ? ' ' : '')) + tw(b2);
  const sub = ['JCI Cebu · 79th year', state.hashtag ? '#' + state.hashtag.replace(/^#/, '').replace(/\s+/g, '') : ''].filter(Boolean).join(' · ');
  F(700, 20); let subW = tw(sub, 1.2);
  F(800, bs); while (bw() + subW + 40 > W - 128 && bs > 22) { bs -= 2; F(800, bs); }
  ctx.fillStyle = '#fff'; txt(b1 + (b1 && b2 ? ' ' : ''), 64, mid, -.3);
  ctx.fillStyle = T.bandAccent; txt(b2, 64 + tw(b1 + (b1 && b2 ? ' ' : '')), mid, -.3);
  F(700, 20); ctx.fillStyle = T.bandSub; txt(sub, W - 64 - subW, CONTENT_BOTTOM + BAND_H / 2 + 7, 1.2);

  // confirmed-partners footer (locked)
  if (assets.footer) ctx.drawImage(assets.footer, 0, FOOT_Y, W, H - FOOT_Y);
  else { ctx.fillStyle = '#fff'; ctx.fillRect(0, FOOT_Y, W, H - FOOT_Y); }

  if (!captionEdited) $('#cap').value = caption();
}

/* ---------- caption ---------- */
function recapCaption() {
  const title = [state.h1, state.h2].map(s => (s || '').trim()).filter(Boolean).join(' ');
  const chip = (state.chip || '').trim(), partners = (state.partners || '').trim();
  const d = fmtDate(state.date), place = [state.venue, state.area].map(s => (s || '').trim()).filter(Boolean).join(', ');
  const lines = [`✅ ${chip && chip.toLowerCase() !== title.toLowerCase() ? chip + ': ' : ''}${title || 'Project'}, successfully implemented!`, ''];
  lines.push(`${d ? 'On ' + d + ', ' : ''}JCI Cebu${partners ? ', together with ' + partners + ',' : ''} successfully implemented ${title || 'this project'}${place ? ' in ' + place : ''}.`);
  const st = statsList();
  if (st.length) { lines.push(''); st.forEach(([n, l]) => lines.push('• ' + [n, l].filter(Boolean).join(' '))); }
  const close = [state.band, state.bandHi].map(s => (s || '').trim()).filter(Boolean).join(' ');
  if (close) lines.push('', close + (partners ? ` Thank you, ${partners}.` : ''));
  lines.push('', '📸 More photos in the album.');
  lines.push('', 'SALAMAT. Gratitude in Motion. 💙');
  const tags = ['#JCICebu', state.hashtag ? '#' + state.hashtag.replace(/^#/, '').replace(/\s+/g, '') : '', '#SALAMAT79', '#GratitudeInMotion', '#ChampionGenuineImpact'];
  lines.push('', [...new Set(tags.filter(Boolean))].join(' '));
  return lines.join('\n');
}
// The BODM caption doubles as the GC message: who is in, who still needs to reply.
function bodmCaption() {
  const head = [state.mNo, state.mYear, state.mTitle].map(s => (s || '').trim()).filter(Boolean).join(' ');
  const d = fmtDate(state.date), t = fmtTime(state.t1, state.t2), place = [state.venue, state.area].map(s => (s || '').trim()).filter(Boolean).join(', ');
  const yes = roster.filter(m => m.on), wait = roster.filter(m => !m.on);
  const lines = ['📌 ' + head, ''];
  if (d) lines.push('📅 ' + d); if (t) lines.push('🕢 ' + t); if (place) lines.push('📍 ' + place);
  lines.push('', `✅ Attending (${yes.length}):`); (yes.length ? yes : [{ name: 'none yet' }]).forEach(m => lines.push('• ' + m.name));
  if (wait.length) { lines.push('', `⏳ Waiting for confirmation (${wait.length}):`); wait.forEach(m => lines.push('• ' + m.name)); }
  const close = [state.band, state.bandHi].map(s => (s || '').trim()).filter(Boolean).join(' ');
  if (close) lines.push('', close);
  lines.push('', 'SALAMAT. Gratitude in Motion. 💙');
  return lines.join('\n');
}
function caption() {
  if (state.mode === 'recap') return recapCaption();
  if (state.mode === 'photos') return photosCaption();
  if (state.mode === 'bodm') return bodmCaption();
  if (state.mode === 'notice') return noticeCaption();
  const title = [state.h1, state.h2].map(s => (s || '').trim()).filter(Boolean).join(' ');
  const chip = (state.chip || '').trim();
  const lines = [];
  lines.push(chip ? `${chip}: ${title}` : title);
  if ((state.lead || '').trim()) lines.push('', state.lead.trim());
  const cpts = String(state.pts || '').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 4);
  if (cpts.length) lines.push('', ...cpts.map(p => '✅ ' + p));
  if ((state.partners || '').trim()) lines.push('', `JCI Cebu, together with ${state.partners.trim()}, invites you to join us.`);
  lines.push('');
  const d = annDate(), t = annTime(), place = [annVenue(), state.area].map(s => (s || '').trim()).filter(Boolean).join(', ');
  if (d) lines.push('📅 ' + d);
  if (t) lines.push('🕢 ' + t);
  if (place) lines.push('📍 ' + place);
  if ((state.meet || '').trim()) lines.push('🤝 Meeting place: ' + state.meet.trim());
  if ((state.outfit || '').trim()) lines.push('👕 Outfit: ' + state.outfit.trim());
  const close = [state.band, state.bandHi].map(s => (s || '').trim()).filter(Boolean).join(' ');
  if (close) lines.push('', close);
  lines.push('', 'SALAMAT. Gratitude in Motion. 💙');
  const tags = ['#JCICebu', state.hashtag ? '#' + state.hashtag.replace(/^#/, '').replace(/\s+/g, '') : '', '#SALAMAT79', '#GratitudeInMotion', '#ChampionGenuineImpact'];
  lines.push('', [...new Set(tags.filter(Boolean))].join(' '));
  return lines.join('\n');
}

/* ---------- form wiring ---------- */
function fillForm() {
  for (const el of form.elements) {
    if (!el.name || !(el.name in state)) continue;
    if (el.type === 'checkbox') el.checked = !!state[el.name];
    else if (el.type === 'radio') el.checked = el.value === state[el.name];
    else el.value = state[el.name];
  }
  syncNotes();
}
function syncNotes() { const n = $('#recNote'); if (n) n.hidden = state.layout !== 'poster'; const rf = $('#recSet'); if (rf) rf.classList.toggle('mute', state.layout === 'full'); drawScenes(); }
// ready-made backgrounds: tap one instead of adding a photo
function drawScenes() { document.querySelectorAll('.scenes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.scene === state.scene)); }
async function useScene(name) {
  const sc = SCENES.find(x => x[0] === name); if (!sc) return;
  images.hero = await loadImg(`assets/scenes/${name}.jpg`); state.scene = name; state.hz = 100; state.hx = 50; state.hy = sc[2]; fillForm(); schedule();
}
function sceneButtons(box) {
  for (const [key, label] of SCENES) {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.scene = key; b.setAttribute('aria-pressed', 'false');
    b.innerHTML = `<img src="assets/scenes/thumb-${key}.jpg" alt="" width="200" height="200" loading="lazy"><span>${label}</span>`;
    b.onclick = () => useScene(key); box.append(b);
  }
}
sceneButtons($('#scenes'));
let raf = 0;
const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(render); };
form.addEventListener('input', e => {
  const el = e.target; if (!el.name || el.name === 'mode' || !(el.name in state)) return;
  state[el.name] = el.type === 'checkbox' ? el.checked : el.type === 'range' ? Number(el.value) : el.value;
  if (state.mode === 'bodm') saveMeeting();
  if (el.name === 'layout') syncNotes();
  if (el.name === 'nLink') syncQrNote();
  schedule();
});
$('#cap').addEventListener('input', () => { captionEdited = true; });

/* ---------- three kinds: announcement, project done, BOD meeting ---------- */
// three families keep their own form: the project kinds, the BOD meeting, and the notice
const fam = m => (m === 'bodm' || m === 'notice') ? m : 'project';
const stash = { project: null, notice: null };
function applyMode() {
  document.querySelectorAll('[data-only]').forEach(el => { el.hidden = !el.dataset.only.split(' ').includes(state.mode); });
  document.querySelectorAll('input[name=mode]').forEach(r => { r.checked = r.value === state.mode; });
  const u = new URL(location.href); u.searchParams.set('type', { announce: 'announce', photos: 'done', recap: 'recap', bodm: 'bodm', notice: 'notice' }[state.mode]);
  history.replaceState(null, '', u);
  syncQrNote();
}
// "Project done" and the recap card: carry the project's name, date and place into the Bulletin's report form
// (its keeper.js reads rt, rd, rv and rk). A reminder only: the maker has no sign-in, so it cannot check that a report was filed.
$('#fileReport').addEventListener('click', e => {
  const u = new URL('https://jcicebu-bulletin.netlify.app/');
  const t = (state.mode === 'photos' ? state.pname : [state.h1, state.h2].filter(Boolean).join(' ')) || '';
  if (t.trim()) u.searchParams.set('rt', t.trim());
  if (/^\d{4}-\d{2}-\d{2}$/.test(state.date || '')) u.searchParams.set('rd', state.date);
  const v = [state.venue, state.area].filter(Boolean).join(', '); if (v) u.searchParams.set('rv', v);
  u.hash = 'report'; e.currentTarget.href = u.href;
});
function setMode(m) {
  if (m === state.mode) return;
  const ff = fam(state.mode), ft = fam(m);
  let fresh = false;
  if (ff !== ft) {
    if (ff === 'bodm') saveMeeting(); else stash[ff] = { ...state };
    if (ft === 'bodm') state = loadMeeting();
    else if (ft === 'notice') state = stash.notice ? { ...stash.notice } : { ...NOTICE_EXAMPLE };
    else { fresh = !stash.project; state = stash.project ? { ...stash.project } : { ...EXAMPLE }; }
  }
  if (ft === 'project' && state.mode !== m) {
    const from = MODE_DEFAULTS[state.mode], to = MODE_DEFAULTS[m];
    for (const k of Object.keys(to)) if (!(state[k] || '').trim() || state[k] === from[k]) state[k] = to[k];
    // an invitation closing line ("See you in Tabunok!") never fits a post-op
    if ((m === 'recap' || m === 'photos') && /^see you/i.test(state.band || '')) { state.band = to.band; state.bandHi = to.bandHi; }
    state.mode = m;
  }
  captionEdited = false; fillForm(); applyMode(); drawRoster(); drawSetList(); drawIconPick(); schedule();
  if (fresh) loadExample();
}
document.querySelectorAll('input[name=mode]').forEach(r => r.addEventListener('change', () => setMode(r.value)));

const themesBox = $('#themes');
for (const [key, t] of Object.entries(THEMES)) {
  const l = document.createElement('label');
  l.innerHTML = `<input type="radio" name="theme" value="${key}"><span><i style="background:linear-gradient(90deg,${t.bg} 0 58%,${t.col[1]} 58%)"></i>${t.name}</span>`;
  themesBox.append(l);
}

$('#setIn').addEventListener('change', async e => {
  const files = [...e.target.files]; if (!files.length) return;
  toast(`Adding ${files.length} photo${files.length > 1 ? 's' : ''}…`);
  for (const f of files) { if (images.set.length >= 20) { toast('Up to 20 photos per set'); break; } const img = shrink(await fileImg(f), 2200); images.set.push({ img, thumb: thumbOf(img), fy: 40, z: 100 }); }
  e.target.value = ''; sel = Math.min(sel, images.set.length - 1); if (sel < 0) sel = 0; drawSetList(); syncSetSliders(); schedule();
});
$('#setFy').addEventListener('input', e => { const p = images.set[sel]; if (p) { p.fy = Number(e.target.value); schedule(); } });
$('#setZ').addEventListener('input', e => { const p = images.set[sel]; if (p) { p.z = Number(e.target.value); schedule(); } });
$('#prevP').onclick = () => { if (images.set.length) selectPhoto((sel - 1 + images.set.length) % images.set.length); };
$('#nextP').onclick = () => { if (images.set.length) selectPhoto((sel + 1) % images.set.length); };
$('#heroIn').addEventListener('change', async e => { const f = e.target.files[0]; if (f) { images.hero = shrink(await fileImg(f), 2200); state.scene = ''; state.hz = 100; state.hx = 50; state.hy = 40; fillForm(); schedule(); } });
$('#recIn').addEventListener('change', async e => { const f = e.target.files[0]; if (f) { images.rec = await fileImg(f); state.recOn = true; fillForm(); schedule(); } });
$('#logoIn').addEventListener('change', async e => {
  for (const f of [...e.target.files]) { if (images.logos.length >= 3) { toast('Up to 3 logos'); break; } const im = await fileImg(f); images.logos.push({ src: im.src, draw: prepLogo(im) }); }
  e.target.value = ''; drawLogoList(); schedule();
});
function drawLogoList() {
  const box = $('#logoList'); box.replaceChildren();
  images.logos.forEach((l, i) => {
    const fig = document.createElement('figure'), img = document.createElement('img'), b = document.createElement('button');
    img.src = l.src; img.alt = l.name || `Partner logo ${i + 1}`; b.type = 'button'; b.textContent = 'Remove';
    b.onclick = () => { images.logos.splice(i, 1); drawLogoList(); schedule(); };
    fig.append(img, b); box.append(fig);
  });
  document.querySelectorAll('#partnerPick button').forEach(b => b.setAttribute('aria-pressed', images.logos.some(l => l.key === b.dataset.key)));
}

// tap a confirmed partner to put its logo on; its name goes into the caption too
const pick = $('#partnerPick');
PARTNER_LOGOS.forEach(([file, name]) => {
  const b = document.createElement('button'); b.type = 'button'; b.dataset.key = file; b.title = name; b.setAttribute('aria-pressed', 'false');
  b.innerHTML = `<img src="assets/partners/${file}" alt="" loading="lazy"><span>${name}</span>`;
  b.onclick = async () => {
    const i = images.logos.findIndex(l => l.key === file);
    if (i >= 0) { images.logos.splice(i, 1); drawLogoList(); schedule(); return; }
    if (images.logos.length >= 3) { toast('Up to 3 logos. Remove one first.'); return; }
    const im = await loadImg(`assets/partners/${file}`);
    images.logos.push({ key: file, name, src: im.src, draw: prepLogo(im) });
    const p = (state.partners || '').trim();
    if (!p.toLowerCase().includes(name.toLowerCase())) { state.partners = p ? `${p} and ${name}`.replace(/ and (.*) and /, ', $1 and ') : name; fillForm(); }
    drawLogoList(); schedule();
  };
  pick.append(b);
});

/* ---------- BOD meeting roster ---------- */
function drawRoster() {
  const box = $('#roster'); if (!box) return; box.replaceChildren();
  roster.forEach((m, i) => {
    const li = document.createElement('li'); li.className = m.on ? 'on' : '';
    const lab = document.createElement('label'), cb = document.createElement('input'), img = document.createElement('img'), txtBox = document.createElement('span');
    cb.type = 'checkbox'; cb.checked = m.on; cb.setAttribute('aria-label', `${m.name} is attending`);
    cb.onchange = () => { m.on = cb.checked; li.className = m.on ? 'on' : ''; saveRoster(); countRoster(); captionEdited = false; schedule(); };
    img.src = m.photo || 'data:image/gif;base64,R0lGODlhAQABAAAAACw='; img.alt = '';
    const nm = document.createElement('b'), rl = document.createElement('small');
    nm.textContent = m.name; rl.textContent = m.role + (SOFT_PHOTOS.has(m.id) && m.photo === `assets/bod/${m.id}.jpg` ? ' · 📷 better photo needed' : '');
    txtBox.append(nm, rl); lab.append(cb, img, txtBox);
    const tools = document.createElement('div');
    const ph = document.createElement('button'); ph.type = 'button'; ph.textContent = '📷'; ph.setAttribute('aria-label', `Change ${m.name}'s photo`); ph.title = 'Change photo';
    ph.onclick = () => pickPhoto(async url => { m.photo = url; await loadFace(m); saveRoster(); drawRoster(); schedule(); });
    const rm = document.createElement('button'); rm.type = 'button'; rm.textContent = '✕'; rm.setAttribute('aria-label', `Remove ${m.name}`);
    rm.onclick = () => { if (confirm(`Remove ${m.name} from the list?`)) { roster.splice(i, 1); saveRoster(); drawRoster(); schedule(); } };
    tools.append(ph, rm); li.append(lab, tools); box.append(li);
  });
  countRoster();
}
function countRoster() { const n = roster.filter(m => m.on).length; $('#rosterCount').textContent = `${n} of ${roster.length} attending`; }
// photos picked here are shrunk and kept on this phone
function pickPhoto(done) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    const im = await fileImg(f), s = Math.min(im.naturalWidth, im.naturalHeight), c = document.createElement('canvas'); c.width = c.height = 320;
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    x.drawImage(im, (im.naturalWidth - s) / 2, Math.max(0, (im.naturalHeight - s) * .2), s, s, 0, 0, 320, 320);
    done(c.toDataURL('image/jpeg', .85));
  };
  inp.click();
}
$('#toPreview').onclick = () => $('.preview').scrollIntoView({ behavior: 'smooth' });
$('#allOn').onclick = () => { roster.forEach(m => { m.on = true; }); saveRoster(); drawRoster(); captionEdited = false; schedule(); };
$('#allOff').onclick = () => { roster.forEach(m => { m.on = false; }); saveRoster(); drawRoster(); captionEdited = false; schedule(); };
let newPhoto = null;
$('#addPhoto').onclick = () => pickPhoto(url => { newPhoto = url; $('#addPhotoName').textContent = 'Photo added ✓'; });
$('#addMember').onclick = async () => {
  const name = $('#addName').value.trim(); if (!name) { toast('Type a name first'); $('#addName').focus(); return; }
  const m = { id: 'x' + Date.now(), name, short: $('#addShort').value.trim() || name, role: $('#addRole').value.trim() || 'Guest', photo: newPhoto, on: true };
  roster.push(m); await loadFace(m); saveRoster(); drawRoster(); schedule();
  $('#addName').value = $('#addShort').value = $('#addRole').value = ''; newPhoto = null; $('#addPhotoName').textContent = ''; toast(`${name} added`);
};
$('#resetRoster').onclick = async () => {
  if (!confirm('Go back to the 2027 board list? Added names and changed photos will be cleared.')) return;
  roster = BOARD_2027.map(m => ({ ...m })); await Promise.all(roster.map(loadFace)); saveRoster(); drawRoster(); schedule();
};

async function loadExample() {
  captionEdited = false;
  if (state.mode === 'notice') { state = { ...NOTICE_EXAMPLE }; images.nphoto = null; fillForm(); applyMode(); drawIconPick(); render(); return; }
  if (state.mode === 'bodm') {
    state = { ...loadMeeting(), mNo: '1st', date: '', t1: '18:30', venue: 'JCI Annex Bldg.', area: 'Pelaez St., Kamagayan, Cebu City' };
    saveMeeting(); fillForm(); applyMode(); drawRoster(); render(); return;
  }
  if (state.mode === 'photos') {
    state = { ...RECAP_EXAMPLE, mode: 'photos', pname: 'Impact Immersion', pill: 'Community Development', venue: '', area: '' };
    const ims = await Promise.all(['samples/san-remigio.jpg', 'samples/medical.jpg'].map(loadImg));
    images.set = ims.map(img => ({ img, thumb: thumbOf(img), fy: 40, z: 100 })); sel = 0;
    fillForm(); applyMode(); drawSetList(); syncSetSliders(); render(); return;
  }
  if (state.mode === 'recap') {
    state = { ...RECAP_EXAMPLE };
    images.hero = await loadImg('samples/san-remigio.jpg'); images.logos = [];
    fillForm(); applyMode(); drawLogoList(); render(); return;
  }
  state = { ...EXAMPLE };
  const [h, r, l1, l2] = await Promise.all(['samples/medical.jpg', 'samples/san-remigio.jpg', 'samples/my-mountain-mover.png', 'samples/greater-heights.png'].map(loadImg));
  images.hero = h; images.rec = r; images.logos = [l1, l2].map(im => ({ src: im.src, draw: prepLogo(im) }));
  fillForm(); applyMode(); drawLogoList(); render();
}
$('#example').onclick = loadExample;
$('#blank').onclick = () => {
  const m = state.mode; captionEdited = false;
  if (m === 'notice') { state = { ...NOTICE_BLANK, theme: state.theme }; images.nphoto = null; fillForm(); applyMode(); drawIconPick(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (m === 'bodm') {
    state = { ...loadMeeting(), date: '', mNo: '' }; roster.forEach(r => { r.on = false; }); saveRoster(); saveMeeting();
    fillForm(); applyMode(); drawRoster(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return;
  }
  state = { ...BLANK, ...MODE_DEFAULTS[m], mode: m, pname: '', pill: m === 'photos' ? '' : state.pill, layout: state.layout || 'split' }; images.hero = null; images.rec = null; images.logos = [];
  if (m === 'photos') { images.set = []; sel = 0; }
  fillForm(); applyMode(); drawLogoList(); drawSetList(); render(); window.scrollTo({ top: 0, behavior: 'smooth' });
};

/* ---------- export ---------- */
const slug = s => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const fileName = (i = sel) => state.mode === 'photos'
  ? `done-${slug(state.pname || '') || 'jci-cebu'}-${String(i + 1).padStart(2, '0')}.jpg`
  : state.mode === 'notice'
  ? `notice-${slug([state.nBig, state.nQ2].join(' ')) || 'jci-cebu'}.jpg`
  : state.mode === 'bodm'
  ? `bodm-attendance-${slug([state.mNo, state.date].join(' ')) || 'jci-cebu'}.jpg`
  : (state.mode === 'recap' ? 'done-' : 'pubmat-') + (slug([state.h1, state.h2].join(' ')) || 'jci-cebu') + '.jpg';
const blob = (type = 'image/jpeg') => new Promise(res => cv.toBlob(res, type, .93));
async function setFiles() {
  const out = [], keep = sel;
  for (let i = 0; i < images.set.length; i++) { sel = i; render(); out.push(new File([await blob()], fileName(i), { type: 'image/jpeg' })); }
  sel = keep; render(); return out;
}
$('#dl').onclick = async () => {
  const files = state.mode === 'photos' && images.set.length > 1 ? await setFiles()
    : (render(), [new File([await blob()], fileName(), { type: 'image/jpeg' })]);
  PhoneSave.save(files, toast); // phones get the save-to-Photos/Gallery sheet (save.js)
};
if (navigator.canShare) {
  const s = $('#share'); s.hidden = false;
  s.onclick = async () => {
    let files;
    if (state.mode === 'photos' && images.set.length > 1) files = await setFiles();
    else { render(); files = [new File([await blob()], fileName(), { type: 'image/jpeg' })]; }
    if (navigator.canShare({ files })) { try { await navigator.share({ files, text: $('#cap').value }); } catch {} }
    else toast('Sharing files is not supported here. Use Download.');
  };
}
// copy the pubmat itself, to paste straight into Messenger on a laptop
if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
  const c = $('#copyImg'); c.hidden = false;
  c.onclick = async () => {
    render();
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob('image/png') })]); toast('Pubmat copied. Paste it in the chat.'); }
    catch { toast('Copying images is not supported here. Use Download or Share.'); }
  };
}
$('#copy').onclick = async () => {
  try { await navigator.clipboard.writeText($('#cap').value); toast(state.mode === 'bodm' ? 'Attendance list copied' : 'Caption copied'); }
  catch { $('#cap').select(); toast('Select and copy the text'); }
};
/* ---------- quick starts ---------- */
document.querySelectorAll('#starts button').forEach(b => { b.onclick = () => {
  Object.assign(state, STARTS[b.dataset.start]); captionEdited = false; fillForm(); render(); toast(`${b.textContent} labels filled in`);
}; });

/* ---------- notice: quick starts, icon picker, photo, QR ---------- */
document.querySelectorAll('#nStarts button').forEach(b => { b.onclick = () => {
  Object.assign(state, NOTICE_STARTS[b.dataset.start]); captionEdited = false; fillForm(); drawIconPick(); render(); toast(`${b.textContent} wording filled in`);
}; });
const iconBox = $('#iconPick');
ICON_NAMES.forEach(([key, name]) => {
  const l = document.createElement('label');
  l.innerHTML = `<input type="radio" name="nIcon" value="${key}"><span>${key === 'none' ? '<i class="no">∅</i>' : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[key]}"/></svg>`}<small>${name}</small></span>`;
  iconBox.append(l);
});
function drawIconPick() { document.querySelectorAll('input[name=nIcon]').forEach(r => { r.checked = r.value === state.nIcon; }); }
$('#nPhotoIn').addEventListener('change', async e => { const f = e.target.files[0]; if (f) { images.nphoto = shrink(await fileImg(f), 2200); state.nz = 100; state.nx = 50; state.ny = 40; fillForm(); schedule(); } });
$('#nPhotoOff').onclick = () => { images.nphoto = null; $('#nPhotoIn').value = ''; schedule(); };
function syncQrNote() {
  const note = $('#qrNote'); if (!note) return;
  const url = (state.nLink || '').trim(), m = noticeQR();
  note.textContent = !url ? 'Optional. Paste a link (a form, a booking page, a payment link) and a QR code goes on the card.'
    : !window.qrcode ? 'The QR tool did not load. Check your internet and reload the page.'
    : !m ? 'That link could not be made into a QR code.'
    : m.n > 41 ? 'That link is long, so the code is very fine. Use a shorter link if it does not scan.'
    : 'QR is on the card. Scan it with your own phone before you post.';
}

/* ---------- phone: the bar with the mini pubmat, and the full-screen look ---------- */
const dock = $('#dock');
if (dock && 'IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => { dock.hidden = e.isIntersecting; document.body.classList.toggle('docked', !e.isIntersecting); }, { threshold: .25 }).observe(cv);
  $('#dockDl').onclick = () => $('#dl').click();
  $('#peekDl').onclick = () => $('#dl').click();
  if (!$('#share').hidden) { const s = $('#dockShare'); s.hidden = false; s.onclick = () => $('#share').click(); }
  $('#dockPeek').onclick = () => { render(); big.getContext('2d').drawImage(cv, 0, 0); peek.showModal(); };
  $('#peekClose').onclick = () => peek.close();
  peek.addEventListener('click', e => { if (e.target === peek) peek.close(); });
}
const pickBox = $('#pickBox'); if (pickBox) pickBox.open = matchMedia('(min-width:900px)').matches;

let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200); }

/* ---------- draft autosave (draft.js) ---------- */
// The announcement / project-done / recap kinds share one draft, the notice has its own; the BOD meeting already keeps itself.
async function draftValue() {
  const f = fam(state.mode); if (f === 'bodm') return null;
  const v = { v: 1, state: { ...state }, cap: captionEdited ? $('#cap').value : null };
  if (f === 'notice') v.nphoto = await Draft.blobOf(images.nphoto);
  else {
    v.hero = await Draft.blobOf(images.hero); v.rec = await Draft.blobOf(images.rec);
    v.logos = await Promise.all(images.logos.map(async l => l.key ? { key: l.key, name: l.name } : { blob: await Draft.blobOf(l.draw, true), name: l.name || '' }));
    v.set = await Promise.all(images.set.map(async p => ({ blob: await Draft.blobOf(p.img), fy: p.fy, z: p.z }))); v.sel = sel;
  }
  return ['app-' + f, v];
}
async function restoreDraft(f) {
  const v = await Draft.get('app-' + f); if (!v || !v.state) return 0;
  state = { ...(f === 'notice' ? NOTICE_BASE : BLANK), ...v.state };
  if (f === 'notice') images.nphoto = await Draft.imgOf(v.nphoto);
  else {
    images.hero = await Draft.imgOf(v.hero); images.rec = await Draft.imgOf(v.rec);
    images.logos = (await Promise.all((v.logos || []).map(async l => {
      if (l.key) { try { const im = await loadImg(`assets/partners/${l.key}`); return { key: l.key, name: l.name, src: im.src, draw: prepLogo(im) }; } catch { return null; } }
      const im = await Draft.imgOf(l.blob); return im && { name: l.name, src: im.src, draw: im };
    }))).filter(Boolean);
    images.set = (await Promise.all((v.set || []).map(async p => { const img = await Draft.imgOf(p.blob); return img && { img, thumb: thumbOf(img), fy: p.fy, z: p.z }; }))).filter(Boolean);
    sel = Math.max(0, Math.min(v.sel || 0, images.set.length - 1));
  }
  captionEdited = v.cap != null; if (captionEdited) $('#cap').value = v.cap;
  fillForm(); applyMode(); drawLogoList(); drawSetList(); syncSetSliders(); drawIconPick(); render();
  return v.at;
}
if (window.Draft) Draft.start(draftValue);

/* ---------- start ---------- */
(async () => {
  try { await Promise.all([500, 600, 700, 800, 400].map(w => document.fonts.load(`${w} 40px "Plus Jakarta Sans"`))); } catch {}
  [assets.stripNavy, assets.stripWhite, assets.footer, assets.frameTop, assets.frameBot] = await Promise.all(
    ['assets/logo-lineup-2027-navy.png?v=4ctv', 'assets/logo-lineup-2027-white.png?v=4ctv', 'assets/partner-footer.png?v=0df210fe', 'assets/frame-top-white.png?v=4ctv', 'assets/frame-bottom-white.png?v=4ctv'].map(s => loadImg(s).catch(() => null)));
  await Promise.all(roster.map(loadFace));
  drawRoster();
  // ?type=done opens on "Project done" (the photo set), ?type=recap on the single recap card, ?type=bodm on the BOD meeting attendance
  const t = (location.search.match(/[?&]type=(\w+)/) || [])[1];
  if (t === 'bodm') { state = loadMeeting(); fillForm(); applyMode(); drawRoster(); render(); return; }
  if (await openShared()) return; // a link from a teammate, already filled in (guide.js)
  // a pubmat the member was making last time comes back first (draft.js)
  const df = t === 'notice' ? 'notice' : 'project', at = window.Draft ? await restoreDraft(df) : 0;
  if (at) { Draft.banner(at, 'app-' + df); return; }
  if (t === 'notice') { state = { ...NOTICE_EXAMPLE }; fillForm(); applyMode(); drawIconPick(); render(); return; }
  if (t === 'done') state.mode = 'photos';
  if (t === 'recap') state.mode = 'recap';
  fillForm(); applyMode();
  await loadExample();
  // ?layout=poster opens the announcement on the big-photo layout
  const lay = (location.search.match(/[?&]layout=(poster|full)\b/) || [])[1];
  if (lay && state.mode === 'announce') { state.layout = lay; fillForm(); render(); }
})();
