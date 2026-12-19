"""Waayo #04 · Shaah in the Fahaan collage style: bakes every piece as a transparent PNG in pieces/."""
import math, json, os
from paperkit import *
page()

TITLES = {'t_shaah': 'SHAAH', 't_4g': 'HAL QAADO', 't_limit': 'XADKA MAALINTII', 't_cups': 'SADDEX KOOB', 't_t2': 'MIISAANKA',
          't_mn': 'MINNESOTA', 't_uk': 'UK', 't_harm': 'DHAAWACA', 't_tips': 'HA JOOJIN!', 't_talo': 'TALO CAAFIMAAD MAAHA'}
for i, (k, t) in enumerate(TITLES.items()): save(k, title(t, 10 + i))
SLIPS = {'s_hook': 'Koob shaah ah', 's_4g': 'Sonkor · garaam', 's_limit': 'NHS · qofka weyn', 's_cups': '3 koob × 3 qaado',
         's_t2': 'Sonkorowga nooca 2', 's_mn': 'Bukaannada Soomaalida', 's_uk': 'Dadka Afrikaanka Madow', 's_harm': 'Sonkorowga',
         's_tips': 'Shaaha ha joojin', 's_talo': 'La tasho dhakhtarkaaga'}
for i, (k, t) in enumerate(SLIPS.items()): save(k, slip(t, 30 + i))
SRC = {'x_sugar': 'Sawir · L. Andler, GFDL', 'x_nhs': 'Xog · NHS', 'x_sacn': 'Xog · SACN 2015', 'x_mn': 'Xog · Mayo Clinic · 2016',
       'x_duk': 'Xog · Diabetes UK', 'x_eox': 'Khariidad · EOX Sentinel-2', 'x_spice': 'Sawir · Sridhar1000 · S. Eugster, CC BY-SA',
       'x_gluc': 'Sawir · A. Topoleva, CC BY-SA'}
for i, (k, t) in enumerate(SRC.items()): save(k, src_slip(t, 50 + i))
LAB = {'l_spoon': '1 QAADO', 'l_7': '≈ 7 QAADO', 'l_limit': 'XADKA: 7', 'l_only': 'SHAAH KELIYA!', 'l_weight': 'MIISAANKA',
       'l_drinks': 'CABITAAN MACAAN', 'l_mn': 'MINNESOTA', 'l_uk': 'UK', 'l_eye': 'INDHAHA', 'l_kid': 'KELYAHA', 'l_foot': 'CAGAHA',
       'l_heart': 'WADNAHA', 'l_small': 'KOOB YAR', 'l_hayl': 'HAYL', 'l_qorfe': 'QORFE', 'l_test': 'BAAR SONKORTA', 'l_cup1': 'KOOB 1',
       'l_cup2': 'KOOB 2', 'l_cup3': 'KOOB 3'}
for i, (k, t) in enumerate(LAB.items()): save(k, text_piece(t, F('CourierPrime-Bold.ttf', 40), (18, 8), C.PAPER_HI, INK, 70 + i))

save('k_q', sticker('?', 'QAADO', RED, seed=1))
save('k_4g', sticker('4 G', '1 QAADO', BLUE, seed=2))
save('k_30', sticker('30 G', 'MAALINTII', BLUE, seed=3))
save('k_9', sticker('9 QAADO', 'MAALINTII', RED, seed=4))
save('k_t2', sticker('NOOCA 2', 'SONKOROW', RED, seed=5))
save('k_12', sticker('12%', 'SOOMAALIDA', RED, seed=6))
save('k_5', sticker('5%', 'KUWA KALE', BLUE, seed=7))
save('k_24', sticker('2–4×', 'KHATAR', RED, seed=8))
save('k_25', sticker('25+', "DA'DA", GOLD, INK, seed=9))
save('k_minus', sticker('−1', 'QAADO TODDOBAADKII', BLUE, seed=10))
for i, col in enumerate([GOLD, BLUE, GOLD, BLUE]): save(f'tape{i}', tape(170, 42, col, seed=90 + i))

