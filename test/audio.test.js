import assert from 'node:assert/strict';
import { test } from 'node:test';
import { playScene, stopAudio } from '../src/audio.js';

test('dos tiradas consecutivas pueden reproducir de nuevo el mismo efecto', async () => {
  const played = [];
  const heard = [];
  const previousAudio = globalThis.Audio;
  globalThis.Audio = class extends EventTarget {
    constructor(source) {
      super();
      this.src = source;
    }
    async play() { played.push(this.src); }
    pause() {}
  };
  const run = { scene: '308', turn: 3, heard };
  const play = round => playScene({
    scene: { audio: [{ src: 'coins.mp3', category: 'efectos', frequency: 'entrada', key: `portholes-${round}` }] },
    run, settings: { sound: true, volume: { efectos: 1 } },
    resolveMedia: source => source,
    onBlocked: () => assert.fail('Audio bloqueado'),
    onHeard: key => heard.push(key)
  });
  try {
    await play(1);
    await play(1);
    await play(2);
    assert.deepEqual(played, ['coins.mp3', 'coins.mp3']);
    assert.deepEqual(heard, ['308:portholes-1:3', '308:portholes-2:3']);
  } finally {
    stopAudio();
    if (previousAudio === undefined) delete globalThis.Audio;
    else globalThis.Audio = previousAudio;
  }
});
