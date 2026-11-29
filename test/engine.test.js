import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { demo } from './fixtures/branching-book.mjs';
import { advance, cueKey, newRun, validateBook } from '../src/engine.js';
import { atmosphere } from '../src/atmosphere.js';
import { tableRule, rollTable } from '../src/table-roll.js';
import { sceneComposition, sceneCues, sceneEffect, scenePresentation } from '../src/scene-effects.js';
import { readingContent, visibleReadingParts } from '../src/conversation.js';
import { availableFinds, collectFind } from '../src/scene-finds.js';
import { mealOptions, takeMeal } from '../src/scene-meals.js';

test('la demo guarda destinos, inventario y consecuencias distintos', () => {
  validateBook(demo);
  const run = newRun(demo);
  const success = advance(demo, run, 0, () => 0.4);
  const failure = advance(demo, run, 0, () => 0.3);
  assert.equal(success.scene, 'sujeta');
  assert.deepEqual(success.inventory, ['Soga de cáñamo']);
  assert.equal(success.last.roll, 5);
  assert.equal(failure.scene, 'pierdes');
  assert.equal(failure.endurance, 18);
  assert.equal(run.scene, 'borde');
  assert.equal(advance(demo, run, 25), run);
});

test('las dos ramas deben apuntar a escenas existentes', () => {
  const broken = structuredClone(demo);
  broken.scenes.borde.choices[0].check.failure.to = 'desconocida';
  assert.throws(() => validateBook(broken), /Destino inválido/);
});

test('la frecuencia de audio distingue partida y entrada', () => {
  assert.equal(cueKey('puente', 4, { frequency: 'partida' }, 1), cueKey('puente', 8, { frequency: 'partida' }, 1));
  assert.notEqual(cueKey('puente', 4, { frequency: 'entrada' }, 1), cueKey('puente', 8, { frequency: 'entrada' }, 1));
  assert.equal(cueKey('puente', 4, { loop: true }, 1), null);
});

test('el entorno responde al texto local y conserva el ambiente del volumen como base', () => {
  assert.equal(atmosphere('ls-3', { text: ['Te detienes en el camino.'] }).number, 3);
  assert.equal(atmosphere('ls-3', { text: ['El barco cruje. En la cubierta, la tripulación mira al mar.'] }).number, 2);
  assert.equal(atmosphere('demo', { text: ['Ves un glaciar.'] }), undefined);
});

test('la tabla automática usa cero y nueve y aplica solo intervalos exhaustivos', () => {
  const scene = { text: ['Elige al azar un número de la tabla de azar.'], choices: [
    { to: 'b', label: 'Si te sale un número entre el 0 y el 3, continúa a la terraza.' },
    { to: 'c', label: 'Si sacas un número entre el 4 y el 9, entra al taller.' }
  ] };
  const book = { start: 'a', scenes: { a: scene } };
  const run = newRun(book);
  const rule = tableRule(scene);
  assert.equal(rollTable(book, run, rule, () => 0).scene, 'b');
  const high = rollTable(book, run, rule, () => 0.99);
  assert.deepEqual([high.scene, high.last.roll, high.last.success], ['c', 9, null]);
  scene.choices[1].label = 'Si sacas un número entre el 5 y el 9, entra al taller.';
  assert.equal(rollTable(book, run, tableRule(scene), () => 0.44).tableRoll, 4);
});

test('las reglas con ajustes de ficha dejan la aplicación de las instrucciones al lector', () => {
  const choices = [{to: 'b', label: 'Si el número está entre el 0 y el 5, pierdes dos puntos.'},
    {to: 'c', label: 'Si el número está entre el 6 y el 9, sigue por el pasillo.'}];
  assert.equal(tableRule({ text: ['Baja por la escalera.'], choices }), null);
  assert.deepEqual(tableRule({ text: ['Escoge al azar un número.'], choices }), { routes: null });
  assert.match(sceneEffect({ text: ['Una ráfaga de viento mueve la tela.'] }).sound, /event-wind/);
});

test('el chat conserva el orden de las intervenciones y deja las descripciones como prosa', () => {
  const description = 'En el muro se lee «herramientas».';
  const content = readingContent({ text: [description, 'La guardia te dice:', '‘-Espera aquí’ —dice, mirando la puerta.', '—Yo puedo esperar.'] }, true);
  assert.deepEqual(content.parts, [{ text: description }, { text: 'La guardia te dice:' }, { chat: [0] }, { text: 'dice, mirando la puerta.' }, { chat: [1] }]);
  assert.deepEqual(content.lines.map(line => line.text), ['Espera aquí', 'Yo puedo esperar.']);
  assert.equal(readingContent({ text: [description] }, true).lines.length, 0);
  assert.equal(readingContent(demo.scenes.borde).lines[1].side, 'right');
});

