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
  arrowM3: [[.30, .52], [.48, .50], [.66, .49]],
  // M5: the Indian Ocean next to Somalia (red loop) and the Somali coastline (blue line), image coords
  loopM5: { c: [.70, .58], r: [.12, .09] },
  coastM5: [[.52, .30], [.62, .36], [.66, .44], [.62, .56], [.55, .68], [.48, .76]],
  // M6: the flooded south (red loop)
  loopM6: { c: [.45, .60], r: [.18, .12] },
  focus: { M2: [.5, .5], M3: [[.38, .5], [.62, .5]], M4: [[.5, .5], [.5, .45]], M5: [[.5, .5], [.6, .5]], M6: [[.5, .5], [.48, .58]] },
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
    } else { IMG[k] = ((window.HAVE || {})[k] && (await load(m.file))) || placeholder(k); IMG[k + 'real'] = !(IMG[k] instanceof HTMLCanvasElement); }
  }
}
const im = (k, t) => (k === 'M1' ? IMG.M1[Math.min(IMG.M1.length - 1, Math.floor(t * MEDIA.M1.fps))] : IMG[k]);

// ---------- shots ----------
// full: fills the screen (cover). Otherwise a tilted print on the desk, its shape following the image.
const S = [
  { m: 'M1', a: 0, b: .8, full: true, z: [1.0, 1.04] },
  { m: 'M2', a: .8, b: T.s02, full: true, z: [1.0, 1.10] },
  { m: 'M3', a: T.s02, b: T.s03, tilt: -.03, z: [1.12, 1.18], pan: true, inn: 'slide', paper: true },
  { m: 'M4', a: T.s03, b: T.s04, tilt: .025, z: [1.0, 1.12], inn: 'slide', paper: true },
  { m: 'M5', a: T.s04, b: T.s05, tilt: -.035, z: [1.0, 1.35], inn: 'cut', paper: true },
  { m: 'M6', a: T.s05, b: T.s06, full: true, z: [1.0, 1.14], inn: 'slide' },
  { m: 'M3', a: T.s06, b: tLoop, tilt: .03, z: [1.05, 1.12], inn: 'slide', paper: true, k: 'la' },
  { m: 'M2', a: tLoop, b: DUR + .01, full: true, z: [1.0, 1.10], loop: true },
];
const SLIDE = .26;
function focusOf(s, u) { const f = MARKS.focus[s.m]; if (!f) return [.5, .5]; if (typeof f[0] === 'number') return f; return [lerp(f[0][0], f[1][0], u), lerp(f[0][1], f[1][1], u)]; }
// image placement → returns a mapper image(u,v) → canvas(x,y) in the shot's local frame
function drawShot(s, t, dx) {
  const lt = s.loop ? (t - s.a) + (.8 - .8) : t - s.a; // the closing globe repeats the opening globe's move
  const span = s.loop ? (T.s02 - .8) : (s.b - s.a), u = eio(cl(lt / span)), I = im(s.m, lt);
  const z = lerp(s.z[0], s.z[1], u), [fx, fy] = focusOf(s, u);
  g.save(); g.translate(dx, 0);
  let vw, vh, cx = W / 2, cy;
  if (s.full) { vw = W; vh = H; cy = H / 2; }
  else { const ar = I.height / I.width; vw = 960; vh = cl(vw * ar, 560, 1240); cy = 1010; }
  g.translate(cx, cy); if (s.tilt) g.rotate(s.tilt);
  if (!s.full) { g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 50; g.shadowOffsetY = 18; g.fillStyle = PAPER; g.fillRect(-vw / 2 - 14, -vh / 2 - 14, vw + 28, vh + 28); g.restore(); }
  g.beginPath(); g.rect(-vw / 2, -vh / 2, vw, vh); g.clip();
  const k = Math.max(vw / I.width, vh / I.height) * z, iw = I.width * k, ih = I.height * k;
  let ix = -fx * iw, iy = -fy * ih; ix = cl(ix, vw / 2 - iw, -vw / 2); iy = cl(iy, vh / 2 - ih, -vh / 2);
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
  if (s.m === 'M6') handLoop(P, MARKS.loopM6, iw, ih, inv(t, wt('s05', 'koonfurta') - .05, wt('s05', 'koonfurta') + .9), RED);
}

