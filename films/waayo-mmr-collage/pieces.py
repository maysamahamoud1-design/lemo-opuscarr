"""Waayo #07 · MMR iyo otisam in the Fahaan collage style: bakes every piece as a transparent PNG in pieces/."""
import math, json, os
from paperkit import *
page()
TITLES = {'t_mmr': 'MMR & OTISAM', 't_fear': 'CABSI', 't_claim': 'SHEEGASHO', 't_lie': 'BEEN', 't_dk': 'DENMARK', 't_mn': 'MINNESOTA', 't_truth': 'XAQIIQDA'}
for i, (k, t) in enumerate(TITLES.items()): save(k, title(t, 10 + i))
SLIPS = {'s_hook': '12 carruur · hal daraasad', 's_fear': 'Malaayiin waalid', 's_claim': 'London · 1998', 's_lie': 'La buriyay · 2010', 's_dk': '657,461 carruur',
         's_mn': 'Soomaalida Minnesota', 's_truth': 'Otisam · tallaal'}
for i, (k, t) in enumerate(SLIPS.items()): save(k, slip(t, 30 + i))
SRC = {'x_lancet': 'The Lancet · 1998 (la buriyay 2010)', 'x_bmj': 'Xog · BMJ 2011 · GMC 2010', 'x_hviid': 'Xog · Hviid et al., Annals of Int. Med. 2019',
       'x_mdh': 'Xog · Minnesota Dept. of Health', 'x_eox': 'Khariidad · EOX Sentinel-2', 'x_cdc': 'Xog · CDC · WHO'}
for i, (k, t) in enumerate(SRC.items()): save(k, src_slip(t, 50 + i))
LAB = {'l_fear': 'CABSI', 'l_autism': 'OTISAM?', 'l_fake': 'XOG BEEN AH', 'l_licence': 'SHATIGA LAGA QAADAY', 'l_vax': 'LA TALLAALAY', 'l_novax': 'LAMA TALLAALIN',
       'l_same': '= ISKU MID', 'l_2004': '2004: 92%', 'l_2017': '2017: 42%', 'l_out': 'JADEECO · 2017', 'l_support': 'TAAGEERO', 'l_mn': 'Minnesota', 'l_dr': 'DHAKHTAR INGIRIIS AH'}
for i, (k, t) in enumerate(LAB.items()): save(k, text_piece(t, F('CourierPrime-Bold.ttf', 40), (18, 8), C.PAPER_HI, INK, 70 + i))
save('k_12', sticker('12', 'CARRUUR', RED, seed=1))
save('k_q', sticker('?', 'WAAYO', RED, seed=2))
save('k_stamp', sticker('LA BURIYAY', 'RETRACTED', RED, seed=3))
save('k_657', sticker('657,000', 'CARRUUR', BLUE, seed=4))
save('k_none', sticker('XIRIIR', 'MA JIRO', BLUE, seed=5))
save('k_75', sticker('75', 'XAALADOOD · 2017', RED, seed=6))
save('k_cause', sticker('TALLAALKU', 'SABAB MA AHA', BLUE, seed=7))
for i, col in enumerate([GOLD, BLUE, GOLD, BLUE]): save(f'tape{i}', tape(170, 42, col, seed=90 + i))
sat_card('p_mn', 'sat_mn', -126, -66, 23, 50, 900, {'mn': (-94.5, 46.5)}, sat=1.1, gamma=.8)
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
save('sh_bar_b', drawing(120, 300, lambda d, k: d.rectangle([0, 120 * k, 120 * k, 300 * k], fill=B_), 40, rough=.6))
save('sh_bar_r', drawing(120, 300, lambda d, k: d.rectangle([0, 120 * k, 120 * k, 300 * k], fill=R_), 41, rough=.6))
def heart(d, k):
    d.ellipse([0, 0, 110 * k, 110 * k], fill=R_); d.ellipse([90 * k, 0, 200 * k, 110 * k], fill=R_); d.polygon([(6 * k, 74 * k), (194 * k, 74 * k), (100 * k, 190 * k)], fill=R_)
save('sh_heart', drawing(200, 190, heart, 42, rough=.8))
def link(d, k):  # two chain links pulled apart: no link
    d.rounded_rectangle([0, 20 * k, 150 * k, 100 * k], radius=40 * k, outline=K_, width=16 * k); d.rounded_rectangle([230 * k, 20 * k, 380 * k, 100 * k], radius=40 * k, outline=K_, width=16 * k)
    d.line([(175 * k, 0), (205 * k, 120 * k)], fill=R_, width=10 * k)
save('sh_link', drawing(380, 120, link, 43, rough=.8))
save('sh_slash', paper_shape(np.ones((16, 300), bool), RED, 31, rough=1, mottle=.01))
MAC, BLUE2 = (120, 84, 62), (40, 96, 170)
save('fig_man', figure(SKIN_D, MAC, GOLD, 'man', h=430)); save('fig_woman', figure(SKIN_D, BLUE2, (245, 200, 80), 'woman', h=410))
save('fig_child', figure(SKIN_D, RED, GOLD, 'man', h=260)); save('fig_doc', figure(SKIN_L, (240, 240, 244), (70, 80, 100), 'man', h=420))
save('i_man', figure(SKIN_D, MAC, GOLD, 'man', h=130)); save('i_wom', figure(SKIN_D, BLUE2, (245, 200, 80), 'woman', h=126))
save('i_kid', figure(SKIN_D, RED, GOLD, 'man', h=110)); save('i_kid2', figure(SKIN_D, BLUE2, GOLD, 'woman', h=106))
json.dump(MAN, open(os.path.join(OUT, 'manifest.json'), 'w'))
open(os.path.join(OUT, 'manifest.js'), 'w').write('window.PIECES = ' + json.dumps(MAN) + ';\n')
print(len(MAN), 'pieces')
