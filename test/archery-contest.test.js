import assert from 'node:assert/strict';
import { test } from 'node:test';
import { selectArcheryBow } from '../src/archery-contest.js';
import { combatDestination, combatEncounter, combatStatus, resolveBookCombat } from '../src/book-combat.js';
import { validRun } from '../src/engine.js';

const final = {
  text: [
    'La rival: DESTREZA EN EL COMBATE 19 RESISTENCIA (o BLANCOS) 12',
    'Comienzas con 12 puntos de RESISTENCIA (o BLANCOS). No necesitas descontar ninguna flecha.',
    'No puedes ganar bonus de un Escudo ni de otra arma que no sea un Arco.'
  ],
  choices: [
    { label: 'Si estás usando el arco viejo y eliges un 0, abandona el concurso.', to: '2' },
    { label: 'Si eres el primero en perder los 12 BLANCOS, sal del recinto.', to: '3' },
    { label: 'Si la rival es el primero en perder los 12 BLANCOS, recoge el premio.', to: '4' }
  ]
};
const book = { id: 'concurso', mode: 'manual', start: '1', scenes: { 1: final, 2: { text: [] }, 3: { text: [] }, 4: { text: [] } } };
const run = { scene: '1', turn: 4, gold: 0, endurance: 28, combatSkill: 20, notes: '', heard: [],
  inventory: ['Arco', 'Arco viejo', 'Espada del Sol', 'Escudo', 'Carcaj', '4 Flechas'],
  disciplines: ['Maestría en el Manejo de Armas', 'Acometida Psíquica'], magnakaiMasteries: ['Arco', 'Daga', 'Espada'], aletherTurn: 4 };
const table = result => Array.from({ length: 10 }, () => Array.from({ length: 13 }, () => result));

test('el concurso exige elegir un arco y el cero solo interrumpe con el arco indicado', () => {
  const unresolved = combatEncounter(book, run);
  assert.deepEqual(unresolved.archery.bows, ['Arco', 'Arco viejo']);
  assert.equal(combatStatus(run, unresolved).kaiEndurance, 12);
  assert.equal(resolveBookCombat(run, unresolved, table([4, 2])), run);
  assert.equal(selectArcheryBow(run, unresolved, 'Escudo'), run);
  const chosen = selectArcheryBow(run, unresolved, 'Arco viejo');
  assert.equal(validRun(book, chosen), true);
  const contest = combatEncounter(book, chosen);
  const interrupted = resolveBookCombat(chosen, contest, table([4, 2]), { random: () => 0 });
  assert.equal(combatDestination(interrupted, contest), '2');
  assert.equal(interrupted.bookCombat.contestEndurance, 12);
  assert.equal(interrupted.bookCombat.enemyEndurance, 12);
  assert.equal(interrupted.inventory, run.inventory);
  assert.equal(selectArcheryBow(interrupted, contest, 'Arco'), interrupted);
  assert.equal(combatEncounter(book, { ...run, inventory: ['Arco'] }).archery.bow, 'Arco');
  assert.equal(combatEncounter(book, { ...run, inventory: ['Escudo'] }).archery.bow, null);
});

test('la victoria y la derrota usan los blancos y solo la maestría de arco modifica la destreza', () => {
  const chosen = selectArcheryBow(run, combatEncounter(book, run), 'Arco');
  const contest = combatEncounter(book, chosen);
  const halfway = resolveBookCombat(chosen, contest, table([4, 2]), { random: () => 0, surge: true });
  assert.equal(combatDestination(halfway, contest), null);
  assert.equal(halfway.bookCombat.last.difference, 4);
  assert.equal(combatStatus(halfway, combatEncounter(book, halfway)).kaiEndurance, 10);
  for (const [losses, target] of [[[12, 1], '4'], [[1, 12], '3'], [[12, 12], '3']]) {
    const result = resolveBookCombat(halfway, contest, table(losses), { random: () => .6 });
    assert.equal(combatDestination(result, contest), target);
    assert.equal(result.endurance, run.endurance);
    assert.equal(result.inventory, run.inventory);
  }
});
