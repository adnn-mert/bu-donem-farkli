"""Every sound the picture makes. One function per name in STORY.md: f(d, r, k) -> mono or stereo.
d = duration (only meaningful for the lasting ones), r = random generator seeded by the cue, k = seed for noise. No two takes are alike."""
import json, math, pathlib
import numpy as np
from synth import *
from synth import _saw, _metal

SCENES = pathlib.Path(__file__).resolve().parent.parent / 'film/scenes'


def load_cues(scene, folder=SCENES):
    """cues of one scene, sorted; missing or half-written files are not an error"""
    f = pathlib.Path(folder) / f'{scene}.cues.json'
    if not f.exists(): return []
    try: raw = json.loads(f.read_text(encoding='utf-8-sig'))
    except Exception as e: print(f'  ! {f.name}: not readable yet ({e})'); return []
    out = []
    for c in raw if isinstance(raw, list) else []:
        try: out.append({'t': float(c['t']), 's': str(c['s']), 'd': None if c.get('d') is None else float(c['d']), 'v': float(c.get('v', .7)), 'p': float(c.get('p', 0))})
        except Exception: print(f'  ! {f.name}: skipped {c}')
    return sorted(out, key=lambda c: c['t'])


def nz(n, k, ch=1): x = rng('sfx', k, n, ch).standard_normal((ch, n)); return x[0] if ch == 1 else x
def put(out, x, t, g=1., pan=None):
    i = ns(t) if t > 0 else 0; x = st(x, pan or 0) if out.ndim == 2 and (x.ndim == 1 or pan is not None) else x; k = min(x.shape[-1], out.shape[-1] - i)
    if k > 0: out[..., i:i + k] += x[..., :k] * g
def burst(n, dec, k, *bands): return eq(nz(n, k), *bands) * np.exp(-tt(n) / dec)
def knock(fs, dec, r, L=.3, spread=.04): fs = np.asarray(fs, float); return mono(modal(fs * r.uniform(1 - spread, 1 + spread, len(fs)), np.linspace(1, .35, len(fs)) * r.uniform(.7, 1.2, len(fs)), dec * (fs / fs[0]) ** .45, L, r.uniform(0, 1.2, len(fs))))
def around(x, a=.15, b=.3): return fade(x, min(a, x.shape[-1] / SR / 3), min(b, x.shape[-1] / SR / 3))


# ------------------------------------------------------------------ chalk and paper
def _chalk(d, r, k, L0, L1, gap, squeak=.10, tap=.5):
    """dry stick-slip: a tap, then a grainy scrape whose colour follows the speed of the hand, a wooden board answering, now and then a small squeak"""
    n = ns(d + .12); out = np.zeros(n); scr = np.zeros(n); t = 0.; sc = np.zeros(n) + 3000.; w = nz(n, (k, 'w')); gr = (rng('gr', k).random(n) < 1500 / SR) * rng('gr2', k).exponential(1., n)
    gr = signal.lfilter([1], [1, -math.exp(-1 / (.00035 * SR))], gr); letter = 0
    while t < d - .02:
        L = min(r.uniform(L0, L1), d - t + .03); i = ns(t) if t > 0 else 0; m = min(n - i, ns(L)); u = np.arange(m) / m; pr = r.uniform(.55, 1.)
        sp = np.sin(np.pi * u ** r.uniform(.6, 1.1)) ** .6 * (1 + .25 * np.sin(u * r.uniform(6, 16) + r.uniform(0, 6))); scr[i:i + m] += sp * pr; sc[i:i + m] = 2100 + 2300 * sp * pr + r.uniform(-300, 700)
        put(out, burst(ns(.03), .0022, (k, i), ('bp', 2400, .8)), t, tap * pr * r.uniform(.4, 1.)); put(out, knock([240, 410, 690, 1080], 85, r, .1), t, .13 * tap * pr)
        if r.random() < squeak and L > .05:
            q = ns(min(.09, L * .8)); f = r.uniform(1900, 2900) * (1 + r.uniform(-.12, .2) * np.arange(q) / q) * (1 + .012 * rng('sq', k, i).standard_normal(q).cumsum() / 40); put(out, eq(_saw(f, 0., SR) * np.sin(np.pi * np.arange(q) / q) ** 1.5, ('bp', 2600, .8)), t + L * .1, .16 * pr)
        letter += 1; t += L + r.uniform(*gap) + (r.uniform(.05, .11) if letter % r.integers(3, 6) == 0 else 0)
    x = svf(w * (.35 + .9 * gr), sc, 1.1, 'bp') * scr + .30 * eq(w * (.2 + gr), ('bp', 6200, .8)) * scr ** 2 + .22 * eq(w, ('bp', 620, .7)) * scr
    return eq(embody(x * .8 + out, 'board'), ('hp', 170), ('pk', 5200, -3, .8), ('lp', 9500))
def write(d, r, k): return _chalk(d, r, k, .07, .21, (.018, .05))
def write_fast(d, r, k): return _chalk(d, r, k, .035, .10, (.006, .022), .05, .7)
def pencil(d, r, k): return eq(_chalk(d, r, k, .03, .11, (.012, .04), 0, .35), ('hp', 900), ('hs', 5000, 4))
def chalk_tap(d, r, k):
    n = ns(.35); x = np.zeros(n); put(x, knock([238, 392, 640, 1010, 1580, 2400], 55, r), 0, .24); put(x, burst(ns(.05), .0026, k, ('bp', 2500, .7)), 0, 2.6); put(x, burst(ns(.03), .001, (k, 1), ('bp', 4200, .9)), r.uniform(.016, .026), .5); put(x, burst(ns(.2), .05, (k, 2), ('hp', 3500)), .01, .07); return embody(x, 'board')
