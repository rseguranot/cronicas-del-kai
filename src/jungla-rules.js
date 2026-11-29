import { hasMagnakaiCircle } from './character-setup.js';
import { arrowsInQuiver, backpackSlots, bowMasteryBonus, bowReady, isWeapon, loseBackpackPositions, petardCount, removeSpecialObject, specialObjects, spendArrow, spendPetard } from './magnakai-inventory.js';
import { hasMeal, mealCount, removeMealUnits } from './scene-meals.js';

const lodestone = 'Piedra Imán';
const lodestoneReward = /anota esta piedra im[aá]n.*como un objeto especial/iu;
const sunSword = /^(?:sommerswerd|espada del sol|espada de sommer)$/iu;
const knows = (run, discipline) => run.disciplines?.some(name => discipline.test(name.trim()));
const has = (run, item) => run.inventory.some(name => item.test(name.trim()));
const divination = /^adivinaci[oó]n$/iu;
const orientation = /^sentido de (?:la )?orientaci[oó]n$/iu;
const tutor = run => (run.disciplines?.length ?? 0) >= 5;
const gatePass = /^pase$/iu;
const tharroMap = /^mapa de tharro$/iu;
const silverBow = /^arco de plata(?: de duadon)?$/iu;
const greyRing = 'Anillo de Cristal Gris';
const concentration = /^concentraci[oó]n$/iu;
const animalControl = /^control animal$/iu;
const handWeapon = item => (isWeapon(item) || sunSword.test(item.trim())) && !/^arco\b/iu.test(item.trim());
const primate = run => (run.disciplines?.length ?? 0) >= 4;

const vordaks = { names: ['Vordaks'], victories: ['202'], undead: true, mindBlastImmune: true, animalPenalty: 3 };
const bourn = { names: ['Bourn el Arquero'], victories: ['87'] };
const kezoor = { names: ['Kezoor'], victories: ['46'], psychicImmune: true, allySharesDamage: true };
const helghast = { names: ['Helghast de Gnaag'], victories: ['268'], mindBlastImmune: true, spiritCircleBonus: 2 };
const xlorg = { names: ['Xlorg'], victories: ['313'] };
const ghagrim = { names: ['Ghagrim'], victories: ['9'], escape: '309', escapeAfter: 3 };
const levitronVordaks = { names: ['Vordak 1', 'Vordak 2'], victories: ['79'], mindBlastImmune: true, unshieldedSkillPenalty: 2 };
export const junglaEncounters = {
  8: vordaks,
  13: { ...levitronVordaks, victories: ['79', '158'], victoryDeadline: 6, deadlineGoal: 'para salvar el Levitrón',
    limitDestination: '158', roundLimit: 7, limitText: /dura siete asaltos o m[aá]s/iu },
  30: { ...helghast, undead: true, unshieldedEnduranceCost: 2 },
  38: ghagrim,
  40: bourn,
  41: { names: ['Monjes de la Espada'], victories: ['106'], skillBonus: 5 },
  47: { ...helghast, victories: ['195'], borrowPaidoSword: true, unshieldedSkillLoss: 2 },
  52: { names: ['Araña Taan'], victories: ['129'], receivedMultiplier: 2, poisonLabel: 'Veneno de la Taan', psychicSkillMultiplier: 3 },
  106: { names: ['Monjes (a caballo)'], victories: ['247'], animalSkillBonus: 2 },
  110: { names: ['Monjes de la Espada'], victories: ['293'], mindBlastImmune: true, escape: '191', escapeAfter: 3 },
  74: { names: ['Korkuna'], victories: ['254'], fixedSkill: 15 },
  88: { names: ['Guerreros drakkar'], victories: ['144'], animalSkillBonus: 2 },
  101: vordaks,
  155: { names: ['Pitón de los Pantanos'], victories: ['62'], lowRankVenom: 'Veneno de la pitón' },
  159: kezoor,
  162: { names: ['Jefe Drakkar'], victories: ['144'], animalSkillBonus: 2 },
  164: { names: ['Monjes de la Espada'], victories: ['328'] },
  169: { names: ['Vordak'], victories: ['337'], forcedUnarmed: true, mindBlastImmune: true, unshieldedSkillPenalty: 2 },
  183: { ...helghast, borrowPaidoSword: true, unshieldedSkillLoss: 2, enemyFreeRounds: 1 },
  199: kezoor,
  205: ghagrim,
  231: { names: ['Monjes de la Espada'], victories: ['328'] },
  233: { names: ['Minero'], victories: ['321'] },
  241: { names: ['Perros de caza'], victories: ['231'] },
  251: { ...bourn, freeRounds: 1 },
  252: { ...xlorg, disarmedRounds: 2 },
  257: { names: ['Boran'], victories: ['12'], mindBlastImmune: true, limitDestination: '163', roundLimit: 2,
    limitText: /a[uú]n vivos despu[eé]s de dos asaltos/iu },
  265: xlorg,
  287: { ...levitronVordaks, undead: true },
  298: { names: ['Minero'], victories: ['321'], openingPenalty: 3, openingPenaltyRounds: 2 },
  305: { names: ['Perros de caza'], victories: ['231'], freeEscape: '164' },
  308: { ...helghast, victories: ['195'], undead: true, unshieldedEnduranceCost: 2 },
  313: { ...xlorg, victories: ['160'], withoutHuntingPenalty: 4 },
  323: { names: ['Monjes de la Espada'], victories: ['293'], mindBlastImmune: true, disarmedRounds: 2, escape: '191', escapeAfter: 3 },
  333: { names: ['Anapheg'], victories: ['197'], mindBlastImmune: true, unshieldedSkillPenalty: 2 },
  346: ghagrim,
  339: { names: ['Rahgus'], victories: ['344'], psychicImmune: true, gasPenalty: 8, escape: '48', escapeAfter: 3 }
};

export function isJungla(book) {
  return book.id === 'ls-8' && book.mode === 'manual';
}

export function junglaOhridoRecovery(book, section) {
  if (!isJungla(book) || section !== '100') return false;
  const source = book.scenes[section];
  const recovery = /restablece tu resistencia en su puntuaci[oó]n original/iu;
  return Boolean(source?.text.some(line => recovery.test(line)) ||
    source?.choices.some(({ label }) => recovery.test(label)));
}

