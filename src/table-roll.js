import { advance } from './engine.js';

const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
const instruction = /\b(?:elige|elije|escoge|saca|toma|selecciona|obten|determina|busca|consulta|extrae|utiliza|vuelve a elegir|vuelve a sacar)\b[^.!?;]{0,110}\b(?:al azar|tabla de (?:la suerte|numeros aleatorios|azar))\b/;

function interval(label) {
  if (!/^si\b/.test(label)) return null;
  const between = label.match(/\bentre\s+(?:el\s+)?([0-9])\s+(?:y|a)\s+(?:el\s+)?([0-9])\b/);
  if (between) return [Number(between[1]), Number(between[2])];
  const bound = label.match(/\b(?:es|sale)\s+(?:un\s+|el\s+)?([0-9])\s+o\s+(?:esta\s+)?por\s+(debajo|encima)\s+del?\s+([0-9])\b/);
  if (bound && bound[1] === bound[3]) return bound[2] === 'debajo' ? [0, Number(bound[1])] : [Number(bound[1]), 9];
  const pair = label.match(/\b(?:es|sale|sacas)\s+(?:(?:un|el)\s+)?([0-9])\s+o\s+(?:(?:un|el)\s+)?([0-9])\s*[,.:]/);
  if (pair && Number(pair[2]) - Number(pair[1]) === 1) return [Number(pair[1]), Number(pair[2])];
  const exact = label.match(/\b(?:es|sale|sacas)\s+(?:un\s+|el\s+)?([0-9])\s*[,.:]/);
  return exact ? [Number(exact[1]), Number(exact[1])] : null;
}

export function tableRule(scene) {
  if (scene.skipTableRoll) return null;
  const text = normalize(scene.text.join('\n'));
  const choices = scene.choices ?? [];
  const calls = [...text.matchAll(new RegExp(instruction.source, 'g'))];
  if (!calls.length) return null;
  if (calls.length > 1 || /\b(?:suma|resta|anade|agrega|modifica|multiplica|divide)\b[^.!?]{0,50}\b(?:numero|resultado|tirada)\b/.test(text)) return { routes: null };
  const routes = new Array(10).fill(null);
  if (choices.length < 2) return { routes: null };
  for (const [index, choice] of choices.entries()) {
    const label = normalize(choice.label.trim());
    const range = interval(label);
    if (!range || choice.check || choice.requires?.length || /\b(?:pierdes?|ganas?|resta|suma|puntos?|mochila|equipo|posees|excepto|a menos que)\b/.test(label)) return { routes: null };
    const [start, end] = range;
    if (start > end) return { routes: null };
    for (let value = start; value <= end; value++) {
      if (routes[value] !== null) return { routes: null };
      routes[value] = index;
    }
  }
  return routes.includes(null) ? { routes: null } :
    { routes, ...(scene.rollAction ? { results: choices.map(choice => choice.rollResult) } : {}) };
}

export function rollTable(book, run, rule, random = Math.random) {
  const value = Math.floor(random() * 10);
  if (!rule.routes) return { ...run, tableRoll: value };
  const index = rule.routes[value];
  const next = advance(book, run, index);
  if (next === run) return run;
  return { ...next, last: { ...next.last, label: rule.results?.[index] ?? next.last.label, roll: value, automatic: true } };
}
