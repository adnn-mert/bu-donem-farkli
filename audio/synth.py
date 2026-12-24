"""Instruments and DSP for the film. Everything is synthesised here: no samples.

Conventions: 48 kHz float64. A "sound" is mono (n,) or stereo (2, n).
Every instrument returns a note whose loudest moment sits at REF LUFS for velocity 1, so track gains in dB mean something.
Pitch is midi (69 = A4 = 440 Hz) and may be fractional: the baglama uses a lowered B.
"""
import functools, math, os, pathlib, zlib
import numpy as np
from numba import njit
from scipy import signal, ndimage

SR = 48000
REF = -20.0
CACHE = pathlib.Path(__file__).resolve().parent / 'cache'
TAU = 2 * math.pi


def hz(m): return 440.0 * np.exp2((np.asarray(m, float) - 69) / 12)
def db(x): return 10.0 ** (x / 20)
def ns(t): return max(1, int(round(t * SR)))
def rng(*a): return np.random.default_rng(zlib.crc32(repr(a).encode()))
def mono(x): return x if x.ndim == 1 else x.mean(0)
def smooth01(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)


# ------------------------------------------------------------------ kernels
@njit(cache=True, fastmath=True)
def _modal(f, aL, aR, d, ph, n, sr):
    out = np.zeros((2, n))
    for k in range(len(f)):
        if f[k] >= sr * .45 or f[k] <= 0: continue
        w = 2 * np.pi * f[k] / sr; r = np.exp(-d[k] / sr)
        c = 2 * r * np.cos(w); r2 = r * r
        y1 = np.sin(ph[k] - w) / r; y2 = np.sin(ph[k] - 2 * w) / r2
        top = max(abs(aL[k]), abs(aR[k]))
        if top < 1e-9: continue
        m = min(n, int(np.log(top / 1e-7 + 1) / max(d[k], 1e-3) * sr) + 1)
        for i in range(m):
            y = c * y1 - r2 * y2
            out[0, i] += aL[k] * y; out[1, i] += aR[k] * y
            y2 = y1; y1 = y
    return out


@njit(cache=True, fastmath=True)
def _saw(f, ph, sr):
    out = np.empty(len(f))
    for i in range(len(f)):
        dt = f[i] / sr
        y = 2 * ph - 1
        if ph < dt: q = ph / dt; y -= q + q - q * q - 1
        elif ph > 1 - dt: q = (ph - 1) / dt; y -= q * q + q + q + 1
        out[i] = y
        ph += dt
        if ph >= 1: ph -= 1
    return out


@njit(cache=True, fastmath=True)
def _svf(x, fc, q, mode, sr):
    out = np.empty(len(x)); a = 0.; b = 0.; k = 1 / q
    for i in range(len(x)):
        g = np.tan(np.pi * min(fc[i], sr * .45) / sr)
        a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2
        v3 = x[i] - b; v1 = a1 * a + a2 * v3; v2 = b + a2 * a + a3 * v3
        a = 2 * v1 - a; b = 2 * v2 - b
        out[i] = v2 if mode == 0 else (v1 * k if mode == 1 else x[i] - k * v1 - v2)
    return out


@njit(cache=True, fastmath=True)
def _ks(exc, f, b, t60, off, t60off, sr):
    """Karplus-Strong with a one-pole loop filter, tuned (filter phase delay taken out), pitch may move."""
    n = len(f); M = 4096; buf = np.zeros(M); out = np.empty(n); lp = 0.; D = 100.; g = .99; m = len(exc)
    for i in range(n):
        if i % 16 == 0:
            w = 2 * np.pi * f[i] / sr
            pd = np.arctan2(b * np.sin(w), 1 - b * np.cos(w)) / w
            D = sr / f[i] - pd
            mag = (1 - b) / np.sqrt(1 - 2 * b * np.cos(w) + b * b)
            t = t60 if i < off else t60off
            g = min(10 ** (-3 / (f[i] * t)) / mag, .99997)
        ip = int(D); fr = D - ip
        s0 = buf[(i - ip + 1) % M]; s1 = buf[(i - ip) % M]; s2 = buf[(i - ip - 1) % M]; s3 = buf[(i - ip - 2) % M]
        x = (-fr * (fr - 1) * (fr - 2) / 6) * s0 + ((fr + 1) * (fr - 1) * (fr - 2) / 2) * s1 + (-(fr + 1) * fr * (fr - 2) / 2) * s2 + ((fr + 1) * fr * (fr - 1) / 6) * s3
        lp = (1 - b) * x + b * lp
        y = g * lp + (exc[i] if i < m else 0.)
        buf[i % M] = y; out[i] = y
    return out


@njit(cache=True, fastmath=True)
def _addv(f, amp, co, pw, ph, sr):
    """harmonic voice whose upper partials wake up with loudness (reed, brass, voice)"""
    n = len(f); K = len(co); out = np.empty(n); g = np.zeros(K)
    for i in range(n):
        if i % 32 == 0:
            a = max(amp[i], 1e-6)
            for k in range(K): g[k] = co[k] * a ** pw[k] if (k + 1) * f[i] < 19000 else 0.
        ph += f[i] / sr
        if ph > 1: ph -= 1
        x = 2 * np.pi * ph; c = 2 * np.cos(x); s1 = np.sin(x); s0 = 0.; y = 0.
        for k in range(K):
            y += g[k] * s1
            s2 = c * s1 - s0; s0 = s1; s1 = s2
        out[i] = y
    return out


@njit(cache=True, fastmath=True)
def _follow(x, att, rel, y0):
    out = np.empty(len(x)); y = y0
    for i in range(len(x)):
        y += (x[i] - y) * (att if x[i] > y else rel)
        out[i] = y
    return out


