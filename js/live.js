/** What is happening right now: the games being played, the three sandboxes, and everything the server tells as it happens. */
import { $, $$, GLIDE, MODE_ITEM, SPRING, called, dressHead, follow, h, head, item, name, run, still, tier } from './dom.js';
import { wave } from './geode.js';
import { ago, clock, mapName, t } from './i18n.js';
import { MODES, TIERS, board, state } from './store.js';

let open;
const who = (id, n) => state.players.get(id) ?? { id, n };
const person = (id, n) => h('button', { type: 'button', class: 'person', onclick: () => state.players.get(id)?.n && open(state.players.get(id)) }, n || name(state.players.get(id)));

/** "A killed B": the sentence of the language with people in it that can be opened. */
function sentence(key, parts) {
  return t(key).split(/(\{\w+\})/).filter(Boolean).map((s) => parts[s.slice(1, -1)] ?? s);
}

export function live(opened) {
  open = opened;
  $('#vivo .sands').replaceChildren(...MODES.map((m) => h('article', { class: 'sand', 'data-m': m },
    h('div', { class: 'view', style: { 'background-image': `url(assets/img/${m}.webp)` } }),
    h('header', null, item(MODE_ITEM[m], 48), h('div', null, h('h3', { 'data-t': `sand.${m}` }, t(`sand.${m}`)), h('p', { 'data-t': `sand.${m}Sub` }, t(`sand.${m}Sub`)))),
    h('p', { class: 'inside' }), h('p', { class: 'king' }))));
  setInterval(second, 1000);
  refresh();
}

export function refresh() {
  if (!open) return;
  matches();
  sands();
  feed();
}

// ---------------------------------------------------------------------------------------------- games

function matches() {
  const list = state.now.live ?? [];
  const none = $('#vivo .nogames');
  none.hidden = list.length > 0;
  if (!list.length) {
    const off = !state.now.up;
    none.replaceChildren(h('b', null, t(off ? 'live.off' : 'live.none')), h('span', null, t(off ? 'live.offSub' : 'live.noneSub', { t: state.at ? ago(state.at) : '' })));
  }
  follow($('#vivo .games'), list, { key: (g) => g.id, make: card, sync: dressCard });
}

function card(g) {
  const side = (i) => {
    const p = who(g.p[i], g.n[i]);
    return h('button', { type: 'button', class: `side ${i ? 'b' : 'a'}`, onclick: () => state.players.get(g.p[i])?.n && open(state.players.get(g.p[i])) },
      head(p, 64), called(h('b'), { n: g.n[i] }), g.r ? tier(g.tier[i]) : null, g.test?.[i] ? h('em', null, t('live.test')) : null);
  };
  return h('article', { class: 'match', 'data-m': g.m },
    h('header', null, item(MODE_ITEM[g.m], 32), h('b', null, t(g.m)), h('span', null, t(g.r ? 'e.ranked' : 'e.unranked')), h('span', { class: 'map' }, mapName(g.map))),
    h('div', { class: 'duel' }, side(0), h('div', { class: 'score' }, h('b', { 'data-i': 0 }, '0'), h('i', null, '–'), h('b', { 'data-i': 1 }, '0')), side(1)),
    h('footer', null, h('span', { class: 'phase' }), h('span', { class: 'time' }), h('span', { class: 'eyes' })));
}

function dressCard(e, g) {
  e.game_ = g;
  for (const b of $$('.score b', e)) {
    const v = String(g.s[b.dataset.i]);
    if (b.textContent !== v) {
      const scored = b.seen_ && Number(v) > 0;
      b.textContent = v;
      if (scored && !still.matches) {
        b.animate([{ transform: 'scale(2.3)', filter: 'brightness(2.4)' }, { transform: 'scale(1)', filter: 'none' }], { duration: 700, easing: SPRING });
        const r = b.getBoundingClientRect();
        if (r.top > 0 && r.top < innerHeight) wave(r.left + r.width / 2, r.top + r.height / 2, 1.6);
      }
    }
    b.seen_ = true;
  }
  e.classList.toggle('fighting', g.ph === 'fight');
  $('.phase', e).textContent = g.ph === 'fight' ? t('live.round', { n: g.rd }) : t(`ph.${g.ph}`);
  $('.eyes', e).textContent = g.w ? t('live.watch', { n: g.w }) : '';
  time(e);
}
const time = (e) => ($('.time', e).textContent = e.game_.ph === 'fight' ? clock(Math.max(0, (Date.now() - (state.skew ?? 0) - e.game_.at) / 1000)) : '');

