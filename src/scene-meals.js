const quantities = { una: 1, dos: 2, tres: 3, cuatro: 4 };
const foodName = /^(?:(\d+|una|dos|tres|cuatro)\s+)?(comidas?|raci[oó]n(?:es)?)( especiales?)?( de laumspur)?$/iu;
const stops = {
  130: /\btienes que tomar ahora una comida\b/iu,
  147: /\bdebes tomar aqu[ií] una comida\b/iu,
  168: /\bdebes comer ahora\b/iu,
  184: /\bdebes tomar una comida\b/iu,
  235: /\bdebes tomar una comida mientras cabalgas\b/iu,
  300: /\bahora est[aá]s hambriento y debes tomar una comida\b/iu
};
const fuegoStops = { 32: /debes tomar una comida o perder[aá]s 3 puntos de resistencia/iu };

function foodItem(item, index) {
  const match = item.trim().match(foodName);
  if (!match) return null;
  const [, quantity, name, special, herb] = match;
  const count = quantity ? quantities[quantity.toLowerCase()] ?? Number(quantity) : 1;
  if (!Number.isSafeInteger(count) || count < 1) return null;
  const ration = /^raci/iu.test(name);
  const type = herb ? 'laumspur' : 'ration';
  const label = herb ? 'Comida de Laumspur' : ration ? special ? 'Ración especial' : 'Ración' : 'Comida';
  const plural = herb ? 'Comidas de Laumspur' : ration ? special ? 'Raciones especiales' : 'Raciones' : 'Comidas';
  return { index, count, type, label, plural };
}

export function addMeals(inventory, quantity) {
  const existing = inventory.map(foodItem).filter(item => item?.label === 'Comida');
  const total = existing.reduce((count, item) => count + item.count, quantity);
  if (!Number.isSafeInteger(total)) return inventory;
  const replaced = new Set(existing.map(item => item.index));
  return [...inventory.filter((_, index) => !replaced.has(index)), total === 1 ? 'Comida' : `${total} Comidas`];
}

export function mealOptions(book, run) {
  const volume = book.id === 'ls-1' ? stops : book.id === 'ls-2' ? fuegoStops : null;
  const meal = volume?.[run.scene];
  if (!meal || book.mode !== 'manual' || run.mealTurn === run.turn ||
      !book.scenes[run.scene]?.text.some(text => meal.test(text))) return [];
  if (run.disciplines?.some(name => name.trim().toLowerCase() === 'caza')) return [{ id: 'hunt', label: 'Cazar para comer' }];
  const food = run.inventory.map(foodItem).filter(Boolean);
  if (!food.length) return [{ id: 'skip', label: 'Seguir sin comer (−3 resistencia)' }];
  const types = [...new Set(food.map(item => item.type))];
  return types.map(id => ({ id, label: id === 'laumspur' ? 'Comer Laumspur' : 'Comer una ración' }));
}

export function takeMeal(book, run, id) {
  if (!mealOptions(book, run).some(option => option.id === id)) return run;
  const next = { ...run, mealTurn: run.turn };
  if (id === 'hunt') return next;
  if (id === 'skip') return { ...next, endurance: Math.max(0, run.endurance - 3) };
  const meal = run.inventory.map(foodItem).find(item => item?.type === id);
  const remaining = meal.count - 1;
  const inventory = run.inventory.flatMap((item, index) => {
    if (index !== meal.index) return [item];
    if (!remaining) return [];
    return [remaining === 1 ? meal.label : `${remaining} ${meal.plural}`];
  });
  return { ...next, inventory };
}
