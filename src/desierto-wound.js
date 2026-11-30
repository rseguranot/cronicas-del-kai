export const desiertoBattleLaumspur = 'Poción Curativa de Laumspur';
export const desiertoOede = /^(?:hierbas?\s+(?:de\s+)?)?oede$/iu;

const isDesierto = book => book.id === 'ls-5' && book.mode === 'manual';

export function isDesiertoSpiderPassage(book, sceneId) {
  if (!isDesierto(book) || sceneId !== '162') return false;
  const scene = book.scenes?.[sceneId];
  return scene?.choices?.length === 1 && scene.choices[0].to === '114' &&
    scene.text.some(line => /si has perdido el uso de un brazo, no puedes luchar.*0\s*=\s*10/iu.test(line));
}

export const desiertoArmUnavailable = (book, run) => isDesierto(book) && Boolean(run.desiertoGangrene);

export function desiertoArmPenalty(book, run) {
  return isDesierto(book) && run.desiertoGangrene === 2 ? 3 : 0;
}

const fightInSection = (run, fight) => fight && fight.scene === run.scene && (fight.turn ?? run.turn) === run.turn;

export function recoverDesiertoEndurance(run, points) {
  const restored = Math.max(0, Math.min(points, (run.initialEndurance ?? Infinity) - run.endurance));
  if (!restored) return run;
  return { ...run, endurance: run.endurance + restored,
    ...(run.combatLoss == null ? {} : { combatLoss: Math.max(0, run.combatLoss - restored) }) };
}

export function desiertoHealingAfterPassage(book, run) {
  if (!isDesierto(book) || !run.endurance || run.initialEndurance == null || !run.combatLoss ||
      !run.disciplines?.some(name => /^curaci[oó]n$/iu.test(name.trim())) ||
      [run.bookCombat, run.combat].some(fight => fightInSection(run, fight))) return run;
  return recoverDesiertoEndurance(run, 1);
}

export function desiertoAfterCombat(run) {
  for (const fight of [run.bookCombat, run.combat]) {
    if (!fight) continue;
    if (fightInSection(run, fight) && (fight.enemyEndurance ?? fight.enemy) === 0) return true;
    if (fight.turn === run.turn - 1 && fight.scene === run.last?.from) return true;
  }
  return run.scene === '2' && run.last?.from === '57';
}

export function desiertoOedeOptions(book, run) {
  if (!isDesierto(book) || !run.endurance || !run.inventory.some(item => desiertoOede.test(item.trim()))) return [];
  const options = [];
  if (desiertoArmUnavailable(book, run)) {
    options.push({ id: 'arm', label: 'Aplicar Oede al brazo' });
  }
  const recovered = Math.max(0, Math.min(10, (run.initialEndurance ?? Infinity) - run.endurance));
  if (recovered && desiertoAfterCombat(run)) {
    options.push({ id: 'endurance', label: 'Tomar Oede · +' + recovered + ' resistencia', recovered });
  }
  return options;
}

export function useDesiertoOede(book, run, id) {
  const option = desiertoOedeOptions(book, run).find(option => option.id === id);
  if (!option) return run;
  const index = run.inventory.findIndex(item => desiertoOede.test(item.trim()));
  const next = { ...run, inventory: run.inventory.filter((_, at) => at !== index) };
  if (id === 'endurance') return recoverDesiertoEndurance(next, option.recovered);
  delete next.desiertoGangrene;
  if (isDesiertoSpiderPassage(book, run.scene) && next.tableRoll != null) next.tableRoll = null;
  return next;
}
