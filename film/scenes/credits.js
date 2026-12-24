// credits (0-6): no cut. The closed eye of `again` is already lying there as the underline; the lamp comes up, three lines, and the phone that never quite stops.
(() => {
  const { map, ease, E, lerp, noise, hash, props: X } = CHALK;
  CHALK.film.scenes.credits = {
    look(t) {
      const on = lerp(.22, 1, ease(t, 0, 1.5, 'sine')), out = 1 - ease(t, 5.6, 6, 'in');       // .22 = where `again` left the light
      return { cam: { x: 960, y: 540, z: lerp(1, 1.035, E.sine(map(t, 0, 6))) }, amb: [.07 * on, .07 * on, .075 * on], sat: 1, vig: .85, ghost: .25 * ease(t, .3, 2), dust: 1.2, drift: .5, fade: out };
    },
    draw(g, t, S) {
      const on = lerp(.22, 1, ease(t, 0, 1.5, 'sine')), br = 1 + .02 * noise((t + 37.5) * 3, 4);
      g.glow(960, 400, 980, [255, 205, 140], .62 * on * br, 640); g.glow(960, 330, 420, [255, 220, 165], .30 * on * br, 260);
      g.text('bu dönem farklı.', 960, 420, { h: 132, w: 11, al: 'c', p: map(t, .55, 1.5), stick: true, seed: 9 });
      g.stroke([[620, 462], [860, 454], [1100, 460], [1310, 450]], { c: CHALK.mix('o', 'y', ease(t, .6, 1.7)), w: 8, smooth: true, seed: 21 });
      g.text('yaşanmış olaylardan uyarlanmıştır.', 960, 572, { h: 56, al: 'c', p: map(t, 1.8, 2.7), seed: 12 });
      g.text('hâlâ devam ediyo.', 960, 734, { h: 72, al: 'c', c: 'y', w: 6.6, p: map(t, 3.45, 4.1), stick: true, seed: 15 });
      // the last tiny buzz
      const a = t - 5, bz = a > 0 && a < .42 ? 1 : 0, lit = a > 0 ? 1 - map(a, .62, .74) : 0, n = Math.floor(t * 30);
      g.at(1640 + (hash(n, 3) - .5) * 9 * bz, 930, () => { g.shape(X.rrect(-24, -88, 48, 88, 8), { smooth: false, f: 'b', fa: .08 + .87 * lit, w: 4.4, a: .35 * on + .65 * lit, seed: 90 }); if (lit > 0) { g.line(-13, -56, 13, -56, { w: 4.6, c: 'p', seed: 92 }); g.line(-13, -45, 5, -45, { w: 4.6, c: 'p', seed: 93 }); g.glow(0, -44, 270, 'b', .75 * lit); } }, { r: .1 + (hash(n, 4) - .5) * .12 * bz });
      if (bz) for (const d of [-1, 1]) g.arc(1640, 886, 52, 56, d > 0 ? -30 : 150, d > 0 ? 30 : 210, { w: 4, c: 'b', a: .8, seed: 95 + d });
    },
  };
})();
