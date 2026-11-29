import { hasMagnakaiCircle } from './character-setup.js';
import { hasMeal, mealCount, removeMealUnits } from './scene-meals.js';
import { addQuiverArrows, arrowsInQuiver, backpackPositions, bowMasteryBonus, bowReady, isWeapon, loseBackpackPositions, selectBackpackPositions, spendArrow, removeSpecialObject, spendPetard, petardCount, specialObjects } from './magnakai-inventory.js';

const invitation = /anota esta invitaci[oó]n.*objeto especial/iu;
const specialLimit = 12;
const knows = (run, discipline) => run.disciplines?.some(name => discipline.test(name.trim()));
const primate = run => (run.disciplines?.length ?? 0) >= 4;
const principalHunter = run => (run.disciplines?.length ?? 0) >= 6 && knows(run, /^arte de cazar$/iu);
const drunkMercenary = { names: ['Mercenario borracho'], victories: ['170'], escape: '328' };
const deldenMercenaries = { names: ['Mercenarios deldenianos'], victories: ['174'], escape: '223', escapeAfter: 1 };
const anticipatesMercenary = run => knows(run, /^(?:adivinaci[oó]n|arte de cazar)$/iu);
const sabito = /^(redoma de p[ií]ldoras azules|sabito)(?: · ([12]) dosis)?$/iu;
const detectHostility = run => primate(run) && knows(run, /^adivinaci[oó]n$/iu);

const crocaryxOfTheCorridor = { names: ['Crocaryx'], victories: ['241'], mindBlastImmune: true, freeRounds: 2 };

const zakhanKimah = { names: ['Zakhan Kimah'], victories: ['350'] };
const armouredZakhan = { ...zakhanKimah, psychicImmune: true };
const zadragon = { names: ['Zadragon'], victories: ['93'], mindBlastImmune: true };

export const calderoEncounters = {
  10: armouredZakhan,
  98: deldenMercenaries,
  128: armouredZakhan,
  188: zakhanKimah,
  191: { names: ['Vampiro psíquico'], combatFootnote: 20, victories: ['87'], undead: true,
    skillPenalty: 4, penaltyLabel: 'Ataque del vampiro psíquico' },
  214: { ...zadragon, names: ['Zadragón'], skillBonus: 8 },
  220: { names: ['Fuerzas de Asalto de Drakkar'], victories: ['30'], mindBlastImmune: true },
  249: { names: ['Gourgaz'], victories: ['303'], mindBlastImmune: true },
  277: zadragon,
  336: zadragon,
  46: crocaryxOfTheCorridor,
  116: crocaryxOfTheCorridor,
  166: { names: ['Vampiro psíquico'], victories: ['87'], combatFootnote: 16, undead: true, skillBonus: 2 },
  301: { names: ['Vampiro psíquico'], victories: ['87'], combatFootnote: 28, undead: true },
  97: { names: ['Vampiro de Zaaryx'], combatFootnote: 12, victories: ['338'], undead: true, withoutHuntingPenalty: 3,
    huntingPenaltyLabel: 'Ataque inesperado del vampiro' },
  104: { names: ['Vampiro'], combatFootnote: 13, victories: ['228', '322'], undead: true, withoutHuntingPenalty: 3,
    divinationAvoidsHuntingPenalty: true, huntingPenaltyLabel: 'Agarre del vampiro', victoryDeadline: 3,
    deadlineGoal: 'antes de que lleguen los demás vampiros' },
  217: { names: ['Carterista'], victories: ['155'], escape: '334' },
  254: { names: ['Grupo de vampiros'], combatFootnote: 26, victories: ['147'], undead: true },
  322: { names: ['Grupo de vampiros'], combatFootnote: 32, victories: ['147'], undead: true },
  32: { names: ['Roctopus'], victories: ['139'], psychicImmune: true, skillPenalty: 2, penaltyLabel: 'Pasadizo angosto' },
  182: { names: ['Guardianes del Senado'], victories: ['90'], disarmedRounds: 4, blockedEquipmentRounds: 4 },
  238: { names: ['Sargento y guardia', 'Guardias 3 y 4', 'Guardias 5 y 6'], victories: ['177'], skillBonus: 2 },
  309: { names: ['Guardias 1 y 2', 'Guardias 3 y 4', 'Guardia y Sargento'], victories: ['177'], bonusAfterFirstEnemy: 2 },
  327: { names: ['Roctopus'], victories: ['139'], psychicImmune: true, skillPenalty: 4, penaltyLabel: 'Pasadizo oscuro y angosto' },
  3: { names: ['Guardián de la Cámara Acorazada'], victories: ['117', '276'], victoryDeadline: 3,
    deadlineGoal: 'antes de que llegue la patrulla' },
  36: drunkMercenary,
  86: drunkMercenary,
  119: { names: ['Mercenarios borrachos'], victories: ['170'], escape: '49' },
  127: deldenMercenaries,
  129: { names: ['Trasgo de las Cavernas'], victories: ['169'], mindBlastImmune: true,
    animalPenalty: 2, animalPenaltyLabel: 'Ataques del trasgo' },
  260: drunkMercenary,
  308: deldenMercenaries,
  316: { names: ['Guardias de la puerta'], victories: ['259'], forcedUnarmed: true },
  82: { names: ['Serpiente aérea anariana'], victories: ['247'], psychicImmune: true, withoutHuntingPenalty: 2,
    huntingPenaltyLabel: 'Rapidez de la serpiente', receivedMultiplier: 2, poisonLabel: 'Veneno de la serpiente aérea',
    limitDestination: '151', roundLimit: 4, limitText: /combate no se ha concluido tras cuatro asaltos/iu },
  85: { names: ['Batidores anarianos'], victories: ['176'], animalSkillBonus: 2 },
  148: { names: ['6 Lobos Malignos y sus jinetes Giaks'], victories: ['66'], openingPenalty: 2,
    openingPenaltyRounds: 2, openingPenaltyUnavoidable: true, openingPenaltyLabel: 'Caída del caballo' },
  244: { names: ['Lobo maligno'], victories: ['306', '148'], victoryDeadline: 3,
    deadlineGoal: 'para seguir a Banedon a caballo', animalSkillBonus: 2 },
  285: { names: ['Batidores Giaks'], victories: ['21'], freeRounds: 2 }
};

