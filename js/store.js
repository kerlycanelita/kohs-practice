/**
 * What is known of the practice, and how it keeps up: the last snapshot at once, then the relay's whole state, then every
 * change as the server tells it. Everything on the page reads from here and is told what changed.
 */
const here = ['localhost', '127.0.0.1'].includes(location.hostname);
export const RELAY = (here && new URLSearchParams(location.search).get('relay')) || 'https://kohs-live.pages.dev';

export const MODES = ['crystal', 'nethpot', 'sword'];
export const TIERS = ['LT5', 'MT5', 'HT5', 'LT4', 'MT4', 'HT4', 'LT3', 'MT3', 'HT3', 'LT2', 'MT2', 'HT2', 'LT1', 'MT1', 'HT1'];
export const TOP_TIER = TIERS.length - 1;

export const state = {
  players: new Map(),
  now: { up: false, on: 0, queue: [], live: [], sand: {} },
  totals: null,
  feed: [],
  /** When the server last spoke (ms), and how we are listening: 'wait', 'live' or 'lost'. */
  at: 0,
  link: 'wait',
};

const hearers = new Set();
export const listen = (f) => (hearers.add(f), () => hearers.delete(f));
const tell = (news) => hearers.forEach((f) => f(news));

/** Takes a message (whole or only what changed) and tells everyone what is new. */
function take(m, quiet) {
  const changed = new Set();
  const before = new Map();
  if (m.full && m.players) {
    const stay = new Set(m.players.map((p) => p.id));
    for (const id of state.players.keys()) if (!stay.has(id)) (state.players.delete(id), changed.add(id));
  }
  for (const p of m.players ?? []) {
    const was = state.players.get(p.id);
    if (was) before.set(p.id, was);
    if (!was || JSON.stringify(was) !== JSON.stringify(p)) changed.add(p.id);
    state.players.set(p.id, p);
  }
  const wasNow = state.now;
  if (m.now) state.now = { queue: [], live: [], sand: {}, on: 0, ...m.now };
  if (!state.now.up) for (const p of state.players.values()) delete p.on;
  if (m.totals) state.totals = m.totals;
  let fresh = [];
  if (m.feed?.length) {
    const seen = new Set(state.feed.map((e) => `${e.t}${e.k}${e.a}`));
    fresh = m.feed.filter((e) => !seen.has(`${e.t}${e.k}${e.a}`));
    state.feed = [...state.feed, ...fresh].slice(-80);
  }
  state.at = m.at ?? m.t ?? state.at;
  tell({ changed, before, wasNow, feed: quiet ? [] : fresh, first: quiet });
}

export async function start() {
  try {
    const r = await fetch('data/snapshot.json', { cache: 'no-cache' });
    if (r.ok) take({ ...(await r.json()), full: true }, true);
  } catch {
    // without it the page waits for the relay
  }
  connect();
}

let tries = 0;
let heart;
let known = false;
function connect() {
  let ws;
  try {
    ws = new WebSocket(`${RELAY.replace(/^http/, 'ws')}/live`);
  } catch {
    return again();
  }
  ws.onopen = () => {
    tries = 0;
    clearInterval(heart);
    heart = setInterval(() => ws.readyState === 1 && ws.send('ping'), 25_000);
  };
  ws.onmessage = (e) => {
    if (e.data === 'pong') return;
    const m = JSON.parse(e.data);
    state.link = 'live';
    // a relay that has never heard from the server knows less than the snapshot: the server is off, and that is all
    if (m.full && !m.players?.length) return tell({ changed: new Set(), before: new Map(), wasNow: state.now, feed: [], first: true });
    take(m, !known);
    known = true;
  };
  ws.onclose = () => {
    clearInterval(heart);
    if (state.link !== 'lost') {
      state.link = 'lost';
      tell({ changed: new Set(), before: new Map(), wasNow: state.now, feed: [] });
    }
    again();
  };
}
function again() {
  setTimeout(connect, Math.min(30_000, 1000 * 2 ** tries++) * (0.7 + Math.random() * 0.6));
}
document.addEventListener('visibilitychange', () => !document.hidden && state.link === 'lost' && (tries = 0));

// ---------------------------------------------------------------------------------------------- reading it

