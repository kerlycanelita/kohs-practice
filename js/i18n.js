/** Every word of the page in Spanish and English, and how numbers and times are said in each. */
export const WORDS = {
  es: {
    title: 'KoHs Practice · Clasificación en vivo', skip: 'Saltar al contenido',
    rank: 'Clasificación', live: 'En vivo', ladder: 'Rangos', kits: 'Kits', activity: 'Actividad', play: 'Jugar', search: 'Buscar jugador',
    'link.live': 'En vivo', 'link.off': 'Servidor apagado', 'link.lost': 'Reconectando', 'link.wait': 'Conectando',
    'hero.one': 'Número uno', 'hero.see': 'Ver su perfil', 'hero.climb': 'puntos', 'hero.wins': 'victorias', 'hero.rate': 'de sus partidas ganadas', 'hero.best': 'mejor racha',
    'hero.none': 'Nadie todavía', 'hero.new': 'Nuevo número uno',
    'now.on': 'en línea', 'now.fight': 'peleando', 'now.queue': 'buscando rival', 'now.games': 'partidas hoy', 'now.kills': 'kills hoy en el Sandbox',
    'rank.lead': 'Cada victoria, cada kill y cada punto llegan aquí en cuanto pasan.', 'rank.ranked': 'Ranked', 'rank.sand': 'Sandbox', all: 'General',
    crystal: 'Crystal', nethpot: 'Neth Pot', sword: 'Sword',
    'f.all': 'Todos', 'f.java': 'Java', 'f.bedrock': 'Bedrock', 'f.on': 'En línea', 'f.none': 'Nadie cumple ese filtro.', 'f.clear': 'Quitar filtros', 'f.empty': 'Aún no hay nadie aquí. El primer puesto está libre.',
    'c.player': 'Jugador', 'c.tier': 'Rango', 'c.points': 'Puntos', 'c.record': 'V – D', 'c.rate': 'Victorias', 'c.kd': 'K/D', 'c.streak': 'Racha', 'c.form': 'Últimas', 'c.kills': 'Kills', 'c.deaths': 'Muertes', 'c.best': 'Mejor racha',
    hidden: 'Jugador oculto', versus: 'contra', of: 'de',
    'at.lobby': 'En el lobby', 'at.queue': 'Buscando rival', 'at.match': 'En una partida', 'at.watch': 'Viendo una partida', 'at.kit': 'Armando su kit', 'at.sand': 'En el Sandbox de {m}', 'at.off': 'Desconectado', 'at.seen': 'Visto {t}',
    'live.lead': 'Las partidas que se juegan ahora mismo y lo último que ha pasado.', 'live.games': 'Partidas', 'live.none': 'Ahora no hay ninguna partida.', 'live.noneSub': 'Cuando empiece una, aparecerá aquí sola.', 'live.off': 'El servidor está apagado.', 'live.offSub': 'Los datos son los últimos que envió, {t}.',
    'live.feed': 'Lo último', 'live.feedNone': 'Todavía no ha pasado nada desde que se abrió la página.', 'live.test': 'Tier test', 'live.round': 'Ronda {n}', 'live.watch': '{n} mirando',
    'ph.found': 'Eligiendo mapa', 'ph.intro': 'Presentación', 'ph.countdown': 'A punto de empezar', 'ph.fight': 'Peleando', 'ph.round': 'Reconstruyendo la arena', 'ph.paused': 'En pausa: alguien se desconectó',
    'sand.crystal': 'La pradera', 'sand.nethpot': 'El santuario', 'sand.sword': 'El jardín', 'sand.crystalSub': '300 × 300 bloques que se rompen y vuelven a crecer.', 'sand.nethpotSub': 'Piedra negra en mitad de un lago de lava.', 'sand.swordSub': 'Cerezos, agua y nada donde esconderse.',
    'sand.in': '{n} dentro', 'sand.empty': 'Vacío ahora', 'sand.king': 'Más kills', 'sand.grow': 'Vuelve a crecer en {t}',
    'e.kill': '{a} mató a {b}', 'e.how.sword': 'a espada', 'e.how.arrow': 'de un flechazo', 'e.how.crystal': 'con un cristal', 'e.how.anchor': 'con un nexo', 'e.streak': 'Racha de {n}',
    'e.game': '{a} ganó a {b}', 'e.ranked': 'Ranked', 'e.unranked': 'Unranked', 'e.left': 'no volvió', 'e.rank': '{a} sube a {t}',
    'ladder.lead': 'Quince peldaños, de LT5 a HT1. Cada uno se llena con 100 puntos.', 'ladder.here': 'Quién está en cada peldaño de {m}', 'ladder.free': 'Libre',
    'ladder.1': 'Gana puntos', 'ladder.1b': 'Entre 5 y 45 por victoria: más cuanto mayor sea el rango de tu rival. Perder contra alguien mejor solo quita 5.', 'ladder.2': 'Pasa el test', 'ladder.2b': 'Con 100 puntos tu siguiente ranked es un tier test. Si lo ganas, subes; si no, vuelves a 70.', 'ladder.3': 'Nunca bajas', 'ladder.3b': 'Puedes perder puntos, pero el rango que ganas es tuyo.',
    'kits.lead': 'En ranked los dos pelean con lo mismo. Mira qué se queda fuera y qué se transforma.', 'kits.any': 'Un kit cualquiera', 'kits.ranked': 'El mismo en ranked', 'kits.order': 'El orden es siempre el tuyo: solo cambia el contenido.', 'kits.out': 'Se quita', 'kits.turn': 'Se transforma', 'kits.rules': 'Reglas de ranked', 'kits.source': 'Basado en los kits que usan las listas de rangos de la comunidad.', 'kits.hint': 'Pasa por un objeto o tócalo para ver qué lleva.',
    'act.lead': 'Lo que se ha jugado desde que abrió el practice.', 'act.games': 'partidas', 'act.rounds': 'rondas', 'act.kills': 'kills en el Sandbox', 'act.players': 'jugadores', 'act.days': 'Partidas por día', 'act.dayKills': 'Kills en el Sandbox por día', 'act.dayPlayers': 'Jugadores distintos por día', 'act.hours': 'A qué hora se juega', 'act.hoursSub': 'Minutos jugados a cada hora, en tu horario', 'act.maps': 'Mapas más jugados', 'act.modes': 'Reparto por modo', 'act.table': 'Ver como tabla', 'act.chart': 'Ver como gráfica', 'act.day': 'Día', 'act.none': 'Aún no hay datos: se empiezan a apuntar ahora.',
    'play.title': 'Entra y busca tu sitio', 'play.lead': 'Gratis, desde cualquier versión de Java a partir de la 1.21 y desde Bedrock.', 'play.java': 'Java', 'play.bedrock': 'Bedrock', 'play.port': 'puerto {n}', copy: 'Copiar', copied: 'Copiado', 'play.discord': 'Discord', 'play.web': 'En el juego, /web te trae a tu perfil.',
    'foot.note': 'No es un producto oficial de Minecraft. No está aprobado por Mojang ni Microsoft, ni asociado a ellos. Las imágenes de los objetos son de Mojang.',
    'p.close': 'Cerrar', 'p.compare': 'Comparar', 'p.copy': 'Copiar enlace', 'p.drag': 'Arrastra para girar', 'p.none': 'No encontramos a {n}', 'p.noneSub': 'Puede que aún no haya jugado, o que el nombre esté escrito de otra forma.', 'p.since': 'Desde {t}',
    'p.next': 'Faltan {n} puntos para el test de {t}', 'p.test': 'Listo para el test de {t}', 'p.top': 'En lo más alto', 'p.unplayed': 'Sin jugar', 'p.form': 'Cómo le va', 'p.formSub': 'Cada barra es una ranked, la más reciente a la derecha', 'p.path': 'Su subida', 'p.pathSub': 'Rango y puntos después de cada ranked', 'p.history': 'Partidas', 'p.rivals': 'Rivales', 'p.maps': 'Mapas', 'p.sand': 'Sandbox', 'p.noGames': 'Todavía no ha jugado ninguna ranked.', 'p.won': 'Victoria', 'p.lost': 'Derrota', 'p.leftGame': 'Por abandono', 'p.start': 'Al empezar',
    'v.title': 'Cara a cara', 'v.pick': 'Elige con quién comparar a {n}', 'v.never': 'Aún no se han enfrentado.', 'v.met': 'Se han enfrentado {n} veces', 'v.met1': 'Se han enfrentado una vez', 'v.swap': 'Cambiar rival', 'v.even': 'Igualados', 'v.wins': 'Victorias', 'v.rate': 'Partidas ganadas',
    's.place': 'Escribe un nombre', 's.none': 'Nadie se llama así.', 's.keys': '↑ ↓ para moverte, Enter para abrir',
    'mode.pick': 'Modo', 'kind.pick': 'Tipo', lang: 'English', 'lang.now': 'Cambiar a inglés',
    win: 'Victoria', loss: 'Derrota', now: 'ahora', points: 'puntos', tier: 'Rango',
  },
  en: {
    title: 'KoHs Practice · Live leaderboards', skip: 'Skip to content',
    rank: 'Leaderboards', live: 'Live', ladder: 'Ranks', kits: 'Kits', activity: 'Activity', play: 'Play', search: 'Find a player',
    'link.live': 'Live', 'link.off': 'Server offline', 'link.lost': 'Reconnecting', 'link.wait': 'Connecting',
    'hero.one': 'Number one', 'hero.see': 'See their profile', 'hero.climb': 'points', 'hero.wins': 'wins', 'hero.rate': 'of their games won', 'hero.best': 'best streak',
    'hero.none': 'Nobody yet', 'hero.new': 'New number one',
    'now.on': 'online', 'now.fight': 'fighting', 'now.queue': 'looking for a game', 'now.games': 'games today', 'now.kills': 'Sandbox kills today',
    'rank.lead': 'Every win, every kill and every point gets here as it happens.', 'rank.ranked': 'Ranked', 'rank.sand': 'Sandbox', all: 'Overall',
    crystal: 'Crystal', nethpot: 'Neth Pot', sword: 'Sword',
    'f.all': 'Everyone', 'f.java': 'Java', 'f.bedrock': 'Bedrock', 'f.on': 'Online', 'f.none': 'Nobody matches that filter.', 'f.clear': 'Clear filters', 'f.empty': 'Nobody is here yet. First place is free.',
    'c.player': 'Player', 'c.tier': 'Rank', 'c.points': 'Points', 'c.record': 'W – L', 'c.rate': 'Win rate', 'c.kd': 'K/D', 'c.streak': 'Streak', 'c.form': 'Form', 'c.kills': 'Kills', 'c.deaths': 'Deaths', 'c.best': 'Best streak',
    hidden: 'Hidden player', versus: 'against', of: 'of',
    'at.lobby': 'In the lobby', 'at.queue': 'Looking for a game', 'at.match': 'In a game', 'at.watch': 'Watching a game', 'at.kit': 'Building a kit', 'at.sand': 'In the {m} Sandbox', 'at.off': 'Offline', 'at.seen': 'Seen {t}',
    'live.lead': 'The games being played right now, and the last things that happened.', 'live.games': 'Games', 'live.none': 'No games right now.', 'live.noneSub': 'When one starts it shows up here by itself.', 'live.off': 'The server is offline.', 'live.offSub': 'This is the last it told us, {t}.',
    'live.feed': 'Latest', 'live.feedNone': 'Nothing has happened since you opened the page.', 'live.test': 'Tier test', 'live.round': 'Round {n}', 'live.watch': '{n} watching',
    'ph.found': 'Picking the map', 'ph.intro': 'Introductions', 'ph.countdown': 'About to start', 'ph.fight': 'Fighting', 'ph.round': 'Rebuilding the arena', 'ph.paused': 'Paused: someone dropped out',
    'sand.crystal': 'The meadow', 'sand.nethpot': 'The sanctuary', 'sand.sword': 'The garden', 'sand.crystalSub': '300 × 300 blocks that break and grow back.', 'sand.nethpotSub': 'Black stone in the middle of a lake of lava.', 'sand.swordSub': 'Cherry trees, water and nowhere to hide.',
    'sand.in': '{n} inside', 'sand.empty': 'Empty now', 'sand.king': 'Most kills', 'sand.grow': 'Grows back in {t}',
    'e.kill': '{a} killed {b}', 'e.how.sword': 'with a sword', 'e.how.arrow': 'with an arrow', 'e.how.crystal': 'with a crystal', 'e.how.anchor': 'with an anchor', 'e.streak': 'Streak of {n}',
    'e.game': '{a} beat {b}', 'e.ranked': 'Ranked', 'e.unranked': 'Unranked', 'e.left': 'never came back', 'e.rank': '{a} climbs to {t}',
    'ladder.lead': 'Fifteen steps, from LT5 to HT1. Each one fills with 100 points.', 'ladder.here': 'Who stands on each {m} step', 'ladder.free': 'Free',
    'ladder.1': 'Earn points', 'ladder.1b': 'Between 5 and 45 a win: more the higher your opponent is. Losing to someone better only takes 5.', 'ladder.2': 'Pass the test', 'ladder.2b': 'At 100 points your next ranked game is a tier test. Win it and you climb; lose it and you are back at 70.', 'ladder.3': 'Never fall', 'ladder.3b': 'You can lose points, but the rank you win is yours.',
    'kits.lead': 'In ranked both fight with the same things. See what stays out and what turns into something else.', 'kits.any': 'Any kit', 'kits.ranked': 'The same one in ranked', 'kits.order': 'The order is always yours: only what is in it changes.', 'kits.out': 'Taken out', 'kits.turn': 'Turned into', 'kits.rules': 'Ranked rules', 'kits.source': 'Based on the kits the community tier lists test with.', 'kits.hint': 'Point at an item or tap it to see what it has.',
    'act.lead': 'Everything played since the practice opened.', 'act.games': 'games', 'act.rounds': 'rounds', 'act.kills': 'Sandbox kills', 'act.players': 'players', 'act.days': 'Games a day', 'act.dayKills': 'Sandbox kills a day', 'act.dayPlayers': 'Different players a day', 'act.hours': 'When people play', 'act.hoursSub': 'Minutes played at each hour, in your time', 'act.maps': 'Most played maps', 'act.modes': 'Games by mode', 'act.table': 'See as a table', 'act.chart': 'See as a chart', 'act.day': 'Day', 'act.none': 'No data yet: it starts being written down now.',
    'play.title': 'Come in and find your place', 'play.lead': 'Free, from any Java version since 1.21 and from Bedrock.', 'play.java': 'Java', 'play.bedrock': 'Bedrock', 'play.port': 'port {n}', copy: 'Copy', copied: 'Copied', 'play.discord': 'Discord', 'play.web': 'In the game, /web brings you to your profile.',
    'foot.note': 'Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft. Item pictures belong to Mojang.',
    'p.close': 'Close', 'p.compare': 'Compare', 'p.copy': 'Copy link', 'p.drag': 'Drag to turn', 'p.none': 'We could not find {n}', 'p.noneSub': 'Maybe they have not played yet, or the name is spelled another way.', 'p.since': 'Since {t}',
    'p.next': '{n} points to the {t} test', 'p.test': 'Ready for the {t} test', 'p.top': 'At the very top', 'p.unplayed': 'Not played', 'p.form': 'How it is going', 'p.formSub': 'Each bar is a ranked game, the latest on the right', 'p.path': 'Their climb', 'p.pathSub': 'Rank and points after each ranked game', 'p.history': 'Games', 'p.rivals': 'Rivals', 'p.maps': 'Maps', 'p.sand': 'Sandbox', 'p.noGames': 'No ranked games yet.', 'p.won': 'Win', 'p.lost': 'Loss', 'p.leftGame': 'Dropped out', 'p.start': 'At the start',
    'v.title': 'Head to head', 'v.pick': 'Choose who to compare {n} with', 'v.never': 'They have not met yet.', 'v.met': 'They have met {n} times', 'v.met1': 'They have met once', 'v.swap': 'Change opponent', 'v.even': 'Even', 'v.wins': 'Wins', 'v.rate': 'Win rate',
    's.place': 'Type a name', 's.none': 'Nobody has that name.', 's.keys': '↑ ↓ to move, Enter to open',
    'mode.pick': 'Mode', 'kind.pick': 'Kind', lang: 'Español', 'lang.now': 'Switch to Spanish',
    win: 'Win', loss: 'Loss', now: 'now', points: 'points', tier: 'Rank',
  },
};

