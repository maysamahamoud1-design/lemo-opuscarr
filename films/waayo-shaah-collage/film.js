// Waayo #04 · Shaah — "Fahaan collage": the whole film is one dotted paper page. Pieces (pieces/*.png, baked by pieces.py)
// slide, drop and pop onto it on twos (12 steps a second) like cut paper; real satellite maps and colour photos are the
// evidence; every label is a white typed paper slip; numbers are bold stickers; titles are one blue paper strip.
const W = 1080, H = 1920, BLUE = '#4189DD', RED = '#D64045', GOLD = '#FFD23F';
const c = document.getElementById('c'), g = c.getContext('2d');
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const inv = (t, a, b) => cl((t - a) / (b - a)), eo = (x) => 1 - Math.pow(1 - x, 3), eio = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const s = 1.7; x -= 1; return x * x * ((s + 1) * x + s) + 1; };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TAG = 'WAAYO #04';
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

// 0 · hook: a paper glass of shaah, steam rising. The same pieces close the film (seamless loop).
const hookSet = (a, b, bG, inn) => {
  title('t_shaah', a, b, { inn });
  slip('s_hook', a, b, { inn });
  const gl = add({ id: 'sh_glass', a, b: bG, x: 540, y: 1040, r: 0, sc: 1.4, inn });
  [-40, 10, 55].forEach((dx, i) => add({ id: 'sh_steam', a, b: bG, par: gl, anc: null, dx, dy: -215, r: 0, inn, out: 'none', up: i / 3 }));
  return gl;
};
hookSet(-1, T.s03, T.s03, 'set');

// 1 · how many spoons of sugar do you put in? (s02): spoons tip into the glass
add({ id: 'k_q', a: wt('s02', 'immisa') - .05, b: T.s03, x: 280, y: 760, r: -6, inn: 'pop' });
['qaado', 'sonkor', 'shubtaa?'].forEach((w, i) => add({ id: 'sh_spoon', a: wt('s02', w) - .1, b: T.s03, x: 700 + i * 30, y: 650 + i * 40, r: 130 + i * 8, sc: .8, inn: 'drop', out: 'fall' }));

// 2 · one spoon of sugar is about 4 g (s03)
title('t_4g', T.s03, T.s04);
slip('s_4g', T.s03, T.s04);
add({ id: 'p_sugar', a: wt('s03', 'sonkor') - .15, b: T.s04, x: 360, y: 860, r: -3, inn: 'slap' });
add({ id: 'tape0', a: wt('s03', 'sonkor') + .05, b: T.s04, x: 200, y: 640, r: -30, inn: 'pop' });
add({ id: 'sh_spoon', a: T.s03 + .05, b: T.s04, x: 640, y: 1220, r: -8, sc: 1.4, inn: 'slide' });
lab('l_spoon', null, null, wt('s03', 'qaado') + .1, T.s04, { x: 600, y: 1370, r: -2 });
add({ id: 'k_4g', a: wt('s03', 'afar') - .05, b: T.s04, x: 800, y: 860, r: 4, inn: 'pop' });
source('x_sugar', T.s03 + .3, T.s04);

// 3 · the NHS: adults no more than 30 g of added sugar a day, about 7 spoons (s04)
title('t_limit', T.s04, T.s05);
slip('s_limit', T.s04, T.s05);
add({ id: 'fig_man', a: wt('s04', 'qofka') - .1, b: T.s05, x: 250, y: 1130, sc: .85 });
add({ id: 'k_30', a: wt('s04', '30') - .1, b: T.s05, x: 780, y: 760, r: 4, inn: 'pop' });
const t7a = wt('s04', 'garaam') + .2, t7b = wt('s04', '7');
for (let i = 0; i < 7; i++) add({ id: 'sh_spoon', a: t7a + (t7b - t7a) * i / 6, b: T.s05, x: 680 + (i % 2) * 40, y: 960 + i * 66, r: (i % 2 ? 4 : -4), sc: .6, inn: 'pop' });
lab('l_7', null, null, t7b + .05, T.s05, { x: 280, y: 1420, r: -3 });
source('x_nhs', T.s04 + .3, T.s05);

// 4 · three glasses a day, three spoons each: 9 spoons, from shaah alone (s05)
title('t_cups', T.s05, T.s06);
slip('s_cups', T.s05, T.s06);
const tS1 = wt('s05', 'saddex', 0), tS2 = wt('s05', 'saddex', 1), tSh = wt('s05', 'shubto');
[220, 540, 860].forEach((x, i) => {
  add({ id: 'sh_glass', a: tS1 + i * .15, b: T.s06, x, y: 1060, r: 0, sc: .62, inn: 'drop' });
  lab('l_cup' + (i + 1), null, null, tS1 + .3 + i * .15, T.s06, { x, y: 1235 });
  for (let j = 0; j < 3; j++) add({ id: 'sh_spoon', a: tS2 + (tSh - tS2 + .3) * (i * 3 + j) / 8, b: T.s06, x: x - 10 + j * 10, y: 780 + j * 45, r: -10 + j * 10, sc: .45, inn: 'pop' });
});
add({ id: 'k_9', a: wt('s05', 'sagaal') - .1, b: T.s06, x: 540, y: 1390, r: -3, inn: 'pop' });
lab('l_only', null, null, wt('s05', 'intaas') - .05, T.s06, { x: 800, y: 640, r: 3 });