def chalk_break(d, r, k):
    """the snap: brittle, close, then two crumbs falling into nothing"""
    n = ns(1.1); x = np.zeros((2, n)); put(x, burst(ns(.05), .0011, k, ('hp', 1200)), 0, 3.6); put(x, burst(ns(.08), .006, (k, 1), ('bp', 2700, .8)), .0006, 1.6); put(x, knock([310, 560, 980, 1900, 3350, 4700], 60, r, .3), 0, 1.0); put(x, knock([118, 176], 40, r, .3), 0, .4)
    for i, (t, g) in enumerate(((.31, .10), (.405, .06), (.47, .035), (.66, .05), (.71, .025))): put(x, knock([1900 + 300 * i, 3300, 5200], 130, r, .08), t + r.uniform(-.01, .01), g, r.uniform(-.4, .4)); put(x, burst(ns(.02), .001, (k, 9, i), ('hp', 2500)), t, g)
    return x
def erase(d, r, k):
    n = ns(d + .1); p = r.uniform(.36, .46); t = tt(n); w = nz(n, k, 2); ph = np.pi * t / p; e = np.abs(np.sin(ph)) ** .7; x = svf(w, 500 + 1500 * e, .6, 'bp') * e + .25 * eq(w, ('hp', 3500), ('lp', 7000)) * e ** 2; mv = np.cos(ph) * .5
    x = np.stack([x[0] * (1 - .5 * mv), x[1] * (1 + .5 * mv)])
    for i in range(int(d / p) + 1): put(x, eq(knock([95, 160, 270], 45, r, .2), ('lp', 500)), i * p, .35 * r.uniform(.6, 1))
    return around(x, .03, .1)
def cloth(d, r, k):
    """a damp cloth: long soft strokes, water, a wet finger of a squeak"""
    n = ns(d + .15); p = r.uniform(.85, 1.05); t = tt(n); ph = np.pi * t / p + .4 * np.sin(t * .9); e = np.abs(np.sin(ph)) ** .8; w = nz(n, k, 2); b = 1 + .5 * wander(n, 28, k); x = svf(w * b, 350 + 1100 * e, .7, 'bp') * e + .10 * eq(w, ('bp', 4200, .7)) * e; mv = np.cos(ph) * .6; x = np.stack([x[0] * (1 - mv * .5), x[1] * (1 + mv * .5)])
    for i in range(int(d * 2.2)): q = ns(.06); f = r.uniform(700, 1900); put(x, np.sin(TAU * np.cumsum(f * (1 + 1.1 * np.arange(q) / q)) / SR) * np.exp(-tt(q) / .012), r.uniform(0, d), .05 * r.uniform(.3, 1), r.uniform(-.7, .7))
    for i in range(int(d / 1.6)): q = ns(.16); f = r.uniform(780, 1100) * (1 + .25 * np.sin(np.pi * np.arange(q) / q)); put(x, eq(_saw(f, 0, SR), ('lp', 2400)) * np.sin(np.pi * np.arange(q) / q) ** 2, (i + .45) * p * 1.6 + r.uniform(0, .1), .045, r.uniform(-.5, .5))
    return around(x, .12, .3)
def page(d, r, k):
    n = ns(.5); t = tt(n); e = np.interp(t, [0, .05, .14, .2, .3, .5], [0, .7, .35, 1, .3, 0]) * (1 + .7 * wander(n, 90, k)).clip(0); w = nz(n, k, 2); x = svf(w, 1400 + 2600 * np.interp(t, [0, .2, .5], [0, 1, .3]), .6, 'bp') * e
    for i in range(16): put(x, burst(ns(.01), .0008, (k, i), ('hp', 2000)), r.uniform(.03, .32), r.uniform(.2, 1.1), r.uniform(-.5, .5))
    return fade(x, .004, .1)


# ------------------------------------------------------------------ phone
def buzz(d, r, k):
    """a phone on a wooden desk: the motor, its overtones, and the case hopping on the wood"""
    d = d or .95; two = d < 1.6; n = ns(d + .15); t = tt(n); out = np.zeros(n); segs = [(0, d * .42), (d * .56, d * .42)] if two else [(q, .42) for q in np.arange(0, d - .2, .62)]
    for a, L in segs:
        m = ns(L + .06); u = tt(m); e = np.clip(u / .025, 0, 1) * np.where(u > L, np.exp(-(u - L) / .018), 1); f = 158 * r.uniform(.98, 1.02) * (1 - .25 * np.exp(-u / .03) - .3 * np.clip((u - L) / .06, 0, 1)); ph = np.cumsum(f) / SR
        mo = np.sin(TAU * ph) + .45 * np.sin(TAU * 2 * ph + .6) + .25 * np.sin(TAU * 3 * ph); hop = np.maximum(0, np.sin(TAU * ph + .5 * np.sin(TAU * 11 * u))) ** 9; x = .30 * mo + hop * (3.4 * eq(nz(m, (k, a)), ('bp', 1300, .6)) + .25) + .5 * eq(_saw(f, .3, SR), ('bp', 720, .8), ('lp', 2600)); put(out, x * e, a)
    return eq(embody(out, 'desk'), ('hp', 110), ('ls', 230, -7), ('pk', 340, 3, 1), ('lp', 5200))
def _speaker(x): return eq(np.tanh(1.3 * x / np.abs(x).max()), ('hp', 420), ('pk', 1500, 3, 1), ('lp', 7000))
def ring(d, r, k):
    """a ringtone with some kindness in it: wooden notes on A and E, so it sits in every scene's key, on a very small speaker over a buzzing motor"""
    d = d or 1.6; n = ns(d + .5); x = np.zeros(n); pat = [(0, 81), (.156, 88), (.312, 93), (.469, 88), (.625, 81), (.781, 88), (.9375, 93)]; t = 0
    while t < d - .05:
        for q, m in pat:
            if t + q < d - .02: put(x, mono(marimba(m, .5, .7, k)) * .7, t + q); put(x, mono(celesta(m, .6, .5, k)) * .5, t + q)
        t += 1.25
    x = _speaker(x); b = buzz(min(d, 1.1) if d < 2.4 else d, r, k); x *= .3 / np.abs(x).max(); put(x, b * .16 / np.abs(b).max(), 0); return fade(x, .001, .08)
