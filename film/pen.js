// Chalk pen: every mark in the film goes through this class.
// World space is the board: 1920 x 1080 units, origin top left, y down.
// The canvas only stores colour + coverage; the shader in engine.js turns coverage into chalk grain.
(() => {
  const COL = {
    w: [240, 236, 224],   // white chalk
    y: [255, 208, 74],    // yellow: his enthusiasm
    o: [255, 150, 70],    // orange
    p: [255, 130, 150],   // pink
    r: [240, 84, 74],     // red
    b: [110, 176, 255],   // blue: phone, night
    m: [120, 222, 170],   // mint
    v: [186, 150, 255],   // violet
    s: [255, 196, 160],   // skin
    h: [176, 120, 76],    // brown hair
    g: [150, 156, 152],   // grey: no colour left
  };
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const lerp = (a, b, k) => a + (b - a) * k;
  const map = (t, a, b) => clamp((t - a) / (b - a));               // 0..1 while t goes a..b
  const E = {
    in: k => k * k * k, out: k => 1 - (1 - k) ** 3,
    io: k => k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2,
    sine: k => .5 - .5 * Math.cos(Math.PI * k),
    back: k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2,         // overshoots then settles
    elastic: k => k <= 0 ? 0 : k >= 1 ? 1 : 2 ** (-10 * k) * Math.sin((k * 10 - .75) * 2.0944) + 1,
  };
  const ease = (t, a, b, f = 'io') => E[f](map(t, a, b));
  const hash = (a, b = 0) => { let h = Math.imul((a * 7919) | 0, 374761393) + Math.imul((b * 104729) | 0, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const noise = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i, s), hash(i + 1, s), u) * 2 - 1; };
  const rgb = (c, a = 1) => { const k = typeof c === 'string' ? COL[c] : c; return `rgba(${k[0] | 0},${k[1] | 0},${k[2] | 0},${a})`; };
  const mix = (a, b, k) => { const A = typeof a === 'string' ? COL[a] : a, B = typeof b === 'string' ? COL[b] : b; return A.map((v, i) => lerp(v, B[i], k)); };

  // Catmull-Rom through points, resampled at about `step` units
  function curve(P, closed = false, step = 7) {
    if (P.length < 3 && !closed) return line(P, false, step);
    const n = P.length, out = [], at = i => closed ? P[(i + n) % n] : P[clamp(i, 0, n - 1)];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      const m = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
      for (let j = 0; j < m; j++) {
        const t = j / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(closed ? out[0].slice() : P[n - 1].slice());
    return out;
  }
  function line(P, closed = false, step = 9) {
    const Q = closed ? [...P, P[0]] : P, out = [];
    for (let i = 0; i < Q.length - 1; i++) {
      const [a, b] = [Q[i], Q[i + 1]], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
      for (let j = 0; j < m; j++) out.push([lerp(a[0], b[0], j / m), lerp(a[1], b[1], j / m)]);
    }
    out.push(Q[Q.length - 1].slice());
    return out;
  }
  const ell = (cx, cy, rx, ry = rx, a0 = 0, a1 = 360, n = 0) => {     // degrees, clockwise on screen
    n = n || Math.max(8, Math.ceil(Math.abs(a1 - a0) / 360 * Math.max(14, (rx + ry) * .45)));
    return Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
  };
  const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

  class Pen {
    constructor(ctx, glowCtx, objCtx) { this.c = ctx; this.gl = glowCtx; this.ob = objCtx; this.boil = 0; this.tip = null; this.n = 0; this.fade = 1; }
    begin(boil) { this.boil = boil; this.n = 0; this.tip = null; this.fade = 1; }
    // transforms apply to chalk, glow and object layers together
    push() { this.c.save(); this.gl.save(); this.ob.save(); }
    pop() { this.c.restore(); this.gl.restore(); this.ob.restore(); }
    move(x, y) { for (const k of [this.c, this.gl, this.ob]) k.translate(x, y); }
    rot(a) { for (const k of [this.c, this.gl, this.ob]) k.rotate(a); }
    scale(x, y = x) { for (const k of [this.c, this.gl, this.ob]) k.scale(x, y); }
    /** run fn inside a local transform; a = group alpha */
    at(x, y, fn, { s = 1, sx = s, sy = s, r = 0, a = 1 } = {}) { const f = this.fade; this.fade *= a; this.push(); this.move(x, y); if (r) this.rot(r); this.scale(sx, sy); fn(this); this.pop(); this.fade = f; }
    /** clip chalk to a polygon while fn runs */
    clip(P, fn, smooth = false) { this.c.save(); this._path(smooth ? curve(P, true) : P); this.c.clip(); fn(this); this.c.restore(); }
    _path(P) { const c = this.c; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }
    _seed(o) { return o.seed ?? (++this.n * 13 + 5); }

    /** The basic mark. o: c colour, w width, p end 0..1, p0 start, a alpha, smooth, closed, wob static wobble, jit boil, seed, taper, stick (draw the real chalk at the tip) */
    stroke(P, o = {}) {
      const { c = 'w', w = 5, p = 1, p0 = 0, a = 1, smooth = false, closed = false, wob = 1.3, jit = .9, taper = .25, dash = 0, raw = false, stick = false } = o;
      const seed = this._seed(o);
      if (p <= p0 || a * this.fade <= .004 || P.length < 2) return;
      let Q = raw ? P : smooth ? curve(P, closed) : line(P, closed);
      const N = Q.length, len = [0];
      for (let i = 1; i < N; i++) len.push(len[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
      const L = len[N - 1] || 1, s0 = p0 * L, s1 = p * L, bs = seed * 31 + this.boil * 977;
      const R = [];
      for (let i = 0; i < N; i++) {
        if (len[i] < s0 || len[i] > s1) {
          // exact cut points so the reveal is smooth
          if (i > 0 && len[i - 1] < s1 && len[i] > s1) { const k = (s1 - len[i - 1]) / (len[i] - len[i - 1]); R.push([lerp(Q[i - 1][0], Q[i][0], k), lerp(Q[i - 1][1], Q[i][1], k), s1]); }
          continue;
        }
        R.push([Q[i][0], Q[i][1], len[i]]);
      }
      if (R.length < 2) return;
      for (const q of R) {
        const s = q[2];
        q[0] += noise(s / 70, seed) * wob + noise(s / 34, bs) * jit;
        q[1] += noise(s / 70, seed + 1) * wob + noise(s / 34, bs + 1) * jit;
      }
      const ctx = this.c; ctx.fillStyle = rgb(c, a * this.fade);
      if (p < 1 && stick) this.tip = { x: R[R.length - 1][0], y: R[R.length - 1][1], m: ctx.getTransform(), c };
      const draw = seg => {
        const n = seg.length; if (n < 2) return;
        const l = [], r = [];
        for (let i = 0; i < n; i++) {
          const A = seg[Math.max(0, i - 1)], B = seg[Math.min(n - 1, i + 1)];
          let dx = B[0] - A[0], dy = B[1] - A[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
          const s = seg[i][2], e = Math.min(1, (s - s0) / (w * 1.6 + .01) + .55, (s1 - s) / (w * 1.6 + .01) + .55);
          const hw = w * .5 * (.86 + .24 * noise(s / 26, seed + 3) + .1 * noise(s / 9, bs + 2)) * lerp(1, e, taper);
          l.push([seg[i][0] - dy * hw, seg[i][1] + dx * hw]); r.push([seg[i][0] + dy * hw, seg[i][1] - dx * hw]);
        }
        ctx.beginPath(); l.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]));
        for (let i = r.length - 1; i >= 0; i--) ctx.lineTo(r[i][0], r[i][1]);
        ctx.closePath(); ctx.fill();
      };
      if (!dash) draw(R); else {
        let seg = []; for (const q of R) { if (((q[2] / dash) | 0) % 2 === 0) seg.push(q); else { draw(seg); seg = []; } } draw(seg);
      }
    }
    line(x0, y0, x1, y1, o) { this.stroke([[x0, y0], [x1, y1]], o); }
    circle(x, y, r, o = {}) { const { from = -90, ry = r, ...k } = o; this.stroke(ell(x, y, r, ry, from, from + 366), { ...k }); }
    arc(x, y, rx, ry, a0, a1, o) { this.stroke(ell(x, y, rx, ry, a0, a1), o); }

    /** Closed shape. bg: wipe what is behind it (default true). f: fill colour, fa: fill alpha, c/w: outline (c:null for none) */
    shape(P, o = {}) {
      const { bg = true, f = null, fa = .3, c = 'w', w = 4.5, smooth = true, jit = .9, p = 1, a = 1, bga = 1, ...k } = o;
      const seed = this._seed(o), bs = seed * 31 + this.boil * 977;
      const Q = (smooth ? curve(P, true) : line(P, true));
      if (jit) { let s = 0; Q.forEach((q, i) => { s += 7; q[0] += noise(s / 34, bs) * jit; q[1] += noise(s / 34, bs + 1) * jit; }); Q[Q.length - 1] = Q[0].slice(); }
      const ctx = this.c;
      if (bg) { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = `rgba(0,0,0,${bga * a * this.fade})`; this._path(Q); ctx.fill(); ctx.restore(); }
      if (f && fa > 0) { ctx.fillStyle = rgb(f, fa * a * this.fade); this._path(Q); ctx.fill(); }
      if (c) this.stroke(Q, { c, w, p, a, raw: true, jit: 0, wob: .6, ...k, seed });
    }
    rect(x, y, w, h, o = {}) { this.shape(rect(x, y, w, h), { smooth: false, ...o }); }
    /** Round-ended tube (limbs, bars). Outline + wiped inside + optional fill */
    tube(P, w, o = {}) {
      const { c = 'w', lw = 4.5, f = null, fa = .3, bg = true, smooth = true, jit = .8, a = 1 } = o;
      const seed = this._seed(o), bs = seed * 31 + this.boil * 977;
      const Q = smooth ? curve(P, false, 6) : line(P, false, 9);
      Q.forEach((q, i) => { q[0] += noise(i / 5, bs) * jit; q[1] += noise(i / 5, bs + 1) * jit; });
      const ctx = this.c; ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); Q.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]));
      const al = a * this.fade;
      if (c) { ctx.strokeStyle = rgb(c, al); ctx.lineWidth = w; ctx.stroke(); }
      const iw = Math.max(.1, w - lw * 2);
      if (bg || c) { ctx.globalCompositeOperation = 'destination-out'; ctx.strokeStyle = `rgba(0,0,0,${al})`; ctx.lineWidth = iw; ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
      if (f && fa > 0) { ctx.strokeStyle = rgb(f, fa * al); ctx.lineWidth = iw + 1; ctx.stroke(); }
      ctx.restore();
    }
    /** Parallel chalk strokes inside a polygon. ang in degrees */
    hatch(P, o = {}) {
      const { ang = -35, gap = 13, c = 'w', w = 5, a = .5, p = 1, smooth = false, jit = .9 } = o, seed = this._seed(o);
      const xs = P.map(q => q[0]), ys = P.map(q => q[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
      const R = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2, t = ang * Math.PI / 180, ux = Math.cos(t), uy = Math.sin(t);
      const n = Math.ceil(2 * R / gap);
      this.clip(P, () => {
        for (let i = 0; i <= n * p; i++) { const d = -R + i * gap + (hash(seed, i) - .5) * gap * .7, x = cx - uy * d, y = cy + ux * d; this.stroke([[x - ux * R, y - uy * R], [x + ux * R, y + uy * R]], { c, w, a, wob: 3, jit, seed: seed * 101 + i }); }
      }, smooth);
    }
    /** wipe a polygon back to bare board */
    wipe(P, a = 1, smooth = false) { const ctx = this.c; ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = `rgba(0,0,0,${a})`; this._path(smooth ? curve(P, true) : P); ctx.fill(); ctx.restore(); }
    /** coloured light on the board. It lights chalk and board, it is not chalk */
    glow(x, y, r, c = 'y', a = .6, ry = r) {
      if (a <= .003) return; const g = this.gl; g.save(); g.translate(x, y); g.scale(1, ry / r);
      const k = g.createRadialGradient(0, 0, 0, 0, 0, r); k.addColorStop(0, rgb(c, a)); k.addColorStop(.35, rgb(c, a * .45)); k.addColorStop(1, rgb(c, 0));
      g.globalCompositeOperation = 'lighter'; g.fillStyle = k; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore();
    }
    /** Handwriting. o: h x-height-ish size (cap height in units), c, w, p 0..1 write-on, al 'l'|'c'|'r', stick */
    text(s, x, y, o = {}) {
      const { h = 60, c = 'w', w = Math.max(3, h * .085), p = 1, al = 'l', a = 1, jit = .7, stick = false, sp = 1, r = 0 } = o, seed = o.seed ?? 77;
      const W = Pen.measure(s, h, sp); const x0 = al === 'c' ? -W / 2 : al === 'r' ? -W : 0, k = h / 100;
      const parts = []; let cx = x0, tot = 0;
      [...s].forEach((ch, i) => {
        const g = FONT[ch] || FONT['?']; const dy = noise(i * .9, seed) * 2.6 * k, sc = 1 + noise(i * 1.3, seed + 2) * .035, rr = noise(i * 1.7, seed + 4) * .03;
        for (const st of g.s) {
          const Q = st.map(([a, b]) => { const X = (a + b * .1) * sc, Y = -b * sc; return [cx + (X * Math.cos(rr) - Y * Math.sin(rr)) * k, dy + (X * Math.sin(rr) + Y * Math.cos(rr)) * k]; });
          let L = 0; for (let j = 1; j < Q.length; j++) L += Math.hypot(Q[j][0] - Q[j - 1][0], Q[j][1] - Q[j - 1][1]);
          parts.push([Q, L + 12 * k, i]); tot += L + 12 * k;
        }
        if (ch === ' ') tot += 0;
        cx += g.w * k * sp;
      });
      this.push(); this.move(x, y); if (r) this.rot(r);
      let d = p * tot;
      for (const [Q, L, i] of parts) { if (d <= 0) break; this.stroke(Q, { c, w, a, raw: true, p: clamp(d / L), jit: jit * Math.min(1, k * 1.6), wob: .5 * k, seed: seed * 7 + i, stick: stick && p < 1, taper: .35 }); d -= L; }
      this.pop();
      return W;
    }
    static measure(s, h, sp = 1) { let W = 0; for (const ch of s) W += (FONT[ch] || FONT['?']).w * h / 100 * sp; return W; }
  }

  // ---------- single-stroke handwriting font. Units: baseline 0, x-height 58, caps 100, descender -34, y up ----------
  const D = Math.PI / 180, FONT = {};
  const A = (cx, cy, rx, ry, a0, a1) => { const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) / 14)); return Array.from({ length: n + 1 }, (_, i) => { const t = (a0 + (a1 - a0) * i / n) * D; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; }); };
  const Lz = (...v) => { const P = []; for (let i = 0; i < v.length; i += 2) P.push([v[i], v[i + 1]]); return line(P, false, 6); };
  const C = (...v) => { const P = []; for (let i = 0; i < v.length; i += 2) P.push([v[i], v[i + 1]]); return curve(P, false, 5); };
  const def = (ch, w, ...s) => { FONT[ch] = { w, s: s.map(k => Array.isArray(k[0][0]) ? k.flat() : k) }; };
  const dot = (x, y) => C(x - 1, y + 2, x + 1.5, y, x + 1, y - 3);
    def(' ', 32);
  const bw = () => C(43, 52, 31, 58, 15, 54, 5, 38, 4, 18, 13, 3, 26, 1, 37, 12, 43, 30);
  def('a', 55, [bw(), Lz(43, 30, 44, 58, 44, 14), C(44, 14, 46, 3, 55, 3)]);
  def('b', 52, [Lz(8, 100, 8, 10), A(26, 28, 19, 29, 200, 505)]);
  def('c', 47, A(27, 28, 21, 29, 48, 312));
  def('d', 54, [bw(), Lz(43, 30, 44, 100, 43, 12), C(43, 12, 45, 3, 52, 3)]);
  def('e', 50, [Lz(6, 29, 43, 32), A(25, 28, 20, 29, 10, 318)]);
  def('f', 34, [C(35, 94, 26, 101, 17, 92, 15, 76), Lz(15, 76, 14, 0)], Lz(2, 56, 32, 58));
  def('g', 53, [bw(), Lz(43, 30, 44, 58, 43, -12), C(43, -12, 38, -32, 20, -34, 6, -24)]);
  def('h', 53, Lz(8, 100, 7, 0), [C(8, 36, 18, 53, 30, 57, 41, 48, 43, 32), Lz(43, 32, 43, 0)]);
  def('ı', 22, [Lz(10, 57, 10, 12), C(10, 12, 12, 3, 20, 3)]);
  def('i', 22, [Lz(10, 57, 10, 12), C(10, 12, 12, 3, 20, 3)], dot(11, 80));
  def('j', 24, [Lz(14, 57, 14, -14), C(14, -14, 10, -32, -4, -30)], dot(15, 80));
  def('k', 48, Lz(8, 100, 7, 0), Lz(39, 56, 10, 25), Lz(19, 34, 43, 0));
  def('l', 23, [Lz(10, 100, 10, 12), C(10, 12, 12, 3, 21, 3)]);
  def('m', 80, Lz(8, 57, 8, 0), [C(8, 36, 16, 53, 27, 57, 37, 48, 38, 32), Lz(38, 32, 38, 0)], [C(38, 36, 47, 53, 58, 57, 68, 48, 69, 32), Lz(69, 32, 69, 0)]);
  def('n', 53, Lz(8, 57, 8, 0), [C(8, 36, 18, 53, 30, 57, 41, 48, 43, 32), Lz(43, 32, 43, 0)]);
  def('o', 52, A(26, 28, 21, 29, 80, 446));
  def('p', 52, Lz(8, 57, 7, -34), A(27, 28, 20, 29, 150, -160));
  def('q', 53, [bw(), Lz(43, 30, 44, 58, 43, -34)]);
  def('r', 37, Lz(8, 57, 8, 0), C(8, 34, 15, 50, 25, 57, 35, 55));
  def('s', 44, C(38, 49, 29, 58, 14, 56, 9, 45, 16, 34, 30, 28, 38, 17, 33, 4, 19, -1, 5, 8));
  def('t', 36, [Lz(16, 88, 16, 14), C(16, 14, 19, 2, 33, 4)], Lz(2, 57, 32, 58));
  def('u', 53, [Lz(8, 57, 8, 24), C(8, 24, 11, 5, 23, 0, 36, 6, 43, 22)], [Lz(43, 57, 43, 12), C(43, 12, 45, 3, 52, 3)]);
  def('v', 46, Lz(4, 57, 22, 0, 41, 57));
  def('w', 68, Lz(4, 57, 18, 0, 33, 48, 48, 0, 63, 57));
  def('x', 46, Lz(5, 57, 41, 0), Lz(40, 57, 4, 0));
  def('y', 49, Lz(5, 57, 24, 6), [Lz(44, 57, 24, 6), C(24, 6, 17, -14, 10, -30, -2, -31)]);
  def('z', 46, Lz(6, 56, 40, 57, 5, 1, 42, 2));
  const clone = (ch, base, extra, w) => { FONT[ch] = { w: w ?? FONT[base].w, s: [...FONT[base].s, ...extra] }; };
  const um = (x, y) => [dot(x - 9, y), dot(x + 10, y)], ced = x => [C(x, 0, x + 1, -9, x + 8, -15, x + 3, -25, x - 8, -24)], brv = (x, y) => [C(x - 12, y + 8, x - 6, y - 1, x + 6, y - 1, x + 13, y + 9)];
  clone('ö', 'o', um(27, 78)); clone('ü', 'u', um(27, 78)); clone('ç', 'c', ced(26)); clone('ş', 's', ced(20)); clone('ğ', 'g', brv(27, 74)); clone('â', 'a', [Lz(14, 70, 25, 84, 36, 70)]);
  def('A', 72, Lz(4, 0, 35, 100, 66, 0), Lz(16, 36, 55, 37));
  def('B', 62, Lz(9, 100, 9, 0), [C(9, 99, 36, 100, 50, 90, 49, 68, 34, 55, 11, 53), C(11, 53, 42, 52, 57, 38, 54, 14, 36, 1, 9, 1)]);
  def('C', 68, A(40, 50, 33, 50, 52, 310));
  def('D', 70, Lz(9, 100, 9, 0), C(9, 99, 36, 98, 58, 82, 65, 50, 57, 18, 35, 2, 9, 1));
  def('E', 58, Lz(52, 99, 9, 99, 9, 1, 54, 2), Lz(10, 52, 45, 53));
  def('F', 55, Lz(52, 99, 9, 99, 9, 0), Lz(10, 52, 43, 53));
  def('G', 72, [A(40, 50, 33, 50, 52, 340), Lz(70, 42, 44, 42)]);
  def('H', 68, Lz(9, 100, 9, 0), Lz(58, 100, 58, 0), Lz(9, 52, 58, 53));
  def('I', 24, Lz(12, 100, 12, 0)); clone('İ', 'I', [dot(13, 120)]);
  def('J', 46, [Lz(34, 100, 34, 24), C(34, 24, 28, 3, 13, 0, 3, 14)]);
  def('K', 62, Lz(9, 100, 9, 0), Lz(54, 100, 11, 45), Lz(24, 60, 58, 0));
  def('L', 54, Lz(9, 100, 9, 1, 50, 2));
  def('M', 84, Lz(8, 0, 11, 100, 41, 30, 71, 100, 75, 0));
  def('N', 70, Lz(9, 0, 9, 100, 58, 2, 58, 100));
  def('O', 76, A(38, 50, 32, 50, 85, 450));
  def('P', 58, Lz(9, 100, 9, 0), C(9, 99, 38, 100, 53, 87, 52, 62, 36, 48, 10, 46));
  def('Q', 78, A(38, 50, 32, 50, 85, 450), Lz(46, 24, 72, -6));
  def('R', 62, Lz(9, 100, 9, 0), [C(9, 99, 38, 100, 52, 87, 51, 64, 36, 52, 11, 50), Lz(25, 50, 57, 0)]);
  def('S', 60, C(52, 85, 41, 100, 18, 99, 8, 81, 16, 62, 38, 48, 53, 32, 48, 9, 28, -1, 5, 12));
  def('T', 62, Lz(4, 99, 58, 100), Lz(31, 99, 31, 0));
  def('U', 68, [Lz(9, 100, 9, 34), C(9, 34, 13, 8, 33, 0, 53, 8, 58, 34), Lz(58, 34, 58, 100)]);
  def('V', 66, Lz(5, 100, 33, 0, 61, 100)); def('W', 94, Lz(5, 100, 25, 0, 47, 82, 69, 0, 90, 100));
  def('X', 62, Lz(6, 100, 56, 0), Lz(55, 100, 5, 0)); def('Y', 62, Lz(5, 100, 31, 50), Lz(58, 100, 31, 50, 30, 0)); def('Z', 60, Lz(7, 99, 54, 100, 6, 1, 56, 2));
  clone('Ö', 'O', um(38, 118)); clone('Ü', 'U', um(34, 118)); clone('Ç', 'C', ced(40)); clone('Ş', 'S', ced(28)); clone('Ğ', 'G', brv(40, 112));
  def('0', 58, A(29, 50, 23, 50, 95, 458)); def('1', 36, Lz(6, 78, 22, 100, 22, 0));
  def('2', 56, [C(7, 78, 14, 97, 33, 100, 47, 86, 43, 62, 25, 32, 6, 2), Lz(6, 2, 51, 3)]);
  def('3', 56, [C(8, 88, 24, 101, 45, 94, 45, 70, 34, 56, 20, 54), C(20, 54, 42, 52, 51, 36, 46, 10, 26, -1, 5, 12)]);
  def('4', 60, Lz(38, 100, 5, 33, 54, 34), Lz(41, 62, 41, 0));
  def('5', 56, [Lz(47, 99, 14, 98, 10, 56), C(10, 56, 28, 64, 47, 52, 49, 28, 36, 4, 17, -1, 4, 12)]);
  def('6', 57, C(44, 96, 24, 84, 9, 50, 8, 22, 20, 2, 38, 2, 50, 20, 46, 44, 29, 52, 11, 38));
  def('7', 52, Lz(5, 98, 48, 99, 18, 0)); def('8', 57, C(28, 54, 10, 68, 12, 92, 29, 100, 46, 91, 45, 70, 28, 54, 8, 36, 9, 9, 28, 0, 48, 9, 49, 34, 28, 54));
  def('9', 57, C(47, 72, 34, 50, 15, 52, 7, 70, 14, 94, 32, 100, 46, 88, 48, 64, 44, 30, 26, 0));
  def('.', 22, dot(9, 3)); def(',', 22, C(10, 4, 11, -4, 4, -16)); def(':', 24, dot(10, 46), dot(9, 6)); def('!', 26, Lz(13, 100, 11, 28), dot(11, 3));
  def('?', 50, [C(6, 80, 12, 97, 28, 101, 43, 88, 40, 68, 25, 52), Lz(25, 52, 24, 28)], dot(24, 3)); def('-', 42, Lz(6, 36, 36, 37)); def('+', 56, Lz(28, 64, 28, 14), Lz(5, 39, 51, 40)); def('=', 56, Lz(6, 50, 50, 51), Lz(6, 26, 50, 27));
  def("'", 18, Lz(10, 102, 8, 80)); def('"', 30, Lz(9, 102, 8, 82), Lz(21, 102, 20, 82)); def('/', 46, Lz(4, -8, 40, 104)); def('(', 30, C(26, 108, 10, 84, 6, 50, 11, 14, 26, -12)); def(')', 30, C(5, 108, 20, 84, 24, 50, 19, 14, 4, -12));
  def('%', 74, A(18, 80, 13, 18, 0, 366), Lz(60, 100, 12, 0), A(54, 20, 13, 18, 0, 366)); def('…', 66, dot(9, 3), dot(30, 3), dot(51, 3));
  def('∫', 40, C(38, 104, 26, 116, 19, 98, 18, 50, 17, 0, 9, -20, -3, -10)); def('∑', 62, Lz(54, 92, 7, 98, 34, 50, 6, 2, 56, 6)); def('π', 60, Lz(3, 56, 56, 58), Lz(18, 56, 14, 0), [Lz(41, 57, 40, 12), C(40, 12, 43, 1, 53, 4)]);
  def('∞', 78, C(38, 30, 24, 50, 6, 44, 6, 18, 24, 10, 38, 30, 54, 50, 72, 44, 72, 18, 54, 10, 38, 30)); def('√', 70, Lz(2, 34, 12, 40, 24, 0, 42, 104, 78, 105)); def('²', 34, [C(5, 90, 14, 101, 26, 92, 20, 78, 6, 60), Lz(6, 60, 28, 61)]); def('ε', 42, C(36, 50, 20, 60, 8, 46, 24, 31, 6, 18, 14, 0, 36, 8)); def('δ', 50, C(40, 94, 22, 100, 14, 84, 34, 58, 44, 30, 30, 0, 10, 8, 8, 36, 26, 54, 36, 48)); def('→', 76, Lz(4, 38, 68, 39), Lz(50, 56, 69, 39, 49, 20)); def('✓', 60, Lz(4, 40, 22, 8, 56, 92)); def('<', 50, Lz(42, 62, 7, 38, 43, 12)); def('>', 50, Lz(7, 62, 43, 38, 6, 12)); def('*', 44, Lz(22, 90, 22, 46), Lz(4, 80, 40, 56), Lz(40, 80, 4, 56)); def('θ', 52, A(26, 50, 20, 48, 90, 456), Lz(8, 50, 44, 51)); def('∂', 50, C(8, 86, 26, 98, 42, 74, 42, 36, 30, 0, 10, 6, 8, 34, 26, 50, 41, 36)); def('|', 20, Lz(10, 110, 10, -14));

  window.CHALK = { COL, clamp, lerp, map, E, ease, hash, noise, rgb, mix, curve, polyline: line, ell, rect, Pen, FONT };
})();
