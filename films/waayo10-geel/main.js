// Waayo #10 · Caanaha geela ("dahabka cad") — "Fahaan — Somali Archive Documentary".
// One real image at a time (openly licensed photos in media/, see sources/SOURCES.md), Ken Burns on each, hand-drawn
// marks, the label stack, number boxes, a note stuck on, word-by-word field-notes captions. The film loops: the last shot
// is the opening shot, run up to the very frame the film starts on.
const W = 1080, H = 1920, BLUE = '#4189DD', RED = '#D64045', GREEN = '#2E9E5B', BG = '#111111', PAPER = '#ECE6D8';
const c = document.getElementById('c'), g = c.getContext('2d');
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const inv = (t, a, b) => cl((t - a) / (b - a)), eo = (x) => 1 - Math.pow(1 - x, 3), eio = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const s = 1.7; x -= 1; return x * x * ((s + 1) * x + s) + 1; };

// ---------- timing (voice) ----------
const SC = window.SC, WORDS = window.WORDS, DUR = window.DUR;
const T = Object.fromEntries(SC.map((s) => [s.id, s.t])), V = Object.fromEntries(SC.map((s) => [s.id, s.v]));
const norm = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
function wt(id, w, n = 0) { const L = WORDS[id].filter((x) => norm(x.w) === norm(w)); if (!L.length) throw new Error(id + ' ' + w); return V[id] + L[Math.min(n, L.length - 1)].t0; }
const OPEN = DUR - T.s10;          // the last line plays over the opening shot: its move starts OPEN s before frame 0,
const tLoop = T.s10;
const M5shot = 0;               // so the closing copy (from tLoop to DUR) ends on the film's first frame

// ---------- media ----------
const MEDIA = {
  M1: { file: 'media/M1.jpg', desc: 'Caano la shubayo' },
  M2: { file: 'media/M2.jpg', desc: 'Geel · Soomaaliya' },
  M3: { file: 'media/M3.jpg', desc: 'Safar geel · sawir hore' },
  M4: { file: 'media/M4.jpg', desc: 'Dhiil / haan' },
  M5: { file: 'media/M5.jpg', desc: 'Lisid geel' },
  M6: { file: 'media/M6.png', desc: 'Fiitamiin C × 3' },
};
const CFG = window.CFG || {};
const IMG = {};
function placeholder(key) {
  const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 900; const x = cv.getContext('2d');
  x.fillStyle = '#2a2d33'; x.fillRect(0, 0, 1200, 900); x.fillStyle = 'rgba(255,255,255,.85)'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '900 200px Mont'; x.fillText(key, 600, 380); x.font = '600 52px Mont'; x.fillText(MEDIA[key].desc, 600, 540); return cv;
}
// The note (M6): written in a handwriting font on notebook paper, used until the owner's photo of their own note arrives.
function standInNote() {
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 380; const x = cv.getContext('2d');
  x.fillStyle = '#f6f1e1'; x.fillRect(0, 0, 640, 380); x.strokeStyle = 'rgba(65,137,221,.28)'; x.lineWidth = 2;
  for (let y = 70; y < 380; y += 54) { x.beginPath(); x.moveTo(0, y); x.lineTo(640, y); x.stroke(); }
  x.strokeStyle = 'rgba(214,64,69,.45)'; x.beginPath(); x.moveTo(70, 0); x.lineTo(70, 380); x.stroke();
  x.fillStyle = '#16233d'; x.font = '700 96px Hand'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  x.fillText('Fiitamiin C', 360, 170);
  x.strokeStyle = '#16233d'; x.lineWidth = 7; x.lineCap = 'round'; // a hand-drawn ×, then "3"
  x.beginPath(); x.moveTo(250, 228); x.lineTo(300, 284); x.moveTo(300, 228); x.lineTo(250, 284); x.stroke();
  x.font = '700 110px Hand'; x.fillText('3', 400, 298);
  x.beginPath(); x.ellipse(398, 262, 62, 58, 0, 0, 2 * Math.PI); x.strokeStyle = 'rgba(214,64,69,.9)'; x.lineWidth = 6; x.stroke();
  return cv;
}
const load = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
async function loadAll() {
  const HV = window.HAVE || {};
  for (const k of Object.keys(MEDIA)) IMG[k] = (HV[k] && (await load(MEDIA[k].file))) || (k === 'M6' ? standInNote() : placeholder(k));
}