// 5 · too much sugar adds weight; sugary drinks raise the risk of type 2 diabetes (s06)
title('t_t2', T.s06, T.s07);
slip('s_t2', T.s06, T.s07);
const tW = wt('s06', 'miisaanka,');
const sc_ = add({ id: 'sh_scale', a: tW - .2, b: T.s07, x: 320, y: 880, r: -2, inn: 'drop' });
add({ id: 'sh_needle', a: tW - .2, b: T.s07, par: sc_, anc: null, dx: 0, dy: -88, r: 0, inn: 'set', out: 'none', turn: [tW, tW + 1.2, -60, 40] });
lab('l_weight', null, null, tW + .1, T.s07, { x: 320, y: 1100, r: -2 });
add({ id: 'sh_can', a: wt('s06', 'cabitaannada') - .1, b: T.s07, x: 790, y: 900, r: 7, inn: 'drop' });
lab('l_drinks', null, null, wt('s06', 'macaanka') - .05, T.s07, { x: 780, y: 1110, r: 2 });
add({ id: 'k_t2', a: wt('s06', 'nooca') - .1, b: T.s07, x: 540, y: 1360, r: -3, inn: 'pop' });
source('x_sacn', T.s06 + .3, T.s07);

// 6a · Minnesota: diabetes in 12% of Somali patients vs 5% of others (s07, to "UK-gana")
const tUK = wt('s07', 'uk-gana,') - .1;
title('t_mn', T.s07, tUK);
slip('s_mn', T.s07, tUK);
const us = add({ id: 'p_mn', a: T.s07 + .05, b: tUK, x: 540, y: 820, r: -1.5 });
lab('l_mn', us, 'mn', wt('s07', 'minnesota:') - .05, tUK, { dy: -40 });
add({ id: 'k_12', a: wt('s07', '12%') - .1, b: tUK, x: 300, y: 1290, r: -4, inn: 'pop' });
add({ id: 'k_5', a: wt('s07', '5%') - .1, b: tUK, x: 780, y: 1300, r: 3, inn: 'pop' });
source('x_mn', T.s07 + .3, tUK);

// 6b · UK: type 2 diabetes 2–4× more likely in Black African people; the risk starts at 25 (s07)
title('t_uk', tUK, T.s08);
slip('s_uk', tUK, T.s08);
const uk = add({ id: 'p_uk', a: tUK + .05, b: T.s08, x: 330, y: 900, r: -2 });
lab('l_uk', uk, 'uk', tUK + .4, T.s08, { dy: 40 });
add({ id: 'fig_woman_s', a: wt('s07', 'afrikaanka') - .1, b: T.s08, x: 720, y: 860 });
add({ id: 'fig_man_s', a: wt('s07', 'afrikaanka'), b: T.s08, x: 890, y: 865 });
add({ id: 'k_24', a: wt('s07', 'laba') - .1, b: T.s08, x: 800, y: 1200, r: 4, inn: 'pop' });
add({ id: 'k_25', a: wt('s07', '25.') - .1, b: T.s08, x: 320, y: 1350, r: -4, inn: 'pop' });
source('x_duk', tUK + .3, T.s08);
source('x_eox', tUK + .4, T.s08, { y: SRC_Y + 52 });

// 7 · diabetes can harm the eyes, kidneys, feet and heart (s08)
title('t_harm', T.s08, T.s09);
slip('s_harm', T.s08, T.s09);
[['sh_eye', 'l_eye', 'indhaha,', 300, 760, 920], ['sh_kidney', 'l_kid', 'kelyaha,', 780, 790, 975], ['sh_foot', 'l_foot', 'cagaha', 300, 1170, 1385], ['sh_heart', 'l_heart', 'wadnaha.', 780, 1160, 1345]]
  .forEach(([id, l, w, x, y, ly], i) => { add({ id, a: wt('s08', w) - .1, b: T.s09, x, y, r: (i % 2 ? 4 : -4), inn: 'pop', beat: id === 'sh_heart' });
    lab(l, null, null, wt('s08', w) + .1, T.s09, { x, y: ly }); });

