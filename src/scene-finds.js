import { addMeals } from './scene-meals.js';

const weapon = /^(?:daga|pu[ñn]al|lanza|maza|espada|espad[oó]n|martillo|hacha|estaca|arco)\b/iu;

const finds = {
  113: {
    matches: /\bcomida de laumspur\b.*\b2 comidas\b/iu,
    items: [{ id: '113:laumspur', label: 'Guardar dos comidas de Laumspur', item: '2 Comidas de Laumspur' }]
  },
  124: {
    matches: /\b15 coronas de oro y una llave de plata\b/iu,
    items: [{ id: '124:coronas', label: 'Recoger 15 coronas', gold: 15 },
      { id: '124:llave', label: 'Guardar la llave de plata', item: 'Llave de plata' }]
  },
  137: {
    matches: /\btomas 20 de esas gemas\b/iu,
    items: [{ id: '137:gemas', label: 'Guardar las 20 gemas', item: '20 Gemas de la cripta', special: true }]
  },
  148: {
    matches: /\bapoyado contra el hogar hay un martillo de guerra\b/iu,
    items: [{ id: '148:martillo', label: 'Guardar el martillo de guerra', item: 'Martillo de guerra', weapon: true }]
  },
  164: {
    matches: /es al[eé]ter, una poci[oó]n vigorizante/iu,
    items: [{ id: '164:aleter', label: 'Guardar la poción de aléter', item: 'Poción de aléter' }]
  },
  184: {
    matches: /\b40 coronas de oro, una espada y provisiones suficientes para 4 comidas\b/iu,
    items: [{ id: '184:coronas', label: 'Recoger 40 coronas', gold: 40 },
      { id: '184:espada', label: 'Guardar la espada', item: 'Espada', weapon: true },
      { id: '184:comidas', label: 'Guardar cuatro comidas', meals: 4 }]
  }
};

export function availableFinds(book, run) {
  const scene = Object.hasOwn(finds, run.scene) ? finds[run.scene] : null;
  if (book.id !== 'ls-1' || book.mode !== 'manual' || !scene ||
      !book.scenes[run.scene]?.text.some(text => scene.matches.test(text))) return [];
  const weapons = run.inventory.filter(item => weapon.test(item.trim()));
  return scene.items.filter(find => !run.collectedFinds?.includes(find.id) &&
    (!run.backpackLost || find.gold || find.weapon || find.special) &&
    (!find.weapon || (weapons.length < 2 && !weapons.some(item => item.trim().toLowerCase() === find.item.toLowerCase()))));
}

export function collectFind(book, run, id) {
  const find = availableFinds(book, run).find(candidate => candidate.id === id);
  if (!find) return run;
  const gold = run.gold + (find.gold ?? 0);
  if (!Number.isSafeInteger(gold)) return run;
  const hasItem = find.item && run.inventory.some(item => item.trim().toLocaleLowerCase('es') === find.item.toLocaleLowerCase('es'));
  const inventory = find.meals ? addMeals(run.inventory, find.meals) :
    find.item && !hasItem ? [...run.inventory, find.item] : run.inventory;
  return { ...run, gold, inventory, collectedFinds: [...(run.collectedFinds ?? []), id] };
}
