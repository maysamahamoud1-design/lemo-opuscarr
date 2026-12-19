// Waayo #03 · Kalluunka — "Fahaan collage": the whole film is one dotted paper page. Pieces (pieces/*.png, baked by pieces.py)
// slide, drop and pop onto it on twos (12 steps a second) like cut paper; real satellite maps and colour photos are the
// evidence; every label is a white typed paper slip; numbers are bold stickers; titles are one blue paper strip.
const W = 1080, H = 1920, BLUE = '#4189DD', RED = '#D64045', GOLD = '#FFD23F';
const c = document.getElementById('c'), g = c.getContext('2d');
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const inv = (t, a, b) => cl((t - a) / (b - a)), eo = (x) => 1 - Math.pow(1 - x, 3), eio = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const s = 1.7; x -= 1; return x * x * ((s + 1) * x + s) + 1; };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TAG = 'WAAYO #03';
const TW = (t) => Math.floor(t * 12 + 1e-6) / 12; // on twos

// ---------- timing (voice) ----------
const SC = window.SC, WORDS = window.WORDS, DUR = window.DUR;
const T = Object.fromEntries(SC.map((s) => [s.id, s.t])), V = Object.fromEntries(SC.map((s) => [s.id, s.v]));
const norm = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
function wt(id, w, n = 0) { const L = WORDS[id].filter((x) => norm(x.w) === norm(w)); if (!L.length) throw new Error('word ' + id + ' ' + w); return V[id] + L[Math.min(n, L.length - 1)].t0; }

// ---------- pieces ----------
const PC = window.PIECES, AN = PC._anchors, IMG = {};
const pw = (id) => PC[id][0], ph = (id) => PC[id][1];
const Lx = (id, x) => x + pw(id) / 2 - 8, Rx = (id, x) => x - pw(id) / 2 + 8; // left / right edge → centre
const P = []; // the score: every piece with its in/out times, place, entrance and exit
const add = (o) => { const q = Object.assign({ r: 0, inn: 'slide', out: 'swipe', z: P.length }, o); P.push(q); return q; };
const TITLE_Y = 290, SLIP_Y = 422, SRC_Y = 1548;
const title = (id, a, b, o = {}) => add({ id, a, b, x: Lx(id, 80), y: TITLE_Y, r: -1, inn: 'slide', ...o });
const slip = (id, a, b, o = {}) => add({ id, a: a + .08, b, x: Lx(id, 92), y: SLIP_Y, r: -1.2, inn: 'slide', ...o });
const source = (id, a, b, o = {}) => add({ id, a, b, x: Rx(id, 1010), y: SRC_Y, r: 1.5, inn: 'pop', ...o });
const lab = (id, par, anc, a, b, o = {}) => add({ id, a, b, par: par || undefined, anc, dx: 0, dy: 0, r: (hash(P.length) - .5) * 5, inn: 'pop', out: 'none', ...o });

// 0 · hook: the Somali sea on a satellite map, paper fish swimming over it. The same pieces close the film (seamless loop).
const hookSet = (a, b, bMap, inn, extra = {}, bSea = 1e9) => {
  title('t_fish', a, b, { inn });
  slip('s_hook', a, b, { inn });
  const m = add({ id: 'p_som', a, b: bMap, x: 540, y: 1000, r: -1, inn, ...extra });
  lab('l_sea', m, 'sea', a, Math.min(bMap, bSea), { dx: 40, dy: -150, r: 2, inn });
  [[-60, 40, 0, 'sh_fish'], [60, 140, 2.1, 'sh_fish_b'], [-10, 250, 4.2, 'sh_fish']].forEach(([dx, dy, ph, id]) =>
    add({ id, a, b: bMap, par: m, anc: 'sea', dx, dy, r: 0, inn, out: 'none', swim: [26, 3, ph] }));
  return m;
};
const tCoast0 = wt('s03', 'xeebta'), tKm = wt('s03', 'kiloomitir');
const map0 = hookSet(-1, T.s03, T.s05, 'set', { coast: [tCoast0 - .1, tKm + .4] }, T.s04);

