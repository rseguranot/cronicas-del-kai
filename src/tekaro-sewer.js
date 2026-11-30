import { meleeWeapons } from './castillo-rules.js';

export const tekaroCorrodedWeapon = /tacha en tu carta de acci[oó]n el arma que has perdido/iu;

export function tekaroSewerChoices(scene, run) {
  const destinations = scene.choices?.map(choice => choice.to).join(',');
  if (run.scene === '318' && destinations === '32,349,4' && /control animal/iu.test(scene.choices[0].label)) {
    const [sense, enter, part] = scene.choices;
    const knowsAnimals = run.disciplines?.some(name => /^control animal$/iu.test(name.trim()));
    if (knowsAnimals) return { ...scene, choices: [{ ...sense, label: 'Examinar la cortina con Control Animal' }] };
    return { ...scene, choices: [
      { ...enter, label: 'Atravesar la cortina' },
      ...(meleeWeapons(run, {}).length ? [{ ...part, label: 'Apartar las cuerdas con un arma' }] : [])
    ] };
  }
  if (run.scene === '32' && destinations === '4,64' && /apartar las cuerdas con tu arma/iu.test(scene.choices[0].label)) {
    return { ...scene, choices: meleeWeapons(run, {}).length ? scene.choices : [scene.choices[1]] };
  }
  if (run.scene === '339' && destinations === '80,90' && /esfera de fuego de kalte o una antorcha y yesca/iu.test(scene.choices[0].label)) {
    const carries = pattern => run.inventory.some(item => pattern.test(item.trim()));
    const hasOrb = carries(/^esfera de fuego(?: de kalte)?$/iu);
    const hasTorch = carries(/^antorcha$/iu) && carries(/^yesca(?: y pedernal)?$/iu);
    return { ...scene, choices: [hasOrb || hasTorch ?
      { ...scene.choices[0], label: hasOrb ? 'Iluminar con la Esfera de Fuego' : 'Encender la antorcha' } :
      { ...scene.choices[1], label: 'Seguir a oscuras' }] };
  }
  if (run.scene === '259' && destinations === '186,156' && /concentraci[oó]n.*acometida ps[ií]quica/iu.test(scene.choices[0].label)) {
    const canLoosenHinges = run.disciplines?.some(name => /^(?:concentraci[oó]n|acometida ps[ií]quica)$/iu.test(name.trim()));
    return { ...scene, choices: [canLoosenHinges ? { ...scene.choices[0], label: 'Aflojar los goznes con tu disciplina' } :
      { ...scene.choices[1], label: 'Forzar la puerta' }] };
  }
  return scene;
}
