/* The footer name, white on black, torn the same way as the hero's name: wherever the cursor passes
   (and now and then an unseen hand) the letters are scraped away like dry paint, with frayed,
   streaky, speckled edges, and they grow back over a few seconds. When the footer comes into view
   the name gathers out of the grain. The real text stays underneath, transparent, for layout. */

const VERT = `#version 300 es
precision highp float;
in vec2 aPos;
out vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 o;
`;

/* add a soft round dab of tear to the trail (radius in css px) */
const DAB = HEAD + `
uniform sampler2D uTarget;
uniform vec2 uPoint, uSize;
uniform float uRadius, uValue;
void main() {
  vec2 p = (vUv - uPoint) * uSize;
  o = vec4(texture(uTarget, vUv).x + exp(-dot(p, p) / (uRadius * uRadius)) * uValue, 0.0, 0.0, 1.0);
}`;

/* the trail fades, so the letters heal */
const FADE = HEAD + `
uniform sampler2D uTarget;
uniform float uKeep;
void main() { o = vec4(clamp(texture(uTarget, vUv).x * uKeep, 0.0, 1.0), 0.0, 0.0, 1.0); }`;

const DISPLAY = HEAD + `
uniform sampler2D uText, uTrail;
uniform vec2 uRes;
uniform float uTime, uReveal, uDpr, uScale;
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
void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = frag / uRes;
  float frame = mod(floor(uTime * 24.0), 97.0);
  float g1 = hash(frag + frame * vec2(97.13, 61.71));
  float g2 = hash(frag + frame * vec2(37.7, 83.1) + vec2(311.7, 127.3));
  float g3 = hash(frag + frame * vec2(53.3, 19.9) + vec2(71.1, 413.9));

  float tear = min(1.0, texture(uTrail, uv).x);
  float loose = 1.0 - uReveal;
  vec2 jit = (vec2(g1, g3) - 0.5) * (2.6 * uDpr + 50.0 * loose) / uRes;
  vec2 drag = vec2((noise(vec2(uv.y * 8.0, uTime * 1.3)) - 0.5) * 0.04, 0.0) * loose;
  float a = texture(uText, uv - drag + jit).a;

  /* the same dry-brush scrape as the hero: sideways streaks broken up at two sizes, frayed by grain */
  vec2 sp2 = frag / uScale;
  float streak = noise(sp2 * vec2(9.0, 38.0)) * 0.55 + noise(sp2 * vec2(26.0, 90.0)) * 0.3 + noise(sp2 * 70.0) * 0.15;
  float scrape = smoothstep(0.2, 0.8, streak) * 0.85 + g3 * 0.15;
  float gap = step(scrape, tear * 1.05 - 0.38);
  float keep = (1.0 - gap) * step(loose * 1.05, g2 * 0.97 + 0.03);
  float ink = step(0.5, a) * keep;
  o = vec4(vec3(0.97 - g1 * 0.06) * ink, ink);
}`;

const NOOP = () => {};

