// Waayo #08 · El Niño — animated scenes for the "mix" version (loaded after main.js; shares its globals).
// Flat 2D in the Archive palette: dark #111 ground with a faint chart grid, cream land, Somali blue water, warning red heat,
// gold for dry land and highlights. Real images (NOAA map, 1748 engraving, NASA flood photo) stay as the "proof" moments.
const CREAM = '#E9E2D0', INK = '#111111', SEA = '#16212c', SEA2 = '#1b2a38', MONO = (s) => `500 ${s}px Mono`;
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ease = eio;

// ---------- shared drawing helpers ----------
function chartGrid() {
  g.save(); g.strokeStyle = 'rgba(236,226,208,.05)'; g.lineWidth = 1;
  for (let x = 0; x <= W; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0; y <= H; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.restore();
}
function monoLabel(text, x, y, size = 24, col = 'rgba(236,226,208,.7)', align = 'center', p = 1) {
  if (p <= 0) return; g.save(); g.globalAlpha *= cl(p); g.font = MONO(size); g.letterSpacing = '3px'; g.fillStyle = col; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y); g.restore();
}
function pill(text, x, y, bg, fg, p, size = 30) { // a small label box (the label-stack grammar), popping in
  if (p <= 0) return; const s = back(cl(p)); g.save(); g.translate(x, y); g.scale(s, s); g.font = `900 ${size}px Mont`;
  const w = g.measureText(text).width + size * .9, h = size * 1.6; g.fillStyle = bg; g.fillRect(-w / 2, -h / 2, w, h);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 2); g.restore();
}
function cloud(x, y, s, a = 1) {
  g.save(); g.globalAlpha *= a; g.fillStyle = CREAM;
  for (const [dx, dy, r] of [[-1, .2, .55], [-.35, -.25, .75], [.35, -.1, .65], [.95, .25, .5], [0, .35, .6]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); g.fill(); }
  g.restore();
}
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

