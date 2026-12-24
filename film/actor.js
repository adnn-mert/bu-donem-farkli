// The cast. One rig for everybody; poses are flat objects of numbers so they can be blended.
// Origin of an actor is the ground point between the feet. Standing height is about 345 units at s = 1.
(() => {
  const { clamp, lerp, noise, ell, curve, mix, hash } = CHALK;
  const LEG = 52, TORSO = 104, ARM = 50, HR = 55;
  const POSE = {
    hx: 0, hy: 0,            // hip offset (hy > 0 lowers the body, about 100 = sitting on the floor)
    lean: 0, tilt: 0,        // torso and head angles, radians, + = screen right
    turn: 0, nod: 0,         // where the face points, -1..1 (turn: left/right, nod: up/down)
    lx: 0, ly: 0,            // pupils, -1..1
    lh: [-44, 92], rh: [44, 92],   // hands, relative to the shoulder centre (l = screen left)
    lb: 1, rb: -1,           // elbow side (l 1 / r -1 = outwards when the arm hangs, reversed when it is raised)
    lf: [-22, 0], rf: [22, 0],     // feet, relative to the origin
    lk: 1, rk: -1,           // knee side
    eye: 1, happy: 0,        // eye opening 0..1.4 ; happy = curved closed eyes 0..1
    browY: 0, browA: 0,      // brow height (+ = up) and angle (+ = worried, - = angry/determined)
    smile: .25, open: 0,     // mouth curve -1..1, opening 0..1
    bag: 0, blush: 0, hair: 0,     // eye bags, blush, hair wind -1..1
    sh: 0,                   // shoulders up (+) or slumped (-)
  };
  const blend = (a, b, k) => { const A = { ...POSE, ...a }, B = { ...POSE, ...b }, o = {}; for (const q in A) o[q] = Array.isArray(A[q]) ? [lerp(A[q][0], B[q][0], k), lerp(A[q][1], B[q][1], k)] : lerp(A[q], B[q], k); return o; };
  /** Pose track: keys [[t, pose, ease?], ...]. Between keys it blends; default ease 'io', each move takes the whole gap unless the pose is repeated */
  const track = (t, keys) => { let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++; if (i >= keys.length - 1 || t <= keys[0][0]) return { ...POSE, ...keys[i][1] }; const [ta, a] = keys[i], [tb, b, f = 'io'] = keys[i + 1]; return blend(a, b, CHALK.E[f](CHALK.map(t, ta, tb))); };

  const CAST = {
    me: { top: 'y', topA: .62, leg: 'b', hair: 'messy', hc: 'h', browC: [92, 56, 34], hood: true, pods: true },
    f1: { top: 'p', topA: .5, leg: 'g', hair: 'curly', hc: 'o', h: .97 },                 // the loud one
    f2: { top: 'm', topA: .5, leg: 'b', hair: 'long', hc: [128, 84, 70], h: .93 },                  // the one who texts
    f3: { top: 'v', topA: .5, leg: 'g', hair: 'short', hc: [104, 92, 88], beard: true, glasses: true, h: 1.06 },
    mom: { top: 'o', topA: .42, leg: 'v', hair: 'bun', hc: [160, 112, 92], h: .9, skirt: true },
    dad: { top: 'b', topA: .35, leg: 'g', hair: 'bald', hc: 'g', moustache: true, glasses: true, h: 1 },
  };

  function ik(a, b, l1, l2, side) { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; const m = (l1 + l2) * .995; if (d > m) { b = [a[0] + dx / d * m, a[1] + dy / d * m]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = m; } const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), an = Math.atan2(dy, dx) + side * Math.acos(c); return [[a[0] + Math.cos(an) * l1, a[1] + Math.sin(an) * l1], b]; }

  function head(g, P, k, E) {   // local origin: centre of the head
    const tx = P.turn * 17, ty = P.nod * 11, sk = k.skin || 's', hc = k.hc, W = HR, wind = P.hair * 14;
    const lw = 4.6;
    // back hair
    if (k.hair === 'long') g.shape([[-W - 6, -20], [-W - 16, 40], [-W - 8 + wind, 92], [-22 + wind, 84], [24 + wind, 86], [W + 8 + wind, 92], [W + 15, 40], [W + 6, -20], [0, -W - 14]], { f: hc, fa: .72, c: hc, w: 4, seed: 700 });
    if (k.hair === 'bun') { g.circle(-tx * .5 + 4, -W - 20, 21, { c: hc, w: 4, seed: 701 }); g.shape(ell(-tx * .5 + 4, -W - 18, 21), { f: hc, fa: .75, c: hc, w: 4, seed: 702 }); }
    // ears
    for (const s of [-1, 1]) if (s * P.turn < .55) { g.shape(ell(s * (W - 1) - tx * .25, 8 + ty * .3, 10, 14), { f: sk, fa: .64, w: 4, seed: 703 + s }); if (k.pods) g.shape(ell(s * (W + 1) - tx * .25, 15 + ty * .3, 4, 7), { f: 'w', fa: 1, w: 2, seed: 706 + s }); }
    // face
    g.shape([[-W, -8], [-W + 5, -38], [-26, -W + 2], [26, -W + 2], [W - 5, -38], [W, -8], [W - 5, 26], [28, 51], [tx * .3, 58], [-28, 51], [-W + 5, 26]], { f: sk, fa: .68, w: lw, seed: 710 });
    const fx = tx, fy = 4 + ty;
    if (k.beard) g.shape([[-W + 6, 12], [-34, 26], [-18 + fx, 22 + fy], [18 + fx, 22 + fy], [34, 26], [W - 6, 12], [W - 9, 34], [26, 55], [0, 63], [-26, 55], [-W + 9, 34]], { bg: false, f: hc, fa: .7, c: null });
    // eyes
    const sq = 1 - Math.abs(P.turn) * .18;
    for (const s of [-1, 1]) {
      const ex = fx + s * 21 * sq, ey = fy - 4, narrow = 1 - Math.max(0, s * P.turn) * .22;
      const o = P.eye * (1 - P.happy);
      if (P.happy > .55) g.arc(ex, ey + 4, 10 * narrow, 10, 200, 340, { w: 5, seed: 720 + s });
      else if (o < .14) g.arc(ex, ey - 3, 10 * narrow, 7, 20, 160, { w: 4.6, seed: 720 + s });
      else {
        const rx = 10.5 * narrow * (o > 1 ? 1 + (o - 1) * .35 : 1), ry = 13 * Math.min(o, 1.35);
        g.shape(ell(ex, ey, rx, ry), { f: 'w', fa: 1, c: 'w', w: 2, jit: .5, seed: 722 + s });
        const pr = o > 1.15 ? 3.6 : 5.4; g.wipe(ell(ex + P.lx * (rx - pr) * .85 + P.turn * 2, ey + P.ly * (ry - pr) * .8, pr, Math.min(pr * 1.12, ry)));
        if (o < .75) g.line(ex - rx - 2, ey - ry + 1, ex + rx + 2, ey - ry + 1, { w: 4.4, seed: 724 + s });   // heavy lid
      }
      if (P.bag > .02) { g.arc(ex, ey + 8, 11 * narrow, 9, 25, 155, { w: 3, c: 'v', a: P.bag * .9, seed: 726 + s }); if (P.bag > .5) g.arc(ex, ey + 13, 10 * narrow, 8, 35, 145, { w: 2.4, c: 'v', a: P.bag * .6, seed: 728 + s }); }
      if (k.glasses) g.circle(ex, ey + 1, 17 * (.9 + .1 * narrow), { w: 3.4, seed: 734 + s });
      if (P.blush > .02) g.shape(ell(ex + s * 9, ey + 22, 10, 6), { bg: false, f: 'p', fa: .5 * P.blush, c: null });
    }
    if (k.glasses) g.line(fx - 5, fy - 4, fx + 5, fy - 4, { w: 3.4, seed: 737 });
    g.stroke([[fx + 1, fy + 3], [fx + 7 * (P.turn < -.05 ? -1 : 1), fy + 13], [fx, fy + 15]], { w: 3.4, smooth: true, seed: 740 });
    // mouth
    const mx = fx * 1.05, my = fy + 30, mw = 15 + 5 * Math.abs(P.smile) + P.open * 2;
    if (P.open > .06) {
      const h = 5 + 19 * P.open, c = P.smile * 7;
      const M = [[mx - mw, my - c], [mx - mw * .4, my - 3 + c * .1], [mx + mw * .4, my - 3 + c * .1], [mx + mw, my - c], [mx + mw * .55, my + h * .7], [mx, my + h], [mx - mw * .55, my + h * .7]];
      g.shape(M, { w: 4, seed: 744 }); g.clip(curve(M, true), () => g.shape(ell(mx, my + h * 1.05, mw * .62, h * .5), { bg: false, f: 'p', fa: .8, c: null }));
    } else g.stroke([[mx - mw, my - P.smile * 7], [mx, my + P.smile * 6], [mx + mw, my - P.smile * 7]], { smooth: true, w: 4.6, seed: 744 });
    if (k.moustache) g.shape([[mx - 26, my - 1], [mx - 12, my - 13], [mx, my - 10], [mx + 12, my - 13], [mx + 26, my - 1], [mx + 10, my - 3], [mx, my - 5], [mx - 10, my - 3]], { f: k.hc, fa: .85, c: k.hc, w: 3, seed: 748 });
    // front hair
    const hs = { f: hc, fa: .8, c: hc, w: 4, seed: 750 };
    if (k.hair === 'messy') {
      const T = []; const n = 9; for (let i = 0; i <= n; i++) { const a = Math.PI * (.97 - .94 * i / n), r = W + (i === 0 || i === n ? -1 : i % 2 ? 21 : 5) + hash(i, 4) * 6; T.push([Math.cos(a) * r + wind * (i % 2 ? 1 : .2) + (i % 2 ? 6 : 0), -Math.sin(a) * r - 5]); }
      const F = [[W - 1, -8], [fx + 37, -29 + ty], [fx + 27, -17 + ty], [fx + 12, -31 + ty], [fx - 3, -18 + ty], [fx - 17, -32 + ty], [fx - 31, -19 + ty], [-W + 9, -26], [-W + 1, -8]];
      g.shape([...T, ...F], { ...hs, smooth: false }); for (let i = 0; i < 4; i++) { const x = [-34, -13, 14, 33][i], y0 = [-W + 2, -W - 9, -W - 6, -W + 6][i]; g.stroke([[x * .8 + wind * .4 + 6, y0], [x * .95, y0 + 13], [x + fx * .5 - 4, y0 + 24]], { c: mix(hc, 'w', .28), w: 3, a: .55, smooth: true, seed: 760 + i }); }
    } else if (k.hair === 'curly') {
      const T = []; for (let i = 0; i <= 26; i++) { const a = Math.PI * (1.12 - 1.24 * i / 26), r = W + 25 + 8 * Math.sin(i * 2.4); T.push([Math.cos(a) * r, -Math.sin(a) * r - 4]); } T.reverse(); T.reverse();
      g.shape([...T.map(q => q), [W - 2, -6], [fx + 24, -28 + ty], [fx - 4, -23 + ty], [fx - 28, -28 + ty], [-W + 2, -6]].map(q => q), hs); for (let i = 0; i < 7; i++) { const a = Math.PI * (.1 + .8 * i / 6), r = W + 7 + 8 * (i % 2); g.arc(Math.cos(a) * r, -Math.sin(a) * r - 4, 9, 8, 150, 330, { c: mix(hc, 'r', .45), w: 3.4, a: .8, seed: 770 + i }); }
    } else if (k.hair === 'long') g.shape([[-W - 4, 10], [-W - 6, -22], [-34, -W - 12], [0, -W - 19], [34, -W - 12], [W + 6, -22], [W + 4, 10], [W - 6, -14], [fx + 22, -36 + ty], [fx - 12, -40 + ty], [-W + 12, -14]], hs);
    else if (k.hair === 'short') g.shape([[-W - 1, -4], [-W + 2, -36], [-26, -W - 9], [8, -W - 13], [36, -W - 3], [W, -32], [W + 1, -4], [W - 7, -22], [fx + 18, -34 + ty], [fx - 20, -34 + ty], [-W + 7, -22]], hs);
    else if (k.hair === 'bun') g.shape([[-W - 3, 8], [-W - 1, -30], [-28, -W - 10], [4, -W - 14], [32, -W - 8], [W + 2, -28], [W + 3, 8], [W - 5, -16], [fx + 8, -42 + ty], [fx - 14, -36 + ty], [-W + 7, -14]], hs);
    else if (k.hair === 'bald') for (const s of [-1, 1]) g.shape([[s * (W + 3), 6], [s * (W + 5), -20], [s * (W - 6), -38], [s * (W - 12), -20], [s * (W - 4), 4]], { ...hs, seed: 780 + s });
    // brows last, over the fringe, so the acting stays readable
    for (const s of [-1, 1]) {
      const ex = fx + s * 21 * sq, ey = fy - 4, narrow = 1 - Math.max(0, s * P.turn) * .22, by = ey - 24 - P.browY * 9, ba = P.browA * s * .5; g.stroke([[ex - 11 * narrow, by + 11 * ba * -1 * 1 + 1], [ex, by - 2], [ex + 11 * narrow, by + 11 * ba + 1]], { c: k.browC || hc, w: 6.2, smooth: true, seed: 730 + s });
    }
  }

  /**
   * act(g, x, y, opts) draws an actor and returns world-ish joints (in the caller's space).
   * opts: who, s, pose, r (rotate everything, e.g. lying down), flip, energy 0..1 (hoodie colour), legs, arms:'front'|'back',
   *       onL/onR(g): draw a prop in the hand (origin = hand), bag: backpack, a: alpha
   */
  function act(g, x, y, o = {}) {
    const k = typeof o.who === 'object' ? o.who : CAST[o.who || 'me'], P = { ...POSE, ...o.pose }, s = (o.s || 1) * (k.h || 1), en = o.energy ?? 1, J = {};
    const legs = o.legs !== false, topC = mix('g', k.top, clamp(en * 1.15)), topA = lerp(.06, k.topA, en);
    g.at(x, y, () => {
      const hip = [P.hx, -LEG * 2 - 11 + P.hy], sl = Math.sin(P.lean), cl = Math.cos(P.lean), sc = [hip[0] + sl * TORSO, hip[1] - cl * TORSO - P.sh * 6];
      const nw = 1 - Math.abs(P.turn) * .22, sw = 31 * nw, hw = 21 * nw;
      const SL = [sc[0] - cl * sw, sc[1] - sl * sw + 8], SR = [sc[0] + cl * sw, sc[1] + sl * sw + 8];
      const LH = [sc[0] + P.lh[0], sc[1] + P.lh[1]], RH = [sc[0] + P.rh[0], sc[1] + P.rh[1]];
      const [le, lh] = ik(SL, LH, ARM, ARM, P.lb), [re, rh] = ik(SR, RH, ARM, ARM, P.rb);
      const leg = (sx, f, kn, sd) => { const a = [hip[0] + sx, hip[1] + 2], [kk, ff] = ik(a, [f[0], f[1] - 10], LEG, LEG, kn); g.tube([a, kk, ff], 31, { f: k.leg, fa: .34, seed: 600 + sd }); const d = Math.abs(P.turn) > .3 ? Math.sign(P.turn) : sd; g.shape([[ff[0] - 13, ff[1] - 5], [ff[0] + 12 * 1, ff[1] - 6], [ff[0] + (d > 0 ? 27 : 14), ff[1] + 5], [ff[0] + (d > 0 ? 27 : 13), ff[1] + 12], [ff[0] - (d > 0 ? 14 : 27), ff[1] + 12], [ff[0] - (d > 0 ? 14 : 27), ff[1] + 5]], { f: 'w', fa: .7, w: 4, seed: 604 + sd }); };
      const arm = (S, e, h, sd, cb) => { g.tube([S, e, h], 28, { f: topC, fa: topA, seed: 610 + sd }); if (cb) g.at(h[0], h[1], cb, { r: o.propR || 0 }); g.shape(ell(h[0], h[1], 11.5, 11.5), { f: k.skin || 's', fa: .74, w: 4, seed: 614 + sd }); };
      if (o.bag) g.shape([[sc[0] - 50 * nw, sc[1] + 4], [sc[0] - 30, sc[1] - 14], [sc[0] + 30, sc[1] - 14], [sc[0] + 50 * nw, sc[1] + 4], [hip[0] + 44, hip[1] - 12], [hip[0] - 44, hip[1] - 12]], { f: 'r', fa: .4, seed: 640 });
      if (o.arms === 'back') { arm(SL, le, lh, -1, o.onL); arm(SR, re, rh, 1, o.onR); }
      if (legs && !k.skirt) { leg(-hw * .72, P.lf, P.lk, -1); leg(hw * .72, P.rf, P.rk, 1); }
      if (legs && k.skirt) { leg(-hw * .6, P.lf, P.lk, -1); leg(hw * .6, P.rf, P.rk, 1); g.shape([[hip[0] - 27, hip[1] - 14], [hip[0] + 27, hip[1] - 14], [hip[0] + 40, hip[1] + 62], [hip[0], hip[1] + 68], [hip[0] - 40, hip[1] + 62]], { f: k.leg, fa: .4, seed: 642 }); }
      // neck, hood, torso
      const T = (u, v) => [lerp(sc[0], hip[0], v) + cl * u, lerp(sc[1], hip[1], v) + sl * u];
      if (k.hood) g.shape([T(-38 * nw, .1), T(-30 * nw, -.2), T(0, -.28), T(30 * nw, -.2), T(38 * nw, .1), T(0, .24)], { f: topC, fa: topA * .7, seed: 644 });
      g.tube([T(0, .05), T(0, -.16)], 25, { f: k.skin || 's', fa: .56, seed: 645 });
      g.shape([T(-30 * nw, -.01), T(-40 * nw, .1), T(-36 * nw, .55), T(-34 * nw, 1.07), T(0, 1.12), T(34 * nw, 1.07), T(36 * nw, .55), T(40 * nw, .1), T(30 * nw, -.01), T(0, .06)], { f: topC, fa: topA, seed: 646 });
      const ps = P.turn * 9;
      if (k.hood) { g.stroke([T(-20 * nw + ps, .98), T(-17 * nw + ps, .68), T(17 * nw + ps, .68), T(20 * nw + ps, .98)], { w: 3.6, a: .8, seed: 648 }); g.line(...T(-9 + ps, .1), ...T(-11 + ps, .34), { w: 3.4, seed: 649 }); g.line(...T(9 + ps, .1), ...T(10 + ps, .38), { w: 3.4, seed: 650 }); }
      else if (k.skirt) { for (let i = 0; i < 3; i++) g.circle(...T(ps, .3 + i * .25), 3, { w: 3, seed: 651 + i }); g.line(...T(ps - 7, .08), ...T(ps - 6, 1.05), { w: 3, a: .7, seed: 655 }); }
      if (o.bag) { g.line(...T(-24 * nw, .02), ...T(-25 * nw, .62), { w: 8, c: 'r', seed: 656 }); g.line(...T(24 * nw, .02), ...T(25 * nw, .62), { w: 8, c: 'r', seed: 657 }); }
      if (o.chest) g.at(...T(ps, .42), o.chest, { r: P.lean });
      const ha = P.lean * .55 + P.tilt, hc = [sc[0] + Math.sin(ha) * (HR + 17), sc[1] - Math.cos(ha) * (HR + 17)];
      g.at(hc[0], hc[1], () => head(g, P, k, en), { r: ha });
      if (o.arms !== 'back') { arm(SL, le, lh, -1, o.onL); arm(SR, re, rh, 1, o.onR); }
      const out = q => { let [X, Y] = [q[0] * s * (o.flip ? -1 : 1), q[1] * s]; const r = o.r || 0; return [x + X * Math.cos(r) - Y * Math.sin(r), y + X * Math.sin(r) + Y * Math.cos(r)]; };
      Object.assign(J, { head: out(hc), lh: out(lh), rh: out(rh), hip: out(hip), sc: out(sc) });
    }, { sx: s * (o.flip ? -1 : 1), sy: s, r: o.r || 0, a: o.a ?? 1 });
    return J;
  }

  // ---------- ready poses. Combine: {...P.sit, ...F.tired} ----------
  const P = {
    stand: {}, proud: { lh: [-52, 74], rh: [52, 74], lb: 1, rb: -1, lean: -.03, sh: .6, browY: .5, smile: .8, nod: -.4 },          // hands on hips
    cheer: { lh: [-84, -78], rh: [84, -78], lb: -1, rb: 1, happy: 1, smile: 1, open: .8, sh: .8 },
    write: { rh: [74, -46], rb: 1, lh: [-40, 84], turn: .55, lx: .6, ly: -.4 },                                                     // writes to the right
    sit: { hy: 52, lf: [-40, 0], rf: [40, 0], lh: [-30, 78], rh: [30, 78] },                                                       // on a chair
    floor: { hy: 92, lf: [-52, 0], rf: [52, 0], lk: 1, rk: -1, lh: [-46, 66], rh: [46, 66], lean: 0 },
    slump: { hy: 6, sh: -1, lean: .06, tilt: .16, nod: .5, eye: .5, smile: -.35, browA: .5, lh: [-34, 96], rh: [40, 96] },
    phone: { rh: [30, 36], lh: [-4, 52], rb: -1, lb: 1, nod: .6, ly: .8 },
    shrug: { lh: [-72, 26], rh: [72, 26], lb: -1, rb: 1, sh: 1, browY: 1, smile: .1, tilt: .12 },
  };
  const F = {
    happy: { happy: 1, smile: 1, open: .55, browY: .6 }, tired: { eye: .45, bag: 1, smile: -.15, browA: .35 }, sleep: { eye: 0, smile: .05, browY: -.2 }, flat: { eye: .5, smile: -.1, browA: .15, bag: .6 },
    panic: { eye: 1.4, browY: 1.2, browA: 1, smile: -.6, open: .55 }, focus: { eye: .85, browY: -.4, browA: -.8, smile: -.1 }, smug: { eye: .6, browY: .4, smile: .7, blush: .3 }, sad: { eye: .7, browA: 1, browY: .3, smile: -.6 }, love: { happy: .9, smile: .9, blush: .7 },
  };
  /** Side-ish walk/run cycle. ph in turns (0..1 = two steps), run 0..1, dir 1 = to the right */
  function gait(ph, run = 0, dir = 1) {
    const a = ph * Math.PI * 2, st = lerp(40, 68, run), L = q => [Math.cos(a + q) * st * dir, Math.min(0, -Math.sin(a + q) * lerp(20, 46, run))], sw = lerp(34, 58, run);
    return { lf: L(0), rf: L(Math.PI), lk: -dir, rk: -dir, hy: lerp(4, 9, run) - Math.abs(Math.sin(a)) * lerp(7, 20, run), lean: dir * lerp(.05, .24, run), turn: dir * .8, lh: [-Math.cos(a) * sw * dir + 6 * dir, lerp(86, 58, run) - Math.abs(Math.cos(a)) * 12], rh: [Math.cos(a) * sw * dir + 6 * dir, lerp(86, 58, run) - Math.abs(Math.cos(a)) * 12], lb: dir, rb: dir, lx: dir * .4, hair: -dir * (.2 + run * .8) };
  }
  /** Dance on the beat. t seconds, v picks a move */
  function dance(t, v = 0) { const b = t / .625, a = b * Math.PI, bob = Math.abs(Math.sin(a)); const m = v % 3; return { hy: 16 - bob * 18, hx: Math.sin(a) * 12, lean: Math.sin(a + v) * .13, tilt: Math.sin(a + v + 1) * .16, lh: m === 0 ? [-86, -64 + bob * 26] : m === 1 ? [-66 + 20 * Math.sin(a), 6 - 30 * bob] : [-48, 40 - 60 * bob], rh: m === 0 ? [88, -40 - bob * 34] : m === 1 ? [82 + 16 * Math.sin(a), -62 + 20 * bob] : [88, -66 + 40 * bob], lb: -1, rb: 1, lf: [-26, -Math.max(0, Math.sin(a)) * 12], rf: [26, -Math.max(0, -Math.sin(a)) * 12], ...F.happy }; }

  CHALK.act = act; CHALK.actorHead = head; CHALK.CAST = CAST; CHALK.POSE = POSE; CHALK.P = P; CHALK.F = F; CHALK.blend = blend; CHALK.track = track; CHALK.gait = gait; CHALK.dance = dance;
})();
