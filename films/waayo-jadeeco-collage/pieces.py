"""Waayo #06 · Jadeeco in the Fahaan collage style: bakes every piece as a transparent PNG in pieces/."""
import math, json, os
from paperkit import *
page()
TITLES = {'t_jad': 'JADEECO', 't_spread': 'SIDEE U FAAFTAA?', 't_sign': 'CALAAMADAHA', 't_hidden': 'QARSOON', 't_harm': 'WAXYEELLADA',
          't_world': 'ADDUUNKA', 't_som': 'SOOMAALIYA', 't_dias': 'QURBAHA', 't_lie': 'BEEN', 't_mmr': 'TALLAALKA MMR'}
for i, (k, t) in enumerate(TITLES.items()): save(k, title(t, 10 + i))
SLIPS = {'s_hook': 'Hal qof, 18 qof', 's_spread': 'Neef · qufac · hindhiso', 's_sign': 'Maalin kasta', 's_hidden': 'Ka hor finanka',
         's_harm': 'Xusuusta difaaca', 's_world': 'Hal sannad', 's_som': 'Dhimashada carruurta', 's_dias': 'Minnesota · UK', 's_lie': 'MMR iyo otisam',
         's_mmr': 'Laba qiyaasood'}
for i, (k, t) in enumerate(SLIPS.items()): save(k, slip(t, 30 + i))
SRC = {'x_cdc': 'Xog · CDC · NHS', 'x_virus': 'Sawir · CDC / NIAID (PD)', 'x_rash': 'Sawir · CDC PHIL 4497 (PD)', 'x_nhs': 'Xog · NHS · WHO',
       'x_mina': 'Xog · Mina et al., Science 2019', 'x_who': 'Xog · WHO · 2024', 'x_unicef': 'Xog · WHO / UNICEF Soomaaliya',
       'x_msf': 'Xog · MSF / Epicentre · 2025', 'x_eox': 'Khariidad · EOX Sentinel-2', 'x_mdh': 'Xog · Minnesota Dept. of Health',
       'x_ukhsa': 'Xog · UKHSA · WHO 2026', 'x_lancet': 'The Lancet · 1998, la buriyay 2010', 'x_hviid': 'Xog · Hviid et al., 2019', 'x_nhs2': 'Xog · NHS'}
for i, (k, t) in enumerate(SRC.items()): save(k, src_slip(t, 50 + i))
LAB = {'l_air': '2 SAAC HAWADA', 'l_neef': 'NEEFTA', 'l_qufac': 'QUFACA', 'l_hindh': 'HINDHISADA', 'l_room': 'QOL MADHAN', 'l_qandho': 'QANDHO',
       'l_duray': 'DURAY', 'l_qufac2': 'QUFAC', 'l_eye': 'INDHO CAS', 'l_face': 'WEJIGA ILAA JIRKA', 'l_dark': 'MAQAAR MADOW', 'l_hard': 'SI FUDUD UMA MUUQDAAN',
       'l_unknown': 'MA OGA INUU JIRAN YAHAY', 'l_lung': 'OOF-WAREEN', 'l_gut': 'SHUBAN', 'l_brain': 'BARAR MASKAXDA', 'l_blind': "INDHO LA'AAN",
       'l_memory': 'XUSUUSTA DIFAACA', 'l_lost': 'UNUGYADII DIFAACA', 'l_cases': 'XAALADOOD', 'l_deaths': 'DHIMASHO', 'l_kis': 'Kismaayo',
       'l_mog': 'Muqdisho', 'l_mn': 'Minnesota', 'l_liv': 'Liverpool', 'l_free': 'DAL JADEECO KA XOR AH', 'l_2004': '2004: 92%', 'l_now': '2017: 42%',
       'l_12': 'CARRUUR', 'l_none': 'XIRIIR MA JIRO', 'l_free2': 'UK: BILAASH', 'l_gap': 'MEEL TALLAAL KA MAQAN', 'l_advice': 'Talo caafimaad maaha · la tasho dhakhtarkaaga'}
for i, (k, t) in enumerate(LAB.items()): save(k, text_piece(t, F('CourierPrime-Bold.ttf', 30 if k == 'l_advice' else 40), (18, 8), C.PAPER_HI, INK, 70 + i))

