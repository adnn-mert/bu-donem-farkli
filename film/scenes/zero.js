// zero: one bar carries him through the roof of the chart, then it is gone and five days lie down flat.
(() => {
  const { act, P, F, props: X, POSE, Pen, E, clamp, lerp, map, ease, noise, hash, ell, rect, mix, track, blend } = CHALK;
  const AX = 800, BX = 470, HOUR = 520, TOP = HOUR * 6, UP = .625, POOF = 3.4375, DROP = 3.75, HIT = 4.375, SC = 1.42, LAND = 11.5;
  const blink = (t, k = 0, slow = 0) => { const p = (t + k) % 2.9; return p < .14 + slow ? .05 : 1; };

  const height = t => t < UP ? 0 : t < DROP ? TOP * (1 - (1 - map(t, UP, 3.3)) ** 2.1) : TOP * (1 - map(t, DROP, HIT) ** 2);
  const camY = t => { const lag = .3 * (1 - ease(t, 1.05, 1.8)) * (t < DROP ? 1 : 0); return Math.max(0, height(t - lag) - 200); };
  // the days click past under him, one every bar half
  const DAYS = ['pzt', 'sal', 'çar', 'per', 'cum', 'cmt'], TICK = [5, 6.25, 7.5, 8.75, 10], STEP = 640;
  const day = t => TICK.reduce((a, q) => a + ease(t, q, q + .5), 0);
  const meX = t => lerp(BX, 900, ease(t, 5, 6.6));

  const cloud = (g, x, y, s, seed) => g.at(x, y, () => g.shape([[-90, 20], [-84, -14], [-46, -24], [-20, -58], [30, -52], [46, -24], [86, -16], [94, 18], [0, 26]], { f: 'w', fa: .16, w: 4.5, seed }), { s });
  const laptop = (g, x, y, o = {}) => g.at(x, y, () => {   // from the side: keyboard to the left, screen to the right
    g.shape([[-46, -6], [40, -6], [44, 3], [-46, 3]], { smooth: false, f: 'g', fa: .5, w: 4, seed: 6100 });
    g.at(40, -4, () => { g.shape([[-3, 0], [-3, -66], [5, -66], [5, 0]], { smooth: false, f: 'g', fa: .5, w: 4, seed: 6101 }); }, { r: lerp(.3, -1.5, o.shut || 0) });
    g.glow(10, -40, 190, 'b', .6 * (1 - (o.shut || 0)));
  }, { r: o.r || 0, s: o.s || 1 });

  // ---------- 1: the one good night ----------
  function sky(g, t, cy) {   // everything he passes; Y(h) = screen height of chart value h
    const Y = h => AX - h + cy, vis = (h, m = 260) => Y(h) > -m && Y(h) < 1080 + m;
    g.line(170, Math.max(-60, 90 - 0), 170, Math.min(1140, Y(0)), { w: 6, p: 1, seed: 6000 });
    for (let i = 0; i <= 14; i++) { const h = i * HOUR / 2; if (!vis(h, 40)) continue; const full = i % 2 === 0; g.line(full ? 148 : 158, Y(h), full ? 194 : 182, Y(h), { w: 5, seed: 6001 + i }); if (full && i) { g.text(String(i / 2), 116, Y(h) + 20, { h: 54, al: 'c', seed: 6020 + i }); g.line(210, Y(h), 1860, Y(h), { w: 3, a: .3, dash: 22, seed: 6040 + i }); } }
    if (vis(HOUR)) cloud(g, 1500, Y(HOUR * 1.15), 1.3, 6060); if (vis(HOUR * 2)) cloud(g, 1240, Y(HOUR * 1.9), 1.05, 6061); if (vis(HOUR * 2.6)) cloud(g, 1690, Y(HOUR * 2.5), 1.5, 6062);
    if (vis(HOUR * 3)) { const y = Y(HOUR * 3.05), f = Math.sin(t * 16) * 26; g.at(1480, y, () => { g.stroke([[-62, -8 - f], [-26, -16], [0, 0], [26, -16], [62, -8 - f]], { smooth: true, w: 7, seed: 6063 }); g.shape(ell(0, 4, 17, 13), { f: 'w', fa: .3, w: 4, seed: 6064 }); g.circle(-5, 1, 3, { w: 4, seed: 6065 }); g.stroke([[-16, 4], [-28, 9], [-15, 10]], { w: 4, c: 'o', seed: 6066 }); }); }
    if (vis(HOUR * 4.2)) g.at(1712, Y(HOUR * 4.1), () => { g.shape([[-120, 0], [-60, -24], [70, -22], [118, -4], [70, 16], [-60, 16]], { f: 'w', fa: .2, w: 5, seed: 6067 }); g.shape([[-100, -8], [-128, -62], [-98, -60], [-64, -18]], { smooth: false, f: 'r', fa: .5, w: 4, seed: 6068 }); g.shape([[-14, 4], [-54, 58], [-24, 58], [34, 4]], { smooth: false, f: 'g', fa: .4, w: 4, seed: 6069 }); for (let i = 0; i < 4; i++) g.circle(-28 + i * 26, -8, 6, { w: 3.4, seed: 6070 + i }); }, { r: -.07 });
    if (vis(HOUR * 6, 700)) { const y = Y(HOUR * 6.35); for (let i = 0; i < 26; i++) { const sx = 250 + hash(i, 61) * 1600, dy = -500 + hash(i, 62) * 1050; if (sx > 740 && sx < 1660 && dy > -300 && dy < 110) continue; X.star(g, sx, y + dy, 12 + 14 * hash(i, 63) + 4 * Math.sin(t * 5 + i), { c: i % 3 ? 'w' : 'y', w: 4 }); } g.at(1762, y + 60, () => { g.shape([...ell(0, 0, 84, 84, 60, 300), [42, -72], [2, -38], [-8, 0], [2, 40]], { f: 'y', fa: .35, c: 'y', w: 5, seed: 6080 }); g.arc(-44, -8, 9, 6, 10, 170, { w: 4, seed: 6081 }); g.arc(-40, 26, 9, 6, 20, 160, { w: 4, seed: 6082 }); }); }
  }
  function ride(g, t) {
    const h = height(t), cy = camY(t), y0 = AX + cy, top = y0 - h, v = clamp((h - height(t - .05)) / 120), solid = t < POOF;
    sky(g, t, cy);
    g.line(110, y0, lerp(900, 1810, ease(t, -.3, .5, 'out')), y0, { w: 7, seed: 6090, stick: false }); g.text('odak', 206, 158 + cy, { h: 78, c: 'y', p: map(t, -.25, .4) }); g.text('pzt', BX, y0 + 78, { h: 58, al: 'c', p: map(t, .05, .4) });
    if (t < DROP) { const w = 118; if (solid && h > 2) { const by = Math.min(1160, y0); g.rect(BX - w, top, w * 2, by - top, { f: 'y', fa: .5, c: 'y', w: 7, seed: 6091 }); for (let i = 0; i < 26; i++) { const yy = y0 - i * 130 - 60; if (yy > top + 20 && yy < 1140) g.line(BX - w + 16, yy, BX + w - 16, yy - 34, { w: 7, c: 'y', a: .5, seed: 6200 + i }); } g.glow(BX, top - 60, 520, 'y', .5); } }
    if (t >= POOF && t < POOF + .5) { const q = map(t, POOF, POOF + .5); for (let i = 0; i < 26; i++) { const x = BX + (hash(i, 71) - .5) * 250, yy = top + 10 + hash(i, 72) * 560, r = (12 + 26 * hash(i, 73)) * (.5 + E.out(q)); const X0 = x + (x - BX) * q * .7, Y0 = yy - 60 * q; g.shape([[X0 - r, Y0 + r * .4], [X0 - r * .8, Y0 - r * .5], [X0 - r * .1, Y0 - r], [X0 + r * .8, Y0 - r * .6], [X0 + r, Y0 + r * .3], [X0 + r * .2, Y0 + r * .8]], { bg: false, f: i % 3 ? 'y' : 'w', fa: .5 * (1 - q) ** .7, c: null, seed: 6230 + i }); } }
    // wind
    if (v > .05) for (let i = 0; i < 26; i++) { const x = 250 + hash(i, 81) * 1640, L = (90 + 260 * hash(i, 82)) * v, yy = ((hash(i, 83) * 1500 + cy * (1 + .5 * hash(i, 84))) % 1500) - 200; if (Math.abs(x - BX) < 150) continue; g.line(x, yy, x, yy + L, { w: 5, a: .8, taper: .9, seed: 6260 + i }); }
    // him
    const typ = t > UP - .1 && t < POOF + .14, k = typ ? 1 : 0, fall = map(t, DROP, HIT), a1 = Math.sin(t * 47), a2 = Math.sin(t * 53 + 1);
    const seat = { ...P.floor, hy: 88, turn: .42, nod: .35, lx: .5, ly: .7, lb: -1, lh: [44, 66], rh: [72, 60], lf: [-56, 0], rf: [50, 0], smile: .1 };
    const bored = { ...seat, ...F.flat, tilt: .1 }, mad = { ...seat, ...F.focus, eye: 1.2, smile: .75, open: .28, lean: .12, nod: .4, sh: .7, hair: noise(t * 9, 4), lh: [44 + 5 * a2, 62 + 11 * a1 * k], rh: [74 + 4 * a1, 58 + 11 * a2 * k] };
    const stare = { ...seat, turn: 0, nod: 0, lx: 0, ly: 0, eye: 1.25, browY: 1, browA: .5, smile: -.05, lh: [40, 62], rh: [70, 58] }, down = { ...stare, ly: 1, nod: .7, browA: 1, eye: 1.35, smile: -.5 };
    const air = { ...F.panic, lh: [-58, -72], rh: [58, -78], lb: -1, rb: 1, lf: [-60, -64], rf: [66, -40], hy: 60, open: .9, eye: 1.4, sh: 1 };
    let pose = t < UP ? blend(bored, { ...seat, eye: 1.4, browY: 1.2, hy: 96, sh: -.6 }, ease(t, .4, .6)) : t < POOF + .12 ? blend({ ...seat, eye: 1.4, browY: 1.3, open: .7, smile: .2, sh: 1, hy: 100 }, mad, ease(t, UP + .15, UP + .5)) : t < DROP ? blend(blend(mad, stare, ease(t, POOF + .1, POOF + .17)), down, ease(t, POOF + .2, POOF + .27)) : blend(down, air, ease(t, DROP, DROP + .1, 'out'));
    if (t >= DROP) { pose.lh = [pose.lh[0] + noise(t * 13, 1) * 14, pose.lh[1] + noise(t * 12, 2) * 14]; pose.rh = [pose.rh[0] + noise(t * 13, 3) * 14, pose.rh[1] + noise(t * 12, 4) * 14]; pose.lf = [pose.lf[0] + noise(t * 12, 5) * 20, pose.lf[1]]; pose.hair = noise(t * 15, 6); }
    pose.eye *= t < POOF ? blink(t, 1) : 1;
    const jx = v * noise(t * 30, 7) * 5, hang = t > POOF && t < DROP ? Math.sin((t - POOF) * 20) * 4 : 0, spin = -Math.PI / 2 * E.in(fall);
    act(g, BX + jx + 150 * SC * -Math.sin(spin) * .9, top + hang + (fall > 0 ? -44 * SC * E.in(fall) : 0), { s: SC, energy: lerp(1, .55, fall), pose, r: spin });
    if (t < DROP) laptop(g, BX + 92, top - 34 + hang, { s: 1.15 }); else laptop(g, BX + 150 + 40 * fall, top - 80 - 420 * Math.sin(Math.PI * Math.min(1, fall * .5)), { s: 1.15, r: fall * 3 });
    if (t > UP + .5 && t < POOF) for (let i = 0; i < 7; i++) { const q = (t * 1.9 + i / 7) % 1, n = Math.floor(t * 1.9 + i / 7) + i; g.text('∫π√∑x²e+=θ∂'[(hash(n, 91) * 11) | 0], BX + 170 + 60 * hash(n, 92) + 70 * q, top - 130 + 430 * q * q - 60 * q, { h: 50, c: ['b', 'y', 'p', 'm'][n % 4], a: Math.sin(Math.PI * Math.min(1, q * 1.3)) || 0, seed: 6300 + n, r: q * 1.6 }); }
    const ty = t < DROP ? 0 : -(TOP - h) * .8; if (ty > -1200) { g.text('bi gece: 6 saat,', 800, 300 + ty, { h: 118, p: map(t, 1.15, 1.75), seed: 6330 }); g.text('mola yok.', 800, 460 + ty, { h: 118, p: map(t, 1.8, 2.1), seed: 6331 }); }
  }

  // ---------- 2: and then nothing ----------
  // lying: feet right, head left (r = -90 deg). The upper side of his body is his screen-right side
  const lie = { lb: 1, rb: -1, tilt: .2, lh: [-20, 84], rh: [46, 74], lf: [-14, 0], rf: [16, -4], hy: 0, sh: -.5 }, dead = { eye: .5, browA: .2, browY: -.1, smile: -.12, bag: .5 };
  const Q = [
    { r: -1, p: { ...lie, ...F.panic, eye: 1.1, open: .3, rh: [70, 10], lh: [-10, -70], rf: [40, -34], browA: .6 } },                             // as he fell
    { r: -1, p: { ...lie, ...dead, turn: -.1, lb: -1, lh: [-26, 88], rh: [34, 84], rf: [54, -52], lf: [-14, -8], rk: 1, ly: .2 } },                                         // on his back, one knee up
    { r: 0, p: { ...P.floor, ...dead, hy: 96, lh: [-34, 74], rh: [34, 74], lf: [-40, 0], rf: [40, 0], nod: .85, ly: .9, lean: .05, tilt: .12, sh: -1.1, smile: -.3 } },   // sat up, that was all
    { r: 1, p: { ...lie, ...dead, tilt: -.2, lh: [-60, 58], rh: [26, 88], rb: 1, lf: [-52, -46], lk: -1, rf: [14, 0], turn: .1, eye: .42 } },       // other side
    { r: 0, p: { ...P.floor, ...dead, hy: 97, lh: [-30, 24], lb: 1, rh: [40, 76], lf: [-54, 0], rf: [34, 0], tilt: -.3, lean: -.1, nod: .2, eye: .4, sh: -.8 } },             // chin on a hand
    { r: -1, p: { ...lie, ...dead, turn: 0, nod: -.1, lb: -1, lh: [-26, 88], rh: [40, 80], rf: [18, 0], lf: [-14, -4], eye: .62, ly: -.1 } },                                  // flat
  ];
  function body(t) {   // blended pose, rotation and placement
    let i = 0; TICK.forEach((q, j) => { if (t >= q + .12) i = j + 1; }); const a = Q[Math.max(0, i - 1)], b = Q[i], t0 = i ? TICK[i - 1] + .12 : 0, k = i ? ease(t, t0, t0 + .62, 'io') : 1;
    const pose = blend(a.p, b.p, k), r = lerp(a.r, b.r, k) * Math.PI / 2, br = Math.sin(t * 1.75); pose.sh += br * .55; pose.hy += br * -.8; pose.eye *= blink(t, .4, .08);
    return { pose, r, lift: Math.sin(Math.PI * k) * (i && a.r !== b.r ? 10 : 2) };
  }
  function flat(g, t) {
    const D = day(t), mx = meX(t), hit = Math.exp(-(t - HIT) * 9), LX = i => mx + (i - D) * STEP;
    // axis with its days and the dot of a monitor that never jumps
    const shake = hit * 7 * Math.sin((t - HIT) * 60); g.line(-40, AX + shake, 1960, AX - shake, { w: 7, seed: 6090 });
    if (t < 6.2) g.at(LX(0) - BX, 0, () => { sky(g, t, 0); g.text('odak', 206, 158, { h: 78, c: 'y' }); }, { a: 1 - ease(t, 4.7, 5.9) });
    DAYS.forEach((d, i) => { const x = LX(i); if (x < -160 || x > 2080) return; const a = i > D + 1.4 ? 0 : 1; g.line(x + STEP / 2, AX - 14, x + STEP / 2, AX + 14, { w: 5, a: a * map(t, HIT + .1, HIT + .4), seed: 6400 + i }); g.text(d, x, AX + 84, { h: 60, al: 'c', a, p: i === 1 ? map(t, HIT + .35, HIT + .6) : 1, seed: 6410 + i }); g.text(i ? '0' : '6', x, AX + 186, { h: 84, al: 'c', c: i ? 'w' : 'y', p: i ? map(t, TICK[i - 1] + .42, TICK[i - 1] + .7) : map(t, HIT + .2, HIT + .45), seed: 6420 + i }); });
    const m = ((t - 5) / 2.5) % 1, dx = -60 + 2060 * m; if (t > 5) { const tr = Array.from({ length: 24 }, (_, i) => [dx - 340 + 340 * i / 23, AX]); for (let i = 0; i < 4; i++) g.stroke(tr.slice(i * 6), { w: 9, c: 'm', a: .28, seed: 6430 + i }); g.shape(ell(dx, AX, 10), { f: 'm', fa: 1, c: 'm', w: 3, seed: 6435 }); g.glow(dx, AX, 150, 'm', .5); }
    // him
    const B = body(t), sq = 1 - .3 * hit, en = .55 * (1 - ease(t, HIT, HIT + 2.2)), si = Math.sin(B.r), lying = Math.abs(si), y = AX - 4 - (43 * SC) * lying - B.lift;
    const J = (() => { let j; g.at(mx, AX, () => { j = act(g, -150 * SC * si, y - AX, { s: SC, energy: en, pose: B.pose, r: B.r }); }, { sx: 1 + .18 * hit, sy: sq }); return { head: [mx + j.head[0], AX + j.head[1]] }; })();
    // the laptop comes down after him, late
    const lt = map(t, HIT, HIT + .3125), bn = t > HIT + .3125 ? Math.abs(Math.sin((t - HIT - .3125) * 14)) * 16 * Math.exp(-(t - HIT - .3125) * 9) : 0, lx = LX(0) + lerp(190, 292, lt); if (lx > -120) laptop(g, lx, lerp(300, AX - 8, lt * lt) - bn, { s: 1.15, r: lerp(3, 6.283, lt), shut: map(lt, 0, .8) });
    for (let i = 0; i < 3; i++) { const q = map(t, HIT + .1 * i, HIT + 1.5 + .35 * i), x = LX(0) - 170 + i * 190 + Math.sin(q * 9 + i) * 46 * (1 - q); if (x > -80 && t > HIT) g.at(x, lerp(-80, AX - 5, E.sine(q)), () => { g.shape([[-26, -17], [26, -17], [26, 17], [-26, 17]], { smooth: false, f: 'w', fa: .12, w: 3.6, seed: 6440 + i }); g.line(-15, -4, 15, -4, { w: 2.6, seed: 6445 }); g.line(-15, 6, 8, 6, { w: 2.6, seed: 6446 }); }, { r: Math.sin(q * 8 + i) * .5 * (1 - q), sy: lerp(1, .22, ease(q, .8, 1)) }); }
    if (t < HIT + .6) { const q = map(t, HIT, HIT + .6); for (let i = 0; i < 14; i++) { const d = i % 2 ? 1 : -1, u = 110 + hash(i, 101) * 330 * E.out(q); const r = 12 + 40 * hash(i, 103) * E.out(q), X0 = mx + d * u, Y0 = AX - 10 - r * .6 - hash(i, 102) * 46 * E.out(q); g.shape([[X0 - r, Y0 + r * .4], [X0 - r * .8, Y0 - r * .5], [X0 - r * .1, Y0 - r], [X0 + r * .8, Y0 - r * .6], [X0 + r, Y0 + r * .3], [X0 + r * .2, Y0 + r * .6]], { bg: false, f: 'w', fa: .85 * (1 - q) ** .6, c: null, seed: 6450 + i }); } }
    // three lines, no more
    const T = [['0 istek.', 5.55, 420], ['0 heves.', 6.8, 975], ['0 odak.', 8.05, 1500]], c = mix('w', [120, 128, 126], ease(t, 9.6, 11));
    T.forEach(([s, t0, x], i) => g.text(s, x, 330, { h: 122, al: 'c', c, p: map(t, t0, t0 + .55), seed: 6470 + i }));
    leaf(g, t, J.head);
  }
  function leaf(g, t, H) {
    if (t < 9.9) return; const q = map(t, 9.9, LAND), on = t >= LAND, u = t - LAND, tx = H[0] - 4, ty = H[1] - 6;
    const amp = 210 * (1 - q) ** .7, ph = q * 11.5, x = tx + Math.sin(ph) * amp, y = lerp(-140, ty, q) + Math.cos(ph * 2) * 16 * (1 - q), r = on ? -.12 + .05 * Math.exp(-u * 6) * Math.sin(u * 26) : lerp(Math.cos(ph) * .75, -.12, q ** 5);
    const puff = on ? .10 * Math.max(0, Math.sin((u - .2) * 5.2)) * Math.exp(-u * .6) : 0, sy = on ? 1 - .16 * Math.exp(-u * 11) + puff : .62 + .38 * Math.abs(Math.cos(ph + .6)) * (1 - q) + .38 * q;
    g.at(x, y, () => { g.shape([[-74, -84], [74, -84], [76, 78 - 18 * puff * 6], [50, 86], [-74, 84]], { smooth: false, w: 5.5, f: 'w', fa: .8, seed: 6480 }); g.shape([[-71, -81], [71, -81], [71, -50], [-71, -50]], { bg: false, smooth: false, f: 'r', fa: .55, c: null, seed: 6481 }); g.at(0, 0, () => { g.text('SINAV', 0, 12, { h: 44, w: 6, al: 'c', c: [84, 92, 90], seed: 6482 }); g.text('YARIN', 0, 64, { h: 44, w: 6, al: 'c', c: [84, 92, 90], seed: 6483 }); }, { sx: -1, sy: 1 }); }, { r, sy });
  }

  CHALK.film.scenes.zero = {
    ghostAt: 9.4,
    look(t, S) {
      const sh = t > HIT ? Math.exp(-(t - HIT) * 8) * Math.sin((t - HIT) * 55) * 16 : t > UP && t < DROP ? noise(t * 22, 3) * 5 * (1 - map(t, 2.4, 3.3)) : 0, k = ease(t, HIT, 8.4, 'sine');
      const cam = t < HIT ? { x: 960, y: 540 + sh, z: 1 } : S.cams(t, [[HIT, { x: 960, y: 540, z: 1 }], [5.2, { x: 960, y: 540, z: 1 }], [10.3, { x: 955, y: 560, z: 1.07 }], [LAND, { x: 770, y: 672, z: 1.6 }], [12.5, { x: 712, y: 694, z: 1.95 }]], 'sine'); if (t >= HIT) cam.y += sh;
      return { cam, amb: mix([.62, .62, .56], [.36, .39, .40], k), sat: lerp(1, .25, k), sun: [.45 * (1 - ease(t, POOF, HIT)), 1180, 400, 40], vig: lerp(.45, .85, k), ghost: lerp(.5, .32, k), dust: .5, drift: lerp(1, .35, k) };
    },
    draw(g, t) { (t < HIT ? ride : flat)(g, t); },
  };
})();
