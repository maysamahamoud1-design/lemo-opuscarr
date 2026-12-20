// Waayo #05 · Beeyo — "Fahaan collage": the whole film is one dotted paper page. Pieces (pieces/*.png, baked by pieces.py)
// slide, drop and pop onto it on twos (12 steps a second) like cut paper; real satellite maps and colour photos are the
// evidence; every label is a white typed paper slip; numbers are bold stickers; titles are one blue paper strip.
const W = 1080, H = 1920, BLUE = '#4189DD', RED = '#D64045', GOLD = '#FFD23F';
const c = document.getElementById('c'), g = c.getContext('2d');
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const inv = (t, a, b) => cl((t - a) / (b - a)), eo = (x) => 1 - Math.pow(1 - x, 3), eio = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const s = 1.7; x -= 1; return x * x * ((s + 1) * x + s) + 1; };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TAG = 'WAAYO #05';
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
// 0 · hook: the frankincense tree on its mountain, a resin tear glinting. The same pieces close the film (seamless loop).
const hookSet = (a, b, bG, inn) => {
  title('t_beeyo', a, b, { inn });
  slip('s_hook', a, b, { inn });
  const tr = add({ id: 'p_tree', a, b: bG, x: 540, y: 1000, r: -1.5, inn });
  add({ id: 'sh_drop', a, b: bG, par: tr, anc: null, dx: 40, dy: 60, r: 0, inn, out: 'none' });
  add({ id: 'tape1', a, b: bG, par: tr, anc: null, dx: -200, dy: -410, r: -32, inn, out: 'none' });
  return tr;
};
hookSet(-1, T.s03, T.s03, 'set');
source('x_tree', -1, T.s03, { inn: 'set' });

// 1 · it was once worth as much as gold (s02)
const tD = wt('s02', 'dahab.');
add({ id: 'sh_coin', a: tD - .15, b: T.s03, x: 800, y: 700, r: 8, inn: 'drop' });
add({ id: 'k_gold', a: tD + .15, b: T.s03, x: 380, y: 1330, r: -4, inn: 'pop' });
add({ id: 'k_q', a: wt('s02', 'waayo?') - .05, b: T.s03, x: 860, y: 1230, r: 6, inn: 'pop' });

// 2 · cut the trunk, the sap runs and dries: that is beeyo (s03)
title('t_tree', T.s03, T.s04);
slip('s_tree', T.s03, T.s04);
const tr3 = add({ id: 'p_tree_s', a: T.s03 + .05, b: T.s04, x: 300, y: 930, r: -2 });
source('x_tree', T.s03, T.s04);
const tJ = wt('s03', 'jaro,'), tS = wt('s03', 'dheecaan'), tT = wt('s03', 'taasi');
add({ id: 'sh_knife', a: tJ - .25, b: T.s04, x: 600, y: 860, r: -14, inn: 'slide', path: [[tJ, 0, 0], [tJ + .45, -110, 18]] });
lab('l_cut', null, null, tJ, T.s04, { x: 760, y: 760, r: 3 });
[[60, 0], [90, 90], [40, 170]].forEach(([dx, dy], i) => add({ id: 'sh_drop', a: tS + i * .3, b: T.s04, par: tr3, anc: null, dx: dx - 30, dy: dy - 60, r: 0, inn: 'pop', out: 'none' }));
lab('l_sap', null, null, tS + .1, T.s04, { x: 660, y: 985, r: -2 });
add({ id: 'p_resin', a: tT - .12, b: T.s04, x: 770, y: 1270, r: 4, sc: .9, inn: 'slap' });
add({ id: 'tape2', a: tT, b: T.s04, x: 940, y: 1070, r: 35, inn: 'pop' });
lab('l_resin', null, null, tT + .2, T.s04, { x: 800, y: 1470, r: 2 });
source('x_resin', tT, T.s04, { y: SRC_Y + 52 });

