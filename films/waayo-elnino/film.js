// Waayo? · El Niño: the film (it loops: the last frame is the first) on one timeline. Scene times come from timeline.js (voice lengths), card changes from the
// spoken words (voices/words.js). render(t) draws film second t; EV lists the sound events; TEXTS(t) reports visible text.
(function () {
  const { W, H, PAL, E, clamp, lerp, inv, disc, seg, rrect, poly, ring, mix, rgba } = G;
  const SC = window.SC, WD = window.WORDS, DUR = window.DUR, INK = G.INK, CREAM = G.CREAM;
  const S = (id) => SC.find((s) => s.id === id);
  // absolute time of the n-th word (in scene id) that starts with `p`
  const wt = (id, p, n = 0) => {
    let k = 0;
    for (const x of WD[id]) if (x.w.toLowerCase().startsWith(p.toLowerCase()) && k++ === n) return S(id).v + x.t0;
    throw new Error(`word ${p}#${n} not in ${id}`);
  };
  const HUE = { s01: 'blue', s02: 'teal', s03: 'sun', s04: 'coral', s05: 'green', s06: 'blue' };
  const sceneAt = (t) => { let s = SC[0]; for (const x of SC) if (t >= x.t) s = x; return s; };
  const SUN = PAL.sun.t[2], SUNL = '#ffd45c';
  const CX = 540, CY = 740, R = 360;          // the stage disc
  const TY = 1252;                            // title baseline

  // ───────── cards: [start time, scene, draw(ctx, lt, P, t), title, title start] ─────────
  const C = [];
  const card = (t0, sc, draw, title, ev = []) => C.push({ t0, sc, draw, title, ev });

  // ═════════ the El Niño story's cards (spliced into film.js by tools/splice.py) ═════════
  // Fahaan colours with the brief's meanings: warm water = coral, cool water and wind = blue, heat = yellow, land = green
  const WARM = PAL.coral.t[2], WARMD = PAL.coral.t[1], COOL = PAL.blue.t[2], COOLL = PAL.blue.t[3], HEAT = PAL.sun.t[2], LAND = PAL.green.t[2], LANDL = PAL.green.t[3], WHITE = '#ffffff', NAVY = INK;
  const SEA = '#d6e7f8';
  const sinceW = (id, p, n = 0) => wt(id, p, n) - S(id).t;
  const pill = (ctx, s, x, y, bg, fg, k = 1, px = 38) => {
    if (k <= 0) return; ctx.save(); ctx.globalAlpha = clamp(k); ctx.font = `800 ${px}px Montserrat`; ctx.letterSpacing = '3px';
    const tw = ctx.measureText(s).width; rrect(ctx, x - tw / 2 - 22, y - px * 0.8, tw + 44, px * 1.6, px * 0.8, bg);
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x + 1, y + 2); ctx.restore();
  };
  const source = (ctx, s, k = 1) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha = 0.75 * clamp(k); ctx.font = '500 24px "DM Mono"'; ctx.letterSpacing = '2px'; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText(s, CX, 1128); ctx.restore(); };
  const bigNum = (ctx, to, x, y, px, p, col, fmt = (v) => Math.round(v).toLocaleString('en-US')) => {
    if (p <= 0) return; const k = E.oBack(clamp(p * 3), 1.6);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = col; ctx.font = `900 ${px}px Montserrat`; ctx.letterSpacing = '-3px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(fmt(to * E.o3(p)), 0, 0); ctx.restore();
  };
  const bigText = (ctx, s, x, y, px, k, col) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = col; ctx.font = `900 ${px}px Montserrat`; ctx.letterSpacing = '-2px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, 0); ctx.restore(); };
  const label = (ctx, s, x, y, k = 1, px = 30, col = INK) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha = clamp(k); ctx.fillStyle = col; ctx.font = `800 ${px}px Montserrat`; ctx.textAlign = 'center'; ctx.fillText(s, x, y); ctx.restore(); };
  const clipStage = (ctx, f) => { ctx.save(); ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.clip(); f(); ctx.restore(); };
  const flow = (ctx, a, b, lt, col, p = 1, w = 10) => {
    if (p <= 0) return; const e = [lerp(a[0], b[0], p), lerp(a[1], b[1], p)];
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.setLineDash([w * 2.6, w * 2.2]); ctx.lineDashOffset = -lt * 110;
    ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...e); ctx.stroke(); ctx.setLineDash([]);
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), h = w * 2.6; ctx.beginPath(); ctx.moveTo(e[0] - Math.cos(ang - 0.6) * h, e[1] - Math.sin(ang - 0.6) * h); ctx.lineTo(...e); ctx.lineTo(e[0] - Math.cos(ang + 0.6) * h, e[1] - Math.sin(ang + 0.6) * h); ctx.stroke(); ctx.restore();
  };
  // longitudes west of 20°W move to the right so the Pacific sits in one piece between Asia and the Americas
  const L = (lon) => (lon < -20 ? lon + 360 : lon);
  const proj = (x0, y0, lon0, lat0, k) => ([lon, lat]) => [x0 + (L(lon) - lon0) * k, y0 - (lat - lat0) * k * 1.1];
  const world = proj(70, CY, 25, 0, 3.6);
  const clipMap = (ctx, f) => { ctx.save(); ctx.beginPath(); ctx.roundRect(40, 400, 1000, 720, 44); ctx.clip(); f(); ctx.restore(); };                 // Somalia on the left, the Pacific in the middle, the Americas on the right
  const land = (ctx, pj, col) => G.geo(ctx, window.LAND, pj, col);
  const cloud = (ctx, x, y, s, col = WHITE) => G.cloud(ctx, x, y, s, col);
  const drops = (ctx, x, y, w, h, lt, col = COOL, n = 8) => { for (let i = 0; i < n; i++) { const u = (lt * 1.8 + i / n) % 1; G.drop(ctx, x - w / 2 + (i + 0.5) * w / n, y + u * h, 7, rgba(col, 1 - u)); } };

  // ——— the opening (also what the film loops into): a coral pulse in the Pacific sends a wave across to Somalia ———
  const opening = (ctx, lt) => {
    const T = lt + 4;
    clipMap(ctx, () => { ctx.fillStyle = SEA; ctx.fillRect(0, 0, W, H); land(ctx, world, LANDL); });
    const pac = world([205, -2]), som = world([46, 5]);
    for (let i = 0; i < 3; i++) { const u = (T * 0.8 + i / 3) % 1; G.ring(ctx, pac[0], pac[1], 20 + u * 120, 10 * (1 - u), rgba(WARM, 1 - u)); }
    disc(ctx, pac[0], pac[1], 26, WARM);
    // the wave: an arc travelling from the Pacific to Somalia, over and over
    const u = (T * 0.55) % 1, n = 24;
    ctx.save(); ctx.strokeStyle = WARMD; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath();
    for (let j = 0; j <= n; j++) { const v = Math.max(0, u - 0.35) + (Math.min(u, 1) - Math.max(0, u - 0.35)) * j / n, x = lerp(pac[0], som[0], v), y = lerp(pac[1], som[1], v) - Math.sin(v * Math.PI) * 170 + Math.sin(v * 30 - T * 6) * 8; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke(); ctx.restore();
    const hit = 0.5 + 0.5 * Math.sin(T * 3.4);
    G.geo(ctx, window.SOM, world, mix(LAND, COOL, 0.55 + 0.45 * hit));
    pill(ctx, 'SOOMAALIYA', som[0] + 40, som[1] + 70, NAVY, WHITE, 1, 20);
    for (let i = 0; i < 3; i++) { const r = (T * 0.9 + i / 3) % 1; G.ring(ctx, som[0] + 6, som[1], 14 + r * 70, 6 * (1 - r), rgba(COOL, 1 - r)); }
    cloud(ctx, som[0] + 10, som[1] - 70, 46); drops(ctx, som[0] + 10, som[1] - 60, 70, 80, T, COOL, 5);
  };

  // ——— 1 · hook: a faraway ocean brought floods to Somalia ———
  card(0, 's01', (ctx, lt) => opening(ctx, lt), 'DAAD', [[0.02, 'rain', { dur: 1.9, gain: 0.8 }], [0.4, 'whoosh', { dur: 0.8 }]]);

  // ——— 2 · it's El Niño, thousands of km away: the Pacific winds weaken, warm water moves east ———
  card(S('s02').t, 's02', (ctx, lt) => {
    clipMap(ctx, () => { ctx.fillStyle = SEA; ctx.fillRect(0, 0, W, H); land(ctx, world, LANDL); G.geo(ctx, window.SOM, world, LAND); });
    const pac = world([205, -2]), som = world([46, 5]), p = E.io(inv(0.3, 1.3, lt));
    ctx.save(); ctx.setLineDash([16, 14]); ctx.strokeStyle = NAVY; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(som[0], som[1] + 60); ctx.lineTo(lerp(som[0], pac[0], p), som[1] + 60); ctx.stroke(); ctx.restore();
    disc(ctx, pac[0], pac[1], 26, WARM);
    pill(ctx, 'KUMANAAN KM', (som[0] + pac[0]) / 2, som[1] + 120, NAVY, WHITE, E.oBack(inv(0.6, 0.9, lt)), 30);
    source(ctx, 'NOAA', E.o3(inv(0.4, 0.8, lt)));
  }, 'EL NIÑO', [[0.3, 'whoosh', { dur: 0.9 }]]);
  const pacific = proj(60, CY, 115, 0, 5.4);
  const pacificBase = (ctx) => clipMap(ctx, () => { ctx.fillStyle = SEA; ctx.fillRect(0, 0, W, H); land(ctx, pacific, LANDL); });
  card(wt('s02', 'badweynta') - 0.1, 's02', (ctx, lt) => {
    pacificBase(ctx);
    const td = sinceW('s02', 'daciifa,') - (sinceW('s02', 'badweynta') - 0.1), weak = E.io(inv(td - 0.3, td + 0.5, lt));
    clipMap(ctx, () => { ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = WARM; ctx.beginPath(); ctx.ellipse(pacific([150, 0])[0], CY, 150, 90, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); });
    for (let r = 0; r < 3; r++) { const y = CY - 150 + r * 150, len = lerp(420, 130, weak);   // the trade winds blow west, then weaken
      ctx.save(); ctx.globalAlpha = lerp(1, 0.35, weak); flow(ctx, [860, y], [860 - len, y], lt, COOL, E.o3(inv(0.05 + r * 0.1, 0.45 + r * 0.1, lt)), 14); ctx.restore(); }
    pill(ctx, 'ASIA', 200, 450, NAVY, WHITE, 1, 24); pill(ctx, 'AMERICA', 900, 450, NAVY, WHITE, 1, 24);
    source(ctx, 'NOAA', 1);
  }, 'EL NIÑO', [[0.1, 'wind', { dur: 2.2, gain: 0.8 }], [sinceW('s02', 'daciifa,') - sinceW('s02', 'badweynta'), 'whoosh', { dur: 0.7, gain: 0.5 }]]);
  card(wt('s02', 'biyaha') - 0.1, 's02', (ctx, lt) => {
    pacificBase(ctx);
    const m = E.io(inv(0.1, 1.4, lt)), x = lerp(pacific([150, 0])[0], pacific([255, 0])[0], m);
    clipMap(ctx, () => { ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = WARM; ctx.beginPath(); ctx.ellipse(x, CY, lerp(150, 200, m), 95, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); });
    flow(ctx, [x - 120, CY - 150], [x + 90, CY - 150], lt, WARMD, 1, 12);
    for (let r = 0; r < 2; r++) { ctx.save(); ctx.globalAlpha = 0.35; flow(ctx, [860, CY - 75 + r * 150], [730, CY - 75 + r * 150], lt, COOL, 1, 12); ctx.restore(); }
    label(ctx, 'BIYO KULUL', x, CY + 10, 1, 30, WHITE); source(ctx, 'NOAA', 1);
  }, 'BIYO KULUL', [[0.1, 'sea', { dur: 1.8, gain: 0.7 }]]);

  // ——— 3 · every 2–7 years, lasting 9–12 months; the name means "the little boy" ———
  const calendar = (ctx, top, bottom, lt) => {
    rrect(ctx, CX - 230, 500, 460, 500, 40, WHITE); rrect(ctx, CX - 230, 500, 460, 130, 40, HEAT); ctx.fillStyle = HEAT; ctx.fillRect(CX - 230, 570, 460, 60);
    for (const x of [CX - 120, CX + 120]) rrect(ctx, x - 14, 470, 28, 80, 14, NAVY);
    const f = (lt * 3) % 1; if (lt < 0.9) { ctx.save(); ctx.globalAlpha = 1 - f; rrect(ctx, CX - 230, 630 - f * 70, 460, 40, 8, '#eef2f7'); ctx.restore(); }
    bigText(ctx, top, CX, 770, 150, 1, NAVY); label(ctx, bottom, CX, 920, 1, 64, NAVY);
  };
  card(S('s03').t, 's03', (ctx, lt) => { calendar(ctx, '2–7', 'SANO', lt); source(ctx, 'NOAA', 1); }, '2–7 SANO', [[0, 'pop'], [0.1, 'tick', { dur: 0.8 }]]);
  card(wt('s03', 'waxayna') - 0.1, 's03', (ctx, lt) => { calendar(ctx, '9–12', 'BILOOD', lt); source(ctx, 'NOAA', 1); }, '9–12 BILOOD', [[0, 'pop'], [0.1, 'tick', { dur: 0.8 }]]);
  card(wt('s03', 'magaceeda') - 0.1, 's03', (ctx, lt) => {
    clipStage(ctx, () => { ctx.fillStyle = SEA; ctx.fillRect(0, 0, W, H); ctx.fillStyle = COOLL; ctx.fillRect(0, 880, W, 300); });
    const bob = Math.sin(lt * 3) * 8;
    poly(ctx, [[CX - 170, 860 + bob], [CX + 170, 860 + bob], [CX + 120, 930 + bob], [CX - 130, 930 + bob]], NAVY); G.seg(ctx, [CX - 10, 860 + bob], [CX - 10, 650 + bob], 10, NAVY);
    poly(ctx, [[CX, 660 + bob], [CX + 140, 840 + bob], [CX, 840 + bob]], WHITE);
    for (let i = 0; i < 6; i++) { const x = ((lt * 60 + i * 200) % 1200) - 60; ctx.save(); ctx.strokeStyle = WHITE; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, 900); ctx.quadraticCurveTo(x + 40, 880, x + 80, 900); ctx.stroke(); ctx.restore(); }
    pill(ctx, 'EL NIÑO = WIILKA YAR', CX, 1050, NAVY, WHITE, E.oBack(inv(sinceW('s03', "'wiilka") - (sinceW('s03', 'magaceeda') - 0.1) - 0.1, sinceW('s03', "'wiilka") - (sinceW('s03', 'magaceeda') - 0.1) + 0.2, lt)), 30);
  }, 'WIILKA YAR', [[0.05, 'sea', { dur: 1.6, gain: 0.6 }], [sinceW('s03', "'wiilka") - sinceW('s03', 'magaceeda'), 'ding']]);

  // ——— 4 · El Niño often warms the Indian Ocean next to Somalia: warm water, more evaporation, more Deyr rain ———
  const io = proj(CX - 330, CY - 40, 40, 5, 22);
  card(S('s04').t, 's04', (ctx, lt) => {
    const w = E.io(inv(0.2, 1.6, lt));
    clipStage(ctx, () => { ctx.fillStyle = mix(SEA, WARM, w * 0.8); ctx.fillRect(0, 0, W, H); land(ctx, io, LANDL); G.geo(ctx, window.SOM, io, LAND); });
    for (let i = 0; i < 5; i++) { const x = 640 + i * 70, u = (lt * 0.8 + i * 0.2) % 1; ctx.save(); ctx.globalAlpha = w * (1 - u); ctx.strokeStyle = WHITE; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath();
      for (let j = 0; j <= 10; j++) { const yy = 900 - u * 200 - j * 18, xx = x + Math.sin(j * 0.9 + lt * 4) * 12; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); ctx.restore(); }
    pill(ctx, 'BADWEYNTA HINDIYA', 780, 1040, NAVY, WHITE, E.oBack(inv(0.3, 0.6, lt)), 24);
    source(ctx, 'University of Bristol', E.o3(inv(0.6, 1.0, lt)));
  }, 'BADWEYNTA HINDIYA', [[0.2, 'sea', { dur: 2.8, gain: 0.7 }]]);
  card(wt('s04', 'biyo') - 0.1, 's04', (ctx, lt) => {
    const b0 = sinceW('s04', 'biyo') - 0.1, T = [0, sinceW('s04', 'uumi') - b0 - 0.1, sinceW('s04', 'roob') - b0 - 0.1], tx = sinceW('s04', 'xilliga') - b0 - 0.1;
    [[200, 0], [CX, 1], [880, 2]].forEach(([x, i]) => { const k = E.oBack(inv(T[i], T[i] + 0.3, lt)); if (k <= 0) return; disc(ctx, x, 720, 130 * k, WHITE);
      ctx.save(); ctx.translate(x, 720); ctx.scale(k, k);
      if (i === 0) { ctx.fillStyle = WARM; ctx.beginPath(); ctx.moveTo(-80, 30); for (let j = 0; j <= 8; j++) ctx.lineTo(-80 + j * 20, 30 + Math.sin(j * 1.4 + lt * 5) * 10); ctx.lineTo(80, 80); ctx.lineTo(-80, 80); ctx.closePath(); ctx.fill();
        for (let j = 0; j < 3; j++) { ctx.strokeStyle = HEAT; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-40 + j * 40, 10); ctx.quadraticCurveTo(-55 + j * 40, -30, -40 + j * 40, -70); ctx.stroke(); } }
      if (i === 1) cloud(ctx, 0, 40, 95, '#c9d6e6');
      if (i === 2) { cloud(ctx, 0, 0, 85, '#9fb1c7'); drops(ctx, 0, 20, 120, 80, lt, COOL, 6); }
      ctx.restore();
      if (i < 2 && lt > T[i + 1]) flow(ctx, [x + 140, 720], [x + 200, 720], lt, NAVY, 1, 8); });
    pill(ctx, 'DEYR: OKT–DIS', CX, 1010, NAVY, WHITE, E.oBack(inv(tx, tx + 0.3, lt)), 32);
    source(ctx, 'University of Bristol', 1);
  }, 'BIYO → DARUUR → ROOB', [[0, 'pop'], [sinceW('s04', 'uumi') - sinceW('s04', 'biyo'), 'pop'], [sinceW('s04', 'roob') - sinceW('s04', 'biyo'), 'rain', { dur: 1.4 }], [sinceW('s04', 'roob') - sinceW('s04', 'biyo') + 0.2, 'thunder']]);

  // ——— 5 · floods like this displaced over a million people (2023); this year: floods in the south, drought in the north ———
  card(S('s05').t, 's05', (ctx, lt) => {
    for (let i = 0; i < 7; i++) { const x = ((lt * 70 + i * 160) % 1240) - 80, y = 1060;
      G.figure(ctx, x, y, 220, { skin: G.SKIN_D, cloth: [PAL.blue.t[1], PAL.coral.t[1], PAL.teal.t[1]][i % 3], covered: i % 2 === 1 }); disc(ctx, x + 40, y - 190, 34, HEAT); }
    ctx.save(); ctx.globalAlpha = 0.92; rrect(ctx, CX - 330, 470, 660, 170, 40, NAVY); ctx.restore();
    bigNum(ctx, 1200000, CX, 555, 104, inv(0.1, 1.4, lt), HEAT);
    pill(ctx, '2023', CX, 700, COOL, WHITE, E.oBack(inv(0.2, 0.5, lt)), 30); source(ctx, 'NRC', E.o3(inv(0.4, 0.8, lt)));
  }, '1.2 MILYAN', [[0.1, 'tick', { dur: 1.3 }], [0.3, 'rain', { dur: 2.5, gain: 0.5 }]]);
  const sp = ([lon, lat]) => [CX - 20 + (lon - 46) * 34, CY - (lat - 5) * 34];
  card(wt('s05', 'sannadkan:') - 0.1, 's05', (ctx, lt) => {
    const p = E.io(inv(0.1, 0.8, lt));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, sp([0, 5])[1]); ctx.clip(); G.geo(ctx, window.SOM, sp, mix(LANDL, HEAT, p)); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(0, sp([0, 5])[1], W, H); ctx.clip(); G.geo(ctx, window.SOM, sp, mix(LANDL, COOL, p)); ctx.restore();
    if (p > 0.5) { ctx.save(); ctx.strokeStyle = rgba(PAL.sun.t[0], 0.8); ctx.lineWidth = 5; for (let i = 0; i < 5; i++) { const a = sp([45 + i * 1.2, 9 + (i % 2)]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0] + 20, a[1] + 18); ctx.lineTo(a[0] + 8, a[1] + 34); ctx.stroke(); } ctx.restore();
      for (const [lon, lat] of [[42.7, 0.5], [44.5, 2.2]]) { const a = sp([lon, lat]); for (let j = 0; j < 2; j++) { ctx.save(); ctx.strokeStyle = WHITE; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); const yy = a[1] + j * 22 + Math.sin(lt * 4 + j) * 4; ctx.moveTo(a[0] - 40, yy); ctx.quadraticCurveTo(a[0] - 20, yy - 12, a[0], yy); ctx.quadraticCurveTo(a[0] + 20, yy + 12, a[0] + 40, yy); ctx.stroke(); ctx.restore(); } } }
    pill(ctx, 'WAQOOYI: ABAAR', CX + 170, 470, PAL.sun.t[0], WHITE, E.oBack(inv(sinceW('s05', 'waqooyiga') - (sinceW('s05', 'sannadkan:') - 0.1) - 0.1, sinceW('s05', 'waqooyiga') - (sinceW('s05', 'sannadkan:') - 0.1) + 0.2, lt)), 26);
    pill(ctx, 'KOONFUR: DAAD', CX - 160, 1050, COOL, WHITE, E.oBack(inv(sinceW('s05', 'koonfurta') - (sinceW('s05', 'sannadkan:') - 0.1) - 0.1, sinceW('s05', 'koonfurta') - (sinceW('s05', 'sannadkan:') - 0.1) + 0.2, lt)), 26);
    pill(ctx, '2026', CX - 260, 470, NAVY, WHITE, E.oBack(inv(0.05, 0.3, lt)), 26); source(ctx, 'WHO', E.o3(inv(0.4, 0.8, lt)));
  }, 'DAAD & ABAAR', [[0.05, 'whoosh', { dur: 0.6 }], [0.4, 'splash'], [1.1, 'wind', { dur: 1.2, gain: 0.5 }]]);

  // ——— 6 · last year, La Niña: a very dry Deyr. That's how… (loop) ———
  card(S('s06').t, 's06', (ctx, lt) => {
    const p = E.io(inv(0.2, 1.4, lt));
    clipMap(ctx, () => { ctx.fillStyle = mix(SEA, COOLL, p); ctx.fillRect(0, 0, W, H); land(ctx, world, LANDL); G.geo(ctx, window.SOM, world, mix(LAND, HEAT, p)); });
    const pac = world([205, -2]); disc(ctx, pac[0], pac[1], 30 * (0.6 + 0.4 * p), COOL);
    const som = world([46, 5]); G.sun(ctx, som[0] + 10, som[1] - 90, 30 * p, HEAT, lt * 0.5);
    pill(ctx, '2025: LA NIÑA', CX, 470, COOL, WHITE, E.oBack(inv(0.05, 0.35, lt)), 30);
    pill(ctx, 'DEYR ENGEGAN', som[0] + 80, som[1] + 90, PAL.sun.t[0], WHITE, E.oBack(inv(sinceW('s06', 'deyr') - 0.1, sinceW('s06', 'deyr') + 0.2, lt)), 24);
  }, 'LA NIÑA', [[0.05, 'whoosh', { dur: 0.6 }], [0.3, 'wind', { dur: 2.2, gain: 0.6 }]]);
  card(wt('s06', 'sidaas') - 0.1, 's06', (ctx, lt, P, t) => {
    // zoom back to the opening map: the last frame runs straight into the first
    const p = E.io(inv(t - lt, DUR, t)), z = lerp(2.2, 1, p);
    ctx.save(); ctx.translate(CX, CY); ctx.scale(z, z); ctx.translate(-CX, -CY); opening(ctx, t - DUR); ctx.restore();
  }, 'DAAD', [[0.05, 'whoosh', { dur: 0.7 }], [DUR - (wt('s06', 'sidaas') - 0.1) - 0.35, 'rain', { dur: 0.6, gain: 0.6 }]]);
  C[C.length - 1].loop = true;
  // the bouncing arrow lives outside the card (it points down at the comments, under the captions)

  C.forEach((c, i) => (c.t1 = i + 1 < C.length ? C[i + 1].t0 : DUR));

  // ───────── frame ─────────
  const layerA = G.canvas(), layerB = G.canvas();
  const bgPat = (key) => G.pattern(key, 11, { spread: 0.13, density: 0.38, set: 'sun', base: PAL[key].bg });
  const fullPat = (key) => G.pattern(key, 23, { spread: 1, density: 0.55, set: 'sun' });
  const rowDrift = (t) => (j) => (j % 2 ? 1 : -1) * 90 * Math.sin(2 * Math.PI * t / DUR);

  function background(ctx, key, t) {
    ctx.fillStyle = PAL[key].bg; ctx.fillRect(0, 0, W, H);
    G.drawPattern(ctx, bgPat(key), rowDrift(t));
    ctx.fillStyle = rgba(PAL[key].bg, 0.55); ctx.fillRect(0, 0, W, H);
    disc(ctx, CX, CY, R, PAL[key].t[4]);
    // one soft light sweep across the stage
    const g = ctx.createLinearGradient(CX - R, CY - R, CX + R, CY + R); g.addColorStop(0, 'rgba(255,255,255,0.28)'); g.addColorStop(0.5, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.fill();
  }
  function drawCard(ctx, c, t) {
    ctx.clearRect(0, 0, W, H);
    c.draw(ctx, t - c.t0, PAL[HUE[c.sc]], t);
  }
  const titleOf = (c, t) => (typeof c.title === 'function' ? c.title(t - c.t0) : c.title);
  function title(ctx, c, t, P) {
    const s = titleOf(c, t); if (!s) return;
    // the mask slide restarts whenever the title text changes
    let since = c.t0; for (let u = c.t0; u < t; u += 0.05) if (titleOf(c, u) !== titleOf(c, u - 0.05)) since = u;
    if (c.t0 === 0) since = -1;
    ctx.save(); ctx.font = '900 140px Montserrat'; ctx.letterSpacing = '-2px';
    const px = Math.min(140, Math.floor(140 * 960 / ctx.measureText(s).width)); ctx.restore();
    G.maskText(ctx, s, CX, TY, `900 ${px}px Montserrat`, INK, inv(since, since + 0.35, t), { align: 'center', ls: '-2px' });
    if (c.sc === 's01' || c.loop) G.maskText(ctx, KICK, CX, TY - 138, '800 40px Montserrat', PAL.sun.t[0], 1, { align: 'center', ls: '3px' });
  }
  const KICK = 'EL NIÑO · DAADKA SOOMAALIYA';
  function hud(ctx, t, sc, P) {
    const n = SC.indexOf(sc) + 1, y = 318;
    ctx.save(); ctx.font = '500 26px "DM Mono"'; ctx.letterSpacing = '4px'; ctx.fillStyle = rgba(INK, 0.75); ctx.textBaseline = 'alphabetic';
    ctx.fillText('WAAYO? · EL NIÑO', 70, y);
    ctx.textAlign = 'right'; ctx.fillText(`${String(n).padStart(2, '0')} / ${String(SC.length).padStart(2, '0')}`, W - 70, y);
    ctx.restore();
    for (let i = 0; i < SC.length; i++) {
      const x = 70 + i * ((W - 140) / SC.length), w = (W - 140) / SC.length - 10;
      rrect(ctx, x, y + 18, w, i === n - 1 ? 10 : 6, 4, i < n - 1 ? rgba(INK, 0.35) : i === n - 1 ? INK : rgba(INK, 0.12));
    }
  }
  // karaoke captions: the line in phrase chunks of ≤ 2 lines, the spoken word in yellow
  const CAPF = '800 68px Montserrat', CAPY = 1310, LH = 86, CW = 940;
  const mctx = G.canvas(10, 10).getContext('2d'); mctx.font = CAPF;
  const CH = {};
  for (const s of SC) {
    const words = WD[s.id].map((x) => ({ ...x, t0: s.v + x.t0, t1: s.v + x.t1 })), chunks = [];
    let cur = [];
    const width = (ws) => mctx.measureText(ws.map((x) => x.w).join(' ')).width;
    const lines = (ws) => { const L = []; let l = []; for (const x of ws) { if (l.length && width([...l, x]) > CW) { L.push(l); l = []; } l.push(x); } if (l.length) L.push(l); return L; };
    words.forEach((x, i) => {
      cur.push(x);
      const nxt = words[i + 1], punct = /[,.…?]$/.test(x.w);
      if (!nxt) { chunks.push(cur); return; }
      if (lines([...cur, nxt]).length > 2 || (punct && cur.length >= 3)) { chunks.push(cur); cur = []; }
    });
    CH[s.id] = chunks.map((ws) => ({ ws, L: lines(ws), t0: ws[0].t0 }));
  }
  function captions(ctx, t, P, sc) {
    const list = CH[sc.id]; let ch = list[0];
    for (const c of list) if (t >= c.t0 - 0.05) ch = c;
    const n = ch.L.length, bh = n * LH + 56, y0 = CAPY + (2 - n) * LH * 0.5;
    rrect(ctx, 60, y0, W - 120, bh, 34, P.band);
    ctx.save(); ctx.font = CAPF; ctx.textBaseline = 'alphabetic';
    const sp = ctx.measureText(' ').width;
    ch.L.forEach((ln, i) => {
      const lw = ln.reduce((a, x) => a + ctx.measureText(x.w).width, 0) + sp * (ln.length - 1);
      let x = CX - lw / 2; const y = y0 + 28 + LH * (i + 0.78);
      for (const w of ln) {
        const ww = ctx.measureText(w.w).width, on = t >= w.t0 && t < w.t1 + 0.02, said = t >= w.t1;
        ctx.fillStyle = on ? SUNL : said ? CREAM : rgba(CREAM, 0.72);
        if (on) { const s = 1 + 0.06 * (1 - E.oExp(inv(w.t0, w.t0 + 0.18, t))); ctx.save(); ctx.translate(x + ww / 2, y - 20); ctx.scale(s, s); ctx.fillText(w.w, -ww / 2, 20); ctx.restore(); }
        else ctx.fillText(w.w, x, y);
        x += ww + sp;
      }
    });
    ctx.restore();
    return { y0, y1: y0 + bh, text: ch.ws.map((x) => x.w).join(' ') };
  }

  // chapter changes: full-contrast pattern rows slide across (in, then out), alternating directions
  const WIPES = SC.filter((s, i) => i > 0 && HUE[s.id] !== HUE[SC[i - 1].id]).map((s) => ({ t: s.t, key: HUE[s.id] }));
  const WIN = 0.24;
  function wipe(ctx, t) {
    for (const w of WIPES) {
      const a = t - (w.t - WIN), b = t - w.t;
      if (a < 0 || b > WIN) continue;
      const pin = E.ioExp(clamp(a / WIN)), pout = E.ioExp(clamp(b / WIN));
      const pat = fullPat(w.key), S0 = G.CELL;
      for (let j = 0; j < Math.ceil(H / S0) + 1; j++) {
        const dir = j % 2 ? 1 : -1, off = (1 - pin) * W * dir + pout * W * -dir;
        ctx.save(); ctx.beginPath(); ctx.rect(off, j * S0, W, S0); ctx.clip();
        ctx.drawImage(pat, -S0 + off, j * S0, pat.width, S0, -S0 + off, j * S0, pat.width, S0 + 0.5);
        ctx.restore();
      }
    }
  }
  // which content to show: during a chapter wipe the cut happens at its middle (t = scene start)
  const cardAt = (t) => { let c = C[0]; for (const x of C) if (t >= x.t0) c = x; return c; };
  const BAND = 0.32;
  function frame(ctx, t) {
    const sc = sceneAt(t), key = HUE[sc.id], P = PAL[key], c = cardAt(t), i = C.indexOf(c);
    background(ctx, key, t);
    // a card change inside a chapter: the old card slides out in bands while the new one slides in
    const prev = C[i - 1], lt = t - c.t0, isWipe = WIPES.some((w) => Math.abs(w.t - c.t0) < 0.01);
    if (prev && lt < BAND && !isWipe) {
      drawCard(layerA.getContext('2d'), prev, t); drawCard(layerB.getContext('2d'), c, t);
      const p = E.ioExp(lt / BAND), nb = 6, bh = 900 / nb;
      for (let j = 0; j < nb; j++) {
        const dir = j % 2 ? 1 : -1, y = 330 + j * bh;
        ctx.save(); ctx.beginPath(); ctx.rect(0, y, W, bh + 1); ctx.clip();
        ctx.drawImage(layerA, -p * W * dir, 0); ctx.drawImage(layerB, (1 - p) * W * dir, 0); ctx.restore();
      }
    } else { drawCard(layerB.getContext('2d'), c, t); ctx.drawImage(layerB, 0, 0); }
    title(ctx, c, t, P);
    hud(ctx, t, sc, P);
    const cap = captions(ctx, t, P, sc);
    if (false) {   // the arrow points down to the comments
      const k = E.oBack(inv(0 + 0.6, 0 + 0.9, t));
      G.arrowDown(ctx, CX, cap.y1 + 66 + Math.abs(Math.sin(0 * 4)) * 14, 44 * k, INK);
    }
    wipe(ctx, t);
    watermark(ctx);
    return cap;
  }

  // channel watermark, top left (clear of the Shorts buttons on the right and at the bottom)
  function watermark(ctx) {
    ctx.save(); ctx.globalAlpha = 0.92;
    window.drawIcon(ctx, 70 + 42, 206, 84, { shadow: true });
    ctx.font = '800 36px Montserrat'; ctx.letterSpacing = '6px'; ctx.fillStyle = INK; ctx.textBaseline = 'middle';
    ctx.fillText('FAHAAN', 172, 209); ctx.restore();
  }
  // ───────── sound events ─────────
  const EV = [];
  for (const s of SC) EV.push({ t: s.v, type: 'voice', id: s.id });
  for (const w of WIPES) EV.push({ t: +(w.t - WIN).toFixed(3), type: 'whoosh', dur: 0.6 });
  C.forEach((c) => c.ev.forEach(([dt, type, o]) => EV.push({ t: +(c.t0 + dt).toFixed(3), type, ...(o || {}) })));
  C.forEach((c, i) => { if (i && !WIPES.some((w) => Math.abs(w.t - c.t0) < 0.01)) EV.push({ t: +(c.t0 - 0.04).toFixed(3), type: 'whoosh', dur: 0.45, gain: 0.55 }); });
  EV.sort((a, b) => a.t - b.t);

  const cv = document.getElementById('c'), ctx = cv.getContext('2d');
  window.EV = EV;
  window.render = (t) => { frame(ctx, Math.min(t, DUR - 1e-3)); };
  window.TEXTS = (t) => {
    const out = [], sc = sceneAt(t), c = cardAt(t), s = titleOf(c, t);
    if (s) out.push({ id: 'title:' + s, text: s, x0: 60, y0: TY - 130, x1: W - 60, y1: TY + 20 });
    out.push({ id: 'wm', text: 'FAHAAN', x0: 70, y0: 160, x1: 360, y1: 250 });
    if (c.sc === 's01') out.push({ id: 'kick', text: KICK, x0: 100, y0: TY - 180, x1: W - 100, y1: TY - 125 });
    const list = CH[sc.id]; let ch = list[0]; for (const q of list) if (t >= q.t0 - 0.05) ch = q;
    out.push({ id: 'cap:' + sc.id + ':' + ch.t0, text: ch.ws.map((x) => x.w).join(' '), x0: 60, y0: 1300, x1: W - 60, y1: 1560 });
    return out;
  };
  window.CUES = SC.flatMap((s) => CH[s.id].map((c, i, a) => ({ t0: c.t0, t1: i + 1 < a.length ? a[i + 1].t0 : s.end, text: c.ws.map((x) => x.w).join(' ') })));
})();
