import { backpackSlots, bowReady, loseBackpackPositions, petardCount, removeSpecialObject, specialObjects, spendArrow, spendPetard } from './magnakai-inventory.js';
import { mealCount, removeMealUnits } from './scene-meals.js';

const lodestone = 'Piedra Imán';
const lodestoneReward = /anota esta piedra im[aá]n.*como un objeto especial/iu;
const sunSword = /^(?:sommerswerd|espada del sol|espada de sommer)$/iu;
const knows = (run, discipline) => run.disciplines?.some(name => discipline.test(name.trim()));
const has = (run, item) => run.inventory.some(name => item.test(name.trim()));
const divination = /^adivinaci[oó]n$/iu;
const primate = run => (run.disciplines?.length ?? 0) >= 4;

const vordaks = { names: ['Vordaks'], victories: ['202'], undead: true, mindBlastImmune: true, animalPenalty: 3 };
export const junglaEncounters = {
  8: vordaks,
  101: vordaks,
  257: { names: ['Boran'], victories: ['12'], mindBlastImmune: true, limitDestination: '163', roundLimit: 2,
    limitText: /a[uú]n vivos despu[eé]s de dos asaltos/iu }
};

export function isJungla(book) {
  return book.id === 'ls-8' && book.mode === 'manual';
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
  if (!isJungla(book) || run.scene !== '202' || run.inventory.includes(lodestone) ||
      !book.scenes['202']?.text.some(line => lodestoneReward.test(line))) return null;
  const objects = specialObjects(run.inventory);
  return objects.reduce((total, { count }) => total + count, 0) >= 12 ? objects : [];
}

export function acceptJunglaLodestone(book, run, index) {
  const options = junglaLodestone(book, run);
  if (!options || (options.length && !options.some(option => option.index === index))) return run;
  const inventory = options.length ? removeSpecialObject(run.inventory, index) : run.inventory;
  const shortened = { ...run, inventory };
  return junglaLodestone(book, shortened)?.length ? shortened : { ...shortened, inventory: [...inventory, lodestone] };
}

export function junglaScene(book, run, scene) {
  const destinations = scene.choices.map(choice => choice.to).join(',');
  if (run.scene === '188' && destinations === '145,232,26') {
    return { ...scene, choices: scene.choices.map(choice => choice.to === '145' ?
      { ...choice, label: 'Comprar comida y cerveza, paga 4 coronas' } : choice) };
  }
  if (run.scene === '95' && scene.choices.some(choice => choice.to === '196')) {
    return { ...scene, choices: scene.choices.filter(choice => choice.to !== '196' || bowReady(run)) };
  }
  if (junglaBrewCheck(book, run.scene) || junglaCrossbowCheck(book, run)) {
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
  104: { loss: 2, confirm: /pierdes 2 puntos de resistencia/iu },
  115: { loss: 8, confirm: /pierdes 8 puntos de resistencia/iu }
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
  if (run.scene === '202' && junglaLodestone(book, run)?.length === 0) return acceptJunglaLodestone(book, run);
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
  if (run.scene === '294' && text.some(line => /debes d[aá]rsela a paido/iu.test(line))) {
    const meal = run.inventory.findIndex(item => mealCount(item) > 0);
    return { ...run, inventory: run.inventory.map((item, index) => index === meal ? removeMealUnits(item, 1) : item).filter(Boolean) };
  }
  const injury = injuries[run.scene];
  if (injury && text.some(line => injury.confirm.test(line))) return { ...run, endurance: Math.max(0, run.endurance - injury.loss) };
  const prize = prizes[run.scene];
  if (prize && text.some(line => prize.confirm.test(line))) return { ...run, gold: run.gold + Math.min(prize.gain, Math.max(0, 50 - run.gold)) };
  return run;
}
