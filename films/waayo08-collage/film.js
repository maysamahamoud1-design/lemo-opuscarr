// Waayo #08 · El Niño — "Fahaan collage": the whole film is one dotted paper page. Pieces (pieces/*.png, baked by pieces.py)
// slide, drop and pop onto it on twos (12 steps a second) like cut paper; real satellite maps and colour photos are the
// evidence; every label is a white typed paper slip; numbers are bold stickers; titles are one blue paper strip.
const W = 1080, H = 1920, BLUE = '#4189DD', RED = '#D64045', GOLD = '#FFD23F';
const c = document.getElementById('c'), g = c.getContext('2d');
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const inv = (t, a, b) => cl((t - a) / (b - a)), eo = (x) => 1 - Math.pow(1 - x, 3), eio = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const s = 1.7; x -= 1; return x * x * ((s + 1) * x + s) + 1; };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TW = (t) => Math.floor(t * 12 + 1e-6) / 12; // on twos

// ---------- timing (voice) ----------
const SC = window.SC, WORDS = window.WORDS, DUR = window.DUR;
const T = Object.fromEntries(SC.map((s) => [s.id, s.t])), V = Object.fromEntries(SC.map((s) => [s.id, s.v]));
const norm = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
function wt(id, w, n = 0) { const L = WORDS[id].filter((x) => norm(x.w) === norm(w)); if (!L.length) throw new Error('word ' + id + ' ' + w); return V[id] + L[Math.min(n, L.length - 1)].t0; }
const tLoop = wt('s06', 'sidaas') - 0.1, tName = wt('s03', 'magaceeda') - .1, tNow = wt('s05', 'sannadkan') - .1;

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
const lab = (id, par, anc, a, b, o = {}) => add({ id, a, b, par, anc, dx: 0, dy: 0, r: (hash(P.length) - .5) * 5, inn: 'pop', out: 'none', ...o });

// 0 · hook: a far sea brought floods to Somalia (0 – s02). The same pieces close the film, so the loop is seamless.
const hookSet = (a, b, inn) => {
  title('t_elnino', a, b, { inn });
  slip('s_far', a, b, { inn });
  add({ id: 'p_earth', a, b, x: 300, y: 780, r: -3, inn });
  add({ id: 'tape0', a, b, x: 300, y: 590, r: -12, inn });
};
hookSet(-1, T.s02 - .05, 'set');
const fl = add({ id: 'p_flood_s', a: wt('s01', 'daad') - .1, b: T.s02 - .05, x: 760, y: 1120, r: 4, inn: 'slap' });
lab('l_som', fl, null, wt('s01', 'soomaaliya') - .05, T.s02 - .05, { dx: 0, dy: 250, r: -2 });
source('x_nasa', wt('s01', 'daad'), T.s02 - .05);

// 1 · the Pacific (s02): winds weaken, warm water drifts east
title('t_elnino', T.s02 - .05, T.s03, { inn: 'set' });
slip('s_pacific', T.s02, T.s03);
const pac = add({ id: 'p_pacific', a: T.s02 + .05, b: T.s03, x: 540, y: 800, r: -1.5 });
lab('l_asia', pac, 'asia', T.s02 + .5, T.s03, { dx: 70, dy: -40 });
lab('l_australia', pac, 'australia', T.s02 + .65, T.s03, { dx: 130, dy: 10 });
lab('l_america', pac, 'america', T.s02 + .8, T.s03, { dx: -80, dy: -20 });
lab('l_pacific', pac, 'mid', wt('s02', 'badweynta'), T.s03, { dy: 125, dx: 110, r: -1 });
const tW = wt('s02', 'dabaylaha'), tWeak = wt('s02', 'daciifa');
lab('l_wind', pac, 'mid', tW - .05, tWeak + .45, { dx: -30, dy: 20, r: 2, out: 'fall', grow: [tWeak, tWeak + .4, .55] });
lab('l_wind', pac, 'east', tW + .12, tWeak + .55, { dx: -30, dy: 10, r: -2, out: 'fall', grow: [tWeak + .1, tWeak + .5, .55] });
const tB = wt('s02', 'biyaha'), tG = wt('s02', 'guura');
lab('l_warm', pac, 'west', tB - .05, T.s03, { dy: 40, r: -1.5, path: [[tB + .3, 0, 0], [tG + .5, (AN.p_pacific.east[0] - AN.p_pacific.west[0]) - 60, 0]] });
const tProof = tB + .4;
add({ id: 'p_noaa', a: tProof, b: T.s03, x: 600, y: 1300, r: 3, inn: 'slide' });
add({ id: 'tape1', a: tProof + .15, b: T.s03, x: 330, y: 1185, r: -25, inn: 'pop' });
add({ id: 'k_2c', a: tProof + .3, b: T.s03, x: 230, y: 1405, r: -4, inn: 'pop' });
source('x_noaa', tProof + .2, T.s03);