def alarm(d, r, k):
    """a phone alarm that means well: three nagging notes and a breath"""
    d = d or 1.2; n = ns(d + .12); x = np.zeros(n); t = 0; i = 0
    while t < d - .03:
        for j, m in enumerate((88, 88, 93)):
            q = t + j * .15625
            if q < d - .03: L = ns(.14); u = tt(L); f = float(hz(m)); put(x, (np.sin(TAU * f * u + 1.6 * np.exp(-u / .05) * np.sin(TAU * 2 * f * u)) + .4 * np.sin(TAU * f * 1.003 * u)) * np.exp(-u / .06) * np.clip(u / .002, 0, 1), q, .8 + .1 * j)
        t += .625; i += 1
    y = _speaker(x); y *= .3 / np.abs(y).max(); c = ns(min(d, .9)); b = buzz(min(d, .9), r, k); put(y, b * .06 / np.abs(b).max(), 0); return fade(y, .001, .012)
def key(d, r, k):
    n = ns(.09); x = np.zeros(n); g = r.uniform(.8, 1.1); put(x, burst(ns(.03), .0018, k, ('bp', 2700 * g, 1.2)), 0, 1.4); put(x, knock([330 * g, 760, 1350, 2500], 130, r, .08), 0, .55); put(x, burst(ns(.02), .0012, (k, 1), ('bp', 3600 * g, 1.2)), r.uniform(.035, .05), .55); return eq(x, ('lp', 7500))
def type(d, r, k):
    d = d or 1.; x = np.zeros((2, ns(d + .12))); t = r.uniform(0, .03); i = 0
    while t < d - .02: put(x, key(0, r, (k, i)), t, r.uniform(.45, 1.) * (1.3 if r.random() < .1 else 1), r.uniform(-.25, .25)); t += r.uniform(.055, .15) + (r.uniform(.08, .2) if r.random() < .12 else 0); i += 1
    return x
def flick(d, r, k):
    n = ns(.22); t = tt(n); x = svf(nz(n, k), 900 + 3600 * np.clip(t / .1, 0, 1), .8, 'bp') * np.sin(np.pi * np.clip(t / .16, 0, 1)) ** 1.5 * .5; put(x, knock([520, 1240], 120, r, .06), .012, .5); put(x, burst(ns(.01), .001, k, ('hp', 3000)), .012, .5); return x
def like(d, r, k):
    n = ns(.6); x = np.zeros(n)
    for t, m, g in ((0, 76, .7), (.085, 83, 1.)): q = ns(.35); u = tt(q); f = float(hz(m)) * (1 + .5 * np.exp(-u / .012)); put(x, np.sin(TAU * np.cumsum(f) / SR) * np.exp(-u / .07) * np.clip(u / .002, 0, 1), t, g)
    return eq(x, ('lp', 6000))
def powerdown(d, r, k):
    """the battery gives up: a small falling phrase with the voltage sagging under it"""
    n = ns(1.5); x = np.zeros(n)
    for i, (t, m) in enumerate(((0, 76), (.2, 72), (.42, 64))): q = ns(.9); u = tt(q); f = float(hz(m)) * (1 - (.02 + .05 * i) * np.clip(u / .5, 0, 1) ** 2); ph = np.cumsum(f) / SR; put(x, (np.sin(TAU * ph + .8 * np.exp(-u / .1) * np.sin(TAU * ph)) + .2 * np.sin(TAU * 2 * ph)) * np.exp(-u / (.13 + .08 * i)) * np.clip(u / .004, 0, 1), t, 1 - .12 * i)
    return eq(x, ('hp', 250), ('lp', 4200))


# ------------------------------------------------------------------ hands, air, objects
def slap(d, r, k):
    n = ns(.4); x = np.zeros(n); put(x, burst(ns(.08), .010, k, ('bp', 1150, .6)), 0, 4.2); put(x, burst(ns(.04), .0018, (k, 1), ('hp', 1800)), 0, 1.8); put(x, knock([105, 190, 330, 540], 38, r, .35), .001, .55); put(x, knock([780, 1500, 2700], 110, r, .1), .006, .4); put(x, key(0, r, (k, 2)), .07, .35); return embody(x, 'desk')
def whoosh(d, r, k):
    d = d or .5; n = ns(d + .08); t = tt(n) / d; e = np.sin(np.pi * np.clip(t, 0, 1) ** .8) ** 2; w = nz(n, k, 2); x = svf(w, 350 + 2700 * e * r.uniform(.8, 1.2), .9, 'bp') * e; p = np.clip(2 * t - 1, -1, 1) * r.choice([-1, 1]) * .5; return np.stack([x[0] * (1 - p), x[1] * (1 + p)])
def pop(d, r, k): n = ns(.13); t = tt(n); f = r.uniform(290, 380); return np.sin(TAU * np.cumsum(f + f * 1.9 * np.clip(t / .035, 0, 1) ** 1.5) / SR) * np.exp(-t / .022) * np.clip(t / .0015, 0, 1) + .25 * burst(n, .002, k, ('bp', 2200, .8))
def _tick(r, k, g):
    n = ns(.16); x = mono(modal(np.array([1180, 2140, 3320, 4710, 6900]) * g * r.uniform(.994, 1.006, 5), [.5, 1, .8, .45, .2], [60, 75, 95, 130, 190], .16, r.uniform(0, 1, 5))); put(x, burst(ns(.01), .0008, k, ('hp', 2200)), 0, 1.1); put(x, knock([260 * g, 430 * g], 70, r, .12), .0005, .45); return x
