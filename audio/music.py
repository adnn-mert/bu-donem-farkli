"""The score. One theme, fourteen costumes.

The theme (in A, hüseyni-like: it leaps to E, lives around E with a raised F, and walks home):
    A E- D E G E- | D- E F# E-- | C E- D C D B- | A- G A B--      open ending: B hangs, and falls back into the first A
                                                | A- G B A--      real ending: the last two notes change places
Only `home` is allowed the real ending. No major third over A is heard anywhere until the first tick in `again`.
Bars 1 and 3, and 2 and 4, are consonant against each other, so the theme is also a round (used in `loop`).

Every scene function gets a Stage (local seconds) and writes notes into tracks. Stage.render mixes it.
"""
import inspect, json, math, pathlib, re, zlib
import numpy as np
from synth import *
import synth
from sfx import load_cues

B = .625; BAR = 2.5
NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def N(s):
    """'A2 E3 C#4' -> midi list"""
    return [NAMES[w[0]] + (1 if '#' in w else -1 if 'b' in w else 0) + 12 * (int(w[-1]) + 1) for w in s.split()]


TH = {1: [(0, .5, 69), (.5, 1, 76), (1.5, .5, 74), (2, .5, 76), (2.5, .5, 79), (3, 1, 76)],
      2: [(0, 1, 74), (1, .5, 76), (1.5, .5, 78), (2, 2, 76)],
      3: [(0, .5, 72), (.5, 1, 76), (1.5, .5, 74), (2, .5, 72), (2.5, .5, 74), (3, 1, 71)],
      4: [(0, 1, 69), (1, .5, 67), (1.5, .5, 69), (2, 2, 71)],
      5: [(0, 1, 69), (1, .5, 67), (1.5, .5, 71), (2, 2, 69)]}   # 5 = bar 4 with the real ending
def theme(bars=(1, 2, 3, 4), tr=0):
    """[(beat, beats, midi, vel)] with a sung dynamic: higher is a little louder, long notes lean in"""
    return [(4 * i + b, d, m + tr, .56 + .014 * (m - 69) + (.05 if d >= 1 else 0) + (.04 if b == 0 else 0)) for i, k in enumerate(bars) for b, d, m in TH[k]]


class Track:
    def __init__(s, st_, gain, room_, send, bands, duck, pan): s.b = np.zeros((2, st_.n)); s.st = st_; s.gain = db(gain); s.room = room_; s.send = db(send); s.bands = bands; s.duck = duck; s.pan = pan; s.fx = []; s.lo = st_.n; s.hi = 0
    def put(s, x, t, v=1., pan=0.):
        i = int(round((t + s.st.pre) * SR)); x = st(x, np.clip(pan + s.pan, -1, 1))
        if i < 0: x = x[:, -i:]; i = 0
        k = min(x.shape[1], s.b.shape[1] - i)
        if k > 0: s.b[:, i:i + k] += x[:, :k] * v; s.lo = min(s.lo, i); s.hi = max(s.hi, i + k)
    def span(s): return slice(max(0, s.lo - 64), min(s.b.shape[1], s.hi + 4800))
    def cut(s, a, b=1e9, f=.006):
        """silence this track (before its reverb) between two times"""
        k = s.span(); t = s.st.time()[k]; s.b[:, k] *= 1 - np.clip((t - a) / f + 1, 0, 1) * np.clip((b - t) / f, 0, 1)
    def auto(s, *pts):
        """gain automation in dB"""
        k = s.span(); t = s.st.time()[k]; s.b[:, k] *= db(np.interp(t, [p[0] for p in pts], [p[1] for p in pts]))
    def lp(s, pts, q=.7): k = s.span(); s.b[:, k] = svf(s.b[:, k], np.exp(np.interp(s.st.time()[k], [p[0] for p in pts], [math.log(p[1]) for p in pts])), q)


class Stage:
    def __init__(s, name, dur, pre=1.25, tail=5.):
        s.name, s.dur, s.pre, s.tail = name, dur, pre, tail; s.n = ns(pre + dur + tail); s.tr = {}; s.kicks = []; s.cuts = []; s.levels = []; s.glue = 0; s.notes = []; s.r = rng('stage', name)
        s.cues = load_cues(name)
    def time(s): return np.arange(s.n) / SR - s.pre
    def track(s, name, gain=0., room_='hall', send=-11., bands=(), duck=0., pan=0.): t = s.tr[name] = Track(s, gain, room_, send, bands, duck, pan); return t
    def sync(s, names, default, lo=-1., hi=1e9):
        """moments of a sound in the picture, taken from the scene's cue file when it exists"""
        q = [c['t'] for c in s.cues if c['s'] in (names if isinstance(names, (list, tuple)) else [names]) and lo <= c['t'] <= hi]
        return sorted(q) if q else default
    def has(s, *names, lo=-1., hi=1e9, k=1): return sum(c['s'] in names and lo <= c['t'] <= hi for c in s.cues) >= k
    def seq(s, tr, inst, notes, t0=0., bt=B, v=1., leg=1., hum=.006, pan=0., spread=0., log=True, **kw):
        """play [(beat, beats, midi, vel)] with human timing and touch"""
        for i, (b, d, m, ve) in enumerate(notes):
            t = t0 + b * bt + s.r.normal(0, hum); vv = max(.05, v * ve * (1 + s.r.normal(0, .045)))
            tr.put(inst(m, d * bt * leg, vv, key=int(s.r.integers(1000)), **kw), t, pan=pan + spread * ((m - 66) / 24))
            if log: s.notes.append((s.name, inst.__name__, round(t0 + b * bt, 4), round(d * bt * leg, 4), round(float(m), 2), round(float(vv), 2)))
    def line(s, tr, notes, t0=0., bt=B, v=1., voice=strings, pan=0., pad_=.6, **kw):
        """one legato line: a bowed section or a blown voice"""
        q = [(b * bt + .1, d * bt, m, v * ve) for b, d, m, ve in notes]; L = max(a + d for a, d, _, _ in q) + pad_; tr.put(voice(q, L, **kw), t0 - .1, pan=pan)
        s.notes += [(s.name, voice.__name__, round(t0 + b * bt, 4), round(d * bt, 4), round(float(m), 2), round(float(v * ve), 2)) for b, d, m, ve in notes]
    def chord(s, tr, inst, ms, t, dur, v=.5, roll=.012, hum=.003, **kw):
        for i, m in enumerate(ms): s.seq(tr, inst, [(0, dur, m, v * (1.08 if i == len(ms) - 1 else 1))], t + i * roll, 1., hum=hum, **kw)
    def kick(s, tr, t, v=.8, kind='disco', side=True): tr.put(kick(v, kind, int(s.r.integers(99))), t); s.kicks += [t] if side else []

    def render(s):
        t = s.time(); side = np.zeros(s.n)
        for k in s.kicks: d = t - k; side = np.maximum(side, np.where(d >= 0, np.exp(-np.maximum(d, 0) / .13) * np.clip(d / .004 + .3, 0, 1), 0))
        out = np.zeros((2, s.n)); wet = {}
        for q in s.tr.values():
            if q.hi <= q.lo: continue
            i, j = max(0, q.lo - 64), min(s.n, q.hi + ns(.1)); x = q.b[:, i:j]                                          # only where it plays
            if q.bands: x = eq(x, *q.bands)
            for f in q.fx: x = f(x)
            x = x * (q.gain * (1 - q.duck * side[i:j]) if q.duck else q.gain); out[:, i:j] += x
            if q.room: w = wet.setdefault(q.room, [np.zeros((2, s.n)), s.n, 0]); w[0][:, i:j] += x * q.send; w[1] = min(w[1], i); w[2] = max(w[2], j)
        for k, (x, i, j) in wet.items(): y = reverb(x[:, i:j], k); j = min(s.n, i + y.shape[1]); out[:, i:j] += y[:, :j - i]
        def level(x):                                                          # bring every section to its target, glide between them
            if not s.levels: return x
            pts = []
            for a, b, target, *gl in s.levels:
                i, j = ns(a + s.pre), min(s.n, ns(b + s.pre)); G = target - lufs(x[:, i:j]); w = gl[0] if gl else .05; pts += [(a + w, G), (b, G)]
            return x * db(np.interp(t, [p[0] for p in pts], [p[1] for p in pts]))
        out = level(monobass(eq(out, ('hp', 28))))
        if s.glue: out = level(compress(out, -20, s.glue, .012, .12))
        out = limiter(warm(level(limiter(out, -1.5, .002, .06, False)[0]), 1.05), -1.5, .002, .06, False)[0]     # peaks are shaved twice, gently, before the master sees them
        for a, b in s.cuts: out *= np.where((t >= a) & (t < b + .02), np.maximum(np.clip((a + .004 - t) / .004, 0, 1), smooth01((t - b) / .02)), 1)      # dead stops: the room dies too
        out *= np.clip((s.dur + s.tail - t) / .5, 0, 1); return out.astype(np.float32)


def drone_glass(m, L, v=.5, att=1.2, rel=1.2, pulse=0., key=0):
    """one held note, bowed glass: nearly a sine, two slightly beating voices, a breath of air"""
    n = ns(L); t = tt(n); f = float(hz(m)); e = smooth01(t / att) * smooth01((L - t) / rel); e *= 1 - pulse * (.5 + .5 * np.cos(TAU * t / 2.5))
    out = np.zeros((2, n))
    for i, (h, a) in enumerate([(1, 1), (1.0009, .6), (2.001, .12), (3.003, .07), (4.2, .015)]): out += st(np.sin(TAU * f * h * t + i + .02 * wander(n, 3, key, i)) * a * (1 + .12 * wander(n, 1.5, key, i, 1)), [0, .5, -.6, .6, -.3][i])
    out += eq(rng('gl', key).standard_normal((2, n)), ('bp', f * 2, 3)) * .05; return ref(fade(out * e, .01, .05), .4) * vgain(v)


def shepard(L, rate=.25, v=.5, base=36.7, octs=8, grow=0., chord=(0, 7), key=0):
    """an endless climb: octaves of saws fade in below and out above. rate in octaves per second, growing"""
    n = ns(L); t = tt(n); out = np.zeros((2, n)); r = rng('shep', key); x = np.cumsum(rate * (1 + grow * t / L)) / SR
    for c in chord:
        for o in range(octs):
            p = (x + o + r.random() * .02) % octs; w = np.exp(-((p - octs * .47) / (octs * .20)) ** 2); f = base * 2 ** (p + c / 12); y = _saw_safe(f, r.random()) * w * (1 - .3 * (c > 0)); out += st(y, r.uniform(-.7, .7))
    return ref(fade(svf(out, 2600, .6), .02, .02), .4) * vgain(v)
def _saw_safe(f, p): return synth._saw(np.minimum(f, 15000.), p, SR)


def riser_(L, v=.6, key=0, lo=300, hi=9000):
    n = ns(L); t = tt(n) / L; x = svf(rng('ris', key).standard_normal((2, n)), lo * (hi / lo) ** t, 2.2, 'bp') * t ** 2.2; return ref(fade(x, .02, .006), .15) * vgain(v)


def wow(depth=.0022, rate=.55, flutter=.0002):
    """tape speed wobble"""
    def f(x):
        n = x.shape[1]; d = (depth * (1 + np.sin(TAU * rate * tt(n))) / 2 + flutter * (1 + np.sin(TAU * 6.3 * tt(n)))) * SR; i = np.arange(n) - d; return np.stack([np.interp(i, np.arange(n), c) for c in x])
    return f


def crackle(L, v=.3, key=0):
    n = ns(L); r = rng('crk', key); x = np.zeros((2, n)); k = int(L * 13); i = r.integers(0, n, k); a = r.exponential(.5, k) * r.choice([-1, 1], k); x[0, i] += a; x[1, i] += a * r.uniform(.3, 1, k); x = eq(x, ('hp', 700), ('lp', 6500)); return x * v * .22 + eq(r.standard_normal((2, n)), ('bp', 1800, .4)) * .0011 * v


