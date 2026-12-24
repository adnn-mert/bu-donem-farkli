// turbo (0-25): silent chat at night, then the drop at 8.75. Everything he should have learned in a term, in one night.
(() => {
  const { clamp, lerp, map, E, ease, hash, noise, rgb, mix, ell, rect, Pen, act, P, F, props: X, FONT, CAST, gait, blend, track } = CHALK;
  const B = .625, TAU = Math.PI * 2;

  // ---------- formulas: small layout boxes, baseline 0, cap height 100, y down. Built once, drawn as light single paths ----------
  const T = (s, k = 1) => { let x = 0; const o = []; for (const ch of s) { const f = FONT[ch] || FONT['?']; for (const st of f.s) o.push(st.map(([a, b]) => [(x + a + b * .1) * k, -b * k])); x += f.w; } return { w: x * k, u: 100 * k, d: 22 * k, s: o }; };
  const nd = n => typeof n === 'string' ? T(n) : n;
  const mv = (n, dx, dy, k = 1) => { n = nd(n); return { w: n.w * k, u: n.u * k - dy, d: n.d * k + dy, s: n.s.map(Q => Q.map(([x, y]) => [x * k + dx, y * k + dy])) }; };
  const R = (...a) => { let x = 0, u = 0, d = 0; const s = []; for (let n of a) { n = nd(n); s.push(...mv(n, x, 0).s); x += n.w + 5; u = Math.max(u, n.u); d = Math.max(d, n.d); } return { w: x, u, d, s }; };
  const seg = (...v) => { const Q = []; for (let i = 0; i < v.length; i += 2) Q.push([v[i], v[i + 1]]); return CHALK.polyline(Q, false, 9); };
  const fr = (a, b, k = .82) => { a = mv(a, 0, 0, k); b = mv(b, 0, 0, k); const w = Math.max(a.w, b.w) + 14, A = mv(a, (w - a.w) / 2, -38 - 12 - a.d * .75), D = mv(b, (w - b.w) / 2, -38 + 13 + b.u); return { w: w + 6, u: A.u, d: D.d, s: [...A.s, seg(0, -38, w, -39), ...D.s] }; };
  const sup = (n, k = .56) => mv(n, 0, -56, k), sub = (n, k = .52) => mv(n, 0, 20, k);
  const lim = t => { const a = T('lim'), b = mv(t, 0, 0, .5), w = Math.max(a.w, b.w), q = mv(a, (w - a.w) / 2, 0), r = mv(b, (w - b.w) / 2, 66); return { w: w + 14, u: 100, d: 78, s: [...q.s, ...r.s] }; };
  const sum = (lo, hi) => { const a = mv('∑', 0, 20, 1.4), l = lo ? mv(lo, 0, 0, .48) : null, h = hi ? mv(hi, 0, 0, .55) : null; return { w: a.w + 14, u: 170, d: 78, s: [...a.s, ...(l ? mv(l, (a.w - l.w) / 2, 76).s : []), ...(h ? mv(h, (a.w - h.w) / 2, -128).s : [])] }; };
  const int = (lo, hi) => { const a = mv('∫', 0, 14, 1.4), l = lo ? mv(lo, 34, 54, .48) : null, h = hi ? mv(hi, 62, -112, .48) : null; return { w: a.w + (hi ? 34 : 8), u: 160, d: 60, s: [...a.s, ...(l ? l.s : []), ...(h ? h.s : [])] }; };
  const LE = { w: 58, u: 70, d: 0, s: [seg(44, -76, 9, -50, 45, -24), seg(8, -8, 46, -8)] }, NE = { w: 58, u: 70, d: 0, s: [seg(6, -50, 50, -51), seg(6, -26, 50, -27), seg(38, -72, 18, -4)] };
  const IMP = { w: 96, u: 70, d: 0, s: [seg(6, -48, 74, -49), seg(6, -28, 74, -29), seg(60, -66, 88, -38, 60, -12)] };
  const par = n => { n = nd(n); return R(mv('(', 0, 28, 1.6), n, mv(')', 0, 28, 1.6)); }, bar = n => R(mv('|', 0, 34, 1.7), n, mv('|', 0, 34, 1.7));
  const an = R('a', sub('n')), an1 = R('a', sub('n+1'));
  const FX = {
    sinc: R(lim('x→0'), fr('sin x', 'x'), ' = 1'),
    e: R(lim('n→∞'), par(R('1 + ', fr('1', 'n'))), mv('n', 0, -92, .56), ' = e'),
    basel: R(sum('n=1', '∞'), fr('1', R('n', sup('2'))), ' = ', fr(R('π', sup('2')), '6')),
    parts: R(int(), 'u dv = uv - ', int(), 'v du'),
    third: R(int('0', '1'), 'x', sup('2'), ' dx = ', fr('1', '3')),
    ed: R('0 < |x-a| < δ ', IMP, ' |f(x)-L| < ε'),
    harm: R(sum('n=1', '∞'), fr('1', 'n'), ' = ∞'),
    ratio: R(lim('n→∞'), bar(fr(an1, an)), ' < 1 ', IMP, ' yakınsak'),
    geo: R(sum('n=0', '∞'), 'r', sup('n'), ' = ', fr('1', '1 - r'), ' , |r| < 1'),
    exp: R('e', sup('x'), ' = ', sum('n=0', '∞'), fr(R('x', sup('n')), 'n!')),
    ftc: R(fr('d', 'dx'), { w: 16, u: 0, d: 0, s: [] }, int('a', 'x'), 'f(t) dt = f(x)'),
    gauss: R(int('-∞', '∞'), 'e', sup(R('-x', sup('2'))), ' dx = √π'),
    pyth: R('sin', sup('2'), 'x + cos', sup('2'), 'x = 1'),
    euler: R('e', sup('iπ'), ' + 1 = 0'),
    der: R("f'(x) = ", lim('h→0'), fr('f(x+h) - f(x)', 'h')),
    ln: R(int(), fr('dx', 'x'), ' = ln|x| + C'),
    lnx: R(int(), 'ln x dx = x ln x - x + C'),
    xex: R(int(), 'x e', sup('x'), ' dx = (x-1)e', sup('x'), ' + C'),
    p: R(sum('n=1', '∞'), fr('1', R('n', sup('p'))), ' : p > 1 yakınsak'),
    taylor: R('f(x) = ', sum('n=0', '∞'), fr(R('f', sup('(n)'), '(a)'), 'n!'), '(x-a)', sup('n')),
    cosl: R(lim('x→0'), fr('1 - cos x', R('x', sup('2'))), ' = ', fr('1', '2')),
    nt: R(lim('n→∞'), an, ' ', NE, ' 0 ', IMP, ' ıraksak'),
    atan: R(int(), fr('dx', R('1 + x', sup('2'))), ' = arctan x + C'),
    chain: R(fr('dz', 'dt'), ' = ', fr('∂z', '∂x'), fr('dx', 'dt'), ' + ', fr('∂z', '∂y'), fr('dy', 'dt')),
    sq: R('-x', sup('2'), ' ', LE, ' x', sup('2'), 'sin', par(fr('1', 'x')), ' ', LE, ' x', sup('2')),
    sq0: R(lim('x→0'), 'x', sup('2'), 'sin', par(fr('1', 'x')), ' = 0'),
    cosx: R('cos x = 1 - ', fr(R('x', sup('2')), '2!'), ' + ', fr(R('x', sup('4')), '4!'), ' - …'),
    area: R(int('0', 'π'), 'sin x dx = 2'),
    ysin: T('y = sin x'),
    fin: R('|f(x)-L| < ε'), I: int(),
  };
  for (const k in FX) { const n = FX[k]; n.len = n.s.map(Q => { let L = 0; for (let j = 1; j < Q.length; j++) L += Math.hypot(Q[j][0] - Q[j - 1][0], Q[j][1] - Q[j - 1][1]); return L + 10; }); n.tot = n.len.reduce((a, b) => a + b, 0); }
  /** draw a formula; returns the position of the writing tip */
  const fx = (g, n, x, y, { h = 60, c = 'w', w = 0, p = 1, a = 1, al = 'l', r = 0 } = {}) => {
    const k = h / 100, ctx = g.c, x0 = al === 'c' ? -n.w / 2 : al === 'r' ? -n.w : 0; let d = p * n.tot, tip = [0, 0]; if (p <= 0 || a <= .01) return [x + x0 * k, y];
    ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(k, k); ctx.translate(x0, 0); ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = rgb(c, a * g.fade); ctx.lineWidth = w ? w / k : Math.max(3.4 / k, 8.6); ctx.beginPath();
    for (let i = 0; i < n.s.length && d > 0; i++) {
      const Q = n.s[i], q = clamp(d / n.len[i]), m = q >= 1 ? Q.length - 1 : q * (Q.length - 1), jx = (hash(i, g.boil) - .5) * 2.2, jy = (hash(i, g.boil + 50) - .5) * 2.2; d -= n.len[i];
      for (let j = 0; j <= m; j++) j ? ctx.lineTo(Q[j][0] + jx, Q[j][1] + jy) : ctx.moveTo(Q[j][0] + jx, Q[j][1] + jy);
      if (m < Q.length - 1) { const j = Math.floor(m), f = m - j, A = Q[j], C = Q[j + 1]; tip = [lerp(A[0], C[0], f), lerp(A[1], C[1], f)]; ctx.lineTo(tip[0] + jx, tip[1] + jy); } else tip = Q[Q.length - 1];
    }
    ctx.stroke(); ctx.restore();
    const X0 = (tip[0] + x0) * k, Y0 = tip[1] * k; return [x + X0 * Math.cos(r) - Y0 * Math.sin(r), y + X0 * Math.sin(r) + Y0 * Math.cos(r)];
  };
  // storm layout: biggest first, dropped where there is room, never over the hero in the middle
  const pack = (keep, seed, sizes) => {
    const boxes = [...keep], out = [], names = Object.keys(FX).filter(k => !['sq', 'fin', 'ysin', 'I'].includes(k)); let id = 0;
    for (const h of sizes) for (let q = 0; q < names.length; q++) {
      const nm = names[(q * 11 + seed * 3 + sizes.indexOf(h) * 5) % names.length], n = FX[nm], k = h / 100, W = n.w * k, U = n.u * k, D = n.d * k;
      for (let tr = 0; tr < 260; tr++) {
        const x = lerp(-20, 1950 - W, hash(tr * 31 + 7, id * 17 + seed)), y = lerp(U + 4, 1095 - D, hash(tr * 57 + 401, id * 29 + seed + 900)), b = [x - 14, y - U - 6, x + W + 14, y + D + 4];
        if (out.some(o => o.n === n && Math.hypot(o.x - x, o.y - y) < 620)) continue;
        if (boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) continue;
        boxes.push(b); const dx = x + W / 2 - 960, dy = y - 600; out.push({ n, x, y, h, d: Math.hypot(dx, dy * 1.2) / 1150, c: ['w', 'w', 'y', 'w', 'b', 'w', 'm', 'w', 'p', 'o'][(hash(id, seed + 2) * 10) | 0], r: (hash(id, seed + 3) - .5) * .07 }); break;
      }
      id++;
    }
    return out;
  };
  const STORM = pack([[690, 300, 1230, 1090]], 5, [80, 62, 50, 40, 32]);

  // ---------- turbo kit ----------
  const ME_UP = { ...CAST.me, hair: 'up' };
  const AM = [255, 168, 78];   // warm light; pure yellow turns the green board olive
  const flame = (g, cx, cy, rx, ry, t, k = 1) => {
    if (k <= .02) return; const N = 15, u = ry / 300;
    for (const [q, c, f, fa, sd] of [[1.1, 'o', 'o', .42, 0], [.86, 'y', 'y', .5, 7]]) {
      const Q = [], at = i => { const a = i / N * TAU + Math.PI / 2; return [Math.cos(a), Math.sin(a)]; };
      for (let i = 0; i < N; i++) {
        const [c0, s0] = at(i), [c1, s1] = at(i + 1), [cm, sm] = at(i + .5), up = .5 - .5 * sm, len = (26 + 205 * up ** 1.5) * u * k * q * (.78 + .5 * noise(t * 5.5 + i * 2.7, sd + 3));
        const a = [cx + c0 * rx * q, cy + s0 * ry * q], b = [cx + c1 * rx * q, cy + s1 * ry * q], tip = [cx + cm * rx * q * 1.2 + noise(t * 4.5 + i, sd) * 20 * u, cy + sm * ry * q * (1.04 - .1 * up) - len * (.25 + .75 * up)];
        for (let j = 0; j < 5; j++) { const v = j / 5, m = [a[0] + c0 * rx * .16, lerp(a[1], tip[1], .45)]; Q.push([(1 - v) ** 2 * a[0] + 2 * v * (1 - v) * m[0] + v * v * tip[0], (1 - v) ** 2 * a[1] + 2 * v * (1 - v) * m[1] + v * v * tip[1]]); }
        for (let j = 0; j < 5; j++) { const v = j / 5, m = [b[0] - c1 * rx * .02, lerp(b[1], tip[1], .3)]; Q.push([(1 - v) ** 2 * tip[0] + 2 * v * (1 - v) * m[0] + v * v * b[0], (1 - v) ** 2 * tip[1] + 2 * v * (1 - v) * m[1] + v * v * b[1]]); }
      }
      g.shape(Q, { bg: false, smooth: false, f, fa: fa * k, c, w: 6, a: .5 + .5 * k, seed: 2000 + sd });
    }
  };
  const sparks = (g, cx, cy, rx, ry, t, n = 18, seed = 0) => { for (let i = 0; i < n; i++) { const L = .45 + .5 * hash(i, seed + 1), ph = (t / L + hash(i, seed + 2)) % 1, id = Math.floor(t / L + hash(i, seed + 2)), x = cx + (hash(i + id * 31, seed + 3) - .5) * 2.5 * rx + noise(t * 3 + i, seed) * 26, y = cy + ry * .7 - ph * ry * 2.7, l = 9 + 17 * hash(i, seed + 4); g.line(x, y, x + noise(t * 4 + i, 8) * 8, y - l, { c: i % 3 ? 'y' : 'o', w: 5.5 * (1 - ph * .6), a: Math.min(1, (1 - ph) * 1.8), wob: 0, jit: 0 }); } };
  const hairUp = (g, J, s, p, t, k = 1) => g.at(J.head[0], J.head[1], () => {
    const W = 55, fxx = (p.turn || 0) * 17, ty = (p.nod || 0) * 11, n = 13, Q = [];
    for (let i = 0; i <= n; i++) { const a = Math.PI * (.99 - .98 * i / n), sa = Math.sin(a), tip = i % 2, r = W + (i === 0 || i === n ? -1 : tip ? 12 + (26 + 42 * k) * sa * (.8 + .35 * noise(t * 8 + i * 2.3, 6)) : 4); Q.push([Math.cos(a) * r * (tip ? .9 : 1) + (tip ? noise(t * 6 + i, 9) * 5 : 0), -sa * r * 1.02 - 4]); }
    const Fg = [[W - 1, -8], [fxx + 36, -27 + ty], [fxx + 26, -20 + ty], [fxx + 13, -33 + ty], [fxx - 2, -23 + ty], [fxx - 17, -35 + ty], [fxx - 31, -22 + ty], [-W + 9, -26], [-W + 1, -8]];
    g.shape([...Q, ...Fg], { smooth: false, f: 'h', fa: .82, c: 'h', w: 4, seed: 2050 });
    for (let i = 1; i < n; i += 2) { const q = Q[i], b = [q[0] * .72, q[1] * .66 - 8]; g.stroke([b, [lerp(b[0], q[0], .6) + 3, lerp(b[1], q[1], .6)], q], { c: 'y', w: 3.2, a: .7 * k + .1, seed: 2052 + i }); }
    // brows again: the rig draws them before this hair (same maths as actor.js, browA + worried, - determined)
    const sq = 1 - Math.abs(p.turn || 0) * .18; for (const q of [-1, 1]) { const ex = fxx + q * 21 * sq, nr = 1 - Math.max(0, q * (p.turn || 0)) * .22, by = ty - 24 - (p.browY || 0) * 9, ba = (p.browA || 0) * q * .5; g.stroke([[ex - 11 * nr, by - 11 * ba + 1], [ex, by - 2], [ex + 11 * nr, by + 11 * ba + 1]], { c: CAST.me.browC || 'h', w: 6.6, smooth: true, seed: 2066 + q }); }
  }, { s, r: (p.lean || 0) * .55 + (p.tilt || 0) });
  const grin = (g, J, s, p, k = 1, sweat = 0) => g.at(J.head[0], J.head[1], () => {
    const mx = (p.turn || 0) * 18, my = 32 + (p.nod || 0) * 11, w = 27 * k, h = 15 * k; const M = [[mx - w, my - 9 * k], [mx - w * .4, my - 3], [mx + w * .4, my - 3], [mx + w, my - 9 * k], [mx + w * .72, my + h * .62], [mx, my + h], [mx - w * .72, my + h * .62]];
    g.shape(M, { f: 'w', fa: .96, w: 3.6, seed: 2070 }); g.clip(CHALK.curve(M, true), () => { g.c.globalCompositeOperation = 'destination-out'; for (let i = -3; i <= 3; i++) g.line(mx + i * w * .27, my - 14, mx + i * w * .25, my + h + 6, { w: 1.7, seed: 2071 + i }); g.stroke([[mx - w, my + 1], [mx, my + 5], [mx + w, my + 1]], { smooth: true, w: 1.8, seed: 2078 }); });
    if (sweat > 0) { const y = lerp(-30, 6, sweat); g.shape([[-48, y - 13], [-42, y], [-48, y + 7], [-54, y]], { f: 'b', fa: .7, c: 'b', w: 2.6, seed: 2079 }); }
  }, { s, r: (p.lean || 0) * .55 + (p.tilt || 0) });
  const puff = (g, x, y, r, a, seed = 0, rot = 0) => { if (r < 2 || a < .02) return; const Q = Array.from({ length: 20 }, (_, i) => { const q = i / 20 * TAU + rot, k = r * (.86 + .2 * Math.abs(Math.sin(q * 2.5 + seed))); return [x + Math.cos(q) * k * 1.12, y + Math.sin(q) * k]; }); g.shape(Q, { bg: false, f: 'w', fa: .42, c: 'w', w: 5.5, a, seed: 2090 + seed }); };
  const smoke = (g, x, y, t, k = 1, s = 1, seed = 0) => { for (let i = 0; i < 5; i++) { const ph = (t * .42 + i / 5) % 1; puff(g, x + Math.sin(ph * 5 + i * 2 + seed) * 20 * s + ph * 22 * s, y - ph * 210 * s, (10 + 34 * ph) * s, k * .8 * Math.sin(Math.PI * Math.min(1, ph * .95 + .08)), i + seed * 7, ph * 2); } };
  /** him in turbo: flames behind, hair up. arms: extra arms [[hx,hy,bend,side,drawInHand]...] relative to the shoulders */
  const hero = (g, x, y, s, pose, t, { k = 1, en = 1, arms = [], fl = 1, ...o } = {}) => {
    const hy = pose.hy || 0; if (fl) flame(g, x + (pose.hx || 0) * s, y - (190 - hy) * s, 118 * s, 178 * s, t, k * fl);
    const sc = [x + (pose.hx || 0) * s + Math.sin(pose.lean || 0) * 104 * s, y + (-115 + hy) * s - Math.cos(pose.lean || 0) * 104 * s];
    g.at(sc[0], sc[1], () => arms.forEach(([hx, hY, bend, sd, cb], i) => { const S0 = [sd * 30, 26], H = [hx, hY], m = [(S0[0] + H[0]) / 2, (S0[1] + H[1]) / 2], d = Math.hypot(H[0] - S0[0], H[1] - S0[1]) || 1, el = [m[0] - (H[1] - S0[1]) / d * bend, m[1] + (H[0] - S0[0]) / d * bend]; g.tube([S0, el, H], 28, { f: 'y', fa: .62 * en, seed: 2100 + i }); if (cb) g.at(H[0], H[1], cb); g.shape(ell(H[0], H[1], 11.5), { f: 's', fa: .74, w: 4, seed: 2110 + i }); }), { s });
    const J = act(g, x, y, { who: ME_UP, s, pose, energy: en, ...o }); hairUp(g, J, s, pose, t, k); return J;
  };
  const speed = (g, t, { n = 26, c = 'w', a = .5, r0 = 620, x = 960, y = 540 } = {}) => { const fr_ = Math.floor(t * 20); for (let i = 0; i < n; i++) { const q = (i + hash(i, fr_) * .8) / n * TAU, r = r0 * (.85 + .5 * hash(i, fr_ + 7)); g.line(x + Math.cos(q) * r * 1.35, y + Math.sin(q) * r * .85, x + Math.cos(q) * r * 2.3, y + Math.sin(q) * r * 1.5, { c, w: 4 + 7 * hash(i, fr_ + 3), a, wob: 0, jit: 0, taper: .9 }); } };
  const streaks = (g, t, { n = 20, c = 'w', a = .35, y0 = 0, y1 = 1080, dir = -1, v = 4200 } = {}) => { for (let i = 0; i < n; i++) { const L = 200 + 500 * hash(i, 71), span = 1920 + 900, x = ((hash(i, 72) * span + dir * t * v * (.7 + .6 * hash(i, 73))) % span + span) % span - 450, y = lerp(y0, y1, hash(i, 74)); g.line(x, y, x + L, y, { c, w: 6 + 9 * hash(i, 75), a, wob: 0, jit: 0, taper: .9 }); } };
  const sheet = (g, x, y, w, h, r, seed, { f = .16, lines = 4, c = 'w', n = null } = {}) => g.at(x, y, () => { g.rect(-w / 2, -h / 2, w, h, { f: 'w', fa: f, w: 4, c, seed }); if (n) fx(g, n, 0, 0, { h: Math.min(h * .22, w * .8 / n.w * 100), al: 'c' }); else for (let i = 0; i < lines; i++) { const yy = -h / 2 + h * (i + 1) / (lines + 1); g.line(-w * .36, yy, w * (.14 + .22 * hash(i, seed)), yy, { w: 3, a: .75, seed: seed + i + 1 }); } }, { r });
  const pageAt = (t, i, seed, { x = 960, y = 700, v = 1, up = 1, s = 1 } = {}) => { const L = (.7 + .5 * hash(i, seed)) / v, ph = (t / L + hash(i, seed + 1)) % 1, id = Math.floor(t / L + hash(i, seed + 1)) * 17 + i, a = -Math.PI * (.12 + .76 * hash(id, seed + 2)), d = 1150 * E.out(ph) * s; return [x + Math.cos(a) * d * 1.15, y + Math.sin(a) * d * up + 420 * ph * ph, (hash(id, seed + 3) - .5) * 3 + ph * 7 * (hash(id, seed + 4) - .5)]; };
  const pages = (g, t, n, seed, o = {}) => { const s = o.s ?? 1; for (let i = 0; i < n; i++) { const [x, y, r] = pageAt(t, i, seed, o); sheet(g, x, y, 120 * s, 156 * s, r, 2200 + i * 9, { lines: 3, f: .3 }); } };
  // big hand with a pencil, origin = pencil tip
  const hand = (g, x, y, s = 1, r = 0) => g.at(x, y, () => {
    g.tube([[196, -86], [340, 26], [980, 470]], 150, { f: 'y', fa: .62, lw: 7, seed: 2300 }); g.tube([[168, -110], [214, -74]], 104, { f: 's', fa: .74, lw: 6, seed: 2301 });
    g.shape([[0, 0], [16, -46], [166, -262], [204, -236], [44, -26]], { smooth: false, f: 'o', fa: .7, w: 6, seed: 2302 }); g.shape([[0, 0], [16, -46], [44, -26]], { smooth: false, f: 's', fa: .8, w: 5, seed: 2303 }); g.shape([[0, 0], [6, -16], [16, -9]], { bg: false, smooth: false, f: 'w', fa: 1, c: null });
    g.shape([[70, -118], [92, -168], [150, -186], [214, -160], [232, -104], [196, -58], [128, -46], [80, -70]], { f: 's', fa: .78, w: 6, seed: 2304 });
    for (let i = 0; i < 3; i++) g.stroke([[84 + i * 6, -122 + i * 24], [116 + i * 8, -134 + i * 24], [146 + i * 6, -122 + i * 24]], { smooth: true, w: 5, seed: 2305 + i });
    g.shape([[60, -96], [84, -132], [128, -140], [140, -118], [108, -102], [84, -76]], { f: 's', fa: .78, w: 6, seed: 2309 });
  }, { s, r });
  const paperBg = (g, { x = 960, y = 560, w = 1700, h = 1000, r = -.03 } = {}) => g.at(x, y, () => { g.rect(-w / 2, -h / 2, w, h, { f: 'w', fa: .1, w: 8, seed: 2320 }); for (let i = 1; i < 6; i++) g.line(-w / 2 + 30, -h / 2 + i * h / 6, w / 2 - 30, -h / 2 + i * h / 6, { w: 3, a: .22, c: 'b', seed: 2321 + i }); }, { r });
  const hhmm = h => { h = ((h % 24) + 24) % 24; const m = Math.floor(h * 60 + 1e-6); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const headAt = (g, x, y, s, pose, en, who = CAST.me) => { g.at(x, y, () => CHALK.actorHead(g, { ...CHALK.POSE, ...pose }, who, en), { s, r: pose.tilt || 0 }); return { head: [x, y] }; };
  const chair = (g, x, y, s) => g.at(x, y, () => { g.rect(-52, -196, 104, 78, { f: 'h', fa: .35, seed: 2340 }); g.rect(-58, -62, 116, 16, { f: 'h', fa: .4, seed: 2341 }); for (const k of [-1, 1]) { g.line(k * 48, -120, k * 48, -62, { w: 7, c: 'h', seed: 2342 + k }); g.line(k * 50, -46, k * 54, 0, { w: 8, c: 'h', seed: 2345 + k }); } }, { s });

  // ---------- shots ----------
  const dart = (t, f = 9, s = 0) => (hash(Math.floor(t * f), 40 + s) - .5) * 2;
  const wr = (t, sp = 9, s = 0) => [Math.sin(t * TAU * sp + s) * 15, Math.cos(t * TAU * sp * 1.63 + s) * 7];   // writing hand
  const CHAT = [[2.55, 3.55, 'claude bana konuyu anlat'], [3.75, 4.6, 'yarın sabaha yetişsin'], [5.625, 5.8, 'hepsi.']];
  const typed = ([a, b, s], t) => s.slice(0, Math.round(map(t, a, b) * s.length));

  function chat(g, t, S) {
    const sit = ease(t, 7.98, 8.125, 'back'), wait = ease(t, 4.6, 4.75) * (1 - ease(t, 5.45, 5.55)), gone = ease(t, 7.3, 7.42), up = Math.max(wait, gone, ease(t, 5.82, 5.95) * .999);
    const mx = 370, my = 1000, br = Math.sin(t * 2.4) * 1.5, tp = (t < 4.6 || (t > 5.5 && t < 5.82)) ? 1 : 0, bl = (t % 2.7) < .11 ? .05 : 1;
    // sunburst on the far side of the board: a warm, patient light
    const th = Math.max(ease(t, 3.8, 4.2) * (1 - ease(t, 5, 5.1)), ease(t, 7.2, 7.25) * (1 - ease(t, 7.35, 7.45)));
    const pop = Math.exp(-Math.max(0, t - 5) * 7) * (t > 5 ? 1 : 0) + Math.exp(-Math.max(0, t - 7.27) * 7) * (t > 7.27 ? 1 : 0);
    g.at(1610, 690 + Math.sin(t * 1.7) * 10, () => { g.rot(Math.sin(t * .8) * .12); X.claude(g, 0, 0, 98 * (1 + .16 * pop), { t, think: .25 + th }); g.glow(-40, -40, 720, 'o', .30); });
    // chair + desk slide in on "otur."
    const sl = ease(t, 7.74, 8.125, 'in'), dx = lerp(-900, 0, sl) + (t > 8.125 ? 26 * Math.exp(-(t - 8.125) * 9) * Math.sin((t - 8.125) * 34) : 0);
    if (sl > 0) chair(g, mx + dx, my + 4, 1.75);
    const pose = blend({ ...P.floor, hy: 92 + br * .5, lean: .05, lh: [-17, 58 + tp * (hash(Math.floor(t * 17), 1) * 5)], rh: [21, 58 + tp * (hash(Math.floor(t * 17), 2) * 5)], turn: lerp(.12, .62, up), nod: lerp(.75, -.05, up), ly: lerp(.9, -.1, up), lx: lerp(.1, .85, up), eye: .62 * bl, bag: .7, browA: .5, browY: lerp(0, .7, up), smile: lerp(-.25, .12, ease(t, 7.4, 7.6)), sh: -.4 },
      { ...P.sit, hy: 52 - 16 * Math.sin(Math.PI * map(t, 8, 8.3)), lh: [-58, 62], rh: [58, 62], turn: .3, lx: .5, eye: 1.35, browY: 1.1, browA: .4, open: .3, smile: -.1, sh: .9 }, sit);
    act(g, mx + (t > 8 ? noise(t * 24, 3) * 3 * (1 - map(t, 8.12, 8.4)) : 0), my, { s: 1.9, pose, energy: 0 });
    if (t < 7.98) g.at(mx + 6, my - 212 + br, () => X.phone(g, 0, 0, { s: .66, r: .02 })); g.glow(mx + 20, my - 300, 520, 'b', .55 * (1 - sit));
    if (sl > 0) { X.desk(g, mx + dx + 20, 838, { w: 660, h: 160 }); X.lamp(g, mx + dx - 226, 838, { s: .95, on: t > 8.25 ? 1 : 0 }); if (t > 8.125) { X.book(g, mx + 40, 838, { w: 230, h: 60 }); } }
    // bubbles
    const h = 64, y = [240, 398, 556, 714, 872], bub = (i, s, x, side, c, t0, tail = true) => { if (t < t0 || !s) return; const k = E.back(map(t, t0, t0 + .16)); X.bubble(g, x, y[i], s, { h, c: mix(c, 'w', c === 'b' ? .5 : .28), side, k, f: c, fa: .2, tail, seed: 2400 + i * 9 }); const W = Pen.measure(s, h); g.glow(x + (side < 0 ? W / 2 : -W / 2), y[i] - 85, W * .5 + 210, mix(c, 'w', .45), .30 * k, 170); };
    const caret = (t * 3.2 % 1) < .55 ? '|' : '';
    bub(0, typed(CHAT[0], t) + (t < 3.6 ? caret || ' ' : ''), 560, -1, 'b', 2.5, t < 3.7); bub(1, t > 3.68 ? typed(CHAT[1], t) + (t < 4.65 ? caret || ' ' : '') : '', 560, -1, 'b', 3.68);
    bub(2, 'hangi konu?', 1470, 1, 'o', 5); bub(3, t >= 5.6 ? typed(CHAT[2], t) : '', 560, -1, 'b', 5.6); bub(4, 'tamam. otur.', 1470, 1, 'o', 7.27);
    if (t > 4.62 && t < 5) for (let i = 0; i < 3; i++) g.shape(ell(1395 - 46 + i * 46, 500 - Math.max(0, Math.sin(t * 12 - i * 1.1)) * 16, 9), { f: 'o', fa: 1, c: 'o', w: 2, seed: 2460 + i });
    g.glow(930, 420, 760, 'w', .10);
  }

  const NIGHT = { amb: [.15, .17, .23], sat: .9, vig: .75, ghost: .28 }, FIRE = { amb: [.52, .50, .48], sat: 1.12, vig: .62, ghost: .2 };
  function PUNCH(k, r = 0) { return u => ({ z: 1.0 + k * Math.exp(-u * 11) + u * .05, r: r * (1 - map(u, 0, .6)) }); }
  const SHOTS = [
    { t: 0, d(g, u, t) {   // the leaf from `zero` lies on his face
      const br = Math.sin(u * 5.2) * .5 + .5, s = 6.1, wake = map(u, .95, 1.25);
      act(g, 960, 610 + 291 * s, { s, legs: false, energy: 0, pose: { eye: 0, smile: -.2, lh: [-60, 90], rh: [60, 90], bag: .8 } });
      g.at(960 + wake * noise(t * 30) * 8, 318 - br * 10, () => { const w = 620, k = 1 + br * .02, c = 26 * br; g.at(0, 0, () => {
        g.shape([[-w / 2, 0], [w / 2, -6], [w / 2 + 8, 300], [w / 2 - 14, 590 - c], [0, 604], [-w / 2 + 10, 588 - c * .4], [-w / 2 - 6, 300]], { smooth: false, f: 'w', fa: .13, w: 9, seed: 2500 }); g.shape([[-w / 2 + 6, 6], [w / 2 - 6, 0], [w / 2 - 2, 112], [-w / 2 + 2, 116]], { smooth: false, bg: false, f: 'r', fa: .72, c: null });
        for (const x of [-170, 170]) g.circle(x, 56, 17, { w: 7, seed: 2502 + x });
        g.text('SINAV', 0, 330, { h: 176, al: 'c', w: 17 }); g.text('YARIN', 0, 540, { h: 150, al: 'c', c: 'r', w: 15 }); }, { s: k }); });
    }, cam: u => ({ z: 1.02 + u * .05, r: -.02 + u * .012 }), look: () => ({ amb: [.48, .50, .55], sat: .6, vig: .9, ghost: .4 }) },
    { t: 1.25, d(g, u, t) {   // eyes snap open
      const o = E.back(map(u, .02, .16)); headAt(g, 960 + noise(t * 26) * 5, 600, 9.6, { eye: 1.42 * o, lx: noise(t * 9) * .1, ly: 0, browY: 1.3 * o, browA: .9, bag: .9, smile: -.5, open: .1 }, 0);
      if (u < .34) g.at(960 + 380 * u / .34, 520 - 1250 * E.in(u / .34) - 200 * u, () => { g.rect(-330, -300, 660, 600, { f: 'w', fa: .13, w: 9, seed: 2500 }); g.text('SINAV', 0, 30, { h: 176, al: 'c', w: 17 }); g.text('YARIN', 0, 240, { h: 150, al: 'c', c: 'r', w: 15 }); }, { r: u * 3.2, s: 1 + u });
    }, cam: u => ({ z: lerp(1, 1.16, E.back(map(u, 0, .2))) + u * .05, y: 560 }), look: () => ({ amb: [.40, .42, .47], sat: .55, vig: .9 }) },
    { t: 1.875, d(g, u, t) { const k = Math.exp(-u * 11) * Math.sin(u * 60) * 9; X.clock(g, 600 + k, 540, 330, 23.6834, {}); g.text('23:41', 1050, 625, { h: 215, w: 19, c: 'r' }); g.glow(1330, 540, 620, 'r', .33); g.glow(560, 460, 700, 'b', .35); },
      cam: u => ({ z: 1 + u * .06 }), look: () => ({ amb: [.24, .27, .33], sat: .75, vig: .8 }) },
    { t: 2.5, d: (g, u, t, S) => chat(g, t, S), cam: (u, t, S) => S.cams(t, [[2.5, { x: 940, y: 560, z: 1.02 }], [6.1, { x: 960, y: 552, z: 1.05 }]], 'sine'), look: () => NIGHT },
    { t: 6.1, d(g, u, t) {   // the sunburst thinks about "hepsi."
      const b = Math.max(0, ...[.2, .4].map(q => 1 - Math.abs(u - q - .05) / .055)); g.at(960, 540, () => X.claude(g, 0, 0, 330, { t, think: 0 }), { sx: 1 + b * .12, sy: 1 - .92 * E.sine(clamp(b)), r: Math.sin(t * .8) * .1 }); g.glow(960, 540, 1100, 'o', .2);
    }, cam: u => ({ z: 1 + u * .07 }), look: () => ({ ...NIGHT, amb: [.2, .18, .2] }) },
    { t: 6.7, d(g, u, t) {   // sheepish
      const k = E.back(map(u, .06, .24)), p = { eye: 1.05, lx: lerp(.75, -.55, ease(u, .3, .36)), ly: -.1, turn: .3, browY: 1, browA: .95, bag: .8, smile: .4, tilt: .06 }; headAt(g, 960, 570, 6.4, p, 0); grin(g, { head: [960, 570] }, 6.4, p, .55 + .45 * k, map(u, .1, .55)); g.glow(620, 1000, 1100, 'b', .7); g.glow(1700, 500, 800, 'o', .4);
    }, cam: u => ({ z: 1 + u * .06 }), look: () => ({ ...NIGHT, amb: [.24, .26, .32] }) },
    { t: 7.25, d: (g, u, t, S) => chat(g, t, S), cam: (u, t, S) => S.cams(t, [[7.25, { x: 960, y: 552, z: 1.05 }], [7.9, { x: 930, y: 560, z: 1.07 }], [8.6, { x: 640, y: 620, z: 1.38 }]], 'in'), look: (u, t) => ({ ...NIGHT, fade: t < 8.6 ? 1 : 0 }) },

    { t: 8.75, d(g, u, t) {   // THE DROP
      const k = E.out(map(u, 0, .22)), hit = Math.exp(-u * 6); X.burst(g, 960, 600, 330, 1300, 34, { c: 'y', w: 9, a: .75, rot: u * .35 + Math.floor(t * 12) * .02 }); speed(g, t, { n: 18, a: .55, r0: 640 });
      for (let i = 0; i < 3; i++) { const q = map(u, i * .09, .55 + i * .12); if (q > 0 && q < 1) g.circle(960, 640, 160 + 1250 * E.out(q), { w: 22 * (1 - q) + 3, c: i ? 'o' : 'w', a: 1 - q, seed: 2600 + i }); }
      const p = blend({ ...P.stand, hy: 40, lh: [-30, 60], rh: [30, 60], nod: .6 }, { lh: [-88, 22], rh: [88, 22], lb: -1, rb: 1, lf: [-46, 0], rf: [46, 0], hy: 12, sh: 1, nod: -.35, eye: 1.15, ly: -.1, browA: -1, browY: -.3, smile: 1, open: .85, lean: noise(t * 22) * .02 }, E.back(map(u, 0, .16)));
      const J = hero(g, 960 + noise(t * 30) * 5, 1064, 1.72, p, t, { k: k * (1.05 + .25 * hit), en: k }); for (const h of [J.lh, J.rh]) { g.shape(ell(h[0], h[1], 30), { f: 's', fa: .78, w: 7, seed: 2610 }); for (let i = 0; i < 3; i++) g.line(h[0] - 12 + i * 12, h[1] - 18, h[0] - 12 + i * 12, h[1] + 4, { w: 5, seed: 2612 + i }); }
      sparks(g, 960, 640, 330, 330, t, 30); g.glow(960, 640, 1000, AM, .75 + .3 * hit); g.glow(960, 700, 420, 'o', .5);
      const q = map(u, .5, .625); if (q > 0) for (const [i, ch] of [...'TURBO'].entries()) { const kk = E.back(map(u, .30 + i * .065, .42 + i * .065)); if (kk > 0) g.at([232, 520, 960, 1400, 1688][i], [610, 352, 222, 352, 610][i], () => { g.text(ch, 0, 0, { h: 190, al: 'c', c: 'y', w: 28 }); g.glow(0, -90, 210, AM, .5); }, { s: Math.max(.01, 2.2 - 1.2 * kk), r: [-.3, -.17, 0, .17, .3][i] + noise(t * 14, i) * .03 }); }
    }, cam: (u, t) => ({ x: 960 + noise(t * 28) * 26 * Math.exp(-u * 4), y: 560 + noise(t * 28, 4) * 22 * Math.exp(-u * 4), z: 1.0 + .5 * Math.exp(-u * 10) + .05 * Math.exp(-Math.max(0, u - .625) * 8) * (u > .625) }), look: u => ({ ...FIRE, expo: 1 + 1.5 * Math.exp(-u * 13) }) },
    { t: 10, d(g, u, t) {   // eyes: sunburst in the pupils
      streaks(g, t, { n: 22, c: 'y', a: .5 }); const p = { eye: 1.12, lx: dart(t, 16) * .75, ly: dart(t, 16, 3) * .4, browA: -1.1, browY: -.5, bag: .35, smile: .2 }; headAt(g, 960 + noise(t * 30) * 6, 560, 10.4, p, 1, ME_UP); hairUp(g, { head: [960, 560] }, 10.4, p, t, 1);
      for (const s of [-1, 1]) g.at(960 + (s * 21 + p.lx * 5.1 * .85) * 10.4, 560 + p.ly * 9 * .8 * 10.4, () => X.claude(g, 0, 0, 38, { t: t * 2, think: 1 }), { r: t * 6 }); g.glow(960, 540, 1100, AM, .5);
    }, cam: PUNCH(.2), look: () => FIRE },
    { t: 10.3125, d(g, u, t) { paperBg(g); const q = map(u, -.02, .3); fx(g, FX.ftc, 170, 300, { h: 112, a: .8 }); const tip = fx(g, FX.parts, 150, 710, { h: 185, c: 'w', w: 17, p: q }); hand(g, tip[0], tip[1], 1.75, Math.sin(t * 70) * .05); sparks(g, tip[0], tip[1], 110, 120, t, 16, 4); g.glow(tip[0], tip[1], 620, AM, .7); }, cam: PUNCH(.14), look: () => FIRE },
    { t: 10.625, d: storm, cam: (u, t, S) => ({ z: lerp(1.42, 1.0, E.out(map(u, 0, .7))) * (1 + .035 * S.beat(t)), y: lerp(640, 545, E.out(map(u, 0, .7))), r: lerp(-.045, .012, E.sine(map(u, 0, 1.25))) }), look: () => FIRE },
    { t: 11.875, d(g, u, t, S) {   // lecture video, 3.4x
      const f = Math.floor(t * 13), PR = { top: 'v', topA: .5, leg: 'g', hair: 'short', hc: [196, 196, 190], glasses: true, moustache: true }, k = E.back(map(u, .02, .2));
      g.shape(X.rrect(90, 110, 1200, 830, 30), { smooth: false, w: 9, f: 'b', fa: .07, seed: 2700 }); g.clip(rect(100, 120, 1180, 700), () => {
        for (let i = 0; i < 4; i++) fx(g, [FX.geo, FX.der, FX.taylor, FX.ratio, FX.chain, FX.atan][(i + f) % 6], 150, 232 + i * 172, { h: 60, a: .9 });
        act(g, 1010 + dart(t, 13) * 60, 900, { who: PR, s: 1.75, pose: { lh: [-70 + dart(t, 13, 1) * 30, -40 + dart(t, 13, 2) * 60], rh: [66 + dart(t, 13, 5) * 20, 10 + dart(t, 13, 3) * 60], lb: -1, rb: 1, turn: dart(t, 13, 6) * .7, open: .3 + .5 * hash(f, 9), smile: .2, browY: 1, lean: dart(t, 13, 8) * .12 } }); });
      g.line(140, 880, 1240, 880, { w: 10, a: .4 }); g.line(140, 880, 140 + 1100 * lerp(.08, .93, map(u, 0, .625)), 880, { w: 13, c: 'r' }); g.shape(ell(140 + 1100 * lerp(.08, .93, map(u, 0, .625)), 880, 19), { f: 'r', fa: 1, c: 'w', w: 4 });
      const p = { ...P.sit, turn: -.55, lx: -.7, nod: .3 * Math.sin(t * 34), eye: 1.2, browA: -.7, smile: .5, bag: .4, lh: [-34 + wr(t)[0], 58 + wr(t)[1]], rh: [30 + wr(t, 9, 2)[0], 62] }; hero(g, 1570, 1070, 1.75, p, t, { k: .85 });
      g.at(1545, 262, () => { g.text('3.4x', 0, 0, { h: 200, al: 'c', c: 'y', w: 25 }); }, { s: 2 - k, r: -.08 }); g.glow(690, 500, 900, 'b', .4); g.glow(1570, 700, 650, AM, .6);
    }, cam: PUNCH(.12), look: () => FIRE },
    { t: 12.5, d(g, u, t) {   // the tower of mugs
      const every = B / 5, n = 5 + Math.floor(u / every), q = (u % every) / every, base = 985, H = 89; X.desk(g, 960, base, { w: 1500, h: 200 });
      const pos = i => [1180 + Math.sin(i * .9) * 14 + noise(t * 5) * i * 1.8, base - i * H], MC = ['w', 'p', 'w', 'b', 'w', 'm', 'o'];
      for (let i = 0; i < n; i++) { const [x, y] = pos(i), sq = i === n - 1 ? 1 - .22 * Math.exp(-q * 5) : 1; g.at(x, y, () => X.mug(g, 0, 0, { s: 1.7, c: MC[i % 7], steam: i === n - 1 ? 1 : 0, t }), { sx: 2 - sq, sy: sq }); }
      const [hx, hy] = pos(n - (q < .25 ? 1 : 0)), top = [hx + 30, hy - 60 - (q < .25 ? 0 : 150 * Math.sin((q - .25) / .75 * Math.PI))], X0 = 620, Y0 = 1150, s = 1.75, sy0 = Y0 - (115 - 40 + 104) * s;
      hero(g, X0, Y0, s, { ...P.sit, hy: 40, turn: .5, nod: -.6, lx: .5, ly: -1, eye: 1.2, open: .5, smile: .9, browY: .8, lh: [-34 + wr(t)[0], 60 + wr(t)[1]], rh: [40, 60], hair: 0 }, t, { arms: [[(top[0] - 60 - X0) / s, (top[1] - sy0) / s, -40, 1]] });
      if (q >= .25) g.at(top[0], top[1] + 60, () => X.mug(g, 0, 0, { s: 1.7, c: MC[n % 7], steam: 0, t }));
      g.glow(620, 800, 720, AM, .7); g.glow(1200, 420, 620, 'o', .3);
    }, cam: u => ({ x: 960, y: lerp(610, 500, E.sine(map(u, .02, .6))), z: lerp(1.22, 1.1, E.sine(map(u, 0, .6))) + .12 * Math.exp(-u * 12), r: .025 }), look: () => FIRE },
    { t: 13.125, d(g, u, t, S) {   // four arms
      const a = wr(t, 8), b = wr(t, 9, 1.3), c = wr(t, 7, 2.6), s = 2.05, X0 = 900, Y0 = 1110, dr = (Math.sin(t * TAU / B / 2) + 1) / 2;
      pages(g, t, 9, 31, { x: 900, y: 820, v: 1.5 });
      const mug = g => X.mug(g, 6, 26, { s: 1, steam: 0, t }), pen = g => g.line(0, 0, -7, 30, { w: 6, c: 'o' }), pen2 = g => g.line(0, 0, 7, 30, { w: 6, c: 'o' });
      const k4 = E.back(map(u, .02, .2)); hero(g, X0 + noise(t * 24) * 4, Y0, s, { ...P.sit, turn: Math.sin(t * 15) * .4, nod: .45, ly: .6, lx: dart(t, 12) * .7, eye: 1.05, browA: -1, smile: .75, open: .28, bag: .4, lh: [-46 + a[0], 44 + a[1]], rh: [46 + b[0], 44 + b[1]] }, t, { onL: pen, onR: pen2, arms: [[lerp(-30, -158, k4), lerp(60, -52, k4) + c[1], 30 * k4, -1, g => X.book(g, -20, 14 + c[1] * .4, { w: 130, h: 52, r: -.12 })], [lerp(40, lerp(150, 66, dr), k4), lerp(60, lerp(-28, -56, dr), k4), -34, 1, mug]] });
      X.desk(g, 900, 905, { w: 1250, h: 200 }); for (const [x, sd] of [[610, 1], [790, 2], [1010, 3]]) { g.shape([[x - 86, 905], [x - 66, 880], [x + 80, 880], [x + 92, 905]], { smooth: false, f: 'w', fa: .35, w: 4, seed: 2750 + sd }); }
      X.stack(g, 1390, 905, 5, { w: 190 }); const f = Math.floor(t / B * 2); g.at(1560, 440, () => X.claude(g, 0, 0, 105 * (1 + .14 * S.beat(t, 6)), { t, think: 1 }), { r: t * 1.6 });
      fx(g, [FX.sinc, FX.harm, FX.third, FX.euler][f % 4], 1560, 230, { h: 96, al: 'c', c: 'o' }); fx(g, [FX.third, FX.euler, FX.sinc, FX.harm][f % 4], 330, 300, { h: 100, al: 'c', c: 'w' });
      sparks(g, 900, 700, 330, 300, t, 20, 2); g.glow(900, 740, 900, AM, .75); g.glow(1560, 440, 500, 'o', .4);
    }, cam: (u, t) => ({ x: 940, y: 590, z: 1.02 + .14 * Math.exp(-u * 10) + .06 * Math.exp(-Math.max(0, u - B) * 10) * (u > B ? 1 : 0) + u * .03, r: Math.sin(t * 5) * .012 }), look: () => FIRE },
    { t: 14.375, d: (g, u, t) => race(g, u, t, 23.6834, 27.3), cam: PUNCH(.16, .02), look: () => ({ amb: [.34, .37, .5], vig: .8 }) },
    { t: 15, d: teach, cam: u => ({ x: 940, z: 1.0 + .13 * Math.exp(-u * 10) + .05 * Math.exp(-Math.max(0, u - B) * 9) * (u > B ? 1 : 0) }), look: () => FIRE },
    { t: 16.25, d(g, u, t) {   // integral signs for pupils
      streaks(g, t, { n: 22, c: 'o', a: .5, dir: 1 }); const p = { eye: 1.38, lx: 0, ly: 0, browA: -.8, browY: .3, bag: .7, smile: .9 }; headAt(g, 960 + noise(t * 34) * 9, 560, 10.8, p, 1, ME_UP); hairUp(g, { head: [960, 560] }, 10.8, p, t, 1);
      for (const s of [-1, 1]) { g.wipe(ell(960 + s * 21 * 10.8, 560, 74, 118)); fx(g, FX.I, 960 + s * 21 * 10.8 + 4, 588, { h: 122, w: 17, c: 'y', al: 'c' }); } g.glow(960, 540, 1100, AM, .55);
    }, cam: PUNCH(.2), look: () => FIRE },
    { t: 16.5625, d(g, u, t) { pages(g, t * 1.2, 26, 57, { x: 960, y: 820, v: 1.5, s: 1.7 }); const p = { ...P.cheer, happy: 0, eye: 1.25, browY: 1, smile: 1, open: .9, hy: -30 }; hero(g, 960, 1010 - 60 * Math.sin(map(u, 0, .3125) * Math.PI), 1.5, { ...p, lf: [-34, -34], rf: [34, -20] }, t); sparks(g, 960, 600, 300, 300, t, 16, 5); g.glow(960, 660, 950, AM, .75); }, cam: PUNCH(.16, -.03), look: () => FIRE },
    { t: 16.875, d(g, u, t) { paperBg(g, { r: .03 }); fx(g, FX.sinc, 180, 300, { h: 118, a: .75 }); fx(g, FX.e, 1000, 300, { h: 118, a: .75 }); const q = map(u, -.02, .42), und = map(u, .44, .54), tip = fx(g, FX.fin, 330, 690, { h: 230, w: 21, p: q }), pt = und > 0 ? [330 + 1330 * und, 800] : tip; if (und > 0) g.line(330, 800, 330 + 1330 * und, 790, { w: 14, c: 'y' }); hand(g, pt[0], pt[1], 1.75, Math.sin(t * 70) * .05); sparks(g, pt[0], pt[1], 120, 120, t, 16, 6); g.glow(pt[0], pt[1], 640, AM, .7); }, cam: PUNCH(.14, .02), look: () => FIRE },
    { t: 17.5, d: surf, cam: u => ({ z: 1.0 + .12 * Math.exp(-u * 9), y: 540, r: Math.sin(u * 4.2) * .03 }), look: () => ({ ...FIRE, amb: [.46, .44, .42] }) },
    { t: 18.75, d: (g, u, t) => race(g, u, t, 27.3, 31.6668), cam: PUNCH(.16, -.02), look: u => ({ amb: [lerp(.34, .66, map(u, 0, .6)), lerp(.37, .5, map(u, 0, .6)), .5], vig: .7, ghost: .3 }) },
    { t: 19.375, d(g, u, t) {   // what is left of him
      const p = { eye: 1.36, lx: noise(t * 14) * .25, browY: .9 + noise(t * 18, 2) * .4, browA: .15, bag: 1, smile: 1, tilt: noise(t * 20) * .03 }, x = 960 + noise(t * 32) * 9, y = 590 + noise(t * 32, 2) * 6; smoke(g, 790, 250, t * 1.6, 1, 2.2); smoke(g, 1180, 220, t * 1.6 + .4, 1, 2, 3); headAt(g, x, y, 6.6, p, 1, ME_UP); hairUp(g, { head: [x, y] }, 6.6, p, t, .55); grin(g, { head: [x, y] }, 6.6, p, .7 + .5 * E.back(map(u, .1, .32))); g.glow(1500, 200, 1100, 'o', .55);
    }, cam: u => ({ z: 1.02 + .12 * Math.exp(-u * 10) + u * .04 }), look: () => ({ amb: [.58, .52, .5], ghost: .3 }) },
    { t: 20, d: dawn, cam: (u, t, S) => S.cams(t, [[20, { x: 940, y: 590, z: 1.16 }], [21.2, { x: 960, y: 545, z: 1.03 }], [23.6, { x: 960, y: 545, z: 1.0 }]], 'out'), look: u => ({ amb: [lerp(.42, .56, ease(u, 0, 1.6)), lerp(.38, .53, ease(u, 0, 1.6)), lerp(.42, .5, ease(u, 0, 1.6))], sun: [ease(u, .1, 2.2) * .62, 470, 430, 34], sunC: [1, lerp(.62, .8, map(u, 0, 4)), lerp(.42, .55, map(u, 0, 4))], vig: .5, ghost: .3 }) },
  ];

  function storm(g, u, t, S) {
    const beat = S.beat(t); for (const q of STORM) { const p = map(u, q.d * .62 - .1, q.d * .62 + .30); if (p > 0) fx(g, q.n, q.x + noise(t * 3 + q.x) * 3, q.y + noise(t * 3 + q.y, 2) * 3, { h: q.h, c: q.c, r: q.r, p, w: q.h * .082 }); }
    X.burst(g, 960, 700, 320, 420, 26, { c: 'y', w: 7, a: .6 + .4 * beat, rot: t * .8 });
    const a = wr(t, 8), b = wr(t, 9, 2), pen = g => g.line(0, 0, 0, -30, { w: 7, c: 'w' }), s = 1.72;
    hero(g, 960, 1070, s, { ...P.stand, hy: 6 - 10 * beat, turn: Math.sin(t * 13) * .6, nod: -.4, ly: -.6, lx: Math.sin(t * 13) * .8, eye: 1.2, browA: -.9, open: .6, smile: .9, lh: [-82 + a[0] * 1.2, -52 + a[1] * 3], rh: [82 + b[0] * 1.2, -52 + b[1] * 3], lb: -1, rb: 1, lf: [-34, 0], rf: [34, 0] }, t, { onL: pen, onR: pen, arms: [[-118 + b[0] * 1.5, 14 + a[1] * 3, 20, -1, pen], [118 + a[0] * 1.5, 14 + b[1] * 3, -20, 1, pen]] });
    sparks(g, 960, 760, 260, 260, t, 22, 1); g.glow(960, 740, 1150, AM, .8 + .2 * beat); g.glow(960, 800, 420, 'o', .5);
  }
  function race(g, u, t, h0, h1) {   // clock spinning through the night
    const q = E.sine(map(u, 0, .5)), h = lerp(h0, h1, q), day = map(h, 28.5, 31.6); const night = 1 - map(h, 28.3, 29.3), mx = lerp(1130, 1740, map(h, 23.6, 29)), my = 250 - 90 * Math.sin(map(h, 23.6, 29) * Math.PI), sy = lerp(1190, 930, E.out(map(h, 28.8, 31.6)));
    if (night > 0) { g.at(mx, my, () => { g.shape(ell(0, 0, 80), { f: 'w', fa: .8, c: 'w', w: 6, seed: 2800 }); g.wipe(ell(36, -20, 68)); }, { a: night }); g.glow(mx, my, 620, 'b', .75 * night); }
    if (h > 28.8) { g.shape(ell(1430, sy, 128), { f: 'o', fa: .85, c: 'y', w: 7, seed: 2801 }); X.burst(g, 1430, sy, 150, 230, 18, { c: 'o', w: 9, rot: t * .3 }); g.wipe(rect(1100, 962, 800, 200)); g.line(1130, 960, 1740, 960, { w: 9, seed: 2803 }); g.glow(1430, 900, 900, 'o', .8 * map(h, 28.8, 31)); }
    for (let i = 0; i < 26; i++) { const x = hash(i, 91) * 1920, y = hash(i, 92) * 700, r = 5 + 8 * hash(i, 93); g.line(x - r * 4 * (1 - q), y, x + r, y, { w: 4, a: (1 - day) * .8, wob: 0 }); }
    X.clock(g, 620, 560, 370, h, {}); for (let i = 1; i < 7; i++) { const m = ((h - i * .045 * (1 - q * .8)) % 1) * TAU; g.line(620 + Math.sin(m) * 120, 560 - Math.cos(m) * 120, 620 + Math.sin(m) * 290, 560 - Math.cos(m) * 290, { w: 9, a: .4 * (1 - i / 7) * (1 - map(u, .42, .52)), wob: 0 }); }
    for (const o of [0, 180]) g.arc(620, 560, 415, 415, t * 700 % 360 + o, t * 700 % 360 + 90 + o, { w: 9, c: 'y', a: .9 * (1 - map(u, .45, .55)) });
    g.at(1430, 640, () => g.text(hhmm(h), 0, 0, { h: 205, al: 'c', w: 20, c: day > .9 ? 'o' : 'r' }), { s: 1 + .18 * Math.exp(-Math.max(0, u - .5) * 9) * (u > .5 ? 1 : 0) }); g.glow(1430, 580, 520, day > .9 ? 'o' : 'r', .3); g.glow(620, 520, 600, 'w', .22);
  }
  // squeeze theorem ("sandviç teoremi"), with a sandwich
  const SQ = (() => { const f = (fn, n) => Array.from({ length: n + 1 }, (_, i) => { const x = -1 + 2 * i / n; return [x * 390, fn(x) * -250]; }); return { up: f(x => x * x, 40), dn: f(x => -x * x, 40), md: f(x => Math.abs(x) < .012 ? 0 : x * x * Math.sin(4.2 / x), 520) }; })();
  function teach(g, u, t, S) {
    const p = q => map(u, q, q + .28);
    g.text('sandviç teoremi', 120, 178, { h: 96, c: 'y', w: 9, p: map(u, 0, .22) }); fx(g, FX.sq, 740, 1000, { h: 86, al: 'c', p: map(u, .1, .55), w: 8.6 });
    g.at(740, 520, () => { g.line(-440, 0, 440, 0, { w: 5, a: .8 }); g.line(0, 292, 0, -292, { w: 5, a: .8 }); g.stroke(SQ.up, { raw: true, c: 'b', w: 11, p: p(.05), seed: 2850 }); g.stroke(SQ.dn, { raw: true, c: 'b', w: 11, p: p(.05), seed: 2851 }); g.stroke(SQ.md, { raw: true, c: 'p', w: 6, p: p(.2), jit: .3, wob: 0, seed: 2852 }); const k = map(u, .6, .75); if (k > 0) g.circle(0, 0, 60 - 26 * E.back(k), { w: 8, c: 'y', seed: 2853 }); });
    const sx = 178, sy = 470; g.at(sx, sy, () => X.claude(g, 0, 0, 86 * (1 + .12 * S.beat(t, 6)), { t, think: .8 }), { r: Math.sin(t * 6) * .25 }); const tx = lerp(400, 700, ease(u, .1, .7)), ty = lerp(330, 500, ease(u, .1, .7)) + Math.sin(t * 22) * 12; g.line(sx + 78, sy - 6, tx, ty, { w: 8, c: 'o' }); g.glow(sx, sy, 460, 'o', .5);
    const a = wr(t, 9), bite = S.beat(t, 4), sand = g => g.at(-4, -10, () => { g.shape([[-46, 6], [0, -44], [48, 6]], { smooth: false, f: 's', fa: .8, w: 4.5, seed: 2860 }); g.stroke([[-44, 14], [-20, 20], [0, 12], [22, 20], [46, 13]], { c: 'm', w: 8, smooth: true }); g.rect(-46, 22, 94, 13, { f: 's', fa: .8, w: 4, seed: 2861 }); }, { r: -.3 });
    hero(g, 1470, 1085, 1.95, { ...P.sit, hy: 40, turn: -.5, lx: -.6, ly: -.3, nod: Math.sin(t * 30) * .3, eye: 1.2, browY: .7, smile: .6, open: .2 + .6 * bite, bag: .6, lh: [-60 + a[0], 60 + a[1]], rh: [lerp(66, 28, bite), lerp(40, -36, bite)], rb: -1 }, t, { onL: g => g.line(0, 0, -8, 30, { w: 6, c: 'o' }), onR: sand, k: .9 });
    sparks(g, 1470, 720, 260, 280, t, 14, 3); g.glow(1470, 720, 760, AM, .75); g.glow(700, 420, 800, 'w', .22);
  }
  // y = sin x is a wave, the sunburst is the sun
  function surf(g, u, t, S) {
    const v = u * 520, wy = x => 690 - 128 * Math.sin((x + v) / 205) - 14 * Math.sin((x + v) / 60 + t * 6), slope = x => Math.atan2(wy(x + 6) - wy(x - 6), 12);
    g.at(1420, 300, () => X.claude(g, 0, 0, 170 * (1 + .1 * S.beat(t, 6)), { t, think: .5 }), { r: t * .7 }); g.glow(1420, 300, 900, 'o', .5);
    const W = Array.from({ length: 66 }, (_, i) => { const x = -30 + i * 30.5; return [x, wy(x)]; });
    g.shape([...W, [1960, 1110], [-30, 1110]], { smooth: false, f: 'b', fa: .34, c: null }); for (let i = 0; i < 34; i++) { const x = ((i * 62 - v) % 2108 + 2108) % 2108 - 80; g.line(x, wy(x) + 26, x - 90, wy(x) + 240 + 120 * hash(i, 5), { c: 'b', w: 7, a: .5, seed: 2900 + i }); }
    g.stroke(W, { raw: true, w: 17, c: 'w', seed: 2940 }); g.stroke(W.map(([x, y]) => [x, y + 30]), { raw: true, w: 7, c: 'b', seed: 2941 });
    const X0 = lerp(560, 820, E.sine(map(u, 0, 1.25))), Y0 = wy(X0) - 6, a = slope(X0);
    for (let i = 0; i < 22; i++) { const ph = (t * 1.9 + hash(i, 61)) % 1, x = X0 - 110 - ph * (260 + 300 * hash(i, 62)), y = Y0 + 10 - Math.sin(ph * Math.PI) * (60 + 190 * hash(i, 63)); g.shape(ell(x, y, 5 + 9 * hash(i, 64), undefined, 0, 360, 7), { f: 'w', fa: .5, c: 'b', w: 3, a: 1 - ph, jit: 0, seed: 2950 + i }); }
    g.at(X0, Y0, () => {
      g.shape([[-190, -26], [-150, -4], [150, -4], [205, -34], [150, -24], [-150, -26]], { f: 'r', fa: .75, w: 6, seed: 2970 }); g.line(-140, -14, 150, -14, { w: 4, a: .8 });
      hero(g, 0, -24, 1.32, { hy: 36 + 8 * Math.sin(t * 9), lf: [-66, 0], rf: [66, 0], lean: .16 + Math.sin(t * 7) * .07, turn: .55, lx: .5, lh: [-92, -10 + Math.sin(t * 8) * 16], rh: [92, 6 - Math.sin(t * 8) * 16], lb: -1, rb: 1, happy: 0, eye: 1.15, browY: .8, smile: 1, open: .95 }, t, { k: .9 });
    }, { r: a * .75 });
    fx(g, FX.ysin, 130, 190, { h: 120, c: 'y', w: 12, p: map(u, 0, .25) }); fx(g, FX.area, 1210, 960, { h: 104, c: 'w', w: 11, p: map(u, .5, .85) }); sparks(g, X0, Y0 - 230, 200, 220, t, 14, 7); g.glow(X0, Y0 - 240, 780, AM, .75);
  }
  function dawn(g, u, t, S) {
    const run = map(t, 23.72, 24.3), go = t > 23.72, calm = map(t, 20.6, 21), vib = (1 - run) * (.5 + .5 * calm), dy = 830;
    // window: the sky turns light
    const sky = ease(t, 20, 22.6); g.at(1530, 96, () => { g.rect(-212, 0, 424, 440, { f: mix('b', 'o', sky), fa: .16 + .34 * sky, w: 10, seed: 3000 }); g.clip(rect(-206, 6, 412, 428), () => { const sy = lerp(520, 270, sky); g.shape(ell(40, sy, 78), { bg: false, f: 'y', fa: .9, c: 'y', w: 5, seed: 3001 }); g.shape([[-230, 440], [-230, 372], [-150, 352], [-120, 300], [-70, 300], [-70, 350], [10, 350], [10, 322], [80, 322], [80, 366], [160, 366], [160, 310], [230, 310], [230, 440]], { smooth: false, f: 'g', fa: .5, w: 5, seed: 3002 }); }); g.line(0, 0, 0, 440, { w: 9, seed: 3003 }); g.line(-212, 190, 212, 190, { w: 9, seed: 3004 }); g.line(-240, 452, 240, 452, { w: 14, c: 'h', seed: 3005 }); });
    for (let i = 0; i < 2; i++) { const bx = lerp(1420, 1760, map(t, 21.6 + i * .3, 24.6 + i * .3)) - i * 60, by = 210 + i * 34 + Math.sin(t * 9 + i) * 7, f = Math.sin(t * 13 + i * 2) * 9; if (t > 21.6 && bx < 1725) g.stroke([[bx - 20, by - f], [bx - 8, by - 3], [bx, by + 4], [bx + 8, by - 3], [bx + 20, by - f]], { w: 5, seed: 3010 + i }); }
    X.clock(g, 1150, 232, 100, 7.6667 + map(t, 20, 25) * .01, {}); g.glow(1530, 320, 800, 'o', .45 * sky);
    // he
    if (run < 1) {
      const an = ease(t, 23.4, 23.66), X0 = 900 + noise(t * 34) * 6 * vib - an * 46 * (go ? 0 : 1) + 1700 * E.in(run), Y0 = 1090 + noise(t * 31, 4) * 4 * vib, s = 1.95;
      const bl = [21.05, 22.45].some(q => Math.abs(t - q) < .055) ? .05 : 1, reach = track(t, [[20, { rh: [96, -70], rb: 1 }], [20.28, { rh: [96, -78], rb: 1 }], [20.625, { rh: [146, 6], rb: 1 }, 'in'], [20.95, { rh: [146, 8], rb: 1 }], [21.4, { rh: [80, 38], rb: -1 }]]);
      const p = go ? { ...gait(t * 3.4, 1, 1), hy: 20, eye: 1.3, bag: 1, browY: 1, smile: 1, open: .5 } : { ...P.sit, hy: 44 + an * 18, lean: -an * .25, lh: [-80, 38], rh: reach.rh, rb: reach.rb, eye: 1.32 * bl, lx: noise(t * 11) * .25, ly: 0, bag: 1, browY: .9 + noise(t * 16, 2) * .35, browA: .2, smile: 1, sh: .5, tilt: noise(t * 26) * .025 * vib };
      const J = hero(g, X0, Y0, s, p, t, { k: lerp(.45, .75, go ? 1 : 0), fl: go ? 1 : 0, bag: go, onR: t < 20.625 ? g => sheet(g, 6, -34, 78, 100, .1, 3050, { lines: 3 }) : null });
      if (!go) grin(g, J, s, p, 1.0 + .1 * calm); if (!go) { smoke(g, J.head[0] - 46, J.head[1] - 150, t, 1, 1.55); smoke(g, J.head[0] + 62, J.head[1] - 140, t * 1.1 + .37, .8, 1.1, 3); };
      g.glow(X0, 760, 560, AM, .28);
    }
    if (t > 23.72) for (let i = 0; i < 9; i++) { const q = map(t, 23.74 + i * .035, 24.5 + i * .06); if (q > 0 && q < 1) puff(g, 940 + i * 112, 1020 - 40 * hash(i, 3) - 70 * q, 24 + 62 * E.out(q), .95 * (1 - q), i, q * 2); }
    // desk, mugs, the finished pile
    X.desk(g, 900, dy, { w: 1300, h: 230 }); const wb = go ? Math.exp(-(t - 23.75) * 1.1) * Math.sin((t - 23.75) * 11) : noise(t * 9) * .12;
    [[330, 6], [430, 4]].forEach(([x, n], j) => { for (let i = 0; i < n; i++) { const top = j === 0 && i === n - 1, f = top ? map(t, 24.22, 24.62) : 0; g.at(x + Math.sin(i * 1.4 + j) * 7 + wb * i * 9 - f * 150, dy - i * 60 - (f > 0 ? 70 * Math.sin(f * Math.PI) - 330 * f * f : 0), () => X.mug(g, 0, 0, { s: 1.12, c: ['w', 'p', 'b', 'w', 'm', 'o'][(i + j * 2) % 6], steam: 0, t }), { r: wb * i * .03 - f * 2.6 }); } });
    const hp = t > 20.625 ? 1 - .05 * Math.exp(-(t - 20.625) * 10) : 1; g.at(1330, dy, () => { for (let i = 0; i < 15; i++) { const o = (hash(i, 71) - .5) * 26; g.shape([[-92 + o, -i * 14], [92 + o, -i * 14 - 2], [92 + o, -i * 14 - 14], [-92 + o, -i * 14 - 13]], { smooth: false, f: 'w', fa: .2 + .15 * (i % 2), w: 3.4, seed: 3080 + i }); } if (t >= 20.625) g.shape([[-96, -212], [90, -214], [96, -226], [-90, -226]], { smooth: false, f: 'y', fa: .5, w: 4.5, seed: 3099 }); }, { sx: 1, sy: hp });
    for (let i = 0; i < 7; i++) { const q = map(t, 23.78 + i * .04, 25.6 + i * .12); if (q > 0) { const d = E.out(clamp(q * 1.8)); sheet(g, 1040 + (hash(i, 81) - .2) * 900 * d + Math.sin(q * 9 + i) * 40, 760 - (260 + 330 * hash(i, 82)) * d + 700 * q * q, 96, 122, Math.sin(q * 7 + i * 2) * .9, 3110 + i * 7, { lines: 3 }); } }
    if (t > 21.2) g.text('tamamdır.', 118, 300, { h: 138, w: 16, p: map(t, 21.25, 21.75) });
  }

  CHALK.turboKit = { FX, pageAt, fx, AM, ME_UP, flame, sparks, hairUp, grin, puff, smoke, hero, hand, sheet, pages, headAt, paperBg, wr, dart };   // used by exam.js and loop.js (loaded later)
  const pick = t => { let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1].t - 1e-4) i++; return SHOTS[i]; };
  CHALK.film.scenes.turbo = {
    ghostAt: 11.8,
    look(t, S) { const s = pick(t), u = t - s.t; return { ...s.look(u, t, S), cam: s.cam(u, t, S) }; },
    draw(g, t, S) { const s = pick(t); s.d(g, t - s.t, t, S); },
  };
})();
