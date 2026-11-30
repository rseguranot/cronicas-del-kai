import { applyCalderoTheft, calderoShot, dropCalderoPack } from './caldero-rules.js';
import { advance } from './engine.js';
import { hasMagnakaiCircle } from './character-setup.js';
import { castilloBowShot, castilloCorridorCheck, castilloDhaxShot, castilloHazardCheck, castilloSphereCheck, castilloSwordMastery, meleeWeapons } from './castillo-rules.js';
import { junglaBrewCheck, junglaCrossbowCheck, junglaTrial } from './jungla-rules.js';
import { bowMasteryBonus, bowReady, isBow, magnakaiArrowBonus, spendArrow } from './magnakai-inventory.js';
import { desiertoTombTincture, sceneForRun, senoresPitWager, swampPhase } from './scene-rules.js';
import { mealOptions } from './scene-meals.js';
import { tournamentQualifier } from './quarlen-tournament.js';
import { taunorShot } from './taunor-shot.js';
import { rhemCheck } from './rhem-rules.js';
import { quarlenHorseCheck } from './quarlen-horse.js';
import { denkaCheck } from './denka-rules.js';
import { kazonaraCheck } from './soren-voyage.js';
import { varettaRiddle } from './varetta-wager.js';
import { varettaStreetCheck } from './varetta-streets.js';
import { rollVarettaJoust, varettaJoust } from './varetta-joust.js';
import { desiertoArmPenalty, desiertoArmUnavailable, isDesiertoSpiderPassage } from './desierto-wound.js';

const swampLabels = ['Buscar tierra firme', 'Intentar librarte del barro', 'Hacer un último esfuerzo'];
const hasSixthSense = run => run.disciplines?.some(name => /^sexto sentido$/iu.test(name.trim()));
const knows = (run, discipline) => run.disciplines?.some(name => discipline.test(name.trim()));
const torgarProjectileBonus = run =>
  (run.disciplines?.length ?? 0) >= 7 && knows(run, /^maestr[ií]a en el manejo de armas$/iu) ? 2 : 0;
const torgarBowBonus = run => bowMasteryBonus(run) + torgarProjectileBonus(run);

const torgarSniper = {
  targets: '264,121,319', text: /arte (?:de|ce) cazar, (?:a[ñn]ade|suma) 3/iu, threshold: 3, upperThreshold: 6, hunting: 3,
  label: 'Esquivar la flecha del francotirador',
  outcomes: ['La flecha te alcanza de lleno', 'La flecha te roza el hombro', 'Esquivas la flecha']
};

const torgarAssault = {
  11: { targets: '310,229', text: /arte de cazar, suma 2/iu, threshold: 4, hunting: 2,
    label: 'Esquivar el hacha de Shinzar', outcomes: ['El hacha te hiere en el costado', 'El hacha desgarra tu uniforme'] },
  16: torgarSniper,
  44: torgarSniper,
  66: torgarSniper,
  108: { targets: '91,283,153', text: /arte de cazar y la de control animal, suma 3/iu,
    threshold: 2, upperThreshold: 7, hunting: 3, animal: true, label: 'Esquivar las flechas del vado',
    outcomes: ['Las flechas te alcanzan de lleno', 'Una flecha te derriba de la silla', 'Sorteas la primera descarga'] },
  212: { targets: '221,32', text: /entre 0 y 4/iu, threshold: 5, label: 'Resolver la carrera de Adamas',
    outcomes: ['Un pedrusco alcanza a Adamas', 'Adamas vuelve a cubierto'] },
  224: { targets: '265,43', text: /primado o alguno superior, suma 2/iu, threshold: 7, hunting: 2, rank: 4,
    label: 'Saltar entre las rocas', outcomes: ['La corriente te arrastra', 'Alcanzas la roca y cruzas'] },
  284: { targets: '236,183', text: /control animal y de arte de cazar, suma 3/iu, threshold: 5, hunting: 3, animal: true,
    label: 'Resolver la caída del caballo', outcomes: ['El caballo cae sobre ti', 'Ruedas hasta la zanja'] },
  330: { targets: '243,99,184', text: /solaris, a[ñn]ade 2 m[aá]s/iu, threshold: 2, upperThreshold: 8, hunting: 2, solaris: 2,
    label: 'Correr hacia la puerta', outcomes: ['Los cascotes te derriban', 'Colocas el cristal y regresas herido', 'Colocas el cristal y vuelves ileso'] },
  332: { targets: '348,47', text: /c[ií]rculo de la ciencia de solaris, suma 3/iu, threshold: 7, solaris: 3,
    label: 'Bajar por la escalera', outcomes: ['El capitán Drakkar te descubre', 'Pasas inadvertido'] }
};

const torgarChasm = {
  27: { targets: '54,15', text: /arte de cazar, a[ñn]ade 3/iu, threshold: 4,
    label: 'Saltar sin la mochila y las armas', outcomes: ['Quedas colgado de las raíces', 'Alcanzas la otra orilla'] },
  48: { targets: '304,289', text: /entre 0 y 4/iu, threshold: 5,
    label: 'Balancearte con la Cuerda', outcomes: ['El Excavapiedras sale de la pared', 'Cruzas y recuperas la Cuerda'] },
  103: { targets: '154,215', text: /arte de cazar, suma 3/iu, threshold: 7,
    label: 'Saltar con el equipo', outcomes: ['El borde se desmorona', 'Alcanzas la otra orilla con el equipo'] }
};

const desiertoTowerChecks = {
  15: { targets: '151,175', edition: /guardi[aá]n u otro superior, resta 1/iu, threshold: 8, reverse: true,
    bonus: run => (run.disciplines?.length ?? 0) >= 7 ? -1 : 0,
    label: 'Buscar un escondite', outcomes: ['Encuentras un escondite', 'El enemigo te descubre'] },
  198: { targets: '25,141', edition: /disciplina de caza, suma 3/iu, threshold: 7,
    bonus: run => knows(run, /^caza$/iu) ? 3 : 0,
    label: 'Esquivar el dardo', outcomes: ['El dardo te alcanza', 'Esquivas el dardo'] },
  239: { targets: '260,324,303', edition: /caza, rastreo y camuflaje, suma 2/iu, threshold: 5,
    bonus: run => ([/^caza$/iu, /^rastreo$/iu, /^camuflaje$/iu].every(discipline => knows(run, discipline)) ? 2 : 0) +
      ((run.disciplines?.length ?? 0) >= 7 ? 3 : 0),
    directItem: desiertoTombTincture, directChoices: ['260'], outcomeChoices: ['324', '303'],
    label: 'Acercarte al centinela', outcomes: ['El centinela te descubre', 'Sorprendes al centinela'] },
  23: { targets: '77,192,114', edition: /si has perdido el uso de un brazo, resta 3/iu, threshold: 0, upperThreshold: 7,
    bonus: (run, book) => (knows(run, /^caza$/iu) ? 2 : 0) - (desiertoArmUnavailable(book, run) ? 3 : 0),
    label: 'Trepar por la chimenea', outcomes: ['Caes al barro', 'Alcanzas el conducto con heridas', 'Alcanzas el conducto'] },
  49: { targets: '106,189', edition: /rango kai de sabio, suma 3/iu, threshold: 6,
    bonus: run => Number(knows(run, /^caza$/iu) ?? false) + ((run.disciplines?.length ?? 0) >= 9 ? 3 : 0),
    label: 'Saltar al paso del correo', outcomes: ['Fallas el salto', 'Alcanzas al correo'] },
  205: { targets: '234,293', edition: /0 y 4/iu, threshold: 5, reverse: true,
    bonus: () => 0, label: 'Resolver el salto desde la torre', outcomes: ['Caes en el estanque', 'La caída es mortal'] },
  222: { targets: '378,262', edition: /0 y 2/iu, threshold: 3, reverse: true,
    bonus: () => 0, label: 'Escabullirte del Vordak', outcomes: ['El Vordak pasa de largo', 'No consigues pasar inadvertido'] },
  229: { targets: '385,251', edition: /sexto sentido, suma 3/iu, threshold: 7,
    bonus: run => hasSixthSense(run) ? 3 : 0,
    label: 'Resolver la explosión del cubo', outcomes: ['Recibes doce puntos de daño', 'Recibes seis puntos de daño'] },
  242: { targets: '262,378', edition: /defensa ps[ií]quica, suma 3/iu, threshold: 7,
    bonus: run => (knows(run, /^camuflaje$/iu) ? 2 : 0) + (knows(run, /^defensa ps[ií]quica$/iu) ? 3 : 0),
    label: 'Ocultarte del Vordak', outcomes: ['No consigues ocultarte', 'El Vordak pasa de largo'] },
  282: { targets: '295,357,389,236', edition: /camuflaje, suma 2/iu, threshold: 5, upperThreshold: 10,
    bonus: run => (knows(run, /^(?:caza|camuflaje)$/iu) ? 2 : 0) + ((run.disciplines?.length ?? 0) >= 8 ? 3 : 0),
    directDiscipline: /^poder mental sobre la materia$/iu, directChoices: ['295'], outcomeChoices: ['357','389','236'],
    label: 'Cruzar la pasarela', outcomes: ['Te intercepta en la pasarela', 'Llegas a la plataforma y te descubre', 'Llegas sin que te vea'] },
  305: { targets: '293,234', edition: /0 y 2/iu, threshold: 3,
    bonus: () => 0, label: 'Resolver la caída al jardín', outcomes: ['La caída es mortal', 'Caes en el estanque'] },
  325: { targets: '384,398', edition: /de cualquier arma/iu, threshold: 4,
    bonus: run => knows(run, /^dominio en el manejo de armas$/iu) ? 2 : 0,
    label: 'Disparar el Dardo Somnífero', outcomes: ['El dardo no alcanza al centinela', 'El centinela queda inconsciente'] },
  392: { targets: '364,218', edition: /rango del kai de sabio, suma 3/iu, threshold: 7,
    bonus: run => 2 * (Number(run.endurance > 25) - Number(run.endurance < 15)) + ((run.disciplines?.length ?? 0) >= 9 ? 3 : 0),
    label: 'Resolver el efecto de la cerveza de Bor', outcomes: ['Pierdes el sentido', 'Resistes el efecto de la cerveza'] }
};

