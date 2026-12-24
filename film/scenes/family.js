// family: a warm little house far left, him far right, one phone line across the whole board.
(() => {
  const { act, P, F, props: X, CAST, POSE, Pen, E, clamp, lerp, map, ease, noise, hash, ell, rect, mix, track, dance, blend, curve } = CHALK;
  const WARM = [255, 186, 104], LACE = [250, 240, 222];
  const HOUSE = [[-310, 0], [-310, -370], [0, -580], [310, -370], [310, 0]];
  const blink = (t, k = 0) => { const p = (t + k * 1.37) % (2.6 + (k % 3) * .4); return p < .13 ? .05 : 1; };
  const scallop = (g, x0, x1, y, n, r, o) => { for (let i = 0; i < n; i++) { const w = (x1 - x0) / n; g.arc(x0 + (i + .5) * w, y, w / 2, r, 180, 0, o); } };

  // small phone held in a hand: origin = hand. turn 0 = screen to us, 1 = its back. on = lit
  const miniPhone = (g, { on = 1, turn = 0, lay = 0, s = 1, r = 0, c = 'b', oy = -16 } = {}) => g.at(0, lerp(oy, 5, lay), () => g.at(0, 0, () => {
    const k = Math.cos(turn * Math.PI), back = k < 0, w = 13 * Math.max(.16, Math.abs(k));
    g.shape([[-w, -24], [w, -24], [w, 24], [-w, 24]], { smooth: false, f: back ? 'g' : c, fa: back ? .55 : .15 + .8 * on, w: 3.6, seed: 5100 });
    if (on > .02 && !back) g.glow(0, 0, 120, c, .55 * on);
  }, { s, r: r + lay * Math.PI / 2 }), { sy: 1 - .68 * lay });

  /** Her home, a cut-open little house. (x, y) = middle of the floor front edge; 620 wide, 580 high at s = 1. Returns {wire, phone, lamp} points in the caller's space.
   *  o: s, a, t; light 0..1 lamp; steam 0..1; momPose (merged over a sitting pose, her right hand is rh); mom:false = nobody; phone 'hand'|'table'|'down'|null, on = its light, turn 0..1 flips it in her hand, lay 0..1 lays it flat;
   *  outline 0..1 (house lines), smoke 0..1, stand:true = she stands; sit(g): draw someone on his chair (seat centre = origin, floor at y = 52), full/full2 tea level in her/his glass */
  CHALK.momHome = (g, x, y, o = {}) => {
    const { s = 1, a = 1, t = 0, light = 1, steam = 1, momPose = {}, mom = true, stand = false, phone = 'hand', on = 0, turn = 0, lay = 0, outline = 1, smoke = steam, sit, full = .5, full2 = .85, momS = .95 } = o, J = {};
    g.at(x, y, () => {
      const L = clamp(light), sway = Math.sin(t * 1.3) * .012;
      // chimney + walls
      g.rect(158, -548, 48, 110, { f: 'h', fa: .3, w: 5, a: outline, seed: 5000 });
      if (smoke > .03) for (let i = 0; i < 3; i++) { const q = (t * .22 + i / 3) % 1; g.stroke(Array.from({ length: 6 }, (_, j) => [182 + q * 30 + Math.sin(j * 1.2 + t * 1.6 + i) * (5 + q * 9), -560 - q * 70 - j * 9]), { smooth: true, w: 5, a: .5 * smoke * Math.sin(q * Math.PI), seed: 5003 + i }); }
      g.shape(HOUSE, { smooth: false, f: WARM, fa: .05 + .07 * L, c: null, seed: 5006 });
      g.shape([[-310, 0], [-310, -96], [310, -96], [310, 0]], { bg: false, smooth: false, f: 'h', fa: .20 + .08 * L, c: null, seed: 5007 });
      g.line(-308, -96, 308, -96, { w: 3.4, a: .55, seed: 5008 });
      // window with a lace curtain
      g.rect(-268, -326, 116, 132, { f: 'b', fa: .13, w: 4, seed: 5010 }); g.line(-210, -326, -210, -194, { w: 3.4, seed: 5011 }); g.line(-268, -262, -152, -262, { w: 3.4, seed: 5012 });
      g.arc(-236, -292, 11, 11, 40, 290, { w: 3.6, c: 'y', a: .8, seed: 5013 });
      for (const d of [-1, 1]) { const cx = -210, e = d * 74 + Math.sin(t * .9 + d) * 1.5; g.shape([[cx + d * 14, -336], [cx + e, -336], [cx + e + d * 4, -258], [cx + e, -176], [cx + d * 46, -178], [cx + d * 40, -262]], { bga: .75, f: LACE, fa: .30, c: LACE, w: 3.6, seed: 5015 + d }); for (let i = 0; i < 3; i++) g.circle(cx + d * (56 + (i % 2) * 8), -300 + i * 44, 4.5, { w: 2.4, c: LACE, a: .8, seed: 5018 + d * 4 + i }); }
      g.line(-296, -338, -124, -338, { w: 6, c: 'h', seed: 5026 });
      // school photo: him, combed, white collar
      g.at(104, -338, () => { g.rect(-42, 0, 84, 104, { f: 'b', fa: .14, c: 'o', w: 6, seed: 5030 }); g.clip(rect(-38, 4, 76, 96), () => { g.shape([[-34, 104], [-30, 84], [0, 76], [30, 84], [34, 104]], { f: 'b', fa: .5, w: 3, seed: 5032 }); g.at(0, 50, () => CHALK.actorHead(g, { ...POSE, smile: 1, blush: .8, browY: .4, eye: 1.05 }, { ...CAST.me, pods: false }, 1), { s: .46 }); g.shape([[-15, 79], [0, 86], [15, 79], [9, 95], [0, 88], [-9, 95]], { smooth: false, f: 'w', fa: .9, w: 2, seed: 5034 }); }); g.line(-12, -10, 0, -22, { w: 2.6, seed: 5036 }); g.line(0, -22, 12, -10, { w: 2.6, seed: 5037 }); }, { r: .035 });
      // television with its lace and a vase
      g.rect(192, -172, 112, 78, { f: 'h', fa: .3, w: 4, seed: 5040 }); g.line(248, -168, 248, -98, { w: 3, a: .7, seed: 5041 });
      g.shape(X.rrect(198, -250, 100, 78, 10), { smooth: false, f: 'g', fa: .22, w: 4.4, seed: 5042 }); g.shape(X.rrect(206, -242, 66, 62, 8), { smooth: false, f: 'b', fa: .1, w: 3, seed: 5043 }); g.circle(284, -228, 4, { w: 3, seed: 5044 }); g.circle(284, -212, 4, { w: 3, seed: 5045 });
      g.shape([[188, -253], [308, -253], [280, -226], [248, -204], [216, -226]], { smooth: false, bga: .7, f: LACE, fa: .5, c: LACE, w: 3, seed: 5046 }); for (const [u, v] of [[202, -238], [216, -225], [231, -214], [248, -203], [265, -214], [280, -225], [294, -238]]) g.circle(u, v, 6, { w: 2.6, c: LACE, seed: 5047 }); g.wipe(ell(248, -236, 6)); g.circle(248, -236, 6, { w: 2.4, c: LACE, seed: 5048 });
      g.shape([[238, -254], [234, -270], [241, -282], [255, -282], [262, -270], [258, -254]], { f: 'v', fa: .5, w: 3, seed: 5050 }); for (const [u, v, c] of [[236, -302, 'p'], [249, -311, 'y'], [262, -301, 'p']]) { g.line(248, -282, u, v, { w: 2.6, c: 'm', seed: 5051 }); g.circle(u, v, 5, { w: 5, c, seed: 5052 }); }
      // kilim
      g.shape([[-196, -78], [214, -78], [258, -12], [-240, -12]], { smooth: false, f: 'r', fa: .42, c: 'o', w: 4, seed: 5060 });
      g.stroke([[-190, -70], [207, -70], [242, -20], [-224, -20], [-190, -70]], { w: 3, c: 'y', a: .85, seed: 5061 });
      for (let i = 0; i < 9; i++) { const u = -186 + i * 48.5; g.stroke([[u - 17, -45], [u, -63], [u + 18, -45], [u + 1, -27], [u - 17, -45]], { w: 3.4, c: i % 2 ? 'm' : 'w', a: .9, seed: 5062 + i }); if (i < 8) g.line(u + 24, -52, u + 25, -38, { w: 4, c: 'y', a: .8, seed: 5072 + i }); }
      for (let i = 0; i < 5; i++) { const v = -74 + i * 14.5, k = (v + 78) / 66; g.line(-196 - 44 * k, v, -208 - 44 * k, v + 3, { w: 3, a: .8, seed: 5080 + i }); g.line(214 + 44 * k, v, 226 + 44 * k, v + 3, { w: 3, a: .8, seed: 5085 + i }); }
      // lamp
      const lx = -14; g.at(lx, -566, () => { g.line(0, 0, 0, 142, { w: 3.6, seed: 5090 }); g.shape([[-16, 138], [16, 138], [50, 186], [-50, 186]], { smooth: false, f: WARM, fa: .18 + .72 * L, w: 4.4, seed: 5091 }); scallop(g, -50, 50, 187, 7, -8, { w: 3, c: WARM, seed: 5092 }); g.shape(ell(0, 192, 11, 9), { f: 'y', fa: L, w: 3, a: .3 + .7 * L, seed: 5094 }); }, { r: sway });
      g.glow(lx, -330, 660, [255, 158, 78], .70 * L); g.glow(lx, -372, 210, [255, 196, 96], .5 * L);
      // his empty chair, his cushion
      const chair = d => { g.line(d * 38, -66, d * 47, -208, { w: 8, c: 'h', seed: 5100 }); g.line(-d * 30, -64, -d * 33, 0, { w: 7, c: 'h', seed: 5101 }); g.line(d * 36, -64, d * 41, 0, { w: 7, c: 'h', seed: 5102 }); for (let i = 0; i < 3; i++) g.line(d * (40 + i * 2.6) - 8, -108 - i * 38, d * (40 + i * 2.6) + 8, -108 - i * 38, { w: 5, c: 'h', seed: 5103 + i }); g.shape(X.rrect(-40, -70, 80, 12, 4), { smooth: false, f: 'h', fa: .6, c: 'h', w: 4, seed: 5106 }); };
      g.at(-150, -22, () => chair(-1));
      g.at(166, -20, () => { chair(1); g.shape([[-36, -72], [-34, -86], [0, -90], [34, -86], [36, -72], [0, -69]], { f: 'y', fa: .55, c: 'y', w: 3.6, seed: 5108 }); if (sit) g.at(0, -52, sit); });
      // her
      let hand = null;
      if (mom) { const mp = { ...P.sit, turn: .5, lx: .4, lh: [-22, 80], rh: [66, 48], rb: -1, smile: .15, browA: .25, ...momPose }; if (!stand) Object.assign(mp, { hy: P.sit.hy, lf: P.sit.lf, rf: P.sit.rf }); mp.sh = (mp.sh || 0) + Math.sin(t * 1.9) * .35; mp.eye = (mp.eye ?? 1) * blink(t, 1);
        const j = act(g, -136, -20, { who: 'mom', s: momS, pose: mp, onR: phone === 'hand' ? q => miniPhone(q, { on, turn, lay, s: 1.08 }) : null }); hand = j.rh; }
      // table, tea pot, two glasses
      g.line(-52, -100, -58, -12, { w: 8, c: 'h', seed: 5110 }); g.line(84, -100, 90, -12, { w: 8, c: 'h', seed: 5111 });
      const tab = () => { g.shape([[-76, -128], [106, -128], [112, -88], [-82, -88]], { smooth: false, f: LACE, fa: .34, c: LACE, w: 4, seed: 5112 }); scallop(g, -82, 112, -88, 9, -11, { w: 3.4, c: LACE, seed: 5113 }); for (let i = 0; i < 5; i++) g.stroke([[-58 + i * 37, -108], [-50 + i * 37, -116], [-42 + i * 37, -108], [-50 + i * 37, -100], [-58 + i * 37, -108]], { w: 2.6, c: 'r', a: .8, seed: 5114 + i }); };
      tab();
      g.at(20, -130, () => {   // caydanlik: big pot below, small one on top
        g.stroke([[24, -26], [42, -28], [41, -8], [23, -6]], { smooth: true, w: 4.4, seed: 5120 }); g.stroke([[-22, -14], [-36, -20], [-41, -33]], { smooth: true, w: 6, seed: 5121 });
        g.shape([[-19, -32], [19, -32], [26, -14], [22, 0], [-22, 0], [-26, -14]], { f: 'g', fa: .55, w: 4, seed: 5122 });
        g.stroke([[15, -52], [29, -53], [28, -38], [15, -37]], { smooth: true, w: 4, seed: 5123 }); g.stroke([[-14, -44], [-25, -48], [-29, -58]], { smooth: true, w: 5, seed: 5124 });
        g.shape([[-13, -60], [13, -60], [18, -46], [14, -33], [-14, -33], [-18, -46]], { f: 'g', fa: .55, w: 4, seed: 5125 }); g.circle(0, -66, 4, { w: 5, c: 'r', seed: 5126 }); X.steam(g, -29, -66, t, steam * .7);
      });
      X.tea(g, -44, -128, { s: .54, full, steam: steam, t }); X.tea(g, 80, -128, { s: .54, full: full2, steam: steam, t: t + 1.7 });
      if (phone === 'table' || phone === 'down') g.at(-62, -131, () => { g.shape([[-17, 0], [17, 0], [17, -6], [-17, -6]], { smooth: false, f: phone === 'down' ? 'g' : 'b', fa: .4 + .5 * on, w: 3, seed: 5130 }); });
      // roof and walls on top of everything
      g.stroke([[-310, -2], [-310, -370]], { w: 6.5, a: outline, seed: 5140 }); g.stroke([[310, -2], [310, -370]], { w: 6.5, a: outline, seed: 5141 }); g.stroke([[-344, -347], [0, -580], [344, -347]], { w: 9, a: outline, seed: 5142 }); g.line(-318, 0, 318, 0, { w: 7, a: outline, seed: 5143 });
      const out = (u, v) => [x + u * s, y + v * s]; J.wire = out(344, -347); J.lamp = out(lx, -380); if (hand) J.phone = out(hand[0], hand[1] - 16);
    }, { s, a });
    return J;
  };


  // ---------- the scene ----------
  const HX = 358, HY = 930, HS = .92;                    // her home in the wide picture
  const CALLS = [1.25, 5, 8.75], CUT = 10.5, ZOOM = 12.9, HOME = 13.5, OFF = 14.375;
  const lampAt = t => t < HOME ? 1 - .24 * ease(t, 3.6, 4.4) - .26 * ease(t, 7.0, 8.0) - .18 * ease(t, 9.6, 10.4) : .58 * (t < OFF ? 1 : 0) * (1 - .12 * Math.max(0, noise(t * 9, 4)));
  const steamAt = t => t < HOME ? 1 - .5 * ease(t, 3, 4.6) - .42 * ease(t, 6.4, 8) - .08 * ease(t, 8.7, 9.5) : 0;

  // her, small gestures only
  const M = {
    wait: { turn: .55, lx: .5, ly: .1, smile: .3, browY: .3, rh: [66, 46] },
    dial: { turn: .3, nod: .6, ly: .8, lx: .3, smile: .25, rh: [38, 22], lh: [6, 46], tilt: .04 },
    ear: { turn: .55, lx: .6, ly: -.2, smile: .55, browY: .7, browA: .3, rh: [56, -44], rb: 1, tilt: .1 },
    ear2: { turn: .5, lx: .5, ly: -.1, smile: .1, browY: .6, browA: .6, rh: [56, -44], rb: 1, tilt: .13 },
    low: { turn: .6, lx: .7, ly: .5, smile: -.05, browA: .7, browY: .2, rh: [60, 50], nod: .2, sh: -.5 },
    look: { turn: .3, nod: .7, ly: .9, lx: .3, smile: -.05, browA: .8, browY: .3, eye: .8, rh: [38, 24], lh: [8, 48], sh: -.5, tilt: .06 },
  };
  const momAt = t => track(t, [[0, M.wait], [.35, M.wait], [.85, M.dial], [1.25, M.dial], [1.6, M.ear], [3.3, M.ear], [3.9, M.low], [4.45, M.low], [4.8, M.dial], [5.08, M.dial], [5.4, M.ear2], [7.0, M.ear2], [7.5, M.low], [8.05, M.low], [8.4, M.look], [8.85, M.look], [9.2, M.ear2], [10.1, M.ear2], [10.45, M.low], [HOME - .01, M.low], [HOME, M.look], [13.95, M.look], [14.22, { ...M.low, nod: .6, ly: .9, rh: [90, 36], eye: .75 }], [15, { ...M.low, nod: .7, ly: .9, rh: [90, 37], eye: .5, sh: -.8 }]]);

  // the line: travelling shiver from her to him
  const sagAt = t => 95 + 75 * ease(t, 3.0, 3.9, 'back') + 95 * ease(t, 6.8, 7.7, 'back');
  function wire(g, A, B, t) {
    let ci = -1; CALLS.forEach((c, i) => { if (t >= c) ci = i; });
    const call = ci < 0 ? 0 : t - CALLS[ci], pw = [1, .8, .5][ci] || 0, sag = sagAt(t), fall = map(t, 9.75, 10.2), N = 110, Q = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N; let x = lerp(A[0], B[0], u), y = lerp(A[1], B[1], u) + sag * 4 * u * (1 - u);
      if (ci >= 0) for (const d of [0, 1.25]) {
        const q = call - d; if (q <= 0 || q >= 1.5 || (ci === 2 && d)) continue;
        const u0 = E.sine(clamp(q / .625)) * 1.06, front = Math.exp(-(((u - u0) / .075) ** 2)) * (q < .625 ? 1 : Math.exp(-(q - .625) * 7)), tail = u < u0 ? .3 * Math.exp(-q * 2.6) : 0;
        y += Math.sin(u * 95 - q * 62) * 30 * pw * (d ? .6 : 1) * (front + tail) * Math.min(1, u * 14) * Math.min(1, (1 - u) * 14 + .15);
      }
      y += Math.sin(u * 5 + t * 1.1) * 2.4;
      if (fall > 0) { const fl = 1000 + 10 * Math.sin(u * 23) + 5 * Math.sin(u * 51), k = E.in(fall), free = clamp(u / .12); y = lerp(y, Math.min(fl, y + 900 * k * free), Math.min(1, fall * 3)); if (fall >= 1) y = lerp(y, fl, free); x += 26 * Math.sin(u * 17) * k * free * (1 - u); }
      Q.push([x, y]);
    }
    g.stroke(curve(Q, false, 12), { raw: true, w: 5.5, wob: .5, jit: .8, c: mix('w', WARM, .25), a: 1 - .25 * fall, seed: 5200 });
  }

  const ring = (g, x, y, t, r = 60) => { const k = Math.max(0, Math.sin(t * 40)); for (const d of [-1, 1]) for (let i = 0; i < 2; i++) g.arc(x, y, r + i * 20, r * 1.1 + i * 20, d > 0 ? -32 : 148, d > 0 ? 32 : 212, { w: 4.5, c: 'b', a: .35 + .6 * k, seed: 5210 + i }); };

  function classroom(g, t) {
    const ar = CALLS[0] + .625, lit = map(t, ar, ar + .05) * (1 - map(t, 2.95, 3.05)), look = ease(t, ar + .02, ar + .24, 'back') * (1 - ease(t, 2.85, 3.2));
    g.glow(1610, 480, 700, [170, 205, 235], .50);
    g.rect(1410, 300, 460, 190, { w: 5, f: 'm', fa: .05, seed: 5220 });
    g.text('lim', 1440, 376, { h: 44 }); g.text('x→0', 1436, 406, { h: 22 }); g.text('sin(x)/x', 1508, 376, { h: 44 }); g.text('= 1', 1692, 376, { h: 44, c: 'b', p: map(t, -.5, 1.4) }); g.text('∫ cos x dx = sin x + C', 1440, 458, { h: 38, c: 'y', p: map(t, .8, 3) });
    for (const [x, k] of [[1395, 3], [1755, 4], [1856, 5]]) { const b = Math.sin(t * 1.3 + k) * 2; g.shape([[x - 52, 800], [x - 46, 690 + b], [x, 668 + b], [x + 46, 690 + b], [x + 52, 800]], { f: 'g', fa: .16, c: 'g', w: 4, seed: 5230 + k }); g.shape(ell(x + 2 * Math.sin(t * .8 + k), 626 + b, 40, 44), { f: 'g', fa: .2, c: 'g', w: 4, seed: 5236 + k }); }
    const wr = Math.sin(t * 17) * (1 - look), pose = blend({ ...P.sit, turn: .45, lx: .5, ly: -.5, nod: -.15, rh: [52 + 5 * wr, 60 + 3 * Math.cos(t * 13) * (1 - look)], lh: [-46, 66], smile: 0 }, { ...P.sit, turn: -.5, lx: -.7, ly: .85, nod: .45, rh: [50, 60], lh: [-46, 66], browA: 1, browY: .6, smile: -.35, eye: 1.1, tilt: -.06, sh: .5 }, look);
    const hide = ease(t, 2.7, 3.0) * (1 - ease(t, 3.1, 3.5)); pose.lh = [lerp(-46, -88, hide), lerp(66, 52, hide)]; pose.eye *= blink(t, 2); pose.sh += Math.sin(t * 2) * .3;
    act(g, 1580, 930, { s: 1.12, energy: .62, pose, onR: q => q.line(-4, 4, 13, -26, { w: 6, c: 'y', seed: 5240 }) });
    X.desk(g, 1590, 794, { w: 520, h: 112 }); g.shape([[1600, 792], [1612, 776], [1718, 776], [1732, 792]], { smooth: false, f: 'w', fa: .25, w: 4, seed: 5242 });
    const sh = (lit ? 1 : 0) * (Math.sin((t - ar) * 5) > -.5 ? 1 : .3);
    g.at(1452 + noise(t * 40, 3) * 4 * sh, 752, () => { g.shape(X.rrect(-24, -44, 48, 86, 8), { smooth: false, f: 'b', fa: .12 + .8 * lit, w: 4.5, seed: 5244 }); g.rect(-9, 38, 18, 6, { w: 3, seed: 5245 }); }, { r: -.1 + noise(t * 33, 5) * .07 * sh });
    if (lit) { g.glow(1452, 752, 300, 'b', .62); ring(g, 1452, 748, t, 52); }
    X.bubble(g, 1440, 700, 'annem', { h: 46, c: 'o', f: 'o', fa: .16, side: 1, k: ease(t, ar, ar + .22, 'back') * (1 - ease(t, 2.95, 3.08, 'in')), seed: 5250 });
    return [1440, 792];
  }

  function party(g, t) {
    const ar = CALLS[1] + .625, lit = map(t, ar, ar + .05) * (1 - map(t, 6.85, 6.95)), b = Math.exp(-((t / .625) % 1) * 4), look = ease(t, ar - .02, ar + .22, 'back') * (1 - ease(t, 6.7, 7.05));
    [[1330, 330, 'p'], [1590, 240, 'v'], [1850, 340, 'm']].forEach(([x, y, c], i) => { const q = Math.sin(t * 2.5 + i * 2.1) * 70, m = 1600 + (x - 1600) * .5; g.glow(x + q, y + 250, 430, c, .30 + .30 * b); g.shape([[m - 10, 150], [m + 10, 150], [x + q + 90, 900], [x + q - 90, 900]], { bg: false, smooth: false, c: null, f: c, fa: .10 + .05 * b, seed: 5260 + i }); });
    g.circle(1600, 172, 30, { w: 4.5, seed: 5264 }); for (let i = 0; i < 4; i++) { const u = ((i / 4 + t * .3) % 1) * 2 - 1; g.arc(1600, 172, 30 * Math.abs(u), 30, u > 0 ? -90 : 90, u > 0 ? 90 : 270, { w: 2.6, seed: 5265 + i }); g.line(1572 + i * 3, 158 + i * 9, 1628 - i * 3, 158 + i * 9, { w: 2.4, seed: 5270 + i }); } g.line(1600, 60, 1600, 142, { w: 3, seed: 5275 });
    act(g, 1812, 910, { who: 'f3', s: .98, pose: { ...dance(t + .1, 1), turn: -.3 } });
    const pose = blend({ ...dance(t, 2), rh: [42, 30], rb: -1 }, { ...POSE, hy: 8 + 5 * Math.abs(Math.sin(t / .625 * Math.PI)), lh: [-54, 20], lb: 1, rh: [34, 28], rb: -1, turn: .15, nod: .55, lx: .35, ly: .9, smile: -.1, browA: .9, browY: .4, eye: 1.05, sh: -.2 }, look); pose.eye *= blink(t, 4);
    const J = act(g, 1580, 925, { s: 1.1, energy: .95, pose, onR: q => miniPhone(q, { on: lit, s: 1.25, r: noise(t * 34, 8) * .16 * lit, oy: -20 }) });
    const front = () => { act(g, 1350, 925, { who: 'f1', s: 1.02, pose: { ...dance(t, 0), turn: .35 } });
    act(g, 1712, 940, { who: 'f2', s: 1.03, pose: { ...dance(t + .05, 0), turn: -.35, lh: blend(dance(t, 0), { lh: [-88, 12 + 8 * b] }, look).lh, lb: -1 } }); };   // she tugs him back in
    if (lit) ring(g, J.rh[0], J.rh[1] - 26, t, 40);
    front();
    X.bubble(g, 1500, 560, 'annem', { h: 42, c: 'o', f: 'o', fa: .16, side: 1, k: ease(t, ar, ar + .22, 'back') * (1 - ease(t, 6.85, 7.0, 'in')), seed: 5280 });
    return [J.rh[0] - 6, J.rh[1] - 4];
  }

  function buried(g, t) {
    const ar = CALLS[2] + .31, lit = map(t, ar, ar + .05) * (1 - map(t, 9.68, 9.74)), k0 = ease(t, 8.125, 8.4, 'back');
    g.glow(1640, 520, 520, [150, 190, 255], .42);
    const col = (x, y, n, seed, w = 170) => g.at(x, y, () => X.stack(g, 0, 0, n, { w, seed }), { sy: lerp(.8, 1, k0) });
    col(1500, 760, 9, 5301, 150); col(1746, 760, 12, 5340, 160);
    const pose = { ...P.slump, eye: .42 * blink(t, 6), bag: 1, nod: .35, ly: .6, lx: -.2, turn: -.12, hy: 40, sh: -.4 + Math.sin(t * 1.7) * .4, tilt: .1 + .05 * Math.sin(t * .9), rh: [40, 60], lh: [-40, 60] };
    act(g, 1632, 1016, { s: 1.12, energy: .4, pose, legs: false });
    col(1700, 930, 6, 5380, 190); col(1530, 932, 5, 5400, 190); col(1622, 938, 3, 5420, 200); col(1802, 935, 8, 5440, 160); col(1412, 935, 6, 5460, 150);
    // an arm grows out of the heap with the phone and sinks again
    const up = ease(t, ar - .25, ar, 'back') * (1 - ease(t, 9.62, 9.95)), hx = 1500, hy = lerp(800, 676, up);
    if (up > .02) {
      g.tube([[1512, 802], [1518, lerp(800, 742, up)], [hx, hy + 14]], 30, { f: 'y', fa: .3, seed: 5480 });
      g.at(hx, hy, () => { miniPhone(g, { on: lit, turn: ease(t, 9.55, 9.75), s: 1.3, oy: -22, r: -.12 + noise(t * 34, 8) * .16 * lit }); g.shape(ell(0, 4, 13, 13), { f: 's', fa: .74, w: 4, seed: 5482 }); });
      if (lit) ring(g, hx, hy - 24, t, 42); X.stack(g, 1530, 932, 5, { w: 190, seed: 5400 });
    }
    X.bubble(g, hx - 24, hy - 50, 'annem', { h: 40, c: 'o', f: 'o', fa: .16, side: 1, k: ease(t, ar, ar + .2, 'back') * (1 - ease(t, 9.6, 9.72, 'in')), seed: 5486 });
    return [1420, 800];
  }

  function wide(g, t) {
    const B = (t < 4.6 ? classroom : t < 8.125 ? party : buried)(g, t);
    const on = CALLS.some((c, i) => t > c - .45 && t < c + [2.2, 1.9, 1.3][i]) ? .8 : 0;
    const H = CHALK.momHome(g, HX, HY, { s: HS, t, light: lampAt(t), steam: steamAt(t), momPose: momAt(t), on });
    wire(g, H.wire, B, t); g.circle(H.wire[0], H.wire[1], 6, { w: 6, seed: 5290 });
    const say = (t0, d, y, h, x) => { if (t > t0) g.text('sonra ararım.', x, y, { h, al: 'c', p: map(t, t0, t0 + d), c: mix('w', [128, 142, 138], ease(t, t0 + 2.6, t0 + 3.3)), w: h * .092, seed: 5292 }); };
    say(2.0, .45, 420, 84, 1125); say(5.8, .4, 520, 68, 1105); say(9.05, .3, 600, 54, 1090);
  }

  // hole in his chest: the exact outline of her house
  const fine = Q => CHALK.polyline(Q, false, 1.2), HK = 58 / 620, small = Q => Q.map(([u, v]) => [u * HK, (v + 262) * HK]), holeP = small(HOUSE), chim = small([[158, -470], [158, -548], [206, -548], [206, -440]]);
  function crowd(g, t) {
    const b = Math.abs(Math.sin(t / .625 * Math.PI)), s = 2.7, fy = 1216, cx = 960, cy0 = fy - (115 + 104 * .58) * s;
    const zk = map(t, ZOOM, HOME), z = t < ZOOM ? 1 + .05 * E.sine(map(t, CUT, ZOOM)) : 1.05 * Math.exp(Math.log(1.66 / (HK * s) / 1.05) * E.sine(zk) ** 1.4), cy = lerp(cy0, 1036 - 262 * 1.66, E.io(zk));
    const push = [[11.25, 'p'], [11.56, 'm'], [11.875, 'v']], drain = ease(t, 12.15, 12.8, 'sine'), reach = t0 => ease(t, t0 - .32, t0, 'back') * (1 - ease(t, t0 + .28, t0 + .6));
    g.at(cx, cy, () => g.at(-cx, -cy0, () => {
      [[520, 420, 'p'], [960, 260, 'v'], [1420, 420, 'm']].forEach(([x, y, c], i) => g.glow(x + Math.sin(t * 2 + i) * 40, y + 120, 620, c, .42 + .12 * b));
      act(g, 1226, 1204 - b * 10, { who: 'f3', s: s * .98, pose: { ...F.happy, turn: -.45, tilt: -.1, open: .5 + .2 * b, lh: blend({ lh: [-50, 40] }, { lh: [-60, 84] }, reach(11.875)).lh, rh: [60, 30], rb: 1 } });
      const fill = push.reduce((a, [q]) => a + map(t, q, q + .3) / 3, 0) * (1 - drain), sad = ease(t, 12.2, 12.65), glad = ease(t, 11.2, 11.95);
      const me = blend({ turn: 0, smile: .35, eye: .95, browA: .5, browY: .2, ly: .5, nod: .2 }, blend({ smile: 1, open: .35, eye: 1.05, browY: .6, ly: .3, nod: .05 }, { smile: -.3, eye: .72, browA: 1, browY: .3, ly: 1, nod: .62, tilt: -.05, sh: -.9 }, sad), glad);
      Object.assign(me, { lh: [-62, 66], rh: [62, 66], lb: 1, rb: -1 }); me.eye *= blink(t, 1); me.sh += Math.sin(t * 2) * .35;
      act(g, cx, fy, { s, energy: lerp(.75, .5, sad), pose: me, chest: q => {
        q.wipe(holeP); q.wipe(chim);
        q.stroke(fine([[-6, 24], [-6, 8], [6, 8], [6, 24]]), { raw: true, c: [255, 224, 170], w: 2.2, dash: 3.6, a: 1 - ease(t, ZOOM, ZOOM + .2), seed: 5509, jit: .3, wob: .2 });
        if (fill > .01) q.clip(holeP, () => { const top = 24.5 - 53 * fill, W = Array.from({ length: 9 }, (_, i) => [-30 + i * 7.5, top + Math.sin(i * 1.4 + t * 9) * 1.6]); ['v', 'm', 'p'].forEach((c, i) => { const o = [0, .33, .66][i] * 53 * fill; if (t > push[2 - i][0]) q.shape([...W.map(([u, v]) => [u, v + o]), [31, 26], [-31, 26]], { bg: i > 0, smooth: false, f: c, fa: .85, c: null, seed: 5500 + i }); }); });
        if (t > ZOOM + .02) q.clip(holeP, () => CHALK.momHome(q, 0, 262 * HK, { s: HK, t, a: ease(t, ZOOM, HOME - .15), light: .58, steam: 0, momPose: momAt(HOME), on: .5, full: .1 }));
        const ou = 1 - ease(t, HOME - .22, HOME - .04);
        q.stroke(fine(chim), { raw: true, c: [255, 224, 170], w: 3, a: ou, seed: 5510, jit: .3, wob: .2 }); q.stroke(fine([...holeP, holeP[0]]), { raw: true, c: [255, 224, 170], w: 3.2, dash: 5.4, a: ou, seed: 5511, jit: .3, wob: .2 });
        if (t > 12.15) [[-14, 'p', 0], [2, 'm', .12], [15, 'v', .22], [-5, 'p', .4], [9, 'm', .5]].forEach(([u, c, d], i) => { const q0 = t - 12.15 - d * .7; if (q0 < 0) return; const len = 74 * E.out(map(q0, 0, .75)), st = 60 * ease(q0, .45, 1.1, 'in'); if (len > st + 2) q.stroke([[u, 25 + st], [u + Math.sin(i * 3) * 2, 25 + (len + st) / 2], [u, 25 + len]], { c, w: 5, smooth: true, a: .95, seed: 5520 + i }); });
      } });
      // friends in front, pressing colour into it
      const friend = (who, x, y, t0, side, c) => {
        const ks = .98 * CAST[who].h, r = reach(t0), scy = y - 219 * s * ks, k = (1 - map(t, t0, t0 + .22)) * map(t, t0 - .45, t0 - .25), h = side < 0 ? 'rh' : 'lh', tg = [(cx + side * 34 - x) / s / ks, (cy0 + 6 - scy) / s / ks];
        const p = { ...F.happy, open: .45 + .3 * b, turn: -side * .5, tilt: -side * .1 + .03 * Math.sin(t * 6), hx: -side * 10 * r, lean: -side * (.05 + .26 * r) };
        p[h] = [lerp(-side * 52, tg[0], r), lerp(20 - 16 * b, tg[1], r)]; p[side < 0 ? 'rb' : 'lb'] = -side; p[side < 0 ? 'lh' : 'rh'] = [side * 50, 80];
        act(g, x, y, { who, s: s * .98, pose: p, [side < 0 ? 'onR' : 'onL']: q => { if (k > .02) q.shape(ell(0, 0, 17 * k, 16 * k), { f: c, fa: .95, c, w: 3, seed: 5530 }); } });
      };
      friend('f1', 500, 1240 - b * 12, 11.25, -1, 'p'); friend('f2', 1440, 1215 - (1 - b) * 12, 11.56, 1, 'm');
      if (t > 11.95 && t < 12.2) { const q = map(t, 11.95, 12.2); X.burst(g, cx, cy0, 100, 100 + 60 * E.out(q), 12, { c: 'y', a: 1 - q, w: 6 }); }
    }), { s: z });
    if (t < ZOOM + .45) g.text('o boşluğu kalabalıkla doldurmaya çalışıyorum.', 960, 112, { h: 62, w: 6.6, al: 'c', p: map(t, 10.6, 11.55), a: 1 - ease(t, ZOOM, ZOOM + .16), seed: 5540 });
  }

  function last(g, t) {
    const down = ease(t, 13.95, 14.22);
    g.glow(585, 500, 420, [120, 160, 230], t >= OFF ? .34 : .06);
    g.at(960, 1036, () => CHALK.momHome(g, 0, 0, { s: 1.66, t, light: lampAt(t), steam: 0, smoke: 0, momPose: momAt(t), on: .5 * (1 - map(down, .3, .6)), turn: down, lay: down, full: .1 }), { s: 1 + .035 * E.sine(map(t, HOME, 15)) });
  }

  CHALK.film.scenes.family = {
    ghostAt: 7.7,
    look(t, S) {
      const C = { x: 960, y: 540, z: 1 };
      const cam = t < CUT ? S.cams(t, [[0, C], [1.3, { x: 940, y: 548, z: 1.05 }], [2.0, { x: 1405, y: 596, z: 1.66 }], [3.35, { x: 1412, y: 592, z: 1.7 }], [4.3, { x: 545, y: 640, z: 1.66 }], [5.05, { x: 535, y: 645, z: 1.72 }], [5.72, { x: 1405, y: 640, z: 1.66 }], [6.9, { x: 1410, y: 632, z: 1.7 }], [7.75, C], [CUT, C]]) : C;
      if (t < CUT) return { cam, amb: [.21, .24, .32], vig: .5, ghost: .42, dust: .4 };
      if (t < HOME) return { cam, amb: mix([.40, .38, .44], [.13, .15, .21], ease(t, ZOOM - .1, HOME - .15)), vig: .5, ghost: .2 * (1 - map(t, ZOOM, HOME)) };
      return { cam, amb: t < OFF ? [.13, .15, .21] : [.10, .125, .19], vig: .8, ghost: .12, dust: .6, drift: .4 };
    },
    draw(g, t) { (t < CUT ? wide : t < HOME ? crowd : last)(g, t); },
  };
})();
