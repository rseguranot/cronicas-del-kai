import { asksForAnswer } from './reader-choices.js';
import { applySceneEntry } from './scene-rules.js';

const terminal = /(?:\baqu[ií] (?:acaba|termina|concluye|finaliza) (?:tu|la)\b|\btu (?:misi[oó]n|aventura|vida|b[uú]squeda) (?:acaba|termina|ha terminado|llega a su fin|finaliza)\b|\btu (?:misi[oó]n|aventura|vida|b[uú]squeda) y tu (?:misi[oó]n|aventura|vida|b[uú]squeda) (?:acaban|terminan) aqu[ií](?=$|[\s.!?])|\bhas fracasado en tu misi[oó]n\b|\bfin de tu (?:misi[oó]n|aventura|vida|b[uú]squeda)\b|(?:^|[.!?]\s*)fin\s*[.!]?\s*$)/iu;
const tragicEnding = /\btu (?:misi[oó]n y tu vida|vida y tu misi[oó]n) (?:encuentran|hallan)\b[^.!?]{0,65}\bun tr[aá]gico final[.!]?\s*$/iu;

// The Spanish editions confirm these destinations in their solution notes.
const kaiPuzzles = {
  'ls-5': { 58: { answers: ['67'], miss: '98', hideMiss: true }, 331: { answers: ['373'] } },
  'ls-7': { 100: { answers: ['34'] }, 306: { answers: ['13'], imageScene: '11' } },
  'ls-8': {
    112: { answers: ['3'], miss: '269' }, 126: { answers: ['16'], miss: '141' },
    141: { answers: ['59'], miss: '338' }, 338: { answers: ['7'], miss: '133' }
  },
  'ls-9': {
    115: { answers: ['5'] }, 204: { answers: ['50'] },
    241: { answers: ['326', '6', '320'] }
  }
};

export function readerPuzzle(book, sceneId, scene) {
  if (book.mode !== 'manual') return null;
  const puzzle = kaiPuzzles[book.id]?.[sceneId];
  if (puzzle && puzzle.answers.every(answer => Object.hasOwn(book.scenes, answer))) return puzzle;
  if (/^ls-(?:[1-9]|1[0-2])$/u.test(book.id)) return null;
  return ['manual', 'linked-special'].includes(routeStatus(scene)) ? {} : null;
}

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

export function answerPuzzle(book, run, puzzle, answer) {
  const target = !puzzle.answers || puzzle.answers.includes(answer) ? answer : puzzle.miss;
  return target == null ? run : jumpToSection(book, run, target);
}