def follow(x, att, rel, y0=0.): return _follow(np.asarray(x, float), 1 - math.exp(-1 / (att * SR)), 1 - math.exp(-1 / (rel * SR)), y0)


# ------------------------------------------------------------------ filters
def sos(kind, f, g=0., q=.707):
    if kind in ('lp', 'hp', 'bp'):
        w = TAU * min(f, SR * .45) / SR; al = math.sin(w) / (2 * q); c = math.cos(w)
        b = {'lp': [(1 - c) / 2, 1 - c, (1 - c) / 2], 'hp': [(1 + c) / 2, -1 - c, (1 + c) / 2], 'bp': [al, 0, -al]}[kind]; a = [1 + al, -2 * c, 1 - al]
    else:
        A = 10 ** (g / 40); w = TAU * f / SR; al = math.sin(w) / (2 * q); c = math.cos(w); r = 2 * math.sqrt(A) * al
        if kind == 'pk': b, a = [1 + al * A, -2 * c, 1 - al * A], [1 + al / A, -2 * c, 1 - al / A]
        elif kind == 'ls': b = [A * (A + 1 - (A - 1) * c + r), 2 * A * (A - 1 - (A + 1) * c), A * (A + 1 - (A - 1) * c - r)]; a = [A + 1 + (A - 1) * c + r, -2 * (A - 1 + (A + 1) * c), A + 1 + (A - 1) * c - r]
        else: b = [A * (A + 1 + (A - 1) * c + r), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - r)]; a = [A + 1 - (A - 1) * c + r, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - r]
    return np.array([[b[0] / a[0], b[1] / a[0], b[2] / a[0], 1, a[1] / a[0], a[2] / a[0]]])


def eq(x, *bands):
    """eq(x, ('hp', 80), ('pk', 300, 4, 1.2), ('lp', 6000))"""
    if not bands: return x
    return signal.sosfilt(np.vstack([sos(b[0], b[1], *(b[2:] if b[0] not in ('lp', 'hp', 'bp') else [0, *b[2:]])) for b in bands]), x, axis=-1)


def svf(x, fc, q=.707, mode='lp'):
    fc = np.broadcast_to(np.asarray(fc, float), x.shape[-1:]).copy(); m = {'lp': 0, 'bp': 1, 'hp': 2}[mode]
    if x.ndim == 1: return _svf(np.ascontiguousarray(x), fc, q, m, SR)
    return np.stack([_svf(np.ascontiguousarray(c), fc, q, m, SR) for c in x])


def ramp(pts, n):
    """piecewise linear automation: [(t, v), ...] seconds"""
    return np.interp(np.arange(n) / SR, [p[0] for p in pts], [p[1] for p in pts])


# ------------------------------------------------------------------ loudness
_K = np.array([[1.53512485958697, -2.69169618940638, 1.19839281085285, 1, -1.69065929318241, .73248077421585], [1, -2, 1, 1, -1.99004745483398, .99007225036621]])
def kweight(x): return signal.sosfilt(_K, x, axis=-1)


def energy(x):
    y = kweight(x); return y * y if y.ndim == 1 else (y * y).sum(0)


def loud(x, win=.2):
    """loudest window in LUFS"""
    e = energy(x); w = min(len(e), ns(win)); c = np.concatenate([[0.], np.cumsum(e)])
    return -.691 + 10 * math.log10(max((c[w:] - c[:-w]).max() / ns(win), 1e-12))


def ref(x, win=.2, to=REF, head=None): return x * db(to - loud(x if head is None else x[..., :ns(head)], win))          # head: struck and plucked sounds are loudest at once


def lufs(x, block=.4, hop=.1):
    """integrated loudness, BS.1770 gating"""
    e = energy(x); w = ns(block); h = ns(hop); c = np.concatenate([[0.], np.cumsum(e)]); i = np.arange(0, max(1, len(e) - w + 1), h)
    p = (c[np.minimum(i + w, len(e))] - c[i]) / w; p = p[p > 10 ** ((-70 + .691) / 10)]
    if not len(p): return -120.
    p = p[p > p.mean() * .1]; return -.691 + 10 * math.log10(p.mean())


def st(sig, pan=0.):
    """mono to stereo, constant power; stereo gets balance"""
    a = (np.clip(pan, -1, 1) + 1) * math.pi / 4
    if sig.ndim == 1: return np.stack([sig * math.cos(a), sig * math.sin(a)])
    return np.stack([sig[0] * min(1, math.cos(a) * 1.41421), sig[1] * min(1, math.sin(a) * 1.41421)])


def fade(x, a=.003, r=.01):
    x = x.copy(); n = x.shape[-1]; i = min(n, ns(a)); j = min(n, ns(r))
    x[..., :i] *= smooth01(np.arange(i) / i); x[..., n - j:] *= smooth01(np.arange(j, 0, -1) / j); return x


def noise(n, *s): return rng('noise', *s).standard_normal(n)
def tt(n): return np.arange(n) / SR
def wander(n, rate, *s, R=SR, h=24):
    """slow smooth random curve, about -1..1"""
    k = int((n + h) / R * rate) + 4; p = np.clip(rng('wander', *s).standard_normal(k) * .6, -1.2, 1.2); h = 24; x = np.arange(0, n + h, h) / R * rate; i = x.astype(int); f = smooth01(x - i)
    return np.interp(np.arange(n), np.arange(len(x)) * h, p[i] * (1 - f) + p[i + 1] * f)


def modal(f, a, d, dur, ph=None, pan=None):
    f = np.asarray(f, float); a = np.broadcast_to(np.asarray(a, float), f.shape); d = np.broadcast_to(np.asarray(d, float), f.shape)
    ph = np.zeros(len(f)) if ph is None else np.asarray(ph, float); p = np.zeros(len(f)) if pan is None else np.asarray(pan, float); q = (p + 1) * math.pi / 4
    return _modal(f, a * np.cos(q), a * np.sin(q), d.copy(), ph, ns(dur), SR)


