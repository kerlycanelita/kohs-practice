/** The ladder of ranks, and the kits: what one may bring, and what ranked takes out of it or turns into something else. */
import { $, $$, GLIDE, MODE_ITEM, choice, h, head, item, name, still, tier } from './dom.js';
import { lang, t } from './i18n.js';
import { MODES, TIERS, climb, state } from './store.js';

// ---------------------------------------------------------------------------------------------- the ladder

let step = 'crystal';
let open;

export function ladder(opened) {
  open = opened;
  $('#rangos .tools').replaceChildren(choice({ label: t('mode.pick'), value: step, options: MODES.map((m) => ({ id: m, text: t(m), icon: MODE_ITEM[m] })), pick: (m) => ((step = m), steps(true)) }));
  steps();
}

export function steps(asked) {
  if (!open) return;
  const box = $('#rangos .ladder');
  $('#rangos .here').textContent = t('ladder.here', { m: t(step) });
  const on = TIERS.map(() => []);
  for (const p of state.players.values()) {
    const s = p.m?.[step];
    if (s && s[2] + s[3] + s[1] + s[0] > 0) on[s[0]].push(p);
  }
  on.forEach((l) => l.sort((a, b) => climb(b, step) - climb(a, step)));
  if (!box.children.length) {
    box.append(...TIERS.map((_, i) => h('li', { style: { '--i': i } }, h('div', { class: 'crowd' }), h('div', { class: 'block' }, tier(i, true), h('small')))));
  }
  [...box.children].forEach((li, i) => {
    const crowd = $('.crowd', li);
    const sign = on[i].map((p) => p.id).join() + step;
    if (crowd.sign_ === sign) return;
    crowd.sign_ = sign;
    li.classList.toggle('taken', on[i].length > 0);
    const show = on[i].slice(0, 5);
    crowd.replaceChildren(...show.map((p) => h('button', { type: 'button', class: 'climber', title: name(p), 'aria-label': name(p), onclick: () => open(state.players.get(p.id)) }, head(p, 30))), ...(on[i].length > 5 ? [h('span', { class: 'plus' }, `+${on[i].length - 5}`)] : []));
    $('small', li).textContent = on[i].length ? String(on[i].length) : t('ladder.free');
    if (!still.matches && asked) [...crowd.children].forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateY(-34px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: i * 20 + k * 40, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'backwards' }));
  });
}

// ---------------------------------------------------------------------------------------------- the kits

/** Names in both languages, and what is written under them. */
const N = {
  netherite_sword: ['Espada de netherita', 'Netherite Sword'], diamond_sword: ['Espada de diamante', 'Diamond Sword'], netherite_axe: ['Hacha de netherita', 'Netherite Axe'], netherite_pickaxe: ['Pico de netherita', 'Netherite Pickaxe'],
  helmet: ['Casco', 'Helmet'], chestplate: ['Peto', 'Chestplate'], leggings: ['Grebas', 'Leggings'], boots: ['Botas', 'Boots'],
  splash_healing: ['Poción arrojadiza de curación II', 'Splash Potion of Healing II'], splash_strength: ['Poción arrojadiza de fuerza II', 'Splash Potion of Strength II'], splash_speed: ['Poción arrojadiza de velocidad II', 'Splash Potion of Swiftness II'],
  splash_fire: ['Poción arrojadiza de resistencia al fuego', 'Splash Potion of Fire Resistance'], potion_strength: ['Poción de fuerza II', 'Potion of Strength II'],
  totem: ['Tótem de la inmortalidad', 'Totem of Undying'], golden_apple: ['Manzana dorada', 'Golden Apple'], xp_bottle: ['Frasco de experiencia', "Bottle o' Enchanting"], ender_pearl: ['Perla de ender', 'Ender Pearl'],
  obsidian: ['Obsidiana', 'Obsidian'], respawn_anchor: ['Nexo de reaparición', 'Respawn Anchor'], glowstone: ['Piedra luminosa', 'Glowstone'], end_crystal: ['Cristal del End', 'End Crystal'],
  crossbow: ['Ballesta', 'Crossbow'], slow_arrow: ['Flecha de caída lenta', 'Arrow of Slow Falling'], shield: ['Escudo', 'Shield'], steak: ['Filete', 'Steak'],
};
const E = {
  p: ['Protección', 'Protection'], bp: ['Protección contra explosiones', 'Blast Protection'], u: ['Irrompibilidad', 'Unbreaking'], m: ['Reparación', 'Mending'], ff: ['Caída de pluma', 'Feather Falling'], s: ['Filo', 'Sharpness'],
  fa: ['Aspecto ígneo', 'Fire Aspect'], sw: ['Barrido', 'Sweeping Edge'], kb: ['Empuje', 'Knockback'], e: ['Eficiencia', 'Efficiency'], qc: ['Carga rápida', 'Quick Charge'], ms: ['Multidisparo', 'Multishot'],
};
const R = ['', 'I', 'II', 'III', 'IV', 'V'];
const say = (pair) => pair[lang === 'es' ? 0 : 1];
/** An item of a kit: what, how many, its enchantments; `to` what ranked makes of it (null: nothing is left). */
const i = (id, n = 1, ench = null, to = undefined, why = null) => ({ id, n, ench, to, why });

