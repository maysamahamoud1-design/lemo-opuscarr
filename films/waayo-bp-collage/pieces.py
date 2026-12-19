"""Waayo #02 · Dhiig-kar in the Fahaan collage style: bakes every piece as a transparent PNG in pieces/."""
import math, json, os
from paperkit import *
page()

TITLES = {'t_bp': 'DHIIG-KAR', 't_silent': 'DILAAGA AAMUSAN', 't_vessel': 'XIDIDDADA', 't_nosign': 'CALAAMAD MA LEH', 't_mn': 'MINNESOTA',
          't_uk': 'UK', 't_risk': 'KHATARTA', 't_steps': 'TALLAABADA', 't_talo': 'TALO CAAFIMAAD MAAHA'}
for i, (k, t) in enumerate(TITLES.items()): save(k, title(t, 10 + i))
SLIPS = {'s_hook': 'Cudur aan calaamad lahayn', 's_silent': 'Wadnaha · maskaxda', 's_vessel': 'Dhiigga ayaa xididdada riixa', 's_nosign': 'Adduunka oo dhan',
         's_mn': 'Soomaalida Maraykanka', 's_uk': 'Dadka Madow · UK', 's_risk': 'Haddii aan la daaweyn', 's_steps': 'Cabbir · milix yar · socod',
         's_talo': 'La tasho dhakhtarkaaga'}
for i, (k, t) in enumerate(SLIPS.items()): save(k, slip(t, 30 + i))
SRC = {'x_who': 'Xog · WHO 2025', 'x_mn': 'Xog · Daraasad Minnesota 2015–16', 'x_qmul': 'Xog · QMUL 2023 · London', 'x_eox': 'Khariidad · EOX Sentinel-2',
       'x_bpm': 'Sawir · Adefanike, CC BY-SA', 'x_apollo': 'Sawir · NASA Apollo 17', 'x_aha': 'Xog · WHO'}
for i, (k, t) in enumerate(SRC.items()): save(k, src_slip(t, 50 + i))
LAB = {'l_heart': 'WADNAHA', 'l_brain': 'MASKAXDA', 'l_vessel': 'XIDIDKA', 'l_blood': 'DHIIGGA', 'l_mn': 'MINNESOTA', 'l_msp': 'Minneapolis',
       'l_men': 'NIN: 3 / 10', 'l_women': 'HAWEEN: 2 / 10', 'l_uk': 'UK', 'l_london': 'London', 'l_stroke': 'ISTAROOG', 'l_heartx': 'WADNE-XANUUN',
       'l_kidney': 'KELYO', 'l_measure': 'ISKA CABBIR', 'l_salt': 'MILIX YAR', 'l_walk': 'SOCOD', 'l_meds': 'DAAWADA', 'l_nosign': 'CALAAMAD MA JIRTO',
       'l_unaware': 'MA OGA', 'l_years': 'SANNAD KASTA', 'l_abroad': 'QURBAHA'}
for i, (k, t) in enumerate(LAB.items()): save(k, text_piece(t, F('CourierPrime-Bold.ttf', 42), (18, 8), C.PAPER_HI, INK, 70 + i))

save('k_14090', sticker('140/90', 'AMA KA BADAN', RED, seed=1))
save('k_44', sticker('44%', 'MA OGA', RED, seed=2))
save('k_10', sticker('10%', 'XAKAMEYN KA YAR', BLUE, seed=3))
save('k_q', sticker('?', 'DILAAGA AAMUSAN', RED, seed=4))
for i, col in enumerate([GOLD, BLUE, GOLD, BLUE]): save(f'tape{i}', tape(170, 42, col, seed=90 + i))

circ = lambda h, w: np.hypot(*np.mgrid[:h, :w][::-1] - np.array([w / 2, h / 2])[:, None, None]) < min(h, w) * .47
save('p_earth', colour_cut(src('M2.jpg'), 460, circ, margin=10))
save('p_bpm', colour_cut(src('bpm.jpg')[330:930, 400:960], 460, seed=5))
sat_card('p_mn', 'sat_mn', -126, -66, 23, 50, 900, {'mn': (-94.5, 46.5), 'msp': (-93.27, 44.98)}, sat=1.1, gamma=.8)
sat_card('p_uk', 'sat_uk', -10.5, 2.5, 49.8, 59, 560, {'uk': (-2.5, 54.5), 'london': (-0.12, 51.5)}, sat=1.1, gamma=.8)
MAN['_anchors'] = ANCH

RED3, PINK, DARKRED = T3(RED), (238, 150, 150), (150, 40, 46)
def heart(d, k, crack=False):
    pts = [(150 + 140 * 16 * math.sin(t) ** 3 / 17, 140 - 130 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 17) for t in np.linspace(0, 2 * math.pi, 80)]
    d.polygon([(x * k, y * k) for x, y in pts], fill=RED3)
    d.ellipse([70 * k, 60 * k, 120 * k, 100 * k], fill=(236, 110, 110))
    if crack: d.line([(150 * k, 40 * k), (130 * k, 110 * k), (168 * k, 150 * k), (140 * k, 230 * k)], fill=(40, 30, 30), width=9 * k)
