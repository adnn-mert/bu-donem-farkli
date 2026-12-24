"""Ears made of numbers: python audio/check.py [--scene friends] [--harmony] [--tuning]
Prints level, peak, colour and the biggest onsets per scene, tests the dead stops, tuning, clicks, clipping, DC and NaN, and draws audio/out/check.png (spectrogram + loudness)."""
import argparse, pathlib, sys
import numpy as np, soundfile as sf
from scipy import signal
from PIL import Image, ImageDraw
HERE = pathlib.Path(__file__).resolve().parent; sys.path[:0] = [str(HERE), str(HERE.parent / 'tools')]
import synth
from synth import *
from common import timeline
OUT = HERE / 'out'; NOTE = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B']
def nn(m): return f"{NOTE[int(round(m)) % 12]}{int(round(m)) // 12 - 1}"
def dB(x): return 20 * math.log10(max(float(x), 1e-7))


def loudcurve(x, win, hop=.05):
    c = np.concatenate([[0.], np.cumsum(energy(x))]); w = ns(win); i = np.arange(0, x.shape[1], ns(hop)); a = np.clip(i - w // 2, 0, x.shape[1]); b = np.clip(i + w // 2, 0, x.shape[1]); return i / SR, -.691 + 10 * np.log10((c[b] - c[a]) / np.maximum(1, b - a) + 1e-12)


def onsets(x, k=8):
    m = mono(x); f, t, Z = signal.stft(m, SR, nperseg=1024, noverlap=768, padded=False); S = np.log1p(200 * np.abs(Z)); F = np.maximum(0, np.diff(S, axis=1)).sum(0); F = np.convolve(F, [.25, .5, .25], 'same'); pk, _ = signal.find_peaks(F, distance=12); pk = pk[np.argsort(-F[pk])][:k]; return sorted((round(float(t[p + 1]), 2), round(float(F[p]))) for p in pk)


def centroid(x):
    P = (np.abs(np.fft.rfft(mono(x))) ** 2); f = np.fft.rfftfreq(x.shape[1], 1 / SR); return float((P * f).sum() / max(P.sum(), 1e-12)), float(P[f < 120].sum() / max(P.sum(), 1e-12)), float(P[(f > 300) & (f < 5000)].sum() / max(P.sum(), 1e-12))


def clicks(x):
    """isolated sample jumps: a second difference far above its neighbourhood"""
    d = np.abs(np.diff(mono(x), 2)); m = np.sqrt(np.maximum(0, signal.oaconvolve(d * d, np.ones(480) / 480, mode='same'))) + 1e-5; i = np.where((d > 26 * m * .5) & (d > .02))[0]; out = []
    for j in i:
        if not out or j - out[-1] > 2400: out.append(int(j))
    return [round(j / SR, 3) for j in out]


def cents(x, m):
    f0 = float(hz(m)); n = 1 << 18; y = mono(x)[:n]; X = np.abs(np.fft.rfft(y * np.hanning(len(y)), n)); f = np.fft.rfftfreq(n, 1 / SR); w = (f > f0 * .955) & (f < f0 * 1.047); i = np.argmax(np.where(w, X, 0)); side = X[(f > f0 * .5) & (f < f0 * 2.1)].max(); return 1200 * math.log2(f[i] / f0), X[i] / side


def picture(x, scenes, t0, t1, path, notes=()):
    W, H, HL = 2200, 760, 170; a = x[:, ns(t0) if t0 else 0:ns(t1)]; m = mono(a); hop = max(1, len(m) // W); f = np.geomspace(32, 16000, H); im = np.zeros((H, W))
    for nfft, lo, hi in ((16384, 0, 260), (4096, 260, 1400), (1024, 1400, 99999)):
        p = np.pad(m, nfft // 2); idx = np.arange(W) * hop; q = np.stack([p[i:i + nfft] for i in idx]) * np.hanning(nfft); X = np.abs(np.fft.rfft(q, axis=1)) / nfft * 4; b = f / SR * nfft; r = (f >= lo) & (f < hi); j = b[r].astype(int); g = b[r] - j; im[r] = (X[:, j] * (1 - g) + X[:, j + 1] * g).T
    v = np.clip((20 * np.log10(im + 1e-7) + 92) / 72, 0, 1)[::-1]; rgb = np.stack([np.clip(v * 2.2 - .55, 0, 1), np.clip(v * 1.7 - .8, 0, 1) + .12 * v, np.clip(v * 2.4, 0, 1) * (1 - .6 * np.clip(v * 1.6 - .7, 0, 1))], -1); img = Image.new('RGB', (W, H + HL), (12, 12, 18)); img.paste(Image.fromarray((rgb * 255).clip(0, 255).astype(np.uint8)), (0, 0)); dr = ImageDraw.Draw(img); T = t1 - t0
    for y, c, w in ((.4, (90, 130, 200), .4), (0, (255, 210, 90), 3.)):
        t, l = loudcurve(a, w); dr.line([(tt_ / T * W, H + HL - 6 - np.clip((q + 50) / 45, 0, 1) * (HL - 20)) for tt_, q in zip(t, l)], fill=c, width=2)
    for q in (-40, -30, -20, -10): yy = H + HL - 6 - (q + 50) / 45 * (HL - 20); dr.line([(0, yy), (W, yy)], fill=(50, 50, 60)); dr.text((2, yy - 11), str(q), fill=(150, 150, 150))
    for fr in (50, 100, 200, 400, 800, 1600, 3200, 6400, 12800): yy = H - 1 - math.log(fr / 32) / math.log(500) * H; dr.text((2, yy - 6), str(fr), fill=(210, 210, 210))
    for s in scenes:
        if s['t0'] < t0 - .01 or s['t0'] >= t1: continue
        X0 = (s['t0'] - t0) / T * W; dr.line([(X0, 0), (X0, H + HL)], fill=(255, 255, 255)); dr.text((X0 + 5, 4), s['id'], fill=(255, 255, 255))
    if T < 60: [dr.line([(q / T * W, H - 12), (q / T * W, H + 6)], fill=(120, 255, 160)) or dr.text((q / T * W + 2, H - 12), f'{q:g}', fill=(120, 255, 160)) for q in np.arange(0, T, 2.5)]
    img.save(path); print('picture:', path)


def cached_notes(scenes):
    out = []
    for s in scenes:
        for f in (HERE / 'cache').glob(s['id'] + '-*.npz'):
            for q in np.load(f, allow_pickle=True)['notes']: out.append((s['t0'], *q))
    return out


def tuning(notes, mus):
    """every (instrument, pitch) of the score rendered alone, and the long notes looked up again in the finished music"""
    seen = {}
    for _, sc, inst, t, d, m, v in notes:
        if inst in ('chop', 'reese'): continue
        seen.setdefault((inst, m), 0); seen[inst, m] += 1
    import music; res = {}
    for (inst, m) in seen:
        fn = getattr(synth, inst, None) or getattr(music, inst)
        if inst == 'strings': x = fn([(0, 1.4, m, .6)], 1.6, 8)
        elif inst == 'reed': x = fn([(0, 1., m, .6)], 1.2)
        elif inst == 'drone_glass': x = fn(m, 2.)
        else: x = fn(m, .6, .6)
        x = x if x.ndim == 1 else x; c, dom = cents(x[..., ns(.03):], m); res.setdefault(inst, []).append((abs(c), c, m))
    for k, q in sorted(res.items()): w = max(q); print(f'  {k:12s} {len(q):3d} pitches, mean {np.mean([a for a, _, _ in q]):4.1f} cents, worst {w[1]:+5.1f} at {nn(w[2])}')
    ok = bad = 0; miss = []
    for t0, sc, inst, t, d, m, v in notes:
        if d < .5 or v < .4 or m < 40 or inst in ('chop', 'reese'): continue
        a = ns(t0 + max(0, t) + .06); c, dom = cents(mus[:, a:a + ns(min(d, .8))], m)
        if abs(c) < 28 and dom > .02: ok += 1
        else: bad += 1; miss.append((sc, inst, round(t, 2), nn(m), round(c)))
    print(f'  long notes found in the mix at the written pitch: {ok} of {ok + bad}', 'e.g. missing ' + str(miss[:14]) if miss else '')


def harmony(notes, scenes):
    """what sounds together, on paper: semitones and tritones against the bass that last longer than a passing note"""
    for s in scenes:
        q = [(t, t + min(d, 2.5), m, i) for _, sc, i, t, d, m, v in notes if sc == s['id'] and i not in ('chop', 'drone_glass') and d > .12]; seen = {}
        for a in range(len(q)):
            for b in range(a + 1, len(q)):
                o = min(q[a][1], q[b][1]) - max(q[a][0], q[b][0]); iv = abs(round(q[a][2]) - round(q[b][2]))
                if o > .27 and iv % 12 in (1, 11) and iv < 26: lo, hi = sorted((q[a], q[b]), key=lambda z: z[2]); key = (round(max(q[a][0], q[b][0]), 1), nn(lo[2]), nn(hi[2])); seen[key] = max(seen.get(key, 0), round(o, 2))
        if seen: print(f"  {s['id']:8s}", ', '.join(f'{t:g}s {a}/{b} ({o:g})' for (t, a, b), o in sorted(seen.items())[:60]))


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--scene'); ap.add_argument('--file', default='mix'); ap.add_argument('--harmony', action='store_true'); ap.add_argument('--tuning', action='store_true'); ap.add_argument('-o'); o = ap.parse_args()
    tl = timeline(); scenes = tl['scenes']; x = sf.read(OUT / f'{o.file}.wav')[0].T; n = x.shape[1]
    print(f"{o.file}.wav {n / SR:.4f} s (timeline {tl['total']}), exact {n == round(tl['total'] * SR)}, nan {bool(np.isnan(x).any())}, clipped samples {int((np.abs(x) >= .9999).sum())}, dc {x.mean(1).round(6).tolist()}, {lufs(x):.1f} LUFS, true peak {dB(truepeak(x).max()):.2f} dBTP")
    print('scene     t0     int   max3s  max.4s  min3s   peak  centroid  <120Hz  .3-5k  corr  largest onsets (local s)')
    for s in scenes:
        if o.scene and s['id'] != o.scene: continue
        y = x[:, int(s['t0'] * SR):int(s['t1'] * SR)]; t, a = loudcurve(y, 3.); _, b = loudcurve(y, .4); c, lo, mid = centroid(y); r = (y[0] * y[1]).sum() / max(1e-9, math.sqrt((y[0] ** 2).sum() * (y[1] ** 2).sum())); q = a[(t > 1.5) & (t < s['t1'] - s['t0'] - 1.5)]
        print(f"{s['id']:8s} {s['t0']:6.1f} {lufs(y):6.1f} {q.max():6.1f} {b.max():6.1f} {q.min():6.1f} {dB(np.abs(y).max()):6.1f} {c:7.0f} {lo * 100:6.0f}% {mid * 100:5.0f}% {r:5.2f}  {' '.join(f'{p[0]:g}' for p in onsets(y))}")
    at = {s['id']: s['t0'] for s in scenes}; lv = lambda t, w=.1: loud(x[:, ns(t):ns(t) + ns(w)], w)
    mu = sf.read(OUT / 'music.wav')[0].T; lm = lambda t, w=.1: loud(mu[:, ns(t):ns(t) + ns(w)], w); print('dead stops (0.1 s before -> 0.05 s after -> 0.3 s after)      music alone')
    for sc, t in (('scroll', 12.5), ('zero', 3.4375), ('turbo', 8.5), ('loop', 12.5), ('burnout', 12.5)): T = at[sc] + t; print(f'  {sc:8s} {t:7.3f}: {lv(T - .105):6.1f} -> {lv(T + .05, .05):6.1f} -> {lv(T + .3):6.1f}      {lm(T - .105):6.1f} -> {lm(T + .03, .05):6.1f} -> {lm(T + .3):6.1f}')
    T = at['credits']; y = x[:, ns(T - 2.5):ns(T + 2)]; tj, lj = loudcurve(y, .4, .05); print('join again -> credits, 0.4 s level every 0.25 s from again 35:', ' '.join(f'{q:.0f}' for q in lj[::5]), f'| lowest {lj[:-4].min():.1f}, biggest move in 0.05 s {np.abs(np.diff(lj[4:-4])).max():.1f} dB')
    ck = clicks(x); print('clicks:', [(round(c - max(v for v in at.values() if v <= c), 2), max((v, k) for k, v in at.items() if v <= c)[1]) for c in ck][:40] or 'none')
    notes = cached_notes([s for s in scenes if not o.scene or s['id'] == o.scene])
    if o.tuning: print('tuning'); tuning(notes, sf.read(OUT / 'music.wav')[0].T)
    if o.harmony: print('semitones and major sevenths that last'); harmony(notes, [s for s in scenes if not o.scene or s['id'] == o.scene])
    s = next((s for s in scenes if s['id'] == o.scene), None); picture(x, scenes, s['t0'] if s else 0, s['t1'] if s else tl['total'], o.o or OUT / (f'check_{o.scene}.png' if s else 'check.png'))


if __name__ == '__main__': main()
