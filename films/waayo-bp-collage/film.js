// Waayo #02 · Dhiig-kar — "Fahaan collage": the whole film is one dotted paper page. Pieces (pieces/*.png, baked by pieces.py)
// slide, drop and pop onto it on twos (12 steps a second) like cut paper; real satellite maps and colour photos are the
// evidence; every label is a white typed paper slip; numbers are bold stickers; titles are one blue paper strip.
const W = 1080, H = 1920, BLUE = '#4189DD', RED = '#D64045', GOLD = '#FFD23F';
const c = document.getElementById('c'), g = c.getContext('2d');
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const inv = (t, a, b) => cl((t - a) / (b - a)), eo = (x) => 1 - Math.pow(1 - x, 3), eio = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const s = 1.7; x -= 1; return x * x * ((s + 1) * x + s) + 1; };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TAG = 'WAAYO #02';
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

// 0 · hook: a disease with no signs (0 – s02). The same pieces close the film, so the loop is seamless.
const hookSet = (a, b, inn) => {
  title('t_bp', a, b, { inn });
  slip('s_hook', a, b, { inn });
  const f = add({ id: 'fig_man', a, b, x: 540, y: 1080, inn });
  add({ id: 'sh_heart', a, b, par: f, anc: null, dx: 0, dy: -95, r: 0, sc: .3, inn, out: 'none', beat: true });
  add({ id: 'k_q', a, b, x: 830, y: 760, r: 5, inn });
};
hookSet(-1, T.s02 - .05, 'set');

// 1 · it can damage your heart and brain: the silent killer (s02)
const tH = wt('s02', 'wadnahaaga'), tBr = wt('s02', 'maskaxdaada'), tK = wt('s02', 'dilaaga');
title('t_bp', T.s02 - .05, tK - .1, { inn: 'set' });
title('t_silent', tK - .1, T.s03);
slip('s_silent', T.s02, T.s03);
add({ id: 'sh_heart', a: tH - .1, b: T.s03, x: 300, y: 900, r: -4, inn: 'pop', beat: true });
lab('l_heart', null, null, tH + .1, T.s03, { x: 300, y: 1110, r: -2 });
add({ id: 'sh_brain', a: tBr - .1, b: T.s03, x: 770, y: 860, r: 4, inn: 'pop' });
lab('l_brain', null, null, tBr + .1, T.s03, { x: 770, y: 1050, r: 2 });
add({ id: 'k_q', a: tK, b: T.s03, x: 540, y: 1340, r: -3, inn: 'pop' });

// 2 · blood pushing too hard on the vessels; 140/90 or more (s03)
title('t_vessel', T.s03, T.s04);
slip('s_vessel', T.s03, T.s04);
const tPush = wt('s03', 'riixo'), t140 = wt('s03', '140/90');
const ves = add({ id: 'sh_vessel', a: T.s03 + .05, b: T.s04, x: 540, y: 820 });
for (let i = 0; i < 7; i++) add({ id: 'sh_cell', a: T.s03 + .3 + i * .1, b: T.s04, par: ves, anc: null, dx: -380 + i * 120, dy: (i % 2 ? 30 : -30), r: 0, inn: 'pop', out: 'none', flow: true });
lab('l_vessel', ves, null, T.s03 + .6, T.s04, { dx: -260, dy: -160 });
lab('l_blood', ves, null, wt('s03', 'dhiiggu') - .05, T.s04, { dx: 250, dy: 160 });
[-300, -100, 100, 300].forEach((dx, i) => { add({ id: 'sh_push', a: tPush - .05 + i * .06, b: T.s04, par: ves, anc: null, dx, dy: -60, r: 0, inn: 'pop', out: 'none' });
  add({ id: 'sh_push', a: tPush + i * .06, b: T.s04, par: ves, anc: null, dx: dx + 60, dy: 60, r: 180, inn: 'pop', out: 'none' }); });
add({ id: 'p_bpm', a: t140 - .3, b: T.s04, x: 330, y: 1230, r: -3, inn: 'slap' });
add({ id: 'tape0', a: t140 - .1, b: T.s04, x: 330, y: 990, r: 8, inn: 'pop' });
add({ id: 'k_14090', a: t140, b: T.s04, x: 790, y: 1260, r: 3, inn: 'pop' });
source('x_bpm', t140, T.s04);

