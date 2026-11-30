import { armorEnduranceBonus, isWeapon, specialObjects, startingArrows } from './magnakai-inventory.js';
import { desiertoBattleLaumspur } from './desierto-wound.js';

const amounts = { una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10 };
const kaiWeapons = ['Daga', 'Lanza', 'Maza', 'Espada corta', 'Martillo de guerra', 'Espada', 'Hacha', 'Espada', 'Estaca', 'Espadón'];
const hasWeaponMastery = disciplines => disciplines.some(name => /^dominio en el manejo de armas$/iu.test(name));
export const magnakaiWeapons = ['Lanza', 'Daga', 'Maza', 'Espada corta', 'Martillo de guerra', 'Arco', 'Hacha', 'Espada', 'Estaca', 'Espadón'];
export const hasMagnakaiMastery = disciplines => disciplines.some(name => /^maestr[ií]a en el manejo de armas$/iu.test(name));

const circles = {
  fuego: { names: ['Maestría en el Manejo de Armas', 'Arte de Cazar'], combat: 1, endurance: 2 },
  luz: { names: ['Control Animal', 'Medicina'], combat: 0, endurance: 3 },
  solaris: { names: ['Invisibilidad', 'Arte de Cazar', 'Sentido de Orientación'], combat: 1, endurance: 3 },
  espiritu: { names: ['Acometida Psíquica', 'Pantalla Psíquica', 'Concentración', 'Adivinación'], combat: 3, endurance: 3 }
};

export function hasMagnakaiCircle(disciplines, circle) {
  return circles[circle].names.every(name => disciplines?.some(choice =>
    choice.trim().localeCompare(name, 'es', { sensitivity: 'base' }) === 0));
}

export function magnakaiBonuses(disciplines) {
  const completed = Object.entries(circles).filter(([name]) => hasMagnakaiCircle(disciplines, name)).map(([, circle]) => circle);
  return {
    combatSkill: completed.reduce((total, circle) => total + circle.combat, 0),
    endurance: completed.reduce((total, circle) => total + circle.endurance, 0)
  };
}

const descriptions = {
  'Camuflaje': 'Pasa desapercibido y encuentra refugio.',
  'Caza': 'Consigue alimento sin gastar una ración.',
  'Sexto sentido': 'Percibe peligros y recibe corazonadas.',
  'Rastreo': 'Sigue huellas y reconoce rutas.',
  'Curación': 'Recupera resistencia y atiende heridas.',
  'Dominio en el manejo de armas': 'Gana destreza al luchar con el arma que dominas.',
  'Defensa psíquica': 'Resiste ataques mentales.',
  'Ataque psíquico': 'Presiona mentalmente a enemigos vulnerables.',
  'Afinidad animal': 'Calma a los animales y aprovecha tu vínculo con ellos.',
  'Poder mental sobre la materia': 'Mueve pequeños objetos con la mente.',
  'Maestría en el Manejo de Armas': 'Especialízate en armas y mejora tu destreza con ellas.',
  'Control Animal': 'Influye en los animales y comprende sus reacciones.',
  'Medicina': 'Cura heridas y reconoce remedios.',
  'Invisibilidad': 'Ocúltate, muévete en silencio y disimula tu presencia.',
  'Arte de Cazar': 'Consigue alimento y detecta presas o amenazas.',
  'Sentido de Orientación': 'Encuentra el rumbo y lee los rastros.',
  'Acometida Psíquica': 'Emplea ataques mentales en combate.',
  'Pantalla Psíquica': 'Protege la mente de influencias y ataques.',
  'Concentración': 'Influye en objetos y amplía tus sentidos según el rango.',
  'Adivinación': 'Detecta peligros y reconoce fuerzas difíciles de percibir.'
};

export function disciplineDescription(name) {
  const entry = Object.keys(descriptions).find(key => key.localeCompare(name, 'es', { sensitivity: 'accent' }) === 0);
  return entry ? descriptions[entry] : '';
}

// Compatibility with Spanish editions saved before headings and descriptions were stored together.
const kaiParagraphs = [2, 4, 6, 8, 10, 12, 15, 17, 19, 21, 24];
const primeraMagnakai = [4, 7, 9, 11, 13, 15, 17, 20, 22, 24, 27];
const ciudadMagnakai = [4, 8, 10, 12, 14, 16, 18, 21, 23, 25, 28];
const disciplineParagraphs = [
  kaiParagraphs, kaiParagraphs, kaiParagraphs, kaiParagraphs, [...kaiParagraphs.slice(0, -1), 25],
  primeraMagnakai, ciudadMagnakai, ciudadMagnakai, [4, 6, 8, 10, 12, 14, 16, 19, 21, 23, 26],
  primeraMagnakai, primeraMagnakai, [...primeraMagnakai.slice(0, -1), 26]
];

