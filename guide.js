/* The guided start (index.html only). Made for a member chairing a first project who has never made a pubmat:
   six short questions, or paste the details, then pick a look. Also here: the check before download, the link that
   opens the maker already filled in, and the story size. Everything runs on the phone; nothing is sent anywhere.
   Uses app.js globals (state, images, BLANK, STARTS, SCENES, renderCore...), so call into them only after load. */
(() => {
  'use strict';
  const q = s => document.querySelector(s), el = (t, p = {}, ...kids) => { const n = Object.assign(document.createElement(t), p); n.append(...kids); return n; };

  /* ---------- reading pasted details ---------- */
  const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12, enero: 1, pebrero: 2, marso: 3, abril: 4, mayo: 5, hunyo: 6, hulyo: 7, agosto: 8, setyembre: 9, oktubre: 10, nobyembre: 11, disyembre: 12 };
  const MRE = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|enero|pebrero|marso|abril|mayo|hunyo|hulyo|agosto|setyembre|oktubre|nobyembre|disyembre)';
  const DAYN = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const pad = n => String(n).padStart(2, '0'), iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const mkDate = (y, m, d) => { const t = new Date(y, m - 1, d); return t.getMonth() === m - 1 && t.getDate() === d ? iso(t) : ''; };
  const monthNo = s => { s = s.toLowerCase(); return MON[s] || MON[s.slice(0, 3)] || 0; };
  function findDate(t, now = new Date()) {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const near = (m, d, y) => { if (y) return mkDate(+y < 100 ? 2000 + +y : +y, m, d); let v = mkDate(today.getFullYear(), m, d); if (v && v < iso(today)) v = mkDate(today.getFullYear() + 1, m, d); return v; };
    let m = t.match(new RegExp(`\\b${MRE}\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?!\\s*:|\\d|\\s*(?:am|pm)\\b)(?:\\s*,?\\s*(20\\d\\d))?`, 'i')); if (m) return near(monthNo(m[1]), +m[2], m[3]);
    m = t.match(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?${MRE}\\b\\.?(?:\\s*,?\\s*(20\\d\\d))?`, 'i')); if (m) return near(monthNo(m[2]), +m[1], m[3]);
    m = t.match(/\b(20\d\d)-(\d{1,2})-(\d{1,2})\b/); if (m) return mkDate(+m[1], +m[2], +m[3]);
    m = t.match(/\b(\d{1,2})[\/-](\d{1,2})[\/-](20\d\d|\d\d)\b/); if (m) return +m[1] > 12 ? near(+m[2], +m[1], m[3]) : near(+m[1], +m[2], m[3]);
    if (/\btomorrow\b/i.test(t)) { const d = new Date(today); d.setDate(d.getDate() + 1); return iso(d); }
    m = t.match(/\b(?:this|next|coming)\s+(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/i);
    if (m) { const d = new Date(today); d.setDate(d.getDate() + ((DAYN.indexOf(m[1].toLowerCase()) - d.getDay() + 7) % 7 || 7)); return iso(d); }
    return '';
  }
  function findTimes(t) {
    const one = '(\\d{1,2})(?:[:.](\\d\\d))?\\s*(a\\.?m\\.?|p\\.?m\\.?|nn|noon|mn)?';
    const to24 = (h, m, ap) => { h = +h; m = +(m || 0); if (h > 23 || m > 59) return ''; ap = (ap || '').toLowerCase().replace(/\./g, ''); if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0; if (ap === 'mn') h = 0; return `${pad(h)}:${pad(m)}`; };
    let m = t.match(new RegExp(`(?<![\\d/:-])${one}\\s*(?:-|–|—|to|until|till)\\s*${one}(?![\\d/])`, 'i'));
    if (m && (m[3] || m[6] || (m[2] && m[5]))) {
      let a1 = m[3], a2 = m[6]; if (!a1 && a2) a1 = /p/i.test(a2) && +m[1] > +m[4] && +m[4] !== 12 && +m[1] !== 12 ? 'am' : /nn|noon/i.test(a2) ? 'am' : a2; if (!a2 && a1) a2 = +m[4] < +m[1] && /a/i.test(a1) ? 'pm' : a1;
      return [to24(m[1], m[2], a1), to24(m[4], m[5], a2)];
    }
    m = t.match(/(?<![\d/:-])(\d{1,2})(?:[:.](\d\d))?\s*(a\.?m\b\.?|p\.?m\b\.?|nn\b|noon\b|mn\b)/i); if (m) return [to24(m[1], m[2], m[3]), ''];
    m = t.match(/(?<![\d/:-])([01]?\d|2[0-3]):([0-5]\d)(?![\d:])/); return m ? [to24(m[1], m[2]), ''] : ['', ''];
  }
  const KEYS = [
    ['title', /^(?:project\s*(?:title|name|proposal)|proposal|title|event(?:\s*name)?|activity|name|what|project)\s*[:=]\s*/i], ['when', /^(?:target\s*)?(?:date(?:\s*(?:and|&|\/)\s*time)?|when|petsa|schedule|kanus-?a)\s*[:=]\s*/i],
    ['time', /^(?:time|oras|call\s*time)\s*[:=]\s*/i], ['meet', /^(?:meeting\s*(?:place|point)|assembly(?:\s*(?:place|area|point))?|meet(?:\s*up)?)\s*[:=]\s*/i],
    ['venue', /^(?:(?:target|proposed)\s*)?(?:venue|where|place|location|lugar|asa)\s*[:=]\s*/i], ['outfit', /^(?:attire|outfit|dress\s*code|what\s*to\s*wear|wear)\s*[:=]\s*|^(?:please\s+)?wear\s+(?:a\s+|an\s+|your\s+)?(?=\S)/i],
    ['lead', /^(?:about|description|details|why|objective|goal|purpose|summary)\s*[:=]\s*/i],
  ];
  const TBC = /\b(?:tba|tbc|tbd|to be (?:confirmed|announced|determined)|not (?:yet )?(?:final|sure|confirmed)|wala pa|tentative|target|proposed)\b/i;
  const strip = s => s.replace(/[\p{Extended_Pictographic}\uFE0F\u200D*_#]/gu, '').replace(/\s+/g, ' ').trim();
  const cut = (s, n) => s.length <= n ? s : s.slice(0, n + 1).replace(/\s+\S*$/, '').replace(/[,;:]$/, '');
  function splitTitle(t) { // two balanced lines, so the title fills the card
    const w = strip(t).split(' ').filter(Boolean); if (w.length < 2) return [w[0] || '', ''];
    let best = 1, score = 1e9; for (let i = 1; i < w.length; i++) { const s = Math.max(w.slice(0, i).join(' ').length, w.slice(i).join(' ').length); if (s < score) { score = s; best = i; } }
    return [cut(w.slice(0, best).join(' '), 28), cut(w.slice(best).join(' '), 28)];
  }
  const KIND_WORDS = [['wellness', /sound ?bath|meditat|yoga|wellness|breath ?work|mental health|mindful/i], ['health', /medical|dental|blood|health|vaccin|feeding|nutrition|circumcis|tuli/i], ['environment', /clean-?up|coastal|reef|coral|tree|mangrove|environment|recycl/i],
    ['oti', /opportunity to impact|\boti\b|recruit|new members|orientation/i], ['training', /training|seminar|workshop|forum|masterclass|learning|academy|robert'?s rules/i], ['sports', /pickleball|basketball|fun ?run|\brun\b|sports|tournament|golf|badminton|volleyball/i],
    ['business', /business|network|expo|trade|entrepreneur|b2b|linkages/i], ['fellowship', /fellowship|party|acquaintance|dinner|night|kick-?off/i], ['call', /volunteers?/i]];
  function parseDetails(text, now) {
    const o = { h1: '', h2: '', date: '', t1: '', t2: '', venue: '', area: '', outfit: '', lead: '', meet: '', pts: '', dTbc: false, vTbc: false, kind: 'project', title: '', proposal: /\bpropos(?:al|ed project)\b/i.test(text) };
    const rest = [], pts = []; let venueRaw = '';
    for (const raw of String(text).split(/\r?\n/)) {
      const icon = /📍/u.test(raw) ? 'venue' : /[📅🗓📆]/u.test(raw) ? 'when' : /[🕐-🕧⏰⏱⌚]/u.test(raw) ? 'time' : /[👕👔👗]/u.test(raw) ? 'outfit' : '';
      const line = strip(raw); if (!line) continue;
      let key = '', val = line; for (const [k, re] of KEYS) if (re.test(line)) { key = k; val = line.replace(re, '').trim(); break; }
      key ||= icon;
      if (key === 'title') o.title ||= val;
      else if (key === 'when' || key === 'time') { o.date ||= findDate(val, now); if (!o.t1) [o.t1, o.t2] = findTimes(val); if (TBC.test(line)) o.dTbc = true; if (key === 'when' && !findDate(val, now) && !o.t1 && !o.date) o.dTbc = true; }
      else if (key === 'venue') { venueRaw ||= val; if (TBC.test(line)) o.vTbc = true; }
      else if (key === 'outfit') o.outfit ||= cut(val[0] ? val[0].toUpperCase() + val.slice(1) : '', 34);
      else if (key === 'meet') o.meet ||= cut(val, 60);
      else if (key === 'lead') o.lead ||= val;
      else if (/^\s*(?:[-•▪◦✅✔➤]|\d+[.)])\s*/u.test(raw) && line.length < 90) pts.push(cut(line.replace(/^(?:[-•▪◦✔➤]|\d+[.)])\s*/u, ''), 58));
      else rest.push(line);
    }
    const all = rest.join('\n');
    if (!o.date) o.date = findDate(all, now); if (!o.t1) [o.t1, o.t2] = findTimes(all);
    if (!venueRaw) { const m = all.match(/(?:\bat|@|\bsa)\s+(?:the\s+)?([A-ZÑ][^\n,.!?]*?)(?=\s+(?:on|from|this|next|and|with|for|by)\b|\s*\d{1,2}(?::\d\d)?\s*(?:am|pm)|[\n,.!?]|$)/); if (m) venueRaw = m[1]; }
    if (venueRaw) {
      const clean = venueRaw.replace(/\(?\b(?:tba|tbc|tbd|to be (?:confirmed|announced)|tentative|proposed)\b\)?/gi, '').replace(/\s+/g, ' ').replace(/^[\s,;:-]+|[\s,;:-]+$/g, ''), i = clean.indexOf(',');
      o.venue = cut(i > 0 ? clean.slice(0, i).trim() : clean, 60); o.area = i > 0 ? cut(clean.slice(i + 1).trim(), 60) : ''; if (!o.venue) o.vTbc = true;
    }
    if (!o.title && rest.length) { // the first short line, or what follows "present / invites you to"
      const f = rest[0].replace(/^(?:good (?:day|morning|afternoon|evening)|hi|hello|dear)\b[^.!,]*[.!,]?\s*/i, '');
      const m = all.match(/(?:presents?|invites? you to(?: (?:our|the|a|join))?|join (?:us )?(?:for|in|at)(?: (?:our|the|a))?|project(?: called| named)?)\s+["“]?([A-Z][^\n.,!?"”]{2,44}?)(?=["”.,!?\n]|\s+(?:on|at|this|from|in|with)\b|$)/);
      if (m) o.title = m[1]; else if (f) { // the words before "at ...", the date or the time
        const cutAt = f.search(new RegExp(`\\s+(?:at|@|sa|on)\\s+\\S|\\s+\\d{1,2}[/:-]\\d|\\s+\\d{1,2}\\s*(?:am|pm)|\\s+(?:${MRE})\\.?\\s+\\d|[,|]`, 'i')), t = (cutAt > 2 ? f.slice(0, cutAt) : f).replace(/[.!:]+$/, '').trim();
        if (t.length <= 46) { o.title = t; rest.shift(); }
      }
    }
    o.title = cut(strip(o.title).replace(/^["“]|["”]$/g, ''), 54); [o.h1, o.h2] = splitTitle(o.title);
    if (!o.lead) o.lead = rest.map(l => l.trim()).filter(l => l.length > 24 && !findDate(l, now) && l !== o.title).sort((a, b) => b.length - a.length)[0] || '';
    if (o.lead.length > 150) { const s = o.lead.match(/[^.!?]+[.!?]/g) || []; let t = ''; for (const x of s) { if ((t + x).length > 150) break; t += x; } o.lead = t.trim() || cut(o.lead, 148); }
    o.pts = pts.slice(0, 4).join('\n');
    for (const [k, re] of KIND_WORDS) if (re.test(o.title)) { o.kind = k; break; }
    if (o.kind === 'project') for (const [k, re] of KIND_WORDS) if (re.test(text)) { o.kind = k; break; }
    return o;
  }

  /* ---------- the six questions ---------- */
  const KINDS = [['project', 'Community project', 'sunrise'], ['wellness', 'Wellness', 'water'], ['health', 'Health or medical', 'sunrise'], ['environment', 'Environment', 'coast'], ['training', 'Training or forum', 'ripple'], ['business', 'Business', 'lights'],
    ['fellowship', 'Fellowship', 'lights'], ['sports', 'Sports', 'sunrise'], ['oti', 'Recruitment (OTI)', 'ripple'], ['call', 'Call for volunteers', 'coast']];
  const kindScene = k => (KINDS.find(x => x[0] === k) || KINDS[0])[2];
  // a matching background is already chosen, so a member who skips the photo still gets a finished pubmat
  async function autoScene() { if (images.hero) return; const s = /sound ?bath|singing bowl/i.test(title + state.lead) ? 'bowls' : kindScene(kind); try { await useScene(s); } catch {} }
  const LOOKS = [['full', 'navy'], ['full', 'black'], ['full', 'sky'], ['poster', 'sky'], ['poster', 'navy'], ['split', 'sky'], ['split', 'teal'], ['split', 'black'], ['poster', 'teal']];
  const LOOK_NAME = { full: 'Full picture', poster: 'Big photo', split: 'Side photo' };
  let step = 0, kind = 'project', stage = 'final', title = '', parsed = null, opener = null;
  const field = (label, name, props = {}, small = '') => { // reads and writes the same state as the long form
    const i = el(props.rows ? 'textarea' : 'input', { name: 'g_' + name, ...props }); if (!props.rows && !props.type) i.type = 'text';
    if (i.type === 'checkbox') { i.checked = !!state[name]; i.onchange = () => { state[name] = i.checked; touch(); }; const l = el('label', { className: 'switch' }, i, ' ' + label); return l; }
    i.value = state[name] || ''; i.oninput = () => { state[name] = i.value; touch(); };
    const l = el('label', {}, label); if (small) l.append(el('small', { textContent: small })); l.append(i); return l;
  };
  function touch() { captionEdited = false; schedule(); }
  function applyKind(k) {
    kind = k; const keep = { chip: state.chip, h1: state.h1, h2: state.h2 }; Object.assign(state, STARTS[k]);
    if (title) { state.h1 = keep.h1; state.h2 = keep.h2; } applyStage();
  }
  function applyStage() {
    if (stage === 'proposal') Object.assign(state, { chip: 'Project proposal', band: 'Presented to the', bandHi: 'Board of Directors' });
    else { const s = STARTS[kind]; Object.assign(state, { chip: s.chip, band: s.band, bandHi: s.bandHi }); }
  }
  function setTitle(t) { title = t.trim(); const [a, b] = splitTitle(title); state.h1 = a || 'Project'; state.h2 = a ? b : 'Title'; if (title) state.hashtag = strip(title).replace(/[^\p{L}\p{N} ]/gu, '').split(' ').filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join('').slice(0, 26); }

  const STEPS = [
    ['What kind of project is it?', b => {
      const g = el('div', { className: 'kinds' });
      for (const [k, label, sc] of KINDS) { const t = el('button', { type: 'button' }, el('img', { src: `assets/scenes/thumb-${sc}.jpg`, alt: '' }), el('span', { textContent: label })); t.setAttribute('aria-pressed', k === kind && !!parsed); t.onclick = () => { applyKind(k); go(1); }; g.append(t); }
      b.append(g);
    }],
    ['What is it called?', b => {
      const i = el('input', { type: 'text', className: 'xl', maxLength: 54, value: title }); i.oninput = () => { setTitle(i.value); touch(); };
      b.append(el('label', {}, 'Project name', el('small', { textContent: 'short is stronger: two to four words' }), i), field('In one sentence, what will happen?', 'lead', { rows: 3, maxLength: 150 }, 'write it like you would tell a friend; you can skip this'));
      const ch = el('div', { className: 'choice' });
      for (const [v, t, s] of [['proposal', 'Still a proposal', 'for the board to approve'], ['final', 'Approved', 'ready to invite people']]) { const r = el('input', { type: 'radio', name: 'g_stage', value: v, checked: stage === v }); r.onchange = () => { stage = v; applyStage(); touch(); }; ch.append(el('label', {}, r, el('span', {}, el('b', { textContent: t }), el('small', { textContent: s })))); }
      b.append(ch);
    }],
    ['When is it?', b => { b.append(field('Date', 'date', { type: 'date' }), el('div', { className: 'row' }, field('Starts', 't1', { type: 'time' }), field('Ends', 't2', { type: 'time' }, 'optional')), field('Not final yet', 'dTbc', { type: 'checkbox' }), el('p', { textContent: 'No date at all? Tick “Not final yet” and leave the date empty. The pubmat will say “Date to be confirmed”.' })); }],
    ['Where is it?', b => { b.append(field('Venue', 'venue', { maxLength: 60 }), field('Area or city', 'area', { maxLength: 60 }), field('Not final yet', 'vTbc', { type: 'checkbox' }), field('What should people wear?', 'outfit', { maxLength: 34 }, 'optional')); }],
    ['Add a picture', b => {
      const f = el('input', { type: 'file', accept: 'image/*' }); f.onchange = async () => { const x = f.files[0]; if (!x) return; try { images.hero = shrink(await fileImg(x), 2200); } catch { toast('That file is not a photo this phone can open'); return; } state.scene = ''; state.hz = 100; state.hx = 50; state.hy = 40; mark(); touch(); toast('Photo added'); };
      const g = el('div', { className: 'scenes' }); sceneButtons(g); const mark = () => g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.scene === state.scene));
      g.addEventListener('click', () => setTimeout(mark, 250)); b.append(el('label', {}, 'A real photo of your members or the place is best', f), el('p', { textContent: 'No photo yet? Use one of these. They are drawings, so swap in a real photo when you have one.' }), g); mark();
    }],
    ['Pick the look you like', b => {
      const g = el('div', { className: 'looks' }); b.append(g, el('p', { textContent: 'You can change any word or colour after this.' }));
      const keep = { layout: state.layout, theme: state.theme };
      for (const [layout, theme] of LOOKS) {
        const c = el('canvas', { width: 270, height: 338 }), t = el('button', { type: 'button' }, c, el('span', { textContent: LOOK_NAME[layout] })); Object.assign(state, { layout, theme }); renderCore();
        const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(cv, 0, 0, 270, 338); t.setAttribute('aria-label', `${LOOK_NAME[layout]}, ${THEMES[theme].name}`); t.dataset.look = layout + theme;
        t.onclick = () => { Object.assign(state, { layout, theme }); picked(); schedule(); }; g.append(t);
      }
      Object.assign(state, keep); const picked = () => g.querySelectorAll('button').forEach(n => n.setAttribute('aria-pressed', n.dataset.look === state.layout + state.theme)); picked(); renderCore();
    }],
  ];
  function head(t, n) { q('#gP').hidden = q('#gN').hidden = !n; q('#gP').value = n || 0; q('#gN').textContent = n ? `${n} of 6` : ''; const b = q('#gB'); b.replaceChildren(); const h = el('h2', { id: 'gT', textContent: t, tabIndex: -1 }); b.append(h); b.scrollTop = 0; return b; }
  function go(n) {
    step = n; const [t, fn] = STEPS[n], b = head(t, n + 1); fn(b);
    q('#gBack').textContent = n || parsed ? 'Back' : 'Close'; q('#gBack').onclick = () => n ? go(n - 1) : parsed ? found() : close();
    const nx = q('#gNext'); nx.hidden = n === 0 && !parsed; nx.textContent = n === 5 ? 'Show my pubmat' : 'Next'; nx.onclick = async () => { if (n === 5) return finish(); if (n >= 3) await autoScene(); go(n + 1); };
    const first = n > 0 && n < 4 && matchMedia('(min-width:900px)').matches ? b.querySelector('input,textarea') : null; (first || q('#gT')).focus({ preventScroll: true });
  }
  async function fresh(k = 'project') { // a clean announcement; the old one stays in the draft until this one changes something
    if (fam(state.mode) !== 'project' || state.mode !== 'announce') { const r = q('input[name=mode][value=announce]'); setMode(r.value); }
    state = { ...BLANK, layout: 'full', theme: 'navy' }; images.hero = images.rec = null; images.logos = []; captionEdited = false; title = ''; stage = 'final'; parsed = null; kind = k; applyKind(k);
  }
  function close() { q('#guide').close(); }
  function sync() { fillForm(); applyMode(); drawLogoList(); render(); }
  function finish() { close(); sync(); q('.preview').scrollIntoView({ behavior: 'smooth', block: 'start' }); toast('Done. Check the details, then download.'); }
  const isExample = () => ['h1', 'h2', 'venue'].every(k => state[k] === EXAMPLE[k]) && state.mode === 'announce';
  const mine = () => !(isExample() || (state.h1 === 'Project' && state.h2 === 'Title')) && window.Draft && Draft.touched();
  async function open_(paste, btn) {
    if (mine() && !confirm('Start a new pubmat? The one you are working on will be replaced.')) return;
    opener = btn; await fresh(); q('#guide').showModal(); if (paste) pasteStep(); else go(0);
  }
  function pasteStep(val = '') {
    const b = head('Paste what you have', 0), t = el('textarea', { rows: 9, value: val, placeholder: 'Coastal clean-up at (your venue)\nJanuary 17, 7am to 10am\nWear the white community shirt' }); t.setAttribute('aria-label', 'Your project details');
    b.append(el('p', { textContent: 'A GC message, a caption or part of your proposal. The maker picks out the name, date, time, venue and outfit.' }), t);
    q('#gBack').textContent = 'Close'; q('#gBack').onclick = close; const n = q('#gNext'); n.hidden = false; n.textContent = 'Read it';
    n.onclick = () => { if (!t.value.trim()) { toast('Paste something first'); t.focus(); return; } raw = t.value; take(parseDetails(raw)); found(); }; t.focus({ preventScroll: true });
  }
  let raw = '';
  function take(p) {
    parsed = p; title = p.title; stage = p.proposal ? 'proposal' : 'final'; applyKind(p.kind); setTitle(p.title);
    for (const k of ['date', 't1', 't2', 'venue', 'area', 'outfit', 'lead', 'meet', 'pts', 'dTbc', 'vTbc']) state[k] = p[k]; touch();
  }
  function found() {
    const b = head('Here is what I found', 0), ul = el('ul', { className: 'found' });
    const rows = [['Name', title], ['Kind', (KINDS.find(k => k[0] === kind) || [])[1]], ['Date', annDate()], ['Time', fmtTime(state.t1, state.t2)], ['Venue', [annVenue(), state.area].filter(Boolean).join(', ')], ['Outfit', state.outfit], ['About', state.lead], ['Points', state.pts.split('\n').filter(Boolean).join(' · ')]];
    for (const [k, v] of rows) { if (!v && /Outfit|About|Points/.test(k)) continue; ul.append(el('li', {}, el('span', { textContent: k }), el('b', { textContent: v || 'Not found, you can add it next', className: v ? '' : 'no' }))); }
    b.append(ul, el('p', { textContent: 'Check it as you go. Every answer is filled in and you can change it.' }));
    q('#gBack').textContent = 'Back'; q('#gBack').onclick = () => { parsed = null; pasteStep(raw); }; const n = q('#gNext'); n.hidden = false; n.textContent = 'Looks right'; n.onclick = () => go(1); q('#gT').focus({ preventScroll: true });
  }

  /* ---------- the check before download ---------- */
  function checks() {
    if (state.mode !== 'announce') return [];
    const out = [], add = (m, f) => out.push([m, f]), today = iso(new Date());
    if (isExample()) return [['This is still the example. Start your own above.', '#gStart']];
    if ((state.h1 === 'Project' && state.h2 === 'Title') || !(state.h1 + state.h2).trim()) add('Add the project name', '[name=h1]');
    if (!state.date && !state.dTbc) add('Add the date, or tick “not final yet”', '[name=date]');
    if (state.date && state.date < today) add(`The date has passed: ${fmtDate(state.date)}`, '[name=date]');
    if (state.date && !state.t1 && !state.dTbc) add('Add the start time', '[name=t1]');
    if (state.t1 && state.t2 && state.t2 <= state.t1) add('The end time is before the start time', '[name=t2]');
    if (!(state.venue || '').trim() && !state.vTbc) add('Add the venue, or tick “not final yet”', '[name=venue]');
    if (!images.hero) add('Add a photo or pick a ready background', '#heroIn');
    else if (!state.scene && Math.max(images.hero.width, images.hero.height) < 900) add('The photo is small and may look blurry', '#heroIn');
    return out;
  }
  const jump = f => { const n = q(f); if (!n) return; const d = n.closest('fieldset') || n; d.scrollIntoView({ behavior: 'smooth', block: 'center' }); n.focus({ preventScroll: true }); };
  const list = (cs, then) => { const ul = el('ul'); for (const [m, f] of cs) { const b = el('button', { type: 'button', textContent: m }); b.onclick = () => { then && then(); jump(f); }; ul.append(el('li', {}, b)); } return ul; };
  let last = '';
  function afterRender() {
    const box = q('#ready'); if (!box) return; box.hidden = state.mode !== 'announce'; const cs = checks(), k = JSON.stringify(cs) + state.dTbc + state.vTbc; if (k === last) return; last = k;
    box.className = 'ready' + (cs.length ? '' : ' ok'); box.replaceChildren(el('b', { textContent: cs.length ? (cs.length === 1 ? '1 thing to check' : `${cs.length} things to check`) : state.dTbc || state.vTbc ? 'Complete. Update it once the date and venue are final.' : 'Complete and ready to post' }), ...(cs.length ? [list(cs)] : []));
  }

  /* ---------- a link that opens the maker already filled in ---------- */
  const TEXT = ['chip', 'kicker', 'h1', 'h2', 'theme', 'layout', 'date', 't1', 't2', 'venue', 'area', 'meet', 'outfit', 'partners', 'pLabel', 'tag', 'lead', 'pts', 'band', 'bandHi', 'hashtag', 'scene'], FLAG = ['dTbc', 'vTbc'], NUM = ['hz', 'hx', 'hy'];
  function shareUrl() {
    const o = {}; for (const k of [...TEXT, ...FLAG, ...NUM]) if (state[k] !== BLANK[k] && state[k] !== undefined) o[k] = state[k];
    const lg = images.logos.map(l => l.key).filter(Boolean); if (lg.length) o.lg = lg;
    const b = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return location.origin + location.pathname + '#p=' + b;
  }
  // short links (#sound-bath). This file is public: never put an unconfirmed venue, date or partner in here.
  const READY = {
    'sound-bath': { chip: 'Project proposal', kicker: 'JCI Cebu wellness project', h1: 'Floating', h2: 'Sound Bath', theme: 'navy', layout: 'full', lead: 'Lie back on the water, close your eyes and let the sound of the bowls do the rest.', band: 'Presented to the', bandHi: 'Board of Directors', hashtag: 'FloatingSoundBath', scene: 'bowls', dTbc: true, vTbc: true },
  };
  async function openShared() {
    const key = location.hash.slice(1).toLowerCase(), m = location.hash.match(/^#p=([\w-]+)$/), ready = Object.hasOwn(READY, key) ? READY[key] : null; if (!m && !ready) return false;
    let o = ready; if (!o) try { o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); } catch { toast('That link is incomplete. Ask for it again.'); return false; }
    if (!o || typeof o !== 'object') return false;
    const s = { ...BLANK }; for (const k of TEXT) if (typeof o[k] === 'string') s[k] = o[k].slice(0, 240); for (const k of FLAG) s[k] = o[k] === true; for (const k of NUM) if (Number.isFinite(o[k])) s[k] = Math.min(250, Math.max(0, o[k]));
    if (!Object.hasOwn(THEMES, s.theme)) s.theme = 'sky'; if (!['full', 'poster', 'split'].includes(s.layout)) s.layout = 'split'; if (!SCENES.some(x => x[0] === s.scene)) s.scene = '';
    state = s; images.hero = s.scene ? await loadImg(`assets/scenes/${s.scene}.jpg`).catch(() => null) : null; images.rec = null; images.logos = [];
    for (const f of Array.isArray(o.lg) ? o.lg.slice(0, 3) : []) { const p = PARTNER_LOGOS.find(x => x[0] === f); if (p) try { const im = await loadImg(`assets/partners/${p[0]}`); images.logos.push({ key: p[0], name: p[1], src: im.src, draw: prepLogo(im) }); } catch {} }
    title = [s.h1, s.h2].join(' ').trim(); sync();
    const had = window.Draft && await Draft.get('app-project');
    const bar = el('div', { className: 'dr-bar' }, el('span', {}, el('b', { textContent: 'Already filled in for you. ' }), 'Change anything you like. Photos do not travel with a link, so add yours again.'));
    bar.setAttribute('role', 'status'); if (had) { const b = el('button', { type: 'button', textContent: 'Open my last pubmat instead' }); b.onclick = () => { location.replace(location.pathname + '?type=announce'); }; bar.append(b); }
    q('main').prepend(bar);
    // once something changes, this phone's own draft takes over from the link
    const own = e => { if (!e.isTrusted || e.target.closest('.dr-bar')) return; history.replaceState(null, '', location.pathname + location.search); removeEventListener('input', own, true); bar.querySelector('button')?.remove(); }; addEventListener('input', own, true);
    return true;
  }

  /* ---------- story size: the same pubmat on a 9:16 card ---------- */
  async function storyFile() {
    render(); const c = el('canvas', { width: 1080, height: 1920 }), x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    const s = el('canvas', { width: 54, height: 68 }); s.getContext('2d').drawImage(cv, 0, 0, 1080, 1064, 0, 0, 54, 68); // tiny copy scaled up = a soft blur every phone can draw
    x.filter = 'blur(30px)'; x.drawImage(s, -60, -60, 1200, 2040); x.filter = 'none'; x.fillStyle = 'rgba(19,15,45,.62)'; x.fillRect(0, 0, 1080, 1920);
    const w = 960, h = 1200, X = 60, Y = 350; x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 70; x.shadowOffsetY = 26; x.fillStyle = '#fff'; x.beginPath(); x.roundRect ? x.roundRect(X, Y, w, h, 26) : x.rect(X, Y, w, h); x.fill(); x.shadowColor = 'transparent'; x.clip(); x.drawImage(cv, X, Y, w, h); x.restore();
    return new File([await new Promise(r => c.toBlob(r, 'image/jpeg', .92))], fileName().replace(/\.jpg$/, '-story.jpg'), { type: 'image/jpeg' });
  }

  function gate(run) { // one gentle stop before a pubmat with a gap goes out
    const cs = checks(); if (!cs.length) return run();
    const d = el('dialog', { className: 'gd' }), done = () => { d.close(); d.remove(); }, no = el('button', { type: 'button', textContent: 'Fix it' }), yes = el('button', { type: 'button', textContent: 'Download anyway' }), body = el('div', { className: 'gb ready', style: 'margin:0;border:0;border-radius:0;padding:20px' }, el('h2', { textContent: 'Before you download' }), list(cs, done));
    no.className = 'primary'; no.onclick = () => { done(); jump(cs[0][1]); }; yes.onclick = () => { done(); run(); }; d.oncancel = () => setTimeout(() => d.remove()); d.append(body, el('div', { className: 'gf' }, yes, no)); d.setAttribute('aria-label', 'Before you download'); document.body.append(d); d.showModal();
  }

  addEventListener('DOMContentLoaded', () => {
    q('#gStart').onclick = e => open_(false, e.currentTarget); q('#gPaste').onclick = e => open_(true, e.currentTarget); q('#gX').onclick = close;
    q('#guide').addEventListener('close', () => { sync(); opener && opener.focus({ preventScroll: true }); });
    q('#gB').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input[type=text]')) { e.preventDefault(); q('#gNext').click(); } });
    const run = q('#dl').onclick; q('#dl').onclick = () => gate(run);
    q('#dlStory').onclick = () => gate(async () => PhoneSave.save([await storyFile()], toast));
    q('#copyLink').onclick = async () => { const u = shareUrl(); try { await navigator.clipboard.writeText(u); toast('Link copied. Photos do not travel with it.'); } catch { prompt('Copy this link', u); } };
  });
  Object.assign(window, { openShared, afterRender, parseDetails, splitTitle, shareUrl, storyFile });
})();