save('sh_heart', drawing(300, 290, heart, 3)); save('sh_heart_x', drawing(300, 290, lambda d, k: heart(d, k, True), 4))
def brain(d, k, crack=False):
    d.ellipse([0, 20 * k, 340 * k, 240 * k], fill=PINK)
    for x0, y0, x1, y1 in ((40, 60, 140, 120), (150, 40, 260, 110), (60, 140, 170, 200), (180, 130, 300, 200), (120, 100, 220, 160)):
        d.arc([x0 * k, y0 * k, x1 * k, y1 * k], 200, 340, fill=(200, 100, 110), width=7 * k)
    d.line([(170 * k, 25 * k), (170 * k, 230 * k)], fill=(200, 100, 110), width=6 * k)
    if crack: d.line([(230 * k, 40 * k), (210 * k, 100 * k), (250 * k, 140 * k), (220 * k, 210 * k)], fill=RED3, width=10 * k)
save('sh_brain', drawing(340, 260, brain, 5)); save('sh_brain_x', drawing(340, 260, lambda d, k: brain(d, k, True), 6))
def kidneys(d, k):
    for cx, s in ((90, -1), (290, 1)):
        d.ellipse([(cx - 70) * k, 20 * k, (cx + 70) * k, 250 * k], fill=(176, 72, 76))
        xi = cx - 70 * s; d.ellipse([(xi - 38) * k, 97 * k, (xi + 38) * k, 173 * k], fill=(0, 0, 0, 0))
        d.line([((xi + 10 * s) * k, 135 * k), (190 * k, 262 * k)], fill=(236, 200, 120), width=12 * k)
save('sh_kidney', drawing(380, 270, kidneys, 7))
def vessel(d, k):
    d.rounded_rectangle([0, 0, 900 * k, 240 * k], radius=110 * k, fill=DARKRED); d.rounded_rectangle([0, 34 * k, 900 * k, 206 * k], radius=86 * k, fill=PINK)
save('sh_vessel', drawing(900, 240, vessel, 8, rough=1.2))
save('sh_cell', drawing(70, 70, lambda d, k: (d.ellipse([0, 0, 70 * k, 70 * k], fill=RED3), d.ellipse([20 * k, 20 * k, 50 * k, 50 * k], fill=(190, 50, 56))), 9, rough=1))
def push(d, k):  # a short paper arrow pointing up (pressure on the wall)
    d.polygon([(40 * k, 0), (80 * k, 50 * k), (55 * k, 50 * k), (55 * k, 110 * k), (25 * k, 110 * k), (25 * k, 50 * k), (0, 50 * k)], fill=T3(GOLD))
save('sh_push', drawing(80, 110, push, 10, rough=1))
MAC, MAC_R = (120, 84, 62), (180, 60, 64)
for kind, col, c2, nm in [('man', MAC, GOLD, 'i_man'), ('man', MAC_R, RED, 'i_man_r'), ('woman', (40, 96, 170), (245, 200, 80), 'i_wom'), ('woman', RED, (150, 40, 48), 'i_wom_r')]:
    save(nm, figure(SKIN_D, col, c2, kind=kind, h=150))
save('fig_man', figure(SKIN_D, MAC, GOLD, 'man', h=440))
save('fig_woman', figure(SKIN_D, (40, 96, 170), (245, 200, 80), kind='woman', h=430))
def shaker(d, k):
    d.rounded_rectangle([20 * k, 0, 160 * k, 60 * k], radius=14 * k, fill=(170, 170, 176)); d.rounded_rectangle([0, 50 * k, 180 * k, 300 * k], radius=24 * k, fill=(240, 244, 248))
    d.rectangle([10 * k, 200 * k, 170 * k, 290 * k], fill=(255, 255, 255)); [d.ellipse([(50 + 30 * i) * k, 20 * k, (60 + 30 * i) * k, 30 * k], fill=(60, 60, 66)) for i in range(4)]
    d.text((90 * k, 140 * k), 'MILIX', font=MONT(34 * k), fill=T3(INK), anchor='mm')
save('sh_salt', drawing(180, 300, shaker, 11))
def bottle(d, k):
    d.rounded_rectangle([60 * k, 0, 200 * k, 50 * k], radius=8 * k, fill=(240, 240, 240)); d.rounded_rectangle([0, 40 * k, 260 * k, 400 * k], radius=40 * k, fill=(176, 106, 40))
    d.rectangle([0, 150 * k, 260 * k, 300 * k], fill=(255, 253, 248)); d.rectangle([110 * k, 180 * k, 150 * k, 270 * k], fill=T3(BLUE)); d.rectangle([85 * k, 205 * k, 175 * k, 245 * k], fill=T3(BLUE))
save('sh_bottle', drawing(260, 400, bottle, 12))
save('sh_capsule', drawing(150, 70, lambda d, k: (d.rounded_rectangle([0, 0, 150 * k, 70 * k], radius=35 * k, fill=(255, 255, 255)), d.rounded_rectangle([0, 0, 75 * k, 70 * k], radius=35 * k, fill=T3(BLUE))), 13))
def tick(d, k): d.line([(10 * k, 90 * k), (70 * k, 150 * k), (190 * k, 20 * k)], fill=T3(BLUE), width=40 * k, joint='curve')
save('sh_tick', drawing(200, 170, tick, 14, rough=1))
json.dump(MAN, open(os.path.join(OUT, 'manifest.json'), 'w'))
open(os.path.join(OUT, 'manifest.js'), 'w').write('window.PIECES = ' + json.dumps(MAN) + ';\n')
print(len(MAN), 'pieces')
