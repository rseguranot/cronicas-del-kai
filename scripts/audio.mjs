import { writeFile, mkdir } from 'node:fs/promises';

const sampleRate = 22050;
const tau = 2 * Math.PI;
const area = new URL('../media/', import.meta.url);
await mkdir(area, { recursive: true });

function noiseSource(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 2147483648 - 1;
  };
}

async function wav(name, seconds, signal, loop = false) {
  const length = Math.floor(seconds * sampleRate);
  const buffer = Buffer.alloc(44 + length * 2);
  buffer.write('RIFF');
  buffer.writeUInt32LE(buffer.length - 8, 4);
  buffer.write('WAVEfmt ', 8);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(length * 2, 40);
  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    const fade = Math.min(1, t / 0.08, (seconds - t) / (loop ? 0.08 : 0.2));
    buffer.writeInt16LE(Math.round(Math.max(-1, Math.min(1, signal(t) * fade)) * 32767), i * 2 + 44);
  }
  await writeFile(new URL(`${name}.wav`, area), buffer);
}

const windNoise = noiseSource(8129);
let slow = 0;
let air = 0;
await wav('wind', 16, t => {
  const n = windNoise();
  slow = 0.996 * slow + 0.004 * n;
  air = 0.91 * air + 0.09 * n;
  const gust = 0.55 + 0.25 * Math.sin(tau * t / 8) + 0.18 * Math.sin(tau * 3 * t / 16);
  return (slow * 1.55 + air * 0.18 + 0.014 * n) * gust;
}, true);

const theme = [293.66, 440, 392, 349.23, 261.63, 349.23, 329.63, 293.66];
await wav('score', 20, t => {
  const pad = Math.sin(tau * 73.4 * t) * 0.08 + Math.sin(tau * 110 * t) * 0.047;
  const melody = theme.reduce((sum, frequency, index) => {
    const age = t - (index * 2.25 + 0.4);
    if (age < 0 || age > 5) return sum;
    const envelope = Math.min(1, age / 0.08) * Math.exp(-age * 1.32);
    return sum + envelope * 0.105 * (Math.sin(tau * frequency * age) + 0.18 * Math.sin(tau * frequency * 2.002 * age));
  }, 0);
  return pad + melody;
}, true);

const ropeNoise = noiseSource(509);
for (const [name, success] of [['grip', true], ['miss', false]]) {
  let filter = 0;
  await wav(name, 1.3, t => {
    const n = ropeNoise();
    filter = 0.86 * filter + 0.14 * n;
    const friction = (n * 0.16 + filter * 0.4) * Math.exp(-(((t - 0.27) / 0.18) ** 2));
    if (!success) return friction + Math.sin(tau * (350 * t - 105 * t * t)) * 0.14 * Math.exp(-3.1 * t);
    const impact = Math.max(0, t - 0.32);
    return friction * 0.65 + (t > 0.32 ? Math.sin(tau * 89 * impact) * Math.exp(-16 * impact) * 0.52 : 0);
  });
}

const ambiences = [
  [0.67, 0.20, 0.08, 0.20, 0.11],
  [0.78, 0.83, 0.01, 0.38, 0.09],
  [0.81, 0.05, 0.06, 0.07, 0.19],
  [0.16, 0.08, 0.33, 0.13, 0.21],
  [0.64, 0.03, 0.15, 0.29, 0.09],
  [0.19, 0.16, 0.17, 0.56, 0.15],
  [0.25, 0.21, 0.31, 0.21, 0.23],
  [0.15, 0.66, 0.33, 0.05, 0.08],
  [0.09, 0.34, 0.38, 0.19, 0.17],
  [0.31, 0.11, 0.27, 0.48, 0.24],
  [0.35, 0.25, 0.14, 0.03, 0.34],
  [0.71, 0.63, 0.17, 0.37, 0.31]
];
for (const [index, [wind, water, drops, activity, resonance]] of ambiences.entries()) {
  const random = noiseSource(9277 + index * 917);
  const pulses = Array.from({ length: 8 }, () => ({ at: (random() + 1) * 5.9, tone: 1110 + random() * 360 }));
  let low = 0;
  let mid = 0;
  await wav(`ambient-${String(index + 1).padStart(2, '0')}`, 12, t => {
    const n = random();
    low = 0.993 * low + 0.007 * n;
    mid = 0.85 * mid + 0.15 * n;
    const gust = 0.57 + Math.sin(tau * t / 6) * 0.27;
    const wave = (0.54 + 0.43 * Math.sin(tau * (3 + index % 3) * t / 12)) ** 2;
    const taps = pulses.reduce((sum, pulse) => {
      const age = t - pulse.at;
      if (age < 0 || age > 0.33) return sum;
      return sum + Math.sin(tau * (pulse.tone * age - 145 * age * age)) * Math.exp(-age * 18);
    }, 0);
    const rumor = Math.sin(tau * (66 + index * 3) * t) * (0.45 + Math.sin(tau * t / 4) * 0.3);
    return gust * wind * (low * 2.3 + mid * 0.26) + water * wave * (mid * 0.6 + n * 0.045) +
      drops * taps * 0.095 + activity * Math.sin(tau * t / 3) ** 2 * low * 1.4 + resonance * rumor * 0.09;
  }, true);
}

