import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(hover: none)').matches;
const EASE = 'expo.out';
let lenis = null;
let ctx = null;
let tick = null;
const cleanups = [];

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
}

/* The big tile in a series shows the product under the pointer. */
function stageSwap() {
  const img = document.querySelector('[data-stage] img');
  if (!img) return;
  let current = img.getAttribute('src');
  document.querySelectorAll('[data-stage-src]').forEach((row) => {
    const show = () => {
      const next = row.dataset.stageSrc;
      if (next === current) return;
      current = next;
      gsap.to(img, {
        opacity: 0, scale: 1.04, duration: 0.22, ease: 'power2.in',
        onComplete: () => {
          img.src = next;
          img.alt = row.dataset.stageAlt || '';
          const back = () => gsap.fromTo(img, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.7, ease: EASE });
          img.complete ? back() : img.addEventListener('load', back, { once: true });
        },
      });
    };
    row.addEventListener('pointerenter', show);
    row.addEventListener('focusin', show);
  });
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
    /* first screen: the photograph settles, the headline rises word by word */
    const hero = document.querySelector('.hero');
    if (hero) {
      const words = splitWords(hero.querySelector('h1'));
      gsap.timeline({ defaults: { ease: EASE } })
        .fromTo(hero.querySelector('img'), { scale: 1.16 }, { scale: 1, duration: 2.2, ease: 'power3.out' }, 0)
        .from(words, { yPercent: 112, duration: 1.3, stagger: 0.09 }, 0.25)
        .from('.hero__foot > *', { y: 26, opacity: 0, duration: 1, stagger: 0.1 }, 0.75)
        .from('.nav > *', { y: -14, opacity: 0, duration: 0.8, stagger: 0.06 }, 0.5);
      gsap.to(hero.querySelector('img'), { yPercent: 16, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to(hero.querySelector('.hero__row'), { yPercent: -12, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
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
    if (!touch) document.querySelectorAll('.band > img, .visit > video').forEach((el) => {
      gsap.fromTo(el, { yPercent: -9, scale: 1.2 }, { yPercent: 9, scale: 1.2, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    /* the list of everything sold slides sideways with the scroll */
    document.querySelectorAll('.range__line').forEach((line, i) => {
      gsap.fromTo(line, { xPercent: i % 2 ? -22 : 0 }, { xPercent: i % 2 ? 0 : -22, ease: 'none', scrollTrigger: { trigger: line.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    });

    /* the footer comes up from under the page: its lines rise, the name arrives letter by letter */
    const word = document.querySelector('[data-letters]');
    if (word) {
      if (!word.dataset.split) {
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
      gsap.timeline({ scrollTrigger: { trigger: 'main', start: 'bottom 80%' }, defaults: { ease: EASE } })
        .from('.footer__say', { y: 40, opacity: 0, duration: 1.1 }, 0)
        .from('.footer__cta > *', { y: 26, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.1)
        .from('.footer__cols > div', { y: 26, opacity: 0, duration: 0.9, stagger: 0.07 }, 0.2)
        .from('.footer__word .c > span', { yPercent: 118, duration: 1.3, stagger: 0.035 }, 0.25)
        .from('.footer__legal', { opacity: 0, duration: 0.8 }, 0.8);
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

/* The film plays only while it is on screen, and not at all on a data-saving connection. */
function film() {
  const video = document.querySelector('[data-film]');
  if (!video || reduced || (navigator.connection && navigator.connection.saveData)) return;
  const io = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) { const p = video.play(); if (p && p.catch) p.catch(() => {}); }
    else video.pause();
  }, { rootMargin: '200px 0px' });
  io.observe(video);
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

function start() {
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
document.addEventListener('astro:page-load', start);
