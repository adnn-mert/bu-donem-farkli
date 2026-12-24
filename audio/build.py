"""Builds the film's sound: python audio/build.py   ->  audio/out/music.wav, sfx.wav, mix.wav (48 kHz, 24 bit, exactly as long as the timeline)
Music is cached per scene (audio/cache) and only re-rendered when its own notes, the instruments or the cues it follows change.
Options: --scene plan,home  render music only for these (others from cache, or silent)   --cues DIR  read cues from another folder   --force"""
import os
for k in ('OMP_NUM_THREADS', 'OPENBLAS_NUM_THREADS', 'MKL_NUM_THREADS', 'NUMBA_NUM_THREADS'): os.environ.setdefault(k, '1')
import argparse, pathlib, sys, time
from concurrent.futures import ProcessPoolExecutor
import numpy as np, soundfile as sf
HERE = pathlib.Path(__file__).resolve().parent; sys.path[:0] = [str(HERE), str(HERE.parent / 'tools')]
import music, sfx
from synth import *
from common import timeline
OUT, CACHE = HERE / 'out', HERE / 'cache'
TARGET, CEIL, WORKERS = -15.0, -1.3, 6
# how much room the picture has around each scene's sounds: extra reverb in dB, and which room
SPACE = {'exam': ('hall', 5), 'zero': ('hall', 4), 'burnout': ('room', 0), 'family': ('hall', 2), 'home': ('room', 0), 'credits': ('hall', 3), 'library': ('hall', 1), 'friends': ('studio', 0)}
DISSOLVE = {'again'}                          # scenes that flow into the next one: their lasting sounds are not clipped at the border


def music_job(a):
    name, dur, sig = a; t = time.time(); x, pre, notes = music.render_scene(name, dur); np.savez(CACHE / f'{sig}.npz', x=x, pre=pre, notes=np.array(notes, dtype=object)); return name, time.time() - t


def sfx_job(a):
    name, dur, cues = a; n = ns(dur + 4); dry = np.zeros((2, n)); wet = np.zeros((2, n)); duck = []; kind, more = SPACE.get(name, ('room', 0))
    for i, c in enumerate(cues):
        d = c['d']; end = dur - c['t']
        if c['s'] in sfx.LASTING and d and name not in DISSOLVE: d = max(.05, min(d, end))
        x, send, dk = sfx.make(c['s'], d, c['v'], c['p'], (name, i, c['t']))
        if c['s'] in sfx.LASTING and name not in DISSOLVE and x.shape[1] > ns(end + .04) and end > .05: x = fade(x[:, :ns(end + .04)], .0003, .05)     # lasting sounds end with the picture
        k = ns(c['t']) if c['t'] > 0 else 0; m = min(x.shape[1], n - k)
        if m <= 0: continue
        dry[:, k:k + m] += x[:, :m]; wet[:, k:k + m] += x[:, :m] * db(send + more)
        if dk: duck.append((c['t'], min(x.shape[1] / SR, d or 9.), dk))
    return name, (dry + reverb(wet, kind)[:, :n]).astype(np.float32), duck


