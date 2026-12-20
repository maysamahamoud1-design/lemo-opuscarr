"""Waayo #05 · Beeyo in the Fahaan collage style: bakes every piece as a transparent PNG in pieces/."""
import math, json, os
from paperkit import *
page()

TITLES = {'t_beeyo': 'BEEYO', 't_tree': 'GEEDKA BEEYADA', 't_north': 'BUURAHA WAQOOYIGA', 't_two': 'LABA NOOC', 't_punt': 'DHULKA PUNT',
          't_today': 'MAANTA', 't_risk': 'KHATAR', 't_gold': 'DAHABKEENNA'}
for i, (k, t) in enumerate(TITLES.items()): save(k, title(t, 10 + i))
SLIPS = {'s_hook': 'Buuraha Soomaaliya', 's_tree': 'Jirridda · dheecaan', 's_north': 'Dhul engegan · dhagax', 's_two': 'Beeyo · Meydi',
         's_punt': 'Masaaridii hore', 's_today': 'Adduunka oo dhan', 's_risk': 'Jaris xad-dhaaf ah', 's_gold': 'Ma ilaalin doonnaa?'}
for i, (k, t) in enumerate(SLIPS.items()): save(k, slip(t, 30 + i))
SRC = {'x_tree': 'Sawir · Ben Norvell, CC BY 2.0', 'x_resin': 'Sawir · snotch (PD)', 'x_eox': 'Khariidad · EOX Sentinel-2',
       'x_punt': 'Sawir · Deir el-Bahari (PD)', 'x_ng': 'Xog · National Geographic · 2019', 'x_leaf': 'Sawir · Scott Zona, CC BY 2.0'}
for i, (k, t) in enumerate(SRC.items()): save(k, src_slip(t, 50 + i))
LAB = {'l_cut': 'JARIS', 'l_sap': 'DHEECAAN', 'l_resin': 'BEEYADA', 'l_erig': 'Ceerigaabo', 'l_bos': 'Boosaaso', 'l_mount': 'BUURAHA',
       'l_dry': 'DALAG KALE MA BAXO', 'l_only': 'SOOMAALIYA OO KELIYA', 'l_egypt': 'MASAR', 'l_punt': 'PUNT?', 'l_red': 'BADDA CAS',
       'l_uunsi': 'UUNSI', 'l_cadar': 'CADAR', 'l_daawo': 'DAAWO DHAQAMEED', 'l_young': 'GEED YAR MA JIRO', 'l_king': 'BOQORKA BEEYADA',
       'l_ship': 'MARAAKIIB'}
for i, (k, t) in enumerate(LAB.items()): save(k, text_piece(t, F('CourierPrime-Bold.ttf', 40), (18, 8), C.PAPER_HI, INK, 70 + i))

save('k_gold', sticker('= DAHAB', 'WAAGII HORE', GOLD, INK, seed=1))
save('k_q', sticker('?', 'WAAYO', RED, seed=2))
save('k_beeyo', sticker('BEEYO', 'BOSWELLIA', BLUE, seed=3))
save('k_meydi', sticker('MEYDI', 'B. FREREANA', RED, seed=4))
save('k_3500', sticker('3,500', 'SANO KA HOR', BLUE, seed=5))
save('k_half', sticker('50%+', 'KAYMAHA', RED, seed=6))
for i, col in enumerate([GOLD, BLUE, GOLD, BLUE]): save(f'tape{i}', tape(170, 42, col, seed=90 + i))

