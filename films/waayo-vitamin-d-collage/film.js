// Waayo? · Fiitamiin D — "Fahaan collage": the whole film is one dotted paper page. Pieces (pieces/*.png, baked by pieces.py)
// slide, drop and pop onto it on twos (12 steps a second) like cut paper; real satellite maps and colour photos are the
// evidence; every label is a white typed paper slip; numbers are bold stickers; titles are one blue paper strip.
const W = 1080, H = 1920, BLUE = '#4189DD', RED = '#D64045', GOLD = '#FFD23F';
const c = document.getElementById('c'), g = c.getContext('2d');
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const inv = (t, a, b) => cl((t - a) / (b - a)), eo = (x) => 1 - Math.pow(1 - x, 3), eio = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const s = 1.7; x -= 1; return x * x * ((s + 1) * x + s) + 1; };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TAG = 'WAAYO #01';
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

// 0 · hook: Somalia has plenty of sun (0 – s02). The same pieces close the film, so the loop is seamless.
const HORN = [21, -168];
const hookSet = (a, b, inn) => {
  title('t_vitd', a, b, { inn });
  slip('s_hook', a, b, { inn });
  const e = add({ id: 'p_earth', a, b, x: 420, y: 960, r: -3, inn });
  add({ id: 'p_sun', a, b, x: 840, y: 700, r: 0, inn, spin: true });
  add({ id: 'tape0', a, b, x: 330, y: 680, r: -14, inn });
  add({ id: 'l_som', a, b, par: e, anc: null, dx: HORN[0] + 30, dy: HORN[1] - 70, r: -3, inn, out: 'none' });
  source('x_apollo', a, b, { inn });
};
hookSet(-1, T.s02 - .05, 'set');

// 1 · why do Somalis abroad lack vitamin D? (s02)
title('t_qurbaha', T.s02 - .05, T.s03);
slip('s_q', T.s02, T.s03);
const w1 = add({ id: 'p_world', a: T.s02 + .05, b: T.s03, x: 540, y: 800, r: -1.5 });
lab('l_som', w1, 'som', T.s02 + .4, T.s03, { dx: -90, dy: -10 });
const tQ = wt('s02', 'qurbaha');
lab('l_uk', w1, 'uk', tQ - .1, T.s03, { dx: -10, dy: -30 });
lab('l_no', w1, 'no', tQ + .05, T.s03, { dx: 40, dy: -40 });
lab('l_ca', w1, 'ca', tQ + .2, T.s03);
const tS1 = wt('s02', 'soomaalida');
add({ id: 'fig_som1', a: tS1 - .05, b: T.s03, x: 200, y: 1340, inn: 'slide' });
add({ id: 'fig_som3', a: tS1 + .05, b: T.s03, x: 380, y: 1330, inn: 'slide' });
add({ id: 'fig_som2', a: tS1 + .15, b: T.s03, x: 560, y: 1325, inn: 'slide' });
add({ id: 'k_q', a: wt('s02', 'yaraanta') - .1, b: T.s03, x: 850, y: 1320, r: 4, inn: 'pop' });
source('x_eox', T.s02 + .3, T.s03, { y: SRC_Y - 1000 + 1000 });

// 2 · sun on the skin makes vitamin D, which strengthens bones and muscles (s03)
title('t_maqaar', T.s03, T.s04);
slip('s_skin', T.s03, T.s04);
const tHit = wt('s03', 'dhacdo'), tMake = wt('s03', 'sameeyaa'), tStr = wt('s03', 'xoojiyaa');
add({ id: 'p_sun_s', a: T.s03 + .1, b: T.s04, x: 800, y: 620, spin: true });
lab('l_sun', null, null, T.s03 + .3, T.s04, { x: 800, y: 760, r: 2 });
const sk = add({ id: 'sh_skin', a: wt('s03', 'maqaarka') - .1, b: tStr - .1, x: 455, y: 1120, r: -.5 });
lab('l_skin', sk, null, wt('s03', 'maqaarka'), tStr - .1, { dx: -260, dy: -10 });
[[290, 14], [450, 18], [610, 22]].forEach(([x, rr], i) => add({ id: 'sh_ray', a: tHit - .15 + i * .1, b: tStr - .1, x, y: 820, r: rr, inn: 'drop' }));
const MX = 975, MY = 1100;
[[260, 1050], [430, 1070], [600, 1040]].forEach(([x, y], i) => add({ id: 'sh_d', a: tMake + i * .12, b: tMake + 1.3 + i * .12, x, y, inn: 'pop', out: 'none',
  path: [[tMake + .5 + i * .12, 0, 0], [tMake + 1.25 + i * .12, MX - x, MY + 120 - y]] }));
