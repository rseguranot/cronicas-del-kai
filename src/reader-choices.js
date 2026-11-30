import { isBow } from './magnakai-inventory.js';

const move = /\b(?:(?:antes|despu[eé]s) de pasar|(?:y|o|debes) pasar|pas(?:as?|ando)|repasa|vas|ve|v[eé]te|dir[ií]gete|acude|salta|contin[uú](?:a|as|ando)|sigue|rem[ií]tete|vuelve|regresa)\s+(?:(?:entonces|ahora|directamente|inmediatamente|de nuevo|otra vez|en (?:ese|tal) caso)\s+)*(?:(?:al|a\s+(?:la|el)|el|la|a|en\s+(?:la|el))\s+)?(?:(?:n[uú]mero|p[aá]gina|secci[oó]n|apartado|n[.°º]+)\s+(?:n(?:úm(?:ero)?|[.°º])\s*)?)?(\d{1,4})\b/giu;
const page = /\b(?:(?:el|la)\s+)?(?:p[aá]gina|secci[oó]n|apartado)\s+(?:n(?:úmero|[.°º])\s*)?\d{1,4}\b/giu;
const calculatedMove = /\b(?:pasa|ve|dir[ií]gete)\s+(?:a la|al)\s+(?:secci[oó]n|apartado|referencia|n[uú]mero|p[aá]gina|entrada)\s+(?:d(?:el mismo|e ese) n[uú]mero|correspondiente al resultado|que (?:indican|lleva ese n[uú]mero|tenga (?:el mismo n[uú]mero que el total|la cifra resultante))|cuyo n[uú]mero (?:coincida con la respuesta|sea el de ese total)|de la respuesta)(?:[.]\s*\d{1,4}\b)?/giu;
const fold = text => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
const capital = text => text ? text[0].toLocaleUpperCase('es') + text.slice(1) : text;
const ranks = {
  aspirante: 6, guardian: 7, guerrero: 8, viajero: 8, sabio: 9,
  primado: 4, tutor: 5, principal: 6, mentor: 7, vastago: 8, archimaestro: 9, 'gran maestro': 10
};
const counts = { una: 1, un: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10 };
const explicitPrice = /[,;]\s*paga\s+(?:a(?:l| (?:la|los|las))?\s+[^,.;]{1,38}?\s+)?(\d+|una|un|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)\s+(?:coronas?(?:\s+de\s+oro)?|monedas?(?:\s+de\s+oro)?)\b/iu;

export function asksForAnswer(text) {
  return text.search(calculatedMove) !== -1;
}

export function withoutDestination(text) {
  return text.replace(/(?<!\d)([.?!])\d{1,3}(?=\s|$)/g, '$1').replace(calculatedMove, '').replace(move, '').replace(/([.!?])\s+\.(?=\s|$)/g, '$1')
    .replace(/\s+(?:y|o)\s*([.!?])/giu, '$1').replace(/[\s,;:]+([.!?])/g, '$1')
    .replace(/(?:^|\s+)[.]($|\s+)/g, '$1').replace(/\s{2,}/g, ' ').replace(/[\s,;:]+$/, '').trim();
}

