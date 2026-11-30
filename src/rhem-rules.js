const knows = (run, discipline) => run.disciplines?.some(name => discipline.test(name.trim()));
export const tekaroMap = 'Mapa de Tekaro';
export const tekaroMapPattern = /^mapa de tekaro$/iu;

export function rhemChoices(scene, run) {
  if (run.scene === '280' && scene.choices?.map(choice => choice.to).join(',') === '42,70' &&
      /disciplina del magnakai de medicina/iu.test(scene.choices[0].label)) {
    return { ...scene, choices: [
      ...(knows(run, /^medicina$/iu) ? [{ ...scene.choices[0], label: 'Ayudar a los heridos con Medicina' }] : []),
      { ...scene.choices[1], label: 'Seguir por el sendero' }
    ] };
  }
  if (run.scene === '249' && scene.choices?.map(choice => choice.to).join(',') === '269,318,339,235' &&
      /^si tienes un mapa de tekaro\b/iu.test(scene.choices[3].label)) {
    const [forward, left, right, map] = scene.choices;
    return { ...scene, choices: [forward, left, right,
      ...(run.inventory.some(item => tekaroMapPattern.test(item.trim())) ? [{ ...map, label: 'Consultar el Mapa de Tekaro' }] : [])
    ] };
  }
  return scene;
}

export function rhemCheck(scene, run) {
  const targets = scene.choices?.map(choice => choice.to).join(',');
  if (run.scene === '126' && targets === '244,29,150' && /los arqueros abren fuego/iu.test(scene.text.join(' '))) {
    return { kind: 'rhem-check', buttons: [{ bonus: 0, label: 'Cargar bajo la lluvia de flechas' }],
      check: { thresholds: [4, 7], outcomes: ['Tu caballo cae en el puente', 'La descarga te alcanza', 'Caes al río Quarl'] } };
  }
  if (run.scene === '163' && targets === '197,229' &&
      /invisibilidad, suma 4/iu.test(scene.text.join(' '))) {
    const bonus = knows(run, /^invisibilidad$/iu) ? 4 : 0;
    return { kind: 'rhem-check', buttons: [{ bonus, label: bonus ? 'Remar con Invisibilidad · +4' : 'Remar bajo las flechas' }],
      check: { threshold: 4, outcomes: ['Una flecha te hiere', 'Llegas a la orilla ileso'] } };
  }
  return null;
}

export function rhemColdInjury(scene, run) {
  return ['171', '306'].includes(run.scene) &&
    /a menos que poseas la disciplina del magnakai de concentraci[oó]n, pierdes 1 punto de resistencia/iu.test(scene?.text.join(' ')) &&
    !knows(run, /^concentraci[oó]n$/iu) ? 1 : 0;
}
