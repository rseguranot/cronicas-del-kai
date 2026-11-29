export function portholesOffer(book, run) {
  if (book.id !== 'ls-2' || book.mode !== 'manual' || run.scene !== '308' ||
      !book.scenes['308']?.text.some(text => /reglas del portholes/iu.test(text))) return null;
  return { last: run.portholes?.turn === run.turn ? run.portholes : null, canPlay: run.gold >= 3 };
}

export function playPortholes(book, run, random = Math.random) {
  const offer = portholesOffer(book, run);
  if (!offer?.canPlay || !run.endurance) return run;
  const rolls = Array.from({ length: 3 }, () => [Math.floor(random() * 10), Math.floor(random() * 10)]);
  const totals = rolls.map(([left, right]) => left + right);
  const instant = totals.indexOf(0);
  const [first, second, player] = totals;
  const strongestOpponent = Math.max(first, second);
  const result = instant >= 0 ? (instant === 2 ? 'won' : 'lost') :
    player > strongestOpponent ? 'won' : player < strongestOpponent ? 'lost' : 'tie';
  const delta = result === 'won' ? Math.max(0, Math.min(6, 50 - run.gold)) : result === 'lost' ? -3 : 0;
  const round = Math.min(Number.MAX_SAFE_INTEGER, (offer.last?.round ?? 0) + 1);
  return { ...run, gold: run.gold + delta, portholes: { turn: run.turn, round, rolls, result, instant, delta } };
}

export function validPortholes(state, turn) {
  return state == null || (Number.isSafeInteger(state.turn) && state.turn >= 0 && state.turn <= turn &&
    Number.isSafeInteger(state.round) && state.round > 0 &&
    Array.isArray(state.rolls) && state.rolls.length === 3 &&
    state.rolls.every(pair => Array.isArray(pair) && pair.length === 2 && pair.every(die => Number.isInteger(die) && die >= 0 && die <= 9)) &&
    [-1, 0, 1, 2].includes(state.instant) && ['won', 'lost', 'tie'].includes(state.result) &&
    Number.isInteger(state.delta) && state.delta >= -3 && state.delta <= 6);
}