const m1 = add({ id: 'sh_meter', a: T.s03 + .2, b: T.s04, x: MX, y: MY, inn: 'slide', meter: [[tMake + .9, 0], [tMake + 1.8, .75]] });
lab('l_d', m1, null, tMake + .2, T.s04, { dx: -110, dy: -260, r: -2 });
add({ id: 'sh_bone', a: tStr - .05, b: T.s04, x: 450, y: 1000, r: -6, inn: 'slide' });
add({ id: 'sh_muscle', a: tStr + .1, b: T.s04, x: 440, y: 1260, r: 4, inn: 'slide' });
lab('l_bone', null, null, wt('s03', 'lafaha') - .05, T.s04, { x: 330, y: 900 });
lab('l_muscle', null, null, wt('s03', 'murqaha') - .05, T.s04, { x: 560, y: 1380 });
source('x_sdo', T.s03 + .3, T.s04);

// 3 · darker skin needs more sun for the same amount (s04)
title('t_madow', T.s04, T.s05);
slip('s_madow', T.s04, T.s05);
add({ id: 'p_sun_s', a: T.s04 + .05, b: T.s05, x: 540, y: 640, spin: true });
add({ id: 'fig_light', a: T.s04 + .1, b: T.s05, x: 240, y: 1090 });
add({ id: 'fig_dark', a: T.s04 + .2, b: T.s05, x: 680, y: 1090 });
const tMd = wt('s04', 'madow'), tBd = wt('s04', 'badan');
add({ id: 'sh_meter', a: T.s04 + .3, b: T.s05, x: 440, y: 1090, sc: .8, inn: 'pop', meter: [[T.s04 + .6, 0], [T.s04 + 1.6, .8]] });
add({ id: 'sh_meter', a: T.s04 + .4, b: T.s05, x: 890, y: 1090, sc: .8, inn: 'pop', meter: [[T.s04 + .6, 0], [T.s05 - .3, .8]] });
lab('l_fast', null, null, T.s04 + 1.5, T.s05, { x: 330, y: 1390, r: -2 });
lab('l_slow', null, null, tBd - .1, T.s05, { x: 780, y: 1390, r: 2 });
source('x_nih', T.s04 + .3, T.s05);

// 4 · weak sun in the UK, Norway and Canada, especially in winter (s05)
title('t_daciif', T.s05, T.s06);
slip('s_daciif', T.s05, T.s06);
const w2 = add({ id: 'p_world', a: T.s05 + .05, b: T.s06, x: 540, y: 790, r: 1 });
lab('sh_lat', w2, 'lat50', T.s05 + .5, T.s06, { dx: -AN.p_world.lat50[0], r: 0, inn: 'set' });
lab('l_50', w2, 'lat50', T.s05 + .55, T.s06, { dx: -AN.p_world.lat50[0] - 40, dy: 40, r: -2 });
lab('l_uk', w2, 'uk', wt('s05', 'uk') - .05, T.s06, { dx: -10, dy: -30 });
lab('l_no', w2, 'no', wt('s05', 'norway') - .05, T.s06, { dx: 40, dy: -40 });
lab('l_ca', w2, 'ca', wt('s05', 'canada') - .05, T.s06);
const tWk = wt('s05', 'daciif'), tCold = wt('s05', 'qabowga');
add({ id: 'p_sun_s', a: T.s05 + .2, b: T.s06, x: 820, y: 1260, spin: true, grow: [tWk, tWk + .5, .55] });
add({ id: 'sh_cloud0', a: tWk + .1, b: T.s06, x: 700, y: 1240, inn: 'slide' });
add({ id: 'sh_cloud1', a: tWk + .25, b: T.s06, x: 900, y: 1330, inn: 'slide' });
[[150, 1150], [560, 1180], [980, 1100], [430, 1400], [700, 1450]].forEach(([x, y], i) => add({ id: 'sh_flake', a: tCold - .1 + i * .07, b: T.s06, x, y, r: i * 17, inn: 'drop' }));
add({ id: 'k_oktmar', a: tCold + .1, b: T.s06, x: 390, y: 1310, r: -3, inn: 'pop' });
source('x_nhs', T.s05 + .4, T.s06);

// 5 · covering clothes and staying indoors (s06)
title('t_dhar', T.s06, T.s07);
slip('s_dhar', T.s06, T.s07);
const tIn = wt('s06', 'gudaha');
add({ id: 'p_sun_s', a: T.s06 + .05, b: T.s07, x: 860, y: 620, spin: true });
const cv = add({ id: 'fig_covered', a: T.s06 + .1, b: T.s07, x: 300, y: 1110 });
[[230, -8], [330, -4]].forEach(([x, rr], i) => add({ id: 'sh_ray', a: T.s06 + .5 + i * .1, b: T.s07, x, y: 720, r: rr, inn: 'drop' }));
lab('l_cloth', cv, null, wt('s06', 'dharka'), T.s07, { dx: 0, dy: 310, r: -2 });
add({ id: 'sh_house', a: tIn - .1, b: T.s07, x: 760, y: 1080, inn: 'drop' });
lab('l_in', null, null, tIn + .2, T.s07, { x: 760, y: 1380, r: 2 });
add({ id: 'sh_cloud2', a: tIn + .3, b: T.s07, x: 840, y: 700, inn: 'slide' });

