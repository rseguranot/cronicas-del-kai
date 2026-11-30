import { hasMagnakaiCircle } from './character-setup.js';
import { kazonaraTicket } from './magnakai-inventory.js';

const passages = [
  { destination: 'Luyen', price: 10 },
  { destination: 'Rhem', price: 15 },
  { destination: 'Eula', price: 20 }
];

export function sorenVoyage(scene, run) {
  const destinations = scene.choices?.map(choice => choice.to).join(',');
  if (run.scene === '102' && destinations === '10,68' && run.gold < passages[0].price &&
      scene.text.some(line => /a luyen:\s*10 coronas/iu.test(line))) {
    return { ...scene, choices: [{ ...scene.choices[1], label: 'Buscar otra forma de viajar' }] };
  }
  if (run.scene === '10' && destinations === '82' && scene.text.some(line => /pagas al hombre y descuentas esas coronas/iu.test(line))) {
    if (run.kazonaraPaidPassage || run.inventory.some(item => kazonaraTicket.test(item.trim()))) return scene;
    const choices = passages.filter(({ price }) => run.gold >= price).map(({ destination, price }) => ({
      ...scene.choices[0], label: `Comprar billete para ${destination} · ${price} coronas`,
      gold: -price, take: [`Billete del Kazonara para ${destination}`]
    }));
    return { ...scene, choices: choices.length ? choices : [{ to: '68', label: 'Buscar otra forma de viajar' }] };
  }
  if (run.scene === '341' && destinations === '131,44' && /c[ií]rculo de la ciencia de solaris/iu.test(scene.choices[0].label)) {
    return { ...scene, choices: hasMagnakaiCircle(run.disciplines, 'solaris') ?
      [{ ...scene.choices[0], label: 'Vigilar la niebla con el Círculo de Solaris' }] :
      [{ ...scene.choices[1], label: 'Seguir en cubierta' }] };
  }
  if (run.scene === '124' && destinations === '59,290' && /compraste un billete para el kazonara en soren/iu.test(scene.choices[0].label)) {
    return { ...scene, choices: run.kazonaraPaidPassage || run.inventory.some(item => kazonaraTicket.test(item.trim())) ?
      [{ ...scene.choices[0], label: 'Desembarcar con tu pasaje pagado' }] :
      [{ ...scene.choices[1], label: 'Desembarcar con el capitán' }] };
  }
  return scene;
}
