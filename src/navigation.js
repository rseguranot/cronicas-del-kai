const terminal = /(?:\baqu[ií] (?:acaba|termina|concluye|finaliza) (?:tu|la)\b|\btu (?:misi[oó]n|aventura|vida|b[uú]squeda) (?:acaba|termina|ha terminado|llega a su fin|finaliza)\b|\bfin de tu (?:misi[oó]n|aventura|vida|b[uú]squeda)\b|(?:^|[.!?]\s*)fin\s*[.!]?\s*$)/iu;
const special = /\b(?:acertijo|adivinanza|c[oó]digo|clave|combinaci[oó]n|respuesta|cifra[s]?|suma|resta|multiplica|divide|n[uú]mero secreto)\b/iu;
const sectionRef = /\b(?:secci[oó]n|n[uú]mero|p[aá]gina)\b/iu;

export function routeStatus(scene) {
  const text = scene.text.join(' ');
  const calculated = special.test(text) && sectionRef.test(text);
  if (scene.choices?.length) return calculated ? 'linked-special' : 'linked';
  if (calculated) return 'manual';
  if (terminal.test(text)) return 'ending';
  return 'unlinked';
}

export function routeTargets(scene) {
  return [...new Set((scene.choices ?? []).flatMap(choice => choice.check ? [choice.check.success.to, choice.check.failure.to] : [choice.to]))];
}

export function reachableSections(book) {
  const reached = new Set();
  const stack = [book.start];
  while (stack.length) {
    const id = stack.pop();
    if (!Object.hasOwn(book.scenes, id) || reached.has(id)) continue;
    reached.add(id);
    stack.push(...routeTargets(book.scenes[id]));
  }
  return reached;
}

export function jumpToSection(book, run, target) {
  if (!Object.hasOwn(book.scenes, target) || target === run.scene) return run;
  return {
    ...run, scene: target, turn: run.turn + 1, dialogueStep: 0, tableRoll: null,
    last: { from: run.scene, label: 'Salto indicado por el libro', roll: run.tableRoll ?? null, success: null }
  };
}
