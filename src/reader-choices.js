const move = /\b(?:(?:antes|despu[eé]s) de pasar|(?:y|o|debes) pasar|pas(?:a|ando)|repasa|ve|v[eé]te|dir[ií]gete|acude|salta|contin[uú]a|sigue|rem[ií]tete|vuelve|regresa)\s+(?:(?:entonces|ahora|directamente|inmediatamente|de nuevo|otra vez|en (?:ese|tal) caso)\s+)*(?:(?:al|a\s+(?:la|el)|el|la|a|en\s+(?:la|el))\s+)?(?:(?:n[uú]mero|p[aá]gina|secci[oó]n|apartado|n[.°º]+)\s+(?:n(?:úm(?:ero)?|[.°º])\s*)?)?(\d{1,4})\b/giu;
const page = /\b(?:(?:el|la)\s+)?(?:p[aá]gina|secci[oó]n|apartado)\s+(?:n(?:úmero|[.°º])\s*)?\d{1,4}\b/giu;
const calculatedMove = /\b(?:pasa|ve|dir[ií]gete)\s+(?:a la|al)\s+(?:secci[oó]n|apartado|referencia|n[uú]mero|p[aá]gina|entrada)\s+(?:del mismo n[uú]mero|correspondiente al resultado|que (?:indican|lleva ese n[uú]mero|tenga (?:el mismo n[uú]mero que el total|la cifra resultante))|cuyo n[uú]mero (?:coincida con la respuesta|sea el de ese total)|de la respuesta)(?:[.]\s*\d{1,4}\b)?/giu;
const fold = text => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
const capital = text => text ? text[0].toLocaleUpperCase('es') + text.slice(1) : text;

export function asksForAnswer(text) {
  return text.search(calculatedMove) !== -1;
}

export function withoutDestination(text) {
  return text.replace(/(?<!\d)([.?!])\d{1,3}(?=\s|$)/g, '$1').replace(calculatedMove, '').replace(move, '').replace(/([.!?])\s+\.(?=\s|$)/g, '$1')
    .replace(/\s+(?:y|o)\s*([.!?])/giu, '$1').replace(/[\s,;:]+([.!?])/g, '$1')
    .replace(/(?:^|\s+)[.]($|\s+)/g, '$1').replace(/\s{2,}/g, ' ').replace(/[\s,;:]+$/, '').trim();
}

export function actionLabel(label, route, continuation = 'Continuar') {
  const clean = withoutDestination(label).replace(page, '').replace(/\s*\((?:\s*\d{1,4})?\s*\)\s*$/, '').replace(/[\s,;:]+$/, '');
  if (!clean || /^(?:(?:al|la|el)\s+)?(?:(?:n[uú]mero|p[aá]gina|secci[oó]n)\s+)?\d+[.]?$/iu.test(clean)) return continuation;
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
  return fold(text).replace(/^(?:un|una|el|la|los|las|\d+)\s+/u, '').replace(/[^\p{L}\d]+/gu, ' ').trim();
}

