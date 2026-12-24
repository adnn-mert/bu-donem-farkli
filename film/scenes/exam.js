// exam (0-12.5): comic timing in silence. One tick per beat, one pen, one stamp.
(() => {
  const { clamp, lerp, map, E, ease, hash, noise, mix, ell, rect, act, P, props: X, CAST, blend, track, curve } = CHALK;
  const K = CHALK.turboKit, B = .625;
  const tickT = t => { const b = Math.floor(t / B), u = t - b * B; return b + E.back(map(u, 0, .09)); };   // second hand: jumps on the beat

  /** grey classmate, origin = middle of the desk top. look null = writing, else -1..1 */
  const student = (g, x, y, s, sd, { look = null, blink = 0, wind = 0, t = 0, desk = true } = {}) => g.at(x, y, () => {
    const br = Math.sin(t * 2 + sd) * 1.2, c = 'g', hy = look == null ? -132 : -142, tx = look == null ? 0 : look * 15;
    g.shape([[-50, 4], [-46, -62], [-24, -92 + br], [24, -92 + br], [46, -62], [50, 4]], { f: c, fa: .22, c, seed: 100 + sd * 20 });
    g.shape(ell(0, hy + br, 42, 47), { f: c, fa: .34, c, seed: 101 + sd * 20 });
    const H = sd % 3, w = wind * 22; const cap = H === 0 ? [[-46, -4], [-48 + w * .4, -34], [-24 + w, -60], [14 + w, -62], [44 + w * .6, -36], [45, -4], [30, -26], [-26, -28]] : H === 1 ? [[-46, 34], [-54 + w * .6, -10], [-34 + w, -56], [8 + w, -64], [44 + w, -44], [54 + w * .8, 4], [47 + w * .4, 36], [38, -14], [0, -30], [-36, -16]] : [[-45, -8], [-40 + w * .3, -42], [-18 + w, -74], [-6 + w, -58], [16 + w, -76], [24 + w, -54], [46 + w * .6, -46], [44, -8], [20, -30], [-22, -30]];
    g.shape(cap.map(([a, b]) => [a, b + hy + br]), { f: c, fa: .62, c, smooth: H < 2, seed: 102 + sd * 20 });
    for (const q of [-1, 1]) {
      const ex = q * 16 + tx, ey = hy + br + (look == null ? 14 : 4);
      if (look == null || blink) g.arc(ex, ey - 3, 8, 6, 20, 160, { c: 'w', w: 3.4, a: .8, seed: 103 + q + sd * 20 }); else { g.shape(ell(ex, ey, 8, 10), { f: 'w', fa: .85, c: null }); g.wipe(ell(ex + look * 3.6, ey + 1, 3.6)); }
    }
    g.line(tx - 7, hy + br + 28, tx + 7, hy + br + (look == null ? 28 : 27), { w: 3.4, a: .8, seed: 108 + sd * 20 });
    if (!desk) return;
    for (const q of [-1, 1]) { const wx = q > 0 && look == null ? Math.sin(t * 7 + sd) * 2.4 : 0; g.tube([[q * 42, -58], [q * 56, -22], [q * 22 + wx, -5]], 21, { c, f: c, fa: .22, seed: 110 + q + sd * 20 }); }
    g.rect(-96, 0, 192, 13, { c, f: c, fa: .3, seed: 112 + sd * 20 }); g.rect(-86, 13, 172, 88, { c, f: c, fa: .09, seed: 113 + sd * 20 }); g.shape([[-34, -1], [-26, -10], [32, -10], [38, -1]], { smooth: false, f: 'w', fa: .4, w: 2.5, seed: 114 + sd * 20 });
  }, { s });

  const myDesk = (g, x, y, s = 1) => g.at(x, y, () => { g.rect(-118, 0, 236, 15, { f: 'h', fa: .5, w: 4.5, seed: 200 }); g.rect(-106, 15, 212, 96, { f: 'h', fa: .16, w: 4, seed: 201 }); }, { s });
  const wallClock = (g, x, y, R, t) => { X.clock(g, x, y, R, 10.02 + t * .0006, { c: 'w', a: .8 }); const a = tickT(t) * Math.PI / 6; g.line(x - Math.sin(a) * R * .2, y + Math.cos(a) * R * .2, x + Math.sin(a) * R * .82, y - Math.cos(a) * R * .82, { c: 'r', w: 3 + R * .03, jit: .2, seed: 210 }); };
  const mark = (g, x, y, s, p = 1) => g.at(x, y, () => { const k = .02; g.text('80', 0, 36, { h: 104, al: 'c', c: 'r', w: 15, seed: 31 }); g.stroke(ell(0, -12, 116, 84, -100, 262).map(([a, b], i) => [a, b + i * k]), { raw: true, c: 'r', w: 11, p, seed: 32 }); }, { s, r: -.13 });

  // ---------- 0: the hall ----------
  function hall(g, u, t) {
    g.line(-60, 300, 1980, 300, { c: 'g', w: 4, a: .5, seed: 220 }); wallClock(g, 960, 158, 86, t);
    for (let i = 0; i < 7; i++) student(g, 270 + i * 230, 418, .56, i + 1, { t });
    const mine = () => { const fall = map(t, .3, B), px = 960 + (1 - fall) * Math.sin(fall * 9) * 60, py = lerp(250, 586, E.in(fall)); act(g, 960, 662, { s: .74, energy: 1, who: K.ME_UP, pose: { ...P.sit, nod: .1, eye: 1.25, ly: t < B ? -.3 : .8, browA: -.7, lh: [-52, 62], rh: [52, 62], bag: .8, turn: noise(t * 20) * .03 } }); K.hairUp(g, { head: [960, 662 - 239 * .74] }, .74, { nod: .1, browA: -.7 }, t, .8); myDesk(g, 960, 605, .82); if (t < B) K.sheet(g, px, py, 62, 78, Math.sin(fall * 8) * .5, 222, { lines: 3, f: .4 }); else g.shape([[916, 604], [926, 592], [994, 592], [1004, 604]], { smooth: false, f: 'w', fa: .7, w: 3, seed: 223 }); };
    [240, 600].forEach((x, i) => student(g, x, 605, .82, i + 9, { t })); [1320, 1680].forEach((x, i) => student(g, x, 605, .82, i + 12, { t })); mine();
    [130, 545, 1375, 1790].forEach((x, i) => student(g, x, 880, 1.24, i + 15, { t }));
    g.glow(960, 540, 330, K.AM, .5);
  }

  // ---------- 1.25: he writes like a storm, then stops ----------
  function write(g, u, t) {
    const go = t < 3.125 ? 1 : 0, w = K.wr(t, 11), after = t - 3.125, sit = map(t, 3.125, 3.3), blow = go * E.out(map(t, 1.25, 1.6)), look = ease(t, 2.44, 2.56, 'back');
    wallClock(g, 1330, 150, 82, t);
    if (go) K.pages(g, t, 9, 77, { x: 960, y: 760, v: 1.35, s: .95 });
    else for (let i = 0; i < 9; i++) { const [x, y, r] = K.pageAt(3.125, i, 77, { x: 960, y: 760, v: 1.35, s: .95 }); K.sheet(g, x + Math.sin(after * 3 + i) * 34 - Math.sin(i) * 34, y - 40 * E.out(map(after, 0, .3)) + 420 * after * after / (1.6 + i * .2), 114, 148, r + (Math.sin(after * 3.4 + i * 2) - Math.sin(i * 2)) * .4, 2200 + i * 9, { lines: 3, f: .3 }); }
    for (const [x, d, sd] of [[318, 1, 2], [1602, -1, 4]]) student(g, x, 806, 2.2, sd, { t, look: look > .02 ? d * look : null, wind: -d * (blow * (1 + .5 * noise(t * 13, sd)) + (go ? 0 : .35 * Math.exp(-after * 5) * Math.cos(after * 14))), blink: Math.abs(t - 3.44) < .06 || Math.abs(t - 2.44) < .05 });
    const hand = track(t, [[3.125, { rh: [40, 40], rb: -1 }], [3.24, { rh: [66, 18], rb: -1 }, 'out'], [3.3, { rh: [66, 18], rb: -1 }], [3.4375, { rh: [62, 66], rb: -1 }, 'in'], [3.75, { rh: [62, 66], rb: -1 }]]);
    const p = go ? { ...P.sit, nod: .62 + noise(t * 17) * .1, ly: .8, lx: K.dart(t, 14) * .8, eye: 1.05, browA: -1.1, browY: -.3, smile: -.3, open: 0, bag: .9, lean: noise(t * 9) * .04, tilt: noise(t * 21) * .05, lh: [-60, 62], rh: [34 + w[0] * 2.1, 60 + w[1]], hy: 52 + noise(t * 24) * 2, sh: .5 }
      : { ...P.sit, nod: lerp(.62, .05, E.back(sit)), ly: lerp(.8, .1, sit), eye: 1.2, browA: 0, browY: .5 * sit, smile: 0, bag: 1, lh: [-60, 62], rh: hand.rh, rb: -1, sh: lerp(.5, 0, sit) };
    const pen = q => q.line(-3, 8, 9, -36, { w: 6.5, c: 'o', seed: 230 }), x = 960 + go * noise(t * 32) * 5;
    if (go) K.flame(g, x, 800 - 170, 215, 300, t, .85);
    const J = act(g, x, 986, { s: 1.95, who: K.ME_UP, energy: 1, pose: p, onR: t < 3.4375 ? pen : null }); K.hairUp(g, J, 1.95, p, t, go ? 1 : .8);
    const dy = go * Math.abs(noise(t * 26)) * 5; myDesk(g, 960, 806 - dy, 2.2); if (t >= 3.4375) g.line(1070, 799, 1158, 795, { w: 12, c: 'o', seed: 231 });
    const n = 3 + Math.floor(map(t, 1.25, 3.1) * 7); for (let i = 0; i < n; i++) g.shape([[720, 802 - i * 8 - dy], [728, 794 - i * 8 - dy], [840, 794 - i * 8 - dy], [848, 802 - i * 8 - dy]], { smooth: false, f: 'w', fa: .5, w: 3, seed: 232 + i });
    if (go) { K.sparks(g, J.rh[0], J.rh[1] - 20, 90, 100, t, 16, 9); g.shape([[902, 802 - dy], [916, 792 - dy], [1030, 792 - dy], [1040, 802 - dy]], { smooth: false, f: 'w', fa: .7, w: 3, seed: 245 }); }
    else { K.smoke(g, J.head[0] - 20, J.head[1] - 165, t, map(after, .1, .5), 1.5); if (t > 3.45) K.smoke(g, 1150, 780, t, map(t, 3.45, 3.7) * .7, .6, 4); }
    g.glow(960, 640, 620, K.AM, go ? .75 : .75 * Math.exp(-after * 5) + .12);
  }

  // ---------- 3.75: nobody home ----------
  function empty(g, u, t) {
    const out = ease(t, 4.375, 4.5, 'back'), s = 4.6, bl = [4.12, 4.36, 4.8].some(q => Math.abs(t - q) < .05), p = { eye: bl ? .05 : lerp(1.15, .85, out), lx: 0, ly: .05, browY: lerp(.7, .1, out), browA: .1 + .3 * out, bag: 1, smile: 0, tilt: lerp(0, .07, out), sh: 0 }, en = lerp(1, .62, ease(t, 4.375, 4.9));
    const y = 640 + out * 18 + 291 * s, who = t < 4.4 ? K.ME_UP : CAST.me, J = act(g, 960, y, { s, legs: false, energy: en, who, pose: { ...p, lh: [-60, 92], rh: [60, 92] } }); if (t < 4.4) K.hairUp(g, J, s, p, t * .4, .8 * (1 - map(t, 4.33, 4.4) * .9));
    const big = Math.exp(-Math.max(0, t - 4.4) * 2.4) * (t > 4.4 ? 1 : 0); for (let i = 0; i < 5; i++) if (big > .03) K.puff(g, 960 + (i - 2) * 150 * (1.3 - big * .5), 330 - (1 - big) * 260 - 30 * (i % 2), 66 + 60 * (1 - big), big, i, t * .5);
    K.smoke(g, 880, 330, t, 1, 2.9); K.smoke(g, 1080, 350, t * .9 + .3, .8, 2.2, 5);
  }

  // ---------- 5: stamp ----------
  function stamp(g, u, t) {
    const hit = Math.exp(-u * 9); g.at(960, 560, () => {
      g.rect(-560, -620, 1120, 1300, { f: 'w', fa: .13, w: 9, seed: 250 }); g.text('ad: ben', -500, -400, { h: 62, w: 6, a: .75 }); K.fx(g, K.FX.atan, -500, 420, { h: 60, a: .55 });
    }, { r: .035 });
    if (u > .02) { mark(g, 960, 540, 3.3 * (1 + .16 * hit)); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + hash(i, 4), d = 430 + 130 * hash(i, 5) + 120 * E.out(map(u, 0, .3)); g.shape(ell(960 + Math.cos(a) * d * 1.05, 520 + Math.sin(a) * d * .8, 6 + 10 * hash(i, 6), undefined, 0, 360, 8), { f: 'r', fa: .9, c: null, seed: 260 + i }); } }
    const up = E.in(map(u, .06, .24)); if (up < 1) g.at(960 + up * 260, 560 - up * 1500, () => { g.shape([[-520, 210], [-480, -330], [480, -330], [520, 210], [480, 330], [-480, 330]], { smooth: false, f: 'h', fa: .8, w: 11, seed: 280 }); g.shape([[-130, -330], [-100, -470], [-170, -610], [0, -700], [170, -610], [100, -470], [130, -330]], { f: 'h', fa: .8, w: 11, seed: 281 }); g.rect(-480, 262, 960, 66, { bg: false, f: 'r', fa: .8, c: null }); }, { r: up * .4 });
    g.glow(960, 520, 900, 'w', .16 + .5 * hit);
  }

  // ---------- 5.7: he reads it ----------
  function read(g, u, t) {
    const get = E.back(map(t, 5.98, 6.1)), s = 4.4, p = { eye: lerp(.95, 1.4, get), lx: lerp(-.5, .5, map(t, 5.72, 5.92)) * (1 - get), ly: lerp(.85, .7, get), nod: lerp(.35, .2, get), browY: lerp(-.1, 1.3, get), browA: lerp(-.2, .8, get), bag: 1, smile: lerp(-.1, .1, get), open: .32 * get };
    act(g, 960, 540 + 291 * s, { s, legs: false, energy: .62, pose: { ...p, lh: [-60, 92], rh: [60, 92] } });
    g.at(960 + noise(t * 22) * 5 * get, 1040, () => { g.rect(-400, -190, 800, 500, { f: 'w', fa: .3, w: 10, seed: 290 }); g.at(0, 40, () => mark(g, 0, 0, 1.25), { sx: -1, sy: 1, a: .3 }); }, { r: -.03 });
    for (const q of [-1, 1]) { g.tube([[960 + q * 700, 1190], [960 + q * 590, 1080], [960 + q * 412, 1010]], 122, { f: 'y', fa: .38, lw: 18, seed: 292 + q }); g.shape(ell(960 + q * 402, 1000, 62, 56), { f: 's', fa: .78, w: 14, seed: 295 + q }); }
  }

  // ---------- 6.25: "geçtim." ----------
  function passed(g, u, t) {
    const fall = E.in(map(u, 0, .3125)), up = E.back(map(u, .3125, .56)), GY = 950, X0 = 600, s = 1.75, br = Math.sin(t * 5) * .5;
    g.line(120, GY + 6, 1800, GY + 6, { c: 'g', w: 5, a: .6, seed: 300 });
    g.shape([[X0 - 60, -60], [X0 + 90, -60], [X0 + 330, GY], [X0 - 330, GY]], { bg: false, smooth: false, c: null, f: 'y', fa: .09 * up }); g.shape(ell(X0, GY, 330, 34), { bg: false, f: 'y', fa: .16 * up, c: null });
    for (let i = 0; i < 16; i++) { const x = 130 + hash(i, 61) * 1000, y = ((hash(i, 62) * 1100 + u * (110 + 90 * hash(i, 63))) % 1100) - 40, r = t * (1.4 + hash(i, 64)) + i, w = 21; if (y < GY) g.at(x + Math.sin(t * 2 + i) * 18, y, () => g.rect(-w, -w * .7, w * 2, w * 1.4, { f: ['w', 'y', 'p', 'm', 'b'][i % 5], fa: .7, c: null, seed: 320 + i }), { r, sx: Math.cos(t * 4 + i) * .9 + .1 || .1, sy: 1 }); }
    const hy = lerp(8, 44, fall), p = blend({ ...P.slump, hy: 8, eye: 1.2 }, { lh: [-88, -62 + br * 3], rh: [88, -66 - br * 3], lb: -1, rb: 1, sh: .9, nod: -1, turn: .4, eye: 0, happy: 0, browA: 1, browY: .9, smile: .5, open: .95, lean: noise(t * 7) * .02 }, up); p.hy = hy;
    const sway = 1 - up; const legsDone = fall >= 1; const base = GY - 2;
    if (legsDone) for (const q of [-1, 1]) {   // far leg first
      const hx = X0 + 14 + q * 24, kx = X0 + 46 + q * 40, ky = base - 24 + q * 5; g.shape([[kx - 212, ky + 14], [kx - 218, ky - 26], [kx - 190, ky - 34], [kx - 176, ky - 8], [kx - 172, ky + 14]], { f: 'w', fa: .7, w: 7, seed: 303 + q });
      g.tube([[hx, base - 118], [kx, ky], [kx - 178, ky]], 54, { smooth: false, f: 'b', fa: .34, lw: 8, seed: 305 + q }); }
    act(g, X0, base, { s, legs: !legsDone, energy: lerp(.3, .75, up), pose: p, onR: q => { q.at(4, -44, () => { q.rect(-36, -46, 72, 90, { f: 'w', fa: .3, w: 3.4, seed: 310 }); mark(q, 0, 0, .26); }, { r: .12 + sway }); } });
    if (legsDone) { const d = map(u, .3125, .85); for (let i = 0; i < 6; i++) K.puff(g, X0 + (i - 2.5) * (70 + 80 * E.out(d)), base - 14 - 40 * d, 18 + 34 * E.out(d), .9 * (1 - d), i, d); }
    g.text('geçtim.', 1060, 560, { h: 168, w: 17, p: map(u, .02, .27) }); g.glow(X0, 520, 700, K.AM, .55 * up); g.glow(1330, 520, 520, 'w', .2);
  }

  // ---------- 8.125: so much time ----------
  const shades = (g, J, s, p, drop, t) => { const k = 1 - drop; g.at(J.head[0], J.head[1], () => { const fx = (p.turn || 0) * 17, y = (p.nod || 0) * 11 - 400 * k + (p.peek || 0) * 13; g.at(fx, y, () => {
    for (const q of [-1, 1]) { g.shape([[q * 5, -13], [q * 38, -15], [q * 40, 4], [q * 26, 17], [q * 11, 13]], { f: [34, 36, 44], fa: 1, w: 4.4, seed: 340 + q }); g.line(q * 15 - 3, 4, q * 22 - 1, -8, { w: 3.6, a: .75, seed: 342 + q }); } g.line(-6, -11, 6, -11, { w: 5.5, seed: 345 }); g.line(-38, -13, -52, -8, { w: 4.5, seed: 346 }); }, { r: k * 2.4 }); const gl = map(t, 9.56, 9.95); if (gl > 0 && gl < 1) X.star(g, fx + 32, y - 14, 34 * Math.sin(gl * Math.PI), { c: 'w', w: 5 }); }, { s, r: (p.lean || 0) * .55 + (p.tilt || 0) }); };
  const ZIG = [[2150, -40], [-140, 50], [2060, 225], [-140, 325], [2060, 495], [-140, 595], [2060, 765], [-140, 865], [2060, 1005], [-180, 1110], [-420, 1130]];
  const N = 17, leafAt = i => { const q = .845 ** i; return [762 + 1050 * (1 - q), 430 + 500 * q, q]; };
  function rest(g, u, t, S) {
    const GY = 950; g.line(60, GY + 4, 760, GY + 4, { c: 'g', w: 5, a: .6, seed: 350 });
    for (let i = N - 1; i >= 0; i--) { const [x, y, q] = leafAt(i), k = E.back(map(u, i * .035, .16 + i * .035)); if (k <= .02) continue; const last = i === N - 1, sw = Math.sin(t * 1.8 + i * .5) * .012;
      g.at(x, y, () => { g.rect(-104, -250, 208, 250, { f: 'w', fa: .05, w: Math.min(9, 5 / Math.sqrt(q)), seed: 360 + i * 3 }); g.rect(-100, -246, 200, 52, { bg: false, f: 'r', fa: .62, c: null, seed: 361 + i * 3 }); if (i === 0) g.text('bugün', 0, -76, { h: 62, al: 'c', w: 6 }); }, { s: q * k, r: sw });
      if (last) { g.line(x + 6, y - 14, x + 6, y - 96, { w: 6, seed: 420 }); const f = Math.sin(t * 7) * 5; g.shape([[x + 6, y - 98], [x + 56, y - 84 + f], [x + 6, y - 66]], { smooth: false, f: 'r', fa: .9, c: 'r', w: 4, seed: 421 }); g.text('sınav', x + 22, y - 122, { h: 62, al: 'c', c: 'r', w: 7, p: map(u, .75, 1) }); g.glow(x + 20, y - 90, 230, 'r', .35 * k); } }
    // him: feet up, not a care
    const X0 = 318, s = 1.86, tap = Math.abs(Math.sin(t * Math.PI / B)), peek = ease(t, 11.15, 11.3, 'back'), p = { hy: 62, lean: -.52 + Math.sin(t * 1.6) * .012, tilt: .34 + .05 * Math.sin(t * Math.PI / B), turn: .42, nod: -.1 - .15 * peek, lh: [-58, -66], rh: [44, -76], lb: -1, rb: 1, lf: [104, -52], rf: [116, -74 - 9 * tap], lk: -1, rk: -1, eye: .8, smile: lerp(.95, .05, peek), blush: .4, browY: .5 + .7 * peek, browA: .2, bag: .5, sh: .3, peek };
    for (const [a, b] of [[[X0 - 232, GY - 336], [X0 + 60, GY]], [[X0 + 128, GY - 112], [X0 - 170, GY]]]) g.line(...a, ...b, { c: 'h', w: 15, seed: 430 + a[0] });
    g.shape([[X0 - 244, GY - 352], [X0 - 200, GY - 356], [X0 - 80, GY - 128], [X0 + 20, GY - 84], [X0 + 140, GY - 124], [X0 + 146, GY - 100], [X0 + 20, GY - 52], [X0 - 100, GY - 92]], { f: 'm', fa: .5, w: 6, seed: 440 });
    X.stack(g, X0 + 216, GY, 5, { w: 150, seed: 862 }); const J = act(g, X0, GY, { s, energy: .55, pose: p }); const drop = t < 9.375 ? E.in(map(t, 9.1, 9.375)) : 1 - .02 * Math.abs(Math.sin((t - 9.375) * 26)) * Math.exp(-(t - 9.375) * 12);
    if (!S.noErase) g.text('sonraki sınava çok var.', 560, 215, { h: 104, w: 12, p: map(u, .12, .78) }); g.glow(X0, 560, 560, K.AM, .4);
    if (t > 10.55 && !S.noErase) S.erase(map(t, 10.6, 12.2), { path: ZIG });
    // the shades stay in the air a moment longer than he does, notice, and drop
    if (t > 9.1) { const f = map(t, 12.08, 12.42), alone = ease(t, 11.78, 11.9); g.at(0, 1100 * f * f - 26 * Math.sin(map(t, 11.98, 12.1) * Math.PI) * alone, () => shades(g, J, s, { ...p, turn: p.turn + alone * .5 * Math.sin((t - 11.78) * 17) * (1 - map(t, 12, 12.1)) }, drop, t)); }
  }

  const HALL = { amb: [.50, .54, .57], sat: .82, vig: .7, ghost: .3, dust: .7, drift: .25 };
  const SHOTS = [
    { t: 0, d: hall, cam: u => ({ z: 1.0 + u * .015 }), look: () => HALL },
    { t: 1.25, d: write, cam: () => ({ y: 530, z: 1.0 }), look: () => HALL },
    { t: 3.75, d: empty, cam: u => ({ z: 1.0 + u * .02 }), look: () => ({ ...HALL, amb: [.58, .61, .64], vig: .85 }) },
    { t: 5, d: stamp, cam: (u, t) => ({ x: 960 + noise(t * 30) * 40 * Math.exp(-u * 8), y: 550 + noise(t * 30, 3) * 40 * Math.exp(-u * 8), z: 1 + .10 * Math.exp(-u * 9), r: noise(t * 26, 5) * .03 * Math.exp(-u * 8) }), look: () => ({ ...HALL, amb: [.62, .62, .6], sat: 1 }) },
    { t: 5.7, d: read, cam: u => ({ z: 1.0 + u * .08 }), look: () => ({ ...HALL, amb: [.58, .60, .62], sat: .95 }) },
    { t: 6.25, d: passed, cam: u => ({ x: 960 - 20 * u, y: 555, z: 1.0 + u * .035 }), look: u => ({ amb: [.40, .40, .42], sun: [ease(u, .3, .9) * .6, 610, 360, 40], vig: .7, ghost: .3, sat: 1.05, drift: .4 }) },
    { t: 8.125, d: rest, cam: u => ({ z: 1.0, x: 960, y: 540 }), look: u => ({ amb: [.64, .64, .6], sun: [.85, 420, 560, 30], sunC: [1, .86, .6], ghost: .35 }) },
  ];
  const pick = t => { let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1].t - 1e-4) i++; return SHOTS[i]; };
  CHALK.film.scenes.exam = {
    ghostAt: 10.4,
    look(t, S) { const s = pick(t), u = t - s.t; return { ...s.look(u, t, S), cam: s.cam(u, t, S) }; },
    draw(g, t, S) { const s = pick(t); s.d(g, t - s.t, t, S); },
  };
})();
