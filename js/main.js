/** Puts the page together: who listens to what, where each address leads, and what happens when the server speaks. */
import { $, $$, MODE_ITEM, copy, item, rise } from './dom.js';
import { activity } from './charts.js';
import { figure } from './figure.js';
import { geode, tint, wave } from './geode.js';
import { ago, dress, settle, swap, t } from './i18n.js';
import { kits, ladder, steps } from './kits.js';
import { live, news, refresh } from './live.js';
import { lower, profile, renew, reopen, seek, versus } from './player.js';
import { ACCENT, LIGHT, cheer, counters, hero, look, ranking, rows } from './ranking.js';
import { RELAY, listen, start, state } from './store.js';

const open = (p) => p?.n && (location.hash = `#/p/${p.n}`);

function colour(mode) {
  const [a, b] = ACCENT[mode];
  tint(a, b);
  const rgb = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)).join(' ');
  document.documentElement.style.setProperty('--acc', rgb);
  document.documentElement.style.setProperty('--glow', LIGHT[mode]);
}

/** The light beside the name of the page: whether we hear the server, and whether it is up. */
function link() {
  const is = state.link === 'live' ? (state.now.up ? 'live' : 'off') : state.link;
  for (const e of $$('.pulse')) {
    e.dataset.is = is;
    $('span', e).textContent = t(`link.${is}`);
    e.title = state.at ? ago(state.at) : '';
  }
}

function build() {
  ranking(open, colour);
  live(open);
  ladder(open);
  kits();
  activity();
  hero(open);
  counters();
  link();
}

// ---------------------------------------------------------------------------------------------- addresses

let back = '';
function route() {
  let hash = location.hash;
  try {
    hash = decodeURIComponent(hash);
  } catch {
    // not an address of ours
  }
  const [, kind, a, b] = hash.match(/^#\/(p|vs)\/([^/]+)(?:\/([^/]+))?$/) ?? [];
  if (kind === 'p') return profile(a);
  if (kind === 'vs' && b) return versus(a, b);
  back = location.hash;
  lower();
}
const home = () => history.pushState(null, '', back || location.pathname + location.search);

// ---------------------------------------------------------------------------------------------- begin

geode($('#geode'));
dress();
colour('all');

const beat = () => $$('.pulse').forEach((e) => (e.classList.remove('beat'), void e.offsetWidth, e.classList.add('beat')));

listen((m) => {
  beat();
  link();
  hero(open);
  counters();
  rows(false, m.first ? null : m.changed);
  refresh();
  steps();
  activity();
  renew(m.changed);
  if (m.feed.length) {
    news(m.feed);
    for (const e of m.feed) if (e.k === 'rank') cheer(e.a);
  }
});

build();
start().then(() => {
  route();
  document.documentElement.classList.add('ready');
});
addEventListener('hashchange', route);
settle(RELAY).then((changed) => changed && (build(), reopen()));

$('#player').addEventListener('cancel', (e) => (e.preventDefault(), home(), lower()));
$('#player .close').addEventListener('click', () => (home(), lower()));
$('#find').addEventListener('click', (e) => e.target === e.currentTarget && e.currentTarget.close());
for (const b of $$('[data-seek]')) b.addEventListener('click', () => seek());
addEventListener('keydown', (e) => {
  const typing = e.target.closest?.('input,textarea');
  if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
    e.preventDefault();
    seek();
  }
});
$('#lang').addEventListener('click', () => {
  swap();
  build();
  reopen();
});
for (const b of $$('[data-copy]')) b.addEventListener('click', () => copy(b.dataset.copy, b));

// the bar knows where one is
const marks = new IntersectionObserver((list) => list.forEach((e) => {
  const a = $(`.bar nav a[href="#${e.target.id}"]`);
  if (e.isIntersecting) ($$('.bar nav a').forEach((x) => x.removeAttribute('aria-current')), a?.setAttribute('aria-current', 'true'));
}), { rootMargin: '-45% 0px -50% 0px' });
$$('main > section').forEach((s) => marks.observe(s));
addEventListener('scroll', () => document.documentElement.classList.toggle('down', scrollY > 30), { passive: true });

rise($$('main > section > header'), $$('.rise-me'));
figure($('#jugar canvas'), { skin: 'assets/brand/zyme.png', pose: 'wave', rim: '#B056FF', zoom: 1.02 });
addEventListener('pointerdown', (e) => !e.target.closest('button,a,input,canvas') && wave(e.clientX, e.clientY, 0.7));

export { MODE_ITEM, item, look };