// 6 · signs: tiredness, bone and muscle pain, soft bones in children (s07)
title('t_calaamad', T.s07, T.s08);
slip('s_calaamad', T.s07, T.s08);
const tT = wt('s07', 'daal'), tP = wt('s07', 'xanuun'), tC = wt('s07', 'carruurtana');
add({ id: 'sh_battery', a: tT - .1, b: T.s08, x: 300, y: 720, r: -3, inn: 'pop' });
lab('l_tired', null, null, tT + .1, T.s08, { x: 620, y: 700, r: 2 });
add({ id: 'sh_bone_x', a: tP - .1, b: T.s08, x: 640, y: 960, r: 5, inn: 'pop' });
lab('l_pain', null, null, tP + .1, T.s08, { x: 300, y: 980, r: -3 });
add({ id: 'fig_child', a: tC - .05, b: T.s08, x: 330, y: 1270, inn: 'slide' });
lab('l_soft', null, null, wt('s07', 'lafo') - .05, T.s08, { x: 700, y: 1290, r: -2 });
source('x_nih', T.s07 + .3, T.s08);

// 7 · ask your doctor about a blood test and vitamin D tablets, especially in winter (s08)
title('t_xal', T.s08, T.s09);
slip('s_xal', T.s08, T.s09);
const tBl = wt('s08', 'baaritaanka'), tKi = wt('s08', 'kiniinnada'), tW8 = wt('s08', 'qabowga');
lab('l_doc', null, null, T.s08 + .2, T.s09, { x: 300, y: 600, r: -2 });
const bl = add({ id: 'p_blood', a: tBl - .1, b: T.s09, x: 330, y: 1050, r: -3, inn: 'slap' });
add({ id: 'tape1', a: tBl + .1, b: T.s09, x: 250, y: 720, r: -20, inn: 'pop' });
lab('l_blood', bl, null, tBl + .3, T.s09, { dx: 20, dy: 400, r: 2 });
add({ id: 'sh_bottle', a: tKi - .1, b: T.s09, x: 800, y: 900, r: 4, inn: 'drop' });
add({ id: 'sh_capsule', a: tKi + .2, b: T.s09, x: 740, y: 1180, r: -20, inn: 'pop' });
add({ id: 'sh_capsule', a: tKi + .3, b: T.s09, x: 880, y: 1200, r: 25, inn: 'pop' });
lab('l_pills', null, null, tKi + .4, T.s09, { x: 820, y: 1290, r: -2 });
add({ id: 'sh_flake', a: tW8 - .05, b: T.s09, x: 640, y: 1420, r: 10, inn: 'drop' });
lab('l_winter', null, null, tW8, T.s09, { x: 820, y: 1440, r: 2 });
source('x_blood', tBl + .2, T.s09);

// 8 · not medical advice; talk to your doctor (s09 to the loop)
const tLoop2 = DUR - .75;
title('t_talo', T.s09, tLoop2);
slip('s_talo', T.s09, tLoop2);
add({ id: 'fig_som1', a: T.s09 + .1, b: tLoop2, x: 250, y: 1080 });
add({ id: 'fig_som3', a: T.s09 + .2, b: tLoop2, x: 450, y: 1070 });
add({ id: 'fig_som2', a: T.s09 + .3, b: tLoop2, x: 650, y: 1065 });
add({ id: 'sh_meter', a: T.s09 + .3, b: tLoop2, x: 900, y: 1060, inn: 'pop', meter: [[T.s09 + .5, .2], [T.s09 + 1.5, .9]] });
add({ id: 'sh_tick', a: T.s09 + 1.4, b: tLoop2, x: 900, y: 760, inn: 'pop' });

// loop: the hook's opening pieces come back to the same places
hookSet(tLoop2, DUR + 1, 'slide');
const tLoop = tLoop2, CUTS = [T.s02, T.s03, T.s04, T.s05, T.s06, T.s07, T.s08, T.s09, tLoop2];

