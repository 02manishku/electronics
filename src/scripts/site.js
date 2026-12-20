import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { mountTear } from './tear.js';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(hover: none)').matches;
const EASE = 'expo.out';
let lenis = null;
let ctx = null;
let tick = null;
let endLights = null;
const cleanups = [];

/* The first screen: the room is dark and its lights come on one by one, far to near, until the
   whole photograph is lit, and it stays lit. A canvas of darkness lies over the photograph; each
   lamp punches a soft hole in it at its own place, then the darkness clears. The page can be
   scrolled all the while. Returns a function that ends it at once. */
const LAMPS = [
  // x, y: the lamp in the photograph (0 to 1); r: its size; px, py: where its pool of light falls, in r
  { x: 0.418, y: 0.460, r: 0.050, px: 1.55, py: 1.5 },
  { x: 0.478, y: 0.407, r: 0.060, px: 1.55, py: 1.7 },
  { x: 0.545, y: 0.343, r: 0.075, px: 1.45, py: 1.6 },
  { x: 0.621, y: 0.268, r: 0.090, px: 1.55, py: 1.3 },
  { x: 0.722, y: 0.177, r: 0.110, px: 1.2, py: 1.3 },
  { x: 0.850, y: 0.063, r: 0.130, px: 0.6, py: 1.4 },
  { x: 0.864, y: 0.480, r: 0.085, px: 0, py: 1.1 },
  { x: 0.930, y: 0.470, r: 0.085, px: 0, py: 1.1 },
];

function lightsOn(hero) {
  const img = hero.querySelector('.hero__pic');
  const veil = document.createElement('canvas');
  veil.className = 'hero__veil';
  veil.setAttribute('aria-hidden', 'true');
  img.after(veil);
  const g = veil.getContext('2d');
  const state = LAMPS.map(() => ({ on: 0, flare: 0 }));
  const flood = { v: 0 };
  let cw = 1, ch = 1, dw = 1, dh = 1, ox = 0, oy = 0;

  const fit = () => {
    const box = hero.getBoundingClientRect();
    cw = veil.width = Math.max(2, Math.round(box.width / 2));
    ch = veil.height = Math.max(2, Math.round(box.height / 2));
    const iw = img.naturalWidth || 1672;
    const ih = img.naturalHeight || 941;
    const scale = Math.max(cw / iw, ch / ih);   // the photograph is object-fit: cover at 60% 40%
    dw = iw * scale; dh = ih * scale;
    ox = (cw - dw) * 0.6; oy = (ch - dh) * 0.4;
  };

  const spot = (x, y, radius, inner, mid) => {
    if (radius <= 0.5) return;
    const grad = g.createRadialGradient(x, y, 0, x, y, radius);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.5, mid);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, radius, 0, Math.PI * 2);
    g.fill();
  };

  const draw = () => {
    veil.style.transform = img.style.transform;   // the photograph drifts as the page scrolls
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#070707';
    g.fillRect(0, 0, cw, ch);
    g.globalCompositeOperation = 'destination-out';
    LAMPS.forEach((lamp, i) => {
      const on = state[i].on;
      if (on <= 0) return;
      const x = ox + lamp.x * dw;
      const y = oy + lamp.y * dh;
      const r = lamp.r * dw;
      spot(x, y, r * 1.15 * on, 'rgba(0,0,0,1)', 'rgba(0,0,0,.75)');
      spot(x + lamp.px * r, y + lamp.py * r, r * 2.6 * on, `rgba(0,0,0,${0.95 * on})`, `rgba(0,0,0,${0.5 * on})`);
    });
    if (flood.v > 0) spot(ox + 0.72 * dw, oy + 0.34 * dh, flood.v * Math.hypot(cw, ch) * 1.7, 'rgba(0,0,0,1)', 'rgba(0,0,0,.9)');
    g.globalCompositeOperation = 'lighter';
    LAMPS.forEach((lamp, i) => {
      const f = state[i].flare;
      if (f <= 0) return;
      spot(ox + lamp.x * dw, oy + lamp.y * dh, lamp.r * dw * 1.5, `rgba(255,198,140,${0.6 * f})`, `rgba(255,170,100,${0.18 * f})`);
    });
  };

  const onResize = () => { fit(); draw(); };
  const tl = gsap.timeline({ paused: true, onUpdate: draw, onComplete: () => end() });
  let wait = 0;
  const go = () => { clearTimeout(wait); fit(); tl.play(); };
  const end = () => {
    clearTimeout(wait);
    img.removeEventListener('load', go);
    removeEventListener('resize', onResize);
    tl.kill();
    veil.remove();
  };
  LAMPS.forEach((lamp, i) => {
    const t = 0.35 + i * 0.17;
    tl.to(state[i], { flare: 1, duration: 0.05, ease: 'none' }, t)
      .to(state[i], { flare: 0.2, duration: 0.05, ease: 'none' }, t + 0.05)
      .to(state[i], { flare: 1, duration: 0.06, ease: 'none' }, t + 0.1)
      .to(state[i], { flare: 0, duration: 1, ease: 'power2.out' }, t + 0.16)
      .to(state[i], { on: 1, duration: 0.9, ease: 'power2.out' }, t + 0.02);
  });
  tl.to(flood, { v: 1, duration: 1.4, ease: 'power2.inOut' }, 0.35 + LAMPS.length * 0.17);

  fit();
  draw();
  addEventListener('resize', onResize);
  if (img.complete && img.naturalWidth) go();
  else { img.addEventListener('load', go, { once: true }); wait = setTimeout(go, 4000); }
  return end;
}

/* The words of the first screen: the headline rises word by word while the lights come on. */
function entrance(hero, words, replay = true) {
  const tl = gsap.timeline({ defaults: { ease: EASE } })
    .fromTo(words, { yPercent: 112 }, { yPercent: 0, duration: 1.3, stagger: 0.09 }, 0.25)
    .fromTo('.nav > *', { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.06, clearProps: 'transform' }, 0.5);
  // on arrival the stylesheet brings the text in, so it never waits for this script
  if (replay) tl.fromTo(hero.querySelectorAll('.hero__foot > *'), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.1 }, 0.75);
  return tl;
}

/* Run once, when the element is within a screen of view (and the page itself has loaded). */
function near(target, run) {
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    if (document.readyState === 'complete') run();
    else addEventListener('load', run, { once: true });
  }, { rootMargin: '100% 0px' });
  io.observe(target);
  cleanups.push(() => io.disconnect());
}

