/** The champion at the top of the page, and the boards: three on their feet, everyone else in rows that trade places as games end. */
import { $, $$, GLIDE, SPRING, called, choice, dressHead, edition, flash, follow, form, h, head, item, MODE_ITEM, name, place, run, still, tier } from './dom.js';
import { figure } from './figure.js';
import { wave } from './geode.js';
import { ago, pct, ratio, t } from './i18n.js';
import { MODES, TIERS, TOP_TIER, board, games, stat, state } from './store.js';

export const ACCENT = { all: ['#B056FF', '#5B2EB8'], crystal: ['#B056FF', '#5B2EB8'], nethpot: ['#FF4F70', '#8A1E46'], sword: ['#35BDF5', '#1F4FA8'] };
export const METAL = ['#FFCF5A', '#DCE1EE', '#E6A46A'];
const LIGHT = { all: '#C98BFF', crystal: '#C98BFF', nethpot: '#FF7F97', sword: '#7FD8FF' };

// ---------------------------------------------------------------------------------------------- number one

let champion;
let eye;
export function hero(open) {
  const top = board('ranked', 'all')[0];
  const box = $('#inicio');
  const word = $('.name', box);
  const who = top?.p;
  const changed = champion != null && champion !== who?.id;
  if (champion !== who?.id || word.dataset.n !== (who ? name(who) : '')) {
    const text = who ? name(who) : t('hero.none');
    word.dataset.n = who ? name(who) : '';
    word.setAttribute('aria-label', text);
    for (const layer of $$('b', word)) layer.replaceChildren(...[...text].map((c, i) => h('i', { style: { '--i': i } }, c === ' ' ? '\u00a0' : c)));
    fit();
    const f = figure($('canvas', box), { skin: who?.sk, slim: who?.sl, pose: who?.pose || 'idle', rim: ACCENT.all[0], drag: true, zoom: 0.9, low: 19.5 });
    if (champion == null || changed) f.fall(changed ? 0 : 250);
    if (changed) {
      setTimeout(() => f.play('win', 4200), 700);
      wave(innerWidth / 2, innerHeight * 0.55, 2.4);
    }
    box.classList.remove('land');
    void box.offsetWidth;
    box.classList.add('land');
  }
  champion = who?.id ?? null;
  const s = top?.s;
  run($('[data-v=climb]', box), s?.climb ?? 0);
  run($('[data-v=wins]', box), s?.wins ?? 0);
  run($('[data-v=rate]', box), Math.round((s?.rate ?? 0) * 100), { say: (n) => `${Math.round(n)} %` });
  run($('[data-v=best]', box), s?.best ?? 0);
  const b = $('.champion-tier', box);
  b.replaceChildren(...(s ? [tier(s.tier, true), h('span', null, t(s.mode))] : []));
  const go = $('.see', box);
  go.hidden = !who?.n;
  go.onclick = () => open(who);
  // the name keeps clear of what is under it, whatever comes to be written there
  if (!eye) (eye = new ResizeObserver(() => fit())).observe($('.champion', box));
}

/** The name as wide as the page allows, whatever its length, and always clear of the numbers under it. */
function fit() {
  const word = $('#inicio .name');
  const stage = word.parentElement;
  const wide = stage.clientWidth;
  const phone = innerWidth <= 760;
  const floor = $('#inicio .champion').offsetTop;
  word.style.fontSize = '100px';
  word.style.letterSpacing = '';
  const w = $('b', word).scrollWidth || 1;
  let size = Math.max(56, Math.min((wide / w) * 98, innerHeight * 0.5, Math.max(innerWidth * 0.34, innerHeight * 0.26), phone ? 999 : (floor - 124) / 0.8));
  // browsers that draw without a graphics card smear gradient letters a little over 324 px: stay out of there
  if (size > 318 && size < 400) size = 318;
  word.style.fontSize = `${size}px`;
  word.style.top = phone ? '' : `${floor - 24 - size * 0.4 - stage.clientHeight / 2}px`;
  // a short name opens up, so that whoever stands in front does not hide it
  const n = word.dataset.n?.length ?? 0;
  const room = wide * 0.94 - (w * size) / 100;
  if (n > 1 && room > 0) word.style.letterSpacing = `${Math.min(size * 0.5, room / n)}px`;
}
addEventListener('resize', fit);
document.fonts?.ready.then(() => $('#inicio .name') && fit());

export function counters() {
  const n = state.now;
  const today = state.totals?.days?.at(-1);
  const isToday = today && today[0] === new Intl.DateTimeFormat('sv', { timeZone: 'America/Guayaquil' }).format(new Date());
  const v = { on: n.on, fight: n.live.length * 2 + Object.values(n.sand).reduce((a, s) => a + (s[0] ?? 0), 0), queue: n.queue.reduce((a, q) => a + q[2], 0), games: isToday ? today[1] : 0, kills: isToday ? today[4] : 0 };
  for (const [k, x] of Object.entries(v)) run($(`#inicio [data-now=${k}]`), n.up || k === 'games' || k === 'kills' ? x : 0);
}