const motifs = [
  [146.83, [0, 7, 3, 2]], [130.81, [0, 5, 7, 2]], [164.81, [0, 3, 10, 7]], [110, [0, 2, 3, 7]],
  [138.59, [0, 1, 4, 7]], [123.47, [0, 5, 3, 7]], [116.54, [0, 6, 3, 1]], [155.56, [0, 2, 7, 5]],
  [130.81, [0, 3, 5, 1]], [103.83, [0, 7, 2, 3]], [174.61, [0, 3, 8, 7]], [98, [0, 3, 6, 7]]
];
for (const [index, [tonic, intervals]] of motifs.entries()) {
  await wav(`theme-${String(index + 1).padStart(2, '0')}`, 10, t => {
    const bed = Math.sin(tau * tonic / 2 * t) * 0.062 + Math.sin(tau * tonic * 0.75 * t) * 0.036;
    const line = intervals.reduce((sum, interval, note) => {
      const age = t - (0.28 + note * (1.4 + index % 4 * 0.16));
      if (age < 0 || age > 3.4) return sum;
      const pitch = tonic * 2 ** (interval / 12);
      const envelope = Math.min(1, age / 0.15) * Math.exp(-age * (0.85 + index % 3 * 0.2));
      const harmonics = Math.sin(tau * pitch * age) + 0.21 * Math.sin(tau * pitch * 2 * age) + 0.09 * Math.sin(tau * pitch * 3.002 * age);
      return sum + envelope * 0.1 * harmonics;
    }, 0);
    return bed * (0.62 + 0.26 * Math.sin(tau * t / 5)) + line;
  }, true);
}

const eventSounds = {
  fire: { seconds: 2, frequency: 140, damping: 25, hits: [0.14, 0.29, 0.55, 0.97, 1.26, 1.53], wash: 0.14 },
  rain: { seconds: 2, frequency: 900, damping: 42, hits: [0.1, 0.39, 0.45, 0.76, 1.1, 1.16, 1.53], wash: 0.27 },
  wind: { seconds: 2.4, frequency: 94, damping: 12, hits: [0.5], wash: 0.49 },
  water: { seconds: 2, frequency: 480, damping: 16, hits: [0.25, 0.75, 1.15], wash: 0.35 },
  door: { seconds: 1.5, frequency: 148, damping: 14, hits: [0.18, 0.81], wash: 0.18 },
  metal: { seconds: 1.5, frequency: 690, damping: 8, hits: [0.12, 0.46], wash: 0.04 },
  footstep: { seconds: 1.9, frequency: 85, damping: 18, hits: [0.15, 0.55, 0.95, 1.36], wash: 0.08 },
  climb: { seconds: 1.8, frequency: 188, damping: 12, hits: [0.18, 0.48, 0.69, 1.06], wash: 0.18 },
  fall: { seconds: 1.8, frequency: 67, damping: 10, hits: [0.55, 0.72, 0.82], wash: 0.32 },
  hoof: { seconds: 2.2, frequency: 107, damping: 16, hits: [0.07, 0.21, 0.50, 0.63, 0.92, 1.04, 1.33, 1.46, 1.76], wash: 0.13 },
  splash: { seconds: 1.9, frequency: 455, damping: 15, hits: [0.22, 0.33, 0.51, 0.88], wash: 0.36 },
  ice: { seconds: 1.65, frequency: 530, damping: 21, hits: [0.12, 0.21, 0.29, 0.52, 0.66, 0.95], wash: 0.05 }
};

