import { zipSync } from './vendor/fflate.js';
import { categories, validRun } from './engine.js';
import { unzip } from './import.js';
import { editionFingerprint } from './edition.js';
import { addAttachment, personalEntries } from './personal-media.js';

const backupPath = 'respaldo.json';
const maxBackup = 96 * 1024 * 1024;

export const defaultPreferences = { sound: false, diceAnimation: true, textSize: 'normal', volume: { ambiente: 0.4, musica: 0.27, efectos: 0.72, voces: 0.86 } };

export function preferences(value) {
  return {
    sound: value?.sound === true, diceAnimation: value?.diceAnimation !== false,
    textSize: ['normal', 'grande', 'muy-grande'].includes(value?.textSize) ? value.textSize : 'normal',
    volume: Object.fromEntries(categories.map(key => {
      const candidate = value?.volume?.[key];
      return [key, Number.isFinite(candidate) && candidate >= 0 && candidate <= 1 ? candidate : defaultPreferences.volume[key]];
    }))
  };
}

export async function makeBackup(records, runs, settings) {
  const files = {};
  const books = [];
  let size = 0;
  for (const [id, data] of records) {
    const run = runs.get(id);
    const attachments = personalEntries(data).map(({ path, bytes, ...entry }) => {
      const file = `${id}/${path}`;
      size += bytes.length;
      files[file] = bytes;
      return { ...entry, file };
    });
    if (!run && !attachments.length) continue;
    const edition = await editionFingerprint(data.book);
    if (attachments.length || (validRun(data.book, run) && (!run.edition || run.edition === edition))) {
      books.push({ id, edition, run: validRun(data.book, run) && (!run.edition || run.edition === edition) ? run : null, attachments });
    }
  }
  for (const [id, run] of runs) {
    if (!records.has(id) && /^[a-f\d]{64}$/i.test(run?.edition)) books.push({ id, edition: run.edition, run, attachments: [] });
  }
  files[backupPath] = new TextEncoder().encode(JSON.stringify({ version: 1, kind: 'senderos-kai-backup', settings: preferences(settings), books }));
  if (size + files[backupPath].length > maxBackup - 1024 * 1024) throw new Error('El respaldo supera 95 MiB. Exporta las partidas individualmente y conserva tus archivos multimedia.');
  return new Blob([zipSync(files, { level: 0 })], { type: 'application/zip' });
}

export async function readBackup(file, installed) {
  const files = await unzip(file, name => name === backupPath || /^[a-zA-Z0-9_-]+\/personal\/[a-zA-Z0-9_-]+\/[a-z-]+\d*$/.test(name));
  if (!files.has(backupPath)) throw new Error('Selecciona un respaldo de Senderos del Kai.');
  const info = JSON.parse(new TextDecoder().decode(files.get(backupPath)));
  if (info?.kind !== 'senderos-kai-backup' || info.version !== 1 || !Array.isArray(info.books) || info.books.length > 100) throw new Error('Formato de respaldo incompatible.');
  const records = [];
  const skipped = [];
  const seen = new Set();
  for (const entry of info.books) {
    if (!entry || typeof entry.id !== 'string' || !Array.isArray(entry.attachments) || seen.has(entry.id)) throw new Error('El respaldo contiene un volumen inválido.');
    seen.add(entry.id);
    const target = installed.get(entry.id);
    if (!target || await editionFingerprint(target.book) !== entry.edition) { skipped.push(entry.id); continue; }
    if (entry.run && !validRun(target.book, entry.run)) throw new Error('El respaldo contiene una partida inválida.');
    let data = target;
    for (const resource of entry.attachments) {
      if (!resource || resource.file !== `${entry.id}/personal/${resource.section}/${resource.kind}`) throw new Error('El respaldo contiene un recurso inválido.');
      data = addAttachment(data, resource.section, { ...resource, bytes: files.get(resource.file) });
    }
    records.push({ id: entry.id, data: data === target ? null : data, run: entry.run ? { ...entry.run, edition: entry.edition } : null });
  }
  return { records, skipped, settings: preferences(info.settings) };
}