dl = lambda n: np.asarray(Image.open(os.path.join(HERE, 'src', 'dl', n)).convert('RGB'), float)
save('p_tree', colour_cut(dl('Frankincense_tree.jpg')[60:1380, 40:940], 560, seed=3))
save('p_tree_s', colour_cut(dl('Frankincense_tree.jpg')[60:1380, 40:940], 420, seed=9))
save('p_resin', colour_cut(dl('Frankincense_2005-12-31.jpg')[40:940, 280:1120], 430, seed=4))
save('p_leaf', colour_cut(dl('Boswellia_sacra.jpg')[60:900, 0:1100], 420, seed=5))
save('p_punt', colour_cut(dl('Trees_to_transplant_from_Punt_to_Egypt_-_Hatshepsut_Mortuary_Temple_c.jpg')[120:1500, 0:1280], 440, seed=6))
trees = {f't{i}': p for i, p in enumerate([(45.3, 9.95), (46.4, 10.3), (47.2, 10.7), (48.1, 10.95), (49.0, 10.7), (49.9, 11.05), (50.6, 10.5)])}
sat_card('p_north', 'sat_north', 42.6, 51.4, 7.6, 12.2, 900, {'erig': (47.37, 10.62), 'bos': (49.18, 11.28), 'mount': (47.8, 10.5), **trees}, sat=1.1, gamma=.85)
ROUTE = [(45.0, 10.45), (43.7, 12.0), (42.0, 14.2), (40.2, 16.8), (38.4, 19.6), (36.7, 22.4), (35.2, 24.7), (34.25, 26.1), (33.3, 25.9), (32.65, 25.7)]
sat_card('p_map', 'sat_punt', 28.5, 53.5, 6.5, 30.5, 860, {'egypt': (30.5, 27.3), 'punt': (46.5, 9.0), 'red': (37.8, 20.6), **{f'r{i}': p for i, p in enumerate(ROUTE)}}, sat=1.1, gamma=.85)
MAN['_route'] = {'p_map': len(ROUTE)}
MAN['_anchors'] = ANCH

AMBER, AMBER_D, CLAY, CLAY_D = (232, 170, 60), (190, 120, 30), (176, 92, 60), (130, 62, 40)
def coin(d, k):
    d.ellipse([0, 0, 220 * k, 220 * k], fill=(214, 160, 30)); d.ellipse([14 * k, 14 * k, 206 * k, 206 * k], fill=T3(GOLD))
    d.ellipse([40 * k, 40 * k, 180 * k, 180 * k], outline=(214, 160, 30), width=7 * k)
    for a in np.linspace(0, 2 * math.pi, 13)[:-1]: d.ellipse([(110 + 85 * math.cos(a) - 5) * k, (110 + 85 * math.sin(a) - 5) * k, (110 + 85 * math.cos(a) + 5) * k, (110 + 85 * math.sin(a) + 5) * k], fill=(214, 160, 30))
    d.polygon([(110 * k, 62 * k), (124 * k, 100 * k), (164 * k, 100 * k), (132 * k, 124 * k), (144 * k, 162 * k), (110 * k, 138 * k), (76 * k, 162 * k), (88 * k, 124 * k), (56 * k, 100 * k), (96 * k, 100 * k)], fill=(214, 160, 30))
save('sh_coin', drawing(220, 220, coin, 21, rough=.8))
def knife(d, k):
    d.polygon([(0, 30 * k), (200 * k, 10 * k), (230 * k, 30 * k), (200 * k, 46 * k)], fill=(206, 210, 218)); d.line([(10 * k, 30 * k), (215 * k, 30 * k)], fill=(150, 156, 166), width=3 * k)
    d.rounded_rectangle([222 * k, 16 * k, 360 * k, 46 * k], radius=12 * k, fill=(120, 76, 40))
save('sh_knife', drawing(360, 60, knife, 22, rough=.8))
def drop(d, k):
    d.polygon([(30 * k, 0)] + [((30 + 26 * math.cos(a)) * k, (58 + 26 * math.sin(a)) * k) for a in np.linspace(-math.pi * .15, math.pi * 1.15, 20)], fill=AMBER)
    d.ellipse([18 * k, 46 * k, 30 * k, 60 * k], fill=(255, 230, 160))
save('sh_drop', drawing(60, 90, drop, 23, rough=.6))
def tree_icon(d, k):
    d.polygon([(54 * k, 150 * k), (66 * k, 150 * k), (70 * k, 70 * k), (50 * k, 70 * k)], fill=(222, 214, 196))
    d.line([(60 * k, 90 * k), (30 * k, 60 * k)], fill=(222, 214, 196), width=8 * k); d.line([(62 * k, 86 * k), (92 * k, 56 * k)], fill=(222, 214, 196), width=8 * k)
    d.ellipse([0, 10 * k, 120 * k, 70 * k], fill=(96, 132, 60))