export function junglaBrewCheck(book, section) {
  return isJungla(book) && section === '284' && book.scenes[section]?.choices.map(choice => choice.to).join(',') === '302,119' &&
    book.scenes[section].text.some(line => /rango de primado, suma 3/iu.test(line));
}

export function junglaCrossbowCheck(book, run) {
  const { scene } = run;
  if (!isJungla(book) || !['122', '176'].includes(scene)) return null;
  const source = book.scenes[scene];
  if (source?.choices.map(choice => choice.to).join(',') !== '115,334' ||
      !source.text.some(line => /arte de cazar, suma [23]/iu.test(line))) return null;
  const bonus = knows(run, /^arte de cazar$/iu) ? (scene === '122' ? 2 : 3) : 0;
  return { bonus, label: bonus ? 'Esquivar con Arte de Cazar · +' + bonus : 'Esquivar el disparo' };
}

export function junglaLodestone(book, run) {
  if (junglaRewardName(book, run) !== lodestone) return null;
  return junglaReward(book, run);
}

export function junglaRewardName(book, run) {
  if (!isJungla(book)) return null;
  const text = book.scenes[run.scene]?.text ?? [];
  if (run.scene === '202' && !run.inventory.includes(lodestone) && text.some(line => lodestoneReward.test(line))) return lodestone;
  if (run.scene === '139' && !run.inventory.includes(greyRing) &&
      text.some(line => /anota este anillo como un objeto especial/iu.test(line))) return greyRing;
  return null;
}

export function junglaReward(book, run) {
  if (!junglaRewardName(book, run)) return null;
  const objects = specialObjects(run.inventory);
  return objects.reduce((total, { count }) => total + count, 0) >= 12 ? objects : [];
}

export function acceptJunglaLodestone(book, run, index) {
  return junglaLodestone(book, run) ? acceptJunglaReward(book, run, index) : run;
}

export function acceptJunglaReward(book, run, index) {
  const reward = junglaRewardName(book, run);
  const options = junglaReward(book, run);
  if (!options || (options.length && !options.some(option => option.index === index))) return run;
  const inventory = options.length ? removeSpecialObject(run.inventory, index) : run.inventory;
  const shortened = { ...run, inventory };
  return junglaReward(book, shortened)?.length ? shortened : { ...shortened, inventory: [...inventory, reward] };
}

const junglaChecks = {
  17: { targets: '6,77', edition: /c[ií]rculos de la ciencia del fuego y la luz, suma 3/iu, threshold: 8,
    bonus: run => hasMagnakaiCircle(run.disciplines, 'fuego') && hasMagnakaiCircle(run.disciplines, 'luz') ? 3 : 0,
    label: 'Disparar desde el tronco', outcomes: ['La flecha se pierde', 'La montura pierde el equilibrio'] },
  28: { targets: '38,125', edition: /si el n[uú]mero que obtienes est[aá] entre 0 y 4/iu, threshold: 5,
    bonus: () => 0, label: 'Disparar contra el Ghagrim', outcomes: ['La flecha roza al Ghagrim', 'La flecha derriba al Ghagrim'] },
  102: { targets: '278,150', edition: /si el n[uú]mero que obtienes est[aá] entre 0 y 5/iu, threshold: 6,
    bonus: () => 0, label: 'Atravesar la ciénaga hacia el templo', outcomes: ['Encuentras una tela gigantesca', 'La marcha prosigue hasta mediodía'] },
  45: { targets: '155,167', edition: /invisibilidad, suma 3/iu, threshold: 7,
    bonus: run => knows(run, /^invisibilidad$/iu) ? 3 : 0,
    label: 'Apartaros de la pitón', outcomes: ['La pitón se abalanza', 'Dejáis atrás a la pitón'] },
  54: { targets: '134,219', edition: /arte de cazar y la adivinaci[oó]n, suma 3/iu, threshold: 3,
    bonus: run => knows(run, /^arte de cazar$/iu) && knows(run, divination) ? 3 : 0,
    label: 'Esquivar la espada', outcomes: ['La espada te alcanza', 'La espada golpea el arco'] },
  77: { targets: '51,43', edition: /arte de cazar, suma 2/iu, threshold: 2,
    bonus: run => knows(run, /^arte de cazar$/iu) ? 2 : 0,
    label: 'Intentar librarte de la caída', outcomes: ['Te hundes con la montura', 'Logras reaccionar al caer'] },
  18: { targets: '57,234', edition: /control animal o arte de cazar, suma 3/iu, threshold: 4,
    bonus: run => (knows(run, /^(?:control animal|arte de cazar)$/iu) ? 3 : 0) + (primate(run) ? 2 : 0),
    label: 'Huir del patio de la cárcel', outcomes: ['Los guardias cierran el cerco', 'Los caballos abren una salida'] },
  117: { targets: '154,40,251', edition: /arte de cazar, suma 3/iu, threshold: 5, upperThreshold: 9,
    bonus: run => (knows(run, /^arte de cazar$/iu) ? 3 : 0) + (primate(run) && knows(run, divination) ? 1 : 0),
    label: 'Esquivar la flecha de Bourn', outcomes: ['La flecha te alcanza de lleno', 'La flecha te roza el brazo', 'Te apartas antes del impacto'] },
  209: { targets: '162,303', edition: /control animal, suma 3/iu, threshold: 7,
    bonus: run => knows(run, animalControl) ? 3 : 0, label: 'Disparar al jefe de los jinetes',
    outcomes: ['La flecha rebota en el casco', 'La flecha detiene al jefe'] },
  246: { targets: '184,4,213', edition: /maestr[ií]a en el manejo del arco, suma 3/iu, threshold: 5, upperThreshold: 8,
    bonus: bowMasteryBonus, label: 'Buscar un hueco para disparar',
    outcomes: ['Un pasajero se cruza', 'Kezoor golpea la flecha con la empuñadura', 'La flecha alcanza el brazo de Kezoor'] },
  296: { targets: '69,140', edition: /rango de primado, suma 3/iu, threshold: 5,
    bonus: run => primate(run) && knows(run, /^arte de cazar$/iu) ? 3 : 0,
    label: 'Frenar al borde del barranco', outcomes: ['Caes al barranco', 'Detienes a Paido y retrocedéis'] },
  310: { targets: '184,213', edition: /maestr[ií]a en el manejo del arco, suma 3/iu, threshold: 9,
    bonus: bowMasteryBonus, label: 'Disparar de nuevo',
    outcomes: ['Un pasajero se cruza', 'La flecha alcanza el brazo de Kezoor'] }
};