const keepA = { p: 4, u: 3, m: 1 };
const set = (mat, e, boots = {}, legs = {}) => [i(`${mat}_helmet`, 1, e), i(`${mat}_chestplate`, 1, e), i(`${mat}_leggings`, 1, { ...e, ...legs }), i(`${mat}_boots`, 1, { ...e, ...boots })];
const cut = (pieces, to) => pieces.map((x) => ({ ...x, to: { ...x, ench: to }, why: 'p' }));
const [H, S, V, T, X] = ['splash_healing', 'splash_strength', 'splash_speed', 'totem', 'xp_bottle'];
const OUT = { totem: { es: 'Máximo 3 tótems', en: '3 totems at most' }, food: { es: 'En ranked no hay comida', en: 'No food in ranked' }, pearl: { es: 'Sin perlas en Neth Pot', en: 'No pearls in Neth Pot' }, anchor: { es: 'Máximo 64 nexos', en: '64 anchors at most' }, totem14: { es: 'Máximo 14 tótems, 8 desde HT3', en: '14 totems at most, 8 from HT3 on' }, fire: { es: 'Las demás pociones se vuelven curación', en: 'Any other potion becomes healing' }, drink: { es: 'Las bebibles se vuelven arrojadizas', en: 'Drinkable ones become splash' }, kb: { es: 'Sin Empuje', en: 'No Knockback' }, p: { es: 'Protección III como máximo', en: 'Protection III at most' }, sword: { es: 'Barrido III, sin Filo', en: 'Sweeping Edge III, no Sharpness' } };

