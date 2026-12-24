// library: 04:52, everybody goes home, he goes to the library. Sleeps, runs, and sleeps again with his eyes open. Sort of.
(() => {
  const { act, P, F, props: X, CAST, POSE, E, clamp, lerp, map, ease, noise, hash, ell, rect, mix, track, blend, gait } = CHALK;
  const LIB = 5, NEAR = 6.875, WAKE = 8.125, RUN = 8.75, HALL = 10, INK = [38, 34, 40];
  const blink = (t, k = 0) => { const p = (t + k) % 2.7; return p < .13 ? .05 : 1; };
  const cheek = (g, a = 1, h = 21) => g.text('∫x²dx', -47, 33, { h, w: 2.7, c: [58, 92, 190], a, r: -.16, seed: 7001, jit: .2 });   // printed on his face, head space

  // ---------- 1: the street ----------
  function street(g, t) {
    const G = 905, me = 1010;
    for (let i = 0; i < 17; i++) { const x = 60 + hash(i, 11) * 1800, y = 60 + hash(i, 12) * 300; if (x < 900 && y < 480) continue; X.star(g, x, y, 5 + 6 * hash(i, 13) + 2 * Math.sin(t * 3 + i * 2), { c: 'w', w: 2.6 }); }
    g.shape([...ell(1700, 190, 58, 58, 50, 310), ...ell(1740, 190, 48, 44, 266, 94)], { smooth: false, f: 'w', fa: .4, w: 4.5, seed: 7010 });
    // sleeping town and, tiny, the one lit building
    for (const [x, w, h] of [[640, 120, 150], [742, 90, 210], [1190, 130, 170], [1330, 100, 240], [1440, 150, 150], [1600, 110, 210], [1720, 170, 160]]) { g.rect(x, G - h, w, h, { smooth: false, c: 'b', a: .62, w: 3.4, seed: 7011 + x }); for (let i = 0; i < 4; i++) if (hash(i, x) > .72) g.rect(x + 18 + (i % 2) * 44, G - h + 24 + (i >> 1) * 48, 16, 20, { f: 'y', fa: .5, c: null, seed: 7012 }); }
    g.at(330, G, () => { g.glow(0, -70, 260, 'y', .5); g.rect(-150, -104, 300, 104, { f: 'y', fa: .10, c: 'y', w: 4.5, seed: 7020 }); g.shape([[-172, -104], [0, -168], [172, -104]], { smooth: false, f: 'y', fa: .12, c: 'y', w: 4.5, seed: 7021 }); for (let i = 0; i < 6; i++) g.line(-124 + i * 50, -98, -124 + i * 50, -4, { w: 7, c: 'y', a: .9, seed: 7022 + i }); g.text('7/24', 0, -116, { h: 24, al: 'c', c: 'y', seed: 7029 }); });
    g.line(-60, G, 1980, G, { w: 6, seed: 7030 }); g.line(-60, G + 46, 1980, G + 50, { w: 3.6, a: .45, dash: 60, seed: 7031 });
    // the lamp
    const fl = 1 - .2 * Math.max(0, noise(t * 7, 3)) ** 2; g.line(1140, G, 1140, 300, { w: 10, seed: 7032 }); g.stroke([[1140, 304], [1128, 262], [1082, 244], [1046, 254]], { smooth: true, w: 8, seed: 7033 }); g.shape([[1012, 254], [1074, 254], [1090, 284], [996, 284]], { smooth: false, f: 'y', fa: .8, w: 4.5, seed: 7034 });
    g.shape([[1000, 288], [1086, 288], [1270, G], [790, G]], { bg: false, smooth: false, f: 'y', fa: .07 * fl, c: null, seed: 7035 }); g.glow(1042, 420, 560, [255, 206, 120], .62 * fl); g.glow(1030, G - 30, 330, [255, 206, 120], .42 * fl, 120);
    for (let i = 0; i < 3; i++) { const q = t * (3 + i) + i * 2; g.line(1042 + Math.cos(q) * (40 + 14 * i), 306 + Math.sin(q * 1.3) * 22, 1046 + Math.cos(q) * (40 + 14 * i), 302 + Math.sin(q * 1.3) * 22, { w: 5, seed: 7036 + i }); }
    // friends go, one after another, and their colour goes with them
    [['f2', 1225, 1.56, 'm', .8], ['f1', 1400, .94, 'p', 0], ['f3', 1570, .3, 'v', .4]].forEach(([who, x0, t0, c, k]) => {
      const q = Math.max(0, t - t0), go = ease(t, t0 - .1, t0 + .25), d = 560 * (q < .35 ? q * q / .7 : q - .175), x = x0 + d; if (x > 2120) return;
      const w = Math.sin(t * 15 + k * 5), wave = { ...POSE, ...F.happy, happy: who === 'f1' ? 1 : .0, eye: .8, open: .35, turn: -.5, rh: [58, -84 + 6 * w], rb: 1, lh: [-46, 88], tilt: -.08, hair: .1 }; wave.rh[0] += 16 * w;
      const walk = { ...gait(d / 250, .1, 1), smile: .5, rh: t0 > 1 ? [40 + 14 * w, -88] : gait(d / 250, .1, 1).rh, rb: 1 };
      g.glow(x + 10, G - 170, 300, c, .58); act(g, x, G - 4, { who, s: 1.22, pose: blend(wave, walk, go) });
    });
    // him
    const w = Math.sin(t * 14), W = { ...POSE, turn: .55, lx: .4, smile: .7, rh: [60 + 14 * w, -70], rb: 1, lh: [-44, 90], browY: .4 }, off = Math.max(0, t - 4.2), d = 270 * (off < .3 ? off * off / .6 : off - .15);
    const yawn = { ...POSE, turn: .1, nod: -.5, happy: 1, smile: -.1, open: 1, rh: [22, -20], rb: 1, lh: [-60, -84], lb: -1, tilt: -.12, sh: 1, browY: .8 }, low = { ...POSE, turn: .5, lx: .7, smile: .1, browA: .35, eye: .75, sh: -.6, rh: [42, 94], lh: [-42, 94], bag: .5 };
    const see = { ...low, turn: -.55, lx: -.9, eye: .95, browY: .6, browA: 0, tilt: -.05 }, idea = { ...P.shrug, turn: -.4, lx: -.7, eye: .7, browY: .7, smile: .3, bag: .5 };
    let p = track(t, [[0, W], [2.0, W], [2.35, low], [2.55, low], [2.8, yawn], [3.15, yawn], [3.4, see], [3.62, see], [3.8, idea], [4.05, idea], [4.25, { ...see, sh: -.5 }]]); p.eye *= blink(t, .9); p.sh += Math.sin(t * 2) * .25;
    if (off > 0) p = blend(p, { ...gait(d / 190, 0, -1), eye: .5, bag: .7, smile: .05, nod: .3, sh: -.8 }, ease(t, 4.2, 4.42));
    act(g, me - d, G - 4, { s: 1.22, bag: true, energy: lerp(.85, .55, ease(t, .5, 3)), pose: p });
    g.glow(420, 250, 620, [150, 180, 255], .34); g.text('04:52', 116, 204, { h: 128, c: [178, 212, 255], w: 11.5, p: map(t, -.5, .3), seed: 7040 });
    g.text('yurt 1 saat. ders 08:30.', 118, 322, { h: 68, w: 6.6, p: map(t, .95, 1.7), seed: 7041 }); g.text('en mantıklısı kütüphane.', 118, 418, { h: 68, w: 6.6, c: [255, 220, 120], p: map(t, 2.75, 3.35), seed: 7042 });
  }

  // ---------- 2: asleep on the books. Origin = table top under his chin ----------
  function sleeper(g, t, up = 0, eye = 0, close = false) {
    const br = Math.sin(t * 2.1), w = close ? 2.2 : 4.5;
    g.shape([[-116, 10], [-112, -56 - br * 2], [-60, -112 - br * 3 - up * 4], [6, -128 - br * 4 - up * 14], [88, -98 - br * 3 - up * 4], [128, -40], [132, 10]], { f: 'y', fa: .5, w, seed: 7100 });
    g.shape([[-196, 6], [-202, -50], [-176, -84], [-96, -88], [-60, -62], [-58, 6]], { f: 'r', fa: .5, w, seed: 7101 }); g.stroke([[-182, -36], [-130, -26], [-74, -36]], { smooth: true, w: w * .8, seed: 7102 }); g.line(-130, -26, -130, -10, { w: w * .8, seed: 7103 });
    X.book(g, 62, 10, { w: 270, h: 44, c: 'w' });
    const hx = lerp(-38, -6, up), hy = lerp(-86 - br * 1.6, -168, up), hr = lerp(-1.16, .06, up);
    g.at(hx, hy, () => { CHALK.actorHead(g, { ...POSE, eye, happy: 0, smile: up > .3 ? -.4 : -.05, open: up > .3 ? .5 : .16 + .08 * br, browY: up > .3 ? 1.1 : -.2, browA: up > .3 ? 1 : .1, bag: .7, blush: .5, lx: up > .3 ? .4 : 0, hair: noise(t * 3, 2) * .1 }, CAST.me, .6); if (up > .25) cheek(g, 1); }, { r: hr });
    // sleeve in front
    g.tube([[112, -52 - up * 8], [136, -16], [66, -12]], 30, { f: 'y', fa: .5, lw: w, seed: 7104 }); g.shape(ell(58, -12, 13, 12), { f: 's', fa: .74, w, seed: 7105 });
    if (up < .1) {   // a little lake
      const L = 22 + 3 * br; g.stroke([[-6, -76], [2, -64], [-1, -76 + L * 1.6]], { smooth: true, w: 4.4, c: 'b', seed: 7106 }); g.shape(ell(6, -8, 26 + 2 * br, 7), { f: 'b', fa: .55, c: 'b', w: 2.4, seed: 7107 });
      const b = Math.max(0, br); if (b > .05) g.circle(18 + 9 * b, -84 - 7 * b, 15 * b, { w: 2.4, c: 'w', seed: 7108 });
    }
  }
  const dawn = t => ease(t, 5.6, 8.1, 'sine');
  function shelves(g, x0, x1, seed) {
    g.rect(x0, -80, x1 - x0, 1010, { f: 'h', fa: .16, c: 'h', w: 7, seed });
    for (let r = 0; r < 7; r++) {
      const y = 70 + r * 142; g.line(x0, y, x1, y + 2, { w: 9, c: 'h', seed: seed + 1 + r });
      let x = x0 + 20, i = 0; while (x < x1 - 26) { const k = hash(i, seed + r), w = 17 + 17 * hash(i, seed + r + 40), h = 84 + 38 * k; if (k > .14) { const lean = hash(i, seed + 90 + r) > .9 ? 14 : 0; g.line(x + w / 2 + lean, y - 8 - h, x + w / 2, y - 8, { w: w - 3, c: ['b', 'p', 'm', 'o', 'v', 'y', 'g'][(hash(i, seed + r + 70) * 7) | 0], a: .62, jit: .3, wob: .4, taper: 0, seed: seed + 100 + r * 30 + i }); } x += w; i++; }
    }
  }
  function library(g, t) {
    const k = dawn(t), sky = mix(mix([16, 22, 44], 'p', Math.min(1, k * 1.6)), 'y', Math.max(0, k - .62) * .9);
    // tall window
    const win = [[790, 640], [790, 190], [850, 92], [960, 50], [1070, 92], [1130, 190], [1130, 640]];
    g.shape(win, { smooth: false, f: sky, fa: .12 + .62 * k, w: 7, seed: 7200 }); if (k < .5) { for (let i = 0; i < 6; i++) X.star(g, 830 + hash(i, 21) * 260, 150 + hash(i, 22) * 330, 8, { c: 'w', w: 3, a: 1 - k * 2 }); }
    if (k > .4) { const y = lerp(690, 520, map(k, .4, 1)); g.clip(win, () => { g.shape(ell(1010, y, 54, 54), { f: 'y', fa: .8, c: 'y', w: 4, seed: 7201 }); }); }
    g.line(960, 54, 960, 640, { w: 6, seed: 7202 }); for (const y of [200, 345, 490]) g.line(792, y, 1128, y, { w: 5, seed: 7203 + y }); g.line(770, 642, 1150, 642, { w: 9, seed: 7206 });
    g.glow(960, 380, 640, mix('p', 'o', k * .5), .75 * k);
    shelves(g, -60, 560, 7300); shelves(g, 1360, 1980, 7700);
    g.line(420, 930, 500, 30, { w: 8, c: 'h', seed: 7207 }); g.line(492, 930, 556, 30, { w: 8, c: 'h', seed: 7208 }); for (let i = 0; i < 9; i++) { const v = i / 9 + .05; g.line(lerp(420, 500, v), lerp(930, 30, v), lerp(492, 556, v), lerp(930, 30, v), { w: 6, c: 'h', seed: 7209 + i }); }
    X.clock(g, 1245, 330, 66, lerp(5.2, 8.48, E.sine(map(t, 5.5, NEAR + .1))));
    g.line(-60, 932, 1980, 932, { w: 5, a: .6, seed: 7220 });
    g.at(960, 770, () => { X.lamp(g, 268, 0, { s: .74, flip: true, on: 1 - .7 * k }); X.stack(g, -250, 0, 5, { w: 130, seed: 7230 }); sleeper(g, t); X.zzz(g, 40, -150, t, { s: .9 }); }, { s: 1.12 });
    X.desk(g, 960, 774, { w: 800, h: 150 });
  }
  function near(g, t) {
    const k = dawn(t), up = ease(t, 8.42, 8.68, 'back'), eye = t < WAKE + .08 ? 0 : t < 8.3 ? lerp(0, .45, map(t, WAKE + .08, WAKE + .16)) : lerp(.45, 1.4, ease(t, 8.3, 8.38));
    g.glow(420, 200, 1250, mix('p', 'o', k * .6), .30 + .55 * k); g.glow(1500, 380, 700, [255, 206, 120], .22);
    for (const [x, w] of [[70, 9], [470, 9]]) g.line(x, -40, x - 30, 700, { w, a: .55, seed: 7240 + x }); g.line(40, 300, 480, 306, { w: 8, a: .5, seed: 7243 });
    for (let i = 0; i < 9; i++) g.line(1330 + i * 66, 160 + 60 * hash(i, 31), 1330 + i * 66, 470, { w: 52, c: ['b', 'p', 'm', 'o', 'v'][i % 5], a: .34, taper: 0, seed: 7250 + i }); g.line(1290, 478, 1990, 484, { w: 12, c: 'h', a: .8, seed: 7260 });
    g.rect(-80, 830, 2100, 400, { f: 'h', fa: .30, c: 'h', w: 9, seed: 7261 });
    const jolt = t > 8.3 && t < 8.42 ? noise(t * 60, 3) * 8 : 0;
    g.at(1010 + jolt, 850, () => sleeper(g, t, up, eye, true), { s: 3.3 });
    if (t < WAKE + .1) X.zzz(g, 1120, 380, t, { s: 1.9 });
    if (t >= WAKE) { const q = ease(t, WAKE, WAKE + .16, 'back'); g.at(1540, 250, () => { g.text('08:29', 0, 60, { h: 170, w: 15, al: 'c', c: 'r', seed: 7262 }); }, { s: q, r: noise(t * 30, 6) * .02 }); g.glow(1540, 260, 420, 'r', .35 * S01(t)); }
  }
  const S01 = t => .6 + .4 * Math.sin(t * 20);

  // ---------- 3: run ----------
  function run(g, t) {
    const u = t - RUN, off = u * 2100, x = lerp(720, 1130, E.sine(map(t, RUN, HALL))), ph = u * 3.2;
    g.line(-60, 170, 1980, 170, { w: 5, a: .6, seed: 7400 }); g.line(-60, 960, 1980, 960, { w: 7, seed: 7401 });
    for (let i = -1; i < 9; i++) { const dx = i * 760 - off + 420; if (dx < -420 || dx > 2300) continue; g.rect(dx, 400, 260, 556, { f: 'b', fa: .12, w: 5.5, seed: 7410 + i }); g.rect(dx + 80, 460, 100, 120, { f: 'y', fa: .25, w: 4, seed: 7420 + i }); g.circle(dx + 228, 700, 9, { w: 6, seed: 7430 + i }); g.text('D-20' + (i + 2), dx + 130, 374, { h: 40, al: 'c', seed: 7440 + i }); g.rect(dx + 400, 420, 150, 190, { f: ['p', 'm', 'v'][(i + 3) % 3], fa: .28, w: 4, seed: 7450 + i }); for (let j = 0; j < 3; j++) g.line(dx + 420, 460 + j * 40, dx + 530 - j * 20, 460 + j * 40, { w: 4, a: .7, seed: 7460 + j }); }
    for (let i = 0; i < 12; i++) { const y = 230 + hash(i, 41) * 700, L = 180 + 260 * hash(i, 42), xx = 2200 - ((off * 1.4 + hash(i, 43) * 2600) % 2800); g.line(xx, y, xx + L, y, { w: 5, a: .7, taper: .9, seed: 7470 + i }); }
    // sheets leaving him
    for (let i = 0; i < 12; i++) { const te = RUN - .5 + i * .14, a = t - te; if (a < 0 || a > 1.2) continue; const px = lerp(720, 1130, map(te, RUN, HALL)) - 90 - 900 * a - 500 * a * a, py = 520 - 260 * a + 420 * a * a + Math.sin(i * 5) * 70; g.at(px, py, () => { g.shape([[-38, -26], [38, -26], [40, 26], [-36, 28]], { smooth: false, f: 'w', fa: .3, w: 4, seed: 7480 + i }); g.line(-24, -8, 22, -8, { w: 3, seed: 7481 }); g.line(-24, 8, 10, 8, { w: 3, seed: 7482 }); }, { r: i * 1.3 + a * (i % 2 ? 7 : -8), sx: 1.5, sy: 1.5 * (.55 + .45 * Math.cos(a * 9 + i)) }); }
    const c = Math.cos(ph * Math.PI * 2), arm = q => [q * 72 + 14, 44 - q * 34], G = gait(ph, 1, 1);
    const p = { ...G, ...F.panic, eye: 1.25, turn: .6, open: .5 + .2 * Math.sin(t * 20), lean: .4, tilt: -.16, hair: -1, lh: arm(-c), rh: arm(c), lf: [G.lf[0] * 1.2 - 14, G.lf[1] * 1.35], rf: [G.rf[0] * 1.2 - 14, G.rf[1] * 1.35], hy: G.hy + 4 }, J = act(g, x, 952, { s: 2, bag: true, energy: .7, pose: p });
    for (let i = 0; i < 3; i++) { const q = (t * 3.4 + i / 3) % 1; g.line(x - 40 - 150 * q, J.head[1] - 40 + i * 26 - 40 * q, x - 58 - 150 * q, J.head[1] - 34 + i * 26 - 40 * q, { w: 7, c: 'b', a: 1 - q, seed: 7490 + i }); }
    const late = t >= 9.6875; g.at(350, 215, () => g.text(late ? '08:30' : '08:29', 0, 0, { h: 140, w: 12, al: 'c', c: late ? 'r' : 'w', seed: 7495 }), { s: late ? 1 + .25 * Math.exp(-(t - 9.6875) * 9) : 1 });
  }

  // ---------- 4: the lecture ----------
  const PROF = { top: 'h', topA: .6, leg: 'g', hair: 'short', hc: [214, 212, 204], browC: [214, 212, 204], beard: true, glasses: true, h: 1 };
  function hall(g, t) {
    const G = 1010;
    g.rect(70, 70, 1270, 640, { f: 'm', fa: .05, w: 7, seed: 7500 });
    const L = [['teorem.', 110, 160, 62, 'y'], ['ε > 0 → δ > 0', 400, 158, 56], ['|x - a| < δ → |f(x) - f(a)| < ε', 110, 250, 56], ['∑ 1/n² = π²/6', 110, 345, 58, 'b'], ['lim n sin(1/n) = 1', 690, 345, 54], ['∫ f(x) dx = F(b) - F(a)', 110, 440, 56], ['0 < 1/n → 0', 820, 440, 50, 'b']];
    L.forEach(([s, x, y, h, c], i) => g.text(s, x, y, { h, c: c || 'w', p: map(t, 9.55 + i * .07, 9.75 + i * .07), seed: 7501 + i }));
    const wp = map(t, 10.0, 10.5), tx = 752; g.text('ispatı ödev.', tx, 612, { h: 86, w: 8, p: wp, seed: 7510 });
    // professor
    const go = ease(t, 10.5, 10.95), px = lerp(660, 1045, E.sine(wp)) + 245 * go, done = ease(t, 10.85, 11.15), nod = t > 11.5 ? Math.max(0, Math.sin((t - 11.5) * 10)) * (t < 12.12 ? 1 : 0) : 0;
    const wr = { ...P.write, turn: .5, nod: -.2, ...(go < 1 ? gait((px - 660) / 150, .15, 1) : {}) }; if (wp < 1) { wr.rh = [78, -34 + 12 * Math.sin(t * 40)]; wr.rb = 1; }
    const pr = { ...POSE, turn: .75, lx: .8, ly: -.15, smile: .55, browY: .6 + nod * .4, nod: .5 * nod, lh: [-40, 40], rh: [30, 70], tilt: .05 }, PP = blend(wr, pr, done); PP.eye = .95 * blink(t, .3);
    act(g, px, G + 8, { who: PROF, s: 1.32, pose: PP, onR: wp < 1 || t < 10.9 ? q => q.line(0, 0, 9, -17, { w: 8, seed: 7511 }) : null });
    // rows of honest sleepers behind and beside him
    const row = (x, y, k) => { const b = Math.sin(t * 1.8 + k) * 3; g.shape([[x - 70, y], [x - 62, y - 50 - b], [x, y - 78 - b], [x + 62, y - 50 - b], [x + 70, y]], { f: 'g', fa: .18, c: 'g', w: 4.5, seed: 7520 + k }); g.shape(ell(x - 26, y - 34 - b * .5, 46, 38), { f: 'g', fa: .3, c: 'g', w: 4.5, seed: 7530 + k }); g.stroke([[x - 58, y - 52 - b * .5], [x - 26, y - 78 - b * .5], [x + 14, y - 56 - b * .5]], { smooth: true, c: 'g', w: 9, seed: 7540 + k }); };
    g.rect(1395, 640, 640, 24, { f: 'h', fa: .3, c: 'g', w: 4.5, seed: 7550 }); row(1460, 642, 1); row(1850, 642, 2);
    // him: perfect posture
    const s = 1.85, fy = 916, sag = t < 12.15 ? ease(t, 10.9, 12.15, 'in') : 1 - ease(t, 12.15, 12.25, 'back'), br = Math.sin(t * 2.2);
    const pose = { ...P.sit, lh: [-26, 85], rh: [30, 85], eye: 0, smile: .12, open: .14 + .1 * Math.max(0, br), turn: -.12, nod: .1 * sag, tilt: .02 + .20 * sag, sh: .4 + br * .3, browY: 1.0, hy: 52 - 2 * br }, J = act(g, 1640, fy, { s, energy: .55, bag: false, pose });
    g.at(J.head[0], J.head[1], () => {
      const fx = -.12 * 17, ey = pose.nod * 11;
      [[-1, .1, -.1, 11.5], [1, -.45, .2, 13.5]].forEach(([d, lx, ly, R], i) => {   // pen eyes on closed lids, and not very well drawn
        const ex = fx + d * 21, y = ey - 8 - i;
        g.shape(ell(ex, y + 1, R, R + 1), { bg: false, f: [255, 222, 194], fa: .85, c: null, seed: 7560 + i, jit: .2 });
        g.stroke(ell(ex, y, R, R + 1, -70 + i * 70, 310 + i * 60), { w: 2.8, c: INK, jit: .25, wob: 1.8, seed: 7562 + i }); g.stroke(ell(ex + 1, y - .5, R + .8, R, 150 + i * 30, 300 + i * 40), { w: 2, c: INK, jit: .25, wob: 2, seed: 7563 + i });
        g.stroke(Array.from({ length: 22 }, (_, j) => { const q = j * .62, r = .5 + j * .24; return [ex + lx * 8 + Math.cos(q) * r, y + ly * 8 + Math.sin(q) * r]; }), { w: 2.8, c: INK, jit: .2, wob: .5, smooth: true, seed: 7564 + i });
        for (let j = 0; j < 3; j++) { const q = (-125 + j * 34) * Math.PI / 180; g.line(ex + Math.cos(q) * R, y + Math.sin(q) * R, ex + Math.cos(q) * (R + 6), y + Math.sin(q) * (R + 7), { w: 2.6, c: INK, jit: .2, seed: 7566 + j + i * 3 }); }
        const ly0 = ey + 7; g.stroke([[ex - 15, ly0 - 5], [ex - 8, ly0 + 1.5], [ex, ly0 + 3.5], [ex + 8, ly0 + 1.5], [ex + 15, ly0 - 5]], { smooth: true, w: 4.8, seed: 7570 + i });   // the real eye, shut
        for (let j = -1; j < 2; j++) g.line(ex + j * 8, ly0 + 3 - Math.abs(j) * 1.5, ex + j * 11, ly0 + 10 - Math.abs(j) * 2, { w: 2.8, seed: 7572 + j + i * 3 });
      });
      g.at(-3, 10, () => cheek(g, .95, 15)); const dl = 10 + 16 * ease(t, 10.4, 12.1); g.stroke([[fx + 12, 36], [fx + 15, 38 + dl * .5], [fx + 14, 38 + dl]], { smooth: true, w: 4, c: 'b', seed: 7574 }); g.shape(ell(fx + 14, 39 + dl, 3.6, 5), { f: 'b', fa: .8, c: 'b', w: 2, seed: 7575 });
    }, { s, r: pose.tilt });
    X.zzz(g, J.head[0] + 112, J.head[1] - 50, t, { s: .8, c: 'w' });
    g.rect(1380, 772, 660, 30, { f: 'h', fa: .5, w: 5.5, seed: 7580 }); g.rect(1400, 802, 640, 300, { f: 'h', fa: .22, w: 5, seed: 7581 }); X.book(g, 1640, 776, { w: 190, h: 34 });
    g.shape(ell(J.lh[0], J.lh[1], 18, 17), { f: 's', fa: .74, w: 5, seed: 7583 }); g.shape(ell(J.rh[0], J.rh[1], 18, 17), { f: 's', fa: .74, w: 5, seed: 7584 }); g.line(J.rh[0] - 4, J.rh[1] + 10, J.rh[0] + 14, J.rh[1] - 52, { w: 8, c: 'y', seed: 7585 });
    g.glow(1500, 200, 900, [190, 215, 235], .22);
  }

  CHALK.film.scenes.library = {
    ghostAt: 6.2,
    look(t, S) {
      const k = dawn(t);
      if (t < LIB) return { cam: S.cams(t, [[0, { x: 984, y: 552, z: 1.04 }], [2.6, { x: 960, y: 540, z: 1 }], [LIB, { x: 940, y: 542, z: 1.02 }]], 'sine'), amb: [.27, .30, .43], vig: .42, ghost: .4, dust: .3 };
      if (t < NEAR) return { cam: S.cams(t, [[LIB, { x: 960, y: 470, z: 1.06 }], [NEAR, { x: 960, y: 580, z: 1.25 }]], 'sine'), amb: mix([.24, .26, .38], [.52, .44, .48], k), vig: .55, ghost: .35, dust: .8, sun: [.55 * k, 1010, 560, 60], sunC: [1, .62, .55] };
      if (t < RUN) { const j = t >= WAKE ? Math.exp(-(t - WAKE) * 9) * 14 * Math.sin((t - WAKE) * 60) : 0; return { cam: { x: 960 + j, y: 540, z: lerp(1, 1.05, map(t, NEAR, WAKE)) }, amb: mix([.17, .19, .30], [.56, .48, .48], k), vig: .5, ghost: .2, sun: [.7 * k, lerp(300, 620, k), 420, 70], sunC: [1, .66, .52] }; }
      if (t < HALL) return { cam: { x: 960 + noise(t * 13, 1) * 12, y: 540 + Math.abs(Math.sin((t - RUN) * 3.2 * Math.PI * 2)) * -9, z: 1.02, r: noise(t * 9, 2) * .008 }, amb: [.62, .60, .56], vig: .45, ghost: .3, sun: [.35, 1200, 300, 60] };
      return { cam: S.cams(t, [[HALL, { x: 960, y: 540, z: 1 }], [11.0, { x: 965, y: 540, z: 1.015 }], [11.6, { x: 1316, y: 520, z: 1.5 }], [12.5, { x: 1320, y: 516, z: 1.54 }]]), amb: [.60, .63, .64], vig: .5, ghost: .3, dust: .7 };
    },
    draw(g, t) { (t < LIB ? street : t < NEAR ? library : t < RUN ? near : t < HALL ? run : hall)(g, t); },
  };
})();