// ---------------------------------------------------------------------------------------------- the boards

const view = { kind: 'ranked', mode: 'all', ed: 'all', on: false };
let tint;
let open;
let pods;

export function ranking(opened, tinted) {
  open = opened;
  tint = tinted;
  const tools = $('#ranking .tools');
  tools.replaceChildren(
    choice({ label: t('mode.pick'), value: view.mode, cls: 'modes', options: [{ id: 'all', text: t('all') }, ...MODES.map((m) => ({ id: m, text: t(m), icon: MODE_ITEM[m] }))], pick: (m) => look({ mode: m }) }),
    choice({ label: t('kind.pick'), value: view.kind, options: [{ id: 'ranked', text: t('rank.ranked') }, { id: 'sand', text: t('rank.sand') }], pick: (k) => look({ kind: k }) }),
    h('div', { class: 'chips' },
      ...['all', 'java', 'bedrock'].map((e) => h('button', { type: 'button', class: 'chip', 'data-ed': e, 'aria-pressed': view.ed === e, onclick: () => look({ ed: e }) }, t(`f.${e}`))),
      h('button', { type: 'button', class: 'chip on', 'data-on': '', 'aria-pressed': view.on, onclick: () => look({ on: !view.on }) }, t('f.on'))),
  );
  const podium = $('#ranking .podium');
  podium.replaceChildren(...[1, 0, 2].map((i) => h('div', { class: `step s${i + 1}`, 'data-i': i })));
  pods = [];
  rows();
}

/** Looks at another board. Also asked for from elsewhere on the page. */
export function look(change) {
  const moved = change.mode && change.mode !== view.mode;
  Object.assign(view, change);
  for (const c of $$('#ranking [data-ed]')) c.setAttribute('aria-pressed', c.dataset.ed === view.ed);
  $('#ranking [data-on]')?.setAttribute('aria-pressed', view.on);
  $('#ranking .modes')?.set(view.mode);
  if (moved) {
    tint(view.mode);
    const r = $('#ranking .tools').getBoundingClientRect();
    wave(r.left + r.width / 2, r.top + r.height / 2, 0.9);
  }
  rows(true);
}
export const looking = () => view.mode;

const COLS = {
  ranked: ['tier', 'points', 'record', 'rate', 'kd', 'streak', 'form'],
  sand: ['kills', 'deaths', 'kd', 'streak', 'best'],
};

export function rows(asked, news) {
  if (!open) return;
  const all = board(view.kind, view.mode).filter(({ p }) => (view.ed === 'all' || !!p.be === (view.ed === 'bedrock')) && (!view.on || p.on));
  const filtered = view.ed !== 'all' || view.on;
  podium(all.slice(0, 3), asked);
  const table = $('#ranking .rows');
  const empty = $('#ranking .empty');
  empty.hidden = all.length > 0;
  empty.replaceChildren(...(all.length ? [] : [h('p', null, t(filtered ? 'f.none' : 'f.empty')), filtered ? h('button', { type: 'button', class: 'quiet', onclick: () => look({ ed: 'all', on: false }) }, t('f.clear')) : null].filter(Boolean)));
  const heads = $('#ranking .cols');
  heads.dataset.kind = table.dataset.kind = view.kind;
  heads.hidden = all.length < 4;
  heads.replaceChildren(h('span', { class: 'n' }, '#'), h('span', null, t('c.player')), ...COLS[view.kind].map((c) => h('span', { class: `c-${c}` }, t(`c.${c}`))));
  follow(table, all.slice(3), {
    key: ({ p }) => `${view.kind}${p.id}`,
    make: ({ p }) => {
      const row = h('button', { type: 'button', class: 'row', role: 'listitem', onclick: () => open(state.players.get(p.id)) },
        h('span', { class: 'n' }), h('span', { class: 'who' }, head(p, 38), h('span', { class: 'id' }, h('b'), h('small'))),
        ...COLS[view.kind].map((c) => h('span', { class: `c c-${c}`, 'data-c': c, 'data-l': t(`c.${c}`) })));
      return row;
    },
    sync: (row, { p, s, rank }) => {
      const n = $('.n', row);
      if (row.rank_ && rank < row.rank_ && news) flash(row);
      row.rank_ = rank;
      n.textContent = rank;
      dressHead($('.head', row), p);
      $('.id b', row).textContent = name(p);
      const small = $('.id small', row);
      small.replaceChildren(...[edition(p), whereabouts(p)].filter(Boolean));
      for (const cell of $$('.c', row)) fill(cell, p, s);
      if (news?.has(p.id)) flash(row);
    },
  });
}

