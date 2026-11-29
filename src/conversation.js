const speechAbbreviation = /\b(?:dice|dijo|pregunta|preguntó|responde|respondió|exclama|exclamó|grita|gritó|susurra|susurró|murmura|murmuró|contesta|contestó)\b/iu;

export function mentionsSpeech(scene) {
  return scene.text.some(text => speechAbbreviation.test(text) || /\b(?:te explic[aó]|te cuent[aó]|te adviert[eió]|te inform[aó]|te orden[aó]|le dices|le preguntas|le respondes|le cuentas)\b/iu.test(text));
}

function directSpeech(paragraph, previous) {
  const quoted = paragraph.match(/^\s*[‘«“](\s*[-–—])?\s*(.+?)[’»”](.*)$/su);
  if (quoted && (quoted[1] || speechAbbreviation.test(quoted[3]) || (previous?.endsWith(':') && speechAbbreviation.test(previous)))) {
    return { text: quoted[2].trim(), tail: quoted[3].trim().replace(/^\s*[-–—]\s*/, '') };
  }
  const dash = paragraph.match(/^\s*[–—]\s*(.+?)(?:\s+[–—]\s*([^]+))?$/u);
  return dash ? { text: dash[1].trim(), tail: dash[2]?.trim() } : null;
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
    addLine({ speaker: 'Interlocutor', text: speech.text });
    if (speech.tail) parts.push({ text: speech.tail });
  }
  for (const line of authored) addLine(line);
  return { parts, lines };
}