export function characterGuide(book) {
  const reference = book.reference ?? [];
  const find = (key, title) => reference.find(entry => entry.key === key || entry.title === title);
  const disciplines = find('discplnz', 'Disciplinas');
  const rules = find('gamerulz', 'Reglas');
  const equipment = find('equipmnt', 'Equipo');
  const volume = Number(book.id?.match(/^ls-(\d+)$/u)?.[1]);
  const catalogVolume = volume >= 1 && volume <= 12;
  const headings = disciplines?.headings ?? [];
  const names = headings.length && (!catalogVolume || new Set(headings).size === 10) ? [...new Set(headings)] : catalogVolume ?
    Object.keys(descriptions).slice(volume <= 5 ? 0 : 10, volume <= 5 ? 10 : 20) : [];
  const instruction = disciplines?.text.join(' ').match(/\b(?:has aprendido|dominas)\s+(\d+|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)\s+de las disciplinas\b/iu);
  const count = instruction ? Number(instruction[1]) || amounts[instruction[1].toLowerCase()] :
    catalogVolume ? (volume <= 5 ? 5 : 3) : null;
  const paragraphs = disciplines?.text.filter(text => !/^copyright\b/iu.test(text));
  const offsets = disciplineParagraphs[volume - 1];
  const details = disciplines?.details ?? (offsets && paragraphs?.length === offsets.at(-1) ?
    Object.fromEntries(names.map((name, index) =>
      [name, paragraphs.slice(offsets[index], offsets[index + 1])])) : {});
  return {
    intro: find('tssf', 'Introducción')?.text ?? [],
    count: count && (!names.length || count <= names.length) ? count : null,
    names,
    details,
    reference: [rules, equipment, disciplines].filter(Boolean)
  };
}

const provisions = [
  ['Hacha', 'Comida', 'Mapa de Sommerlund'],
  ['Sello de Hammerdal'],
  ['Mapa de Kalte'],
  ['Mapa', 'Insignia'],
  ['Mapa de Vassagonia'],
  ['Mapa de los Stornlands'],
  ['Mapa'],
  ['Mapa'],
  ['Mapa de Anari'],
  ['Mapa de Ghatan'],
  ['2 Comidas'],
  ['Mapa de los Darklands']
];
const equipmentLimits = [1, 2, 2, 6, 4, 5, 5, 5, 5, 5, 6, 6];
const huidaEquipment = ['Espadón', 'Espada', 'Casco', 'Dos comidas', 'Cota de malla', 'Maza', 'Poción curativa', 'Estaca', 'Lanza', '12 coronas de oro']
  .map((label, die) => ({ label, die, weapon: [0, 1, 5, 7, 8].includes(die),
    endurance: die === 2 ? 2 : die === 4 ? 4 : 0, gold: die === 9 ? 12 : 0 }));
const number = value => Number(value) || amounts[value.toLowerCase()] || 0;
const capitalize = value => value[0] + value.slice(1).toLocaleLowerCase('es');

export function startingEquipment(book, guide) {
  const index = Number(book.id.match(/^ls-(\d+)$/)?.[1]) - 1;
  const equipment = guide.reference.find(entry => entry.key === 'equipmnt');
  if (!provisions[index] || !guide.count || guide.names.length !== 10) return null;
  const parsed = (equipment?.text ?? []).flatMap(line => {
    const entry = line.match(/^(?:(\d)\s*=\s*)?([\p{Lu}\d][\p{Lu}\p{M}\d\s]+?)\s*\((Armas?|Objetos?[^)]*|Comidas?|Bolsa)\)/iu);
    if (!entry) return [];
    const [, die, label, type] = entry;
    if (index === 0 && die == null) return [];
    const bonus = line.match(/(?:sumar?|a[ñn]ade)\s+(\d+|dos|cuatro)\s+puntos?\s+(?:de|a (?:tu )?)\s*resistencia/iu);
    const afterBattle = index === 4 && /^poci[oó]n de laumspur$/iu.test(label) && /despu[eé]s de un combate/iu.test(line);
    return [{ label: capitalize(label), weapon: /^armas?$/iu.test(type), gold: /^bolsa$/iu.test(type) ? parseInt(label, 10) : 0,
      endurance: bonus ? number(bonus[1]) : 0, die: die == null ? null : Number(die),
      ...(afterBattle ? { inventoryLabel: desiertoBattleLaumspur } : {}) }];
  });
  const options = index === 0 && new Set(parsed.map(item => item.die)).size !== 10 ? huidaEquipment : parsed;
  if (!options.length) return null;
  return { randomItem: index === 0, goldBase: index === 0 ? 0 : 10, included: provisions[index],
    limit: equipmentLimits[index], optional: index === 3 || index >= 10, options, ...(book.mode === 'manual' && [6, 7, 8, 11].includes(index) ? { quiverArrows: true } : {}) };
}

