import { backpackSlots, baylonSword, bowReady, emptyQuiver, isBow, isBroninHammer, isHelshezag, isWeapon, loseBackpackPositions, petardCount, scarletSaber, spendArrow, spendPetard } from './magnakai-inventory.js';
import { castilloLabyrinthEntry, labyrinthSword } from './castillo-labyrinth.js';
import { hasMagnakaiCircle } from './character-setup.js';
import { mealCount } from './scene-meals.js';

const initialKey = 'Llave mágica';
const carries = (inventory, pattern) => inventory.some(item => pattern.test(item.trim()));
const soakedPackText = /has perdido dos objetos de la mochila y toda la comida se ha estropeado/iu;
const wornOrSpecial = /^(?:mapa\b|carcaj\b|(?:\d+\s+)?(?:flechas?|petardos?)\b|llave (?:m[aá]gica|de oro|de hueso|de energ[ií]a)\b|amuleto de platino\b|piedra de la ciencia de herdos\b|diamante\b|pergamino\b|sommerswerd\b|escudo\b|cota de (?:mallas?|cuero)\b|casco\b|yelmo\b|colgante de la estrella de cristal\b)/iu;
const twoHanded = /^(?:espad[oó]n|lanza|estaca)\b/iu;
const hasDiscipline = (run, discipline) => run.disciplines?.some(name => name.trim().localeCompare(discipline, 'es', { sensitivity: 'base' }) === 0);
const backpackObjects = inventory => inventory.flatMap((item, index) =>
  !mealCount(item) && !isWeapon(item) && !wornOrSpecial.test(item.trim()) ? [{ item, index }] : []);

const sunSword = /^(?:sommerswerd|espada de sommer|espada del sol)$/iu;
const anySword = /^(?:sommerswerd|espada\b|espad[oó]n\b|espad[ií]n\b)/iu;
const platinumAmulet = /^amuleto de platino$/iu;
const bridgeLiquid = /^(?:(?:frasco|botella) de vino|botella de agua)$/iu;
const goldKey = /^llave de oro$/iu;
const serpentClue = /n[uú]mero 123\b.*anota este n[uú]mero/iu;
const lightDestinations = { 16: '61', 258: '289', 348: '49' };

function handWeapon(item) {
  return sunSword.test(item.trim()) || isHelshezag(item) || (isWeapon(item) && !isBow(item));
}

function lightFor(inventory) {
  if (carries(inventory, /^esfera de fuego(?: de kalte)?$/iu)) return 'la Esfera de Fuego';
  if (carries(inventory, /^linterna$/iu)) return 'la linterna';
  return carries(inventory, /^antorcha$/iu) && carries(inventory, /^yesca$/iu) ? 'una antorcha' : null;
}

