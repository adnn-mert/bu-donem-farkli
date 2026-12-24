"""Render the film to MP4. Splits it into pieces drawn at the same time, joins them, adds audio/out/mix.wav if it exists.
  python tools/render.py                    full film, 1920x1080 -> out/bu-donem-farkli.mp4
  python tools/render.py --w 960 --fps 15   quick preview
  python tools/render.py --scene friends    one scene, with its sound
"""
import argparse, subprocess, threading, queue, time, imageio_ffmpeg
from playwright.sync_api import sync_playwright
from common import *
a = argparse.ArgumentParser(); a.add_argument('--w', type=int, default=1920); a.add_argument('--fps', type=int, default=30); a.add_argument('--workers', type=int, default=4); a.add_argument('--scene'); a.add_argument('--from', dest='a', type=float); a.add_argument('--to', dest='b', type=float); a.add_argument('--crf', type=int, default=17); a.add_argument('--redraw', nargs=2, type=float, metavar=('FROM', 'TO'), help='full film, but draw only the pieces that touch these film seconds'); a.add_argument('--silent', action='store_true'); a.add_argument('-o'); a = a.parse_args()
FF = imageio_ffmpeg.get_ffmpeg_exe(); tl = timeline(); t0, t1 = a.a or 0, a.b or tl['total']
if a.scene: s = next(s for s in tl['scenes'] if s['id'] == a.scene); t0, t1 = s['t0'], s['t1']
out = ROOT / (a.o or f"out/{a.scene or 'bu-donem-farkli'}.mp4"); tmp = ROOT / 'out/parts' / out.stem; tmp.mkdir(parents=True, exist_ok=True)
# film pieces have a fixed length, so a longer ending leaves the earlier ones valid
F0, F1 = round(t0 * a.fps), round(t1 * a.fps); n = F1 - F0; size = -(-n // 16) if a.scene or a.a or a.b else 452; jobs = queue.Queue(); parts = []
for i, f in enumerate(range(F0, F1, size)): 
    parts.append((i, f, min(F1, f + size)))
    if not a.redraw or (f < a.redraw[1] * a.fps and parts[-1][2] > a.redraw[0] * a.fps): jobs.put(parts[-1])
enc = {}; done = [0]; errs = []; start = time.time()
def frame(path, data): enc[path].stdin.write(data); done[0] += 1
srv, base = serve(frame)
JS = """async ([i,f0,f1,fps])=>{const c=CHALK.film.canvas;for(let f=f0;f<f1;f++){CHALK.film.renderAt((f+.001)/fps);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.96));await fetch('/'+i,{method:'POST',body:b});}}"""
def work():
    with sync_playwright() as pw:
        br = browser(pw); pg = page(br, base, a.w)
        while True:
            try: i, f0, f1 = jobs.get_nowait()
            except queue.Empty: break
            p = subprocess.Popen([FF, '-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', str(a.fps), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-tune', 'grain', '-crf', str(a.crf), '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', str(tmp / f'{i:03}.mp4')], stdin=subprocess.PIPE)
            enc[str(i)] = p
            try: pg.evaluate(JS, [i, f0, f1, a.fps])
            except Exception as e: errs.append(f'part {i} (from {f0 / a.fps:.1f}s): {str(e)[:500]}')
            p.stdin.close(); p.wait()
        errs.extend(pg.errs); br.close()
W = [threading.Thread(target=work) for _ in range(min(a.workers, len(parts)))]
for w in W: w.start()
while any(w.is_alive() for w in W):
    time.sleep(10); print(f'{done[0]}/{n} frames, {time.time() - start:.0f}s', flush=True)
if errs: print('ERRORS:', *dict.fromkeys(errs), sep='\n  '); sys.exit(1)
if not (a.scene or a.a or a.b or a.o or a.w != 1920 or a.fps != 30): sys.exit(subprocess.run([sys.executable, str(ROOT / 'tools/deliver.py')]).returncode)   # full film: compress and add sound
(tmp / 'list.txt').write_text(''.join(f"file '{i:03}.mp4'\n" for i, *_ in parts)); mix = ROOT / 'audio/out/mix.wav'
snd = ['-ss', str(t0), '-t', str(t1 - t0), '-i', str(mix)] if mix.exists() and not a.silent else []
subprocess.run([FF, '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', str(tmp / 'list.txt'), *snd, '-c:v', 'copy', *(['-c:a', 'aac', '-b:a', '256k', '-shortest'] if snd else []), '-movflags', '+faststart', str(out)], check=True)
print(out, f'{out.stat().st_size / 1e6:.1f} MB, {n} frames in {time.time() - start:.0f}s')