// ---------- faceless figures in Somali dress (flat, no faces) ----------
function person(x, y, h, kind, t, dir = 1) {
  const u = h / 10, sw = Math.sin(t * 7 + x * .05) * .55; g.save(); g.translate(x, y); g.scale(dir, 1); g.lineCap = 'round'; g.lineJoin = 'round';
  const head = () => { g.fillStyle = '#C9A57E'; g.beginPath(); g.arc(0, -u * 8.9, u * .95, 0, Math.PI * 2); g.fill(); };
  const legs = (top) => { g.strokeStyle = '#C9A57E'; g.lineWidth = u * .55; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * u * .35, top); g.lineTo(s * u * .35 + sw * s * u * 1.2, 0); g.stroke(); } };
  // bundle carried on the head
  g.fillStyle = '#8f6b45'; g.beginPath(); g.ellipse(0, -u * 10.5, u * 1.6, u * .75, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = GOLD; g.lineWidth = u * .25; g.beginPath(); g.moveTo(-u * 1.4, -u * 10.5); g.lineTo(u * 1.4, -u * 10.5); g.stroke();
  if (kind === 'woman' || kind === 'jilbaab') {
    legs(-u * .8);
    g.fillStyle = kind === 'woman' ? RED : BLUE; g.beginPath(); g.moveTo(-u * 1.1, -u * 7.6); g.lineTo(u * 1.1, -u * 7.6); g.lineTo(u * 2.1, -u * .5); g.lineTo(-u * 2.1, -u * .5); g.closePath(); g.fill(); // dirac / jilbaab
    head();
    if (kind === 'woman') { g.fillStyle = GOLD; g.beginPath(); g.moveTo(-u * 1.3, -u * 9.9); g.quadraticCurveTo(0, -u * 11, u * 1.3, -u * 9.6); g.lineTo(u * 1.6, -u * 5.2); g.lineTo(-u * .2, -u * 6.6); g.lineTo(-u * 1.4, -u * 8.2); g.closePath(); g.fill(); } // garbasaar
    else { g.fillStyle = '#2d5fa6'; g.beginPath(); g.arc(0, -u * 8.8, u * 1.35, Math.PI * .9, Math.PI * 2.1); g.lineTo(u * 1.8, -u * 6.2); g.lineTo(-u * 1.8, -u * 6.2); g.closePath(); g.fill(); }
  } else {
    legs(-u * 1.2);
    g.fillStyle = CREAM; g.fillRect(-u * 1.1, -u * 7.6, u * 2.2, u * 3.2); // shirt
    g.fillStyle = BLUE; g.fillRect(-u * 1.25, -u * 4.5, u * 2.5, u * 3.4); // macawis
    g.strokeStyle = 'rgba(17,17,17,.45)'; g.lineWidth = u * .18; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(-u * 1.25, -u * 4.5 + i * u * .85); g.lineTo(u * 1.25, -u * 4.5 + i * u * .85); g.stroke(); g.beginPath(); g.moveTo(-u * 1.25 + i * u * .62, -u * 4.5); g.lineTo(-u * 1.25 + i * u * .62, -u * 1.1); g.stroke(); } // checks
    head();
    g.fillStyle = CREAM; g.beginPath(); g.ellipse(0, -u * 9.55, u * .98, u * .5, 0, Math.PI, 0); g.fill(); // koofiyad
    g.strokeStyle = RED; g.lineWidth = u * .45; g.beginPath(); g.moveTo(-u * 1.1, -u * 7.5); g.lineTo(u * .3, -u * 5.8); g.lineTo(u * .5, -u * 4.2); g.stroke(); // shaal
    if (kind === 'elder') { g.strokeStyle = '#8f6b45'; g.lineWidth = u * .35; g.beginPath(); g.moveTo(u * 1.9, -u * 6.2); g.lineTo(u * 2.5, 0); g.stroke(); } // ul
  }
  g.strokeStyle = '#C9A57E'; g.lineWidth = u * .5; g.beginPath(); g.moveTo(-u * 1, -u * 7.2); g.lineTo(-u * 1.3, -u * 10); g.stroke(); g.beginPath(); g.moveTo(u * 1, -u * 7.2); g.lineTo(u * 1.3, -u * 10); g.stroke(); // arms up to the bundle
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
  const R = 420, cx = W / 2, cy = 990, lat0 = 4;
  const P = (lon, lat, lift = 1) => { const [x, y, z] = ortho(lon, lat, st.lon0, lat0); return [cx + x * R * lift, cy - y * R * lift, z]; };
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
    g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill();
  }
  // Somalia: floods (blue) as the arc arrives
  if (st.som > 0) { g.save(); g.fillStyle = BLUE; g.globalAlpha = st.som; for (const poly of window.SOM) { g.beginPath(); poly.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill(); } g.restore(); }
  // the warm Pacific: a red pulse with rings
  { const [x, y, z] = P(...PAC); if (z > 0) { const f = Math.sqrt(z);
    g.save(); const rg = g.createRadialGradient(x, y, 0, x, y, 120 * f); rg.addColorStop(0, 'rgba(214,64,69,.95)'); rg.addColorStop(1, 'rgba(214,64,69,0)'); g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, 150 * f, 90 * f, 0, 0, Math.PI * 2); g.fill();
    for (let k = 0; k < 3; k++) { const ph = (((st.ring / 1.1 + k / 3) % 1) + 1) % 1; g.globalAlpha = (1 - ph) * .8; g.strokeStyle = RED; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, (30 + ph * 150) * f, (18 + ph * 90) * f, 0, 0, Math.PI * 2); g.stroke(); }
    g.restore(); } }
  g.restore();
  // rim
  g.strokeStyle = 'rgba(236,226,208,.35)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke();
  // the arc: Pacific → Somalia, lifted off the surface, drawn on
  if (st.arc > 0) {
    g.save(); g.strokeStyle = RED; g.lineWidth = 7; g.lineCap = 'round'; g.setLineDash([18, 12]); g.beginPath(); let on = false; const N = 80, end = Math.floor(N * cl(st.arc));
    for (let i = 0; i <= end; i++) { const u = i / N, [lo, la] = slerpLL(PAC, SOMC, u), lift = 1 + .16 * Math.sin(Math.PI * u), [x, y, z] = P(lo, la, lift); if (z > -.25) { on ? g.lineTo(x, y) : g.moveTo(x, y); on = true; } else on = false; }
    g.stroke(); g.setLineDash([]); g.restore();
  }
  // annotations
  { const [x, y, z] = P(PAC[0], PAC[1] - 14); if (z > .2) monoLabel('BADWEYNTA BAASIFIGGA', x, y, 22, 'rgba(236,226,208,.8)', 'center', (z - .2) * 2); }
  { const [x, y, z] = P(SOMC[0] - 3, SOMC[1] - 10); if (z > .2 && st.som > .3) pill('SOOMAALIYA', x, y, BLUE, '#fff', st.som, 24); }
  monoLabel('DHULBARAHA · 0°', cx + R + 0, cy + 4, 18, 'rgba(236,226,208,.35)', 'right', 1);
}