# ==== scenes ====
def plan(S):
    """Hope. Piano alone, then one more player for every bit of the plan; the cadence is bright because it lies: it lands on C, not home."""
    pn = S.track('piano', 1, send=-10); pz = S.track('pizz', -3, 'studio', -12); uk = S.track('uke', -5, 'studio', -13, pan=.3); gl = S.track('glock', -11, send=-9, bands=[('lp', 9000)]); bs = S.track('bass', -3, 'room', -18)
    ss = S.track('strings', -7, send=-9); dr = S.track('drums', -9, 'studio', -14); ce = S.track('celesta', -4, send=-7); pd = S.track('pad', -9, send=-9)
    # 0-5: he writes, the piano thinks aloud
    S.seq(pn, piano, theme((1, 2)), .0, v=.88, leg=1.15, soft=.75); S.seq(pn, piano, [(0, 3.6, 45, .36), (1, 2.5, 52, .3), (4, 1.9, 52, .34), (5, 1, 59, .28), (6, 2, 48, .36), (7, 1, 55, .3)], v=1, soft=.9)
    # 5-7.5: the grid. bar 4 asks its question, plucked strings tiptoe upstairs into the downbeat
    S.seq(pn, piano, theme((4,)), 5, v=.95, leg=1.1, soft=.65); S.seq(pn, piano, [(0, 2, 41, .4), (.02, 2, 53, .36), (2, 1.8, 43, .4), (2.02, 1.8, 50, .36)], 5, soft=.8)
    S.seq(pz, pizz, [(i / 2, .5, m, .42 + .035 * i) for i, m in enumerate(N('F3 C4 F4 A4 G3 D4 G4 B4'))], 5); S.seq(gl, glock, [(3.5, 1, 86, .45)], 5)
    # 7.5-15: one block of the plan every half beat
    T = 7.5; mel = theme((1, 2, 3))
    S.seq(pn, piano, mel, T, v=1.12, leg=1.05, soft=.4); S.seq(pn, piano, [(b, d, m - 12, v * .7) for b, d, m, v in mel if b >= 4], T, soft=.5); S.seq(gl, glock, [(b, d * 1.1, m + 12, v * (.75 + .02 * b)) for b, d, m, v in mel], T)
    bl = N('A4 C5 E5 C5 A4 E5 G5 E5') + N('G4 B4 D5 G5 C5 E5 G5 E5') + N('A4 C5 F5 C5 A4 D5')                    # 22 blocks
    S.seq(uk, guitar, [(i / 2 + .5, .7, m, .5 + .012 * i) for i, m in enumerate(bl)], T, kind='uke', hum=.004)
    oom = [('A2', 'E3 A3 C4'), ('E3', 'E3 A3 C4'), ('A2', 'E3 G3 C4'), ('G2', 'E3 G3 C4'), ('E2', 'G3 B3 D4'), ('B2', 'G3 B3 D4'), ('C3', 'G3 C4 E4'), ('G2', 'G3 C4 E4'), ('F2', 'A3 C4 E4'), ('C3', 'A3 C4 E4'), ('F2', 'A3 C4 D4'), ('G2', 'G3 B3 D4')]
    for i, (lo, up) in enumerate(oom):
        S.seq(bs, upright, [(i, .75, N(lo)[0], .62 + .06 * (i % 4 == 0))], T); S.seq(pz, pizz, [(i, .4, N(lo)[0] + 12, .42)], T)
        for m in N(up): S.seq(pz, pizz, [(i + .5, .3, m + (12 if i >= 8 else 0), .34 + .01 * i)], T, hum=.008)
    v2 = [(0, 4, 'A3 E4'), (4, 2, 'B3 E4'), (6, 2, 'C4 G4'), (8, 3, 'C4 A4'), (11, 1, 'D4 B4')]
    for k in (0, 1): S.line(ss, [(b, d, N(c)[k], .34 + .022 * b) for b, d, c in v2], T, key=k, players=6, bright=.55, att=.25, pan=(-.35, .35)[k])
    S.line(ss, [(4, 1, 74, .4), (5, 1, 76, .42), (6, 1.5, 79, .5), (7.5, .5, 76, .45), (8, 1.5, 81, .52), (9.5, .5, 79, .55), (10, 1, 81, .6), (11, 1, 83, .66)], T, key=5, players=7, bright=.7, port=.05)   # the strings climb behind the melody
    for i in range(48):
        q = i / 4; dr.put(shaker((.26 + .16 * (i % 4 == 2)) * (.7 + .3 * i / 48), i), T + q * B + S.r.normal(0, .004), pan=.35)
        if i % 4 == 0: S.kick(dr, T + q * B, .45, 'soft', False)
        if i % 8 == 4: dr.put(brush(.6, .2, i, True), T + q * B)
    for i in range(4): dr.put(snare(.2 + .1 * i, 'disco', i), T + (11 + i / 4) * B)
    # 15-17.5: ta-da. G to C, up the stairs, one last wink on beat 3
    T = 15.; dr.put(cym(.5, 3, 1, .8), T); S.kick(dr, T, .7, 'soft', False); S.seq(bs, upright, [(0, 1.4, 36, .75), (1.5, .4, 43, .6), (2, 1.8, 36, .8)], T)
    for c, t, d, v in (('C3 G3 C4 E4 G4', 0, 1.2, .62), ('G3 D4 F4 B4', 1.5, .3, .5), ('C3 G3 C4 E4 G4 C5', 2, 1.9, .7)): S.chord(pn, piano, N(c), T + t * B, d * B, v, soft=.45); S.chord(pz, pizz, N(c), T + t * B, .5, v * .7)
    up = [(0, .5, 72, .7), (.5, .5, 76, .7), (1, .5, 79, .74), (1.5, .25, 81, .7), (1.75, .25, 83, .74), (2, 1.6, 84, .82)]
    S.seq(pn, piano, up, T, soft=.35); S.seq(gl, glock, [(b, d * 1.1, m + 12, v) for b, d, m, v in up], T); S.line(ss, [(b, d * .95, m, v) for b, d, m, v in up], T, key=9, players=8, bright=.85, rel=.5)
    for k, c in enumerate(N('C4 E4 G4')): S.line(ss, [(0, 1.4, c, .5), (1.5, .45, c + (2, 1, 0)[k] if k else 59, .45), (2, 1.7, c, .55)], T, key=20 + k, players=5, bright=.5, rel=.5, pan=(-.4, .4, 0)[k])
    S.seq(gl, glock, [(2 + i / 4, 2, m, .5 - .04 * i) for i, m in enumerate(N('E7 G6 C7 E7 G7'))], T)
    # 17.5-20: evening. he sets the alarm, the melody yawns
    T = 17.5; pd.put(pad(N('F3 A3 C4 E4'), 1.35, .5, .5, .9, (500, 900)), T); pd.put(pad(N('E3 G3 B3 D4'), 1.3, .46, .4, 1.6, (450, 800), 1), T + 1.25); S.seq(bs, upright, [(0, 1.8, 41, .42), (2, 2, 40, .38)], T)
    S.seq(ce, celesta, [(b, d * 1.4, m + 12, v * .85) for b, d, m, v in theme((4,))], T, hum=.012); S.seq(pn, piano, [(b, d * 1.3, m, v * .6) for b, d, m, v in theme((4,))], T, soft=1.)
    S.levels = [(0, 5, -25), (5, 7.5, -22.5), (7.5, 15, -18, .4), (15, 17.5, -16.5), (17.5, 20, -25, .5)]


def alarm(S):
    """A lullaby that refuses to be interrupted. Each slap is one comic pizzicato, each time lazier."""
    rings = S.sync(['alarm', 'ring'], [.625, 2.8, 4.7], hi=7.3); slaps = S.sync('slap', [1.875, 3.75, 5.3], hi=7.3); eyes = 7.5; fear = S.sync('breath', [8.125], 7.9, 8.4)[0]; fear = 8.125 if abs(fear - 8.125) < .1 else fear
    ce = S.track('celesta', 0, send=-7); pd = S.track('pad', -6, send=-8); pz = S.track('pizz', 2, 'studio', -12); bs = S.track('bass', 0, 'studio', -14); mb = S.track('mbox', -9, send=-6); ss = S.track('strings', -5, send=-10); bc = S.track('bcl', -2, 'studio', -10)
    last = [max([s for s in slaps if a < s < b] or [a + 1.]) for a, b in zip(rings, rings[1:] + [9.])]; asleep = lambda t: not any(a - .02 <= t < b + .22 for a, b in zip(rings, last)) and t < eyes - .02
    # the lullaby: theme bars 1 and 2, one beat per beat, rocking in thirds of a beat
    pd.put(pad(N('F3 A3 C4'), 2.4, .5, .5, 1., (420, 760)), 0); pd.put(pad(N('E3 G3 D4'), 2.4, .5, .5, 1., (420, 760), 1), 2.5); pd.put(pad(N('F3 A3 C4 E4'), 2.4, .45, .5, 1., (420, 900), 2), 5)
    for b, d, m, v in theme((1, 2)) + [(8 + x, y, z, .55) for x, y, z in ((0, 1, 72), (1, 1, 76), (2, 1, 74), (3, 1, 72))]:
        if asleep(b * B): S.seq(ce, celesta, [(b, d * 1.5, m + 12, v * .9)], hum=.014)
    rock = ['F3 C4 A4', 'F3 C4 E4', 'F3 C4 A4', 'F3 C4 E4', 'E3 B3 G4', 'E3 B3 D4', 'C3 G3 E4', 'C3 G3 E4', 'F3 C4 E4', 'F3 C4 A4', 'F3 C4 G4', 'F3 C4 A4']
    for i, c in enumerate(rock):
        for j, m in enumerate(N(c)):
            if asleep((i + j / 3) * B): S.seq(mb, musicbox, [(i + j / 3, 1.2, m + 12, .42 - .05 * j)], hum=.01)
    for i, t in enumerate(slaps):                                                                                     # plonk: lower, slower, more elastic every time
        m = 48 - 3 * i; S.seq(pz, pizz, [(0, .5, m + 12, .95 - .12 * i), (0, .5, m, .9 - .1 * i)], t + .01, hum=0, bend=[(0, 1.5 + i), (.05, 0), (.12 + .06 * i, 0), (.5 + .1 * i, -3 - 2 * i)], t60=.7)
        S.seq(bs, upright, [(0, .6, m - 12, .8)], t + .01, hum=0); S.seq(pz, pizz, [(.35 + .12 * i, .3, m + 19, .4 - .06 * i)], t, 1., hum=.01)
    # 5-7.5: hours fly. a sleepy spiral that forgets to be worried
    T = max(slaps[-1] + .35, 5.); k = 0; t = T
    while t < eyes - .08: S.seq(mb, musicbox, [(0, .5, N('A4 C5 E5 G5 A5 C6 E6 G6')[k % 8] + 0, .4 + .02 * k)], t, 1., hum=.004); t += max(.075, .26 * .93 ** k); k += 1
    # 7.5 "11:47": one low question. 8.125: half a second of terror
    S.seq(pz, pizz, [(0, .5, 45, .6), (0, .5, 57, .45)], eyes, 1., hum=0); S.seq(bs, upright, [(0, .5, 33, .6)], eyes, 1., hum=0)
    for i, m in enumerate(N('B4 C5 F5 G#5')): S.line(ss, [(j * .085, .06, m, .8 - .03 * j) for j in range(6)], fear, 1., players=5, key=i, bright=1.2, att=.012, rel=.04, port=.01, pan=-.5 + .33 * i)
    S.seq(pz, pizz, [(i * .075, .2, 84 - i * (1 + i % 2), .75) for i in range(7)], fear + .02, 1.); S.seq(bs, upright, [(0, .3, 32, .9)], fear, hum=0)
    # "neyse." : the clarinet shrugs, slides and lies down again. closing chord far too comfortable
    T = 9.0625; q = [(0, .9, 57, .62), (1.05, .42, 55, .5), (1.55, .5, 57, .55), (2.15, 1.9, 59, .6)]
    S.line(bc, q, T, B * 1.05, voice=reed, port=.16, vib=.16, rel=.14); pd.put(pad(N('F3 A3 C4'), 1.6, .5, .5, .9, (420, 800), 3), T); pd.put(pad(N('E3 G3 D4'), 1.7, .5, .4, 1.6, (420, 700), 4), T + 1.45)
    S.seq(bs, upright, [(0, 1.8, 41, .5), (2.32, 2.4, 40, .5)], T); S.seq(ce, celesta, [(3.1, 1, 83, .4), (3.75, 1, 79, .36), (4.6, 1.5, 76, .34)], T, hum=.02)
    S.levels = [(0, eyes - .02, -24), (eyes, fear - .02, -25, .01), (fear, fear + .6, -17.5, .01), (T, 12.5, -24.5, .1)]


def scroll(S):
    """Lo-fi hypnosis, a tone below everything else: two chords and four notes that forget where they were going."""
    tr = -2; stop = S.sync('powerdown', [12.5], 12, 13.2)[0]; stop = 12.5 if abs(stop - 12.5) < .8 else stop
    ep = S.track('epiano', -3, 'studio', -12, [('lp', 3000)], .35); ch = S.track('chops', 0, 'plate', -11, [('hp', 180), ('lp', 4200)], .25); bs = S.track('bass', 1, None, 0, [('lp', 900)], .3); dr = S.track('drums', 0, 'room', -13, [('lp', 5200)]); tx = S.track('dust', 3, None); pd = S.track('pad', -11, 'plate', -9, [], .5)
    src = Stage('chop', 5.); a = src.track('p', 0, 'studio', -14); src.seq(a, piano, theme((1, 2), tr), leg=1.1, soft=.55, v=1.1, hum=0); src.seq(a, musicbox, theme((1, 2), tr + 12), v=.55, hum=0); clip = src.render().astype(float); clip /= np.abs(clip).max() * 5
    def sl(i, L=.5): a = ns(src.pre + i * .5 * B); return fade(clip[:, a:a + ns(L * B)], .002, .006)
    pat = [[0, 1, 2, 3, 4, 5, 6, 7], [8, 9, 10, 11, 12, 13, 14, 15], [0, 1, 2, 3, 0, 1, 2, 3], [8, 9, 10, 11, 10, 11, 10, 11], [0, 1, 0, 1, 1, 1, 1, 1]]
    S.notes += [('scroll', 'chop', round((8 * i + j) * .5 * B, 4), .3125, 0, 0) for i in range(5) for j in range(8)]
    for bar, p in enumerate(pat):
        T = bar * BAR; low, up = (('F2', 'F3 A3 C4 E4 G4') if bar % 2 == 0 else ('E2', 'E3 G3 B3 D4 F#4'))
        for j, k in enumerate(p): ch.put(sl(k), T + (j * .5 + (.05 if j % 2 else 0)) * B)
        if bar == 4:
            for j in range(4): ch.put(sl(1, .25), T + (3 + j / 4) * B, .8)
        up = [m + tr for m in N(up)]; S.chord(ep, epiano, up, T + .01, 1.35 * B, .5, .009); S.chord(ep, epiano, up[1:], T + 2.55 * B, 1.1 * B, .42, .007)
        S.seq(bs, ebass, [(0, 1.3, N(low)[0] + tr, .62), (1.55, .35, N(low)[0] + tr, .4), (2.55, 1., N(low)[0] + tr, .55), (3.6, .35, N(low)[0] + tr + 7, .4)], T, bright=.1); pd.put(pad(up[1:], 2.3, .4, .3, .3, (500, 1100), bar), T)
        for b, v in ((0, .85), (1.55, .45), (2.55, .75)): S.kick(dr, T + b * B, v, 'soft')
        for b in (1, 3): dr.put(snare(.55, 'lofi', bar * 4 + b), T + b * B + .012)
        for j in range(8): dr.put(hat(.34 if j % 2 == 0 else .24, key=bar * 8 + j), T + (j * .5 + (.055 if j % 2 else 0)) * B, pan=.25)
    tx.put(crackle(15, .9), -.2); w = wow(.0030, .47, .00022); ch.fx.append(w); ep.fx.append(wow(.0024, .39)); ch.lp([(0, 5200), (7.5, 3600), (12.5, 1700)]); ep.lp([(0, 3200), (12.5, 1300)])
    S.cuts = [(stop, 99)]; S.levels = [(0, 12.4, -20)]; S.glue = 1.8


