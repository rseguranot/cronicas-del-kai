import { isJungla, junglaReward } from './jungla-rules.js';
import { calderoDepthLoss, calderoInvitation, isCaldero } from './caldero-rules.js';
import { castilloWeaponChoices } from './castillo-labyrinth.js';
import { isCastillo, soakedPackOptions } from './castillo-rules.js';
import { combatEffects } from './combat-audio.js';
import { applySceneEntry, loseDesiertoCube, sceneForRun } from './scene-rules.js';
import { characterGuide, magnakaiWeapons } from './character-setup.js';
import { tiempoPackLossOptions } from './scene-finds.js';
import { readerChoices } from './reader-choices.js';
import { magnakaiEnduranceAfterPassage } from './magnakai-medicine.js';
import { desiertoHealingAfterPassage } from './desierto-wound.js';
import { isBow, loseBackpackPositions, removeSpecialObject, spendArrow } from './magnakai-inventory.js';
import { consumePackedMeal } from './scene-meals.js';
import { validPortholes } from './scene-portholes.js';
import { validTournamentLoan } from './quarlen-tournament.js';
import { brokenWeaponOptions, collectSceneRewards, desiertoLossOptions, desiertoTollOptions, junglaRemedyOptions, maakenLossOptions, quarlenLossOptions } from './scene-finds.js';

export const categories = ['ambiente', 'musica', 'efectos', 'voces'];
const frequencies = ['entrada', 'partida', 'siempre'];

export function validateBook(book) {
  if (!book || typeof book.id !== 'string' || !/^[a-z0-9][a-z0-9_-]{0,64}$/i.test(book.id) || typeof book.title !== 'string' || !book.title.trim() || !book.scenes || typeof book.scenes !== 'object' || Array.isArray(book.scenes)) {
    throw new Error('El paquete necesita identificador, título y escenas.');
  }
  const scenes = Object.entries(book.scenes);
  if (!scenes.length || scenes.length > 5000 || !Object.hasOwn(book.scenes, book.start)) throw new Error('La escena inicial no existe o el paquete supera el límite de escenas.');
  for (const [id, scene] of scenes) {
    if (!/^[a-zA-Z0-9_-]{1,100}$/.test(id) || !scene || !Array.isArray(scene.text) || !scene.text.every(line => typeof line === 'string')) throw new Error(`Texto inválido en ${id}.`);
    if (scene.choices && !Array.isArray(scene.choices)) throw new Error(`Opciones inválidas en ${id}.`);
    for (const choice of scene.choices ?? []) {
      if (!choice || typeof choice.label !== 'string' || !choice.label.trim()) throw new Error(`Opción sin título en ${id}.`);
      const outcomes = choice.check ? [choice.check.success, choice.check.failure] : [choice];
      if (choice.check && (!Number.isInteger(choice.check.sides) || choice.check.sides < 2 || choice.check.sides > 100 || !Number.isInteger(choice.check.threshold))) throw new Error(`Tirada inválida en ${id}.`);
      for (const outcome of outcomes) {
        if (!outcome || typeof outcome.to !== 'string' || !Object.hasOwn(book.scenes, outcome.to)) throw new Error(`Destino inválido en ${id}.`);
        for (const list of [outcome.take, outcome.drop, choice.requires]) {
          if (list !== undefined && (!Array.isArray(list) || !list.every(item => typeof item === 'string' && item.trim()))) throw new Error(`Inventario inválido en ${id}.`);
        }
        for (const points of [outcome.endurance, outcome.gold]) {
          if (points !== undefined && !Number.isSafeInteger(points)) throw new Error(`Cambio de ficha inválido en ${id}.`);
        }
        if (outcome.combatEffect != null && !Object.hasOwn(combatEffects, outcome.combatEffect)) throw new Error(`Efecto de combate inválido en ${id}.`);
      }
    }
    if (scene.audio && (!Array.isArray(scene.audio) || scene.audio.some(clip => !clip || typeof clip.src !== 'string' || !categories.includes(clip.category) || (clip.frequency && !frequencies.includes(clip.frequency))))) throw new Error(`Audio inválido en ${id}.`);
    if (scene.audio?.some(clip => (clip.delay != null && (!Number.isFinite(clip.delay) || clip.delay < 0 || clip.delay > 5000)) || (clip.strength != null && (!Number.isFinite(clip.strength) || clip.strength < 0 || clip.strength > 1)))) throw new Error(`Mezcla de audio inválida en ${id}.`);
    const dialogue = Array.isArray(scene.dialogue) ? scene.dialogue : scene.dialogue ? [scene.dialogue] : [];
    if (dialogue.some(line => !line || typeof line.text !== 'string' || typeof line.speaker !== 'string')) throw new Error(`Diálogo inválido en ${id}.`);
  }
  return book;
}