// ---------- 2. the Pacific cross-section (El Niño / La Niña) ----------
// mode: wind strength w (1 normal, ~.15 weak, 1.5 La Niña), warm position p (0 west … 1 east), cool (east upwelling 0…1)
function drawPacific(t, st) {
  chartGrid();
  const L = 60, Rr = 1020, top = 900, bot = 1290;
  monoLabel('◀ GALBEED', L + 10, 470, 22, 'rgba(236,226,208,.55)', 'left'); monoLabel('BARI ▶', Rr - 10, 470, 22, 'rgba(236,226,208,.55)', 'right');
  monoLabel('BADWEYNTA BAASIFIGGA · JEEX', W / 2, 470, 22, 'rgba(236,226,208,.8)');
  // sea
  g.fillStyle = SEA; g.fillRect(L, top, Rr - L, bot - top);
  // cool upwelling in the east
  if (st.cool > 0) { const cg = g.createRadialGradient(Rr - 40, top, 10, Rr - 40, top, 420); cg.addColorStop(0, `rgba(65,137,221,${.85 * st.cool})`); cg.addColorStop(1, 'rgba(65,137,221,0)'); g.fillStyle = cg; g.fillRect(L, top, Rr - L, bot - top); }
  // the warm-water lens
  const cxw = lerp(250, 790, st.p), half = lerp(260, 300, st.p), depth = lerp(170, 95, st.p);
  g.save(); g.beginPath(); g.rect(L, top, Rr - L, bot - top); g.clip();
  g.fillStyle = RED; g.globalAlpha = .9; g.beginPath(); g.moveTo(cxw - half - 120, top); g.lineTo(cxw + half + 60, top);
  g.bezierCurveTo(cxw + half, top + depth * .9, cxw + 40, top + depth, cxw - 40, top + depth); g.bezierCurveTo(cxw - half, top + depth, cxw - half - 80, top + depth * .5, cxw - half - 120, top); g.fill();
  g.globalAlpha = .35; g.strokeStyle = CREAM; g.lineWidth = 2; for (let i = 0; i < 3; i++) { const yy = top + 22 + i * 28; g.beginPath(); for (let x = cxw - half; x < cxw + half; x += 8) { const yv = yy + Math.sin(x * .05 + t * 3 + i) * 4; x === cxw - half ? g.moveTo(x, yv) : g.lineTo(x, yv); } g.stroke(); }
  g.restore();
  pill('BIYO KULUL', cxw, top + depth * .45, RED, '#fff', st.warmLabel, 26);
  // thermocline
  g.save(); g.strokeStyle = 'rgba(236,226,208,.55)'; g.lineWidth = 3; g.setLineDash([14, 10]); g.beginPath(); g.moveTo(L, st.thW); g.bezierCurveTo(L + 320, st.thW, Rr - 320, st.thE, Rr, st.thE); g.stroke(); g.restore();
  monoLabel('XARIIQDA KULAYLKA', Rr - 20, st.thE + 30, 18, 'rgba(236,226,208,.5)', 'right');
  // land: west (Asia/Australia) and east (South America, the Andes)
  g.fillStyle = CREAM; g.beginPath(); g.moveTo(0, top - 70); g.lineTo(90, top - 40); g.lineTo(140, top); g.lineTo(120, H * .7); g.lineTo(0, H * .7); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(W, top - 300); g.lineTo(1040, top - 250); g.lineTo(1000, top - 120); g.lineTo(960, top); g.lineTo(975, H * .7); g.lineTo(W, H * .7); g.closePath(); g.fill();
  monoLabel('AASIYA', 64, top - 110, 20, 'rgba(236,226,208,.7)'); monoLabel('AMEERIKA', 1010, top - 340, 20, 'rgba(236,226,208,.7)');
  g.fillStyle = 'rgba(17,17,17,.6)'; g.fillRect(L, bot, Rr - L, 6);
  // the trade winds (blowing west)
  for (let i = 0; i < 3; i++) { const y = 640 + i * 75, len = 300 * st.w, x = lerp(300, 760, i / 2) - len / 2 + 120; arrowL(x, y, len, 7 + 3 * Math.min(1, st.w), lerp(.35, 1, cl(st.w)), t * 160 * st.w); }
  monoLabel('DABAYLAHA', W / 2, 580, 22, 'rgba(236,226,208,.8)', 'center', st.windLabel);
  // the rain clouds sit over the warm water
  cloud(cxw - 40, 780, 62, .95); cloud(cxw + 90, 800, 48, .85); rainFrom(cxw - 120, cxw + 140, 830, top, t, 36, .9, 11);
}
function pacificState(t, mode) {
  if (mode === 'lanina') { const lt = t - T.s06; return { w: 1.5, p: -.08, cool: 1, thW: 1150, thE: 930, warmLabel: 1, windLabel: 1 + 0 * lt }; }
  const dWeak = inv(t, wt('s02', 'daciifa') - .1, wt('s02', 'daciifa') + .55), dMove = ease(inv(t, wt('s02', 'biyaha') - .1, wt('s02', 'guura') + .3));
  return { w: lerp(1, .18, dWeak), p: dMove, cool: lerp(.75, .1, dMove), thW: lerp(1110, 1040, dMove), thE: lerp(950, 1030, dMove),
    warmLabel: inv(t, wt('s02', 'biyaha'), wt('s02', 'biyaha') + .3), windLabel: inv(t, wt('s02', 'dabaylaha') - .1, wt('s02', 'dabaylaha') + .25) };
}
// the NOAA map as a proof inset (a print on the desk) with a red loop on the warm tongue
function proofInset(t) {
  const a = wt('s02', 'kulul') + .1; if (t < a) return; const p = eo(inv(t, a, a + .35)), I = IMG.M3;
  const w = 470, h = w * I.height / I.width; g.save(); g.translate(lerp(W + 300, 770, p), 1440); g.rotate(.035);
  g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 30; g.shadowOffsetY = 10; g.fillStyle = PAPER; g.fillRect(-w / 2 - 10, -h / 2 - 10, w + 20, h + 46); g.shadowColor = 'transparent';
  g.drawImage(I, -w / 2, -h / 2, w, h);
  g.fillStyle = '#111'; g.font = '600 18px Play'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('NOAA · Nofembar 2023', -w / 2, h / 2 + 20);
  const P = ([u, v]) => [-w / 2 + u * w, -h / 2 + v * h]; handLoop(P, { c: [.62, .48], r: [.25, .12] }, w, h, inv(t, a + .45, a + 1.2), RED);
  g.restore();
}