/* Wrap each word of a heading in a mask, so it can rise into place. */
function splitWords(el) {
  if (!el.dataset.split) {
    // headings may carry a label; other elements keep their words readable instead
    const heading = /^H[1-6]$/.test(el.tagName);
    if (heading) el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(' '); return; }
            const mask = document.createElement('span');
            mask.className = 'w';
            if (heading) mask.setAttribute('aria-hidden', 'true');
            const inner = document.createElement('span');
            inner.textContent = part;
            mask.append(inner);
            frag.append(mask);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') walk(child);
      });
    };
    walk(el);
    el.dataset.split = '1';
  }
  return el.querySelectorAll('.w > span');
}

function nav() {
  const bar = document.querySelector('[data-nav][data-over]');
  if (!bar) return;
  const set = () => bar.classList.toggle('nav--over', scrollY < innerHeight - 60);
  addEventListener('scroll', set, { passive: true });
  addEventListener('resize', set);
  cleanups.push(() => { removeEventListener('scroll', set); removeEventListener('resize', set); });
  set();

  // on the home page the logo goes back to the top and switches the lights on again
  const logo = document.querySelector('.nav__logo');
  const hero = document.querySelector('.hero');
  if (logo && hero && !reduced) {
    let play = null;
    logo.addEventListener('click', (e) => {
      e.preventDefault();
      if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
      scrollTo(0, 0);
      if (play) play.kill();
      if (endLights) endLights();
      endLights = lightsOn(hero);
      play = entrance(hero, splitWords(hero.querySelector('h1')));
    });
  }
}

/* The big tile in a series shows the product whose row sits at the middle of the screen as the
   page scrolls (on a phone: the middle of what shows under the pinned tile). A mouse over a row,
   or keyboard focus on it, shows that one at once. */
function stageSwap() {
  const stage = document.querySelector('[data-stage]');
  const img = stage && stage.querySelector('img');
  const rows = [...document.querySelectorAll('[data-stage-src]')];
  if (!img || !rows.length) return;
  const list = rows[0].closest('.rows');
  let active = null;

  const show = (row) => {
    if (row === active) return;
    active = row;
    rows.forEach((r) => r.classList.toggle('is-active', r === row));
    list.classList.add('has-active');
    const next = row.dataset.stageSrc;
    if (img.getAttribute('src') === next) return;
    const swap = () => { img.srcset = row.dataset.stageSrcset || ''; img.src = next; img.alt = row.dataset.stageAlt || ''; };
    gsap.killTweensOf(img);
    if (reduced) { swap(); gsap.set(img, { opacity: 1, scale: 1 }); return; }
    // the new picture goes in at once and settles; no step can leave the tile empty
    swap();
    gsap.fromTo(img, { opacity: 0, scale: 0.965 }, { opacity: 1, scale: 1, duration: 0.55, ease: EASE });
  };

  rows.forEach((row) => {
    row.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(row); });
    row.addEventListener('focusin', () => show(row));
  });
  near(stage, () => rows.forEach((row) => {   // every picture ready, so a swap never waits on the network
    const warm = new Image();
    warm.sizes = img.sizes;
    warm.srcset = row.dataset.stageSrcset || '';
    warm.src = row.dataset.stageSrc;
  }));

  let queued = false;
  const pick = () => {
    queued = false;
    const box = list.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) return;
    const tile = stage.getBoundingClientRect();
    const stacked = tile.width > innerWidth * 0.8;
    const focus = stacked ? (Math.max(tile.bottom, 0) + innerHeight) / 2 : innerHeight / 2;
    let best = rows[0];
    let gap = Infinity;
    rows.forEach((row) => {
      const r = row.getBoundingClientRect();
      const d = Math.abs((r.top + r.bottom) / 2 - focus);
      if (d < gap) { gap = d; best = row; }
    });
    show(best);
  };
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(pick); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  cleanups.push(() => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); });
  pick();
}

/* Category chips filter the tiles in their section. */
function chips() {
  document.querySelectorAll('[data-chips]').forEach((group) => {
    const all = [...group.querySelectorAll('[data-filter]')];
    const tiles = [...document.querySelectorAll(group.dataset.chips + ' .tiles [data-cat]')];
    const apply = (cat, animate) => {
      all.forEach((c) => {
        const on = c.dataset.filter === cat;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', String(on));
        if (on) {   // on a phone the row scrolls sideways: bring the chosen one into it
          const row = group.getBoundingClientRect();
          const chip = c.getBoundingClientRect();
          group.scrollTo({ left: group.scrollLeft + chip.left - row.left - (row.width - chip.width) / 2, behavior: animate && !reduced ? 'smooth' : 'auto' });
        }
      });
      const show = tiles.filter((t) => cat === 'All' || t.dataset.cat === cat);
      tiles.forEach((t) => { t.hidden = !show.includes(t); });
      if (animate && !reduced) {
        gsap.fromTo(show, { opacity: 0, y: 26 }, { opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: EASE, stagger: 0.05, overwrite: true });
        ScrollTrigger.refresh();
      }
    };
    all.forEach((c) => c.addEventListener('click', () => apply(c.dataset.filter, true)));
    const want = decodeURIComponent(location.hash.slice(1));
    if (all.some((c) => c.dataset.filter === want)) apply(want, false);
  });
}