export function newRun(book) {
  return { scene: book.start, phase: book.mode === 'manual' ? 'intro' : 'story', turn: 0, inventory: [], endurance: 20, gold: 0, notes: '', last: null, heard: [], dialogueStep: 0 };
}

const nonnegative = value => Number.isSafeInteger(value) && value >= 0;

export function applyCombatRound(run, enemy, received, dealt) {
  if (![enemy, received, dealt].every(nonnegative)) throw new Error('Usa números enteros no negativos para registrar la ronda.');
  return { ...run, endurance: Math.max(0, run.endurance - received),
    combat: { scene: run.scene, turn: run.turn, enemy: Math.max(0, enemy - dealt), received, dealt } };
}

export function validRun(book, run) {
  return Boolean(run && typeof run.scene === 'string' && Object.hasOwn(book.scenes, run.scene) &&
    (run.phase == null || (['intro', 'setup', 'story'].includes(run.phase) && (run.phase === 'story' || (run.scene === book.start && run.turn === 0)))) &&
    [run.turn, run.endurance, run.gold].every(value => Number.isSafeInteger(value) && value >= 0) &&
    (run.initialEndurance == null || nonnegative(run.initialEndurance)) &&
    (run.quarlenLoan == null || (book.id === 'ls-6' && validTournamentLoan(run.quarlenLoan))) &&
    (run.quarlenWonTournament == null || (book.id === 'ls-6' && run.quarlenWonTournament === true)) &&
    (run.kazonaraPaidPassage == null || (book.id === 'ls-6' && typeof run.kazonaraPaidPassage === 'boolean')) &&
    (run.tiempoBaylonVisited == null || (book.id === 'ls-11' && run.tiempoBaylonVisited === true)) &&
    (run.tiempoPackLoss == null || (book.id === 'ls-11' && nonnegative(run.tiempoPackLoss.turn) &&
      run.tiempoPackLoss.turn <= run.turn && typeof run.tiempoPackLoss.specialPending === 'boolean')) &&
    (run.tiempoBogGasTurn == null || (book.id === 'ls-11' && nonnegative(run.tiempoBogGasTurn) && run.tiempoBogGasTurn <= run.turn)) &&
    (run.tiempoBaylonWineTurn == null || (book.id === 'ls-11' && nonnegative(run.tiempoBaylonWineTurn) && run.tiempoBaylonWineTurn <= run.turn)) &&
    (run.tiempoPetardTurn == null || (book.id === 'ls-11' && nonnegative(run.tiempoPetardTurn) && run.tiempoPetardTurn <= run.turn)) &&
    (run.varettaRestTurn == null || (book.id === 'ls-6' && nonnegative(run.varettaRestTurn) && run.varettaRestTurn <= run.turn)) &&
    (run.varettaJoust == null || (book.id === 'ls-6' && nonnegative(run.varettaJoust.turn) && run.varettaJoust.turn <= run.turn &&
      Number.isInteger(run.varettaJoust.round) && run.varettaJoust.round >= 1 && run.varettaJoust.round <= 3)) &&
    (run.varettaWager == null || (book.id === 'ls-6' && nonnegative(run.varettaWager.turn) && run.varettaWager.turn <= run.turn &&
      Number.isSafeInteger(run.varettaWager.amount) && run.varettaWager.amount > 0 && run.varettaWager.amount <= 50)) &&
    (run.abismoInjuryTurn == null || (book.id === 'ls-4' && nonnegative(run.abismoInjuryTurn) && run.abismoInjuryTurn <= run.turn)) &&
    (run.abismoFoughtElix == null || (book.id === 'ls-4' && run.abismoFoughtElix === true)) &&
    (run.abismoRestTurn == null || (book.id === 'ls-4' && nonnegative(run.abismoRestTurn) && run.abismoRestTurn <= run.turn)) &&
    (run.maakenLossTurn == null || (book.id === 'ls-4' && nonnegative(run.maakenLossTurn) && run.maakenLossTurn <= run.turn)) &&
    (run.desiertoReceivedCrystalStar == null || (book.id === 'ls-5' && run.desiertoReceivedCrystalStar === true)) &&
    (run.desiertoGangrene == null || (book.id === 'ls-5' && [1, 2].includes(run.desiertoGangrene))) &&
    (run.desiertoFoughtElix == null || (book.id === 'ls-5' && run.desiertoFoughtElix === true)) &&
    (run.desiertoGearLoss == null || (book.id === 'ls-5' && nonnegative(run.desiertoGearLoss.turn) &&
      run.desiertoGearLoss.turn <= run.turn && Array.isArray(run.desiertoGearLoss.remaining) &&
      run.desiertoGearLoss.remaining.length <= 2 && run.desiertoGearLoss.remaining.every(kind => ['pack', 'weapon', 'special'].includes(kind)))) &&
    (run.torgarFall == null || (book.id === 'ls-10' && nonnegative(run.torgarFall.turn) &&
      run.torgarFall.turn <= run.turn && typeof run.torgarFall.specialPending === 'boolean')) &&
    (run.torgarBrolLossTurn == null || (book.id === 'ls-10' && nonnegative(run.torgarBrolLossTurn) &&
      run.torgarBrolLossTurn <= run.turn)) &&
    (run.torgarStornlands == null || (book.id === 'ls-10' && typeof run.torgarStornlands === 'boolean')) &&
    (run.torgarTalestria == null || (book.id === 'ls-10' && typeof run.torgarTalestria === 'boolean')) &&
    (run.torgarDanarg == null || (book.id === 'ls-10' && typeof run.torgarDanarg === 'boolean')) &&
    (run.desiertoLostSunSword == null || (book.id === 'ls-5' && typeof run.desiertoLostSunSword === 'string' &&
      /^(?:sommerswerd|espada de sommer|espada del sol)$/iu.test(run.desiertoLostSunSword.trim()))) &&
    (run.desiertoBronzeCode == null || (book.id === 'ls-5' && run.desiertoBronzeCode === 67)) &&
    (run.desiertoRecoveryTurn == null || (book.id === 'ls-5' && nonnegative(run.desiertoRecoveryTurn) && run.desiertoRecoveryTurn <= run.turn)) &&
    (run.desiertoConfiscation == null || (book.id === 'ls-5' && nonnegative(run.desiertoConfiscation.gold) &&
      typeof run.desiertoConfiscation.backpackLost === 'boolean' && Array.isArray(run.desiertoConfiscation.inventory) &&
      run.desiertoConfiscation.inventory.every(item => typeof item === 'string'))) &&
    (run.startingItemRoll == null || (book.id === 'ls-1' && nonnegative(run.startingItemRoll) && run.startingItemRoll <= 9)) &&
    (run.adgana == null || ([1, 2].includes(run.adgana.doses) && nonnegative(run.adgana.turn) && run.adgana.turn <= run.turn &&
      (run.adgana.roll == null || (nonnegative(run.adgana.roll) && run.adgana.roll <= 9 && nonnegative(run.adgana.loss) && run.adgana.loss <= 4)))) &&
    (run.adganaKnown == null || typeof run.adganaKnown === 'boolean') &&
    (run.combatLoss == null || nonnegative(run.combatLoss)) &&
    (run.senoresKikas == null || (book.id === 'ls-12' && nonnegative(run.senoresKikas))) &&
    (run.senoresKnowsCagath == null || book.id === 'ls-12' && run.senoresKnowsCagath === true) &&
    (run.senoresPitWager == null || book.id === 'ls-12' && nonnegative(run.senoresPitWager.turn) &&
      run.senoresPitWager.turn <= run.turn && Number.isSafeInteger(run.senoresPitWager.amount) && run.senoresPitWager.amount >= 10) &&
    (run.aletherBonus == null || [2, 4].includes(run.aletherBonus)) &&
    (run.aletherTurn == null || (nonnegative(run.aletherTurn) && run.aletherTurn <= run.turn)) &&
    validPortholes(run.portholes, run.turn) &&
    (run.wheel == null || (typeof run.wheel.tokenUsed === 'boolean' && nonnegative(run.wheel.earnings) && run.wheel.earnings <= 40 &&
      (run.wheel.spins == null || nonnegative(run.wheel.spins)) &&
      nonnegative(run.wheel.last?.turn) && run.wheel.last.turn <= run.turn &&
      [run.wheel.last.number, run.wheel.last.value].every(value => nonnegative(value) && value <= 9) &&
      Number.isSafeInteger(run.wheel.last.delta) && typeof run.wheel.last.useToken === 'boolean' &&
      [0, 5, 8].includes(run.wheel.last.multiplier))) &&
    typeof run.notes === 'string' && Array.isArray(run.inventory) && run.inventory.every(item => typeof item === 'string') &&
    (run.combatSkill == null || (Number.isSafeInteger(run.combatSkill) && run.combatSkill >= 0)) &&
    (run.disciplines == null || (Array.isArray(run.disciplines) && run.disciplines.every(item => typeof item === 'string'))) &&
    (run.weaponMastery == null || (typeof run.weaponMastery === 'string' && run.weaponMastery.trim().length > 0)) &&
    (run.magnakaiMasteries == null || (Array.isArray(run.magnakaiMasteries) && run.magnakaiMasteries.length >= 3 &&
      run.magnakaiMasteries.length <= (['ls-8', 'ls-9', 'ls-11', 'ls-12'].includes(book.id) ? magnakaiWeapons.length : 3) &&
      new Set(run.magnakaiMasteries).size === run.magnakaiMasteries.length && run.magnakaiMasteries.every(weapon => magnakaiWeapons.includes(weapon)))) &&
    (run.calderoSeized == null || (book.id === 'ls-9' && Array.isArray(run.calderoSeized) &&
      run.calderoSeized.every(item => typeof item === 'string'))) &&
    (run.khmarWager == null || (book.id === 'ls-9' &&
      [run.khmarWager.previous, run.khmarWager.reduced, run.khmarWager.lost].every(items =>
        Array.isArray(items) && items.every(item => typeof item === 'string')) &&
      (run.khmarWager.arrows == null || nonnegative(run.khmarWager.arrows)))) &&
    (run.collectedFinds == null || (Array.isArray(run.collectedFinds) && run.collectedFinds.every(id => typeof id === 'string'))) &&
    (run.mealTurn == null || (nonnegative(run.mealTurn) && run.mealTurn <= run.turn)) &&
    (run.sledDepartureTurn == null || (nonnegative(run.sledDepartureTurn) && run.sledDepartureTurn <= run.turn)) &&
    (run.swamp == null || (nonnegative(run.swamp.turn) && run.swamp.turn <= run.turn && [1, 2, 3].includes(run.swamp.step))) &&
    (run.soakedPackTurn == null || (nonnegative(run.soakedPackTurn) && run.soakedPackTurn <= run.turn && [0, 1, 2].includes(run.soakedPackLosses))) &&
    (run.weaponLossTurn == null || (nonnegative(run.weaponLossTurn) && run.weaponLossTurn <= run.turn)) &&
    (run.backpackLost == null || typeof run.backpackLost === 'boolean') &&
    (run.baknarOil == null || typeof run.baknarOil === 'boolean') &&
    (run.castilloConfiscated == null || (Array.isArray(run.castilloConfiscated) && run.castilloConfiscated.every(item => typeof item === 'string'))) &&
    (run.castilloConfiscatedTurn == null || (nonnegative(run.castilloConfiscatedTurn) && run.castilloConfiscatedTurn <= run.turn)) &&
    (run.castilloLabLaumspur == null || typeof run.castilloLabLaumspur === 'boolean') &&
    (run.castilloLoreRestored == null || typeof run.castilloLoreRestored === 'boolean') &&
    (run.castilloLabSword == null || typeof run.castilloLabSword === 'boolean') &&
    (run.calderoExaminedPlate == null || book.id === 'ls-9' && typeof run.calderoExaminedPlate === 'boolean') &&
    (run.calderoEquationNumber == null || book.id === 'ls-9' && run.calderoEquationNumber === 320) &&
    (run.calderoPlateNumber == null || book.id === 'ls-9' && run.calderoPlateNumber === 6) &&
    (run.calderoStolen == null || book.id === 'ls-9' && nonnegative(run.calderoStolen.turn) &&
      nonnegative(run.calderoStolen.index) && Array.isArray(run.calderoStolen.items) &&
      run.calderoStolen.items.every(item => typeof item === 'string')) &&
    (run.calderoMoons == null || book.id === 'ls-9' && nonnegative(run.calderoMoons)) &&
    (run.junglaMoons == null || (nonnegative(run.junglaMoons) && run.junglaMoons < 4)) &&
    (run.junglaBurnLoss == null || (nonnegative(run.junglaBurnLoss) && run.junglaBurnLoss <= 5)) &&
    (run.junglaTempleRemedyTurn == null || (nonnegative(run.junglaTempleRemedyTurn) && run.junglaTempleRemedyTurn <= run.turn)) &&
    (run.junglaInfected == null || typeof run.junglaInfected === 'boolean') &&
    (run.junglaJakoReferral == null || typeof run.junglaJakoReferral === 'boolean') &&
    (run.junglaToll == null || (nonnegative(run.junglaToll.turn) && run.junglaToll.turn <= run.turn &&
      (run.junglaToll.item === null || typeof run.junglaToll.item === 'string'))) &&
    (run.castilloGreenClue == null || typeof run.castilloGreenClue === 'boolean') &&
    (run.castilloSerpentClue == null || typeof run.castilloSerpentClue === 'boolean') &&
    (run.visitedCemetery == null || typeof run.visitedCemetery === 'boolean') &&
    (run.visitedInvasionRoadCabin == null || typeof run.visitedInvasionRoadCabin === 'boolean') &&
    (run.visitedRagadorn == null || typeof run.visitedRagadorn === 'boolean') &&
    (run.knowsPortBaxPassword == null || typeof run.knowsPortBaxPassword === 'boolean') &&
    (run.lightning == null || (nonnegative(run.lightning.turn) && run.lightning.turn <= run.turn &&
      nonnegative(run.lightning.value) && run.lightning.value <= 9)) &&
    (run.combat == null || (Object.hasOwn(book.scenes, run.combat.scene) &&
      [run.combat.enemy, run.combat.received, run.combat.dealt].every(nonnegative) &&
      (run.combat.turn == null || (nonnegative(run.combat.turn) && run.combat.turn <= run.turn)))) &&
    (run.meleeWeapon == null || (Object.hasOwn(book.scenes, run.meleeWeapon.scene) && typeof run.meleeWeapon.item === 'string' &&
      nonnegative(run.meleeWeapon.turn) && run.meleeWeapon.turn <= run.turn)) &&
    (run.archeryBow == null || (Object.hasOwn(book.scenes, run.archeryBow.scene) && typeof run.archeryBow.item === 'string' &&
      nonnegative(run.archeryBow.turn) && run.archeryBow.turn <= run.turn)) &&
    (run.bookCombat == null || (Object.hasOwn(book.scenes, run.bookCombat.scene) &&
      [run.bookCombat.turn, run.bookCombat.current, run.bookCombat.enemyEndurance, run.bookCombat.round,
        run.bookCombat.last?.value, run.bookCombat.last?.received, run.bookCombat.last?.dealt].every(nonnegative) &&
      run.bookCombat.turn <= run.turn && run.bookCombat.current <= 6 && run.bookCombat.last.value <= 9 &&
      (run.bookCombat.last.venomRoll == null || (nonnegative(run.bookCombat.last.venomRoll) && run.bookCombat.last.venomRoll <= 9)) &&
      (run.bookCombat.last.automaticKill == null || run.bookCombat.last.automaticKill === true) &&
      (run.bookCombat.contestEndurance == null || nonnegative(run.bookCombat.contestEndurance)) &&
      (run.bookCombat.openingEndurance == null || nonnegative(run.bookCombat.openingEndurance)) &&
      Number.isSafeInteger(run.bookCombat.last.difference))) &&
    Array.isArray(run.heard) && run.heard.every(item => typeof item === 'string') &&
    (run.tableRoll == null || (Number.isInteger(run.tableRoll) && run.tableRoll >= 0 && run.tableRoll <= 9)) &&
    (run.dialogueStep == null || (Number.isSafeInteger(run.dialogueStep) && run.dialogueStep >= 0)) &&
    (!run.last || (typeof run.last.label === 'string' && (run.last.roll === null || Number.isSafeInteger(run.last.roll)))));
}