const kalteChecks = {
  54: {
    targets: '250,268', edition: /de poder mental sobre la materia o de ataque ps[ií]quico, suma 3/iu,
    threshold: 5,
    buttons: run => knows(run, /^(?:poder mental sobre la materia|ataque ps[ií]quico)$/iu)
      ? [{ bonus: 3, label: 'Abrir el frasco con disciplina · +3' }] : [{ bonus: 0, label: 'Intentar abrir el frasco' }],
    outcomes: ['El cuello del frasco se rompe', 'Abres el frasco sin romperlo']
  },
  86: {
    targets: '47,194', edition: /con el arma que est[aá]s utilizando, puedes sumar 3/iu, threshold: 8,
    buttons: run => {
      const options = [{ bonus: 0, label: 'Forzar la cerradura' }];
      const weapon = run.weaponMastery?.trim();
      const mastered = /^(?:espada|espada de hueso)$/iu.test(weapon ?? '') ? /^espada de hueso$/iu :
        /^(?:daga|puñal)$/iu.test(weapon ?? '') ? /^(?:daga|puñal)(?: de hueso)?$/iu : null;
      if (mastered && knows(run, /^dominio en el manejo de armas$/iu) && run.inventory.some(item => mastered.test(item.trim()))) {
        options.push({ bonus: 3, label: 'Forzar con el arma que dominas · +3' });
      }
      return options;
    },
    outcomes: ['La cerradura resiste', 'El mecanismo cede']
  },
  94: {
    targets: '176', edition: /entre 7 y 9, el agua helada/iu, threshold: 7,
    buttons: () => [{ bonus: 0, label: 'Luchar por llegar a la orilla' }],
    outcomes: ['Alcanzas la orilla', 'El agua helada te paraliza'], terminal: true
  },
  96: {
    targets: '59,214', edition: /grasa de baknar, suma 2/iu, threshold: 9,
    buttons: run => [{ bonus: run.baknarOil ? 2 : 0,
      label: run.baknarOil ? 'Esconderte del Kalkoth · +2' : 'Esconderte del Kalkoth' }],
    outcomes: ['El Kalkoth pasa de largo', 'El Kalkoth descubre tu escondite']
  },
  142: {
    targets: '284,32', edition: /la roca comienza a hendirse/iu, threshold: 6,
    buttons: () => [{ bonus: 0, label: 'Golpear la roca antes de que lleguen los Kalkoths' }],
    outcomes: ['La roca cae y cierra el paso', 'La roca resiste y los Kalkoths te alcanzan']
  },
  149: {
    targets: '286,333', edition: /para ver si has evitado su golpe/iu, threshold: 5,
    buttons: run => [{ bonus: 0, label: 'Intentar esquivar la lanza' },
      ...(knows(run, /^(?:rastreo|caza|sexto sentido)$/iu) ? [{ bonus: 2, label: 'Esquivar con disciplina · +2' }] : [])],
    outcomes: ['La lanza te roza y caes al suelo', 'La lanza solo desgarra tu manga']
  },
  155: {
    targets: '248,191', edition: /resistencia es inferior a 10, resta 2/iu, threshold: 3,
    buttons: run => [{ bonus: run.endurance < 10 ? -2 : run.endurance > 20 ? 1 : 0, label: 'Bajar por los escalones de hielo' }],
    outcomes: ['Pierdes pie en la escalera', 'Bajas sin caer']
  },
  179: {
    targets: '39,296', edition: /la escudilla escondida en tu chaquet[oó]n/iu, threshold: 5,
    buttons: () => [{ bonus: 0, label: 'Acercarte a los guardias con el disfraz' }],
    outcomes: ['El disfraz engaña a los guardias', 'Los guardias sospechan de ti'], reverse: true
  },
  183: {
    targets: '89,215', edition: /disciplina kai de caza, suma 2/iu, threshold: 4,
    buttons: run => knows(run, /^caza$/iu)
      ? [{ bonus: 2, label: 'Avanzar con Caza · +2' }] : [{ bonus: 0, label: 'Avanzar por el corredor' }],
    outcomes: ['Los lobos te alcanzan', 'Dejas atrás a los lobos']
  },
  185: {
    targets: '22,326', edition: /sexto sentido, puedes sumar 2/iu, threshold: 5,
    buttons: run => [{ bonus: 0, label: 'Concentrarte en la cerradura' },
      ...(hasSixthSense(run) ? [{ bonus: 2, label: 'Usar Sexto Sentido · +2' }] : [])],
    outcomes: ['El encantamiento protege la cerradura', 'Abres el cofre con la mente']
  },
  211: {
    targets: '95,196', edition: /inferior a 10, resta 3 al n[uú]mero/iu, threshold: 4,
    buttons: run => [{ bonus: run.endurance < 10 ? -3 : 0,
      label: run.endurance < 10 ? 'Correr hacia la arcada · −3' : 'Correr hacia la arcada' }],
    outcomes: ['El ciclón te arrastra', 'Alcanzas la arcada']
  },
  283: {
    targets: '53,16,113', edition: /disciplina kai de caza, puedes sumar 3/iu, threshold: 5, upperThreshold: 8,
    buttons: run => [{ bonus: 0, label: 'Correr bajo la puerta' },
      ...(knows(run, /^caza$/iu) ? [{ bonus: 3, label: 'Correr bajo la puerta con Caza · +3' }] : [])],
    outcomes: ['La puerta se cierra antes de que cruces', 'Cruzas, pero la puerta aplasta parte de la mochila', 'Cruzas antes de que se cierre']
  },
  284: {
    targets: '94,176', edition: /si tu total actual de resistencia es inferior a 8, resta 2/iu, threshold: 4,
    buttons: run => {
      const penalty = run.endurance < 8 ? -2 : 0;
      return [{ bonus: penalty, label: 'Saltar de un bloque de hielo a otro' },
        ...(knows(run, /^caza$/iu) ? [{ bonus: penalty + 2, label: 'Cruzar el río con Caza' }] : [])];
    },
    outcomes: ['Caes al agua helada', 'Cruzas a la otra orilla']
  },
  302: {
    targets: '37,193,243', edition: /disciplina kai de sexto sentido, puedes sumar 2/iu, threshold: 2, upperThreshold: 8,
    buttons: run => [{ bonus: 0, label: 'Avanzar hacia la luz' },
      ...(hasSixthSense(run) ? [{ bonus: 2, label: 'Guiarte con Sexto Sentido · +2' }] : [])],
    outcomes: ['El descenso se complica', 'Llegas al fondo tras golpear la roca', 'Llegas al fondo sin caer']
  },
  346: {
    targets: '195,232', edition: /si dominas la disciplina kai de caza, puedes sumar 2/iu, threshold: 4,
    buttons: run => [{ bonus: 0, label: 'Saltar la grieta' },
      ...(knows(run, /^caza$/iu) ? [{ bonus: 2, label: 'Saltar con Caza · +2' }] : [])],
    outcomes: ['No alcanzas el otro lado', 'Aterrizas al otro lado']
  }
};

const tiempoGuakorBreath = {
  targets: '310,49', threshold: 6, hunting: true, action: 'Esquivar el aliento del Zhengha',
  outcomes: ['El aliento te alcanza', 'Evitas el aliento']
};
const tiempoGuakorChecks = {
  109: { targets: '130,295', threshold: 7, action: 'Intentar disuadir al lagarto', outcomes: ['El lagarto insiste en atacarte', 'El lagarto se retira'] },
  157: { targets: '349,230', threshold: 9, action: 'Ocultarte entre los peñascos', outcomes: ['El Zhengha descubre tu escondite', 'El Zhengha se aleja'] },
  60: { targets: '73,179,338', threshold: 3, upperThreshold: 7, action: 'Huir bajo las ramas',
    outcomes: ['Pierdes provisiones y dos objetos', 'Pierdes tres objetos de la mochila', 'Pierdes equipo de la mochila y un objeto especial'] },
  62: tiempoGuakorBreath,
  95: tiempoGuakorBreath,
  349: tiempoGuakorBreath
};

const tiempoGuakorShots = {
  193: { targets: '95,19,241', outcomes: ['La flecha no alcanza la cabeza', 'La flecha roza el ojo', 'Alcanzas el ojo del Zhengha'] },
  284: { targets: '220,127,21', outcomes: ['La flecha pasa sobre la boca', 'Hieres al gusano', 'La flecha acierta en la boca'] }
};

const abismoRunningChecks = {
  183: { targets: '198,338', printed: /disciplina de camuflaje, a[ñn]ade 4/iu, discipline: /^camuflaje$/iu,
    adjustment: 4, label: 'Decir la contraseña', outcomes: ['Los guardianes desconfían', 'Te franquean la entrada'] },
  271: { targets: '9,104', printed: /disciplina de caza, a[ñn]ade 2/iu, discipline: /^caza$/iu,
    adjustment: 2, label: 'Correr por la pasarela', outcomes: ['Te aferras a los tablones', 'Corres hacia el borde'] }
};

