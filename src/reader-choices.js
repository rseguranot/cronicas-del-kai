const move = /\b(?:pas(?:a|ando)|ve|v[eé]te|dir[ií]gete|acude|salta|contin[uú]a|rem[ií]tete|vuelve|regresa)\s+(?:(?:entonces|ahora|en (?:ese|tal) caso)\s+)?(?:(?:al|a\s+(?:la|el)|el|la|a|en\s+(?:la|el))\s+)?(?:(?:n[uú]mero|p[aá]gina|secci[oó]n|apartado|n[.°º]+)\s+(?:n(?:úm(?:ero)?|[.°º])\s*)?)?(\d{1,4})\b/giu;
const calculatedMove = /\b(?:pasa|ve|dir[ií]gete)\s+(?:a la|al)\s+(?:secci[oó]n|apartado|n[uú]mero|p[aá]gina)\s+(?:del mismo n[uú]mero|correspondiente(?: al resultado)?)(?:[.]\s*\d{1,4}\b)?/giu;
const fold = text => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
const capital = text => text ? text[0].toLocaleUpperCase('es') + text.slice(1) : text;

export function withoutDestination(text) {
  return text.replace(move, '').replace(calculatedMove, '').replace(/[\s,;:]+([.!?])/g, '$1').replace(/(?:^|\s+)[.]($|\s+)/g, '$1').replace(/[\s,;:]+$/, '').trim();
}

export function actionLabel(label, route, continuation = 'Continuar') {
  const clean = withoutDestination(label);
  if (!clean || /^(?:(?:al|la|el)\s+)?(?:(?:n[uú]mero|p[aá]gina|secci[oó]n)\s+)?\d+[.]?$/iu.test(clean)) return continuation;
  const action = clean.match(/^(?:si\s+)?(?:deseas|prefieres|quieres|decides|optas por|te propones)\s+(.+)$/iu)?.[1];
  if (action) return capital(action.replace(/[.]$/, ''));
  if (route?.kind === 'discipline' && !route.negated && /^si\s+[^,]+$/iu.test(clean)) return `Usar ${route.name}`;
  if (route?.negated && route.name && /^si\s+[^,]+$/iu.test(clean)) return `Seguir sin ${route.name}`;
  return clean;
}

function normalizedItem(text) {
  return fold(text).replace(/^(?:un|una|el|la|los|las)\s+/u, '').replace(/[^\p{L}\d]+/gu, ' ').trim();
}

function condition(label, disciplines, previous) {
  const text = fold(label);
  if (!/^si\b/u.test(text)) return null;
  const negated = /^si\s+no\b/u.test(text);
  const coins = text.match(/^si\s+(?:tienes|posees|llevas|dispones de)\s+(\d+)\s+(?:coronas|monedas)(?:\s+de oro)?\b/u);
  if (coins) return { kind: 'gold', value: Number(coins[1]) };
  const life = text.match(/^si\s+(?:tienes|te quedan)\s+(menos|mas)\s+de\s+(\d+)\s+puntos? de resistencia\b/u);
  if (life) return { kind: life[1] === 'menos' ? 'below' : 'above', value: Number(life[2]) };
  if (negated && /\bo\s+no\s+(?:quieres|deseas|decides)\b/u.test(text)) return null;
  if (/^si no (?:la posees|lo posees|posees esa (?:habilidad|destreza|disciplina)|tienes ese objeto)[,\s.]/u.test(text) && previous?.kind) return { ...previous, negated: !previous.negated };
  if (/(?:\bdisciplina\b|^si\s+(?:no\s+)?dominas\s+)/u.test(text) && !/\b(?:o bien|o tienes|o posees|o dominas)\b/u.test(text)) {
    const name = [...disciplines].sort((a, b) => b.length - a.length).find(value => {
      const marker = fold(value);
      const where = text.indexOf(marker);
      return where >= 0 && !/[a-z]/u.test(text[where - 1] ?? '') && !/[a-z]/u.test(text[where + marker.length] ?? '');
    });
    const named = name ?? label.match(/\bdisciplina\s+d(?:e|el)\s+([A-ZÁÉÍÓÚÜÑ][^,.!?:;]{1,65}?)(?=\s+(?:puedes|y\s+(?:quieres|deseas|decides)|para|pasa(?:ndo)?\b)|[,.!?:;]|$)/u)?.[1];
    if (named) return { kind: 'discipline', name: named, negated };
  }
  const object = label.match(/^si\s+(?:no\s+)?(?:tienes|posees|llevas)\s+(?:un|una|el|la)\s+(\p{L}[^,.!?:;]{1,60}?)(?=\s+(?:puedes|y\s+(?:quieres|deseas|decides)|pasa(?:ndo)?\b)|[,.!?:;]|$)/iu);
  if (object && /^[A-ZÁÉÍÓÚÜÑ]/u.test(object[1]) && !/\b(?:disciplina|coronas|resistencia)\b/u.test(fold(object[1]))) {
    return { kind: 'item', name: object[1].trim(), negated };
  }
  return null;
}

function eligible(rule, run) {
  if (!rule) return true;
  if (rule.kind === 'gold') return run.gold >= rule.value;
  if (rule.kind === 'below') return run.endurance < rule.value;
  if (rule.kind === 'above') return run.endurance > rule.value;
  const values = rule.kind === 'discipline' ? (run.disciplines ?? []) : run.inventory;
  const found = values.some(value => normalizedItem(value) === normalizedItem(rule.name));
  return rule.negated ? !found : found;
}

export function readerChoices(choices, run, disciplines) {
  let previous = null;
  return choices.map((choice, index) => {
    const rule = condition(choice.label, disciplines, previous);
    previous = rule;
    const available = eligible(rule, run) && (choice.requires ?? []).every(item => run.inventory.includes(item));
    return { index, available, label: actionLabel(choice.label, rule) };
  });
}

export function readingParagraph(text) {
  return withoutDestination(text)
    .replace(/\b(?:el\s+)?(?:n[uú]mero|p[aá]gina|secci[oó]n)\s+\d{1,4}\b/giu, 'el destino indicado')
    .replace(/\b(?:al|a\s+la)\s+(?:n[uú]mero|p[aá]gina|secci[oó]n)\b/giu, 'a tu destino');
}
