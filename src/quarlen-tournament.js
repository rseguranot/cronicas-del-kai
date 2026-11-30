import { bowMasteryBonus, isBow } from './magnakai-inventory.js';

const tournamentBows = {
  60: { bow: 'Arco de caza durenés', penalty: 0, edition: /armeros de durenor/iu },
  214: { bow: 'Arco de hueso de Kalte', penalty: 4, edition: /restar 4 puntos de tu destreza/iu },
  298: { bow: 'Jakan', penalty: 2, edition: /restar 2 puntos de tu destreza/iu }
};

const knowsHunting = run => run.disciplines?.some(name => /^arte de cazar$/iu.test(name.trim()));

export const validTournamentLoan = loan => typeof loan === 'string' && Object.hasOwn(tournamentBows, loan);

export function tournamentLoan(run) {
  return validTournamentLoan(run.quarlenLoan) ? tournamentBows[run.quarlenLoan] : null;
}

export function legacyTournamentBows(run) {
  return knowsHunting(run) ? [tournamentBows[60]] : Object.values(tournamentBows);
}

export function tournamentEntry(scene, run) {
  if (validTournamentLoan(run.scene) && scene?.text.some(text => tournamentBows[run.scene].edition.test(text))) {
    return { ...run, quarlenLoan: run.scene };
  }
  if (run.scene === '340' && !run.quarlenLoan && !run.inventory.some(isBow) &&
      validTournamentLoan(run.last?.from) && tournamentQualifier(scene, run)) {
    return { ...run, quarlenLoan: run.last.from };
  }
  if (!run.quarlenLoan || ['340', '26'].includes(run.scene)) return run;
  const { quarlenLoan, ...rest } = run;
  return rest;
}

export function tournamentChoices(scene, run) {
  const targets = scene.choices?.map(choice => choice.to).join(',');
  if (run.scene === '141' && targets === '340,18' && /tienes un arco/iu.test(scene.choices[0].label)) {
    const hasBow = run.inventory.some(isBow);
    const choice = scene.choices[hasBow ? 0 : 1];
    return { ...scene, choices: [{ ...choice, label: hasBow ? 'Participar con tu arco' : 'Examinar los arcos del torneo' }] };
  }
  if (run.scene === '18' && targets === '205,298,214,60' && /arte de cazar/iu.test(scene.choices[0].label)) {
    const [inspect, jakan, bone, durenor] = scene.choices;
    return { ...scene, choices: knowsHunting(run) ? [{ ...inspect, label: 'Examinar los arcos con Arte de Cazar' }] : [
      { ...jakan, label: 'Elegir el Jakan' },
      { ...bone, label: 'Elegir el Arco de hueso de Kalte' },
      { ...durenor, label: 'Elegir el Arco de caza durenés' }
    ] };
  }
  if (run.scene === '298' && targets === '335,340' && /puede romperse/iu.test(scene.text.join(' '))) {
    return { ...scene, choices: [scene.choices[1]] };
  }
  return scene;
}

export function tournamentQualifier(scene, run) {
  if (run.scene !== '340' || scene.choices?.map(choice => choice.to).join(',') !== '103,26' ||
      !scene.text.some(text => /elige al azar tres n[uú]meros.*a[ñn]ade 3 al resultado/iu.test(text))) return null;
  const bonus = bowMasteryBonus(run);
  return { kind: 'quarlen-qualifier', buttons: [{ bonus, label: bonus ? 'Disparar tres flechas · Maestría +3' : 'Disparar tres flechas' }] };
}
