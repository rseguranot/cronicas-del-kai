const quantities = { una: 1, dos: 2, tres: 3, cuatro: 4 };
const foodName = /^(?:(\d+|una|dos|tres|cuatro)\s+)?(comidas?|raci[oó]n(?:es)?)( especiales?)?( de laumspur)?$/iu;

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

export function mealOptions(book, run) {
  if (book.id !== 'ls-1' || book.mode !== 'manual' || run.scene !== '130' || run.mealTurn === run.turn ||
      !book.scenes['130']?.text.some(text => /\btienes que tomar ahora una comida\b/iu.test(text))) return [];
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
