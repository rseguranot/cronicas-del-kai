const quantities = { una: 1, dos: 2, tres: 3, cuatro: 4 };
const foodName = /^(?:(\d+|una|dos|tres|cuatro)\s+)?(comidas?|raci[oó]n(?:es)?)( especial(?:es)?)?(?: de (laumspur|laumwort|yanis|gnallia|senaras))?$/iu;
const mealSources = { laumspur: 'Laumspur', laumwort: 'Laumwort', yanis: 'Yanis', gnallia: 'Gnallia', senaras: 'Senaras' };
const restorativeMeals = { laumwort: 2, gnallia: 2, senaras: 3 };
export const yanisMeal = 'Comida de Yanis';
const stops = {
  130: /\btienes que tomar ahora una comida\b/iu,
  147: /\bdebes tomar aqu[ií] una comida\b/iu,
  168: /\bdebes comer ahora\b/iu,
  184: /\bdebes tomar una comida\b/iu,
  235: /\bdebes tomar una comida mientras cabalgas\b/iu,
  300: /\bahora est[aá]s hambriento y debes tomar una comida\b/iu
};
const fuegoStops = {
  32: /debes tomar una comida o perder[aá]s 3 puntos de resistencia/iu,
  37: /durante el viaje debes tomar una comida o perder[aá]s 3 puntos de resistencia/iu,
  148: /durante el viaje debes tomar una comida o perder[aá]s 3 puntos de resistencia/iu,
  284: /durante el viaje por el tarnalin debes tomar una comida o perder 3 puntos de resistencia/iu,
  346: /debes tomar aqu[ií] una comida que te cuesta 1 corona/iu
};
const kalteStops = {
  132: /a menos que hayas hecho recientemente una comida/iu,
  155: /debes hacer una comida antes de continuar/iu,
  237: /debes hacer inmediatamente una comida/iu,
  294: /necesitar[aá]s hacer dos comidas despu[eé]s de trabajar/iu
};
const abismoStops = {
  13: /debes hacer una comida de las que llevas en la mochila/iu,
  19: /debes hacer una comida o perder 3 puntos de resistencia/iu,
  78: /debes hacer una comida o perder 3 puntos de resistencia/iu,
  126: /debes hacer una comida o perder 3 puntos de resistencia/iu,
  129: /debes hacer una comida o perder 3 puntos de resistencia/iu,
  139: /debes hacer una comida o perder 3 puntos de resistencia/iu,
  141: /debes hacer una comida o perder 3 puntos de resistencia/iu,
  185: /debes hacer una comida o perder 3 puntos de resistencia/iu,
  188: /debes hacer una comida o perder 3 puntos de resistencia/iu,
  204: /debes hacer una comida o perder 3 puntos de resistencia/iu,
  247: /debes hacer una comida o perder por el contrario 3 puntos de resistencia/iu,
  269: /debes hacer una comida o perder 3 puntos de resistencia/iu,
  324: /debes hacer una comida antes de dormir o perder[aá]s 3 puntos de resistencia/iu,
  339: /debes hacer una comida o perder 3 puntos de resistencia/iu
};
const desiertoStops = {
  137: /debes comer ahora o perder[aá]s 3 puntos de resistencia/iu,
  320: /debes tomar una comida o perder[aá]s 3 puntos de resistencia/iu
};
const piedraStops = {
  146: /tienes que comer ahora o perder[aá]s 3 puntos de resistencia/iu,
  191: /debes comer ahora o perder[aá]s 3 puntos de resistencia/iu
};
const castilloStops = { 5: /debes comer o perder[aá]s 3 puntos de resistencia/iu };
const junglaStops = {
  129: /debes tomar ahora una comida o perder[aá]s 3 puntos de resistencia/iu,
  150: /debes tomar ahora una comida o perder[aá]s 3 puntos de resistencia/iu,
  105: /debes tomar ahora una comida o perder[aá]s 3 puntos de resistencia/iu,
  152: /tomar(?: ahora)? una comida o perder[aá]s 3 puntos de resistencia/iu,
  170: /tomar ahora una comida o perder[aá]s 3 puntos de resistencia/iu,
  175: /debes tomar ahora una comida o perder[aá]s 3 puntos de resistencia/iu,
  226: /tomar una comida o perder[aá]s otros 3 puntos de resistencia/iu
};
const calderoStops = {
  11: /borra 2 comidas.*resta 6 puntos/iu,
  175: /has de tomar una comida o perder 3 puntos de resistencia/iu,
  218: /debes consumir una comida o perder 3 puntos de resistencia/iu,
  63: /tiempo de consumir una comida o de perder 3 puntos de resistencia/iu,
  247: /has de consumir comida o perder 3 puntos de resistencia/iu,
  252: /has de tomar una comida o perder 3 puntos de resistencia/iu
};
const tiempoMealRequired = /debes consumir una comida o perder 3 puntos de resistencia/iu;
const tiempoStops = {
  35: tiempoMealRequired,
  74: /has de consumir una comida o perder 3 puntos de resistencia/iu,
  138: /has de consumir una comida o perder 3 puntos de resistencia/iu,
  143: /tienes que consumir una comida o perder 3 puntos de resistencia/iu,
  245: /tienes que consumir una comida o perder 3 puntos de resistencia/iu,
  276: /has de consumir una comida o perder 3 puntos de resistencia/iu,
  334: tiempoMealRequired
};
const senoresStops = {
  137: /debes tomar una comida ahora o perder[aá]s 3 puntos de resistencia/iu,
  144: /debes tomar una comida o perder 3 puntos de resistencia/iu,
  157: /debes tomar una comida o perder[aá]s 3 puntos de resistencia/iu,
  174: /debes tomar una comida o perder 3 puntos de resistencia/iu,
  271: /debes tomar una comida o perder 3 puntos de resistencia/iu,
  284: /mientras aguardas, debes tomar una comida o perder[aá]s 3 puntos de resistencia/iu,
  338: /debes tomar una comida o perder 3 puntos de resistencia/iu
};
const torgarStops = {
  59: /debes consumir una comida o perder 3 puntos de resistencia/iu,
  140: /has de consumir una comida o perder 3 puntos de resistencia/iu,
  175: /ahora debes consumir una comida o perder 3 puntos de resistencia/iu,
  186: /ahora debes consumir una comida o perder 3 puntos de resistencia/iu,
  204: /ahora tienes que consumir una comida o perder 3 puntos de resistencia/iu,
  205: /ahora has de consumir una comida o perder 3 puntos de resistencia/iu,
  250: /tienes ahora que consumir una comida o perder 3 puntos de resistencia/iu,
  259: /debes consumir una comida o perder 3 puntos de resistencia/iu,
  335: /has de consumir ahora una comida o perder 3 puntos de resistencia/iu
};
const mealStops = {
  'ls-1': stops, 'ls-2': fuegoStops, 'ls-3': kalteStops, 'ls-4': abismoStops,
  'ls-5': desiertoStops, 'ls-6': piedraStops, 'ls-7': castilloStops, 'ls-8': junglaStops, 'ls-9': calderoStops,
  'ls-10': torgarStops, 'ls-11': tiempoStops, 'ls-12': senoresStops
};