// ---------- labels ----------
const LB = [
  { t: 0, set: true, l: ['EL NIÑO', 'Badweynta Baasifigga', null] },
  { t: .8, l: ['EL NIÑO', 'Badweynta Baasifigga', 'Sawir · NASA'], only3: true },
  { t: T.s02, l: ['BIYO KULUL', 'Badweynta Baasifigga', 'Khariidad · NOAA'] },
  { t: T.s03, l: ['WIILKA YAR', 'Kalluumeysatada Koonfur Ameerika', 'Sawir taariikhi ah'] },
  { t: T.s04, l: ['DEYR', 'Badweynta Hindiya · Okt–Dis', 'Khariidad taariikhi ah'] },
  { t: T.s05, l: ['DAADADKII 2023', 'Soomaaliya', 'Sawir dayax-gacmeed · NASA'] },
  { t: wt('s05', 'sannadkan') - .1, l: ['SANNADKAN', 'Koonfurta daad · Waqooyiga abaar', 'Sawir dayax-gacmeed · NASA'], keep3: true },
  { t: T.s06, l: ['LA NIÑA', 'Badweynta Baasifigga · 2025', 'Khariidad · NOAA'] },
  { t: tLoop, set: true, l: ['EL NIÑO', 'Badweynta Baasifigga', 'Sawir · NASA'] },
];
const LF = ['900 62px Mont', 'italic 600 42px Play', '500 28px Play'], LY = [150, 248, 326], LH = [90, 70, 46], LP = [26, 22, 16];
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
  if (sub) { g.font = '800 28px Mont'; const sw = g.measureText(sub).width + 32; g.fillStyle = BLUE; g.fillRect(-w / 2, 76, sw, 46); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(sub, -w / 2 + 16, 101); }
  g.restore();
}
function numbers(t) {
  const a = wt('s03', '2'), b = wt('s03', '9');
  const fade = 1 - inv(t, T.s04 - .2, T.s04);
  if (t >= a - .12 && t < b - .12) numBox('2–7', 'SANO', inv(t, a - .12, a + .2), 330, 1480, -.02);
  if (t >= b - .12 && t < T.s04) numBox('9–12', 'BILOOD', inv(t, b - .12, b + .2) * fade, 330, 1480, .015);
  const m = wt('s05', 'barakiciyeen');
  if (t >= m - .1 && t < T.s06) numBox('1.2 MILYAN', 'QOF BARAKACAY · 2023', inv(t, m - .1, m + .22) * (1 - inv(t, T.s06 - .2, T.s06)), 540, 1480, -.015);
  if (t >= T.s06 + .15 && t < tLoop) numBox('2025', 'LA NIÑA', inv(t, T.s06 + .15, T.s06 + .45), 330, 1480, .02);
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
function captions(t) {
  let k = -1; for (let i = 0; i < CAP.length; i++) if (CAP[i].t <= t) k = i;
  if (k < 0) return; const line = SC.find((s) => t >= s.v && t <= s.v + s.vd + .35); if (!line) return;
  let first = CAP.findIndex((x) => x.t >= line.v - .001); for (let j = first; j < k; j++) if (/[.:!?]$/.test(CAP[j].w)) first = j + 1;
  const from = Math.max(first, k - 2), shown = CAP.slice(from, k + 1);
  let fs = 84; g.font = `900 ${fs}px Mont`; const wsum = () => shown.reduce((a, w) => a + g.measureText(w.w + ' ').width, 0);
  while (wsum() > 960) { fs -= 4; g.font = `900 ${fs}px Mont`; }
  const ws = shown.map((w) => g.measureText(w.w + ' ').width); let x = (W - wsum() + g.measureText(' ').width) / 2; const y = 1745;
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  shown.forEach((w, i) => {
    const cur = i === shown.length - 1, pop = cur ? back(inv(t, w.t, w.t + .16)) : 1, sc = .86 + .14 * pop;
    g.save(); g.translate(x + ws[i] / 2, y); g.scale(sc, sc);
    g.lineWidth = 15; g.lineJoin = 'round'; g.strokeStyle = 'rgba(0,0,0,.92)'; g.strokeText(w.w, -ws[i] / 2, 0);
    g.fillStyle = cur ? GOLD : '#fff'; g.fillText(w.w, -ws[i] / 2, 0); g.restore(); x += ws[i];
  });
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

Promise.all([document.fonts.load('900 64px Mont'), document.fonts.load('italic 600 44px Play'), document.fonts.load('500 28px Play')])
  .then(loadAll).then(() => { window.READY = true; });
