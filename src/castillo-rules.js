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

const arrowCount = /^(?:(\d+)\s+)?flechas?$/iu;
const injuries = {
  104: { loss: 3, text: /3 puntos de resistencia debido al efecto de la abrasadora arena/iu, protects: 'Concentración' },
  108: { loss: 5, text: /debido a la falta de ox[ií]geno, pierdes 5 puntos de resistencia/iu },
  112: { loss: 1, text: /una oleada de calor te abrasa el rostro.*pierdes 1 punto de resistencia/iu },
  190: { loss: 2, text: /la utilizaci[oó]n de la disciplina del magnakai te cuesta 2 puntos de resistencia/iu },
  265: { loss: 2, text: /te tira de espaldas al suelo.*pierdes 2 puntos de resistencia/iu }
};

export function castilloBowShot(book, id) {
  const scene = book.scenes[id];
  return isCastillo(book) && id === '225' && scene?.choices?.map(choice => choice.to).join(',') === '196,112' &&
    scene.text.some(line => /maestr[ií]a en el manejo del arco, suma 3/iu.test(line));
}

function arrowsInQuiver(inventory) {
  const counts = inventory.flatMap(item => {
    const match = arrowCount.exec(item.trim());
    return match ? [Number(match[1] ?? 1)] : [];
  });
  // Older sheets recorded the quiver without listing its six starting arrows.
  return counts.length ? counts.reduce((total, count) => total + count, 0) : 6;
}

export function castilloBowReady(run) {
  return carries(run.inventory, /^arco$/iu) && carries(run.inventory, /^carcaj$/iu) && arrowsInQuiver(run.inventory) > 0;
}

export function castilloBowBonus(run) {
  return hasDiscipline(run, 'Maestría en el Manejo de Armas') && run.magnakaiMasteries?.includes('Arco') ? 3 : 0;
}

export function spendCastilloArrow(run) {
  if (!castilloBowReady(run)) return run;
  const arrows = arrowsInQuiver(run.inventory) - 1;
  return { ...run, inventory: [...run.inventory.filter(item => !arrowCount.test(item.trim())), arrows === 1 ? '1 Flecha' : arrows + ' Flechas'] };
}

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
  if (run.scene === '16' && scene.choices.map(choice => choice.to).join(',') === '61,277') {
    const flame = carries(run.inventory, /^esfera de fuego(?: de kalte)?$/iu) ? 'la Esfera de Fuego' :
      carries(run.inventory, /^linterna$/iu) ? 'la linterna' :
        carries(run.inventory, /^antorcha$/iu) && carries(run.inventory, /^yesca$/iu) ? 'una antorcha' : null;
    return { ...scene, choices: flame ? [{ to: '61', label: 'Iluminar el pasadizo con ' + flame }] :
      [{ to: '277', label: 'Adentrarte en la oscuridad' }] };
  }
  if (['104', '177'].includes(run.scene) && scene.choices.some(choice => choice.to === '225')) {
    return { ...scene, choices: scene.choices.filter(choice => choice.to !== '225' || castilloBowReady(run)) };
  }
  if (castilloBowShot(book, run.scene)) {
    return { ...scene, text: scene.text.filter(line => !/^elige al azar/iu.test(line)),
      choices: castilloBowReady(run) ? scene.choices : [{ to: '16', label: 'Refugiarte en la fisura' }] };
  }
  if (run.scene === '265' && scene.choices.map(choice => choice.to).join(',') === '190,121') {
    return { ...scene, choices: [
      ...(run.endurance > 6 && hasDiscipline(run, 'Acometida Psíquica') ? [{ to: '190', label: 'Usar Acometida Psíquica' }] : []),
      { to: '121', label: 'Tratar de soltarte del tentáculo' }
    ] };
  }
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
  const injury = injuries[run.scene];
  if (injury && book.scenes[run.scene]?.text.some(line => injury.text.test(line)) &&
      (!injury.protects || !hasDiscipline(run, injury.protects))) {
    return { ...run, endurance: Math.max(0, run.endurance - injury.loss) };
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
