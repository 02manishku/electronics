import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { mountTear } from './tear.js';
import { mountGrain, fitWord } from './grain.js';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(hover: none)').matches;
const EASE = 'expo.out';
let lenis = null;
let ctx = null;
let tick = null;
const cleanups = [];

/* The home page hero: the name in a drifting field of grain (grain.js). Kept here so the logo
   can scatter and gather the name again. */
let grain = null;
function heroGrain() {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  fitWord(hero);
  grain = mountGrain(hero, { reduced });
  cleanups.push(() => { grain.stop(); grain = null; });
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

  // on the home page the logo goes back to the top and the name gathers out of the grain again
  const logo = document.querySelector('.nav__logo');
  if (logo && grain && !reduced) {
    logo.addEventListener('click', (e) => {
      e.preventDefault();
      if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
      scrollTo(0, 0);
      grain.replay();
    });
  }
}

/* The room photograph further down the home page: it waits dark, and when it scrolls into view its
   lights come on one by one, far to near, until the whole photograph is lit; then the headline
   rises word by word. A canvas of darkness lies over the picture; each lamp punches a soft hole in
   it at its own place in the photograph, then the darkness clears. */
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

function roomLights(room) {
  const img = room.querySelector('img');
  const words = splitWords(room.querySelector('h2'));
  const foot = room.querySelectorAll('.room__foot > *');
  const drift = (els) => gsap.fromTo(els, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: room, start: 'top bottom', end: 'bottom top', scrub: true } });

  if (reduced) { drift(img); return; }

  const veil = document.createElement('canvas');
  veil.className = 'room__veil';
  veil.setAttribute('aria-hidden', 'true');
  img.after(veil);
  drift([img, veil]);
  const g = veil.getContext('2d');
  const state = LAMPS.map(() => ({ on: 0, flare: 0 }));
  const flood = { v: 0 };
  let cw = 1, ch = 1, dw = 1, dh = 1, ox = 0, oy = 0;

  const fit = () => {
    cw = veil.width = Math.max(2, Math.round(veil.offsetWidth / 2));
    ch = veil.height = Math.max(2, Math.round(veil.offsetHeight / 2));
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
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#070707';
    g.fillRect(0, 0, cw, ch);
    g.globalCompositeOperation = 'destination-out';
    LAMPS.forEach((lamp, i) => {
      const on = state[i].on;
      if (on <= 0) return;
      const x = ox + lamp.x * dw, y = oy + lamp.y * dh, r = lamp.r * dw;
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
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    veil.remove();
    removeEventListener('resize', onResize);
  };

  const tl = gsap.timeline({ paused: true, onUpdate: draw, onComplete: finish });
  LAMPS.forEach((lamp, i) => {
    const t = 0.25 + i * 0.17;
    tl.to(state[i], { flare: 1, duration: 0.05, ease: 'none' }, t)
      .to(state[i], { flare: 0.2, duration: 0.05, ease: 'none' }, t + 0.05)
      .to(state[i], { flare: 1, duration: 0.06, ease: 'none' }, t + 0.1)
      .to(state[i], { flare: 0, duration: 1, ease: 'power2.out' }, t + 0.16)
      .to(state[i], { on: 1, duration: 0.9, ease: 'power2.out' }, t + 0.02);
  });
  const lit = 0.25 + LAMPS.length * 0.17;
  tl.to(flood, { v: 1, duration: 1.4, ease: 'power2.inOut' }, lit)
    .to(words, { yPercent: 0, duration: 1.25, ease: EASE, stagger: 0.09 }, lit + 0.15)
    .to(foot, { y: 0, opacity: 1, duration: 1, ease: EASE, stagger: 0.1 }, lit + 0.6);
  /* the headline and text wait hidden while the room is dark */
  gsap.set(words, { yPercent: 112 });
  gsap.set(foot, { y: 26, opacity: 0 });

  fit();
  draw();
  if (!img.complete) img.addEventListener('load', onResize, { once: true });
  addEventListener('resize', onResize);
  /* the lights come on only once the room fills the screen: its top near the top of the window.
     Measured live on every scroll, so pictures loading above can never set it off early */
  const check = () => {
    const r = room.getBoundingClientRect();
    if (r.top > innerHeight * 0.2 || r.bottom < innerHeight * 0.6) return;
    removeEventListener('scroll', check);
    fit(); draw(); tl.play();
  };
  addEventListener('scroll', check, { passive: true });
  check();
  cleanups.push(() => { removeEventListener('scroll', check); tl.kill(); finish(); });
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
    const swap = () => { img.src = next; img.alt = row.dataset.stageAlt || ''; };
    gsap.killTweensOf(img);
    if (reduced) { swap(); gsap.set(img, { opacity: 1, scale: 1 }); return; }
    // the new picture goes in at once and settles; no step can leave the tile empty
    swap();
    gsap.fromTo(img, { opacity: 0, scale: 0.965 }, { opacity: 1, scale: 1, duration: 0.55, ease: EASE });
  };

  rows.forEach((row) => {
    row.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(row); });
    row.addEventListener('focusin', () => show(row));
    const warm = new Image();   // have every picture ready, so a swap never waits on the network
    warm.src = row.dataset.stageSrc;
  });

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

  lenis = new Lenis({ lerp: 0.11, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  tick = (t) => lenis.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  ctx = gsap.context(() => {
    /* first screen: the name gathers in the grain shader; the small type rises after it */
    const hero = document.querySelector('.hero');
    if (hero) {
      gsap.timeline({ defaults: { ease: EASE } })
        .from('.hero__top > *', { y: 18, opacity: 0, duration: 1, stagger: 0.07 }, 0.9)
        .from('.hero__base > *', { y: 12, opacity: 0, duration: 0.9, stagger: 0.07 }, 1.2)
        .from('.nav > *', { y: -14, opacity: 0, duration: 0.8, stagger: 0.06 }, 0.6);
      gsap.to(hero.querySelectorAll('.hero__top, .hero__base'), { opacity: 0, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: '60% top', scrub: true } });
    }

    /* inner pages: the title rises on load */
    document.querySelectorAll('.page > .giant, .pdp .giant').forEach((el) => {
      gsap.from(splitWords(el), { yPercent: 112, duration: 1.2, ease: EASE, stagger: 0.07, delay: 0.1 });
    });

    /* headings further down rise as they come on screen */
    document.querySelectorAll('main .giant, main .mid').forEach((el) => {
      if (el.closest('.hero, .room') || el.matches('.page > .giant, .pdp .giant')) return;
      gsap.from(splitWords(el), { yPercent: 112, duration: 1.15, ease: EASE, stagger: 0.06, scrollTrigger: { trigger: el, start: 'top 90%' } });
    });

    /* text and rows fade up in small groups */
    const rise = '.series__copy p, .row, .series .btn, .chips, .price, .prices .note, .visit__grid > div, .visit__actions > *, .band__text p, .band__text .btn, .page__intro, .crumbs, .spec-table div, .pdp__price, .pdp__actions > *, .pdp__note, .range__lead, .film__facts > li';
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
      onEnter: (els) => gsap.to(els, { clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration: 1.2, ease: EASE, stagger: 0.09, overwrite: true }),
    });

    /* the big product tile opens like a shutter and its picture settles */
    document.querySelectorAll('.stage').forEach((el) => {
      const img = el.querySelector('img');
      gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 88%' }, defaults: { ease: EASE } })
        .fromTo(el, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4 }, 0)
        .fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.8 }, 0);
    });

    /* photographs drift a little slower than the page */
    if (!touch) document.querySelectorAll('.band > img, .visit > video, .film > video').forEach((el) => {
      gsap.fromTo(el, { yPercent: -9, scale: 1.2 }, { yPercent: 9, scale: 1.2, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    /* the old hero, further down: its picture drifts slower than the page, the text rises in */
    const room = document.querySelector('.room');
    if (room) roomLights(room);

    /* the list of everything sold slides sideways with the scroll */
    document.querySelectorAll('.range__line').forEach((line, i) => {
      gsap.fromTo(line, { xPercent: i % 2 ? -22 : 0 }, { xPercent: i % 2 ? 0 : -22, ease: 'none', scrollTrigger: { trigger: line.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    });

    /* the footer comes up from under the page: its lines rise, the name arrives letter by letter */
    const word = document.querySelector('[data-letters]');
    if (word) {
      const beads = word.classList.contains('is-tear');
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

  const message = () => {
    const lines = ['Hello Garg Electricals, I would like to order:'];
    let sum = 0;
    let n = 0;
    order.forEach((qty, slug) => {
      const it = bySlug.get(slug);
      n += 1;
      if (it.price) sum += it.price * qty;
      lines.push(`${n}. ${it.name} x ${qty}${it.price ? ` (${inr(it.price)} each)` : ' (price on request)'}`);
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
      text.append(make('h3', '', it.name), make('p', '', it.price ? `${inr(it.price)} each` : 'Price on request'));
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
      const qty = Number(buy.querySelector('[data-qty]').textContent) || 1;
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

function film() {
  const videos = [...document.querySelectorAll('[data-film]')];
  if (!videos.length || reduced || (navigator.connection && navigator.connection.saveData)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(async (entry) => {
      const video = entry.target;
      if (!entry.isIntersecting) { video.pause(); return; }
      if (!video.getAttribute('src')) {
        const name = video.dataset.film;
        const format = await bestFilmFormat();
        video.addEventListener('error', () => {
          if (!video.src.endsWith('-h264.mp4')) { video.src = `/media/${name}-h264.mp4`; video.play().catch(() => {}); }
        }, { once: true });
        video.src = `/media/${name}-${format}.mp4`;
      }
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
    });
  }, { rootMargin: '300px 0px' });
  videos.forEach((v) => io.observe(v));
  cleanups.push(() => io.disconnect());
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

/* The footer name, torn by the cursor like the hero's (see tear.js). Mounted before motion() so
   the letter reveal knows to stand aside. */
function footerTear() {
  const word = document.querySelector('.footer__word');
  if (!word) return;
  cleanups.push(mountTear(word, { reduced }));
}

function start() {
  heroGrain();
  footerTear();
  nav();
  stageSwap();
  chips();
  motion();
  menu();
  film();
  dock();
  cart();
}

function stop() {
  cleanups.splice(0).forEach((fn) => fn());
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
