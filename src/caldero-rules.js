import { addQuiverArrows, arrowsInQuiver, backpackPositions, bowMasteryBonus, bowReady, loseBackpackPositions, selectBackpackPositions, spendArrow, removeSpecialObject, specialObjects } from './magnakai-inventory.js';

const invitation = /anota esta invitaci[oó]n.*objeto especial/iu;
const specialLimit = 12;
const knows = (run, discipline) => run.disciplines?.some(name => discipline.test(name.trim()));
const primate = run => (run.disciplines?.length ?? 0) >= 4;
const principalHunter = run => (run.disciplines?.length ?? 0) >= 6 && knows(run, /^arte de cazar$/iu);
const detectHostility = run => primate(run) && knows(run, /^adivinaci[oó]n$/iu);

export const calderoEncounters = {
  82: { names: ['Serpiente aérea anariana'], victories: ['247'], psychicImmune: true, withoutHuntingPenalty: 2,
    huntingPenaltyLabel: 'Rapidez de la serpiente', receivedMultiplier: 2, poisonLabel: 'Veneno de la serpiente aérea',
    limitDestination: '151', roundLimit: 4, limitText: /combate no se ha concluido tras cuatro asaltos/iu },
  285: { names: ['Batidores Giaks'], victories: ['21'], freeRounds: 2 }
};

export function isCaldero(book) {
  return book.id === 'ls-9' && book.mode === 'manual';
}

export function calderoChadiRecovery(book, section) {
  return isCaldero(book) && section === '88' && Boolean(book.scenes[section]?.text.some(line =>
    /recuperar[aá]s los puntos de resistencia perdidos hasta ahora en tu aventura/iu.test(line)));
}

export function calderoInvitation(book, run) {
  if (!isCaldero(book) || run.scene !== '209' || !book.scenes['209']?.text.some(line => invitation.test(line)) ||
      run.inventory.some(item => /^invitaci[oó]n$/iu.test(item.trim()))) return null;
  const special = specialObjects(run.inventory);
  return special.reduce((count, item) => count + item.count, 0) >= specialLimit ? special : [];
}

export function acceptCalderoInvitation(book, run, index) {
  const options = calderoInvitation(book, run);
  if (!options || (options.length && !options.some(option => option.index === index))) return run;
  const inventory = options.length ? removeSpecialObject(run.inventory, index) : run.inventory;
  const shortened = { ...run, inventory };
  return calderoInvitation(book, shortened)?.length ? shortened : { ...shortened, inventory: [...inventory, 'Invitación'] };
}

export function calderoWagerOptions(run) {
  return {
    special: specialObjects(run.inventory).map(({ item, index, count }) => ({ label: count > 1 ? 'Un Petardo (de ' + count + ')' : item, value: 'special:' + index })),
    backpack: run.backpackLost ? [] : backpackPositions(run.inventory).map(({ label, position }) => ({
      label, value: 'backpack:' + position
    }))
  };
}

export function calderoWager(run, selected) {
  if (run.scene !== '115' || !Array.isArray(selected) || new Set(selected).size !== selected.length) return null;
  const options = calderoWagerOptions(run);
  const special = options.special.find(({ value }) => selected.length === 1 && selected[0] === value);
  if (special) {
    const index = Number(special.value.split(':')[1]);
    const item = run.inventory[index];
    const reduced = removeSpecialObject(run.inventory, index);
    const quiver = /^carcaj$/iu.test(item.trim());
    const remainingArrows = reduced.some(value => /^carcaj$/iu.test(value.trim())) ? arrowsInQuiver(reduced) : 0;
    return { reduced, lost: [/^(?:\d+\s+)?petardos?$/iu.test(item.trim()) ? '1 Petardo' : item],
      arrows: quiver ? arrowsInQuiver(run.inventory) - remainingArrows : null };
  }
  if (selected.length !== 3 || !selected.every(value => options.backpack.some(option => option.value === value))) return null;
  const positions = selected.map(value => Number(value.split(':')[1]));
  return {
    reduced: loseBackpackPositions(run.inventory, positions),
    lost: selectBackpackPositions(run.inventory, positions),
    arrows: null
  };
}

const calderoShots = {
  216: { targets: '9,310', edition: /maestr[ií]a en el manejo de las armas con arco, suma 3/iu,
    bonus: run => bowMasteryBonus(run) + Number(Boolean(knows(run, /^arte de cazar$/iu))), threshold: 8,
    label: 'Disparar a la serpiente aérea', outcomes: ['La flecha pasa bajo la serpiente', 'La flecha detiene a la serpiente'] },
  229: { targets: '330,107', edition: /adivinaci[oó]n, suma 3/iu,
    bonus: run => knows(run, /^adivinaci[oó]n$/iu) ? 3 : 0, threshold: 6,
    label: 'Disparar hacia la callejuela', outcomes: ['La flecha choca contra el muro', 'La flecha alcanza al Giak'] }
};

export function calderoShot(book, run) {
  if (!isCaldero(book) || !Object.hasOwn(calderoShots, run.scene)) return null;
  const check = calderoShots[run.scene];
  const source = book.scenes[run.scene];
  if (source?.choices.map(({ to }) => to).join(',') !== check.targets ||
      !source.text.some(line => check.edition.test(line))) return null;
  const bonus = check.bonus(run);
  return { kind: 'caldero-shot', buttons: [{ bonus, label: check.label + (bonus ? ' · +' + bonus : '') }], check };
}

