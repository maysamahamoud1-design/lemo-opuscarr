// Waayo #06 · Jadeeco — "Fahaan collage": the whole film is one dotted paper page. Pieces (pieces/*.png, baked by pieces.py)
// slide, drop and pop onto it on twos (12 steps a second) like cut paper; real satellite maps and colour photos are the
// evidence; every label is a white typed paper slip; numbers are bold stickers; titles are one blue paper strip.
const W = 1080, H = 1920, BLUE = '#4189DD', RED = '#D64045', GOLD = '#FFD23F';
const c = document.getElementById('c'), g = c.getContext('2d');
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const inv = (t, a, b) => cl((t - a) / (b - a)), eo = (x) => 1 - Math.pow(1 - x, 3), eio = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const s = 1.7; x -= 1; return x * x * ((s + 1) * x + s) + 1; };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TAG = 'WAAYO #06';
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
// 0 · hook: one sick man, the virus around him. The same pieces close the film (seamless loop).
const VIR = [[300, 760, 0], [800, 820, 2], [260, 1230, 4], [830, 1250, 1]];
const hookSet = (a, b, bG, inn) => {
  title('t_jad', a, b, { inn });
  slip('s_hook', a, b, { inn });
  const f = add({ id: 'fig_man', a, b: bG, x: 540, y: 1010, r: 0, inn });
  VIR.slice(0, 2).forEach(([x, y, ph]) => add({ id: 'sh_virus', a, b: bG, x, y, r: 0, sc: .8, inn, swim: [22, 7, ph] }));
  return f;
};
hookSet(-1, T.s04, T.s04, 'set');
source('x_cdc', -1, T.s04, { inn: 'set' });

// 1 · he can pass it to 18 people (s02); it hangs in the air two hours (s03)
const t18 = wt('s02', '18'), tQ = wt('s02', 'qof.');
for (let i = 0; i < 18; i++) {
  const a = -Math.PI / 2 + 2 * Math.PI * i / 18, x = 540 + 400 * Math.cos(a), y = 1010 + 330 * Math.sin(a);
  add({ id: ['i_man', 'i_wom', 'i_kid'][i % 3], a: t18 + (tQ + .3 - t18) * i / 17, b: T.s04, x, y, r: (hash(i) - .5) * 8, inn: 'pop' });
}
add({ id: 'k_18', a: t18 - .05, b: T.s04, x: 870, y: 610, r: 5, inn: 'pop' });
VIR.slice(2).forEach(([x, y, ph]) => add({ id: 'sh_virus', a: wt('s03', 'hawada') + ph * .1, b: T.s04, x, y, r: 0, sc: .7, inn: 'pop', swim: [26, 6, ph] }));
add({ id: 'sh_clock', a: wt('s03', 'laba') - .1, b: T.s04, x: 210, y: 610, r: -5, inn: 'pop' });
lab('l_air', null, null, wt('s03', 'saacadood.'), T.s04, { x: 250, y: 1450, r: -2 });

// 2 · how it spreads (s04); even an empty room (s05)
title('t_spread', T.s04, T.s06);
slip('s_spread', T.s04, T.s06);
add({ id: 'p_virus', a: T.s04 + .05, b: T.s05, x: 540, y: 800, r: -2, inn: 'slap' });
source('x_virus', T.s04, T.s05);
add({ id: 'tape0', a: T.s04 + .2, b: T.s05, x: 300, y: 590, r: -28, inn: 'pop' });
lab('l_neef', null, null, wt('s04', 'neefta,') - .05, T.s05, { x: 220, y: 1130, r: -3 });
lab('l_qufac', null, null, wt('s04', 'qufaca') - .05, T.s05, { x: 540, y: 1180, r: 2 });
add({ id: 'sh_puff', a: wt('s04', 'qufaca'), b: T.s05, x: 560, y: 1330, r: 0, inn: 'pop', swim: [10, 5, 1] });
lab('l_hindh', null, null, wt('s04', 'hindhisada.') - .05, T.s05, { x: 850, y: 1130, r: -2 });
add({ id: 'sh_door', a: T.s05 + .05, b: T.s06, x: 320, y: 950, r: -1, inn: 'drop' });
[[640, 760, 0], [780, 960, 2], [620, 1150, 4]].forEach(([x, y, ph], i) => add({ id: 'sh_virus', a: wt('s05', 'baxay,') + i * .2, b: T.s06, x, y, r: 0, sc: .75, inn: 'pop', swim: [30, 5, ph] }));
lab('l_room', null, null, wt('s05', 'qolka'), T.s06, { x: 320, y: 1250, r: -2 });
source('x_cdc', T.s05, T.s06);

