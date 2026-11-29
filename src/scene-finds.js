const chest = [
  { id: '124:coronas', label: 'Recoger 15 coronas', gold: 15 },
  { id: '124:llave', label: 'Guardar la llave de plata', item: 'Llave de plata' }
];

export function availableFinds(book, run) {
  if (book.id !== 'ls-1' || book.mode !== 'manual' || run.scene !== '124' ||
      !book.scenes['124']?.text.some(text => /\b15 coronas de oro y una llave de plata\b/iu.test(text))) return [];
  return chest.filter(find => !run.collectedFinds?.includes(find.id));
}

export function collectFind(book, run, id) {
  const find = availableFinds(book, run).find(candidate => candidate.id === id);
  if (!find) return run;
  const gold = run.gold + (find.gold ?? 0);
  if (!Number.isSafeInteger(gold)) return run;
  const hasItem = find.item && run.inventory.some(item => item.trim().toLocaleLowerCase('es') === find.item.toLocaleLowerCase('es'));
  const inventory = find.item && !hasItem ? [...run.inventory, find.item] : run.inventory;
  return { ...run, gold, inventory, collectedFinds: [...(run.collectedFinds ?? []), id] };
}