const NONE = Object.freeze([0, 0, 0, 0, 0, 0, 0, 0]);
const ratio = (k, d) => (d ? k / d : k);

/** A player in one mode, or in all of them together ('all'). */
export function stat(p, mode) {
  const of = (m) => p.m?.[m] ?? NONE;
  const list = mode === 'all' ? MODES.map(of) : [of(mode)];
  const sum = (i) => list.reduce((n, s) => n + s[i], 0);
  const wins = sum(2);
  const losses = sum(3);
  const best = mode === 'all' ? MODES.reduce((a, b) => (climb(p, b) > climb(p, a) ? b : a)) : mode;
  return {
    tier: of(best)[0], points: of(best)[1], mode: best, climb: list.reduce((n, s) => n + s[0] * 100 + s[1], 0),
    wins, losses, games: wins + losses, rate: wins + losses ? wins / (wins + losses) : 0,
    streak: Math.max(...list.map((s) => s[4])), best: Math.max(...list.map((s) => s[5])),
    kills: sum(6), deaths: sum(7), kd: ratio(sum(6), sum(7)),
  };
}
export const climb = (p, m) => (p.m?.[m]?.[0] ?? 0) * 100 + (p.m?.[m]?.[1] ?? 0);

export function sand(p, mode) {
  const list = mode === 'all' ? MODES.map((m) => p.s?.[m] ?? NONE) : [p.s?.[mode] ?? NONE];
  const sum = (i) => list.reduce((n, s) => n + s[i], 0);
  return { kills: sum(0), deaths: sum(1), kd: ratio(sum(0), sum(1)), streak: Math.max(...list.map((s) => s[2])), best: Math.max(...list.map((s) => s[3])) };
}

/** The players of a board, best first. kind: 'ranked' or 'sand'. */
export function board(kind, mode) {
  const rows = [];
  for (const p of state.players.values()) {
    const s = kind === 'ranked' ? stat(p, mode) : sand(p, mode);
    if (kind === 'ranked' ? s.games || s.climb : s.kills || s.deaths) rows.push({ p, s });
  }
  const by = kind === 'ranked' ? [(s) => s.climb, (s) => s.wins, (s) => s.kd, (s) => -s.losses] : [(s) => s.kills, (s) => s.kd, (s) => s.best];
  rows.sort((a, b) => {
    for (const f of by) if (f(b.s) !== f(a.s)) return f(b.s) - f(a.s);
    return (a.p.n || '~').localeCompare(b.p.n || '~');
  });
  rows.forEach((r, i) => (r.rank = i + 1));
  return rows;
}

export const find = (name) => [...state.players.values()].find((p) => p.n && p.n.toLowerCase() === name.toLowerCase());

/** Its games as objects, newest first. */
export const games = (p, mode = 'all') => (p.h ?? []).map(([t, m, rival, tier, won, delta, map, mine, theirs, left]) => ({ t: t * 1000, m, rival, tier, won: !!won, delta, map, mine, theirs, left: !!left }))
  .filter((g) => mode === 'all' || g.m === mode);

/** How high a player was after each of those games, oldest first: rank × 100 + points, told backwards from today. */
export function path(p, mode) {
  let at = climb(p, mode);
  const out = [];
  for (const g of games(p, mode)) {
    out.unshift({ ...g, at });
    at -= g.delta;
  }
  if (out.length) out.unshift({ t: out[0].t - 1, at: Math.max(0, at), start: true });
  return out;
}

export function rivals(p) {
  const by = new Map();
  for (const g of games(p)) {
    const r = by.get(g.rival) ?? { name: g.rival, won: 0, lost: 0, last: g.t };
    g.won ? r.won++ : r.lost++;
    by.set(g.rival, r);
  }
  return [...by.values()].sort((a, b) => b.won + b.lost - a.won - a.lost || b.last - a.last);
}

export function maps(p) {
  const by = new Map();
  for (const g of games(p)) {
    const r = by.get(g.map) ?? { map: g.map, won: 0, n: 0 };
    r.n++;
    r.won += g.won ? 1 : 0;
    by.set(g.map, r);
  }
  return [...by.values()].sort((a, b) => b.n - a.n || b.won - a.won);
}
