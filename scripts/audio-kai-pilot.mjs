import { calderoAudioScenes } from './caldero-audio-scenes.mjs';
import { junglaAudioScenes } from './jungla-audio-scenes.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
import { fuegoAudioScenes } from './fuego-audio-scenes.mjs';
import { castilloAudioScenes } from './castillo-audio-scenes.mjs';
import { kalteAudioScenes } from './kalte-audio-scenes.mjs';
import { abismoAudioScenes } from './abismo-audio-scenes.mjs';
import { desiertoAudioScenes } from './desierto-audio-scenes.mjs';
import { piedraAudioScenes } from './piedra-audio-scenes.mjs';
import { torgarAudioScenes } from './torgar-audio-scenes.mjs';
import { tiempoAudioScenes } from './tiempo-audio-scenes.mjs';
import { senoresAudioScenes } from './senores-audio-scenes.mjs';

const sampleRate = 22050;
const tau = Math.PI * 2;
const args = process.argv.slice(2);
const volume = args[0]?.startsWith('ls-') ? args.shift() : 'ls-1';
if (!/^ls-(?:[1-9]|1[0-2])$/u.test(volume)) throw new Error('Indica un volumen entre ls-1 y ls-12.');
const draft = args[0] === '--draft';
if (draft) args.shift();
const stage = draft ? '.private/audio-drafts' : 'media/scenes';
const output = new URL(`../${stage}/${volume}/`, import.meta.url);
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
  { id: 35, air: .37, ripple: .022, ticks: .026, base: 164.81, notes: [0, 3, 9, 7] },
  { id: 36, air: .57, ripple: .01, ticks: .028, base: 110, notes: [0, 3, 6, 9], effect: 'ladder' },
  { id: 37, air: .31, ripple: .016, ticks: .038, base: 130.81, notes: [0, 7, 5, 2] },
  { id: 38, air: .22, ripple: .82, ticks: .064, base: 174.61, notes: [0, 7, 12, 4], effect: 'ford', times: [.25, .61, .94, 1.41, 1.7] },
  { id: 39, air: .17, ripple: .022, ticks: .044, base: 155.56, notes: [0, 5, 9, 3], effect: 'branch', times: [.34, .47, .97, 1.1] },
  { id: 40, air: .29, ripple: .045, ticks: .022, base: 123.47, notes: [0, 1, 7, 5] },
  { id: 41, air: .51, ripple: .65, ticks: .023, base: 98, notes: [0, 6, 2, 5], effect: 'river-riders' },
  { id: 42, air: .28, ripple: .019, ticks: .028, base: 185, notes: [0, 7, 5, 9] },
  { id: 43, air: .18, ripple: .027, ticks: .019, base: 73.42, notes: [0, 1, 6, 3], effect: 'growl' },
  { id: 44, air: .66, ripple: .008, ticks: .053, base: 103.83, notes: [0, 5, 2, 1], effect: 'scree' },
  { id: 45, air: .27, ripple: .014, ticks: .033, base: 116.54, notes: [0, 3, 7, 6] },
  { id: 46, air: .33, ripple: .52, ticks: .022, base: 146.83, notes: [0, 2, 9, 7] },
  { id: 47, air: .82, ripple: .004, ticks: .022, base: 92.5, notes: [0, 8, 7, 1], effect: 'wings' },
  { id: 48, air: .17, ripple: .008, ticks: .011, base: 82.41, notes: [0, 1, 6, 10] },
  { id: 49, air: .11, ripple: .028, ticks: .047, base: 130.81, notes: [0, 1, 7, 8], effect: 'stone', times: [.7, .97, 1.27] },
  { id: 50, air: .61, ripple: .006, ticks: .018, base: 87.31, notes: [0, 6, 2, 3], effect: 'distant-clamor' },
  { id: 51, air: .54, ripple: .48, ticks: .023, base: 103.83, notes: [0, 3, 7, 5], effect: 'distant-clamor' },
  { id: 52, air: .19, ripple: .031, ticks: .018, base: 116.54, notes: [0, 1, 3, 8], effect: 'forest-calls' },
  { id: 53, air: .31, ripple: .011, ticks: .02, base: 82.41, notes: [0, 3, 1, 0], effect: 'tumble', times: [.3, .47, .72, 1.27] },
  { id: 54, air: .48, ripple: .008, ticks: .034, base: 92.5, notes: [0, 2, 6, 1], effect: 'tumble', times: [.13, .25, .81, 1.19, 1.36] },
  { id: 55, air: .28, ripple: .018, ticks: .021, base: 130.81, notes: [0, 3, 8, 7], effect: 'tumble', times: [.34, .6, 1.33] },
  { id: 56, air: .58, ripple: .02, ticks: .018, base: 146.83, notes: [0, 8, 7, 3], effect: 'caw' },
  { id: 57, air: .08, ripple: .012, ticks: .019, base: 185, notes: [0, 4, 7, 9] },
  { id: 58, air: .64, ripple: .009, ticks: .02, base: 98, notes: [0, 5, 8, 2], effect: 'howl' },
  { id: 59, air: .08, ripple: .11, ticks: .081, base: 110, notes: [0, 5, 6, 9], effect: 'stone', times: [.29, .77, 1.27, 1.65] },
  { id: 60, air: .04, ripple: .006, ticks: .005, base: 73.42, notes: [0, 1, 3, 2], musicLevel: .22 },
  { id: 61, air: .43, ripple: .72, ticks: .031, base: 164.81, notes: [0, 4, 7, 12], effect: 'gate-cheers' },
  { id: 62, air: .27, ripple: .017, ticks: .035, base: 155.56, notes: [0, 3, 5, 2], effect: 'coins', times: [.51, .57, .62, .79, 1.14, 1.29] },
  { id: 63, air: .24, ripple: .019, ticks: .032, base: 123.47, notes: [0, 6, 7, 2], effect: 'rough-shout' },
  { id: 64, air: .54, ripple: .014, ticks: .028, base: 110, notes: [0, 7, 6, 1], effect: 'caw-pack' },
  { id: 65, air: .13, ripple: .018, ticks: .013, base: 87.31, notes: [0, 1, 6, 7], musicLevel: .53 },
  { id: 66, air: .22, ripple: .009, ticks: .03, base: 146.83, notes: [0, 2, 7, 9], effect: 'hall-steps' },
  { id: 67, air: .24, ripple: .08, ticks: .037, base: 123.47, motifGap: .12, notes: [0, 6, 7, 4] },
  { id: 68, air: .32, ripple: .014, ticks: .019, base: 155.56, notes: [0, 4, 7, 2] },
  { id: 69, air: .36, ripple: .018, ticks: .024, base: 164.81, notes: [0, 7, 9, 12] },
  { id: 70, air: .33, ripple: .61, ticks: .04, base: 130.81, notes: [0, 5, 7, 9] },
  { id: 71, air: .09, ripple: .082, ticks: .043, base: 92.5, notes: [0, 1, 6, 8], effect: 'tumble', times: [.17, .31, .36, .84] },
  { id: 72, air: .28, ripple: .02, ticks: .022, base: 82.41, notes: [0, 3, 6, 1], effect: 'growl' },
  { id: 73, air: .23, ripple: .53, ticks: .015, base: 116.54, notes: [0, 1, 7, 6] },
  { id: 74, air: .49, ripple: .011, ticks: .032, base: 98, notes: [0, 8, 5, 3], effect: 'wing-landing' },
  { id: 75, air: .52, ripple: .62, ticks: .027, base: 110, notes: [0, 2, 6, 5], effect: 'river-riders' },
  { id: 76, air: .27, ripple: .009, ticks: .018, base: 174.61, notes: [0, 3, 9, 7], effect: 'hot-stone' },
  { id: 77, air: .38, ripple: .013, ticks: .012, base: 146.83, motifGap: .15, notes: [0, 2, 9, 12], effect: 'cloth', times: [.57, .7, 1.18] },
  { id: 78, air: .67, ripple: .006, ticks: .022, base: 103.83, notes: [0, 3, 8, 6], effect: 'carriage' },
  { id: 79, air: .41, ripple: .8, ticks: .037, base: 155.56, notes: [0, 7, 5, 9] },
  { id: 80, air: .34, ripple: .017, ticks: .07, base: 123.47, notes: [0, 1, 6, 8], effect: 'street-rush' },
  { id: 81, air: .35, ripple: .013, ticks: .035, base: 138.59, notes: [0, 3, 7, 9], effect: 'gallop', times: [.27, .51, .62, .9, 1.04, 1.18, 1.44, 1.55, 1.72] },
  { id: 82, air: .38, ripple: .42, ticks: .019, base: 98, notes: [0, 3, 7, 2], effect: 'distant-clamor', musicLevel: .59 },
  { id: 83, air: .33, ripple: .55, ticks: .047, base: 116.54, notes: [0, 6, 5, 8], effect: 'rough-shout' },
  { id: 84, air: .58, ripple: .21, ticks: .059, base: 87.31, notes: [0, 1, 8, 5], effect: 'ditch' },
  { id: 85, air: .24, ripple: .012, ticks: .017, base: 92.5, notes: [0, 3, 6, 1], effect: 'wing-landing' },
  { id: 86, air: .29, ripple: .018, ticks: .022, base: 174.61, motifGap: .18, notes: [0, 7, 12, 11] },
  { id: 87, air: .16, ripple: .066, ticks: .032, base: 110, motifGap: .21, notes: [0, 2, 6, 4], effect: 'granite-door' },
  { id: 88, air: .19, ripple: .015, ticks: .018, base: 130.81, notes: [0, 3, 5, 7], musicLevel: .54 },
  { id: 89, air: .78, ripple: .008, ticks: .022, base: 103.83, motifGap: .24, notes: [0, 3, 8, 10], effect: 'scree' },
  { id: 90, air: .16, ripple: .006, ticks: .009, base: 146.83, notes: [0, 7, 3, 2], musicLevel: .55 },
  { id: 91, air: .12, ripple: .018, ticks: .029, base: 155.56, notes: [0, 3, 6, 8], effect: 'small-bark' },
  { id: 92, air: .48, ripple: .026, ticks: .037, base: 116.54, notes: [0, 8, 6, 3], effect: 'branch', times: [.13, .22, .32, .61, .9, 1.03, 1.23, 1.51] },
  { id: 93, air: .27, ripple: .02, ticks: .04, base: 82.41, motifGap: .27, notes: [0, 1, 6, 4], effect: 'collapse' },
  { id: 94, air: .09, ripple: .009, ticks: .029, base: 146.83, notes: [0, 4, 7, 2], effect: 'coins', times: [.32, .39, .47, .59, .73, .85, 1.37] },
  { id: 95, air: .31, ripple: .057, ticks: .022, base: 164.81, notes: [0, 2, 5, 9] },
  { id: 96, air: .21, ripple: .072, ticks: .023, base: 98, notes: [0, 1, 5, 8], effect: 'forest-calls' },
  { id: 97, air: .46, ripple: .55, ticks: .023, base: 87.31, notes: [0, 6, 3, 7], effect: 'bridge-clamor' },
  { id: 98, air: .19, ripple: .011, ticks: .031, base: 146.83, notes: [0, 7, 9, 12], effect: 'gate-bell' },
  { id: 99, air: .66, ripple: .006, ticks: .018, base: 103.83, notes: [0, 1, 6, 8], effect: 'ditch' },
  { id: 100, air: .1, ripple: .068, ticks: .038, base: 82.41, notes: [0, 3, 10, 7], effect: 'hum' },
  { id: 101, air: .21, ripple: .008, ticks: .012, base: 110, notes: [0, 1, 5, 3], musicLevel: .47 },
  { id: 102, air: .23, ripple: .017, ticks: .016, base: 73.42, notes: [0, 3, 6, 2], musicLevel: .62 },
  { id: 103, air: .38, ripple: .024, ticks: .023, base: 164.81, notes: [0, 2, 7, 5] },
  { id: 104, air: .055, ripple: .13, ticks: .065, base: 92.5, notes: [0, 1, 8, 5] },
  { id: 105, air: .23, ripple: .014, ticks: .019, base: 155.56, notes: [0, 5, 9, 7], musicLevel: .63 },
  { id: 106, air: .31, ripple: .91, ticks: .084, base: 130.81, notes: [0, 2, 7, 12] },
  { id: 107, air: .16, ripple: .071, ticks: .033, base: 82.41, notes: [0, 6, 7, 1], effect: 'grille' },
  { id: 108, air: .51, ripple: .01, ticks: .024, base: 73.42, notes: [0, 3, 1, 0], effect: 'roof-collapse', musicLevel: .38 },
  { id: 109, air: .07, ripple: .01, ticks: .024, base: 164.81, notes: [0, 4, 7, 9], musicLevel: .51 },
  { id: 110, air: .39, ripple: .011, ticks: .024, base: 123.47, notes: [0, 5, 8, 3], effect: 'stone-miss' },
  { id: 111, air: .29, ripple: .021, ticks: .021, base: 138.59, notes: [0, 5, 7, 2] },
  { id: 112, air: .14, ripple: .049, ticks: .027, base: 87.31, notes: [0, 1, 10, 6], effect: 'cave-disturbance' },
  { id: 113, air: .23, ripple: .015, ticks: .036, base: 174.61, notes: [0, 4, 7, 12], effect: 'cloth', times: [.62, .84, 1.27] },
  { id: 114, air: .45, ripple: .45, ticks: .022, base: 103.83, notes: [0, 5, 8, 7], effect: 'wings' },
  { id: 115, air: .09, ripple: .009, ticks: .032, base: 155.56, notes: [0, 4, 9, 7], effect: 'embers', times: [.13, .32, .52, .88, 1.35, 1.59] },
  { id: 116, air: .41, ripple: .67, ticks: .066, base: 98, notes: [0, 1, 6, 3], effect: 'river-escape' },
  { id: 117, air: .19, ripple: .022, ticks: .014, base: 110, notes: [0, 3, 5, 2], musicLevel: .54 },
  { id: 118, air: .54, ripple: .006, ticks: .024, base: 146.83, notes: [0, 5, 9, 12], effect: 'gallop', times: [.17, .27, .34, .68, .77, .83, 1.13, 1.22, 1.30, 1.62, 1.70, 1.78] },
  { id: 119, air: .48, ripple: .015, ticks: .026, base: 123.47, notes: [0, 3, 6, 1], effect: 'branch', times: [.21, .32, .46, .73, 1.37, 1.56] },
  { id: 120, air: .74, ripple: .008, ticks: .019, base: 92.5, notes: [0, 1, 5, 8], effect: 'wagon-and-wings' },
  { id: 121, air: .27, ripple: .012, ticks: .016, base: 130.81, notes: [0, 2, 6, 9], musicLevel: .57 },
  { id: 122, air: .22, ripple: .025, ticks: .032, base: 164.81, motifGap: .30, notes: [0, 2, 7, 11], effect: 'horse-breath' },
  { id: 123, air: .22, ripple: .051, ticks: .034, base: 82.41, notes: [0, 1, 5, 6], effect: 'hot-stone' },
  { id: 124, air: .08, ripple: .062, ticks: .062, base: 146.83, notes: [0, 4, 9, 11], effect: 'coins', times: [.37, .42, .54, .66, .97, 1.41] },
  { id: 125, air: .47, ripple: .009, ticks: .023, base: 116.54, notes: [0, 3, 9, 6] },
  { id: 126, air: .34, ripple: .011, ticks: .02, base: 110, motifGap: .101, notes: [0, 5, 8, 12], effect: 'gallop', times: [.23, .32, .41, .7, .79, .9, 1.17, 1.27, 1.37] },
  { id: 127, air: .53, ripple: .025, ticks: .018, base: 82.41, motifGap: .102, notes: [0, 1, 7, 3], effect: 'growl' },
  { id: 128, air: .44, ripple: .015, ticks: .034, base: 98, motifGap: .103, notes: [0, 3, 8, 7], effect: 'embers', times: [.22, .31, .39, .57, .81, .95, 1.23, 1.5, 1.69] },
  { id: 129, air: .19, ripple: .019, ticks: .063, base: 146.83, motifGap: .104, notes: [0, 7, 12, 4], effect: 'gate-cheers' },
  { id: 130, air: .24, ripple: .034, ticks: .036, base: 164.81, motifGap: .105, notes: [0, 4, 7, 9], musicLevel: .59 },
  { id: 131, air: .56, ripple: .074, ticks: .029, base: 87.31, motifGap: .106, notes: [0, 2, 6, 8], effect: 'thunder' },
  { id: 132, air: .11, ripple: .006, ticks: .019, base: 155.56, motifGap: .107, notes: [0, 4, 11, 9], effect: 'carriage-door' },
  { id: 133, air: .15, ripple: .034, ticks: .036, base: 92.5, motifGap: .108, notes: [0, 1, 8, 6], effect: 'collapse' },
  { id: 134, air: .43, ripple: .012, ticks: .027, base: 130.81, motifGap: .109, notes: [0, 2, 7, 5] },
  { id: 135, air: .46, ripple: .69, ticks: .033, base: 103.83, motifGap: .110, notes: [0, 2, 9, 7], musicLevel: .67 },
  { id: 136, air: .66, ripple: .007, ticks: .041, base: 110, motifGap: .111, notes: [0, 3, 6, 8], effect: 'rough-shout' },
  { id: 137, air: .11, ripple: .097, ticks: .045, base: 123.47, motifGap: .112, notes: [0, 4, 9, 7], effect: 'gems' },
  { id: 138, air: .43, ripple: .016, ticks: .022, base: 116.54, motifGap: .113, notes: [0, 1, 5, 7] },
  { id: 139, air: .16, ripple: .023, ticks: .069, base: 146.83, motifGap: .114, notes: [0, 5, 9, 7], effect: 'murmur' },
  { id: 140, air: .58, ripple: .012, ticks: .032, base: 155.56, motifGap: .115, notes: [0, 5, 7, 12], musicLevel: .72 },
  { id: 141, air: .51, ripple: .021, ticks: .032, base: 116.54, motifGap: .116, notes: [0, 3, 8, 5] },
  { id: 142, air: .62, ripple: .17, ticks: .031, base: 110, motifGap: .117, notes: [0, 5, 8, 12] },
  { id: 143, air: .4, ripple: .013, ticks: .035, base: 146.83, motifGap: .118, notes: [0, 4, 7, 12], effect: 'gallop', times: [.19, .28, .37, .46, .79, .88, .96, 1.04, 1.41, 1.49, 1.58, 1.66] },
  { id: 144, air: .23, ripple: .019, ticks: .07, base: 98, motifGap: .119, notes: [0, 1, 6, 10], effect: 'wagon-panic' },
  { id: 145, air: .28, ripple: .004, ticks: .008, base: 73.42, motifGap: .121, notes: [0, 1, 5, 3], effect: 'tumble', times: [.21, .48, .62, .95] },
  { id: 146, air: .52, ripple: .009, ticks: .023, base: 87.31, motifGap: .122, notes: [0, 1, 6, 3], effect: 'unseated' },
  { id: 147, air: .29, ripple: .039, ticks: .037, base: 164.81, motifGap: .123, notes: [0, 5, 9, 7], musicLevel: .63 },
  { id: 148, air: .19, ripple: .011, ticks: .028, base: 103.83, motifGap: .124, notes: [0, 3, 7, 10], effect: 'farm-door' },
  { id: 149, air: .23, ripple: .015, ticks: .034, base: 130.81, motifGap: .125, notes: [0, 3, 7, 9], musicLevel: .52 },
  { id: 150, air: .09, ripple: .011, ticks: .046, base: 174.61, motifGap: .126, notes: [0, 4, 7, 14], musicLevel: .58 },
  { id: 151, air: .13, ripple: .014, ticks: .021, base: 82.41, motifGap: .127, notes: [0, 2, 8, 3] },
  { id: 152, air: .087, ripple: .008, ticks: .032, base: 146.83, motifGap: .128, notes: [0, 4, 9, 11], effect: 'drawer' },
  { id: 153, air: .57, ripple: .138, ticks: .02, base: 123.47, motifGap: .129, notes: [0, 5, 10, 12] },
  { id: 154, air: .13, ripple: .034, ticks: .011, base: 65.41, motifGap: .131, notes: [0, 1, 6, 5], effect: 'tumble', times: [.39, .71, 1.03, 1.59], musicLevel: .47 },
  { id: 155, air: .39, ripple: .039, ticks: .039, base: 155.56, motifGap: .132, notes: [0, 4, 7, 11], effect: 'voices-fade' },
  { id: 156, air: .56, ripple: .57, ticks: .051, base: 87.31, motifGap: .134, notes: [0, 1, 6, 3], effect: 'bank-splash' },
  { id: 157, air: .39, ripple: .031, ticks: .038, base: 130.81, motifGap: .135, notes: [0, 4, 8, 11], effect: 'murmur' },
  { id: 158, air: .18, ripple: .022, ticks: .054, base: 98, motifGap: .136, notes: [0, 2, 8, 6], effect: 'bolt-hit' },
  { id: 159, air: .12, ripple: .009, ticks: .021, base: 116.54, motifGap: .137, notes: [0, 3, 7, 5], effect: 'snap', times: [.37] },
  { id: 160, air: .59, ripple: .011, ticks: .025, base: 92.5, motifGap: .138, notes: [0, 1, 7, 3] },
  { id: 161, air: .14, ripple: .034, ticks: .061, base: 110, motifGap: .139, notes: [0, 2, 6, 9], effect: 'grille' },
  { id: 162, air: .35, ripple: .015, ticks: .023, base: 82.41, motifGap: .141, notes: [0, 1, 6, 10], effect: 'cloth', times: [.32, .5, .95, 1.16, 1.63] },
  { id: 163, air: .43, ripple: .78, ticks: .033, base: 103.83, motifGap: .142, notes: [0, 3, 8, 11], effect: 'river-escape' },
  { id: 164, air: .09, ripple: .008, ticks: .017, base: 155.56, motifGap: .143, notes: [0, 4, 9, 12], effect: 'bottles' },
  { id: 165, air: .078, ripple: .014, ticks: .018, base: 138.59, motifGap: .144, notes: [0, 3, 8, 7], effect: 'voices-fade', musicLevel: .55 },
  { id: 166, air: .24, ripple: .019, ticks: .037, base: 73.42, motifGap: .145, notes: [0, 1, 5, 8], effect: 'hum' },
  { id: 167, air: .39, ripple: .028, ticks: .031, base: 130.81, motifGap: .146, notes: [0, 2, 8, 5] },
  { id: 168, air: .67, ripple: .011, ticks: .025, base: 116.54, motifGap: .147, notes: [0, 3, 7, 10], effect: 'murmur' },
  { id: 169, air: .18, ripple: .047, ticks: .059, base: 87.31, motifGap: .148, notes: [0, 1, 6, 5], effect: 'crypt-wings' },
  { id: 170, air: .16, ripple: .043, ticks: .062, base: 82.41, motifGap: .149, notes: [0, 2, 6, 4], effect: 'tumble', times: [.52, .78, 1.17] },
  { id: 171, air: .57, ripple: .012, ticks: .025, base: 98, motifGap: .33, notes: [0, 1, 6, 4], effect: 'wing-landing' },
  { id: 172, air: .37, ripple: .57, ticks: .027, base: 92.5, motifGap: .155, notes: [0, 1, 7, 6], effect: 'wagon-and-wings' },
  { id: 173, air: .13, ripple: .064, ticks: .057, base: 87.31, notes: [0, 3, 6, 1], effect: 'collapse' },
  { id: 174, air: .63, ripple: .82, ticks: .05, base: 98, motifGap: .156, notes: [0, 2, 7, 5], effect: 'river-escape' },
  { id: 175, air: .55, ripple: .4, ticks: .037, base: 110, motifGap: .157, notes: [0, 3, 8, 6], effect: 'river-riders' },
  { id: 176, air: .39, ripple: .015, ticks: .027, base: 123.47, motifGap: .158, notes: [0, 2, 6, 9], musicLevel: .61 },
  { id: 177, air: .11, ripple: .006, ticks: .024, base: 146.83, motifGap: .159, notes: [0, 4, 7, 11], musicLevel: .57 },
  { id: 178, air: .29, ripple: .033, ticks: .035, base: 130.81, motifGap: .161, notes: [0, 3, 7, 10], musicLevel: .64 },
  { id: 179, air: .42, ripple: .012, ticks: .031, base: 98, motifGap: .162, notes: [0, 2, 8, 5] },
  { id: 180, air: .58, ripple: .01, ticks: .029, base: 110, motifGap: .163, notes: [0, 3, 6, 10] },
  { id: 181, air: .51, ripple: .015, ticks: .037, base: 87.31, motifGap: .164, notes: [0, 2, 5, 7], effect: 'unseated' },
  { id: 182, air: .45, ripple: .51, ticks: .041, base: 116.54, motifGap: .165, notes: [0, 1, 6, 8], effect: 'river-riders' },
  { id: 183, air: .34, ripple: .023, ticks: .033, base: 146.83, motifGap: .166, notes: [0, 4, 9, 12], musicLevel: .73 },
  { id: 184, air: .36, ripple: .02, ticks: .044, base: 130.81, motifGap: .167, notes: [0, 2, 7, 11], effect: 'wagon-brakes' },
  { id: 185, air: .13, ripple: .01, ticks: .014, base: 73.42, motifGap: .168, notes: [0, 1, 7, 4], effect: 'unseated', musicLevel: .5 },
  { id: 186, air: .45, ripple: .33, ticks: .036, base: 130.81, motifGap: .171, notes: [0, 2, 7, 11], effect: 'stream-reveal' },
  { id: 187, air: .35, ripple: .019, ticks: .044, base: 155.56, motifGap: .172, notes: [0, 3, 9, 5], effect: 'flee-critters' },
  { id: 188, air: .51, ripple: .012, ticks: .028, base: 87.31, motifGap: .173, notes: [0, 1, 6, 3], effect: 'wing-landing' },
  { id: 189, air: .43, ripple: .26, ticks: .048, base: 116.54, motifGap: .174, notes: [0, 5, 7, 10], musicLevel: .64 },
  { id: 190, air: .33, ripple: .57, ticks: .056, base: 130.81, motifGap: .175, notes: [0, 4, 9, 7] },
  { id: 191, air: .19, ripple: .014, ticks: .027, base: 98, motifGap: .176, notes: [0, 1, 6, 7], effect: 'curved-blade' },
  { id: 192, air: .64, ripple: .014, ticks: .021, base: 110, motifGap: .177, notes: [0, 3, 5, 9], effect: 'wagon-and-wings' },
  { id: 193, air: .37, ripple: .022, ticks: .03, base: 103.83, motifGap: .178, notes: [0, 2, 6, 8], effect: 'howl' },
  { id: 194, air: .28, ripple: .021, ticks: .056, base: 92.5, motifGap: .179, notes: [0, 1, 8, 7], effect: 'wagon-panic' },
  { id: 195, air: .27, ripple: .039, ticks: .045, base: 123.47, motifGap: .181, notes: [0, 3, 8, 5] },
  { id: 196, air: .1, ripple: .012, ticks: .028, base: 146.83, motifGap: .182, notes: [0, 5, 9, 7], effect: 'shelf' },
  { id: 197, air: .35, ripple: .59, ticks: .033, base: 116.54, motifGap: .183, notes: [0, 5, 10, 7], effect: 'oar' },
  { id: 198, air: .093, ripple: .01, ticks: .026, base: 103.83, motifGap: .184, notes: [0, 1, 6, 3], musicLevel: .55 },
  { id: 199, air: .12, ripple: .025, ticks: .037, base: 164.81, motifGap: .185, notes: [0, 4, 9, 11], musicLevel: .57 },
  { id: 200, air: .53, ripple: .011, ticks: .064, base: 130.81, motifGap: .186, notes: [0, 4, 7, 12], effect: 'river-riders' },
  { id: 201, air: .27, ripple: .038, ticks: .076, base: 146.83, motifGap: .192, notes: [0, 2, 9, 7] },
  { id: 202, air: .58, ripple: .012, ticks: .066, base: 174.61, motifGap: .193, notes: [0, 5, 9, 7], effect: 'gallop', times: [.25, .37, .65, .76, 1.06, 1.2, 1.54, 1.65] },
  { id: 203, air: .12, ripple: .009, ticks: .031, base: 77.78, motifGap: .194, notes: [0, 1, 6, 2], effect: 'bolt-hit' },
  { id: 204, air: .34, ripple: .41, ticks: .036, base: 116.54, motifGap: .195, notes: [0, 3, 7, 10] },
  { id: 205, air: .47, ripple: .013, ticks: .025, base: 103.83, motifGap: .169, notes: [0, 1, 6, 5], effect: 'catch' },
  { id: 206, air: .52, ripple: .019, ticks: .052, base: 164.81, motifGap: .196, notes: [0, 4, 9, 11] },
  { id: 207, air: .42, ripple: .48, ticks: .072, base: 146.83, motifGap: .197, notes: [0, 5, 7, 9], effect: 'murmur' },
  { id: 208, air: .39, ripple: .011, ticks: .052, base: 98, motifGap: .187, notes: [0, 1, 8, 3] },
  { id: 209, air: .19, ripple: .08, ticks: .018, base: 82.41, motifGap: .198, notes: [0, 6, 7, 2], effect: 'stone', times: [.19, .42, .48, .59, .76, 1.23] },
  { id: 210, air: .11, ripple: .008, ticks: .042, base: 138.59, motifGap: .199, notes: [0, 3, 8, 13], effect: 'wood', times: [.23, 1.13, 1.46] },
  { id: 211, air: .18, ripple: .065, ticks: .008, base: 92.5, motifGap: .201, notes: [0, 3, 6, 14] },
  { id: 212, air: .17, ripple: .31, ticks: .022, base: 196, motifGap: .202, notes: [0, 4, 7, 14], effect: 'ford', times: [.21, .29, .34, .43, .49, .64, .88] },
  { id: 213, air: .63, ripple: .013, ticks: .011, base: 103.83, motifGap: .203, notes: [0, 2, 6, 9], effect: 'caw' },
  { id: 214, air: .28, ripple: .009, ticks: .087, base: 123.47, motifGap: .204, notes: [0, 3, 5, 8] },
  { id: 215, air: .49, ripple: .02, ticks: .027, base: 110, motifGap: .205, notes: [0, 3, 6, 8] },
  { id: 216, air: .25, ripple: .044, ticks: .043, base: 146.83, motifGap: .212, notes: [0, 4, 7, 9] },
  { id: 217, air: .32, ripple: .012, ticks: .039, base: 110, motifGap: .213, notes: [0, 1, 6, 10] },
  { id: 218, air: .44, ripple: .023, ticks: .035, base: 98, motifGap: .214, notes: [0, 1, 5, 8], effect: 'caw-pack' },
  { id: 219, air: .14, ripple: .047, ticks: .005, base: 65.41, motifGap: .215, notes: [0, 1, 6, 0], effect: 'tumble', times: [.21, .29, .42, .62, .77, 1.15] },
  { id: 220, air: .25, ripple: .008, ticks: .053, base: 123.47, motifGap: .216, notes: [0, 3, 5, 6], effect: 'blade-draw' },
  { id: 221, air: .54, ripple: .011, ticks: .038, base: 103.83, motifGap: .217, notes: [0, 5, 6, 8], effect: 'wood', times: [.15, .38, .78, 1.19, 1.47] },
  { id: 222, air: .29, ripple: .028, ticks: .09, base: 164.81, motifGap: .218, notes: [0, 2, 5, 11] },
  { id: 223, air: .44, ripple: .67, ticks: .026, base: 116.54, motifGap: .219, notes: [0, 3, 8, 10], effect: 'river-riders' },
  { id: 224, air: .67, ripple: .016, ticks: .013, base: 174.61, motifGap: .222, notes: [0, 4, 7, 14] },
  { id: 225, air: .23, ripple: .027, ticks: .084, base: 196, motifGap: .223, notes: [0, 2, 7, 12], effect: 'forest-calls' },
  { id: 226, air: .48, ripple: .005, ticks: .029, base: 82.41, motifGap: .224, notes: [0, 1, 4, 6], effect: 'scree' },
  { id: 227, air: .25, ripple: .48, ticks: .044, base: 92.5, motifGap: .225, notes: [0, 1, 6, 11], effect: 'marsh-hiss' },
  { id: 228, air: .29, ripple: .027, ticks: .072, base: 138.59, motifGap: .226, notes: [0, 2, 3, 8] },
  { id: 229, air: .57, ripple: .006, ticks: .036, base: 87.31, motifGap: .227, notes: [0, 1, 7, 13], effect: 'wings' },
  { id: 230, air: .51, ripple: .52, ticks: .013, base: 130.81, motifGap: .228, notes: [0, 5, 7, 10], effect: 'howl' },
  { id: 231, air: .12, ripple: .012, ticks: .077, base: 82.41, motifGap: .232, notes: [0, 1, 6, 8], effect: 'wood', times: [.15, .22, .34, .52, .7, .85] },
  { id: 232, air: .39, ripple: .021, ticks: .03, base: 103.83, motifGap: .233, notes: [0, 3, 6, 9] },
  { id: 233, air: .37, ripple: .025, ticks: .069, base: 146.83, motifGap: .234, notes: [0, 4, 7, 12], effect: 'stable' },
  { id: 234, air: .4, ripple: .016, ticks: .018, base: 73.42, motifGap: .188, notes: [0, 1, 5, 6], effect: 'tumble', times: [.25, .54, .72, 1.06, 1.4] },
  { id: 235, air: .51, ripple: .012, ticks: .045, base: 164.81, motifGap: .235, notes: [0, 2, 7, 10], effect: 'gallop', times: [.17, .29, .52, .66, .98, 1.1, 1.47, 1.61] },
  { id: 236, air: .15, ripple: .027, ticks: .021, base: 73.42, motifGap: .236, notes: [0, 1, 6, 11], effect: 'glass' },
  { id: 237, air: .27, ripple: .011, ticks: .069, base: 98, motifGap: .237, notes: [0, 2, 3, 9], effect: 'cloth', times: [.29, .67, 1.1, 1.4] },
  { id: 238, air: .36, ripple: .012, ticks: .053, base: 116.54, motifGap: .238, notes: [0, 3, 7, 11], effect: 'embers', times: [.21, .4, .47, .73, 1.36, 1.53] },
  { id: 239, air: .52, ripple: .012, ticks: .066, base: 130.81, motifGap: .239, notes: [0, 5, 7, 13], effect: 'wings' },
  { id: 240, air: .56, ripple: .009, ticks: .038, base: 138.59, motifGap: .241, notes: [0, 4, 7, 10] },
  { id: 241, air: .43, ripple: .01, ticks: .019, base: 87.31, motifGap: .242, notes: [0, 1, 7, 11], effect: 'bolt-hit' },
  { id: 242, air: .15, ripple: .037, ticks: .007, base: 77.78, motifGap: .243, notes: [0, 2, 6, 8], effect: 'stone', times: [.19, .34, .53, .79, 1.12] },
  { id: 243, air: .38, ripple: .015, ticks: .032, base: 110, motifGap: .244, notes: [0, 1, 4, 10], effect: 'scree' },
  { id: 244, air: .22, ripple: .063, ticks: .01, base: 92.5, motifGap: .245, notes: [0, 3, 8, 13] },
  { id: 245, air: .28, ripple: .73, ticks: .067, base: 123.47, motifGap: .151, notes: [0, 5, 7, 11], effect: 'bank-splash' },
  { id: 253, air: .5, ripple: .023, ticks: .032, base: 87.31, motifGap: .189, notes: [0, 1, 6, 7], effect: 'forest-calls' },
  { id: 258, air: .49, ripple: .015, ticks: .057, base: 130.81, motifGap: .152, notes: [0, 2, 9, 7], effect: 'branch', times: [.23, .39, .74, 1.14, 1.24, 1.63] },
  { id: 274, air: .42, ripple: .018, ticks: .031, base: 98, notes: [0, 2, 7, 3], effect: 'tumble', times: [.27, .4, .81, 1.31, 1.56] },
  { id: 277, air: .46, ripple: .01, ticks: .022, base: 98, notes: [0, 2, 5, 3], effect: 'cloth', times: [.38, 1.06] },
  { id: 285, air: .26, ripple: .013, ticks: .021, base: 103.83, notes: [0, 3, 9, 5], effect: 'marble-impact' },
  { id: 286, air: .54, ripple: .01, ticks: .016, base: 82.41, motifGap: .153, notes: [0, 1, 6, 3], effect: 'howl' },
  { id: 294, air: .35, ripple: .66, ticks: .042, base: 103.83, motifGap: .154, notes: [0, 4, 7, 9], effect: 'river-escape' },
  { id: 303, air: .57, ripple: .013, ticks: .036, base: 98, motifGap: .191, notes: [0, 3, 7, 8], effect: 'howl' },
  { id: 316, air: .36, ripple: .012, ticks: .027, base: 110, notes: [0, 5, 8, 9], effect: 'branch', times: [.19, .32, .81, 1.18, 1.31] },
  { id: 333, air: .56, ripple: .018, ticks: .051, base: 98, motifGap: .133, notes: [0, 1, 8, 7], effect: 'wings' },
  { id: 338, air: .61, ripple: .014, ticks: .034, base: 110, notes: [0, 5, 7, 2], effect: 'scree' },
  { id: 246, air: .41, ripple: .57, ticks: .018, base: 103.83, motifGap: .248, notes: [0, 1, 6, 10], effect: 'wood', times: [.18, .59, .91, 1.28] },
  { id: 247, air: .16, ripple: .009, ticks: .046, base: 116.54, motifGap: .249, notes: [0, 3, 5, 10], effect: 'snap', times: [.36, 1.06] },
  { id: 248, air: .37, ripple: .028, ticks: .056, base: 138.59, motifGap: .251, notes: [0, 2, 7, 13] },
  { id: 249, air: .14, ripple: .083, ticks: .007, base: 82.41, motifGap: .252, notes: [0, 1, 8, 13], effect: 'hum' },
  { id: 250, air: .31, ripple: .015, ticks: .074, base: 174.61, motifGap: .253, notes: [0, 4, 7, 11], effect: 'forest-calls' },
  { id: 251, air: .46, ripple: .018, ticks: .027, base: 146.83, motifGap: .254, notes: [0, 2, 7, 10] },
  { id: 252, air: .31, ripple: .026, ticks: .062, base: 155.56, motifGap: .255, notes: [0, 4, 8, 11], effect: 'murmur' },
  { id: 254, air: .42, ripple: .012, ticks: .029, base: 110, motifGap: .256, notes: [0, 3, 7, 12] },
  { id: 255, air: .38, ripple: .33, ticks: .025, base: 87.31, motifGap: .257, notes: [0, 1, 5, 8], effect: 'growl' },
  { id: 256, air: .31, ripple: .022, ticks: .048, base: 130.81, motifGap: .258, notes: [0, 2, 4, 9], effect: 'caw-pack' },
  { id: 257, air: .17, ripple: .064, ticks: .013, base: 77.78, motifGap: .259, notes: [0, 1, 6, 14] },
  { id: 259, air: .22, ripple: .041, ticks: .008, base: 65.41, motifGap: .261, notes: [0, 1, 4, 6], effect: 'hum' },
  { id: 260, air: .43, ripple: .61, ticks: .018, base: 98, motifGap: .262, notes: [0, 1, 6, 9], effect: 'ford', times: [.21, .52, .79, 1.06, 1.23] },
  { id: 261, air: .37, ripple: .016, ticks: .046, base: 87.31, motifGap: .263, notes: [0, 1, 6, 10], effect: 'wagon-panic' },
  { id: 262, air: .19, ripple: .008, ticks: .032, base: 116.54, motifGap: .264, notes: [0, 3, 5, 8], effect: 'snap', times: [.49, .98, 1.51] },
  { id: 263, air: .49, ripple: .64, ticks: .019, base: 98, motifGap: .265, notes: [0, 2, 8, 12], effect: 'ford', times: [.17, .36, .64, .78, 1.02, 1.35] },
  { id: 264, air: .35, ripple: .019, ticks: .057, base: 130.81, motifGap: .266, notes: [0, 4, 5, 10], effect: 'distant-clamor' },
  { id: 266, air: .15, ripple: .058, ticks: .013, base: 82.41, motifGap: .267, notes: [0, 2, 7, 11], effect: 'stone', times: [.17, .44, .68, .75, 1.36] },
  { id: 267, air: .28, ripple: .012, ticks: .05, base: 138.59, motifGap: .268, notes: [0, 4, 7, 13], effect: 'cloth', times: [.24, .47, .78, 1.42] },
  { id: 268, air: .26, ripple: .038, ticks: .018, base: 155.56, motifGap: .269, notes: [0, 3, 7, 10] },
  { id: 269, air: .38, ripple: .012, ticks: .047, base: 164.81, motifGap: .272, notes: [0, 4, 7, 11], effect: 'coins', times: [.24, .39, .45, .81, 1.14] },
  { id: 270, air: .56, ripple: .29, ticks: .02, base: 103.83, motifGap: .273, notes: [0, 1, 5, 8], effect: 'rough-shout' },
  { id: 272, air: .41, ripple: .015, ticks: .029, base: 110, motifGap: .274, notes: [0, 2, 6, 12] },
  { id: 273, air: .54, ripple: .55, ticks: .012, base: 146.83, motifGap: .275, notes: [0, 4, 7, 14] },
  { id: 275, air: .63, ripple: .011, ticks: .026, base: 92.5, motifGap: .276, notes: [0, 2, 6, 11], effect: 'wings' },
  { id: 265, air: .28, ripple: .014, ticks: .069, base: 155.56, motifGap: .246, notes: [0, 2, 7, 12], effect: 'march' },
  { id: 271, air: .18, ripple: .61, ticks: .009, base: 69.3, motifGap: .229, notes: [0, 1, 5, 6], effect: 'ford', times: [.32, .53, .78, 1.04, 1.49] },
  { id: 276, air: .34, ripple: .013, ticks: .061, base: 116.54, motifGap: .278, notes: [0, 3, 5, 9], effect: 'branch', times: [.25, .48, .78, 1.13] },
  { id: 278, air: .57, ripple: .014, ticks: .039, base: 164.81, motifGap: .279, notes: [0, 2, 7, 12], effect: 'gallop', times: [.2, .31, .64, .76, 1.08, 1.23] },
  { id: 279, air: .21, ripple: .059, ticks: .018, base: 87.31, motifGap: .281, notes: [0, 1, 7, 11], effect: 'stone', times: [.23, .49, .61, 1.21] },
  { id: 280, air: .64, ripple: .01, ticks: .012, base: 92.5, motifGap: .282, notes: [0, 1, 5, 8], effect: 'wings' },
  { id: 281, air: .43, ripple: .019, ticks: .044, base: 98, motifGap: .283, notes: [0, 1, 4, 9], effect: 'caw-pack' },
  { id: 282, air: .35, ripple: .008, ticks: .067, base: 130.81, motifGap: .284, notes: [0, 5, 7, 11], effect: 'crowd', times: [.18, .44, .74, .99, 1.36] },
  { id: 283, air: .42, ripple: .013, ticks: .021, base: 77.78, motifGap: .285, notes: [0, 1, 6, 13], effect: 'caw' },
  { id: 284, air: .31, ripple: .027, ticks: .015, base: 103.83, motifGap: .286, notes: [0, 2, 6, 8], effect: 'scree' },
  { id: 287, air: .35, ripple: .009, ticks: .074, base: 138.59, motifGap: .287, notes: [0, 2, 7, 11] },
  { id: 288, air: .53, ripple: .009, ticks: .048, base: 155.56, motifGap: .288, notes: [0, 4, 7, 14], effect: 'wood', times: [.27, .56, 1.21] },
  { id: 289, air: .39, ripple: .018, ticks: .059, base: 123.47, motifGap: .289, notes: [0, 3, 7, 10], effect: 'gate-cheers' },
  { id: 290, air: .14, ripple: .014, ticks: .014, base: 146.83, motifGap: .291, notes: [0, 3, 7, 9] },
  { id: 291, air: .3, ripple: .011, ticks: .045, base: 130.81, motifGap: .292, notes: [0, 2, 6, 10], effect: 'coins', times: [.38, .57, .75, 1.06] },
  { id: 292, air: .21, ripple: .005, ticks: .005, base: 65.41, motifGap: .293, notes: [0, 1, 6, 0] },
  { id: 293, air: .37, ripple: .012, ticks: .025, base: 155.56, motifGap: .294, notes: [0, 4, 7, 11] },
  { id: 295, air: .38, ripple: .016, ticks: .041, base: 98, motifGap: .295, notes: [0, 1, 6, 12], effect: 'branch', times: [.24, .62] },
  { id: 296, air: .23, ripple: .011, ticks: .028, base: 110, motifGap: .296, notes: [0, 1, 6, 9] },
  { id: 297, air: .2, ripple: .022, ticks: .06, base: 138.59, motifGap: .297, notes: [0, 2, 5, 10] },
  { id: 298, air: .34, ripple: .017, ticks: .048, base: 116.54, motifGap: .298, notes: [0, 1, 7, 12], effect: 'caw' },
  { id: 299, air: .24, ripple: .42, ticks: .055, base: 103.83, motifGap: .299, notes: [0, 3, 7, 10] },
  { id: 300, air: .43, ripple: .019, ticks: .03, base: 123.47, motifGap: .301, notes: [0, 3, 7, 8] },
  { id: 301, air: .32, ripple: .014, ticks: .052, base: 146.83, motifGap: .302, notes: [0, 2, 5, 13] },
  { id: 302, air: .41, ripple: .008, ticks: .036, base: 87.31, motifGap: .303, notes: [0, 1, 6, 8], effect: 'scree' },
  { id: 304, air: .31, ripple: .016, ticks: .041, base: 123.47, motifGap: .277, notes: [0, 1, 8, 12], effect: 'marsh-hiss' },
  { id: 305, air: .18, ripple: .006, ticks: .017, base: 92.5, motifGap: .304, notes: [0, 2, 5, 8] },
  { id: 306, air: .39, ripple: .011, ticks: .018, base: 82, motifGap: .307, notes: [0, 1, 4, 6], effect: 'growl' },
  { id: 307, air: .18, ripple: .039, ticks: .045, base: 174, motifGap: .308, notes: [0, 4, 9, 12] },
  { id: 308, air: .47, ripple: .038, ticks: .03, base: 115, motifGap: .309, notes: [0, 2, 7, 11], effect: 'horse-breath' },
  { id: 309, air: .41, ripple: .015, ticks: .016, base: 90, motifGap: .311, notes: [0, 1, 8, 14], effect: 'caw-pack' },
  { id: 310, air: .38, ripple: .006, ticks: .055, base: 146, motifGap: .312, notes: [0, 3, 7, 10] },
  { id: 311, air: .65, ripple: .015, ticks: .028, base: 125, motifGap: .313, notes: [0, 2, 5, 8], effect: 'scree' },
  { id: 312, air: .37, ripple: .54, ticks: .033, base: 109, motifGap: .314, notes: [0, 3, 7, 9] },
  { id: 313, air: .52, ripple: .019, ticks: .031, base: 98, motifGap: .315, notes: [0, 2, 7, 8], effect: 'scree' },
  { id: 314, air: .5, ripple: .013, ticks: .073, base: 137, motifGap: .316, notes: [0, 1, 5, 12], effect: 'gate-cheers' },
  { id: 315, air: .19, ripple: .009, ticks: .032, base: 163, motifGap: .317, notes: [0, 4, 7, 14] },
  { id: 317, air: .12, ripple: .033, ticks: .007, base: 92, motifGap: .318, notes: [0, 2, 6, 11], effect: 'roof-collapse' },
  { id: 318, air: .42, ripple: .34, ticks: .041, base: 155, motifGap: .319, notes: [0, 5, 7, 12], effect: 'bridge-clamor' },
  { id: 319, air: .2, ripple: .077, ticks: .026, base: 85, motifGap: .321, notes: [0, 1, 7, 9], effect: 'growl' },
  { id: 320, air: .49, ripple: .013, ticks: .051, base: 106, motifGap: .322, notes: [0, 3, 6, 11], effect: 'wing-impact' },
  { id: 321, air: .44, ripple: .54, ticks: .028, base: 145, motifGap: .323, notes: [0, 2, 7, 13], effect: 'distant-clamor' },
  { id: 322, air: .67, ripple: .012, ticks: .011, base: 97, motifGap: .324, notes: [0, 1, 7, 11], effect: 'caw-pack' },
  { id: 323, air: .66, ripple: .009, ticks: .033, base: 140, motifGap: .325, notes: [0, 4, 7, 10] },
  { id: 324, air: .17, ripple: .018, ticks: .012, base: 101, motifGap: .326, notes: [0, 2, 7, 10] },
  { id: 325, air: .38, ripple: .005, ticks: .055, base: 114, motifGap: .327, notes: [0, 2, 6, 9], effect: 'distant-clamor' },
  { id: 326, air: .14, ripple: .038, ticks: .009, base: 81, motifGap: .328, notes: [0, 1, 5, 7], effect: 'grille' },
  { id: 327, air: .72, ripple: .011, ticks: .013, base: 70, motifGap: .329, notes: [0, 1, 3, 8], effect: 'wings' },
  { id: 328, air: .26, ripple: .016, ticks: .017, base: 104, motifGap: .331, notes: [0, 2, 6, 13], effect: 'gems' },
  { id: 329, air: .5, ripple: .082, ticks: .027, base: 94, motifGap: .332, notes: [0, 1, 4, 8], effect: 'horse-breath' },
  { id: 330, air: .31, ripple: .019, ticks: .04, base: 131, motifGap: .333, notes: [0, 3, 6, 12] },
  { id: 332, air: .13, ripple: .044, ticks: .019, base: 181, motifGap: .334, notes: [0, 4, 7, 11] },
  { id: 334, air: .39, ripple: .52, ticks: .027, base: 118, motifGap: .335, notes: [0, 3, 7, 12] },
  { id: 335, air: .29, ripple: .006, ticks: .078, base: 137, motifGap: .336, notes: [0, 5, 7, 13], effect: 'wings' },
  { id: 336, air: .36, ripple: .012, ticks: .036, base: 105, motifGap: .337, notes: [0, 3, 6, 10], effect: 'curved-blade' },
  { id: 337, air: .15, ripple: .037, ticks: .006, base: 83, motifGap: .338, notes: [0, 1, 5, 8], effect: 'granite-door' },
  { id: 340, air: .51, ripple: .027, ticks: .029, base: 99, motifGap: .339, notes: [0, 2, 6, 11], effect: 'gallop', times: [.22, .39, .54, .76, .93, 1.12, 1.41, 1.58] },
  { id: 341, air: .34, ripple: .009, ticks: .074, base: 143, motifGap: .341, notes: [0, 2, 7, 10], effect: 'voices-fade' },
  { id: 342, air: .2, ripple: .018, ticks: .021, base: 73, motifGap: .342, notes: [0, 1, 5, 9], effect: 'hum' },
  { id: 343, air: .31, ripple: .014, ticks: .055, base: 120, motifGap: .343, notes: [0, 3, 7, 12] },
  { id: 345, air: .43, ripple: .022, ticks: .037, base: 100, motifGap: .344, notes: [0, 2, 6, 10], effect: 'wings' },
  { id: 347, air: .34, ripple: .009, ticks: .051, base: 152, motifGap: .345, notes: [0, 3, 7, 14] },
  { id: 349, air: .26, ripple: .012, ticks: .028, base: 172, motifGap: .346, notes: [0, 4, 7, 12] },
  { id: 331, air: .31, ripple: .094, ticks: .007, base: 87.31, motifGap: .206, notes: [0, 1, 7, 13] },
  { id: 339, air: .09, ripple: .016, ticks: .028, base: 123.47, motifGap: .36, notes: [0, 1, 7, 8], effect: 'glass' },
  { id: 344, air: .18, ripple: .006, ticks: .023, base: 73.42, motifGap: .207, notes: [0, 1, 3, 6], effect: 'scree' },
  { id: 346, air: .45, ripple: .014, ticks: .049, base: 130.81, motifGap: .208, notes: [0, 2, 5, 10] },
  { id: 348, air: .3, ripple: .43, ticks: .053, base: 155.56, motifGap: .231, notes: [0, 4, 7, 11] },
  { id: 350, air: .14, ripple: .022, ticks: .009, base: 174.61, motifGap: .209, notes: [0, 4, 7, 16] }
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
      const age = t - (0.6 + 2.8 * index + index * .04 * Math.min(35, scene.id) + index * (scene.motifGap ?? 0));
      if (age <= 0 || age > 5) return mix;
      const envelope = Math.min(1, age / .15) * Math.exp(-age * 1.04);
      return mix + ((Math.sin(tau * frequency * age) + .18 * Math.sin(tau * frequency * 2.003 * age)) * envelope * .16);
    }, 0);
    return (pad * (.8 + .2 * Math.cos(tau * t / 13)) + motif) * (scene.musicLevel ?? 1);
  };
}