dl = lambda n: np.asarray(Image.open(os.path.join(HERE, 'src', 'dl', n)).convert('RGB'), float)
save('p_sugar', colour_cut(dl('Sugar_2xmacro.jpg')[60:800, 300:1240], 520, seed=3))
save('p_hayl', colour_cut(dl('Cardamom.jpg')[820:1560, 120:1180], 380, seed=4))
save('p_qorfe', colour_cut(dl('Cinnamomum_verum_spices.jpg')[80:700, 180:1240], 420, seed=5))
save('p_gluc', colour_cut(dl('Glucometer.jpg')[300:960, 330:1200], 380, seed=6))
sat_card('p_mn', 'sat_mn', -126, -66, 23, 50, 900, {'mn': (-94.5, 46.5)}, sat=1.1, gamma=.8)
sat_card('p_uk', 'sat_uk', -10.5, 2.5, 49.8, 59, 520, {'uk': (-2.5, 54.0)}, sat=1.1, gamma=.8)
MAN['_anchors'] = ANCH

TEA, TEA_D, GLASS, RIM, SILVER = (176, 92, 36), (120, 58, 22), (236, 240, 244), (226, 180, 60), (196, 200, 208)
def glass(d, k):  # an istikaan glass of shaah on a gold-rimmed saucer
    d.ellipse([10 * k, 330 * k, 290 * k, 400 * k], fill=(250, 250, 248)); d.ellipse([10 * k, 330 * k, 290 * k, 400 * k], outline=RIM, width=8 * k)
    body = [(50, 0), (250, 0), (215, 150), (232, 330), (68, 330), (85, 150)]
    d.polygon([(x * k, y * k) for x, y in body], fill=GLASS)
    tea = [(58, 40), (242, 40), (212, 150), (226, 318), (74, 318), (88, 150)]
    d.polygon([(x * k, y * k) for x, y in tea], fill=TEA)
    d.polygon([(70 * k, 50 * k), (110 * k, 50 * k), (98 * k, 300 * k), (84 * k, 300 * k)], fill=(214, 140, 70))
    d.rectangle([50 * k, 0, 250 * k, 14 * k], fill=RIM)
save('sh_glass', drawing(300, 400, glass, 21, rough=1))
def spoon(d, k, sugar=True):
    d.rounded_rectangle([120 * k, 34 * k, 330 * k, 50 * k], radius=8 * k, fill=SILVER)
    d.ellipse([0, 0, 140 * k, 84 * k], fill=SILVER); d.ellipse([12 * k, 10 * k, 128 * k, 74 * k], fill=(222, 226, 232))
    if sugar: d.ellipse([18 * k, -6 * k, 122 * k, 56 * k], fill=(255, 255, 255)); [d.ellipse([(30 + 13 * i) * k, (8 + (i % 3) * 9) * k, (36 + 13 * i) * k, (14 + (i % 3) * 9) * k], fill=(226, 230, 236)) for i in range(7)]
save('sh_spoon', drawing(330, 90, spoon, 22, rough=.8))
def steam(d, k):
    pts = [(30 + 18 * math.sin(u * 2.4 * math.pi), 200 - 190 * u) for u in np.linspace(0, 1, 24)]
    d.line([(x * k, y * k) for x, y in pts], fill=(255, 255, 255), width=14 * k, joint='curve')
save('sh_steam', drawing(60, 210, steam, 23, rough=.8))
def scale(d, k):
    d.rounded_rectangle([0, 0, 380 * k, 340 * k], radius=40 * k, fill=(90, 150, 210)); d.rounded_rectangle([20 * k, 90 * k, 360 * k, 320 * k], radius=28 * k, fill=(232, 236, 240))
    d.ellipse([120 * k, 12 * k, 260 * k, 152 * k], fill=(255, 253, 248)); d.ellipse([120 * k, 12 * k, 260 * k, 152 * k], outline=(24, 24, 28), width=5 * k)
    for a in np.linspace(math.pi * 1.1, math.pi * 1.9, 9): d.line([((190 + 56 * math.cos(a)) * k, (82 + 56 * math.sin(a)) * k), ((190 + 66 * math.cos(a)) * k, (82 + 66 * math.sin(a)) * k)], fill=(24, 24, 28), width=4 * k)
save('sh_scale', drawing(380, 340, scale, 24, rough=1))
save('sh_needle', drawing(120, 16, lambda d, k: (d.rounded_rectangle([0, 0, 120 * k, 16 * k], radius=8 * k, fill=T3(RED)), d.ellipse([0, 0, 16 * k, 16 * k], fill=(24, 24, 28))), 25, rough=.5))
def can(d, k):
    d.rounded_rectangle([0, 0, 170 * k, 300 * k], radius=24 * k, fill=T3(RED)); d.rectangle([12 * k, 0, 158 * k, 18 * k], fill=SILVER)
    d.rectangle([12 * k, 282 * k, 158 * k, 300 * k], fill=SILVER)
    pts = [(0, 160 + 30 * math.sin(u * 2 * math.pi)) for u in np.linspace(0, 1, 20)]; d.line([(u * 170 * k, y * k) for u, (_, y) in zip(np.linspace(0, 1, 20), pts)], fill=(255, 255, 255), width=18 * k)
