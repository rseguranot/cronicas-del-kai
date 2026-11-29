import { asksForAnswer } from './reader-choices.js';
import { applySceneEntry } from './scene-rules.js';

const terminal = /(?:\baqu[ií] (?:acaba|termina|concluye|finaliza) (?:tu|la)\b|\btu (?:misi[oó]n|aventura|vida|b[uú]squeda) (?:acaba|termina|ha terminado|llega a su fin|finaliza)\b|\btu (?:misi[oó]n|aventura|vida|b[uú]squeda) y tu (?:misi[oó]n|aventura|vida|b[uú]squeda) (?:acaban|terminan) aqu[ií](?=$|[\s.!?])|\bhas fracasado en tu misi[oó]n\b|\bfin de tu (?:misi[oó]n|aventura|vida|b[uú]squeda)\b|(?:^|[.!?]\s*)fin\s*[.!]?\s*$)/iu;
const tragicEnding = /\btu (?:misi[oó]n y tu vida|vida y tu misi[oó]n) (?:encuentran|hallan)\b[^.!?]{0,65}\bun tr[aá]gico final[.!]?\s*$/iu;

export function routeStatus(scene) {
  const text = scene.text.join(' ');
  const calculated = asksForAnswer(text);
  if (scene.choices?.length) return calculated ? 'linked-special' : 'linked';
  if (calculated) return 'manual';
  if (terminal.test(text) || tragicEnding.test(text)) return 'ending';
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
  return applySceneEntry(book, {
    ...run, scene: target, turn: run.turn + 1, dialogueStep: 0, tableRoll: null,
    last: { from: run.scene, label: 'Salto indicado por el libro', roll: run.tableRoll ?? null, success: null }
  });
}