# ------------------------------------------------------------------ rooms
@functools.lru_cache(None)
def body(kind):
    """short impulse response of a wooden body: a handful of resonances and the direct sound"""
    lo, hi, k, dec, amt = {'guitar': (95, 3800, 34, 75, .20), 'saz': (170, 5200, 40, 95, .24), 'violin': (270, 5200, 36, 150, .30), 'bass': (62, 1600, 26, 60, .26), 'uke': (240, 4200, 30, 110, .26), 'board': (110, 3400, 46, 70, .5), 'desk': (90, 2600, 30, 85, .6), 'box': (300, 6000, 28, 120, .3)}[kind]
    r = rng('body', kind); f = np.geomspace(lo, hi, k) * np.exp(r.normal(0, .06, k)); a = r.uniform(.4, 1, k) * (f / lo) ** -.45 * np.where(r.random(k) > .5, 1, -1)
    x = mono(modal(f, a, dec * (f / 300) ** .35, .25, r.uniform(0, TAU, k))); x *= amt / math.sqrt((x * x).sum()); x[0] += 1; return x


def embody(x, kind): return signal.oaconvolve(x, body(kind) if x.ndim == 1 else body(kind)[None], axes=-1)[..., :x.shape[-1]]


ROOMS = {  # t60, predelay, highs, early level, low cut
    'room': (.55, .004, .55, .9, 160), 'studio': (.9, .010, .7, .5, 180), 'plate': (1.6, .012, 1.0, .1, 240), 'hall': (2.3, .022, .62, .4, 170),
    'big': (4.2, .030, .5, .25, 190), 'night': (6.5, .040, .35, .1, 160), 'tile': (1.3, .006, 1.1, .8, 200)}
@functools.lru_cache(None)
def room(kind):
    f = CACHE / f'room-{kind}-{zlib.crc32(repr(ROOMS[kind]).encode()):08x}.npy'
    if f.exists(): return np.load(f)
    x = _room(kind); f.parent.mkdir(exist_ok=True); g = f.with_name(f'{f.stem}.{os.getpid()}.npy'); np.save(g, x); os.replace(g, f); return x
def _room(kind):
    t60, pre, hi, early, cut = ROOMS[kind]; n = ns(t60 * 1.15); t = tt(n); out = []
    for ch in 'LR':
        r = rng('ir', kind, ch); X = np.fft.rfft(r.standard_normal(n)); F = np.fft.rfftfreq(n, 1 / SR); x = np.zeros(n)
        c = np.array([80, 160, 320, 640, 1280, 2560, 5120, 10240, 20480.]); m = np.array([1.15, 1.15, 1.1, 1.05, 1, .85, .62, .4, .22]) * np.array([1, 1, 1, 1, 1, hi ** .3, hi ** .6, hi, hi])
        L = np.log2(np.maximum(F, 20)); C = np.log2(c)
        for i in range(len(c)):
            w = np.clip(1 - np.abs(L - C[i]), 0, 1)
            if i == 0: w = np.where(L < C[0], 1, w)
            x += np.fft.irfft(X * w, n) * np.exp(-6.91 * t / (t60 * m[i]))
        x *= 1 - np.exp(-t / (.004 + .006 * t60))
        x /= math.sqrt((x * x).sum())
        if early:
            e = np.zeros(n)
            for k in range(14):
                q = ns(.003 + .055 * (k / 14) ** 1.3 * min(1.3, .5 + t60 / 3) + r.uniform(0, .004)); e[min(q, n - 1)] += r.choice([-1, 1]) * .85 ** k
            e = eq(e, ('lp', 5200 * hi + 1500)); x += early * e / math.sqrt((e * e).sum())
        x = eq(x, ('hp', cut)); x /= math.sqrt((x * x).sum()); out.append(np.concatenate([np.zeros(ns(pre)), x]))
    return np.stack(out)


def reverb(x, kind): return signal.oaconvolve(st(x) if x.ndim == 1 else x, room(kind), axes=-1)


# ------------------------------------------------------------------ keys and bells
def vgain(v): return max(v, 0.) ** 1.35


def piano(m, dur, v=.6, soft=.6, key=0, ring=1.):
    """felt piano: inharmonic partials, two strings with a fast and a slow decay, hammer thump, damper. soft 1 = thick felt"""
    f0 = float(hz(m)); r = rng('piano', round(m * 100), key); K = int(min(44, 15000 / f0)); k = np.arange(1, K + 1)
    B = 1.6e-4 * 2 ** (max(m - 45, 0) / 12 * .75); fk = k * f0 * np.sqrt(1 + B * k * k)
    fc = (520 + 3600 * v ** 1.4) * (1.45 - soft) + f0 * 1.1
    a = np.abs(np.sin(np.pi * k * .118)) * k ** -.55 * np.exp(-(fk / fc) ** 1.05) * np.exp(r.normal(0, .16, K))
    d = (.28 + .42 * (f0 / 262) ** .75 + .42 * (fk / 1000) ** 1.05) / ring
    L = min(dur + .9, 7.5 / d[0] + .3); n = ns(L); de = r.uniform(.35, .8) / 1200 * math.log(2)
    F = np.concatenate([fk * (1 - de), fk * (1 + de)]); A = np.concatenate([a * .8, a * .5]); D = np.concatenate([d * 2.1, d * .72])
    p0 = np.clip((m - 64) / 40, -.55, .55); P = np.concatenate([p0 - .28 + r.normal(0, .22, K), p0 + .28 + r.normal(0, .22, K)]).clip(-.95, .95)
    x = modal(F, A, D, L, np.concatenate([r.uniform(-.5, .5, K), r.uniform(-.9, .9, K)]), P)
    t = tt(n); x *= 1 - np.exp(-t / (.0012 + .0022 * soft))
    pk = np.abs(x[:, :ns(.08)]).max() if n > ns(.08) else np.abs(x).max()
    tf = np.array([78, 118, 171, 242, 330, 470, 760.]); th = modal(tf * r.uniform(.96, 1.04, 7), np.array([1, .9, .8, .6, .4, .25, .1]), 34 + tf * .06, min(L, .22), r.uniform(0, 1, 7), r.uniform(-.5, .5, 7))
    nz = eq(noise(ns(.05), m, key), ('bp', 900 + 900 * v, .7)) * np.exp(-tt(ns(.05)) / .007)
    x[:, :th.shape[1]] += th * pk * (.045 + .05 * v) * (.6 + soft); q = min(n, ns(.05)); x[:, :q] += nz[:q] * pk * .03
    rel = np.where(t > dur, np.exp(-(t - dur) / (.085 + .1 * max(0, (60 - m) / 24))), 1.); return ref(fade(x * rel, .0002, .02), head=.45) * vgain(v)


