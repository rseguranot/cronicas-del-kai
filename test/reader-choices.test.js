import assert from 'node:assert/strict';
import { test } from 'node:test';
import { actionLabel, readerChoices, readingParagraph } from '../src/reader-choices.js';
import { routeStatus } from '../src/navigation.js';

test('oculta el destino interno sin borrar números que sirven de pista', () => {
  assert.equal(readingParagraph('El número 65 está grabado. Pasa al número 90.'), 'El número 65 está grabado.');
  assert.equal(actionLabel('Si quieres entrar, pasa entonces a la página 275.'), 'Entrar');
  assert.equal(actionLabel('Ve a la página 512.'), 'Continuar');
});

test('distingue un acertijo calculado de una escena que solo menciona uno', () => {
  const clue = 'Suma las dos cifras y pasa a la sección cuyo número sea el de ese total.';
  assert.equal(routeStatus({ text: [clue], choices: [] }), 'manual');
  assert.equal(readingParagraph(clue), 'Suma las dos cifras.');
  assert.equal(routeStatus({ text: ['El acertijo está grabado bajo el número 7.'], choices: [{ to: '4' }] }), 'linked');
});

test('evalúa combinaciones de disciplinas y de objetos en la ficha', () => {
  const choices = [
    { label: 'Si posees las disciplinas de Camuflaje y Caza, pasa al 9.' },
    { label: 'Si tienes un salvoconducto blanco, pasa al 44.' },
    { label: 'Si no lo tienes, sigue por la plaza y pasa al 45.' },
    { label: 'Si llevas un Puñal o una Espada de Hueso, pasa al 86.' }
  ];
  const available = (inventory, disciplines) => readerChoices(choices, { inventory, disciplines }, ['Camuflaje', 'Caza'])
    .filter(choice => choice.available).map(choice => choice.index);
  assert.deepEqual(available(['Puñal'], ['Caza']), [2, 3]);
  assert.deepEqual(available(['Salvoconducto blanco'], ['Camuflaje', 'Caza']), [0, 1]);
});

test('la alternativa abreviada solo está disponible cuando falta el requisito anterior', () => {
  const choices = [{ label: 'Si posees la disciplina de Afinidad animal, pasa al 225.' },
    { label: 'Si no, debes trepar al tronco. Pasa al 250.' }];
  const labels = disciplines => readerChoices(choices, { disciplines, inventory: [] }, ['Afinidad animal'])
    .filter(choice => choice.available).map(choice => choice.label);
  assert.deepEqual(labels(['Afinidad animal']), ['Usar Afinidad animal']);
  assert.deepEqual(labels([]), ['Debes trepar al tronco']);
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