function foodItem(item, index) {
  const match = item.trim().match(foodName);
  if (!match) return null;
  const [, quantity, name, special, origin] = match;
  const count = quantity ? quantities[quantity.toLowerCase()] ?? Number(quantity) : 1;
  if (!Number.isSafeInteger(count) || count < 1) return null;
  const ration = /^raci/iu.test(name);
  const type = origin?.toLowerCase() ?? 'ration';
  const label = origin ? 'Comida de ' + mealSources[type] : ration ? special ? 'Ración especial' : 'Ración' : 'Comida';
  const plural = origin ? 'Comidas de ' + mealSources[type] : ration ? special ? 'Raciones especiales' : 'Raciones' : 'Comidas';
  return { index, count, type, label, plural };
}

export function hasMeal(inventory) {
  return inventory.some(item => foodItem(item));
}

export function mealCount(item) {
  return foodItem(item)?.count ?? 0;
}

export function removeMealUnits(item, count) {
  const meal = foodItem(item);
  const left = meal.count - count;
  return left === 1 ? meal.label : left > 1 ? left + ' ' + meal.plural : null;
}

export function consumeLaumwort(book, run) {
  return consumeRestorativeMeal(book, run, 'laumwort');
}

export function consumeRestorativeMeal(book, run, id) {
  if (book.mode !== 'manual' || !run.endurance || run.endurance >= (run.initialEndurance ?? run.endurance)) return run;
  if (mealOptions(book, run).some(option => option.id === id)) return takeMeal(book, run, id);
  return consumePackedMeal(book, run, id);
}

export function addMeals(inventory, quantity, label = 'Comida') {
  const existing = inventory.map(foodItem).filter(item => item?.label === label);
  const total = existing.reduce((count, item) => count + item.count, quantity);
  if (!Number.isSafeInteger(total)) return inventory;
  const replaced = new Set(existing.map(item => item.index));
  return [...inventory.filter((_, index) => !replaced.has(index)), total === 1 ? label : `${total} ${foodItem(label).plural}`];
}

export function eatYanisMeal(book, run, required = false) {
  const meal = run.inventory.map(foodItem).find(item => item?.type === 'yanis');
  if (book.id !== 'ls-11' || book.mode !== 'manual' || !meal || !run.endurance) return run;
  const endurance = Math.max(run.endurance, Math.min(run.endurance + 3, run.initialEndurance ?? Number.MAX_SAFE_INTEGER));
  if (!required && endurance === run.endurance) return run;
  const inventory = run.inventory.map((item, index) => index === meal.index ? removeMealUnits(item, 1) : item).filter(Boolean);
  return { ...run, inventory, endurance };
}

