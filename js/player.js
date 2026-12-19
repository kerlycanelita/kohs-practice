/** A player on their own, two players face to face, and the box that finds anyone by name. */
import { $, $$, GLIDE, MODE_ITEM, called, copy, edition, follow, form, h, head, item, name, run, still, tier } from './dom.js';
import { MARK, climbed, hint, hush } from './charts.js';
import { figure } from './figure.js';
import { tint } from './geode.js';
import { ACCENT, LIGHT, looking, whereabouts } from './ranking.js';
import { ago, day, mapName, moment, num, pct, ratio, t } from './i18n.js';
import { MODES, TIERS, TOP_TIER, climb, find, games, maps, path, rivals, sand, stat, state } from './store.js';

const box = () => $('#player');
let shown = null;
let tab;

const best = (p) => stat(p, 'all').mode;

// ---------------------------------------------------------------------------------------------- one

export function profile(wanted) {
  const p = find(wanted);
  shown = { wanted, id: p?.id };
  const d = box();
  const body = $('.sheet', d);
  if (!p) {
    body.replaceChildren(h('div', { class: 'nobody' }, h('canvas', { 'aria-hidden': 'true' }), h('h2', null, t('p.none', { n: wanted })), h('p', null, t('p.noneSub')), h('button', { type: 'button', class: 'solid', onclick: () => seek() }, t('search'))));
    raise();
    figure($('canvas', body), { skin: 'assets/brand/zyme.png', pose: 'beaten', rim: '#B056FF' });
    return;
  }
  tab = best(p);
  const metal = LIGHT[tab];
  body.replaceChildren(
    h('div', { class: 'portrait' },
      h('canvas', { title: t('p.drag') }),
      h('div', { class: 'called' }, called(h('h2'), p), h('p', { class: 'where' })),
      h('div', { class: 'acts' }, h('button', { type: 'button', class: 'solid', onclick: () => seek((o) => (location.hash = `#/vs/${p.n}/${o.n}`), t('v.pick', { n: p.n })) }, h('span', null, t('p.compare'))), h('button', { type: 'button', class: 'quiet', onclick: (e) => copy(location.href, e.currentTarget) }, h('span', null, t('p.copy'))))),
    h('div', { class: 'facts' },
      h('div', { class: 'cards' }, MODES.map((m) => h('button', { type: 'button', class: 'mcard', 'data-m': m, onclick: () => choose(m) }))),
      h('section', { class: 'part climbing' }, h('header', null, h('h3', null, t('p.path')), h('p', null, t('p.pathSub'))), h('div', { class: 'chart' })),
      h('section', { class: 'part forming' }, h('header', null, h('h3', null, t('p.form')), h('p', null, t('p.formSub'))), h('div', { class: 'formline' })),
      h('section', { class: 'part sanding' }, h('header', null, h('h3', null, t('p.sand'))), h('div', { class: 'sandrow' })),
      h('div', { class: 'twin' }, h('section', { class: 'part' }, h('header', null, h('h3', null, t('p.rivals'))), h('ol', { class: 'rivals' })), h('section', { class: 'part' }, h('header', null, h('h3', null, t('p.maps'))), h('ul', { class: 'mapsof' }))),
      h('section', { class: 'part' }, h('header', null, h('h3', null, t('p.history'))), h('ol', { class: 'history' }))),
  );
  raise();
  const f = figure($('.portrait canvas', body), { skin: p.sk, slim: p.sl, pose: p.pose || 'idle', rim: metal, drag: true, zoom: 0.96, low: 19.6 });
  f.fall(120);
  put(p);
}

function choose(m) {
  tab = m;
  const p = state.players.get(shown?.id);
  if (!p) return;
  tint(...ACCENT[m]);
  $('.portrait canvas', box())?.figure?.set({ rim: LIGHT[m] });
  $('.climbing .chart', box()).drawn_ = false;
  put(p);
}