def bars_(m, dur, v, ratios, amps, t60, hard, key, name, click=.05, width=.25):
    f0 = float(hz(m)); r = rng(name, round(m * 100), key); R = np.array(ratios); a = np.array(amps) * np.where(np.arange(len(R)) > 0, (.35 + v) * hard, 1) * r.uniform(.85, 1.15, len(R)); d = 6.91 / (np.array(t60) * (880 / f0) ** .35)
    f = np.concatenate([f0 * R, f0 * R * (1 + r.uniform(4e-4, 9e-4))]); L = min(dur, 7.5 / d.min())
    x = modal(f, np.concatenate([a * .62, a * .38]), np.concatenate([d, d]), L, r.uniform(0, 1.5, len(f)), np.concatenate([np.full(len(R), -width), np.full(len(R), width)]))
    q = min(x.shape[1], ns(.03)); x[:, :q] += eq(noise(ns(.03), name, m, key), ('bp', 3200, .8))[:q] * np.exp(-tt(q) / .004) * click * np.abs(x).max(); return ref(fade(x, .0004, .09), head=.45) * vgain(v)


def glock(m, dur=3., v=.6, key=0): return bars_(m, dur, v, [1, 2.756, 5.404, 8.933], [1, .42, .2, .07], [2.6, 1.1, .45, .2], 1., key, 'glock', .07)
def celesta(m, dur=2.5, v=.6, key=0): return bars_(m, dur, v, [1, 2.002, 3.01, 4.02, 6.6], [1, .10, .06, .22, .05], [1.9, 1.1, .7, .4, .12], .9, key, 'celesta', .10)
def musicbox(m, dur=2.5, v=.6, key=0): return bars_(m, dur, v, [1, 2.003, 3.9, 6.27, 10.8, 17.5], [1, .16, .10, .34, .10, .06], [1.9, 1.0, .5, .55, .2, .08], 1., key, 'mbox', .22)
def marimba(m, dur=1.6, v=.6, key=0): return bars_(m, dur, v, [1, 3.93, 9.3, 14.], [1, .20, .06, .02], [.75, .22, .08, .04], 1., key, 'marimba', .12)


def epiano(m, dur, v=.6, key=0):
    """tine piano: gentle FM, bark with velocity"""
    f0 = float(hz(m)); L = min(dur + .5, 5.5); n = ns(L); t = tt(n); I = (.35 + 1.5 * v) * np.exp(-t / .35) * min(1, 500 / f0) + .12
    x = np.sin(TAU * f0 * t + I * np.sin(TAU * f0 * t + .3)) * np.exp(-t * (.75 + f0 / 900)) + .10 * v * np.sin(TAU * f0 * 14.02 * t) * np.exp(-t / .045) * (f0 * 14 < 16000) + .25 * np.sin(TAU * f0 * 1.0015 * t) * np.exp(-t * .7)
    x *= (1 - np.exp(-t / .0018)) * np.where(t > dur, np.exp(-(t - dur) / .09), 1); return ref(fade(x, .001, .03), head=.45) * vgain(v)


# ------------------------------------------------------------------ plucked strings
def _exc(f0, v, pos, hard, nz, *s):
    """a finger or plectrum leaving the string: a pulse, its inverted echo from the pluck point, a little noise"""
    N = SR / f0; n = int(N) + ns(.004); x = np.zeros(n); r = rng('exc', *s); p = max(2, int(N * pos)); x[0] = 1; x[p] -= .96
    w = noise(n, *s) * np.exp(-np.arange(n) / (N * .5)); w[p:] -= .8 * w[:-p].copy(); x += nz * w * .16
    return eq(x, ('lp', min(18000, hard * (.45 + v)), .6))


def pluck(m, dur, v=.6, t60=2.5, b=.25, pos=.17, hard=5000, nz=.5, off60=.12, tilt=.9, det=.8, bend=None, key=0, name='pluck'):
    """two polarisations of one string; bend = [(t, semitones), ...]"""
    f0 = float(hz(m)); n = ns(min(dur + .5, t60 * 1.15 + .2)); f = np.full(n, f0)
    if bend: f = f0 * 2 ** (ramp(bend, n) / 12)
    f = f * (1 + .0018 * v * np.exp(-tt(n) / .06)); e = _exc(f0, v, pos, hard, nz, name, round(m * 100), key); off = ns(dur); c = 2 ** (det / 1200)
    x = .62 * _ks(e, f / c, b, t60, off, off60, SR) + .38 * _ks(e, f * c, b * .8, t60 * .55, off, off60, SR)
    if tilt: x = tilt * signal.lfilter([1 - math.exp(-TAU * f0 * .8 / SR)], [1, -math.exp(-TAU * f0 * .8 / SR)], x) * 2.2 + (1 - tilt) * x
    return fade(x, .0002, .03)


