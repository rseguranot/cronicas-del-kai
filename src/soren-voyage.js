import { hasMagnakaiCircle } from './character-setup.js';
import { bowReady, isBow, kazonaraTicket, magnakaiArrowBonus } from './magnakai-inventory.js';

const hunting = run => run.disciplines?.some(name => /^arte de cazar$/iu.test(name.trim()));

export function kazonaraCheck(scene, run) {
  const destinations = scene.choices?.map(choice => choice.to).join(',');
  if (run.scene === '170' && destinations === '23,265' && bowReady(run, isBow) &&
      /manejo de armas referida al arco.*suma 3.*arte de cazar.*suma 1/iu.test(scene.text.join(' '))) {
    const bonus = magnakaiArrowBonus(run) + Number(Boolean(hunting(run)));
    return { kind: 'kazonara-check', buttons: [{ bonus, label: bonus ? 'Disparar una flecha · +' + bonus : 'Disparar una flecha' }],
      check: { arrow: true, threshold: 6, outcomes: ['La flecha roza al pirata', 'La flecha derriba al pirata'] } };
  }
  if (run.scene === '142' && destinations === '184,51' &&
      /concentraci[oó]n o adivinaci[oó]n.*resta 2.*escudo.*resta 3/iu.test(scene.text.join(' '))) {
    const alert = run.disciplines?.some(name => /^(?:concentraci[oó]n|adivinaci[oó]n)$/iu.test(name.trim()));
    const shield = run.inventory.some(item => /^escudo$/iu.test(item.trim()));
    const bonus = (alert ? -2 : 0) + (shield ? -3 : 0);
    return { kind: 'kazonara-check', buttons: [{ bonus, label: bonus ? 'Reaccionar a la daga · −' + -bonus : 'Reaccionar a la daga' }],
      check: { reverse: true, threshold: 5, outcomes: ['Esquivas la daga', 'La daga te hiere'] } };
  }
  return null;
}

export function cenerChoices(scene, run) {
  const destinations = scene.choices?.map(choice => choice.to).join(',');
  if (run.scene === '13' && destinations === '56,295,182' && /si tienes un arco/iu.test(scene.choices[0].label)) {
    const [ranged, ...other] = scene.choices;
    return { ...scene, choices: bowReady(run, isBow) ?
      [{ ...ranged, label: 'Disparar una flecha', spendArrow: true }, ...other] : other };
  }
  if (run.scene === '295' && destinations === '321,257,182' && /posees la sommerswerd/iu.test(scene.choices[0].label)) {
    const hasSword = run.inventory.some(item => /^(?:sommerswerd|espada de sommer|espada del sol)$/iu.test(item.trim()));
    const [sword, attack, retreat] = scene.choices;
    return { ...scene, choices: [
      hasSword ? { ...sword, label: 'Desenvainar la Espada del Sol' } : { ...attack, label: 'Atacar al jefe' },
      retreat
    ] };
  }
  return scene;
}

const passages = [
  { destination: 'Luyen', price: 10 },
  { destination: 'Rhem', price: 15 },
  { destination: 'Eula', price: 20 }
];

export function sorenVoyage(scene, run) {
  const destinations = scene.choices?.map(choice => choice.to).join(',');
  if (run.scene === '102' && destinations === '10,68' && run.gold < passages[0].price &&
      scene.text.some(line => /a luyen:\s*10 coronas/iu.test(line))) {
    return { ...scene, choices: [{ ...scene.choices[1], label: 'Buscar otra forma de viajar' }] };
  }
  if (run.scene === '10' && destinations === '82' && scene.text.some(line => /pagas al hombre y descuentas esas coronas/iu.test(line))) {
    if (run.kazonaraPaidPassage || run.inventory.some(item => kazonaraTicket.test(item.trim()))) return scene;
    const choices = passages.filter(({ price }) => run.gold >= price).map(({ destination, price }) => ({
      ...scene.choices[0], label: `Comprar billete para ${destination} · ${price} coronas`,
      gold: -price, take: [`Billete del Kazonara para ${destination}`]
    }));
    return { ...scene, choices: choices.length ? choices : [{ to: '68', label: 'Buscar otra forma de viajar' }] };
  }
  if (run.scene === '341' && destinations === '131,44' && /c[ií]rculo de la ciencia de solaris/iu.test(scene.choices[0].label)) {
    return { ...scene, choices: hasMagnakaiCircle(run.disciplines, 'solaris') ?
      [{ ...scene.choices[0], label: 'Vigilar la niebla con el Círculo de Solaris' }] :
      [{ ...scene.choices[1], label: 'Seguir en cubierta' }] };
  }
  if (run.scene === '224' && destinations === '170,92,286') {
    const [ranged, melee, avoid] = scene.choices;
    return { ...scene, choices: [
      ...(bowReady(run, isBow) ? [{ ...ranged, label: 'Preparar el arco' }] : []),
      { ...melee, label: 'Enfrentarte al pirata cuerpo a cuerpo' },
      { ...avoid, label: 'Eludir al pirata y subir a popa' }
    ] };
  }
  if (run.scene === '170' && destinations === '23,265' && !bowReady(run, isBow)) {
    return { ...scene, skipTableRoll: true, choices: [{ to: '92', label: 'Enfrentarte al pirata cuerpo a cuerpo' }] };
  }
  if (run.scene === '286' && destinations === '314,142') {
    return { ...scene, choices: [hunting(run) ? { ...scene.choices[0], label: 'Esquivar la daga con Arte de Cazar' } :
      { ...scene.choices[1], label: 'Reaccionar al lanzamiento' }] };
  }
  if (run.scene === '124' && destinations === '59,290' && /compraste un billete para el kazonara en soren/iu.test(scene.choices[0].label)) {
    return { ...scene, choices: run.kazonaraPaidPassage || run.inventory.some(item => kazonaraTicket.test(item.trim())) ?
      [{ ...scene.choices[0], label: 'Desembarcar con tu pasaje pagado' }] :
      [{ ...scene.choices[1], label: 'Desembarcar con el capitán' }] };
  }
  return scene;
}
