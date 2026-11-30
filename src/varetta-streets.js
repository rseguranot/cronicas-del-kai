import { packedMealOptions } from './scene-meals.js';

const chandaDiscipline = {
  94: { targets: '208,37', discipline: /^(?:adivinaci[oó]n|arte de cazar)$/iu, label: 'Esquivar la emboscada' },
  324: { targets: '208,37', discipline: /^(?:adivinaci[oó]n|arte de cazar)$/iu, label: 'Esquivar la emboscada' },
  228: { targets: '136,84', discipline: /^medicina$/iu, label: 'Reconocer el somnífero' },
  288: { targets: '61,84', discipline: /^medicina$/iu, label: 'Reconocer el somnífero' }
};

export function varettaStreetChoices(scene, run) {
  const targets = scene.choices?.map(choice => choice.to).join(',');
  const test = Object.hasOwn(chandaDiscipline, run.scene) ? chandaDiscipline[run.scene] : null;
  if (test?.targets === targets && /disciplina del magnakai/iu.test(scene.choices[0].label)) {
    const aware = run.disciplines?.some(name => test.discipline.test(name.trim()));
    const choice = scene.choices[aware ? 0 : 1];
    return { ...scene, choices: [{ ...choice, label: aware ? test.label : 'Continuar' }] };
  }
  const text = scene.text.join(' ');
  if (run.scene === '30' && targets === '230,159' && /son ocho coronas/iu.test(text)) {
    const [pay, refuse] = scene.choices;
    return { ...scene, choices: [
      ...(run.gold >= 8 ? [{ ...pay, gold: -8, label: 'Pagar la ronda · 8 coronas' }] : []),
      { ...refuse, label: run.gold >= 8 ? 'Negarte a pagar' : 'No puedes pagar la ronda' }
    ] };
  }
  if (run.scene === '67' && targets === '255,315' && /pantalla ps[ií]quica/iu.test(scene.choices[0].label)) {
    const protectedMind = run.disciplines?.some(name => /^pantalla ps[ií]quica$/iu.test(name.trim()));
    const choice = scene.choices[protectedMind ? 0 : 1];
    return { ...scene, choices: [{ ...choice, label: protectedMind ? 'Resistir con Pantalla Psíquica' : 'Soportar el ataque' }] };
  }
  if (run.scene === '307' && targets === '279' && /cada hogaza de pan cuesta 2 coronas de oro/iu.test(text)) {
    const meals = run.backpackLost ? [] : packedMealOptions(run);
    return { ...scene, choices: [
      ...(run.gold >= 2 ? [{ to: '279', gold: -2, label: 'Comprar y comer una hogaza · 2 coronas' }] : []),
      ...meals.map(({ id, label }) => ({ to: '279', packedMeal: id, label })),
      { to: '279', endurance: -3, label: 'Seguir sin comer · −3 resistencia' }
    ] };
  }
  if (run.scene === '262' && targets === '58,116,105' && /disciplina del magnakai de adivinaci[oó]n/iu.test(scene.choices[0].label)) {
    const aware = run.disciplines?.some(name => /^adivinaci[oó]n$/iu.test(name.trim()));
    const [notice, ...other] = scene.choices;
    return { ...scene, choices: aware ?
      [{ ...notice, label: 'Observar al pregonero con Adivinación' }, ...other] : other };
  }
  if (run.scene === '135' && targets === '333,279' && !run.gold && /dar unas coronas de oro/iu.test(scene.choices[0].label)) {
    return { ...scene, choices: scene.choices.slice(1) };
  }
  if (run.scene === '279' && targets === '284,299,316' && !run.gold && /apostar algunas coronas de oro/iu.test(scene.choices[0].label)) {
    return { ...scene, choices: scene.choices.slice(1) };
  }
  return scene;
}

export function varettaStreetCheck(scene, run) {
  if (run.scene !== '291' || scene.choices?.map(choice => choice.to).join(',') !== '177,309' ||
      !/que los dados decidan/iu.test(scene.text.join(' '))) return null;
  return { kind: 'varetta-street-dice', buttons: [{ bonus: 0, label: run.tableRoll == null ?
    'Dejar que decidan los dados' : 'Resolver la tirada guardada' }],
    check: { threshold: 5, reverse: true, outcomes: ['Te señalan el portal del gremio', 'Los soldados se niegan a orientarte'] } };
}
