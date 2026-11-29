import assert from 'node:assert/strict';
import { test } from 'node:test';
import { saveSceneMedia } from '../src/offline-media.js';

test('comparte descargas activas y vuelve a comprobar una descarga completada', async t => {
  const requests = [];
  const worker = {
    postMessage(message, [port]) {
      requests.push({ message, port });
    }
  };
  const original = Object.getOwnPropertyDescriptor(navigator, 'serviceWorker');
  Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: { controller: worker } });
  t.after(() => {
    if (original) Object.defineProperty(navigator, 'serviceWorker', original);
    else delete navigator.serviceWorker;
    for (const { port } of requests) port.close();
  });

  const first = saveSceneMedia('ls-4');
  const concurrent = saveSceneMedia('ls-4');
  assert.equal(requests.length, 1);
  requests[0].port.postMessage(true);
  await Promise.all([first, concurrent]);

  const refresh = saveSceneMedia('ls-4');
  for (const { port } of requests.slice(1)) port.postMessage(true);
  await refresh;
  assert.deepEqual(requests.map(({ message }) => message.volume), ['ls-4', 'ls-4']);
});
