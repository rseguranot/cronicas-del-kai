import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { zipSync } from 'fflate';
import { catalog } from '../src/catalog.js';

const source = resolve(process.argv[2] ?? '.private/books');
const output = resolve(process.argv[3] ?? '.private/collections/senderos-kai-libros.zip');
const manifest = await readFile(join(source, 'catalog.json'));
const checksums = new Map(JSON.parse(manifest).files.map(book => [book.file, book.sha256]));
const files = { 'catalog.json': manifest };
for (const item of catalog) {
  const name = item.download.split('/').at(-1);
  const file = await readFile(join(source, name));
  if (createHash('sha256').update(file).digest('hex') !== checksums.get(name)) throw new Error(`SHA-256 inesperado para ${name}.`);
  files[name] = file;
}
await mkdir(dirname(output), { recursive: true });
await writeFile(output, zipSync(files, { level: 0 }));
console.log(`Colección preparada con ${catalog.length} ZIP verificados.`);