// 3 · the signs, day by day (s06–s08)
title('t_sign', T.s06, T.s09);
slip('s_sign', T.s06, T.s09);
add({ id: 'k_d10', a: wt('s06', '10') - .05, b: T.s07, x: 320, y: 650, r: -4, inn: 'pop' });
[['sh_thermo', 'l_qandho', 'qandho,', 190], ['sh_tissue', 'l_duray', 'duray,', 420], ['sh_puff', 'l_qufac2', 'qufac', 650], ['sh_eye', 'l_eye', 'cas.', 880]].forEach(([id, l, w, x], i) => {
  add({ id, a: wt('s06', w) - .1, b: T.s07, x, y: 960, r: (i % 2 ? 4 : -4), inn: 'pop' });
  lab(l, null, null, wt('s06', w), T.s07, { x, y: i % 2 ? 1190 : 1140 });
});
source('x_nhs2', T.s06, T.s07);
add({ id: 'k_d2', a: wt('s07', 'laba') - .05, b: T.s08, x: 300, y: 650, r: -4, inn: 'pop' });
add({ id: 'p_rash', a: wt('s07', 'finan') - .12, b: T.s08, x: 560, y: 980, r: 2, inn: 'slap' });
add({ id: 'tape1', a: wt('s07', 'finan'), b: T.s08, x: 820, y: 810, r: 30, inn: 'pop' });
lab('l_face', null, null, wt('s07', 'wejiga') - .05, T.s08, { x: 560, y: 1230, r: -2 });
source('x_rash', T.s07, T.s08);
add({ id: 'sh_skin', a: wt('s08', 'maqaarka') - .12, b: T.s09, x: 540, y: 920, r: -2, inn: 'slap' });
lab('l_dark', null, null, wt('s08', 'madow,') - .05, T.s09, { x: 420, y: 720, r: -3 });
lab('l_hard', null, null, wt('s08', 'muuqdaan.') - .2, T.s09, { x: 560, y: 1140, r: 2 });
source('x_nhs', T.s08, T.s09);

// 4 · hidden: contagious four days before the rash (s09)
title('t_hidden', T.s09, T.s10);
slip('s_hidden', T.s09, T.s10);
const tA4 = wt('s09', 'afar');
for (let i = 0; i < 4; i++) add({ id: 'sh_day', a: tA4 + i * .15, b: T.s10, x: 210 + i * 160, y: 680, r: (hash(i + 3) - .5) * 6, inn: 'pop' });
add({ id: 'sh_virus', a: wt('s09', 'finanku'), b: T.s10, x: 880, y: 680, r: 0, sc: .8, inn: 'pop' });
add({ id: 'k_d4', a: wt('s09', 'hor') - .05, b: T.s10, x: 290, y: 1080, r: -4, inn: 'pop' });
add({ id: 'fig_man', a: T.s09 + .2, b: T.s10, x: 720, y: 1080, inn: 'slide', walk: 1 });
add({ id: 'sh_virus', a: T.s09 + .4, b: T.s10, x: 880, y: 960, r: 0, sc: .55, inn: 'pop', swim: [18, 8, 1] });
add({ id: 'k_q', a: wt('s09', 'ogeyn') - .05, b: T.s10, x: 560, y: 880, r: -6, sc: .8, inn: 'pop' });
lab('l_unknown', null, null, wt('s09', 'isagoon'), T.s10, { x: 540, y: 1400, r: -2 });

