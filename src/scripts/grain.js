/* The home page hero, in black and white: big soft shapes of grainy smoke drift slowly behind the
   shop's name in solid white. The cursor paints a thick trail that lingers and drifts for a couple of
   seconds (a small fluid simulation carries it). Across the smoke the trail turns the tone over and
   throws soft rims; across the name it bites ragged pieces out of the letters and pushes them along,
   and the letters heal as the trail fades. On arrival the name gathers out of the grain; scrolling
   away breaks it up again. The real h1 stays in the page, transparent, for reading and positions. */

const VERT = `#version 300 es
precision highp float;
in vec2 aPos;
uniform vec2 uTexel;
out vec2 vUv, vL, vR, vT, vB;
void main() {
  vUv = aPos * 0.5 + 0.5;
  vL = vUv - vec2(uTexel.x, 0.0); vR = vUv + vec2(uTexel.x, 0.0);
  vT = vUv + vec2(0.0, uTexel.y); vB = vUv - vec2(0.0, uTexel.y);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv, vL, vR, vT, vB;
out vec4 o;
`;

/* ── the fluid: the usual stable-fluids steps ── */
const SPLAT = HEAD + `
uniform sampler2D uTarget;
uniform float uAspect, uRadius;
uniform vec2 uPoint;
uniform vec3 uValue;
void main() {
  vec2 p = vUv - uPoint; p.x *= uAspect;
  o = vec4(texture(uTarget, vUv).xyz + exp(-dot(p, p) / uRadius) * uValue, 1.0);
}`;

const ADVECT = HEAD + `
uniform sampler2D uVelocity, uSource;
uniform vec2 uTexel;
uniform float uDt, uFade, uCap;
void main() {
  vec2 back = vUv - uDt * texture(uVelocity, vUv).xy * uTexel;
  vec3 x = texture(uSource, back).xyz / (1.0 + uFade * uDt);
  if (any(isnan(x)) || any(isinf(x))) x = vec3(0.0);
  o = vec4(clamp(x, -uCap, uCap), 1.0);
}`;

const CURL = HEAD + `
uniform sampler2D uVelocity;
void main() {
  float L = texture(uVelocity, vL).y, R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x, B = texture(uVelocity, vB).x;
  o = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`;

const VORTICITY = HEAD + `
uniform sampler2D uVelocity, uCurl;
uniform float uAmount, uDt;
void main() {
  float L = texture(uCurl, vL).x, R = texture(uCurl, vR).x, T = texture(uCurl, vT).x, B = texture(uCurl, vB).x;
  float C = texture(uCurl, vUv).x;
  vec2 f = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  f /= length(f) + 1e-4;
  f *= uAmount * C; f.y *= -1.0;
  vec2 v = texture(uVelocity, vUv).xy + f * uDt;
  o = vec4(clamp(v, -1000.0, 1000.0), 0.0, 1.0);
}`;

const DIVERGENCE = HEAD + `
uniform sampler2D uVelocity;
void main() {
  float L = texture(uVelocity, vL).x, R = texture(uVelocity, vR).x;
  float T = texture(uVelocity, vT).y, B = texture(uVelocity, vB).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) L = -C.x;
  if (vR.x > 1.0) R = -C.x;
  if (vT.y > 1.0) T = -C.y;
  if (vB.y < 0.0) B = -C.y;
  o = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`;

const SCALE = HEAD + `
uniform sampler2D uSource;
uniform float uValue;
void main() { o = uValue * texture(uSource, vUv); }`;

const PRESSURE = HEAD + `
uniform sampler2D uPressure, uDivergence;
void main() {
  float L = texture(uPressure, vL).x, R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x, B = texture(uPressure, vB).x;
  o = vec4((L + R + B + T - texture(uDivergence, vUv).x) * 0.25, 0.0, 0.0, 1.0);
}`;

const GRADIENT = HEAD + `
uniform sampler2D uPressure, uVelocity;
void main() {
  float L = texture(uPressure, vL).x, R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x, B = texture(uPressure, vB).x;
  o = vec4(texture(uVelocity, vUv).xy - vec2(R - L, T - B), 0.0, 1.0);
}`;

