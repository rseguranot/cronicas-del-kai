import { specialObjects } from './magnakai-inventory.js';

const prizeBow = /^arco (?:de plata de duadon|de roble y plata)$/iu;

export function quarlenHorseChoices(scene, run) {
  const targets = scene.choices?.map(choice => choice.to).join(',');
  if (run.scene === '248' && targets === '201,322' && /disciplina del magnakai de invisibilidad/iu.test(scene.choices[1].label)) {
    const [fight, bluff] = scene.choices;
    const invisibility = run.disciplines?.some(name => /^invisibilidad$/iu.test(name.trim()));
    return { ...scene, choices: [
      { ...fight, label: 'Responder al ataque del sargento' },
      ...(invisibility ? [{ ...bluff, label: 'Imitar el acento de Quarlen con Invisibilidad' }] : [])
    ] };
  }
  if (run.scene === '322' && targets === '332,72' && /peaje especial.*10 coronas de oro/iu.test(scene.text.join(' '))) {
    const [pay, leave] = scene.choices;
    return { ...scene, choices: [
      ...(run.gold >= 10 ? [{ ...pay, label: 'Pagar el peaje · 10 coronas', gold: -10 }] : []),
      { ...leave, label: 'Saltar los carros sin pagar' }
    ] };
  }
  const prize = run.inventory.find(item => prizeBow.test(item.trim()));
  if (run.scene === '325' && targets === '45,132' &&
      /si has ganado el torneo de tiro con arco/iu.test(scene.choices[0].label)) {
    return { ...scene, choices: run.quarlenWonTournament || prize ?
      [{ to: '45', label: 'Hablar con Altan como ganador del torneo' }] :
      [{ to: '132', label: 'Explicar lo ocurrido al árbitro' }] };
  }
  if (run.scene === '45' && targets === '212,148' && /premio reci[eé]n ganado/iu.test(scene.choices[0].label)) {
    return { ...scene, choices: [
      ...(prize ? [{ to: '212', label: 'Cambiar el Arco de Plata por el caballo', drop: [prize] }] : []),
      { to: '148', label: 'Preguntar por otro trato' }
    ] };
  }
  if (['132', '148'].includes(run.scene) && targets === '212,176' && /veinte coronas de oro|20 coronas de oro/iu.test(scene.text.join(' '))) {
    const objects = specialObjects(run.inventory);
    const pairs = new Map();
    for (const [position, first] of objects.entries()) {
      const partners = objects.slice(first.count >= 2 ? position : position + 1);
      for (const second of partners) {
        const names = [first, second].map(({ item, count }) => count > 1 ? '1 Petardo' : item).sort();
        const label = 'Ofrecer ' + names.join(' y ');
        if (!pairs.has(label)) pairs.set(label, { to: '212', label, horseSpecialPayment: [first.index, second.index] });
      }
    }
    return { ...scene, choices: [
      ...(run.gold >= 20 ? [{ to: '212', label: 'Comprar el caballo · 20 coronas', gold: -20 }] : []),
      ...pairs.values(),
      { to: '176', label: 'Buscar otro caballo' }
    ] };
  }
  return scene;
}

export function quarlenHorseCheck(scene, run) {
  if (run.scene !== '271' || scene.choices?.map(choice => choice.to).join(',') !== '52,81' ||
      !/control animal o arte de cazar,\s*suma 3/iu.test(scene.text.join(' '))) return null;
  const bonus = run.disciplines?.some(name => /^(?:control animal|arte de cazar)$/iu.test(name.trim())) ? 3 : 0;
  return { kind: 'quarlen-horse-check',
    buttons: [{ bonus, label: bonus ? 'Huir a caballo con tu disciplina · +3' : 'Huir a caballo' }],
    check: { threshold: 6, outcomes: ['Bajas hacia el pueblo', 'Dejas atrás el campo de tiro'] } };
}