def tick(d, r, k): return _tick(r, k, 1.)
def tock(d, r, k): return _tick(r, k, .74)
def clink(d, r, k):
    n = ns(1.5); x = np.zeros((2, n))
    for t, f, p in ((0, 2350, -.25), (.0015, 2790, .25), (.03 + r.uniform(0, .015), 2350, .1)): f *= r.uniform(.96, 1.05); y = modal(f * np.array([1, 1.004, 2.32, 2.33, 3.95, 5.6]), [.6, .5, .5, .4, .25, .1], [5.5, 6, 11, 12, 22, 40], 1.4, r.uniform(0, 1, 6)); put(x, y, t, 1 if t < .02 else .35, p)
    put(x, burst(ns(.01), .0007, k, ('hp', 3500)), 0, .8); return x
def spoon(d, r, k):
    """a teaspoon going round in a tulip glass"""
    d = d or 1.4; x = np.zeros((2, ns(d + .5))); t = 0; i = 0; f = 3150 * r.uniform(.95, 1.05)
    while t < d: g = f * (1.0 if i % 2 else 1.035); put(x, modal(g * np.array([1, 1.47, 2.41, 3.7]), [1, .35, .4, .2], [13, 17, 24, 40], .45, r.uniform(0, 1, 4)), t, r.uniform(.4, 1), .3 * math.sin(i)); t += .19 * r.uniform(.85, 1.15) + (.1 if i % 5 == 4 else 0); i += 1
    return x
def pour(d, r, k):
    """tea into a glass: the note of the glass climbs as it fills"""
    d = d or 2.; n = ns(d + .2); t = tt(n) / d; f = 620 + 900 * np.clip(t, 0, 1) ** 1.6; w = nz(n, k); m = .6 + .5 * wander(n, 35, k); x = svf(w * m, f, 4, 'bp') + .5 * svf(w * m, f * 2.6, 3, 'bp') + .2 * eq(w, ('bp', 4500, .7)) * m
    for i in range(int(d * 24)): q = ns(.03); g = r.uniform(.9, 2.4) * np.interp(i / 24 / d, [0, 1], [700, 1500]); put(x, np.sin(TAU * np.cumsum(g * (1 + .5 * np.arange(q) / q)) / SR) * np.exp(-tt(q) / .006), r.uniform(0, d), r.uniform(.1, .5))
    return around(x, .08, .15)
def stamp(d, r, k):
    n = ns(.7); x = np.zeros(n); put(x, burst(ns(.02), .002, (k, 5), ('bp', 1800, 1)), 0, .3); t = tt(n); put(x, np.sin(TAU * np.cumsum(58 + 90 * np.exp(-t / .02)) / SR) * np.exp(-t / .1), .03, 1.1); put(x, knock([118, 205, 340, 610, 980], 34, r, .5), .03, .8); put(x, burst(ns(.1), .011, k, ('bp', 900, .6)), .03, 5.5); put(x, burst(ns(.2), .04, (k, 1), ('hp', 2500)), .035, .12); put(x, burst(ns(.03), .002, (k, 2), ('bp', 2300, 1)), .19, .35); return embody(x, 'desk')
def thud(d, r, k):
    n = ns(.7); t = tt(n); x = np.sin(TAU * np.cumsum(48 + 60 * np.exp(-t / .03)) / SR) * np.exp(-t / .12) * 1.4; put(x, knock([86, 150, 240, 390], 30, r, .5), 0, .8); put(x, burst(ns(.2), .02, k, ('lp', 700)), 0, 2.); put(x, burst(ns(.3), .05, (k, 1), ('bp', 1300, .5)), .012, .7); put(x, knock([70, 130], 34, r, .3), .13, .25); return x
def door(d, r, k):
    n = ns(1.5); x = np.zeros((2, n)); put(x, knock([420, 980, 1900, 3100], 90, r, .12), 0, .5); put(x, burst(ns(.02), .0015, k, ('hp', 1500)), 0, .8); put(x, knock([360, 860, 1700], 90, r, .12), .09, .4)
    q = ns(.75); u = np.arange(q) / q; f = (62 + 85 * u + 22 * np.sin(u * 9)) * r.uniform(.9, 1.1) * (1 + .10 * wander(q, 45, k)); s = np.maximum(0, _saw(f, 0, SR)) ** 5; s = eq(np.diff(s, prepend=0.) * 8, ('bp', 760, 1.1), ('pk', 1900, 7, 3), ('lp', 2600), ('lp', 3400)) * np.sin(np.pi * u) ** 1.2 * (.5 + .5 * np.abs(wander(q, 14, k))); put(x, s, .2, .28, .1)
    put(x, eq(nz(ns(.8), k), ('lp', 500)) * np.sin(np.pi * np.arange(ns(.8)) / ns(.8)), .2, .5); return x
def curtain(d, r, k):
    d = d or .8; n = ns(d + .1); t = np.clip(tt(n) / d, 0, 1); e = np.sin(np.pi * t ** .7) ** 1.2; x = svf(nz(n, k, 2), 700 + 1700 * e, .5, 'bp') * e * (1 + .4 * wander(n, 25, k))
    for i in range(9): put(x, knock([2900, 4300, 6100], 80, r, .1), (i + r.uniform(0, .6)) / 9 * d, .12, -.6 + i * .15)
    return x
def bell(d, r, k): f = 988 * r.uniform(.99, 1.01); x = modal(f * np.array([.5, 1, 1.19, 1.5, 2, 2.52, 3.02, 4.1, 5.4]), [.25, .8, .5, .35, .7, .3, .3, .2, .1], [1.1, 1.5, 2, 2.4, 3, 4.4, 6, 9, 14], 3.2, r.uniform(0, 3, 9), r.uniform(-.5, .5, 9)); put(x, burst(ns(.02), .0015, k, ('hp', 1500)), 0, .6); return x
def sparkle(d, r, k):
    x = np.zeros((2, ns(2.2)))
    for i in range(11): m = [88, 93, 95, 100, 105][int(r.integers(5))] + (12 if i > 7 else 0); put(x, glock(min(m, 108), 1.4, r.uniform(.3, .7), i), .045 * i ** .9 + r.uniform(0, .02), .9 - .05 * i, r.uniform(-.8, .8))
    n = ns(1.); put(x, eq(nz(n, k, 2), ('hp', 7500)) * np.sin(np.pi * np.arange(n) / n) ** 2, 0, .012); return x
