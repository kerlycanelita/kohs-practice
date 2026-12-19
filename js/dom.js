/** Small tools: making elements, numbers that run to their value, lists that move to their new order, and the pieces every section uses. */
import { num, t } from './i18n.js';
import { TIERS, TOP_TIER } from './store.js';

export const still = matchMedia('(prefers-reduced-motion: reduce)');
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue;
    if (k === 'style' && typeof v === 'object') for (const [p, x] of Object.entries(v)) e.style.setProperty(p, x);
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && typeof v !== 'string' && k !== 'list') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat(9).filter((c) => c != null && c !== false));
  return e;
}

/** A number that runs to its new value. */
export function run(el, to, { say = (n) => num(Math.round(n)), ms = 900 } = {}) {
  const from = el.value_ ?? 0;
  if (from === to && el.textContent) {
    el.textContent = say(to);
    return;
  }
  el.value_ = to;
  cancelAnimationFrame(el.run_);
  if (still.matches || document.hidden) {
    el.textContent = say(to);
    return;
  }
  const start = performance.now();
  const step = (now) => {
    const u = Math.min(1, (now - start) / ms);
    el.textContent = say(u === 1 ? to : from + (to - from) * (1 - (1 - u) ** 4));
    if (u < 1) el.run_ = requestAnimationFrame(step);
  };
  el.run_ = requestAnimationFrame(step);
}

export const SPRING = 'cubic-bezier(.2,1.1,.3,1)';
export const GLIDE = 'cubic-bezier(.22,1,.36,1)';

/**
 * Makes a box's children follow a list: each item keeps its element, whoever changes place travels there, whoever is new comes in,
 * and whoever is gone leaves.
 */
export function follow(box, items, { key, make, sync, stagger = 22 }) {
  const old = new Map([...box.children].filter((c) => c.key_ !== undefined && !c.going_).map((c) => [c.key_, c]));
  const was = new Map([...old].map(([k, c]) => [k, c.getBoundingClientRect()]));
  const fresh = [];
  const order = items.map((item, i) => {
    const k = key(item);
    let e = old.get(k);
    if (!e) {
      e = make(item, i);
      e.key_ = k;
      fresh.push(e);
    }
    old.delete(k);
    sync?.(e, item, i);
    return e;
  });
  for (const e of old.values()) e.remove();
  order.forEach((e, i) => box.children[i] !== e && box.insertBefore(e, box.children[i] ?? null));
  if (still.matches) return;
  for (const e of order) {
    const a = was.get(e.key_);
    if (!a) continue;
    const b = e.getBoundingClientRect();
    const [dx, dy] = [a.left - b.left, a.top - b.top];
    if (Math.abs(dx) + Math.abs(dy) > 1 && Math.abs(dy) < innerHeight * 1.5) {
      e.animate([{ transform: `translate(${dx}px,${dy}px)`, zIndex: 2 }, { transform: 'none', zIndex: 2 }], { duration: 620, easing: GLIDE });
    }
  }
  fresh.forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: Math.min(i, 16) * stagger, easing: GLIDE, fill: 'backwards' }));
}

/** Lights an element up for a moment: something in it just changed. */
export function flash(el) {
  if (!still.matches) el.animate([{ backgroundColor: 'rgb(var(--acc) / .34)' }, { backgroundColor: 'rgb(var(--acc) / 0)' }], { duration: 1600, easing: 'ease-out' });
}

/** Changes the page as one movement, where the browser can. */
export function shift(change) {
  if (!document.startViewTransition || still.matches || document.hidden) return change();
  return document.startViewTransition(change).updateCallbackDone;
}

// ---------------------------------------------------------------------------------------------- pieces

const PLAIN = new URL('assets/brand/plain.png', document.baseURI).href;
const url = (p) => `url(${p?.sk ? `https://textures.minecraft.net/texture/${p.sk}` : PLAIN})`;
export const name = (p) => p?.n || t('hidden');
export const MODE_ITEM = { crystal: 'end_crystal', nethpot: 'splash_healing', sword: 'diamond_sword' };