function foley(scene) {
  if (scene.effect === 'owl-at-distance') {
    const calls = [[.29, 374, .32], [.68, 458, .21], [1.36, 395, .34]];
    return time => calls.reduce((sum, [start, pitch, duration]) => {
      const age = time - start;
      if (age <= 0 || age >= duration) return sum;
      const envelope = Math.sin(Math.PI * age / duration) ** 1.9;
      const note = tau * (pitch * age - 37 * age * age);
      return sum + envelope * (.14 * Math.sin(note) + .045 * Math.sin(note * 2.01));
    }, 0);
  }
  if (scene.effect === 'ritual-voices') {
    const distance = scene.voiceDistance ?? .72;
    const singers = [[.12, 98.7, 1.18], [.28, 131.2, .96], [.61, 147.5, 1.4], [.94, 103.4, 1.11]];
    const choir = time => singers.reduce((sum, [start, pitch, duration], index) => {
      const age = time - start;
      if (age < 0 || age > duration) return sum;
      const syllable = Math.sin(Math.PI * age / duration) ** 1.55;
      const warble = phase => Math.sin(tau * (phase * age + .09 * Math.sin(tau * (3.7 + index * .26) * age)));
      return sum + .16 * syllable * (.33 * warble(pitch) + distance * (.52 * warble(pitch * 2) + .24 * warble(pitch * 3)));
    }, 0);
    return time => distance * choir(time) + (.51 - distance * .17) * choir(time - .16) + .16 * choir(time - .33);
  }

  if (scene.effect === 'shout-and-growl') {
    const warning = foley({ ...scene, effect: 'rough-shout' });
    const pack = foley({ ...scene, id: scene.id + 1, effect: 'growl' });
    return time => .75 * warning(time) + (time < .62 ? 0 : .61 * pack(time - .62));
  }
  if (scene.effect === 'altar-impact') {
    const discharge = foley({ ...scene, effect: 'hum' });
    const fall = foley({ ...scene, effect: 'tumble', times: [.64, 1.08, 1.29] });
    return time => .47 * discharge(time) + .72 * fall(time);
  }
  if (scene.effect === 'frost-parry') {
    const frost = foley({ ...scene, effect: 'howl' });
    const blade = foley({ ...scene, effect: 'glass', times: [.64, .83, 1.09] });
    return time => .45 * frost(time) + .62 * blade(time);
  }
  if (scene.effect === 'ice-harness') {
    const frost = foley({ ...scene, effect: 'roof-collapse' });
    const straps = foley({ ...scene, effect: 'catch', times: [.73, 1.16, 1.46] });
    const dogs = foley({ ...scene, effect: 'small-bark' });
    return time => .56 * frost(time) + .42 * straps(time) + .35 * dogs(time);
  }
  if (scene.effect === 'door-growl') {
    const behindDoor = foley({ ...scene, effect: 'growl' });
    const vibration = foley({ ...scene, effect: 'distant-clamor' });
    return time => .34 * behindDoor(time) + .22 * vibration(time);
  }
  if (scene.effect === 'sled-escape') {
    const runners = foley({ ...scene, effect: 'wagon-brakes' });
    const arrows = foley({ ...scene, effect: 'bolt-miss', times: [.38, .85] });
    const impact = foley({ ...scene, effect: 'bolt-hit', times: [1.21] });
    return time => .48 * runners(time) + .57 * arrows(time) + .64 * impact(time);
  }
  const random = noise(4117 + scene.id * 513);
  if (scene.effect === 'rat-squeals') {
    const squeaks = Array.from({ length: 18 }, (_, index) =>
      [.12 + .09 * index + .07 * random(), 950 + 620 * Math.abs(random())]);
    return t => squeaks.reduce((sum, [start, pitch]) => {
      const age = t - start;
      if (age < 0 || age > .16) return sum;
      const phase = tau * (pitch * age + 550 * age * age + 3 * Math.sin(tau * 27 * age) / tau);
      return sum + (Math.sin(phase) + .32 * Math.sin(phase * 2)) * Math.sin(Math.PI * age / .16) ** 2 * .13;
    }, 0);
  }
  if (scene.effect === 'fanfare') {
    const phrase = scene.hornPhrase ?? [[.15, 392.00, .27], [.47, 493.88, .24], [.77, 587.33, .3], [1.15, 783.99, .83]];
    let crowd = 0;
    return t => {
      crowd += (random() - crowd) * .09;
      const horns = phrase.reduce((sum, [start, pitch, duration]) => {
        const age = t - start;
        if (age <= 0 || age >= duration) return sum;
        const phase = tau * (pitch * age + .18 * Math.sin(tau * 5.5 * age));
        const envelope = Math.min(1, age / .046, (duration - age) / .12);
        return sum + envelope * (.26 * Math.sin(phase) + .12 * Math.sin(phase * 2) + .07 * Math.sin(phase * 3) + .03 * Math.sin(phase * 4));
      }, 0);
      return horns + .34 * crowd * Math.exp(-(((t - 1.8) / .36) ** 2));
    };
  }
  if (scene.effect === 'sarcophagus-latch') {
    const [click, release, stop] = scene.times;
    let low = 0;
    return t => {
      const sample = random();
      low += (sample - low) * .085;
      const impulse = (start, pitch, decay) => {
        const age = t - start;
        return age <= 0 ? 0 : Math.min(1, age * 250) * Math.exp(-age * decay) *
          (.47 * Math.sin(tau * age * pitch) + .34 * (sample - low));
      };
      const slide = Math.exp(-(((t - (release + stop) / 2) / Math.max(.14, (stop - release) / 2)) ** 2));
      return .42 * impulse(click, 1220, 47) + .26 * impulse(release, 710, 34) +
        slide * (.73 * low + .36 * (sample - low)) + .27 * impulse(stop, 123, 13);
    };
  }
  if (scene.effect === 'blade-draw' || scene.effect === 'marsh-hiss') {
    let low = 0;
    return t => {
      const sample = random();
      low += (sample - low) * .18;
      const peak = (at, spread) => Math.exp(-(((t - at) / spread) ** 2));
      if (scene.effect === 'marsh-hiss') {
        return (.31 * (sample - low) + .23 * low) * peak(.82, .36) * (.73 + .27 * Math.sin(tau * 9 * t)) +
          .16 * low * peak(1.57, .12);
      }
      const edge = Math.sin(tau * (2310 * t - 930 * t * t)) + .21 * Math.sin(tau * 1514 * t);
      return (.14 * edge + .29 * (sample - low)) * peak(.53, .16) + .1 * low * peak(.94, .12);
    };
  }
  if (['cave-disturbance', 'river-escape', 'wagon-and-wings', 'horse-breath', 'growl', 'thunder', 'carriage-door',
    'gems', 'wagon-panic', 'unseated', 'farm-door', 'drawer', 'voices-fade', 'bolt-hit', 'bolt-miss',
    'bank-splash', 'bottles', 'crypt-wings', 'wagon-brakes', 'catch', 'stream-reveal', 'flee-critters',
    'curved-blade', 'shelf', 'oar', 'pack-lift', 'wing-impact', 'inn-bell', 'applause', 'clay-break'].includes(scene.effect)) {
    let low = 0;
    let mid = 0;
    return t => {
      const sample = random();
      low += (sample - low) * .05;
      mid += (sample - mid) * .19;
      const grit = mid - low;
      const puff = (at, width) => Math.exp(-(((t - at) / width) ** 2));
      const knock = (at, pitch, decay) => {
        const age = t - at;
        return age < 0 ? 0 : Math.min(1, age * 190) * Math.exp(-decay * age) *
          (.42 * Math.sin(tau * pitch * age) + .53 * grit);
      };
      switch (scene.effect) {
        case 'cave-disturbance':
          return .7 * grit * puff(.46, .31) + .43 * knock(.38, 63, 9) + .31 * knock(.61, 87, 12) +
            .13 * puff(1.23, .31) * Math.sin(tau * (94 * t - 8 * t * t + .07 * Math.sin(tau * 6 * t)));
        case 'river-escape':
          return .6 * grit * (puff(.4, .18) + .72 * puff(.68, .13)) +
            (sample - mid) * (.13 * puff(.93, .045) + .16 * puff(1.21, .047) + .077 * puff(1.45, .07));
        case 'wagon-and-wings':
          return .27 * knock(.26, 83, 12) + .23 * knock(.39, 108, 13) + .16 * knock(.62, 71, 15) +
            (.65 * low + .25 * grit) * (puff(1.03, .13) + puff(1.4, .13) + .94 * puff(1.79, .19));
        case 'growl': {
          const throat = tau * (71 * t - 9 * t * t + .065 * Math.sin(tau * 16 * t));
          return puff(.82, .39) * (.09 * Math.sin(throat) + .04 * Math.sin(throat * 2) + .46 * low + .11 * grit);
        }
        case 'thunder':
          return .21 * knock(.27, 61, 6) + .23 * grit * puff(.36, .12) +
            .89 * low * (puff(.65, .42) + .35 * puff(1.49, .47));
        case 'inn-bell': {
          const age = Math.max(0, t - .19);
          const bell = Math.min(1, age * 160) * Math.exp(-2.7 * age) *
            (.22 * Math.sin(tau * 407 * age) + .16 * Math.sin(tau * 691 * age) + .09 * Math.sin(tau * 1027 * age));
          return bell + .31 * knock(1.14, 119, 17) + .23 * knock(1.34, 147, 26);
        }
        case 'applause': {
          const claps = [.23, .31, .34, .4, .46, .49, .54, .59, .61, .7, .78, .83, .86, .9, .94,
            .99, 1.06, 1.09, 1.2, 1.31, 1.38, 1.45, 1.61, 1.67];
          const strikes = claps.reduce((level, at, index) => level + (.06 + .014 * (index % 4)) *
            puff(at, .012 + .003 * (index % 3)), 0);
          return strikes * (2.2 * (sample - mid) + 1.1 * grit) + .12 * grit * puff(.94, .49);
        }
        case 'clay-break':
          return .43 * knock(.34, 220, 28) + .2 * knock(.38, 570, 39) + .19 * knock(.45, 381, 40) +
            .17 * knock(.59, 593, 51) + .21 * (sample - mid) * puff(.43, .084) + .18 * grit * puff(.76, .19);
        case 'carriage-door':
          return .63 * knock(.54, 99, 14) + .29 * knock(.62, 151, 18) +
            puff(1.27, .39) * (.21 * low + .049 * Math.sin(tau * (146 * t + 3 * t * t)));
        case 'gems':
          return .35 * knock(.33, 871, 27) + .21 * knock(.39, 1051, 28) +
            .26 * knock(.91, 663, 22) + .18 * knock(1.04, 1193, 29);
        case 'wagon-panic':
          return .15 * puff(.5, .23) * Math.sin(tau * (450 * t - 135 * t * t)) + .38 * knock(.94, 63, 12) +
            .23 * knock(1.08, 124, 18) + .56 * knock(1.41, 89, 13) + .44 * grit * puff(1.23, .24);
        case 'unseated':
          return .4 * (sample - mid) * puff(.28, .063) + .065 * puff(.32, .072) * Math.sin(tau * (386 * t - 99 * t * t)) +
            .52 * knock(.88, 68, 13) + .19 * knock(1.07, 97, 15) + .29 * grit * puff(1.05, .21);
        case 'farm-door':
          return .56 * knock(.23, 91, 13) + .35 * knock(.38, 181, 17) +
            puff(1.33, .22) * (.11 * Math.sin(tau * (484 * t - 135 * t * t)) + .25 * grit);
        case 'drawer':
          return .43 * grit * puff(.68, .23) + .26 * knock(.86, 111, 13) + .17 * knock(1.21, 921, 26) +
            .12 * knock(1.32, 1251, 28);
        case 'voices-fade':
          return .11 * puff(.29, .24) * (.51 * low + .49 * Math.sin(tau * (118 * t + .29 * Math.sin(tau * 4.7 * t)))) +
            .093 * puff(.58, .23) * (.7 * grit + .3 * Math.sin(tau * (163 * t - 9 * t * t)));
        case 'bolt-hit':
          return puff(.27, .1) * (.28 * grit + .12 * Math.sin(tau * (397 * t - 190 * t * t))) +
            .68 * knock(.55, 64, 10) + .23 * knock(.61, 124, 14) + .4 * grit * puff(.57, .14);
        case 'bolt-miss':
          return puff(.32, .14) * (.36 * grit + .16 * Math.sin(tau * (550 * t - 190 * t * t))) +
            .37 * knock(.81, 187, 17) + .22 * knock(.87, 359, 22) + .16 * knock(1.29, 165, 27);
        case 'bank-splash':
          return (.24 * grit + .37 * (sample - mid)) * (puff(.37, .062) + .56 * puff(.65, .079) + .39 * puff(.99, .073)) +
            .19 * knock(1.38, 129, 18);
        case 'bottles':
          return .31 * knock(.38, 870, 22) + .16 * knock(.58, 1223, 28) + .34 * knock(1.03, 449, 27) +
            .39 * grit * puff(1.03, .049);
        case 'crypt-wings':
          return .32 * knock(.31, 357, 24) + .25 * knock(.44, 144, 26) + .31 * grit * puff(.42, .12) +
            (.64 * low + .18 * grit) * (puff(.92, .11) + puff(1.22, .09) + .71 * puff(1.52, .14));
        case 'wagon-brakes':
          return .33 * knock(.19, 77, 12) + .27 * knock(.42, 96, 15) + .55 * grit * puff(.87, .21) +
            .12 * puff(1.17, .11) * Math.sin(tau * (481 * t - 84 * t * t));
        case 'catch':
          return .17 * grit * puff(.48, .09) + .19 * knock(.79, 232, 25) +
            .22 * knock(1.12, 376, 23) + .18 * knock(1.38, 144, 19);
        case 'stream-reveal':
          return (sample - mid) * .38 * (puff(.8, .5) + .45 * puff(1.67, .45)) + .24 * grit * puff(1.36, .61);
        case 'flee-critters':
          return .105 * puff(.33, .09) * Math.sin(tau * (1830 * t - 609 * t * t)) +
            .081 * puff(.51, .095) * Math.sin(tau * (2390 * t - 840 * t * t)) +
            .35 * grit * (puff(.89, .13) + .67 * puff(1.21, .13));
        case 'curved-blade':
          return .23 * knock(.5, 604, 12) + .17 * knock(.81, 810, 19) + .42 * grit * puff(.58, .21);
        case 'shelf':
          return .36 * knock(.25, 494, 27) + .19 * knock(.32, 251, 19) + .51 * grit * puff(.99, .37) +
            .26 * knock(1.41, 92, 14);
        case 'oar':
          return (.41 * grit + .29 * (sample - mid)) * (puff(.39, .12) + .78 * puff(.93, .17) + .48 * puff(1.48, .12)) +
            .25 * knock(1.68, 124, 19);
        case 'pack-lift':
          return .29 * knock(.29, 172, 25) + .43 * grit * puff(.55, .17) +
            (.63 * low + .14 * grit) * (puff(.98, .11) + .7 * puff(1.4, .14) + .46 * puff(1.77, .13));
        case 'wing-impact':
          return (.78 * low + .24 * grit) * puff(.39, .16) + .55 * knock(.74, 64, 11) + .31 * grit * puff(1.12, .24);
        default:
          return (.61 * low + .37 * grit) * (puff(.42, .17) + .72 * puff(1.27, .26)) +
            .08 * puff(.49, .18) * Math.sin(tau * (121 * t - 32 * t * t));
      }
    };
  }
  if (['bridge-clamor', 'gate-bell', 'grille', 'roof-collapse', 'stone-miss', 'marble-impact',
    'beam-strain', 'blade-tip', 'gate-breach', 'crystal-bursts', 'glass-flare', 'underbridge-hooves',
    'psychic-shield', 'psychic-strike'].includes(scene.effect)) {
    let low = 0;
    let mid = 0;
    return t => {
      const sample = random();
      low += (sample - low) * .043;
      mid += (sample - mid) * .19;
      const grit = mid - low;
      const puff = (at, width) => Math.exp(-(((t - at) / width) ** 2));
      const hit = (at, pitch, decay, metal = 0) => {
        const age = t - at;
        if (age <= 0) return 0;
        return Math.min(1, age * 195) * Math.exp(-decay * age) *
          (.4 * Math.sin(tau * pitch * age) + .56 * grit +
            metal * (.24 * Math.sin(tau * pitch * 2.76 * age) + .11 * Math.sin(tau * pitch * 4.044 * age)));
      };
      switch (scene.effect) {
        case 'bridge-clamor':
          return (.31 * low + .2 * grit) * puff(1.08, .58) + .28 * hit(.37, 389, 18, 1) +
            .215 * hit(.77, 631, 23, 1) + .18 * hit(1.53, 281, 14, 1);
        case 'gate-bell':
          return .38 * hit(.21, 468, 2.3, 1) + .17 * hit(.86, 125, 8) +
            .26 * low * puff(1.29, .33) + .26 * hit(1.79, 89, 16);
        case 'grille':
          return .45 * grit * puff(.92, .31) + .17 * hit(.43, 211, 17, 1) +
            .24 * hit(.72, 332, 14, 1) + .69 * hit(1.22, 79, 12, .35);
        case 'beam-strain': {
          const flex = Math.sin(tau * (163 * t - 27 * t * t)) + .37 * Math.sin(tau * (493 * t - 79 * t * t));
          return (.21 * flex + .43 * grit) * puff(.72, .29) + .28 * hit(.38, 181, 9, .65) + .36 * hit(1.16, 83, 10, .3);
        }
        case 'blade-tip':
          return .2 * grit * puff(.26, .13) + .61 * hit(.48, 916, 24, .7) +
            .38 * hit(.71, 1440, 33, .8) + .17 * hit(.96, 482, 19, .45);
        case 'gate-breach':
          return (low + grit * .21) * (.38 * puff(.35, .22) + .47 * puff(.90, .51)) +
            .79 * hit(.51, 78, 5, .41) + .45 * hit(.67, 191, 9, .7) +
            .2 * hit(1.19, 320, 14, .6) + .16 * hit(1.58, 412, 17, .45);
        case 'crystal-bursts':
          return .31 * grit * (puff(.41, .17) + .91 * puff(1.26, .21)) +
            .57 * hit(.35, 814, 21, .8) + .31 * hit(.53, 1340, 28, .7) +
            .52 * hit(1.14, 634, 19, .9) + .28 * hit(1.37, 1163, 24, .8);
        case 'glass-flare':
          return .48 * grit * puff(.52, .29) + .22 * low * puff(1.06, .55) +
            .77 * hit(.27, 518, 11, .6) + .58 * hit(.46, 978, 18, .8) +
            .27 * hit(.73, 1438, 21, .7) + .12 * hit(1.14, 446, 10, .4);
        case 'underbridge-hooves': {
          const steps = [.17, .29, .43, .59, .75, .91, 1.08, 1.24, 1.42, 1.60];
          return .22 * low * puff(.84, .51) + steps.reduce((sum, start, i) =>
            sum + (.28 + .48 * puff(start, .52)) * hit(start, 65 + i * 4, 18), 0);
        }
        case 'psychic-shield': {
          const wave = Math.sin(tau * (230 * t + 19 * t * t)) + .31 * Math.sin(tau * (460 * t + 38 * t * t));
          return (.28 * wave + .1 * grit) * (puff(.65, .23) + .46 * puff(1.25, .28)) + .16 * hit(.87, 318, 9);
        }
        case 'psychic-strike':
          return (.29 * grit + .3 * Math.sin(tau * (420 * t - 64 * t * t))) * puff(.52, .2) +
            .57 * hit(.46, 558, 11, .57) + .16 * hit(.95, 95, 5);
        case 'roof-collapse': {
          const chirps = [.28, .39, .56].reduce((sum, at) => sum +
            .068 * puff(at, .036) * Math.sin(tau * (2570 * t + 406 * t * t)), 0);
          return chirps + .39 * hit(.81, 202, 15) + .51 * hit(.94, 90, 10) +
            .32 * hit(1.14, 126, 13) + .49 * grit * puff(1.1, .33);
        }
        case 'stone-miss':
          return .34 * (sample - mid) * puff(.44, .095) + .26 * grit * puff(.78, .13) +
            .14 * hit(1.43, 147, 25) + .096 * hit(1.63, 91, 21);
        default:
          return .68 * hit(.51, 62, 10) + .29 * hit(.55, 105, 18) +
            .43 * grit * puff(.65, .23) + .15 * hit(1.12, 93, 22);
      }
    };
  }
  if (['ditch', 'granite-door', 'small-bark', 'collapse'].includes(scene.effect)) {
    let low = 0;
    let mid = 0;
    return t => {
      const sample = random();
      low += (sample - low) * .036;
      mid += (sample - mid) * .19;
      const grit = mid - low;
      const puff = (at, width) => Math.exp(-(((t - at) / width) ** 2));
      const hit = (at, pitch, decay) => {
        const age = t - at;
        if (age <= 0) return 0;
        return Math.min(1, age * 170) * Math.exp(-decay * age) * (.37 * Math.sin(tau * pitch * age) + .64 * grit);
      };
      switch (scene.effect) {
        case 'ditch':
          return .6 * low * (puff(.33, .19) + .61 * puff(.64, .13)) +
            .49 * hit(.78, 71, 12) + .39 * grit * puff(.91, .15) + .3 * hit(1.13, 89, 18);
        case 'granite-door':
          return .19 * hit(.28, 1263, 45) + .27 * hit(.58, 687, 32) +
            (.77 * grit + .39 * low) * puff(1.28, .44) + .28 * hit(1.7, 104, 16);
        case 'small-bark':
          return [.29, .55, .96, 1.19].reduce((sum, at, i) => {
            const age = t - at;
            if (age < 0 || age > .24) return sum;
            const pitch = tau * ((327 + 19 * i) * age - 390 * age ** 2);
            const tone = Math.sin(pitch) * .28 + Math.sin(pitch * 2.19) * .19 + grit * .61;
            return sum + (.61 - i * .082) * tone * Math.min(1, age * 90) * Math.exp(-age * 11);
          }, 0);
        default:
          return .72 * hit(.47, 58, 6) + .59 * hit(.61, 75, 10) + .34 * hit(.83, 103, 13) +
            .72 * grit * puff(.68, .36) + .56 * (sample - mid) * puff(1.62, .043) + .22 * hit(1.65, 79, 12);
      }
    };
  }
  if (['hall-steps', 'wing-landing', 'hot-stone', 'street-rush'].includes(scene.effect)) {
    let low = 0;
    let mid = 0;
    return t => {
      const sample = random();
      low += (sample - low) * .045;
      mid += (sample - mid) * .16;
      const grain = mid - low;
      const puff = (at, width) => Math.exp(-(((t - at) / width) ** 2));
      const step = (at, pitch, decay) => {
        const age = t - at;
        if (age <= 0) return 0;
        return Math.min(1, age * 240) * Math.exp(-decay * age) *
          (.33 * Math.sin(tau * pitch * age) + .59 * grain);
      };
      switch (scene.effect) {
        case 'hall-steps':
          return [.27, .61, .82, 1.37].reduce((sum, at, i) => sum +
            (.38 - i * .063) * (step(at, 113 + i * 7, 15) + .23 * step(at + .09, 74, 11)), 0);
        case 'wing-landing':
          return [.24, .51, .8, 1.11].reduce((sum, at, i) => sum +
            puff(at, .08 + i * .025) * (.74 * low + .19 * grain), 0) +
            .52 * step(1.21, 73, 11) + .28 * step(1.47, 69, 16);
        case 'hot-stone':
          return .41 * (sample - mid) * (puff(.32, .09) + .48 * puff(.57, .18)) +
            .05 * puff(.37, .22) * Math.sin(tau * (1001 * t - 118 * t ** 2)) + .25 * grain * puff(1.07, .26);
        default:
          return [.21, .48, .72, .89, 1.19, 1.45, 1.71].reduce((sum, at, i) =>
            sum + (.2 - i * .012) * step(at, 85 + i * 5, 19), 0) +
            (.28 * grain + .24 * low) * puff(1.09, .61);
      }
    };
  }
  if (['forest-calls', 'caw', 'caw-pack', 'gate-cheers', 'rough-shout', 'glass'].includes(scene.effect)) {
    let low = 0;
    let mid = 0;
    return t => {
      const sample = random();
      low += (sample - low) * .053;
      mid += (sample - mid) * .25;
      const breath = mid - low;
      const pulse = (at, duration, pitch, bend, rasp) => {
        const age = t - at;
        if (age < 0 || age >= duration) return 0;
        const phase = tau * (pitch * age + bend * age * age + .08 * Math.sin(tau * 7.3 * age));
        const contour = Math.sin(Math.PI * age / duration) ** .8;
        return contour * (.39 * Math.sin(phase) + .26 * Math.sin(2.017 * phase) + rasp * breath);
      };
      switch (scene.effect) {
        case 'forest-calls':
          return .24 * pulse(.17, .56, 79, -22, .64) + .16 * pulse(.76, .25, 414, 139, .38) +
            .11 * pulse(1.25, .22, 503, -250, .56);
        case 'caw':
          return .29 * pulse(.21, .38, 471, -225, .64) + .2 * pulse(.82, .32, 445, -234, .56) +
            .076 * pulse(1.51, .27, 412, -203, .35);
        case 'caw-pack':
          return .24 * pulse(.24, .33, 508, -235, .65) + .14 * pulse(.77, .27, 440, -149, .48) +
            .087 * pulse(1.12, 1.03, 206, 11, .32) + .055 * pulse(1.26, .82, 249, -33, .43);
        case 'gate-cheers':
          return .22 * pulse(.18, .44, 188, 67, .88) + .19 * pulse(.52, .32, 235, -76, .88) +
            .13 * pulse(.97, .49, 201, 49, .67) + .29 * breath * Math.exp(-(((t - 1.46) / .18) ** 2));
        case 'rough-shout':
          return .41 * pulse(.26, .47, 164, -47, .93) + .29 * pulse(.91, .54, 142, 33, .79) +
            .13 * pulse(1.52, .23, 119, -47, .93);
        default:
          return [.31, .335, .387, .481, .667, .943].reduce((mix, at, index) => {
            const age = t - at;
            if (age <= 0) return mix;
            const amplitude = Math.min(1, age * 300) * Math.exp(-age * (13 + index * 4)) / (1 + index * .35);
            return mix + amplitude * (.046 * Math.sin(tau * (1800 + index * 203) * age) +
              .027 * Math.sin(tau * (3043 + index * 131) * age) + .29 * (sample - mid));
          }, 0);
      }
    };
  }
  if (['ladder', 'river-riders', 'scree', 'distant-clamor'].includes(scene.effect)) {
    let low = 0;
    let mid = 0;
    return t => {
      const sample = random();
      low += (sample - low) * .045;
      mid += (sample - mid) * .17;
      const grain = mid - low;
      const puff = (at, width) => Math.exp(-(((t - at) / width) ** 2));
      const strike = (at, pitch, decay) => {
        const age = t - at;
        return age < 0 ? 0 : Math.min(1, age * 230) * Math.exp(-decay * age) *
          (.38 * Math.sin(tau * (pitch * age - pitch * .11 * age ** 2)) + .6 * grain);
      };
      if (scene.effect === 'ladder') {
        return .12 * puff(.25, .16) * Math.sin(tau * (335 * t - 79 * t * t)) +
          .73 * strike(.65, 248, 25) + .42 * strike(.94, 348, 31) + .23 * strike(1.42, 117, 13);
      }
      if (scene.effect === 'river-riders') {
        return [.24, .34, .64, .74, 1.02, 1.13, 1.52, 1.63].reduce((mix, at, i) => mix +
          (.14 - .008 * i) * strike(at, 81 + i * 3, 17), 0) + .31 * grain * puff(1.06, .59) +
          .16 * (sample - mid) * (puff(1.41, .047) + .53 * puff(1.67, .07));
      }
      if (scene.effect === 'scree') {
        return [.32, .55, .73, .85, 1.06, 1.20, 1.33, 1.57].reduce((mix, at, i) => mix +
          (.28 - .017 * i) * strike(at, 203 - i * 11, 18), 0) + .54 * grain * (puff(.84, .39) + .48 * puff(1.44, .26));
      }
      const swell = puff(.69, .47) + .48 * puff(1.48, .31);
      const clatter = .08 * strike(.48, 328, 21) + .07 * strike(.86, 407, 25) + .065 * strike(1.43, 286, 18);
      return swell * (.49 * low + .11 * grain + .035 * Math.sin(tau * (103 * t - 4 * t * t)) * puff(.82, .22)) + clatter;
    };
  }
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
  if (scene.effect === 'wheel-ball') {
    const clicks = [.24, .31, .39, .48, .58, .69, .81, .94, 1.09, 1.26, 1.46, 1.69];
    let rolling = 0;
    return t => {
      const noise = random();
      rolling += (noise - rolling) * .13;
      const rumble = (.11 * rolling + .04 * noise) * Math.max(0, 1 - t / 1.75) * Math.min(1, t * 16);
      return clicks.reduce((sum, at, index) => {
        const age = t - at;
        if (age < 0 || age > .24) return sum;
        const pitch = index === clicks.length - 1 ? 1390 : 730 + index * 24;
        const tap = .16 * Math.sin(tau * pitch * age) + .18 * (noise - rolling);
        return sum + tap * Math.min(1, age * 950) * Math.exp(-age * (index === clicks.length - 1 ? 27 : 42));
      }, rumble);
    };
  }
  const colors = { embers: [620, 29, .45], branch: [193, 19, .32], stone: [102, 10, .22], wood: [172, 7, .18],
    ford: [412, 14, .6], gallop: [74, 15, .21], crowd: [88, 23, .28], snap: [458, 41, .39],
    tiles: [205, 20, .33], coins: [1820, 18, .055], tumble: [61, 11, .78], cloth: [108, 13, .48] };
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

const roster = { 'ls-1': scenes, 'ls-2': fuegoAudioScenes, 'ls-3': kalteAudioScenes, 'ls-4': abismoAudioScenes,
  'ls-5': desiertoAudioScenes, 'ls-6': piedraAudioScenes, 'ls-7': castilloAudioScenes, 'ls-8': junglaAudioScenes,
  'ls-9': calderoAudioScenes, 'ls-10': torgarAudioScenes, 'ls-11': tiempoAudioScenes, 'ls-12': senoresAudioScenes }[volume];
const requested = new Set(args.map(Number));
if ([...requested].some(id => !roster.some(scene => scene.id === id))) {
  throw new Error('Indica números de escena que tengan una mezcla definida.');
}
const selected = id => !requested.size || requested.has(id);
for (const scene of roster.filter(({ id }) => selected(id))) {
  await wav(`${scene.id}-ambient`, 11, ambience(scene), .32);
  await wav(`${scene.id}-music`, 13, score(scene), .38);
  if (scene.effect) {
    const effect = ['ls-1', 'ls-2'].includes(volume) ? scene : { ...scene, id: scene.id + Number(volume.slice(3)) * 1000 };
    const direct = foley(effect);
    const layers = (scene.foleyLayers ?? []).map(([kind, gain, delay, times], index) => ({
      gain, delay, signal: foley({ ...effect, id: effect.id + index + 1, effect: kind, times })
    }));
    await wav(`${scene.id}-effect`, 2.2, time => direct(time) + layers.reduce((mix, { gain, delay, signal }) =>
      time < delay ? mix : mix + gain * signal(time - delay), 0), .05);
  }
}
if (volume === 'ls-1' && selected(21)) {
  await wav('21-lodazal-effect', 2.2, foley({ id: 2101, effect: 'ditch' }), .05);
  await wav('21-hundimiento-effect', 2.2, foley({ id: 2102, effect: 'river-escape' }), .05);
  await wav('21-fin-effect', 2.2, foley({ id: 2103, effect: 'bank-splash' }), .05);
}
if (volume === 'ls-1' && selected(158)) {
  await wav('158-esquiva-effect', 2.2, foley({ id: 15801, effect: 'bolt-miss' }), .05);
  await wav('158-impacto-effect', 2.2, foley({ id: 15802, effect: 'bolt-hit' }), .05);
}
if (volume === 'ls-1' && selected(188)) {
  await wav('188-mochila-effect', 2.2, foley({ id: 18801, effect: 'pack-lift' }), .05);
  await wav('188-herida-effect', 2.2, foley({ id: 18802, effect: 'wing-impact' }), .05);
}
if (volume === 'ls-2' && selected(308)) {
  const coinPatterns = [
    ['won', [.92, 1.05, 1.18, 1.47], .86],
    ['lost', [1.12, 1.25, 1.60], .56],
    ['tie', [1.02, 1.49], .42]
  ];
  for (const [index, [result, times, gain]] of coinPatterns.entries()) {
    const dice = foley({ id: 30801 + index, effect: 'wheel-ball' });
    const coins = foley({ id: 30811 + index, effect: 'coins', times });
    await wav(`308-${result}-effect`, 2.2, time => dice(time) * .69 + coins(time) * gain, .05);
  }
}
if (volume === 'ls-3' && selected(88)) {
  const cloth = foley({ id: 8801, effect: 'cloth', times: [.18, .36, .57] });
  const hiss = foley({ id: 8802, effect: 'marsh-hiss' });
  await wav('88-protected-effect', 2.2, second => cloth(second) * .6 + hiss(second) * .45, .05);
  await wav('88-fatal-effect', 2.2, foley({ id: 8809, effect: 'bolt-hit' }), .05);
}
if (volume === 'ls-3' && selected(296)) {
  const furs = foley({ id: 29601, effect: 'cloth', times: [.21, .56, .86] });
  const falls = foley({ id: 29602, effect: 'tumble', times: [.54, 1.07] });
  await wav('296-collapse-effect', 2.2, time => .47 * furs(time) + .65 * falls(time), .05);
}
if (volume === 'ls-3' && selected(22)) {
  await wav('22-retirada-effect', 2.2, foley({ id: 2201, effect: 'hall-steps', times: [.68, 1.06, 1.47] }), .05);
}
if (volume === 'ls-3' && selected(223)) {
  await wav('223-exploradores-effect', 2.2, foley({ id: 22301, effect: 'howl' }), .05);
}
if (volume === 'ls-3' && selected(252)) {
  const pulse = foley({ id: 25201, effect: 'hum' });
  const shimmer = foley({ id: 25202, effect: 'gems', times: [.43, .88, 1.24] });
  await wav('252-traslado-effect', 2.2, time => .59 * pulse(time) + .52 * shimmer(time), .05);
}
if (volume === 'ls-3' && selected(350)) {
  await wav('350-daziarn-effect', 2.2, foley({ id: 35001, effect: 'granite-door' }), .05);
}
if (volume === 'ls-3' && selected(228)) {
  const armor = foley({ id: 22801, effect: 'tumble', times: [.39, .73, 1.07] });
  const floor = foley({ id: 22802, effect: 'hall-steps' });
  await wav('228-guardias-effect', 2.2, time => .54 * armor(time) + .43 * floor(time), .05);
}
if (volume === 'ls-3' && selected(251)) {
  await wav('251-venda-effect', 2.2, foley({ id: 25101, effect: 'cloth', times: [.33, .48, .94, 1.31] }), .05);
}
if (volume === 'ls-3' && selected(259)) {
  const canvas = foley({ id: 25901, effect: 'cloth', times: [.29, .44, .59, .91] });
  const frame = foley({ id: 25902, effect: 'snap', times: [.43, .71, .77] });
  const wind = foley({ id: 25903, effect: 'howl' });
  await wav('259-acecho-effect', 2.2, time => .61 * canvas(time) + .52 * frame(time) + .33 * wind(time), .05);
}
if (volume === 'ls-3' && selected(299)) {
  const flash = foley({ id: 29901, effect: 'hum' });
  const pillars = foley({ id: 29902, effect: 'glass', times: [.42, .77, 1.08] });
  await wav('299-desvio-effect', 2.2, time => .55 * flash(time) + .56 * pillars(time), .05);
}
if (volume === 'ls-3' && selected(94)) {
  await wav('94-fatal-effect', 2.2, foley({ id: 9409, effect: 'river-escape' }), .05);
}
if (volume === 'ls-3' && selected(170)) {
  await wav('170-reveal-effect', 2.2, foley({ id: 17001, effect: 'marsh-hiss' }), .05);
}