def _groove(S, T, beats, tk, tr=5, start=0, full=True):
    """nu-disco with a goblet drum and arabesque strings. chords i v VI VII. tk = dict of tracks"""
    ch = [('A1', 'A3 C4 E4 G4'), ('E1', 'G3 B3 D4 E4'), ('F1', 'A3 C4 E4 G4'), ('G1', 'G3 B3 D4 A4')]; R = S.r
    for q in range(start * 4, (start + beats) * 4):
        b = q / 4; t = T + (b - start) * B; bar = int(b // 4) % 4; bb = b % 4; push = bar == 2 and bb >= 3; lo, up = ch[3 if push else bar]; root = N(lo)[0] + tr; s16 = q % 16
        if q % 4 == 0: S.kick(tk['kick'], t, .86)
        if s16 in (4, 12): tk['clap'].put(clap(.75, q), t); tk['clap'].put(snare(.42, 'disco', q), t)
        tk['hat'].put(hat([.34, .2, .0, .24][q % 4], key=q), t + R.normal(0, .002) + (.006 if q % 2 else 0), pan=.3)
        if q % 4 == 2: tk['hat'].put(hat(.5, True, q), t, pan=.25)
        tk['hat'].put(tamb([.18, .16, .4, .2][q % 4], q), t + .004, pan=-.45)
        dk = {0: ('dum', .7), 2: ('tek', .55), 3: ('ka', .28), 5: ('ka', .26), 6: ('tek', .6), 8: ('dum', .66), 9: ('ka', .25), 11: ('ka', .3), 12: ('tek', .62), 14: ('tek', .4), 15: ('ka', .36)}.get(s16)
        if dk: tk['dar'].put(darbuka(dk[0], dk[1], q), t + R.normal(0, .003), pan=-.25)
        bp = {0: (0, .8, .4), 2: (12, .66, .3), 3: (0, .42, .2), 4: (0, .74, .4), 6: (12, .7, .3), 7: (7, .45, .2), 8: (0, .78, .4), 10: (12, .68, .3), 11: (0, .45, .2), 12: (0, .72, .35), 13: (12, .4, .2), 14: (12, .68, .3), 15: (10, .5, .2)}.get(s16)
        if bp: S.seq(tk['bass'], ebass, [(0, bp[2], root + bp[0], bp[1])], t, hum=.002, bright=.45)
        gp = {0: 0, 1: 1, 2: 2, 3: 1, 4: 0, 6: 2, 7: 2, 8: 0, 9: 1, 10: 2, 11: 1, 13: 2, 14: 1, 15: 2}.get(s16)
        if gp is not None:
            for i, m in enumerate(N(up)[1:]): tk['gtr'].put(guitar(m + 12 + tr, .11 if gp == 2 else .03, .62 if gp == 2 else .3, q + i, mute=gp != 2), t + i * .0025 + R.normal(0, .002), pan=.5)
        if s16 in (0, 3, 6, 10, 13): S.chord(tk['keys'], piano, [m + tr for m in N(up)], t, .3 * B, .62, .002, soft=.15, hum=.002) if tk.get('keys') else None


def friends(S):
    """Ten seconds of one thin line in a big dark room. Then the door opens."""
    # the lonely line: the theme an octave down, a hand that keeps stopping. D minor
    pn = S.track('piano', 0, 'big', -6); far = S.track('far', -4, 'room', -4)
    buzz = S.sync('buzz', [5.0], 4, 6.5)[0]
    for t, d, m, v in ((.94, .8, 62, .5), (1.72, 1.3, 69, .56), (3.02, .5, 67, .42), (3.44, .6, 69, .46), (3.95, .8, 72, .5)): S.seq(pn, piano, [(0, d, m, v)], t, 1., soft=1., hum=.01)
    S.seq(pn, piano, [(0, 1.7, 69, .4)], min(buzz - .3, 4.75), 1., soft=1., hum=.01)
    S.seq(pn, piano, [(0, .7, 67, .4), (.75, .8, 69, .36), (1.6, 1.4, 71, .34)], 6.35, 1., soft=1., hum=.01)
    if not S.has('tick', 'tock', lo=0, hi=10, k=4):
        ck = S.track('clock', -9, 'room', -9)
        for i in range(14): ck.put(ref(eq(noise(ns(.03), 'ck', i % 2), ('bp', 2300 if i % 2 else 1750, 5)) * np.exp(-tt(ns(.03)) / .005), .03) * .22, i * B + B)
    # the party is already there, behind a wall
    for i, v in enumerate((.35, .5, .7, .9)):
        S.kick(far, 7.5 + i * B, v, 'wall', False)
        for j, q in enumerate((0, .5, .75)): S.seq(far, ebass, [(q, .3, (38, 50, 38)[j], .5 * v)], 7.5 + i * B, bright=0., log=False)
    far.lp([(7, 120), (9.3, 230), (9.95, 900)]); far.cut(9.99)
    # 10.0
    G = 10.0; g = dict(kick=S.track('kick', 3, None), clap=S.track('clap', -1, 'plate', -12), hat=S.track('hats', 3.5, 'studio', -18, [('hp', 3000)]), dar=S.track('darbuka', -3, 'studio', -14), bass=S.track('bass', 3, None, 0, [], .45), gtr=S.track('guitar', -11, 'studio', -14, [('hp', 350), ('pk', 1800, 3, 1)], .2), keys=S.track('keys', -9, 'plate', -13, [('hp', 180)], .4))
    pk = S.track('pick', -4, 'plate', -10); x = cym(.6, 1.2, 2)[:, ::-1]; pk.put(fade(x, .05, .004), G - x.shape[1] / SR); [pk.put(snare(.3 + .14 * i, 'disco', i), G - (4 - i) * B / 8) for i in range(4)]
    _groove(S, G, 12, g); pk.put(cym(.75, 3.5, 3), G); pk.put(cym(.5, 2.4, 1), G + 5)
    ss = S.track('strings', 2, 'plate', -9, [('hp', 200)], .12); pd = S.track('pad', -8, 'hall', -10, [('hp', 200)], .7); gl = S.track('glock', -13, 'plate', -8); br = S.track('brass', -11, 'plate', -12, [], .2)
    m = [(b, d, p, min(.86, v + .22)) for b, d, p, v in theme((1, 2, 3), 5)]; m[-1] = (11, .5, 76, .8)
    turn = [(b, d * .97, p, v) for b, d, p, v in m]; tail = [(11.5, .125, 77, .75), (11.625, .125, 79, .78), (11.75, .125, 81, .8), (11.875, .125, 84, .84)]
    S.line(ss, turn + tail, G, key=1, players=10, port=.06, att=.022, rel=.09, vib=.2, bright=1.15); S.line(ss, [(b, d, p - 12, v * .9) for b, d, p, v in turn + tail], G, key=2, players=7, port=.05, att=.022, rel=.09, bright=.9)
    run = [(6, .25, 84, .7), (6.25, .25, 83, .66), (6.5, .25, 81, .66), (6.75, .25, 79, .64), (7, .25, 81, .7), (7.25, .25, 83, .7), (7.5, .25, 84, .74), (7.75, .25, 88, .8)]                               # the answer, Turkish pop style, while the melody holds
    S.line(ss, [(b, d * .9, p, v) for b, d, p, v in run], G, key=3, players=8, port=.03, att=.012, rel=.05, bright=1.2, pan=.25); S.line(ss, [(3.25, .2, 84, .66), (3.5, .2, 81, .66), (3.75, .22, 79, .66)], G, key=4, players=6, att=.012, rel=.05, pan=.3)
    for i, c in enumerate(('D4 F4 A4 C5', 'C4 E4 G4 A4', 'D4 F4 A4 C5')): pd.put(pad(N(c), 2.4 if i < 2 else 1.8, .6, .02, .2, (1500, 2600), i), G + i * BAR)
    pd.put(pad(N('C4 E4 G4 D5'), .55, .6, .02, .2, (1600, 2800), 7), G + 11 * B)
    for i, (b, c) in enumerate(((1.5, 'D4 F4 A4'), (3.5, 'C4 E4 G4'), (5.5, 'C4 E4 A4'), (7.5, 'C4 E4 A4'), (9.5, 'D4 F4 Bb4'), (10.75, 'D4 F4 Bb4'))):
        for j, p in enumerate(N(c)): S.line(br, [(0, .3, p, .8)], G + b * B, voice=reed, kind='brass', key=i * 3 + j, att=.012, rel=.05, pan=-.4 + .4 * j)
    S.seq(gl, glock, [(b, 1, p, v) for b, d, p, v in m if b >= 4], G, v=.9)
    # 17.5: four people on a wall, first light. bar 4 arrives as if nothing had been loud
    D = 17.5; dp = S.track('dawn', 1, 'hall', -7); dg = S.track('nylon', -4, 'hall', -9, pan=-.3); ds = S.track('dawnstr', -4, 'big', -7); db_ = S.track('dawnbass', -2, 'room', -16); dd = S.track('dawnpad', -6, 'big', -7)
    S.seq(dp, piano, theme((4,), 5), D + .02, v=.95, leg=1.3, soft=.8, hum=.012); S.seq(dp, piano, [(b, d * 1.2, p, v * .85) for b, d, p, v in theme((1,), 5)][:6], D + 2.5, soft=.85, hum=.014)
    S.line(ds, [(0, 2, 65, .42), (2, 2, 64, .42), (4, 5.5, 69, .46)], D, key=11, players=7, bright=.4, att=.35, rel=1.2, pan=-.3); S.line(ds, [(0, 2, 70, .4), (2, 2, 72, .44), (4, 5.5, 76, .42)], D, key=12, players=7, bright=.45, att=.35, rel=1.2, pan=.3)
    S.seq(db_, upright, [(0, 1.9, 34, .55), (2, 1.9, 36, .5), (4, 3.8, 41, .5)], D); dd.put(pad(N('Bb2 F3 D4'), 1.3, .5, .25, .8, (500, 1000), 1), D); dd.put(pad(N('C3 G3 E4'), 1.3, .5, .3, .8, (500, 1000), 2), D + 1.25); dd.put(pad(N('F3 C4 E4'), 2.6, .5, .4, 2., (500, 1100), 3), D + 2.5)
    arp = N('Bb3 D4 F4 D4') + N('C4 E4 G4 E4') + N('F3 C4 E4 G4 A4 G4 E4 C4'); S.seq(dg, guitar, [(i / 2, 1.5, p, .42) for i, p in enumerate(arp)], D, hum=.012)
    S.tail = 5; S.levels = [(0, 9.3, -28), (G, D - .05, -12.6, .001), (D, 22.5, -21, .12)]; S.glue = 1.5


def library(S):
    """On tiptoe. The bass clarinet has the theme and very tired feet. Then he is late."""
    bc = S.track('bcl', 1, 'studio', -10); bs = S.track('bass', 1, 'studio', -14); dr = S.track('brush', -1, 'studio', -12); pz = S.track('pizz', -1, 'studio', -12); ce = S.track('celesta', -8, send=-6); hm = S.track('hum', -8, 'room', -10); mr = S.track('marimba', -3, 'studio', -12)
    run = S.sync('bell', [7.5], 7.2, 8.7)[0]; hall = 10.
    walk = [(0, 38), (2, 45), (3, 44), (4, 43), (6, 38), (7, 37), (8, 36)]
    S.seq(bs, upright, [(b, .7, m, .62 - .02 * b) for b, m in walk], hum=.014)
    q = [(b + (.06 if i % 2 else 0), min(d, .5) * (.55 if d < 2 else 3), m, v) for i, (b, d, m, v) in enumerate(theme((1, 2), -19))]
    S.line(bc, q[:9] + [(6.05, 1.5, 57, .5)], 0, voice=reed, port=.02, att=.022, rel=.06)
    S.line(bc, [(0, 1.9, 53, .42), (2.1, 1.6, 50, .36)], 5.1, voice=reed, port=.3, att=.25, rel=.5, vib=.12, key=2)                                    # asleep: two long breaths
    for i in range(11):
        if i * B < run - .3: dr.put(brush(.34, .5, i), i * B + .02, pan=.2 - .4 * (i % 2)); (dr.put(brush(.46, .2, i, True), i * B) if i % 2 and i < 8 else None)
    S.seq(ce, celesta, [(8.5, 2, 81, .5), (10, 2, 76, .42)], hum=.02)
    # the chase: theme head four times as fast, a step higher every time it is not fast enough
    n = max(3, int(round((hall - run) / .625))); T = run
    for k in range(n):
        t = T + k * .625; up = k * 2 if k < n - 1 else 7
        S.seq(mr, marimba, [(b, .5, m + 5 + up, .7 + .05 * k) for b, d, m, v in TH_run], t, .15625, hum=.003); S.seq(pz, pizz, [(b, .3, m - 7 + up, .6) for b, d, m, v in TH_run], t, .15625, hum=.004)
        S.seq(bs, upright, [(0, .3, 38 + up, .75), (1, .3, 45 + up, .62)], t, .3125, hum=.004)
        for j in range(4): dr.put(brush((.62, .4, .7, .42)[j], .1, k * 4 + j, True), t + j * .15625)
    S.seq(pz, pizz, [(0, .3, 50, .8), (0, .3, 38, .8)], hall, hum=0); S.seq(bs, upright, [(0, .3, 26 + 12, .8)], hall, hum=0)
    # 10-12.5: a voice explaining something, all on one note
    hn = np.sin(TAU * 100 * tt(ns(2.6))) + .5 * np.sin(TAU * 200 * tt(ns(2.6)) + 1) + .22 * np.sin(TAU * 400 * tt(ns(2.6))) + .12 * np.sin(TAU * 1200 * tt(ns(2.6))); hm.put(ref(fade(hn, .3, .4), .3) * .22, hall)
    bb = [(0, .16), (.2, .1), (.34, .1), (.5, .22), (.86, .1), (1.0, .1), (1.14, .3), (1.6, .12), (1.76, .12), (1.92, .3)]; S.line(bc, [(a + .25, d, 52, .3) for a, d in bb], hall, 1., voice=reed, key=5, att=.03, rel=.04, vib=0, port=.01)
    S.levels = [(0, run - .05, -23.5), (run, hall, -17, .02), (hall + .2, 12.5, -34, .1)]


def family(S):
    """One hand on the piano. The same six notes each time she calls, and each time fewer of them."""
    pn = S.track('piano', 0, 'big', -8); gh = S.track('ghost', -8, 'big', -4); calls = []
    for t in S.sync(['ring', 'buzz'], [1.25, 5., 8.75], 0, 10.3):                                                      # three calls; each may ring more than once
        if not calls or t - calls[-1] > 2: calls.append(t)
    calls = calls if len(calls) == 3 else [1.25, 5., 8.75]
    ph = [(0, 1, 69, .56), (1, 1, 76, .62), (2, .5, 74, .48), (2.5, .5, 76, .5), (3, 1, 79, .58), (4, 1.8, 76, .5)]
    low = [N('A2 E3'), N('F2 C3'), N('D2 A2')]; keep = [(0, 1, 2, 3, 4), (0, 1, 3, 4), (0, 1)]                      # what is left of it
    S.seq(pn, piano, [(0, 2, 57, .4), (.9, 1.8, 64, .36)], .1, 1., soft=1.)
    for c, t in enumerate(calls):
        t += .04; S.seq(pn, piano, [(0, 5.4, low[c][0], .44 - .04 * c), (1, 4.4, low[c][1], .34 - .03 * c)], t, soft=1., hum=.012)
        S.seq(pn, piano, [(b, d * 1.9, m, v * (1 - .1 * c)) for i, (b, d, m, v) in enumerate(ph) if i in keep[c]], t, soft=.92, hum=.018)
    # 10.5: borrowed colours poured into the hole; they run out again
    x = np.zeros((2, ns(3.2)))
    for i, m in enumerate(N('D4 F4 A4 C5 E5')): x += st(strings([(.05 + .1 * i, 1.7 - .1 * i, m, .5)], 3.2, 5, key=i, bright=.6, att=.4, rel=.8)[0], -.6 + .3 * i)
    i = np.arange(x.shape[1]) - ns(1.) * 0; w = tt(x.shape[1]); warp = np.cumsum(1 - .25 * smooth01((w - 1.35) / 1.2)); gh.put(np.stack([np.interp(warp, np.arange(len(c)), c) for c in x]), 10.45); gh.lp([(10, 500), (11.4, 2400), (12.2, 1200), (13.2, 200)])
    S.seq(pn, piano, [(0, 1.2, 69, .4), (0, 1.3, 45, .34)], 13.1, 1., soft=1.); S.cuts = []
    S.levels = [(0, 10.4, -25.5), (10.45, 12.9, -28, .3), (13, 15, -29, .1)]


def zero(S):
    """Everything at once for three seconds, then one note and nothing."""
    cut = S.sync('pop', [3.125], 2.6, 3.9)[0]; land = S.sync('thud', [cut + .9375], cut, 5.)[0]
    sp = S.track('pluck', -2, 'plate', -11); mr = S.track('marimba', -3, 'studio', -14); pn = S.track('piano', -2, 'studio', -14); dr = S.track('drums', -4, 'studio', -16); ss = S.track('strings', -6, 'plate', -10); fx = S.track('riser', -12, 'plate', -12); bs = S.track('bass', -2, None)
    sc = [0, 7, 5, 7, 10, 7]; t = 0.; k = 0; st_ = .15625
    while t < cut:
        o = 12 * (k // 6 % 2); step = [0, 2, 3, 5, 7, 9, 10, 12, 14, 15, 17, 19, 21, 22, 24, 26][min(15, k // 5)]; m = 57 + step + sc[k % 6]; v = .5 + .4 * t / cut
        S.seq(sp, sawpluck, [(0, .1, m + 12, v)], t, 1., hum=.002, cut=2200 + 1900 * t); S.seq(mr, marimba, [(0, .3, m + 12, v)], t, 1., hum=.003); (S.seq(pn, piano, [(0, .12, m, v)], t, 1., soft=.2, hum=.003) if k % 2 == 0 else None)
        dr.put(hat(.3 + .1 * (k % 2), key=k), t, pan=.4 - .8 * (k % 2)); t += st_; k += 1; st_ = max(.055, .15625 * .5 ** (t / 1.9))
    for i in range(5): S.kick(dr, i * B, .6 + .06 * i, 'dnb', False); S.seq(bs, ebass, [(0, .8, 33 + [0, 2, 3, 5, 7][i], .7)], i * B)
    for i in range(10): S.kick(dr, i * B / 2 + B / 4, .4, 'dnb', False) if i * B / 2 + B / 4 > 1.8 else None
    S.line(ss, [(i * .625, .61, 69 + [0, 3, 7, 10, 14][i], .5 + .08 * i) for i in range(5)], 0, 1., players=8, port=.3, bright=1.1); fx.put(riser_(cut, .7), 0)
    S.cuts = [(cut, land)]
    nt = S.track('note', 0, 'night', -9); nt.put(drone_glass(71, 12.5 + 2.4 - land - .1, .6, 1.8, .5, .28), land + .1); lo = S.track('pulse', 2, 'big', -10, [('lp', 220)])
    for t in (7.5, 10., 12.5): S.kick(lo, t, .5, 'wall', False)
    S.notes.append(('zero', 'drone_glass', land + 2.2, 6., 71, .6)); S.levels = [(0, cut - .02, -16.5), (land, 12.5, -30, .001)]; S.tail = 2.5; S.dtail = 1


def _claude(S, tr, t, v=1.):
    """the sound of the sunburst: a small sun coming up, C major seventh, felt and celesta over a soft pad"""
    tr.put(pad(N('C3 G3 B3 E4'), .4, .62, .05, 1.1, (620, 1500), 77, .01), t, v); S.chord(tr, piano, N('C3 G3 E4'), t, 1.0, .38 * v, .012, soft=1.); S.chord(tr, celesta, N('E5 G5 B5'), t + .02, 1.6, .40 * v, .055)


def turbo(S, plant=True):
    """23:41. The clock, a riser, and then the theme with its hair on fire. E minor, then G minor."""
    snap = 0.; drop = 8.75; tk = S.track('ticks', -7, 'room', -14); os_ = S.track('ostinato', -1, 'studio', -13); lo = S.track('low', -7, 'studio', -16); tr = S.track('tremolo', -6, 'hall', -9); fx = S.track('riser', -6, 'plate', -10); dr = S.track('build', -4, 'plate', -13)
    tr.put(st(drone_glass(71, 2.6, .5, .3, 1.4)[0]), 0); lo.put(kick(.9, 'wall'), .02); S.seq(lo, piano, [(0, 2.4, 28, .8), (0, 2.4, 40, .6)], .02, 1., soft=.5)
    q = [(i * .078125, .06, 71 + (0 if i < 24 else 1 if i < 64 else 0 if i < 88 else 3), .32 + .0035 * i) for i in range(104)]; S.line(tr, [x for x in q if x[0] < 7.9], .35, 1., players=7, att=.012, rel=.03, port=.005, bright=1.1, key=4)
    for i in range(int((drop - 1.25) / .15625)):
        t = 1.25 + i * .15625; p = i / 48
        if t < drop - .34:
            tk.put(ref(eq(noise(ns(.03), 'tk', i % 4), ('bp', (2600, 2100)[i % 2], 4)) * np.exp(-tt(ns(.03)) / .004), .03) * (.32 if i % 4 == 0 else .15) * (1 + .6 * p), t, pan=.3 if i % 2 else -.3)
            if t >= 2.5: S.seq(os_, pizz, [(0, .1, N('E3 E3 B3 E3 D4 E3 B3 E3')[i % 8] + (12 if t > 6.25 and i % 2 else 0), .34 + .3 * p)], t, 1., hum=.003, t60=.25); S.seq(os_, sawpluck, [(0, .05, N('E2 E3 B2 E3 D3 E3 B2 E3')[i % 8], .3 + .35 * p)], t, 1., hum=.002, cut=500 + 2200 * p)
    for i in range(9): (S.kick(lo, 2.5 + i * B, .45 + .04 * i, 'wall', False), S.seq(lo, ebass, [(0, .5, 28 if i < 6 else 29 if i < 8 else 28, .5 + .03 * i)], 2.5 + i * B, bright=.1))
    t = 6.25; st_ = .15625
    while t < drop - .33: dr.put(snare(.12 + .5 * (t - 6.25) / 2.2, 'dnb', int(t * 100)), t); t += st_; st_ = .15625 if t < 7.5 - .001 else .078125
    fx.put(riser_(2.2, .8, 1), 6.22); fx.put(shepard(2.2, .5, .5, grow=1.5, chord=(0,), key=3) * smooth01(tt(ns(2.2)) / 2.0), 6.22)
    if plant: ck = S.track('claude', -4, 'hall', -9); keep, S.r = S.r, rng('plant'); _claude(S, ck, 5.); _claude(S, ck, 7.27); S.r = keep                       # the sunburst's own sound under "hangi konu?" and "tamam. otur.", so that the ending can quote it
    for q_ in (tk, os_, lo, tr, fx, dr): q_.cut(drop - .32, drop)                                                    # one held breath before the drop
    # ---- 8.75: 192 bpm
    T = drop; b_ = .3125; kk = S.track('kick', 3, None); sn = S.track('snare', 1, 'plate', -14); hh = S.track('hats', 0, 'studio', -18); bs = S.track('bass', 2, None, 0, [], .5); ld = S.track('lead', -1, 'plate', -10, [], .15); ls = S.track('leadstr', -1, 'plate', -10, [], .15); ar = S.track('arp', -7, 'plate', -11, [], .35); pd = S.track('pad', -8, 'hall', -12, [('hp', 200)], .6); cy = S.track('cym', -3, 'plate', -12); gl = S.track('glock', -12, 'plate', -9)
    prog = [(28, 'E3 G3 B3 D4'), (35, 'D3 F#3 A3 B3'), (36, 'E3 G3 B3 C4'), (38, 'D3 F#3 A3 D4')]; bass = []
    for bar in range(9):
        up = 3 if bar >= 4 else 0; r_, c = prog[bar % 4] if bar < 8 else (28, 'E3 G3 B3 D4'); t0 = T + bar * 4 * b_; r_ += up; c = [m + up for m in N(c)]
        for b, v in ((0, .95), (2.5, .85)) + (((1.75, .5),) if bar % 2 else ()): S.kick(kk, t0 + b * b_, v, 'dnb')
        for b, v in ((1, .9), (3, .9), (1.75, .22), (2.25, .3), (3.75, .34 if bar % 2 else .2)): sn.put(snare(v, 'dnb', bar * 7 + int(b * 4)), t0 + b * b_ + S.r.normal(0, .0015))
        for j in range(16): hh.put(hat((.42, .16, .3, .2)[j % 4], key=bar * 16 + j), t0 + j * b_ / 4 + S.r.normal(0, .0012), pan=.35 if j % 2 else -.2)
        for j in (1, 3, 5, 7): hh.put(hat(.36, True, j), t0 + j * b_ / 2, pan=.2)
        bass += [(t0 - T, 1.45 * b_, r_), (t0 - T + 1.5 * b_, .9 * b_, r_), (t0 - T + 2.5 * b_, .95 * b_, r_ + 12), (t0 - T + 3.5 * b_, .5 * b_, r_ + (7 if bar % 4 else 10))]
        ap = [c[0], c[2], c[3], c[1] + 12, c[2] + 12, c[3], c[2], c[1]]
        for j in range(16): S.seq(ar, sawpluck, [(0, .06, ap[j % 8] + 12 + (12 if bar >= 4 and j % 4 == 2 else 0), .5 + .1 * (j % 4 == 0))], t0 + j * b_ / 4, 1., hum=.001, pan=.6 * math.sin(j * 1.7), cut=1500 + 500 * bar)
        pd.put(pad([m + 12 for m in c], 4 * b_ - .05, .6, .01, .12, (1400, 2600), bar), t0)
        if bar in (0, 4, 8): cy.put(cym(.85 if bar < 8 else .7, 3.2, bar), t0)
        elif bar % 2 == 0: cy.put(cym(.4, 1.6, bar), t0)
    bs.put(reese([(a, d, m) for a, d, m in bass], 11.4, .85), T); S.notes += [('turbo', 'reese', round(T + a, 4), round(d, 4), m, .85) for a, d, m in bass]
    lead = theme((1, 2, 3, 4), 7) + [(16 + b, d, m, v) for b, d, m, v in theme((1, 2, 3, 4), 10)] + [(32 + i / 4, .25, m, .6 + .018 * i) for i, m in enumerate(N('G5 A5 Bb5 D6 A5 Bb5 D6 F6 Bb5 D6 F6 G6 D6 F6 G6 Bb6'))]
    lead = [(b, d, m, min(.95, v + .22)) for b, d, m, v in lead]; prev = None
    for b, d, m, v in lead: S.seq(ld, supersaw, [(b, d * .93, m, v)], T, b_, hum=.001, glide=prev, cut=5200 + 60 * b); S.seq(ld, supersaw, [(b, d * .9, m - 12, v * .8)], T, b_, hum=.001, cut=3600, log=False); prev = m if d >= .5 else None
    S.line(ls, [(b, d * .97, m, v) for b, d, m, v in lead], T, b_, players=9, port=.035, att=.012, rel=.05, bright=1.25, key=8); S.line(ls, [(b, d * .97, m - 12, v * .8) for b, d, m, v in lead], T, b_, players=6, port=.035, att=.012, rel=.05, key=9)
    S.seq(gl, glock, [(b, 1, m, .6) for b, d, m, v in lead if 16 <= b < 32], T, b_, hum=.001)
    for i in range(12): sn.put(snare(.3 + .05 * i, 'dnb', 50 + i), T + (33 + i / 4) * b_)
    # ---- 20: the last page. morning, and he is still vibrating
    E_ = 20.; S.kick(kk, E_, .95, 'dnb', False); cy.put(cym(.85, 4., 1), E_); S.chord(S.track('hit', 0, 'big', -8), piano, N('G1 G2 D3 G3 Bb3 D4 G4 D5'), E_, .5, .85, .002, soft=.1)
    sh = S.track('shimmer', -3, 'big', -7); jt = S.track('jitter', -7, 'big', -8); t = E_ + .12; k = 0; no = N('G6 D7 Bb6 D7 A6 D7 Bb6 F7')
    while t < 24.4:
        p = (t - E_) / 4.4; hic = .5 if int(t * 8) % 9 == 4 else 1; S.seq(sh, celesta, [(0, .3, no[k % 8] - (12 if k % 5 == 0 else 0), (.62 - .26 * p) * hic)], t, 1., hum=.006, pan=.7 * math.sin(k * 2.1)); t += .078125 * (1 + .25 * (k % 7 == 3)); k += 1
    for i, m in enumerate(N('G5 D6')): S.line(jt, [(j * .078125, .055, m, .5 * (1 - j / 62)) for j in range(54)], E_ + .05, 1., players=5, att=.01, rel=.04, port=.002, key=30 + i, pan=-.4 + .8 * i, bright=1.2)
    pd2 = S.track('sunrise', -6, 'big', -8); pd2.put(pad(N('G3 D4 F4 Bb4'), 1.2, .5, .1, .9, (700, 1300), 40), E_ + .05); pd2.put(pad(N('Eb3 G3 D4 G4'), 2.4, .55, .9, .9, (600, 1700), 41), E_ + 1.25)
    S.seq(sh, glock, [(b, 1, m + 10, .5) for b, d, m, v in theme((1,))], 21.875, .234, hum=.008); S.kicks += []
    for i in range(7): lo.put(kick(.42 - .03 * i, 'wall', i), E_ + .625 * (i + 1) + (.0 if i % 2 else -.12))
    S.cuts = [(drop - .25, drop - .025)]; S.tail = .5; S.levels = [(0, 6.2, -24.5), (6.2, 8.4, -18.5, .5), (drop, 19.95, -12.2, .001), (20, 25, -21.5, 1.)]; S.glue = 1.5


def exam(S):
    """Silence, a stamp, the smallest brass band in the world, and a beach that lasts three seconds."""
    stamp = S.sync('stamp', [5.], 4, 6)[0]; ho = S.track('hold', -6, 'big', -6); ho.put(drone_glass(88, stamp - 3.05, .45, 1.3, .02), 3.1); ho.cut(stamp - .01, stamp + .5)
    T = 6.25; br = S.track('toys', 0, 'studio', -11); dr = S.track('toydrum', -4, 'studio', -12); gl = S.track('glock', -8, 'hall', -10); pz = S.track('pizz', -2, 'studio', -12)
    fan = [(0, .2, 0), (.25, .2, 0), (.5, .4, 0), (1, .4, 1), (1.5, .2, 0), (1.75, .2, 1), (2, .72, 2)]; vo = [N('G4 E4 G5'), N('E4 G4 E5'), N('C4 C5 C5')]; stairs = [(67, 72, 76), (64, 67, 72), (60, 64, 67)]
    for k in range(3): S.line(br, [(b, d, stairs[k][s], .62 + .1 * s) for b, d, s in fan[:-1]] + [(2, .66, stairs[k][2] + (0, 0, 0)[k], .85), (2.66, .16, stairs[k][2] - 1.2, .5)], T + .006 * k, voice=reed, kind='toy', key=k, att=.014, rel=.035, vib=.3, port=.03, pan=(0, -.5, .5)[k])
    S.line(S.track('tuba', -2, 'studio', -13), [(0, .3, 48, .6), (1, .3, 43, .6), (2, .7, 48, .75), (2.8, .2, 36, .6)], T, voice=reed, att=.02, rel=.04, vib=0)
    for b, v in [(0, .5), (.25, .4), (.5, .55), (1, .6), (1.5, .4), (1.75, .5), (2, .8)] + [(2 + i / 8, .3) for i in range(1, 5)]: dr.put(snare(v * .8, 'disco', int(b * 8)), T + b * B)
    S.kick(dr, T + 2 * B, .7, 'soft', False); dr.put(cym(.5, 1.2, 2), T + 2 * B); S.seq(gl, glock, [(2, 2, 91, .6), (2.02, 2, 96, .6)], T); S.seq(pz, pizz, [(2.8, .3, 48, .7), (2.8, .3, 60, .6)], T, hum=0)
    # the beach. the theme needs no new notes, only another chord under it: over C it has no worries
    H = 8.125; uk = S.track('uke', -1, 'studio', -14, pan=-.25); wh = S.track('whistle', -3, 'hall', -9); mr = S.track('marimba', -6, 'studio', -12, pan=.35); bs = S.track('bass', 0, 'room', -18); sh = S.track('shaker', -7, 'studio', -16)
    cho = ['G4 C4 E4 A4', 'G4 C4 E4 A4', 'A4 C4 F4 A4', 'A4 C4 E4 G4']; bl = [(36, 43), (45, 40), (41, 48), (43, 47)]
    for k in range(4):
        t = H + k * 1.25
        for b, v in ((0, .55), (1, .4), (1.5, .5), (2.5, .5), (3, .38), (3.5, .42)):
            c = N(cho[k]); c = c if b not in (1, 3) else c[::-1]
            for i, m in enumerate(c): S.seq(uk, guitar, [(b, .8, m, v)], t + i * .011, .3125, kind='uke', hum=.004)
        S.seq(bs, upright, [(0, 1.3, bl[k][0], .6), (1.5, .4, bl[k][0], .4), (2, 1.6, bl[k][1], .52)], t, .3125); S.seq(mr, marimba, [(.5, .5, 76, .4), (1.5, .5, 79, .4), (2.5, .5, 81, .42), (3.5, .5, 79, .36)], t, .3125)
        for j in range(8): sh.put(shaker(.4 if j % 4 == 2 else .25, j), t + j * .15625 + (.012 if j % 2 else 0))
    S.line(wh, [(b + (.05 if i % 2 else 0), d, m, v) for i, (b, d, m, v) in enumerate(theme((1, 2), 0))], H + .02, voice=reed, kind='whistle', port=.11, vib=.28, att=.05, rel=.09)
    er = S.sync('erase', [10.6], 9.8, 12)[0]                                                                          # the eraser takes the beach with it
    for q in (uk, wh, mr, bs, sh): q.lp([(er, 16000), (er + .35, 2600), (er + 1.0, 420), (er + 1.5, 120)]); q.auto((er, 0), (er + .5, -5), (er + 1.1, -16), (er + 1.5, -60))
    S.levels = [(3, 4.98, -34), (6.2, 8.05, -18, .02), (H, er, -19.5, .05)]; S.tail = 1.


TH_run = [(0, .5, 69, .6), (.5, .5, 76, .6), (1.5, .5, 74, .6), (2, .5, 76, .6), (2.5, .5, 79, .6), (3, .5, 76, .6), (3.5, .5, 74, .5)]


def _lap(S, tk, T, bt, tr, laps=1, v=1., voices=3, bars=16):
    """the round: a music box chasing itself one bar behind and two bars behind, over ratchet and plucked bass"""
    mel = theme((1, 2, 3, 4), tr); end = 16 * laps
    for L in range(laps):
        for k in range(voices):
            for b, d, m, ve in mel:
                q = b + 4 * k + 16 * L
                if q >= end: q -= end                                                                               # the tail wraps to the front: a closed ring
                S.seq(tk['box'], musicbox, [(q, max(d, 1.2), m + (12, 24, 0)[k], ve * v * (1, .46, .8)[k])], T, bt, hum=.0025, pan=(0, .55, -.55)[k])
        for i, m in enumerate([45, 52, 40, 47, 41, 48, 43, 47]): S.seq(tk['pz'], pizz, [(16 * L + 2 * i, .4, m + tr, .6 * v)], T, bt, hum=.003)
    for i in range(int(end * 2)): tk['rat'].put(ref(eq(noise(ns(.02), 'rt', i % 5), ('bp', 3400 - 500 * (i % 2), 6)) * np.exp(-tt(ns(.02)) / .0025), .02) * (.22 if i % 2 == 0 else .12) * v, T + i * bt / 2, pan=.2)


def loop(S):
    """Laps of 5, 3.75, 2.5 and 1.25 s: exactly to 12.5. Then he thinks, and the machine waits."""
    box = S.track('box', 0, 'plate', -10); pz = S.track('pz', 0, 'studio', -13); rat = S.track('ratchet', -5, 'room', -14); tk = dict(box=box, pz=pz, rat=rat); ss = S.track('strings', -4, 'hall', -9); dr = S.track('drums', -6, 'studio', -14)
    stop = 12.5; T = 0.
    for i, bt in enumerate((.3125, .234375, .15625, .078125)):
        _lap(S, tk, T, bt, i, 1, .86 + .05 * i, 3 if i < 3 else 2)
        for j in range(8 if i < 3 else 4): S.kick(dr, T + j * bt * (2 if i < 3 else 4), .3 + .09 * i, 'soft', False); (dr.put(brush(.3 + .1 * i, .1, j, True), T + (j + .5) * bt * 2) if i in (1, 2) else None)
        T += 16 * bt
    for k, m in enumerate((69, 76)): S.line(ss, [(5, 3.7, m + 1, .3), (8.75, 2.45, m + 2, .42), (11.25, 1.24, m + 3, .6)], 0, 1., key=k, players=6, bright=.8, att=.5, rel=.06, port=.2, pan=-.4 + .8 * k)
    S.cuts = [(stop, stop + .2)]
    # "bi dakka." the box unwinds by hand
    lo = S.track('think', -1, 'big', -6); S.seq(lo, musicbox, [(0, 2, 81, .6), (.62, 2, 88, .55), (1.4, 1.2, 86, .46), (1.95, 2.6, 88, .5)], 13.0, 1., hum=.01); lo.put(pad(N('A2 E3 A3'), 2.2, .32, .8, .8, (300, 600), 1), 13.2)
    # 16.1: over the line. 16.875: one proud bar through F, G and C while the road is drawn under him ... and the last chord turns the corner back
    W = 16.875; pn = S.track('piano', 0, 'hall', -10); bs = S.track('bass', -1, 'room', -16); hp = S.track('hope', 0, 'hall', -9)
    mel = [(-1.25, .25, 64, .44), (-1, .5, 67, .5), (-.5, .45, 71, .56)] + theme((1,)) + [(4, 1.0, 71, .66)]
    S.seq(pn, piano, mel, W, v=1.1, soft=.45); S.line(hp, mel, W, players=9, bright=.85, key=5)
    for t, d, c, b0 in ((-1.25, 1.2, 'G3 D4', 43), (0, 1.5, 'F3 C4 A4', 41), (1.5, 1.5, 'G3 D4 B4', 43), (3, 1, 'C4 G4 C5', 36), (4, 1, 'D4 E4 G#4', 40)):
        S.chord(pn, piano, N(c), W + t * B, d * B, .46, soft=.6); S.seq(bs, upright, [(t, d * .9, b0, .62)], W); [S.line(hp, [(0, d * .98, m, .42)], W + t * B, players=4, key=int(20 + 5 * t + k), bright=.5, att=.12, pan=-.5 + .5 * k) for k, m in enumerate(N(c))]
    for i in range(10): dr.put(shaker(.24, i), W + i * B / 2)
    # 20: and of course. three bars of the round, then the ring closes on him: three stabs, the first three notes of bar 4
    _lap(S, tk, 20., .15625, 0, 1, 1., 3); [S.kick(dr, 20 + j * B / 2, .55, 'soft', False) for j in range(6)]; G = 22.5; Q = 21.875; box.cut(Q - .01, G + .1); pz.cut(Q - .01, G + .1); rat.cut(Q - .01, G + .1)
    st3 = S.track('stabs', 0, 'studio', -12)
    for t, m, c in ((21.875, 69, 'A3 C4 E4'), (22.03, 67, 'G3 C4 E4'), (22.1875, 69, 'A3 D4 E4')):
        S.seq(st3, pizz, [(0, .25, p, .8) for p in N(c) + [m, m + 12]], t, 1., hum=0); S.seq(st3, musicbox, [(0, .4, m + 12, .7)], t, 1., hum=0); S.seq(st3, upright, [(0, .2, 33 if m == 69 else 31, .8)], t, 1., hum=0)
    # 22.5 "gene mi.": and the fourth note, a clarinet sitting down
    S.line(S.track('bcl', 0, 'studio', -10), [(0, .28, 57, .5), (.28, 1.25, 47, .62)], G - .04, 1., voice=reed, port=.32, att=.05, rel=.2, vib=.12); lo.put(pad(N('E2 G3 D4'), 1.2, .34, .3, .5, (300, 520), 3), G + .1); S.seq(lo, piano, [(.0, 1.6, 40, .4)], G, 1., soft=1.)
    # 24-27.5: it turns by itself now
    X = 24.; t = X; k = 0; q = .2; box2 = S.track('box2', -3, 'plate', -9); head = [69, 76, 74, 76, 79, 76]
    while t < 27.47: S.seq(box2, musicbox, [(0, .6, head[k % 6] + k // 6 + 12, .34 + .4 * (t - X) / 3.5)], t, 1., hum=.002, pan=.6 * math.sin(k)); q = max(.045, q * .965); t += q; k += 1
    spi = S.track('spiral', -2, 'plate', -10); L = 3.5; spi.put(shepard(L, .16, .7, grow=3.2, chord=(0, 7), key=1) * smooth01(tt(ns(L)) / 3.2) ** 1.3, X); t = X; q = .1
    while t < 27.48: rat.put(ref(eq(noise(ns(.02), 'rt', int(t * 100) % 5), ('bp', 3000, 5)) * np.exp(-tt(ns(.02)) / .003), .02) * (.1 + .16 * (t - X) / 3.5), t); q = max(.028, q * .972); t += q
    S.levels = [(0, 5, -21), (5, 8.75, -18.8, .3), (8.75, 12.48, -16, .3), (12.75, 15.7, -29, .01), (16.05, 19.95, -17.5, .02), (20, 22.4, -16, .01), (22.5, 23.9, -26, .02), (24.4, 26, -22, .6), (26.5, 27.5, -17, .6)]; S.tail = .5; S.glue = 1.3


def burnout(S):
    """Every tune in the film at once, none of them agreeing. It stops, he breathes, it leans on him, and the chalk snaps."""
    tr = {k: S.track(k, g, rm, sd, bd) for k, g, rm, sd, bd in (('box', -4, 'plate', -8, ()), ('piano', -2, 'big', -8, ()), ('groove', -5, 'plate', -10, ()), ('dnb', -5, 'plate', -10, ()), ('arp', -7, 'plate', -8, ()), ('cel', -7, 'big', -8, ()), ('str', -2, 'big', -8, ()), ('toys', -11, 'plate', -8, ()))}
    r = S.r; STOP = 7.5; CUT = 12.5
    def lay(name, inst, bars, tp, bt, t0, t1, v0, v1, cents, pan=0., **kw):
        """one more copy of the theme, in its own key and tempo, getting louder"""
        t = t0
        while t < t1:
            for b, d, m, v in theme(bars, tp):
                q = t + b * bt
                if q < t1: S.seq(tr[name], inst, [(0, d * bt, m + cents / 100, (v0 + (v1 - v0) * (q - t0) / (t1 - t0)) * v * 1.5)], q, 1., pan=pan, log=False, **kw)
            t += 4 * len(bars) * bt
    lay('box', musicbox, (1, 2, 3, 4), 12, .3125, 0, STOP, .4, .8, 0); lay('box', musicbox, (1, 3), 13, .234, 1.25, STOP, .3, .8, 30, .6); lay('box', musicbox, (1, 2), 11, .156, 3.1, STOP, .3, .9, -40, -.6)
    lay('piano', piano, (1, 2, 3, 4), -12, .3125, B, STOP, .5, .95, 0, -.3, soft=.3); lay('piano', piano, (1, 4), -6, .25, 2 * B, STOP, .4, .95, 20, .4, soft=.2); lay('cel', celesta, (1, 2), 17, .19, 3 * B, STOP, .3, .8, 45, .3)
    lay('arp', sawpluck, (1, 1), 7, .117, 4 * B, STOP, .3, .85, 0, -.5, cut=2600); lay('arp', sawpluck, (1, 3), 4, .098, 5.2, STOP, .4, .9, -35, .5, cut=3800); lay('toys', guitar, (1, 2), 5, .21, 3.75, STOP, .4, .9, 60, .2, kind='uke')
    g = {k: tr['groove'] for k in ('kick', 'clap', 'hat', 'dar', 'bass', 'gtr')}; _groove(S, 2.5, 8, g, 6); tr['groove'].auto((2.5, -14), (7.5, 0)); tr['groove'].lp([(2.5, 500), (7.5, 9000)])
    t = 4.4
    while t < STOP: tr['dnb'].put(kick(.8, 'dnb'), t); tr['dnb'].put(snare(.8, 'dnb', int(t * 10)), t + .29); tr['dnb'].put(kick(.6, 'dnb'), t + .73); tr['dnb'].put(snare(.8, 'dnb', int(t * 11)), t + .87); t += 1.16
    tr['dnb'].auto((4.4, -12), (7.5, 0))
    for i in range(12): S.seq(tr['piano'], piano, [(0, .7, 33 + int(r.integers(0, 7)), .5 + .03 * i), (0, .7, 40 + int(r.integers(0, 7)), .45 + .03 * i)], (i + 1) * B, 1., soft=.2, log=False)        # one blow for every word that lands
    for q in ('box', 'piano', 'groove', 'dnb', 'arp', 'cel', 'toys'): tr[q].cut(STOP - .004)
    # the wall: strings that began together and drift apart, all upwards
    for i in range(10):
        a = 45 + 4.1 * i; n = [(0, 2.5, a, .35), (2.5, 2.5, a + 1 + .3 * i, .5), (5, 2.5, a + 2 + .7 * i, .75)]; S.line(tr['str'], n, 0, 1., players=4, port=2.2, key=i, bright=1., att=.8, rel=.02, vib=.3, pan=-.8 + .18 * i, pad_=.05)
    tr['str'].cut(STOP - .004, STOP + .02)
    sh = S.track('shepard', -3, 'big', -10); sh.put(shepard(7.5, .10, .8, grow=4, chord=(0, 6, 7), key=2) * (.12 + .88 * (tt(ns(7.5)) / 7.5) ** 1.6), 0); sh.cut(STOP - .004, 8.9)
    nz = S.track('noise', -9, None); w = svf(rng('wall').standard_normal((2, ns(7.5))), 300 * (12 ** (tt(ns(7.5)) / 7.5)), .8, 'bp') * (tt(ns(7.5)) / 7.5) ** 2.4; nz.put(ref(w, .4) * .7, 0); nz.cut(STOP - .004, 8.9)
    # 7.5-9: the hole. a room heard through hands over ears
    ho = S.track('hole', -3, 'night', -7); ho.put(pad(N('A1 E2 Bb2'), 2.6, .7, .05, 1.6, (160, 240), 5, sub=True), STOP); ear = S.track('ear', -10, 'big', -12); ear.put(drone_glass(100.3, 5.0, .4, .25, .02), STOP); ear.auto((7.5, 0), (9.4, -4), (12.5, 6))
    if not S.has('heartbeat', lo=5):
        hb = S.track('heart', 4, 'room', -18, [('lp', 260)]); t = 5.
        while t < CUT - .2: a = np.clip((t - 5) / 2.5, .25, 1); hb.put(kick(.75 * a, 'wall'), t); hb.put(kick(.5 * a, 'wall', 1), t + .27); t += .86 if t < 9.4 else .86 - .11 * (t - 9.4)
    if not S.has('breath', lo=6):
        bq = S.track('breath', -7, 'room', -14)
        for t, L, f in ((7.75, .95, 1500), (8.95, 1.15, 900), (10.3, .6, 1700), (11.05, .7, 1000), (11.85, .55, 1900)): n = ns(L); x = eq(noise(n, 'brt', t), ('bp', f, 1.1), ('pk', f * 2.3, 6, 3)) * np.sin(np.pi * tt(n) / L) ** 1.6; bq.put(ref(x, .2) * .5, t)
    # 9-12.5: the last line. the wall comes back slower and heavier, and does not stop rising
    L = CUT - 8.95; e = (tt(ns(L)) / L); fin = S.track('final', 0, 'big', -9); fin.put(shepard(L, .12, .9, grow=5, chord=(0, 1, 7), key=7) * (.05 + .95 * e ** 1.9), 8.95); fin.put(ref(svf(rng('w2').standard_normal((2, ns(L))), 180 * 28 ** e, .8, 'bp') * e ** 3, .4) * .55, 8.95)
    for i in range(9): S.line(tr['str'], [(0, L, 40 + 5.2 * i, .5)], 8.95, 1., players=4, key=40 + i, att=2.6, rel=.01, bright=1.1, vib=.35, pan=-.8 + .2 * i, pad_=.02)
    bx = S.track('laststr', 0, 'big', -9)
    for i in range(6): p = strings([(0, L, 57 + 3.05 * i, .9)], L, 5, att=2.8, rel=.01, key=60 + i, bright=1.2, vib=.4); w = np.cumsum(1 + (.35 + .06 * i) * e ** 2); bx.put(np.stack([np.interp(w, np.arange(len(c)), c, right=0) for c in np.tile(p, 2)[:, :int(w[-1]) + 2]]) * (e ** 1.6), 8.95, pan=-.6 + .24 * i)
    lay_t = 10.; k = 0; st_ = .3
    while lay_t < CUT - .03: S.seq(S.tr.get('hammer') or S.track('hammer', -3, 'plate', -10), piano, [(0, .2, 45 + k % 2, .4 + .5 * (lay_t - 10) / 2.5), (0, .2, 69 + k // 3, .35 + .5 * (lay_t - 10) / 2.5)], lay_t, 1., soft=.1, log=False); st_ = max(.07, st_ * .93); lay_t += st_; k += 1
    S.cuts = [(CUT, 99)]; S.levels = [(0, 2.5, -19), (2.5, 5, -14.5, 1.), (5, 7.48, -10.5, 1.), (7.52, 9.3, -26, .004), (9.8, 11.2, -17, 1.2), (11.4, 12.49, -9.6, .9)]; S.glue = 1.6


def home(S):
    """The complete tune, once, slowly, with its real ending. Baglama and felt piano; the strings only come for the hug."""
    lo = -.35                                                                                                          # the B of a baglama sits a little low; nobody else plays a B while it sounds
    bt = 1.25; T0 = 1.25; sz = S.track('saz', 1, 'hall', -9, [('hp', 90)]); pn = S.track('piano', -2, 'hall', -8); dn = S.track('drone', -4, 'big', -8); ss = S.track('strings', 1, 'big', -8); bs = S.track('bass', -2, 'room', -16); ce = S.track('celesta', -9, 'big', -6); pd = S.track('pad', -7, 'big', -8)
    # the bus, the steppe: a low A that has been there all along
    for m, g, k in ((33, .55, 0), (45, .62, 1), (52, .5, 2)): dn.put(strings([(0, 6.9, m, .5)], 9., 4, att=2.4, rel=1.6, bright=.35, vib=.05, key=k), .15, g)
    dn.put(pad(N('A2 E3 A3'), 5.6, .45, 2.5, 1.6, (240, 480), 1), .2)
    mel = [(b + 4 * i, d, m - 12 + (lo if m == 71 else 0), k) for i, k in enumerate((1, 2, 3, 5)) for b, d, m in TH[k]]
    gr = {1: -2, 4: -3, 5: 2, 7: None, 8: -2, 9: 2, 11: -2, 14: 2, 15: -1.65, 18: None}                               # hammered neighbours: E from D, G from E, E from F#
    for i, (b, d, m, k) in enumerate(mel):
        t = T0 + b * bt; hug = 6 < t < 10.2; v = (.62 if t < 6 else .74 if hug else .58) + (.05 if d >= 1 else 0); long_ = d * bt
        S.seq(sz, saz, [(0, long_ + (.03 if i < len(mel) - 1 else 1.2), m, v)], t, 1., hum=.012, grace=gr.get(i), vib=.10 if d >= 1 else 0., t60=4.2)
        if d >= 1:                                                                                                     # the plectrum keeps the time: soft open strings between the melody notes
            dr_ = 45 if t < 6 or t > 18 else {2: 43, 3: 38, 5: 45}.get(k, 45); k_ = 1
            while k_ * .625 < long_ - .1: S.seq(sz, saz, [(0, .8, dr_ + (12 if k_ % 2 == 0 else 0), .24), (.012, .9, dr_ + 7 if dr_ != 38 else 45, .22)], t + k_ * .625, 1., hum=.012, up=k_ % 2 == 1, course=(0,)); k_ += 1
        if b >= 4: S.seq(pn, piano, [(0, long_ * 1.15, m + (12 if hug else 0), .42 if hug else .34)], t + .02, 1., soft=.9, hum=.01)      # the piano finds him at the door
    end = 18.75
    # harmony from the door on: G/B  C  D/F#  Fmaj7 (the F falls a semitone under the embrace)  C/E  Dm  G  F  Am
    P = [(6.25, 1.25, 'B2', 'G3 D4 G4'), (7.5, .625, 'C3', 'G3 E4 G4'), (8.125, .625, 'F#2', 'A3 D4 A4'), (8.75, 1.25, 'F2', 'A3 C4 A4'), (10., 1.25, 'E2', 'G3 C4 G4'), (11.25, 1.875, 'D2', 'F3 A3 C4'), (13.125, 1.875, 'F2', 'F3 A3 C4'), (15., 1.25, 'G2', 'G3 D4 G4'), (16.25, 1.25, 'F2', 'A3 C4 E4'), (17.5, .625, 'C3', 'G3 C4 E4'), (18.125, .625, 'E2', 'G3 D4 E4'), (18.75, 3.4, 'A2', 'E3 A3 E4')]
    for i, (t, d, b, c) in enumerate(P):
        S.seq(pn, piano, [(0, d, N(b)[0], .44 if t < 10 else .36)], t, 1., soft=.95); S.seq(bs, upright, [(0, d * .95, N(b)[0] - (12 if N(b)[0] > 47 else 0), .5 if t < 10 else .4)], t + .01, 1.)
        for j, m in enumerate(N(c)): S.seq(pn, piano, [(0, d - .08 - .06 * j, m, .3)], t + .07 + .06 * j, 1., soft=1., hum=.012)
    for k, dyn in ((0, .95), (1, .9), (2, .9)):
        S.line(ss, [(t, d, N(c)[k], (.46 if t < 7.4 else .62 if t < 8.7 else .74 if t < 9.9 else .52 if t < 11 else .32 if t < 18.7 else .3) * dyn) for t, d, b, c in P[:-1]] + [(18.75, 1.9, N(P[-1][3])[k], .3)], 0, 1., players=6, key=k, bright=.5, att=.4, rel=1.0, port=.12, pan=(-.45, .1, .45)[k])
    S.line(ss, [(6.25, 1.25, 74, .42), (7.5, .625, 76, .6), (8.125, .625, 78, .72), (8.75, 2.4, 76, .84)], 0, 1., players=9, key=7, bright=.75, att=.3, rel=1.4, port=.11, vib=.2)             # the hug
    S.line(ss, [(8.75, .9, 81, .5), (9.65, .35, 79, .5), (10., 1.2, 79, .46)], 0, 1., players=6, key=8, bright=.6, att=.5, rel=1.2, port=.14, pan=.3)
    S.line(ss, [(t, d, N(b)[0], .5 if t < 10 else .34) for t, d, b, c in P[:-1]], 0, 1., players=5, key=9, bright=.4, att=.3, rel=.8, pan=-.1)
    S.line(ss, [(8.75, 1.2, 29, .5), (10., 1.2, 28, .4)], 0, 1., players=4, key=10, bright=.35, att=.35, rel=1.2, vib=.05); S.seq(bs, upright, [(0, 1.2, 29, .5)], 8.76, 1.)                                    # the floor under the hug
    # the damp cloth: a few drops
    S.seq(ce, celesta, [(t, 2, m, .42) for t, m in ((10.45, 91), (11.6, 81), (12.55, 84), (13.4, 86), (14.3, 93), (15.6, 86))], 0, 1., hum=.02, pan=.3)
    # home: the open fifth, no third. nothing is promised yet
    for m, g, k in ((33, .5, 5), (45, .6, 6), (52, .5, 7), (59, .22, 8)): dn.put(strings([(0, 4.2, m, .42)], 7.4, 4, att=1.4, rel=1.7, bright=.35, vib=.05, key=k), 18.6, g)
    S.seq(sz, saz, [(0, 2.4, 45, .36), (.09, 2.3, 52, .32), (.18, 2.2, 57, .34)], 20.05, 1., course=(0,), t60=4.5); S.seq(ce, celesta, [(0, 3, 81, .4), (.62, 3, 88, .34)], 21., 1., hum=.01); S.seq(pn, piano, [(0, 2.6, 69, .3)], 20.1, 1., soft=1.)
    S.levels = [(1, 6, -25, .1), (6.3, 11.2, -18, 1.2), (12, 18.6, -22.5, 1.2), (19.2, 22.5, -26, 1.)]; S.tail = 3.


def again(S):
    """February. The same tune with better shoes. Then she calls and he picks up, and a chord we have never heard is let in.
    And then he smiles, the groove goes out through the door with him, and the music box from `loop` is still wound."""
    ring = S.sync('ring', [8.75], 8, 9.5)[0]; tick = S.sync(['sparkle'], [13.125], 12.6, 15.6)[0]; tick = round(tick / B) * B if abs(tick / B - round(tick / B)) < .08 else tick; buzz = S.sync('buzz', [18.75], 18, 19.5)[0]; SEND = 24.375; ROOM = 25.; SHUT = 27.5; BOX = 28.125; SPIN = 31.875; SUN = 33.125; SIGH = 35.1
    pn = S.track('piano', 1, send=-10); pz = S.track('pizz', -3, 'studio', -12); uk = S.track('uke', -6, 'studio', -13, pan=.3); gl = S.track('glock', -11, send=-9, bands=[('lp', 9500)]); bs = S.track('bass', -2, 'room', -18); ss = S.track('strings', -4, send=-9); dr = S.track('drums', -8, 'studio', -14); mb = S.track('marimba', -9, 'studio', -13, pan=-.4)
    mel = theme((1, 2, 3)); S.seq(pn, piano, mel, v=1.1, leg=1.05, soft=.45); S.seq(pn, piano, [(b, d, m - 12, v * .7) for b, d, m, v in mel if b >= 2], soft=.55); S.seq(gl, glock, [(b, d * 1.1, m + 12, v * .85) for b, d, m, v in mel if b >= 4])
    S.line(ss, [(b, d, m, v * .95) for b, d, m, v in mel], 0, players=9, bright=.7, key=1)
    oom = [('A2', 'E3 A3 C4'), ('E3', 'E3 A3 C4'), ('A2', 'E3 G3 C4'), ('G2', 'E3 G3 C4'), ('E2', 'G3 B3 D4'), ('B2', 'G3 B3 D4'), ('C3', 'G3 C4 E4'), ('G2', 'G3 C4 E4'), ('F2', 'A3 C4 E4'), ('C3', 'A3 C4 E4'), ('F2', 'A3 C4 D4'), ('G2', 'G3 B3 D4'), ('C3', 'G3 C4 E4'), ('G2', 'G3 C4 E4')]
    for i, (lo, up) in enumerate(oom):
        if i >= 2: S.seq(bs, upright, [(i, .75, N(lo)[0], .66)]); S.seq(pz, pizz, [(i, .4, N(lo)[0] + 12, .42)])
        for j, m in enumerate(N(up)):
            if i >= 2: S.seq(pz, pizz, [(i + .5, .3, m + (12 if i >= 8 else 0), .4)], hum=.008)
            S.seq(uk, guitar, [(i + (j + 1) / 4, .5, m + 12, .46 + .01 * i)], kind='uke', hum=.004)
            if i >= 4: S.seq(mb, marimba, [(i + j / 4 + .25, .4, m + 24, .4)], hum=.003)
    v2 = [(0, 4, 'A3 E4'), (4, 2, 'B3 E4'), (6, 2, 'C4 G4'), (8, 3, 'C4 A4'), (11, 1, 'D4 B4'), (12, 2, 'E4 C5')]
    for k in (0, 1): S.line(ss, [(b, d, N(c)[k], .4 + .015 * b) for b, d, c in v2], key=2 + k, players=6, bright=.55, att=.2, pan=(-.35, .35)[k], rel=.6)
    up = [(12, .5, 72, .74), (12.5, .5, 76, .74), (13, .5, 79, .78), (13.5, .4, 84, .84)]; S.seq(pn, piano, up, soft=.35); S.seq(gl, glock, [(b, 2, m + 12, v) for b, d, m, v in up]); S.line(ss, up, key=7, players=8, bright=.9, rel=.7)
    for i in range(8, 56):
        dr.put(shaker((.26 + .16 * (i % 4 == 2)), i), i / 4 * B + S.r.normal(0, .004), pan=.35)
        if i % 4 == 0: S.kick(dr, i / 4 * B, .5, 'soft', False)
        if i % 8 == 4: dr.put(brush(.62, .2, i, True), i / 4 * B)
    dr.put(cym(.4, 2.4, 1, .8), 7.5)
    for q in (dr, uk, mb, pz, bs): q.cut(ring - .01, 9.6)
    # "efendim annem": the harmony of the hug, small, in a kitchen voice
    tp = S.track('tender', 0, 'hall', -8); ts = S.track('tstr', -2, 'big', -8); sz = S.track('saz', -4, 'hall', -9); T = 10.
    hd = S.track('held', -10, 'big', -7); hd.put(strings([(0, 1.2, 84, .4)], 2.4, 6, att=.1, rel=.7, bright=.5), ring - .05)
    S.seq(tp, piano, [(b, d, m, v * .85) for b, d, m, v in theme((2,))], T, soft=.8, hum=.012)
    H = [(0, 1, 'B2', 'D4 G4'), (1, .5, 'C3', 'E4 G4'), (1.5, .5, 'F#2', 'D4 A4'), (2, 2, 'F2', 'C4 A4')]
    for b, d, lo, up in H:
        S.seq(tp, piano, [(b, d * 1.2, N(lo)[0], .4)], T, soft=.95); S.seq(bs, upright, [(b, d, N(lo)[0] - (12 if N(lo)[0] > 47 else 0), .42)], T)
        for m in N(up): S.seq(tp, piano, [(b + .08, d * 1.1, m, .28)], T, soft=1.)
    for k in (0, 1): S.line(ts, [(b, d, N(up)[k], .42) for b, d, lo, up in H], T, key=20 + k, players=6, bright=.5, att=.25, rel=.9, pan=-.4 + .8 * k)
    S.seq(sz, saz, [(2.1, .5, 64, .4), (2.6, .45, 66, .38), (3.05, 1.2, 64, .42)], T, hum=.012, grace=-2); S.seq(tp, piano, [(0, tick - 12.5, 40, .36), (.02, tick - 12.5, 59, .3), (.04, tick - 12.5, 62, .28), (.06, tick - 12.5, 69, .3)], 12.5, 1., soft=1.)
    if tick > 14: S.seq(tp, piano, [(0, tick - 13.8, 71, .34), (.625, tick - 14.4, 74, .38)], 13.75, 1., soft=1.); [S.line(ts, [(0, tick - 13.12, m, .42)], 13.125, 1., key=60 + i, players=5, bright=.5, att=1.4, rel=.25, pan=-.4 + .4 * i) for i, m in enumerate(N('E3 A3 D4'))]          # the chalk goes down, then up: everything leans on E
    # the first tick. A major: the first C# of the film
    X = tick; au = S.track('light', 0, 'big', -6); S.chord(au, piano, N('A2 E3 B3 C#4 E4 A4'), X, 1.6, .5, .035, soft=.75); S.chord(au, celesta, N('C#6 E6 B6'), X + .05, 3, .5, .11); S.seq(gl, glock, [(.0, 3, 93, .5), (.32, 3, 97, .5), (.64, 3, 100, .42)], X + .1, 1.)
    for i, m in enumerate(N('A2 E3 C#4 E4 B4 C#5')): S.line(ts, [(0, 1.3, m, .5)], X, 1., key=30 + i, players=5, bright=.5, att=.5, rel=1.3, pan=-.6 + .24 * i)
    S.seq(bs, upright, [(0, 1.3, 33, .5)], X, 1.)
    # he sits down. the closing phrase, nearly at rest
    Z = max(15.625, math.ceil((X + 1.2) / B) * B); S.seq(tp, piano, [(0, 1, 69, .42), (1, .5, 67, .36), (1.5, .5, 71, .4), (2, 2.4, 69, .42)], Z, soft=.95, hum=.012); S.chord(tp, piano, N('D3 A3 F#4'), Z, .55, .32, .03, soft=1.); S.chord(tp, piano, N('E3 B3 D4'), Z + B, .55, .3, .03, soft=1.); S.chord(tp, piano, N('A2 E3 C#4'), Z + 2 * B, 1.7, .34, .05, soft=1.); S.line(ts, [(0, 1, 66, .3), (1, 1, 62, .3), (2, 2.6, 61, .3)], Z, key=50, players=6, bright=.45, att=.4, rel=.7)
    for q in (tp, ts, au, bs): q.cut(buzz - .01, buzz + .12)
    # the buzz: nobody breathes ... then a bass line with one eyebrow up
    hb = S.track('breathheld', -9, 'big', -8); hb.put(drone_glass(88, 21.9 - buzz, .42, .5, .02), buzz + .05); g = {k: S.track('g' + k, v, rm, sd, bd, dk) for k, v, rm, sd, bd, dk in (('kick', 2, None, 0, (), 0), ('clap', -1, 'plate', -12, (), 0), ('hat', 0, 'studio', -18, (), 0), ('dar', -3, 'studio', -14, (), 0), ('bass', 3, None, 0, (), .4), ('gtr', -10, 'studio', -14, [('hp', 350)], .2))}
    _groove(S, 20., 3, g); f = [(20, 260), (20.6, 420), (21.25, 1500), (21.6, 4500), (21.875, 9000)]
    for k in ('kick', 'clap', 'hat', 'dar', 'bass', 'gtr'): g[k].lp(f if k != 'bass' else [(20, 420), (21.25, 1800), (21.6, 9000)], .9)
    sn = S.track('snap', -6, 'studio', -10)
    for t in (20. + B, 20. + 3 * B - .005): sn.put(ref(eq(noise(ns(.06), 'snap'), ('bp', 1900, 2.2)) * np.exp(-tt(ns(.06)) / .009), .05) * .55, t, pan=-.2)
    S.seq(pn, piano, [(-.25, .3, 38, .4)], 20., soft=.6)
    # 21.875-25: he is going, and he knows it. a light groove under the typing, the clarinet has bar 3 with a hand in its pocket; the last beat lifts the message out
    p = {k: S.track('p' + k, v, rm, sd, bd, dk) for k, v, rm, sd, bd, dk in (('kick', 0, None, 0, (), 0), ('clap', -9, 'plate', -11, (), 0), ('hat', 0, 'studio', -18, [('hp', 3000)], 0), ('dar', -2, 'studio', -14, (), 0), ('bass', 3, None, 0, (), .4), ('gtr', -10, 'studio', -14, [('hp', 350)], .2))}
    _groove(S, 21.875, 1, p, start=3); _groove(S, 22.5, 4, p, start=8)
    for t in (22.5 + B, SEND): sn.put(ref(eq(noise(ns(.06), 'snap'), ('bp', 1900, 2.2)) * np.exp(-tt(ns(.06)) / .009), .05) * .55, t, pan=-.2)
    sly = [(b, d * (.5 if d < 1 else .62), m, v) for b, d, m, v in theme((3,), -19)]; S.line(S.track('sly', 0, 'studio', -11, pan=-.15), sly, 22.5, voice=reed, port=.02, att=.018, rel=.05); S.seq(S.track('slypz', -9, 'studio', -12, pan=.2), pizz, [(b, .3, m + 12, v) for b, d, m, v in sly], 22.5, hum=.004)
    S.line(S.track('gstr', -4, 'plate', -9), [(0, .25, 74, .6), (.25, .125, 76, .62), (.375, .125, 77, .66), (.5, .125, 79, .7), (.625, .125, 81, .74), (.75, .22, 84, .8)], SEND, key=70, players=10, att=.014, rel=.04, port=.03, bright=1.1)
    for q in (*p.values(), S.tr['gstr']): q.cut(ROOM - .002, f=.02)
    # 25: an empty room. the whole party is there, strings and all, on the other side of a door that is not quite shut
    o = Stage('outside', 5., .1, .6); k_ = dict(kick=o.track('kick', 3, None), clap=o.track('clap', -1, 'plate', -12), hat=o.track('hats', 3, 'studio', -18, [('hp', 3000)]), dar=o.track('darbuka', -3, 'studio', -14), bass=o.track('bass', 3, None, 0, [], .45), gtr=o.track('guitar', -9, 'studio', -14, [('hp', 350)], .2), keys=o.track('keys', -7, 'plate', -13, [('hp', 180)], .4))
    _groove(o, 0., 8, k_); os_ = o.track('strings', 3, 'plate', -9, [('hp', 200)], .12); hook = [(b, d * .97, m, min(.86, v + .22)) for b, d, m, v in theme((1, 2), 5)]
    o.line(os_, hook, 0, key=1, players=9, port=.06, att=.022, rel=.09, vib=.2, bright=1.1); o.line(os_, [(b, d, m - 12, v) for b, d, m, v in hook], 0, key=2, players=7, port=.05, att=.022, rel=.09, bright=.9)
    for i, c in enumerate(('D4 F4 A4 C5', 'C4 E4 G4 A4')): o.track(f'pad{i}', -7, 'hall', -10, [('hp', 200)], .7).put(pad(N(c), 2.4, .6, .02, .2, (1500, 2600), i), i * BAR)
    o.levels = [(0, 5, -16)]; o.glue = 1.5; x = o.render().astype(float)[:, ns(o.pre):ns(o.pre + 4.7)]; x = x + .45 * reverb(x, 'tile')[:, :x.shape[1]]; x = .4 * x + .6 * mono(x)          # their room first, then our door
    dn = S.track('door', 0, 'room', -9, [('hp', 45)], pan=.4); dn.put(fade(x[:, :ns(SHUT - ROOM)], .003, .03), ROOM); ajar = [(25., 900), (25.4, 1250), (26.4, 1350), (26.95, 1750), (27.25, 1300), (27.47, 240)]; dn.lp(ajar, .6); dn.lp([(t, f_ * 1.5) for t, f_ in ajar], .6)
    wl = S.track('wall', -5.5, 'room', -12, pan=.25); wl.put(fade(mono(x)[ns(SHUT - ROOM):], .004, .05), SHUT); far = [(27.5, 170), (29.5, 75)]; wl.lp(far, .7); wl.lp(far, .7); wl.auto((27.5, 0), (28.1, -3), (28.8, -9), (29.4, -20), (29.65, -60)); wl.cut(29.65)
    # 28.125: the box. theme bars 1 and 3 at the pace of the first lap in `loop`, then bar 4 twice as fast: ten small beats, and its B drops into the note it all began with
    # C and F while it is innocent, then E7 turns the corner (as when the ring closed in `loop`), and the ring shuts on A minor. a second voice starts the round one bar late
    bx = S.track('box', 0, 'studio', -14, [('lp', 11000)]); b_ = .3125; mel = theme((1, 3)) + [(8 + b / 2, d / 2, m, v) for b, d, m, v in theme((4,))]
    S.seq(bx, musicbox, [(b, d * 1.1 if 8 <= b < 9 else max(d, 1.2), m + 12, v) for b, d, m, v in mel], BOX, b_, hum=.003); S.seq(bx, musicbox, [(4 + b, max(d, 1.), m + 24, v * .36) for b, d, m, v in theme((1,))], BOX, b_, hum=.004, pan=.4)
    S.seq(bx, musicbox, [(b, d, m, .4) for b, d, m in ((0, 2, 60), (1, 2, 67), (2, 2, 64), (3, 1, 67), (4, 2, 65), (5, 1.8, 69), (6, 1, 65), (7, 1.9, 64), (7.5, 1.4, 71), (9, .95, 68), (9.5, .5, 74))], BOX, b_, hum=.004, pan=-.35)
    S.seq(bx, musicbox, [(10, 4, 81, .74), (10, 4, 57, .5), (10, 4, 64, .36), (10, 4, 72, .32)], BOX, b_, hum=0)
    rt = S.track('ratchet', -5, 'studio', -16)
    for i in range(-2, 21): rt.put(ref(eq(noise(ns(.02), 'rt', i % 5), ('bp', 3400 - 500 * (i % 2), 6)) * np.exp(-tt(ns(.02)) / .0025), .02) * (.30 if i == 20 else .16 if i % 2 == 0 else .09), BOX + i * b_ / 2, pan=.2)
    # 31.875: the ring turns and is wound inwards. high and low strings take turns, closer and closer, faster and faster, until they meet on B
    hp = S.track('harp', -5, 'plate', -9); wc = S.track('windup', -6, 'plate', -8); t = SPIN; q = .1155; hi, lo_ = N('E7 D7 B6 A6 G6 E6 D6 C6 C6 B5'), N('A3 C4 D4 E4 G4 A4 C5 D5 G5 A5')
    for i in range(19):
        m = (hi if i % 2 == 0 else lo_)[i // 2]; v = .30 + .024 * i; S.seq(hp, guitar, [(0, .5, m - (12 if m > 90 else 0), v)], t, 1., hum=.002, pan=.75 * (1 - i / 19) * (-1) ** i); S.seq(wc, celesta, [(0, .4, m, v)], t, 1., hum=.002, pan=-.75 * (1 - i / 19) * (-1) ** i)
        rt.put(ref(eq(noise(ns(.02), 'rt', i % 5), ('bp', 3000, 6)) * np.exp(-tt(ns(.02)) / .0025), .02) * .10, t, pan=.2); t += q; q *= .93
    sw = S.track('gather', -8, 'hall', -9); gl_ = strings([(0, SUN - SPIN - .3, 67, .5), (SUN - SPIN - .3, .3, 71, .6)], SUN - SPIN + .5, 6, att=.9, rel=.12, port=.5, bright=.5, key=80); sw.put(gl_, SPIN)
    # 33.125: it is Claude. then the pause that comes after "hepsi.": one held B, the note `zero` and `turbo` hung on
    _claude(S, S.track('claude', 0, 'hall', -9), SUN); gs = S.track('pause', -12, 'big', -8); gs.put(drone_glass(71, 3.4, .6, .5, 1.6), SUN + .1)
    # 35.1: the chord of C lets its shoulders drop, every voice sliding down with the breath, onto the open A of `home`. it stays, past the end of the scene, and the last phrase in `credits` grows out of it
    dp = S.track('sink', -5, 'hall', -8)
    for k, (a, b) in enumerate(((36, 33), (48, 45), (55, 52), (59, 57), (64, 64))): dp.put(strings([(.1, .85, a, .6), (.95, 5.2, b, .6)], 7.2, 5, port=1.45, att=.35, rel=.6, vib=.05, bright=.42, key=90 + k), SIGH - .1, (.6, 1, .9, .8, .55)[k], pan=(0, -.2, .35, -.45, .5)[k])
    dp.auto((SIGH, -6), (36.2, -5), (37.2, 0), (37.7, -1), (38.8, -6), (40., -13), (41.8, -34)); S.tail = 4.9
    S.levels = [(0, 5, -18.5), (5, ring - .02, -16, .5), (9.7, 12.5, -23, .8), (12.6, X - .05, -25, .3), (X, X + 1.2, -18, .02), (X + 1.4, buzz - .05, -23.5, .8), (buzz + .2, 19.95, -36, .01), (20, 21.2, -20, .01), (21.3, 22.45, -19.5, .35), (22.5, SEND - .05, -22, .2), (SEND, ROOM - .02, -18.5, .1), (ROOM, SHUT - .02, -21.5, .01), (SHUT, 31.8, -27, .01), (31.95, SUN - .05, -26.5, .15), (SUN, SUN + .6, -26, .02)]


def credits(S):
    """The last phrase, with the open ending. It starts inside the sigh: the A of the sunk chord brightens, and the piano finds it already there."""
    ss = S.track('strings', -5, 'hall', -8); S.line(ss, [(0, 2.35, 69, .5), (2.35, 2.4, 64, .34)], -.75, 1., players=7, att=.95, rel=1.3, bright=.4, vib=.08, port=.5, key=3, pad_=1.4)
    pn = S.track('piano', 0, 'big', -6); S.seq(pn, piano, [(0, 1.1, 69, .42), (1.15, .6, 67, .4), (1.75, .7, 69, .43), (2.5, 3.6, 71, .46)], .55, 1., soft=1., hum=.008); S.seq(pn, piano, [(.0, 2.6, 45, .22), (2.55, 3.4, 52, .22)], .55, 1., soft=1.)
    S.levels = [(.5, 5, -27)]; S.tail = 0.


SCENES = dict(plan=plan, alarm=alarm, scroll=scroll, friends=friends, library=library, family=family, zero=zero, turbo=turbo, exam=exam, loop=loop, burnout=burnout, home=home, again=again, credits=credits)


def signature(name, dur):
    """a scene is rendered again only when the instruments, the helpers, its own notes or its synced cues change"""
    src = pathlib.Path(__file__).read_text(encoding='utf-8'); head = src.split('# ==== scenes ====')[0]; fn = SCENES[name]
    keys = {'alarm': ('alarm', 'ring', 'slap', 'breath'), 'scroll': ('powerdown',), 'friends': ('buzz', 'tick', 'tock'), 'library': ('bell',), 'family': ('ring', 'buzz'), 'zero': ('pop', 'thud'), 'exam': ('stamp', 'erase'), 'burnout': ('heartbeat', 'breath'), 'again': ('ring', 'sparkle', 'buzz')}.get(name, ())      # what the scene function syncs to
    cue = [(c['s'], c['t']) for c in load_cues(name) if c['s'] in keys]
    parts = [pathlib.Path(synth.__file__).read_text(encoding='utf-8'), head, inspect.getsource(fn) + (inspect.getsource(_claude) if '_claude(' in inspect.getsource(fn) else ''), inspect.getsource(_groove), inspect.getsource(_lap), repr(TH_run), repr(cue), str(dur)]
    return f'{name}-{zlib.crc32(repr(parts).encode()):08x}'


def render_scene(name, dur):
    S = Stage(name, dur); SCENES[name](S); return S.render(), S.pre, S.notes
