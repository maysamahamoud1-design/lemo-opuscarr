# Fetch Sentinel-2 cloudless (2016, EOX, CC BY 4.0) web-mercator tiles and stitch a crop: python3 tools/sat.py
import math, io, os, sys, time, json, urllib.request
from PIL import Image
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def tile(z, x, y):
    x %= 2 ** z; p = os.path.join(HERE, 'src', 'tiles', f'{z}_{x}_{y}.jpg')
    if not os.path.exists(p):
        os.makedirs(os.path.dirname(p), exist_ok=True)
        u = f'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'
        open(p, 'wb').write(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'lemo-film/1.0'})).read()); time.sleep(.05)
    return Image.open(p).convert('RGB')
def px(lon, lat, z):
    n = 256 * 2 ** z; return (lon + 180) / 360 * n, (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n
def crop(name, lon0, lon1, lat0, lat1, z):
    x0, y0 = px(lon0, lat1, z); x1, y1 = px(lon1, lat0, z)
    tx0, ty0, tx1, ty1 = int(x0 // 256), int(y0 // 256), int(x1 // 256), int(y1 // 256)
    im = Image.new('RGB', ((tx1 - tx0 + 1) * 256, (ty1 - ty0 + 1) * 256))
    for ty in range(ty0, ty1 + 1):
        for tx in range(tx0, tx1 + 1): im.paste(tile(z, tx, ty), ((tx - tx0) * 256, (ty - ty0) * 256))
    im = im.crop((int(x0 - tx0 * 256), int(y0 - ty0 * 256), int(x1 - tx0 * 256), int(y1 - ty0 * 256)))
    im.save(os.path.join(HERE, 'src', name + '.jpg'), quality=93)
    return {'lon': [lon0, lon1], 'lat': [lat0, lat1], 'z': z, 'size': im.size, 'x0': x0, 'y0': y0}
info = {'sat_horn': crop('sat_horn', 37.5, 57.5, -4.0, 14.0, 7), 'sat_pacific': crop('sat_pacific', 115, 290, -30, 30, 4)}
json.dump(info, open(os.path.join(HERE, 'src', 'sat.json'), 'w'), indent=1); print(info)