def ignite(d, r, k):
    """gas, spark, whoomp, then a flame that enjoys itself"""
    n = ns(1.7); t = tt(n); w = nz(n, k, 2); x = np.zeros((2, n)); put(x, burst(ns(.01), .0008, k, ('hp', 2500)), 0, 1.); e = np.clip((t - .03) / .05, 0, 1) * np.exp(-np.maximum(0, t - .08) / .30); fl = np.clip((t - .06) / .1, 0, 1) * np.exp(-np.maximum(0, t - .5) / .4) * (.5 + .5 * np.abs(wander(n, 17, k))); x += svf(w, 180 + 1500 * e, .7, 'bp') * e * 1.8 + eq(w, ('bp', 480, .5)) * fl * .5
    x += np.sin(TAU * np.cumsum(46 + 50 * np.exp(-t / .12)) / SR) * e * .9
    for i in range(26): put(x, burst(ns(.008), .0007, (k, i), ('hp', 1500)), r.uniform(.12, 1.3), r.uniform(.1, .5), r.uniform(-.6, .6))
    return fade(x, .001, .3)
def spin(d, r, k):
    """a toy wheel: ratchet clicks over a turning hum, running down at the end"""
    d = d or 1.5; n = ns(d + .15); x = np.zeros((2, n)); t = 0; i = 0
    while t < d: q = t / d; put(x, burst(ns(.02), .0016, (k, i % 7), ('bp', 2300 + 250 * (i % 3), 2.5)), t, r.uniform(.6, 1.), .35 * math.sin(t * 9)); t += .032 + .10 * max(0, q - .55) ** 2 * 6; i += 1
    w = eq(nz(n, k, 2), ('bp', 420, 1.)) * (.6 + .4 * np.sin(TAU * 7 * tt(n))) * .10; return around(x + w, .05, .1)
def glitch(d, r, k):
    d = d or .35; n = ns(d + .03); x = np.zeros((2, n)); t = 0
    while t < d: L = r.choice([.012, .02, .035, .05]); q = ns(L); y = nz(q, (k, t)) if r.random() < .55 else np.sign(np.sin(TAU * r.uniform(90, 1500) * tt(q))) * .7; h = int(r.integers(2, 14)); y = np.repeat(y[::h], h)[:q]; put(x, fade(y, .0008, .0008), t, r.uniform(.3, 1), r.uniform(-.7, .7)); t += L * r.choice([1, 1, 1.6])
    return eq(x, ('hp', 200), ('lp', 6500))
def riser(d, r, k):
    d = d or 2.; n = ns(d); u = tt(n) / d; x = svf(nz(n, k, 2), 260 * 26 ** u, 1.8, 'bp') * u ** 2; f = 110 * 2 ** (2.2 * u ** 1.3); x += st(svf(_saw(f, 0, SR) + _saw(f * 1.008, .5, SR), 400 + 2800 * u, 1.) * u ** 2 * .22); return fade(x, .02, .008)


# ------------------------------------------------------------------ people
VOW = {'a': (780, 1240, 2600), 'e': (520, 1850, 2550), 'i': (320, 2250, 3000), 'o': (500, 900, 2500), 'u': (340, 780, 2350), 'ö': (430, 1450, 2300)}
def _voice(f0, amp, F, k, br=.12):
    """a throat (glottal saw and breath) and three moving formants. F = (3, n)"""
    n = len(f0); s = eq(_saw(f0 * (1 + .006 * wander(n, 40, k)), 0, SR), ('lp', 1400)) * 1.6 + br * nz(n, k) * 2; return sum(svf(s, F[i], (6, 9, 10)[i], 'bp') * g for i, g in enumerate((1., .55, .28))) * amp
def _talk(d, r, k, hi):
    n = ns(d); f = np.zeros(n) + 120.; a = np.zeros(n); F = np.tile(np.array(VOW['a'], float)[:, None], (1, n)); base = r.uniform(170, 255) if hi else r.uniform(95, 150); sc = 1.14 if hi else 1.; t = r.uniform(0, .6)
    while t < d - .1:
        for s in range(int(r.integers(3, 9))):
            L = r.uniform(.09, .22); i = ns(t); j = min(n, i + ns(L))
            if j - i < 200: break
            u = np.arange(j - i) / (j - i); f[i:] = base * r.uniform(.85, 1.3) * (1 - .05 * s); a[i:j] = np.sin(np.pi * u) ** .6 * r.uniform(.5, 1); v = np.array(VOW[r.choice(list(VOW))]) * sc; F[:, i:] = v[:, None]; t += L + r.uniform(.01, .05)
        t += r.uniform(.15, .9)
    g = lambda x: follow(x, .02, .02, x[0]); return _voice(g(f), a, np.stack([g(F[0]), g(F[1]), g(F[2])]), k)
def crowd(d, r, k):
    """a room full of friends: twenty small conversations, a few of them delighted"""
    d = d or 3.; x = np.zeros((2, ns(d + .1)))
    for i in range(18): put(x, _talk(d, r, (k, i), i % 2 == 0), 0, r.uniform(.4, 1.), r.uniform(-.95, .95))
    for i in range(int(d * .8) + 1):
        n = ns(r.uniform(.5, .9)); u = np.arange(n) / n; hi = r.random() > .4; f = (330 if hi else 190) * r.uniform(.85, 1.2) * (1 + .4 * np.sin(np.pi * u ** .7)); v = np.array([VOW['u'], VOW['o'], VOW['e']][int(r.integers(3))])[:, None] * np.ones(n); put(x, _voice(f, np.sin(np.pi * u) ** .8, v * 1.1, (k, 'w', i), .25), r.uniform(0, max(.1, d - .6)), .55, r.uniform(-.8, .8))
    for i in range(int(d * .7)): put(x, laugh(0, r, (k, 'l', i)), r.uniform(0, max(.1, d - 1)), .10, r.uniform(-.8, .8))
    return around(eq(x, ('hp', 180), ('lp', 4200)), .12, .35)