/** Everything that can change while one looks. */
function put(p) {
  const d = box();
  d.dataset.m = tab;
  $('.where', d).replaceChildren(...[edition(p), whereabouts(p), p.first ? h('span', null, t('p.since', { t: day(p.first * 1000, true) })) : null].filter(Boolean));
  for (const c of $$('.mcard', d)) {
    const m = c.dataset.m;
    const s = stat(p, m);
    c.setAttribute('aria-pressed', m === tab);
    const played = s.games || s.climb;
    const left = s.tier === TOP_TIER ? t('p.top') : s.points >= 100 ? t('p.test', { t: TIERS[s.tier + 1] }) : t('p.next', { n: 100 - s.points, t: TIERS[s.tier + 1] });
    if (!c.firstChild) c.append(h('header', null, item(MODE_ITEM[m], 32), h('b', null, t(m))), h('span', { class: 'mt' }), h('span', { class: 'meter' }, h('i')), h('small'), h('dl'));
    $('.mt', c).replaceChildren(...(played ? [tier(s.tier, true), h('b', null, String(s.points))] : [h('em', null, t('p.unplayed'))]));
    $('.meter i', c).style.transform = `scaleX(${Math.min(1, s.points / 100)})`;
    $('small', c).textContent = played ? left : '';
    $('dl', c).replaceChildren(...(played ? [['c.record', `${s.wins} – ${s.losses}`], ['c.rate', s.games ? pct(s.rate) : '–'], ['c.kd', ratio(s.kd)], ['c.best', String(s.best)]].map(([k, v]) => h('div', null, h('dt', null, t(k)), h('dd', null, v))) : []));
  }
  const list = games(p, tab);
  const steps = path(p, tab);
  const chart = $('.climbing .chart', d);
  $('.climbing', d).classList.toggle('none', !list.length);
  if (list.length) climbed(chart, steps, MARK[tab]);
  else chart.replaceChildren(h('p', { class: 'nodata' }, t('p.noGames')));
  bump($('.formline', d), list);
  $('.forming', d).hidden = !list.length;
  const sandy = MODES.map((m) => [m, sand(p, m)]).filter(([, s]) => s.kills + s.deaths);
  $('.sanding', d).hidden = !sandy.length;
  $('.sandrow', d).replaceChildren(...sandy.map(([m, s]) => h('div', { 'data-m': m }, h('header', null, item(MODE_ITEM[m], 32), h('b', null, t(m))), h('dl', null, [['c.kills', num(s.kills)], ['c.deaths', num(s.deaths)], ['c.kd', ratio(s.kd)], ['c.best', String(s.best)]].map(([k, v]) => h('div', null, h('dt', null, t(k)), h('dd', null, v)))))));
  const foes = rivals(p).slice(0, 6);
  $('.rivals', d).replaceChildren(...(foes.length ? foes.map((r) => {
    const o = find(r.name);
    return h('li', null, h('button', { type: 'button', disabled: !o, onclick: () => o && (location.hash = `#/vs/${p.n}/${o.n}`) }, head(o, 30), h('b', null, r.name || t('hidden')), split(r.won, r.lost)));
  }) : [h('li', { class: 'nodata' }, t('p.noGames'))]));
  const played = maps(p);
  $('.mapsof', d).replaceChildren(...(played.length ? played.map((r) => h('li', null, h('b', null, mapName(r.map)), split(r.won, r.n - r.won))) : [h('li', { class: 'nodata' }, t('p.noGames'))]));
  const all = games(p);
  follow($('.history', d), all.length ? all : [], {
    key: (g) => g.t + g.m,
    make: (g) => h('li', { class: g.won ? 'won' : 'lost' }, item(MODE_ITEM[g.m], 32), h('span', { class: 'res' }, t(g.won ? 'p.won' : 'p.lost')), h('span', { class: 'sc' }, `${g.mine} – ${g.theirs}`),
      h('span', { class: 'vs' }, `${t('versus')} `, h('b', null, g.rival || t('hidden')), ' ', tier(g.tier)), h('span', { class: 'mp' }, mapName(g.map)), h('span', { class: 'dl' }, g.left ? t('p.leftGame') : '', h('b', null, `${g.delta >= 0 ? '+' : '−'}${Math.abs(g.delta)}`)), h('time', null, moment(g.t))),
  });
  if (!all.length) $('.history', d).replaceChildren(h('li', { class: 'nodata' }, t('p.noGames')));
}

/** Won against lost as one bar in two, with both numbers. */
const split = (a, b) => h('span', { class: 'split' }, h('span', null, String(a)), h('i', { style: { '--a': a + b ? a / (a + b) : 0.5 } }), h('span', null, String(b)));

