import { bowMasteryBonus, bowReady, isBow } from './magnakai-inventory.js';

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

export function taunorShotBonus(run) {
  const duadon = run.inventory.some(item => /^arco de (?:plata de duadon|roble y plata)$/iu.test(item.trim()));
  return bowMasteryBonus(run) + (duadon ? 3 : 0);
}

export function taunorApproach(scene, run) {
  const targets = scene.choices?.map(choice => choice.to).join(',');
  if (['162', '278'].includes(run.scene) && targets === '198,343') {
    return { ...scene, choices: bowReady(run, isBow) ? [{ ...scene.choices[0], label: 'Preparar el arco' }] :
      [{ ...scene.choices[1], label: 'Defenderte cuerpo a cuerpo' }] };
  }
  const pursuit = ['74', '196', '330'].includes(run.scene) && targets === '20,203,227' ||
    run.scene === '227' && targets === '20,203';
  if (pursuit && /si tienes un arco/iu.test(scene.choices[0].label)) {
    const [ranged, ...other] = scene.choices;
    return { ...scene, choices: bowReady(run, isBow) ?
      [{ ...ranged, label: 'Disparar una flecha desde el escondite', spendArrow: true }, ...other] : other };
  }
  if ((run.scene === '198' && targets === '268,243,95' || taunorShot(scene, run.scene)) && !bowReady(run, isBow)) {
    return { ...scene, choices: [{ to: '343', label: 'Defenderte cuerpo a cuerpo' }], skipTableRoll: true };
  }
  return scene;
}