def laugh(d, r, k):
    """one friend, honestly amused"""
    hi = r.random() > .5; N_ = int(r.integers(5, 9)); T = r.uniform(.15, .185); n = ns(N_ * T + .35); f = np.zeros(n) + 200.; a = np.zeros(n); h = np.zeros(n); base = r.uniform(290, 360) if hi else r.uniform(165, 215); t = 0
    for s in range(N_):
        L = T * r.uniform(.5, .62); i = ns(t) if t else 0; j = min(n, i + ns(L)); u = np.arange(j - i) / (j - i); f[i:] = base * (1.12 - .055 * s) * r.uniform(.96, 1.05); f[i:j] *= 1.06 - .16 * u; a[i:j] = np.sin(np.pi * u ** .75) * (1 - .085 * s) * (.7 if s == 0 else 1); q = min(n, j + ns(T * .35)); h[j:q] = .30 * (1 - .08 * s); t += T * r.uniform(.94, 1.08)
    v = VOW['a'] if r.random() < .6 else VOW['e']; F = np.array(v, float)[:, None] * (1.15 if hi else 1.) * np.ones(n); x = _voice(follow(f, .01, .01, base), follow(a, .008, .02), F, k, .2) + svf(nz(n, (k, 1)), 1500., 1.2, 'bp') * follow(h, .02, .03) * .5
    return eq(x, ('hp', 150), ('lp', 6000))
def breath(d, r, k):
    d = d or 1.6; n = ns(d + .1); t = tt(n) / d; w = nz(n, k); x = eq(w, ('bp', 1700, .9), ('pk', 2900, 5, 2)) * np.sin(np.pi * np.clip(t / .42, 0, 1)) ** 1.5 * .8 + eq(w, ('bp', 820, .8), ('pk', 1900, 4, 2)) * np.where(t > .5, np.sin(np.pi * np.clip((t - .5) / .5, 0, 1) ** .6) ** 1.6, 0); return fade(x, .01, .05)
SIGHER = 1.13                                                                                                          # the size of the one who sighs: a small throat, nobody in particular
def sigh(d, r, k):
    """"haaahhh", it is my job again. An open h, an "ah" that is mostly air with a thin tired tone inside, sinking about a sixth while the mouth closes towards "uh"; the tone gives up first, the breath later"""
    d = d or 1.8; n = ns(d + .22); t = tt(n); u = t / d
    f = 148 + 104 * np.exp(-np.maximum(0, t - .10 * d) / (.26 * d)) - 26 * np.exp(-t / .035); f *= 1 + (.004 + .016 * np.clip(u - .25, 0, .6)) * np.sin(TAU * 4.6 * t + 2.2 * wander(n, 2, k, 1)) + .007 * wander(n, 38, k, 2)         # slides, then gets unsteady
    air = np.interp(u, [0, .05, .15, .32, .6, .85, 1, 1.12], [0, .55, 1, .72, .36, .17, .07, 0]); tone = np.interp(u, [0, .07, .17, .30, .5, .66, .76], [0, 0, 1, .74, .30, .08, 0]); air, tone = (follow(q, .018, .03) for q in (air, tone)); tone *= 1 + .12 * wander(n, 11, k, 3)
    m = smooth01((u - .10) / .70); F = [SIGHER * (a + (b - a) * m) * (1 + .012 * wander(n, 3, k, 4 + i)) for i, (a, b) in enumerate(((770, 455), (1270, 985), (2680, 2380), (3700, 3500)))]                                # a -> uh, every formant on the move
    ph = np.cumsum(f) / SR; g = sum(np.sin(TAU * h * ph + .4 * h) * h ** -2. for h in range(1, 19)) + .55 * np.sin(TAU * ph + .4); w = nz(n, k) * (1 - .45 * tone * (.5 + .5 * np.sin(TAU * ph + 2)))                                                  # soft folds that never quite close: weak overtones, air pulsing with them
    x = sum(svf(g, F[i], q, 'bp') * a * (-1) ** i for i, (q, a) in enumerate(((4, 1.), (6, .62), (7, .30), (7, .15)))) * tone * 1.15 + sum(svf(w, F[i], q, 'bp') * a for i, (q, a) in enumerate(((3.2, .62), (4.5, .62), (5, .40), (5, .24)))) * air * .60 + eq(w, ('bp', 5200, .8)) * air ** 2 * .035
    q = ns(.05); put(x, eq(nz(q, (k, 'lip')), ('bp', 1050, 1.4)) * np.exp(-tt(q) / .007) * .08 + np.sin(TAU * np.cumsum(240 - 900 * tt(q)) / SR) * np.exp(-tt(q) / .012) * .014, d * .97)
    return eq(x, ('hp', 120), ('hp', 120), ('lp', 8000))
def inhale(d, r, k):
    """the same small person, breathing in through the nose first"""
    d = d or .6; n = ns(d + .05); u = np.clip(tt(n) / d, 0, 1); e = follow(np.sin(np.pi * u ** 1.25) ** 1.3 * (1 + .12 * wander(n, 24, k)), .008, .02); w = nz(n, k); x = sum(svf(w, SIGHER * (a + b * u), q, 'bp') * g for a, b, q, g in ((980, 160, 3.2, .8), (2050, 330, 4, .7), (3150, 300, 4.5, .35))) * e; return eq(x, ('hp', 480), ('lp', 7000))
