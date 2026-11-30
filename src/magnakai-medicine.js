export function magnakaiEnduranceAfterPassage(book, run) {
  const { endurance, initialEndurance } = run;
  if (book.mode !== 'manual' || !/^ls-[6-9]$/u.test(book.id) || !/^[1-9]\d*$/u.test(run.scene) ||
      endurance <= 0 || initialEndurance == null || endurance >= initialEndurance ||
      !run.disciplines?.some(discipline => /^medicina$/iu.test(discipline.trim()))) return endurance;

  const manualFight = run.combat?.scene === run.scene && (run.combat.turn == null || run.combat.turn === run.turn);
  const automaticFight = run.bookCombat?.scene === run.scene && run.bookCombat.turn === run.turn && run.bookCombat.round > 0;
  return manualFight || automaticFight ? endurance : endurance + 1;
}
