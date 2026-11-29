import { bowReady, emptyQuiver, isWeapon, loseBackpackPositions, petardCount, spendArrow, spendPetard } from './magnakai-inventory.js';
import { mealCount } from './scene-meals.js';

const initialKey = 'Llave mágica';
const carries = (inventory, pattern) => inventory.some(item => pattern.test(item.trim()));
const soakedPackText = /has perdido dos objetos de la mochila y toda la comida se ha estropeado/iu;
const wornOrSpecial = /^(?:mapa\b|carcaj\b|(?:\d+\s+)?(?:flechas?|petardos?)\b|llave (?:m[aá]gica|de oro)\b|sommerswerd\b|escudo\b|cota de mallas?\b|casco\b|yelmo\b|colgante de la estrella de cristal\b)/iu;
const twoHanded = /^(?:espad[oó]n|lanza|estaca)\b/iu;
const hasDiscipline = (run, discipline) => run.disciplines?.some(name => name.trim().localeCompare(discipline, 'es', { sensitivity: 'base' }) === 0);
const backpackObjects = inventory => inventory.flatMap((item, index) =>
  !mealCount(item) && !isWeapon(item) && !wornOrSpecial.test(item.trim()) ? [{ item, index }] : []);

const sunSword = /^(?:sommerswerd|espada de sommer|espada del sol)$/iu;
const goldKey = /^llave de oro$/iu;
const serpentClue = /n[uú]mero 123\b.*anota este n[uú]mero/iu;
const lightDestinations = { 16: '61', 258: '289', 348: '49' };

function handWeapon(item) {
  return sunSword.test(item.trim()) || (isWeapon(item) && !/^arco\b/iu.test(item.trim()));
}

function lightFor(inventory) {
  if (carries(inventory, /^esfera de fuego(?: de kalte)?$/iu)) return 'la Esfera de Fuego';
  if (carries(inventory, /^linterna$/iu)) return 'la linterna';
  return carries(inventory, /^antorcha$/iu) && carries(inventory, /^yesca$/iu) ? 'una antorcha' : null;
}

const injuries = {
  104: { loss: 3, text: /3 puntos de resistencia debido al efecto de la abrasadora arena/iu, protects: 'Concentración' },
  108: { loss: 5, text: /debido a la falta de ox[ií]geno, pierdes 5 puntos de resistencia/iu },
  112: { loss: 1, text: /una oleada de calor te abrasa el rostro.*pierdes 1 punto de resistencia/iu },
  190: { loss: 2, text: /la utilizaci[oó]n de la disciplina del magnakai te cuesta 2 puntos de resistencia/iu },
  154: { loss: 3, text: /una rama puntiaguda.*pierdes 3 puntos/iu },
  170: { loss: 4, text: /el intenso calor te quema el rostro y el pelo.*pierdes 4 puntos/iu },
  219: { loss: 6, text: /el arma se te cae de los dedos insensibles.*pierdes 6 puntos/iu },
  265: { loss: 2, text: /te tira de espaldas al suelo.*pierdes 2 puntos de resistencia/iu }
};

export function castilloBowShot(book, id) {
  const scene = book.scenes[id];
  return isCastillo(book) && id === '225' && scene?.choices?.map(choice => choice.to).join(',') === '196,112' &&
    scene.text.some(line => /maestr[ií]a en el manejo del arco, suma 3/iu.test(line));
}

export function castilloSphereCheck(book, id) {
  const scene = book.scenes[id];
  return isCastillo(book) && id === '35' && scene?.choices?.map(choice => choice.to).join(',') === '97,246' &&
    scene.text.some(line => /rango de primado del magnakai, puedes sumar 1/iu.test(line));
}

export function castilloClimbCheck(book, id) {
  if (!isCastillo(book)) return null;
  const scene = book.scenes[id];
  const destinations = scene?.choices?.map(choice => choice.to).join(',');
  if (id === '85' && destinations === '27' && scene.text.some(line => /rango de primado, puedes restar 2/iu.test(line))) return 'castillo-climb';
  if (id === '255' && destinations === '154,208,52' && scene.text.some(line => /resistencia es 20 o m[aá]s, suma 2/iu.test(line))) return 'castillo-tree';
  return null;
}

export const castilloEncounters = {
  45: { names: ['Ratas gigantes'], victories: ['283'], escape: '336', escapeAfter: 3,
    lightCircleBonus: 2 },
  93: { names: ['Telas de araña'], victories: ['131'], psychicImmune: true, skillPenalty: 4, penaltyLabel: 'Telarañas' },
  214: { names: ['Puerta del túnel'], victories: ['114'], freeEscape: '277', liftDoor: true },
  76: { names: ['Lekhor'], victories: ['296'], receivedMultiplier: 3, poisonLabel: 'Veneno del Lekhor', oneHanded: true },
  221: { names: ['Zagothal'], victories: ['271'], escape: '229', escapeAfter: 2, invisibleEscape: '70' },
  219: { names: ['Hactaraton gigante'], victories: ['21'], disarmedRounds: 2, hactaratonPoison: true },
  301: { names: ['Hactaraton gigante'], victories: ['21'], escape: '91', escapeAfter: 4, hactaratonPoison: true },
  325: { names: ['Algas lacustres'], victories: ['158'], endurancePerRound: 2 }
};

