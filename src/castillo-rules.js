import { isWeapon } from './scene-finds.js';
import { mealCount } from './scene-meals.js';

const initialKey = 'Llave mágica';
const carries = (inventory, pattern) => inventory.some(item => pattern.test(item.trim()));
const soakedPackText = /has perdido dos objetos de la mochila y toda la comida se ha estropeado/iu;
const wornOrSpecial = /^(?:mapa\b|carcaj\b|(?:\d+\s+)?(?:flechas?|petardos?)\b|llave (?:m[aá]gica|de oro)\b|sommerswerd\b|escudo\b|cota de mallas?\b|casco\b|yelmo\b|colgante de la estrella de cristal\b)/iu;
const twoHanded = /^(?:espad[oó]n|lanza|estaca)\b/iu;
const hasDiscipline = (run, discipline) => run.disciplines?.some(name => name.localeCompare(discipline, 'es', { sensitivity: 'base' }) === 0);
const backpackObjects = inventory => inventory.flatMap((item, index) =>
  !mealCount(item) && !isWeapon(item) && !wornOrSpecial.test(item.trim()) ? [{ item, index }] : []);

export const castilloEncounters = {
  45: { names: ['Ratas gigantes'], victories: ['283'], escape: '336', escapeAfter: 3,
    lightCircleBonus: 2 },
  76: { names: ['Lekhor'], victories: ['296'], receivedMultiplier: 3, oneHanded: true },
  221: { names: ['Zagothal'], victories: ['271'], escape: '229', escapeAfter: 2, invisibleEscape: '70' },
  325: { names: ['Algas lacustres'], victories: ['158'], endurancePerRound: 2 }
};

export function isCastillo(book) {
  return book.id === 'ls-7' && book.mode === 'manual';
}

export function castilloScene(book, run, scene) {
  if (run.scene === '117' && scene.choices.map(choice => choice.to).join(',') === '234,325') {
    return { ...scene, choices: [scene.choices[0], { ...scene.choices[1], label: 'Tratar de ganar la orilla a nado' }] };
  }
  if (run.scene === '221' && scene.choices.map(choice => choice.to).join(',') === '229,70,271') {
    return { ...scene, choices: scene.choices.map(choice => choice.to === '229' ?
      { ...choice, label: 'Eludir el combate tras dos asaltos' } : choice.to === '70' ?
        { ...choice, label: 'Si posees la Disciplina del Magnakai de la Invisibilidad' } : choice) };
  }
  if (run.scene === '158' && scene.text.some(line => soakedPackText.test(line))) {
    return { ...scene, text: scene.text.map(line => line.replace(/\s*\(tacha en tu carta de acci[oó]n todas las comidas y 2 objetos de la mochila que t[uú] elijas\)\.?/iu, '')) };
  }
  if (run.scene !== '1' || !scene.text.some(line => /anota la llave m[aá]gica en tu carta/i.test(line))) return scene;
  return { ...scene, text: scene.text.map(line => line.replace(/\s*\(anota la llave m[aá]gica en tu carta de acci[oó]n como un objeto especial, que llevar[aá]s en el bolsillo de la t[uú]nica\)\.?(?=\s|$)/iu, '')) };
}

export function applyCastilloEntry(book, run) {
  if (run.scene === '158' && run.soakedPackTurn !== run.turn && book.scenes['158']?.text.some(line => soakedPackText.test(line))) {
    const inventory = run.inventory.filter(item => !mealCount(item));
    return { ...run, inventory, soakedPackTurn: run.turn, soakedPackLosses: Math.min(2, backpackObjects(inventory).length) };
  }
  if (run.scene !== '1' || !book.scenes['1']?.text.some(line => /anota la llave m[aá]gica en tu carta/i.test(line))) return run;
  return carries(run.inventory, /^llave m[aá]gica$/iu) ? run : { ...run, inventory: [...run.inventory, initialKey] };
}

export function soakedPackOptions(book, run) {
  return isCastillo(book) && run.scene === '158' && run.soakedPackTurn === run.turn && run.soakedPackLosses > 0 ?
    backpackObjects(run.inventory) : [];
}

export function discardSoakedObject(book, run, index) {
  if (!soakedPackOptions(book, run).some(option => option.index === index)) return run;
  return { ...run, inventory: run.inventory.filter((_, position) => position !== index), soakedPackLosses: run.soakedPackLosses - 1 };
}

export function castilloStartingArrows(inventory) {
  return carries(inventory, /^carcaj$/iu) ? [...inventory, '6 Flechas'] : inventory;
}

export function castilloCombatSkill(run, encounter) {
  const handWeapons = run.inventory.filter(item => /^(?:daga|pu[ñn]al|lanza|maza|espada|espad[oó]n|martillo|hacha|estaca|sommerswerd)\b/iu.test(item.trim()) &&
    (!encounter.oneHanded || !twoHanded.test(item.trim())));
  const knowsMastery = run.disciplines?.some(name => /^maestr[ií]a en el manejo de armas$/iu.test(name.trim()));
  const mastered = knowsMastery && handWeapons.some(item => run.magnakaiMasteries?.some(weapon =>
    item.localeCompare(weapon, 'es', { sensitivity: 'base' }) === 0 ||
    /^sommerswerd$/iu.test(item.trim()) && /^espada$/iu.test(weapon)));
  const lightCircle = ['Control Animal', 'Medicina'].every(discipline => hasDiscipline(run, discipline));
  return { mastery: mastered ? 3 : 0, skillBonus: lightCircle ? encounter.lightCircleBonus ?? 0 : 0,
    freeEscape: hasDiscipline(run, 'Invisibilidad') ? encounter.invisibleEscape : null,
    ...(handWeapons.length ? {} : { unarmed: true, skillPenalty: 4 }) };
}
