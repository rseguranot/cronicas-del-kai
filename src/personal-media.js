import { categories } from './engine.js';

export const maxAttachment = 32 * 1024 * 1024;
const imageTypes = ['image/avif', 'image/webp', 'image/jpeg', 'image/png'];
const audioTypes = ['audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/ogg', 'audio/wav', 'audio/x-wav'];

export function validAttachment(kind, bytes, type) {
  const isImage = kind === 'image' || /^portrait-\d+$/.test(kind);
  return (isImage || categories.includes(kind) || /^voice-\d+$/.test(kind)) &&
    (isImage ? imageTypes : audioTypes).includes(type) && bytes instanceof Uint8Array && bytes.length > 0 && bytes.length <= maxAttachment;
}

export function addAttachment(data, section, { kind, bytes, type, frequency }) {
  const current = data.book.scenes[section];
  if (!current || !Object.hasOwn(data.book.scenes, section) || !validAttachment(kind, bytes, type)) throw new Error('La imagen o el audio de la escena no tiene un formato compatible.');
  const path = `personal/${section}/${kind}`;
  const scene = { ...current };
  if (kind === 'image') scene.image = path;
  else if (categories.includes(kind)) {
    if (!['entrada', 'partida', 'siempre'].includes(frequency)) throw new Error('Frecuencia de audio inválida.');
    scene.audio = [...(scene.audio ?? []).filter(clip => clip.src !== path), { src: path, category: kind, frequency, loop: kind === 'ambiente' || kind === 'musica' }];
  } else {
    const [target, index] = kind.split('-');
    const attribute = target === 'portrait' ? 'image' : 'audio';
    scene.chatMedia = { ...scene.chatMedia, [index]: { ...scene.chatMedia?.[index], [attribute]: path } };
  }
  return { book: { ...data.book, scenes: { ...data.book.scenes, [section]: scene } }, media: { ...data.media, [path]: { bytes, type } } };
}

export function personalEntries(data) {
  return Object.entries(data.media).flatMap(([path, value]) => {
    const [, section, kind] = path.match(/^personal\/([a-zA-Z0-9_-]+)\/([a-z-]+\d*)$/) ?? [];
    if (!section || !validAttachment(kind, value.bytes, value.type)) return [];
    const frequency = data.book.scenes[section]?.audio?.find(clip => clip.src === path)?.frequency ?? 'entrada';
    return [{ path, section, kind, bytes: value.bytes, type: value.type, frequency }];
  });
}
