import { abismoBackpackSlots, applyTiempoPackLoss, applyTorgarBrolLoss, applyTorgarFall, availableFinds, brokenWeaponOptions, collectFind, collectSceneRewards, desiertoTollOptions, discardBrokenWeapon, hasBackpackItem, isDesiertoEquipmentRecovery, isWeapon, kalteRedPotion, kalteSledSuppliesPending, startDesiertoGearLoss, torgarFallOptions } from './scene-finds.js';
import { wheelOffer } from './scene-wheel.js';
import { castilloLabyrinthRecovery } from './castillo-labyrinth.js';
import { applyCastilloEntry, castilloScene, isCastillo, meleeWeapons } from './castillo-rules.js';
import { applyJunglaEntry, isJungla, junglaOhridoRecovery, junglaScene } from './jungla-rules.js';
import { applyCalderoEntry, calderoRestoresEndurance, calderoScene, isCaldero } from './caldero-rules.js';
import { catalog } from './catalog.js';
import { hasMagnakaiCircle } from './character-setup.js';
import { addMeals, hasMeal, mealCount, mealOptions, packedMealOptions, removeMealUnits } from './scene-meals.js';
import { portholesOffer } from './scene-portholes.js';
import { amoryPass, armorEnduranceBonus, arrowsInQuiver, backpackSlots, baylonSword, bowReady, isZejarArrow, kazonaraTicket, petardCount, scarletSaber, specialObjects, spendPetard } from './magnakai-inventory.js';
import { taunorApproach } from './taunor-shot.js';
import { tournamentChoices, tournamentEntry } from './quarlen-tournament.js';
import { quarlenHorseChoices } from './quarlen-horse.js';
import { denkaChoices } from './denka-rules.js';
import { varettaRiddle, varettaRiddleChoices } from './varetta-wager.js';
import { varettaLodging } from './varetta-lodging.js';
import { varettaStreetChoices } from './varetta-streets.js';
import { varettaJoust } from './varetta-joust.js';
import { rhemChoices, rhemColdInjury } from './rhem-rules.js';
import { openTekaroTomb, tekaroCryptChoices } from './tekaro-crypt.js';
import { tekaroSewerChoices } from './tekaro-sewer.js';
import { cenerChoices, sorenVoyage } from './soren-voyage.js';
import { desiertoArmUnavailable, desiertoOede, isDesiertoSpiderPassage, recoverDesiertoEndurance } from './desierto-wound.js';

