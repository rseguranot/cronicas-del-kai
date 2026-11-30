import { backpackPositions, isWeapon, specialObjects } from './magnakai-inventory.js';

const rooms = [
  { label: 'Dormir en el dormitorio común', cost: 2 },
  { label: 'Dormir en una habitación individual', cost: 3 },
  { label: 'Dormir en una habitación con baño', cost: 5 }
];

export function varettaLodging(scene, run) {
  const destinations = scene.choices?.map(choice => choice.to).join(',');
  if (run.scene === '211' && destinations === '17,104' && /si tienes un mapa de varetta/iu.test(scene.choices[0].label)) {
    const hasMap = run.inventory.some(item => /^mapa de varetta$/iu.test(item.trim()));
    return { ...scene, choices: [hasMap ?
      { to: '17', label: 'Ir al mostrador con el Mapa de Varetta' } :
      { to: '104', label: 'Preguntar por la calle del Latón' }] };
  }
  if (run.scene === '17' && destinations === '144,202,251' &&
      /dormitorio com[uú]n:\s*2 coronas de oro/iu.test(scene.text.join(' '))) {
    if (run.gold >= 2) {
      const choices = scene.choices.flatMap((choice, index) => {
        const { label, cost } = rooms[index];
        return cost <= run.gold ? [{ ...choice, label: `${label} · ${cost} coronas`, gold: -cost }] : [];
      });
      return { ...scene, choices };
    }
    const common = scene.choices[0].to;
    const special = new Set(specialObjects(run.inventory).map(item => item.index));
    const weapons = run.inventory.flatMap((item, index) => isWeapon(item) && !special.has(index) ?
      [{ to: common, label: 'Entregar ' + item + ' por una noche', handOverWeapon: index }] : []);
    const bag = run.backpackLost ? [] : backpackPositions(run.inventory).map(({ position, label }) =>
      ({ to: common, label: 'Entregar ' + label + ' por una noche', handOverBackpackPosition: position }));
    const choices = [...weapons, ...bag];
    return { ...scene, choices, unavailableReason: choices.length ? null :
      'Hace falta pagar dos coronas o entregar un arma o un objeto de mochila.' };
  }
  if (run.scene === '144' && destinations === '300' &&
      /te falta un objeto de la mochila/iu.test(scene.text.join(' '))) {
    const choices = run.backpackLost ? [] : backpackPositions(run.inventory).map(({ position, label }) =>
      ({ ...scene.choices[0], label: 'Tachar ' + label + ' y salir', handOverBackpackPosition: position }));
    return choices.length ? { ...scene, choices } : scene;
  }
  return scene;
}