save('sh_can', drawing(170, 300, can, 26, rough=1))
def eye(d, k):  # an eye on a patch of skin, so the white reads against the page
    alm = lambda s_: [((150 + 150 * s_ * math.cos(a)) * k, (90 - 80 * s_ * math.sin(a)) * k) for a in np.linspace(0, 2 * math.pi, 48)]
    d.ellipse([-20 * k, -10 * k, 320 * k, 190 * k], fill=SKIN_D)
    d.polygon([((150 + 140 * math.cos(a)) * k, (90 - 62 * math.sin(a) * (1 if math.sin(a) > 0 else .9)) * k) for a in np.linspace(0, 2 * math.pi, 48)], fill=(255, 253, 248))
    d.ellipse([105 * k, 40 * k, 195 * k, 130 * k], fill=(120, 76, 40)); d.ellipse([130 * k, 65 * k, 170 * k, 105 * k], fill=(24, 24, 28)); d.ellipse([160 * k, 58 * k, 174 * k, 72 * k], fill=(255, 255, 255))
    d.arc([10 * k, 22 * k, 290 * k, 160 * k], 195, 345, fill=(60, 36, 24), width=8 * k)
save('sh_eye', drawing(300, 180, eye, 27, rough=1.2))
def kidneys(d, k):
    for cx, s in ((90, -1), (290, 1)):
        d.ellipse([(cx - 70) * k, 20 * k, (cx + 70) * k, 250 * k], fill=(176, 72, 76))
        xi = cx - 70 * s; d.ellipse([(xi - 38) * k, 97 * k, (xi + 38) * k, 173 * k], fill=(0, 0, 0, 0))
        d.line([((xi + 10 * s) * k, 135 * k), (190 * k, 262 * k)], fill=(236, 200, 120), width=12 * k)
save('sh_kidney', drawing(380, 270, kidneys, 28))
def foot(d, k):
    d.ellipse([20 * k, 60 * k, 180 * k, 330 * k], fill=SKIN_D); d.ellipse([40 * k, 250 * k, 170 * k, 360 * k], fill=SKIN_D)
    for i, (x, r) in enumerate(((40, 26), (82, 20), (116, 18), (146, 16), (172, 13))): d.ellipse([(x - r) * k, (52 - r - i * 2 + i * i * 3) * k, (x + r) * k, (52 + r - i * 2 + i * i * 3) * k], fill=SKIN_D)
save('sh_foot', drawing(200, 370, foot, 29))
def heart(d, k):
    pts = [(150 + 140 * 16 * math.sin(t) ** 3 / 17, 140 - 130 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 17) for t in np.linspace(0, 2 * math.pi, 80)]
    d.polygon([(x * k, y * k) for x, y in pts], fill=T3(RED)); d.ellipse([70 * k, 60 * k, 120 * k, 100 * k], fill=(236, 110, 110))
save('sh_heart', drawing(300, 290, heart, 30))
def tick(d, k): d.line([(10 * k, 90 * k), (70 * k, 150 * k), (190 * k, 20 * k)], fill=T3(BLUE), width=40 * k, joint='curve')
save('sh_tick', drawing(200, 170, tick, 31, rough=1))
save('sh_line', paper_shape(np.ones((14, 900), bool), RED, 32, rough=1, mottle=.01))
save('fig_man', figure(SKIN_D, (120, 84, 62), GOLD, 'man', h=420))
save('fig_woman', figure(SKIN_D, (40, 96, 170), (245, 200, 80), 'woman', h=405))
save('fig_man_s', figure(SKIN_D, (120, 84, 62), GOLD, 'man', h=300))
save('fig_woman_s', figure(SKIN_D, (150, 50, 60), (245, 200, 80), 'woman', h=290))
json.dump(MAN, open(os.path.join(OUT, 'manifest.json'), 'w'))
open(os.path.join(OUT, 'manifest.js'), 'w').write('window.PIECES = ' + json.dumps(MAN) + ';\n')
print(len(MAN), 'pieces')