for (const [index, [name, { seconds, frequency, damping, hits, wash }]] of Object.entries(eventSounds).entries()) {
  const nextNoise = noiseSource(2083 + index * 153);
  let filtered = 0;
  const pulses = hits.map(time => ({ time, tone: frequency * (1 + nextNoise() * 0.17) }));
  await wav(`event-${name}`, seconds, t => {
    const n = nextNoise();
    filtered = 0.94 * filtered + 0.06 * n;
    const envelope = Math.sin(Math.PI * t / seconds) ** 2;
    return (filtered + n * 0.12) * envelope * wash + pulses.reduce((sum, { time, tone }) => {
      const age = t - time;
      if (age < 0 || age > 0.7) return sum;
      const attack = Math.min(age * 135, 1);
      const resonance = Math.sin(tau * tone * age) + 0.45 * Math.sin(tau * tone * 2.72 * age);
      return sum + attack * Math.exp(-damping * age) * (resonance * 0.15 + n * 0.14);
    }, 0);
  });
}

for (const [name, length, base, vowel, seed] of [
  ['shout', 1.35, 187, [760, 1250, 2520], 9127],
  ['growl', 1.65, 80, [350, 800, 1550], 7313]
]) {
  const noise = noiseSource(seed);
  let phase = 0;
  let air = 0;
  await wav(`event-${name}`, length, t => {
    const x = t / length;
    const pitch = base * (1 + 0.33 * Math.sin(Math.PI * x) - 0.2 * x + 0.035 * Math.sin(48 * t));
    phase += tau * pitch / sampleRate;
    const breath = noise();
    air = air * 0.9 + breath * 0.1;
    let voice = 0;
    for (let harmonic = 1; harmonic <= 16; harmonic++) {
      const center = pitch * harmonic;
      const weight = vowel.reduce((sum, target, index) => {
        const offset = (center - target) / (180 + 90 * index);
        return sum + Math.exp(-(offset ** 2));
      }, 0);
      voice += Math.sin(harmonic * phase) * weight / (harmonic ** 0.65);
    }
    const envelope = Math.min(1, x * 13) * (1 - x) ** 1.5;
    return envelope * (0.13 * voice + 0.27 * air + 0.021 * breath);
  });
}

const combatFoley = {
  swing: { seconds: 0.61, center: 0.24, width: 0.105, sweep: 0.64, knocks: [[0.31, 433, 0.09, 52]] },
  hit: { seconds: 0.64, center: 0.16, width: 0.054, sweep: 0.23, knocks: [[0.22, 138, 0.39, 20], [0.24, 750, 0.1, 30]] },
  damage: { seconds: 0.79, center: 0.32, width: 0.09, sweep: 0.13, knocks: [[0.16, 75, 0.52, 15], [0.28, 104, 0.19, 18]] },
  dodge: { seconds: 0.69, center: 0.18, width: 0.065, sweep: 0.45, knocks: [[0.34, 187, 0.12, 26], [0.44, 150, 0.085, 28]] },
  block: { seconds: 0.72, center: 0.18, width: 0.042, sweep: 0.15, knocks: [[0.19, 1033, 0.32, 12], [0.205, 282, 0.19, 22]] },
  dice: { seconds: 0.57, center: 0.17, width: 0.12, sweep: 0.06, knocks: [[0.08, 615, 0.18, 75], [0.17, 730, 0.13, 60], [0.26, 527, 0.16, 74], [0.37, 842, 0.105, 64], [0.43, 912, 0.15, 70]] }
};

for (const [index, [name, { seconds, center, width, sweep, knocks }]] of Object.entries(combatFoley).entries()) {
  const noise = noiseSource(3927 + index * 369);
  let mids = 0;
  await wav(`event-${name}`, seconds, t => {
    const sample = noise();
    mids = 0.82 * mids + 0.18 * sample;
    const air = (sample * 0.42 + mids * 0.58) * Math.exp(-(((t - center) / width) ** 2)) * sweep;
    return knocks.reduce((level, [time, frequency, intensity, damping]) => {
      const age = t - time;
      if (age < 0) return level;
      const ring = Math.sin(tau * frequency * age) + 0.25 * Math.sin(tau * 2.71 * frequency * age);
      return level + intensity * Math.min(1, age * 460) * Math.exp(-age * damping) * (0.72 * ring + 0.28 * sample);
    }, air);
  });
}