function second() {
  if (document.hidden) return;
  $$('#vivo .match').forEach(time);
  if (new Date().getSeconds() % 20 === 0) {
    for (const s of $$('#vivo .feed time')) s.textContent = ago(Number(s.dataset.at));
  }
}

// ---------------------------------------------------------------------------------------------- sandboxes

function sands() {
  for (const e of $$('#vivo .sand')) {
    const m = e.dataset.m;
    const [n = 0] = state.now.sand?.[m] ?? [];
    const on = state.now.up && n > 0;
    e.classList.toggle('busy', on);
    $('.inside', e).textContent = on ? t('sand.in', { n }) : t('sand.empty');
    const king = board('sand', m)[0];
    const box = $('.king', e);
    if (king?.s.kills) {
      if (box.king_ !== king.p.id + king.s.kills) {
        box.king_ = king.p.id + king.s.kills;
        box.replaceChildren(h('small', null, t('sand.king')), head(king.p, 24), person(king.p.id, king.p.n), h('b', null, String(king.s.kills)));
      }
    } else box.replaceChildren();
  }
}

// ---------------------------------------------------------------------------------------------- what happened

const ICON = { sword: 'diamond_sword', arrow: 'bow', crystal: 'end_crystal', anchor: 'respawn_anchor' };

export function line(e) {
  const [a, b] = [person(e.a, e.an), e.b && person(e.b, e.bn)];
  if (e.k === 'kill') {
    return { icon: ICON[e.how] ?? MODE_ITEM[e.m], text: [...sentence('e.kill', { a, b }), e.how ? ` ${t(`e.how.${e.how}`)}` : ''], tags: [`Sandbox ${t(e.m)}`, e.st >= 3 ? t('e.streak', { n: e.st }) : null] };
  }
  if (e.k === 'rank') return { icon: 'totem', text: sentence('e.rank', { a, t: tier(e.tier) }), tags: [t(e.m)], big: true };
  return { icon: MODE_ITEM[e.m], text: [...sentence('e.game', { a, b }), ` ${e.s}`], tags: [`${t(e.r ? 'e.ranked' : 'e.unranked')} ${t(e.m)}`, mapName(e.map), e.r && e.da ? `+${e.da}` : null, e.left ? t('e.left') : null] };
}

function feed() {
  const list = [...state.feed].reverse().slice(0, 14);
  $('#vivo .nofeed').hidden = list.length > 0;
  follow($('#vivo .feed'), list, {
    key: (e) => `${e.t}${e.k}${e.a}`,
    make: (e) => {
      const l = line(e);
      return h('li', { class: l.big ? 'big' : '', 'data-m': e.m }, item(l.icon, 32), h('p', null, h('span', null, l.text), h('small', null, l.tags.filter(Boolean).map((x) => h('span', null, x)), h('time', { 'data-at': e.t }, ago(e.t)))));
    },
  });
}

/** News while one is looking somewhere else: a slip that comes in at the corner. */
export function news(events) {
  for (const e of events) {
    const worth = e.k === 'rank' || (e.k === 'game' && e.r) || (e.k === 'kill' && e.st >= 5 && e.st % 5 === 0);
    wave(innerWidth * (0.25 + Math.random() * 0.5), innerHeight * (0.3 + Math.random() * 0.4), e.k === 'rank' ? 2.6 : 1.1);
    if (worth) toast(e);
  }
}

function toast(e) {
  const box = $('.toasts');
  const l = line(e);
  const p = who(e.a, e.an);
  const slip = h('div', { class: `toast ${e.k}`, 'data-m': e.m, role: 'status' }, head(p, 44), h('p', null, h('span', null, l.text), h('small', null, l.tags.filter(Boolean).map((x) => h('span', null, x)))), h('button', { type: 'button', class: 'x', 'aria-label': t('p.close'), onclick: () => leave() }, '×'));
  let timer;
  const leave = () => {
    clearTimeout(timer);
    if (still.matches) return slip.remove();
    slip.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(40px)' }], { duration: 260, easing: 'ease-in' }).onfinish = () => slip.remove();
  };
  const wait = () => (timer = setTimeout(leave, e.k === 'rank' ? 9000 : 6000));
  slip.addEventListener('pointerenter', () => clearTimeout(timer));
  slip.addEventListener('pointerleave', wait);
  while (box.children.length > 2) box.firstChild.remove();
  box.append(slip);
  if (!still.matches) slip.animate([{ opacity: 0, transform: 'translateX(60px)' }, { opacity: 1, transform: 'none' }], { duration: 560, easing: GLIDE });
  wait();
}

export { TIERS, dressHead, run };