// ---------- 3. the timeline of El Niño years (NOAA Oceanic Niño Index peaks, °C) ----------
const NINO = [[1982, 2.2], [1986, 1.7], [1991, 1.7], [1994, 1.1], [1997, 2.4], [2002, 1.3], [2006, 0.9], [2009, 1.6], [2015, 2.6], [2018, 0.9], [2023, 2.0]];
function drawTimeline(t) {
  chartGrid();
  const x0 = 90, x1 = 990, y = 1140, X = (yr) => lerp(x0, x1, (yr - 1980) / 45), lt = t - T.s03;
  const play = lerp(1980, 2025.5, ease(inv(t, V.s03 + .1, wt('s03', 'socotaa')))), zoom = ease(inv(t, wt('s03', '9') - .2, wt('s03', '9') + .5));
  monoLabel('EL NIÑO · 1980 → 2025', W / 2, 520, 24, 'rgba(236,226,208,.85)');
  monoLabel('kulaylka badda (°C) · ONI', x0, 590, 18, 'rgba(236,226,208,.45)', 'left');
  // axis and ticks
  g.strokeStyle = CREAM; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
  for (let yr = 1980; yr <= 2025; yr++) { const x = X(yr), big = yr % 10 === 0; g.lineWidth = big ? 3 : 1.5; g.strokeStyle = big ? CREAM : 'rgba(236,226,208,.4)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + (big ? 18 : 9)); g.stroke(); if (big) monoLabel(String(yr), x, y + 44, 22, 'rgba(236,226,208,.7)'); }
  // the bumps, popping as the playhead passes; gaps marked in gold
  let prev = null;
  for (const [yr, pk] of NINO) {
    const p = inv(play, yr, yr + .6); if (p <= 0) { prev = null; continue; }
    const x = X(yr + .5), hgt = pk * 140 * back(p), hw = 15 + 30 * zoom * (yr === 2023);
    g.fillStyle = RED; g.beginPath(); g.moveTo(x - hw - 10, y); g.bezierCurveTo(x - hw, y, x - hw * .6, y - hgt, x, y - hgt); g.bezierCurveTo(x + hw * .6, y - hgt, x + hw, y, x + hw + 10, y); g.closePath(); g.fill();
    monoLabel(String(yr), x, y - hgt - 26, 19, CREAM, 'center', p);
    if (prev) { const xa = prev, gap = yr - prevYr; g.save(); g.globalAlpha = p; g.strokeStyle = GOLD; g.lineWidth = 3; g.beginPath(); g.moveTo(xa, y + 74); g.quadraticCurveTo((xa + x) / 2, y + 130, x, y + 74); g.stroke(); g.restore(); monoLabel(String(gap), (xa + x) / 2, y + 126, 20, GOLD, 'center', p); }
    prev = x; var prevYr = yr; // eslint-disable-line no-var
  }
  monoLabel('farqiga (sano)', x1, y + 170, 18, 'rgba(255,210,63,.7)', 'right', inv(play, 1990, 1992));
  // the playhead
  if (play < 2025.4) { const x = X(play); g.strokeStyle = GOLD; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 640); g.lineTo(x, y); g.stroke(); monoLabel(String(Math.floor(play)), x, 620, 22, GOLD); }
  // how long one lasts: a bracket under 2023
  if (zoom > 0) { const xa = X(2023.4), xb = X(2024.4); g.save(); g.globalAlpha = zoom; g.strokeStyle = GOLD; g.lineWidth = 4; g.beginPath(); g.moveTo(xa, y - 340); g.lineTo(xa, y - 360); g.lineTo(xb, y - 360); g.lineTo(xb, y - 340); g.stroke(); g.restore(); monoLabel('≈ 1 sano', (xa + xb) / 2 - 10, y - 392, 22, GOLD, 'right', zoom); }
}

