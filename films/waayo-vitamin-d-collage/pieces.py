"""Waayo? · Fiitamiin D in the Fahaan collage style: bakes every piece as a transparent PNG in pieces/.
Real images (sun, Earth, blood samples, the satellite world map) are cut out like photos; everything else is cut paper;
labels are white typed slips; titles one blue strip; numbers bold stickers. No faces on the paper figures."""
import math, json, os
from paperkit import *

def page():
    H_, W_ = 1920, 1080
    cv = C.Canvas(H_, W_); cv.c *= (1 + .35 * (C.paper_texture(H_, W_, seed=3) - 1))[..., None]
    yy, xx = np.mgrid[:H_, :W_]; cv.over(np.array([190, 196, 210.]), (np.hypot((xx % 40) - 20, (yy % 40) - 20) < 1.6) * .8)
    Image.fromarray(np.clip(cv.c, 0, 255).astype(np.uint8)).save(os.path.join(OUT, 'page.jpg'), quality=93); MAN['page'] = [W_, H_]
page()

def drawing(w, h, fn, seed, rough=1.6):
    """Cut paper from a flat drawing: fn(draw) paints colours on a transparent canvas at 2x; edges torn, paper mottled."""
    im = Image.new('RGBA', (w * 2, h * 2), (0, 0, 0, 0)); fn(ImageDraw.Draw(im), 2)
    im = im.resize((w, h), Image.LANCZOS); a = np.asarray(im, float); m = a[..., 3] > 128
    pad = 14; M = np.zeros((h + 2 * pad, w + 2 * pad), bool); M[pad:-pad, pad:-pad] = m
    body, fr = C.torn(M, rough=rough, seed=seed, amp=.3)
    col = np.ones(M.shape + (3,)) * C.PAPER_HI; col[pad:-pad, pad:-pad] = np.where(m[..., None], a[..., :3], C.PAPER_HI)
    col *= (1 + .035 * C.fbm(*M.shape, seed=seed))[..., None]
    col = col * (1 - fr[..., None] * .7) + C.PAPER_HI * fr[..., None] * .7
    return np.dstack([col, np.maximum(body, fr)])

T3 = lambda c: tuple(int(x) for x in c)
SKIN_L, SKIN_D = (205, 158, 118), (112, 72, 46)
def figure(skin, cloth, cloth2, kind='man', h=430, legs='straight'):
    w = int(h * .62)
    def fn(d, k):
        S = lambda *p: [v * k for v in p]
        cx = w / 2
        if kind == 'covered':  # a long jilbaab from head to feet; the face is an oval with no features
            d.polygon(S(cx - 70, h * .17, cx + 70, h * .17, cx + 120, h * .98, cx - 120, h * .98), fill=T3(cloth))
            d.ellipse(S(cx - 62, h * .02, cx + 62, h * .26), fill=T3(cloth))
            d.ellipse(S(cx - 34, h * .06, cx + 34, h * .2), fill=T3(skin))
            d.polygon(S(cx - 120, h * .98, cx + 120, h * .98, cx + 112, h * .93, cx - 112, h * .93), fill=T3(cloth2))
            return
        hd = h * .13
        d.ellipse(S(cx - hd * .5, h * .02, cx + hd * .5, h * .02 + hd * 1.1), fill=T3(skin))           # head, no face
        d.rounded_rectangle(S(cx - 62, h * .17, cx + 62, h * .56), radius=26 * k, fill=T3(cloth))       # shirt
        d.rounded_rectangle(S(cx - 86, h * .19, cx - 60, h * .5), radius=12 * k, fill=T3(cloth))        # arms
        d.rounded_rectangle(S(cx + 60, h * .19, cx + 86, h * .5), radius=12 * k, fill=T3(cloth))
        d.ellipse(S(cx - 88, h * .48, cx - 60, h * .55), fill=T3(skin)); d.ellipse(S(cx + 60, h * .48, cx + 88, h * .55), fill=T3(skin))
        if legs == 'bowed':  # rickets: legs curving outward
            for s in (-1, 1):
                pts = [(cx + s * (22 + 40 * math.sin(math.pi * u)), h * (.55 + .4 * u)) for u in np.linspace(0, 1, 14)]
                d.line([(x * k, y * k) for x, y in pts], fill=T3(cloth2), width=int(30 * k), joint='curve')
        else:
            d.polygon(S(cx - 60, h * .54, cx + 60, h * .54, cx + 64, h * .96, cx - 64, h * .96), fill=T3(cloth2))  # macawis
        d.rounded_rectangle(S(cx - 50, h * .95, cx - 8, h * .99), radius=6 * k, fill=(40, 34, 30)); d.rounded_rectangle(S(cx + 8, h * .95, cx + 50, h * .99), radius=6 * k, fill=(40, 34, 30))
    return drawing(w, h, fn, seed=len(kind) + int(skin[0]))