def pizz(m, dur=.5, v=.6, key=0, bend=None, t60=None):
    """a small section playing pizzicato"""
    r = rng('pizz', m, key); L = max(dur, .3) + .5; out = np.zeros((2, ns(L) + ns(.05))); T = t60 or (.62 * 2 ** (-(m - 57) / 24))
    for i in range(3):
        x = pluck(m + r.normal(0, .035), dur, v, T * r.uniform(.85, 1.15), .42, .24 + .03 * i, 2300, .35, .07, .85, 1.5, bend, key * 7 + i, 'pizz'); q = ns(abs(r.normal(0, .005))); y = st(x, (i - 1) * .35)
        k = min(y.shape[1], out.shape[1] - q); out[:, q:q + k] += y[:, :k]
    return ref(embody(out, 'violin'), .15, head=.4) * vgain(v)


def guitar(m, dur, v=.6, key=0, mute=False, kind='guitar'):
    if kind == 'uke': x = pluck(m, dur, v, 1.1, .38, .2, 3200, .4, .08, .8, .8, None, key, 'uke')
    elif mute: x = pluck(m, .07, v, .5, .22, .12, 7000, .8, .045, .35, .8, None, key, 'chick')
    else: x = pluck(m, dur, v, 3.2 * 2 ** (-(m - 57) / 26), .2, .16, 5200, .5, .1, .7, .7, None, key, 'gtr')
    return ref(embody(x, kind), .15, head=.4) * vgain(v)


def saz(m, dur, v=.6, key=0, grace=None, vib=0., course=(0, 0, -12), up=False, t60=3.6, bend=None):
    """baglama: a steel course struck by a thin plectrum. grace = semitones hammered from; the strings are hit one after another"""
    r = rng('saz', round(m * 100), key); L = min(dur + .55, 5.); n = ns(L); out = np.zeros((2, n + ns(.04))); t = tt(n); b0 = np.zeros(n)
    if grace: b0 += grace * (1 - smooth01((t - .075) / .012))
    if bend: b0 += ramp(bend, n)
    if vib: b0 += vib * np.sin(TAU * 5.4 * t + 1) * smooth01((t - .25) / .4)
    order = list(course)[::-1] if up else list(course)
    for i, o in enumerate(order):
        mm = m + o; f0 = float(hz(mm)); f = f0 * 2 ** ((b0 + r.normal(0, .022)) / 12) * (1 + .0016 * v * np.exp(-t / .05)); T = t60 * 2 ** (-(mm - 57) / 30) * r.uniform(.9, 1.1)
        e = _exc(f0, v, .105 + .012 * r.normal(), 9500, .75, 'saz', mm, key, i); x = .66 * _ks(e, f, .13, T, ns(dur), .11, SR) + .34 * _ks(e, f * 1.0006, .2, T * .45, ns(dur), .11, SR)
        k = 1 - math.exp(-TAU * f0 / SR); x = .75 * signal.lfilter([k], [1, k - 1], x) * 2.4 + .25 * x
        g = (.62 if o < 0 else 1.) * r.uniform(.88, 1.1); q = ns(i * (.0035 + .003 * r.random()) * (1.2 - .5 * v)); y = st(x * g, -.3 + .3 * i); out[:, q:q + n] += y
    c = ns(.035); tap = eq(noise(c, 'tez', key, m), ('bp', 2600, .8)) * np.exp(-tt(c) / .0045); out[:, :c] += tap * np.abs(out).max() * .085 * (.5 + v)
    return ref(fade(embody(out, 'saz'), .0002, .05), head=.5) * vgain(v)


def upright(m, dur, v=.6, key=0, bend=None):
    """double bass, plucked: slow bloom, finger noise, growl"""
    x = pluck(m, dur, v, 1.7, .62, .2, 900, .5, .09, .75, 1.2, bend or [(0, -.35), (.05, 0)], key, 'upr'); x = embody(x, 'bass'); n = len(x)
    c = min(n, ns(.05)); x[:c] += eq(noise(c, 'fing', key), ('bp', 700, .8)) * np.exp(-tt(c) / .01) * np.abs(x).max() * .07; return ref(np.tanh(x / np.abs(x).max() * 1.3), .2) * vgain(v)


def ebass(m, dur, v=.6, key=0, bright=.5):
    """finger-to-slap electric bass with a sine underneath"""
    x = pluck(m, dur, v, 1.9, .3, .13, 2600 + 5200 * bright, .5, .05, .7, .5, None, key, 'ebass'); n = len(x); x /= np.abs(x).max(); t = tt(n)
    s = np.sin(TAU * float(hz(m)) * t) * np.exp(-t * 1.4) * np.where(t > dur, np.exp(-(t - dur) / .03), 1) * (1 - np.exp(-t / .004)); return ref(fade(np.tanh(1.7 * x) * .55 + s * .6, .0005, .02), .15) * vgain(v)


