// Waayo #08 · El Niño — animated scenes for the "mix" version (loaded after main.js; shares its globals).
// 2.5D in the Archive palette (maps are tilted slabs with thickness and shadows, clouds float above with their own shadows): dark #111 ground with a faint chart grid, cream land, Somali blue water, warning red heat,
// gold for dry land and highlights. Real images (NOAA map, 1748 engraving, NASA flood photo) stay as the "proof" moments.
const CREAM = '#E9E2D0', INK = '#111111', SEA = '#16212c', SEA2 = '#1b2a38', MONO = (s) => `700 ${s}px Cond`;
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ease = eio;

// ---------- shared drawing helpers ----------
function chartGrid() {
  g.save(); g.strokeStyle = 'rgba(236,226,208,.05)'; g.lineWidth = 1;
  for (let x = 0; x <= W; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0; y <= H; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.restore();
}
function monoLabel(text, x, y, size = 24, col = 'rgba(236,226,208,.85)', align = 'center', p = 1, spacing = 2) {
  if (p <= 0) return; size = Math.round(Math.max(30, size * 1.7));
  g.save(); g.globalAlpha *= cl(p); g.font = `700 ${size}px Cond`; g.letterSpacing = (spacing ? 2.5 : .5) + 'px'; g.textAlign = align; g.textBaseline = 'middle';
  if (!/^#1|rgba\(17/.test(col)) { g.strokeStyle = 'rgba(17,17,17,.9)'; g.lineWidth = size * .28; g.lineJoin = 'round'; g.strokeText(text, x, y); }
  g.fillStyle = col; g.fillText(text, x, y); g.restore();
}
function pill(text, x, y, bg, fg, p, size = 30) { // a label box (the label-stack grammar), popping in, with a drop shadow
  if (p <= 0) return; size = Math.round(size * 1.35); const s = back(cl(p)); g.save(); g.translate(x, y); g.scale(s, s); g.font = `900 ${size}px Mont`;
  const w = g.measureText(text).width + size * .9, h = size * 1.6;
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 18; g.shadowOffsetY = 8; g.fillStyle = bg; g.fillRect(-w / 2, -h / 2, w, h); g.shadowColor = 'transparent';
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 2); g.restore();
}
// a pill on a thin pole, standing up off the ground point (gx, gy)
function pinPill(text, gx, gy, lift, bg, fg, p, size = 30) {
  if (p <= 0) return; const e = eo(cl(p)), top = gy - lift * e;
  g.save(); g.globalAlpha *= cl(p * 3); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(gx, gy, 16, 6, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = bg; g.lineWidth = 4; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx, top); g.stroke();
  g.fillStyle = bg; g.beginPath(); g.arc(gx, gy, 7, 0, Math.PI * 2); g.fill(); g.restore();
  pill(text, gx, top - size * .8, bg, fg, p, size);
}
const PUFFS = [[-1, .2, .55], [-.35, -.25, .75], [.35, -.1, .65], [.95, .25, .5], [0, .35, .6]];
function cloud(x, y, s, a = 1) { // a puffy cloud with a dark outline, lit from above, shaded blue-grey underneath
  if (a <= 0) return; g.save(); g.globalAlpha *= a;
  g.fillStyle = INK; for (const [dx, dy, r] of PUFFS) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s + 5, 0, Math.PI * 2); g.fill(); }
  const gr = g.createLinearGradient(0, y - s * .9, 0, y + s * .9); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.55, '#e8ecf1'); gr.addColorStop(1, '#9fb0c4');
  g.fillStyle = gr; for (const [dx, dy, r] of PUFFS) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x - .45 * s, y - .5 * s, .22 * s, 0, Math.PI * 2); g.fill();
  g.restore();
}
function groundShadow(x, y, rx, ry, a = .32) { if (a <= 0) return; g.save(); g.fillStyle = `rgba(0,0,0,${a})`; g.filter = 'blur(6px)'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
function rainFrom(x0, x1, yTop, yBot, t, dens, a = 1, seed = 0) {
  if (a <= 0) return; g.save(); g.strokeStyle = BLUE; g.lineWidth = 3; g.lineCap = 'round'; g.globalAlpha *= a;
  for (let i = 0; i < dens; i++) { const x = lerp(x0, x1, hash(i + seed)), sp = 900 + hash(i + 9) * 500, y = yTop + ((hash(i + 3) * 1000 + t * sp) % (yBot - yTop));
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6, y + 26); g.stroke(); }
  g.restore();
}
function sun(x, y, r, p, t) {
  if (p <= 0) return; g.save(); g.translate(x, y); g.scale(back(cl(p)), back(cl(p))); g.rotate(t * .4);
  g.fillStyle = GOLD; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 6; g.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35); g.lineTo(Math.cos(a) * r * 1.75, Math.sin(a) * r * 1.75); g.stroke(); }
  g.restore();
}
function arrowL(x, y, len, w, a, phase) { // a wind arrow pointing west (left), with moving dashes
  if (a <= 0 || len < 4) return; g.save(); g.globalAlpha *= a; g.strokeStyle = CREAM; g.fillStyle = CREAM; g.lineWidth = w; g.lineCap = 'round';
  g.setLineDash([len * .22, len * .1]); g.lineDashOffset = phase; g.beginPath(); g.moveTo(x + len, y); g.lineTo(x + w * 2, y); g.stroke(); g.setLineDash([]);
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * 3.4, y - w * 2.2); g.lineTo(x + w * 3.4, y + w * 2.2); g.closePath(); g.fill(); g.restore();
}