export function isCaldero(book) {
  return book.id === 'ls-9' && book.mode === 'manual';
}

export function calderoRestoresEndurance(book, section) {
  if (!isCaldero(book)) return false;
  const recovery = {
    88: /recuperar[aá]s los puntos de resistencia perdidos hasta ahora en tu aventura/iu,
    150: /recobras el total de puntos de resistencia con que empezaste/iu
  }[section];
  return Boolean(recovery && book.scenes[section]?.text.some(line => recovery.test(line)));
}

export function calderoInvitation(book, run) {
  if (!isCaldero(book) || run.scene !== '209' || !book.scenes['209']?.text.some(line => invitation.test(line)) ||
      run.inventory.some(item => /^invitaci[oó]n$/iu.test(item.trim()))) return null;
  const special = specialObjects(run.inventory);
  return special.reduce((count, item) => count + item.count, 0) >= specialLimit ? special : [];
}

export function acceptCalderoInvitation(book, run, index) {
  const options = calderoInvitation(book, run);
  if (!options || (options.length && !options.some(option => option.index === index))) return run;
  const inventory = options.length ? removeSpecialObject(run.inventory, index) : run.inventory;
  const shortened = { ...run, inventory };
  return calderoInvitation(book, shortened)?.length ? shortened : { ...shortened, inventory: [...inventory, 'Invitación'] };
}

export function calderoWagerOptions(run) {
  return {
    special: specialObjects(run.inventory).map(({ item, index, count }) => ({ label: count > 1 ? 'Un Petardo (de ' + count + ')' : item, value: 'special:' + index })),
    backpack: run.backpackLost ? [] : backpackPositions(run.inventory).map(({ label, position }) => ({
      label, value: 'backpack:' + position
    }))
  };
}

export function calderoWager(run, selected) {
  if (run.scene !== '115' || !Array.isArray(selected) || new Set(selected).size !== selected.length) return null;
  const options = calderoWagerOptions(run);
  const special = options.special.find(({ value }) => selected.length === 1 && selected[0] === value);
  if (special) {
    const index = Number(special.value.split(':')[1]);
    const item = run.inventory[index];
    const reduced = removeSpecialObject(run.inventory, index);
    const quiver = /^carcaj$/iu.test(item.trim());
    const remainingArrows = reduced.some(value => /^carcaj$/iu.test(value.trim())) ? arrowsInQuiver(reduced) : 0;
    return { reduced, lost: [/^(?:\d+\s+)?petardos?$/iu.test(item.trim()) ? '1 Petardo' : item],
      arrows: quiver ? arrowsInQuiver(run.inventory) - remainingArrows : null };
  }
  if (selected.length !== 3 || !selected.every(value => options.backpack.some(option => option.value === value))) return null;
  const positions = selected.map(value => Number(value.split(':')[1]));
  return {
    reduced: loseBackpackPositions(run.inventory, positions),
    lost: selectBackpackPositions(run.inventory, positions),
    arrows: null
  };
}

export function dropCalderoPack(run, discardFirst) {
  const slots = backpackPositions(run.inventory).map(({ position }) => position);
  if (discardFirst == null) return { ...run, backpackLost: true, inventory: loseBackpackPositions(run.inventory, slots) };
  const oddSlot = slots.length % 2 ? slots.pop() : null;
  const halfway = slots.length / 2;
  const lost = discardFirst ? slots.slice(0, halfway) : slots.slice(halfway);
  return { ...run, inventory: loseBackpackPositions(run.inventory, oddSlot == null ? lost : [...lost, oddSlot]) };
}

export function applyCalderoTheft(run, roll = null) {
  if (run.calderoStolen?.turn === run.turn) return run;
  const [first, other] = specialObjects(run.inventory);
  const second = first?.count > 1 ? first : other;
  const special = roll == null ? second ?? first : second ? (roll < 5 ? first : second) : null;
  let index = special?.index ?? -1;
  let items = [];
  let inventory = run.inventory;
  if (special) {
    inventory = removeSpecialObject(run.inventory, index);
    items = [/^(?:\d+\s+)?petardos?$/iu.test(special.item.trim()) ? '1 Petardo' : special.item];
    if (/^carcaj$/iu.test(special.item.trim())) {
      const remaining = inventory.some(item => /^carcaj$/iu.test(item.trim())) ? arrowsInQuiver(inventory) : 0;
      const stolenArrows = arrowsInQuiver(run.inventory) - remaining;
      items.push(stolenArrows === 1 ? '1 Flecha' : stolenArrows + ' Flechas');
    }
  } else if (!run.backpackLost) {
    index = run.inventory.findIndex(item => backpackPositions([item]).length);
    items = selectBackpackPositions(run.inventory, [1]);
    inventory = loseBackpackPositions(run.inventory, [1]);
  }
  return { ...run, inventory, calderoStolen: { turn: run.turn, index: Math.max(0, index), items } };
}

function calderoDepthChoices(run) {
  const special = specialObjects(run.inventory);
  const weapons = run.inventory.flatMap((item, index) =>
    isWeapon(item) && !special.some(entry => entry.index === index) ?
      [{ category: 'weapon', index, label: 'Lanzar ' + item }] : []);
  return [
    ...(run.gold ? [{ category: 'gold', label: 'Lanzar una Corona de Oro' }] : []),
    ...(run.calderoMoons ? [{ category: 'moon', label: 'Lanzar una Luna' }] : []),
    ...special.map(({ item, index, count }) =>
      ({ category: 'special', index, label: 'Lanzar ' + (count > 1 ? 'un Petardo' : item) })),
    ...(run.backpackLost ? [] : backpackPositions(run.inventory).map(({ label, position }) => ({ category: 'backpack', index: position, label: 'Lanzar ' + label }))),
    ...weapons
  ];
}

export function calderoDepthLoss(book, run, payment) {
  if (!isCaldero(book) || run.scene !== '261' || payment == null) return run;
  const { category, index } = payment;
  if (!calderoDepthChoices(run).some(choice => choice.category === category && choice.index === index)) return run;
  switch (category) {
    case 'gold': return { ...run, gold: run.gold - 1 };
    case 'moon': return { ...run, calderoMoons: run.calderoMoons - 1 };
    case 'special': return { ...run, inventory: removeSpecialObject(run.inventory, index) };
    case 'backpack': return { ...run, inventory: loseBackpackPositions(run.inventory, [index]) };
    case 'weapon': return { ...run, inventory: run.inventory.filter((_, position) => position !== index) };
  }
  return run;
}