function condition(label, disciplines, previous) {
  const text = fold(label);
  if (!/^si\b/u.test(text)) return null;
  const negated = /^si\s+no\b/u.test(text);
  const prior = previous.at(-1);
  if (/^si no\b.*\bo (?:si )?no\s+(?:quieres|deseas|decides)\b/u.test(text)) return null;
  if (/^si no\b.*\b(?:ni una cosa ni otra|ningun[ao] de (?:es[ao]s|est[ao]s)|ni llevas ninguna de estas armas)\b/u.test(text)) {
    const alternatives = previous.filter(rule => rule && !rule.negated);
    if (alternatives.length) return { kind: 'none', alternatives, label: 'Seguir sin usar las opciones anteriores' };
  }
  const coins = text.match(/\b(?:tienes|posees|llevas|dispones de)\s+(?:al menos\s+)?(\d+)\s+(?:coronas|monedas)(?:\s+de oro)?\b/u);
  if (coins && !/\bo (?:no |si )?/u.test(text)) return { kind: 'gold', value: Number(coins[1]), negated };
  const life = text.match(/^si\s+(?:tienes|te quedan)\s+(menos|mas)\s+de\s+(\d+)\s+puntos? de resistencia\b/u);
  if (life) return { kind: life[1] === 'menos' ? 'below' : 'above', value: Number(life[2]) };
  if (prior && /^si (?:no\s*[,;:]|(?:no (?:(?:la|lo) (?:posees|tienes|dominas|conoces)|dispones de ella|(?:posees|dominas) (?:es[ae]|est[ae]) (?:habilidad|destreza|disciplina|objeto)|tienes ese objeto)|esta (?:habilidad|disciplina) no (?:esta|figura) entre las tuyas)\b)/u.test(text)) {
    return { ...prior, negated: !prior.negated };
  }
  if (/^si (?:no )?(?:tienes|dispones de) (?:bastante|suficiente[s]?) (?:dinero|coronas de oro)\b/u.test(text) && prior?.kind === 'gold') return { ...prior, negated };
  if (/^si no tienes salvoconducto\b/u.test(text)) {
    const alternatives = previous.filter(rule => rule?.kind === 'item' && !rule.negated && /^salvoconducto\b/u.test(fold(rule.name)));
    if (alternatives.length) return { kind: 'none', alternatives, label: 'Seguir sin salvoconducto' };
  }
  if (/^si tienes billete para el viaje a port bax\b/u.test(text)) return { kind: 'item', name: 'Billete para Port Bax' };
  if (/^si tienes hierbas de laumspur\b/u.test(text)) return { kind: 'item', name: 'Laumspur' };
  if (/(?:\bdisciplinas?\b|^si\s+(?:no\s+)?dominas\s+)/u.test(text) && !/\b(?:o tienes|o llevas|o posees|o dominas|ni llevas|ni tienes)\b/u.test(text)) {
    const prefix = text.split(/[,.;]|\s+(?:puedes|pero|pasa|pasando|y quieres|y deseas|debes)\b/u)[0];
    let remaining = prefix;
    const matches = [...disciplines].sort((a, b) => b.length - a.length).flatMap(name => {
      const marker = fold(name);
      const where = remaining.indexOf(marker);
      if (where < 0 || /[a-z]/u.test(remaining[where - 1] ?? '') || /[a-z]/u.test(remaining[where + marker.length] ?? '')) return [];
      remaining = remaining.replace(marker, ' '.repeat(marker.length));
      return [{ name, where }];
    }).sort((a, b) => a.where - b.where);
    if (matches.length > 1) {
      const any = matches.slice(1).some(({ where }, index) => /\bo\b/u.test(prefix.slice(matches[index].where + fold(matches[index].name).length, where)));
      return { kind: 'discipline', name: matches.map(({ name }) => name).join(any ? ' o ' : ' y '),
        names: matches.map(({ name }) => name), any, negated };
    }
    const name = matches[0]?.name;
    const named = name ?? label.match(/\bdisciplina\s+d(?:e|el)\s+([A-ZÁÉÍÓÚÜÑ][^,.!?:;]{1,65}?)(?=\s+(?:puedes|y\s+(?:quieres|deseas|decides)|para|pasa(?:ndo)?\b)|[,.!?:;]|$)/u)?.[1];
    if (named) return { kind: 'discipline', name: named, negated };
  }
  const object = label.match(/^si\s+(?:no\s+)?(?:tienes|posees|llevas|dispones de)\s+(?:un|una|el|la|ning[uú]n|ninguna)\s+(\p{L}[^,.!?:;]{1,80}?)(?=\s+(?:puedes|(?:y|pero)\s+(?:no\s+)?(?:quieres|deseas|decides)|pasa(?:ndo)?\b)|[,.!?:;]|$)/iu);
  if (object && (/^[A-ZÁÉÍÓÚÜÑ]/u.test(object[1]) || /^(?:salvoconducto|gema|llave|mapa|arma|cuerda|arco|yesca|antorcha|espada|hacha|poci[oó]n)\b/iu.test(object[1])) &&
      !/\b(?:disciplina[s]?|coronas|resistencia|valor|deseo|intenci[oó]n)\b/u.test(fold(object[1]))) {
    const pieces = object[1].split(/\s+(?:o|y)\s+(?:un|una|el|la)\s+/iu).map(name => name.trim());
    return { kind: 'item', name: object[1].trim(), names: pieces, any: /\s+o\s+/iu.test(object[1]), negated };
  }
  return null;
}

function eligible(rule, run) {
  if (!rule) return true;
  if (rule.kind === 'none') {
    const found = rule.alternatives.some(alternative => eligible(alternative, run));
    return rule.negated ? found : !found;
  }
  if (rule.kind === 'gold') return rule.negated ? run.gold < rule.value : run.gold >= rule.value;
  if (rule.kind === 'below') return run.endurance < rule.value;
  if (rule.kind === 'above') return run.endurance > rule.value;
  const values = rule.kind === 'discipline' ? (run.disciplines ?? []) : run.inventory;
  const has = name => values.some(value => {
    const item = normalizedItem(value);
    const needed = normalizedItem(name);
    return item === needed || (needed === 'arma' && /^(?:arco|espada|espadon|hacha|daga|punal|maza|lanza|martillo|estaca)\b/u.test(item)) ||
      (needed === 'laumspur' && /\blaumspur\b/u.test(item)) ||
      (needed === 'billete para port bax' && /\bbillete\b.*\bport bax\b/u.test(item));
  });
  const names = rule.names ?? [rule.name];
  const found = rule.any ? names.some(has) : names.every(has);
  return rule.negated ? !found : found;
}

export function readerChoices(choices, run, disciplines) {
  const previous = [];
  return choices.map((choice, index) => {
    const rule = condition(choice.label, disciplines, previous);
    previous.push(rule);
    const available = eligible(rule, run) && (choice.requires ?? []).every(item => run.inventory.includes(item));
    const payment = rule?.kind === 'gold' && !rule.negated && /\by (?:quieres|deseas) pagarle\b/iu.test(choice.label)
      ? rule.value : null;
    return { index, available, label: actionLabel(choice.label, rule), payment };
  });
}

export function readingParagraph(text) {
  return withoutDestination(text)
    .replace(page, 'el destino indicado');
}
