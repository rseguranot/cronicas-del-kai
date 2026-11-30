import { mealCount } from './scene-meals.js';
import { aletherFruitName, aletherFruitUnits } from './magnakai-inventory.js';

function inventoryCounts(inventory) {
  const items = new Map();
  for (const entry of inventory) {
    const stacked = entry.match(/^(?:(\d+)\s+)?(flechas?|petardos?|jarritas? de boza)$/iu);
    const food = mealCount(entry);
    const fruit = aletherFruitUnits(entry);
    const name = fruit != null ? aletherFruitName : food ? entry.replace(/^(?:\d+|una|dos|tres|cuatro)\s+/iu, '')
      .replace(/^comidas\b/iu, 'Comida').replace(/^raciones\b/iu, 'Ración').replace(/ especiales\b/iu, ' especial')
      : stacked ? stacked[2].replace(/^(flecha|petardo|jarrita)s\b/iu, '$1') : entry;
    const key = name.trim().toLowerCase();
    const count = stacked ? Number(stacked[1] ?? 1) : fruit ?? (food || 1);
    items.set(key, { name, count: count + (items.get(key)?.count ?? 0) });
  }
  return items;
}

export function inventoryChanges(before, after) {
  const old = inventoryCounts(before.inventory);
  const current = inventoryCounts(after.inventory);
  const changes = [];
  for (const key of new Set([...old.keys(), ...current.keys()])) {
    const delta = (current.get(key)?.count ?? 0) - (old.get(key)?.count ?? 0);
    if (delta) changes.push({ name: (current.get(key) ?? old.get(key)).name, delta });
  }
  if (before.backpackLost !== true && after.backpackLost === true) changes.push({ name: 'Mochila', delta: -1 });
  if (before.backpackLost === true && after.backpackLost !== true) changes.push({ name: 'Mochila', delta: 1 });
  const gold = after.gold - before.gold;
  if (gold) changes.push({ name: Math.abs(gold) === 1 ? 'Corona' : 'Coronas', delta: gold });
  const kikas = (after.senoresKikas ?? 0) - (before.senoresKikas ?? 0);
  if (kikas) changes.push({ name: Math.abs(kikas) === 1 ? 'Kika' : 'Kikas', delta: kikas });
  return changes;
}

export function itemIllustration(name) {
  if (/\b(?:arco|flechas?|carcaj)\b/iu.test(name)) return 'bow';
  if (/\b(?:hacha|maza|martillo|lanza)\b/iu.test(name)) return 'axe';
  if (/\b(?:espada|espad[oó]n|daga|puñal|sommerswerd|helshezag|jakan)\b/iu.test(name)) return 'sword';
  if (/\b(?:escudo|casco|yelmo|cota)\b/iu.test(name)) return 'shield';
  if (/\bmochila\b/iu.test(name)) return 'pack';
  if (/\b(?:poci[oó]n|frasco|taunor|elixir|ant[ií]doto)\b/iu.test(name)) return 'potion';
  if (/\b(?:coronas?|kikas?)\b/iu.test(name)) return 'coins';
  if (mealCount(name) || aletherFruitUnits(name)) return 'food';
  return 'object';
}