const calderoShots = {
  99: { targets: '70,198', edition: /7 o m[aá]s/iu, threshold: 7, bonus: bowMasteryBonus,
    label: 'Disparar al ingeniero del puente', outcomes: ['La saeta se incrusta en el blindaje', 'La saeta alcanza al ingeniero'] },
  141: { targets: '4,289,114', edition: /entre 4 y 7/iu, threshold: 4, upperThreshold: 8,
    bonus: run => knows(run, /^concentraci[oó]n$/iu) ? 4 : 0,
    label: 'Nadar hacia la superficie', outcomes: ['Te ahogas en el lago', 'Te falta el aire bajo el agua', 'Alcanzas la ribera'] },
  230: { targets: '89,297', edition: /7 o m[aá]s/iu, threshold: 7,
    bonus: run => knows(run, /^arte de cazar$/iu) ? 3 : 0,
    label: 'Saltar del carro a la calle', outcomes: ['Caes entre los cascotes', 'Ruedas y vuelves a ponerte en pie'] },
  239: { targets: '20,350', edition: /5 o m[aá]s/iu, threshold: 5,
    bonus: run => (knows(run, /^maestr[ií]a en el manejo de armas$/iu) && run.magnakaiMasteries?.includes('Daga') ? 3 : 0) +
      Number(hasMagnakaiCircle(run.disciplines, 'fuego')),
    label: 'Lanzar la Daga de Vashna', outcomes: ['La daga falla', 'La daga alcanza al Zakhan'] },
  286: { targets: '112,270', edition: /6 o m[aá]s/iu, threshold: 6,
    bonus: run => hasMagnakaiCircle(run.disciplines, 'solaris') ? 4 : 0,
    label: 'Esquivar el proyectil de la catapulta', outcomes: ['El impacto te alcanza', 'Te pones a cubierto'] },
  38: { targets: '317,138', edition: /5 o m[aá]s/iu, threshold: 5,
    bonus: run => knows(run, /^(?:adivinaci[oó]n|arte de cazar)$/iu) ? 3 : 0,
    label: 'Saltar desde la escala al reborde',
    outcomes: ['Te golpeas contra la pared antes de aferrarte', 'Aterrizas en el centro del reborde'] },
  231: { targets: '195,332,81', edition: /entre 2 y 6/iu, threshold: 2, upperThreshold: 7,
    bonus: run => knows(run, /^(?:arte de cazar|concentraci[oó]n)$/iu) ? 3 : 0,
    label: 'Intentar aferrarte a la escala', outcomes: ['Te precipitas al abismo', 'Te aferras a la escala con magulladuras', 'Vuelves a sujetar la escala'] },
  137: { targets: '182,236', edition: /4 o m[aá]s/iu, threshold: 4,
    bonus: run => (knows(run, /^arte de cazar$/iu) ? 1 : 0) + (hasMagnakaiCircle(run.disciplines, 'fuego') ? 2 : 0),
    label: 'Esquivar la red del Senado', outcomes: ['La red te derriba por la escalera', 'La red pasa sobre tu cabeza'] },
  8: { targets: '36,119,260', edition: /entre 4 y 9/iu, threshold: 4, bonus: () => 0,
    label: 'Esquivar la daga curva', outcomeChoices: ['119', '260'],
    outcomes: ['La daga te alcanza', 'Apartas el filo a tiempo'] },
  95: { targets: '125,309,238', edition: /entre 4 y 8/iu, threshold: 4, upperThreshold: 9,
    bonus: run => (knows(run, /^arte de cazar$/iu) ? 2 : 0) + (hasMagnakaiCircle(run.disciplines, 'solaris') ? 3 : 0),
    label: 'Esquivar las flechas de los guardias', outcomes: ['Las flechas te alcanzan', 'Te alcanzan al esquivar', 'Esquivas ambas flechas'] },
  215: { targets: '287,117', edition: /7 o m[aá]s/iu, threshold: 7,
    bonus: run => knows(run, /^maestr[ií]a en el manejo de armas$/iu) && run.magnakaiMasteries?.includes('Daga') ? 4 : 0,
    label: 'Resolver el lanzamiento de la daga', outcomes: ['El grito alerta a la patrulla', 'Abates al guardián antes de que dé la alarma'] },
  300: { targets: '58,137', edition: /entre 5 y 9/iu, threshold: 5,
    bonus: () => 0, reverse: true, label: 'Esperar el voto del Presidente', outcomes: ['El Senado aprueba la apertura', 'El Senado vota en tu contra'] },
  347: { targets: '36,260,119', edition: /entre 7 y 9/iu, threshold: 7, bonus: () => 0,
    label: 'Reaccionar al ataque por sorpresa', outcomeChoices: ['260', '119'],
    outcomes: ['Contraatacas al soldado', 'La hoja te hiere antes de que retrocedas'] },
  92: { targets: '293,257', edition: /entre 0 y 4/iu, bonus: () => 0, threshold: 5, reverse: true,
    label: 'Intentar escapar de la emboscada', outcomes: ['Dejáis atrás a los jinetes', 'Los lobos os alcanzan'] },
  314: { targets: '183,244,293,257', edition: /entre el 0 y 3/iu, bonus: () => 0, threshold: 4, reverse: true,
    label: 'Galopar hacia el puerto', outcomes: ['Dejáis atrás a los jinetes', 'Los lobos os alcanzan'],
    directChoices: ['183', '244'], outcomeChoices: ['293', '257'] },
  216: { targets: '9,310', edition: /maestr[ií]a en el manejo de las armas con arco, suma 3/iu,
    bonus: run => bowMasteryBonus(run) + Number(Boolean(knows(run, /^arte de cazar$/iu))), threshold: 8,
    label: 'Disparar a la serpiente aérea', outcomes: ['La flecha pasa bajo la serpiente', 'La flecha detiene a la serpiente'] },
  229: { targets: '330,107', edition: /adivinaci[oó]n, suma 3/iu,
    bonus: run => knows(run, /^adivinaci[oó]n$/iu) ? 3 : 0, threshold: 6,
    label: 'Disparar hacia la callejuela', outcomes: ['La flecha choca contra el muro', 'La flecha alcanza al Giak'] }
};