// ---------- regional maps (equirectangular) ----------
function makeMap(lonA, lonB, latT, latB, x0, x1, y0) { const k = (x1 - x0) / (lonB - lonA); return { X: (lo) => x0 + (lo - lonA) * k, Y: (la) => y0 + (latT - la) * k, k, x0, x1, y0, y1: y0 + (latT - latB) * k }; }
function polyPath(M, poly) { g.beginPath(); poly.forEach(([lo, la], i) => (i ? g.lineTo(M.X(lo), M.Y(la)) : g.moveTo(M.X(lo), M.Y(la)))); g.closePath(); }
function baseMap(M, opt = {}) {
  g.save(); g.beginPath(); g.rect(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0); g.clip();
  g.fillStyle = SEA; g.fillRect(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0);
  if (opt.warm > 0) { const [wx, wy] = [M.X(opt.warmAt[0]), M.Y(opt.warmAt[1])], rg = g.createRadialGradient(wx, wy, 0, wx, wy, 520 * opt.warm); rg.addColorStop(0, 'rgba(214,64,69,.85)'); rg.addColorStop(1, 'rgba(214,64,69,0)'); g.fillStyle = rg; g.fillRect(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0); }
  g.strokeStyle = 'rgba(236,226,208,.08)'; g.lineWidth = 1; for (let lo = -180; lo <= 180; lo += 5) { const x = M.X(lo); if (x > M.x0 && x < M.x1) { g.beginPath(); g.moveTo(x, M.y0); g.lineTo(x, M.y1); g.stroke(); } }
  for (let la = -40; la <= 40; la += 5) { const y = M.Y(la); if (y > M.y0 && y < M.y1) { g.beginPath(); g.moveTo(M.x0, y); g.lineTo(M.x1, y); g.strokeStyle = la === 0 ? 'rgba(236,226,208,.25)' : 'rgba(236,226,208,.08)'; g.stroke(); } }
  g.fillStyle = CREAM; for (const poly of window.HORN) { polyPath(M, poly); g.fill(); }
  if (opt.highlands) { const [hx, hy] = [M.X(39), M.Y(8.5)], hg = g.createRadialGradient(hx, hy, 0, hx, hy, 9 * M.k); hg.addColorStop(0, 'rgba(143,107,69,.55)'); hg.addColorStop(1, 'rgba(143,107,69,0)'); g.fillStyle = hg; g.fillRect(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0); }
  // Somalia with its own tints
  for (const poly of window.SOM) { polyPath(M, poly); g.fillStyle = '#F4EBCF'; g.fill(); }
  if (opt.tint) { g.save(); for (const poly of window.SOM) polyPath(M, poly); g.clip(); opt.tint(); g.restore(); }
  g.strokeStyle = INK; g.lineWidth = 2.5; for (const poly of window.SOM) { polyPath(M, poly); g.stroke(); }
  // rivers
  if (opt.rivers) for (const R of [JUB, SHA]) { g.strokeStyle = BLUE; g.lineWidth = opt.rivers; g.lineCap = g.lineJoin = 'round'; g.beginPath(); R.forEach(([lo, la], i) => (i ? g.lineTo(M.X(lo), M.Y(la)) : g.moveTo(M.X(lo), M.Y(la)))); g.stroke(); }
  g.restore();
  g.strokeStyle = 'rgba(236,226,208,.35)'; g.lineWidth = 2; g.strokeRect(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0);
}
const JUB = [[39.6, 5.6], [40.8, 4.7], [42.05, 4.17], [42.35, 3.3], [42.3, 2.4], [42.5, 1.4], [42.6, .6], [42.55, -.2]];
const SHA = [[42.5, 7.0], [43.55, 5.95], [44.6, 5.2], [45.2, 4.74], [45.5, 3.8], [45.5, 2.78], [45.12, 2.14], [44.4, 1.6], [43.6, 1.0], [42.9, .55]];

