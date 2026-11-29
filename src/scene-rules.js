const cabin = /descubres una musgosa cabaña\b/iu;
const cabinDirection = /Mientras comes, observas que el camino comienza a torcer hacia el este\.\s*4?$/iu;
const cabinNote = /^\[4\] La formulaci[oó]n del texto de esta secci[oó]n/iu;
const specialItem = /^(?:mapa de sommerlund|casco|cota de malla|colgante de la estrella de cristal|20 gemas(?: de la cripta)?)$/iu;

const isFirstVolume = book => book.id === 'ls-1' && book.mode === 'manual';
const sectionContains = (book, id, pattern) => Boolean(book.scenes[id]?.text.some(text => pattern.test(text)));

const trials = {
  158: {
    matches: [/entre el 0 y el 5, el rayo no te da/iu, /entre el 6 y el 9, el rayo te alcanza/iu],
    label: 'Intentar esquivar el rayo', threshold: 6, damage: 4,
    outcomes: [
      { id: 'esquiva', text: 'El rayo pasa de largo y se estrella contra la pared.', dodged: true },
      { id: 'impacto', text: 'El rayo te alcanza en la espalda. Pierdes 4 puntos de resistencia.', dodged: false }
    ]
  },
  188: {
    matches: [/entre el 0 y el 6, el kraan te arrebata la mochila/iu, /entre el 7 y el 9, conservas intacta la mochila/iu],
    label: 'Resolver la embestida', threshold: 7, damage: 3,
    outcomes: [
      { id: 'mochila', text: 'La criatura se lleva tu mochila. Pierdes todo tu equipo.', lostEquipment: true },
      { id: 'herida', text: 'Conservas la mochila. La embestida te hiere en los brazos y pierdes 3 puntos de resistencia.' }
    ]
  }
};

export function sceneTrial(book, id) {
  if (!isFirstVolume(book) || !Object.hasOwn(trials, id)) return null;
  const rule = trials[id];
  return rule.matches.every(pattern => sectionContains(book, id, pattern)) ? rule : null;
}

export function trialValue(run) {
  if (run.scene === '158' && run.lightning?.turn === run.turn) return run.lightning.value;
  return run.tableRoll ?? null;
}

export function trialOutcome(rule, run) {
  const value = trialValue(run);
  return rule && value != null ? rule.outcomes[Number(value >= rule.threshold)] : null;
}

export function resolveSceneTrial(rule, run, random = Math.random) {
  if (!rule || trialOutcome(rule, run) || run.endurance === 0) return run;
  const value = Math.floor(random() * 10);
  const next = { ...run, tableRoll: value, endurance: Math.max(0, run.endurance - (value < rule.threshold ? 0 : rule.damage)) };
  return trialOutcome(rule, next).lostEquipment ? withoutEquipment(next) : next;
}

export function sceneForRun(book, run) {
  const scene = book.scenes[run.scene];
  if (isFirstVolume(book) && run.scene === '181' && scene.text.some(text => /has perdido las armas y el equipo/iu.test(text))) {
    return { ...scene, text: scene.text.filter(text => !/^\[5\]/u.test(text)).map(text =>
      text.replace(/\s*Has perdido las armas y el equipo,?\s*5?\s*pero no la vida\./iu,
        run.last?.from === '205' ? ' Has perdido las armas y el equipo, pero sigues con vida.' : '')) };
  }
  const trial = sceneTrial(book, run.scene);
  if (trial) {
    const outcome = trialOutcome(trial, run);
    const intro = scene.text.slice(0, 1).map(text => !outcome && run.endurance === 0
      ? text.replace(/(pierdes 6 puntos de resistencia\.).*$/iu, '$1') : text);
    if (!outcome) return { ...scene, text: intro, choices: [] };
    const escape = run.scene === '158' && run.endurance > 0 ? scene.text.filter(text => /^si sobrevives,/iu.test(text)) : [];
    return { ...scene, text: [...intro, outcome.text, ...escape], choices: run.endurance > 0 ? scene.choices : [] };
  }
  if (!isFirstVolume(book) || run.scene !== '147' ||
      scene?.choices?.[0]?.to !== '42' || scene.choices[1]?.to !== '28' ||
      !scene.text.some(text => cabin.test(text) && cabinDirection.test(text))) return scene;
  const returning = run.last?.from === '42';
  return {
    ...scene,
    text: scene.text.filter(text => !cabinNote.test(text)).map(text => cabin.test(text)
      ? text.replace(cabinDirection,
        `El camino se curva hacia el ${returning ? 'norte' : 'este'}.`) : text),
    choices: [
      { to: returning ? '28' : '42', label: 'Seguir el sendero' },
      { to: returning ? '42' : '28', label: 'Volver por donde vine' }
    ]
  };
}

const injuries = {
  144: { loss: 2, text: /caballo desbocado.*pierdes 2 puntos de resistencia/iu },
  146: { loss: 3, text: /derriba del caballo una flecha.*pierdes 3 puntos de resistencia/iu },
  158: { loss: 6, text: /rayo relampagueante.*pierdes 6 puntos de resistencia/iu },
  166: { loss: 4, text: /después de ella pierdes 4 puntos de resistencia/iu }
};

export function sceneInjury(book, id) {
  if (!isFirstVolume(book) || !Object.hasOwn(injuries, id)) return 0;
  const { loss, text } = injuries[id];
  return sectionContains(book, id, text) ? loss : 0;
}

const gearLoss = {
  162: /te han quitado la mochila y las armas/iu,
  174: /perder la mochila y las armas/iu,
  258: /has perdido la mochila y las armas/iu,
  294: /has perdido el arma \(o las armas\) y la mochila/iu
};

function withoutEquipment(run) {
  return { ...run, backpackLost: true, inventory: [], gold: 0 };
}

export function applySceneEntry(book, run) {
  if (!isFirstVolume(book)) return run;
  const { scene } = run;
  const loss = sceneInjury(book, scene);
  const next = loss ? { ...run, endurance: Math.max(0, run.endurance - loss) } : run;
  if (scene === '205' && sectionContains(book, scene, /su jefe recoge el equipo que t[uú] has echado a un lado/iu)) {
    return withoutEquipment(next);
  }
  if (Object.hasOwn(gearLoss, scene) && sectionContains(book, scene, gearLoss[scene])) {
    return { ...next, backpackLost: true, inventory: next.inventory.filter(item => specialItem.test(item.trim())) };
  }
  if (scene === '161' && sectionContains(book, scene, /tomas la llave y sales de la cámara/iu) &&
      !next.inventory.some(item => /^llave de oro$/iu.test(item.trim()))) {
    return { ...next, inventory: [...next.inventory, 'Llave de oro'] };
  }
  return next;
}