// 2 · how often (s03 to "magaceeda"): a paper timeline with a red hill for every El Niño
title('t_sano', T.s03, tName);
slip('s_years', T.s03, tName);
const strip = add({ id: 'sh_strip', a: T.s03 + .1, b: tName, x: 540, y: 930, r: -.8 });
const YX = (y) => -400 + (y - 1980) / 45 * 800;
['1980', '1990', '2000', '2010', '2020'].forEach((y, i) => lab('y_' + y, strip, null, T.s03 + .3 + i * .06, tName, { dx: YX(+y), dy: 42, r: 0, inn: 'set' }));
[1982, 1987, 1991, 1997, 2002, 2009, 2015, 2023].forEach((y, i) => {
  const id = 'sh_bump' + i; lab(id, strip, null, T.s03 + .55 + i * .2, tName, { dx: YX(y + .5), dy: -42 - ph(id) / 2 + 20, r: 0, inn: 'grow' });
});
lab('l_elnino', strip, null, T.s03 + .4, tName, { dx: -280, dy: -175, r: -3 });
lab('l_y2023', strip, null, T.s03 + .55 + 7 * .2 + .2, tName, { dx: YX(2023.5), dy: -205, r: 3 });
const t2 = wt('s03', '2'), t9 = wt('s03', '9');
add({ id: 'k_27', a: t2 - .1, b: tName, x: 290, y: 1300, r: -4, inn: 'pop' });
add({ id: 'k_912', a: t9 - .1, b: tName, x: 760, y: 1320, r: 3, inn: 'pop' });
source('x_oni', T.s03 + .4, tName);

// 3 · "the little boy" (to s04): the 1748 balsa raft of the South American fishermen
title('t_wiilka', tName, T.s04);
slip('s_wiilka', tName, T.s04);
add({ id: 'p_raft', a: tName + .1, b: T.s04, x: 540, y: 950, r: -2 });
add({ id: 's_meaning', a: wt('s03', 'wiilka') - .05, b: T.s04, x: 560, y: 1330, r: -2.5, inn: 'pop' });
add({ id: 'tape2', a: wt('s03', 'wiilka') + .1, b: T.s04, x: 300, y: 1290, r: -30, inn: 'pop' });
source('x_1748', tName + .3, T.s04);

// 4 · the Indian Ocean (s04): warm water next to Somalia, steam, rain in the Deyr season
title('t_deyr', T.s04, T.s05);
slip('s_deyr', T.s04, T.s05);
const horn = add({ id: 'p_horn', a: T.s04 + .05, b: T.s05, x: 540, y: 950, r: -1.2 });
add({ id: 'tape0', a: T.s04 + .3, b: T.s05, x: 170, y: 560, r: -35, inn: 'pop' });
add({ id: 'tape3', a: T.s04 + .35, b: T.s05, x: 920, y: 560, r: 30, inn: 'pop' });
lab('l_eth', horn, 'eth', T.s04 + .45, T.s05);
lab('l_ken', horn, 'ken', T.s04 + .55, T.s05);
lab('l_som', horn, 'som', wt('s04', 'soomaaliya') - .05, T.s05);
lab('l_indian', horn, 'indian', wt('s04', 'badweynta') - .05, T.s05, { dy: 210, dx: -60, r: -1 });
const tWarm = wt('s04', 'biyo'), tSteam = wt('s04', 'uumi'), tRain = wt('s04', 'roob');
lab('l_warm2', horn, 'sea', tWarm - .05, T.s05, { dy: 70, dx: 10 });
const cloudA = lab('sh_cloud0', horn, 'sea', tSteam - .05, T.s05, { dx: -70, dy: -150, r: 0, inn: 'rise', rain: tRain });
const cloudB = lab('sh_cloud1', horn, 'sea', tSteam + .1, T.s05, { dx: 120, dy: -230, r: 0, inn: 'rise', rain: tRain + .1 });
lab('l_steam', horn, 'sea', tSteam, T.s05, { dx: 160, dy: -60, r: 3 });
lab('l_rain', horn, 'sea', tRain, T.s05, { dx: -40, dy: 170, r: -3 });
const tDeyr = wt('s04', 'deyrta');
['l_okt', 'l_nof', 'l_dis'].forEach((id, i) => add({ id, a: tDeyr - .1 + i * .1, b: T.s05, x: 140 + i * 150, y: 1450, r: (i - 1) * 3, inn: 'pop' }));
source('x_bristol', T.s04 + .5, T.s05, { y: SRC_Y + 18 });