# ------------------------------------------------------------------ sustained voices
def curves(notes, n, port=.07, att=.07, rel=.16, vib=.14, vrate=5.6, vdelay=.16, jit=0., dip=.72, r=None):
    """notes [(t, dur, midi, vel), ...] of one line -> pitch in midi (with glides and vibrato) and loudness"""
    r = r or rng('c'); N = n; h = 16; R = SR / h; n = n // h + 2; ks = lambda q: max(1, int(q * R))                     # drawn 3000 times a second, then interpolated
    p = np.empty(n); tg = np.zeros(n); vd = np.zeros(n); notes = sorted(notes); t = np.arange(n) / R; pm = notes[0][2]; p[:] = pm; pe = -9.
    for t0, d, m, v in notes:
        a = max(0, t0 + (r.normal(0, jit) if jit else 0)); i = min(n, int(a * R)); j = min(n, int((a + d) * R)); leg = a - pe < .06
        if leg:
            q = max(0, i - int(port * .45 * R)); e = min(n, i + int(port * .55 * R)); p[q:e] = pm + (m - pm) * smooth01(np.arange(e - q) / max(1, e - q)); p[e:] = m
            k = min(n, i + ks(.03)); tg[max(0, i - ks(.02)):k] *= dip; tg[i:j] = v; tg[i:min(j, i + ks(.022))] = v * dip
        else: p[i:] = m; tg[i:j] = v
        w = np.arange(j - i) / R; vd[i:j] = smooth01((w - vdelay) / .3) * min(1, d / .35); pm = m; pe = a + d
    fo = lambda x, a, b: _follow(x, 1 - math.exp(-1 / (a * R)), 1 - math.exp(-1 / (b * R)), 0.); wa = lambda q, *s: wander(n, q, *s, R=R, h=1)
    amp = fo(tg, att, rel); vd = fo(vd, .06, .06); ph = TAU * vrate * t + r.uniform(0, TAU) + 1.2 * wa(1.1, r.integers(1 << 30)); p = p + vib * vd * np.sin(ph) + .025 * wa(2.3, r.integers(1 << 30))
    x = np.arange(N); g = np.arange(n) * h; return np.interp(x, g, p), np.interp(x, g, amp)


def strings(notes, L, players=8, port=.07, att=.08, rel=.2, vib=.16, width=.8, bright=1., key=0, body_=True, v0=None):
    """a bowed section playing one line; every player has his own timing, pitch, vibrato and seat"""
    n = ns(L); out = np.zeros((2, n)); r = rng('str', key, len(notes), notes[0][2]); A = None
    for i in range(players):
        p, amp = curves(notes, n, port * r.uniform(.8, 1.25), att * r.uniform(.8, 1.3), rel, vib * r.uniform(.7, 1.25), r.uniform(5.1, 6.2), .16, .009, r=r)
        x = _saw(hz(p + r.normal(0, .045)), r.random(), SR) * amp; out += st(x, width * (2 * (i + .5) / players - 1)); A = amp if A is None else A
    top = max(1e-6, A.max()); lp = 1100 + 6400 * bright * (A / top) ** .8 * min(1, .45 + top * .7); out = svf(out, lp, .6)
    out += eq(rng('bow', key).standard_normal((2, n)), ('bp', 3300, .6)) * A * .035
    if body_: out = eq(out, ('hp', 150), ('pk', 290, 3.5, 2), ('pk', 480, 3, 2.2), ('pk', 1050, 2, 1.6), ('pk', 1700, -3, 1.4), ('pk', 2900, 3.5 * bright, 1.1), ('lp', 11000))
    return ref(fade(out, .002, .05), .4) * vgain(top if v0 is None else v0)


def reed(notes, L, port=.035, att=.03, rel=.07, vib=.05, key=0, kind='bcl'):
    """harmonic voices with breath: bcl (bass clarinet), brass, toy (little tin trumpet), whistle, harm (harmonium)"""
    n = ns(L); r = rng('reed', key, kind); K = {'bcl': 24, 'brass': 22, 'toy': 22, 'whistle': 3, 'harm': 26}[kind]; k = np.arange(1, K + 1)
    p, amp = curves(notes, n, port, att, rel, vib, {'whistle': 5.2, 'toy': 6.6}.get(kind, 5.), .2, .003, .8, r=r); top = max(1e-6, max(q[3] for q in notes)); a = amp / top
    if kind == 'bcl': co = np.where(k % 2 == 1, 1., .16 + .03 * k) * k ** -.95 * np.exp(-k / 11); pw = 1 + .13 * (k - 1); br = .05
    elif kind == 'brass': co = k ** -.55 * np.exp(-k / 9); pw = 1 + .30 * (k - 1); br = .015
    elif kind == 'toy': co = np.exp(-((k - 5) / 4.) ** 2) + .4 / k; pw = 1 + .16 * (k - 1); br = .02
    elif kind == 'harm': co = k ** -.75 * np.exp(-k / 12); pw = np.ones(K); br = .02
    else: co = np.array([1, .06, .015]); pw = np.ones(3); br = .10
    x = _addv(hz(p), a * (.55 + .45 * top) if kind in ('brass', 'bcl') else a, co, pw, r.random(), SR); f = hz(p)
    w = rng('br', key).standard_normal(n); x += (svf(w, f * (1.0 if kind == 'whistle' else 2.2), 6 if kind == 'whistle' else 1.2, 'bp')) * a * br * (4 if kind == 'whistle' else 1.4)
    if kind == 'bcl': x = eq(x, ('pk', 330, 3, 1.4), ('pk', 1500, 3, 1.5), ('lp', 5200))
    if kind == 'toy': x = eq(x, ('hp', 380), ('pk', 1250, 3, 1.5), ('pk', 2600, -3, 1), ('lp', 4200))
    return ref(fade(x, .001, .03), .2) * vgain(top)


def pad(ms, L, v=.5, att=.8, rel=1.5, cut=(700, 1600), key=0, air=.02, spread=.12, sub=False):
    """warm analogue-style chord: slow detuned saws through a breathing filter; ends rel seconds after L"""
    n = ns(L + rel); t = tt(n); out = np.zeros((2, n)); r = rng('pad', key, tuple(np.round(ms, 2)))
    for m in ms:
        for s in range(4):
            out += st(_saw(hz(m + spread * (s - 1.5) / 1.5 * .8 + .03 * wander(n, .6, key, m, s)), r.random(), SR), -.9 + .6 * s) * (60 / max(m, 40)) ** .6
    out = svf(out, cut[0] + (cut[1] - cut[0]) * smooth01(t / max(att * 1.6, .01)) * (1 + .15 * wander(n, .4, key)), .6); out = eq(out, ('hp', 90 if not sub else 35)) + eq(r.standard_normal((2, n)), ('bp', 2500, .5)) * air * .05
    e = smooth01(t / att) * np.where(t > L, np.exp(-(t - L) / (rel * .28)), 1); return ref(fade(out * e, .002, .05), .4) * vgain(v)