function motion() {
  if (reduced) { document.documentElement.classList.add('is-in'); return; }

  lenis = new Lenis({ lerp: 0.11 });
  lenis.on('scroll', ScrollTrigger.update);
  tick = (t) => lenis.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  ctx = gsap.context(() => {
    const hero = document.querySelector('.hero');
    if (hero) {
      // on a very slow start the stylesheet has already shown the lit room; leave it lit
      if (!document.documentElement.classList.contains('is-in')) endLights = lightsOn(hero);
      entrance(hero, splitWords(hero.querySelector('h1')), false);
      gsap.to(hero.querySelector('.hero__pic'), { yPercent: 14, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to(hero.querySelector('.hero__row'), { yPercent: -12, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    }

    /* Lakzen lighting: the film runs behind it, its words rise */
    const room = document.querySelector('[data-lights]');
    if (room) {
      const title = room.querySelector('h2');
      gsap.timeline({ scrollTrigger: { trigger: title, start: 'top 85%' }, defaults: { ease: EASE } })
        .from(splitWords(title), { yPercent: 112, duration: 1.25, stagger: 0.09 }, 0)
        .from(room.querySelectorAll('.lights__foot > *'), { y: 26, opacity: 0, duration: 1, stagger: 0.1 }, 0.3);
    }

    /* inner pages: the title rises on load */
    document.querySelectorAll('.page > .giant, .pdp .giant').forEach((el) => {
      gsap.from(splitWords(el), { yPercent: 112, duration: 1.2, ease: EASE, stagger: 0.07, delay: 0.1 });
    });

    /* headings further down rise as they come on screen */
    document.querySelectorAll('main .giant, main .mid').forEach((el) => {
      if (el.closest('.hero') || el.matches('.page > .giant, .pdp .giant')) return;
      gsap.from(splitWords(el), { yPercent: 112, duration: 1.15, ease: EASE, stagger: 0.06, scrollTrigger: { trigger: el, start: 'top 90%' } });
    });

    /* text and rows fade up in small groups */
    const rise = '.series__copy p, .row, .series .btn, .chips, .price, .prices .note, .visit__grid > div, .visit__actions > *, .band__text p, .band__text .btn, .page__intro, .crumbs, .spec-table div, .pdp__price, .pdp__actions > *, .pdp__note, .range__lead';
    gsap.set(rise, { opacity: 0, y: 26 });
    ScrollTrigger.batch(rise, {
      start: 'top 92%',
      once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.95, ease: EASE, stagger: 0.07, overwrite: true }),
    });

    /* product tiles wipe up from their foot */
    gsap.set('.tile', { clipPath: 'inset(100% 0% 0% 0%)', y: 40 });
    ScrollTrigger.batch('.tile', {
      start: 'top 94%',
      once: true,
      onEnter: (els) => {
        // tiles a filter has hidden take no turn, or the ones on show would wait behind them
        gsap.set(els.filter((t) => t.hidden), { clipPath: 'inset(0% 0% 0% 0%)', y: 0 });
        gsap.to(els.filter((t) => !t.hidden), { clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration: 1.2, ease: EASE, stagger: 0.09, overwrite: true });
      },
    });

    /* the big product tile opens like a shutter and its picture settles */
    document.querySelectorAll('.stage').forEach((el) => {
      const img = el.querySelector('img');
      gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 88%' }, defaults: { ease: EASE } })
        .fromTo(el, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4 }, 0)
        .fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.8, clearProps: 'transform' }, 0)
        .set(el, { clearProps: 'clipPath' });
    });

    /* photographs drift a little slower than the page */
    if (!touch) document.querySelectorAll('.band > img').forEach((el) => {
      gsap.fromTo(el, { yPercent: -9, scale: 1.2 }, { yPercent: 9, scale: 1.2, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    /* the list of everything sold slides sideways with the scroll */
    document.querySelectorAll('.range__line').forEach((line, i) => {
      gsap.fromTo(line, { xPercent: i % 2 ? -22 : 0 }, { xPercent: i % 2 ? 0 : -22, ease: 'none', scrollTrigger: { trigger: line.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    });

    /* the footer comes up from under the page: its lines rise, the name arrives letter by letter */
    const word = document.querySelector('[data-letters]');
    if (word) {
      const beads = tears();
      if (!beads && !word.dataset.split) {
        const text = word.textContent;
        word.textContent = '';
        [...text].forEach((ch) => {
          if (ch === ' ') { word.append(' '); return; }
          const mask = document.createElement('span');
          mask.className = 'c';
          const inner = document.createElement('span');
          inner.textContent = ch;
          mask.append(inner);
          word.append(mask);
        });
        word.dataset.split = '1';
      }
      const tl = gsap.timeline({ scrollTrigger: { trigger: 'main', start: 'bottom 80%' }, defaults: { ease: EASE } })
        .from('.footer__say', { y: 40, opacity: 0, duration: 1.1 }, 0)
        .from('.footer__cta > *', { y: 26, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.1)
        .from('.footer__cols > div', { y: 26, opacity: 0, duration: 0.9, stagger: 0.07 }, 0.2);
      /* with WebGL the name gathers out of the grain by itself */
      if (!beads) tl.from('.footer__word .c > span', { yPercent: 118, duration: 1.3, stagger: 0.035 }, 0.25);
      tl.from('.footer__legal', { opacity: 0, duration: 0.8 }, 0.8);
    }
  });

  document.documentElement.classList.add('is-in');
}

/* Phone menu: a full sheet that opens under the bar. */
function menu() {
  const btn = document.querySelector('[data-menu-toggle]');
  const sheet = document.querySelector('[data-menu]');
  if (!btn || !sheet) return;
  const root = document.documentElement;
  const set = (open) => {
    root.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Close' : 'Menu';
    sheet.setAttribute('aria-hidden', String(!open));
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  set(false);
  btn.addEventListener('click', () => set(!root.classList.contains('menu-open')));
  sheet.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => set(false)));
  const esc = (e) => { if (e.key === 'Escape') set(false); };
  addEventListener('keydown', esc);
  cleanups.push(() => { removeEventListener('keydown', esc); root.classList.remove('menu-open'); });
}

/* Product search, on the right of the bar. Every word typed has to match the product's name, brand,
   type or specs; a slip of one letter in a longer word still finds it. Enter opens the highlighted
   product, or the Products page filtered to the search. */
const plain = (s) => s.toLowerCase().replace(/(\d)\s+(w|watts?|inch|amp|m|v)\b/g, '$1$2').replace(/(\d)watts?\b/g, '$1w').replace(/[^a-z0-9.+]+/g, ' ').trim();
const ALIKE = { geyser: 'heater', geysers: 'heater', heaters: 'heater', lights: 'light', fans: 'fan', wires: 'wire', panels: 'panel', strips: 'strip', spotlight: 'spot', cylinder: 'cylinder', floodlight: 'flood', floodlights: 'flood', strikers: 'striker', stricker: 'striker' };
const oneOff = (a, b) => {   // same word but for one wrong, missing, extra or swapped letter
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i += 1;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i)
    || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
};
function matcher(items) {
  const index = items.map((it) => ({ it, name: plain(it.name).split(' '), rest: plain(it.find || '').split(' ') }));
  return (query) => {
    const words = plain(query).split(' ').filter(Boolean).map((w) => ALIKE[w] || w);
    if (!words.length) return [];
    const word = (w, list) => {
      if (list.includes(w)) return 4;
      if (list.some((x) => x.startsWith(w))) return 3;
      if (w.length > 2 && !/^\d/.test(w) && list.some((x) => x.includes(w))) return 2;
      return w.length > 3 && !/^\d/.test(w) && list.some((x) => oneOff(w, x)) ? 1 : 0;
    };
    return index.map((e) => {
      let score = 0;
      for (const w of words) {
        const s = Math.max(word(w, e.name) * 3, word(w, e.rest));
        if (!s) return null;
        score += s;
      }
      return { it: e.it, score };
    }).filter(Boolean).sort((a, b) => b.score - a.score).map((r) => r.it);
  };
}
function search() {
  const form = document.querySelector('[data-find]');
  const data = document.getElementById('catalog');
  if (!form || !data) return;
  const items = JSON.parse(data.textContent).items;
  const find = matcher(items);
  const root = document.documentElement;
  const input = form.querySelector('[data-find-input]');
  const panel = form.querySelector('[data-find-panel]');
  const list = form.querySelector('[data-find-list]');
  const note = form.querySelector('[data-find-note]');
  const toggle = document.querySelector('[data-find-toggle]');
  const inr = (n) => '₹' + n.toLocaleString('en-IN');
  let at = -1;
  const el = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; };

  const show = (open) => { panel.hidden = !open; input.setAttribute('aria-expanded', String(open)); if (!open) { at = -1; input.removeAttribute('aria-activedescendant'); } };
  const mark = (i) => {
    const rows = [...list.children];
    at = rows.length ? (i + rows.length) % rows.length : -1;
    rows.forEach((r, k) => r.setAttribute('aria-selected', String(k === at)));
    if (at >= 0) { input.setAttribute('aria-activedescendant', rows[at].id); rows[at].scrollIntoView({ block: 'nearest' }); }
  };
  const draw = () => {
    const q = input.value.trim();
    list.textContent = '';
    at = -1;
    input.removeAttribute('aria-activedescendant');
    if (!q) { show(false); return; }
    const hits = find(q);
    note.textContent = hits.length ? `${hits.length} product${hits.length === 1 ? '' : 's'}` : `Nothing found for “${q}”. Try a brand, a wattage or a type of light.`;
    hits.forEach((it, i) => {
      const li = el('li'); li.id = `find-${i}`; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', 'false');
      const a = el('a', 'find__hit'); a.href = new URL(it.url).pathname; a.tabIndex = -1;
      const img = el('img'); img.loading = i < 8 ? 'eager' : 'lazy'; img.src = it.thumb; img.alt = ''; img.width = 56; img.height = 56;
      const price = el('span', 'find__price');
      price.append(el('b', '', it.price ? inr(it.price) : 'Ask'));
      if (it.price && it.mrp > it.price) price.append(el('s', '', inr(it.mrp)), el('em', '', `${Math.round((1 - it.price / it.mrp) * 100)}% off`));
      a.append(img, el('span', 'find__name', it.name), price);
      li.append(a); list.append(li);
    });
    show(true);
    panel.scrollTop = 0;
    panel.style.touchAction = panel.scrollHeight > panel.clientHeight ? '' : 'none';
  };
  const phone = (open) => {
    root.classList.toggle('find-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (open) input.focus(); else show(false);
  };

  // the wheel over the results moves the results, never the page behind them
  panel.addEventListener('wheel', (e) => { if (panel.scrollHeight <= panel.clientHeight) e.preventDefault(); }, { passive: false });
  input.addEventListener('input', draw);
  input.addEventListener('focus', () => { if (input.value.trim()) draw(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && !panel.hidden) { e.preventDefault(); mark(at + 1); }
    if (e.key === 'ArrowUp' && !panel.hidden) { e.preventDefault(); mark(at < 0 ? -1 : at - 1); }
    if (e.key === 'Escape') { if (panel.hidden) input.value = ''; show(false); if (root.classList.contains('find-open')) { phone(false); toggle.focus(); } }
  });
  form.addEventListener('submit', (e) => {
    const row = at >= 0 && list.children[at];
    if (row) { e.preventDefault(); row.querySelector('a').click(); }
    else if (!input.value.trim()) e.preventDefault();
  });
  toggle.addEventListener('click', () => phone(!root.classList.contains('find-open')));
  const away = (e) => { if (!form.contains(e.target) && !toggle.contains(e.target)) { show(false); if (root.classList.contains('find-open')) phone(false); } };
  document.addEventListener('pointerdown', away);
  cleanups.push(() => { document.removeEventListener('pointerdown', away); root.classList.remove('find-open'); });

  // the Products page opened from a search shows only what matched
  const q = new URLSearchParams(location.search).get('q');
  const page = document.querySelector('#catalogue');
  if (q && page) {
    input.value = q;
    const keys = new Set(find(q).map((it) => it.slug));
    let n = 0;
    page.querySelectorAll('.tile').forEach((t) => {
      const slug = t.querySelector('[data-add]').dataset.add;
      const on = [...keys].some((k) => k === slug || k.startsWith(slug + '-') && !page.querySelector(`[data-add="${k}"]`));
      t.hidden = !on; if (on) n += 1;
    });
    page.querySelector('[data-filter="All"]')?.classList.remove('is-on');
    ScrollTrigger.refresh();   // the tiles left have moved up
    page.querySelector('.page__intro').textContent = n ? `${n} product${n === 1 ? '' : 's'} for “${q}”. Tap All to see everything.` : `Nothing found for “${q}”. Tap All to see every product, or ask us on WhatsApp.`;
  }
}

/* Links to a place on the page (Prices, Showroom, Back to top). The page goes straight to just short
   of the place and glides the last stretch, so a far section is as quick to reach as a near one.
   Coming from another page, it holds the place while the page finishes laying itself out. */
const placeOf = (el) => Math.max(0, Math.round(el.getBoundingClientRect().top + scrollY - (document.querySelector('[data-nav]')?.offsetHeight || 0)));
const jump = (y) => { if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y); };
function places() {
  const target = (hash) => { try { return hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null; } catch (e) { return null; } };

  const onClick = (e) => {
    const a = e.target.closest && e.target.closest('a[href*="#"]');
    if (!a || a.target || a.matches('.skip') || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const url = new URL(a.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname) return;
    const el = target(url.hash);
    const chip = !el && [...document.querySelectorAll('[data-filter]')].find((c) => c.dataset.filter === decodeURIComponent(url.hash.slice(1)));
    if (!el && !chip) return;
    e.preventDefault();   // in the capture phase, so the page router leaves it alone
    history.replaceState(history.state, '', url.hash);
    if (chip) { chip.click(); jump(0); return; }
    setTimeout(() => {   // after the phone menu, if the link was in it, has closed and freed the page
      const y = placeOf(el);
      if (!lenis) { scrollTo(0, y); return; }
      const far = y - scrollY;
      const run = innerHeight * 0.7;
      if (Math.abs(far) > run) jump(y - Math.sign(far) * run);
      lenis.scrollTo(y, { duration: 0.8, easing: (t) => 1 - (1 - t) ** 4, force: true, onComplete: () => { const now = placeOf(el); if (Math.abs(now - scrollY) > 2) jump(now); } });
    }, 0);
  };
  document.addEventListener('click', onClick, true);
  cleanups.push(() => document.removeEventListener('click', onClick, true));

  const el = target(location.hash);
  if (!el) return;
  const hold = () => { const y = placeOf(el); if (Math.abs(y - scrollY) > 2) jump(y); };
  const ro = new ResizeObserver(hold);
  const hands = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  const free = () => { ro.disconnect(); clearTimeout(timer); hands.forEach((n) => removeEventListener(n, free)); };
  const timer = setTimeout(free, 2500);
  hands.forEach((n) => addEventListener(n, free, { passive: true }));
  ro.observe(document.body);
  hold();
  cleanups.push(free);
}

/* The order list: products and quantities kept on the device, sent to the shop as one WhatsApp message. */
const STORE = 'garg-order';
function cart() {
  const data = document.getElementById('catalog');
  const panel = document.querySelector('[data-cart]');
  if (!data || !panel) return;
  const { phone, items } = JSON.parse(data.textContent);
  const bySlug = new Map(items.map((i) => [i.slug, i]));
  const root = document.documentElement;
  const list = panel.querySelector('[data-cart-items]');
  const empty = panel.querySelector('[data-cart-empty]');
  const foot = panel.querySelector('[data-cart-foot]');
  const total = panel.querySelector('[data-cart-total]');
  const send = panel.querySelector('[data-cart-send]');
  const nameInput = panel.querySelector('[data-cart-name]');
  const placeInput = panel.querySelector('[data-cart-place]');
  const inr = (n) => '₹' + n.toLocaleString('en-IN');

  let order = new Map();
  try { order = new Map(JSON.parse(localStorage.getItem(STORE) || '[]').filter(([slug]) => bySlug.has(slug))); } catch (e) {}
  try {
    const who = JSON.parse(localStorage.getItem(STORE + '-who') || '{}');
    nameInput.value = who.name || '';
    placeInput.value = who.place || '';
  } catch (e) {}

  const save = () => {
    try {
      localStorage.setItem(STORE, JSON.stringify([...order]));
      localStorage.setItem(STORE + '-who', JSON.stringify({ name: nameInput.value, place: placeInput.value }));
    } catch (e) {}
  };

  /* Each product's page address goes on its own line under it. WhatsApp turns the first address into
     a preview card with the product's picture and name, so the shop sees what was asked for; the
     others stay as tappable links to each product's picture. */
  const message = () => {
    const lines = ['Hello Garg Electricals, I would like to order:'];
    let sum = 0;
    let n = 0;
    order.forEach((qty, slug) => {
      const it = bySlug.get(slug);
      n += 1;
      if (it.price) sum += it.price * qty;
      lines.push(`${n}. ${it.name} x ${qty}${it.price ? ` (${inr(it.price)} each${it.online ? `${it.approx ? ' approx.' : ' online'}, please tell me your rate` : ''})` : ' (price on request)'}`);
      if (it.url) lines.push(it.url);
    });
    if (sum) lines.push('', `Indicative total: ${inr(sum)}`);
    if (nameInput.value.trim()) lines.push('', `Name: ${nameInput.value.trim()}`);
    if (placeInput.value.trim()) lines.push(`Deliver to: ${placeInput.value.trim()}`);
    lines.push('', 'Please confirm the rate, stock and delivery.');
    return lines.join('\n');
  };

  const make = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };

  const render = () => {
    save();
    list.textContent = '';
    let count = 0;
    let sum = 0;
    let unpriced = false;
    order.forEach((qty, slug) => {
      const it = bySlug.get(slug);
      count += qty;
      if (it.price) sum += it.price * qty; else unpriced = true;
      const li = make('li', 'cart__item');
      const img = make('img');
      img.src = it.thumb; img.alt = ''; img.width = 72; img.height = 72;
      const text = make('div');
      text.append(make('h3', '', it.name), make('p', '', it.price ? `${inr(it.price)} each${it.online ? (it.approx ? ' (approx. price)' : ' (online price)') : ''}` : 'Price on request'));
      const qtyBox = make('div', 'qty');
      qtyBox.setAttribute('role', 'group');
      qtyBox.setAttribute('aria-label', `Quantity of ${it.name}`);
      const minus = make('button', '', '−'); minus.type = 'button'; minus.dataset.item = slug; minus.dataset.by = '-1'; minus.setAttribute('aria-label', 'One fewer');
      const plus = make('button', '', '+'); plus.type = 'button'; plus.dataset.item = slug; plus.dataset.by = '1'; plus.setAttribute('aria-label', 'One more');
      qtyBox.append(minus, make('output', '', String(qty)), plus);
      const remove = make('button', 'cart__remove', 'Remove'); remove.type = 'button'; remove.dataset.remove = slug;
      li.append(img, text, qtyBox, remove);
      list.append(li);
    });
    empty.hidden = order.size > 0;
    foot.hidden = order.size === 0;
    total.textContent = sum ? inr(sum) + (unpriced ? ' +' : '') : 'On request';
    document.querySelectorAll('[data-cart-count]').forEach((b) => { b.textContent = String(count); });
    document.querySelectorAll('[data-add]').forEach((b) => {
      const q = order.get(b.dataset.add);
      b.classList.toggle('is-added', !!q);
      b.textContent = q ? `Added · ${q}` : 'Add';
    });
    send.href = `https://wa.me/${phone}?text=${encodeURIComponent(message())}`;
  };

  const set = (open) => {
    root.classList.toggle('cart-open', open);
    panel.setAttribute('aria-hidden', String(!open));
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open) panel.querySelector('[data-cart-close]').focus({ preventScroll: true });
  };

  const bump = () => document.querySelectorAll('[data-cart-count]').forEach((b) => {
    b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  });

  const onClick = (e) => {
    const t = e.target;
    const add = t.closest('[data-add]');
    if (add) { e.preventDefault(); order.set(add.dataset.add, (order.get(add.dataset.add) || 0) + 1); render(); bump(); return; }
    const step = t.closest('[data-buy] [data-step]');
    if (step) {
      const out = step.closest('[data-buy]').querySelector('[data-qty]');
      out.textContent = String(Math.min(999, Math.max(1, Number(out.textContent) + Number(step.dataset.step))));
      return;
    }
    const many = t.closest('[data-add-many]');
    if (many) {
      const buy = many.closest('[data-buy]');
      const qty = Number(buy.querySelector('[data-qty]')?.textContent) || 1;
      order.set(buy.dataset.buy, (order.get(buy.dataset.buy) || 0) + qty);
      render(); set(true); return;
    }
    const item = t.closest('[data-item]');
    if (item) {
      const next = (order.get(item.dataset.item) || 0) + Number(item.dataset.by);
      next > 0 ? order.set(item.dataset.item, Math.min(999, next)) : order.delete(item.dataset.item);
      render(); return;
    }
    const remove = t.closest('[data-remove]');
    if (remove) { order.delete(remove.dataset.remove); render(); return; }
    if (t.closest('[data-cart-open]')) { set(true); return; }
    if (t.closest('[data-cart-close]')) set(false);
  };
  const onKey = (e) => { if (e.key === 'Escape') set(false); };
  const onInput = () => { save(); send.href = `https://wa.me/${phone}?text=${encodeURIComponent(message())}`; };

  document.addEventListener('click', onClick);
  addEventListener('keydown', onKey);
  nameInput.addEventListener('input', onInput);
  placeInput.addEventListener('input', onInput);
  cleanups.push(() => {
    document.removeEventListener('click', onClick);
    removeEventListener('keydown', onKey);
    root.classList.remove('cart-open');
  });
  render();
}

/* Colour swatches: a tap swaps the picture beside them at once, and points the order button, the
   WhatsApp question and the page address at the chosen colour. Without script each swatch is a
   plain link to that colour's own page. */
function swatches() {
  document.querySelectorAll('[data-swatches]').forEach((group) => {
    const scope = group.closest('[data-colour-scope]') || document;
    const stage = scope.querySelector('[data-colour-stage] img, [data-pdp-stage] img');
    const label = group.querySelector('[data-swatch-name]');
    const onPage = !!document.querySelector('[data-pdp-stage]') && scope === document;
    near(group, () => group.querySelectorAll('[data-swatch]').forEach((sw) => {
      new Image().src = sw.dataset.swatchSrc;   // every finish ready, so a tap never waits on the network
    }));
    group.querySelectorAll('[data-swatch]').forEach((sw) => {
      sw.addEventListener('click', (e) => {
        e.preventDefault();
        group.querySelectorAll('[data-swatch]').forEach((o) => {
          o.classList.toggle('is-on', o === sw);
          o.toggleAttribute('aria-current', o === sw);
        });
        if (label) label.textContent = sw.dataset.swatchLabel;
        if (stage) {
          stage.removeAttribute('srcset');
          stage.src = sw.dataset.swatchSrc;
          stage.alt = sw.dataset.swatchAlt;
          stage.closest('[data-gallery]')?.dispatchEvent(new CustomEvent('shots', { detail: { list: JSON.parse(sw.dataset.swatchShots || '[]'), alt: sw.dataset.swatchAlt } }));
          if (!reduced) gsap.fromTo(stage, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.6, ease: EASE, overwrite: true });
        }
        scope.querySelectorAll('[data-buy]').forEach((b) => { b.dataset.buy = sw.dataset.swatchKey; });
        const link = scope.querySelector('[data-swatch-link]');
        if (link) link.href = sw.getAttribute('href');
        const ask = scope.querySelector('[data-ask]');
        if (ask) {
          const item = `${group.dataset.name}, ${sw.dataset.swatchLabel.toLowerCase()}`;
          ask.href = `https://wa.me/${ASK_PHONE}?text=${encodeURIComponent(`Hello Garg Electricals, please share price and availability for ${item}.\n${sw.dataset.swatchUrl}`)}`;
        }
        if (onPage) history.replaceState(history.state, '', sw.getAttribute('href'));
      });
    });
  });
}
/* The pictures of one product: a row that scrolls sideways and snaps, so a finger swipe is the browser's own.
   The thumbnails, the two arrows and the arrow keys only scroll it. A colour swaps in its own set. */
function gallery() {
  const box = document.querySelector('[data-gallery]');
  if (!box) return;
  const row = box.querySelector('[data-shots]');
  const bar = box.querySelector('[data-shot-thumbs]');
  const prev = box.querySelector('[data-shot-step="-1"]');
  const next = box.querySelector('[data-shot-step="1"]');
  let at = 0;
  const mark = (i) => {
    at = i;
    const all = [...bar.children];
    all.forEach((t, n) => { t.classList.toggle('is-on', n === i); if (n === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
    const on = all[i];
    if (on) bar.scrollTo({ left: on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
    prev.disabled = i === 0;
    next.disabled = i === all.length - 1;
  };
  const go = (i, smooth = true) => {
    const to = Math.max(0, Math.min(row.children.length - 1, i));
    row.scrollTo({ left: to * row.clientWidth, behavior: smooth && !reduced ? 'smooth' : 'auto' });
    mark(to);
  };
  let tick = 0;
  row.addEventListener('scroll', () => {
    cancelAnimationFrame(tick);
    tick = requestAnimationFrame(() => { const i = Math.round(row.scrollLeft / row.clientWidth); if (i !== at && Math.abs(row.scrollLeft - i * row.clientWidth) < row.clientWidth * 0.2) mark(i); });
  }, { passive: true });
  bar.addEventListener('click', (e) => { const t = e.target.closest('[data-shot]'); if (t) go(Number(t.dataset.shot)); });
  prev.addEventListener('click', () => go(at - 1));
  next.addEventListener('click', () => go(at + 1));
  row.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    go(at + (e.key === 'ArrowRight' ? 1 : -1));
  });
  box.addEventListener('shots', (e) => {
    const { list, alt } = e.detail;
    if (!list.length) return;
    [...row.children].slice(1).forEach((c) => c.remove());
    bar.replaceChildren();
    list.forEach((x, i) => {
      if (i) {
        const shot = document.createElement('div');
        shot.className = 'shot';
        const img = Object.assign(new Image(1000, 1000), { alt: `${alt}, picture ${i + 1}`, decoding: 'async', draggable: false, src: x.src });
        shot.append(img);
        row.append(shot);
      }
      const t = document.createElement('button');
      t.type = 'button';
      t.className = 'shots__thumb';
      t.dataset.shot = i;
      t.setAttribute('aria-label', `Picture ${i + 1} of ${list.length}`);
      t.append(Object.assign(new Image(160, 160), { alt: '', src: x.thumb }));
      bar.append(t);
    });
    go(0, false);
  });
  mark(0);
}
const ASK_PHONE = '917065540544';

/* Versions of one product (single colour or 3 in 1): the choice sets the price shown, what the order
   button adds and what the WhatsApp question asks for. */
function versions() {
  const box = document.querySelector('[data-versions]');
  if (!box) return;
  const ask = document.querySelector('[data-ask]');
  const url = ask ? decodeURIComponent(ask.href).split('\n').pop() : '';
  const apply = () => {
    const on = box.querySelector('input:checked');
    document.querySelectorAll('[data-version-price]').forEach((p) => { p.hidden = p.dataset.versionPrice !== on.value; });
    document.querySelectorAll('[data-buy]').forEach((b) => { b.dataset.buy = on.dataset.versionKey; });
    if (ask) ask.href = `https://wa.me/${ASK_PHONE}?text=${encodeURIComponent(`Hello Garg Electricals, please share price and availability for ${box.dataset.name}, ${on.dataset.versionLabel}.\n${url}`)}`;
  };
  box.addEventListener('change', apply);
  apply();
}

/* Google reviews: a row of cards that turns like a dial. One number, `base + scrolled`, says which
   card is in front (it can sit between two while moving). A drag follows the mouse or finger 1:1
   and keeps its speed when let go; a sideways trackpad swipe turns it; page scrolling past the
   section turns it gently; arrows and arrow keys step one card. When it comes to rest it settles
   on the nearest card. */
function reviews() {
  const box = document.querySelector('[data-reviews]');
  if (!box) return;
  const stage = box.querySelector('[data-reviews-stage]');
  const cards = [...box.querySelectorAll('[data-review]')];
  const n = cards.length;
  if (!n) return;
  const atLabel = box.querySelector('[data-reviews-at]');
  const track = box.querySelector('[data-reviews-track]');
  const state = { base: 0 };
  let scrolled = 0;
  let front = -1;
  let tween = null;
  let settleTimer = 0;

  const wrap = (d) => { d = ((d % n) + n) % n; return d > n / 2 ? d - n : d; };
  const spacing = () => cards[0].offsetWidth * (innerWidth < 700 ? 0.94 : 0.84);
  const pos = () => state.base + scrolled;

  const render = () => {
    const p = pos();
    const narrow = innerWidth < 700;
    const gap = spacing();
    cards.forEach((card, i) => {
      const d = wrap(i - p);
      const a = Math.abs(d);
      const c = Math.max(-3, Math.min(3, d));
      const fade = narrow ? Math.max(0, 1 - Math.max(0, a - 1) / 0.6) : Math.max(0, 1 - Math.max(0, a - 2) / 0.8);
      // the row bends down and away on both sides, like the rim of a wheel
      card.style.transform = `translate3d(${d * gap}px, ${c * c * 16}px, ${-Math.min(a, 3) * 90}px) rotate(${c * 4}deg)`;
      card.style.opacity = String(fade);
      card.style.zIndex = String(100 - Math.round(a * 10));
      card.style.pointerEvents = fade < 0.3 ? 'none' : '';
      card.style.visibility = fade === 0 ? 'hidden' : '';
    });
    const now = ((Math.round(p) % n) + n) % n;
    if (now !== front) {
      front = now;
      cards.forEach((card, i) => {
        card.classList.toggle('is-front', i === now);
        card.setAttribute('aria-hidden', String(i !== now));
      });
      if (atLabel) atLabel.textContent = String(now + 1).padStart(2, '0');
      if (track) track.style.setProperty('--p', String(now));
    }
  };

  /* bring `base` to the value that puts card `target` (an unwrapped position) in front */
  let goal = 0;
  const settle = (target, quick) => {
    if (tween) tween.kill();
    goal = target;
    const to = target - scrolled;
    if (reduced) { state.base = to; render(); return; }
    tween = gsap.to(state, { base: to, duration: quick ? 0.45 : 0.8, ease: 'power3.out', onUpdate: render });
  };
  const settleNearest = () => settle(Math.round(pos()));
  // a second quick tap counts on from where the first one is heading
  const step = (k) => settle((tween && tween.progress() < 1 ? goal : Math.round(pos())) + k, true);

  box.querySelector('[data-reviews-prev]').addEventListener('click', () => step(-1));
  box.querySelector('[data-reviews-next]').addEventListener('click', () => step(1));
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  });

  // drag: the cards follow the pointer, then glide on with the speed they were let go at
  let drag = null;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    if (tween) tween.kill();
    clearTimeout(settleTimer);
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, base0: state.base, moved: false, lastX: e.clientX, lastT: performance.now(), v: 0 };
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0;
    if (!drag.moved) {
      if (Math.abs(dx) < 6) return;
      if (Math.abs(e.clientY - drag.y0) > Math.abs(dx)) { drag = null; return; }   // a vertical swipe scrolls the page
      drag.moved = true;
      stage.classList.add('is-dragging');
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    }
    const t = performance.now();
    const dt = Math.max(1, t - drag.lastT);
    drag.v = 0.8 * ((e.clientX - drag.lastX) / dt) + 0.2 * drag.v;   // px per ms, smoothed
    drag.lastX = e.clientX; drag.lastT = t;
    state.base = drag.base0 - dx / spacing();
    render();
  });
  const release = (e) => {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const d = drag;
    drag = null;
    stage.classList.remove('is-dragging');
    if (!d.moved) {
      // a tap on a card at the side brings it to the front
      const card = e && e.type === 'pointerup' && e.target.closest('[data-review]');
      if (card) {
        const k = wrap(Number(card.dataset.review) - pos());
        if (Math.abs(k) >= 0.5) settle(Math.round(pos() + k), true);
      }
      return;
    }
    const fling = -(d.v * 260) / spacing();   // how many cards the throw carries on
    settle(Math.round(pos() + Math.max(-3, Math.min(3, fling))));
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  stage.addEventListener('lostpointercapture', release);

  // a sideways trackpad swipe or shift + wheel turns the cards; an up-down wheel still scrolls the page
  stage.addEventListener('wheel', (e) => {
    const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
    if (!dx) return;
    e.preventDefault();
    if (tween) tween.kill();
    state.base += dx / spacing();
    render();
    clearTimeout(settleTimer);
    settleTimer = setTimeout(settleNearest, 140);
  }, { passive: false });

  // scrolling the page past the section turns the cards by about three
  if (!reduced) {
    ScrollTrigger.create({
      trigger: box,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        scrolled = self.progress * 3;
        if (!drag) {
          render();
          clearTimeout(settleTimer);
          settleTimer = setTimeout(settleNearest, 160);
        }
      },
    });
  }

  addEventListener('resize', render);
  cleanups.push(() => { removeEventListener('resize', render); clearTimeout(settleTimer); if (tween) tween.kill(); });
  render();
}