// 1 · one of the richest fishing seas in the world. Why? (s02)
add({ id: 'p_sard_s', a: wt('s02', 'kalluunka') - .1, b: T.s03, x: 800, y: 1330, r: 4, inn: 'slap' });
add({ id: 'tape0', a: wt('s02', 'kalluunka') + .1, b: T.s03, x: 800, y: 1165, r: -6, inn: 'pop' });
add({ id: 'k_q', a: wt('s02', 'waayo') - .05, b: T.s03, x: 260, y: 1360, r: -5, inn: 'pop' });
source('x_eox', 0, T.s03, { a: -1, inn: 'set' });

// 2 · the longest coast in mainland Africa, about 3,333 km (s03): a gold line runs along the real coast
title('t_coast', T.s03, T.s04);
slip('s_coast', T.s03, T.s04);
lab('l_djib', map0, 'djib', tCoast0, T.s04, { dx: -40, dy: -50 });
lab('l_ras', map0, 'ras', tCoast0 + .9, T.s04, { dx: -110, dy: 60 });
lab('l_mog', map0, 'mog', tCoast0 + 1.6, T.s04, { dx: -150, dy: 10 });
lab('l_kenya', map0, 'kenya', tKm, T.s04, { dx: 80, dy: 30 });
lab('l_africa', map0, 'som', wt('s03', 'afrika') - .05, T.s04, { dx: -40, dy: -120, r: -3 });
add({ id: 'k_3333', a: wt('s03', '3,333') - .1, b: T.s04, x: 800, y: 1380, r: 4, inn: 'pop' });
source('x_fao', T.s03 + .3, T.s04);

// 3 · strong south-west summer winds along the coast (s04): white paper arrows blowing up the coast
title('t_wind', T.s04, T.s05);
slip('s_wind', T.s04, T.s05);
const tWind = wt('s04', 'dabaylo');
['wind0', 'wind1', 'wind2'].forEach((anc, i) => [0, 1].forEach((j) =>
  add({ id: 'sh_wind', a: tWind - .1 + i * .12 + j * .05, b: T.s05, par: map0, anc, dx: 20 + j * 100, dy: 30 + j * 60, r: 128, sc: .5, inn: 'pop', out: 'none', blow: i * .3 + j * .5 })));
lab('l_wind', map0, 'wind1', tWind + .4, T.s05, { dx: 200, dy: 160, r: 3 });
add({ id: 'k_jun', a: wt('s04', 'xagaaga') - .05, b: T.s05, x: 430, y: 1440, r: -4, inn: 'pop' });
source('x_noc', T.s04 + .3, T.s05);

// 4 · the wind pushes the warm water off; cold, nutrient-rich water rises from below (s05): a cut-paper cross-section
title('t_cold', T.s05, T.s06);
slip('s_cold', T.s05, T.s06);
const tPush = wt('s05', 'riixdaa'), tCold = wt('s05', 'qabow'), tNut = wt('s05', 'nafaqo');
add({ id: 'sh_section', a: T.s05 + .05, b: T.s06, x: 540, y: 960, r: 0 });
lab('l_shore', null, null, T.s05 + .4, T.s06, { x: 190, y: 730, r: -3 });
add({ id: 'sh_warm', a: T.s05 + .1, b: T.s06, x: 610, y: 860, r: 0, inn: 'pop', path: [[tPush, 0, 0], [tPush + 1.4, 130, 0]], fade: true });
add({ id: 'sh_right', a: tPush - .1, b: T.s06, x: 690, y: 760, r: 180, sc: .8, inn: 'pop', blow: .0 });
lab('l_warm', null, null, tPush + .1, T.s06, { x: 860, y: 690, r: 3 });
add({ id: 'sh_up', a: tCold - .15, b: T.s06, x: 570, y: 1090, r: 0, inn: 'rise' });
add({ id: 'sh_up', a: tCold, b: T.s06, x: 760, y: 1140, r: 4, sc: .8, inn: 'rise' });
lab('l_coldw', null, null, tCold + .1, T.s06, { x: 830, y: 1230, r: -2 });
for (let i = 0; i < 9; i++) add({ id: 'sh_dot', a: tNut - .1 + i * .05, b: T.s06, x: 430 + (i % 3) * 55, y: 1210 - (i % 4) * 20, r: 0, inn: 'pop', up: i * .37 });
lab('l_nut', null, null, tNut + .1, T.s06, { x: 360, y: 1345, r: 2 });