export function actionLabel(label, route, continuation = 'Continuar') {
  const clean = withoutDestination(label).replace(page, '').replace(/\b(Kikas)\d+\b/giu, '$1')
    .replace(/\s*\((?:\s*\d{1,4})?\s*\)\s*$/, '').replace(/[\s,;:]+$/, '');
  if (!clean || /^(?:(?:al|la|el)\s+)?(?:(?:n[uú]mero|p[aá]gina|secci[oó]n)\s+)?\d+[.]?$/iu.test(clean)) return continuation;
  if (route?.label) return route.label;
  if (route?.kind === 'discipline' && /^si\s+(?:deseas|quieres)\s+utilizar\s+la disciplina\b/iu.test(clean)) return `Usar ${route.name}`;
  const action = clean.match(/^(?:si\s+)?(?:deseas|prefieres|quieres|decides|optas por|te propones)\s+(.+)$/iu)?.[1]
    ?? clean.match(/^si\s+te dispones a\s+(.+)$/iu)?.[1];
  if (action) return capital(action.replace(/[.]$/, ''));
  const consequence = route && clean.match(/^si\b[^,.]+,\s*((?!(?:si|o|y)\b)\p{L}.*)$/iu)?.[1];
  if (consequence) return capital(consequence.replace(/[.]$/, ''));
  if (route?.kind === 'discipline' && !route.negated && /^si\s+.+$/iu.test(clean)) return `Usar ${route.name}`;
  if (route?.kind === 'item' && !route.negated && /^si\s+[^,]+$/iu.test(clean)) return `Usar ${route.name}`;
  if (route?.negated && route.name && /^si\s+[^,]+$/iu.test(clean)) return `Seguir sin ${route.name}`;
  if (route?.kind === 'gold' && /\b(?:quieres|deseas) pagar/iu.test(clean)) return `Pagar ${route.value} coronas`;
  if (/^si no tienes suficientes coronas de oro o no quieres pag[aá]rselas[.]?$/iu.test(clean)) return 'Rechazar el precio del viaje';
  if (/^si no posees esa destreza o no quieres (?:usarla|utilizarla)[.]?$/iu.test(clean)) return 'Seguir sin usar la disciplina';
  return route?.label ?? clean;
}

function normalizedItem(text) {
  return fold(text).replace(/^(?:un|una|el|la|los|las|\d+)\s+/u, '').replace(/[^\p{L}\d]+/gu, ' ').trim()
    .replace(/^espada (?:de sommer|del sol)$/u, 'sommerswerd');
}

function disciplineKey(text) {
  return fold(text).replace(/\bmanejo de las armas\b/u, 'manejo de armas')
    .replace(/\bsentido de la orientacion\b/u, 'sentido de orientacion');
}

const inventoryRule = (name, negated = false) => ({ kind: 'item', name, negated });

