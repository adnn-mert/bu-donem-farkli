// Scene 1: the perfect plan. Morning light, real chalk, a man in love with his own timetable.
(() => {
  const { act, P, F, props: X, E, ease, map, lerp, clamp, noise, blend, track, gait, Pen } = CHALK;
  const B = .625, HB = .3125, PX = 90, PY = 336, MX = 1530, MY = 1018, MS = 1.86;
  // 0..0.37 = grid and labels, then one block every half beat, starting on the bar at 7.5 s
  const planP = t => t < 7.5 ? .37 * E.sine(map(t, 5, 7.5)) : .37 + .6 * clamp((t - 7.5) / (22 * HB)) + (t > 14.375 ? .03 : 0);
  const CAMS = [[0, { x: 505, y: 205, z: 2.1, r: -.012 }], [2.4, { x: 520, y: 215, z: 1.95 }], [4.7, { x: 560, y: 235, z: 1.8, r: 0 }], [7.4, { x: 660, y: 490, z: 1.42 }], [9.6, { x: 800, y: 508, z: 1.24 }], [12.6, { x: 960, y: 538, z: 1.0 }], [15.5, { x: 960, y: 548, z: 1 }], [16.6, { x: 960, y: 560, z: .84 }], [18.0, { x: 960, y: 560, z: .86 }], [18.9, { x: 1500, y: 560, z: 2.0, r: .01 }], [20, { x: 1500, y: 552, z: 2.15, r: .014 }]];
  const blink = t => { const k = (t * .37 + .2) % 1; return k > .955 ? Math.abs(k - .9775) / .0225 : 1; };

  CHALK.film.scenes.plan = {
    ghostAt: 15.8,
    look(t, S) {
      const night = ease(t, 18.0, 19.4), day = ease(t, 0, 2.6, 'sine');
      return { cam: S.cams(t, CAMS), fade: ease(t, 0, .9, 'sine'), amb: [lerp(lerp(.34, .6, day), .2, night), lerp(lerp(.36, .62, day), .23, night), lerp(lerp(.4, .58, day), .36, night)], sunC: [1, lerp(.78, .86, day), lerp(.5, .64, day)], sun: [(.55 + .5 * day) * (1 - night), 820 + t * 9 + night * 500, 420 - night * 260, 26], dust: 1.3 };
    },
    draw(g, t, S) {
      // the chalk comes in and touches down
      if (t < 1) { const k = ease(t, .1, .94, 'io'); S.chalkStick(lerp(520, 97, k), lerp(-160, 74 + 8 * noise(t * 6), k), 'w', lerp(-.4, -.95, k)); }
      if (t > .94 && t < 1.5) S.dust(100, 80, 14, 22, 4);
      g.text('eylül.', PX, 118, { h: 74, p: map(t, 1, 2.2), stick: true, seed: 5 });
      g.text('bu dönem farklı.', PX, 262, { h: 124, w: 10, p: map(t, 2.65, 4.75), stick: true, seed: 9 });
      if (t > 4.7) g.stroke([[PX + 6, 296], [PX + 210, 288], [PX + 470, 293], [PX + 705, 284]], { c: 'y', w: 8, smooth: true, p: ease(t, 4.72, 5.05, 'out'), stick: true, seed: 21 });
      const p = planP(t); if (p > 0) X.plan(g, PX, PY, p, { stick: t < 14.375 });

      // each finished block gives a tiny spark on its beat
      for (let i = 0; i < 22; i++) { const q = t - (7.5 + (i + 1) * HB); if (q < 0 || q > .4) continue; const b = X.PLAN[i], cw = (1080 - 84) / 7, x = PX + 84 + (b.d + .5) * cw, y = PY + 62 + (b.r + .5) * 115.6; X.burst(g, x, y, 62 + q * 60, 80 + q * 130, 7, { c: b.c, w: 4, a: 1 - q / .4, seed: 60 + i }); }

      // him: strolls in, conducts the plan like an orchestra, then admires it
      if (t > 8.2 && t < 18.0 || t >= 18.0) {
        const inK = map(t, 8.2, 10.4), x = lerp(2130, MX, E.out(inK) * .4 + inK * .6), beat = (t - 7.5) / B * Math.PI;
        const cur = clamp(Math.floor((t - 7.5) / HB), 0, 21), bl = X.PLAN[cur], ly = (bl.r - 2) / 3;
        const c1 = Math.sin(beat), c2 = Math.cos(beat * .5);
        const conduct = { lh: [-98 - 10 * c2, -22 + 44 * c1], rh: [98 + 8 * c2, -20 - 44 * c1], lb: -1, rb: 1, turn: -.5, lx: -.7, ly: ly * .7, nod: ly * .4, lean: -.05 + .05 * c2, tilt: .06 * c1, hy: 5 - 5 * Math.abs(c1), browY: .7 + .3 * c1, smile: .7, open: .18 + .14 * c1, hair: .3 * c2, sh: .4 };
        const walk = { ...gait((t - 8.2) * 1.05, .12, -1), smile: .8, browY: .5 };
        const proud = { ...P.proud, hy: 2 + 2.4 * Math.sin(t * 3), turn: -.35, lx: -.5, smile: 1, browY: .8, blush: .4 };
        const tada = { ...P.cheer, happy: 1, hy: -16, lean: -.04 };
        const phone = { rh: [66, 22 + 1.5 * Math.sin(t * 2.6)], rb: 1, lh: [-54, 76], lb: 1, turn: .42, lx: .7, ly: .35, nod: .1, smile: .75, browY: .4, hy: 2 };
        let pose = t < 10.4 ? blend(walk, conduct, ease(t, 9.9, 10.4)) : t < 14.4 ? conduct : track(t, [[14.4, conduct], [14.75, { ...conduct, hy: 22, lh: [-40, 60], rh: [40, 60], lb: 1, rb: -1, lean: .02 }], [15.0, tada, 'out'], [15.7, tada], [16.1, proud, 'back'], [17.75, proud], [18.15, phone, 'back'], [20, phone]]);
        if (t > 19.0) pose = blend(pose, { ...phone, eye: .1, smile: .95, tilt: .1, lx: 0 }, ease(t, 19.15, 19.4) * (1 - ease(t, 19.55, 19.75)));   // a satisfied slow blink
        pose = { ...pose, eye: pose.eye === undefined || pose.eye > .5 ? (pose.eye ?? 1) * blink(t) : pose.eye };
        const holding = t > 17.95, on = map(t, 18.1, 18.3);
        act(g, x, MY, { s: MS, pose, energy: 1, onR: holding ? g => { X.phone(g, 9, -34, { s: .46 * E.back(map(t, 17.95, 18.25)), r: .08, on, glow: 1.25, screen: g => { g.text('alarm', 0, -50, { h: 25, al: 'c' }); g.text('06:00', 0, 0, { h: 35, al: 'c', w: 4.4, p: map(t, 18.2, 18.6) }); const k = ease(t, 18.75, 18.92); g.tube([[-18, 38], [18, 38]], 30, { c: 'w', lw: 3, f: 'm', fa: .8 * k }); g.shape(CHALK.ell(lerp(-16, 16, k), 38, 10), { f: 'w', fa: 1, w: 2 }); } }); } : null });
      }
      if (t > 15) { const k = t - 15; [[PX + 1092, PY - 14, 58, 0], [PX - 22, PY + 648, 40, .12], [1290, 420, 46, .22], [1800, 360, 52, .3], [PX + 800, 200, 38, .42]].forEach(([x, y, r, d], i) => X.star(g, x, y, r * E.back(map(k, d, d + .35)) * (1 - map(t, 17.4, 17.9)) * (.8 + .2 * Math.sin(t * 7 + i * 2)))); }
      if (t > 16.1) g.text("4/4'lük plan.", 1262, 196, { h: 86, c: 'y', w: 8, p: map(t, 16.2, 17.1), stick: true, seed: 33, a: 1 - map(t, 18.0, 18.5) });
    }
  };
})();
