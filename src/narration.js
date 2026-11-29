let current = 0;

export function stopNarration() {
  current++;
  globalThis.speechSynthesis?.cancel();
}

export function narrate(scene, volume, onError) {
  const synth = globalThis.speechSynthesis;
  const local = synth?.getVoices().filter(voice => voice.localService && /^es(?:-|$)/i.test(voice.lang))
    .sort((a, b) => (a.voiceURI ?? '').localeCompare(b.voiceURI ?? ''));
  if (!local?.length || !globalThis.SpeechSynthesisUtterance) return false;
  stopNarration();
  const revision = current;
  let speaker = 0;
  for (const character of scene.speaker ?? '') speaker = ((speaker * 31) + character.codePointAt(0)) >>> 0;
  const paragraphs = scene.text.flatMap(line => line.split(/(«[^»]+»|“[^”]+”)/g)).filter(line => line.trim());
  const chunks = paragraphs.flatMap(line => line.match(/.{1,230}(?:\s|$)|.{1,230}/gs).map(text => ({ text, dialogue: /^[«“]/.test(line) })));
  if (!chunks.length) return false;
  const queue = index => {
    if (revision !== current || index >= chunks.length) return;
    const { text, dialogue } = chunks[index];
    const utterance = new SpeechSynthesisUtterance(text.replace(/[«»“”]/g, '').trim());
    utterance.voice = local[scene.speaker ? speaker % local.length : dialogue && local.length > 1 ? 1 : 0];
    utterance.lang = utterance.voice.lang;
    utterance.volume = volume;
    utterance.rate = scene.speaker ? 0.93 + (speaker % 9) / 100 : dialogue ? 1 : 0.93;
    utterance.pitch = scene.speaker ? 0.93 + (speaker % 13) / 100 : dialogue ? 1.07 : 1;
    utterance.onend = () => queue(index + 1);
    utterance.onerror = () => { if (revision === current) onError(); };
    synth.speak(utterance);
  };
  queue(0);
  return true;
}
