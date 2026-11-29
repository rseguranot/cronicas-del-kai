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
    items: [{ id: '137:gemas', label: 'Guardar las 20 gemas', item: '20 Gemas de la cripta' }]
  }
};

export function availableFinds(book, run) {
  const scene = Object.hasOwn(finds, run.scene) ? finds[run.scene] : null;
  if (book.id !== 'ls-1' || book.mode !== 'manual' || !scene ||
      !book.scenes[run.scene]?.text.some(text => scene.matches.test(text))) return [];
  return scene.items.filter(find => !run.collectedFinds?.includes(find.id));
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