// ---------- shots ----------
// full: fills the screen (cover, focus point f). Otherwise a tilted print on the desk.
const S = [
  { m: 'M1', a: 0, b: T.s02, full: true, z: [1.0, 1.08], open: true },
  { m: 'M3', a: T.s02, b: T.s03, tilt: -.025, z: [1.06, 1.14], inn: 'slide', paper: true, k: 'pan' },
  { m: 'M2', a: T.s03, b: T.s04, full: true, z: [1.0, 1.07], inn: 'cut' },
  { m: 'M4', a: T.s04, b: T.s06, tilt: .03, z: [1.7, 1.95], inn: 'slide', paper: true },
  { m: 'M5', a: T.s06, b: T.s08, full: true, z: [1.0, 1.12], inn: 'slide' },
  { m: 'M1', a: T.s08, b: tLoop, tilt: -.03, z: [1.1, 1.18], inn: 'slide', paper: true, k: 'warn' },
  { m: 'M1', a: tLoop, b: DUR + .01, full: true, z: [1.0, 1.08], open: true, loop: true, inn: 'cut' },
];
const SLIDE = .26;
function drawShot(s, t, dx) {
  // the opening shot's move runs from −OPEN to T.s02; the closing copy plays its first OPEN seconds, up to frame 0
  const tt = s.loop ? t - DUR : t, I = IMG[s.m];
  const u = s.open ? cl((tt + OPEN) / (OPEN + T.s02)) : eio(cl((t - s.a) / (s.b - s.a)));
  const z = lerp(s.z[0], s.z[1], u), f = (CFG.focus || {})[s.m + (s.k ? '_' + s.k : '')] || [.5, .5];
  const fx = Array.isArray(f[0]) ? lerp(f[0][0], f[1][0], u) : f[0], fy = Array.isArray(f[0]) ? lerp(f[0][1], f[1][1], u) : f[1];
  g.save(); g.translate(dx, 0);
  let vw, vh, cy;
  if (s.full) { vw = W; vh = H; cy = H / 2; } else { const ar = I.height / I.width; vw = 940; vh = cl(vw * ar, 600, 1150); cy = 1000; }
  g.translate(W / 2, cy); if (s.tilt) g.rotate(s.tilt);
  if (!s.full) { g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 50; g.shadowOffsetY = 18; g.fillStyle = PAPER; g.fillRect(-vw / 2 - 14, -vh / 2 - 14, vw + 28, vh + 28); g.restore(); }
  g.beginPath(); g.rect(-vw / 2, -vh / 2, vw, vh); g.clip();
  const k = Math.max(vw / I.width, vh / I.height) * z, iw = I.width * k, ih = I.height * k;
  const ix = cl(-fx * iw, vw / 2 - iw, -vw / 2), iy = cl(-fy * ih, vh / 2 - ih, -vh / 2);
  g.drawImage(I, ix, iy, iw, ih);
  if (s.m === 'M3' && CFG.sepia !== false) { g.fillStyle = 'rgba(120,90,40,.10)'; g.fillRect(-vw / 2, -vh / 2, vw, vh); }
  const P = ([a, b]) => [ix + a * iw, iy + b * ih];
  marks(s, t, P, iw, ih);
  g.restore();
}