// 5 · the food chain: plankton → small fish → big fish like tuna (s06)
title('t_chain', T.s06, T.s07);
slip('s_chain', T.s06, T.s07);
const tPl = wt('s06', 'dhir'), tSm = wt('s06', 'kalluunka', 0), tTu = wt('s06', 'kalluunka', 1);
add({ id: 'p_plank', a: tPl - .15, b: T.s07, x: 300, y: 760, r: -3, inn: 'slap' });
lab('l_plank', null, null, tPl + .2, T.s07, { x: 250, y: 965, r: -2 });
add({ id: 'p_sard', a: tSm - .1, b: T.s07, x: 770, y: 1010, r: 3, inn: 'slap' });
lab('l_small', null, null, tSm + .3, T.s07, { x: 820, y: 1215, r: 2 });
add({ id: 'p_tuna', a: tTu - .1, b: T.s07, x: 330, y: 1300, r: -2, inn: 'slap' });
lab('l_tuna', null, null, wt('s06', 'tuunada') - .05, T.s07, { x: 320, y: 1515, r: -2 });
add({ id: 'sh_arrow', a: tSm - .3, b: T.s07, x: 560, y: 890, r: 210, sc: .7, inn: 'pop' });
add({ id: 'sh_arrow', a: tTu - .3, b: T.s07, x: 560, y: 1165, r: -30, sc: .7, inn: 'pop' });
source('x_noaa', T.s06 + .3, T.s07);
source('x_sard', tSm, T.s07, { y: SRC_Y + 52 });

// 6 · the strongest upwelling in the world at its peak (s07): the ocean seen from space, green = plankton
title('t_top', T.s07, T.s08);
slip('s_top', T.s07, T.s08);
const sw = add({ id: 'p_seawifs', a: T.s07 + .05, b: T.s08, x: 540, y: 990, r: 1.5, inn: 'slap' });
add({ id: 'tape1', a: T.s07 + .3, b: T.s08, x: 260, y: 640, r: -30, inn: 'pop' });
lab('l_somx', sw, 'som', T.s07 + .6, T.s08, { dx: 60, dy: 50 });
lab('l_green', null, null, wt('s07', 'biyo-kor-u-soo-bixidda') - .05, T.s08, { x: 560, y: 1420, r: -1.5 });
add({ id: 'k_1', a: wt('s07', 'xoogga') - .1, b: T.s08, x: 860, y: 700, r: 6, inn: 'pop' });
source('x_seawifs', T.s07 + .3, T.s08);
source('x_noc', T.s07 + .5, T.s08, { y: SRC_Y + 52 });

// 7 · and yet Somalis eat some of the least fish in the world (s08): an almost empty plate
const tLoop = DUR - .75, CUTS = [T.s03, T.s04, T.s05, T.s06, T.s07, T.s08, tLoop];
title('t_twist', T.s08, tLoop);
slip('s_twist', T.s08, tLoop);
const pl = add({ id: 'sh_plate', a: T.s08 + .1, b: tLoop, x: 540, y: 1200, r: 0, inn: 'drop' });
add({ id: 'sh_fish_s', a: wt('s08', 'kalluun') - .05, b: tLoop, par: pl, anc: null, dx: 0, dy: -8, r: -8, inn: 'pop', out: 'none' });
add({ id: 'fig_man', a: T.s08 + .25, b: tLoop, x: 190, y: 1180 });
add({ id: 'fig_woman', a: T.s08 + .35, b: tLoop, x: 890, y: 1185 });
add({ id: 'k_20', a: wt('s08', 'adduunka') - .1, b: tLoop, x: 760, y: 760, r: 4, inn: 'pop' });
add({ id: 'k_33', a: wt('s08', 'soomaalidu') - .05, b: tLoop, x: 320, y: 780, r: -4, inn: 'pop' });
source('x_fao2', T.s08 + .4, tLoop);