const cabin = /descubres una musgosa cabaña\b/iu;
const cabinDirection = /Mientras comes, observas que el camino comienza a torcer hacia el este\.\s*4?$/iu;
const cabinNote = /^\[4\] La formulaci[oó]n del texto de esta secci[oó]n/iu;
export const desiertoTombTincture = /^tintura de hierbas de las tumbas$/iu;
const specialItem = /^(?:mapa de sommerlund|casco|cota de malla|colgante de la estrella de cristal|20 gemas(?: de la cripta)?)$/iu;
const abismoCaptainsSword = /^espada del capit[aá]n(?: d['’]val)?$/iu;
const desiertoFatal = {
  5: /tu fuga y tu vida acaban aqu[ií]/iu,
  18: /tu vida y tu esperanza de salvar a tu pa[ií]s/iu,
  77: /tu vida halla as[ií] un r[aá]pido final/iu,
  230: /tu vida y las esperanzas de sommerlund hallan aqu[ií] un tr[aá]gico final/iu,
  232: /tu vida y la [uú]ltima esperanza de sommerlund hallan as[ií] un tr[aá]gico final/iu,
  257: /tu muerte es instant[aá]nea/iu,
  259: /al desangrarte hasta morir/iu,
  261: /estrellarte contra la dura y reseca superficie salada/iu,
  293: /se ha desangrado y est[aá] muerto/iu,
  304: /tu vida y las esperanzas de sommerlund hallan as[ií] un triste final/iu,
  366: /est[aá]s muerto/iu,
  390: /tu vida y las esperanzas de sommerlund hallan as[ií] un tr[aá]gico final/iu
};
const desiertoArmSymptoms = {
  81: /reconoces los s[ií]ntomas de la gangrena/iu,
  84: /el brazo entero est[aá] entumecido e inservible/iu,
  94: /el brazo entero pende entumecido e in[uú]til/iu
};
const desiertoCube = /^cubo de cristal negro$/iu;
const quarlenTournamentFee = /recauda las dos coronas de oro que cuesta la entrada/iu;
const abismoFatal = {
  42: /tu vida y tu misi[oó]n acaban aqu[ií]/iu,
  85: /tu vida y tu misi[oó]n terminan aqu[ií]/iu,
  177: /tu vida y tu misi[oó]n terminan aqu[ií]/iu,
  329: /acaban tu vida y tu misi[oó]n/iu,
  347: /aqu[ií] terminan tu vida y tu misi[oó]n/iu
};
const holyWater = /^(?:frasco de )?agua santa$/iu;
const piedraFatal = {
  84: /tu b[uú]squeda y tu vida acaban aqu[ií]/iu,
  257: /tu vida y tu b[uú]squeda terminan aqu[ií], sobre el altar/iu,
  242: /tu vida y tu b[uú]squeda acaban aqu[ií]/iu,
  52: /caes de la silla y mueres en el camino de varetta/iu,
  57: /tu b[uú]squeda y tu vida terminan as[ií] ante la puerta de denka/iu,
  128: /los monstruos te vencen y te despedazan/iu,
  129: /tu vida y tu b[uú]squeda acaban aqu[ií]/iu,
  192: /tu b[uú]squeda y tu vida acaban as[ií] en los calabozos/iu,
  311: /tu b[uú]squeda y tu vida terminan aqu[ií]/iu
};

const quarlenInnFees = {
  172: { from: '332', cost: 5, dialogue: { 1: 2, 5: 3 }, match: /pago por adelantado/iu },
  232: { from: '332', cost: 3, dialogue: { 2: 3 }, match: /tres coronas de oro, por adelantado/iu },
  328: { from: '232', cost: 2, dialogue: { 1: 2 }, match: /son 2 coronas de oro/iu }
};

const isFirstVolume = book => book.id === 'ls-1' && book.mode === 'manual';
const isFuego = book => book.id === 'ls-2' && book.mode === 'manual';
const isKalte = book => book.id === 'ls-3' && book.mode === 'manual';
const kalteSleepPotion = /^poci[oó]n (?:verde )?de (?:arbusto de la horca|diente de sue[ñn]o)$/iu;
const kalteRope = /^(?:rollo de )?cuerda$/iu;
const fireOrb = /^esfera de fuego(?: de kalte)?$/iu;
const crystalStar = /^(?:(?:el|la)\s+)?(?:colgante|medall[oó]n) de la estrella de cristal$/iu;
const sunSword = /^(?:sommerswerd|espada de sommer|espada del sol)$/iu;
const senoresCrystal = /^cristal explosivo$/iu;
const senoresBlackCube = /^cubo (?:de cristal )?negro$/iu;
const senoresRelicBlade = /^(?:daga de vashna|(?:espada )?helshezag)$/iu;
const sectionContains = (book, id, pattern) => Boolean(book.scenes[id]?.text.some(text => pattern.test(text)));
const tiempoJetuRemedy = /^(?:(?:(?:\d+|una|dos|tres|cuatro)\s+)?(?:comidas?|raciones?) de |(?:poci[oó]n(?: roja)?|dosis|hierba)(?: de)? )?(?:laumspur|laumwort|oede)(?:\s*\(.*\))?$/iu;
const torgarTalestria = { targets: '45,346', field: 'torgarTalestria', prompt: /visitaste el pa[ií]s de talestria/iu,
  answers: ['Ya visitaste Talestria', 'Nunca estuviste en Talestria'], actions: ['Reconocer a Adamas', 'Presentarte al condestable'] };
const torgarDanarg = { targets: '260,114', field: 'torgarDanarg', prompt: /visitaste el danarg/iu,
  answers: ['Ya visitaste el Danarg', 'Nunca estuviste en el Danarg'], actions: ['Reconocer a Paido', 'Examinar la celda'] };
const torgarDagger = /^daga$/iu;
const torgarVashna = /^daga de vashna$/iu;
const torgarMemories = {
  6: torgarTalestria, 179: torgarTalestria,
  80: torgarDanarg, 142: torgarDanarg, 219: torgarDanarg, 328: torgarDanarg,
  200: { targets: '104,263', field: 'torgarStornlands', prompt: /recorriste las stornlands/iu,
    answers: ['Ya recorriste las Stornlands', 'Nunca estuviste en las Stornlands'], actions: ['Reconocer a Roark', 'Seguir observando'] },
  306: { targets: '65,222', field: 'torgarStornlands', prompt: /recorriste las stornlands/iu,
    answers: ['Ya recorriste las Stornlands', 'Nunca estuviste en las Stornlands'], actions: ['Reconocer el emblema', 'Seguir observando'] }
};

function torgarRecollection(book, sceneId) {
  if (!Object.hasOwn(torgarMemories, sceneId)) return null;
  const memory = torgarMemories[sceneId];
  const choices = book.scenes[sceneId]?.choices;
  return choices?.map(choice => choice.to).join(',') === memory.targets && memory.prompt.test(choices[0].label) ?
    { ...memory, choices } : null;
}
const portBaxPassword = /responder[aá] con la palabra [«“‘]ocaso[»”’]/iu;
const voyageRecovery = /s[oó]lo recuperas la mitad de los puntos perdidos en combate/iu;
const altarDischarge = /unos rayos azules surgen de los pilares negros/iu;

export function receivedCrystalStar(run) {
  return Boolean(run?.desiertoReceivedCrystalStar || run?.collectedFinds?.includes('349:medallon') ||
    run?.inventory?.some(item => crystalStar.test(item.trim())));
}

function maakenLight(inventory) {
  return {
    orb: inventory.some(item => fireOrb.test(item.trim())),
    torch: inventory.some(item => /^(?:yesca|yesquero|caja de yescas)$/iu.test(item.trim())) ?
      inventory.find(item => /^antorcha$/iu.test(item.trim())) : undefined
  };
}

export function kalteDeflectsAltar(book, run) {
  return isKalte(book) && run.scene === '299' && sectionContains(book, '299', altarDischarge) &&
    run.disciplines?.some(name => /^poder mental sobre la materia$/iu.test(name.trim()));
}

export function sceneRestoresEndurance(book, id) {
  if (isCastillo(book)) return castilloLabyrinthRecovery(book, id);
  if (isJungla(book)) return junglaOhridoRecovery(book, id);
  if (isCaldero(book)) return calderoRestoresEndurance(book, id);
  if (isFuego(book)) return (id === '40' && sectionContains(book, id, /repone los puntos de resistencia que has perdido hasta ahora/iu)) ||
    (id === '240' && sectionContains(book, id, voyageRecovery));
  return isFirstVolume(book) && id === '212' &&
    sectionContains(book, id, /restituye los puntos de resistencia que hab[ií]as perdido, hasta recuperar la cantidad original/iu);
}

export function closesFirstVolume(book, id) {
  return isFirstVolume(book) && id === '350' &&
    sectionContains(book, id, /comienza tu aventura en el libro segundo/iu) &&
    sectionContains(book, id, /^fuego sobre el agua$/iu);
}

export function completedVolume(book, id) {
  if (closesFirstVolume(book, id)) return 'ls-2';
  if (isFuego(book) && id === '350' &&
      sectionContains(book, id, /un nuevo reto os espera a ti y a la espada del sol/iu) &&
      sectionContains(book, id, /^las cavernas de kalte$/iu)) return 'ls-3';
  const volume = book.mode === 'manual' && Number(book.id.match(/^ls-(\d+)$/u)?.[1]);
  if (!(volume >= 3 && volume < catalog.length) || id !== (volume === 5 ? '400' : '350')) return null;
  const next = catalog[volume];
  return book.scenes[id]?.text.at(-1)?.replace(/[.]$/u, '').localeCompare(next.title, 'es', { sensitivity: 'base' }) === 0
    ? next.id : null;
}

export function swampPhase(run) {
  return run.scene === '21' && run.swamp && run.swamp.turn === run.turn ? run.swamp.step : 0;
}

const swampNarration = [
  '',
  'El caballo se hunde hasta el vientre. El barro se cierra a tu alrededor.',
  'El caballo desaparece bajo el barro. Ya estás hundido hasta los hombros.',
  'La ciénaga te engulle.'
];

const trials = {
  158: {
    matches: [/entre el 0 y el 5, el rayo no te da/iu, /entre el 6 y el 9, el rayo te alcanza/iu],
    label: 'Intentar esquivar el rayo', threshold: 6, damage: 4,
    outcomes: [
      { id: 'esquiva', text: 'El rayo pasa de largo y se estrella contra la pared.', dodged: true },
      { id: 'impacto', text: 'El rayo te alcanza en la espalda. Pierdes 4 puntos de resistencia.', dodged: false }
    ]
  },
  188: {
    matches: [/entre el 0 y el 6, el kraan te arrebata la mochila/iu, /entre el 7 y el 9, conservas intacta la mochila/iu],
    label: 'Resolver la embestida', threshold: 7, damage: 3,
    outcomes: [
      { id: 'mochila', text: 'La criatura se lleva tu mochila. Pierdes todo tu equipo.', lostEquipment: true },
      { id: 'herida', text: 'Conservas la mochila. La embestida te hiere en los brazos y pierdes 3 puntos de resistencia.' }
    ]
  }
};

export function sceneTrial(book, id) {
  if (!isFirstVolume(book) || !Object.hasOwn(trials, id)) return null;
  const rule = trials[id];
  return rule.matches.every(pattern => sectionContains(book, id, pattern)) ? rule : null;
}

export function trialValue(run) {
  if (run.scene === '158' && run.lightning && run.lightning.turn === run.turn) return run.lightning.value;
  return run.tableRoll ?? null;
}

export function trialOutcome(rule, run) {
  const value = trialValue(run);
  return rule && value != null ? rule.outcomes[Number(value >= rule.threshold)] : null;
}

export function resolveSceneTrial(rule, run, random = Math.random) {
  if (!rule || trialOutcome(rule, run) || run.endurance === 0) return run;
  const value = Math.floor(random() * 10);
  const next = { ...run, tableRoll: value, endurance: Math.max(0, run.endurance - (value < rule.threshold ? 0 : rule.damage)) };
  return trialOutcome(rule, next).lostEquipment ? withoutEquipment(next) : next;
}

const fuegoChanceActions = {
  151: { action: 'Engañar al guardia', results: { 262: 'El guardia cae en el engaño', 110: 'El guardia te corta el paso' } },
  169: { action: 'Viajar en la diligencia', results: { 39: 'La diligencia para en una posada', 249: 'Los viajeros conversan durante el trayecto',
    339: 'Unos jinetes detienen la diligencia' } },
  152: { action: 'Zarpar hacia Sommerlund', results: { 216: 'La flota zarpa con el viento a favor', 49: 'La flota sufre pérdidas',
    193: 'Una tormenta sorprende a la flota' } },
  175: { action: 'Seguir el rastro del barco', results: { 53: 'Kelman decide continuar hacia Port Bax', 209: 'Kelman reúne a la tripulación para cambiar de rumbo' } },
  197: { action: 'Apartarte del mástil', results: { 78: 'Esquivas el mástil antes de que ceda el casco', 141: 'Una viga te golpea y te arroja al mar',
    247: 'El mástil cae sobre ti' } },
  278: { action: 'Hacer señales con la capa', results: { 41: 'Los pescadores te ven', 180: 'El pesquero se aleja hacia mar abierto' } }
};

export function senoresPitWager(book, run) {
  if (book.id !== 'ls-12' || book.mode !== 'manual' || run.scene !== '61') return null;
  const scene = book.scenes[run.scene];
  if (scene?.choices?.map(choice => choice.to).join(',') !== '265,225' ||
      !sectionContains(book, '61', /kikas vas a apostar/iu)) return null;
  const maximum = run.senoresKikas ?? 0;
  const { turn, amount } = run.senoresPitWager ?? {};
  return { maximum, amount: turn === run.turn && Number.isSafeInteger(amount) && amount >= 10 && amount <= maximum ? amount : null };
}

export function sceneForRun(book, run) {
  const scene = book.scenes[run.scene];
  if (isCastillo(book)) return castilloScene(book, run, scene);
  if (isJungla(book)) return junglaScene(book, run, scene);
  if (isCaldero(book)) return calderoScene(run, scene);
  if (book.id === 'ls-12' && book.mode === 'manual') {
    const targets = scene.choices?.map(choice => choice.to).join(',');
    const rank = run.disciplines?.length ?? 0;
    const knows = pattern => run.disciplines?.some(discipline => pattern.test(discipline.trim()));
    if (['95', '141'].includes(run.scene) && targets === '40,320' && /cubo negro/iu.test(scene.choices[0].label)) {
      const hasCube = run.inventory.some(item => senoresBlackCube.test(item.trim()));
      return { ...scene, choices: [hasCube ? { ...scene.choices[0], label: 'Entrar con el Cubo Negro' } :
        { ...scene.choices[1], label: 'Atravesar la armería' }] };
    }
    if (run.scene === '176' && targets === '208,230,238,340' && /zejar-dulaga/iu.test(scene.choices[2].label)) {
      const [sun, relic, arrow, hand] = scene.choices;
      const blade = run.inventory.some(item => senoresRelicBlade.test(item.trim()));
      const specialArrow = run.inventory.find(isZejarArrow);
      const ready = specialArrow && run.inventory.some(item => /^arco\b/iu.test(item.trim())) &&
        run.inventory.some(item => /^carcaj$/iu.test(item.trim()));
      return { ...scene, choices: [
        ...(run.inventory.some(item => sunSword.test(item.trim())) ? [{ ...sun, label: 'Desenvainar la Sommerswerd' }] : []),
        ...(blade ? [{ ...relic, label: 'Atacar con la Daga de Vashna o Helshezag' }] : []),
        ...(ready ? [{ ...arrow, label: 'Disparar la Flecha Zejar-dulaga', drop: [specialArrow] }] : []),
        { ...hand, label: 'Empuñar un arma de mano' }
      ] };
    }
    if (run.scene === '306' && targets === '214,88,3' && /sommerswerd/iu.test(scene.choices[0].label)) {
      const [sun, relic, hand] = scene.choices;
      if (run.inventory.some(item => sunSword.test(item.trim()))) {
        return { ...scene, choices: [{ ...sun, label: 'Desenvainar la Sommerswerd' }] };
      }
      return { ...scene, choices: [run.inventory.some(item => senoresRelicBlade.test(item.trim())) ?
        { ...relic, label: 'Empuñar la Daga de Vashna o Helshezag' } :
        { ...hand, label: 'Hacer frente a Gnaag' }] };
    }
    const armeriaItem = {
      '54:40,320': /posees un cubo negro/iu,
      '130:278,29': /posees una llave negra/iu
    }[`${run.scene}:${targets}`];
    if (armeriaItem && armeriaItem.test(scene.choices[0].label)) {
      const item = run.scene === '54' ? /^cubo negro$/iu : /^llave negra(?: \(mochila\))?$/iu;
      const hasItem = run.inventory.some(name => item.test(name.trim()));
      const choice = scene.choices[hasItem ? 0 : 1];
      const label = run.scene === '130' ? (hasItem ? 'Abrir con la Llave Negra' : 'Acercarte a los guardias') : choice.label;
      return { ...scene, choices: [{ ...choice, label }] };
    }
    if (run.scene === '156' && targets === '190,56' && /c[ií]rculo de la ciencia de solaris/iu.test(scene.choices[0].label)) {
      const solaris = hasMagnakaiCircle(run.disciplines, 'solaris');
      return { ...scene, choices: [scene.choices[solaris ? 0 : 1]] };
    }
    if (run.scene === '308' && targets === '179,263' && /adivinaci[oó]n/iu.test(scene.choices[0].label)) {
      const identifies = knows(/^adivinaci[oó]n$/iu);
      return { ...scene, choices: [scene.choices[identifies ? 0 : 1]] };
    }
    if ((['25', '56'].includes(run.scene) && targets === '208,15' ||
         ['190', '193'].includes(run.scene) && targets === '208,289') &&
        /sommerswerd/iu.test(scene.choices[0].label)) {
      const [sun, hand] = scene.choices;
      return { ...scene, choices: [
        ...(run.inventory.some(item => sunSword.test(item.trim())) ? [{ ...sun, label: 'Desenvainar la Sommerswerd' }] : []),
        { ...hand, label: 'Combatir sin la Sommerswerd' }
      ] };
    }
    if (run.scene === '48' && targets === '324,156' && /tienes un arco/iu.test(scene.choices[0].label)) {
      const [bow, hand] = scene.choices;
      return { ...scene, choices: [
        ...(bowReady(run) ? [{ ...bow, label: 'Preparar el arco' }] : []),
        { ...hand, label: 'Acercarte con un arma de mano' }
      ] };
    }
    if (run.scene === '324' && targets === '25,193,287' && !bowReady(run) && run.tableRoll == null &&
        book.scenes['156'] && sectionContains(book, '324', /bonificaciones que tengas por el uso de un arco/iu)) {
      return { ...scene, skipTableRoll: true, choices: [{ to: '156', label: 'Acercarte sin disparar' }] };
    }
    const helgedadCheck = {
      29: { targets: '141,291', discipline: /^pantalla ps[ií]quica$/iu, rank: 3, text: /pantalla ps[ií]quica.*v[aá]stago/iu,
        labels: ['Sortear la sonda con Pantalla Psíquica', 'Enfrentarte a los guardias'] },
      50: { targets: '203,102', discipline: /^adivinaci[oó]n$/iu, rank: 0, text: /adivinaci[oó]n/iu,
        labels: ['Examinar la aparición con Adivinación', 'Enfrentarte a la criatura'] },
      120: { targets: '13,38', discipline: /^medicina$/iu, rank: 7, text: /medicina.*mentor/iu,
        labels: ['Resistir el veneno con Medicina', 'Sucumbir al veneno'] },
      121: { targets: '220,331', discipline: /^concentraci[oó]n$/iu, rank: 9, text: /concentraci[oó]n.*archimaestro/iu,
        labels: ['Protegerte con Concentración', 'Intentar seguir sin el amuleto'] },
      168: { targets: '329,258', discipline: /^pantalla ps[ií]quica$/iu, rank: 3, text: /pantalla ps[ií]quica.*v[aá]stago/iu,
        labels: ['Desviar el ataque con Pantalla Psíquica', 'Resistir la oleada psíquica'] },
      233: { targets: '136,73', discipline: /^medicina$/iu, rank: 7, text: /medicina.*mentor/iu,
        labels: ['Neutralizar el veneno con Medicina', 'Resistir al veneno'] },
      80: { targets: '33,249', discipline: /^arte de cazar$/iu, rank: 9, text: /arte de cazar.*archimaestro/iu,
        labels: ['Observar con Arte de Cazar', 'Seguir por la cámara'] },
      197: { targets: '124,283', discipline: /^adivinaci[oó]n$/iu, rank: 9, text: /adivinaci[oó]n.*archimaestro/iu,
        labels: ['Examinar la plaza con Adivinación', 'Acercarte a la plaza'] },
      316: { targets: '124,283', discipline: /^adivinaci[oó]n$/iu, rank: 9, text: /adivinaci[oó]n.*archimaestro/iu,
        labels: ['Examinar las torres con Adivinación', 'Salir a la plaza'] },
      249: { targets: '83,67', discipline: /^sentido de orientaci[oó]n$/iu, rank: 5, text: /sentido de orientaci[oó]n.*tutor/iu,
        labels: ['Reconocer el cruce con Sentido de Orientación', 'Subir por la escalera'] }
    }[run.scene];
    if (helgedadCheck && helgedadCheck.targets === targets && helgedadCheck.text.test(scene.choices[0].label)) {
      const index = rank >= helgedadCheck.rank && knows(helgedadCheck.discipline) ? 0 : 1;
      return { ...scene, choices: [{ ...scene.choices[index], label: helgedadCheck.labels[index] }] };
    }
    if (run.scene === '260' && targets === '298,85,144' && /adivinaci[oó]n.*mentor/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: rank >= 7 && knows(/^adivinaci[oó]n$/iu) ?
        [{ ...scene.choices[0], label: 'Examinar la presencia con Adivinación' }] : [
          { ...scene.choices[1], label: 'Abrir la puerta' }, { ...scene.choices[2], label: 'Ignorar los golpes' }
        ] };
    }
    if (['144', '338'].includes(run.scene) && targets === '273,98' && /control animal.*mentor/iu.test(scene.choices[0].label)) {
      if (mealOptions(book, run).length) return { ...scene, choices: [] };
      return { ...scene, choices: rank >= 7 && knows(/^control animal$/iu) ?
        [{ ...scene.choices[0], label: 'Examinar el camarote con Control Animal' }] :
        [{ ...scene.choices[1], label: 'Acercarte a la puerta' }] };
    }
    if (run.scene === '184' && targets === '61,254' && /algunas kikas/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [
        ...((run.senoresKikas ?? 0) >= 10 ? [{ ...scene.choices[0], label: 'Apostar Kikas' }] : []),
        { ...scene.choices[1], label: 'Presenciar la contienda' }
      ] };
    }
    const pitWager = senoresPitWager(book, run);
    if (pitWager) {
      const skip = { to: '254', label: 'Presenciar la contienda sin apostar' };
      if (!pitWager.amount) return { ...scene, choices: [skip] };
      return { ...scene, wagerAmount: pitWager.amount, wagerCurrency: 'Kikas', choices: [
        { to: '265', label: 'Apostar por el reptiliano', kikas: pitWager.amount },
        { to: '225', label: 'Apostar por el humanoide', kikas: -pitWager.amount }
      ] };
    }
    if (run.scene === '10' && targets === '127,301' && /arte de cazar.*principal/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: rank >= 6 && knows(/^arte de cazar$/iu) ?
        [{ ...scene.choices[0], label: 'Inspeccionar la ciudad con Arte de Cazar' }] :
        [{ ...scene.choices[1], label: 'Buscar un lugar donde aterrizar' }] };
    }
    if (['162', '221'].includes(run.scene) && targets === (run.scene === '162' ? '43,27' : '108,281') &&
        /si tienes algunas kikas/iu.test(scene.choices[0].label)) {
      const [offer, order] = scene.choices;
      return { ...scene, choices: [
        ...(run.senoresKikas > 0 ? [{ ...offer, label: 'Ofrecer Kikas' }] : []),
        { ...order, label: 'Ordenarle que te lleve ante el capataz' }
      ] };
    }
    if (run.scene === '240' && targets === '310,92,178' && /si tienes un arco/iu.test(scene.choices[0].label)) {
      const [shot, ...alternatives] = scene.choices;
      return { ...scene, choices: bowReady(run) ?
        [{ ...shot, label: 'Disparar al centinela', spendArrow: true }, ...alternatives] : alternatives };
    }
    if (run.scene === '166' && targets === '282,229' && !run.inventory.some(item => senoresCrystal.test(item.trim())) &&
        specialObjects(run.inventory).reduce((count, item) => count + item.count, 0) >= 12 &&
        sectionContains(book, '166', /anota el cristal explosivo.*objeto especial/iu)) {
      return { ...scene, choices: [] };
    }
    if (run.scene === '76' && targets === '69,210' && /usar el cristal explosivo/iu.test(scene.choices[0].label)) {
      const hasCrystal = run.inventory.some(item => senoresCrystal.test(item.trim())) ||
        (!run.collectedFinds?.includes('senores:166:cristal') && !run.backpackLost);
      const work = { to: '210', label: 'Examinar el panel de control' };
      return { ...scene, choices: hasCrystal ? [{ to: '69', label: 'Usar el Cristal Explosivo' }, work] : [work] };
    }
    if (run.scene === '210' && targets === '31,345,223' && /adivinaci[oó]n.*rango de principal/iu.test(scene.choices[0].label)) {
      const warned = rank >= 6 && knows(/^adivinaci[oó]n$/iu);
      return { ...scene, choices: warned ? [{ to: '31', label: 'Examinar el peligro con Adivinación' }] :
        [{ to: '345', label: 'Invertir el tubo' }, { to: '223', label: 'Abandonar el dique' }] };
    }
    if (run.scene === '216' && targets === '21,267' && /pantalla ps[ií]quica/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [knows(/^pantalla ps[ií]quica$/iu) ?
        { to: '21', label: 'Proteger tu mente con Pantalla Psíquica' } : { to: '267', label: 'Resistir el ataque mental' }] };
    }
    if (run.scene === '286' && targets === '57,171,109' && /sommerswerd/iu.test(scene.choices[0].label) &&
        /daga de vashna/iu.test(scene.choices[1].label)) {
      return { ...scene, choices: [
        ...(run.inventory.some(item => sunSword.test(item.trim())) ? [{ to: '57', label: 'Desenvainar la Sommerswerd' }] : []),
        ...(run.inventory.some(item => /^daga de vashna$/iu.test(item.trim())) ? [{ to: '171', label: 'Empuñar la Daga de Vashna' }] : []),
        { to: '109', label: 'Defenderte sin recurrir a esos objetos especiales' }
      ] };
    }
    if (run.scene === '18' && targets === '264,2' && /tienes un arco y deseas usarlo/iu.test(scene.choices[0].label)) {
      const defend = { to: '2', label: 'Defenderte cuerpo a cuerpo' };
      return { ...scene, choices: bowReady(run) ?
        [{ to: '264', label: 'Disparar una flecha', spendArrow: true }, defend] : [defend] };
    }
    if (run.scene === '22' && targets === '247,96,349' && /posees la sommerswerd/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: run.inventory.some(item => sunSword.test(item.trim())) ?
        [{ ...scene.choices[0], label: 'Intentar desenvainar la Sommerswerd' }, ...scene.choices.slice(1)] : scene.choices.slice(1) };
    }
    if (run.scene === '252' && targets === '30,132' && /disciplina del magnakai de arte de cazar/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [knows(/^arte de cazar$/iu) ?
        { to: '30', label: 'Descender por el acantilado con Arte de Cazar' } : { to: '132', label: 'Intentar el descenso' }] };
    }
    if (run.scene === '117' && targets === '34,143,86' && /arte de cazar.*rango de archimaestro/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: rank >= 9 && knows(/^arte de cazar$/iu) ?
        [{ to: '34', label: 'Reconocer la senda con Arte de Cazar' }] :
        [{ to: '143', label: 'Investigar la abertura' }, { to: '86', label: 'Volver al fortín y escalar el muro' }] };
    }
    if (run.scene === '143' && targets === '93,303' && /disciplina del magnakai de medicina/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [knows(/^medicina$/iu) ?
        { to: '93', label: 'Examinar las paredes con Medicina' } : { to: '303', label: 'Seguir por el túnel' }] };
    }
    if (run.scene === '165' && targets === '323,191' && /adivinaci[oó]n.*rango de mentor/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [rank >= 7 && knows(/^adivinaci[oó]n$/iu) ?
        { to: '323', label: 'Examinar las ruinas con Adivinación' } : { to: '191', label: 'Continuar por el camino' }] };
    }
    if (run.scene === '191' && targets === '251,37' && /arte de cazar.*rango de principal/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [rank >= 6 && knows(/^arte de cazar$/iu) ?
        { to: '251', label: 'Observar el sendero con Arte de Cazar' } : { to: '37', label: 'Averiguar qué se acerca' }] };
    }
    if (run.scene === '303' && targets === '315,44,206' && /solaris y del esp[ií]ritu/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: hasMagnakaiCircle(run.disciplines, 'solaris') && hasMagnakaiCircle(run.disciplines, 'espiritu') ?
        [{ to: '315', label: 'Concentrarte en lo que hay bajo la grieta' }] :
        [{ to: '44', label: 'Acercarte a la grieta' }, { to: '206', label: 'Salir de la caverna' }] };
    }
    if (run.scene === '315' && targets === '103,226,206' && /tienes un arco/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [
        ...(bowReady(run) ? [{ to: '103', label: 'Apuntar el arco hacia la grieta' }] : []),
        ...(meleeWeapons(run, {}).length ? [{ to: '226', label: 'Preparar un arma de mano' }] : []),
        { to: '206', label: 'Salir de la caverna' }
      ] };
    }
    if (run.scene === '103' && targets === '276,185' && /quieres disparar/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: bowReady(run) ? [
        { to: '276', label: 'Disparar ahora', spendArrow: true },
        { to: '185', label: 'Esperar y disparar cuando se mueva', spendArrow: true }
      ] : [{ to: '206', label: 'Salir de la caverna' }] };
    }
    if (run.scene === '118' && targets === '231,45' && /tienes un arco/iu.test(scene.choices[0].label)) {
      const defend = { to: '45', label: 'Enfrentarte a la escolta cuerpo a cuerpo' };
      return { ...scene, choices: bowReady(run) ?
        [{ to: '231', label: 'Disparar al primero de la escolta', spendArrow: true }, defend] : [defend] };
    }
    if (run.scene === '146' && targets === '99,64' && /tienes un arco/iu.test(scene.choices[0].label)) {
      const leap = { to: '64', label: 'Saltar sobre el jinete' };
      return { ...scene, choices: bowReady(run) ? [{ to: '99', label: 'Preparar el arco' }, leap] : [leap] };
    }
    if (run.scene === '99' && targets === '336,212' && !bowReady(run) && run.tableRoll == null &&
        sectionContains(book, '99', /bonificaci[oó]n que tengas por el uso de un arco/iu)) {
      return { ...scene, skipTableRoll: true, choices: [{ to: '64', label: 'Saltar sobre el jinete' }] };
    }
    if (run.scene === '200' && targets === '17,167,314' && /acometida ps[ií]quica.*rango de principal/iu.test(scene.choices[0].label)) {
      const passes = [
        ...(rank >= 6 && knows(/^acometida ps[ií]quica$/iu) ? [{ to: '17', label: 'Usar Acometida Psíquica' }] : []),
        ...(rank >= 8 && knows(/^invisibilidad$/iu) ? [{ to: '167', label: 'Disimular tus rasgos con Invisibilidad' }] : [])
      ];
      return { ...scene, choices: passes.length ? passes : [{ to: '314', label: 'Responder al guardia' }] };
    }
    if (run.scene === '314' && targets === '202,126,269' && /posees algunas kikas/iu.test(scene.choices[0].label)) {
      const offers = [
        ...(run.senoresKikas > 0 ? [{ to: '202', label: 'Ofrecer las Kikas' }] : []),
        ...(run.gold > 0 ? [{ to: '126', label: 'Ofrecer coronas de oro' }] : []),
        ...(run.inventory.some(item => /^medalla$/iu.test(item.trim())) ? [{ to: '269', label: 'Entregar la Medalla' }] : [])
      ];
      return { ...scene, choices: offers.length ? offers : [{ to: '126', label: 'Entregarte a los guardias' }] };
    }
    if (run.scene === '125' && targets === '296,327' && /arte de cazar.*rango de principal/iu.test(scene.choices[0].label)) {
      const spotPatrol = rank >= 6 && knows(/^arte de cazar$/iu);
      return { ...scene, choices: [spotPatrol ? { to: '296', label: 'Examinar la costa con Arte de Cazar' } :
        { to: '327', label: 'Acercarte a los acantilados' }] };
    }
    if (run.scene === '327' && targets === '207,49,337' && /control animal.*rango de primado/iu.test(scene.choices[0].label)) {
      if (rank >= 4 && knows(/^control animal$/iu)) {
        return { ...scene, choices: [{ to: '207', label: 'Alejar a las aves con Control Animal' }] };
      }
      const defend = { to: '337', label: 'Defenderte cuerpo a cuerpo' };
      return { ...scene, choices: bowReady(run) ?
        [{ to: '49', label: 'Disparar una flecha', spendArrow: true }, defend] : [defend] };
    }
    if (run.scene === '49' && targets === '107,268' && /tienes al menos una flecha/iu.test(scene.choices[0].label)) {
      const defend = { to: '268', label: 'Defenderte cuerpo a cuerpo' };
      return { ...scene, choices: bowReady(run) ?
        [{ to: '107', label: 'Preparar una segunda flecha' }, defend] : [defend] };
    }
    if (run.scene === '107' && targets === '245,211' && !bowReady(run) && run.tableRoll == null && book.scenes['268'] &&
        sectionContains(book, '107', /bonificaciones pertinentes por tu habilidad con el arco/iu)) {
      return { ...scene, skipTableRoll: true, choices: [{ to: '268', label: 'Defenderte cuerpo a cuerpo' }] };
    }
    if (run.scene === '14' && targets === '215,111' && /invisibilidad.*rango de tutor/iu.test(scene.choices[0].label)) {
      const invisible = rank >= 5 && knows(/^invisibilidad$/iu);
      return { ...scene, choices: [invisible ? { to: '215', label: 'Ocultarte con Invisibilidad' } :
        { to: '111', label: 'Buscar dónde esconderte' }] };
    }
    if (['157', '174'].includes(run.scene) && targets === '234,307' &&
        /control animal y de adivinaci[oó]n/iu.test(scene.choices[0].label)) {
      const wary = knows(/^control animal$/iu) && knows(/^adivinaci[oó]n$/iu);
      return { ...scene, choices: [wary ? { to: '234', label: 'Examinar la cueva con cautela' } :
        { to: '307', label: 'Resguardarte en la cueva' }] };
    }
    if ((run.scene === '60' && targets === '270,192,344' || run.scene === '309' && targets === '77,128,213') && !bowReady(run)) {
      return { ...scene, choices: scene.choices.slice(1) };
    }
    if (run.scene === '77' && targets === '163,5') {
      if (!bowReady(run)) return { ...scene, choices: [{ to: '213', label: 'Empuñar un arma de mano' }] };
      const brokenBow = run.inventory.find(item => /^arco$/iu.test(item.trim())) ??
        run.inventory.find(item => /^arco de plata de duadon$/iu.test(item.trim()));
      return { ...scene, choices: [scene.choices[0], { ...scene.choices[1], spendArrow: true, drop: [brokenBow] }] };
    }
    if (run.scene === '163' && targets === '119,213') {
      return { ...scene, choices: bowReady(run) ? [{ ...scene.choices[0], spendArrow: true }, scene.choices[1]] : scene.choices.slice(1) };
    }
    if (run.scene === '113' && targets === '131,239') {
      const melee = { ...scene.choices[1], label: 'Atacar cuerpo a cuerpo' };
      return { ...scene, choices: bowReady(run) ?
        [{ ...scene.choices[0], label: 'Disparar al capitán', spendArrow: true }, melee] : [melee] };
    }
    if (run.scene === '131' && targets === '259,292') {
      return { ...scene, choices: bowReady(run) && arrowsInQuiver(run.inventory) >= 2 ?
        [{ ...scene.choices[0], label: 'Disparar dos flechas', spendArrow: 2 }, scene.choices[1]] : scene.choices.slice(1) };
    }
    if (run.scene === '266' && targets === '302,169,68') {
      return { ...scene, choices: petardCount(run.inventory) ?
        [{ ...scene.choices[0], label: 'Usar un Petardo' }, ...scene.choices.slice(1)] : scene.choices.slice(1) };
    }
    if (run.scene === '12' && targets === '82,236,135' ||
        ['135', '186'].includes(run.scene) && targets === '313,105') {
      if (!bowReady(run)) return { ...scene, skipTableRoll: true, choices: [{ to: '344', label: 'Escoger un arma de mano' }] };
      if (run.scene === '12') return { ...scene, choices: scene.choices.map(choice =>
        choice.to === '135' ? choice : { ...choice, spendArrow: true }) };
    }
  }
  if (book.id === 'ls-11' && book.mode === 'manual' && ['78', '170'].includes(run.scene)) {
    const banquet = scene.choices?.find(choice => choice.to === '119' && /comer algunos de los alimentos/iu.test(choice.label));
    const packed = scene.choices?.find(choice => choice.to === '231' && /consumir una comida de tu mochila/iu.test(choice.label));
    if (banquet && packed) {
      const medicine = scene.choices.find(choice => choice.to === '78' && /medicina/iu.test(choice.label));
      if (medicine && run.disciplines?.some(discipline => /^medicina$/iu.test(discipline.trim()))) {
        return { ...scene, choices: [{ ...medicine, label: 'Examinar la comida con Medicina' }] };
      }
      const alternatives = packedMealOptions(run).map(({ id, label }) => ({ to: '231', label, packedMeal: id }));
      if (/decides quedarte sin comer/iu.test(packed.label)) {
        alternatives.push({ to: '231', label: 'Seguir sin comer · −3 resistencia', endurance: -3 });
      }
      return { ...scene, choices: [{ ...banquet, label: 'Comer los alimentos de la mesa' }, ...alternatives] };
    }
  }
  if (book.id === 'ls-11' && book.mode === 'manual' && run.scene === '184' &&
      scene.choices?.map(choice => choice.to).join(',') === '72,225' &&
      /si tienes un arco y deseas emplearlo/iu.test(scene.choices[0].label)) {
    const melee = { to: '225', label: 'Combatir cuerpo a cuerpo' };
    return { ...scene, choices: bowReady(run) ?
      [{ to: '72', label: 'Disparar una flecha', spendArrow: true }, melee] : [melee] };
  }
  if (book.id === 'ls-11' && book.mode === 'manual' && run.scene === '268' &&
      scene.choices?.map(choice => choice.to).join(',') === '174,102' &&
      /pantalla ps[ií]quica/iu.test(scene.choices[0].label)) {
    const shielded = run.disciplines?.some(discipline => /^pantalla ps[ií]quica$/iu.test(discipline.trim()));
    return { ...scene, choices: [shielded ?
      { to: '174', label: 'Protegerte con Pantalla Psíquica' } : { to: '102', label: 'Resistir la intrusión psíquica' }] };
  }
  if (book.id === 'ls-11' && book.mode === 'manual' && run.scene === '228' &&
      scene.choices?.map(choice => choice.to).join(',') === '64,148' &&
      /arte de cazar.*rango del magnakai de principal/iu.test(scene.choices[0].label)) {
    const canScout = (run.disciplines?.length ?? 0) >= 6 &&
      run.disciplines.some(discipline => /^arte de cazar$/iu.test(discipline.trim()));
    return { ...scene, choices: [canScout ? { to: '64', label: 'Explorar el horizonte con Arte de Cazar' } :
      { to: '148', label: 'Seguir el arroyo' }] };
  }
  if (book.id === 'ls-11' && book.mode === 'manual') {
    const targets = scene.choices?.map(choice => choice.to).join(',');
    const rank = run.disciplines?.length ?? 0;
    const knows = pattern => run.disciplines?.some(discipline => pattern.test(discipline.trim()));
    if (run.scene === '285' && targets === '36,163' && /medicina/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [knows(/^medicina$/iu) ?
        { to: '36', label: 'Identificar el liquen con Medicina' } : { to: '163', label: 'Examinar el liquen' }] };
    }
    if (run.scene === '247' && targets === '59,192' && /sentido de orientaci[oó]n.*tutor/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [rank >= 5 && knows(/^sentido de orientaci[oó]n$/iu) ?
        { to: '59', label: 'Orientarte desde el árbol caído' } : { to: '192', label: 'Seguir a Odel' }] };
    }
    if (run.scene === '234' && targets === '277,11' && /laumspur.*laumwort.*oede/iu.test(scene.choices[0].label)) {
      const remedy = run.inventory.find(item => tiempoJetuRemedy.test(item.trim()));
      return { ...scene, choices: [remedy ?
        { to: '277', label: 'Pedir a Odel que te dé el remedio' } : { to: '11', label: 'Afrontar los efectos del veneno' }] };
    }
    if (run.scene === '144' && targets === '173' && sectionContains(book, '144', tiempoBaylonSwordReturn)) {
      return { ...scene, choices: [{ ...scene.choices[0], drop: run.inventory.filter(item => baylonSword.test(item.trim())) }] };
    }
    if (run.scene === '173' && targets === '5,183' && /aceptar la oferta de lorkon/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [{ to: '5', label: 'Aceptar la ayuda del batidor' }, { to: '183', label: 'Atravesar el bosque por tu cuenta' }] };
    }
    if (run.scene === '140' && targets === '3,168' && /control animal/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [knows(/^control animal$/iu) ?
        { to: '3', label: 'Ahuyentar al reptil con Control Animal' } : { to: '168', label: 'Afrontar al reptil' }] };
    }
    if (run.scene === '168' && targets === '12,327' && /m[ií]nimo de 4 comidas/iu.test(scene.choices[0].label)) {
      const meals = run.inventory.reduce((total, item) => total + mealCount(item), 0);
      return { ...scene, choices: [meals >= 4 ?
        { to: '12', label: 'Distraer a la serpiente con las provisiones' } :
        { to: '327', label: 'Enfrentarte a la serpiente' }] };
    }
    if (run.scene === '38' && targets === '308,259' && /invisibilidad/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [knows(/^invisibilidad$/iu) ?
        { to: '308', label: 'Pasar ante los guardias con Invisibilidad' } :
        { to: '259', label: 'Afrontar a los guardias' }] };
    }
    if (run.scene === '318' && targets === '109,227' && /control animal/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [knows(/^control animal$/iu) ?
        { to: '109', label: 'Calmar al lagarto con Control Animal' } : { to: '227', label: 'Defenderte del lagarto' }] };
    }
    if (run.scene === '265' && targets === '190,81' && /pantalla ps[ií]quica/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [knows(/^pantalla ps[ií]quica$/iu) ?
        { to: '190', label: 'Protegerte con Pantalla Psíquica' } : { to: '81', label: 'Afrontar a los jinetes' }] };
    }
    if (run.scene === '190' && targets === '79,336' && /rango de v[aá]stago del kai/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [rank >= 8 ?
        { to: '79', label: 'Recomponer el escudo mental' } : { to: '336', label: 'Resistir la presión de los jinetes' }] };
    }
    if (['81', '79', '336'].includes(run.scene) && targets === '270,41' && /acometida ps[ií]quica/iu.test(scene.choices[0].label)) {
      const attack = { to: '270', label: 'Contraatacar con Acometida Psíquica' };
      const defend = { to: '41', label: 'Defenderte de la carga' };
      return { ...scene, choices: !knows(/^acometida ps[ií]quica$/iu) ? [defend] :
        run.scene === '79' ? [attack] : [attack, defend] };
    }
    if (run.scene === '160' && targets === '312,106' && /c[ií]rculo de la ciencia del esp[ií]ritu/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [hasMagnakaiCircle(run.disciplines, 'espiritu') ?
        { to: '312', label: 'Absorber la energía de la esfera' } : { to: '106', label: 'Entrar en el túnel' }] };
    }
    if (run.scene === '209' && targets === '290,30' && /pantalla ps[ií]quica/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [knows(/^pantalla ps[ií]quica$/iu) ?
        { to: '290', label: 'Protegerte de las visiones' } : { to: '30', label: 'Afrontar las visiones' }] };
    }
    if (!bowReady(run) && ['193', '284'].includes(run.scene) &&
        scene.text.some(text => /a[ñn]ade las bonificaciones que puedas tener por destreza con armas/iu.test(text))) {
      return { ...scene, choices: [{ to: run.scene === '193' ? '62' : '257', label: 'Defenderte sin disparar' }] };
    }
    if (run.scene === '271' && targets === '322,31' && /tienes un arco/iu.test(scene.choices[0].label)) {
      const defend = { to: '31', label: 'Enfrentarte al Jozinda' };
      return { ...scene, choices: bowReady(run) ? [{ to: '322', label: 'Preparar el arco contra el Jozinda' }, defend] : [defend] };
    }
    if (run.scene === '322' && targets === '105,286' && !bowReady(run)) {
      return { ...scene, choices: [{ to: '31', label: 'Enfrentarte al Jozinda sin disparar' }] };
    }
    if (run.scene === '281' && targets === '193,62' && /tienes un arco/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [
        ...(bowReady(run) ? [{ to: '193', label: 'Preparar el arco contra el Zhengha' }] : []),
        { to: '62', label: 'Prepararte para defenderte' }
      ] };
    }
    if (run.scene === '141' && targets === '284,257,60' && /tienes un arco/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [
        ...(bowReady(run) ? [{ to: '284', label: 'Preparar el arco' }] : []),
        { to: '257', label: 'Enfrentarte a la criatura' }, { to: '60', label: 'Huir por el sendero' }
      ] };
    }
    if (run.scene === '183' && targets === '235,292' && /adivinaci[oó]n/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [knows(/^adivinaci[oó]n$/iu) ?
        { to: '235', label: 'Examinar el bosque con Adivinación' } : { to: '292', label: 'Avanzar entre los árboles' }] };
    }
    if (run.scene === '40' && targets === '341,204,111' && /posees la sommerswerd/iu.test(scene.choices[0].label)) {
      const attacks = [
        ...(run.inventory.some(item => sunSword.test(item.trim())) ? [{ to: '341', label: 'Atacar con la Sommerswerd' }] : []),
        ...(run.inventory.some(item => baylonSword.test(item.trim())) ? [{ to: '204', label: 'Atacar con el Espadón de Corazón de Hierro' }] : [])
      ];
      return { ...scene, choices: attacks.length ? attacks : [{ to: '111', label: 'Buscar refugio tras el parapeto' }] };
    }
    if (run.scene === '200' && targets === '32,274,136' && /posees un arco/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [
        ...(bowReady(run) ? [{ to: '32', label: 'Preparar el arco' }] : []),
        { to: '274', label: 'Interceptar al guerrero' },
        { to: '136', label: 'Ordenarle que se aparte de las piedras' }
      ] };
    }
    if (run.scene === '32' && targets === '76,151,333' && /si deseas apuntar a la celada/iu.test(scene.choices[0].label)) {
      if (!bowReady(run)) return { ...scene, choices: [{ to: '274', label: 'Interceptar al guerrero sin disparar' }] };
      return { ...scene, choices: scene.choices.map((choice, index) => ({
        ...choice, label: ['Disparar a la celada', 'Disparar a la garganta', 'Disparar al pecho'][index], spendArrow: true
      })) };
    }
    if (run.scene === '90' && targets === '8,346' && /si deseas quedarte con esta arma/iu.test(scene.choices[0].label) &&
        scene.text.some(text => /sable del guerrero escarlata/iu.test(text))) {
      const skip = { to: '346', label: 'Dejar el sable' };
      const take = { to: '8', label: 'Recoger el sable', take: [scarletSaber] };
      if (run.inventory.includes(scarletSaber)) return { ...scene, choices: [{ to: '8', label: 'Examinar el sable' }, skip] };
      const special = new Set(specialObjects(run.inventory).map(({ index }) => index));
      const weapons = run.inventory.flatMap((item, index) => isWeapon(item) && !special.has(index) ? [{ item, index }] : []);
      return { ...scene, choices: [...(weapons.length < 2 ? [take] : weapons.map(({ item, index }) => ({
        ...take, label: 'Dejar ' + item + ' y recoger el sable', handOverWeapon: index
      }))), skip] };
    }
    if (['14', '88', '125'].includes(run.scene) && targets === '223,99' &&
        /medicina.*mentor/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [rank >= 7 && knows(/^medicina$/iu) ?
        { to: '223', label: 'Neutralizar el veneno con Medicina' } : { to: '99', label: 'Resistir el gas venenoso' }] };
    }
    if (run.scene === '66' && targets === '261,323' && /beber algo del vino/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [{ to: '261', label: 'Beber un trago de vino' }, { to: '323', label: 'Dejar el frasco en el sarcófago' }] };
    }
    if (run.scene === '166' && targets === '197,315' &&
        /sentido de orientaci[oó]n.*adivinaci[oó]n/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [knows(/^(?:sentido de orientaci[oó]n|adivinaci[oó]n)$/iu) ?
        { to: '197', label: 'Examinar el sello de la tumba' } : { to: '315', label: 'Estudiar los símbolos de Baylon' }] };
    }
    if ((run.scene === '272' && targets === '2,103,298' || run.scene === '331' && targets === '2,298,187') &&
        /posees un petardo/iu.test(scene.choices[0].label)) {
      const enemy = run.scene === '272' ? { to: '103', label: 'Combatir a los Agtahs anfibios' } :
        { to: '187', label: 'Combatir a las ratas del caos' };
      return { ...scene, choices: [
        ...(petardCount(run.inventory) > 0 ? [{ to: '2', label: 'Lanzar un Petardo' }] : []),
        enemy, { to: '298', label: 'Volver al Gran Sepulcro' }
      ] };
    }
    if (run.scene === '246' && targets === '213,298,55' &&
        /adivinaci[oó]n.*arte de cazar.*sentido de orientaci[oó]n/iu.test(scene.choices[0].label)) {
      const senses = knows(/^(?:adivinaci[oó]n|arte de cazar|sentido de orientaci[oó]n)$/iu);
      return { ...scene, choices: senses ? [{ to: '213', label: 'Buscar refugio con tus disciplinas' }] :
        [{ to: '298', label: 'Enfrentarte a los guardianes' }, { to: '55', label: 'Buscar un escondite' }] };
    }
    if (run.scene === '54' && targets === '107,221' && /posees la sommerswerd/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [run.inventory.some(item => sunSword.test(item.trim())) ?
        { to: '107', label: 'Acercarte con la Sommerswerd' } : { to: '221', label: 'Acercarte al arco azul' }] };
    }
    if (run.scene === '59' && targets === '339,218' && /tienes un arco/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [
        ...(bowReady(run) ? [{ to: '339', label: 'Disparar una flecha hacia las ramas', spendArrow: true }] : []),
        { to: '218', label: 'Refugiarte tras el árbol con Odel' }
      ] };
    }
    if (run.scene === '65' && targets === '255,324' && /medicina.*mentor/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [rank >= 7 && knows(/^medicina$/iu) ?
        { to: '255', label: 'Tratar la herida con Medicina' } : { to: '324', label: 'Resistir el veneno del dardo' }] };
    }
    if (run.scene === '131' && targets === '116,25' && /sentido de orientaci[oó]n.*adivinaci[oó]n/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [knows(/^(?:sentido de orientaci[oó]n|adivinaci[oó]n)$/iu) ?
        { to: '116', label: 'Examinar la cerradura con tus disciplinas' } :
        { to: '25', label: 'Examinar los símbolos' }] };
    }
    if (run.scene === '25' && targets === '131,216,344,42,169' && book.scenes['131']?.image &&
        /s[ií]mbolos de los cuales s[oó]lo uno es el correcto/iu.test(scene.text.join(' '))) {
      return { ...scene, referenceArt: book.scenes['131'].image,
        choices: scene.choices.slice(1).map((choice, index) => ({ ...choice, label: 'Trazar el grupo ' + 'ABCD'[index] })) };
    }
    if (run.scene === '275' && targets === '283,6' && /sentido de orientaci[oó]n.*tutor/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [rank >= 5 && knows(/^sentido de orientaci[oó]n$/iu) ?
        { to: '283', label: 'Localizar el origen del zumbido' } : { to: '6', label: 'Rodear el monolito' }] };
    }
    if (['215', '301', '343'].includes(run.scene) && (run.scene === '215' ? targets === '325,337' : targets === '309,108') &&
        /sentido de orientaci[oó]n.*v[aá]stago.*control animal/iu.test(scene.choices[0].label)) {
      const understands = knows(/^control animal$/iu) || (rank >= 8 && knows(/^sentido de orientaci[oó]n$/iu));
      return { ...scene, choices: [understands ? { ...scene.choices[0], label: 'Descifrar sus palabras' } :
        { ...scene.choices[1], label: 'Aguardar su reacción' }] };
    }
    if (run.scene === '28' && targets === '129,180' && /medicina/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [knows(/^medicina$/iu) ?
        { to: '129', label: 'Identificar los frutos con Medicina' } : { to: '180', label: 'Dejar los frutos' }] };
    }
    if (run.scene === '135' && targets === '256,75,301' && /tienes un arco/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [
        ...(bowReady(run) ? [{ to: '256', label: 'Disparar una flecha', spendArrow: true }] : []),
        { to: '75', label: 'Ocultarte entre la maleza' },
        { to: '301', label: 'Regresar al monolito' }
      ] };
    }
    if (run.scene === '86' && targets === '311,58' && /pantalla ps[ií]quica.*tutor/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [rank >= 5 && knows(/^pantalla ps[ií]quica$/iu) ?
        { to: '311', label: 'Examinar la barrera con Pantalla Psíquica' } : { to: '58', label: 'Entrar en la cámara' }] };
    }
    if (run.scene === '294' && targets === '46,278,94' && /tienes un arco/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [
        ...(bowReady(run) ? [{ to: '46', label: 'Usar el arco' }] : []),
        { to: '278', label: 'Prepararte para defenderte' },
        { to: '94', label: 'Alzar las manos y rendirte' }
      ] };
    }
    if (['210', '233'].includes(run.scene) && availableFinds(book, run).some(option => option.tradeSpecial != null)) {
      return { ...scene, choices: [] };
    }
    if (run.scene === '258' && targets === '74,143' && /medicina/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [knows(/^medicina$/iu) ?
        { to: '74', label: 'Identificar la flor con Medicina' } : { to: '143', label: 'Examinar la flor' }] };
    }
    if (run.scene === '158' && targets === '77,226,335' && /tienes un arco/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [
        ...(bowReady(run) ? [{ ...scene.choices[0], label: 'Disparar una flecha', spendArrow: true }] : []),
        ...scene.choices.slice(1)
      ] };
    }
    if (run.scene === '176' && targets === '29,134' && /concentraci[oó]n/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [knows(/^concentraci[oó]n$/iu) ?
        { to: '29', label: 'Mover la viga con Concentración' } : { to: '134', label: 'Intentar mover la viga' }] };
    }
    if (['29', '43'].includes(run.scene) && targets === '92,316' && /adivinaci[oó]n.*arte de cazar/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [knows(/^adivinaci[oó]n$/iu) && knows(/^arte de cazar$/iu) ?
        { to: '92', label: 'Detectar lo que acecha bajo el puente' } : { to: '316', label: 'Examinar el puente' }] };
    }
    if (run.scene === '92' && targets === '296,155' && /tienes un arco/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [
        ...(bowReady(run) ? [{ to: '296', label: 'Disparar una flecha', spendArrow: true }] : []),
        { to: '155', label: 'Preparar un arma de mano' }
      ] };
    }
    if (run.scene === '114' && targets === '150,63' && /adivinaci[oó]n.*sentido de orientaci[oó]n/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [knows(/^(?:adivinaci[oó]n|sentido de orientaci[oó]n)$/iu) ?
        { to: '150', label: 'Identificar a los viajeros' } : { to: '63', label: 'Escuchar desde la maleza' }] };
    }
    if (['330', '342'].includes(run.scene) && targets === '52,242,15' && /adivinaci[oó]n/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [
        ...(knows(/^adivinaci[oó]n$/iu) ? [{ to: '52', label: 'Llamarlos con Adivinación' }] : []),
        { to: '242', label: 'Hablar desde la maleza' },
        { to: '15', label: 'Mostrarte con las manos en alto' }
      ] };
    }
    if (run.scene === '87' && targets === '207' && sectionContains(book, '87', tiempoSealHandOver)) {
      return { ...scene, choices: [{ ...scene.choices[0], drop: run.inventory.filter(item => tiempoObsidianSeal.test(item.trim())) }] };
    }
    if (run.scene === '207' && targets === '159,293' && /pantalla ps[ií]quica/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [knows(/^pantalla ps[ií]quica$/iu) ?
        { to: '159', label: 'Proteger tu mente con Pantalla Psíquica' } : { to: '293', label: 'Sostener la mirada del oficial' }] };
    }
    if (run.scene === '134' && targets === '198,43' && /tienes una cuerda/iu.test(scene.choices[0].label)) {
      const carriesRope = run.inventory.some(item => /^(?:rollo de )?cuerda$/iu.test(item.trim()));
      return { ...scene, choices: [
        ...(carriesRope ? [{ to: '198', label: 'Usar una Cuerda' }] : []),
        { to: '43', label: 'Levantar la vista y examinar el puente' }
      ] };
    }
    if (run.scene === '117' && targets === '48,321' && /arte de cazar.*principal/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [rank >= 6 && knows(/^arte de cazar$/iu) ?
        { to: '48', label: 'Examinar el puente con Arte de Cazar' } : { to: '321', label: 'Advertir al capitán' }] };
    }
    if (['48', '165', '348'].includes(run.scene) && targets === '69,196' &&
        /sentido de orientaci[oó]n.*tutor/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [rank >= 5 && knows(/^sentido de orientaci[oó]n$/iu) ?
        { to: '69', label: 'Buscar el origen de la trampa' } : { to: '196', label: 'Examinar los daños' }] };
    }
    if (['33', '137', '266'].includes(run.scene) && targets === ({
      33: '85,299,243', 137: '85,332,243', 266: '85,243,332'
    })[run.scene] && /control animal/iu.test(scene.choices[0].label)) {
      const [calm, ...alternatives] = scene.choices;
      const stop = { ...calm, label: 'Detener a los animales con Control Animal' };
      return { ...scene, choices: knows(/^control animal$/iu) ?
        (run.scene === '266' ? [stop, ...alternatives] : [stop]) : alternatives };
    }
  }
  if (book.id === 'ls-10' && book.mode === 'manual') {
    const targets = scene.choices?.map(choice => choice.to).join(',');
    if (run.scene === '7' && targets === '46,111,287,152' &&
        /c[ií]rculo de la ciencia del esp[ií]ritu/iu.test(scene.choices[0].label)) {
      const [insight, ...answers] = scene.choices;
      return { ...scene, choices: hasMagnakaiCircle(run.disciplines, 'espiritu') ?
        [{ ...insight, label: 'Leer sus pensamientos con el Círculo del Espíritu' }] : answers };
    }
    if (run.scene === '79' && targets === '115,247') {
      const medalSpeech = /(?=[‘«“][ÉE]sta la gan[eé] en la batalla de Luomi)/iu;
      const text = scene.text.flatMap(paragraph => paragraph.split(medalSpeech).map(part => part.trimEnd()));
      return { ...scene, text };
    }
    if (run.scene === '92' && targets === '85' && sectionContains(book, '92', /el jefe de los guerrilleros te escucha/iu)) {
      const text = scene.text.flatMap(paragraph =>
        paragraph.split(/[‘«“]((?:hablas|ven,)[^’»”]*)[’»”]/iu)
          .map((part, index) => index % 2 ? '—' + part.trim() : part.trim()).filter(Boolean));
      return { ...scene, text };
    }
    if (run.scene === '202' && targets === '282' && sectionContains(book, '202', /jarel te advierte a gritos/iu)) {
      const text = scene.text.flatMap(paragraph => {
        const warning = paragraph.match(/^(.+?:)\s*[-–—]\s*(¡hay otro!)\s*(.*)$/iu);
        return warning ? [warning[1], '—' + warning[2], warning[3]].filter(Boolean) : [paragraph];
      });
      return { ...scene, text };
    }
    if (run.scene === '19' && targets === '93,228' && /pantalla ps[ií]quica.*rango de mentor/iu.test(scene.choices[0].label)) {
      const [sense, endure] = scene.choices;
      const mentor = (run.disciplines?.length ?? 0) >= 7 &&
        run.disciplines.some(name => /^pantalla ps[ií]quica$/iu.test(name.trim()));
      return { ...scene, choices: [mentor ? { ...sense, label: 'Detectar a los fantasmas con Pantalla Psíquica' } :
        { ...endure, label: 'Mirar hacia las sombras' }] };
    }
    if (run.scene === '248' && targets === '281,55' && /posees la disciplina del magnakai de acometida ps[ií]quica/iu.test(scene.choices[0].label)) {
      const [surge, hesitate] = scene.choices;
      const enabled = run.disciplines?.some(name => /^acometida ps[ií]quica$/iu.test(name.trim()));
      return { ...scene, choices: [enabled ? { ...surge, label: 'Dispersar los fantasmas con Acometida Psíquica' } :
        { ...hesitate, label: 'Sostener la luz' }] };
    }
    if (run.scene === '93' && targets === '133,256' && /posees la sommerswerd/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [run.inventory.some(item => sunSword.test(item.trim())) ?
        { ...scene.choices[0], label: 'Desenvainar la Sommerswerd' } : { ...scene.choices[1], label: 'Continuar' }] };
    }
    if (['71', '228'].includes(run.scene) && targets === '133,168,74') {
      const [sword, whip, unarmed] = scene.choices;
      const weapons = [
        ...(run.inventory.some(item => sunSword.test(item.trim())) ? [{ ...sword, label: 'Desenvainar la Sommerswerd' }] : []),
        ...(run.inventory.some(item => /^l[aá]tigo$/iu.test(item.trim())) ? [{ ...whip, label: 'Usar el Látigo' }] : [])
      ];
      return { ...scene, choices: weapons.length ? weapons : [{ ...unarmed, label: 'Continuar' }] };
    }
    if (run.scene === '256' && targets === '168,248,24') {
      const [whip, light, unarmed] = scene.choices;
      const carries = pattern => run.inventory.some(item => pattern.test(item.trim()));
      const hasLight = carries(/^(?:linterna|esfera de fuego(?: de kalte)?)$/iu) ||
        (carries(/^antorcha$/iu) && carries(/^chisquero$/iu));
      const options = [
        ...(carries(/^l[aá]tigo$/iu) ? [{ ...whip, label: 'Usar el Látigo' }] : []),
        ...(hasLight ? [{ ...light, label: 'Iluminar el calvero' }] : [])
      ];
      return { ...scene, choices: options.length ? options : [{ ...unarmed, label: 'Continuar' }] };
    }
    if (run.scene === '67' && targets === '119,315' && /posees un arco y deseas emplearlo/iu.test(scene.choices[0].label)) {
      const [shot, melee] = scene.choices;
      return { ...scene, choices: [
        ...(bowReady(run) ? [{ ...shot, label: 'Disparar una flecha al Krorn', spendArrow: true }] : []),
        { ...melee, label: 'Enfrentarte a los Krorn cuerpo a cuerpo' }
      ] };
    }
    if (run.scene === '263' && targets === '298,116' && /adivinaci[oó]n.*grado de mentor/iu.test(scene.choices[0].label)) {
      const [vision, wait] = scene.choices;
      const divines = (run.disciplines?.length ?? 0) >= 7 &&
        run.disciplines.some(name => /^adivinaci[oó]n$/iu.test(name.trim()));
      return { ...scene, choices: [divines ? { ...vision, label: 'Interpretar el residuo con Adivinación' } :
        { ...wait, label: 'Seguir observando la invocación' }] };
    }
    if (run.scene === '116' && targets === '26,213' && /posees la disciplina del magnakai de pantalla ps[ií]quica/iu.test(scene.choices[0].label)) {
      const [shield, endure] = scene.choices;
      const protectedMind = run.disciplines?.some(name => /^pantalla ps[ií]quica$/iu.test(name.trim()));
      return { ...scene, choices: [protectedMind ? { ...shield, label: 'Rechazar el ataque con Pantalla Psíquica' } :
        { ...endure, label: 'Resistir el ataque psíquico' }] };
    }
    if (run.scene === '41' && targets === '326,10' && sectionContains(book, '41', /roark te observa con odio y miedo/iu)) {
      return { ...scene, text: scene.text.flatMap(text => {
        const plea = text.match(/^(.+?[.!?])\s+([‘«“][^’»”]+[’»”]\s+gime\b.*)$/u);
        return plea ? plea.slice(1) : [text];
      }) };
    }
    if (['26', '213'].includes(run.scene) && targets === '147,174' &&
        /(?:tienes|posees) un arco y deseas emplearlo/iu.test(scene.choices[0].label)) {
      const [bow, wait] = scene.choices;
      return { ...scene, choices: [
        ...(bowReady(run) ? [{ ...bow, label: 'Disparar una flecha a Tagazin', spendArrow: true }] : []),
        { ...wait, label: 'Esperar a Tagazin sin disparar' }
      ] };
    }
    if (['147', '174'].includes(run.scene) && targets === '286,333' && /posees la sommerswerd/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [run.inventory.some(item => sunSword.test(item.trim())) ?
        { ...scene.choices[0], label: 'Desenvainar la Sommerswerd' } : { ...scene.choices[1], label: 'Continuar' }] };
    }
    if (['210', '333'].includes(run.scene) && ['128,41', '210,128,41'].includes(targets) && !meleeWeapons(run, {}).length) {
      return { ...scene, choices: scene.choices.filter(choice => choice.to === '41') };
    }
    if (run.scene === '128' && targets === '95,233' && !meleeWeapons(run, {}).length) {
      return { ...scene, skipTableRoll: true, choices: [{ to: '41', label: 'Arrebatarle el amuleto a Roark' }] };
    }
    const memory = torgarRecollection(book, run.scene);
    if (memory) {
      const visited = run[memory.field];
      const index = visited ? 0 : 1;
      return { ...scene, choices: visited == null ?
        memory.choices.map((choice, at) => ({ ...choice, label: memory.answers[at] })) :
        [{ ...memory.choices[index], label: memory.actions[index] }] };
    }
    if (['241', '324'].includes(run.scene) && targets === '8,224') {
      const [ford, downstream] = scene.choices;
      return { ...scene, choices: [
        { ...ford, label: 'Galopar hacia el vado' },
        { ...downstream, label: 'Buscar un cruce río abajo' }
      ] };
    }
    if (run.scene === '4' && targets === '324,241,108' && /arte de cazar.*rango del kai de principal/iu.test(scene.choices[0].label)) {
      const disciplines = run.disciplines ?? [];
      const hunt = disciplines.length >= 6 && disciplines.some(name => /^arte de cazar$/iu.test(name.trim()));
      const orient = disciplines.length >= 5 && disciplines.some(name => /^sentido de orientaci[oó]n$/iu.test(name.trim()));
      const [hunter, guide, road] = scene.choices;
      const options = [
        ...(hunt ? [{ ...hunter, label: 'Examinar el vado con Arte de Cazar' }] : []),
        ...(orient ? [{ ...guide, label: 'Reconocer el vado con Sentido de Orientación' }] : [])
      ];
      return { ...scene, choices: options.length ? options : [{ ...road, label: 'Bajar por el camino de carros' }] };
    }
    if (run.scene === '150' && targets === '323,258,42' && /adivinaci[oó]n.*rango de tutor/iu.test(scene.choices[0].label)) {
      const disciplines = run.disciplines ?? [];
      const tutor = disciplines.length >= 5 && disciplines.some(name => /^adivinaci[oó]n$/iu.test(name.trim()));
      const principal = disciplines.length >= 6 && disciplines.some(name => /^arte de cazar$/iu.test(name.trim()));
      const [divine, hunt, watch] = scene.choices;
      return { ...scene, choices: tutor ? [{ ...divine, label: 'Examinar el rayo con Adivinación' }] :
        principal ? [{ ...hunt, label: 'Examinar el rayo con Arte de Cazar' }] : [{ ...watch, label: 'Continuar' }] };
    }
    if (run.scene === '206' && targets === '225,345' &&
        /sentido de orientaci[oó]n.*rango de tutor/iu.test(scene.choices[0].label)) {
      const disciplines = run.disciplines ?? [];
      const onGuard = disciplines.length >= 5 && disciplines.some(name => /^sentido de orientaci[oó]n$/iu.test(name.trim()));
      const [sense, pursue] = scene.choices;
      return { ...scene, choices: [onGuard ? { ...sense, label: 'Presentir la emboscada con Sentido de Orientación' } :
        { ...pursue, label: 'Seguir a los soldados por la callejuela' }] };
    }
    if (run.scene === '209' && targets === '191,28' &&
        /sentido de orientaci[oó]n.*rango de tutor/iu.test(scene.choices[0].label)) {
      const disciplines = run.disciplines ?? [];
      const alerted = disciplines.length >= 5 && disciplines.some(name => /^sentido de orientaci[oó]n$/iu.test(name.trim()));
      const [alert, surprise] = scene.choices;
      return { ...scene, choices: [alerted ? { ...alert, label: 'Advertir a Jarel con Sentido de Orientación' } :
        { ...surprise, label: 'Intentar liberar la lancha' }] };
    }
    if (run.scene === '220' && targets === '161,3' &&
        /sentido de orientaci[oó]n.*grado de mentor/iu.test(scene.choices[0].label)) {
      const disciplines = run.disciplines ?? [];
      const canHide = disciplines.length >= 7 && disciplines.some(name => /^sentido de orientaci[oó]n$/iu.test(name.trim()));
      const [hide, follow] = scene.choices;
      return { ...scene, choices: [canHide ? { ...hide, label: 'Borrar tu rastro con Sentido de Orientación' } :
        { ...follow, label: 'Seguir por el bosque' }] };
    }
    if (['58', '268'].includes(run.scene) && targets === '276,325' &&
        /disciplina del magnakai de medicina/iu.test(scene.choices[0].label)) {
      const [herb, river] = scene.choices;
      return { ...scene, choices: [run.disciplines?.some(name => /^medicina$/iu.test(name.trim())) ?
        { ...herb, label: 'Reconocer la Laumwort con Medicina' } : { ...river, label: 'Cruzar el río' }] };
    }
    if (run.scene === '240' && targets === '112,172' &&
        /control animal.*(?:grado|rango).*primado/iu.test(scene.choices[0].label)) {
      const disciplines = run.disciplines ?? [];
      const control = disciplines.length >= 4 && disciplines.some(name => /^control animal$/iu.test(name.trim()));
      const [repel, fight] = scene.choices;
      return { ...scene, choices: [control ? { ...repel, label: 'Apartar al Gorodon con Control Animal' } :
        { ...fight, label: 'Enfrentarte al Gorodon con Jarel' }] };
    }
    if (['121', '319'].includes(run.scene) && ['36,277,155', '36,155'].includes(targets) &&
        /posees un arco y deseas emplearlo/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: scene.choices.flatMap(choice => choice.to !== '36' ? [choice] :
        bowReady(run) ? [{ ...choice, label: 'Disparar al francotirador', spendArrow: true }] : []) };
    }
    if (run.scene === '155' && targets === '96,73' && /posees un arco y deseas emplearlo/iu.test(scene.choices[0].label)) {
      const [aim, wait] = scene.choices;
      return { ...scene, choices: [
        ...(bowReady(run) ? [{ ...aim, label: 'Apuntar a Shinzar' }] : []),
        { ...wait, label: 'Observar a Shinzar sin disparar' }
      ] };
    }
    if (run.scene === '140' && targets === '12,122,322' && /arte de cazar.*rango de principal/iu.test(scene.choices[0].label)) {
      const recognizes = (run.disciplines?.length ?? 0) >= 6 && run.disciplines.some(name => /^arte de cazar$/iu.test(name.trim()));
      const [vision, wait, hide] = scene.choices;
      return { ...scene, choices: recognizes ? [{ ...vision, label: 'Reconocer a los jinetes con Arte de Cazar' }] :
        [{ ...wait, label: 'Esperar a los jinetes' }, { ...hide, label: 'Ocultarte bajo el puente' }] };
    }
    if (run.scene === '346' && targets === '86,158,290' && /disciplina del magnakai de adivinaci[oó]n/iu.test(scene.choices[0].label)) {
      const [divine, secret, reveal] = scene.choices;
      return { ...scene, choices: run.disciplines?.some(name => /^adivinaci[oó]n$/iu.test(name.trim())) ?
        [{ ...divine, label: 'Examinar las intenciones de Adamas' }] :
        [{ ...secret, label: 'Decir que viajas en misión secreta' }, { ...reveal, label: 'Revelar tu identidad' }] };
    }
    if (run.scene === '22' && targets === '293,199' && /posees un arco y deseas lanzar una flecha/iu.test(scene.choices[0].label)) {
      const [aim, warn] = scene.choices;
      return { ...scene, choices: [
        ...(bowReady(run) ? [{ ...aim, label: 'Apuntar con el arco a una esfera' }] : []),
        { ...warn, label: 'Advertir a los soldados' }
      ] };
    }
    if (run.scene === '293' && targets === '149,164' && !bowReady(run)) {
      return { ...scene, skipTableRoll: true, choices: [{ to: '199', label: 'Advertir a los soldados' }] };
    }
    if (run.scene === '285' && targets === '80,219,130' && /posees una llave negra/iu.test(scene.choices[0].label)) {
      const [black, bone, lock] = scene.choices;
      const keys = [
        ...(run.inventory.some(item => /^llave negra$/iu.test(item.trim())) ? [{ ...black, label: 'Abrir con la Llave Negra' }] : []),
        ...(run.inventory.some(item => /^llave de hueso$/iu.test(item.trim())) ? [{ ...bone, label: 'Abrir con la Llave de Hueso' }] : [])
      ];
      return { ...scene, choices: keys.length ? keys : [{ ...lock, label: 'Examinar la cerradura' }] };
    }
    if (run.scene === '130' && targets === '328,142,17' && /disciplina del magnakai de concentraci[oó]n/iu.test(scene.choices[0].label)) {
      const [skill, dagger, trapped] = scene.choices;
      const concentrates = run.disciplines?.some(name => /^concentraci[oó]n$/iu.test(name.trim()));
      const hasDagger = run.inventory.some(item => torgarDagger.test(item.trim()) || torgarVashna.test(item.trim()));
      return { ...scene, choices: [concentrates ? { ...skill, label: 'Abrir con Concentración' } :
        hasDagger ? { ...dagger, label: 'Forzar la cerradura con la Daga' } : { ...trapped, label: 'Continuar' }] };
    }
    if (run.scene === '52' && targets === '109,320,136' && /posees un arco y deseas utilizarlo/iu.test(scene.choices[0].label)) {
      const [arrow, melee, hide] = scene.choices;
      return { ...scene, choices: [
        ...(bowReady(run) ? [{ ...arrow, label: 'Disparar al jefe Drakkar', spendArrow: true }] : []),
        ...(meleeWeapons(run, {}).length ? [{ ...melee, label: 'Empuñar un arma de mano' }] : []),
        { ...hide, label: 'Permanecer inmóvil' }
      ] };
    }
    if (['9', '73', '272'].includes(run.scene) && targets === '113,126' && /posees la sommerswerd/iu.test(scene.choices[0].label)) {
      const [baron, pack] = scene.choices;
      return { ...scene, choices: [run.inventory.some(item => sunSword.test(item.trim())) ?
        { ...baron, label: 'Alzar la Sommerswerd ante Shinzar' } : { ...pack, label: 'Enfrentarte a la jauría Krorn' }] };
    }
    if (run.scene === '59' && targets === '76,311' && /posees un arco y deseas emplearlo/iu.test(scene.choices[0].label)) {
      const [shot, fight] = scene.choices;
      return { ...scene, choices: [
        ...(bowReady(run) ? [{ ...shot, label: 'Disparar al Bhakish', spendArrow: true }] : []),
        { ...fight, label: 'Prepararte para el combate' }
      ] };
    }
    if (['8', '153', '283'].includes(run.scene) && ['131,166,251', '166,131,251'].includes(targets)) {
      const ready = bowReady(run);
      const options = scene.choices.filter(choice => choice.to !== '131' || ready).map(choice => {
        if (choice.to === '131') return { ...choice, label: 'Disparar al primer arquero', spendArrow: true };
        if (choice.to === '166') return { ...choice, label: 'Huir por el vado' };
        return choice;
      });
      return { ...scene, choices: options };
    }
    if (run.scene === '131' && targets === '344,166,251' && /al menos dos flechas en tu carcaj/iu.test(scene.choices[0].label)) {
      const [shoot, escape, fight] = scene.choices;
      return { ...scene, choices: [
        ...(bowReady(run) && arrowsInQuiver(run.inventory) >= 2 ?
          [{ ...shoot, label: 'Disparar a los dos arqueros', spendArrow: 2 }] : []),
        { ...escape, label: 'Huir por el vado' }, { ...fight, label: 'Enfrentarte a los Zagganozodes' }
      ] };
    }
    if (run.scene === '107' && targets === '139,180,316' && /disciplina del magnakai de acometida ps[ií]quica/iu.test(scene.choices[0].label)) {
      const [surge, fight, escape] = scene.choices;
      return { ...scene, choices: [
        ...(run.disciplines?.some(name => /^acometida ps[ií]quica$/iu.test(name.trim())) ?
          [{ ...surge, label: 'Emplear Acometida Psíquica' }] : []),
        { ...fight, label: 'Atacar al Caballero de la Muerte' }, { ...escape, label: 'Huir hacia el campamento aliado' }
      ] };
    }
    if (run.scene === '94' && targets === '13,107,338' &&
        /c[ií]rculo de la ciencia de solaris/iu.test(scene.choices[0].label)) {
      const [conceal, ...outcomes] = scene.choices;
      return { ...scene, choices: hasMagnakaiCircle(run.disciplines, 'solaris') ?
        [{ ...conceal, label: 'Fundirte con las sombras con el Círculo de Solaris' }] : outcomes };
    }
    if (run.scene === '297' && targets === '252,143' && /posees la sommerswerd/iu.test(scene.choices[0].label)) {
      const [sun, ordinary] = scene.choices;
      return { ...scene, choices: [run.inventory.some(item => sunSword.test(item.trim())) ?
        { ...sun, label: 'Desenvainar la Sommerswerd' } : { ...ordinary, label: 'Ayudar al príncipe Graygor' }] };
    }
    if (run.scene === '141' && targets === '35,235,135' &&
        /posees la disciplina del magnakai de control animal/iu.test(scene.choices[0].label)) {
      const [calm, climb, retreat] = scene.choices;
      const controls = run.disciplines?.some(name => /^control animal$/iu.test(name.trim()));
      return { ...scene, choices: [
        ...(controls ? [{ ...calm, label: 'Adormecer a la serpiente con Control Animal' }] : []),
        { ...climb, label: 'Pasar junto al nido' },
        { ...retreat, label: 'Retroceder y escalar la pared' }
      ] };
    }
    if (run.scene === '182' && scene.choices?.map(choice => choice.to).join(',') === '192,246,343' &&
        /medicina.*grado de mentor/iu.test(scene.choices[0].label)) {
      const rank = run.disciplines?.some(name => /^medicina$/iu.test(name.trim())) ? run.disciplines.length : 0;
      return { ...scene, choices: [rank >= 7 ? { ...scene.choices[0], label: 'Neutralizar el veneno con Medicina' } :
        rank >= 4 ? { ...scene.choices[1], label: 'Retrasar el veneno con Medicina' } :
          { ...scene.choices[2], label: 'Continuar' }] };
    }
    if (run.scene === '246' && scene.choices?.map(choice => choice.to).join(',') === '205,343' &&
        /hierba oede/iu.test(scene.choices[0].label)) {
      const dose = run.inventory.find(item => desiertoOede.test(item.trim()));
      return { ...scene, choices: [dose ? { ...scene.choices[0], label: 'Tomar la Hierba de Oede', drop: [dose] } :
        { ...scene.choices[1], label: 'Continuar' }] };
    }
    if (['62', '123'].includes(run.scene) && scene.choices?.map(choice => choice.to).join(',') === '48,317' &&
        /tienes una cuerda y deseas (?:utilizarla|emplearla)/iu.test(scene.choices[0].label)) {
      const [rope, jump] = scene.choices;
      const hasRope = !run.backpackLost && run.inventory.some(item => /^cuerda$/iu.test(item.trim()));
      return { ...scene, choices: [
        ...(hasRope ? [{ ...rope, label: 'Cruzar con la Cuerda' }] : []),
        { ...jump, label: 'Cruzar de un salto' }
      ] };
    }
    if (run.scene === '50' && targets === '314,89' && /posees la disciplina del magnakai de adivinaci[oó]n/iu.test(scene.choices[0].label)) {
      const [warned, approach] = scene.choices;
      const divination = run.disciplines?.some(name => /^adivinaci[oó]n$/iu.test(name.trim()));
      return { ...scene, choices: [divination ? { ...warned, label: 'Examinar el zigurat con Adivinación' } :
        { ...approach, label: 'Acercarte a la puerta de cristal' }] };
    }
    if (run.scene === '340' && run.torgarFall?.turn === run.turn && (!run.endurance || torgarFallOptions(book, run).length)) {
      return { ...scene, choices: [] };
    }
    if (run.scene === '329' && scene.choices[0]?.to === '70' && scene.choices[1]?.to === '187' &&
        /posees un arco y deseas emplearlo/iu.test(scene.choices[0].label)) {
      const [bow, melee] = scene.choices;
      return { ...scene, choices: [
        ...(bowReady(run) ? [{ ...bow, label: 'Preparar el arco contra el lobo' }] : []),
        { ...melee, label: 'Enfrentar al lobo cuerpo a cuerpo' }
      ] };
    }
    if (run.scene === '70' && !bowReady(run) && sectionContains(book, '70', /bonificaciones.+lanzamiento de proyectiles/iu)) {
      return { ...scene, skipTableRoll: true, choices: [{ to: '187', label: 'Enfrentar al lobo cuerpo a cuerpo' }] };
    }
  }
  if (book.id === 'ls-5' && book.mode === 'manual') {
    if (isDesiertoSpiderPassage(book, run.scene)) return { ...scene, skipTableRoll: true };
    const destinations = scene.choices?.map(choice => choice.to).join(',');
    if (run.scene === '31' && destinations === '143,183' && /esfera de fuego de kalte o yesca/iu.test(scene.choices[0].label)) {
      const [ignite, climb] = scene.choices;
      const canIgnite = run.inventory.some(item => fireOrb.test(item.trim()) || /^yesca(?: y pedernal)?$/iu.test(item.trim()));
      return { ...scene, choices: [canIgnite ? { ...ignite, label: 'Encender una antorcha del puesto' } :
        { ...climb, label: 'Salir por la trampilla' }] };
    }
    if (run.scene === '128' && destinations === '29,84,121' && /cuerda y resuelves utilizarla/iu.test(scene.choices[0].label)) {
      const [cross, swim, turnBack] = scene.choices;
      return { ...scene, choices: [
        ...(run.inventory.some(item => kalteRope.test(item.trim())) ? [{ ...cross, label: 'Cruzar con la Cuerda' }] : []),
        swim, turnBack
      ] };
    }
    if (run.scene === '90' && destinations === '6,41,103,71' && /disciplina de curaci[oó]n/iu.test(scene.choices[0].label)) {
      const recognizes = run.disciplines?.some(name => /^curaci[oó]n$/iu.test(name.trim()));
      return { ...scene, choices: recognizes ?
        [{ ...scene.choices[0], label: 'Identificar el aceite con Curación' }] : scene.choices.slice(1) };
    }
    if (run.scene === '113' && destinations === '53,157,188' && /disciplina de curaci[oó]n/iu.test(scene.choices[0].label)) {
      const recognizes = run.disciplines?.some(name => /^curaci[oó]n$/iu.test(name.trim()));
      return { ...scene, choices: recognizes ?
        [{ ...scene.choices[0], label: 'Reconocer el símbolo con Curación' }] : scene.choices.slice(1) };
    }
    if (run.scene === '188' && destinations === '172,72' && /llevas un brazalete negro/iu.test(scene.choices[0].label)) {
      const [welcome, leave] = scene.choices;
      const band = run.inventory.some(item => /^(?:banda negra|brazalete negro)$/iu.test(item.trim()));
      return { ...scene, choices: [band ? { ...welcome, label: 'Acercarte a la tabernera' } : { ...leave, label: 'Salir a la calle' }] };
    }
    const trackingLabel = {
      '51:173,96,145,13': 'Reconocer los canales con Rastreo',
      '386:292,206,346': 'Reconocer la casa con Rastreo'
    }[`${run.scene}:${destinations}`];
    if (trackingLabel && /disciplina de rastreo/iu.test(scene.choices[0].label)) {
      const tracks = run.disciplines?.some(name => /^rastreo$/iu.test(name.trim()));
      return { ...scene, choices: tracks ?
        [{ ...scene.choices[0], label: trackingLabel }] : scene.choices.slice(1) };
    }
    if (run.scene === '17' && destinations === '47,73,112,128' && /disciplina de sexto sentido/iu.test(scene.choices[0].label)) {
      const senses = run.disciplines?.some(name => /^sexto sentido$/iu.test(name.trim()));
      return { ...scene, choices: senses ?
        [{ ...scene.choices[0], label: 'Examinar el cruce con Sexto sentido' }] : scene.choices.slice(1) };
    }
    if (run.scene === '112' && destinations === '133,64,116' && /disciplina de afinidad animal/iu.test(scene.choices[0].label)) {
      const affinity = run.disciplines?.some(name => /^afinidad animal$/iu.test(name.trim()));
      return { ...scene, choices: affinity ?
        [{ ...scene.choices[0], label: 'Reconocer el peligro con Afinidad animal' }] : scene.choices.slice(1) };
    }
    if (['241', '337'].includes(run.scene) && destinations === '365,225,272' && /sexto sentido/iu.test(scene.choices[0].label)) {
      const sensesIntent = run.disciplines?.some(name => /^sexto sentido$/iu.test(name.trim()));
      return { ...scene, choices: sensesIntent ?
        [{ ...scene.choices[0], label: 'Atender al Sexto sentido' }] : scene.choices.slice(1) };
    }
    if (run.scene === '335' && destinations === '204,268,390' && /sexto sentido/iu.test(scene.choices[0].label)) {
      const sensesDanger = run.disciplines?.some(name => /^sexto sentido$/iu.test(name.trim()));
      return { ...scene, choices: sensesDanger ?
        [{ ...scene.choices[0], label: 'Consultar el Sexto sentido' }] : scene.choices.slice(1) };
    }
    if (run.scene === '395' && destinations === '233,245,298' && /tri[aá]ngulo de piedra azul/iu.test(scene.choices[1].label)) {
      const [prism, triangle, force] = scene.choices;
      const usable = [
        ...(run.inventory.some(item => /^prisma$/iu.test(item.trim())) ? [{ ...prism, label: 'Desviar la luz con el Prisma' }] : []),
        ...(run.inventory.some(item => /^tri[aá]ngulo (?:azul de piedra|de piedra azul)$/iu.test(item.trim())) ?
          [{ ...triangle, label: 'Encajar el Triángulo Azul de Piedra' }] : [])
      ];
      return { ...scene, choices: usable.length ? usable : [{ ...force, label: 'Examinar cómo forzar la puerta' }] };
    }
    if (run.scene === '137' && destinations === '37,66,149' && /disciplina de rastreo o sexto sentido/iu.test(scene.choices[0].label)) {
      const recognizes = run.disciplines?.some(name => /^(?:rastreo|sexto sentido)$/iu.test(name.trim()));
      return { ...scene, choices: recognizes ?
        [{ ...scene.choices[0], label: 'Reconocer las entradas del palacio' }] : scene.choices.slice(1) };
    }
    if (run.scene === '19' && destinations === '137,49' && /tacha dos objetos.*excepto comida/iu.test(scene.choices[0].label)) {
      const [pay, leave] = scene.choices;
      return { ...scene, choices: desiertoTollOptions(run).length >= 2 ?
        [{ ...pay, label: 'Entregar dos objetos a los guardias', desiertoToll: true }, leave] : [leave] };
    }
    const price = {
      265: { destinations: '397,256', match: /darle una corona de oro/iu, cost: 1, label: 'Dar una corona a la mendiga' },
      276: { destinations: '326,202', match: /dar a la vieja 5 coronas de oro/iu, cost: 5, label: 'Pagar cinco coronas a Soushilla' },
      362: { destinations: '237,388', match: /encargar una copa de la deliciosa bebida/iu,
        printedPrice: /cada copa cuesta 1 corona/iu, cost: 1, label: 'Comprar una copa de jala · 1 corona' }
    }[run.scene];
    if (price && destinations === price.destinations && price.match.test(scene.choices[0].label) &&
        (!price.printedPrice || sectionContains(book, run.scene, price.printedPrice))) {
      const [pay, leave] = scene.choices;
      return { ...scene, choices: run.gold >= price.cost ?
        [{ ...pay, label: price.label, gold: -price.cost }, leave] : [leave] };
    }
    if (run.scene === '54' && destinations === '68,154,179' &&
        /si necesitas la hierba oede/iu.test(scene.choices[0].label)) {
      const needsOede = desiertoArmUnavailable(book, run);
      return { ...scene, choices: [
        { ...(needsOede ? scene.choices[0] : scene.choices[1]), label: needsOede ? 'Preguntar por la Hierba de Oede' : 'Entrar en la tienda' },
        scene.choices[2]
      ] };
    }
    if ((run.scene === '79' && destinations === '170,86,119' ||
        run.scene === '126' && destinations === '170,19,119') &&
        /disciplinas de camuflaje y caza/iu.test(scene.choices[0].label)) {
      const disciplines = run.disciplines?.map(name => name.trim().toLowerCase()) ?? [];
      const canEnter = disciplines.includes('camuflaje') && disciplines.includes('caza');
      return { ...scene, choices: canEnter ?
        [{ ...scene.choices[0], label: 'Entrar con Camuflaje y Caza' }] : scene.choices.slice(1) };
    }
    const starRoutes = (run.scene === '221' && destinations === '336,275') ||
      (['288', '382'].includes(run.scene) && destinations === '399,294');
    if (starRoutes && /medall[oó]n de la estrella de cristal/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: [receivedCrystalStar(run) ?
        { to: scene.choices[0].to, label: 'Reconocer al mago' } :
        { to: scene.choices[1].to, label: 'Observar al mago' }] };
    }
    if (run.scene === '312' && destinations === '210,354,371,232' &&
        sectionContains(book, '312', /si no posees ninguna de estas disciplinas, elige al azar/iu)) {
      const canDodge = run.disciplines?.some(name => /^(?:caza|sexto sentido)$/iu.test(name.trim()));
      return canDodge ? { ...scene, skipTableRoll: true, choices: [{ ...scene.choices[0], label: 'Esquivar el ataque' }] } :
        { ...scene, choices: scene.choices.slice(1) };
    }
    if (run.scene === '215' && destinations === '246,301,375') {
      const key = run.inventory.some(item => /^llave de cobre$/iu.test(item.trim()));
      return { ...scene, choices: [
        key ? { to: '246', label: 'Abrir con la Llave de Cobre' } : { to: '301', label: 'Trepar por encima de la puerta' },
        { to: '375', label: 'Volver al puente y atacar a los guardias' }
      ] };
    }
    if (['234', '246', '363'].includes(run.scene) && destinations === '220,352,391') {
      const tracks = run.disciplines?.some(name => /^rastreo$/iu.test(name.trim()));
      return { ...scene, choices: tracks ? [{ to: '220', label: 'Examinar los caminos con Rastreo' }] :
        [{ to: '352', label: 'Subir por la escalera' }, { to: '391', label: 'Seguir el sendero del jardín' }] };
    }
    if (run.scene === '391' && destinations === '242,222') {
      const warrior = (run.disciplines?.length ?? 0) >= 8;
      return { ...scene, choices: [warrior ? { to: '242', label: 'Reconocer a la figura con el rango de Guerrero' } :
        { to: '222', label: 'Ocultarte entre las ramas' }] };
    }
    if (run.scene === '396' && destinations === '266,322,360') {
      const sense = run.disciplines?.some(name => /^sexto sentido$/iu.test(name.trim()));
      return { ...scene, choices: [
        ...(sense ? [{ to: '266', label: 'Escuchar con Sexto Sentido' }] : []),
        { to: '322', label: 'Subir por la escalera de caracol' },
        { to: '360', label: 'Bajar por la escalera de caracol' }
      ] };
    }
    if (run.scene === '329' && destinations === '305,387') {
      const rope = run.inventory.some(item => kalteRope.test(item.trim()));
      return { ...scene, choices: [rope ? { to: '305', label: 'Descolgarte con la Cuerda' } :
        { to: '387', label: 'Salir a la plataforma' }] };
    }
    if (run.scene === '313' && destinations === '325,282') {
      const gear = [/^cerbatana$/iu, /^dardo somn[ií]fero$/iu];
      const canShoot = gear.every(pattern => run.inventory.some(item => pattern.test(item.trim())));
      return { ...scene, choices: [canShoot ? { to: '325', label: 'Preparar la Cerbatana y el Dardo Somnífero' } :
        { to: '282', label: 'Acercarte al centinela por el tejado' }] };
    }
    if (run.scene === '200' && book.scenes['201'] &&
        sectionContains(book, '200', /segunda parte de el desierto de las sombras/iu)) {
      return { ...scene, text: scene.text.filter(line => !/^comienza tu aventura en el n[uú]mero 201[.]?$/iu.test(line)),
        choices: [{ to: '201', label: 'Comenzar la segunda parte' }] };
    }
    if (run.scene === '30' && destinations === '62,152,124') {
      return { ...scene, choices: (run.disciplines?.length ?? 0) >= 7 ?
        [{ to: '62', label: 'Evaluar el riesgo con tu rango de Guardián' }] : scene.choices.slice(1) };
    }
    if (run.scene === '156' && destinations === '8,98') {
      const senses = [/^poder mental sobre la materia$/iu, /^sexto sentido$/iu];
      const canSenseCode = senses.every(pattern => run.disciplines?.some(name => pattern.test(name.trim())));
      return { ...scene, choices: canSenseCode ? [{ to: '8', label: 'Percibir la combinación con tus dos disciplinas' }] :
        [{ to: '98', label: 'Apartarte de la puerta' }] };
    }
    if (run.scene === '95' && destinations === '184,56') {
      const hasPower = run.disciplines?.some(name => /^poder mental sobre la materia$/iu.test(name.trim()));
      return { ...scene, choices: hasPower ? [{ to: '184', label: 'Distraer a los guardias con Poder Mental sobre la Materia' }] :
        [{ to: '56', label: 'Registrar el esquife' }] };
    }
    if (run.scene === '163' && destinations === '144,174,18') {
      const sixthSense = run.disciplines?.some(name => /^sexto sentido$/iu.test(name.trim()));
      return { ...scene, choices: [
        ...(sixthSense ? [{ to: '144', label: 'Confiar en el Sexto Sentido' }] : []),
        { to: '174', label: 'Atacar a los guardias' },
        { to: '18', label: 'Esperar en la celda' }
      ] };
    }
    if (run.scene === '122' && destinations === '136,26') {
      const hasKeys = run.inventory.some(item => /^llaves? de carcelero$/iu.test(item.trim()));
      return { ...scene, choices: hasKeys ? [{ to: '136', label: 'Abrir con las Llaves de Carcelero' }] :
        [{ to: '26', label: 'Examinar la cerradura' }] };
    }
  }
  if (book.id === 'ls-6' && book.mode === 'manual') {
    const denka = denkaChoices(scene, run);
    if (denka !== scene) return denka;
    const horse = quarlenHorseChoices(scene, run);
    if (horse !== scene) return horse;
    const approach = taunorApproach(scene, run);
    if (approach !== scene) return approach;
    const destinations = scene.choices?.map(choice => choice.to).join(',');
    const riddle = varettaRiddle(book, run);
    if (riddle) return varettaRiddleChoices(scene, riddle, run.gold);
    const joust = varettaJoust(scene, run);
    if (joust) return { ...scene, choices: [joust.choice] };
    if (run.scene === '76' && destinations === '336,138' && sectionContains(book, '76', /necesitas 2 coronas de oro como m[ií]nimo/iu)) {
      return { ...scene, choices: [
        ...(run.gold >= 2 ? [{ to: '336', label: 'Quedarte en la fonda' }] : []),
        { to: '138', label: 'Salir de la fonda' }
      ] };
    }
    const tournament = tournamentChoices(scene, run);
    if (tournament !== scene) return tournament;
    const streets = varettaStreetChoices(scene, run);
    if (streets !== scene) return streets;
    const lodging = varettaLodging(scene, run);
    if (lodging !== scene) return lodging;
    const ritual = cenerChoices(scene, run);
    if (ritual !== scene) return ritual;
    const voyage = sorenVoyage(scene, run);
    if (voyage !== scene) return voyage;
    const rhem = rhemChoices(scene, run);
    if (rhem !== scene) return rhem;
    const sewer = tekaroSewerChoices(scene, run);
    if (sewer !== scene) return sewer;
    const crypt = tekaroCryptChoices(scene, run);
    if (crypt !== scene) return crypt;
    if (run.scene === '73' && destinations === '173,337,191' && /medicina/iu.test(scene.choices[0].label)) {
      const cures = run.disciplines?.some(name => /^medicina$/iu.test(name.trim()));
      return { ...scene, choices: cures ? [{ ...scene.choices[0], label: 'Acercarte con Medicina' }] : scene.choices.slice(1) };
    }
    if ((run.scene === '27' && destinations === '273,304,146' || run.scene === '273' && destinations === '304,146,160') &&
        scene.choices.some(choice => choice.to === '304' && /3 coronas de oro/iu.test(choice.label))) {
      return { ...scene, choices: scene.choices.flatMap(choice => choice.to !== '304' ? [choice] :
        run.gold >= 3 ? [{ ...choice, label: 'Comprar el Cess · 3 coronas', gold: -3 }] : []) };
    }
    if (run.scene === '96' && destinations === '49,221' && /si tienes un cess/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: run.inventory.some(item => amoryPass.test(item.trim())) ?
        [{ ...scene.choices[0], label: 'Mostrar el Cess' }] : [{ ...scene.choices[1], label: 'Hablar con el guardia' }] };
    }
    if ((run.scene === '146' && destinations === '96,247' || run.scene === '191' && destinations === '102') &&
        (!run.endurance || mealOptions(book, run).length)) {
      return { ...scene, choices: [] };
    }
    if (run.scene === '247' && destinations === '206,13,102' && /disciplina del magnakai de adivinaci[oó]n/iu.test(scene.choices[0].label)) {
      const sensesDanger = run.disciplines?.some(name => /^adivinaci[oó]n$/iu.test(name.trim()));
      const [warning, ...other] = scene.choices;
      return { ...scene, choices: sensesDanger ? [{ ...warning, label: 'Reconocer el peligro con Adivinación' }, ...other] : other };
    }
    if (run.scene === '220' && destinations === '73' && sectionContains(book, '220', /descontar de tu carta de acci[oó]n las coronas que eches/iu)) {
      return { ...scene, donation: true };
    }
    if (run.scene === '127' && destinations === '233,6' && /camino de los invasores/iu.test(scene.choices[0].label)) {
      return { ...scene, choices: run.visitedInvasionRoadCabin ?
        [{ ...scene.choices[0], label: 'Reconocer al anciano de la cabaña' }] :
        [{ ...scene.choices[1], label: 'Escuchar al anciano' }] };
    }
    if (run.scene === '320' && destinations === '195,226,127' &&
        /sentido de (?:la )?orientaci[oó]n o adivinaci[oó]n/iu.test(scene.choices[0].label)) {
      const warned = run.disciplines?.some(name => /^(?:sentido de (?:la )?orientaci[oó]n|adivinaci[oó]n)$/iu.test(name.trim()));
      const [listen, ...other] = scene.choices;
      return { ...scene, choices: warned ? [{ ...listen, label: 'Escuchar desde la puerta con tu disciplina' }, ...other] : other };
    }
    if (run.scene === '165' && destinations === '16,262' && sectionContains(book, '165', /cuesta 5 coronas de oro/iu)) {
      const leave = { ...scene.choices[1], label: 'Rechazar el precio del mapa' };
      return { ...scene, choices: run.gold >= 5 ?
        [{ ...scene.choices[0], label: 'Comprar el Mapa de Varetta · 5 coronas', gold: -5 }, leave] : [leave] };
    }
    if (run.scene === '199' && destinations === '245,253' && !run.gold) {
      return { ...scene, choices: [{ ...scene.choices[1], label: 'Ir al mostrador' }] };
    }
    if (['299', '316', '347'].includes(run.scene) && /^114,(?:161,282|282,161)$/u.test(destinations) &&
        /arte de cazar/iu.test(scene.choices[0].label)) {
      const aware = run.disciplines?.some(name => /^arte de cazar$/iu.test(name.trim()));
      return { ...scene, choices: aware ? [{ to: '114', label: 'Reaccionar con Arte de Cazar' }] :
        [...(run.gold ? [{ to: '161', label: 'Entregar todas las coronas' }] : []),
          { to: '282', label: 'Defenderte de los ladrones' }] };
    }
    if (run.scene === '169' && destinations === '65,222,285' &&
        /c[ií]rculo de fuego/iu.test(scene.choices[0].label)) {
      const [circle, defend, descend] = scene.choices;
      const counterattack = hasMagnakaiCircle(run.disciplines, 'fuego') ?
        { ...circle, label: 'Contraatacar con el Círculo de Fuego' } : { ...defend, label: 'Mantenerte firme y defenderte' };
      return { ...scene, choices: [counterattack, descend] };
    }
    if (run.scene === '222' && destinations === '106' && !run.endurance) {
      return { ...scene, choices: [] };
    }
    if (run.scene === '272' && destinations === '342,100,250' && /disciplina del magnakai de medicina/iu.test(scene.choices[2].label)) {
      const knowsMedicine = run.disciplines?.some(name => /^medicina$/iu.test(name.trim()));
      const [chapel, road, plants] = scene.choices;
      return { ...scene, choices: [chapel, road,
        ...(knowsMedicine ? [{ ...plants, label: 'Reconocer las plantas con Medicina' }] : [])] };
    }
    if (run.scene === '253' && destinations === '35,54' &&
        sectionContains(book, '253', /una habitaci[oó]n por una noche cuesta 2 coronas de oro, m[aá]s 1 corona/iu)) {
      const room = run.gold >= 3;
      const cost = room ? 3 : 0;
      const to = room ? '35' : '54';
      const lodging = room ? 'Dormir en la habitación' : 'Dormir en la cuadra';
      const packed = run.backpackLost ? [] : packedMealOptions(run);
      return { ...scene, choices: [
        ...(run.gold > cost ? [{ to, gold: -(cost + 1), label: `Cenar y ${lodging.toLowerCase()} · ${cost + 1} ${room ? 'coronas' : 'corona'}` }] : []),
        ...packed.map(({ id, label }) => ({ to, gold: -cost, packedMeal: id,
          label: `${label} y ${lodging.toLowerCase()}${room ? ' · 3 coronas' : ''}` })),
        { to, gold: -cost, endurance: -3, label: `${lodging} sin cenar${room ? ' · 3 coronas' : ''} · −3 resistencia` }
      ] };
    }
  }
  if (book.id === 'ls-6' && book.mode === 'manual' && run.scene === '9' &&
      sectionContains(book, '9', /diez coronas de oro le convertir[aá]n/iu)) {
    return { ...scene, choices: scene.choices.map(choice => choice.to === '332' ?
      { ...choice, label: 'Pagar el soborno, paga diez coronas' } : choice) };
  }
  if (book.id === 'ls-6' && book.mode === 'manual' && run.scene === '5' &&
      scene.choices?.map(choice => choice.to).join(',') === '141,210' && sectionContains(book, '141', quarlenTournamentFee)) {
    const enter = { ...scene.choices[0], label: 'Entrar en el torneo · 2 coronas' };
    const proceed = { ...scene.choices[1], label: 'Seguir hacia Taunor' };
    return { ...scene, choices: run.gold >= 2 ? [enter, proceed] : [proceed] };
  }
  if (book.id === 'ls-6' && book.mode === 'manual' && run.scene === '332' &&
      scene.choices?.map(choice => choice.to).join(',') === '91,346,172,232') {
    const canDine = run.gold >= 5;
    const canStay = canDine || (run.gold >= 3 && !run.backpackLost && hasMeal(run.inventory));
    return { ...scene, choices: scene.choices.flatMap(choice => {
      if (choice.to === '172') return canDine ? [{ ...choice, label: 'Cenar y tomar habitación · 5 coronas' }] : [];
      if (choice.to === '232') return canStay ? [{ ...choice, label: 'Tomar una habitación · 3 coronas' }] : [];
      if (choice.to === '91') return canStay ? [] : [{ ...choice, label: 'Buscar otra forma de alojarte' }];
      return [choice];
    }) };
  }
  if (book.id === 'ls-6' && book.mode === 'manual' && run.scene === '232' && run.quarlenBillTurn === run.turn) {
    return { ...scene, choices: scene.choices.filter(choice =>
      choice.to === '328' ? run.gold >= 2 : choice.to !== '219' || (!run.backpackLost && hasMeal(run.inventory))) };
  }
  if (book.id === 'ls-4' && run.scene === '67' && scene.choices?.map(choice => choice.to).join(',') === '292,242,263,278') {
    const hasSword = run.inventory.some(item => sunSword.test(item.trim()));
    return { ...scene, skipTableRoll: hasSword, choices: hasSword ?
      [{ ...scene.choices[0], label: 'Desenvainar la Espada del Sol' }] :
      scene.choices.slice(1).map(choice => ({ ...choice, label: 'Intentar esquivar el disco' })) };
  }
  if (book.id === 'ls-4' && book.mode === 'manual') {
    const destinations = scene.choices?.map(choice => choice.to).join(',');
    if (['29', '270'].includes(run.scene) && destinations === (run.scene === '29' ? '168,246,183' : '29,168,246,183') &&
        scene.choices.some(choice => /esfera de fuego/iu.test(choice.label))) {
      const { orb, torch } = maakenLight(run.inventory);
      const lighting = [
        ...(run.scene === '270' && torch ? [{ to: '29', label: 'Encender una antorcha' }] : []),
        ...(orb ? [{ to: '168', label: 'Iluminar la bóveda con la Esfera de Fuego' }] : [])
      ];
      return { ...scene, choices: [
        ...(lighting.length ? lighting : [{ to: '246', label: 'Avanzar a oscuras' }]),
        { to: '183', label: 'Salir hacia la puerta de la cripta' }
      ] };
    }
    if (['168', '246'].includes(run.scene) && destinations === '34,85' &&
        /(?:espada del sol|sommerswerd)/iu.test(scene.choices[0].label)) {
      const sword = run.inventory.some(item => sunSword.test(item.trim()));
      return { ...scene, choices: run.endurance > 0 ? [sword ?
        { to: '34', label: 'Desenvainar la Espada del Sol' } : { to: '85', label: 'Hacer frente al atacante' }] : [] };
    }
    if (['70', '258'].includes(run.scene) && destinations === (run.scene === '70' ? '305,49,159' : '305,159,49') &&
        /medall[oó]n de [óo]nice/iu.test(scene.choices[0].label)) {
      const medal = run.inventory.some(item => /^medall[oó]n de [óo]nice$/iu.test(item.trim()));
      const camouflage = (run.disciplines?.length ?? 0) >= 7 &&
        run.disciplines.some(name => /^camuflaje$/iu.test(name.trim()));
      return { ...scene, choices: [
        ...(medal ? [{ to: '305', label: 'Mostrar el Medallón de Ónice' }] : []),
        ...(run.scene === '258' || (!medal && !camouflage) ? [{ to: '159', label: 'Ocultarte entre las mieses' }] : []),
        ...(camouflage ? [{ to: '49', label: 'Avanzar con Camuflaje como Guardián' }] : [])
      ] };
    }
    if (run.scene === '296' && destinations === '122,274' && /sommerswerd/iu.test(scene.choices[0].label)) {
      const sword = run.inventory.some(item => sunSword.test(item.trim()));
      return { ...scene, choices: [sword ? { to: '122', label: 'Alzar la Sommerswerd' } :
        { to: '274', label: 'Preparar tu ataque' }] };
    }
    if (['73', '274'].includes(run.scene) && destinations === '283,325' && /frasco de agua santa/iu.test(scene.choices[0].label)) {
      const flask = run.inventory.some(item => holyWater.test(item.trim()));
      return { ...scene, choices: [flask ? { to: '283', label: 'Arrojar el Frasco de Agua Santa' } :
        { to: '325', label: 'Combatir a Barraka' }] };
    }
    if (['209', '344'].includes(run.scene) && destinations === '111,43' &&
        /nivel de entrenamiento de aspirante/iu.test(scene.choices[0].label)) {
      const trained = (run.disciplines?.length ?? 0) >= 6;
      const choice = scene.choices[trained ? 0 : 1];
      return { ...scene, choices: [{ ...choice, label: trained ? 'Actuar con tu rango de Aspirante' : 'Hacer frente al jinete' }] };
    }
    if (run.scene === '318' && destinations === '279,57' && /pergamino/iu.test(scene.choices[0].label)) {
      const hasScroll = run.inventory.some(item => /^pergamino$/iu.test(item.trim()));
      const choice = scene.choices[hasScroll ? 0 : 1];
      return { ...scene, choices: [{ ...choice, label: hasScroll ? 'Leer el pergamino' : 'Seguir escuchando' }] };
    }
    if (['57', '279'].includes(run.scene) && destinations === '327,289' &&
        /espada del capit[aá]n/iu.test(scene.choices[0].label)) {
      const hasSword = run.inventory.some(item => abismoCaptainsSword.test(item.trim()));
      const choice = scene.choices[hasSword ? 0 : 1];
      return { ...scene, choices: [{ ...choice, label: hasSword ? 'Ofrecer la espada al capitán' : 'Acompañar al capitán' }] };
    }
    if (run.scene === '327' && destinations === '289' && sectionContains(book, '327', /sacas la espada y se la ofreces al capit[aá]n/iu)) {
      const sword = run.inventory.find(item => abismoCaptainsSword.test(item.trim()));
      if (sword) return { ...scene, choices: [{ ...scene.choices[0], drop: [sword] }] };
    }
    if (run.scene === '289' && destinations === '255,5,86' && /nivel de entrenamiento de guerrero/iu.test(scene.choices[0].label)) {
      const trained = (run.disciplines?.length ?? 0) >= 8;
      const labels = ['Evaluar la situación como Guerrero', 'Ayudar al capitán', 'Reunir a los defensores'];
      return { ...scene, choices: scene.choices.map((choice, index) => ({ ...choice, label: labels[index] }))
        .filter((_, index) => index > 0 || trained) };
    }
    if (run.scene === '113' && destinations === '166,14,316,232' && /guerrero del kai/iu.test(scene.choices[0].label)) {
      const labels = ['Evaluar el riesgo como Guerrero del Kai', 'Sorprender a los bandidos',
        'Cruzar por las rocas sin ser visto', 'Seguir la orilla'];
      const trained = (run.disciplines?.length ?? 0) >= 8;
      return { ...scene, choices: scene.choices.map((choice, index) => ({ ...choice, label: labels[index] }))
        .filter((_, index) => trained === (index === 0)) };
    }
    if (run.scene === '173' && destinations === '275,143,179' && /sommerswerd/iu.test(scene.choices[0].label)) {
      const hasSword = run.inventory.some(item => sunSword.test(item.trim()));
      return { ...scene, skipTableRoll: hasSword, choices: hasSword ?
        [{ ...scene.choices[0], label: 'Cortar el puntal con la Sommerswerd' }] : scene.choices.slice(1) };
    }
    if (run.scene === '143' && destinations === '87,230') {
      return { ...scene, choices: [{ ...scene.choices[0], label: 'Eludir el segundo combate' },
        { ...scene.choices[1], label: 'Seguir tras vencer a los dos guardianes' }] };
    }
    if (['87', '224'].includes(run.scene) && destinations === '60,199,208' &&
        /sexto sentido.*rastreo/iu.test(scene.choices[0].label)) {
      const alerted = run.disciplines?.some(name => /^(?:sexto sentido|rastreo)$/iu.test(name.trim()));
      return { ...scene, choices: alerted ? [{ ...scene.choices[0], label: 'Tomar el paso que indica el Kai' }] :
        [{ ...scene.choices[1], label: 'Tomar el ramal izquierdo' }, { ...scene.choices[2], label: 'Tomar el ramal derecho' }] };
    }
    if (run.scene === '335' && destinations === '35,317,147' && /camuflaje/iu.test(scene.choices[0].label)) {
      const tactics = [
        ...(run.disciplines?.some(name => /^camuflaje$/iu.test(name.trim())) ?
          [{ ...scene.choices[0], label: 'Acercarte con Camuflaje' }] : []),
        ...(run.disciplines?.some(name => /^poder mental sobre la materia$/iu.test(name.trim())) ?
          [{ ...scene.choices[1], label: 'Distraer al guardián con Poder Mental' }] : [])
      ];
      return { ...scene, choices: tactics.length ? tactics : [{ ...scene.choices[2], label: 'Atacar por sorpresa' }] };
    }
    if ((run.scene === '123' && destinations === '315') || (run.scene === '117' && destinations === '22,99,256')) {
      const { orb, torch } = maakenLight(run.inventory);
      const crossing = run.scene === '117';
      const [lit, ...dark] = scene.choices;
      const lights = [
        ...(orb ? [{ ...lit, label: 'Usar la Esfera de Fuego' }] : []),
        ...(torch ? [{ ...lit, label: crossing ? 'Encender otra Antorcha' : 'Encender una Antorcha y entrar', drop: [torch] }] : [])
      ];
      if (lights.length) return { ...scene, skipTableRoll: crossing, choices: lights };
      if (crossing) return { ...scene, choices: dark.map(choice => ({ ...choice, label: 'Tantear la pasarela a oscuras' })) };
    }
    if (run.scene === '54' && destinations === '4,65,201') {
      const trained = (run.disciplines?.length ?? 0) >= 8 && run.disciplines.some(name => /^curaci[oó]n$/iu.test(name.trim()));
      return { ...scene, choices: trained ? [{ ...scene.choices[0], label: 'Reconocer los hongos y rodearlos' }] : scene.choices.slice(1).map((choice, index) =>
        ({ ...choice, label: index === 0 ? 'Pasar entre los hongos' : 'Probar uno de los hongos' })) };
    }
  }
  if (book.id === 'ls-4' && run.scene === '324' && mealOptions(book, run).length) {
    const meal = scene.text.find(text => /debes hacer una comida antes de dormir/iu.test(text));
    return { ...scene, text: [meal.split(/\s+Llevas un par de horas/iu)[0]], choices: [] };
  }
  if (book.id === 'ls-4' && book.mode === 'manual' && ['154', '211', '312', '345'].includes(run.scene) &&
      sectionContains(book, run.scene, /tabla de la suerte/iu)) {
    return { ...scene, rollAction: 'Tirar y continuar', choices: scene.choices.map(choice => ({
      ...choice, rollResult: choice.to === '51' ? 'Divisas una bandada sobre la colina' : 'Llegas al cruce de caminos'
    })) };
  }
  if (book.id === 'ls-4' && book.mode === 'manual' && run.scene === '253' &&
      sectionContains(book, '253', /rango de Guerrero del Kai/iu)) {
    const destination = (run.disciplines?.length ?? 0) >= 8 ? '72' : '135';
    return { ...scene, choices: scene.choices.filter(choice => choice.to === destination).map(choice =>
      ({ ...choice, label: destination === '72' ? 'Dividir la compañía' : 'Decidir cómo escapar' })) };
  }
  if (book.id === 'ls-4' && book.mode === 'manual' && run.scene === '95' &&
      sectionContains(book, '95', /mostrarle tu insignia/iu)) {
    return { ...scene, choices: scene.choices.map(choice => choice.to === '195' ?
      { ...choice, label: 'Mostrar la insignia', requires: ['Insignia'] } : choice) };
  }
  if (isKalte(book) && run.scene === '3' && sectionContains(book, '3', /descubres una llave de plata/iu)) {
    return { ...scene, choices: scene.choices.map(choice => choice.to === '280' ?
      { ...choice, label: 'Recoger la Llave de Plata', take: [] } : choice) };
  }
  if (isKalte(book) && run.scene === '26' && sectionContains(book, '26', /brazalete completamente liso/iu)) {
    return { ...scene, choices: scene.choices.map(choice => choice.to === '187' ?
      { ...choice, label: 'Ponerte el Brazalete de Oro', take: ['Brazalete de Oro'] } : choice) };
  }
  if (isKalte(book) && ['50', '349'].includes(run.scene) && sectionContains(book, run.scene, /^\u00bfhas descubierto.*piedra centelleante/iu)) {
    const hasCrystal = run.inventory.some(item => /^piedra centelleante$/iu.test(item.trim()));
    return { ...scene, text: [], choices: [
      hasCrystal ? { to: '139', label: 'Averiguar qué le ocurre a la piedra' } :
        { to: run.scene === '50' ? '189' : '97', label: 'Proseguir por el corredor' }
    ] };
  }
  if (isKalte(book) && run.scene === '139' && scene.choices?.map(choice => choice.to).join(',') === '116,239' &&
      sectionContains(book, '139', /bajo el bolsillo donde guardaste la piedra centelleante/iu)) {
    return { ...scene, choices: [run.inventory.some(item => kalteRedPotion.test(item.trim())) ?
      { to: '116', label: 'Aplicar la Poción Roja de Laumspur' } : { to: '239', label: 'Seguir con la piedra maldita' }] };
  }
  if (isKalte(book) && run.scene === '54' && sectionContains(book, '54', /no romper el cuello del frasco/iu)) {
    return { ...scene, text: scene.text.filter(line => !/^elige al azar/iu.test(line)) };
  }
  if (isKalte(book) && run.scene === '94' && scene.choices?.[0]?.to === '176' &&
      sectionContains(book, '94', /entre 7 y 9, el agua helada/iu)) {
    const text = scene.text.filter(line => !/^(?:elige al azar|si obtienes un n[uú]mero)/iu.test(line));
    if (run.endurance === 0) text.push('El agua helada paraliza tus brazos. El frío acaba por vencerte.');
    return { ...scene, text, choices: [{ ...scene.choices[0], label: 'Alcanzar la orilla', endurance: -3 }] };
  }
  if (isKalte(book) && run.scene === '88' && sectionContains(book, '88', /los colmillos atraviesan la chaqueta/iu)) {
    const text = scene.text.filter(line => !/^(?:si pierdes alg[uú]n punto|por el contrario, si escoges el n[uú]mero)/iu.test(line));
    if (!run.endurance && run.bookCombat?.turn === run.turn && run.bookCombat.last.venomRoll === 9) {
      text.push('Los colmillos atraviesan la chaqueta. El veneno del Javek te paraliza y caes hacia el abismo.');
    }
    return { ...scene, text };
  }
  if (isKalte(book) && run.scene === '97' && scene.choices?.map(choice => choice.to).join(',') === '24,152,208' && run.gold === 0) {
    return { ...scene, choices: scene.choices.filter(choice => choice.to !== '152') };
  }
  if (isKalte(book) && run.scene === '107' && scene.choices?.map(choice => choice.to).join(',') === '202,284,138' &&
      sectionContains(book, '107', /son kalkoths, depredadores salvajes/iu)) {
    return { ...scene, choices: [
      run.baknarOil ? { to: '202', label: 'Seguir con la piel untada en grasa de Baknar' } :
        { to: '284', label: 'Esquivarlos y volver al otro túnel' },
      scene.choices[2]
    ] };
  }
  if (isKalte(book) && run.scene === '152' && sectionContains(book, '152', /arrojando unas coronas de oro/iu)) {
    return { ...scene, text: scene.text.filter(line => !/^antes de nada, determina el n[uú]mero de coronas/iu.test(line)) };
  }
  if (isKalte(book) && run.scene === '181' && scene.choices?.map(choice => choice.to).join(',') === '152,208,189') {
    return { ...scene, choices: [
      ...(run.gold ? [{ to: '152', label: 'Volver a intentar distraer al guardia' }] : []),
      { to: '208', label: 'Atacar al guardia' }, { to: '189', label: 'Volver al cruce y tomar el túnel del oeste' }
    ] };
  }
  if (isKalte(book) && run.scene === '319' && run.last?.from === '152' && run.last.automatic) {
    return { ...scene, text: scene.text.map(line => line.replace(/\s*no olvides restar el n[uú]mero de coronas[^.]+[.]?/iu, '')) };
  }
  if (isKalte(book) && ['250', '268'].includes(run.scene) &&
      scene.choices?.some(choice => /cementerio de los ancianos/iu.test(choice.label))) {
    const recollect = run.scene === '250' ? '77' : '177';
    return { ...scene, choices: [run.visitedCemetery ? { to: recollect, label: 'Recordar el olor del cementerio' } :
      { to: '10', label: 'Dejar la poción y examinar otro frasco' }] };
  }
  if (isKalte(book) && ['70', '151'].includes(run.scene) && scene.choices?.map(choice => choice.to).join(',') === '209,339' &&
      /(?:aceite|grasa) de baknar/iu.test(scene.choices[0].label)) {
    return { ...scene, choices: [run.baknarOil ? { to: '209', label: 'Seguir con la protección del aceite de Baknar' } :
      { to: '339', label: 'Adentrarte en la ventisca' }] };
  }
  if (isKalte(book) && run.scene === '157' && scene.choices?.[0]?.to === '301' &&
      sectionContains(book, '157', /se queden dormidos tras su comida/iu)) {
    return { ...scene, choices: [{ to: '301', label: 'Seguir a Loi-Kymar' }] };
  }
  if (isKalte(book) && run.scene === '170' && scene.choices?.map(choice => choice.to).join(',') === '304,175' &&
      sectionContains(book, '170', /la verdadera identidad del mercader/iu)) {
    const sword = run.inventory.some(item => sunSword.test(item.trim()));
    return { ...scene, choices: [sword ? { to: '304', label: 'Desenvainar la Espada del Sol' } :
      { to: '175', label: 'Defenderte del Helghast' }] };
  }
  if (isKalte(book) && run.scene === '169' && scene.choices?.map(choice => choice.to).join(',') === '41,265' &&
      sectionContains(book, '169', /peque[ñn]o hueco triangular/iu)) {
    const key = run.inventory.some(item => /^tri[aá]ngulo azul de piedra$/iu.test(item.trim()));
    return { ...scene, choices: [key ? { to: '41', label: 'Encajar el Triángulo Azul de Piedra' } :
      { to: '265', label: 'Apartarte de la puerta' }] };
  }
  if (kalteSledSuppliesPending(book, run)) {
    const departure = scene.text.findIndex(line => /^dyce se ofrece voluntario/iu.test(line));
    if (departure > 0) return { ...scene, text: scene.text.slice(0, departure), choices: [] };
  }
  if (isKalte(book) && run.scene === '223' && sectionContains(book, '223', /el trineo contiene el material que se indica/iu)) {
    const departure = scene.text.findIndex(line => /^dyce se ofrece voluntario/iu.test(line));
    if (departure > 0) return { ...scene, text: scene.text.slice(departure) };
  }
  if (isKalte(book) && run.scene === '227' && scene.choices?.map(choice => choice.to).join(',') === '102,334,299' &&
      sectionContains(book, '227', /los botones de piedra sobresalen/iu)) {
    const useMind = run.disciplines?.some(name => /^poder mental sobre la materia$/iu.test(name.trim()));
    const action = useMind ? 'Hundir' : 'Pulsar';
    return { ...scene, choices: [
      { to: '102', label: `${action} primero el botón izquierdo` },
      { to: '334', label: `${action} primero el botón derecho` },
      { to: '299', label: `${action} los dos botones a la vez` }
    ] };
  }
  if (isKalte(book) && run.scene === '229' && scene.choices?.map(choice => choice.to).join(',') === '46,88' &&
      sectionContains(book, '229', /es un javek/iu)) {
    const hasOrb = run.inventory.some(item => fireOrb.test(item.trim()));
    return { ...scene, choices: [hasOrb ? { to: '46', label: 'Abrir la Esfera de Fuego' } :
      { to: '88', label: 'Hacer frente al Javek' }] };
  }
  if (isKalte(book) && run.scene === '274' && scene.choices?.map(choice => choice.to).join(',') === '131,227,306' &&
      sectionContains(book, '274', /dos botones de piedra/iu)) {
    const senses = run.disciplines?.some(name => /^sexto sentido$/iu.test(name.trim()));
    return { ...scene, choices: [
      ...(senses ? [{ to: '131', label: 'Usar Sexto Sentido' }] : []),
      { to: '227', label: 'Examinar los botones' },
      scene.choices[2]
    ] };
  }
  if (isKalte(book) && run.scene === '277' && scene.choices?.map(choice => choice.to).join(',') === '142,32' &&
      sectionContains(book, '277', /una gran roca plateada que sobresale/iu)) {
    const armed = run.inventory.some(item => isWeapon(item) || sunSword.test(item.trim()));
    return { ...scene, choices: [armed ? { to: '142', label: 'Intentar derribar la roca con un arma' } :
      { to: '32', label: 'Enfrentarte a los Kalkoths' }] };
  }
  if (isKalte(book) && run.scene === '290' && scene.choices?.map(choice => choice.to).join(',') === '341,124,264' &&
      sectionContains(book, '290', /arcada envuelta en jirones de bruma/iu)) {
    const disciplines = new Set(run.disciplines?.map(name => name.trim().toLowerCase()).filter(Boolean));
    const senses = disciplines.has('sexto sentido');
    const to = senses ? (disciplines.size >= 7 ? '341' : '124') : '264';
    return { ...scene, choices: [{ to, label: senses ? 'Guiarte por Sexto Sentido' : 'Atravesar el arco entre la bruma' }] };
  }
  if (isKalte(book) && run.scene === '247' && scene.choices?.map(choice => choice.to).join(',') === '118,30' &&
      sectionContains(book, '247', /el viejo levanta lentamente la cabeza/iu)) {
    return { ...scene, choices: [
      ...(run.inventory.some(item => kalteRope.test(item.trim())) ? [{ to: '118', label: 'Echarle la cuerda al prisionero' }] : []),
      { to: '30', label: 'Seguir por el corredor' }
    ] };
  }
  if (isKalte(book) && run.scene === '299' && sectionContains(book, '299', altarDischarge)) {
    const safe = kalteDeflectsAltar(book, run);
    return { ...scene, text: scene.text.map(line => !altarDischarge.test(line) ? line : safe ?
      line.replace(/^.*?Si, por el contrario, dominas la Disciplina Kai de Poder Mental sobre la Materia,\s*/iu, '')
        .replace(/^\p{Ll}/u, letter => letter.toUpperCase()) :
      line.replace(/^Si no dominas la Disciplina Kai de Poder Mental sobre la Materia,\s*/iu, '')
        .replace(/^\p{Ll}/u, letter => letter.toUpperCase()).replace(/\s*Si, por el contrario, dominas.*$/iu, '')) };
  }
  if (isKalte(book) && run.scene === '206' && scene.choices?.map(choice => choice.to).join(',') === '74,183,161' &&
      sectionContains(book, '206', /te tuerces un tobillo al caer/iu)) {
    const camouflaged = run.disciplines?.some(name => /^camuflaje$/iu.test(name.trim()));
    return { ...scene, choices: [camouflaged ? { to: '74', label: 'Ocultarte con Camuflaje' } :
      { to: '183', label: 'Correr hacia el corredor del norte' }, { to: '161', label: 'Atacar antes de que dé la alarma' }] };
  }
  if (isKalte(book) && run.scene === '210' && scene.choices?.map(choice => choice.to).join(',') === '316,236,215' &&
      sectionContains(book, '210', /una espada de hueso incrustada de dientes/iu)) {
    const sense = run.disciplines?.some(name => /^sexto sentido$/iu.test(name.trim()));
    return { ...scene, choices: sense ? [{ to: '316', label: 'Examinar el Brazalete con Sexto Sentido' }] :
      [{ to: '236', label: 'Ponerte el Brazalete de Oro' }, { to: '215', label: 'Dejar el Brazalete y continuar' }] };
  }
  if (isKalte(book) && run.scene === '236' && scene.choices?.map(choice => choice.to).join(',') === '345,9' &&
      sectionContains(book, '236', /al cerrarse el broche del brazalete/iu)) {
    const defense = run.disciplines?.some(name => /^defensa ps[ií]quica$/iu.test(name.trim()));
    return { ...scene, choices: [defense ? { to: '345', label: 'Resistir con Defensa Psíquica' } :
      { to: '9', label: 'Resistir el ataque mental' }] };
  }
  if (isKalte(book) && run.scene === '330' && scene.choices?.map(choice => choice.to).join(',') === '100,148,61' &&
      sectionContains(book, '330', /escalera de caracol/iu)) {
    const rope = run.inventory.some(item => kalteRope.test(item.trim()));
    return { ...scene, choices: [rope ? { to: '100', label: 'Bajar por la cuerda para capturarlo' } :
      { to: '148', label: 'Volver por la escalera de caracol' }, { to: '61', label: 'Examinar la puerta de la galería' }] };
  }
  if (isKalte(book) && run.scene === '187' && scene.choices?.map(choice => choice.to).join(',') === '258,93' &&
      sectionContains(book, '187', /al cerrar en torno a tu mu[ñn]eca/iu)) {
    const choice = run.disciplines?.some(name => /^defensa ps[ií]quica$/iu.test(name.trim())) ?
      { to: '258', label: 'Resistir con Defensa Psíquica' } : { to: '93', label: 'Resistir el ataque mental' };
    return { ...scene, choices: [choice] };
  }
  if (isKalte(book) && run.scene === '190' && scene.choices?.map(choice => choice.to).join(',') === '348,27,314' &&
      sectionContains(book, '190', /un viento del oeste que presagia una tempestad nocturna/iu)) {
    const knows = run.disciplines?.some(name => /^(?:rastreo|sexto sentido)$/iu.test(name.trim()));
    return { ...scene, choices: knows ? [{ to: '348', label: 'Localizar un refugio con tu disciplina' }] :
      [{ to: '27', label: 'Buscar refugio al norte' }, { to: '314', label: 'Buscar refugio al sur' }] };
  }
  if (isKalte(book) && run.scene === '192' && scene.choices?.map(choice => choice.to).join(',') === '267,44' &&
      !scene.text.length && /piedra centelleante/iu.test(scene.choices[0].label)) {
    const hasStone = run.inventory.some(item => /^piedra centelleante$/iu.test(item.trim()));
    return { ...scene, choices: [hasStone ? { to: '267', label: 'Mostrarle la Piedra Centelleante' } :
      { to: '44', label: 'Seguir a Loi-Kymar' }] };
  }
  if (isKalte(book) && run.scene === '296' && scene.choices?.[0]?.to === '173' &&
      sectionContains(book, '296', /al final del tercero, los guardianes se desplomar[aá]n/iu)) {
    const won = run.bookCombat?.scene === run.scene && run.bookCombat.turn === run.turn && run.bookCombat.enemyEndurance === 0;
    return { ...scene, text: won ? scene.text : scene.text.filter(line =>
      !/^(?:si sigues vivo, al finalizar el combate|vuestra alegr[ií]a es grande)/iu.test(line)) };
  }
  if (isKalte(book) && run.scene === '171' && scene.choices?.map(choice => choice.to).join(',') === '311,10' &&
      sectionContains(book, '171', /hueles el l[ií]quido naranja/iu)) {
    const knows = run.disciplines?.some(name => /^(?:sexto sentido|dominio en el manejo de (?:las )?armas)$/iu.test(name.trim()));
    return { ...scene, choices: [knows ? { to: '311', label: 'Reconocer el líquido naranja' } :
      { to: '10', label: 'Dejar la poción y escoger otra' }] };
  }
  if (isKalte(book) && run.scene === '173' && scene.choices?.map(choice => choice.to).join(',') === '34,164,200' &&
      sectionContains(book, '173', /la sala del trono de brumalmarc/iu)) {
    const effigy = run.inventory.some(item => /^(?:efigie de piedra|esfinge(?: de piedra)?)$/iu.test(item.trim()));
    const sword = run.inventory.some(item => sunSword.test(item.trim()));
    return { ...scene, choices: [effigy ? { to: '34', label: 'Usar la Efigie de Piedra' } :
      sword ? { to: '164', label: 'Combatir con la Espada del Sol' } : { to: '200', label: 'Enfrentarte al Akraa’Neonor' }] };
  }
  if (isKalte(book) && run.scene === '272' && scene.choices?.map(choice => choice.to).join(',') === '213,143,58' &&
      sectionContains(book, '272', /brota un cono de escarcha/iu)) {
    const text = scene.text.map(line => line.replace(/\s*si no la posees, elige al azar[^.]*[.]?/iu, '')).filter(Boolean);
    if (run.inventory.some(item => sunSword.test(item.trim()))) {
      return { ...scene, text, choices: [{ to: '213', label: 'Enfrentar la escarcha con la Espada del Sol' }] };
    }
    return { ...scene, text: [...text, 'Elige al azar un número en la Tabla de la Suerte.'],
      rollAction: 'Intentar cruzar antes de que ceda el puente',
      choices: [{ to: '143', label: 'Si sale entre el 0 y el 3, salta.', rollResult: 'La escarcha derrumba el puente' },
        { to: '58', label: 'Si sale entre el 4 y el 9, corre.', rollResult: 'Llegas al otro lado' }] };
  }
  if (isKalte(book) && run.scene === '128' && scene.choices?.map(choice => choice.to).join(',') === '170,11,254' &&
      sectionContains(book, '128', /mi nombre es tyan/iu)) {
    return { ...scene, choices: [
      { to: '170', label: 'Borrar el pentáculo para liberarlo' },
      ...(run.visitedRagadorn ? [{ to: '11', label: 'Preguntarle por Ragadorn' }] : []),
      { to: '254', label: 'Cerrar la celda y volver al corredor' }
    ] };
  }
  if (isKalte(book) && run.scene === '132' && scene.choices?.map(choice => choice.to).join(',') === '229,88' &&
      sectionContains(book, '132', /una serpiente monstruosa, con dos cabezas/iu)) {
    const knowsBeasts = run.disciplines?.some(name => /^(?:rastreo|afinidad animal)$/iu.test(name.trim()));
    return { ...scene, text: scene.text.map(line =>
      line.replace(/^a menos que hayas hecho recientemente una comida[^.]+[.]\s*(?:16\s*)?/iu, ''))
      .filter(line => line && !/^\[\s*16\s*\]/u.test(line)),
      choices: [knowsBeasts ? { to: '229', label: 'Identificar a la serpiente' } : { to: '88', label: 'Hacer frente a la serpiente' }] };
  }
  if (isKalte(book) && run.scene === '133' && scene.choices?.map(choice => choice.to).join(',') === '201,297' &&
      sectionContains(book, '133', /una l[aá]mpara de m.lare/iu)) {
    const rope = run.inventory.some(item => kalteRope.test(item.trim()));
    return { ...scene, choices: [
      ...(rope ? [{ to: '201', label: 'Enganchar la cuerda y cruzar la grieta' }] : []),
      { to: '297', label: 'Volver y tomar el otro camino' }
    ] };
  }
  if (isKalte(book) && run.scene === '92' && scene.choices?.map(choice => choice.to).join(',') === '133,297' &&
      sectionContains(book, '92', /enorme grieta que ha provocado el derrumbamiento/iu)) {
    const rope = run.inventory.some(item => kalteRope.test(item.trim()));
    return { ...scene, choices: [rope ? { to: '133', label: 'Buscar dónde enganchar la cuerda' } :
      { to: '297', label: 'Retroceder y explorar el otro túnel' }] };
  }
  if (isKalte(book) && run.scene === '150' && scene.choices?.map(choice => choice.to).join(',') === '120,310,18,211' &&
      sectionContains(book, '150', /acabas de liberar a un demonio de los hielos/iu)) {
    if (run.inventory.some(item => sunSword.test(item.trim()))) {
      return { ...scene, choices: [{ to: '120', label: 'Atacar con la Espada del Sol' }] };
    }
    return { ...scene, choices: [
      ...(run.inventory.some(item => fireOrb.test(item.trim())) ?
        [{ to: '310', label: 'Usar la Esfera de Fuego' }] : []),
      ...(run.inventory.some(isWeapon) ? [{ to: '18', label: 'Atacar al ciclón con un arma' }] : []),
      { to: '211', label: 'Huir por la arcada' }
    ] };
  }
  if (isKalte(book) && ['29', '146'].includes(run.scene) &&
      scene.choices?.map(choice => choice.to).join(',') === '43,121,226,266,312' &&
      sectionContains(book, run.scene, /tu pie izquierdo ha quedado aprisionado entre las cuerdas|el pie se te ha enredado entre las cuerdas/iu)) {
    const sword = run.inventory.some(item => sunSword.test(item.trim()));
    const mind = run.disciplines?.some(name => /^poder mental sobre la materia$/iu.test(name.trim()));
    const text = scene.text.map(line => line.replace(/\s*si no posees (?:ninguna|ni la una)[^.!?]+[.]?/iu, '')).filter(Boolean);
    if (sword || mind) return { ...scene, text, choices: [
      sword && { to: '43', label: 'Cortar las cuerdas con la Espada del Sol' },
      mind && { to: '121', label: 'Aflojar las cuerdas con Poder mental sobre la materia' }
    ].filter(Boolean) };
    return { ...scene, text: [...text, 'Elige al azar un número en la Tabla de la Suerte.'],
      rollAction: 'Intentar soltarte antes de que caiga el trineo',
      choices: [
        { to: '226', label: 'Si sale entre el 1 y el 4, tira de tu pie.', rollResult: 'Te sueltas y alcanzas el borde' },
        { to: '266', label: 'Si sale entre el 5 y el 9, intenta saltar.', rollResult: 'Te sueltas cuando ya estás cayendo' },
        { to: '312', label: 'Si sale el 0, intenta resistir.', rollResult: 'El trineo te arrastra al vacío' }
      ] };
  }
  const wheel = wheelOffer(book, run);
  if (wheel && scene.choices?.map(choice => choice.to).join(',') === '169,186') {
    const canLeave = wheel.token || run.gold > 0;
    return { ...scene, text: scene.text.map(text => text.replace(/\s*Para tomar parte en ese juego, primero debes decidir.*$/iu, ''))
      .filter(text => !/^\[\d+\]/u.test(text)),
      choices: [canLeave ? { to: '186', label: 'Dejar la rueda y volver a la estación' } :
        { to: '169', label: 'Salir sin una corona' }] };
  }
  if (isFuego(book)) {
    if (run.scene === '122' && scene.choices?.map(choice => choice.to).join(',') === '96,46,112' &&
        sectionContains(book, '122', /puerta de un llamativo color anaranjado/iu)) {
      const knows = run.disciplines?.some(name => /^sexto sentido$/iu.test(name.trim()));
      const text = knows ? scene.text.filter(line => !/^si no, elige al azar/iu.test(line)) :
        scene.text.map(line => line.replace(/^si no, elige al azar/iu, 'Elige al azar'));
      return { ...scene, text,
        choices: knows ? [{ to: '96', label: 'Usar Sexto sentido' }] :
          scene.choices.slice(1).map(choice => ({ ...choice,
            rollResult: choice.to === '46' ? 'La historia se te escapa' : 'Recuerdas quién se reúne tras la puerta' })),
        rollAction: 'Intentar recordar la historia' };
    }
    if (portholesOffer(book, run) && scene.choices?.[0]?.to === '197') {
      return { ...scene, text: scene.text.filter(text => !/^elige al azar dos n[uú]meros/iu.test(text)),
        choices: [{ to: '197', label: 'Dejar de jugar y volver al camarote' }] };
    }
    if (run.scene === '283' && scene.choices?.[0]?.to === '245' && sectionContains(book, '283', /los precios de los productos en venta/iu)) {
      return { ...scene, text: scene.text.filter(text => !/^(?:espadas|dagas|espadones|lanzas|comestibles|anillos de oro|mantas de piel|mochilas)\s+\d+|^si tienes bastante dinero/iu.test(text)),
        choices: [{ to: '245', label: 'Salir de la factoría por la puerta lateral' }] };
    }
    if (run.scene === '276' && scene.choices?.map(choice => choice.to).join(',') === '14,192,305' &&
        sectionContains(book, '276', /echa el pulso como si fuera un combate/iu)) {
      if (run.disciplines?.some(name => /^ataque ps[ií]quico$/iu.test(name.trim()))) {
        return { ...scene, choices: [{ to: '14', label: 'Usar Ataque psíquico durante el pulso' }] };
      }
      return { ...scene, choices: [{ to: '192', label: 'Apartarte de la mesa' }, { to: '305', label: 'Recoger el premio' }] };
    }
    const chance = fuegoChanceActions[run.scene];
    if (chance && scene.choices?.length === Object.keys(chance.results).length &&
        scene.choices.every(({ to, label }) => Object.hasOwn(chance.results, to) && /entre el \d y el \d|el n[uú]mero es el 0/iu.test(label))) {
      return { ...scene, rollAction: chance.action, choices: scene.choices.map(choice => ({ ...choice, rollResult: chance.results[choice.to] })) };
    }
    if (run.scene === '116' && scene.choices?.[0]?.to === '314' &&
        sectionContains(book, '116', /s[uú]male 5\. el resultado equivale a la cantidad de coronas/iu)) {
      const rolled = run.tableRoll != null;
      return { ...scene, text: [...scene.text.slice(0, 1), ...(rolled ? [`Ganas ${run.tableRoll + 5} coronas antes de que el tahúr dé por terminado el juego.`] : [])],
        choices: rolled ? [{ to: '314', label: 'Subir a la habitación' }] : [] };
    }
    if (['117', '233'].includes(run.scene) && scene.choices?.map(choice => choice.to).join(',') === '37,148,292' &&
        sectionContains(book, run.scene, /(?:billete para el viaje|el billete) cuesta 3 coronas/iu)) {
      return { ...scene, choices: [run.gold >= 3 && { to: '37', label: 'Viajar dentro · 3 coronas', gold: -3 },
        run.gold >= 1 && { to: '148', label: 'Viajar en el techo · 1 corona', gold: -1 },
        run.gold < 1 && { to: '292', label: 'Seguir a pie' }].filter(Boolean) };
    }
    if (run.scene === '93' && scene.choices?.[0]?.to === '137' &&
        sectionContains(book, '93', /quita de tu carta de acci[oó]n las coronas que desees dar/iu)) {
      return { ...scene, donation: true, text: ['Un grupo de mendigos te pide limosna. Otros se acercan por la calle.'] };
    }
    if (run.scene === '183' && scene.choices?.map(choice => choice.to).join(',') === '311,159' &&
        /^si el el 9\b/iu.test(scene.choices[1].label)) {
      return { ...scene, rollAction: 'Amortiguar la caída', choices: [
        { ...scene.choices[0], rollResult: 'Caes entre los helechos' },
        { ...scene.choices[1], label: 'Si sale un 9, continúa.', rollResult: 'La caída te deja sin fuerzas' }
      ] };
    }
    if (run.scene === '289' && scene.choices?.map(choice => choice.to).join(',') === '165,186' &&
        sectionContains(book, '289', /te ofrece 40 coronas de oro/iu)) {
      const seal = run.inventory.find(item => /^sello de hammerdal$/iu.test(item.trim()));
      const payout = Math.max(0, Math.min(40, 50 - run.gold));
      if (!seal) return { ...scene, text: scene.text.slice(0, 1).map(text => text.replace(/\s*Al retirar la taza humeante.*$/iu, '')),
        choices: [{ to: '186', label: 'Salir de la tienda' }] };
      return { ...scene, choices: [{ to: '165', label: payout ? `Vender el Sello de Hammerdal · +${payout} coronas` : 'Entregar el Sello de Hammerdal · bolsa llena',
        gold: payout, drop: [seal] }, { to: '186', label: 'Conservar el Sello y salir' }] };
    }
    if (run.scene === '217' && scene.choices?.map(choice => choice.to).join(',') === '199,143' &&
        sectionContains(book, '217', /por una corona de oro le dir[eé]/iu)) {
      return { ...scene, choices: [run.gold > 0 && { to: '199', label: 'Pagar 1 corona por las indicaciones', gold: -1 },
        { to: '143', label: 'Salir del mesón' }].filter(Boolean) };
    }
    if (run.scene === '338' && scene.choices?.map(choice => choice.to).join(',') === '269,349' &&
        sectionContains(book, '338', /la sacudida del impacto te arroja hacia atr[aá]s/iu)) {
      return { ...scene, choices: [scene.choices[0], { ...scene.choices[1],
        drop: run.inventory.filter(item => /^lanza m[aá]gica$/iu.test(item.trim())) }] };
    }
    if (run.scene === '337' && scene.choices?.some(choice => choice.to === '171' && /pierdes 3 puntos de resistencia/iu.test(choice.label))) {
      return { ...scene, choices: scene.choices.map(choice => choice.to === '171' ? {
        ...choice, label: 'Seguir sin comer', endurance: -3
      } : choice) };
    }
    if (run.scene === '70' && scene.choices?.map(choice => choice.to).join(',') === '219,44' &&
        /medall[oó]n de la estrella de cristal/iu.test(scene.choices[0].label)) {
      const carriesStar = run.inventory.some(item => crystalStar.test(item.trim()));
      return { ...scene, choices: carriesStar ? [{ to: '219', label: 'Usar la Estrella de Cristal' }] :
        [{ to: '44', label: 'Continuar' }] };
    }
    if (run.scene === '75' && scene.choices?.map(choice => choice.to).join(',') === '142,318' &&
        sectionContains(book, '75', /honorarios son de 10 coronas de oro/iu)) {
      const buy = { to: '142', label: 'Comprar el salvoconducto blanco · 10 coronas', gold: -10, take: ['Salvoconducto Blanco'] };
      return { ...scene, choices: [...(run.gold >= 10 ? [buy] : []), { to: '318', label: 'Volver al vestíbulo' }] };
    }
    if (run.scene === '80' && scene.choices?.map(choice => choice.to).join(',') === '15,189' &&
        sectionContains(book, '80', /sello de hammerdal\. mu[eé]stramelo/iu)) {
      return { ...scene, choices: [{ to: '15', label: 'Mostrar el Sello de Hammerdal', requires: ['Sello de Hammerdal'] },
        { to: '189', label: 'No mostrarle el Sello' }] };
    }
    if (run.scene === '62' && scene.choices?.map(choice => choice.to).join(',') === '126,263,318' &&
        sectionContains(book, '62', /solicitar un salvoconducto rojo/iu)) {
      const papers = run.inventory.includes('Documentos de acceso');
      const seal = run.inventory.includes('Sello de Hammerdal');
      return { ...scene, choices: [papers && { to: '126', label: 'Mostrar los documentos de acceso' },
        seal && { to: '263', label: 'Mostrar el Sello de Hammerdal' },
        !papers && !seal && { to: '318', label: 'Volver al vestíbulo' }].filter(Boolean) };
    }
    if (run.scene === '57' && scene.choices?.[0]?.to === '282' &&
        sectionContains(book, '57', /determinar cu[aá]nto dinero has perdido \(0\s*=\s*10 coronas/iu)) {
      return { ...scene, text: scene.text.map(text => text.replace(/\s*Elige al azar un n[uú]mero.*$/iu, '')),
        choices: run.tableRoll == null ? [] : [{ to: '282', label: 'Enfrentarte a los guardias' }] };
    }
    if (run.scene === '47' && scene.choices?.map(choice => choice.to).join(',') === '111,307' &&
        sectionContains(book, '47', /santo y seña, extranjero/iu)) {
      return { ...scene, text: scene.text.map(text => text.replace(/(santo y seña, extranjero!)3$/iu, '$1')),
        choices: run.knowsPortBaxPassword ? [{ to: '111', label: 'Responder con el santo y seña' }] :
        [{ to: '307', label: 'Responder que no lo sabes' }] };
    }
    if (run.scene === '311') return { ...scene, text: scene.text.map(text => text.replace(/(lobo solitario\.)\s*27\s+(contra ellos)/iu, '$1 $2')) };
    if (run.scene === '168' && scene.choices?.map(choice => choice.to).join(',') === '314,25' &&
        sectionContains(book, '168', /habitaci[oó]n por una noche cuesta 1 corona/iu)) {
      return { ...scene, choices: run.gold >= 1 ? [{ to: '314', label: 'Pagar 1 corona por la habitación', gold: -1 }] :
        [{ to: '25', label: 'Entrar en la taberna' }] };
    }
    const sealDestination = { 149: '223', 232: '223', 250: '223', 307: '140' }[run.scene];
    if (sealDestination && scene.choices?.some(choice => choice.to === sealDestination && /mostrar(?:le|les)? el sello de hammerdal/iu.test(choice.label))) {
      return { ...scene, choices: scene.choices.map(choice => choice.to === sealDestination ? {
        ...choice, label: 'Mostrar el Sello de Hammerdal', requires: ['Sello de Hammerdal']
      } : choice) };
    }
    if (run.scene === '195' && scene.choices?.map(choice => choice.to).join(',') === '249,50' &&
        sectionContains(book, '195', /una corona de oro por pasajero/iu)) {
      return { ...scene, choices: [run.gold > 0 ? { to: '249', label: 'Pagar 1 corona de peaje', gold: -1 } :
        { to: '50', label: 'Explicar que no tienes oro' }] };
    }
    if (run.scene === '339' && scene.choices?.map(choice => choice.to).join(',') === '249,50' &&
        sectionContains(book, '339', /impuesto de salida.*una corona por viajero/iu)) {
      return { ...scene, choices: [run.gold > 0 ? { to: '249', label: 'Pagar 1 corona de impuesto', gold: -1 } :
        { to: '50', label: 'Explicar que no tienes oro' }] };
    }
    if (run.scene === '246' && scene.choices?.map(choice => choice.to).join(',') === '170,202,327' &&
        sectionContains(book, '246', /te exige que le muestres tu salvoconducto/iu)) {
      const red = run.inventory.some(item => /^salvoconducto rojo$/iu.test(item.trim()));
      const white = run.inventory.some(item => /^salvoconducto blanco$/iu.test(item.trim()));
      return { ...scene, choices: [white && { to: '170', label: 'Mostrar el salvoconducto blanco' },
        red && { to: '202', label: 'Mostrar el salvoconducto rojo' },
        !red && !white && { to: '327', label: 'Buscar un salvoconducto rojo' }].filter(Boolean) };
    }
    if (run.scene === '267' && scene.choices?.map(choice => choice.to).join(',') === '128,309' &&
        /espada del sol/iu.test(scene.choices[0].label)) {
      const sword = run.inventory.find(item => /^(?:sommerswerd|espada del sol)$/iu.test(item.trim()));
      return { ...scene, choices: [sword && { to: '128', label: 'Cargar contra los zombis con la Espada del Sol', requires: [sword] },
        { to: '309', label: 'Saltar a la cubierta del barco enemigo' }].filter(Boolean) };
    }
    if (run.scene === '299' && scene.choices?.map(choice => choice.to).join(',') === '118,102' &&
        /darle tu lanza m[aá]gica/iu.test(scene.choices[0].label)) {
      const spear = run.inventory.find(item => /^lanza m[aá]gica$/iu.test(item.trim()));
      return { ...scene, choices: spear ? [{ to: '118', label: 'Entregar la Lanza Mágica a Rhygar', drop: [spear] },
        { to: '102', label: 'Conservar la Lanza Mágica' }] : [{ to: '118', label: 'Despedirte de Rhygar y entrar en el túnel' }] };
    }
    if (run.scene === '346' && scene.choices?.map(choice => choice.to).join(',') === '280,205' &&
        sectionContains(book, '346', /comida que te cuesta 1 corona/iu)) {
      return { ...scene, choices: run.gold >= 1 ? [{ to: '280', label: 'Pagar 1 corona por la habitación', gold: -1 }] :
        [{ to: '205', label: 'Seguir sin habitación' }] };
    }
    if (run.scene === '41' && scene.choices?.some(choice => choice.to === '194' && /recupera 1 punto de resistencia/iu.test(choice.label))) {
      return { ...scene, choices: scene.choices.map(choice => choice.to === '194' ? {
        ...choice, label: 'Dormir a bordo', endurance: Number(run.initialEndurance == null || run.endurance < run.initialEndurance)
      } : choice) };
    }
    if (run.scene === '314' && scene.choices?.map(choice => choice.to).join(',') === '290,36,178' &&
        sectionContains(book, '314', /ahora debes tomar una comida o perder[aá]s 3 puntos de resistencia/iu)) {
      const hunter = run.disciplines?.some(discipline => /^caza$/iu.test(discipline.trim()));
      return { ...scene, choices: hunter ? [{ to: '290', label: 'Examinar la comida con Caza' }] :
        [{ to: '36', label: 'Comer lo que te han servido' }, { to: '178', label: 'Dejar la bandeja sin comer', endurance: -3 }] };
    }
  }
  if (isFuego(book) && run.scene === '21' && scene.choices?.[0]?.to === '314' &&
      scene.text.some(text => /0\s*=\s*10 en vez de cero.*multiplica ese n[uú]mero por 3/iu.test(text))) {
    const rolled = run.tableRoll != null;
    return { ...scene, text: rolled ? [scene.text[0], `Recoges ${(run.tableRoll || 10) * 3} coronas y pagas una por la habitación.`] : scene.text.slice(0, 1),
      choices: rolled ? [{ ...scene.choices[0], label: 'Subir a la habitación' }] : [] };
  }
  if (isFirstVolume(book) && swampPhase(run)) {
    return { ...scene, text: [...scene.text.slice(0, 1), swampNarration[swampPhase(run)]] };
  }
  if (isFirstVolume(book) && run.scene === '36' && scene.choices?.some(choice => choice.to === '140' &&
      /pierdes 2 puntos de resistencia/iu.test(choice.label))) {
    return { ...scene, choices: scene.choices.map(choice => choice.to === '140' ? {
      ...choice, label: choice.label.replace(/, pierdes 2 puntos de resistencia/iu, ''), endurance: -2
    } : choice) };
  }
  const puzzleArt = book.id === 'ls-11' && book.mode === 'manual' && run.scene === '315' && book.scenes['166']?.image;
  if (puzzleArt && scene.choices?.some(choice => choice.to === '166' && /^secci[oó]n 166$/iu.test(choice.label)) &&
      scene.text.some(text => /grupo correcto de s[ií]mbolos/iu.test(text))) {
    return {
      ...scene, referenceArt: puzzleArt,
      text: scene.text.filter(text => !/^cuando creas haber hallado el grupo correcto/iu.test(text))
        .map(text => text.replace(/en la ilustraci[oó]n de la secci[oó]n 166/iu, 'en la ilustración de referencia')),
      choices: scene.choices.filter(choice => choice.to !== '166').map(choice => {
        const symbol = choice.label.match(/\b([ABCD]) completa la secuencia\b/u)?.[1];
        return symbol ? { ...choice, label: `Elegir el grupo ${symbol}` } : choice;
      })
    };
  }
  if (isFirstVolume(book) && run.scene === '203' && sceneInjury(book, run.scene) &&
      scene.choices?.some(choice => choice.to === '80' && /10 o m[aá]s puntos/iu.test(choice.label)) &&
      scene.choices.some(choice => choice.to === '344' && /menos de 10 puntos/iu.test(choice.label))) {
    const strong = run.endurance >= 10;
    return { ...scene, choices: [{ to: strong ? '80' : '344', label: strong ? 'Salir por la puerta' : 'Arrastrarte hacia la puerta' }] };
  }
  if (isFirstVolume(book) && run.scene === '214' && scene.choices?.some(choice => choice.to === '125' && /camino del sur/iu.test(choice.label))) {
    return { ...scene, choices: [{ to: '125', label: 'Volver al claro' }] };
  }
  if (isFirstVolume(book) && run.scene === '125' && run.last?.from === '214' &&
      scene.choices?.some(choice => choice.to === '27' && /sendero del sur/iu.test(choice.label))) {
    return { ...scene, choices: [{ to: '27', label: 'Tomar el sendero del sur' }] };
  }
  if (sceneRestoresEndurance(book, run.scene) && run.initialEndurance != null) {
    return { ...scene, text: scene.text.map(text => text.replace(
      /(?:Restituye los puntos de RESISTENCIA que hab[ií]as perdido, hasta recuperar la cantidad original\.|Te repone los puntos de RESISTENCIA que has perdido hasta ahora en tu aventura y te da)/iu,
      match => match.startsWith('Te') ? 'Recuperas tu resistencia inicial. Te da' : 'Recuperas tu resistencia inicial.')) };
  }
  const nextVolume = completedVolume(book, run.scene);
  if (nextVolume === 'ls-2') {
    return { ...scene, text: scene.text.filter(text => !/^(?:si aceptas\b.*\bcomienza tu aventura en el libro segundo\b|fuego sobre el agua$)/iu.test(text)) };
  }
  if (nextVolume === 'ls-3') {
    return { ...scene, text: scene.text.filter(text => !/^las cavernas de kalte$/iu.test(text)).map(text =>
      text.replace(/\s*Un nuevo reto os espera a ti y a la Espada del Sol en el tercer libro[^:]*:$/iu, '')) };
  }
  if (nextVolume) return { ...scene, text: scene.text.slice(0, -1) };
  if (isFirstVolume(book) && run.scene === '247' &&
      scene.choices?.some(choice => choice.to === '159' && /objetos que llevas en la mochila/iu.test(choice.label))) {
    return { ...scene, choices: scene.choices.flatMap(choice => choice.to !== '159' ? [choice] :
      hasBackpackItem(run) ? [{ ...choice, label: 'Ofrecerle algo de la mochila' }] : []) };
  }
  if (isFirstVolume(book) && run.scene === '287' &&
      scene.choices?.some(choice => choice.to === '330' && /a golpe de hacha/iu.test(choice.label))) {
    return { ...scene, choices: scene.choices.map(choice => choice.to === '330' ? {
      ...choice, label: 'Abrirte paso con el hacha', requires: ['Hacha']
    } : choice) };
  }
  if (isFirstVolume(book) && run.scene === '277') {
    return { ...scene, text: scene.text.map(text => text.replace(
      /\s*Acu[eé]rdate de tacharla en tu Carta de Acci[oó]n\.\s*\(Si tienes m[aá]s de un arma,[^)]*\)/iu, '')) };
  }
  if (isFirstVolume(book) && run.scene === '291') {
    return { ...scene, text: scene.text.map(text => text.replace(/\s*Acu[eé]rdate de anotarlos en tu Carta de Acci[oó]n\./iu, '')) };
  }
  if (isFirstVolume(book) && run.scene === '181' && scene.text.some(text => /has perdido las armas y el equipo/iu.test(text))) {
    return { ...scene, text: scene.text.filter(text => !/^\[5\]/u.test(text)).map(text =>
      text.replace(/\s*Has perdido las armas y el equipo,?\s*5?\s*pero no la vida\./iu,
        run.last?.from === '205' ? ' Has perdido las armas y el equipo, pero sigues con vida.' : '')) };
  }
  const trial = sceneTrial(book, run.scene);
  if (trial) {
    const outcome = trialOutcome(trial, run);
    const intro = scene.text.slice(0, 1).map(text => !outcome && run.endurance === 0
      ? text.replace(/(pierdes 6 puntos de resistencia\.).*$/iu, '$1') : text);
    if (!outcome) return { ...scene, text: intro, choices: [] };
    const escape = run.scene === '158' && run.endurance > 0 ? scene.text.filter(text => /^si sobrevives,/iu.test(text)) : [];
    return { ...scene, text: [...intro, outcome.text, ...escape], choices: run.endurance > 0 ? scene.choices : [] };
  }
  if (!isFirstVolume(book) || run.scene !== '147' ||
      scene?.choices?.[0]?.to !== '42' || scene.choices[1]?.to !== '28' ||
      !scene.text.some(text => cabin.test(text) && cabinDirection.test(text))) return scene;
  const returning = run.last?.from === '42';
  return {
    ...scene,
    text: scene.text.filter(text => !cabinNote.test(text)).map(text => cabin.test(text)
      ? text.replace(cabinDirection,
        `El camino se curva hacia el ${returning ? 'norte' : 'este'}.`) : text),
    choices: [
      { to: returning ? '28' : '42', label: 'Seguir el sendero' },
      { to: returning ? '42' : '28', label: 'Volver por donde vine' }
    ]
  };
}

