// scroll: "5 dk bakıp çıkıcam." Seventeen flicks later it is 3 hours 12 minutes and his eyes are square.
(() => {
  const { act, actorHead, CAST, P, F, props: X, E, ease, map, clamp, lerp, hash, noise, ell, rect, curve, Pen, mix, dance } = CHALK;
  const B = .625, PX = 400, PY = 540, SW = 548, SH = 940, SC = [PX - SW / 2, PY - SH / 2];   // the big phone and its screen
  // one flick per beat (the motivation reel gets two), then two per beat when the thumb has become a machine
  const FL = [3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14].map(k => k * B); for (let k = 29; k <= 39; k++) FL.push(k * B / 2);      // 1.875 .. 8.75, 9.0625 .. 12.1875
  const pos = t => { let p = 0; for (const f of FL) { if (t < f) break; const d = f < 8.9 ? .30 : .19; p += E.back(map(t, f, f + d)) * .22 + E.out(map(t, f, f + d)) * .78; } return p; };
  const last = t => { let d = 9, i = -1; FL.forEach((f, k) => { if (t >= f) { d = t - f; i = k; } }); return [i, d]; };
  const TIMES = ['5 dk', '5 dk', '5 dk', '6 dk', '9 dk', '14 dk', '23 dk', '38 dk', '52 dk', '1 saat 9 dk', '1 saat 27 dk', '1 saat 44 dk', '1 saat 58 dk', '2 saat 6 dk', '2 saat 15 dk', '2 saat 24 dk', '2 saat 33 dk', '2 saat 41 dk', '2 saat 50 dk', '2 saat 58 dk', '3 saat 5 dk', '3 saat 12 dk'];
  const DAYS = ['pzt', 'sal', 'çar', 'per', 'cum', 'cmt', 'paz'];
  const M = (g, c, a = 1, w = 5) => ({ c, a, w });

  // ---------- reels. Each one is drawn in a box -274..274 x -470..470, u = seconds since it came on screen ----------
  const cat = (g, x, y, s, o = {}) => g.at(x, y, () => {       // sitting cat from the front, origin = between the paws
    const c = o.c || 'o', w = Math.sin((o.t || 0) * 3.4);
    g.tube([[62, -20], [120, -26], [138 + w * 12, -84], [112 + w * 22, -128]], 24, { f: c, fa: .55, seed: 4000 });
    g.shape([[-52, -150], [-76, -60], [-78, 0], [78, 0], [76, -60], [52, -150]], { f: c, fa: .5, seed: 4001 });
    for (const d of [-1, 1]) g.shape(ell(d * 32, -8, 27, 15), { f: 'w', fa: .5, w: 4.4, seed: 4002 + d });
    catHead(g, o.hx || 0, -196 + (o.hy || 0), 1, { ...o, c });
  }, { s });
  const catHead = (g, x, y, s, { c = 'o', eye = 1, lx = 0, ly = 0, open = 0, r = 0, angry = 0 } = {}) => g.at(x, y, () => {
    for (const d of [-1, 1]) g.shape([[d * 26, -52], [d * 62, -98], [d * 74, -30]], { smooth: false, f: c, fa: .6, seed: 4010 + d });
    g.shape([[-80, -10], [-58, -58], [0, -66], [58, -58], [80, -10], [62, 40], [0, 56], [-62, 40]], { f: c, fa: .55, seed: 4012 });
    for (let i = -1; i < 2; i++) g.line(i * 14, -60, i * 10, -36, { w: 6, c: 'h', seed: 4014 + i });
    for (const d of [-1, 1]) {
      if (eye < .2) g.arc(d * 32, -12, 14, 9, 20, 160, { w: 5, seed: 4016 + d }); else { g.shape(ell(d * 32, -10, 17, 19 * eye), { f: 'w', fa: 1, w: 2, seed: 4018 + d }); g.wipe(ell(d * 32 + lx * 7, -10 + ly * 7, 6, 13 * Math.min(1, eye))); }
      if (angry) g.line(d * 12, -30, d * 50, -44, { w: 6, seed: 4020 + d });
      for (let i = 0; i < 2; i++) g.line(d * 44, 16 + i * 9, d * 98, 10 + i * 18, { w: 2.6, a: .8, seed: 4022 + i + d * 4 });
    }
    g.shape([[-8, 8], [8, 8], [0, 17]], { smooth: false, f: 'p', fa: .9, c: 'p', w: 3, seed: 4030 });
    if (open > .05) g.shape(ell(0, 32, 12, 14 * open), { f: 'p', fa: .7, w: 4, seed: 4031 }); else { g.arc(-9, 20, 9, 9, 0, 150, { w: 4, seed: 4032 }); g.arc(9, 20, 9, 9, 30, 180, { w: 4, seed: 4033 }); }
  }, { s, r });
  const cap = (g, s, y = 380, c = 'w', h = 50) => g.text(s, -236, y, { h, c, w: 5, seed: 4040 });

  const REELS = {
    cat1: { c: 'o', like: '1,2 mn', d(g, t) {                   // looks at us, pushes the glass, never looks at the glass
      const u = t < 1.25 ? 0 : t, push = ease(t, .55, 1.3, 'sine'), fall = map(t, 1.32, 1.62), look = ease(t, .3, .42);
      g.rect(-274, 96, 548, 26, { f: 'h', fa: .5, seed: 4050 }); cat(g, -52, 98, 1.25, { t, lx: lerp(.6, 0, look), hx: 2, eye: t % 1.7 > 1.6 ? .1 : 1 });
      g.tube([[0, 30], [48 + push * 44, 34], [70 + push * 66, 62]], 32, { f: 'o', fa: .55, seed: 4051 });
      g.at(146 + push * 70 + fall * 26, 96 + fall * fall * 380, () => { g.shape([[-30, -84], [30, -84], [24, 0], [-24, 0]], { smooth: false, f: 'b', fa: .3, seed: 4052 }); g.line(-27, -54, 27, -54, { c: 'b', w: 5, seed: 4053 }); }, { r: fall * 1.5 + (push > .9 && fall <= 0 ? .1 : 0) }); cap(g, 'pişman değil');
    } },
    durum: { c: 'r', like: '840 b', d(g, t) {
      const r = Math.sin(t * 5) * .06, bite = Math.min(3, (t / .22) | 0); g.glow(0, 0, 300, 'o', .3);
      g.at(0, -40, () => { const top = -230 + bite * 46; g.shape([[-84, top], [-50, top + 12], [-22, top - 6], [12, top + 14], [48, top - 4], [86, top], [70, 240], [0, 262], [-70, 240]], { f: 'w', fa: .3, w: 6, smooth: true, seed: 4060 });
        for (let i = 0; i < 6; i++) g.shape(ell(-58 + i * 23, top + 2 + (i % 2) * 12, 17, 13), { f: ['r', 'm', 'h', 'r', 'm', 'h'][i], fa: .75, c: null, bg: false, seed: 4062 + i });
        g.shape([[-86, 20], [86, 0], [70, 240], [0, 262], [-70, 240]], { smooth: false, f: 'g', fa: .35, seed: 4070 }); for (let i = 0; i < 4; i++) g.line(-76, 60 + i * 44, 76, 40 + i * 44, { w: 3, a: .7, seed: 4071 + i });
        for (let i = 0; i < 10; i++) g.circle(-52 + (i * 37) % 104, top + 50 + (i * 29) % 100, 4, { c: 'h', w: 4, seed: 4076 + i }); }, { r });
      for (let i = 0; i < 4; i++) g.stroke(Array.from({ length: 6 }, (_, j) => [-90 + i * 60 + Math.sin(j + t * 5 + i) * 12, -330 - j * 18]), { smooth: true, w: 5, a: .6, seed: 4090 + i }); cap(g, 'bi buçuk acılı');
    } },
    football: { c: 'm', like: '3,1 mn', d(g, t) {
      const k = E.out(map(t, 0, .34)), n = t > .3 ? Math.exp(-(t - .3) * 5) : 0; g.shape(rect(-274, 60, 548, 420), { smooth: false, bg: false, f: 'm', fa: .22, c: null });
      const net = (x, y) => { const d = Math.exp(-(((x - 120) / 80) ** 2 + ((y + 190) / 80) ** 2)); return [x + d * 34 * n, y - d * 46 * n]; };
      for (let i = 0; i <= 8; i++) g.stroke(Array.from({ length: 7 }, (_, j) => net(-210 + i * 52, -260 + j * 54)), { w: 3, a: .55, smooth: true, seed: 4100 + i }); for (let i = 0; i <= 6; i++) g.stroke(Array.from({ length: 9 }, (_, j) => net(-210 + j * 52, -260 + i * 54)), { w: 3, a: .55, smooth: true, seed: 4110 + i });
      g.stroke([[-214, 64], [-214, -264], [214, -264], [214, 64]], { w: 13, seed: 4120 });
      act(g, lerp(-40, 40, k), 70 - 110 * Math.sin(Math.PI * Math.min(1, t / .7)), { who: 'f3', s: .52, r: .5 + .75 * k, pose: { ...F.panic, lh: [-20, -96], rh: [30, -96], lb: -1, rb: 1, lf: [-40, -20], rf: [34, -6] } });
      const bx = lerp(-190, 122, k), by = lerp(330, -188, k); g.shape(ell(bx, by, lerp(48, 27, k)), { f: 'w', fa: .5, w: 5, seed: 4130 }); g.shape(ell(bx, by, lerp(17, 9, k)), { smooth: false, f: 'g', fa: .9, w: 4, seed: 4131 }); if (k < 1) for (let i = 0; i < 3; i++) g.line(bx - 60 - i * 20, by + 90 + i * 20, bx - 20, by + 30, { w: 4, a: .5, seed: 4132 + i });
      if (t > .3) g.text('GOOOL', -44, 232, { h: 112 * E.back(map(t, .3, .44)), al: 'c', c: 'y', w: 12, r: -.06 + .02 * Math.sin(t * 40), seed: 4140 }); cap(g, '90+4');
    } },
    dans: { c: 'v', like: '620 b', d(g, t) {
      for (let i = 0; i < 4; i++) g.glow(-150 + i * 100, -120, 170, ['p', 'b', 'y', 'm'][(i + (t / .3125 | 0)) % 4], .5);
      ['f1', 'f2', 'f1'].forEach((w, i) => { const a = t * Math.PI / .3125, d = Math.sin(a); act(g, -160 + i * 160, 250 - Math.abs(d) * 18, { who: w === 'f1' ? { ...CAST.f1, top: ['p', 0, 'm'][i], hair: i ? 'short' : 'curly', hc: i ? 'h' : 'o' } : w, s: .98, pose: { ...F.happy, lh: [-80, -14 - 58 * d], rh: [80, -14 + 58 * d], lb: -1, rb: 1, hx: d * 16, lean: d * .12, tilt: -d * .14 } }); });
      cap(g, 'bunu öğren');
    } },
    mot: { c: 'y', like: '9,9 mn', d(g, t) {                       // the only useful one
      const a = Math.abs(Math.sin(t * Math.PI / .625)), y = -a * 46; X.burst(g, 0, -60, 170, 330, 16, { c: 'y', rot: t * .5, w: 7, a: .55, seed: 4200 });
      g.at(0, 150, () => { g.shape([[0, -170], [66, -196], [128, -180], [128, -20], [66, -34], [0, -8], [-66, -34], [-128, -20], [-128, -180], [-66, -196]], { smooth: false, f: 'b', fa: .5, w: 6, seed: 4220 }); g.line(0, -170, 0, -8, { w: 5, seed: 4221 });
        for (const d of [-1, 1]) { g.shape(ell(d * 44, -122, 15, 19), { f: 'w', fa: 1, w: 3, seed: 4222 + d }); g.wipe(ell(d * 42, -118, 6)); g.line(d * 22, -146, d * 66, -160, { w: 9, seed: 4225 + d }); g.tube([[d * 120, -110], [d * 196, -120 + y * .1], [d * 172, -226 + y]], 44, { f: 's', fa: .6, seed: 4228 + d }); g.shape(ell(d * 188, -152 + y * .3, 34, 30), { bg: false, f: 's', fa: .5, w: 4, seed: 4231 + d }); g.tube([[d * 60, -26], [d * 66, 60]], 28, { f: 's', fa: .5, seed: 4234 + d }); }
        g.stroke([[-34, -76], [0, -62], [34, -76]], { smooth: true, w: 8, seed: 4237 }); g.tube([[-210, -250 + y], [210, -250 + y]], 15, { smooth: false, f: 'g', fa: .6, seed: 4238 }); for (const d of [-1, 1]) for (const [q, h] of [[196, 62], [226, 46]]) g.rect(d * q - 11, -250 + y - h, 22, h * 2, { f: 'r', fa: .6, seed: 4240 + q + d }); }, { sy: 1 - .04 * a });
      g.text('KALK ÇALIŞ', 0, -330, { h: 78, al: 'c', c: 'y', w: 9, seed: 4250 }); cap(g, 'ders çalışma', 330); cap(g, 'motivasyonu', 392);
    } },
    ocean: { c: 'b', like: '410 b', d(g, t) {
      const k = clamp(t / 1.1), wx = lerp(-190, 170, k), wy = 80 - 330 * Math.sin(Math.PI * k), an = Math.atan2(-Math.cos(Math.PI * k) * 330 * Math.PI, 360); g.shape(ell(130, -270, 52), { f: 'w', fa: .5, seed: 4300 });
      g.at(wx, wy, () => { g.shape([[-150, -10], [-96, -56], [10, -74], [110, -46], [140, 0], [104, 38], [0, 52], [-90, 30]], { f: 'b', fa: .6, w: 5.5, seed: 4301 }); g.shape([[-140, -8], [-196, -62], [-184, -10], [-204, 40]], { f: 'b', fa: .6, seed: 4302 }); g.stroke([[128, 16], [70, 24], [30, 14]], { smooth: true, w: 4.5, seed: 4303 }); for (let i = 0; i < 4; i++) g.stroke([[100 - i * 24, 26], [60 - i * 26, 38], [10 - i * 20, 34]], { smooth: true, w: 3, a: .7, seed: 4304 + i }); g.shape(ell(82, -12, 8), { f: 'w', fa: 1, seed: 4308 }); g.shape([[20, 34], [-6, 92], [-40, 96], [-22, 40]], { f: 'b', fa: .6, seed: 4309 }); }, { r: an * .75 });
      for (let j = 0; j < 4; j++) { const Y = 110 + j * 62; g.shape([...Array.from({ length: 12 }, (_, i) => [-300 + i * 55, Y + Math.sin(i * 1.3 + t * 5 + j * 2) * 17]), [320, 520], [-320, 520]], { f: 'b', fa: .16 + j * .05, w: 5, seed: 4310 + j }); }
      for (let i = 0; i < 9; i++) { const a = -Math.PI * (.15 + .7 * i / 8); g.circle(-170 + Math.cos(a) * 100 * (.4 + k), 100 + Math.sin(a) * 150 * (.3 + k) + k * k * 200, 6, { c: 'w', w: 5, a: 1 - k, seed: 4320 + i }); }
    } },
    robo: { c: 'o', like: '2,4 mn', d(g, t) {                      // cat on a robot vacuum, absolutely calm
      const x = Math.sin(t * 2.6) * 120, d = Math.cos(t * 2.6) > 0 ? 1 : -1; g.line(-274, 200, 274, 200, { w: 5, seed: 4350 }); for (let i = 0; i < 5; i++) g.circle(-240 + i * 120, 206 + (i % 2) * 40, 6, { a: Math.abs(-240 + i * 120 - x) > 90 ? .9 : 0, w: 6, c: 'g', seed: 4351 + i });
      g.at(x, 196, () => { cat(g, 0, -38, 1.12, { t, eye: .62, c: 'g' }); g.shape([[-116, -40], [116, -40], [124, -4], [-124, -4]], { smooth: false, f: 'g', fa: .5, w: 5.5, seed: 4360 }); g.circle(0, -22, 7, { c: 'm', w: 7, seed: 4361 }); }, { r: .02 * Math.sin(t * 30) });
      for (let i = 0; i < 3; i++) g.line(x - d * (140 + i * 26), 150 + i * 14, x - d * (190 + i * 40), 150 + i * 14, { w: 5, a: .6, seed: 4362 + i }); cap(g, 'işe gidiyo');
    } },
    capy: { c: 'm', like: '5,5 mn', d(g, t) {
      for (let j = 0; j < 3; j++) g.stroke(Array.from({ length: 12 }, (_, i) => [-290 + i * 53, 170 + j * 56 + Math.sin(i + t * 2 + j) * 8]), { smooth: true, w: 5, c: 'b', seed: 4400 + j });
      g.at(0, 20 + Math.sin(t * 2.6) * 7, () => { for (const d of [-1, 1]) g.shape(ell(d * 86, -128, 20, 22), { f: 'h', fa: .75, seed: 4411 + d }); g.shape([[-142, 150], [-138, 20], [-112, -90], [-70, -128], [70, -128], [112, -90], [138, 20], [142, 150]], { f: 'h', fa: .6, w: 5.5, seed: 4410 });
        for (const d of [-1, 1]) { g.line(d * 62, -58, d * 104, -50, { w: 8, seed: 4414 + d }); g.arc(d * 84, -52, 15, 9, 0, 180, { w: 4.5, seed: 4424 + d }); g.stroke([[d * 28, 22], [d * 44, 30], [d * 40, 44]], { smooth: true, w: 8, seed: 4417 + d }); }
        g.shape([[-84, 4], [0, -8], [84, 4], [96, 60], [88, 112], [0, 124], [-88, 112], [-96, 60]], { bg: false, f: 'h', fa: .4, w: 5, seed: 4420 }); g.stroke([[-46, 86], [-20, 94], [0, 86], [20, 94], [46, 86]], { smooth: true, w: 5, seed: 4421 });
        g.at(0, -162, () => { g.shape(ell(0, 0, 40, 37), { f: 'o', fa: .85, w: 5, seed: 4422 }); g.shape([[0, -36], [22, -60], [44, -46]], { f: 'm', fa: .8, w: 4, seed: 4423 }); }, { r: Math.sin(t * 2.6 + 1) * .12 }); }); X.steam(g, -180, 60, t, .8); X.steam(g, 190, 40, t + 1, .8); cap(g, 'rahat ol', 410);
    } },
    makarna: { c: 'r', like: '77 b', d(g, t) {                     // the pot explodes anyway
      const k = Math.sin(t * 30) * 4; g.shape([[-130, 20 + k], [130, 20 - k], [118, 190], [-118, 190]], { smooth: false, f: 'g', fa: .5, w: 6, seed: 4450 }); for (const d of [-1, 1]) g.line(d * 130, 60, d * 176, 60, { w: 13, seed: 4451 + d });
      for (let i = 0; i < 9; i++) { const q = (t * 1.5 + i / 9) % 1, a = -Math.PI * (.22 + .56 * hash(i, 5)), r = 300 * q; const x = Math.cos(a) * r, y = 10 + Math.sin(a) * r * 1.2 + 260 * q * q; g.stroke([[x, y], [x + 20, y - 22], [x + 44, y - 6], [x + 62, y - 30]], { smooth: true, w: 9, c: 'y', seed: 4455 + i }); }
      g.at(0, -30 + k - 60 * Math.abs(Math.sin(t * 8)), () => { g.shape([[-138, 20], [138, 20], [110, -16], [-110, -16]], { smooth: false, f: 'g', fa: .5, w: 5, seed: 4470 }); g.circle(0, -28, 12, { w: 7, seed: 4471 }); }, { r: Math.sin(t * 13) * .2 });
      for (let i = 0; i < 5; i++) g.shape([[-90 + i * 45 - 16, 250], [-90 + i * 45, 204 - 14 * Math.abs(Math.sin(t * 9 + i))], [-90 + i * 45 + 16, 250]], { f: 'o', fa: .7, c: 'o', seed: 4475 + i }); cap(g, "5 dk'da makarna");
    } },
    klavye: { c: 'o', like: '6 mn', d(g, t) {                      // this cat works harder than he does
      const k = Math.floor(t * 16) % 2; cat(g, 0, 90, 1.3, { t: t * 2, ly: .8, eye: .9, hy: k * 5 }); g.shape([[-190, 90], [190, 90], [224, 180], [-224, 180]], { smooth: false, f: 'g', fa: .4, w: 5.5, seed: 4500 }); for (let j = 0; j < 3; j++) g.line(-186 - j * 12, 112 + j * 22, 186 + j * 12, 112 + j * 22, { w: 9, dash: 20, a: .8, seed: 4501 + j });
      for (const d of [-1, 1]) g.tube([[d * 44, 10], [d * 82, 60], [d * 70, 122 - (k ? d : -d) * 16]], 34, { f: 'o', fa: .55, seed: 4506 + d }); for (let i = 0; i < 4; i++) { const q = (t * 2 + i / 4) % 1; g.text(['x', '∫', '=', '?'][i], -170 + i * 110, -180 - q * 130, { h: 56, a: 1 - q, c: 'y', seed: 4510 + i }); } cap(g, 'finale çalışıyo');
    } },
    astro: { c: 'v', like: '1 mn', d(g, t) {
      for (let i = 0; i < 16; i++) g.circle(-250 + hash(i, 2) * 500, -430 + hash(i, 3) * 760, 2.5, { w: 4, a: .4 + .6 * Math.abs(Math.sin(t * 6 + i)), seed: 4550 + i }); g.shape(ell(0, 420, 330, 190), { f: 'g', fa: .3, w: 5, seed: 4570 }); g.circle(-90, 330, 22, { w: 4, seed: 4571 }); g.circle(110, 370, 32, { w: 4, seed: 4572 });
      const a = t * Math.PI / .3125, d = Math.sin(a); g.at(d * 60, 230 - 60 * Math.abs(Math.sin(a / 2)), () => { for (const q of [-1, 1]) { g.tube([[q * 26, -100], [q * (40 + 12 * d * q), -50], [q * 32 + d * 20, 0]], 44, { f: 'w', fa: .3, seed: 4580 + q }); g.tube([[q * 54, -190], [q * 118, -190 - d * q * 40], [q * 140, -250 * (q * d > 0 ? 1 : .5)]], 38, { f: 'w', fa: .3, seed: 4583 + q }); } g.shape([[-64, -210], [64, -210], [58, -90], [-58, -90]], { f: 'w', fa: .3, w: 5, seed: 4586 }); g.shape(ell(0, -272, 82, 76), { f: 'w', fa: .3, w: 5.5, seed: 4587 }); g.shape(ell(0, -268, 58, 46), { f: 'b', fa: .6, w: 4.5, seed: 4588 }); g.arc(-14, -276, 30, 22, 190, 260, { w: 6, seed: 4589 }); }, { r: d * .16 });
    } },
  };
  // the long cat: every flick there is more cat
  const LONG = i => (g, t, _, T) => {
    const w = 150, sway = y => Math.sin((y + i * 966) * .006 + T * 5) * 8; const L = [], R = []; const y0 = i === 0 ? -120 : -488, y1 = i === LG - 1 ? 60 : 492; for (let y = y0; y <= y1; y += 40) { L.push([-w + sway(y), y]); R.push([w + sway(y), y]); } L.push([-w + sway(y1), y1]); R.push([w + sway(y1), y1]);
    g.shape([...L, ...R.reverse()], { smooth: false, bg: true, f: 'o', fa: .5, c: null, seed: 4600 }); g.stroke(L, { w: 7, smooth: true, seed: 4601 }); g.stroke(R, { w: 7, smooth: true, seed: 4602 });
    for (let y = y0 + 60; y < y1 - 10; y += 96) for (const d of [-1, 1]) g.stroke([[d * w + sway(y), y], [d * w * .62, y + 16], [d * w * .34, y + 8]], { smooth: true, w: 11, c: 'h', seed: 4604 + (y | 0) + d });
    if (i === 0) { for (const d of [-1, 1]) g.tube([[d * 128, 40], [d * 196, 60], [d * 206, 150]], 58, { f: 'o', fa: .55, seed: 4690 + d }); catHead(g, 0, -170, 2.15, { eye: t % 1 < .1 ? .1 : 1, open: .7 }); g.text('uzun kedi', 0, -400, { h: 54, al: 'c', w: 5.5, seed: 4040 }); }
    else if (i === LG - 1) { for (const d of [-1, 1]) { g.tube([[d * 92, 40], [d * 100, 150], [d * 96, 210]], 72, { f: 'o', fa: .55, seed: 4694 + d }); g.shape(ell(d * 104, 222, 50, 28), { f: 'w', fa: .5, w: 5, seed: 4697 + d }); } g.tube([[120, 40], [220, 20], [230 + 20 * Math.sin(t * 8), -90]], 34, { f: 'o', fa: .55, seed: 4699 }); g.text('kedinin sonu', -30, 330, { h: 62, al: 'c', seed: 4702 }); }
    else if ({ 1: 1, 3: 1, 8: 1, 10: 1 }[i]) { g.text({ 1: 'hâlâ kedi', 3: 'evet, kedi', 8: 'daha var', 10: 'az kaldı' }[i], 0, 20, { h: 58, al: 'c', c: 'w', w: 6, seed: 4700 }); }
  };
  const LG = 12, POSTS = ['cat1', 'durum', 'football', 'dans', 'mot', 'ocean', 'robo', 'capy', 'makarna', 'klavye', 'astro'].map(k => REELS[k]); for (let i = 0; i < LG; i++) POSTS.push({ c: 'o', like: ['7 mn', '8 mn', '9 mn'][i % 3], d: LONG(i) });
  const born = i => i ? FL[i - 1] : 0;

  function feed(g, t) {
    const p = pos(t), i0 = Math.floor(p + .0001), liked = ease(t, 4.375, 4.5, 'back');
    g.clip(rect(SC[0], SC[1], SW, SH), () => {
      for (const i of [i0, i0 + 1, i0 - 1]) {
        const q = POSTS[i], y = PY + (i - p) * (SH + 26); if (!q || Math.abs(y - PY) > SH) continue;
        g.at(PX, y, () => {
          q.d(g, Math.max(0, t - born(i)), i, t);
          const hx = 238, red = i === 4 && t > 4.375, z = red ? .7 + .5 * liked : .8;          // side buttons
          g.at(hx, -20, () => g.shape([[0, 24], [-26, 0], [-24, -18], [-10, -22], [0, -10], [10, -22], [24, -18], [26, 0]], { f: 'r', fa: red ? .95 : 0, c: red ? 'r' : 'w', w: 4.5, seed: 4800 }), { s: z });
          g.text(q.like, hx, 34, { h: 22, al: 'c', w: 2.6, seed: 4801 }); g.shape(ell(hx, 78, 21, 17), { w: 4, seed: 4802 }); g.stroke([[hx - 12, 90], [hx - 18, 106], [hx + 2, 94]], { w: 4, seed: 4803 }); g.stroke([[hx - 20, 150], [hx + 22, 134], [hx + 4, 168], [hx - 2, 152], [hx - 20, 150]], { w: 4, seed: 4804 });
        });
      }
    });
    if (t > 4.375 && t < 5.1) { const u = t - 4.375, z = E.back(map(u, 0, .16)) * (1 + .1 * Math.exp(-(((u - .3125) * 9) ** 2))); g.at(PX - 6, PY - 40 - 60 * ease(u, .35, .7, 'in'), () => g.shape([[0, 84], [-92, 0], [-84, -62], [-36, -78], [0, -36], [36, -78], [84, -62], [92, 0]], { f: 'r', fa: .85, c: 'w', w: 6, seed: 4810 }), { s: z * 1.25, a: 1 - map(u, .5, .7), r: -.12 }); g.glow(PX, PY, 420, 'r', .5 * (1 - map(u, .3, .7))); }
    const [, d] = last(t); if (d < .16) for (let i = 0; i < 7; i++) g.line(SC[0] + 40 + i * 78, PY + 380 - hash(i, 8) * 500, SC[0] + 40 + i * 78, PY + 200 - hash(i, 8) * 500 - 120, { w: 5, a: .6 * (1 - d / .16), seed: 4820 + i });
  }
  function bigPhone(g, t) {
    g.shape(X.rrect(PX - 300, PY - 506, 600, 1012, 52), { smooth: false, w: 9, f: 'b', fa: .10, seed: 4830 }); g.shape(X.rrect(SC[0], SC[1], SW, SH, 30), { smooth: false, w: 4, a: .8, seed: 4831 }); feed(g, t);
    g.stroke(X.rrect(SC[0], SC[1], SW, SH, 30), { closed: true, w: 5, seed: 4832 }); g.line(PX - 50, PY - 488, PX + 50, PY - 488, { w: 8, a: .8, seed: 4833 });
  }
  // the thumb: flesh first, a steel finger with hinges at the end
  function thumb(g, x, y, t, rob, s = 1) {
    const [i, d] = last(t), nx = FL[i + 1] ?? 99, T = rob > .5 ? 1 : 0, wind = 1 - map(nx - t, 0, T ? .07 : .16), sw = i < 0 ? 0 : d < (T ? .07 : .13) ? E.out(d / (T ? .07 : .13)) : 1 - ease(d, T ? .14 : .2, T ? .24 : .46);
    let k = Math.max(0, sw) - .25 * E.sine(wind) * (nx - t < .2 ? 1 : 0); if (t > 4.2 && t < 4.6) k = .25 + .22 * Math.abs(Math.sin((t - 4.2) * 15)); if (T) k = Math.round(k * 7) / 7;
    const c = mix('s', 'g', rob), A = [96, 318], M = [78 - 6 * k, 120 - 70 * k], Z = [-14 + 14 * k, 6 - 200 * k];
    g.at(x, y, () => {
      g.tube([[120, 640], [112, 470], A], 128, { f: 'y', fa: lerp(.5, .16, map(t, 2, 12)), lw: 6, seed: 4850 });
      if (rob < .5) { g.tube([A, M, Z], 92, { f: c, fa: .66, lw: 6, seed: 4851 }); const a = Math.atan2(Z[1] - M[1], Z[0] - M[0]); g.at(Z[0], Z[1], () => g.shape(ell(16, 0, 26, 21), { f: 'w', fa: .3, w: 4, seed: 4852 }), { r: a }); }
      else {
        for (const [a, b, w] of [[A, M, 88], [M, Z, 78]]) { g.tube([a, b], w, { f: 'g', fa: .55, lw: 6, smooth: false, seed: 4853 }); const n = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(...n); for (const q of [-1, 1]) g.line(a[0] + n[0] * .3 - n[1] / L * 24 * q, a[1] + n[1] * .3 + n[0] / L * 24 * q, a[0] + n[0] * .75 - n[1] / L * 24 * q, a[1] + n[1] * .75 + n[0] / L * 24 * q, { w: 4, a: .8, seed: 4854 + q }); }
        for (const [q, r] of [[M, 27], [A, 32]]) { g.shape(ell(q[0], q[1], r), { f: 'w', fa: .35, w: 5, seed: 4860 + r }); g.line(q[0] - r * .5, q[1] - r * .4, q[0] + r * .5, q[1] + r * .4, { w: 6, seed: 4861 + r }); }
        if (d < .12) for (let j = 0; j < 4; j++) g.line(M[0] - 34 - j * 4, M[1] - 20 + j * 16, M[0] - 66 - j * 9, M[1] - 38 + j * 26, { w: 5, c: 'y', a: 1 - d / .12, seed: 4870 + j });
      }
    }, { s });
  }
  // eyes that turn square. Head space, drawn over closed eyes
  function sqEyes(g, k, { turn = 0, nod = 0, lx = 0, ly = 0, open = 1, bars = null } = {}) {
    const sq = 1 - Math.abs(turn) * .18, n = lerp(2, 14, k); for (const s of [-1, 1]) {
      const ex = turn * 17 + s * 21 * sq, ey = nod * 11, rx = lerp(10.5, 13.5, k), ry = lerp(13, 13.5, k) * open;
      const O = (x, y, a, b) => Array.from({ length: 28 }, (_, i) => { const q = i / 28 * 6.2832, c = Math.cos(q), z = Math.sin(q); return [x + a * Math.sign(c) * Math.abs(c) ** (2 / n), y + b * Math.sign(z) * Math.abs(z) ** (2 / n)]; });
      const W = O(ex, ey, rx, ry); g.shape(W, { smooth: false, f: 'w', fa: 1, w: 2.4, jit: .3, seed: 4900 + s });
      if (bars) g.clip(W, () => bars(g, ex, ey, rx, ry)); else g.wipe(O(ex + lx * 5, ey + ly * 5, lerp(5.4, 5, k), 5.4 * Math.min(1, open)));
    }
  }

  // ---------- the quilt from the morning (same one) ----------
  const S1 = (P, u) => { const x = clamp(u) * (P.length - 1), i = Math.min(P.length - 2, x | 0), k = x - i; return [lerp(P[i][0], P[i + 1][0], k), lerp(P[i][1], P[i + 1][1], k)]; };
  const RL = P => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const Q = []; for (let j = 0, i = 1; j <= 40; j++) { const d = L[L.length - 1] * j / 40; while (i < P.length - 1 && L[i] < d) i++; const k = clamp((d - L[i - 1]) / (L[i] - L[i - 1] || 1)); Q.push([lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]); } return Q; };
  const COLS = ['b', 'v', 'm', 'p', 'b', 'y'];
  function quilt(g, T, Bt, n = 7, m = 3) {
    const top = RL(curve(T, false, 16)), bot = RL(curve(Bt, false, 16)), at = (u, v) => { const a = S1(top, u), b = S1(bot, u); return [lerp(a[0], b[0], v), lerp(a[1], b[1], v)]; }, row = v => Array.from({ length: 28 }, (_, i) => at(i / 27, v));
    g.shape([...row(0), ...row(1).reverse()], { smooth: false, w: 5.5, f: 'b', fa: .06, seed: 3100 });
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const c = COLS[(i * 2 + j * 3 + (i >> 1)) % 6], a = i / n, b = (i + 1) / n, q = (a + b) / 2, v0 = j / m, v1 = (j + 1) / m; g.shape([at(a, v0), at(q, v0), at(b, v0), at(b, v1), at(q, v1), at(a, v1)], { bg: false, smooth: false, c: null, f: c, fa: c === 'b' ? .5 : .4, seed: 3110 + i * 4 + j }); const z = at(q, (v0 + v1) / 2); if ((i + j) % 3 === 0) g.arc(z[0], z[1], 11, 11, 60, 300, { w: 4, a: .8, seed: 3150 + i * 3 + j }); }
    for (let j = 1; j < m; j++) g.stroke(row(j / m), { raw: true, w: 3, a: .6, dash: 16, seed: 3200 + j }); for (let i = 1; i < n; i++) g.stroke([at(i / n, 0), at(i / n, .5), at(i / n, 1)], { w: 3, a: .6, dash: 14, seed: 3210 + i }); g.stroke(row(0), { raw: true, w: 6, seed: 3220 });
  }

  // ---------- him on his back, phone over his face ----------
  function lying(g, t, col) {
    const HS = 1.9, br = Math.sin(t * 2.2), energy = lerp(.8, .4, map(t, 1.5, 12.5)), k = ease(t, 6.6, 9.5), [i, d] = last(t);
    const drop = t > 5.78 ? ease(t, 5.8, 5.94, 'in') * (1 - ease(t, 6.1, 6.26, 'out')) : 0, ouch = t > 5.94 && t < 6.2 ? 1 : 0, jab = Math.exp(-d * 12);
    X.bed(g, 822, 1010, { w: 500, s: 2 });
    const turn = .55, nod = -.1, tilt = .02 * br, hs = [lerp(84, 70, drop), lerp(-52, -78, drop)], tired = map(t, 4, 12);
    const pose = { turn, nod, tilt, lx: .8, ly: 0, eye: k > .02 ? 0 : 1, browY: lerp(.5, -.1, tired), browA: .3 * tired, smile: t > 3 && t < 3.7 ? .9 : lerp(.55, -.12, tired), open: t > 1.3 && t < 1.9 ? .5 : k > .5 ? .22 : 0, bag: map(t, 6, 11), lh: hs, rh: [hs[0] + 4, hs[1] + 16], lb: 1, rb: -1, lf: [44, -30], rf: [0, 0], hx: 0, blush: 0 };
    if (t > 4.375 && t < 5) Object.assign(pose, { browA: -.8, browY: 0, smile: .5 }); if (ouch) Object.assign(pose, { eye: 0, smile: -.9, browA: .9 }); if ((t % 3.1) > 3.0) pose.eye = 0;
    const J = act(g, 1520, 722 - br * 2, { s: HS, r: -Math.PI / 2, energy, pose });
    if (k > .02 && !ouch) g.at(J.head[0], J.head[1], () => sqEyes(g, k, { turn, nod, lx: .8, open: t % 2.6 > 2.52 ? .15 : 1 }), { s: HS, r: -Math.PI / 2 + tilt });
    quilt(g, [[1236, 668], [1300, 640], [1392, 548 - br * 2], [1466, 574], [1566, 662], [1680, 664], [1764, 640], [1812, 706]], [[1222, 812], [1290, 878], [1390, 888], [1490, 876], [1590, 890], [1690, 878], [1770, 886], [1816, 850]]);
    // the phone, seen from the side, its light falling on the face
    const hx = (J.lh[0] + J.rh[0]) / 2, hy = (J.lh[1] + J.rh[1]) / 2, ph = [hx - 46, hy - 8 + drop * 26]; g.at(ph[0], ph[1], () => { g.shape(X.rrect(-86, -11, 172, 22, 9), { smooth: false, f: 'g', fa: .7, w: 5, seed: 4930 }); g.line(-74, 11, 74, 11, { c: col, w: 7, seed: 4931 }); }, { r: -.12 + .05 * jab + drop * .3 });
    for (const [q, z] of [[J.lh, 0], [J.rh, 1]]) g.tube([[q[0] - 26, q[1] - 16], [q[0] - 2, q[1] - 22]], 17, { f: 's', fa: .7, lw: 4, seed: 4934 + z });
    g.at(ph[0], ph[1] + 10, () => { if (drop < .5) g.shape([[-70, 6], [70, 6], [118, 150], [-128, 150]], { bg: false, smooth: false, c: null, f: col, fa: .10, seed: 4936 }); });
    g.glow(J.head[0] + 10, J.head[1] - 60, 400, col, .95 - .4 * drop);
    if (t > 5.94 && t < 6.2) { X.burst(g, J.head[0], J.head[1] - 40, 130, 200, 10, { c: 'y', w: 7, a: 1 - map(t, 5.94, 6.2), rot: .2, seed: 4940 }); }
    return J;
  }
  function calendar(g, t) {
    const [i, d] = last(t), n = i + 1, L = k => ({ k: DAYS[k % 7], top: 'ekim ' + (3 + k), w: 196, h: 218, seed: 4960 }); const x = 1690, y = 62;
    for (let j = 2; j >= 0; j--) g.rect(x - 98 + j * 5, y + j * 6, 196, 218, { w: 3.4, a: .7, seed: 4950 + j }); X.leaf(g, x, y, L(n)); for (const q of [-46, 46]) g.arc(x + q, y - 2, 9, 15, 150, 390, { w: 5, seed: 4955 + q });
    for (let k = Math.max(0, n - 4); k < n; k++) { const u = t - FL[k]; if (u > 1.3) continue; const z = hash(k, 6), s = k % 2 ? -1 : 1; X.leaf(g, x + s * 60 * u + (s < 0 ? -110 : 170) * u * (.6 + z * .7) + Math.sin(u * 7 + k) * 26 * u, y - 260 * u * (1 - u * .7) + 640 * u * u, { ...L(k), r: s * u * (2.4 + z * 2.4), s: 1 - .18 * u, a: 1 - map(u, 1.0, 1.3), seed: 4970 + (k % 4) * 6 }); }
  }
  function windowSky(g, t) {                          // days and nights outside, nobody looks
    const [i, d] = last(t), day = i >= 1 ? (i % 2 ? 0 : 1) : 0, x = 1690, y = 452, k = ease(d, 0, .2, 'out'); g.rect(x - 92, y - 92, 184, 184, { w: 6, f: day ? 'b' : null, fa: .22, seed: 4990 });
    g.clip(rect(x - 90, y - 90, 180, 180), () => { const yy = y + 130 - 140 * k; if (day) { g.shape(ell(x + 20, yy, 32), { f: 'y', fa: .8, w: 4, seed: 4991 }); X.burst(g, x + 20, yy, 42, 62, 10, { w: 4, seed: 4992 }); } else { g.shape(ell(x + 24, yy, 34), { f: 'w', fa: .6, w: 4, seed: 4993 }); g.wipe(ell(x + 40, yy - 8, 29)); for (let j = 0; j < 4; j++) X.star(g, x - 60 + j * 34, y - 40 + (j % 2) * 70, 8, { c: 'w', w: 3 }); } });
    g.line(x, y - 92, x, y + 92, { w: 5, seed: 4994 }); g.line(x - 92, y, x + 92, y, { w: 5, seed: 4995 }); g.line(x - 108, y + 96, x + 108, y + 96, { w: 8, seed: 4996 });
  }

  // 10.0 - 11.25: only his face, cat fur running through two square eyes
  function closeUp(g, t, S) {
    const j = Math.exp(-last(t)[1] * 9), y = 566 + j * 5 + Math.sin(t * 2) * 4; g.glow(960, 1080, 1250, 'o', .75 + .35 * j); g.glow(960, 700, 700, 'b', .25);
    g.at(960, y, () => {
      g.shape([[-92, 78], [-60, 52], [0, 62], [60, 52], [92, 78], [130, 140], [-130, 140]], { f: 'y', fa: .32, seed: 5000 }); actorHead(g, { ...CHALK.POSE, eye: 0, smile: -.15, open: .24, bag: .9, browY: -.1, browA: .25, nod: .1 }, CAST.me, .5);
      sqEyes(g, 1, { nod: .1, bars: (g, ex, ey, rx, ry) => { g.wipe(rect(ex - rx, ey - ry, rx * 2, ry * 2), .72); const p = pos(t) * 34; for (let i = -1; i < 4; i++) { const q = ey - ry + (((i * 10 - p) % 40) + 40) % 40 - 6; g.stroke([[ex - rx, q], [ex - rx * .3, q + 2.4], [ex + rx, q]], { c: 'o', w: 3.2, a: .95, jit: .2, wob: .3, seed: 5010 + i }); } g.line(ex - rx * .62, ey - ry * .7, ex - rx * .62, ey - ry * .1, { w: 1.6, jit: .2, seed: 5015 }); } });
    }, { s: 6.2 });
    thumb(g, 1560, 800, t, 1, 1.25);
  }
  // 12.5: the screen dies and there he is
  function blackGlass(g, t) {
    const u = t - 12.5, on = u < .1 ? 1 - u / .1 : 0; g.shape(X.rrect(486, 18, 948, 1300, 116), { smooth: false, w: 12, f: 'b', fa: .05, seed: 5030 }); g.shape(X.rrect(528, 58, 864, 1240, 84), { smooth: false, w: 5, a: .85, seed: 5031 });
    const O = X.rrect(532, 62, 856, 1232, 82), bl = u > .42 && u < .56 || u > 1.42 && u < 1.6, sq = 1 - ease(u, .42, .5), br = Math.sin(u * 2);
    g.clip(O, () => {
      const look = ease(u, .75, 1.0);
      act(g, 960, 1580 + br * 4, { s: 3.6, legs: false, energy: .42, pose: { ...F.flat, eye: bl ? 0 : sq > .5 ? 0 : lerp(.95, .8, look), bag: 1, lx: 0, ly: lerp(.4, 0, look), smile: lerp(-.05, -.42, ease(u, .9, 1.5)), browA: .75 * ease(u, .7, 1.2), browY: .1, sh: -1 - .3 * br, tilt: .05 * ease(u, .9, 1.9, 'sine'), lh: [-40, 96], rh: [40, 96] } });
      if (sq > .5 && !bl) g.at(960, 1580 + br * 4 - (115 + 104 + 72 - 6) * 3.6, () => sqEyes(g, 1), { s: 3.6 });
      for (const [x, w, a] of [[760, 120, .11], [930, 34, .10]]) g.shape([[x, -60], [x + w, -60], [x + w - 560, 1190], [x - 560, 1190]], { bg: false, smooth: false, c: null, f: 'w', fa: a, seed: 5040 });
      g.line(1268, 40, 1010, 610, { w: 5, a: .28, seed: 5042 }); g.line(1322, 60, 1200, 330, { w: 5, a: .28, seed: 5043 }); for (let i = 0; i < 4; i++) g.arc(1200, 900, 16 + i * 11, 22 + i * 13, 200, 330, { w: 3, a: .16, seed: 5044 + i });       // finger marks on the glass
      if (on > 0) g.line(960 - 400 * on, 540, 960 + 400 * on, 540, { w: 16 * on + 4, seed: 5050 });
      { g.line(900, 38, 1020, 38, { w: 7, a: .6, seed: 5051 }); if (u > .1 && u < .95 && (u * 6 | 0) % 2 === 0) { g.rect(916, 106, 78, 40, { c: 'r', w: 5, seed: 5052 }); g.rect(996, 118, 8, 16, { c: 'r', w: 4, seed: 5053 }); g.rect(922, 112, 9, 28, { c: 'r', f: 'r', fa: .9, w: 3, seed: 5054 }); } }
    });
  }

  const quiet = t => t >= 12.5, near = t => t >= 10 && t < 11.25;
  CHALK.film.scenes.scroll = {
    ghostAt: 7.2,
    look(t, S) {
      if (quiet(t)) { const u = t - 12.5; return { cam: { x: 960, y: 540, z: 1 + .035 * E.sine(map(u, 0, 2.5)) }, amb: [.24, .29, .40], vig: .95, sat: .85, ghost: .2, drift: .6, dust: .3 }; }
      if (near(t)) return { cam: { x: 960, y: 548, z: 1 + .07 * map(t, 10, 11.25) }, amb: [.17, .19, .30], vig: .8, ghost: .3 };
      const cam = S.cams(t, [[0, { x: 1196, y: 588, z: 1.25 }], [1.05, { x: 1190, y: 586, z: 1.27 }], [1.85, { x: 960, y: 540, z: 1 }], [8.75, { x: 950, y: 540, z: 1.04 }], [10, { x: 940, y: 540, z: 1.07 }], [11.25, { x: 930, y: 540, z: 1.05 }], [12.5, { x: 940, y: 540, z: 1.08 }]]);
      const j = Math.exp(-last(t)[1] * 14); cam.y -= 5 * j; if (t > 5.9 && t < 6.3) cam.y += 9 * Math.exp(-(t - 5.94) * 12) * Math.cos((t - 5.94) * 60) * (t >= 5.94);
      return { cam, amb: [.19, .23, .37], vig: .7, ghost: .4 };
    },
    draw(g, t, S) {
      if (quiet(t)) return blackGlass(g, t); if (near(t)) return closeUp(g, t, S);
      const [i, d] = last(t), a = POSTS[Math.max(0, i)].c, b = POSTS[Math.min(POSTS.length - 1, i + 1)].c, col = i < 0 ? CHALK.COL[b] : mix(a, b, ease(d, 0, .15)), lit = mix(col, 'b', .12 + .3 * clamp((col[2] - 60) / 180));
      g.glow(PX, PY, 1150, lit, .62 + .12 * Math.exp(-d * 8));
      windowSky(g, t); calendar(g, t);
      g.stroke([[770, 1014], [1880, 1012]], { w: 5, a: .7, seed: 5060 });
      lying(g, t, lit);
      // caption turns into the counter
      const c0 = 'bakıp çıkıcam.', h = 84, x = 806, y = 318, w0 = Pen.measure('5 dk ', h), P0 = map(t, .15, .5), P1 = map(t, .5, 1.35), gone = ease(t, 3.55, 3.95);
      const n = Math.max(0, i), txt = TIMES[n], big = E.back(map(d, 0, .14)), hot = map(t, 4, 12), H = lerp(h, 120, ease(t, 3.7, 4.2));
      if (gone < 1) g.text(c0, x + w0, y + 60 * gone, { h, w: 7, p: P1, a: 1 - gone, seed: 5070 });
      if (t < 3.7) g.text('5 dk', x, y, { h, w: 7, p: P0, seed: 5071 }); else g.at(x, y, () => g.text(txt, 0, 0, { h: H, w: H * .088, c: mix(mix('w', 'y', Math.min(1, hot * 2)), 'r', clamp(hot * 1.6 - .6)), seed: 5071 }), { s: .86 + .14 * big });
      bigPhone(g, t); thumb(g, 596, 786, t, map(t, 8.4, 8.7));
    },
  };
})();