const barrierInjury = { loss: 8, text: /pierdes 8 puntos de resistencia.*6 s[oó]lo/iu, protects: 'Concentración', protectedLoss: 6 };
const injuries = {
  44: { loss: 3, text: /golpe en las costillas.*pierdes 3 puntos/iu },
  313: { loss: 3, text: /la falta de ox[ií]geno.*pierdes 3 puntos/iu },
  60: { loss: 4, text: /la sacudida te lanza al agua.*pierdes 4 puntos/iu },
  120: { loss: 4, text: /el lobo se abalanza.*pierdes 4 puntos/iu },
  155: { loss: 2, text: /calor te abrasa el rostro.*pierdes 2 puntos/iu },
  198: { loss: 2, text: /rasponazos.*pierdes 2 puntos/iu },
  222: { loss: 3, text: /las piernas te escuecen.*pierdes 2 puntos.*pierdes otro punto/iu },
  257: { loss: 2, text: /muslo una l[ií]nea escarlata.*pierdes 2 puntos/iu },
  311: { loss: 2, text: /punzantes heridas.*pierdes 2 puntos/iu },
  103: barrierInjury,
  134: { loss: 4, text: /fatiga.*pierdes 4 puntos de resistencia/iu },
  284: barrierInjury,
  297: { loss: 2, text: /ataque empieza a surtir efecto.*pierdes 2 puntos de resistencia/iu },
  18: { loss: 2, text: /alrededor de tu mu[ñn]eca.*pierdes 2 puntos de resistencia/iu },
  42: { loss: 3, text: /del cristal negro ha brotado.*pierdes 3 puntos de resistencia/iu },
  53: { loss: 5, text: /el dolor pronto te resulta insoportable.*pierdes 5 puntos de resistencia/iu },
  58: { loss: 2, text: /en el dorso de tu mano.*pierdes 2 puntos de resistencia/iu },
  304: { loss: 3, text: /en tu rostro aparece un verdug[oó]n rojo.*pierdes 3 puntos de resistencia/iu },
  344: { loss: 2, text: /en el dorso de tu mano.*pierdes 2 puntos de resistencia/iu },
  88: { loss: 2, text: /chamusc[aá]ndote el pelo.*pierdes 2 puntos de resistencia/iu },
  107: { loss: 6, text: /falta de aire en esta transparente prisi[oó]n.*pierdes 6 puntos/iu },
  324: { loss: 4, text: /el calor es insoportable.*pierdes 4 puntos/iu },
  59: { loss: 3, text: /debido al calor y al humo sofocantes/iu, protects: 'Concentración', minimumRank: 4 },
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

export function castilloSwordMastery(run) {
  return hasDiscipline(run, 'Maestría en el Manejo de Armas') && run.magnakaiMasteries?.includes('Espada') &&
    run.inventory.some(item => /^(?:espada|espada de acero)$/iu.test(item.trim()) || sunSword.test(item.trim()) || item === labyrinthSword);
}

export function castilloSphereCheck(book, id) {
  const scene = book.scenes[id];
  return isCastillo(book) && id === '35' && scene?.choices?.map(choice => choice.to).join(',') === '97,246' &&
    scene.text.some(line => /rango de primado del magnakai, puedes sumar 1/iu.test(line));
}

export function castilloHazardCheck(book, id) {
  if (!isCastillo(book)) return null;
  const scene = book.scenes[id];
  const destinations = scene?.choices?.map(choice => choice.to).join(',');
  if (id === '26' && destinations === '151' && scene.text.some(line => /resultado equivale al n[uú]mero de puntos de resistencia.*falta de ox[ií]geno/iu.test(line))) return 'castillo-bubble';
  if (id === '85' && destinations === '27' && scene.text.some(line => /rango de primado, puedes restar 2/iu.test(line))) return 'castillo-climb';
  if (id === '255' && destinations === '154,208,52' && scene.text.some(line => /resistencia es 20 o m[aá]s, suma 2/iu.test(line))) return 'castillo-tree';
  if (id === '241' && destinations === '277' && scene.text.some(line => /el resultado indica los puntos de resistencia que has perdido/iu.test(line))) return 'castillo-bolt';
  return null;
}

export function castilloDhaxShot(book, id) {
  if (!isCastillo(book)) return null;
  const scene = book.scenes[id];
  const destinations = scene?.choices?.map(choice => choice.to).join(',');
  if (id === '328' && destinations === '232,67' && scene.text.some(line => /c[ií]rculo de la ciencia del fuego/iu.test(line))) return 'castillo-dhax';
  if (id === '175' && destinations === '19,314' && scene.text.some(line => /restar[aá]s 3 del n[uú]mero/iu.test(line))) return 'castillo-smoke';
  return null;
}

const fallingWall = { source: /arte de cazar.*suma/iu, threshold: 5, discipline: /^arte de cazar$/iu, disciplineLabel: 'Arte de Cazar',
  label: 'Pasar por debajo del muro', outcomes: ['El muro cierra la abertura', 'Escapas por debajo del muro'] };
const lungingHand = { destinations: '77,198,235', source: /arte de cazar.*suma 3/iu, discipline: /^arte de cazar$/iu,
  disciplineLabel: 'Arte de Cazar', label: 'Apartarte de la mano', outcomes: ['La mano te alcanza', 'Esquivas parte del ataque', 'Eludes el ataque de la mano'] };
const corridorChecks = {
  55: { destinations: '189,62', source: /arte de cazar o la adivinaci[oó]n, suma 3/iu, threshold: 3,
    discipline: /^(?:arte de cazar|adivinaci[oó]n)$/iu, disciplineLabel: 'Arte de Cazar o Adivinación',
    label: 'Esquivar el disparo', outcomes: ['El dardo te alcanza', 'Esquivas el dardo'] },
  327: { destinations: '184,4', source: /rango de primado.*suma 2/iu, threshold: 5,
    minimumDisciplines: 4, disciplineLabel: 'rango de Primado', disciplineBonus: 2,
    label: 'Concentrarte en la cerradura', outcomes: ['La puerta sigue cerrada', 'La cerradura cede'] },
  39: { destinations: '344,58', source: /entre el 0 y el 4/iu, threshold: 5, reverse: true,
    label: 'Tantear el borde del foso', outcomes: ['Encuentras el puente invisible', 'El látigo te alcanza antes de hallar el puente'] },
  166: { destinations: '275,222,311', source: /arte de cazar, suma 2/iu, thresholds: [3, 8],
    discipline: /^arte de cazar$/iu, disciplineLabel: 'Arte de Cazar', disciplineBonus: 2,
    label: 'Recobrar el equilibrio', successFrom: 1, outcomes: ['Caes al foso', 'Te sujetas al borde', 'Alcanzas el otro lado'] },
  116: { ...lungingHand, thresholds: [3, 7] },
  128: { ...lungingHand, thresholds: [2, 7] },
  169: { ...fallingWall, destinations: '237,326' },
  337: { ...fallingWall, destinations: '237,188' },
  185: { destinations: '241,106', source: /el n[uú]mero est[aá] entre el 0 y el 8/iu, threshold: 9,
    label: 'Correr hacia el túnel opuesto', outcomes: ['Llegas bajo el fuego de los Dhax', 'El rayo te alcanza en la pasarela'], reverse: true },
  266: { destinations: '75,162', source: /si el total es 6 o menos/iu, threshold: 7, arrow: true,
    label: 'Disparar antes de que suene la campana', outcomes: ['El guardia hace sonar la campana', 'La flecha impide que suene la alarma'] },
  343: { destinations: '69,197', source: /invisibilidad, suma 3 al n[uú]mero/iu, threshold: 8,
    label: 'Cruzar la cámara', discipline: /^invisibilidad$/iu, disciplineLabel: 'Invisibilidad', outcomes: ['Las criaturas te descubren', 'Cruzas la cámara sin ser visto'] }
};

export function castilloCorridorCheck(book, id) {
  const check = corridorChecks[id];
  if (!check || !isCastillo(book)) return null;
  const scene = book.scenes[id];
  if (scene?.choices?.map(choice => choice.to).join(',') !== check.destinations) return null;
  return [...scene.text, ...scene.choices.map(choice => choice.label)].some(line => check.source.test(line)) ? check : null;
}

const beastmenDeadline = { names: ['Bestias de Zahda'], victories: ['248', '160'], victoryDeadline: 3, deadlineGoal: 'para escapar antes de la emboscada' };

export const castilloEncounters = {
  8: { names: ['Lobo de la Muerte'], victories: ['194'], mindBlastImmune: true },
  62: { names: ['Guardia del Salón del Trono'], victories: ['282'] },
  78: { names: ['Lobo de la Muerte'], victories: ['341'], mindBlastImmune: true },
  81: { names: ['Guardia del Salón del Trono'], victories: ['105'] },
  178: { names: ['Crías de Hactaraton'], victories: ['346'], freeEscape: '191', needsPetard: true,
    medicinePoison: 'Veneno de las crías de Hactaraton' },
  245: { names: ['Lobo de la muerte'], victories: ['259'], mindBlastImmune: true },
  290: { names: ['Carcelero'], victories: ['220'], doubleDamage: true },
  142: { names: ['Carcelero'], victories: ['238', '212'], victoryDeadline: 3, deadlineGoal: 'para evitar que acudan otros carceleros' },
  198: { names: ['Rahkos'], victories: ['22'], mindBlastImmune: true },
  212: { names: ['Carcelero 1', 'Carcelero 2'], victories: ['80'] },
  233: { names: ['Oudagorg'], victories: ['209'], psychicVulnerable: true },
  235: { names: ['Rahkos'], victories: ['22'], mindBlastImmune: true },
  257: { names: ['Enemigo invisible armado con un látigo'], victories: ['186'], escape: '64', escapeAfter: 3, invisibleWhip: true },
  118: { names: ['Lord Zahda'], victories: ['200'], mindBlastImmune: true, huntingBonus: 2 },
  126: { names: ['Hombre en llamas'], victories: ['147'], mindBlastImmune: true, concentrationBurns: true },
  174: { names: ['Lord Zahda (con la vara de platino)'], victories: ['149'], psychicImmune: true },
  202: { names: ['Lord Zahda'], victories: ['149'], mindBlastImmune: true },
  319: { names: ['Bestias de Zahda'], victories: ['56'] },
  40: beastmenDeadline,
  50: { ...beastmenDeadline, names: ['Bestias de Zahda Beastmen'] },
  75: beastmenDeadline,
  206: { ...beastmenDeadline, names: ['Zahda Beastmen'], victories: ['17', '160'] },
  280: { names: ['Puño gigante'], victories: ['291', '156'], victoryDeadline: 3, deadlineGoal: 'para poder salvar a Tavig' },
  316: beastmenDeadline,
  19: { names: ['Dhax'], victories: ['141'], escape: '241', escapeAfter: 3, openingPenalty: 3, openingPenaltyRounds: 2 },
  27: { names: ['Oudakon'], victories: ['5'], bypassDiscipline: 'Pantalla Psíquica', openingPenalty: 3, openingPenaltyRounds: 3 },
  249: { names: ['Dhax'], victories: ['141'], escape: '241', escapeAfter: 3 },
  253: { names: ['Dhax'], victories: ['141'], escape: '277' },
  285: { names: ['Murciélagos vampiros'], victories: ['161'], medicinePoison: 'Saliva de los murciélagos' },
  299: { names: ['Dhax'], victories: ['339'] },
  314: { names: ['Dhax'], victories: ['141'], escape: '277' },
  45: { names: ['Ratas gigantes'], victories: ['283'], escape: '336', escapeAfter: 3,
    lightCircleBonus: 2 },
  93: { names: ['Telas de araña'], victories: ['131'], psychicImmune: true, skillPenalty: 4, penaltyLabel: 'Telarañas' },
  214: { names: ['Puerta del túnel'], victories: ['114'], freeEscape: '277', liftDoor: true },
  76: { names: ['Lekhor'], victories: ['296'], receivedMultiplier: 3, poisonLabel: 'Veneno del Lekhor', oneHanded: true },
  221: { names: ['Zagothal'], victories: ['271'], escape: '229', escapeAfter: 2, invisibleEscape: '70' },
  219: { names: ['Hactaraton gigante'], victories: ['21'], disarmedRounds: 2, medicinePoison: 'Veneno del Hactaraton' },
  301: { names: ['Hactaraton gigante'], victories: ['21'], escape: '91', escapeAfter: 4, medicinePoison: 'Veneno del Hactaraton' },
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
  const shot = castilloDhaxShot(book, run.scene);
  const corridor = castilloCorridorCheck(book, run.scene);
  if (corridor || shot || castilloSphereCheck(book, run.scene) || castilloHazardCheck(book, run.scene)) {
    return { ...scene, text: scene.text.map(line => line.replace(/Elige al azar un n[uú]mero de la Tabla de la Suerte.*$/iu, '').trim()).filter(Boolean),
      choices: !bowReady(run) && (shot || corridor?.arrow) ?
        [shot ? { to: '241', label: 'Escapar por la arcada opuesta' } : { to: '40', label: 'Prepararte para la alarma' }] : scene.choices };
  }
  const destinations = scene.choices.map(choice => choice.to).join(',');
  if (['264', '335'].includes(run.scene) && destinations === '286') {
    return { ...scene, text: scene.text.filter(line => !/^tacha en tu carta de acci[oó]n todas las armas/iu.test(line)), choices: [{ to: '286', label: 'Entrar al laberinto' }] };
  }
  if (run.scene === '15') {
    return { ...scene, text: scene.text.map(line =>
      line.replace(/\s*\(apunta en tu carta de acci[oó]n todo lo que te fue arrebatado[^)]*\)/iu, '')
        .replace(/\s*Si quieres quedarte con el Amuleto, an[oó]talo en tu Carta de Acci[oó]n[^.]*\./iu, '')) };
  }
  if (run.scene === '90' && destinations === '24,324') {
    const amulet = carries(run.inventory, platinumAmulet);
    const concentration = hasDiscipline(run, 'Concentración');
    return { ...scene, choices: [
      ...(concentration ? [{ to: '24', label: 'Atravesar el calor con Concentración' }] : []),
      ...(amulet ? [{ to: '24', label: 'Atravesar el calor con el Amuleto de platino' }] : []),
      ...(!amulet && !concentration ? [{ to: '324', label: 'Correr por el tubo ardiente' }] : [])
    ] };
  }
  if (['111', '145', '151'].includes(run.scene) && ['68,224,298,322', '39,261'].includes(destinations)) {
    const senses = ['Adivinación', 'Pantalla Psíquica'].some(name => hasDiscipline(run, name));
    return { ...scene, choices: senses ? [{ to: scene.choices[0].to, label: run.scene === '111' ?
      'Examinar el aura de la espada' : 'Buscar el puente invisible' }] :
      run.scene === '111' ? scene.choices.slice(1) : [{ to: '261', label: 'Buscar otra salida' }] };
  }
  if (run.scene === '68' && destinations === '124,182,298,322') {
    return { ...scene, choices: [
      ...(hasDiscipline(run, 'Concentración') ? [{ to: '124', label: 'Examinar la espada con Concentración' }] : []),
      ...(carries(run.inventory, /^cuerda$/iu) ? [{ to: '182', label: 'Recuperar la espada con la cuerda' }] : []),
      ...scene.choices.slice(2)
    ] };
  }
  if (['42', '98'].includes(run.scene) && destinations === '174,202') {
    return { ...scene, choices: [carries(run.inventory, sunSword) ?
      { to: '174', label: 'Parar la descarga con la Espada del Sol' } : { to: '202', label: 'Esquivar la descarga de Zahda' }] };
  }
  if (['34', '172'].includes(run.scene) && destinations === '86,130,347,233') {
    const invisible = hasDiscipline(run, 'Invisibilidad');
    const control = hasDiscipline(run, 'Control Animal') && run.disciplines.length >= 4;
    const whistle = carries(run.inventory, /^silbato de plata$/iu);
    return { ...scene, choices: [
      ...(invisible ? [{ to: '86', label: 'Ocultarte con Invisibilidad' }] : []),
      ...(control ? [{ to: '130', label: 'Usar Control Animal como Primado' }] : []),
      ...(whistle ? [{ to: '347', label: 'Usar el Silbato de plata' }] : []),
      ...(!invisible && !control && !whistle ? [{ to: '233', label: 'Enfrentarte al Oudagorg' }] : [])
    ] };
  }
  if (run.scene === '46' && destinations === '2,349,163') {
    const examines = ['Invisibilidad', 'Sentido de Orientación', 'Adivinación'].some(name => hasDiscipline(run, name));
    return { ...scene, choices: examines ? [{ to: '2', label: 'Examinar la pared hexagonal' }] : scene.choices.slice(1) };
  }
  if (run.scene === '63' && destinations === '281,210,178') {
    const invisible = hasDiscipline(run, 'Invisibilidad');
    const control = hasDiscipline(run, 'Control Animal');
    return { ...scene, choices: [
      ...(invisible ? [{ to: '281', label: 'Ocultarte con Invisibilidad' }] : []),
      ...(control ? [{ to: '210', label: 'Alejar a las crías con Control Animal' }] : []),
      ...(!invisible && !control ? [{ to: '178', label: 'Enfrentarte a las crías' }] : [])
    ] };
  }
  if (run.scene === '66' && destinations === '252,263') {
    return { ...scene, choices: [carries(run.inventory, anySword) ?
      { to: '252', label: 'Apartar la placa con una espada' } : { to: '263', label: 'Intentar abrir la cerradura' }] };
  }
  if (run.scene === '113' && destinations === '192,247') {
    return { ...scene, choices: [hasDiscipline(run, 'Medicina') ?
      { to: '192', label: 'Restaurar la vista de Kasin con Medicina' } : { to: '247', label: 'Hablar con el prisionero' }] };
  }
  if (run.scene === '178' && destinations === '191,346') {
    return { ...scene, choices: [
      ...(petardCount(run.inventory) ? [{ to: '191', label: 'Ahuyentar a las crías con un Petardo' }] : []),
      { to: '346', label: 'Si vences en la pelea' }
    ] };
  }
  if (run.scene === '184' && destinations === '230,313,153') {
    return { ...scene, choices: [
      ...(carries(run.inventory, /^frasco de p[ií]ldoras azules$/iu) ? [{ to: '230', label: 'Tragar las píldoras azules' }] : []),
      ...scene.choices.slice(1)
    ] };
  }
  if (run.scene === '228' && destinations === '330,20,92') {
    return { ...scene, choices: hasDiscipline(run, 'Sentido de Orientación') ?
      [{ to: '330', label: 'Orientarte en la bifurcación' }] : scene.choices.slice(1) };
  }
  if (run.scene === '242' && destinations === '327,153') {
    return { ...scene, choices: [hasDiscipline(run, 'Concentración') ?
      { to: '327', label: 'Sumergirte y emplear Concentración' } : { to: '153', label: 'Subir con el agua' }] };
  }
  if (run.scene === '313' && destinations === '4,263') {
    return { ...scene, choices: [run.endurance >= 10 ?
      { to: '4', label: 'Abrir la puerta sumergida' } : { to: '263', label: 'Intentar alcanzar el aire' }] };
  }
  if (['259', '287'].includes(run.scene) && !carries(run.inventory, anySword)) {
    return { ...scene, choices: scene.choices.filter(choice => !['151', '218'].includes(choice.to)) };
  }
  if (run.scene === '73' && run.castilloSerpentClue) {
    return { ...scene, text: scene.text.map(line => line.replace(/\s*Anota este n[uú]mero en el margen de tu Carta de Acci[oó]n[^.!?]*[.!?]?/iu, '')) };
  }
  if (run.scene === '56' && destinations === '129,83,201,323') {
    return { ...scene, choices: [
      ...(hasDiscipline(run, 'Medicina') ? [{ to: '129', label: 'Identificar las hierbas con Medicina' }] : []),
      ...scene.choices.slice(1)
    ] };
  }
  if (run.scene === '60' && destinations === '230,263') {
    return { ...scene, choices: [carries(run.inventory, /^frasco de p[ií]ldoras azules$/iu) ?
      { to: '230', label: 'Tragar las píldoras azules' } : { to: '263', label: 'Intentar volver a la superficie' }] };
  }
  if (run.scene === '120' && destinations === '72,126,204') {
    return { ...scene, choices: hasDiscipline(run, 'Concentración') ?
      [{ to: '72', label: 'Resistir las llamas con Concentración' }] : scene.choices.slice(1) };
  }
  if (run.scene === '122' && run.backpackLost) {
    return { ...scene, text: scene.text.map(line =>
      line.replace(/\s*\(tacha en tu Carta de Acci[oó]n la mochila y todo lo que contiene\)/iu, '')) };
  }
  if (run.scene === '153' && destinations === '307,60,168') {
    return { ...scene, choices: hasDiscipline(run, 'Adivinación') ?
      [{ to: '307', label: 'Examinar la niebla con Adivinación' }] : scene.choices.slice(1) };
  }
  if (run.scene === '168' && destinations === '32,263') {
    const weapons = [...new Set(run.inventory.filter(item => anySword.test(item.trim()) || /^lanza$/iu.test(item.trim())))];
    return { ...scene, choices: weapons.length ?
      weapons.map(item => ({ to: '32', label: 'Alcanzar la palanca con ' + item, drop: [item] })) :
      [{ to: '263', label: 'Tratar de alcanzar la palanca' }] };
  }
  if (run.scene === '32' && run.last?.from === '168') {
    return { ...scene, text: scene.text.map(line => line.replace(/\s*\(acu[eé]rdate de tacharla en tu Carta de Acci[oó]n\)/iu, '')) };
  }
  if (run.scene === '270' && destinations === '207,242') {
    return { ...scene, choices: [carries(run.inventory, /^llave de hueso$/iu) ?
      { to: '207', label: 'Usar la Llave de Hueso' } : { to: '242', label: 'Examinar la puerta inundada' }] };
  }
  if (run.scene === '294' && destinations === '330,92,20') {
    return { ...scene, choices: hasDiscipline(run, 'Sentido de Orientación') ?
      [{ to: '330', label: 'Orientarte en la bifurcación' }] : scene.choices.slice(1) };
  }
  if (run.scene === '88' && destinations === '72,126,204,320') {
    return { ...scene, choices: hasDiscipline(run, 'Concentración') ?
      [{ to: '72', label: 'Resistir las llamas con Concentración' }] : scene.choices.slice(1) };
  }
  if (run.scene === '261' && destinations === '18,304') {
    const liquids = run.inventory.filter(item => bridgeLiquid.test(item.trim()));
    return { ...scene, choices: liquids.length ?
      liquids.map(item => ({ to: '18', label: 'Buscar el puente con ' + item, drop: [item] })) :
      [{ to: '304', label: 'Escuchar las pisadas' }] };
  }
  if (['53', '226', '297'].includes(run.scene) && scene.choices.some(choice => choice.to === '157')) {
    return { ...scene, choices: scene.choices.flatMap(choice =>
      choice.to !== '157' ? [choice] : petardCount(run.inventory) ? [{ to: '157', label: 'Arrojar un Petardo contra el pedestal' }] : []) };
  }
  if (run.scene === '302' && destinations === '179,53') {
    return { ...scene, choices: [hasDiscipline(run, 'Pantalla Psíquica') ?
      { to: '179', label: 'Bloquear el ataque con Pantalla Psíquica' } : { to: '53', label: 'Resistir el ataque de la mano' }] };
  }
  if (run.scene === '179' && destinations === '134,297') {
    const primado = hasDiscipline(run, 'Acometida Psíquica') && run.disciplines.length >= 4;
    return { ...scene, choices: [primado ? { to: '134', label: 'Responder con Acometida Psíquica de Primado' } :
      { to: '297', label: 'Sostener la Pantalla Psíquica' }] };
  }
  if (run.scene === '250' && destinations === '338,300,315') {
    const knowsWay = ['Adivinación', 'Sentido de Orientación'].some(name => hasDiscipline(run, name));
    return { ...scene, choices: knowsWay ? [{ to: '338', label: 'Orientarte entre los corredores' }] : scene.choices.slice(1) };
  }
  if (run.scene === '24' && !run.inventory.some(handWeapon)) return { ...scene, choices: scene.choices.filter(choice => choice.to !== '138') };
  if (run.scene === '298' && !carries(run.inventory, anySword)) return { ...scene, choices: scene.choices.filter(choice => choice.to !== '151') };
  if (run.scene === '107' && destinations === '26,51,145,292') {
    const sword = carries(run.inventory, anySword);
    const torch = carries(run.inventory, /^linterna$/iu) ||
      (carries(run.inventory, /^antorcha$/iu) && carries(run.inventory, /^yesca$/iu));
    const orb = carries(run.inventory, /^esfera de fuego(?: de kalte)?$/iu);
    return { ...scene, choices: [
      ...(sword ? [{ to: '26', label: 'Cortar la burbuja con la espada' }] : []),
      ...(torch ? [{ to: '51', label: 'Encender una luz para escapar' }] : []),
      ...(orb ? [{ to: '145', label: 'Usar la Esfera de Fuego de Kalte' }] : []),
      ...(!sword && !torch && !orb ? [{ to: '292', label: 'Forcejear para salir de la burbuja' }] : [])
    ] };
  }
  if (run.scene === '227' && destinations === '43,323') {
    return { ...scene, choices: [
      ...(hasDiscipline(run, 'Medicina') ? [{ to: '43', label: 'Identificar las píldoras con Medicina' }] : []),
      { to: '323', label: 'Continuar hacia el otro túnel' }
    ], text: scene.text.filter(line => !/^todos estos objetos, a excepci[oó]n/iu.test(line)) };
  }
  if (['31', '197'].includes(run.scene) && destinations === '266,40') {
    return { ...scene, choices: [
      ...(bowReady(run) ? [{ to: '266', label: 'Usar el arco contra el guardia' }] : []),
      { to: '40', label: 'Prepararte para la alarma' }
    ], text: scene.text.map(line => line.replace(/\s*\(An[oó]talos en tu Carta de Acci[oó]n[^)]*\)/iu, '')) };
  }
  if (['69', '181', '276', '295'].includes(run.scene) && !bowReady(run)) {
    return { ...scene, choices: scene.choices.filter(choice => !['50', '206', '276'].includes(choice.to)) };
  }
  if (run.scene === '308' && destinations === '99,59,323') {
    return { ...scene, choices: hasDiscipline(run, 'Concentración') ?
      [{ to: '99', label: 'Reconocer los túneles con Concentración' }] : scene.choices.slice(1) };
  }
  if (['162', '248'].includes(run.scene) && destinations === '171,29,272') {
    return { ...scene, choices: ['Sentido de Orientación', 'Adivinación'].some(discipline => hasDiscipline(run, discipline)) ?
      [{ to: '171', label: 'Orientarte en la bifurcación' }] : scene.choices.slice(1) };
  }
  if (run.scene === '165' && destinations === '335,264') {
    const blessedSword = carries(run.inventory, sunSword);
    return { ...scene, choices: [blessedSword ? { to: '335', label: 'Ver qué hacen con la Espada del Sol' } :
      { to: '264', label: 'Esperar a que ejecuten la sentencia' }] };
  }
  if (run.scene === '291' && destinations === '133,125') {
    return { ...scene, choices: [hasDiscipline(run, 'Medicina') ? { to: '133', label: 'Atender a Tavig con Medicina' } :
      { to: '125', label: 'Auxiliar a Tavig' }] };
  }
  if (run.scene === '305') {
    return { ...scene, text: scene.text.map(line => line.replace(/\s*\(an[oó]talo entre los objetos especiales[^)]*\)/iu, '')) };
  }
  if (run.scene === '27' && destinations === '38,5') {
    return { ...scene, choices: hasDiscipline(run, 'Pantalla Psíquica') ?
      [{ to: '38', label: 'Atravesar la ilusión con Pantalla Psíquica' }] :
      [{ to: '5', label: 'Si vences en la lucha' }] };
  }
  if (run.scene === '13' && destinations === '180,285') {
    const control = hasDiscipline(run, 'Control Animal');
    const surge = hasDiscipline(run, 'Acometida Psíquica');
    return { ...scene, choices: [
      ...(control ? [{ to: '180', label: 'Dispersar los murciélagos con Control Animal' }] : []),
      ...(surge ? [{ to: '180', label: 'Dispersar los murciélagos con Acometida Psíquica' }] : []),
      ...(!control && !surge ? [{ to: '285', label: 'Defenderte de los murciélagos' }] : [])
    ] };
  }
  if (run.scene === '141' && destinations === '25,223,308') {
    return { ...scene, choices: hasMagnakaiCircle(run.disciplines, 'espiritu') ?
      [{ to: '25', label: 'Examinar el cetro con el Círculo del Espíritu' }] : scene.choices.slice(1) };
  }
  if (run.scene === '216' && destinations === '244,295,343') {
    return { ...scene, choices: hasMagnakaiCircle(run.disciplines, 'solaris') ?
      [{ to: '244', label: 'Reconocer a las criaturas con el Círculo de Solaris' }] : scene.choices.slice(1) };
  }
  if (['67', '232', '152'].includes(run.scene) && !bowReady(run)) return { ...scene, choices: scene.choices.slice(1) };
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
  if (['161', '236', '333'].includes(run.scene) && destinations === '139,187,101') {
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
  if (run.last?.from === '133' && book.scenes['133']?.text.some(line => /el verde.*significa.*muerte/iu.test(line))) {
    run = { ...run, castilloGreenClue: true };
  }
  const labyrinth = castilloLabyrinthEntry(book, run);
  if (labyrinth) return labyrinth;
  if (run.scene === '158' && run.soakedPackTurn !== run.turn && book.scenes['158']?.text.some(line => soakedPackText.test(line))) {
    const inventory = run.inventory.filter(item => !mealCount(item));
    return { ...run, inventory, soakedPackTurn: run.turn, soakedPackLosses: Math.min(2, backpackObjects(inventory).length) };
  }
  const text = book.scenes[run.scene]?.text ?? [];
  if (run.scene === '122' && text.some(line => /arrancarte la mochila de los hombros/iu.test(line))) {
    return { ...run, backpackLost: true, inventory: run.inventory.filter(item => backpackSlots([item]) === 0) };
  }
  if (run.scene === '129' && text.some(line => /las hierbas son hojas trituradas de adgana/iu.test(line))) {
    return { ...run, adganaKnown: true };
  }
  if (run.scene === '230' && text.some(line => /en cuanto tragas las p[ií]ldoras/iu.test(line))) {
    return { ...run, inventory: run.inventory.filter(item => !/^frasco de p[ií]ldoras azules$/iu.test(item.trim())) };
  }
  if (run.scene === '73' && text.some(line => /enrollada alrededor del n[uú]mero 123/iu.test(line))) {
    return { ...run, castilloSerpentClue: true };
  }
  if ((run.scene === '191' && text.some(line => /sacas un petardo del bolsillo/iu.test(line))) ||
      (run.scene === '10' && text.some(line => /tacha un petardo/iu.test(line))) ||
      (run.scene === '157' && text.some(line => /al estallar el petardo/iu.test(line)))) {
    return { ...run, inventory: spendPetard(run.inventory) };
  }
  if ((run.scene === '79' && text.some(line => /tu flecha silba cortando el aire/iu.test(line))) ||
      (run.scene === '276' && run.last?.from === '295') || (run.scene === '50' && ['69', '276'].includes(run.last?.from)) ||
      (run.scene === '206' && run.last?.from === '181') || (run.scene === '152' && run.last?.from === '232') || (run.scene === '253' && run.last?.from === '152')) {
    return spendArrow(run);
  }
  if (run.scene === '131' && text.some(line => /el segundo objeto de la lista de art[ií]culos de la mochila/iu.test(line))) {
    const next = { ...run, inventory: loseBackpackPositions(run.inventory, [2]) };
    const weapons = next.inventory.filter(item => isWeapon(item) && !sunSword.test(item.trim()));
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
  if (injury && text.some(line => injury.text.test(line))) {
    const protectedByDiscipline = injury.protects && hasDiscipline(run, injury.protects) &&
      (run.disciplines?.length ?? 0) >= (injury.minimumRank ?? 0);
    const loss = protectedByDiscipline ? (injury.protectedLoss ?? 0) : injury.loss;
    return loss ? { ...run, endurance: Math.max(0, run.endurance - loss) } : run;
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

export function meleeWeapons(run, encounter) {
  if (encounter.spectralWhip) return run.inventory.filter(item => /^l[aá]tigo$/iu.test(item.trim()));
  if (encounter.providedWeapon) return [encounter.providedWeapon];
  return encounter.borrowPaidoSword ? ['Espada'] : run.inventory.filter(item => !encounter.forcedUnarmed && handWeapon(item) &&
    (!encounter.oneHanded || !twoHanded.test(item.trim())) && (!encounter.allowedWeapons || encounter.allowedWeapons.test(item.trim())));
}

export function castilloCombatSkill(run, encounter, activeWeapon) {
  if (encounter.bypassDiscipline && hasDiscipline(run, encounter.bypassDiscipline)) return null;
  if (encounter.fixedSkill != null) return { mastery: 0, skillBonus: 0, unarmed: true };
  if (encounter.liftDoor) {
    return { mastery: 0, skillBonus: 0, unarmed: true,
      skillPenalty: hasDiscipline(run, 'Concentración') ? 0 : 4, penaltyLabel: 'Peso de la puerta' };
  }
  const handWeapons = activeWeapon ? [activeWeapon] : meleeWeapons(run, encounter);
  const masteredWeaponName = item => [labyrinthSword, scarletSaber].includes(item) || isHelshezag(item) ? 'Espada' :
    isBroninHammer(item) ? 'Martillo de guerra' : baylonSword.test(item.trim()) ? 'Espadón' : item;
  const knowsMastery = run.disciplines?.some(name => /^maestr[ií]a en el manejo de armas$/iu.test(name.trim()));
  const mastered = knowsMastery && handWeapons.some(item => run.magnakaiMasteries?.some(weapon =>
    masteredWeaponName(item).localeCompare(weapon, 'es', { sensitivity: 'base' }) === 0 ||
    /^sommerswerd$/iu.test(item.trim()) && /^espada$/iu.test(weapon)));
  const lightCircle = hasMagnakaiCircle(run.disciplines, 'luz');
  const shield = carries(run.inventory, /^escudo$/iu) ? 2 : 0;
  const hunts = hasDiscipline(run, 'Arte de Cazar');
  const huntBonus = hunts ? encounter.huntingBonus ?? 0 : 0;
  const wrapped = encounter.invisibleWhip && carries(run.inventory, /^(?:manta|t[uú]nica roja)$/iu);
  const whipPenalty = encounter.invisibleWhip && !hunts ? 2 : 0;
  return { mastery: mastered ? 3 : 0, skillBonus: (encounter.skillBonus ?? 0) + shield + huntBonus + Number(Boolean(wrapped)) + (lightCircle ? encounter.lightCircleBonus ?? 0 : 0),
    ...(whipPenalty ? { skillPenalty: whipPenalty, penaltyLabel: 'Enemigo invisible' } : {}),
    ...(wrapped ? { whipProtection: true } : {}),
    ...(encounter.concentrationBurns && !hasDiscipline(run, 'Concentración') ? { receivedMultiplier: 2, poisonLabel: 'Quemaduras' } : {}),
    ...(encounter.medicinePoison && !hasDiscipline(run, 'Medicina') ?
      { receivedMultiplier: 2, poisonLabel: encounter.medicinePoison } : {}),
    ...(encounter.openingPenalty && !encounter.openingPenaltyUnavoidable && hasDiscipline(run, 'Arte de Cazar') ? { openingPenalty: 0 } : {}),
    freeEscape: encounter.needsPetard && !petardCount(run.inventory) ? null :
      encounter.freeEscape ?? (hasDiscipline(run, 'Invisibilidad') ? encounter.invisibleEscape : null),
    ...(handWeapons.length ? {} : { unarmed: true, skillPenalty: (encounter.unarmedSkillCost ?? 4) + whipPenalty + (encounter.skillPenalty ?? 0),
      ...(encounter.penaltyLabel ? { penaltyLabel: encounter.penaltyLabel + ' y combate sin arma' } : {}) }) };
}
