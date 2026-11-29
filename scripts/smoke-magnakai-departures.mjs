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
    added: [53, 61, 95, 98, 119, 151, 173, 188, 196, 210, 218, 228, 284, 302, 318],
    branches: [
      { id: 109, label: /gran ruta del norte/iu, speakers: ['Tú', 'Paido'] },
      { id: 271, label: /viaje a tharro en barcaza/iu, speakers: Array(3).fill('Capitán de la barcaza') }
    ]
  },
  {
    id: 'ls-9', title: 'El Caldero del Miedo', archive: '09ecdm.zip',
    opening: ['Banedon', 'Banedon', 'Senador de Anari'],
    added: [28, 52, 96, 163, 209, 235, 252, 318, 331],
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
      const go = async (label, id) => {
        await choice(label).click();
        await scene(id).waitFor();
        await art(id);
      };
      const donate = async (amount, id) => {
        await go(/entregar.*dinero/iu, 163);
        await page.getByLabel('Coronas para donar').fill(String(amount));
        await button('Continuar').click();
        await scene(id).waitFor();
        await art(id);
      };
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
        const selected = ['Sentido de Orientación', 'Medicina', volume.id === 'ls-8' ? 'Invisibilidad' : 'Adivinación'];
        for (const name of selected) await page.getByRole('checkbox', { name, exact: true }).check();
        const gear = page.locator('input[name="gear"]');
        const labels = [/^Arco · arma$/u, /^Cuerda$/iu, /^Poción de Laumspur$/iu,
          /^3 raciones(?: especiales)?$/iu, volume.id === 'ls-8' ? /^Carcaj$/iu : /^Linterna$/iu];
        for (const label of labels) {
          await page.locator('label').filter({ hasText: label }).locator('input[name="gear"]').check();
        }
        assert.equal(await gear.locator(':checked').count(), 0);
        assert.equal(await page.locator('input[name="gear"]:checked').count(), 5);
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

      if (volume.id === 'ls-8') {
        await go(/cruzar el puente/iu, 61);
        await readDialogue(['Paido', 'Tú']);
        await go(/usar invisibilidad/iu, 95);
        await go(/usar arco|usar el arco/iu, 196);
        assert.ok((await saved()).inventory.includes('5 Flechas'));
      } else {
        await go(/hable con esta mujer/iu, 209);
        await readDialogue(['Banedon', 'Banedon']);
        assert.ok((await saved()).inventory.includes('Invitación'));
        await go(/continuar viaje hacia el norte/iu, 274);
        await go(/examinar esos artículos/iu, 331);
        const beforePurchase = (await saved()).gold;
        await button('Comprar dos comidas · 1 corona').click();
        await page.waitForFunction(async gold => {
          const run = await (await import('./src/storage.js')).load('runs', 'ls-9');
          return run.gold === gold - 1;
        }, beforePurchase);
        await donate(3, 28);
        assert.equal((await saved()).gold, beforePurchase - 4);
        assert.ok((await saved()).inventory.includes('2 Comidas'));
      }

      await button('← Biblioteca').click();
      await options();
      await page.getByRole('dialog').getByRole('button', { name: 'Nueva partida', exact: true }).click();
      await button('Reiniciar').click();
      await prepare();
      await choice(second.label).click();
      await scene(second.id).waitFor();
      await art(second.id);
      await readDialogue(second.speakers);
      await page.locator('.choice').first().waitFor();

      if (volume.id === 'ls-8') {
        await go(/inspeccionar el camarote/iu, 53);
        await go(/quitar el corcho/iu, 228);
        await button('Guardar el Licor de Larnuma').click();
        await button('Guardar el Licor de Larnuma').waitFor({ state: 'detached' });
        assert.ok((await saved()).inventory.includes('Licor de Larnuma · 2 tragos'));
        const initial = (await saved()).initialEndurance;
        await button('Ficha').click();
        await page.locator('input[name="endurance"]').fill(String(initial - 4));
        await button('Guardar ficha').click();
        await page.getByRole('dialog').waitFor({ state: 'hidden' });
        await button('Ficha').click();
        await button('Beber el Licor de Larnuma · +3 resistencia').click();
        await page.getByRole('dialog').waitFor({ state: 'hidden' });
        assert.equal((await saved()).endurance, initial - 1);
        assert.ok((await saved()).inventory.includes('Licor de Larnuma · 1 trago'));
        await go(/continuar/iu, 98);
        await readDialogue(['Capitán de la barcaza']);
        await go(/continuar/iu, 151);
        await readDialogue(['Paido', 'Tripulante']);
        await go(/bor brew/iu, 284);
        await page.evaluate(() => { Math.random = () => .49; });
        await button('Probar la Bor Brew').click();
        await scene(302).waitFor();
        await art(302);
      } else {
        await go(/examinar esos artículos/iu, 331);
        await button('Comprar una Jarrita de Boza · 1 corona').click();
        await button('Comprar dos comidas · 1 corona').waitFor({ state: 'detached' });
        const beforeTheft = await saved();
        await donate(1, 235);
        await readDialogue(['Banedon', 'Tú']);
        const stolen = await saved();
        assert.equal(stolen.gold, beforeTheft.gold - 1);
        assert.ok(stolen.inventory.includes('Jarrita de Boza'));
        assert.ok(!stolen.inventory.some(item => /^linterna$/iu.test(item)));
        assert.ok(stolen.inventory.includes('2 Raciones especiales'));
        await go(/continuar/iu, 52);
        await go(/preguntar a los braceros/iu, 252);
        await readDialogue(['Banedon']);
        await button('Comer una ración').click();
        await go(/continuar/iu, 318);
        assert.ok((await saved()).inventory.includes('Ración especial'));
      }

      const assets = [...new Set([1, first.id, second.id, ...volume.added].flatMap(id => {
        const resource = sceneProduction(volume.id, String(id));
        return [resource.image, resource.music, resource.ambient, resource.effect,
          ...resource.dialogue.flatMap(({ portrait, voice }) => [portrait, voice])].filter(Boolean);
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
      console.log(engine.name() + ' · ' + volume.title + ' · ' + (3 + volume.added.length) + ' escenas y ' + assets.length + ' recursos sin conexión');
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