// ---------- faceless figures in Somali dress (no facial features), shaded, outlined, with props ----------
const SKIN = ['#8a5636', '#744529', '#9a6743', '#6b3f25', '#82502f'];
const OL = 'rgba(17,17,17,.6)';
function grad(x0, x1, c1, c2) { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2); return gr; }
function shape(pts, fill, ol = true, close = true) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); g.fillStyle = fill; g.fill(); if (ol) { g.strokeStyle = OL; g.lineWidth = 2; g.stroke(); } }
function jerrycan(x, y, u) { // the yellow water can every displaced family carries
  g.save(); g.translate(x, y); g.fillStyle = grad(-u, u, '#ffe06a', '#d9a90f'); g.strokeStyle = OL; g.lineWidth = 2;
  g.beginPath(); g.roundRect(-u * .85, 0, u * 1.7, u * 2.1, u * .25); g.fill(); g.stroke();
  g.fillStyle = '#c9980c'; g.fillRect(-u * .55, u * .5, u * 1.1, u * .12); g.fillRect(-u * .55, u * 1.2, u * 1.1, u * .12);
  g.fillStyle = '#2b2b2b'; g.fillRect(u * .35, -u * .25, u * .3, u * .3); g.restore();
}
function bundle(x, y, u, c1, c2) { // a cloth bundle, knotted on top, striped
  g.save(); g.translate(x, y); g.beginPath(); g.ellipse(0, 0, u * 1.7, u * .85, 0, 0, Math.PI * 2); g.fillStyle = grad(-u * 1.7, u * 1.7, c1, c2); g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke();
  g.save(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = u * .16; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(k * u * .55 - u * .3, -u); g.lineTo(k * u * .55 + u * .3, u); g.stroke(); } g.restore();
  g.fillStyle = c2; g.beginPath(); g.moveTo(-u * .3, -u * .7); g.lineTo(0, -u * 1.25); g.lineTo(u * .35, -u * .7); g.closePath(); g.fill(); g.stroke(); g.restore();
}
function person(x, y, h, kind, t, dir = 1, seed = 0) {
  const u = h / 10, ph = t * 6.5 + seed * 1.9, sw = Math.sin(ph) * .55, bob = Math.abs(Math.cos(ph)) * u * .22, skin = SKIN[seed % SKIN.length];
  groundShadow(x, y + 2, u * 2.8, u * .65, .5);
  g.save(); g.translate(x, y - bob); g.scale(dir, 1); g.lineCap = g.lineJoin = 'round';
  const head = (hy = -8.9) => { g.fillStyle = grad(-u, u, skin, '#4a2a17'); g.beginPath(); g.arc(0, u * hy, u * .95, 0, Math.PI * 2); g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke(); };
  const leg = (s, top, col) => { const fx = s * u * .4 + sw * s * u * 1.25; g.strokeStyle = col; g.lineWidth = u * .6; g.beginPath(); g.moveTo(s * u * .4, top); g.lineTo(fx, -u * .2); g.stroke();
    g.fillStyle = '#3b2a1e'; g.beginPath(); g.ellipse(fx + u * .25, -u * .08, u * .5, u * .17, 0, 0, Math.PI * 2); g.fill(); };
  const arm = (sx, sy, ang, len, col, w = .5) => { const ex = sx + Math.sin(ang) * len, ey = sy + Math.cos(ang) * len; g.strokeStyle = col; g.lineWidth = u * w; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke(); g.fillStyle = skin; g.beginPath(); g.arc(ex, ey, u * .3, 0, Math.PI * 2); g.fill(); return [ex, ey]; };
  const hem = Math.sin(ph) * u * .35;
  if (kind === 'woman' || kind === 'jilbaab' || kind === 'child') {
    const k = kind === 'child' ? .62 : 1;
    leg(-1, -u * .9, skin); leg(1, -u * .9, skin);
    const dress = kind === 'woman' ? ['#e2575c', '#9c2b31'] : kind === 'child' ? ['#5fae6b', '#2f7a3e'] : ['#4f97e6', '#24569c'];
    const top = kind === 'jilbaab' ? -u * 9.6 : -u * 7.7;
    // back arm
    arm(-u * 1.0, -u * 7.2, -sw * .9 - .15, u * 3.3, dress[1], .55);
    // body: a flared dirac / jilbaab with a swaying hem, folds and a printed pattern
    shape([[-u * 1.05, top], [u * 1.05, top], [u * 2.2 + hem, -u * .7], [u * .8 + hem, -u * .45], [-u * .8 + hem, -u * .45], [-u * 2.2 + hem, -u * .7]], grad(-u * 2.2, u * 2.2, dress[0], dress[1]));
    g.save(); g.clip();
    if (kind === 'woman') { g.fillStyle = 'rgba(255,210,63,.75)'; for (let a = 0; a < 9; a++) for (let b = 0; b < 4; b++) { g.beginPath(); g.arc(-u * 1.8 + b * u * 1.2 + (a % 2) * u * .6, -u * 7 + a * u * .75, u * .14, 0, Math.PI * 2); g.fill(); } }
    if (kind === 'child') { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-u * 3, -u * 3.2, u * 6, u * .35); }
    g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 2; for (const fx of [-.9, 0, .9]) { g.beginPath(); g.moveTo(fx * u * .6, -u * 6); g.quadraticCurveTo(fx * u * 1.2 + hem * .5, -u * 3, fx * u * 1.7 + hem, -u * .6); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-u * 3, -u * 1.25, u * 6, u * .6); // the gorgorad showing at the hem
    g.restore();
    head(kind === 'child' ? -8.75 : -8.9);
    if (kind === 'woman') { // garbasaar over head and shoulders, with a fringe
      shape([[-u * 1.35, -u * 9.9], [0, -u * 11.05], [u * 1.35, -u * 9.7], [u * 1.7, -u * 5.4], [-u * .1, -u * 6.7], [-u * 1.45, -u * 8.2]], grad(-u * 1.5, u * 1.7, '#ffe27a', '#d7a514'));
      g.strokeStyle = '#d7a514'; g.lineWidth = 2; for (let f = 0; f < 6; f++) { const fx = lerp(-u * .1, u * 1.7, f / 5), fy = lerp(-u * 6.7, -u * 5.4, f / 5); g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + hem * .3, fy + u * .45); g.stroke(); }
    } else if (kind === 'jilbaab') { g.fillStyle = grad(-u * 1.4, u * 1.4, '#3c7fd0', '#1f4c8c'); g.beginPath(); g.arc(0, -u * 8.85, u * 1.3, Math.PI * .85, Math.PI * 2.15); g.lineTo(u * 1.9, -u * 6.4); g.lineTo(-u * 1.9, -u * 6.4); g.closePath(); g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke(); }
    else { g.fillStyle = '#1d140d'; for (const hx of [-.55, .55]) { g.beginPath(); g.arc(hx * u, -u * 9.65, u * .42, 0, Math.PI * 2); g.fill(); } }
    // front arm: the woman carries a jerrycan, the jilbaab holds out a hand to the child, the child reaches up
    if (kind === 'woman') { const [hx, hy] = arm(u * 1.0, -u * 7.2, sw * .5 + .05, u * 3.2, dress[0], .55); jerrycan(hx, hy, u * .95); }
    else if (kind === 'jilbaab') arm(u * 1.0, -u * 7.2, .55 + sw * .1, u * 3.4, '#2f68b4', .6);
    else arm(u * .9, -u * 7.0, 2.4, u * 2.6, skin, .5);
    if (kind !== 'child') bundle(0, -u * 10.6 - (kind === 'jilbaab' ? u * .5 : 0), u, kind === 'woman' ? '#3b6fb8' : '#b0473c', kind === 'woman' ? '#22457d' : '#7b2a22');
  } else {
    const elder = kind === 'elder';
    leg(-1, -u * 1.2, skin); leg(1, -u * 1.2, skin);
    g.rotate(elder ? .06 : 0);
    arm(-u * 1.05, -u * 7.3, -sw * .8 - .1, u * 3.2, elder ? '#e9e4d6' : '#f2ede0', .55);
    if (elder) shape([[-u * 1.15, -u * 7.7], [u * 1.15, -u * 7.7], [u * 1.5 + hem * .4, -u * 1.1], [-u * 1.5 + hem * .4, -u * 1.1]], grad(-u * 1.5, u * 1.5, '#fbf8ef', '#cfc8b5')); // khamiis
    else {
      shape([[-u * 1.15, -u * 7.7], [u * 1.15, -u * 7.7], [u * 1.25, -u * 4.3], [-u * 1.25, -u * 4.3]], grad(-u * 1.25, u * 1.25, '#fbf8ef', '#cfc8b5')); // shirt
      shape([[-u * .45, -u * 7.7], [0, -u * 7.0], [u * .45, -u * 7.7]], '#e2dccb'); // collar
      // macawis: blue plaid with a hem band
      shape([[-u * 1.3, -u * 4.5], [u * 1.3, -u * 4.5], [u * 1.45 + hem * .3, -u * 1.0], [-u * 1.45 + hem * .3, -u * 1.0]], grad(-u * 1.4, u * 1.4, '#4f97e6', '#24569c'));
      g.save(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = u * .12; for (let q = 0; q < 6; q++) { g.beginPath(); g.moveTo(-u * 1.5, -u * 4.3 + q * u * .6); g.lineTo(u * 1.6, -u * 4.3 + q * u * .6); g.stroke(); g.beginPath(); g.moveTo(-u * 1.3 + q * u * .55, -u * 4.6); g.lineTo(-u * 1.3 + q * u * .55, -u * .9); g.stroke(); }
      g.strokeStyle = 'rgba(17,17,17,.4)'; g.lineWidth = u * .09; for (let q = 0; q < 6; q++) { g.beginPath(); g.moveTo(-u * 1.5, -u * 4.0 + q * u * .6); g.lineTo(u * 1.6, -u * 4.0 + q * u * .6); g.stroke(); }
      g.fillStyle = '#ffd23f'; g.fillRect(-u * 2, -u * 1.55, u * 4, u * .35); g.restore();
    }
    head(-8.95);
    // koofiyad with embroidery
    g.fillStyle = '#f7f3e8'; g.beginPath(); g.ellipse(0, -u * 9.5, u * 1.0, u * .55, 0, Math.PI, 0); g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke();
    g.fillStyle = elder ? '#3b8a5a' : '#d64045'; for (let q = -2; q <= 2; q++) { g.beginPath(); g.arc(q * u * .33, -u * 9.62, u * .09, 0, Math.PI * 2); g.fill(); }
    // shaal: striped, draped over the shoulder
    g.strokeStyle = '#c8333a'; g.lineWidth = u * .55; g.beginPath(); g.moveTo(-u * 1.1, -u * 7.6); g.quadraticCurveTo(u * .1, -u * 6.4, u * .6, -u * 3.9); g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = u * .12; g.setLineDash([u * .3, u * .3]); g.beginPath(); g.moveTo(-u * 1.1, -u * 7.6); g.quadraticCurveTo(u * .1, -u * 6.4, u * .6, -u * 3.9); g.stroke(); g.setLineDash([]);
    if (elder) { const [hx, hy] = arm(u * 1.0, -u * 7.2, .35, u * 3.0, '#e9e4d6', .55); g.strokeStyle = '#7a5532'; g.lineWidth = u * .32; g.beginPath(); g.moveTo(hx, hy - u * 1.4); g.lineTo(hx + u * .6, 0); g.stroke(); } // ul
    else { arm(u * 1.0, -u * 7.2, Math.PI * .92, u * 2.6, '#f2ede0', .55); // arm up holding a sack on the shoulder
      g.save(); g.translate(u * 1.3, -u * 9.2); g.rotate(.25); g.fillStyle = grad(-u * 1.4, u * 1.4, '#d8c49a', '#a48a58'); g.beginPath(); g.ellipse(0, 0, u * 1.5, u * .95, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke();
      g.strokeStyle = 'rgba(80,60,30,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-u * .9, -u * .3); g.lineTo(u * .9, -u * .1); g.stroke(); g.restore(); }
  }
  g.restore();
}
// props standing on the map (scaled by depth): an acacia that dries out, a woven aqal hut, water ripples
function acacia(x, y, s, dry) {
  groundShadow(x + s * .5, y, s * 1.1, s * .22, .35);
  g.save(); g.translate(x, y); g.strokeStyle = '#5a3c22'; g.lineWidth = s * .12; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s * .55); g.lineTo(-s * .35, -s * .9); g.moveTo(0, -s * .55); g.lineTo(s * .4, -s * .95); g.stroke();
  const leaf = dry > .5 ? ['#b8893a', '#7d5a22'] : ['#7fa14a', '#476b26']; g.fillStyle = grad(-s, s, leaf[0], leaf[1]); g.globalAlpha = 1 - dry * .55;
  g.beginPath(); g.ellipse(0, -s * 1.0, s * .95, s * .26, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = OL; g.lineWidth = 1.5; g.stroke(); g.restore();
}
function aqal(x, y, s, flood, t) {
  g.save(); g.translate(x, y); g.fillStyle = grad(-s, s, '#d9b98a', '#8f6b45'); g.beginPath(); g.ellipse(0, 0, s, s * .9, 0, Math.PI, 0); g.closePath(); g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke();
  g.save(); g.clip(); g.strokeStyle = 'rgba(90,60,30,.55)'; g.lineWidth = 1.5; for (let k = 1; k < 4; k++) { g.beginPath(); g.ellipse(0, 0, s, s * .9 * k / 4, 0, Math.PI, 0); g.stroke(); } for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * s * .35, 0); g.quadraticCurveTo(k * s * .2, -s * .6, 0, -s * .9); g.stroke(); } g.restore();
  g.fillStyle = '#3b2a1e'; g.beginPath(); g.ellipse(s * .3, 0, s * .2, s * .38, 0, Math.PI, 0); g.fill();
  if (flood > 0) { g.globalAlpha = flood; g.fillStyle = 'rgba(65,137,221,.85)'; g.beginPath(); g.ellipse(0, -s * .05, s * 1.35, s * .32, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; const r = (t * .8) % 1; g.beginPath(); g.ellipse(0, -s * .05, s * (1.1 + r * .6), s * (.26 + r * .14), 0, 0, Math.PI * 2); g.globalAlpha = flood * (1 - r); g.stroke(); }
  g.restore();
}

// ---------- 1. the globe (hook and loop) ----------
const PAC = [-150, -2], SOMC = [46, 4];
function inPoly(poly, x, y) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
function ortho(lon, lat, lon0, lat0) {
  const r = Math.PI / 180, l = (lon - lon0) * r, p = lat * r, p0 = lat0 * r;
  return [Math.cos(p) * Math.sin(l), Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l), Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l)];
}
function slerpLL(a, b, u) {
  const r = Math.PI / 180, v = ([lo, la]) => [Math.cos(la * r) * Math.cos(lo * r), Math.cos(la * r) * Math.sin(lo * r), Math.sin(la * r)];
  const A = v(a), B = v(b), d = Math.acos(A[0] * B[0] + A[1] * B[1] + A[2] * B[2]), s = Math.sin(d);
  const k1 = Math.sin((1 - u) * d) / s, k2 = Math.sin(u * d) / s, P = A.map((x, i) => k1 * x + k2 * B[i]);
  return [Math.atan2(P[1], P[0]) / r, Math.asin(P[2]) / r];
}
// state(τ): τ = 0 is frame 0. τ < 0 (the closing seconds) plays the hook backwards so the loop is seamless.
function globeState(tau) {
  if (tau >= 0) { const m = ease(inv(tau, .25, 1.65)); return { lon0: lerp(PAC[0], 55, m), arc: inv(tau, .2, 1.3), som: inv(tau, V.s01 + .62, V.s01 + 1.25), ring: tau }; }
  const k = ease(inv(tau, -(DUR - tLoop) + .1, -.05)); // 0 → 1 across the closing shot
  return { lon0: lerp(55, PAC[0], k), arc: 1 - inv(k, 0, .55), som: 1 - inv(k, 0, .6), ring: tau };
}
function drawGlobe(st, t) {
  chartGrid();
  g.save(); for (let i = 0; i < 90; i++) { const x = hash(i * 3.1) * W, y = 380 + hash(i * 7.7) * 1250; g.globalAlpha = .25 + .5 * Math.abs(Math.sin(t * 1.3 + i)); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, .8 + hash(i) * 1.8, 0, Math.PI * 2); g.fill(); } g.restore();
  const R = 420, cx = W / 2, cy = 990, lat0 = 4;
  const P = (lon, lat, lift = 1) => { const [x, y, z] = ortho(lon, lat, st.lon0, lat0); return [cx + x * R * lift, cy - y * R * lift, z]; };
  groundShadow(cx + 30, cy + R + 80, R * .8, 34, .55);
  // sphere
  g.save(); const gr = g.createRadialGradient(cx - 120, cy - 140, 40, cx, cy, R); gr.addColorStop(0, SEA2); gr.addColorStop(1, SEA);
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill(); g.clip();
  // graticule
  g.strokeStyle = 'rgba(236,226,208,.10)'; g.lineWidth = 1.5;
  for (let lo = -180; lo < 180; lo += 30) { g.beginPath(); let on = false; for (let la = -90; la <= 90; la += 4) { const [x, y, z] = P(lo, la); if (z > 0) { on ? g.lineTo(x, y) : g.moveTo(x, y); on = true; } else on = false; } g.stroke(); }
  for (let la = -60; la <= 60; la += 30) { g.beginPath(); let on = false; for (let lo = -180; lo <= 180; lo += 4) { const [x, y, z] = P(lo, la); if (z > 0) { on ? g.lineTo(x, y) : g.moveTo(x, y); on = true; } else on = false; } g.strokeStyle = la === 0 ? 'rgba(236,226,208,.28)' : 'rgba(236,226,208,.10)'; g.stroke(); }
  // land
  g.fillStyle = CREAM; g.strokeStyle = 'rgba(17,17,17,.35)'; g.lineWidth = 1;
  for (const poly of window.LAND) {
    if (poly.some(([, la]) => la < -58)) continue; // Antarctica wraps the limb: leave it out
    let vis = false; const pts = poly.map(([lo, la]) => { const [x, y, z] = ortho(lo, la, st.lon0, lat0); if (z > 0) vis = true; const k = z > 0 ? 1 : 1 / Math.hypot(x, y || 1e-6); return [cx + x * R * k, cy - y * R * k]; });
    if (!vis) continue;
    // an outline that winds right round the hidden side of the globe would fill the whole disc: skip it
    let wind = 0; for (let i = 0; i < pts.length; i++) { const p0 = pts[i], p1 = pts[(i + 1) % pts.length]; let d = Math.atan2(p1[1] - cy, p1[0] - cx) - Math.atan2(p0[1] - cy, p0[0] - cx); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; wind += d; }
    if (Math.abs(wind) > Math.PI && !inPoly(poly, st.lon0, lat0)) continue;
    g.save(); g.translate(4, 6); g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); g.restore();
    g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill();
  }
  // Somalia: floods (blue) as the arc arrives
  if (st.som > 0) { g.save(); g.fillStyle = BLUE; g.globalAlpha = st.som; for (const poly of window.SOM) { g.beginPath(); poly.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 8; g.shadowOffsetY = 5; g.fill(); } g.restore(); }
  // the warm Pacific: a red pulse with rings
  { const [x, y, z] = P(...PAC); if (z > 0) { const f = Math.sqrt(z);
    g.save(); const rg = g.createRadialGradient(x, y, 0, x, y, 120 * f); rg.addColorStop(0, 'rgba(214,64,69,.95)'); rg.addColorStop(1, 'rgba(214,64,69,0)'); g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, 150 * f, 90 * f, 0, 0, Math.PI * 2); g.fill();
    for (let k = 0; k < 3; k++) { const ph = (((st.ring / 1.1 + k / 3) % 1) + 1) % 1; g.globalAlpha = (1 - ph) * .8; g.strokeStyle = RED; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, (30 + ph * 150) * f, (18 + ph * 90) * f, 0, 0, Math.PI * 2); g.stroke(); }
    g.restore(); } }
  // light from the upper left: the far side falls into shade
  { const sh = g.createRadialGradient(cx - 170, cy - 190, R * .15, cx - 60, cy - 60, R * 1.25); sh.addColorStop(0, 'rgba(255,255,255,.10)'); sh.addColorStop(.45, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.62)'); g.fillStyle = sh; g.fillRect(cx - R, cy - R, R * 2, R * 2); }
  g.restore();
  // rim: a thin atmosphere
  g.strokeStyle = 'rgba(65,137,221,.45)'; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy, R + 4, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = 'rgba(65,137,221,.14)'; g.lineWidth = 14; g.beginPath(); g.arc(cx, cy, R + 15, 0, Math.PI * 2); g.stroke();
  // the arc: Pacific → Somalia, lifted off the surface, drawn on
  if (st.arc > 0) {
    g.save(); g.strokeStyle = RED; g.lineWidth = 7; g.lineCap = 'round'; g.setLineDash([18, 12]); g.lineDashOffset = -t * 70; g.beginPath(); let on = false; const N = 80, end = Math.floor(N * cl(st.arc));
    for (let i = 0; i <= end; i++) { const u = i / N, [lo, la] = slerpLL(PAC, SOMC, u), lift = 1 + .16 * Math.sin(Math.PI * u), [x, y, z] = P(lo, la, lift); if (z > -.25) { on ? g.lineTo(x, y) : g.moveTo(x, y); on = true; } else on = false; }
    g.stroke(); g.setLineDash([]); g.restore();
  }
  // annotations
  { const [x, y, z] = P(PAC[0], PAC[1] - 14); if (z > .2) monoLabel('BADWEYNTA BAASIFIGGA', x, y, 22, 'rgba(236,226,208,.8)', 'center', (z - .2) * 2); }
  { const [x, y, z] = P(SOMC[0], SOMC[1]); if (z > .2 && st.som > .3) { const px = x - 210, py = y + 150; g.save(); g.globalAlpha = cl(st.som * 2); g.strokeStyle = BLUE; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(px + 60, py - 26); g.stroke(); g.fillStyle = BLUE; g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.fill(); g.restore(); pill('SOOMAALIYA', px, py, BLUE, '#fff', st.som, 26); } }
}