// ---------- hand-drawn marks ----------
function handLoop(P, mk, iw, ih, p, col) {
  const N = 120, end = Math.floor(N * 1.12 * p); if (end < 2) return; const [cx, cy] = P(mk.c);
  g.save(); g.strokeStyle = col; g.lineWidth = 11; g.lineCap = g.lineJoin = 'round'; g.beginPath();
  for (let i = 0; i <= end; i++) {
    const a = -2.2 + i / N * Math.PI * 2, wob = 1 + .045 * Math.sin(i * .21) + .03 * Math.sin(i * .07 + 1) + i / N * .07;
    const x = cx + Math.cos(a) * mk.r[0] * iw * wob, y = cy + Math.sin(a) * mk.r[1] * ih * wob; i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.stroke(); g.restore();
}
function marks(s, t, P, iw, ih) {
  if (s.m === 'M2' && CFG.herdLoop) handLoop(P, CFG.herdLoop, iw, ih, inv(t, wt('s03', 'geela'), wt('s03', 'geela') + .9), BLUE);
  if (s.m === 'M5' && CFG.milkLoop) handLoop(P, CFG.milkLoop, iw, ih, inv(t, wt('s06', 'borootiinka'), wt('s06', 'borootiinka') + .9), BLUE);
  if (s.k === 'warn' && CFG.glassLoop) handLoop(P, CFG.glassLoop, iw, ih, inv(t, wt('s09', 'karkari'), wt('s09', 'karkari') + .9), GREEN);
}

// ---------- labels ----------
const LB = [
  { t: -9, set: true, l: ['DAHABKA CAD', 'Caanaha geela', 'Xog · FAO · Sawir · W. J. Gauthier'] },
  { t: T.s02, l: ['GEELA', 'Geel rar sida · Gabiley', 'Sawir · Hersi / World66 (CC BY-SA)'] },
  { t: T.s03, l: ['45% CAANAHA', 'Soomaaliya · Berbera', 'Xog · FAO (FAOSTAT)'] },
  { t: T.s04, l: ['FIITAMIIN C × 3', "Marka loo eego caanaha lo'da", 'Xog · FAO'] },
  { t: T.s06, l: ['XASAASIYAD', 'Borootiinka beta-lactoglobulin', 'Xog · Edith Cowan University'] },
  { t: T.s08, l: ['DIGNIIN', 'Caano aan la karkarin', 'Xog · WHO (Hay\'adda Caafimaadka Adduunka)'] },
  { t: T.s10, l: ['DAHABKA CAD', 'Caanaha geela', 'Xog · FAO · Sawir · W. J. Gauthier'] },
];
const LF = ['900 62px Mont', 'italic 600 42px Play', '500 28px Play'], LY = [150, 248, 326], LH = [90, 70, 46], LP = [26, 22, 16];
const LC = [['#fff', BLUE], ['#fff', '#000'], ['#111', '#fff']];
function box(i, text, p) {
  g.font = LF[i]; const w = g.measureText(text).width + LP[i] * 2, x = 56 - (1 - eo(p)) * (w + 90);
  g.fillStyle = (i === 0 && text === 'DIGNIIN') ? RED : LC[i][1]; g.fillRect(x, LY[i], w, LH[i]); g.fillStyle = LC[i][0]; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(text, x + LP[i], LY[i] + LH[i] / 2 + 2);
}
function labels(t) {
  let k = 0; for (let i = 0; i < LB.length; i++) if (LB[i].t <= t) k = i;
  const cur = LB[k], prev = LB[k - 1], lt = t - cur.t;
  for (let i = 0; i < 3; i++) { const txt = cur.l[i]; if (!txt) continue; const same = prev && prev.l[i] === txt; box(i, txt, cur.set || same ? 1 : inv(lt, i * .12, i * .12 + .38)); }
}

// ---------- number boxes and tags ----------
// icon: 'warn' (a drawn warning triangle before the text), 'tick' (a drawn tick after), 'cross' (a drawn cross after)
function icon(kind, x, y, s, col) {
  g.save(); g.lineCap = g.lineJoin = 'round';
  if (kind === 'warn') {
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y - s * .5); g.lineTo(x + s * .55, y + s * .45); g.lineTo(x - s * .55, y + s * .45); g.closePath(); g.fill();
    g.fillStyle = col; g.fillRect(x - s * .05, y - s * .18, s * .1, s * .36); g.fillRect(x - s * .05, y + s * .25, s * .1, s * .1);
  } else if (kind === 'tick') { g.strokeStyle = '#fff'; g.lineWidth = s * .16; g.beginPath(); g.moveTo(x - s * .4, y); g.lineTo(x - s * .1, y + s * .3); g.lineTo(x + s * .45, y - s * .35); g.stroke(); }
  else if (kind === 'cross') { g.strokeStyle = '#fff'; g.lineWidth = s * .15; g.beginPath(); g.moveTo(x - s * .32, y - s * .32); g.lineTo(x + s * .32, y + s * .32); g.moveTo(x + s * .32, y - s * .32); g.lineTo(x - s * .32, y + s * .32); g.stroke(); }
  g.restore();
}
function numBox(text, sub, p, x, y, rot, col = BLUE, fs = 104, ic = null) {
  if (p <= 0) return; const s = back(cl(p)); g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.font = `900 ${fs}px Mont`; const tw = g.measureText(text).width, iw = ic ? fs * .95 : 0, w = Math.max(300, tw + iw + 70), hh = fs * .73;
  g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 24; g.fillStyle = col; g.fillRect(-w / 2, -hh, w, hh * 2); g.shadowColor = 'transparent';
  const x0 = -(tw + iw) / 2;
  if (ic === 'warn') { icon('warn', x0 + fs * .38, 2, fs * .8, col); g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(text, x0 + iw, 6); }
  else { g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(text, x0, 6); if (ic) icon(ic, x0 + tw + iw * .6, 2, fs * .8, col); }
  if (sub) { g.font = '800 28px Mont'; const sw = g.measureText(sub).width + 32; g.fillStyle = col; g.fillRect(-w / 2, hh, sw, 46); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(sub, -w / 2 + 16, hh + 25); }
  g.restore();
}
const NB = [ // [text, sub, in, out, x, y, rot, colour, size, icon]
  ['30 MAALMOOD', 'CAANO KELIYA', wt('s01', 'bil') - .1, T.s02, 540, 1440, -.02, BLUE, 104],
  ['45%', 'CAANAHA SOOMAALIYA', wt('s03', '45%') - .1, T.s04, 330, 1420, .02, BLUE, 140],
  ['BETA-LACTOGLOBULIN', 'MA JIRO', wt('s06', 'borootiinka') - .1, T.s08, 540, 1430, -.015, BLUE, 62, 'cross'],
  ['MERS', 'CAANO AAN LA KARKARIN', wt('s08', 'MERS') - .12, wt('s09', 'karkari') - .05, 540, 1440, -.02, RED, 104, 'warn'],
  ['KARKARI', 'AMA IIBSO KUWA LA PASTEURIZE-GAREEYAY', wt('s09', 'karkari') - .05, T.s10, 540, 1440, .015, GREEN, 104, 'tick'],
];
function pill(text, p, x, y) {
  if (p <= 0) return; const s = back(cl(p)); g.save(); g.translate(x, y); g.scale(s, s); g.font = '900 48px Mont';
  const w = g.measureText(text).width + 50; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 18; g.fillStyle = BLUE; g.fillRect(-w / 2, -40, w, 80);
  g.shadowColor = 'transparent'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 3); g.restore();
}
function numbers(t) {
  for (const [tx, sub, a, b, x, y, r, col, fs, ic] of NB) if (t >= a && t < b) numBox(tx, sub, inv(t, a, a + .32) * (1 - inv(t, b - .15, b)), x, y, r, col, fs, ic);
  const pills = [['BIR', 'birta', 300], ['FIITAMIIN B', 'b', 660]];
  for (const [tx, w, x] of pills) { const a = wt('s05', w) - .08; if (t >= a && t < T.s06) pill(tx, inv(t, a, a + .28) * (1 - inv(t, T.s06 - .15, T.s06)), x, 1440); }
}

