// alarm: 06:00, 06:05, 06:10 ... 11:47. The arm wakes up, he does not.
(() => {
  const { act, actorHead, CAST, P, F, props: X, E, ease, map, clamp, lerp, hash, noise, ell, rect, curve, Pen } = CHALK;
  const HEAD = [768, 640], HS = 1.9, FLOOR = 1000, PHX = 330;
  const SLAPS = [1.875, 3.75, 5.0], RINGS = [[.625, 1.875, '06:00'], [2.5, 3.75, '06:05'], [4.375, 5.0, '06:10']];
  const LAPSE = ['06:15', '06:40', '07:20', '08:30', '09:15', '10:05', '10:50', '11:30'];      // one per half beat, 5.0 .. 7.5
  const PLAN = [1070, 46, .66], CELL = [PLAN[0] + 91 * .66, PLAN[1] + 71 * .66, 128 * .66, 98 * .66];
  const since = (t, L) => { let d = 99; for (const q of L) if (t >= q) d = Math.min(d, t - q); return d; };
  const TAPS = Array.from({ length: 7 }, (_, i) => 5.3125 + i * .3125);
  const S1 = (P, u) => { const x = clamp(u) * (P.length - 1), i = Math.min(P.length - 2, x | 0), k = x - i; return [lerp(P[i][0], P[i + 1][0], k), lerp(P[i][1], P[i + 1][1], k)]; };
  const mixP = (a, b, k) => a.map((p, i) => [lerp(p[0], b[i][0], k), lerp(p[1], b[i][1], k)]);
  const ptrack = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixP(K[i - 1][1], K[i][1], E[K[i][2] || 'io'](map(t, K[i - 1][0], K[i][0]))); return K[K.length - 1][1]; };

  // ---------- hand and boneless arm ----------
  function hand(g, x, y, a, { s = 1, spread = .32, curl = 0, seed = 3000, side = 1, tap = 0 } = {}) {
    g.at(x, y, () => {
      g.tube([[-2, 10 * side], [8, 27 * side], [20, 31 * side]], 15, { f: 's', fa: .66, lw: 3.6, seed: seed + 9 });
      for (let i = 0; i < 4; i++) { const q = (i - 1.5) * spread, L = 40 - 5 * Math.abs(i - 1.4), c = curl + (i === 1 ? tap : 0); g.tube([[8 * Math.cos(q), 9 * (i - 1.5)], [L * .62 * Math.cos(q), 9 * (i - 1.5) + L * .5 * Math.sin(q)], [L * Math.cos(q + c), 9 * (i - 1.5) + L * Math.sin(q + c)]], 14.5, { f: 's', fa: .66, lw: 3.6, seed: seed + i }); }
      g.shape(ell(0, 0, 21, 20), { f: 's', fa: .7, w: 4, seed: seed + 5 });
      g.wipe(ell(9, 0, 12, 14)); g.shape(ell(8, 0, 14, 15), { bg: false, f: 's', fa: .7, c: null, seed: seed + 6 });
    }, { r: a, s });
  }
  /** pts: shoulder .. wrist. amp/ph/n: travelling wave, so it moves like a rope */
  function noodle(g, pts, { w = 50, amp = 0, ph = 0, n = 2, en = .9, ha = null, seed = 3020, ...h } = {}) {
    const Q = curve(pts, false, 16), N = Q.length;
    const R = Q.map((q, i) => { const A = Q[Math.max(0, i - 1)], B = Q[Math.min(N - 1, i + 1)], d = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, u = i / (N - 1), k = amp * Math.max(0, Math.sin(Math.PI * u)) ** .8 * Math.sin(u * n * 6.283 - ph); return [q[0] - (B[1] - A[1]) / d * k, q[1] + (B[0] - A[0]) / d * k]; });
    g.tube(R, w, { f: 'y', fa: .62 * en, smooth: false, lw: 4.6, seed });
    const e = R[N - 1], b = R[Math.max(0, N - 4)], a = Math.atan2(e[1] - b[1], e[0] - b[0]);
    const cx = e[0] - Math.cos(a) * 10, cy = e[1] - Math.sin(a) * 10; g.line(cx - Math.sin(a) * w * .42, cy + Math.cos(a) * w * .42, cx + Math.sin(a) * w * .42, cy - Math.cos(a) * w * .42, { w: 4, seed: seed + 1 });   // cuff
    hand(g, e[0] + Math.cos(a) * 14, e[1] + Math.sin(a) * 14, ha ?? a, { s: 1.12, seed: seed + 40, ...h });
    return [e, a];
  }

  // ---------- room ----------
  const TOP0 = [[866, 724], [905, 676], [985, 652], [1090, 662], [1180, 650], [1275, 642], [1370, 690], [1440, 690], [1492, 640], [1540, 700]];
  const BOT0 = [[850, 800], [900, 872], [980, 886], [1070, 874], [1160, 890], [1250, 876], [1340, 890], [1420, 876], [1490, 884], [1548, 850]];
  const COLS = ['b', 'v', 'm', 'p', 'b', 'y'], RL = P => { const Q = [P[0]]; let L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const n = 40; Q.length = 0; for (let j = 0, i = 1; j <= n; j++) { const d = L[L.length - 1] * j / n; while (i < P.length - 1 && L[i] < d) i++; const k = clamp((d - L[i - 1]) / (L[i] - L[i - 1] || 1)); Q.push([lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]); } return Q; };   // even spacing
  function blanket(g, T, Bt, br) {          // patchwork quilt that breathes
    const lift = (P, k) => P.map((q, i) => [q[0], q[1] - br * k * Math.max(0, Math.sin(Math.PI * clamp((i + .6) / 6)))]), top = RL(curve(lift(T, 13), false, 16)), bot = RL(curve(Bt, false, 16)), n = 9, m = 3;
    const at = (u, v) => { const a = S1(top, u), b = S1(bot, u); return [lerp(a[0], b[0], v), lerp(a[1], b[1], v)]; };
    const row = v => Array.from({ length: 28 }, (_, i) => at(i / 27, v));
    g.shape([...row(0), ...row(1).reverse()], { smooth: false, w: 5.5, f: 'b', fa: .06, seed: 3100 });
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const c = COLS[(i * 2 + j * 3 + (i >> 1)) % 6], u0 = i / n, u1 = (i + 1) / n, v0 = j / m, v1 = (j + 1) / m, um = (u0 + u1) / 2;
      g.shape([at(u0, v0), at(um, v0), at(u1, v0), at(u1, v1), at(um, v1), at(u0, v1)], { bg: false, smooth: false, c: null, f: c, fa: c === 'b' ? .5 : .4, seed: 3110 + i * 4 + j });
      const q = at(um, (v0 + v1) / 2); if ((i + j) % 3 === 0) g.arc(q[0], q[1], 11, 11, 60, 300, { w: 4, a: .8, seed: 3150 + i * 3 + j }); else if ((i + j) % 3 === 1) g.circle(q[0], q[1], 3, { w: 4, a: .7, seed: 3150 + i * 3 + j });
    }
    for (let j = 1; j < m; j++) g.stroke(row(j / m), { raw: true, w: 3, a: .6, dash: 16, seed: 3200 + j });
    for (let i = 1; i < n; i++) g.stroke([at(i / n, 0), at(i / n, .5), at(i / n, 1)], { w: 3, a: .6, dash: 14, seed: 3210 + i });
    g.stroke(row(0), { raw: true, w: 6, seed: 3220 });
  }
  const BOOKS = [['b', 'mat 2', 176], ['v', 'fizik', 160], ['m', 'lineer', 186], ['o', 'soyut', 150], ['p', 'mat 2 çözüm', 172], ['y', 'soru bankası', 188]];
  function books(g, sq) {                            // night table made of books nobody has opened
    g.at(PHX, FLOOR, () => {
      BOOKS.forEach(([c, n, w], i) => { const y = -(i + 1) * 41, o = (hash(i, 7) - .5) * 26; g.rect(-w / 2 + o, y, w, 40, { f: c, fa: .42, w: 4.4, seed: 3300 + i * 3 }); g.text(n, o, y + 29, { h: 24, al: 'c', w: 3.2, seed: 3301 + i * 3 }); });
    }, { sx: 1 + .10 * sq, sy: 1 - .13 * sq });
    const cx = 428, cy = 922; for (let i = 0; i < 4; i++) { const a = -.15 + i * .5; g.line(cx, cy, cx + Math.cos(a) * 66, cy + Math.sin(a) * 66, { w: 2, a: .5, seed: 3330 + i }); } for (const r of [24, 42, 58]) g.arc(cx, cy, r, r, -8, 80, { w: 2, a: .5, seed: 3336 + r });   // cobweb
  }
  function clothesChair(g) {                         // the chair everybody has
    g.at(1722, FLOOR, () => {
      g.line(-70, 0, -62, -190, { w: 9, c: 'h', seed: 3350 }); g.line(70, 0, 62, -190, { w: 9, c: 'h', seed: 3351 }); g.line(78, -180, 86, -390, { w: 9, c: 'h', seed: 3352 });
      g.shape([[-104, -176], [-96, -250], [-52, -300], [-20, -368], [30, -392], [74, -350], [100, -280], [112, -190], [60, -168], [-50, -166]], { f: 'g', fa: .2, seed: 3353 });
      g.stroke([[-94, -240], [-30, -262], [30, -240], [104, -262]], { smooth: true, w: 4, seed: 3354 }); g.stroke([[-50, -300], [0, -318], [60, -300], [92, -312]], { smooth: true, w: 4, seed: 3355 });
      g.tube([[-60, -200], [-98, -150], [-92, -86]], 34, { f: 'm', fa: .4, seed: 3356 }); g.tube([[36, -330], [96, -300], [112, -232], [104, -190]], 28, { f: 'p', fa: .4, seed: 3357 }); g.shape([[-18, -176], [26, -176], [24, -120], [44, -96], [18, -84], [-10, -104]], { f: 'o', fa: .45, seed: 3358 });
    });
  }
  function slipper(g, x, y, d) { g.shape([[x - 42 * d, y - 4], [x - 40 * d, y - 17], [x, y - 18], [x + 34 * d, y - 26], [x + 50 * d, y - 9], [x + 46 * d, y]], { f: 'p', fa: .4, w: 4, seed: 3370 + d }); g.circle(x + 26 * d, y - 28, 8, { w: 4, seed: 3374 + d }); }
  function sock(g, a, b, c) {                         // leg with a striped sock: a hip, b knee, c ankle
    g.tube([a, b, c], 50, { f: 'b', fa: .34, seed: 3380 }); const q = Math.atan2(c[1] - b[1], c[0] - b[0]);
    g.at(c[0], c[1], () => { g.shape([[-26, -22], [18, -22], [34, -28], [46, -6], [46, 44], [26, 58], [8, 44], [10, 22], [-26, 22]], { f: 'r', fa: .5, w: 4.5, seed: 3382 }); g.line(-12, -20, -12, 20, { w: 5, seed: 3384 }); g.line(4, -20, 4, 20, { w: 5, seed: 3385 }); }, { r: q });
  }

  // ---------- him ----------
  const snooze = () => ({ ...F.sleep, smile: .75, browY: .1, blush: .5 });
  function head(g, pose, x = HEAD[0], y = HEAD[1], r = -1.25, s = HS) { g.at(x, y, () => { g.tube([[4, 40], [6, 78]], 26, { f: 's', fa: .56, seed: 3400 }); g.shape([[-44, 76], [-34, 58], [0, 50], [36, 58], [46, 78], [40, 108], [-40, 108]], { f: 'y', fa: .55, seed: 3401 }); actorHead(g, { ...CHALK.POSE, ...pose }, CAST.me, 1); }, { r, s }); }
  const drool = (g, x, y, t, k = 1) => { const L = (16 + 9 * Math.sin(t * 2.4)) * k; g.stroke([[x, y], [x + 3, y + L * .6], [x + 1, y + L]], { c: 'b', w: 6, a: .8, smooth: true, seed: 3420 }); };

  function burrito(g, t) {                             // rolled into the quilt, only the top of the head is out
    g.at(1080, 690, () => {
      const O = curve([[-318, 0], [-306, -84], [-230, -128], [0, -138], [240, -128], [318, -96], [352, 0], [318, 82], [236, 104], [0, 100], [-236, 102], [-306, 78]], true, 16);
      actorHeadAt(g, -368, 2, { ...snooze(), smile: .5 });
      for (const k of [-1, 1]) g.at(364, k * 26, () => { g.shape([[-20, -20], [22, -24], [44, -8], [42, 12], [18, 22], [-20, 18]], { f: 'r', fa: .5, w: 4.5, seed: 3664 + k }); g.line(2, -20, 2, 18, { w: 5, seed: 3667 + k }); }, { r: -.5 * k });
      g.shape(O, { smooth: false, w: 5.5, f: 'b', fa: .06, seed: 3650 });
      g.clip(O, () => { for (let i = 0; i < 8; i++) { const x = -340 + i * 92, B = [[x + 34, -146], [x + 58, -70], [x + 50, 10], [x + 18, 70], [x - 20, 112], [x + 72, 112], [x + 110, 70], [x + 142, 10], [x + 150, -70], [x + 126, -146]]; g.shape(B, { bg: false, smooth: true, c: null, f: COLS[(i * 5 + 1) % 6], fa: .45, seed: 3652 + i }); g.stroke(B.slice(0, 5), { smooth: true, w: 4, dash: 16, a: .8, seed: 3670 + i }); g.arc(x + 98, -34 + (i % 2) * 60, 11, 11, 60, 300, { w: 4, a: .8, seed: 3680 + i }); } });
      g.shape(O, { bg: false, smooth: false, w: 5.5, seed: 3651 });
    }, { r: Math.sin(t * 9) * .022 });
  }
  const actorHeadAt = (g, x, y, p) => g.at(x, y, () => actorHead(g, { ...CHALK.POSE, ...p }, CAST.me, 1), { r: -1.5, s: HS });

  function redCross(g, t) {
    const [cx, cy, cw, ch] = CELL;
    if (t > 9.36) g.stroke([[cx - 6, cy - 6], [cx + cw + 6, cy + ch + 4]], { c: 'r', w: 11, p: map(t, 9.36, 9.48), seed: 3690 });
    if (t > 9.57) g.stroke([[cx + cw + 4, cy - 8], [cx - 8, cy + ch + 8]], { c: 'r', w: 11, p: map(t, 9.57, 9.7), seed: 3691 });
  }
  // The arm. Every ring it has fewer bones.
  function arm(g, t, A, mode, tap, S) {
    const hid = [A, A, A, A, A, A].map((q, i) => [q[0] + i * 6, q[1] + 10]);
    const onP = [A, [880, 540], [740, 440], [560, 440], [420, 490], [346, 556]];            // resting on the phone, over his head
    const limp = [A, [880, 560], [740, 500], [560, 530], [498, 760], [494, 940]];           // slipped off, hand on the floor
    if (t < 1.38) return;
    if (t < 2.5) {                                                                            // 1. crisp: shoots up, looks for it, SLAP
      const rise = [A, [890, 560], [870, 400], [790, 270], [680, 240], [590, 300]], aim = [A, [900, 560], [880, 390], [800, 240], [670, 190], [560, 220]];
      const p = ptrack(t, [[1.38, hid], [1.54, rise, 'out'], [1.74, aim, 'sine'], [1.875, onP, 'in'], [2.14, onP], [2.5, limp, 'in']]);
      noodle(g, p, { ph: t * 9, amp: 6 + 10 * ease(t, 2.14, 2.5), n: 1.2, spread: t < 1.875 ? .5 : .34, curl: t > 2.2 ? .5 : 0 }); return;
    }
    const pool = [A, [870, 600], [720, 560], [560, 640], [505, 860], [440, 976]];
    if (t < 4.375) {                                                                          // 2. wobbly: hits his own face first
      const up = [A, [900, 560], [850, 420], [700, 330], [560, 400], [520, 560]], over = [A, [930, 560], [920, 420], [850, 350], [770, 380], [742, 470]], face = [A, [950, 590], [940, 460], [880, 400], [800, 440], [770, 560]], feel = [A, [950, 590], [930, 450], [860, 400], [780, 450], [738, 586]], lift = [A, [900, 540], [820, 330], [650, 250], [500, 280], [400, 390]];
      const p = ptrack(t, [[2.5, limp], [2.78, up, 'io'], [3.0, over, 'sine'], [3.125, face, 'in'], [3.27, feel, 'sine'], [3.4, face, 'sine'], [3.6, lift, 'out'], [3.75, onP, 'in'], [3.96, onP], [4.375, pool, 'in']]);
      noodle(g, p, { ph: t * 13, amp: t > 3.12 && t < 3.42 ? 9 : 24, n: 1.8, spread: .4, curl: t > 4 ? .6 : .1 }); return;
    }
    if (t < 5) {                                                                              // 3. a rope: one lazy wave runs through it and drops the hand on the phone
      const flip = [A, [880, 560], [740, 470], [580, 500], [500, 560], [440, 460]];
      const p = ptrack(t, [[4.375, pool], [4.6, pool], [4.86, flip, 'out'], [5.0, onP, 'in']]), k = Math.sin(Math.PI * map(t, 4.4, 5));
      noodle(g, p, { ph: (t - 4.4) * 22, amp: 14 + 52 * k, n: 2.2, spread: .3, curl: .7 * (1 - k) }); return;
    }
    if (t < 7.5) {                                                                            // time lapse: only one finger still works
      const p = mode === 2 ? [A, [1380, 560], [1120, 540], [860, 610], [560, 470], [346, 556]] : mode === 3 ? [A, [900, 500], [740, 480], [600, 580], [440, 480], [346, 556]] : [A, [884, 580], [740, 480], [580, 560], [450, 480], [346, 556]];
      noodle(g, p.map((q, i) => i === 5 ? [q[0], q[1] - 16 * tap] : q), { ph: t * 16, amp: 12 + 14 * tap, n: 2.6, spread: .26, tap: -.9 * tap }); return;
    }
    if (t < 8.125) { noodle(g, [A, [884, 590], [740, 505], [580, 560], [450, 480], [346, 556]], { ph: 5, amp: 9, n: 2.4, spread: .26 }); return; }
    if (t > 9.0 && t < 10.2) {                                                               // up the wall, red cross, falls down again
      const [cx, cy, cw, ch] = CELL, a = [cx - 6, cy - 6], b = [cx + cw + 6, cy + ch + 4], c = [cx + cw + 4, cy - 8], d = [cx - 8, cy + ch + 8];
      const tip = t < 9.36 ? a : t < 9.48 ? S1([a, b], ease(t, 9.36, 9.48)) : t < 9.57 ? S1([b, c], ease(t, 9.48, 9.57)) : S1([c, d], ease(t, 9.57, 9.7));
      const base = q => [A, [930, 560], [880, 400], [980, 300], [1060, 350], [q[0] - 18, q[1] + 102]];
      const p = t < 9.7 ? mixP(hid, base(tip), ease(t, 9.02, 9.34, 'out')) : ptrack(t, [[9.7, base(d)], [9.98, [A, [920, 600], [880, 560], [960, 520], [1030, 680], [1040, 880]], 'in'], [10.2, hid, 'io']]);
      noodle(g, p, { ph: t * 14, amp: t < 9.34 ? 30 * (1 - ease(t, 9.1, 9.36)) + 5 : t < 9.7 ? 5 : 26, n: 2, spread: .12, curl: t < 9.7 ? .5 : .2 });
      if (t < 9.74 && t > 9.1) { const h = t < 9.34 ? [p[5][0] + 14, p[5][1] - 90] : tip; S.chalkStick(h[0], h[1], 'r', 1.85, 74); }
    }
  }

  CHALK.film.scenes.alarm = {
    ghostAt: 1.95,
    look(t, S) {
      const q = map(t, 5, 7.5), sx = t < 5 ? lerp(60, 250, map(t, 1, 5)) : lerp(250, 1330, q * q * (.35 + .65 * q)) + map(t, 7.5, 12.5) * 60;
      const k = map(t, 5, 7.3), d = map(t, 0, 5), amb = [lerp(lerp(.24, .32, d), .56, k), lerp(lerp(.29, .36, d), .55, k), lerp(lerp(.48, .49, d), .52, k)];
      const cam = t < 7.5 ? S.cams(t, [[0, { x: 690, y: 640, z: 1.62 }], [.62, { x: 690, y: 634, z: 1.56 }], [1.2, { x: 960, y: 540, z: 1 }], [5, { x: 948, y: 546, z: 1.03 }], [7.5, { x: 930, y: 540, z: 1.05 }]])
        : S.cams(t, [[7.5, { x: 640, y: 512, z: 1.46 }], [8.1, { x: 648, y: 514, z: 1.5 }], [8.2, { x: 800, y: 470, z: 1.34 }], [8.72, { x: 812, y: 462, z: 1.42 }], [9.0, { x: 860, y: 520, z: 1.5 }], [9.32, { x: 1196, y: 214, z: 2.45 }], [9.72, { x: 1192, y: 212, z: 2.55 }], [10.1, { x: 1004, y: 434, z: 1.38 }], [12.5, { x: 1000, y: 440, z: 1.42 }]]);
      const hit = Math.exp(-since(t, SLAPS) * 13), pn = t > 8.125 && t < 8.75 ? Math.exp(-(t - 8.125) * 4) : 0;
      cam.y += hit * 12 * Math.cos(since(t, SLAPS) * 60); cam.x += pn * 14 * Math.sin(t * 71); cam.y += pn * 11 * Math.sin(t * 83); cam.r = pn * .02 * Math.sin(t * 57);
      return { cam, amb, sun: [t < 5 ? lerp(0, .4, map(t, .8, 5)) : lerp(.4, 1.05, k) - .25 * map(t, 9.7, 10.4), sx, 440, 30], sunC: [1, lerp(.62, .87, k), lerp(.46, .64, k)], vig: lerp(.75, .5, k), ghost: .6 };
    },
    draw(g, t, S) {
      const br = Math.sin(t * 2.1), hit = Math.exp(-since(t, SLAPS) * 7), tap = t > 5.2 && t < 7.5 ? Math.exp(-since(t, TAPS) * 9) : 0, sq = Math.max(hit, tap * .35) * Math.cos(since(t, t < 5.2 ? SLAPS : TAPS) * 22);
      const ring = RINGS.find(r => t >= r[0] && t < r[1]), lapse = t >= 5 && t < 7.5, li = lapse ? Math.min(7, ((t - 5) / .3125) | 0) : 0, wake = t >= 7.5;
      const label = t < .625 ? '05:59' : t < 2.5 ? '06:00' : t < 4.375 ? '06:05' : t < 5 ? '06:10' : lapse ? LAPSE[li] : '11:47';
      const mode = !lapse ? 0 : t < 5.625 ? 0 : t < 6.25 ? 1 : t < 6.875 ? 2 : 3, mt = lapse ? (t - 5) % .625 : 9, pop = lapse && t > 5.6 ? .10 * Math.exp(-mt * 9) * Math.cos(mt * 26) : 0;

      // ---- wall: plan, clock
      X.plan(g, PLAN[0], PLAN[1], 1, { s: PLAN[2] });
      for (const [x, y, r] of [[PLAN[0] - 4, PLAN[1] - 2, -.7], [PLAN[0] + 713, PLAN[1] - 2, .7]]) g.at(x, y, () => g.shape(rect(-26, -9, 52, 18), { smooth: false, f: 'y', fa: .3, w: 3, a: .8, seed: 3440 }), { r });
      redCross(g, t);
      const h = t < 2.5 ? 6 + t * .002 : t < 4.375 ? 6.083 : t < 5 ? 6.167 : t < 7.5 ? (([x, L]) => lerp(L[x | 0], L[(x | 0) + 1], x % 1))([(t - 5) / .3125, [6.17, 6.5, 7, 7.9, 8.9, 9.7, 10.5, 11.2, 11.783, 11.783]]) : 11.783;
      X.clock(g, 850, 200, 92, h);
      if (lapse) for (let i = 0; i < 3; i++) g.arc(850, 200, 112 + i * 13, 112 + i * 13, t * 900 + i * 40, t * 900 + i * 40 + 70, { w: 4, a: .6 * map(t, 5, 6), c: 'y', seed: 3450 + i });
      g.stroke([[40, FLOOR + 4], [1880, FLOOR + 2]], { w: 5, a: .7, seed: 3460 }); clothesChair(g);
      slipper(g, 1130, FLOOR - 2, 1); slipper(g, 1260, FLOOR + 14, -1);

      // ---- big time
      const bt = (txt, t0, tS, col = 'w', a = 1) => {
        const u = t - t0, rg = tS && t < tS, d = tS ? t - tS : -1, k = E.back(map(u, 0, .16)), dr = d > 0 ? ease(d, 0, .22, 'out') : 0, im = d > 0 ? Math.exp(-d * 9) : 0;
        g.at(363, 330, () => { g.text(txt, 0, 0, { h: 206, al: 'c', w: 17, c: col, a: a * lerp(1, .42, dr), seed: 3470 }); }, { sx: k * (1 + .16 * im), sy: k * (1 - .4 * im), r: (rg ? .035 * Math.sin(t * 75) : 0) - .07 * dr });
        if (rg || !tS) g.glow(360, 260, 520, 'b', .42 * a);
      };
      if (t >= .625 && t < 5) { const r = t < 2.5 ? RINGS[0] : t < 4.375 ? RINGS[1] : RINGS[2]; bt(r[2], r[0], r[1]); }
      else if (lapse) bt(LAPSE[li], 5 + li * .3125, 5 + li * .3125 + .1);
      else if (wake && t < 9.3) { const f = ease(t, 8.9, 9.25, 'in'); g.push(); g.move(-60 * f, 760 * f); g.move(0, 100); bt('11:47', 7.5, null, 'y'); g.pop(); }

      // ---- books + phone
      books(g, sq);
      const down = t >= 5 ? 1 : t >= 3.75 ? .5 : t >= 1.875 ? .22 : 0, on = ring ? 1 : lapse ? .35 + tap * .6 : wake && t < 9 ? .8 : .22;
      g.at(PHX, FLOOR - 246 * (1 - .13 * sq), () => {
        X.phone(g, 0, -90, { s: .85, on, shake: ring ? 1.1 : tap, screen: () => { g.text(label, 0, 6, { h: 33, al: 'c', w: 4, seed: 3480 }); if (ring || lapse) { g.arc(0, -46, 13, 15, 180, 360, { w: 4, seed: 3481 }); g.line(-18, -44, 18, -44, { w: 4, seed: 3482 }); g.circle(0, -37, 3, { w: 3, seed: 3483 }); } g.rect(-36, 46, 72, 26, { bg: false, c: 'y', w: 3, f: 'y', fa: .3, seed: 3484 }); g.text('ertele', 0, 65, { h: 18, al: 'c', w: 2.6, seed: 3485 }); } });
      }, { r: -.06 - .13 * down + .05 * sq, sy: 1 - .12 * Math.max(0, sq) });
      if (ring) for (let i = 0; i < 3; i++) { const q = (t * 3.2 + i / 3) % 1, rr = 80 + q * 100; for (const d of [-1, 1]) g.arc(PHX, 664, rr, rr, d < 0 ? 150 : -30, d < 0 ? 210 : 30, { w: 7, c: 'b', a: (1 - q) * .95, seed: 3490 + i * 2 + (d > 0 ? 1 : 0) }); }

      // ---- bed + sleeper
      X.bed(g, 600, FLOOR, { w: 472, s: 2 });
      const up = t >= 8.125 ? ease(t, 8.125, 8.21, 'out') * (1 - ease(t, 8.78, 9.06, 'in')) : 0, bounce = t > 9.06 ? Math.exp(-(t - 9.06) * 6) * Math.cos((t - 9.06) * 24) : 0;
      const cover = t > 11.36 ? E.back(map(t, 11.36, 11.72)) - .12 * (1 - map(t, 11.36, 11.72)) : t > 11.1 ? -.12 * ease(t, 11.1, 11.36) : 0;
      let T = TOP0, Bt = BOT0, root = [885, 742];
      const rf = ring ? map(t, ring[0], ring[0] + .15) : 0, plop = t >= 3.125 && t < 3.44;
      g.at(1000, 780, () => {
        g.move(-1000, -780);
        if (mode <= 1 && up <= .001) {
          let p = snooze(), r = -1.25, hy = HEAD[1] + br * 3 + bounce * 8, hx = HEAD[0];
          if (ring) { p = { ...p, browA: -.9 * rf, browY: lerp(.1, -.6, rf), smile: lerp(.75, -.5, rf), blush: .4 }; hx += Math.sin(t * 70) * 2.4; }
          if (plop) p = { ...p, smile: -.9, browA: .6, browY: .6, nod: -.4 };
          if (mode === 1) { r = -1.72; hy = 668; p = { ...p, open: .5 + .22 * br, smile: .5, nod: -.4 }; }
          else if (lapse) p = { ...p, open: .42 + .2 * Math.sin(t * 9), smile: .4 };
          if (wake) {
            p = t < 8.125 ? { eye: t < 7.56 ? .4 : 1.05, browY: .1, smile: -.02, lx: -.9 * ease(t, 7.8, 7.86) } : t < 11.72 ? { eye: t < 9.2 ? .8 : t > 10.6 ? .32 : .52, lx: t > 8.9 && t < 10 ? .9 : .2, ly: t > 8.9 && t < 10 ? .3 : 0, browY: .45, smile: .75, blush: .55 } : snooze();
            if ([7.98, 10.42].some(q => t > q && t < q + .12) || t > 11) p.eye = 0;
          }
          head(g, p, hx, hy, r); if (lapse && mode === 1) drool(g, 836, 742, t, 1.6); if (t < .625) drool(g, 846, 706, t, .7);
        }
        if (mode === 2) { sock(g, [900, 760], [800, 752], [715, 690 + 5 * br]); sock(g, [900, 780], [810, 770], [742, 742 - 4 * br]); root = [1440, 720]; T = [[846, 724], [900, 690], [985, 676], [1090, 690], [1180, 672], [1275, 650], [1360, 640], [1430, 650], [1500, 690], [1552, 728]]; }
        if (mode === 3) root = [980, 640];
        if (up > .001) {                                 // bolt upright: the hip stays, the body rotates around it
          const r = -1.25 * (1 - up), H = [1084, 762], hh = 115 * HS, sh = Math.sin(t * 90) * .06, st = 1 + .16 * Math.exp(-(t - 8.125) * 14), calm = ease(t, 8.62, 8.8);
          act(g, H[0] - hh * Math.sin(r), H[1] + hh * Math.cos(r), { s: HS * st, r, legs: false, energy: .95, pose: CHALK.blend({ ...F.panic, open: .9, eye: 1.4, browY: 1.6, lh: [-66 + sh * 30, -64], rh: [66 - sh * 30, -64], lb: -1, rb: 1, sh: 1, tilt: sh, hair: sh * 3 }, { eye: .7, smile: .5, browY: .5, lh: [-60, 40], rh: [60, 40], lb: -1, rb: 1, sh: -.6 }, calm) });
          T = mixP(TOP0, [[960, 776], [1000, 748], [1050, 736], [1110, 726], [1190, 690], [1275, 650], [1370, 690], [1440, 690], [1492, 640], [1540, 700]], up);
          if (t < 8.75) { X.burst(g, 1084, 430, 190, 300, 18, { c: 'y', rot: Math.floor(t * 12) * .2, w: 7, seed: 3500 }); for (let i = 0; i < 6; i++) { const q = ((t - 8.125) * 2.2 + i * .17) % 1, a = -2.6 + i * .42; g.stroke([[1084 + Math.cos(a) * (150 + q * 120), 420 + Math.sin(a) * (130 + q * 90) + q * q * 90], [1084 + Math.cos(a) * (166 + q * 130), 420 + Math.sin(a) * (146 + q * 100) + q * q * 90]], { c: 'b', w: 9, a: 1 - q, seed: 3530 + i }); } }
        }
        arm(g, t, root, mode, tap, S);                   // comes out from under the blanket, so it is drawn before it
        if (mode === 1) { T = [[866, 724], [905, 676], [985, 652], [1090, 650], [1180, 610], [1240, 580], [1330, 660], [1440, 690], [1492, 650], [1540, 700]]; sock(g, [1210, 690], [1236, 560], [1262 + Math.sin(t * 7) * 14, 430]); }
        if (mode === 3) burrito(g, t);
        else {
          if (Math.abs(cover) > .001) { T = mixP(T, [[622, 706], [648, 596], [716, 534], [806, 528], [905, 590], [1000, 652], [1230, 668], [1420, 690], [1492, 640], [1540, 700]], cover); Bt = mixP(Bt, [[628, 792], [690, 868], [800, 884], [930, 870], [1070, 888], [1200, 874], [1320, 890], [1420, 876], [1490, 884], [1548, 850]], cover); }
          const lump = Math.exp(-(((t - 1.36) / .09) ** 2)); if (lump > .02) T = T.map((q, i) => i > 0 && i < 4 ? [q[0], q[1] - 34 * lump * (i === 2 ? 1.3 : .8)] : q);   // something stirs before the first slap
          blanket(g, T, Bt, br * (1 - up));
          if (t > 11.72) g.shape([[640, 612], [612, 560], [650, 578], [660, 520], [692, 556], [724, 498], [738, 545], [700, 566]], { bg: false, smooth: false, f: 'h', fa: .8, c: 'h', w: 4, seed: 3580 });   // only the hair stays out
          if (t > 11.1) { const C = curve(T, false, 16); for (const i of [0, 1]) { const q = S1(C, i ? .2 : .09); hand(g, q[0] + 6, q[1] + 4, 1.9 - i * .25, { s: .95, curl: .9, spread: .1, seed: 3560 + i * 12, side: i ? 1 : -1 }); } }
        }
        if (mode === 2) head(g, { ...snooze(), open: .6 + .2 * br, smile: .7, hair: .6 }, 1618, 812, 2.5 + Math.sin(t * 3.2) * .05, HS * .97);
      }, { sy: 1 - pop, sx: 1 + pop * .5 });
      if (bounce > .1 && t < 9.5) for (let i = 0; i < 7; i++) { const q = map(t, 9.06, 9.5), a = Math.PI * (1.05 + i * .15); g.circle(790 + Math.cos(a) * (120 + 90 * q), 720 + Math.sin(a) * (60 + 60 * q), 9 + 10 * q, { w: 4, a: (1 - q) * .8, seed: 3590 + i }); }

      // slap marks
      SLAPS.forEach((q, i) => { const u = t - q; if (u >= 0 && u < .3) X.burst(g, 338, 588, 60 + u * 220, 130 + u * 380, 13, { c: 'y', w: 9 * (1 - u / .3) + 1, a: 1 - u / .32, rot: i, seed: 3600 + i * 20 }); });
      if (t >= 3.125 && t < 3.36) X.burst(g, 770, 640, 120 + (t - 3.125) * 200, 160 + (t - 3.125) * 380, 9, { w: 6, a: 1 - (t - 3.125) / .24, rot: .3, seed: 3660 });
      if (!ring && (t < 7.4 || t > 11.72)) { const z = mode === 2 ? [1660, 700] : mode === 3 ? [680, 560] : t > 11 ? [690, 480] : [800, 520]; X.zzz(g, z[0], z[1], t, { s: 1.3, c: [176, 208, 255] }); }

      // ---- captions
      if (t > 9.95) g.text('neyse.', 1046, 548, { h: 78, w: 7, p: map(t, 10.0, 10.25), seed: 3700 });
      if (t > 10.3) g.text('pazartesi başlarım.', 1046, 628, { h: 62, w: 6, p: map(t, 10.36, 10.86), seed: 3710 });
    },
  };
})();