// ---------- 2. the Pacific cross-section (El Niño / La Niña) ----------
// mode: wind strength w (1 normal, ~.15 weak, 1.5 La Niña), warm position p (0 west … 1 east), cool (east upwelling 0…1)
function drawPacific(t, st) {
  chartGrid();
  const L = 60, Rr = 1020, top = 980, bot = 1340, D = 130, ins = 80, OY = 70; // front face, surface depth, inset, offset vs. old layout
  monoLabel('◀ GALBEED', L + 10, 470, 22, 'rgba(236,226,208,.7)', 'left'); monoLabel('BARI ▶', Rr - 10, 470, 22, 'rgba(236,226,208,.7)', 'right');
  monoLabel('BAASIFIGGA · JEEX', W / 2, 470, 22, CREAM);
  const cxw = lerp(250, 790, st.p), half = lerp(260, 300, st.p), depth = lerp(170, 95, st.p);
  const SX = (x, f) => W / 2 + (x - W / 2) * (1 - f * (1 - (Rr - L - 2 * ins) / (Rr - L))); // x on the surface at depth f (0 front → 1 back)
  // the block's shadow on the ground
  groundShadow(W / 2 + 20, bot + 34, (Rr - L) * .52, 30, .6);
  // the sea surface (top face), receding
  { const sg = g.createLinearGradient(0, top - D, 0, top); sg.addColorStop(0, '#14202b'); sg.addColorStop(1, '#27405a'); g.fillStyle = sg;
    g.beginPath(); g.moveTo(L, top); g.lineTo(Rr, top); g.lineTo(Rr - ins, top - D); g.lineTo(L + ins, top - D); g.closePath(); g.fill();
    g.save(); g.clip();
    if (st.cool > 0) { const ex = SX(Rr - 60, .5), cg = g.createRadialGradient(ex, top - D / 2, 5, ex, top - D / 2, 300); cg.addColorStop(0, `rgba(65,137,221,${.8 * st.cool})`); cg.addColorStop(1, 'rgba(65,137,221,0)'); g.fillStyle = cg; g.fillRect(L, top - D, Rr - L, D); }
    { const wx = SX(cxw, .5), wg = g.createRadialGradient(wx, top - D / 2, 5, wx, top - D / 2, half * 1.05); wg.addColorStop(0, 'rgba(214,64,69,.95)'); wg.addColorStop(.7, 'rgba(214,64,69,.55)'); wg.addColorStop(1, 'rgba(214,64,69,0)'); g.fillStyle = wg; g.save(); g.translate(wx, top - D / 2); g.scale(1, D / (half * 1.1)); g.translate(-wx, -(top - D / 2)); g.fillRect(L - 300, top - D - 400, Rr - L + 600, D + 800); g.restore(); }
    g.strokeStyle = 'rgba(236,226,208,.16)'; g.lineWidth = 2; for (let k = 1; k < 5; k++) { const f = k / 5, y = top - D * f; g.beginPath(); for (let x = L; x <= Rr; x += 10) g.lineTo(x, y + Math.sin(x * .03 + t * 2 + k) * 3); g.stroke(); }
    g.restore(); }
  // the front face: water getting darker with depth
  { const fg = g.createLinearGradient(0, top, 0, bot); fg.addColorStop(0, '#22384d'); fg.addColorStop(1, '#0a1118'); g.fillStyle = fg; g.fillRect(L, top, Rr - L, bot - top); }
  if (st.cool > 0) { const cg = g.createRadialGradient(Rr - 40, top, 10, Rr - 40, top, 420); cg.addColorStop(0, `rgba(65,137,221,${.85 * st.cool})`); cg.addColorStop(1, 'rgba(65,137,221,0)'); g.fillStyle = cg; g.fillRect(L, top, Rr - L, bot - top); }
  // the warm-water lens
  g.save(); g.beginPath(); g.rect(L, top, Rr - L, bot - top); g.clip();
  { const lg = g.createLinearGradient(0, top, 0, top + depth); lg.addColorStop(0, '#e0555a'); lg.addColorStop(1, '#a8323a'); g.fillStyle = lg; }
  g.beginPath(); g.moveTo(cxw - half - 120, top); g.lineTo(cxw + half + 60, top);
  g.bezierCurveTo(cxw + half, top + depth * .9, cxw + 40, top + depth, cxw - 40, top + depth); g.bezierCurveTo(cxw - half, top + depth, cxw - half - 80, top + depth * .5, cxw - half - 120, top); g.fill();
  g.globalAlpha = .35; g.strokeStyle = CREAM; g.lineWidth = 2; for (let i = 0; i < 3; i++) { const yy = top + 22 + i * 28; g.beginPath(); for (let x = cxw - half; x < cxw + half; x += 8) { const yv = yy + Math.sin(x * .05 + t * 3 + i) * 4; x === cxw - half ? g.moveTo(x, yv) : g.lineTo(x, yv); } g.stroke(); }
  g.restore();
  g.strokeStyle = 'rgba(236,226,208,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(L, top); g.lineTo(Rr, top); g.stroke(); // the front edge catches the light
  // anchovy shoal in the cool water of the east: it thins out when the warm water arrives
  if (st.cool > .05) { g.save(); g.beginPath(); g.rect(L, top, Rr - L, bot - top); g.clip(); g.fillStyle = '#cfe0f2';
    for (let i = 0; i < 26; i++) { if (hash(i + 40) > st.cool) continue; const fx = 760 + hash(i + 1) * 200 + Math.sin(t * 1.5 + i) * 18, fy = top + 70 + hash(i + 2) * 150 + Math.cos(t * 1.2 + i) * 8;
      g.save(); g.translate(fx, fy); g.globalAlpha = .85; g.beginPath(); g.ellipse(0, 0, 13, 4.5, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(11, 0); g.lineTo(19, -5); g.lineTo(19, 5); g.closePath(); g.fill(); g.restore(); }
    g.restore(); if (st.cool > .4) monoLabel('KALLUUN', 860, top + 260, 16, '#cfe0f2', 'center', (st.cool - .4) * 2); }
  // the warm water drifting east: chevrons inside the lens
  if (st.p > .02 && st.p < .98) { g.save(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 5; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { const cx = cxw - 90 + k * 70 + ((t * 80) % 70); g.beginPath(); g.moveTo(cx, top + 30); g.lineTo(cx + 16, top + 45); g.lineTo(cx, top + 60); g.stroke(); } g.restore(); }
  // thermocline
  g.save(); g.strokeStyle = 'rgba(236,226,208,.6)'; g.lineWidth = 3; g.setLineDash([14, 10]); g.beginPath(); g.moveTo(L, st.thW + OY); g.bezierCurveTo(L + 320, st.thW + OY, Rr - 320, st.thE + OY, Rr, st.thE + OY); g.stroke(); g.restore();
  monoLabel('XARIIQDA KULAYLKA', Rr - 140, Math.min(bot - 28, st.thE + OY + 34), 18, 'rgba(236,226,208,.75)', 'right');
  pill('BIYO KULUL', Math.max(300, cxw), top + Math.max(46, depth * .5), RED, '#fff', st.warmLabel, 26);
  // land blocks: west (Asia/Australia) and east (South America, the Andes), each with a darker top/back face
  const west = [[0, top - 70], [90, top - 40], [140, top], [120, bot], [0, bot]], east = [[W, top - 300], [1040, top - 250], [1000, top - 120], [960, top], [975, bot], [W, bot]];
  const blockLand = (pts, dx) => { g.fillStyle = '#bdb39a'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x + dx, y - D * .55) : g.moveTo(x + dx, y - D * .55))); g.closePath(); g.fill();
    g.fillStyle = CREAM; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.strokeStyle = 'rgba(17,17,17,.45)'; g.lineWidth = 2; g.stroke(); };
  blockLand(west, ins * .55); blockLand(east, -ins * .55);
  monoLabel('AASIYA', 68, top + 46, 18, INK);
  // a reed raft off South America, bobbing on the surface
  { const rx = SX(880, .35), ry = top - D * .35 + Math.sin(t * 2.2) * 3; g.save(); g.translate(rx, ry); g.rotate(Math.sin(t * 1.7) * .04);
    g.fillStyle = '#c9a25e'; g.strokeStyle = OL; g.lineWidth = 2; g.beginPath(); g.moveTo(-46, 0); g.quadraticCurveTo(0, 14, 46, 0); g.lineTo(40, -8); g.lineTo(-40, -8); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#5a3c22'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -8); g.lineTo(0, -66); g.stroke();
    g.fillStyle = '#f2ede0'; g.beginPath(); g.moveTo(3, -62); g.quadraticCurveTo(32, -40, 30, -14); g.lineTo(3, -14); g.closePath(); g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke(); g.restore(); } monoLabel('AMEERIKA', 1060, top - 400, 20, CREAM, 'right');
  // the trade winds (blowing west)
  for (let i = 0; i < 3; i++) { const y = 575 + i * 62, len = 300 * Math.min(st.w, 1.25), x = lerp(230, 620, i / 2) - len / 2 + 120; arrowL(x, y, len, 8 + 3 * Math.min(1, st.w), lerp(.35, 1, cl(st.w)), t * 160 * st.w); }
  monoLabel('DABAYLAHA', W / 2, 525, 22, CREAM, 'center', st.windLabel);
  // the rain clouds float over the warm water; their shadows fall on the sea surface
  const c1 = SX(cxw - 40, .5), c2 = SX(cxw + 90, .5), sy = top - D * .5;
  groundShadow(c1, sy, 80, 16, .4); groundShadow(c2, sy + 6, 62, 13, .35);
  rainFrom(c1 - 70, c2 + 60, 805, sy, t, 40, .95, 11);
  cloud(c1, 790, 64, 1); cloud(c2, 808, 50, 1);
}
function pacificState(t, mode) {
  if (mode === 'lanina') { const lt = t - T.s06; return { w: 1.5, p: .1, cool: 1, thW: 1150, thE: 930, warmLabel: 1, windLabel: 1 + 0 * lt }; }
  const dWeak = inv(t, wt('s02', 'daciifa') - .1, wt('s02', 'daciifa') + .55), dMove = ease(inv(t, wt('s02', 'biyaha') - .1, wt('s02', 'guura') + .3));
  return { w: lerp(1, .18, dWeak), p: dMove, cool: lerp(.75, .1, dMove), thW: lerp(1110, 1040, dMove), thE: lerp(950, 1030, dMove),
    warmLabel: inv(t, wt('s02', 'biyaha'), wt('s02', 'biyaha') + .3), windLabel: inv(t, wt('s02', 'dabaylaha') - .1, wt('s02', 'dabaylaha') + .25) };
}
// the NOAA map as a proof inset (a print on the desk) with a red loop on the warm tongue
function proofInset(t) {
  const a = wt('s02', 'kulul') + .1; if (t < a) return; const p = eo(inv(t, a, a + .35)), I = IMG.M3;
  const w = 440, h = w * I.height / I.width; g.save(); g.translate(lerp(W + 300, 770, p), 1480); g.rotate(.035);
  g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 30; g.shadowOffsetY = 10; g.fillStyle = PAPER; g.fillRect(-w / 2 - 10, -h / 2 - 10, w + 20, h + 52); g.shadowColor = 'transparent';
  g.drawImage(I, -w / 2, -h / 2, w, h);
  g.fillStyle = '#111'; g.font = '700 24px Play'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('NOAA · Nofembar 2023', -w / 2, h / 2 + 24);
  const P = ([u, v]) => [-w / 2 + u * w, -h / 2 + v * h]; handLoop(P, { c: [.62, .48], r: [.25, .12] }, w, h, inv(t, a + .45, a + 1.2), RED);
  g.restore();
}