// 5 · the floods of 2023 (s05 to "sannadkan")
title('t_daad', T.s05, tNow);
slip('s_beled', T.s05, tNow);
const fb = add({ id: 'p_flood', a: T.s05 + .05, b: tNow, x: 540, y: 960, r: 2, inn: 'slap' });
add({ id: 'tape1', a: T.s05 + .3, b: tNow, x: 220, y: 600, r: -30, inn: 'pop' });
lab('l_bel', fb, null, T.s05 + .5, tNow, { dx: 200, dy: -300, r: 3 });
add({ id: 'k_12m', a: wt('s05', 'barakiciyeen') - .1, b: tNow, x: 290, y: 1370, r: -3, inn: 'pop' });
source('x_landsat', T.s05 + .4, tNow);
// the people it moved: a family walking out with what they can carry (slim cut-paper figures in Somali dress)
{ const tB = wt('s05', 'barakiciyeen'), go = [tB + .2, tNow];
  const walkers = [['fam_man', 850, 1290, 0], ['fam_woman', 700, 1300, 1.3], ['fam_child', 585, 1355, 2.1]];
  for (const [id, x, y, ph] of walkers) add({ id, a: tB - .15 + ph * .05, b: tNow, x, y, walk: true, ph, path: [[go[0], 0, 0], [go[1], -70, 0]] });
  const wom = P.find(q => q.id === 'fam_woman' && q.a > tB - 1);
  add({ id: 'fam_bundle', a: tB + .05, b: tNow, par: wom, dx: 0, dy: -170, inn: 'pop' }); }


// 5b · this year: south flood, north drought (to s06)
title('t_sannadkan', tNow, T.s06);
slip('s_split', tNow, T.s06);
const h2 = add({ id: 'p_horn', a: tNow + .05, b: T.s06, x: 540, y: 950, r: 1 });
lab('l_som', h2, 'som', tNow + .3, T.s06);
const tS = wt('s05', 'koonfurta'), tN = wt('s05', 'waqooyiga');
lab('k_daad', h2, 'south', tS - .05, T.s06, { dx: 30, dy: 40, r: -4 });
lab('sh_cloud2', h2, 'south', tS + .1, T.s06, { dx: 40, dy: -150, r: 0, inn: 'rise', rain: tS + .25 });
lab('k_abaar', h2, 'north', tN - .05, T.s06, { dx: -60, dy: -10, r: 4 });
source('x_fao', tNow + .3, T.s06);

// 6 · last year: La Niña, a dry Deyr (s06 to the loop)
title('t_lanina', T.s06, tLoop);
slip('s_lanina', T.s06, tLoop);
const p2 = add({ id: 'p_pacific', a: T.s06 + .05, b: tLoop, x: 540, y: 800, r: 1.5 });
lab('l_asia', p2, 'asia', T.s06 + .35, tLoop, { dx: 70, dy: -40 });
lab('l_america', p2, 'america', T.s06 + .45, tLoop, { dx: -80, dy: -20 });
lab('l_cool', p2, 'east', T.s06 + .55, tLoop, { dx: -40, dy: 40 });
lab('l_warm2', p2, 'west', T.s06 + .7, tLoop, { dy: 40 });
add({ id: 'k_dry', a: wt('s06', 'deyr') - .1, b: tLoop, x: 540, y: 1300, r: -3, inn: 'pop' });
source('x_noaafao', T.s06 + .4, tLoop);

// loop: the hook's opening pieces come back to the same places
hookSet(tLoop, DUR + 1, 'slide');

