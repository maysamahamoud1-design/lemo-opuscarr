"""Sample frames for the owner: "Fahaan collage" = the engraving collage (cut-outs, ransom letters, typed paper slips)
+ the copperplate map with hand washes, made modern: colour photos, clean paper with a dot grid, crisp scissor cuts,
bold sticker tags, tape and a marker arrow. Two 1080x1920 frames: the Pacific (A) and Somalia (B)."""
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage as ndi
import collage_lib as C

H_, W_ = 1920, 1080
HERE = os.path.dirname(os.path.abspath(__file__))
F = lambda n, s: ImageFont.truetype(os.path.join(HERE, 'fonts', n), s)
BLUE, RED, GOLD, INK = np.array([65, 137, 221.]), np.array([214, 64, 69.]), np.array([255, 210, 63.]), np.array([24, 24, 28.])
C.PAPER = np.array([245, 241, 233.]); C.PAPER_HI = np.array([255, 253, 248.]); C.INK = INK
rgb = lambda n: np.asarray(Image.open(os.path.join(HERE, n)).convert('RGB'), float)
R = np.random.default_rng(5)

def page():
    cv = C.Canvas(H_, W_)
    cv.c *= (1 + .35 * (C.paper_texture(H_, W_, seed=3) - 1))[..., None]          # clean modern paper, faint texture
    yy, xx = np.mgrid[:H_, :W_]; dots = (np.hypot((xx % 40) - 20, (yy % 40) - 20) < 1.6).astype(float)
    cv.over(np.array([190, 196, 210.]), dots * .8)                               # dot grid
    return cv

def scissor_mask(h, w, jit=10, seed=0, n=5):
    """Crisp scissor cut: a polygon with a few straight cuts, slightly off square."""
    r = np.random.default_rng(seed); pts = []
    for (x, y) in [(0, 0), (w, 0), (w, h), (0, h)]:
        pts.append((x + r.uniform(-jit, jit) + (jit if x == 0 else -jit), y + r.uniform(-jit, jit) + (jit if y == 0 else -jit)))
    return C.poly_mask(h, w, pts) > .5

def colour_cut(img, w, mask_fn=None, margin=9, seed=0, sat=1.08):
    """A full-colour photo cut out with a crisp white margin (modern sticker-like cut)."""
    s = w / img.shape[1]; im = np.asarray(Image.fromarray(img.astype(np.uint8)).resize((w, int(img.shape[0] * s)), Image.LANCZOS), float)
    g = im.mean(2, keepdims=True); im = np.clip(g + (im - g) * sat, 0, 255)
    h = im.shape[0]; m = mask_fn(h, w) if mask_fn else scissor_mask(h, w, seed=seed)
    P = margin + 6; big = np.zeros((h + 2 * P, w + 2 * P), bool); big[P:-P, P:-P] = m
    dil = ndi.binary_dilation(big, iterations=margin)
    col = np.ones(big.shape + (3,)) * C.PAPER_HI; col[P:-P, P:-P][m] = im[m]
    a = ndi.gaussian_filter(dil.astype(float), .7)
    return np.dstack([col, a])

def slip(text, font, pad=(18, 10), card=C.PAPER_HI, ink=(24, 24, 28), seed=0, torn=True):
    tw, th = font.getbbox(text)[2], font.getbbox('Ag')[3]
    w, h = int(tw + pad[0] * 2), int(th + pad[1] * 2 + 4)
    m = np.zeros((h + 16, w + 16), bool); m[8:-8, 8:-8] = True
    if torn: body, fr = C.torn(m, rough=1.2, seed=seed, amp=.25); a = np.maximum(body, fr)
    else: a = m.astype(float)
    im = Image.new('RGB', (w + 16, h + 16), tuple(int(c) for c in card)); ImageDraw.Draw(im).text((8 + pad[0], 8 + pad[1]), text, font=font, fill=ink)
    return np.dstack([np.asarray(im, float), a])

def sticker(big, small, colour=BLUE, seed=0):
    """A modern bold tag: a big number on a crisp colour card with a small label slip under it."""
    fb, fs = F('Montserrat.ttf', 110), F('Montserrat.ttf', 34)
    for f, wgt in ((fb, 900), (fs, 800)):
        try: f.set_variation_by_axes([wgt])
        except Exception: pass
    a = slip(big, fb, pad=(34, 8), card=colour, ink=(255, 255, 255), torn=False)
    b = slip(small, fs, pad=(16, 8), card=INK, ink=(255, 255, 255), torn=False)
    w = max(a.shape[1], b.shape[1]); out = np.zeros((a.shape[0] + b.shape[0] - 22, w, 4))
    out[:a.shape[0], :a.shape[1]] = a; out[a.shape[0] - 22:, :b.shape[1]] = np.where(b[..., 3:] > 0, b, out[a.shape[0] - 22:, :b.shape[1]])
    return out

def tape(w=150, h=44, colour=GOLD, seed=0):
    m = np.zeros((h + 16, w + 16), bool); m[8:-8, 8:-8] = True
    body, _ = C.torn(m, rough=1.5, seed=seed, amp=.5)
    col = np.ones(m.shape + (3,)) * colour; col *= (1 + .05 * C.fbm(*m.shape, seed=seed))[..., None]
    return np.dstack([col, body * .92])

