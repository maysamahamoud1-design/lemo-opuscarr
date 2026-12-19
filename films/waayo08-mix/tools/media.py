# Prepare the owner's uploads: python3 tools/media.py [file ...]
# Put files named M1…M7 (any image extension; M1 a video) in media/ or pass them as arguments. Images are converted to
# media/Mn.jpg (M7 to PNG, keeping transparency), long side ≤ 2400 px; the M1 clip becomes 24 JPG frames (1 s at 24 fps).
# Writes media/have.js: the list of slots that are present, so the page only asks for files that exist.
import os, sys, glob, json, re, subprocess
H = os.path.dirname(os.path.abspath(__file__)) + '/..'; M = f'{H}/media'; os.makedirs(M, exist_ok=True)
from PIL import Image, ImageOps
Image.MAX_IMAGE_PIXELS = None
srcs = sys.argv[1:] or [p for p in glob.glob(f'{M}/*') if os.path.isfile(p) and not p.endswith('have.js')]
for p in srcs:
    k = re.match(r'(M[1-7])', os.path.basename(p), re.I)
    if not k: continue
    k = k.group(1).upper(); ext = os.path.splitext(p)[1].lower()
    if k == 'M1' and ext in ('.mp4', '.mov', '.m4v', '.webm', '.mkv', '.avi', '.3gp'):
        os.makedirs(f'{M}/M1', exist_ok=True)
        for f in glob.glob(f'{M}/M1/*.jpg'): os.remove(f)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', p, '-t', '1', '-vf', 'fps=24,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920', '-q:v', '2', f'{M}/M1/%04d.jpg'], check=True)
        continue
    try: im = ImageOps.exif_transpose(Image.open(p))
    except Exception as e: print('skip', p, e); continue
    im.thumbnail((2400, 2400))
    out = f'{M}/{k}.png' if k == 'M7' else f'{M}/{k}.jpg'
    if os.path.abspath(p) == os.path.abspath(out): continue
    (im.convert('RGBA') if k == 'M7' else im.convert('RGB')).save(out, **({} if k == 'M7' else {'quality': 92}))
have = {}
for k in ['M2', 'M3', 'M4', 'M5', 'M6']: have[k] = os.path.exists(f'{M}/{k}.jpg')
have['M7'] = os.path.exists(f'{M}/M7.png'); have['M1'] = len(glob.glob(f'{M}/M1/*.jpg'))
open(f'{M}/have.js', 'w').write('window.HAVE = ' + json.dumps(have) + ';\n'); print(have)
