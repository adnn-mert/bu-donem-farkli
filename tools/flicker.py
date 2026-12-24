"""Finds single-frame glitches in the rendered film: a frame that differs from both neighbours while the neighbours match."""
import subprocess, imageio_ffmpeg, numpy as np
from common import *
f = sys.argv[1] if len(sys.argv) > 1 else 'out/bu-donem-farkli.mp4'; W, H = 192, 108
raw = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-loglevel', 'error', '-i', str(ROOT / f), '-vf', f'scale={W}:{H}', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], capture_output=True).stdout
v = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.int16); tl = timeline(); print(len(v), 'frames,', len(v) / 30, 's; film', tl['total'])
d = np.abs(v[1:] - v[:-1]).mean((1, 2, 3)); d2 = np.abs(v[2:] - v[:-2]).mean((1, 2, 3))
sc = lambda t: next((f"{s['id']} {t - s['t0']:.2f}" for s in tl['scenes'] if t < s['t1']), 'end')
g = [(min(d[i], d[i + 1]) - d2[i], i + 1) for i in range(len(d2))]; g = sorted([x for x in g if x[0] > 1.5], reverse=True)
print('single-frame glitches:', [(sc(i / 30), round(float(s), 1)) for s, i in g[:25]])
br = v.mean((1, 2, 3)); print('hard cuts:', sum(d > 14)); print('dark (<4) spans:', end=' ')
i = 0
while i < len(br):
    if br[i] < 4:
        j = i
        while j < len(br) and br[j] < 4: j += 1
        if j - i > 3: print(f'{sc(i / 30)} for {(j - i) / 30:.2f}s', end='; ')
        i = j
    else: i += 1
fr = [i for i in range(30, len(d)) if d[i - 14:i + 1].max(initial=0) < .02]; print('\nfully frozen > .5 s:', sorted({sc(i / 30).split('.')[0] for i in fr}))
