# Fetch Wikimedia Commons thumbnails (960 px) and their licence text, slowly: python3 tools/wm.py "File name.jpg" ...
import hashlib, sys, time, urllib.parse, urllib.request, os, re
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); UA = {'User-Agent': 'LemoOpuscarFilm/1.0 (https://github.com/lemomo-ai/lemo-opuscar; non-commercial short film) python-urllib'}
for n in sys.argv[1:]:
    n = n.replace(' ', '_'); h = hashlib.md5(n.encode()).hexdigest(); q = urllib.parse.quote(n)
    out = os.path.join(H, 'src', 'dl', n)
    for w in (1280, 960):
        u = f'https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{w}px-{q}'
        try: open(out, 'wb').write(urllib.request.urlopen(urllib.request.Request(u, headers=UA)).read()); break
        except Exception as e: print(n, w, e); time.sleep(10)
    time.sleep(9)
    try:
        t = urllib.request.urlopen(urllib.request.Request(f'https://commons.wikimedia.org/w/index.php?title=File:{q}&action=raw', headers=UA)).read().decode()
        lic = re.findall(r'\{\{([^{}|]*(?:PD|CC|cc-|pd|self|Cc-|AMISOM|NOAA|NASA)[^{}]*)\}\}', t)[:4]; auth = re.findall(r'\|\s*[Aa]uthor\s*=\s*(.*)', t)[:1]
        print(n, '| licence:', lic, '| author:', auth)
    except Exception as e: print(n, 'licence fetch failed', e)
    time.sleep(9)
