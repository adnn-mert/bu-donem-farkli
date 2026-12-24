// Engine: composes chalk + light + real objects into the final board image with one shader.
// renderAt(T) is a pure function of T, so any frame can be rendered alone and in any order.
(() => {
  const { clamp, lerp, map, ease, hash, noise, rgb, Pen, ell } = CHALK;
  const FILM = CHALK.film = { scenes: {}, S: null };
  const VS = `#version 300 es
  in vec2 p; out vec2 uv; void main(){ uv = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;
  const FS = `#version 300 es
  precision highp float; in vec2 uv; out vec4 O;
  uniform sampler2D tChalk,tObj,tGlow,tGhost,tNoise,tWet;
  uniform vec2 res; uniform vec4 cam; // x,y,zoom,rot
  uniform vec3 amb,sunC; uniform vec4 sun; // intensity, x, y, soft
  uniform float vig,sat,fade,T,ghostA,expo,dust; uniform vec3 tint;
  vec4 N(vec2 b,float s){ return texture(tNoise,b*s); }
  float box(vec2 p,vec2 c,vec2 h){ vec2 d=abs(p-c)-h; return length(max(d,0.))+min(max(d.x,d.y),0.); }
  // slanted window: 2 x 3 panes of light, softened, with moving leaf shade
  float window_(vec2 b){
    vec2 q=b-sun.yz; q.x+=q.y*.42; q.y-=q.x*.10; float s=sun.w, l=0.;
    for(int i=0;i<2;i++) for(int j=0;j<3;j++){ vec2 c=vec2(-165.+330.*float(i),-250.+250.*float(j)); float d=box(q,c,vec2(146.,108.)); l=max(l,1.-smoothstep(-s,s,d)); }
    float leaf=N(q+vec2(T*5.,sin(T*.7)*9.),.00072).b*.65+N(q-vec2(T*7.,0.),.0017).b*.35;
    return l*mix(1.,smoothstep(.34,.62,leaf),.45);
  }
  float dep(float cov,float h){ return smoothstep(h-.2,h+.2,cov*1.22)*smoothstep(0.,.05,cov); }
  void main(){
    vec2 s=(uv-.5)*vec2(1920.,-1080.)/cam.z; float cr=cos(cam.w),sr=sin(cam.w);
    vec2 b=cam.xy+vec2(cr*s.x+sr*s.y,-sr*s.x+cr*s.y);
    vec4 n1=N(b,1./900.),n2=N(b+vec2(311.,97.),1./2300.),n3=N(b,1./5200.);
    float h=.27+.62*(n1.r*.8+n1.g*.2); // chalk catches on the high spots of the board
    vec2 px=vec2(1.)/vec2(1920.,1080.);
    vec2 j=(vec2(n1.g,n1.a)-.5)*2.3*px*cam.z; // ragged stroke edges
    vec4 c=texture(tChalk,uv+j);
    float press=.88+.26*n2.g; // uneven hand pressure
    float k=dep(clamp(c.a*press,0.,1.),h);
    vec3 cc=c.a>.004?c.rgb/c.a:vec3(1.);
    vec4 halo=textureLod(tChalk,uv,4.2); // loose dust around marks
    // board
    bool in_=b.x>-70.&&b.x<1990.&&b.y>-50.&&b.y<1130.;
    vec3 alb=vec3(.105,.142,.124)*(.82+.34*n3.b+.16*n2.b)+.012*(n1.r-.5);
    float streak=N(vec2(b.x*.16+b.y*.05,b.y),1./1500.).b; alb+=vec3(.018,.02,.019)*smoothstep(.45,.75,streak);
    vec4 wet=texture(tWet,uv);
    // ghosts of everything wiped before
    vec4 gh=vec4(0.); if(in_){ vec2 gu=vec2((b.x+70.)/2060.,1.-(b.y+50.)/1180.); gh=texture(tGhost,gu); }
    float gk=gh.a*ghostA*(1.-wet.g)*(.55+.6*n1.r); alb=mix(alb,vec3(.80,.80,.75),clamp(gk,0.,.8));
    alb=mix(alb,alb*.42,wet.r);
    alb+=halo.rgb*.055;
    float w=window_(b)*sun.x;
    vec3 gl=texture(tGlow,uv).rgb;
    vec3 L=amb+sunC*w+gl*1.5;
    vec3 col;
    if(in_){
      vec3 ch=pow(cc,vec3(1.25));
      col=mix(alb*L*2.1,ch*(L*.92+.14),k*.96);
      col+=gl*.10+sunC*w*.018;
      float sp=wet.r*pow(clamp(window_(b+vec2(40.,-60.))*.8+.2*n3.b,0.,1.),2.); col+=sunC*sp*.05*sun.x;
      float e=min(min(b.x+70.,1990.-b.x),min(b.y+50.,1130.-b.y)); col*=mix(.45,1.,smoothstep(0.,26.,e)); // frame shade
    } else {
      float d=max(max(-70.-b.x,b.x-1990.),max(-50.-b.y,b.y-1130.));
      float fw=(b.y>1130.)?64.:46.;
      if(d<fw){ // wooden frame and tray
        bool hz=(b.y<-50.||b.y>1130.); vec2 g=hz?b.xy:b.yx; float gr=N(vec2(g.x*.09,g.y*1.4),1./420.).g*.6+N(vec2(g.x*.03,g.y*.8),1./260.).b*.4;
        vec3 wd=mix(vec3(.20,.105,.05),vec3(.46,.27,.14),gr); float r=d/fw; wd*=.62+.6*sin(r*3.1); if(b.y>1130.) wd*=mix(1.25,.5,smoothstep(.35,.55,r));
        col=wd*L*1.5;
      } else { // wall: two-tone school paint
        float up=smoothstep(903.,897.,b.y); vec3 wl=mix(vec3(.20,.30,.235),vec3(.44,.42,.35),up); wl*=.86+.22*n3.b+.1*n1.r; wl*=mix(.5,1.,smoothstep(fw,fw+120.,d));
        col=wl*L*1.05;
      }
    }
    // real objects lying on the board (premultiplied)
    vec4 o=texture(tObj,uv); col=col*(1.-o.a)+o.rgb*(L*.95+.10);
    // drifting dust in the light
    float du=0.; for(int i=0;i<2;i++){ vec2 q=b*(.0035+.002*float(i))+vec2(T*.02,-T*.013)*(1.+float(i)); vec2 id=floor(q),f=fract(q); vec4 r=texture(tNoise,(id+.5)/64.); float dd=length(f-.2-.6*r.rg); du+=smoothstep(.018,.0,dd)*r.b; }
    col+=(sunC*w+gl*.6)*du*.55*dust;
    vec2 v=(uv-.5)*vec2(1.,.86); col*=1.-vig*smoothstep(.22,.78,length(v));
    col*=expo*tint; float lum=dot(col,vec3(.3,.59,.11)); col=mix(vec3(lum),col,sat);
    col=col/(1.+max(col-.72,0.)*.55); // soft shoulder
    col=pow(max(col,0.),vec3(1./1.12));
    float gn=fract(sin(dot(gl_FragCoord.xy+fract(T*7.13)*400.,vec2(12.9898,78.233)))*43758.5453); col+=(gn-.5)*.022;
    O=vec4(col*fade,1.);
  }`;

  let gl, pr, U = {}, W, H, out, tex = {}, cv = {}, pen;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  function noiseTex() {   // tileable: R fine tooth, G medium, B clouds, A fine 2
    const n = 1024, rnd = s => { let x = s; return () => (x = Math.imul(x ^ (x >>> 15), 2246822519) + 0x9e3779b9 | 0, ((x ^ (x >>> 13)) >>> 0) / 4294967296); };
    const blur = (a, r, it) => { let s = a; for (let k = 0; k < it; k++) for (const [dx, dy] of [[1, 0], [0, 1]]) { const d = new Float32Array(n * n); for (let i = 0; i < n; i++) { let sum = 0; const at = j => { j &= n - 1; return dx ? s[i * n + j] : s[j * n + i]; }; for (let j = -r; j <= r; j++) sum += at(j); for (let j = 0; j < n; j++) { d[dx ? i * n + j : j * n + i] = sum; sum += at(j + r + 1) - at(j - r); } } s = d; } return s; };
    const eq = a => { const m = a.reduce((x, y) => x + y) / a.length; let v = 0; for (const x of a) v += (x - m) ** 2; const sd = Math.sqrt(v / a.length); return a.map(x => 1 / (1 + Math.exp(-1.7 * (x - m) / sd))); };
    const field = (seed, r, it) => { const f = rnd(seed), a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = f(); return eq(r ? blur(a, r, it) : a); };
    const R = field(11, 1, 1), G = field(23, 3, 2), B1 = field(37, 40, 2), B2 = field(41, 12, 2), A = field(53, 1, 1), d = new Uint8Array(n * n * 4);
    for (let i = 0; i < n * n; i++) { d[i * 4] = R[i] * 255; d[i * 4 + 1] = G[i] * 255; d[i * 4 + 2] = (B1[i] * .65 + B2[i] * .35) * 255; d[i * 4 + 3] = A[i] * 255; }
    return d;
  }
  const newTex = (rep, mip) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); const w = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t; };
  const up = (name, src, mip) => { gl.bindTexture(gl.TEXTURE_2D, tex[name]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); if (mip) gl.generateMipmap(gl.TEXTURE_2D); };

  function init(canvas, w, h) {
    out = FILM.canvas = canvas; W = canvas.width = w; H = canvas.height = h;
    gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, alpha: false });
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
    pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr); const nU = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); for (let i = 0; i < nU; i++) { const a = gl.getActiveUniform(pr, i); U[a.name] = gl.getUniformLocation(pr, a.name); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    const ext = gl.getExtension('EXT_texture_filter_anisotropic');
    tex.noise = newTex(true, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1024, 1024, 0, gl.RGBA, gl.UNSIGNED_BYTE, noiseTex()); gl.generateMipmap(gl.TEXTURE_2D); if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    for (const [k, w_, h_, mip] of [['chalk', W, H, 1], ['obj', W, H, 0], ['glow', W >> 2, H >> 2, 0], ['wet', W >> 2, H >> 2, 0], ['ghost', 1030, 590, 0]]) { cv[k] = mk(w_, h_); cv[k].x = cv[k].getContext('2d'); tex[k] = newTex(false, mip); up(k, cv[k], mip); }
    pen = new Pen(cv.chalk.x, cv.glow.x, cv.obj.x);
  }

  const DEF = () => ({ cam: { x: 960, y: 540, z: 1, r: 0 }, amb: [.62, .64, .62], sunC: [1, .86, .62], sun: [.0, 900, 420, 26], vig: .55, sat: 1, fade: 1, expo: 1, tint: [1, 1, 1], ghost: 1, dust: 1, drift: 1 });
  const scale0 = () => W / 1920;
  function setCam(ctx, k, cam) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); const s = ctx.canvas.width / 1920; ctx.translate(ctx.canvas.width / 2, ctx.canvas.height / 2); ctx.scale(cam.z * s, cam.z * s); ctx.rotate(cam.r); ctx.translate(-cam.x, -cam.y); }

  // ---------- real objects ----------
  function chalkStick(o, x, y, col, ang = -.9, L = 92) {
    o.save(); o.translate(x, y); o.rotate(ang);
    o.save(); o.shadowColor = 'rgba(0,0,0,.55)'; o.shadowBlur = 16 * scale0(); o.shadowOffsetX = 10 * scale0(); o.shadowOffsetY = 16 * scale0(); o.fillStyle = '#ddd'; o.beginPath(); o.roundRect(1, -8, L, 16, 5); o.fill(); o.restore();
    const g = o.createLinearGradient(0, -8, 0, 8), k = CHALK.COL[typeof col === 'string' ? col : 'w'] || col, f = m => rgb(k.map(v => Math.min(255, v * m)));
    g.addColorStop(0, f(1.02)); g.addColorStop(.4, f(.93)); g.addColorStop(1, f(.55)); o.fillStyle = g; o.beginPath(); o.moveTo(0, 2); o.lineTo(5, -8); o.lineTo(L - 3, -8); o.quadraticCurveTo(L + 3, 0, L - 3, 8); o.lineTo(3, 8); o.closePath(); o.fill();
    o.restore();
  }
  function eraserObj(o, x, y, ang, w = 250, h = 104) {
    o.save(); o.translate(x, y); o.rotate(ang);
    o.save(); o.shadowColor = 'rgba(0,0,0,.6)'; o.shadowBlur = 34 * scale0(); o.shadowOffsetX = 14 * scale0(); o.shadowOffsetY = 26 * scale0(); o.fillStyle = '#6b665c'; o.beginPath(); o.roundRect(-w / 2, -h / 2, w, h, 9); o.fill(); o.restore();
    for (let i = 0; i < 9; i++) { o.fillStyle = i % 2 ? '#8d887c' : '#77736a'; o.fillRect(-w / 2 + 3 + i * (w - 6) / 9, -h / 2 + 2, (w - 6) / 9, h - 4); }
    const g = o.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#c08a55'); g.addColorStop(.5, '#a26d3e'); g.addColorStop(1, '#6d4526'); o.fillStyle = g; o.beginPath(); o.roundRect(-w / 2 + 7, -h / 2 + 12, w - 14, h - 24, 8); o.fill();
    o.strokeStyle = 'rgba(70,38,16,.35)'; o.lineWidth = 2; for (let i = 0; i < 6; i++) { o.beginPath(); const yy = -h / 2 + 22 + i * (h - 44) / 5; o.moveTo(-w / 2 + 14, yy); o.bezierCurveTo(-w / 6, yy + 5 * Math.sin(i * 2), w / 6, yy - 6 * Math.cos(i), w / 2 - 14, yy); o.stroke(); }
    o.restore();
  }
  function clothObj(o, x, y, ang, seed = 3) {
    o.save(); o.translate(x, y); o.rotate(ang); const P = CHALK.curve(Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 6.283, r = 150 + 36 * noise(i * 1.7, seed); return [Math.cos(a) * r * 1.2, Math.sin(a) * r * .8]; }), true);
    const path = () => { o.beginPath(); P.forEach((p, i) => i ? o.lineTo(p[0], p[1]) : o.moveTo(p[0], p[1])); o.closePath(); };
    o.save(); o.shadowColor = 'rgba(0,0,0,.55)'; o.shadowBlur = 34 * scale0(); o.shadowOffsetY = 22 * scale0(); o.fillStyle = '#c98f5e'; path(); o.fill(); o.restore();
    const g = o.createRadialGradient(-40, -50, 10, 0, 0, 210); g.addColorStop(0, '#efb983'); g.addColorStop(.6, '#cf9462'); g.addColorStop(1, '#8d5c39'); o.fillStyle = g; path(); o.fill(); o.save(); path(); o.clip();
    for (let i = -5; i < 6; i++) { o.strokeStyle = i % 2 ? 'rgba(255,240,215,.33)' : 'rgba(110,40,30,.28)'; o.lineWidth = 9; o.beginPath(); o.moveTo(-230, i * 38 + 14); o.bezierCurveTo(-60, i * 38 - 26, 60, i * 38 + 34, 230, i * 38 - 6); o.stroke(); o.beginPath(); o.moveTo(i * 44, -160); o.bezierCurveTo(i * 44 + 24, -50, i * 44 - 26, 50, i * 44 + 10, 160); o.stroke(); }
    o.restore(); o.restore();
  }
  // zigzag path covering the frame; returns points up to k and the current head
  const ZIG = [[2150, -60], [-60, 90], [2010, 250], [-90, 420], [2010, 590], [-90, 770], [2010, 920], [-160, 1080], [2300, 1150]];
  function swath(k, Z = ZIG) { const L = []; let tot = 0; for (let i = 1; i < Z.length; i++) { const d = Math.hypot(Z[i][0] - Z[i - 1][0], Z[i][1] - Z[i - 1][1]); L.push(d); tot += d; } let r = k * tot; const P = [Z[0]]; for (let i = 0; i < L.length; i++) { if (r >= L[i]) { P.push(Z[i + 1]); r -= L[i]; } else { const q = r / L[i]; P.push([lerp(Z[i][0], Z[i + 1][0], q), lerp(Z[i][1], Z[i + 1][1], q)]); break; } } return P; }
  function fallDust(o, x, y, T, n, spread, seed = 0) { for (let i = 0; i < n; i++) { const life = .5 + .9 * hash(i, seed), ph = (T / life + hash(i, seed + 1)) % 1, px = x + (hash(i, seed + 2) - .5) * spread + noise(T * 2 + i, seed) * 10, py = y + 20 * ph + 330 * ph * ph * life; o.fillStyle = `rgba(235,232,220,${.5 * (1 - ph)})`; const r = 1 + 2.4 * hash(i, seed + 3); o.fillRect(px, py, r, r); } }

  // helpers handed to scenes
  const S = FILM.S = {
    T: 0, W: 1920, H: 1080, BEAT: .625, BAR: 2.5,
    /** Eraser sweeps the whole frame. Call it last. k 0..1 */
    erase(k, { keep = .22, path } = {}) {
      if (k <= 0) return; const P = swath(k, path), c = pen.c, camI = S._cam; pen.push();
      const M = c.getTransform(); c.save(); c.globalCompositeOperation = 'destination-out'; c.strokeStyle = `rgba(0,0,0,${1 - keep})`; c.lineWidth = 262; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); c.restore();
      if (k < 1) { const a = P[P.length - 1], b = P[P.length - 2] || a, an = Math.atan2(a[1] - b[1], a[0] - b[0]); fallDust(pen.ob, a[0], a[1] + 40, S.T, 90, 260, 5); eraserObj(pen.ob, a[0], a[1], (Math.cos(an) < 0 ? an + Math.PI : an) + 1.25 + noise(S.T * 3) * .06); }
      pen.pop();
    },
    /** Damp cloth: really cleans, ghosts included; leaves the board wet, it dries by itself (dry 0..1) */
    cloth(k, { dry = 0, path } = {}) {
      if (k <= 0) return; const P = swath(k, path), w = cv.wet.x, c = pen.c; const st = x => { x.lineWidth = 330; x.lineCap = x.lineJoin = 'round'; x.beginPath(); P.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.stroke(); };
      c.save(); c.globalCompositeOperation = 'destination-out'; c.strokeStyle = '#000'; st(c); c.restore();
      w.save(); w.filter = 'blur(6px)'; w.strokeStyle = `rgb(${255 * (1 - dry) | 0},255,0)`; st(w); w.restore();
      if (k < 1) { const a = P[P.length - 1]; clothObj(pen.ob, a[0], a[1], noise(S.T * 2.2) * .5); }
    },
    chalkStick: (x, y, col, ang, L) => chalkStick(pen.ob, x, y, col, ang, L),
    eraserAt: (x, y, a) => eraserObj(pen.ob, x, y, a), clothAt: (x, y, a) => clothObj(pen.ob, x, y, a),
    dust: (x, y, n = 20, spread = 30, seed = 0) => fallDust(pen.ob, x, y, S.T, n, spread, seed),
    /** camera helper: blend between key framings [[t,{x,y,z,r}],...] */
    cams(t, keys, f = 'io') { let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++; const a = keys[i][1], b = (keys[i + 1] || keys[i])[1], k = keys[i + 1] ? CHALK.E[f](map(t, keys[i][0], keys[i + 1][0])) : 0; const o = {}; for (const q of ['x', 'y', 'z', 'r']) { const d = q === 'z' ? 1 : q === 'x' ? 960 : q === 'y' ? 540 : 0; o[q] = q === 'z' ? Math.exp(lerp(Math.log(a.z ?? 1), Math.log(b.z ?? 1), k)) : lerp(a[q] ?? d, b[q] ?? d, k); } return o; },
    beat(t, sharp = 5) { const p = (t / .625) % 1; return Math.exp(-p * sharp); },   // 1 on the beat, decays
  };

  function drawScene(sc, t, T, base) {
    // Scenes return the look; they may call it before drawing via `look(t)`, because the camera must be known first.
    const L = Object.assign(DEF(), base, sc.look ? sc.look(t, S) : {}); L.cam = Object.assign({ x: 960, y: 540, z: 1, r: 0 }, L.cam);
    const d = L.drift; L.cam.x += noise(T * .23, 91) * 6 * d; L.cam.y += noise(T * .19, 92) * 5 * d; L.cam.r += noise(T * .17, 93) * .0022 * d;
    S._cam = L.cam; S.T = T;
    for (const k of ['chalk', 'glow', 'obj', 'wet']) setCam(cv[k].x, k, L.cam);
    pen.begin(Math.floor(T * 8)); sc.draw(pen, t, S);
    if (pen.tip) { const o = pen.ob, m = pen.tip.m, inv = new DOMMatrix([o.getTransform().a, o.getTransform().b, o.getTransform().c, o.getTransform().d, o.getTransform().e, o.getTransform().f]).inverse().multiply(m).transformPoint(new DOMPoint(pen.tip.x, pen.tip.y)); fallDust(o, inv.x, inv.y, T, 16, 14, 9); chalkStick(o, inv.x, inv.y, pen.tip.c, -.95 + noise(T * 5) * .1); }
    return L;
  }

  // ---------- ghosts: smeared leftovers of earlier scenes, in board space ----------
  const gcache = {}; let gkey = '';
  function ghostOf(name) {
    if (gcache[name]) return gcache[name]; const sc = FILM.scenes[name], T0 = TIMELINE.at[name].t0;
    const keep = cv.chalk, tmp = mk(1030, 590); const x = tmp.getContext('2d'); cv.chalk = mk(1030, 590); cv.chalk.x = cv.chalk.getContext('2d'); const pk = pen.c; pen.c = cv.chalk.x;
    const cam = { x: 960, y: 540, z: 960 / 1030 * 2 * .5 * 1030 / 1030, r: 0 }; cam.z = 1920 / 2060; const cx = cv.chalk.x; setCam(cx, 'chalk', cam); setCam(cv.glow.x, 'glow', cam); setCam(cv.obj.x, 'obj', cam); pen.begin(3); S.T = T0 + sc.ghostAt; S._cam = cam; S.noErase = true; sc.draw(pen, sc.ghostAt, S); S.noErase = false;
    // one faint copy that can still be read + an eraser smear along the sweep
    x.filter = 'blur(.8px)'; x.globalAlpha = .55; x.drawImage(cv.chalk, 0, 0); x.filter = 'blur(2.5px)'; for (let i = 0; i < 9; i++) { x.globalAlpha = .07; x.drawImage(cv.chalk, (i - 1) * 9, (i - 1) * 1.8); }
    pen.c = pk; cv.chalk = keep; return gcache[name] = tmp;
  }
  function ghosts(T) {
    const list = []; for (const s of TIMELINE.scenes) { if (s.t1 > T + 1e-6) break; if (s.clean) list.length = 0; if (FILM.scenes[s.id]?.ghostAt != null) list.push(s.id); }
    const key = list.join(); if (key === gkey) return; gkey = key; const g = cv.ghost.x; const im = list.map(ghostOf);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1030, 590); im.forEach((c, i) => { const age = im.length - 1 - i; g.globalAlpha = [.27, .16, .10, .06][age] ?? .03; g.drawImage(c, 0, 0); }); up('ghost', cv.ghost);
  }

  function renderAt(T) {
    const s = TIMELINE.scenes.find(q => T < q.t1) || TIMELINE.scenes[TIMELINE.scenes.length - 1], sc = FILM.scenes[s.id];
    ghosts(T);
    const L = sc ? drawScene(sc, T - s.t0, T) : DEF();
    if (!sc) for (const k of ['chalk', 'glow', 'obj', 'wet']) cv[k].x.clearRect(-9999, -9999, 29999, 29999);
    up('chalk', cv.chalk, true); up('obj', cv.obj); up('glow', cv.glow); up('wet', cv.wet);
    gl.viewport(0, 0, W, H); gl.useProgram(pr);
    ['Chalk', 'Obj', 'Glow', 'Ghost', 'Noise', 'Wet'].forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[n.toLowerCase()]); gl.uniform1i(U['t' + n], i); }); gl.activeTexture(gl.TEXTURE0);
    gl.uniform4f(U.cam, L.cam.x, L.cam.y, L.cam.z, L.cam.r); gl.uniform3fv(U.amb, L.amb); gl.uniform3fv(U.sunC, L.sunC); gl.uniform4fv(U.sun, L.sun); gl.uniform3fv(U.tint, L.tint);
    for (const [k, v] of [['vig', L.vig], ['sat', L.sat], ['fade', L.fade], ['T', T], ['ghostA', L.ghost], ['expo', L.expo], ['dust', L.dust]]) gl.uniform1f(U[k], v);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  Object.assign(FILM, { init, renderAt });
})();
