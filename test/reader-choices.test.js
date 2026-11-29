import assert from 'node:assert/strict';
import { test } from 'node:test';
import { actionLabel, readerChoices, readingParagraph } from '../src/reader-choices.js';
import { answerPuzzle, readerPuzzle, routeStatus } from '../src/navigation.js';

test('oculta el destino interno sin borrar números que sirven de pista', () => {
  assert.equal(readingParagraph('El número 65 está grabado. Pasa al número 90.'), 'El número 65 está grabado.');
  assert.equal(actionLabel('Si quieres entrar, pasa entonces a la página 275.'), 'Entrar');
  assert.equal(actionLabel('Ve a la página 512.'), 'Continuar');
  assert.equal(actionLabel('Si deseas abrir la puerta y pasar al 210.'), 'Abrir la puerta');
  assert.equal(readingParagraph('Anota los cambios antes de pasar al 167.'), 'Anota los cambios.');
});

test('oculta las ofertas que no se pueden pagar y muestra el precio de las disponibles', () => {
  const choices = [
    { label: 'Si deseas una bebida, paga al posadero 1 Corona de Oro y pasa al 72.' },
    { label: 'Si quieres pasar la noche, paga al hombre dos Coronas de Oro y pasa al 56.' },
    { label: 'Si no deseas ni una cosa ni otra, sino averiguar qué ocurrió, pasa al 226.' }
  ];
  const available = gold => readerChoices(choices, { gold, inventory: [] }, []).filter(choice => choice.available);
  assert.deepEqual(available(0).map(({ index }) => index), [2]);
  assert.deepEqual(available(1)[0], { index: 0, available: true, label: 'Una bebida · 1 corona', payment: 1 });
  assert.equal(available(2)[1].payment, 2);
  assert.deepEqual(available(2).map(({ index }) => index), [0, 1, 2]);
});

test('las alternativas excluyentes toman en cuenta la disciplina o el objeto', () => {
  const choices = [
    { label: 'Si tienes hierbas de Laumspur, pasa al 145.' },
    { label: 'Si posees la disciplina de Curación, pasa al 210.' },
    { label: 'Si no posees ni una cosa ni otra, pasa al 275.' }
  ];
  const available = (inventory, disciplines) => readerChoices(choices, { inventory, disciplines }, ['Curación'])
    .filter(choice => choice.available).map(choice => choice.index);
  assert.deepEqual(available([], []), [2]);
  assert.deepEqual(available(['2 Comidas de Laumspur'], []), [0]);
  assert.deepEqual(available([], ['Curación']), [1]);
  assert.deepEqual(available(['2 Comidas de Laumspur'], ['Curación']), [0, 1]);
});

test('distingue un acertijo calculado de una escena que solo menciona uno', () => {
  const clue = 'Suma las dos cifras y pasa a la sección cuyo número sea el de ese total.';
  assert.equal(routeStatus({ text: [clue], choices: [] }), 'manual');
  assert.equal(readingParagraph(clue), 'Suma las dos cifras.');
  assert.equal(routeStatus({ text: ['El acertijo está grabado bajo el número 7.'], choices: [{ to: '4' }] }), 'linked');
});

test('un acertijo del Kai lleva solo al desenlace previsto para la respuesta', () => {
  const scene = { text: ['La puerta tiene una cerradura.'] };
  const book = { id: 'ls-5', mode: 'manual', scenes: { 58: scene, 67: scene, 98: scene, 275: scene } };
  const run = { scene: '58', turn: 2 };
  const puzzle = readerPuzzle(book, run.scene, scene);
  assert.equal(puzzle.hideMiss, true);
  assert.equal(answerPuzzle(book, run, puzzle, '67').scene, '67');
  assert.equal(answerPuzzle(book, run, puzzle, '275').scene, '98');
  const lock = { ...book, scenes: { 331: scene, 373: scene, 275: scene } };
  const attempt = { ...run, scene: '331' };
  const retryable = readerPuzzle(lock, attempt.scene, scene);
  assert.equal(answerPuzzle(lock, attempt, retryable, '275'), attempt);
  assert.equal(answerPuzzle(lock, attempt, retryable, '373').scene, '373');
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

test('la intención de usar una disciplina exige tenerla desde la primera escena', () => {
  const choices = [
    { label: 'Si deseas utilizar la disciplina del Sexto sentido, pasa al 141.' },
    { label: 'Si deseas tomar el camino de la derecha, pasa al número 85.' }
  ];
  const labels = disciplines => readerChoices(choices, { disciplines, inventory: [] }, ['Sexto sentido'])
    .filter(choice => choice.available).map(choice => choice.label);
  assert.deepEqual(labels([]), ['Tomar el camino de la derecha']);
  assert.deepEqual(labels(['Sexto sentido']), ['Usar Sexto sentido', 'Tomar el camino de la derecha']);
});

test('revisa rango junto con la disciplina y distingue las rutas complementarias', () => {
  const choices = [
    { label: 'Si posees la Disciplina del Magnakai de Adivinación y has alcanzado el rango de Tutor u otro superior, pasa al 163.' },
    { label: 'Si no posees esa Disciplina o no has alcanzado todavía ese rango, pasa al 5.' },
    { label: 'Si posees un mínimo de 4 Comidas, pasa al 12.' }
  ];
  const options = (disciplines, inventory = []) => readerChoices(choices, { disciplines, inventory }, ['Adivinación'])
    .filter(choice => choice.available).map(choice => choice.index);
  assert.deepEqual(options(['Adivinación', 'Concentración', 'Control Animal']), [1]);
  assert.deepEqual(options(['Adivinación', 'Concentración', 'Control Animal', 'Medicina', 'Invisibilidad'], ['4 Comidas']), [0, 2]);
});
