import { bowReady, isBow } from './magnakai-inventory.js';

const shots = {
  95: { targets: '155,12', thresholds: [4], outcomes: ['La flecha falla', 'La flecha alcanza la pierna'] },
  243: { targets: '155,292,264', thresholds: [4, 9],
    outcomes: ['La flecha falla', 'La flecha alcanza el hombro', 'La flecha hiere de muerte al yawshath'] },
  268: { targets: '155,236,75', thresholds: [6, 9],
    outcomes: ['La flecha falla', 'La flecha roza el cráneo', 'La flecha hiere de muerte al yawshath'] }
};

export function taunorShot(scene, section) {
  const shot = Object.hasOwn(shots, section) ? shots[section] : null;
  return shot && scene.choices?.map(choice => choice.to).join(',') === shot.targets &&
    /manejo de armas referida al arco.*suma 3/iu.test(scene.text.join(' ')) ? { ...shot, arrow: true, successFrom: 1 } : null;
}

export function taunorApproach(scene, run) {
  const targets = scene.choices?.map(choice => choice.to).join(',');
  if (['162', '278'].includes(run.scene) && targets === '198,343') {
    return { ...scene, choices: bowReady(run, isBow) ? [{ ...scene.choices[0], label: 'Preparar el arco' }] :
      [{ ...scene.choices[1], label: 'Defenderte cuerpo a cuerpo' }] };
  }
  if (run.scene === '39' && targets === '117,143,241' &&
      /disciplina del magnakai de sentido de orientaci[oó]n/iu.test(scene.choices[0].label)) {
    const orient = run.disciplines?.some(name => /^sentido de (?:la )?orientaci[oó]n$/iu.test(name.trim()));
    const [tracks, ...paths] = scene.choices;
    return { ...scene, choices: orient ? [{ ...tracks, label: 'Buscar huellas con Sentido de Orientación' }, ...paths] : paths };
  }
  if (run.scene === '188' && targets === '31,14' && /si tienes un broche de plata/iu.test(scene.choices[0].label)) {
    const hasBrooch = run.inventory.some(item => /^broche de plata$/iu.test(item.trim()));
    return { ...scene, choices: [hasBrooch ?
      { to: '31', label: 'Mirar de cerca a Roark' } :
      { to: '14', label: 'Escuchar a Roark' }] };
  }
  if (run.scene === '326' && targets === '216,46' &&
      /disciplina del magnakai de medicina/iu.test(scene.choices[0].label)) {
    const knowsMedicine = run.disciplines?.some(name => /^medicina$/iu.test(name.trim()));
    return { ...scene, choices: [knowsMedicine ?
      { to: '216', label: 'Atender a Cyrilus con Medicina' } :
      { to: '46', label: 'Quedarte junto a Cyrilus' }] };
  }
  const pursuit = ['74', '196', '330'].includes(run.scene) && targets === '20,203,227' ||
    run.scene === '227' && targets === '20,203';
  if (pursuit && /si tienes un arco/iu.test(scene.choices[0].label)) {
    const [ranged, ...other] = scene.choices;
    return { ...scene, choices: bowReady(run, isBow) ?
      [{ ...ranged, label: run.scene === '227' ? 'Disparar al volver los jinetes' : 'Disparar una flecha desde el escondite',
        spendArrow: true }, ...other] : other };
  }
  if ((run.scene === '198' && targets === '268,243,95' || taunorShot(scene, run.scene)) && !bowReady(run, isBow)) {
    return { ...scene, choices: [{ to: '343', label: 'Defenderte cuerpo a cuerpo' }], skipTableRoll: true };
  }
  return scene;
}