/* Films are full 1080p in three encodings: AV1 (smallest), HEVC (Safari) and H.264 (everything).
   Each device gets the smallest one it can decode smoothly, loaded only when the film comes on
   screen and played only while it is there. A data-saving connection keeps the poster. */
const FILM_TYPES = [
  ['av1', 'video/mp4; codecs="av01.0.08M.08"'],
  ['hevc', 'video/mp4; codecs="hvc1.1.6.L120.90"'],
  ['h264', 'video/mp4; codecs="avc1.640028"'],
];
let filmFormat = null;
async function bestFilmFormat() {
  if (filmFormat) return filmFormat;
  const probe = document.createElement('video');
  for (const [name, type] of FILM_TYPES) {
    if (name === 'h264') break;
    if (!probe.canPlayType(type)) continue;
    try {
      if (navigator.mediaCapabilities && navigator.mediaCapabilities.decodingInfo) {
        const info = await navigator.mediaCapabilities.decodingInfo({
          type: 'file',
          video: { contentType: type, width: 1920, height: 1080, bitrate: 1500000, framerate: 25 },
        });
        // a phone decoding in software would stutter and drain the battery: take the next format
        if (!info.supported || !info.smooth || (touch && !info.powerEfficient)) continue;
      }
      filmFormat = name;
      return name;
    } catch (e) { /* fall through to the next format */ }
  }
  filmFormat = 'h264';
  return filmFormat;
}