save('k_18', sticker('18', 'QOF', RED, seed=1))
save('k_q', sticker('?', 'WAAYO', RED, seed=2))
save('k_d10', sticker('10–12', 'MAALMOOD', BLUE, seed=3))
save('k_d2', sticker('2–4', 'MAALMOOD', BLUE, seed=4))
save('k_d4', sticker('−4', 'MAALMOOD', RED, seed=5))
save('k_mina', sticker('11–73%', 'DIFAAC LUMAY', RED, seed=6))
save('k_11m', sticker('11 M', 'MILYAN XAALADOOD', BLUE, seed=7))
save('k_95k', sticker('95,000', 'DHIMASHO', RED, seed=8))
save('k_43', sticker('43%', 'DHIMASHADA CARRUURTA', RED, seed=9))
save('k_680', sticker('680', 'DHIMASHO · KISMAAYO', RED, seed=10))
save('k_12', sticker('12', 'CARRUUR', RED, seed=11))
save('k_657', sticker('657,000', 'CARRUUR · DENMARK', BLUE, seed=12))
save('k_mmr1', sticker('MMR 1', '1 SANO', BLUE, seed=13))
save('k_mmr2', sticker('MMR 2', '3 SANO 4 BILOOD', BLUE, seed=14))
save('k_stamp', sticker('LA BURIYAY', 'RETRACTED', RED, seed=15))
for i, col in enumerate([GOLD, BLUE, GOLD, BLUE]): save(f'tape{i}', tape(170, 42, col, seed=90 + i))

dl = lambda n: np.asarray(Image.open(os.path.join(HERE, 'src', 'dl', n)).convert('RGB'), float)
save('p_virus', colour_cut(dl('Measlesvirus.jpg')[300:979, 330:1230], 560, seed=3))
save('p_rash', colour_cut(dl('Measles_rash_PHIL_4497_lores.jpg')[20:330, 380:900], 560, seed=4))  # upper back only
sat_card('p_som', 'sat_som', 40.3, 52.6, -2.3, 12.4, 640, {'kis': (42.54, -0.36), 'mog': (45.34, 2.04)}, sat=1.1, gamma=.85)
sat_card('p_mn', 'sat_mn', -126, -66, 23, 50, 900, {'mn': (-94.5, 46.5)}, sat=1.1, gamma=.8)
sat_card('p_uk', 'sat_uk', -10.5, 2.5, 49.8, 59, 560, {'liv': (-2.98, 53.41)}, sat=1.1, gamma=.8)
MAN['_anchors'] = ANCH

R_, B_, G_, K_, W_ = T3(RED), T3(BLUE), T3(GOLD), (40, 34, 30), (255, 253, 248)
def virus(d, k):
    c = 60
    for a in np.linspace(0, 2 * math.pi, 15)[:-1]:
        x, y = c + 46 * math.cos(a), c + 46 * math.sin(a); d.line([(c * k, c * k), (x * k, y * k)], fill=(150, 34, 40), width=5 * k)
        d.ellipse([(x - 7) * k, (y - 7) * k, (x + 7) * k, (y + 7) * k], fill=(150, 34, 40))
    d.ellipse([(c - 36) * k, (c - 36) * k, (c + 36) * k, (c + 36) * k], fill=R_)
    for dx, dy in ((-12, -8), (10, 6), (-4, 14)): d.ellipse([(c + dx - 6) * k, (c + dy - 6) * k, (c + dx + 6) * k, (c + dy + 6) * k], fill=(240, 120, 110))
save('sh_virus', drawing(120, 120, virus, 21, rough=.6))
def clock(d, k):
    d.ellipse([0, 0, 200 * k, 200 * k], fill=B_); d.ellipse([14 * k, 14 * k, 186 * k, 186 * k], fill=W_)
    for a in range(12): x, y = 100 + 74 * math.cos(a * math.pi / 6), 100 + 74 * math.sin(a * math.pi / 6); d.ellipse([(x - 5) * k, (y - 5) * k, (x + 5) * k, (y + 5) * k], fill=K_)
    d.pieslice([30 * k, 30 * k, 170 * k, 170 * k], -90, -30, fill=(255, 210, 63)); d.line([(100 * k, 100 * k), (100 * k, 44 * k)], fill=K_, width=9 * k); d.line([(100 * k, 100 * k), (148 * k, 72 * k)], fill=K_, width=9 * k)
save('sh_clock', drawing(200, 200, clock, 22, rough=.8))
def door(d, k):
    d.rectangle([0, 0, 260 * k, 460 * k], fill=(120, 84, 62)); d.rectangle([22 * k, 22 * k, 238 * k, 460 * k], fill=(232, 226, 214))
    d.polygon([(22 * k, 22 * k), (150 * k, 60 * k), (150 * k, 460 * k), (22 * k, 460 * k)], fill=(160, 112, 80)); d.ellipse([124 * k, 250 * k, 140 * k, 266 * k], fill=G_)