export function junglaTrial(book, run) {
  const check = isJungla(book) && Object.hasOwn(junglaChecks, run.scene) ? junglaChecks[run.scene] : null;
  const source = book.scenes[run.scene];
  if (isJungla(book) && run.scene === '86' && source?.choices.map(choice => choice.to).join(',') === '191' &&
      source.text.some(line => /n[uú]mero que obtengas te indica los puntos de resistencia que has perdido/iu.test(line))) {
    return { kind: 'jungla-wound', buttons: [{ bonus: 0, label: 'Escapar por la abertura' }] };
  }
  if (!check || source?.choices.map(choice => choice.to).join(',') !== check.targets) return null;
  if (!source.text.some(line => check.edition.test(line)) &&
      !source.choices.some(({ label }) => check.edition.test(label))) return null;
  const bonus = check.bonus(run);
  return { kind: 'jungla-trial', buttons: [{ bonus, label: check.label + (bonus ? ' · +' + bonus : '') }], check };
}

export function junglaScene(book, run, scene) {
  const destinations = scene.choices.map(choice => choice.to).join(',');
  if (run.scene === '339') {
    return { ...scene, text: scene.text.flatMap(line => {
      const [before, after] = line.split(/(?<=Paido se detiene):\s+no puedo avanzar m[aá]s\.\s*/iu);
      return after == null ? [line] : [before + '.', '-No puedo avanzar más.', after];
    }) };
  }
  if (run.scene === '2' && destinations === '116,315,177') {
    return { ...scene, choices: [
      ...(knows(run, /^pantalla ps[ií]quica$/iu) ? [{ to: '116', label: 'Examinar la poza con Pantalla Psíquica' }] : []),
      { to: '315', label: 'Lavarte en la poza' },
      { to: '177', label: 'Esperar a Paido junto al árbol' }
    ] };
  }
  if (run.scene === '72' && destinations === '270,32,41') {
    return { ...scene, choices: [
      ...(knows(run, divination) || tutor(run) ? [{ to: '270', label: 'Valorar las intenciones del carretero' }] : []),
      { to: '32', label: 'Esconderos en el carro' },
      { to: '41', label: 'Enfrentaros a los monjes' }
    ] };
  }
  if (run.scene === '157' && destinations === '67,96,198,305') {
    return { ...scene, choices: tutor(run) && knows(run, /^invisibilidad$/iu) ?
      [{ to: '67', label: 'Ocultar a Paido y a ti con Invisibilidad' }] : [
        { to: '96', label: 'Esconderos en el púlpito' },
        { to: '198', label: 'Esconderos entre los bancos' },
        { to: '305', label: 'Esperar en el pasillo' }
      ] };
  }
  if (run.scene === '116' && destinations === '214,177') {
    return { ...scene, choices: scene.choices.filter(choice => choice.to !== '214' ||
      run.inventory.some(item => isWeapon(item) || sunSword.test(item.trim()))) };
  }
  if (run.scene === '132' && destinations === '263,83,15') {
    return { ...scene, choices: [
      { to: '263', label: 'Sumergir la mano en la poza' },
      { to: '83', label: 'Golpear el tronco con la palma' },
      ...(petardCount(run.inventory) ? [{ to: '15', label: 'Aplastar un Petardo con la palma' }] : [])
    ] };
  }
  if (run.scene === '191' && destinations === '114,340,157') {
    return { ...scene, choices: [
      ...(knows(run, orientation) || knows(run, divination) ? [{ to: '114', label: 'Examinar el corredor con tus disciplinas' }] : []),
      { to: '340', label: 'Abrir la puerta de madera' },
      { to: '157', label: 'Subir por la escalera' }
    ] };
  }
  if (run.scene === '214' && destinations === '235,187') {
    const edged = /^(?:espada|espad[oó]n|espad[ií]n|daga|pu[ñn]al|lanza|hacha)\b/iu;
    const armed = run.inventory.filter(item => isWeapon(item) || sunSword.test(item.trim()));
    const hasBlade = item => edged.test(item.trim()) || sunSword.test(item.trim());
    return { ...scene, choices: [
      ...(armed.some(hasBlade) ? [{ to: '235', label: 'Surcar la membrana con un arma de filo' }] : []),
      ...(armed.some(item => !hasBlade(item)) ? [{ to: '187', label: 'Golpear la membrana con un arma sin filo' }] : [])
    ] };
  }
  if (run.scene === '290' && destinations === '97,132') {
    return { ...scene, choices: has(run, /^(?:daga|pu[ñn]al)\b/iu) ? [{ to: '97', label: 'Usar la Daga' }] :
      [{ to: '132', label: 'Apartarte antes de que avance la parálisis' }] };
  }
  if (run.scene === '315' && destinations === '74,223') {
    return { ...scene, choices: knows(run, /^pantalla ps[ií]quica$/iu) ? [{ to: '74', label: 'Resistir con Pantalla Psíquica' }] :
      [{ to: '223', label: 'Intentar arrancarte el tentáculo' }] };
  }
  if (run.scene === '340' && destinations === '320,261') {
    return { ...scene, choices: knows(run, /^medicina$/iu) ? [{ to: '320', label: 'Tratar a Paido con Medicina' }] :
      [{ to: '261', label: 'Examinar los síntomas de Paido' }] };
  }
  if (run.scene === '307' && destinations === '45,155') {
    return { ...scene, choices: primate(run) && knows(run, animalControl) ?
      [{ to: '45', label: 'Repeler a la pitón con Control Animal' }] :
      [{ to: '155', label: 'Hacer frente a la pitón' }] };
  }
  if (run.scene === '58' && destinations === '108,335') {
    return { ...scene, choices: knows(run, orientation) ? [{ to: '108', label: 'Rastrear el camino' }] :
      [{ to: '335', label: 'Seguir el camino visible' }] };
  }
  if (run.scene === '96' && destinations === '19,317') {
    return { ...scene, choices: knows(run, /^medicina$/iu) ? [{ to: '19', label: 'Tratar a Paido con Medicina' }] :
      [{ to: '317', label: 'Buscar un antídoto para Paido' }] };
  }
  if (run.scene === '198' && destinations === '279,241') {
    return { ...scene, choices: knows(run, animalControl) ? [{ to: '279', label: 'Desviar a los perros con Control Animal' }] :
      [{ to: '241', label: 'Prepararte ante los perros' }] };
  }
  if ((run.scene === '261' && destinations === '349,121') || (run.scene === '317' && destinations === '331,295')) {
    const ready = has(run, /^(?:poci[oó]n de laumspur|elixir de rendalim|hierbas? de oede)$/iu);
    const choice = scene.choices[ready ? 0 : 1];
    return { ...scene, choices: [{ ...choice, label: ready ? 'Preparar un remedio para Paido' : 'Velar a Paido' }] };
  }
  if (run.scene === '272' && destinations === '28,207,346') {
    return { ...scene, choices: [
      ...(bowReady(run) ? [{ to: '28', label: 'Preparar el arco contra los Ghagrim' }] : []),
      ...(petardCount(run.inventory) ? [{ to: '207', label: 'Asustar a los Ghagrim con un Petardo' }] : []),
      { to: '346', label: 'Hacer frente a los Ghagrim' }
    ] };
  }
  if (run.scene === '187') {
    return { ...scene, text: scene.text.map(line => line.replace(/\s*\(tacha esa arma en tu carta de acci[oó]n\)\.?/iu, '')) };
  }
  if (run.scene === '349') {
    return { ...scene, text: scene.text.map(line => line.replace(/la poci[oó]n de laumspur/iu, 'el remedio elegido')) };
  }
  if (run.scene === '5' && destinations === '324,52') {
    return { ...scene, choices: [
      ...(bowReady(run) ? [{ to: '324', label: 'Disparar a la araña Taan' }] : []),
      { to: '52', label: 'Enfrentarte a la araña Taan' }
    ] };
  }
  if (run.scene === '9' && destinations === '207,309') {
    return { ...scene, choices: [
      ...(petardCount(run.inventory) ? [{ to: '207', label: 'Cubrir la retirada con un Petardo' }] : []),
      { to: '309', label: 'Retirarte con la ayuda de Paido' }
    ] };
  }
  if (run.scene === '79' && destinations === '319,25,243') {
    const paths = [
      ...(knows(run, divination) ? [{ to: '319', label: 'Examinar los cubos con Adivinación' }] : []),
      ...(primate(run) && knows(run, /^acometida ps[ií]quica$/iu) ?
        [{ to: '25', label: 'Sondear los cubos con Acometida Psíquica' }] : [])
    ];
    return { ...scene, choices: paths.length ? paths : [{ to: '243', label: 'Correr hacia Paido' }] };
  }
  if (run.scene === '100' && destinations === '239') {
    return { ...scene, choices: [{ to: '239', label: 'Continuar con Paido' }] };
  }
  if (run.scene === '125' && destinations === '90,205,309') {
    return { ...scene, choices: [
      ...(bowReady(run) ? [{ to: '90', label: 'Disparar otra flecha' }] : []),
      { to: '205', label: 'Enfrentarte al Ghagrim con un arma de mano' },
      { to: '309', label: 'Retirarte con la ayuda de Paido' }
    ] };
  }
  if (run.scene === '164' && bowReady(run)) {
    return { ...scene, text: scene.text.map(line => line.replace(/\s*Ya no tienes m[aá]s Flechas para disparar contra ellos\./iu, '')) };
  }
  if (run.scene === '189' && destinations === '287,13') {
    return { ...scene, choices: has(run, sunSword) ? [{ to: '287', label: 'Desviar el fuego con la Espada del Sol' }] :
      [{ to: '13', label: 'Enfrentarte a los Vordaks' }] };
  }
  if (run.scene === '243' || run.scene === '267') {
    return { ...scene, text: scene.text.flatMap(line => {
      const help = /^Paido grita pidi[eé]ndote ayuda\.\s*/iu;
      const warCry = /gritando:\s*[«“]¡Por Sommerlund![»”],\s*y\s+lanz[aá]ndote al ataque\.\s*/iu;
      if (help.test(line)) return ['-¡Ayúdame!', line.replace(help, '')].filter(Boolean);
      if (!warCry.test(line)) return [line];
      const [rising, attack] = line.split(warCry);
      return [rising.trim().replace(/,$/u, '.'), '-¡Por Sommerlund!', 'Te lanzas al ataque. ' + attack];
    }) };
  }
  if (run.scene === '260' && destinations === '34,250,5') {
    const routes = [
      ...(!run.backpackLost && hasMeal(run.inventory) ? [{ to: '34', label: 'Distraer a la araña con una Comida' }] : []),
      ...(knows(run, /^acometida ps[ií]quica$/iu) ? [{ to: '250', label: 'Repeler a la araña con Acometida Psíquica' }] : [])
    ];
    return { ...scene, choices: routes.length ? routes : [{ to: '5', label: 'Enfrentarte a la araña' }] };
  }
  if (run.scene === '305' && destinations === '164,231') {
    const canShoot = bowReady(run) && arrowsInQuiver(run.inventory) >= 2 &&
      !(run.bookCombat?.turn === run.turn && run.bookCombat.round > 0);
    return { ...scene, choices: [
      ...(canShoot ? [{ to: '164', label: 'Disparar dos flechas antes del ataque' }] : []),
      scene.choices[1]
    ] };
  }
  if (run.scene === '123' && destinations === '339,105,81') {
    return { ...scene, choices: [
      { to: '339', label: 'Acercarte a las criaturas' },
      { to: '105', label: 'Volver al ramal oeste' },
      ...(petardCount(run.inventory) ? [{ to: '81', label: 'Lanzar un Petardo' }] : [])
    ] };
  }
  if (run.scene === '195' && destinations === '323,110,86') {
    return { ...scene, choices: [
      ...(bowReady(run) ? [{ to: '323', label: 'Enfrentarte a los monjes con el arco' }] : []),
      { to: '110', label: 'Enfrentarte a los monjes' },
      { to: '86', label: 'Escapar por la abertura' }
    ] };
  }
  if (run.scene === '212' && destinations === '17,333') {
    return { ...scene, choices: [
      ...(bowReady(run) ? [{ to: '17', label: 'Preparar el arco sobre el tronco' }] : []),
      { to: '333', label: 'Desmontar y avanzar por el tronco' }
    ] };
  }
  if (run.scene === '301' && destinations === '148,290,177') {
    return { ...scene, choices: scene.choices.filter(choice => choice.to !== '148' || knows(run, /^arte de cazar$/iu)) };
  }
  if (['60', '113'].includes(run.scene) && ['308,248', '30,183'].includes(destinations)) {
    const [withSword, withoutSword] = scene.choices;
    return { ...scene, choices: [has(run, sunSword) ? { ...withSword, label: 'Alzar la Espada del Sol' } :
      { ...withoutSword, label: run.scene === '113' ? 'Recurrir a la espada de Paido' : 'Hacer frente al Helghast' }] };
  }
  if (run.scene === '80' && destinations === '179,312,255') {
    return { ...scene, choices: tutor(run) && knows(run, divination) ? [{ to: '179', label: 'Examinar el libro con Adivinación como Tutor' }] :
      [{ to: '312', label: 'Abrir el libro negro' }, { to: '255', label: 'Dejar el libro cerrado' }] };
  }
  if (run.scene === '36' && destinations === '182,225,265') {
    return { ...scene, choices: [
      ...(bowReady(run) ? [{ to: '182', label: 'Preparar el arco' }] : []),
      ...(petardCount(run.inventory) ? [{ to: '225', label: 'Lanzar un Petardo' }] : []),
      { to: '265', label: 'Enfrentarte al reptil' }
    ] };
  }
  if (run.scene === '248' && destinations === '27,39,258') {
    return { ...scene, choices: [
      { to: '27', label: 'Tirarte al suelo' },
      ...(bowReady(run) ? [{ to: '39', label: 'Disparar el arco' }] : []),
      ...(run.inventory.some(handWeapon) ? [{ to: '258', label: 'Desviar la esfera con un arma' }] : [])
    ] };
  }
  if (run.scene === '225') {
    return { ...scene, text: scene.text.map(line => line.replace(/\s*\(recuerda tachar ese petardo perdido en tu carta de acci[oó]n\.\)/iu, '')) };
  }
  if (run.scene === '258' && destinations === '27,75') {
    return { ...scene, text: scene.text.map(line => line.replace(/\s*Tacha esa arma en la lista de tu Carta de Acci[oó]n\./iu, '')),
      choices: scene.choices.filter(choice => choice.to !== '75' || run.inventory.some(handWeapon)) };
  }
  if (['27', '39'].includes(run.scene) && scene.choices.some(choice => choice.to === '131')) {
    return { ...scene, choices: scene.choices.filter(choice => choice.to !== '131' || tutor(run) && knows(run, divination)) };
  }
  if (run.scene === '268' && destinations === '178,281') {
    const remedy = has(run, /^(?:poci[oó]n de laumspur|elixir de rendalim|hierbas? de oede)$/iu);
    return { ...scene, choices: [remedy ? { to: '178', label: 'Buscar un remedio en la mochila' } :
      { to: '281', label: 'Buscar otra forma de salvar a Paido' }] };
  }
  if (run.scene === '300' && destinations === '326,105,123') {
    return { ...scene, choices: [
      ...(primate(run) && knows(run, concentration) ? [{ to: '326', label: 'Examinar la ciénaga con Concentración como Primado' }] : []),
      { to: '105', label: 'Tomar el ramal del oeste' },
      { to: '123', label: 'Tomar el ramal del sur' }
    ] };
  }
  if (run.scene === '4' && destinations === '310,291') {
    return { ...scene, choices: [
      ...(bowReady(run) ? [{ to: '310', label: 'Preparar otra flecha' }] : []),
      { to: '291', label: 'Guardar el arco y hacer frente a Kezoor' }
    ] };
  }
  if (run.scene === '127' && destinations === '209,88,185') {
    return { ...scene, choices: [
      ...(bowReady(run) ? [{ to: '209', label: 'Preparar el arco a caballo' }] : []),
      { to: '88', label: 'Enfrentarte a los jinetes' },
      { to: '185', label: 'Huir por el cauce' }
    ] };
  }
  if (run.scene === '136' && destinations === '256,342') {
    return { ...scene, choices: [knows(run, orientation) ?
      { to: '256', label: 'Interpretar las huellas con Sentido de Orientación' } : { to: '342', label: 'Seguir las huellas' }] };
  }
  if (run.scene === '138' && destinations === '203,36,300') {
    return { ...scene, choices: [
      ...(tutor(run) && knows(run, orientation) ? [{ to: '203', label: 'Examinar la poza con Sentido de Orientación como Tutor' }] : []),
      { to: '36', label: 'Rodear la poza por la orilla norte' },
      { to: '300', label: 'Rodear la poza por la orilla sur' }
    ] };
  }
  if (run.scene === '161' && destinations === '208,277,99') {
    return { ...scene, choices: [
      ...(bowReady(run) ? [{ to: '208', label: 'Disparar contra el monje que queda' }] : []),
      { to: '277', label: 'Guardar el arco y atacar al deán' },
      { to: '99', label: 'Pedir que os deje marchar' }
    ] };
  }
  if (run.scene === '238' && destinations === '186,230') {
    return { ...scene, choices: [knows(run, /^pantalla ps[ií]quica$/iu) ?
      { to: '186', label: 'Alzar la Pantalla Psíquica' } : { to: '230', label: 'Resistir el ataque mental' }] };
  }
  if (run.scene === '143' && destinations === '18,286,204') {
    return { ...scene, choices: [
      ...(has(run, gatePass) ? [{ to: '18', label: 'Mostrar el Pase al guardia de la cárcel' }] : []),
      { to: '286', label: 'Preguntar por el alcaide Nehdra' },
      { to: '204', label: 'Retirarte por el callejón' }
    ] };
  }
  if (['93', '206'].includes(run.scene) && ['161,171', '246,291'].includes(destinations)) {
    const [bow, onward] = scene.choices;
    return { ...scene, choices: [
      ...(bowReady(run) ? [{ ...bow, label: 'Preparar el arco' }] : []),
      { ...onward, label: run.scene === '93' ? 'Prepararte para el combate' : 'Dejar el arco y enfrentarte a Kezoor' }
    ] };
  }
  if (run.scene === '94' && destinations === '233,64') {
    const armed = run.inventory.some(item => (isWeapon(item) || /^sommerswerd$/iu.test(item.trim())) && !/^arco\b/iu.test(item.trim()));
    return { ...scene, choices: [
      ...(armed ? [{ to: '233', label: 'Preparar un arma antes de entrar' }] : []),
      { to: '64', label: 'Alejarte sin entrar en la cabaña' }
    ] };
  }
  if (run.scene === '91' && destinations === '11,274,66') {
    return { ...scene, choices: knows(run, divination) ? [{ to: '11', label: 'Consultar la moneda con Adivinación' }] :
      [{ to: '274', label: 'Elegir cara' }, { to: '66', label: 'Elegir cruz' }] };
  }
  if (['174', '217'].includes(run.scene) && destinations === '93,128' || run.scene === '336' && destinations === '343,190') {
    const [warned, surprised] = scene.choices;
    return { ...scene, choices: [knows(run, divination) ?
      { ...warned, label: 'Interpretar el peligro con Adivinación' } : { ...surprised, label: 'Esperar al deán' }] };
  }
  if (run.scene === '190' && destinations === '146,222') {
    return { ...scene, choices: [primate(run) && knows(run, /^medicina$/iu) ?
      { to: '146', label: 'Reaccionar con Medicina como Primado' } : { to: '222', label: 'Intentar mantener la consciencia' }] };
  }
  if (run.scene === '194' && destinations === '283,118,152') {
    const light = has(run, /^(?:linterna|antorcha y yesca|esfera de fuego(?: de kalte)?)$/iu) ||
      (has(run, /^antorcha$/iu) && has(run, /^yesca$/iu));
    return { ...scene, choices: [
      light ? { to: '283', label: 'Iluminar el túnel y seguir' } : { to: '118', label: 'Avanzar por el túnel a oscuras' },
      { to: '152', label: 'Regresar a la superficie' }
    ] };
  }
  if (run.scene === '276' && destinations === '227,127') {
    return { ...scene, choices: [tutor(run) && knows(run, orientation) ?
      { to: '227', label: 'Buscar una ruta con Sentido de Orientación como Tutor' } : { to: '127', label: 'Seguir hacia el arroyo' }] };
  }
  if (['184', '291'].includes(run.scene) && destinations === '345,159') {
    return { ...scene, choices: [knows(run, /^concentraci[oó]n$/iu) ?
      { to: '345', label: 'Resistir el hechizo con Concentración' } : { to: '159', label: 'Luchar contra la escarcha' }] };
  }
  if (run.scene === '14' && destinations === '180,204') {
    return { ...scene, choices: [
      ...(has(run, gatePass) ? [{ to: '180', label: 'Mostrar el Pase' }] : []),
      { to: '204', label: 'Regresar a las calles de Tharro' }
    ] };
  }
  if (['22', '204'].includes(run.scene) && scene.choices.some(choice => choice.to === '327')) {
    const choices = run.scene === '22' && knows(run, orientation) ? [{ to: '327', label: 'Interpretar las señales del templo' }] :
      scene.choices.filter(choice => (choice.to !== '327' || knows(run, orientation)) &&
        (choice.to !== '22' || has(run, tharroMap))).map(choice => ({
          ...choice, label: { 14: 'Subir a caballo hasta la atalaya', 22: 'Consultar el Mapa de Tharro',
            78: 'Entrar en el Templo de la Espada', 327: 'Interpretar las señales del templo' }[choice.to] ?? choice.label
        }));
    return { ...scene, choices };
  }
  if (run.scene === '31' && destinations === '237,91') {
    return { ...scene, choices: [run.junglaInfected ?
      { to: '237', label: 'Continuar por el bosque con la herida infectada' } : { to: '91', label: 'Adentrarse en la niebla' }] };
  }
  if (run.scene === '73' && destinations === '23,325') {
    return { ...scene, choices: [tutor(run) && knows(run, /^pantalla ps[ií]quica$/iu) ?
      { to: '23', label: 'Bloquear el sondeo con Pantalla Psíquica' } : { to: '325', label: 'Apartar la mirada' }] };
  }
  if (run.scene === '78' && destinations === '336,217,174') {
    return { ...scene, choices: scene.choices.filter(choice => choice.to !== '217' || hasMeal(run.inventory)) };
  }
  if (run.scene === '85' && destinations === '94,298') {
    return { ...scene, choices: [knows(run, divination) ?
      { to: '94', label: 'Examinar la choza con Adivinación' } : { to: '298', label: 'Entrar en la choza' }] };
  }
  if (run.scene === '166' && destinations === '65,224') {
    return { ...scene, choices: [
      { to: '65', label: 'Ayudar a Trost a apresar a Kezoor' },
      { to: '224', label: 'Negarse a ayudar a Trost' }
    ] };
  }
  if (run.scene === '168' && destinations === '304,264') {
    return { ...scene, choices: [has(run, /^arco de plata de duadon$/iu) ?
      { to: '304', label: 'Mostrar el Arco de Plata de Duadon' } : { to: '264', label: 'Salir de la tienda de flecheros' }] };
  }
  if (run.scene === '236') {
    return { ...scene, text: scene.text.map(line => /^no quiero de ninguna manera ofenderos/iu.test(line) ? '-' + line : line) };
  }
  if (run.scene === '244' && scene.choices.some(choice => choice.to === '20')) {
    return { ...scene, choices: scene.choices.map(choice => choice.to === '20' ?
      { ...choice, label: 'Pagar por la consulta, paga 20 coronas' } : choice) };
  }
  if (['89', '299'].includes(run.scene) && destinations === '266,348') {
    return { ...scene, choices: [
      { to: '266', label: 'Tomar la barcaza, paga 10 coronas' },
      { to: '348', label: 'Dejar marchar la barcaza' }
    ] };
  }
  if (run.scene === '316' && destinations === '139,242,204') {
    return { ...scene, choices: [
      ...(has(run, /^anillo de cristal gris$/iu) ? [] : run.gold >= 30 ?
        [{ to: '139', label: 'Comprar el anillo, paga 30 coronas' }] : [{ to: '242', label: 'Preguntar por un trueque' }]),
      { to: '204', label: 'Salir de la tienda de Rath Radis' }
    ] };
  }
  if (run.scene === '348' && destinations === '29,170') {
    return { ...scene, choices: [has(run, /^piedra im[aá]n$/iu) ?
      { to: '29', label: 'Seguir hacia Topham con la Piedra Imán' } : { to: '170', label: 'Cabalgar hacia Topham' }] };
  }
  if (run.scene === '188' && destinations === '145,232,26') {
    return { ...scene, choices: scene.choices.map(choice => choice.to === '145' ?
      { ...choice, label: 'Comprar comida y cerveza, paga 4 coronas' } : choice) };
  }
  if (run.scene === '95' && scene.choices.some(choice => choice.to === '196')) {
    return { ...scene, choices: scene.choices.filter(choice => choice.to !== '196' || bowReady(run)) };
  }
  if (junglaBrewCheck(book, run.scene) || junglaCrossbowCheck(book, run) || junglaTrial(book, run)) {
    return { ...scene, text: scene.text.filter(line => !/^elige al azar/iu.test(line)) };
  }
  if (run.scene === '145') {
    return { ...scene, text: scene.text.map(line => /^puede ser\s+-dice el labrador-\./iu.test(line) ? '-' + line : line) };
  }
  if (run.scene === '280') {
    return { ...scene, text: scene.text.flatMap(line => line.split(/(?<=peaje\.)-\s+(?=Os par[aá]is\b)/u)) };
  }
  if (run.scene === '49' && destinations === '84,257') {
    return { ...scene, choices: [primate(run) && knows(run, /^acometida ps[ií]quica$/iu) ?
      { to: '84', label: 'Frenar a Boran con Acometida Psíquica como Primado' } :
      { to: '257', label: 'Enfrentarte a Boran' }] };
  }
  if (['12', '84', '163'].includes(run.scene) && destinations === '341,122') {
    return { ...scene, choices: [knows(run, divination) ?
      { to: '341', label: 'Buscar al posadero con Adivinación' } : { to: '122', label: 'Volverte hacia el ruido' }] };
  }
  if (run.scene === '341' && destinations === '215,33,176') {
    return { ...scene, choices: [
      ...(bowReady(run) ? [{ to: '215', label: 'Disparar con el arco contra la ballesta' }] : []),
      ...(petardCount(run.inventory) ? [{ to: '33', label: 'Lanzar un Petardo por encima del mostrador' }] : []),
      { to: '176', label: 'Advertir a Paido' }
    ] };
  }
  if (run.scene === '249' && destinations === '76,221') {
    return { ...scene, choices: [knows(run, divination) ?
      { to: '76', label: 'Percibir a los monjes con Adivinación' } : { to: '221', label: 'Observar a los monjes' }] };
  }
  if (run.scene === '275' && destinations === '8,101') {
    return { ...scene, choices: [has(run, sunSword) ?
      { to: '8', label: 'Enfrentarte a los Vordaks con la Espada del Sol' } : { to: '101', label: 'Enfrentarte a los Vordaks' }] };
  }
  if (run.scene === '130' && destinations === '329,193') {
    return { ...scene, choices: [run.junglaJakoReferral ?
      { to: '329', label: 'Decir que os envía Jako' } : { to: '193', label: 'Preguntar por Tadia' }] };
  }
  if (run.scene === '135' && destinations === '68,92') {
    return { ...scene, choices: [
      ...(has(run, /^pase$/iu) ? [{ to: '68', label: 'Mostrar el Pase al guardia' }] : []),
      { to: '92', label: 'Hablar con el guardia sin mostrar el Pase' }
    ] };
  }
  if (run.scene === '288' && destinations === '156,322') {
    return { ...scene, choices: [primate(run) && knows(run, /^medicina$/iu) ?
      { to: '156', label: 'Examinar el veneno con Medicina como Primado' } : { to: '322', label: 'Continuar con la ayuda de Paido' }] };
  }
  if (run.scene === '202') {
    return { ...scene, text: scene.text.map(line => line.replace(/\s*\(anota esta piedra im[aá]n[^)]+\)/iu, '')) };
  }
  if (run.scene === '87') {
    return { ...scene, text: scene.text.map(line => line.replace(/\s*\(tacha este objeto especial en tu carta de acci[oó]n\)\.?/iu, '')) };
  }
  if (run.scene === '269') {
    const text = scene.text.map(line => line.replace(/\s*Entr[eé]gale, y por tanto tacha,[^]*$/iu, ''));
    const receipt = run.junglaToll?.turn === run.turn ? run.junglaToll : null;
    return receipt ? { ...scene, text: [...text, receipt.item ? 'El encargado se queda con ' + (/^un(?:a)? /iu.test(receipt.item) ? '' : 'tu ') + receipt.item + '.' :
      'No llevas ningún objeto del que pueda cobrarse el peaje.'] } : scene;
  }
  if (run.scene === '294') {
    return { ...scene, text: scene.text.map(line => line.replace(/\s*\(recuerda tacharla en tu Carta de Acci[oó]n\)/iu, '')) };
  }
  return scene;
}