// 8 · don't quit shaah: one spoon less a week, a small glass, cardamom and cinnamon; check your blood sugar (s09)
title('t_tips', T.s09, T.s10);
slip('s_tips', T.s09, T.s10);
add({ id: 'k_minus', a: wt('s09', 'toddobaad') - .1, b: T.s10, x: 310, y: 740, r: -4, inn: 'pop' });
add({ id: 'sh_glass', a: wt('s09', 'koob') - .1, b: T.s10, x: 790, y: 740, r: 3, sc: .55, inn: 'drop' });
lab('l_small', null, null, wt('s09', 'yar') + .05, T.s10, { x: 790, y: 905, r: 2 });
add({ id: 'p_hayl', a: wt('s09', 'hayl') - .1, b: T.s10, x: 290, y: 1090, r: -3, inn: 'slap' });
lab('l_hayl', null, null, wt('s09', 'hayl') + .1, T.s10, { x: 290, y: 1250, r: -2 });
add({ id: 'p_qorfe', a: wt('s09', 'qorfe') - .1, b: T.s10, x: 780, y: 1080, r: 3, inn: 'slap' });
lab('l_qorfe', null, null, wt('s09', 'qorfe') + .1, T.s10, { x: 790, y: 1235, r: 2 });
add({ id: 'p_gluc', a: wt('s09', 'baar') - .15, b: T.s10, x: 470, y: 1390, r: -2, inn: 'slap' });
lab('l_test', null, null, wt('s09', 'baar') + .1, T.s10, { x: 820, y: 1400, r: 3 });
source('x_spice', wt('s09', 'hayl'), T.s10);
source('x_gluc', wt('s09', 'baar'), T.s10, { y: SRC_Y + 52 });

// 9 · not medical advice; talk to your doctor (s10 to the loop)
const tLoop = DUR - .75, CUTS = [T.s03, T.s04, T.s05, T.s06, T.s07, tUK, T.s08, T.s09, T.s10, tLoop];
title('t_talo', T.s10, tLoop);
slip('s_talo', T.s10, tLoop);
add({ id: 'fig_woman', a: T.s10 + .1, b: tLoop, x: 360, y: 1060 });
add({ id: 'fig_man', a: T.s10 + .2, b: tLoop, x: 680, y: 1060 });
add({ id: 'sh_tick', a: T.s10 + .6, b: tLoop, x: 880, y: 760, inn: 'pop' });

// loop: the glass of shaah comes back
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
  if (p.blow != null) { const d = ((Math.round(DUR * 1.4) * TW(t) / DUR + p.blow) % 1) * 46, rr = (p.r || 0) * Math.PI / 180; x -= Math.cos(rr) * d; y -= Math.sin(rr) * d; }
  if (p.up != null) { const u = (Math.round(DUR * .45) * TW(t) / DUR + p.up) % 1; y -= u * 160; al *= Math.min(1, (1 - u) * 3); }
  if (p.turn) { const [a0, a1, r0, r1] = p.turn; r += lerp(r0, r1, eio(inv(tq, a0, a1))); }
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
const KEYW = /^(shaah|shaaha|qaado|sonkor|sonkorta|afar|garaam|nhs-ka|30|7|saddex|sagaal|miisaanka|cabitaannada|sonkorowga|sonkorowgu|minnesota|12%|5%|25|indhaha|kelyaha|cagaha|wadnaha|hayl|qorfe|joojin|dhakhtarkaaga)$/i;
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
for (const tc of CUTS) EV.push({ t: Math.max(0, tc - .1), type: 'swipe', gain: .9 });
for (const p of P) {
  if (p.a < 0 || p.a > DUR) continue;
  if (p.id === 'sh_spoon' && p.inn === 'drop') { EV.push({ t: p.a + .35, type: 'clink', gain: .7 }); EV.push({ t: p.a + .15, type: 'sugar', dur: .45, gain: .5 }); }
  else if (p.id === 'sh_spoon') EV.push({ t: p.a + .05, type: 'clink', gain: .25 });
  if (p.id.startsWith('p_') || p.id.startsWith('fig_') || p.id === 'sh_scale' || p.id === 'sh_can' || (p.id === 'sh_glass' && p.a > 0)) EV.push({ t: p.a + .05, type: 'paper', gain: .8 });
  else if (p.id === 'k_9') { EV.push({ t: p.a + .08, type: 'thump', gain: 1 }); EV.push({ t: p.a + .12, type: 'ding', gain: .5 }); }
  else if (p.id.startsWith('k_')) EV.push({ t: p.a + .08, type: 'thump', gain: 1 });
  else if (p.id.startsWith('tape')) EV.push({ t: p.a, type: 'tear', dur: .35, gain: .5 });
  else if (p.id.startsWith('l_')) EV.push({ t: p.a + .02, type: 'click', gain: .5 });
}
EV.push({ t: 0, type: 'pour', dur: .8, gain: .45 });
EV.push({ t: tLoop + .3, type: 'pour', dur: .6, gain: .3 });
for (const e of EV) { if (e.dur) e.dur = Math.round(e.dur * 10) / 10; e.t = Math.round(e.t * 1000) / 1000; }
EV.sort((a, b) => a.t - b.t);
window.EV = EV;
window.TEXTS = [];

const load = (src) => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error('missing ' + src)); i.src = src; });
const ids = [...new Set(P.map((p) => p.id))];
Promise.all([document.fonts.load('900 64px Mont'), document.fonts.load('800 44px Play'), document.fonts.load('500 22px Mono')])
  .then(() => Promise.all([load('pieces/page.jpg').then((i) => (IMG.page = i)), ...ids.map((id) => load('pieces/' + id + '.png').then((i) => (IMG[id] = i)))]))
  .then(() => { window.READY = true; });
