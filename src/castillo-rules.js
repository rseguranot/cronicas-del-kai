const initialKey = 'Llave mágica';
const carries = (inventory, pattern) => inventory.some(item => pattern.test(item.trim()));

export const castilloEncounters = {
  45: { names: ['Ratas gigantes'], victories: ['283'], escape: '336', escapeAfter: 3,
    lightCircleBonus: 2 },
  325: { names: ['Algas lacustres'], victories: ['158'], endurancePerRound: 2 }
};

export function isCastillo(book) {
  return book.id === 'ls-7' && book.mode === 'manual';
}

export function castilloScene(book, run, scene) {
  if (run.scene === '117' && scene.choices.map(choice => choice.to).join(',') === '234,325') {
    return { ...scene, choices: [scene.choices[0], { ...scene.choices[1], label: 'Tratar de ganar la orilla a nado' }] };
  }
  if (run.scene !== '1' || !scene.text.some(line => /anota la llave m[aá]gica en tu carta/i.test(line))) return scene;
  return { ...scene, text: scene.text.map(line => line.replace(/\s*\(anota la llave m[aá]gica en tu carta de acci[oó]n como un objeto especial, que llevar[aá]s en el bolsillo de la t[uú]nica\)\.?(?=\s|$)/iu, '')) };
}

export function applyCastilloEntry(book, run) {
  if (run.scene !== '1' || !book.scenes['1']?.text.some(line => /anota la llave m[aá]gica en tu carta/i.test(line))) return run;
  return carries(run.inventory, /^llave m[aá]gica$/iu) ? run : { ...run, inventory: [...run.inventory, initialKey] };
}

export function castilloStartingArrows(inventory) {
  return carries(inventory, /^carcaj$/iu) ? [...inventory, '6 Flechas'] : inventory;
}

export function castilloCombatSkill(run, encounter) {
  const handWeapons = run.inventory.filter(item => /^(?:daga|pu[ñn]al|lanza|maza|espada|espad[oó]n|martillo|hacha|estaca|sommerswerd)\b/iu.test(item.trim()));
  const knowsMastery = run.disciplines?.some(name => /^maestr[ií]a en el manejo de armas$/iu.test(name.trim()));
  const mastered = knowsMastery && handWeapons.some(item => run.magnakaiMasteries?.some(weapon =>
    item.localeCompare(weapon, 'es', { sensitivity: 'base' }) === 0 ||
    /^sommerswerd$/iu.test(item.trim()) && /^espada$/iu.test(weapon)));
  const lightCircle = ['Control Animal', 'Medicina'].every(discipline => run.disciplines?.some(name =>
    name.localeCompare(discipline, 'es', { sensitivity: 'base' }) === 0));
  return { mastery: mastered ? 3 : 0, skillBonus: lightCircle ? encounter.lightCircleBonus ?? 0 : 0,
    ...(handWeapons.length ? {} : { unarmed: true, skillPenalty: 4 }) };
}