// ---------- 3. the timeline of El Niño years (NOAA Oceanic Niño Index peaks, °C) ----------
const NINO = [[1982, 2.2], [1986, 1.7], [1991, 1.7], [1994, 1.1], [1997, 2.4], [2002, 1.3], [2006, 0.9], [2009, 1.6], [2015, 2.6], [2018, 0.9], [2023, 2.0]];
function drawTimeline(t) {
  chartGrid();
  const x0 = 90, x1 = 990, y = 1140, X = (yr) => lerp(x0, x1, (yr - 1980) / 45), lt = t - T.s03;
  const play = lerp(1980, 2025.5, ease(inv(t, V.s03 + .1, wt('s03', 'socotaa')))), zoom = ease(inv(t, wt('s03', '9') - .2, wt('s03', '9') + .5));
  monoLabel('EL NIÑO · 1980 → 2025', W / 2, 510, 24, CREAM);
  monoLabel('kulaylka badda (°C) · ONI', x0, 575, 18, 'rgba(236,226,208,.6)', 'left');
  // the floor: a slab the bumps stand on
  groundShadow(W / 2, y + 30, (x1 - x0) * .55, 22, .5);
  g.fillStyle = '#2a2f36'; g.beginPath(); g.moveTo(x0 - 30, y); g.lineTo(x1 + 30, y); g.lineTo(x1 + 30, y + 14); g.lineTo(x0 - 30, y + 14); g.closePath(); g.fill();
  g.fillStyle = 'rgba(236,226,208,.12)'; g.beginPath(); g.moveTo(x0 - 30, y); g.lineTo(x1 + 30, y); g.lineTo(x1 + 10, y - 40); g.lineTo(x0 - 10, y - 40); g.closePath(); g.fill();
  // axis and ticks
  g.strokeStyle = CREAM; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
  for (let yr = 1980; yr <= 2025; yr++) { const x = X(yr), big = yr % 10 === 0; g.lineWidth = big ? 3 : 1.5; g.strokeStyle = big ? CREAM : 'rgba(236,226,208,.4)'; g.beginPath(); g.moveTo(x, y + 14); g.lineTo(x, y + 14 + (big ? 18 : 9)); g.stroke(); if (big) monoLabel(String(yr), x, y + 60, 22, 'rgba(236,226,208,.85)', 'center', 1, 0); }
  // the bumps, popping as the playhead passes; gaps marked in gold
  let prev = null;
  for (const [yr, pk] of NINO) {
    const p = inv(play, yr, yr + .6); if (p <= 0) { prev = null; continue; }
    const x = X(yr + .5), hgt = pk * 140 * back(p), hw = 15 + 30 * zoom * (yr === 2023);
    const bump = (ox, oy) => { g.beginPath(); g.moveTo(x - hw - 10 + ox, y + oy); g.bezierCurveTo(x - hw + ox, y + oy, x - hw * .6 + ox, y - hgt + oy, x + ox, y - hgt + oy); g.bezierCurveTo(x + hw * .6 + ox, y - hgt + oy, x + hw + ox, y + oy, x + hw + 10 + ox, y + oy); g.closePath(); g.fill(); };
    g.fillStyle = '#7d2328'; bump(9, -14); g.fillStyle = '#a8323a'; bump(4, -7);
    { const bg = g.createLinearGradient(x - hw, 0, x + hw, 0); bg.addColorStop(0, '#ec6a6e'); bg.addColorStop(1, RED); g.fillStyle = bg; } bump(0, 0);
    monoLabel(String(yr), x, y - hgt - 30, 19, CREAM, 'center', p, 0);
    if (prev) { const xa = prev, gap = yr - prevYr; g.save(); g.globalAlpha = p; g.strokeStyle = GOLD; g.lineWidth = 3; g.beginPath(); g.moveTo(xa, y + 90); g.quadraticCurveTo((xa + x) / 2, y + 140, x, y + 90); g.stroke(); g.restore(); monoLabel(String(gap), (xa + x) / 2, y + 132, 20, GOLD, 'center', p, 0); }
    prev = x; var prevYr = yr; // eslint-disable-line no-var
  }
  monoLabel('farqiga (sano)', x1, y + 185, 18, 'rgba(255,210,63,.7)', 'right', inv(play, 1990, 1992));
  // the playhead
  if (play < 2025.4) { const x = X(play); g.strokeStyle = GOLD; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 640); g.lineTo(x, y); g.stroke(); monoLabel(String(Math.floor(play)), x, 625, 22, GOLD, 'center', 1, 0); }
  // how long one lasts: a bracket under 2023
  if (zoom > 0) { const xa = X(2023.4), xb = X(2024.4); g.save(); g.globalAlpha = zoom; g.strokeStyle = GOLD; g.lineWidth = 4; g.beginPath(); g.moveTo(xa, y - 340); g.lineTo(xa, y - 360); g.lineTo(xb, y - 360); g.lineTo(xb, y - 340); g.stroke(); g.restore(); monoLabel('≈ 1 sano', (xa + xb) / 2 - 10, y - 392, 22, GOLD, 'right', zoom); }
}

