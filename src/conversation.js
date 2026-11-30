const speechAbbreviation = /\b(?:dice|dijo|diciéndote|balbucea|pregunta|preguntó|responde|respondió|exclama|exclamó|grita|gritó|susurra|susurró|vocea|voceó|murmura|murmuró|musita|musitó|contesta|contestó|implora|imploró|vociferan?|informa|informó|comenta|comentó|replica|replicó|declara|declaró|ordena|ordenó|retumba|retumbó|anuncia|anunció|interrumpe|interrumpió|saluda|saludó|farfulla|farfulló|gruñe|gruñó|gime|gimió)\b/iu;
const additionalAttribution = /\b(?:exclaman|gritan|interviene|intervino|aconseja|aconsejó|añade|añadió|explica|explicó|llama|llamó|presume|presumió|comienza|comenzó|afirma|afirmó|chilla|chilló|jadea|jadeó|prorrumpe|prorrumpió|atruena|atronó|protesta|protestó|rezonga|rezongó|brama|bramó|inquiere|inquirió|dicen|suplica|suplicó|truena|tronó|se burla|se burló|increpa|increpó|acusa|acusó)\b/iu;
const isAttribution = text => speechAbbreviation.test(text) || additionalAttribution.test(text);
const spokenByPlayer = /^(?:dices|declaras|gritas|preguntas|respondes|replicas|exclamas|murmuras|susurras|comentas|sugieres|interrumpes)\b/iu;

export function mentionsSpeech(scene) {
  return scene.text.some(text => speechAbbreviation.test(text) || /\b(?:te explic[aó]|te cuent[aó]|te adviert[eió]|te inform[aó]|te orden[aó]|le dices|le preguntas|le respondes|le cuentas)\b/iu.test(text));
}

function directSpeech(paragraph, previous) {
  const quoted = paragraph.match(/^\s*[‘«“](\s*[-–—])?\s*(.+?)[’»”](.*)$/su);
  const spokenVerse = /(?:(?:voz de la calavera pronuncia los siguientes versos|la calavera .*te habla[^:]*|aparece de nuevo la calavera y [^:]*mensaje[^:]*|una voz [^:]*resuena[^:]*):|(?:retorno|regreso) de la (?:odiada )?calavera\.)$/iu;
  if (quoted && (quoted[1] || isAttribution(quoted[3]) || spokenVerse.test(previous ?? ''))) {
    return { text: quoted[2].trim(), tail: quoted[3].trim().replace(/^\s*[-–—]\s*/, '') };
  }
  const dash = paragraph.match(/^\s*[–—]\s*(.+?)(?:\s+[–—]\s*([^]+))?$/u);
  if (dash) return { text: dash[1].trim(), tail: dash[2]?.trim() };
  const hyphen = paragraph.match(/^\s*-\s*(?=[\p{Lu}¿¡])(.+)$/u);
  if (!hyphen) return null;
  const attribution = hyphen[1].match(/^(.+?)(?:\s+-|\s*[–—])((?:[^\n–—-]|(?<=\p{L})-(?=\p{L}))+?)(?!(?<=\p{L})-(?=\p{L}))[–—-]([,.;:!?]?)(.*)$/u);
  if (attribution && (isAttribution(attribution[2]) || spokenByPlayer.test(attribution[2]) || /^(?:sigue \p{Lu}|la voz denota)\b/u.test(attribution[2].trim()))) {
    const player = spokenByPlayer.test(attribution[2]);
    const punctuation = /[.!?…]$/u.test(attribution[1]) ? '' : attribution[3];
    const comments = [attribution[2].trim() + '.'];
    const continuation = attribution[4].trimStart().replace(/^[-–—]\s*/u, '')
      .replace(/\s+[-–—]((?:añade|explica)\b[^.!?–—-]*)([-–—][,.;:!?]?|\.$)/giu, (_, comment, closing) => {
        comments.push(comment.trim() + '.');
        return closing.replace(/^[-–—]/u, '');
      });
    return { text: `${attribution[1]}${punctuation}${continuation ? ' ' + continuation : ''}`.trim(), tail: comments.join(' '),
      ...(player ? { speaker: 'Tú', side: 'right' } : {}) };
  }
  const closing = hyphen[1].match(/^(.+?)\s+[-–—](.+)$/u);
  if (closing && (isAttribution(closing[2]) || spokenByPlayer.test(closing[2]) ||
      /^(?:al decir esto|te indica|te desea|sus palabras resuenan)\b/iu.test(closing[2]))) {
    const player = spokenByPlayer.test(closing[2]);
    return { text: closing[1].trim(), tail: closing[2].replace(/^\p{Ll}/u, char => char.toUpperCase()),
      ...(player ? { speaker: 'Tú', side: 'right' } : {}) };
  }
  return { text: hyphen[1].trim() };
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
    const embedded = !authored.length && detectSpeech ? text.match(/^(\p{L}[^:]*:)\s+([-–—].+)$/su) : null;
    const lead = embedded && isAttribution(embedded[1]) ? embedded : null;
    const speech = !authored.length && detectSpeech ? directSpeech(lead?.[2] ?? text, scene.text[index - 1]) : null;
    if (!speech?.text) { parts.push({ text }); continue; }
    if (lead) parts.push({ text: lead[1] });
    addLine({ speaker: speech.speaker ?? 'Interlocutor', side: speech.side, text: speech.text });
    if (speech.tail) parts.push({ text: speech.tail });
  }
  for (const line of authored) addLine(line);
  return { parts, lines };
}
