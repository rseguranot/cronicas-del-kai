import { atmosphere } from './atmosphere.js';
import { catalog } from './catalog.js';
import { combatAsset, combatEffects } from './combat-audio.js';

const cues = [
  ['shout', /\b(?:pegas? un grito|gritos? (?:resuena|retumba|de alarma|de dolor)|se oye (?:un|el) grito|(?:oyes|escuchas) (?:un |el |los )?gritos?|grita[n]?|chilla[n]?|alarido[s]?|screams?|shout(?:s|ed)?)\b/],
  ['growl', /\b(?:rugid[oa]s?|rug[eie]|ruge[n]?|gru[nñ](?:e[n]?|ido[s]?)|aull(?:a[n]?|idos?)|snarls?|growls?|howls?)\b/],
  ['fall', /\b(?:caes|resbalas|te desplomas|te precipitas|se derrumba|se desploma|se viene abajo|crash(?:es|ed)?|you fall)\b/],
  ['splash', /\b(?:salpica[n]?|chapote[a-z]+|te zambulles|te arrojas al agua|salpicadura[s]?|splashes|plunges into)\b/],
  ['ice', /\b(?:el hielo (?:se rompe|cruje|se quiebra)|cruje el hielo|ice (?:cracks|breaks)|grieta[s]? en el hielo)\b/],
  ['hoof', /\b(?:casco[s]? (?:del caballo|de los caballos|resuenan|golpean)|a galope|galopa[n]?|cabalgas|gallop[s]?|hoofbeats?)\b/],
  ['climb', /\b(?:trepas|escalas la|escalas el|aprietas la cuerda|soga se tensa|cuerda se tensa|se balancea la cuerda|climb(?:s|ing)?|rope (?:tightens|creaks))\b/],
  ['footstep', /\b(?:oyes (?:unos )?pasos|escuchas (?:unos )?pasos|pasos (?:se acercan|resuenan)|cruje la grava|pisadas?|footsteps?)\b/],
  ['fire', /\b(?:fuego|llamas?|ascuas|brasas|incendio|humeantes?|fire|flames?|embers)\b/],
  ['rain', /\b(?:lluvia|trueno|relampago|aguacero|tormenta|rain|thunder|lightning)\b/],
  ['wind', /\b(?:rafaga|viento|vendaval|ramas|wind|gust|branches)\b/],
  ['water', /\b(?:rio|arroyo|cascada|corriente|charco|stream|river|waterfall)\b/],
  ['door', /\b(?:puerta|porton|bisagra|cerrojo|rejas|door|hinge|gate|latch)\b/],
  ['metal', /\b(?:espada|daga|armadura|acero|cadenas|metal|sword|knife|chain|blade)\b/]
];

const silence = /\b(?:silencio absoluto|silencio sepulcral|silencio total|todo queda en silencio|todo esta en silencio|no se oye nada|no oyes nada|complete silence|absolute silence|all is silent)\b/;
const conditional = /^\s*(?:si|en caso de que|a menos que|if|unless)\b/;
const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');

export function sceneCues(scene) {
  const paragraphs = scene.text.flatMap(text => normalize(text).split(/(?<=[.!?;])\s+|\n/u)).filter(text => !conditional.test(text));
  const matchAt = (pattern, text) => {
    const result = pattern.exec(text);
    return result && !/\b(?:no|sin|nunca|apenas|ni)\s+(?:(?:se|haber|emitir|hacer|escuchar|oir|oyes|oyen)\s+)?(?:un\s+|ningun\s+)?$/.test(text.slice(0, result.index)) ? result.index : -1;
  };
  const quiet = paragraphs.some(text => silence.test(text));
  const combat = new Set();
  for (const paragraph of paragraphs) {
    const matches = Object.entries(combatEffects).map(([id, { pattern }]) => ({ id, index: matchAt(pattern, paragraph) }));
    for (const { id } of matches.filter(result => result.index >= 0).sort((a, b) => a.index - b.index)) combat.add(id);
  }
  const signals = [...combat, ...cues.filter(([, pattern]) => paragraphs.some(text => matchAt(pattern, text) >= 0)).map(([id]) => id)];
  return { quiet, signals };
}

export function sceneEffect(scene) {
  const profile = sceneCues(scene);
  const id = profile.quiet ? null : profile.signals[0];
  return id ? { id, image: `media/detail-${combatEffects[id]?.detail ?? id}.jpg`, sound: combatAsset(id) } : null;
}

export function scenePresentation(bookId, scene, prior = '', resolvedEffect) {
  const { quiet, signals: detected } = sceneCues(scene);
  const explicit = resolvedEffect && Object.hasOwn(combatEffects, resolvedEffect) ? resolvedEffect : null;
  const signals = explicit ? [explicit, ...detected.filter(id => id !== explicit)] : detected;
  const setting = atmosphere(bookId, scene);
  const volume = catalog.find(item => item.id === bookId);
  const inferred = explicit ?? (quiet ? null : signals[0] ?? (prior ? sceneEffect({ text: [prior] })?.id : null));
  return {
    setting: setting?.id ?? null,
    image: inferred ? `media/detail-${combatEffects[inferred]?.detail ?? inferred}.jpg` : setting?.backdrop ?? null,
    ambient: quiet ? null : setting?.ambience ?? null,
    music: quiet ? null : volume?.music ?? null,
    effect: inferred ? combatAsset(inferred) : null,
    secondary: !quiet && signals[1] ? combatAsset(signals[1]) : null,
    signals,
    quiet
  };
}

export function sceneComposition(bookId, section, profile) {
  const setting = catalog.find(item => item.id === profile.setting);
  if (!setting) return null;
  let seed = 2166136261;
  for (const char of `${bookId}/${section}/${profile.setting}`) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
  return {
    wash: `media/light-${String(setting.number).padStart(2, '0')}.jpg`,
    horizontal: 34 + ((seed >>> 0) % 33),
    vertical: 35 + ((seed >>> 8) % 28),
    hue: ((seed >>> 16) % 19) - 9,
    strength: profile.quiet ? 0.21 : 0.24 + ((seed >>> 24) % 17) / 100
  };
}