// 5 · the harm: complications (s10), memory wiped (s11), 11–73 % lost (s12)
title('t_harm', T.s10, T.s13);
slip('s_harm', T.s10, T.s13);
[['sh_lungs', 'l_lung', 'oof-wareen,', 250, 790], ['sh_gut', 'l_gut', 'shuban,', 820, 790], ['sh_brain', 'l_brain', 'maskaxda', 250, 1170], ['sh_eyex', 'l_blind', "la'aan.", 820, 1170]].forEach(([id, l, w, x, y], i) => {
  add({ id, a: wt('s10', w) - .1, b: T.s11, x, y, r: (i % 2 ? 4 : -4), inn: 'pop' });
  lab(l, null, null, wt('s10', w) + .05, T.s11, { x, y: y + 170 });
});
const tTir = wt('s11', 'tirtirtaa');
add({ id: 'sh_shield', a: T.s11 + .05, b: tTir + .15, x: 540, y: 920, r: 0, sc: 1.6, inn: 'drop', out: 'fall' });
[[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1.3], [0, 1.3]].forEach(([dx, dy], i) => add({ id: 'sh_shard', a: tTir + .15, b: T.s12, x: 540 + dx * 40, y: 920 + dy * 40, r: i * 60, inn: 'set', path: [[tTir + .15, 0, 0], [tTir + .8, dx * 300, dy * 260 + 120]] }));
lab('l_memory', null, null, wt('s11', 'xusuusta') - .05, T.s12, { x: 540, y: 1330, r: -2 });
add({ id: 'fig_child', a: T.s12 + .05, b: T.s13, x: 300, y: 1050, inn: 'slide' });
[[220, 800, 0], [400, 860, 3]].forEach(([x, y, ph]) => add({ id: 'sh_virus', a: wt('s12', 'jadeecada'), b: T.s13, x, y, r: 0, sc: .6, inn: 'pop', swim: [16, 7, ph] }));
add({ id: 'k_mina', a: wt('s12', '11%') - .1, b: T.s13, x: 740, y: 860, r: 4, inn: 'pop' });
lab('l_lost', null, null, wt('s12', 'unugyadii') - .1, T.s13, { x: 720, y: 1110, r: -2 });
source('x_mina', T.s12, T.s13);

// 6 · the world, one year (s13)
title('t_world', T.s13, T.s14);
slip('s_world', T.s13, T.s14);
add({ id: 'k_11m', a: wt('s13', '11') - .1, b: T.s14, x: 330, y: 790, r: -4, inn: 'pop' });
add({ id: 'k_95k', a: wt('s13', '95,000') - .1, b: T.s14, x: 690, y: 1150, r: 4, inn: 'pop' });
for (let i = 0; i < 9; i++) add({ id: 'sh_virus', a: wt('s13', 'hal') + i * .12, b: T.s14, x: 110 + i * 107, y: 1390 - (i % 3) * 45, r: 0, sc: .45, inn: 'pop', swim: [14, 6, i] });
source('x_who', T.s13, T.s14);

// 7 · Somalia: 43 % of child deaths (s14), Kismayo 680 (s15)
title('t_som', T.s14, T.s16);
slip('s_som', T.s14, T.s16);
const sm = add({ id: 'p_som', a: T.s14 + .05, b: T.s16, x: 560, y: 960, r: 1 });
source('x_eox', T.s14, T.s16);
add({ id: 'k_43', a: wt('s14', '43%') - .1, b: T.s15, x: 420, y: 1370, r: -3, inn: 'pop' });
source('x_unicef', T.s14, T.s15, { y: SRC_Y + 52 });
lab('l_mog', sm, 'mog', wt('s14', 'soomaaliya,'), T.s16, { dx: 110, dy: 0 });
lab('l_kis', sm, 'kis', wt('s15', 'kismaayo') - .05, T.s16, { dx: 30, dy: 60 });
add({ id: 'sh_virus', a: wt('s15', 'kismaayo'), b: T.s16, par: sm, anc: 'kis', dx: 0, dy: -10, r: 0, sc: .7, inn: 'pop', out: 'none' });
add({ id: 'k_680', a: wt('s15', '680') - .1, b: T.s16, x: 760, y: 1390, r: 3, inn: 'pop' });
source('x_msf', T.s15, T.s16, { y: SRC_Y + 52 });