function condition(label, disciplines, previous) {
  const text = fold(label);
  if (!/^si\b/u.test(text)) return null;
  if (/^si (?:deseas|quieres|decides) empunar tu arma y atacar\b/u.test(text)) return inventoryRule('Arma de mano');
  const negated = /^si\s+no\b/u.test(text);
  const prior = previous.at(-1);
  if (/^si no\b.*\bo (?:si )?(?:no\s+(?:quieres|deseas|decides)|prefieres)\b/u.test(text)) return null;
  if (/^si no (?:deseas|quieres|prefieres)\b.*\b(?:sino|en cambio)\b/u.test(text)) return null;
  if (/^si no\b.*\b(?:ni una cosa ni otra|ningun[ao] de (?:es[ao]s|est[ao]s|las dos|los objetos)|ni llevas ninguna de estas armas|ni (?:la|esa) (?:habilidad|destreza)|este objeto especial o esta disciplina)\b/u.test(text)) {
    const alternatives = previous.filter(rule => rule && !rule.negated);
    if (alternatives.length) return { kind: 'none', alternatives };
  }
  const coins = text.match(/\b(?:tienes|posees|llevas|dispones de)\s+(?:al menos\s+)?(\d+)\s+(?:coronas|monedas)(?:\s+de oro)?\b/u);
  if (coins && !/\bo (?:no |si )?/u.test(text)) return { kind: 'gold', value: Number(coins[1]), negated };
  const life = text.match(/^si\s+(?:aun\s+)?(?:tienes|te quedan)\s+(?:(menos|mas)\s+de\s+)?(\d+)\s+(?:(o mas)\s+)?puntos? de resistencia\b/u);
  if (life && (life[1] || life[3])) return { kind: 'endurance', value: Number(life[2]), strict: life[1] === 'mas', negated: life[1] === 'menos' };
  if (prior && /^si (?:no\s*[,;:]|(?:no (?:(?:la|lo) (?:posees|tienes|dominas|conoces|llevas)|dispones de ella|(?:posees|dominas|tienes|llevas|has completado) (?:(?:es[ae]|est[ae]) (?:habilidad|destreza|disciplina|objeto|arma|espada|llave|circulo)|tal cantidad|cantidad alguna de esta rara hierba|ambas|las dos|esas dos))|(?:todavia )?no has llegado a este nivel|esta (?:habilidad|disciplina) no (?:esta|figura) entre las tuyas)\b)/u.test(text)) {
    return { ...prior, label: undefined, negated: !prior.negated };
  }
  if (/^si (?:no )?(?:tienes|dispones de) (?:bastante|suficiente[s]?) (?:dinero|coronas de oro)\b/u.test(text) && prior?.kind === 'gold') return { ...prior, negated };
  if (/^si no tienes salvoconducto\b/u.test(text)) {
    const alternatives = previous.filter(rule => rule?.kind === 'item' && !rule.negated && /^salvoconducto\b/u.test(fold(rule.name)));
    if (alternatives.length) return { kind: 'none', alternatives, label: 'Seguir sin salvoconducto' };
  }
  if (/^si tienes billete para el viaje a port bax\b/u.test(text)) return { kind: 'item', name: 'Billete para Port Bax' };
  const clauses = label.match(/^(Si .+?),?\s+pero\s+((?:no\s+)?(?:tienes|posees|llevas|dispones de|dominas)\s+.+)$/iu);
  if (clauses) {
    const requirements = [condition(clauses[1], disciplines, []), condition(`Si ${clauses[2]}`, disciplines, [])];
    if (requirements.every(Boolean)) return { kind: 'all', alternatives: requirements };
  }
  const lighting = /^si (?:no )?(?:tienes|posees|llevas) una esfera de fuego( de kalte)?, una linterna o una antorcha y yesca( y pedernal)?\b/u.exec(text);
  if (lighting) {
    const spheres = [inventoryRule('Esfera de fuego de Kalte')];
    if (!lighting[1]) spheres.push(inventoryRule('Esfera de fuego'));
    const tinder = lighting[2] ? { kind: 'any', alternatives: [
      inventoryRule('Yesca y Pedernal'), { kind: 'all', alternatives: [inventoryRule('Yesca'), inventoryRule('Pedernal')] }
    ] } : inventoryRule('Yesca');
    return { kind: 'any', negated, label: !negated && !lighting[1] ? 'Usar una fuente de luz' : undefined,
      alternatives: [...spheres, inventoryRule('Linterna'), { kind: 'all', alternatives: [inventoryRule('Antorcha'), tinder] }] };
  }
  const remedies = /^si (?:no )?(?:tienes|posees|llevas)\s+(?:(?:algo de|una?)\s+)?(?:(?:poci[oó]n|hierbas?) de )?(?:laumspur|laumwort|hierbas? (?:de )?oede)\b[^,.!?:;]*(?:,\s*(?:elixir de rendalim|laumwort)\s+o (?:de )?hierbas? (?:de )?oede)?/iu.exec(label)?.[0];
  if (remedies) {
    const names = ['Laumspur', 'Laumwort', 'Rendalim', 'Oede'].filter(name => fold(remedies).includes(fold(name)));
    return { kind: 'item', name: names.join(' o '), names, any: true, negated };
  }
  if (/^si (?:no )?(?:tienes|posees|llevas) algunas kikas\d*\b/u.test(text)) {
    return { kind: 'quantity', name: 'Kika', value: 1, negated };
  }
  if (/^si (?:no )?(?:tienes|posees|llevas) otr[ao]\s+arma(?: de mano)?\b/u.test(text)) {
    return inventoryRule(/\barma de mano\b/u.test(text) ? 'Arma de mano' : 'Arma', negated);
  }
  const rankText = text.match(/\b(?:rango|grado de|nivel (?:de (?:entrenamiento|adiestramiento) )?)\b[^.!?]{0,95}/u)?.[0];
  const rankName = rankText && Object.keys(ranks).find(name => new RegExp(`\\b${name}\\b`, 'u').test(rankText));
  const rankCount = rankText?.match(/\b(\d+|una|un|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)\s+disciplinas\b/u)?.[1];
  const minimum = rankCount ? Number(rankCount) || counts[rankCount] : ranks[rankName];
  const rank = minimum ? { kind: 'rank', value: minimum, negated: /\b(?:no|sin) (?:has|haber)\b/u.test(text) } : null;
  if (/(?:\bdisciplinas?\b|\bdemostracion\b|^si\s+(?:no\s+)?dominas\s+)/u.test(text)) {
    const prefix = disciplineKey(text.split(/[.;]|\s+(?:puedes|pero|pasa|pasando|y quieres|y deseas|debes)\b/u)[0]);
    let remaining = prefix;
    const matches = [...disciplines].sort((a, b) => b.length - a.length).flatMap(name => {
      const marker = disciplineKey(name);
      const where = remaining.indexOf(marker);
      if (where < 0 || /[a-z]/u.test(remaining[where - 1] ?? '') || /[a-z]/u.test(remaining[where + marker.length] ?? '')) return [];
      remaining = remaining.replace(marker, ' '.repeat(marker.length));
      return [{ name, where }];
    }).sort((a, b) => a.where - b.where);
    if (matches.length > 1) {
      const any = matches.slice(1).some(({ where }, index) => /\bo\b/u.test(prefix.slice(matches[index].where + disciplineKey(matches[index].name).length, where)));
      return { kind: 'discipline', name: matches.map(({ name }) => name).join(any ? ' o ' : ' y '),
        names: matches.map(({ name }) => name), any, negated, rank };
    }
    const name = matches[0]?.name;
    const named = name ?? label.match(/\bdisciplina\s+d(?:e|el)\s+([A-ZÁÉÍÓÚÜÑ][^,.!?:;]{1,65}?)(?=\s+(?:puedes|y\s+(?:quieres|deseas|decides)|para|pasa(?:ndo)?\b)|[,.!?:;]|$)/u)?.[1];
    if (named) {
      const skill = { kind: 'discipline', name: named, negated };
      if (rank && /\bo\s+(?:si\s+)?(?:posees|has alcanzado)\b/u.test(text)) return { kind: 'any', alternatives: [skill, rank] };
      return { ...skill, rank: negated ? null : rank };
    }
  }
  if (rank) return { ...rank, label: 'Usar tu rango' };
  const quantity = text.match(/^si\s+(?:no\s+)?(?:tienes|posees|llevas)\s+(?:(?:al menos|un minimo de)\s+)?(\d+|una|un|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|otra)\s+(flechas?|comidas?)\b/u);
  if (quantity) return { kind: 'quantity', name: quantity[2].replace(/s$/u, ''), value: Number(quantity[1]) || counts[quantity[1]] || 1, negated };
  const object = label.match(/^si\s+(?:no\s+)?(?:tienes|posees|llevas|dispones de)\s+(?:un|una|el|la|los|las|ning[uú]n|ninguna|alg[uú]n|alguna|otr[oa])\s+(\p{L}[^,.!?:;]{1,80}?)(?=\s+(?:puedes|(?:y|pero)\s+(?:no\s+)?(?:quieres|deseas|decides)|pasa(?:ndo)?\b)|[,.!?:;]|$)/iu);
  const item = object?.[1].replace(/\s+\d+\s+en (?:tu|la) mochila$|\s+en (?:tu|la) mochila$/iu, '');
  if (item && (/^[A-ZÁÉÍÓÚÜÑ]/u.test(item) || /^(?:salvoconducto|gema|llaves?|mapa|arma|cuerda|arco|yesca|antorcha|espada|hacha|poci[oó]n|petardo|anillo|espejo|invitaci[oó]n|redoma|daga|medalla|linterna|esfera)\b/iu.test(item)) &&
      !/\b(?:disciplina[s]?|coronas|resistencia|valor|deseo|intenci[oó]n)\b/u.test(fold(item))) {
    const pieces = item.split(/\s+(?:o|y)\s+(?:un|una|el|la)\s+/iu).map(name => name.trim());
    return { kind: 'item', name: item, names: pieces, any: /\s+o\s+/iu.test(item), negated };
  }
  return null;
}

