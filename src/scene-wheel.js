export function wheelOffer(book, run) {
  if (book.id !== 'ls-2' || book.mode !== 'manual' || run.scene !== '238' ||
      !book.scenes['238']?.text.some(text => /rueda de carro/iu.test(text))) return null;
  const wheel = run.wheel;
  return {
    token: !wheel?.tokenUsed,
    remaining: 40 - (wheel?.earnings ?? 0),
    last: wheel?.last?.turn === run.turn ? wheel.last : null
  };
}

export function spinWheel(book, run, number, stake, useToken, random = Math.random) {
  const offer = wheelOffer(book, run);
  if (!offer || !run.endurance || offer.remaining <= 0 ||
      !Number.isInteger(number) || number < 0 || number > 9 ||
      (useToken ? !offer.token || stake !== 1 : !Number.isSafeInteger(stake) || stake < 1 || stake > run.gold)) return run;
  const value = Math.floor(random() * 10);
  const distance = Math.abs(number - value);
  const multiplier = distance === 0 ? 8 : distance === 1 || distance === 9 ? 5 : 0;
  const won = multiplier ? Math.max(0, Math.min(offer.remaining, 50 - run.gold, stake * multiplier)) : 0;
  const delta = multiplier ? won : useToken ? 0 : -stake;
  return { ...run, gold: run.gold + delta, tableRoll: value, wheel: {
    tokenUsed: Boolean(run.wheel?.tokenUsed || useToken), earnings: (run.wheel?.earnings ?? 0) + won,
    spins: Math.min(Number.MAX_SAFE_INTEGER, (run.wheel?.spins ?? 0) + 1),
    last: { turn: run.turn, number, value, delta, useToken, multiplier }
  } };
}