export function calderoScene(run, scene) {
  const destinations = scene.choices.map(choice => choice.to).join(',');
  if (run.scene === '187' && destinations === '140,74') {
    return { ...scene, choices: principalHunter(run) ? [{ to: '140', label: 'Examinar el horizonte con Arte de Cazar' }] :
      [{ to: '74', label: 'Pedir a Banedon que examine el horizonte' }] };
  }
  if (run.scene === '156' && destinations === '69,240') {
    return { ...scene, choices: principalHunter(run) ? [{ to: '69', label: 'Examinar la nube de polvo' }] :
      [{ to: '240', label: 'Esperar a los jinetes' }] };
  }
  if (run.scene === '40' && destinations === '199,103,111' || run.scene === '111' && destinations === '262,45,63') {
    const [warning, ...others] = scene.choices;
    return { ...scene, choices: detectHostility(run) ? [{ ...warning, label: 'Examinar el peligro con Adivinación' }, ...others] : others };
  }
  if (run.scene === '222' && destinations === '15,296') {
    return { ...scene, choices: [
      ...(knows(run, /^control animal$/iu) ? [{ to: '15', label: 'Calmar al caballo con Control Animal' }] : []),
      { to: '296', label: 'Seguir sin usar Control Animal' }
    ] };
  }
  if ((run.scene === '120' && destinations === '12,285,63') || (run.scene === '12' && destinations === '229,57') ||
      (run.scene === '15' && destinations === '216,325,348')) {
    const [shot, ...others] = scene.choices;
    return { ...scene, choices: [...(bowReady(run) ? [{ ...shot, label: 'Preparar una flecha' }] : []), ...others] };
  }
  if (run.scene === '145' && destinations === '34,132') {
    return { ...scene, choices: run.gold >= 3 ? [{ to: '34', label: 'Pagar la habitación · 3 coronas' }] :
      [{ to: '132', label: 'Explicar que no te alcanza el dinero' }] };
  }
  if (run.scene === '163' && scene.choices.map(choice => choice.to).join(',') === '28,235' &&
      scene.text.some(line => /resta de tu carta de acci[oó]n las coronas/iu.test(line))) {
    return { ...scene, text: ['Decide cuántas coronas quieres entregar a los aldeanos.'], donation: { threshold: 3 } };
  }
  if (run.scene === '339' && destinations === '115,268,88') {
    const wager = calderoWagerOptions(run);
    return wager.special.length || wager.backpack.length >= 3 ? scene :
      { ...scene, choices: scene.choices.filter(choice => choice.to !== '115') };
  }
  if (run.scene === '331' && run.gold === 0 && scene.choices.some(choice => choice.to === '163')) {
    return { ...scene, choices: scene.choices.filter(choice => choice.to !== '163') };
  }
  if (run.scene === '209') return { ...scene, text: scene.text.filter(line => !invitation.test(line)) };
  if (run.scene === '235') {
    return { ...scene, text: scene.text.map(line => line.replace(/\s*B[oó]rralos de tu carta de acci[oó]n antes de proseguir viaje a Tahou\./iu, '')) };
  }
  return scene;
}

export function applyCalderoEntry(book, run) {
  if (run.khmarWager && ['50', '302'].includes(run.scene) && run.last?.from === '204') {
    const { khmarWager: wager, ...resolved } = run;
    if (run.scene === '302') return resolved;
    const unchanged = run.inventory.length === wager.reduced.length &&
      run.inventory.every((item, index) => item === wager.reduced[index]);
    if (unchanged) return { ...resolved, inventory: wager.previous };
    if (wager.arrows == null) return { ...resolved, inventory: [...run.inventory, ...wager.lost] };
    const hasQuiver = run.inventory.some(item => /^carcaj$/iu.test(item.trim()));
    const inventory = addQuiverArrows([...run.inventory, ...wager.lost, ...(hasQuiver ? [] : ['0 Flechas'])], wager.arrows);
    return { ...resolved, inventory };
  }
  if (run.scene === '34' && run.last?.from === '145') return { ...run, gold: Math.max(0, run.gold - 3) };
  if (run.scene === '111' && book.scenes[run.scene]?.text.some(line => /pierdes 3 puntos de resistencia/iu.test(line))) {
    return { ...run, endurance: Math.max(0, run.endurance - 3) };
  }
  if (run.scene === '12' && run.last?.from === '120' || run.scene === '229' && run.last?.from === '12' ||
      run.scene === '216' && run.last?.from === '15') return spendArrow(run);
  if (run.initialEndurance != null && calderoChadiRecovery(book, run.scene)) {
    return { ...run, endurance: run.initialEndurance, combatLoss: 0 };
  }
  if (run.scene === '209' && calderoInvitation(book, run)?.length === 0) return acceptCalderoInvitation(book, run);
  if (run.scene === '235' && book.scenes['235']?.text.some(line => /art[ií]culos que figuraban en tercer y cuarto lugar/iu.test(line))) {
    return { ...run, inventory: loseBackpackPositions(run.inventory, [3, 4]) };
  }
  return run;
}