/* ── the picture ── */
const DISPLAY = HEAD + `
uniform sampler2D uVelocity, uText, uTrail;
uniform vec2 uRes, uSimTexel, uTrailTexel;
uniform float uTime, uReveal, uScroll, uDpr;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.6;
  mat2 r = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 3; i++) { v += a * noise(p); p = r * p * 1.85 + 7.3; a *= 0.38; }
  return v;
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = frag / uRes;
  vec2 vel = texture(uVelocity, uv).xy * uSimTexel;   // screen widths per second

  /* the trail: x is the cursor's stroke (turns the tone over), y tears the letters (cursor and the
     automatic sweeps). The slope of x throws the soft rims */
  vec2 tr = min(vec2(1.0), texture(uTrail, uv).xy);
  vec2 e = uTrailTexel * 1.5;
  vec2 grad = vec2(texture(uTrail, uv + vec2(e.x, 0.0)).x - texture(uTrail, uv - vec2(e.x, 0.0)).x,
                   texture(uTrail, uv + vec2(0.0, e.y)).x - texture(uTrail, uv - vec2(0.0, e.y)).x);

  /* film grain, one speck per device pixel */
  float frame = mod(floor(uTime * 24.0), 97.0);
  float g1 = hash(frag + frame * vec2(97.13, 61.71));
  float g2 = hash(frag + frame * vec2(37.7, 83.1) + vec2(311.7, 127.3));
  float g3 = hash(frag + frame * vec2(53.3, 19.9) + vec2(71.1, 413.9));

  /* big soft shapes of smoke, drifting, bent by the trail and the fluid */
  /* two slow crossing waves, bent by noise: big drifting shapes that always split the screen
     roughly half light, half dark, never flooding it with one tone */
  float t = uTime * 0.06;
  vec2 p = frag / uRes.y - vel * 0.5;   // the cursor drags the smoke along, like a finger through mist
  vec2 q = vec2(fbm(p * 1.2 + vec2(0.0, t * 0.5)), fbm(p * 1.2 + vec2(5.2 - t * 0.4, 1.3))) - 0.45;
  vec2 w = p + q * 0.9;
  float f = sin(dot(w, vec2(1.0, 0.6)) * 4.2 + t * 1.4) * 0.6
          + sin(dot(w, vec2(-0.5, 1.0)) * 3.6 - t * 1.0) * 0.5
          + (fbm(w * 2.2 + vec2(t * 0.3, 0.0)) - 0.45) * 0.9;
  float v = smoothstep(-0.3, 0.3, f);
  float flip = smoothstep(0.0, 1.0, tr.x);
  v = mix(v, 1.0 - v, flip * 0.1);
  v = clamp(v, 0.0, 1.0) * smoothstep(0.0, 0.8, uReveal);

  /* a fine printed dot screen, gently wavy, strongest in the light */
  float P = 3.3 * uDpr;
  vec2 sp = (frag + (vec2(noise(frag / (160.0 * uDpr)), noise(frag / (160.0 * uDpr) + 9.1)) - 0.5) * P * 3.0) / P;
  float screen = cos(6.2832 * sp.x) * cos(6.2832 * sp.y);

  float shade = mix(0.07, 0.72, v) + screen * mix(0.012, 0.045, v)
              + (g1 - 0.5) * mix(0.12, 0.3, v) + (g2 - 0.5) * 0.06;
  shade *= 1.0 - flip * 0.12;   // a faint smudge where it passed

  /* the name: white with speckled edges. Where a stroke passes it is scraped away like dry paint:
     the letters stay put, the gap has frayed, streaky, speckled edges, and it grows back as it fades */
  float tear = max(tr.x, tr.y);
  float loose = (1.0 - uReveal) + uScroll * 1.15;
  vec2 jit = (vec2(g1, g3) - 0.5) * (2.6 * uDpr + 50.0 * loose) / uRes;
  vec2 drag = vel * 0.004 + vec2((noise(vec2(uv.y * 40.0, uTime * 1.3)) - 0.5) * 0.18, 0.0) * loose;
  float a = texture(uText, uv - drag + jit).a;
  /* streaks run along the stroke (mostly sideways), broken up at two sizes */
  vec2 sp2 = frag / uRes.y;
  float streak = noise(sp2 * vec2(9.0, 38.0)) * 0.55 + noise(sp2 * vec2(26.0, 90.0)) * 0.3 + noise(sp2 * 70.0) * 0.15;
  float scrape = smoothstep(0.2, 0.8, streak) * 0.85 + g3 * 0.15;
  float gap = step(scrape, tear * 1.05 - 0.38);
  float keep = (1.0 - gap) * step(loose * 1.05, g2 * 0.97 + 0.03);
  float ink = step(0.5, a) * keep;

  float col = mix(shade, 0.97 - g1 * 0.06, ink);
  o = vec4(vec3(clamp(col, 0.0, 1.0)), 1.0);
}`;