// loop: the hook's pieces come back to the same places
hookSet(tLoop, DUR + 1, DUR + 1, 'slide');

// ---------- pose and drawing ----------
const DIN = { slide: .38, drop: .4, slap: .26, pop: .3, grow: .3, rise: .5, set: 0 }, DOUT = { swipe: .32, fall: .45, none: 0 };
function pose(p, t) {
  const tq = TW(t), out = p.out === 'none' ? 0 : DOUT[p.out];
  if (tq < p.a || tq >= p.b + out) return null;
  let x = p.x || 0, y = p.y || 0, r = p.r + (p.spin ? 8 * Math.sin(2 * Math.PI * t / DUR) : 0), s = p.sc || 1, al = 1;
  if (p.par) { const pp = pose(p.par, t); if (!pp) return null; const a = p.anc ? AN[p.par.id][p.anc] : [0, 0], lx = a[0] + p.dx, ly = a[1] + p.dy, cr = Math.cos(pp.r * Math.PI / 180), sr = Math.sin(pp.r * Math.PI / 180);
    x = pp.x + (lx * cr - ly * sr) * pp.s; y = pp.y + (lx * sr + ly * cr) * pp.s; r += pp.r; al = pp.al; s = pp.s * (p.sc || 1); }
  const e = DIN[p.inn] ? cl((tq - p.a) / DIN[p.inn]) : 1;
  if (p.inn === 'slide') { x += (1 - eo(e)) * 1250; r += (1 - e) * 6; }
  else if (p.inn === 'drop') y -= (1 - eo(e)) * 1400;
  else if (p.inn === 'slap') { s *= 1 + .35 * (1 - eo(e)); al *= cl(e * 3); r += (1 - e) * -5; }
  else if (p.inn === 'pop' || p.inn === 'grow') { s *= p.inn === 'pop' ? Math.max(.01, back(e)) : Math.max(.01, eo(e)); }
  else if (p.inn === 'rise') { y += (1 - eo(e)) * 120; al *= e; }
  if (p.beat) { const ph = (t * 1.25) % 1; s *= 1 + .08 * Math.exp(-ph * 9) + .05 * Math.exp(-Math.max(0, ph - .22) * 9) * (ph > .22); }
  if (p.flow) x += (TW(t) * 160) % 120;
  if (p.swim) { const [A, k, ph0] = p.swim, w = 2 * Math.PI * k * TW(t) / DUR + ph0; x += A * Math.sin(w); y += A * .25 * Math.sin(2 * w); r += 6 * Math.cos(w); }
  if (p.blow != null) { const d = ((TW(t) * 1.4 + p.blow) % 1) * 46, rr = (p.r || 0) * Math.PI / 180; x -= Math.cos(rr) * d; y -= Math.sin(rr) * d; }
  if (p.up != null) { const u = (TW(t) * .45 + p.up) % 1; y -= u * 260; al *= Math.min(1, (1 - u) * 3); }
  if (p.walk) { y += -Math.abs(Math.sin(TW(t) * 6)) * 10; r += Math.sin(TW(t) * 6) * 3; }
  if (p.grow) s *= lerp(1, p.grow[2], eio(inv(tq, p.grow[0], p.grow[1])));
  if (p.path) { const [k0, k1] = p.path, u = eio(inv(tq, k0[0], k1[0])); x += lerp(k0[1], k1[1], u); y += lerp(k0[2], k1[2], u); if (p.fade) al *= 1 - u; }
  if (tq >= p.b) { const u = cl((tq - p.b) / out); if (p.out === 'swipe') { x -= eio(u) * 1350; r -= u * 4; } else if (p.out === 'fall') { y += u * u * 1600; r += u * 35; al *= 1 - u * .3; } }
  if (!p.par) { const k = Math.floor(tq * 12); r += (hash(p.z * 31 + k) - .5) * .5; } // the cut-paper boil, on twos
  return { x, y, r, s, al };
}
function rain(x, y, t, a) { // short blue marker strokes falling from a cloud, on twos
  const tq = TW(t); g.save(); g.globalAlpha = a; g.strokeStyle = BLUE; g.lineWidth = 6; g.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const ph = (tq * 1.6 + hash(i) ) % 1, xx = x - 110 + i * 27 + hash(i + 9) * 10, yy = y + 60 + ph * 200; g.globalAlpha = a * (1 - ph * .7); g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx - 9, yy + 30); g.stroke(); }
  g.restore();
}
function drawPiece(p, t) {
  const q = pose(p, t); if (!q) return; const I = IMG[p.id], w = I.width, h = I.height;
  if (p.rain != null && TW(t) >= p.rain) rain(q.x, q.y, t - p.rain, cl((TW(t) - p.rain) * 3));
  g.save(); g.globalAlpha = q.al; g.translate(q.x, q.y); g.rotate(q.r * Math.PI / 180); g.scale(q.s, q.s);
  g.shadowColor = 'rgba(50,40,30,.34)'; g.shadowBlur = p.id.startsWith('p_') ? 22 : 12; g.shadowOffsetX = 5; g.shadowOffsetY = p.id.startsWith('p_') ? 14 : 8;
  g.drawImage(I, -w / 2, -h / 2);
  if (p.coast) { // the coastline drawn in gold along the real coast, Djibouti → Raas Caseyr → Kenya
    const n = PC._coast, u = eio(inv(TW(t), p.coast[0], p.coast[1])), m = Math.floor((n - 1) * u); g.shadowColor = 'transparent';
    if (m >= 1) { const A = AN[p.id]; g.lineCap = 'round'; g.lineJoin = 'round';
      for (const [col, lw] of [['rgba(24,24,28,.55)', 17], [GOLD, 10]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(...A.c0); for (let i = 1; i <= m; i++) g.lineTo(...A['c' + i]); g.stroke(); }
      if (u < 1) { g.fillStyle = GOLD; g.beginPath(); g.arc(...A['c' + m], 14, 0, 2 * Math.PI); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 3; g.stroke(); } } }
  if (p.meter) { // the gold Fiitamiin D level, on twos
    const [k0, k1] = p.meter, lv = lerp(k0[1], k1[1], eio(inv(TW(t), k0[0], k1[0]))); g.shadowColor = 'transparent';
    g.save(); g.beginPath(); g.roundRect(-50, -190, 100, 380, 50); g.clip(); g.fillStyle = GOLD; g.fillRect(-50, 190 - 380 * lv, 100, 380 * lv);
    g.fillStyle = 'rgba(24,24,28,.85)'; g.font = '900 64px Mont'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('D', 0, 120); g.restore(); }
  g.restore();
}

// ---------- captions (the owner's field-notes cards, unchanged) ----------
const KEYW = /^(kalluunka|kalluun|xeebta|3,333|afrika|xagaaga|dabaylo|koonfur-galbeed|kulul|qabow|nafaqo|nafaqadaas|dhir|tuunada|biyo-kor-u-soo-bixidda|xoogga|yaab|yar)$/i;
const PHR = [];
for (const [si, sc] of SC.entries()) {
  let cur = [];
  for (const x of WORDS[sc.id]) {
    const w = x.w.replace(/[‘’']/g, ''); cur.push({ w, t: V[sc.id] + x.t0, key: KEYW.test(w.replace(/[^\p{L}\p{N}–.]/gu, '').replace(/\.$/, '')) });
    if (/[.,:;!?…]$/.test(w) || cur.length >= 4) { PHR.push({ sec: si + 1, ws: cur }); cur = []; }
  }
  if (cur.length) PHR.push({ sec: si + 1, ws: cur });
}
PHR.forEach((p) => { p.a = p.ws[0].t - .08; });
PHR.forEach((p, i) => { const nx = PHR[i + 1]; const sc = SC[p.sec - 1]; p.b = Math.min(nx ? nx.a : 1e9, sc.v + sc.vd + .3, DUR - .12); });
function hiStroke(x, y, w, h, p, seed) {
  if (p <= 0) return; const ww = w * eo(cl(p));
  g.save(); g.fillStyle = 'rgba(255,210,63,.88)'; g.beginPath();
  const j = (k) => Math.sin(seed * 12.9 + k * 7.1) * 4;
  g.moveTo(x - 6, y - h / 2 + j(1)); g.lineTo(x + ww + 4, y - h / 2 + 3 + j(2)); g.lineTo(x + ww + 8, y + h / 2 + j(3)); g.lineTo(x - 8, y + h / 2 - 2 + j(4)); g.closePath(); g.fill(); g.restore();
}
function captions(t) {
  const P_ = PHR.find((p) => t >= p.a && t < p.b); if (!P_) return;
  const lt = t - P_.a, inP = eo(inv(lt, 0, .18)), outP = 1 - inv(t, P_.b - .1, P_.b);
  if (outP <= 0) return;
  const fontOf = (w, fs) => (w.key ? `900 ${fs * .86}px Play` : `800 ${fs}px Play`);
  const disp = (w) => (w.key ? w.w.toUpperCase() : w.w);
  let fs = 88; const meas = () => P_.ws.reduce((a, w) => { g.font = fontOf(w, fs); if (w.key) g.letterSpacing = '3px'; const m = g.measureText(disp(w)).width; g.letterSpacing = '0px'; return a + m; }, 0) + (P_.ws.length - 1) * fs * .32;
  while (meas() > 860 && fs > 48) fs -= 2;
  const tw = meas(), cw = tw + 120, ch = fs * 1.7, cx = W / 2, cy = 1720;
  g.save(); g.globalAlpha = outP; g.translate(cx, cy + (1 - inP) * 40); g.rotate(-.012 + .006 * Math.sin(P_.a * 3)); g.scale(.94 + .06 * inP, .94 + .06 * inP);
  g.shadowColor = 'rgba(50,40,30,.45)'; g.shadowBlur = 24; g.shadowOffsetY = 10; g.fillStyle = '#f4efe2'; g.fillRect(-cw / 2, -ch / 2, cw, ch); g.shadowColor = 'transparent';
  g.fillStyle = BLUE; g.fillRect(-cw / 2, -ch / 2, 10, ch);
  g.strokeStyle = 'rgba(214,64,69,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-cw / 2 + 44, -ch / 2); g.lineTo(-cw / 2 + 44, ch / 2); g.stroke();
  g.fillStyle = 'rgba(17,17,17,.55)'; g.font = '500 22px Mono'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('§' + P_.sec, -cw / 2 + 27, -ch / 2 + 24);
  let x = -tw / 2 + 22; const y = 4;
  P_.ws.forEach((w, i) => {
    g.font = fontOf(w, fs); if (w.key) g.letterSpacing = '3px'; const wd = g.measureText(disp(w)).width;
    const said = t >= w.t, cur = said && (i === P_.ws.length - 1 || t < P_.ws[i + 1].t);
    if (cur) hiStroke(x, y, wd, fs * .8, inv(t, w.t, w.t + .14), i + P_.a);
    g.fillStyle = w.key ? (said ? '#1d4f9c' : 'rgba(30,70,140,.4)') : (said ? '#111' : 'rgba(17,17,17,.32)');
    g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(disp(w), x, y + 2);
    if (w.key) { const up = inv(t, w.t, w.t + .3); if (up > 0) { g.strokeStyle = '#1d4f9c'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y + fs * .42); g.quadraticCurveTo(x + wd * up / 2, y + fs * .42 + 5, x + wd * up, y + fs * .4); g.stroke(); } }
    g.letterSpacing = '0px'; x += wd + fs * .32;
  });
  g.restore();
}

// ---------- tag + watermark ----------
function brand() {
  g.save(); g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = '800 30px Mont'; const tw = g.measureText(TAG).width + 28;
  g.shadowColor = 'rgba(50,40,30,.3)'; g.shadowBlur = 8; g.shadowOffsetY = 4; g.fillStyle = BLUE; g.fillRect(W - 50 - tw, 60, tw, 48); g.shadowColor = 'transparent';
  g.fillStyle = '#fff'; g.fillText(TAG, W - 64, 86);
  g.globalAlpha = .8; if (window.drawIcon) window.drawIcon(g, W - 168, 142, 26, { shadow: false });
  g.font = '800 18px Mont'; g.letterSpacing = '4px'; g.fillStyle = '#111'; g.fillText('FAHAAN', W - 50, 144); g.restore();
}

// ---------- frame ----------
window.render = function (t) {
  window._t = t; g.drawImage(IMG.page, 0, 0);
  for (const p of P) drawPiece(p, t);
  captions(t); brand();
};

// ---------- sound events ----------
const EV = [];
for (const s of SC) EV.push({ t: s.v, type: 'voice', id: s.id });
EV.push({ t: 0, type: 'clink' });
for (const tc of CUTS) EV.push({ t: Math.max(0, tc - .1), type: 'swipe', gain: .9 });
for (const p of P) {
  if (p.a < 0 || p.a > DUR) continue;
  if (['p_sard', 'p_sard_s', 'p_tuna', 'p_plank'].includes(p.id)) EV.push({ t: p.a + .05, type: 'splash', gain: .5 });
  if (p.id.startsWith('p_') || p.id.startsWith('fig_') || p.id === 'sh_section' || p.id === 'sh_plate') EV.push({ t: p.a + .05, type: 'paper', gain: .8 });
  else if (p.id.startsWith('k_')) EV.push({ t: p.a + .08, type: 'thump', gain: 1 });
  else if (p.id.startsWith('tape')) EV.push({ t: p.a, type: 'tear', dur: .35, gain: .5 });
  else if (p.id.startsWith('l_') || p.id === 'sh_fish_s') EV.push({ t: p.a + .02, type: 'click', gain: .5 });
  else if (p.id === 'sh_up') EV.push({ t: p.a, type: 'whoosh', dur: .6, gain: .3 });
}
EV.push({ t: 0, type: 'sea', dur: T.s03, gain: .55 });
EV.push({ t: tCoast0 - .1, type: 'scrape', dur: tKm + .4 - tCoast0, gain: .18 });
EV.push({ t: tWind - .1, type: 'wind', dur: T.s05 - tWind + .2, gain: .6 });
EV.push({ t: tCold - .1, type: 'deep', dur: 1.6, gain: .5 });
EV.push({ t: tLoop, type: 'sea', dur: DUR - tLoop, gain: .45 });
for (const e of EV) { if (e.dur) e.dur = Math.round(e.dur * 10) / 10; e.t = Math.round(e.t * 1000) / 1000; }
EV.sort((a, b) => a.t - b.t);
window.EV = EV;
window.TEXTS = [];

const load = (src) => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error('missing ' + src)); i.src = src; });
const ids = [...new Set(P.map((p) => p.id))];
Promise.all([document.fonts.load('900 64px Mont'), document.fonts.load('800 44px Play'), document.fonts.load('500 22px Mono')])
  .then(() => Promise.all([load('pieces/page.jpg').then((i) => (IMG.page = i)), ...ids.map((id) => load('pieces/' + id + '.png').then((i) => (IMG[id] = i)))]))
  .then(() => { window.READY = true; });