// 3 · usually no signs; 44% of people with it worldwide don't know (s04)
title('t_nosign', T.s04, T.s05);
slip('s_nosign', T.s04, T.s05);
const t44 = wt('s04', '44%');
add({ id: 'fig_man', a: T.s04 + .05, b: T.s05, x: 280, y: 950 });
lab('l_nosign', null, null, wt('s04', 'calaamad') - .05, T.s05, { x: 300, y: 1230, r: -2 });
add({ id: 'p_earth', a: wt('s04', 'adduunka') - .1, b: T.s05, x: 760, y: 860, r: 3, inn: 'slap' });
add({ id: 'k_44', a: t44 - .1, b: T.s05, x: 760, y: 1200, r: -3, inn: 'pop' });
source('x_who', t44, T.s05);

// 4 · Minnesota: 3 in 10 men, 2 in 10 women; the risk grows every year abroad (s05)
title('t_mn', T.s05, T.s06);
slip('s_mn', T.s05, T.s06);
const us = add({ id: 'p_mn', a: T.s05 + .05, b: T.s06, x: 540, y: 760, r: -1.5 });
lab('l_mn', us, 'mn', wt('s05', 'minnesota') - .05, T.s06, { dy: -40 });
const tMen = wt('s05', 'nin'), tWom = wt('s05', 'haweenka'), tYr = wt('s05', 'khatartuna');
lab('l_men', null, null, tMen - .1, T.s06, { x: 540, y: 1050, r: -2 });
for (let i = 0; i < 10; i++) add({ id: i < 3 ? 'i_man_r' : 'i_man', a: tMen + i * .06, b: T.s06, x: 216 + i * 72, y: 1170, inn: 'pop' });
lab('l_women', null, null, tWom - .1, T.s06, { x: 540, y: 1290, r: 2 });
for (let i = 0; i < 10; i++) add({ id: i < 2 ? 'i_wom_r' : 'i_wom', a: tWom + i * .06, b: T.s06, x: 216 + i * 72, y: 1405, inn: 'pop' });
lab('l_years', null, null, tYr - .05, T.s06, { x: 820, y: 880, r: 3 });
lab('l_abroad', null, null, wt('s05', 'qurbaha') - .05, T.s06, { x: 830, y: 950, r: -2 });
source('x_mn', T.s05 + .3, T.s06);

// 5 · UK: Black patients 10% less likely to have it under control (s06)
title('t_uk', T.s06, T.s07);
slip('s_uk', T.s06, T.s07);
const uk = add({ id: 'p_uk', a: T.s06 + .05, b: T.s07, x: 340, y: 950, r: -2 });
lab('l_london', uk, 'london', T.s06 + .5, T.s07, { dx: -40, dy: -30 });
add({ id: 'fig_man', a: wt('s06', 'madow') - .1, b: T.s07, x: 800, y: 860, sc: .8 });
add({ id: 'k_10', a: wt('s06', '10%') - .1, b: T.s07, x: 790, y: 1250, r: 3, inn: 'pop' });
source('x_qmul', T.s06 + .3, T.s07);

// 6 · untreated: stroke, heart disease, kidney damage (s07)
title('t_risk', T.s07, T.s08);
slip('s_risk', T.s07, T.s08);
const tSt = wt('s07', 'istaroog'), tHx = wt('s07', 'wadne-xanuun'), tKi = wt('s07', 'kelyo');
add({ id: 'sh_brain_x', a: tSt - .1, b: T.s08, x: 330, y: 760, r: -3, inn: 'pop' });
lab('l_stroke', null, null, tSt + .1, T.s08, { x: 720, y: 760, r: 2 });
add({ id: 'sh_heart_x', a: tHx - .1, b: T.s08, x: 720, y: 1040, r: 4, inn: 'pop', beat: true });
lab('l_heartx', null, null, tHx + .1, T.s08, { x: 320, y: 1040, r: -2 });
add({ id: 'sh_kidney', a: tKi - .1, b: T.s08, x: 340, y: 1330, r: -2, inn: 'pop' });
lab('l_kidney', null, null, tKi + .1, T.s08, { x: 720, y: 1330, r: 2 });
source('x_aha', T.s07 + .3, T.s08);

