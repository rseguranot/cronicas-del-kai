import { createHash } from 'node:crypto';
import { cp, lstat, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const target = resolve(root, 'dist');
if (dirname(target) !== resolve(root)) throw new Error('Destino de compilación inválido.');
const existing = await lstat(target).catch(error => {
  if (error.code !== 'ENOENT') throw error;
});
if (existing?.isSymbolicLink()) throw new Error('El destino de compilación es un enlace.');
if (existing) await rm(target, { recursive: true });
await mkdir(target);
const core = ['index.html', 'styles.css', 'manifest.webmanifest', 'src', 'media'];
for (const name of core) await cp(join(root, name), join(target, name), { recursive: true });
const vendor = join(target, 'src', 'vendor');
await mkdir(vendor);
await cp(join(root, 'node_modules', 'fflate', 'esm', 'browser.js'), join(vendor, 'fflate.js'));
await cp(join(root, 'node_modules', 'fflate', 'LICENSE'), join(vendor, 'fflate-LICENSE.txt'));
const files = (await readdir(target, { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile())
  .map(entry => join(entry.parentPath.slice(target.length), entry.name).replaceAll('\\', '/').replace(/^\//, ''))
  .sort();
const hash = createHash('sha256');
for (const path of files) hash.update(path).update(await readFile(join(target, path)));
const revision = hash.digest('hex').slice(0, 16);
const template = await readFile(join(root, 'src', 'worker.template'), 'utf8');
await rm(join(target, 'src', 'worker.template'));
const assets = files.filter(path => path !== 'src/worker.template').map(path => `./${path}`);
await writeFile(join(target, 'sw.js'), template.replace('__REVISION__', revision).replace('__ASSETS__', JSON.stringify(assets)));
console.log(`Compilación ${revision}: ${assets.length} archivos disponibles sin conexión.`);
