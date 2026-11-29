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
  { id: 10, air: .34, ripple: .035, ticks: .058, base: 155.56, notes: [0, 5, 9, 7] },
  { id: 11, air: .18, ripple: .01, ticks: .035, base: 146.83, notes: [0, 3, 8, 7], effect: 'stable' },
  { id: 12, air: .3, ripple: .012, ticks: .022, base: 110, notes: [0, 2, 6, 7], effect: 'carriage' },
  { id: 13, air: .39, ripple: .016, ticks: .02, base: 196, notes: [0, 5, 12, 9] },
  { id: 14, air: .28, ripple: .02, ticks: .018, base: 82.41, notes: [0, 1, 5, 6], effect: 'growl' },
  { id: 15, air: .34, ripple: .023, ticks: .04, base: 130.81, notes: [0, 7, 11, 3] },
  { id: 16, air: .44, ripple: .01, ticks: .035, base: 110, notes: [0, 3, 5, 1], effect: 'gallop',
    times: [.18, .33, .44, .74, .87, .97, 1.2, 1.30, 1.37, 1.57, 1.66, 1.72, 1.90, 1.97, 2.03] },
  { id: 17, air: .78, ripple: .007, ticks: .015, base: 98, notes: [0, 6, 5, 1], effect: 'wings' },
  { id: 18, air: .20, ripple: .46, ticks: .035, base: 116.54, notes: [0, 2, 8, 5], effect: 'march' },
  { id: 19, air: .51, ripple: .016, ticks: .019, base: 123.47, notes: [0, 3, 6, 10] },
  { id: 20, air: .12, ripple: .01, ticks: .04, base: 164.81, notes: [0, 4, 7, 2] },
  { id: 21, air: .29, ripple: .62, ticks: .055, base: 110, notes: [0, 3, 8, 5], effect: 'ford', times: [.27, .82, 1.11, 1.73] },
  { id: 22, air: .43, ripple: .02, ticks: .015, base: 123.47, notes: [0, 1, 7, 3], effect: 'snap', times: [.67, .79, .97] },
  { id: 23, air: .11, ripple: .07, ticks: .025, base: 92.5, notes: [0, 1, 5, 8] },
  { id: 24, air: .6, ripple: .018, ticks: .045, base: 130.81, notes: [0, 2, 7, 5], effect: 'carriage' },
  { id: 25, air: .36, ripple: .02, ticks: .04, base: 146.83, notes: [0, 7, 3, 12], effect: 'tiles', times: [.25, .35, .49, .74, 1.02] },
  { id: 26, air: .13, ripple: .07, ticks: .032, base: 98, notes: [0, 2, 6, 9] },
  { id: 27, air: .19, ripple: .027, ticks: .03, base: 138.59, notes: [0, 3, 7, 6], effect: 'murmur' },
  { id: 28, air: .31, ripple: .025, ticks: .017, base: 174.61, notes: [0, 4, 7, 9] },
  { id: 29, air: .65, ripple: .58, ticks: .022, base: 82.41, notes: [0, 1, 6, 8], effect: 'howl' },
  { id: 30, air: .38, ripple: .014, ticks: .057, base: 103.83, notes: [0, 2, 7, 1], effect: 'wagon' },
  { id: 31, air: .23, ripple: .032, ticks: .033, base: 146.83, notes: [0, 5, 3, 7] },
  { id: 32, air: .49, ripple: .01, ticks: .019, base: 116.54, notes: [0, 5, 6, 10] },
  { id: 33, air: .08, ripple: .023, ticks: .029, base: 155.56, notes: [0, 7, 10, 2], effect: 'coins', times: [.53, .68, .93, 1.07] },
  { id: 34, air: .71, ripple: .01, ticks: .023, base: 87.31, notes: [0, 6, 1, 8], effect: 'howl' },
  { id: 35, air: .37, ripple: .022, ticks: .026, base: 164.81, notes: [0, 3, 9, 7] }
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
  if (scene.effect === 'growl') {
    let throat = 0;
    return t => {
      throat += (random() - throat) * .036;
      const age = Math.max(0, t - .28);
      const swell = Math.min(1, age / .19) * Math.exp(-2 * age);
      const pitch = tau * (76 * age - 9 * age ** 2 + .07 * Math.sin(tau * 9 * age));
      return swell * (.24 * Math.sin(pitch) + .17 * Math.sin(pitch * 2) + .5 * throat);
    };
  }
  if (scene.effect === 'howl') {
    let breath = 0;
    const high = scene.id === 29 ? 254 : 306;
    return t => {
      breath += (random() - breath) * .035;
      const age = Math.max(0, t - .17);
      const sweep = tau * (high * age - 54 * age ** 2 + .09 * Math.sin(tau * (6.3 + scene.id / 100) * age));
      const envelope = Math.min(1, age * 4) * Math.exp(-1.73 * age);
      return envelope * (.23 * Math.sin(sweep) + .11 * Math.sin(sweep * 1.67) + .38 * breath);
    };
  }
  if (['stable', 'carriage', 'wings', 'march', 'murmur', 'wagon'].includes(scene.effect)) {
    let low = 0;
    return t => {
      const sample = random();
      low += (sample - low) * .065;
      const puff = (at, width) => Math.exp(-(((t - at) / width) ** 2));
      const knock = (at, tone, decay) => {
        const age = t - at;
        return age <= 0 ? 0 : Math.exp(-age * decay) * (.56 * Math.sin(tau * tone * age) + .38 * (sample - low));
      };
      switch (scene.effect) {
        case 'stable':
          return .17 * puff(.27, .15) * Math.sin(tau * (570 * t - 180 * t * t)) +
            (sample - low) * (.105 * puff(.72, .11) + .086 * puff(1.01, .14)) + .17 * knock(.47, 103, 19);
        case 'carriage': {
          const murmur = puff(.92, .27) * (.55 + .45 * Math.sin(tau * 3.9 * t)) * Math.sin(tau * (131 * t + .3 * Math.sin(tau * 1.1 * t)));
          if (scene.id === 24) return .26 * knock(.19, 75, 13) + .24 * knock(.54, 118, 15) + .1 * puff(1.09, .29) * (sample - low);
          return .53 * knock(.18, 94, 20) + .07 * murmur + .18 * knock(1.53, 198, 15) +
            .078 * puff(1.73, .14) * Math.sin(tau * (506 * t - 60 * t * t));
        }
        case 'wings':
          return [.31, .82, 1.39, 1.87].reduce((sum, at, index) =>
            sum + puff(at, .115 + index * .009) * (.85 * low + .095 * (sample - low)) * (1 - index * .12), 0);
        case 'murmur':
          return .12 * puff(.76, .37) * (low + .31 * Math.sin(tau * (108 * t + .54 * Math.sin(tau * 1.3 * t)))) +
            .09 * puff(1.48, .24) * (low + .25 * Math.sin(tau * (128 * t + .33 * Math.sin(tau * 1.9 * t))));
        case 'wagon':
          return (.27 * puff(.3, .114) + .21 * puff(.63, .14)) * (low + .19 * sample) +
            .45 * knock(1.22, 104, 16) + .33 * knock(1.30, 317, 19) + .25 * knock(1.52, 83, 11);
        default:
          return [.32, .63, 1.01, 1.29, 1.66].reduce((sum, at, index) =>
            sum + (.13 - index * .017) * knock(at, 73 + index * 2, 11) + .03 * low * puff(at + .1, .15), 0);
      }
    };
  }
  const colors = { embers: [620, 29, .45], branch: [193, 19, .32], stone: [102, 10, .22], wood: [172, 7, .18],
    ford: [412, 14, .6], gallop: [74, 15, .21], crowd: [88, 23, .28], snap: [458, 41, .39],
    tiles: [205, 20, .33], coins: [1820, 18, .055] };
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