def ransom(cv, word, x, y, seed=12, size=1.0):
    fonts = [('AbrilFatface-Regular.ttf', 118), ('Montserrat.ttf', 104), ('IMFeENsc28P.ttf', 128), ('AlfaSlabOne-Regular.ttf', 100), ('CourierPrime-Bold.ttf', 112)]
    papers = [(C.PAPER_HI, (24, 24, 28)), (BLUE, (255, 255, 255)), (INK, (255, 253, 248)), (RED, (255, 255, 255)), (GOLD, (24, 24, 28)), (C.PAPER_HI, (214, 64, 69))]
    r = np.random.default_rng(seed)
    for i, ch in enumerate(word):
        if ch == ' ': x += 46; continue
        fn, sz = fonts[i % len(fonts)]; card, inkc = papers[i % len(papers)]; f = F(fn, int(sz * size))
        if fn == 'Montserrat.ttf':
            try: f.set_variation_by_axes([900])
            except Exception: pass
        s = slip(ch, f, pad=(14, 6), card=card, ink=inkc, seed=seed + i)
        C.place(cv, s, x + s.shape[1] / 2, y + r.uniform(-12, 12), deg=r.uniform(-6, 6), shadow=.3, sblur=4, sd=(4, 6))
        x += s.shape[1] - 4

def title(cv, word, x, y, seed=2):
    """The chosen title: one blue paper strip, white Montserrat 900 capitals (x = left edge, y = centre)."""
    f = F('Montserrat.ttf', 124)
    try: f.set_variation_by_axes([900])
    except Exception: pass
    track, pad = 4, (36, 12); asc, desc = f.getmetrics()
    w, h = int(f.getbbox(word)[2] + track * (len(word) - 1) + pad[0] * 2), int(asc + desc + pad[1] * 2)
    m = np.zeros((h + 16, w + 16), bool); m[8:-8, 8:-8] = True; b, fr = C.torn(m, rough=1.3, seed=seed, amp=.25)
    im = Image.new('RGB', (w + 16, h + 16), tuple(int(c) for c in BLUE)); d = ImageDraw.Draw(im); xx = 8 + pad[0]
    for ch in word: d.text((xx, 8 + pad[1]), ch, font=f, fill=(255, 255, 255)); xx += f.getlength(ch) + track
    s = np.dstack([np.asarray(im, float), np.maximum(b, fr)])
    C.place(cv, s, x + s.shape[1] / 2, y, deg=-1, shadow=.35, sblur=4, sd=(5, 7))

def marker_arrow(img, pts, colour=(214, 64, 69), w=12, dash=None):
    d = ImageDraw.Draw(img); P = [tuple(p) for p in pts]
    for i in range(len(P) - 1):
        if dash and i % 2: continue
        d.line([P[i], P[i + 1]], fill=colour, width=w, joint='curve')
    (x1, y1), (x0, y0) = P[-1], P[-2]; a = math.atan2(y1 - y0, x1 - x0)
    for s in (-1, 1): d.line([P[-1], (x1 - 46 * math.cos(a + s * .5), y1 - 46 * math.sin(a + s * .5))], fill=colour, width=w)

def fahaan(out, words, hl, sec):
    """WAAYO tag + the owner's field-notes caption, unchanged."""
    d = ImageDraw.Draw(out); ft = F('Montserrat.ttf', 30)
    try: ft.set_variation_by_axes([800])
    except Exception: pass
    tw = d.textlength('WAAYO #08', font=ft) + 28; d.rectangle([W_ - 60 - tw, 96, W_ - 60, 144], fill=(65, 137, 221)); d.text((W_ - 74, 120), 'WAAYO #08', font=ft, fill='white', anchor='rm')
    fp = F('Playfair.ttf', 68)
    try: fp.set_variation_by_axes([800])
    except Exception: pass
    card = Image.new('RGBA', (980, 150), (244, 239, 226, 255)); cd = ImageDraw.Draw(card)
    cd.rectangle([0, 0, 10, 150], fill=(65, 137, 221)); cd.line([(44, 0), (44, 150)], fill=(214, 64, 69, 90), width=2); cd.text((27, 22), '§' + str(sec), font=F('CourierPrime-Regular.ttf', 20), fill=(17, 17, 17, 140), anchor='mm')
    tot = sum(cd.textlength(w, font=fp) for w in words) + 24 * (len(words) - 1); x = 490 - tot / 2 + 20
    for i, w in enumerate(words):
        wl = cd.textlength(w, font=fp)
        if i == hl: cd.rectangle([x - 6, 42, x + wl + 6, 110], fill=(255, 210, 63))
        cd.text((x, 76), w, font=fp, fill=(17, 17, 17), anchor='lm'); x += wl + 24
    sh = Image.new('RGBA', (1020, 190), (0, 0, 0, 0)); ImageDraw.Draw(sh).rectangle([20, 30, 1000, 180], fill=(0, 0, 0, 90))
    out.alpha_composite(sh.filter(ImageFilter.GaussianBlur(14)), (30, 1625)); out.alpha_composite(card.rotate(.7, expand=True, resample=Image.BICUBIC), (48, 1628))