export function isCastillo(book) {
  return book.id === 'ls-7' && book.mode === 'manual';
}

export function castilloScene(book, run, scene) {
  const lightDestination = lightDestinations[run.scene];
  if (lightDestination && scene.choices[0]?.to === lightDestination && scene.choices[1]?.to === '277') {
    const light = lightFor(run.inventory);
    return { ...scene, choices: [
      light ? { to: lightDestination, label: 'Iluminar el pasadizo con ' + light } :
        { to: '277', label: 'Adentrarte en la oscuridad' },
      ...scene.choices.slice(2)
    ] };
  }
  if (castilloSphereCheck(book, run.scene) || castilloClimbCheck(book, run.scene)) return { ...scene, text: scene.text.filter(line => !/^elige al azar/iu.test(line)) };
  const destinations = scene.choices.map(choice => choice.to).join(',');
  if (run.scene === '342' && destinations === '217,35,143') {
    const defend = hasDiscipline(run, 'Pantalla Psíquica');
    const control = hasDiscipline(run, 'Control Animal');
    return { ...scene, choices: [
      ...(defend ? [{ to: '217', label: 'Usar Pantalla Psíquica' }] : []),
      ...(control ? [{ to: '35', label: 'Usar Control Animal' }] : []),
      ...(!defend && !control ? [{ to: '143', label: 'Resistir el ataque de la esfera' }] : [])
    ] };
  }
  if (['97', '143'].includes(run.scene) && destinations === '10,317,331') {
    const petard = petardCount(run.inventory) > 0;
    const sword = carries(run.inventory, sunSword);
    return { ...scene, choices: [
      ...(petard ? [{ to: '10', label: 'Usar un Petardo' }] : []),
      ...(sword ? [{ to: '317', label: 'Usar la Espada del Sol' }] : []),
      ...(!petard && !sword ? [{ to: '331', label: 'Intentar librarte de la esfera' }] : [])
    ] };
  }
  if (run.scene === '164' && destinations === '137,7,301') {
    const control = hasDiscipline(run, 'Control Animal') && run.disciplines.length >= 4;
    const bow = carries(run.inventory, /^arco$/iu);
    return { ...scene, choices: [
      ...(control ? [{ to: '137', label: 'Usar Control Animal como Primado' }] : []),
      ...(bow ? [{ to: '7', label: 'Preparar el arco' }] : []),
      ...(!control && !bow ? [{ to: '301', label: 'Enfrentarte a la culebra' }] : [])
    ] };
  }
  if (run.scene === '150' && destinations === '255,310,211') {
    const concentration = hasDiscipline(run, 'Concentración');
    const rope = carries(run.inventory, /^cuerda$/iu);
    return { ...scene, choices: [
      ...(concentration ? [{ to: '255', label: 'Usar Concentración' }] : []),
      ...(rope ? [{ to: '310', label: 'Usar la Cuerda' }] : []),
      ...(!concentration && !rope ? [{ to: '211', label: 'Intentar cruzar el hueco' }] : [])
    ] };
  }
  if (run.scene === '333' && destinations === '139,187,101') {
    const oriented = hasDiscipline(run, 'Sentido de Orientación');
    scene = { ...scene, choices: oriented ? [{ to: '139', label: 'Leer los rastros con Sentido de Orientación' }] : scene.choices.slice(1) };
  }
  if (run.scene === '11' && destinations === '167,306,329') {
    const divination = hasDiscipline(run, 'Adivinación');
    const orientation = hasDiscipline(run, 'Sentido de Orientación');
    return { ...scene, referenceArt: scene.image, choices: [
      ...(divination ? [{ to: '167', label: 'Examinar el mecanismo con Adivinación' }] : []),
      ...(orientation ? [{ to: '306', label: 'Interpretar el dibujo con Sentido de Orientación' }] : []),
      ...(!divination && !orientation ? [{ to: '329', label: 'Examinar el dibujo y la palanca' }] : [])
    ] };
  }
  if (run.scene === '187' && destinations === '205,79,95' && hasDiscipline(run, 'Adivinación')) {
    return { ...scene, choices: [{ to: '205', label: 'Leer las intenciones del guerrero con Adivinación' }] };
  }
  if (['187', '205', '79'].includes(run.scene)) {
    const ready = bowReady(run);
    return { ...scene,
      text: run.scene === '79' && !ready ? scene.text.map(line =>
        line.replace(/\s*Colocas otra flecha en el Arco y apuntas hacia la oscuridad\./iu, '')) : scene.text,
      choices: scene.choices.filter(choice => choice.to !== '205' && (!['79', '328'].includes(choice.to) || ready)) };
  }
  if (run.scene === '131') {
    return { ...scene, text: scene.text.map(line => line.replace(/\s*\(tacha el arma que elijas y el segundo objeto de la lista de art[ií]culos de la mochila\)\.?/iu, '.')) };
  }
  if (['193', '49'].includes(run.scene) && destinations === '183,127,277' && !run.inventory.some(handWeapon)) {
    return { ...scene, choices: scene.choices.filter(choice => choice.to !== '183') };
  }
  if (['183', '333'].includes(run.scene)) {
    return { ...scene, text: scene.text.map(line => line
      .replace(/\s*\(tacha este objeto especial en tu Carta de Acci[oó]n\)\.?/iu, '.')
      .replace(/\s*Anota este n[uú]mero en el margen de tu Carta de Acci[oó]n[^.!?]*[.!?]?/iu, '')) };
  }
  if (run.scene === '7') {
    return { ...scene, text: scene.text.map(line => line.replace(/\s*\(tacha las flechas en tu Carta de Acci[oó]n\)\.?/iu, '.')) };
  }
  if (run.scene === '10') {
    return { ...scene, text: scene.text.map(line => line.replace(/\s*Tacha un Petardo en tu Carta de Acci[oó]n\./iu, '')) };
  }
  if (['104', '177'].includes(run.scene) && scene.choices.some(choice => choice.to === '225')) {
    return { ...scene, choices: scene.choices.filter(choice => choice.to !== '225' || bowReady(run)) };
  }
  if (castilloBowShot(book, run.scene)) {
    return { ...scene, text: scene.text.filter(line => !/^elige al azar/iu.test(line)),
      choices: bowReady(run) ? scene.choices : [{ to: '16', label: 'Refugiarte en la fisura' }] };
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
  const text = book.scenes[run.scene]?.text ?? [];
  if (run.scene === '10' && text.some(line => /tacha un petardo/iu.test(line))) {
    return { ...run, inventory: spendPetard(run.inventory) };
  }
  if (run.scene === '79' && text.some(line => /tu flecha silba cortando el aire/iu.test(line))) {
    return spendArrow(run);
  }
  if (run.scene === '131' && text.some(line => /el segundo objeto de la lista de art[ií]culos de la mochila/iu.test(line))) {
    const next = { ...run, inventory: loseBackpackPositions(run.inventory, [2]) };
    const weapons = next.inventory.filter(isWeapon);
    return weapons.length === 1 ? { ...next, inventory: next.inventory.filter(item => item !== weapons[0]), weaponLossTurn: run.turn } : next;
  }
  if (run.scene === '7' && text.some(line => /tu carcaj est[aá] vac[ií]o/iu.test(line))) {
    return { ...run, inventory: emptyQuiver(run.inventory) };
  }
  if (['137', '301'].includes(run.scene) && run.last?.from === '164') {
    return { ...run, inventory: emptyQuiver(run.inventory) };
  }
  if (['183', '333'].includes(run.scene) && text.some(line => serpentClue.test(line))) {
    const inventory = run.scene === '333' && text.some(line => /la llave desaparece/iu.test(line)) ?
      run.inventory.filter(item => !goldKey.test(item.trim())) : run.inventory;
    return { ...run, inventory, castilloSerpentClue: true };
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

export function castilloCombatSkill(run, encounter) {
  if (encounter.liftDoor) {
    return { mastery: 0, skillBonus: 0, unarmed: true,
      skillPenalty: hasDiscipline(run, 'Concentración') ? 0 : 4, penaltyLabel: 'Peso de la puerta' };
  }
  const handWeapons = run.inventory.filter(item => /^(?:daga|pu[ñn]al|lanza|maza|espada|espad[oó]n|martillo|hacha|estaca|espad[ií]n|sommerswerd)\b/iu.test(item.trim()) &&
    (!encounter.oneHanded || !twoHanded.test(item.trim())));
  const knowsMastery = run.disciplines?.some(name => /^maestr[ií]a en el manejo de armas$/iu.test(name.trim()));
  const mastered = knowsMastery && handWeapons.some(item => run.magnakaiMasteries?.some(weapon =>
    item.localeCompare(weapon, 'es', { sensitivity: 'base' }) === 0 ||
    /^sommerswerd$/iu.test(item.trim()) && /^espada$/iu.test(weapon)));
  const lightCircle = ['Control Animal', 'Medicina'].every(discipline => hasDiscipline(run, discipline));
  const shield = carries(run.inventory, /^escudo$/iu) ? 2 : 0;
  return { mastery: mastered ? 3 : 0, skillBonus: shield + (lightCircle ? encounter.lightCircleBonus ?? 0 : 0),
    ...(encounter.hactaratonPoison && !hasDiscipline(run, 'Medicina') ?
      { receivedMultiplier: 2, poisonLabel: 'Veneno del Hactaraton' } : {}),
    freeEscape: hasDiscipline(run, 'Invisibilidad') ? encounter.invisibleEscape : null,
    ...(handWeapons.length ? {} : { unarmed: true, skillPenalty: 4 + (encounter.skillPenalty ?? 0),
      ...(encounter.penaltyLabel ? { penaltyLabel: encounter.penaltyLabel + ' y combate sin arma' } : {}) }) };
}