const injuries = {
  15: { loss: 2, confirm: /pierdes 2 puntos de resistencia/iu },
  18: { loss: 2, confirm: /pierdes 2 puntos de resistencia/iu },
  39: { loss: 8, confirm: /pierdes 8 puntos de resistencia/iu },
  40: { loss: 2, confirm: /pierdes 2 puntos de resistencia/iu },
  81: { loss: 12, confirm: /pierdes 12 puntos de resistencia/iu },
  66: { loss: 2, confirm: /pierdes 2 puntos de resistencia/iu },
  97: { loss: 1, confirm: /pierdes 1 punto de resistencia/iu },
  104: { loss: 2, confirm: /pierdes 2 puntos de resistencia/iu },
  115: { loss: 8, confirm: /pierdes 8 puntos de resistencia/iu },
  146: { loss: 5, confirm: /pierdes 5 puntos de resistencia/iu },
  156: { loss: 6, confirm: /reducir tu resistencia en otros 6 puntos/iu },
  159: { loss: 5, confirm: /pierdes 5 puntos de resistencia/iu },
  226: { loss: 3, confirm: /pierdes 3 puntos de resistencia/iu },
  230: { loss: 8, confirm: /pierdes 8 puntos de resistencia/iu },
  258: { loss: 8, confirm: /pierdes 8 puntos de resistencia/iu },
  325: { loss: 3, confirm: /pierdes 3 puntos de resistencia/iu }
};
const prizes = {
  16: { gain: 5, confirm: /20 lunas equivalen a 5 coronas/iu },
  59: { gain: 10, confirm: /40 lunas equivalen a 10 coronas/iu }
};