# ---------- titles, slips, sources, labels ----------
TITLES = {'t_vitd': 'FIITAMIIN D', 't_qurbaha': 'QURBAHA', 't_maqaar': 'MAQAARKA', 't_madow': 'MAQAAR MADOW', 't_daciif': 'QORRAX DACIIF',
          't_dhar': 'DHAR & GUDAHA', 't_calaamad': 'CALAAMADAHA', 't_xal': 'BAARITAAN', 't_talo': 'TALO CAAFIMAAD MAAHA'}
for i, (k, t) in enumerate(TITLES.items()): save(k, title(t, 10 + i))
SLIPS = {'s_hook': 'Qorrax badan · Soomaaliya', 's_q': 'Soomaalida qurbaha ku nool', 's_skin': 'Qorraxda · maqaarka · Fiitamiin D',
         's_madow': 'Isla qaddarka Fiitamiin D', 's_daciif': 'UK · Noorweey · Kanada', 's_dhar': 'Qorrax yar ayaa maqaarka gaarta',
         's_calaamad': 'Yaraanta Fiitamiin D', 's_xal': 'Dhiigga · Kiniinnada Fiitamiin D', 's_talo': 'La tasho dhakhtarkaaga'}
for i, (k, t) in enumerate(SLIPS.items()): save(k, slip(t, 30 + i))
SRC = {'x_sdo': 'Sawir · NASA SDO', 'x_apollo': 'Sawir · NASA Apollo 17', 'x_eox': 'Khariidad · EOX Sentinel-2', 'x_nhs': 'Xog · NHS',
       'x_nih': 'Xog · NIH', 'x_blood': 'Sawir · GrahamColm, CC BY-SA'}
for i, (k, t) in enumerate(SRC.items()): save(k, src_slip(t, 50 + i))
LAB = {'l_som': 'SOOMAALIYA', 'l_uk': 'UK', 'l_no': 'NOORWEEY', 'l_ca': 'KANADA', 'l_50': '50°N', 'l_skin': 'MAQAARKA', 'l_sun': 'QORRAX',
       'l_d': 'FIITAMIIN D', 'l_bone': 'LAFAHA', 'l_muscle': 'MURQAHA', 'l_fast': 'WAQTI YAR', 'l_slow': 'WAQTI DHEER', 'l_cloth': 'DHARKA',
       'l_in': 'GUDAHA', 'l_tired': 'DAAL', 'l_pain': 'XANUUN', 'l_soft': 'LAFO JILICSAN', 'l_blood': 'BAARITAANKA DHIIGGA',
       'l_pills': 'KINIINNADA D', 'l_winter': 'XILLIGA QABOWGA', 'l_doc': 'DHAKHTARKAAGA', 'l_abroad': 'QURBAHA'}
for i, (k, t) in enumerate(LAB.items()): save(k, text_piece(t, F('CourierPrime-Bold.ttf', 42), (18, 8), C.PAPER_HI, INK, 70 + i))

# ---------- stickers ----------
save('k_q', sticker('D ?', 'YARAAN', RED, seed=1))
save('k_oktmar', sticker('OKT–MAR', 'QORRAX DACIIF', BLUE, seed=2))
save('k_more', sticker('+', 'QORRAX BADAN', GOLD, INK, seed=3))
for i, col in enumerate([GOLD, BLUE, GOLD, BLUE]): save(f'tape{i}', tape(170, 42, col, seed=90 + i))

