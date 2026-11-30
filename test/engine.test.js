import { castilloWeaponChoices, leaveCastilloWeapon } from '../src/castillo-labyrinth.js';
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { demo } from './fixtures/branching-book.mjs';
import { answerPuzzle, jumpToSection, readerPuzzle } from '../src/navigation.js';
import { advance, applyCombatRound, cueKey, newRun, validateBook, validRun } from '../src/engine.js';
import { atmosphere } from '../src/atmosphere.js';
import { tableRule, rollTable } from '../src/table-roll.js';
import { sceneComposition, sceneCues, sceneEffect, scenePresentation } from '../src/scene-effects.js';
import { readingContent, visibleReadingParts } from '../src/conversation.js';
import { continuingMagnakaiSheet, magnakaiCarryItems } from '../src/character-setup.js';
import { availableFinds, brokenWeaponOptions, collectFind, desiertoLossOptions, discardBrokenWeapon, discardDesiertoItem, discardQuarlenItem, discardTorgarFallObject, drinkHealingPotion, quarlenLossOptions, torgarFallOptions, useJunglaRemedy } from '../src/scene-finds.js';
import { consumeLaumwort, consumeRestorativeMeal, eatYanisMeal, mealOptions, takeMeal } from '../src/scene-meals.js';
import { advanceDialogue, applySceneEntry, receivedCrystalStar, reconcileDesiertoSunSword, resolveSceneTrial, sceneForRun, sceneTrial, trialOutcome } from '../src/scene-rules.js';
import { combatDestination, combatEncounter, combatEscapeDestinations, combatStatus, drinkCombatLaumspur, finishCombatAdgana, prepareCombatAdgana, prepareCombatAlether, resolveBookCombat, torchLit } from '../src/book-combat.js';
import { acceptJunglaLodestone } from '../src/jungla-rules.js';
import { spinWheel } from '../src/scene-wheel.js';
import { playPortholes, portholesOffer } from '../src/scene-portholes.js';
import { aletherFruitCount, backpackSlots, loseBackpackPositions, selectBackpackPositions, specialObjects } from '../src/magnakai-inventory.js';
import { inventoryChanges } from '../src/reader-inventory.js';
import { readerChoices } from '../src/reader-choices.js';
import { tekaroCryptKey, visitedInvasionRoadCabin } from '../src/varetta-observatory.js';
import { resolveScriptedRoll, scriptedChance } from '../src/scene-chance.js';
import { desiertoArmPenalty, desiertoOedeOptions, useDesiertoOede } from '../src/desierto-wound.js';
import { acceptCalderoInvitation, calderoInvitation } from '../src/caldero-rules.js';

test('la Zejar-dulaga ocupa una plaza del carcaj y se gasta al dispararla', () => {
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    187: { text: ['La vara es una Zejar-dulaga, una flecha venenosa.'], choices: [] },
    176: { text: [], choices: [
      { to: '208', label: 'Si tienes la Sommerswerd' }, { to: '230', label: 'Atacar con Helshezag' },
      { to: '238', label: 'Usar un Arco y una Flecha Zejar-dulaga' }, { to: '340', label: 'Empuñar un arma de mano' }
    ] },
    238: { text: [], choices: [] }
  } };
  const run = { scene: '187', turn: 5, endurance: 30, initialEndurance: 30, combatSkill: 18,
    gold: 0, inventory: ['Arco', 'Carcaj', '6 Flechas'], disciplines: [] };
  const prepared = collectFind(book, run, 'senores:187:zejar');
  assert.deepEqual(prepared.inventory, ['Arco', 'Carcaj', '5 Flechas', 'Flecha Zejar-dulaga']);
  assert.equal(availableFinds(book, { ...run, inventory: ['Arco'] }).length, 0);
  const atGate = { ...prepared, scene: '176', turn: 6 };
  assert.deepEqual(sceneForRun(book, atGate).choices.map(choice => choice.to), ['238', '340']);
  const fired = advance(book, atGate, 0);
  assert.equal(fired.scene, '238');
  assert.deepEqual(fired.inventory, ['Arco', 'Carcaj', '5 Flechas']);
});

test('las dos hojas de Helgedad aplican el bono con el arma empuñada', () => {
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    88: { text: ['Señor de la Oscuridad Gnaag: DESTREZA EN EL COMBATE 50 RESISTENCIA 70'],
      choices: [{ to: '350', label: 'Si ganas el combate' }] },
    133: { text: ['Señor de la Oscuridad Kraagenskûl (sin Helshezag): DESTREZA EN EL COMBATE 35 RESISTENCIA 38'],
      choices: [{ to: '240', label: 'Si ganas el combate' }] }
  } };
  const run = { scene: '88', turn: 3, endurance: 30, initialEndurance: 30, combatSkill: 42,
    gold: 0, inventory: ['Daga de Vashna', 'Helshezag', 'Sommerswerd'], disciplines: ['Ataque Psíquico'] };
  const dagger = combatEncounter(book, run);
  assert.equal(dagger.activeWeapon, 'Daga de Vashna');
  assert.deepEqual(dagger.weapons, ['Daga de Vashna', 'Helshezag']);
  const chosen = collectFind(book, run, 'combate:usar:Helshezag');
  const sword = combatEncounter(book, chosen);
  assert.equal(sword.activeWeapon, 'Helshezag');
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [1, 0]));
  const resolve = (current, encounter) => resolveBookCombat(current, encounter, table, { random: () => .4 });
  assert.equal(combatStatus(resolve(run, dagger), dagger).last.difference, 4);
  const first = resolve(chosen, sword);
  assert.equal(combatStatus(first, sword).last.difference, 4);
  assert.equal(first.endurance, 30);
  assert.equal(resolve(first, sword).endurance, 29);
  const borrowed = { ...run, scene: '133', combatSkill: 38, disciplines: [], inventory: ['Sommerswerd'] };
  const temporary = combatEncounter(book, borrowed);
  const result = resolve(borrowed, temporary);
  assert.equal(combatStatus(result, temporary).last.difference, 10);
  assert.deepEqual(result.inventory, borrowed.inventory);
});

test('Helshezag es opcional en Helgedad y cobra Resistencia desde el segundo asalto', () => {
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    240: { text: ['Si deseas quedarte con Helshezag, anótala como Objeto Especial.'], choices: [] },
    342: { text: ['Xaghash: DESTREZA EN EL COMBATE 32 RESISTENCIA 42'],
      choices: [{ to: '208', label: 'Desenvainar la Sommerswerd' }, { to: '106', label: 'Si ganas el combate' }] }
  } };
  const state = { scene: '240', turn: 3, endurance: 30, initialEndurance: 30, combatSkill: 32,
    gold: 0, inventory: ['Espada', 'Sommerswerd'], disciplines: [] };
  const sword = collectFind(book, state, 'senores:240:helshezag');
  assert.ok(specialObjects(sword.inventory).some(({ item }) => item === 'Helshezag'));
  assert.equal(collectFind(book, sword, 'senores:240:helshezag'), sword);
  const run = { ...sword, scene: '342', turn: 4 };
  const ordinary = combatEncounter(book, run);
  assert.equal(ordinary.activeWeapon, 'Espada');
  assert.equal(ordinary.freeEscape, '208');
  const ready = collectFind(book, run, 'combate:usar:Helshezag');
  const armed = combatEncounter(book, ready);
  assert.equal(armed.activeWeapon, 'Helshezag');
  assert.ok(!armed.weapons.includes('Sommerswerd'));
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [1, 0]));
  const resolve = (current, encounter) => resolveBookCombat(current, encounter, table, { random: () => .4 });
  assert.equal(combatStatus(resolve(run, ordinary), ordinary).last.difference, 0);
  const first = resolve(ready, armed);
  assert.equal(combatStatus(first, armed).last.difference, 5);
  assert.equal(first.endurance, 30);
  assert.equal(resolve(first, armed).endurance, 29);
});

test('Curación reconoce la morada antes de elegir en Barrakeesh', () => {
  const book = { id: 'ls-5', mode: 'manual', scenes: { 113: { choices: [
    { to: '53', label: 'Si posees la disciplina de Curación' },
    { to: '157', label: 'Entrar en la morada' },
    { to: '188', label: 'Entrar en la taberna' }
  ] } } };
  const choices = disciplines => sceneForRun(book, { scene: '113', disciplines }).choices.map(({ to }) => to);
  assert.deepEqual(choices(['Curación']), ['53']);
  assert.deepEqual(choices([]), ['157', '188']);
});

test('Sexto sentido precede a la invitación en las dos llegadas a Ikaresh', () => {
  const choices = [
    { to: '365', label: 'Si posees Sexto sentido' },
    { to: '225', label: 'Aceptar' },
    { to: '272', label: 'Seguir el camino' }
  ];
  const book = { id: 'ls-5', mode: 'manual', scenes: { 241: { choices }, 337: { choices } } };
  for (const scene of ['241', '337']) {
    const options = disciplines => sceneForRun(book, { scene, disciplines }).choices.map(({ to }) => to);
    assert.deepEqual(options([]), ['225', '272']);
    assert.deepEqual(options(['Sexto sentido']), ['365']);
  }
});

test('La jala exige una corona y recupera un punto de resistencia una vez', () => {
  const book = { id: 'ls-5', mode: 'manual', start: '362', scenes: {
    362: { text: ['Cada copa cuesta 1 corona.'], choices: [
      { to: '237', label: 'Si quieres encargar una copa de la deliciosa bebida' },
      { to: '388', label: 'Abandonar la casa de comidas' }
    ] },
    237: { text: ['Suma 1 punto de resistencia.'], choices: [{ to: '376', label: 'Continuar' }] },
    388: { text: [], choices: [] },
    376: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), scene: '362', gold: 1, endurance: 17, initialEndurance: 21 };
  const paid = advance(book, run, 0);
  assert.deepEqual([paid.scene, paid.gold, paid.endurance], ['237', 0, 18]);
  assert.deepEqual([advance(book, paid, 0).gold, applySceneEntry(book, paid).endurance], [0, 18]);
  const declined = advance(book, run, 1);
  assert.deepEqual([declined.scene, declined.gold, declined.endurance], ['388', 1, 17]);
  const poor = { ...run, gold: 0 };
  assert.deepEqual(sceneForRun(book, poor).choices.map(({ to }) => to), ['388']);
  assert.equal(advance(book, poor, 0).scene, '388');
});

test('Rastreo identifica la casa antes de llamar a la puerta en el Desierto', () => {
  const book = { id: 'ls-5', mode: 'manual', scenes: { 386: { choices: [
    { to: '292', label: 'Con la disciplina de Rastreo' },
    { to: '206', label: 'Llamar a la puerta' },
    { to: '346', label: 'Seguir por la calle' }
  ] } } };
  const run = { scene: '386', disciplines: [] };
  const targets = state => sceneForRun(book, state).choices.map(choice => choice.to);
  assert.deepEqual(targets(run), ['206', '346']);
  assert.deepEqual(targets({ ...run, disciplines: ['Rastreo'] }), ['292']);
});

test('Sexto sentido conduce a la advertencia antes de decidir sobre la gema', () => {
  const book = { id: 'ls-5', mode: 'manual', scenes: { 335: { choices: [
    { to: '204', label: 'Si posees Sexto sentido' },
    { to: '268', label: 'Recoger la piedra' },
    { to: '390', label: 'Atacar' }
  ] } } };
  const run = { scene: '335', disciplines: [] };
  const targets = state => sceneForRun(book, state).choices.map(choice => choice.to);
  assert.deepEqual(targets(run), ['268', '390']);
  assert.deepEqual(targets({ ...run, disciplines: ['Sexto sentido'] }), ['204']);
});

test('La espada desplazada en la cripta solo vuelve por recuperación o victoria', () => {
  const book = { id: 'ls-5', mode: 'manual', scenes: {
    278: { text: ['Agarras su empuñadura.'] },
    311: { text: ['El impacto te arranca de la mano la Sommerswerd.'] },
    400: { text: ['La Piedra de la Ciencia'] }
  } };
  const run = { scene: '311', endurance: 16, inventory: ['Espada del Sol', 'Maza enjoyada'] };
  const displaced = reconcileDesiertoSunSword(book, run);
  assert.deepEqual(displaced.inventory, ['Maza enjoyada']);
  assert.equal(displaced.desiertoLostSunSword, 'Espada del Sol');
  assert.equal(reconcileDesiertoSunSword(book, displaced), displaced);
  for (const scene of ['278', '400']) {
    const recovered = reconcileDesiertoSunSword(book, { ...displaced, scene });
    assert.deepEqual(recovered.inventory, ['Maza enjoyada', 'Espada del Sol']);
    assert.equal(recovered.desiertoLostSunSword, undefined);
    assert.equal(recovered.endurance, run.endurance);
  }
  const defeated = { ...displaced, scene: '400', endurance: 0 };
  assert.equal(reconcileDesiertoSunSword(book, defeated), defeated);
});

test('Serocca entrega el mapa y el sello respetando el cupo, y el descanso restaura la Resistencia', () => {
  const book = { id: 'ls-11', mode: 'manual', scenes: {
    233: { text: ['Extrae un Mapa que pone en tu mano.'], choices: [{ to: '238', label: 'Seguir' }] },
    238: { text: [], choices: [{ to: '210', label: 'Recobras el nivel de Resistencia que tuviste al empezar, antes de pasar al 210.' }] },
    210: { text: ['Te entrega un Sello de Obsidiana.'], choices: [{ to: '211', label: 'Seguir' }] },
    211: { text: [], choices: [] },
    258: { text: [], choices: [{ to: '74', label: 'Si posees Medicina' }, { to: '143', label: 'Si no posees esa destreza' }] }
  } };
  const base = { ...newRun(book), phase: 'story', scene: '233', endurance: 12, initialEndurance: 20,
    combatLoss: 5, inventory: ['Lanza', 'Lanza'] };
  const rest = advance(book, base, 0);
  assert.deepEqual(rest.inventory, ['Lanza', 'Lanza', 'Mapa de Serocca']);
  assert.equal(rest.endurance, 20);
  assert.equal(rest.combatLoss, 0);
  const setOut = advance(book, advance(book, rest, 0), 0);
  assert.deepEqual(setOut.inventory, [...rest.inventory, 'Sello de Obsidiana']);
  assert.equal(specialObjects(setOut.inventory).length, 2);
  const full = { ...base, scene: '210', inventory: ['10 Petardos', 'Escudo', 'Mapa de Serocca'] };
  assert.equal(advance(book, full, 0), full);
  const exchange = availableFinds(book, full).find(option => option.tradeSpecial === 1);
  const equipped = collectFind(book, full, exchange.id);
  assert.deepEqual(equipped.inventory, ['10 Petardos', 'Mapa de Serocca', 'Sello de Obsidiana']);
  assert.deepEqual(advance(book, equipped, 0).inventory, equipped.inventory);
  const village = { ...base, scene: '258' };
  assert.equal(sceneForRun(book, village).choices[0].to, '143');
  assert.equal(sceneForRun(book, { ...village, disciplines: ['Medicina'] }).choices[0].to, '74');
});

test('La salida hacia el puente conserva el talismán opcional y exige comer de la mochila', () => {
  const onwards = [{ to: '117', label: 'Seguir' }];
  const book = { id: 'ls-11', mode: 'manual', scenes: {
    18: { text: ['Si deseas conservar este Talismán Ookor.'], choices: onwards },
    74: { text: ['Ahora has de consumir una Comida o perder 3 puntos de Resistencia.'], choices: onwards },
    143: { text: ['Ahora tienes que consumir una Comida o perder 3 puntos de Resistencia.'], choices: onwards },
    117: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), phase: 'story', scene: '18', endurance: 12,
    disciplines: ['Arte de Cazar'], inventory: [] };
  const talisman = collectFind(book, run, 'tiempo:18:talisman');
  assert.deepEqual(specialObjects(talisman.inventory).map(({ item }) => item), ['Talismán Ookor']);
  assert.deepEqual(advance(book, talisman, 0).inventory, talisman.inventory);
  assert.deepEqual(advance(book, run, 0).inventory, []);
  for (const scene of ['74', '143']) {
    const hungry = { ...run, scene };
    assert.deepEqual(mealOptions(book, hungry).map(({ id }) => id), ['skip']);
    const skipped = takeMeal(book, hungry, 'skip');
    assert.equal(skipped.endurance, 9);
    assert.equal(takeMeal(book, skipped, 'skip'), skipped);
    const supplied = { ...hungry, inventory: ['Comida'] };
    const fed = takeMeal(book, supplied, 'ration');
    assert.equal(fed.endurance, 12);
    assert.deepEqual(fed.inventory, []);
    assert.equal(advance(book, fed, 0).scene, '117');
  }
});

test('El puente distingue el rango de Principal para Cazar y de Tutor para Orientación', () => {
  const book = { id: 'ls-11', mode: 'manual', scenes: {
    117: { text: [], choices: [
      { to: '48', label: 'Si posees Arte de Cazar y has alcanzado el rango de Principal' },
      { to: '321', label: 'Si no tienes esa destreza' }
    ] },
    48: { text: [], choices: [
      { to: '69', label: 'Si posees Sentido de Orientación y has alcanzado el rango de Tutor' },
      { to: '196', label: 'Si no posees esa destreza' }
    ] }
  } };
  const core = ['Medicina', 'Adivinación', 'Concentración', 'Control Animal'];
  const destinations = (scene, disciplines) =>
    sceneForRun(book, { ...newRun(book), scene, disciplines }).choices.map(choice => choice.to);
  assert.deepEqual(destinations('117', [...core, 'Arte de Cazar']), ['321']);
  assert.deepEqual(destinations('117', [...core, 'Arte de Cazar', 'Invisibilidad']), ['48']);
  assert.deepEqual(destinations('117', [...core, 'Invisibilidad', 'Sentido de Orientación']), ['321']);
  assert.deepEqual(destinations('48', [...core.slice(1), 'Sentido de Orientación']), ['196']);
  assert.deepEqual(destinations('48', [...core, 'Sentido de Orientación']), ['69']);
  assert.deepEqual(destinations('48', [...core, 'Arte de Cazar']), ['196']);
});

test('La carrera del puente aplica Control Animal, Solaris y las dos caídas de la edición', () => {
  const passage = (targets = [], text = []) => ({ text, choices: targets.map((to, index) => ({
    to, label: index === 0 && to === '85' ? 'Si posees Control Animal' : 'Continuar'
  })) });
  const book = { id: 'ls-11', mode: 'manual', scenes: {
    33: passage(['85', '299', '243']), 137: passage(['85', '332', '243']), 266: passage(['85', '243', '332']),
    243: passage(['57', '110'], ['Si has completado el Círculo de la Ciencia de Solaris, suma 3.']),
    299: passage(['165'], ['Si posees Arte de Cazar, resta 2.']),
    332: passage(['165'], ['Si posees Arte de Cazar, resta 2.']),
    57: passage([], ['Tu vida y tu búsqueda acaban de un modo trágico aquí, en Vhozada.']),
    85: passage(), 110: passage(), 165: passage()
  } };
  const base = { ...newRun(book), phase: 'story', turn: 3, endurance: 10, disciplines: [] };
  for (const [scene, jump] of [['33', '299'], ['137', '332']]) {
    assert.deepEqual(sceneForRun(book, { ...base, scene }).choices.map(choice => choice.to), [jump, '243']);
    assert.deepEqual(sceneForRun(book, { ...base, scene, disciplines: ['Control Animal'] }).choices.map(choice => choice.to), ['85']);
  }
  assert.deepEqual(sceneForRun(book, { ...base, scene: '266', disciplines: ['Control Animal'] }).choices.map(choice => choice.to),
    ['85', '243', '332']);
  const cart = { ...base, scene: '243', tableRoll: 1 };
  const solaris = ['Invisibilidad', 'Arte de Cazar', 'Sentido de Orientación'];
  const cartCrash = resolveScriptedRoll(book, cart, 0, () => .99).run;
  assert.equal(cartCrash.scene, '57');
  assert.equal(cartCrash.endurance, 0);
  assert.equal(resolveScriptedRoll(book, { ...cart, disciplines: solaris }, 3, () => 0).run.scene, '110');
  for (const [scene, worstLoss] of [['299', 4], ['332', 3]]) {
    const falling = { ...base, scene, tableRoll: 7 };
    const injured = resolveScriptedRoll(book, falling, 0, () => 0).run;
    assert.equal(injured.endurance, 10 - worstLoss);
    assert.equal(injured.scene, '165');
    const hunter = resolveScriptedRoll(book, { ...falling, disciplines: ['Arte de Cazar'] }, -2, () => .99).run;
    assert.equal(hunter.endurance, 11 - worstLoss);
    const fatal = resolveScriptedRoll(book, { ...falling, endurance: worstLoss }, 0, () => 0).run;
    assert.equal(fatal.scene, scene);
    assert.equal(fatal.endurance, 0);
    assert.equal(fatal.tableRoll, null);
    assert.equal(resolveScriptedRoll(book, fatal), null);
  }
});

test('La emboscada de Vhozada consume una flecha y distingue las reglas de cada combate', () => {
  const encounter = (name, skill, endurance, destinations, text = []) => ({
    text: [...text, `${name}: DESTREZA EN EL COMBATE ${skill} RESISTENCIA ${endurance}`],
    choices: destinations.map(to => ({ to, label: 'Continuar' }))
  });
  const book = { id: 'ls-11', mode: 'manual', scenes: {
    158: { text: [], choices: [{ to: '77', label: 'Si tienes un Arco y deseas emplearlo' },
      { to: '226', label: 'Empuñar un arma' }, { to: '335', label: 'Ir al puente' }] },
    77: encounter('Agtah', 26, 38, ['201']),
    319: encounter('Agtah', 21, 31, ['201']),
    226: encounter('Agtah', 25, 33, ['201']),
    273: encounter('Agtah Rayado', 24, 35, ['201']),
    10: encounter('Banda de Agtahs', 34, 40, ['114']),
    201: encounter('Perro Agtah', 20, 25, ['254', '37'],
      ['Replica hundiendo sus colmillos en tu muñeca: pierdes 3 puntos de RESISTENCIA.'])
  } };
  const run = { ...newRun(book), scene: '158', turn: 3, endurance: 20, combatSkill: 29,
    disciplines: [], inventory: ['Arco', 'Carcaj', '2 Flechas', 'Lanza', 'Espada'] };
  const fired = advance(book, run, 0);
  assert.equal(fired.scene, '77');
  assert.deepEqual(fired.inventory, ['Arco', 'Carcaj', 'Lanza', 'Espada', '1 Flecha']);
  assert.equal(sceneForRun(book, { ...run, inventory: ['Arco'] }).choices[0].to, '226');
  for (const scene of ['77', '319', '226', '273', '10', '201']) {
    const fight = combatEncounter(book, { ...fired, scene });
    assert.ok(fight?.mindBlastImmune);
    assert.equal(fight.psychicImmune, undefined);
  }
  assert.equal(combatEncounter(book, fired).openingPenalty, 3);
  assert.equal(combatEncounter(book, { ...fired, disciplines: ['Arte de Cazar'] }).openingPenalty, 0);
  assert.equal(combatEncounter(book, { ...fired, scene: '10' }).disarmedRounds, 2);
  const bitten = applySceneEntry(book, { ...fired, scene: '201' });
  assert.equal(bitten.endurance, 17);
  assert.equal(applySceneEntry(book, bitten), bitten);
  const select = item => combatEncounter(book, { ...bitten, meleeWeapon: { scene: '201', turn: bitten.turn, item } });
  assert.equal(select('Lanza').skillPenalty, 2);
  assert.equal(select('Espada').skillPenalty, undefined);
  assert.deepEqual(select('Espada').weapons, ['Lanza', 'Espada']);
  assert.equal(combatEncounter(book, collectFind(book, bitten, 'combate:usar:Espada')).activeWeapon, 'Espada');
  for (const [round, target] of [[3, '254'], [4, '37']]) {
    const won = { ...bitten, bookCombat: { scene: '201', turn: bitten.turn, current: 1, enemyEndurance: 0, round } };
    assert.equal(combatDestination(won, select('Espada')), target);
  }
});

test('Vhozada conserva la cuerda hasta el ataque, pierde solo el contenido y resuelve ambos destinos', () => {
  const section = (choices = [], text = []) => ({ text, choices: choices.map(([to, label]) => ({ to, label })) });
  const beam = ['Elige un número. Si posees Control Animal, suma 3.'];
  const book = { id: 'ls-11', mode: 'manual', scenes: {
    37: section([['303', 'Puedes rehuir al cabo de tres asaltos'], ['254', 'Si vences']],
      ['Jefe de la Banda de Agtahs: DESTREZA EN EL COMBATE 27 RESISTENCIA 32']),
    29: section([['92', 'Si posees Adivinación y Arte de Cazar'], ['316', 'De lo contrario']]),
    43: section([['92', 'Si posees Adivinación y Arte de Cazar'], ['316', 'De lo contrario']]),
    92: section([['296', 'Si tienes un Arco'], ['155', 'En caso contrario']]),
    114: section([['150', 'Si posees Adivinación o Sentido de Orientación'], ['63', 'De lo contrario']]),
    134: section([['198', 'Si tienes una Cuerda'], ['43', 'En caso contrario']]),
    198: section([['128', '4 o más'], ['214', '3 o menos']], ['El ataque hace caer al río el contenido de la Mochila.', ...beam]),
    316: section([['128', '4 o más'], ['214', '3 o menos']], beam),
    214: section([], ['Tu vida y tu búsqueda concluyen aquí.']),
    128: section(), 296: section()
  } };
  const base = { ...newRun(book), scene: '134', turn: 3, endurance: 20, gold: 7, disciplines: [],
    inventory: ['Cuerda', '2 Comidas', 'Espada', 'Arco', 'Carcaj', '2 Flechas', 'Mapa de Serocca'] };
  const fall = advance(book, base, 0);
  assert.deepEqual(fall.inventory, ['Espada', 'Arco', 'Carcaj', '2 Flechas', 'Mapa de Serocca']);
  assert.equal(fall.gold, 7);
  assert.equal(applySceneEntry(book, fall), fall);
  assert.equal(advance(book, { ...base, inventory: ['Espada'] }, 0).scene, '43');
  for (const scene of ['198', '316']) {
    const roll = { ...fall, scene, tableRoll: 1 };
    const fatal = resolveScriptedRoll(book, roll, 0, () => .99).run;
    assert.equal(fatal.scene, '214');
    assert.equal(fatal.endurance, 0);
    const helps = resolveScriptedRoll(book, { ...roll, disciplines: ['Control Animal'] }, 3, () => 0).run;
    assert.equal(helps.scene, '128');
    assert.equal(helps.tableRoll, null);
  }
  for (const scene of ['29', '43']) {
    assert.equal(sceneForRun(book, { ...base, scene, disciplines: ['Adivinación'] }).choices[0].to, '316');
    assert.equal(sceneForRun(book, { ...base, scene, disciplines: ['Adivinación', 'Arte de Cazar'] }).choices[0].to, '92');
  }
  assert.equal(sceneForRun(book, { ...base, scene: '114', disciplines: ['Sentido de Orientación'] }).choices[0].to, '150');
  assert.equal(sceneForRun(book, { ...base, scene: '114' }).choices[0].to, '63');
  assert.equal(advance(book, { ...base, scene: '92' }, 0).inventory.at(-1), '1 Flecha');
  const fought = { ...base, scene: '37' };
  const enemy = combatEncounter(book, fought);
  assert.equal(combatStatus(fought, enemy).canEscape, false);
  const three = { ...fought, bookCombat: { scene: '37', turn: 3, current: 0, enemyEndurance: 22, round: 3 } };
  assert.equal(combatStatus(three, enemy).canEscape, true);
});

test('Los batidores consuman la entrega del sello y aplican los tres resultados del dardo', () => {
  const section = (choices = [], text = []) => ({ text, choices: choices.map(([to, label]) => ({ to, label })) });
  const approach = section([['52', 'Si posees Adivinación'], ['242', 'Hablar'], ['15', 'Salir']]);
  const book = { id: 'ls-11', mode: 'manual', scenes: {
    189: section([['104', 'Entre 0 y 2'], ['269', 'Entre 3 y 7'], ['342', '8 o más']], [
      'Si posees Arte de Cazar, añade 1 por cada Disciplina del Magnakai después de las tres primeras.'
    ]),
    330: approach, 342: approach, 52: section(), 15: section(),
    104: section([], ['Tu vida y tu búsqueda concluyen aquí.']),
    242: section([['87', 'Continuar']], ['Desaparece en el suelo tras herirte el muslo antes de desaparecer en el suelo: pierdes 4 puntos de RESISTENCIA.']),
    269: section([['87', 'Continuar']], ['Se clava en el tronco del árbol que hay detrás: pierdes 4 puntos de RESISTENCIA.']),
    87: section([['207', 'Continuar']], ['Se guarda el Sello de Obsidiana.']),
    207: section([['159', 'Si posees Pantalla Psíquica'], ['293', 'Si no la posees']])
  } };
  const base = { ...newRun(book), scene: '189', phase: 'story', endurance: 16, turn: 2,
    inventory: ['Sello de Obsidiana', 'Mapa de Serocca'], disciplines: [] };
  for (const [raw, bonus, disciplines, scene, endurance] of [
    [2, 0, [], '104', 0], [3, 0, [], '269', 12], [7, 0, [], '269', 12],
    [6, 2, ['Arte de Cazar', 'Adivinación', 'Medicina', 'Concentración', 'Control Animal'], '342', 16]
  ]) {
    const result = resolveScriptedRoll(book, { ...base, tableRoll: raw, disciplines }, bonus, () => 0).run;
    assert.equal(result.scene, scene);
    assert.equal(result.endurance, endurance);
    assert.equal(applySceneEntry(book, result), result);
  }
  assert.deepEqual(sceneForRun(book, { ...base, scene: '330' }).choices.map(choice => choice.to), ['242', '15']);
  assert.equal(sceneForRun(book, { ...base, scene: '342', disciplines: ['Adivinación'] }).choices[0].to, '52');
  const wounded = advance(book, { ...base, scene: '330' }, 0);
  assert.equal(wounded.endurance, 12);
  const greeting = advance(book, wounded, 0);
  assert.deepEqual(greeting.inventory, base.inventory);
  const handed = advanceDialogue(book, greeting);
  assert.deepEqual(handed.inventory, ['Mapa de Serocca']);
  assert.deepEqual(advance(book, greeting, 0).inventory, handed.inventory);
  assert.equal(sceneForRun(book, { ...handed, scene: '207' }).choices[0].to, '293');
  assert.equal(sceneForRun(book, { ...handed, scene: '207', disciplines: ['Pantalla Psíquica'] }).choices[0].to, '159');
});

test('La llegada a Thas resuelve la comida, la herida y la entrada a la cámara', () => {
  const choice = (to, label = 'Continuar') => ({ to, label });
  const book = { id: 'ls-11', mode: 'manual', scenes: {
    35: { text: ['Debes consumir una comida o perder 3 puntos de Resistencia.'], choices: [choice('86')] },
    86: { text: ['Muestras magullamientos y arañazos: pierdes 2 puntos de Resistencia.'],
      choices: [choice('311', 'Si posees Pantalla Psíquica y rango de Tutor'), choice('58')] },
    294: { text: [], choices: [choice('46', 'Si tienes un Arco y deseas emplearlo'), choice('278'), choice('94')] },
    46: { text: ['Tu vida y tu búsqueda concluyen trágicamente aquí.'], choices: [] }
  } };
  const run = { ...newRun(book), phase: 'story', scene: '35', endurance: 18, initialEndurance: 20, inventory: ['Comida'] };
  const fed = takeMeal(book, run, 'ration');
  assert.deepEqual(fed.inventory, []);
  const city = advance(book, fed, 0);
  assert.equal(city.endurance, 16);
  assert.deepEqual(applySceneEntry(book, city), city);
  assert.equal(sceneForRun(book, { ...city, disciplines: ['Pantalla Psíquica'] }).choices[0].to, '58');
  const tutor = ['Pantalla Psíquica', 'Medicina', 'Adivinación', 'Invisibilidad', 'Concentración'];
  assert.equal(sceneForRun(book, { ...city, disciplines: tutor }).choices[0].to, '311');
  assert.equal(takeMeal(book, { ...run, inventory: [] }, 'skip').endurance, 15);
  const gate = { ...city, scene: '294', inventory: ['Arco', 'Carcaj', '0 Flechas'] };
  assert.equal(sceneForRun(book, gate).choices[0].to, '278');
  const final = advance(book, { ...gate, inventory: ['Arco', 'Carcaj', '1 Flecha'] }, 0);
  assert.equal(final.scene, '46');
  assert.equal(final.endurance, 0);
});

test('El botín de los Ookors respeta el inventario y las unidades disponibles', () => {
  const book = { id: 'ls-11', mode: 'manual', scenes: {
    203: { text: ['Descubres los siguientes objetos que pueden serte útiles.'], choices: [] },
    194: { text: ['Ookors: DESTREZA EN EL COMBATE 21 RESISTENCIA 45'], choices: [{ to: '203', label: 'Seguir' }] }
  } };
  const run = { ...newRun(book), phase: 'story', scene: '203', combatSkill: 24, endurance: 18, initialEndurance: 20,
    inventory: ['Espada', 'Daga', '5 Comidas'] };
  assert.equal(combatEncounter(book, { ...run, scene: '194' }).enemies[0].endurance, 45);
  const first = collectFind(book, run, 'tiempo:203:lanza:0:cambio:Daga');
  assert.deepEqual(first.inventory, ['Espada', '5 Comidas', 'Lanza']);
  assert.equal(collectFind(book, first, 'tiempo:203:lanza:0:cambio:Espada'), first);
  const second = collectFind(book, first, 'tiempo:203:lanza:1:cambio:Espada');
  assert.equal(second.inventory.filter(item => item === 'Lanza').length, 2);
  assert.equal(collectFind(book, second, 'tiempo:203:comida:2'), second);
  const shell = collectFind(book, second, 'tiempo:203:caracola');
  const packed = [0, 1, 2].reduce((state, index) => collectFind(book, state, 'tiempo:203:comida:' + index), shell);
  assert.equal(backpackSlots(packed.inventory), 8);
  assert.ok(packed.inventory.includes('7 Comidas'));
  assert.equal(collectFind(book, { ...packed, inventory: [] }, 'tiempo:203:caracola').inventory.length, 0);
  const provisioned = [0, 1, 2].reduce((state, index) => collectFind(book, state, 'tiempo:203:comida:' + index), run);
  assert.ok(provisioned.inventory.includes('8 Comidas'));
  assert.equal(collectFind(book, { ...provisioned, inventory: [] }, 'tiempo:203:comida:0').inventory.length, 0);
});

test('Las Senaras ocupan espacio y recuperan hasta tres puntos al consumirlas', () => {
  const book = { id: 'ls-11', mode: 'manual', scenes: {
    129: { text: ['Cada Comida de Senaras te devolverá 3 puntos de Resistencia.'], choices: [] },
    334: { text: ['Debes consumir una comida o perder 3 puntos de resistencia.'], choices: [] }
  } };
  const run = { ...newRun(book), phase: 'story', scene: '129', endurance: 16, initialEndurance: 20,
    inventory: ['6 Comidas'] };
  const id = 'tiempo:129:senaras';
  assert.ok(availableFinds(book, run).some(find => find.id === id));
  const first = collectFind(book, run, id);
  const packed = collectFind(book, first, id);
  assert.deepEqual(packed.inventory, ['6 Comidas', '2 Comidas de Senaras']);
  assert.equal(backpackSlots(packed.inventory), 8);
  assert.equal(collectFind(book, packed, id), packed);
  const fed = consumeRestorativeMeal(book, packed, 'senaras');
  assert.equal(fed.endurance, 19);
  assert.deepEqual(fed.inventory, ['6 Comidas', 'Comida de Senaras']);
  const afterMeal = takeMeal(book, { ...fed, scene: '334' }, 'senaras');
  assert.equal(afterMeal.endurance, 20);
  assert.deepEqual(afterMeal.inventory, ['6 Comidas']);
  assert.equal(afterMeal.mealTurn, afterMeal.turn);
});

test('El arroyo comprueba el rango, las flechas y la tirada conservada', () => {
  const choice = (to, label = 'Continuar') => ({ to, label });
  const book = { id: 'ls-11', mode: 'manual', scenes: {
    275: { text: [], choices: [choice('283', 'Sentido de Orientación y rango de Tutor'), choice('6')] },
    343: { text: [], choices: [choice('309', 'Sentido de Orientación y Vástago o Control Animal'), choice('108')] },
    135: { text: [], choices: [choice('256', 'Si tienes un Arco y deseas emplearlo'), choice('75'), choice('301')] },
    75: { text: [], choices: [choice('167', 'Si posees Invisibilidad'), choice('142'), choice('240')] },
    256: { text: ['Ookors: DESTREZA EN EL COMBATE 21 RESISTENCIA 43'], choices: [choice('203')] },
    142: { text: [], choices: [] }, 240: { text: [], choices: [] }
  } };
  const tutor = ['Sentido de Orientación', 'Medicina', 'Adivinación', 'Invisibilidad', 'Concentración'];
  const run = { ...newRun(book), phase: 'story', scene: '275', endurance: 20, initialEndurance: 20, combatSkill: 23 };
  assert.equal(sceneForRun(book, { ...run, disciplines: tutor.slice(0, 4) }).choices[0].to, '6');
  assert.equal(sceneForRun(book, { ...run, disciplines: tutor }).choices[0].to, '283');
  const encounter = { ...run, scene: '343' };
  assert.equal(sceneForRun(book, { ...encounter, disciplines: tutor }).choices[0].to, '108');
  assert.equal(sceneForRun(book, { ...encounter, disciplines: ['Control Animal'] }).choices[0].to, '309');
  assert.equal(sceneForRun(book, { ...encounter, disciplines: [...tutor, 'Arte de Cazar', 'Pantalla Psíquica', 'Ciencia de Fuego'] }).choices[0].to, '309');
  const bow = { ...run, scene: '135', inventory: ['Arco', 'Carcaj', '1 Flecha'] };
  const shot = advance(book, bow, 0);
  assert.equal(shot.scene, '256');
  assert.deepEqual(shot.inventory, ['Arco', 'Carcaj', '0 Flechas']);
  assert.equal(combatEncounter(book, shot).openingPenalty, 2);
  assert.equal(sceneForRun(book, { ...bow, inventory: shot.inventory }).choices[0].to, '75');
  const hiding = { ...run, scene: '75' };
  assert.deepEqual(scriptedChance(book, { ...hiding, disciplines: ['Invisibilidad'] }).directChoices, ['167']);
  assert.equal(resolveScriptedRoll(book, { ...hiding, tableRoll: 0 }, 0, () => .9).run.scene, '142');
  assert.equal(resolveScriptedRoll(book, hiding, 0, () => .5).run.scene, '240');
});

test('La galería del Observador aplica la defensa y descuenta la herida una vez', () => {
  const choice = (to, label = 'Continuar') => ({ to, label });
  const book = { id: 'ls-11', mode: 'manual', scenes: {
    268: { text: [], choices: [choice('174', 'Si posees Pantalla Psíquica'), choice('102')] },
    174: { text: ['Pierdes 1 punto de Resistencia.'], choices: [choice('23')] },
    102: { text: ['Pierdes 3 puntos de Resistencia.'], choices: [choice('23')] },
    23: { text: [], choices: [] },
    228: { text: [], choices: [choice('64', 'Arte de Cazar y rango del Magnakai de Principal'), choice('148')] }
  } };
  const run = { ...newRun(book), phase: 'story', scene: '268', endurance: 20, initialEndurance: 20 };
  const protectedRun = advance(book, { ...run, disciplines: ['Pantalla Psíquica'] }, 0);
  assert.equal(protectedRun.scene, '174');
  assert.equal(protectedRun.endurance, 19);
  const exposedRun = advance(book, run, 0);
  assert.equal(exposedRun.scene, '102');
  assert.equal(exposedRun.endurance, 17);
  assert.deepEqual(applySceneEntry(book, exposedRun), exposedRun);
  assert.equal(advance(book, exposedRun, 0).endurance, 17);
  assert.equal(advance(book, { ...run, endurance: 2 }, 0).endurance, 0);
  const horizon = { ...run, scene: '228', disciplines: ['Arte de Cazar', 'Medicina', 'Adivinación', 'Invisibilidad', 'Concentración'] };
  assert.equal(sceneForRun(book, horizon).choices[0].to, '148');
  assert.equal(sceneForRun(book, { ...horizon, disciplines: [...horizon.disciplines, 'Control Animal'] }).choices[0].to, '64');
});

test('El asedio de Torgar distingue caída, herida y regreso ileso', () => {
  const book = { id: 'ls-10', mode: 'manual', scenes: {
    330: { text: ['Si dominas el Círculo de la Ciencia de Solaris, añade 2 más.'],
      choices: ['243', '99', '184'].map(to => ({ to, label: 'Continuar' })) },
    243: { text: ['Tu vida y tu búsqueda concluyen aquí.'], choices: [] },
    99: { text: ['Pierdes 4 puntos de RESISTENCIA.'], choices: [] },
    184: { text: ['Regresas ileso.'], choices: [] }
  } };
  const run = { ...newRun(book), scene: '330', endurance: 20, disciplines: [] };
  const route = (run, roll, bonus = 0) => resolveScriptedRoll(book, run, bonus, () => roll).run;
  assert.equal(route(run, .15).endurance, 0);
  const wounded = route(run, .25);
  assert.equal(wounded.scene, '99');
  assert.equal(wounded.endurance, 16);
  assert.equal(applySceneEntry(book, wounded).endurance, 16);
  const prepared = { ...run, disciplines: ['Arte de Cazar', 'Invisibilidad', 'Sentido de Orientación'], tableRoll: 4 };
  assert.equal(scriptedChance(book, prepared).buttons[0].bonus, 4);
  const safe = route(prepared, .05, 4);
  assert.equal(safe.scene, '184');
  assert.equal(safe.endurance, 20);
  assert.equal(safe.last.roll, 8);
});

test('La audiencia distingue ambas armas especiales y la duración de la victoria', () => {
  const crypt = 'Aluvión de Engendros de la Cripta: DESTREZA EN EL COMBATE 30 RESISTENCIA 36';
  const choice = (to, label = 'Continuar') => ({ to, label });
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    286: { text: [], choices: [choice('57', 'Si posees la Sommerswerd'), choice('171', 'Si posees la Daga de Vashna'), choice('109')] },
    57: { text: [crypt], choices: [choice('6'), choice('195')] },
    109: { text: [crypt], choices: [choice('255')] },
    171: { text: ['Señor de la Oscuridad Kraagenskûl: DESTREZA EN EL COMBATE 45 RESISTENCIA 48'], choices: [choice('240')] }
  } };
  const run = { ...newRun(book), scene: '286', combatSkill: 38, endurance: 25,
    inventory: ['Sommerswerd', 'Daga de Vashna', 'Espada'] };
  assert.deepEqual(sceneForRun(book, run).choices.map(({ to }) => to), ['57', '171', '109']);
  assert.deepEqual(sceneForRun(book, { ...run, inventory: [] }).choices.map(({ to }) => to), ['109']);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [12, 0]));
  const strike = (record, options) => resolveBookCombat(record, combatEncounter(book, record), table, options);
  const quick = strike(strike(strike({ ...run, scene: '57' })));
  assert.equal(combatDestination(quick, combatEncounter(book, quick)), '6');
  const slow = { ...quick, bookCombat: { ...quick.bookCombat, round: 4 } };
  assert.equal(combatDestination(slow, combatEncounter(book, slow)), '195');
  const dagger = { ...run, scene: '171', disciplines: ['Acometida Psíquica'] };
  assert.equal(strike(dagger).bookCombat.last.difference, 0);
  assert.equal(strike(dagger, { surge: true }).bookCombat.last.difference, 4);
  assert.equal(strike({ ...run, scene: '109' }).bookCombat.last.difference, 8);
});

test('La jauría de Cetza exige vencer y distingue el cuarto asalto del quinto', () => {
  const book = { id: 'ls-10', mode: 'manual', scenes: {
    126: { text: ['Jauría Krorn: DESTREZA EN EL COMBATE 23 RESISTENCIA 60'],
      choices: ['11', '321'].map(to => ({ to, label: 'Seguir' })) }
  } };
  const run = { ...newRun(book), scene: '126', combatSkill: 33, endurance: 35 };
  const encounter = combatEncounter(book, run);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [15, 0]));
  const strike = run => resolveBookCombat(run, encounter, table, { random: () => .9 });
  const third = strike(strike(strike(run)));
  assert.equal(combatDestination(third, encounter), null);
  assert.equal(combatDestination(strike(third), encounter), '11');
  const fourth = { ...third, bookCombat: { ...third.bookCombat, round: 4 } };
  assert.equal(combatDestination(fourth, encounter), null);
  assert.equal(combatDestination(strike(fourth), encounter), '321');
});

test('El Guerrero Escarlata se retira a veinte y distingue la muerte automática de una pérdida numérica', () => {
  const book = { id: 'ls-11', mode: 'manual', scenes: {
    274: { text: ['Guerrero Escarlata: DESTREZA EN EL COMBATE 29 RESISTENCIA 38'],
      choices: [{ to: '306', label: 'Si reduces su RESISTENCIA a 20 puntos o menos' },
        { to: '123', label: 'Si logras Muerte automática' }] }
  } };
  const run = { ...newRun(book), scene: '274', combatSkill: 29, endurance: 25 };
  const encounter = combatEncounter(book, run);
  const strike = loss => {
    const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [loss, 0]));
    return resolveBookCombat(run, encounter, table, { random: () => .5 });
  };
  assert.equal(combatDestination(strike(17), encounter), null);
  assert.equal(combatDestination(strike(18), encounter), '306');
  assert.equal(combatDestination(strike(38), encounter), '306');
  const decisive = strike(null);
  assert.equal(decisive.bookCombat.last.automaticKill, true);
  assert.equal(combatDestination(decisive, encounter), '123');
});

test('Jarel comparte el daño del Gorodon y los dos Pirsianos combaten sucesivamente', () => {
  const book = { id: 'ls-10', mode: 'manual', scenes: {
    172: { text: ['Gorodon: DESTREZA EN EL COMBATE 29 RESISTENCIA 36'],
      choices: [{ to: '217', label: 'Seguir' }] },
    274: { text: ['Guerrero Pirsiano 1: DESTREZA EN EL COMBATE 18 RESISTENCIA 31',
      'Guerrero Pirsiano 2: DESTREZA EN EL COMBATE 17 RESISTENCIA 29'], choices: [{ to: '68', label: 'Seguir' }] }
  } };
  const run = { ...newRun(book), scene: '172', combatSkill: 29, endurance: 25 };
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [8, 5]));
  const gorodon = combatEncounter(book, run);
  const hit = resolveBookCombat(run, gorodon, table);
  assert.equal(hit.endurance, 22);
  assert.equal(hit.bookCombat.last.received, 3);
  const tavern = { ...run, scene: '274' };
  const pirsianos = combatEncounter(book, tavern);
  const decisive = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [35, 0]));
  const oneDown = resolveBookCombat(tavern, pirsianos, decisive);
  assert.deepEqual([oneDown.bookCombat.current, oneDown.bookCombat.enemyEndurance], [1, 29]);
  assert.equal(combatStatus(oneDown, pirsianos).won, false);
  const bothDown = resolveBookCombat(oneDown, pirsianos, decisive);
  assert.equal(combatStatus(bothDown, pirsianos).won, true);
});

test('La puerta de Torgar usa una llave especial y conserva la Daga de Vashna si llevas otra daga', () => {
  const book = { id: 'ls-10', mode: 'manual', scenes: {
    177: { text: ['Llave Negra (Objeto Especial)'], choices: [{ to: '285', label: 'Seguir' }] },
    285: { text: [], choices: [
      { to: '80', label: 'Si posees una Llave Negra' }, { to: '219', label: 'Si tienes una Llave de Hueso' }, { to: '130', label: 'Seguir' }
    ] },
    130: { text: [], choices: [
      { to: '328', label: 'Si posees la Disciplina del Magnakai de Concentración' },
      { to: '142', label: 'Si tienes una Daga' }, { to: '17', label: 'Seguir' }
    ] },
    142: { text: ['Echas a perder el arma. Bórrala de tu Carta de Acción.'], choices: [
      { to: '260', label: 'Si visitaste el Danarg' }, { to: '114', label: 'En caso contrario' }
    ] },
    260: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), scene: '177', phase: 'story', inventory: ['Daga', 'Daga de Vashna'] };
  const keyed = collectFind(book, run, 'torgar:177:llave');
  assert.deepEqual(specialObjects(keyed.inventory).map(({ item }) => item), ['Daga de Vashna', 'Llave Negra']);
  const destinations = run => sceneForRun(book, run).choices.map(({ to }) => to);
  assert.deepEqual(destinations(advance(book, keyed, 0)), ['80']);
  const locked = advance(book, advance(book, run, 0), 0);
  assert.deepEqual(destinations({ ...locked, disciplines: ['Concentración'] }), ['328']);
  const forced = advance(book, locked, 0);
  assert.deepEqual(forced.inventory, ['Daga de Vashna']);
  assert.deepEqual(applySceneEntry(book, forced), forced);
  const recognized = advance(book, forced, 0);
  assert.equal(recognized.torgarDanarg, true);
});

test('Los Señores resuelve la espada arrojada con los dos umbrales y conserva una tirada anterior', () => {
  const destinations = ['341', '9', '319'];
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    155: { text: ['Arte de Cazar, añade 1. Círculo de la Ciencia de Solaris, añade 3.'],
      choices: destinations.map(to => ({ to, label: 'Seguir' })) },
    341: { text: ['Tu vida y tu misión acaban aquí.'], choices: [] },
    9: { text: ['Te lacera el hombro: pierdes 3 puntos de RESISTENCIA.'], choices: [] },
    319: { text: ['Continúas.'], choices: [] }
  } };
  const run = { ...newRun(book), scene: '155', turn: 4, endurance: 18, disciplines: [] };
  const fatal = resolveScriptedRoll(book, run, 0, () => .25).run;
  assert.equal(fatal.scene, '341');
  assert.equal(fatal.endurance, 0);
  const wounded = resolveScriptedRoll(book, { ...run, tableRoll: 3 }, 0, () => .95).run;
  assert.equal(wounded.scene, '9');
  assert.equal(wounded.endurance, 15);
  assert.equal(applySceneEntry(book, wounded).endurance, 15);
  const solaris = ['Invisibilidad', 'Arte de Cazar', 'Sentido de Orientación'];
  const safe = resolveScriptedRoll(book, { ...run, disciplines: solaris }, 4, () => .55).run;
  assert.equal(safe.scene, '319');
  assert.equal(safe.endurance, 18);
  assert.equal(safe.last.roll, 9);
});

test('La costa exige rango para las disciplinas y descuenta cada disparo una sola vez', () => {
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    125: { text: [], choices: [{ to: '296', label: 'Arte de Cazar y rango de Principal' }, { to: '327', label: 'Seguir' }] },
    327: { text: [], choices: [{ to: '207', label: 'Control Animal y rango de Primado' }, { to: '49' }, { to: '337' }] },
    49: { text: [], choices: [{ to: '107', label: 'Si tienes al menos una Flecha' }, { to: '268' }] },
    107: { text: ['Añade las bonificaciones pertinentes por tu habilidad con el Arco.'], choices: [{ to: '245' }, { to: '211' }] },
    14: { text: [], choices: [{ to: '215', label: 'Invisibilidad y rango de Tutor' }, { to: '111' }] },
    211: { text: [], choices: [] },
    245: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), scene: '125', turn: 4, endurance: 18, disciplines: ['Arte de Cazar'],
    inventory: ['Arco', 'Carcaj', '2 Flechas'] };
  const veteran = ['Arte de Cazar', 'Invisibilidad', 'Control Animal', 'Medicina', 'Adivinación', 'Sentido de Orientación'];
  const destinations = state => sceneForRun(book, state).choices.map(choice => choice.to);
  assert.deepEqual(destinations(run), ['327']);
  assert.deepEqual(destinations({ ...run, disciplines: veteran }), ['296']);
  const birds = advance(book, run, 0);
  assert.deepEqual(destinations({ ...birds, disciplines: veteran.slice(0, 3) }), ['49', '337']);
  assert.deepEqual(destinations({ ...birds, disciplines: veteran.slice(0, 4) }), ['207']);
  assert.deepEqual(destinations({ ...birds, inventory: ['Arco', 'Carcaj', '0 Flechas'] }), ['337']);
  const first = advance(book, birds, 0);
  assert.deepEqual(first.inventory, ['Arco', 'Carcaj', '1 Flecha']);
  assert.deepEqual(destinations({ ...first, inventory: ['Arco', 'Carcaj', '0 Flechas'] }), ['268']);
  const second = resolveScriptedRoll(book, advance(book, first, 0), 0, () => .75).run;
  assert.equal(second.scene, '211');
  assert.deepEqual(second.inventory, ['Arco', 'Carcaj', '1 Flecha']);
  const missed = resolveScriptedRoll(book, advance(book, first, 0), 0, () => .65).run;
  assert.equal(missed.scene, '245');
  assert.deepEqual(missed.inventory, ['Carcaj', '0 Flechas']);
  assert.deepEqual(destinations({ ...run, scene: '14', disciplines: veteran.slice(0, 4) }), ['111']);
  assert.deepEqual(destinations({ ...run, scene: '14', disciplines: veteran.slice(0, 5) }), ['215']);
});

test('El sendero resuelve el escondite por rango y la comida antes de la cueva', () => {
  const caveChoices = [{ to: '234', label: 'Control Animal y de Adivinación' }, { to: '307' }];
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    111: { text: ['Añade 1 por cada Disciplina del Magnakai que poseas aparte de las tres iniciales.'],
      choices: [{ to: '8' }, { to: '279' }] },
    8: { text: [], choices: [] },
    279: { text: [], choices: [] },
    157: { text: ['Debes tomar una Comida o perderás 3 puntos de RESISTENCIA.'], choices: caveChoices },
    174: { text: ['Debes tomar una Comida o perder 3 puntos de RESISTENCIA.'], choices: caveChoices }
  } };
  const disciplines = ['Arte de Cazar', 'Control Animal', 'Adivinación', 'Medicina'];
  const run = { ...newRun(book), scene: '111', turn: 4, endurance: 18, disciplines, inventory: ['1 Comida'] };
  assert.equal(resolveScriptedRoll(book, run, 1, () => .65).run.scene, '8');
  assert.equal(resolveScriptedRoll(book, run, 1, () => .75).run.scene, '279');
  const cave = { ...run, scene: '157' };
  assert.deepEqual(mealOptions(book, cave).map(({ id }) => id), ['ration']);
  const fed = takeMeal(book, cave, 'ration');
  assert.deepEqual(fed.inventory, []);
  assert.equal(fed.endurance, 18);
  assert.equal(advance(book, fed, 0).scene, '234');
  const cold = { ...cave, scene: '174', inventory: [], disciplines: ['Arte de Cazar'] };
  const hungry = takeMeal(book, cold, 'skip');
  assert.equal(hungry.endurance, 15);
  assert.equal(advance(book, hungry, 0).scene, '307');
});

test('El barranco conserva la herida de la noche y el Egorgh duplica la acometida', () => {
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    183: { text: ['La noche a la intemperie te cuesta 4 puntos de RESISTENCIA.'], choices: [] },
    264: { text: ['Egorgh: DESTREZA EN EL COMBATE 24 RESISTENCIA 30'], choices: [{ to: '153' }] }
  } };
  const run = { ...newRun(book), scene: '183', turn: 9, combatSkill: 24, endurance: 18, initialEndurance: 18,
    disciplines: ['Acometida Psíquica'], inventory: ['Espada'] };
  const cold = applySceneEntry(book, run);
  assert.equal(cold.endurance, 14);
  assert.equal(applySceneEntry(book, cold), cold);
  const attack = { ...cold, scene: '264', turn: 10 };
  const encounter = combatEncounter(book, attack);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [7, 1]));
  const round = resolveBookCombat(attack, encounter, table, { surge: true, random: () => .5 });
  assert.equal(round.bookCombat.last.difference, 8);
  assert.equal(round.endurance, 11);
});

test('La herida ocular solo vuelve permanentes las pérdidas posteriores y la armadura no evita la muerte', () => {
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    268: { text: ['Carroñero del Mar: DESTREZA EN EL COMBATE 22 RESISTENCIA 10'], choices: [{ to: '14' }] }
  } };
  const run = { ...newRun(book), scene: '268', turn: 3, combatSkill: 22, endurance: 18, initialEndurance: 18,
    inventory: ['Espada', 'Cota de malla'], disciplines: ['Ataque Psíquico'] };
  const encounter = combatEncounter(book, run);
  const table = (dealt, received) => Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [dealt, received]));
  const first = resolveBookCombat(run, encounter, table(1, 2));
  assert.equal(first.bookCombat.eyeWound, true);
  assert.equal(first.bookCombat.last.difference, 0);
  assert.equal(first.initialEndurance, 18);
  const reopened = JSON.parse(JSON.stringify(first));
  const second = resolveBookCombat(reopened, encounter, table(1, 3));
  assert.equal(second.initialEndurance, 15);
  assert.equal(second.endurance, 13);
  const survived = resolveBookCombat(run, encounter, table(2, 2));
  assert.equal(resolveBookCombat(survived, encounter, table(1, 3)).initialEndurance, 18);
  const fatal = resolveBookCombat({ ...reopened, initialEndurance: 6, endurance: 5 }, encounter, table(1, 2));
  assert.equal(fatal.initialEndurance, 4);
  assert.equal(fatal.endurance, 0);
});

test('La patrulla penaliza dos asaltos sin Adivinación ni Arte de Cazar', () => {
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    8: { text: ['Giaks: DESTREZA EN EL COMBATE 19 RESISTENCIA 27'],
      choices: [{ to: '311' }, { to: '252' }] }
  } };
  const run = { ...newRun(book), scene: '8', turn: 7, combatSkill: 19, endurance: 20, inventory: ['Espada'], disciplines: [] };
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [1, 0]));
  const encounter = combatEncounter(book, run);
  const first = resolveBookCombat(run, encounter, table);
  const second = resolveBookCombat(first, encounter, table);
  const third = resolveBookCombat(second, encounter, table);
  assert.deepEqual([first, second, third].map(round => round.bookCombat.last.difference), [-2, -2, 0]);
  for (const discipline of ['Adivinación', 'Arte de Cazar']) {
    const warned = { ...run, disciplines: [discipline] };
    assert.equal(resolveBookCombat(warned, combatEncounter(book, warned), table).bookCombat.last.difference, 0);
  }
});

test('La atalaya conserva la Sommerswerd envainada y respeta el momento de saltar', () => {
  const stats = ['Centinelas Giaks: DESTREZA EN EL COMBATE 17 RESISTENCIA 22'];
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    22: { text: stats, choices: [{ to: '247', label: 'Si posees la Sommerswerd' }, { to: '96' }, { to: '349' }] },
    247: { text: stats, choices: [{ to: '96' }, { to: '349' }] },
    96: { text: ['Círculo de Luz y el Círculo de Solaris, añade 3.'], choices: [{ to: '72' }, { to: '161' }] },
    72: { text: [], choices: [] },
    161: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), scene: '22', turn: 7, combatSkill: 17, endurance: 20, disciplines: [],
    inventory: ['Sommerswerd', 'Espada'] };
  const original = combatEncounter(book, run);
  assert.equal(combatStatus(run, original).canEscapeFreely, true);
  assert.equal(combatEncounter(book, { ...run, inventory: ['Espada'] }).freeEscape, null);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [1, 0]));
  assert.equal(resolveBookCombat(run, original, table).bookCombat.last.difference, 0);
  const hesitation = { ...run, scene: '247' };
  const encounter = combatEncounter(book, hesitation);
  const first = resolveBookCombat(hesitation, encounter, table);
  const second = resolveBookCombat(first, encounter, table);
  const third = resolveBookCombat(second, encounter, table);
  assert.deepEqual([first, second, third].map(round => round.bookCombat.last.difference), [-4, -4, 0]);
  assert.deepEqual([first, second, third].map(round => combatStatus(round, encounter).canEscape), [false, true, false]);
  const fall = { ...run, scene: '96', disciplines: ['Control Animal', 'Medicina', 'Arte de Cazar', 'Invisibilidad',
    'Sentido de Orientación'] };
  assert.equal(resolveScriptedRoll(book, { ...fall, disciplines: [] }, 0, () => .25).run.scene, '72');
  assert.equal(resolveScriptedRoll(book, fall, 3, () => .25).run.scene, '161');
});

test('La caverna conserva las raciones de Gnallia y suma por separado las ayudas de la cornisa', () => {
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    93: { text: ['Hay suficiente para 10 Comidas. Cada Comida de Gnallia te restablecerá 2 puntos de RESISTENCIA.'], choices: [{ to: '303' }] },
    303: { text: [], choices: [{ to: '315', label: 'Solaris y del Espíritu' }, { to: '44' }, { to: '206' }] },
    44: { text: ['Pierdes 6 puntos de RESISTENCIA.'], choices: [{ to: '55' }] },
    206: { text: ['Si tienes una Cuerda, añade 1. Si tienes el rango de Primado, suma 2. Con Solaris, añade 3.'],
      choices: [{ to: '62' }, { to: '123' }] },
    62: { text: [], choices: [] },
    123: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), scene: '93', turn: 8, endurance: 16, initialEndurance: 19, inventory: ['7 Comidas'] };
  const saved = collectFind(book, run, 'senores:93:gnallia:1:guardar');
  assert.deepEqual(saved.inventory, ['7 Comidas', 'Comida de Gnallia']);
  assert.equal(availableFinds(book, saved).some(find => find.id.endsWith(':guardar')), false);
  const fed = consumeRestorativeMeal(book, saved, 'gnallia');
  assert.equal(fed.endurance, 18);
  assert.deepEqual(fed.inventory, ['7 Comidas']);
  const sampled = collectFind(book, fed, 'senores:93:gnallia:2:comer');
  assert.equal(sampled.endurance, 19);
  assert.deepEqual(availableFinds(book, sampled).map(find => find.id), ['senores:93:gnallia:3:guardar']);
  const unprepared = { ...run, scene: '206', inventory: [], disciplines: [] };
  assert.equal(resolveScriptedRoll(book, unprepared, 0, () => .45).run.scene, '62');
  const veteran = { ...unprepared, inventory: ['Cuerda'], disciplines: ['Arte de Cazar', 'Invisibilidad', 'Sentido de Orientación', 'Medicina'], tableRoll: 0 };
  const crossed = resolveScriptedRoll(book, veteran, 6, () => .95).run;
  assert.equal(crossed.scene, '123');
  assert.equal(crossed.last.roll, 6);
  const damaged = advance(book, { ...run, scene: '303', disciplines: [] }, 0);
  assert.equal(damaged.scene, '44');
  assert.equal(damaged.endurance, 10);
  assert.equal(applySceneEntry(book, damaged), damaged);
});

test('El Ictakko agrava las heridas de combate salvo con Concentración de Archimaestro', () => {
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    276: { text: ['Pierdes 3 puntos de RESISTENCIA.', 'Ictakko (herido): DESTREZA EN EL COMBATE 24 RESISTENCIA 31'],
      choices: [{ to: '343' }] }
  } };
  const run = { ...newRun(book), scene: '276', turn: 3, combatSkill: 24, endurance: 20, initialEndurance: 22,
    inventory: ['Espada'], disciplines: [] };
  const entered = applySceneEntry(book, run);
  assert.equal(entered.endurance, 17);
  assert.equal(applySceneEntry(book, entered), entered);
  const table = (hit) => Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [1, hit]));
  const encounter = combatEncounter(book, entered);
  const first = resolveBookCombat(entered, encounter, table(2));
  assert.equal(first.bookCombat.last.difference, -4);
  assert.equal(first.bookCombat.last.received, 3);
  assert.equal(resolveBookCombat(entered, encounter, table(0)).endurance, 17);
  const master = { ...entered, disciplines: ['Concentración', 'Arte de Cazar', 'Invisibilidad', 'Adivinación', 'Medicina',
    'Sentido de Orientación', 'Control Animal', 'Maestría en el Manejo de Armas', 'Pantalla Psíquica'] };
  assert.equal(resolveBookCombat(master, combatEncounter(book, master), table(2)).bookCombat.last.received, 2);
});

test('El portón de Argazad abre rutas por disciplina o por un soborno disponible', () => {
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    79: { text: ['Descubres varios objetos que pueden serte útiles.'], choices: [{ to: '200' }] },
    200: { text: [], choices: [{ to: '17', label: 'Acometida Psíquica y rango de Principal' }, { to: '167' }, { to: '314' }] },
    314: { text: [], choices: [{ to: '202', label: 'Si posees algunas Kikas' }, { to: '126' }, { to: '269' }] },
    202: { text: ['Borra todas las Kikas de tu Carta de Acción.'], choices: [] },
    126: { text: ['El sargento te despoja de las armas y del equipo.'], choices: [{ to: '250' }] },
    250: { text: ['Tu vida y tu misión acaban en un abrupto final.'], choices: [] },
    269: { text: ['El sargento te arrebata la Medalla.'], choices: [] }
  } };
  const run = { ...newRun(book), phase: 'story', scene: '79', turn: 4, endurance: 20, gold: 3, disciplines: [],
    inventory: ['Espada', 'Daga', 'Carcaj', '4 Flechas', 'Medalla'] };
  const withArrows = collectFind(book, run, 'senores:79:flechas');
  assert.ok(withArrows.inventory.includes('6 Flechas'));
  const paid = collectFind(book, withArrows, 'senores:79:kikas');
  assert.equal(paid.senoresKikas, 30);
  assert.equal(collectFind(book, paid, 'senores:79:kikas'), paid);
  assert.equal(paid.gold, 3);
  assert.equal(validRun(book, paid), true);
  assert.ok(magnakaiCarryItems(paid).some(({ item }) => item === 'Medalla'));
  const torgar = { id: 'ls-10', mode: 'manual', scenes: { 79: { text: ['Pone una Medalla en tu mano.'] } } };
  assert.ok(collectFind(torgar, { ...run, inventory: [] }, 'torgar:79:medalla').inventory.includes('Medalla'));
  const atGate = advance(book, paid, 0);
  const destinations = state => sceneForRun(book, state).choices.map(choice => choice.to);
  const principal = ['Acometida Psíquica', 'Invisibilidad', 'Medicina', 'Control Animal', 'Arte de Cazar', 'Adivinación'];
  assert.deepEqual(destinations({ ...atGate, disciplines: principal }), ['17']);
  assert.deepEqual(destinations({ ...atGate, disciplines: [...principal, 'Concentración', 'Sentido de Orientación'] }), ['17', '167']);
  const guard = advance(book, atGate, 0);
  assert.deepEqual(destinations(guard), ['202', '126', '269']);
  assert.equal(advance(book, guard, 0).senoresKikas, 0);
  const bribedWithMedal = advance(book, guard, 2);
  assert.equal(bribedWithMedal.inventory.includes('Medalla'), false);
  const captured = advance(book, guard, 1);
  assert.deepEqual(captured.inventory, []);
  assert.equal(captured.backpackLost, true);
  assert.equal(advance(book, captured, 0).endurance, 0);
});

test('El Cristal Explosivo ocupa una plaza de objeto especial y se gasta en el dique', () => {
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    166: { text: ['Anota el Cristal Explosivo como un Objeto Especial.'], choices: [{ to: '282' }, { to: '229' }] },
    282: { text: [], choices: [] },
    76: { text: [], choices: [{ to: '69', label: 'Usar el Cristal Explosivo' }, { to: '210' }] },
    69: { text: ['Tu vida y tu misión acaban aquí.'], choices: [] }
  } };
  const run = { ...newRun(book), phase: 'story', turn: 4, scene: '166', inventory: ['9 Petardos', 'Mapa de Varetta', 'Medalla', 'Sommerswerd'] };
  assert.equal(advance(book, run, 0), run);
  const changed = collectFind(book, run, 'senores:166:cristal:cambio:0');
  assert.deepEqual(changed.inventory, ['8 Petardos', 'Mapa de Varetta', 'Medalla', 'Sommerswerd', 'Cristal Explosivo']);
  assert.equal(advance(book, changed, 0).scene, '282');
  const fromExistingSave = { ...run, scene: '76', inventory: ['Espada'] };
  assert.equal(sceneForRun(book, fromExistingSave).choices[0].to, '69');
  const obsolete = { ...fromExistingSave, collectedFinds: ['senores:166:cristal'] };
  assert.deepEqual(sceneForRun(book, obsolete).choices.map(choice => choice.to), ['210']);
  const fatal = advance(book, { ...changed, scene: '76' }, 0);
  assert.equal(fatal.endurance, 0);
  assert.equal(fatal.inventory.includes('Cristal Explosivo'), false);
});

test('La defensa psíquica suma las disciplinas y aplica el daño al entrar', () => {
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    21: { text: ['Por cada Disciplina del Magnakai que poseas, incluyendo tus tres habilidades iniciales, suma 1 al número.'],
      choices: [{ to: '244' }, { to: '152' }] },
    152: { text: [], choices: [] },
    244: { text: ['Pierdes 4 puntos de Resistencia.'], choices: [] },
    267: { text: ['Pierdes 8 puntos de Resistencia.'], choices: [] },
    345: { text: ['Tu vida y tu misión acaban aquí.'], choices: [] }
  } };
  const run = { ...newRun(book), scene: '21', phase: 'story', endurance: 20, initialEndurance: 20,
    disciplines: ['Pantalla Psíquica', 'Medicina', 'Adivinación'] };
  const { bonus } = scriptedChance(book, run).buttons[0];
  assert.equal(bonus, 3);
  const wounded = resolveScriptedRoll(book, run, bonus, () => .35).run;
  assert.equal(wounded.scene, '244');
  assert.equal(wounded.endurance, 16);
  assert.deepEqual(applySceneEntry(book, wounded), wounded);
  const unharmed = resolveScriptedRoll(book, { ...run, tableRoll: 4 }, bonus, () => .05).run;
  assert.equal(unharmed.scene, '152');
  assert.equal(unharmed.endurance, 20);
  assert.equal(applySceneEntry(book, { ...run, scene: '267' }).endurance, 12);
  assert.equal(applySceneEntry(book, { ...run, scene: '345' }).endurance, 0);
});

test('Torgar retira el látigo entregado y resuelve la comida de la persecución una sola vez', () => {
  const book = { id: 'ls-10', mode: 'manual', scenes: {
    159: { text: ['Borra el Látigo de tu lista de Objetos Especiales.'] },
    250: { text: ['Tienes ahora que consumir una Comida o perder 3 puntos de RESISTENCIA.'] }
  } };
  const arrival = { scene: '159', turn: 9, endurance: 14, inventory: ['Látigo', '2 Comidas', 'Cuerda'],
    disciplines: ['Arte de Cazar'] };
  const after = applySceneEntry(book, arrival);
  assert.deepEqual(after.inventory, ['2 Comidas', 'Cuerda']);
  assert.equal(applySceneEntry(book, after), after);
  const atStop = { ...after, scene: '250', turn: 10 };
  assert.deepEqual(mealOptions(book, atStop), [{ id: 'ration', label: 'Comer una ración' }]);
  const eaten = takeMeal(book, atStop, 'ration');
  assert.deepEqual(eaten.inventory, ['Comida', 'Cuerda']);
  assert.deepEqual(mealOptions(book, eaten), []);
  assert.equal(takeMeal(book, { ...atStop, inventory: [] }, 'skip').endurance, 11);
});

test('Domar al ave duplica sus pérdidas y conserva las heridas del Kai', () => {
  const book = { id: 'ls-5', mode: 'manual', scenes: {
    240: { text: ['Itikar: DESTREZA EN EL COMBATE 17 RESISTENCIA 30'], choices: [{ to: '217', label: 'Continuar' }] },
    370: { text: ['Pierdes 3 puntos de RESISTENCIA.', 'Itikar: DESTREZA EN EL COMBATE 17 RESISTENCIA 30'],
      choices: [{ to: '217', label: 'Continuar' }] }
  } };
  const run = { turn: 6, scene: '370', combatSkill: 17, endurance: 20, inventory: ['Espada'], disciplines: [] };
  const entered = applySceneEntry(book, run);
  assert.equal(entered.endurance, 17);
  const encounter = combatEncounter(book, entered);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [7, 2]));
  const first = resolveBookCombat(entered, encounter, table);
  assert.equal(first.endurance, 15);
  assert.equal(combatStatus(first, encounter).enemyEndurance, 16);
});

test('La Piedra de la Ciencia conserva el premio, el Jakan roto y las heridas al reabrir', () => {
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    252: { text: ['Has ganado el torneo. Recibes un arco hecho de madera de roble y plata.'] },
    278: { text: ['Pierdes 3 puntos de RESISTENCIA.'] },
    335: { text: ['Suena un chasquido al partirse el jakan en dos.'] }
  } };
  const run = { turn: 6, scene: '252', endurance: 20, inventory: ['Jakan', 'Espada'] };
  const awarded = applySceneEntry(book, run);
  assert.deepEqual(awarded.inventory, ['Jakan', 'Espada', 'Arco de Plata de Duadon']);
  assert.equal(applySceneEntry(book, awarded), awarded);
  const failed = applySceneEntry(book, { ...run, scene: '335' });
  assert.deepEqual(failed.inventory, ['Espada']);
  assert.equal(failed.endurance, 20);
  const injured = applySceneEntry(book, { ...run, scene: '278' });
  assert.equal(injured.endurance, 17);
  assert.equal(applySceneEntry(book, injured), injured);
});

test('La jaula de Barrakeesh permite las dos vías directas o resuelve la tabla por rango', () => {
  const targets = ['308', '319', '287', '240', '370', '257'];
  const book = { id: 'ls-5', mode: 'manual', scenes: {
    ...Object.fromEntries(targets.map(id => [id, { text: [], choices: [] }])),
    224: { text: ['Si has alcanzado el rango del Kai de Aspirante, suma 2 al número.'],
      choices: targets.map(to => ({ to, label: 'Continuar' })) }
  } };
  const run = { scene: '224', turn: 2, endurance: 20, inventory: [], disciplines: [] };
  for (const [value, expected] of [[0, '257'], [1, '370'], [3, '370'], [4, '240'], [7, '240'], [8, '287']]) {
    assert.equal(resolveScriptedRoll(book, run, 0, () => (value + .5) / 10).run.scene, expected);
  }
  const trained = { ...run, disciplines: ['Caza', 'Rastreo', 'Camuflaje', 'Curación', 'Sentido de Orientación', 'Sexto sentido'] };
  assert.equal(resolveScriptedRoll(book, trained, 2, () => .65).run.scene, '287');
  assert.deepEqual(scriptedChance(book, { ...trained, disciplines: ['Afinidad Animal'],
    inventory: ['Medallón de ónice'] }).directChoices, ['308', '319']);
});

test('En la pasarela de Barrakeesh un uno interrumpe el asalto antes de aplicar pérdidas', () => {
  const book = { id: 'ls-5', mode: 'manual', scenes: {
    357: { text: ['Centinela de la plataforma: DESTREZA EN EL COMBATE 15 RESISTENCIA 23'], choices: [
      { to: '293', label: 'Si obtienes un 1 en la Tabla de la Suerte, pierdes el equilibrio y caes.' },
      { to: '207', label: 'Registrar' }, { to: '224', label: 'Continuar' }
    ] }
  } };
  const run = { scene: '357', turn: 2, combatSkill: 17, endurance: 18, inventory: ['Espada'], disciplines: [] };
  const encounter = combatEncounter(book, run);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [7, 2]));
  const ordinary = resolveBookCombat(run, encounter, table, { random: () => .2 });
  assert.equal(ordinary.endurance, 16);
  assert.equal(ordinary.bookCombat.last.difference, 0);
  assert.equal(combatDestination(ordinary, encounter), null);
  const fallen = resolveBookCombat(run, encounter, table, { random: () => .1 });
  assert.equal(fallen.endurance, run.endurance);
  assert.equal(combatStatus(fallen, encounter).enemyEndurance, 23);
  assert.equal(combatDestination(fallen, encounter), '293');
});

test('La vagoneta de Maaken repone la mochila antes de guardar la comida', () => {
  const book = { id: 'ls-4', mode: 'manual', scenes: {
    167: { text: ['Te agrada descubrir una Mochila de minero y una Pala en el fondo.'] }
  } };
  const run = { scene: '167', turn: 9, endurance: 17, gold: 4, backpackLost: true, inventory: ['Espada'] };
  const recovered = applySceneEntry(book, run);
  assert.equal(recovered.backpackLost, false);
  assert.deepEqual(recovered.inventory, ['Espada', 'Comida']);
  assert.deepEqual(applySceneEntry(book, recovered), recovered);
  assert.deepEqual(collectFind(book, recovered, 'abismo:167:pala').inventory, ['Espada', 'Comida', 'Pala']);
});

test('El intento de calmar al reptil suma un punto por disciplina de Magnakai', () => {
  const choice = to => ({ to, label: 'Continuar' });
  const book = { id: 'ls-11', mode: 'manual', scenes: {
    13: { text: ['Añade 1 punto por cada Disciplina del Magnakai que poseas.'], choices: ['271', '199'].map(choice) },
    271: { text: [], choices: [] },
    199: { text: [], choices: [] }
  } };
  const run = { scene: '13', turn: 1, inventory: [], endurance: 20, disciplines: [
    'Control Animal', 'Medicina', 'Adivinación', 'Arte de Cazar', 'Sentido de Orientación', 'Concentración', 'Invisibilidad'
  ] };
  assert.equal(scriptedChance(book, run).buttons[0].bonus, 7);
  assert.equal(resolveScriptedRoll(book, run, 7, () => .1).run.scene, '271');
  assert.equal(resolveScriptedRoll(book, run, 7, () => .2).run.scene, '199');
});

test('El torneo de Quarlen exige dos coronas y cobra la entrada una sola vez', () => {
  const choice = to => ({ to, label: 'Continuar' });
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    5: { text: [], choices: ['141', '210'].map(choice) },
    141: { text: ['Una mujer recauda las dos Coronas de Oro que cuesta la entrada.'], choices: [] },
    210: { text: [], choices: [] }
  } };
  const run = { scene: '5', turn: 1, gold: 1, inventory: [], disciplines: [], endurance: 20 };
  assert.deepEqual(sceneForRun(book, run).choices.map(choice => choice.to), ['210']);
  assert.equal(advance(book, run, 0).scene, '210');
  const paid = advance(book, { ...run, gold: 4 }, 0);
  assert.equal(paid.scene, '141');
  assert.equal(paid.gold, 2);
  assert.equal(applySceneEntry(book, paid), paid);
});

test('El refugio de Prisioneros del Tiempo permite comer o perder resistencia una sola vez', () => {
  const book = { id: 'ls-11', mode: 'manual', scenes: {
    334: { text: ['Debes consumir una Comida o perder 3 puntos de RESISTENCIA.'] }
  } };
  const run = { scene: '334', turn: 5, endurance: 20, disciplines: ['Arte de Cazar'], inventory: [] };
  assert.deepEqual(mealOptions(book, run).map(option => option.id), ['skip']);
  const hungry = takeMeal(book, run, 'skip');
  assert.equal(hungry.endurance, 17);
  assert.equal(takeMeal(book, hungry, 'skip'), hungry);
  const fed = takeMeal(book, { ...run, inventory: ['2 Comidas'] }, 'ration');
  assert.deepEqual(fed.inventory, ['Comida']);
  assert.equal(fed.endurance, 20);
});

test('La catarata se lleva la mochila y la herida se cobra una vez', () => {
  const book = { id: 'ls-4', mode: 'manual', scenes: {
    94: { text: ['Has perdido la Mochila junto con todo su contenido.'] },
    158: { text: ['Pierdes 3 puntos de RESISTENCIA.', 'Has perdido la Mochila y todo su contenido.'] }
  } };
  const run = { scene: '158', turn: 8, endurance: 18, gold: 15, inventory: ['Espada', 'Pergamino', 'Pico', 'Comida'] };
  const washedAshore = applySceneEntry(book, run);
  assert.equal(washedAshore.endurance, 15);
  assert.equal(washedAshore.gold, 15);
  assert.equal(washedAshore.backpackLost, true);
  assert.deepEqual(washedAshore.inventory, ['Espada', 'Pergamino']);
  assert.deepEqual(applySceneEntry(book, washedAshore), washedAshore);
  assert.equal(applySceneEntry(book, { ...run, scene: '94' }).endurance, 18);
});

test('El Dogo de Vassagonia abre el desenlace que corresponde a la duración del combate', () => {
  const book = { id: 'ls-4', mode: 'manual', scenes: {
    36: { text: ['Dogo de Vassagonia: DESTREZA EN EL COMBATE 17 RESISTENCIA 25'],
      choices: ['155', '277'].map(to => ({ to, label: 'Continuar' })) }
  } };
  const run = { scene: '36', turn: 1, endurance: 20, combatSkill: 17, inventory: ['Espada'], disciplines: [] };
  const encounter = combatEncounter(book, run);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [9, 0]));
  const first = resolveBookCombat(run, encounter, table);
  const second = resolveBookCombat(first, encounter, table);
  assert.equal(combatDestination(second, encounter), null);
  assert.equal(combatDestination(resolveBookCombat(second, encounter, table), encounter), '155');
  const delayed = { ...second, bookCombat: { ...second.bookCombat, round: 3 } };
  assert.equal(combatDestination(resolveBookCombat(delayed, encounter, table), encounter), '277');
});

test('La metralla de la Intrépida descuenta la tirada y cuenta cero como diez', () => {
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    180: { text: ['El 0 es igual a 10. Pierdes resistencia por las heridas causadas por la metralla.'],
      choices: [{ to: '71', label: 'Continuar' }] },
    71: { text: [], choices: [] }
  } };
  const run = { scene: '180', turn: 4, endurance: 12, inventory: [], disciplines: [] };
  const wound = resolveScriptedRoll(book, run, 0, () => .3).run;
  assert.equal(wound.scene, '71');
  assert.equal(wound.endurance, 9);
  assert.equal(resolveScriptedRoll(book, run, 0, () => 0).run.endurance, 2);
  const fatal = resolveScriptedRoll(book, { ...run, endurance: 10 }, 0, () => 0).run;
  assert.equal(fatal.scene, '180');
  assert.equal(fatal.endurance, 0);
  assert.equal(scriptedChance(book, { ...run, tableRoll: 3 }), null);
});

test('El combate de Quarlen termina al reducir la resistencia de Roark a once', () => {
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    78: { text: ['Roark: DESTREZA EN EL COMBATE 24 RESISTENCIA 30'],
      choices: [{ to: '180', label: 'Si reduces los puntos de RESISTENCIA de Roark a 11 o menos, no prosigas el combate.' }] }
  } };
  const run = { scene: '78', turn: 1, endurance: 25, combatSkill: 20, inventory: ['Espada'], disciplines: [] };
  const encounter = combatEncounter(book, run);
  const combat = damage => Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [damage, 0]));
  const first = resolveBookCombat(run, encounter, combat(18));
  assert.equal(combatStatus(first, encounter).enemyEndurance, 12);
  assert.equal(combatDestination(first, encounter), null);
  const second = resolveBookCombat(first, encounter, combat(1));
  assert.equal(combatStatus(second, encounter).enemyEndurance, 11);
  assert.equal(combatDestination(second, encounter), '180');
  assert.equal(combatDestination({ ...second, endurance: 0 }, encounter), null);
});

test('El cruce de Maaken aplica la resistencia y el combate respeta los asaltos sin aire', () => {
  const choice = to => ({ to, label: 'Continuar' });
  const book = { id: 'ls-4', mode: 'manual', scenes: {
    343: { text: ['Con 20 puntos o más, añade 3 al número. Con 12 puntos o menos, resta 2.'], choices: ['194', '61'].map(choice) },
    194: { text: ['El 0 equivale a 10 para aguantar bajo el agua.', 'Pulpo gigante: DESTREZA EN EL COMBATE 16 RESISTENCIA 37',
      'Si superas lo que puedes aguantar bajo el agua, perderás 2 puntos adicionales.'], choices: [choice('32')] },
    61: { text: [], choices: [] }
  } };
  const run = { scene: '343', turn: 1, endurance: 20, combatSkill: 16, inventory: ['Espada'], disciplines: [], tableRoll: null };
  assert.equal(resolveScriptedRoll(book, run, 3, () => .4).run.scene, '61');
  assert.equal(resolveScriptedRoll(book, { ...run, endurance: 19 }, 0, () => .4).run.scene, '194');
  const fallen = resolveScriptedRoll(book, { ...run, endurance: 12 }, -2, () => .8).run;
  assert.equal(fallen.scene, '194');
  assert.equal(combatEncounter(book, fallen), null);
  const ready = resolveScriptedRoll(book, fallen, 0, () => .1).run;
  const drowning = combatEncounter(book, ready);
  assert.equal(drowning.breath, 1);
  assert.equal(combatEncounter(book, { ...ready, tableRoll: 0, disciplines: ['Poder mental sobre la materia'] }).breath, 12);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [1, 0]));
  const first = resolveBookCombat(ready, drowning, table);
  assert.equal(first.endurance, 12);
  assert.equal(resolveBookCombat(first, drowning, table).endurance, 10);
});

test('El vado del Xane aplica el rango, el terreno, la huida y la pérdida de un arma', () => {
  const choice = to => ({ to, label: to === '166' ? 'Si has alcanzado Guerrero del Kai' : 'Continuar' });
  const bandit = (skill, endurance) => ({
    text: [`Guerrero Bandido: DESTREZA EN EL COMBATE ${skill} RESISTENCIA ${endurance}`],
    choices: ['31', '146'].map(choice)
  });
  const book = { id: 'ls-4', mode: 'manual', scenes: {
    113: { choices: ['166', '14', '316', '232'].map(choice) },
    14: bandit(17, 28),
    316: bandit(16, 26),
    272: { text: [], choices: [{ to: '79', label: 'Has perdido 5 puntos de Resistencia y has perdido también un Arma.' }] },
    329: { text: ['Aquí acaban tu vida y tu misión.'] }
  } };
  const run = { scene: '113', turn: 4, endurance: 18, combatSkill: 20, inventory: ['Espada', 'Espada del Sol'], disciplines: [] };
  const ranks = count => ({ ...run, disciplines: Array(count).fill('Disciplina') });
  assert.deepEqual(sceneForRun(book, ranks(7)).choices.map(({ to }) => to), ['14', '316', '232']);
  assert.deepEqual(sceneForRun(book, ranks(8)).choices.map(({ to }) => to), ['166']);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [4, 1]));
  for (const [scene, enemySkill, enemyEndurance, penalty] of [['14', 17, 28, 0], ['316', 16, 26, 2]]) {
    const atFight = { ...run, scene, inventory: ['Espada'] };
    const encounter = combatEncounter(book, atFight);
    assert.equal(encounter.enemies[0].endurance, enemyEndurance);
    assert.equal(encounter.skillPenalty ?? 0, penalty);
    assert.deepEqual(combatEscapeDestinations(encounter), ['31']);
    const afterEscape = resolveBookCombat(atFight, encounter, table, { escape: true, random: () => 0 });
    assert.equal(afterEscape.endurance, 17);
    assert.equal(afterEscape.bookCombat.last.difference, 20 - enemySkill - penalty);
    assert.equal(combatStatus(afterEscape, encounter).enemyEndurance, enemyEndurance);
  }
  const swept = applySceneEntry(book, { ...run, scene: '272' });
  assert.equal(swept.endurance, 13);
  assert.deepEqual(swept.inventory, ['Espada del Sol']);
  assert.equal(applySceneEntry(book, swept), swept);
  const choiceOfWeapon = applySceneEntry(book, { ...run, scene: '272', inventory: ['Espada', 'Maza', 'Escudo'] });
  assert.deepEqual(brokenWeaponOptions(book, choiceOfWeapon), ['Espada', 'Maza']);
  const selected = discardBrokenWeapon(book, choiceOfWeapon, 'Maza');
  assert.deepEqual(selected.inventory, ['Espada', 'Escudo']);
  assert.deepEqual(brokenWeaponOptions(book, selected), []);
  assert.equal(applySceneEntry(book, { ...swept, scene: '329' }).endurance, 0);
});

test('Maaken distingue el puntal, la retirada tras el primer guardián y los dos ramales', () => {
  const choice = (to, label = 'Continuar') => ({ to, label });
  const guards = [
    'Guardián del Túnel 1: DESTREZA EN EL COMBATE 16 RESISTENCIA 22',
    'Guardián del Túnel 2: DESTREZA EN EL COMBATE 15 RESISTENCIA 21'
  ];
  const fork = { choices: [choice('60', 'Si posees Sexto Sentido o Rastreo'), choice('199'), choice('208')] };
  const book = { id: 'ls-4', mode: 'manual', scenes: {
    173: { text: [], choices: [choice('275', 'Si posees la Sommerswerd'), choice('143'), choice('179')] },
    143: { text: guards, choices: [choice('87'), choice('230')] },
    179: { text: [], choices: [] },
    275: { text: ['Pierdes 1 punto de Resistencia.'], choices: [] },
    224: fork, 87: fork
  } };
  const run = { scene: '173', turn: 4, gold: 0, endurance: 20, combatSkill: 20, disciplines: [], inventory: ['Espada'] };
  const tool = { ...run, inventory: ['Espada', 'Pico', 'Pala'] };
  assert.equal(resolveScriptedRoll(book, run, 0, () => .6).run.scene, '143');
  assert.equal(resolveScriptedRoll(book, tool, 2, () => .5).run.scene, '179');
  const saved = resolveScriptedRoll(book, { ...tool, tableRoll: 0 }, 2, () => .99);
  assert.equal(saved.raw, null);
  assert.equal(saved.run.scene, '143');
  const sword = { ...run, inventory: ['Sommerswerd'] };
  assert.equal(scriptedChance(book, sword), null);
  const crushed = advance(book, sword, 0);
  assert.equal(crushed.scene, '275');
  assert.equal(crushed.endurance, 19);
  assert.equal(applySceneEntry(book, crushed), crushed);
  const encounter = combatEncounter(book, saved.run);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [30, 0]));
  assert.equal(combatStatus(saved.run, encounter).canEscapeFreely, false);
  const victory = resolveBookCombat(saved.run, encounter, table);
  assert.equal(combatStatus(victory, encounter).canEscapeFreely, true);
  assert.equal(combatStatus(resolveBookCombat(victory, encounter, table), encounter).won, true);
  for (const scene of ['87', '224']) {
    assert.deepEqual(sceneForRun(book, { ...run, scene }).choices.map(({ to }) => to), ['199', '208']);
    assert.deepEqual(sceneForRun(book, { ...run, scene, disciplines: ['Rastreo'] }).choices.map(({ to }) => to), ['60']);
  }
});

test('La pasarela de Maaken aplica Caza o el rango de Guardián y conserva el botín', () => {
  const choice = (to, label = 'Continuar') => ({ to, label });
  const book = { id: 'ls-4', mode: 'manual', scenes: {
    335: { choices: [choice('35', 'Con Camuflaje'), choice('317'), choice('147')] },
    35: { text: ['Con Caza o el rango de Guardián, añade 3.'], choices: [choice('147'), choice('231')] },
    147: { text: ['Guardián del Puente: DESTREZA EN EL COMBATE 14 RESISTENCIA 23'], choices: [choice('280')] },
    231: { text: ['Al registrarlo encuentras:'], choices: [choice('348')] },
    280: { text: ['Das la vuelta al cuerpo del Guardián.'], choices: [choice('348')] }
  } };
  const run = { scene: '35', turn: 8, gold: 49, endurance: 20, combatSkill: 16,
    disciplines: [], inventory: ['Maza', 'Daga', '7 Comidas'], collectedFinds: [] };
  assert.deepEqual(sceneForRun(book, { ...run, scene: '335' }).choices.map(({ to }) => to), ['147']);
  assert.deepEqual(sceneForRun(book, { ...run, scene: '335', disciplines: ['Camuflaje', 'Poder Mental sobre la Materia'] })
    .choices.map(({ to }) => to), ['35', '317']);
  const six = ['Camuflaje', 'Curación', 'Rastreo', 'Sexto Sentido', 'Ataque Psíquico', 'Defensa Psíquica'];
  assert.equal(scriptedChance(book, { ...run, disciplines: six }).buttons[0].bonus, 0);
  const withBoth = { ...run, disciplines: [...six, 'Caza'], tableRoll: 5 };
  const result = resolveScriptedRoll(book, withBoth, 3, () => 0);
  assert.equal(result.raw, null);
  assert.equal(result.run.scene, '231');
  const failed = resolveScriptedRoll(book, run, 0, () => .7).run;
  assert.equal(failed.scene, '147');
  const encounter = combatEncounter(book, failed);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [4, 3]));
  const first = resolveBookCombat(failed, encounter, table);
  assert.equal(first.endurance, 20);
  assert.equal(resolveBookCombat(first, encounter, table).endurance, 17);
  const found = collectFind(book, result.run, 'abismo:231:oro');
  assert.equal(found.gold, 50);
  assert.equal(collectFind(book, found, 'abismo:231:oro'), found);
  const packed = collectFind(book, found, 'abismo:231:comida');
  assert.ok(packed.inventory.includes('8 Comidas'));
  const replaced = collectFind(book, packed, 'abismo:231:espada:cambio:Daga');
  assert.deepEqual(replaced.inventory, ['Maza', '8 Comidas', 'Espada']);
});

test('El diálogo de Ruanon filtra por equipo y rango y devuelve solo la espada del capitán', () => {
  const choice = (to, label = 'Continuar') => ({ to, label });
  const sword = 'Espada del capitán';
  const swordChoices = [choice('327', 'Si posees la espada del capitán'), choice('289')];
  const book = { id: 'ls-4', mode: 'manual', scenes: {
    318: { text: [], choices: [choice('279', 'Si posees un Pergamino'), choice('57')] },
    57: { text: [], choices: swordChoices },
    279: { text: [], choices: swordChoices },
    327: { text: ['Sacas la espada y se la ofreces al Capitán.'], choices: [choice('289')] },
    289: { text: [], choices: [choice('255', 'Si has alcanzado el nivel de entrenamiento de Guerrero'), choice('5'), choice('86')] }
  } };
  const run = { scene: '318', turn: 8, gold: 2, endurance: 20, combatSkill: 16, disciplines: [], inventory: ['Espada'] };
  const exits = state => sceneForRun(book, state).choices.map(({ to }) => to);
  assert.deepEqual(exits(run), ['57']);
  assert.deepEqual(exits({ ...run, inventory: ['Pergamino'] }), ['279']);
  for (const scene of ['57', '279']) {
    assert.deepEqual(exits({ ...run, scene }), ['289']);
    assert.deepEqual(exits({ ...run, scene, inventory: ['Espada del Capitán D’Val'] }), ['327']);
  }
  const returned = advance(book, { ...run, scene: '327', inventory: ['Espada', sword, 'Pergamino'] }, 0);
  assert.equal(returned.scene, '289');
  assert.deepEqual(returned.inventory, ['Espada', 'Pergamino']);
  assert.deepEqual(exits(returned), ['5', '86']);
  const trained = ['Camuflaje', 'Caza', 'Curación', 'Rastreo', 'Sexto sentido', 'Ataque psíquico', 'Defensa psíquica', 'Control Animal'];
  assert.deepEqual(exits({ ...returned, disciplines: trained.slice(0, 7) }), ['5', '86']);
  assert.deepEqual(exits({ ...returned, disciplines: trained }), ['255', '5', '86']);
});

test('El combate de la barricada admite retirada y conserva el estado de una ronda anterior', () => {
  const book = { id: 'ls-4', mode: 'manual', scenes: {
    186: { text: ['Guerrero de Vassagonia: DESTREZA EN EL COMBATE 18 RESISTENCIA 25'],
      choices: [{ to: '66', label: 'Eludir el combate' }, { to: '243', label: 'Seguir tras vencer' }] }
  } };
  const run = { scene: '186', turn: 4, endurance: 20, combatSkill: 24, disciplines: [], inventory: ['Espada'] };
  const encounter = combatEncounter(book, run);
  assert.equal(combatStatus(run, encounter).enemyEndurance, 25);
  assert.equal(combatStatus(run, encounter).canEscape, true);
  assert.deepEqual(combatEscapeDestinations(encounter), ['66']);
  assert.deepEqual(encounter.victories, ['243']);
  const old = { ...run, combat: { scene: '186', turn: 4, enemy: 7, received: 1, dealt: 6 } };
  assert.equal(combatStatus(old, encounter).round, 1);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [8, 2]));
  const escaped = resolveBookCombat(old, encounter, table, { escape: true });
  assert.equal(escaped.endurance, 18);
  assert.equal(combatStatus(escaped, encounter).enemyEndurance, 7);
  const victory = resolveBookCombat(old, encounter, table);
  assert.equal(combatStatus(victory, encounter).won, true);
  assert.equal(combatStatus(victory, encounter).canEscape, false);
});

test('Las salidas del campo respetan el rango de Aspirante y el combate del torreón requiere victoria', () => {
  const training = { text: [], choices: [
    { to: '111', label: 'Si has alcanzado el nivel de entrenamiento de Aspirante' },
    { to: '43', label: 'Si aún no tienes ese rango' }
  ] };
  const book = { id: 'ls-4', mode: 'manual', scenes: {
    209: training, 344: training,
    310: { text: ['Guerrero de Vassagonia: DESTREZA EN EL COMBATE 18 RESISTENCIA 25'],
      choices: [{ to: '24', label: 'Si vences' }] }
  } };
  const five = ['Camuflaje', 'Caza', 'Curación', 'Rastreo', 'Sexto sentido'];
  const run = { scene: '310', turn: 4, endurance: 20, combatSkill: 24, disciplines: five, inventory: ['Espada'] };
  for (const scene of ['209', '344']) {
    assert.deepEqual(sceneForRun(book, { ...run, scene }).choices.map(({ to }) => to), ['43']);
    assert.deepEqual(sceneForRun(book, { ...run, scene, disciplines: [...five, 'Control Animal'] })
      .choices.map(({ to }) => to), ['111']);
  }
  const encounter = combatEncounter(book, run);
  assert.deepEqual(encounter.victories, ['24']);
  assert.equal(combatStatus(run, encounter).canEscape, false);
  const restored = { ...run, combat: { scene: '310', turn: 4, enemy: 7, received: 2, dealt: 18 } };
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [8, 2]));
  assert.equal(combatStatus(restored, encounter).round, 1);
  const won = resolveBookCombat(restored, encounter, table);
  assert.equal(combatStatus(won, encounter).won, true);
  assert.equal(combatStatus(won, encounter).round, 2);
});

test('La reacción del campo combina los dos bonos y conserva una tirada guardada', () => {
  const book = { id: 'ls-4', mode: 'manual', scenes: {
    43: { text: ['Si tienes Poder Mental Sobre la Materia, añade 1. Con Caza o Sexto Sentido, añade 2.'],
      choices: [{ to: '262', label: 'Entre 0 y 6' }, { to: '111', label: '7 o más' }] }
  } };
  const run = { scene: '43', turn: 2, endurance: 20, gold: 0, inventory: [], disciplines: ['Caza', 'Sexto Sentido'] };
  assert.equal(scriptedChance(book, run).buttons[0].bonus, 2);
  assert.equal(scriptedChance(book, { ...run, disciplines: ['Maestría en el Manejo de Armas'] }).buttons[0].bonus, 1);
  assert.equal(resolveScriptedRoll(book, run, 2, () => .4).run.scene, '262');
  const saved = { ...run, disciplines: [...run.disciplines, 'Dominio sobre las armas'], tableRoll: 4 };
  assert.equal(scriptedChance(book, saved).buttons[0].bonus, 3);
  const result = resolveScriptedRoll(book, saved, 3, () => assert.fail('No debe volver a tirar'));
  assert.equal(result.raw, null);
  assert.equal(result.run.scene, '111');
  assert.equal(result.run.last.roll, 7);
});

test('La defensa del recinto resuelve los límites de asaltos y admite victoria temprana', () => {
  const dogos = rounds => ({ text: ['Dogos de Vassagonia: DESTREZA EN EL COMBATE 17 RESISTENCIA 30'],
    choices: [{ to: '311', label: `Si sigues con vida tras ${rounds} asaltos o has vencido` }] });
  const book = { id: 'ls-4', mode: 'manual', scenes: {
    193: dogos(2), 260: dogos(3),
    90: { text: ['Jinete enemigo: DESTREZA EN EL COMBATE 17 RESISTENCIA 24'],
      choices: [{ to: '249', label: 'Si vences' }] }
  } };
  const base = { turn: 4, endurance: 20, combatSkill: 23, inventory: ['Espada'], disciplines: [] };
  const steady = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [1, 1]));
  const decisive = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [30, 0]));
  assert.deepEqual(combatEncounter(book, { ...base, scene: '90' }).victories, ['249']);
  for (const [scene, limit] of [['193', 2], ['260', 3]]) {
    let run = { ...base, scene };
    const combat = combatEncounter(book, run);
    const won = resolveBookCombat(run, combat, decisive);
    assert.equal(combatStatus(won, combat).won, true);
    assert.deepEqual(combat.victories, ['311']);
    for (let round = 1; round <= limit; round++) {
      run = resolveBookCombat(run, combat, steady);
      assert.equal(combatDestination(run, combat), round === limit ? '311' : null);
    }
  }
});

test('El duelo de la barricada recupera el dominio del arma en el tercer asalto', () => {
  const book = { id: 'ls-4', mode: 'manual', scenes: {
    153: { text: ['Guerrero de Vassagonia: DESTREZA EN EL COMBATE 17 RESISTENCIA 26'],
      choices: [{ to: '174', label: 'Si vences' }] }
  } };
  const run = { scene: '153', turn: 4, combatSkill: 20, endurance: 26, inventory: ['Espada'], weaponMastery: 'Espada',
    disciplines: ['Dominio en el manejo de armas'] };
  const encounter = combatEncounter(book, run);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [1, 1]));
  assert.deepEqual(encounter.victories, ['174']);
  const first = resolveBookCombat(run, encounter, table);
  assert.equal(first.bookCombat.last.difference, -1);
  const second = resolveBookCombat(first, encounter, table);
  assert.equal(second.bookCombat.last.difference, -1);
  const third = resolveBookCombat(second, encounter, table);
  assert.equal(third.bookCombat.last.difference, 5);
});

test('El capitán del torreón permite huir tras dos asaltos y su ataque psíquico depende de la defensa', () => {
  const book = { id: 'ls-4', mode: 'manual', scenes: {
    77: { text: ['Capitán de Vassagonia: DESTREZA EN EL COMBATE 22 RESISTENCIA 28'],
      choices: [{ to: '98', label: 'Eludir el combate' }, { to: '10', label: 'Si vences' }] }
  } };
  const state = { scene: '77', turn: 4, combatSkill: 22, endurance: 30, inventory: ['Espada'],
    disciplines: ['Ataque Psíquico'] };
  const encounter = combatEncounter(book, state);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [1, 1]));
  const first = resolveBookCombat(state, encounter, table);
  assert.equal(first.bookCombat.last.difference, 0);
  assert.equal(first.endurance, 28);
  assert.equal(combatStatus(first, encounter).canEscape, false);
  const second = resolveBookCombat(first, encounter, table);
  assert.equal(combatStatus(second, encounter).canEscape, true);
  const protectedState = { ...state, disciplines: [...state.disciplines, 'Defensa Psíquica'] };
  assert.equal(resolveBookCombat(protectedState, encounter, table).endurance, 29);
});

test('La huida por la azotea distingue la munición, el rango y las heridas de la montura', () => {
  const scene = (text, targets) => ({ text: [text], choices: targets.map(to => ({ to, label: 'Continuar' })) });
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    240: { text: [], choices: [{ to: '310', label: 'Si tienes un Arco y deseas usarlo' }, { to: '92' }, { to: '178' }] },
    92: scene('Si posees Invisibilidad, añade 3 al número elegido.', ['189', '65']),
    178: scene('Si has completado el Círculo de la Ciencia de Fuego podrás mejorar la tirada.', ['158', '11']),
    257: scene('Si tienes rango de Archimaestro, suma 4 a ese número.', ['333', '112']),
    333: scene('Te embiste con el pico y pierdes 4 puntos de Resistencia.', ['36'])
  } };
  const run = { scene: '240', turn: 2, endurance: 30, combatSkill: 25, gold: 0, disciplines: [], inventory: ['Espada'] };
  assert.deepEqual(sceneForRun(book, run).choices.map(option => option.to), ['92', '178']);
  const equipped = { ...run, inventory: ['Arco', 'Carcaj', '2 Flechas'] };
  const shot = advance(book, equipped, 0);
  assert.equal(shot.scene, '310');
  assert.deepEqual(shot.inventory, ['Arco', 'Carcaj', '1 Flecha']);
  const ranked = ['Invisibilidad', 'Control Animal', 'Maestría en el Manejo de Armas', 'Arte de Cazar',
    'Sentido de Orientación', 'Medicina', 'Adivinación', 'Concentración', 'Pantalla Psíquica'];
  for (const [from, disciplines, roll, to] of [
    ['92', [], 6, '189'], ['92', ranked.slice(0, 7), 2, '65'],
    ['178', ranked.slice(0, 8), 6, '158'], ['178', ranked, 4, '11'],
    ['257', [], 4, '333'], ['257', ranked, 1, '112']
  ]) {
    const state = { ...run, scene: from, disciplines, tableRoll: roll };
    const [{ bonus }] = scriptedChance(book, state).buttons;
    const resolved = resolveScriptedRoll(book, state, bonus, () => assert.fail('Conserva la tirada guardada'));
    assert.equal(resolved.run.scene, to);
  }
  const hurt = applySceneEntry(book, { ...run, scene: '333' });
  assert.equal(hurt.endurance, 26);
  assert.equal(applySceneEntry(book, hurt).endurance, 26);
});

test('Las entradas de Aarnak distinguen el rango y mantienen las Kikas separadas del oro', () => {
  const choice = (to, label = 'Continuar') => ({ to, label });
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    10: { text: [], choices: [choice('127', 'Si tienes Arte de Cazar y rango de Principal'), choice('301')] },
    162: { text: [], choices: [choice('43', 'Si tienes algunas Kikas'), choice('27')] },
    221: { text: [], choices: [choice('108', 'Si tienes algunas Kikas'), choice('281')] },
    43: { text: ['Borra la mitad de las Kikas.'], choices: [choice('346')] },
    108: { text: ['Centinela Giak de Aarnak: DESTREZA EN EL COMBATE 17 RESISTENCIA 20'],
      choices: [choice('52', 'Si ganas el combate')] }
  } };
  const state = { scene: '10', turn: 3, endurance: 32, gold: 18, inventory: [], disciplines: [] };
  const disciplines = ['Medicina', 'Arte de Cazar', 'Invisibilidad', 'Control Animal', 'Concentración', 'Adivinación'];
  assert.deepEqual(sceneForRun(book, { ...state, disciplines: disciplines.slice(0, 5) }).choices.map(x => x.to), ['301']);
  assert.deepEqual(sceneForRun(book, { ...state, disciplines }).choices.map(x => x.to), ['127']);
  for (const [scene, bribe, order] of [['162', '43', '27'], ['221', '108', '281']]) {
    assert.deepEqual(sceneForRun(book, { ...state, scene }).choices.map(x => x.to), [order]);
    assert.deepEqual(sceneForRun(book, { ...state, scene, senoresKikas: 7 }).choices.map(x => x.to), [bribe, order]);
  }
  const paid = applySceneEntry(book, { ...state, scene: '43', senoresKikas: 7 });
  assert.equal(paid.senoresKikas, 4);
  assert.equal(paid.gold, 18);
  assert.equal(applySceneEntry(book, paid).senoresKikas, 4);
  const rejected = applySceneEntry(book, { ...state, scene: '108', senoresKikas: 7 });
  assert.equal(rejected.senoresKikas, 7);
  assert.deepEqual(combatEncounter(book, rejected).victories, ['52']);
});

test('El Lajakeka conserva la comida, las tiradas guardadas y la apuesta en Kikas', () => {
  const choice = (to, label = 'Continuar') => ({ to, label });
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    61: { text: ['Decide cuántas Kikas vas a apostar.'], choices: [choice('265'), choice('225')] },
    144: { text: ['Debes tomar una Comida o perder 3 puntos de Resistencia.'],
      choices: [choice('273', 'Si tienes Control Animal y rango de Mentor'), choice('98')] },
    273: { text: ['Con Arte de Cazar y Sentido de Orientación, añade 2.'],
      choices: [choice('59'), choice('23')] }
  } };
  const run = { scene: '61', turn: 4, endurance: 30, initialEndurance: 30, gold: 18, senoresKikas: 25,
    inventory: ['1 Comida'], disciplines: ['Arte de Cazar', 'Sentido de Orientación'] };
  assert.equal(resolveScriptedRoll(book, run, 9), null);
  assert.equal(resolveScriptedRoll(book, run, 26), null);
  assert.equal(advance(book, run, 0).scene, '254');
  const wager = resolveScriptedRoll(book, run, 10).run;
  assert.equal(wager.senoresKikas, 25);
  assert.equal(advance(book, wager, 0).senoresKikas, 35);
  assert.equal(advance(book, wager, 1).senoresKikas, 15);
  assert.equal(advance(book, wager, 0).gold, 18);
  const cabin = { ...run, scene: '144' };
  assert.deepEqual(sceneForRun(book, cabin).choices, []);
  const rations = mealOptions(book, cabin);
  assert.equal(rations.length, 1);
  assert.equal(rations.some(option => option.id === 'hunt'), false);
  assert.deepEqual(sceneForRun(book, takeMeal(book, cabin, rations[0].id)).choices.map(option => option.to), ['98']);
  const alarm = { ...run, scene: '273', tableRoll: 3 };
  const [{ bonus }] = scriptedChance(book, alarm).buttons;
  assert.equal(bonus, 2);
  assert.equal(resolveScriptedRoll(book, alarm, bonus, () => assert.fail('Conserva la tirada guardada')).run.scene, '23');
});

test('Los disparos del torreón y el patio aplican Maestría a la tirada guardada', () => {
  const shot = destinations => ({
    text: ['Si posees la disciplina de Maestría con las Armas, añade 2 al número obtenido.'],
    choices: destinations.map(to => ({ to, label: 'Continuar' }))
  });
  const book = { id: 'ls-4', mode: 'manual', scenes: {
    207: shot(['336', '218']), 249: shot(['153', '323', '39']),
    262: { text: ['Tu vida y tu misión terminan aquí.'], choices: [] }
  } };
  const base = { turn: 2, endurance: 20, gold: 0, inventory: ['Espada'], disciplines: [] };
  for (const [scene, raw, mastered, target] of [
    ['207', 4, false, '336'], ['207', 3, true, '218'], ['249', 3, false, '153'],
    ['249', 2, true, '323'], ['249', 6, true, '39']
  ]) {
    const run = { ...base, scene, tableRoll: raw, disciplines: mastered ? ['Maestría en el Manejo de Armas'] : [] };
    const [{ bonus }] = scriptedChance(book, run).buttons;
    assert.equal(bonus, mastered ? 2 : 0);
    const result = resolveScriptedRoll(book, run, bonus, () => assert.fail('No debe volver a tirar'));
    assert.equal(result.raw, null);
    assert.equal(result.run.scene, target);
    assert.equal(result.run.tableRoll, null);
    assert.deepEqual(result.run.inventory, base.inventory);
  }
  assert.equal(applySceneEntry(book, { ...base, scene: '262' }).endurance, 0);
});

test('Las provisiones de las dos entradas de Maaken se agotan de forma independiente', () => {
  const book = { id: 'ls-4', mode: 'manual', scenes: {
    79: { text: ['El embalaje contiene cinco Antorchas y una caja de Yesca.'], choices: [{ to: '117' }] },
    123: { text: ['Hay seis antorchas y una caja de yescas.'], choices: [{ to: '315' }] }
  } };
  const run = { scene: '79', turn: 1, endurance: 20, gold: 0, inventory: ['Espada', '2 Comidas'], collectedFinds: [] };
  const supplied = Array.from({ length: 5 }).reduce((current, _, index) =>
    collectFind(book, current, `abismo:79:antorcha:${index + 1}`), run);
  assert.equal(supplied.inventory.filter(item => item === 'Antorcha').length, 5);
  assert.equal(collectFind(book, supplied, 'abismo:79:antorcha:6'), supplied);
  const full = collectFind(book, supplied, 'abismo:79:yescas');
  assert.ok(full.inventory.includes('Caja de Yescas'));
  assert.equal(availableFinds(book, full).length, 0);
  const second = { ...supplied, scene: '123', inventory: ['Espada'] };
  assert.ok(collectFind(book, second, 'abismo:123:antorcha:1').inventory.includes('Antorcha'));
});

test('El cobertizo de Maaken cobra dos espacios por cada herramienta grande', () => {
  const book = { id: 'ls-4', mode: 'manual', scenes: {
    213: { text: ['El Pico y la Pala ocupan el mismo espacio que dos Objetos de la Mochila.'] }
  } };
  const run = { scene: '213', inventory: ['Espada', '6 Comidas'], gold: 0 };
  const afterPick = collectFind(book, run, 'abismo:213:pico');
  assert.deepEqual(afterPick.inventory, ['Espada', '6 Comidas', 'Pico']);
  assert.deepEqual(availableFinds(book, afterPick).map(find => find.id), ['abismo:213:hacha']);
  assert.equal(collectFind(book, afterPick, 'abismo:213:pala'), afterPick);
});

test('La daga de Torgar separa los dos combates con Halgar y la herida solo se aplica una vez', () => {
  const choice = to => ({ to, label: 'Continuar' });
  const halgar = 'Halgar: DESTREZA EN EL COMBATE 24 RESISTENCIA 30';
  const book = { id: 'ls-10', mode: 'manual', scenes: {
    267: { text: ['Si posees Arte de Cazar, suma 3 al número.'], choices: ['208', '33'].map(choice) },
    208: { text: ['Pierdes 2 puntos de RESISTENCIA.', halgar], choices: [choice('145')] },
    33: { text: [halgar], choices: [choice('145')] }
  } };
  const run = { scene: '267', turn: 12, inventory: ['Arco'], disciplines: ['Arte de Cazar'], endurance: 20 };
  assert.equal(scriptedChance(book, run).buttons[0].bonus, 3);
  assert.equal(resolveScriptedRoll(book, run, 3, () => .11).run.scene, '208');
  assert.equal(resolveScriptedRoll(book, run, 3, () => .21).run.scene, '33');
  const injured = applySceneEntry(book, { ...run, scene: '208' });
  assert.equal(injured.endurance, 18);
  assert.equal(applySceneEntry(book, injured), injured);
  for (const scene of ['208', '33']) {
    const encounter = combatEncounter(book, { ...run, scene });
    assert.deepEqual(encounter.enemies, [{ name: 'Halgar', skill: 24, endurance: 30 }]);
    assert.deepEqual(encounter.victories, ['145']);
    assert.deepEqual(combatEscapeDestinations(encounter), []);
  }
});

test('La caída de Torgar resta tres puntos por visita y conserva la pérdida al reabrir', () => {
  const book = { id: 'ls-10', mode: 'manual', scenes: {
    134: { text: ['Pierdes 3 puntos de RESISTENCIA.'] }
  } };
  const run = { scene: '134', turn: 12, endurance: 5 };
  const injured = applySceneEntry(book, run);
  assert.equal(injured.endurance, 2);
  assert.equal(applySceneEntry(book, injured), injured);
  assert.equal(applySceneEntry(book, { ...injured, turn: 13 }).endurance, 0);
});

test('Torgar aplica la herida de los akataces una vez por visita y admite una herida mortal', () => {
  const book = { id: 'ls-10', mode: 'manual', scenes: {
    77: { text: ['Pierdes 5 puntos de RESISTENCIA.'] },
    254: { text: ['Pierdes 6 puntos de RESISTENCIA.'] }
  } };
  const caught = { turn: 12, endurance: 11 };
  for (const [scene, loss] of [['77', 5], ['254', 6]]) {
    const injured = applySceneEntry(book, { ...caught, scene });
    assert.equal(injured.endurance, caught.endurance - loss);
    const restored = JSON.parse(JSON.stringify(injured));
    assert.equal(applySceneEntry(book, restored), restored);
    assert.equal(applySceneEntry(book, { ...injured, turn: 13, endurance: loss }).endurance, 0);
  }
});

test('Los combates de Torgar usan los rivales impresos, la retirada y las bonificaciones del tramo', () => {
  const combat = (name, skill, endurance, ...targets) => ({
    text: [`${name}: DESTREZA EN EL COMBATE ${skill} RESISTENCIA ${endurance}`],
    choices: targets.map(to => ({ to, label: 'Continuar' }))
  });
  const book = { id: 'ls-10', mode: 'manual', scenes: {
    23: combat('Guerrillero montado', 17, 24, '239'),
    118: combat('Guerrilleros Montados', 28, 32, '39', '239'),
    132: combat('Guerrilleros', 24, 36, '23', '170'),
    170: combat('Guerrillero Montado', 17, 24, '239'),
    216: combat('Guerrilleros', 24, 36, '23', '170'),
    254: combat('Akataces', 27, 43, '220')
  } };
  const current = { turn: 4, endurance: 30, combatSkill: 28, inventory: ['Espada'], disciplines: [] };
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [3, 1]));
  for (const [scene, victory, retreat] of [
    ['23', '239', null], ['118', '239', '39'], ['132', '170', '23'],
    ['170', '239', null], ['216', '170', '23'], ['254', '220', null]
  ]) {
    const encounter = combatEncounter(book, { ...current, scene });
    assert.deepEqual(encounter.victories, [victory]);
    assert.deepEqual(combatEscapeDestinations(encounter), retreat ? [retreat] : []);
    assert.equal(combatStatus({ ...current, scene }, encounter).canEscape, retreat === '23');
  }
  const mounted = { ...current, scene: '118', disciplines: ['Control Animal'] };
  const riders = combatEncounter(book, mounted);
  const previous = { ...mounted, combat: { scene: '118', turn: 4, enemy: 9, received: 1, dealt: 3 } };
  assert.equal(combatStatus(previous, riders).enemyEndurance, 9);
  assert.equal(resolveBookCombat(previous, riders, table).bookCombat.round, 2);
  assert.equal(combatStatus({ ...previous, combat: { ...previous.combat, enemy: 0 } }, riders).won, true);
  assert.equal(combatStatus({ ...previous, turn: 5 }, riders).enemyEndurance, 32);
  const first = resolveBookCombat(mounted, riders, table);
  assert.equal(first.bookCombat.last.difference, 2);
  assert.equal(combatStatus(first, riders).canEscape, false);
  assert.equal(resolveBookCombat(first, riders, table, { escape: true }), first);
  const second = resolveBookCombat(first, riders, table);
  assert.equal(combatStatus(second, riders).canEscape, true);
  const retreat = resolveBookCombat(second, riders, table, { escape: true });
  assert.equal(retreat.endurance, second.endurance - 1);
  assert.equal(retreat.bookCombat.last.dealt, 0);
  assert.equal(combatStatus(resolveBookCombat(second, riders, table), riders).canEscape, false);

  const akataces = { ...current, scene: '254', combatSkill: 27 };
  const atLeast = ['Acometida Psíquica'];
  const spirit = [...atLeast, 'Pantalla Psíquica', 'Concentración', 'Adivinación'];
  for (const [disciplines, surge, bonus] of [
    [[], false, 0], [['Ataque Psíquico'], false, 4], [atLeast, false, 4], [atLeast, true, 8],
    [spirit, false, 6], [spirit, true, 12]
  ]) {
    const run = { ...akataces, disciplines };
    const round = resolveBookCombat(run, combatEncounter(book, run), table, { surge });
    assert.equal(round.bookCombat.last.difference, bonus);
    assert.equal(round.bookCombat.last.received, surge ? 3 : 1);
  }
});

test('Los combates de la estepa conservan la resistencia de cada rival y admiten Acometida', () => {
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [3, 1]));
  for (const [scene, name, enemyHealth] of [['72', 'Yoacor Herido', 37], ['225', 'Yoacor', 40]]) {
    const book = { id: 'ls-11', mode: 'manual', scenes: { [scene]: {
      text: [`${name}: DESTREZA EN EL COMBATE 30 RESISTENCIA ${enemyHealth}`],
      choices: [{ to: '56', label: 'Si vences en la pelea' }]
    } } };
    const run = { scene, turn: 1, endurance: 25, combatSkill: 30, inventory: ['Espada'],
      disciplines: ['Ataque Psíquico', 'Acometida Psíquica'] };
    const encounter = combatEncounter(book, run);
    assert.equal(combatStatus(run, encounter).enemyEndurance, enemyHealth);
    assert.equal(combatStatus(run, encounter).canEscape, false);
    const normal = resolveBookCombat(run, encounter, table);
    assert.equal(normal.bookCombat.last.difference, 0);
    assert.equal(normal.endurance, 24);
    const surge = resolveBookCombat(run, encounter, table, { surge: true });
    assert.equal(surge.bookCombat.last.difference, 4);
    assert.equal(surge.endurance, 22);
    const old = { ...run, combat: { scene, turn: 1, enemy: 2, received: 1, dealt: 3 } };
    const victory = resolveBookCombat(old, encounter, table);
    assert.equal(combatStatus(victory, encounter).won, true);
    assert.deepEqual(encounter.victories, ['56']);
  }
});

test('El disparo de la estepa exige munición y consume una sola flecha', () => {
  const book = { id: 'ls-11', mode: 'manual', scenes: {
    184: { text: [], choices: [
      { to: '72', label: 'Si tienes un Arco y deseas emplearlo, pasa al 72.' },
      { to: '225', label: 'En caso contrario, pasa al 225.' }
    ] },
    72: { text: [] }, 225: { text: [] }
  } };
  const run = { scene: '184', turn: 2, endurance: 20, gold: 5, inventory: ['Arco', 'Carcaj', '2 Flechas'] };
  const shot = advance(book, run, 0);
  assert.equal(shot.scene, '72');
  assert.deepEqual(shot.inventory, ['Arco', 'Carcaj', '1 Flecha']);
  assert.deepEqual(applySceneEntry(book, shot).inventory, shot.inventory);
  assert.deepEqual(advance(book, run, 1).inventory, run.inventory);
  const empty = { ...run, inventory: ['Arco', 'Carcaj', '0 Flechas'] };
  assert.deepEqual(sceneForRun(book, empty).choices.map(choice => choice.to), ['225']);
  assert.equal(advance(book, empty, 0).scene, '225');
});

test('Torgar exige una flecha, aplica las bonificaciones del arco y resuelve el disparo una vez', () => {
  const choice = (to, label = 'Continuar') => ({ to, label });
  const destination = { text: [], choices: [] };
  const book = { id: 'ls-10', mode: 'manual', scenes: {
    329: { text: [], choices: [choice('70', 'Si posees un Arco y deseas emplearlo'), choice('187', 'En caso contrario')] },
    70: { text: ['Añade las bonificaciones referentes al lanzamiento de proyectiles.'],
      choices: ['336', '349', '195'].map(to => choice(to)) },
    187: destination, 336: destination, 349: destination, 195: destination
  } };
  const hunter = { scene: '329', turn: 5, endurance: 30, inventory: ['Arco', 'Carcaj', '2 Flechas'], disciplines: [] };
  assert.deepEqual(sceneForRun(book, hunter).choices.map(({ to }) => to), ['70', '187']);
  const empty = { ...hunter, inventory: ['Arco', 'Carcaj', '0 Flechas'] };
  assert.deepEqual(sceneForRun(book, empty).choices.map(({ to }) => to), ['187']);
  assert.deepEqual(sceneForRun(book, { ...empty, scene: '70' }).choices.map(({ to }) => to), ['187']);
  assert.equal(resolveScriptedRoll(book, { ...empty, scene: '70' }, 0, () => .95), null);

  const ready = advance(book, hunter, 0);
  assert.deepEqual(ready.inventory, hunter.inventory);
  for (const [roll, target] of [[0, '336'], [2, '336'], [3, '349'], [7, '349'], [8, '195'], [9, '195']]) {
    const { run } = resolveScriptedRoll(book, ready, 0, () => (roll + .5) / 10);
    assert.equal(run.scene, target);
    assert.equal(run.last.roll, roll);
    assert.deepEqual(run.inventory, ['Arco', 'Carcaj', '1 Flecha']);
  }
  const mastery = 'Maestría en el Manejo de Armas';
  const mentor = [mastery, 'Arte de Cazar', 'Medicina', 'Invisibilidad', 'Control Animal', 'Concentración', 'Adivinación'];
  for (const [disciplines, masteries, bonus] of [
    [[mastery], ['Arco'], 3], [mentor, ['Espada'], 2], [mentor, ['Arco'], 5],
    [mentor.slice(1), ['Arco'], 0]
  ]) {
    const run = { ...ready, disciplines, magnakaiMasteries: masteries };
    assert.equal(scriptedChance(book, run).buttons[0].bonus, bonus);
  }
});

test('Torgar distingue los tres combates contra el lobo y protege a Jarel con Ciencia de Fuego', () => {
  const wolf = (skill, endurance, label) => ({
    text: [`Lobo de Taintor: DESTREZA EN EL COMBATE ${skill} RESISTENCIA ${endurance}`],
    choices: [{ to: '202', label: 'Victoria' }, { to: '234', label }]
  });
  const book = { id: 'ls-10', mode: 'manual', scenes: {
    187: wolf(27, 49, 'Si la lucha dura más de cuatro asaltos'),
    336: wolf(26, 46, 'Si el combate dura más de cuatro asaltos'),
    349: wolf(25, 42, 'Si la lucha se prolonga más de cuatro asaltos'),
    234: { text: ['Si has completado el Círculo de la Ciencia de Fuego, suma 5 al número.'],
      choices: [{ to: '312', label: 'Fallo' }, { to: '178', label: 'Éxito' }] },
    312: { text: ['Lobo de Taintor (herido): DESTREZA EN EL COMBATE 21 RESISTENCIA 36'],
      choices: [{ to: '178', label: 'Victoria' }] },
    178: { text: [] }
  } };
  const run = { turn: 4, endurance: 30, combatSkill: 30, inventory: ['Espada'], disciplines: [] };
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [10, 1]));
  for (const scene of ['187', '336', '349']) {
    const fight = { ...run, scene };
    const encounter = combatEncounter(book, fight);
    const first = resolveBookCombat(fight, encounter, table);
    assert.equal(first.bookCombat.last.difference, run.combatSkill - encounter.enemies[0].skill - (scene === '336' ? 4 : 0));
    const second = resolveBookCombat(first, encounter, table);
    assert.equal(second.bookCombat.last.difference, run.combatSkill - encounter.enemies[0].skill);
    const third = resolveBookCombat(second, encounter, table);
    assert.equal(combatDestination(third, encounter), null);
    const fourth = resolveBookCombat(third, encounter, table);
    assert.equal(combatDestination(fourth, encounter), '234');
    const won = resolveBookCombat({ ...third, bookCombat: { ...third.bookCombat, enemyEndurance: 10 } }, encounter, table);
    assert.equal(combatStatus(won, encounter).won, true);
    assert.equal(combatDestination(won, encounter), null);
    assert.deepEqual(encounter.victories, ['202']);
  }
  const jarel = { ...run, scene: '234' };
  const fire = { ...jarel, disciplines: ['Arte de Cazar', 'Maestría en el Manejo de Armas'] };
  const wounded = resolveScriptedRoll(book, jarel, 0, () => .25).run;
  assert.equal(wounded.scene, '312');
  assert.deepEqual(combatEncounter(book, wounded).victories, ['178']);
  assert.equal(resolveScriptedRoll(book, fire, 5, () => .25).run.scene, '178');
});

test('El Xargath consume una flecha por disparo y conserva una tirada anterior', () => {
  const aims = ['82', '236', '135'].map((to, index) => ({ to, label: ['Apuntar al ojo', 'Apuntar a la boca', 'Apuntar a la oreja'][index] }));
  const results = ['313', '105'].map(to => ({ to, label: 'Continuar' }));
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    12: { text: ['Chocas contra la barandilla de estribor: pierdes 2 puntos de RESISTENCIA.'], choices: aims },
    135: { text: ['Añade las bonificaciones por habilidad con el Arco.'], choices: results },
    82: { text: [] }, 236: { text: [] }, 313: { text: [] }, 105: { text: [] },
    277: { text: ['Tu vida y tu misión han terminado.'] }
  } };
  const archer = { scene: '12', turn: 4, endurance: 10, gold: 0, inventory: ['Arco', 'Carcaj', '2 Flechas'],
    disciplines: ['Maestría en el Manejo de Armas'], magnakaiMasteries: ['Arco'] };
  const wounded = applySceneEntry(book, archer);
  assert.equal(wounded.endurance, 8);
  assert.equal(applySceneEntry(book, wounded), wounded);
  for (const index of [0, 1]) assert.deepEqual(advance(book, wounded, index).inventory, ['Arco', 'Carcaj', '1 Flecha']);
  const aiming = advance(book, wounded, 2);
  assert.deepEqual(aiming.inventory, archer.inventory);
  assert.equal(resolveScriptedRoll(book, aiming, 3, () => .55).run.scene, '313');
  const hit = resolveScriptedRoll(book, { ...aiming, tableRoll: 6 }, 3, () => 0);
  assert.equal(hit.run.scene, '105');
  assert.equal(hit.run.last.roll, 9);
  assert.deepEqual(hit.run.inventory, ['Arco', 'Carcaj', '1 Flecha']);
  assert.deepEqual(sceneForRun(book, { ...aiming, inventory: ['Arco', 'Carcaj', '0 Flechas'] }).choices.map(choice => choice.to), ['344']);
  assert.equal(applySceneEntry(book, { ...wounded, scene: '277' }).endurance, 0);
});

test('El combate del Xargath distingue las dos posiciones y reanuda un asalto previo', () => {
  const battle = (skill, targets) => ({
    text: [`Xargath: DESTREZA EN EL COMBATE ${skill} RESISTENCIA 100`],
    choices: targets.map(to => ({ to, label: 'Continuar' }))
  });
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    35: battle(10, ['277', '66']),
    192: battle(32, ['299'])
  } };
  const run = { turn: 3, endurance: 22, combatSkill: 20, inventory: ['Espada'], disciplines: [] };
  for (const [scene, skill, victory, escape] of [['35', 10, '66', true], ['192', 32, '299', false]]) {
    const battleRun = { ...run, scene };
    const encounter = combatEncounter(book, battleRun);
    assert.deepEqual(encounter.victories, [victory]);
    assert.equal(combatStatus(battleRun, encounter).enemy.skill, skill);
    assert.equal(combatStatus(battleRun, encounter).enemyEndurance, 100);
    assert.equal(combatStatus(battleRun, encounter).canEscape, escape);
    const restored = { ...battleRun, combat: { scene, turn: 3, enemy: 17, received: 1, dealt: 3 } };
    assert.equal(combatStatus(restored, encounter).enemyEndurance, 17);
  }
});

test('La flecha en cubierta conserva la tirada y descuenta la herida una vez', () => {
  const spirit = ['Acometida Psíquica', 'Pantalla Psíquica', 'Concentración', 'Adivinación'];
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    290: { text: ['Con Arte de Cazar, suma 2. Con el Círculo de la Ciencia del Espíritu, suma 3.'],
      choices: ['122', '53', '321'].map(to => ({ to, label: 'Continuar' })) },
    122: { text: ['Tu vida y tu misión acaban aquí.'] },
    53: { text: ['Te abre una brecha en el cuero cabelludo: pierdes 3 puntos de RESISTENCIA.'] },
    321: { text: [] }
  } };
  const run = { scene: '290', turn: 5, endurance: 10, gold: 0, inventory: [], disciplines: [] };
  for (const [disciplines, bonus, roll, scene, endurance] of [
    [[], 0, 3, '122', 0], [[], 0, 4, '53', 7], [spirit, 3, 4, '53', 7],
    [['Arte de Cazar'], 2, 6, '321', 10], [[...spirit, 'Arte de Cazar'], 5, 3, '321', 10]
  ]) {
    const result = resolveScriptedRoll(book, { ...run, disciplines, tableRoll: roll }, bonus, () => .99);
    assert.equal(result.raw, null);
    assert.equal(result.run.scene, scene);
    assert.equal(result.run.last.roll, roll + bonus);
    const next = applySceneEntry(book, result.run);
    assert.equal(next.endurance, endurance);
    assert.equal(applySceneEntry(book, next), next);
  }
});

test('La condición de Concentración de la vela se lee desde la decisión importada', () => {
  const protectedSail = { to: '177', label: 'Si posees la Disciplina del Magnakai de Concentración y has alcanzado el rango de Principal, continúa.' };
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    74: { text: ['Recurres a la Tabla de la Suerte.'], choices: [protectedSail,
      ...['42', '288', '332'].map(to => ({ to, label: 'Continuar' }))] },
    42: { text: ['Un corte en la frente: pierdes 4 puntos de RESISTENCIA.'] },
    288: { text: ['La botavara te roza el hombro: pierdes 2 puntos de RESISTENCIA.'] },
    332: { text: [] }, 177: { text: [] }
  } };
  const run = { scene: '74', turn: 4, endurance: 10, gold: 0, inventory: [], disciplines: ['Concentración'] };
  const veteran = { ...run, disciplines: [...run.disciplines, 'Invisibilidad', 'Arte de Cazar', 'Medicina', 'Adivinación', 'Control Animal'] };
  assert.deepEqual(scriptedChance(book, veteran).directChoices, ['177']);
  for (const [roll, destination, endurance] of [[3, '42', 6], [4, '288', 8], [7, '332', 10]]) {
    const result = resolveScriptedRoll(book, run, 0, () => (roll + .5) / 10).run;
    assert.equal(result.scene, destination);
    const injured = applySceneEntry(book, result);
    assert.equal(injured.endurance, endurance);
    assert.equal(applySceneEntry(book, injured), injured);
  }
});

test('Los tiros contra el oficial gastan una flecha y solo se rompe el arco que se usó', () => {
  const destinations = (...targets) => targets.map(to => ({ to, label: 'Continuar' }));
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    77: { text: [], choices: destinations('163', '5') },
    163: { text: [], choices: destinations('119', '213') },
    5: { text: ['Oficial de Marina Drakkar: DESTREZA EN EL COMBATE 27 RESISTENCIA 38'], choices: destinations('232', '148') },
    119: { text: [] }, 213: { text: [] }, 232: { text: [] }, 148: { text: [] }
  } };
  const reader = { scene: '77', turn: 1, endurance: 18, combatSkill: 20, gold: 0, disciplines: [],
    inventory: ['Arco', 'Arco de Plata de Duadon', 'Carcaj', '2 Flechas', 'Espada'] };
  const broken = advance(book, reader, 1);
  assert.equal(broken.scene, '5');
  assert.deepEqual(broken.inventory, ['Arco de Plata de Duadon', 'Carcaj', 'Espada', '1 Flecha']);
  assert.equal(applySceneEntry(book, broken), broken);
  const aimed = advance(book, reader, 0);
  assert.deepEqual(aimed.inventory, reader.inventory);
  assert.deepEqual(advance(book, aimed, 1).inventory, reader.inventory);
  assert.deepEqual(advance(book, aimed, 0).inventory, ['Arco', 'Arco de Plata de Duadon', 'Carcaj', 'Espada', '1 Flecha']);
  for (const scene of ['77', '163']) {
    const empty = { ...reader, scene, inventory: ['Arco', 'Carcaj', '0 Flechas', 'Espada'] };
    assert.equal(advance(book, empty, 0).scene, '213');
  }
  const encounter = combatEncounter(book, broken);
  assert.equal(encounter.disarmedRounds, 1);
  for (const [round, target] of [[4, '232'], [5, '148']]) {
    const defeated = { ...broken, bookCombat: { scene: '5', turn: broken.turn, current: 1, round, enemyEndurance: 0,
      last: { value: 9, dealt: 7, received: 0, difference: 1 } } };
    assert.equal(combatDestination(defeated, encounter), target);
  }
});

test('El salto al acorazado aplica la herida y distingue las dos sorpresas', () => {
  const choice = { to: '243', label: 'Continuar' };
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    16: { text: ['Caes sobre la cubierta de acero: pierdes 3 puntos de RESISTENCIA.',
      'Marinero Drakkar: DESTREZA EN EL COMBATE 19 RESISTENCIA 24'], choices: [choice] },
    194: { text: ['Marinero Drakkar: DESTREZA EN EL COMBATE 19 RESISTENCIA 24'], choices: [choice] }, 243: { text: [] }
  } };
  const run = { scene: '16', turn: 9, endurance: 12, inventory: ['Espada'], disciplines: [] };
  const afterImpact = applySceneEntry(book, run);
  assert.equal(afterImpact.endurance, 9);
  assert.equal(applySceneEntry(book, afterImpact), afterImpact);
  for (const [scene, penalty, rounds] of [['16', 4, 2], ['194', 2, 1]]) {
    const unprepared = { ...afterImpact, scene };
    const battle = combatEncounter(book, unprepared);
    assert.equal(battle.openingPenalty, penalty);
    assert.equal(battle.openingPenaltyRounds, rounds);
    assert.equal(combatEncounter(book, { ...unprepared, disciplines: ['Arte de Cazar'] }).openingPenalty, 0);
  }
});

test('La cota de kagonita ajusta la ficha solo cuando se acepta desde el registro', () => {
  const text = ['La Cota de Malla de Kagonita incrementará tu DESTREZA EN EL COMBATE en 3 puntos y tu RESISTENCIA en 1 punto.'];
  const book = { id: 'ls-12', mode: 'manual', scenes: { 63: { text } } };
  const run = { scene: '63', turn: 12, combatSkill: 22, endurance: 17, initialEndurance: 24,
    inventory: ['Cota de Cuero'], last: { from: '317' } };
  const equipped = applySceneEntry(book, run);
  assert.deepEqual(equipped.inventory, ['Cota de Cuero', 'Cota de Malla de Kagonita']);
  assert.deepEqual([equipped.combatSkill, equipped.endurance, equipped.initialEndurance], [25, 18, 25]);
  assert.equal(applySceneEntry(book, equipped), equipped);
  const legacy = { ...run, inventory: ['Cota de malla de kagonita'] };
  assert.equal(applySceneEntry(book, legacy), legacy);
  assert.equal(backpackSlots(equipped.inventory), 0);
});

test('La escalera del acorazado conserva la huida y consume exactamente un petardo', () => {
  const exits = (...targets) => targets.map(to => ({ to, label: 'Continuar' }));
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    266: { text: [], choices: exits('302', '169', '68') }, 302: { text: ['Coges el Petardo del bolsillo y lo arrojas a la oscuridad.'] },
    68: { text: ['Contramaestre del Acorazado: DESTREZA EN EL COMBATE 20 RESISTENCIA 26'], choices: exits('169', '51') },
    169: { text: [] }, 51: { text: [] }
  } };
  const atStairs = { scene: '266', turn: 2, endurance: 18, combatSkill: 23, gold: 0, disciplines: [], inventory: ['Espada', '2 Petardos'] };
  assert.deepEqual(sceneForRun(book, { ...atStairs, inventory: ['Espada'] }).choices.map(x => x.to), ['169', '68']);
  const flash = advance(book, atStairs, 0);
  assert.equal(flash.scene, '302');
  assert.deepEqual(flash.inventory, ['Espada', '1 Petardo']);
  assert.equal(applySceneEntry(book, flash), flash);
  const shortWeapon = combatEncounter(book, { ...atStairs, scene: '68' });
  assert.equal(shortWeapon.skillPenalty, 2);
  assert.equal(shortWeapon.escapeAfter, 1);
  assert.equal(combatEncounter(book, { ...atStairs, scene: '68', inventory: ['Lanza'] }).skillPenalty ?? 0, 0);
});

test('Los disparos sucesivos del acorazado necesitan una y luego dos flechas', () => {
  const exits = (...targets) => targets.map(to => ({ to, label: 'Continuar' }));
  const book = { id: 'ls-12', mode: 'manual', scenes: {
    113: { text: [], choices: exits('131', '239') }, 131: { text: [], choices: exits('259', '292') },
    239: { text: [] }, 292: { text: [] }, 259: { text: [] }
  } };
  const reader = { scene: '113', turn: 1, endurance: 18, gold: 0, disciplines: [], inventory: ['Arco', 'Carcaj', '3 Flechas'] };
  const shot = advance(book, reader, 0);
  assert.equal(shot.scene, '131');
  assert.ok(shot.inventory.includes('2 Flechas'));
  const followUp = advance(book, shot, 0);
  assert.equal(followUp.scene, '259');
  assert.ok(followUp.inventory.includes('0 Flechas'));
  const understocked = { ...shot, inventory: ['Arco', 'Carcaj', '1 Flecha'] };
  const melee = advance(book, understocked, 0);
  assert.equal(melee.scene, '292');
  assert.deepEqual(melee.inventory, understocked.inventory);
  assert.equal(advance(book, { ...reader, inventory: ['Arco'] }, 0).scene, '239');
});

test('El trance de Yanis consume dos puntos una sola vez por visita', () => {
  const book = { id: 'ls-11', mode: 'manual', scenes: {
    83: { text: ['Sientes un frío y un cansancio extraños (pierdes 2 puntos de RESISTENCIA).'] }
  } };
  const run = { scene: '83', turn: 18, endurance: 9 };
  const exhausted = applySceneEntry(book, run);
  assert.equal(exhausted.endurance, 7);
  assert.equal(applySceneEntry(book, exhausted), exhausted);
  assert.equal(applySceneEntry(book, { ...run, endurance: 1 }).endurance, 0);
});

test('La comida de Yanis recupera resistencia y permite llevar una ración distinta', () => {
  const book = { id: 'ls-11', mode: 'manual', scenes: {
    119: { text: ['Recobras 3 puntos de RESISTENCIA.', 'Ha quedado bastante para una Comida.'] },
    334: { text: ['Debes consumir una Comida o perder 3 puntos de RESISTENCIA.'] }
  } };
  const run = { scene: '119', turn: 6, endurance: 17, initialEndurance: 22, gold: 0, inventory: ['Comida'] };
  const fed = applySceneEntry(book, run);
  assert.equal(fed.endurance, 20);
  assert.equal(applySceneEntry(book, fed), fed);
  const packed = collectFind(book, fed, 'tiempo:119:comida');
  assert.deepEqual(packed.inventory, ['Comida', 'Comida de Yanis']);
  assert.equal(collectFind(book, packed, 'tiempo:119:comida'), packed);
  const recovered = eatYanisMeal(book, packed);
  assert.equal(recovered.endurance, 22);
  assert.deepEqual(recovered.inventory, ['Comida']);
  const required = takeMeal(book, { ...packed, scene: '334', turn: 7, endurance: 22 }, 'yanis');
  assert.equal(required.endurance, 22);
  assert.equal(required.mealTurn, 7);
  assert.deepEqual(required.inventory, ['Comida']);
});

test('La daga encontrada en Yanis cuenta como espada y respeta el límite de armas', () => {
  const book = { id: 'ls-11', mode: 'manual', scenes: {
    231: { text: ['Encuentras bajo los almohadones una daga Yoacor.'] }
  } };
  const run = { scene: '231', turn: 6, endurance: 17, gold: 0, inventory: ['Hacha', 'Daga'] };
  const replacements = availableFinds(book, run);
  assert.deepEqual(replacements.map(item => item.id), ['tiempo:231:espada:cambio:Hacha', 'tiempo:231:espada:cambio:Daga']);
  const armed = collectFind(book, run, replacements[0].id);
  assert.deepEqual(armed.inventory, ['Daga', 'Espada']);
  assert.deepEqual(availableFinds(book, armed), []);
});

test('Las decisiones del comedor distinguen medicina, ración y ayuno', () => {
  const banquet = { to: '119', label: 'Si deseas comer algunos de los alimentos de los Yoacors, pasa al 119.' };
  const packed = { to: '231', label: 'Si optas por consumir una Comida de tu Mochila, pasa al 231.' };
  const book = { id: 'ls-11', mode: 'manual', scenes: {
    78: { text: [], choices: [banquet, packed] },
    170: { text: [], choices: [{ to: '78', label: 'Si posees la Disciplina del Magnakai de Medicina, pasa al 78.' },
      banquet, { ...packed, label: 'Si optas por consumir una Comida de tu Mochila o decides quedarte sin comer, pasa al 231.' }] },
    119: { text: [] }, 231: { text: [] }
  } };
  const run = { scene: '170', turn: 8, endurance: 17, initialEndurance: 22, gold: 0, inventory: ['Comida'] };
  assert.deepEqual(sceneForRun(book, { ...run, disciplines: ['Medicina'] }).choices.map(choice => choice.to), ['78']);
  assert.equal(advance(book, run, 1).inventory.length, 0);
  assert.equal(advance(book, run, 2).endurance, 14);
  assert.equal(advance(book, { ...run, inventory: ['Comida de Yanis'] }, 1).endurance, 20);
  assert.deepEqual(sceneForRun(book, { ...run, scene: '78', inventory: [] }).choices.map(choice => choice.to), ['119']);
});

test('Las tres raciones de Laumwort se pueden repartir entre la curación y la mochila', () => {
  const book = { id: 'ls-10', mode: 'manual', scenes: {
    276: { text: ['Cada Comida de Laumwort te devuelve 2 puntos de RESISTENCIA y hay aquí suficiente para 3 Comidas.'],
      choices: [{ to: '325', label: 'Continuar' }] },
    325: { text: [] },
    250: { text: ['Tienes ahora que consumir una Comida o perder 3 puntos de RESISTENCIA.'] }
  } };
  const arrival = { scene: '276', turn: 4, gold: 0, initialEndurance: 20, endurance: 14, inventory: ['7 Comidas'] };
  const find = (run, action) => availableFinds(book, run).find(item => item.id.endsWith(':' + action));
  const room = { ...arrival, inventory: ['Comida'] };
  const first = collectFind(book, room, find(room, 'guardar').id);
  const second = collectFind(book, first, find(first, 'guardar').id);
  assert.deepEqual(advance(book, second, 0).inventory, ['Comida', '2 Comidas de Laumwort']);
  const stored = collectFind(book, arrival, find(arrival, 'guardar').id);
  assert.deepEqual(stored.inventory, ['7 Comidas', 'Comida de Laumwort']);
  assert.equal(find(stored, 'guardar'), undefined);
  const eaten = collectFind(book, stored, find(stored, 'comer').id);
  assert.equal(eaten.endurance, 16);
  const finished = collectFind(book, eaten, find(eaten, 'comer').id);
  assert.equal(finished.endurance, 18);
  assert.deepEqual(availableFinds(book, { ...finished, turn: 5, inventory: [] }), []);
  assert.deepEqual(availableFinds(book, { ...arrival, inventory: [], backpackLost: true }).map(find => find.label),
    ['Comer Laumwort']);
  assert.deepEqual(availableFinds(book, { ...arrival, endurance: 0 }), []);
  const capped = { ...stored, endurance: 19, inventory: ['2 Comidas de Laumwort'] };
  assert.deepEqual(consumeLaumwort(book, capped).inventory, ['Comida de Laumwort']);
  assert.equal(consumeLaumwort(book, capped).endurance, 20);
  assert.equal(consumeLaumwort(book, { ...capped, endurance: 20 }).inventory, capped.inventory);
  const stop = consumeLaumwort(book, { ...capped, scene: '250' });
  assert.equal(stop.mealTurn, stop.turn);
  assert.deepEqual(mealOptions(book, stop), []);
});

test('La caída de Torgar aplica las posiciones originales y exige un solo objeto especial', () => {
  const choice = to => ({ to, label: 'Continuar' });
  const book = { id: 'ls-10', start: '31', mode: 'manual', scenes: {
    31: { text: [], choices: [choice('340')] },
    340: { text: ['Pierdes 4 puntos de RESISTENCIA.',
      'Borra las que figuraban como segunda, tercera, quinta y séptima en la sección de la Mochila.',
      'Borra la mitad de lo que contuviera tu Bolsa y el Objeto Especial que prefieras.'], choices: [choice('294')] },
    294: { text: [], choices: [] }
  } };
  const arrival = { ...newRun(book), phase: 'story', gold: 9, inventory: [
    'Cuerda', '3 Comidas de Laumwort', 'Espada', 'Carcaj', '2 Flechas', 'Antorcha', 'Yesca', 'Chisquero', 'Látigo'
  ] };
  const caught = advance(book, arrival, 0);
  assert.equal(caught.endurance, 16);
  assert.equal(caught.gold, 5);
  assert.deepEqual(caught.inventory, ['Cuerda', 'Comida de Laumwort', 'Espada', 'Carcaj', '2 Flechas', 'Yesca', 'Látigo']);
  const restored = JSON.parse(JSON.stringify(caught));
  assert.equal(validRun(book, restored), true);
  assert.equal(applySceneEntry(book, restored), restored);
  assert.equal(advance(book, restored, 0), restored);
  assert.deepEqual(torgarFallOptions(book, restored).map(item => item.item), ['Carcaj', 'Látigo']);
  assert.equal(discardTorgarFallObject(book, restored, 0), restored);
  const noQuiver = discardTorgarFallObject(book, restored, 3);
  assert.deepEqual(noQuiver.inventory, ['Cuerda', 'Comida de Laumwort', 'Espada', 'Yesca', 'Látigo']);
  assert.equal(discardTorgarFallObject(book, noQuiver, 4), noQuiver);
  assert.equal(advance(book, noQuiver, 0).scene, '294');
  assert.equal(applySceneEntry(book, { ...noQuiver, turn: noQuiver.turn + 1 }).endurance, 12);
  const short = advance(book, { ...arrival, gold: 0, inventory: ['Cuerda'] }, 0);
  assert.deepEqual(short.inventory, ['Cuerda']);
  assert.equal(advance(book, short, 0).scene, '294');
  const fatal = advance(book, { ...arrival, endurance: 4 }, 0);
  assert.equal(fatal.endurance, 0);
  assert.equal(advance(book, fatal, 0), fatal);
});

test('En la sima de Torgar la Cuerda es opcional y las tiradas conservan el equipo', () => {
  const choices = (...targets) => targets.map(to => ({ to, label: 'Continuar' }));
  const approach = verb => ({ text: [], choices: [{ to: '48', label: 'Si tienes una cuerda y deseas ' + verb },
    { to: '317', label: 'En caso contrario' }] });
  const book = { id: 'ls-10', start: '123', mode: 'manual', scenes: {
    123: approach('utilizarla'), 62: approach('emplearla'), 317: { text: [], choices: choices('27', '103') },
    27: { text: ['Si posees Arte de Cazar, añade 3.'], choices: choices('54', '15') },
    48: { text: ['Si el número está entre 0 y 4'], choices: choices('304', '289') },
    103: { text: ['Si posees Arte de Cazar, suma 3.'], choices: choices('154', '215') },
    15: { text: ['Pierdes 1 punto de RESISTENCIA.'] }, 54: { text: [] },
    154: { text: [], choices: choices('257') }, 215: { text: ['Pierdes 2 puntos de RESISTENCIA.'] },
    257: { text: ['Pierdes 6 puntos de RESISTENCIA.'] }, 289: { text: [] }, 304: { text: [] }
  } };
  const start = { ...newRun(book), phase: 'story', inventory: ['Cuerda', 'Espada'], disciplines: ['Arte de Cazar'] };
  for (const scene of ['62', '123']) {
    const edge = { ...start, scene };
    assert.deepEqual(sceneForRun(book, edge).choices.map(({ to }) => to), ['48', '317']);
    assert.deepEqual(sceneForRun(book, { ...edge, inventory: ['Espada'] }).choices.map(({ to }) => to), ['317']);
    assert.deepEqual(sceneForRun(book, { ...edge, backpackLost: true }).choices.map(({ to }) => to), ['317']);
  }
  for (const [scene, raw, bonus, destination, damage] of [
    ['48', 4, 0, '304', 0], ['48', 5, 0, '289', 0],
    ['27', 0, 3, '54', 0], ['27', 1, 3, '15', 1],
    ['103', 3, 3, '154', 0], ['103', 4, 3, '215', 2]
  ]) {
    const atJump = { ...start, scene };
    const { run } = resolveScriptedRoll(book, atJump, bonus, () => (raw + .5) / 10);
    assert.equal(run.scene, destination);
    assert.equal(run.last.roll, raw + bonus);
    assert.equal(run.endurance, start.endurance - damage);
    assert.deepEqual(run.inventory, start.inventory);
    assert.equal(applySceneEntry(book, run), run);
    if (destination === '154') assert.equal(advance(book, run, 0).endurance, start.endurance - 6);
  }
  const saved = { ...start, scene: '103', tableRoll: 3 };
  const rolled = resolveScriptedRoll(book, saved, 3, () => assert.fail('La partida ya conserva la tirada'));
  assert.equal(rolled.run.scene, '154');
  assert.equal(rolled.raw, null);
  assert.equal(rolled.run.tableRoll, null);
  assert.equal(resolveScriptedRoll(book, { ...saved, disciplines: [] }, 0, () => .95).run.last.roll, 3);
});

test('El Excavapiedras limita las armas accesibles y conserva la bonificación de Tutor', () => {
  const rival = to => ({ text: ['Excavapiedras: DESTREZA EN EL COMBATE 16 RESISTENCIA 50'],
    choices: [{ to, label: 'Victoria' }] });
  const book = { id: 'ls-10', mode: 'manual', scenes: { 54: rival('237'), 304: rival('72') } };
  const mastery = 'Maestría en el Manejo de Armas';
  const tutor = [mastery, 'Medicina', 'Arte de Cazar', 'Adivinación', 'Concentración'];
  for (const [scene, inventory, disciplines, penalty] of [
    ['54', ['Espada', 'Arco de Plata de Duadon'], [], 7],
    ['54', ['Espada'], tutor, 5], ['54', ['Sommerswerd'], [], 3], ['54', ['Maza enjoyada'], [], 3],
    ['304', ['Lanza', 'Arco'], [], 7], ['304', ['Hacha', 'Lanza'], [], 3],
    ['304', ['Sommerswerd'], [], 3], ['304', ['Lanza'], tutor.slice(0, 4), 7]
  ]) {
    const run = { scene, turn: 3, endurance: 20, combatSkill: 24, inventory, disciplines, magnakaiMasteries: ['Lanza', 'Espada', 'Daga'] };
    const encounter = combatEncounter(book, run);
    assert.equal(encounter.skillPenalty, penalty);
    assert.equal(encounter.unarmed, penalty > 3 ? true : undefined);
    assert.equal(encounter.mastery, 0);
    assert.deepEqual(encounter.victories, [scene === '54' ? '237' : '72']);
    assert.equal(encounter.enemies[0].endurance, 50);
  }
});

test('Torgar resuelve la mordedura por rango, consume una dosis de Oede y exige comer al llegar a 205', () => {
  const choice = (to, label = 'Continuar') => ({ to, label });
  const book = { id: 'ls-10', start: '235', mode: 'manual', scenes: {
    135: { text: ['Has perdido 3 puntos de RESISTENCIA.'] },
    235: { text: ['Si posees Arte de Cazar, suma 1. Si has completado el Círculo de la Ciencia de Solaris, suma 2.'],
      choices: [choice('182'), choice('279')] },
    182: { text: [], choices: [choice('192', 'Si posees Medicina y has alcanzado el grado de Mentor'),
      choice('246', 'Si posees Medicina y has alcanzado el grado de Primado'), choice('343')] },
    192: { text: ['El veneno queda neutralizado a costa de 3 puntos de RESISTENCIA.'], choices: [choice('205')] },
    246: { text: [], choices: [choice('205', 'Si posees algo de hierba Oede'), choice('343')] },
    343: { text: ['Tu vida y tu búsqueda concluyen aquí.'], choices: [] },
    279: { text: [], choices: [choice('205')] },
    205: { text: ['Ahora has de consumir una Comida o perder 3 puntos de RESISTENCIA.'], choices: [choice('50')] }
  } };
  const run = { ...newRun(book), phase: 'story', inventory: ['Comida'] };
  const solaris = ['Arte de Cazar', 'Invisibilidad', 'Sentido de Orientación'];
  for (const [disciplines, raw, bonus, destination] of [
    [[], 5, 0, '182'], [[], 6, 0, '279'], [['Arte de Cazar'], 5, 1, '279'],
    [solaris, 2, 3, '182'], [solaris, 3, 3, '279']
  ]) {
    const result = resolveScriptedRoll(book, { ...run, disciplines, tableRoll: raw }, bonus,
      () => assert.fail('La partida ya conserva la tirada de la serpiente.'));
    assert.equal(result.run.last.roll, raw + bonus);
    assert.equal(result.run.scene, destination);
    assert.equal(result.raw, null);
  }
  const medicine = [...solaris, 'Medicina', 'Adivinación', 'Control Animal', 'Concentración'];
  for (const [disciplines, destination] of [[[], '343'], [['Medicina'], '343'], [medicine.slice(0, 4), '246'],
    [medicine.slice(0, 5), '246'], [medicine.slice(0, 6), '246'], [medicine, '192']]) {
    const bitten = { ...run, scene: '182', disciplines };
    assert.deepEqual(sceneForRun(book, bitten).choices.map(route => route.to), [destination]);
  }
  const wounded = advance(book, { ...run, scene: '182', disciplines: medicine }, 0);
  assert.equal(wounded.endurance, run.endurance - 3);
  assert.equal(applySceneEntry(book, wounded), wounded);
  assert.equal(applySceneEntry(book, { ...run, scene: '135' }).endurance, run.endurance - 3);
  const noOede = { ...run, scene: '246' };
  assert.equal(advance(book, noOede, 0).endurance, 0);
  const treated = advance(book, { ...noOede, inventory: ['Comida', 'Hierba de Oede', 'Hierba de Oede'] }, 0);
  assert.equal(treated.scene, '205');
  assert.deepEqual(treated.inventory, ['Comida', 'Hierba de Oede']);
  assert.equal(applySceneEntry(book, treated), treated);
  assert.deepEqual(takeMeal(book, treated, 'ration').inventory, ['Hierba de Oede']);
  const noFood = { ...treated, inventory: [] };
  assert.equal(takeMeal(book, noFood, 'skip').endurance, noFood.endurance - 3);
  assert.deepEqual(mealOptions(book, { ...noFood, disciplines: solaris }).map(option => option.id), ['hunt']);
});

test('Torgar muestra la petición de Roark como una intervención antes del duelo', () => {
  const book = { id: 'ls-10', mode: 'manual', scenes: {
    41: { text: ['Roark te observa con odio y miedo. ‘No me dejes’ gime, alzando su arma.'],
      choices: [{ to: '326', label: 'Victoria' }, { to: '10', label: 'Derrota' }] }
  } };
  const { parts, lines } = readingContent(sceneForRun(book, { scene: '41', inventory: [] }), true);
  assert.deepEqual(lines.map(line => line.text), ['No me dejes']);
  assert.deepEqual(parts, [{ text: 'Roark te observa con odio y miedo.' }, { chat: [0] },
    { text: 'gime, alzando su arma.' }]);
});

test('Torgar conserva la respuesta de las Stornlands entre los dos encuentros del zigurat', () => {
  const encounter = (yes, no) => ({ text: [], choices: [
    { to: yes, label: 'Si en una aventura anterior recorriste las Stornlands' },
    { to: no, label: 'Si nunca estuviste en las Stornlands' }
  ] });
  const book = { id: 'ls-10', start: '306', mode: 'manual', scenes: {
    306: encounter('65', '222'), 200: encounter('104', '263'),
    65: { text: [] }, 222: { text: [] }, 104: { text: [] }, 263: { text: [] }
  } };
  const run = { ...newRun(book), phase: 'story' };
  assert.deepEqual(sceneForRun(book, run).choices.map(route => route.to), ['65', '222']);
  for (const [index, didTravel, target] of [[0, true, '104'], [1, false, '263']]) {
    const remembered = advance(book, run, index);
    assert.equal(remembered.torgarStornlands, didTravel);
    assert.ok(validRun(book, remembered));
    const sanctuary = { ...remembered, scene: '200' };
    assert.deepEqual(sceneForRun(book, sanctuary).choices.map(route => route.to), [target]);
    assert.equal(advance(book, sanctuary, 0).torgarStornlands, didTravel);
  }
  assert.equal(advance(book, { ...run, scene: '200' }, 0).torgarStornlands, true);
});

test('El ataque psíquico del templo y el disparo respetan Pantalla, flechas y Sommerswerd', () => {
  const bow = choices => ({ choices, text: [] });
  const options = [{ to: '147', label: 'Si posees un Arco y deseas emplearlo' }, { to: '174', label: 'En caso contrario' }];
  const sword = [{ to: '286', label: 'Si posees la Sommerswerd' }, { to: '333', label: 'Si no posees ese objeto' }];
  const book = { id: 'ls-10', start: '26', mode: 'manual', scenes: {
    26: { ...bow(options), text: ['Pierdes 1 punto de RESISTENCIA.'] },
    213: { ...bow(options), text: ['Pierdes 5 puntos de RESISTENCIA.'] },
    147: bow(sword), 174: bow(sword)
  } };
  const run = { ...newRun(book), phase: 'story', inventory: ['Espada de Sommer', 'Arco', 'Carcaj', '2 Flechas'] };
  for (const [scene, injury] of [['26', 1], ['213', 5]]) {
    const affected = applySceneEntry(book, { ...run, scene });
    assert.equal(affected.endurance, run.endurance - injury);
    assert.equal(applySceneEntry(book, affected), affected);
    const shot = advance(book, affected, 0);
    assert.deepEqual(shot.inventory, ['Espada de Sommer', 'Arco', 'Carcaj', '1 Flecha']);
    assert.equal(sceneForRun(book, shot).choices[0].to, '286');
    assert.deepEqual(advance(book, affected, 1).inventory, run.inventory);
    const empty = { ...affected, inventory: ['Arco', 'Carcaj', '0 Flechas'] };
    assert.deepEqual(sceneForRun(book, empty).choices.map(choice => choice.to), ['174']);
    assert.equal(sceneForRun(book, advance(book, empty, 0)).choices[0].to, '333');
  }
});

test('En el templo se descarta el arma usada y el eslabón responde al arma y a Arte de Cazar', () => {
  const links = (...ids) => ids.map(to => ({ to, label: 'Continuar' }));
  const book = { id: 'ls-10', start: '210', mode: 'manual', scenes: {
    210: { text: ['Tu arma se desintegra: pierdes 2 puntos de RESISTENCIA (acuérdate de borrar el Arma).'],
      choices: links('128', '41') },
    128: { text: ['Si el arma que empleas es una Daga o una Estaca, resta 3.'], choices: links('95', '233') },
    95: { text: ['Tu vida y tu búsqueda concluyen aquí.'] },
    233: { text: ['A menos que poseas Concentración, pierdes 3 puntos de RESISTENCIA.'], choices: links('188') }
  } };
  const run = { ...newRun(book), phase: 'story', inventory: ['Daga', 'Hacha', 'Arco'], disciplines: ['Arte de Cazar'] };
  const broken = applySceneEntry(book, run);
  assert.equal(broken.endurance, 18);
  assert.deepEqual(brokenWeaponOptions(book, broken), ['Daga', 'Hacha']);
  assert.equal(advance(book, broken, 0), broken);
  const disarmed = discardBrokenWeapon(book, { ...broken, inventory: ['Daga', 'Arco'] }, 'Daga');
  assert.deepEqual(sceneForRun(book, disarmed).choices.map(choice => choice.to), ['41']);
  const armed = discardBrokenWeapon(book, broken, 'Daga');
  assert.deepEqual(armed.inventory, ['Hacha', 'Arco']);
  assert.equal(discardBrokenWeapon(book, armed, 'Hacha'), armed);
  const facingChain = advance(book, armed, 0);
  const weapons = { ...facingChain, inventory: ['Hacha', 'Maza', 'Daga', 'Estaca', 'Espada', 'Arco'] };
  assert.deepEqual(scriptedChance(book, weapons).buttons.map(button => button.bonus), [3, 3, -1, -1, 2]);
  assert.equal(scriptedChance(book, { ...weapons, inventory: ['Arco'] }), null);
  const failed = resolveScriptedRoll(book, { ...facingChain, tableRoll: 3 }, 3, () => assert.fail('La tirada ya estaba guardada.'));
  assert.equal(failed.run.endurance, 0);
  assert.equal(failed.raw, null);
  const succeeded = resolveScriptedRoll(book, facingChain, 3, () => .45).run;
  assert.equal(succeeded.scene, '233');
  assert.equal(succeeded.endurance, facingChain.endurance - 3);
  assert.equal(applySceneEntry(book, succeeded), succeeded);
  const focused = resolveScriptedRoll(book, { ...facingChain, disciplines: ['Arte de Cazar', 'Concentración'] }, 3, () => .45);
  assert.equal(focused.run.endurance, facingChain.endurance);
});

test('Tagazin se debilita sin morir y el duelo con Roark termina antes del cuarto asalto', () => {
  const book = { id: 'ls-10', mode: 'manual', scenes: {
    286: { text: ['Tagazin, Señor de los Demonios: DESTREZA EN EL COMBATE 45 RESISTENCIA 65'],
      choices: [{ to: '20', label: 'Si reduces su RESISTENCIA a 20 puntos o menos' }] },
    41: { text: ['Roark: DESTREZA EN EL COMBATE 18 RESISTENCIA 20'],
      choices: [{ to: '326', label: 'Si vences' }, { to: '10', label: 'Si la pelea dura más de tres asaltos' }] }
  } };
  const run = { scene: '286', turn: 4, endurance: 25, combatSkill: 46, inventory: ['Sommerswerd'],
    disciplines: ['Ataque Psíquico', 'Acometida Psíquica'] };
  const table = damage => Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [damage, 1]));
  const demon = combatEncounter(book, run);
  const ordinary = resolveBookCombat(run, demon, table(45));
  assert.equal(ordinary.bookCombat.enemyEndurance, 20);
  assert.equal(ordinary.bookCombat.last.difference, 9);
  assert.equal(combatDestination(ordinary, demon), '20');
  assert.equal(resolveBookCombat(ordinary, demon, table(45)), ordinary);
  const surge = resolveBookCombat(run, demon, table(null), { surge: true });
  assert.equal(surge.bookCombat.last.difference, 13);
  assert.equal(surge.bookCombat.last.received, 3);
  assert.ok(surge.bookCombat.enemyEndurance > 0);
  assert.equal(combatDestination(surge, demon), '20');
  const legacy = { ...run, combat: { scene: run.scene, turn: run.turn, enemy: 20, dealt: 45, received: 1 } };
  assert.ok(combatStatus(legacy, demon).won);
  const first = { ...run, scene: '41', inventory: ['Hacha'] };
  const roark = combatEncounter(book, first);
  const two = resolveBookCombat(resolveBookCombat(first, roark, table(5)), roark, table(5));
  assert.equal(combatDestination(two, roark), null);
  const late = resolveBookCombat(two, roark, table(5));
  assert.equal(combatDestination(late, roark), '10');
  const victory = resolveBookCombat(two, roark, table(10));
  assert.equal(combatDestination(victory, roark), null);
  assert.deepEqual(roark.victories, ['326']);
});

test('Los fantasmas de Torgar distinguen el Látigo y las fuentes de luz completas', () => {
  const options = (...targets) => targets.map(to => ({ to, label: 'Continuar' }));
  const book = { id: 'ls-10', start: '228', mode: 'manual', scenes: {
    228: { text: ['Pierdes 2 puntos de RESISTENCIA.'], choices: options('133', '168', '74') },
    256: { text: [], choices: options('168', '248', '24') },
    74: { text: ['Tu vida y tu búsqueda concluyen aquí.'] }
  } };
  const run = { ...newRun(book), phase: 'story' };
  const attacked = applySceneEntry(book, run);
  assert.equal(attacked.endurance, 18);
  assert.equal(applySceneEntry(book, attacked), attacked);
  assert.equal(advance(book, attacked, 0).endurance, 0);
  assert.deepEqual(sceneForRun(book, { ...attacked, inventory: ['Sommerswerd', 'Látigo'] }).choices.map(choice => choice.to), ['133', '168']);
  for (const [inventory, targets] of [
    [['Antorcha'], ['24']], [['Chisquero'], ['24']], [['Linterna'], ['248']], [['Esfera de Fuego de Kalte'], ['248']],
    [['Antorcha', 'Chisquero'], ['248']], [['Látigo', 'Linterna'], ['168', '248']]
  ]) {
    assert.deepEqual(sceneForRun(book, { ...run, scene: '256', inventory }).choices.map(choice => choice.to), targets);
  }
});

test('Torgar aplica solo el arma espectral elegida y permite la Acometida contra los fantasmas', () => {
  const ghosts = skill => ({ text: [`Fantasmas de Cener: DESTREZA EN EL COMBATE ${skill} RESISTENCIA 40`],
    choices: [{ to: '156', label: 'Victoria' }] });
  const book = { id: 'ls-10', mode: 'manual', scenes: { 133: ghosts(32), 168: ghosts(24) } };
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [5, 2]));
  const run = { scene: '133', turn: 5, endurance: 20, combatSkill: 30,
    disciplines: ['Ataque Psíquico', 'Acometida Psíquica'], inventory: ['Sommerswerd', 'Látigo'] };
  const bySword = resolveBookCombat(run, combatEncounter(book, run), table);
  assert.equal(bySword.bookCombat.last.difference, 30 + 8 - 32);
  assert.equal(bySword.bookCombat.last.dealt, 10);
  const byWhip = { ...run, scene: '168' };
  const ordinary = resolveBookCombat(byWhip, combatEncounter(book, byWhip), table);
  assert.equal(ordinary.bookCombat.last.difference, 30 + 2 - 24);
  assert.equal(ordinary.bookCombat.last.dealt, 5);
  assert.equal(ordinary.combatLoss, 2);
  const surge = resolveBookCombat(byWhip, combatEncounter(book, byWhip), table, { surge: true });
  assert.equal(surge.bookCombat.last.difference, 30 + 2 + 4 - 24);
  assert.equal(surge.bookCombat.last.received, 4);
});

test('Torgar cobra el desgaste psíquico y el alimento, y conserva la tirada del vado', () => {
  const route = (...targets) => targets.map(to => ({ to, label: 'Continuar' }));
  const book = { id: 'ls-10', mode: 'manual', start: '204', scenes: {
    204: { text: ['Ahora tienes que consumir una Comida o perder 3 puntos de RESISTENCIA.'], choices: route('295') },
    175: { text: ['Ahora debes consumir una Comida o perder 3 puntos de RESISTENCIA.'], choices: route('295') },
    335: { text: ['Has de consumir ahora una Comida o perder 3 puntos de RESISTENCIA.'], choices: route('125') },
    194: { text: ['Si has completado el Círculo de la Ciencia de Solaris, suma 3.'], choices: route('67', '335') },
    281: { text: ['Elige un número (0 = 10) y réstalo de los puntos de RESISTENCIA.'], choices: route('156') },
    67: { text: [], choices: [{ to: '119', label: 'Si posees un arco y deseas emplearlo' }, { to: '315', label: 'En caso contrario' }] },
    119: { text: [] }, 315: { text: [] }, 156: { text: [] }
  } };
  const run = { ...newRun(book), phase: 'story' };
  const solaris = ['Arte de Cazar', 'Invisibilidad', 'Sentido de Orientación'];
  for (const scene of ['175', '204', '335']) {
    const hungry = { ...run, scene };
    assert.equal(takeMeal(book, hungry, 'skip').endurance, 17);
    assert.deepEqual(takeMeal(book, { ...hungry, inventory: ['Comida'] }, 'ration').inventory, []);
    assert.equal(takeMeal(book, { ...hungry, disciplines: solaris }, 'hunt').endurance, 20);
  }
  const warned = { ...run, scene: '194', disciplines: solaris };
  for (const [raw, destination] of [[3, '67'], [4, '335']]) {
    const crossed = resolveScriptedRoll(book, { ...warned, tableRoll: raw }, 3, () => assert.fail('La tirada ya está guardada.'));
    assert.equal(crossed.run.scene, destination);
    assert.equal(crossed.run.last.roll, raw + 3);
    assert.equal(crossed.raw, null);
  }
  const surge = { ...run, scene: '281', tableRoll: 0 };
  const saved = resolveScriptedRoll(book, surge, 0, () => assert.fail('No debe volver a tirar.'));
  assert.equal(saved.run.scene, '156');
  assert.equal(saved.run.endurance, 10);
  assert.equal(saved.raw, null);
  const fatal = resolveScriptedRoll(book, { ...surge, endurance: 10 }, 0, () => assert.fail('Ya hay una tirada guardada.')).run;
  assert.equal(fatal.scene, '281');
  assert.equal(fatal.endurance, 0);
  assert.equal(fatal.tableRoll, null);
  const armed = { ...run, scene: '67', inventory: ['Arco', 'Carcaj', '1 Flecha'] };
  assert.deepEqual(advance(book, armed, 0).inventory, ['Arco', 'Carcaj', '0 Flechas']);
  assert.deepEqual(sceneForRun(book, { ...armed, inventory: ['Arco', 'Carcaj', '0 Flechas'] }).choices.map(choice => choice.to), ['315']);
});

test('El botín de Torgar permite elegir cada objeto una vez y respeta el espacio y el oro', () => {
  const book = { id: 'ls-10', mode: 'manual', scenes: {
    145: { text: ['Bolsa de cuero con 36 lunas (9 coronas de oro).'] }
  } };
  const run = { scene: '145', turn: 12, endurance: 15, gold: 47, inventory: ['8 Comidas'] };
  const options = availableFinds(book, run);
  assert.deepEqual(options.map(item => item.label), ['Recoger 3 coronas', 'Guardar el Látigo']);
  const withWhip = collectFind(book, run, 'torgar:145:latigo');
  const picked = collectFind(book, withWhip, 'torgar:145:coronas');
  assert.equal(picked.gold, 50);
  assert.deepEqual(picked.inventory, ['8 Comidas', 'Látigo']);
  assert.deepEqual(availableFinds(book, picked), []);
  const space = { ...picked, inventory: ['7 Comidas', 'Látigo'] };
  assert.deepEqual(availableFinds(book, space).map(item => item.item), ['Antorcha', 'Chisquero', 'Botella de Agua']);
  const full = collectFind(book, space, 'torgar:145:chisquero');
  assert.deepEqual(availableFinds(book, full), []);
});

test('Taunor distingue beber el agua de guardarla y recupera el bastón una sola vez', () => {
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    112: { text: ['Agua de Taunor para restablecer 6 puntos de resistencia.'] },
    338: { text: ['El bastón de roble yace en el suelo. Lo recuperas.'] }
  } };
  const run = { scene: '112', turn: 5, gold: 0, endurance: 20, initialEndurance: 24, inventory: [] };
  const drank = collectFind(book, run, 'taunor:112:agua:beber');
  assert.equal(drank.endurance, 24);
  assert.equal(drank.initialEndurance, 24);
  assert.deepEqual(availableFinds(book, drank), []);
  const stored = collectFind(book, run, 'taunor:112:agua:guardar');
  assert.equal(stored.endurance, 20);
  assert.deepEqual(availableFinds(book, stored), []);
  const restored = drinkHealingPotion(book, { ...stored, scene: '338', endurance: 15 });
  assert.equal(restored.endurance, 21);
  assert.deepEqual(restored.inventory, []);
  assert.deepEqual(availableFinds(book, { ...run, backpackLost: true }).map(find => find.id), ['taunor:112:agua:beber']);
  const recovered = applySceneEntry(book, { ...restored, scene: '338' });
  assert.deepEqual(recovered.inventory, ['Bastón de Roble']);
  assert.equal(applySceneEntry(book, recovered), recovered);
});

test('Taunor permite recoger o cambiar el martillo sin superar el límite ni duplicar el hallazgo', () => {
  const hammer = 'Martillo de guerra de bronin';
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    3: { text: ['Si quieres, puedes quedarte con la Antorcha.'] },
    139: { text: ['Examinas el Broche de plata y decides quedarte con él.'], choices: [{ to: '39', label: 'Seguir' }] },
    207: { text: ['Si deseas conservar el Martillo de guerra de bronin, anótalo como arma.'] },
    276: { text: ['Si quieres guardar este Martillo de guerra de bronin, anótalo como arma.'] },
    39: { text: [], choices: [] }
  } };
  const state = { scene: '207', turn: 17, gold: 0, endurance: 22, combatSkill: 18,
    inventory: ['Daga', 'Cuerda', 'Espada', 'Arco de Plata de Duadon'] };
  const options = availableFinds(book, state);
  assert.equal(options.length, 2);
  const swapped = collectFind(book, state, options.find(find => find.trade === 'Daga').id);
  assert.deepEqual(swapped.inventory, ['Cuerda', 'Espada', 'Arco de Plata de Duadon', hammer]);
  assert.equal(swapped.combatSkill, state.combatSkill);
  assert.deepEqual(availableFinds(book, swapped), []);
  const otherRoute = { ...swapped, scene: '276', inventory: ['Cuerda'] };
  assert.deepEqual(availableFinds(book, otherRoute), []);
  const emptySlot = { ...state, scene: '276', inventory: ['Daga', 'Arco de Plata de Duadon'] };
  const [take] = availableFinds(book, emptySlot);
  assert.equal(take.item, hammer);
  assert.deepEqual(collectFind(book, emptySlot, take.id).inventory, [...emptySlot.inventory, hammer]);

  const summit = { ...state, scene: '3', inventory: ['8 Comidas'] };
  assert.deepEqual(availableFinds(book, summit), []);
  assert.deepEqual(availableFinds(book, { ...summit, inventory: [], backpackLost: true }), []);
  const ready = { ...summit, inventory: ['7 Comidas'] };
  assert.deepEqual(collectFind(book, ready, 'taunor:3:antorcha').inventory, ['7 Comidas', 'Antorcha']);
  const searched = advance(book, { ...state, scene: '139' }, 0);
  assert.equal(searched.inventory.at(-1), 'Broche de Plata');
});

test('el martillo de bronin solo suma destreza en los asaltos en que se empuña', () => {
  const hammer = 'Martillo de guerra de bronin';
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    270: { text: ['Seres de ultratumba: DESTREZA EN EL COMBATE 18 RESISTENCIA 35'],
      choices: [{ to: '326', label: 'Si vences en el combate, continúa.' }] }
  } };
  const run = { scene: '270', turn: 21, endurance: 25, combatSkill: 18, inventory: ['Espada', hammer], disciplines: [] };
  const fight = (state, damage = 3) => resolveBookCombat(state, combatEncounter(book, state),
    Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [damage, 1])), { random: () => .5 });
  const firstWithSword = fight(run);
  assert.equal(firstWithSword.bookCombat.last.difference, -2);
  assert.equal(firstWithSword.endurance, 22);
  const active = collectFind(book, run, availableFinds(book, run)[0].id);
  assert.equal(active.meleeWeapon.item, hammer);
  assert.equal(fight(active).bookCombat.last.difference, -1);
  assert.equal(fight(active).combatSkill, 18);
  const disciplined = { ...active, disciplines: ['Concentración', 'Arte de Cazar', 'Acometida Psíquica',
    'Maestría en el Manejo de Armas'], magnakaiMasteries: ['Martillo de guerra'] };
  assert.equal(fight(disciplined).bookCombat.last.difference, 4);
  assert.equal(fight(disciplined).endurance, 24);
  const onlyHammer = { ...run, inventory: [hammer, 'Jakan'] };
  assert.deepEqual(availableFinds(book, onlyHammer), []);
  assert.equal(fight(onlyHammer).bookCombat.last.difference, -1);
  const withSunSword = { ...run, inventory: ['Sommerswerd', hammer] };
  assert.equal(fight(withSunSword).bookCombat.last.dealt, 6);
  assert.equal(fight(collectFind(book, withSunSword, 'combate:usar:' + hammer)).bookCombat.last.dealt, 3);
  assert.equal(fight({ ...active, turn: 22 }).bookCombat.last.difference, -2);
  assert.equal(fight({ ...active, inventory: ['Espada'] }).bookCombat.last.difference, -2);
  assert.equal(combatStatus(fight(active, 35), combatEncounter(book, active)).won, true);
});

test('Taunor descuenta una flecha por disparo y resuelve cada blanco con los bonos de la ficha', () => {
  const choice = to => ({ to, label: 'Continuar' });
  const aim = targets => ({ text: ['Maestría en el Manejo de Armas referida al arco. Suma 3 al número.'],
    choices: targets.map(choice) });
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    95: aim(['155', '12']), 243: aim(['155', '292', '264']), 268: aim(['155', '236', '75']),
    155: { text: [] }, 12: { text: [] }, 292: { text: [] }, 264: { text: [] },
    236: { text: [] }, 75: { text: [] }, 343: { text: [] },
    198: { text: [], choices: ['268', '243', '95'].map(choice) },
    162: { text: [], choices: ['198', '343'].map(choice) },
    278: { text: [], choices: ['198', '343'].map(choice) }
  } };
  const run = { scene: '95', turn: 11, endurance: 20, gold: 0, inventory: ['Arco', 'Carcaj', '2 Flechas'], disciplines: [] };
  for (const [scene, roll, expected] of [
    ['95', 3, '155'], ['95', 4, '12'], ['243', 3, '155'], ['243', 4, '292'],
    ['243', 8, '292'], ['243', 9, '264'], ['268', 5, '155'], ['268', 6, '236'],
    ['268', 8, '236'], ['268', 9, '75']
  ]) {
    const { run: shot } = resolveScriptedRoll(book, { ...run, scene }, 0, () => (roll + .5) / 10);
    assert.equal(shot.scene, expected);
    assert.equal(shot.last.roll, roll);
    assert.deepEqual(shot.inventory, ['Arco', 'Carcaj', '1 Flecha']);
  }
  const jakan = { ...run, inventory: ['Jakan', 'Carcaj', '1 Flecha'] };
  assert.equal(resolveScriptedRoll(book, jakan, 0, () => .5).run.inventory.at(-1), '0 Flechas');
  const spent = { ...jakan, inventory: ['Jakan', 'Carcaj', '0 Flechas'] };
  for (const scene of ['162', '278', '198', '95', '243', '268']) {
    assert.equal(resolveScriptedRoll(book, { ...spent, scene }, 0, () => .9), null);
    assert.equal(advance(book, { ...spent, scene }, 0).scene, '343');
  }
  const expert = { ...run, scene: '268', disciplines: ['Maestría en el Manejo de Armas'],
    magnakaiMasteries: ['Arco'], inventory: ['Arco de Plata de Duadon', 'Carcaj', '1 Flecha'] };
  for (const [value, dest] of [[0, '236'], [3, '75'], [9, '75']]) {
    const result = resolveScriptedRoll(book, expert, 6, () => (value + .5) / 10).run;
    assert.equal(result.scene, dest);
    assert.equal(result.last.roll, value + 6);
  }
  const saved = resolveScriptedRoll(book, { ...run, tableRoll: 4 }, 0, () => assert.fail('La tirada guardada no se repite.'));
  assert.equal(saved.raw, null);
  assert.equal(saved.run.scene, '12');
});

test('los tres encuentros con el yawshath conservan la apertura, los umbrales de huida y la ronda manual previa', () => {
  const book = { id: 'ls-6', mode: 'manual', scenes: Object.fromEntries([12, 155, 343].map(scene => [scene, {
    text: ['Yawshath: DESTREZA EN EL COMBATE 22 RESISTENCIA ' + (scene === 12 ? 32 : 38)],
    choices: [{ to: '305', label: 'Huir' }, { to: '112', label: 'Si vences' }]
  }])) };
  const run = { scene: '12', turn: 9, endurance: 25, combatSkill: 22, inventory: ['Espada'], disciplines: [] };
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [2, 3]));
  for (const [scene, firstEscape, firstPenalty, freeRounds] of [['12', 0, 0, 2], ['155', 4, 4, 0], ['343', 3, 0, 0]]) {
    let state = { ...run, scene };
    const encounter = combatEncounter(book, state);
    assert.equal(combatStatus(state, encounter).enemyEndurance, scene === '12' ? 32 : 38);
    for (let round = 0; round <= 4; round++) {
      assert.equal(combatStatus(state, encounter).canEscape, round >= firstEscape);
      const next = resolveBookCombat(state, encounter, table, { random: () => .5 });
      assert.equal(next.bookCombat.last.difference, round === 0 && firstPenalty ? -firstPenalty : 0);
      assert.equal(next.bookCombat.last.received, round < freeRounds ? 0 : 3);
      state = next;
    }
  }
  const restored = applyCombatRound({ ...run, scene: '343' }, 38, 2, 5);
  const encounter = combatEncounter(book, restored);
  const resumed = combatStatus(restored, encounter);
  assert.equal(resumed.round, 1);
  assert.equal(resumed.enemyEndurance, 33);
  assert.equal(resumed.kaiEndurance, 23);
});

test('Taunor aplica el Círculo de Fuego y los doce puntos de daño de la escalera una vez', () => {
  const go = to => ({ to, label: 'Continuar' });
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    169: { text: [], choices: [{ to: '65', label: 'Si has completado el Círculo de Fuego' }, go('222'), go('285')] },
    65: { text: [] }, 285: { text: [] },
    222: { text: ['Pierdes 12 puntos de RESISTENCIA.'], choices: [go('106')] },
    106: { text: ['Llenas la botella con Agua de Taunor para restablecer 6 puntos de Resistencia.'] }
  } };
  const run = { scene: '169', turn: 8, endurance: 15, initialEndurance: 25, gold: 0, disciplines: [], inventory: [] };
  assert.deepEqual(sceneForRun(book, run).choices.map(choice => choice.to), ['222', '285']);
  const novice = { ...run, disciplines: ['Arte de Cazar'] };
  assert.equal(advance(book, novice, 0).scene, '222');
  const trained = { ...run, disciplines: ['Arte de Cazar', 'Maestría en el Manejo de Armas'] };
  assert.deepEqual(sceneForRun(book, trained).choices.map(choice => choice.to), ['65', '285']);
  assert.equal(advance(book, trained, 0).endurance, 15);
  assert.equal(advance(book, trained, 1).scene, '285');
  const crushed = advance(book, run, 0);
  assert.equal(crushed.endurance, 3);
  assert.equal(applySceneEntry(book, crushed), crushed);
  const safe = advance(book, crushed, 0);
  assert.equal(safe.scene, '106');
  assert.equal(collectFind(book, safe, 'taunor:106:agua:beber').endurance, 9);
  const killed = advance(book, { ...run, endurance: 12 }, 0);
  assert.equal(killed.endurance, 0);
  assert.equal(advance(book, killed, 0), killed);
});

test('Taunor resuelve el nicho con Invisibilidad y registra las tres muertes de la huida', () => {
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    69: { text: ['Si posees Invisibilidad, suma 5 al número.'], choices: ['128', '246'].map(to => ({ to, label: 'Continuar' })) },
    128: { text: ['Los monstruos te vencen y te despedazan.'] },
    192: { text: ['Tu búsqueda y tu vida acaban así en los calabozos.'] },
    311: { text: ['Tu búsqueda y tu vida terminan aquí.'] },
    246: { text: ['Llenas la botella de Agua de Taunor que restablece 6 puntos de RESISTENCIA.'],
      choices: [{ to: '338', label: 'Continuar' }] },
    338: { text: ['El bastón de roble yace en el suelo. Lo recuperas.'] }
  } };
  const run = { scene: '69', turn: 3, endurance: 20, initialEndurance: 30, gold: 0, disciplines: [], inventory: [] };
  const unseen = { ...run, disciplines: ['Invisibilidad'] };
  for (const [state, bonus, roll, expected] of [
    [run, 0, 5, '128'], [run, 0, 6, '246'], [unseen, 5, 0, '128'], [unseen, 5, 1, '246']
  ]) {
    const { run: outcome } = resolveScriptedRoll(book, state, bonus, () => (roll + .5) / 10);
    assert.equal(outcome.scene, expected);
    assert.equal(outcome.last.roll, roll + bonus);
    assert.equal(outcome.endurance, expected === '128' ? 0 : 20);
  }
  const resumed = resolveScriptedRoll(book, { ...unseen, tableRoll: 1 }, 5, () => assert.fail('La tirada guardada no se repite.'));
  assert.equal(resumed.raw, null);
  const water = collectFind(book, resumed.run, 'taunor:246:agua:guardar');
  const returned = advance(book, water, 0);
  assert.deepEqual(returned.inventory, ['Agua de Taunor', 'Bastón de Roble']);
  for (const scene of ['128', '192', '311']) {
    assert.equal(applySceneEntry(book, { ...run, scene }).endurance, 0);
  }
});

test('la emboscada de Cyrilus exige y gasta una flecha en cada acceso', () => {
  const melee = { to: '203', label: 'Atacar cuerpo a cuerpo' };
  const ranged = { to: '20', label: 'Si tienes un arco, dispara.' };
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    ...Object.fromEntries([74, 196, 227, 330].map(scene => [scene, { text: [], choices: [ranged, melee,
      ...(scene === 227 ? [] : [{ to: '227', label: 'Seguirlos' }])] }])),
    20: { text: [], choices: [{ to: '188', label: 'Seguir' }] },
    203: { text: [], choices: [{ to: '188', label: 'Seguir' }] },
    188: { text: [] }
  } };
  const run = { turn: 12, endurance: 19, gold: 0, inventory: ['Jakan', 'Carcaj', '1 Flecha'], disciplines: [] };
  for (const scene of ['74', '196', '227', '330']) {
    const shot = advance(book, { ...run, scene }, 0);
    assert.equal(shot.scene, '20');
    assert.deepEqual(shot.inventory, ['Jakan', 'Carcaj', '0 Flechas']);
    assert.deepEqual(advance(book, shot, 0).inventory, shot.inventory);
    const without = { ...run, scene, inventory: ['Arco de Plata de Duadon', 'Carcaj', '0 Flechas'] };
    assert.equal(advance(book, without, 0).scene, '203');
    assert.deepEqual(advance(book, without, 0).inventory, without.inventory);
  }
});

test('la venta de Varetta liquida cena, habitación y cuadra desde la decisión', () => {
  const go = to => ({ to, label: 'Continuar' });
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    253: { text: ['Una habitación por una noche cuesta 2 Coronas de Oro, más 1 Corona por el alojamiento del caballo.'],
      choices: ['35', '54'].map(go) },
    35: { text: ['Las ratas han roído un agujero y se han comido todos los alimentos que tenías dentro.'], choices: [go('272')] },
    54: { text: ['Pierdes 2 puntos de RESISTENCIA.'], choices: [go('272')] },
    272: { text: [] },
    46: { text: ['Das una última mirada al bastón de roble que señala su tumba.'], choices: [go('168')] },
    168: { text: [] }
  } };
  const run = { scene: '253', endurance: 20, gold: 4, turn: 20, inventory: ['2 Comidas', 'Agua de Taunor', 'Cuerda'], disciplines: [] };
  const expectations = [
    { gold: 4, index: 0, to: '35', balance: 0, endurance: 20, inventory: ['Agua de Taunor', 'Cuerda'] },
    { gold: 3, index: 0, to: '35', balance: 0, endurance: 20, inventory: ['Agua de Taunor', 'Cuerda'] },
    { gold: 3, index: 1, to: '35', balance: 0, endurance: 17, inventory: ['Agua de Taunor', 'Cuerda'] },
    { gold: 2, index: 0, to: '54', balance: 1, endurance: 18, inventory: run.inventory },
    { gold: 0, index: 0, to: '54', balance: 0, endurance: 18, inventory: ['Comida', 'Agua de Taunor', 'Cuerda'] },
    { gold: 0, index: 1, to: '54', balance: 0, endurance: 15, inventory: run.inventory }
  ];
  for (const { gold, index, to, balance, endurance, inventory } of expectations) {
    const next = advance(book, { ...run, gold }, index);
    assert.equal(next.scene, to);
    assert.equal(next.gold, balance);
    assert.equal(next.endurance, endurance);
    assert.deepEqual(next.inventory, inventory);
    assert.equal(applySceneEntry(book, next), next);
    const morning = advance(book, next, 0);
    assert.equal(morning.scene, '272');
    assert.equal(morning.gold, balance);
    assert.equal(morning.endurance, endurance);
  }
  const withoutPack = { ...run, gold: 0, backpackLost: true };
  assert.equal(sceneForRun(book, withoutPack).choices.length, 1);
  assert.equal(advance(book, { ...withoutPack, endurance: 5 }, 0).endurance, 0);
  const grave = { ...run, scene: '46', inventory: [...run.inventory, 'Bastón de Roble de Cyrilus', 'Bastón'] };
  assert.deepEqual(applySceneEntry(book, grave).inventory, [...run.inventory, 'Bastón']);
});

test('los frutos de aléter se compran de uno en uno y ocupan un espacio por puñado', () => {
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    123: { text: ['Un puñado de Frutos de Aléter cuesta 3 Coronas de Oro.'], choices: [{ to: '100', label: 'Continuar' }] },
    100: { text: [] }
  } };
  const opening = { scene: '123', turn: 9, endurance: 18, gold: 12,
    inventory: ['Agua de Taunor', 'Cuerda'], disciplines: [] };
  let run = opening;
  for (let i = 1; i <= 3; i++) {
    const [offer] = availableFinds(book, run);
    assert.ok(offer);
    run = collectFind(book, run, offer.id);
    assert.equal(run.gold, opening.gold - i * 3);
    assert.equal(backpackSlots(run.inventory), 2 + i);
    assert.equal(aletherFruitCount(run.inventory), i);
    assert.equal(collectFind(book, run, offer.id), run);
  }
  assert.deepEqual(availableFinds(book, run), []);
  assert.deepEqual(advance(book, run, 0).inventory, run.inventory);
  assert.deepEqual(availableFinds(book, { ...run, inventory: [] }), []);
  assert.deepEqual(availableFinds(book, { ...opening, gold: 2 }), []);
  assert.deepEqual(availableFinds(book, { ...opening, backpackLost: true }), []);
  const limited = { ...opening, inventory: ['7 Comidas'] };
  const packed = collectFind(book, limited, availableFinds(book, limited)[0].id);
  assert.equal(backpackSlots(packed.inventory), 8);
  assert.deepEqual(availableFinds(book, packed), []);
  assert.deepEqual(selectBackpackPositions(run.inventory, [3]), ['Frutos de Aléter']);
  assert.deepEqual(loseBackpackPositions(run.inventory, [3]), ['Agua de Taunor', 'Cuerda', '2 Puñados de Frutos de Aléter']);
  assert.deepEqual(inventoryChanges(run, { ...run, inventory: loseBackpackPositions(run.inventory, [3]) }),
    [{ name: 'Frutos de Aléter', delta: -1 }]);
});

test('Barbarroja combina Control Animal y aléter sin modificar la destreza de ficha', () => {
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    71: { text: ['Barbarroja: DESTREZA EN EL COMBATE 19 RESISTENCIA 28'],
      choices: [{ to: '279', label: 'Huir' }, { to: '237', label: 'Si vences' }] },
    237: { text: [] }, 279: { text: [] }
  } };
  const run = { scene: '71', turn: 9, endurance: 20, combatSkill: 19, inventory: ['Espada', '2 Puñados de Frutos de Aléter'],
    disciplines: ['Control Animal'] };
  const encounter = combatEncounter(book, run);
  assert.equal(combatStatus(run, encounter).canEscape, true);
  assert.deepEqual(combatEscapeDestinations(encounter), ['279']);
  const prepared = prepareCombatAlether(book, run, encounter);
  assert.deepEqual(prepared.inventory, ['Espada', 'Frutos de Aléter']);
  assert.equal(prepareCombatAlether(book, prepared, encounter), prepared);
  assert.equal(prepareCombatAlether(book, run, { ...encounter, archery: {} }), run);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [2, 1]));
  const fight = (state, fightRules = encounter) => resolveBookCombat(state, fightRules, table, { random: () => .5 });
  const first = fight(run);
  assert.equal(first.bookCombat.last.difference, 2);
  assert.equal(prepareCombatAlether(book, first, encounter), first);
  const enhanced = fight(prepared);
  assert.equal(enhanced.bookCombat.last.difference, 4);
  assert.equal(fight(enhanced).bookCombat.last.difference, 4);
  assert.equal(enhanced.combatSkill, run.combatSkill);
  assert.equal(fight({ ...prepared, turn: prepared.turn + 1 }).bookCombat.last.difference, 2);
  const untrained = { ...run, disciplines: [] };
  assert.equal(fight(untrained, combatEncounter(book, untrained)).bookCombat.last.difference, 0);
  const manual = applyCombatRound(run, 28, 1, 2);
  assert.equal(prepareCombatAlether(book, manual, encounter), manual);
});

test('Varetta guarda la apuesta del acertijo antes de resolver exactamente una respuesta', () => {
  const choice = to => ({ to, label: 'Continuar' });
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    199: { text: [], choices: ['245', '253'].map(choice) },
    245: { text: ['Primero decide cuántas Coronas de Oro vas a apostar.'], choices: ['50', '113', '223', '62'].map(choice) },
    50: { text: [], choices: [choice('253')] }, 113: { text: [], choices: [choice('253')] },
    223: { text: [], choices: [choice('253')] }, 62: { text: [], choices: [choice('253')] },
    253: { text: [], choices: [] }
  } };
  const opening = { ...newRun(book), scene: '245', phase: 'story', turn: 21, gold: 6 };
  assert.equal(advance(book, opening, 0), opening);
  assert.equal(resolveScriptedRoll(book, opening, 0), null);
  assert.equal(resolveScriptedRoll(book, opening, 7), null);
  assert.equal(resolveScriptedRoll(book, opening, 1.5), null);
  const { run: staked, raw } = resolveScriptedRoll(book, opening, 4, () => assert.fail('El acertijo no usa azar.'));
  assert.equal(raw, null);
  assert.equal(staked.scene, '245');
  assert.equal(staked.gold, 6);
  assert.equal(validRun(book, staked), true);
  assert.equal(resolveScriptedRoll(book, staked, 1), null);
  for (const [index, section] of ['50', '113', '223', '62'].entries()) {
    const resolved = advance(book, staked, index);
    assert.equal(resolved.scene, section);
    assert.equal(resolved.gold, section === '62' ? 10 : 2);
    assert.equal(advance(book, resolved, 0).gold, resolved.gold);
  }
  const abundant = { ...opening, gold: 49 };
  const backed = resolveScriptedRoll(book, abundant, 49).run;
  assert.equal(advance(book, backed, 3).gold, 50);
  const empty = { ...opening, gold: 0 };
  assert.equal(advance(book, empty, 0).scene, '253');
  assert.equal(advance(book, { ...empty, scene: '199' }, 0).scene, '253');
  assert.equal(advance(book, { ...staked, turn: 22 }, 0).scene, '245');
});

test('los ladrones de Varetta respetan Arte de Cazar, la herida y el botín único', () => {
  const choice = to => ({ to, label: 'Continuar' });
  const ambush = choices => ({ text: [], choices: [{ to: '114', label: 'Si posees Arte de Cazar' }, ...choices.map(choice)] });
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    299: ambush(['161', '282']), 316: ambush(['282', '161']), 347: ambush(['161', '282']),
    114: { text: ['Ladrón: DESTREZA EN EL COMBATE 15 RESISTENCIA 22'], choices: [choice('88')] },
    282: { text: ['Pierdes 1 punto de RESISTENCIA.', 'Ladrones: DESTREZA EN EL COMBATE 18 RESISTENCIA 25'], choices: [choice('88')] },
    161: { text: ['Al entregar tu bolsa al ladrón sientes dolor.'], choices: [] },
    88: { text: ['Tu rápida victoria sobre los ladrones te proporciona 5 Coronas de Oro.'], choices: [choice('211')] },
    211: { text: [] }
  } };
  const run = { scene: '299', turn: 21, endurance: 18, gold: 4, combatSkill: 19, inventory: ['Espada'], disciplines: [] };
  for (const scene of ['299', '316', '347']) {
    const arrival = { ...run, scene };
    assert.equal(advance(book, arrival, 0).gold, 0);
    assert.equal(advance(book, arrival, 0).endurance, 0);
    const wounded = advance(book, arrival, 1);
    assert.equal(wounded.scene, '282');
    assert.equal(wounded.endurance, 17);
    assert.equal(applySceneEntry(book, wounded), wounded);
    assert.deepEqual(sceneForRun(book, { ...arrival, gold: 0 }).choices.map(c => c.to), ['282']);
    const alert = advance(book, { ...arrival, disciplines: ['Arte de Cazar'] }, 0);
    assert.equal(alert.scene, '114');
    assert.equal(alert.endurance, 18);
  }
  const fighter = { ...run, scene: '114' };
  const encounter = combatEncounter(book, fighter);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [3, 1]));
  const first = resolveBookCombat(fighter, encounter, table, { random: () => .5 });
  const second = resolveBookCombat(first, encounter, table, { random: () => .5 });
  assert.equal(first.bookCombat.last.difference, second.bookCombat.last.difference + 2);
  const hunters = combatEncounter(book, { ...fighter, scene: '282' });
  assert.equal(hunters.enemies[0].skill, 18);
  assert.equal(combatStatus(fighter, encounter).canEscape, false);
  const reward = applySceneEntry(book, { ...run, scene: '88' });
  assert.equal(reward.gold, 9);
  assert.equal(applySceneEntry(book, reward), reward);
  assert.equal(advance(book, reward, 0).gold, 9);
  assert.equal(applySceneEntry(book, { ...run, scene: '88', gold: 48 }).gold, 50);
});

test('Varetta cobra las habitaciones, acepta un objeto y aplica la pérdida o el descanso', () => {
  const go = to => ({ to, label: 'Continuar' });
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    17: { text: ['DORMITORIO COMÚN: 2 Coronas de Oro por noche'], choices: ['144', '202', '251'].map(go) },
    144: { text: ['Descubres que te falta un objeto de la mochila.'], choices: [go('300')] },
    202: { text: ['El descanso nocturno te restablece 1 punto de RESISTENCIA.'], choices: [go('300')] },
    251: { text: ['El descanso nocturno te restablece 3 puntos de RESISTENCIA.'], choices: [go('300')] },
    300: { text: [] }
  } };
  const room = { scene: '17', turn: 12, gold: 5, endurance: 18, initialEndurance: 20,
    inventory: ['Espada', '2 Comidas', 'Mapa de Varetta', 'Agua de Taunor'], disciplines: [] };
  assert.deepEqual(sceneForRun(book, { ...room, gold: 2 }).choices.map(choice => choice.to), ['144']);
  assert.deepEqual(sceneForRun(book, { ...room, gold: 3 }).choices.map(choice => choice.to), ['144', '202']);
  for (const [option, section, gold, endurance] of [[0, '144', 3, 18], [1, '202', 2, 19], [2, '251', 0, 20]]) {
    const night = advance(book, room, option);
    assert.equal(night.scene, section);
    assert.equal(night.gold, gold);
    assert.equal(night.endurance, endurance);
    assert.equal(applySceneEntry(book, night), night);
  }
  const poor = { ...room, gold: 1 };
  const barter = sceneForRun(book, poor).choices;
  assert.deepEqual(barter.map(choice => choice.to), ['144', '144', '144', '144']);
  const surrenderSword = advance(book, poor, 0);
  assert.deepEqual(surrenderSword.inventory, ['2 Comidas', 'Mapa de Varetta', 'Agua de Taunor']);
  const surrenderMeal = advance(book, poor, 1);
  assert.equal(surrenderMeal.gold, 1);
  assert.deepEqual(surrenderMeal.inventory, ['Espada', 'Comida', 'Mapa de Varetta', 'Agua de Taunor']);
  const theft = sceneForRun(book, surrenderMeal).choices;
  assert.equal(theft.length, 2);
  assert.equal(theft.some(choice => /Mapa de Varetta|Espada/u.test(choice.label)), false);
  const morning = advance(book, surrenderMeal, 0);
  assert.equal(morning.scene, '300');
  assert.deepEqual(morning.inventory, ['Espada', 'Mapa de Varetta', 'Agua de Taunor']);
  const empty = { ...poor, inventory: ['Mapa de Varetta', 'Sommerswerd'] };
  assert.equal(advance(book, empty, 0), empty);
  assert.match(sceneForRun(book, empty).unavailableReason, /dos coronas/u);
  assert.equal(advance(book, { ...surrenderMeal, inventory: ['Espada', 'Mapa de Varetta'] }, 0).scene, '300');
});

test('el Mapa de Varetta cuesta cinco coronas y se conserva como objeto especial', () => {
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    165: { text: ['Cuesta 5 Coronas de Oro.'], choices: [{ to: '16', label: 'Comprar' }, { to: '262', label: 'Rechazar' }] },
    16: { text: ['Desenrollas el Mapa de Varetta.'], choices: [{ to: '135', label: 'Seguir' }] },
    135: { text: [] }, 262: { text: [] }
  } };
  const opening = { scene: '165', turn: 10, gold: 5, endurance: 20, inventory: ['8 Comidas'], disciplines: [] };
  const owned = advance(book, opening, 0);
  assert.equal(owned.scene, '16');
  assert.equal(owned.gold, 0);
  assert.deepEqual(owned.inventory, ['8 Comidas', 'Mapa de Varetta']);
  assert.equal(backpackSlots(owned.inventory), 8);
  assert.equal(applySceneEntry(book, owned), owned);
  assert.equal(advance(book, owned, 0).gold, 0);
  const rejected = advance(book, { ...opening, gold: 4 }, 0);
  assert.equal(rejected.scene, '262');
  assert.deepEqual(rejected.inventory, opening.inventory);
});

test('Gwynian recuerda la cabaña del camino de los Invasores aunque se pierda el pergamino', () => {
  const abismo = { id: 'ls-4', mode: 'manual', scenes: { 84: { text: ['Guardas el Pergamino en tu mochila.'] } } };
  const arrival = applySceneEntry(abismo, { scene: '84', turn: 15, gold: 4, endurance: 18, inventory: [], disciplines: [] });
  assert.equal(arrival.visitedInvasionRoadCabin, true);
  assert.equal(visitedInvasionRoadCabin({ ...arrival, scene: '350', inventory: [] }), true);
  assert.equal(visitedInvasionRoadCabin({ scene: '350', collectedFinds: ['abismo:84:pergamino'] }), true);
  assert.equal(visitedInvasionRoadCabin({ scene: '350', inventory: ['Pergamino'] }), false);
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    127: { text: [], choices: [{ to: '233', label: 'Si has visitado la cabaña del camino de los Invasores' },
      { to: '6', label: 'Si nunca has estado allí' }] },
    320: { text: [], choices: [{ to: '195', label: 'Si posees Sentido de Orientación o Adivinación' },
      { to: '226', label: 'Entrar en la capilla' }, { to: '127', label: 'Ir al observatorio' }] },
    6: { text: [] }, 233: { text: [] }, 195: { text: [] }, 226: { text: [] }
  } };
  const run = { ...arrival, scene: '127', visitedInvasionRoadCabin: false };
  assert.equal(advance(book, run, 0).scene, '6');
  assert.equal(advance(book, { ...run, visitedInvasionRoadCabin: true }, 0).scene, '233');
  const chapel = { ...run, scene: '320' };
  assert.deepEqual(sceneForRun(book, chapel).choices.map(choice => choice.to), ['226', '127']);
  for (const name of ['Sentido de Orientación', 'Adivinación']) {
    assert.equal(advance(book, { ...chapel, disciplines: [name] }, 0).scene, '195');
  }
});

test('Gwynian entrega la llave una vez y las provisiones respetan los ocho espacios y las dos armas', () => {
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    158: { text: ['Guardas la Pequeña Llave de Plata que Gwynian te ha dado.'], choices: [{ to: '175', label: 'Continuar' }] },
    175: { text: [] },
    293: { text: ['Recuerda borrar la Pequeña Llave de Plata de tu Hoja de Acción.'] }
  } };
  const run = { scene: '158', turn: 21, dialogueStep: 0, endurance: 20, gold: 5, disciplines: [],
    inventory: ['Daga', 'Espada', '7 Comidas'] };
  assert.equal(availableFinds(book, run).some(find => find.item === tekaroCryptKey), false);
  const given = advanceDialogue(book, run);
  assert.equal(given.inventory.at(-1), tekaroCryptKey);
  assert.equal(backpackSlots(given.inventory), 7);
  assert.deepEqual(advanceDialogue(book, given).inventory, given.inventory);
  assert.deepEqual(advance(book, given, 0).inventory, given.inventory);
  assert.deepEqual(advance(book, run, 0).inventory, given.inventory);
  assert.deepEqual(advanceDialogue(book, { ...run, inventory: [...run.inventory, 'Llave de Plata'] }).inventory,
    [...run.inventory, 'Llave de Plata']);
  const rations = availableFinds(book, given).find(find => find.meals);
  const full = collectFind(book, given, rations.id);
  assert.deepEqual(full.inventory, ['Daga', 'Espada', tekaroCryptKey, '8 Comidas']);
  assert.equal(availableFinds(book, full).some(find => find.meals || find.slots), false);
  const replacement = availableFinds(book, full).find(find => find.trade === 'Daga' && find.item === 'Estaca');
  const armed = collectFind(book, full, replacement.id);
  assert.deepEqual(armed.inventory, ['Espada', tekaroCryptKey, '8 Comidas', 'Estaca']);
  assert.equal(availableFinds(book, armed).some(find => find.item === 'Estaca'), false);
  const fromEmpty = { ...given, inventory: [tekaroCryptKey, 'Comida'] };
  let packed = fromEmpty;
  for (let number = 1; number <= 3; number++) packed = collectFind(book, packed, 'varetta:158:comida:' + number);
  assert.deepEqual(packed.inventory, [tekaroCryptKey, '4 Comidas']);
  assert.equal(availableFinds(book, packed).some(find => find.meals), false);
  const used = applySceneEntry(book, { ...armed, scene: '293' });
  assert.deepEqual(used.inventory, ['Espada', '8 Comidas', 'Estaca']);
  assert.equal(applySceneEntry(book, used), used);
});

test('Amory cobra y retira el Cess sin duplicarlo y conserva las dos entradas de la edición', () => {
  const go = to => ({ to, label: 'Continuar' });
  const buy = { to: '304', label: 'Si quieres pagar 3 Coronas de Oro' };
  const paid = { text: ['Te guardas el Cess en el bolsillo.'], choices: [go('146')] };
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    27: { text: [], choices: [go('273'), buy, go('146')] },
    273: { text: [], choices: [buy, go('146'), go('160')] },
    160: paid, 304: paid, 146: { text: [] },
    96: { text: [], choices: [{ to: '49', label: 'Si tienes un Cess' }, { to: '221', label: 'Si no tienes ese objeto especial' }] },
    49: { text: ['El guardia te arrebata de la mano la tarjeta azul.'], choices: [go('129')] },
    221: { text: [], choices: [go('129')] },
    129: { text: ['Tu vida y tu búsqueda acaban aquí.'], choices: [] }
  } };
  const run = { scene: '27', turn: 12, gold: 3, endurance: 18, inventory: ['Cuerda'], disciplines: [] };
  assert.equal(sceneForRun(book, { ...run, gold: 2 }).choices.some(option => option.to === '304'), false);
  const bought = advance(book, run, 1);
  assert.equal(bought.scene, '304');
  assert.equal(bought.gold, 0);
  assert.deepEqual(bought.inventory, ['Cuerda', 'Cess']);
  assert.equal(backpackSlots(bought.inventory), 1);
  assert.equal(applySceneEntry(book, bought), bought);
  assert.deepEqual(advance(book, bought, 0).inventory, bought.inventory);
  const asked = advance(book, run, 0);
  const seized = advance(book, asked, 2);
  assert.equal(seized.scene, '160');
  assert.equal(seized.gold, 3);
  assert.deepEqual(seized.inventory, ['Cuerda', 'Cess']);
  assert.equal(advance(book, asked, 0).gold, 0);
  const guard = { ...run, scene: '96', inventory: ['Cess para Amory', 'Cuerda'] };
  const admitted = advance(book, guard, 0);
  assert.equal(admitted.scene, '49');
  assert.deepEqual(admitted.inventory, ['Cuerda']);
  assert.equal(advance(book, admitted, 0).endurance, 0);
  assert.equal(advance(book, { ...guard, inventory: [] }, 0).scene, '221');
  assert.equal(advance(book, advance(book, { ...guard, inventory: [] }, 0), 0).endurance, 0);
});

test('la pausa de Amory resuelve ración, Arte de Cazar o hambre antes de tomar un camino', () => {
  const go = to => ({ to, label: 'Continuar' });
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    146: { text: ['Tienes que comer ahora o perderás 3 puntos de RESISTENCIA.'], choices: ['96', '247'].map(go) },
    96: { text: [] }, 247: { text: [] },
    220: { text: ['Recuerda descontar de tu Carta de Acción las Coronas que eches.'], choices: [go('73')] },
    73: { text: [] }
  } };
  const run = { scene: '146', turn: 12, gold: 4, endurance: 12, inventory: ['2 Comidas'], disciplines: [] };
  assert.equal(advance(book, run, 0), run);
  const fed = takeMeal(book, run, 'ration');
  assert.deepEqual(fed.inventory, ['Comida']);
  assert.equal(fed.endurance, 12);
  assert.equal(takeMeal(book, fed, 'ration'), fed);
  assert.equal(advance(book, fed, 0).scene, '96');
  assert.equal(advance(book, fed, 1).scene, '247');
  const hunter = { ...run, disciplines: ['Arte de Cazar'] };
  const hunted = takeMeal(book, hunter, 'hunt');
  assert.equal(hunted.endurance, 12);
  assert.deepEqual(hunted.inventory, run.inventory);
  assert.equal(advance(book, hunted, 1).scene, '247');
  const empty = { ...run, backpackLost: true };
  const hungry = takeMeal(book, empty, 'skip');
  assert.equal(hungry.endurance, 9);
  assert.equal(advance(book, hungry, 1).scene, '247');
  const dead = takeMeal(book, { ...empty, endurance: 3 }, 'skip');
  assert.equal(dead.endurance, 0);
  assert.equal(advance(book, dead, 0), dead);
  assert.equal(sceneForRun(book, { ...run, scene: '220' }).donation, true);
});

test('Soren cobra un billete por destino y conserva la compra hasta Eula', () => {
  const go = to => ({ to, label: 'Continuar' });
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    102: { text: ['A Luyen: 10 Coronas de Oro'], choices: ['10', '68'].map(go) },
    10: { text: ['Pagas al hombre y descuentas esas Coronas de Oro.'], choices: [go('82')] },
    82: { text: [], choices: [go('341')] }, 68: { text: [] },
    124: { text: [], choices: [{ to: '59', label: 'Si compraste un billete para el Kazonara en Soren' },
      { to: '290', label: 'Si no lo compraste' }] }, 59: { text: [] }, 290: { text: [] }, 341: { text: [] }
  } };
  const run = { scene: '102', turn: 12, gold: 9, endurance: 19, inventory: ['8 Comidas'], disciplines: [] };
  assert.equal(advance(book, run, 0).scene, '68');
  for (const [price, count] of [[10, 1], [15, 2], [20, 3]]) {
    const dock = { ...run, gold: price };
    const seller = advance(book, dock, 0);
    assert.equal(seller.scene, '10');
    assert.equal(sceneForRun(book, seller).choices.length, count);
    const boarding = advance(book, seller, count - 1);
    assert.equal(boarding.scene, '82');
    assert.equal(boarding.gold, 0);
    assert.equal(boarding.kazonaraPaidPassage, true);
    assert.equal(boarding.inventory.at(-1), 'Billete del Kazonara para ' + ['Luyen', 'Rhem', 'Eula'][count - 1]);
    assert.equal(backpackSlots(boarding.inventory), 8);
    assert.equal(advance(book, boarding, 0).gold, 0);
    assert.equal(advance(book, { ...boarding, scene: '124', inventory: [] }, 0).scene, '59');
    assert.equal(advance(book, { ...boarding, scene: '10' }, 0).gold, 0);
  }
  assert.equal(advance(book, { ...run, scene: '10' }, 0).scene, '68');
  assert.equal(advance(book, { ...run, scene: '124' }, 0).scene, '290');
  assert.equal(advance(book, { ...run, scene: '124', inventory: ['Billete para Rhem'] }, 0).scene, '59');
});

test('el Círculo de Solaris evita la herida del Kazonara y permite llegar al abordaje', () => {
  const go = to => ({ to, label: 'Continuar' });
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    341: { text: [], choices: [{ to: '131', label: 'Si has completado el Círculo de la Ciencia de Solaris' }, go('44')] },
    131: { text: [], choices: [go('224')] },
    44: { text: ['Pierdes 2 puntos de RESISTENCIA.'], choices: [go('224')] }, 224: { text: [] }
  } };
  const run = { scene: '341', turn: 13, gold: 1, endurance: 19, inventory: [], disciplines: ['Invisibilidad', 'Arte de Cazar'] };
  const injured = advance(book, run, 0);
  assert.equal(injured.scene, '44');
  assert.equal(injured.endurance, 17);
  assert.equal(applySceneEntry(book, injured), injured);
  assert.equal(advance(book, injured, 0).endurance, 17);
  const lookout = advance(book, { ...run, disciplines: [...run.disciplines, 'Sentido de Orientación'] }, 0);
  assert.equal(lookout.scene, '131');
  assert.equal(advance(book, lookout, 0).endurance, 19);
});

test('el camino de Soren conserva la primera huida, el botín y la comida del vado', () => {
  const go = to => ({ to, label: 'Continuar' });
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    73: { text: [], choices: [{ to: '173', label: 'Si posees la Disciplina del Magnakai de Medicina' }, go('337'), go('191')] },
    173: { text: [], choices: ['337', '191'].map(go) },
    337: { text: ['Ladrones de tumbas: DESTREZA EN EL COMBATE 17 RESISTENCIA 32'], choices: ['191', '40'].map(go) },
    40: { text: ['Encuentras 27 Coronas de Oro, una Botella de vino y un Espejo.'], choices: [go('191')] },
    191: { text: ['Debes comer ahora o perderás 3 puntos de RESISTENCIA.'], choices: [go('102')] }, 102: { text: [] }
  } };
  const run = { scene: '73', turn: 12, gold: 30, combatSkill: 20, endurance: 20, inventory: ['Espada', '7 Comidas'], disciplines: [] };
  assert.equal(advance(book, { ...run, disciplines: ['Medicina'] }, 0).scene, '173');
  const fight = advance(book, run, 0);
  const encounter = combatEncounter(book, fight);
  assert.equal(combatStatus(fight, encounter).canEscape, true);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [2, 1]));
  const round = resolveBookCombat(fight, encounter, table, { random: () => .5 });
  assert.equal(combatStatus(round, encounter).canEscape, false);
  const grave = { ...fight, scene: '40' };
  const spoils = collectFind(book, grave, 'soren:40:oro');
  assert.equal(spoils.gold, 50);
  assert.equal(collectFind(book, spoils, 'soren:40:oro'), spoils);
  const packed = collectFind(book, spoils, 'soren:40:espejo');
  assert.equal(backpackSlots(packed.inventory), 8);
  assert.equal(collectFind(book, packed, 'soren:40:vino'), packed);
  const ford = advance(book, packed, 0);
  assert.equal(advance(book, ford, 0), ford);
  const fed = takeMeal(book, ford, 'ration');
  assert.ok(fed.inventory.includes('6 Comidas'));
  assert.equal(advance(book, fed, 0).scene, '102');
});

test('Quarlen resuelve el salto con Control Animal y retira dos objetos de la mochila antes de continuar', () => {
  const choice = to => ({ to, label: 'Continuar' });
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    9: { text: ['Diez Coronas de Oro le convertirán en un huésped bienvenido.'], choices: ['332', '261', '137'].map(choice) },
    72: { text: ['Si posees Control Animal suma 2 al número.'], choices: ['36', '166', '274'].map(choice) },
    166: { text: ['Tacha dos objetos de la mochila.'], choices: [choice('332')] },
    187: { text: ['Pierdes 3 puntos de RESISTENCIA.'], choices: [choice('22')] },
    261: { text: ['Si posees Control Animal, suma 3 al número.'], choices: ['99', '187', '22'].map(choice) },
    36: { text: [], choices: [] }, 274: { text: [], choices: [] }, 332: { text: [], choices: [] }
  } };
  const run = { scene: '72', turn: 4, endurance: 20, gold: 0, disciplines: [], inventory: ['Espada', 'Yelmo', '2 Comidas', 'Cuerda'] };
  assert.equal(resolveScriptedRoll(book, run, 0, () => 0).run.scene, '36');
  const trained = { ...run, disciplines: ['Control Animal'] };
  assert.equal(resolveScriptedRoll(book, trained, 2, () => .6).run.scene, '274');
  const fallen = resolveScriptedRoll(book, trained, 2, () => 0).run;
  assert.equal(fallen.scene, '166');
  assert.deepEqual(quarlenLossOptions(book, fallen).map(option => option.position), [1, 2, 3]);
  assert.equal(advance(book, fallen, 0), fallen);
  const withoutMeal = discardQuarlenItem(book, fallen, 1);
  assert.equal(advance(book, withoutMeal, 0), withoutMeal);
  const withoutRope = discardQuarlenItem(book, withoutMeal, 2);
  assert.deepEqual(withoutRope.inventory, ['Espada', 'Yelmo', 'Comida']);
  assert.equal(advance(book, withoutRope, 0).scene, '332');
  const offered = { ...run, scene: '9', gold: 9 };
  assert.equal(advance(book, offered, 0), offered);
  assert.equal(advance(book, { ...offered, gold: 10 }, 0).gold, 0);
  const scraped = resolveScriptedRoll(book, { ...trained, scene: '261' }, 3, () => 0).run;
  assert.equal(scraped.scene, '187');
  assert.equal(scraped.endurance, 17);
  assert.deepEqual(applySceneEntry(book, scraped), scraped);
});

test('Quarlen cobra la cena y la habitación en su diálogo y descuenta una ración al subir', () => {
  const choice = to => ({ to, label: 'Continuar' });
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    332: { text: [], choices: ['91', '346', '172', '232'].map(choice) },
    172: { text: ['Y el pago por adelantado.'], choices: [choice('219')] },
    232: { text: ['Son tres Coronas de Oro, por adelantado.'], choices: ['328', '219'].map(choice) },
    328: { text: ['Son 2 Coronas de Oro.'], choices: [choice('219')] },
    219: { text: [], choices: [] }
  } };
  const run = { scene: '332', endurance: 20, turn: 0, gold: 5, inventory: ['2 Comidas'], disciplines: [] };
  const go = (state, to) => advance(book, state, sceneForRun(book, state).choices.findIndex(entry => entry.to === to));
  const dinner = advanceDialogue(book, go(run, '172'));
  assert.equal(dinner.gold, 3);
  assert.equal([0, 1, 2, 3].reduce(state => advanceDialogue(book, state), dinner).gold, 0);
  const room = advanceDialogue(book, advanceDialogue(book, go({ ...run, gold: 3 }, '232')));
  assert.equal(room.gold, 0);
  assert.deepEqual(sceneForRun(book, room).choices.map(entry => entry.to), ['219']);
  const upstairs = go(room, '219');
  assert.deepEqual(upstairs.inventory, ['Comida']);
  assert.deepEqual(applySceneEntry(book, upstairs), upstairs);
  const paidDinner = advanceDialogue(book, go(advanceDialogue(book, advanceDialogue(book, go(run, '232'))), '328'));
  assert.equal(paidDinner.gold, 0);
  assert.deepEqual(paidDinner.inventory, ['2 Comidas']);
  const legacy = { ...room, quarlenBillTurn: undefined, dialogueStep: 0, gold: 3 };
  assert.equal(advanceDialogue(book, advanceDialogue(book, legacy)).gold, 3);
});

test('el jinete de Barrakeesh mantiene las dos retiradas y los tres desenlaces del combate', () => {
  const choices = ['142', '176', '125', '82', '161'].map(to => ({ to, label: to === '82' ? 'Si dura más de tres asaltos' : 'Continuar' }));
  const book = { id: 'ls-5', mode: 'manual', scenes: { 20: { choices, text: ['Jinete: Destreza en el Combate 21 Resistencia 28'] },
    161: { text: ['Restablece la mitad de los puntos de resistencia.'] } } };
  const run = { scene: '20', turn: 2, endurance: 19, inventory: ['Espada'], disciplines: [] };
  const encounter = combatEncounter(book, run);
  assert.deepEqual(combatEscapeDestinations(encounter), ['142', '176']);
  assert.equal(combatStatus(run, encounter).canEscape, true);
  const round = { scene: '20', turn: 2, current: 0, round: 3, enemyEndurance: 8, openingEndurance: 19 };
  assert.equal(combatDestination({ ...run, bookCombat: round }, encounter), '82');
  assert.equal(combatDestination({ ...run, bookCombat: round }, encounter, true), null);
  assert.equal(combatDestination({ ...run, bookCombat: { ...round, current: 1, enemyEndurance: 0 } }, encounter), '125');
  assert.equal(combatDestination({ ...run, endurance: 0, bookCombat: round }, encounter), '161');
  assert.equal(applySceneEntry(book, { ...run, scene: '161', last: { from: '20' }, endurance: 0, bookCombat: round }).endurance, 10);
});

test('la infección de Barrakeesh descuenta resistencia una sola vez por escena y Laumspur la cura', () => {
  const book = { id: 'ls-5', mode: 'manual', scenes: {
    63: { text: ['Puedes morir a consecuencia del envenenamiento de la sangre.'] },
    102: { text: ['Un registro concienzudo de los cadáveres.'] }
  } };
  const start = { scene: '63', turn: 5, endurance: 11, initialEndurance: 24, gold: 48, backpackLost: true,
    inventory: ['Poción de Laumspur', 'Espada'] };
  const infected = applySceneEntry(book, start);
  assert.equal(infected.endurance, 11);
  const weakened = applySceneEntry(book, { ...infected, scene: '102', turn: 6 });
  assert.equal(weakened.endurance, 9);
  assert.deepEqual(applySceneEntry(book, weakened), weakened);
  const equipped = collectFind(book, collectFind(book, weakened, 'desierto:102:llaves'), 'desierto:102:coronas');
  assert.equal(equipped.gold, 50);
  assert.ok(equipped.inventory.includes('Llaves de Carcelero'));
  const healed = drinkHealingPotion(book, equipped);
  assert.equal(healed.endurance, 13);
  assert.equal(healed.inventory.includes('Poción de Laumspur'), false);
  assert.equal(applySceneEntry(book, { ...healed, scene: '150', turn: 7 }).endurance, 13);
});

test('el chat conserva el nombre compuesto cuando el narrador se intercala en el diálogo', () => {
  const scene = { text: ['-Sígueme -dice Loi-Kymar-. Conozco la salida.',
    '-Son las cocinas -susurra Loi-Kymar, señalando la puerta.'] };
  const { lines, parts } = readingContent(scene, true);
  assert.deepEqual(lines.map(line => line.text), ['Sígueme. Conozco la salida.', 'Son las cocinas']);
  assert.deepEqual(parts.filter(part => part.text).map(part => part.text),
    ['dice Loi-Kymar.', 'Susurra Loi-Kymar, señalando la puerta.']);
});

test('el chat separa una orden tras dos puntos y conserva el turno del jugador', () => {
  const { parts, lines } = readingContent({ text: [
    'El capitán se vuelve y ordena a sus hombres: -¡Esperad en el muelle!',
    '-Seguiremos al amanecer -comentas, mirando el mapa.',
    '-Si escampa -replica Paido.'
  ] }, true);
  assert.equal(parts[0].text, 'El capitán se vuelve y ordena a sus hombres:');
  assert.deepEqual(lines.map(({ text }) => text), ['¡Esperad en el muelle!', 'Seguiremos al amanecer', 'Si escampa']);
  assert.equal(lines[1].speaker, 'Tú');
  assert.equal(lines[1].side, 'right');
});


test('La Jungla conserva dos tragos de Larnuma y cobra la ronda del posadero al iniciar la compra', () => {
  const book = { id: 'ls-8', mode: 'manual', start: '188', scenes: {
    188: { text: [], choices: [{ to: '145', label: 'Comprar comida' }, { to: '232', label: 'Secarse' }, { to: '26', label: 'Hablar' }] },
    228: { text: ['Hay licor suficiente para dos tragos.'], choices: [] }
  } };
  const reader = { ...newRun(book), gold: 7, initialEndurance: 24, endurance: 19 };
  assert.equal(advance(book, reader, 0).gold, 3);
  assert.equal(advance(book, { ...reader, gold: 3 }, 0).scene, '188');

  const offer = { ...reader, scene: '228' };
  const collected = collectFind(book, offer, 'jungla:228:larnuma');
  assert.deepEqual(collected.inventory, ['Licor de Larnuma · 2 tragos']);
  const dose = drinkHealingPotion(book, collected);
  assert.equal(dose.endurance, 22);
  assert.deepEqual(dose.inventory, ['Licor de Larnuma · 1 trago']);
  const last = drinkHealingPotion(book, dose);
  assert.equal(last.endurance, 24);
  assert.deepEqual(last.inventory, []);
});

test('Tharro conserva el cambio en Lunas y admite un segundo carcaj', () => {
  const book = { id: 'ls-8', mode: 'manual', start: '168', scenes: {
    168: { text: ['De la pared detrás del mostrador cuelga un cartel.'],
      choices: [{ to: '304', label: 'Mostrar el arco' }, { to: '264', label: 'Salir' }] },
    264: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), gold: 5, inventory: ['Carcaj', '6 Flechas'] };
  assert.equal(collectFind(book, run, 'jungla:168:flecha'), run);
  const purchased = collectFind(book, run, 'jungla:168:carcaj');
  const loaded = collectFind(book, purchased, 'jungla:168:flecha');
  assert.deepEqual([loaded.gold, loaded.junglaMoons], [1, 2]);
  assert.deepEqual(advance(book, loaded, 0).inventory, ['Carcaj', 'Carcaj', '7 Flechas']);
  const first = collectFind(book, { ...run, inventory: [] }, 'jungla:168:carcaj');
  assert.deepEqual(first.inventory, ['Carcaj', '0 Flechas']);
});

test('El vivac de Tharro distingue el frío de la comida pendiente', () => {
  const book = { id: 'ls-8', mode: 'manual', start: '226', scenes: {
    226: { text: ['Pierdes 3 puntos de Resistencia. Debes ahora tomar una Comida o perderás otros 3 puntos de Resistencia.'],
      choices: [{ to: '152', label: 'Seguir camino' }] },
    152: { text: ['Debes tomar ahora una Comida o perderás 3 puntos de Resistencia.'], choices: [] }
  } };
  const cold = applySceneEntry(book, newRun(book));
  assert.equal(cold.endurance, 17);
  assert.deepEqual(mealOptions(book, cold).map(option => option.id), ['skip']);
  const noMeal = takeMeal(book, cold, 'skip');
  assert.equal(noMeal.endurance, 14);
  const valley = advance(book, noMeal, 0);
  assert.equal(valley.scene, '152');
  assert.deepEqual(mealOptions(book, valley).map(option => option.id), ['skip']);
});

test('El tratamiento de korovax cambia el desenlace del bosque y consume una dosis', () => {
  const book = { id: 'ls-8', mode: 'manual', start: '156', scenes: {
    156: { text: ['Debes reducir tu RESISTENCIA en otros 6 puntos.'], choices: [{ to: '31', label: 'Continuar' }] },
    31: { text: [], choices: [{ to: '237', label: 'Herida' }, { to: '91', label: 'Camino' }] },
    237: { text: [], choices: [] },
    91: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), inventory: ['Tintura de Oxidín', 'Tintura de Oxidín'], initialEndurance: 20 };
  const infected = applySceneEntry(book, run);
  assert.equal(infected.endurance, 14);
  assert.equal(advance(book, advance(book, infected, 0), 0).scene, '237');
  const treated = useJunglaRemedy(book, infected, 'oxidin');
  assert.deepEqual(treated.inventory, ['Tintura de Oxidín']);
  assert.equal(treated.endurance, 14);
  assert.equal(advance(book, advance(book, treated, 0), 0).scene, '91');
});

test('La continuidad del Magnakai aplica cada bonificación de círculo una vez', () => {
  const previous = { combatSkill: 16, endurance: 19, gold: 46,
    disciplines: ['Control Animal', 'Medicina', 'Adivinación'],
    inventory: ['Piedra Imán', 'Espada', 'Comida', 'Carcaj', '2 Flechas'] };
  const carried = magnakaiCarryItems(previous).map(({ item }) => item);
  assert.deepEqual(carried, ['Piedra Imán', 'Espada', 'Carcaj', '2 Flechas']);
  const selected = [...previous.disciplines, 'Sentido de Orientación'];
  const issued = { inventory: ['Mapa', 'Carcaj', '6 Flechas'], gold: 11 };
  const jungla = continuingMagnakaiSheet({ id: 'ls-8' }, previous, issued, selected, carried, 2);
  assert.deepEqual(jungla, { combatSkill: 16, endurance: 21, initialEndurance: 21, gold: 50,
    inventory: ['Piedra Imán', 'Espada', 'Carcaj', '2 Flechas', 'Mapa'] });
  assert.equal(continuingMagnakaiSheet({ id: 'ls-9' }, previous, issued, selected, carried, 0).gold, 11);
});

test('La Jungla aplica el rango de Primado al probar la Bor Brew', () => {
  const book = { id: 'ls-8', mode: 'manual', start: '284', scenes: {
    284: { text: ['Si has alcanzado el rango de Primado, suma 3.'], choices: [
      { to: '302', label: 'La cerveza te marea' }, { to: '119', label: 'Resistes la cerveza' }
    ] },
    302: { text: [], choices: [] },
    119: { text: [], choices: [] }
  } };
  const reader = { ...newRun(book), disciplines: ['Invisibilidad', 'Medicina', 'Concentración'] };
  assert.equal(resolveScriptedRoll(book, reader, 0, () => .39).run.scene, '302');
  const primado = { ...reader, disciplines: [...reader.disciplines, 'Adivinación'] };
  const success = resolveScriptedRoll(book, primado, 3, () => .39).run;
  assert.equal(success.scene, '119');
  assert.equal(success.last.roll, 6);
});

test('Las tiradas de Tharro combinan los modificadores de rango y gastan la flecha al disparar', () => {
  const choices = (...ids) => ids.map(to => ({ to, label: to }));
  const book = { id: 'ls-8', mode: 'manual', start: '18', scenes: {
    18: { text: ['Pierdes 2 puntos de resistencia. Control Animal o Arte de Cazar, suma 3.'], choices: choices('57', '234') },
    117: { text: ['Si posees Arte de Cazar, suma 3.'], choices: choices('154', '40', '251') },
    246: { text: ['Si posees Maestría en el manejo del arco, suma 3.'], choices: choices('184', '4', '213') },
    57: { text: [], choices: [] },
    234: { text: [], choices: [] },
    154: { text: [], choices: [] },
    40: { text: [], choices: [] },
    251: { text: [], choices: [] },
    184: { text: ['Disparas tan pronto como atisbas tu blanco.'], choices: [] },
    4: { text: ['Aprovechas la ocasión para disparar una flecha.'], choices: [] },
    213: { text: ['Disparas y la flecha atraviesa el brazo.'], choices: [] }
  } };
  const run = { ...newRun(book), inventory: ['Arco', 'Carcaj', '2 Flechas'], magnakaiMasteries: ['Arco', 'Hacha', 'Maza'],
    disciplines: ['Control Animal', 'Arte de Cazar', 'Adivinación', 'Maestría en el Manejo de Armas'] };
  const ambushed = applySceneEntry(book, run);
  assert.equal(ambushed.endurance, 18);
  assert.equal(scriptedChance(book, ambushed).buttons[0].bonus, 5);
  assert.equal(resolveScriptedRoll(book, ambushed, 5, () => 0).run.scene, '234');
  const flechero = { ...run, scene: '117' };
  assert.equal(scriptedChance(book, flechero).buttons[0].bonus, 4);
  assert.equal(resolveScriptedRoll(book, flechero, 4, () => .09).run.scene, '154');
  assert.equal(resolveScriptedRoll(book, flechero, 4, () => .19).run.scene, '40');
  assert.equal(resolveScriptedRoll(book, flechero, 4, () => .59).run.scene, '251');
  for (const [index, die] of [.09, .29, .59].entries()) {
    const shot = resolveScriptedRoll(book, { ...run, scene: '246' }, 3, () => die).run;
    assert.equal(shot.scene, ['184', '4', '213'][index]);
    assert.deepEqual(shot.inventory, ['Arco', 'Carcaj', '1 Flecha']);
  }
});

test('Los asaltos de Bourn y Kezoor preservan sus reglas de resistencia e inmunidad', () => {
  const passage = (enemy, skill, endurance, next) => ({
    text: [enemy + ': DESTREZA EN EL COMBATE ' + skill + ' RESISTENCIA ' + endurance],
    choices: [{ to: next, label: 'Si vences en la lucha' }]
  });
  const book = { id: 'ls-8', mode: 'manual', start: '251', scenes: {
    40: passage('Bourn el Arquero', 19, 24, '87'),
    251: passage('Bourn el Arquero', 19, 24, '87'),
    159: passage('Kezoor', 28, 45, '46'),
    199: passage('Kezoor', 26, 43, '46'),
    87: { text: ['Encuentras el arco, pero está destrozado.'], choices: [] }
  } };
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [2, 3]));
  const run = { ...newRun(book), combatSkill: 26, endurance: 24, inventory: ['Espada', 'Arco de Plata de Duadon', 'Carcaj', '3 Flechas'] };
  const bourn = combatEncounter(book, run);
  const first = resolveBookCombat(run, bourn, table);
  assert.equal(first.endurance, 24);
  assert.equal(resolveBookCombat(first, bourn, table).endurance, 21);
  const archer = { ...run, scene: '40' };
  assert.equal(resolveBookCombat(archer, combatEncounter(book, archer), table).endurance, 21);
  assert.deepEqual(applySceneEntry(book, { ...run, scene: '87' }).inventory, ['Espada', 'Carcaj', '3 Flechas']);
  for (const [scene, difference] of [['159', -2], ['199', 0]]) {
    const hero = { ...run, scene, disciplines: ['Acometida Psíquica'] };
    const duel = combatEncounter(book, hero);
    const resolved = resolveBookCombat(hero, duel, table, { surge: true });
    assert.equal(resolved.endurance, 22);
    assert.equal(resolved.bookCombat.last.difference, difference);
  }
});

test('El segundo disparo de Kezoor y los dos disparos del templo gastan las flechas disponibles', () => {
  const choices = (...ids) => ids.map(to => ({ to, label: to }));
  const book = { id: 'ls-8', mode: 'manual', start: '4', scenes: {
    4: { text: [], choices: choices('310', '291') },
    310: { text: ['Maestría en el manejo del arco, suma 3.'], choices: choices('184', '213') },
    184: { text: ['Disparas tan pronto como atisbas tu blanco.'], choices: choices('345', '159') },
    213: { text: ['Disparas y la flecha atraviesa el brazo.'], choices: [] },
    291: { text: [], choices: [] },
    93: { text: [], choices: choices('161', '171') },
    161: { text: ['Colocas una Flecha en el Arco y disparas.'], choices: choices('208', '277', '99') },
    208: { text: ['Cargas el arco y disparas una flecha.'], choices: [] }
  } };
  const archer = { ...newRun(book), inventory: ['Arco', 'Carcaj', '2 Flechas'] };
  const next = advance(book, archer, 0);
  assert.equal(resolveScriptedRoll(book, next, 0, () => .99).run.scene, '213');
  const blocked = resolveScriptedRoll(book, next, 0, () => .3).run;
  assert.ok(blocked.inventory.includes('1 Flecha'));
  assert.equal(advance(book, { ...archer, inventory: ['Arco', 'Carcaj', '0 Flechas'] }, 0).scene, '291');
  const temple = advance(book, { ...archer, scene: '93' }, 0);
  assert.ok(temple.inventory.includes('1 Flecha'));
  assert.ok(advance(book, temple, 0).inventory.includes('0 Flechas'));
});

test('Los Helghast conservan las variantes de arma, coste psíquico y disciplina', () => {
  const passage = (skill, to) => ({
    text: ['Helghast de Gnaag: DESTREZA EN EL COMBATE ' + skill + ' RESISTENCIA 48'],
    choices: [{ to, label: 'Continuar' }]
  });
  const book = { id: 'ls-8', mode: 'manual', start: '183', scenes: {
    30: passage(34, '268'), 183: passage(34, '268'), 308: passage(38, '195')
  } };
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [3, 1]));
  const hero = { ...newRun(book), inventory: [], endurance: 25, combatSkill: 30, disciplines: ['Acometida Psíquica'] };
  const borrowed = combatEncounter(book, hero);
  const first = resolveBookCombat(hero, borrowed, table);
  const second = resolveBookCombat(first, borrowed, table);
  assert.equal(first.bookCombat.last.difference, -6);
  assert.equal(second.bookCombat.last.difference, -8);
  assert.equal(first.bookCombat.last.dealt, 0);
  assert.equal(second.bookCombat.last.dealt, 3);
  assert.deepEqual(second.inventory, []);

  const sword = { ...hero, scene: '30', inventory: ['Espada del Sol'] };
  const unshielded = combatEncounter(book, sword);
  const hit = resolveBookCombat(sword, unshielded, table, { surge: true });
  assert.equal(hit.bookCombat.last.difference, 8);
  assert.equal(hit.bookCombat.last.dealt, 6);
  assert.equal(hit.endurance, 20);
  assert.equal(resolveBookCombat({ ...sword, endurance: 2 }, unshielded, table, {
    random: () => { throw new Error('La pérdida inicial impide la tirada'); }
  }).endurance, 0);

  const shield = { ...sword, scene: '308', disciplines: ['Acometida Psíquica', 'Pantalla Psíquica', 'Concentración', 'Adivinación'] };
  const protectedRound = resolveBookCombat(shield, combatEncounter(book, shield), table);
  assert.equal(protectedRound.bookCombat.last.difference, 2);
  assert.equal(protectedRound.endurance, 24);
});

test('Tharro resuelve el arma destruida y permite canjear un especial al guardar el pergamino', () => {
  const choices = (...ids) => ids.map(to => ({ to, label: to }));
  const book = { id: 'ls-8', mode: 'manual', start: '248', scenes: {
    248: { text: [], choices: choices('27', '39', '258') },
    258: { text: ['Pierdes 8 puntos de Resistencia. Tacha esa arma en la lista de tu Carta de Acción.'], choices: choices('27', '75') },
    312: { text: ['Si quieres conservar este pergamino, anótalo en tu Carta de Acción como Objeto Especial.'], choices: [] },
    27: { text: [], choices: [] },
    75: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), inventory: ['Espada', 'Arco', 'Carcaj', '3 Flechas'] };
  const burned = advance(book, run, 2);
  assert.equal(burned.endurance, 12);
  assert.deepEqual(burned.inventory, ['Arco', 'Carcaj', '3 Flechas']);
  assert.equal(sceneForRun(book, burned).choices.length, 1);

  const full = { ...run, scene: '312', inventory: ['12 Petardos'] };
  const offer = availableFinds(book, full);
  assert.equal(offer.length, 1);
  const replaced = collectFind(book, full, offer[0].id);
  assert.deepEqual(replaced.inventory, ['11 Petardos', 'Pergamino de Kezoor']);
  assert.equal(availableFinds(book, replaced).length, 0);
  const otherScroll = { ...full, inventory: ['Pergamino'] };
  assert.deepEqual(collectFind(book, otherScroll, 'jungla:312:pergamino').inventory, ['Pergamino', 'Pergamino de Kezoor']);
});

test('El templo aplica un solo remedio y repone flechas sin desbordar el carcaj', () => {
  const next = to => ({ to, label: 'Continuar' });
  const book = { id: 'ls-8', mode: 'manual', start: '178', scenes: {
    178: { text: ['Te fuerzas a tragar la poción.'], choices: [next('285')] },
    285: { text: [], choices: [] },
    201: { text: ['Encuentras 3 Flechas y provisiones.'], choices: [] }
  } };
  const hero = { ...newRun(book), endurance: 23, initialEndurance: 23,
    inventory: ['Poción de Laumspur', 'Elixir de Rendalim', 'Carcaj', '4 Flechas'] };
  assert.equal(advance(book, hero, 0), hero);
  const treated = useJunglaRemedy(book, hero, 'laumspur');
  assert.deepEqual(treated.inventory, ['Elixir de Rendalim', 'Carcaj', '4 Flechas']);
  assert.equal(treated.endurance, 23);
  assert.equal(useJunglaRemedy(book, treated, 'rendalim'), treated);
  assert.equal(advance(book, treated, 0).scene, '285');

  const treasure = { ...treated, scene: '201' };
  const arrows = collectFind(book, treasure, 'jungla:201:flechas');
  assert.deepEqual(arrows.inventory, ['Elixir de Rendalim', 'Carcaj', '6 Flechas']);
  assert.equal(collectFind(book, arrows, 'jungla:201:flechas'), arrows);
});

test('Las quemaduras del Petardo reducen la destreza actual y la que se hereda en El Caldero', () => {
  const choices = (...ids) => ids.map(to => ({ to, label: to }));
  const book = { id: 'ls-8', mode: 'manual', start: '123', scenes: {
    123: { text: [], choices: choices('339', '105', '81') },
    81: { text: ['Pierdes 12 puntos de RESISTENCIA.'], choices: choices('71') },
    71: { text: ['Tus quemaduras reducen en 5 puntos tu DESTREZA EN EL COMBATE.'], choices: [] }
  } };
  const hero = { ...newRun(book), inventory: ['2 Petardos'], combatSkill: 26, endurance: 24 };
  const exploded = advance(book, hero, 2);
  assert.equal(exploded.endurance, 12);
  assert.deepEqual(exploded.inventory, ['1 Petardo']);
  const burned = advance(book, exploded, 0);
  assert.equal(burned.combatSkill, 21);
  assert.equal(applySceneEntry(book, burned), burned);
  const successor = continuingMagnakaiSheet({ id: 'ls-9' }, burned, { inventory: [], gold: 10 }, [], [], 0);
  assert.equal(successor.combatSkill, 23);
  assert.equal(successor.junglaBurnLoss, 3);
});

test('El Rahgus impone el gas salvo con Concentración o rango de Primado', () => {
  const book = { id: 'ls-8', mode: 'manual', start: '339', scenes: {
    339: { text: ['Antes de avanzar, Paido se detiene: no puedo avanzar más. Cae de rodillas.',
      'Rahgus: DESTREZA EN EL COMBATE 23 RESISTENCIA 33'],
    choices: [{ to: '48', label: 'Eludir el combate' }, { to: '344', label: 'Si vences en la lucha' }] }
  } };
  const hero = { ...newRun(book), endurance: 23, combatSkill: 26, inventory: ['Espada'] };
  const encounter = combatEncounter(book, hero);
  assert.equal(encounter.skillPenalty, 8);
  assert.equal(combatStatus(hero, encounter).canEscape, false);
  assert.equal(combatStatus({ ...hero, bookCombat: { scene: '339', turn: hero.turn, round: 3 } }, encounter).canEscape, true);
  assert.equal(combatEncounter(book, { ...hero, disciplines: ['Concentración'] }).skillPenalty ?? 0, 0);
  assert.equal(combatEncounter(book, { ...hero,
    disciplines: ['Adivinación', 'Medicina', 'Arte de Cazar', 'Control Animal'] }).skillPenalty ?? 0, 0);
  assert.deepEqual(readingContent(sceneForRun(book, hero), true).lines.map(({ text }) => text), ['No puedo avanzar más.']);
});

test('El Korkuna fija la destreza del asalto e impide usar el equipo', () => {
  const book = { id: 'ls-8', mode: 'manual', start: '74', scenes: {
    74: { text: ['Korkuna: DESTREZA EN EL COMBATE 20 RESISTENCIA 36',
      'No puedes usar ningún arma ni Objeto Especial o de la Mochila.'], choices: [{ to: '254', label: 'Continuar' }] }
  } };
  const hero = { ...newRun(book), combatSkill: 33, endurance: 24, initialEndurance: 26,
    inventory: ['Espada del Sol', 'Escudo', 'Poción de Aleter', 'Poción de Laumspur'],
    disciplines: ['Acometida Psíquica', 'Maestría en el Manejo de Armas'], magnakaiMasteries: ['Espada'] };
  const encounter = combatEncounter(book, hero);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [3, 1]));
  assert.equal(prepareCombatAlether(book, hero, encounter), hero);
  assert.equal(useJunglaRemedy(book, hero, 'laumspur'), hero);
  const ordinary = resolveBookCombat(hero, encounter, table, { random: () => 0 });
  assert.equal(ordinary.bookCombat.last.difference, -3);
  assert.equal(ordinary.bookCombat.last.dealt, 3);
  const surge = resolveBookCombat(hero, encounter, table, { random: () => 0, surge: true });
  assert.equal(surge.bookCombat.last.difference, -1);
  assert.equal(surge.endurance, 21);
  assert.equal(surge.combatSkill, 33);
  assert.deepEqual(surge.inventory, hero.inventory);
});

test('El veneno de la pitón duplica el daño cuando faltan Medicina y Primado', () => {
  const book = { id: 'ls-8', mode: 'manual', start: '155', scenes: {
    155: { text: ['Pitón de los Pantanos: DESTREZA EN EL COMBATE 20 RESISTENCIA 60'],
      choices: [{ to: '62', label: 'Continuar' }] }
  } };
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [3, 2]));
  const hero = { ...newRun(book), combatSkill: 24, endurance: 24, inventory: ['Espada'] };
  const received = disciplines => {
    const run = { ...hero, disciplines };
    return resolveBookCombat(run, combatEncounter(book, run), table).bookCombat.last.received;
  };
  assert.equal(received([]), 4);
  assert.equal(received(['Medicina']), 2);
  assert.equal(received(['Control Animal', 'Arte de Cazar', 'Adivinación', 'Concentración']), 2);
});

test('Al tratar a Paido solo se gasta la dosis elegida y la ficha del viajero conserva sus dolencias', () => {
  const book = { id: 'ls-8', mode: 'manual', start: '331', scenes: {
    331: { text: ['Abres un frasco y echas en él la poción curativa.'], choices: [{ to: '103', label: 'Continuar' }] },
    103: { text: [], choices: [] }
  } };
  const hero = { ...newRun(book), endurance: 18, initialEndurance: 25, junglaInfected: true,
    inventory: ['Elixir de Rendalim', 'Hierba de Oede'] };
  assert.equal(advance(book, hero, 0), hero);
  const treated = useJunglaRemedy(book, hero, 'oede');
  assert.deepEqual(treated.inventory, ['Elixir de Rendalim']);
  assert.equal(treated.endurance, 18);
  assert.equal(treated.junglaInfected, true);
  assert.equal(useJunglaRemedy(book, treated, 'rendalim'), treated);
  assert.equal(advance(book, treated, 0).scene, '103');
});

test('El ataque con arco contra los perros gasta dos flechas y requiere que ambas estén en el carcaj', () => {
  const book = { id: 'ls-8', mode: 'manual', start: '305', scenes: {
    305: { text: ['Perros de caza: DESTREZA EN EL COMBATE 15 RESISTENCIA 25'],
      choices: [{ to: '164', label: 'Disparar' }, { to: '231', label: 'Si vences en la lucha' }] },
    164: { text: ['Tu rapidez y precisión con el Arco acaba con los perros.'], choices: [] },
    231: { text: [], choices: [] }
  } };
  const archer = { ...newRun(book), inventory: ['Arco', 'Carcaj', '2 Flechas'] };
  assert.equal(sceneForRun(book, archer).choices[0].to, '164');
  assert.deepEqual(advance(book, archer, 0).inventory, ['Arco', 'Carcaj', '0 Flechas']);
  assert.deepEqual(sceneForRun(book, { ...archer, inventory: ['Arco', 'Carcaj', '1 Flecha'] }).choices.map(choice => choice.to), ['231']);
});

test('El Levitrón sucumbe en el séptimo asalto aunque se derrote al último Vordak', () => {
  const rivals = ['Vordak 1: DESTREZA EN EL COMBATE 22 RESISTENCIA 28', 'Vordak 2: DESTREZA EN EL COMBATE 21 RESISTENCIA 26'];
  const fired = { text: rivals, choices: [
    { to: '79', label: 'Si vences en seis asaltos o menos' },
    { to: '158', label: 'Si el combate dura siete asaltos o más' }
  ] };
  const book = { id: 'ls-8', mode: 'manual', start: '13', scenes: { 13: fired,
    287: { text: rivals, choices: [fired.choices[0]] } } };
  const hero = { ...newRun(book), endurance: 25, combatSkill: 24, inventory: ['Espada'] };
  const encounter = combatEncounter(book, hero);
  const statusRun = (round, current) => ({ ...hero, bookCombat: { scene: hero.scene, turn: hero.turn, round, current } });
  assert.equal(combatDestination(statusRun(6, 1), encounter), null);
  assert.equal(combatDestination(statusRun(6, 2), encounter), '79');
  assert.equal(combatDestination(statusRun(7, 1), encounter), '158');
  assert.equal(combatDestination(statusRun(7, 2), encounter), '158');
  assert.equal(encounter.skillPenalty, 2);
  const shielded = { ...hero, disciplines: ['Pantalla Psíquica'] };
  assert.equal(combatEncounter(book, shielded).skillPenalty ?? 0, 0);
  const sword = { ...hero, scene: '287', inventory: ['Espada del Sol'] };
  assert.equal(combatEncounter(book, sword).undead, true);
  assert.equal(combatEncounter(book, sword).roundLimit, undefined);
});

test('La Taan triplica la bonificación psíquica y duplica el daño que recibe el viajero', () => {
  const book = { id: 'ls-8', mode: 'manual', start: '52', scenes: {
    52: { text: ['Araña Taan: DESTREZA EN EL COMBATE 18 RESISTENCIA 52'], choices: [{ to: '129', label: 'Si vences en la pelea' }] }
  } };
  const hero = { ...newRun(book), endurance: 25, combatSkill: 22, inventory: ['Espada'], disciplines: ['Acometida Psíquica'] };
  const encounter = combatEncounter(book, hero);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [3, 2]));
  const ordinary = resolveBookCombat(hero, encounter, table, { random: () => 0 });
  const surge = resolveBookCombat(hero, encounter, table, { surge: true, random: () => 0 });
  assert.equal(ordinary.bookCombat.last.difference, 10);
  assert.equal(ordinary.endurance, 21);
  assert.equal(surge.bookCombat.last.difference, 16);
  assert.equal(surge.endurance, 19);
});

test('La Piedra de Ohrido recupera la resistencia cuando la instrucción forma parte del enlace', () => {
  const book = { id: 'ls-8', mode: 'manual', start: '220', scenes: {
    220: { text: [], choices: [{ to: '100', label: 'Continuar' }] },
    100: { text: ['La Piedra de la Ciencia de Ohrido brilla.'],
      choices: [{ to: '239', label: 'Restablece tu RESISTENCIA en su puntuación original y pasa al 239.' }] }
  } };
  const hero = { ...newRun(book), endurance: 7, initialEndurance: 24, combatLoss: 16 };
  const renewed = advance(book, hero, 0);
  assert.equal(renewed.scene, '100');
  assert.equal(renewed.endurance, 24);
  assert.equal(renewed.combatLoss, 0);
});

test('En Chadi el viajero paga tres coronas y Banedon cubre la falta de dinero', () => {
  const book = { id: 'ls-9', mode: 'manual', start: '145', scenes: {
    145: { text: [], choices: [{ to: '34', label: 'Alquilar' }, { to: '132', label: 'Hablar con Banedon' }] },
    34: { text: [], choices: [] },
    132: { text: [], choices: [] }
  } };
  const hero = { ...newRun(book), gold: 4 };
  const paid = advance(book, hero, 0);
  assert.equal(paid.scene, '34');
  assert.equal(paid.gold, 1);
  const assisted = advance(book, { ...hero, gold: 2 }, 0);
  assert.equal(assisted.scene, '132');
  assert.equal(assisted.gold, 2);
});

test('La Adivinación cambia el segundo disparo de Sidara y el carcaj pierde una flecha al prepararlo', () => {
  const book = { id: 'ls-9', mode: 'manual', start: '12', scenes: {
    12: { text: [], choices: [{ to: '229', label: 'Disparar' }, { to: '57', label: 'Marcharte' }] },
    229: { text: ['Si posees la disciplina de Adivinación, suma 3 al número escogido.'],
      choices: [{ to: '330', label: 'Continuar' }, { to: '107', label: 'Continuar' }] },
    57: { text: [], choices: [] }, 330: { text: [], choices: [] }, 107: { text: [], choices: [] }
  } };
  const hero = { ...newRun(book), inventory: ['Arco', 'Carcaj', '1 Flecha'], disciplines: ['Adivinación'] };
  const shot = advance(book, hero, 0);
  assert.equal(shot.scene, '229');
  assert.deepEqual(shot.inventory, ['Arco', 'Carcaj', '0 Flechas']);
  assert.equal(resolveScriptedRoll(book, shot, 3, () => .39).run.scene, '107');
  assert.equal(resolveScriptedRoll(book, { ...shot, disciplines: [] }, 0, () => .39).run.scene, '330');
});

test('Khmar retiene tres artículos de mochila y los devuelve al acertar el segundo acertijo', () => {
  const book = { id: 'ls-9', mode: 'manual', start: '115', scenes: {
    115: { text: [], choices: [{ to: '204', label: 'No responder' }] },
    5: { text: ['Has resuelto el acertijo.'], choices: [] },
    204: { text: [], choices: [{ to: '302', label: 'No responder' }] },
    50: { text: [], choices: [] }, 302: { text: [], choices: [] }
  } };
  const hero = { ...newRun(book), phase: 'story', inventory: ['Mapa de Anari', 'Arco', '3 Raciones especiales', '2 Jarritas de Boza', 'Manta'] };
  const first = readerPuzzle(book, '115', book.scenes['115']);
  const second = readerPuzzle(book, '204', book.scenes['204']);
  const stake = ['backpack:1', 'backpack:3', 'backpack:4'];
  assert.equal(answerPuzzle(book, hero, first, '7'), hero);
  assert.equal(answerPuzzle(book, hero, first, '7', ['backpack:1', 'backpack:1', 'backpack:2']), hero);
  const won = answerPuzzle(book, hero, first, '5', stake);
  assert.equal(won.scene, '5');
  assert.deepEqual(won.inventory, hero.inventory);
  const lost = answerPuzzle(book, hero, first, '7', stake);
  assert.equal(lost.scene, '204');
  assert.deepEqual(lost.inventory, ['Mapa de Anari', 'Arco', 'Ración especial', 'Jarrita de Boza', 'Manta']);
  assert.ok(validRun(book, lost));
  const recovered = answerPuzzle(book, lost, second, '50');
  assert.deepEqual(recovered.inventory, hero.inventory);
  assert.equal(recovered.khmarWager, undefined);
  const conceded = advance(book, lost, 0);
  assert.deepEqual(conceded.inventory, lost.inventory);
  assert.equal(conceded.khmarWager, undefined);
});

test('El premio del primer acertijo puede ocupar dos huecos liberados de una mochila llena', () => {
  const book = { id: 'ls-9', mode: 'manual', start: '5', scenes: {
    5: { text: ['Has resuelto el acertijo.'], choices: [] }
  } };
  const hero = { ...newRun(book), inventory: ['8 Comidas'] };
  const first = collectFind(book, hero, 'caldero:5:premio:0:cambio:1');
  assert.deepEqual(first.inventory, ['7 Comidas', 'Copa de Plata']);
  assert.equal(collectFind(book, first, 'caldero:5:premio:0:cambio:1'), first);
  const second = collectFind(book, first, 'caldero:5:premio:1:cambio:1');
  assert.deepEqual(second.inventory, ['6 Comidas', 'Copa de Plata', 'Redoma de Oro en Polvo']);
  assert.deepEqual(availableFinds(book, second), []);
});

test('En la emboscada de Tahou la tirada conserva ambos destinos aunque el viajero carezca de arco', () => {
  const edges = ['183', '244', '293', '257'].map(to => ({ to, label: 'Continuar' }));
  const book = { id: 'ls-9', mode: 'manual', start: '314', scenes: {
    314: { text: ['Si el número que has elegido se halla entre el 0 y 3, vuelve al camino.'], choices: edges },
    183: { text: [], choices: [] }, 244: { text: [], choices: [] },
    293: { text: [], choices: [] }, 257: { text: [], choices: [] }
  } };
  const hero = { ...newRun(book), phase: 'story', inventory: ['Espada'] };
  assert.deepEqual(sceneForRun(book, hero).choices.map(({ to }) => to), ['244', '293', '257']);
  assert.deepEqual(scriptedChance(book, hero).directChoices, ['183', '244']);
  assert.equal(resolveScriptedRoll(book, hero, 0, () => .39).run.scene, '293');
  assert.equal(resolveScriptedRoll(book, hero, 0, () => .49).run.scene, '257');
});

test('La guardia de Tahou confisca el equipo después de la herida y conserva el inventario para su devolución', () => {
  const book = { id: 'ls-9', mode: 'manual', start: '72', scenes: {
    72: { text: ['Elige un número de la Tabla de la Suerte y añade 2.'], choices: [{ to: '312', label: 'Rendirte' }] },
    312: { text: ['Te despojan de todas tus armas y objetos.'], choices: [] }
  } };
  const hero = { ...newRun(book), phase: 'story', gold: 8,
    inventory: ['Daga', 'Carcaj', '4 Flechas', '2 Comidas', 'Recibo'] };
  const captured = resolveScriptedRoll(book, hero, 2, () => 0).run;
  assert.equal(captured.scene, '312');
  assert.equal(captured.endurance, 8);
  assert.equal(captured.gold, 8);
  assert.deepEqual(captured.inventory, []);
  assert.deepEqual(captured.calderoSeized, hero.inventory);
  assert.ok(validRun(book, captured));
  assert.equal(applySceneEntry(book, captured), captured);
});

test('Laumspur recupera cuatro puntos después de vencer en El Caldero', () => {
  const book = { id: 'ls-9', mode: 'manual', start: '327', scenes: {} };
  const run = { ...newRun(book), phase: 'story', endurance: 13, initialEndurance: 20, inventory: ['Poción de Laumspur'] };
  const encounter = { enemies: [{ name: 'Roctopus', endurance: 18 }] };
  assert.equal(drinkCombatLaumspur(book, run, encounter), run);
  const won = { ...run, bookCombat: { turn: 0, scene: '327', current: 1 } };
  const healed = drinkCombatLaumspur(book, won, encounter);
  assert.equal(healed.endurance, 17);
  assert.deepEqual(healed.inventory, []);
});

test('El Caldero tira la moneda antes de nadar y pierde unidades de mochila por orden', () => {
  const book = { id: 'ls-9', mode: 'manual', start: '91', scenes: {
    91: { text: ['Lanza una moneda al aire.'], choices: [{ to: '73', label: 'Hundirse' }, { to: '246', label: 'Salir a flote' }] },
    73: { text: ['La carga pesa demasiado.'], choices: [] },
    246: { text: ['Alcanzas la orilla.'], choices: [] },
    329: { text: ['Puedes librarte de la mochila.'], choices: [{ to: '346', label: 'Soltar la mochila' }] },
    346: { text: ['Libre del peso, subes a flote.'], choices: [] }
  } };
  const hero = { ...newRun(book), phase: 'story', disciplines: ['Concentración'],
    inventory: ['Mapa de Anari', 'Sommerswerd', 'Carcaj', '4 Flechas', 'Cuerda', '2 Comidas', 'Manta', 'Linterna'] };
  const rolls = [.1, .19];
  const lightened = resolveScriptedRoll(book, hero, 4, () => rolls.shift()).run;
  assert.equal(lightened.scene, '246');
  assert.deepEqual(lightened.inventory, ['Mapa de Anari', 'Sommerswerd', 'Carcaj', '4 Flechas', 'Comida', 'Manta']);
  assert.equal(lightened.last.roll, 5);
  assert.match(lightened.last.label, /^Cara/);
  const whole = advance(book, { ...hero, scene: '329' }, 0);
  assert.equal(whole.scene, '346');
  assert.equal(whole.backpackLost, true);
  assert.deepEqual(whole.inventory, ['Mapa de Anari', 'Sommerswerd', 'Carcaj', '4 Flechas']);
});

test('El Caldero devuelve todo el equipo en el juicio y mantiene las armas confiscadas tras la fuga', () => {
  const book = { id: 'ls-9', mode: 'manual', start: '174', scenes: {
    54: { text: ['Te devuelven todo tu equipo.'], choices: [] },
    174: { text: ['Coloca una x junto a los Objetos Especiales, artículos de la mochila y armas.'], choices: [] },
    177: { text: ['Descubres todos tus Objetos Especiales y de la mochila pero no encuentras tus armas.'], choices: [] },
    267: { text: ['El sargento ordena a sus hombres que te rodeen y desarmen.'], choices: [] }
  } };
  const hero = { ...newRun(book), inventory: ['Sommerswerd', 'Arco de Plata de Duadon',
    'Carcaj', '3 Flechas', 'Daga de Tavig (mochila)', '2 Comidas'] };
  const captured = applySceneEntry(book, hero);
  assert.deepEqual(captured.inventory, []);
  assert.deepEqual(captured.calderoSeized, hero.inventory);
  const acquitted = applySceneEntry(book, { ...captured, scene: '54' });
  assert.deepEqual(acquitted.inventory, hero.inventory);
  assert.deepEqual(acquitted.calderoSeized, []);
  const escaped = applySceneEntry(book, { ...captured, scene: '177' });
  assert.deepEqual(escaped.inventory, ['Carcaj', '3 Flechas', 'Daga de Tavig (mochila)', '2 Comidas']);
  assert.deepEqual(escaped.calderoSeized, ['Sommerswerd', 'Arco de Plata de Duadon']);
  assert.deepEqual(applySceneEntry(book, escaped), escaped);
  const surrendered = applySceneEntry(book, { ...escaped, scene: '267', inventory: [...escaped.inventory, 'Espada'] });
  assert.deepEqual(surrendered.inventory, escaped.inventory);
  assert.deepEqual(surrendered.calderoSeized, [...escaped.calderoSeized, 'Espada']);
});

test('El Caldero cuenta las raciones en la capacidad y conserva el orden ante el robo', () => {
  const book = { id: 'ls-9', mode: 'manual', start: '331', scenes: {
    331: { text: ['Podrás adquirir dos comidas o una Jarrita de Boza.'], choices: [] },
    235: { text: ['Te roban los artículos que figuraban en tercer y cuarto lugar en la mochila.'], choices: [] },
    252: { text: ['Has de tomar una comida o perder 3 puntos de RESISTENCIA.'], choices: [] }
  } };
  const run = { ...newRun(book), gold: 7,
    inventory: ['Mapa de Anari', 'Arco', 'Carcaj', '6 Flechas', 'Cuerda', 'Linterna', '3 Raciones especiales', 'Poción de Laumspur'] };
  const boza = collectFind(book, run, 'caldero:331:boza');
  assert.equal(boza.gold, 6);
  assert.ok(boza.inventory.includes('Jarrita de Boza'));
  assert.equal(collectFind(book, boza, 'caldero:331:raciones'), boza);
  const theft = applySceneEntry(book, { ...boza, scene: '235' });
  assert.deepEqual(theft.inventory, ['Mapa de Anari', 'Arco', 'Carcaj', '6 Flechas', 'Cuerda', 'Linterna',
    'Ración especial', 'Poción de Laumspur', 'Jarrita de Boza']);
  const hungry = { ...theft, scene: '252' };
  assert.ok(!takeMeal(book, hungry, 'ration').inventory.includes('Ración especial'));
  const hunter = { ...hungry, disciplines: ['Arte de Cazar'] };
  assert.deepEqual(takeMeal(book, hunter, 'hunt').inventory, hunter.inventory);
});

test('El Caldero pide entregar un objeto especial si la Invitación excede el límite', () => {
  const book = { id: 'ls-9', mode: 'manual', start: '209', scenes: {
    209: { text: ['Anota esta Invitación como objeto especial.'], choices: [{ to: '274', label: 'Continuar' }] },
    274: { text: [], choices: [] }
  } };
  const reader = { ...newRun(book),
    inventory: ['Mapa de Anari', 'Escudo', 'Casco', 'Cota de malla', 'Carcaj', '6 Flechas', '3 Petardos',
      'Sommerswerd', 'Sello de Hammerdal', 'Llave mágica', 'Llave de Oro', 'Esfera de Fuego', 'Cuerda'] };
  assert.equal(applySceneEntry(book, reader), reader);
  assert.equal(advance(book, reader, 0), reader);
  const options = calderoInvitation(book, reader);
  assert.ok(!options.some(({ item }) => item === 'Cuerda' || item === '6 Flechas'));
  const next = acceptCalderoInvitation(book, reader, reader.inventory.indexOf('3 Petardos'));
  assert.ok(next.inventory.includes('2 Petardos'));
  assert.ok(next.inventory.includes('Invitación'));
  assert.equal(advance(book, next, 0).scene, '274');
  assert.equal(acceptCalderoInvitation(book, next), next);
});


test('Castillo dirige la orden psíquica a sus dos desenlaces y gasta un Petardo en la huida', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '342', scenes: {
    342: { text: [], choices: [{ to: '217', label: 'Pantalla' }, { to: '35', label: 'Control' }, { to: '143', label: 'Resistir' }] },
    35: { text: ['Con el rango de Primado del Magnakai, puedes sumar 1 al número.'], choices: [
      { to: '97', label: 'No cede' }, { to: '246', label: 'Vacila' }
    ] },
    97: { text: [], choices: [{ to: '10', label: 'Petardo' }, { to: '317', label: 'Espada' }, { to: '331', label: 'Resistir' }] },
    143: { text: [], choices: [{ to: '10', label: 'Petardo' }, { to: '317', label: 'Espada' }, { to: '331', label: 'Resistir' }] },
    10: { text: ['Tacha un Petardo.'], choices: [] },
    246: { text: [], choices: [] }, 217: { text: [], choices: [] }, 317: { text: [], choices: [] }, 331: { text: [], choices: [] }
  } };
  const reader = { ...newRun(book), disciplines: ['Control Animal', 'Pantalla Psíquica', 'Concentración'],
    inventory: ['3 Petardos'] };
  assert.deepEqual(sceneForRun(book, reader).choices.map(({ to }) => to), ['217', '35']);
  const attempt = advance(book, reader, 1);
  const resisted = resolveScriptedRoll(book, attempt, 0, () => .49).run;
  assert.equal(resisted.scene, '97');
  assert.equal(advance(book, resisted, 0).inventory[0], '2 Petardos');
  const primado = { ...attempt, disciplines: [...attempt.disciplines, 'Adivinación'] };
  const success = resolveScriptedRoll(book, primado, 1, () => .49).run;
  assert.equal(success.scene, '246');
  assert.equal(success.last.roll, 5);
  const withoutSkill = { ...reader, disciplines: [], inventory: [] };
  assert.equal(advance(book, advance(book, withoutSkill, 0), 0).scene, '331');
});

test('Castillo protege del veneno con Medicina y deja recuperar el arma en el tercer asalto', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '219', scenes: {
    219: { text: ['El arma se te cae de los dedos insensibles (pierdes 6 puntos de RESISTENCIA).',
      'Hactaraton gigante: DESTREZA EN EL COMBATE 20 RESISTENCIA 45'], choices: [{ to: '21', label: 'Continuar' }] },
    301: { text: ['Hactaraton gigante: DESTREZA EN EL COMBATE 22 RESISTENCIA 60'],
      choices: [{ to: '91', label: 'Huir' }, { to: '21', label: 'Vencer' }] },
    21: { text: [], choices: [] }, 91: { text: [], choices: [] }
  } };
  const original = { ...newRun(book), combatSkill: 19, endurance: 28,
    disciplines: ['Maestría en el Manejo de Armas'], magnakaiMasteries: ['Daga', 'Arco', 'Lanza'], inventory: ['Daga'] };
  const wounded = applySceneEntry(book, original);
  assert.equal(wounded.endurance, 22);
  const poison = combatEncounter(book, wounded);
  const numbers = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [3, 2]));
  const first = resolveBookCombat(wounded, poison, numbers, { random: () => .49 });
  assert.equal(first.bookCombat.last.difference, -5);
  assert.equal(first.bookCombat.last.received, 4);
  const second = resolveBookCombat(first, poison, numbers, { random: () => .49 });
  const third = resolveBookCombat(second, poison, numbers, { random: () => .49 });
  assert.equal(third.bookCombat.last.difference, 2);

  let reader = { ...original, scene: '301', disciplines: ['Medicina'] };
  const protectedEncounter = combatEncounter(book, reader);
  for (let index = 0; index < 4; index++) {
    assert.equal(combatStatus(reader, protectedEncounter).canEscape, false);
    reader = resolveBookCombat(reader, protectedEncounter, numbers, { random: () => .49 });
    assert.equal(reader.bookCombat.last.received, 2);
  }
  assert.equal(combatStatus(reader, protectedEncounter).canEscape, true);
  const escaped = resolveBookCombat(reader, protectedEncounter, numbers, { escape: true, random: () => .49 });
  assert.equal(escaped.bookCombat.last.dealt, 0);
  assert.equal(advance(book, escaped, 0).scene, '91');
});

test('Medicina recupera un punto al dejar una sección sin combate y se aplica también en los saltos', () => {
  for (const id of ['ls-6', 'ls-7']) {
    const book = { id, mode: 'manual', start: '16', scenes: {
      16: { text: [], choices: [{ to: '61', label: 'Pasar' }] },
      61: { text: [], choices: [{ to: '16', label: 'Volver' }] }
    } };
    const reader = { ...newRun(book), endurance: 18, initialEndurance: 20, disciplines: ['Medicina'] };
    const next = advance(book, reader, 0);
    assert.equal(next.endurance, 19);
    const recovered = jumpToSection(book, next, '16');
    assert.equal(recovered.endurance, 20);
    assert.equal(advance(book, recovered, 0).endurance, 20);
    assert.equal(advance(book, { ...reader, disciplines: [] }, 0).endurance, 18);
    const fought = applyCombatRound(reader, 10, 1, 2);
    assert.equal(advance(book, fought, 0).endurance, 17);
    // A fight at this scene in an earlier turn must not suppress healing on the current visit.
    assert.equal(advance(book, { ...fought, turn: 2 }, 0).endurance, 18);
    const automatic = { ...reader, bookCombat: { scene: reader.scene, turn: reader.turn,
      current: 1, round: 2, enemyEndurance: 0, last: { value: 8, received: 0, dealt: 10, difference: 3 } } };
    assert.equal(advance(book, automatic, 0).endurance, 18);
  }
});

test('Las apuestas de las Espadas Cruzadas respetan el límite, el empate y las tres salidas', () => {
  const choice = to => ({ to, label: 'Continuar' });
  const book = { id: 'ls-6', mode: 'manual', start: '284', scenes: {
    284: { text: ['La apuesta máxima es de 10 Coronas.'], choices: ['336', '347', '76'].map(choice) },
    336: { text: [], choices: [] }, 347: { text: [], choices: [] },
    76: { text: ['Necesitas 2 Coronas de Oro como mínimo.'], choices: ['336', '138'].map(choice) },
    138: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), gold: 10, inventory: ['Daga', 'Broche de Plata', 'Sommerswerd'] };
  const bet = (state, stake, first, second) => {
    const rolls = [first, second];
    return resolveScriptedRoll(book, state, stake, () => (rolls.shift() + .1) / 10)?.run;
  };

  assert.equal(bet(run, 11, 9, 0), undefined);
  assert.equal(advance(book, run, 0).scene, '336');
  const won = bet(run, 3, 9, 1);
  assert.equal(won.gold, 16);
  assert.equal(won.scene, '284');
  assert.ok(validRun(book, won));
  const tied = bet(won, 3, 6, 3);
  assert.equal(tied.gold, 16);
  assert.equal(tied.last.success, null);
  assert.equal(tied.varettaJoust.round, 2);
  const third = bet(tied, 3, 5, 3);
  assert.equal(third.scene, '347');
  assert.equal(third.gold, 13);
  const broke = bet(run, 10, 0, 9);
  assert.equal(broke.scene, '76');
  assert.equal(broke.gold, 0);
  assert.deepEqual(sceneForRun(book, broke).choices.map(({ to }) => to), ['138']);
  const sold = collectFind(book, broke, 'vender:0');
  assert.equal(sold.gold, 1);
  assert.deepEqual(sceneForRun(book, sold).choices.map(({ to }) => to), ['138']);
  const solvent = collectFind(book, sold, 'vender:0');
  assert.equal(solvent.gold, 8);
  assert.deepEqual(solvent.inventory, ['Sommerswerd']);
  assert.deepEqual(sceneForRun(book, solvent).choices.map(({ to }) => to), ['336', '138']);
  assert.equal(bet({ ...run, gold: 49 }, 4, 9, 1).gold, 50);
});

test('Medicina en Piedra respeta las recuperaciones explícitas y el máximo al entrar y salir', () => {
  const onward = to => [{ to, label: 'Continuar' }];
  const book = { id: 'ls-6', mode: 'manual', start: '185', scenes: {
    185: { text: [], choices: onward('266') },
    266: { text: ['Restablece 1 punto de tu Resistencia.'], choices: onward('93') },
    93: { text: [], choices: [] },
    251: { text: ['El descanso nocturno te restablece 3 puntos de Resistencia.'], choices: onward('300') },
    300: { text: [], choices: [] },
    112: { text: ['El Agua de Taunor restablece 6 puntos de Resistencia.'], choices: onward('338') },
    338: { text: [], choices: [] }
  } };
  const reader = { ...newRun(book), endurance: 12, initialEndurance: 20, disciplines: ['Medicina'] };

  const beer = advance(book, reader, 0);
  assert.equal(beer.endurance, 14);
  assert.equal(applySceneEntry(book, beer).endurance, 14);
  assert.equal(advance(book, beer, 0).endurance, 15);
  assert.equal(advance(book, { ...reader, endurance: 19 }, 0).endurance, 20);

  const rested = applySceneEntry(book, { ...reader, scene: '251' });
  assert.equal(rested.endurance, 15);
  assert.equal(applySceneEntry(book, rested).endurance, 15);
  assert.equal(advance(book, rested, 0).endurance, 16);

  const spring = { ...reader, scene: '112' };
  const drank = collectFind(book, spring, 'taunor:112:agua:beber');
  assert.equal(drank.endurance, 18);
  assert.equal(collectFind(book, drank, 'taunor:112:agua:beber').endurance, 18);
  assert.equal(advance(book, drank, 0).endurance, 19);
  const almostFull = collectFind(book, { ...spring, endurance: 17 }, 'taunor:112:agua:beber');
  assert.equal(advance(book, almostFull, 0).endurance, 20);
});

test('Castillo conserva la pista del mármol, consume la Llave de Oro y vacía el carcaj tras la caída', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '333', scenes: {
    333: { text: ['La Llave desaparece.', 'Ves el número 123. Anota este número.'], choices: [] },
    164: { text: [], choices: [{ to: '137', label: 'Control' }, { to: '7', label: 'Arco' }, { to: '301', label: 'Enfrentarte' }] },
    7: { text: ['Tu Carcaj está vacío.'], choices: [] },
    137: { text: [], choices: [] }, 301: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), inventory: ['Llave de Oro', 'Arco', 'Carcaj', '6 Flechas'] };
  const clue = applySceneEntry(book, run);
  assert.equal(clue.castilloSerpentClue, true);
  assert.ok(!clue.inventory.includes('Llave de Oro'));
  const empty = advance(book, { ...clue, scene: '164' }, 0);
  assert.equal(empty.scene, '7');
  assert.deepEqual(empty.inventory, ['Arco', 'Carcaj', '0 Flechas']);
  const novice = { ...clue, scene: '164', inventory: ['Carcaj', '5 Flechas'], disciplines: ['Control Animal'] };
  assert.equal(advance(book, novice, 0).scene, '301');
  assert.ok(advance(book, novice, 0).inventory.includes('0 Flechas'));
});

test('la poción curativa recupera hasta tres puntos sin exceder la resistencia inicial', () => {
  const book = { id: 'ls-2', mode: 'manual', start: '302' };
  const run = { ...newRun(book), initialEndurance: 23, endurance: 21, combatLoss: 4,
    inventory: ['Poción curativa', 'Sello de Hammerdal'] };
  const next = drinkHealingPotion(book, run);
  assert.equal(next.endurance, 23);
  assert.equal(next.combatLoss, 2);
  assert.deepEqual(next.inventory, ['Sello de Hammerdal']);
  assert.equal(drinkHealingPotion(book, next), next);
  const wounded = { ...run, endurance: 10 };
  assert.equal(drinkHealingPotion(book, wounded).endurance, 13);
  for (const state of [{ ...run, endurance: 0 }, { ...run, initialEndurance: undefined }]) {
    assert.equal(drinkHealingPotion(book, state), state);
  }
});

test('la rueda suma ganancias hasta el límite y no repone la ficha gastada', () => {
  const book = { id: 'ls-2', mode: 'manual', start: '238',
    scenes: { 238: { text: ['La rueda de carro empieza a girar.'] } } };
  const run = newRun(book);
  const adjacent = spinWheel(book, run, 9, 1, true, () => 0);
  assert.equal(adjacent.gold, 5);
  assert.equal(spinWheel(book, adjacent, 9, 1, true, () => 0), adjacent);
  const capped = spinWheel(book, adjacent, 0, 5, false, () => 0);
  assert.equal(capped.gold, 40);
  assert.equal(capped.wheel.earnings, 40);
  assert.equal(spinWheel(book, capped, 0, 1, false, () => 0), capped);
});

test('el armero cobra por las armas, compra por una corona menos y respeta el espacio', () => {
  const book = { id: 'ls-2', mode: 'manual', start: '266',
    scenes: { 266: { text: ['El tablero indica los precios de las armas en venta.'] } } };
  const run = { ...newRun(book), gold: 5, inventory: ['Hacha', 'Daga'] };
  const options = availableFinds(book, run);
  assert.equal(options.some(item => item.item === 'Espadón'), false);
  const sale = options.find(item => item.trade === 'Hacha');
  assert.equal(sale.gold, 2);
  const sold = collectFind(book, run, sale.id);
  assert.equal(sold.gold, 7);
  const order = availableFinds(book, sold).find(item => item.item === 'Espadón');
  const bought = collectFind(book, sold, order.id);
  assert.equal(bought.gold, 0);
  assert.deepEqual(bought.inventory, ['Daga', 'Espadón']);
  assert.equal(availableFinds(book, { ...run, gold: 50 }).some(item => item.trade), false);
});

test('en Port Bax el capitán entrega el salvoconducto y el guardia comprueba su color', () => {
  const book = { id: 'ls-2', mode: 'manual', start: '263', scenes: {
    263: { text: ['Recoges el salvoconducto rojo y abandonas la atalaya.'] },
    246: { text: ['El guardia te exige que le muestres tu salvoconducto.'],
      choices: ['170', '202', '327'].map(to => ({ to })) }
  } };
  const run = newRun(book);
  const pass = applySceneEntry(book, run);
  const gate = inventory => sceneForRun(book, { ...run, scene: '246', inventory }).choices.map(choice => choice.to);
  assert.deepEqual(pass.inventory, ['Salvoconducto Rojo']);
  assert.equal(applySceneEntry(book, pass), pass);
  assert.deepEqual(gate(pass.inventory), ['202']);
  assert.deepEqual(gate(['Salvoconducto blanco']), ['170']);
  assert.deepEqual(gate([]), ['327']);
});

test('la demo guarda destinos, inventario y consecuencias distintos', () => {
  validateBook(demo);
  const run = newRun(demo);
  const success = advance(demo, run, 0, () => 0.4);
  const failure = advance(demo, run, 0, () => 0.3);
  assert.equal(success.scene, 'sujeta');
  assert.deepEqual(success.inventory, ['Soga de cáñamo']);
  assert.equal(success.last.roll, 5);
  assert.equal(failure.scene, 'pierdes');
  assert.equal(failure.endurance, 18);
  assert.equal(run.scene, 'borde');
  assert.equal(advance(demo, run, 25), run);
});

test('las dos ramas deben apuntar a escenas existentes', () => {
  const broken = structuredClone(demo);
  broken.scenes.borde.choices[0].check.failure.to = 'desconocida';
  assert.throws(() => validateBook(broken), /Destino inválido/);
});

test('la frecuencia de audio distingue partida y entrada', () => {
  assert.equal(cueKey('puente', 4, { frequency: 'partida' }, 1), cueKey('puente', 8, { frequency: 'partida' }, 1));
  assert.notEqual(cueKey('puente', 4, { frequency: 'entrada' }, 1), cueKey('puente', 8, { frequency: 'entrada' }, 1));
  assert.equal(cueKey('puente', 4, { loop: true }, 1), null);
});

test('el entorno responde al texto local y conserva el ambiente del volumen como base', () => {
  assert.equal(atmosphere('ls-3', { text: ['Te detienes en el camino.'] }).number, 3);
  assert.equal(atmosphere('ls-3', { text: ['El barco cruje. En la cubierta, la tripulación mira al mar.'] }).number, 2);
  assert.equal(atmosphere('demo', { text: ['Ves un glaciar.'] }), undefined);
});

test('la tabla automática usa cero y nueve y aplica solo intervalos exhaustivos', () => {
  const scene = { text: ['Elige al azar un número de la tabla de azar.'], choices: [
    { to: 'b', label: 'Si te sale un número entre el 0 y el 3, continúa a la terraza.' },
    { to: 'c', label: 'Si sacas un número entre el 4 y el 9, entra al taller.' }
  ] };
  const book = { start: 'a', scenes: { a: scene } };
  const run = newRun(book);
  const rule = tableRule(scene);
  assert.equal(rollTable(book, run, rule, () => 0).scene, 'b');
  const high = rollTable(book, run, rule, () => 0.99);
  assert.deepEqual([high.scene, high.last.roll, high.last.success], ['c', 9, null]);
  scene.choices[1].label = 'Si sacas un número entre el 5 y el 9, entra al taller.';
  assert.equal(rollTable(book, run, tableRule(scene), () => 0.44).tableRoll, 4);
});

test('las reglas con ajustes de ficha dejan la aplicación de las instrucciones al lector', () => {
  const choices = [{to: 'b', label: 'Si el número está entre el 0 y el 5, pierdes dos puntos.'},
    {to: 'c', label: 'Si el número está entre el 6 y el 9, sigue por el pasillo.'}];
  assert.equal(tableRule({ text: ['Baja por la escalera.'], choices }), null);
  assert.deepEqual(tableRule({ text: ['Escoge al azar un número.'], choices }), { routes: null });
  assert.match(sceneEffect({ text: ['Una ráfaga de viento mueve la tela.'] }).sound, /event-wind/);
});

test('el chat conserva el orden de las intervenciones y deja las descripciones como prosa', () => {
  const description = 'En el muro se lee «herramientas».';
  const content = readingContent({ text: [description, 'La guardia te dice:', '‘-Espera aquí’ —dice, mirando la puerta.', '—Yo puedo esperar.'] }, true);
  assert.deepEqual(content.parts, [{ text: description }, { text: 'La guardia te dice:' }, { chat: [0] }, { text: 'dice, mirando la puerta.' }, { chat: [1] }]);
  assert.deepEqual(content.lines.map(line => line.text), ['Espera aquí', 'Yo puedo esperar.']);
  assert.equal(readingContent({ text: [description] }, true).lines.length, 0);
  assert.equal(readingContent(demo.scenes.borde).lines[1].side, 'right');
});

test('detiene la narración después de un diálogo hasta que el lector continúa', () => {
  const reading = readingContent({ text: ['La guardia dice:', '-El puente está cerrado.', 'Se marcha del puente.'] }, true);
  assert.equal(reading.lines.length, 1);
  assert.deepEqual(visibleReadingParts(reading.parts, 0), [{ text: 'La guardia dice:' }, { chat: [0] }]);
  assert.deepEqual(visibleReadingParts(reading.parts, 1), reading.parts);
});

test('guarda cada hallazgo una vez y respeta las partidas anteriores', () => {
  const book = { id: 'ls-1', mode: 'manual', scenes: { 124: { text: ['La caja tiene 15 Coronas de oro y una Llave de plata.'] } } };
  const olderRun = { scene: '124', gold: 8, inventory: [] };
  const [coins, key] = availableFinds(book, olderRun);
  const foundGold = collectFind(book, olderRun, coins.id);
  assert.equal(foundGold.gold, 23);
  assert.equal(collectFind(book, foundGold, coins.id), foundGold);
  const foundKey = collectFind(book, foundGold, key.id);
  assert.deepEqual(foundKey.inventory, ['Llave de plata']);
  assert.deepEqual(availableFinds(book, JSON.parse(JSON.stringify(foundKey))), []);
  assert.equal(collectFind({ ...book, id: 'ls-2' }, olderRun, coins.id), olderRun);
});

test('una comida se aplica una vez por visita y respeta la Caza y el inventario', () => {
  const book = { id: 'ls-1', mode: 'manual', scenes: { 130: { text: ['Tienes que tomar ahora una comida.'] } } };
  const run = { scene: '130', turn: 7, endurance: 2, inventory: ['2 Comidas de Laumspur'] };
  const eaten = takeMeal(book, run, 'laumspur');
  assert.deepEqual(eaten.inventory, ['Comida de Laumspur']);
  assert.deepEqual(mealOptions(book, eaten), []);
  assert.equal(takeMeal(book, eaten, 'laumspur'), eaten);
  assert.equal(takeMeal(book, { ...run, inventory: [] }, 'skip').endurance, 0);
  const hunter = { ...run, disciplines: ['Caza'] };
  assert.deepEqual(takeMeal(book, hunter, 'hunt').inventory, run.inventory);
});

test('la salida de la cabaña sigue la dirección de llegada', () => {
  const cabin = {
    text: ['Descubres una musgosa cabaña. Mientras comes, observas que el camino comienza a torcer hacia el este. 4',
      '[4] La formulación del texto de esta sección explica el otro camino.'],
    choices: [{ to: '42' }, { to: '28' }, { to: '42', label: 'Nota al pie' }]
  };
  const book = { id: 'ls-1', mode: 'manual', scenes: { 147: cabin } };
  for (const [from, to, direction] of [['28', '42', 'este'], ['42', '28', 'norte']]) {
    const run = { scene: '147', turn: 7, last: { from }, inventory: [], endurance: 20, gold: 0 };
    assert.match(sceneForRun(book, run).text[0], new RegExp(`hacia el ${direction}\\.`));
    assert.equal(sceneForRun(book, run).text.length, 1);
    assert.equal(advance(book, run, 0).scene, to);
    assert.equal(advance(book, run, 1).scene, from);
    assert.equal(advance(book, run, 2), run);
  }
  assert.equal(cabin.choices.length, 3);
  const imported = { ...book, scenes: { 147: { ...cabin, text: cabin.text.slice(0, 1), choices: cabin.choices.slice(0, 2) } } };
  const fromWest = { scene: '147', last: { from: '42' } };
  assert.match(sceneForRun(imported, fromWest).text[0], /hacia el norte\./u);
  assert.equal(sceneForRun(imported, fromWest).choices[0].to, '28');
});

test('la emboscada aplica la pérdida al entrar y la pérdida queda en la ficha', () => {
  const book = { id: 'ls-1', mode: 'manual', start: '235', scenes: {
    235: { text: [], choices: [{ to: '146', label: 'Girar a la derecha' }] },
    146: { text: ['Te derriba del caballo una flecha. Pierdes 3 puntos de RESISTENCIA.'],
      choices: [{ to: '154', label: 'Escapar al bosque' }] },
    154: { text: [] }
  } };
  const run = { ...newRun(book), phase: 'story' };
  const ambush = advance(book, run, 0);
  assert.equal(ambush.endurance, 17);
  assert.equal(advance(book, ambush, 0).endurance, 17);
  assert.equal(advance(book, { ...run, endurance: 1 }, 0).endurance, 0);
});

test('el martillo respeta el límite de armas', () => {
  const book = { id: 'ls-1', mode: 'manual', scenes: {
    148: { text: ['Apoyado contra el hogar hay un Martillo de Guerra.'] }
  } };
  const run = { scene: '148', inventory: ['Hacha'], gold: 0 };
  assert.equal(collectFind(book, run, '148:martillo').inventory.at(-1), 'Martillo de guerra');
  assert.deepEqual(availableFinds(book, { ...run, inventory: ['Hacha', 'Espada corta'] }), []);
});

test('las provisiones del carruaje se suman a las comidas de la mochila', () => {
  const book = { id: 'ls-1', mode: 'manual', scenes: { 184: { text: [
    'Encuentras 40 coronas de oro, una espada y provisiones suficientes para 4 comidas.',
    'Debes tomar una comida.'
  ] } } };
  const run = { scene: '184', turn: 6, inventory: ['4 Comidas', '2 Comidas de Laumspur'], gold: 0 };
  const provisioned = collectFind(book, run, '184:comidas');
  assert.deepEqual(provisioned.inventory, ['2 Comidas de Laumspur', '8 Comidas']);
  assert.deepEqual(takeMeal(book, provisioned, 'ration').inventory, ['2 Comidas de Laumspur', '7 Comidas']);
});

test('el segundo rayo distingue 5 de 6 y se resuelve una sola vez por visita', () => {
  const book = { id: 'ls-1', mode: 'manual', start: '173', scenes: {
    173: { text: [], choices: [{ to: '158', label: 'Abrir' }] },
    158: { text: [
      'Un rayo relampagueante te alcanza. Pierdes 6 puntos de resistencia. Corres hacia la escalera.',
      'Elige al azar un número.',
      'Si el número está entre el 0 y el 5, el rayo no te da.',
      'Si el número se encuentra entre el 6 y el 9, el rayo te alcanza.',
      'Si sobrevives, llegas al exterior.'
    ], choices: [{ to: '106', label: 'Continuar' }] },
    106: { text: [] }
  } };
  const visit = advance(book, newRun(book), 0);
  const rule = sceneTrial(book, visit.scene);
  assert.ok(rule);
  assert.equal(visit.endurance, 14);
  assert.deepEqual(sceneForRun(book, visit).choices, []);
  const miss = resolveSceneTrial(rule, visit, () => .5999);
  const hit = resolveSceneTrial(rule, visit, () => .6);
  assert.deepEqual([miss.endurance, hit.endurance], [14, 10]);
  assert.deepEqual([trialOutcome(rule, miss).id, trialOutcome(rule, hit).id], ['esquiva', 'impacto']);
  assert.equal(resolveSceneTrial(rule, hit, () => .1), hit);
  const oldSave = { ...visit, lightning: { turn: visit.turn, value: 6 }, endurance: 10 };
  assert.equal(trialOutcome(rule, oldSave).id, 'impacto');
  assert.equal(resolveSceneTrial(rule, oldSave, () => .1), oldSave);
  assert.equal(advance(book, hit, 0).scene, '106');
  assert.equal(resolveSceneTrial(rule, { ...visit, endurance: 1 }, () => .9).endurance, 0);
});

test('la embestida pierde el equipo con 6 y conserva la mochila con 7', () => {
  const book = { id: 'ls-1', mode: 'manual', start: '188', scenes: {
    188: { text: [
      'La sombra te derriba.',
      'Si el número así obtenido está entre el 0 y el 6, el kraan te arrebata la mochila.',
      'Si el número está entre el 7 y el 9, Conservas intacta la mochila, pero resultas herido.'
    ], choices: [{ to: '303' }] },
    303: { text: [] }
  } };
  const run = { ...newRun(book), inventory: ['Hacha', 'Mapa de Sommerlund'], gold: 12, phase: 'story' };
  const rule = sceneTrial(book, run.scene);
  assert.equal(advance(book, run, 0), run);
  const lost = resolveSceneTrial(rule, run, () => .6999);
  assert.deepEqual([trialOutcome(rule, lost).id, lost.endurance, lost.gold, lost.inventory], ['mochila', 20, 0, []]);
  assert.equal(lost.backpackLost, true);
  const wounded = resolveSceneTrial(rule, run, () => .7);
  assert.deepEqual([trialOutcome(rule, wounded).id, wounded.endurance, wounded.gold, wounded.inventory], ['herida', 17, 12, run.inventory]);
  assert.equal(resolveSceneTrial(rule, wounded, () => .2), wounded);
  assert.equal(advance(book, wounded, 0).scene, '303');
  assert.deepEqual(sceneForRun(book, resolveSceneTrial(rule, { ...run, endurance: 2 }, () => .9)).choices, []);
});

test('la captura y la corriente quitan la mochila y dejan las coronas y el mapa', () => {
  const book = { id: 'ls-1', mode: 'manual', start: 'a', scenes: {
    a: { text: [], choices: [{ to: '162', label: 'Acercarse' }, { to: '294', label: 'Nadar' }] },
    162: { text: ['Te han quitado la mochila y las armas.'], choices: [{ to: '258', label: 'Escapar' }] },
    258: { text: ['Has perdido la mochila y las armas.'] },
    294: { text: ['Has perdido el arma (o las armas) y la mochila.'] }
  } };
  const run = { ...newRun(book), gold: 19, inventory: ['Mapa de Sommerlund', 'Comida', 'Gema Vordak', 'Hacha', 'Casco'] };
  for (const next of [advance(book, run, 0), advance(book, run, 1), advance(book, advance(book, run, 0), 0)]) {
    assert.equal(next.backpackLost, true);
    assert.equal(next.gold, run.gold);
    assert.deepEqual(next.inventory, ['Mapa de Sommerlund', 'Casco']);
  }
});

test('la ronda de huida aplica solo el daño del lector y la victoria cierra el combate', () => {
  const book = { id: 'ls-1', mode: 'manual', start: '169', scenes: { 169: {
    text: ['Bichos de la cripta: DESTREZA EN EL COMBATE 16 RESISTENCIA 16'],
    choices: [{ to: '23' }, { to: '137' }]
  } } };
  const run = { ...newRun(book), phase: 'story', combatSkill: 16 };
  const encounter = combatEncounter(book, run);
  const table = Array.from({ length: 10 }, (_, index) =>
    Array.from({ length: 13 }, (_, column) => column === 6 ? (index === 9 ? [null, 0] : [3, 5]) : [0, 0]));
  assert.equal(resolveBookCombat(run, encounter, table, { escape: true }), run);
  const first = resolveBookCombat(run, encounter, table, { random: () => .1 });
  assert.deepEqual([first.endurance, combatStatus(first, encounter).enemyEndurance], [15, 13]);
  const escape = resolveBookCombat(first, encounter, table, { escape: true, random: () => .1 });
  assert.deepEqual([escape.endurance, combatStatus(escape, encounter).enemyEndurance], [10, 13]);
  const won = resolveBookCombat(first, encounter, table, { random: () => .99 });
  assert.equal(combatStatus(won, encounter).won, true);
  assert.equal(resolveBookCombat(won, encounter, table), won);
});

test('el combate del túnel depende de la luz y descarta ataque psíquico', () => {
  const book = { id: 'ls-1', mode: 'manual', start: '170', scenes: { 170: {
    text: ['Alacrán zapador: DESTREZA EN EL COMBATE 17 RESISTENCIA 7'],
    choices: [{ to: '319' }]
  } } };
  const run = { ...newRun(book), combatSkill: 17, disciplines: ['Ataque psíquico'], inventory: ['Antorcha'] };
  const encounter = combatEncounter(book, run);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [2, 1]));
  assert.equal(torchLit(run), false);
  assert.equal(resolveBookCombat(run, encounter, table).bookCombat.last.difference, -3);
  const prepared = { ...run, inventory: ['Antorcha', 'Yesca'] };
  assert.equal(torchLit(prepared), true);
  assert.equal(resolveBookCombat(prepared, encounter, table).bookCombat.last.difference, 0);
});

test('la espada del Príncipe otorga dominio con espada y el duelo del río ignora las armas', () => {
  const book = { id: 'ls-1', mode: 'manual', start: '255', scenes: {
    255: { text: ['Gourgaz: DESTREZA EN EL COMBATE 20 RESISTENCIA 30'], choices: [{ to: '82' }] },
    260: { text: ['Giak 1: DESTREZA EN EL COMBATE 11 RESISTENCIA 18', 'Giak 2: DESTREZA EN EL COMBATE 12 RESISTENCIA 17'], choices: [{ to: '156' }] }
  } };
  const run = { ...newRun(book), combatSkill: 20, weaponMastery: 'Espada', inventory: ['Espada del Príncipe'],
    disciplines: ['Dominio en el manejo de armas', 'Ataque psíquico'] };
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [2, 1]));
  assert.equal(resolveBookCombat(run, combatEncounter(book, run), table).bookCombat.last.difference, 2);
  const unarmed = { ...run, scene: '260' };
  assert.equal(resolveBookCombat(unarmed, combatEncounter(book, unarmed), table).bookCombat.last.difference, 7);
});

test('Fuego conserva la victoria contra seis guardias y aplica las reglas de cada encuentro', () => {
  const combatScene = (names, ...targets) => ({
    text: names.map(name => `${name}: DESTREZA EN EL COMBATE 16 RESISTENCIA 10`),
    choices: targets.map(to => ({ to }))
  });
  const book = { id: 'ls-2', mode: 'manual', start: '296', scenes: {
    296: combatScene(['Sargento de la guardia', 'Cabo de la guardia', 'Guardia 1', 'Guardia 2', 'Guardia 3', 'Guardia 4'], '221', '88'),
    298: combatScene(['Jefe de los ladrones callejeros', 'Ladrón 1', 'Ladrón 2'], '301', '121'),
    306: combatScene(['Guardia Fronterizo'], '35')
  } };
  const run = { ...newRun(book), phase: 'story', combatSkill: 16 };
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [10, 1]));
  const guards = combatEncounter(book, run);
  let after = run;
  for (const guard of guards.enemies) {
    assert.equal(combatStatus(after, guards).enemy, guard);
    after = resolveBookCombat(after, guards, table);
  }
  assert.equal(validRun(book, after), true);
  assert.equal(combatStatus(after, guards).won, true);
  const unarmed = { ...run, scene: '298', inventory: ['Sommerswerd'] };
  assert.equal(resolveBookCombat(unarmed, combatEncounter(book, unarmed), table).bookCombat.last.difference, -4);
  const frontier = { ...run, scene: '306' };
  const closeFight = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [3, 2]));
  const round = resolveBookCombat(frontier, combatEncounter(book, frontier), closeFight);
  assert.deepEqual([round.bookCombat.last.dealt, round.bookCombat.last.received], [6, 2]);
});

test('Portholes decide primero por doble cero y guarda las apuestas de la visita', () => {
  const book = { id: 'ls-2', mode: 'manual', start: '308', scenes: { 308: { text: ['Sprogg te explica las reglas del Portholes.'] } } };
  const run = { ...newRun(book), phase: 'story', gold: 3 };
  function play(state, ...values) {
    return playPortholes(book, state, () => values.shift());
  }
  const won = play(run, .8, .9, .9, .9, .01, .01);
  assert.equal(won.gold, 9);
  assert.equal(won.portholes.instant, 2);
  assert.equal(validRun(book, won), true);
  const tied = play(won, .5, .6, .4, .7, .2, .9);
  assert.deepEqual([tied.gold, tied.portholes.result, tied.portholes.round], [9, 'tie', 2]);
  const lost = play(tied, .0, .0, .6, .5, .0, .0);
  assert.deepEqual([lost.gold, lost.portholes.instant, lost.portholes.result], [6, 0, 'lost']);
  assert.equal(portholesOffer(book, { ...lost, turn: 1 }).last, null);
  const tooPoor = { ...run, gold: 2 };
  assert.equal(play(tooPoor), tooPoor);
});

test('Kalte decide el rescate del trineo por equipo, disciplina o suerte y conserva el aislante', () => {
  const ending = { text: [], choices: [] };
  const book = { id: 'ls-3', mode: 'manual', start: '29', scenes: {
    8: { text: ['El aceite de Baknar es un aislante excelente.'], choices: [] },
    27: { text: ['A menos que te cubra la grasa de Baknar, pierdes 2 puntos de RESISTENCIA.'], choices: [] },
    29: { text: ['Tu pie izquierdo ha quedado aprisionado entre las cuerdas.'],
      choices: ['43', '121', '226', '266', '312'].map(to => ({ to })) },
    43: ending, 121: ending, 226: ending, 266: ending, 312: ending
  } };
  const run = { ...newRun(book), phase: 'story', endurance: 20 };
  const withSword = { ...run, inventory: ['Sommerswerd'] };
  const withSkill = { ...run, disciplines: ['Poder mental sobre la materia'] };
  assert.equal(advance(book, withSword, 0).scene, '43');
  assert.equal(advance(book, withSkill, 0).scene, '121');
  const rule = tableRule(sceneForRun(book, run));
  assert.deepEqual(rule.routes, [2, 0, 0, 0, 0, 1, 1, 1, 1, 1]);
  assert.deepEqual([0, .49, .5].map(number => rollTable(book, run, rule, () => number).scene), ['312', '226', '266']);
  assert.equal(applySceneEntry(book, { ...run, scene: '27' }).endurance, 18);
  const warmed = applySceneEntry(book, { ...run, scene: '8' });
  assert.equal(validRun(book, warmed), true);
  assert.equal(applySceneEntry(book, { ...warmed, scene: '27' }).endurance, 20);
});

test('Kalte pesa los suministros y el Kalkoth detiene el combate al herir al viajero', () => {
  const empty = { text: [], choices: [] };
  const book = { id: 'ls-3', mode: 'manual', start: '119', scenes: {
    119: { text: ['Puedes llevar en ésta un máximo de 8 objetos.'], choices: [] },
    32: { text: ['Primer Kalkoth: DESTREZA EN EL COMBATE 11 RESISTENCIA 35',
      'Segundo Kalkoth: DESTREZA EN EL COMBATE 10 RESISTENCIA 32',
      'Tercer Kalkoth: DESTREZA EN EL COMBATE 8 RESISTENCIA 30'],
      choices: [{ to: '66', label: 'Si pierdes algún punto de RESISTENCIA' }, { to: '25', label: 'Si vences' }] },
    66: empty, 25: empty
  } };
  const run = { ...newRun(book), phase: 'story', combatSkill: 16,
    inventory: ['3 Comidas', 'Cuerda', 'Manta de Piel', 'Espada', 'Mapa de Kalte'] };
  assert.deepEqual(availableFinds(book, run).map(find => find.label), ['Guardar una comida']);
  const stocked = collectFind(book, run, 'kalte:119:comidas:1');
  assert.ok(stocked.inventory.includes('4 Comidas'));
  assert.deepEqual(availableFinds(book, stocked), []);
  const attacked = { ...run, scene: '32' };
  const encounter = combatEncounter(book, attacked);
  const injury = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [4, 1]));
  const round = resolveBookCombat(attacked, encounter, injury);
  assert.equal(combatDestination(round, encounter), '66');
});

test('Kalte suma tres al abrir el frasco con una disciplina y guarda el desenlace', () => {
  const book = { id: 'ls-3', mode: 'manual', start: '54', scenes: {
    54: { text: ['Si dominas la Disciplina Kai de Poder Mental sobre la Materia o de Ataque Psíquico, suma 3 al número que obtengas.'],
      choices: [{ to: '250', label: 'Si el total es entre 0 y 4' }, { to: '268', label: 'Si el total es entre 5 y 12' }] },
    250: { text: [], choices: [{ to: '77', label: 'Si has visitado anteriormente el Cementerio de los Ancianos' }, { to: '10', label: 'Continuar' }] },
    268: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), phase: 'story' };
  assert.equal(resolveScriptedRoll(book, run, 3, () => .39), null);
  const failed = resolveScriptedRoll(book, run, 0, () => .29);
  assert.deepEqual([failed.run.scene, failed.run.last.success], ['250', false]);
  const trained = { ...run, disciplines: ['Ataque Psíquico'] };
  const succeeded = resolveScriptedRoll(book, trained, 3, () => .29);
  assert.deepEqual([succeeded.run.scene, succeeded.run.last.roll, succeeded.run.last.success], ['268', 5, true]);
  assert.equal(sceneForRun(book, failed.run).choices[0].to, '10');
  assert.equal(sceneForRun(book, { ...failed.run, visitedCemetery: true }).choices[0].to, '77');
});

test('Kalte comprueba por separado el mordisco del Javek y la salida del agua helada', () => {
  const book = { id: 'ls-3', mode: 'manual', start: '88', scenes: {
    88: { text: ['Javek: DESTREZA EN EL COMBATE 15 RESISTENCIA 15'], choices: [{ to: '269', label: 'Continuar' }] },
    94: { text: ['Elige al azar un número en la Tabla de la Suerte.', 'Si obtienes un número entre 7 y 9, el agua helada te paraliza.'],
      choices: [{ to: '176', label: 'Si obtienes un número entre 0 y 6' }] },
    176: { text: [], choices: [] }, 269: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), phase: 'story', combatSkill: 16, endurance: 20 };
  const javek = combatEncounter(book, run);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [1, 7]));
  const values = [.01, .84];
  const protectedRun = resolveBookCombat(run, javek, table, { random: () => values.shift() });
  assert.deepEqual([protectedRun.endurance, protectedRun.bookCombat.last.venomRoll], [20, 8]);
  const bitten = resolveBookCombat(run, javek, table, { random: () => .9 });
  assert.deepEqual([bitten.endurance, bitten.bookCombat.last.venomRoll], [0, 9]);
  const swimming = { ...run, scene: '94' };
  const escaped = resolveScriptedRoll(book, swimming, 0, () => .69);
  assert.deepEqual([escaped.run.scene, escaped.run.endurance, escaped.run.last.success], ['176', 17, true]);
  const drowned = resolveScriptedRoll(book, swimming, 0, () => .71);
  assert.deepEqual([drowned.run.scene, drowned.run.endurance, drowned.run.last.success], ['94', 0, false]);
});

test('el tránsito por Ragadorn queda registrado al entrar en la ciudad', () => {
  const book = { id: 'ls-2', mode: 'manual', start: '1', scenes: {
    1: { text: [], choices: [{ to: '37', label: 'Viajar' }, { to: '39', label: 'Ir a la posada' }] },
    37: { text: ['Te asomas por la ventanilla y divisas las murallas de Ragadorn.'] },
    39: { text: ['La diligencia hace alto en una posada del camino a Port Bax.'] }
  } };
  const start = { ...newRun(book), phase: 'story' };
  const city = advance(book, start, 0);
  assert.equal(city.visitedRagadorn, true);
  assert.ok(validRun(book, city));
  assert.equal(advance(book, start, 1).visitedRagadorn, undefined);
});

test('Kalte elige los tres desenlaces del explorador al terminar su único asalto', () => {
  const book = { id: 'ls-3', mode: 'manual', start: '158', scenes: {
    158: { text: ['Explorador Bárbaro: DESTREZA EN EL COMBATE 20 RESISTENCIA 28'],
      choices: ['165', '271', '337'].map(to => ({ to, label: 'Continuar' })) }
  } };
  const run = { ...newRun(book), combatSkill: 20, inventory: ['Poción de Alether'] };
  const encounter = combatEncounter(book, run);
  const prepared = prepareCombatAlether(book, run, encounter);
  assert.deepEqual(prepared.inventory, []);
  assert.equal(prepareCombatAlether(book, prepared, encounter), prepared);
  for (const [dealt, received, target] of [[1, 2, '165'], [2, 1, '271'], [2, 2, '337']]) {
    const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [dealt, received]));
    const round = resolveBookCombat(prepared, encounter, table, { random: () => .1 });
    assert.equal(round.bookCombat.last.difference, 4);
    assert.equal(combatDestination(round, encounter), target);
  }
});

test('Kalte distingue vencer a tiempo de vencer después de que Loi-Kymar sucumba', () => {
  const book = { id: 'ls-3', mode: 'manual', start: '164', scenes: {
    164: { text: ['Akraa’Neonor: DESTREZA EN EL COMBATE 23 RESISTENCIA 50'],
      choices: ['272', '324'].map(to => ({ to, label: 'Continuar' })) }
  } };
  const run = { ...newRun(book), combatSkill: 16, inventory: ['Sommerswerd'] };
  const encounter = combatEncounter(book, run);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [5, 1]));
  let round = run;
  for (let n = 1; n <= 5; n++) {
    round = resolveBookCombat(round, encounter, table, { random: () => .1 });
    assert.equal(round.bookCombat.last.dealt, 10);
    assert.equal(combatDestination(round, encounter), n === 5 ? '272' : null);
  }
  const late = { ...round, bookCombat: { ...round.bookCombat, round: 6 } };
  assert.equal(combatDestination(late, encounter), '324');
});

test('Kalte suma el ataque de Fenor y una herida decide incluso el último asalto', () => {
  const book = { id: 'ls-3', mode: 'manual', start: '180', scenes: {
    180: { text: ['Resta 3 puntos adicionales por el daño que inflige Fenor.',
      'Kalkoth: DESTREZA EN EL COMBATE 11 RESISTENCIA 35'], choices: [
      { to: '129', label: 'Si pierdes algún punto de RESISTENCIA, huye.' },
      { to: '70', label: 'Si vences sin perder resistencia, continúa.' }] }
  } };
  const run = { ...newRun(book), combatSkill: 13 };
  const encounter = combatEncounter(book, run);
  const runRound = (saved, dealt, received) => resolveBookCombat(saved, encounter,
    [Array.from({ length: 13 }, () => [dealt, received])], { random: () => 0 });
  const first = runRound(run, 10, 0);
  assert.equal(combatStatus(first, encounter).enemyEndurance, 22);
  const last = runRound(first, 19, 1);
  assert.equal(combatStatus(last, encounter).won, true);
  assert.equal(combatDestination(last, encounter), '129');
});

test('Kalte termina el combate con el disfraz al tercer asalto aunque quede resistencia enemiga', () => {
  const book = { id: 'ls-3', mode: 'manual', start: '296', scenes: {
    296: { text: ['Al final del tercero, los guardianes se desplomarán sin sentido.',
      'Bárbaros de los Hielos: DESTREZA EN EL COMBATE 17 RESISTENCIA 30'], choices: [{ to: '173', label: 'Continuar' }] }
  } };
  let run = { ...newRun(book), combatSkill: 17 };
  const encounter = combatEncounter(book, run);
  const table = [Array.from({ length: 13 }, () => [1, 1])];
  for (const [round, enemyEndurance] of [[1, 29], [2, 28], [3, 0]]) {
    run = resolveBookCombat(run, encounter, table, { random: () => 0 });
    assert.equal(combatStatus(run, encounter).enemyEndurance, enemyEndurance);
    assert.equal(combatStatus(run, encounter).won, round === 3);
  }
});

test('Kalte convierte cero en diez al quitar el Brazalete y respeta la reducción de daño', () => {
  const book = { id: 'ls-3', mode: 'manual', start: '258', scenes: {
    258: { text: ['Pierdes resistencia antes de conseguir quitarte el Brazalete.'],
      choices: [{ to: '63', label: 'Continuar' }] },
    63: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), inventory: ['Brazalete de Oro', 'Cuerda'], endurance: 10 };
  assert.equal(resolveScriptedRoll(book, run, -2, () => 0), null);
  const fatal = resolveScriptedRoll(book, run, 0, () => 0).run;
  assert.equal(fatal.endurance, 0);
  assert.equal(fatal.scene, '258');
  const survivor = resolveScriptedRoll(book, { ...run, disciplines: ['Caza'] }, -2, () => 0).run;
  assert.equal(survivor.endurance, 2);
  assert.equal(survivor.scene, '63');
  assert.deepEqual(survivor.inventory, ['Cuerda']);
  assert.equal(resolveScriptedRoll(book, { ...run, disciplines: ['Sexto sentido'] }, -2, () => .1).run.endurance, 10);
});

test('la recompensa se entrega una vez y la caída quita solo las armas', () => {
  const path = { label: 'Continuar', to: '274' };
  const book = { id: 'ls-1', mode: 'manual', start: '1', scenes: {
    1: { text: ['Llegas a la puerta.'], choices: [{ label: 'Acercarte', to: '269' }] },
    269: { text: ['Un guardia te entrega una recompensa de 10 coronas de oro.'], choices: [path] },
    274: { text: ['Has perdido el arma (o armas). Conservas la vida y la mochila.'], choices: [] }
  } };
  const run = { ...newRun(book), inventory: ['Espada del Príncipe', 'Daga', 'Comida', 'Mensaje'] };
  const reward = advance(book, run, 0);
  assert.equal(reward.gold, 10);
  assert.equal(advance(book, { ...reward, scene: '1' }, 0).gold, 10);
  const dropped = advance(book, reward, 0);
  assert.equal(dropped.gold, 10);
  assert.deepEqual(dropped.inventory, ['Comida', 'Mensaje']);
});

test('puedes guardar el oro y elegir una sola de las armas halladas', () => {
  const book = { id: 'ls-1', mode: 'manual', start: '291', scenes: {
    291: { text: ['Encuentras 6 coronas de oro, 2 lanzas y 1 daga.'], choices: [] }
  } };
  const run = { ...newRun(book), inventory: ['Hacha'] };
  const picked = collectFind(book, run, '291:daga');
  assert.deepEqual(picked.inventory, ['Hacha', 'Daga']);
  assert.equal(collectFind(book, { ...picked, inventory: ['Daga'] }, '291:lanza').inventory.length, 1);
  assert.equal(collectFind(book, picked, '291:coronas').gold, 6);
});

test('el ermitaño cambia un arma y la ración se entrega una sola vez al marcharte', () => {
  const book = { id: 'ls-1', mode: 'manual', start: '307', scenes: {
    307: {
      text: ['Hay suficiente para una comida. El ermitaño saca también un magnífico Martillo de guerra.',
        'Puedes quedarte con el arma si la cambias por otra de las que tú tengas.'],
      choices: [{ label: 'Salir de la cabaña', to: '213' }]
    },
    213: { text: ['Vuelves a la ladera.'], choices: [{ label: 'Regresar', to: '307' }] }
  } };
  const run = { ...newRun(book), inventory: ['Hacha', 'Daga'] };
  const found = availableFinds(book, run);
  assert.deepEqual(found.map(item => item.label), ['Cambiar Hacha por el martillo', 'Cambiar Daga por el martillo']);
  const swapped = collectFind(book, run, found[1].id);
  assert.deepEqual(swapped.inventory, ['Hacha', 'Martillo de guerra']);
  assert.deepEqual(availableFinds(book, swapped), []);
  const left = advance(book, swapped, 0);
  assert.deepEqual(left.inventory, ['Hacha', 'Martillo de guerra', 'Comida']);
  assert.deepEqual(advance(book, advance(book, left, 0), 0).inventory, left.inventory);
});

test('la huida conserva el equipo cuando venías de combatir en el camino', () => {
  const book = { id: 'ls-1', mode: 'manual', start: 'a', scenes: {
    a: { text: [], choices: [{ to: '205' }, { to: '22' }] },
    205: { text: ['Su jefe recoge el equipo que tú has echado a un lado.'], choices: [{ to: '181' }] },
    22: { text: [], choices: [{ to: '181' }] },
    181: { text: ['Vuelves a la calzada. Has perdido las armas y el equipo,5 pero no la vida.'] }
  } };
  const run = { ...newRun(book), inventory: ['Hacha', 'Mapa de Sommerlund'], gold: 11 };
  const fled = advance(book, advance(book, run, 1), 0);
  const surrendered = advance(book, advance(book, run, 0), 0);
  assert.deepEqual(fled.inventory, run.inventory);
  assert.equal(fled.gold, 11);
  assert.equal(sceneForRun(book, fled).text[0], 'Vuelves a la calzada.');
  assert.deepEqual(surrendered.inventory, []);
  assert.equal(surrendered.gold, 0);
  assert.match(sceneForRun(book, surrendered).text[0], /Has perdido las armas/iu);
});

test('un grito audible gana al ambiente y el silencio suprime la mezcla automática', () => {
  const alarm = scenePresentation('ls-1', { text: ['Sobre el río el viento mueve las ramas. Oyes un grito.'] });
  assert.equal(alarm.effect, 'media/event-shout.wav');
  assert.equal(alarm.secondary, 'media/event-wind.wav');
  assert.match(alarm.ambient, /^media\/ambient-/);
  const silence = scenePresentation('ls-1', { text: ['Todo está en silencio. Ves la puerta cerrada.'] });
  assert.equal(silence.quiet, true);
  assert.deepEqual([silence.effect, silence.secondary, silence.ambient, silence.music], [null, null, null, null]);
  assert.match(silence.image, /^media\/setting-/);
});

test('la composición conserva su aspecto al reabrir y varía entre secciones', () => {
  const profile = scenePresentation('ls-1', { text: ['Caminas por el bosque.'] });
  const frame = sceneComposition('ls-1', '1', profile);
  assert.deepEqual(frame, sceneComposition('ls-1', '1', profile));
  assert.notDeepEqual(frame, sceneComposition('ls-1', '2', profile));
  assert.equal(frame.wash, 'media/light-01.jpg');
});

test('distingue ataque lanzado, impacto recibido y esquiva en el orden de la lectura', () => {
  const scene = { text: ['Lanzas un golpe. El adversario te golpea. Esquivas el ataque siguiente.'] };
  assert.deepEqual(sceneCues(scene).signals, ['swing', 'damage', 'dodge']);
  const presentation = scenePresentation('ls-1', scene);
  assert.equal(presentation.effect, 'media/event-swing.wav');
  assert.equal(presentation.secondary, 'media/event-damage.wav');
  assert.deepEqual(sceneCues({ text: ['Si esquivas, podrás salir.', 'El rival no te golpea.'] }).signals, []);
});

test('el efecto elegido en una rama se guarda con su única tirada', () => {
  const packageBook = structuredClone(demo);
  packageBook.scenes.borde.choices[0].check.success.combatEffect = 'dodge';
  validateBook(packageBook);
  const next = advance(packageBook, newRun(packageBook), 0, () => .5);
  assert.equal(next.last.roll, 6);
  assert.equal(next.last.combatEffect, 'dodge');
  assert.equal(scenePresentation('demo', packageBook.scenes[next.scene], '', next.last.combatEffect).effect, 'media/event-dodge.wav');
});

test('una condición hipotética y un sonido negado conservan el ambiente sin disparar el efecto', () => {
  const cue = sceneCues({ text: ['Si gritas, alguien te escucharía.', 'El guardia no grita.'] });
  assert.deepEqual(cue, { quiet: false, signals: [] });
  const continuation = scenePresentation('ls-2', { text: ['Te quedas inmóvil.'] }, 'Resbalas en la pendiente.');
  assert.equal(continuation.effect, 'media/event-fall.wav');
});


test('Castillo gasta la última flecha, conserva el carcaj vacío y aplica el resultado de la tirada', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '225', scenes: {
    225: { text: ['Si tienes Maestría en el manejo del Arco, suma 3.'], choices: [
      { to: '196', label: 'La esfera esquiva la flecha' }, { to: '112', label: 'La flecha alcanza la esfera' }
    ] },
    112: { text: ['Una oleada de calor te abrasa el rostro (pierdes 1 punto de RESISTENCIA).'], choices: [] },
    196: { text: ['El proyectil cae en el lago.'], choices: [] },
    16: { text: ['Te refugias en la fisura.'], choices: [] }
  } };
  const run = { ...newRun(book), inventory: ['Arco', 'Carcaj', '1 Flecha'],
    disciplines: ['Maestría en el Manejo de Armas'], magnakaiMasteries: ['Arco', 'Espada', 'Daga'] };
  assert.equal(resolveScriptedRoll(book, run, 0, () => .49), null);
  const hit = resolveScriptedRoll(book, run, 3, () => .49).run;
  assert.equal(hit.scene, '112');
  assert.equal(hit.endurance, 19);
  assert.deepEqual(hit.inventory, ['Arco', 'Carcaj', '0 Flechas']);
  const exhausted = { ...hit, scene: '225' };
  assert.equal(resolveScriptedRoll(book, exhausted, 3, () => .99), null);
  assert.equal(advance(book, exhausted, 0).scene, '16');

  const legacy = { ...run, inventory: ['Arco', 'Carcaj'], magnakaiMasteries: ['Maza', 'Espada', 'Daga'] };
  const miss = resolveScriptedRoll(book, legacy, 0, () => .69).run;
  assert.equal(miss.scene, '196');
  assert.deepEqual(miss.inventory, ['Arco', 'Carcaj', '5 Flechas']);
});

test('Castillo resuelve el ojo aun cuando la resistencia impide usar la Acometida Psíquica', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '158', scenes: {
    158: { text: ['El ojo se abre.'], choices: [{ to: '265', label: 'Atacar al ojo' }] },
    265: { text: ['El golpe te tira de espaldas al suelo (pierdes 2 puntos de RESISTENCIA).'], choices: [
      { to: '190', label: 'Usar Acometida Psíquica' }, { to: '121', label: 'Tratar de soltarte' }
    ] },
    190: { text: ['La utilización de la Disciplina del Magnakai te cuesta 2 puntos de RESISTENCIA.'], choices: [] },
    121: { text: ['Tu vida y tu misión encuentran aquí un fatídico final.'], choices: [] }
  } };
  const run = { ...newRun(book), disciplines: ['Acometida Psíquica'], endurance: 9 };
  const trapped = advance(book, run, 0);
  assert.equal(trapped.endurance, 7);
  const escaped = advance(book, trapped, 0);
  assert.equal(escaped.scene, '190');
  assert.equal(escaped.endurance, 5);
  const spent = advance(book, { ...run, endurance: 8 }, 0);
  assert.deepEqual(sceneForRun(book, spent).choices.map(choice => choice.to), ['121']);
  assert.equal(advance(book, spent, 0).scene, '121');
});

test('Castillo resuelve el tronco con la fe de erratas y el desgaste de la escalada', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '255', scenes: {
    255: { text: ['Si tu puntuación actual de RESISTENCIA es 20 o más, suma 2.'], choices: [
      { to: '154', label: 'Caída' }, { to: '208', label: 'Derrumbe' }, { to: '52', label: 'Puente' }
    ] },
    85: { text: ['Si has alcanzado el rango de Primado, puedes restar 2.'], choices: [{ to: '27', label: 'Continuar' }] },
    154: { text: ['Una rama puntiaguda te golpea y pierdes 3 puntos.'], choices: [] },
    208: { text: [], choices: [] }, 52: { text: [], choices: [] }, 27: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), endurance: 19 };
  assert.equal(resolveScriptedRoll(book, run, 0, () => .29).run.endurance, 16);
  for (const roll of [.39, .49, .89]) assert.equal(resolveScriptedRoll(book, run, 0, () => roll).run.scene, '208');
  assert.equal(resolveScriptedRoll(book, { ...run, endurance: 20 }, 2, () => .79).run.scene, '52');
  const climber = { ...run, scene: '85', disciplines: ['Arte de Cazar', 'Medicina', 'Invisibilidad', 'Concentración'] };
  assert.equal(resolveScriptedRoll(book, { ...climber, disciplines: ['Arte de Cazar'] }, 0, () => .39), null);
  assert.equal(resolveScriptedRoll(book, climber, 0, () => .39).run.endurance, 16);
  const exhausted = resolveScriptedRoll(book, { ...climber, endurance: 2 }, 2, () => .39).run;
  assert.equal(exhausted.scene, '85');
  assert.equal(exhausted.endurance, 0);
});

test('Castillo levanta la puerta sin arma y aplica el escudo solo a una pelea', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '214', scenes: {
    214: { text: ['Puerta del túnel: DESTREZA EN EL COMBATE 19 RESISTENCIA 50'], choices: [
      { to: '277', label: 'Explorar el túnel' }, { to: '114', label: 'Levantar la puerta' }
    ] },
    93: { text: ['Telas de araña: DESTREZA EN EL COMBATE 14 RESISTENCIA 34'], choices: [{ to: '131', label: 'Vencer' }] }
  } };
  const run = { ...newRun(book), inventory: ['Escudo', 'Espadín'] };
  const door = combatEncounter(book, run);
  assert.equal(door.unarmed, true);
  assert.equal(door.skillBonus, 0);
  assert.equal(door.skillPenalty, 4);
  assert.equal(door.freeEscape, '277');
  assert.equal(combatEncounter(book, { ...run, disciplines: ['Concentración'] }).skillPenalty, 0);
  const web = combatEncounter(book, { ...run, scene: '93' });
  assert.equal(web.skillBonus, 2);
  assert.equal(web.skillPenalty, 4);
  assert.equal(web.psychicImmune, true);
});

test('Castillo descuenta la flecha de la pasarela y pierde una unidad de la segunda posición de mochila', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '187', scenes: {
    187: { text: [], choices: [{ to: '205', label: 'Adivinación' }, { to: '79', label: 'Disparar' }, { to: '95', label: 'Defenderte' }] },
    79: { text: ['Tu flecha silba cortando el aire.'], choices: [{ to: '328', label: 'Usar el arco' }, { to: '241', label: 'Escapar' }] },
    131: { text: ['Tacha el arma que elijas y el segundo objeto de la lista de artículos de la mochila.'], choices: [{ to: '27', label: 'Continuar' }] },
    205: { text: [], choices: [] }, 95: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), inventory: ['Arco', 'Carcaj', '1 Flecha', 'Espada', 'Escudo', '3 Raciones', 'Cuerda'] };
  const shot = advance(book, run, 0);
  assert.deepEqual(sceneForRun(book, shot).choices.map(choice => choice.to), ['241']);
  assert.ok(shot.inventory.includes('0 Flechas'));
  const tangle = applySceneEntry(book, { ...shot, scene: '131', turn: shot.turn + 1 });
  assert.ok(tangle.inventory.includes('2 Raciones'));
  assert.ok(tangle.inventory.includes('Escudo'));
  assert.equal(advance(book, tangle, 0), tangle);
  const sword = discardBrokenWeapon(book, tangle, 'Arco');
  assert.ok(sword.inventory.includes('Espada'));
  assert.equal(advance(book, sword, 0).scene, '27');
});

test('Castillo presenta la salida psíquica del Oudakon y reserva la penalización para los tres primeros asaltos', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '27', scenes: {
    27: { text: ['Oudakon: DESTREZA EN EL COMBATE 20 RESISTENCIA 29'], choices: [
      { to: '38', label: 'Pantalla Psíquica' }, { to: '5', label: 'Vencer' }
    ] },
    5: { text: ['Tienes hambre y debes comer o perderás 3 puntos de RESISTENCIA.'], choices: [] },
    38: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), combatSkill: 20, endurance: 24, inventory: ['Espada', 'Ración'] };
  const protectedRun = { ...run, disciplines: ['Pantalla Psíquica'] };
  assert.equal(combatEncounter(book, protectedRun), null);
  assert.equal(advance(book, protectedRun, 0).scene, '38');
  assert.equal(sceneForRun(book, run).choices[0].to, '5');
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [1, 1]));
  const fight = combatEncounter(book, run);
  let ongoing = run;
  for (const expected of [-3, -3, -3, 0]) {
    ongoing = resolveBookCombat(ongoing, fight, table, { random: () => .4 });
    assert.equal(ongoing.bookCombat.last.difference, expected);
  }
  assert.equal(combatEncounter(book, { ...run, disciplines: ['Arte de Cazar'] }).openingPenalty, 0);
  const fed = takeMeal(book, { ...run, scene: '5' }, 'ration');
  assert.deepEqual(fed.inventory, ['Espada']);
  assert.deepEqual(mealOptions(book, fed), []);
});

test('Castillo consume una flecha por disparo y aplica Fuego, humo y Medicina al resultado adecuado', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '328', scenes: {
    328: { text: ['Si has completado el Círculo de la Ciencia del Fuego, súmale 1.'], choices: [
      { to: '232', label: 'Herir' }, { to: '67', label: 'Quemar' }
    ] },
    175: { text: ['Restarás 3 del número que hayas obtenido.'], choices: [
      { to: '19', label: 'Fallo' }, { to: '314', label: 'Acierto' }
    ] },
    241: { text: ['El resultado indica los puntos de RESISTENCIA que has perdido.'], choices: [{ to: '277', label: 'Continuar' }] },
    19: { text: [], choices: [] }, 232: { text: [], choices: [] }, 67: { text: [], choices: [] },
    314: { text: [], choices: [] }, 277: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), inventory: ['Arco', 'Carcaj', '2 Flechas'], endurance: 12,
    disciplines: ['Arte de Cazar', 'Maestría en el Manejo de Armas'], magnakaiMasteries: ['Arco'] };
  const shot = resolveScriptedRoll(book, run, 4, () => .19).run;
  assert.equal(shot.scene, '67');
  assert.ok(shot.inventory.includes('1 Flecha'));
  const fog = resolveScriptedRoll(book, { ...shot, scene: '175', disciplines: [] }, -3, () => .89).run;
  assert.equal(fog.scene, '19');
  assert.ok(fog.inventory.includes('0 Flechas'));
  const bolt = resolveScriptedRoll(book, { ...run, scene: '241', disciplines: ['Medicina'] }, -1, () => 0).run;
  assert.equal(bolt.endurance, 12);
  assert.equal(bolt.scene, '277');
});

test('el diálogo de Castillo conserva los avisos y separa las atribuciones', () => {
  const { lines, parts } = readingContent({ text: [
    '-¡Salta! -te vocea el guerrero-. ¡Ahora!',
    '-Que la suerte te acompañe -te desea y se marcha.',
    '-¿Por qué? -pregunta en un estertor.'
  ] }, true);
  assert.deepEqual(lines.map(line => line.text), ['¡Salta! ¡Ahora!', 'Que la suerte te acompañe', '¿Por qué?']);
  assert.equal(parts.filter(part => part.text).length, 3);
});

test('la panoplia de Castillo conserva el mismo inventario en las dos llegadas', () => {
  const choices = [{ to: '139', label: 'Rastros' }, { to: '187', label: 'Norte' }, { to: '101', label: 'Este' }];
  const room = { text: ['La panoplia contiene una Lanza y un Espadón.'], choices };
  const book = { id: 'ls-7', mode: 'manual', start: '161', scenes: { 161: room, 236: room } };
  const run = { ...newRun(book), inventory: [] };
  const hall = collectFind(book, run, 'castillo:panoplia:lanza');
  assert.deepEqual(hall.inventory, ['Lanza']);
  assert.deepEqual(availableFinds(book, { ...hall, scene: '236' }).map(find => find.item), ['Espadón']);
  const oriented = { ...hall, scene: '236', disciplines: ['Sentido de Orientación'] };
  assert.deepEqual(sceneForRun(book, oriented).choices.map(choice => choice.to), ['139']);
});

test('Castillo resuelve la cámara a 8 y cobra la última flecha del guardia una vez', () => {
  const empty = { text: [], choices: [] };
  const book = { id: 'ls-7', mode: 'manual', start: '343', scenes: {
    343: { text: ['Si posees Invisibilidad, suma 3 al número.'], choices: [{ to: '69', label: 'Fallo' }, { to: '197', label: 'Éxito' }] },
    266: { text: [], choices: [{ to: '75', label: 'Si el total es 6 o menos' }, { to: '162', label: 'Éxito' }] },
    185: { text: [], choices: [{ to: '241', label: 'Si el número está entre el 0 y el 8' }, { to: '106', label: '9' }] },
    69: empty, 197: empty, 162: empty, 75: empty, 241: empty, 106: empty
  } };
  const run = { ...newRun(book), disciplines: ['Invisibilidad'], inventory: ['Arco', 'Carcaj', '1 Flecha'] };
  assert.equal(resolveScriptedRoll(book, run, 3, () => .49).run.scene, '69');
  assert.equal(resolveScriptedRoll(book, run, 3, () => .59).run.scene, '197');
  const shot = resolveScriptedRoll(book, { ...run, scene: '266' }, 0, () => .79).run;
  assert.equal(shot.scene, '162');
  assert.ok(shot.inventory.includes('0 Flechas'));
  assert.equal(resolveScriptedRoll(book, { ...shot, scene: '266' }, 0, () => .79), null);
  const chase = { ...run, scene: '185' };
  assert.equal(resolveScriptedRoll(book, chase, 0, () => .89).run.last.success, true);
  assert.equal(resolveScriptedRoll(book, chase, 0, () => .99).run.scene, '106');
});

test('Castillo espera a vencer antes de decidir el rescate de Tavig y la emboscada', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '280', scenes: {
    280: { text: ['Puño gigante: DESTREZA EN EL COMBATE 10 RESISTENCIA 42'],
      choices: [{ to: '291', label: 'Pronto' }, { to: '156', label: 'Tarde' }] },
    40: { text: ['Bestias de Zahda: DESTREZA EN EL COMBATE 30 RESISTENCIA 39'],
      choices: [{ to: '248', label: 'Pronto' }, { to: '160', label: 'Tarde' }] }
  } };
  for (const [id, expected] of [['280', ['291', '156']], ['40', ['248', '160']]]) {
    const run = { ...newRun(book), scene: id, endurance: 20, inventory: ['Espada'] };
    const encounter = combatEncounter(book, run);
    const state = (round, won) => ({ ...run, bookCombat: { scene: id, turn: run.turn, current: won ? 1 : 0,
      enemyEndurance: won ? 0 : 1, round } });
    assert.equal(combatDestination(state(3, true), encounter), expected[0]);
    assert.equal(combatDestination(state(4, false), encounter), null);
    assert.equal(combatDestination(state(4, true), encounter), expected[1]);
  }
});

test('Castillo protege del calor al Primado y guarda el diamante y los hallazgos una vez', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '59', scenes: {
    59: { text: ['Debes restar 3, debido al calor y al humo sofocantes.'], choices: [] },
    31: { text: ['Sobre la mesa descubres una Llave de hueso y un Pergamino.'], choices: [] },
    305: { text: ['Ves un gran Diamante y lo arrancas del tapiz.'], choices: [] }
  } };
  const run = { ...newRun(book), endurance: 20, inventory: [], disciplines: ['Concentración'] };
  assert.equal(applySceneEntry(book, run).endurance, 17);
  assert.equal(applySceneEntry(book, { ...run, disciplines: ['Concentración', 'Adivinación', 'Medicina', 'Invisibilidad'] }).endurance, 20);
  const key = applySceneEntry(book, { ...run, scene: '31' });
  assert.deepEqual(key.inventory, ['Llave de hueso', 'Pergamino']);
  const jewel = applySceneEntry(book, { ...key, scene: '305' });
  assert.deepEqual(applySceneEntry(book, jewel).inventory, ['Llave de hueso', 'Pergamino', 'Diamante']);
});

test('Castillo confisca, devuelve y deja elegir el exceso de armas una sola vez', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '335', scenes: {
    335: { text: ['Tacha en tu Carta de Acción todas las armas.', 'Pierdes 1 punto de Resistencia.'], choices: [] },
    264: { text: ['Tacha en tu Carta de Acción todas las armas.'], choices: [] },
    182: { text: ['Has logrado enlazar la empuñadura de la Espada con tu cuerda.'], choices: [] },
    15: { text: ['Encuentras las armas que te fueron confiscadas.', 'Laumspur concentrado que te devuelve 8 puntos de RESISTENCIA.',
      'También ves un Amuleto de platino.'], choices: [{ to: '90', label: 'Continuar' }] },
    90: { text: [], choices: [{ to: '24', label: 'Calor' }, { to: '324', label: 'Sin protección' }] }
  } };
  const start = { ...newRun(book), endurance: 20, initialEndurance: 22, gold: 13, inventory: [
    'Arco', 'Daga', 'Sommerswerd', 'Carcaj', '6 Flechas', '3 Petardos', 'Escudo', '2 Raciones'
  ] };
  const judged = applySceneEntry(book, start);
  assert.equal(judged.endurance, 19);
  assert.equal(judged.gold, 13);
  assert.deepEqual(judged.inventory, ['Carcaj', '6 Flechas', 'Escudo', '2 Raciones']);
  assert.deepEqual(judged.castilloConfiscated, ['Arco', 'Daga', 'Sommerswerd', '3 Petardos']);
  assert.equal(applySceneEntry(book, judged), judged);
  assert.equal(applySceneEntry(book, { ...start, scene: '264' }).endurance, 20);
  const armed = applySceneEntry(book, { ...judged, scene: '182', turn: 1 });
  assert.ok(armed.inventory.includes('Espada del laberinto'));
  const recovered = applySceneEntry(book, { ...armed, scene: '15', turn: 2, endurance: 10 });
  assert.equal(recovered.endurance, 18);
  assert.ok(recovered.inventory.includes('Sommerswerd'));
  assert.deepEqual(recovered.castilloConfiscated, []);
  assert.deepEqual(castilloWeaponChoices(book, recovered), ['Espada del laberinto', 'Arco', 'Daga']);
  assert.equal(advance(book, recovered, 0), recovered);
  const lighter = leaveCastilloWeapon(book, recovered, 'Espada del laberinto');
  assert.deepEqual(castilloWeaponChoices(book, lighter), []);
  assert.equal(applySceneEntry(book, { ...lighter, endurance: 3 }).endurance, 3);
  const equipped = collectFind(book, lighter, 'castillo:15:amuleto');
  assert.deepEqual(sceneForRun(book, { ...equipped, scene: '90' }).choices.map(choice => choice.to), ['24']);
  assert.deepEqual(sceneForRun(book, { ...lighter, scene: '90' }).choices.map(choice => choice.to), ['324']);
});

test('Castillo aplica Arte de Cazar en ambos muros y conserva sus desenlaces distintos', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '169', scenes: {
    169: { text: ['Con Arte de Cazar puedes sumar 3.'], choices: [{ to: '237', label: 'Muro' }, { to: '326', label: 'Atrás' }] },
    337: { text: ['Con Arte de Cazar puedes sumar 3.'], choices: [{ to: '237', label: 'Muro' }, { to: '188', label: 'Delante' }] }
  } };
  const run = { ...newRun(book), disciplines: ['Arte de Cazar'] };
  assert.equal(resolveScriptedRoll(book, run, 3, () => .19).run.scene, '237');
  assert.equal(resolveScriptedRoll(book, run, 3, () => .29).run.scene, '326');
  assert.equal(resolveScriptedRoll(book, { ...run, scene: '337' }, 3, () => .29).run.scene, '188');
});

test('Castillo distingue la pista de Tavig y las dos vías de equipo contra las burbujas', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '133', scenes: {
    133: { text: ['El verde... significa... muerte.'], choices: [{ to: '227', label: 'Registrar' }] },
    227: { text: ['Su mochila y los bolsillos de su armadura de cuero contienen varios objetos.'], choices: [] },
    107: { text: ['Por la falta de aire en esta transparente prisión pierdes 6 puntos de resistencia.'],
      choices: [{ to: '26', label: 'Espada' }, { to: '51', label: 'Luz' }, { to: '145', label: 'Esfera' }, { to: '292', label: 'Nada' }] }
  } };
  const start = { ...newRun(book), inventory: [], endurance: 20 };
  const loot = advance(book, start, 0);
  assert.equal(loot.castilloGreenClue, true);
  const withDagger = collectFind(book, loot, 'castillo:227:daga');
  assert.ok(withDagger.inventory.includes('Daga de Tavig (mochila)'));
  assert.deepEqual(sceneForRun(book, { ...withDagger, scene: '107' }).choices.map(choice => choice.to), ['292']);
  const trapped = applySceneEntry(book, { ...withDagger, scene: '107',
    inventory: ['Espada del laberinto', 'Linterna', 'Esfera de Fuego de Kalte'] });
  assert.equal(trapped.endurance, 14);
  assert.deepEqual(sceneForRun(book, trapped).choices.map(choice => choice.to), ['26', '51', '145']);
});

test('el chat conserva los versos de la calavera entre los párrafos del laberinto', () => {
  const { lines, parts } = readingContent({ text: [
    'La voz de la calavera pronuncia los siguientes versos:',
    '‘Encuentra el puente.’',
    'El corredor está vacío.'
  ] }, true);
  assert.deepEqual(lines.map(line => line.text), ['Encuentra el puente.']);
  assert.equal(parts[2].text, 'El corredor está vacío.');
});

test('Castillo distingue las inmunidades de Zahda y las quemaduras del Hombre en llamas', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '126', scenes: {
    126: { text: ['Hombre en llamas: DESTREZA EN EL COMBATE 14 RESISTENCIA 40'], choices: [{ to: '147' }] },
    174: { text: ['Lord Zahda (con la vara de platino): DESTREZA EN EL COMBATE 33 RESISTENCIA 45'], choices: [{ to: '149' }] },
    202: { text: ['Lord Zahda: DESTREZA EN EL COMBATE 25 RESISTENCIA 45'], choices: [{ to: '149' }] },
    118: { text: ['Lord Zahda: DESTREZA EN EL COMBATE 23 RESISTENCIA 45'], choices: [{ to: '200' }] }
  } };
  const run = { ...newRun(book), combatSkill: 24, endurance: 20, inventory: ['Espada'], disciplines: ['Acometida Psíquica'] };
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [2, 3]));
  const fire = combatEncounter(book, run);
  const ordinary = resolveBookCombat(run, fire, table, { random: () => .3 });
  assert.equal(ordinary.bookCombat.last.difference, 10);
  assert.equal(ordinary.bookCombat.last.received, 6);
  const prepared = { ...run, disciplines: ['Concentración', 'Acometida Psíquica'] };
  const surge = resolveBookCombat(prepared, combatEncounter(book, prepared), table, { random: () => .3, surge: true });
  assert.equal(surge.bookCombat.last.difference, 14);
  assert.equal(surge.bookCombat.last.received, 5);
  for (const [scene, diff] of [['174', -9], ['202', 3], ['118', 7]]) {
    const state = { ...run, scene, disciplines: [...run.disciplines, 'Arte de Cazar'] };
    const result = resolveBookCombat(state, combatEncounter(book, state), table, { random: () => .3, surge: true });
    assert.equal(result.bookCombat.last.difference, diff);
  }
});

test('Castillo conserva la Piedra y aplica su recuperación sin repetirla', () => {
  const scene = { text: ['Al tomar la Piedra, tu RESISTENCIA recupera la puntuación original.'], choices: [] };
  const book = { id: 'ls-7', mode: 'manual', start: '118', scenes: { 118: scene, 250: scene, 267: scene } };
  const run = { ...newRun(book), inventory: ['Escudo'], endurance: 4, initialEndurance: 25, combatLoss: 12 };
  for (const id of ['118', '250', '267']) {
    const withStone = applySceneEntry(book, { ...run, scene: id });
    assert.deepEqual(withStone.inventory, ['Escudo', 'Piedra de la Ciencia de Herdos']);
    assert.equal(withStone.endurance, 25);
    assert.equal(withStone.combatLoss, 0);
    assert.equal(applySceneEntry(book, { ...withStone, endurance: 4 }).endurance, 4);
  }
  const legacy = applySceneEntry(book, { ...run, initialEndurance: undefined });
  assert.equal(legacy.endurance, 4);
  assert.equal(applySceneEntry(book, { ...legacy, initialEndurance: 20 }).endurance, 20);
});

test('Castillo distingue el puente, el desgaste de la burbuja y el único gasto de Petardo', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '26', scenes: {
    26: { text: ['El resultado equivale al número de puntos de RESISTENCIA por la falta de oxígeno.'], choices: [{ to: '151', label: 'Continuar' }] },
    151: { text: [], choices: [] },
    39: { text: [], choices: [{ to: '344', label: 'Entre el 0 y el 4' }, { to: '58', label: '5 a 9' }] },
    344: { text: [], choices: [] }, 58: { text: [], choices: [] },
    261: { text: [], choices: [{ to: '18', label: 'Líquido' }, { to: '304', label: 'Sin líquido' }] },
    18: { text: ['Alrededor de tu muñeca aparece un verdugón (pierdes 2 puntos de resistencia).'], choices: [] },
    226: { text: [], choices: [{ to: '116', label: 'Atacar' }, { to: '157', label: 'Usar Petardo' }, { to: '302', label: 'Cruzar' }] },
    157: { text: ['Al estallar el Petardo, resuena la cámara.'], choices: [] },
    116: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), inventory: ['Espada del laberinto', '3 Petardos', 'Frasco de Vino', 'Botella de agua'], endurance: 18,
    disciplines: ['Maestría en el Manejo de Armas'], magnakaiMasteries: ['Espada'] };
  assert.equal(resolveScriptedRoll(book, run, 1, () => .29).run.endurance, 15);
  assert.equal(resolveScriptedRoll(book, { ...run, endurance: 2 }, 1, () => .29).run.scene, '26');
  assert.equal(resolveScriptedRoll(book, { ...run, scene: '39' }, 0, () => .49).run.scene, '344');
  assert.equal(resolveScriptedRoll(book, { ...run, scene: '39' }, 0, () => .59).run.scene, '58');
  const bridge = advance(book, { ...run, scene: '261' }, 1);
  assert.ok(bridge.inventory.includes('Frasco de Vino') && !bridge.inventory.includes('Botella de agua'));
  assert.equal(bridge.endurance, 16);
  const pedestal = advance(book, { ...run, scene: '226' }, 1);
  assert.ok(pedestal.inventory.includes('2 Petardos'));
  assert.ok(!sceneForRun(book, { ...run, scene: '226', inventory: [] }).choices.some(choice => choice.to === '157'));
});

test('Castillo añade las cuatro flechas del hallazgo y ofrece solo las comidas que caben', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '56', scenes: {
    56: { text: ['Rápidamente, registras los cuerpos de las bestias muertas.'], choices: [] },
  } };
  const run = { ...newRun(book), inventory: ['Carcaj', '1 Flecha', '6 Comidas'] };
  const arrow = collectFind(book, run, 'castillo:56:carcaj');
  assert.ok(arrow.inventory.includes('5 Flechas') && !arrow.inventory.includes('1 Flecha'));
  assert.equal(collectFind(book, arrow, 'castillo:56:carcaj'), arrow);
  const meals = availableFinds(book, run).filter(find => find.meals).map(find => find.meals);
  assert.deepEqual(meals, [1, 2]);
});

test('Castillo resuelve el equilibrio y preserva los objetos especiales al perder la mochila', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '166', scenes: {
    166: { text: ['Con Arte de Cazar, suma 2.'], choices: [
      { to: '275', label: 'Foso' }, { to: '222', label: 'Borde' }, { to: '311', label: 'Orilla' }
    ] },
    275: { text: [], choices: [] },
    222: { text: ['Las piernas te escuecen (pierdes 2 puntos de resistencia). Entonces pierdes otro punto de resistencia.'], choices: [] },
    311: { text: ['Sufres punzantes heridas (pierdes 2 puntos de resistencia).'], choices: [] },
    122: { text: ['Han logrado arrancarte la mochila de los hombros.'], choices: [] },
    168: { text: [], choices: [{ to: '32' }, { to: '263' }] },
    32: { text: [], choices: [] }, 263: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), endurance: 20, disciplines: ['Arte de Cazar'],
    inventory: ['Lanza', 'Silbato de plata', 'Piedra de la Ciencia de Herdos', 'Frasco de Vino', '3 Comidas', 'Escudo'] };
  const rule = scriptedChance(book, run);
  assert.deepEqual(rule.buttons, [{ bonus: 2, label: 'Recobrar el equilibrio con Arte de Cazar · +2' }]);
  const outcomes = [0, .1, .6].map(random => resolveScriptedRoll(book, run, 2, () => random).run);
  assert.deepEqual(outcomes.map(({ scene, endurance }) => [scene, endurance]), [['275', 20], ['222', 17], ['311', 18]]);
  const loss = applySceneEntry(book, { ...run, scene: '122' });
  assert.equal(loss.backpackLost, true);
  assert.deepEqual(loss.inventory, ['Lanza', 'Silbato de plata', 'Piedra de la Ciencia de Herdos', 'Escudo']);
  const lever = advance(book, { ...run, scene: '168', inventory: ['Espada', 'Lanza', 'Escudo'] }, 1);
  assert.equal(lever.scene, '32');
  assert.deepEqual(lever.inventory, ['Espada', 'Escudo']);
  assert.equal(advance(book, { ...run, scene: '168', inventory: ['Escudo'] }, 0).scene, '263');
});

test('Castillo distingue las penalizaciones del látigo y los daños psíquicos del Oudagorg', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '257', scenes: {
    257: { text: ['Enemigo invisible armado con un látigo: DESTREZA EN EL COMBATE 24 RESISTENCIA 26'],
      choices: [{ to: '64' }, { to: '186' }] },
    233: { text: ['Oudagorg: DESTREZA EN EL COMBATE 17 RESISTENCIA 17'], choices: [{ to: '209' }] },
    198: { text: ['Rahkos: DESTREZA EN EL COMBATE 18 RESISTENCIA 30'], choices: [{ to: '22' }] }
  } };
  const run = { ...newRun(book), endurance: 20, combatSkill: 22, inventory: ['Espada', 'Túnica Roja'], disciplines: [] };
  const whip = combatEncounter(book, run);
  assert.equal(whip.skillPenalty, 2);
  assert.equal(whip.skillBonus, 1);
  assert.equal(combatEncounter(book, { ...run, disciplines: ['Arte de Cazar'] }).skillPenalty, undefined);
  assert.equal(combatEncounter(book, { ...run, inventory: [], disciplines: [] }).skillPenalty, 6);
  assert.equal(combatStatus(run, whip).canEscape, false);
  assert.equal(combatStatus({ ...run, bookCombat: { scene: '257', turn: run.turn, current: 0, round: 3 } }, whip).canEscape, true);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [3, 0]));
  const plain = { ...run, scene: '233' };
  const psychic = { ...plain, disciplines: ['Acometida Psíquica'] };
  assert.equal(resolveBookCombat(plain, combatEncounter(book, plain), table).bookCombat.last.dealt, 3);
  assert.equal(resolveBookCombat(psychic, combatEncounter(book, psychic), table).bookCombat.last.dealt, 6);
  const rahkos = { ...psychic, scene: '198' };
  assert.equal(resolveBookCombat(rahkos, combatEncounter(book, rahkos), table).bookCombat.last.difference, 4);
  assert.equal(resolveBookCombat(rahkos, combatEncounter(book, rahkos), table, { surge: true }).bookCombat.last.difference, 8);
});

test('la adgana del Castillo pierde potencia y cambia la Resistencia inicial una sola vez tras el combate', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '129', scenes: {
    129: { text: ['Compruebas que las hierbas son hojas trituradas de adgana.'], choices: [{ to: '235', label: 'Continuar' }] },
    235: { text: ['Rahkos: DESTREZA EN EL COMBATE 18 RESISTENCIA 30'], choices: [{ to: '22', label: 'Si vences' }] },
    22: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), phase: 'story', inventory: ['Bolsa con Hierbas'], initialEndurance: 28, endurance: 23, combatSkill: 20 };
  const unknown = { ...run, scene: '235' };
  assert.equal(prepareCombatAdgana(book, unknown, combatEncounter(book, unknown)), unknown);
  const identified = applySceneEntry(book, run);
  assert.ok(identified.adganaKnown);
  const fight = advance(book, identified, 0);
  const encounter = combatEncounter(book, fight);
  const prepared = prepareCombatAdgana(book, fight, encounter);
  assert.deepEqual(prepared.inventory, []);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [30, 0]));
  const result = resolveBookCombat(prepared, encounter, table, { random: () => .19 });
  assert.equal(result.bookCombat.last.difference, 4);
  assert.equal(result.initialEndurance, 24);
  assert.equal(result.endurance, 19);
  assert.equal(result.adgana.roll, 1);
  assert.equal(finishCombatAdgana(result, () => 0), result);
  assert.ok(validRun(book, result));
  const second = prepareCombatAdgana(book, { ...fight, turn: fight.turn + 1, adgana: result.adgana,
    initialEndurance: result.initialEndurance, endurance: result.endurance }, encounter);
  const saved = resolveBookCombat(second, encounter, table, { random: () => .29 });
  assert.equal(saved.adgana.doses, 2);
  assert.equal(saved.bookCombat.last.difference, 1);
  assert.equal(saved.initialEndurance, 24);
});

test('el detector de conversación distingue el acertijo de la estatua y el inciso de Kasin', () => {
  const { lines } = readingContent({ text: [
    'De nuevo aparece la calavera y te habla con una voz áspera:',
    '‘Escucha la pregunta.’',
    'Una voz áspera resuena desde las profundidades del cuerpo de metal hueco:',
    '‘¿Cuántos hijos y cuántas hijas tengo?’',
    '-A mí ya nada puede ayudarme -sigue diciéndote con gesto dolorido-, pero yo puedo ayudarte a ti.'
  ] }, true);
  assert.deepEqual(lines.map(line => line.text), [
    'Escucha la pregunta.', '¿Cuántos hijos y cuántas hijas tengo?', 'A mí ya nada puede ayudarme, pero yo puedo ayudarte a ti.'
  ]);
});

test('Castillo conserva armas iguales y equipa la protección hallada sin sustituir el casco de plata', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '56', scenes: {
    56: { text: ['Registras los cuerpos de las bestias muertas'], choices: [{ to: '148', label: 'Continuar' }] },
    148: { text: ['Entre los desechos de la nidada descubres varios objetos.'], choices: [] },
    264: { text: ['Tacha en tu Carta de Acción todas las armas.'], choices: [] },
    15: { text: ['Encuentras las armas que te fueron confiscadas.'], choices: [] }
  } };
  const run = { ...newRun(book), phase: 'story', inventory: ['Casco de Plata'], disciplines: [], initialEndurance: 23, endurance: 17 };
  const first = collectFind(book, run, 'castillo:56:lanza');
  const second = collectFind(book, first, 'castillo:56:lanza-2');
  assert.deepEqual(second.inventory, ['Casco de Plata', 'Lanza', 'Lanza']);
  assert.deepEqual(advance(book, second, 0).inventory, second.inventory);
  const confiscated = applySceneEntry(book, { ...second, scene: '264', turn: 2 });
  assert.deepEqual(confiscated.castilloConfiscated, ['Lanza', 'Lanza']);
  assert.deepEqual(applySceneEntry(book, { ...confiscated, scene: '15', turn: 3 }).inventory, second.inventory);
  const nest = advance(book, second, 0);
  assert.ok(!availableFinds(book, nest).some(find => find.id === 'castillo:148:casco'));
  const armor = collectFind(book, nest, 'castillo:148:cuero');
  assert.equal(armor.endurance, 19);
  assert.equal(armor.initialEndurance, 25);
  const plain = { ...armor, inventory: armor.inventory.filter(item => item !== 'Casco de Plata') };
  const protectedRun = collectFind(book, plain, 'castillo:148:casco');
  assert.equal(protectedRun.initialEndurance, 27);
  assert.equal(collectFind(book, protectedRun, 'castillo:148:casco'), protectedRun);
  const withPotion = collectFind(book, protectedRun, 'castillo:148:pocion');
  assert.equal(drinkHealingPotion(book, withPotion).endurance, 25);
});

test('Castillo gasta un Petardo con las crías y aplica Arte de Cazar y Primado a las tiradas', () => {
  const book = { id: 'ls-7', mode: 'manual', start: '178', scenes: {
    55: { text: ['Si posees Arte de Cazar o la Adivinación, suma 3.'], choices: [{ to: '189' }, { to: '62' }] },
    327: { text: ['Si has alcanzado el rango de Primado. Suma 2.'], choices: [{ to: '184' }, { to: '4' }] },
    178: { text: ['Crías de Hactaraton: DESTREZA EN EL COMBATE 15 RESISTENCIA 28'], choices: [{ to: '191' }, { to: '346' }] },
    191: { text: ['Sacas un Petardo del bolsillo.'], choices: [] },
    313: { text: ['La falta de oxígeno te está mareando (pierdes 3 puntos de RESISTENCIA).'], choices: [{ to: '4' }, { to: '263' }] },
    189: { text: [], choices: [] }, 62: { text: [], choices: [] }, 184: { text: [], choices: [] },
    4: { text: [], choices: [] }, 263: { text: [], choices: [] }, 346: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), inventory: ['Espada', '2 Petardos'], endurance: 20, combatSkill: 20, disciplines: [] };
  const foe = combatEncounter(book, run);
  assert.equal(foe.receivedMultiplier, 2);
  assert.equal(foe.freeEscape, '191');
  assert.equal(combatEncounter(book, { ...run, disciplines: ['Medicina'], inventory: ['Espada'] }).freeEscape, null);
  assert.equal(combatEncounter(book, { ...run, disciplines: ['Medicina'] }).receivedMultiplier, undefined);
  assert.deepEqual(advance(book, run, 0).inventory, ['Espada', '1 Petardo']);
  const chase = { ...run, scene: '55', disciplines: ['Adivinación', 'Arte de Cazar'] };
  assert.equal(scriptedChance(book, chase).buttons[0].bonus, 3);
  assert.equal(resolveScriptedRoll(book, chase, 3, () => 0).run.scene, '62');
  const lock = { ...run, scene: '327', disciplines: ['Medicina', 'Adivinación', 'Arte de Cazar', 'Concentración'] };
  assert.equal(scriptedChance(book, lock).buttons[0].bonus, 2);
  assert.equal(resolveScriptedRoll(book, lock, 2, () => .39).run.scene, '4');
  const shortness = applySceneEntry(book, { ...run, scene: '313', endurance: 12 });
  assert.equal(advance(book, shortness, 0).scene, '263');
  assert.equal(advance(book, { ...shortness, endurance: 10 }, 0).scene, '4');
});

test('Jungla cobra el peaje en orden y exige sitio para la Piedra Imán', () => {
  const book = { id: 'ls-8', mode: 'manual', start: '269', scenes: {
    269: { text: ['Entrégale el cuarto de la lista de tu Carta de Acción.'], choices: [] },
    202: { text: ['Anota esta Piedra Imán en tu Carta de Acción como un Objeto Especial.'],
      choices: [{ to: '55', label: 'Continuar' }] },
    55: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), phase: 'story', inventory: ['Pase', '3 Petardos', 'Carcaj', 'Espada', '2 Comidas'] };
  const paid = applySceneEntry(book, run);
  assert.deepEqual(paid.inventory, ['Pase', '2 Petardos', 'Carcaj', 'Espada', '2 Comidas']);
  const fallback = applySceneEntry(book, { ...run, inventory: ['Espada', '2 Comidas', 'Cuerda'] });
  assert.deepEqual(fallback.inventory, ['Espada', 'Comida', 'Cuerda']);
  const last = applySceneEntry(book, { ...run, inventory: ['Pase', 'Carcaj', '2 Comidas'] });
  assert.deepEqual(last.inventory, ['Pase', '2 Comidas']);
  const quiver = applySceneEntry(book, { ...run, inventory: ['Pase', 'Carcaj', '3 Flechas', 'Espada'] });
  assert.deepEqual(quiver.inventory, ['Pase', 'Espada']);
  const full = applySceneEntry(book, { ...run, scene: '202', inventory: ['Pase', '11 Petardos'] });
  assert.equal(advance(book, full, 0), full);
  const received = acceptJunglaLodestone(book, full, 1);
  assert.deepEqual(received.inventory, ['Pase', '10 Petardos', 'Piedra Imán']);
  assert.equal(advance(book, received, 0).scene, '55');
  assert.equal(acceptJunglaLodestone(book, received, 1), received);
});

test('Jungla distingue los disparos de la posada y la expulsión con Paido', () => {
  const book = { id: 'ls-8', mode: 'manual', start: '122', scenes: {
    122: { text: ['Si posees Arte de Cazar, suma 2.'], choices: [{ to: '115' }, { to: '334' }] },
    176: { text: ['Si posees Arte de Cazar, suma 3.'], choices: [{ to: '115' }, { to: '334' }] },
    115: { text: ['Pierdes 8 puntos de RESISTENCIA.'], choices: [] },
    334: { text: [], choices: [] },
    294: { text: ['Debes dársela a Paido.'], choices: [] }
  } };
  const run = { ...newRun(book), endurance: 20, disciplines: ['Arte de Cazar'], inventory: ['2 Comidas', 'Cuerda'] };
  const fromHere = resolveScriptedRoll(book, run, 2, () => .3).run;
  assert.equal(fromHere.scene, '115');
  assert.equal(fromHere.endurance, 12);
  const fromWarning = resolveScriptedRoll(book, { ...run, scene: '176' }, 3, () => .3).run;
  assert.equal(fromWarning.scene, '334');
  assert.equal(fromWarning.endurance, 20);
  assert.deepEqual(applySceneEntry(book, { ...run, scene: '294' }).inventory, ['Comida', 'Cuerda']);
});

test('Boran cede el duelo a Paido si sigue vivo al terminar el segundo asalto', () => {
  const book = { id: 'ls-8', mode: 'manual', start: '257', scenes: {
    257: { text: ['Boran: DESTREZA EN EL COMBATE 20 RESISTENCIA 29'],
      choices: [{ to: '163', label: 'Si los dos estáis aún vivos después de dos asaltos' }, { to: '12', label: 'Si vences' }] },
    8: { text: ['Vordaks: DESTREZA EN EL COMBATE 28 RESISTENCIA 40'], choices: [{ to: '202' }] }
  } };
  const run = { ...newRun(book), inventory: ['Espada'], combatSkill: 22, endurance: 20, disciplines: ['Acometida Psíquica'] };
  const encounter = combatEncounter(book, run);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [3, 0]));
  const first = resolveBookCombat(run, encounter, table);
  const second = resolveBookCombat(first, encounter, table);
  assert.equal(combatDestination(first, encounter), null);
  assert.equal(combatDestination(second, encounter), '163');
  assert.equal(first.bookCombat.last.difference, 2);
  const undead = { ...run, scene: '8', inventory: ['Espada del Sol'] };
  assert.equal(combatEncounter(book, undead).skillPenalty, 3);
  assert.equal(combatEncounter(book, { ...undead, disciplines: ['Control Animal'] }).skillPenalty, undefined);
  assert.equal(resolveBookCombat(undead, combatEncounter(book, undead), table).bookCombat.last.dealt, 6);
});

test('el duelo impreso aplica Defensa psíquica e inmunidad al Ataque psíquico', () => {
  const book = { id: 'ls-5', mode: 'manual', scenes: { 80: { text: [
    'Debes luchar a muerte.',
    'Custodio: DESTREZA EN EL COMBATE 17 RESISTENCIA 25',
    'A menos que poseas la disciplina de Defensa psíquica, resta 2 puntos de tu destreza en el combate durante esta pelea. Es inmune al Ataque psíquico.'
  ], choices: [{ to: '81', label: 'Si vences en el combate, avanza.' }] } } };
  const run = { scene: '80', turn: 8, inventory: ['Espada'], endurance: 20, combatSkill: 21, disciplines: ['Ataque psíquico'] };
  const encounter = combatEncounter(book, run);
  assert.deepEqual(encounter.victories, ['81']);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [4, 0]));
  assert.equal(resolveBookCombat(run, encounter, table).bookCombat.last.difference, 2);
  const protectedRun = { ...run, disciplines: [...run.disciplines, 'Defensa psíquica'] };
  assert.equal(resolveBookCombat(protectedRun, encounter, table).bookCombat.last.difference, 4);
  book.scenes[80].choices.push({ to: '82', label: 'Huir del duelo' });
  assert.equal(combatEncounter(book, run), null);
});

test('la Estrella de Cristal cuenta si se recibió antes y ya no está en el inventario', () => {
  const book = { id: 'ls-5', mode: 'manual', scenes: { 221: {
    text: ['Se acerca una nave.'],
    choices: [{ to: '336', label: 'Si posees un Medallón de la Estrella de Cristal, sigue por aquí.' }, { to: '275' }]
  } } };
  const run = { ...newRun({ ...book, start: '221' }), phase: 'story' };
  assert.deepEqual(sceneForRun(book, run).choices.map(({ to }) => to), ['275']);
  const received = applySceneEntry(book, { ...run, inventory: ['Colgante de la Estrella de Cristal'] });
  const lost = { ...received, inventory: [] };
  assert.ok(receivedCrystalStar(lost));
  assert.ok(receivedCrystalStar({ inventory: [], collectedFinds: ['349:medallon'] }));
  assert.ok(validRun(book, lost));
  assert.deepEqual(sceneForRun(book, lost).choices.map(({ to }) => to), ['336']);
});

test('el duelo impreso protege el primer asalto cuando lo indica la edición', () => {
  const book = { id: 'ls-5', mode: 'manual', scenes: { 80: { text: [
    'Custodio: DESTREZA EN EL COMBATE 18 RESISTENCIA 25',
    'Por tu sorpresa, no restes puntos de tu Resistencia en el primer asalto.'
  ], choices: [{ to: '81', label: 'Si vences en la lucha, continúa.' }] } } };
  const run = { scene: '80', turn: 8, inventory: ['Espada'], endurance: 20, combatSkill: 21, disciplines: [] };
  const encounter = combatEncounter(book, run);
  assert.equal(encounter.freeRounds, 1);
  const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [4, 3]));
  const first = resolveBookCombat(run, encounter, table);
  assert.equal(first.endurance, 20);
  assert.equal(first.bookCombat.last.dealt, 4);
  assert.equal(resolveBookCombat(first, encounter, table).endurance, 17);
});

test('el límite impreso permite vencer en el último asalto y omite el siguiente', () => {
  const book = { id: 'ls-5', mode: 'manual', scenes: { 80: {
    text: ['Custodio: DESTREZA EN EL COMBATE 18 RESISTENCIA 25'],
    choices: [
      { to: '81', label: 'Si vences en la pelea y ésta dura 3 asaltos o menos, continúa.' },
      { to: '82', label: 'Si la lucha continúa hasta un cuarto asalto, no la resuelvas.' }
    ]
  } } };
  const run = { scene: '80', turn: 8, inventory: ['Espada'], endurance: 20, combatSkill: 21, disciplines: [] };
  const encounter = combatEncounter(book, run);
  const finish = amount => {
    const table = Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => [amount, 2]));
    const first = resolveBookCombat(run, encounter, table);
    const second = resolveBookCombat(first, encounter, table);
    assert.equal(combatDestination(second, encounter), null);
    return resolveBookCombat(second, encounter, table);
  };
  const expired = finish(6);
  assert.equal(combatDestination(expired, encounter), '82');
  assert.equal(expired.endurance, 14);
  const won = finish(9);
  assert.equal(combatDestination(won, encounter), null);
  assert.ok(combatStatus(won, encounter).won);
  book.scenes[80].choices[1].label = 'Si la lucha continúa hasta un quinto asalto, no la resuelvas.';
  assert.equal(combatEncounter(book, run), null);
});

test('la elección de disciplina impide una tirada que solo corresponde a su ausencia', () => {
  const book = { id: 'ls-5', mode: 'manual', scenes: { 312: {
    text: ['Si no posees ninguna de estas disciplinas, elige al azar un número.'],
    choices: [
      { to: '210', label: 'Si posees Caza o Sexto sentido, esquiva.' },
      { to: '354', label: 'Si está entre 0 y 4, continúa.' },
      { to: '371', label: 'Si está entre 5 y 8, continúa.' },
      { to: '232', label: 'Si es el 9, continúa.' }
    ]
  } } };
  const run = { scene: '312' };
  for (const discipline of ['Caza', 'Sexto sentido']) {
    const scene = sceneForRun(book, { ...run, disciplines: [discipline] });
    assert.deepEqual(scene.choices.map(({ to }) => to), ['210']);
    assert.equal(tableRule(scene), null);
  }
  const scene = sceneForRun(book, { ...run, disciplines: [] });
  const rule = tableRule(scene);
  assert.deepEqual(rule.routes.map(index => scene.choices[index].to),
    ['354', '354', '354', '354', '354', '371', '371', '371', '371', '232']);
});

test('la comida de la nave recupera resistencia después del diálogo y una vez por visita', () => {
  const book = { id: 'ls-5', mode: 'manual', scenes: { 302: {
    text: ['Comes carne con calabacín. Suma 3 puntos a tu resistencia.']
  } } };
  const run = { scene: '302', turn: 7, inventory: ['Espada'], gold: 6, endurance: 12, initialEndurance: 20 };
  assert.equal(applySceneEntry(book, run).endurance, 12);
  const recovered = advanceDialogue(book, run);
  assert.equal(recovered.endurance, 15);
  assert.equal(recovered.desiertoRecoveryTurn, 7);
  assert.equal(advanceDialogue(book, recovered).endurance, 15);
  assert.equal(advanceDialogue(book, { ...recovered, dialogueStep: 0 }).endurance, 15);
  assert.equal(advanceDialogue(book, { ...run, endurance: 19 }).endurance, 20);
  assert.equal(advanceDialogue(book, { ...run, endurance: 0 }).endurance, 0);
  assert.deepEqual(recovered.inventory, run.inventory);
  assert.equal(recovered.gold, run.gold);
});

test('el equipo recuperado en la sección 14 respeta los límites de armas y mochila', () => {
  const book = { id: 'ls-5', mode: 'manual', start: '35', scenes: {
    35: { text: [], choices: [{ to: '14', label: 'Continuar' }] },
    14: { text: ['Es el equipo que te ha sido confiscado.'], choices: [{ to: '58', label: 'Continuar' }] },
    58: { text: [], choices: [] }
  } };
  const run = { ...newRun(book), phase: 'story', gold: 6, backpackLost: true,
    inventory: ['Espada', 'Prisma', 'Daga de Vashna'],
    desiertoConfiscation: { gold: 48, backpackLost: false, inventory: ['Sommerswerd', 'Daga', '8 Comidas'] } };
  const recovered = advance(book, run, 0);
  assert.equal(recovered.gold, 50);
  assert.deepEqual(desiertoLossOptions(book, recovered).map(({ label }) => label), ['Sommerswerd', 'Daga', 'Espada']);
  assert.strictEqual(advance(book, recovered, 0), recovered);
  const withoutDagger = discardDesiertoItem(book, recovered, 1);
  assert.deepEqual(desiertoLossOptions(book, withoutDagger).map(({ label }) => label), ['8 Comidas · una unidad', 'Prisma']);
  assert.strictEqual(advance(book, withoutDagger, 0), withoutDagger);
  const fits = discardDesiertoItem(book, withoutDagger, 1);
  assert.deepEqual(fits.inventory, ['Sommerswerd', '7 Comidas', 'Espada', 'Prisma', 'Daga de Vashna']);
  assert.equal(advance(book, fits, 0).scene, '58');
  assert.strictEqual(applySceneEntry(book, fits), fits);
});

test('un hallazgo de armas del Desierto permite un intercambio sin repetir el mismo botín', () => {
  const book = { id: 'ls-5', mode: 'manual', start: '131', scenes: {
    131: { text: ['Poción Curativa de Laumspur'], choices: [] }
  } };
  const run = { ...newRun(book), phase: 'story', inventory: ['Sommerswerd', 'Maza enjoyada', 'Daga de Vashna'] };
  const options = availableFinds(book, run).filter(find => find.item === 'Daga');
  assert.deepEqual(options.map(({ trade }) => trade), ['Sommerswerd', 'Maza enjoyada']);
  const changed = collectFind(book, run, options[1].id);
  assert.deepEqual(changed.inventory, ['Sommerswerd', 'Daga de Vashna', 'Daga']);
  assert.equal(availableFinds(book, { ...changed, inventory: ['Sommerswerd'] }).some(find => find.item === 'Daga'), false);
  assert.equal(availableFinds(book, { ...run, collectedFinds: ['desierto:131:daga'] }).some(find => find.item === 'Daga'), false);
});

test('la pérdida alternativa de la cueva ocupa un arma y un objeto especial', () => {
  const book = { id: 'ls-5', mode: 'manual', scenes: { 270: {
    text: ['Pierdes 2 objetos de la mochila.'], choices: [{ to: '241', label: 'Continuar' }]
  }, 241: { text: [] } } };
  const run = applySceneEntry(book, { ...newRun({ ...book, start: '270' }),
    phase: 'story', inventory: ['Espada', 'Llave de Cobre', 'Maza enjoyada'] });
  assert.deepEqual(desiertoLossOptions(book, run).map(({ label }) => label), ['Espada']);
  assert.strictEqual(advance(book, run, 0), run);
  const one = discardDesiertoItem(book, run, 0);
  assert.deepEqual(desiertoLossOptions(book, one).map(({ label }) => label), ['Llave de Cobre', 'Maza enjoyada']);
  assert.strictEqual(applySceneEntry(book, one), one);
  const two = discardDesiertoItem(book, one, 1);
  assert.deepEqual(two.inventory, ['Llave de Cobre']);
  assert.equal(advance(book, two, 0).scene, '241');
});

test('la tirada de Dahir usa los umbrales de resistencia sin mover los límites exactos', () => {
  const scene = { text: ['El rango del Kai de Sabio, suma 3.'], choices: [
    { to: '364', label: 'Continúa' }, { to: '218', label: 'Continúa' }
  ] };
  const book = { id: 'ls-5', mode: 'manual', scenes: { 392: scene } };
  const at = (endurance, disciplines = 0) => ({ scene: '392', endurance, disciplines: Array(disciplines).fill('Disciplinas') });
  const bonus = (...args) => scriptedChance(book, at(...args)).buttons[0];
  assert.deepEqual([14, 15, 25, 26].map(endurance => bonus(endurance).bonus), [-2, 0, 0, 2]);
  assert.equal(bonus(14, 9).bonus, 1);
  assert.equal(bonus(26, 9).bonus, 5);
  assert.match(bonus(14).label, /−2$/u);
});

test('las chimeneas del Desierto aplican una tirada guardada una sola vez', () => {
  const ending = { text: [], choices: [] };
  const book = { id: 'ls-5', mode: 'manual', start: '162', scenes: {
    162: { text: ['Arañas del Vapor: DESTREZA EN EL COMBATE 10 RESISTENCIA 35',
      'Si has perdido el uso de un brazo, no puedes luchar. Elige al azar un número de la Tabla de la Suerte (0 = 10).'],
    choices: [{ to: '114', label: 'Pasar al 114' }] },
    23: { text: ['Si has perdido el uso de un brazo, resta 3.'], choices: [
      { to: '77', label: 'Caer' }, { to: '192', label: 'Trepar con heridas' }, { to: '114', label: 'Continuar' }
    ] },
    77: ending, 114: ending, 192: ending
  } };
  const healthy = { ...newRun(book), phase: 'story', turn: 8, combatSkill: 18, inventory: ['Espada'] };
  assert.equal(tableRule(sceneForRun(book, healthy)), null);
  assert.equal(scriptedChance(book, healthy), null);
  assert.ok(combatEncounter(book, healthy));
  const injured = { ...healthy, desiertoGangrene: 2, tableRoll: 0 };
  const noReroll = () => assert.fail('La tirada ya está guardada');
  assert.equal(combatEncounter(book, injured), null);
  const restored = useDesiertoOede(book, { ...injured, inventory: ['Espada', 'Hierba de Oede'] }, 'arm');
  assert.equal(restored.tableRoll, null);
  assert.ok(combatEncounter(book, restored));
  const alive = resolveScriptedRoll(book, injured, 0, noReroll);
  assert.deepEqual([alive.raw, alive.run.scene, alive.run.endurance, alive.run.last.roll, alive.run.tableRoll], [null, '114', 10, 0, null]);
  const fatal = resolveScriptedRoll(book, { ...injured, endurance: 10 }, 0, noReroll);
  assert.deepEqual([fatal.raw, fatal.run.scene, fatal.run.endurance, fatal.run.last.roll, fatal.run.tableRoll], [null, '162', 0, 0, null]);
  const right = resolveScriptedRoll(book, { ...injured, scene: '23', tableRoll: 8, disciplines: ['Caza'] }, -1, noReroll);
  assert.deepEqual([right.raw, right.run.scene, right.run.last.roll], [null, '114', 7]);
});

test('la patrulla de Helgedad aplica disciplina, equipo y botín al llegar a la armería', () => {
  const makeChoices = (...entries) => entries.map(([to, label = 'Continuar']) => ({ to, label }));
  const book = { id: 'ls-12', mode: 'manual', start: '308', scenes: {
    54: { text: [], choices: makeChoices(['40', 'Si posees un Cubo Negro'], ['320']) },
    130: { text: [], choices: makeChoices(['278', 'Si posees una Llave Negra'], ['29']) },
    156: { text: [], choices: makeChoices(['190', 'Si has completado el Círculo de la Ciencia de Solaris'], ['56']) },
    179: { text: ['Identificas el Cubo Negro como un cristal de poder'], choices: makeChoices(['263']) },
    308: { text: ['Contienen dos objetos: una Llave Negra y un Cubo Negro.'],
      choices: makeChoices(['179', 'Si posees Adivinación'], ['263']) }
  } };
  const run = { ...newRun(book), phase: 'story', scene: '308' };
  assert.deepEqual(sceneForRun(book, run).choices.map(choice => choice.to), ['263']);
  const finds = availableFinds(book, run);
  assert.deepEqual(finds.map(find => find.item), ['Llave Negra', 'Cubo Negro']);
  const equipped = finds.reduce((current, find) => collectFind(book, current, find.id), run);
  assert.deepEqual(equipped.inventory, ['Llave Negra', 'Cubo Negro']);
  for (const [scene, owned, empty] of [['54', '40', '320'], ['130', '278', '29']]) {
    assert.deepEqual(sceneForRun(book, { ...equipped, scene }).choices.map(choice => choice.to), [owned]);
    assert.deepEqual(sceneForRun(book, { ...run, scene }).choices.map(choice => choice.to), [empty]);
  }
  const backpackKey = { ...run, scene: '130', inventory: ['Llave Negra (mochila)'] };
  const door = sceneForRun(book, backpackKey).choices;
  assert.deepEqual(door.map(choice => choice.to), ['278']);
  assert.equal(readerChoices(door, backpackKey, [])[0].available, true);
  const seer = { ...run, disciplines: ['Adivinación'] };
  assert.deepEqual(sceneForRun(book, seer).choices.map(choice => choice.to), ['179']);
  assert.equal(availableFinds(book, seer).length, 0);
  assert.deepEqual(availableFinds(book, advance(book, seer, 0)).map(find => find.item), ['Cubo Negro']);
  const solaris = ['Arte de Cazar', 'Invisibilidad', 'Sentido de Orientación'];
  assert.deepEqual(sceneForRun(book, { ...run, scene: '156', disciplines: solaris }).choices.map(choice => choice.to), ['190']);
  assert.deepEqual(sceneForRun(book, { ...run, scene: '156', disciplines: solaris.slice(0, 2) }).choices.map(choice => choice.to), ['56']);
});

test('Rastreo o Sexto sentido conducen al reconocimiento desde los jardines del palacio', () => {
  const choices = [
    { to: '37', label: 'Si posees la disciplina de Rastreo o Sexto Sentido' },
    { to: '66', label: 'Entrar por las cocinas' },
    { to: '149', label: 'Entrar por la sala de trofeos' }
  ];
  const book = { id: 'ls-5', mode: 'manual', start: '137', scenes: { 137: { text: [], choices } } };
  const run = { ...newRun(book), phase: 'story', scene: '137' };
  assert.deepEqual(sceneForRun(book, run).choices, choices.slice(1));
  for (const discipline of ['Rastreo', 'Sexto sentido']) {
    assert.deepEqual(sceneForRun(book, { ...run, disciplines: [discipline] }).choices.map(choice => choice.to), ['37']);
  }
});

test('las dos entradas del palacio exigen Camuflaje y Caza para pasar inadvertido', () => {
  for (const [scene, alternative] of [['79', '86'], ['126', '19']]) {
    const choices = [
      { to: '170', label: 'Si posees las disciplinas de Camuflaje y Caza' },
      { to: alternative, label: 'Probar la otra entrada' },
      { to: '119', label: 'Atacar' }
    ];
    const book = { id: 'ls-5', mode: 'manual', start: scene, scenes: { [scene]: { text: [], choices } } };
    const run = { ...newRun(book), phase: 'story', scene };
    for (const disciplines of [[], ['Camuflaje'], ['Caza']]) {
      assert.deepEqual(sceneForRun(book, { ...run, disciplines }).choices.map(choice => choice.to), [alternative, '119']);
    }
    const stealth = { ...run, disciplines: ['Camuflaje', 'Caza'] };
    assert.deepEqual(sceneForRun(book, stealth).choices.map(choice => choice.to), ['170']);
  }
});

test('Curación permite reconocer el aceite de los baños antes de elegir cómo usarlo', () => {
  const choices = [
    { to: '6', label: 'Si posees la disciplina de Curación' },
    { to: '41', label: 'Probar el aceite' },
    { to: '103', label: 'Frotar la piel con el aceite' },
    { to: '71', label: 'Ignorar el aceite' }
  ];
  const book = { id: 'ls-5', mode: 'manual', start: '90', scenes: { 90: { text: [], choices } } };
  const run = { ...newRun(book), phase: 'story', scene: '90' };
  assert.deepEqual(sceneForRun(book, run).choices, choices.slice(1));
  const healer = { ...run, disciplines: ['Curación'] };
  assert.deepEqual(sceneForRun(book, healer).choices.map(choice => choice.to), ['6']);
});

test('Sexto sentido y Afinidad animal conducen al reconocimiento de los túneles', () => {
  const checks = [
    ['17', 'Sexto sentido', ['47', '73', '112', '128']],
    ['112', 'Afinidad Animal', ['133', '64', '116']]
  ];
  for (const [scene, discipline, targets] of checks) {
    const choices = targets.map((to, index) =>
      ({ to, label: index ? 'Continuar' : 'Si posees la disciplina de ' + discipline }));
    const book = { id: 'ls-5', mode: 'manual', start: scene, scenes: { [scene]: { text: [], choices } } };
    const run = { ...newRun(book), phase: 'story', scene };
    assert.deepEqual(sceneForRun(book, run).choices.map(choice => choice.to), targets.slice(1));
    assert.deepEqual(sceneForRun(book, { ...run, disciplines: [discipline] }).choices.map(choice => choice.to), targets.slice(0, 1));
  }
});

test('Rastreo en el cruce del Desierto conduce al reconocimiento antes de elegir canal', () => {
  const choices = [
    { to: '173', label: 'Si posees la disciplina de Rastreo' },
    { to: '96', label: 'Tomar el canal izquierdo' },
    { to: '145', label: 'Tomar el canal derecho' },
    { to: '13', label: 'Seguir de frente' }
  ];
  const book = { id: 'ls-5', mode: 'manual', start: '51', scenes: {
    51: { text: [], choices },
    173: { text: [], choices: [choices[2], choices[1], choices[3]] }
  } };
  const run = { ...newRun(book), phase: 'story', scene: '51' };
  assert.deepEqual(sceneForRun(book, run).choices, choices.slice(1));
  const tracker = { ...run, disciplines: ['Rastreo'] };
  assert.deepEqual(sceneForRun(book, tracker).choices.map(choice => choice.to), ['173']);
  const surveyed = advance(book, tracker, 0);
  assert.equal(surveyed.scene, '173');
  assert.deepEqual(sceneForRun(book, surveyed).choices.map(choice => choice.to), ['145', '96', '13']);
});

test('Curación del Desierto restaura heridas de combate al salir de una sección sin lucha', () => {
  const book = { id: 'ls-5', mode: 'manual', start: '1', scenes: {
    1: { text: [], choices: [{ to: '2', label: 'Continuar' }] },
    2: { text: [], choices: [{ to: '331', label: 'Continuar' }] },
    331: { text: [], choices: [] },
    373: { text: [], choices: [{ to: '1', label: 'Continuar' }] }
  } };
  const run = { ...newRun(book), phase: 'story', turn: 7, endurance: 15, initialEndurance: 24,
    disciplines: ['Curación'], combatLoss: 2, combat: { scene: '1', turn: 7, enemy: 0 } };
  const afterFight = advance(book, run, 0);
  assert.deepEqual([afterFight.endurance, afterFight.combatLoss], [15, 2]);
  const byChoice = advance(book, afterFight, 0);
  assert.deepEqual([byChoice.endurance, byChoice.combatLoss], [16, 1]);
  const byPuzzle = answerPuzzle(book, byChoice, { answers: ['373'] }, '373');
  assert.deepEqual([byPuzzle.endurance, byPuzzle.combatLoss], [17, 0]);
  const next = advance(book, byPuzzle, 0);
  assert.deepEqual([next.endurance, next.combatLoss], [17, 0]);
  assert.strictEqual(answerPuzzle(book, byChoice, { answers: ['373'] }, '372'), byChoice);
  assert.equal(advance(book, { ...afterFight, disciplines: [] }, 0).endurance, 15);
});

test('Oede trata el brazo o recupera resistencia después de combatir, con dosis única', () => {
  const book = { id: 'ls-5', mode: 'manual' };
  const run = { scene: '80', turn: 9, inventory: ['Hierba de Oede', 'Escudo'], endurance: 15,
    initialEndurance: 20, combatSkill: 17, desiertoGangrene: 2, desiertoInfectionTurn: 9 };
  assert.deepEqual(desiertoOedeOptions(book, run).map(({ id }) => id), ['arm']);
  assert.strictEqual(useDesiertoOede(book, run, 'endurance'), run);
  const treated = useDesiertoOede(book, run, 'arm');
  assert.equal(desiertoArmPenalty(book, treated), 0);
  assert.equal(treated.desiertoInfectionTurn, 9);
  assert.equal(treated.endurance, 15);
  assert.deepEqual(treated.inventory, ['Escudo']);
  const won = { ...run, bookCombat: { scene: '80', turn: 9, enemyEndurance: 0 } };
  assert.deepEqual(desiertoOedeOptions(book, won).map(({ id }) => id), ['arm', 'endurance']);
  const rested = useDesiertoOede(book, won, 'endurance');
  assert.equal(rested.endurance, 20);
  assert.equal(rested.desiertoGangrene, 2);
  assert.strictEqual(useDesiertoOede(book, rested, 'endurance'), rested);
});

test('el abordaje del Kazonara usa una flecha y aplica los modificadores de la ficha', () => {
  const choices = (...targets) => targets.map(to => ({ to, label: 'Continuar' }));
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    224: { text: [], choices: choices('170', '92', '286') },
    170: { text: ['Maestría en el Manejo de Armas referida al arco, suma 3. Arte de Cazar suma 1.'], choices: choices('23', '265') },
    286: { text: [], choices: choices('314', '142') },
    142: { text: ['Concentración o Adivinación, resta 2. Si tienes un escudo, resta 3.'], choices: choices('184', '51') },
    51: { text: ['Pierdes 2 puntos de RESISTENCIA.'] },
    23: { text: [] }, 92: { text: [] }, 184: { text: [] }, 265: { text: [] }, 314: { text: [] }
  } };
  const run = { scene: '224', turn: 9, gold: 0, endurance: 18, inventory: ['Espada'], disciplines: [] };
  assert.deepEqual(sceneForRun(book, run).choices.map(choice => choice.to), ['92', '286']);
  assert.equal(advance(book, { ...run, scene: '170' }, 0).scene, '92');
  const equipped = { ...run, inventory: ['Arco de Plata de Duadon', 'Carcaj', '2 Flechas'],
    disciplines: ['Maestría en el Manejo de Armas', 'Arte de Cazar'], magnakaiMasteries: ['Arco'] };
  const archer = advance(book, equipped, 0);
  assert.equal(archer.scene, '170');
  assert.equal(scriptedChance(book, archer).buttons[0].bonus, 7);
  const hit = resolveScriptedRoll(book, archer, 7, () => 0).run;
  assert.equal(hit.scene, '265');
  assert.ok(hit.inventory.includes('1 Flecha'));
  const novice = { ...archer, inventory: ['Arco', 'Carcaj', '2 Flechas'], disciplines: [] };
  const miss = resolveScriptedRoll(book, { ...novice, tableRoll: 5 }, 0, () => .99).run;
  assert.equal(miss.scene, '23');
  assert.ok(miss.inventory.includes('1 Flecha'));
  assert.equal(advance(book, { ...equipped, scene: '286' }, 0).scene, '314');
  const stern = advance(book, { ...run, scene: '286' }, 0);
  assert.equal(stern.scene, '142');
  const wounded = resolveScriptedRoll(book, stern, 0, () => .5).run;
  assert.equal(wounded.scene, '51');
  assert.equal(wounded.endurance, 16);
  assert.equal(applySceneEntry(book, wounded), wounded);
  const defended = { ...stern, inventory: ['Escudo'], disciplines: ['Concentración', 'Adivinación'] };
  assert.equal(scriptedChance(book, defended).buttons[0].bonus, -5);
  assert.equal(resolveScriptedRoll(book, defended, -5, () => .9).run.scene, '184');
});

test('en el Kazonara solo una victoria abre los refuerzos y el botín cura cuatro puntos', () => {
  const choices = (...targets) => targets.map(to => ({ to, label: 'Continuar' }));
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    92: { text: ['Pirata del río: DESTREZA EN EL COMBATE 17 RESISTENCIA 23'], choices: choices('286', '77', '215') },
    215: { text: ['Piratas del río: DESTREZA EN EL COMBATE 19 RESISTENCIA 28'], choices: choices('286', '111') },
    254: { text: ['Piratas: DESTREZA EN EL COMBATE 18 RESISTENCIA 27'], choices: choices('77') },
    77: { text: ['Piratas: DESTREZA EN EL COMBATE 20 RESISTENCIA 30'], choices: choices('297') },
    111: { text: ['Poción suficiente para restablecer 4 puntos perdidos de RESISTENCIA.'], choices: choices('77') }
  } };
  const run = { scene: '92', turn: 9, gold: 0, initialEndurance: 25, endurance: 15,
    combatSkill: 20, inventory: ['Espada'], disciplines: [] };
  const duel = combatEncounter(book, run);
  assert.equal(combatStatus(run, duel).canEscape, true);
  const fight = (state, damage, encounter = duel) => resolveBookCombat(state, encounter,
    [Array.from({ length: 13 }, () => [damage, 0])], { random: () => 0 });
  const third = fight(fight(fight(run, 5), 5), 5);
  assert.equal(combatDestination(third, duel), null);
  assert.equal(combatStatus(third, duel).canEscape, true);
  assert.equal(combatDestination(fight(third, 8), duel), '215');
  assert.equal(combatDestination(fight(fight(run, 12), 11), duel), '77');
  const late = { ...run, scene: '215' };
  const battle = combatEncounter(book, late);
  assert.equal(combatStatus(late, battle).canEscape, false);
  assert.equal(combatStatus(fight(fight(late, 2, battle), 2, battle), battle).canEscape, true);
  const ambush = { ...run, scene: '254' };
  assert.equal(combatEncounter(book, ambush).openingPenalty, 2);
  assert.equal(combatEncounter(book, { ...ambush, disciplines: ['Arte de Cazar'] }).openingPenalty, 0);
  assert.equal(combatEncounter(book, { ...run, scene: '77' }).mindBlastImmune, true);
  const loot = { ...run, scene: '111' };
  const drank = collectFind(book, loot, 'kazonara:111:beber');
  assert.equal(drank.endurance, 19);
  assert.equal(collectFind(book, drank, 'kazonara:111:guardar'), drank);
  const stored = collectFind(book, loot, 'kazonara:111:guardar');
  const healed = drinkHealingPotion(book, stored);
  assert.equal(healed.endurance, 19);
  assert.deepEqual(healed.inventory, run.inventory);
});

test('los tres comercios de Luyen aplican precios, plazas, reventa y munición', () => {
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    2: { text: ['Puedes comprar cualquiera de esas pociones.'] },
    98: { text: ['El dueño de la tienda te comprará las armas.'] },
    275: { text: ['Los mapas son objetos de la mochila.'] }
  } };
  const base = { scene: '2', turn: 3, gold: 30, endurance: 12, initialEndurance: 25,
    inventory: ['Poción de Laumspur', '6 Comidas'], disciplines: [] };
  const stock = availableFinds(book, base);
  assert.deepEqual(stock.map(({ gold }) => -gold), [5, 2, 7, 4, 4]);
  const bought = collectFind(book, base, 'luyen:2:0');
  assert.equal(bought.gold, 25);
  assert.equal(bought.inventory.filter(item => item === 'Poción de Laumspur').length, 2);
  assert.equal(collectFind(book, bought, 'luyen:2:0'), bought);
  assert.equal(availableFinds(book, { ...bought, backpackLost: true }).length, 0);
  assert.deepEqual(availableFinds(book, { ...base, gold: 2 }).map(({ item }) => item), ['Poción de Arbusto de la Horca']);
  const rendalim = collectFind(book, base, 'luyen:2:2');
  assert.equal(drinkHealingPotion(book, rendalim, 'Elixir de Rendalim').endurance, 18);
  assert.ok(drinkHealingPotion(book, rendalim, 'Elixir de Rendalim').inventory.includes('Poción de Laumspur'));
  assert.equal(drinkHealingPotion(book, rendalim, 'Poción de Laumspur').endurance, 16);
  const maps = { ...base, scene: '275' };
  assert.deepEqual(availableFinds(book, maps).map(({ gold }) => -gold), [5, 4, 3]);
  const withMap = collectFind(book, maps, 'luyen:275:1');
  assert.equal(backpackSlots(withMap.inventory), 8);
  assert.equal(availableFinds(book, withMap).length, 0);
  const arms = { ...base, scene: '98', inventory: ['Espada', 'Daga', 'Carcaj', '4 Flechas', 'Arco de Plata de Duadon'] };
  const sellDagger = availableFinds(book, arms).find(({ trade }) => trade === 'Daga');
  assert.equal(sellDagger.gold, 1);
  assert.equal(availableFinds(book, arms).some(({ weapon }) => weapon), false);
  assert.equal(availableFinds(book, arms).some(({ trade }) => trade === 'Arco de Plata de Duadon'), false);
  const withoutDagger = collectFind(book, arms, sellDagger.id);
  const sword = availableFinds(book, withoutDagger).find(({ item }) => item === 'Espada');
  assert.equal(collectFind(book, withoutDagger, sword.id).inventory.filter(item => item === 'Espada').length, 2);
  const loaded = collectFind(book, arms, 'luyen:98:comprar-flechas');
  assert.ok(loaded.inventory.includes('6 Flechas'));
  assert.equal(loaded.gold, 29);
  assert.equal(collectFind(book, loaded, 'luyen:98:comprar-flechas'), loaded);
  const sold = collectFind(book, loaded, 'luyen:98:vender-flechas');
  assert.ok(sold.inventory.includes('2 Flechas'));
  assert.equal(sold.gold, 30);
  assert.equal(collectFind(book, sold, 'luyen:98:vender-flechas'), sold);
});

test('la poción de Aléter de Luyen da dos puntos durante un combate', () => {
  const book = { id: 'ls-6', mode: 'manual' };
  const run = { scene: '92', turn: 4, endurance: 20, inventory: ['Poción de Aléter', 'Espada'] };
  const encounter = { enemies: [{ endurance: 23 }] };
  const prepared = prepareCombatAlether(book, run, encounter);
  assert.equal(prepared.aletherTurn, 4);
  assert.equal(prepared.aletherBonus, 2);
  assert.deepEqual(prepared.inventory, ['Espada']);
  assert.equal(prepareCombatAlether(book, prepared, encounter), prepared);
  const withFruit = { ...run, inventory: [...run.inventory, 'Frutos de Aléter'] };
  assert.deepEqual(prepareCombatAlether(book, withFruit, encounter).inventory, run.inventory);
});

test('Rhem ofrece Medicina y conserva el Mapa de Tekaro hasta la alcantarilla', () => {
  const choices = (...targets) => targets.map(to => ({ to, label: 'Continuar' }));
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    280: { text: [], choices: [
      { to: '42', label: 'Si posees la Disciplina del Magnakai de Medicina, ayuda a los heridos' }, ...choices('70')
    ] },
    42: { text: ['Ladrón: DESTREZA EN EL COMBATE 16 RESISTENCIA 21'], choices: choices('70', '86') },
    86: { text: [], choices: choices('109', '70') },
    109: { text: ['Si aún no tienes un Mapa de Tekaro, guarda éste.'], choices: choices('70') },
    70: { text: [] },
    249: { text: [], choices: [...choices('269', '318', '339'), { to: '235', label: 'Si tienes un Mapa de Tekaro,' }] }
  } };
  const run = { scene: '280', turn: 4, gold: 6, endurance: 18, combatSkill: 20, inventory: ['Espada'], disciplines: [] };
  assert.deepEqual(sceneForRun(book, run).choices.map(choice => choice.to), ['70']);
  const medic = { ...run, disciplines: ['Medicina'] };
  assert.deepEqual(sceneForRun(book, medic).choices.map(choice => choice.to), ['42', '70']);
  const thief = advance(book, medic, 0);
  const encounter = combatEncounter(book, thief);
  assert.equal(combatStatus(thief, encounter).enemyEndurance, 21);
  assert.equal(combatStatus(thief, encounter).canEscape, true);
  const wounded = { ...medic, scene: '86' };
  const reward = advance(book, wounded, 0);
  assert.equal(reward.scene, '109');
  assert.deepEqual(reward.inventory, ['Espada', 'Mapa de Tekaro']);
  assert.equal(applySceneEntry(book, reward), reward);
  const withoutPack = advance(book, { ...wounded, backpackLost: true }, 0);
  assert.deepEqual(withoutPack.inventory, ['Espada']);
  assert.deepEqual(availableFinds(book, withoutPack), []);
  const full = advance(book, { ...wounded, inventory: ['Espada', '8 Comidas'] }, 0);
  assert.deepEqual(full.inventory, ['Espada', '8 Comidas']);
  const maps = availableFinds(book, full);
  assert.equal(maps.length, 8);
  const replaced = collectFind(book, full, maps[0].id);
  assert.deepEqual(replaced.inventory, ['Espada', '7 Comidas', 'Mapa de Tekaro']);
  assert.deepEqual(availableFinds(book, replaced), []);
  assert.equal(backpackSlots(replaced.inventory), 8);
  assert.equal(sceneForRun(book, { ...full, scene: '249' }).choices.length, 3);
  assert.equal(sceneForRun(book, { ...replaced, scene: '249' }).choices.at(-1).to, '235');
});

test('la carga, las flechas de los ogrones y el frío del Quarl resuelven su consecuencia', () => {
  const choices = (...targets) => targets.map(to => ({ to, label: 'Continuar' }));
  const cold = ['A menos que poseas la Disciplina del Magnakai de Concentración, pierdes 1 punto de RESISTENCIA por el frío.'];
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    126: { text: ['Los arqueros abren fuego.'], choices: choices('244', '29', '150') },
    163: { text: ['Con Invisibilidad, suma 4 al número.'], choices: choices('197', '229') },
    197: { text: ['Pierdes 2 puntos de RESISTENCIA.'], choices: choices('249') },
    171: { text: cold, choices: choices('249') }, 306: { text: cold, choices: choices('249') },
    244: { text: [] }, 29: { text: [] }, 150: { text: [], choices: choices('306') },
    229: { text: [] }, 249: { text: [] }
  } };
  const run = { scene: '126', turn: 7, gold: 9, endurance: 10, inventory: [], disciplines: [] };
  for (const [die, target] of [[0, '244'], [.3, '244'], [.4, '29'], [.6, '29'], [.7, '150'], [.9, '150']]) {
    assert.equal(resolveScriptedRoll(book, run, 0, () => die).run.scene, target);
  }
  const rowing = { ...run, scene: '163' };
  const hit = resolveScriptedRoll(book, { ...rowing, tableRoll: 3 }, 0, () => .9).run;
  assert.equal(hit.scene, '197');
  assert.equal(hit.endurance, 8);
  assert.equal(applySceneEntry(book, hit), hit);
  assert.equal(resolveScriptedRoll(book, rowing, 0, () => .4).run.scene, '229');
  const hidden = { ...rowing, disciplines: ['Invisibilidad'] };
  assert.equal(scriptedChance(book, hidden).buttons[0].bonus, 4);
  assert.equal(resolveScriptedRoll(book, hidden, 4, () => 0).run.endurance, 10);
  for (const scene of ['171', '306']) {
    const swimmer = { ...run, scene };
    const chilled = applySceneEntry(book, swimmer);
    assert.equal(chilled.endurance, 9);
    assert.equal(applySceneEntry(book, chilled), chilled);
    const focused = { ...swimmer, disciplines: ['Concentración'] };
    assert.equal(applySceneEntry(book, focused), focused);
  }
});

test('las cuerdas de Tekaro reconocen Control Animal y consumen un arma de mano', () => {
  const go = (to, label = 'Continuar') => ({ to, label });
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    318: { text: [], choices: [go('32', 'Si posees Control Animal'), go('349'), go('4')] },
    32: { text: [], choices: [go('4', 'Si quieres apartar las cuerdas con tu arma'), go('64')] },
    4: { text: ['Tacha en tu Carta de Acción el arma que has perdido.'], choices: [go('339'), go('269')] },
    349: { text: [] }, 64: { text: [] }, 269: { text: [] }, 339: { text: [] }
  } };
  const run = { scene: '318', turn: 5, endurance: 16, gold: 3,
    inventory: ['Espada', 'Arco', 'Carcaj', '4 Flechas'], disciplines: [] };
  assert.deepEqual(sceneForRun(book, run).choices.map(choice => choice.to), ['349', '4']);
  const corroded = advance(book, run, 1);
  assert.equal(corroded.scene, '4');
  assert.deepEqual(corroded.inventory, ['Arco', 'Carcaj', '4 Flechas']);
  assert.equal(applySceneEntry(book, corroded), corroded);
  const handler = { ...run, inventory: [...run.inventory, 'Daga'], disciplines: ['Control Animal'] };
  const warning = advance(book, handler, 0);
  assert.equal(warning.scene, '32');
  assert.equal(advance(book, warning, 1).scene, '64');
  const choice = advance(book, warning, 0);
  assert.deepEqual(brokenWeaponOptions(book, choice), ['Espada', 'Daga']);
  assert.equal(advance(book, choice, 1), choice);
  const discarded = discardBrokenWeapon(book, choice, 'Daga');
  assert.deepEqual(discarded.inventory, run.inventory);
  assert.equal(discardBrokenWeapon(book, discarded, 'Espada'), discarded);
  assert.equal(advance(book, discarded, 1).scene, '269');
  const archer = { ...run, inventory: ['Arco', 'Carcaj', '1 Flecha'] };
  assert.deepEqual(sceneForRun(book, archer).choices.map(choice => choice.to), ['349']);
  assert.deepEqual(sceneForRun(book, { ...archer, scene: '32' }).choices.map(choice => choice.to), ['64']);
});

test('en Tekaro el equipo decide la luz y la puerta se abre por disciplina o fatiga', () => {
  const go = (to, label = 'Continuar') => ({ to, label });
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    339: { text: [], choices: [go('80', 'Si tienes una Esfera de fuego de Kalte o una Antorcha y Yesca'), go('90')] },
    259: { text: [], choices: [go('186', 'Si posees Concentración, o Acometida Psíquica'), go('156')] },
    156: { text: ['Puerta de la alcantarilla: DESTREZA EN EL COMBATE 13 RESISTENCIA 35'],
      choices: [go('339'), go('200', 'Si reduces a 0 la resistencia de la puerta,')] },
    80: { text: [] }, 90: { text: [] }, 186: { text: [], choices: [go('200')] }, 200: { text: [] }
  } };
  const run = { scene: '339', turn: 5, endurance: 18, combatSkill: 24, gold: 0, inventory: [], disciplines: [] };
  for (const [inventory, target] of [[[], '90'], [['Yesca'], '90'], [['Antorcha'], '90'],
    [['Antorcha', 'Yesca'], '80'], [['Esfera de Fuego de Kalte'], '80']]) {
    const entered = advance(book, { ...run, inventory }, 0);
    assert.equal(entered.scene, target);
    assert.deepEqual(entered.inventory, inventory);
  }
  const atDoor = { ...run, scene: '259' };
  for (const discipline of ['Concentración', 'Acometida Psíquica']) {
    const byDiscipline = advance(book, { ...atDoor, disciplines: [discipline] }, 0);
    assert.equal(byDiscipline.scene, '186');
    assert.equal(advance(book, byDiscipline, 0).endurance, atDoor.endurance);
  }
  const byForce = advance(book, atDoor, 0);
  const encounter = combatEncounter(book, byForce);
  assert.equal(combatStatus(byForce, encounter).enemyEndurance, 35);
  assert.equal(combatStatus(byForce, encounter).canEscapeFreely, true);
  assert.equal(encounter.psychicImmune, true);
  const table = [Array.from({ length: 13 }, () => [18, 2])];
  const first = resolveBookCombat(byForce, encounter, table, { random: () => 0 });
  assert.equal(first.endurance, 16);
  assert.equal(combatDestination(first, encounter), null);
  const last = resolveBookCombat(first, encounter, table, { random: () => 0 });
  assert.equal(last.endurance, 14);
  assert.equal(combatDestination(last, encounter), '200');
});

test('en la cripta se gasta una flecha y se abandona solo el arco escogido', () => {
  const go = (to, label = 'Continuar') => ({ to, label });
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    334: { text: [], choices: [go('209', 'Si tienes un arco y decides usarlo'), go('344')] },
    209: { text: [], choices: [go('344')] }, 344: { text: [] }
  } };
  const run = { scene: '334', turn: 5, endurance: 23, combatSkill: 23, gold: 0, inventory: ['Daga'], disciplines: [] };
  assert.deepEqual(sceneForRun(book, run).choices.map(choice => choice.to), ['344']);
  const bows = { ...run, inventory: ['Arco', 'Arco de Plata de Duadon', 'Carcaj', '3 Flechas', 'Daga'] };
  const ranged = advance(book, bows, 1);
  assert.equal(ranged.scene, '209');
  assert.deepEqual(ranged.inventory, ['Arco', 'Carcaj', 'Daga', '2 Flechas']);
  assert.deepEqual(advance(book, ranged, 0).inventory, ranged.inventory);
  assert.deepEqual(advance(book, bows, 2).inventory, bows.inventory);
  const twins = { ...run, inventory: ['Arco', 'Arco', 'Carcaj', '3 Flechas'] };
  assert.deepEqual(advance(book, twins, 0).inventory, ['Arco', 'Carcaj', '2 Flechas']);
  const unready = { ...run, inventory: ['Arco', 'Carcaj', '0 Flechas'] };
  assert.equal(advance(book, unready, 0).scene, '344');
});

test('el Dakomyd cede a 25, causa una herida y la tumba consume una sola llave', () => {
  const go = (to, label = 'Continuar') => ({ to, label });
  const book = { id: 'ls-6', mode: 'manual', scenes: {
    344: { text: ['Dakomyd: DESTREZA EN EL COMBATE 25 RESISTENCIA 50'],
      choices: [go('310', 'Si reduces su RESISTENCIA a 25 puntos o menos')] },
    310: { text: ['Pierdes 2 puntos de RESISTENCIA.'], choices: [
      go('323', 'Atacar'), go('293', 'Si prefieres abrir la tumba y apoderarte de la Piedra de la Ciencia')
    ] },
    323: { text: [] }, 293: { text: ['Recuerda borrar la Pequeña Llave de Plata de tu Hoja de Acción.'], choices: [go('350')] },
    350: { text: ['Muerte en el Castillo'] }
  } };
  const run = { scene: '344', turn: 5, endurance: 26, combatSkill: 26, gold: 0,
    inventory: ['Espada', 'Llave de Plata', 'Pequeña Llave de Plata'], disciplines: ['Ataque Psíquico', 'Acometida Psíquica'] };
  const encounter = combatEncounter(book, run);
  assert.equal(encounter.psychicImmune, true);
  assert.equal(combatStatus(run, encounter).enemyEndurance, 50);
  const fight = (state, damage) => resolveBookCombat(state, encounter,
    [Array.from({ length: 13 }, () => [damage, 0])], { random: () => 0, surge: true });
  const aboveThreshold = fight(run, 24);
  assert.equal(aboveThreshold.bookCombat.last.difference, 1);
  assert.equal(combatDestination(aboveThreshold, encounter), null);
  const threshold = fight(aboveThreshold, 1);
  assert.equal(threshold.bookCombat.enemyEndurance, 25);
  assert.equal(combatDestination(threshold, encounter), '310');
  const injured = advance(book, threshold, 0);
  assert.equal(injured.endurance, 24);
  assert.equal(applySceneEntry(book, injured), injured);
  assert.equal(advance(book, injured, 0).scene, '323');
  const opened = advance(book, injured, 1);
  assert.deepEqual(opened.inventory, ['Espada', 'Llave de Plata']);
  assert.equal(applySceneEntry(book, opened), opened);
  assert.equal(advance(book, opened, 0).scene, '350');
  const legacy = applySceneEntry(book, { ...run, scene: '293', inventory: ['Llave de Plata'] });
  assert.deepEqual(legacy.inventory, []);
});
