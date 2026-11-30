import { bowReady, isBow } from './magnakai-inventory.js';
import { tekaroCryptKey, tekaroCryptKeyPattern } from './varetta-observatory.js';

const tombOpened = 'tekaro:293:tumba';

export function tekaroCryptChoices(scene, run) {
  const destinations = scene.choices?.map(choice => choice.to).join(',');
  if (run.scene === '334' && destinations === '209,344' && /si tienes un arco/iu.test(scene.choices[0].label)) {
    const [shoot, melee] = scene.choices;
    const bows = bowReady(run, isBow) ? [...new Set(run.inventory.filter(isBow))] : [];
    return { ...scene, choices: [
      ...bows.map(bow => ({ ...shoot, label: 'Disparar con el ' + bow, spendArrow: true, drop: [bow] })),
      { ...melee, label: 'Prepararte para el combate cuerpo a cuerpo' }
    ] };
  }
  if (run.scene === '310' && destinations === '323,293' && /apoderarte de la piedra de la ciencia/iu.test(scene.choices[1].label)) {
    return { ...scene, choices: [
      { ...scene.choices[0], label: 'Atacar antes de que el dakomyd se recomponga' },
      { ...scene.choices[1], label: 'Abrir la tumba y tomar la Piedra de la Ciencia' }
    ] };
  }
  return scene;
}

export function openTekaroTomb(run) {
  if (run.collectedFinds?.includes(tombOpened)) return run;
  const exact = run.inventory.findIndex(item => item.trim().localeCompare(tekaroCryptKey, 'es', { sensitivity: 'base' }) === 0);
  const key = exact >= 0 ? exact : run.inventory.findIndex(item => tekaroCryptKeyPattern.test(item.trim()));
  if (key < 0) return run;
  return { ...run, inventory: run.inventory.filter((_, index) => index !== key),
    collectedFinds: [...(run.collectedFinds ?? []), tombOpened] };
}