// 8 · abroad: Minnesota 92 % → 42 % (s16); UK: a child died in Liverpool, status lost (s17)
title('t_dias', T.s16, T.s18);
slip('s_dias', T.s16, T.s18);
const mn = add({ id: 'p_mn', a: T.s16 + .05, b: T.s17, x: 540, y: 790, r: -1 });
lab('l_mn', mn, 'mn', wt('s16', 'minnesota,'), T.s17, { dy: -60 });
add({ id: 'sh_bar92', a: wt('s16', '92%') - .1, b: T.s17, x: 420, y: 1290, r: 0, inn: 'rise' });
lab('l_2004', null, null, wt('s16', '92%'), T.s17, { x: 420, y: 1110, r: -2 });
add({ id: 'sh_bar42', a: wt('s16', '42%.') - .1, b: T.s17, x: 640, y: 1290, r: 0, inn: 'rise' });
lab('l_now', null, null, wt('s16', '42%.'), T.s17, { x: 660, y: 1090, r: 2 });
source('x_mdh', T.s16, T.s17);
const uk = add({ id: 'p_uk', a: T.s17 + .05, b: T.s18, x: 370, y: 930, r: -1.5 });
lab('l_liv', uk, 'liv', wt('s17', 'liverpool,') - .05, T.s18, { dx: 170, dy: 0 });
add({ id: 'sh_virus', a: wt('s17', 'dhintay'), b: T.s18, par: uk, anc: 'liv', dx: 0, dy: 0, r: 0, sc: .6, inn: 'pop', out: 'none' });
add({ id: 'i_kid', a: wt('s17', 'ilmo') - .05, b: T.s18, x: 820, y: 860, r: 0, sc: 1.4, inn: 'pop' });
const fr = lab('l_free', null, null, wt('s17', 'magaca') - .05, T.s18, { x: 600, y: 1400, r: -2 });
add({ id: 'sh_slash', a: wt('s17', 'xor') + .1, b: T.s18, par: fr, anc: null, dx: 0, dy: 0, r: -6, inn: 'grow', out: 'none' });
source('x_ukhsa', T.s17, T.s18);

// 9 · the lie: one retracted study of 12 children (s18, s19); 657,000 children in Denmark: no link (s20)
title('t_lie', T.s18, T.s21);
slip('s_lie', T.s18, T.s21);
add({ id: 'sh_doc', a: wt('s18', 'warar') - .1, b: T.s21, x: 540, y: 1020, r: -3, inn: 'drop' });
add({ id: 'sh_vial', a: wt('s18', 'mmr') - .1, b: T.s19, x: 820, y: 760, r: 8, sc: .8, inn: 'pop' });
add({ id: 'k_q', a: wt('s18', 'otisam.') - .1, b: T.s19, x: 250, y: 780, r: -6, sc: .85, inn: 'pop' });
add({ id: 'k_12', a: wt('s19', '12') - .1, b: T.s21, x: 280, y: 760, r: -4, inn: 'pop' });
add({ id: 'k_stamp', a: wt('s19', 'buriyay.') - .08, b: T.s21, x: 540, y: 1060, r: -14, sc: .62, inn: 'slap' });
source('x_lancet', T.s19, T.s21);
add({ id: 'k_657', a: wt('s20', '657,000') - .1, b: T.s21, x: 740, y: 760, r: 4, inn: 'pop' });
lab('l_none', null, null, wt('s20', 'xiriir') - .05, T.s21, { x: 540, y: 1390, r: 2 });
source('x_hviid', T.s20, T.s21, { y: SRC_Y + 52 });

