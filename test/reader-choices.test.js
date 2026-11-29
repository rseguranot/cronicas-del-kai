import assert from 'node:assert/strict';
import { test } from 'node:test';
import { actionLabel, readerChoices, readingParagraph } from '../src/reader-choices.js';

test('oculta el destino interno sin borrar números que sirven de pista', () => {
  assert.equal(readingParagraph('El número 65 está grabado. Pasa al número 90.'), 'El número 65 está grabado.');
  assert.equal(actionLabel('Si quieres entrar, pasa entonces a la página 275.'), 'Entrar');
  assert.equal(actionLabel('Ve a la página 512.'), 'Continuar');
});

test('mantiene las rutas voluntarias y filtra requisitos reconocidos en la ficha', () => {
  const choices = [
    { label: 'Si posees la disciplina de Escalada, pasa al 4.' },
    { label: 'Si tienes una Llave de plata, abre la puerta y pasa al 5.' },
    { label: 'Si quieres pagar y tienes 10 monedas, pasa al 6.', requires: ['Ficha del mercado'] },
    { label: 'Si prefieres seguir, pasa al 8.' }
  ];
  const available = run => readerChoices(choices, run, ['Escalada']).filter(choice => choice.available).map(choice => choice.index);
  assert.deepEqual(available({ inventory: [], disciplines: [], gold: 0 }), [3]);
  assert.deepEqual(available({ inventory: ['llave de plata'], disciplines: ['Escalada'], gold: 0 }), [0, 1, 3]);
});
