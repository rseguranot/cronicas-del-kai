import { cueKey } from './engine.js';

const tracks = new Map();
let serial = 0;
let context;

export function unlockAudio() {
  try {
    const AudioContext = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!AudioContext) return;
    context ??= new AudioContext();
    if (context.state !== 'running') context.resume().catch(() => {});
  } catch { context = undefined; }
}

function volume(track, multiplier = 1) {
  const level = track.level * multiplier;
  if (track.gain) track.gain.gain.value = level;
  else track.audio.volume = level;
}

function release(track) {
  track.audio.pause();
  track.source?.disconnect();
  track.gain?.disconnect();
}

export function stopAudio() {
  serial++;
  for (const track of tracks.values()) release(track);
  tracks.clear();
}

export async function playScene({ scene, run, settings, resolveMedia, onHeard, onBlocked }) {
  if (!settings.sound) { stopAudio(); return; }
  const revision = ++serial;
  const cues = (scene.audio ?? []).flatMap((clip, index) => {
    const source = resolveMedia(clip.src);
    const key = cueKey(run.scene, run.turn, clip, index);
    const id = clip.loop ? `loop:${clip.category}:${source}` : `cue:${run.turn}:${index}:${source}`;
    if (!source || !settings.volume[clip.category] || (key && run.heard.includes(key) && !tracks.has(id))) return [];
    return [{ clip, source, key, id }];
  });
  const current = new Set(cues.map(cue => cue.id));
  for (const [id, track] of tracks) {
    if (!current.has(id)) { tracks.delete(id); release(track); }
  }
  const updateMix = () => {
    const voicePlaying = [...tracks.values()].some(track => track.category === 'voces' && track.playing);
    for (const track of tracks.values()) volume(track, voicePlaying && ['musica', 'ambiente'].includes(track.category) ? 0.4 : 1);
  };
  await Promise.all(cues.map(async ({ clip, source, key, id }) => {
    const existing = tracks.get(id);
    if (existing) { existing.level = settings.volume[clip.category]; updateMix(); return; }
    const audio = new Audio(source);
    audio.loop = Boolean(clip.loop);
    const track = { audio, category: clip.category, level: settings.volume[clip.category], playing: false };
    if (context && context.state !== 'closed') {
      try {
        track.gain = context.createGain();
        track.source = context.createMediaElementSource(audio);
        track.source.connect(track.gain).connect(context.destination);
      } catch { track.gain = undefined; }
    }
    tracks.set(id, track);
    updateMix();
    audio.addEventListener('playing', () => { track.playing = true; updateMix(); });
    audio.addEventListener('ended', () => {
      if (tracks.get(id) === track) tracks.delete(id);
      release(track);
      updateMix();
    }, { once: true });
    try {
      await audio.play();
      if (revision === serial && key) await onHeard(key);
    } catch (error) {
      if (tracks.get(id) === track) tracks.delete(id);
      release(track);
      updateMix();
      if (revision === serial && error.name === 'NotAllowedError') onBlocked();
    }
  }));
}