// ---------- pose and drawing ----------
const DIN = { slide: .38, drop: .4, slap: .26, pop: .3, grow: .3, rise: .5, set: 0 }, DOUT = { swipe: .32, fall: .45, none: 0 };
function pose(p, t) {
  const tq = TW(t), out = p.out === 'none' ? 0 : DOUT[p.out];
  if (tq < p.a || tq >= p.b + out) return null;
  let x = p.x || 0, y = p.y || 0, r = p.r + (p.spin ? 8 * Math.sin(2 * Math.PI * t / DUR) : 0), s = p.sc || 1, al = 1;
  if (p.par) { const pp = pose(p.par, t); if (!pp) return null; const a = p.anc ? AN[p.par.id][p.anc] : [0, 0], lx = a[0] + p.dx, ly = a[1] + p.dy, cr = Math.cos(pp.r * Math.PI / 180), sr = Math.sin(pp.r * Math.PI / 180);
    x = pp.x + (lx * cr - ly * sr) * pp.s; y = pp.y + (lx * sr + ly * cr) * pp.s; r += pp.r; al = pp.al; s = pp.s; }
  const e = DIN[p.inn] ? cl((tq - p.a) / DIN[p.inn]) : 1;
  if (p.inn === 'slide') { x += (1 - eo(e)) * 1250; r += (1 - e) * 6; }
  else if (p.inn === 'drop') y -= (1 - eo(e)) * 1400;
  else if (p.inn === 'slap') { s *= 1 + .35 * (1 - eo(e)); al *= cl(e * 3); r += (1 - e) * -5; }
  else if (p.inn === 'pop' || p.inn === 'grow') { s *= p.inn === 'pop' ? Math.max(.01, back(e)) : Math.max(.01, eo(e)); }
  else if (p.inn === 'rise') { y += (1 - eo(e)) * 120; al *= e; }
  if (p.grow) s *= lerp(1, p.grow[2], eio(inv(tq, p.grow[0], p.grow[1])));
  if (p.path) { const [k0, k1] = p.path, u = eio(inv(tq, k0[0], k1[0])); x += lerp(k0[1], k1[1], u); y += lerp(k0[2], k1[2], u); }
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
  if (p.meter) { // the gold Fiitamiin D level, on twos
    const [k0, k1] = p.meter, lv = lerp(k0[1], k1[1], eio(inv(TW(t), k0[0], k1[0]))); g.shadowColor = 'transparent';
    g.save(); g.beginPath(); g.roundRect(-50, -190, 100, 380, 50); g.clip(); g.fillStyle = GOLD; g.fillRect(-50, 190 - 380 * lv, 100, 380 * lv);
    g.fillStyle = 'rgba(24,24,28,.85)'; g.font = '900 64px Mont'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('D', 0, 120); g.restore(); }
  g.restore();
}

// ---------- captions (the owner's field-notes cards, unchanged) ----------
const KEYW = /^(fiitamiin|d|soomaaliya|soomaalida|qurbaha|uk|norway|canada|qorrax|qorraxdu|qorraxda|qorraxdu|maqaarka|madow|lafaha|murqaha|qabowga|dharka|gudaha|daal|xanuun|lafo|jilicsan|dhakhtarkaaga|baaritaanka|dhiigga|kiniinnada)$/i;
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
  if (p.id.startsWith('p_') || p.id.startsWith('fig_') || p.id === 'sh_house' || p.id === 'sh_skin') EV.push({ t: p.a + .05, type: 'paper', gain: .8 });
  else if (p.id.startsWith('k_')) EV.push({ t: p.a + .08, type: 'thump', gain: 1 });
  else if (p.id.startsWith('tape')) EV.push({ t: p.a, type: 'tear', dur: .35, gain: .5 });
  else if (p.id.startsWith('l_') || p.id === 'sh_d' || p.id === 'sh_capsule') EV.push({ t: p.a + .02, type: p.id === 'sh_d' ? 'pop' : 'click', gain: .5 });
  else if (p.id === 'sh_ray') EV.push({ t: p.a, type: 'whoosh', dur: .4, gain: .3 });
}
EV.push({ t: tMake + .8, type: 'sparkle', dur: 1, gain: .6 }, { t: T.s09 + .5, type: 'sparkle', dur: 1, gain: .5 });
EV.push({ t: tWk - .1, type: 'wind', dur: T.s06 - tWk + .2, gain: .8 }, { t: tLoop, type: 'air', dur: DUR - tLoop, gain: .6 });
for (const e of EV) { if (e.dur) e.dur = Math.round(e.dur * 10) / 10; e.t = Math.round(e.t * 1000) / 1000; }
EV.sort((a, b) => a.t - b.t);
window.EV = EV;
window.TEXTS = [];

const load = (src) => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error('missing ' + src)); i.src = src; });
const ids = [...new Set(P.map((p) => p.id))];
Promise.all([document.fonts.load('900 64px Mont'), document.fonts.load('800 44px Play'), document.fonts.load('500 22px Mono')])
  .then(() => Promise.all([load('pieces/page.jpg').then((i) => (IMG.page = i)), ...ids.map((id) => load('pieces/' + id + '.png').then((i) => (IMG[id] = i)))]))
  .then(() => { window.READY = true; });