const injuries = {
  76: { loss: 2, text: /la gema desprende un intenso calor y te quema la mano\. pierdes 2 puntos de resistencia/iu },
  144: { loss: 2, text: /caballo desbocado.*pierdes 2 puntos de resistencia/iu },
  146: { loss: 3, text: /derriba del caballo una flecha.*pierdes 3 puntos de resistencia/iu },
  158: { loss: 6, text: /rayo relampagueante.*pierdes 6 puntos de resistencia/iu },
  166: { loss: 4, text: /después de ella pierdes 4 puntos de resistencia/iu },
  203: { loss: 10, text: /pierdes 10 puntos de resistencia\..*mago.*explosivo/iu },
  236: { loss: 6, text: /pierdes 6 puntos de resistencia y tu inicial destreza en el combate queda reducida en 1 punto/iu },
  304: { loss: 2, text: /la gema despide un calor incre[ií]ble y te quema la mano\. pierdes 2 puntos de resistencia/iu },
  313: { loss: 1, text: /resta 1 punto de tu resistencia por las cortaduras y arañazos/iu },
  320: { loss: 2, text: /te adentras en el bosque, pero has perdido 2 puntos de resistencia/iu }
};

export function sceneInjury(book, id) {
  if (isFuego(book)) {
    if (id === '17' && sectionContains(book, id, /pierdes 5 puntos de resistencia y caes en el interior de la bodega/iu)) return 5;
    if (id === '29' && sectionContains(book, id, /cara quemada\. pierdes 2 puntos de resistencia/iu)) return 2;
    if (id === '78' && sectionContains(book, id, /pierdes 1 punto de resistencia/iu)) return 1;
    if (id === '108' && sectionContains(book, id, /aturdido y pierdes 2 puntos de resistencia/iu)) return 2;
    if (id === '141' && sectionContains(book, id, /aturdido y pierdes 2 puntos de resistencia/iu)) return 2;
    if (id === '154' && sectionContains(book, id, /tan pobre en realidad que pierdes 2 puntos de resistencia/iu)) return 2;
    if (id === '189' && sectionContains(book, id, /te ha rozado el brazo con la espada y pierdes 2 puntos de resistencia/iu)) return 2;
    if (id === '198' && sectionContains(book, id, /derrib[aá]ndote al suelo\. pierdes 1 punto de resistencia/iu)) return 1;
    if (id === '106' && sectionContains(book, id, /te desplomas en el suelo\. pierdes 2 puntos de resistencia/iu)) return 2;
    if (id === '145' && sectionContains(book, id, /sigues encontr[aá]ndote terriblemente mal\. pierdes 5 puntos de resistencia/iu)) return 5;
    if (id === '258' && sectionContains(book, id, /el hedor del barco te sofoca\. pierdes 1 punto de resistencia/iu)) return 1;
    if (id === '219' && sectionContains(book, id, /pierdes 3 puntos de resistencia/iu)) return 3;
    if (id === '330' && sectionContains(book, id, /has sobrevivido al veneno\. pierdes 5 puntos de resistencia/iu)) return 5;
    if (id === '338' && sectionContains(book, id, /perdiendo 2 puntos de resistencia/iu)) return 2;
    if (id === '347' && sectionContains(book, id, /un hacha vuela por el aire y te roza el hombro\. pierdes 1 punto de resistencia/iu)) return 1;
    return 0;
  }
  if (!isFirstVolume(book) || !Object.hasOwn(injuries, id)) return 0;
  const { loss, text } = injuries[id];
  return sectionContains(book, id, text) ? loss : 0;
}