const out = (id, n, why) => i(id, n, null, null, why);
const KITS = {
  crystal: {
    armor: set('netherite', keepA, { ff: 4 }, { p: 0, bp: 4 }), off: i(T),
    slots: [
      i('netherite_sword', 1, { s: 1, sw: 3, u: 3, m: 1 }), i('obsidian', 64), i('end_crystal', 64), i('respawn_anchor', 64), i('glowstone', 64), i(T), i('netherite_pickaxe', 1, { e: 5, u: 3, m: 1 }), i('golden_apple', 64), i('ender_pearl', 16),
      i('slow_arrow', 64), i(S), i(T), i(T), i(T), i(T), i('crossbow', 1, { qc: 3, ms: 1, u: 3, m: 1 }), i(X, 64), i('ender_pearl', 16),
      i('end_crystal', 64), i(V), i(T), i(T), i(T), i(T), i('shield', 1, { u: 3, m: 1 }), i(X, 64), i('ender_pearl', 16),
      i('obsidian', 64), out('respawn_anchor', 64, 'anchor'), i(T), i(T), i(T), i(T), out(T, 1, 'totem14'), out(T, 1, 'totem14'), i('ender_pearl', 16),
    ],
    rules: { es: ['14 tótems; 8 si uno de los dos es HT3 o más', '64 nexos', 'Filo I como máximo', 'Sin manzanas encantadas, élitros ni mazo'], en: ['14 totems; 8 if either player is HT3 or above', '64 respawn anchors', 'Sharpness I at most', 'No enchanted apples, elytra or mace'] },
  },
  nethpot: {
    armor: set('netherite', keepA, { ff: 4 }), off: i(T),
    slots: [
      i('netherite_sword', 1, { s: 5, fa: 2, kb: 2, u: 3, m: 1 }, i('netherite_sword', 1, { s: 5, fa: 2, u: 3, m: 1 }), 'kb'), i('golden_apple', 64), i(H), i(H), i(H), i(H), i(S), i(V), i(T),
      i(T), i(H), i(H), i(H), i(H), i('splash_fire', 1, null, i(H), 'fire'), i(H), i('potion_strength', 1, null, i(S), 'drink'), i(V),
      i(X, 64), i(H), i(H), i(H), i(H), i(V), i(S), i(S), i(V),
      i(X, 64), i('splash_fire', 1, null, i(H), 'fire'), i(H), out('ender_pearl', 16, 'pearl'), out('steak', 64, 'food'), i(V), i(S), i(S), out(T, 1, 'totem'),
    ],
    rules: { es: ['3 tótems', '64 manzanas doradas y 128 frascos de experiencia', '18 de Curación, 6 de Fuerza y 6 de Velocidad', 'Sin perlas, comida ni Empuje'], en: ['3 totems', '64 golden apples and 128 bottles of experience', '18 Healing, 6 Strength and 6 Speed', 'No pearls, food or Knockback'] },
  },
  sword: {
    armor: cut(set('diamond', { p: 4, u: 3 }), { p: 3, u: 3 }), off: null,
    slots: [
      i('diamond_sword', 1, { s: 5, kb: 1, u: 3 }, i('diamond_sword', 1, { sw: 3, u: 3 }), 'sword'), null, null, null, null, null, null, out('golden_apple', 8, 'food'), out('steak', 64, 'food'),
      ...Array(27).fill(null),
    ],
    rules: { es: ['Armadura de diamante con Protección III', 'Espada de diamante con Barrido III', 'Sin Filo, Empuje ni Aspecto ígneo', 'Sin comida: en Sword no se pasa hambre'], en: ['Diamond armor with Protection III', 'Diamond sword with Sweeping Edge III', 'No Sharpness, Knockback or Fire Aspect', 'No food: nobody goes hungry in Sword'] },
  },
};

let mode = 'crystal';
let ranked = false;
let playing;

export function kits() {
  $('#kits .tools').replaceChildren(
    choice({ label: t('mode.pick'), value: mode, options: MODES.map((m) => ({ id: m, text: t(m), icon: MODE_ITEM[m] })), pick: (m) => ((mode = m), (ranked = false), $('#kits .which').set('any'), lay(true)) }),
    choice({ label: t('kits.rules'), value: ranked ? 'ranked' : 'any', cls: 'which', options: [{ id: 'any', text: t('kits.any') }, { id: 'ranked', text: t('kits.ranked') }], pick: (w) => turn(w === 'ranked', true) }),
  );
  lay();
  // the first time it is seen it shows what it does by itself
  new IntersectionObserver((list, me) => {
    if (!list[0].isIntersecting) return;
    me.disconnect();
    playing = setTimeout(() => !ranked && $('#kits .which').set('ranked', true), 1500);
  }, { threshold: 0.6 }).observe($('#kits .bag'));
}

const what = (x) => {
  const m = x.id.match(/^(netherite|diamond)_(helmet|chestplate|leggings|boots)$/);
  const base = m ? `${say(N[m[2]])} ${lang === 'es' ? `de ${m[1] === 'diamond' ? 'diamante' : 'netherita'}` : ''}`.trim() : say(N[x.id]);
  return m && lang !== 'es' ? `${m[1] === 'diamond' ? 'Diamond' : 'Netherite'} ${base}` : base;
};
const enchants = (e) => Object.entries(e ?? {}).filter(([, l]) => l).map(([k, l]) => `${say(E[k])}${k === 'm' ? '' : ` ${R[l]}`}`);

function cell(x) {
  if (!x) return h('span', { class: 'cell' });
  const c = h('button', { type: 'button', class: `cell full${x.to === undefined ? '' : x.to ? ' turns' : ' goes'}` }, h('span', { class: `thing${/^netherite_(h|c|l|b)/.test(x.id) ? ' dusk' : ''}` }, item(x.id, 48), x.n > 1 ? h('b', null, String(x.n)) : null));
  c.x = x;
  c.addEventListener('pointerenter', () => point(c));
  c.addEventListener('focus', () => point(c));
  c.addEventListener('click', () => point(c));
  c.addEventListener('pointerleave', () => point(null));
  c.addEventListener('blur', () => point(null));
  return c;
}