def supersaw(m, dur, v=.6, cut=5200, key=0, glide=None, rel=.08, det=.16, att=.004):
    n = ns(dur + rel * 5); t = tt(n); r = rng('ss', m, key); out = np.zeros((2, n)); p = np.full(n, float(m))
    if glide is not None: p += (glide - m) * np.exp(-t / .022)
    for i in range(7): out += st(_saw(hz(p + det * (i - 3) / 3 * (1 + .1 * r.normal())), r.random(), SR), [0, -.5, .5, -.8, .8, -.95, .95][i]) * (1 if i == 0 else .72)
    e = (1 - np.exp(-t / att)) * np.where(t > dur, np.exp(-(t - dur) / rel), 1); out = svf(out, 500 + cut * (.45 + .55 * np.exp(-t / .16)), .75); return ref(eq(fade(out * e, .0005, .02), ('hp', 160)), .15) * vgain(v)


def sawpluck(m, dur=.12, v=.6, cut=3600, key=0, res=1.6):
    n = ns(dur + .22); t = tt(n); r = rng('sp', m, key); x = _saw(np.full(n, float(hz(m - .05))), r.random(), SR) + _saw(np.full(n, float(hz(m + .05))), r.random(), SR)
    x = svf(x, 250 + cut * np.exp(-t / .055), res) * (1 - np.exp(-t / .0012)) * np.exp(-t / (.05 + dur * .8)); return ref(fade(x, .0003, .02), .1) * vgain(v)


def reese(notes, L, v=.6, cut=(300, 1400), key=0):
    """drum and bass bass: a clean mono sine, and detuned saws growling above it"""
    n = ns(L); r = rng('reese', key); p, a = curves([(t, d, m, 1) for t, d, m in notes], n, .05, .006, .05, 0, r=r); f = hz(p); ph = np.cumsum(f) / SR
    s = np.sin(TAU * ph) * a; g = _saw(f * 1.006, .1, SR) + _saw(f * .994, .6, SR) + .6 * _saw(f * 2.004, .3, SR); mv = .5 + .5 * np.sin(TAU * 1.6 * tt(n) - 1.5)
    g = svf(np.tanh(1.4 * g), cut[0] + (cut[1] - cut[0]) * mv, 1.1) * a; g = eq(g, ('hp', 110)); w = np.stack([g, signal.lfilter([.6, 0], [1], np.roll(g, 340)) + .4 * g]); return ref(st(s * .9) + .42 * w, .3) * vgain(v)


# ------------------------------------------------------------------ drums
def _env(n, d): return np.exp(-tt(n) / d)
def drum(x, v, win=.06): return ref(fade(x, .0002, .01), win, head=.4) * vgain(v)


def kick(v=.8, kind='disco', key=0):
    lo, hi, sw, dec, ck, L = {'disco': (52, 190, .022, .17, .5, .42), 'dnb': (56, 240, .016, .12, .8, .32), 'soft': (50, 120, .03, .16, .1, .45), 'wall': (47, 90, .035, .22, .0, .5)}[kind]; n = ns(L); t = tt(n)
    x = np.sin(TAU * np.cumsum(lo + hi * np.exp(-t / sw)) / SR) * np.exp(-(t / dec) ** 1.3); c = eq(noise(n, 'k', key), ('bp', 3400, .7)) * _env(n, .004); x = np.tanh(1.8 * x) * .8 + ck * .5 * c
    if kind == 'soft': x = eq(x, ('lp', 900))
    return drum(x, v)


def snare(v=.8, kind='disco', key=0):
    r = rng('sn', kind, key); n = ns({'dnb': .28, 'rim': .12, 'lofi': .3}.get(kind, .32)); t = tt(n)
    if kind == 'rim': return drum(mono(modal([420, 870, 1650, 2500], [1, .8, .7, .3], [70, 90, 120, 150], .12, r.uniform(0, 3, 4))) + eq(noise(n, 'r', key), ('hp', 2500)) * _env(n, .004) * .25, v)
    f = {'dnb': 208, 'lofi': 172}.get(kind, 188) * r.uniform(.985, 1.015); b = np.sin(TAU * np.cumsum(f * (1 + .7 * np.exp(-t / .008))) / SR) * _env(n, .05) + .5 * np.sin(TAU * f * 1.72 * t) * _env(n, .035)
    w = eq(noise(n, 'w', key), ('hp', 1400), ('pk', 4500, 4, .8)) * (_env(n, .075 if kind != 'dnb' else .06) + .5 * _env(n, .012)); x = b * .8 + w * .55
    if kind == 'lofi': x = eq(np.tanh(1.5 * x), ('lp', 3000))
    return drum(np.tanh(1.3 * x), v)


def clap(v=.8, key=0):
    r = rng('clap', key); n = ns(.32); out = np.zeros((2, n))
    for c in range(2):
        e = sum(np.where(tt(n) >= d, np.exp(-(tt(n) - d) / (.006 if i < 3 else .055)), 0) * (.8 if i < 3 else 1) for i, d in enumerate([0, .0095 + .002 * r.random(), .019 + .003 * r.random(), .0275])); out[c] = eq(r.standard_normal(n), ('hp', 700), ('bp', 1500, .7)) * e + .3 * eq(r.standard_normal(n), ('bp', 3300, .8)) * e
    return drum(out, v)


