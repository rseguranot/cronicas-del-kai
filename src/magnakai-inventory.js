import { mealCount, removeMealUnits } from './scene-meals.js';

const weapon = /^(?:daga|pu[ñn]al|lanza|maza|espada|espad[oó]n|martillo|hacha|estaca|arco|espad[ií]n|jakan|sable)\b/iu;
const arrows = /^(?:(\d+)\s+)?flechas?$/iu;
const petards = /^(?:(\d+)\s+)?petardos?$/iu;
const bottles = /^(?:(\d+)\s+)?jarritas? de boza$/iu;
const aletherFruit = /^(?:(\d+)\s+)?(?:pu[ñn]ados? de )?frutos de al[eé]th?er$/iu;
export const aletherFruitName = 'Frutos de Aléter';
const special = /^(?:l[aá]tigo|carcaj|piedra im[aá]n|anillo de cristal gris|anillo ps[ií]quico|maza enjoyada|mascarilla de hierbas|daga de vashna|arco de plata de duadon|silbato de plata|pase|llaves de carcelero|banda negra|brazalete negro|invitaci[oó]n|llave m[aá]gica|llave de oro|llave de cobre|(?:peque[ñn]a )?llave de plata|llave de hueso|llave negra|llave de energ[ií]a|amuleto de platino|broche de plata|piedra de la ciencia de herdos|diamante|pergamino(?: de kezoor)?|sello de hammerdal|sommerswerd|espada del sol|espada de sommer|escudo|cota de (?:mallas?(?: de kagonita)?|cuero)|casco(?: de plata)?|yelmo(?: de plata)?|(?:colgante|medall[oó]n) de la estrella de cristal|libro del magnakai|mapa de varetta|mapa de serocca|sello de obsidiana|talism[aá]n ookor|billete(?: del kazonara)?(?: (?:a|para) (?:luyen|rhem|eula))?|cess(?: (?:de|para) amory)?|esfera de fuego(?: de kalte)?|piedra centelleante|disco azul de piedra|tri[aá]ngulo (?:azul de piedra|de piedra azul)|brazalete de oro|efigie de piedra|cubo de cristal negro|medalla|cuerno de gorodon|espad[oó]n de coraz[oó]n de hierro|cristal explosivo|medall[oó]n de [óo]nice)$/iu;

export const kazonaraTicket = /^billete(?: del kazonara)?(?: (?:a|para) (?:luyen|rhem|eula))?$/iu;
export const amoryPass = /^cess(?: (?:de|para) amory)?$/iu;

export const scarletSaber = 'Sable del Guerrero Escarlata';
export const baylonSword = /^espad[oó]n de coraz[oó]n de hierro$/iu;
export const broninHammer = 'Martillo de guerra de bronin';
export const isBroninHammer = item => /^martillo de guerra de bronin$/iu.test(item.trim());
export const isHelshezag = item => /^(?:espada )?helshezag$/iu.test(item.trim());
export const isZejarArrow = item => /^(?:flecha )?zejar[-\s]dulaga$/iu.test(item.trim());

export function isWeapon(item) {
  return weapon.test(item.trim()) && !/^daga de tavig \(mochila\)$/iu.test(item.trim());
}

export function isDesiertoWeapon(item) {
  const name = item.trim();
  return !/^daga de vashna$/iu.test(name) && (isWeapon(name) || /^(?:sommerswerd|espada (?:de sommer|del sol))$/iu.test(name));
}

const carries = (inventory, pattern) => inventory.some(item => pattern.test(item.trim()));
const quantity = match => Number(match[1] ?? 1);

export function arrowsInQuiver(inventory) {
  const counts = inventory.flatMap(item => {
    const match = arrows.exec(item.trim());
    return match ? [quantity(match)] : [];
  });
  // Older sheets recorded the quiver without listing its six starting arrows.
  return counts.length ? counts.reduce((total, count) => total + count, 0) : 6;
}

export function emptyQuiver(inventory) {
  const remaining = inventory.filter(item => !arrows.test(item.trim()));
  return carries(inventory, /^carcaj$/iu) ? [...remaining, '0 Flechas'] : remaining;
}