// ---------- regional maps (equirectangular) ----------
function makeMap(lonA, lonB, latT, latB, x0, x1, y0) { const k = (x1 - x0) / (lonB - lonA); return { X: (lo) => x0 + (lo - lonA) * k, Y: (la) => y0 + (latT - la) * k, k, x0, x1, y0, y1: y0 + (latT - latB) * k }; }
function polyPath(M, poly) { g.beginPath(); poly.forEach(([lo, la], i) => (i ? g.lineTo(M.X(lo), M.Y(la)) : g.moveTo(M.X(lo), M.Y(la)))); g.closePath(); }
let LANDTEX = null;
function landTex() { // a soft mottled relief texture for the land, made once
  if (LANDTEX) return LANDTEX; const cv = document.createElement('canvas'); cv.width = cv.height = 512; const x = cv.getContext('2d');
  for (let i = 0; i < 900; i++) { const px = hash(i * 1.3) * 512, py = hash(i * 2.7) * 512, r = 4 + hash(i * 5.1) * 26; x.fillStyle = hash(i * 9.3) > .5 ? 'rgba(120,90,50,.065)' : 'rgba(255,255,255,.08)'; x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fill(); }
  for (let i = 0; i < 160; i++) { const px = hash(i * 3.9) * 512, py = hash(i * 6.1) * 512; x.strokeStyle = 'rgba(110,80,45,.16)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 10, py - 8, px + 22, py - 2); x.stroke(); }
  return (LANDTEX = cv);
}
function baseMap(M, opt = {}) {
  const t = window._t || 0;
  g.save(); g.beginPath(); g.rect(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0); g.clip();
  g.fillStyle = SEA; g.fillRect(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0);
  if (opt.warm > 0) { const [wx, wy] = [M.X(opt.warmAt[0]), M.Y(opt.warmAt[1])], rg = g.createRadialGradient(wx, wy, 0, wx, wy, 520 * opt.warm); rg.addColorStop(0, 'rgba(214,64,69,.85)'); rg.addColorStop(1, 'rgba(214,64,69,0)'); g.fillStyle = rg; g.fillRect(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0); }
  g.strokeStyle = 'rgba(236,226,208,.08)'; g.lineWidth = 1; for (let lo = -180; lo <= 180; lo += 5) { const x = M.X(lo); if (x > M.x0 && x < M.x1) { g.beginPath(); g.moveTo(x, M.y0); g.lineTo(x, M.y1); g.stroke(); } }
  for (let la = -40; la <= 40; la += 5) { const y = M.Y(la); if (y > M.y0 && y < M.y1) { g.beginPath(); g.moveTo(M.x0, y); g.lineTo(M.x1, y); g.strokeStyle = la === 0 ? 'rgba(236,226,208,.25)' : 'rgba(236,226,208,.08)'; g.stroke(); } }
  // gentle sea swell
  g.strokeStyle = 'rgba(236,226,208,.10)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { const x = M.x0 + hash(i + 70) * (M.x1 - M.x0) + (t * 12) % 30, y = M.y0 + hash(i + 90) * (M.y1 - M.y0); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 6, x + 28, y); g.stroke(); }
  g.fillStyle = CREAM; for (const poly of window.HORN) { polyPath(M, poly); g.fill(); }
  g.save(); g.beginPath(); for (const poly of window.HORN) poly.forEach(([lo, la], i) => (i ? g.lineTo(M.X(lo), M.Y(la)) : g.moveTo(M.X(lo), M.Y(la)))); g.clip();
  g.drawImage(landTex(), M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0); g.restore();
  if (opt.highlands) { const [hx, hy] = [M.X(39), M.Y(8.5)], hg = g.createRadialGradient(hx, hy, 0, hx, hy, 9 * M.k); hg.addColorStop(0, 'rgba(143,107,69,.55)'); hg.addColorStop(1, 'rgba(143,107,69,0)'); g.fillStyle = hg; g.fillRect(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0); }
  // Somalia with its own tints
  for (const poly of window.SOM) { polyPath(M, poly); g.fillStyle = '#F4EBCF'; g.fill(); }
  if (opt.tint) { g.save(); for (const poly of window.SOM) polyPath(M, poly); g.clip(); opt.tint(); g.restore(); }
  g.strokeStyle = INK; g.lineWidth = 2.5; for (const poly of window.SOM) { polyPath(M, poly); g.stroke(); }
  // rivers
  if (opt.rivers) for (const R of [JUB, SHA]) { g.strokeStyle = BLUE; g.lineWidth = opt.rivers; g.lineCap = g.lineJoin = 'round'; g.beginPath(); R.forEach(([lo, la], i) => (i ? g.lineTo(M.X(lo), M.Y(la)) : g.moveTo(M.X(lo), M.Y(la)))); g.stroke(); g.strokeStyle = 'rgba(220,235,255,.8)'; g.lineWidth = Math.max(1.5, opt.rivers * .35); g.setLineDash([10, 22]); g.lineDashOffset = -t * 60; g.stroke(); g.setLineDash([]); }
  g.restore();
  g.strokeStyle = 'rgba(236,226,208,.35)'; g.lineWidth = 2; g.strokeRect(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0);
}
const JUB = [[39.6, 5.6], [40.8, 4.7], [42.05, 4.17], [42.35, 3.3], [42.3, 2.4], [42.5, 1.4], [42.6, .6], [42.55, -.2]];
const SHA = [[42.5, 7.0], [43.55, 5.95], [44.6, 5.2], [45.2, 4.74], [45.5, 3.8], [45.5, 2.78], [45.12, 2.14], [44.4, 1.6], [43.6, 1.0], [42.9, .55]];

// ---------- the tilted map slab (2.5D) ----------
// The flat map is first drawn on the canvas (ground), copied to an offscreen canvas, then redrawn in perspective as a slab
// receding upward, with a front edge, a shadow and fog at the far side. proj() maps a ground point (canvas x, y) to the screen.
function makePlane(M, t, a0, b0, opt = {}) {
  const u = eio(inv(t, a0, b0)), a = lerp(opt.a0 || .70, opt.a1 || .78, u), A = 1 / a;
  const ytop = M.y0 + (opt.dy || 10), Hs = (M.y1 - M.y0) * (opt.fs || .74), ybot = ytop + Hs, cxB = (M.x0 + M.x1) / 2, wB = (M.x1 - M.x0), cxT = cxB + lerp(-22, 22, u);
  const vOf = (sy) => { const r = (ybot - sy) / Hs * a; return (1 - r * A) / (1 + r * (1 - A)); };
  const proj = (x, y, lift = 0) => { const uu = (x - M.x0) / wB, v = (y - M.y0) / (M.y1 - M.y0), z = A + (1 - A) * v, sc = 1 / z, sy = ybot - Hs * ((1 - v) / z) / a, q = (sy - ytop) / Hs, cx = lerp(cxT, cxB, q); return [cx + (uu - .5) * wB * sc, sy - lift * sc, sc]; };
  return { a, A, ytop, ybot, Hs, cxB, cxT, wB, vOf, proj, M, thick: 30 };
}
function prepGround(q, t) { // draw the flat map at dx = 0, keep a copy for the slab
  const M = q.M; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = BG; g.fillRect(0, 0, W, H); q.ground(t, M); g.restore();
  const w = Math.ceil(M.x1 - M.x0), h = Math.ceil(M.y1 - M.y0); if (!q.oc) { q.oc = document.createElement('canvas'); q.oc.width = w; q.oc.height = h; }
  const x = q.oc.getContext('2d'); x.clearRect(0, 0, w, h); x.drawImage(c, M.x0, M.y0, w, h, 0, 0, w, h);
}
function drawSlab(q, Pl) {
  const { ytop, ybot, Hs, wB, a, vOf, thick } = Pl, oc = q.oc, mh = oc.height, mw = oc.width;
  const [lx, ly] = Pl.proj(Pl.M.x0, Pl.M.y1), [rx] = Pl.proj(Pl.M.x1, Pl.M.y1), [tlx] = Pl.proj(Pl.M.x0, Pl.M.y0), [trx] = Pl.proj(Pl.M.x1, Pl.M.y0);
  groundShadow((lx + rx) / 2 + 20, ybot + thick + 26, (rx - lx) * .55, 34, .65);
  // the front edge of the slab
  { const eg = g.createLinearGradient(0, ybot, 0, ybot + thick); eg.addColorStop(0, '#3a4048'); eg.addColorStop(1, '#1b1e23'); g.fillStyle = eg; g.fillRect(lx, ybot, rx - lx, thick); }
  // the map itself, row by row in perspective
  const step = 2;
  for (let sy = ytop; sy < ybot; sy += step) {
    const v0 = cl(vOf(sy)), v1 = cl(vOf(Math.min(ybot, sy + step))), [x0r] = Pl.proj(Pl.M.x0, Pl.M.y0 + v0 * (Pl.M.y1 - Pl.M.y0)), [x1r] = Pl.proj(Pl.M.x1, Pl.M.y0 + v0 * (Pl.M.y1 - Pl.M.y0));
    g.drawImage(oc, 0, v0 * mh, mw, Math.max(1, (v1 - v0) * mh + 1), x0r, sy, x1r - x0r, step + .6);
  }
  // fog at the far side, a lit front edge, an outline
  g.save(); g.beginPath(); g.moveTo(tlx, ytop); g.lineTo(trx, ytop); g.lineTo(rx, ybot); g.lineTo(lx, ybot); g.closePath(); g.clip();
  const fg = g.createLinearGradient(0, ytop, 0, ytop + Hs * .45); fg.addColorStop(0, 'rgba(17,17,17,.45)'); fg.addColorStop(1, 'rgba(17,17,17,0)'); g.fillStyle = fg; g.fillRect(0, ytop, W, Hs); g.restore();
  g.strokeStyle = 'rgba(236,226,208,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(tlx, ytop); g.lineTo(trx, ytop); g.lineTo(rx, ybot); g.lineTo(lx, ybot); g.closePath(); g.stroke();
  g.strokeStyle = 'rgba(236,226,208,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(lx, ybot); g.lineTo(rx, ybot); g.stroke();
}
// a floating cloud over ground point (lon, lat): its shadow on the slab, rain down to the ground
function skyCloud(Pl, lon, lat, size, lift, a, t, rain = 0, seed = 0) {
  const M = Pl.M, [gx, gy, sc] = Pl.proj(M.X(lon), M.Y(lat)), [cx, cy] = Pl.proj(M.X(lon), M.Y(lat), lift), s = size * sc;
  groundShadow(gx, gy, s * 1.4, s * .4, .22 * a);
  if (rain > 0) rainFrom(cx - s * 1.1, cx + s * 1.1, cy + s * .5, gy, t, 26, rain * a, seed);
  cloud(cx, cy, s, a);
}

// ---------- 4. the Indian Ocean link (Deyr rains) ----------
const MAP_IND = makeMap(36, 60, 14, -6, 40, 1040, 470);
function indianGround(t, M) {
  const warm = ease(inv(t, wt('s04', 'kululaysaa') - .1, wt('s04', 'hindiya') + .6));
  const rainP = inv(t, wt('s04', 'roob') - .15, wt('s04', 'roob') + .4);
  baseMap(M, { warm, warmAt: [54, 1], highlands: true, rivers: 3 + 5 * rainP });
  const p = inv(t, wt('s04', 'soomaaliya'), wt('s04', 'soomaaliya') + .9); if (p > 0) handLine(COASTLINE.map(([lo, la]) => [M.X(lo), M.Y(la)]), p, BLUE, false);
}
function drawIndian(t, q) {
  chartGrid();
  const M = MAP_IND, Pl = makePlane(M, t, q.a, q.b); drawSlab(q, Pl);
  const L = (lo, la, lift = 0) => Pl.proj(M.X(lo), M.Y(la), lift);
  // steam rising off the warm sea
  const st = inv(t, wt('s04', 'uumi') - .2, wt('s04', 'uumi') + .5);
  if (st > 0) { g.save(); g.fillStyle = '#fff'; for (let i = 0; i < 140; i++) { const life = ((t * .7 + hash(i)) % 1), [x, y, sc] = L(49 + hash(i + 1) * 10 - life * 1.2, -3 + hash(i + 2) * 9, life * 190); g.globalAlpha = st * (1 - life) * .7; g.beginPath(); g.arc(x, y, (3 + hash(i + 5) * 5) * sc, 0, Math.PI * 2); g.fill(); } g.restore(); }
  // clouds drift west onto the coast and rain
  const cp = ease(inv(t, wt('s04', 'uumi') + .1, wt('s04', 'roob') + .4)), rainP = inv(t, wt('s04', 'roob') - .15, wt('s04', 'roob') + .4);
  if (cp > 0) for (let i = 0; i < 4; i++) skyCloud(Pl, lerp(55 + i * 1.3, 41.5 + i * 1.6, cp), lerp(1 + i * 1.8, 2 + i * 1.7, cp), 44 + i * 4, 210 + i * 18, cl(cp * 2), t, rainP, 3 + i);
  // labels, upright
  { const [x, y] = L(55, -4.4); monoLabel('BADWEYNTA HINDIYA', x, y, 24, CREAM, 'center', inv(t, wt('s04', 'badweynta'), wt('s04', 'badweynta') + .3)); }
  const clear = 1 - inv(t, wt('s04', 'uumi') + .2, wt('s04', 'uumi') + .6); // names step aside when the clouds arrive
  { const [x, y] = L(39.8, 6.8); monoLabel('BUURAHA ITOOBIYA', x, y, 18, INK, 'center', Math.min(clear, inv(t, T.s04 + .2, T.s04 + .6)), 1); }
  { const [x, y] = L(45.4, 4.6); pinPill('SOOMAALIYA', x, y, 80, INK, CREAM, Math.min(clear, inv(t, wt('s04', 'soomaaliya'), wt('s04', 'soomaaliya') + .35)), 24); }
  towns(Pl, ['Muqdisho'], Math.min(clear, inv(t, wt('s04', 'soomaaliya') + .2, wt('s04', 'soomaaliya') + .5)));
  // the season strip: Deyr = Okt–Dis
  const dp = inv(t, wt('s04', 'xilliga') - .1, wt('s04', 'xilliga') + .4), MON = ['Jan', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Lul', 'Ogo', 'Seb', 'Okt', 'Nof', 'Dis'];
  if (dp > 0) { const cw = 84, x0 = W / 2 - cw * 6, y0 = 1300; g.save(); g.globalAlpha = cl(dp * 2);
    MON.forEach((m, i) => { const on = i >= 9; g.fillStyle = on ? '#2a62a8' : 'rgba(0,0,0,.4)'; g.fillRect(x0 + i * cw + 2, y0 + 8, cw - 4, 84); g.fillStyle = on ? BLUE : '#2b2f35'; g.fillRect(x0 + i * cw + 2, y0, cw - 4, 84);
      g.font = MONO(30); g.fillStyle = on ? '#fff' : 'rgba(236,226,208,.75)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m, x0 + i * cw + cw / 2, y0 + 43); });
    g.restore(); pill('DEYR', x0 + cw * 10.5, y0 - 46, BLUE, '#fff', dp, 30); }
}
// the Somali coast from Raas Caseyr (Guardafui) south to the Kenyan border
const COASTLINE = [[51.27, 11.8], [51.1, 10.4], [50.8, 9.3], [50.0, 8.1], [49.2, 6.6], [48.3, 5.0], [47.3, 3.7], [46.3, 2.6], [45.3, 1.9], [44.2, 1.1], [43.1, .1], [42.0, -.9], [41.6, -1.6]];

// ---------- 5. Somalia now: south flood, north drought (with the displaced walking) ----------
const MAP_SPL = makeMap(38.5, 52, 12.6, -2.2, 60, 1020, 450);
const splitDry = (t, mode) => (mode === 'dry' ? ease(inv(t, wt('s06', 'deyr') - .1, wt('s06', 'deyr') + .5)) : ease(inv(t, wt('s05', 'waqooyiga') - .1, wt('s05', 'waqooyiga') + .5)));
const splitWet = (t, mode) => (mode === 'dry' ? 0 : ease(inv(t, wt('s05', 'koonfurta') - .1, wt('s05', 'koonfurta') + .5)));
function cracks(M, lo0, lo1, la0, la1, p) { // dried, cracked earth, spreading as the drought takes hold
  if (p <= 0) return; g.save(); g.strokeStyle = `rgba(122,78,18,${.55 * p})`; g.lineWidth = 2; g.lineCap = 'round';
  for (let i = 0; i < 70; i++) { let x = M.X(lerp(lo0, lo1, hash(i * 1.7))), y = M.Y(lerp(la0, la1, hash(i * 2.3))); g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 4; k++) { const a = hash(i * 9 + k) * Math.PI * 2, d = 10 + hash(i * 4 + k) * 22 * p; x += Math.cos(a) * d; y += Math.sin(a) * d; g.lineTo(x, y); } g.stroke(); }
  g.restore();
}
const TOWNS = { Muqdisho: [45.34, 2.04], Beledweyne: [45.2, 4.74], Kismaayo: [42.54, -0.36], Baydhabo: [43.65, 3.12], Hargeysa: [44.06, 9.56], Boosaaso: [49.18, 11.28], Gaalkacyo: [47.43, 6.77] };
function towns(Pl, names, p) { if (p <= 0) return; for (const n of names) { const [lo, la] = TOWNS[n], [x, y, sc] = Pl.proj(Pl.M.X(lo), Pl.M.Y(la)), left = n === 'Kismaayo' || n === 'Baydhabo';
  g.save(); g.globalAlpha = cl(p); g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 7 * sc + 2, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
  monoLabel(n.toUpperCase(), x + (left ? -14 : 14), y - 2, 15, '#fff', left ? 'right' : 'left', p, 1); } }
function splitGround(t, M, mode) {
  const dry = splitDry(t, mode), wet = splitWet(t, mode);
  baseMap(M, { rivers: 4 + 8 * wet, tint: () => {
    if (mode === 'dry') { g.fillStyle = `rgba(255,210,63,${.85 * dry})`; g.fillRect(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0); cracks(M, 41, 51.5, -1.5, 12, dry); return; }
    g.fillStyle = `rgba(255,210,63,${.85 * dry})`; g.fillRect(M.x0, M.y0, M.x1 - M.x0, M.Y(6) - M.y0); cracks(M, 43, 51.5, 6.4, 12, dry);
    g.fillStyle = `rgba(65,137,221,${.88 * wet})`; g.fillRect(M.x0, M.Y(4.6), M.x1 - M.x0, M.y1 - M.Y(4.6));
    if (wet > 0) { g.strokeStyle = `rgba(236,226,208,${.4 * wet})`; g.lineWidth = 4; for (let i = 0; i < 12; i++) { const y = M.Y(4.4) + i * 34; g.beginPath(); for (let x = M.x0; x < M.x1; x += 10) g.lineTo(x, y + Math.sin(x * .04 + t * 3 + i) * 5); g.stroke(); } }
  } });
}
function drawSplit(t, mode, q) {
  chartGrid();
  const M = MAP_SPL, Pl = makePlane(M, t, q.a, q.b, { a0: .72, a1: .8 }), dry = splitDry(t, mode), wet = splitWet(t, mode); drawSlab(q, Pl);
  const L = (lo, la, lift = 0) => Pl.proj(M.X(lo), M.Y(la), lift);
  // props on the ground, back to front: acacias in the north, aqal huts in the flooded south
  const props = [['tree', 44.6, 9.0], ['tree', 46.4, 8.6], ['tree', 49.6, 9.4], ['tree', 45.6, 7.2], ['hut', 43.6, 1.6], ['hut', 44.5, 3.5], ['hut', 42.2, 0.4], ['hut', 45.0, 2.6]]
    .map(([k, lo, la]) => [k, ...L(lo, la)]).sort((a, b) => a[2] - b[2]);
  for (const [k, x, y, sc] of props) k === 'tree' ? acacia(x, y, 60 * sc, mode === 'dry' ? dry : dry) : aqal(x, y, 30 * sc, mode === 'dry' ? 0 : wet, t);
  towns(Pl, mode === 'dry' ? ['Muqdisho', 'Hargeysa', 'Gaalkacyo'] : ['Muqdisho', 'Kismaayo', 'Hargeysa', 'Baydhabo'], inv(t, q.a + .2, q.a + .6));
  if (mode === 'dry') { const [sx, sy] = L(48, 7, 230); sun(sx, sy, 50, dry, t); const [px, py] = L(45.5, 3); pinPill('DEYR 2025: ENGEGAN', px, py, 90, GOLD, INK, dry, 28); }
  else {
    { const [sx, sy] = L(49.5, 10.5, 200); sun(sx, sy, 44, dry, t); }
    { const [px, py] = L(47.2, 7.6); pinPill('WAQOOYI: ABAAR', px, py, 80, GOLD, INK, dry, 28); }
    skyCloud(Pl, 42.6, 2.6, 52, 210, wet, t, wet, 5);
    { const [px, py] = L(48.6, 2.6); pinPill('KOONFUR: DAAD', px, py, 80, BLUE, '#fff', wet, 28); }
  }
  // the displaced, walking with their bundles, on the floor in front of the slab
  const wp = mode === 'dry' ? 0 : inv(t, wt('s05', 'sannadkan') - .1, wt('s05', 'sannadkan') + .4);
  if (wp > 0) { const grp = [['elder', 196, 0], ['man', 210, 150], ['jilbaab', 206, 320], ['child', 128, 420], ['woman', 200, 560]], base = Pl.ybot + Pl.thick + 235;
    g.save(); g.globalAlpha = cl(wp * 2); grp.forEach(([k, h, dx], i) => person(lerp(-120, 90, wp) + dx + (t - T.s05) * 55, base + (k === 'child' ? 4 : 0), h, k, t, 1, i + 1)); g.restore(); }
}

// ---------- segments ----------
const SHOT = (m, extra) => ({ m, full: false, tilt: .02, z: [1.0, 1.08], paper: true, ...extra });
const SEG = [
  { a: 0, b: T.s02, kind: 'globe' },
  { a: T.s02, b: T.s03, kind: 'pacific', inn: 'slide' },
  { a: T.s03, b: wt('s03', 'magaceeda') - .1, kind: 'timeline', inn: 'slide' },
  { a: wt('s03', 'magaceeda') - .1, b: T.s04, kind: 'photo', shot: SHOT('M4', { tilt: .025, z: [1.0, 1.1] }), inn: 'slide' },
  { a: T.s04, b: T.s05, kind: 'indian', inn: 'slide', M: MAP_IND, ground: indianGround },
  { a: T.s05, b: wt('s05', 'sannadkan') - .1, kind: 'photo', shot: { m: 'M6', full: true, z: [1.0, 1.12] }, inn: 'slide' },
  { a: wt('s05', 'sannadkan') - .1, b: T.s06, kind: 'split', inn: 'slide', M: MAP_SPL, ground: (t, M) => splitGround(t, M, 'now') },
  { a: T.s06, b: wt('s06', 'deyr') - .1, kind: 'lanina', inn: 'slide' },
  { a: wt('s06', 'deyr') - .1, b: tLoop, kind: 'dry', inn: 'slide', M: MAP_SPL, ground: (t, M) => splitGround(t, M, 'dry') },
  { a: tLoop, b: DUR + .01, kind: 'globeLoop', inn: 'slide' },
];
SEG.forEach((s) => { if (s.shot) { s.shot.a = s.a; s.shot.b = s.b; } });
function drawSeg(s, t, dx) {
  g.save(); g.translate(dx, 0); g.fillStyle = BG; g.fillRect(0, 0, W, H);
  if (s.kind === 'globe') drawGlobe(globeState(t), t);
  else if (s.kind === 'globeLoop') drawGlobe(globeState(t - DUR), t);
  else if (s.kind === 'pacific') { drawPacific(t, pacificState(t, 'nino')); proofInset(t); }
  else if (s.kind === 'lanina') drawPacific(t, pacificState(t, 'lanina'));
  else if (s.kind === 'timeline') drawTimeline(t);
  else if (s.kind === 'indian') drawIndian(t, s);
  else if (s.kind === 'split') drawSplit(t, 'now', s);
  else if (s.kind === 'dry') drawSplit(t, 'dry', s);
  else if (s.kind === 'photo') { g.restore(); drawShot(s.shot, t, dx); return; }
  g.restore();
}
window.render = function (t) {
  window._t = t;
  let i = SEG.findIndex((s) => t >= s.a && t < s.b); if (i < 0) i = SEG.length - 1;
  const s = SEG[i], prev = SEG[i - 1], lt = t - s.a;
  for (const q of (s.inn === 'slide' && prev && lt < SLIDE) ? [prev, s] : [s]) if (q.ground) prepGround(q, t);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = BG; g.fillRect(0, 0, W, H);
  if (s.inn === 'slide' && prev && lt < SLIDE) { const e = eio(lt / SLIDE); drawSeg(prev, t, -W * e); drawSeg(s, t, W * (1 - e)); }
  else drawSeg(s, t, 0);
  note(t); numbers(t); labels(t); captions(t); brand();
};

// ---------- sound for the mix version ----------
EV.length = 0;
for (const s of SC) EV.push({ t: s.v, type: 'voice', id: s.id });
EV.push({ t: 0, type: 'clink' }, { t: .05, type: 'deep', dur: 1.1, gain: .7 }, { t: .4, type: 'whoosh', dur: 1.1, gain: .7 }, { t: wt('s01', 'daad') - .05, type: 'splash', gain: .7 });
for (const s of SEG.slice(1)) EV.push({ t: Math.max(0, s.a - .12), type: 'swipe', gain: .8 });
for (const s of SEG) if (s.kind === 'photo') EV.push({ t: s.a + .05, type: 'paper' });
EV.push({ t: wt('s02', 'kulul') + .1, type: 'paper' }, { t: wt('s03', 'wiilka') - .1, type: 'paper' });
EV.push({ t: T.s02 + .1, type: 'wind', dur: wt('s02', 'daciifa') - T.s02 + .4, gain: 1.1 }, { t: T.s02 + .1, type: 'sea', dur: T.s03 - T.s02, gain: .8 }, { t: wt('s02', 'biyaha'), type: 'whoosh', dur: 1.6, gain: .5 });
EV.push({ t: V.s03 + .1, type: 'tick', dur: wt('s03', 'socotaa') - V.s03 }, { t: wt('s03', '2') - .05, type: 'thump' }, { t: wt('s03', '9') - .05, type: 'thump' });
for (const [yr] of NINO) EV.push({ t: lerp(V.s03 + .1, wt('s03', 'socotaa'), (yr - 1980) / 45.5) + .05, type: 'pop', gain: .45 });
EV.push({ t: T.s04 + .1, type: 'sea', dur: T.s05 - T.s04, gain: .7 }, { t: wt('s04', 'uumi') - .1, type: 'shimmer', dur: 1.4, gain: .8 }, { t: wt('s04', 'roob') - .3, type: 'rain', dur: T.s05 - wt('s04', 'roob') + .4, gain: 1.0 }, { t: wt('s04', 'xilliga'), type: 'pop', gain: .6 });
EV.push({ t: T.s05 + .1, type: 'rain', dur: wt('s05', 'sannadkan') - T.s05, gain: .9 }, { t: wt('s05', 'barakiciyeen') - .05, type: 'thump' });
EV.push({ t: wt('s05', 'sannadkan') - .1, type: 'thunder', dur: 1.8, gain: .8 }, { t: wt('s05', 'koonfurta'), type: 'rain', dur: T.s06 - wt('s05', 'koonfurta'), gain: .9 }, { t: wt('s05', 'waqooyiga'), type: 'drywind', dur: T.s06 - wt('s05', 'waqooyiga'), gain: .7 });
EV.push({ t: T.s06 + .1, type: 'wind', dur: wt('s06', 'deyr') - T.s06, gain: 1.2 }, { t: T.s06 + .25, type: 'thump' }, { t: wt('s06', 'deyr') - .1, type: 'drywind', dur: tLoop - wt('s06', 'deyr'), gain: .9 });
EV.push({ t: tLoop - .05, type: 'deep', dur: 1.2, gain: .7 }, { t: tLoop + .1, type: 'air', dur: DUR - tLoop - .1, gain: .7 });
for (const e of EV) { if (e.dur) e.dur = Math.round(e.dur * 10) / 10; e.t = Math.round(e.t * 1000) / 1000; }
EV.sort((a, b) => a.t - b.t);
window.TEXTS = LB.flatMap((x) => x.l.filter(Boolean));