/** Where a player is, in words. */
export function whereabouts(p) {
  const w = place(p);
  if (w === 'off') return h('span', null, t('at.off'));
  if (w === 'seen') return h('span', null, t('at.seen', { t: ago(p.seen * 1000) }));
  return h('span', { class: 'online' }, w.startsWith('sand:') ? t('at.sand', { m: t(w.slice(5)) }) : t(`at.${w}`));
}

function fill(cell, p, s) {
  const c = cell.dataset.c;
  const put = (text) => cell.textContent !== text && (cell.textContent = text);
  if (c === 'tier') {
    if (cell.tier_ !== s.tier + s.mode) ((cell.tier_ = s.tier + s.mode), cell.replaceChildren(tier(s.tier), view.mode === 'all' ? item(MODE_ITEM[s.mode], 24) : ''));
  } else if (c === 'points') {
    if (!cell.firstChild) cell.append(h('b'), h('i', { class: 'gauge' }, h('i')));
    run(cell.firstChild, view.mode === 'all' ? s.climb : s.points);
    cell.lastChild.firstChild.style.transform = `scaleX(${Math.min(1, s.points / 100)})`;
  } else if (c === 'record') put(`${s.wins} – ${s.losses}`);
  else if (c === 'rate') put(s.games ? pct(s.rate) : '–');
  else if (c === 'kd') put(ratio(s.kd));
  else if (c === 'form') cell.replaceChildren(form(games(p, view.mode)));
  else put(String(s[c] ?? 0));
}

function podium(top, asked) {
  const box = $('#ranking .podium');
  box.hidden = !top.length;
  for (const step of box.children) {
    const i = Number(step.dataset.i);
    const r = top[i];
    const was = pods[i];
    if (!r) {
      step.replaceChildren();
      step.classList.add('vacant');
      pods[i] = null;
      continue;
    }
    step.classList.remove('vacant');
    const { p, s } = r;
    if (!step.firstChild) {
      step.append(
        h('button', { type: 'button', class: 'stand' },
          h('canvas', { 'aria-hidden': 'true' }),
          h('span', { class: 'plinth' }, h('span', { class: 'place', 'aria-hidden': 'true' }, String(i + 1)),
            h('span', { class: 'pname' }, h('b'), h('small')),
            h('span', { class: 'ptier' }),
            h('span', { class: 'pmain' }, h('b'), h('small')),
            h('span', { class: 'pmore' }))));
      step.firstChild.style.setProperty('--metal', METAL[i]);
    }
    step.firstChild.onclick = () => open(state.players.get(p.id));
    step.firstChild.setAttribute('aria-label', `${i + 1}. ${name(p)}`);
    const f = figure($('canvas', step), { skin: p.sk, slim: p.sl, pose: i === 0 ? p.pose || 'guard' : p.pose || 'idle', rim: METAL[i], zoom: 1, low: 22.6 });
    if (was !== p.id) {
      f.fall((i === 0 ? 260 : i * 110) + (was == null ? 100 : 0));
      if (!still.matches) $('.plinth', step).animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 180 + i * 90, easing: GLIDE, fill: 'backwards' });
      if (was != null && !asked) setTimeout(() => f.play('win', 3000), 900);
    }
    pods[i] = p.id;
    called($('.pname b', step), p);
    $('.pname small', step).replaceChildren(...[edition(p), whereabouts(p)].filter(Boolean));
    $('.ptier', step).replaceChildren(...(view.kind === 'ranked' ? [tier(s.tier, true), view.mode === 'all' ? h('small', null, t(s.mode)) : null].filter(Boolean) : []));
    run($('.pmain b', step), view.kind === 'sand' ? s.kills : view.mode === 'all' ? s.climb : s.points);
    $('.pmain small', step).textContent = view.kind === 'sand' ? t('c.kills').toLowerCase() : t('points');
    const more = view.kind === 'sand' ? [[t('c.kd'), ratio(s.kd)], [t('c.best'), s.best]] : [[t('c.record'), `${s.wins} – ${s.losses}`], [t('c.rate'), s.games ? pct(s.rate) : '–']];
    $('.pmore', step).replaceChildren(...more.map(([k, v]) => h('span', null, h('small', null, k), h('b', null, String(v)))));
  }
}

/** A player climbed a rank: their figure celebrates wherever it is. */
export function cheer(id) {
  pods?.forEach((p, i) => p === id && $(`#ranking .s${i + 1} canvas`)?.figure?.play('win', 4000));
  if (champion === id) $('#inicio canvas')?.figure?.play('win', 4000);
}

export { LIGHT, SPRING, TIERS, TOP_TIER, stat };