export function petardCount(inventory) {
  return inventory.reduce((total, item) => {
    const stack = petards.exec(item.trim());
    return total + (stack ? quantity(stack) : 0);
  }, 0);
}

export function spendPetard(inventory) {
  const index = inventory.findIndex(item => {
    const stack = petards.exec(item.trim());
    return stack && quantity(stack) > 0;
  });
  return index < 0 ? inventory : removeSpecialObject(inventory, index);
}

export function addQuiverArrows(inventory, arrowsFound) {
  const existing = carries(inventory, /^carcaj$/iu);
  const total = (existing ? arrowsInQuiver(inventory) : 0) + arrowsFound;
  if (!Number.isSafeInteger(total) || total < 0) return inventory;
  return [...inventory.filter(item => !arrows.test(item.trim())), ...(existing ? [] : ['Carcaj']), total + ' Flechas'];
}

export function startingArrows(inventory) {
  return carries(inventory, /^carcaj$/iu) ? [...inventory, '6 Flechas'] : inventory;
}

export function isBow(item) {
  return /^(?:arco|jakan)\b/iu.test(item.trim());
}

export function bowReady(run, acceptsBow = item => /^arco(?: de plata de duadon)?$/iu.test(item.trim())) {
  return run.inventory.some(acceptsBow) && carries(run.inventory, /^carcaj$/iu) && arrowsInQuiver(run.inventory) > 0;
}

export function bowMasteryBonus(run) {
  return run.disciplines?.some(discipline => /^maestr[ií]a en el manejo de armas$/iu.test(discipline.trim())) &&
    run.magnakaiMasteries?.includes('Arco') ? 3 : 0;
}

export function magnakaiArrowBonus(run) {
  const duadon = run.inventory.some(item => /^arco de (?:plata de duadon|roble y plata)$/iu.test(item.trim()));
  return bowMasteryBonus(run) + (duadon ? 3 : 0);
}

export function spendArrow(run, acceptsBow, count = 1) {
  if (!Number.isSafeInteger(count) || count < 1 || !bowReady(run, acceptsBow)) return run;
  const remaining = arrowsInQuiver(run.inventory) - count;
  if (remaining < 0) return run;
  return { ...run, inventory: [...run.inventory.filter(item => !arrows.test(item.trim())), remaining === 1 ? '1 Flecha' : remaining + ' Flechas'] };
}

function isSpecialObject(name) {
  return special.test(name) || isHelshezag(name) || isZejarArrow(name) ||
    /^(?:anillo de rub[ií]es|amuleto dorado|cubo negro)$/iu.test(name);
}

export function specialObjects(inventory) {
  return inventory.flatMap((item, index) => {
    const stack = petards.exec(item.trim());
    if (stack) return quantity(stack) ? [{ item, index, count: quantity(stack) }] : [];
    return isSpecialObject(item.trim()) ? [{ item, index, count: 1 }] : [];
  });
}

export function removeSpecialObject(inventory, index) {
  const losesQuiver = /^carcaj$/iu.test(inventory[index]?.trim() ?? '');
  const hasOtherQuiver = losesQuiver && inventory.some((item, position) => position !== index && /^carcaj$/iu.test(item.trim()));
  const remainingArrows = hasOtherQuiver ? Math.min(arrowsInQuiver(inventory),
    6 * (inventory.filter(item => /^carcaj$/iu.test(item.trim())).length - 1) - Number(inventory.some(isZejarArrow))) : null;
  const remainingInventory = inventory.flatMap((item, position) => {
    if (losesQuiver && (arrows.test(item.trim()) || !hasOtherQuiver && isZejarArrow(item))) return [];
    if (position !== index) return [item];
    const stack = petards.exec(item.trim());
    const remaining = stack ? quantity(stack) - 1 : 0;
    return remaining > 0 ? [remaining === 1 ? '1 Petardo' : remaining + ' Petardos'] : [];
  });
  return hasOtherQuiver ? [...remainingInventory, remainingArrows === 1 ? '1 Flecha' : remainingArrows + ' Flechas'] : remainingInventory;
}

