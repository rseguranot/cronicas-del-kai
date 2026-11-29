const speechAbbreviation = /\b(?:dice|dijo|pregunta|preguntó|responde|respondió|exclama|exclamó|grita|gritó|susurra|susurró|murmura|murmuró|contesta|contestó|implora|imploró|vocifera)\b/iu;
const introducesUnattributedSpeech = /(?:se vuelve para saludarte|toma tu mano derecha entre las suyas|todas las voces se callan|se acerca a ti y reconoce tu capa|te hace una reverencia|lo que va a decirte|te lo tiende|Banedon se despide de ti|pequeño medallón de la Estrella de Cristal)\.$/iu;
const spokenByPlayer = /^(?:dices|gritas|preguntas|respondes|exclamas|murmuras|susurras)\b/iu;

export function mentionsSpeech(scene) {
  return scene.text.some(text => speechAbbreviation.test(text) || /\b(?:te explic[aó]|te cuent[aó]|te adviert[eió]|te inform[aó]|te orden[aó]|le dices|le preguntas|le respondes|le cuentas)\b/iu.test(text));
}

function directSpeech(paragraph, previous) {
  const quoted = paragraph.match(/^\s*[‘«“](\s*[-–—])?\s*(.+?)[’»”](.*)$/su);
  if (quoted && (quoted[1] || speechAbbreviation.test(quoted[3]) || (previous?.endsWith(':') && speechAbbreviation.test(previous)))) {
    return { text: quoted[2].trim(), tail: quoted[3].trim().replace(/^\s*[-–—]\s*/, '') };
  }
  const dash = paragraph.match(/^\s*[–—]\s*(.+?)(?:\s+[–—]\s*([^]+))?$/u);
  if (dash) return { text: dash[1].trim(), tail: dash[2]?.trim() };
  const hyphen = paragraph.match(/^\s*-(?=[\p{Lu}¿¡])(.+)$/u);
  if (!hyphen) return null;
  const attribution = hyphen[1].match(/^(.+?)(?:\s+-|\s*[–—])([^\n–—-]+)[–—-]([,.;:!?]?)(.*)$/u);
  if (attribution && (speechAbbreviation.test(attribution[2]) || spokenByPlayer.test(attribution[2]) || /^sigue \p{Lu}/u.test(attribution[2].trim()))) {
    const player = spokenByPlayer.test(attribution[2]);
    const punctuation = /[.!?…]$/u.test(attribution[1]) ? '' : attribution[3];
    return { text: `${attribution[1]}${punctuation}${attribution[4]}`.trim(), tail: attribution[2].trim() + '.',
      ...(player ? { speaker: 'Tú', side: 'right' } : {}) };
  }
  if (previous && ((previous.endsWith(':') && speechAbbreviation.test(previous)) || introducesUnattributedSpeech.test(previous))) {
    return { text: hyphen[1].trim() };
  }
  return null;
}

export function visibleReadingParts(parts, step) {
  const pendingChat = parts.findIndex(part => part.chat?.at(-1) >= step);
  return pendingChat === -1 ? parts : parts.slice(0, pendingChat + 1);
}

export function readingContent(scene, detectSpeech = false) {
  const authored = Array.isArray(scene.dialogue) ? scene.dialogue : scene.dialogue ? [scene.dialogue] : [];
  const parts = [];
  const lines = [];
  const addLine = line => {
    let group = parts.at(-1);
    if (!group?.chat) { group = { chat: [] }; parts.push(group); }
    group.chat.push(lines.length);
    lines.push({ ...line, ...scene.chatMedia?.[lines.length] });
  };
  for (const [index, text] of scene.text.entries()) {
    const speech = !authored.length && detectSpeech ? directSpeech(text, scene.text[index - 1]) : null;
    if (!speech?.text) { parts.push({ text }); continue; }
    addLine({ speaker: speech.speaker ?? 'Interlocutor', side: speech.side, text: speech.text });
    if (speech.tail) parts.push({ text: speech.tail });
  }
  for (const line of authored) addLine(line);
  return { parts, lines };
}
