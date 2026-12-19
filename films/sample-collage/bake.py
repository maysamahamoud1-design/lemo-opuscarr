"""Sample frame for the owner: Waayo #08 (El Niño) as a Vintage Engraving Collage, 1080x1920.
Real public-domain prints cut out with a white margin, torn sheets in the Fahaan colours, ransom letters, a typed slip,
halftone clippings, and the Fahaan WAAYO tag and field-notes caption on top."""
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
import collage_lib as C

H_, W_ = 1920, 1080
HERE = os.path.dirname(os.path.abspath(__file__))
F = lambda n, s: ImageFont.truetype(os.path.join(HERE, 'fonts', n), s)
BLUE, RED, GOLD = np.array([65, 137, 221.]), np.array([214, 64, 69.]), np.array([255, 210, 63.])
C.PAPER = np.array([236, 223, 194.]); C.PAPER_HI = np.array([246, 238, 219.]); C.INK = np.array([34, 28, 23.])
gray = lambda n: np.asarray(Image.open(os.path.join(HERE, n)).convert('L'), float)

cv = C.Canvas(H_, W_)
cv.c *= C.paper_texture(H_, W_, seed=3)[..., None]

# torn colour sheets: sea (blue), the warm water (red disc), a gold strip of sky
sea = C.poly_mask(H_, W_, [(-40, 930), (1120, 860), (1120, 1560), (-40, 1620)])
C.flat_paper(cv, sea, BLUE * .92, seed=4, rough=6)
C.flat_paper(cv, C.poly_mask(H_, W_, [(-40, 820), (1120, 780), (1120, 850), (-40, 905)]), GOLD * .95, seed=5, rough=4)
C.flat_paper(cv, C.ellipse_mask(H_, W_, 720, 640, 250, 250), RED * .95, seed=6, rough=6)

def halftone(g, cell=7.0, ang=math.radians(45)):
    h, w = g.shape; yy, xx = np.mgrid[:h, :w].astype(float)
    u = (xx * math.cos(ang) + yy * math.sin(ang)) / cell; v = (-xx * math.sin(ang) + yy * math.cos(ang)) / cell
    d = np.hypot(u - np.round(u), v - np.round(v)); tone = 1 - g / 255.
    r = np.sqrt(np.clip(tone, 0, 1)) * .62
    return np.clip((r - d) * cell * .9 + .5, 0, 1)

def clipping(img_g, w, mask=None, seed=0, cell=6.0):
    """A halftone news clipping on newsprint: dots, torn edges."""
    s = w / img_g.shape[1]; g = np.asarray(Image.fromarray(img_g.astype(np.uint8)).resize((w, int(img_g.shape[0] * s)), Image.LANCZOS), float)
    ink = halftone(g, cell)
    m = np.ones_like(g, bool) if mask is None else mask
    m2 = np.zeros((g.shape[0] + 20, g.shape[1] + 20), bool); m2[10:-10, 10:-10] = m
    body, fr = C.torn(m2, rough=2.0, seed=seed, amp=.4)
    paper = np.ones(body.shape + (3,)) * np.array([226, 220, 204.])
    ink2 = np.zeros(body.shape); ink2[10:-10, 10:-10] = ink * m
    col = paper * (1 - ink2[..., None]) + C.INK * ink2[..., None]
    a = np.maximum(body, fr * .9)
    return np.dstack([col, a])

# 1. the Blue Marble as a round halftone clipping
g2 = gray('M2.jpg'); cy, cx = np.mgrid[:g2.shape[0], :g2.shape[1]]; rr = min(g2.shape) * .47
globe_m = np.hypot(cx - g2.shape[1] / 2, cy - g2.shape[0] / 2) < rr
g2s = np.asarray(Image.fromarray(globe_m.astype(np.uint8) * 255).resize((300, 300)), float) > 128
C.place(cv, clipping(g2, 300, g2s, seed=7, cell=5.5), 215, 600, deg=6)

# 2. the 1748 raft engraving, cut out of its sheet with a white margin
g4 = gray('M4.jpg'); inkm = g4 < 140
sil = ndi.binary_closing(inkm, iterations=9); sil = ndi.binary_fill_holes(sil); sil = ndi.binary_opening(sil, iterations=3)
lab, n = ndi.label(sil); sizes = ndi.sum(sil, lab, range(1, n + 1)); sil = lab == (1 + int(np.argmax(sizes)))
sil = ndi.binary_fill_holes(ndi.binary_closing(sil, iterations=12)).astype(float)
raft = C.cutout(g4, sil, 760 / g4.shape[1], margin=6, seed=8)
C.place(cv, raft, 520, 860, deg=-3, shadow=.45, sblur=7, sd=(10, 14))

# 3. a torn piece of the 1808 map of Africa: the Horn
g5 = np.asarray(Image.open(os.path.join(HERE, 'M5.jpg')).convert('RGB'), float)
piece = g5[int(.25 * 957):int(.68 * 957), int(.58 * 970):int(.98 * 970)]
pw = 430; ps = pw / piece.shape[1]; piece = np.asarray(Image.fromarray(piece.astype(np.uint8)).resize((pw, int(piece.shape[0] * ps)), Image.LANCZOS), float)
pm = np.zeros((piece.shape[0] + 24, pw + 24), bool); pm[12:-12, 12:-12] = True
body, fr = C.torn(pm, rough=3, seed=9, amp=.5)
col = np.ones(body.shape + (3,)) * C.PAPER_HI; col[12:-12, 12:-12] = piece * .96 + 8
C.place(cv, np.dstack([col, np.maximum(body, fr)]), 800, 1290, deg=7, shadow=.42)

