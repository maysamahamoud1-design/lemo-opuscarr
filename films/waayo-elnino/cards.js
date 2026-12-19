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
