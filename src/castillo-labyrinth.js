import { isWeapon } from './magnakai-inventory.js';

const confiscation = /tacha en tu carta de acci[oó]n todas las armas/iu;
const restoredGear = /encuentras las armas que te fueron confiscadas/iu;
const labLaumspur = /laumspur concentrado.*devuelve 8 puntos de resistencia/iu;
const takesLorestone = /tu resistencia recupera la puntuaci[oó]n original/iu;
const lorestone = 'Piedra de la Ciencia de Herdos';
const preciousSword = /^(?:sommerswerd|espada del sol|espada de sommer)$/iu;
const spareSword = {
  96: /enfundas el arma reci[eé]n hallada/iu,
  182: /enlazar la empu[ñn]adura de la espada con tu cuerda/iu,
  279: /la espada se levanta del bloque/iu
};
export const labyrinthSword = 'Espada del laberinto';

function sectionMatches(book, scene, pattern) {
  return book.id === 'ls-7' && book.mode === 'manual' &&
    book.scenes[scene]?.text.some(line => pattern.test(line));
}

export function castilloLabyrinthRecovery(book, scene) {
  return (scene === '15' && sectionMatches(book, scene, labLaumspur)) ||
    (['118', '250', '267'].includes(scene) && sectionMatches(book, scene, takesLorestone));
}

export function castilloLabyrinthEntry(book, run) {
  const { scene } = run;
  if (['264', '335'].includes(scene) && sectionMatches(book, scene, confiscation)) {
    if (run.castilloConfiscatedTurn === run.turn) return run;
    const seized = item => isWeapon(item) || preciousSword.test(item.trim()) || /^(?:\d+\s+)?petardos?$/iu.test(item.trim());
    const loss = scene === '335' && sectionMatches(book, scene, /pierdes 1 punto de resistencia/iu) ? 1 : 0;
    return { ...run, inventory: run.inventory.filter(item => !seized(item)), castilloConfiscatedTurn: run.turn,
      castilloConfiscated: [...new Set([...(run.castilloConfiscated ?? []), ...run.inventory.filter(seized)])],
      endurance: Math.max(0, run.endurance - loss) };
  }
  if (scene === '15' && sectionMatches(book, scene, restoredGear)) {
    const items = [...new Set([...run.inventory, ...(run.castilloConfiscated ?? [])])];
    const restored = !run.castilloLabLaumspur && run.endurance > 0 && run.initialEndurance != null && castilloLabyrinthRecovery(book, scene);
    const gain = restored ? Math.max(0, Math.min(8, run.initialEndurance - run.endurance)) : 0;
    return { ...run, inventory: items, castilloConfiscated: [], endurance: run.endurance + gain,
      ...(restored ? { castilloLabLaumspur: true, combatLoss: Math.max(0, (run.combatLoss ?? 0) - gain) } : {}) };
  }
  if (['118', '250', '267'].includes(scene) && sectionMatches(book, scene, takesLorestone)) {
    const inventory = run.inventory.includes(lorestone) ? run.inventory : [...run.inventory, lorestone];
    const restored = !run.castilloLoreRestored && run.endurance > 0 && run.initialEndurance != null;
    return restored ? { ...run, inventory, endurance: Math.max(run.endurance, run.initialEndurance), combatLoss: 0,
      castilloLoreRestored: true } : { ...run, inventory };
  }
  if (Object.hasOwn(spareSword, scene) && sectionMatches(book, scene, spareSword[scene]) && !run.castilloLabSword) {
    const inventory = run.inventory.includes(labyrinthSword) ? run.inventory : [...run.inventory, labyrinthSword];
    return { ...run, inventory, castilloLabSword: true };
  }
  return null;
}

export function castilloWeaponChoices(book, run) {
  const weapons = run.inventory.filter(item => isWeapon(item) && !preciousSword.test(item.trim()));
  const { scene } = run;
  const atRestore = scene === '15' && sectionMatches(book, scene, restoredGear);
  const atSword = Object.hasOwn(spareSword, scene) && sectionMatches(book, scene, spareSword[scene]);
  return weapons.length > 2 && (atRestore || atSword) ? weapons : [];
}

export function leaveCastilloWeapon(book, run, item) {
  if (!castilloWeaponChoices(book, run).includes(item)) return run;
  const index = run.inventory.indexOf(item);
  return { ...run, inventory: run.inventory.filter((_, position) => position !== index) };
}