export function calderoShot(book, run) {
  if (!isCaldero(book)) return null;
  const source = book.scenes[run.scene];
  if (run.scene === '91' && source?.choices.map(({ to }) => to).join(',') === '73,246' &&
      source.text.some(line => /lanza una moneda al aire/iu.test(line))) {
    const bonus = knows(run, /^concentraci[oó]n$/iu) ? 4 : 0;
    return { kind: 'caldero-lake', buttons: [{ bonus, label: 'Soltar parte de la carga y nadar' + (bonus ? ' · +4' : '') }] };
  }
  if (run.scene === '201' && run.tableRoll == null && source?.text.some(line => /el art[ií]culo robado es el primero/iu.test(line))) {
    return { kind: 'caldero-theft', buttons: [{ bonus: 0, label: 'Comprobar qué se ha llevado el carterista' }] };
  }
  if (run.scene === '72' && source?.choices.map(({ to }) => to).join(',') === '312' &&
      source.text.some(line => /tabla de la suerte y a[ñn]ade 2/iu.test(line))) {
    return { kind: 'caldero-wound', buttons: [{ bonus: 2, label: 'Resolver la herida de la flecha · +2' }] };
  }
  if (!Object.hasOwn(calderoShots, run.scene) || run.scene === '8' && knows(run, /^arte de cazar$/iu) ||
      run.scene === '347' && anticipatesMercenary(run)) return null;
  const check = calderoShots[run.scene];
  if (source?.choices.map(({ to }) => to).join(',') !== check.targets) return null;
  if (!source.text.some(line => check.edition.test(line)) &&
      !source.choices.some(({ label }) => check.edition.test(label))) return null;
  const bonus = check.bonus(run);
  return { kind: 'caldero-shot', buttons: [{ bonus, label: check.label + (bonus ? ' · +' + bonus : '') }],
    directChoices: check.directChoices, check };
}

const knowsHexPlate = run => Boolean(run.calderoPlateNumber || run.calderoExaminedPlate);
const sommerswerd = /^(?:sommerswerd|espada del sol|espada de sommer)$/iu;
const psychicRing = /^anillo ps[ií]quico$/iu;
const vashnaDagger = /^daga de vashna$/iu;
const carriesSommerswerd = run => run.inventory.some(item => sommerswerd.test(item.trim()));

function calderoLights(run, destination) {
  const carries = pattern => run.inventory.some(item => pattern.test(item.trim()));
  const torch = run.inventory.find(item => /^antorcha$/iu.test(item.trim()));
  return [
    ...(carries(/^esfera de fuego(?: de kalte)?$/iu) ? [{ to: destination, label: 'Iluminar con la Esfera de Fuego' }] : []),
    ...(carries(/^linterna$/iu) ? [{ to: destination, label: 'Alumbrar con la Linterna' }] : []),
    ...(torch && carries(/^(?:yesca(?: y pedernal)?|yesquero|caja de yescas)$/iu) ?
      [{ to: destination, label: 'Encender una Antorcha', drop: [torch] }] : [])
  ];
}

