"""Title options for the hybrid style: calmer than the mixed-font ransom letters, readable for Somali viewers."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import collage_lib as C

HERE = os.path.dirname(os.path.abspath(__file__))
BLUE, RED, GOLD, INK = np.array([65, 137, 221.]), np.array([214, 64, 69.]), np.array([255, 210, 63.]), np.array([24, 24, 28.])
C.PAPER = np.array([245, 241, 233.]); C.PAPER_HI = np.array([255, 253, 248.]); C.INK = INK
Hh, Ww = 470, 1080

def F(n, s, wgt=None):
    f = ImageFont.truetype(os.path.join(HERE, 'fonts', n), s)
    if wgt:
        try: f.set_variation_by_axes([wgt])
        except Exception: pass
    return f
MONT = lambda s, w=900: F('Montserrat.ttf', s, w)
PLAY = lambda s, w=800: F('Playfair.ttf', s, w)
TYPE = F('CourierPrime-Regular.ttf', 38)

def page():
    cv = C.Canvas(Hh, Ww); cv.c *= (1 + .35 * (C.paper_texture(Hh, Ww, seed=3) - 1))[..., None]
    yy, xx = np.mgrid[:Hh, :Ww]; cv.over(np.array([190, 196, 210.]), (np.hypot((xx % 40) - 20, (yy % 40) - 20) < 1.6) * .8); return cv

def slip(text, font, pad=(22, 12), card=C.PAPER_HI, ink=(24, 24, 28), seed=0, torn=True, track=0):
    tw = font.getbbox(text)[2] + track * (len(text) - 1); asc, desc = font.getmetrics()
    w, h = int(tw + pad[0] * 2), int(asc + desc + pad[1] * 2)
    m = np.zeros((h + 16, w + 16), bool); m[8:-8, 8:-8] = True
    if torn: b, fr = C.torn(m, rough=1.3, seed=seed, amp=.25); a = np.maximum(b, fr)
    else: a = m.astype(float)
    im = Image.new('RGB', (w + 16, h + 16), tuple(int(c) for c in card)); d = ImageDraw.Draw(im); x = 8 + pad[0]
    for ch in text: d.text((x, 8 + pad[1]), ch, font=font, fill=ink); x += font.getlength(ch) + track
    return np.dstack([np.asarray(im, float), a])

def put(cv, s, x, y, deg=0, sh=.3):  # x = left edge
    C.place(cv, s, x + s.shape[1] / 2, y, deg=deg, shadow=sh, sblur=4, sd=(5, 7))

def tape(w=130, h=40, colour=GOLD, seed=0):
    m = np.zeros((h + 16, w + 16), bool); m[8:-8, 8:-8] = True; b, _ = C.torn(m, rough=1.5, seed=seed, amp=.5)
    return np.dstack([np.ones(m.shape + (3,)) * colour, b * .92])

def sub(cv, y=330, deg=-1):
    put(cv, slip('Wiilka yar · Badweynta Baasifigga', TYPE, seed=9), 90, y, deg)

opts = []
# 1. one clean bold sans on a single paper slip
cv = page(); put(cv, slip('EL NIÑO', MONT(130), pad=(34, 10), seed=1, track=6), 80, 190, -1.5, .35); sub(cv); opts.append((cv, '1  One paper slip, bold sans'))
# 2. the same letter-by-letter cut-outs, but one font and one colour (calm ransom)
cv = page(); x = 80; r = np.random.default_rng(3)
for i, ch in enumerate('EL NIÑO'):
    if ch == ' ': x += 40; continue
    s = slip(ch, MONT(120), pad=(16, 6), seed=20 + i); C.place(cv, s, x + s.shape[1] / 2, 190 + r.uniform(-8, 8), deg=r.uniform(-4, 4), shadow=.3, sblur=4, sd=(4, 6)); x += s.shape[1] - 6
sub(cv); opts.append((cv, '2  Cut-out letters, one font, one colour'))
# 3. white title on a Fahaan-blue paper strip
cv = page(); put(cv, slip('EL NIÑO', MONT(124), pad=(36, 12), card=BLUE, ink=(255, 255, 255), seed=2, track=4), 80, 190, -1, .35); sub(cv); opts.append((cv, '3  Blue paper strip, white letters'))
# 4. the caption's serif (Playfair), big, with a gold highlighter swipe and a tape strip
cv = page(); f = PLAY(150); asc, desc = f.getmetrics(); tw = f.getlength('El Niño'); w, h = int(tw + 72), int(asc + desc + 8)
m = np.zeros((h + 16, w + 16), bool); m[8:-8, 8:-8] = True; bb, fr = C.torn(m, rough=1.3, seed=4, amp=.25)
im = Image.new('RGB', (w + 16, h + 16), tuple(int(c) for c in C.PAPER_HI)); d = ImageDraw.Draw(im); d.rectangle([36, int(h * .55), w - 20, int(h * .85)], fill=(255, 210, 63)); d.text((44, 12), 'El Niño', font=f, fill=(24, 24, 28))
put(cv, np.dstack([np.asarray(im, float), np.maximum(bb, fr)]), 80, 190, -1.5, .35); C.place(cv, tape(seed=3), 120, 110, deg=-25, shadow=.1, sblur=2, sd=(2, 3)); sub(cv); opts.append((cv, '4  The caption serif, gold highlighter'))
# 5. the Fahaan label stack, made of paper slips (heavy caps on blue, italic line on black, source on white)
cv = page(); put(cv, slip('EL NIÑO', MONT(110), pad=(28, 8), card=BLUE, ink=(255, 255, 255), torn=False, track=3), 70, 170, -1, .3)
put(cv, slip('Wiilka yar · Badweynta Baasifigga', F('Playfair.ttf', 44, 600), pad=(20, 8), card=INK, ink=(255, 253, 248), torn=False), 70, 300, -1, .3)
put(cv, slip('Xog · NOAA', F('CourierPrime-Regular.ttf', 32), pad=(16, 6), torn=False), 70, 390, -1, .25); opts.append((cv, '5  Your label stack, as paper'))
# 6. black ink title with a red stamped box
cv = page(); t = slip('EL NIÑO', MONT(126), pad=(34, 10), card=C.PAPER_HI, ink=(24, 24, 28), seed=6, track=5)
h, w = t.shape[:2]; t[12:22, 14:w - 14, :3] = RED; t[h - 22:h - 12, 14:w - 14, :3] = RED; put(cv, t, 80, 190, -2, .35); sub(cv); opts.append((cv, '6  Black title, red rules above and below'))

lab = F('Montserrat.ttf', 30, 800); S = Image.new('RGB', (Ww * 2 + 30, (Hh + 60) * 3), '#111'); d = ImageDraw.Draw(S)
for i, (cv, name) in enumerate(opts):
    x, y = (i % 2) * (Ww + 30), (i // 2) * (Hh + 60)
    S.paste(Image.fromarray(np.clip(cv.c, 0, 255).astype(np.uint8)), (x, y)); d.text((x + 16, y + Hh + 12), name, font=lab, fill=(255, 210, 63))
S.save(os.path.join(HERE, 'title-options.jpg'), quality=90); print('ok')