export function magnakaiCarryItems(previous, includeArrows = true) {
  const special = new Set(specialObjects(previous.inventory).map(({ index }) => index));
  return previous.inventory.flatMap((item, index) =>
    special.has(index) || isWeapon(item) || includeArrows && /^(?:\d+\s+)?flechas?$/iu.test(item.trim()) ? [{ item, index }] : []);
}

export function continuingMagnakaiSheet(book, previous, sheet, disciplines, carried, equipmentEndurance) {
  const oldBonuses = magnakaiBonuses(previous.disciplines);
  const newBonuses = magnakaiBonuses(disciplines);
  const scarAdjustment = book.id === 'ls-9' && previous.junglaBurnLoss != null ? previous.junglaBurnLoss - 3 : 0;
  const removedArmor = book.id === 'ls-12' ? armorEnduranceBonus(previous.inventory) - armorEnduranceBonus(carried) : 0;
  const endurance = book.id === 'ls-12' ?
    Math.max(1, previous.endurance + newBonuses.endurance - oldBonuses.endurance - removedArmor + equipmentEndurance) :
    Math.max(1, previous.endurance - oldBonuses.endurance) + newBonuses.endurance + equipmentEndurance;
  const currentQuiver = carried.some(item => /^carcaj$/iu.test(item.trim()));
  const isArrows = item => /^(?:\d+\s+)?flechas?$/iu.test(item.trim());
  const inventory = [...carried.filter(item => currentQuiver || !isArrows(item)),
    ...sheet.inventory.filter(item => !carried.includes(item) && (!currentQuiver || !isArrows(item)))];
  if (book.id === 'ls-12' && currentQuiver && !carried.some(isArrows)) {
    inventory.push(previous.inventory.some(isArrows) ? '0 Flechas' : '6 Flechas');
  }
  return {
    inventory,
    combatSkill: Math.max(0, previous.combatSkill - oldBonuses.combatSkill + scarAdjustment) + newBonuses.combatSkill,
    endurance,
    initialEndurance: endurance,
    gold: Math.min(50, sheet.gold + (book.id === 'ls-8' ? previous.gold : 0)),
    ...(book.id === 'ls-9' && previous.junglaBurnLoss != null ? { junglaBurnLoss: 3 } : {})
  };
}

export function startingSheet(equipment, selected, roll = () => Math.floor(Math.random() * 10), startingItemRoll = null, previous = null) {
  const combatSkill = previous?.combatSkill ?? 10 + roll();
  const baseEndurance = previous?.endurance ?? 20 + roll();
  const baseGold = equipment.goldBase + roll() + (previous?.gold ?? 0);
  const die = equipment.randomItem ? startingItemRoll ?? roll() : null;
  const gear = die == null ? selected : [equipment.options.find(item => item.die === die)];
  const inventory = [...equipment.included, ...gear.filter(item => !item.gold).map(item => item.inventoryLabel ?? item.label)];
  const gold = baseGold + gear.reduce((total, item) => total + item.gold, 0);
  return { combatSkill, endurance: baseEndurance + gear.reduce((total, item) => total + item.endurance, 0),
    gold: previous ? Math.min(50, gold) : gold,
    inventory: equipment.quiverArrows ? startingArrows(inventory) : inventory };
}

export function startingWeapon(book, disciplines, roll = () => Math.floor(Math.random() * 10)) {
  if (!/^ls-[1-5]$/u.test(book.id) || !hasWeaponMastery(disciplines)) return null;
  const value = roll();
  return { value, weapon: kaiWeapons[value] };
}

export function weaponMasteryReady(run) {
  const weapon = run.weaponMastery?.toLowerCase();
  return Boolean(weapon && hasWeaponMastery(run.disciplines ?? []) &&
    run.inventory.some(item => {
      const carried = item.trim().toLowerCase();
      return carried === weapon || (weapon === 'espada' && /^espada del (?:pr[ií]ncipe|capit[aá]n)$/u.test(carried));
    }));
}