def snore(d, r, k):
    """in: a loose flutter in the throat. out: a small whistle"""
    d = d or 3.; P = r.uniform(2.3, 2.7); x = np.zeros(ns(d + .3)); t = 0; i = 0
    while t < d - .4:
        L = min(1.05, d - t); n = ns(L); u = np.arange(n) / n; f = 34 + 20 * np.sin(np.pi * u) + 5 * wander(n, 6, k, i); ph = np.cumsum(f) / SR; fl = np.maximum(0, np.sin(TAU * ph)) ** 3; s = fl * (1 + .6 * nz(n, (k, i))); y = (svf(s, 260 + 160 * u, 3, 'bp') + .6 * svf(s, 820 + 200 * u, 4, 'bp') + .2 * svf(s, 2100., 4, 'bp')) * np.sin(np.pi * u ** .8) ** 1.2; put(x, y, t, r.uniform(.85, 1.1))
        if t + 1.25 < d: n = ns(.85); u = np.arange(n) / n; put(x, (eq(nz(n, (k, i, 1)), ('bp', 1000, .8)) * .10 + np.sin(TAU * np.cumsum(1180 - 260 * u + 25 * wander(n, 9, k, i)) / SR) * .018) * np.sin(np.pi * u) ** 1.4, t + 1.25)
        t += P * r.uniform(.96, 1.04); i += 1
    return x
def heartbeat(d, r, k):
    d = d or 3.; x = np.zeros(ns(d + .5)); t = 0
    while t < d - .1:
        for q, g, f in ((0, 1., 47), (.27, .62, 56)): n = ns(.24); u = tt(n); put(x, (np.sin(TAU * np.cumsum(f * (1 + .8 * np.exp(-u / .02))) / SR) + .18 * np.sin(TAU * 2.4 * f * u)) * np.exp(-u / .055) * np.clip(u / .006, 0, 1), t + q, g * r.uniform(.94, 1.04))
        t += .86 * r.uniform(.985, 1.015)
    return eq(x, ('lp', 420))
def _foot(r, k, hard=1.): x = np.zeros(ns(.2)); put(x, knock([88, 150, 260, 430], 60, r, .18), 0, .34); put(x, burst(ns(.05), .008, k, ('bp', 1100, .6)), 0, 1.7 * hard); put(x, burst(ns(.09), .022, (k, 1), ('bp', 3000, .6)), .03, .16); return x
def steps(d, r, k):
    d = d or 1.; x = np.zeros((2, ns(d + .2))); t = 0; i = 0
    while t < d - .02: put(x, _foot(r, (k, i)), t + r.uniform(0, .012), r.uniform(.75, 1), -.18 if i % 2 else .18); t += .46 * r.uniform(.96, 1.04); i += 1
    return x
def run(d, r, k):
    d = d or 1.; x = np.zeros((2, ns(d + .2))); t = 0; i = 0
    while t < d - .02: put(x, _foot(r, (k, i), 1.5), t + r.uniform(0, .008), r.uniform(.8, 1.1), -.25 if i % 2 else .25); t += .2083 * r.uniform(.97, 1.03); i += 1
    return x


# ------------------------------------------------------------------ places
def train(d, r, k):
    d = d or 4.; n = ns(d + .1); w = nz(n, k, 2); x = eq(w, ('lp', 170)) * 2.4 + eq(w, ('bp', 700, .5)) * .16 * (1 + .3 * wander(n, 3, k)); t = .1
    while t < d:
        for q, g in ((0, 1), (.13, .8)): put(x, knock([190, 420, 1150, 2300], 55, r, .2), t + q, .5 * g * r.uniform(.8, 1)); put(x, burst(ns(.05), .006, (k, t), ('bp', 1500, .7)), t + q, .4 * g)
        t += .9375
    return around(x, .4, .5)
def ferry(d, r, k):
    """a Bosphorus ferry says good morning from far away"""
    d = d or 2.6; n = ns(d + .6); t = tt(n); f = 1 - .05 * np.exp(-t / .12) - .06 * np.clip((t - d) / .5, 0, 1); a = np.zeros(n)
    for h, g in ((116.5, 1.), (174.6, .8), (147., .35)): a += _saw(h * f * (1 + .002 * wander(n, 5, k, h)), .1, SR) * g
    e = follow((t < d) * 1., .12, .16); x = eq(a * e + .25 * nz(n, k) * e, ('pk', 350, 5, 1.2), ('lp', 1100), ('hp', 90)); y = np.zeros((2, n + ns(.6))); put(y, x, 0, 1, -.1); put(y, eq(x, ('lp', 600)), .31, .35, .5); put(y, eq(x, ('lp', 450)), .55, .22, -.6); return y
def sea(d, r, k):
    d = d or 5.; n = ns(d + .1); w = nz(n, k, 2); t = tt(n); s = np.maximum(0, np.sin(TAU * t / 3.4 + r.uniform(0, 2))) ** 1.5; s2 = np.maximum(0, np.sin(TAU * t / 2.3 + r.uniform(0, 6))) ** 2; x = eq(w, ('lp', 420)) * (.5 + .5 * s) + svf(w, 500 + 1500 * s, .5, 'bp') * (.12 + .5 * s) + eq(w[::-1], ('bp', 2600, .5)) * s2 * .16
    for i in range(int(d * 2)): q = ns(.05); g = r.uniform(500, 1100); put(x, np.sin(TAU * np.cumsum(g * (1 + .6 * np.arange(q) / q)) / SR) * np.exp(-tt(q) / .011), r.uniform(0, d), .12 * r.random(), r.uniform(-.8, .8))
    return around(x, .5, .7)
def bus(d, r, k):
    d = d or 5.; n = ns(d + .1); t = tt(n); f = 41 + 1.2 * wander(n, .5, k); ph = np.cumsum(f) / SR; e = sum(np.sin(TAU * h * ph + h) * g for h, g in ((1, .7), (1.5, .5), (2, .8), (3, .5), (4, .3), (6, .12))); w = nz(n, k, 2); x = st(e * (1 + .1 * wander(n, 7, k, 1)) * .5) + eq(w, ('lp', 260)) * 1.5 + eq(w, ('bp', 900, .4)) * .13; t0 = .8
    while t0 < d: put(x, knock([70, 130, 420], 30, r, .3), t0, .5 * r.uniform(.4, 1)); put(x, knock([64, 120], 30, r, .3), t0 + .14, .35); t0 += r.uniform(1.4, 2.6)
    return around(x, .7, .8)