save('sh_door', drawing(260, 460, door, 23, rough=1))
def thermo(d, k):
    d.rounded_rectangle([30 * k, 0, 70 * k, 190 * k], radius=20 * k, fill=W_); d.ellipse([10 * k, 160 * k, 90 * k, 240 * k], fill=R_); d.rectangle([42 * k, 60 * k, 58 * k, 180 * k], fill=R_)
    for y in range(20, 160, 24): d.line([(70 * k, y * k), (84 * k, y * k)], fill=K_, width=4 * k)
save('sh_thermo', drawing(100, 240, thermo, 24, rough=.7))
def tissue(d, k):
    d.rounded_rectangle([0, 60 * k, 200 * k, 180 * k], radius=14 * k, fill=B_); d.polygon([(60 * k, 70 * k), (80 * k, 0), (120 * k, 10 * k), (140 * k, 70 * k)], fill=W_)
    for x, y in ((150, 10), (176, 40)): d.polygon([(x * k, y * k)] + [((x + 12 * math.cos(a)) * k, (y + 22 + 12 * math.sin(a)) * k) for a in np.linspace(-.3, math.pi + .3, 10)], fill=(150, 200, 240))
save('sh_tissue', drawing(200, 180, tissue, 25, rough=.8))
def puff(d, k):
    for x, y, r in ((40, 70, 34), (90, 50, 40), (140, 75, 32), (95, 95, 36)): d.ellipse([(x - r) * k, (y - r) * k, (x + r) * k, (y + r) * k], fill=(214, 220, 230))
    for x, y in ((60, 60), (110, 80), (140, 60)): d.ellipse([(x - 9) * k, (y - 9) * k, (x + 9) * k, (y + 9) * k], fill=R_)
save('sh_puff', drawing(180, 130, puff, 26, rough=.8))
def eye(d, k, red=True, cross=False):
    d.rounded_rectangle([0, 0, 240 * k, 150 * k], radius=20 * k, fill=SKIN_D)
    d.ellipse([20 * k, 30 * k, 220 * k, 120 * k], fill=(250, 200, 196) if red else W_)
    if red:
        for a in (0.3, 1.0, 2.2, 2.8): d.line([((120 + 90 * math.cos(a)) * k, (75 + 40 * math.sin(a)) * k), ((120 + 50 * math.cos(a)) * k, (75 + 24 * math.sin(a)) * k)], fill=R_, width=3 * k)
    d.ellipse([90 * k, 45 * k, 150 * k, 105 * k], fill=(60, 40, 30)); d.ellipse([108 * k, 63 * k, 132 * k, 87 * k], fill=K_)
    d.arc([16 * k, 18 * k, 224 * k, 132 * k], 200, 340, fill=K_, width=6 * k)
    if cross: d.line([(20 * k, 10 * k), (220 * k, 140 * k)], fill=R_, width=14 * k); d.line([(220 * k, 10 * k), (20 * k, 140 * k)], fill=R_, width=14 * k)
save('sh_eye', drawing(240, 150, eye, 27, rough=.8))
save('sh_eyex', drawing(240, 150, lambda d, k: eye(d, k, False, True), 28, rough=.8))
def skin_dark(d, k):
    d.rounded_rectangle([0, 0, 380 * k, 260 * k], radius=30 * k, fill=SKIN_D)
    rng = np.random.default_rng(5)
    for _ in range(70): x, y, r = rng.uniform(20, 360), rng.uniform(20, 240), rng.uniform(4, 9); d.ellipse([(x - r) * k, (y - r) * k, (x + r) * k, (y + r) * k], fill=(96, 56, 38))
save('sh_skin', drawing(380, 260, skin_dark, 29, rough=1))
def day(d, k, spot=False):
    d.rectangle([0, 0, 120 * k, 130 * k], fill=W_); d.rectangle([0, 0, 120 * k, 34 * k], fill=R_ if spot else B_)
    d.ellipse([18 * k, 4 * k, 30 * k, 16 * k], fill=W_); d.ellipse([90 * k, 4 * k, 102 * k, 16 * k], fill=W_)
save('sh_day', drawing(120, 130, day, 30, rough=.6))
def lungs(d, k):
    d.line([(100 * k, 0), (100 * k, 70 * k)], fill=(200, 170, 160), width=14 * k)
    d.ellipse([0, 40 * k, 92 * k, 210 * k], fill=(236, 140, 140)); d.ellipse([108 * k, 40 * k, 200 * k, 210 * k], fill=(236, 140, 140))
    for x, y in ((40, 120), (150, 100), (60, 170), (160, 160)): d.ellipse([(x - 12) * k, (y - 12) * k, (x + 12) * k, (y + 12) * k], fill=R_)