// 7 · first step: measure it; less salt, walk, take the medicine if prescribed (s08)
title('t_steps', T.s08, T.s09);
slip('s_steps', T.s08, T.s09);
const tC = wt('s08', 'cabbir'), tM = wt('s08', 'milix'), tW = wt('s08', 'socod'), tD = wt('s08', 'daawada');
add({ id: 'p_bpm', a: tC - .2, b: T.s09, x: 300, y: 820, r: -3, inn: 'slap' });
lab('l_measure', null, null, tC + .1, T.s09, { x: 300, y: 1090, r: -2 });
add({ id: 'sh_salt', a: tM - .1, b: T.s09, x: 760, y: 760, r: 6, inn: 'drop' });
lab('l_salt', null, null, tM + .15, T.s09, { x: 760, y: 950, r: 2 });
add({ id: 'fig_man', a: tW - .1, b: T.s09, x: 300, y: 1310, sc: .6, walk: true });
lab('l_walk', null, null, tW + .1, T.s09, { x: 300, y: 1470, r: -2 });
add({ id: 'sh_bottle', a: tD - .1, b: T.s09, x: 760, y: 1250, sc: .7, r: -4, inn: 'drop' });
add({ id: 'sh_capsule', a: tD + .2, b: T.s09, x: 900, y: 1390, r: 20, inn: 'pop' });
lab('l_meds', null, null, tD + .2, T.s09, { x: 700, y: 1450, r: 2 });

// 8 · not medical advice; talk to your doctor (s09 to the loop)
const tLoop = DUR - .75, CUTS = [T.s02, tK, T.s03, T.s04, T.s05, T.s06, T.s07, T.s08, T.s09, tLoop];
title('t_talo', T.s09, tLoop);
slip('s_talo', T.s09, tLoop);
add({ id: 'fig_woman', a: T.s09 + .1, b: tLoop, x: 330, y: 1060 });
add({ id: 'fig_man', a: T.s09 + .2, b: tLoop, x: 640, y: 1060 });
add({ id: 'sh_tick', a: T.s09 + 1.2, b: tLoop, x: 880, y: 820, inn: 'pop' });

// loop: the hook's opening pieces come back to the same places
hookSet(tLoop, DUR + 1, 'slide');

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
  if (p.walk) { y += -Math.abs(Math.sin(TW(t) * 6)) * 10; r += Math.sin(TW(t) * 6) * 3; }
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
const KEYW = /^(dhiig-kar|dhiig-karka|dhiig-karku|wadnahaaga|maskaxdaada|dilaaga|aamusan|xididdada|140\/90|44%|10%|minnesota|maraykanka|nin|haweenka|3|2|10-kii|uk-ga|madow|istaroog|wadne-xanuun|kelyo|cabbir|milix|socod|daawada|dhakhtarkaaga|qurbaha)$/i;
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
for (const p of P) if (p.beat && p.a < DUR) for (let tb = Math.max(0, p.a); tb < Math.min(p.b, DUR); tb += .8) if (tb >= 0) EV.push({ t: tb, type: 'thump', gain: .35 });
EV.push({ t: tLoop, type: 'air', dur: DUR - tLoop, gain: .6 });
for (const e of EV) { if (e.dur) e.dur = Math.round(e.dur * 10) / 10; e.t = Math.round(e.t * 1000) / 1000; }
EV.sort((a, b) => a.t - b.t);
window.EV = EV;
window.TEXTS = [];

const load = (src) => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error('missing ' + src)); i.src = src; });
const ids = [...new Set(P.map((p) => p.id))];
Promise.all([document.fonts.load('900 64px Mont'), document.fonts.load('800 44px Play'), document.fonts.load('500 22px Mono')])
  .then(() => Promise.all([load('pieces/page.jpg').then((i) => (IMG.page = i)), ...ids.map((id) => load('pieces/' + id + '.png').then((i) => (IMG[id] = i)))]))
  .then(() => { window.READY = true; });
