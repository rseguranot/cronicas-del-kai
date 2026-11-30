import { validateBook } from './engine.js';
import { inflateSync } from './vendor/fflate.js';
import { catalog } from './catalog.js';

const maxBytes = 96 * 1024 * 1024;
const htmlName = /\.(x?html?|xht)$/i;
const supportedMedia = /\.(avif|webp|jpe?g|png|mp3|m4a|ogg|wav)$/i;
const decoder = new TextDecoder();
const references = new Map(Object.entries({
  tssf: 'Introducción', gamerulz: 'Reglas', discplnz: 'Disciplinas', equipmnt: 'Equipo', cmbtrulz: 'Combate',
  crtable: 'Tabla de combate', random: 'Tabla de azar', map: 'Mapa', levels: 'Rangos'
}));
const crcTable = Uint32Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit++) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  return value;
});

function checksum(bytes) {
  let state = 0xffffffff;
  for (const byte of bytes) state = crcTable[(state ^ byte) & 255] ^ (state >>> 8);
  return (state ^ 0xffffffff) >>> 0;
}

export async function unzip(file, include = name => htmlName.test(name) || supportedMedia.test(name) || /(?:^|\/)book\.json$/i.test(name)) {
  if (file.size > maxBytes) throw new Error('El archivo supera el límite de 96 MiB.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const view = new DataView(bytes.buffer);
  let end = bytes.length - 22;
  const start = Math.max(0, end - 65535);
  while (end >= start && (view.getUint32(end, true) !== 0x06054b50 || end + 22 + view.getUint16(end + 20, true) !== bytes.length)) end--;
  if (end < start) throw new Error('El archivo ZIP no tiene un índice válido.');
  const count = view.getUint16(end + 10, true);
  let offset = view.getUint32(end + 16, true);
  let total = 0;
  const entries = new Map();
  if (count > 6000 || view.getUint16(end + 4, true) || view.getUint16(end + 6, true)) throw new Error('El ZIP tiene demasiados archivos o está dividido.');
  for (let i = 0; i < count; i++) {
    if (offset + 46 > end || view.getUint32(offset, true) !== 0x02014b50) throw new Error('Índice ZIP incompleto.');
    const flags = view.getUint16(offset + 8, true);
    const method = view.getUint16(offset + 10, true);
    const expectedCrc = view.getUint32(offset + 16, true);
    const packed = view.getUint32(offset + 20, true);
    const size = view.getUint32(offset + 24, true);
    const nameSize = view.getUint16(offset + 28, true);
    const local = view.getUint32(offset + 42, true);
    const name = decoder.decode(bytes.subarray(offset + 46, offset + 46 + nameSize));
    offset += 46 + nameSize + view.getUint16(offset + 30, true) + view.getUint16(offset + 32, true);
    if (!include(name)) continue;
    total += size;
    if (total > maxBytes || flags & 1 || ![0, 8].includes(method) || local + 30 > end || view.getUint32(local, true) !== 0x04034b50) throw new Error('El paquete es demasiado grande, usa cifrado o tiene una entrada inválida.');
    const body = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
    if (body + packed > end) throw new Error('ZIP incompleto.');
    const input = bytes.subarray(body, body + packed);
    const data = method === 8 ? inflateSync(input, { out: new Uint8Array(size) }) : input;
    if (data.byteLength !== size || checksum(data) !== expectedCrc) throw new Error('El ZIP está incompleto o contiene un archivo dañado.');
    entries.set(name, data);
  }
  return entries;
}

export function collectionFile(file) {
  return /^senderos-kai-libros(?:\s*\(\d+\))?\.zip$/i.test(file.name);
}

export async function unpackCollection(file) {
  const books = catalog.map(slot => ({ slot, name: slot.download.split('/').at(-1) }));
  const names = new Set(books.map(book => book.name));
  const found = await unzip(file, name => names.has(name));
  if (found.size !== books.length) throw new Error('La colección debe incluir los 12 ZIP oficiales.');
  return books.map(({ slot, name }) => ({ slot, file: new File([found.get(name)], name, { type: 'application/zip' }) }));
}

function textOf(node) {
  const walker = node.ownerDocument.createTreeWalker(node, NodeFilter.SHOW_TEXT, {
    acceptNode: child => child.parentElement?.closest('script,style,template,noscript') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
  });
  let text = '';
  while (walker.nextNode()) text += walker.currentNode.nodeValue;
  return text.replace(/\s+/g, ' ').trim();
}

function parseMarkup(html) {
  const cleaned = html.replace(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-f]+;)([a-z][a-z0-9]+);/gi, (entity, name) => {
    const element = document.createElement('textarea');
    element.innerHTML = `&${name};`;
    return element.value === entity ? `&amp;${name};` : [...element.value].map(character => `&#${character.codePointAt(0)};`).join('');
  });
  const doc = new DOMParser().parseFromString(cleaned, 'application/xml');
  if (doc.querySelector('parsererror')) throw new Error('El archivo HTML debe ser XHTML válido. Para HTML general, usa el formato JSON.');
  return doc;
}

