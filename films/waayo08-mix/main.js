// Waayo #08 · El Niño — "Fahaan — Somali Archive Documentary".
// One real image at a time (the owner's uploads M1–M7 in media/), Ken Burns on each, hand-drawn marks, the label stack,
// number boxes, the owner's handwritten note, word-by-word captions. Missing media are drawn as labelled placeholders.
const W = 1080, H = 1920, BLUE = '#4189DD', RED = '#D64045', GOLD = '#FFD23F', BG = '#111111', PAPER = '#ECE6D8';
const c = document.getElementById('c'), g = c.getContext('2d');
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const inv = (t, a, b) => cl((t - a) / (b - a)), eo = (x) => 1 - Math.pow(1 - x, 3), eio = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const s = 1.7; x -= 1; return x * x * ((s + 1) * x + s) + 1; };

// ---------- timing (voice) ----------
const SC = window.SC, WORDS = window.WORDS, DUR = window.DUR;
const T = Object.fromEntries(SC.map((s) => [s.id, s.t])), V = Object.fromEntries(SC.map((s) => [s.id, s.v]));
const norm = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
function wt(id, w, n = 0) { const L = WORDS[id].filter((x) => norm(x.w) === norm(w)); return V[id] + L[Math.min(n, L.length - 1)].t0; }
const tLoop = wt('s06', 'sidaas') - 0.1;
const CAP = []; for (const s of SC) for (const x of WORDS[s.id]) CAP.push({ w: x.w.replace(/[‘’']/g, '').replace(/…$/, '…'), t: V[s.id] + x.t0 });

// ---------- media ----------
// Per image: where to look (focus u,v in the image, 0–1) and marks in image coordinates. Tuned once the real files arrive.
const MEDIA = {
  M1: { file: 'media/M1/%04d.jpg', frames: 24, fps: 24, ph: [9, 16], desc: 'Muuqaalkaaga roobka (1 s)', en: 'your rain clip' },
  M2: { file: 'media/M2.jpg', ph: [1, 1], desc: 'NASA Blue Marble', en: 'globe' },
  M3: { file: 'media/M3.jpg', ph: [2, 1], desc: 'NOAA · heerkulka badda (El Niño)', en: 'ocean temperature map' },
  M4: { file: 'media/M4.jpg', ph: [4, 3], desc: 'Sawir taariikhi ah · kalluumeysato', en: 'old engraving, fishermen' },
  M5: { file: 'media/M5.jpg', ph: [4, 5], desc: 'Khariidad taariikhi ah · Geeska Afrika', en: 'historic map, Horn of Africa' },
  M6: { file: 'media/M6.jpg', ph: [3, 2], desc: 'NASA · daadadka Soomaaliya 2023', en: 'satellite flood image' },
  M7: { file: 'media/M7.png', ph: [4, 3], desc: '"El Niño = Wiilka yar"', en: 'your handwritten note' },
};
const MARKS = window.MARKS || {
  // M3: warm water moving east across the Pacific (blue arrow), image coords
  arrowM3: [[.36, .575], [.55, .565], [.80, .55]],
  // M5: the Indian Ocean next to Somalia (red loop) and the Somali coastline (blue line), image coords
  loopM5: { c: [.68, .45], r: [.15, .08] },
  coastM5: [[.608, .298], [.582, .392], [.557, .46], [.52, .507], [.474, .528], [.433, .57], [.40, .606]],
  // M6: the flooded south (red loop)
  loopM6: { c: [.62, .5], r: [.1, .2] },
  focus: { M2: [[.5, .5], [.6, .32]], M3: [[.5, .5], [.5, .5]], M4: [[.5, .5], [.55, .55]], M5: [[.5, .45], [.55, .44]], M6: [[.5, .5], [.55, .52]] },
};
const IMG = {};
function placeholder(key) {
  const m = MEDIA[key], w = 1200, h = Math.round(w * m.ph[1] / m.ph[0]), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const x = cv.getContext('2d'); x.fillStyle = '#2a2d33'; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(255,255,255,.08)'; x.lineWidth = 2; for (let i = 0; i < w; i += 60) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let j = 0; j < h; j += 60) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); }
  x.fillStyle = 'rgba(255,255,255,.85)'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '900 200px Mont'; x.fillText(key, w / 2, h / 2 - 90); x.font = '600 52px Mont'; x.fillText(m.desc, w / 2, h / 2 + 60);
  x.font = '500 38px Mont'; x.fillStyle = 'rgba(255,255,255,.5)'; x.fillText('(placeholder: ' + m.en + ')', w / 2, h / 2 + 130);
  return cv;
}
const load = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
async function loadAll() {
  for (const k of Object.keys(MEDIA)) {
    const m = MEDIA[k];
    if (k === 'M1') {
      const fr = [], HV = window.HAVE || {}; for (let f = 1; f <= Math.min(m.frames, HV.M1 || 0); f++) { const i = await load(m.file.replace('%04d', String(f).padStart(4, '0'))); if (!i) break; fr.push(i); }
      IMG.M1 = fr.length ? fr : [placeholder('M1')]; IMG.M1real = fr.length > 0;
    } else { IMG[k] = ((window.HAVE || {})[k] && (await load(m.file))) || (k === 'M7' ? standInNote() : placeholder(k)); IMG[k + 'real'] = !(IMG[k] instanceof HTMLCanvasElement); }
  }
}
// Stand-in for the owner's handwriting photo (M7): the note typed in a handwriting font on notebook paper. Swap for the real photo.
function standInNote() {
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 360; const x = cv.getContext('2d');
  x.fillStyle = '#f6f1e1'; x.fillRect(0, 0, 640, 360); x.strokeStyle = 'rgba(65,137,221,.28)'; x.lineWidth = 2;
  for (let y = 70; y < 360; y += 54) { x.beginPath(); x.moveTo(0, y); x.lineTo(640, y); x.stroke(); }
  x.strokeStyle = 'rgba(214,64,69,.45)'; x.beginPath(); x.moveTo(70, 0); x.lineTo(70, 360); x.stroke();
  x.fillStyle = '#16233d'; x.font = '700 78px Hand'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  x.fillText('El Niño =', 360, 165); x.fillText('Wiilka yar', 360, 272);
  x.strokeStyle = '#16233d'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(190, 292); x.quadraticCurveTo(360, 282, 540, 296); x.stroke();
  return cv;
}
const im = (k, t) => (k === 'M1' ? IMG.M1[Math.min(IMG.M1.length - 1, Math.floor(t * MEDIA.M1.fps))] : IMG[k]);

// ---------- shots ----------
// full: fills the screen (cover). Otherwise a tilted print on the desk, its shape following the image.
const HAS_M1 = ((window.HAVE || {}).M1 || 0) > 0, OPEN = HAS_M1 ? .8 : 0;
const S = [
  ...(HAS_M1 ? [{ m: 'M1', a: 0, b: .8, full: true, z: [1.0, 1.04] }] : []),
  { m: 'M2', a: OPEN, b: T.s02, full: true, contain: true, z: [1.0, 1.10] },
  { m: 'M3', a: T.s02, b: T.s03, tilt: -.03, z: [1.0, 1.03], pan: true, inn: 'slide', paper: true },
  { m: 'M4', a: T.s03, b: T.s04, tilt: .025, z: [1.0, 1.12], inn: 'slide', paper: true },
  { m: 'M5', a: T.s04, b: T.s05, tilt: -.035, z: [1.0, 1.35], inn: 'cut', paper: true },
  { m: 'M6', a: T.s05, b: T.s06, full: true, z: [1.0, 1.14], inn: 'slide' },
  { m: 'M3', a: T.s06, b: tLoop, tilt: .03, z: [1.0, 1.03], inn: 'slide', paper: true, k: 'la' },
  { m: 'M2', a: tLoop, b: DUR + .01, full: true, contain: true, z: [1.0, 1.10], loop: true },
];
const SLIDE = .26;
function focusOf(s, u) { const f = MARKS.focus[s.m]; if (!f) return [.5, .5]; if (typeof f[0] === 'number') return f; return [lerp(f[0][0], f[1][0], u), lerp(f[0][1], f[1][1], u)]; }
// image placement → returns a mapper image(u,v) → canvas(x,y) in the shot's local frame
function drawShot(s, t, dx) {
  const lt = t - s.a; // the closing globe repeats the opening globe's move
  const span = s.b - s.a, u = s.loop ? 1 - eio(inv(t, s.a + .2, DUR - .04)) : eio(cl(lt / span)), I = im(s.m, lt);
  const z = lerp(s.z[0], s.z[1], u), [fx, fy] = focusOf(s, u);
  g.save(); g.translate(dx, 0);
  let vw, vh, cx = W / 2, cy;
  if (s.full) { vw = W; vh = H; cy = H / 2; }
  else { const ar = I.height / I.width; vw = 960; vh = cl(vw * ar, 560, 1240); cy = 1010; }
  g.translate(cx, cy); if (s.tilt) g.rotate(s.tilt);
  if (!s.full) { g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 50; g.shadowOffsetY = 18; g.fillStyle = PAPER; g.fillRect(-vw / 2 - 14, -vh / 2 - 14, vw + 28, vh + 28); g.restore(); }
  g.beginPath(); g.rect(-vw / 2, -vh / 2, vw, vh); g.clip();
  if (s.contain) { g.fillStyle = '#000'; g.fillRect(-vw / 2, -vh / 2, vw, vh); }
  const k = (s.contain ? Math.min(vw / I.width, vh / I.height) * 1.02 : Math.max(vw / I.width, vh / I.height)) * z, iw = I.width * k, ih = I.height * k;
  let ix = -fx * iw, iy = -fy * ih; if (s.contain) { ix = lerp(-iw / 2, ix, (z - 1) / .1 * .35); iy = lerp(-ih / 2, iy, (z - 1) / .1 * .35) - 120; } else { ix = cl(ix, vw / 2 - iw, -vw / 2); iy = cl(iy, vh / 2 - ih, -vh / 2); }
  g.drawImage(I, ix, iy, iw, ih);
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
function handLine(pts, p, col, arrow) {
  if (p <= 0) return; const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let rem = tot * p; g.save(); g.strokeStyle = col; g.lineWidth = 11; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]);
  let last = pts[0], dir = [1, 0];
  for (let i = 1; i < pts.length && rem > 0; i++) {
    const f = Math.min(1, rem / L[i - 1]), x = lerp(pts[i - 1][0], pts[i][0], f), y = lerp(pts[i - 1][1], pts[i][1], f);
    // a slight hand wobble
    const n = 6; for (let j = 1; j <= n; j++) { const q = j / n * f, xx = lerp(pts[i - 1][0], pts[i][0], q), yy = lerp(pts[i - 1][1], pts[i][1], q); g.lineTo(xx + Math.sin((i * 7 + j) * 1.3) * 2.5, yy + Math.cos((i * 5 + j) * 1.7) * 2.5); }
    dir = [pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]; last = [x, y]; rem -= L[i - 1];
  }
  g.stroke();
  if (arrow && p > .97) { const a = Math.atan2(dir[1], dir[0]), h = 44; g.beginPath(); g.moveTo(last[0] - h * Math.cos(a - .5), last[1] - h * Math.sin(a - .5)); g.lineTo(...last); g.lineTo(last[0] - h * Math.cos(a + .5), last[1] - h * Math.sin(a + .5)); g.stroke(); }
  g.restore();
}
function marks(s, t, P, iw, ih) {
  if (s.m === 'M3' && !s.k) handLine(MARKS.arrowM3.map(P), inv(t, wt('s02', 'biyaha'), wt('s02', 'guura') + .2), BLUE, true);
  if (s.m === 'M5') { handLoop(P, MARKS.loopM5, iw, ih, inv(t, wt('s04', 'badweynta') , wt('s04', 'badweynta') + 1.0), RED); handLine(MARKS.coastM5.map(P), inv(t, wt('s04', 'soomaaliya'), wt('s04', 'soomaaliya') + 1.0), BLUE, false); }
  if (s.m === 'M6') handLoop(P, MARKS.loopM6, iw, ih, inv(t, wt('s05', 'daadad'), wt('s05', 'daadad') + 1.0), RED);
}

// ---------- labels ----------
const LB = [
  { t: 0, set: true, l: ['EL NIÑO', 'Badweynta Baasifigga', 'Khariidad · Natural Earth'] },
  { t: T.s02, l: ['BIYO KULUL', 'Badweynta Baasifigga', 'Xog · NOAA'] },
  { t: T.s03, l: ['2–7 SANO KASTA', 'El Niño · 1980–2025', 'Xog · NOAA (ONI)'] },
  { t: wt('s03', 'magaceeda') - .1, l: ['WIILKA YAR', 'Kalluumeysatada Koonfur Ameerika', 'Sawir taariikhi ah · Juan & Ulloa, 1748'] },
  { t: T.s04, l: ['DEYR', 'Badweynta Hindiya · Okt–Dis', 'Xog · Univ. of Bristol'] },
  { t: T.s05, l: ['DAADADKII 2023', 'Beledweyne, Soomaaliya · Nof 2023', 'Sawir dayax-gacmeed · NASA Landsat'] },
  { t: wt('s05', 'sannadkan') - .1, l: ['SANNADKAN', 'Koonfurta daad · Waqooyiga abaar', 'Xog · FAO · NRC'] },
  { t: T.s06, l: ['LA NIÑA', 'Badweynta Baasifigga · 2025', 'Xog · NOAA · FAO'] },
  { t: tLoop, set: true, l: ['EL NIÑO', 'Badweynta Baasifigga', 'Khariidad · Natural Earth'] },
];
const LF = ['900 72px Mont', 'italic 700 52px Play', '600 36px Play'], LY = [140, 254, 348], LH = [104, 82, 58], LP = [28, 24, 18];
const LC = [['#fff', BLUE], ['#fff', '#000'], ['#111', '#fff']];
function box(i, text, p) {
  g.font = LF[i]; const w = g.measureText(text).width + LP[i] * 2, x = 56 - (1 - eo(p)) * (w + 90);
  g.fillStyle = LC[i][1]; g.fillRect(x, LY[i], w, LH[i]); g.fillStyle = LC[i][0]; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(text, x + LP[i], LY[i] + LH[i] / 2 + 2);
}
function labels(t) {
  let k = 0; for (let i = 0; i < LB.length; i++) if (LB[i].t <= t) k = i;
  const cur = LB[k], prev = LB[k - 1], lt = t - cur.t;
  for (let i = 0; i < 3; i++) {
    const txt = cur.l[i]; if (!txt) continue;
    const same = prev && prev.l[i] === txt;
    const p = cur.set || same ? 1 : inv(lt, i * .12, i * .12 + .38);
    box(i, txt, p);
  }
}

// ---------- number boxes ----------
function numBox(text, sub, p, x, y, rot) {
  if (p <= 0) return; const s = back(cl(p)); g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.font = '900 104px Mont'; const w = Math.max(360, g.measureText(text).width + 70);
  g.fillStyle = BLUE; g.fillRect(-w / 2, -76, w, 152); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 6);
  if (sub) { g.font = '800 36px Mont'; const sw = g.measureText(sub).width + 36; g.fillStyle = BLUE; g.fillRect(-w / 2, 76, sw, 58); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(sub, -w / 2 + 18, 107); }
  g.restore();
}
function numbers(t) {
  const a = wt('s03', '2'), b = wt('s03', '9');
  const fade = 1 - inv(t, T.s04 - .2, T.s04);
  if (t >= a - .12 && t < b - .12) numBox('2–7', 'SANO', inv(t, a - .12, a + .2), 330, 1480, -.02);
  if (t >= b - .12 && t < wt('s03', 'magaceeda') - .1) numBox('9–12', 'BILOOD', inv(t, b - .12, b + .2), 330, 1480, .015);
  const m = wt('s05', 'barakiciyeen');
  if (t >= m - .1 && t < wt('s05', 'sannadkan') - .1) numBox('1.2 MILYAN', 'QOF BARAKACAY · 2023', inv(t, m - .1, m + .22), 540, 1480, -.015);
  if (t >= T.s06 + .15 && t < wt('s06', 'deyr') - .1) numBox('2025', 'LA NIÑA', inv(t, T.s06 + .15, T.s06 + .45), 330, 1480, .02);
}

// ---------- the owner's handwritten note (M7) ----------
function note(t) {
  const a = wt('s03', 'wiilka') - .15; if (t < a || t >= T.s04) return;
  const p = eo(inv(t, a, a + .35)), I = IMG.M7, w = 430, h = w * I.height / I.width;
  g.save(); g.translate(lerp(W + 300, 790, p), 720); g.rotate(.07);
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 22; g.shadowOffsetY = 8; g.drawImage(I, -w / 2, -h / 2, w, h); g.shadowColor = 'transparent';
  g.fillStyle = 'rgba(232,222,186,.8)'; g.fillRect(-60, -h / 2 - 16, 120, 34); g.restore();
}

// ---------- captions ----------
// "Field-notes" captions: the spoken phrase on a cream index card in a serif, the word being said swept with a gold
// highlighter, key terms in blue small caps with a hand-drawn underline (a glossary term), a "§" scene number like a textbook.
const KEYW = /^(el|niño|niña|la|deyr|deyrta|baasifigga|hindiya|soomaaliya|wiilka|yar|milyan|koonfurta|waqooyiga|daad|abaar|\d[\d–.]*)$/i;
const PHR = []; // phrases: up to 4 words, breaking after punctuation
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
function hiStroke(x, y, w, h, p, seed) { // a gold highlighter swipe, drawn on left→right
  if (p <= 0) return; const ww = w * eo(cl(p));
  g.save(); g.fillStyle = 'rgba(255,210,63,.88)'; g.beginPath();
  const j = (k) => Math.sin(seed * 12.9 + k * 7.1) * 4;
  g.moveTo(x - 6, y - h / 2 + j(1)); g.lineTo(x + ww + 4, y - h / 2 + 3 + j(2)); g.lineTo(x + ww + 8, y + h / 2 + j(3)); g.lineTo(x - 8, y + h / 2 - 2 + j(4)); g.closePath(); g.fill(); g.restore();
}
function captions(t) {
  const P = PHR.find((p) => t >= p.a && t < p.b); if (!P) return;
  const lt = t - P.a, inP = eo(inv(lt, 0, .18)), outP = 1 - inv(t, P.b - .1, P.b);
  if (outP <= 0) return;
  const fontOf = (w, fs) => (w.key ? `900 ${fs * .86}px Play` : `800 ${fs}px Play`);
  const disp = (w) => (w.key ? w.w.toUpperCase() : w.w);
  let fs = 88; const meas = () => P.ws.reduce((a, w) => { g.font = fontOf(w, fs); if (w.key) g.letterSpacing = '3px'; const m = g.measureText(disp(w)).width; g.letterSpacing = '0px'; return a + m; }, 0) + (P.ws.length - 1) * fs * .32;
  while (meas() > 860 && fs > 48) fs -= 2;
  const tw = meas(), cw = tw + 120, ch = fs * 1.7, cx = W / 2, cy = 1700;
  g.save(); g.globalAlpha = outP; g.translate(cx, cy + (1 - inP) * 40); g.rotate(-.012 + .006 * Math.sin(P.a * 3)); g.scale(.94 + .06 * inP, .94 + .06 * inP);
  // the card
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 26; g.shadowOffsetY = 10; g.fillStyle = '#f4efe2'; g.fillRect(-cw / 2, -ch / 2, cw, ch); g.shadowColor = 'transparent';
  g.fillStyle = BLUE; g.fillRect(-cw / 2, -ch / 2, 10, ch); // margin rule
  g.strokeStyle = 'rgba(214,64,69,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-cw / 2 + 44, -ch / 2); g.lineTo(-cw / 2 + 44, ch / 2); g.stroke();
  g.fillStyle = 'rgba(17,17,17,.55)'; g.font = '500 22px Mono'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('§' + P.sec, -cw / 2 + 27, -ch / 2 + 24);
  // the words
  let x = -tw / 2 + 22; const y = 4;
  P.ws.forEach((w, i) => {
    g.font = fontOf(w, fs); if (w.key) g.letterSpacing = '3px'; const wd = g.measureText(disp(w)).width;
    const said = t >= w.t, cur = said && (i === P.ws.length - 1 || t < P.ws[i + 1].t);
    if (cur) hiStroke(x, y, wd, fs * .8, inv(t, w.t, w.t + .14), i + P.a);
    g.fillStyle = w.key ? (said ? '#16233d' : 'rgba(65,137,221,.45)') : (said ? '#111' : 'rgba(17,17,17,.32)');
    if (w.key && !said) g.fillStyle = 'rgba(30,70,140,.4)'; else if (w.key) g.fillStyle = '#1d4f9c';
    g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(disp(w), x, y + 2);
    if (w.key) { // the glossary underline, drawn on
      const up = inv(t, w.t, w.t + .3); if (up > 0) { g.strokeStyle = '#1d4f9c'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y + fs * .42); g.quadraticCurveTo(x + wd * up / 2, y + fs * .42 + 5, x + wd * up, y + fs * .4); g.stroke(); }
    }
    g.letterSpacing = '0px'; x += wd + fs * .32;
  });
  g.restore();
}

// ---------- tag + watermark ----------
function brand() {
  g.save(); g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = '800 30px Mont'; const tw = g.measureText('WAAYO #08').width + 28;
  g.fillStyle = BLUE; g.fillRect(W - 50 - tw, 60, tw, 48); g.fillStyle = '#fff'; g.fillText('WAAYO #08', W - 64, 86);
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
EV.push({ t: 0, type: 'clink' }, { t: .05, type: 'rain', dur: 2.6, gain: 1.3 });
for (const s of S.slice(1)) EV.push({ t: +Math.max(0, s.a - .12).toFixed(3), type: 'swipe', gain: .8 });
for (const s of S) if (s.paper) EV.push({ t: +(s.a + .05).toFixed(3), type: 'paper' });
EV.push({ t: wt('s03', 'wiilka') - .1, type: 'paper' });
for (const tt of [wt('s03', '2') - .05, wt('s03', '9') - .05, wt('s05', 'barakiciyeen'), T.s06 + .25]) EV.push({ t: +tt.toFixed(3), type: 'thump' });
EV.push({ t: T.s02 + .1, type: 'sea', dur: T.s03 - T.s02, gain: .9 }, { t: T.s02 + .1, type: 'wind', dur: 5, gain: .5 });
EV.push({ t: T.s03 + .1, type: 'sea', dur: T.s04 - T.s03, gain: .6 });
EV.push({ t: T.s04 + .1, type: 'sea', dur: T.s05 - T.s04, gain: .7 }, { t: wt('s04', 'roob') - .3, type: 'rain', dur: T.s05 - wt('s04', 'roob') + .4, gain: .8 });
EV.push({ t: T.s05 + .1, type: 'rain', dur: T.s06 - T.s05, gain: 1.0 });
EV.push({ t: T.s06 + .1, type: 'drywind', dur: tLoop - T.s06, gain: .7 }, { t: tLoop, type: 'air', dur: DUR - tLoop, gain: .8 }, { t: DUR - .5, type: 'rain', dur: .6, gain: .8 });
for (const e of EV) { if (e.dur) e.dur = Math.round(e.dur * 10) / 10; e.t = Math.round(e.t * 1000) / 1000; }
EV.sort((a, b) => a.t - b.t);
window.EV = EV;
window.TEXTS = LB.flatMap((x) => x.l.filter(Boolean));

Promise.all([document.fonts.load('900 64px Mont'), document.fonts.load('italic 600 44px Play'), document.fonts.load('500 28px Play'), document.fonts.load('700 80px Hand'), document.fonts.load('500 22px Mono'), document.fonts.load('700 40px Cond')])
  .then(loadAll).then(() => { window.READY = true; });