const gearLoss = {
  162: /te han quitado la mochila y las armas/iu,
  174: /perder la mochila y las armas/iu,
  258: /has perdido la mochila y las armas/iu,
  294: /has perdido el arma \(o las armas\) y la mochila/iu
};

const tiempoObsidianSeal = /^sello de obsidiana$/iu;
const tiempoSealHandOver = /se guarda el sello de obsidiana/iu;
const tiempoBaylonSwordReturn = /devuelves el espad[oó]n de coraz[oó]n de hierro/iu;

function withoutEquipment(run) {
  return { ...run, backpackLost: true, inventory: [], gold: 0 };
}

export function advanceDialogue(book, run) {
  const dialogueStep = (run.dialogueStep ?? 0) + 1;
  const next = { ...run, dialogueStep };
  if (book.id === 'ls-11' && book.mode === 'manual' && run.scene === '144' && dialogueStep === 2 &&
      sectionContains(book, '144', tiempoBaylonSwordReturn)) {
    return { ...next, inventory: run.inventory.filter(item => !baylonSword.test(item.trim())) };
  }
  if (book.id === 'ls-11' && book.mode === 'manual' && run.scene === '87' && dialogueStep === 1 &&
      sectionContains(book, '87', tiempoSealHandOver)) {
    return { ...next, inventory: run.inventory.filter(item => !tiempoObsidianSeal.test(item.trim())) };
  }
  if (book.id === 'ls-6' && book.mode === 'manual' && run.scene === '158' && dialogueStep === 1) {
    return collectFind(book, next, 'varetta:158:llave');
  }
  if (book.id === 'ls-6' && run.quarlenBillTurn === run.turn) {
    const charge = quarlenInnFees[run.scene]?.dialogue[dialogueStep];
    if (charge) return { ...next, gold: Math.max(0, run.gold - charge) };
  }
  if (book.id === 'ls-5' && book.mode === 'manual' && run.scene === '302' && dialogueStep === 1 &&
      run.endurance > 0 && run.desiertoRecoveryTurn !== run.turn &&
      sectionContains(book, '302', /carne con calabac[ií]n.*suma 3 puntos a tu resistencia/iu)) {
    return { ...recoverDesiertoEndurance(next, 3), desiertoRecoveryTurn: run.turn };
  }
  if (!isKalte(book)) return next;
  if (run.scene === '251' && dialogueStep === 2 && sectionContains(book, '251', /pierdes 2 puntos de resistencia/iu)) {
    return { ...next, endurance: Math.max(0, run.endurance - 2) };
  }
  if (run.scene === '328' && dialogueStep === 1 && sectionContains(book, '328', /pierdes 6 puntos de resistencia/iu)) {
    return { ...next, endurance: Math.max(0, run.endurance - 6) };
  }
  if (run.scene === '340' && dialogueStep === 1 && sectionContains(book, '340', /a[ñn]ade 6 puntos a la puntuaci[oó]n de resistencia/iu)) {
    return { ...next, endurance: Math.max(run.endurance, Math.min(run.endurance + 6, run.initialEndurance ?? Infinity)) };
  }
  return next;
}

