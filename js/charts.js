/** The charts: thin marks on one scale each, a word about what is under the pointer, and every one of them also as a table. */
import { $, GLIDE, MODE_ITEM, h, item, run, still } from './dom.js';
import { day, mapName, num, t } from './i18n.js';
import { MODES, TIERS, state } from './store.js';

/** Chosen to be told apart by everyone on this ground, and checked so. */
export const MARK = { one: '#9D5CF0', crystal: '#9D5CF0', nethpot: '#E8506F', sword: '#2BA3DC' };
const NS = 'http://www.w3.org/2000/svg';
export const s = (tag, props, ...kids) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(props ?? {})) if (v != null) e.setAttribute(k, v);
  e.append(...kids.flat());
  return e;
};

// ---------------------------------------------------------------------------------------------- the word under the pointer

let word;
export function hint(x, y, ...lines) {
  word ??= document.body.appendChild(h('div', { class: 'hint', role: 'status' }));
  // inside an open window it has to be in that window to be seen over it
  const home = $('dialog[open]') ?? document.body;
  if (word.parentNode !== home) home.append(word);
  word.replaceChildren(...lines.filter(Boolean).map((l, i) => h(i ? 'span' : 'b', null, l)));
  word.classList.add('on');
  const r = word.getBoundingClientRect();
  word.style.transform = `translate(${Math.round(Math.max(8, Math.min(innerWidth - r.width - 8, x - r.width / 2)))}px,${Math.round(y - r.height - 14 < 8 ? y + 18 : y - r.height - 14)}px)`;
}
export const hush = () => word?.classList.remove('on');
addEventListener('scroll', hush, { passive: true });

/** A clean top for a scale, and how it is divided. */
function scale(max) {
  if (max <= 4) return [4, [0, 2, 4]];
  const pow = 10 ** Math.floor(Math.log10(max));
  const top = [1, 2, 4, 5, 10].map((k) => k * pow).find((v) => v >= max);
  return [top, [0, top / 2, top]];
}

/** Columns over time. data: [{ x: label, full: longer label, v }] */
export function columns(box, data, { color = MARK.one, unit, every = 1 }) {
  const draw = () => {
    const W = Math.max(260, box.clientWidth);
    const Hh = 180;
    const [L, B, T] = [34, 24, 10];
    const [top, ticks] = scale(Math.max(0, ...data.map((d) => d.v)));
    const y = (v) => T + (Hh - T - B) * (1 - v / top);
    const band = (W - L) / data.length;
    const wide = Math.min(24, Math.max(3, band - 2));
    const svg = s('svg', { viewBox: `0 0 ${W} ${Hh}`, width: W, height: Hh, role: 'img', 'aria-label': `${unit}: ${data.map((d) => `${d.full} ${d.v}`).join(', ')}` });
    for (const k of ticks) svg.append(s('line', { x1: L, x2: W, y1: y(k), y2: y(k), class: k ? 'grid' : 'base' }), s('text', { x: L - 8, y: y(k) + 4, class: 'tick', 'text-anchor': 'end' }, num(k)));
    data.forEach((d, i) => {
      const x = L + band * i + (band - wide) / 2;
      const hgt = y(0) - y(d.v);
      const r = Math.min(4, wide / 2, hgt);
      const g = s('g', { class: 'mark', style: `--d:${i * 14}ms` });
      if (d.v) g.append(s('path', { d: `M${x},${y(0)}v${-(hgt - r)}q0,${-r} ${r},${-r}h${wide - 2 * r}q${r},0 ${r},${r}v${hgt - r}z`, fill: color, style: `transform-origin:0 ${y(0)}px` }));
      const hit = s('rect', { x: L + band * i, y: 0, width: band, height: Hh - B, fill: 'transparent' });
      const show = (e) => {
        const b = hit.getBoundingClientRect();
        hint(b.left + b.width / 2, b.top + (b.height * y(d.v)) / (Hh - B), `${num(d.v)} ${unit}`, d.full);
        g.classList.add('at');
        e?.preventDefault?.();
      };
      hit.addEventListener('pointerenter', show);
      hit.addEventListener('pointerleave', () => (hush(), g.classList.remove('at')));
      g.append(hit);
      svg.append(g);
      if (i % every === 0) svg.append(s('text', { x: L + band * (i + 0.5), y: Hh - 6, class: 'tick', 'text-anchor': 'middle' }, d.x));
    });
    box.replaceChildren(svg);
  };
  box.draw_ = draw;
  draw();
  if (!box.eye_) (box.eye_ = new ResizeObserver(() => Math.abs((box.was_ ?? 0) - box.clientWidth) > 2 && ((box.was_ = box.clientWidth), box.draw_()))).observe(box);
}