/** Each game a bar: up when won, down when lost, as long as the points it moved. */
function bump(line, list) {
  const last = [...list].slice(0, 30).reverse();
  const max = Math.max(10, ...last.map((g) => Math.abs(g.delta)));
  line.replaceChildren(...last.map((g, i) => {
    const e = h('button', { type: 'button', class: g.won ? 'w' : 'l', style: { '--h': Math.max(0.16, Math.abs(g.delta) / max), '--d': `${i * 18}ms` }, 'aria-label': `${t(g.won ? 'win' : 'loss')} ${g.rival} ${g.delta}` });
    const show = () => {
      const r = e.getBoundingClientRect();
      hint(r.left + r.width / 2, r.top, `${t(g.won ? 'win' : 'loss')} ${g.mine} – ${g.theirs}`, `${t('versus')} ${g.rival || t('hidden')} (${g.delta >= 0 ? '+' : '−'}${Math.abs(g.delta)})`, moment(g.t));
    };
    e.addEventListener('pointerenter', show);
    e.addEventListener('focus', show);
    e.addEventListener('pointerleave', hush);
    e.addEventListener('blur', hush);
    return e;
  }));
}

// ---------------------------------------------------------------------------------------------- two

export function versus(na, nb) {
  const [a, b] = [find(na), find(nb)];
  if (!a || !b) return profile(a ? nb : na);
  shown = { vs: [a.id, b.id] };
  const d = box();
  d.dataset.m = 'all';
  const side = (p, c) => h('div', { class: `corner ${c}` }, h('canvas', { 'aria-hidden': 'true' }), h('button', { type: 'button', class: 'called', onclick: () => (location.hash = `#/p/${p.n}`) }, called(h('h2'), p), h('p', { class: 'where' }, edition(p), whereabouts(p))));
  $('.sheet', d).replaceChildren(h('div', { class: 'ring' }, side(a, 'a'), h('div', { class: 'between' }, h('b', { class: 'vsmark' }, 'VS'), h('p', { class: 'met' }), h('button', { type: 'button', class: 'quiet', onclick: () => seek((o) => (location.hash = `#/vs/${a.n}/${o.n}`), t('v.pick', { n: a.n })) }, h('span', null, t('v.swap')))), side(b, 'b')), h('div', { class: 'scales' }), h('section', { class: 'part' }, h('ol', { class: 'history duo' })));
  raise();
  const [ca, cb] = $$('.corner canvas', d);
  figure(ca, { skin: a.sk, slim: a.sl, pose: a.pose || 'guard', yaw: (a.pose || 'guard') === 'guard' ? 1.16 : 0.42, rim: '#B056FF', follow: false, zoom: 0.92, low: 19.4 }).fall(80);
  figure(cb, { skin: b.sk, slim: b.sl, pose: b.pose || 'guard', yaw: -0.42, rim: '#35BDF5', follow: false, zoom: 0.92, low: 19.4 }).fall(240);
  weigh(a, b);
}

function weigh(a, b) {
  const d = box();
  const met = games(a).filter((g) => g.rival === b.n);
  const won = met.filter((g) => g.won).length;
  $('.met', d).replaceChildren(...(met.length ? [h('span', { class: 'tally' }, h('b', null, String(won)), h('i', null, '–'), h('b', null, String(met.length - won))), h('small', null, t(met.length === 1 ? 'v.met1' : 'v.met', { n: met.length }))] : [h('small', null, t('v.never'))]));
  const rows = [];
  for (const m of MODES) rows.push([t(m), climb(a, m), climb(b, m), (p) => (p.m?.[m] ? tier(p.m[m][0]) : h('span', null, '–')), MODE_ITEM[m]]);
  const [sa, sb, ka, kb] = [stat(a, 'all'), stat(b, 'all'), sand(a, 'all'), sand(b, 'all')];
  rows.push([t('v.wins'), sa.wins, sb.wins], [t('v.rate'), sa.rate, sb.rate, null, null, pct], [t('c.kd'), sa.kd, sb.kd, null, null, ratio], [t('c.best'), sa.best, sb.best], [`Sandbox · ${t('c.kills')}`, ka.kills, kb.kills], [`Sandbox · ${t('c.kd')}`, ka.kd, kb.kd, null, null, ratio]);
  $('.scales', d).replaceChildren(...rows.map(([label, x, y, dress, icon, say = (n) => num(n)], i) => {
    const max = Math.max(x, y, 1e-6);
    const end = (p, v, o, c) => h('span', { class: `end ${c}${v > o ? ' more' : ''}` }, h('b', null, dress ? dress(p) : say(v)), h('i', { style: { '--w': v / max, '--d': `${i * 50}ms` } }));
    return h('div', { class: 'scale' }, end(a, x, y, 'a'), h('span', { class: 'what' }, icon ? item(icon, 32) : null, label), end(b, y, x, 'b'));
  }));
  $('.history', d).replaceChildren(...met.map((g) => h('li', { class: g.won ? 'won' : 'lost' }, item(MODE_ITEM[g.m], 32), h('span', { class: 'res' }, g.won ? name(a) : name(b)), h('span', { class: 'sc' }, `${g.mine} – ${g.theirs}`), h('span', { class: 'mp' }, mapName(g.map)), h('time', null, moment(g.t)))));
  $('.history', d).parentElement.hidden = !met.length;
}