/* Safari in Low Power Mode (iPhone, iPad and MacBook) refuses to start any video by itself, sound or
   no sound. Moving pictures are not video, so the same film then runs as one, laid over the poster.
   The first tap, which Safari does accept as a start, hands over to the real film. */
function movingPicture(video) {
  if (video.filmLoop) return;
  const name = video.dataset.film;
  const size = innerHeight > innerWidth ? 'tall' : 'wide';
  const picture = document.createElement('picture');
  picture.className = 'film-loop';
  picture.setAttribute('aria-hidden', 'true');
  const avif = document.createElement('source');
  avif.type = 'image/avif';
  avif.srcset = `/media/${name}-loop-${size}.avif`;
  const img = document.createElement('img');
  img.alt = '';
  img.decoding = 'async';
  img.addEventListener('load', () => picture.classList.add('is-on'), { once: true });
  img.addEventListener('error', () => { if (avif.isConnected) avif.remove(); });   // Safari too old for a moving AVIF
  picture.append(avif, img);
  img.src = `/media/${name}-loop.webp`;
  video.after(picture);
  video.filmLoop = picture;
  video.addEventListener('playing', () => { picture.remove(); video.filmLoop = null; }, { once: true });
}

function film() {
  const videos = [...document.querySelectorAll('[data-film]')];
  if (!videos.length || reduced || (navigator.connection && navigator.connection.saveData)) return;
  const onScreen = new Set();

  const play = async (video) => {
    video.muted = true;   // a page swapped in without a reload can lose this, and Safari needs it
    try {
      await video.play();
    } catch (err) {
      if (err && err.name === 'NotAllowedError' && onScreen.has(video)) movingPicture(video);
    }
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach(async (entry) => {
      const video = entry.target;
      if (!entry.isIntersecting) { onScreen.delete(video); video.pause(); return; }
      onScreen.add(video);
      if (!video.getAttribute('src')) {
        const name = video.dataset.film;
        const format = await bestFilmFormat();
        if (!video.getAttribute('src')) {
          video.addEventListener('error', () => {
            if (!video.src.endsWith('-h264.mp4')) { video.src = `/media/${name}-h264.mp4`; play(video); }
          }, { once: true });
          video.src = `/media/${name}-${format}.mp4`;
        }
      }
      if (onScreen.has(video)) play(video);
    });
  }, { rootMargin: '300px 0px' });
  videos.forEach((v) => io.observe(v));

  // a tap, or coming back to the tab (perhaps with Low Power Mode now off), tries the film again
  const again = () => { if (!document.hidden) onScreen.forEach((v) => { if (v.paused) play(v); }); };
  const taps = ['touchend', 'click', 'keydown'];
  taps.forEach((t) => document.addEventListener(t, again, { passive: true }));
  document.addEventListener('visibilitychange', again);
  cleanups.push(() => {
    io.disconnect();
    taps.forEach((t) => document.removeEventListener(t, again));
    document.removeEventListener('visibilitychange', again);
  });
}