save('sh_treei', drawing(120, 150, tree_icon, 24, rough=.8))
def crown(d, k):
    d.polygon([(0, 120 * k), (0, 30 * k), (50 * k, 80 * k), (100 * k, 0), (150 * k, 80 * k), (200 * k, 30 * k), (200 * k, 120 * k)], fill=T3(GOLD))
    for x in (0, 100, 200): d.ellipse([(x - 14) * k, -10 * k if x == 100 else 18 * k, (x + 14) * k, 18 * k if x == 100 else 46 * k], fill=T3(RED))
save('sh_crown', drawing(230, 140, lambda d, k: crown(d, k) if False else (d.polygon([(15 * k, 130 * k), (15 * k, 40 * k), (65 * k, 90 * k), (115 * k, 10 * k), (165 * k, 90 * k), (215 * k, 40 * k), (215 * k, 130 * k)], fill=T3(GOLD)), [d.ellipse([(x - 14) * k, (y - 14) * k, (x + 14) * k, (y + 14) * k], fill=T3(RED)) for x, y in ((15, 40), (115, 14), (215, 40))]), 25, rough=.8))
def burner(d, k):  # a Somali dabqaad: clay bowl on a stem, glowing coals
    d.polygon([(40 * k, 260 * k), (200 * k, 260 * k), (170 * k, 220 * k), (70 * k, 220 * k)], fill=CLAY_D)
    d.rectangle([95 * k, 130 * k, 145 * k, 225 * k], fill=CLAY)
    d.chord([0, 30 * k, 240 * k, 170 * k], 0, 180, fill=CLAY); d.rectangle([0, 92 * k, 240 * k, 104 * k], fill=CLAY_D)
    for i, x in enumerate((60, 100, 140, 180)): d.ellipse([(x - 18) * k, 82 * k, (x + 18) * k, 106 * k], fill=(214, 64, 69) if i % 2 else (255, 150, 60))
    for i in range(4): d.line([((40 + i * 50) * k, 140 * k), ((60 + i * 50) * k, 150 * k)], fill=(255, 210, 160), width=4 * k)
save('sh_burner', drawing(240, 262, burner, 26, rough=1))
def smoke(d, k):
    pts = [(40 + 22 * math.sin(u * 2.6 * math.pi), 260 - 250 * u) for u in np.linspace(0, 1, 26)]
    d.line([(x * k, y * k) for x, y in pts], fill=(200, 200, 206), width=16 * k, joint='curve')
save('sh_smoke', drawing(80, 270, smoke, 27, rough=.8))
def perfume(d, k):
    d.rounded_rectangle([20 * k, 70 * k, 180 * k, 260 * k], radius=30 * k, fill=(240, 200, 120)); d.rounded_rectangle([34 * k, 84 * k, 166 * k, 246 * k], radius=24 * k, fill=(250, 220, 150))
    d.rectangle([75 * k, 30 * k, 125 * k, 72 * k], fill=(214, 170, 50)); d.ellipse([60 * k, 0, 140 * k, 40 * k], fill=T3(GOLD))
    d.rectangle([50 * k, 150 * k, 150 * k, 200 * k], fill=(255, 253, 248))
save('sh_perfume', drawing(200, 262, perfume, 28, rough=1))
def jar(d, k):
    d.rounded_rectangle([0, 40 * k, 180 * k, 260 * k], radius=26 * k, fill=(140, 84, 40)); d.rounded_rectangle([10 * k, 0, 170 * k, 48 * k], radius=10 * k, fill=(96, 132, 60))
    d.rectangle([20 * k, 110 * k, 160 * k, 200 * k], fill=(255, 253, 248)); d.ellipse([60 * k, 125 * k, 120 * k, 185 * k], fill=(96, 132, 60)); d.line([(65 * k, 180 * k), (115 * k, 130 * k)], fill=(255, 253, 248), width=5 * k)
save('sh_jar', drawing(180, 262, jar, 29, rough=1))
save('sh_slash', paper_shape(np.ones((18, 150), bool), RED, 30, rough=1, mottle=.01))
save('fig_man', figure(SKIN_D, (120, 84, 62), GOLD, 'man', h=400))
save('fig_woman', figure(SKIN_D, (40, 96, 170), (245, 200, 80), 'woman', h=385))
json.dump(MAN, open(os.path.join(OUT, 'manifest.json'), 'w'))
open(os.path.join(OUT, 'manifest.js'), 'w').write('window.PIECES = ' + json.dumps(MAN) + ';\n')
print(len(MAN), 'pieces')