// ---------- pose and drawing ----------
const DIN = { slide: .38, drop: .4, slap: .26, pop: .3, grow: .3, rise: .5, set: 0 }, DOUT = { swipe: .32, fall: .45, none: 0 };
function pose(p, t) {
  const tq = TW(t), out = p.out === 'none' ? 0 : DOUT[p.out];
  if (tq < p.a || tq >= p.b + out) return null;
  let x = p.x || 0, y = p.y || 0, r = p.r, s = 1, al = 1;
  if (p.par) { const pp = pose(p.par, t); if (!pp) return null; const a = p.anc ? AN[p.par.id][p.anc] : [0, 0], lx = a[0] + p.dx, ly = a[1] + p.dy, cr = Math.cos(pp.r * Math.PI / 180), sr = Math.sin(pp.r * Math.PI / 180);
    x = pp.x + (lx * cr - ly * sr) * pp.s; y = pp.y + (lx * sr + ly * cr) * pp.s; r += pp.r; al = pp.al; s = pp.s; }
  const e = DIN[p.inn] ? cl((tq - p.a) / DIN[p.inn]) : 1;
  if (p.inn === 'slide') { x += (1 - eo(e)) * 1250; r += (1 - e) * 6; }
  else if (p.inn === 'drop') y -= (1 - eo(e)) * 1400;
  else if (p.inn === 'slap') { s *= 1 + .35 * (1 - eo(e)); al *= cl(e * 3); r += (1 - e) * -5; }
  else if (p.inn === 'pop' || p.inn === 'grow') { s *= p.inn === 'pop' ? Math.max(.01, back(e)) : Math.max(.01, eo(e)); }
  else if (p.inn === 'rise') { y += (1 - eo(e)) * 120; al *= e; }
  if (p.walk) { const w = TW(t) * 6 + (p.ph || 0); y += -Math.abs(Math.sin(w)) * 8; r += Math.sin(w) * 2.5; }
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
  g.drawImage(I, -w / 2, -h / 2); g.restore();
}

// ---------- captions (the owner's field-notes cards, unchanged) ----------
const KEYW = /^(el|niño|niña|la|deyr|deyrta|baasifigga|hindiya|soomaaliya|wiilka|yar|milyan|koonfurta|waqooyiga|daad|abaar|\d[\d–.]*)$/i;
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
  g.save(); g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = '800 30px Mont'; const tw = g.measureText('WAAYO #08').width + 28;
  g.shadowColor = 'rgba(50,40,30,.3)'; g.shadowBlur = 8; g.shadowOffsetY = 4; g.fillStyle = BLUE; g.fillRect(W - 50 - tw, 60, tw, 48); g.shadowColor = 'transparent';
  g.fillStyle = '#fff'; g.fillText('WAAYO #08', W - 64, 86);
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
EV.push({ t: 0, type: 'clink' }, { t: wt('s01', 'daad') - .1, type: 'splash', gain: .8 });
const CUTS = [T.s02, T.s03, tName, T.s04, T.s05, tNow, T.s06, tLoop];
for (const tc of CUTS) EV.push({ t: Math.max(0, tc - .1), type: 'swipe', gain: .9 });
for (const p of P) {
  if (p.a < 0 || p.a > DUR) continue;
  if (p.id.startsWith('p_') || p.id === 'sh_strip') EV.push({ t: p.a + .05, type: 'paper', gain: .9 });
  else if (p.id.startsWith('k_')) EV.push({ t: p.a + .08, type: 'thump', gain: 1 });
  else if (p.id.startsWith('tape')) EV.push({ t: p.a, type: 'tear', dur: .35, gain: .5 });
  else if (p.id.startsWith('l_') || p.id.startsWith('sh_bump')) EV.push({ t: p.a + .02, type: 'click', gain: .5 });
  if (p.out === 'fall') EV.push({ t: p.b, type: 'whoosh', dur: .5, gain: .4 });
}
EV.push({ t: T.s02 + .1, type: 'sea', dur: T.s03 - T.s02, gain: .8 }, { t: tW - .2, type: 'wind', dur: tWeak - tW + .8, gain: .9 });
EV.push({ t: T.s04 + .1, type: 'sea', dur: T.s05 - T.s04, gain: .6 }, { t: tRain - .1, type: 'rain', dur: T.s05 - tRain + .3, gain: .9 });
EV.push({ t: T.s05 + .1, type: 'rain', dur: T.s06 - T.s05, gain: .9 });
EV.push({ t: T.s06 + .1, type: 'drywind', dur: tLoop - T.s06, gain: .7 }, { t: tLoop, type: 'air', dur: DUR - tLoop, gain: .7 });
for (const e of EV) { if (e.dur) e.dur = Math.round(e.dur * 10) / 10; e.t = Math.round(e.t * 1000) / 1000; }
EV.sort((a, b) => a.t - b.t);
window.EV = EV;
window.TEXTS = [];

const load = (src) => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error('missing ' + src)); i.src = src; });
const ids = [...new Set(P.map((p) => p.id))];
Promise.all([document.fonts.load('900 64px Mont'), document.fonts.load('800 44px Play'), document.fonts.load('500 22px Mono')])
  .then(() => Promise.all([load('pieces/page.jpg').then((i) => (IMG.page = i)), ...ids.map((id) => load('pieces/' + id + '.png').then((i) => (IMG[id] = i)))]))
  .then(() => { window.READY = true; });