test('detiene la narración después de un diálogo hasta que el lector continúa', () => {
  const reading = readingContent({ text: ['La guardia dice:', '-El puente está cerrado.', 'Se marcha del puente.'] }, true);
  assert.equal(reading.lines.length, 1);
  assert.deepEqual(visibleReadingParts(reading.parts, 0), [{ text: 'La guardia dice:' }, { chat: [0] }]);
  assert.deepEqual(visibleReadingParts(reading.parts, 1), reading.parts);
});

test('guarda cada hallazgo una vez y respeta las partidas anteriores', () => {
  const book = { id: 'ls-1', mode: 'manual', scenes: { 124: { text: ['La caja tiene 15 Coronas de oro y una Llave de plata.'] } } };
  const olderRun = { scene: '124', gold: 8, inventory: [] };
  const [coins, key] = availableFinds(book, olderRun);
  const foundGold = collectFind(book, olderRun, coins.id);
  assert.equal(foundGold.gold, 23);
  assert.equal(collectFind(book, foundGold, coins.id), foundGold);
  const foundKey = collectFind(book, foundGold, key.id);
  assert.deepEqual(foundKey.inventory, ['Llave de plata']);
  assert.deepEqual(availableFinds(book, JSON.parse(JSON.stringify(foundKey))), []);
  assert.equal(collectFind({ ...book, id: 'ls-2' }, olderRun, coins.id), olderRun);
});

test('una comida se aplica una vez por visita y respeta la Caza y el inventario', () => {
  const book = { id: 'ls-1', mode: 'manual', scenes: { 130: { text: ['Tienes que tomar ahora una comida.'] } } };
  const run = { scene: '130', turn: 7, endurance: 2, inventory: ['2 Comidas de Laumspur'] };
  const eaten = takeMeal(book, run, 'laumspur');
  assert.deepEqual(eaten.inventory, ['Comida de Laumspur']);
  assert.deepEqual(mealOptions(book, eaten), []);
  assert.equal(takeMeal(book, eaten, 'laumspur'), eaten);
  assert.equal(takeMeal(book, { ...run, inventory: [] }, 'skip').endurance, 0);
  const hunter = { ...run, disciplines: ['Caza'] };
  assert.deepEqual(takeMeal(book, hunter, 'hunt').inventory, run.inventory);
});

test('un grito audible gana al ambiente y el silencio suprime la mezcla automática', () => {
  const alarm = scenePresentation('ls-1', { text: ['Sobre el río el viento mueve las ramas. Oyes un grito.'] });
  assert.equal(alarm.effect, 'media/event-shout.wav');
  assert.equal(alarm.secondary, 'media/event-wind.wav');
  assert.match(alarm.ambient, /^media\/ambient-/);
  const silence = scenePresentation('ls-1', { text: ['Todo está en silencio. Ves la puerta cerrada.'] });
  assert.equal(silence.quiet, true);
  assert.deepEqual([silence.effect, silence.secondary, silence.ambient, silence.music], [null, null, null, null]);
  assert.match(silence.image, /^media\/setting-/);
});

test('la composición conserva su aspecto al reabrir y varía entre secciones', () => {
  const profile = scenePresentation('ls-1', { text: ['Caminas por el bosque.'] });
  const frame = sceneComposition('ls-1', '1', profile);
  assert.deepEqual(frame, sceneComposition('ls-1', '1', profile));
  assert.notDeepEqual(frame, sceneComposition('ls-1', '2', profile));
  assert.equal(frame.wash, 'media/light-01.jpg');
});

test('distingue ataque lanzado, impacto recibido y esquiva en el orden de la lectura', () => {
  const scene = { text: ['Lanzas un golpe. El adversario te golpea. Esquivas el ataque siguiente.'] };
  assert.deepEqual(sceneCues(scene).signals, ['swing', 'damage', 'dodge']);
  const presentation = scenePresentation('ls-1', scene);
  assert.equal(presentation.effect, 'media/event-swing.wav');
  assert.equal(presentation.secondary, 'media/event-damage.wav');
  assert.deepEqual(sceneCues({ text: ['Si esquivas, podrás salir.', 'El rival no te golpea.'] }).signals, []);
});

test('el efecto elegido en una rama se guarda con su única tirada', () => {
  const packageBook = structuredClone(demo);
  packageBook.scenes.borde.choices[0].check.success.combatEffect = 'dodge';
  validateBook(packageBook);
  const next = advance(packageBook, newRun(packageBook), 0, () => .5);
  assert.equal(next.last.roll, 6);
  assert.equal(next.last.combatEffect, 'dodge');
  assert.equal(scenePresentation('demo', packageBook.scenes[next.scene], '', next.last.combatEffect).effect, 'media/event-dodge.wav');
});

test('una condición hipotética y un sonido negado conservan el ambiente sin disparar el efecto', () => {
  const cue = sceneCues({ text: ['Si gritas, alguien te escucharía.', 'El guardia no grita.'] });
  assert.deepEqual(cue, { quiet: false, signals: [] });
  const continuation = scenePresentation('ls-2', { text: ['Te quedas inmóvil.'] }, 'Resbalas en la pendiente.');
  assert.equal(continuation.effect, 'media/event-fall.wav');
});