export function loseDesiertoCube(book, run) {
  if (book.id !== 'ls-5' || book.mode !== 'manual' || run.scene !== '229' ||
      !sectionContains(book, '229', /el maldito objeto, [eé]ste te estalla en la mano/iu)) return run;
  const inventory = run.inventory.filter(item => !desiertoCube.test(item.trim()));
  return inventory.length === run.inventory.length ? run : { ...run, inventory };
}

export function reconcileDesiertoSunSword(book, run) {
  if (book.id !== 'ls-5' || book.mode !== 'manual') return run;

  const { scene, desiertoLostSunSword: lostSword } = run;
  const disarmed = (scene === '311' || (scene === '230' && run.last?.from === '311')) &&
    sectionContains(book, '311', /el impacto te arranca de la mano la sommerswerd/iu);
  const abandoned = scene === '350' && sectionContains(book, '350', /la onda expansiva te tira al suelo/iu) &&
    book.scenes['350'].choices?.map(({ to }) => to).join(',') === '253,369';

  if (disarmed || abandoned) {
    const sword = run.inventory.find(item => sunSword.test(item.trim()));
    return sword ? { ...run, desiertoLostSunSword: lostSword ?? sword,
      inventory: run.inventory.filter(item => !sunSword.test(item.trim())) } : run;
  }

  const retrieved = scene === '278' && sectionContains(book, '278', /agarras su empu[n\u00f1]adura/iu);
  const finished = scene === '400' && run.endurance > 0 && completedVolume(book, scene);
  if (!lostSword || (!retrieved && !finished)) return run;
  const { desiertoLostSunSword, ...restored } = run;
  return run.inventory.some(item => sunSword.test(item.trim())) ? restored :
    { ...restored, inventory: [...run.inventory, lostSword] };
}