export function applyJunglaEntry(book, run) {
  const text = book.scenes[run.scene]?.text ?? [];
  if (run.scene === '1' && text.some(line => /anota este pase.*como objeto especial/iu.test(line)) && !has(run, /^pase$/iu)) {
    return { ...run, inventory: [...run.inventory, 'Pase'] };
  }
  if (run.scene === '71' && run.junglaBurnLoss == null && text.some(line => /reducen en 5 puntos tu destreza/iu.test(line))) {
    const loss = Math.min(5, run.combatSkill ?? 5);
    return { ...run, junglaBurnLoss: loss, ...(run.combatSkill == null ? {} : { combatSkill: run.combatSkill - loss }) };
  }
  if (run.scene === '207' && ['272', '9'].includes(run.last?.from) && text.some(line => /el petardo estalla/iu.test(line))) {
    return { ...run, inventory: spendPetard(run.inventory) };
  }
  if (run.scene === '28' && run.last?.from === '272' ||
      run.scene === '90' && run.last?.from === '125' ||
      run.scene === '324' && run.last?.from === '5') {
    return spendArrow(run);
  }
  if (run.scene === '34' && run.last?.from === '260' && text.some(line => /sacas algunas provisiones de tu mochila/iu.test(line))) {
    const meal = run.inventory.findIndex(item => mealCount(item) > 0);
    return { ...run, inventory: run.inventory.map((item, index) => index === meal ? removeMealUnits(item, 1) : item).filter(Boolean) };
  }
  if (run.initialEndurance != null && junglaOhridoRecovery(book, run.scene)) {
    return { ...run, endurance: run.initialEndurance, combatLoss: 0 };
  }
  if (run.scene === '164' && run.last?.from === '305' && text.some(line => /tu rapidez y precisi[oó]n con el arco/iu.test(line))) {
    return spendArrow(spendArrow(run));
  }
  if (run.scene === '15' && run.last?.from === '132' && text.some(line => /aplastas el petardo/iu.test(line))) {
    return { ...run, inventory: spendPetard(run.inventory), endurance: Math.max(0, run.endurance - 2) };
  }
  if (run.scene === '191' && text.some(line => /te metes el frasco en el bolsillo/iu.test(line)) &&
      !has(run, /^frasco de l[ií]quido transparente$/iu)) {
    return { ...run, inventory: [...run.inventory, 'Frasco de líquido transparente'] };
  }
  if (run.scene === '81' && run.last?.from === '123' && text.some(line => /pierdes 12 puntos de resistencia/iu.test(line))) {
    return { ...run, inventory: spendPetard(run.inventory), endurance: Math.max(0, run.endurance - 12) };
  }
  if (run.last?.from === '17' && ['6', '77'].includes(run.scene) || run.scene === '323' && run.last?.from === '195') {
    return spendArrow(run);
  }
  if (run.last?.from === '209' && ['162', '303'].includes(run.scene) ||
      run.scene === '182' && run.last?.from === '36') {
    return spendArrow(run);
  }
  if (run.scene === '225' && run.last?.from === '36') return { ...run, inventory: spendPetard(run.inventory) };
  if (run.scene === '39' && run.last?.from === '248' && text.some(line => /pierdes 8 puntos de resistencia/iu.test(line))) {
    return { ...spendArrow(run), endurance: Math.max(0, run.endurance - 8) };
  }
  if (['246', '310'].includes(run.last?.from) && ['184', '4', '213'].includes(run.scene) &&
      text.some(line => /(?:aprovechas la ocasi[oó]n para disparar|disparas tan pronto como|disparas y la flecha atraviesa)/iu.test(line))) {
    return spendArrow(run);
  }
  if (run.scene === '87' && text.some(line => /el arco, pero est[aá] destrozado/iu.test(line))) {
    return { ...run, inventory: run.inventory.filter(item => !silverBow.test(item.trim())) };
  }
  if ((run.scene === '161' && run.last?.from === '93' || run.scene === '208' && run.last?.from === '161') &&
      text.some(line => /(?:colocas una flecha en el arco y disparas|cargas el arco y disparas una flecha)/iu.test(line))) {
    return spendArrow(run);
  }
  if (run.scene === '274' && text.some(line => /suma 3 puntos a tu resistencia/iu.test(line))) {
    return { ...run, endurance: Math.min(run.endurance + 3, run.initialEndurance ?? Infinity) };
  }
  if (run.scene === '196' && run.last?.from === '95' && text.some(line => /sacas una flecha del carcaj/iu.test(line)) ||
      run.scene === '215' && run.last?.from === '341' && text.some(line => /colocas una flecha en el arco/iu.test(line))) {
    return spendArrow(run);
  }
  if (run.scene === '33' && run.last?.from === '341' && text.some(line => /sacas del bolsillo un petardo/iu.test(line))) {
    return { ...run, inventory: spendPetard(run.inventory) };
  }
  if (run.scene === '262' && text.some(line => /te env[ií]a su hermano jako/iu.test(line))) {
    return { ...run, junglaJakoReferral: true };
  }
  if (junglaReward(book, run)?.length === 0) return acceptJunglaReward(book, run);
  if (run.scene === '269' && text.some(line => /el cuarto de la lista de tu carta de acci[oó]n/iu.test(line))) {
    if (run.junglaToll?.turn === run.turn) return run;
    const objects = specialObjects(run.inventory);
    let remaining = 4;
    const target = objects.find(({ count }) => (remaining -= count) <= 0) ?? objects.at(-1);
    const inventory = target ? removeSpecialObject(run.inventory, target.index) : loseBackpackPositions(run.inventory, [1]);
    const changed = run.inventory.find(item => backpackSlots([item]) > 0);
    const item = target ? /^\d+\s+petardos?$/iu.test(target.item) ? 'un Petardo' : target.item :
      changed && mealCount(changed) ? 'una Comida' : changed ?? null;
    return { ...run, inventory, junglaToll: { turn: run.turn, item } };
  }
  if (run.scene === '174' && run.last?.from === '78') {
    return { ...run, endurance: Math.max(0, run.endurance - 3) };
  }
  if (run.scene === '217' && run.last?.from === '78' ||
      run.scene === '294' && text.some(line => /debes d[aá]rsela a paido/iu.test(line))) {
    const meal = run.inventory.findIndex(item => mealCount(item) > 0);
    return { ...run, inventory: run.inventory.map((item, index) => index === meal ? removeMealUnits(item, 1) : item).filter(Boolean) };
  }
  const injury = injuries[run.scene];
  if (injury && text.some(line => injury.confirm.test(line))) return { ...run, endurance: Math.max(0, run.endurance - injury.loss),
    ...(run.scene === '156' ? { junglaInfected: true } : {}) };
  const prize = prizes[run.scene];
  if (prize && text.some(line => prize.confirm.test(line))) return { ...run, gold: run.gold + Math.min(prize.gain, Math.max(0, 50 - run.gold)) };
  return run;
}