// ---------- the note (M6), stuck to the corner of the milk-vessel photo ----------
function note(t) {
  const a = wt('s04', 'fiitamiin') - .1; if (t < a || t >= T.s06) return;
  const p = eo(inv(t, a, a + .35)) * (1 - inv(t, T.s06 - .2, T.s06)), I = IMG.M6, w = 420, h = w * I.height / I.width;
  g.save(); g.globalAlpha = cl(p * 3); g.translate(lerp(W + 300, 790, eo(inv(t, a, a + .35))), 640); g.rotate(.07);
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 22; g.shadowOffsetY = 8; g.drawImage(I, -w / 2, -h / 2, w, h); g.shadowColor = 'transparent';
  g.fillStyle = 'rgba(232,222,186,.85)'; g.fillRect(-60, -h / 2 - 16, 120, 34); g.restore();
}

// ---------- captions (field notes) ----------
const KEYW = /^(reer|guuraagu|bil|caanaha|geela|geelu|caano|cunto|45%|soomaaliya|c|saddex|birta|b|borootiinka|xasaasiyadda|fududaan|karkarin|mers|who|karkari|pasteurizegareeyay|dahabka|cad)$/i;
const PHR = [];
for (const [si, sc] of SC.entries()) {
  let cur = [];
  for (const x of WORDS[sc.id]) {
    const w = x.w.replace(/^[‘’']|[‘’'](?=[.,:;!?…]*$)/g, ''); cur.push({ w, t: V[sc.id] + x.t0, key: KEYW.test(w.replace(/[^\p{L}\p{N}%]/gu, '')) });
    if (/[.,:;!?…]$/.test(w) || cur.length >= 4) { PHR.push({ sec: si + 1, ws: cur }); cur = []; }
  }
  if (cur.length) PHR.push({ sec: si + 1, ws: cur });
}
PHR.forEach((p) => { p.a = p.ws[0].t - .08; });
PHR.forEach((p, i) => { const nx = PHR[i + 1]; const sc = SC[p.sec - 1]; p.b = Math.min(nx ? nx.a : 1e9, sc.v + sc.vd + .3, DUR - .12); });
function hiStroke(x, y, w, h, p, seed) {
  if (p <= 0) return; const ww = w * eo(cl(p));
  g.save(); g.fillStyle = 'rgba(255,210,63,.88)'; g.beginPath(); const j = (k) => Math.sin(seed * 12.9 + k * 7.1) * 4;
  g.moveTo(x - 6, y - h / 2 + j(1)); g.lineTo(x + ww + 4, y - h / 2 + 3 + j(2)); g.lineTo(x + ww + 8, y + h / 2 + j(3)); g.lineTo(x - 8, y + h / 2 - 2 + j(4)); g.closePath(); g.fill(); g.restore();
}
function captions(t) {
  const P = PHR.find((p) => t >= p.a && t < p.b); if (!P) return;
  const lt = t - P.a, inP = eo(inv(lt, 0, .18)), outP = 1 - inv(t, P.b - .1, P.b); if (outP <= 0) return;
  const fontOf = (w, fs) => (w.key ? `900 ${fs * .86}px Play` : `800 ${fs}px Play`), disp = (w) => (w.key ? w.w.toUpperCase() : w.w);
  let fs = 88; const meas = () => P.ws.reduce((a, w) => { g.font = fontOf(w, fs); if (w.key) g.letterSpacing = '3px'; const m = g.measureText(disp(w)).width; g.letterSpacing = '0px'; return a + m; }, 0) + (P.ws.length - 1) * fs * .32;
  while (meas() > 860 && fs > 48) fs -= 2;
  const tw = meas(), cw = tw + 120, ch = fs * 1.7, cx = W / 2, cy = 1700;
  g.save(); g.globalAlpha = outP; g.translate(cx, cy + (1 - inP) * 40); g.rotate(-.012 + .006 * Math.sin(P.a * 3)); g.scale(.94 + .06 * inP, .94 + .06 * inP);
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 26; g.shadowOffsetY = 10; g.fillStyle = '#f4efe2'; g.fillRect(-cw / 2, -ch / 2, cw, ch); g.shadowColor = 'transparent';
  g.fillStyle = BLUE; g.fillRect(-cw / 2, -ch / 2, 10, ch);
  g.strokeStyle = 'rgba(214,64,69,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-cw / 2 + 44, -ch / 2); g.lineTo(-cw / 2 + 44, ch / 2); g.stroke();
  g.fillStyle = 'rgba(17,17,17,.55)'; g.font = '500 22px Mono'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('§' + P.sec, -cw / 2 + 27, -ch / 2 + 24);
  let x = -tw / 2 + 22; const y = 4;
  P.ws.forEach((w, i) => {
    g.font = fontOf(w, fs); if (w.key) g.letterSpacing = '3px'; const wd = g.measureText(disp(w)).width;
    const said = t >= w.t, cur = said && (i === P.ws.length - 1 || t < P.ws[i + 1].t);
    if (cur) hiStroke(x, y, wd, fs * .8, inv(t, w.t, w.t + .14), i + P.a);
    g.fillStyle = w.key ? (said ? '#1d4f9c' : 'rgba(30,70,140,.4)') : (said ? '#111' : 'rgba(17,17,17,.32)');
    g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(disp(w), x, y + 2);
    if (w.key) { const up = inv(t, w.t, w.t + .3); if (up > 0) { g.strokeStyle = '#1d4f9c'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y + fs * .42); g.quadraticCurveTo(x + wd * up / 2, y + fs * .42 + 5, x + wd * up, y + fs * .4); g.stroke(); } }
    g.letterSpacing = '0px'; x += wd + fs * .32;
  });
  g.restore();
}

