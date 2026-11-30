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
  return scene;
}

export function denkaCheck(scene, run) {
  if (run.scene !== '97' || scene.choices?.map(choice => choice.to).join(',') !== '174,313,57' ||
      !/la emboscada es tan repentina y tan r[aá]pida/iu.test(scene.text.join(' '))) return null;
  return { kind: 'denka-check', buttons: [{ bonus: 0, label: run.tableRoll == null ?
    'Tirar para esquivar el dardo' : 'Resolver la tirada guardada' }],
    check: { thresholds: [4, 7], successfulOutcomes: [true, true, false],
      outcomes: ['El dardo te hiere en las costillas', 'El dardo te hiere en la espalda', 'El dardo te hiere de muerte'] } };
}