// 10 · the gaps: measles finds every gap (s21); two MMR doses close them (s22)
const tLoop = DUR - .75, CUTS = [T.s04, T.s05, T.s06, T.s07, T.s08, T.s09, T.s10, T.s11, T.s12, T.s13, T.s14, T.s15, T.s16, T.s17, T.s18, T.s19, T.s21, tLoop];
title('t_mmr', T.s21, tLoop);
slip('s_mmr', T.s21, tLoop);
for (let i = 0; i < 6; i++) if (i !== 2 && i !== 4) add({ id: 'sh_shield', a: T.s21 + .1 + i * .08, b: tLoop, x: 130 + i * 164, y: 720, r: 0, sc: .7, inn: 'drop' });
const tB = wt('s21', 'bandhigtaa');
add({ id: 'sh_virus', a: tB - .2, b: T.s22, x: 458, y: 520, r: 0, sc: .8, inn: 'pop', path: [[tB, 0, 0], [wt('s21', 'yahay.'), 0, 480]] });
lab('l_gap', null, null, wt('s21', 'maqan') - .1, T.s22, { x: 540, y: 1100, r: -2 });
const tL2 = wt('s22', 'laba'), tQ2 = wt('s22', 'qiyaasood');
add({ id: 'sh_shield', a: tL2 - .1, b: tLoop, x: 458, y: 720, r: 0, sc: .7, inn: 'drop' });
add({ id: 'sh_shield', a: tQ2 + .1, b: tLoop, x: 786, y: 720, r: 0, sc: .7, inn: 'drop' });
add({ id: 'k_mmr1', a: tL2 + .2, b: tLoop, x: 300, y: 950, r: -4, sc: .6, inn: 'pop' });
add({ id: 'k_mmr2', a: tQ2 + .4, b: tLoop, x: 760, y: 950, r: 4, sc: .6, inn: 'pop' });
add({ id: 'sh_vial', a: wt('s22', 'mmr') - .1, b: tLoop, x: 230, y: 1240, r: -6, sc: .9, inn: 'pop' });
add({ id: 'fig_woman', a: wt('s22', 'ilmahaaga') - .15, b: tLoop, x: 560, y: 1220 });
add({ id: 'fig_child', a: wt('s22', 'ilmahaaga'), b: tLoop, x: 720, y: 1290 });
lab('l_free2', null, null, wt('s22', 'uk-gana') - .05, tLoop, { x: 880, y: 1130, r: 3 });
add({ id: 'l_advice', a: T.s22, b: tLoop, x: Rx('l_advice', 1010), y: SRC_Y, r: 1, inn: 'pop' });

// the loop: the hook pieces slide back in; the next play starts on exactly this frame
hookSet(tLoop, DUR + 1, DUR + 1, 'slide');
source('x_cdc', tLoop, DUR + 1, { inn: 'slide' });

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
  if (p.swim) { const [A, k, ph0] = p.swim, w = 2 * Math.PI * k * TW(t) / DUR + ph0; x += A * Math.sin(w); y += A * .25 * Math.sin(2 * w); r += 6 * Math.cos(w); }
  if (p.blow != null) { const d = ((Math.round(DUR * 1.4) * TW(t) / DUR + p.blow) % 1) * 46, rr = (p.r || 0) * Math.PI / 180; x -= Math.cos(rr) * d; y -= Math.sin(rr) * d; }
  if (p.up != null) { const u = (Math.round(DUR * .45) * TW(t) / DUR + p.up) % 1; y -= u * 160; al *= Math.min(1, (1 - u) * 3); }
  if (p.turn) { const [a0, a1, r0, r1] = p.turn; r += lerp(r0, r1, eio(inv(tq, a0, a1))); }
  if (p.walk) { y += -Math.abs(Math.sin(TW(t) * 6)) * 10; r += Math.sin(TW(t) * 6) * 3; }
  if (p.grow) s *= lerp(1, p.grow[2], eio(inv(tq, p.grow[0], p.grow[1])));
  if (p.path) { const [k0, k1] = p.path, u = eio(inv(tq, k0[0], k1[0])); x += lerp(k0[1], k1[1], u); y += lerp(k0[2], k1[2], u); if (p.fade) al *= 1 - u; }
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
  if (p.route) { // the incense route drawn in gold over the real map: Horn of Africa → Red Sea → Egypt
    const n = PC._route[p.id], u = eio(inv(TW(t), p.route[0], p.route[1])), m = Math.floor((n - 1) * u); g.shadowColor = 'transparent';
    if (m >= 1) { const A = AN[p.id]; g.lineCap = 'round'; g.lineJoin = 'round';
      for (const [col, lw] of [['rgba(24,24,28,.55)', 17], [GOLD, 10]]) { g.strokeStyle = col; g.lineWidth = lw; g.setLineDash([28, 18]); g.beginPath(); g.moveTo(...A.r0); for (let i = 1; i <= m; i++) g.lineTo(...A['r' + i]); g.stroke(); }
      g.setLineDash([]); g.fillStyle = GOLD; g.beginPath(); g.arc(...A['r' + m], 14, 0, 2 * Math.PI); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 3; g.stroke(); } }
  if (p.meter) { // the gold Fiitamiin D level, on twos
    const [k0, k1] = p.meter, lv = lerp(k0[1], k1[1], eio(inv(TW(t), k0[0], k1[0]))); g.shadowColor = 'transparent';
    g.save(); g.beginPath(); g.roundRect(-50, -190, 100, 380, 50); g.clip(); g.fillStyle = GOLD; g.fillRect(-50, 190 - 380 * lv, 100, 380 * lv);
    g.fillStyle = 'rgba(24,24,28,.85)'; g.font = '900 64px Mont'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('D', 0, 120); g.restore(); }
  g.restore();
}

