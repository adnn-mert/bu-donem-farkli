// again (0-37.5): the clean board, the same morning, the same plan. Exactly one thing is different. Then the ring closes anyway, and becomes Claude, who sighs.
(() => {
  const { act, P, F, POSE, CAST, props: X, E, ease, map, lerp, clamp, noise, hash, blend, track, gait, mix, ell, rect, curve, Pen } = CHALK;
  const B = .625, PX = 90, PY = 336, MX = 1530, MY = 1018, MS = 1.86;            // same places as in `plan`
  const RING = 8.75, WIRE = 10, TICK = 13.125, DESK = 16.25, BUZZ = 18.75, FACE = 19.375, REPLY = 22.5, GONE = 25, SHUT = 27.5, LOOP = 28.125, CLOSE = 31.25, TURN = 31.875, SUN = 33.125, SIGH = 35.1, END = 37.5, WARM = [255, 190, 110];
  const T0 = 13.85, T1 = 15.0;                                                    // the tick is drawn between these
  const fine = (g, k) => { const f = Object.create(g); f.stroke = (Q, o = {}) => g.stroke(Q, { ...o, w: (o.w ?? 5) * k }); return f; };
  const blink = t => { const k = (t * .37 + .55) % 1; return k > .955 ? Math.abs(k - .9775) / .0225 : 1; };
  // grid fast, first block slowly under our eyes, the other 21 in a rush
  const planP = t => t < 4.3 ? .37 * E.sine(map(t, 3.1, 4.3)) : t < 5.6 ? .37 + .0272 * map(t, 4.35, 5.45) : .3973 + .6027 * E.io(map(t, 5.6, 7.35)) * .999 + .001 * map(t, 7.3, 7.4);
  const CAMS = [[0, { x: 505, y: 205, z: 2.1, r: -.012 }], [1.5, { x: 520, y: 215, z: 1.95 }], [2.95, { x: 640, y: 235, z: 1.55, r: 0 }], [4.35, { x: 300, y: 452, z: 3.5 }], [5.5, { x: 292, y: 456, z: 3.7 }], [7.1, { x: 960, y: 548, z: 1 }], [RING, { x: 965, y: 548, z: 1.02 }], [9.5, { x: 1470, y: 560, z: 1.75, r: .008 }], [WIRE, { x: 1480, y: 555, z: 1.82, r: .01 }]];

  const ruler = (g, x, y, L, r, a = 1) => g.at(x, y, () => { g.rect(0, 0, L, 34, { f: 'y', fa: .4, c: 'y', w: 4, seed: 40 }); for (let i = 1; i < L / 22; i++) g.line(i * 22, 0, i * 22, i % 5 ? 10 : 18, { w: 3, c: 'w', a: .9, seed: 41 }); }, { r, a });

  function shotPlan(g, t, S) {
    if (t < .5) { const k = ease(t, 0, .46, 'io'); S.chalkStick(lerp(520, 100, k), lerp(-160, 74 + 8 * noise(t * 6), k), 'w', lerp(-.4, -.95, k)); }
    if (t > .45 && t < .9) S.dust(100, 80, 14, 22, 4);
    g.text('şubat.', PX, 118, { h: 74, p: map(t, .5, 1.3), stick: true, seed: 5 });
    g.text('bu dönem', PX, 262, { h: 124, w: 10, p: map(t, 1.5, 2.1), stick: true, seed: 9 });
    const w1 = Pen.measure('bu dönem ', 124), w2 = Pen.measure('ÇOK ', 124);
    if (t > 2.1) g.text('ÇOK', PX + w1, 262, { h: 124, w: 14, c: 'y', p: map(t, 2.1, 2.45), stick: true, seed: 12 });
    if (t > 2.45) g.text('farklı.', PX + w1 + w2, 262, { h: 124, w: 10, p: map(t, 2.45, 2.85), stick: true, seed: 14 });
    for (let i = 0; i < 2; i++) if (t > 2.86 + i * .12) g.stroke([[PX + w1 - 6, 292 + i * 15], [PX + w1 + 100, 286 + i * 15], [PX + w1 + w2 - 34, 290 + i * 15]], { c: 'y', w: 8, smooth: true, p: ease(t, 2.86 + i * .12, 2.99 + i * .12, 'out'), seed: 21 + i });
    const p = planP(t); if (p > 0) X.plan(g, PX, PY, p, { first: 'annemi ara', stick: t < 7.35 });
    // the ruler: this time even the lines are measured
    const cw = (1080 - 84) / 7, gp = p / .37 * .37;
    if (t > 3.05 && t < 4.4) { const v = map(gp, .08, .17), h = map(gp, .17, .24), out = ease(t, 4.2, 4.4, 'in'); if (gp < .17) ruler(g, PX + 84 + v * 7 * cw - 6, PY - 30, 720, 1.5708, map(t, 3.05, 3.2)); else ruler(g, PX - 30, PY + 62 + h * 5 * 115 + 6 + out * 420, 1150, 0, 1 - out); }
    // gold stars, one per day, stuck on with a thumb
    for (let i = 0; i < 7; i++) { const q = t - (7.35 + i * .07); if (q > 0) { const k = E.back(map(q, 0, .22)), x = PX + 84 + (i + .5) * cw + 48, y = PY + 22; g.shape(Array.from({ length: 10 }, (_, j) => { const a = -1.571 + j * .6283, r = (j % 2 ? 6.5 : 15) * k; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }), { smooth: false, f: 'y', fa: .9, c: 'y', w: 2.6, seed: 50 + i }); } }
    if (t > 7.3 && t < 9.4) [[PX + 1096, PY - 14, 62, 0], [PX - 22, PY + 648, 44, .1], [1290, 420, 50, .18], [1806, 330, 56, .25], [1240, 180, 42, .32], [1420, 250, 30, .4]].forEach(([x, y, r, d], i) => X.star(g, x, y, r * E.back(map(t - 7.3, d, d + .3)) * (1 - map(t, 8.7, 9.2)) * (.8 + .2 * Math.sin(t * 7 + i * 2))));

    if (t > 5.2) {
      ruler(g, 1768, 640, 372, 1.5708 - .13);                                      // done measuring, it leans on the wall
      const br = Math.sin(t * 2.6), proud = { ...P.proud, hy: 2 + 2 * br, turn: -.4, lx: -.6, ly: .1, smile: 1, browY: .8, blush: .4, sh: .7 + .1 * br };
      const lift = { ...proud, rh: [72, -82], rb: 1, lh: [-56, 72], happy: 1, open: .6, hy: -14, lean: -.05 };
      const hear = { ...proud, rh: [44, 84], turn: .1, lx: .5, ly: .9, nod: .3, smile: .3, browY: 1, eye: 1.15, sh: .3, lh: [-54, 76] };
      const see = { rh: [58, 10], rb: 1, lh: [-54, 78], lb: 1, turn: .4, lx: .75, ly: .15, nod: .15, smile: .15, browY: .6, browA: .25, eye: 1.05, hy: 3 };
      const soft = { ...see, smile: .75, browA: .5, browY: .5, eye: .9, tilt: .07 };
      const ear = { ...soft, rh: [66, -46], rb: 1, turn: .1, lx: 0, ly: -.1, nod: -.1, tilt: .16, smile: .8 };
      const pose = track(t, [[5.2, proud], [7.2, proud], [7.34, { ...proud, hy: 18, sh: -.2 }], [7.6, lift, 'out'], [8.1, lift], [8.5, proud, 'back'], [RING, proud], [8.87, hear, 'out'], [8.98, hear], [9.2, see, 'back'], [9.42, see], [9.62, soft], [9.7, soft], [9.95, ear, 'back']]);
      if (!pose.happy) pose.eye *= blink(t);
      const phone = t > 9.0, rg = Math.max(0, Math.sin((t - RING) * 40)) * (t < 9.72 ? 1 : 0);
      if (t > RING && t < 9.05) g.glow(MX + 70, MY - 250, 220, 'o', .5);
      const J = act(g, MX, MY, { s: MS, pose, energy: 1, onR: phone ? q => q.at(4, -24, () => { q.shape(X.rrect(-17, -32, 34, 64, 7), { smooth: false, f: 'b', fa: .95, w: 4, seed: 60 }); q.glow(0, 0, 130, 'b', .6); }, { r: .1 + .12 * rg - (t > 9.7 ? .1 : 0) }) : null });
      const k = ease(t, 9.02, 9.24, 'back') * (1 - ease(t, 9.72, 9.82, 'in')); if (k > 0) X.bubble(g, J.rh[0] + 6, J.rh[1] - 96, 'annem', { h: 48, c: 'o', f: 'o', fa: .18, side: -1, k, seed: 62 });
      if (t > RING && t < 9.72) for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { const [x, y] = t > 9 ? [J.rh[0] + 8, J.rh[1] - 44] : [MX + 62, MY - 240]; g.arc(x, y, 62 + i * 22, 66 + i * 22, d > 0 ? -30 : 150, d > 0 ? 30 : 210, { w: 5, c: 'o', a: .3 + .6 * rg, seed: 64 + i }); }
    }
  }

  // ---------- the line between them, straight this time ----------
  function shotCall(g, t, S) {
    const u = t - WIRE, bye = ease(t, 12.55, 12.9), my = Math.max(0, Math.sin(u * 11)) * (Math.sin(u * 2.4) > -.3 ? 1 : 0), hers = Math.max(0, Math.sin(u * 9 + 1)) * (Math.sin(u * 2.4) < .2 ? 1 : 0);
    const mp = track(t, [[WIRE, { turn: .5, lx: .6, ly: -.2, smile: .2, browY: .6, browA: .5, rh: [56, -44], rb: 1, tilt: .1 }], [10.35, { turn: .5, lx: .6, ly: -.2, smile: .3, browY: .8, browA: .5, rh: [56, -44], rb: 1, tilt: .1 }], [10.65, { turn: .4, lx: .5, ly: 0, smile: 1, browY: 1.1, browA: .3, eye: 1.2, blush: .5, rh: [56, -44], rb: 1, tilt: .06, sh: .8, lh: [-10, 62] }, 'back'], [11.2, { turn: .45, smile: 1, happy: 1, browY: .8, blush: .7, rh: [56, -44], rb: 1, tilt: .14, lh: [-24, -34], lb: -1 }], [12.6, { turn: .45, smile: 1, happy: 1, browY: .8, blush: .7, rh: [56, -44], rb: 1, tilt: .1 + .05, lh: [-24, -34], lb: -1 }]]); mp.open = .35 * hers; mp.phoneR = -.25;
    const lit = .75 + .25 * ease(t, 10.3, 10.9);
    g.glow(340, 720, 620, WARM, .30);
    const J = CHALK.momHome ? CHALK.momHome(g, 358, 930, { s: .92, t, light: lit, steam: 1, phone: 'hand', on: .6, momPose: mp }) : (act(g, 300, 930, { who: 'mom', s: .9, pose: mp }), { wire: [674, 611] });
    const say = { turn: -.35, lx: -.5, ly: -.05, nod: -.05, tilt: .15 + .02 * Math.sin(u * 3), rh: [66, -46], rb: 1, lh: [-48, 80], lb: 1, smile: .85, browY: .5 + .2 * my, browA: .25, blush: .5, open: .3 * my, eye: blink(t), hy: 3 + 1.5 * Math.sin(u * 2.4) };
    const laugh = { ...say, happy: 1, open: .45, nod: -.2, sh: .6 + .4 * Math.sin(u * 16) }, low = { ...say, rh: [54, 46], rb: 1, open: 0, tilt: .03, turn: -.1, lx: -.2, ly: .5, nod: .25, smile: .7, happy: 0 };
    const pose = track(t, [[WIRE, say], [11.4, say], [11.55, laugh, 'out'], [12.1, laugh], [12.4, say], [12.55, say], [12.9, low], [13.2, low]]); if (t < 11.4) pose.open = say.open;
    const me = act(g, 1580, 1000, { s: 1.62, pose, a: 0 });          // only to know where his hand is
    // straight, bright, humming
    const A = J.wire, Z = [me.rh[0] + 16, me.rh[1] - 22], N = 60, Q = Array.from({ length: N + 1 }, (_, i) => { const k = i / N; return [lerp(A[0], Z[0], k), lerp(A[1], Z[1], k) + 1.5 * Math.sin(k * 40 - t * 30) * Math.sin(k * 3.14) + 44 * 4 * k * (1 - k) * (.12 + .8 * (1 - E.elastic(map(t, WIRE, 10.9))) + .9 * bye)]; });
    g.stroke(Q, { raw: true, w: 13, c: WARM, a: .28 * (1 - bye * .6), seed: 70 }); g.stroke(Q, { raw: true, w: 7.5, c: mix('w', 'y', .35), seed: 71 });
    for (let i = 0; i < 6; i++) { const mine = i % 2, k = ((u * .85 + i / 6) % 1), v = mine ? 1 - k : k, q = Q[Math.round(v * N)], on = Math.sin(k * 3.14) * (1 - bye); g.glow(q[0], q[1], 80, WARM, .55 * on); g.shape(ell(q[0], q[1], 7), { bg: false, f: 'w', fa: .95 * on, c: null, seed: 72 }); }
    for (let i = 0; i < 5; i++) g.glow(lerp(A[0], Z[0], (i + .5) / 5), lerp(A[1], Z[1], .5), 210, WARM, .13 * (1 - bye));
    act(g, 1580, 1000, { s: 1.62, pose, energy: 1, onR: q => q.at(lerp(-6, 4, bye), lerp(-6, -22, bye), () => { q.shape(X.rrect(-15, -29, 30, 58, 6), { smooth: false, f: 'b', fa: .8 * (1 - .6 * bye), w: 4, seed: 60 }); q.glow(0, 0, 90, 'b', .35 * (1 - bye)); }, { r: lerp(-.16, .1, bye) }) });
    g.text('efendim annem', 1010, 372, { h: 104, al: 'c', w: 10, p: map(t, 10.06, 10.75), seed: 75 });
    g.glow(1600, 640, 520, WARM, .22);
  }

  // ---------- the first tick of the film ----------
  const ZS = 6.4, OX = 960 - ZS * (84 + (996 / 7) / 2), OY = 560 - ZS * 124;            // block 0 fills the frame
  const cw0 = 996 / 7, bz = 24, bx0 = 84 + 7 + (cw0 - 14) / 2 - 12, by0 = 62 + 9 + (578 / 5 - 18) - 40;
  const K3 = [[.18, .5], [.42, .82], [1.15, -.28]].map(([a, b]) => [OX + ZS * (bx0 + a * bz), OY + ZS * (by0 + b * bz)]);
  const L1 = Math.hypot(K3[1][0] - K3[0][0], K3[1][1] - K3[0][1]), L2 = Math.hypot(K3[2][0] - K3[1][0], K3[2][1] - K3[1][1]), KC = L1 / (L1 + L2);
  const tickP = t => t < 14.25 ? KC * E.sine(map(t, T0, 14.2)) : KC + (1 - KC) * E.io(map(t, 14.3, T1));
  function shotTick(g, t, S) {
    const k = tickP(t), done = t - T1, sh = done > 0 ? Math.exp(-done * 1.1) : 0;
    if (done > 0) { g.glow(K3[1][0] + 30, K3[1][1] - 40, 760, WARM, .75 * ease(done, 0, .35, 'out') * (.55 + .45 * sh)); g.glow(K3[1][0] + 30, K3[1][1] - 40, 300, [160, 255, 200], .55 * ease(done, 0, .2, 'out')); }
    if (done > 0) {
      const c = [K3[1][0] + 34, K3[1][1] - 34], o = E.out(map(done, 0, .5));
      for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + .2 + done * .10, r0 = 150 + 70 * o, r1 = r0 + (70 + 60 * hash(i, 7)) * o * (.8 + .2 * Math.sin(t * 6 + i)); g.line(c[0] + Math.cos(a) * r0, c[1] + Math.sin(a) * r0, c[0] + Math.cos(a) * r1, c[1] + Math.sin(a) * r1, { c: 'y', w: 11, a: .9, taper: .8, seed: 80 + i }); }
      }
    X.plan(g, OX, OY, 1, { s: ZS, first: 'annemi ara', tick: { 0: k } });
    if (done > 0) {
      for (const [x, y, r, d] of [[560, 250, 70, .12], [1400, 330, 90, .05], [1330, 860, 56, .22], [640, 880, 64, .3]]) X.star(g, x, y, r * E.back(map(done, d, d + .3)) * (.85 + .15 * Math.sin(t * 6 + x)), { w: 8 });
      g.stroke(K3, { c: mix('m', 'w', .45), w: 12, p: 1, a: .7 * sh, seed: 79 });
    }
    // his hand: the same grip as in the last line of the exam, but steady, and the sleeve is full
    const e = E.out(map(t, 13.2, 13.75)), lv = ease(t, 15.12, 15.55, 'in'), d = k * (L1 + L2), tip = t < T0 ? K3[0] : d < L1 ? [lerp(K3[0][0], K3[1][0], d / L1), lerp(K3[0][1], K3[1][1], d / L1)] : [lerp(K3[1][0], K3[2][0], (d - L1) / L2), lerp(K3[1][1], K3[2][1], (d - L1) / L2)];
    const hx = tip[0] + 560 * (1 - e) + 900 * lv, hy = tip[1] + 460 * (1 - e) + 640 * lv - 24 * Math.sin(map(t, 13.7, T0) * 3.14) + (t < T0 ? noise(t * 1.4) * 5 : 0);
    if (lv < 1 && CHALK.chalkHand) { CHALK.chalkHand(g, hx, hy, noise(t * .8, 3) * .03, t, 0, { S, sleeve: 'y', sa: .62, c: 'm', L: 200 }); if (k > 0 && k < 1) S.dust(tip[0], tip[1] + 10, 18, 26, 4); }
  }

  // ---------- at the desk ----------
  function phoneOnDesk(g, x, y, t, s = 1) {
    const on = map(t, BUZZ, BUZZ + .04), bz = Math.max(0, Math.sin((t - BUZZ) * 46)) * (t > BUZZ && t < BUZZ + .5 ? 1 : 0) + Math.max(0, Math.sin((t - 20.3) * 46)) * (t > 20.3 && t < 20.55 ? .5 : 0);
    g.at(x + (hash(Math.floor(t * 30), 3) - .5) * 9 * bz, y, () => { g.shape(X.rrect(-27, -100, 54, 100, 9), { smooth: false, f: 'b', fa: .12 + .83 * on, w: 5, seed: 90 }); g.line(-8, -92, 8, -92, { w: 3, seed: 91 }); if (on) { g.glow(0, -50, 330, 'b', .8); g.line(-14, -60, 14, -60, { w: 5, c: 'p', seed: 92 }); g.line(-14, -48, 6, -48, { w: 5, c: 'p', seed: 93 }); } }, { r: .10 + .1 * bz, s });
  }
  function shotDesk(g, t, S) {
    const u = t - DESK, br = Math.sin(t * 2.1), op = E.back(map(t, 16.75, 17.15)), inh = ease(t, 17.95, 18.5, 'sine') * (1 - ease(t, 18.5, 18.74, 'sine')), froze = t >= BUZZ;
    // the plan hangs behind him, its one tick alive
    const PS = .80, qx = 96, qy = 126; g.at(0, 0, () => X.plan(g, qx, qy, 1, { s: PS, first: 'annemi ara', tick: { 0: 1 } }), { a: .8 }); const kx = qx + PS * (bx0 + 14), ky = qy + PS * (by0 + 12);
    g.stroke([[kx - 11, ky], [kx - 2, ky + 10], [kx + 21, ky - 20]], { c: 'm', w: 8, seed: 95 }); g.glow(kx, ky, 170, [150, 255, 200], .5 + .08 * br);
    // chair, him
    const cx = 960, cy = 1090, s = 2.02;
    const sit = { ...P.sit, hy: 48, nod: .5, ly: .9, lx: 0, smile: .35, browA: -.25, browY: .1, lh: [-44, 74], rh: [46, 76], lb: 1, rb: -1, sh: .1 * br };
    const reach = { ...sit, rh: [86, 70], rb: -1, turn: .35, lx: .7, ly: .8, nod: .3 }, hold = { ...sit, rh: [40, 60], browA: -.5 }, breath = { ...hold, eye: 0, nod: -.25, sh: 1.5, smile: .3, browY: .6, browA: 0, lean: -.02, rh: [44, 52] }, down = { ...hold, rh: [32, 76], browA: -.7, browY: -.1, nod: .55, smile: .2 };
    const caught = { ...down, eye: 1.3, browY: 1, browA: .1, smile: 0, nod: .42, lx: 0, ly: .7, sh: .7 }, side = { ...caught, lx: .95, ly: .45, browY: .9 };
    let pose = track(t, [[DESK, { ...sit, hy: 26, lean: .05 }], [16.6, sit, 'back'], [16.72, { ...sit, lh: [-70, 66], rh: [-20, 74], rb: -1 }], [17.05, { ...sit, lh: [-74, 70], rh: [66, 72] }, 'out'], [17.2, sit], [17.42, reach], [17.52, reach], [17.8, hold, 'back'], [17.95, hold], [18.45, breath, 'sine'], [18.74, down], [BUZZ, down], [18.84, caught, 'out'], [19.0, caught], [19.1, side, 'out'], [FACE, side]]);
    if (!froze && pose.eye > .5) pose.eye *= blink(t);
    act(g, cx, cy, { s, pose, energy: 1, onR: t > 17.46 ? q => q.at(0, 0, () => { q.line(-9, 21, 15, -34, { w: 7, c: 'b', seed: 96 }); q.line(-9, 21, -13, 29, { w: 4, seed: 97 }); }) : null });
    X.desk(g, 985, 874, { w: 1180, h: 300 });
    if (op > 0) X.book(g, cx - 6, 876, { w: 330 * clamp(op, .02, 1.1), h: 66 }); if (t < 16.95) g.at(cx - 6, 876, () => g.rect(-84 * (1 - op), -24, 168 * (1 - op) + 1, 24, { f: 'b', fa: .5, w: 5, seed: 98 }));
    if (t < 17.46) g.line(1168, 868, 1236, 862, { w: 7, c: 'b', seed: 96 });
    X.mug(g, 640, 874, { t, s: 1.15, c: 'o' }); X.stack(g, 1440, 874, 4, { w: 180, seed: 866 }); phoneOnDesk(g, 1316, 874, t, 1.08);
    const k = ease(t, BUZZ + .1, BUZZ + .34, 'back'); if (k > 0) X.bubble(g, 1322, 752, 'geliyo musun?', { h: 66, c: 'p', f: 'p', fa: .2, side: -1, k, seed: 99 });
  }

  // ---------- his face ----------
  // Same head as the rig's, but built for an extreme close-up: lids, irises, each brow and each corner of the mouth on its own.
  function bigFace(g0, x, y, s, q) {
    const g = fine(g0, .52), W = 55, tx = q.turn * 17, ty = q.nod * 11, hc = 'h', H2 = mix('h', 'w', .25), DK = CAST.me.browC || [84, 52, 34];
    g.at(x, y, () => {
      for (const d of [-1, 1]) { g.shape(ell(d * (W - 1) - tx * .25, 8 + ty * .3, 10, 14), { f: 's', fa: .64, w: 4.4, seed: 703 + d }); g.arc(d * (W + 1) - tx * .25, 8 + ty * .3, 5, 8, d > 0 ? -80 : 100, d > 0 ? 80 : 260, { w: 3, a: .6, seed: 705 + d }); }
      g.shape([[-W, -8], [-W + 5, -38], [-26, -W + 2], [26, -W + 2], [W - 5, -38], [W, -8], [W - 5, 26], [28, 51], [tx * .3, 58], [-28, 51], [-W + 5, 26]], { f: 's', fa: .70, w: 4.8, seed: 710 });
      const fx = tx, fy = 4 + ty, sq = 1 - Math.abs(q.turn) * .18;
      for (const d of [-1, 1]) {
        const ex = fx + d * 21 * sq, ey = fy - 4, rx = 11, ry = 13.4, o = d < 0 ? q.eyeL : q.eyeR, ly0 = ey - ry * lerp(-.62, 1, clamp(o)), lo = ey + ry * lerp(1, .74, clamp(q.cheek));
        if (o > .06) {
          const E1 = ell(ex, ey, rx * (o > 1 ? 1 + (o - 1) * .3 : 1), ry * Math.max(1, o), 0, 360, 34).map(([u, v]) => [u, clamp(v, ly0, lo)]);
          g.shape(E1, { smooth: false, f: 'w', fa: 1, c: 'w', w: 1.6, jit: .3, seed: 722 + d });
          g.clip(E1, () => { const px = ex + q.lx * 6.2 + q.turn * 1.5, py = ey + q.ly * 6.2, r = 7.3; g.shape(ell(px, py, r), { f: [122, 78, 44], fa: 1, c: null, jit: .2, seed: 726 + d }); g.shape(ell(px, py, r), { bg: false, c: [66, 40, 24], w: 1.8, jit: .2, seed: 728 + d }); g.shape(ell(px, py, 3.7 * (q.pupil ?? 1)), { f: [14, 12, 12], fa: 1, c: null, jit: .15, seed: 730 + d }); g.shape(ell(px - 2.4, py - 2.8, 1.8), { f: 'w', fa: 1, c: null, jit: .1, seed: 732 + d }); if (q.blue) g.shape(ell(px + 2.6, py + 1.6, 1.3, 2), { bg: false, f: 'b', fa: q.blue, c: null, jit: .1, seed: 734 + d }); });
          g.stroke([[ex - rx - 1.6, ly0 + 3.2 + 2 * o], [ex - rx * .5, ly0 - .4], [ex + rx * .5, ly0 - .4], [ex + rx + 1.6, ly0 + 3.2 + 2 * o]], { c: DK, w: 5, smooth: true, seed: 736 + d });
          g.arc(ex, ly0 + 2, rx * .9, 6, 215, 325, { w: 1.8, a: .32, c: DK, seed: 738 + d });
        } else g.stroke([[ex - rx - 1, ey + 1], [ex - rx * .5, ey + 5.4], [ex + rx * .5, ey + 5.4], [ex + rx + 1, ey + 1]], { c: DK, w: 5, smooth: true, seed: 736 + d });
        g.arc(ex, ey + 8, 11, 8.5, 32, 148, { w: 2, c: 'v', a: .28, seed: 740 + d });
        if (q.blush) g.shape(ell(ex + d * 9, ey + 23, 10, 6), { bg: false, f: 'p', fa: .5 * q.blush, c: null, seed: 742 + d });
      }
      g.stroke([[fx + 1, fy + 3], [fx + 6, fy + 13], [fx, fy + 15]], { w: 3.2, smooth: true, a: .9, seed: 744 });
      // mouth: a line, and the whole film sits in it
      const mx = fx, my = fy + 30, L = q.mL, R = q.mR, mw = 14.5; g.stroke([[mx - mw - Math.max(0, L) * 2, my - L * 6.5], [mx - 6, my + (L + .4 * R) * 1.6 + .8], [mx + 6, my + (R + .4 * L) * 1.6 + .8], [mx + mw + Math.max(0, R) * 3.4, my - R * 6.5]], { c: [150, 66, 58], smooth: true, w: 4.6, seed: 746 });
      if (R > .15) g.stroke([[mx + mw + 4 + R * 3, my - R * 6.5 - 4], [mx + mw + 7 + R * 3, my - R * 5], [mx + mw + 5 + R * 3, my + 2 - R * 3]], { w: 2.6, c: [150, 90, 70], a: map(R, .15, .5) * .8, smooth: true, seed: 748 });
      // hair
      const T = [], wind = q.wind || 0; for (let i = 0; i <= 9; i++) { const a = Math.PI * (.97 - .94 * i / 9), r = W + (i === 0 || i === 9 ? -1 : i % 2 ? 21 : 5) + hash(i, 4) * 6; T.push([Math.cos(a) * r + wind * (i % 2 ? 1 : .2) + (i % 2 ? 6 : 0), -Math.sin(a) * r - 5]); }
      g.shape([...T, [W - 1, -8], [fx + 37, -29 + ty], [fx + 27, -17 + ty], [fx + 12, -31 + ty], [fx - 3, -18 + ty], [fx - 17, -32 + ty], [fx - 31, -19 + ty], [-W + 9, -26], [-W + 1, -8]], { smooth: false, f: hc, fa: .84, c: hc, w: 4, seed: 750 });
      for (let i = 0; i < 9; i++) { const a = Math.PI * (.88 - .76 * i / 8), r0 = W + 13 - 5 * (i % 2), r1 = W - 13 + 5 * (i % 3); g.stroke([[Math.cos(a) * r0 + 4, -Math.sin(a) * r0 - 5], [Math.cos(a) * (r0 + r1) / 2 + 2, -Math.sin(a) * (r0 + r1) / 2 - 3], [Math.cos(a) * r1 + fx * .3, -Math.sin(a) * r1 - 1]], { c: H2, w: 2.6, a: .5, smooth: true, seed: 760 + i }); }
      for (const d of [-1, 1]) { const ex = fx + d * 21 * sq, by = fy - 28 - (d < 0 ? q.bL : q.bR) * 9, A = (q.bA || 0) * 5.5; g.stroke([[ex - 12, by + (d < 0 ? A : -A) + 1.5], [ex - 1, by - 2.6], [ex + 12, by + (d < 0 ? -A : A) + 1.5]], { c: DK, w: 8.4, smooth: true, seed: 770 + d }); }
    }, { s, r: q.tilt || 0 });
  }
  function shotFace(g, t, S) {
    const u = t - FACE, br = Math.sin(t * 2.0), y0 = 540 + br * 3;
    // behind him: on one side the ticked box, on the other the question
    g.at(0, 0, () => X.plan(g, -78, 40, 1, { s: 2.75, first: 'annemi ara', tick: { 0: 1 } }), { a: .5 }); g.glow(-78 + 2.75 * (bx0 + 12), 40 + 2.75 * (by0 + 10), 300, [150, 255, 200], .34);
    const Q = (o) => ({ turn: 0, nod: 0, tilt: 0, lx: 0, ly: 0, eyeL: 1, eyeR: 1, cheek: 0, pupil: 1, bL: 0, bR: 0, bA: 0, mL: 0, mR: 0, blush: .15, ...o });
    const A = Q({ turn: .14, nod: .3, lx: .95, ly: .45, eyeL: 1.12, eyeR: 1.12, bL: .75, bR: .75, bA: .25, mL: -.05, mR: -.05, pupil: .85 });          // the phone
    const Bk = Q({ turn: -.10, nod: .55, lx: -.45, ly: .95, eyeL: .74, eyeR: .74, bL: .1, bR: .1, bA: .75, mL: -.28, mR: -.28, pupil: .9 });            // the book
    const C = Q({ turn: .30, nod: .3, tilt: .02, lx: .9, ly: .5, eyeL: .94, eyeR: .94, bL: .55, bR: .55, bA: .5, mL: -.1, mR: -.08, pupil: 1.22 });      // the phone again, longer than he wants to
    const D = Q({ turn: 0, nod: .06, tilt: .015, lx: 0, ly: .02, eyeL: .98, eyeR: .98, bL: .35, bR: .35, bA: .45, mL: -.06, mR: -.04, pupil: 1.1 });       // us
    const Z = Q({ turn: .0, nod: .02, tilt: .055, lx: 0, ly: .02, eyeL: .92, eyeR: .88, bL: .35, bR: 1.05, bA: .2, mL: .22, mR: .85, cheek: .7, pupil: 1.18, blush: .4 });   // ...
    const Z2 = Q({ turn: .2, nod: .16, tilt: .075, lx: .85, ly: .45, eyeL: .86, eyeR: .82, bL: .55, bR: 1.15, bA: .1, mL: .45, mR: 1, cheek: .95, pupil: 1.25, blush: .6 });   // and he is already going
    const K = [[FACE, A], [19.62, A], [19.86, Bk], [20.22, Bk], [20.42, C], [20.66, C], [21.12, D], [21.25, D], [21.56, Z], [22.0, Z], [22.24, Z2], [REPLY, Z2]];
    let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const [ta, a] = K[i], [tb, b] = K[i + 1], q = {};
    // eyes lead, the head follows
    for (const k in a) { const eyes = k === 'lx' || k === 'ly', e = E.io(clamp((t - ta) / ((tb - ta) * (eyes ? .55 : 1)))); q[k] = lerp(a[k], b[k], e); }
    const bl = map(t, 20.80, 20.87) * (1 - map(t, 20.91, 21.0)), b0 = map(t, 19.68, 19.73) * (1 - map(t, 19.75, 19.82)); q.eyeL *= 1 - Math.max(bl, b0 * .8); q.eyeR *= 1 - Math.max(bl, b0 * .8);
    q.lx += noise(t * 2.2, 5) * .035; q.ly += noise(t * 2.0, 6) * .03; q.blue = .9; q.wind = noise(t * .7, 8) * 1.2;
    // shoulders
    const gf = fine(g, .52), cx = 960, s = 5.35, Y = (P, k) => P.map(([x, y]) => [cx + x * s, y0 + y * s + br * k]);
    gf.shape(Y([[-34, 66], [-40, 40], [-20, 30], [20, 30], [40, 40], [34, 66], [0, 78]], 2), { f: 'y', fa: .42, w: 20, seed: 644 }); g.shape(Y([[-9, 46], [9, 46], [10, 74], [-10, 74]], 2), { f: 's', fa: .56, w: 11, seed: 645 });
    g.shape(Y([[-64, 140], [-62, 96], [-46, 76], [-24, 66], [-8, 78], [0, 82], [8, 78], [24, 66], [46, 76], [62, 96], [64, 140]], 4), { f: 'y', fa: .62, w: 13, seed: 646 }); for (const d of [-1, 1]) g.stroke(Y([[d * 10, 78], [d * 11, 92], [d * 10.5, 120]], 4), { w: 11, smooth: true, seed: 648 + d });
    bigFace(g, cx, y0, s, q);
    // the question is still hanging in the air
    const w = 1 + .012 * Math.sin(t * 5); X.bubble(g, 1420, 520 + 4 * br, 'geliyo\nmusun?', { h: 92, c: 'p', f: 'p', fa: .2, side: -1, k: w, seed: 99 });
    g.glow(1500, 1000, 860, 'b', .52); g.glow(1290, 760, 300, 'b', .16);
  }

  // ---------- 22.5: the same three words as in `friends`, and nothing gets deleted this time ----------
  const YES = '5 dkya ordayım', TY0 = 22.82, TY1 = 24.08, SEND = 24.375, KEYS = ['qwertyuıop', 'asdfghjklş', 'zxcvbnmöç.'];
  const keyAt = ch => { const c = { ' ': 'v', '5': 't', 'i': 'ı' }[ch] || ch; for (let r = 0; r < 3; r++) { const i = KEYS[r].indexOf(c); if (i >= 0) return [i, r]; } return [5, 2]; };
  function shotReply(g, t, S) {
    const q = map(t, TY0, TY1) * YES.length, n = clamp(Math.floor(q) + (t >= TY0 ? 1 : 0), 0, YES.length), sent = t >= SEND, f = q - Math.floor(q), typing = t >= TY0 && t < TY1, s0 = E.back(map(t, SEND, SEND + .22));
    g.glow(960, 420, 980, 'b', .42); if (sent) g.glow(1150, 520, 800, 'y', .7 * Math.exp(-(t - SEND) * 2.2) + .22);
    g.shape(X.rrect(520, 44, 880, 1320, 70), { smooth: false, f: 'b', fa: .30, w: 11, seed: 300 }); g.shape(X.rrect(548, 74, 824, 1270, 52), { smooth: false, bg: false, w: 4, a: .5, seed: 301 });
    if (sent && t < SEND + .5) X.burst(g, 1010, 560, 330, 330 + 260 * map(t, SEND, SEND + .4), 16, { c: 'y', w: 7, a: 1 - map(t, SEND, SEND + .5), seed: 310 });
    // who is asking: the three of them, tiny
    [['f1', 640], ['f2', 744], ['f3', 848]].forEach(([w, x], i) => { const hop = t > SEND + .12 ? Math.abs(Math.sin((t - SEND) * 9 + i)) * 12 : 0; g.at(x, 176 - hop, () => CHALK.actorHead(g, { ...POSE, ...F.happy, open: sent ? .6 : 0, happy: sent ? 1 : 0, eye: 1, smile: .8, lx: .3, ly: .6, tilt: 0 }, CAST[w], 1), { s: .62 }); });
    g.line(566, 250, 1354, 250, { w: 5, a: .6, seed: 302 });
    X.bubble(g, 622, 452, 'geliyo musun?', { h: 70, c: 'p', f: 'p', fa: .28, side: -1, k: 1, seed: 303 });
    if (n > 0) { const cur = !sent && Math.sin(t * 14) > 0 ? '|' : ''; X.bubble(g, 1312, 640 - 14 * s0, YES.slice(0, n) + cur, { h: 70, c: sent ? 'y' : 'b', f: sent ? 'y' : 'b', fa: sent ? .34 : .2, side: 1, k: sent ? 1 + .12 * Math.sin(map(t, SEND, SEND + .25) * 3.14) : 1, seed: 304 }); }
    if (t > SEND + .28) for (let i = 0; i < 2; i++) { const x = 1262 + i * 17, y = 668; g.stroke([[x, y], [x + 8, y + 10], [x + 25, y - 12]], { c: 'b', w: 6, p: map(t, SEND + .28 + i * .06, SEND + .4 + i * .06), seed: 306 + i }); }
    // keyboard and thumbs
    const hit = typing ? keyAt(YES[clamp(Math.floor(q), 0, YES.length - 1)]) : null, kx = i => 596 + i * 78, ky = r => 742 + r * 92;
    KEYS.forEach((row, r) => [...row].forEach((c, i) => { const on = hit && hit[0] === i && hit[1] === r && f < .7; g.rect(kx(i), ky(r) + (on ? 5 : 0), 66, 76, { f: on ? 'y' : 'w', fa: on ? .7 : .07, c: on ? 'y' : 'w', w: 3.4, a: .75, seed: 320 + r * 10 + i }); g.text(c, kx(i) + 33, ky(r) + 52 + (on ? 5 : 0), { h: 40, al: 'c', w: 3.6, a: .85, seed: 360 + r * 10 + i }); }));
    const pos = [[740, 1000], [1180, 1000]]; if (hit) { const L = hit[0] < 5 ? 0 : 1, p = Math.sin(clamp(f / .8) * 3.14); pos[L] = [lerp(pos[L][0], kx(hit[0]) + 33, .35 + .65 * p), lerp(pos[L][1], ky(hit[1]) + 58, .35 + .65 * p)]; }
    if (!typing && t > TY1) { const k = ease(t, 24.16, SEND - .02, 'io') * (1 - ease(t, SEND + .05, SEND + .3)); pos[1] = [lerp(1180, 1330, k), lerp(1000, 690, k)]; }
    pos.forEach(([x, y], i) => { const d = i ? 1 : -1; g.tube([[x, y + 30], [x + d * 60, y + 190], [x + d * 190, y + 420]], 104, { f: 's', fa: .74, lw: 6, seed: 400 + i }); g.arc(x - d * 2, y + 26, 28, 32, 190, 350, { w: 5, a: .8, seed: 402 + i }); g.tube([[x + d * 176, y + 390], [x + d * 330, y + 700]], 190, { f: 'y', fa: .62, lw: 7, seed: 404 + i }); });
  }

  // ---------- 25: nobody there. A chair that still turns, a door that is still open ----------
  const COLD = [['p', 0], ['m', 1], ['v', 2]];
  function shotGone(g, t, S) {
    const u = t - GONE, shut = t >= SHUT, th = shut ? 0 : 1.05 * (1 - E.in(map(t, 26.35, SHUT))) * (.9 + .1 * Math.cos(u * 3)), gap = Math.sin(th), bt = S.beat(t, 3.2), n = Math.floor(t / B) % 3, col = COLD[n][0];
    // plan on the wall
    const PS = .80, qx = 96, qy = 126; X.plan(g, qx, qy, 1, { s: PS, first: 'annemi ara', tick: { 0: 1 }, a: .8 }); const tx = qx + PS * (bx0 + 14), ty = qy + PS * (by0 + 12); g.stroke([[tx - 11, ty], [tx - 2, ty + 10], [tx + 21, ty - 20]], { c: 'm', w: 8, seed: 95 }); g.glow(tx, ty, 170, [150, 255, 200], .5);
    // the door: hinge on the left jamb, it opens towards us
    const x0 = 1636, x1 = 1838, y0 = 392, y1 = 1100, W = x1 - x0, fx = x0 + W * Math.cos(th), up = 46 * gap, dn = 62 * gap;
    g.rect(x0 - 16, y0 - 16, W + 32, y1 - y0 + 30, { f: 'h', fa: .35, w: 6, seed: 420 }); g.wipe(rect(x0, y0, W, y1 - y0));
    if (gap > .01) {
      const G = [[fx, y0], [x1, y0], [x1, y1], [fx, y1]]; for (const [c, i] of COLD) g.shape(G, { bg: false, smooth: false, f: c, fa: .22 + (i === n ? .4 * bt + .3 : 0), c: null, seed: 422 + i });
      const m = (fx + x1) / 2, w = (x1 - fx) / W; const W2 = Math.sqrt(w); g.glow(m, 720, 560, col, (.8 + 1.1 * bt) * W2, 760); g.glow(1180, 960, 1150, col, (.34 + .6 * bt) * W2, 420); g.glow(1420, 480, 900, COLD[(n + 1) % 3][0], (.28 + .34 * bt) * W2);
      g.shape([[fx, y1], [x1, y1], [1290, 1240], [560, 1240]], { bg: false, smooth: false, f: col, fa: (.22 + .2 * bt) * W2, c: null, seed: 426 });     // light on the floor
      for (let i = 0; i < 7; i++) { const q = (u * (.35 + .2 * hash(i, 61)) + hash(i, 62)) % 1; g.at(lerp(m, m - 420 * hash(i, 63) - 60, q), 560 + 420 * q + 26 * Math.sin(q * 9 + i), () => g.rect(-8, -4, 16, 8, { bg: false, f: ['p', 'm', 'v', 'y'][i % 4], fa: .9 * Math.sin(q * 3.14) * Math.min(1, w * 1.6), c: null, seed: 427 }), { r: q * 11 + i }); }  // confetti that followed the music in
    }
    const D = [[x0, y0], [fx, y0 - up], [fx, y1 + dn], [x0, y1]]; g.shape(D, { smooth: false, f: 'h', fa: .5, w: 6.5, seed: 430 }); const P = (a, b) => [lerp(x0, fx, a), lerp(lerp(y0, y0 - up, a), lerp(y1, y1 + dn, a), b)];
    for (const [a, b] of [[.08, .46], [.54, .93]]) g.shape([P(.17, a), P(.83, a), P(.83, b), P(.17, b)], { bg: false, smooth: false, w: 4, a: .8, seed: 431 }); g.shape(ell(...P(.88, .52), 9 * Math.cos(th) + 3, 11), { f: 'y', fa: .9, c: 'y', w: 4, seed: 433 });
    if (t > SHUT && t < SHUT + .7) for (let i = 0; i < 16; i++) { const q = map(t, SHUT + .1 * hash(i, 71), SHUT + .7), x = x0 + W * hash(i, 72); g.shape(ell(x + 30 * (hash(i, 73) - .5) * q, y0 - 20 + 260 * q * q, 3 + 3 * hash(i, 74)), { bg: false, f: 'w', fa: .7 * (1 - q), c: null, seed: 440 }); }
    // the puffs he left on his way out
    if (u < 1.1) for (let i = 0; i < 4; i++) { const q = map(u, -.12 + i * .07, .75 + i * .1), x = 1130 + i * 130, r = 26 + 40 * q; if (q > 0 && q < 1) g.at(x + 26 * q, 1040 - 34 * q, () => g.shape(ell(0, 0, r, r * .72).map(([a, b], j) => [a + 7 * noise(j * .9, i), b + 7 * noise(j * .9, i + 9)]), { bg: false, w: 5, a: 1 - q, seed: 450 + i })); }
    // chair, still turning
    const ph = 13.5 * (1 - Math.exp(-1.05 * u)) + .5, cw = Math.cos(ph), sw = Math.abs(cw) * 104 + 26; g.tube([[960, 900], [960, 1050]], 20, { smooth: false, f: 'g', fa: .4, seed: 460 }); for (let i = 0; i < 5; i++) { const a = ph + i * 1.2566; g.line(960, 1050, 960 + 92 * Math.cos(a), 1074 + 18 * Math.sin(a), { w: 9, jit: .3, seed: 461 + i }); }
    g.shape(ell(960, 906, 112, 22), { f: 'r', fa: .5, w: 6, seed: 466 }); g.tube([[960 + 40 * Math.sin(ph), 900], [960 + 52 * Math.sin(ph), 800]], 16, { smooth: false, f: 'g', fa: .4, seed: 467 }); g.shape(X.rrect(960 + 54 * Math.sin(ph) - sw, 600, sw * 2, 216, Math.min(38, sw * .8)), { smooth: false, f: 'r', fa: cw > 0 ? .5 : .34, w: 6.5, seed: 468 });
    if (cw < 0) for (const d of [-1, 1]) g.line(960 + 54 * Math.sin(ph) + d * sw * .4, 640, 960 + 54 * Math.sin(ph) + d * sw * .4, 780, { w: 4, a: .7, seed: 470 + d });
    // desk with everything on it except the phone
    X.desk(g, 985, 874, { w: 1180, h: 300 }); X.book(g, 954, 876, { w: 330, h: 66 });
    if (t < SHUT + .3) for (let i = 0; i < 3; i++) { const q = (u * 1.25 + i / 3) % 1, e = E.io(q), a = Math.PI * e, L = 152, lift = Math.sin(a), am = t > SHUT ? 1 - map(t, SHUT, SHUT + .3) : 1; g.shape([[954, 824], [954 + Math.cos(a) * L * .55, 812 - lift * 74], [954 + Math.cos(a) * L, 816 - lift * 108], [954 + Math.cos(a) * L, 870 - lift * 96], [954 + Math.cos(a) * L * .55, 862 - lift * 66], [954, 874]], { smooth: false, f: 'w', fa: .2, w: 4, a: am, seed: 475 + i }); }
    X.mug(g, 640, 874, { t, s: 1.15, c: 'o' }); X.stack(g, 1440, 874, 4, { w: 180, seed: 866 });
    // pen: rolls, thinks about it, falls
    const fall = 26.25, rx = lerp(1060, 1582, E.sine(map(t, GONE - .3, fall))); if (t < fall) { const a = .16 * Math.sin(u * 5); g.line(rx - 34 * Math.cos(a), 866 - 34 * Math.sin(a), rx + 34 * Math.cos(a), 866 + 34 * Math.sin(a), { w: 9, c: 'b', seed: 96 }); g.line(rx - 8, 862 + 3 * Math.sin(u * 22), rx + 8, 862 + 3 * Math.sin(u * 22), { w: 3, seed: 97 }); }
    else { const q = Math.min(t - fall, .42), y = 866 + 1250 * q * q + 40 * q, b2 = t > fall + .42 ? Math.abs(Math.sin(map(t, fall + .42, fall + .75) * 3.14)) * 26 : 0, a = t > fall + .42 ? .08 : q * 11; g.line(rx + 70 * q - 32 * Math.cos(a), y - b2 - 32 * Math.sin(a), rx + 70 * q + 32 * Math.cos(a), y - b2 + 32 * Math.sin(a), { w: 9, c: 'b', seed: 96 }); }
  }

  // ---------- 28.125: the ring from `loop` comes back, bead by bead, around the new plan ----------
  // degrees from 11 o'clock; it passes a bead every half beat, hesitates before the end, then closes
  const POP = i => 28.75 + i * .3125, sweepTo = t => { const K = [[28.4375, 0], [28.75, 30], [30.3125, 330], [30.62, 346], [31.06, 348.5], [CLOSE, 360]]; if (t <= K[0][0]) return 0; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], i >= 3 ? E.sine(map(t, K[i - 1][0], K[i][0])) : map(t, K[i - 1][0], K[i][0])); return 360; };
  const spin = t => 180 * E.io(map(t, CLOSE + .05, 33.2));
  function shotRing(g, t, S) {
    const L = CHALK.loopKit; if (!L) return; const { C0, R, RV, COLS } = L, sw = sweepTo(t), cl = t - CLOSE, ro = spin(t), PS = .475;
    const px = C0[0] - 540 * PS, py = C0[1] - 320 * PS; X.plan(g, px, py, 1, { s: PS, first: 'annemi ara', tick: { 0: 1 }, a: .95 });
    const tx = px + PS * (bx0 + 14), ty = py + PS * (by0 + 12); g.stroke([[tx - 8, ty], [tx - 1, ty + 8], [tx + 17, ty - 16]], { c: 'm', w: 7, seed: 95 }); g.glow(tx, ty, 120, [150, 255, 200], .7);
    if (sw > 0) { L.ring(g, C0, R, -120 + ro, -120 + sw + ro, { w: 11, seed: 500 }); if (cl > 0) g.glow(C0[0], C0[1], 760, 'w', .42 * Math.exp(-cl * 5)); }
    for (let i = 0; i < 6; i++) {
      const k = E.back(map(t, POP(i), POP(i) + .2)), a = (-90 + 60 * i + ro) * Math.PI / 180, x = C0[0] + RV * Math.cos(a), y = C0[1] + RV * Math.sin(a); if (k <= 0) continue;
      g.glow(x, y, 230, COLS[i], .9 * Math.exp(-(t - POP(i)) * 4) + (cl > 0 ? .5 * Math.exp(-cl * 4) : 0)); L.bead(g, i, x, y, (t * .8 + i * .37) % 1.25, t, { k, wide: true, en: i === 0 ? 1 : .8, lap: 2 });
      if (i === 4 && t > POP(4) + .3) { g.stroke([[x - 40, y + 44], [x - 14, y + 74], [x + 46, y - 4]], { c: 'm', w: 17, p: ease(t, POP(4) + .3, POP(4) + .52, 'out'), seed: 510 }); g.glow(x, y + 30, 150, [150, 255, 200], .5 * map(t, POP(4) + .3, POP(4) + .6)); }   // the one thing that changed
    }
    // the chalk moves by itself, as always
    const a = (-120 + sw) * Math.PI / 180, on = [C0[0] + R * Math.cos(a), C0[1] + R * Math.sin(a)], inn = ease(t, LOOP - .1, 28.42), tr = sw > 340 && cl < 0 ? noise(t * 26) * 3 : 0, off = cl > 0 ? E.in(map(cl, .06, .5)) : 0;
    if (off < 1) { S.chalkStick(lerp(on[0] - 420, on[0], inn) + tr - 700 * off, lerp(on[1] - 420, on[1], inn) - 26 * Math.sin(inn * 3.14) - 560 * off, 'w', -2.2 + .1 * noise(t * 5)); if (sw > 0 && cl < 0 && !(t > 30.66 && t < 31.05)) S.dust(on[0], on[1] + 6, 20, 20, 5); }
  }

  // ---------- 31.875: the ring twists into Claude. It looks after him, blinks, and sighs: "haaahhh", its job again ----------
  const LAMP0 = .22, ORD = [0, 1, 2, 3, 5, 4];                                       // mom's bead is swallowed last
  function shotSun(g, t, S) {
    const K = CHALK.loopKit; if (!K) return; const { RV, COLS } = K, X0 = 960, Y0 = 540, sp = (spin(t) - 180) * Math.PI / 180, q = t - SUN;
    // the week and the six little scenes go down the middle
    const pk = E.in(map(t, 31.95, 32.65)), PS = .475 * (1 - pk);
    if (pk < 1) g.at(X0, Y0, () => X.plan(g, -540 * PS, -320 * PS, 1, { s: PS, first: 'annemi ara', tick: { 0: 1 }, a: .95 }), { r: 1.4 * pk });
    for (let i = 0; i < 6; i++) { const d = ORD.indexOf(i) * .075, m = E.in(map(t, 31.9 + d, 32.5 + d)), a = (-90 + 60 * i + spin(t)) * Math.PI / 180, r = lerp(RV, 120, m), x = X0 + r * Math.cos(a), y = Y0 + r * Math.sin(a), f = t - 32.5 - d; if (f > 0) g.glow(X0, Y0, 700, COLS[i], .5 * Math.exp(-f * 6)); if (m >= 1) continue;
      K.bead(g, i, x, y, (t * .8 + i * .37) % 1.25, t, { k: 1 - m, wide: true, en: .8, lap: 2 }); if (i === 4) g.at(x, y, () => g.stroke([[-40, 44], [-14, 74], [46, -4]], { c: 'm', w: 17, seed: 510 }), { s: 1 - m }); }
    // acting
    const inh = ease(t, 34.375, 35.04, 'sine'), out = ease(t, SIGH, 36.35, 'out'), gl = ease(t, 33.32, 33.54) * (1 - ease(t, 34.0, 34.25)), bl = Math.max(0, 1 - Math.abs(t - 33.80) / .06), pop = q > 0 ? .11 * Math.exp(-q * 7) * Math.cos(q * 24) : 0;
    const shut = clamp(.16 * ease(t, SIGH + .2, 35.9) + .84 * ease(t, 35.95, 36.7)), line = map(t, 36.42, 36.72), R = 330 * (1 + pop + .17 * inh - .37 * out), droop = -.55 * inh * (1 - out) + 2.1 * out, sh = t > SIGH && t < 36 ? .012 * Math.sin(t * 31) * (1 - out) : 0;
    const cy = Y0 - 34 * inh + 98 * out, cx = X0 + 20 * gl, wob = (Math.sin(t * .8) * .1 + .13 * gl) * map(t, 32.6, SUN) * (1 - .8 * out);
    g.glow(cx, cy, 1100, 'o', (.10 + .13 * map(t, TURN, SUN) + (q > 0 ? .5 * Math.exp(-q * 4) : 0) + .05 * inh) * (1 - ease(t, 35.9, 37.1))); g.glow(cx, cy, 480, 'o', .22 * map(t, 32.4, SUN) * (1 - ease(t, 35.6, 36.9)));
    if (line < 1) g.at(cx, cy, () => {
      for (let i = 0; i < 12; i++) {
        const m = E.io(map(t, TURN + (i % 4) * .035, 32.98 + (i % 4) * .035)), a0 = i / 12 * 6.283 + .13 + sp, k = R * (.86 + .16 * hash(i, 3)), P = [];
        for (let j = 0; j <= 8; j++) { const s = j / 4 - 1, a = a0 + s * (Math.PI / 12) * (1 - m) * 1.03, r = lerp(330, lerp(R * .16, k, j / 8), m), f = (r / 330) ** 2; P.push([Math.cos(a) * r, Math.sin(a) * r + droop * m * f * 74 * (.35 + .65 * Math.abs(Math.cos(a)))]); }
        g.stroke(P, { c: mix('w', 'o', clamp(m * 1.3)), w: lerp(11, R * .17, m), taper: .5 * m, seed: 920 + i });
      }
    }, { r: wob + sh, sx: 1 + .12 * bl + .07 * shut, sy: 1 - .92 * E.sine(bl) - .955 * shut * (1 - E.sine(bl)), a: 1 - line });
    if (q > 0 && q < .5) X.burst(g, X0, Y0, 380 + 60 * q, 420 + 260 * E.out(q * 2), 18, { c: 'o', w: 7, a: 1 - q * 2, seed: 530 });
    // the breath itself: chalk dust and a few soft puffs
    if (t > SIGH) {
      // three long wisps, then the little cloud every comic draws after a sigh
      for (let i = 0; i < 3; i++) { const p0 = map(t, SIGH + .02 + i * .09, SIGH + .85 + i * .1), p1 = map(t, SIGH + .5 + i * .1, SIGH + 1.5 + i * .1); if (p0 <= 0 || p1 >= 1) continue; const y = 610 + i * 46, x = 1130 - i * 22, L = 330 - 40 * Math.abs(i - 1); g.stroke(Array.from({ length: 12 }, (_, j) => { const u = j / 11; return [x + 40 + L * u + 60 * E.out(p0), y + 26 * u + (12 + 20 * u) * Math.sin(u * 7 - t * 5 + i * 1.3)]; }), { smooth: true, c: 'w', w: 9 - 1.5 * i, p: E.out(p0), p0: E.in(p1), a: .95, taper: .8, seed: 540 + i }); }
      { const p = map(t, SIGH + .55, SIGH + 1.75); if (p > 0 && p < 1) { const e = E.out(p), k = .5 + .75 * E.back(map(p, 0, .45)) * 1; g.glow(1590 + 110 * e, 690 - 40 * e, 260, 'w', .16 * Math.sin(p * 3.14)); g.at(1560 + 130 * e, 700 - 46 * e, () => g.shape([[-70, 18], [-84, -8], [-56, -34], [-30, -30], [-8, -56], [34, -46], [44, -26], [76, -20], [80, 14], [50, 28], [14, 22], [-24, 32]], { bg: false, f: 'w', fa: .34, w: 8, a: Math.sin(Math.PI * Math.min(1, p + .12)) ** .6, seed: 546 }), { s: k }); } }
      for (let i = 0; i < 60; i++) { const s0 = SIGH + .05 + hash(i, 84) * .9, p = map(t, s0, s0 + .8 + .8 * hash(i, 85)); if (p <= 0 || p >= 1) continue; const a = hash(i, 86) * 6.283, r0 = 90 + 220 * hash(i, 87); g.shape(ell(X0 + Math.cos(a) * r0 + 70 * p * (hash(i, 88) - .2), 580 + Math.sin(a) * r0 * .8 + 230 * p * p + 30 * p, 2.2 + 2.6 * hash(i, 89), undefined, 0, 360, 6), { bg: false, smooth: false, f: i % 3 ? 'o' : 'w', fa: .8 * (1 - p), c: null, jit: 0, seed: 550 }); }
    }
    // the closed eye. It floats up and becomes the underline of the title (same stroke as in `credits`)
    if (line > 0) { const u = ease(t, 36.62, 37.4), y = lerp(604, 0, u), A = [[640, 0], [860, 0], [1080, 0], [1280, 0]], B = [[620, 462], [860, 454], [1100, 460], [1310, 450]]; g.stroke(A.map((p, i) => [lerp(p[0], B[i][0], u), lerp(604, B[i][1], u)]), { c: 'o', w: lerp(17, 8, ease(t, 36.5, 37.1)), smooth: true, seed: 21, a: line }); g.glow(960, lerp(604, 456, u), 420, 'o', .20 * line * (1 - map(t, 36.8, END)), 120); }
    const lamp = LAMP0 * ease(t, 36.5, END, 'sine'), br = 1 + .02 * noise(t * 3, 4); g.glow(960, 400, 980, [255, 205, 140], .62 * lamp * br, 640); g.glow(960, 330, 420, [255, 220, 165], .30 * lamp * br, 260);
  }

  CHALK.film.scenes.again = {
    ghostAt: 8.4,
    look(t, S) {
      const day = { amb: [.6, .62, .58], sunC: [1, .86, .64], dust: 1.4 };
      if (t < WIRE) return { ...day, cam: S.cams(t, CAMS), sun: [lerp(.8, 1.05, ease(t, 0, 2)), 820 + t * 10, 420, 26] };
      if (t < TICK) return { ...day, cam: S.cams(t, [[WIRE, { x: 960, y: 548, z: 1.0 }], [TICK, { x: 960, y: 548, z: 1.045 }]], 'sine'), amb: [.36, .37, .38], sun: [.75, 1420, 430, 34], vig: .5 };
      if (t < DESK) { const d = t - T1, k = d > 0 ? Math.exp(-d * 1.6) : 0; return { ...day, cam: S.cams(t, [[TICK, { x: 960, y: 560, z: 1.0 }], [T1, { x: 985, y: 585, z: 1.12 }], [DESK, { x: 990, y: 580, z: 1.17 }]], 'sine'), amb: [.46, .47, .44], sun: [.7 + .25 * k, 860, 430, 30], expo: 1 + .28 * k }; }
      if (t < FACE) return { ...day, cam: S.cams(t, [[DESK, { x: 960, y: 566, z: 1.0 }], [BUZZ, { x: 985, y: 600, z: 1.12 }], [FACE, { x: 1010, y: 604, z: 1.15 }]], 'sine'), amb: [.52, .53, .5], sun: [.95, 720, 440, 28] };
      if (t < REPLY) return { ...day, cam: S.cams(t, [[FACE, { x: 975, y: 540, z: 1.0 }], [REPLY, { x: 965, y: 540, z: 1.18 }]], 'sine'), amb: [.5, .5, .48], sun: [.7, 700, 470, 40], vig: .62, drift: .4, dust: .8 };
      if (t < GONE) return { ...day, cam: S.cams(t, [[REPLY, { x: 960, y: 548, z: 1.0, r: -.012 }], [24.375, { x: 960, y: 536, z: 1.07, r: 0 }], [GONE, { x: 960, y: 530, z: 1.1, r: .006 }]], 'sine'), amb: [.40, .41, .43], sun: [.5, 560, 430, 46], vig: .7 };
      if (t < LOOP) { const sl = t > SHUT ? Math.exp(-(t - SHUT) * 9) : 0, k = ease(t, 26.6, SHUT, 'in'); return { ...day, cam: { x: 960 + 13 * sl * Math.sin(t * 95), y: 566 + 8 * sl * Math.cos(t * 80), z: lerp(1.0, 1.045, map(t, GONE, LOOP)), r: 0 }, amb: [lerp(.42, .5, k), lerp(.42, .51, k), lerp(.42, .48, k)], sun: [lerp(.6, .9, k), 740, 440, 28], drift: .4 }; }
      if (t < TURN) { const k = ease(t, LOOP, CLOSE), c = t > CLOSE ? Math.exp(-(t - CLOSE) * 3) : 0; return { ...day, cam: { x: 960, y: 540, z: lerp(1.05, 1.0, E.out(map(t, LOOP, 29.6))) + .05 * ease(t, CLOSE, TURN, 'in'), r: 0 }, amb: [lerp(.52, .40, k), lerp(.53, .41, k), lerp(.5, .42, k)], sun: [lerp(.8, .25, k), 760 + 46 * (t - LOOP), 440, 34], vig: lerp(.55, .75, k), expo: 1 + .16 * c, drift: .4 }; }
      const n = ease(t, TURN, SUN), e = ease(t, 35.95, 37.3, 'sine'), L = (a, b, c) => lerp(lerp(a, b, n), c, e);          // ends on exactly the light `credits` starts with
      return { ...day, cam: { x: 960, y: 540, z: lerp(1.05, 1, ease(t, TURN, 36.6, 'sine')), r: 0 }, amb: [L(.40, .27, .07 * LAMP0), L(.41, .245, .07 * LAMP0), L(.42, .25, .075 * LAMP0)], sun: [.25 * (1 - n), 900, 440, 34], vig: L(.75, .88, .85), ghost: 1 - n, drift: lerp(.4, .5, e), dust: lerp(1.4, 1.2, e) };
    },
    draw(g, t, S) {
      if (t < WIRE) shotPlan(g, t, S); else if (t < TICK) shotCall(g, t, S); else if (t < DESK) shotTick(g, t, S); else if (t < FACE) shotDesk(g, t, S); else if (t < REPLY) shotFace(g, t, S); else if (t < GONE) shotReply(g, t, S); else if (t < LOOP) shotGone(g, t, S); else if (t < TURN) shotRing(g, t, S); else shotSun(g, t, S);
    },
  };
})();