// 3 · dry rocky ground, the northern mountains, where nothing else grows (s04)
title('t_north', T.s04, T.s05);
slip('s_north', T.s04, T.s05);
const mp = add({ id: 'p_north', a: T.s04 + .05, b: T.s05, x: 540, y: 900, r: -1, sc: 1.08 });
source('x_eox', T.s04, T.s05);
const tB = wt('s04', 'buuraha'), tSo = wt('s04', 'soomaaliya,');
for (let i = 0; i < 7; i++) add({ id: 'sh_treei', a: tB + (tSo + .4 - tB) * i / 6, b: T.s05, par: mp, anc: 't' + i, dx: 0, dy: -40, r: 0, sc: .5, inn: 'pop', out: 'none' });
lab('l_erig', mp, 'erig', wt('s04', 'waqooyiga') , T.s05, { dx: -60, dy: 70 });
lab('l_bos', mp, 'bos', wt('s04', 'waqooyiga') + .2, T.s05, { dx: 0, dy: -70 });
lab('l_dry', null, null, wt('s04', 'dalagyo') - .05, T.s05, { x: 540, y: 1270, r: -2 });

// 4 · two kinds: beeyo and meydi, "the king of frankincense", only in Somalia (s05)
title('t_two', T.s05, T.s06);
slip('s_two', T.s05, T.s06);
add({ id: 'k_beeyo', a: wt('s05', 'beeyo') - .08, b: T.s06, x: 290, y: 690, r: -4, inn: 'pop' });
add({ id: 'p_leaf', a: wt('s05', 'beeyo'), b: T.s06, x: 290, y: 1050, r: -3, inn: 'slap' });
source('x_leaf', wt('s05', 'beeyo'), T.s06);
const km = add({ id: 'k_meydi', a: wt('s05', 'meydi.') - .08, b: T.s06, x: 790, y: 760, r: 4, inn: 'pop' });
add({ id: 'sh_crown', a: wt('s05', "'boqorka") - .05, b: T.s06, par: km, anc: null, dx: 0, dy: -165, r: -4, inn: 'drop', out: 'none' });
lab('l_king', null, null, wt('s05', "'boqorka"), T.s06, { x: 790, y: 950, r: 2 });
lab('l_only', null, null, wt('s05', 'keliya.') - .1, T.s06, { x: 760, y: 1310, r: -2 });

// 5 · traded for thousands of years: ancient Egypt fetched it from the Land of Punt (s06)
title('t_punt', T.s06, T.s07);
slip('s_punt', T.s06, T.s07);
const pm = add({ id: 'p_map', a: T.s06 + .05, b: T.s07, x: 540, y: 990, r: 1 });
source('x_eox', T.s06, T.s07);
add({ id: 'k_3500', a: wt('s06', 'kumanaan') + .1, b: T.s07, x: 820, y: 720, r: 4, inn: 'pop' });
const tM = wt('s06', 'masaaridii'), tP = wt('s06', "'dhulka");
lab('l_egypt', pm, 'egypt', tM, T.s07, { dy: -10 });
lab('l_punt', pm, 'punt', tP + .1, T.s07, { dy: 60 });
lab('l_red', pm, 'red', wt('s06', 'keeni') , T.s07, { dx: 70, r: 60 });
pm.route = [wt('s06', 'beeyo'), wt('s06', 'jireen') + .5];
add({ id: 'p_punt', a: wt('s06', 'taariikhyahanno') - .1, b: T.s07, x: 290, y: 1230, r: -4, sc: .78, inn: 'slap' });
source('x_punt', wt('s06', 'taariikhyahanno'), T.s07, { y: SRC_Y + 52 });

