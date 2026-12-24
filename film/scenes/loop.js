// loop (0-27.5): the idea of the film made visible. The story is a circle, and every way out of it is drawn by the same chalk.
(() => {
  const { clamp, lerp, map, E, ease, hash, noise, mix, ell, rect, act, P, F, props: X, CAST, blend, track, gait, dance } = CHALK;
  const K = CHALK.turboKit, B = .625, D = Math.PI / 180;
  const C0 = [960, 540], R = 330, RV = 430, BR = 94;                      // ring, bead orbit, bead radius
  const ANG = i => -90 + 60 * i;                                          // plan 12, alarm 2, scroll 4, friends 6, call 8, turbo 10
  const COLS = ['y', 'b', [96, 130, 220], 'p', 'o', 'y'];
  const at = (c, r, a) => [c[0] + r * Math.cos(a * D), c[1] + r * Math.sin(a * D)];

  // ---------- the six beads. Content is drawn in a circle of radius 94; u = seconds since we arrived ----------
  const V = [
    (g, u, t, { en, wide }) => {   // plan
      g.rect(-22, -52, 92, 92, { f: 'w', fa: .05, w: 2.6, seed: 10 }); for (let i = 1; i < 5; i++) g.line(-22 + i * 18.4, -52, -22 + i * 18.4, 40, { w: 1.4, a: .6, seed: 11 + i }); for (let i = 1; i < 4; i++) g.line(-22, -52 + i * 23, 70, -52 + i * 23, { w: 1.4, a: .6, seed: 16 + i });
      for (let i = 0; i < 13; i++) { const k = wide ? 1 : E.back(map(u, .05 + i * .035, .14 + i * .035)), c = i * 7 % 20, x = -22 + (c % 5 + .5) * 18.4, y = -52 + (Math.floor(c / 5) + .5) * 23; if (k > .02) g.at(x, y, () => g.rect(-7, -8, 14, 16, { c: null, f: ['y', 'b', 'm', 'p', 'v', 'o'][i % 6], fa: .8, seed: 20 + i }), { s: k }); }
      const k = wide ? 1 : ease(u, .5, .68, 'back'); act(g, -40, 86, { s: .35, energy: en, pose: blend({ ...P.write, eye: 1.1, smile: .5, rh: [74, -40 + 20 * Math.sin(t * 22)] }, { ...P.proud, turn: .15 }, k) });
      if (!wide) g.text('bu dönem farklı.', 0, -64, { h: 15.5, al: 'c', w: 1.9, p: map(u, .02, .42) }); if (k > .5) { X.star(g, 72, -56, 13 * (.7 + .3 * Math.sin(t * 9)), { w: 2.6 }); }
      g.glow(0, -10, 150, 'y', .42);
    },
    (g, u, t) => {   // alarm
      const ring = u < .4 ? 1 : 0, sl = Math.sin(Math.PI * map(u, .3, .56)), hit = map(u, .4, .5), br = Math.sin(t * 2.6) * 1.2;
      g.rect(-84, 44, 168, 11, { f: 'h', fa: .4, w: 2.4, seed: 40 }); g.shape([[-80, 44], [-78, 22], [-34, 18], [-20, 30], [-20, 44]], { f: 'w', fa: .3, w: 2.4, seed: 41 });
      g.at(-44, 6, () => CHALK.actorHead(g, { ...CHALK.POSE, eye: u < .3 || u > .55 ? 0 : .25, smile: u > .5 ? .5 : -.4, browA: 0, browY: -.2, open: 0 }, CAST.me, 0), { s: .42, r: -.3 });
      g.shape([[-26, 46], [-24, 24 - br], [6, 12 - br], [44, 22 - br], [78, 26], [82, 46]], { f: 'b', fa: .42, w: 2.8, seed: 42 });
      X.phone(g, 48, -32 + hit * 5, { s: .27, r: hit * .5, on: ring || .25, shake: ring * 1.6, glow: .4 }); g.at(48, -32 + hit * 5, () => g.text('06:00', 0, 3, { h: 9.4, al: 'c', w: 1.4 }), { r: hit * .5 });
      if (ring) for (const q of [-1, 1]) for (let i = 0; i < 2; i++) g.arc(48, -32, 26 + i * 9, 34 + i * 9, q > 0 ? -32 : 148, q > 0 ? 32 : 212, { w: 2.4, c: 'r', seed: 44 + i + q * 3 });
      if (sl > .02) { const h = [lerp(0, 46, sl), lerp(20, -50 + 34 * map(u, .36, .4), sl)]; g.tube([[0, 26], [lerp(0, 14, sl), lerp(24, -26, sl)], h], 11, { f: 'y', fa: .5, lw: 2, seed: 47 }); g.shape(ell(h[0], h[1], 6), { f: 's', fa: .8, w: 2, seed: 48 }); }
      if (u > .62) X.zzz(g, -14, -30, t, { s: .34 }); g.glow(10, -10, 160, 'b', .5);
    },
    (g, u, t, { lap }) => {   // scroll
      const f = t / .3125, q = E.out(f % 1), id = Math.floor(f);
      for (let i = 0; i < 4; i++) { const y = 66 - (i + q) * 40, n = id - i; g.rect(26, y - 34, 46, 34, { f: ['m', 'p', 'o', 'b', 'v', 'y'][((n % 6) + 6) % 6], fa: .5, w: 2.2, seed: 60 + ((n % 9) + 9) % 9 }); g.circle(49, y - 17, 8, { w: 2, seed: 70 + i }); }
      g.at(-24, 14, () => { CHALK.actorHead(g, { ...CHALK.POSE, eye: 0, nod: .3, ly: .8, smile: 0, bag: .6, browA: .1 }, CAST.me, 0); for (const s of [-1, 1]) { g.wipe(rect(s * 21 - 14, -6, 28, 20)); g.rect(s * 21 - 12, -10, 24, 22, { f: 'w', fa: 1, w: 3, seed: 74 + s }); g.wipe(rect(s * 21 - 5, 0, 10, 10)); } }, { s: .72 });
      X.phone(g, -24, 86, { s: .34, r: .05, glow: .5 }); g.tube([[-70, 100], [-52, 84], [-38, 74 + 9 * (1 - q)]], 12, { f: 'y', fa: .4, lw: 2.2, seed: 77 }); g.text(lap > 1 ? '3 saat' : '5 dk', -4, -60, { h: 21, al: 'c', c: 'b', w: 2.4 }); g.glow(-24, 50, 150, 'b', .8);
    },
    (g, u, t) => {   // friends
      for (let i = 0; i < 3; i++) { const a = -.75 + i * .75 + Math.sin(t * 3 + i) * .25; g.shape([[-4 + i * 4, -96], [4 + i * 4, -96], [Math.sin(a) * 210 + 34, 120], [Math.sin(a) * 210 - 34, 120]], { bg: false, smooth: false, c: null, f: ['p', 'b', 'v'][i], fa: .2, seed: 80 + i }); }
      [['f3', 56, .30, 2], ['f1', -58, .31, 0], ['f2', 24, .31, 1], [null, -20, .33, 0]].forEach(([w, x, s, v], i) => act(g, x, 82 - Math.abs(Math.sin(t * Math.PI / B)) * 7 * (i % 2 ? 1 : .5), { who: w || 'me', s, energy: 1, pose: dance(t + i * .04, v) }));
      g.glow(-60, -30, 130, 'p', .6); g.glow(60, -30, 130, 'b', .6); g.glow(0, 40, 130, 'v', .5);
    },
    (g, u, t, { en, wide }) => {   // the call he does not take
      const go = wide ? 1 : ease(u, .3, .44), sh = (1 - go) * (u < .3 ? 1 : 0), dim = 1 - .62 * go;
      g.at(-52, 0, () => { g.shape([[-30, 78], [-30, 6], [0, -22], [30, 6], [30, 78]], { smooth: false, f: 'o', fa: .28 * dim, c: 'o', w: 2.6, a: .45 + .55 * dim, seed: 90 }); act(g, 0, 76, { who: 'mom', s: .235, a: .35 + .65 * dim, pose: { ...P.phone, lh: [-30, 80], rh: [40, -44], rb: 1, turn: .4, nod: .1, smile: lerp(.5, -.3, go), browA: go, ly: 0 } }); });
      g.stroke(Array.from({ length: 12 }, (_, i) => { const k = i / 11; return [lerp(-38, lerp(30, 6, go), k), 20 + lerp(26, 6, go) * Math.sin(k * Math.PI) + 46 * go * k * k + Math.sin(k * 20 - t * 40) * 3.4 * sh]; }), { smooth: true, w: 2.4, a: .5 + .5 * dim, seed: 93 });
      const J = act(g, 46, 86, { s: .35, energy: en, pose: { ...P.stand, turn: lerp(-.3, .7, go), lx: lerp(-.8, .5, go), eye: .9, browA: .5, smile: -.1, lh: [lerp(-36, -78, go), lerp(20, 4, go)], lb: go > .5 ? -1 : 1, rh: [40, 88], nod: lerp(.3, 0, go) } });
      if (go < .9) X.phone(g, J.lh[0] - 3, J.lh[1] - 6, { s: .15, r: -.1, shake: sh * 2, glow: .35 }); else g.shape(ell(J.lh[0], J.lh[1] - 3, 7, 9), { f: 's', fa: .8, w: 2, seed: 96 });
      g.text(go > .5 ? 'sonra' : 'annem', 8, -58, { h: 21, al: 'c', c: go > .5 ? 'w' : 'o', w: 2.4 }); g.glow(-52, 30, 110, 'o', .85 * dim); g.glow(48, 0, 110, 'b', .25);
    },
    (g, u, t, { en }) => {   // turbo
      const a = K.wr(t, 9), b = K.wr(t, 8, 2); K.hero(g, 0, 90, .36, { ...P.stand, hy: 8 + 6 * Math.sin(t * 20), turn: Math.sin(t * 14) * .5, eye: 1.2, browA: -1, smile: .9, open: .5, lh: [-80 + a[0], -40 + a[1] * 2], rh: [80 + b[0], -40 + b[1] * 2], lb: -1, rb: 1, bag: .8 }, t, { k: .72, en: Math.max(.7, en), arms: [[-112, 24 + b[1] * 3, 20, -1], [112, 24 + a[1] * 3, -20, 1]] });
      const n = Math.floor(t / .3125) % 3; K.fx(g, [K.FX.harm, K.FX.sinc, K.FX.third][n], -50, -46, { h: 10.5, al: 'c', w: 1.5 }); K.fx(g, [K.FX.third, K.FX.harm, K.FX.sinc][n], 52, -44, { h: 10.5, al: 'c', w: 1.5 }); g.glow(0, 10, 170, K.AM, .85);
    },
  ];
  /** small drawings do not need close-up detail: while fn runs, path points closer than about 2.6 board units are skipped (much cheaper to fill) */
  const lite = (g, fn) => { const c = g.c, P = Object.getPrototypeOf(c); let lx = 0, ly = 0, d2 = 0;
    c.moveTo = function (x, y) { const m = this.getTransform(), q = 2.6 * (this.canvas.width / 1920) / (Math.hypot(m.a, m.b) || 1); d2 = q * q; lx = x; ly = y; P.moveTo.call(this, x, y); };
    c.lineTo = function (x, y) { const dx = x - lx, dy = y - ly; if (dx * dx + dy * dy < d2) return; lx = x; ly = y; P.lineTo.call(this, x, y); };
    try { fn(); } finally { delete c.moveTo; delete c.lineTo; } };
  const bead = (g, i, x, y, u, t, o = {}) => { const k = o.k ?? 1; if (k <= .02) return; g.at(x, y, () => {
    g.shape(ell(0, 0, BR), { c: null, f: COLS[i], fa: .05, seed: 5 }); const body = () => g.clip(ell(0, 0, BR - 1), () => V[i](g, u, t, { en: .8, lap: 1, wide: false, ...o })); o.wide ? lite(g, body) : body(); g.circle(0, 0, BR, { c: COLS[i], w: 4.6, from: 40 * i, seed: 6 + i }); }, { s: k, a: o.a ?? 1 }); };
  const mark = (g, n, x, y, s, o = {}) => g.at(x, y, () => { g.text(n, 0, 30, { h: 86, al: 'c', c: 'r', w: 11, seed: 31 }); g.stroke(ell(0, -12, 96, 70, -100, 264), { raw: true, c: 'r', w: 8, seed: 32 }); if (o.strike) g.line(-92, 34, 90, -60, { c: 'w', w: 7, p: o.strike, seed: 33 }); }, { s, r: -.12, a: o.a ?? 1 });
  // the ring: a doubled chalk line; a0..a1 in degrees
  const ring = (g, c, r, a0, a1, { w = 9, a = 1, col = 'w', stick = false, seed = 1, dbl = true } = {}) => { if (a1 <= a0) return; const Q = ell(c[0], c[1], r, r, a0, a0 + 360, 220), p = clamp((a1 - a0) / 360); g.stroke(Q, { raw: true, w, p, a, c: col, stick: stick && p < .999, wob: 1.6, seed }); if (dbl) g.stroke(ell(c[0] + 1.5, c[1] - 1, r - 8, r - 8, a0 + 8, a0 + 368, 200), { raw: true, w: w * .38, p: clamp((a1 - a0 - 8) / 360), a: a * .7, c: col, wob: 2.6, seed: seed + 1 }); };
  CHALK.loopKit = { bead, ring, C0, R, RV, COLS };   // the last shot of `again` closes the same ring
  /** him on the inside of a ring, feet on the line. ph degrees (90 = bottom) */
  const HS = .66;
  const onRing = (g, c, r, ph, s, pose, o = {}) => { const [x, y] = at(c, r - 5, ph); g.at(x, y, () => { act(g, 0, 0, { s, pose, ...o }); }, { r: (ph - 90) * D }); return [x, y]; };

  // ---------- 0-10: two laps along the beads ----------
  const STOPS = [[0, -90], [1.25, -30], [2.5, 30], [3.125, 90], [3.75, 150], [4.375, 210], [5, 240], [5.625, 270], [6.25, 330], [6.875, 390], [7.5, 450], [8.125, 510], [8.75, 570], [9.375, 600], [10, 600]];
  const whip = t => { let k = 0; while (k < STOPS.length - 2 && t >= STOPS[k + 1][0] - .17) k++; const T = STOPS[k][0], q = k === 0 ? 1 : map(t, T - .17, T + .07), f = q < 1 ? E.io(q) : 1, a = k === 0 ? -90 : lerp(STOPS[k - 1][1], STOPS[k][1], f); return { k, T, q, a, u: Math.max(0, t - T) }; };
  const WZ = 4.75, LIGHT = [[.62, .60, .54], [.32, .37, .52], [.26, .30, .44], [.42, .37, .48], [.40, .41, .45], [.54, .49, .42], [.62, .60, .58]];
  const lightOf = k => LIGHT[k === 6 || k === 13 || k === 14 ? 6 : k % 7];
  const tipAngle = t => { let k = 0; while (k < STOPS.length - 2 && t >= STOPS[k + 1][0]) k++; const [a, x] = STOPS[k], [b, y] = STOPS[k + 1]; return lerp(x, y, map(t, a, b)) + 6 + 34 * map(t, a, b) * (1 - map(t, a, b)) * 2; };
  const visit = (t, i) => { let v = -1; for (let k = 0; k < 14; k++) if (k !== 6 && k !== 13 && k % 7 === i && t >= STOPS[k][0] - .2) v = STOPS[k][0]; return v < 0 ? 0 : Math.max(0, t - v); };

  function beads(g, c, t, { rot = 0, wide = false, near = null, en = .8, lap = 1, k = () => 1, flash = null } = {}) {
    for (let i = 0; i < 6; i++) { const a = ANG(i) + rot; if (near != null && Math.abs(((a - near) % 360 + 540) % 360 - 180) > 46) continue; const [x, y] = at(c, RV, a), f = flash ? flash(i) : 0; if (f > 0) g.glow(x, y, 260, COLS[i], 1.1 * f); bead(g, i, x, y, wide ? (t * .8 + i * .37) % 1.25 : visit(t, i), t, { en, lap, wide, k: k(i) * (1 + .14 * f) }); }
  }
  function grades(g, c, t) { const [x, y] = at(c, RV, 240), h1 = t - 5, h2 = t - 9.375; g.glow(x, y, 170, 'r', .35); const m = ease(t, 8.9, 9.1); if (h1 > 0) mark(g, '72', x - 58 * m, y - 44 * m, lerp(.86, .46, m) * (1 + .5 * Math.exp(-h1 * 14)), { strike: map(t, 9.18, 9.32) }); if (h2 > 0) mark(g, '61', x + 14, y + 14, .74 * (1 + .6 * Math.exp(-h2 * 14))); }
  function laps(g, t) {
    const w = whip(t), lap = t < 5.4 ? 1 : 2, tip = tipAngle(t); ring(g, C0, R, -90, Math.min(270, tip), { w: 8, stick: true }); if (tip > 270) ring(g, C0, R + 7, -90, tip - 360, { w: 7, stick: tip < 628, seed: 4 });
    beads(g, C0, t, { near: w.a, en: lap === 1 ? .95 : .62, lap }); if (Math.abs(((240 - w.a) % 360 + 540) % 360 - 180) < 46) grades(g, C0, t);
  }

  // ---------- 10-16: the whole ring; he runs, he stops, he understands ----------
  const runPh = t => -250 + 340 * (1 - (1 - map(t, 10, 12.5)) ** 1.35);
  function trail(g, c, r, ph, n, a) { for (let i = 0; i < n; i++) g.stroke(ell(c[0], c[1], r, r, ph - (i + 1) * 13, ph - i * 13 + 1, 5), { raw: true, c: 'y', w: 13 * (1 - i / n) + 2, a: a * (1 - i / n), wob: 0, seed: 200 + i }); }
  function wheel(g, t, S) {
    const run = t < 12.5, ph = runPh(t), sp = 1 - map(t, 11.9, 12.5); ring(g, C0, R, -90, 270, { w: 12 }); for (let i = 0; i < 8; i++) { const [x, y] = at(C0, R, i * 45 + 20); g.glow(x, y, 210, 'w', .11); } if (run) trail(g, C0, R, ph, 9, .95 * sp);
    const flash = t > 14.5 ? i => { const q = t - (14.62 + i * .15); return q > 0 ? Math.exp(-q * 5) : 0; } : null; beads(g, C0, t, { wide: true, en: .62, lap: 2, flash }); grades(g, C0, t);
    let pose; if (run) { const G = gait((t - 10) * 3.6 - .55 * (1 - sp) ** 2, lerp(.35, 1, sp), -1); pose = { ...G, eye: 1.15, browA: .5, smile: -.1, open: .35, bag: .6 }; }
    else {
      const br = Math.sin(t * 9) * Math.exp(-(t - 12.5) * .7);
      pose = track(t, [[12.5, { lean: .30, lh: [-78, 14], rh: [70, 20], lb: -1, rb: 1, lf: [-52, 0], rf: [12, 0], turn: -.7, eye: 1.3, browY: .8, open: .3, smile: -.2 }], [12.78, { hy: 6, lean: -.04, lh: [-46, 88], rh: [46, 88], turn: -.2, eye: 1, smile: -.1 }, 'back'], [13.1, { hy: 4, turn: 0, eye: 1, smile: -.1, browY: .3 }], [13.3, { turn: -.75, lx: -.8, eye: .8, browA: -.4, smile: -.2, tilt: -.08 }, 'out'], [13.62, { turn: -.75, lx: -.8, eye: .8, browA: -.4, smile: -.2, tilt: -.08 }], [13.78, { turn: .75, lx: .8, eye: .8, browA: -.4, smile: -.2, tilt: .08 }, 'out'], [14.05, { turn: .75, lx: .8, eye: .8, browA: -.4, smile: -.2, tilt: .08 }], [14.3, { turn: 0, nod: -.5, ly: -.9, eye: 1.25, browY: .9, browA: .5, open: .1, smile: -.2 }], [14.9, { turn: .2, lx: .7, nod: -.6, ly: -.7, eye: 1.3, browY: 1, browA: .6, open: .2, smile: -.3 }], [15.5, { turn: -.25, lx: -.7, nod: -.5, ly: -.6, eye: 1.35, browY: 1, browA: .8, open: .25, smile: -.4 }], [15.9, { turn: -.5, lx: -.7, eye: .95, browA: -.9, browY: -.2, smile: .1, sh: .6 }, 'back']]);
      pose = { ...pose, hy: (pose.hy || 0) + br * 3, sh: (pose.sh || 0) + br * .4, eye: Math.abs(t - 13.06) < .05 || Math.abs(t - 15.2) < .05 ? .05 : pose.eye };
    }
    onRing(g, C0, R, ph, HS, pose, { energy: .8 }); const [x, y] = at(C0, R - 60, ph); g.glow(x, y, 230, K.AM, .75);
    if (t > 12.2 && t < 13.1) for (let i = 0; i < 4; i++) { const q = map(t, 12.25 + i * .06, 12.8 + i * .07); if (q > 0 && q < 1) K.puff(g, 960 - 40 - i * 26 - 40 * q, 862 - 12 * i - 20 * q, 8 + 16 * E.out(q), .8 * (1 - q), i, q); }
    if (t > 12.85) g.text('bi dakka.', 960, 470, { h: 66, al: 'c', w: 7, p: map(t, 12.9, 13.2) }); if (t > 13.85) g.text('ben bunu yaşamıştım.', 960, 566, { h: 53, al: 'c', w: 5.6, p: map(t, 13.9, 14.4) });
  }

  // ---------- 16-20: the way out ----------
  const C1 = [1330, 540], C2 = [590, 540], GY = 870, STR = C1[0] - C2[0], TOT = STR + 2 * Math.PI * R;
  const PATH = [...Array.from({ length: 60 }, (_, i) => [C1[0] - STR * i / 60, GY]), ...ell(C2[0], C2[1], R, R, 90, 450, 220)];
  const drawn = t => t < 16.95 ? 380 * E.out(map(t, 16.66, 16.95)) : 380 + (TOT - 380) * map(t, 16.95, 19.375) ** 1.6;
  const tAt = L => 16.95 + 2.425 * ((L - 380) / (TOT - 380)) ** (1 / 1.6), popT = i => tAt(STR + (((ANG(i) - 90) % 360 + 360) % 360 || 360) * D * R);
  function exit(g, t, S) {
    const L = drawn(t), gone = i => 16.12 + ((i + 2) % 6) * .09;
    ring(g, C1, R, -90, 270, { w: 9, a: lerp(1, .5, ease(t, 17, 18.2)) }); beads(g, C1, t, { wide: true, en: .5, lap: 2, k: i => { const q = map(t, gone(i), gone(i) + .12); return q >= 1 ? 0 : (1 + .25 * Math.sin(q * 3.1)) * (1 - q ** 3); } });
    for (let i = 0; i < 6; i++) { const q = map(t, gone(i) + .08, gone(i) + .36); if (q > 0 && q < 1) { const [x, y] = at(C1, RV, ANG(i)); X.burst(g, x, y, 50 + 60 * E.out(q), 70 + 90 * E.out(q), 9, { c: COLS[i], w: 6, a: 1 - q, seed: 300 + i }); } }
    if (t > 17.1) g.text('bu sefer çıkıyorum.', C2[0], 500, { h: 63, al: 'c', w: 7, p: map(t, 17.2, 17.72) });
    if (L > 1) g.stroke(PATH, { raw: true, w: 10, p: L / TOT, stick: true, seed: 330, wob: 1.2 }); const cl = t - 19.375; if (cl > 0) { ring(g, C2, R, 90, 450, { w: 10 }); g.glow(C2[0], GY, 420 + 500 * cl, 'w', .8 * Math.exp(-cl * 6)); }
    beads(g, C2, t, { wide: true, en: .5, lap: 2, k: i => E.back(map(t, popT(i), popT(i) + .17)) });
    // him: marches to the line, hops over it, walks away with his eyes closed
    const s = HS; let x, y = GY - 5, pose, r = 0; const proud = { eye: 0, nod: -.55, smile: .9, browY: .8, browA: 0, blush: .3 };
    if (t < 16.5) { const k = map(t, 16.08, 16.5); x = lerp(1330, 1196, k); y = C1[1] + Math.sqrt((R - 5) ** 2 - (x - C1[0]) ** 2); r = Math.asin((C1[0] - x) / R) * .6; pose = k > 0 ? { ...gait(k * 1.5, .3, -1), eye: .95, browA: -1, browY: -.3, smile: 0 } : { turn: -.5, lx: -.7, eye: .95, browA: -.9, browY: -.2, smile: .1, sh: .6 }; }
    else if (t < 17) { const k = map(t, 16.62, 16.94), sq = Math.sin(map(t, 16.5, 16.64) * Math.PI) + Math.sin(map(t, 16.93, 17.02) * Math.PI) * .8; x = lerp(1196, 1040, k); y = lerp(846, GY - 5, k) - 150 * Math.sin(k * Math.PI); const f = Math.sin(k * Math.PI); pose = { hy: 34 * sq, turn: -.8, lean: -.12 - .2 * f, eye: 1.1, browA: -.8, smile: .5, open: .4 * f, lh: [lerp(-40, -90, f), lerp(80, -20, f)], rh: [lerp(40, 88, f), lerp(80, 0, f)], lb: f > .3 ? -1 : 1, rb: f > .3 ? 1 : -1, lf: [-22 - 62 * f, -34 * f], rf: [22 + 50 * f, -40 * f], lk: 1, rk: 1, hair: .7 * f }; }
    else if (t < 19.375) { x = lerp(1040, C2[0] + 6, map(t, 17.12, 19.375)); const G = gait((t - 17.1) / B + .1, .32, -1), on = ease(t, 17.02, 17.2); pose = blend({ hy: 8, turn: -.4, eye: .6, smile: .8 }, { ...G, ...proud, lean: .09, turn: -.65, lh: [G.lh[0] * 1.25, G.lh[1] - 8], rh: [G.rh[0] * 1.25, G.rh[1] - 8], hair: 0 }, on); }
    else { x = C2[0] + 6; pose = track(t, [[19.375, { ...proud, turn: -.65 }], [19.45, { turn: -.65, eye: .5, smile: .8 }], [19.56, { turn: -.7, lx: -.8, eye: 1.2, browY: .8, smile: .4 }, 'out'], [19.68, { turn: -.7, lx: -.8, eye: 1.2, browY: .8, smile: .1 }], [19.78, { turn: .7, lx: .8, eye: 1.3, browY: 1, browA: .5, smile: -.3 }, 'out'], [19.9, { turn: 0, eye: 1.35, browA: 1, browY: .9, smile: -.7 }]]); }
    g.at(x, y, () => act(g, 0, 0, { s, pose, energy: t < 19.4 ? lerp(.8, 1, map(t, 16.9, 17.3)) : lerp(1, .6, map(t, 19.5, 20)) }), { r }); g.glow(x, y - 100, 220, K.AM, .5);
    if (t > 16.94 && t < 17.5) for (let i = 0; i < 4; i++) { const q = map(t, 16.94, 17.45); K.puff(g, 1040 + (i - 1.5) * (30 + 60 * E.out(q)), GY - 14 - 14 * q, 9 + 15 * E.out(q), .8 * (1 - q), i, q); }
  }

  // ---------- 20-22.5: again, and the ring is quicker every time ----------
  const RS = 208, GS = 770, HOPS = { A: [1470, GS - RS], B: [905, GS - RS], C: [455, GS - RS] };
  const mini = (g, c, r, a1, o = {}) => { ring(g, c, r, 90, 90 + a1, { w: 8, ...o }); if (o.dots !== false) for (let i = 0; i < 6; i++) { const q = ((ANG(i) - 90) % 360 + 360) % 360 || 360; if (a1 >= q - 1) { const [x, y] = at(c, r + 34, ANG(i)); g.shape(ell(x, y, 19), { f: COLS[i], fa: .75 * (o.a ?? 1), c: COLS[i], w: 3.4, a: o.a ?? 1, seed: 340 + i }); } } };
  function again(g, t, S) {
    const { A: CA, B: CB, C: CC } = HOPS, s = .6, sweep = (a, b) => 360 * map(t, a, b); g.line(1470, GS, lerp(1470, 455, map(t, 20.4, 21.5)), GS, { w: 8, seed: 350, a: .9 });
    mini(g, CA, RS, 360, { stick: false, a: t < 20.7 ? 1 : .55 }); if (t > 20.72) mini(g, CB, RS, sweep(20.72, 21.12), { stick: true, a: t < 21.55 ? 1 : .55, seed: 3 }); if (t > 21.36) mini(g, CC, RS, sweep(21.36, 21.56), { stick: true, seed: 7 });
    [[21.875, 172], [22.03, 141], [22.1875, 114]].forEach(([a, r], i) => { if (t > a) mini(g, [CC[0], GS - r], r, sweep(a, a + .075 - i * .02), { stick: false, seed: 11 + i * 4, dots: false }); });
    let x, y = GS - 5, pose; const run = (p, sp = 1) => ({ ...gait(p, sp, -1), eye: 1.2, browA: .4, open: .35, smile: -.1, bag: .7 }), air = (k, big = 1) => { const f = Math.sin(k * Math.PI); return { turn: -.8, lean: -.1 - .2 * f, eye: 1.25, browA: -.5, open: .5, smile: .3, lh: [-88, lerp(60, -34, f)], rh: [88, lerp(60, -16, f)], lb: -1, rb: 1, lf: [-22 - 70 * f, -30 * f], rf: [22 + 56 * f, -36 * f], lk: 1, rk: 1, hair: .9 * f }; };
    if (t < 20.44) { x = 1470 - 20 * map(t, 20, 20.44); pose = run(t * 3.8); if (t < 20.44) trail(g, CA, RS, 90 + (t - 20) * 620, 7, .7); }
    else if (t < 20.72) { const k = map(t, 20.44, 20.72); x = lerp(1450, 1225, k); y -= 150 * Math.sin(k * Math.PI); pose = air(k); }
    else if (t < 21.12) { x = lerp(1225, 905, E.out(map(t, 20.72, 21.12))); pose = run(t * 3.8, 1 - .6 * map(t, 20.95, 21.12)); }
    else if (t < 21.28) { x = 905; pose = { turn: -.6, lx: -.8, eye: 1.35, browY: 1, browA: .7, smile: -.5, hy: 26 * ease(t, 21.18, 21.28), lean: .1 }; }
    else if (t < 21.6) { const k = map(t, 21.28, 21.6); x = lerp(905, 455, k); y -= 170 * Math.sin(k * Math.PI); pose = air(k); }
    else { const n = [21.875, 22.03, 22.1875].filter(q => t > q).length, j = Math.max(0, ...[21.875, 22.03, 22.1875].map(q => t > q ? Math.exp(-(t - q) * 16) : 0)); x = 455; pose = n === 0 ? { turn: -.6, lx: -.8, eye: 1.3, browA: .6, browY: .9, smile: -.4, hy: 30 * ease(t, 21.72, 21.87), lh: [-60, 60], rh: [60, 60] } : { hy: 14 + 22 * j + n * 6, sh: 1, eye: 1.4, browA: 1, browY: 1, smile: -.8, open: .25, lh: [-34 + n * 4, 34], rh: [34 - n * 4, 34], lx: [0, -.7, .7, 0][n], nod: .1 * n }; }
    act(g, x, y, { s, pose, energy: lerp(.55, .42, map(t, 20, 22.5)) }); g.glow(x, y - 90, 200, K.AM, .45);
    for (const [a, px] of [[20.72, 1225], [21.6, 455]]) if (t > a && t < a + .45) for (let i = 0; i < 4; i++) { const q = map(t, a, a + .42); K.puff(g, px + (i - 1.5) * (30 + 60 * E.out(q)), GS - 14, 9 + 13 * E.out(q), .8 * (1 - q), i, q); }
  }

  // ---------- 22.5-27.5: "gene mi." The ring turns by itself now ----------
  const spinA = t => t < 24 ? 0 : 25 * (t - 24) ** 2.35;
  const EXTRA = Array.from({ length: 22 }, (_, i) => ({ t: 24.62 + (i < 5 ? i * .3125 : 1.5625 + (i - 5) * .085), r: [366, 292, 404, 250, 452, 318, 210, 486, 350, 272, 428, 176, 382, 300, 500, 236, 338, 460, 196, 410, 262, 520][i], dx: (hash(i, 5) - .5) * 46, dy: (hash(i, 6) - .5) * 34, e: (i < 5 ? .97 : .84) + (i < 5 ? .06 : .3) * hash(i, 7), a0: hash(i, 8) * 360, w: 6 + 7 * hash(i, 9), c: i % 4 === 3 ? 'g' : 'w' }));
  function under(g, t, S) {
    const ro = spinA(t), th = map(t, 24, 27.5), sit = ease(t, 22.62, 23.15), sway = th * 24 * Math.sin((t - 24) * lerp(2.2, 3.4, th)), ph = 90 + (t > 24 ? sway + 6 * th : 0);
    ring(g, C0, R, -90 + ro, 270 + ro, { w: 10 + 11 * th }); if (th > 0) for (let i = 0; i < 24; i++) { const a = i * 15 + ro, [x0, y0] = at(C0, R + 2, a), [x1, y1] = at(C0, R + 13 + 7 * th, a); g.line(x0, y0, x1, y1, { w: 5, a: map(t, 24, 24.4) * .85, seed: 380 + i }); }
    beads(g, C0, t * (1 + th * .3), { rot: ro, wide: true, en: .35, lap: 2 }); { const [x, y] = at(C0, RV, 240 + ro); mark(g, '72', x - 58, y - 44, .46, { strike: 1 }); mark(g, '61', x + 14, y + 14, .74); }
    const orbit = front => EXTRA.forEach((q, i) => { if ((i >= 17 && i % 2 === 1) !== front) return; const k = map(t, q.t, q.t + (i < 5 ? .3 : .16)); if (k <= 0) return; const a = q.a0 * D + ro * D * (i % 2 ? .5 : .8), ca = Math.cos(a), sa = Math.sin(a), rx = q.r * q.e, ry = q.r / q.e; g.stroke(ell(0, 0, rx, ry, i * 77, i * 77 + 372, 96).map(([X0, Y0]) => [960 + q.dx + X0 * ca - Y0 * sa, 540 + q.dy + X0 * sa + Y0 * ca]), { raw: true, w: q.w * (1 + .4 * th), p: E.sine(k), a: i < 5 ? .92 : .78, c: q.c, wob: 6, seed: 420 + i }); });
    orbit(false);
    if (t < 25.6) g.text('gene mi.', 960, 566, { h: 84, al: 'c', w: 8.6, p: map(t, 22.66, 23.02), a: 1 - map(t, 25.1, 25.6) });
    const p = blend({ hy: 6, sh: -.6, eye: .8, browA: .9, smile: -.6, nod: .2 }, { ...P.floor, hy: 88, lean: .02, lh: [-34, 74], rh: [34, 74], lf: [-36, 0], rf: [36, 0], sh: -1, nod: .55 + .15 * Math.sin(t * 1.6), ly: .8, eye: t > 25.8 ? 0 : (Math.abs(t - 23.7) < .06 || Math.abs(t - 25) < .06 ? .05 : .55), browA: 1, smile: -.55, tilt: .1 }, sit);
    onRing(g, C0, R - (3 + 5 * th), ph, HS, p, { energy: lerp(.42, .2, ease(t, 22.6, 23.6)) }); { const [x, y] = at(C0, R - 70, ph); g.glow(x, y, 230, K.AM, .5); }
    orbit(true);
  }

  const mixL = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  CHALK.film.scenes.loop = {
    ghostAt: 11.35,
    look(t, S) {
      if (t < 10) {
        const w = whip(t), sw = Math.sin(w.q * Math.PI) * (w.q < 1 ? 1 : 0), [x, y] = at(C0, 419, w.a), dir = Math.exp(-w.u * 9) * (w.k ? 1 : 0), gr = w.k === 6 || w.k === 13;
        const shake = gr ? Math.exp(-w.u * 9) * 3 : 0; const z = WZ * (1 - .42 * sw) * (1 + .035 * Math.min(1.2, w.u)) * (1 - .05 * dir); return { cam: { x: x + noise(t * 30) * shake, y: clamp(y + noise(t * 30, 4) * shake, 552 / z - 34, 1114 - 552 / z), z, r: .05 * sw * (w.k % 2 ? 1 : -1) + .012 * Math.sin(t * 1.7) }, amb: mixL(lightOf(Math.max(0, w.k - 1)), lightOf(w.k), w.k ? w.q : 1), vig: .62, ghost: .5, drift: .12, sat: 1.05, dust: .5 };
      }
      const [gx, gy] = at(C0, 419, 240);
      if (t < 16) return { cam: S.cams(t, [[10, { x: gx, y: gy, z: WZ * 1.02, r: .02 }], [11.05, { x: 960, y: 540, z: 1.0, r: 0 }], [12.15, { x: 960, y: 540, z: 1.0 }], [13.0, { x: 960, y: 668, z: 1.72 }], [14.45, { x: 960, y: 660, z: 1.78 }], [15.5, { x: 960, y: 542, z: 1.04 }]]), amb: [.58, .59, .60], vig: .6, ghost: .5, drift: .4, sat: 1.08 };
      if (t < 20) return { cam: S.cams(t, [[16, { x: 1190, y: 690, z: 1.62 }], [16.9, { x: 1150, y: 700, z: 1.66 }], [18.0, { x: 940, y: 540, z: 1.0 }], [19.38, { x: 930, y: 540, z: 1.0 }], [20, { x: 760, y: 590, z: 1.22 }]]), amb: [.62, .62, .61], vig: .58, ghost: .5, drift: .4, sat: 1.05 };
      if (t < 22.5) return { cam: S.cams(t, [[20, { x: 1236, y: 600, z: 1.32 }], [20.44, { x: 1236, y: 600, z: 1.32 }], [21.05, { x: 1010, y: 600, z: 1.32 }], [21.28, { x: 960, y: 600, z: 1.32 }], [21.64, { x: 690, y: 600, z: 1.34 }], [21.86, { x: 690, y: 600, z: 1.36 }], [22.3, { x: 500, y: 640, z: 1.86 }]]), amb: [.58, .59, .61], vig: .6, ghost: .5, drift: .4, sat: 1.05 };
      const th = map(t, 24, 27.5), sh = th ** 3 * 9; return { cam: { ...S.cams(t, [[22.5, { x: 960, y: 690, z: 1.75 }], [23.5, { x: 960, y: 690, z: 1.8 }], [24.9, { x: 960, y: 540, z: 1.0 }], [27.5, { x: 960, y: 540, z: 1.05 }]]), }, amb: mixL([.55, .57, .61], [.42, .43, .46], th), vig: lerp(.65, .85, th), sat: lerp(.95, .55, th), ghost: lerp(.5, .9, th), drift: .4 + sh };
    },
    draw(g, t, S) { if (t < 10) laps(g, t); else if (t < 16) wheel(g, t, S); else if (t < 20) exit(g, t, S); else if (t < 22.5) again(g, t, S); else under(g, t, S); },
    popT,
  };
})();