// ---------- 4. the Indian Ocean link (Deyr rains) ----------
function drawIndian(t) {
  chartGrid();
  const M = makeMap(36, 60, 14, -6, 40, 1040, 470);
  const warm = ease(inv(t, wt('s04', 'kululaysaa') - .1, wt('s04', 'hindiya') + .6));
  const rainP = inv(t, wt('s04', 'roob') - .15, wt('s04', 'roob') + .4);
  baseMap(M, { warm, warmAt: [54, 1], highlands: true, rivers: 2 + 4 * rainP });
  monoLabel('BADWEYNTA HINDIYA', M.X(55), M.Y(-4.2), 24, CREAM, 'center', inv(t, wt('s04', 'badweynta'), wt('s04', 'badweynta') + .3));
  monoLabel('BUURAHA ITOOBIYA', M.X(38.5), M.Y(11.6), 18, 'rgba(17,17,17,.7)', 'center', inv(t, T.s04 + .2, T.s04 + .6));
  monoLabel('SOOMAALIYA', M.X(46.5), M.Y(7.4), 22, INK, 'center', inv(t, wt('s04', 'soomaaliya'), wt('s04', 'soomaaliya') + .3));
  // the coastline traced in blue as Somalia is named
  { const p = inv(t, wt('s04', 'soomaaliya'), wt('s04', 'soomaaliya') + .9); if (p > 0) { const pts = COASTLINE.map(([lo, la]) => [M.X(lo), M.Y(la)]); handLine(pts, p, BLUE, false); } }
  // warm water ripples, then steam, then clouds drifting west, then rain
  const st = inv(t, wt('s04', 'uumi') - .2, wt('s04', 'uumi') + .5);
  if (st > 0) { g.save(); g.fillStyle = CREAM; for (let i = 0; i < 160; i++) { const life = ((t * .7 + hash(i)) % 1), x = M.X(49 + hash(i + 1) * 10) - life * 90, y = M.Y(-3 + hash(i + 2) * 9) - life * 170; g.globalAlpha = st * (1 - life) * .7; g.beginPath(); g.arc(x, y, 3 + hash(i + 5) * 4, 0, Math.PI * 2); g.fill(); } g.restore(); }
  const cp = ease(inv(t, wt('s04', 'uumi') + .1, wt('s04', 'roob') + .4));
  if (cp > 0) for (let i = 0; i < 5; i++) { const x = lerp(M.X(54 + i * 1.2), M.X(41 + i * 1.5), cp), y = M.Y(lerp(1 + i * 1.2, 2.5 + i * 1.5, cp)); cloud(x, y, 34 + i * 6, cl(cp * 2) * .95); }
  if (rainP > 0) { rainFrom(M.X(39), M.X(46), M.Y(9), M.Y(-1), t, 70, rainP, 3); }
  // the season strip: Deyr = Okt–Dis
  const dp = inv(t, wt('s04', 'xilliga') - .1, wt('s04', 'xilliga') + .4), MON = ['Jan', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Lul', 'Ogo', 'Seb', 'Okt', 'Nof', 'Dis'];
  if (dp > 0) { const cw = 84, x0 = W / 2 - cw * 6, y0 = 1350; g.save(); g.globalAlpha = cl(dp * 2);
    MON.forEach((m, i) => { const on = i >= 9; g.fillStyle = on ? BLUE : 'rgba(236,226,208,.12)'; g.fillRect(x0 + i * cw + 2, y0, cw - 4, 74); g.font = MONO(24); g.fillStyle = on ? '#fff' : 'rgba(236,226,208,.6)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m, x0 + i * cw + cw / 2, y0 + 38); });
    g.restore(); pill('DEYR', x0 + cw * 10.5, y0 - 38, BLUE, '#fff', dp, 30); }
}
// the Somali coast from Raas Caseyr (Guardafui) south to the Kenyan border
const COASTLINE = [[51.27, 11.8], [51.1, 10.4], [50.8, 9.3], [50.0, 8.1], [49.2, 6.6], [48.3, 5.0], [47.3, 3.7], [46.3, 2.6], [45.3, 1.9], [44.2, 1.1], [43.1, .1], [42.0, -.9], [41.6, -1.6]];

// ---------- 5. Somalia now: south flood, north drought (with the displaced walking) ----------
function drawSplit(t, mode) {
  chartGrid();
  const M = makeMap(38.5, 52, 12.6, -2.2, 60, 1020, 450);
  const dry = mode === 'dry' ? ease(inv(t, wt('s06', 'deyr') - .1, wt('s06', 'deyr') + .5)) : ease(inv(t, wt('s05', 'waqooyiga') - .1, wt('s05', 'waqooyiga') + .5));
  const wet = mode === 'dry' ? 0 : ease(inv(t, wt('s05', 'koonfurta') - .1, wt('s05', 'koonfurta') + .5));
  baseMap(M, { rivers: 3 + 8 * wet, tint: () => {
    if (mode === 'dry') { g.fillStyle = `rgba(255,210,63,${.8 * dry})`; g.fillRect(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0); return; }
    g.fillStyle = `rgba(255,210,63,${.8 * dry})`; g.fillRect(M.x0, M.y0, M.x1 - M.x0, M.Y(6) - M.y0);
    g.fillStyle = `rgba(65,137,221,${.85 * wet})`; g.fillRect(M.x0, M.Y(4.6), M.x1 - M.x0, M.y1 - M.Y(4.6));
    if (wet > 0) { g.strokeStyle = `rgba(236,226,208,${.35 * wet})`; g.lineWidth = 3; for (let i = 0; i < 12; i++) { const y = M.Y(4.4) + i * 34; g.beginPath(); for (let x = M.x0; x < M.x1; x += 10) g.lineTo(x, y + Math.sin(x * .04 + t * 3 + i) * 5); g.stroke(); } }
  } });
  if (mode === 'dry') { sun(M.X(46), M.Y(6), 46, dry, t); pill('DEYR ENGEGAN', M.X(46), M.Y(1.2), GOLD, INK, dry, 30); monoLabel('2025', M.X(46), M.Y(-.4), 24, INK, 'center', dry); return; }
  sun(M.X(48.6), M.Y(9.4), 40, dry, t); pill('WAQOOYI: ABAAR', M.X(47.5), M.Y(7.2), GOLD, INK, dry, 28);
  cloud(M.X(42.6), M.Y(3.6), 40, wet); rainFrom(M.X(41.2), M.X(44.2), M.Y(3.4), M.Y(1.2), t, 40, wet, 5);
  pill('KOONFUR: DAAD', M.X(48.6), M.Y(2.4), BLUE, '#fff', wet, 28);
  // the displaced, walking with their bundles
  const wp = inv(t, wt('s05', 'sannadkan') - .1, wt('s05', 'sannadkan') + .4);
  if (wp > 0) { const kinds = ['woman', 'man', 'jilbaab', 'elder', 'woman'], base = M.y1 - 12;
    g.save(); g.globalAlpha = cl(wp * 2); kinds.forEach((k, i) => person(lerp(-60, 140, wp) + i * 120 + (t - T.s05) * 60, base, 150 - (i % 2) * 14, k, t + i * .3)); g.restore(); }
}

// ---------- segments ----------
const SHOT = (m, extra) => ({ m, full: false, tilt: .02, z: [1.0, 1.08], paper: true, ...extra });
const SEG = [
  { a: 0, b: T.s02, kind: 'globe' },
  { a: T.s02, b: T.s03, kind: 'pacific', inn: 'slide' },
  { a: T.s03, b: wt('s03', 'magaceeda') - .1, kind: 'timeline', inn: 'slide' },
  { a: wt('s03', 'magaceeda') - .1, b: T.s04, kind: 'photo', shot: SHOT('M4', { tilt: .025, z: [1.0, 1.1] }), inn: 'slide' },
  { a: T.s04, b: T.s05, kind: 'indian', inn: 'slide' },
  { a: T.s05, b: wt('s05', 'sannadkan') - .1, kind: 'photo', shot: { m: 'M6', full: true, z: [1.0, 1.12] }, inn: 'slide' },
  { a: wt('s05', 'sannadkan') - .1, b: T.s06, kind: 'split', inn: 'slide' },
  { a: T.s06, b: wt('s06', 'deyr') - .1, kind: 'lanina', inn: 'slide' },
  { a: wt('s06', 'deyr') - .1, b: tLoop, kind: 'dry', inn: 'slide' },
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
  else if (s.kind === 'indian') drawIndian(t);
  else if (s.kind === 'split') drawSplit(t, 'now');
  else if (s.kind === 'dry') drawSplit(t, 'dry');
  else if (s.kind === 'photo') { g.restore(); drawShot(s.shot, t, dx); return; }
  g.restore();
}
window.render = function (t) {
  g.fillStyle = BG; g.fillRect(0, 0, W, H);
  let i = SEG.findIndex((s) => t >= s.a && t < s.b); if (i < 0) i = SEG.length - 1;
  const s = SEG[i], prev = SEG[i - 1], lt = t - s.a;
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