// 6 · today: incense, perfume, traditional medicine, all over the world (s07)
title('t_today', T.s07, T.s08);
slip('s_today', T.s07, T.s08);
const tU = wt('s07', 'uunsiga,'), tC = wt('s07', 'cadarka'), tDw = wt('s07', 'daawooyinka');
const bn = add({ id: 'sh_burner', a: tU - .15, b: T.s08, x: 230, y: 1080, r: -2, inn: 'drop' });
[-50, 0, 50].forEach((dx, i) => add({ id: 'sh_smoke', a: tU, b: T.s08, par: bn, anc: null, dx, dy: -190, r: 0, inn: 'set', out: 'none', up: i / 3 }));
lab('l_uunsi', null, null, tU + .1, T.s08, { x: 230, y: 1300, r: -3 });
add({ id: 'sh_perfume', a: tC - .15, b: T.s08, x: 540, y: 1080, r: 3, inn: 'drop' });
lab('l_cadar', null, null, tC + .1, T.s08, { x: 515, y: 1300, r: 2 });
add({ id: 'sh_jar', a: tDw - .15, b: T.s08, x: 850, y: 1080, r: -3, inn: 'drop' });
lab('l_daawo', null, null, tDw + .1, T.s08, { x: 850, y: 1305, r: -2 });
add({ id: 'p_resin', a: wt('s07', 'adduunka') - .1, b: T.s08, x: 540, y: 760, r: -3, sc: .55, inn: 'slap' });

// 7 · danger: cut too hard and the tree needs years to heal (s08). On screen only the verified fact: no young trees.
title('t_risk', T.s08, T.s09);
slip('s_risk', T.s08, T.s09);
const tr8 = add({ id: 'p_tree_s', a: T.s08 + .05, b: T.s09, x: 320, y: 960, r: 2 });
source('x_tree', T.s08, T.s09);
const tX = wt('s08', 'jaro,');
[[-20, -90, -28], [20, 0, -22], [-10, 90, -32]].forEach(([dx, dy, r], i) => add({ id: 'sh_slash', a: tX + i * .12, b: T.s09, par: tr8, anc: null, dx, dy, r, inn: 'grow', out: 'none' }));
add({ id: 'k_half', a: wt('s08', 'khatar') - .05, b: T.s09, x: 800, y: 760, r: 4, inn: 'pop' });
lab('l_young', null, null, wt('s08', 'khatar') + .3, T.s09, { x: 800, y: 950, r: -2 });
source('x_ng', wt('s08', 'khatar'), T.s09, { y: SRC_Y + 52 });
add({ id: 'sh_knife', a: wt('s08', 'xad-dhaaf') - .2, b: T.s09, x: 760, y: 1200, r: 12, inn: 'slide' });

// 8 · our gold: will we protect it? (s09) → the hook again (seamless loop)
const tLoop = DUR - .75, CUTS = [T.s03, T.s04, T.s05, T.s06, T.s07, T.s08, T.s09, tLoop];
title('t_gold', T.s09, tLoop);
slip('s_gold', T.s09, tLoop);
add({ id: 'sh_coin', a: T.s09 + .1, b: tLoop, x: 540, y: 760, r: -6, inn: 'drop' });
add({ id: 'fig_woman', a: T.s09 + .15, b: tLoop, x: 380, y: 1150 });
add({ id: 'fig_man', a: T.s09 + .25, b: tLoop, x: 700, y: 1150 });

// the loop: the hook pieces slide back in; the next play starts on exactly this frame
hookSet(tLoop, DUR + 1, DUR + 1, 'slide');
source('x_tree', tLoop, DUR + 1, { inn: 'slide' });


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
  if (p.route) { // the incense route drawn in gold over the real map: Horn of Africa → Red Sea → Egypt
    const n = PC._route[p.id], u = eio(inv(TW(t), p.route[0], p.route[1])), m = Math.floor((n - 1) * u); g.shadowColor = 'transparent';
    if (m >= 1) { const A = AN[p.id]; g.lineCap = 'round'; g.lineJoin = 'round';
      for (const [col, lw] of [['rgba(24,24,28,.55)', 17], [GOLD, 10]]) { g.strokeStyle = col; g.lineWidth = lw; g.setLineDash([28, 18]); g.beginPath(); g.moveTo(...A.r0); for (let i = 1; i <= m; i++) g.lineTo(...A['r' + i]); g.stroke(); }
      g.setLineDash([]); g.fillStyle = GOLD; g.beginPath(); g.arc(...A['r' + m], 14, 0, 2 * Math.PI); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 3; g.stroke(); } }
  if (p.meter) { // the gold Fiitamiin D level, on twos
    const [k0, k1] = p.meter, lv = lerp(k0[1], k1[1], eio(inv(TW(t), k0[0], k1[0]))); g.shadowColor = 'transparent';
    g.save(); g.beginPath(); g.roundRect(-50, -190, 100, 380, 50); g.clip(); g.fillStyle = GOLD; g.fillRect(-50, 190 - 380 * lv, 100, 380 * lv);
    g.fillStyle = 'rgba(24,24,28,.85)'; g.font = '900 64px Mont'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('D', 0, 120); g.restore(); }
  g.restore();
}