save('sh_lungs', drawing(200, 210, lungs, 31, rough=.8))
def gut(d, k):
    pts = []
    for row in range(4):
        xs = np.linspace(20, 180, 20) if row % 2 == 0 else np.linspace(180, 20, 20)
        pts += [(x, 30 + row * 45 + 10 * math.sin(x / 12)) for x in xs]
    d.line([(x * k, y * k) for x, y in pts], fill=(232, 150, 120), width=26 * k, joint='curve')
save('sh_gut', drawing(200, 200, gut, 32, rough=.8))
def brain(d, k):
    for x, y, r in ((60, 70, 55), (120, 60, 60), (170, 85, 45), (90, 110, 50), (145, 115, 45)): d.ellipse([(x - r) * k, (y - r) * k, (x + r) * k, (y + r) * k], fill=(240, 170, 180))
    for i in range(5): d.arc([(30 + i * 30) * k, 40 * k, (80 + i * 30) * k, 120 * k], 200, 330, fill=(200, 110, 130), width=5 * k)
    d.ellipse([150 * k, 20 * k, 210 * k, 70 * k], fill=R_)
save('sh_brain', drawing(220, 170, brain, 33, rough=.8))
def shield(d, k):
    P = [(100, 0), (200, 30), (190, 130), (100, 230), (10, 130), (0, 30)]
    d.polygon([(x * k, y * k) for x, y in P], fill=B_); d.polygon([(x * k * .8 + 20 * k, y * k * .8 + 18 * k) for x, y in P], fill=G_)
    d.line([(100 * k, 50 * k), (100 * k, 170 * k)], fill=B_, width=16 * k); d.line([(50 * k, 100 * k), (150 * k, 100 * k)], fill=B_, width=16 * k)
save('sh_shield', drawing(200, 230, shield, 34, rough=.8))
def shard(d, k): d.polygon([(0, 0), (90 * k, 20 * k), (60 * k, 110 * k)], fill=B_); d.polygon([(20 * k, 20 * k), (70 * k, 30 * k), (55 * k, 80 * k)], fill=G_)
save('sh_shard', drawing(90, 110, shard, 35, rough=.8))
def doc(d, k):
    d.rectangle([0, 0, 360 * k, 460 * k], fill=W_); d.rectangle([30 * k, 30 * k, 330 * k, 70 * k], fill=K_)
    for y in range(100, 430, 28): d.line([(30 * k, y * k), ((330 - (y * 7) % 90) * k, y * k)], fill=(150, 150, 156), width=6 * k)
save('sh_doc', drawing(360, 460, doc, 36, rough=.8))
def vial(d, k):
    d.rounded_rectangle([20 * k, 60 * k, 140 * k, 260 * k], radius=16 * k, fill=(220, 236, 248)); d.rectangle([20 * k, 130 * k, 140 * k, 210 * k], fill=W_)
    d.rectangle([30 * k, 140 * k, 130 * k, 160 * k], fill=B_); d.rectangle([40 * k, 20 * k, 120 * k, 62 * k], fill=(214, 64, 69)); d.rectangle([60 * k, 0, 100 * k, 22 * k], fill=(180, 180, 186))
    d.rounded_rectangle([30 * k, 215 * k, 130 * k, 250 * k], radius=10 * k, fill=(250, 200, 196))
save('sh_vial', drawing(160, 262, vial, 37, rough=.8))
def bar(d, k, h): d.rectangle([0, (300 - h) * k, 120 * k, 300 * k], fill=B_ if h > 200 else R_)
save('sh_bar92', drawing(120, 300, lambda d, k: bar(d, k, 276), 38, rough=.6))
save('sh_bar42', drawing(120, 300, lambda d, k: bar(d, k, 126), 39, rough=.6))
save('sh_slash', paper_shape(np.ones((18, 560), bool), RED, 30, rough=1, mottle=.01))
save('sh_slash_s', paper_shape(np.ones((16, 180), bool), RED, 31, rough=1, mottle=.01))
MAC, BLUE2 = (120, 84, 62), (40, 96, 170)
save('fig_man', figure(SKIN_D, MAC, GOLD, 'man', h=430))
save('fig_woman', figure(SKIN_D, BLUE2, (245, 200, 80), 'woman', h=410))
save('fig_child', figure(SKIN_D, RED, GOLD, 'man', h=260))
save('i_man', figure(SKIN_D, MAC, GOLD, 'man', h=130)); save('i_wom', figure(SKIN_D, BLUE2, (245, 200, 80), 'woman', h=126))
save('i_kid', figure(SKIN_D, RED, GOLD, 'man', h=96))
json.dump(MAN, open(os.path.join(OUT, 'manifest.json'), 'w'))
open(os.path.join(OUT, 'manifest.js'), 'w').write('window.PIECES = ' + json.dumps(MAN) + ';\n')
print(len(MAN), 'pieces')