// ---------- captions (the owner's field-notes cards, unchanged) ----------
const KEYW = /^(jadeecada|jadeecadu|jadeeco|18|saacadood|qufaca|hindhisada|qandho|duray|qufac|cas|finan|wejiga|madow|afar|oof-wareen|shuban|maskaxda|difaaca|11%|73%|milyan|95000|43%|kismaayo|680|minnesota|92%|42%|liverpool|mmr|otisam|12|buriyay|denmark|657000|bilaash)$/i;
const PHR = [];
for (const [si, sc] of SC.entries()) {
  let cur = [];
  for (const x of WORDS[sc.id]) {
    const w = x.w.replace(/^[‘’']|[‘’'](?=[.,:;!?…]*$)/g, ''); cur.push({ w, t: V[sc.id] + x.t0, key: KEYW.test(w.replace(/[^\p{L}\p{N}–.]/gu, '').replace(/\.$/, '')) });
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
for (const tc of CUTS) EV.push({ t: Math.max(0, tc - .1), type: 'swipe', gain: .9 });
for (const p of P) {
  if (p.a < 0 || p.a > DUR - .2) continue;
  if (p.id === 'sh_shield' && p.a > T.s21 + 1) { EV.push({ t: p.a + .35, type: 'thump', gain: .9 }); if (p.x > 700) EV.push({ t: p.a + .4, type: 'ding', gain: .45 }); }
  else if (p.id === 'sh_shield') EV.push({ t: p.a + .35, type: 'thump', gain: .5 });
  else if (p.id === 'sh_shard' && p.x < 541 && p.y < 900) EV.push({ t: p.a, type: 'tear', dur: .5, gain: .8 });
  else if (p.id === 'sh_clock') EV.push({ t: p.a + .1, type: 'tick', dur: 1.2, gain: .5 });
  else if (p.id === 'sh_slash') EV.push({ t: p.a, type: 'tear', dur: .3, gain: .5 });
  else if (p.id === 'sh_virus' || p.id.startsWith('i_')) EV.push({ t: p.a + .02, type: 'pop', gain: .35 });
  else if (p.id.startsWith('p_') || p.id.startsWith('fig_') || ['sh_door', 'sh_doc', 'sh_skin', 'sh_vial'].includes(p.id)) EV.push({ t: p.a + .05, type: 'paper', gain: .8 });
  else if (p.id.startsWith('k_')) EV.push({ t: p.a + .08, type: 'thump', gain: 1 });
  else if (p.id.startsWith('tape')) EV.push({ t: p.a, type: 'tear', dur: .35, gain: .5 });
  else if (p.id.startsWith('l_')) EV.push({ t: p.a + .02, type: 'click', gain: .5 });
  else if (p.id.startsWith('sh_')) EV.push({ t: p.a + .05, type: 'pop', gain: .5 });
}
EV.push({ t: 0, type: 'cough', gain: .5 });
EV.push({ t: wt('s04', 'qufaca'), type: 'cough', gain: .35 });
EV.push({ t: wt('s04', 'hindhisada.'), type: 'sneeze', gain: .35 });
for (const e of EV) { if (e.dur) e.dur = Math.round(e.dur * 10) / 10; e.t = Math.round(e.t * 1000) / 1000; }
EV.sort((a, b) => a.t - b.t);
window.EV = EV;

window.TEXTS = [];

const load = (src) => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error('missing ' + src)); i.src = src; });
const ids = [...new Set(P.map((p) => p.id))];
Promise.all([document.fonts.load('900 64px Mont'), document.fonts.load('800 44px Play'), document.fonts.load('500 22px Mono')])
  .then(() => Promise.all([load('pieces/page.jpg').then((i) => (IMG.page = i)), ...ids.map((id) => load('pieces/' + id + '.png').then((i) => (IMG[id] = i)))]))
  .then(() => { window.READY = true; });