function eligible(rule, run) {
  if (!rule) return true;
  if (rule.kind === 'none' || rule.kind === 'any' || rule.kind === 'all') {
    const accepts = alternative => eligible(alternative, run);
    const passes = rule.kind === 'all' ? rule.alternatives.every(accepts) :
      rule.alternatives.some(accepts) === (rule.kind === 'any');
    return passes !== Boolean(rule.negated);
  }
  if (rule.kind === 'gold') return rule.negated ? run.gold < rule.value : run.gold >= rule.value;
  if (rule.kind === 'endurance') {
    const reached = rule.strict ? run.endurance > rule.value : run.endurance >= rule.value;
    return reached !== Boolean(rule.negated);
  }
  if (rule.kind === 'rank') return ((run.disciplines?.length ?? 0) >= rule.value) !== Boolean(rule.negated);
  if (rule.kind === 'quantity') {
    const counter = new RegExp(`^(?:(\\d+)\\s+)?${fold(rule.name)}s?\\b`, 'u');
    const amount = run.inventory.reduce((total, item) => {
      const match = fold(item).match(counter);
      return total + (match ? Number(match[1] ?? 1) : 0);
    }, 0);
    return (amount >= rule.value) !== Boolean(rule.negated);
  }
  const values = rule.kind === 'discipline' ? (run.disciplines ?? []) : run.inventory;
  const has = name => values.some(value => {
    if (rule.kind === 'discipline') return disciplineKey(value) === disciplineKey(name);
    const item = normalizedItem(value);
    const needed = normalizedItem(name);
    return item === needed || (needed === 'arco' && isBow(item)) || (needed === 'arma' && /^arco\b/u.test(item)) ||
      (['arma', 'arma de mano'].includes(needed) && /^(?:espada|espadon|sommerswerd|hacha|daga|punal|maza|lanza|martillo|estaca)\b/u.test(item)) ||
      (['laumspur', 'laumwort', 'rendalim', 'oede'].includes(needed) && item.split(' ').includes(needed)) ||
      (needed === 'billete para port bax' && /\bbillete\b.*\bport bax\b/u.test(item));
  });
  const names = rule.names ?? [rule.name];
  const equipped = rule.any ? names.some(has) : names.every(has);
  const found = equipped && eligible(rule.rank, run);
  return rule.negated ? !found : found;
}

export function readerChoices(choices, run, disciplines) {
  const previous = [];
  return choices.map((choice, index) => {
    const text = choice.label ?? '';
    const rule = condition(text, disciplines, previous);
    previous.push(rule);
    const price = text.match(explicitPrice)?.[1];
    const payment = price ? (Number(price) || counts[fold(price)]) :
      rule?.kind === 'gold' && !rule.negated && /\by (?:quieres|deseas) (?:pagarle|comprar un billete)\b/iu.test(text) ? rule.value : null;
    const available = eligible(rule, run) && (payment == null || run.gold >= payment) &&
      (choice.requires ?? []).every(item => run.inventory.includes(item));
    const label = price ? `${actionLabel(text.replace(explicitPrice, ''), rule)} · ${payment} ${payment === 1 ? 'corona' : 'coronas'}` :
      actionLabel(text, rule);
    return { index, available, label, payment };
  });
}

export function readingParagraph(text) {
  return withoutDestination(text)
    .replace(page, 'el destino indicado');
}
