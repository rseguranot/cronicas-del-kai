import { bowReady, isBow, magnakaiArrowBonus } from './magnakai-inventory.js';

const knows = (run, pattern) => run.disciplines?.some(name => pattern.test(name.trim()));
const divination = /^adivinaci[oó]n$/iu;
const hunting = /^arte de cazar$/iu;

export function denkaChoices(scene, run) {
  const choices = scene.choices ?? [];
  const targets = choices.map(choice => choice.to).join(',');
  if (run.scene === '89' && targets === '7,258' && /disciplina del magnakai de adivinaci[oó]n/iu.test(choices[0].label)) {
    return { ...scene, choices: [knows(run, divination) ?
      { to: '7', label: 'Prestar atención al aviso de Adivinación' } :
      { to: '258', label: 'Esperar ante la puerta' }] };
  }
  if (run.scene === '258' && targets === '283,164,97' && /disciplina del magnakai de adivinaci[oó]n/iu.test(choices[0].label)) {
    const reaction = knows(run, divination) ? { to: '283', label: 'Desviar el dardo con Adivinación' } :
      knows(run, hunting) ? { to: '164', label: 'Reaccionar con Arte de Cazar' } :
        { to: '97', label: 'Intentar esquivar el dardo' };
    return { ...scene, choices: [reaction] };
  }
  if (['85', '153'].includes(run.scene) && targets === '178,39' && /si tienes un arco/iu.test(choices[0].label)) {
    return { ...scene, choices: [bowReady(run, isBow) ?
      { to: '178', label: 'Preparar una flecha' } : { to: '39', label: 'Montar y seguir a los jinetes' }] };
  }
  if (run.scene === '178' && targets === '296,303' && !bowReady(run, isBow) &&
      /pones una flecha en el arco/iu.test(scene.text.join(' '))) {
    return { ...scene, skipTableRoll: true, choices: [{ to: '39', label: 'Montar y seguir a los jinetes' }] };
  }
  return scene;
}

export function denkaCheck(scene, run) {
  const targets = scene.choices?.map(choice => choice.to).join(',');
  const text = scene.text.join(' ');
  if (run.scene === '317' && targets === '85,153' && /adivinaci[oó]n o arte de cazar, resta 5/iu.test(text)) {
    const bonus = knows(run, divination) || knows(run, hunting) ? -5 : 0;
    return { kind: 'denka-check', buttons: [{ bonus, label: bonus ?
      'Esquivar el disparo con tu disciplina · −5' : 'Esquivar el disparo' }],
      check: { threshold: 7, reverse: true, outcomes: ['El dardo te roza', 'El dardo te hiere en el costado'] } };
  }
  if (run.scene === '178' && targets === '296,303' && bowReady(run, isBow) &&
      /manejo de armas referida al arco, suma 3/iu.test(text)) {
    const bonus = magnakaiArrowBonus(run);
    return { kind: 'denka-check', buttons: [{ bonus, label: bonus ? 'Disparar una flecha · +' + bonus : 'Disparar una flecha' }],
      check: { threshold: 8, arrow: true, outcomes: ['La flecha rebota en la armadura', 'La flecha atraviesa la armadura'] } };
  }
  if (run.scene !== '97' || targets !== '174,313,57' ||
      !/la emboscada es tan repentina y tan r[aá]pida/iu.test(scene.text.join(' '))) return null;
  return { kind: 'denka-check', buttons: [{ bonus: 0, label: run.tableRoll == null ?
    'Tirar para esquivar el dardo' : 'Resolver la tirada guardada' }],
    check: { thresholds: [4, 7], successfulOutcomes: [true, true, false],
      outcomes: ['El dardo te hiere en las costillas', 'El dardo te hiere en la espalda', 'El dardo te hiere de muerte'] } };
}