# ---------- real images, cut ----------
circ = lambda h, w: np.hypot(*np.mgrid[:h, :w][::-1] - np.array([w / 2, h / 2])[:, None, None]) < min(h, w) * .47
save('p_earth', colour_cut(src('M2.jpg'), 560, circ, margin=10))
save('p_sun', colour_cut(src('sun.jpg'), 420, circ, margin=10))
save('p_sun_s', colour_cut(src('sun.jpg'), 230, circ, margin=8))
save('p_blood', colour_cut(src('blood.jpg')[60:1200, :], 560, seed=5))
sat_card('p_world', 'sat_world', -135, 58, -4, 70, 1000, {'som': (46, 6), 'uk': (-2, 53), 'no': (9, 61), 'ca': (-100, 57), 'lat50': (-120, 50)}, sat=1.1, gamma=.7)
MAN['_anchors'] = ANCH
# the 50°N line, a white dashed strip across the map
lw = 1000; m = np.zeros((10, lw), bool); m[:, :] = (np.arange(lw) // 26 % 2 == 0)[None, :]
save('sh_lat', np.dstack([np.ones((10, lw, 3)) * 255, m.astype(float) * .95]))

# ---------- cut paper ----------
BLUE2, CREAM, BROWN = (40, 96, 170), (236, 226, 208), (150, 96, 60)
save('fig_light', figure(SKIN_L, BLUE, (60, 60, 70)))
save('fig_dark', figure(SKIN_D, BLUE, (60, 60, 70)))
save('fig_covered', figure(SKIN_D, BLUE2, (30, 70, 130), kind='covered'))
save('fig_child', figure(SKIN_D, RED, (60, 60, 70), h=300, legs='bowed'))
save('fig_som1', figure(SKIN_D, RED, (60, 60, 70), h=300)); save('fig_som2', figure(SKIN_D, GOLD, (60, 60, 70), h=330)); save('fig_som3', figure(SKIN_D, BLUE2, (30, 70, 130), kind='covered', h=320))
def skin_block(d, k):
    W2, H2 = 860, 300
    d.rectangle([0, 0, W2 * k, 70 * k], fill=(214, 168, 128)); d.rectangle([0, 70 * k, W2 * k, 190 * k], fill=(226, 146, 140)); d.rectangle([0, 190 * k, W2 * k, H2 * k], fill=(246, 222, 150))
    for x in range(40, W2, 110): d.line([(x * k, 70 * k), ((x + 30) * k, 190 * k)], fill=(200, 110, 110), width=4 * k)
save('sh_skin', drawing(860, 300, skin_block, 3, rough=1.2))
save('sh_ray', drawing(48, 330, lambda d, k: d.polygon([(10 * k, 0), (44 * k, 0), (38 * k, 330 * k), (4 * k, 330 * k)], fill=T3(GOLD)), 4))
def ddisc(d, k): d.ellipse([0, 0, 120 * k, 120 * k], fill=T3(GOLD)); d.text((60 * k, 64 * k), 'D', font=MONT(76 * k), fill=T3(INK), anchor='mm')
save('sh_d', drawing(120, 120, ddisc, 5))
def bone(d, k, crack=False):
    c = (250, 246, 236); o = (60, 52, 46)
    for (x, y) in ((40, 40), (40, 110), (460, 40), (460, 110)): d.ellipse([(x - 40) * k, (y - 40) * k, (x + 40) * k, (y + 40) * k], fill=o)
    d.rectangle([40 * k, 44 * k, 460 * k, 106 * k], fill=o)
    for (x, y) in ((40, 40), (40, 110), (460, 40), (460, 110)): d.ellipse([(x - 34) * k, (y - 34) * k, (x + 34) * k, (y + 34) * k], fill=c)
    d.rectangle([40 * k, 50 * k, 460 * k, 100 * k], fill=c)
    if crack: d.line([(230 * k, 48 * k), (250 * k, 70 * k), (232 * k, 84 * k), (256 * k, 104 * k)], fill=T3(RED), width=8 * k)
save('sh_bone', drawing(500, 150, bone, 6)); save('sh_bone_x', drawing(500, 150, lambda d, k: bone(d, k, True), 7))
def muscle(d, k): d.ellipse([0, 10 * k, 420 * k, 150 * k], fill=(196, 72, 78)); [d.line([((60 + i * 50) * k, 30 * k), ((40 + i * 50) * k, 130 * k)], fill=(160, 50, 56), width=5 * k) for i in range(7)]
save('sh_muscle', drawing(420, 160, muscle, 8))
def battery(d, k):
    d.rounded_rectangle([0, 0, 300 * k, 150 * k], radius=18 * k, fill=(40, 40, 46)); d.rectangle([300 * k, 45 * k, 330 * k, 105 * k], fill=(40, 40, 46))
    d.rounded_rectangle([14 * k, 14 * k, 286 * k, 136 * k], radius=10 * k, fill=CREAM); d.rectangle([24 * k, 24 * k, 80 * k, 126 * k], fill=T3(RED))
save('sh_battery', drawing(330, 150, battery, 9))
def house(d, k):
    d.polygon([(0, 200 * k), (260 * k, 0), (520 * k, 200 * k)], fill=T3(RED)); d.rectangle([40 * k, 190 * k, 480 * k, 520 * k], fill=CREAM)
    d.rectangle([90 * k, 260 * k, 200 * k, 360 * k], fill=(120, 170, 220)); d.rectangle([320 * k, 300 * k, 420 * k, 520 * k], fill=BROWN)
save('sh_house', drawing(520, 520, house, 10))
def bottle(d, k):
    d.rounded_rectangle([60 * k, 0, 200 * k, 50 * k], radius=8 * k, fill=(240, 240, 240)); d.rounded_rectangle([0, 40 * k, 260 * k, 400 * k], radius=40 * k, fill=(176, 106, 40))
    d.rectangle([0, 150 * k, 260 * k, 300 * k], fill=(255, 253, 248)); d.text((130 * k, 228 * k), 'D', font=MONT(110 * k), fill=T3(BLUE), anchor='mm')
save('sh_bottle', drawing(260, 400, bottle, 11))
save('sh_capsule', drawing(150, 70, lambda d, k: (d.rounded_rectangle([0, 0, 150 * k, 70 * k], radius=35 * k, fill=T3(GOLD)), d.rectangle([75 * k, 0, 76 * k, 70 * k], fill=(220, 170, 40))), 12))
def flake(d, k):
    c = (255, 255, 255)
    for a in range(6):
        t = a * math.pi / 3; x, y = 80 + 76 * math.cos(t), 80 + 76 * math.sin(t); d.line([(80 * k, 80 * k), (x * k, y * k)], fill=(120, 160, 210), width=34 * k)
        d.line([(80 * k, 80 * k), (x * k, y * k)], fill=c, width=22 * k)
save('sh_flake', drawing(160, 160, flake, 13, rough=1))
def tick(d, k): d.line([(10 * k, 90 * k), (70 * k, 150 * k), (190 * k, 20 * k)], fill=T3(BLUE), width=40 * k, joint='curve')
save('sh_tick', drawing(200, 170, tick, 14, rough=1))
def cloudg(seed, s=1.0, col=(176, 184, 196)):
    r = np.random.default_rng(seed); W, H = int(330 * s), int(210 * s); m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    for cx, cy, rr in ((.3, .62, .26), (.5, .42, .34), (.72, .6, .25), (.5, .7, .25)):
        k = rr * H * r.uniform(.9, 1.1); d.ellipse([cx * W - k, cy * H - k, cx * W + k, cy * H + k], fill=255)
    return paper_shape(np.asarray(m) > 128, np.array(col, float), seed, rough=2, mottle=.03)
for i in range(3): save(f'sh_cloud{i}', cloudg(40 + i, 1 - .12 * i))
def meter(d, k):  # an empty "D" meter: a cream capsule with an ink outline (the fill is drawn by the page)
    d.rounded_rectangle([0, 0, 120 * k, 400 * k], radius=60 * k, fill=(40, 40, 46)); d.rounded_rectangle([10 * k, 10 * k, 110 * k, 390 * k], radius=50 * k, fill=CREAM)
save('sh_meter', drawing(120, 400, meter, 15, rough=1))
json.dump(MAN, open(os.path.join(OUT, 'manifest.json'), 'w'))
open(os.path.join(OUT, 'manifest.js'), 'w').write('window.PIECES = ' + json.dumps(MAN) + ';\n')
print(len(MAN), 'pieces')