export function packedMealOptions(run) {
  const types = [...new Set(run.inventory.map(foodItem).filter(Boolean).map(item => item.type))];
  return types.map(id => ({ id, label: id === 'yanis' ? 'Comer la ración de Yanis' :
    mealSources[id] ? 'Comer ' + mealSources[id] : 'Comer una ración' }));
}

export function consumePackedMeal(book, run, id) {
  if (book.id === 'ls-10' && ['27', '54'].includes(run.scene)) return run;
  if (id === 'yanis') return eatYanisMeal(book, run, true);
  const meal = run.inventory.map(foodItem).find(item => item?.type === id);
  if (!meal) return run;
  const inventory = run.inventory.map((item, index) => index === meal.index ? removeMealUnits(item, 1) : item).filter(Boolean);
  if (Object.hasOwn(restorativeMeals, id)) {
    const restored = Math.min(restorativeMeals[id], Math.max(0, (run.initialEndurance ?? run.endurance) - run.endurance));
    return { ...run, inventory, endurance: run.endurance + restored,
      ...(restored ? { combatLoss: Math.max(0, (run.combatLoss ?? 0) - restored) } : {}) };
  }
  const endurance = book.id === 'ls-2' && id === 'laumspur' ?
    Math.max(run.endurance, Math.min(run.endurance + 3, run.initialEndurance ?? Number.MAX_SAFE_INTEGER)) : run.endurance;
  return { ...run, inventory, endurance };
}

export function mealOptions(book, run) {
  const volume = mealStops[book.id];
  const meal = volume?.[run.scene];
  const abismoRefusedDinner = volume === abismoStops && run.scene === '13';
  const ruleScene = abismoRefusedDinner && run.last?.from === '165' ? '165' : run.scene;
  if (!meal || book.mode !== 'manual' || run.mealTurn === run.turn ||
      !book.scenes[ruleScene]?.text.some(text => meal.test(text))) return [];
  if (book.id === 'ls-3' && run.scene === '294' || volume === calderoStops && run.scene === '11') {
    const enough = run.inventory.reduce((total, item) => total + mealCount(item), 0) >= 2;
    return enough ? [{ id: 'double', label: 'Comer dos raciones' }] :
      [{ id: 'exhaustion', label: 'Seguir sin comer (−6 resistencia)' }];
  }
  const inn = book.id === 'ls-2' && run.scene === '346';
  const cannotHuntHere = (book.id === 'ls-3' && ['132', '155', '237'].includes(run.scene)) ||
    (volume === abismoStops && ['13', '19', '78', '129', '141', '185', '269', '324', '339'].includes(run.scene)) ||
    volume === desiertoStops || (volume === calderoStops && ['175', '218'].includes(run.scene)) ||
    (volume === torgarStops && run.scene === '250') || (volume === tiempoStops && run.scene !== '245') ||
    (volume === senoresStops && ['144', '157', '174', '338'].includes(run.scene));
  if (book.id === 'ls-3' && run.scene === '132' && ['295', '309'].includes(run.last?.from)) return [];
  if (!inn && !cannotHuntHere && run.disciplines?.some(name => name.trim().toLowerCase() === (['ls-6', 'ls-7', 'ls-8', 'ls-9', 'ls-10', 'ls-11', 'ls-12'].includes(book.id) ? 'arte de cazar' : 'caza'))) return [{ id: 'hunt', label: 'Cazar para comer' }];
  const options = volume === piedraStops && run.backpackLost ? [] : packedMealOptions(run);
  if (inn && run.gold >= 1) options.push({ id: 'buy', label: 'Comprar una comida · 1 corona' });
  return options.length ? options : [{ id: 'skip', label: 'Seguir sin comer (−3 resistencia)' }];
}

export function takeMeal(book, run, id) {
  if (!mealOptions(book, run).some(option => option.id === id)) return run;
  const next = { ...run, mealTurn: run.turn };
  if (id === 'hunt') return next;
  if (id === 'buy') return { ...next, gold: run.gold - 1 };
  if (id === 'skip') return { ...next, endurance: Math.max(0, run.endurance - 3) };
  if (id === 'exhaustion') return { ...next, endurance: Math.max(0, run.endurance - 6) };
  if (id === 'double') {
    let needed = 2;
    const inventory = run.inventory.map(item => {
      const count = Math.min(needed, mealCount(item));
      needed -= count;
      return count ? removeMealUnits(item, count) : item;
    }).filter(Boolean);
    return { ...next, inventory };
  }
  return consumePackedMeal(book, next, id);
}
