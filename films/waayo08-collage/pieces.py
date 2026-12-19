"""Bakes every paper piece of the "Fahaan collage" film as a transparent PNG in pieces/ (shadows are added by the page).
Grammar (from the owner's picks): clean paper with a dot grid, titles on one blue paper strip in white Montserrat 900,
typed Courier slips, colour photos cut out with a crisp white margin, real satellite maps (Sentinel-2 cloudless), bold number stickers, tape."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, 'src'))
import collage_lib as C

BLUE, RED, GOLD, INK = np.array([65, 137, 221.]), np.array([214, 64, 69.]), np.array([255, 210, 63.]), np.array([24, 24, 28.])
C.PAPER = np.array([245, 241, 233.]); C.PAPER_HI = np.array([255, 253, 248.]); C.INK = INK
OUT = os.path.join(HERE, 'pieces'); os.makedirs(OUT, exist_ok=True)
MAN = {}

def F(n, s, wgt=None):
    f = ImageFont.truetype(os.path.join(HERE, 'fonts', n), s)
    if wgt:
        try: f.set_variation_by_axes([wgt])
        except Exception: pass
    return f
MONT = lambda s, w=900: F('Montserrat.ttf', s, w)
TYPE = lambda s=40: F('CourierPrime-Regular.ttf', s)
src = lambda n: np.asarray(Image.open(os.path.join(HERE, 'src', n)).convert('RGB'), float)

def save(name, rgba):
    a = np.clip(rgba, 0, 255).copy(); a[..., 3] = np.clip(rgba[..., 3], 0, 1) * 255
    Image.fromarray(a.astype(np.uint8), 'RGBA').save(os.path.join(OUT, name + '.png'), optimize=False, compress_level=3)
    MAN[name] = [int(a.shape[1]), int(a.shape[0])]; print(name, a.shape[1], a.shape[0])

def card(w, h, colour, seed, torn=True, rough=1.3):
    m = np.zeros((h + 16, w + 16), bool); m[8:-8, 8:-8] = True
    if torn: b, fr = C.torn(m, rough=rough, seed=seed, amp=.25); a = np.maximum(b, fr)
    else: a = m.astype(float)
    return Image.new('RGB', (w + 16, h + 16), tuple(int(c) for c in colour)), a

def text_piece(text, font, pad, colour, ink, seed, torn=True, track=0, maxw=None):
    while maxw and font.getlength(text) + track * (len(text) - 1) + pad[0] * 2 > maxw:
        font = font.font_variant(size=font.size - 4)
        try: font.set_variation_by_axes([900])
        except Exception: pass
    asc, desc = font.getmetrics(); tw = font.getlength(text) + track * (len(text) - 1)
    im, a = card(int(tw + pad[0] * 2), int(asc + desc + pad[1] * 2), colour, seed, torn)
    d = ImageDraw.Draw(im); x = 8 + pad[0]
    for ch in text: d.text((x, 8 + pad[1]), ch, font=font, fill=tuple(int(c) for c in ink)); x += font.getlength(ch) + track
    return np.dstack([np.asarray(im, float), a])

title = lambda text, seed: text_piece(text, MONT(124), (36, 12), BLUE, (255, 255, 255), seed, track=4, maxw=960)
slip = lambda text, seed, size=40: text_piece(text, TYPE(size), (22, 12), C.PAPER_HI, INK, seed)
src_slip = lambda text, seed: text_piece(text, TYPE(30), (16, 8), C.PAPER_HI, INK, seed)

def sticker(big, small, colour=BLUE, ink=(255, 255, 255), seed=0):
    a = text_piece(big, MONT(112), (34, 4), colour, ink, seed, torn=False)
    b = text_piece(small, MONT(36, 800), (16, 6), INK, (255, 255, 255), seed, torn=False)
    w = max(a.shape[1], b.shape[1]); out = np.zeros((a.shape[0] + b.shape[0] - 22, w, 4))
    out[:a.shape[0], :a.shape[1]] = a; seg = out[a.shape[0] - 22:, :b.shape[1]]
    out[a.shape[0] - 22:, :b.shape[1]] = np.where(b[..., 3:] > 0, b, seg)
    return out

def tape(w=160, h=42, colour=GOLD, seed=0):
    m = np.zeros((h + 16, w + 16), bool); m[8:-8, 8:-8] = True; b, _ = C.torn(m, rough=1.5, seed=seed, amp=.5)
    col = np.ones(m.shape + (3,)) * colour; col *= (1 + .05 * C.fbm(*m.shape, seed=seed))[..., None]
    return np.dstack([col, b * .92])

def scissor_mask(h, w, jit=10, seed=0, n=5):
    r = np.random.default_rng(seed); pts = []
    for (x0, y0, x1, y1) in ((0, 0, w, 0), (w, 0, w, h), (w, h, 0, h), (0, h, 0, 0)):
        for k in range(n): u = k / n; pts.append((x0 + (x1 - x0) * u + r.uniform(-jit, jit), y0 + (y1 - y0) * u + r.uniform(-jit, jit)))
    return C.poly_mask(h, w, [(min(w - 1, max(0, x)), min(h - 1, max(0, y))) for x, y in pts]) > .5

def colour_cut(img, w, mask_fn=None, margin=9, seed=0, sat=1.08):
    """A colour photo cut out with scissors, crisp white paper margin (the modern part of the hybrid)."""
    h = int(img.shape[0] * w / img.shape[1]); im = np.asarray(Image.fromarray(img.astype(np.uint8)).resize((w, h), Image.LANCZOS), float)
    gr = im.mean(2, keepdims=True); im = np.clip(gr + (im - gr) * sat, 0, 255)
    P = margin + 8; H2, W2 = h + 2 * P, w + 2 * P
    m = np.zeros((H2, W2), bool); m[P:P + h, P:P + w] = (mask_fn(h, w) if mask_fn else scissor_mask(h, w, jit=4, seed=seed))
    dil = ndi.binary_dilation(m, iterations=margin)
    col = np.ones((H2, W2, 3)) * C.PAPER_HI; inner = np.zeros((H2, W2, 3)); inner[P:P + h, P:P + w] = im
    col = np.where(m[..., None], inner, col)
    return np.dstack([col, ndi.gaussian_filter(dil.astype(float), .7)])

def paper_shape(mask, colour, seed, rough=4, mottle=.04):
    """A flat torn coloured paper shape from a mask, cropped to its bounds."""
    ys, xs = np.nonzero(mask); y0, y1, x0, x1 = ys.min() - 20, ys.max() + 20, xs.min() - 20, xs.max() + 20
    m = np.zeros((y1 - y0, x1 - x0), bool); m[ys - y0, xs - x0] = True
    b, fr = C.torn(m, rough=rough, seed=seed)
    col = np.ones(m.shape + (3,)) * colour; col *= (1 + mottle * C.fbm(*m.shape, seed=seed))[..., None]
    col = col * (1 - fr[..., None] * .8) + C.PAPER_HI * fr[..., None] * .8
    return np.dstack([col, np.maximum(b, fr)])

def disc(r, colour, seed):
    s = 2 * r + 60; yy, xx = np.mgrid[:s, :s]; return paper_shape(np.hypot(xx - s / 2, yy - s / 2) < r, colour, seed, rough=6)

def arrow_shape(L, colour, seed):  # a cut-paper wind arrow pointing west (left)
    h = 150; m = Image.new('L', (L + 40, h + 40), 0); d = ImageDraw.Draw(m)
    d.polygon([(20, 20 + h / 2), (20 + 110, 20), (20 + 110, 20 + h * .3), (20 + L, 20 + h * .3), (20 + L, 20 + h * .7), (20 + 110, 20 + h * .7), (20 + 110, 20 + h)], fill=255)
    return paper_shape(np.asarray(m) > 128, colour, seed, rough=2)

def cloud_shape(seed, s=1.0):
    r = np.random.default_rng(seed); W, H = int(330 * s), int(210 * s); m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    for cx, cy, rr in ((.3, .62, .26), (.5, .42, .34), (.72, .6, .25), (.5, .7, .25)):
        k = rr * H * r.uniform(.9, 1.1); d.ellipse([cx * W - k, cy * H - k, cx * W + k, cy * H + k], fill=255)
    return paper_shape(np.asarray(m) > 128, np.array([255, 255, 255.]), seed, rough=2, mottle=.02)

def bump(h, w, seed):  # a red paper hill for one El Niño on the timeline
    yy, xx = np.mgrid[:h + 10, :w]; m = (yy >= h * (1 - np.sin(np.pi * np.clip(xx / w, 0, 1)) ** 1.2)) & (yy < h + 2)
    return paper_shape(m, RED, seed, rough=1.5)

# ---------- the page (the desk) ----------
H_, W_ = 1920, 1080
cv = C.Canvas(H_, W_); cv.c *= (1 + .35 * (C.paper_texture(H_, W_, seed=3) - 1))[..., None]
yy, xx = np.mgrid[:H_, :W_]; cv.over(np.array([190, 196, 210.]), (np.hypot((xx % 40) - 20, (yy % 40) - 20) < 1.6) * .8)
Image.fromarray(np.clip(cv.c, 0, 255).astype(np.uint8)).save(os.path.join(OUT, 'page.jpg'), quality=93); MAN['page'] = [W_, H_]

# ---------- titles (one blue strip, white capitals) and typed slips ----------
for i, (k, t) in enumerate({'t_elnino': 'EL NIÑO', 't_sano': '2–7 SANO KASTA', 't_wiilka': 'WIILKA YAR', 't_deyr': 'DEYR', 't_daad': 'DAADADKII 2023',
                             't_sannadkan': 'SANNADKAN', 't_lanina': 'LA NIÑA', 't_soomaaliya': 'SOOMAALIYA'}.items()):
    save(k, title(t, 10 + i))
for i, (k, t) in enumerate({'s_pacific': 'Badweynta Baasifigga', 's_years': 'El Niño · 1980–2025', 's_wiilka': 'Kalluumeysatada Koonfur Ameerika',
                             's_deyr': 'Badweynta Hindiya · Okt–Dis', 's_beled': 'Beledweyne · Nof 2023', 's_split': 'Koonfurta daad · Waqooyiga abaar',
                             's_lanina': 'Badweynta Baasifigga · 2025', 's_far': 'Bad fog · daad', 's_meaning': 'El Niño = "Wiilka yar"'}.items()):
    save(k, slip(t, 30 + i))
for i, (k, t) in enumerate({'x_natural': 'Khariidad · Natural Earth', 'x_noaa': 'Xog · NOAA · Nof 2023', 'x_oni': 'Xog · NOAA (ONI)',
                             'x_1748': 'Sawir · Juan & Ulloa, 1748', 'x_bristol': 'Xog · Univ. of Bristol', 'x_landsat': 'Sawir · NASA Landsat',
                             'x_fao': 'Saadaal · FAO · NRC', 'x_noaafao': 'Xog · NOAA · FAO', 'x_nasa': 'Sawir · NASA'}.items()):
    save(k, src_slip(t, 50 + i))
LAB = {'l_asia': 'AASIYA', 'l_america': 'AMERIKA', 'l_australia': 'AWSTARAALIYA', 'l_pacific': 'BADWEYNTA BAASIFIGGA', 'l_wind': 'DABAYLAHA',
       'l_warm': 'BIYO KULUL', 'l_warm2': 'BIYO KULUL', 'l_cool': 'BIYO QABOW', 'l_som': 'SOOMAALIYA', 'l_eth': 'ITOOBIYA', 'l_ken': 'KENYA',
       'l_indian': 'BADWEYNTA HINDIYA', 'l_steam': 'UUMI', 'l_rain': 'ROOB', 'l_okt': 'OKT', 'l_nof': 'NOF', 'l_dis': 'DIS', 'l_flood': 'DAAD',
       'l_drought': 'ABAAR', 'l_south': 'KOONFURTA', 'l_north': 'WAQOOYIGA', 'l_dry': 'ENGEGAN', 'l_y2023': '2023', 'l_elnino': 'EL NIÑO',
       'l_muq': 'Muqdisho', 'l_bel': 'Beledweyne', 'l_peru': 'PERU'}
for i, (k, t) in enumerate(LAB.items()): save(k, text_piece(t, F('CourierPrime-Bold.ttf', 42), (18, 8), C.PAPER_HI, INK, 70 + i))
for i, y in enumerate(['1980', '1990', '2000', '2010', '2020']):
    save('y_' + y, text_piece(y, TYPE(34), (10, 4), C.PAPER_HI, INK, 80 + i))

# ---------- stickers ----------
save('k_2c', sticker('+2°C', 'BIYO KULUL', RED, seed=1))
save('k_27', sticker('2–7', 'SANO', BLUE, seed=2))
save('k_912', sticker('9–12', 'BILOOD', RED, seed=3))
save('k_12m', sticker('1.2M', 'QOF BARAKACAY', BLUE, seed=4))
save('k_daad', sticker('DAAD', 'KOONFURTA', BLUE, seed=5))
save('k_abaar', sticker('ABAAR', 'WAQOOYIGA', GOLD, INK, seed=6))
save('k_dry', sticker('2025', 'DEYR ENGEGAN', GOLD, INK, seed=7))
for i, col in enumerate([GOLD, BLUE, GOLD, BLUE]): save(f'tape{i}', tape(170, 42, col, seed=90 + i))

# ---------- colour photos, cut ----------
circ = lambda h, w: np.hypot(*np.mgrid[:h, :w][::-1] - np.array([w / 2, h / 2])[:, None, None]) < min(h, w) * .47
save('p_earth', colour_cut(src('M2.jpg'), 400, circ, margin=10))
save('p_noaa', colour_cut(src('M3.jpg')[120:880, 80:1920], 700, seed=3))
save('p_flood', colour_cut(src('M6.jpg')[250:1550, 450:1750], 760, seed=11))
save('p_flood_s', colour_cut(src('M6.jpg')[250:1550, 450:1750], 380, seed=12))
# the 1748 raft engraving, cut round its outline, sails tinted gold
g4 = np.asarray(Image.open(os.path.join(HERE, 'src', 'M4.jpg')).convert('L'), float); inkm = g4 < 140
sil = ndi.binary_closing(inkm, iterations=9); sil = ndi.binary_fill_holes(sil); sil = ndi.binary_opening(sil, iterations=3)
lab, n = ndi.label(sil); sizes = ndi.sum(sil, lab, range(1, n + 1)); sil = lab == (1 + int(np.argmax(sizes))); sil = ndi.binary_fill_holes(ndi.binary_closing(sil, iterations=12)).astype(float)
yy4 = np.mgrid[:g4.shape[0], :g4.shape[1]][0]
save('p_raft', C.cutout(g4, sil, 860 / g4.shape[1], margin=6, seed=8, tint=GOLD, tint_mask=sil * (yy4 < g4.shape[0] * .62)))
# ---------- satellite maps (Sentinel-2 cloudless 2016 by EOX, CC BY 4.0), cut out like photos ----------
import math, re
SAT = json.load(open(os.path.join(HERE, 'src', 'sat.json')))
def merc(lon, lat, z): n = 256 * 2 ** z; return (lon + 180) / 360 * n, (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n
ANCH = {}
def sat_card(name, key, lon0, lon1, lat0, lat1, width, places, border=None, sat=1.12, gamma=.8):
    S = SAT[key]; im = Image.open(os.path.join(HERE, 'src', key + '.jpg')).convert('RGB'); z = S['z']
    to = lambda lo, la: (merc(lo, la, z)[0] - S['x0'], merc(lo, la, z)[1] - S['y0'])
    (x0, y0), (x1, y1) = to(lon0, lat1), to(lon1, lat0); im = im.crop((int(x0), int(y0), int(x1), int(y1)))
    k = width / im.width; im = im.resize((width, int(im.height * k)), Image.LANCZOS)
    if border:  # a thin white dashed border, like a web map
        big = im.resize((im.width * 2, im.height * 2)); d = ImageDraw.Draw(big)
        P = [((to(lo, la)[0] - x0) * k * 2, (to(lo, la)[1] - y0) * k * 2) for lo, la in border]; acc = 0
        for (ax, ay), (bx, by) in zip(P, P[1:]):
            seg = math.hypot(bx - ax, by - ay); n = max(1, int(seg / 4))
            for q in range(n):
                if int((acc + q * seg / n) / 22) % 2 == 0: d.line([(ax + (bx - ax) * q / n, ay + (by - ay) * q / n), (ax + (bx - ax) * (q + 1) / n, ay + (by - ay) * (q + 1) / n)], fill=(255, 255, 255), width=6)
            acc += seg
        im = big.resize(im.size, Image.LANCZOS)
    arr = 255 * (np.asarray(im, float) / 255) ** gamma
    pc = colour_cut(arr, width, seed=7, margin=10, sat=sat); pad = (pc.shape[1] - width) / 2
    ANCH[name] = {p: [round((to(lo, la)[0] - x0) * k + pad - pc.shape[1] / 2, 1), round((to(lo, la)[1] - y0) * k + pad - pc.shape[0] / 2, 1)] for p, (lo, la) in places.items()}
    save(name, pc)
som = json.loads(re.search(r'window.SOM = (\[.*\]);', open(os.path.join(HERE, 'src', 'geo.js')).read()).group(1))[0]
sat_card('p_horn', 'sat_horn', 39.0, 56.0, -2.5, 13.0, 900, {'som': (46.6, 6.6), 'eth': (41.6, 8.6), 'ken': (40.2, 0.6), 'indian': (52.5, 3.0), 'south': (43.0, 2.2),
         'north': (48.0, 9.8), 'muq': (45.34, 2.04), 'bel': (45.2, 4.74), 'sea': (51.5, 5.0)}, border=som)
sat_card('p_pacific', 'sat_pacific', 122, 286, -29, 29, 1000, {'asia': (128, 8), 'australia': (132, -20), 'america': (270, 15), 'peru': (282, -10),
         'west': (160, 0), 'mid': (205, 0), 'east': (255, 0)}, sat=1.1, gamma=.65)

# ---------- faceless figures in traditional Somali dress: a displaced family ----------
import math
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
# ---------- faceless figures in traditional Somali dress (slim) ----------
def _shade(c, f): return tuple(int(max(0, min(255, v * f))) for v in c)
def figure(skin, cloth, cloth2, kind='man', h=430, legs='straight'):
    """kind: 'man' (macawis, long shirt, koofiyad, shaal), 'woman' (dirac + garbasaar with fringe), 'covered' (jilbaab).
    cloth = main garment colour, cloth2 = accent (shaal / garbasaar / pattern). No faces."""
    u = h / 430; w = int(170 * u) + 4
    skin, cloth, cloth2 = T3(skin), T3(cloth), T3(cloth2)
    def fn(d, k):
        S = lambda *p: [v * u * k for v in p]
        cx = w / 2 / u
        if kind == 'man':
            # macawis: a plaid wrap from waist to ankle
            d.polygon(S(cx - 44, 228, cx + 44, 228, cx + 48, 404, cx - 48, 404), fill=cloth)
            for yy in range(240, 404, 22): d.line(S(cx - 47, yy, cx + 47, yy), fill=_shade(cloth, .72), width=int(5 * u * k))
            for xx in range(-40, 48, 18): d.line(S(cx + xx, 230, cx + xx * 1.06, 402), fill=_shade(cloth, 1.25), width=int(4 * u * k))
            d.rectangle(S(cx - 45, 226, cx + 45, 240), fill=_shade(cloth, .6))                       # the rolled waistband
            # long white shirt (shaati)
            d.polygon(S(cx - 40, 92, cx + 40, 92, cx + 46, 250, cx - 46, 250), fill=(246, 244, 236))
            d.line(S(cx, 96, cx, 150), fill=(205, 200, 190), width=int(3 * u * k))
            # sleeves and hands, close to the body
            for s_ in (-1, 1):
                d.polygon(S(cx + s_ * 38, 96, cx + s_ * 56, 104, cx + s_ * 58, 226, cx + s_ * 44, 226), fill=(236, 233, 224))
                d.ellipse(S(cx + s_ * 51 - 9, 222, cx + s_ * 51 + 9, 244), fill=skin)
            # shaal: a striped scarf over the right shoulder, falling to the waist
            d.polygon(S(cx - 30, 92, cx - 8, 92, cx + 26, 210, cx + 6, 214), fill=cloth2)
            for i in range(5): yy = 106 + i * 22; d.line(S(cx - 22 + i * 7.5, yy, cx - 4 + i * 7.5, yy + 4), fill=(255, 253, 248), width=int(4 * u * k))
            # neck, head, koofiyad (embroidered cap)
            d.rectangle(S(cx - 9, 72, cx + 9, 96), fill=skin)
            d.ellipse(S(cx - 25, 20, cx + 25, 82), fill=skin)
            d.chord(S(cx - 26, 12, cx + 26, 58), 180, 360, fill=(250, 250, 246)); d.rectangle(S(cx - 26, 33, cx + 26, 40), fill=(250, 250, 246))
            for i in range(5): d.ellipse(S(cx - 20 + i * 10 - 2.5, 26, cx - 20 + i * 10 + 2.5, 31), fill=cloth2)
            # legs and sandals
            if legs == 'bowed':
                d.polygon(S(cx - 46, 228, cx + 46, 228, cx + 48, 300, cx - 48, 300), fill=cloth)
                for s_ in (-1, 1):
                    pts = [(cx + s_ * (16 + 30 * math.sin(math.pi * t)), 300 + 104 * t) for t in np.linspace(0, 1, 12)]
                    d.line([(x * u * k, y * u * k) for x, y in pts], fill=skin, width=int(16 * u * k), joint='curve')
            d.rounded_rectangle(S(cx - 34, 402, cx - 6, 414), radius=4 * u * k, fill=(60, 44, 34)); d.rounded_rectangle(S(cx + 6, 402, cx + 34, 414), radius=4 * u * k, fill=(60, 44, 34))
        elif kind == 'woman':
            # dirac: a long flowing printed dress
            d.polygon(S(cx - 34, 100, cx + 34, 100, cx + 56, 410, cx - 56, 410), fill=cloth)
            r_ = np.random.default_rng(3)
            for _ in range(46):
                x0, y0 = r_.uniform(-60, 60), r_.uniform(140, 400)
                if abs(x0) < 30 + (y0 - 100) * .07: d.ellipse(S(cx + x0 - 4, y0 - 4, cx + x0 + 4, y0 + 4), fill=_shade(cloth2, 1.0) if _ % 2 else (255, 253, 248))
            # hands
            for s_ in (-1, 1): d.ellipse(S(cx + s_ * 44 - 9, 230, cx + s_ * 44 + 9, 252), fill=skin)
            # garbasaar: a shawl over the head and shoulders, falling to the hips, with a fringe
            d.polygon(S(cx - 46, 70, cx + 46, 70, cx + 62, 250, cx + 30, 262, cx - 30, 262, cx - 62, 250), fill=cloth2)
            d.ellipse(S(cx - 34, 8, cx + 34, 104), fill=cloth2)
            for i in range(13): x0 = cx - 60 + i * 10; d.line(S(x0, 252 + (6 if 3 < i < 9 else 0), x0, 270 + (6 if 3 < i < 9 else 0)), fill=_shade(cloth2, .7), width=int(3 * u * k))
            d.line(S(cx - 46, 120, cx + 50, 200), fill=_shade(cloth2, .8), width=int(4 * u * k))   # a fold
            d.ellipse(S(cx - 20, 30, cx + 20, 84), fill=skin)                                           # the face, no features
            d.rounded_rectangle(S(cx - 30, 404, cx - 6, 414), radius=4 * u * k, fill=(60, 44, 34)); d.rounded_rectangle(S(cx + 6, 404, cx + 30, 414), radius=4 * u * k, fill=(60, 44, 34))
        else:  # covered: a jilbaab from head to feet
            d.polygon(S(cx - 40, 60, cx + 40, 60, cx + 66, 412, cx - 66, 412), fill=cloth)
            d.ellipse(S(cx - 36, 8, cx + 36, 110), fill=cloth)
            d.line(S(cx - 20, 120, cx - 34, 400), fill=_shade(cloth, .8), width=int(4 * u * k)); d.line(S(cx + 22, 130, cx + 40, 400), fill=_shade(cloth, .8), width=int(4 * u * k))
            d.ellipse(S(cx - 20, 30, cx + 20, 84), fill=skin)
            d.polygon(S(cx - 66, 412, cx + 66, 412, cx + 62, 400, cx - 62, 400), fill=cloth2)
    return drawing(w, int(h * 418 / 430) + 2, fn, seed=len(kind) + int(skin[0]))

save('fam_man', figure(SKIN_D, (120, 84, 62), GOLD, 'man', h=340))
save('fam_woman', figure(SKIN_D, (40, 96, 170), (245, 200, 80), 'woman', h=320))
save('fam_child', figure(SKIN_D, RED, GOLD, 'man', h=210))
def bundle(d, k):  # a cloth bundle carried on the head
    d.ellipse([0, 10 * k, 120 * k, 80 * k], fill=(214, 64, 69)); d.polygon([(50 * k, 0), (70 * k, 0), (78 * k, 22 * k), (42 * k, 22 * k)], fill=(170, 40, 48))
    for i in range(4): d.line([(14 * k + i * 28 * k, 30 * k), (26 * k + i * 28 * k, 66 * k)], fill=(255, 210, 63), width=5 * k)
save('fam_bundle', drawing(120, 80, bundle, 77, rough=1))
MAN['_anchors'] = ANCH

# ---------- paper shapes ----------
for i in range(3): save(f'sh_cloud{i}', cloud_shape(40 + i, 1 - .15 * i))
save('sh_strip', paper_shape(np.ones((150, 940), bool), C.PAPER_HI, 60, rough=1.5, mottle=.02))
for i, w in enumerate([86, 70, 64, 74, 60, 78, 66, 96]): save(f'sh_bump{i}', bump(int(w * .95), int(w * 1.5), 100 + i))
json.dump(MAN, open(os.path.join(OUT, 'manifest.json'), 'w'))
open(os.path.join(OUT, 'manifest.js'), 'w').write('window.PIECES = ' + json.dumps(MAN) + ';\n')
print(len(MAN), 'pieces')