@functools.lru_cache(256)
def _metal(lo, hi, k, dec, L, key):
    r = rng('metal', lo, key); f = np.exp(r.uniform(math.log(lo), math.log(hi), k)); return modal(f, r.uniform(.3, 1, k), 1 / (dec * r.uniform(.5, 1.5, k) * (lo * 1.5 / f) ** .3), L, r.uniform(0, 6, k), r.uniform(-.6, .6, k))
def hat(v=.5, open_=False, key=0):
    d = .14 if open_ else .022; L = .5 if open_ else .1; n = ns(L); x = _metal(5200, 15500, 70, d, L, key % 6) * .25 + eq(rng('h', key).standard_normal((2, n)), ('hp', 7500)) * _env(n, d * .8) * .5; return drum(eq(x, ('hp', 5500), ('lp', 15000)), v, .03)
def cym(v=.6, L=3.2, key=0, dark=1.): return drum(eq(_metal(700, 13500, 150, L * .22, L, key % 4) * .35 + eq(rng('c', key).standard_normal((2, ns(L))), ('hp', 3800)) * _env(ns(L), L * .17) * .5, ('hp', 500), ('lp', 13000 * dark)), v, .12)
def shaker(v=.4, key=0, L=.075): n = ns(L); t = tt(n); return drum(eq(noise(n, 'shk', key % 9), ('hp', 4200), ('pk', 7800, 5, 1.2)) * smooth01(t / (L * .35)) * np.exp(-np.maximum(0, t - L * .35) / (L * .22)), v, .03)
def tamb(v=.4, key=0): n = ns(.2); return drum(_metal(4800, 14000, 44, .055, .2, 40 + key % 5) * .4 + eq(noise(n, 'tam', key), ('hp', 6000)) * _env(n, .02) * .25, v, .03)


def darbuka(kind='dum', v=.6, key=0):
    """goblet drum: dum (open bass), tek (rim, bright), ka (softer tek)"""
    r = rng('dar', kind, key)
    if kind == 'dum': n = ns(.45); t = tt(n); x = np.sin(TAU * np.cumsum(96 * (1 + .55 * np.exp(-t / .014))) / SR) * _env(n, .11) + .16 * np.sin(TAU * 231 * t) * _env(n, .06) + eq(noise(n, 'd', key), ('bp', 700, .8)) * _env(n, .008) * .35
    else:
        k = 1. if kind == 'tek' else .82; n = ns(.2); x = mono(modal(np.array([372, 640, 905, 1490, 2350, 3700]) * k * r.uniform(.985, 1.015), [.7, .8, 1, .8, .55, .3], [34, 30, 34, 42, 60, 85], .2, r.uniform(0, 6, 6))) + eq(noise(n, 't', key), ('hp', 2800)) * _env(n, .006) * .5
    return drum(x, v, .08)


def brush(v=.4, L=.35, key=0, tap=False):
    n = ns(L); t = tt(n); w = rng('bru', key).standard_normal((2, n)) * (1 + .4 * wander(n, 60, key)); x = eq(w, ('hp', 900), ('bp', 3800, .45)); e = np.exp(-t / .035) if tap else np.sin(np.pi * np.clip(t / L, 0, 1)) ** 1.4 * (1 - .5 * t / L); return drum(x * e, v, .1)


# ------------------------------------------------------------------ mix
@njit(cache=True)
def _release(g, k):
    y = 1.
    out = np.empty(len(g))
    for i in range(len(g)):
        y = g[i] if g[i] < y else y + (g[i] - y) * k
        out[i] = y
    return out


_TP = np.stack([np.sinc(np.arange(-7, 9) - q) * np.cos(np.pi * (np.arange(-7, 9) - q) / 17) ** 2 for q in (.25, .5, .75)])
@njit(cache=True, fastmath=True)
def _tp(x, h, out):
    n = len(x); K = h.shape[1]
    for i in range(n):
        m = abs(x[i])
        if i >= 8 and i < n - 9:
            for p in range(h.shape[0]):
                y = 0.
                for k in range(K): y += h[p, k] * x[i - 7 + k]
                m = max(m, abs(y))
        if m > out[i]: out[i] = m
def truepeak(x):
    """per-sample peak of the 4x interpolated signal"""
    out = np.zeros(x.shape[1])
    for c in x: _tp(np.ascontiguousarray(c, dtype=np.float64), _TP, out)
    return out


def limiter(x, ceil=-1.2, look=.004, rel=.09, true=True):
    tp = truepeak(x) if true else np.abs(x).max(0); g = np.minimum(1., db(ceil) / np.maximum(tp, 1e-9)); w = ns(look) | 1
    g = ndimage.minimum_filter1d(g, 2 * w + 1); g = _release(g, 1 - math.exp(-1 / (rel * SR))); h = np.hanning(w + 2)[1:-1]; g = ndimage.convolve1d(g, h / h.sum(), mode='nearest'); return x * g, g


def compress(x, thr=-20., ratio=2., att=.02, rel=.2, knee=8., side=None):
    s = side if side is not None else x; e = energy(s); l = 10 * np.log10(follow(e, att, rel) + 1e-9) - .7; o = l - thr
    red = np.where(o < -knee / 2, 0, np.where(o > knee / 2, o, (o + knee / 2) ** 2 / (2 * knee))) * (1 / ratio - 1); return x * 10 ** (red / 20)


def monobass(x, f=130):
    m = (x[0] + x[1]) / 2; s = eq((x[0] - x[1]) / 2, ('hp', f, .6)); return np.stack([m + s, m - s])


def warm(x, drive=1.4):
    """soft, slightly even saturation; the offset it makes is filtered out again"""
    return eq((np.tanh(drive * x + .06) - math.tanh(.06)) / drive, ('hp', 22))