/** A name in the large type: it knows how long it is, so that it fits where it goes whole. */
export const called = (e, p) => ((e.textContent = name(p)), e.style.setProperty('--n', Math.max(6, name(p).length)), e);
export const head = (p, size = 36) => h('span', { class: `head${p?.on ? ' on' : ''}`, style: { '--sk': url(p), '--s': `${size}px` }, 'aria-hidden': 'true' });
export const dressHead = (e, p) => (e.style.setProperty('--sk', url(p)), e.classList.toggle('on', !!p?.on));
/** What a slot shows as a solid comes drawn at each size it can have; the rest are the game's own sixteen pixels. */
const SOLID = new Set(['obsidian', 'glowstone', 'respawn_anchor', 'shield']);
/** These glint always, enchanted or not. */
const SHINY = new Set(['end_crystal', 'xp_bottle']);
export const picture = (id, px = 32) => (SOLID.has(id) ? `assets/items/${id}-${px}.png` : `assets/items/${id}.png`);
/** An item as the inventory shows it, `size` a whole number of times sixteen. `fit`: the widths it has on narrower screens. */
export function item(id, size = 32, { shine = false, fit } = {}) {
  const img = h('img', { class: 'item', src: picture(id, size), width: size, height: size, alt: '', decoding: 'async' });
  if (SOLID.has(id)) {
    img.srcset = [32, 48, 64, 96, 128].map((w) => `${picture(id, w)} ${w}w`).join();
    img.sizes = fit ?? `${size}px`;
  }
  if (size < 48 || !(shine || SHINY.has(id))) return img;
  return h('span', { class: 'glint', style: { '--i': `url(${new URL(picture(id, size), document.baseURI).href})` } }, img);
}

const LEVEL = ['5', '4', '3', '2', '1'];
export function tier(n, big) {
  const name = TIERS[n];
  return h('span', { class: `tier l${LEVEL[Math.floor(n / 3)]}${n % 3 === 2 ? ' high' : ''}${n === TOP_TIER ? ' crown' : ''}${big ? ' big' : ''}`, title: `${t('tier')} ${name}` }, name);
}
export const edition = (p) => (p.be ? h('span', { class: 'ed' }, 'Bedrock') : null);

export const place = (p) => {
  if (!p?.on) return p?.seen ? 'seen' : 'off';
  return p.on;
};

/** The last games as bars: a win stands up, a loss hangs down. */
export function form(list, n = 5) {
  const last = list.slice(0, n).reverse();
  const says = last.map((g) => t(g.won ? 'win' : 'loss')).join(', ');
  return h('span', { class: 'form', role: 'img', 'aria-label': says || '–' }, Array.from({ length: n }, (_, i) => {
    const g = last[i - (n - last.length)];
    return h('i', { class: g ? (g.won ? 'w' : 'l') : '' });
  }));
}

/** A group of choices where a plate slides to the chosen one. */
export function choice({ label, options, value, pick, cls = '' }) {
  const plate = h('i', { class: 'plate', 'aria-hidden': 'true' });
  const box = h('div', { class: `choice ${cls}`, role: 'radiogroup', 'aria-label': label });
  const buttons = options.map(({ id, text, icon }) => h('button', { type: 'button', role: 'radio', 'data-id': id, onclick: () => set(id, true) }, icon ? item(icon, 32) : null, h('span', null, text)));
  box.append(plate, ...buttons);
  let now;
  function set(id, told) {
    if (id === now) return lay();
    now = id;
    for (const b of buttons) {
      const is = b.dataset.id === id;
      b.setAttribute('aria-checked', is);
      b.tabIndex = is ? 0 : -1;
    }
    lay();
    if (told) pick(id);
  }
  function lay() {
    const b = buttons.find((x) => x.dataset.id === now);
    if (b?.offsetWidth) ((plate.style.width = `${b.offsetWidth}px`), (plate.style.height = `${b.offsetHeight}px`), (plate.style.transform = `translate(${b.offsetLeft}px,${b.offsetTop}px)`));
  }
  box.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const i = (buttons.findIndex((b) => b.dataset.id === now) + d + buttons.length) % buttons.length;
    set(buttons[i].dataset.id, true);
    buttons[i].focus();
  });
  new ResizeObserver(lay).observe(box);
  document.fonts?.ready.then(lay);
  set(value);
  box.set = set;
  return box;
}

/** Comes in when it is scrolled to. */
const reveal = new IntersectionObserver((list) => list.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), reveal.unobserve(e.target))), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
export const rise = (...els) => els.flat().forEach((e) => (e.classList.add('rise'), reveal.observe(e)));

export async function copy(text, button) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const a = h('textarea', { style: { position: 'fixed', opacity: 0 } });
    a.value = text;
    document.body.append(a);
    a.select();
    document.execCommand('copy');
    a.remove();
  }
  const says = $('span', button) ?? button;
  const was = says.textContent;
  says.textContent = t('copied');
  button.classList.add('done');
  setTimeout(() => ((says.textContent = was), button.classList.remove('done')), 1600);
}
