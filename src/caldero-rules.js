import { loseBackpackPositions, removeSpecialObject, specialObjects } from './magnakai-inventory.js';

const invitation = /anota esta invitaci[oó]n.*objeto especial/iu;
const specialLimit = 12;

export function isCaldero(book) {
  return book.id === 'ls-9' && book.mode === 'manual';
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

export function calderoScene(run, scene) {
  if (run.scene === '163' && scene.choices.map(choice => choice.to).join(',') === '28,235' &&
      scene.text.some(line => /resta de tu carta de acci[oó]n las coronas/iu.test(line))) {
    return { ...scene, text: ['Decide cuántas coronas quieres entregar a los aldeanos.'], donation: { threshold: 3 } };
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
  if (run.scene === '209' && calderoInvitation(book, run)?.length === 0) return acceptCalderoInvitation(book, run);
  if (run.scene === '235' && book.scenes['235']?.text.some(line => /art[ií]culos que figuraban en tercer y cuarto lugar/iu.test(line))) {
    return { ...run, inventory: loseBackpackPositions(run.inventory, [3, 4]) };
  }
  return run;
}