/** Rows with a bar each, the longest first. rows: [{ name, v, color, icon }] */
export function bars(box, rows, unit) {
  const max = Math.max(1, ...rows.map((r) => r.v));
  box.replaceChildren(h('div', { class: 'bars' }, rows.map((r, i) => h('div', { class: 'barrow', title: `${r.name}: ${num(r.v)} ${unit}` },
    h('span', null, r.icon ? item(r.icon, 32) : null, r.name), h('i', { style: { '--w': r.v / max, '--c': r.color ?? MARK.one, '--d': `${i * 60}ms` } }), h('b', null, num(r.v))))));
}

/** A player's climb: where they stood after each ranked game. */
export function climbed(box, steps, color) {
  const draw = () => {
    const W = Math.max(260, box.clientWidth);
    const Hh = 220;
    const [L, B, T, Rr] = [44, 12, 14, 14];
    const lo = Math.floor(Math.min(...steps.map((d) => d.at)) / 100) * 100;
    const hi = Math.max(lo + 100, Math.ceil(Math.max(...steps.map((d) => d.at)) / 100) * 100);
    const x = (i) => L + ((W - L - Rr) * i) / Math.max(1, steps.length - 1);
    const y = (v) => T + (Hh - T - B) * (1 - (v - lo) / (hi - lo));
    const svg = s('svg', { viewBox: `0 0 ${W} ${Hh}`, width: W, height: Hh, role: 'img', 'aria-label': t('p.pathSub') });
    for (let v = lo; v <= hi; v += 100) {
      svg.append(s('line', { x1: L, x2: W, y1: y(v), y2: y(v), class: v === lo ? 'base' : 'grid' }));
      if (TIERS[v / 100]) svg.append(s('text', { x: L - 8, y: y(v) + 4, class: 'tick cut', 'text-anchor': 'end' }, TIERS[v / 100]));
    }
    const line = steps.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d.at).toFixed(1)}`).join('');
    svg.append(s('path', { d: `${line}L${x(steps.length - 1)},${y(lo)}L${x(0)},${y(lo)}z`, fill: color, opacity: 0.12 }));
    const path = s('path', { d: line, fill: 'none', stroke: color, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
    const end = steps.length - 1;
    const dot = s('circle', { r: 5, cx: x(end), cy: y(steps[end].at), fill: color, class: 'dot' });
    const cross = s('line', { y1: T, y2: Hh - B, class: 'cross' });
    svg.append(cross, path, dot);
    if (!still.matches && !box.drawn_) {
      const len = path.getTotalLength?.() || 1000;
      path.animate([{ strokeDasharray: len, strokeDashoffset: len }, { strokeDasharray: len, strokeDashoffset: 0 }], { duration: 1100, easing: GLIDE });
    }
    box.drawn_ = true;
    svg.addEventListener('pointermove', (e) => {
      const r = svg.getBoundingClientRect();
      const i = Math.max(0, Math.min(end, Math.round(((e.clientX - r.left - L) / (W - L - Rr)) * end)));
      const d = steps[i];
      cross.setAttribute('x1', x(i));
      cross.setAttribute('x2', x(i));
      cross.classList.add('on');
      dot.setAttribute('cx', x(i));
      dot.setAttribute('cy', y(d.at));
      hint(r.left + x(i), r.top + y(d.at), `${TIERS[Math.min(14, Math.floor(d.at / 100))]} · ${d.at % 100} ${t('points')}`, d.start ? t('p.start') : `${d.won ? t('win') : t('loss')} ${t('versus')} ${d.rival || t('hidden')} (${d.delta >= 0 ? '+' : ''}${d.delta})`, d.start ? '' : day(d.t));
    });
    svg.addEventListener('pointerleave', () => (hush(), cross.classList.remove('on'), dot.setAttribute('cx', x(end)), dot.setAttribute('cy', y(steps[end].at))));
    box.replaceChildren(svg);
  };
  box.draw_ = draw;
  draw();
  if (!box.eye_) (box.eye_ = new ResizeObserver(() => Math.abs((box.was_ ?? 0) - box.clientWidth) > 2 && ((box.was_ = box.clientWidth), box.draw_()))).observe(box);
}

// ---------------------------------------------------------------------------------------------- the activity of the practice

/** Columns where there is something to count; a word where there is not yet. */
function some(box, data, how) {
  if (data.some((d) => d.v)) return columns(box, data, how);
  box.draw_ = () => {};
  box.replaceChildren(h('p', { class: 'nodata' }, t('act.none')));
}

let table = false;
export function activity() {
  const a = state.totals;
  const box = $('#actividad');
  run($('[data-a=games]', box), a?.games ?? 0);
  run($('[data-a=rounds]', box), a?.rounds ?? 0);
  run($('[data-a=kills]', box), a?.kills ?? 0);
  run($('[data-a=players]', box), state.players.size);
  if (!a) return;
  // the last two weeks at least, with the days nobody came
  const by = new Map(a.days.map((d) => [d[0], d]));
  const first = new Date(`${a.days[0]?.[0] ?? new Date().toISOString().slice(0, 10)}T12:00:00Z`);
  const end = new Date(`${a.days.at(-1)?.[0] ?? new Date().toISOString().slice(0, 10)}T12:00:00Z`);
  const span = Math.max(14, Math.round((end - first) / 864e5) + 1);
  const days = Array.from({ length: Math.min(30, span) }, (_, i, l = Math.min(30, span)) => {
    const d = new Date(end.getTime() - (l - 1 - i) * 864e5);
    const k = d.toISOString().slice(0, 10);
    return { d, row: by.get(k) ?? [k, 0, 0, 0, 0, 0, 0] };
  });
  const series = (n) => days.map(({ d, row }) => ({ x: String(d.getUTCDate()), full: day(d.getTime()), v: row[n] }));
  const every = days.length > 20 ? 4 : 2;
  const parts = { days: [1, 'act.games'], kills: [4, 'act.kills'], people: [6, 'act.players'] };
  for (const [k, [n, unit]] of Object.entries(parts)) some($(`[data-chart=${k}]`, box), series(n), { unit: t(unit), every });
  // the server counts the hours of Ecuador; each one reads them in their own
  const turn = Math.round(-new Date().getTimezoneOffset() / 60) + 5;
  const hours = Array.from({ length: 24 }, (_, i) => a.hours[(((i - turn) % 24) + 24) % 24] ?? 0);
  some($('[data-chart=hours]', box), hours.map((v, i) => ({ x: `${i}`, full: `${i}:00 – ${(i + 1) % 24}:00`, v })), { unit: 'min', every: 3 });
  bars($('[data-chart=maps]', box), Object.entries(a.maps).map(([id, v]) => ({ name: mapName(id), v })).sort((x, y) => y.v - x.v), t('act.games'));
  bars($('[data-chart=modes]', box), MODES.map((m) => ({ name: t(m), v: a.modes[m] ?? 0, color: MARK[m], icon: MODE_ITEM[m] })).sort((x, y) => y.v - x.v), t('act.games'));
  const b = $('.astable', box);
  b.textContent = t(table ? 'act.chart' : 'act.table');
  b.onclick = () => ((table = !table), activity());
  const tb = $('.daytable', box);
  tb.hidden = !table;
  tb.replaceChildren(h('table', null, h('thead', null, h('tr', null, ['act.day', 'act.games', 'act.rounds', 'act.kills', 'act.players'].map((k) => h('th', { scope: 'col' }, t(k))))),
    h('tbody', null, [...days].reverse().filter(({ row }) => row[1] + row[4] + row[6] > 0).map(({ d, row }) => h('tr', null, h('th', { scope: 'row' }, day(d.getTime())), [1, 3, 4, 6].map((n) => h('td', null, num(row[n]))))))));
}
