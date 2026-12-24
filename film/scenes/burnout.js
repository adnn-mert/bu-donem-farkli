// burnout (0-15): the rings become a scribble, everything comes back at once, white-out, one last line, the chalk snaps.
(() => {
  const { clamp, lerp, map, E, ease, hash, noise, act, P, F, props: X, ell, rect, mix, track, Pen } = CHALK;
  const CX = 960, CY = 570, STOP = 7.5, IN = 9.0, CUT = 10, SNAP = 12.5, BLACK = 12.63;

  // ---------- the scribble: few, long strokes that go round him ----------
  const N = 50, RN = 12, LINES = Array.from({ length: N }, (_, i) => {
    const q = i / (N - 1), ring = i < RN;                 // the first ones are the rings `loop` ends on
    return {
      b: ring ? -1 : .5 + 6.6 * q ** .72, r0: 300 + i * 25 + 12 * hash(i, 4), r: ring ? 330 + i * 66 + 40 * hash(i, 3) : clamp(lerp(1240, 230, (q * 1.02) ** .8) + (hash(i, 5) - .5) * 260, 236, 1240),
      a: ring ? i * 1.9 : hash(i, 6) * 6.28, sw: ring ? 6.5 : 6.6 + 3 * hash(i, 7), w: ring ? 11 + 8 * hash(i, 2) : 9 + 34 * q ** 1.2, dir: hash(i, 8) > .3 ? 1 : -1,
      c: ring ? (i % 4 === 3 ? 'g' : 'w') : i > 34 ? 'w' : i % 11 === 4 ? 'r' : i % 13 === 7 ? 'b' : 'w',      // the last ones, close to his head, stay white: red there would read as blood
    };
  });
  const swirl = t => { const u = Math.min(t, STOP); return .10 * u + .022 * u * u * u * .5; };
  const hole = t => 205 + 85 * (1 - ease(t, 1.5, 7.3, 'sine')) + 6 * Math.sin((t - STOP) * 2.9) * map(t, 7, 7.6) + 700 * ease(t, 8.5, 9.4, 'in');
  /** a very long chalk line, cheap: short overlapping pieces of slightly different width instead of one huge outline */
  function ribbon(g, Q, w, c, a, p, jit, seed) {
    const n = Math.min(Q.length - 1, Math.floor((Q.length - 1) * p)), bs = seed * 31 + g.boil * 977, x = g.c; if (n < 1 || a * g.fade < .01) return;
    x.save(); x.strokeStyle = CHALK.rgb(c, a * g.fade); x.lineJoin = 'round'; x.lineCap = 'round'; const R = [];
    for (let i = 0; i <= n; i++) R.push([Q[i][0] + noise(i * .9, bs) * jit, Q[i][1] + noise(i * .9, bs + 1) * jit]);
    for (let i = 0; i < n; i += 5) { x.lineWidth = Math.max(1, w * (.86 + .24 * noise(i * .37, seed + 3))); x.beginPath(); x.moveTo(R[i][0], R[i][1]); for (let j = i + 1; j <= Math.min(n, i + 5); j++) x.lineTo(R[j][0], R[j][1]); x.stroke(); }
    x.restore();
  }
  function lineAt(g, L, i, t) {
    const age = t - L.b; if (age <= 0) return;
    const amp = ease(t, .2, 4.4, 'sine'), h1 = hash(i, 90) * 6.28, h2 = hash(i, 91) * 6.28, ring = i < RN, kc = ring ? 0 : 3.6 + 3.4 * hash(i, 92), coil = ring ? 0 : lerp(48, 118, hash(i, 93));
    const n = ring ? 118 : Math.ceil(L.sw * Math.max(12, kc * 2.3)), th = (swirl(t) + (ring ? 5.4 * (1 - Math.exp(-t * .8)) : 0)) * L.dir * (1 + .3 * hash(i, 9)), wr = ring ? (15 + 12 * h1 / 6.28) * (1 - .6 * amp) : 0, ox = wr * Math.cos(t * 4.2 + i * 2.4), oy = wr * Math.sin(t * 4.2 + i * 2.4), base = ring ? lerp(L.r0, L.r, ease(t, .5, 3.6, 'sine')) : L.r, H = hole(Math.min(t, 8.5)) + 14 + L.w * .5, Q = [];
    for (let j = 0; j <= n; j++) {
      const u = j / n * L.sw, a = L.a + th + L.dir * (u + amp * .16 * Math.sin(u * 2.3 + h1)), f = u * kc + h2;
      let R = base + amp * (ring ? 70 : 92) * (Math.sin(u * 1.35 + h1) * .6 + Math.sin(u * 2.9 + h2) * .4) + coil * Math.sin(f);
      if (R < H) R = H + (H - R) * .25;                                    // it never quite touches him
      const ex = 1 + .28 * map(R, 380, 900), b = a + coil * Math.cos(f) / Math.max(R, 260); Q.push([CX + ox + Math.cos(b) * R * ex, CY + oy + Math.sin(b) * R]);
    }
    ribbon(g, Q, L.w * (ring ? lerp(1, 1.7, map(t, 1, 5)) : 1), L.c, .94, ease(age, 0, .6, 'out'), t < STOP ? 1 + 2.4 * amp : .7, 300 + i);
  }
  // the white-out: a hand colouring the whole board in, two layers
  const FILL = [[-.2, 92, 74, 6.35, 7.2], [.34, 96, 100, 6.8, 7.42]].flatMap(([sl, gap, w, a, b], q) => Array.from({ length: q ? 19 : 16 }, (_, i) => { const n = q ? 19 : 16, y = (q ? -340 : -170) + i * gap, o = hash(i, 30 + q); return { P: (i % 2 ? [[2060, y + 1050 * sl], [-140, y - 1050 * sl]] : [[-140, y - 1050 * sl], [2060, y + 1050 * sl]]).map(([x, v]) => [x, v + 70]), w: w * (.85 + .3 * o), t: lerp(a, b - .22, ((i * 5) % n) / n), s: 620 + q * 20 + i }; }));

  // ---------- everything from the film, slamming back ----------
  const IT = [], B = .625, put = (t, x, y, d, o = {}) => IT.push({ t, x, y, d, r: 0, s: 1, life: 2.6, bw: 0, bh: 0, ...o });
  const word = (t, s, x, y, h, c = 'w', r = 0, o = {}) => put(t, x, y, (g, k) => g.text(s, 0, h * .4, { h, c, al: 'c', w: h * .1, seed: 40 + x, jit: 1.4 }), { r, bw: Pen.measure(s, h) * .56 + 20, bh: h * .78, ...o });
  word(B, 'yarın', 420, 235, 150, 'w', -.08, { life: 4.4 });
  word(2 * B, 'sonra', 1500, 300, 150, 'w', .07, { life: 4 });
  put(3 * B, 330, 780, (g, k, t) => X.phone(g, 0, 0, { s: 1.35, r: -.16, shake: 1, c: 'b', screen: g => g.text('06:00', 0, 12, { h: 32, al: 'c', c: 'y' }) }), { bw: 120, bh: 175, life: 3.6 });
  word(4 * B, '5 dk', 1560, 800, 190, 'b', -.06, { life: 3.4 });
  word(5 * B, 'pazartesi', 900, 150, 120, 'y', .03, { life: 3 });
  put(5.5 * B, 640, 330, (g, k, t) => X.clock(g, 0, 0, 120, 4 + t * 5), { bw: 135, bh: 135 });
  put(6 * B, 1290, 960, (g, k, t) => X.bubble(g, 0, 60, 'geliyo musun?', { h: 62, c: 'p', f: 'p', seed: 60 }), { r: .04 });
  put(6.5 * B, 1640, 520, (g, k, t) => X.phone(g, 0, 0, { s: 1.5, r: .14, shake: 1.2, c: 'o', screen: g => g.text('annem', 0, 12, { h: 27, al: 'c', c: 'o' }) }), { bw: 130, bh: 190 });
  word(7 * B, 'sonra ararım', 470, 960, 104, 'w', -.05, { life: 2.3 });
  put(7.5 * B, 270, 470, (g, k, t) => X.leaf(g, 0, -130, { w: 250, h: 270, k: 'SINAV', top: 'yarın', c: 'w' }), { r: -.1, bw: 140, bh: 150 });
  word(8 * B, '∫ x² dx', 1420, 170, 130, 'm', .05);
  const face = (t, who, x, y, s, r) => put(t, x, y, g => CHALK.actorHead(g, { ...CHALK.POSE, ...F.happy, open: 1 }, CHALK.CAST[who], 1), { s, r, bw: 88, bh: 92 });
  face(8.25 * B, 'f1', 660, 860, 1.5, -.15); face(8.5 * B, 'f2', 1330, 700, 1.35, .14); face(8.75 * B, 'f3', 760, 230, 1.35, .1);
  word(9 * B, '0', 1700, 260, 230, 'g', .1); word(9.25 * B, '0', 180, 760, 260, 'g', -.1); word(9.5 * B, '0', 1180, 200, 230, 'g', -.05);
  const late = [['yarın', 380, 350, 130, 'w'], ['72', 1560, 620, 170, 'r'], ['annem', 1430, 900, 120, 'o'], ['sonra', 560, 640, 120, 'w'], ['lim ε→0', 700, 950, 96, 'm'], ['SINAV', 1350, 330, 150, 'r'], ['5 dk', 250, 620, 130, 'b'], ['61', 960, 130, 170, 'r'], ['geliyo musun?', 1450, 760, 84, 'p'], ['pazartesi', 430, 200, 100, 'y'], ['yarın', 1640, 440, 140, 'w'], ['annem', 420, 800, 130, 'o'], ['sonra', 1200, 960, 130, 'w'], ['sonra', 1450, 210, 120, 'w'], ['annem', 640, 420, 110, 'o'], ['yarın', 900, 940, 130, 'w']];
  // once the board is mostly white the words land straight on it, in colour, and are buried again at once
  late.forEach(([s, x, y, h, c], i) => word(9.5 * B + i * (i < 6 ? .11 : .062), s, x, y, h, i < 6 ? c : c === 'w' ? 'r' : c, (hash(i, 77) - .5) * .5, { life: 1.6, ...(i < 6 ? {} : { bw: 0 }) }));

  for (const f of FILL) f.Q = Array.from({ length: 41 }, (_, j) => [lerp(f.P[0][0], f.P[1][0], j / 40), lerp(f.P[0][1], f.P[1][1], j / 40) + 9 * noise(j * .8, f.s)]);
  const ORDER = [...LINES.map((L, i) => ({ t: L.b, L, i })), ...IT.map(q => ({ t: q.t, q })), ...FILL.map(f => ({ t: f.t, f }))].sort((a, b) => a.t - b.t);
  const jolt = t => { let k = 0; for (const q of IT) { const a = t - q.t; if (a >= 0 && a < .3) k = Math.max(k, (1 - a / .3) ** 2); } return t < STOP ? k : 0; };

  /** the storm. Exported: home.js uses it for the leftovers around the door */
  function storm(g, t, o = {}) {
    for (const e of ORDER) {
      if (e.t > t) break;
      if (e.L) { if (t >= STOP && e.i < 22) continue; if (!(o.skip && e.i % o.skip)) lineAt(g, e.L, e.i, t); continue; }
      if (e.f) { if (!o.noFill) ribbon(g, e.f.Q, e.f.w, 'w', .92, E.out(map(t, e.t, e.t + .22)), 1.6, e.f.s); continue; }
      const q = e.q, age = Math.min(t, STOP) - q.t; if (age > q.life) continue;
      const k = E.out(map(age, 0, .13)), sc = q.s * lerp(2.3, 1, k), sh = (1.5 + 5 * map(t, 2, 7)) * (t < STOP ? 1 : 0) + 16 * (1 - map(age, .08, .4)), n = Math.floor(t * 15);
      g.at(q.x + (hash(n, q.x | 0) - .5) * sh * 2, q.y + (hash(n, q.y | 0) - .5) * sh * 2, () => {
        if (q.bw) g.shape(ell(0, 0, q.bw, q.bh, 0, 330, 9), { c: null, bga: .82, jit: 0 });    // a finger-smudge of clean board behind it, so that it can be read
        q.d(g, k, t);
      }, { s: sc, r: q.r + (1 - k) * .2 * (hash(q.x | 0, 3) - .5), a: map(age, 0, .05) * (1 - map(age, q.life - .3, q.life)) });
    }
  }

  /** the last word to land, on top of the white; it stays through the silence */
  const annem = (g, t) => { const a = t - 7.1875; if (a < 0) return; const k = E.out(map(a, 0, .13)); g.at(1420, 560, () => g.text('annem', 0, 40, { h: 118, c: 'o', al: 'c', w: 13, seed: 71 }), { s: lerp(2.2, 1, k), r: .04, a: map(a, 0, .05) }); };

  // ---------- him ----------
  const EAR = { ...P.floor, hy: 92, lf: [-34, 0], rf: [34, 0], lh: [-61, -60], rh: [61, -60], lb: -1, rb: 1 };
  const SIT = { ...P.floor, hy: 92, lf: [-36, 0], rf: [36, 0], lh: [-20, 84], rh: [20, 84], lean: 0, nod: .4 };
  const small = { eye: 0, browA: 1.1, browY: -.5, smile: -.7, nod: .75, sh: .9 };
  const KEYS = [
    [0, { ...SIT, eye: .8, browA: .5, smile: -.3, ly: .4, bag: 1 }], [.55, { ...SIT, eye: .8, browA: .5, smile: -.3, ly: .4, bag: 1 }],
    [.72, { ...SIT, turn: -.45, tilt: -.06, lx: -.9, ly: -.6, nod: -.1, eye: 1.15, browA: .8, browY: .6, smile: -.4, bag: 1 }, 'out'], [1.2, { ...SIT, turn: -.45, tilt: -.06, lx: -.9, ly: -.6, nod: -.1, eye: 1.15, browA: .8, browY: .6, smile: -.4, bag: 1 }],
    [1.36, { ...SIT, turn: .5, tilt: .07, lx: .9, ly: -.4, nod: -.1, eye: 1.25, browA: 1, browY: .8, smile: -.5, bag: 1 }, 'out'], [1.85, { ...SIT, turn: .5, tilt: .07, lx: .9, ly: -.4, eye: 1.25, browA: 1, browY: .8, smile: -.5, bag: 1 }],
    [2.0, { ...SIT, turn: -.5, tilt: -.1, lx: -.9, ly: .7, eye: 1.3, browA: 1, browY: 1, smile: -.6, open: .2, bag: 1, sh: .5 }, 'out'], [2.45, { ...SIT, turn: -.5, tilt: -.1, lx: -.9, ly: .7, eye: 1.3, browA: 1, browY: 1, smile: -.6, open: .2, bag: 1, sh: .5 }],
    [2.46, { ...SIT, lb: -1, rb: 1, turn: -.5, tilt: -.1, lx: -.9, ly: .7, eye: 1.3, browA: 1, browY: 1, smile: -.6, open: .2, bag: 1, sh: .5 }],
    [2.62, { ...SIT, lb: -1, rb: 1, turn: .4, lx: .9, ly: .5, eye: 1.4, browA: 1.1, browY: 1.1, smile: -.7, open: .4, bag: 1, sh: .8, lh: [-50, 4], rh: [50, 4] }, 'out'], [3.05, { ...SIT, lb: -1, rb: 1, eye: 1.4, browA: 1.1, browY: 1.1, smile: -.7, open: .45, bag: 1, sh: .8, lh: [-54, -6], rh: [54, -6] }],
    [3.4, { ...EAR, ...small, eye: 1, open: .3, nod: .3, bag: 1 }, 'out'], [3.8, { ...EAR, ...small, bag: 1 }, 'out'], [7.4, { ...EAR, ...small, lh: [-58, -56], rh: [58, -56], sh: 1.4, nod: 1, bag: 1 }],
    [8.6, { ...EAR, ...small, sh: .2, nod: .9, bag: 1 }], [9.05, { ...EAR, ...small, eye: .5, browY: 0, nod: .8, ly: .9, bag: 1, sh: 0 }],
    [9.3, { ...SIT, lh: [-45, 96], rh: [45, 96], lb: -1, rb: 1, eye: .55, browA: .9, smile: -.5, nod: .8, ly: 1, bag: 1 }, 'in'], [9.31, { ...SIT, lh: [-45, 97], rh: [45, 97], eye: .55, browA: .9, smile: -.5, nod: .8, ly: 1, bag: 1 }],
    [9.65, { ...SIT, lh: [-40, 72], rh: [34, 84], eye: .6, browA: .9, smile: -.45, nod: .9, ly: 1, bag: 1, sh: -.6, lean: .02 }],
  ];
  function him(g, t) {
    const p = { ...track(t, KEYS) }, j = jolt(t), br = t > 7 ? Math.sin((t - STOP) * 2.9) : Math.sin(t * 8) * .5;
    p.sh += br * .35 + j * .7; p.nod = clamp(p.nod + j * .15 + br * .03, -1, 1.1); p.hx = (hash(Math.floor(t * 15), 2) - .5) * 3 * (t < 9 ? 1 : .5) * map(t, .5, 3);
    p.lh = [p.lh[0] + (hash(Math.floor(t * 15), 5) - .5) * 2.4, p.lh[1]]; p.rh = [p.rh[0] + (hash(Math.floor(t * 15), 6) - .5) * 2.4, p.rh[1]];
    act(g, CX, CY + 158, { pose: p, energy: lerp(.2, 0, map(t, 0, 5)), s: 1.26 });
  }

  // ---------- the last line ----------
  const LAST = 'lim f(x) = 0', LX = 560, LY = 742, LH_ = 118;
  // uneven, tired progress of the hand
  const prog = t => { const K = [[10.3, 0], [10.95, .27], [11.1, .27], [11.62, .60], [11.78, .61], [12.0, .72], [12.14, .735], [SNAP, 1]]; let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; return lerp(K[i][1], K[i + 1][1], E.sine(map(t, K[i][0], K[i + 1][0]))); };
  function tipOf(p) {      // where the pen is on the line, from the same font data Pen.text uses
    const k = LH_ / 100, parts = []; let cx = 0, tot = 0;
    [...LAST].forEach((ch, i) => { const f = CHALK.FONT[ch], dy = noise(i * .9, 77) * 2.6 * k; for (const st of f.s) { const Q = st.map(([a, b]) => [cx + (a + b * .1) * k, dy - b * k]); let L = 0; for (let j = 1; j < Q.length; j++) L += Math.hypot(Q[j][0] - Q[j - 1][0], Q[j][1] - Q[j - 1][1]); parts.push([Q, L]); tot += L + 12 * k; } cx += f.w * k; });
    let d = p * tot, last = parts[0][0][0];
    for (let n = 0; n < parts.length; n++) { const [Q, L] = parts[n]; if (d <= L) { for (let j = 1; j < Q.length; j++) { const s = Math.hypot(Q[j][0] - Q[j - 1][0], Q[j][1] - Q[j - 1][1]); if (d <= s) return [lerp(Q[j - 1][0], Q[j][0], d / (s || 1)), lerp(Q[j - 1][1], Q[j][1], d / (s || 1))]; d -= s; } return Q[Q.length - 1]; } d -= L; last = Q[Q.length - 1]; if (d < 12 * k) { const nx = parts[n + 1]?.[0][0] || last, u = d / (12 * k); return [lerp(last[0], nx[0], u), lerp(last[1], nx[1], u) - 14 * Math.sin(u * 3.14)]; } d -= 12 * k; }
    return last;
  }
  /** big right hand holding the chalk, origin = tip of the chalk. grip 0..1 opens after the snap */
  function hand(g, x, y, r, t, open = 0, o = {}) {
    const { S = S_, sleeve = 'g', sa = .05, L = 190, c = 'w' } = o;
    g.at(x, y, () => {
      const sk = { f: 's', fa: .66, w: 7 };
      g.tube([[1300, 960], [420, 330], [255, 208], [170, 150]], 190, { f: sleeve, fa: sa, lw: 7, seed: 401 });                    // empty sleeve
      g.tube([[232, 186], [196, 162]], 214, { lw: 7, f: sleeve, fa: sa * 1.2, seed: 402 });
      g.shape([[196, 246], [96, 214], [58, 150], [70, 92], [128, 40], [206, 44], [262, 110], [262, 200]], { ...sk, seed: 403 });          // back of the hand
      for (const [i, q] of [[0, [[150, 226], [84, 224], [38, 200], [24, 168]]], [1, [[136, 196], [74, 186], [30, 156], [26, 124]]]].entries()) g.tube(q[1], 52, { f: 's', fa: .66, lw: 7, seed: 410 + i });   // curled fingers
    }, { r });
    S.chalkStick(x, y, c, -.78 + r, L);
    g.at(x, y, () => {
      const fingers = [[[150, 78], [112, 26], [70, 6 - 24 * open], [44, -14 - 40 * open]], [[176, 150], [120, 142], [82, 92 + 20 * open], [66, 52 + 34 * open]]];
      // the fingers close over the real chalk: cut them out of the object layer first
      const o = g.ob; o.save(); o.globalCompositeOperation = 'destination-out'; o.lineCap = o.lineJoin = 'round'; o.lineWidth = 50;
      for (const f of fingers) { const Q = CHALK.curve(f); o.beginPath(); Q.forEach((p, i) => i ? o.lineTo(...p) : o.moveTo(...p)); o.stroke(); } o.restore();
      fingers.forEach((f, i) => g.tube(f, 54, { f: 's', fa: .7, lw: 7, seed: 420 + i }));
      g.stroke([[150, 60], [166, 74], [172, 92]], { w: 5, a: .6, smooth: true, seed: 424 }); g.arc(47, -10 - 40 * open, 11, 12, 190, 330, { w: 4, a: .7, seed: 425 });
    }, { r });
  }
  let S_;
  function sheet(g, t) {
    const n = Math.floor(t * 20), tr = map(t, 10, 12.4), tx = (hash(n, 1) - .5) * (4 + 7 * tr), ty = (hash(n, 2) - .5) * (4 + 7 * tr), p = prog(t);
    g.at(960, 560, () => {
      g.shape([[-620, -640], [640, -660], [690, 700], [-660, 700]], { smooth: false, f: 'w', fa: .13, w: 7, seed: 430 });
      g.text('FİNAL', 0, -270, { h: 150, al: 'c', w: 15, seed: 431 }); g.line(-230, -232, 236, -236, { w: 6, a: .8, seed: 432 });
      // what he already wrote: his hand gets worse line by line
      g.text("f'(x) = lim", -400, -130, { h: 60, a: .55, seed: 433 }); g.text('∑ 1/n² < ∞', 70, -126, { h: 60, a: .55, seed: 434, jit: 1.5 }); g.text('∫ f dx = F(b) - F(a)', -400, -20, { h: 64, a: .6, seed: 435, jit: 2.4, r: .015 });
      for (let i = 0; i < 6; i++) g.line(-540, 8 + i * 92 - 100, 560, 4 + i * 92 - 100, { c: 'b', w: 2.4, a: .22, seed: 440 + i });
    }, { r: -.03 });
    const tip = tipOf(p); g.text(LAST, LX, LY, { h: LH_, p, jit: 3.2, w: 11 });
    const lift = t < 10.3 ? 60 * (1 - ease(t, 10, 10.3)) : 0;
    if (t < SNAP) { hand(g, LX + tip[0] + tx + lift, LY + tip[1] + ty - lift, noise(t * 2, 8) * .03 + (hash(n, 3) - .5) * .02 * (1 + tr), t); S_.dust(LX + tip[0], LY + tip[1] + 10, 10, 18, 4); }
    else {                                                                                     // the snap: a handful of frames, nothing more
      const u = (t - SNAP) / .13, x = LX + tip[0], y = LY + tip[1];
      hand(g, x + 34 * u + 8, y + 30 * u, .09 * u, t, u); g.wipe([[x - 40, y - 60], [x + 210, y - 230], [x + 250, y - 190], [x + 10, y]], 0);
      S_.chalkStick(x - 26 - 90 * u, y - 24 + 60 * u, 'w', .5 + 2.2 * u, 66);
      for (let i = 0; i < 16; i++) { const a = -2.9 + 2.8 * hash(i, 90), d = (30 + 190 * hash(i, 91)) * E.out(u); g.line(x + Math.cos(a) * d, y + Math.sin(a) * d, x + Math.cos(a) * (d + 26 * (1 - u) + 5), y + Math.sin(a) * (d + 26 * (1 - u) + 5), { w: 6, seed: 450 + i }); }
      g.stroke([[x, y], [x + 34, y + 40], [x + 78, y + 52]], { w: 13, p: u, seed: 449 });
    }
  }

  CHALK.film.scenes.burnout = {
    ghostAt: 4.7,
    look(t, S) {
      if (t >= BLACK && t < 13.2) return { fade: 0 };
      if (t >= 13.2) return { amb: [.03, .032, .035], ghost: 0, dust: 0, drift: 0, vig: .8, cam: { x: 960, y: 540, z: 1 } };
      if (t >= CUT) { const c = S.cams(t, [[CUT, { x: 930, y: 560, z: 1.04, r: -.02 }], [SNAP, { x: 1010, y: 690, z: 1.42, r: .012 }]], 'sine'); return { cam: c, amb: [.15, .16, .18], ghost: .25, dust: .4, vig: .9, sat: .8, drift: 1.5 }; }
      const j = jolt(t), n = Math.floor(t * 30), sh = t < STOP ? j * 13 + 3 * map(t, 3, 7) : 0;
      const c = S.cams(t, [[0, { x: 960, y: 572, z: 1.6 }], [.6, { x: 960, y: 572, z: 1.5 }], [.86, { x: 940, y: 560, z: 1.13 }], [1.24, { x: 940, y: 560, z: 1.11 }], [1.46, { x: 960, y: 560, z: 1.0 }], [STOP, { x: 960, y: 566, z: 1.13, r: 0 }], [8.45, { x: 960, y: 566, z: 1.19 }], [9.5, { x: 960, y: 632, z: 1.9 }], [CUT, { x: 960, y: 640, z: 1.96 }]], t < STOP ? 'sine' : 'io');
      c.x += (hash(n, 11) - .5) * sh; c.y += (hash(n, 12) - .5) * sh; c.r = (noise(t * 1.3, 14) * .02 + (hash(n, 13) - .5) * .006 * j) * map(t, 1, 5) * (1 - map(t, STOP - .1, STOP + .1)); c.z *= 1 + .018 * j;
      const w = ease(t, 4, 7.4, 'in'), dk = ease(t, 8.5, 9.4), op = ease(t, .5, 1.5, 'sine'), a = lerp(lerp(lerp(.42, .6, op), .84, w), .16, dk);
      return { cam: c, amb: [a, a * 1.02, a * 1.05], vig: lerp(lerp(lerp(.85, .7, op), .35, w), .9, dk), sat: lerp(lerp(.6, 1, op), .8, w), ghost: lerp(.7, .3, dk), dust: .5, drift: t > STOP ? .3 : 1 };
    },
    draw(g, t, S) {
      S_ = S;
      if (t >= BLACK) { if (t > 13.2) { g.text('bitti.', 960, 566, { h: 54, al: 'c', p: map(t, 13.2, 13.4), w: 5 }); g.glow(960, 545, 300, 'w', .34 * ease(t, 13.15, 13.4)); } return; }
      if (t >= CUT) { sheet(g, t); g.glow(1010, 700, 640, [215, 225, 255], .5); g.glow(1100, 760, 300, [225, 232, 255], .22); return; }
      storm(g, t);
      const gr = map(t, 6.7, 7.45); if (gr > 0 && !S.noErase) g.wipe(rect(-300, -300, 2520, 1700), .24 * gr);      // let the grain of the board come through the white
      if (!S.noErase) annem(g, t);
      const H = hole(t), Q = ell(CX, CY, H * 1.06, H, 0, 345, 22).map(([x, y], i) => { const k = 1 + .09 * noise(i * 1.3, 21) + .05 * noise(i * 2.9 + Math.floor(t * 8) * (t < STOP ? 1 : 0), 22); return [CX + (x - CX) * k, CY + (y - CY) * k]; });
      if (S.noErase) g.shape(Q, { c: null, bga: 1 });
      else {
        g.shape(Q, { c: null, bga: ease(t, 2.4, 4.5) });
        // the sheet waits for him in the dark
        const s = ease(t, 8.95, 9.4, 'sine'); if (s > 0) { g.glow(CX, CY + 40, 340, [215, 225, 255], .5 * s); }
        him(g, t);
        if (s > 0) g.at(CX + 4, CY + 188, () => {
          g.shape([[-104, 0], [100, -3], [142, 92], [-146, 96]], { smooth: false, f: 'w', fa: .2, w: 4, seed: 460 }); g.at(0, 32, () => g.text('FİNAL', 0, 0, { h: 34, al: 'c', w: 4, seed: 461 }), { sy: .75 });
          for (let i = 0; i < 3; i++) g.line(-100 - i * 9, 50 + i * 14, [72, 30, -40][i], 49 + i * 14, { w: 2.6, a: .6, seed: 462 + i });
        }, { a: s });
      }
    },
  };
  CHALK.burnStorm = storm; CHALK.chalkHand = hand;
})();
