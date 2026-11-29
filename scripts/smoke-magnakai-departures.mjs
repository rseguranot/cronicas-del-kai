import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { chromium, devices, webkit } from 'playwright-core';
import { sceneProduction } from '../src/scene-production.js';

const site = new URL(process.argv[2] ?? 'http://127.0.0.1:4198/');
const local = ['localhost', '127.0.0.1'].includes(site.hostname);
const safari = process.argv.includes('--webkit');
const engine = safari ? webkit : chromium;
const key = local ? 'x'.repeat(43) : (await readFile('.private/kai-access-key.txt', 'utf8')).trim();
const routes = [
  {
    id: 'ls-8', title: 'La Jungla de los Horrores', archive: '08ljdlh.zip',
    opening: ['Adamas', 'Adamas'], item: 'Pase',
    branches: [
      { id: 109, label: /gran ruta del norte/iu, speakers: ['Tú', 'Paido'] },
      { id: 271, label: /viaje a tharro en barcaza/iu, speakers: Array(3).fill('Capitán de la barcaza') }
    ]
  },
  {
    id: 'ls-9', title: 'El Caldero del Miedo', archive: '09ecdm.zip',
    opening: ['Banedon', 'Banedon', 'Senador de Anari'],
    branches: [
      { id: 126, label: /detenerte e interrogar/iu, speakers: ['Banedon', 'Lortha', 'Banedon', 'Capitán de Tahou', 'Banedon'] },
      { id: 274, label: /seguir adelante sin perder/iu, speakers: [] }
    ]
  }
];

const browser = await engine.launch(safari ? {} : {
  channel: process.env.KAI_BROWSER_CHANNEL ?? (process.platform === 'win32' ? 'msedge' : 'chromium')
});

try {
  for (const volume of routes) {
    const context = await browser.newContext(devices[safari ? 'iPhone 15' : 'Pixel 7']);
    try {
      if (local) {
        const archive = await readFile('.private/books/' + volume.archive);
        await context.addInitScript(({ encoded, key }) => {
          const fetchFromBrowser = window.fetch.bind(window);
          window.fetch = (resource, options) => {
            if (resource instanceof URL && resource.hostname.endsWith('.on.aws')) {
              if (options?.headers?.['x-kai-key'] !== key) return Promise.resolve(new Response(null, { status: 401 }));
              const body = resource.pathname.endsWith('/access') ? 'OK' : Uint8Array.from(atob(encoded), char => char.charCodeAt(0));
              return Promise.resolve(new Response(body));
            }
            return fetchFromBrowser(resource, options);
          };
        }, { encoded: archive.toString('base64'), key });
      }

      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      const button = (name, parent = page) => parent.getByRole('button', { name, exact: true });
      const choice = label => page.locator('.choice').filter({ hasText: label });
      const scene = id => page.locator('[data-scene="' + id + '"]');
      const art = id => scene(id).locator('img[src$="/' + volume.id + '/' + id + '.jpg"]').evaluate(image => image.decode());
      const options = () => button('Opciones de ' + volume.title).click();
      const saved = () => page.evaluate(async id => (await import('./src/storage.js')).load('runs', id), volume.id);
      const readDialogue = async speakers => {
        for (const [index, speaker] of speakers.entries()) {
          const message = page.locator('.chat-message').nth(index);
          await message.waitFor();
          assert.equal(await message.locator('strong').innerText(), speaker);
          assert.equal(await message.getByRole('button', { name: 'Escuchar dramatización' }).count(), 1);
          assert.equal(await page.locator('.choice').count(), 0);
          await message.locator('.chat-avatar').evaluate(image => image.decode());
          await page.locator('.chat-continue').click();
        }
        await page.locator('.chat-continue').waitFor({ state: 'detached' });
      };
      const prepare = async () => {
        await page.getByRole('heading', { name: 'Introducción', exact: true }).waitFor({ timeout: 90000 })
          .catch(async error => {
            const status = await page.locator('#status').textContent();
            throw new Error(`${engine.name()} · ${volume.title} · ${status || error.message}`, { cause: error });
          });
        await button('Preparar personaje').click();
        await page.getByRole('heading', { name: 'Prepara tu personaje', exact: true }).waitFor();
        assert.equal(await page.locator('input[name="discipline"]').count(), 10);
        const selected = ['Sentido de Orientación', 'Medicina', 'Adivinación'];
        for (const name of selected) await page.getByRole('checkbox', { name, exact: true }).check();
        const gear = page.locator('input[name="gear"]');
        const supplies = await gear.evaluateAll(elements => elements.flatMap((item, index) =>
          item.parentElement.textContent.includes(' · arma') ? [] : [index]));
        for (const index of supplies.slice(0, 5)) await gear.nth(index).check();
        await button('Comenzar aventura').click();
        await scene(1).waitFor();
        await art(1);
        assert.deepEqual(new Set((await saved()).disciplines), new Set(selected));
        if (volume.item) assert.ok((await saved()).inventory.includes(volume.item));
        await readDialogue(volume.opening);
      };

      const activate = new URL(site);
      activate.hash = 'acceso=' + key;
      await page.goto(activate.href);
      await page.getByText('Biblioteca personal activada.', { exact: true }).waitFor();
      await options();
      await button('Iniciar lectura', page.getByRole('dialog')).click();
      await prepare();
      const [first, second] = volume.branches;
      await choice(first.label).click();
      await scene(first.id).waitFor();
      await art(first.id);
      await readDialogue(first.speakers);
      await page.locator('.choice').first().waitFor();
      await button('Guardar sin conexión').click();
      await page.getByText('Libro disponible sin conexión.', { exact: true }).waitFor({ timeout: 120000 });
      await context.setOffline(true);
      await page.reload();
      await options();
      await button('Continuar', page.getByRole('dialog')).click();
      await scene(first.id).waitFor();

      await button('← Biblioteca').click();
      await options();
      await button('Nueva partida').click();
      await button('Reiniciar').click();
      await prepare();
      await choice(second.label).click();
      await scene(second.id).waitFor();
      await art(second.id);
      await readDialogue(second.speakers);
      await page.locator('.choice').first().waitFor();

      const assets = [...new Set([1, first.id, second.id].flatMap(id => {
        const resource = sceneProduction(volume.id, String(id));
        return [resource.image, resource.music, resource.ambient, resource.effect,
          ...resource.dialogue.flatMap(({ portrait, voice }) => [portrait, voice])];
      }))];
      const expected = await Promise.all(assets.map(async file =>
        createHash('sha256').update(await readFile('dist/' + file)).digest('hex')));
      const cached = await page.evaluate(async paths => Promise.all(paths.map(async path => {
        const response = await fetch(path);
        if (!response.ok) throw Error(path + ': ' + response.status);
        const digest = await crypto.subtle.digest('SHA-256', await response.arrayBuffer());
        return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
      })), assets);
      assert.deepEqual(cached, expected);
      assert.deepEqual(errors, []);
      console.log(engine.name() + ' · ' + volume.title + ' · 3 escenas y ' + assets.length + ' recursos sin conexión');
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