/* The phone's order bar: in once the first screen has gone, out while the page's own order buttons show. */
function dock() {
  const bar = document.querySelector('[data-dock]');
  if (!bar) return;
  let covered = false;
  const set = () => bar.classList.toggle('is-on', scrollY > innerHeight * 0.55 && !covered);
  const own = document.querySelectorAll('.visit__actions, .pdp__actions');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { e.target.dataset.seen = e.isIntersecting ? '1' : ''; });
    covered = [...own].some((el) => el.dataset.seen === '1');
    set();
  });
  own.forEach((el) => io.observe(el));
  addEventListener('scroll', set, { passive: true });
  cleanups.push(() => { io.disconnect(); removeEventListener('scroll', set); });
  set();
}

/* The footer lies behind the page on larger screens (see .footer). */
function footerFit() {
  const footer = document.querySelector('.footer');
  const main = document.querySelector('main');
  if (!footer || !main) return;
  // the footer lies still behind the page; one taller than the screen rests lower by the difference,
  // so its top shows first and the rest scrolls up
  const fit = () => {
    const bar = document.querySelector('[data-nav]')?.offsetHeight || 0;
    footer.style.setProperty('--footer-below', `${Math.min(0, innerHeight - bar - footer.offsetHeight)}px`);
  };
  const ro = new ResizeObserver(fit);
  ro.observe(footer);
  addEventListener('resize', fit);
  fit();
  // its map counts as on screen from the start, being behind the page: wait for the page's end
  const map = footer.querySelector('iframe[data-map]');
  const near = () => {
    if (!map || main.getBoundingClientRect().bottom > innerHeight * 2) return;
    map.src = map.dataset.map;
    removeEventListener('scroll', near);
  };
  if (map) { addEventListener('scroll', near, { passive: true }); near(); }
  cleanups.push(() => { ro.disconnect(); removeEventListener('resize', fit); removeEventListener('scroll', near); });
}