/** What an item is, in the plate beside the bag. */
function point(c) {
  const box = $('#kits .about');
  for (const e of $$('#kits .cell.at')) e.classList.remove('at');
  if (!c) return box.replaceChildren(h('p', null, t('kits.hint')));
  c.classList.add('at');
  const x = ranked && c.x.to ? c.x.to : c.x;
  const change = c.x.to !== undefined;
  box.replaceChildren(h('h4', null, item(x.id, 24), `${what(x)}${x.n > 1 ? ` ×${x.n}` : ''}`), ...enchants(x.ench).map((l) => h('p', { class: 'ench' }, l)), change ? h('p', { class: c.x.to ? 'turn' : 'out' }, `${t(c.x.to ? 'kits.turn' : 'kits.out')}: ${OUT[c.x.why][lang]}`) : '');
}

function lay(asked) {
  const k = KITS[mode];
  const bag = $('#kits .bag');
  bag.dataset.m = mode;
  const grid = (from, to) => k.slots.slice(from, to).map(cell);
  bag.replaceChildren(
    h('div', { class: 'worn' }, k.armor.map(cell), k.off ? cell(k.off) : h('span', { class: 'cell' })),
    h('div', { class: 'store' }, grid(9, 36)), h('div', { class: 'belt' }, grid(0, 9)));
  if (asked && !still.matches) $$('.cell', bag).forEach((c, n) => c.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: n * 7, easing: GLIDE, fill: 'backwards' }));
  $('#kits .rules').replaceChildren(h('h3', null, t('kits.rules')), h('ul', null, k.rules[lang].map((r) => h('li', null, r))), h('p', null, t('kits.order')), h('p', { class: 'source' }, t('kits.source')));
  point(null);
  turn(ranked, false);
}

/** Into ranked: what goes burns away, what changes turns over; and back. */
function turn(on, told) {
  if (told) clearTimeout(playing);
  ranked = on;
  const bag = $('#kits .bag');
  bag.classList.toggle('ranked', on);
  $$('.cell.full', bag).filter((c) => c.x.to !== undefined).forEach((c, n) => {
    const thing = $('.thing', c);
    const x = on && c.x.to ? c.x.to : c.x;
    const put = () => ($('img', thing).src = `assets/items/${x.id}.png`);
    for (const a of thing.getAnimations()) a.cancel();
    if (still.matches || !told) {
      put();
      thing.style.opacity = on && c.x.to === null ? 0 : 1;
      return;
    }
    const delay = n * 90;
    if (c.x.to === null) {
      thing.style.opacity = on ? 0 : 1;
      thing.animate(on
        ? [{ opacity: 1, transform: 'none', filter: 'none' }, { opacity: 1, transform: 'scale(1.16) rotate(-4deg)', filter: 'brightness(2.2) sepia(1) saturate(4) hue-rotate(-25deg)', offset: 0.35 }, { opacity: 0, transform: 'translateY(-16px) scale(.7) rotate(9deg)', filter: 'brightness(.4) blur(3px)' }]
        : [{ opacity: 0, transform: 'translateY(-16px) scale(.7)' }, { opacity: 1, transform: 'none' }], { duration: on ? 620 : 380, delay, easing: 'ease-out', fill: 'backwards' });
      if (on) setTimeout(() => embers(c), delay + 180);
    } else {
      thing.style.opacity = 1;
      const a = thing.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(90deg)' }], { duration: 190, delay, easing: 'ease-in', fill: 'both' });
      a.onfinish = () => {
        put();
        a.cancel();
        thing.animate([{ transform: 'rotateY(-90deg)', filter: 'brightness(3)' }, { transform: 'rotateY(0)', filter: 'none' }], { duration: 420, easing: GLIDE });
      };
    }
  });
}

function embers(c) {
  for (let n = 0; n < 7; n++) {
    const e = h('i', { class: 'ember', 'aria-hidden': 'true' });
    c.append(e);
    const [x, y] = [(Math.random() - 0.5) * 46, -18 - Math.random() * 40];
    e.animate([{ opacity: 1, transform: 'translate(0,0) scale(1)' }, { opacity: 0, transform: `translate(${x}px,${y}px) scale(.2)` }], { duration: 500 + Math.random() * 420, easing: 'ease-out' }).onfinish = () => e.remove();
  }
}