export function mountTear(word, { reduced = false } = {}) {
  const canvas = document.createElement('canvas');
  canvas.className = 'footer__tear';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, depth: false, stencil: false });
  if (!gl) return NOOP;
  const floats = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  const live = floats && !reduced;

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
  try { P = { display: build(DISPLAY), dab: build(DAB), fade: build(FADE) }; } catch { return NOOP; }

  word.append(canvas);
  word.classList.add('is-tear');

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
  const free = (t) => { if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); } };

  const empty = texture(1, 1, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
  const textTex = texture(2, 2, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);

  let W = 2, H = 2, cssW = 1, cssH = 1, dpr = 1, pad = 0, em = 100;
  let a = null, b = null;
  let alive = true, visible = false, raf = 0, lost = false, last = 0, revealAt = null, reveal = reduced ? 1 : 0;
  const born = performance.now();
  const dabs = [];
  const ptr = { has: false, x: 0, y: 0 };

  const draw = (to) => {
    if (to) { gl.viewport(0, 0, to.w, to.h); gl.bindFramebuffer(gl.FRAMEBUFFER, to.fbo); }
    else { gl.viewport(0, 0, W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const bind = (unit, tex) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); return unit; };

  /* draw the word's letters, white, exactly where the page lays them out */
  function paint() {
    const box = canvas.getBoundingClientRect();
    const cs = getComputedStyle(word);
    const paper = document.createElement('canvas');
    paper.width = W; paper.height = H;
    const g = paper.getContext('2d');
    g.fillStyle = '#fff';
    g.font = `${cs.fontStyle} ${cs.fontWeight} ${parseFloat(cs.fontSize) * dpr}px ${cs.fontFamily}`;
    g.textBaseline = 'alphabetic';
    const ascent = g.measureText('G').fontBoundingBoxAscent || parseFloat(cs.fontSize) * dpr * 0.8;
    const upper = cs.textTransform === 'uppercase';
    const range = document.createRange();
    const walker = document.createTreeWalker(word, NodeFilter.SHOW_TEXT);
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

  /* size the name so it runs edge to edge across the footer, like the hero's */
  function fit() {
    const text = word.firstChild;
    if (!text || text.nodeType !== 3) return;
    word.style.fontSize = '100px';
    const range = document.createRange();
    range.setStart(text, 0); range.setEnd(text, text.length);
    const wide = range.getBoundingClientRect().width;
    if (wide) word.style.fontSize = `${(100 * word.clientWidth) / wide}px`;
  }

  function size() {
    fit();
    em = parseFloat(getComputedStyle(word).fontSize) || 100;
    pad = Math.round(em * 0.25);   // room for the letters' tops and tails outside the tight line box
    Object.assign(canvas.style, { left: `${-pad}px`, top: `${-pad}px`,
      width: `${word.offsetWidth + pad * 2}px`, height: `${word.offsetHeight + pad * 2}px` });
    const box = canvas.getBoundingClientRect();
    cssW = Math.max(1, box.width); cssH = Math.max(1, box.height);
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = Math.round(cssW * dpr); H = Math.round(cssH * dpr);
    canvas.width = W; canvas.height = H;
    if (live) {
      free(a); free(b);
      a = target(Math.ceil(cssW / 3), Math.ceil(cssH / 3));
      b = target(a.w, a.h);
    }
    paint();
  }

  function dab(x, y, value) {
    gl.useProgram(P.dab.prog);
    gl.uniform1i(P.dab.u('uTarget'), bind(0, a.tex));
    gl.uniform2f(P.dab.u('uPoint'), x, y);
    gl.uniform2f(P.dab.u('uSize'), cssW, cssH);
    gl.uniform1f(P.dab.u('uRadius'), em * 0.11);
    gl.uniform1f(P.dab.u('uValue'), value);
    draw(b); [a, b] = [b, a];
  }
  function fade(dt) {
    gl.useProgram(P.fade.prog);
    gl.uniform1i(P.fade.u('uTarget'), bind(0, a.tex));
    gl.uniform1f(P.fade.u('uKeep'), 1 / (1 + 0.35 * dt));
    draw(b); [a, b] = [b, a];
  }

  function render(now) {
    gl.useProgram(P.display.prog);
    const u = P.display.u;
    gl.uniform1i(u('uText'), bind(1, textTex));
    gl.uniform1i(u('uTrail'), bind(2, live ? a.tex : empty));
    gl.uniform2f(u('uRes'), W, H);
    gl.uniform1f(u('uTime'), reduced ? 30 : (now - born) / 1000);
    gl.uniform1f(u('uReveal'), reveal);
    gl.uniform1f(u('uDpr'), dpr);
    gl.uniform1f(u('uScale'), innerHeight * dpr);
    gl.clearColor(0, 0, 0, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clear(gl.COLOR_BUFFER_BIT);
    draw(null);
  }

  /* a stroke from one point to the next (0–1, bottom left origin), dots a few pixels apart */
  function stroke(x0, y0, x1, y1, value) {
    const dist = Math.hypot((x1 - x0) * cssW, (y1 - y0) * cssH);
    const n = Math.min(40, Math.max(1, Math.ceil(dist / (em * 0.053))));
    for (let i = 1; i <= n; i++) dabs.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, value]);
  }

  /* every few seconds an unseen hand drags through the name and tears it, cursor or not */
  let sweep = null, nextSweep = 0;
  function ghost(now) {
    if (reveal < 1) return;
    if (!nextSweep) nextSweep = now + 600;
    if (!sweep && now >= nextSweep) {
      const x0 = pad / cssW, w = 1 - 2 * x0, y0 = 1 - pad / cssH, h = 1 - 2 * pad / cssH;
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
    const x = sweep.sx + (sweep.ex - sweep.sx) * k, y = sweep.y + Math.sin(k * Math.PI * sweep.waves) * sweep.amp;
    if (sweep.prev) stroke(sweep.prev[0], sweep.prev[1], x, y, 0.45);
    sweep.prev = [x, y];
    if (k >= 1) sweep = null;
  }

  const ease = (x) => 1 - Math.pow(1 - x, 3);
  function frame(now) {
    raf = 0;
    if (!alive || lost || !visible) return;
    const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016);
    last = now;
    if (revealAt === null) revealAt = now;
    reveal = ease(Math.min(1, Math.max(0, (now - revealAt - 150) / 2000)));
    if (live) {
      ghost(now);
      dabs.splice(0).forEach(([x, y, v]) => dab(x, y, v));
      fade(dt);
    }
    render(now);
    raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf && alive && visible && !lost && !reduced) raf = requestAnimationFrame(frame); };

  const onMove = (e) => {
    if (!visible) return;
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height;
    const inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
    if (ptr.has && inside) stroke(ptr.x, ptr.y, x, y, 0.4);
    ptr.x = x; ptr.y = y; ptr.has = inside;
  };
  const onLeave = () => { ptr.has = false; };
  if (live) {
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
      const w = word.clientWidth;
      if (!alive || lost || w === lastW) return;
      lastW = w;
      size();
      render(performance.now());
    }, 120);
  });

  const fail = () => { word.classList.remove('is-tear'); word.style.fontSize = ''; canvas.remove(); };
  const onLost = (e) => { e.preventDefault(); lost = true; cancelAnimationFrame(raf); raf = 0; fail(); };
  canvas.addEventListener('webglcontextlost', onLost);

  size();
  lastW = word.clientWidth;
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    if (!alive || lost) return;
    size();
    if (reduced) render(0);
    io.observe(word);
    ro.observe(word);
  });

  return () => {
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
  };
}
