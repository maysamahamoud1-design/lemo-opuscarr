"""Waayo #03 · Kalluunka in the Fahaan collage style: bakes every piece as a transparent PNG in pieces/."""
import math, json, os, re
from paperkit import *
page()

TITLES = {'t_fish': 'KALLUUNKA', 't_coast': 'XEEBTA UGU DHEER', 't_wind': 'DABAYLAHA XAGAAGA', 't_cold': 'BIYO QABOW',
          't_chain': 'SILSILADA CUNTADA', 't_top': 'UGU XOOGGA BADAN', 't_twist': 'LA YAAB'}
for i, (k, t) in enumerate(TITLES.items()): save(k, title(t, 10 + i))
SLIPS = {'s_hook': 'Badda Soomaaliya', 's_coast': 'Afrika dhuleedka', 's_wind': 'Koonfur-galbeed · Jun–Sep', 's_cold': 'Hoosta ayay ka soo baxaan',
         's_chain': 'Nafaqo · dhir yaryar · kalluun', 's_top': 'Biyo-kor-u-soo-bixid', 's_twist': 'Kalluun yar ayaa la cunaa'}
for i, (k, t) in enumerate(SLIPS.items()): save(k, slip(t, 30 + i))
SRC = {'x_eox': 'Khariidad · EOX Sentinel-2', 'x_fao': 'Xog · FAO', 'x_noc': 'Xog · NOC (UK)', 'x_noaa': 'Sawir · NOAA',
       'x_sard': 'Sawir · D. Brutzman, CC BY-SA', 'x_seawifs': 'Sawir · NASA SeaWiFS', 'x_fao2': 'Xog · FAO 2014 · FAO 2024'}
for i, (k, t) in enumerate(SRC.items()): save(k, src_slip(t, 50 + i))
LAB = {'l_sea': 'BADWEYNTA HINDIYA', 'l_som': 'SOOMAALIYA', 'l_africa': 'UGU DHEER AFRIKA', 'l_djib': 'Jabuuti', 'l_kenya': 'Kenya',
       'l_ras': 'Raas Caseyr', 'l_mog': 'Muqdisho', 'l_wind': 'DABAYL XOOG LEH', 'l_warm': 'BIYO KULUL', 'l_coldw': 'BIYO QABOW',
       'l_nut': 'NAFAQO', 'l_shore': 'XEEBTA', 'l_plank': 'DHIR YARYAR', 'l_small': 'KALLUUN YARYAR', 'l_tuna': 'TUUNADA',
       'l_green': 'CAGAAR = DHIR YARYAR BADAN', 'l_somx': 'SOOMAALIYA', 'l_plate': 'SAXANKA'}
for i, (k, t) in enumerate(LAB.items()): save(k, text_piece(t, F('CourierPrime-Bold.ttf', 40), (18, 8), C.PAPER_HI, INK, 70 + i))

save('k_3333', sticker('3,333', 'KILOOMITIR', BLUE, seed=1))
save('k_jun', sticker('JUN–SEP', 'XAGAAGA', GOLD, INK, seed=2))
save('k_1', sticker('#1', 'ADDUUNKA', RED, seed=3))
save('k_33', sticker('3.3 KG', 'SOOMAALIYA · SANAD', RED, seed=4))
save('k_20', sticker('20 KG', 'ADDUUNKA · SANAD', BLUE, seed=5))
save('k_q', sticker('?', 'WAAYO', RED, seed=6))
for i, col in enumerate([GOLD, BLUE, GOLD, BLUE]): save(f'tape{i}', tape(170, 42, col, seed=90 + i))

# ---------- photos and the map ----------
dl = lambda n: np.asarray(Image.open(os.path.join(HERE, 'src', 'dl', n)).convert('RGB'), float)
save('p_plank', colour_cut(dl('Diatoms_through_the_microscope.jpg')[40:600, 120:900], 470, seed=3))
save('p_sard', colour_cut(dl('Pacific_sardine002.jpg')[60:760, 180:1180], 500, seed=4))
save('p_sard_s', colour_cut(dl('Pacific_sardine002.jpg')[60:760, 180:1180], 380, seed=8))
save('p_tuna', colour_cut(dl('Yellowfin_tuna_nurp.jpg')[80:860, 60:1240], 560, seed=5))
sw = dl('seawifs_big.jpg')[340:640, 1500:1800]
save('p_seawifs', colour_cut(sw, 700, seed=6, sat=1.0))
ANCH['p_seawifs'] = {'som': [-215, -40], 'green': [-100, -170]}
geo = open(os.path.join(HERE, '..', 'waayo-fish', 'geo.js')).read()
COAST = json.loads(re.search(r'window\.COAST = (\[.*?\]);', geo, re.S).group(1))
COAST = [c for i, c in enumerate(COAST) if i == 0 or c != COAST[i - 1]]
places = {'sea': (49.5, 3.5), 'som': (45.2, 6.2), 'djib': (43.2, 11.5), 'kenya': (41.3, -1.5), 'ras': (51.26, 11.83), 'mog': (45.34, 2.04),
          'wind0': (44.5, -0.5), 'wind1': (47.8, 3.8), 'wind2': (50.5, 7.2)}
