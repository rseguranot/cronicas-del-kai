import { mkdir, writeFile } from 'node:fs/promises';

const sampleRate = 22050;
const tau = Math.PI * 2;
const output = new URL('../media/scenes/ls-1/', import.meta.url);
await mkdir(output, { recursive: true });

const scenes = [
  { id: 1, air: .45, ripple: .02, ticks: .15, base: 110, notes: [0, 7, 10, 5], times: [.18, .29, .49, .84, 1.21], effect: 'embers' },
  { id: 2, air: .72, ripple: .04, ticks: .025, base: 123.47, notes: [0, 3, 7, 2], times: [.29, .38, .62], effect: 'branch' },
  { id: 3, air: .17, ripple: .02, ticks: .04, base: 146.83, notes: [0, 5, 7, 12], times: [.22, .58, .95], effect: 'stone' },
  { id: 4, air: .23, ripple: .65, ticks: .08, base: 98, notes: [0, 2, 7, 10], times: [.25, .72, 1.29], effect: 'wood' },
  { id: 5, air: .32, ripple: .85, ticks: .1, base: 130.81, notes: [0, 7, 9, 4], times: [.25, .73, 1.07], effect: 'ford' },
  { id: 6, air: .26, ripple: .025, ticks: .05, base: 103.83, notes: [0, 5, 8, 7], times: [.14, .25, .34, .7, .8, .89, 1.21, 1.29, 1.37, 1.68, 1.76, 1.84], effect: 'gallop' },
  { id: 7, air: .32, ripple: .015, ticks: .055, base: 138.59, notes: [0, 1, 6, 4], times: [.1, .19, .41, .59, .69, .92, 1.03, 1.37, 1.51, 1.62], effect: 'crowd' },
  { id: 8, air: .39, ripple: .013, ticks: .012, base: 116.54, notes: [0, 7, 8, 6] },
  { id: 9, air: .19, ripple: .06, ticks: .045, base: 87.31, notes: [0, 1, 6, 5], effect: 'hum' },
  { id: 10, air: .34, ripple: .035, ticks: .058, base: 155.56, notes: [0, 5, 9, 7] }
];

function noise(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 2147483648 - 1;
  };
}

async function wav(name, seconds, signal, fade = .145) {
  const length = Math.round(seconds * sampleRate);
  const data = Buffer.alloc(44 + length * 2);
  data.write('RIFF');
  data.writeUInt32LE(data.length - 8, 4);
  data.write('WAVEfmt ', 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(1, 22);
  data.writeUInt32LE(sampleRate, 24);
  data.writeUInt32LE(sampleRate * 2, 28);
  data.writeUInt16LE(2, 32);
  data.writeUInt16LE(16, 34);
  data.write('data', 36);
  data.writeUInt32LE(length * 2, 40);
  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    const envelope = Math.min(1, t / fade, (seconds - t) / fade);
    data.writeInt16LE(Math.round(Math.tanh(signal(t)) * envelope * 32767), i * 2 + 44);
  }
  await writeFile(new URL(`${name}.wav`, output), data);
}

function ambience(scene) {
  const random = noise(7110 + scene.id * 277);
  const droplets = Array.from({ length: 8 }, () => (random() + 1) * 5.2);
  let low = 0;
  let mid = 0;
  return t => {
    const sample = random();
    low += (sample - low) * .007;
    mid += (sample - mid) * .12;
    const air = low * scene.air * (1.1 + .32 * Math.sin(tau * t / 5.5));
    const water = (mid - low) * scene.ripple * (0.18 + .065 * Math.sin(tau * t / 2.75));
    const ticks = droplets.reduce((sum, at) => {
      const age = t - at;
      return age < 0 || age > .25 ? sum : sum + Math.sin(tau * (720 * age - 160 * age * age)) * Math.exp(-33 * age);
    }, 0);
    return air + water + ticks * scene.ticks;
  };
}

function score(scene) {
  const frequencies = scene.notes.map(interval => scene.base * 2 ** (interval / 12));
  return t => {
    const pad = Math.sin(tau * scene.base * t / 2) * .072 + Math.sin(tau * scene.base * 0.749 * t) * .043;
    const motif = frequencies.reduce((mix, frequency, index) => {
      const age = t - (0.6 + 2.8 * index + index * .04 * scene.id);
      if (age <= 0 || age > 5) return mix;
      const envelope = Math.min(1, age / .15) * Math.exp(-age * 1.04);
      return mix + ((Math.sin(tau * frequency * age) + .18 * Math.sin(tau * frequency * 2.003 * age)) * envelope * .16);
    }, 0);
    return pad * (.8 + .2 * Math.cos(tau * t / 13)) + motif;
  };
}

function foley(scene) {
  const random = noise(4117 + scene.id * 513);
  if (scene.effect === 'hum') {
    return t => {
      const swell = Math.sin(Math.PI * t / 2.2) ** 1.4;
      const buzz = Math.sin(tau * (80 * t + 14 * t * t)) + .28 * Math.sin(tau * 157.4 * t) + .23 * Math.sin(tau * 171.1 * t);
      return (buzz * .21 + random() * .025) * swell * (.77 + .23 * Math.cos(tau * 4.8 * t));
    };
  }
  const colors = { embers: [620, 29, .45], branch: [193, 19, .32], stone: [102, 10, .22], wood: [172, 7, .18],
    ford: [412, 14, .6], gallop: [74, 15, .21], crowd: [88, 23, .28] };
  const [tone, decay, grain] = colors[scene.effect];
  let smooth = 0;
  return t => {
    const n = random();
    smooth += (n - smooth) * .08;
    return scene.times.reduce((sum, at, index) => {
      const age = t - at;
      if (age < 0 || age > .8) return sum;
      const ring = Math.sin(tau * (tone * (1 + index * .08) * age - tone * .15 * age * age));
      const body = ring * .31 + (n * grain + smooth * .46) * Math.exp(-age * 4);
      const distance = scene.effect === 'gallop' ? .21 + .07 * index : 1 / (1 + index * .19);
      return sum + body * Math.min(1, age / .008) * Math.exp(-decay * age) * distance;
    }, 0);
  };
}

for (const scene of scenes) {
  await wav(`${scene.id}-ambient`, 11, ambience(scene), .32);
  await wav(`${scene.id}-music`, 13, score(scene), .38);
  if (scene.effect) await wav(`${scene.id}-effect`, 2.2, foley(scene), .05);
}
