import { createHash } from 'node:crypto';
import { access, cp, lstat, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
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
const exampleMedia = /^(?:dialogo-(?:barranco|refugio).*\.wav|(?:hero|scout|traveler|grip|miss|rope|lantern)\.jpg|(?:wind|score|grip|miss)\.wav)$/;
const sceneMaster = /^media\/scenes\/ls-\d+\/\d+(?:-[a-z]+)?-(?:ambient|music|effect)\.wav$/u;
for (const name of core) {
  await cp(join(root, name), join(target, name), { recursive: true,
    filter: async source => {
      if (name !== 'media') return true;
      if (exampleMedia.test(source.split(/[\\/]/).at(-1))) return false;
      if (!sceneMaster.test(relative(root, source).replaceAll('\\', '/'))) return true;
      await access(source.replace(/\.wav$/u, '.mp3')).catch(error => {
        if (error.code !== 'ENOENT') throw error;
        throw new Error(`Falta la pista comprimida de ${relative(root, source)}. Ejecuta scripts/compress-scene-audio.py.`);
      });
      return false;
    } });
}
const config = await readFile(join(root, '.private', 'library-config.json'), 'utf8')
  .then(value => JSON.parse(value.replace(/^\uFEFF/, '')))
  .catch(error => { if (error.code !== 'ENOENT') throw error; return {}; });
const endpoint = process.env.KAI_BOOK_ENDPOINT ?? config.endpoint ?? '';
if (endpoint) {
  const url = new URL(endpoint);
  if (url.protocol !== 'https:' || !url.hostname.endsWith('.on.aws') || url.href !== `${url.origin}/`) {
    throw new Error('Dirección de la biblioteca privada inválida.');
  }
}
const accessModule = join(target, 'src', 'private-library.js');
await writeFile(accessModule, (await readFile(accessModule, 'utf8')).replace("'__KAI_ENDPOINT__'", JSON.stringify(endpoint)));
const index = join(target, 'index.html');
await writeFile(index, (await readFile(index, 'utf8')).replace('__KAI_CONNECT__', endpoint ? ` ${new URL(endpoint).origin}` : ''));
const vendor = join(target, 'src', 'vendor');
await mkdir(vendor);
await cp(join(root, 'node_modules', 'fflate', 'esm', 'browser.js'), join(vendor, 'fflate.js'));
await cp(join(root, 'node_modules', 'fflate', 'LICENSE'), join(vendor, 'fflate-LICENSE.txt'));
const files = (await readdir(target, { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile())
  .map(entry => join(entry.parentPath.slice(target.length), entry.name).replaceAll('\\', '/').replace(/^\//, ''))
  .sort();
const castilloVoices = files.filter(path => /^media\/scenes\/ls-7\/\d+-voz-\d+\.mp3$/u.test(path));
const castilloProduction = join(target, 'src', 'castillo-production.js');
const production = await readFile(castilloProduction, 'utf8');
await writeFile(castilloProduction, production.replace("'__KAI_CASTILLO_VOICE_MANIFEST__'", JSON.stringify(castilloVoices)));
const hash = createHash('sha256');
const sceneMedia = {};
const assets = [];
for (const path of files) {
  const bytes = await readFile(join(target, path));
  hash.update(path).update(bytes);
  if (path === 'src/worker.template') continue;
  const name = `./${path}`;
  if (path.startsWith('media/scenes/') && !/^media\/scenes\/ls-1\/(?:[1-9]|10)(?:[.-])/u.test(path)) {
    sceneMedia[name] = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
  } else assets.push(name);
}
const revision = hash.digest('hex').slice(0, 16);
const template = await readFile(join(root, 'src', 'worker.template'), 'utf8');
await rm(join(target, 'src', 'worker.template'));
await writeFile(join(target, 'sw.js'), template.replace('__REVISION__', revision).replace('__ASSETS__', JSON.stringify(assets))
  .replace('__SCENE_MEDIA__', JSON.stringify(sceneMedia)));
console.log(`Compilación ${revision}: ${assets.length} archivos base y ${Object.keys(sceneMedia).length} recursos descargables por volumen.`);