def crickets(d, r, k):
    d = d or 5.; n = ns(d + .1); t = tt(n); x = np.zeros((2, n))
    for i, (f, p, pan) in enumerate(((4350, .52, -.6), (4720, .61, .5), (4080, .83, .1))): u = (t + r.uniform(0, 1)) % p; e = (u < .20) * np.maximum(0, np.sin(TAU * 34 * u)) ** 1.5 * np.sin(np.pi * np.clip(u / .20, 0, 1)); x += st(np.sin(TAU * f * t + .3 * np.sin(TAU * 34 * t)) * e * (.7 + .3 * wander(n, .7, k, i)) * (1, .7, .45)[i], pan)
    return around(x + eq(nz(n, k, 2), ('bp', 5200, .5)) * .012, .5, .6)
def birds(d, r, k):
    """a sparrow or two outside the window and one that can really sing"""
    d = d or 4.; x = np.zeros((2, ns(d + .4))); t = r.uniform(.0, .25)
    def chirp(f0, f1, L, h=.0): q = ns(L); u = np.arange(q) / q; f = f0 + (f1 - f0) * u ** .7 + h * np.sin(TAU * 26 * tt(q)); ph = np.cumsum(f) / SR; return (np.sin(TAU * ph) + .12 * np.sin(TAU * 2 * ph)) * np.sin(np.pi * u ** .6) ** 1.3
    while t < d - .15:
        who = r.random(); p = r.uniform(-.8, .8); g = r.uniform(.35, 1)
        if who < .5:
            for i in range(int(r.integers(2, 5))): put(x, chirp(r.uniform(4200, 4700), r.uniform(3100, 3500), .055), t, g * .8, p); t += r.uniform(.11, .16)
        elif who < .8:
            for f0, f1, L in ((2700, 3300, .11), (3300, 2850, .09), (3000, 3900, .13), (3700, 3650, .16)): put(x, chirp(f0 * 1.02, f1, L, 60), t, g, p); t += L + .035
        else:
            for i in range(int(r.integers(6, 11))): put(x, chirp(3600, 4300, .03), t, g * .6, p); t += .046
        t += r.uniform(.2, .75)
    return x


# name: (loudest moment in LUFS at v = 1, window, default length, reverb send dB, ducking dB, room)
TABLE = {
    write: (-24, .2, 1.0, -15, 0), write_fast: (-24.5, .2, .8, -15, 0), chalk_tap: (-22.5, .08, 0, -13, 0), chalk_break: (-13.0, .08, 0, -26, 6), erase: (-22, .2, 1.2, -14, 0), cloth: (-22, .3, 3., -13, 0),
    buzz: (-21.5, .2, None, -16, 3), ring: (-19, .2, None, -14, 4), alarm: (-19.5, .2, None, -15, 4), slap: (-15.5, .08, 0, -13, 4), whoosh: (-22, .15, None, -15, 0), pop: (-23, .06, 0, -15, 0), tick: (-29, .05, 0, -11, 0), tock: (-28, .05, 0, -11, 0),
    page: (-24, .1, 0, -14, 0), flick: (-25, .08, 0, -17, 0), type: (-27, .1, None, -16, 0), key: (-26, .05, 0, -16, 0), crowd: (-22, .4, None, -9, 0), laugh: (-22, .2, 0, -10, 0), clink: (-22, .1, 0, -10, 1), steps: (-26, .08, None, -12, 0), run: (-22, .08, None, -12, 0),
    train: (-24, .4, None, -14, 0), ferry: (-24, .4, None, -5, 0), sea: (-26, .4, None, -16, 0), snore: (-25, .4, None, -13, 0), pencil: (-28, .1, 1., -13, 0), stamp: (-13.5, .1, 0, -10, 6), thud: (-17, .1, 0, -11, 2), bell: (-20, .2, 0, -10, 2), heartbeat: (-20, .2, None, -20, 0),
    pour: (-26, .3, None, -16, 0), spoon: (-27, .1, None, -13, 0), door: (-21, .2, 0, -12, 1), bus: (-23, .4, None, -18, 0), crickets: (-31, .4, None, -12, 0), birds: (-27, .2, None, -8, 0), breath: (-26, .3, None, -14, 0), sigh: (-23, .3, 1.8, -17, 2), inhale: (-31, .2, .6, -17, 0), riser: (-19, .2, None, -12, 0), sparkle: (-23, .2, 0, -7, 0),
    glitch: (-20, .1, None, -18, 1), powerdown: (-22, .2, 0, -13, 0), ignite: (-14.5, .2, 0, -12, 1), spin: (-24, .1, None, -14, 0), like: (-23, .1, 0, -14, 1), curtain: (-24, .2, None, -13, 0)}
SOUNDS = {f.__name__: f for f in TABLE}
LASTING = {f.__name__ for f, q in TABLE.items() if q[2] != 0}                                                          # these follow d and end with their scene


def make(name, d=None, v=.7, p=0., seed_=0):
    """-> stereo take at its place in the mix, reverb send, ducking depth in dB"""
    f = SOUNDS[name]; to, win, d0, send, duck = TABLE[f]; r = rng('sfx', name, seed_); x = f(d if d else d0, r, (name, seed_)); x = ref(x, win, to); pk = db(to + (20 if win < .1 else 17)); x = pk * np.tanh(x / pk); x = fade(x, .0003, .012)      # spikes are rounded off: this is a chalk board, not a firing range
    return st(x, p) * max(0., v), send, duck * min(1., v * 1.3)