// ---------- captions (the owner's field-notes cards, unchanged) ----------
const KEYW = /^(beeyo|beeyada|dahab|waayo|dheecaan|buuraha|waqooyiga|meydi|meydiga|boqorka|keliya|kumanaan|punt|masaaridii|uunsiga|cadarka|daawooyinka|khatar|xad-dhaaf|toban|dahabkeenna)$/i;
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
  if (p.a < 0 || p.a > DUR - .2) continue;
  if (p.id === 'sh_knife') EV.push({ t: p.a + .3, type: 'scrape', dur: .6, gain: .7 });
  else if (p.id === 'sh_drop') EV.push({ t: p.a + .05, type: 'drip', gain: .7 });
  else if (p.id === 'sh_coin') { EV.push({ t: p.a + .35, type: 'clink', gain: .7 }); if (p.a < 10) EV.push({ t: p.a + .4, type: 'ding', gain: .45 }); }
  else if (p.id === 'sh_burner') EV.push({ t: p.a + .3, type: 'crackle', dur: 2.2, gain: .5 });
  else if (p.id === 'sh_slash') EV.push({ t: p.a, type: 'tear', dur: .3, gain: .45 });
  else if (p.id.startsWith('p_') || p.id.startsWith('fig_') || ['sh_perfume', 'sh_jar', 'sh_crown'].includes(p.id)) EV.push({ t: p.a + .05, type: 'paper', gain: .8 });
  else if (p.id.startsWith('k_')) EV.push({ t: p.a + .08, type: 'thump', gain: 1 });
  else if (p.id.startsWith('tape')) EV.push({ t: p.a, type: 'tear', dur: .35, gain: .5 });
  else if (p.id.startsWith('l_')) EV.push({ t: p.a + .02, type: 'click', gain: .5 });
  else if (p.id === 'sh_treei') EV.push({ t: p.a + .02, type: 'pop', gain: .4 });
  if (p.route) EV.push({ t: p.route[0], type: 'whoosh', dur: p.route[1] - p.route[0], gain: .5 });
}
EV.push({ t: T.s04, type: 'wind', dur: T.s05 - T.s04, gain: .35 });
EV.push({ t: 0, type: 'wind', dur: 2.4, gain: .3 });
EV.push({ t: tLoop + .1, type: 'wind', dur: .65, gain: .25 });
for (const e of EV) { if (e.dur) e.dur = Math.round(e.dur * 10) / 10; e.t = Math.round(e.t * 1000) / 1000; }
EV.sort((a, b) => a.t - b.t);
window.EV = EV;

window.TEXTS = [];

const load = (src) => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error('missing ' + src)); i.src = src; });
const ids = [...new Set(P.map((p) => p.id))];
Promise.all([document.fonts.load('900 64px Mont'), document.fonts.load('800 44px Play'), document.fonts.load('500 22px Mono')])
  .then(() => Promise.all([load('pieces/page.jpg').then((i) => (IMG.page = i)), ...ids.map((id) => load('pieces/' + id + '.png').then((i) => (IMG[id] = i)))]))
  .then(() => { window.READY = true; });