export function aletherFruitUnits(item) {
  const stack = aletherFruit.exec(item.trim());
  const count = stack ? quantity(stack) : null;
  return Number.isSafeInteger(count) ? count : null;
}

export function aletherFruitCount(inventory) {
  return inventory.reduce((total, item) => total + (aletherFruitUnits(item) ?? 0), 0);
}

function aletherFruitLabel(count) {
  return count === 1 ? aletherFruitName : `${count} Puñados de ${aletherFruitName}`;
}

export function changeAletherFruit(inventory, delta) {
  const count = aletherFruitCount(inventory) + delta;
  if (!Number.isSafeInteger(count) || count < 0) return inventory;
  const rest = inventory.filter(item => aletherFruitUnits(item) == null);
  return count ? [...rest, aletherFruitLabel(count)] : rest;
}

const bulkyTowel = /^toalla$/iu;

function backpackCount(item) {
  const label = item.trim();
  if (isWeapon(label) || isSpecialObject(label) || /^recibo$/iu.test(label) || arrows.test(label) || petards.test(label) || /^mapa\b(?! de (?:tharro|sommerlund|tekaro|luyen)$)/iu.test(label)) return 0;
  if (bulkyTowel.test(label)) return 2;
  const stack = bottles.exec(label);
  return stack ? quantity(stack) : aletherFruitUnits(label) ?? (mealCount(label) || 1);
}

export function backpackPositions(inventory, { allStacks = false } = {}) {
  let position = 0;
  return inventory.flatMap(item => {
    const count = backpackCount(item);
    const first = position + 1;
    position += count;
    const towel = bulkyTowel.test(item.trim());
    if (allStacks) return count ? [{ position: first, label: count > 1 && !towel ? item + ' · una unidad' : item }] : [];
    if (towel) return first <= 8 ? [{ position: first, label: item }] : [];
    return Array.from({ length: Math.max(0, Math.min(count, 9 - first)) }, (_, index) => ({
      position: first + index,
      label: count > 1 ? item + ' · unidad ' + (index + 1) : item
    }));
  });
}

export function armorEnduranceBonus(inventory) {
  return inventory.reduce((total, item) => {
    const name = item.trim();
    if (/^cota de mallas? de kagonita$/iu.test(name)) return total + 1;
    if (/^cota de mallas?$/iu.test(name)) return total + 4;
    return total + (/^(?:casco|cota de cuero)$/iu.test(name) ? 2 : 0);
  }, 0);
}

export function backpackSlots(inventory) {
  return inventory.reduce((total, item) => total + backpackCount(item), 0);
}

function bozaLabel(count) {
  return count === 1 ? 'Jarrita de Boza' : count + ' Jarritas de Boza';
}

export function addBoza(inventory) {
  const index = inventory.findIndex(item => bottles.test(item.trim()));
  return index === -1 ? [...inventory, bozaLabel(1)] : inventory.map((item, position) =>
    position === index ? bozaLabel(quantity(bottles.exec(item.trim())) + 1) : item);
}

function remainingBackpackStack(item, count, removed) {
  const remaining = count - removed;
  if (aletherFruitUnits(item) != null) return aletherFruitLabel(remaining);
  return mealCount(item) ? removeMealUnits(item, removed) : bozaLabel(remaining);
}

export function selectBackpackPositions(inventory, positions) {
  let slot = 1;
  return inventory.flatMap(item => {
    const count = backpackCount(item);
    const selected = positions.filter(position => position >= slot && position < slot + count).length;
    slot += count;
    if (!selected) return [];
    if (selected === count || bulkyTowel.test(item.trim())) return [item];
    return [remainingBackpackStack(item, count, count - selected)];
  });
}

export function loseBackpackPositions(inventory, positions) {
  let slot = 1;
  return inventory.flatMap(item => {
    const count = backpackCount(item);
    const lost = positions.filter(position => position >= slot && position < slot + count).length;
    slot += count;
    if (!lost) return [item];
    if (lost === count || bulkyTowel.test(item.trim())) return [];
    return [remainingBackpackStack(item, count, lost)];
  });
}