export function applySceneEntry(book, run) {
  if (book.id === 'ls-4' && book.mode === 'manual' && run.scene === '262' && run.endurance &&
      sectionContains(book, '262', /tu vida y tu misi[oó]n terminan aqu[ií]/iu)) {
    return { ...run, endurance: 0 };
  }
  if (book.id === 'ls-4' && book.mode === 'manual' && run.scene === '84' && !run.visitedInvasionRoadCabin &&
      sectionContains(book, '84', /guardas el pergamino en tu mochila/iu)) {
    run = { ...run, visitedInvasionRoadCabin: true };
  }
  if (book.id === 'ls-12' && book.mode === 'manual') {
    if (run.scene === '69' && sectionContains(book, '69', /tu vida y tu misi[oó]n acaban aqu[ií]/iu)) {
      return { ...run, endurance: 0, inventory: run.inventory.filter(item => !senoresCrystal.test(item.trim())) };
    }
    if (run.scene === '345' && run.endurance && sectionContains(book, '345', /tu vida y tu misi[oó]n acaban aqu[ií]/iu)) {
      return { ...run, endurance: 0 };
    }
    if (run.scene === '73' && run.endurance &&
        sectionContains(book, '73', /tu vida y tu misi[oó]n encuentran aqu[ií] su tr[aá]gico final/iu)) {
      return { ...run, endurance: 0 };
    }
    if (run.scene === '136' && run.senoresPlaakWoundTurn !== run.turn &&
        sectionContains(book, '136', /veneno letal.*a costa de 4 puntos de resistencia/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 4), senoresPlaakWoundTurn: run.turn };
    }
    const streetWound = {
      13: { loss: 5, text: /p[eé]rdida de 5 puntos de resistencia/iu },
      67: { loss: 3, text: /pierdes 3 puntos de resistencia/iu },
      220: { loss: 2, text: /pierdes 2 puntos de resistencia/iu }
    }[run.scene];
    if (streetWound && run.senoresAmbushWoundTurn !== run.turn && sectionContains(book, run.scene, streetWound.text)) {
      return { ...run, endurance: Math.max(0, run.endurance - streetWound.loss), senoresAmbushWoundTurn: run.turn };
    }
    if (run.scene === '121' && run.inventory.some(item => /^amuleto dorado$/iu.test(item.trim())) &&
        sectionContains(book, '121', /arranca el amuleto dorado/iu)) {
      return { ...run, inventory: run.inventory.filter(item => !/^amuleto dorado$/iu.test(item.trim())) };
    }
    const final = {
      3: /tu vida y tu misi[oó]n terminan aqu[ií]/iu,
      19: /tu vida natural y tu misi[oó]n acaban aqu[ií]/iu,
      38: /tu vida y tu misi[oó]n encuentran en las calles de helgedad un tr[aá]gico final/iu,
      40: /tu vida y tu misi[oó]n encuentran aqu[ií] un tr[aá]gico final/iu,
      90: /tu misi[oó]n acaba aqu[ií]/iu,
      199: /tu vida natural y tu misi[oó]n acaban aqu[ií]/iu,
      208: /tu vida natural y tu misi[oó]n acaban aqu[ií]/iu,
      318: /tu vida y tu misi[oó]n acaban aqu[ií]/iu,
      331: /tu vida y tu misi[oó]n acaban aqu[ií], bajo las calles de helgedad/iu,
      340: /tu vida y tu misi[oó]n acaban aqu[ií], en la torre de los condenados/iu
    }[run.scene];
    if (run.endurance && final && sectionContains(book, run.scene, final)) {
      return { ...run, endurance: 0, ...(run.scene === '40' && sectionContains(book, '40', /acciona el cristal explosivo/iu) ?
        { inventory: run.inventory.filter(item => !senoresBlackCube.test(item.trim()) && !senoresCrystal.test(item.trim())) } : {}) };
    }
    const psychicWound = { 244: 4, 267: 8 }[run.scene];
    if (psychicWound && run.senoresPsychicWoundTurn !== run.turn &&
        sectionContains(book, run.scene, new RegExp('pierdes ' + psychicWound + ' puntos de resistencia', 'iu'))) {
      return { ...run, endurance: Math.max(0, run.endurance - psychicWound), senoresPsychicWoundTurn: run.turn };
    }
    if (run.scene === '258' && run.senoresPsychicWoundTurn !== run.turn &&
        sectionContains(book, '258', /pierdes 8 puntos de resistencia.*anillo ps[ií]quico/iu)) {
      const ring = run.inventory.some(item => /^(?:anillo ps[ií]quico|anillo de cristal gris)$/iu.test(item.trim()));
      return { ...run, endurance: Math.max(0, run.endurance - (ring ? 3 : 8)), senoresPsychicWoundTurn: run.turn };
    }
    if (run.scene === '350' && run.inventory.some(item => senoresCrystal.test(item.trim())) &&
        sectionContains(book, '350', /sacas el cristal explosivo de tu mochila/iu)) {
      return { ...run, inventory: run.inventory.filter(item => !senoresCrystal.test(item.trim())) };
    }
    if (run.scene === '237' && run.senoresFallWoundTurn !== run.turn &&
        sectionContains(book, '237', /pierdes 1 punto de resistencia/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 1), senoresFallWoundTurn: run.turn };
    }
    if (run.scene === '202' && run.senoresKikas > 0 && sectionContains(book, '202', /borra todas las kikas/iu)) {
      return { ...run, senoresKikas: 0 };
    }
    if (run.scene === '184' && !run.senoresKnowsCagath && sectionContains(book, '184', /cagath.*nombre del liganim/iu)) {
      return { ...run, senoresKnowsCagath: true };
    }
    if (run.scene === '43' && run.senoresKikas > 0 && run.aarnakBribeTurn !== run.turn &&
        sectionContains(book, '43', /borra la mitad de las kikas/iu)) {
      return { ...run, senoresKikas: Math.ceil(run.senoresKikas / 2), aarnakBribeTurn: run.turn };
    }
    if (run.scene === '269' && run.senoresMedalTurn !== run.turn &&
        sectionContains(book, '269', /el sargento te arrebata la medalla/iu)) {
      const medal = run.inventory.findIndex(item => /^medalla$/iu.test(item.trim()));
      if (medal >= 0) return { ...run, inventory: run.inventory.filter((_, index) => index !== medal), senoresMedalTurn: run.turn };
    }
    if (run.scene === '126' && sectionContains(book, '126', /el sargento te despoja de las armas y del equipo/iu) &&
        (!run.backpackLost || run.inventory.length)) {
      return { ...run, inventory: [], backpackLost: true };
    }
    if (run.scene === '250' && run.endurance && sectionContains(book, '250', /tu vida y tu misi[oó]n acaban en un abrupto final/iu)) {
      return { ...run, endurance: 0 };
    }
    if (run.scene === '44' && run.senoresCaveWoundTurn !== run.turn &&
        sectionContains(book, '44', /pierdes 6 puntos de resistencia/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 6), senoresCaveWoundTurn: run.turn };
    }
    if (['62', '72'].includes(run.scene) && run.endurance &&
        sectionContains(book, run.scene, /tu vida y tu misi[oó]n encuentran.*su tr[aá]gico final/iu)) {
      return { ...run, endurance: 0 };
    }
    if (['226', '276'].includes(run.scene) && run.senoresShockTurn !== run.turn &&
        sectionContains(book, run.scene, /pierdes 3 puntos de resistencia/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 3), senoresShockTurn: run.turn };
    }
    if (run.scene === '183' && run.senoresColdNightTurn !== run.turn &&
        sectionContains(book, '183', /noche a la intemperie te cuesta 4 puntos de resistencia/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 4), senoresColdNightTurn: run.turn };
    }
    if (run.scene === '333' && run.senoresMountWoundTurn !== run.turn &&
        sectionContains(book, '333', /te embiste con el pico.*pierdes 4 puntos de resistencia/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 4), senoresMountWoundTurn: run.turn };
    }
    if (run.scene === '9' && run.senoresSwordWoundTurn !== run.turn &&
        sectionContains(book, '9', /lacera el hombro.*pierdes 3 puntos de resistencia/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 3), senoresSwordWoundTurn: run.turn };
    }
    if (run.scene === '302' && run.last?.from === '266' && run.senoresPetardTurn !== run.turn &&
        sectionContains(book, '302', /coges el petardo del bolsillo y lo arrojas/iu)) {
      return { ...run, inventory: spendPetard(run.inventory), senoresPetardTurn: run.turn };
    }
    if (run.scene === '63' && run.last?.from === '317' && run.endurance > 0 && !run.senoresKagonitaTaken &&
        !run.inventory.some(item => /^cota de mallas? de kagonita$/iu.test(item.trim())) &&
        sectionContains(book, '63', /cota de malla de kagonita.*incrementar[aá].*en 3 puntos.*resistencia en 1 punto/iu)) {
      return { ...run, senoresKagonitaTaken: true, inventory: [...run.inventory, 'Cota de Malla de Kagonita'],
        combatSkill: run.combatSkill == null ? null : run.combatSkill + 3, endurance: run.endurance + 1,
        ...(run.initialEndurance == null ? {} : { initialEndurance: run.initialEndurance + 1 }) };
    }
    if (run.scene === '16' && run.senoresSteelWoundTurn !== run.turn &&
        sectionContains(book, '16', /cubierta de acero.*pierdes 3 puntos de resistencia/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 3), senoresSteelWoundTurn: run.turn };
    }
    const sailInjury = { 42: [4, /corte en la frente.*pierdes 4 puntos de resistencia/iu],
      288: [2, /botavara te roza el hombro.*pierdes 2 puntos de resistencia/iu] }[run.scene];
    if (sailInjury && run.senoresSailWoundTurn !== run.turn && sectionContains(book, run.scene, sailInjury[1])) {
      return { ...run, endurance: Math.max(0, run.endurance - sailInjury[0]), senoresSailWoundTurn: run.turn };
    }
    if (run.scene === '53' && run.senoresArrowWoundTurn !== run.turn &&
        sectionContains(book, '53', /cuero cabelludo.*pierdes 3 puntos de resistencia/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 3), senoresArrowWoundTurn: run.turn };
    }
    if (['122', '132', '341'].includes(run.scene) && run.endurance &&
        sectionContains(book, run.scene, /tu vida y tu misi[oó]n acaban (?:aqu[ií]|en la costa)/iu)) {
      return { ...run, endurance: 0 };
    }
    if (run.scene === '12' && run.xargathShoulderTurn !== run.turn &&
        sectionContains(book, '12', /barandilla de estribor.*pierdes 2 puntos de resistencia/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 2), xargathShoulderTurn: run.turn };
    }
    if (run.scene === '277' && run.endurance && sectionContains(book, '277', /tu vida y tu misi[oó]n han terminado/iu)) {
      return { ...run, endurance: 0 };
    }
  }
  if (book.id === 'ls-11' && book.mode === 'manual' && run.tiempoIntrusionTurn !== run.turn) {
    const wound = { 30: 5, 60: 2, 81: 5, 102: 3, 120: 5, 146: 4, 169: 10, 174: 1, 216: 10, 234: 6, 293: 2, 310: 7, 344: 10 }[run.scene];
    if (wound && sectionContains(book, run.scene, new RegExp('pierdes ' + wound + ' puntos? de resistencia', 'iu'))) {
      return { ...run, endurance: Math.max(0, run.endurance - wound), tiempoIntrusionTurn: run.turn };
    }
  }
  if (book.id === 'ls-11' && book.mode === 'manual') {
    if (run.scene === '12' && hasMeal(run.inventory) &&
        sectionContains(book, '12', /dispersas tus provisiones.*devorar tus v[ií]veres/iu)) {
      return { ...run, inventory: run.inventory.filter(item => !mealCount(item)) };
    }
    if (run.scene === '217' && run.tiempoIntrusionTurn !== run.turn &&
        !run.disciplines?.some(name => /^concentraci[oó]n$/iu.test(name.trim())) &&
        sectionContains(book, '217', /concentraci[oó]n, pierdes 3 puntos de resistencia a causa de las emanaciones/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 3), tiempoIntrusionTurn: run.turn };
    }
    if (run.scene === '270' && run.endurance > 0 && run.endurance <= armorEnduranceBonus(run.inventory) &&
        sectionContains(book, '270', /entablar un combate ps[ií]quico/iu)) {
      return { ...run, endurance: 0 };
    }
    if (run.scene === '239' && run.endurance &&
        sectionContains(book, '239', /tu vida y tu b[uú]squeda acaban tr[aá]gicamente aqu[ií]/iu)) {
      return { ...run, endurance: 0 };
    }
    if (run.scene === '11' && run.endurance > 0 && sectionContains(book, '11', /veneno mortal de las esporas jetu/iu)) {
      return { ...run, endurance: 0 };
    }
    if (run.scene === '277' && run.tiempoJetuRemedyTurn !== run.turn &&
        sectionContains(book, '277', /poci[oó]n neutraliza las toxinas mortales/iu)) {
      const index = run.inventory.findIndex(item => tiempoJetuRemedy.test(item.trim()));
      if (index !== -1) {
        const inventory = [...run.inventory];
        const item = inventory[index];
        const remaining = mealCount(item) ? removeMealUnits(item, 1) : null;
        inventory.splice(index, 1, ...(remaining ? [remaining] : []));
        return { ...run, inventory, tiempoJetuRemedyTurn: run.turn };
      }
    }
    if (run.scene === '111' && run.endurance && sectionContains(book, '111', /descomunal garrote sobre la terraza/iu)) {
      return { ...run, endurance: 0 };
    }
    if (run.scene === '118' && run.endurance > 0 && run.tiempoBogGasTurn !== run.turn &&
        sectionContains(book, '118', /pierdes 5 puntos de resistencia.*gas/iu)) {
      const rank = run.disciplines?.length ?? 0;
      const protectedFromGas = run.disciplines?.some(name => rank >= 7 && /^medicina$/iu.test(name.trim()) ||
        rank >= 4 && /^concentraci[oó]n$/iu.test(name.trim()));
      if (!protectedFromGas) return { ...run, endurance: Math.max(0, run.endurance - 5), tiempoBogGasTurn: run.turn };
    }
    if (run.scene === '99' && run.endurance && sectionContains(book, '99', /coma provocado por el veneno/iu)) {
      return { ...run, endurance: 0 };
    }
    if (run.scene === '261' && run.endurance && run.tiempoBaylonWineTurn !== run.turn &&
        sectionContains(book, '261', /cada trago te permite recobrar 4 puntos de resistencia/iu)) {
      const restored = Math.max(0, Math.min(4, (run.initialEndurance ?? run.endurance) - run.endurance));
      return { ...run, endurance: run.endurance + restored, combatLoss: Math.max(0, (run.combatLoss ?? 0) - restored),
        tiempoBaylonWineTurn: run.turn };
    }
    if (run.scene === '166' && !run.tiempoBaylonVisited &&
        sectionContains(book, '166', /cerradura de la puerta es semejante a la del gran sepulcro/iu)) {
      return { ...run, tiempoBaylonVisited: true };
    }
    if (run.scene === '2' && ['272', '331'].includes(run.last?.from) && run.tiempoPetardTurn !== run.turn &&
        sectionContains(book, '2', /lanzas el petardo contra el muro de la tumba/iu)) {
      return { ...run, inventory: spendPetard(run.inventory), tiempoPetardTurn: run.turn };
    }
    if (run.scene === '101' && run.endurance > 0 && run.endurance < run.initialEndurance &&
        (sectionContains(book, '101', /recobras la resistencia que ten[ií]as al empezar/iu) ||
          book.scenes['101']?.choices?.some(choice => choice.to === '90' &&
            /recobras la resistencia que ten[ií]as al empezar/iu.test(choice.label)))) {
      return { ...run, endurance: run.initialEndurance, combatLoss: 0 };
    }
    const resumingAfterRest = /recobras el nivel de resistencia que tuviste al empezar/iu;
    if (run.scene === '238' && run.endurance > 0 && run.endurance < run.initialEndurance &&
        (sectionContains(book, '238', resumingAfterRest) ||
          book.scenes['238']?.choices?.some(choice => choice.to === '210' && resumingAfterRest.test(choice.label)))) {
      return { ...run, endurance: run.initialEndurance, combatLoss: 0 };
    }
    if (run.scene === '86' && run.tiempoThasInjuryTurn !== run.turn &&
        sectionContains(book, '86', /magullamientos y ara[ñn]azos.*pierdes 2 puntos de resistencia/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 2), tiempoThasInjuryTurn: run.turn };
    }
    if (run.scene === '201' && run.tiempoAgtahBiteTurn !== run.turn &&
        sectionContains(book, '201', /colmillos en tu mu[ñn]eca: pierdes 3 puntos de resistencia/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 3), tiempoAgtahBiteTurn: run.turn };
    }
    if (run.scene === '198' && sectionContains(book, '198', /hace caer al r[ií]o el contenido de la mochila/iu)) {
      const inventory = run.inventory.filter(item => backpackSlots([item]) === 0);
      if (inventory.length !== run.inventory.length) return { ...run, inventory };
    }
    if (['242', '269'].includes(run.scene) && run.tiempoScoutWoundTurn !== run.turn &&
        sectionContains(book, run.scene, /(?:muslo antes de desaparecer en el suelo|se clava en el tronco del [aá]rbol que hay detr[aá]s): pierdes 4 puntos de resistencia/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 4), tiempoScoutWoundTurn: run.turn };
    }
    if (['104', '324'].includes(run.scene) && run.endurance &&
        sectionContains(book, run.scene, /tu vida y tu b[uú]squeda concluyen aqu[ií]/iu)) {
      return { ...run, endurance: 0 };
    }
    if (run.scene === '214' && run.endurance &&
        sectionContains(book, '214', /tu vida y tu b[uú]squeda concluyen aqu[ií]/iu)) {
      return { ...run, endurance: 0 };
    }
    if (run.scene === '57' && run.endurance &&
        sectionContains(book, '57', /tu vida y tu b[uú]squeda acaban de un modo tr[aá]gico/iu)) {
      return { ...run, endurance: 0 };
    }
    if (run.scene === '46' && run.endurance &&
        sectionContains(book, '46', /tu vida y tu b[uú]squeda concluyen tr[aá]gicamente aqu[ií]/iu)) {
      return { ...run, endurance: 0 };
    }
  }
  if (book.id === 'ls-11' && book.mode === 'manual' && run.scene === '83' &&
      run.tiempoTranceTurn !== run.turn && sectionContains(book, '83', /pierdes 2 puntos de resistencia/iu)) {
    return { ...run, endurance: Math.max(0, run.endurance - 2), tiempoTranceTurn: run.turn };
  }
  run = applyTiempoPackLoss(book, applyTorgarBrolLoss(book, applyTorgarFall(book, run)));
  if (book.id === 'ls-11' && book.mode === 'manual' && run.scene === '119' && run.endurance > 0 &&
      run.tiempoMealTurn !== run.turn && sectionContains(book, '119', /recobras 3 puntos de resistencia/iu)) {
    const endurance = Math.max(run.endurance, Math.min(run.endurance + 3, run.initialEndurance ?? Number.MAX_SAFE_INTEGER));
    return { ...run, endurance, tiempoMealTurn: run.turn };
  }
  if (book.id === 'ls-5' && book.mode === 'manual' && !run.desiertoReceivedCrystalStar && receivedCrystalStar(run)) {
    run = { ...run, desiertoReceivedCrystalStar: true };
  }
  if (book.id === 'ls-10' && book.mode === 'manual' && run.torgarInjuryTurn !== run.turn) {
    const concentration = run.disciplines?.some(name => /^concentraci[oó]n$/iu.test(name.trim()));
    const injury = { 15: 1, 26: 1, 34: 2, 64: 5, 77: 5, 99: 4, 121: 2, 134: 3, 135: 3, 192: 3, 208: 2, 210: 2, 213: 5,
      215: 2, 228: 2, 233: concentration ? 0 : 3, 236: 8, 253: 5, 254: 6, 257: 6, 261: 12, 283: 3, 309: 2, 310: 8, 316: 4 }[run.scene];
    if (injury && sectionContains(book, run.scene, new RegExp(`(?:pierdes|has perdido|a costa de) ${injury} puntos? de resistencia`, 'iu'))) {
      return { ...run, endurance: Math.max(0, run.endurance - injury), torgarInjuryTurn: run.turn };
    }
  }
  if (book.id === 'ls-10' && book.mode === 'manual') {
    if (run.scene === '11') {
      const weapons = brokenWeaponOptions(book, run);
      if (weapons.length === 1) return discardBrokenWeapon(book, run, weapons[0]);
    }
    if (['10', '17', '24', '55', '63', '74', '95', '189', '207', '243', '264', '343', '347'].includes(run.scene) && run.endurance &&
        sectionContains(book, run.scene, /tu vida y tu b[uú]squeda concluyen aqu[ií]/iu)) {
      return { ...run, endurance: 0 };
    }
    if (run.scene === '142' && run.weaponLossTurn !== run.turn &&
        sectionContains(book, '142', /echas a perder el arma.*b[oó]rrala de tu carta de acci[oó]n/iu)) {
      const ordinary = run.inventory.findIndex(item => torgarDagger.test(item.trim()));
      const index = ordinary < 0 ? run.inventory.findIndex(item => torgarVashna.test(item.trim())) : ordinary;
      if (index >= 0) return { ...run, inventory: run.inventory.filter((_, at) => at !== index), weaponLossTurn: run.turn };
    }
    const memory = torgarRecollection(book, run.last?.from);
    if (memory && run[memory.field] == null && memory.choices.some(choice => choice.to === run.scene)) {
      return { ...run, [memory.field]: memory.choices[0].to === run.scene };
    }
  }
  if (book.id === 'ls-10' && book.mode === 'manual' && run.scene === '159' &&
      sectionContains(book, '159', /borra el l[aá]tigo de tu lista de objetos especiales/iu)) {
    const inventory = run.inventory.filter(item => !/^l[aá]tigo$/iu.test(item.trim()));
    if (inventory.length !== run.inventory.length) return { ...run, inventory };
  }
  if (book.id === 'ls-6' && book.mode === 'manual' && run.quarlenBillTurn !== run.turn) {
    if (run.scene === '141' && run.last?.from === '5' && run.gold >= 2 && sectionContains(book, '141', quarlenTournamentFee)) {
      return { ...run, gold: run.gold - 2, quarlenBillTurn: run.turn };
    }
    const fee = quarlenInnFees[run.scene];
    if (fee && fee.from === run.last?.from && run.gold >= fee.cost && sectionContains(book, run.scene, fee.match)) {
      return { ...run, quarlenBillTurn: run.turn };
    }
    if (run.scene === '219' && run.last?.from === '232' && run.quarlenBillTurn === run.turn - 1) {
      const index = run.inventory.findIndex(item => mealCount(item) > 0);
      return { ...run, quarlenBillTurn: run.turn,
        inventory: run.inventory.map((item, at) => at === index ? removeMealUnits(item, 1) : item).filter(Boolean) };
    }
  }
  if (book.id === 'ls-6' && book.mode === 'manual') {
    const injury = { 37: 12, 44: 2, 51: 2, 54: 2, 85: 2, 153: 5, 164: 2, 174: 5, 187: 3, 197: 2, 222: 12, 278: 3, 282: 1, 310: 2, 313: 8, 315: 4 }[run.scene] ??
      rhemColdInjury(book.scenes[run.scene], run);
    const injuryText = run.scene === '315' ? /fuerza mental que (?:te|le) hace perder 4 puntos de resistencia/iu :
      new RegExp(`pierdes ${injury} puntos? de resistencia`, 'iu');
    if (injury && run.quarlenInjuryTurn !== run.turn && sectionContains(book, run.scene, injuryText)) {
      return { ...run, endurance: Math.max(0, run.endurance - injury), quarlenInjuryTurn: run.turn };
    }
    if (run.scene === '82' && run.last?.from === '10' && !run.kazonaraPaidPassage &&
        run.inventory.some(item => kazonaraTicket.test(item.trim()))) {
      return { ...run, kazonaraPaidPassage: true };
    }
    if (run.scene === '4') {
      const weapons = brokenWeaponOptions(book, run);
      if (weapons.length === 1) return discardBrokenWeapon(book, run, weapons[0]);
    }
    if (run.scene === '109') return collectFind(book, run, 'rhem:109:mapa');
    if (run.scene === '139') return collectFind(book, run, 'taunor:139:broche');
    if (run.scene === '88') return collectFind(book, run, 'varetta:88:oro');
    if (run.scene === '16') return collectFind(book, run, 'varetta:16:mapa');
    if (run.scene === '193') return collectFind(book, run, 'varetta:193:mapa');
    if (['160', '304'].includes(run.scene)) return collectFind(book, run, 'amory:cess');
    if (run.scene === '49' && sectionContains(book, '49', /el guardia te arrebata.*tarjeta azul/iu)) {
      const inventory = run.inventory.filter(item => !amoryPass.test(item.trim()));
      if (inventory.length !== run.inventory.length) return { ...run, inventory };
    }
    if (run.scene === '293' && sectionContains(book, '293', /borrar la peque[ñn]a llave de plata/iu)) {
      return openTekaroTomb(run);
    }
    const refreshments = ['157', '266'].includes(run.scene);
    const recovered = refreshments ? 1 : { 202: 1, 251: 3 }[run.scene];
    const recoveryText = refreshments ? /restablece 1 punto de tu resistencia/iu :
      new RegExp(`el descanso nocturno te restablece ${recovered} puntos? de resistencia`, 'iu');
    if (recovered && run.endurance > 0 && run.varettaRestTurn !== run.turn && sectionContains(book, run.scene, recoveryText)) {
      const endurance = Math.max(run.endurance, Math.min(run.initialEndurance ?? Number.MAX_SAFE_INTEGER, run.endurance + recovered));
      return { ...run, endurance, varettaRestTurn: run.turn };
    }
    if (run.scene === '161' && (run.gold || run.endurance) &&
        sectionContains(book, '161', /al entregar tu bolsa al ladr[oó]n/iu)) return { ...run, gold: 0, endurance: 0 };
    const fatal = Object.hasOwn(piedraFatal, run.scene) ? piedraFatal[run.scene] : null;
    if (run.endurance && fatal && sectionContains(book, run.scene, fatal)) return { ...run, endurance: 0 };
    if (run.scene === '35' && sectionContains(book, '35', /las ratas han ro[ií]do un agujero.*todos los alimentos/iu)) {
      const inventory = run.inventory.filter(item => !mealCount(item));
      if (inventory.length !== run.inventory.length) return { ...run, inventory };
    }
    if (run.scene === '46' && sectionContains(book, '46', /bast[oó]n de roble que se[ñn]ala su tumba/iu)) {
      const inventory = run.inventory.filter(item => !/^bast[oó]n de roble(?: de cyrilus)?$/iu.test(item.trim()));
      if (inventory.length !== run.inventory.length) return { ...run, inventory };
    }
  }
  if (book.id === 'ls-6' && book.mode === 'manual' && run.scene === '338' &&
      sectionContains(book, '338', /bast[oó]n de roble.*lo recuperas/iu) &&
      !run.inventory.some(item => /^bast[oó]n de roble(?: de cyrilus)?$/iu.test(item.trim()))) {
    return { ...run, inventory: [...run.inventory, 'Bastón de Roble'] };
  }
  if (book.id === 'ls-6' && book.mode === 'manual') {
    const borrowedJakan = run.scene === '335' && run.quarlenLoan === '298';
    run = tournamentEntry(book.scenes[run.scene], run);
    if (borrowedJakan) return run;
  }
  if (book.id === 'ls-6' && book.mode === 'manual' && run.scene === '252' &&
      sectionContains(book, '252', /has ganado el torneo.*arco hecho de madera de roble y plata/iu) && !run.quarlenWonTournament) {
    const hasPrize = run.inventory.some(item => /^arco (?:de plata de duadon|de roble y plata)$/iu.test(item.trim()));
    return { ...run, quarlenWonTournament: true, inventory: hasPrize ? run.inventory : [...run.inventory, 'Arco de Plata de Duadon'] };
  }
  if (book.id === 'ls-6' && book.mode === 'manual' && run.scene === '335' &&
      sectionContains(book, '335', /al partirse el jakan en dos/iu)) {
    const inventory = run.inventory.filter(item => !/^jakan$/iu.test(item.trim()));
    if (inventory.length !== run.inventory.length) return { ...run, inventory };
  }
  if (book.id === 'ls-6' && book.mode === 'manual' && run.scene === '166' && run.quarlenPackTurn !== run.turn &&
      sectionContains(book, '166', /tacha dos objetos de la mochila/iu)) {
    return { ...run, quarlenPackTurn: run.turn, quarlenPackLosses: 2 };
  }
  if (book.id === 'ls-5' && book.mode === 'manual' && run.desiertoInfectionTurn !== run.turn) {
    if (run.desiertoInfectionTurn != null) {
      run = { ...run, endurance: Math.max(0, run.endurance - 2), desiertoInfectionTurn: run.turn };
    } else if (run.scene === '63' && sectionContains(book, '63', /envenenamiento de la sangre/iu)) {
      run = { ...run, desiertoInfectionTurn: run.turn };
    }
  }
  if (book.id === 'ls-5' && book.mode === 'manual') {
    run = loseDesiertoCube(book, startDesiertoGearLoss(book, run));
    const symptoms = desiertoArmSymptoms[run.scene];
    if (!run.desiertoGangrene && symptoms && sectionContains(book, run.scene, symptoms)) {
      run = { ...run, desiertoGangrene: 1 };
    }
    if (run.scene === '166' && sectionContains(book, '166', /no podr[aá]s utilizar ning[uú]n escudo.*resta 3 puntos/iu)) {
      run = { ...run, desiertoGangrene: 2 };
    }
    if (run.scene === '2' && sectionContains(book, '2', /libres de los horribles microbios de la gangrena/iu)) {
      const { desiertoGangrene, ...cured } = run;
      run = run.last?.from === '57' ? { ...cured, desiertoFoughtElix: true } : cured;
    }

    if (run.scene === '321' && ['208', '344'].includes(run.last?.from) &&
        sectionContains(book, '321', /colocas la hierba oede sobre el puente/iu)) {
      const herb = run.inventory.findIndex(item => desiertoOede.test(item.trim()));
      if (herb >= 0) run = { ...run, inventory: run.inventory.filter((_, at) => at !== herb) };
    }
    run = reconcileDesiertoSunSword(book, run);
    if (run.scene === '400' && completedVolume(book, run.scene) && run.endurance > 0) {
      return collectSceneRewards(book, run);
    }
  }
  if (book.id === 'ls-5' && book.mode === 'manual' && run.desiertoInjuryTurn !== run.turn) {
    if ((run.scene === '393' && sectionContains(book, '393', /defensa ps[ií]quica, pierdes 2 puntos/iu) ||
        run.scene === '264' && sectionContains(book, '264', /defensa ps[ií]quica, resta 2 puntos/iu)) &&
        !run.disciplines?.some(name => /^defensa ps[ií]quica$/iu.test(name.trim()))) {
      return { ...run, endurance: Math.max(0, run.endurance - 2), desiertoInjuryTurn: run.turn };
    }
    const injury = {
      8: [2, /te cuesta 2 puntos de resistencia/iu],
      22: [8, /pierdes 8 puntos de resistencia/iu],
      23: [1, /pierdes 1 punto de resistencia/iu],
      34: [1, /resta 1 punto de tu resistencia/iu],
      38: [1, /pierdes 1 punto de resistencia/iu],
      50: [2, /pierdes 2 puntos de resistencia/iu],
      51: [1, /pierdes 1 punto de resistencia/iu],
      72: [1, /pierdes 1 punto de resistencia/iu],
      86: [1, /pierdes 1 punto de resistencia/iu],
      159: [2, /pierdes 2 puntos de resistencia/iu],
      162: [1, /pierdes 1 punto de resistencia antes de continuar/iu],
      164: [1, /pierdes 1 punto de resistencia/iu],
      183: [2, /pierdes 2 puntos de resistencia/iu],
      192: [2, /pierdes 2 puntos de resistencia/iu],
      238: [1, /pierdes 1 punto de resistencia/iu],
      251: [6, /pierdes 6 puntos de resistencia/iu],
      254: [2, /pierdes 2 puntos de resistencia/iu],
      273: [1, /pierdes 1 punto de resistencia/iu],
      278: [3, /pierdes 3 puntos de resistencia/iu],
      284: [3, /pierdes 3 puntos de resistencia/iu],
      285: [2, /pierdes 2 puntos de resistencia/iu],
      287: [1, /pierdes 1 punto de resistencia/iu],
      297: [4, /pierdes 4 puntos de\s*resistencia/iu],
      350: [3, /pierdes 3 puntos de resistencia/iu],
      354: [2, /pierdes 2 puntos de resistencia/iu],
      368: [3, /pierdes 3 puntos de resistencia/iu],
      369: [6, /pierdes 6 puntos de resistencia/iu],
      370: [3, /pierdes 3 puntos de resistencia/iu],
      371: [4, /pierdes 4 puntos de resistencia/iu],
      372: [1, /pierdes 1 punto de resistencia/iu],
      379: [6, /pierdes 6 puntos de resistencia/iu],
      380: [2, /pierdes 2 puntos de resistencia a causa de esa monstruosa resaca/iu],
      40: [2, /pierdes 1 objeto de la mochila.*2 puntos de resistencia/iu],
      108: [2, /pierdes 2 puntos de resistencia debido a los efectos del corrosivo gas/iu],
      385: [12, /pierdes 12 puntos de resistencia/iu]
    }[run.scene];
    if (injury && sectionContains(book, run.scene, injury[1])) {
      return { ...run, endurance: Math.max(0, run.endurance - injury[0]), desiertoInjuryTurn: run.turn };
    }
  }
  if (book.id === 'ls-5' && book.mode === 'manual') {
    const fatal = desiertoFatal[run.scene];
    if (fatal && sectionContains(book, run.scene, fatal)) return { ...run, endurance: 0 };
    if (['310', '341'].includes(run.scene) && sectionContains(book, run.scene, /agarras la llave/iu) &&
        !run.inventory.some(item => /^llave de cobre$/iu.test(item.trim()))) {
      return { ...run, inventory: [...run.inventory, 'Llave de Cobre'] };
    }
    const ropeLeft = run.scene === '29' && sectionContains(book, '29', /a costa de la cuerda/iu);
    const ropeBroken = run.scene === '305' && run.last?.from === '329' && sectionContains(book, '305', /la cuerda se rompe/iu);
    const tinctureSpent = run.scene === '260' && run.last?.from === '239' && sectionContains(book, '260', /vac[ií]as la tintura/iu);
    if (ropeLeft || ropeBroken || tinctureSpent) {
      const item = run.inventory.findIndex(item => (tinctureSpent ? desiertoTombTincture : kalteRope).test(item.trim()));
      if (item >= 0) return { ...run, inventory: run.inventory.filter((_, index) => index !== item) };
    }
    if (['384', '398'].includes(run.scene) && run.last?.from === '325' &&
        sectionContains(book, '325', /hinchas las mejillas y disparas/iu)) {
      const dart = run.inventory.findIndex(item => /^dardo somn[ií]fero$/iu.test(item.trim()));
      if (dart >= 0) return { ...run, inventory: run.inventory.filter((_, index) => index !== dart) };
    }
    const bronzeClue = {
      3: /la fecha del d[ií]a y el n[uú]mero sesenta y siete/iu,
      83: /el n[uú]mero rese[ñn]ado junto a ella es el 67/iu,
      101: /la fecha del d[ií]a y el n[uú]mero 67/iu
    }[run.scene];
    if (bronzeClue && sectionContains(book, run.scene, bronzeClue)) return { ...run, desiertoBronzeCode: 67 };
    if (run.scene === '124' && sectionContains(book, '124', /te desarman y te llevan/iu)) {
      return { ...run, inventory: run.inventory.filter(item => !isWeapon(item) && !/^sommerswerd$/iu.test(item.trim())) };
    }
  }
  if (book.id === 'ls-5' && book.mode === 'manual' && run.endurance && run.desiertoRecoveryTurn !== run.turn) {
    const rest = { 93: [1, /suma 1 punto a tu resistencia/iu], 359: [2, /suma 2 puntos a tu resistencia/iu],
      103: [2, /te restablece 2 puntos de resistencia/iu], 130: [1, /restablece 1 punto de tu resistencia/iu],
      211: [2, /suma 2 puntos a tu resistencia/iu], 237: [1, /suma 1 punto de resistencia/iu] }[run.scene];
    if (rest && sectionContains(book, run.scene, rest[1])) {
      return collectSceneRewards(book, { ...recoverDesiertoEndurance(run, rest[0]), desiertoRecoveryTurn: run.turn });
    }
  }
  if (book.id === 'ls-5' && book.mode === 'manual' && run.scene === '4' && ['59', '138', '174'].includes(run.last?.from) &&
      sectionContains(book, '4', /te agachas para agarrar la espada/iu) && !run.inventory.includes('Espada')) {
    return { ...run, inventory: [...run.inventory, 'Espada'] };
  }
  if (run.desiertoConfiscation && isDesiertoEquipmentRecovery(book, run)) {
    const { desiertoConfiscation: saved, ...restored } = run;
    return { ...restored, inventory: [...saved.inventory, ...run.inventory], gold: Math.min(50, saved.gold + run.gold),
      backpackLost: Boolean(run.backpackLost && saved.backpackLost) };
  }
  if (book.id === 'ls-5' && book.mode === 'manual' && run.scene === '161' && ['20', '135'].includes(run.last?.from) && !run.endurance &&
      run.bookCombat?.scene === run.last.from && sectionContains(book, '161', /restablece la mitad de los puntos de resistencia/iu)) {
    return recoverDesiertoEndurance(run, Math.ceil((run.bookCombat.openingEndurance ?? run.combatLoss ?? 0) / 2));
  }
  if (book.id === 'ls-5' && book.mode === 'manual') {
    const capture = run.scene === '176' && !run.desiertoConfiscation &&
      sectionContains(book, '176', /te despojan de la mochila, de las armas, del dinero/iu) ||
      run.scene === '89' && sectionContains(book, '89', /desarmado y despojado de todo tu equipo/iu) ||
      run.scene === '69' && sectionContains(book, '69', /vendido tu equipo/iu) ||
      run.scene === '10' && sectionContains(book, '10', /te quitan la mochila, las armas, las coronas de oro/iu);
    if (capture) {
      return { ...run, inventory: [], gold: 0, backpackLost: true,
        desiertoConfiscation: run.desiertoConfiscation ??
          { inventory: [...run.inventory], gold: run.gold, backpackLost: Boolean(run.backpackLost) } };
    }
  }
  if (isCastillo(book)) return collectSceneRewards(book, applyCastilloEntry(book, run));
  if (isJungla(book)) {
    const next = applyJunglaEntry(book, run);
    const weapons = brokenWeaponOptions(book, next);
    return weapons.length === 1 ? discardBrokenWeapon(book, next, weapons[0]) : next;
  }
  if (isCaldero(book)) {
    const next = applyCalderoEntry(book, run);
    const weapons = brokenWeaponOptions(book, next);
    return weapons.length === 1 ? discardBrokenWeapon(book, next, weapons[0]) : next;
  }
  if (book.id === 'ls-4' && book.mode === 'manual') {
    if (run.scene === '127' && run.last?.from === '308' && sectionContains(book, '308', /es un elix/iu)) {
      return { ...run, abismoFoughtElix: true };
    }
    const recovery = { 74: 1, 137: 6, 157: 1, 322: 2 }[run.scene];
    if (recovery && run.endurance && run.abismoRestTurn !== run.turn &&
        sectionContains(book, run.scene, new RegExp(`(?:recobras|te devuelven) ${recovery} puntos? de resistencia`, 'iu'))) {
      return { ...run, endurance: Math.max(run.endurance, Math.min(run.endurance + recovery, run.initialEndurance ?? Infinity)), abismoRestTurn: run.turn };
    }
    const fatal = Object.hasOwn(abismoFatal, run.scene) ? abismoFatal[run.scene] : null;
    if (fatal && sectionContains(book, run.scene, fatal)) {
      const captured = run.scene === '177' && sectionContains(book, run.scene, /te arrebatan todo tu equipo/iu);
      return { ...(captured ? withoutEquipment(run) : run), endurance: 0 };
    }
    const injury = { 3: 1, 52: 1, 67: 1, 75: 2, 103: 4, 122: 1, 158: 3, 159: 2, 176: 3, 236: 4, 246: 8, 263: 4, 272: 5, 275: 1, 283: 3, 284: 3, 303: 2, 340: 2, 341: 4 }[run.scene];
    const sweptAway = run.scene === '272' && book.scenes['272']?.choices?.some(choice => choice.to === '79' &&
      /has perdido 5 puntos de resistencia/iu.test(choice.label));
    const injuredOnEntry = injury && run.abismoInjuryTurn !== run.turn &&
      (sweptAway || sectionContains(book, run.scene, run.scene === '159' ? /han robado 2 puntos de resistencia/iu :
        new RegExp(`pierdes? ${injury} puntos? de resistencia`, 'iu')));
    const next = injuredOnEntry ? { ...run, endurance: Math.max(0, run.endurance - injury), abismoInjuryTurn: run.turn } : run;
    if (next.scene === '272' && next.endurance > 0) {
      const weapons = brokenWeaponOptions(book, next);
      return weapons.length === 1 ? discardBrokenWeapon(book, next, weapons[0]) : next;
    }
    if (!next.backpackLost && ['94', '158'].includes(next.scene) &&
        sectionContains(book, next.scene, /has perdido la mochila (?:junto )?con todo (?:su|el) contenido|has perdido la mochila y todo su contenido/iu)) {
      return { ...next, backpackLost: true, inventory: next.inventory.filter(item => abismoBackpackSlots([item]) === 0) };
    }
    if (next.scene === '283' && injuredOnEntry && sectionContains(book, '283', /agarras el frasco/iu)) {
      const flask = next.inventory.findIndex(item => holyWater.test(item.trim()));
      return { ...next, inventory: next.inventory.filter((_, index) => index !== flask) };
    }
    const equipped = next.scene === '167' ? collectFind(book, next, 'abismo:167:mochila') : next;
    return collectSceneRewards(book, equipped);
  }
  const { scene } = run;
  if (isKalte(book)) {
    if (scene === '16' && sectionContains(book, scene, /la puerta habr[aá] aplastado dos de tus objetos/iu)) {
      return { ...run, crushedPackTurn: run.turn, crushedPackLosses: 2 };
    }
    if (scene === '280' && sectionContains(book, scene, /corrosivo jugo digestivo.*pierdes 1 punto de resistencia/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 1) };
    }
    if (scene === '299' && sectionContains(book, scene, altarDischarge) && !kalteDeflectsAltar(book, run)) {
      return { ...run, endurance: Math.max(0, run.endurance - 2) };
    }
    if (['8', '91'].includes(scene) && sectionContains(book, scene, /aceite (?:de baknar )?es un aislante (?:excelente|eficaz)/iu)) {
      return { ...run, baknarOil: true };
    }
    if (scene === '116' && sectionContains(book, scene, /la arrojas al suelo y luego tiras el frasco de laumspur/iu)) {
      const potion = run.inventory.findIndex(item => kalteRedPotion.test(item.trim()));
      return { ...run, inventory: run.inventory.filter((item, index) => index !== potion && !/^piedra centelleante$/iu.test(item.trim())) };
    }
    if (scene === '267' && sectionContains(book, scene, /arrojas lejos el cristal/iu)) {
      return { ...run, inventory: run.inventory.filter(item => !/^piedra centelleante$/iu.test(item.trim())) };
    }
    if (((scene === '187' && sectionContains(book, scene, /al cerrar en torno a tu mu[ñn]eca/iu)) ||
        (scene === '236' && sectionContains(book, scene, /al cerrarse el broche del brazalete/iu))) &&
        !run.inventory.some(item => /^brazalete(?: de oro)?$/iu.test(item.trim()))) {
      return { ...run, inventory: [...run.inventory, 'Brazalete de Oro'] };
    }
    if (scene === '345' && sectionContains(book, scene, /arrancarte el brazalete de la mu[ñn]eca/iu)) {
      return { ...run, inventory: run.inventory.filter(item => !/^brazalete(?: de oro)?$/iu.test(item.trim())) };
    }
    if (scene === '206' && sectionContains(book, scene, /te tuerces un tobillo al caer/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 1) };
    }
    if (scene === '217' && sectionContains(book, scene, /el monolito estalla.*pierdes 10 puntos de resistencia/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 10) };
    }
    if (scene === '196' && sectionContains(book, scene, /bombardeo de hielo y piedras que has sufrido/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 2),
        inventory: run.inventory.filter(item => !isWeapon(item) && !sunSword.test(item.trim())) };
    }
    if ((scene === '193' && sectionContains(book, scene, /golpeado contra una estalactita/iu)) ||
        (scene === '129' && !run.baknarOil && sectionContains(book, scene, /aceite de baknar pierdes 3 puntos/iu)) ||
        (scene === '326' && sectionContains(book, scene, /sientes muy fatigado y pierdes 1 punto/iu))) {
      const loss = scene === '326' ? 1 : scene === '129' ? 3 : 2;
      return { ...run, endurance: Math.max(0, run.endurance - loss) };
    }
    if (scene === '12' && sectionContains(book, scene, /provisiones suficientes para tres comidas, mantas de piel y una cuerda/iu)) {
      const inventory = [...new Set([...run.inventory, 'Mantas de piel', 'Cuerda'])];
      return { ...run, inventory: addMeals(inventory, 2) };
    }
    if (scene === '27' && !run.baknarOil && sectionContains(book, scene, /grasa de baknar, pierdes 2 puntos/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 2) };
    }
    if (scene === '62' && sectionContains(book, scene, /tus ropas est[aá]n heladas y tiesas\. pierdes 3 puntos/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 3) };
    }
    if (scene === '209' && sectionContains(book, scene, /pierdes 2 puntos de resistencia.*la grasa de baknar/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 2) };
    }
    if (scene === '77' && sectionContains(book, scene, /vapores venenosos te hacen perder 1 punto de resistencia/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 1) };
    }
    if ((scene === '79' && sectionContains(book, scene, /suma 6 puntos a tu puntuaci[oó]n actual de resistencia/iu)) ||
        (scene === '157' && sectionContains(book, scene, /se queden dormidos tras su comida/iu))) {
      const used = scene === '157' ? kalteSleepPotion : /^poci[oó]n (?:concentrada de hierbas de las tumbas|de moras de cementerio)$/iu;
      const potion = run.inventory.findIndex(item => used.test(item.trim()));
      const endurance = Math.max(run.endurance, Math.min(run.initialEndurance ?? Infinity, run.endurance + 6));
      return { ...run, endurance, inventory: run.inventory.filter((_, index) => index !== potion) };
    }
    if (scene === '170' && sectionContains(book, scene, /pierdes 6 puntos de resistencia/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 6) };
    }
    if (scene === '83' && sectionContains(book, scene, /defensa ps[ií]quica, su ataque te hace perder 2 puntos/iu) &&
        !run.disciplines?.some(name => /^defensa ps[ií]quica$/iu.test(name.trim()))) {
      return { ...run, endurance: Math.max(0, run.endurance - 2) };
    }
    if (scene === '84' && sectionContains(book, scene, /agarras la piedra azul y regresas/iu)) {
      return { ...run, inventory: [...new Set([...run.inventory, 'Triángulo Azul de Piedra'])] };
    }
    if (scene === '214' && sectionContains(book, scene, /sus u[ñn]as te desgarran la manga de la chaqueta.*pierdes 2 puntos de resistencia/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 2) };
    }
    if ((scene === '140' && sectionContains(book, scene, /te da una cuchillada en la mano\. pierdes 2 puntos/iu)) ||
        (scene === '150' && !run.baknarOil && sectionContains(book, scene, /el descenso de la temperatura te hace perder 2 puntos/iu))) {
      return { ...run, endurance: Math.max(0, run.endurance - 2) };
    }
    if (scene === '308' && sectionContains(book, scene, /el yelmo es ligero y c[oó]modo/iu)) {
      return { ...run, inventory: [...new Set([...run.inventory, 'Yelmo de Plata'])] };
    }
    if (scene === '331' && sectionContains(book, scene, /a menos que domines la disciplina kai de curaci[oó]n, perder[aá]s 4 puntos/iu) &&
        !run.disciplines?.some(name => /^curaci[oó]n$/iu.test(name.trim()))) {
      return { ...run, endurance: Math.max(0, run.endurance - 4) };
    }
  }
  if (isFuego(book) && scene === '240' && sectionContains(book, scene, voyageRecovery) && run.initialEndurance != null) {
    const healing = run.disciplines?.some(name => /^curaci[oó]n$/iu.test(name.trim()));
    const missing = Math.max(0, run.initialEndurance - run.endurance);
    const restored = run.endurance > 0 ? Math.min(missing, healing ? missing : Math.floor((run.combatLoss ?? 0) / 2)) : 0;
    return { ...run, endurance: run.endurance + restored, combatLoss: Math.max(0, (run.combatLoss ?? 0) - restored) };
  }
  if (sceneRestoresEndurance(book, scene) && run.initialEndurance != null && run.endurance < run.initialEndurance) {
    return { ...run, endurance: run.initialEndurance, ...(isFuego(book) ? { combatLoss: 0 } : {}) };
  }
  if (isFuego(book)) {
    if (['37', '148'].includes(scene) && sectionContains(book, scene, /las murallas de ragadorn/iu)) {
      return { ...run, visitedRagadorn: true };
    }
    if (run.last?.from === '15' && scene === '244' && sectionContains(book, '15', portBaxPassword)) return { ...run, knowsPortBaxPassword: true };
    if (scene === '10') return collectFind(book, run, 'fuego:10:billete');
    if (scene === '139') return collectFind(book, run, 'fuego:139:larnuma');
    if (scene === '305') return collectFind(book, run, 'fuego:305:premio');
    if (scene === '263') return collectFind(book, run, 'fuego:263:salvoconducto');
    if (scene === '196' && sectionContains(book, scene, /lord axim retira el sello de hammerdal de tu dedo/iu)) {
      return { ...run, inventory: run.inventory.filter(item => !/^sello de hammerdal$/iu.test(item.trim())) };
    }
    if (scene === '58' || scene === '329') return collectFind(book, run, `fuego:${scene}:apuesta`);
    if (scene === '337' && sectionContains(book, scene, /has perdido las armas que ten[ií]as antes/iu)) {
      return { ...run, inventory: run.inventory.filter(item => !isWeapon(item) || /^(?:lanza m[aá]gica|espada del sol)$/iu.test(item.trim())) };
    }
    if (scene === '194' && sectionContains(book, scene, /te han robado las coronas de oro, la mochila, las armas/iu)) return withoutEquipment(run);
    if (scene === '69' && sectionContains(book, scene, /a menos que poseas la disciplina de defensa ps[ií]quica, pierdes 2 puntos/iu) &&
        !run.disciplines?.some(name => /^defensa ps[ií]quica$/iu.test(name.trim()))) {
      return { ...run, endurance: Math.max(0, run.endurance - 2) };
    }
    if (scene === '321' && !hasMeal(run.inventory) && sectionContains(book, scene, /la pobre cena te deja con hambre y pierdes 2 puntos/iu)) {
      return { ...run, endurance: Math.max(0, run.endurance - 2) };
    }
    if (scene === '72' && sectionContains(book, scene, /a[ñn]ade 1 punto de resistencia/iu) &&
        run.endurance < (run.initialEndurance ?? Number.MAX_SAFE_INTEGER)) return { ...run, endurance: run.endurance + 1 };
    if ((scene === '78' && sectionContains(book, scene, /cota de mallas, desp[oó]jate de ella/iu)) ||
        (scene === '141' && sectionContains(book, scene, /cota de malla, debes despojarte de ella/iu))) {
      return { ...run, endurance: Math.max(0, run.endurance - sceneInjury(book, scene)),
        inventory: run.inventory.filter(item => !/^cota de mallas?$/iu.test(item.trim())) };
    }
    const loss = sceneInjury(book, scene);
    return loss ? { ...run, endurance: Math.max(0, run.endurance - loss) } : run;
  }
  if (!isFirstVolume(book)) return run;
  if (scene === '284' && sectionContains(book, scene, /atravesar el cementerio no va a ser f[aá]cil/iu)) {
    return { ...run, visitedCemetery: true };
  }
  const loss = sceneInjury(book, scene);
  const next = loss ? { ...run, endurance: Math.max(0, run.endurance - loss) } : run;
  if ((scene === '76' || scene === '304') && loss && !next.inventory.some(item => /^gema vordak$/iu.test(item.trim()))) {
    return { ...next, inventory: [...next.inventory, 'Gema Vordak'] };
  }
  if (scene === '236' && loss) {
    return { ...next, combatSkill: next.combatSkill == null ? next.combatSkill : Math.max(0, next.combatSkill - 1),
      inventory: next.inventory.filter(item => !/^gema vordak$/iu.test(item.trim())) };
  }
  if (scene === '205' && sectionContains(book, scene, /su jefe recoge el equipo que t[uú] has echado a un lado/iu)) {
    return withoutEquipment(next);
  }
  if (scene === '269') return collectFind(book, next, '269:recompensa');
  if (scene === '274' && sectionContains(book, scene, /has perdido el arma \(o armas\).*conservas la vida y la mochila/iu)) {
    return { ...next, inventory: next.inventory.filter(item => !isWeapon(item)) };
  }
  if (scene === '277') {
    const weapons = brokenWeaponOptions(book, next);
    if (weapons.length === 1) return discardBrokenWeapon(book, next, weapons[0]);
  }
  if (Object.hasOwn(gearLoss, scene) && sectionContains(book, scene, gearLoss[scene])) {
    return { ...next, backpackLost: true, inventory: next.inventory.filter(item => specialItem.test(item.trim())) };
  }
  if (scene === '161' && sectionContains(book, scene, /tomas la llave y sales de la cámara/iu) &&
      !next.inventory.some(item => /^llave de oro$/iu.test(item.trim()))) {
    return { ...next, inventory: [...next.inventory, 'Llave de oro'] };
  }
  return next;
}
