"""Look at frames without rendering the film.
  python tools/shot.py 3.5 7 12.2            film seconds -> out/shot.png (contact sheet)
  python tools/shot.py --scene turbo --every 1.25      whole scene, local times
  python tools/shot.py --scene turbo 3 4.5 --w 1600 --cols 1 -o out/turbo.png      bigger frames
"""
import argparse, base64, io, time
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
from common import *
a = argparse.ArgumentParser(); a.add_argument('t', nargs='*', type=float); a.add_argument('--scene'); a.add_argument('--every', type=float); a.add_argument('--w', type=int, default=640); a.add_argument('--cols', type=int, default=3); a.add_argument('-o', default='out/shot.png'); a = a.parse_args()
tl = timeline(); t0, t1 = 0, tl['total']
if a.scene: s = next(s for s in tl['scenes'] if s['id'] == a.scene); t0, t1 = s['t0'], s['t1']
ts = [t0 + t for t in a.t]
if a.every: n = int((t1 - t0) / a.every); ts += [t0 + i * a.every for i in range(n)] + [t1 - .05]
srv, base = serve(); im = []; st = time.time()
with sync_playwright() as pw:
    br = browser(pw); pg = page(br, base, max(a.w, 960))
    for t in ts:
        try: d = pg.evaluate("t=>{const s=performance.now();CHALK.film.renderAt(t);return [CHALK.film.canvas.toDataURL('image/jpeg',.93),performance.now()-s]}", t)
        except Exception as e: print(f'! t={t:.2f}', str(e)[:600]); continue
        i = Image.open(io.BytesIO(base64.b64decode(d[0].split(',')[1]))).resize((a.w, a.w * 9 // 16), Image.LANCZOS); ImageDraw.Draw(i).text((8, 6), f'{t - t0:.2f}s  (film {t:.2f})', fill=(255, 230, 90)); im.append(i)
    for e in dict.fromkeys(pg.errs): print('! page error:', e[:600])
    br.close()
if im:
    c = min(a.cols, len(im)); r = -(-len(im) // c); W, H = im[0].size; sh = Image.new('RGB', (W * c, H * r))
    for i, x in enumerate(im): sh.paste(x, (i % c * W, i // c * H))
    p = ROOT / a.o; p.parent.mkdir(exist_ok=True); sh.save(p); print(p, sh.size, f'{len(im)} frames, {time.time() - st:.1f}s')
