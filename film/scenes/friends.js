// friends: ten quiet seconds at a desk, seven and a half seconds of why he can not say no, and the sea.
(() => {
  const { act, actorHead, CAST, P, F, props: X, E, ease, map, clamp, lerp, hash, noise, ell, rect, curve, blend, Pen, mix } = CHALK;
  const B = .625, frac = x => x - Math.floor(x), since = (t, q) => t >= q ? t - q : 99;
  const CUT = 5.625, BOOM = 10, YANK = 10.3125, PARTY = 10.625, SEA = 17.5;
  const S1 = (P, u) => { const x = clamp(u) * (P.length - 1), i = Math.min(P.length - 2, x | 0), k = x - i; return [lerp(P[i][0], P[i + 1][0], k), lerp(P[i][1], P[i + 1][1], k)]; };

  function hand(g, x, y, a, { s = 1, spread = .32, curl = 0, seed = 6000, side = 1 } = {}) {
    g.at(x, y, () => {
      g.tube([[-2, 10 * side], [8, 27 * side], [20, 31 * side]], 15, { f: 's', fa: .66, lw: 3.6, seed: seed + 9 });
      for (let i = 0; i < 4; i++) { const q = (i - 1.5) * spread, L = 40 - 5 * Math.abs(i - 1.4); g.tube([[8 * Math.cos(q), 9 * (i - 1.5)], [L * .62 * Math.cos(q), 9 * (i - 1.5) + L * .5 * Math.sin(q)], [L * Math.cos(q + curl), 9 * (i - 1.5) + L * Math.sin(q + curl)]], 14.5, { f: 's', fa: .66, lw: 3.6, seed: seed + i }); }
      g.shape(ell(0, 0, 21, 20), { f: 's', fa: .7, w: 4, seed: seed + 5 }); g.wipe(ell(9, 0, 12, 14)); g.shape(ell(8, 0, 14, 15), { bg: false, f: 's', fa: .7, c: null, seed: seed + 6 });
    }, { r: a, s });
  }

  // ================= 1. the desk. Local units, origin = floor under him =================
  function desk(g, t, big) {
    const br = Math.sin(t * 2), sit = 1 - ease(t, 0, .34, 'in'), land = Math.exp(-since(t, .34) * 7) * Math.cos(since(t, .34) * 20), tw = map(t, 2.3, 5.1);
    let p = { ...P.sit, lh: [-46, 40], rh: [46, 40], hy: 52 - 40 * sit + 6 * land, sh: .25 * br * .4, turn: 0 }, inHand = false, face = {};
    // what he does, second by second
    if (t < 1.15) face = { eye: 1, browY: .4, smile: .5, lx: 0, ly: .3 };
    else if (t < 2.05) { const k = Math.sin(map(t, 1.15, 2.05) * Math.PI), j = Math.sin(t * 24) * 3 * k; p.lh = [lerp(-46, -14, k), 40 - 22 * k + j]; p.rh = [lerp(46, 14, k), 40 - 22 * k - j]; face = { browA: -.6, browY: .1, smile: .75, sh: .5 * k }; }   // rubs his hands
    else if (t < 2.9) face = { browA: -.5, browY: -.1, nod: .6, ly: .8, smile: .1 };                       // reads. for 0.8 seconds
    else if (t < 5) { const d = lerp(-.95, .95, tw); face = { eye: .8, turn: d * .7, lx: d, nod: .1, ly: .25, browY: .35, browA: .3, smile: -.2, sh: -.7 * map(t, 2.9, 3.4) }; }        // watches the only thing that moves
    else if (t < CUT) face = { eye: 1.3, turn: .5, lx: .9, ly: .5, nod: .2, browY: 1.1, smile: .5, sh: .5 };
    if (t >= CUT) {
      inHand = true; const toBook = ease(t, 6.72, 6.86) * (1 - ease(t, 7.24, 7.36)), del = map(t, 7.75, 7.95), joy = ease(t, 8.6, 9.2), sent = ease(t, 9.69, 9.8);
      const tap = (t > 5.8 && t < 6.6) || (t > 8.8 && t < 9.45) ? Math.abs(Math.sin(t * 38)) : t > 7.8 && t < 8.4 ? Math.abs(Math.sin(t * 50)) : 0;
      p.rh = [90, 0 - 5 * tap]; p.lh = [lerp(-46, -40, joy), lerp(40, 38, joy)];
      const glance = t > 8.44 && t < 8.7 ? Math.sin((t - 8.44) / .26 * 6.28) : 0;                       // is anybody watching?
      face = { turn: lerp(.45, -.12, toBook) - glance * .5, lx: lerp(.5, -.1, toBook) - glance, nod: lerp(.35, .7, toBook), ly: lerp(.6, 1, toBook), eye: lerp(.95, .85, toBook), browA: lerp(-.45, .95, Math.max(toBook, del)) * (1 - joy), browY: lerp(-.1, .55, Math.max(toBook, joy)), smile: lerp(lerp(-.05, -.5, toBook), .95, joy), blush: .5 * joy, sh: .4 * joy + .5 * sent };
      if (t > 9.69) { face.happy = E.out(map(t, 9.69, 9.8)); face.open = .5; }
    }
    if (t >= BOOM) { inHand = false; face = { eye: 1.35, happy: 0, browY: 1.2, smile: .8, open: .8, turn: .3, hair: .5 }; p.rh = [92, -10]; p.lh = [70, 6]; p.sh = .8; }
    if ((t % 2.7) > 2.6 && t < CUT) face.eye = 0;
    p = { ...p, ...face };
    // chair, him, desk, things on it
    g.shape(X.rrect(-46, -196, 92, 120, 14), { smooth: false, f: 'h', fa: .3, w: 4.5, seed: 6100 }); g.line(-38, -80, -46, 0, { w: 8, c: 'h', seed: 6101 }); g.line(38, -80, 46, 0, { w: 8, c: 'h', seed: 6102 });
    if (t < YANK) act(g, 0, 0, { pose: p, energy: lerp(.55, .8, map(t, 8.6, 10)), onR: inHand ? () => X.phone(g, 2, -26, { s: .38, r: .12, c: 'p', glow: .5 }) : null });
    X.desk(g, 0, -124, { w: 580, h: 100 }); X.lamp(g, -232, -126, { s: .86, on: t < BOOM ? .8 : .3 });
    X.mug(g, 208, -126, { s: .58, t, steam: .8 }); X.stack(g, -132, -126, 2, { w: 92, s: .72, seed: 866 });
    const plea = t >= CUT && t < BOOM ? ease(t, 6.76, 6.9) : 0, fly = since(t, YANK) < 9 ? E.out(map(t, YANK, YANK + .3)) : 0;
    g.at(-14 - 90 * fly, -127 - 210 * fly, () => { X.book(g, 0, 0, { w: 178, h: 52, lines: plea < .5 }); if (plea >= .5) for (const d of [-1, 1]) { const b = t % 1.9 > 1.8; g.shape(ell(d * 42, -26, 10, b ? 2 : 12), { f: 'w', fa: 1, w: 2, jit: .4, seed: 6110 + d }); if (!b) g.wipe(ell(d * 42 + (t < 9 ? 3 : 0), -28, 5.4, 6)); g.line(d * 30, -44, d * 54, -40, { w: 4, seed: 6112 + d }); if (t > 9.3) g.stroke([[d * 48, -12], [d * 49, -6 + 9 * frac(t * 1.2)]], { c: 'b', w: 5, seed: 6114 + d }); } }, { r: -.9 * fly });
    if (!inHand && t < BOOM) { const bz = t > 5 ? Math.exp(-frac((t - 5) / .3125) * 3) : 0; g.at(128 + bz * Math.sin(t * 90) * 2, -126, () => X.phone(g, 0, -44, { s: .4, r: .08, on: t > 5 ? 1 : .15, c: 'p', shake: bz })); }
    return p;
  }
  function tumble(g, t) {                                  // chalk tumbleweed, the only guest
    const k = map(t, 2.3, 5.1); if (k <= 0 || k >= 1) return; const x = lerp(-90, 2010, k), b = Math.abs(Math.sin(k * 21)), y = 890 - 92 * b;
    g.at(x, y, () => { for (let i = 0; i < 7; i++) g.stroke(Array.from({ length: 8 }, (_, j) => { const a = j * 2.6 + i * 1.37 + hash(i * 9 + j, 5) * .7, r = 58 * (j % 3 ? .72 + .36 * hash(i * 9 + j, 4) : .3); return [Math.cos(a) * r, Math.sin(a) * r]; }), { smooth: true, w: 4.4, c: i % 2 ? 'h' : 'w', a: .95, seed: 6130 + i }); }, { r: k * 26, sy: 1 - .14 * (1 - b) });
    g.stroke([[x - 38, 952], [x + 38, 952]], { w: 4, a: .3 * (1 - b), seed: 6139 }); for (let i = 0; i < 3; i++) g.line(x - 90 - i * 46, y - 20 + i * 22, x - 140 - i * 52, y - 20 + i * 22, { w: 3, a: .35, seed: 6140 + i });
  }
  function wideDesk(g, t) {
    g.stroke([[60, 952], [1860, 950]], { w: 4.5, a: .55, seed: 6150 });
    tumble(g, t); g.at(1360, 950, () => desk(g, t), { s: .66 }); g.glow(1330, 850, 380, 'y', .32);
    const s = Math.floor(t / B), a = s * .5236 * 2 + .5236 * 2 * E.back(map(frac(t / B), 0, .16)) - 1; X.clock(g, 1660, 226, 62, 21.4); g.line(1660, 226, 1660 + Math.sin(a) * 48, 226 - Math.cos(a) * 48, { c: 'r', w: 3.4, seed: 6151 });
    g.glow(620, 390, 720, 'w', .2, 260); g.text('tamam. bu sefer oturdum.', 170, 330, { h: 78, w: 6.6, p: map(t, .45, 1.6), seed: 6160 });
    g.text('onlarsız oda çok sessiz.', 170, 462, { h: 78, w: 6.6, p: map(t, 2.65, 3.85), seed: 6170 });
    if (t >= 5) X.bubble(g, 1462, 806, 'geliyo musun?', { h: 50, c: 'p', f: 'p', fa: .14, k: E.back(map(t, 5, 5.2)) });
  }
  const NO = 'yok ders çalışıcam', YES = '5 dkya ordayım';
  function nearDesk(g, t) {
    const X0 = 600, Y0 = 1122, sc = 2.3, sh = t >= BOOM ? 10 * Math.sin(t * 80) * Math.exp(-(t - BOOM) * 5) : 0;
    g.at(X0 + sh, Y0, () => desk(g, t, true), { s: sc });
    g.glow(X0 + 150, Y0 - 420, 460, 'p', .5); if (t < BOOM) { g.glow(1330, 300, 620, 'p', .34, 300); g.glow(1500, 560, 640, t > 9.69 ? 'y' : 'b', .42, 300); }
    // the chat
    const rise = ease(t, 9.69, 9.86, 'back');
    if (t < BOOM + .02) {
      X.bubble(g, 1052, 372 - 30 * rise, 'geliyo musun?', { h: 66, c: 'p', f: 'p', fa: .16, k: 1 });
      let s = ''; if (t < 7.75) s = NO.slice(0, Math.round(NO.length * map(t, 5.78, 6.62))); else if (t < 8.4) s = NO.slice(0, Math.round(NO.length * (1 - map(t, 7.78, 8.36) ** 1.6))); else s = YES.slice(0, Math.round(YES.length * map(t, 8.78, 9.44)));
      const cur = t < 9.69 && (t * 3.2 | 0) % 2 === 0 ? '|' : ''; const on = t > 9.69;
      g.at(1810, 640 - 40 * rise, () => { X.bubble(g, 0, 0, (s || ' ') + (on ? '' : cur || ' '), { h: 66, c: on ? 'y' : 'w', f: on ? 'y' : null, fa: .2, side: 1, seed: 898 }); if (on) for (const d of [0, 18]) g.stroke([[-46 + d, 26], [-38 + d, 36], [-20 + d, 12]], { w: 5, c: 'b', seed: 6180 + d }); }, { s: 1 + .1 * Math.exp(-since(t, 9.69) * 9) });
    }
  }
  const CC = ['p', 'm', 'v', 'y', 'o', 'b'];
  function confetti(g, t, t0, n, seed = 0, wide = 2100) { for (let i = 0; i < n; i++) { const life = 1.5 + 1.4 * hash(i, 31 + seed), u = (t - t0) / life + hash(i, 32 + seed), q = frac(u); if (u < hash(i, 32 + seed)) continue; const x = -90 + wide * hash(i, 33 + seed + Math.floor(u)) + Math.sin(t * 3 + i) * 34, y = -60 + 1180 * q, a = t * (4 + 6 * hash(i, 34)) + i, w = 15 * Math.cos(a); g.line(x - w, y - 5 * Math.sin(a * .7), x + w, y + 5 * Math.sin(a * .7), { c: CC[i % 6], w: 11, a: .95, taper: 0, jit: .3, seed: 6200 + i }); } }
  function boom(g, t) {                                     // colour breaks into the room
    const u = t - BOOM; if (u < 0) return; const x = 690, y = 660;
    for (let i = 0; i < 5; i++) { const r = E.out(map(u, i * .035, .5 + i * .05)) * (560 + i * 260); if (r > 4) g.circle(x, y, r, { c: CC[i], w: 26 * (1 - map(u, .1, .6)) + 3, a: 1 - map(u, .3, .62), seed: 6230 + i }); }
    X.burst(g, x, y, 200 + 900 * u, 420 + 2600 * u, 30, { c: 'y', w: 13, a: 1 - map(u, .2, .6), rot: .1, seed: 6240 }); for (let i = 0; i < 6; i++) g.glow(200 + i * 320, 300 + (i % 2) * 460, 560, CC[i], .75 * E.out(map(u, 0, .12)) * (.6 + .4 * Math.sin(t * 20 + i * 2)));
    for (let i = 0; i < 44; i++) { const a = hash(i, 41) * 6.28, r = E.out(map(u, 0, .7)) * (300 + 1000 * hash(i, 42)), q = t * 9 + i; g.line(x + Math.cos(a) * r - 14 * Math.cos(q), y + Math.sin(a) * r * .7 - 6 + 260 * u * u, x + Math.cos(a) * r + 14 * Math.cos(q), y + Math.sin(a) * r * .7 + 6 + 260 * u * u, { c: CC[i % 6], w: 12, taper: 0, seed: 6250 + i }); }
    // three arms come in from the right and take him
    const off = E.in(map(t, YANK, PARTY - .02)) * 1900;
    let J = null; if (t >= YANK) { const k = map(t, YANK, YANK + .12); for (let i = 0; i < 9; i++) g.line(300 + off * .5 - 300, 420 + i * 62, 620 + off, 420 + i * 62, { c: 'y', w: 9, a: .55 * k, seed: 6300 + i }); J = act(g, 660 + off, 1010 - 120 * k, { s: 2.3, r: .75 * k, energy: 1, pose: { ...F.panic, smile: .9, open: .9, browA: .4, lh: [40, -60], rh: [92, -34], lb: 1, rb: 1, lf: [-60, -30], rf: [-20, -8], hair: -1 } }); }
    [['p', 812, 690, 60, 0], ['m', 760, 810, 150, .05], ['v', 712, 446, -150, .1]].forEach(([c, tx, ty, dy, d], i) => {
      const k = E.back(map(u, d, d + .2)), G = J && [J.rh, J.lh, J.sc][i], m = J ? map(t, YANK, YANK + .08) : 0, hx = J ? lerp(tx + off, G[0], m) : lerp(2300, tx, k), hy = J ? lerp(ty, G[1] - (i === 2 ? 30 : 0), m) : lerp(ty + dy, ty, k); if (k <= 0) return; const w = Math.sin(t * 26 + i) * 14 * (1 - map(u, d, d + .3)); g.tube([[hx + 1700, ty + dy * 1.4], [hx + 700, ty + dy * .9 + w * 3], [hx + 260, ty + dy * .3 - w * 2], [hx + 30, hy]], 66, { f: c, fa: .55, lw: 6, seed: 6320 + i }); hand(g, hx, hy, Math.PI + .1 * i, { s: 1.7, spread: .28, curl: u > d + .16 ? -.7 : .1, seed: 6330 + i * 14, side: -1 });
    });
  }

  // ================= 2. the party =================
  const FL = 936, LINE = 15.625, ORDER = ['f3', 'f2', 'me', 'f1'], SPOT = [470, 770, 1080, 1420], ROW = [630, 845, 1062, 1282];
  const jump = (t, h) => { const p = frac(t / B); return [-4 * h * p * (1 - p), 1 - .13 * Math.exp(-p * 10) + .05 * Math.sin(Math.PI * p)]; };   // lands on the beat
  const HAPPY = { ...F.happy, open: .85, browY: .9 };
  const STYLE = {
    f1: t => { const a = t / B * 6.283, d = Math.sin(a / 2); return { h: 74, pose: { ...HAPPY, open: 1, lh: [-88 + 22 * Math.cos(a), -6 + 84 * Math.sin(a)], rh: [88 + 22 * Math.cos(a + 2.4), -6 + 84 * Math.sin(a + 2.4)], lb: Math.sin(a) > .1 ? 1 : -1, rb: Math.sin(a + 2.4) > .1 ? -1 : 1, tilt: .32 * Math.sin(a), nod: .5 * Math.cos(a), hair: Math.cos(a), lf: [-30 - 26 * Math.max(0, d), -46 * Math.max(0, d)], rf: [30 + 26 * Math.max(0, -d), -46 * Math.max(0, -d)] } }; },   // windmill
    f2: t => { const a = t / B * Math.PI, d = Math.sin(a), e = Math.sin(a * 2); return { h: 26, pose: { ...HAPPY, happy: frac(t / 2.5) > .6 ? 1 : 0, eye: .9, smile: 1, open: .4, hx: d * 26, lean: -d * .2, tilt: d * .28, turn: d * .5, hair: -Math.cos(a) * 1.2, lh: [-70 + 8 * e, 34 - 14 * d], rh: [56 + 26 * d, -80 + 8 * e], lb: 1, rb: 1, lf: [-28 + 10 * d, 0], rf: [28 + 10 * d, -10 * Math.max(0, d)] }, onR: g => X.phone(g, 0, -24, { s: .36, r: .2 * d, c: 'b', glow: .7 }) }; },   // sways, films everything
    f3: t => { const b = t / B, k = Math.floor(b) % 4, q = frac(b), up = Math.sin(Math.PI * Math.min(1, q * 1.25)), L = k === 1 || k === 3; return { h: L ? 14 : 30, pose: { eye: .72, browA: -.55, browY: -.15, smile: -.12, lean: .05 * Math.sin(b * Math.PI), tilt: 0, sh: .5, lh: [-84, -58 + 12 * Math.sin(b * 12.566)], rh: [98, 8], lb: -1, rb: 1, lf: [-22 + (k === 1 ? 44 * up : 0), k === 1 ? -44 * up : 0], rf: [22 - (k === 3 ? 44 * up : 0), k === 3 ? -44 * up : 0], lk: k === 1 ? -1 : 1, rk: k === 3 ? 1 : -1 }, onL: g => mendil(g, t) }; },   // halay, deadly serious
    me: (t, w = 1) => { const a = t / B * Math.PI, d = Math.sin(a), e = Math.abs(Math.sin(a)); const shy = { smile: .5, browY: .5, browA: .3, eye: 1, lh: [-40 - 8 * d, 50], rh: [40 - 8 * d, 50], lx: d, hx: 8 * d, lean: .04 * d }, wild = { ...HAPPY, open: 1, blush: .6, hx: 22 * d, lean: .16 * d, tilt: -.22 * d, hair: d, lh: [-78 - 14 * d, -56 - 34 * d], rh: [78 - 14 * d, -56 + 34 * d], lb: -1, rb: 1, lf: [-30, -34 * Math.max(0, d)], rf: [30, -34 * Math.max(0, -d)] }; return { h: lerp(10, 92, w), pose: blend(shy, wild, w) }; },
  };
  function mendil(g, t) {                                     // a halay needs a handkerchief
    const a = t / B * 6.283, th = -1.75 + .95 * Math.sin(a), L = [], R = []; let x = 0, y = 0;
    for (let i = 0; i <= 9; i++) { const q = th - Math.sin(a - i * .55) * (i / 9) * 1.15, w = 6 + 25 * E.sine(Math.min(1, i / 6)) * (.8 + .2 * Math.sin(a * 2 - i)); if (i) { x += Math.cos(q) * 16; y += Math.sin(q) * 16; } L.push([x - Math.sin(q) * w, y + Math.cos(q) * w]); R.push([x + Math.sin(q) * w, y - Math.cos(q) * w]); }
    g.shape([...L, ...R.slice().reverse()], { smooth: true, f: 'w', fa: .8, w: 4.4, seed: 6400 }); for (const k of [.16, .84]) g.stroke(L.slice(2).map((p, i) => [lerp(p[0], R[i + 2][0], k), lerp(p[1], R[i + 2][1], k)]), { smooth: true, c: 'r', w: 6, seed: 6410 + k * 10 }); g.stroke([L[8], [(L[8][0] + R[8][0]) / 2, (L[8][1] + R[8][1]) / 2], R[8]], { smooth: true, c: 'r', w: 6, seed: 6405 });
  }
  const DARK = [34, 38, 58];
  const BODY = curve([[-66, 40], [-62, -130], [-30, -166], [30, -166], [62, -130], [66, 40]], true, 16);
  // plain canvas paths instead of pen strokes: forty people have to be cheap
  function crowd(g, t, { y = 900, n = 17, s = 1, seed = 0, amp = 46, rim = 1, low = 0 } = {}) {
    const cx = g.c, dark = CHALK.rgb(DARK, .97);
    for (let i = 0; i < n; i++) {
      const h1 = hash(i, 51 + seed), h2 = hash(i, 52 + seed), p = frac(t / B + h1 * .16), x = -60 + i * (2040 / (n - 1)) + (h2 - .5) * 46, z = s * (.86 + .3 * h1), yy = y - amp * 4 * p * (1 - p) * (.6 + .6 * h2), col = CHALK.rgb(mix(DARK, CC[(i + Math.floor(t / B)) % 6], .85 * rim)), w = Math.sin(t / B * Math.PI + i), j = k => noise(g.boil * 3.7 + k, i + seed) * 1.6;
      g.at(x, yy, () => {
        cx.save(); cx.lineCap = cx.lineJoin = 'round'; cx.strokeStyle = col; cx.fillStyle = dark;
        if (h2 > (low ? .62 : .35)) for (const d of [-1, 1]) if (d > 0 || h1 > .4) { cx.beginPath(); cx.moveTo(d * 42, -150); cx.quadraticCurveTo(d * (84 + 10 * w) + j(1), -222, d * (52 + 26 * w * d) + j(2), -300 + j(3)); cx.strokeStyle = col; cx.lineWidth = 29; cx.stroke(); cx.strokeStyle = dark; cx.lineWidth = 22; cx.stroke(); }
        cx.strokeStyle = col; cx.lineWidth = 4; cx.beginPath(); BODY.forEach((q, k) => k ? cx.lineTo(q[0] + j(k * .3), q[1]) : cx.moveTo(q[0], q[1])); cx.closePath(); cx.fill(); cx.stroke(); cx.beginPath(); cx.ellipse(w * 6 + j(5), -214 + j(6), 44, 48, 0, 0, 6.2832); cx.fill(); cx.stroke(); cx.restore();
      }, { s: z });
    }
  }
  const note = (g, x, y, s, c, a, seed) => g.at(x, y, () => { g.shape(ell(0, 0, 15, 11), { f: c, fa: .9, c, w: 4, seed }); g.stroke([[13, -2], [13, -66], [40, -52], [40, -34]], { c, w: 6, seed: seed + 1 }); }, { s, a });
  function club(g, t) {
    const b = t / B, hit = Math.exp(-frac(b) * 4), n = Math.floor(b);
    for (let i = 0; i < 7; i++) { const x0 = 120 + i * 280, a = .42 * Math.sin(t * 1.7 + i * 1.3) + .12 * Math.sin(t * 4 + i), c = CC[(i + n) % 6]; g.at(x0, -90, () => { g.glow(0, 640, 118, c, .92 * (.66 + .34 * hit), 700); g.line(-10, 40, -78, 1150, { c, w: 3, a: .16, seed: 6560 + i }); g.line(10, 40, 78, 1150, { c, w: 3, a: .16, seed: 6570 + i }); }, { r: a }); g.glow(x0 + 700 * Math.sin(-a), 965, 230, c, .55 * (.5 + .5 * hit), 62); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + t * .5, r = 330 + 420 * hash(i, 61); g.glow(960 + Math.cos(a) * r * 1.25, 330 + Math.sin(a) * r * .55, 34, 'w', .42, 24); }
    g.glow(960, 660, 900, 'w', .28 + .06 * hit, 460); g.glow(960, 420, 1300, CC[n % 6], .30 * hit);
    // disco ball
    g.line(960, -60, 960, 62, { w: 4, seed: 6580 }); g.shape(ell(960, 128, 68), { f: 'w', fa: .25, w: 5, seed: 6581 }); for (let i = -2; i < 3; i++) g.arc(960, 128, Math.max(6, 68 * Math.abs(Math.sin(i * .5 + frac(t * .6) * .5))), 66, i < 0 ? 90 : -90, i < 0 ? 270 : 90, { w: 2.6, a: .7, seed: 6582 + i }); for (let i = -1; i < 2; i++) g.arc(960, 128 + i * 32, i ? 58 : 68, 9, 0, 180, { w: 2.6, a: .7, seed: 6588 + i }); X.star(g, 924, 96, 30 + 22 * hit, { c: 'w', w: 5 });
    // light bulbs on a string
    for (let k = 0; k < 2; k++) { const P0 = curve(k ? [[900, -10], [1300, 150], [1700, 110], [2000, 10]] : [[-80, 10], [250, 120], [620, 150], [1020, -10]], false, 30); g.stroke(P0, { w: 3, a: .8, raw: true, seed: 6590 + k }); for (let i = 1; i < 9; i++) { const q = S1(P0, i / 9), on = (i + n) % 2; g.shape(ell(q[0], q[1] + 20, 11, 14), { f: CC[(i + k) % 6], fa: on ? .95 : .35, c: CC[(i + k) % 6], w: 3, seed: 6594 + i + k * 10 }); if (on) g.glow(q[0], q[1] + 22, 60, CC[(i + k) % 6], .6); } }
    // speakers
    for (const d of [-1, 1]) g.at(960 + d * 884, FL, () => { g.rect(-104, -470, 208, 470, { f: 'g', fa: .22, w: 6, seed: 6620 + d }); for (const [y, r] of [[-130, 78], [-330, 62]]) { const R = r * (1 + .12 * hit); g.shape(ell(0, y, R), { f: 'g', fa: .3, w: 5, seed: 6623 + d + r }); g.shape(ell(0, y, R * .42), { f: 'w', fa: .25, w: 4, seed: 6626 + d + r }); } for (let i = 0; i < 2; i++) { const q = frac(b) * .9 + i * .3; if (q < 1) g.arc(-d * 60, -250, 110 + q * 120, 150 + q * 120, d > 0 ? 145 : -35, d > 0 ? 215 : 35, { c: CC[n % 6], w: 6, a: .7 * (1 - q), seed: 6630 + i + d }); } }, { sy: 1 + .03 * hit });
  }
  function party(g, t) {
    const b = t / B; club(g, t); crowd(g, t, { y: 852, n: 17, s: .92, amp: 34, rim: .55 }); crowd(g, t, { y: 930, n: 14, s: 1.08, seed: 3, amp: 44, rim: .8 });
    g.stroke([[-60, FL + 6], [1980, FL + 4]], { w: 5, a: .5, seed: 6650 });
    for (let i = 0; i < 7; i++) { const q = frac(t * .55 + i / 7); note(g, 120 + ((i * 283) % 1700) + Math.sin(t * 2 + i) * 40, 640 - 560 * q, 1.1, CC[i % 6], Math.sin(Math.PI * q), 6660 + i * 2); }
    const inn = 1 - E.out(map(t, PARTY, 11.2)), S0 = 1.72;
    if (t < LINE) {
      const wild = ease(t, 11.7, 12.4), ord = [0, 1, 3, 2];
      for (const i of ord) {
        const w = ORDER[i], st = w === 'me' ? STYLE.me(t, wild) : STYLE[w](t), [jy, sq] = jump(t, st.h); let pose = st.pose, x = SPOT[i], y = FL + jy, r = 0, onL = st.onL, onR = st.onR;
        if (inn > .002) {                                      // they slide in with him, still pulling
          x = SPOT[i] - 1500 * inn; const k = map(inn, 0, .35), g0 = CHALK.gait(t * 2.6 + i * .3, 1, 1);
          pose = blend(st.pose, w === 'me' ? { ...F.panic, smile: .7, open: .9, browA: .5, lean: -.42, lh: [40, -30], rh: [98, -10], lb: 1, rb: 1, lf: [70, -8], rf: [104, -4], hair: -1, turn: .5 } : { ...g0, ...HAPPY, turn: .7, ...(w === 'f1' ? { lh: [-92, 20], lb: 1 } : { rh: [94, 20], rb: -1 }) }, k); y = FL + jy * (1 - k); if (k > .5) onL = onR = null;
        }
        const J = act(g, x, y, { who: w, s: S0, pose, energy: 1, onL, onR, r }); shadow(g, x, FL, jy, i);
        if (w === 'me') { g.glow(x, y - 330, 300, 'y', .24); if (wild > .4) sweat(g, J.head, t); }
      }
    } else {
      // shoulder to shoulder, one jump, one body
      const last = t > 16.875, p = frac(b), slow = last ? map(t, 16.875, SEA) : p, pp = last ? .5 * E.out(slow) + .02 : p, h = last ? 210 : 150, jy = -4 * h * pp * (1 - pp), air = 4 * pp * (1 - pp), sq = last ? 1 : 1 - .12 * Math.exp(-p * 10), n = Math.floor(b), d = n % 2 ? 1 : -1, k = E.back(map(t, LINE - .02, LINE + .3)), sway = Math.sin(b * Math.PI) * 16 * (last ? 0 : 1);
      g.glow(960, 620, 720, 'y', .35);
      ORDER.forEach((w, i) => {
        const x = lerp(SPOT[i], ROW[i], k) + sway, kick = (i % 2 ? 1 : -1) * d, pose = { ...HAPPY, open: 1, blush: .5, hx: 0, lean: .05 * Math.sin(b * Math.PI), tilt: .16 * Math.sin(b * Math.PI + i * .8), lh: [-98, i === 0 ? -66 : -6 - 10 * air], rh: [98, i === 3 ? -72 + 14 * Math.sin(t * 20) : -6 - 10 * air], lb: -1, rb: 1, lf: [-24 - 34 * air - (kick > 0 ? 22 * air : 0), -30 * air - (kick > 0 ? 34 * air : 0)], rf: [24 + 34 * air + (kick < 0 ? 22 * air : 0), -30 * air - (kick < 0 ? 34 * air : 0)], lk: air > .12 ? -1 : 1, rk: air > .12 ? 1 : -1, hair: .5 * Math.sin(b * 6.28), sh: .6 };
        if (w === 'f3') Object.assign(pose, last ? {} : { happy: 0, eye: .75, browA: -.55, browY: -.1, smile: -.1, open: 0 });   // even he smiles, on the last jump
        act(g, x, FL + jy + (sq < 1 ? 8 : 0), { who: w, s: S0, pose, energy: 1, arms: 'back', onL: i === 0 ? () => mendil(g, t) : null }); shadow(g, x, FL, jy, i);
      });
      if (last) for (let i = 0; i < 12; i++) g.line(520 + i * 80, FL - 20, 520 + i * 80, FL - 20 - 90 * (1 - slow) - 30, { w: 6, a: .8 * (1 - slow), seed: 6720 + i });
    }
    crowd(g, t, { y: 1300, n: 9, s: 1.5, seed: 7, amp: 30, rim: .5, low: 1 }); confetti(g, t, PARTY - 1.4, 46);
    if (Math.exp(-frac(b) * 12) > .3 && t > 11.2) for (let i = 0; i < 6; i++) { const q = frac(b), x = (t < LINE ? 300 : 520) + i * 180; g.stroke([[x - 26, FL + 12], [x - 40 - 90 * q, FL - 8 - 60 * q]], { w: 5, a: .8 * (1 - q * 5), seed: 6740 + i }); }
  }
  const shadow = (g, x, y, jy, i) => g.stroke([[x - 62 - jy * .12, y + 12], [x + 62 + jy * .12, y + 12]], { w: 9, a: .35 * (1 + jy / 420), c: 'g', seed: 6700 + i });
  function sweat(g, h, t) { for (let i = 0; i < 7; i++) { const q = frac(t / B + i * .13), a = -Math.PI * (.08 + .84 * i / 6); const x = h[0] + Math.cos(a) * (112 + 110 * q), y = h[1] + Math.sin(a) * (104 + 90 * q) + 120 * q * q; g.stroke([[x, y], [x + Math.cos(a) * 14, y + Math.sin(a) * 14 + 10 * q]], { c: 'b', w: 10, a: 1 - q, seed: 6750 + i }); } }
  function clink(g, t) {                                      // four glasses, one of them tea
    const u = t - 14.375, k = E.in(map(u, -.10, .3125)), hit = since(t, 14.6875), back = Math.exp(-hit * 7) * Math.cos(hit * 24), n = Math.floor(t / B);
    for (let i = 0; i < 6; i++) g.glow(160 + i * 320, 200 + (i % 2) * 700, 620, CC[(i + n) % 6], .7); g.glow(960, 520, 520, 'w', .5 + (hit < 1 ? .5 * Math.exp(-hit * 6) : 0)); crowd(g, t, { y: 1010, n: 12, s: 1.3, amp: 30, rim: .5 });
    if (hit < 1) { X.burst(g, 960, 480, 130 + hit * 700, 240 + hit * 1500, 22, { c: 'y', w: 12, a: 1 - hit * 2.6, seed: 6800 }); }
    const G = [['v', -1, -.55, -330, 690], ['m', -1, .42, -350, 250], ['y', 1, -.42, 350, 250], ['p', 1, .55, 330, 690]];
    G.forEach(([c, d, r, ox, oy], i) => {
      const x = 960 + d * lerp(800, 104, k) + d * 26 * (1 - back) * (hit < 1), y = lerp(oy + (oy > 480 ? 160 : -90), i === 0 || i === 3 ? 586 : 404, k), sx = x + d * 90, up = i === 1 || i === 2;
      g.tube([[x + d * 1000, y + (up ? -330 : 420)], [x + d * 430, y + (up ? -120 : 190)], [sx, y + 40]], 112, { f: c, fa: .58, lw: 7, seed: 6810 + i });
      g.at(x, y, () => {
        if (i === 0) X.tea(g, 0, 96, { s: 2.3, t, full: .8 }); else { const f = ['', 'w', 'w', 'o'][i], sl = Math.sin(t * 22) * 9 * (hit < 1 ? 1 - hit : .4); g.shape([[-56, -96], [56, -96], [46, 96], [-46, 96]], { smooth: false, w: 6, seed: 6820 + i }); g.shape([[-51, -46 + sl], [0, -46], [51, -46 - sl], [44, 90], [-44, 90]], { bg: false, smooth: false, f, fa: i === 3 ? .75 : .6, c: null, seed: 6824 + i }); if (i !== 3) { for (let q = 0; q < 5; q++) g.circle(-38 + q * 19, -50 + (q % 2) * 7 - sl * (q - 2) * .3, 10, { w: 4, seed: 6828 + q + i * 6 }); g.text('ayran', 0, 44, { h: 34, al: 'c', c: 'b', w: 4.5, seed: 6840 }); } }
        for (let q = 0; q < 4; q++) g.tube([[d * 66, -34 + q * 27], [d * 20, -38 + q * 27], [-d * 34, -32 + q * 27]], 27, { f: 's', fa: .68, lw: 4.4, seed: 6844 + q + i * 6 }); g.shape(ell(d * 74, 6, 34, 56), { f: 's', fa: .68, w: 5, seed: 6870 + i });
      }, { r: r * (.5 + .5 * k), s: 1.22 });
    });
    if (hit < 1) for (let i = 0; i < 16; i++) { const a = -Math.PI * (.1 + .8 * hash(i, 71)), v = 500 + 700 * hash(i, 72), x = 960 + Math.cos(a) * v * hit, y = 430 + Math.sin(a) * v * hit + 1900 * hit * hit; g.shape(ell(x, y, 9 + 9 * hash(i, 73)), { f: i % 3 ? 'w' : 'o', fa: .8, c: i % 3 ? 'w' : 'o', w: 3, seed: 6880 + i }); }
    if (hit < 1) X.star(g, 960, 470, 170 * Math.exp(-hit * 3), { c: 'w', w: 10 });
  }

  // ================= 3. the sea =================
  const HZ = 520, WALL = 852, DUSK = [64, 58, 100];
  function minaret(g, x, h, p, seed, w = 9) { if (p > 0) g.shape([[x - w / 2, HZ], [x - w / 2, HZ - h], [x, HZ - h - 26], [x + w / 2, HZ - h], [x + w / 2, HZ]], { smooth: false, c: null, f: DUSK, fa: .8, a: p, seed: seed + 2 }); g.stroke([[x - w / 2, HZ], [x - w / 2, HZ - h], [x, HZ - h - 26], [x + w / 2, HZ - h], [x + w / 2, HZ]], { w: 3.4, p, seed, jit: .4 }); if (p > .9) for (const q of [.62, .84]) g.line(x - w * .9, HZ - h * q, x + w * .9, HZ - h * q, { w: 3.4, seed: seed + 1, jit: .4 }); }
  const domeP = (x, y, r, k = .82) => ell(x, y, r, r * k, 180, 360);
  function mass(g, P0, p, seed, c = 'v') { if (p <= 0) return; g.shape(P0, { smooth: false, c: null, f: DUSK, fa: .8, bga: p, a: p, seed }); g.stroke(P0, { w: 4, p, seed: seed + 1, jit: .5 }); }
  // From Kadıköy the old city lies to the west, so this is a sunset: full gold first, then dusk and the first stars (the next scene is 04:52, dark)
  const sun = t => 1 - .68 * E.sine(map(t, 19, 22.5));
  function skyline(g, t) {
    const p = i => ease(t, 17.55 + i * .2, 18.35 + i * .2, 'sine');
    // low roofs of the old city, one line
    const R = [[40, HZ]]; for (let i = 0; i <= 44; i++) { const x = 60 + i * 26, h = 16 + 26 * hash(i, 81) + 34 * Math.exp(-(((x - 640) / 330) ** 2)); R.push([x, HZ - h], [x + 26, HZ - h]); } R.push([1240, HZ]);
    g.shape(R, { smooth: false, c: null, f: DUSK, fa: .7, a: p(0), seed: 7000 }); g.stroke(R, { w: 3, a: .75, p: p(0), seed: 7001, jit: .4 });
    // Sultanahmet: six minarets
    for (const [i, x] of [[0, 300], [1, 338], [2, 520], [3, 558]]) minaret(g, x, i % 3 ? 128 : 104, p(1), 7010 + i * 3); mass(g, [[352, HZ], [352, HZ - 38], ...domeP(382, HZ - 38, 26), [402, HZ - 58], ...domeP(429, HZ - 62, 46), [456, HZ - 58], ...domeP(476, HZ - 38, 26), [506, HZ - 38], [506, HZ]], p(1), 7030); minaret(g, 318, 88, p(1), 7024, 7); minaret(g, 540, 88, p(1), 7027, 7); if (p(1) > .95) g.line(429, HZ - 100, 429, HZ - 116, { w: 3, seed: 7032 });
    // Ayasofya: broad and calm
    for (const [i, x] of [[0, 634], [1, 664], [2, 812], [3, 842]]) minaret(g, x, i % 3 ? 96 : 84, p(2), 7040 + i * 3, 12); mass(g, [[676, HZ], [676, HZ - 44], ...domeP(700, HZ - 44, 22, .7), [716, HZ - 62], ...domeP(738, HZ - 66, 44, .74), [760, HZ - 62], ...domeP(776, HZ - 44, 22, .7), [800, HZ - 44], [800, HZ]], p(2), 7056);
    // Topkapi tower, Galata
    mass(g, [[925, HZ], [925, HZ - 74], [936, HZ - 74], [944, HZ - 112], [952, HZ - 74], [962, HZ - 74], [962, HZ]], p(3), 7064); mass(g, [[1128, HZ], [1128, HZ - 104], [1120, HZ - 110], [1130, HZ - 122], [1150, HZ - 172], [1170, HZ - 122], [1180, HZ - 110], [1172, HZ - 104], [1172, HZ]], p(4), 7070); if (p(4) > .9) for (let i = 0; i < 3; i++) g.line(1138 + i * 11, HZ - 96, 1138 + i * 11, HZ - 84, { w: 3, seed: 7074 + i });
    // Haydarpasa, on this side of the water
    const hy = HZ + 34, W = 340, x0 = 1478, q = p(5); if (q > 0) {
      const O = [[x0 + 6, hy], [x0 + 6, hy - 118], [x0 - 4, hy - 122], [x0 + 28, hy - 192], [x0 + 60, hy - 122], [x0 + 54, hy - 118], [x0 + 70, hy - 124], [x0 + 92, hy - 158], [x0 + 128, hy - 158], [x0 + 136, hy - 176], [x0 + 170, hy - 206], [x0 + 204, hy - 176], [x0 + 212, hy - 158], [x0 + 248, hy - 158], [x0 + 270, hy - 124], [x0 + 286, hy - 118], [x0 + 280, hy - 122], [x0 + 312, hy - 192], [x0 + 344, hy - 122], [x0 + 334, hy - 118], [x0 + 334, hy]];
      g.shape(O, { smooth: false, c: null, f: DUSK, fa: .8, a: q, seed: 7080 }); g.stroke(O, { w: 5, p: q, seed: 7081, jit: .5 });
      if (q > .9) { g.circle(x0 + 170, hy - 170, 11, { w: 4, seed: 7082 }); for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const lit = hash(i * 3 + j, 83) > .55, c = lit ? 'y' : 'w'; g.line(x0 + 78 + i * 23, hy - 104 + j * 34, x0 + 78 + i * 23, hy - 90 + j * 34, { w: lit ? 8 : 5, c, a: lit ? .95 : .5, jit: .3, seed: 7084 + i + j * 9 }); } for (const x of [x0 + 28, x0 + 312]) for (let j = 0; j < 3; j++) g.line(x, hy - 104 + j * 34, x, hy - 88 + j * 34, { w: 7, c: 'y', a: .9, jit: .3, seed: 7112 + j }); }
      g.stroke([[x0 - 70, hy + 2], [1990, hy + 4]], { w: 6, a: .9, p: q, seed: 7118 });
    }
  }
  function ferry(g, x, y, t) {
    g.at(x, y + Math.sin(t * 1.6) * 2.5, () => {
      g.shape([[-150, 0], [-136, 34], [128, 34], [158, -4], [120, 0]], { smooth: false, f: 'w', fa: .3, w: 5, seed: 7130 }); g.shape(rect(-120, -34, 224, 34), { smooth: false, f: 'w', fa: .2, w: 4.5, seed: 7131 }); g.shape(rect(-98, -62, 170, 28), { smooth: false, f: 'w', fa: .2, w: 4.5, seed: 7132 }); g.shape(rect(34, -84, 40, 22), { smooth: false, w: 4, seed: 7133 });
      g.shape([[-26, -62], [-20, -112], [14, -112], [10, -62]], { smooth: false, f: 'y', fa: .8, w: 4.5, seed: 7134 }); g.line(-22, -98, 12, -98, { w: 7, c: 'r', seed: 7135 }); for (let i = 0; i < 9; i++) g.line(-104 + i * 23, -20, -92 + i * 23, -20, { c: 'y', w: 11, a: .95, jit: .3, taper: 0, seed: 7136 + i }); for (let i = 0; i < 6; i++) g.line(-84 + i * 25, -48, -74 + i * 25, -48, { c: 'y', w: 9, a: .9, jit: .3, taper: 0, seed: 7146 + i }); g.line(-130, 16, 132, 16, { w: 4, c: 'r', a: .8, seed: 7152 });
      for (let i = 0; i < 5; i++) { const q = frac(t * .22 + i / 5); g.circle(-4 - 190 * q, -124 - 66 * q, 8 + 22 * q, { w: 5, a: .5 * (1 - q), seed: 7154 + i }); }
      for (let i = 0; i < 4; i++) g.stroke([[-160 - i * 50, 34 + i * 3], [-190 - i * 56, 40 + i * 4]], { w: 5, a: .7 - i * .14, seed: 7160 + i });
    }, { s: .8 });
    for (let i = 0; i < 4; i++) { const f = Math.sin(t * 9 + i * 2), gx = x - 210 - i * 58 + Math.sin(t * .9 + i) * 26, gy = y - 128 - (i % 2) * 46 + Math.sin(t * 1.4 + i * 2) * 14, z = 1 - i * .1; g.stroke([[gx - 26 * z, gy - 11 * f * z], [gx - 10 * z, gy - 9 * z], [gx, gy], [gx + 10 * z, gy - 9 * z], [gx + 26 * z, gy - 11 * f * z]], { smooth: true, w: 5, seed: 7170 + i }); }
  }
  function backView(g, x, y, w, { lean = 0, tilt = 0, dx = 0, dy = 0, br = 0, s = 1.18, hand = 0 } = {}) {   // somebody sitting on the wall, seen from behind
    const k = CAST[w], hc = k.hc, z = s * (k.h || 1), W = 55; g.at(x, y, () => {
      const T = -112 - br * 2;
      for (const d of [-1, 1]) if (hand !== d) g.tube([[d * 32, T + 16], [d * 50, T + 62], [d * 44, -2]], 27, { f: k.top, fa: k.topA, seed: 7200 + d });
      g.shape([[-30, T], [-42, T + 14], [-40, -52], [-42, 6], [42, 6], [40, -52], [42, T + 14], [30, T], [0, T + 6]], { f: k.top, fa: k.topA, w: 4.6, seed: 7203 });
      g.at(dx, T - 60 + dy, () => {
        g.tube([[0, 34], [0, 68]], 26, { f: 's', fa: .5, seed: 7205 }); for (const d of [-1, 1]) { g.shape(ell(d * (W - 1), 10, 10, 14), { f: 's', fa: .6, w: 4, seed: 7206 + d }); if (k.pods) g.shape(ell(d * (W + 2), 17, 4, 7), { f: 'w', fa: 1, w: 2, seed: 7208 + d }); }
        const H = { f: hc, fa: .8, c: hc, w: 4.5, seed: 7212 };
        if (w === 'f2') g.shape([[-W - 5, -18], [-34, -W - 10], [0, -W - 18], [34, -W - 10], [W + 5, -18], [W + 12, 50], [W + 2 + Math.sin(br) * 3, 104], [18, 98], [0, 106], [-20, 98], [-W - 2 + Math.sin(br) * 3, 104], [-W - 12, 50]], H);
        else if (w === 'f1') { g.shape(Array.from({ length: 27 }, (_, i) => { const a = i / 27 * 6.283, r = W + 21 + 7 * Math.sin(i * 2.33); return [Math.cos(a) * r, Math.sin(a) * r * .98 - 8]; }), H); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 12 + i * 5.4; g.arc(Math.cos(a) * r, Math.sin(a) * r - 8, 11, 10, 150, 340, { c: mix(hc, 'r', .45), w: 4, a: .8, seed: 7214 + i }); } }
        else if (w === 'me') { const O = []; for (let i = 0; i <= 11; i++) { const a = Math.PI * (1.02 - 1.04 * i / 11), r = W + (i % 2 ? 21 : 5); O.push([Math.cos(a) * r + (i % 2 ? 5 : 0), -Math.sin(a) * r - 5]); } O.push([W - 2, 24], [40, 44], [30, 32], [18, 52], [4, 36], [-10, 54], [-24, 34], [-40, 46], [-W + 2, 24]); g.shape(O, { ...H, smooth: false }); for (let i = 0; i < 6; i++) g.stroke([[-34 + i * 14, -38 + (i % 2) * 10], [-40 + i * 16, -8], [-34 + i * 13, 20]], { c: mix(hc, 'w', .28), w: 3.4, a: .5, smooth: true, seed: 7224 + i }); }
        else { g.shape([[-W - 1, 14], [-W, -34], [-26, -W - 9], [8, -W - 13], [36, -W - 3], [W, -32], [W + 1, 14], [40, 34], [0, 38], [-40, 34]], H); }
        g.arc(0, -4, W + (w === 'f1' ? 22 : 8), W + (w === 'f1' ? 18 : 6), 205, 335, { c: 'o', w: 4.5, a: .75, seed: 7232 });   // first light on the hair
      }, { r: tilt });
      if (k.hood) { g.shape([[-36, T + 6], [-30, T - 18], [0, T - 8], [30, T - 18], [36, T + 6], [22, T + 44], [0, T + 54], [-22, T + 44]], { f: k.top, fa: .7, w: 4.6, seed: 7234 }); g.arc(0, T + 12, 20, 18, 10, 170, { w: 3.6, a: .7, seed: 7235 }); }
    }, { s: z, r: lean });
  }
  const armOver = (g, a, b, c, k, seed) => { g.tube([a, b, c], 32, { f: k.top, fa: k.topA, lw: 4.6, seed }); g.shape(ell(c[0], c[1], 14, 13), { f: 's', fa: .74, w: 4, seed: seed + 1 }); for (let i = 0; i < 3; i++) g.line(c[0] + 6, c[1] - 7 + i * 7, c[0] + 15, c[1] - 6 + i * 8, { w: 3.4, seed: seed + 2 + i }); };
  function sea(g, t) {
    const k = sun(t), dawn = k, SX = 1310;
    // sky
    g.glow(SX, HZ + 10, 1150, 'o', .22 + .5 * dawn, 330); g.glow(SX, HZ, 520, 'y', .15 + .55 * dawn, 170); g.glow(560, 330, 1000, 'p', .10 + .30 * dawn, 300); g.glow(1500, 200, 1100, 'v', .18 + .12 * dawn, 420); g.glow(960, 760, 1200, 'b', .16, 260); g.glow(SX, 700, 260, 'o', .1 + .5 * dawn, 260);
    const cx = g.c, G = (x0, y0, x1, y1, S) => { const q = cx.createLinearGradient(x0, y0, x1, y1); S.forEach(([k, c, a]) => q.addColorStop(k, CHALK.rgb(c, a))); return q; }, R = (x, y, r, ky, S) => { cx.save(); cx.translate(x, y); cx.scale(1, ky); const q = cx.createRadialGradient(0, 0, 0, 0, 0, r); S.forEach(([k, c, a]) => q.addColorStop(k, CHALK.rgb(c, a))); cx.fillStyle = q; cx.fillRect(-r, -r, 2 * r, r); cx.restore(); };
    if (!CHALK.film.S.noErase) {                              // the rubbed sky leaves no ghost, only the lines do
    cx.save(); cx.fillStyle = G(0, 40, 0, HZ, [[0, [104, 116, 190], .10], [.35, [150, 122, 200], .16 + .14 * dawn], [.68, [240, 130, 160], .14 + .38 * dawn], [.9, [255, 160, 110], .16 + .52 * dawn], [1, [255, 190, 120], .2 + .56 * dawn]]); cx.fillRect(-80, -60, 2080, HZ + 60);
    R(SX, HZ, 640, .42, [[0, [255, 236, 170], .30 + .65 * dawn], [.3, [255, 200, 110], .12 + .5 * dawn], [1, [255, 160, 110], 0]]);
    cx.fillStyle = G(0, HZ, 0, WALL, [[0, [255, 170, 130], .12 + .40 * dawn], [.3, [190, 130, 180], .10 + .24 * dawn], [1, [86, 120, 190], .20]]); cx.fillRect(-80, HZ, 2080, WALL - HZ); cx.restore(); }
    for (let i = 0; i < 26; i++) { const x = hash(i, 91) * 1920, y = 30 + hash(i, 92) * 330, a = (1 - dawn * 1.15) * (.5 + .5 * Math.sin(t * 3 + i * 2)) * (1 - y / 520); if (a > .03) g.circle(x, y, 2.4, { w: 4, a, seed: 7300 + i }); }
    g.shape(ell(250, 170, 34), { bg: false, f: 'w', fa: .7 - .35 * dawn, w: 3, a: 1 - .4 * dawn, seed: 7330 }); g.wipe(ell(266, 162, 30));
    for (let i = 0; i < 11; i++) { const y = 262 + i * 22, x = 120 + hash(i, 93) * 1300 + t * 5, L = 170 + 330 * hash(i, 94), c = ['v', 'p', 'p', 'o', 'o'][Math.min(4, i / 2.4 | 0)]; g.stroke([[x, y], [x + L * .3, y - 7], [x + L * .7, y + 3], [x + L, y - 3]], { smooth: true, c, w: 9 + 9 * hash(i, 95), a: .12 + .55 * dawn * (i / 11 + .25), seed: 7340 + i }); }
    // water: calm strokes, a road of light under the brightest place
    const lineY = i => HZ + 6 + (i / 21) ** 1.35 * (WALL - HZ - 6);
    for (let i = 0; i < 22; i++) { const y = lineY(i), z = i / 21; for (let j = 0; j < 5; j++) { const h = hash(i * 7 + j, 96), x = ((h * 2100 + t * (6 + 16 * z) * (j % 2 ? 1 : -1)) % 2100 + 2100) % 2100 - 90, L = (40 + 150 * hash(i * 7 + j, 97)) * (.4 + z); g.stroke([[x, y], [x + L / 2, y - 3 - 5 * z + 3 * Math.sin(t * 2 + i + j)], [x + L, y]], { smooth: true, c: i < 7 ? mix('b', 'p', dawn * .8) : 'b', w: 3 + 3.4 * z, a: .28 + .22 * z, seed: 7400 + i * 5 + j }); } }
    for (let i = 0; i < 19; i++) { const z = i / 18, y = HZ + 10 + z ** 1.2 * 316, tw = Math.sin(t * 3.4 + i * 1.9), L = (26 + 130 * z) * (.65 + .35 * tw), x = SX + Math.sin(i * 2.7 + t * .9) * (12 + 46 * z); g.stroke([[x - L, y], [x, y - 3], [x + L, y]], { smooth: true, c: i % 3 ? 'y' : 'o', w: 5 + 5 * z, a: (.25 + .7 * dawn) * (.6 + .4 * tw), seed: 7520 + i }); }
    skyline(g, t); g.stroke([[-60, HZ + 1], [1450, HZ]], { w: 4, a: .8, seed: 7550 });
    ferry(g, lerp(250, 470, map(t, SEA, 22.5)), 640, t);
    // the wall
    g.shape([[-80, WALL], [2000, WALL - 4], [2000, 1200], [-80, 1200]], { smooth: false, f: 'g', fa: .13, w: 7, seed: 7560 }); g.line(-80, WALL + 34, 2000, WALL + 31, { w: 4, a: .7, seed: 7561 });
    for (let r = 0; r < 3; r++) { const y = WALL + 34 + r * 74; g.line(-80, y + 74, 2000, y + 72, { w: 4, a: .5, seed: 7562 + r }); for (let i = 0; i < 9; i++) { const x = -60 + i * 250 + (r % 2) * 125 + hash(i, 98 + r) * 50; g.line(x, y, x + 4, y + 73, { w: 4, a: .5, seed: 7570 + i + r * 9 }); } }
    g.text('kadıköy', 1392, 976, { h: 52, c: 'p', w: 6, a: .75, r: -.05, seed: 7600 }); g.stroke([[1402, 1000], [1480, 990], [1590, 984]], { smooth: true, c: 'p', w: 5, a: .7, seed: 7601 });
    // four backs
    const br = Math.sin(t * 1.7), b2 = Math.sin(t * 1.4 + 1), lean = ease(t, 20.6, 21.4);
    cat(g, 634, WALL + 4, t);
    backView(g, 772, WALL + 4, 'f3', { br, lean: .02, tilt: .03 * b2 }); backView(g, 890, WALL + 4, 'f2', { br: b2, tilt: -.16, dx: -10, dy: 4 });
    backView(g, 1006, WALL + 4, 'me', { br, tilt: .03 + .15 * lean, dx: 5 * lean, dy: 2 * lean, hand: 1 });
    backView(g, 1130, WALL + 4, 'f1', { br: b2, lean: -.12, tilt: -.52, dx: -24, dy: 30 });      // gone, on his shoulder
    armOver(g, [1042, WALL - 104], [1100, WALL - 80], [1166, WALL - 56], CAST.me, 7610); armOver(g, [806, WALL - 122], [862, WALL - 104], [920, WALL - 74], CAST.f3, 7620);
    X.zzz(g, 1172, 628, t, { s: .62, c: 'w' });
    // breakfast
    g.at(1236, WALL - 6, () => { g.shape(ell(0, -16, 36, 17), { f: 'h', fa: .7, c: 'o', w: 6, seed: 7630 }); g.shape(ell(0, -17, 14, 6), { w: 4, c: 'o', seed: 7631 }); for (let i = 0; i < 9; i++) g.circle(Math.cos(i * .7) * 25, -16 + Math.sin(i * .7) * 11, 1.6, { w: 3, seed: 7632 + i }); }); for (const x of [1306, 1356]) X.tea(g, x, WALL - 2, { s: .62, t: t + x, steam: 1 });
    if (t > 19.35) g.text('keşke hep böyle kalsa.', 960, 206, { h: 86, al: 'c', w: 7.4, p: map(t, 19.4, 20.8), seed: 7650 });
  }
  function cat(g, x, y, t) {                                   // every wall in kadikoy has one
    const w = Math.sin(t * 1.5), e = Math.sin(t * 5) > .92 ? 5 : 0; g.at(x, y, () => {
      g.tube([[14, -8], [-16, 26], [-14 + 9 * w, 64], [6 + 18 * w, 84]], 14, { f: 'o', fa: .6, seed: 7660 }); g.shape([[-28, 0], [-32, -36], [-19, -70], [19, -70], [32, -36], [28, 0]], { f: 'o', fa: .6, w: 4.5, seed: 7661 }); for (let i = 0; i < 3; i++) g.line(-14, -52 + i * 16, 14, -52 + i * 16, { w: 5, c: 'h', seed: 7663 + i });
      g.at(3 * w, -86, () => g.shape([[-28, 2], [-29, -20], [-25 - e, -46], [-9, -29], [9, -29], [25 + e, -46], [29, -20], [28, 2], [0, 14]], { smooth: false, f: 'o', fa: .6, w: 4.5, seed: 7662 }), { r: .08 * w });
    }, { s: 1.08 });
  }

  // ================= the cut =================
  const SHOT = [[12.5, 1325, 505, 1.55], [13.125, 575, 515, 1.6], [13.75, 775, 520, 1.6], [15.0, 1080, 480, 1.62]];     // f1, f3, f2, him
  CHALK.film.scenes.friends = {
    ghostAt: 21.5,
    look(t, S) {
      const b = t / B, hit = Math.exp(-frac(b) * 6);
      if (t < CUT) { const cam = S.cams(t, [[0, { x: 960, y: 540, z: 1 }], [5, { x: 985, y: 552, z: 1.05 }], [CUT, { x: 1200, y: 640, z: 1.42 }]], t < 5 ? 'sine' : 'in'); return { cam, amb: [.33, .36, .46], vig: .8, ghost: .3 }; }
      if (t < PARTY) { const u = Math.max(0, t - BOOM), w = E.in(map(t, YANK, PARTY)); return { cam: { x: 960 + 100 * w + 16 * Math.sin(t * 70) * Math.exp(-u * 6) * (u > 0), y: 560 + 12 * Math.sin(t * 83) * Math.exp(-u * 6) * (u > 0), z: 1.0 + .05 * map(t, CUT, BOOM) + (u > 0 ? .06 * Math.exp(-u * 7) : 0) }, amb: u > 0 ? [.34, .34, .40] : [.27, .29, .40], vig: u > 0 ? .5 : .7, ghost: .3 }; }
      if (t < SEA) {
        const sw = Math.sin(b * Math.PI), cl = t >= 14.375 && t < 15; let c = { x: 960 + 26 * sw, y: 556 - 10 * hit, z: 1.02 + .035 * hit + .02 * map(t, PARTY, 12.5) };
        const s = SHOT.find(q => t >= q[0] && t < q[0] + B); if (s) c = { x: s[1] + 16 * sw, y: s[2] - 8 * hit, z: s[3] + .06 * hit + .06 * map(t, s[0], s[0] + B) };
        if (cl) c = { x: 960, y: 500 + 10 * hit, z: 1.05 + .06 * Math.exp(-since(t, 14.6875) * 8) };
        if (t >= LINE) c = { x: 960 + 20 * sw * (t < 16.875), y: 520 - 26 * map(t, 16.875, 17.4), z: lerp(1.16, 1.24, map(t, LINE, SEA)) + .04 * hit * (t < 16.875 ? 1 : .3) };
        c.r = (cl ? 0 : .016) * sw * (t < 16.875 ? 1 : .2); const fl = Math.exp(-since(t, PARTY) * 7);
        return { cam: c, amb: [.17 + .4 * fl, .15 + .4 * fl, .25 + .35 * fl], vig: .55, ghost: .12, expo: 1, sat: 1.12, dust: 1.6, drift: .5 };
      }
      const k = sun(t), cam = S.cams(t, [[SEA, { x: 985, y: 742, z: 1.72 }], [18.0, { x: 985, y: 738, z: 1.68 }], [19.8, { x: 962, y: 556, z: 1.05 }], [22.5, { x: 960, y: 545, z: 1.01 }]]);
      return { cam, amb: [lerp(.25, .47, k), lerp(.29, .43, k), lerp(.44, .50, k)], vig: .6, ghost: .12, sat: 1.05, dust: .5 };
    },
    draw(g, t, S) {
      if (t < CUT) wideDesk(g, t); else if (t < PARTY) { nearDesk(g, t); boom(g, t); } else if (t < 14.375 || t >= 15 && t < SEA) party(g, t); else if (t < 15) clink(g, t); else sea(g, t);
    },
  };
})();
