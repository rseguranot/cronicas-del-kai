export function varettaJoust(scene, run) {
  if (run.scene !== '284' || scene.choices?.map(choice => choice.to).join(',') !== '336,347,76' ||
      !scene.text.some(line => /la apuesta m[aá]xima es de 10 coronas/iu.test(line))) return null;
  const round = run.varettaJoust?.turn === run.turn ? run.varettaJoust.round : 0;
  const destination = !run.gold ? '76' : round >= 3 ? '347' : '336';
  const label = { 76: 'Buscar cómo pagar el alojamiento', 347: 'Apartarte cuando termina la prueba', 336: 'Retirarte de la apuesta' }[destination];
  return { round, maximum: destination === '336' ? Math.min(10, run.gold) : 0, choice: { to: destination, label } };
}

export function rollVarettaJoust(run, amount, random, round) {
  const first = Math.floor(random() * 10);
  const second = Math.floor(random() * 10);
  const comparison = first - (second + 3);
  const delta = comparison > 0 ? Math.min(2 * amount, Math.max(0, 50 - run.gold)) : comparison < 0 ? -amount : 0;
  const label = comparison > 0 ? 'Ganas la apuesta' : comparison < 0 ? 'Pierdes la apuesta' : 'Empate · conservas tu apuesta';
  return { run: { ...run, gold: run.gold + delta, tableRoll: null, varettaJoust: { turn: run.turn, round: round + 1 },
    last: { from: run.scene, label, roll: first, automatic: true, success: comparison === 0 ? null : comparison > 0,
      comparedRolls: { raw: first, second: second + 3, bonus: 0 } } },
    dice: { value: first, values: [first, second], sides: 10 } };
}