/* Size the name so its widest line runs edge to edge inside the page margins. */
export function fitWord(hero) {
  const h1 = hero.querySelector('h1');
  if (!h1) return;
  const pad = parseFloat(getComputedStyle(h1).left) || 0;   // the name sits inside the page margins
  const avail = hero.clientWidth - pad * 2;
  h1.style.fontSize = '100px';
  const range = document.createRange();
  range.selectNodeContents(h1);
  const widest = range.getBoundingClientRect().width;   // one line, or the longer of two
  if (widest) h1.style.fontSize = `${(100 * avail) / widest}px`;
}

const NOOP = { stop() {}, replay() {} };

export function mountGrain(hero, { reduced = false } = {}) {
  const h1 = hero.querySelector('h1');
  const canvas = document.createElement('canvas');
  canvas.className = 'hero__grain';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl || !h1) return NOOP;

  /* the fluid needs float render targets; without them the hero still draws, just without stirring */
  const fluid = !reduced && !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));

  const build = (src) => {
    const sh = (type, s) => {
      const x = gl.createShader(type);
      gl.shaderSource(x, s);
      gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) || 'shader');
      return x;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, src));
    gl.bindAttribLocation(prog, 0, 'aPos');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link');
    const locs = {};
    return { prog, u: (n) => (n in locs ? locs[n] : (locs[n] = gl.getUniformLocation(prog, n))) };
  };

  let P;
  try {
    P = { display: build(DISPLAY) };
    if (fluid) Object.assign(P, {
      splat: build(SPLAT), advect: build(ADVECT), curl: build(CURL), vort: build(VORTICITY),
      div: build(DIVERGENCE), scale: build(SCALE), pressure: build(PRESSURE), grad: build(GRADIENT),
    });
  } catch { return NOOP; }

  hero.prepend(canvas);
  hero.classList.add('is-grain');

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const texture = (w, h, internal, format, type, data = null) => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, data);
    return tex;
  };
  const target = (w, h) => {
    const tex = texture(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fbo, w, h };
  };
  const pair = (w, h) => {
    let a = target(w, h), b = target(w, h);
    return { get read() { return a; }, get write() { return b; }, swap() { [a, b] = [b, a]; } };
  };
  const free = (t) => { if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); } };

  /* a still fluid, for when there is no simulation */
  const still = texture(1, 1, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
  const textTex = texture(2, 2, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);

  let W = 2, H = 2, cssW = 1, cssH = 1, dpr = 1;
  let simW = 2, simH = 2, velocity = null, pressure = null, divergence = null, curl = null, trail = null, trW = 2, trH = 2;
  let alive = true, visible = true, raf = 0, lost = false;
  let last = 0, revealAt = null, reveal = reduced ? 1 : 0, scroll = 0;
  const born = performance.now();
  const splats = [];
  const ptr = { has: false, x: 0, y: 0 };

  const bind = (unit, tex) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); return unit; };
  const draw = (to) => {
    if (to) { gl.viewport(0, 0, to.w, to.h); gl.bindFramebuffer(gl.FRAMEBUFFER, to.fbo); }
    else { gl.viewport(0, 0, W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const use = (p) => { gl.useProgram(p.prog); gl.uniform2f(p.u('uTexel'), 1 / simW, 1 / simH); return p; };

  /* draw the h1's letters, white, exactly where the page lays them out */
  function paint() {
    const box = hero.getBoundingClientRect();
    const cs = getComputedStyle(h1);
    const paper = document.createElement('canvas');
    paper.width = W; paper.height = H;
    const g = paper.getContext('2d');
    g.fillStyle = '#fff';
    g.font = `${cs.fontStyle} ${cs.fontWeight} ${parseFloat(cs.fontSize) * dpr}px ${cs.fontFamily}`;
    g.textBaseline = 'alphabetic';
    const ascent = g.measureText('G').fontBoundingBoxAscent || parseFloat(cs.fontSize) * dpr * 0.8;
    const upper = cs.textTransform === 'uppercase';
    const range = document.createRange();
    const walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (let i = 0; i < node.length; i++) {
        const ch = node.data[i];
        if (!ch.trim()) continue;
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const r = range.getBoundingClientRect();
        if (!r.width) continue;
        g.fillText(upper ? ch.toUpperCase() : ch, (r.left - box.left) * dpr, (r.top - box.top) * dpr + ascent);
      }
    }
    gl.bindTexture(gl.TEXTURE_2D, textTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, paper);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }

  function size() {
    fitWord(hero);
    const box = hero.getBoundingClientRect();
    cssW = Math.max(1, box.width); cssH = Math.max(1, box.height);
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = Math.round(cssW * dpr); H = Math.round(cssH * dpr);
    canvas.width = W; canvas.height = H;
    if (fluid) {
      const base = 140, aspect = cssW / cssH;
      simW = Math.round(aspect >= 1 ? base * aspect : base);
      simH = Math.round(aspect >= 1 ? base : base / aspect);
      [velocity?.read, velocity?.write, pressure?.read, pressure?.write, divergence, curl, trail?.read, trail?.write].forEach(free);
      velocity = pair(simW, simH); pressure = pair(simW, simH);
      divergence = target(simW, simH); curl = target(simW, simH);
      trW = simW * 2; trH = simH * 2;
      trail = pair(trW, trH);
    }
    paint();
  }

  /* push the fluid at a point (0–1, bottom left origin) with a velocity in screen widths per second */
  function splat(x, y, vx, vy, radius = 0.0016) {
    const p = use(P.splat);
    gl.uniform1i(p.u('uTarget'), bind(0, velocity.read.tex));
    gl.uniform1f(p.u('uAspect'), cssW / cssH);
    gl.uniform1f(p.u('uRadius'), radius * Math.max(1, cssW / cssH));
    gl.uniform2f(p.u('uPoint'), x, y);
    gl.uniform3f(p.u('uValue'), vx * simW, vy * simW, 0);
    draw(velocity.write); velocity.swap();
  }
  /* paint the cursor's trail */
  function paintTrail(x, y, stroke, tear, wide = 1) {
    const p = use(P.splat);
    gl.uniform1i(p.u('uTarget'), bind(0, trail.read.tex));
    gl.uniform1f(p.u('uAspect'), cssW / cssH);
    gl.uniform1f(p.u('uRadius'), 0.00035 * wide * Math.max(1, cssW / cssH));
    gl.uniform2f(p.u('uPoint'), x, y);
    gl.uniform3f(p.u('uValue'), stroke, tear, 0);
    draw(trail.write); trail.swap();
  }

  function step(dt) {
    let p = use(P.curl);
    gl.uniform1i(p.u('uVelocity'), bind(0, velocity.read.tex));
    draw(curl);

    p = use(P.vort);
    gl.uniform1i(p.u('uVelocity'), bind(0, velocity.read.tex));
    gl.uniform1i(p.u('uCurl'), bind(1, curl.tex));
    gl.uniform1f(p.u('uAmount'), 5);
    gl.uniform1f(p.u('uDt'), dt);
    draw(velocity.write); velocity.swap();

    p = use(P.div);
    gl.uniform1i(p.u('uVelocity'), bind(0, velocity.read.tex));
    draw(divergence);

    p = use(P.scale);
    gl.uniform1i(p.u('uSource'), bind(0, pressure.read.tex));
    gl.uniform1f(p.u('uValue'), 0.8);
    draw(pressure.write); pressure.swap();

    p = use(P.pressure);
    gl.uniform1i(p.u('uDivergence'), bind(1, divergence.tex));
    for (let i = 0; i < 18; i++) {
      gl.uniform1i(p.u('uPressure'), bind(0, pressure.read.tex));
      draw(pressure.write); pressure.swap();
    }

    p = use(P.grad);
    gl.uniform1i(p.u('uPressure'), bind(0, pressure.read.tex));
    gl.uniform1i(p.u('uVelocity'), bind(1, velocity.read.tex));
    draw(velocity.write); velocity.swap();

    p = use(P.advect);
    gl.uniform1i(p.u('uVelocity'), bind(0, velocity.read.tex));
    gl.uniform1i(p.u('uSource'), bind(1, trail.read.tex));
    gl.uniform1f(p.u('uDt'), dt);
    gl.uniform1f(p.u('uFade'), 0.35);
    gl.uniform1f(p.u('uCap'), 1.0);
    draw(trail.write); trail.swap();

    p = use(P.advect);
    gl.uniform1i(p.u('uVelocity'), bind(0, velocity.read.tex));
    gl.uniform1i(p.u('uSource'), bind(1, velocity.read.tex));
    gl.uniform1f(p.u('uDt'), dt);
    gl.uniform1f(p.u('uFade'), 1.0);
    gl.uniform1f(p.u('uCap'), simW * 0.2);   // never faster than a fifth of the screen a second
    draw(velocity.write); velocity.swap();
  }

  function render(now) {
    const p = use(P.display);
    gl.uniform1i(p.u('uVelocity'), bind(0, fluid ? velocity.read.tex : still));
    gl.uniform1i(p.u('uText'), bind(1, textTex));
    gl.uniform1i(p.u('uTrail'), bind(2, fluid ? trail.read.tex : still));
    gl.uniform2f(p.u('uTrailTexel'), 1 / trW, 1 / trH);
    gl.uniform2f(p.u('uRes'), W, H);
    gl.uniform2f(p.u('uSimTexel'), 1 / simW, 1 / simW);
    gl.uniform1f(p.u('uTime'), reduced ? 30 : (now - born) / 1000);
    gl.uniform1f(p.u('uReveal'), reveal);
    gl.uniform1f(p.u('uScroll'), scroll);
    gl.uniform1f(p.u('uDpr'), dpr);
    draw(null);
  }

  const ease = (x) => 1 - Math.pow(1 - x, 3);

  /* every few seconds an unseen hand drags through the name and tears it, cursor or not */
  let sweep = null, nextSweep = 0;
  function ghost(now) {
    if (reveal < 1 || scroll > 0.5) return;
    if (!nextSweep) nextSweep = now + 600;
    if (!sweep && now >= nextSweep) {
      const hb = hero.getBoundingClientRect(), b = h1.getBoundingClientRect();
      const x0 = (b.left - hb.left) / hb.width, w = b.width / hb.width;
      const y0 = 1 - (b.top - hb.top) / hb.height, h = b.height / hb.height;
      const len = w * (0.2 + Math.random() * 0.35);
      const dir = Math.random() < 0.5 ? 1 : -1;
      const sx = x0 + Math.random() * (w - len) + (dir < 0 ? len : 0);
      sweep = { at: now, dur: 650 + Math.random() * 500, sx, ex: sx + dir * len,
        y: y0 - h * (0.25 + Math.random() * 0.5), amp: h * (0.15 + Math.random() * 0.3),
        waves: 1 + Math.random() * 2, prev: null };
      nextSweep = now + sweep.dur + 1200 + Math.random() * 2600;
    }
    if (!sweep) return;
    const k = Math.min(1, (now - sweep.at) / sweep.dur);
    const at = (u) => [sweep.sx + (sweep.ex - sweep.sx) * u, sweep.y + Math.sin(u * Math.PI * sweep.waves) * sweep.amp];
    const [x, y] = at(k);
    if (sweep.prev) {
      const [px, py] = sweep.prev;
      const n = Math.min(24, Math.max(1, Math.ceil(Math.hypot(x - px, (y - py) * cssH / cssW) / 0.005)));
      for (let i = 1; i <= n; i++) {
        splats.push({ x: px + (x - px) * i / n, y: py + (y - py) * i / n,
          vx: (x - px) * 3 / n, vy: (y - py) * 3 / n, paint: 0, tear: 0.45, wide: 0.9 });
      }
    }
    sweep.prev = [x, y];
    if (k >= 1) sweep = null;
  }
  function frame(now) {
    raf = 0;
    if (!alive || lost || !visible) return;
    const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016);
    last = now;
    if (revealAt === null) revealAt = now;
    reveal = ease(Math.min(1, Math.max(0, (now - revealAt - 150) / 2000)));
    const box = hero.getBoundingClientRect();
    scroll = Math.min(1, Math.max(0, -box.top / (box.height * 0.8)));

    if (fluid) {
      ghost(now);
      splats.splice(0).forEach((s) => { splat(s.x, s.y, s.vx, s.vy); paintTrail(s.x, s.y, s.paint, s.tear ?? s.paint, s.wide || 1); });
      step(dt);
    }
    render(now);
    raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf && alive && visible && !lost && !reduced) raf = requestAnimationFrame(frame); };

  /* the pointer draws a continuous stroke: dots every few pixels, each one also nudging the fluid */
  const onMove = (e) => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height;
    const inside = y >= 0 && y <= 1 && x >= 0 && x <= 1;
    if (ptr.has && inside) {
      const dx = x - ptr.x, dy = (y - ptr.y) * (r.height / r.width);
      const dist = Math.hypot(dx, dy);
      const n = Math.min(24, Math.max(1, Math.ceil(dist / 0.006)));
      const cap = Math.min(1, 0.05 / (dist || 1));
      for (let i = 1; i <= n; i++) {
        splats.push({
          x: ptr.x + (x - ptr.x) * (i / n), y: ptr.y + (y - ptr.y) * (i / n),
          vx: dx * 6 * cap / n, vy: dy * 6 * cap / n, paint: 0.12, tear: 0.4, wide: 0.7,
        });
      }
    }
    ptr.x = x; ptr.y = y; ptr.has = inside;
  };
  const onLeave = () => { ptr.has = false; };
  if (fluid) {
    addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
  }

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!visible) return;
    last = 0;
    if (reduced) render(0); else wake();
  });

  let timer = 0, lastW = 0;
  const ro = new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const w = hero.clientWidth;
      if (!alive || lost || w === lastW) return;
      lastW = w;
      size();
      if (reduced) render(0);
    }, 120);
  });

  const fail = () => { hero.classList.remove('is-grain'); canvas.remove(); h1.style.fontSize = ''; fitWord(hero); };
  const onLost = (e) => { e.preventDefault(); lost = true; cancelAnimationFrame(raf); raf = 0; fail(); };
  canvas.addEventListener('webglcontextlost', onLost);

  /* first paint at once, so the hero is never blank; the letters again once the font has loaded */
  size();
  lastW = hero.clientWidth;
  render(performance.now());
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    if (!alive || lost) return;
    size();
    if (reduced) render(0);
    io.observe(hero);
    ro.observe(hero);
    wake();
  });

  return {
    /* the name scatters and settles again (the logo on the home page does this) */
    replay() { if (reduced) return; revealAt = null; reveal = 0; wake(); },
    stop() {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      clearTimeout(timer);
      removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('webglcontextlost', onLost);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      fail();
    },
  };
}
