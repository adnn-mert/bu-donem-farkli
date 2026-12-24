// home (0-22.5): night bus, the door, the hug, the cloth, the kitchen, his old bed.
(() => {
  const { clamp, lerp, map, E, ease, hash, noise, act, P, F, POSE, CAST, props: X, ell, rect, mix, track, blend, gait, curve, Pen, actorHead } = CHALK;
  const WARM = [255, 190, 110], DOOR = 5.625, OPEN = 6.25, HUG = 7.5, WIPE = 10.1, WIPED = 13.9, KITCHEN = 15, BED = 18.75;
  const blink = (t, off = 0) => { const p = (t + off) % 3.1; return p < .13 ? .05 : 1; };
  // a pen with finer lines, for things drawn very large
  const fine = (g, k) => { const f = Object.create(g); f.stroke = (Q, o = {}) => g.stroke(Q, { ...o, w: (o.w ?? 5) * k }); return f; };
  const ik = (a, b, l1, l2, side) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy) || 1, (l1 + l2) * .995), c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), n = Math.atan2(dy, dx) + side * Math.acos(c); return [a, [a[0] + Math.cos(n) * l1, a[1] + Math.sin(n) * l1], b]; };

  // =============== 1. the bus ===============
  const STARS = Array.from({ length: 74 }, (_, i) => [hash(i, 1) * 2100 - 90, 30 + 560 * hash(i, 2) ** 1.3, 1.6 + 2.6 * hash(i, 3) ** 3, hash(i, 4) * 6.28]);
  function mountain(g, x, y) {       // two peaks, snow on both
    const O = [[-760, 0], [-560, -62], [-380, -150], [-236, -262], [-150, -348], [-112, -362], [-70, -336], [-20, -286], [34, -268], [88, -300], [142, -344], [182, -352], [226, -318], [330, -226], [470, -130], [640, -52], [820, 0]];
    g.at(x, y, () => {
      g.shape(O, { f: 'b', fa: .10, w: 5.5, seed: 100 });
      for (const [cx, cy, d] of [[-112, -362, 1], [170, -354, -1]]) { g.shape([[cx - 74, cy + 74], [cx - 34, cy + 24], [cx, cy + 3], [cx + 34, cy + 20], [cx + 66, cy + 56], [cx + 40, cy + 50], [cx + 22, cy + 84], [cx + 2, cy + 56], [cx - 20, cy + 96], [cx - 40, cy + 62]], { smooth: false, bg: false, f: 'w', fa: .55, w: 3, seed: 102 + d }); }
      for (let i = 0; i < 9; i++) { const u = -420 + i * 104; g.stroke([[u, -120 + Math.abs(i - 4) * 12], [u + 26, -78 + Math.abs(i - 4) * 9], [u + 38, -34]], { w: 3, a: .4, smooth: true, seed: 106 + i }); }
    });
  }
  function bus(g, x, y, t) {         // origin: ground under the middle. drives to the left, towards home
    const bob = noise(t * 3.1, 7) * 2.4 + Math.sin(t * 21) * .5;
    g.glow(x - 20, y - 130, 460, WARM, .34);
    g.at(x, y + bob, () => {
      g.shape([[-392, -34], [-398, -120], [-376, -214], [-340, -238], [352, -240], [384, -222], [390, -40]], { smooth: false, f: 'w', fa: .13, w: 6, seed: 130 });
      g.shape([[-396, -78], [389, -78], [390, -42], [-393, -36]], { smooth: false, bg: false, f: 'o', fa: .55, c: null, seed: 131 }); g.line(-396, -84, 388, -84, { w: 4, c: 'o', seed: 132 });
      g.shape([[-394, -112], [-372, -214], [-318, -214], [-318, -104]], { smooth: false, f: 'b', fa: .18, w: 4, seed: 133 });
      for (let i = 0; i < 8; i++) { const wx = -296 + i * 80, me = i === 3; g.rect(wx, -214, 68, 74, { f: WARM, fa: me ? .75 : .52, w: 4, seed: 134 + i });
        if (me) g.clip(rect(wx + 3, -211, 62, 68), () => { g.shape([[wx + 8, -138], [wx + 14, -160], [wx + 52, -160], [wx + 62, -138]], { f: 'g', fa: .6, w: 3, seed: 150 }); actorAt(g, wx + 30, -176, .36, { ...POSE, eye: .3, tilt: 0, smile: -.2, turn: -.3, nod: .4, browA: .5 }, -.24); });
        else if (i % 3 === 1) g.shape(ell(wx + 36, -160, 15, 20), { f: 'h', fa: .5, w: 3, c: null, seed: 152 + i }); }
      g.text('MEMLEKET', -40, -97, { h: 25, c: 'w', w: 3.4, seed: 160 });
      for (const wx of [-250, 236]) { g.shape(ell(wx, -30, 45), { w: 6, f: [20, 24, 26], fa: .5, seed: 162 }); g.circle(wx, -30, 23, { w: 4, seed: 163 }); for (let i = 0; i < 5; i++) { const a = -t * 11 + i * 1.2566; g.line(wx + Math.cos(a) * 6, -30 + Math.sin(a) * 6, wx + Math.cos(a) * 21, -30 + Math.sin(a) * 21, { w: 3.4, jit: .2, seed: 164 }); } }
      g.shape(ell(-392, -62, 9, 12), { f: 'y', fa: 1, w: 3, seed: 170 });
    });
    g.shape([[x - 402, y - 70], [x - 402, y - 48], [x - 1160, y + 40], [x - 1160, y - 150]], { bg: false, smooth: false, c: null, f: WARM, fa: .07 }); g.glow(x - 640, y - 20, 420, 'y', .5, 120); g.glow(x - 420, y - 60, 120, 'y', .9);
  }
  const actorAt = (g, x, y, s, pose, r = 0, who = 'me', en = 0) => g.at(x, y, () => actorHead(g, pose, { ...CAST[who], pods: false }, en), { s, r });
  function shotBus(g, t) {
    for (const [i, [x, y, r, f]] of STARS.entries()) { const a = .5 + .5 * Math.sin(t * (1.5 + hash(i, 5) * 2) + f); g.shape(ell(x, y, r), { bg: false, f: 'w', fa: .35 + .6 * a, c: null, jit: 0 }); if (r > 3.4) X.star(g, x, y, 12 + 5 * a, { c: 'w', a: .8, w: 2.6 }); }
    g.shape([[1530, 150], [1566, 168], [1584, 210], [1566, 252], [1528, 268], [1550, 236], [1556, 206], [1548, 176]], { f: 'y', fa: .5, c: 'y', w: 4, seed: 98 }); g.glow(1550, 210, 260, 'y', .28);
    mountain(g, 640 + t * 14, 690);
    const hill = (v, y, h, sd, a) => { const Q = [[-140, 1200]]; for (let i = 0; i <= 16; i++) { const x = -140 + i * 140; Q.push([x, y - h * (.5 + .5 * noise((x - t * v) / 420, sd))]); } Q.push([2100, 1200]); g.shape(Q, { f: 'm', fa: a, w: 4.5, seed: 110 + sd }); };
    hill(46, 722, 60, 3, .07); hill(105, 800, 54, 4, .06);
    // telegraph poles: the same sagging line as in `family`, running home beside him
    const gap = 760, off = (t * 430) % gap; for (let i = -1; i < 4; i++) { const x = i * gap + off, sag = Array.from({ length: 9 }, (_, j) => [x + j / 8 * gap, 500 + 74 * (1 - (j / 4 - 1) ** 2) + noise(t * 2 + j, 5) * 2]); g.line(x, 470, x + 2, 812, { w: 8, c: 'h', seed: 120 }); g.line(x - 34, 498, x + 34, 500, { w: 6, c: 'h', seed: 121 }); g.stroke(sag, { smooth: true, w: 3, a: .8, seed: 122 }); }
    g.wipe([[-200, 868], [2200, 868], [2200, 960], [-200, 960]]); g.line(-200, 868, 2200, 866, { w: 5, seed: 124 }); g.line(-200, 962, 2200, 964, { w: 5, seed: 125 });
    for (let i = 0; i < 12; i++) { const x = ((i * 210 + t * 760) % 2520) - 260; g.line(x, 916, x + 96, 916, { w: 6, a: .75, c: 'y', seed: 126 }); }
    // road sign
    const sx = -420 + (t - .1) * 1020 * .82; g.line(sx - 120, 640, sx - 120, 872, { w: 9, c: 'g', seed: 172 }); g.line(sx + 120, 640, sx + 120, 872, { w: 9, c: 'g', seed: 173 });
    g.shape(X.rrect(sx - 246, 432, 492, 212, 18), { smooth: false, f: [40, 130, 90], fa: .8, w: 7, seed: 174 }); g.text('MEMLEKET', sx, 528, { h: 72, w: 8, al: 'c', seed: 175 }); g.text('12', sx - 24, 618, { h: 62, w: 8, al: 'c', seed: 176 }); g.stroke([[sx + 160, 592], [sx + 190, 560], [sx + 160, 592], [sx + 206, 592]], { w: 0.01, seed: 177 });
    g.glow(sx, 540, 380, [190, 235, 210], .55 * Math.exp(-(((sx - 520) / 420) ** 2)));
    bus(g, lerp(1390, 1130, E.sine(map(t, 0, 3.2))), 930, t);
    for (let i = 0; i < 9; i++) { const x = ((i * 290 + t * 1500) % 2610) - 280; for (let j = -2; j < 3; j++) g.stroke([[x + j * 7, 1090], [x + j * 13 + 12, 1036 + 8 * Math.abs(j)]], { w: 4, c: 'm', a: .55, seed: 180 + i }); }
  }
  function shotWindow(g, t) {        // a cut-open bus: him on the left, the glass edge-on, the night on the right
    const u = t - 3.125, sh = noise(t * 5, 2) * 2.4, gx = y => 1176 + (y - 540) * .05, cl = ease(t, 4.25, 4.95, 'sine'), br = Math.sin(u * 2.1);
    // outside
    g.clip([[gx(-100), -100], [2100, -100], [2100, 1200], [gx(1200), 1200]], () => {
      for (const [i, [x, y, r, f]] of STARS.entries()) if (x > 1100) g.shape(ell(x, y, r * 1.3), { bg: false, f: 'w', fa: .4 + .5 * Math.sin(t * 2 + f) ** 2, c: null, jit: 0 });
      g.at(1560 + u * 16, 0, () => mountain(g, 60, 800), {}); g.shape([[1100, 800], [1400, 786], [1760, 800], [2060, 782], [2060, 1240], [1100, 1240]], { f: 'm', fa: .06, w: 5, seed: 189 });
      for (let i = 0; i < 2; i++) { const x = ((u * 980 + i * 760 + 200) % 1520) + 940; g.line(x, 330, x + 5, 1100, { w: 13, c: 'h', a: .9, seed: 188 }); g.line(x - 56, 380, x + 56, 384, { w: 9, c: 'h', seed: 187 }); g.stroke(Array.from({ length: 9 }, (_, j) => [x + j * 95, 384 + 90 * (1 - (j / 4 - 1) ** 2)]), { smooth: true, w: 4, a: .7, seed: 186 }); g.stroke(Array.from({ length: 9 }, (_, j) => [x - j * 95, 384 + 90 * (1 - (j / 4 - 1) ** 2)]), { smooth: true, w: 4, a: .7, seed: 185 }); }
    });
    // his seat
    g.shape([[330, 1240], [300, 700], [330, 420], [430, 350], [640, 356], [720, 440], [735, 1240]], { f: 'v', fa: .22, w: 9, seed: 192 }); g.shape([[372, 300], [400, 262], [530, 250], [660, 262], [688, 300], [680, 430], [650, 468], [530, 476], [410, 468], [380, 430]], { f: 'w', fa: .13, w: 7, seed: 193 }); g.line(-100, 172, 1140, 160, { w: 8, a: .5, seed: 194 }); g.line(-100, 206, 1142, 196, { w: 4, a: .4, seed: 195 });
    for (const x of [90, 200]) { g.line(x, 206, x + Math.sin(t * 3 + x) * 5, 276, { w: 5, a: .5, seed: 196 }); g.arc(x + Math.sin(t * 3 + x) * 6, 306, 26, 30, 0, 366, { w: 6, a: .5, seed: 197 }); }
    const G = fine(g, .56), Z = 3.55, hx = 962 + sh * .5, hy = 486 + sh + br * 2.4, w = { f: 'g', fa: .07, seed: 640 };
    // slumped shoulders, hood
    const mv = (P, k) => P.map(([x, y]) => [x, y + br * k + sh]);
    g.shape(mv([[676, 830], [700, 716], [800, 640], [1000, 640], [1086, 730], [1090, 830], [880, 900]], 4), { ...w, w: 12, seed: 641 });
    g.shape(mv([[560, 1260], [566, 1010], [622, 862], [716, 786], [800, 812], [880, 880], [966, 818], [1050, 790], [1122, 868], [1146, 1010], [1154, 1260]], 5), { ...w, w: 13 });
    g.line(838, 872 + br * 5, 828, 1030 + br * 5, { w: 9, seed: 643 }); g.line(926, 868 + br * 5, 934, 1044 + br * 5, { w: 9, seed: 644 }); g.stroke(mv([[668, 1240], [680, 1090], [716, 980]], 5), { w: 8, a: .7, smooth: true, seed: 645 });
    g.at(hx, hy, () => actorHead(G, { ...POSE, turn: .52, nod: .3, eye: lerp(.6, 0, cl) * (t > 3.7 && t < 3.83 ? .1 : 1), lx: .75, ly: .35 + .3 * cl, browA: .95 - .45 * cl, browY: -.05, smile: -.32 + .12 * cl, bag: 1 }, { ...CAST.me, pods: false }, 0), { s: Z, r: .20 + .012 * br });
    // the glass, his reflection in it, his breath on it
    g.at(2 * gx(480) - hx + 26, hy + 8, () => actorHead(G, { ...POSE, turn: .52, nod: .3, eye: lerp(.6, 0, cl), lx: .75, ly: .35, browA: .9, smile: -.3, bag: .6 }, { ...CAST.me, pods: false }, 0), { sx: -Z, sy: Z, r: -.20, a: .10 });
    g.stroke([[gx(-60), -60], [gx(1160), 1160]], { w: 12, seed: 190 }); g.stroke([[gx(-60) + 24, -60], [gx(1160) + 24, 1160]], { w: 5, a: .7, seed: 191 });
    const f = clamp(.5 + .5 * Math.sin(u * 2.1 - 1)); for (let i = 0; i < 3; i++) g.shape(ell(gx(640) + 30, 655, 50 - i * 13, 116 - i * 30), { bg: false, f: 'w', fa: .16 * f, c: null, seed: 198 + i });
    // light of passing lamps
    for (let i = 0; i < 2; i++) { const x = 2300 - ((u * 1500 + i * 1500) % 3000); g.glow(x, 460, 620, WARM, .34); }
    g.glow(520, 300, 700, WARM, .20);
  }

  // =============== 2. the door ===============
  const GX = 960, GY = 872, HS = 1.62;                     // where they meet: the same dark hole the scribble left around him
  const TOWEL = (g, x, y, k) => g.at(x, y, () => { g.shape([[-30, -8], [-8, -14], [22, -10], [34, 6], [26, 44 - 40 * k], [6, 52 - 46 * k], [-20, 40 - 34 * k], [-36, 12]], { f: 'o', fa: .55, c: 'o', w: 4, seed: 200 }); for (let i = 0; i < 3; i++) { g.line(-28 + i * 8, 4 + i * 13 * (1 - k), 28 - i * 4, 2 + i * 13 * (1 - k), { w: 3, a: .8, seed: 201 + i }); g.line(-18 + i * 17, -8, -16 + i * 14, 36 * (1 - k), { w: 3, c: 'r', a: .8, seed: 205 + i }); } });
  function doorway(g, t, a = 1) {
    const D = [1130, 352, 236, 508], k = ease(t, OPEN, OPEN + .6, 'io'), L = clamp(k);
    g.at(0, 0, () => {
      g.line(-80, 872, 2000, 872, { w: 5, a: .8, seed: 210 });
      // wall and roof edge, brick marks
      g.stroke([[1010, 872], [1010, 190], [1980, 176]], { w: 6, smooth: false, seed: 211 }); g.stroke([[940, 206], [1200, 60], [1990, 40]], { w: 7, seed: 212 });
      for (let i = 0; i < 9; i++) { const x = 1030 + 760 * hash(i, 21), y = 230 + 560 * hash(i, 22); if (x < 1090 || x > 1410) g.stroke([[x, y], [x + 52, y], [x + 52, y + 22]], { w: 3, a: .5, seed: 214 + i }); }
      g.rect(1510, 400, 230, 220, { f: WARM, fa: .34, w: 6, seed: 224 }); g.line(1625, 400, 1625, 620, { w: 5, seed: 225 }); for (const d of [0, 1]) g.shape([[1518 + d * 118, 406], [1618 + d * 112, 406], [1596 + d * 70, 500], [1520 + d * 170, 612], [1514 + d * 176, 500]], { bg: false, f: 'w', fa: .28, w: 3, a: .6, seed: 226 + d });
      g.at(1625, 660, () => { g.shape([[-60, 0], [60, 0], [50, 34], [-50, 34]], { smooth: false, f: 'h', fa: .5, w: 4, seed: 229 }); for (let i = 0; i < 5; i++) { g.line(-40 + i * 20, 0, -46 + i * 22, -24, { w: 4, c: 'm', seed: 230 + i }); g.circle(-46 + i * 22, -30, 6, { w: 6, c: 'r', seed: 236 + i }); } });
      g.glow(1625, 510, 260, WARM, .26);
      // opening
      g.shape(rect(...D), { smooth: false, f: WARM, fa: .36 * L, w: 7, seed: 240 }); g.rect(D[0] - 18, D[1] - 18, D[2] + 36, D[3] + 18, { bg: false, w: 5, f: null, seed: 241 });
      if (L > .02) {
        g.clip(rect(...D), () => { g.line(D[0], 748, D[0] + D[2], 748, { w: 4, a: .5, seed: 242 }); g.rect(D[0] + 150, 430, 62, 78, { bg: false, w: 4, a: .7, seed: 243 }); g.line(D[0] + 22, 520, D[0] + 100, 520, { w: 5, c: 'h', seed: 244 }); for (let i = 0; i < 3; i++) g.shape([[D[0] + 28 + i * 25, 522], [D[0] + 46 + i * 25, 522], [D[0] + 52 + i * 25, 610 + 20 * hash(i, 9)], [D[0] + 24 + i * 25, 612]], { f: ['v', 'b', 'r'][i], fa: .5, w: 3, seed: 245 + i }); });
      }
      // the leaf swings inwards
      const w = D[2] * (1 - .86 * L), x1 = D[0] + D[2], sk = 34 * L; g.shape([[x1 - w, D[1] + sk], [x1, D[1]], [x1, D[1] + D[3]], [x1 - w, D[1] + D[3] - sk * .8]], { smooth: false, f: 'h', fa: .55, w: 6, seed: 250 }); if (w > 90) { g.rect(x1 - w + 24, D[1] + 40, w - 48, 170, { bg: false, w: 4, a: .7, seed: 251 }); g.rect(x1 - w + 24, D[1] + 250, w - 48, 200, { bg: false, w: 4, a: .7, seed: 252 }); } g.circle(x1 - w + 20, D[1] + 262, 8, { w: 8, c: 'y', seed: 253 });
      // light falls out, all the way to him
      if (L > .02) { const r = ease(t, OPEN, OPEN + .8, 'out'); g.shape([[D[0], 868], [D[0] + D[2], 868], [D[0] + D[2] - 60 - 200 * r, 1160], [D[0] - 860 * r, 1160]], { bg: false, smooth: false, c: null, f: WARM, fa: .34 * L }); g.glow(1248, 620, 560, WARM, .5 * L); g.glow(1020 - 120 * r, 860, 560, WARM, .26 * L); }
      g.rect(D[0] - 40, 868, D[2] + 80, 20, { f: 'g', fa: .4, w: 5, seed: 254 });
    }, { a });
  }
  const leftover = (g, a) => { if (a > .01 && CHALK.burnStorm) g.at(0, 0, () => CHALK.burnStorm(g, 5.35, { noFill: 1, skip: 3 }), { a }); };
  function shotDoor(g, t) {
    leftover(g, .5);
    g.shape(ell(GX - 20, 590, 560, 420), { c: null, bga: .8 });
    doorway(g, t);
    const o = ease(t, OPEN, OPEN + .6, 'io');
    // him: too tired to ring twice
    const w0 = { ...P.slump, turn: .72, lx: .8, ly: -.1, nod: .25, eye: .5, bag: 1, lh: [-34, 96], rh: [36, 96] };
    const pose = track(t, [[DOOR, { ...w0, rh: [72, 18], rb: 1 }], [5.8, { ...w0, rh: [78, 12], rb: 1 }], [5.9, { ...w0, rh: [73, 14], rb: 1 }], [6.2, w0], [6.35, { ...w0, eye: .25, nod: 0 }], [6.8, { ...w0, eye: .8, nod: -.05, browA: 1, browY: .4, smile: -.5, tilt: .05 }], [7.1, { ...w0, eye: .9, nod: -.05, browA: 1.1, browY: .5, smile: -.65, tilt: .1 }], [7.5, { ...w0, eye: .85, nod: 0, browA: 1.2, browY: .5, smile: -.8, tilt: .16, lean: .12, hx: 6 }]]);
    pose.sh = (pose.sh || 0) + Math.sin(t * 3) * .15;
    // her: opens, sees, drops the cloth, comes
    const mk = [[OPEN, { turn: -.6, lx: -.5, eye: .9, smile: .1, lh: [-20, 60], rh: [46, 40], rb: -1 }], [6.62, { turn: -.6, lx: -.8, eye: .9, smile: .1, lh: [-20, 60], rh: [46, 40], rb: -1 }], [6.8, { turn: -.65, lx: -.9, eye: 1.3, browY: 1.1, browA: .6, smile: 0, open: .35, sh: .7, lh: [-26, 58], rh: [48, 44], rb: -1 }, 'out'], [6.98, { turn: -.65, lx: -.9, eye: 1.25, browY: 1, browA: 1, smile: .1, open: .3, sh: .6, lh: [-30, 62], rh: [50, 56], rb: -1 }]];
    const go = ease(t, 7.02, 7.5, 'in'), mx = lerp(1236, 1086, go); let mp = track(t, mk);
    if (t > 7.0) mp = blend(mp, { ...gait((t - 7) * 2.1, .25, -1), turn: -.7, lx: -.9, eye: 1.05, browA: 1.1, browY: .5, smile: .45, open: .2, lh: [-92, 4], rh: [-66, 34], lb: -1, rb: -1, lean: -.16 }, ease(t, 7.0, 7.22));
    if (o > .02) g.clip(t < 7.12 ? rect(1130, 352, Math.max(1, 236 * .86 * clamp(o)), 520) : rect(-200, -200, 2400, 1500), () => act(g, mx, 868, { who: 'mom', s: HS, pose: mp, onR: t < 6.95 ? q => TOWEL(q, 2, 6, 0) : null }));
    if (t >= 6.95) { const f = map(t, 6.95, 7.3); TOWEL(g, 1262 + 10 * f, lerp(702, 862, f * f), f); }
    act(g, 838, GY, { s: HS, pose, energy: .02, bag: true });

  }

  // =============== 3. the hug ===============
  // Local units like the actors, origin = ground between them. him left, her right.
  const hugJ = (t, q) => { const b = Math.sin(t * 1.7) * 1.2, c = q.come, k = q.sink; return {
    b, hHip: [-50 - 7 * (1 - c), -110], hSh: [lerp(-40, -20, k) - 6 * (1 - c), lerp(-208, -197, k) + b * .6], hHead: [lerp(-26, -14, k) - 8 * (1 - c), lerp(-278, -234, k) + b * .7], hTilt: lerp(.08, .40, k),
    mHip: [52 + 46 * (1 - c), -99], mSh: [44 + 42 * (1 - c), -191 + b * .4], mHead: [lerp(80, 74, k) + 34 * (1 - c), -261 + b * .5], mTilt: -.22 - .1 * k }; };
  const HUGM = (o, t, q, x, y, s) => {                    // cut their silhouettes out of the real cloth, so that it passes behind them
    const J = hugJ(t, q); o.save(); o.translate(x, y); o.scale(s, s); o.globalCompositeOperation = 'destination-out'; o.lineCap = o.lineJoin = 'round'; o.fillStyle = o.strokeStyle = '#000';
    const L = (w, ...P) => { o.lineWidth = w; o.beginPath(); P.forEach((p, i) => i ? o.lineTo(...p) : o.moveTo(...p)); o.stroke(); }, C = (p, r) => { o.beginPath(); o.arc(p[0], p[1], r, 0, 7); o.fill(); };
    C([J.hHead[0] - 4, J.hHead[1] - 6], 63); C(J.mHead, 56); C([J.mHead[0] + 2, J.mHead[1] - 58], 22); L(76, J.hHip, [J.hSh[0], J.hSh[1] + 22]); L(74, J.mHip, [J.mSh[0], J.mSh[1] + 24]); L(66, J.mHip, [J.mHip[0], -40]); L(26, [-62, -100], [-66, -8], [-84, -4]); L(28, [-34, -100], [-30, -8]); L(28, [46, -60], [44, -6]); L(28, [72, -60], [76, -6]); o.restore();
  };
  function hug(g, x, y, s, t, q) {
    const { arms = 1, energy = 0, come = 1, sink = 1 } = q, J = hugJ(t, q), Y = mix('g', 'y', clamp(energy * 1.15)), ya = lerp(.07, .62, energy), pat = Math.sin(t * 2.3);
    g.at(x, y, () => {
      const leg = (a, k, f, c, d, sd) => { g.tube([a, k, f], 31, { f: c, fa: .34, seed: 600 + sd }); g.shape([[f[0] - 13, f[1] - 5], [f[0] + 12, f[1] - 6], [f[0] + (d > 0 ? 27 : 14), f[1] + 5], [f[0] + (d > 0 ? 27 : 13), f[1] + 12], [f[0] - (d > 0 ? 14 : 27), f[1] + 12], [f[0] - (d > 0 ? 14 : 27), f[1] + 5]], { f: 'w', fa: .7, w: 4, seed: 604 + sd }); };
      // his legs, her legs and skirt. She is on tiptoe
      leg([J.hHip[0] - 12, -110], [-64, -58], [-72, -10], 'b', 1, -1); leg([J.hHip[0] + 14, -110], [-30, -58], [-32, -10], 'b', 1, 1);
      const th = 7 * come; leg([J.mHip[0] + 12, -92], [J.mHip[0] + 16, -50], [J.mHip[0] + 22, -12 - th], 'v', -1, 3); leg([J.mHip[0] - 12, -92], [J.mHip[0] - 10, -50], [J.mHip[0] - 6, -12 - th], 'v', -1, 5);
      const mh = J.mHip; g.shape([[mh[0] - 25, -112], [mh[0] + 25, -112], [mh[0] + 37, -44], [mh[0] + 2, -39], [mh[0] - 34, -44]], { f: 'v', fa: .4, seed: 642 });
      // her far arm goes round behind him (drawn first), its fingers show on his back later
      g.tube(ik([J.mSh[0] - 10, J.mSh[1] + 12], [J.hSh[0] - 44, J.hSh[1] + 46], 62, 62, 1), 26, { f: 'o', fa: .42, seed: 660 });
      // his body, folded over her
      const a = J.hSh, h = J.hHip, T = (u, v) => { const dx = h[0] - a[0], dy = h[1] - a[1], d = Math.hypot(dx, dy), nx = -dy / d, ny = dx / d; return [lerp(a[0], h[0], v) - nx * -u, lerp(a[1], h[1], v) - ny * -u]; };
      g.shape([T(40, -.1), T(34, -.34), T(4, -.42), T(-26, -.2), T(-30, .1), T(4, .26)], { f: Y, fa: ya * .7, seed: 644 });
      g.shape([T(26, -.06), T(39, .08), T(40, .5), T(35, 1.08), T(0, 1.14), T(-33, 1.08), T(-35, .5), T(-36, .1), T(-24, -.05)], { f: Y, fa: ya, seed: 646 });
      g.line(...T(6, .2), ...T(7, .44), { w: 3.4, seed: 649 }); g.line(...T(-10, .2), ...T(-10, .48), { w: 3.4, seed: 650 });
      // her fingers on his back
      for (let i = 0; i < 4; i++) g.tube([[a[0] - 47, a[1] + 34 + i * 9], [a[0] - 34, a[1] + 32 + i * 9.6 + pat * .5]], 12, { f: 's', fa: .74, lw: 3.2, seed: 662 + i });
      // her body
      const m = J.mSh; g.tube([[m[0] + 8, m[1] + 8], [lerp(m[0] + 8, J.mHead[0], .55), lerp(m[1], J.mHead[1], .55)]], 25, { f: 's', fa: .56, seed: 645 });
      g.shape([[m[0] - 22, m[1] - 1], [m[0] - 34, m[1] + 12], [mh[0] - 32, m[1] + 54], [mh[0] - 31, -101], [mh[0], -96], [mh[0] + 31, -101], [m[0] + 40, m[1] + 52], [m[0] + 39, m[1] + 20], [m[0] + 27, m[1] + 3]], { f: 'o', fa: .42, seed: 647 });
      for (let i = 0; i < 3; i++) g.stroke([[m[0] + 12 + i * 2, m[1] + 62 + i * 7], [m[0] + 24 + i * 2, m[1] + 60 + i * 7]], { w: 3, a: .5, seed: 652 + i });
      // his near arm: hangs, then slowly finds her back and holds on
      const S1 = [a[0] - 8, a[1] + 16], hang = [a[0] - 6, a[1] + 112], hold = [m[0] + 34, m[1] + 42 + b2(t)], up = E.io(clamp(arms)), H1 = [lerp(hang[0], hold[0], up) + 30 * Math.sin(up * Math.PI), lerp(hang[1], hold[1], up) + 10 * Math.sin(up * Math.PI)];
      g.tube(ik(S1, H1, 56, 58, up < .04 ? 1 : 1), 28, { f: Y, fa: ya, seed: 611 });
      if (up < .6) g.shape(ell(H1[0], H1[1], 11.5), { f: 's', fa: .74, w: 4, seed: 615 });
      else { g.shape(ell(H1[0], H1[1], 12, 11), { f: 's', fa: .74, w: 4, seed: 615 }); const gr = 3 * map(arms, .9, 1); for (let i = 0; i < 4; i++) g.tube([[H1[0] + 3, H1[1] - 9 + i * 6.5], [H1[0] + 15 - gr, H1[1] - 11 + i * 7]], 9.5, { f: 's', fa: .74, lw: 2.8, seed: 666 + i }); }
      // his head on her shoulder
      const he = J.hHead; g.at(he[0], he[1], () => actorHead(g, { ...POSE, ...q.face }, { ...CAST.me, pods: false }, energy), { r: J.hTilt });
      // her near arm over it: shoulder, elbow under his chin, hand on the back of his head
      const up2 = E.io(map(q.sink, .1, .9)), pal = [he[0] - lerp(38, 50, up2) + pat * 1.8 * up2, he[1] + lerp(72, -27, up2) + pat * 5 * up2]; const c0 = [m[0] - 18, m[1] + 12], open = 1 - come, hd = [pal[0] - 4 + 30 * open, pal[1] + 12 + 20 * open];
      g.tube(ik(c0, hd, 80, 80, -1), 29, { f: 'o', fa: .46, seed: 612 });
      g.shape([[c0[0] - 12, c0[1] - 13], [c0[0] + 16, c0[1] - 14], [c0[0] + 24, c0[1] + 6], [c0[0] - 2, c0[1] + 14]], { bg: true, f: 'o', fa: .46, c: null, seed: 613 });
      // palm on the back of his head, fingers together and laid over his hair
      g.at(hd[0] + 5 * up2, hd[1] - 2 * up2, () => {
        for (let i = 0; i < 4; i++) { const a2 = -1.72 + i * .15, l = [27, 32, 32, 26][i], fx = -8 + i * 6.6; g.tube([[fx, -8], [fx + Math.cos(a2) * l * .55, -8 + Math.sin(a2) * l * .55], [fx + Math.cos(a2) * l + 3, -8 + Math.sin(a2) * l]], 10.5, { f: 's', fa: .78, lw: 3, seed: 670 + i }); }
        g.shape([[-12, 6], [-14, -8], [-3, -13], [13, -11], [14, 5], [1, 12]], { f: 's', fa: .74, w: 4, seed: 614 }); g.wipe([[-9, -13], [11, -12], [10, -4], [-9, -4]], .9); g.shape([[-10, -14], [12, -13], [11, -3], [-10, -3]], { bg: false, f: 's', fa: .74, c: null, seed: 615 });
      }, { r: .78 * up2 });
      // her head last: cheek in his hair
      const me = J.mHead; g.at(me[0], me[1], () => actorHead(g, { ...POSE, ...q.mface }, MOM, 1), { r: J.mTilt });
    }, { s });
  }
  const MOM = { ...CAST.mom, browC: [104, 66, 52] };
  const b2 = t => Math.sin(t * 1.7) * 1.5;
  const FACE = t => { const base = { turn: .62, lx: .2, ly: .3, bag: .9 }; return track(t, [[HUG, { ...base, eye: 1.15, browA: 1, browY: .9, smile: -.5, open: .16 }], [7.9, { ...base, eye: 1.0, browA: 1.2, browY: .7, smile: -.6 }], [8.05, { ...base, eye: 1.0, browA: 1.3, browY: .6, smile: -.75 }], [8.24, { ...base, eye: 0, browA: 1.35, browY: 0, smile: -.85, nod: .2 }], [8.6, { ...base, eye: 0, browA: 1.35, browY: -.3, smile: -.8, nod: .4 }], [9.8, { ...base, eye: 0, browA: 1.2, browY: -.1, smile: -.4, nod: .4 }], [12, { ...base, eye: 0, browA: .7, browY: 0, smile: .05, nod: .4, bag: .7 }], [14.6, { ...base, eye: 0, browA: .4, browY: .1, smile: .3, nod: .4, bag: .6 }]]); };
  const MFACE = t => ({ turn: -.5, happy: 1, browA: lerp(1.2, .7, map(t, 8, 13)), browY: .3, smile: lerp(.35, .75, map(t, 7.8, 10)), blush: .5, nod: .3 });
  const HQ = t => ({ come: ease(t, HUG - .06, HUG + .26, 'back'), sink: ease(t, 7.75, 8.7, 'sine'), arms: map(t, 8.45, 9.55), energy: lerp(0, .12, map(t, 9, 14.5)), face: FACE(t), mface: MFACE(t) });
  const SPIRAL = [[1268, 868], [1130, 900], [1090, 330], [900, 300], [820, 640], [840, 900]].concat(Array.from({ length: 150 }, (_, i) => { const k = i / 149, a = 2.1 + k * 3.1 * 6.283, rx = lerp(250, 1165, k), ry = lerp(330, 800, k); return [960 + Math.cos(a) * rx, 600 + Math.sin(a) * ry]; }), [[2500, 1500]]);
  const wipeK = t => { const k = map(t, WIPE, WIPED); return clamp(.62 * k + .38 * E.sine(k) + .006 * Math.sin(k * 60) * (1 - k)); };
  function shotHug(g, t, S) {
    const q = HQ(t), rock = -7 * Math.sin(map(t, HUG, HUG + .5) * Math.PI) * (1 - map(t, HUG, HUG + .5));
    if (t < WIPED) {
      leftover(g, .55);
      g.shape(ell(GX, 590, 430, 400), { c: null, bga: .8 }); doorway(g, t, .9); TOWEL(g, 1272, 862, 1);
      // the backpack slid off him
      g.at(752, 868, () => { g.shape([[-44, 0], [-50, -60], [-34, -96], [30, -98], [48, -62], [44, 0]], { f: 'r', fa: .4, w: 6, seed: 680 }); g.rect(-28, -44, 56, 34, { bg: false, w: 4, seed: 681 }); g.arc(-2, -98, 18, 16, 180, 360, { w: 5, seed: 682 }); }, { r: -.1 });
    }
    // the cold light of the leftovers goes with them
    const gone = ease(t, 11.2, 13.6, 'sine'); if (gone > 0) { const c = g.gl; c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = `rgba(0,0,0,${gone})`; c.fillRect(-900, -600, 4000, 2600); c.restore(); }
    S.cloth(wipeK(t), { path: SPIRAL, dry: .0 });
    if (t > WIPE) HUGM(g.ob, t, q, GX + rock, GY, HS);
    hug(g, GX + rock, GY, HS, t, q);
    const w = ease(t, 10.5, 13.8); g.glow(1040, 560, lerp(620, 800, w), WARM, lerp(.30, .46, w)); if (w > 0) g.glow(985, 886, 560, WARM, .55 * w, 74);
  }

  // =============== 4. at the table ===============
  function meInBlanket(g, t, en) {       // origin = seat centre, floor at y = 52
    const look = t > 17.1 && t < 18.0, sip = ease(t, 15.9, 16.4) * (1 - ease(t, 17.0, 17.4)), br = Math.sin(t * 2) * .8;
    const pose = { ...P.sit, turn: look ? -.62 : -.4, nod: .3 - .2 * sip, lx: look ? -.9 : -.3, ly: .3, eye: (sip > .5 ? 0 : .8) * blink(t, .4), happy: sip > .5 ? .9 : 0, browA: .35, browY: .25, smile: lerp(.25, .75, map(t, 15.4, 18)), blush: .5 * map(t, 15.6, 17.5), bag: .45, tilt: -.05 + .04 * Math.sin(t * 1.1), lh: [-26, 62], rh: [26, 62], hy: 52 };
    act(g, 0, 52, { s: .95, pose, energy: en });
    const B = { f: 'v', fa: .42, w: 4.4 };
    for (const d of [-1, 1]) { const L = [[d * 15, -118 + br], [d * 34, -112 + br], [d * 53, -88 + br], [d * 63, -30], [d * 66, 22], [d * 46, 34], [d * 31, 24], [d * 33, -40], [d * 20, -92]]; g.shape(L, { ...B, seed: 700 + d }); g.clip(curve(L, true), () => { for (let i = 0; i < 4; i++) { g.line(d * 5, -92 + i * 32, d * 72, -82 + i * 34, { w: 5, c: 'p', a: .7, seed: 703 + i }); } g.line(d * 38, -120, d * 46, 40, { w: 5, c: 'y', a: .6, seed: 708 }); }); for (let i = 0; i < 5; i++) g.line(d * (24 + i * 9), 30, d * (24 + i * 9) + 1, 40, { w: 3, c: 'v', seed: 710 + i }); }
    g.at(-4, lerp(-34, -112, sip), () => { X.tea(g, 0, 10, { s: .46, t, steam: 1 - .5 * sip }); for (const d of [-1, 1]) g.shape(ell(d * 12, -8, 9.5, 10.5), { f: 's', fa: .78, w: 3.6, seed: 716 + d }); }, { r: -.12 * sip });
  }
  function dad(g, t) {                   // origin = his chest behind the table. The paper is a good excuse
    const peek = t < 15.7 ? 0 : t < 17.35 ? ease(t, 15.7, 16.0) : 1 - ease(t, 17.35, 17.5, 'out'), back = ease(t, 18.05, 18.35), k = Math.max(peek, back);
    act(g, 0, 176, { who: 'dad', s: .98, legs: false, pose: { hy: 0, turn: .42 * k, lx: .95 * k, ly: k ? -.05 : .8, nod: .35 - .3 * k, eye: blink(t, 1.7), browY: .15 + .75 * k, browA: .1 + .35 * k, smile: .2 + .5 * k, lh: [-62, 44], rh: [62, 44 + 8 * k], tilt: .05 * k } });
    g.at(0, -4 + 9 * k, () => {
      g.shape([[-70, -38], [0, -30], [70, -38 + 16 * k], [68, 62], [0, 70], [-68, 62]], { smooth: false, f: 'w', fa: .22, w: 4, seed: 730 }); g.line(0, -30, 0, 70, { w: 3, seed: 731 }); g.text('gazete', -61, -8, { h: 21, w: 3, seed: 732, r: .1 });
      for (let i = 0; i < 4; i++) { g.line(-60, 8 + i * 12, -10, 14 + i * 12, { w: 2.4, a: .7, seed: 733 + i }); g.line(10, -2 + 8 * k + i * 15, 58, -8 + 8 * k + i * 15, { w: 2.4, a: .7, seed: 738 + i }); }
      g.shape(ell(-69, 14, 10, 11), { f: 's', fa: .78, w: 3.6, seed: 744 }); g.shape(ell(69, 14 + 6 * k, 10, 11), { f: 's', fa: .78, w: 3.6, seed: 745 });
    });
  }
  function shotTable(g, t, S) {
    S.cloth(1, { dry: map(t, 14.2, 21) });
    const en = lerp(.12, .6, E.sine(map(t, 15.2, 18.6)));
    CHALK.momHome?.(g, 1270, 1010, { s: 1.62, t, phone: null, light: 1, steam: 1, full: .6, full2: 0, momS: .95, momPose: { turn: .62, lx: .8, ly: .1, smile: .8, browA: .5, browY: .3, blush: .5, happy: t > 16.6 && t < 17.5 ? 1 : 0, tilt: .1 + .03 * Math.sin(t * 1.4), lh: [-14, 70], rh: [40, 58], rb: -1 }, sit: q => { q.at(-146, -118, () => dad(q, t)); meInBlanket(q, t, en); } });
    g.text('eve geldim.', 128, 520, { h: 116, w: 10.5, p: map(t, 15.35, 16.3), seed: 750 });
  }

  // =============== 5. his old bed ===============
  function shotBed(g, t, S) {
    S.cloth(1, { dry: map(t, 14.2, 21) });
    const u = t - BED, br = Math.sin(u * 1.75), G = fine(g, .62);
    // wall: things a boy leaves behind
    g.line(-100, 700, 2020, 694, { w: 5, a: .5, seed: 760 });
    g.at(1590, 300, () => {                                // poster: a little race car
      g.rect(-150, -20, 300, 230, { f: 'b', fa: .14, w: 5, seed: 761 }); for (let i = 0; i < 4; i++) g.line(-128, 62 + i * 22, -96 + i * 7, 62 + i * 22, { w: 4, a: .7, seed: 770 + i });
      g.shape([[-88, 128], [-84, 100], [-46, 94], [-20, 66], [30, 66], [56, 94], [100, 102], [112, 128]], { smooth: false, f: 'r', fa: .6, w: 5, seed: 762 }); g.shape([[-28, 94], [-12, 76], [24, 76], [40, 94]], { smooth: false, f: 'b', fa: .4, w: 4, seed: 763 });
      g.shape([[-104, 92], [-70, 92], [-70, 82], [-104, 82]], { smooth: false, f: 'r', fa: .6, w: 4, seed: 764 }); for (const x of [-50, 70]) { g.shape(ell(x, 130, 21), { f: 'g', fa: .3, w: 6, seed: 765 + x }); g.circle(x, 130, 8, { w: 4, seed: 766 + x }); } g.line(-126, 154, 126, 152, { w: 4, seed: 769 });
    }, { r: .03 });
    g.at(1812, 340, () => { for (let i = 0; i < 5; i++) { g.line(-14, -i * 62 + 250, 26 + (i % 2) * 14, -i * 62 + 250, { w: 5, a: .8, seed: 772 + i }); g.text(String(7 + i * 2), 46, -i * 62 + 262, { h: 32, a: .8, seed: 778 + i }); } g.line(-14, 280, -14, -40, { w: 5, seed: 785 }); });
    g.at(1318, 318, () => {
      const Y = { f: 'y', fa: .5, w: 6 }; g.line(0, -34, 0, 6, { w: 8, c: 'h', seed: 830 }); g.circle(0, -38, 7, { w: 7, c: 'h', seed: 831 });
      for (const d of [-1, 1]) g.tube([[d * 48, 48], [d * 74, 130], [d * 70 + d * 3 * Math.sin(t * 1.3), 214]], 42, { f: 'y', fa: .5, lw: 6, seed: 832 + d });
      g.shape([[-30, 26], [0, 4], [30, 26], [58, 44], [54, 130], [56, 236], [0, 244], [-56, 236], [-54, 130], [-58, 44]], { ...Y, seed: 835 }); g.shape([[-34, 40], [-20, 6], [0, -4], [20, 6], [34, 40], [0, 62]], { ...Y, seed: 836 });
      g.stroke([[-32, 218], [-26, 168], [26, 168], [32, 218]], { w: 4.6, seed: 837 }); g.line(-10, 60, -13, 112, { w: 4.6, seed: 838 }); g.line(10, 60, 13, 120, { w: 4.6, seed: 839 });
    }, { r: .02 * Math.sin(t * 1.3) });
    // bed: headboard left, pillow, blanket like a small mountain
    g.rect(120, 470, 44, 620, { f: 'h', fa: .45, w: 7, seed: 790 }); g.shape(ell(142, 456, 30), { f: 'h', fa: .5, w: 6, seed: 791 });
    g.shape([[180, 760], [1990, 750], [2010, 1140], [170, 1140]], { smooth: false, f: 'w', fa: .10, w: 6, seed: 792 });
    g.shape([[190, 800], [170, 690], [260, 640], [520, 612], [720, 640], [790, 720], [772, 812], [620, 842], [330, 846]], { f: 'w', fa: .34, w: 7, seed: 793 }); g.stroke([[250, 700], [300, 690], [330, 712]], { w: 4, a: .6, smooth: true, seed: 794 }); g.stroke([[690, 676], [716, 700], [712, 734]], { w: 4, a: .6, smooth: true, seed: 795 });
    const talk = t > 19.2 && t < 20.75 ? .12 + .14 * Math.abs(Math.sin(t * 7.3)) * (noise(t * 3, 3) > -.5 ? 1 : 0) : 0, sm = ease(t, 20.9, 21.5);
    g.at(560, 640 + br * 2.4, () => actorHead(G, { ...POSE, turn: .3, nod: .25, eye: 0, happy: 0, browY: .15 + .1 * talk, browA: .3, smile: .3 + .5 * sm, open: talk, blush: .55, bag: .25 * (1 - sm), hair: .1 }, { ...CAST.me, pods: false }, .7), { s: 2.75, r: -1.16 });
    const top = v => 760 - 64 * Math.sin(clamp((v - 640) / 900) * 3.1) * (1 + .055 * br) - 6 * br;
    const Q = [[690, 1150], [655, 960], [664, 838 + br * 2], [742, 790 + br * 2.4]]; for (let i = 0; i <= 8; i++) { const v = 860 + i * 145; Q.push([v, top(v) - 26 * hash(i, 6)]); } Q.push([2060, 1150]);
    g.shape(Q, { f: 'b', fa: .34, w: 7.5, seed: 800 }); g.clip(curve(Q, true), () => { for (let i = 0; i < 6; i++) g.stroke([[800 + i * 225, 640], [770 + i * 232, 860], [800 + i * 240, 1160]], { w: 11, c: 'w', a: .28, smooth: true, seed: 801 + i }); for (let i = 0; i < 3; i++) g.stroke([[640, 890 + i * 104], [1100, 838 + i * 112 - 5 * br], [2060, 880 + i * 104]], { w: 11, c: 'y', a: .35, smooth: true, seed: 808 + i }); });
    // his hand holds the hem
    g.stroke([[668, 846 + br * 2], [800, 806 + br * 2.4], [940, 790 + br * 3]], { w: 9, smooth: true, seed: 812 }); for (let i = 0; i < 4; i++) g.tube([[826 + i * 27, 786 + br * 2.6 - i * 4], [830 + i * 27, 826 + br * 2.6 - i * 4]], 27, { f: 's', fa: .74, lw: 5, seed: 814 + i });
    g.text('bi sonraki dönem böyle yapmıcam.', 960, 196, { h: 92, al: 'c', w: 8.4, p: map(t, 19.1, 20.7), seed: 820, r: -.008 });
  }

  CHALK.film.scenes.home = {
    look(t, S) {
      const jig = noise(t * 9, 40) * 1.6;
      if (t < 3.125) return { cam: { x: 960, y: 548 + jig, z: lerp(1.03, 1.1, E.sine(map(t, 0, 3.2))), r: 0 }, amb: [.2, .235, .36], ghost: 1.05, vig: .75, dust: .3, fade: ease(t, 0, .35, 'sine') };
      if (t < DOOR) return { cam: { x: lerp(990, 1030, E.sine(map(t, 3.125, DOOR))), y: 548 + jig * 2, z: lerp(1.05, 1.16, E.sine(map(t, 3.125, DOOR))), r: .008 * Math.sin(t) }, amb: [.2, .23, .33], ghost: .4, vig: .8, dust: .3 };
      if (t < HUG) { const k = ease(t, OPEN, OPEN + .7), a = lerp(.13, .24, k); return { cam: S.cams(t, [[DOOR, { x: 1010, y: 580, z: 1.14 }], [HUG, { x: 1000, y: 580, z: 1.3 }]], 'sine'), amb: [a * 1.02, a, a * lerp(1.5, 1.05, k)], ghost: .9, vig: .8, dust: .5 }; }
      if (t < KITCHEN) {
        const k = ease(t, 10.4, 13.6);
        return { cam: S.cams(t, [[HUG, { x: 975, y: 492, z: 2.0, r: 0 }], [9.8, { x: 972, y: 478, z: 2.42, r: -.012 }], [11.5, { x: 960, y: 552, z: 1.02, r: 0 }], [13.2, { x: 960, y: 552, z: 1.05 }], [KITCHEN, { x: 964, y: 590, z: 1.34 }]]), amb: [lerp(.27, .34, k), lerp(.255, .3, k), lerp(.25, .26, k)], ghost: lerp(.5, 1.3, ease(t, 9.9, 11.2)), vig: lerp(.75, .6, k), dust: .6, sun: [.62 * ease(t, 11.4, 14.2, 'sine'), 1010, 560, 85], sunC: [1, .74, .44] };
      }
      if (t < BED) return { cam: S.cams(t, [[KITCHEN, { x: 960, y: 548, z: 1.0 }], [BED, { x: 968, y: 566, z: 1.07 }]], 'sine'), amb: [.27, .26, .27], vig: .62, ghost: 0, dust: .7 };
      const d = ease(t, BED, 21, 'sine'); return { cam: S.cams(t, [[BED, { x: 960, y: 552, z: 1.05 }], [22.5, { x: 930, y: 548, z: 1.0 }]], 'sine'), amb: [lerp(.42, .54, d), lerp(.43, .54, d), lerp(.45, .5, d)], sun: [.95, 640 + (t - BED) * 14, 620, 30], sunC: [1, .84, .58], vig: .5, ghost: 0, dust: 1.5 };
    },
    draw(g, t, S) {
      if (t < 3.125) shotBus(g, t); else if (t < DOOR) shotWindow(g, t); else if (t < HUG) shotDoor(g, t); else if (t < KITCHEN) shotHug(g, t, S); else if (t < BED) shotTable(g, t, S); else shotBed(g, t, S);
    },
  };
  Object.assign(CHALK, { homeTable: { meInBlanket, dad } });
})();