export function calderoScene(run, scene) {
  const destinations = scene.choices.map(choice => choice.to).join(',');
  if (run.scene === '78' && destinations === '167,290') {
    return { ...scene, choices: knows(run, /^control animal$/iu) ? [{ to: '167', label: 'Calmar a tu caballo' }] :
      [{ to: '290', label: 'Intentar contener a tu caballo' }] };
  }
  if (run.scene === '175' && destinations === '281,122,61') {
    return { ...scene, choices: [hasMagnakaiCircle(run.disciplines, 'espiritu') ?
      { to: '281', label: 'Percibir la sombra con el Círculo del Espíritu' } :
      { to: '122', label: 'Observar la sombra desde la arcada' },
      { to: '61', label: 'Ignorar la sombra y seguir por la avenida' }] };
  }
  if (run.scene === '338' && destinations === '22,104,254') {
    return { ...scene, choices: [
      ...(bowReady(run) ? [{ to: '22', label: 'Disparar una flecha al vampiro' }] : []),
      { to: '104', label: 'Subir los escalones para huir' }, { to: '254', label: 'Afrontarlos en la oquedad' }
    ] };
  }
  if (run.scene === '243' && destinations === '101,64') {
    return { ...scene, choices: knows(run, /^pantalla ps[ií]quica$/iu) ?
      [{ to: '101', label: 'Protegerte con Pantalla Psíquica' }] : [{ to: '64', label: 'Soportar el ataque de la gema' }],
      text: scene.text.map(line => line.replace(/^-\.\.\. un asesino/iu, '—… un asesino')) };
  }
  if (run.scene === '11' && destinations === '56,349,171') {
    return { ...scene, choices: scene.choices.filter(choice => choice.to !== '171' || bowReady(run)) };
  }
  if (['171', '313', '349'].includes(run.scene) && destinations === '33,106,224') {
    return { ...scene, choices: [...calderoLights(run, '33'),
      ...(petardCount(run.inventory) ? [{ to: '106', label: 'Alumbrar las escaleras con un Petardo' }] : []),
      { to: '224', label: 'Bajar en la oscuridad' }] };
  }
  if (run.scene === '33' && destinations === '161,283,130') {
    return { ...scene, choices: [{ to: knowsHexPlate(run) ? '161' : '283', label: 'Examinar la placa hexagonal' },
      { to: '130', label: 'Dejar la placa y seguir' }] };
  }
  if (run.scene === '106' && destinations === '161,283') {
    return { ...scene, choices: [{ to: knowsHexPlate(run) ? '161' : '283', label: 'Examinar la placa revelada por el petardo' }] };
  }
  if (run.scene === '51' && destinations === '118,291') {
    return { ...scene, choices: knows(run, /^concentraci[oó]n$/iu) ?
      [{ to: '118', label: 'Filtrar el polvo con Concentración' }] : [{ to: '291', label: 'Atravesar la nube' }] };
  }
  if (run.scene === '224' && destinations === '133,264') {
    return { ...scene, choices: knows(run, /^(?:sentido de orientaci[oó]n|adivinaci[oó]n)$/iu) ?
      [{ to: '133', label: 'Detectar la trampa con tu Disciplina' }] : [{ to: '264', label: 'Bajar a tientas' }] };
  }
  if (run.scene === '144' && destinations === '77,313') {
    return { ...scene, choices: knows(run, /^adivinaci[oó]n$/iu) ?
      [{ to: '77', label: 'Comunicarte con los Crocaryx' }] : [{ to: '313', label: 'Acercarte al grupo' }] };
  }
  if (['130', '133'].includes(run.scene) && destinations === '237,324,46') {
    return { ...scene, choices: scene.choices.filter(choice => choice.to !== '237' ||
      run.inventory.some(item => /^espejo\b/iu.test(item.trim()))) };
  }
  if (run.scene === '237' && destinations === '184,116') {
    return { ...scene, choices: bowReady(run) && arrowsInQuiver(run.inventory) >= 2 ?
      [{ to: '184', label: 'Disparar dos flechas' }] : [{ to: '116', label: 'Hacer frente a los Crocaryx' }] };
  }
  if ((run.scene === '324' && destinations === '295,152') || (run.scene === '307' && destinations === '27,152')) {
    return { ...scene, choices: [carriesSommerswerd(run) ? { ...scene.choices[0], label: 'Detener el rayo con la Sommerswerd' } :
      { ...scene.choices[1], label: 'Afrontar el rayo' }] };
  }
  if (run.scene === '77' && destinations === '200') {
    return { ...scene, choices: [{ to: '200', label: 'Seguir a la jefa reptiloide' }] };
  }
  if (run.scene === '241' && destinations === '207' && scene.text.some(line => /cuatro botones hexagonales/iu.test(line))) {
    const code = (run.calderoPlateNumber ?? 0) + (run.calderoEquationNumber ?? 0);
    return { ...scene, choices: [{ to: code ? String(code) : '207', label: code ?
      'Probar la cerradura con los números de la ficha' : 'Escuchar lo que se acerca por la arcada' }] };
  }
  if (run.scene === '173' && destinations === '7,261,38') {
    const rope = run.inventory.find(item => /^cuerda$/iu.test(item.trim()));
    return { ...scene, choices: [
      ...(rope ? [{ to: '7', label: 'Prolongar la escala con la Cuerda', drop: [rope] }] : []),
      ...(calderoDepthChoices(run).length ? [{ to: '261', label: 'Lanzar algo para medir la caída' }] : []),
      { to: '38', label: 'Balancearte para saltar al reborde' }
    ] };
  }
  if (run.scene === '261' && destinations === '280') {
    const choices = calderoDepthChoices(run).map(({ label, ...payment }) => ({ to: '280', label, calderoDepthPayment: payment }));
    return { ...scene, choices: choices.length ? choices : [{ to: '173', label: 'Volver a decidir desde la escala' }] };
  }
  if (run.scene === '289' && destinations === '25,329') {
    return { ...scene, choices: run.inventory.some(item => sabito.test(item.trim())) ?
      [{ to: '25', label: 'Tomar una dosis de las píldoras azules' }] :
      [{ to: '329', label: 'Aligerar la carga para ascender' }] };
  }
  if (['25', '246', '346'].includes(run.scene) && destinations === '298,41') {
    return { ...scene, choices: knows(run, /^adivinaci[oó]n$/iu) ?
      [{ to: '298', label: 'Buscar al responsable con Adivinación' }] :
      [{ to: '41', label: 'Examinar lo que hay en la orilla' }] };
  }
  if (run.scene === '155' && destinations === '29,334,278') {
    return { ...scene, choices: [
      ...(knows(run, /^medicina$/iu) && run.inventory.some(item => /^redoma de p[ií]ldoras azules/iu.test(item.trim())) ?
        [{ to: '29', label: 'Identificar las píldoras con Medicina' }] : []),
      ...scene.choices.slice(1)
    ] };
  }
  if (run.scene === '14' && destinations === '345,32') {
    return { ...scene, choices: primate(run) && knows(run, /^control animal$/iu) ?
      [{ to: '345', label: 'Ordenar al Roctopus que se retire' }] :
      [{ to: '32', label: 'Hacer frente al Roctopus' }] };
  }
  if (run.scene === '18' && destinations === '143,265,123') {
    return { ...scene, choices: [
      ...(knows(run, /^adivinaci[oó]n$/iu) ? [{ to: '143', label: 'Examinar la cabaña con Adivinación' }] : []),
      { to: '265', label: 'Registrar la cabaña' }, { to: '123', label: 'Seguir hacia Tahou' }
    ] };
  }
  if (run.scene === '154' && destinations === '232,206') {
    return { ...scene, choices: run.collectedFinds?.some(id => id.startsWith('caldero:265:')) ?
      [{ to: '232', label: 'Esperar a que salga la persona escondida' }] :
      [{ to: '206', label: 'Ayudar a salir a la persona escondida' }] };
  }
  if (run.scene === '206' && destinations === '271,123') {
    return { ...scene, choices: [
      ...(!run.backpackLost && hasMeal(run.inventory) ? [{ to: '271', label: 'Ofrecer una comida al anciano' }] : []),
      { to: '123', label: 'Despedirte del anciano' }
    ], text: scene.text.map(line => line.replace(/^(\s*-Nada tienes que temer de m[ií], anciano)-\./iu, '$1.')) };
  }
  if (run.scene === '196' && destinations === '42,109') {
    return { ...scene, choices: knows(run, /^invisibilidad$/iu) ? [{ to: '42', label: 'Imitar el habla de Tahou' }] :
      [{ to: '109', label: 'Escuchar la pregunta del comandante' }] };
  }
  if ((run.scene === '193' || run.scene === '240') && destinations === '279,136,343') {
    return { ...scene, choices: scene.choices.filter(choice => choice.to !== '136' ||
      run.inventory.some(item => /^invitaci[oó]n$/iu.test(item.trim())))
      .map(choice => choice.to === '136' ? { ...choice, label: 'Mostrar la Invitación de Lortha' } : choice) };
  }
  if (run.scene === '100' && destinations === '321,196,60') {
    return { ...scene, choices: scene.choices.filter(choice => choice.to !== '321' ||
      run.inventory.some(item => /^invitaci[oó]n$/iu.test(item.trim())))
      .map(choice => choice.to === '321' ? { ...choice, label: 'Mostrar la Invitación de Lortha' } : choice) };
  }
  if (run.scene === '314' && destinations === '183,244,293,257') {
    return { ...scene, choices: [
      ...(bowReady(run) ? [{ to: '183', label: 'Abrir paso con una flecha' }] : []),
      { to: '244', label: 'Enfrentarte a los jinetes con un arma de mano' }, ...scene.choices.slice(2)
    ] };
  }
  if (run.scene === '76') {
    return { ...scene, text: scene.text.map(line => line.replace(/^Los ancianos magos me previnieron/iu, '-Los ancianos magos me previnieron')) };
  }
  if (run.scene === '208') {
    return { ...scene, text: scene.text.map(line => line.replace(/Solitario- dice/iu, 'Solitario -dice')) };
  }
  if (run.scene === '259') {
    return { ...scene, text: scene.text.map(line => line.replace(/soldado-dice/iu, 'soldado -dice')) };
  }
  if (run.scene === '8' && destinations === '36,119,260') {
    return { ...scene, choices: knows(run, /^arte de cazar$/iu) ? [{ to: '36', label: 'Anticipar el ataque con Arte de Cazar' }] :
      scene.choices.slice(1) };
  }
  if (run.scene === '248' && destinations === '84,3,215') {
    return { ...scene, choices: [
      ...((run.disciplines?.length ?? 0) >= 6 && knows(run, /^acometida ps[ií]quica$/iu) ?
        [{ to: '84', label: 'Abatir al guardia con Acometida Psíquica' }] : []),
      { to: '3', label: 'Enfrentar al guardia con la espada' },
      { to: '215', label: 'Arrojar la daga al guardia' }
    ] };
  }
  if (run.scene === '197' && destinations === '14,327' || run.scene === '282' && destinations === '219,341') {
    const [lit, dark] = scene.choices;
    const lights = calderoLights(run, lit.to);
    return { ...scene, choices: lights.length ? lights : [{ to: dark.to, label: 'Avanzar a oscuras' }] };
  }
  if (run.scene === '347' && destinations === '36,260,119') {
    return { ...scene, choices: anticipatesMercenary(run) ? [{ to: '36', label: 'Anticipar el ataque' }] : scene.choices.slice(1) };
  }
  if (run.scene === '189' && destinations === '253,319,278,284') {
    return { ...scene, choices: scene.choices.filter(choice => choice.to !== '319' || run.gold >= 2) };
  }
  if (run.scene === '253' && destinations === '19,68,278') {
    return { ...scene, choices: [
      ...((run.calderoMoons ?? 0) >= 10 ? [{ to: '19', label: 'Entregar diez Lunas' }] : []),
      { to: '68', label: 'Entrar a los cuarteles sin que te vean' },
      { to: '278', label: 'Regresar por la Vereda de la Puerta Oriental' }
    ] };
  }
  if (run.scene === '312') {
    return { ...scene, text: scene.text.filter(line => !/^coloca una [«“]x[»”]/iu.test(line)) };
  }
  if (run.scene === '187' && destinations === '140,74') {
    return { ...scene, choices: principalHunter(run) ? [{ to: '140', label: 'Examinar el horizonte con Arte de Cazar' }] :
      [{ to: '74', label: 'Pedir a Banedon que examine el horizonte' }] };
  }
  if (run.scene === '156' && destinations === '69,240') {
    return { ...scene, choices: principalHunter(run) ? [{ to: '69', label: 'Examinar la nube de polvo' }] :
      [{ to: '240', label: 'Esperar a los jinetes' }] };
  }
  if (run.scene === '40' && destinations === '199,103,111' || run.scene === '111' && destinations === '262,45,63') {
    const [warning, ...others] = scene.choices;
    return { ...scene, choices: detectHostility(run) ? [{ ...warning, label: 'Examinar el peligro con Adivinación' }, ...others] : others };
  }
  if (run.scene === '222' && destinations === '15,296') {
    return { ...scene, choices: [
      ...(knows(run, /^control animal$/iu) ? [{ to: '15', label: 'Calmar al caballo con Control Animal' }] : []),
      { to: '296', label: 'Seguir sin usar Control Animal' }
    ] };
  }
  if ((run.scene === '120' && destinations === '12,285,63') || (run.scene === '12' && destinations === '229,57') ||
      (run.scene === '15' && destinations === '216,325,348')) {
    const [shot, ...others] = scene.choices;
    return { ...scene, choices: [...(bowReady(run) ? [{ ...shot, label: 'Preparar una flecha' }] : []), ...others] };
  }
  if (run.scene === '179' && destinations === '99,249') {
    return { ...scene, choices: [
      ...(bowReady(run) ? [{ to: '99', label: 'Apuntar al ingeniero con el arco' }] : []),
      { to: '249', label: 'Defender las almenas' }
    ] };
  }
  if (run.scene === '342' && destinations === '159,59') {
    const principal = (run.disciplines?.length ?? 0) >= 6 && knows(run, /^concentraci[oó]n$/iu);
    return { ...scene, choices: principal ? [{ to: '159', label: 'Subir con Concentración' }] :
      [{ to: '59', label: 'Subir por la escalera' }] };
  }
  if (run.scene === '108' && destinations === '272,230,340') {
    return { ...scene, choices: knows(run, /^adivinaci[oó]n$/iu) ?
      [{ to: '272', label: 'Atender la premonición' }] : scene.choices.slice(1) };
  }
  if ((run.scene === '207' && destinations === '336,67') || (run.scene === '258' && destinations === '48,210')) {
    const useSword = carriesSommerswerd(run);
    const { to } = scene.choices[useSword ? 0 : 1];
    return { ...scene, choices: [{ to, label: useSword ? 'Alzar la Sommerswerd' :
      run.scene === '207' ? 'Buscar cómo repeler a la criatura' : 'Intentar esquivar el rayo' }] };
  }
  if (run.scene === '67' && destinations === '16,214,277') {
    const choices = [
      ...(petardCount(run.inventory) ? [{ to: '16', label: 'Lanzar un petardo' }] : []),
      ...(run.inventory.some(item => psychicRing.test(item.trim())) ? [{ to: '214', label: 'Usar el Anillo Psíquico' }] : [])
    ];
    return { ...scene, choices: choices.length ? choices : [{ to: '277', label: 'Combatir al Zadragon' }] };
  }
  if (run.scene === '210' && destinations === '188,79,20') {
    const choices = [
      ...(run.inventory.some(item => psychicRing.test(item.trim())) ? [{ to: '188', label: 'Usar el Anillo Psíquico' }] : []),
      ...(run.inventory.some(item => vashnaDagger.test(item.trim())) ? [{ to: '79', label: 'Desenvainar la Daga de Vashna' }] : [])
    ];
    return { ...scene, choices: choices.length ? choices : [{ to: '20', label: 'Hacer frente a la Esfera de la Muerte' }] };
  }
  if (run.scene === '79' && destinations === '239,10' && !run.inventory.some(item => vashnaDagger.test(item.trim()))) {
    return { ...scene, choices: scene.choices.slice(1) };
  }
  if (run.scene === '145' && destinations === '34,132') {
    return { ...scene, choices: run.gold >= 3 ? [{ to: '34', label: 'Pagar la habitación · 3 coronas' }] :
      [{ to: '132', label: 'Explicar que no te alcanza el dinero' }] };
  }
  if (run.scene === '163' && scene.choices.map(choice => choice.to).join(',') === '28,235' &&
      scene.text.some(line => /resta de tu carta de acci[oó]n las coronas/iu.test(line))) {
    return { ...scene, text: ['Decide cuántas coronas quieres entregar a los aldeanos.'], donation: { threshold: 3 } };
  }
  if (run.scene === '339' && destinations === '115,268,88') {
    const wager = calderoWagerOptions(run);
    return wager.special.length || wager.backpack.length >= 3 ? scene :
      { ...scene, choices: scene.choices.filter(choice => choice.to !== '115') };
  }
  if (run.scene === '331' && run.gold === 0 && scene.choices.some(choice => choice.to === '163')) {
    return { ...scene, choices: scene.choices.filter(choice => choice.to !== '163') };
  }
  if (run.scene === '209') return { ...scene, text: scene.text.filter(line => !invitation.test(line)) };
  if (run.scene === '235') {
    return { ...scene, text: scene.text.map(line => line.replace(/\s*B[oó]rralos de tu carta de acci[oó]n antes de proseguir viaje a Tahou\./iu, '')) };
  }
  return scene;
}