// ---------- tag + watermark ----------
const TAG = 'WAAYO #10';
function brand() {
  g.save(); g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = '800 30px Mont'; const tw = g.measureText(TAG).width + 28;
  g.fillStyle = BLUE; g.fillRect(W - 50 - tw, 60, tw, 48); g.fillStyle = '#fff'; g.fillText(TAG, W - 64, 86);
  g.globalAlpha = .7; if (window.drawIcon) window.drawIcon(g, W - 160, 140, 26, { shadow: false });
  g.font = '800 18px Mont'; g.letterSpacing = '4px'; g.fillStyle = '#fff'; g.fillText('FAHAAN', W - 50, 142); g.restore();
}

// ---------- frame ----------
window.render = function (t) {
  g.fillStyle = BG; g.fillRect(0, 0, W, H);
  let i = S.findIndex((s) => t >= s.a && t < s.b); if (i < 0) i = S.length - 1;
  const s = S[i], prev = S[i - 1], lt = t - s.a;
  if (s.inn === 'slide' && prev && lt < SLIDE) { const e = eio(lt / SLIDE); drawShot(prev, t, -W * e); drawShot(s, t, W * (1 - e)); }
  else drawShot(s, t, 0);
  note(t); numbers(t); labels(t); captions(t); brand();
};

