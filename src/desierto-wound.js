export const desiertoBattleLaumspur = 'Poción Curativa de Laumspur';
export const desiertoOede = /^(?:hierbas?\s+(?:de\s+)?)?oede$/iu;

const isDesierto = book => book.id === 'ls-5' && book.mode === 'manual';

export const desiertoArmUnavailable = (book, run) => isDesierto(book) && Boolean(run.desiertoGangrene);

export function desiertoArmPenalty(book, run) {
  return isDesierto(book) && run.desiertoGangrene === 2 ? 3 : 0;
}

export function desiertoAfterCombat(run) {
  for (const fight of [run.bookCombat, run.combat]) {
    if (!fight) continue;
    if (fight.scene === run.scene && (fight.turn ?? run.turn) === run.turn &&
        (fight.enemyEndurance ?? fight.enemy) === 0) return true;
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
  if (id === 'arm') delete next.desiertoGangrene;
  else next.endurance += option.recovered;
  return next;
}
