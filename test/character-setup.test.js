import assert from 'node:assert/strict';
import test from 'node:test';
import { characterGuide, startingEquipment, startingSheet } from '../src/character-setup.js';
import { illustrateHuidaIntro } from '../src/huida-intro.js';

test('Huida prepara la ficha de una edición antigua sin pedir valores', () => {
  const book = { id: 'ls-1' };
  const guide = characterGuide(book);
  const equipment = startingEquipment(book, guide);
  assert.equal(guide.count, 5);
  assert.equal(guide.names.length, 10);
  assert.ok(guide.names.includes('Sexto sentido'));
  const calls = [];
  const sheet = startingSheet(equipment, [], (sides = 10) => {
    calls.push(sides);
    return 0;
  }, 4);
  assert.deepEqual(calls, [10, 10, 10]);
  assert.deepEqual(sheet, { combatSkill: 10, endurance: 24, gold: 0, inventory: ['Hacha', 'Comida', 'Mapa de Sommerlund', 'Cota de malla'] });
  const wealthy = startingSheet(equipment, [], (sides = 10) => sides - 1, 9);
  assert.equal(wealthy.gold, 21);
  assert.equal(wealthy.combatSkill, 19);
  assert.equal(wealthy.endurance, 29);
  assert.deepEqual(wealthy.inventory, ['Hacha', 'Comida', 'Mapa de Sommerlund']);
});

test('La ilustración de la alarma conserva el texto importado en orden', () => {
  const paragraphs = ['Hoy es el día de la fiesta. De repente una gran nube negra aparece.', 'Una frase de otra edición.'];
  const story = illustrateHuidaIntro(paragraphs);
  assert.deepEqual(story.map(part => part.text), ['Hoy es el día de la fiesta.', 'De repente una gran nube negra aparece.', 'Una frase de otra edición.']);
  assert.match(story[0].image, /fiesta\.jpg$/u);
  assert.match(story[1].image, /alarma\.jpg$/u);
  assert.equal(story[2].image, undefined);
});