/* The footer name, torn by the cursor (see tear.js). It runs only while the end of the page is near:
   the footer lies behind the page, so it would otherwise count as on screen all along. */
const tears = () => 'WebGL2RenderingContext' in window;
function footerTear() {
  const word = document.querySelector('.footer__word');
  const main = document.querySelector('main');
  if (!word || !main || !tears()) return;
  let off = null;
  const set = () => {
    const near = main.getBoundingClientRect().bottom < innerHeight * 1.6;
    if (near && !off) off = mountTear(word, { reduced });
    else if (!near && off) { off(); off = null; }
  };
  addEventListener('scroll', set, { passive: true });
  set();
  cleanups.push(() => { removeEventListener('scroll', set); if (off) off(); });
}

let round = 0;
function start() {
  const mine = round += 1;
  nav();
  stageSwap();
  chips();
  motion();
  cart();
  menu();
  places();
  // the rest a moment later, so a tap or a scroll is never kept waiting by it
  setTimeout(() => {
    if (mine !== round) return;
    footerFit();
    film();
    dock();
    search();
    gallery();
    swatches();
    versions();
    reviews();
    footerTear();
  }, 0);
}

function stop() {
  round += 1;
  cleanups.splice(0).forEach((fn) => fn());
  if (endLights) { endLights(); endLights = null; }
  if (ctx) { ctx.revert(); ctx = null; }
  ScrollTrigger.getAll().forEach((t) => t.kill());
  if (tick) { gsap.ticker.remove(tick); tick = null; }
  if (lenis) { lenis.destroy(); lenis = null; }
}

document.addEventListener('astro:before-swap', stop);
document.addEventListener('astro:after-swap', () => {
  const root = document.documentElement;
  root.classList.add('js');
});
document.addEventListener('astro:page-load', start);
