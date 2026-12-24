// Shared props. Every function: (g, x, y, ..., opts). Origin is noted per prop.
(() => {
  const { clamp, lerp, map, ell, rect, noise, hash, ease, Pen } = CHALK;
  const X = CHALK.props = {};
  const rrect = X.rrect = (x, y, w, h, r = 14) => [[x + r, y], [x + w - r, y], [x + w, y + r], [x + w, y + h - r], [x + w - r, y + h], [x + r, y + h], [x, y + h - r], [x, y + r]];

  /** Phone, origin = centre. on 0..1 lights it. screen(g) draws inside, clipped, in a 100 x 196 box centred on 0,0 */
  X.phone = (g, x, y, { s = 1, r = 0, on = 1, screen, shake = 0, c = 'b', glow = 1 } = {}) => g.at(x + shake * noise(g.boil * 9, 3) * 7, y, () => {
    g.shape(rrect(-56, -106, 112, 212, 16), { smooth: false, f: c, fa: .05 + .2 * on, w: 5, seed: 800 });
    if (screen) g.clip(rect(-50, -98, 100, 196), () => screen(g));
    g.line(-14, -96, 14, -96, { w: 4, a: .8, seed: 801 });
    if (on && glow) g.glow(0, 0, 330, c, .5 * on * glow);
  }, { s, r: r + shake * noise(g.boil * 7, 5) * .1 });

  /** Round wall clock, origin = centre. h can run past 12 and be fractional */
  X.clock = (g, x, y, R, h, { c = 'w', p = 1, a = 1 } = {}) => g.at(x, y, () => {
    g.shape(ell(0, 0, R), { c, w: Math.max(4, R * .06), p, seed: 810 }); if (p < 1) return;
    for (let i = 0; i < 12; i++) { const t = i / 12 * 6.283, k = i % 3 ? .87 : .8; g.line(Math.sin(t) * R * k, -Math.cos(t) * R * k, Math.sin(t) * R * .93, -Math.cos(t) * R * .93, { c, w: R * .035 + 1, seed: 811 + i }); }
    const A = h / 12 * 6.283, M = (h % 1) * 6.283; g.line(0, 0, Math.sin(A) * R * .5, -Math.cos(A) * R * .5, { c, w: R * .075 + 1, seed: 824, jit: .3 }); g.line(0, 0, Math.sin(M) * R * .76, -Math.cos(M) * R * .76, { c, w: R * .05 + 1, seed: 825, jit: .3 });
  }, { a });

  /** Tear-off calendar leaf, origin = top centre. k = big text, top = small header */
  X.leaf = (g, x, y, { w = 150, h = 170, k = '1', top = '', c = 'w', hc = 'r', r = 0, s = 1, a = 1, seed = 830 } = {}) => g.at(x, y, () => {
    g.shape(rect(-w / 2, 0, w, h), { smooth: false, c, w: 4.5, seed }); g.shape(rect(-w / 2 + 3, 3, w - 6, h * .24), { bg: false, smooth: false, f: hc, fa: .6, c: null });
    if (top) g.text(top, 0, h * .2, { h: h * .15, al: 'c', seed: seed + 1 }); const hh = Math.min(h * .42, w * .8 / Pen.measure(k, 1)); g.text(k, 0, h * .62 + hh * .42, { h: hh, al: 'c', c, seed: seed + 2 });
  }, { r, s, a });

  /** Open book, origin = bottom centre (spine) */
  X.book = (g, x, y, { w = 220, h = 70, s = 1, r = 0, c = 'w', lines = true } = {}) => g.at(x, y, () => {
    for (const d of [-1, 1]) { g.shape([[0, 0], [d * w * .25, -h * .2], [d * w / 2, -h * .06], [d * w / 2, -h * .86], [d * w * .25, -h], [0, -h * .8]], { smooth: false, c, w: 4.5, f: 'w', fa: .1, seed: 840 + d }); if (lines) for (let i = 0; i < 4; i++) { const v = .25 + i * .17; g.stroke([[d * 14, -h * .8 + h * .75 * v], [d * w * .25, -h + h * .75 * v], [d * w * .44, -h * .88 + h * .75 * v]], { smooth: true, w: 2.6, a: .7, seed: 843 + i + d * 9 }); } }
  }, { s, r });
  /** Closed book / stack, origin = bottom centre */
  X.stack = (g, x, y, n = 3, { w = 150, s = 1, seed = 860 } = {}) => g.at(x, y, () => { for (let i = 0; i < n; i++) { const o = (hash(i, seed) - .5) * 26, ww = w * (.8 + .3 * hash(i, seed + 1)); g.rect(-ww / 2 + o, -(i + 1) * 27, ww, 26, { f: ['b', 'p', 'm', 'o', 'v', 'y'][(hash(i, seed + 2) * 6) | 0], fa: .42, w: 4, seed: seed + i * 3 }); g.line(-ww / 2 + o + 14, -(i + .5) * 27, -ww / 2 + o + 44, -(i + .5) * 27, { w: 3, seed: seed + i * 3 + 1 }); } }, { s });

  /** Desk seen from the front, origin = centre of the top edge */
  X.desk = (g, x, y, { w = 620, h = 250, c = 'w', s = 1 } = {}) => g.at(x, y, () => { g.rect(-w / 2, 0, w, 24, { f: 'h', fa: .4, c, w: 5, seed: 870 }); g.rect(-w / 2 + 26, 24, 22, h, { f: 'h', fa: .25, c, w: 4, seed: 871 }); g.rect(w / 2 - 48, 24, 22, h, { f: 'h', fa: .25, c, w: 4, seed: 872 }); }, { s });
  /** Desk lamp, origin = base. on = light */
  X.lamp = (g, x, y, { s = 1, on = 1, flip = false } = {}) => g.at(x, y, () => { g.shape(ell(0, -5, 38, 9), { f: 'r', fa: .4, seed: 875 }); g.tube([[0, -10], [-26, -96], [34, -170]], 11, { smooth: false, lw: 3.4, seed: 876 }); g.shape([[18, -186], [52, -192], [104, -146], [58, -112]], { smooth: false, f: 'r', fa: .5, seed: 877 }); if (on) { g.glow(120, -40, 300, 'y', .75 * on); g.shape([[62, -114], [102, -146], [250, 0], [30, 0]], { bg: false, smooth: false, c: null, f: 'y', fa: .10 * on }); } }, { sx: flip ? -s : s, sy: s });
  /** Coffee mug, origin = bottom centre. steam 0..1 */
  X.mug = (g, x, y, { s = 1, c = 'w', steam = 1, t = 0 } = {}) => g.at(x, y, () => { g.arc(24, -28, 17, 15, -80, 90, { w: 7, c, seed: 880 }); g.shape([[-26, -56], [26, -56], [23, -2], [-23, -2]], { smooth: false, c, f: c, fa: .15, w: 4.5, seed: 881 }); X.steam(g, 0, -66, t, steam); }, { s });
  X.steam = (g, x, y, t, a = 1) => { if (a > .02) for (let i = 0; i < 3; i++) g.stroke(Array.from({ length: 6 }, (_, j) => [x - 13 + i * 13 + Math.sin(j * 1.1 + t * 2.4 + i) * 6, y - j * 11]), { smooth: true, w: 3.4, a: .55 * a, seed: 885 + i }); };
  /** Turkish tea glass on a saucer, origin = bottom centre. full 0..1 */
  X.tea = (g, x, y, { s = 1, full = .85, steam = 1, t = 0 } = {}) => g.at(x, y, () => { g.shape(ell(0, -3, 36, 8), { f: 'w', fa: .2, w: 4, seed: 890 }); const O = [[-19, -72], [-15, -46], [-20, -24], [-13, -6], [13, -6], [20, -24], [15, -46], [19, -72]]; g.shape(O, { w: 4, seed: 891 }); if (full > .02) g.clip(O, () => g.shape(rect(-26, -6 - 62 * full, 52, 62 * full + 3), { bg: false, smooth: false, f: 'r', fa: .75, c: 'o', w: 3 }), true); X.steam(g, 0, -82, t, steam); }, { s });
  /** Speech / chat bubble, origin = tail tip. side -1 left tail, 1 right tail. k 0..1 pops in */
  X.bubble = (g, x, y, txt, { h = 44, c = 'w', side = -1, k = 1, f = null, fa = .2, pad = 26, p = 1, tail = true, seed = 895 } = {}) => { if (k <= .01) return; const L = txt.split('\n'), w = Math.max(...L.map(q => Pen.measure(q, h))) + pad * 2, H = L.length * h * 1.35 + pad * 1.3, x0 = side < 0 ? -24 : 24 - w; g.at(x, y, () => { g.shape(rrect(x0, -H - 26, w, H, 20), { smooth: false, c, f, fa, w: 5, seed }); if (tail) { g.wipe([[side * -4 - 10, -31], [side * -4 + 16, -31], [side * 2, -4]]); g.stroke([[side * -4 - 12, -27], [side * 4, 0], [side * -4 + 18, -27]], { c, w: 5, seed: seed + 1 }); } L.forEach((q, i) => g.text(q, x0 + pad, -H - 26 + pad * .5 + h * 1.02 + i * h * 1.35, { h, c, p: clamp(p * L.length - i), seed: seed + 2 + i })); }, { s: k }); };
  /** Bed from the side, origin = floor under the pillow end (left). Pillow left, feet right */
  X.bed = (g, x, y, { w = 620, s = 1, c = 'w' } = {}) => g.at(x, y, () => { g.rect(-18, -190, 20, 190, { f: 'h', fa: .4, c, seed: 900 }); g.rect(w, -130, 20, 130, { f: 'h', fa: .4, c, seed: 901 }); g.rect(0, -74, w, 26, { f: 'h', fa: .35, c, seed: 902 }); g.shape(rrect(2, -112, w - 4, 40, 12), { smooth: false, f: 'w', fa: .14, c, seed: 903 }); g.shape([[12, -118], [20, -152], [90, -160], [128, -138], [124, -112], [40, -108]], { f: 'w', fa: .25, c, seed: 904 }); }, { s });
  /** Four-point sparkle */
  X.star = (g, x, y, r, { c = 'y', a = 1, w = 4 } = {}) => { if (r < 1) return; for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2; g.line(x + Math.cos(t) * r * .25, y + Math.sin(t) * r * .25, x + Math.cos(t) * r, y + Math.sin(t) * r, { c, w, a, seed: 910 + i }); } for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2 + .785; g.line(x + Math.cos(t) * r * .2, y + Math.sin(t) * r * .2, x + Math.cos(t) * r * .5, y + Math.sin(t) * r * .5, { c, w: w * .8, a, seed: 915 + i }); } };
  /** Claude: a hand-drawn sunburst, origin = centre. think 0..1 makes the rays ripple */
  X.claude = (g, x, y, r, { t = 0, think = 0, c = 'o', a = 1 } = {}) => { for (let i = 0; i < 12; i++) { const q = i / 12 * 6.283 + .13, k = r * (.86 + .16 * hash(i, 3) + think * .2 * Math.sin(t * 9 + i * 1.9)); g.line(x + Math.cos(q) * r * .16, y + Math.sin(q) * r * .16, x + Math.cos(q) * k, y + Math.sin(q) * k, { c, w: r * .17, a, seed: 920 + i, taper: .5 }); } g.glow(x, y, r * 4, c, .45 * a); };
  /** Tick box, origin = top left. tick 0..1 */
  X.box = (g, x, y, z, { tick = 0, c = 'w', p = 1, cross = 0, seed = 935 } = {}) => { g.stroke([...rect(x, y, z, z), [x, y]], { c, w: Math.max(3, z * .1), p, seed }); if (tick > 0) g.stroke([[x + z * .18, y + z * .5], [x + z * .42, y + z * .82], [x + z * 1.15, y - z * .28]], { c: 'm', w: z * .2, p: tick, seed: seed + 1 }); if (cross > 0) { g.line(x + z * .12, y + z * .12, x + z * .9, y + z * .9, { c: 'r', w: z * .15, p: clamp(cross * 2), seed: seed + 2 }); g.line(x + z * .9, y + z * .12, x + z * .12, y + z * .9, { c: 'r', w: z * .15, p: clamp(cross * 2 - 1), seed: seed + 3 }); } };

  /**
   * THE PLAN. The perfect weekly timetable, origin = top left, 1080 x 640.
   * p 0..1 draws it in order. No box in it is ever ticked until the last scene.
   * o: tick:{index:0..1}, cross:{index:0..1}, first: replaces the text of block 0, stick, fancy (final version, extra decoration)
   */
  X.PLAN = [
    { d: 0, r: 0, t: '06:00 kalk', c: 'y' }, { d: 0, r: 1, t: 'mat 2', c: 'b' }, { d: 0, r: 2, t: 'spor', c: 'm' }, { d: 0, r: 3, t: 'tekrar', c: 'p' },
    { d: 1, r: 0, t: 'koşu', c: 'm' }, { d: 1, r: 1, t: 'lineer', c: 'b' }, { d: 1, r: 2, t: 'fizik', c: 'v' }, { d: 1, r: 4, t: 'erken yat', c: 'y' },
    { d: 2, r: 0, t: '06:00 kalk', c: 'y' }, { d: 2, r: 1, t: 'mat 2', c: 'b' }, { d: 2, r: 3, t: 'proje', c: 'o' }, { d: 3, r: 0, t: 'koşu', c: 'm' }, { d: 3, r: 1, t: 'soyut', c: 'v' }, { d: 3, r: 2, t: 'spor', c: 'm' }, { d: 3, r: 4, t: 'kitap', c: 'p' },
    { d: 4, r: 1, t: 'lineer', c: 'b' }, { d: 4, r: 2, t: 'tekrar', c: 'p' }, { d: 4, r: 3, t: 'proje', c: 'o' }, { d: 5, r: 0, t: 'spor', c: 'm' }, { d: 5, r: 2, t: 'genel tekrar', c: 'b' }, { d: 6, r: 1, t: 'annemi ara', c: 'o' }, { d: 6, r: 3, t: 'hafta planı', c: 'y' },
  ];
  X.plan = (g, x, y, p = 1, o = {}) => g.at(x, y, () => {
    const W = 1080, H = 640, L = 84, T = 62, cw = (W - L) / 7, rh = (H - T) / 5, st = !!o.stick;
    const seg = (a, b) => map(p, a, b);
    g.stroke([...rect(0, 0, W, H), [0, 0]], { w: 6, p: seg(0, .1), stick: st, seed: 940 });
    if (p > .08) { for (let i = 0; i < 7; i++) g.line(L + i * cw, 0, L + i * cw, H, { w: 3.4, a: .8, p: seg(.08 + i * .012, .1 + i * .012), stick: st, seed: 941 + i }); for (let i = 0; i < 5; i++) g.line(0, T + i * rh, W, T + i * rh, { w: 3.4, a: .8, p: seg(.17 + i * .012, .19 + i * .012), stick: st, seed: 950 + i }); }
    if (p > .23) { ['pzt', 'sal', 'çar', 'per', 'cum', 'cmt', 'paz'].forEach((d, i) => g.text(d, L + (i + .5) * cw, 45, { h: 34, al: 'c', c: 'y', p: seg(.23 + i * .012, .243 + i * .012), stick: st, seed: 960 + i })); ['06', '09', '13', '17', '21'].forEach((d, i) => g.text(d, L / 2, T + (i + .5) * rh + 13, { h: 32, al: 'c', p: seg(.315 + i * .01, .327 + i * .01), stick: st, seed: 970 + i })); }
    const B = X.PLAN, n = B.length;
    B.forEach((b, i) => {
      const a = .37 + i / n * .6, q = map(p, a, a + .6 / n); if (q <= 0) return;
      const bx = L + b.d * cw + 7, by = T + b.r * rh + 9, bw = cw - 14, bh = rh - 18, txt = i === 0 && o.first ? o.first : b.t;
      const fit = Math.min(27, 27 * (bw - 14) / Pen.measure(txt, 27));
      g.shape(rrect(bx, by, bw, bh, 9), { smooth: false, bg: false, c: b.c, f: b.c, fa: .3 * map(q, .3, .8), w: 4, p: map(q, 0, .4), seed: 980 + i * 5 });
      g.text(txt, bx + bw / 2, by + 42, { h: fit, al: 'c', p: map(q, .3, .85), stick: st, w: 3.4, seed: 981 + i * 5 });
      X.box(g, bx + bw / 2 - 12, by + bh - 40, 24, { p: map(q, .85, 1), tick: o.tick?.[i] || 0, cross: o.cross?.[i] || 0, seed: 982 + i * 5 });
    });
  }, { s: o.s || 1, a: o.a ?? 1, r: o.r || 0 });

  /** Radial burst of lines behind something */
  X.burst = (g, x, y, r0, r1, n, { c = 'y', w = 5, a = .8, rot = 0, seed = 1100 } = {}) => { for (let i = 0; i < n; i++) { const q = rot + (i + .3 * hash(i, seed)) / n * 6.283, e = r1 * (.75 + .4 * hash(i, seed + 1)); g.line(x + Math.cos(q) * r0, y + Math.sin(q) * r0, x + Math.cos(q) * e, y + Math.sin(q) * e, { c, w, a, taper: .8, seed: seed + i }); } };
  /** Zzz, t seconds */
  X.zzz = (g, x, y, t, { c = 'b', s = 1 } = {}) => { for (let i = 0; i < 3; i++) { const p = (t * .4 + i / 3) % 1; g.text('z', x + p * 60 * s + Math.sin(p * 7) * 9, y - p * 130 * s, { h: (30 + 34 * p) * s, c, a: Math.sin(p * Math.PI), seed: 1200 + i }); } };
})();
