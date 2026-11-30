export function varettaRiddle(book, run) {
  if (book.id !== 'ls-6' || book.mode !== 'manual' || run.scene !== '245') return null;
  const scene = book.scenes[run.scene];
  if (scene?.choices?.map(choice => choice.to).join(',') !== '50,113,223,62' ||
      !scene.text.some(text => /coronas de oro vas a apostar/iu.test(text))) return null;
  const maximum = Math.min(50, run.gold);
  const { turn, amount } = run.varettaWager ?? {};
  return { maximum, amount: turn === run.turn && Number.isSafeInteger(amount) && amount > 0 && amount <= maximum ? amount : null };
}

export function varettaRiddleChoices(scene, wager, gold) {
  if (!wager.maximum) return { ...scene, choices: [{ to: '253', label: 'Ir al mostrador sin apostar' }] };
  if (!wager.amount) return { ...scene, choices: [] };
  const labels = [
    'Los dos dicen la verdad',
    'El primero dice la verdad y el segundo miente',
    'El primero miente y el segundo dice la verdad',
    'Los dos mienten'
  ];
  return { ...scene, wagerAmount: wager.amount, choices: scene.choices.map((choice, index) => ({
    ...choice, label: labels[index], gold: choice.to === '62' ? Math.min(wager.amount, Math.max(0, 50 - gold)) : -wager.amount
  })) };
}