def place(total, x, t):
    i = int(round(t * SR)); j = 0
    if i < 0: j = -i; i = 0
    k = min(x.shape[1] - j, total.shape[1] - i)
    if k > 0: total[:, i:i + k] += x[:, j:j + k]


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--scene'); ap.add_argument('--cues'); ap.add_argument('--force', action='store_true'); o = ap.parse_args(); t0 = time.time(); OUT.mkdir(exist_ok=True); CACHE.mkdir(exist_ok=True)
    tl = timeline(); n = int(round(tl['total'] * SR)); scenes = tl['scenes']; only = o.scene.split(',') if o.scene else None
    sigs = {}; jobs = []
    for s in scenes:
        if s['id'] not in music.SCENES: print(f"  ! no music written for scene {s['id']}"); continue
        g = sigs[s['id']] = music.signature(s['id'], s['t1'] - s['t0'])
        if o.force or not (CACHE / f'{g}.npz').exists():
            if not only or s['id'] in only: jobs.append((s['id'], s['t1'] - s['t0'], g))
    cues = {}
    for s in scenes:
        q = sfx.load_cues(s['id'], o.cues or sfx.SCENES); good = [c for c in q if c['s'] in sfx.SOUNDS]
        if not q: print(f"  ! no cues yet for {s['id']}")
        for w in sorted({c['s'] for c in q} - set(sfx.SOUNDS)): print(f"  ! {s['id']}: unknown sound '{w}' ignored")
        cues[s['id']] = good
    with ProcessPoolExecutor(WORKERS) as ex:
        a = [ex.submit(music_job, j) for j in sorted(jobs, key=lambda j: -j[1])]; b = [ex.submit(sfx_job, (s['id'], s['t1'] - s['t0'], cues[s['id']])) for s in scenes if cues[s['id']]]
        for f in a: print('  music %-8s %5.1f s' % f.result())
        t1 = time.time(); effects = [f.result() for f in b]
    t2 = time.time()
    mus = np.zeros((2, n)); eff = np.zeros((2, n)); duck = np.zeros(n); at = {s['id']: s['t0'] for s in scenes}
    for name, g in sigs.items():
        f = CACHE / f'{g}.npz'
        if f.exists(): z = np.load(f, allow_pickle=True); place(mus, z['x'], at[name] - float(z['pre']))
        for old in CACHE.glob(f'{name}-*.npz'):
            if old != f and f.exists(): old.unlink()
    for name, x, dk in effects:
        place(eff, x, at[name])
        for t, d, v in dk: i = max(0, ns(at[name] + t) - ns(.03)); j = min(n, i + ns(d + .05)); duck[i:j] = np.maximum(duck[i:j], v)
    eff = compress(eq(eff, ('hp', 45)), -14, 1.6, .01, .15); mus = eq(mus, ('hs', 6500, 2.2))                    # a little air over the felt
    mix = mus * 10 ** (-follow(duck, .035, .30) / 20) + eff
    mix = compress(mix, -9, 1.4, .03, .25); g = TARGET - lufs(mix); y, r = limiter(mix * db(g), CEIL); g += TARGET - lufs(y); y, r = limiter(mix * db(g), CEIL)
    q = r.copy(); hard = []
    for _ in range(6): i = int(q.argmin()); hard.append((i / SR, 20 * math.log10(q[i]))); q[max(0, i - SR):i + SR] = 1
    print('  limiter works hardest at', ', '.join(f"{max((v, k) for k, v in at.items() if v <= t)[1]} {t - max(v for v in at.values() if v <= t):.2f} ({d:.1f} dB)" for t, d in hard))
    y[:, -ns(.02):] *= np.linspace(1, 0, ns(.02))
    k0 = min(db(g), .97 / np.abs(mus).max(), .97 / np.abs(eff).max())                                             # the two stems share one gain, low enough that neither clips
    for name, x, k in (('music', mus, k0), ('sfx', eff, k0), ('mix', y, 1.)): sf.write(OUT / f'{name}.wav', np.clip(x * k, -1, 1).T, SR, subtype='PCM_24')
    print(f'  music.wav and sfx.wav are written at {20 * math.log10(k0 / db(g)):+.1f} dB relative to the mix')
    print(f'  music {t1 - t0:.1f} s, waiting for effects {t2 - t1:.1f} s, mix and master {time.time() - t2:.1f} s')
    print(f'{n / SR:.3f} s, {sum(map(len, cues.values()))} cues, {lufs(y):.1f} LUFS, true peak {20 * math.log10(truepeak(y).max()):.1f} dB, limiter at most {20 * math.log10(r.min()):.1f} dB, gain {g:+.1f} dB, built in {time.time() - t0:.1f} s')


if __name__ == '__main__': main()