export function advance(book, run, index, random = Math.random, { tollPositions = [] } = {}) {
  if (castilloWeaponChoices(book, run).length || brokenWeaponOptions(book, run).length || soakedPackOptions(book, run).length || maakenLossOptions(book, run).length || calderoInvitation(book, run) ||
      quarlenLossOptions(book, run).length || tiempoPackLossOptions(book, run).length || desiertoLossOptions(book, run).length || junglaReward(book, run) || (isJungla(book) && junglaRemedyOptions(book, run).some(option => option.temple))) return run;
  const choices = sceneForRun(book, run)?.choices ?? [];
  const choice = choices[index];
  const decision = readerChoices(choices, run, characterGuide(book).names)[index];
  if (!choice || !decision?.available) return run;
  if (choice.desiertoToll && (tollPositions.length !== 2 || new Set(tollPositions).size !== 2 ||
      !tollPositions.every(position => desiertoTollOptions(run).some(option => option.position === position)))) return run;
  const check = choice.check;
  const roll = check ? Math.floor(random() * check.sides) + (check.zeroBased ? 0 : 1) : null;
  const success = check ? roll >= check.threshold : null;
  const outcome = check ? (success ? check.success : check.failure) : choice;
  const backpackPayment = choice.desiertoToll ? tollPositions :
    outcome.handOverBackpackPosition == null ? [] : [outcome.handOverBackpackPosition];
  const paid = backpackPayment.length ? { ...run, inventory: loseBackpackPositions(run.inventory, backpackPayment) } :
    outcome.handOverWeapon == null ? run :
      { ...run, inventory: run.inventory.filter((_, position) => position !== outcome.handOverWeapon) };
  const specialPayment = outcome.horseSpecialPayment;
  let settled = paid;
  if (specialPayment) {
    const quiver = /^carcaj$/iu;
    const otherObjects = specialPayment.filter(position => !quiver.test(paid.inventory[position].trim())).sort((a, b) => b - a);
    let inventory = otherObjects.reduce(removeSpecialObject, paid.inventory);
    for (let count = otherObjects.length; count < specialPayment.length; count++) {
      inventory = removeSpecialObject(inventory, inventory.findIndex(item => quiver.test(item.trim())));
    }
    settled = { ...paid, inventory };
  }
  const fed = outcome.packedMeal ? consumePackedMeal(book, settled, outcome.packedMeal) : settled;
  const recovered = desiertoHealingAfterPassage(book, fed);
  const departing = loseDesiertoCube(book, recovered);
  const armed = outcome.spendArrow ? spendArrow(departing, book.id === 'ls-6' ? isBow : undefined,
    typeof outcome.spendArrow === 'number' ? outcome.spendArrow : 1) : departing;
  const rewarded = collectSceneRewards(book, calderoDepthLoss(book, armed, outcome.calderoDepthPayment));
  const existing = rewarded.inventory;
  const additions = [...new Set(outcome.take ?? [])];
  const preserveDuplicates = ['ls-4', 'ls-5', 'ls-6', 'ls-10', 'ls-11'].includes(book.id) ||
    isCastillo(book) || isJungla(book) || isCaldero(book) || outcome.handOverBackpackPosition != null || outcome.handOverWeapon != null;
  const drops = outcome.drop ?? [];
  const inventory = preserveDuplicates ? [...existing, ...additions.filter(item => !existing.includes(item))] :
    [...new Set([...existing, ...additions])].filter(item => !drops.includes(item));
  if (preserveDuplicates) for (const item of drops) {
    const index = inventory.indexOf(item);
    if (index >= 0) inventory.splice(index, 1);
  }
  return applySceneEntry(book, {
    ...rewarded, scene: outcome.to, turn: run.turn + 1, inventory,
    endurance: Math.max(0, magnakaiEnduranceAfterPassage(book, recovered) + (outcome.endurance ?? 0)),
    gold: Math.max(0, rewarded.gold + (outcome.gold ?? (!check ? -(decision.payment ?? 0) : 0))),
    ...(outcome.kikas == null ? {} : { senoresKikas: Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, (rewarded.senoresKikas ?? 0) + outcome.kikas)) }),
    tableRoll: null,
    dialogueStep: 0,
    last: { label: choice.label, roll: roll ?? run.tableRoll ?? null, success, from: run.scene, ...(outcome.combatEffect ? { combatEffect: outcome.combatEffect } : {}) }
  });
}

export function cueKey(scene, turn, clip, index) {
  if (clip.loop || clip.frequency === 'siempre') return null;
  return `${scene}:${clip.key ?? index}:${clip.frequency === 'partida' ? 'partida' : turn}`;
}