const MAPS = {
  castillo: ['Castillo Infinito', 'Infinite Castle'], backrooms: ['The Backrooms', 'The Backrooms'], amatista: ['Mundo de amatista', 'Amethyst World'],
  pradera: ['Pradera', 'Meadow'], llanura: ['Llanura', 'Plains'], colinas: ['Colinas', 'Hills'],
};

const keep = (() => {
  try {
    return localStorage;
  } catch {
    return null;
  }
})();

/**
 * English for everyone, Spanish where Spanish is spoken: told at once by the clock of the computer, and then by the country the
 * visit comes from. Whoever chooses with the button keeps what they chose.
 */
const SPANISH = new Set('AR BO CL CO CR CU DO EC ES GQ GT HN MX NI PA PE PR PY SV UY VE'.split(' '));
const CLOCKS = /^(America\/(Argentina\/.+|Buenos_Aires|Catamarca|Cordoba|Jujuy|Mendoza|Rosario|La_Paz|Santiago|Punta_Arenas|Coyhaique|Bogota|Costa_Rica|Havana|Santo_Domingo|Guayaquil|El_Salvador|Guatemala|Tegucigalpa|Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Ciudad_Juarez|Ojinaga|Hermosillo|Mazatlan|Bahia_Banderas|Tijuana|Ensenada|Santa_Isabel|Managua|Panama|Asuncion|Lima|Puerto_Rico|Montevideo|Caracas)|Pacific\/(Easter|Galapagos)|Europe\/Madrid|Atlantic\/Canary|Africa\/(Ceuta|Malabo))$/;
const spoken = (country) => (SPANISH.has(country) ? 'es' : 'en');
const guess = () => {
  const country = keep?.getItem('country');
  if (country) return spoken(country);
  return CLOCKS.test(Intl.DateTimeFormat().resolvedOptions().timeZone ?? '') ? 'es' : 'en';
};
export let lang = keep?.getItem('lang') ?? guess();
/** Asks where the visit comes from; true if that changed the language. Only the country comes back, and nothing is kept there. */
export async function settle(relay) {
  if (keep?.getItem('lang')) return false;
  try {
    const { country } = await (await fetch(`${relay}/where`)).json();
    if (!country) return false;
    keep?.setItem('country', country);
    if (spoken(country) === lang) return false;
    lang = spoken(country);
    dress();
    return true;
  } catch {
    return false;
  }
}
export const t = (key, vars) => {
  const s = WORDS[lang][key] ?? WORDS.en[key] ?? key;
  return vars ? s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '') : s;
};
export const mapName = (id) => MAPS[id]?.[lang === 'es' ? 0 : 1] ?? id;

/** Puts the words in what is already on the page. */
export function dress(root = document) {
  for (const e of root.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
  for (const e of root.querySelectorAll('[data-t-label]')) e.setAttribute('aria-label', t(e.dataset.tLabel));
  document.documentElement.lang = lang;
  document.title = t('title');
}
export function swap() {
  lang = lang === 'es' ? 'en' : 'es';
  keep?.setItem('lang', lang);
  dress();
}

export const num = (n, digits = 0) => new Intl.NumberFormat(lang, { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n);
export const pct = (x) => `${Math.round(x * 100)} %`;
export const ratio = (x) => num(x, x >= 10 || Number.isInteger(x) ? 0 : 2);
export const day = (ms, long) => new Intl.DateTimeFormat(lang, long ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short' }).format(ms);
export const moment = (ms) => new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(ms);
export function ago(ms) {
  const s = Math.round((Date.now() - ms) / 1000);
  if (s < 45) return t('now');
  const f = new Intl.RelativeTimeFormat(lang, { numeric: 'auto', style: 'long' });
  for (const [unit, size] of [['day', 86400], ['hour', 3600], ['minute', 60]]) if (s >= size || unit === 'minute') return f.format(-Math.round(s / size), unit);
  return '';
}
export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