// ---------- sound events ----------
const EV = [];
for (const s of SC) EV.push({ t: s.v, type: 'voice', id: s.id });
EV.push({ t: 0, type: 'clink' }, { t: .18, type: 'pour', dur: 1.6, gain: .8 });
for (const s of S.slice(1)) if (s.a < DUR - .2) EV.push({ t: +Math.max(0, s.a - .12).toFixed(3), type: 'swipe', gain: .8 });
for (const s of S) if (s.paper && s.inn !== 'cut') EV.push({ t: +(s.a + .05).toFixed(3), type: 'paper' });
EV.push({ t: wt('s04', 'fiitamiin'), type: 'paper' });
for (const [, , a] of NB) EV.push({ t: +(a + .06).toFixed(3), type: 'thump' });
for (const w of ['birta', 'b']) EV.push({ t: wt('s05', w) - .05, type: 'pop', gain: .7 });
EV.push({ t: T.s03 + .1, type: 'drywind', dur: 4.5, gain: .7 }); // open country under the herd
EV.push({ t: tLoop + .1, type: 'pour', dur: Math.min(1.6, DUR - tLoop - .2), gain: .6 });
for (const e of EV) { if (e.dur) e.dur = Math.round(e.dur * 10) / 10; e.t = Math.round(e.t * 1000) / 1000; }
EV.sort((a, b) => a.t - b.t);
window.EV = EV;
window.TEXTS = LB.flatMap((x) => x.l.filter(Boolean));

Promise.all([document.fonts.load('900 64px Mont'), document.fonts.load('italic 600 44px Play'), document.fonts.load('500 28px Play'), document.fonts.load('700 80px Hand'), document.fonts.load('500 22px Mono')])
  .then(loadAll).then(() => { window.READY = true; });