# 4. the 2023 flood from space as a halftone clipping
g6 = gray('M6.jpg')[300:1500, 500:1700]
C.place(cv, clipping(g6, 400, seed=10, cell=6), 300, 1310, deg=-5, shadow=.4)

# slips: typed caption, ransom letters, a pinned date
def slip(text, font, pad=(18, 10), card=C.PAPER_HI, ink=(34, 28, 23), seed=0):
    tw, th = font.getbbox(text)[2], font.getbbox('Ag')[3]
    w, h = tw + pad[0] * 2, th + pad[1] * 2 + 4
    m = np.zeros((h + 16, w + 16), bool); m[8:-8, 8:-8] = True
    body, fr = C.torn(m, rough=1.2, seed=seed, amp=.25)
    im = Image.new('RGB', (w + 16, h + 16), tuple(int(c) for c in card)); ImageDraw.Draw(im).text((8 + pad[0], 8 + pad[1]), text, font=font, fill=ink)
    return np.dstack([np.asarray(im, float), np.maximum(body, fr)])
fonts = [('AbrilFatface-Regular.ttf', 118), ('AlfaSlabOne-Regular.ttf', 104), ('IMFeENsc28P.ttf', 128), ('OldStandard-Bold.ttf', 116), ('CourierPrime-Bold.ttf', 112)]
papers = [(C.PAPER_HI, (34, 28, 23)), (BLUE, (255, 255, 255)), ((34, 28, 23), (246, 238, 219)), (RED, (255, 255, 255)), (GOLD, (34, 28, 23)), (C.PAPER_HI, (214, 64, 69))]
r = np.random.default_rng(12); x = 110
for i, ch in enumerate('EL NIÑO'):
    if ch == ' ': x += 46; continue
    fn, sz = fonts[i % len(fonts)]; card, inkc = papers[i % len(papers)]
    s = slip(ch, F(fn, sz), pad=(14, 6), card=card, ink=inkc, seed=20 + i)
    C.place(cv, s, x + s.shape[1] / 2, 300 + r.uniform(-14, 14), deg=r.uniform(-7, 7), shadow=.4, sblur=4, sd=(5, 7))
    x += s.shape[1] - 4
C.place(cv, slip('Wiilka yar · Badweynta Baasifigga', F('CourierPrime-Regular.ttf', 40), seed=30), 470, 440, deg=-1.5, shadow=.35)
C.place(cv, slip('1748', F('OldStandard-Bold.ttf', 44), card=GOLD, seed=31), 205, 1000, deg=-8, shadow=.35)
C.place(cv, slip('Beledweyne · Nof 2023', F('CourierPrime-Regular.ttf', 32), seed=32), 330, 1490, deg=-4, shadow=.35)
C.place(cv, slip('GEESKA AFRIKA · 1808', F('IMFeENsc28P.ttf', 34), seed=33), 820, 1500, deg=5, shadow=.35)

out = Image.fromarray(np.clip(cv.c, 0, 255).astype(np.uint8))
d = ImageDraw.Draw(out)
# Fahaan: WAAYO tag and the field-notes caption, unchanged
ft = F('Montserrat.ttf', 30); ft.set_variation_by_axes([800]) if hasattr(ft, 'set_variation_by_axes') else None
tw = d.textlength('WAAYO #08', font=ft) + 28; d.rectangle([W_ - 60 - tw, 96, W_ - 60, 144], fill=(65, 137, 221)); d.text((W_ - 74, 120), 'WAAYO #08', font=ft, fill='white', anchor='rm')
card = Image.new('RGBA', (980, 150), (244, 239, 226, 255)); cd = ImageDraw.Draw(card); cd.rectangle([0, 0, 10, 150], fill=(65, 137, 221)); cd.line([(44, 0), (44, 150)], fill=(214, 64, 69, 90), width=2)
fp = F('Playfair.ttf', 68)
try: fp.set_variation_by_axes([800])
except Exception: pass
words = [('Biyaha', 0), ('kulul', 0), ('ayaa', 1), ('guura.', 0)]; x = 90
for w, hl in words:
    wl = cd.textlength(w, font=fp)
    if hl: cd.rectangle([x - 6, 40, x + wl + 6, 112], fill=(255, 210, 63))
    cd.text((x, 76), w, font=fp, fill=(17, 17, 17), anchor='lm'); x += wl + 24
sh = Image.new('RGBA', (1020, 190), (0, 0, 0, 0)); ImageDraw.Draw(sh).rectangle([20, 30, 1000, 180], fill=(0, 0, 0, 110))
from PIL import ImageFilter
out = out.convert('RGBA'); out.alpha_composite(sh.filter(ImageFilter.GaussianBlur(14)), (30, 1625)); out.alpha_composite(card.rotate(.7, expand=True, resample=Image.BICUBIC), (48, 1628))
out.convert('RGB').save(os.path.join(HERE, 'sample-collage.jpg'), quality=92)
print('ok')