// ---------------------------------------------------------------------------------------------- opening and closing

function raise() {
  const d = box();
  if (!d.open) {
    d.showModal();
    document.documentElement.classList.add('still');
    if (!still.matches) $('.sheet', d).animate([{ opacity: 0, transform: 'translateY(46px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: GLIDE });
  } else if (!still.matches) $('.sheet', d).animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 380, easing: GLIDE });
  d.scrollTop = 0;
  const p = state.players.get(shown?.id);
  tint(...ACCENT[p ? tab : 'all']);
}
export function lower() {
  const d = box();
  shown = null;
  if (!d.open) return;
  const end = () => (d.close(), document.documentElement.classList.remove('still'), $$('canvas', d).forEach((c) => c.figure?.gone()));
  tint(...ACCENT[looking()]);
  if (still.matches) return end();
  $('.sheet', d).animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(30px)' }], { duration: 220, easing: 'ease-in' }).onfinish = end;
}

/** News of whoever is being looked at. */
export function renew(changed) {
  if (!shown) return;
  if (shown.vs) {
    if (shown.vs.some((id) => changed.has(id))) weigh(...shown.vs.map((id) => state.players.get(id)));
  } else if (shown.id && changed.has(shown.id)) put(state.players.get(shown.id));
  else if (!shown.id && find(shown.wanted)) profile(shown.wanted);
}
export const reopen = () => {
  if (shown?.vs) versus(...shown.vs.map((id) => state.players.get(id).n));
  else if (shown) profile(shown.wanted);
};

// ---------------------------------------------------------------------------------------------- anyone by name

export function seek(then = (p) => (location.hash = `#/p/${p.n}`), title = t('search')) {
  const d = $('#find');
  let list = [];
  let at = 0;
  const input = h('input', { type: 'text', placeholder: t('s.place'), 'aria-label': title, autocomplete: 'off', spellcheck: 'false', maxlength: '20', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'found' });
  const found = h('ul', { id: 'found', role: 'listbox' });
  const mark = () => [...found.children].forEach((li, i) => (li.setAttribute('aria-selected', i === at), i === at && li.scrollIntoView({ block: 'nearest' })));
  const go = (p) => (d.close(), then(p));
  const look = () => {
    const q = input.value.trim().toLowerCase();
    list = [...state.players.values()].filter((p) => p.n && p.n.toLowerCase().includes(q))
      .sort((a, b) => !!b.on - !!a.on || b.n.toLowerCase().startsWith(q) - a.n.toLowerCase().startsWith(q) || stat(b, 'all').climb - stat(a, 'all').climb || (b.seen ?? 0) - (a.seen ?? 0)).slice(0, 30);
    at = 0;
    found.replaceChildren(...(list.length ? list.map((p, i) => {
      const s = stat(p, 'all');
      const li = h('li', { role: 'option', onclick: () => go(p), onpointermove: () => at !== i && ((at = i), mark()) }, head(p, 36), h('span', { class: 'id' }, h('b', null, p.n), h('small', null, edition(p), whereabouts(p))), s.games || s.climb ? tier(s.tier) : null);
      return li;
    }) : [h('li', { class: 'nodata' }, t('s.none'))]));
    mark();
  };
  input.addEventListener('input', look);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      at = (at + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % Math.max(1, list.length);
      mark();
    } else if (e.key === 'Enter' && list[at]) go(list[at]);
  });
  d.replaceChildren(h('div', { class: 'finder' }, h('label', null, h('span', null, title), input), found, h('p', { class: 'keys' }, t('s.keys'))));
  if (!d.open) d.showModal();
  look();
  input.focus();
  if (!still.matches) d.firstChild.animate([{ opacity: 0, transform: 'translateY(-18px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: GLIDE });
}

export { ago, form, run };