def done(cv, name, words, hl, sec, arrow=None):
    out = Image.fromarray(np.clip(cv.c, 0, 255).astype(np.uint8)).convert('RGBA')
    if arrow: marker_arrow(out, arrow)
    fahaan(out, words, hl, sec); out.convert('RGB').save(os.path.join(HERE, name), quality=92); print(name)

# ---------- A: the Pacific ----------
cv = page()
C.flat_paper(cv, C.poly_mask(H_, W_, [(-40, 1010), (1120, 950), (1120, 1520), (-40, 1580)]), BLUE, seed=4, rough=5, mottle=.03)   # sea sheet
C.flat_paper(cv, C.ellipse_mask(H_, W_, 790, 700, 230, 230), RED, seed=6, rough=5, mottle=.03)                                   # the warm water
title(cv, 'EL NIÑO', 80, 290)
s = slip('Wiilka yar · Badweynta Baasifigga', F('CourierPrime-Regular.ttf', 40), seed=30); C.place(cv, s, 470, 435, deg=-1.5, shadow=.3)
# the Earth in colour, cut round
g2 = rgb('M2.jpg'); circ = lambda h, w: np.hypot(*np.mgrid[:h, :w][::-1] - np.array([w / 2, h / 2])[:, None, None]) < min(h, w) * .47
C.place(cv, colour_cut(g2, 340, circ, margin=10), 250, 690, deg=0, shadow=.35, sblur=8, sd=(10, 14))
# the raft engraving, cut out, sails hand-tinted in gold
g4 = np.asarray(Image.open(os.path.join(HERE, 'M4.jpg')).convert('L'), float); inkm = g4 < 140
sil = ndi.binary_closing(inkm, iterations=9); sil = ndi.binary_fill_holes(sil); sil = ndi.binary_opening(sil, iterations=3)
lab, n = ndi.label(sil); sizes = ndi.sum(sil, lab, range(1, n + 1)); sil = lab == (1 + int(np.argmax(sizes))); sil = ndi.binary_fill_holes(ndi.binary_closing(sil, iterations=12)).astype(float)
yy = np.mgrid[:g4.shape[0], :g4.shape[1]][0]; sails = sil * (yy < g4.shape[0] * .62)
raft = C.cutout(g4, sil, 640 / g4.shape[1], margin=6, seed=8, tint=GOLD, tint_mask=sails)
C.place(cv, raft, 560, 1000, deg=-3, shadow=.4, sblur=7, sd=(10, 14))
# the NOAA sea-temperature map in colour: the proof
g3 = rgb('M3.jpg')[120:880, 80:1920]
C.place(cv, colour_cut(g3, 620, seed=3), 640, 1385, deg=3, shadow=.38, sblur=8, sd=(10, 14))
C.place(cv, tape(160, 40, seed=2), 400, 1250, deg=-28, shadow=.12, sblur=2, sd=(2, 3))
C.place(cv, slip('NOAA · Nof 2023', F('CourierPrime-Regular.ttf', 30), seed=34), 820, 1525, deg=4, shadow=.3)
C.place(cv, sticker('+2°C', 'BIYO KULUL', RED), 230, 1420, deg=-4, shadow=.35)
done(cv, 'hybrid-A.jpg', ['Biyaha', 'kulul', 'ayaa', 'guura.'], 2, 2)

# ---------- B: Somalia ----------
cv = page()
title(cv, 'DEYR', 80, 290, seed=40)
C.place(cv, slip('Badweynta Hindiya · Okt–Dis', F('CourierPrime-Regular.ttf', 40), seed=41), 440, 430, deg=1.2, shadow=.3)
# the engraved map with its hand washes, cut out as one printed piece
em = rgb('engraved.jpg')[556:1465, 86:995]
C.place(cv, colour_cut(em, 760, seed=7, margin=10, sat=1.15), 560, 950, deg=-2.5, shadow=.4, sblur=9, sd=(12, 16))
C.place(cv, tape(170, 42, seed=5), 230, 560, deg=-35, shadow=.12, sblur=2, sd=(2, 3)); C.place(cv, tape(170, 42, colour=BLUE, seed=6), 900, 560, deg=30, shadow=.12, sblur=2, sd=(2, 3))
# the 2023 flood from space, in colour
g6 = rgb('M6.jpg')[250:1550, 450:1750]
C.place(cv, colour_cut(g6, 400, seed=11), 790, 1400, deg=5, shadow=.4, sblur=8, sd=(10, 14))
C.place(cv, slip('Beledweyne · Nof 2023', F('CourierPrime-Regular.ttf', 30), seed=42), 800, 1615 - 20, deg=-3, shadow=.3)
C.place(cv, sticker('1.2M', 'QOF BARAKACAY', BLUE), 250, 1440, deg=-3, shadow=.35)
done(cv, 'hybrid-B.jpg', ['Biyo', 'kulul,', 'roob', 'badan.'], 2, 4)