places.update({f'c{i}': tuple(c) for i, c in enumerate(COAST)})
sat_card('p_som', 'sat_som', 40.3, 52.6, -2.3, 12.4, 780, places, sat=1.1, gamma=.85)
MAN['_coast'] = len(COAST)
MAN['_anchors'] = ANCH

# ---------- cut paper ----------
SEA_D, SEA_M, SAND, WARM = (32, 74, 136), (58, 120, 190), (226, 200, 150), (236, 120, 74)
def fish(d, k, col=GOLD, fin=(214, 64, 69)):
    d.polygon([(0, 30 * k), (40 * k, 55 * k), (0, 80 * k)], fill=T3(fin))
    d.ellipse([28 * k, 22 * k, 170 * k, 88 * k], fill=T3(col)); d.polygon([(80 * k, 24 * k), (110 * k, 0), (120 * k, 28 * k)], fill=T3(fin))
    d.ellipse([140 * k, 42 * k, 152 * k, 54 * k], fill=(24, 24, 28)); d.arc([95 * k, 30 * k, 135 * k, 80 * k], 280, 80, fill=(255, 253, 248), width=max(1, int(4 * k)))
save('sh_fish', drawing(172, 92, fish, 21, rough=1))
save('sh_fish_b', drawing(172, 92, lambda d, k: fish(d, k, BLUE, GOLD), 22, rough=1))
save('sh_fish_s', drawing(86, 46, lambda d, k: fish(d, k / 2, (200, 200, 205), (120, 120, 128)), 23, rough=.8))
def section(d, k):  # a cross-section of the coast: land on the left, deep sea on the right
    d.polygon([(0, 140 * k), (260 * k, 140 * k), (430 * k, 660 * k), (0, 660 * k)], fill=SAND)
    d.polygon([(260 * k, 190 * k), (940 * k, 190 * k), (940 * k, 660 * k), (430 * k, 660 * k), (276 * k, 190 * k)], fill=SEA_D)
    d.polygon([(276 * k, 190 * k), (940 * k, 190 * k), (940 * k, 330 * k), (322 * k, 330 * k)], fill=SEA_M)
    for i in range(6): d.line([((330 + i * 100) * k, 200 * k), ((370 + i * 100) * k, 196 * k)], fill=(150, 200, 240), width=5 * k)
    d.rectangle([0, 650 * k, 940 * k, 660 * k], fill=(24, 24, 28))
save('sh_section', drawing(940, 660, section, 24, rough=1.2))
save('sh_warm', drawing(560, 70, lambda d, k: d.rounded_rectangle([0, 0, 560 * k, 70 * k], radius=30 * k, fill=WARM), 25, rough=1))
def up_arrow(d, k):  # a curved arrow rising from the deep towards the shore
    pts = [(150 + 110 * math.cos(a), 300 - 260 * math.sin(a) ** .8) for a in np.linspace(0, math.pi / 2 * .92, 20)]
    d.line([(x * k, y * k) for x, y in pts], fill=(120, 200, 240), width=34 * k, joint='curve')
    x, y = pts[-1]; d.polygon([((x - 40) * k, (y + 18) * k), ((x + 40) * k, (y + 18) * k), (x * k, (y - 46) * k)], fill=(120, 200, 240))
save('sh_up', drawing(300, 320, up_arrow, 26, rough=1))
save('sh_right', arrow_shape(300, np.array([236, 120, 74.]), 27))
save('sh_wind', arrow_shape(320, np.array([255, 253, 248.]), 28))
save('sh_arrow', arrow_shape(200, BLUE, 29))
save('sh_dot', disc(22, np.array([110, 190, 70.]), 30))
def plate(d, k):
    d.ellipse([0, 0, 420 * k, 260 * k], fill=(214, 214, 220)); d.ellipse([22 * k, 16 * k, 398 * k, 244 * k], fill=(250, 250, 248))
    d.ellipse([70 * k, 50 * k, 350 * k, 210 * k], fill=(240, 240, 238))
save('sh_plate', drawing(420, 260, plate, 31, rough=1))
save('fig_man', figure(SKIN_D, (120, 84, 62), GOLD, 'man', h=420))
save('fig_woman', figure(SKIN_D, (40, 96, 170), (245, 200, 80), 'woman', h=405))
json.dump(MAN, open(os.path.join(OUT, 'manifest.json'), 'w'))
open(os.path.join(OUT, 'manifest.js'), 'w').write('window.PIECES = ' + json.dumps(MAN) + ';\n')
print(len(MAN), 'pieces')