export function scriptedChance(book, run) {
  if (book.mode !== 'manual') return null;
  const scene = book.scenes[run.scene];
  const choices = scene.choices ?? [];
  const joust = book.id === 'ls-6' && varettaJoust(scene, run);
  if (joust?.maximum) return { kind: 'varetta-wager', buttons: [], maximum: joust.maximum, joust, directChoices: ['336'] };
  if (book.id === 'ls-6' && run.scene === '34' && choices.length === 1 && choices[0].to === '211' &&
      /tabla de la suerte y s[uú]male 5/iu.test(scene.text.join(' '))) {
    return { kind: 'varetta-guard-purse', buttons: [{ bonus: 0, label: 'Contar las coronas de la bolsa' }] };
  }
  const riddle = varettaRiddle(book, run);
  if (riddle?.maximum && !riddle.amount) {
    return { kind: 'varetta-wager', buttons: [], maximum: riddle.maximum };
  }
  const pitWager = senoresPitWager(book, run);
  if (pitWager?.maximum >= 10 && !pitWager.amount) {
    return { kind: 'senores-pit-wager', buttons: [], maximum: pitWager.maximum, directChoices: ['254'] };
  }
  if (book.id === 'ls-4' && run.scene === '67' && choices.map(choice => choice.to).join(',') === '292,242,263,278' &&
      !sceneForRun(book, run).skipTableRoll) {
    const bonus = knows(run, /^(?:caza|poder mental sobre la materia)$/iu) ? 2 : 0;
    return { kind: 'abismo-disc', buttons: [{ bonus, label: bonus ? 'Esquivar el disco con disciplina · +2' : 'Esquivar el disco' }],
      check: { threshold: 5, upperThreshold: 9, outcomes: ['El disco te derriba', 'El disco te hiere en el hombro', 'El disco se clava en la rueda'] } };
  }
  if (book.id === 'ls-4' && run.scene === '75' && choices.map(choice => choice.to).join(',') === '192,16' &&
      scene.text.some(text => /disciplina de camuflaje, a[ñn]ade 3/iu.test(text))) {
    const bonus = knows(run, /^camuflaje$/iu) ? 3 : 0;
    return { kind: 'abismo-door', buttons: [{ bonus, label: bonus ? 'Llegar a la puerta con Camuflaje · +3' : 'Arrastrarte hacia la puerta' }],
      check: { threshold: 6, outcomes: ['Un bandido bloquea la salida', 'Alcanzas la puerta entreabierta'] } };
  }
  const abismoRunningCheck = book.id === 'ls-4' ? abismoRunningChecks[run.scene] : null;
  if (abismoRunningCheck && choices.map(choice => choice.to).join(',') === abismoRunningCheck.targets &&
      scene.text.some(text => abismoRunningCheck.printed.test(text))) {
    const bonus = knows(run, abismoRunningCheck.discipline) ? abismoRunningCheck.adjustment : 0;
    const label = run.tableRoll == null ? abismoRunningCheck.label : 'Resolver la tirada guardada';
    return { kind: 'abismo-running-check', buttons: [{ bonus, label: label + (bonus ? ' · +' + bonus : '') }],
      check: { threshold: 7, outcomes: abismoRunningCheck.outcomes } };
  }
  if (book.id === 'ls-4' && run.scene === '112' && choices.map(choice => choice.to).join(',') === '42,303' &&
      /menor que 10, resta 3.*mayor que 20, suma 3/iu.test(scene.text.join(' '))) {
    const bonus = run.endurance < 10 ? -3 : run.endurance > 20 ? 3 : 0;
    return { kind: 'maaken-bridge-impact',
      buttons: [{ bonus, label: (run.tableRoll == null ? 'Aferrarte a la pasarela' : 'Resolver la tirada guardada') +
        (bonus < 0 ? ' · −3' : bonus > 0 ? ' · +3' : '') }],
      check: { threshold: 5, outcomes: ['Caes al pozo', 'Sigues aferrado a la pasarela'] } };
  }
  if (book.id === 'ls-4' && run.scene === '117' && choices.map(choice => choice.to).join(',') === '22,99,256' &&
      !sceneForRun(book, run).skipTableRoll) {
    const bonus = knows(run, /^(?:sexto sentido|rastreo)$/iu) ? 3 : 0;
    return { kind: 'maaken-crossing', buttons: [{ bonus, label: 'Tantear la pasarela a oscuras' }],
      check: { threshold: 7, outcomes: ['Pierdes pie en la pasarela', 'Alcanzas el otro extremo'] } };
  }
  if (book.id === 'ls-4' && run.scene === '173' && choices.map(choice => choice.to).join(',') === '275,143,179' &&
      !sceneForRun(book, run).skipTableRoll) {
    const bonus = run.inventory.some(item => /^(?:pico|pala)$/iu.test(item.trim())) ? 2 : 0;
    return { kind: 'maaken-prop', buttons: [{ bonus, label: bonus ? 'Golpear el puntal con una herramienta · +2' : 'Golpear el puntal' }],
      check: { threshold: 7, outcomes: ['El puntal aguanta', 'El puntal se parte'] } };
  }
  if (book.id === 'ls-4' && run.scene === '35' && choices.map(choice => choice.to).join(',') === '147,231' &&
      scene.text.some(text => /guardi[aá]n.*a[ñn]ade 3/iu.test(text))) {
    const bonus = knows(run, /^caza$/iu) || (run.disciplines?.length ?? 0) >= 7 ? 3 : 0;
    return { kind: 'maaken-bridge-charge', buttons: [{ bonus, label: bonus ? 'Sorprender al guardián · +3' : 'Sorprender al guardián' }],
      check: { threshold: 8, outcomes: ['El guardián se vuelve', 'Sorprendes al guardián en la pasarela'] } };
  }
  if (book.id === 'ls-4' && run.scene === '43' && choices.map(choice => choice.to).join(',') === '262,111' &&
      scene.text.some(text => /poder mental sobre la materia.*a[ñn]ade 1/iu.test(text))) {
    const discipline = knows(run, /^(?:poder mental sobre la materia|dominio (?:de|sobre) las armas|maestr[ií]a en el manejo de (?:las )?armas)$/iu);
    const senses = knows(run, /^(?:caza|sexto sentido)$/iu);
    const bonus = Number(discipline) + 2 * Number(senses);
    return { kind: 'abismo-field-roll', buttons: [{ bonus, label: 'Reaccionar a tiempo' + (bonus ? ` · +${bonus}` : '') }],
      check: { threshold: 7, outcomes: ['El jinete se adelanta', 'Te adelantas al jinete'] } };
  }
  if (book.id === 'ls-4' && ['207', '249'].includes(run.scene) &&
      choices.map(choice => choice.to).join(',') === (run.scene === '207' ? '336,218' : '153,323,39') &&
      scene.text.some(text => /maestr[ií]a con las armas.*a[ñn]ade 2/iu.test(text))) {
    const mastery = knows(run, /^(?:dominio (?:de|sobre) las armas|maestr[ií]a (?:con las armas|en el manejo de (?:las )?armas))$/iu);
    const bonus = mastery ? 2 : 0;
    const check = run.scene === '207' ? { thresholds: [5], outcomes: ['La flecha falla', 'La flecha alcanza su objetivo'] } :
      { thresholds: [4, 8], outcomes: ['La flecha falla', 'El tiro cambia el combate', 'La flecha alcanza su objetivo'] };
    return { kind: 'abismo-field-arrow', buttons: [{ bonus, label: bonus ? 'Disparar con Maestría · +2' : 'Disparar' }], check };
  }
  if (book.id === 'ls-4' && run.scene === '128' && choices.map(choice => choice.to).join(',') === '103,98' &&
      scene.text.some(text => /disciplina de caza a[ñn]ade 3/iu.test(text))) {
    const bonus = knows(run, /^caza$/iu) ? 3 : 0;
    return { kind: 'abismo-hatch', buttons: [{ bonus, label: bonus ? 'Alcanzar la trampilla · +3' : 'Alcanzar la trampilla' }],
      check: { threshold: 5, outcomes: ['El guerrero te hiere antes de escapar', 'Cierras la trampilla a tiempo'] } };
  }
  if (book.id === 'ls-4' && run.scene === '309' && choices.map(choice => choice.to).join(',') === '138,244' &&
      scene.text.some(text => /disciplina de camuflaje, a[ñn]ade 4/iu.test(text))) {
    const bonus = knows(run, /^camuflaje$/iu) ? 4 : 0;
    return { kind: 'maaken-ramp', buttons: [{ bonus, label: bonus ? 'Descender con Camuflaje · +4' : 'Bajar por la rampa' }],
      check: { threshold: 8, outcomes: ['Los guardias te ven en la rampa', 'Pasas sin que te vean'] } };
  }
  if (book.id === 'ls-4' && run.scene === '343' && choices.map(choice => choice.to).join(',') === '194,61' &&
      scene.text.some(text => /20 puntos o m[aá]s, a[ñn]ade 3.*12 puntos o menos, resta 2/iu.test(text))) {
    const bonus = run.endurance >= 20 ? 3 : run.endurance <= 12 ? -2 : 0;
    return { kind: 'maaken-river', buttons: [{ bonus, label: 'Esquivar el tentáculo' + (bonus === 3 ? ' · +3' : bonus === -2 ? ' · −2' : '') }],
      check: { threshold: 7, outcomes: ['El golpe te derriba al río', 'Te mantienes a bordo'] } };
  }
  if (book.id === 'ls-4' && ['194', '234'].includes(run.scene) && run.tableRoll == null && choices[0]?.to === '32' &&
      scene.text.some(text => /0 equivale a 10.*(?:aguantar|soportar) bajo el agua/iu.test(text))) {
    return { kind: 'maaken-breath', buttons: [{ bonus: 0, label: 'Tirar para saber cuánto aguantas bajo el agua' }] };
  }
  if (book.id === 'ls-11' && run.scene === '312' && choices.length === 1 && choices[0].to === '106' &&
      scene.text.some(text => /0\s*=\s*10.*recobrar/iu.test(text))) {
    return { kind: 'tiempo-sphere-recovery', buttons: [{ bonus: 0, label: 'Recobrar resistencia de la esfera' }] };
  }
  if (book.id === 'ls-11' && run.scene === '244' && choices.map(choice => choice.to).join(',') === '239,279' &&
      scene.text.some(text => /si tienes una cuerda, suma 1.*rango del magnakai de primado.*a[ñn]ade 3/iu.test(text))) {
    const rope = run.inventory.some(item => /^(?:rollo de )?cuerda$/iu.test(item.trim()));
    const hunting = (run.disciplines?.length ?? 0) >= 4 && knows(run, /^arte de cazar$/iu);
    const bonus = Number(rope) + (hunting ? 3 : 0);
    return { kind: 'tiempo-haagadar-climb', buttons: [{ bonus, label: 'Superar la cornisa' + (bonus ? ' · +' + bonus : '') }],
      check: { threshold: 5, outcomes: ['El viento te arranca de la pared', 'Superas la cornisa'] } };
  }
  if (book.id === 'ls-11' && run.scene === '322' && bowReady(run) && choices.map(choice => choice.to).join(',') === '105,286' &&
      scene.text.some(text => /maestr[ií]a en el manejo de armas en lo que se refiere al arco/iu.test(text))) {
    const bonus = bowMasteryBonus(run);
    return { kind: 'tiempo-jozinda-shot', buttons: [{ bonus, label: 'Disparar al ojo del Jozinda' + (bonus ? ' · +3' : '') }],
      check: { threshold: 9, outcomes: ['La flecha rebota en las escamas', 'La flecha alcanza al Jozinda'], arrow: true } };
  }
  const guakorShot = book.id === 'ls-11' && tiempoGuakorShots[run.scene];
  if (guakorShot && bowReady(run) && choices.map(choice => choice.to).join(',') === guakorShot.targets &&
      scene.text.some(text => /a[ñn]ade las bonificaciones que puedas tener por destreza con armas/iu.test(text))) {
    const bonus = magnakaiArrowBonus(run);
    return { kind: 'tiempo-guakor-shot', buttons: [{ bonus, label: 'Resolver el disparo' + (bonus ? ' · +' + bonus : '') }],
      check: { threshold: 5, upperThreshold: 9, outcomes: guakorShot.outcomes, arrow: true } };
  }
  const guakor = book.id === 'ls-11' && tiempoGuakorChecks[run.scene];
  if (guakor && choices.map(choice => choice.to).join(',') === guakor.targets) {
    const bonus = guakor.hunting && knows(run, /^(?:concentraci[oó]n|arte de cazar)$/iu) ? 4 : 0;
    return { kind: 'tiempo-guakor-crossing', buttons: [{ bonus, label: guakor.action + (bonus ? ' · +4' : '') }],
      check: { threshold: guakor.threshold, upperThreshold: guakor.upperThreshold, outcomes: guakor.outcomes } };
  }
  if (book.id === 'ls-11' && run.scene === '5' && choices.map(choice => choice.to).join(',') === '202,318' &&
      scene.text.some(text => /compartes una comida con arke/iu.test(text)) &&
      /\b0 y 6\b/u.test(choices[0].label) && /\b7 y 9\b/u.test(choices[1].label)) {
    return { kind: 'tiempo-guakor-crossing', buttons: [{ bonus: 0, label: 'Cruzar la planicie de Guakor' }],
      check: { threshold: 7, outcomes: ['Divisas un Zhengha', 'Algo se mueve entre las peñas'] } };
  }
  if (book.id === 'ls-11' && run.scene === '13' && choices.map(choice => choice.to).join(',') === '271,199' &&
      scene.text.some(text => /a[ñn]ade 1 punto por cada disciplina del magnakai/iu.test(text))) {
    const bonus = run.disciplines?.length ?? 0;
    return { kind: 'tiempo-reptile', buttons: [{ bonus, label: 'Calmar al reptil' + (bonus ? ` · +${bonus}` : '') }],
      check: { threshold: 9, outcomes: ['El reptil se dispone a atacar', 'Consigues calmar al reptil'] } };
  }
  if (book.id === 'ls-11' && run.scene === '75' && choices.map(choice => choice.to).join(',') === '167,142,240' &&
      choices.some(choice => /invisibilidad/iu.test(choice.label))) {
    if (knows(run, /^invisibilidad$/iu)) return { kind: 'tiempo-hide', buttons: [], directChoices: ['167'] };
    return { kind: 'tiempo-hide', buttons: [{ bonus: 0, label: run.tableRoll == null ?
      'Aguardar en el escondite' : 'Resolver la tirada guardada' }],
      check: { threshold: 5, outcomeChoices: ['142', '240'], reverse: true, outcomes: ['Pasan de largo', 'Descubren tu escondite'] } };
  }
  if (book.id === 'ls-11' && run.scene === '243' && choices.map(choice => choice.to).join(',') === '57,110' &&
      scene.text.some(text => /c[ií]rculo de la ciencia de solaris, suma 3/iu.test(text))) {
    const bonus = hasMagnakaiCircle(run.disciplines, 'solaris') ? 3 : 0;
    return { kind: 'tiempo-river-cart', buttons: [{ bonus, label: bonus ? 'Dominar el carro · Solaris +3' : 'Dominar el carro' }],
      check: { threshold: 4, outcomes: ['El carro sigue fuera de control', 'Consigues dominar el carro'] } };
  }
  if (book.id === 'ls-11' && ['198', '316'].includes(run.scene) && choices.map(choice => choice.to).join(',') === '128,214' &&
      scene.text.some(text => /control animal, suma 3/iu.test(text))) {
    const bonus = knows(run, /^control animal$/iu) ? 3 : 0;
    return { kind: 'tiempo-beam', buttons: [{ bonus, label: bonus ? 'Zafarte · Control Animal +3' : 'Zafarte' }],
      check: { threshold: 4, outcomeChoices: ['214', '128'], outcomes: ['El ataque es mortal', 'Logras volver al puente'] } };
  }
  if (book.id === 'ls-11' && run.scene === '189' && choices.map(choice => choice.to).join(',') === '104,269,342' &&
      scene.text.some(text => /arte de cazar, a[ñn]ade 1.*despu[eé]s de las tres primeras/iu.test(text))) {
    const bonus = knows(run, /^arte de cazar$/iu) ? Math.max(0, run.disciplines.length - 3) : 0;
    return { kind: 'tiempo-scout-dart', buttons: [{ bonus, label: bonus ? `Esquivar el dardo · +${bonus}` : 'Esquivar el dardo' }],
      check: { threshold: 3, upperThreshold: 8, outcomes: ['El dardo te alcanza de lleno', 'El dardo te hiere', 'Esquivas el dardo'] } };
  }
  const roofShotTargets = { 76: '249,171,113', 151: '147,326,17', 333: '45,263,287' };
  if (book.id === 'ls-11' && choices.map(choice => choice.to).join(',') === roofShotTargets[run.scene] &&
      /comprendido entre 0 y 4/iu.test(choices[0].label)) {
    const bonus = magnakaiArrowBonus(run);
    return { kind: 'tiempo-roof-shot', buttons: [{ bonus, label: bonus ? 'Resolver el disparo · +' + bonus : 'Resolver el disparo' }],
      check: { threshold: 5, upperThreshold: 9, outcomes: ['La flecha falla', 'La flecha hiere al guerrero', 'La flecha alcanza de lleno'] } };
  }
  if (book.id === 'ls-11' && run.scene === '192' && choices.map(choice => choice.to).join(',') === '65,146,304' &&
      scene.text.some(text => /es el disparo de una cerbatana/iu.test(text))) {
    return { kind: 'tiempo-scout-dart', buttons: [{ bonus: 0, label: 'Esquivar el dardo del claro' }],
      check: { threshold: 4, upperThreshold: 8, outcomes: ['El dardo te alcanza de lleno', 'El dardo te roza el cuello', 'Esquivas el dardo'] } };
  }
  if (book.id === 'ls-11' && ['299', '332'].includes(run.scene) && choices.length === 1 && choices[0].to === '165' &&
      scene.text.some(text => /arte de cazar, resta 2/iu.test(text))) {
    const bonus = knows(run, /^arte de cazar$/iu) ? -2 : 0;
    return { kind: 'tiempo-river-fall', buttons: [{ bonus, label: bonus ? 'Resolver la caída · Arte de Cazar −2' : 'Resolver la caída' }] };
  }
  const tower = book.id === 'ls-5' ? desiertoTowerChecks[run.scene] : null;
  if (tower && choices.map(choice => choice.to).join(',') === tower.targets &&
      (scene.text.some(line => tower.edition.test(line)) || choices.some(choice => tower.edition.test(choice.label)))) {
    if (tower.directDiscipline && knows(run, tower.directDiscipline) ||
        tower.directItem && run.inventory.some(item => tower.directItem.test(item.trim()))) {
      return { kind: 'desierto-tower', buttons: [], directChoices: tower.directChoices };
    }
    const bonus = tower.bonus(run, book);
    const label = run.scene === '23' && run.tableRoll != null ? 'Aplicar la tirada guardada' :
      tower.label + (bonus > 0 ? ' · +' + bonus : bonus < 0 ? ' · −' + -bonus : '');
    return { kind: 'desierto-tower', buttons: [{ bonus, label }], check: tower };
  }
  if (isDesiertoSpiderPassage(book, run.scene) && desiertoArmUnavailable(book, run)) {
    return { kind: 'desierto-spiders', buttons: [{ bonus: 0,
      label: run.tableRoll == null ? 'Pasar junto a las arañas' : 'Aplicar la tirada guardada' }] };
  }
  if (book.id === 'ls-5' && run.scene === '224' && choices.map(choice => choice.to).join(',') === '308,319,287,240,370,257' &&
      scene.text.some(text => /rango del kai de aspirante.*suma 2/iu.test(text))) {
    const directChoices = [
      ...(knows(run, /^afinidad animal$/iu) ? ['308'] : []),
      ...(run.inventory.some(item => /^medall[oó]n de [óo]nice$/iu.test(item.trim())) ? ['319'] : [])
    ];
    if (directChoices.length) return { kind: 'desierto-aviary', buttons: [], directChoices };
    const bonus = (run.disciplines?.length ?? 0) >= 6 ? 2 : 0;
    return { kind: 'desierto-aviary', buttons: [{ bonus, label: 'Acercarte al ave' + (bonus ? ' · +2' : '') }],
      check: { thresholds: [1, 4, 8], outcomeChoices: ['257', '370', '240', '287'],
        outcomes: ['El ave te derriba', 'El ave te cierra el paso', 'Debes defenderte', 'Alcanzas la silla'] } };
  }
  if (book.id === 'ls-5' && run.scene === '301' && choices.map(choice => choice.to).join(',') === '363,259' &&
      scene.text.some(text => /rango del kai de guardi[aá]n.*resta 2/iu.test(text))) {
    const bonus = -((run.disciplines?.length ?? 0) >= 7 ? 2 : 0) - (knows(run, /^caza$/iu) ? 1 : 0);
    return { kind: 'desierto-projectile', buttons: [{ bonus, label: 'Saltar al jardín' + (bonus ? ' · −' + -bonus : '') }],
      check: { threshold: 5, reverse: true, outcomes: ['Saltas a cubierto en el jardín', 'Los dardos te alcanzan en la verja'] } };
  }
  if (book.id === 'ls-5' && run.scene === '360' && choices.map(choice => choice.to).join(',') === '226,297,334' &&
      scene.text.some(text => /luego elige tambi[eé]n al azar otro n[uú]mero/iu.test(text))) {
    const bonus = knows(run, /^caza$/iu) ? 1 : 0;
    return { kind: 'desierto-reaction', buttons: [{ bonus, label: 'Comparar dos tiradas' + (bonus ? ' · +1 a la primera' : '') }] };
  }
  if (book.id === 'ls-5' && run.scene === '118' && choices.map(choice => choice.to).join(',') === '89,21' &&
      scene.text.some(text => /rango del kai de guerrero/iu.test(text))) {
    const bonus = (knows(run, /^caza$/iu) ? 2 : 0) + ((run.disciplines?.length ?? 0) >= 8 ? 1 : 0);
    return { kind: 'desierto-projectile', buttons: [{ bonus, label: 'Esquivar el dardo' + (bonus ? ' · +' + bonus : '') }],
      check: { threshold: 4, outcomes: ['El dardo te alcanza y te desvaneces', 'El dardo se clava en tu capa'] } };
  }
  if (book.id === 'ls-5' && run.scene === '381' && choices.map(choice => choice.to).join(',') === '368,252' &&
      scene.text.some(text => /disciplina de caza, suma 2/iu.test(text))) {
    const bonus = knows(run, /^caza$/iu) ? 2 : 0;
    return { kind: 'desierto-projectile', buttons: [{ bonus, label: 'Esquivar el hacha' + (bonus ? ' · +' + bonus : '') }],
      check: { threshold: 5, outcomes: ['El hacha te hiere', 'Apartas los pies a tiempo'] } };
  }
  if (book.id === 'ls-5' && run.scene === '372' && choices.map(choice => choice.to).join(',') === '269,366,277' &&
      scene.text.some(text => /rango kai de aspirante/iu.test(text))) {
    if (knows(run, /^poder mental sobre la materia$/iu)) {
      return { kind: 'desierto-projectile', buttons: [], directChoices: ['269'] };
    }
    const bonus = (run.disciplines?.length ?? 0) >= 6 ? 2 : 0;
    return { kind: 'desierto-projectile', buttons: [{ bonus, label: 'Alcanzar el cerrojo' + (bonus ? ' · +' + bonus : '') }],
      check: { threshold: 4, outcomeChoices: ['366', '277'], outcomes: ['Un dardo te alcanza', 'Llegas al cerrojo'] } };
  }
  if (book.id === 'ls-5' && run.scene === '152' && choices.map(choice => choice.to).join(',') === '5,38,87' &&
      scene.text.some(text => /rango de kai de sabio, suma otros 2/iu.test(text))) {
    const bonus = (knows(run, /^caza$/iu) ? 2 : 0) + ((run.disciplines?.length ?? 0) >= 9 ? 2 : 0);
    return { kind: 'desierto-ledge', buttons: [{ bonus, label: 'Rodear la torre por el saledizo' + (bonus ? ' · +' + bonus : '') }],
      check: { threshold: 3, upperThreshold: 9, outcomes: ['Cede el saledizo', 'Te aferras al reborde', 'Llegas a las ventanas abiertas'] } };
  }
  if (book.id === 'ls-5' && (run.scene === '11' && choices.map(choice => choice.to).join(',') === '167,190' ||
      run.scene === '146' && choices.map(choice => choice.to).join(',') === '44,190') &&
      scene.text.some(text => /disciplina de camuflaje o caza, resta 2/iu.test(text))) {
    const bonus = knows(run, /^(?:camuflaje|caza)$/iu) ? -2 : 0;
    const end = run.scene === '11' ? 'norte' : 'oeste';
    return { kind: 'desierto-forge', buttons: [{ bonus, label: 'Cruzar hacia la puerta ' + end + (bonus ? ' · −2' : '') }],
      check: { threshold: 3, reverse: true, outcomes: ['Alcanzas la puerta sin ser visto', 'El armero te descubre'] } };
  }
  if (book.id === 'ls-5' && run.scene === '48' && choices.map(choice => choice.to).join(',') === '34,80' &&
      scene.text.some(text => /rango del kai de guardi[aá]n.*suma 3/iu.test(text))) {
    const bonus = (run.disciplines?.length ?? 0) >= 7 ? 3 : 0;
    return { kind: 'desierto-lock', buttons: [{ bonus, label: bonus ? 'Mover la cerradura con el rango de Guardián · +3' : 'Mover la cerradura con Poder Mental' }],
      check: { threshold: 5, outcomes: ['La cerradura resiste', 'La cerradura cede'] } };
  }
  if (book.id === 'ls-5' && run.scene === '127' && choices.map(choice => choice.to).join(',') === '159,93' &&
      scene.text.some(text => /tabla de la suerte y s[uú]male 10/iu.test(text))) {
    return { kind: 'desierto-door', requiresCombatSkill: true, buttons: [{ bonus: 10, label: 'Intentar derribar la puerta · +10' }] };
  }
  if (book.id === 'ls-5' && run.scene === '125' && choices.map(choice => choice.to).join(',') === '50,191' &&
      scene.text.some(text => /disciplina del kai de caza suma 2/iu.test(text))) {
    const bonus = knows(run, /^caza$/iu) ? 2 : 0;
    return { kind: 'desierto-balance', buttons: [{ bonus, label: bonus ? 'Cruzar los remos con Caza · +2' : 'Mantener el equilibrio en los remos' }],
      check: { threshold: 4, outcomes: ['Resbalas de los remos', 'Logras mantener el equilibrio'] } };
  }
  if (book.id === 'ls-5' && run.scene === '56' && choices.map(choice => choice.to).join(',') === '7,28' &&
      scene.text.some(text => /s[oó]lo encierra una flecha/iu.test(text))) {
    const bonus = knows(run, /^dominio en el manejo de armas$/iu) ? 2 : 0;
    return { kind: 'desierto-jakan', buttons: [{ bonus, label: bonus ? 'Disparar con Dominio en el manejo de armas · +2' : 'Disparar la única flecha' }],
      check: { threshold: 4, outcomes: ['La flecha no alcanza las botellas', 'La flecha rompe las botellas'] } };
  }
  if (book.id === 'ls-5' && run.scene === '180' && choices.map(choice => choice.to).join(',') === '45,120,193' &&
      scene.text.some(text => /sexto sentido o de caza, suma 3/iu.test(text))) {
    if (knows(run, /^ataque ps[ií]quico$/iu)) return { kind: 'desierto-dagger', buttons: [], directChoices: ['45'] };
    const bonus = knows(run, /^(?:sexto sentido|caza)$/iu) ? 3 : 0;
    return { kind: 'desierto-dagger', buttons: [{ bonus, label: bonus ? 'Reaccionar al lanzamiento · +3' : 'Reaccionar al lanzamiento' }],
      check: { threshold: 6, outcomeChoices: ['120', '193'], outcomes: ['La daga te alcanza', 'Esquivas la daga'] } };
  }
  const qualifier = book.id === 'ls-6' ? tournamentQualifier(scene, run) : null;
  if (qualifier) return qualifier;
  if (book.id === 'ls-6' && run.scene === '69' && choices.map(choice => choice.to).join(',') === '128,246' &&
      /invisibilidad, suma 5/iu.test(scene.text.join(' '))) {
    const bonus = knows(run, /^invisibilidad$/iu) ? 5 : 0;
    const label = run.tableRoll == null ? 'Ocultarte en el nicho' : 'Resolver la tirada guardada';
    return { kind: 'taunor-hide', buttons: [{ bonus, label: label + (bonus ? ' · +5 por Invisibilidad' : '') }],
      check: { threshold: 6, outcomes: ['El yawshath te descubre', 'El yawshath pasa de largo'] } };
  }
  if (book.id === 'ls-6' && run.scene === '72' && choices.map(choice => choice.to).join(',') === '36,166,274' &&
      scene.text.some(text => /control animal suma 2/iu.test(text))) {
    const bonus = knows(run, /^control animal$/iu) ? 2 : 0;
    return { kind: 'quarlen-jump', buttons: [{ bonus, label: bonus ? 'Saltar con Control Animal · +2' : 'Saltar el carro' }],
      check: { threshold: 2, upperThreshold: 8, outcomes: ['El caballo rehúsa saltar', 'Caes y se abre la mochila', 'El caballo salva el carro'] } };
  }
  if (book.id === 'ls-6' && run.scene === '261' && choices.map(choice => choice.to).join(',') === '99,187,22' &&
      scene.text.some(text => /control animal, suma 3/iu.test(text))) {
    const bonus = knows(run, /^control animal$/iu) ? 3 : 0;
    return { kind: 'quarlen-pikes', buttons: [{ bonus, label: bonus ? 'Esquivar las picas con Control Animal · +3' : 'Esquivar las picas' }],
      check: { threshold: 3, upperThreshold: 7, outcomes: ['Las picas te derriban', 'Una pica te alcanza', 'Rompes las picas y escapas'] } };
  }
  if (book.id === 'ls-10' && run.scene === '267' && choices.map(choice => choice.to).join(',') === '208,33' &&
      scene.text.some(text => /arte de cazar, suma 3/iu.test(text))) {
    const bonus = knows(run, /^arte de cazar$/iu) ? 3 : 0;
    return { kind: 'torgar-dagger', buttons: [{ bonus, label: bonus ? 'Esquivar la daga con Arte de Cazar · +3' : 'Esquivar la daga' }],
      check: { threshold: 5, outcomes: ['La daga te roza', 'Esquivas la daga'] } };
  }
  const chasm = book.id === 'ls-10' && Object.hasOwn(torgarChasm, run.scene) ? torgarChasm[run.scene] : null;
  if (chasm && choices.map(choice => choice.to).join(',') === chasm.targets &&
      (scene.text.some(line => chasm.text.test(line)) || choices.some(choice => chasm.text.test(choice.label)))) {
    const bonus = run.scene !== '48' && knows(run, /^arte de cazar$/iu) ? 3 : 0;
    const action = run.tableRoll == null ? chasm.label : 'Resolver la tirada guardada';
    return { kind: 'torgar-chasm', buttons: [{ bonus, label: action + (bonus ? ' · +3 por Arte de Cazar' : '') }],
      check: { threshold: chasm.threshold, outcomes: chasm.outcomes } };
  }
  if (book.id === 'ls-10' && run.scene === '70' && bowReady(run) && choices.map(choice => choice.to).join(',') === '336,349,195' &&
      scene.text.some(text => /bonificaciones.+lanzamiento de proyectiles/iu.test(text))) {
    const bonus = torgarBowBonus(run);
    const action = run.tableRoll == null ? 'Disparar al lobo' : 'Resolver la tirada guardada';
    return { kind: 'torgar-bow', buttons: [{ bonus, label: action + (bonus ? ' · +' + bonus : '') }],
      check: { arrow: true, threshold: 3, upperThreshold: 8, outcomes: ['La flecha roza al lobo', 'La flecha hiere al lobo en la boca', 'La flecha derriba al lobo'] } };
  }
  if (book.id === 'ls-10' && run.scene === '96' && (bowReady(run) || run.tableRoll != null) &&
      choices.map(choice => choice.to).join(',') === '9,272' &&
      scene.text.some(text => /a[ñn]ade las bonificaciones que puedas tener/iu.test(text))) {
    const bonus = magnakaiArrowBonus(run) + torgarProjectileBonus(run);
    const action = run.tableRoll == null ? 'Disparar a Shinzar' : 'Resolver la tirada guardada';
    return { kind: 'torgar-bow', buttons: [{ bonus, label: action + (bonus ? ' · +' + bonus : '') }],
      check: { arrow: true, threshold: 8, outcomes: ['La flecha falla', 'La flecha alcanza a Shinzar'] } };
  }
  if (book.id === 'ls-10' && run.scene === '293' && bowReady(run) && choices.map(choice => choice.to).join(',') === '149,164' &&
      scene.text.some(text => /maestr[ií]a en el manejo de armas.*suma.*bonificaciones/iu.test(text))) {
    const bonus = torgarBowBonus(run);
    const action = run.tableRoll == null ? 'Disparar a la esfera' : 'Resolver la tirada guardada';
    return { kind: 'torgar-bow', buttons: [{ bonus, label: action + (bonus ? ' · +' + bonus : '') }],
      check: { arrow: true, threshold: 8, outcomes: ['La flecha no rompe la esfera', 'La flecha rompe la esfera'] } };
  }
  const assault = book.id === 'ls-10' && Object.hasOwn(torgarAssault, run.scene) ? torgarAssault[run.scene] : null;
  if (assault && choices.map(choice => choice.to).join(',') === assault.targets &&
      (scene.text.some(line => assault.text.test(line)) || choices.some(choice => assault.text.test(choice.label)))) {
    const hunting = assault.hunting && knows(run, /^arte de cazar$/iu) &&
      (run.disciplines?.length ?? 0) >= (assault.rank ?? 0) &&
      (!assault.animal || knows(run, /^control animal$/iu)) ? assault.hunting : 0;
    const bonus = hunting + (assault.solaris && hasMagnakaiCircle(run.disciplines, 'solaris') ? assault.solaris : 0);
    const action = run.tableRoll == null ? assault.label : 'Resolver la tirada guardada';
    return { kind: 'torgar-assault', buttons: [{ bonus, label: action + (bonus ? ' · +' + bonus : '') }],
      check: { threshold: assault.threshold, upperThreshold: assault.upperThreshold, outcomes: assault.outcomes } };
  }
  if (book.id === 'ls-10' && run.scene === '94' && choices.map(choice => choice.to).join(',') === '13,107,338' &&
      !hasMagnakaiCircle(run.disciplines, 'solaris') && scene.text.some(line => /invisibilidad, a[ñn]ade 2/iu.test(line))) {
    const bonus = knows(run, /^invisibilidad$/iu) ? 2 : 0;
    const action = run.tableRoll == null ? 'Ocultarte bajo el puente' : 'Resolver la tirada guardada';
    return { kind: 'torgar-assault', buttons: [{ bonus, label: action + (bonus ? ' · +2' : '') }],
      check: { threshold: 7, outcomeChoices: ['107', '338'],
        outcomes: ['El Caballero de la Muerte te descubre', 'El Caballero de la Muerte pasa de largo'] } };
  }
  if (book.id === 'ls-10' && run.scene === '234' && choices.map(choice => choice.to).join(',') === '312,178' &&
      scene.text.some(text => /c[ií]rculo de la ciencia de fuego, suma 5/iu.test(text))) {
    const bonus = hasMagnakaiCircle(run.disciplines, 'fuego') ? 5 : 0;
    const action = run.tableRoll == null ? 'Proteger a Jarel' : 'Resolver la tirada guardada';
    return { kind: 'torgar-jarel', buttons: [{ bonus, label: action + (bonus ? ' · +5' : '') }],
      check: { threshold: 7, outcomes: ['Hieres al lobo y se vuelve contra ti', 'Derribas al lobo antes de que alcance a Jarel'] } };
  }
  if (book.id === 'ls-10' && run.scene === '235' && choices.map(choice => choice.to).join(',') === '182,279' &&
      scene.text.some(text => /arte de cazar, suma 1.*c[ií]rculo de la ciencia de solaris, suma 2/iu.test(text))) {
    const bonus = Number(Boolean(knows(run, /^arte de cazar$/iu))) + (hasMagnakaiCircle(run.disciplines, 'solaris') ? 2 : 0);
    const action = run.tableRoll == null ? 'Esquivar a la serpiente' : 'Resolver la tirada guardada';
    return { kind: 'torgar-serpent', buttons: [{ bonus, label: action + (bonus ? ' · +' + bonus : '') }],
      check: { threshold: 6, outcomes: ['La serpiente te muerde', 'Esquivas la mordedura'] } };
  }
  if (book.id === 'ls-10' && run.scene === '194' && choices.map(choice => choice.to).join(',') === '67,335' &&
      scene.text.some(text => /c[ií]rculo de la ciencia de solaris, suma 3/iu.test(text))) {
    const bonus = hasMagnakaiCircle(run.disciplines, 'solaris') ? 3 : 0;
    const action = run.tableRoll == null ? 'Acercarte al vado sin hacer ruido' : 'Resolver la tirada guardada';
    return { kind: 'torgar-ford', buttons: [{ bonus, label: action + (bonus ? ' · +3' : '') }],
      check: { threshold: 7, outcomes: ['Los Krorn te descubren', 'Alcanzas el vado sin que te vean'] } };
  }
  if (book.id === 'ls-10' && run.scene === '166' && choices.length === 1 && choices[0].to === '186' &&
      scene.text.some(text => /arte de cazar, resta 2/iu.test(text))) {
    const bonus = knows(run, /^arte de cazar$/iu) ? 2 : 0;
    const action = run.tableRoll == null ? 'Resolver la herida en el río' : 'Resolver la tirada guardada';
    return { kind: 'torgar-arrow-wound', atRiver: true, buttons: [{ bonus, label: action + (bonus ? ' · −2 de daño' : '') }] };
  }
  if (book.id === 'ls-10' && run.scene === '203' && choices.length === 1 && choices[0].to === '190' &&
      scene.text.some(text => /medicina, resta 3.*pierdes al arrancarte las flechas/iu.test(text))) {
    const bonus = knows(run, /^medicina$/iu) ? 3 : 0;
    const action = run.tableRoll == null ? 'Arrancarte las flechas' : 'Resolver la tirada guardada';
    return { kind: 'torgar-arrow-wound', buttons: [{ bonus, label: action + (bonus ? ' · −3 de daño' : '') }] };
  }
  if (book.id === 'ls-10' && run.scene === '281' && choices.length === 1 && choices[0].to === '156' &&
      scene.text.some(text => /0\s*=\s*10.*r[eé]stalo de los puntos de resistencia/iu.test(text))) {
    return { kind: 'torgar-surge', buttons: [{
      label: run.tableRoll == null ? 'Resolver el desgaste de la Acometida Psíquica' : 'Resolver la tirada guardada', bonus: 0
    }] };
  }
  if (book.id === 'ls-10' && run.scene === '128' && choices.map(choice => choice.to).join(',') === '95,233' &&
      scene.text.some(text => /daga o una estaca, resta 3/iu.test(text))) {
    const hunting = knows(run, /^arte de cazar$/iu) ? 2 : 0;
    const buttons = [...new Set(meleeWeapons(run, {}))].map(weapon => {
      const bonus = hunting + (/^(?:daga|estaca)\b/iu.test(weapon.trim()) ? -3 : /^(?:hacha|maza)\b/iu.test(weapon.trim()) ? 1 : 0);
      const action = run.tableRoll == null ? 'Golpear con ' : 'Resolver la tirada guardada con ';
      return { bonus, label: action + weapon + (bonus ? ' · ' + (bonus > 0 ? '+' + bonus : '−' + -bonus) : '') };
    });
    if (buttons.length) return { kind: 'torgar-amulet', buttons,
      check: { threshold: 7, outcomes: ['El eslabón resiste', 'Rompes el eslabón y arrebatas el amuleto'] } };
  }
  const shadowGate = { 'ls-11': '20', 'ls-12': '94' }[book.id];
  if (shadowGate && run.scene === book.start && choices.length === 1 && choices[0].to === shadowGate &&
      scene.text.some(text => /(?:si (?:escoges|eliges) el? ?0|si escoges 0),? cuenta como 10/iu.test(text))) {
    return { kind: 'shadow-gate', buttons: [{ label: 'Atravesar la Puerta de las Sombras', bonus: 0 }] };
  }
  if (book.id === 'ls-12' && run.scene === '21' && choices.map(choice => choice.to).join(',') === '244,152' &&
      scene.text.some(line => /por cada disciplina del magnakai.*suma 1/iu.test(line))) {
    const bonus = run.disciplines?.length ?? 0;
    return { kind: 'senores-mental-shield', buttons: [{ bonus, label: 'Sostener el escudo psíquico · +' + bonus }],
      check: { threshold: 7, outcomes: ['Rechazas el ataque con una herida', 'Rechazas el ataque sin heridas'] } };
  }
  if (book.id === 'ls-12' && run.scene === '180' && run.tableRoll == null && choices.length === 1 && choices[0].to === '71' &&
      scene.text.some(text => /0 es igual a 10.*heridas causadas por la metralla/iu.test(text))) {
    return { kind: 'senores-shrapnel', buttons: [{ label: 'Resolver las heridas de metralla', bonus: 0 }] };
  }
  if (book.id === 'ls-12' && ['135', '186'].includes(run.scene) && bowReady(run) &&
      choices.map(choice => choice.to).join(',') === '313,105' &&
      /bonificaci[oó](?:n|nes).*habilidad.*arco/iu.test(scene.text.join(' '))) {
    const bonus = bowMasteryBonus(run);
    return { kind: 'senores-xargath-shot',
      buttons: [{ bonus, label: 'Disparar a la oreja' + (bonus ? ' · +' + bonus : '') }],
      check: { arrow: true, threshold: 9, outcomes: ['La flecha rebota en la coraza', 'La flecha alcanza el oído'] } };
  }
  if (book.id === 'ls-12' && run.scene === '74' && choices.map(choice => choice.to).join(',') === '177,42,288,332' &&
      /disciplina del magnakai de concentraci[oó]n.*rango de principal/iu.test(choices[0].label)) {
    if (knows(run, /^concentraci[oó]n$/iu) && (run.disciplines?.length ?? 0) >= 6) {
      return { kind: 'senores-burning-sail', buttons: [], directChoices: ['177'] };
    }
    return { kind: 'senores-burning-sail', buttons: [{ bonus: 0, label: 'Apartar la vela en llamas' }],
      check: { thresholds: [4, 7], outcomeChoices: ['42', '288', '332'], outcomes: ['La vela te corta la frente', 'La botavara te golpea el hombro', 'Esquivas la botavara'] } };
  }
  if (book.id === 'ls-12' && run.scene === '172' && run.tableRoll == null && choices.length === 1 && choices[0].to === '222' &&
      /0 es igual a 10.*c[ií]rculo de la ciencia de solaris, resta 2/iu.test(scene.text.join(' '))) {
    const bonus = hasMagnakaiCircle(run.disciplines, 'solaris') ? 2 : 0;
    return { kind: 'senores-deck-fall', buttons: [{ bonus, label: 'Resolver la caída' + (bonus ? ' · Solaris −2 de daño' : '') }] };
  }
  if (book.id === 'ls-12' && run.scene === '209' && choices.map(choice => choice.to).join(',') === '309,151' &&
      /por cada disciplina del magnakai.*tres habilidades iniciales, a[ñn]ade 1/iu.test(scene.text.join(' '))) {
    const bonus = Math.max(0, (run.disciplines?.length ?? 0) - 3);
    return { kind: 'senores-deck-helm', buttons: [{ bonus, label: 'Maniobrar con el timón' + (bonus ? ' · +' + bonus : '') }],
      check: { threshold: 10, outcomes: ['El acorazado embiste el casco', 'El acorazado pasa rozando la nave'] } };
  }
  if (book.id === 'ls-12' && run.scene === '155' && choices.map(choice => choice.to).join(',') === '341,9,319' &&
      /arte de cazar, a[ñn]ade 1.*c[ií]rculo de la ciencia de solaris, a[ñn]ade 3/iu.test(scene.text.join(' '))) {
    const bonus = Number(Boolean(knows(run, /^arte de cazar$/iu))) + (hasMagnakaiCircle(run.disciplines, 'solaris') ? 3 : 0);
    return { kind: 'senores-thrown-sword', buttons: [{ bonus, label: 'Esquivar la espada' + (bonus ? ' · +' + bonus : '') }],
      check: { thresholds: [3, 9], outcomes: ['La espada te hiere de muerte', 'La espada te corta el hombro', 'Esquivas la espada'] } };
  }
  if (book.id === 'ls-12' && run.scene === '107' && choices.map(choice => choice.to).join(',') === '245,211' &&
      (bowReady(run) || run.tableRoll != null) && scene.text.some(text => /bonificaciones pertinentes por tu habilidad con el arco/iu.test(text))) {
    const bonus = magnakaiArrowBonus(run);
    const label = run.tableRoll == null ? 'Disparar la segunda flecha' : 'Resolver el disparo guardado';
    return { kind: 'senores-coast-shot', buttons: [{ bonus, label: label + (bonus ? ' · +' + bonus : '') }],
      check: { threshold: 7, outcomes: ['Pierdes la flecha y el arco', 'Aciertas y recuperas la flecha'] } };
  }
  if (book.id === 'ls-12' && run.scene === '111' && choices.map(choice => choice.to).join(',') === '8,279' &&
      scene.text.some(text => /cada disciplina del magnakai.*aparte de las tres iniciales/iu.test(text))) {
    const bonus = Math.max(0, (run.disciplines?.length ?? 0) - 3);
    return { kind: 'senores-coast-hide', buttons: [{ bonus, label: 'Escabullirte entre las rocas' + (bonus ? ' · +' + bonus : '') }],
      check: { threshold: 8, outcomes: ['La patrulla te descubre', 'Te alejas sin que te vean'] } };
  }
  if (book.id === 'ls-12' && run.scene === '46' && choices.map(choice => choice.to).join(',') === '348,70' &&
      scene.text.some(text => /invisibilidad y pantalla ps[ií]quica, suma 4/iu.test(text))) {
    const bonus = knows(run, /^invisibilidad$/iu) && knows(run, /^pantalla ps[ií]quica$/iu) ? 4 : 0;
    return { kind: 'senores-coast-hide', buttons: [{ bonus, label: 'Ocultarte en las sombras' + (bonus ? ' · +4' : '') }],
      check: { threshold: 6, outcomes: ['El vigía te descubre', 'El vigía pasa de largo'] } };
  }
  if (book.id === 'ls-12' && run.scene === '86' && choices.map(choice => choice.to).join(',') === '22,227' &&
      scene.text.some(text => /invisibilidad, suma 2.*arte de cazar.*rango de primado.*s[uú]male 3/iu.test(text))) {
    const invisibility = knows(run, /^invisibilidad$/iu) ? 2 : 0;
    const hunting = (run.disciplines?.length ?? 0) >= 4 && knows(run, /^arte de cazar$/iu) ? 3 : 0;
    const bonus = invisibility + hunting;
    return { kind: 'senores-climb-wall', buttons: [{ bonus, label: 'Escalar el muro' + (bonus ? ' · +' + bonus : '') }],
      check: { threshold: 7, outcomes: ['Los centinelas te detectan', 'Superas el muro sin alertar a los centinelas'] } };
  }
  if (book.id === 'ls-12' && run.scene === '96' && choices.map(choice => choice.to).join(',') === '72,161' &&
      scene.text.some(text => /c[ií]rculo de luz y el c[ií]rculo de solaris, a[ñn]ade 3/iu.test(text))) {
    const bonus = hasMagnakaiCircle(run.disciplines, 'luz') && hasMagnakaiCircle(run.disciplines, 'solaris') ? 3 : 0;
    return { kind: 'senores-wall-fall', buttons: [{ bonus, label: 'Recobrar el equilibrio' + (bonus ? ' · +3' : '') }],
      check: { threshold: 5, outcomes: ['El golpe te deja aturdido', 'Te incorporas tras la caída'] } };
  }
  if (book.id === 'ls-12' && run.scene === '206' && choices.map(choice => choice.to).join(',') === '62,123' &&
      scene.text.some(text => /si tienes una cuerda, a[ñn]ade 1.*rango de primado.*suma 2.*solaris, a[ñn]ade 3/iu.test(text))) {
    const rope = run.inventory.some(item => /^(?:rollo de )?cuerda$/iu.test(item.trim())) ? 1 : 0;
    const hunting = (run.disciplines?.length ?? 0) >= 4 && knows(run, /^arte de cazar$/iu) ? 2 : 0;
    const bonus = rope + hunting + (hasMagnakaiCircle(run.disciplines, 'solaris') ? 3 : 0);
    return { kind: 'senores-cave-ledge', buttons: [{ bonus, label: 'Atravesar la cornisa' + (bonus ? ' · +' + bonus : '') }],
      check: { threshold: 5, outcomes: ['Pierdes pie en la cornisa', 'Alcanzas el otro lado'] } };
  }
  if (book.id === 'ls-12' && run.scene === '37' && choices.map(choice => choice.to).join(',') === '118,304' &&
      scene.text.some(text => /invisibilidad, a[ñn]ade 4 al n[uú]mero escogido/iu.test(text))) {
    const bonus = knows(run, /^invisibilidad$/iu) ? 4 : 0;
    return { kind: 'senores-road-hide', buttons: [{ bonus, label: 'Ocultarte del conductor' + (bonus ? ' · +4' : '') }],
      check: { threshold: 4, outcomes: ['El conductor te descubre', 'El carro pasa de largo'] } };
  }
  if (book.id === 'ls-12' && run.scene === '99' && choices.map(choice => choice.to).join(',') === '336,212' &&
      (bowReady(run) || run.tableRoll != null) && scene.text.some(text => /bonificaci[oó]n que tengas por el uso de un arco/iu.test(text))) {
    const bonus = magnakaiArrowBonus(run);
    return { kind: 'senores-road-shot', buttons: [{ bonus, label: 'Disparar al jinete' + (bonus ? ' · +' + bonus : '') }],
      check: { arrow: true, threshold: 5, outcomes: ['El jinete sobrevive al disparo', 'El jinete cae'] } };
  }
  if (book.id === 'ls-12' && run.scene === '64' && choices.map(choice => choice.to).join(',') === '237,149' &&
      scene.text.some(text => /arte de cazar, suma 3 al n[uú]mero elegido/iu.test(text))) {
    const bonus = knows(run, /^arte de cazar$/iu) ? 3 : 0;
    return { kind: 'senores-road-leap', buttons: [{ bonus, label: 'Derribar al jinete' + (bonus ? ' · +3' : '') }],
      check: { threshold: 4, outcomes: ['El jinete esquiva el salto', 'Derribas al jinete'] } };
  }
  if (book.id === 'ls-12' && ['92', '178', '257'].includes(run.scene)) {
    const rank = run.disciplines?.length ?? 0;
    const animal = rank >= 9 && knows(run, /^control animal$/iu);
    const rooftop = {
      92: { targets: '189,65', text: /invisibilidad, a[ñn]ade 3/iu,
        bonus: (knows(run, /^invisibilidad$/iu) ? 3 : 0) + (rank >= 7 ? 2 : 0), threshold: 7,
        label: 'Convencer al centinela', outcomes: ['El centinela descubre el engaño', 'El centinela se marcha'] },
      178: { targets: '158,11', text: /c[ií]rculo de la ciencia de fuego/iu,
        bonus: (hasMagnakaiCircle(run.disciplines, 'fuego') && hasMagnakaiCircle(run.disciplines, 'solaris') ? 1 : 0) +
          (animal ? 3 : 0), threshold: 8, label: 'Acercarte sin alertar al centinela',
        outcomes: ['El centinela se vuelve', 'Sorprendes al centinela'] },
      257: { targets: '333,112', text: /rango de archimaestro, suma 4/iu,
        bonus: animal ? 4 : 0, threshold: 5, label: 'Montar al Zlanbeast',
        outcomes: ['La montura te hiere', 'La montura se deja montar'] }
    }[run.scene];
    if (choices.map(choice => choice.to).join(',') === rooftop.targets && scene.text.some(line => rooftop.text.test(line))) {
      const { bonus, label, threshold, outcomes } = rooftop;
      return { kind: 'senores-rooftop-check', buttons: [{ bonus, label: label + (bonus ? ' · +' + bonus : '') }],
        check: { threshold, outcomes } };
    }
  }
  if (book.id === 'ls-12' && run.scene === '124' && choices.map(choice => choice.to).join(',') === '342,48' &&
      scene.text.some(line => /c[ií]rculo de la ciencia de solaris, a[ñn]ade 4/iu.test(line))) {
    const bonus = hasMagnakaiCircle(run.disciplines, 'solaris') ? 4 : 0;
    return { kind: 'senores-square-retreat', buttons: [{ bonus, label: 'Retroceder por la plaza' + (bonus ? ' · +4' : '') }],
      check: { threshold: 5, outcomes: ['Te cierran el paso', 'Escapas por el callejón'] } };
  }
  if (book.id === 'ls-12' && run.scene === '242' && choices.map(choice => choice.to).join(',') === '120,173' &&
      scene.text.some(line => /sentido de orientaci[oó]n.*mentor.*suma 5/iu.test(line))) {
    const bonus = (run.disciplines?.length ?? 0) >= 7 && knows(run, /^sentido de orientaci[oó]n$/iu) ? 5 : 0;
    return { kind: 'senores-square-retreat', buttons: [{ bonus, label: 'Escapar por la callejuela' + (bonus ? ' · +5' : '') }],
      check: { threshold: 7, outcomes: ['Siguen tus huellas', 'Pierden tu rastro'] } };
  }
  if (book.id === 'ls-12' && run.scene === '203' && choices.map(choice => choice.to).join(',') === '102,114' &&
      scene.text.some(line => /c[ií]rculo de la ciencia del esp[ií]ritu, a[ñn]ade 5/iu.test(line))) {
    const bonus = hasMagnakaiCircle(run.disciplines, 'espiritu') ? 5 : 0;
    return { kind: 'senores-mental-shield', buttons: [{ bonus, label: 'Levantar una barrera mental' + (bonus ? ' · +5' : '') }],
      check: { threshold: 7, outcomes: ['La criatura se alimenta de tu miedo', 'La barrera debilita a la criatura'] } };
  }
  if (book.id === 'ls-12' && run.scene === '324' && choices.map(choice => choice.to).join(',') === '25,193,287' &&
      (bowReady(run) || run.tableRoll != null) && scene.text.some(line => /arte de cazar.*archimaestro.*suma 3/iu.test(line))) {
    const hunting = (run.disciplines?.length ?? 0) >= 9 && knows(run, /^arte de cazar$/iu) ? 3 : 0;
    const bonus = magnakaiArrowBonus(run) + hunting;
    return { kind: 'senores-road-shot', buttons: [{ bonus, label: 'Disparar al guardia' + (bonus ? ' · +' + bonus : '') }],
      check: { arrow: true, thresholds: [5, 10], outcomes: ['El disparo falla', 'La flecha alcanza al guardia', 'El disparo abre paso'] } };
  }
  if (book.id === 'ls-12' && ['273', '98', '59'].includes(run.scene)) {
    const alarm = run.scene === '273';
    const targets = alarm ? '59,23' : '233,205';
    const edition = alarm ? /sentido de orientaci[oó]n, a[ñn]ade 2/iu : /c[ií]rculos de (?:la ciencia de )?luz y de solaris, a[ñn]ade 3/iu;
    if (choices.map(choice => choice.to).join(',') === targets && scene.text.some(line => edition.test(line))) {
      const bonus = alarm ? (knows(run, /^arte de cazar$/iu) && knows(run, /^sentido de orientaci[oó]n$/iu) ? 2 : 0) :
        (hasMagnakaiCircle(run.disciplines, 'luz') && hasMagnakaiCircle(run.disciplines, 'solaris') ? 3 : 0);
      return { kind: 'senores-cabin-check', buttons: [{ bonus, label: 'Reaccionar en el camarote' + (bonus ? ' · +' + bonus : '') }],
        check: { threshold: 5, outcomes: ['La criatura te sorprende', 'Reaccionas a tiempo'] } };
    }
  }
  if (book.id === 'ls-12' && ['253', '290', '334'].includes(run.scene) && choices.map(choice => choice.to).join(',') === '122,53,321' &&
      /arte de cazar, (?:suma|a[ñn]ade) 2.*c[ií]rculo de la ciencia del esp[ií]ritu, (?:suma|a[ñn]ade) 3/iu.test(scene.text.join(' '))) {
    const bonus = (knows(run, /^arte de cazar$/iu) ? 2 : 0) + (hasMagnakaiCircle(run.disciplines, 'espiritu') ? 3 : 0);
    return { kind: 'senores-deck-arrow', buttons: [{ bonus, label: 'Reaccionar a la flecha' + (bonus ? ' · +' + bonus : '') }],
      check: { thresholds: [4, 8], outcomes: ['La flecha te alcanza de lleno', 'La flecha te hiere', 'Esquivas la flecha'] } };
  }
  if (book.id === 'ls-3' && run.scene === '152' && choices.map(choice => choice.to).join(',') === '319,181' &&
      scene.text.some(text => /arrojando unas coronas de oro/iu.test(text))) {
    return { kind: 'coin-distraction', buttons: [] };
  }
  if (book.id === 'ls-3' && run.scene === '258' && choices[0]?.to === '63' &&
      scene.text.some(text => /antes de conseguir quitarte el brazalete/iu.test(text))) {
    return { kind: 'remove-bracelet',
      buttons: [{ bonus: 0, label: 'Quitarte el Brazalete' },
        ...(knows(run, /^(?:caza|sexto sentido)$/iu) ? [{ bonus: -2, label: 'Quitarte el Brazalete con disciplina · −2 al daño' }] : [])] };
  }
  if (book.id === 'ls-1' && run.scene === '21' && choices.length === 3 &&
      choices[0].to === '189' && choices[1].to === '189' && choices[2].to === '312' &&
      /la ci[eé]naga putrefacta te engulle/iu.test(choices[2].label)) {
    return { kind: 'swamp', buttons: swampPhase(run) < 3 ? [{ label: swampLabels[swampPhase(run)], bonus: 0 }] : [] };
  }
  if (book.id === 'ls-2' && run.scene === '12' && choices.map(choice => choice.to).join(',') === '58,167,329' &&
      scene.text.some(text => /si posees la disciplina de sexto sentido, puedes sumar 2 a ese n[uú]mero/iu.test(text))) {
    return { kind: 'samor',
      buttons: [{ label: 'Tirar y continuar', bonus: 0 }, ...(hasSixthSense(run) ? [{ label: 'Tirar con Sexto sentido', bonus: 2 }] : [])] };
  }
  if (book.id === 'ls-2' && run.scene === '21' && run.tableRoll == null && choices.length === 1 && choices[0].to === '314' &&
      scene.text.some(text => /0\s*=\s*10 en vez de cero.*multiplica ese n[uú]mero por 3/iu.test(text))) {
    return { kind: 'table-money', buttons: [{ label: 'Tirar por las coronas de la mesa', bonus: 0 }] };
  }
  if (book.id === 'ls-2' && run.scene === '57' && run.tableRoll == null && choices.length === 1 && choices[0].to === '282' &&
      scene.text.some(text => /determinar cu[aá]nto dinero has perdido \(0\s*=\s*10 coronas/iu.test(text))) {
    return { kind: 'river-money', buttons: [{ label: 'Tirar por las coronas perdidas', bonus: 0 }] };
  }
  if (book.id === 'ls-2' && run.scene === '116' && run.tableRoll == null && choices.length === 1 && choices[0].to === '314' &&
      scene.text.some(text => /s[uú]male 5\. el resultado equivale a la cantidad de coronas/iu.test(text))) {
    return { kind: 'cup-game', buttons: [{ label: 'Tirar por las coronas ganadas', bonus: 0 }] };
  }
  if (book.id === 'ls-6' && run.scene === '56' && choices.length === 1 && choices[0].to === '182' &&
      /herida del pecho/iu.test(scene.text.join(' '))) {
    return { kind: 'cener-wound', buttons: [{ bonus: 0, label: run.tableRoll == null ?
      'Tirar por la herida' : 'Resolver la tirada guardada' }] };
  }
  const piedraCheck = book.id === 'ls-6' &&
    (varettaStreetCheck(scene, run) ?? denkaCheck(scene, run) ?? quarlenHorseCheck(scene, run) ?? kazonaraCheck(scene, run) ?? rhemCheck(scene, run));
  if (piedraCheck) return piedraCheck;
  const shotAtYawshath = book.id === 'ls-6' && taunorShot(scene, run.scene);
  if (shotAtYawshath && bowReady(run, isBow)) {
    const bonus = magnakaiArrowBonus(run);
    const label = run.tableRoll == null ? 'Disparar una flecha' : 'Resolver el disparo guardado';
    return { kind: 'taunor-shot', buttons: [{ bonus, label: label + (bonus ? ' · +' + bonus : '') }],
      check: shotAtYawshath };
  }
  if (castilloBowShot(book, run.scene) && bowReady(run)) {
    const bonus = bowMasteryBonus(run);
    return { kind: 'castillo-bow', buttons: [{ bonus, label: bonus ? 'Disparar con Maestría en el Arco · +3' : 'Disparar una flecha' }] };
  }
  const corridor = castilloCorridorCheck(book, run.scene);
  if (corridor && (!corridor.arrow || bowReady(run))) {
    const qualifies = corridor.discipline ? knows(run, corridor.discipline) :
      (run.disciplines?.length ?? 0) >= (corridor.minimumDisciplines ?? Infinity);
    const bonus = corridor.arrow ? bowMasteryBonus(run) : qualifies ? corridor.disciplineBonus ?? 3 : 0;
    const label = bonus ? corridor.label + (corridor.arrow ? ' con Maestría · +3' :
      ' con ' + corridor.disciplineLabel + ' · +' + bonus) : corridor.label;
    return { kind: 'castillo-corridor', buttons: [{ bonus, label }], check: corridor };
  }
  const shot = castilloDhaxShot(book, run.scene);
  if (shot && bowReady(run)) {
    const mastery = bowMasteryBonus(run);
    const bonus = shot === 'castillo-dhax' ? mastery + Number(hasMagnakaiCircle(run.disciplines, 'fuego')) :
      mastery || knows(run, /^concentraci[oó]n$/iu) ? 0 : -3;
    return { kind: shot, buttons: [{ bonus, label: bonus > 0 ? 'Disparar con las bonificaciones · +' + bonus :
      bonus < 0 ? 'Disparar entre el humo · −3' : 'Disparar una flecha' }] };
  }
  const climb = castilloHazardCheck(book, run.scene);
  if (climb === 'castillo-bubble') {
    const mastery = castilloSwordMastery(run);
    return { kind: climb, buttons: [{ bonus: mastery ? 1 : 3, label: mastery ?
      'Cortar la burbuja con Maestría en la Espada · +1 al desgaste' : 'Cortar la burbuja · +3 al desgaste' }] };
  }
  if (climb === 'castillo-bolt') {
    const bonus = knows(run, /^medicina$/iu) ? -1 : 0;
    return { kind: climb, buttons: [{ bonus, label: bonus ? 'Resistir el impacto con Medicina · −1 al daño' : 'Resistir el impacto' }] };
  }
  if (climb === 'castillo-tree') {
    const bonus = run.endurance >= 20 ? 2 : 0;
    return { kind: climb, buttons: [{ bonus, label: bonus ? 'Frenar el tronco con Concentración · +2' : 'Frenar el tronco con Concentración' }] };
  }
  if (climb === 'castillo-climb') {
    const buttons = [{ bonus: 2, label: 'Escalar por la pared · +2 al desgaste' }];
    if ((run.disciplines?.length ?? 0) >= 4 && knows(run, /^arte de cazar$/iu)) {
      buttons.push({ bonus: 0, label: 'Escalar con Arte de Cazar como Primado' });
    }
    return { kind: climb, buttons };
  }
  if (castilloSphereCheck(book, run.scene)) {
    const buttons = [{ bonus: 0, label: 'Ordenar a la esfera que se detenga' }];
    if ((run.disciplines?.length ?? 0) >= 4) buttons.push({ bonus: 1, label: 'Usar el rango de Primado · +1' });
    return { kind: 'castillo-sphere', buttons,
      check: { threshold: 5, outcomes: ['La esfera resiste la orden', 'La esfera vacila'] } };
  }
  const crossbow = junglaCrossbowCheck(book, run);
  if (crossbow) {
    return { kind: 'jungla-crossbow', buttons: [crossbow],
      check: { threshold: 6, outcomes: ['El dardo te alcanza', 'Esquivas el dardo'] } };
  }
  if (junglaBrewCheck(book, run.scene)) {
    const bonus = (run.disciplines?.length ?? 0) >= 4 ? 3 : 0;
    return { kind: 'jungla-brew', buttons: [{ bonus, label: bonus ? 'Probar la Bor Brew como Primado · +3' : 'Probar la Bor Brew' }],
      check: { threshold: 6, outcomes: ['La Bor Brew te hace perder el equilibrio', 'Resistes la Bor Brew'] } };
  }
  const jungle = junglaTrial(book, run);
  if (jungle) return jungle;
  const caldero = calderoShot(book, run);
  if (caldero) return caldero;
  const check = book.id === 'ls-3' ? kalteChecks[run.scene] : null;
  if (check && choices.map(choice => choice.to).join(',') === check.targets && scene.text.some(text => check.edition.test(text))) {
    return { kind: 'kalte-check', buttons: check.buttons(run), check };
  }
  return null;
}

export function resolveScriptedRoll(book, run, bonus = 0, random = Math.random) {
  const rule = scriptedChance(book, run);
  if (rule?.kind === 'senores-pit-wager') {
    if (!run.endurance || !Number.isSafeInteger(bonus) || bonus < 10 || bonus > rule.maximum) return null;
    return { run: { ...run, senoresPitWager: { turn: run.turn, amount: bonus } }, raw: null };
  }
  if (rule?.kind === 'varetta-wager') {
    if (!run.endurance || !Number.isSafeInteger(bonus) || bonus < 1 || bonus > rule.maximum) return null;
    if (rule.joust) {
      const result = rollVarettaJoust(run, bonus, random, rule.joust.round);
      if (result.run.gold && result.run.varettaJoust.round < 3) return result;
      const next = advance(book, result.run, 0);
      return { ...result, run: { ...next, last: result.run.last } };
    }
    return { run: { ...run, varettaWager: { turn: run.turn, amount: bonus } }, raw: null };
  }
  if (rule?.kind === 'coin-distraction') {
    if (!run.endurance || !Number.isSafeInteger(bonus) || bonus < (run.gold ? 1 : 0) || bonus > run.gold) return null;
    if (!bonus) return { run: advance(book, run, 1), raw: null };
    const raw = Math.floor(random() * 10);
    const success = (raw || 10) <= bonus;
    const next = advance(book, { ...run, gold: run.gold - bonus }, success ? 0 : 1);
    return { run: { ...next, last: { ...next.last, automatic: true, roll: raw, success,
      label: success ? 'El guardia se vuelve hacia las monedas' : 'El guardia sigue alerta' } }, raw };
  }
  if (!run.endurance || mealOptions(book, run).length || !rule?.buttons.some(button => button.bonus === bonus)) return null;
  if (rule.kind === 'quarlen-qualifier') {
    const first = run.tableRoll ?? Math.floor(random() * 10);
    const rolls = [first, Math.floor(random() * 10), Math.floor(random() * 10)];
    const total = rolls.reduce((sum, value) => sum + value, bonus);
    const success = total >= 8;
    const next = advance(book, run, Number(success));
    if (next === run) return null;
    return { run: { ...next, last: { ...next.last, automatic: true, roll: total, success,
      label: (success ? 'Te clasificas' : 'Quedas eliminado') + ' · ' + total + ' puntos' } },
      dice: rolls.map(value => ({ value, sides: 10 })) };
  }
  if (rule.kind === 'caldero-lake') {
    const heads = random() < .5;
    const raw = Math.floor(random() * 10);
    const total = raw + bonus;
    const lightened = dropCalderoPack(run, heads);
    const success = total >= 5;
    const next = advance(book, lightened, Number(success));
    if (next === lightened) return null;
    return { run: { ...next, last: { ...next.last, automatic: true, roll: total, success,
      label: (heads ? 'Cara' : 'Cruz') + (success ? ' · Alcanzas la superficie' : ' · El peso te hunde') } }, raw };
  }
  const savedChimneyRoll = rule.kind === 'desierto-spiders' || rule.kind === 'desierto-tower' && run.scene === '23';
  const savedRoll = savedChimneyRoll || ['abismo-running-check', 'maaken-bridge-impact', 'maaken-prop', 'maaken-bridge-charge', 'abismo-field-roll', 'abismo-field-arrow', 'abismo-hatch', 'kazonara-check', 'rhem-check', 'quarlen-horse-check', 'denka-check', 'varetta-street-dice', 'taunor-shot', 'taunor-hide', 'senores-xargath-shot', 'senores-deck-arrow', 'senores-deck-helm',
    'senores-burning-sail', 'senores-thrown-sword', 'senores-coast-shot', 'senores-coast-hide', 'senores-climb-wall', 'senores-wall-fall',
    'senores-cave-ledge', 'senores-road-hide', 'senores-road-shot', 'senores-road-leap', 'senores-mental-shield', 'senores-rooftop-check', 'senores-cabin-check', 'senores-square-retreat',
    'torgar-amulet', 'torgar-arrow-wound', 'torgar-assault', 'torgar-chasm', 'torgar-ford', 'torgar-jarel', 'torgar-serpent', 'torgar-surge',
    'tiempo-beam', 'tiempo-hide', 'tiempo-river-cart', 'tiempo-river-fall', 'tiempo-scout-dart', 'tiempo-roof-shot', 'tiempo-guakor-crossing', 'tiempo-guakor-shot', 'tiempo-jozinda-shot', 'tiempo-haagadar-climb'].includes(rule.kind) ||
    (rule.kind === 'torgar-bow' && ['70', '96', '293'].includes(run.scene)) ? run.tableRoll : null;
  if (rule.kind === 'cener-wound') {
    const raw = run.tableRoll ?? Math.floor(random() * 10);
    const loss = raw || 10;
    const wounded = { ...run, tableRoll: null, endurance: Math.max(0, run.endurance - loss) };
    const next = wounded.endurance ? advance(book, wounded, 0) : wounded;
    return { run: { ...next, last: { ...next.last, from: run.scene, roll: raw, automatic: true,
      success: Boolean(next.endurance), label: 'La herida te cuesta ' + loss + ' de resistencia' } },
      raw: run.tableRoll == null ? raw : null };
  }
  if (rule.kind === 'varetta-guard-purse') {
    const raw = run.tableRoll ?? Math.floor(random() * 10);
    const gold = Math.min(50, run.gold + raw + 5);
    const next = advance(book, { ...run, gold }, 0);
    return { run: { ...next, last: { ...next.last, automatic: true, roll: raw, success: true } },
      raw: run.tableRoll == null ? raw : null };
  }
  const raw = savedRoll ?? Math.floor(random() * 10);
  if (rule.kind === 'maaken-breath') return { run: { ...run, tableRoll: raw }, raw };
  if (rule.kind === 'desierto-reaction') {
    const first = raw + bonus;
    const second = Math.floor(random() * 10);
    const outcome = second === first ? 2 : Number(second > first);
    const next = advance(book, run, outcome);
    if (next === run) return null;
    return { run: { ...next, last: { ...next.last, automatic: true, roll: second,
      comparedRolls: { raw, bonus, second }, success: outcome === 2 ? null : outcome === 0,
      label: ['Te repones primero', 'Los guardias reaccionan antes', 'Reaccionáis a la vez'][outcome] } },
      dice: [raw, second].map(value => ({ value, sides: 10 })) };
  }
  if (['desierto-spiders', 'torgar-arrow-wound'].includes(rule.kind)) {
    const spiders = rule.kind === 'desierto-spiders';
    const loss = Math.max(0, (spiders || rule.atRiver ? raw || 10 : raw) - (spiders ? 0 : bonus));
    const weakened = { ...run, tableRoll: null, endurance: Math.max(0, run.endurance - loss) };
    const next = weakened.endurance ? advance(book, weakened, 0) : weakened;
    if (next === weakened && weakened.endurance) return null;
    return { run: { ...next, last: { ...next.last, automatic: true, from: run.scene, roll: raw,
      success: Boolean(next.endurance), label: spiders ? 'Las arañas te cuestan ' + loss + ' de resistencia' :
        rule.atRiver ? (loss ? 'La herida del Brol te cuesta ' + loss + ' de resistencia' : 'Alcanzas la orilla sin perder resistencia') :
        (loss ? 'Arrancarte las flechas te cuesta ' + loss + ' de resistencia' : 'Te arrancas las flechas sin perder resistencia') } },
      raw: savedRoll == null ? raw : null };
  }
  if (rule.kind === 'desierto-door') {
    if (run.combatSkill == null) return null;
    const roll = raw + bonus;
    const success = roll <= run.combatSkill - desiertoArmPenalty(book, run);
    const prepared = success ? run : { ...run, endurance: Math.max(0, run.endurance - 1) };
    const next = prepared.endurance ? advance(book, prepared, success ? 0 : 1) : prepared;
    if (next === prepared && prepared.endurance) return null;
    return { run: { ...next, last: { ...next.last, from: run.scene, automatic: true, roll, success,
      label: success ? 'La puerta cede' : 'La puerta resiste y te magullas el hombro' } }, raw };
  }
  if (rule.kind === 'caldero-theft') {
    const robbed = applyCalderoTheft(run, raw);
    const items = robbed.calderoStolen.items;
    return { run: { ...robbed, tableRoll: raw, last: { from: run.scene, automatic: true, roll: raw, success: null,
      label: items.length ? 'El carterista se llevó ' + items.join(' y ') : 'No falta nada en tu equipo' } }, raw };
  }
  if (rule.kind === 'caldero-wound') {
    const loss = (raw || 10) + bonus;
    const weakened = { ...run, endurance: Math.max(0, run.endurance - loss) };
    const next = weakened.endurance ? advance(book, weakened, 0) : weakened;
    return { run: { ...next, last: { ...next.last, from: run.scene, automatic: true, roll: raw,
      success: Boolean(next.endurance), label: 'La flecha te cuesta ' + loss + ' puntos de resistencia' } }, raw };
  }
  if (rule.kind === 'jungla-wound') {
    const weakened = { ...run, endurance: Math.max(0, run.endurance - raw) };
    const next = weakened.endurance ? advance(book, weakened, 0) : weakened;
    return { run: { ...next, last: { ...next.last, from: run.scene, automatic: true, roll: raw,
      success: Boolean(next.endurance), label: raw ? 'La herida te cuesta ' + raw + ' puntos de resistencia' :
        'Consigues atravesar la abertura sin perder resistencia' } }, raw };
  }
  if (['shadow-gate', 'senores-shrapnel', 'senores-deck-fall', 'torgar-surge'].includes(rule.kind)) {
    const loss = Math.max(0, (raw || 10) - bonus);
    const weakened = { ...run, endurance: Math.max(0, run.endurance - loss),
      ...(rule.kind === 'torgar-surge' ? { tableRoll: null } : {}) };
    const next = weakened.endurance ? advance(book, weakened, 0) : weakened;
    return { run: { ...next, last: { from: run.scene, automatic: true, roll: raw, success: null,
      label: rule.kind === 'shadow-gate' ? `El paso por la Puerta de las Sombras te cuesta ${loss} de resistencia` :
        rule.kind === 'senores-deck-fall' ? `La caída te cuesta ${loss} de resistencia` :
          rule.kind === 'torgar-surge' ? `La Acometida Psíquica te cuesta ${loss} de resistencia` : `La metralla te cuesta ${loss} de resistencia` } },
      raw: savedRoll == null ? raw : null };
  }
  if (rule.kind === 'tiempo-sphere-recovery') {
    const restored = Math.max(0, Math.min(raw || 10, (run.initialEndurance ?? run.endurance) - run.endurance));
    const next = advance(book, { ...run, endurance: run.endurance + restored }, 0);
    return { run: { ...next, last: { ...next.last, automatic: true, roll: raw || 10,
      label: 'La esfera te permite recobrar ' + restored + ' de resistencia' } }, raw };
  }
  if (rule.kind === 'table-money') {
    const earnings = (raw || 10) * 3 - 1;
    return { run: { ...run, tableRoll: raw, gold: Math.min(Number.MAX_SAFE_INTEGER, run.gold + earnings) }, raw };
  }
  if (rule.kind === 'river-money') {
    return { run: { ...run, tableRoll: raw, gold: Math.max(0, run.gold - (raw || 10)) }, raw };
  }
  if (rule.kind === 'cup-game') return { run: { ...run, tableRoll: raw, gold: Math.min(Number.MAX_SAFE_INTEGER, run.gold + raw + 5) }, raw };
  if (rule.kind === 'remove-bracelet') {
    const loss = Math.max(0, (raw || 10) + bonus);
    const weakened = { ...run, endurance: Math.max(0, run.endurance - loss) };
    const next = weakened.endurance ? advance(book, {
      ...weakened, inventory: run.inventory.filter(item => !/^brazalete(?: de oro)?$/iu.test(item.trim()))
    }, 0) : weakened;
    return { run: { ...next, last: { from: run.scene, automatic: true, roll: raw, success: Boolean(next.endurance),
      label: next.endurance ? `Te quitas el Brazalete · −${loss} de resistencia` : 'El ataque psíquico agota tu resistencia' } }, raw };
  }
  if (['abismo-field-arrow', 'castillo-corridor', 'desierto-aviary', 'kazonara-check', 'rhem-check', 'quarlen-horse-check', 'denka-check', 'varetta-street-dice', 'taunor-shot', 'taunor-hide', 'senores-xargath-shot', 'senores-deck-arrow',
    'senores-deck-helm', 'senores-burning-sail', 'senores-thrown-sword', 'senores-coast-shot', 'senores-coast-hide',
    'senores-climb-wall', 'senores-wall-fall', 'senores-cave-ledge', 'senores-road-hide', 'senores-road-shot', 'senores-road-leap',
    'senores-mental-shield', 'senores-rooftop-check', 'senores-cabin-check', 'senores-square-retreat', 'tiempo-hide'].includes(rule.kind)) {
    const result = raw + bonus;
    const thresholds = rule.check.thresholds ?? [rule.check.threshold];
    const outcome = thresholds.filter(threshold => result >= threshold).length;
    const target = rule.check.outcomeChoices?.[outcome];
    const index = target ? sceneForRun(book, run).choices.findIndex(choice => choice.to === target) : outcome;
    const next = advance(book, run, index);
    if (next === run) return null;
    let shot = rule.check.arrow ? spendArrow(next, ['taunor-shot', 'kazonara-check', 'denka-check'].includes(rule.kind) ? isBow : undefined) : next;
    if (rule.kind === 'senores-coast-shot' && outcome === 0) {
      const inventory = spendArrow(next).inventory;
      const bow = inventory.find(item => /^arco de plata de duadon$/iu.test(item.trim())) ??
        inventory.find(item => /^arco$/iu.test(item.trim()));
      const bowIndex = inventory.indexOf(bow);
      shot = { ...next, inventory: inventory.filter((_, index) => index !== bowIndex) };
    }
    const success = rule.check.successfulOutcomes?.[outcome] ??
      (rule.check.reverse ? outcome === 0 : outcome >= (rule.check.successFrom ?? thresholds.length));
    return { run: { ...shot, last: { ...shot.last, automatic: true, roll: result, success,
      label: rule.check.outcomes[outcome] } }, raw: savedRoll == null ? raw : null };
  }
  if (['kalte-check', 'abismo-disc', 'abismo-door', 'abismo-field-roll', 'abismo-hatch', 'abismo-running-check', 'maaken-bridge-impact', 'maaken-crossing', 'maaken-prop', 'maaken-bridge-charge', 'maaken-ramp', 'maaken-river', 'desierto-balance', 'desierto-jakan', 'desierto-dagger', 'desierto-lock', 'desierto-ledge', 'desierto-forge', 'desierto-projectile', 'desierto-tower',
    'quarlen-jump', 'quarlen-pikes', 'jungla-brew', 'jungla-crossbow', 'jungla-trial', 'caldero-shot', 'castillo-sphere',
    'torgar-amulet', 'torgar-assault', 'torgar-bow', 'torgar-chasm', 'torgar-dagger', 'torgar-ford', 'torgar-jarel', 'torgar-serpent', 'tiempo-reptile',
    'tiempo-beam', 'tiempo-river-cart', 'tiempo-scout-dart', 'tiempo-roof-shot', 'tiempo-guakor-crossing', 'tiempo-guakor-shot', 'tiempo-jozinda-shot', 'tiempo-haagadar-climb'].includes(rule.kind)) {
    const result = raw + bonus;
    const outcome = result >= (rule.check.upperThreshold ?? Infinity) ? 2 : Number(result >= rule.check.threshold);
    const terminal = rule.check.terminal && outcome === 1;
    const target = rule.check.outcomeChoices?.[outcome];
    const index = target ? sceneForRun(book, run).choices.findIndex(choice => choice.to === target) : outcome;
    const next = terminal ? { ...run, endurance: 0 } : advance(book, run, index);
    if (next === run) return null;
    const resolved = rule.check.arrow ? spendArrow(next) : next;
    const success = rule.check.reverse || (rule.kind === 'kalte-check' && ['94', '96', '142'].includes(run.scene)) ?
      outcome === 0 : outcome === rule.check.outcomes.length - 1;
    return { run: { ...resolved, last: { ...resolved.last, automatic: true, roll: result, success,
      label: rule.check.outcomes[outcome] } }, raw: savedRoll == null ? raw : null };
  }
  if (rule.kind === 'tiempo-river-fall') {
    const total = raw + bonus;
    const loss = 1 + Number(run.scene === '299') + Number(total >= 4) + Number(total >= 7);
    const weakened = { ...run, endurance: Math.max(0, run.endurance - loss), tableRoll: null };
    const next = weakened.endurance ? advance(book, weakened, 0) : weakened;
    return { run: { ...next, last: { from: run.scene, automatic: true, roll: total, success: Boolean(next.endurance),
      label: `La caída te cuesta ${loss} de resistencia` } }, raw: savedRoll == null ? raw : null };
  }
  if (rule.kind === 'castillo-tree') {
    const result = raw + bonus;
    // Project Aon's Castle Death errata corrects the middle range to 3–8.
    const outcome = result <= 2 ? 0 : result < 9 ? 1 : 2;
    const next = advance(book, run, outcome);
    return next === run ? null : { run: { ...next, last: { ...next.last, automatic: true, roll: result, success: outcome === 2,
      label: ['El tronco te golpea antes de caer', 'El tronco cae y arrastra las piedras', 'El tronco salva el boquete'][outcome] } }, raw };
  }
  if (['castillo-climb', 'castillo-bolt', 'castillo-bubble'].includes(rule.kind)) {
    const loss = Math.max(0, raw + bonus);
    const bolt = rule.kind === 'castillo-bolt';
    const weakened = { ...run, endurance: Math.max(0, run.endurance - loss) };
    const next = weakened.endurance ? advance(book, weakened, 0) : weakened;
    return { run: { ...next, last: { ...next.last, from: run.scene, automatic: true, roll: raw, success: Boolean(next.endurance),
      label: rule.kind === 'castillo-bubble' ? 'La falta de aire te cuesta ' + loss + ' de resistencia' :
        loss ? (bolt ? 'El rayo te cuesta ' : 'La escalada te cuesta ') + loss + ' de resistencia' :
        bolt ? 'El rayo no reduce tu resistencia' : 'Superas la escalada sin perder resistencia' } }, raw };
  }
  if (['castillo-bow', 'castillo-dhax', 'castillo-smoke'].includes(rule.kind)) {
    const result = raw + bonus;
    const sphere = rule.kind === 'castillo-bow';
    const success = result >= (sphere ? 7 : rule.kind === 'castillo-dhax' ? 5 : 6);
    const next = advance(book, run, Number(success));
    if (next === run) return null;
    return { run: { ...spendArrow(next), last: { ...next.last, automatic: true, roll: result, success,
      label: sphere ? (success ? 'La flecha alcanza la esfera' : 'La esfera esquiva la flecha') :
        rule.kind === 'castillo-dhax' ? (success ? 'La primera criatura cae en llamas' : 'La flecha hiere a la primera criatura') :
          (success ? 'La flecha alcanza al Dhax entre el humo' : 'La flecha se pierde en el humo') } }, raw };
  }
  if (rule.kind === 'samor') {
    const result = raw + bonus;
    const choice = result <= 3 ? 0 : result <= 6 ? 1 : 2;
    const next = advance(book, { ...run, tableRoll: result }, choice);
    return { run: { ...next, last: { ...next.last, label: bonus ? 'Jugaste con Sexto sentido' : 'Jugaste al samor', roll: result } }, raw };
  }

  const phase = swampPhase(run);
  const escaped = raw >= [5, 8, 9][phase];
  if (escaped) {
    const next = advance(book, { ...run, tableRoll: raw }, phase);
    return { run: { ...next, last: { ...next.last, label: 'Alcanzaste terreno firme', roll: raw, automatic: true } }, raw };
  }
  return { run: { ...run, tableRoll: raw, swamp: { turn: run.turn, step: phase + 1 },
    endurance: phase === 2 ? 0 : run.endurance }, raw };
}
