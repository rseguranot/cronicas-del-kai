import { bowMasteryBonus, isBow } from './magnakai-inventory.js';
import { legacyTournamentBows, tournamentLoan } from './quarlen-tournament.js';

const scoringLine = /^(.+?):{1,2}\s*destreza en el combate\s+(\d+)\s+resistencia\s*\(\s*o\s+blancos\s*\)\s*(\d+)$/iu;
const openingScore = /comienzas con (\d+) puntos de resistencia\s*\(\s*o\s+blancos\s*\)/iu;
const lossCondition = /^si eres el primero en perder los (\d+) blancos\b/iu;
const winCondition = /^si (.+?) es el primero en perder los (\d+) blancos\b/iu;
const equipmentCondition = /^si est[aá]s usando (?:el|un) (.+?) y eliges un ([0-9])\b/iu;
const sameItem = (first, second) => first.localeCompare(second, 'es', { sensitivity: 'base' }) === 0;

export function archeryContest(book, run) {
  if (book.mode !== 'manual') return null;
  const scene = book.scenes[run.scene];
  const enemy = scene?.text.find(line => scoringLine.test(line))?.match(scoringLine);
  if (!enemy) return null;
  const [, name, skill, targets] = enemy;
  const enemySkill = Number(skill);
  const text = scene.text.join(' ');
  const initialTargets = Number(text.match(openingScore)?.[1]);
  if (!Number.isSafeInteger(enemySkill) || !Number.isSafeInteger(initialTargets) || initialTargets <= 0 || initialTargets !== Number(targets) ||
      !/no necesitas descontar ninguna flecha/iu.test(text)) return null;

  const choices = scene.choices ?? [];
  const loss = choices.find(choice => Number(choice.label.match(lossCondition)?.[1]) === initialTargets);
  const win = choices.find(choice => {
    const condition = choice.label.match(winCondition);
    return condition && sameItem(condition[1], name) && Number(condition[2]) === initialTargets;
  });
  const equipment = choices.find(choice => equipmentCondition.test(choice.label));
  if (!loss || !win || !equipment || new Set([loss.to, win.to, equipment.to]).size !== 3 ||
      ![loss, win, equipment].every(choice => Object.hasOwn(book.scenes, choice.to))) return null;

  const [, brokenBow, roll] = equipment.label.match(equipmentCondition);
  const loan = book.id === 'ls-6' ? tournamentLoan(run) : null;
  const owned = [...new Set(run.inventory.map(item => item.trim()).filter(isBow))];
  const legacyLoans = book.id === 'ls-6' && run.scene === '26' && run.last?.from === '340' && !loan && !owned.length ?
    legacyTournamentBows(run) : [];
  const bows = loan ? [loan.bow] : legacyLoans.length ? legacyLoans.map(({ bow }) => bow) : owned;
  const saved = run.archeryBow;
  const selection = !loan && saved?.turn === run.turn && saved.scene === run.scene ? saved.item : null;
  const bow = selection ?? (bows.length === 1 ? bows[0] : null);
  const penalty = loan?.penalty ?? legacyLoans.find(loan => loan.bow === bow)?.penalty;
  return {
    enemies: [{ name, skill: enemySkill, endurance: initialTargets }],
    victories: [win.to], contestLoss: loss.to, contestStart: initialTargets, psychicImmune: true,
    archery: { bows, bow: bows.includes(bow) ? bow : null, failure: bow && sameItem(bow, brokenBow) ?
      { to: equipment.to, value: Number(roll) } : null },
    mastery: bowMasteryBonus(run),
    ...(penalty ? { skillPenalty: penalty, penaltyLabel: bow } : {})
  };
}

export function selectArcheryBow(run, contest, item) {
  const alreadyStarted = run.bookCombat?.turn === run.turn && run.bookCombat.scene === run.scene;
  if (!contest?.archery?.bows.includes(item) || alreadyStarted) return run;
  return { ...run, archeryBow: { item, scene: run.scene, turn: run.turn } };
}