function readMarkup(raw) {
  const charset = decoder.decode(raw.subarray(0, 4096)).match(/(?:charset|encoding)\s*=\s*["']?([\w-]+)/i)?.[1];
  return parseMarkup(charset ? new TextDecoder(charset).decode(raw) : decoder.decode(raw));
}

function sectionBlocks(node) {
  const heading = node.closest('h1,h2,h3,h4,h5,h6');
  if (!heading) return [node.querySelector('.maintext') ?? node];
  const blocks = [];
  for (let child = heading.nextElementSibling; child && !child.matches('h1,h2,h3,h4,h5,h6'); child = child.nextElementSibling) blocks.push(child);
  return blocks;
}

function localAsset(path, value, entries) {
  if (!value || !supportedMedia.test(value)) return null;
  const base = new URL(path, 'https://archivo.invalid/');
  const link = new URL(value, base);
  if (link.origin !== base.origin) return null;
  const name = decodeURIComponent(link.pathname.slice(1));
  return entries.has(name) ? name : null;
}

function imagesFor(nodes, path, entries) {
  const images = new Set();
  for (const node of nodes) {
    const candidates = [...node.querySelectorAll('img[src],a[href]')];
    if (node.matches('img[src],a[href]')) candidates.unshift(node);
    for (const candidate of candidates) {
      if (candidate.matches('img[src]') && candidate.getAttribute('alt') === '') continue;
      const thumbnail = candidate.getAttribute('src');
      const linked = candidate.getAttribute('href')?.match(/^(ill\d+[a-z]?)\.htm[l]?$/i)?.[1];
      const full = linked ?? thumbnail?.match(/^small(\d+[a-z]?)\./i)?.[1]?.replace(/^/, 'ill');
      const image = (full && localAsset(path, `${full}.png`, entries)) || localAsset(path, thumbnail, entries);
      if (image) images.add(image);
    }
  }
  return [...images];
}

function readXhtml(entries, slot) {
  const scenes = Object.create(null);
  const reference = [];
  const multipart = [...entries.keys()].some(path => /(?:^|\/)sect\d+\./i.test(path));
  let title = slot?.title;
  let license = '';
  for (const [path, file] of entries) {
    if (!htmlName.test(path)) continue;
    if (/(?:^|\/)(?:license|licencia)\./i.test(path)) {
      try {
        const notice = readMarkup(file);
        license = textOf(notice.querySelector('body') ?? notice.documentElement);
      } catch { /* Some archives include an auxiliary HTML notice with a different markup format. */ }
      continue;
    }
    const sectionPath = path.match(/(?:^|\/)sect(\d+)\./i);
    if (!sectionPath && multipart) {
      const key = path.split('/').at(-1).split('.')[0].toLowerCase();
      if (references.has(key)) {
        try {
          const doc = readMarkup(file);
          const node = doc.querySelector('.maintext') ?? doc.querySelector('body');
          if (node) {
            const section = { key, title: references.get(key), text: [...node.querySelectorAll('p,li')].map(textOf).filter(Boolean),
              headings: [...node.querySelectorAll('h4,dt')].map(textOf).filter(Boolean), images: imagesFor([node], path, entries) };
            if (key === 'discplnz') {
              section.details = Object.create(null);
              let name;
              for (const part of node.querySelectorAll('h4,dt,p,li')) {
                const content = textOf(part);
                if (!content || part.closest('.copyright') || /^copyright\b/iu.test(content)) continue;
                if (part.matches('h4,dt')) {
                  name = content;
                  section.details[name] ??= [];
                } else if (name) section.details[name].push(content);
              }
            }
            reference.push(section);
          }
        } catch { /* Auxiliary files vary between editions. */ }
      }
      continue;
    }
    const doc = readMarkup(file);
    title ??= doc.querySelector('title')?.textContent.trim().replace(/:\s*\d+$/, '');
    license ||= doc.querySelector('.copyright')?.textContent.replace(/\s+/g, ' ').trim() ?? '';
    const sections = sectionPath ? [[sectionPath[1], [doc.querySelector('.maintext') ?? doc.querySelector('body')]]] : [...doc.querySelectorAll('[id]')].flatMap(node => {
      const id = node.getAttribute('id').match(/^sect(\d+)$/i)?.[1];
      return id ? [[id, sectionBlocks(node)]] : [];
    });
    for (const [id, blocks] of sections) {
      const nodes = blocks.filter(Boolean);
      const text = [];
      const choices = [];
      const paragraphs = nodes.flatMap(node => node.matches('p,li') ? [node] : [...node.querySelectorAll('p,li')]);
      for (const paragraph of paragraphs) {
        const label = textOf(paragraph);
        if (!label) continue;
        const links = [...paragraph.querySelectorAll('a[href]')].flatMap(link => {
          const to = link.getAttribute('href').match(/(?:^|\/|#)sect(\d+)(?:\.[a-z]+)?$/i)?.[1];
          return to ? [{ to, label: textOf(link) }] : [];
        });
        if (links.length === 1 && paragraph.getAttribute('class')?.split(/\s+/).includes('choice')) choices.push({ to: links[0].to, label });
        else {
          text.push(label);
          choices.push(...links.filter(link => link.label));
        }
      }
      const [image, ...gallery] = imagesFor(nodes, path, entries);
      scenes[id] = { title: `Sección ${id}`, text, choices, image, gallery };
    }
  }
  if (!Object.hasOwn(scenes, '1')) throw new Error('No se encontró la sección 1. El ZIP necesita los archivos sect1.htm, sect2.htm y sus secciones enlazadas.');
  reference.sort((a, b) => [...references.keys()].indexOf(a.key) - [...references.keys()].indexOf(b.key));
  return { id: slot?.id ?? 'importado', title: title || 'Libro importado', start: '1', mode: 'manual', scenes, license, reference };
}

function packageMedia(book, entries, root) {
  const media = {};
  const attach = path => {
    if (typeof path !== 'string' || !/^[\w ./-]+$/.test(path) || path.startsWith('/') || path.split('/').includes('..') || !supportedMedia.test(path)) return null;
    const entry = entries.get(`${root}${path}`);
    if (!entry) return null;
    const format = path.split('.').at(-1).toLowerCase();
    const type = ({ jpg: 'image/jpeg', jpeg: 'image/jpeg', mp3: 'audio/mpeg', m4a: 'audio/mp4', ogg: 'audio/ogg', wav: 'audio/wav' })[format] ?? `image/${format}`;
    media[path] = { bytes: entry.slice(), type };
    return path;
  };
  for (const scene of Object.values(book.scenes)) {
    scene.image = attach(scene.image);
    scene.gallery = Array.isArray(scene.gallery) ? scene.gallery.map(attach).filter(Boolean) : [];
    scene.character = attach(scene.character);
    scene.audio = (scene.audio ?? []).flatMap(clip => attach(clip.src) ? [clip] : []);
    const dialogue = Array.isArray(scene.dialogue) ? scene.dialogue : scene.dialogue ? [scene.dialogue] : [];
    for (const line of dialogue) {
      line.image = attach(line.image);
      line.audio = attach(line.audio);
    }
  }
  book.reference = Array.isArray(book.reference) ? book.reference.flatMap(entry => {
    if (!entry || typeof entry.title !== 'string' || !Array.isArray(entry.text) || !entry.text.every(line => typeof line === 'string')) return [];
    const headings = Array.isArray(entry.headings) ? entry.headings.filter(value => typeof value === 'string' && value.trim()) : [];
    const details = entry.key === 'discplnz' && entry.details && typeof entry.details === 'object' ?
      Object.fromEntries(headings.flatMap(name => Array.isArray(entry.details[name]) ?
        [[name, entry.details[name].filter(text => typeof text === 'string' && text.trim())]] : [])) : null;
    return [{ key: entry.key, title: entry.title, text: entry.text, headings,
      ...(details && Object.keys(details).length ? { details } : {}),
      images: Array.isArray(entry.images) ? entry.images.map(attach).filter(Boolean) : [] }];
  }) : [];
  return media;
}

export async function importBook(file, slot) {
  if (file.size > maxBytes) throw new Error('El archivo supera el límite de 96 MiB.');
  const entries = /\.zip$/i.test(file.name) ? await unzip(file) : new Map([[file.name, new Uint8Array(await file.arrayBuffer())]]);
  const manifest = [...entries].find(([name]) => /(?:^|\/)book\.json$/i.test(name) || (entries.size === 1 && /\.json$/i.test(name)));
  const book = validateBook(manifest ? JSON.parse(decoder.decode(manifest[1])) : readXhtml(entries, slot));
  book.id = slot?.id ?? (book.id === 'demo' ? 'mi-demo' : book.id);
  book.original = false;
  return { book, media: packageMedia(book, entries, manifest?.[0]?.replace(/[^/]*$/, '') ?? '') };
}
