"""From the drawn master pieces (out/parts) to files people can watch, with sound.
  python tools/deliver.py            out/bu-donem-farkli.mp4 (Full HD) and out/bu-donem-farkli-720p.mp4 (phone)
Pieces are compressed at the same time and kept, so running it again after a new mix only takes seconds.
"""
import subprocess, imageio_ffmpeg
from concurrent.futures import ThreadPoolExecutor
from common import *
FF = imageio_ffmpeg.get_ffmpeg_exe(); src = ROOT / 'out/parts/bu-donem-farkli'; mix = ROOT / 'audio/out/mix.wav'
P = sorted(src.glob('[0-9][0-9][0-9].mp4')); BT = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709']
def enc(job):
    p, dst, vf, crf = job
    if dst.exists() and dst.stat().st_mtime > p.stat().st_mtime: return
    subprocess.run([FF, '-y', '-loglevel', 'error', '-i', str(p), *vf, '-c:v', 'libx264', '-preset', 'medium', '-crf', str(crf), '-threads', '4', '-pix_fmt', 'yuv420p', *BT, str(dst)], check=True)
V = {'': ([], 24), '-720p': (['-vf', 'scale=1280:720:flags=lanczos'], 25)}; jobs = []
for n, (vf, crf) in V.items():
    d = ROOT / f'out/parts/final{n}'; d.mkdir(exist_ok=True); jobs += [(p, d / p.name, vf, crf) for p in P]
    (d / 'list.txt').write_text(''.join(f"file '{p.name}'\n" for p in P))
with ThreadPoolExecutor(3) as ex: list(ex.map(enc, jobs))
for n in V:   # the encoder's default tools made one click in turbo, so they are off
    out = ROOT / f'out/bu-donem-farkli{n}.mp4'; snd = ['-i', str(mix), '-af', 'volume=-1.6dB', '-c:a', 'aac', '-aac_tns', '0', '-aac_pns', '0', '-aac_is', '0', '-b:a', '320k' if not n else '224k'] if mix.exists() else []
    subprocess.run([FF, '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', str(ROOT / f'out/parts/final{n}/list.txt'), *snd, '-c:v', 'copy', '-movflags', '+faststart', str(out)], check=True)
    print(out, f'{out.stat().st_size / 1e6:.0f} MB')
