"""Paper kit shared by the Fahaan collage films. Bakes of the "Fahaan collage" film as a transparent PNG in pieces/ (shadows are added by the page).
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