const siegeEntryLosses = { 16: 2, 48: 5, 59: 2, 89: 4, 93: 2, 191: 6, 203: 3, 210: 5, 297: 1 };

export function applyCalderoEntry(book, run) {
  const entryLoss = siegeEntryLosses[run.scene];
  if (entryLoss && book.scenes[run.scene]?.text.some(line =>
      new RegExp('(?:pierdes|te priva de) ' + entryLoss + ' puntos? de\\s*resistencia', 'iu').test(line))) {
    return { ...run, endurance: Math.max(0, run.endurance - entryLoss),
      inventory: run.scene === '16' && run.last?.from === '67' ? spendPetard(run.inventory) : run.inventory };
  }
  if (['70', '198'].includes(run.scene) && run.last?.from === '99') return spendArrow(run);
  if (run.scene === '239' && run.last?.from === '79') {
    const index = run.inventory.findIndex(item => vashnaDagger.test(item.trim()));
    if (index >= 0) return { ...run, inventory: removeSpecialObject(run.inventory, index) };
  }
  if (run.khmarWager && ['50', '302'].includes(run.scene) && run.last?.from === '204') {
    const { khmarWager: wager, ...resolved } = run;
    if (run.scene === '302') return resolved;
    const unchanged = run.inventory.length === wager.reduced.length &&
      run.inventory.every((item, index) => item === wager.reduced[index]);
    if (unchanged) return { ...resolved, inventory: wager.previous };
    if (wager.arrows == null) return { ...resolved, inventory: [...run.inventory, ...wager.lost] };
    const hasQuiver = run.inventory.some(item => /^carcaj$/iu.test(item.trim()));
    const inventory = addQuiverArrows([...run.inventory, ...wager.lost, ...(hasQuiver ? [] : ['0 Flechas'])], wager.arrows);
    return { ...resolved, inventory };
  }
  const passageDamage = (run.scene === '182' && run.last?.from === '137') ? 3 :
    (run.scene === '309' && run.last?.from === '95') ? 8 : 0;
  if (passageDamage && book.scenes[run.scene]?.text.some(line => line.includes('pierdes ' + passageDamage + ' puntos de RESISTENCIA'))) {
    return { ...run, endurance: Math.max(0, run.endurance - passageDamage) };
  }
  if (run.scene === '119' && ['8', '347'].includes(run.last?.from) && book.scenes['119']?.text.some(line =>
      /pierdes 3 puntos de resistencia/iu.test(line))) {
    return { ...run, endurance: Math.max(0, run.endurance - 3) };
  }
  if (run.scene === '271' && run.last?.from === '206') {
    const meal = run.inventory.findIndex(item => mealCount(item) > 0);
    return { ...run, inventory: run.inventory.map((item, index) => index === meal ? removeMealUnits(item, 1) : item).filter(Boolean) };
  }
  if (run.scene === '43' && run.last?.from === '147' &&
      book.scenes['43']?.text.some(line => /grabado el n[uú]mero.{0,4}6/iu.test(line))) {
    return { ...run, calderoPlateNumber: 6 };
  }
  if (run.scene === '22' && run.last?.from === '338') return spendArrow(run);
  if (run.scene === '106' && ['171', '313', '349'].includes(run.last?.from)) {
    return { ...run, inventory: spendPetard(run.inventory) };
  }
  if (run.scene === '171' && run.last?.from === '11') return spendArrow(run);
  if (run.scene === '184' && run.last?.from === '237') return spendArrow(spendArrow(run));
  if (run.scene === '161' && ['33', '106'].includes(run.last?.from)) return { ...run, calderoEquationNumber: 320 };
  if (run.scene === '283' && ['33', '106'].includes(run.last?.from)) {
    return { ...run, calderoExaminedPlate: true, endurance: Math.max(0, run.endurance - 4) };
  }
  if (run.scene === '264' && run.last?.from === '224') return { ...run, endurance: Math.max(0, run.endurance - 3) };
  if (run.scene === '291' && run.last?.from === '51' &&
      !(knows(run, /^medicina$/iu) && (run.disciplines?.length ?? 0) >= 5)) {
    return { ...run, endurance: Math.max(0, run.endurance - 8) };
  }
  if (run.scene === '317' && run.last?.from === '38') return { ...run, endurance: Math.max(0, run.endurance - 4) };
  if (run.scene === '332' && run.last?.from === '231') return { ...run, endurance: Math.max(0, run.endurance - 2) };
  if (run.scene === '64' && run.last?.from === '243') return { ...run, endurance: Math.max(0, run.endurance - 5) };
  if (run.scene === '61' && ['175', '281'].includes(run.last?.from) &&
      !((run.disciplines?.length ?? 0) >= 5 && knows(run, /^pantalla ps[ií]quica$/iu))) {
    return { ...run, endurance: Math.max(0, run.endurance - 3) };
  }
  if (run.scene === '346' && run.last?.from === '329') return dropCalderoPack(run);
  if (run.scene === '29' && run.last?.from === '155') {
    return { ...run, inventory: run.inventory.map(item => {
      const vial = sabito.exec(item.trim());
      return vial && /^redoma/iu.test(vial[1]) ? 'Sabito · ' + (vial[2] ?? '2') + ' dosis' : item;
    }) };
  }
  if (run.scene === '25' && run.last?.from === '289') {
    const index = run.inventory.findIndex(item => sabito.test(item.trim()));
    const vial = index >= 0 ? sabito.exec(run.inventory[index].trim()) : null;
    if (vial) {
      const remaining = Number(vial[2] ?? 2) - 1;
      return { ...run, inventory: run.inventory.flatMap((item, position) => position !== index ? [item] :
        remaining ? [vial[1] + ' · ' + remaining + ' dosis'] : []) };
    }
  }
  if (run.scene === '273' && book.scenes['273']?.text.some(line => /borra el segundo objeto especial/iu.test(line))) {
    return applyCalderoTheft(run);
  }
  if (run.scene === '155' && run.calderoStolen &&
      book.scenes['155']?.text.some(line => /recobras lo que te rob[oó]/iu.test(line))) {
    const inventory = [...run.inventory];
    inventory.splice(run.calderoStolen.index, 0, ...run.calderoStolen.items);
    return { ...run, inventory, calderoStolen: null };
  }
  if (run.scene === '259' && !run.collectedFinds?.includes('caldero:259:equipo') &&
      book.scenes['259']?.text.some(line => /te quedas con los otros tres objetos/iu.test(line))) {
    return { ...run, inventory: [...run.inventory, 'Espada', 'Daga', 'Llave de Hierro'],
      collectedFinds: [...(run.collectedFinds ?? []), 'caldero:259:equipo'] };
  }
  if (run.scene === '215' && run.last?.from === '248') {
    const dagger = run.inventory.findIndex(item => /^daga$/iu.test(item.trim()));
    if (dagger >= 0) return { ...run, inventory: run.inventory.filter((_, index) => index !== dagger) };
  }
  if (run.scene === '183' && run.last?.from === '314') return spendArrow(run);
  if (['113', '321'].includes(run.scene) && book.scenes[run.scene]?.text.some(line =>
      /(?:guarda|guardas) tu recibo/iu.test(line)) && !run.inventory.some(item => /^recibo$/iu.test(item.trim()))) {
    return { ...run, inventory: [...run.inventory, 'Recibo'] };
  }
  const text = book.scenes[run.scene]?.text ?? [];
  const weapon = item => isWeapon(item) || sommerswerd.test(item.trim());
  if (run.scene === '350' && run.endurance > 0 && run.calderoSeized?.length &&
      text.some(line => /^has triunfado en tu b[uú]squeda/iu.test(line))) {
    return { ...run, inventory: [...run.inventory, ...run.calderoSeized.filter(weapon)],
      calderoSeized: run.calderoSeized.filter(item => !weapon(item)) };
  }
  const fullSeizure = run.scene === '312' && text.some(line => /te despojan de todas tus armas/iu.test(line)) ||
    ['170', '174'].includes(run.scene) && text.some(line => /objetos especiales, art[ií]culos de la mochila y armas/iu.test(line));
  const disarmed = run.scene === '267' && text.some(line => /ordena a sus hombres que te rodeen y desarmen/iu.test(line));
  if (fullSeizure || disarmed) {
    const seized = fullSeizure ? run.inventory : run.inventory.filter(weapon);
    if (!seized.length) return run;
    return { ...run, inventory: fullSeizure ? [] : run.inventory.filter(item => !weapon(item)),
      calderoSeized: [...(run.calderoSeized ?? []), ...seized] };
  }
  if (run.calderoSeized?.length && run.scene === '54' && text.some(line => /te devuelven todo tu equipo/iu.test(line))) {
    return { ...run, inventory: [...run.inventory, ...run.calderoSeized], calderoSeized: [] };
  }
  if (run.calderoSeized?.length && run.scene === '177' &&
      text.some(line => /descubres todos tus objetos especiales y de la mochila pero no encuentras tus armas/iu.test(line))) {
    return { ...run, inventory: [...run.inventory, ...run.calderoSeized.filter(item => !weapon(item))],
      calderoSeized: run.calderoSeized.filter(weapon) };
  }
  if (run.scene === '19' && run.last?.from === '253') return { ...run, calderoMoons: Math.max(0, (run.calderoMoons ?? 0) - 10) };
  if (run.scene === '319' && run.last?.from === '189') return { ...run, gold: Math.max(0, run.gold - 2) };
  if (run.scene === '34' && run.last?.from === '145') return { ...run, gold: Math.max(0, run.gold - 3) };
  if (run.scene === '111' && book.scenes[run.scene]?.text.some(line => /pierdes 3 puntos de resistencia/iu.test(line))) {
    return { ...run, endurance: Math.max(0, run.endurance - 3) };
  }
  if (run.scene === '12' && run.last?.from === '120' || run.scene === '229' && run.last?.from === '12' ||
      run.scene === '216' && run.last?.from === '15') return spendArrow(run);
  if (run.initialEndurance != null && calderoRestoresEndurance(book, run.scene)) {
    return { ...run, endurance: run.initialEndurance, combatLoss: 0 };
  }
  if (run.scene === '209' && calderoInvitation(book, run)?.length === 0) return acceptCalderoInvitation(book, run);
  if (run.scene === '235' && book.scenes['235']?.text.some(line => /art[ií]culos que figuraban en tercer y cuarto lugar/iu.test(line))) {
    return { ...run, inventory: loseBackpackPositions(run.inventory, [3, 4]) };
  }
  return run;
}
