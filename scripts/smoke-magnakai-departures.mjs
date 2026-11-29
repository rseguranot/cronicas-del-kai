import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { chromium, devices, webkit } from 'playwright-core';
import { sceneProduction } from '../src/scene-production.js';

const site = new URL(process.argv[2] ?? 'http://127.0.0.1:4198/');
const local = ['localhost', '127.0.0.1'].includes(site.hostname);
const safari = process.argv.includes('--webkit');
const onlyCaldero = process.argv.includes('--caldero');
const engine = safari ? webkit : chromium;
const key = local ? 'x'.repeat(43) : (await readFile('.private/kai-access-key.txt', 'utf8')).trim();
const routes = [
  {
    id: 'ls-8', title: 'La Jungla de los Horrores', archive: '08ljdlh.zip',
    opening: ['Adamas', 'Adamas'], item: 'Pase',
    added: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 192, 193, 194, 195, 196, 197, 198, 199, 200, 201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212, 213, 214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 224, 225, 226, 227, 228, 229, 230, 231, 232, 233, 234, 235, 236, 237, 238, 239, 240, 241, 242, 243, 244, 245, 246, 247, 248, 249, 250, 251, 252, 253, 254, 255, 256, 257, 258, 259, 260, 261, 262, 263, 264, 265, 266, 267, 268, 269, 270, 272, 273, 274, 275, 276, 277, 278, 279, 280, 281, 282, 283, 284, 285, 286, 287, 288, 289, 290, 291, 292, 293, 294, 295, 296, 297, 298, 299, 300, 301, 302, 303, 304, 305, 306, 307, 308, 309, 310, 311, 312, 313, 314, 315, 316, 317, 318, 319, 320, 321, 322, 323, 324, 325, 326, 327, 328, 329, 330, 331, 332, 333, 334, 335, 336, 337, 338, 339, 340, 341, 342, 343, 344, 345, 346, 347, 348, 349, 350],
    branches: [
      { id: 109, label: /gran ruta del norte/iu, speakers: ['Tú', 'Paido'] },
      { id: 271, label: /viaje a tharro en barcaza/iu, speakers: Array(3).fill('Capitán de la barcaza') }
    ]
  },
  {
    id: 'ls-9', title: 'El Caldero del Miedo', archive: '09ecdm.zip',
    opening: ['Banedon', 'Banedon', 'Senador de Anari'],
    added: Array.from({ length: 350 }, (_, index) => index + 1).filter(id => ![1, 126, 274].includes(id)),
    branches: [
      { id: 126, label: /detenerte e interrogar/iu, speakers: ['Banedon', 'Lortha', 'Banedon', 'Capitán de Tahou', 'Banedon'] },
      { id: 274, label: /seguir adelante sin perder/iu, speakers: [] }
    ]
  }
];

const selectedRoutes = onlyCaldero ? routes.filter(route => route.id === 'ls-9') : routes;
const checks = [];
for (const volume of selectedRoutes) {
  const sections = [1, ...volume.branches.map(branch => branch.id), ...volume.added];
  const assets = [...new Set(sections.flatMap(id => {
    const { image, music, ambient, effect, dialogue } = sceneProduction(volume.id, String(id));
    return [image, music, ambient, effect, ...dialogue.flatMap(({ portrait, voice }) => [portrait, voice])].filter(Boolean);
  }))];
  const expected = await Promise.all(assets.map(async file =>
    createHash('sha256').update(await readFile('dist/' + file)).digest('hex')));
  checks.push({ volume, assets, expected });
}

const browser = await engine.launch(safari ? {} : {
  channel: process.env.KAI_BROWSER_CHANNEL ?? (process.platform === 'win32' ? 'msedge' : 'chromium')
});

try {
  for (const { volume, assets, expected } of checks) {
    const context = await browser.newContext(devices[safari ? 'iPhone 15' : 'Pixel 7']);
    try {
      if (local) {
        const archives = Object.fromEntries(await Promise.all(routes.map(async route => [
          route.id, (await readFile('.private/books/' + route.archive)).toString('base64')
        ])));
        await context.addInitScript(({ archives, key }) => {
          const fetchFromBrowser = window.fetch.bind(window);
          window.fetch = (resource, options) => {
            if (resource instanceof URL && resource.hostname.endsWith('.on.aws')) {
              if (options?.headers?.['x-kai-key'] !== key) return Promise.resolve(new Response(null, { status: 401 }));
              const id = resource.pathname.split('/').at(-1);
              if (id === 'access') return Promise.resolve(new Response('OK'));
              if (!archives[id]) return Promise.resolve(new Response(null, { status: 404 }));
              return Promise.resolve(new Response(Uint8Array.from(atob(archives[id]), char => char.charCodeAt(0))));
            }
            return fetchFromBrowser(resource, options);
          };
        }, { archives, key });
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
          const id = await page.locator('[data-scene]').getAttribute('data-scene');
          const voice = sceneProduction(volume.id, id)?.dialogue?.[index]?.voice;
          const listen = voice ? 'Escuchar dramatización' : 'Escuchar mensaje';
          assert.equal(await message.getByRole('button', { name: listen, exact: true }).count(), 1);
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
      await page.getByText('Libro disponible sin conexión.', { exact: true }).waitFor({ timeout: local ? 120000 : 300000 });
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

        const restoreJungla = async (id, state) => {
          await button('← Biblioteca').click();
          await page.evaluate(async ({ id, state }) => {
            const { load, save } = await import('./src/storage.js');
            const prior = await load('runs', 'ls-8');
            await save('runs', 'ls-8', { ...prior, scene: String(id), turn: prior.turn + 1,
              dialogueStep: 0, tableRoll: null, last: null, ...state });
          }, { id, state });
          await options();
          await button('Continuar', page.getByRole('dialog')).click();
          await scene(id).waitFor();
        };
        const luck = value => page.evaluate(value => { Math.random = () => value; }, value);
        const winJunglaCombat = async (limit = 3) => {
          await luck(.99);
          for (let rounds = 0; rounds < limit && !(await page.getByText('Has vencido.').count()); rounds++) {
            await button('Tirar para el próximo asalto').click();
            await page.waitForFunction(async previous => {
              const { load } = await import('./src/storage.js');
              return (await load('runs', 'ls-8'))?.bookCombat?.round > previous;
            }, rounds);
            await page.locator('main:not([inert])').waitFor();
          }
          await page.getByText('Has vencido.').waitFor();
        };
        const answer = async (value, id) => {
          await button('Resolver acertijo').click();
          await page.getByLabel('Tu resultado').fill(String(value));
          await button('Aplicar respuesta', page.getByRole('dialog')).click();
          await scene(id).waitFor();
        };

        await restoreJungla(188, { gold: 12, inventory: ['Espada', 'Pase'], disciplines: ['Adivinación'], endurance: 22 });
        await readDialogue(['Lardin', 'Lardin']);
        await go(/comprar comida y cerveza/iu, 145);
        await readDialogue(['Lardin', 'Tú', 'Lardin', 'Paido', 'Tú', 'Paido', 'Lardin', 'Jako', 'Lardin', 'Jako']);
        assert.equal((await saved()).gold, 8);
        await go(/preguntar al labrador/iu, 262);
        await readDialogue(['Jako', 'Jako']);
        assert.ok((await saved()).junglaJakoReferral);
        await go(/continuar/iu, 318);

        await restoreJungla(49, { inventory: ['Espada', 'Arco', 'Carcaj', '2 Flechas', '2 Petardos'],
          disciplines: ['Concentración', 'Medicina', 'Adivinación', 'Acometida Psíquica'], endurance: 25 });
        await readDialogue(['Lardin']);
        await go(/acometida ps[ií]quica como primado/iu, 84);
        await readDialogue(['Clientes de la posada']);
        await go(/buscar al posadero con adivinaci[oó]n/iu, 341);
        await go(/disparar con el arco/iu, 215);
        assert.ok((await saved()).inventory.includes('1 Flecha'));
        await restoreJungla(341, { inventory: ['Espada', '2 Petardos'] });
        await go(/lanzar un petardo/iu, 33);
        assert.ok((await saved()).inventory.includes('1 Petardo'));

        await restoreJungla(257, { inventory: ['Espada'], disciplines: [], combatSkill: 20, endurance: 27 });
        await page.getByText('Boran · Resistencia 29', { exact: true }).waitFor();
        await luck(.39);
        await button('Tirar para el próximo asalto').click();
        await page.getByText(/^Asalto 1 /u).waitFor();
        await button('Tirar para el próximo asalto').click();
        await scene(163).waitFor();
        await readDialogue(['Paido', 'Boran', 'Clientes de la posada']);
        await go(/volverte hacia el ruido/iu, 122);
        await restoreJungla(122, { disciplines: ['Arte de Cazar'], endurance: 20 });
        await luck(.39);
        await button('Esquivar con Arte de Cazar · +2').click();
        await scene(115).waitFor();
        assert.equal((await saved()).endurance, 12);
        await restoreJungla(176, { disciplines: ['Arte de Cazar'], endurance: 20 });
        await luck(.39);
        await button('Esquivar con Arte de Cazar · +3').click();
        await scene(334).waitFor();
        assert.equal((await saved()).endurance, 20);

        await restoreJungla(275, { inventory: ['Pase', '10 Petardos', 'Sommerswerd'], disciplines: ['Control Animal'],
          combatSkill: 43, endurance: 27 });
        await readDialogue(['Paido']);
        await go(/espada del sol/iu, 8);
        await page.getByText('Vordaks · Resistencia 40', { exact: true }).waitFor();
        await luck(.99);
        for (let number = 1; number <= 6 && !await choice(/vences en la lucha/iu).count(); number++) {
          await button('Tirar para el próximo asalto').click();
          await page.getByText(new RegExp('^Asalto ' + number + ' ', 'u')).waitFor();
        }
        await go(/vences en la lucha/iu, 202);
        await readDialogue(['Paido', 'Tú', 'Paido', 'Tú']);
        await button('Dejar un Petardo por la Piedra Imán').click();
        await button('Dejar un Petardo por la Piedra Imán').waitFor({ state: 'detached' });
        assert.ok((await saved()).inventory.includes('Piedra Imán'));
        assert.ok((await saved()).inventory.includes('9 Petardos'));

        await restoreJungla(280, { gold: 3, inventory: ['Pase', 'Carcaj', 'Cota de Cuero', 'Escudo', 'Cuerda'],
          disciplines: [], endurance: 20 });
        await readDialogue(['Encargado del peaje', 'Paido', 'Encargado del peaje', 'Tú',
          'Encargado del peaje', 'Paido', 'Tú', 'Encargado del peaje']);
        await go(/acept.*propuesta/iu, 112);
        await readDialogue(['Encargado del peaje']);
        await answer(4, 269);
        await readDialogue(['Encargado del peaje']);
        await page.getByText('El encargado se queda con tu Escudo.', { exact: true }).waitFor();
        assert.deepEqual((await saved()).inventory, ['Pase', 'Carcaj', 'Cota de Cuero', 'Cuerda']);
        await restoreJungla(112, {});
        await readDialogue(['Encargado del peaje']);
        await answer(3, 3);
        await readDialogue(['Encargado del peaje']);

        await restoreJungla(126, { gold: 3, inventory: ['Cuerda'], endurance: 20 });
        await readDialogue(['Conde Conundrum']);
        await answer(16, 16);
        await readDialogue(['Conde Conundrum']);
        assert.equal((await saved()).gold, 8);
        await go(/continuar/iu, 141);
        await readDialogue(['Conde Conundrum', 'Conde Conundrum']);
        await answer(59, 59);
        assert.equal((await saved()).gold, 18);
        await go(/continuar/iu, 338);
        await readDialogue(['Conde Conundrum', 'Conde Conundrum']);
        await answer(7, 7);
        await button('Guardar la Caja de plata').click();
        await button('Guardar la Caja de plata').waitFor({ state: 'detached' });
        assert.ok((await saved()).inventory.includes('Caja de plata'));

        await restoreJungla(204, { inventory: ['Mapa de Tharro', 'Pase'], disciplines: [], gold: 15, endurance: 20 });
        await go(/consultar.*mapa/iu, 22);
        await go(/caballo hasta la atalaya/iu, 14);
        await readDialogue(['Guardia de Tharro', 'Paido']);
        await go(/mostrar.*pase/iu, 180);
        await readDialogue(['Guardia de Tharro', 'Paido']);
        await go(/continuar/iu, 78);
        await readDialogue(['Monje del Templo']);
        assert.equal(await choice(/mochila/iu).count(), 0);

        await restoreJungla(107, { inventory: [], disciplines: [], endurance: 20 });
        await go(/pasar la noche|afuera|al aire libre/iu, 226);
        assert.equal((await saved()).endurance, 17);
        await button('Seguir sin comer (−3 resistencia)').click();
        await page.waitForFunction(async () => (await (await import('./src/storage.js')).load('runs', 'ls-8')).endurance === 14);
        await go(/continuar.*viaje/iu, 152);
        await button('Seguir sin comer (−3 resistencia)').waitFor();

        await restoreJungla(299, { gold: 10, inventory: ['Piedra Imán'] });
        await readDialogue(['Capitán']);
        await go(/tomar la barcaza/iu, 266);
        assert.equal((await saved()).gold, 0);

        await restoreJungla(316, { gold: 30, inventory: ['Piedra Imán', 'Espada'] });
        await go(/comprar el anillo/iu, 139);
        assert.equal((await saved()).gold, 0);
        assert.ok((await saved()).inventory.includes('Anillo de Cristal Gris'));
        await button('Vender Piedra Imán · 8 coronas').click();
        await button('Vender Piedra Imán · 8 coronas').waitFor({ state: 'detached' });
        assert.equal((await saved()).gold, 8);

        await restoreJungla(316, { gold: 29, inventory: ['Yelmo de Plata'] });
        await go(/preguntar por un trueque/iu, 242);
        await button('Cambiar Yelmo de Plata por el Anillo de Cristal Gris').click();
        await button('Cambiar Yelmo de Plata por el Anillo de Cristal Gris').waitFor({ state: 'detached' });
        assert.deepEqual((await saved()).inventory, ['Anillo de Cristal Gris']);

        await restoreJungla(168, { gold: 5, inventory: ['Carcaj', '6 Flechas'], junglaMoons: 0 });
        assert.equal(await button('Comprar una Flecha · 2 lunas').count(), 0);
        await button('Comprar un Carcaj vacío · 12 lunas').click();
        await button('Comprar una Flecha · 2 lunas').waitFor();
        await button('Comprar una Flecha · 2 lunas').click();
        await page.waitForFunction(async () => (await (await import('./src/storage.js')).load('runs', 'ls-8')).junglaMoons === 2);
        await go(/salir de la tienda/iu, 264);
        assert.equal((await saved()).inventory.filter(item => item === 'Carcaj').length, 2);
        assert.ok((await saved()).inventory.includes('7 Flechas'));

        await restoreJungla(181, { disciplines: ['Pantalla Psíquica', 'Arte de Cazar', 'Adivinación', 'Concentración', 'Invisibilidad'], endurance: 20 });
        await readDialogue(['Tripulante']);
        await go(/cubierta/iu, 73);
        await go(/bloquear el sondeo/iu, 23);
        assert.equal((await saved()).endurance, 20);
        await readDialogue(['Paido']);
        await go(/continuar/iu, 166);
        await readDialogue(['Trost', 'Trost']);
        await go(/no|rehusar|negar|prefieres/iu, 224);
        await readDialogue(['Trost', 'Trost', 'Trost', 'Paido']);

        await restoreJungla(73, { disciplines: ['Pantalla Psíquica'], endurance: 20 });
        await go(/apartar la mirada/iu, 325);
        assert.equal((await saved()).endurance, 17);

        await restoreJungla(130, { junglaJakoReferral: true, inventory: [] });
        await readDialogue(['Madre de Tadia']);
        await go(/envía jako/iu, 329);
        await readDialogue(['Tú', 'Madre de Tadia', 'Tadia']);
        await go(/continuar/iu, 42);
        await readDialogue(['Tadia', 'Tadia', 'Tadia', 'Tadia']);
        await button('Guardar la Tintura de Oxidín').click();
        await button('Guardar la Tintura de Oxidín').waitFor({ state: 'detached' });
        assert.ok((await saved()).inventory.includes('Tintura de Oxidín'));

        await restoreJungla(143, { inventory: [], disciplines: [], endurance: 20 });
        await readDialogue(['Guardia de Tharro']);
        assert.equal(await choice(/mostrar el pase/iu).count(), 0);
        await restoreJungla(143, { inventory: ['Pase'], endurance: 20,
          disciplines: ['Control Animal', 'Arte de Cazar', 'Adivinación', 'Invisibilidad'] });
        await readDialogue(['Guardia de Tharro']);
        await go(/mostrar el pase/iu, 18);
        await readDialogue(['Guardia de Tharro', 'Paido']);
        assert.equal((await saved()).endurance, 18);
        await luck(0);
        await button('Huir del patio de la cárcel · +5').click();
        await scene(234).waitFor();
        assert.equal((await saved()).last.roll, 5);

        await restoreJungla(168, { inventory: ['Arco de Plata de Duadon', 'Carcaj', '3 Flechas'],
          disciplines: ['Arte de Cazar', 'Adivinación', 'Concentración', 'Invisibilidad'] });
        await go(/mostrar el arco de plata/iu, 304);
        await go(/dejas usar|prestar.*arco/iu, 117);
        await readDialogue(['Flechero de Tharro', 'Flechero de Tharro', 'Flechero de Tharro']);
        await luck(.59);
        await button('Esquivar la flecha de Bourn · +4').click();
        await scene(251).waitFor();
        assert.ok((await saved()).inventory.includes('3 Flechas'));

        const mastery = 'Maestría en el Manejo de Armas';
        await restoreJungla(206, { inventory: ['Arco', 'Carcaj', '2 Flechas'], disciplines: [mastery],
          magnakaiMasteries: ['Arco', 'Daga', 'Espada'], endurance: 24 });
        await go(/preparar el arco/iu, 246);
        await luck(.59);
        await button('Buscar un hueco para disparar · +3').click();
        await scene(213).waitFor();
        assert.ok((await saved()).inventory.includes('1 Flecha'));

        await restoreJungla(78, { inventory: ['Comida'], disciplines: ['Adivinación'], endurance: 24 });
        await readDialogue(['Monje del Templo']);
        await go(/comida de tu mochila/iu, 217);
        assert.ok(!(await saved()).inventory.includes('Comida'));
        await readDialogue(['Deán del Templo', 'Monjes del Templo']);
        await go(/interpretar el peligro/iu, 93);
        assert.equal(await choice(/preparar el arco/iu).count(), 0);

        await restoreJungla(78, { inventory: [], disciplines: [], endurance: 24 });
        await readDialogue(['Monje del Templo']);
        await go(/marcharte sin comer/iu, 174);
        assert.equal((await saved()).endurance, 21);
        await readDialogue(['Deán del Templo', 'Monjes del Templo']);
        await go(/esperar al deán/iu, 128);
        await readDialogue(['Deán del Templo', 'Paido']);

        await restoreJungla(194, { inventory: ['Antorcha', 'Yesca'] });
        await go(/iluminar el túnel/iu, 283);
        assert.ok((await saved()).inventory.includes('Yesca'));
        await restoreJungla(194, { inventory: [] });
        await go(/avanzar por el túnel a oscuras/iu, 118);

        await restoreJungla(298, { inventory: ['Espada'], disciplines: [], endurance: 27, combatSkill: 45 });
        await page.getByText(/sorpresa.*−3/iu).waitFor();
        await restoreJungla(298, { inventory: ['Espada'], disciplines: ['Arte de Cazar'], endurance: 27, combatSkill: 45 });
        assert.equal(await page.getByText(/sorpresa.*−3/iu).count(), 0);
        await winJunglaCombat();
        await go(/vences|continuar/iu, 321);
        await readDialogue(['Tú', 'Tú']);
        await button('Guardar un Saco de plata').click();
        await page.waitForFunction(async () => (await (await import('./src/storage.js')).load('runs', 'ls-8')).inventory.includes('Saco de plata'));

        await restoreJungla(31, { junglaInfected: true, inventory: [], disciplines: [], endurance: 21 });
        await go(/herida infectada/iu, 237);
        await button('Reiniciar partida').waitFor();
        await restoreJungla(31, { junglaInfected: true, inventory: ['Hierba de Oede'], disciplines: [],
          endurance: 21, initialEndurance: 23 });
        await button('Usar la hierba de Oede · curar la infección').click();
        await go(/adentrarse en la niebla/iu, 91);
        assert.equal((await saved()).junglaInfected, false);
        await readDialogue(['Paido']);
        await go(/elegir cara/iu, 274);
        assert.equal((await saved()).endurance, 23);

        await restoreJungla(251, { inventory: ['Espada', 'Arco de Plata de Duadon', 'Carcaj', '3 Flechas'],
          disciplines: [], endurance: 24, combatSkill: 48 });
        await page.getByText(/ataque inicial.*primer asalto/iu).waitFor();
        await winJunglaCombat();
        await go(/vences|continuar/iu, 87);
        assert.deepEqual((await saved()).inventory, ['Espada', 'Carcaj', '3 Flechas']);
        await readDialogue(['Tú', 'Paido', 'Voz del almacén']);
        await go(/registrar/iu, 124);
        await go(/continuar/iu, 273);

        await restoreJungla(206, { inventory: ['Arco', 'Espada', 'Carcaj', '2 Flechas'],
          disciplines: [mastery], magnakaiMasteries: ['Arco', 'Espada', 'Daga'], endurance: 25, combatSkill: 50 });
        await go(/preparar el arco/iu, 246);
        await luck(.29);
        await button('Buscar un hueco para disparar · +3').click();
        await scene(4).waitFor();
        assert.ok((await saved()).inventory.includes('1 Flecha'));
        await go(/preparar otra flecha/iu, 310);
        await luck(.69);
        await button('Disparar de nuevo · +3').click();
        await scene(213).waitFor();
        assert.ok((await saved()).inventory.includes('0 Flechas'));
        await go(/continuar/iu, 199);
        await readDialogue(['Paido']);
        await page.getByText(/Paido comparte el daño/iu).waitFor();
        await winJunglaCombat();
        await go(/vences|continuar/iu, 46);
        await readDialogue(['Paido', 'Paido', 'Paido', 'Tú']);

        await restoreJungla(291, { inventory: ['Espada'], disciplines: ['Acometida Psíquica'], endurance: 25, combatSkill: 24 });
        await go(/luchar contra la escarcha/iu, 159);
        assert.equal((await saved()).endurance, 20);
        await page.getByText(/Paido comparte el daño/iu).waitFor();
        assert.equal(await button('Usar Acometida Psíquica · −2 de resistencia').count(), 0);

        await restoreJungla(93, { inventory: ['Espada', 'Arco', 'Carcaj', '2 Flechas'], disciplines: [], endurance: 25 });
        await go(/preparar el arco/iu, 161);
        await readDialogue(['Deán del Templo']);
        assert.ok((await saved()).inventory.includes('1 Flecha'));
        await choice(/disparar contra el monje/iu).click();
        await scene(208).waitFor();
        assert.ok((await saved()).inventory.includes('0 Flechas'));

        await restoreJungla(238, { disciplines: ['Pantalla Psíquica'], endurance: 25 });
        await go(/alzar la pantalla/iu, 186);
        assert.equal((await saved()).endurance, 25);
        await restoreJungla(238, { disciplines: [], endurance: 25 });
        await go(/resistir el ataque/iu, 230);
        assert.equal((await saved()).endurance, 17);

        await restoreJungla(64, { inventory: ['Espada'], disciplines: [], endurance: 25 });
        await readDialogue(['Paido', 'Paido', 'Tú']);
        await button('Guardar un Saco de plata').click();
        await page.waitForFunction(async () => (await (await import('./src/storage.js')).load('runs', 'ls-8')).inventory.includes('Saco de plata'));

        await restoreJungla(113, { inventory: [], disciplines: ['Acometida Psíquica'], endurance: 25, combatSkill: 44 });
        await readDialogue(['Helghast de Gnaag']);
        await go(/recurrir a la espada de paido/iu, 183);
        await page.getByText(/presión psíquica.*−2 de destreza/iu).waitFor();
        await button('Usar Acometida Psíquica · −2 de resistencia').waitFor();
        await luck(.49);
        await button('Tirar para el próximo asalto').click();
        await page.getByText(/presión psíquica.*−4 de destreza/iu).waitFor();
        assert.equal((await saved()).bookCombat.last.dealt, 0);
        assert.deepEqual((await saved()).inventory, []);

        await restoreJungla(60, { inventory: ['Espada del Sol'], disciplines: [], endurance: 2, combatSkill: 44 });
        await go(/alzar la espada del sol/iu, 308);
        await page.getByText(/−2 de resistencia al empezar cada asalto/iu).waitFor();
        await button('Tirar para el próximo asalto').click();
        await page.getByText(/tu resistencia llegó a cero/iu).waitFor();
        assert.equal((await saved()).endurance, 0);

        await restoreJungla(248, { inventory: ['Espada', 'Maza', 'Arco', 'Carcaj', '3 Flechas'], disciplines: [], endurance: 25 });
        await go(/desviar la esfera/iu, 258);
        assert.equal((await saved()).endurance, 17);
        await button('Descartar Maza').click();
        await button('Descartar Maza').waitFor({ state: 'detached' });
        assert.deepEqual((await saved()).inventory, ['Espada', 'Arco', 'Carcaj', '3 Flechas']);

        await restoreJungla(80, { inventory: ['12 Petardos'], endurance: 25,
          disciplines: ['Adivinación', 'Control Animal', 'Concentración', 'Invisibilidad', 'Medicina'] });
        await readDialogue(['Capitán', 'Capitán', 'Paido', 'Capitán']);
        await go(/examinar el libro con adivinación/iu, 179);
        await go(/examinar el libro/iu, 312);
        await button('Dejar un Petardo y guardar el Pergamino').click();
        await button('Dejar un Petardo y guardar el Pergamino').waitFor({ state: 'detached' });
        assert.deepEqual((await saved()).inventory, ['11 Petardos', 'Pergamino de Kezoor']);
        await go(/continuar/iu, 255);

        await restoreJungla(127, { inventory: ['Espada', 'Arco', 'Carcaj', '2 Flechas'], disciplines: ['Control Animal'], endurance: 25 });
        await go(/preparar el arco a caballo/iu, 209);
        await luck(.49);
        await button('Disparar al jefe de los jinetes · +3').click();
        await scene(303).waitFor();
        assert.ok((await saved()).inventory.includes('1 Flecha'));
        await readDialogue(['Paido']);
        await go(/continuar/iu, 136);
        await readDialogue(['Paido']);

        await restoreJungla(36, { inventory: ['Espada', 'Arco', 'Carcaj', '2 Flechas', '2 Petardos'], disciplines: [], endurance: 25 });
        await go(/lanzar un petardo/iu, 225);
        assert.ok((await saved()).inventory.includes('1 Petardo'));
        await go(/continuar/iu, 265);
        await page.getByText('Xlorg · Resistencia 30', { exact: true }).waitFor();
        await restoreJungla(36, { inventory: ['Espada', 'Arco', 'Carcaj', '2 Flechas'], disciplines: [], endurance: 25 });
        await go(/preparar el arco/iu, 182);
        assert.ok((await saved()).inventory.includes('1 Flecha'));
        await go(/continuar/iu, 252);
        await page.getByText(/ataque por sorpresa.*dos primeros asaltos/iu).waitFor();

        await restoreJungla(300, { inventory: [], endurance: 25,
          disciplines: ['Concentración', 'Medicina', 'Control Animal', 'Adivinación'] });
        await readDialogue(['Paido']);
        await go(/examinar la ciénaga con concentración/iu, 326);

        await restoreJungla(178, { endurance: 24, initialEndurance: 24,
          inventory: ['Poción de Laumspur', 'Elixir de Rendalim'] });
        await button('Beber la Poción de Laumspur · neutralizar el veneno').click();
        await go(/continuar/iu, 285);
        assert.deepEqual((await saved()).inventory, ['Elixir de Rendalim']);
        await readDialogue(['Paido', 'Tú', 'Paido']);
        await go(/continuar/iu, 201);
        await readDialogue(['Gnaag', 'Paido', 'Paido']);
        await restoreJungla(201, { inventory: ['Carcaj', '4 Flechas'] });
        await readDialogue(['Gnaag', 'Paido', 'Paido']);
        await button('Guardar 2 Flechas').click();
        await button('Guardar 2 Flechas').waitFor({ state: 'detached' });
        assert.deepEqual((await saved()).inventory, ['Carcaj', '6 Flechas']);

        await restoreJungla(123, { inventory: ['2 Petardos'], combatSkill: 26, endurance: 24 });
        await go(/lanzar un petardo/iu, 81);
        assert.equal((await saved()).endurance, 12);
        assert.deepEqual((await saved()).inventory, ['1 Petardo']);
        await go(/continuar|sigues vivo/iu, 71);
        assert.equal((await saved()).combatSkill, 21);

        await restoreJungla(212, { inventory: ['Arco', 'Carcaj', '2 Flechas'],
          disciplines: ['Maestría en el Manejo de Armas', 'Arte de Cazar', 'Control Animal', 'Medicina'] });
        await go(/preparar el arco sobre el tronco/iu, 17);
        await luck(.59);
        await button('Disparar desde el tronco · +3').click();
        await scene(77).waitFor();
        assert.ok((await saved()).inventory.includes('1 Flecha'));
        await luck(.19);
        await button('Intentar librarte de la caída · +2').click();
        await scene(43).waitFor();

        await restoreJungla(339, { inventory: ['Espada'], disciplines: [], endurance: 24, combatSkill: 26 });
        await readDialogue(['Paido']);
        await page.getByText(/gas de la ciénaga.*−8 de destreza/iu).waitFor();
        await restoreJungla(313, { inventory: ['Espada'], disciplines: [], endurance: 24, combatSkill: 26 });
        await readDialogue(['Paido']);
        await page.getByText(/ataque del xlorg.*−4 de destreza/iu).waitFor();
        await restoreJungla(323, { inventory: ['Espada'], disciplines: [], endurance: 24, combatSkill: 26 });
        await readDialogue(['Monje del Templo', 'Segundo monje', 'Tercer monje']);

        await restoreJungla(86, { endurance: 24, inventory: ['Espada'] });
        await readDialogue(['Monjes del Templo']);
        await luck(0);
        await button('Escapar por la abertura').click();
        await scene(191).waitFor();
        await art(191);
        assert.equal((await saved()).endurance, 24);
        assert.ok((await saved()).inventory.includes('Frasco de líquido transparente'));

        await restoreJungla(259, { disciplines: ['Adivinación', 'Arte de Cazar'] });
        await go(/cuadra/iu, 54);
        await readDialogue(['Paido']);
        await luck(0);
        await button('Esquivar la espada · +3').click();
        await scene(219).waitFor();
        await art(219);
        await restoreJungla(54, { disciplines: ['Arte de Cazar'] });
        await readDialogue(['Paido']);
        await luck(.29);
        await button('Esquivar la espada').click();
        await scene(134).waitFor();
        await art(134);

        await restoreJungla(72, { disciplines: ['Adivinación'], inventory: ['Espada'], combatSkill: 44, endurance: 24 });
        await go(/intenciones del carretero/iu, 270);
        await go(/enfrenta.*monjes/iu, 41);
        await readDialogue(['Monjes del Templo']);
        await winJunglaCombat();
        await choice(/vences|continuar/iu).click();
        await scene(106).waitFor();

        await restoreJungla(315, { disciplines: ['Pantalla Psíquica', 'Acometida Psíquica'],
          inventory: ['Espada del Sol', 'Escudo', 'Poción de Aleter', 'Poción de Laumspur'], combatSkill: 44,
          endurance: 24, initialEndurance: 26 });
        await go(/resistir con pantalla psíquica/iu, 74);
        await page.getByText('Combate psíquico · destreza 15', { exact: true }).waitFor();
        assert.equal(await button('Beber Aleter · +2 de destreza').count(), 0);
        await luck(.99);
        await button('Usar Acometida Psíquica · −2 de resistencia').click();
        await page.waitForFunction(async () => (await (await import('./src/storage.js')).load('runs', 'ls-8')).bookCombat?.round === 1);
        assert.equal((await saved()).bookCombat.last.difference, -1);
        assert.equal((await saved()).combatSkill, 44);

        await restoreJungla(290, { inventory: ['Daga'], disciplines: [], endurance: 24 });
        await go(/usar la daga/iu, 97);
        assert.equal((await saved()).endurance, 23);
        await restoreJungla(290, { inventory: ['2 Petardos'], disciplines: [], endurance: 24 });
        await go(/avance la parálisis/iu, 132);
        await choice(/petardo/iu).click();
        await scene(15).waitFor();
        assert.deepEqual((await saved()).inventory, ['1 Petardo']);
        assert.equal((await saved()).endurance, 22);

        await restoreJungla(307, { disciplines: ['Control Animal', 'Invisibilidad', 'Adivinación', 'Concentración'] });
        await go(/repeler a la pitón/iu, 45);
        await luck(.49);
        await button('Apartaros de la pitón · +3').click();
        await scene(167).waitFor();
        await restoreJungla(307, { disciplines: ['Control Animal'], inventory: ['Espada'], combatSkill: 44, endurance: 24 });
        await go(/hacer frente a la pitón/iu, 155);
        await page.getByText(/veneno de la pitón.*×2/iu).waitFor();
        await winJunglaCombat(6);
        await choice(/vences|continuar/iu).click();
        await scene(62).waitFor();

        await restoreJungla(77, { disciplines: [], endurance: 24 });
        await luck(0);
        await button('Intentar librarte de la caída').click();
        await scene(51).waitFor();
        await art(51);

        await restoreJungla(175, { inventory: [], disciplines: [], endurance: 24 });
        await button('Seguir sin comer (−3 resistencia)').click();
        await page.waitForFunction(async () => (await (await import('./src/storage.js')).load('runs', 'ls-8')).endurance === 21);
        await go(/continuar/iu, 56);

        await restoreJungla(96, { disciplines: ['Medicina'], inventory: [], endurance: 24 });
        await go(/tratar a paido con medicina/iu, 19);
        await go(/continuar/iu, 103);
        await readDialogue(['Paido', 'Tú', 'Paido']);

        await restoreJungla(261, { disciplines: [], inventory: ['Elixir de Rendalim', 'Hierba de Oede'],
          endurance: 20, initialEndurance: 24, junglaInfected: true });
        await go(/preparar un remedio/iu, 349);
        await button('Administrar a Paido Hierba de Oede').click();
        await go(/continuar/iu, 10);
        assert.deepEqual((await saved()).inventory, ['Elixir de Rendalim']);
        assert.equal((await saved()).endurance, 20);
        assert.equal((await saved()).junglaInfected, true);
        await readDialogue(['Paido', 'Tú', 'Paido']);

        await restoreJungla(305, { disciplines: [], inventory: ['Arco', 'Carcaj', '2 Flechas'], endurance: 24 });
        await go(/disparar dos flechas/iu, 164);
        assert.deepEqual((await saved()).inventory, ['Arco', 'Carcaj', '0 Flechas']);
        await restoreJungla(305, { disciplines: [], inventory: ['Espada', 'Arco', 'Carcaj', '1 Flecha'], combatSkill: 44, endurance: 24 });
        assert.equal(await choice(/disparar dos flechas/iu).count(), 0);
        await winJunglaCombat();
        await go(/vences|continuar/iu, 231);
        await readDialogue(['Monjes del Templo']);

        await restoreJungla(214, { disciplines: [], inventory: ['Maza', 'Arco'], endurance: 24 });
        await go(/arma sin filo/iu, 187);
        await button('Descartar Arco').click();
        await button('Descartar Arco').waitFor({ state: 'detached' });
        assert.deepEqual((await saved()).inventory, ['Maza']);

        await restoreJungla(296, { disciplines: ['Arte de Cazar', 'Medicina', 'Concentración', 'Adivinación'], endurance: 24 });
        await luck(.29);
        await button('Frenar al borde del barranco · +3').click();
        await scene(140).waitFor();
        await art(140);
        await restoreJungla(296, { disciplines: ['Arte de Cazar'], endurance: 24 });
        await luck(.49);
        await button('Frenar al borde del barranco').click();
        await scene(69).waitFor();
        await art(69);

        await restoreJungla(347, { disciplines: [], endurance: 24 });
        await readDialogue(['Guardia de Tharro', 'Segundo guardia']);

        await restoreJungla(5, { disciplines: [], inventory: ['Arco', 'Carcaj', '2 Flechas'], endurance: 24 });
        await go(/disparar a la araña/iu, 324);
        assert.ok((await saved()).inventory.includes('1 Flecha'));

        await restoreJungla(9, { disciplines: [], inventory: ['2 Petardos'], endurance: 24 });
        await go(/retirada con un petardo/iu, 207);
        assert.deepEqual((await saved()).inventory, ['1 Petardo']);

        await restoreJungla(102, { disciplines: [], endurance: 24 });
        await luck(.69);
        await button('Atravesar la ciénaga hacia el templo').click();
        await scene(150).waitFor();
        await art(150);

        await restoreJungla(220, { disciplines: [], endurance: 7, initialEndurance: 24 });
        await go(/continuar/iu, 100);
        assert.equal((await saved()).endurance, 24);
        await readDialogue(['Paido']);
        await go(/continuar con paido/iu, 239);
        await readDialogue(['Paido', 'Paido']);

        await restoreJungla(189, { inventory: ['Espada del Sol'], disciplines: ['Pantalla Psíquica'], combatSkill: 44, endurance: 24 });
        await go(/desviar el fuego con la espada del sol/iu, 287);
        await readDialogue(['Paido']);
        await winJunglaCombat(6);
        await go(/vences|continuar/iu, 79);

        await restoreJungla(189, { inventory: ['Espada'], disciplines: [], combatSkill: 28, endurance: 24 });
        await go(/enfrentarte a los vordaks/iu, 13);
        await readDialogue(['Paido']);
        await page.getByText(/presión psíquica.*−2 de destreza/iu).waitFor();

        await restoreJungla(267, { endurance: 24 });
        await readDialogue(['Paido', 'Tú']);
        await go(/continuar/iu, 350);
        await readDialogue(['Lord Rimoah', 'Lord Rimoah']);
        await context.setOffline(false);
        await button('Abrir El Caldero del Miedo').click();
        await page.getByRole('heading', { name: 'Introducción', exact: true }).waitFor();
        assert.equal((await saved()).magnakaiSequel, 'ls-9');
        await context.setOffline(true);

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

        const restoreCaldero = async (id, state) => {
          await button('← Biblioteca').click();
          await page.evaluate(async ({ id, state }) => {
            const { load, save } = await import('./src/storage.js');
            const prior = await load('runs', 'ls-9');
            await save('runs', 'ls-9', { ...prior, scene: String(id), turn: prior.turn + 1, dialogueStep: 0,
              tableRoll: null, last: null, ...state });
          }, { id, state });
          await options();
          await button('Continuar', page.getByRole('dialog')).click();
          await scene(id).waitFor();
        };

        await restoreCaldero(145, { gold: 4, endurance: 20 });
        await readDialogue(['Guyuk']);
        await go(/pagar la habitación/iu, 34);
        assert.equal((await saved()).gold, 1);
        await restoreCaldero(145, { gold: 2 });
        await readDialogue(['Guyuk']);
        await go(/no te alcanza el dinero/iu, 132);
        assert.equal((await saved()).gold, 2);
        await readDialogue(['Banedon']);
        await go(/cena/iu, 88);
        assert.equal((await saved()).endurance, (await saved()).initialEndurance);

        await restoreCaldero(120, { inventory: ['Espada', 'Arco', 'Carcaj', '2 Flechas'], disciplines: ['Adivinación'] });
        await readDialogue(['Oficial giak', 'Oficial giak', 'Batidor giak']);
        await go(/preparar una flecha/iu, 12);
        assert.ok((await saved()).inventory.includes('1 Flecha'));
        await readDialogue(['Batidor giak']);
        await go(/preparar una flecha/iu, 229);
        assert.ok((await saved()).inventory.includes('0 Flechas'));
        await page.evaluate(() => { Math.random = () => .39; });
        await button('Disparar hacia la callejuela · +3').click();
        await scene(107).waitFor();
        await art(107);
        await go(/cadáveres/iu, 172);
        await button('Guardar 6 Comidas').click();
        await button('Guardar 6 Comidas').waitFor({ state: 'detached' });
        assert.ok((await saved()).inventory.includes('6 Comidas'));

        const backpack = ['3 Raciones especiales', '2 Jarritas de Boza', 'Manta'];
        await restoreCaldero(115, { inventory: backpack });
        await readDialogue(['Khmar']);
        await button('Resolver acertijo').click();
        const wager = page.getByRole('dialog');
        for (const option of [
          '3 Raciones especiales · unidad 1', '3 Raciones especiales · unidad 3', '2 Jarritas de Boza · unidad 1'
        ]) await wager.getByRole('checkbox', { name: option, exact: true }).check();
        await wager.getByLabel('Tu resultado').fill('7');
        await button('Aplicar respuesta', wager).click();
        await scene(204).waitFor();
        assert.deepEqual((await saved()).inventory, ['Ración especial', 'Jarrita de Boza', 'Manta']);
        await readDialogue(['Khmar']);
        await button('Resolver acertijo').click();
        await wager.getByLabel('Tu resultado').fill('50');
        await button('Aplicar respuesta', wager).click();
        await scene(50).waitFor();
        assert.deepEqual((await saved()).inventory, backpack);

        await restoreCaldero(115, { inventory: ['8 Comidas', 'Invitación'] });
        await readDialogue(['Khmar']);
        await button('Resolver acertijo').click();
        await wager.getByRole('checkbox', { name: 'Invitación', exact: true }).check();
        await wager.getByLabel('Tu resultado').fill('5');
        await button('Aplicar respuesta', wager).click();
        await scene(5).waitFor();
        await button('Elegir Copa de Plata').click();
        await button('Dejar 8 Comidas · unidad 1 y elegir Copa de Plata', wager).click();
        await button('Elegir Copa de Plata').waitFor({ state: 'detached' });
        await button('Elegir Redoma de Oro en Polvo').click();
        await button('Dejar 7 Comidas · unidad 1 y elegir Redoma de Oro en Polvo', wager).click();
        await button('Elegir Redoma de Oro en Polvo').waitFor({ state: 'detached' });
        assert.deepEqual((await saved()).inventory, ['6 Comidas', 'Invitación', 'Copa de Plata', 'Redoma de Oro en Polvo']);

        await restoreCaldero(15, { inventory: ['Arco', 'Carcaj', '1 Flecha', 'Espada'],
          disciplines: ['Arte de Cazar'], endurance: 24, combatSkill: 44 });
        await go(/preparar una flecha/iu, 216);
        await page.evaluate(() => { Math.random = () => .69; });
        await button('Disparar a la serpiente aérea · +1').click();
        await scene(9).waitFor();
        await go(/continuar/iu, 82);
        await page.getByText(/veneno de la serpiente aérea.*×2/iu).waitFor();
        assert.equal(await page.getByText(/rapidez de la serpiente/iu).count(), 0);

        await restoreCaldero(100, { inventory: ['Invitación', '12 Petardos'], endurance: 24 });
        await readDialogue(['Vigía de Tahou', 'Guardia de la poterna', 'Guardia de la poterna']);
        await go(/mostrar la invitación/iu, 321);
        await readDialogue(['Comandante', 'Guardia de la poterna', 'Guardia de la poterna']);
        assert.equal((await saved()).inventory.filter(item => item === 'Recibo').length, 1);
        await go(/continuar/iu, 242);

        await restoreCaldero(72, { disciplines: [], endurance: 24, gold: 8, calderoSeized: [],
          inventory: ['Daga', 'Carcaj', '4 Flechas', '2 Comidas'] });
        await page.evaluate(() => { Math.random = () => 0; });
        await button('Resolver la herida de la flecha · +2').click();
        await scene(312).waitFor();
        assert.equal((await saved()).endurance, 12);
        assert.equal((await saved()).gold, 8);
        assert.deepEqual((await saved()).inventory, []);
        assert.deepEqual((await saved()).calderoSeized, ['Daga', 'Carcaj', '4 Flechas', '2 Comidas']);
        await go(/continuar/iu, 134);

        await restoreCaldero(314, { inventory: ['Espada'], disciplines: [], endurance: 24 });
        assert.equal(await choice(/abrir paso con una flecha/iu).count(), 0);
        assert.equal(await choice(/enfrentarte a los jinetes/iu).count(), 1);
        await page.evaluate(() => { Math.random = () => .39; });
        await button('Galopar hacia el puerto').click();
        await scene(293).waitFor();
        await art(293);

        await restoreCaldero(314, { inventory: ['Arco', 'Carcaj', '2 Flechas'], endurance: 24 });
        await go(/abrir paso con una flecha/iu, 183);
        assert.ok((await saved()).inventory.includes('1 Flecha'));

        await restoreCaldero(265, { inventory: ['Comida'], collectedFinds: [] });
        await button('Guardar Linterna').click();
        await button('Guardar Linterna').waitFor({ state: 'detached' });
        await go(/abrir la trampilla/iu, 154);
        await go(/esperar a que salga/iu, 232);
        await readDialogue(['Ermitaño']);

        await restoreCaldero(206, { inventory: ['2 Comidas'] });
        await readDialogue(['Ermitaño', 'Tú']);
        await go(/ofrecer una comida/iu, 271);
        assert.deepEqual((await saved()).inventory, ['Comida']);

        await restoreCaldero(24, { inventory: ['Daga', 'Espada'] });
        await readDialogue(['Banedon']);
        await button('Descartar Daga').click();
        await button('Descartar Daga').waitFor({ state: 'detached' });
        assert.deepEqual((await saved()).inventory, ['Espada']);
        await go(/continuar/iu, 213);
        await restoreCaldero(165, { inventory: [], calderoSeized: ['Sommerswerd', 'Carcaj', '3 Flechas', 'Linterna'] });
        await readDialogue(['Sogh', 'Tú']);
        await go(/continuar/iu, 177);
        await readDialogue(['Sogh', 'Sogh', 'Sogh', 'Tú']);
        assert.deepEqual((await saved()).calderoSeized, ['Sommerswerd']);
        assert.deepEqual((await saved()).inventory, ['Carcaj', '3 Flechas', 'Linterna']);
        await button('Guardar Espada').click();
        await button('Guardar Espada').waitFor({ state: 'detached' });
        await button('Guardar Hacha').click();
        await button('Guardar Hacha').waitFor({ state: 'detached' });
        assert.equal(await button('Guardar Arco').count(), 0);
        await button('Guardar 3 Flechas').click();
        await button('Guardar 3 Flechas').waitFor({ state: 'detached' });
        assert.ok((await saved()).inventory.includes('6 Flechas'));

        await restoreCaldero(294, { inventory: [], calderoSeized: ['Sommerswerd', 'Carcaj', '4 Flechas'] });
        await readDialogue(['Gwynian']);
        await go(/continuar/iu, 54);
        await readDialogue(['Gwynian', 'Sargento de Tahou', 'Gwynian', 'Sargento de Tahou', 'Gwynian']);
        assert.deepEqual((await saved()).calderoSeized, []);
        assert.deepEqual((await saved()).inventory, ['Sommerswerd', 'Carcaj', '4 Flechas']);

        await restoreCaldero(197, { inventory: ['Antorcha', 'Antorcha', 'Yesca y Pedernal'] });
        await choice(/encender una antorcha/iu).click();
        await scene(14).waitFor();
        assert.deepEqual((await saved()).inventory, ['Antorcha', 'Yesca y Pedernal']);

        await restoreCaldero(300, { disciplines: [], inventory: [] });
        await readDialogue(['Toltuda', 'Toltuda', 'Toltuda', 'Zilaris', 'Chil']);
        await page.evaluate(() => { Math.random = () => .19; });
        await button('Esperar el voto del Presidente').click();
        await scene(58).waitFor();
        assert.equal((await saved()).last.success, true);
        await readDialogue(['Zilaris', 'Chil', 'Chil']);
        await button('Guardar el Carcaj').click();
        await button('Guardar el Carcaj').waitFor({ state: 'detached' });
        await button('Guardar 6 Flechas').click();
        await button('Guardar 6 Flechas').waitFor({ state: 'detached' });
        assert.deepEqual((await saved()).inventory, ['Carcaj', '6 Flechas']);

        await restoreCaldero(137, { disciplines: ['Arte de Cazar', 'Maestría en el Manejo de Armas'],
          inventory: ['Espada'], endurance: 20 });
        await readDialogue(['Chil']);
        await page.evaluate(() => { Math.random = () => .19; });
        await button('Esquivar la red del Senado · +3').click();
        await scene(236).waitFor();
        await art(236);
        await readDialogue(['Guardias del Senado']);
        assert.equal((await saved()).endurance, 20);

        await restoreCaldero(201, { disciplines: [], inventory: ['Escudo', 'Carcaj', '4 Flechas', 'Comida'] });
        await page.evaluate(() => { Math.random = () => .69; });
        await button('Comprobar qué se ha llevado el carterista').click();
        await choice(/perseguirle/iu).waitFor();
        assert.deepEqual((await saved()).inventory, ['Escudo', 'Comida']);
        assert.deepEqual((await saved()).calderoStolen.items, ['Carcaj', '4 Flechas']);
        await go(/perseguirle/iu, 62);

        await restoreCaldero(189, { gold: 8, calderoMoons: 12 });
        await readDialogue(['Tú', 'Mercenario barbudo']);
        await go(/sobornar con lunas/iu, 253);
        await choice(/entregar diez lunas/iu).click();
        await scene(19).waitFor();
        assert.equal((await saved()).gold, 8);
        assert.equal((await saved()).calderoMoons, 2);

        await restoreCaldero(14, { disciplines: ['Control Animal', 'Adivinación', 'Concentración', 'Invisibilidad'] });
        await go(/ordenar al roctopus/iu, 345);
        await restoreCaldero(289, { disciplines: ['Adivinación'], inventory: ['Redoma de Píldoras Azules'] });
        await go(/tomar una dosis/iu, 25);
        assert.deepEqual((await saved()).inventory, ['Redoma de Píldoras Azules · 1 dosis']);
        await go(/buscar al responsable/iu, 298);

        await restoreCaldero(91, { disciplines: ['Concentración'],
          inventory: ['Sommerswerd', 'Carcaj', '4 Flechas', 'Cuerda', '2 Comidas', 'Manta', 'Linterna'] });
        await page.evaluate(() => { Math.random = () => .19; });
        await button('Soltar parte de la carga y nadar · +4').click();
        await scene(246).waitFor();
        await art(246);
        assert.deepEqual((await saved()).inventory, ['Sommerswerd', 'Carcaj', '4 Flechas', 'Comida', 'Manta']);

        await restoreCaldero(147, { inventory: [] });
        await go(/examinar esta placa/iu, 43);
        assert.equal((await saved()).calderoPlateNumber, 6);

        await restoreCaldero(338, { inventory: ['Arco', 'Carcaj', '1 Flecha'] });
        await go(/disparar una flecha/iu, 22);
        assert.deepEqual((await saved()).inventory, ['Arco', 'Carcaj', '0 Flechas']);

        await restoreCaldero(243, { inventory: [], disciplines: [], endurance: 20 });
        await readDialogue(['Maghana', 'Maghana', 'Maghana', 'Maghana']);
        await go(/soportar el ataque de la gema/iu, 64);
        assert.equal((await saved()).endurance, 15);
        await restoreCaldero(173, { inventory: ['Cuerda', 'Cuerda'] });
        await go(/prolongar la escala con la cuerda/iu, 7);
        assert.deepEqual((await saved()).inventory, ['Cuerda']);

        await restoreCaldero(261, { gold: 5, calderoMoons: 3, inventory: ['2 Comidas'] });
        await go(/lanzar una luna/iu, 280);
        assert.equal((await saved()).gold, 5);
        assert.equal((await saved()).calderoMoons, 2);
        assert.deepEqual((await saved()).inventory, ['2 Comidas']);

        await restoreCaldero(87, { inventory: [] });
        await button('Guardar el Anillo Psíquico').click();
        await button('Guardar el Anillo Psíquico').waitFor({ state: 'detached' });
        assert.deepEqual((await saved()).inventory, ['Anillo Psíquico']);

        await restoreCaldero(241, { calderoPlateNumber: 6, calderoEquationNumber: 320 });
        await choice(/probar la cerradura con los números/iu).click();
        await scene(326).waitFor();

        await restoreCaldero(77, { endurance: 5, initialEndurance: 24 });
        await readDialogue(['Jefa reptiloide', 'Tú', 'Jefa reptiloide']);
        await go(/seguir a la jefa reptiloide/iu, 200);
        await go(/continuar/iu, 150);
        assert.equal((await saved()).endurance, 24);

        const saveAtSiege = {
          disciplines: ['Maestría en el Manejo de Armas', 'Arte de Cazar'],
          magnakaiMasteries: ['Arco', 'Daga', 'Espada'],
          inventory: ['Arco', 'Carcaj', '2 Flechas', 'Daga de Vashna'],
          calderoSeized: ['Sommerswerd', 'Daga', 'Linterna'],
          endurance: 24
        };
        await restoreCaldero(179, saveAtSiege);
        await go(/apuntar al ingeniero con el arco/iu, 99);
        await page.evaluate(() => { Math.random = () => .39; });
        await button('Disparar al ingeniero del puente · +3').click();
        await scene(70).waitFor();
        await readDialogue(['Drakkarims']);
        assert.ok((await saved()).inventory.includes('1 Flecha'));

        await restoreCaldero(79, saveAtSiege);
        await go(/lanzarle la daga/iu, 239);
        assert.ok(!(await saved()).inventory.includes('Daga de Vashna'));
        await page.evaluate(() => { Math.random = () => .19; });
        await button('Lanzar la Daga de Vashna · +4').click();
        await scene(350).waitFor();
        await readDialogue(['Chiban', 'Gnaag', 'Gnaag']);
        await button('Abrir Las Mazmorras de Torgar').waitFor();
        const victory = await saved();
        assert.equal(victory.magnakaiSequel, 'ls-10');
        assert.ok(victory.inventory.includes('Sommerswerd'));
        assert.deepEqual(victory.calderoSeized, ['Linterna']);
      }

      const cached = await page.evaluate(async paths => Promise.all(paths.map(async path => {
        const response = await fetch(path);
        if (!response.ok) throw Error(path + ': ' + response.status);
        const digest = await crypto.subtle.digest('SHA-256', await response.arrayBuffer());
        return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
      })), assets);
      assert.deepEqual(cached, expected);
      const previousId = volume.id === 'ls-8' ? 'ls-7' : 'ls-8';
      const priorDisciplines = ['Maestría en el Manejo de Armas', 'Arte de Cazar', 'Invisibilidad',
        ...(volume.id === 'ls-9' ? ['Concentración'] : [])];
      const priorWeapons = ['Espada', 'Arco', 'Estaca', ...(volume.id === 'ls-9' ? ['Lanza'] : [])];
      await page.evaluate(async ({ id, previousId, priorDisciplines, priorWeapons }) => {
        const { save } = await import('./src/storage.js');
        await save('runs', previousId, { scene: '350', phase: 'story', turn: 44, endurance: 24,
          initialEndurance: 27, combatSkill: 21, gold: 21, ...(id === 'ls-9' ? { magnakaiSequel: id } : {}),
          disciplines: priorDisciplines, magnakaiMasteries: priorWeapons, inventory: ['Piedra Imán', 'Espada', 'Cuerda'],
          notes: '', heard: [], dialogueStep: 0 });
      }, { id: volume.id, previousId, priorDisciplines, priorWeapons });
      await page.reload();
      if (await page.locator('[data-scene]').count()) await button('← Biblioteca').click();
      await options();
      await button('Nueva partida', page.getByRole('dialog')).click();
      await button('Reiniciar', page.getByRole('dialog')).click();
      await button('Preparar personaje').click();
      const keep = page.locator('input[name="continueMagnakai"]');
      await keep.check();
      assert.equal(await page.locator('input[name="discipline"]:checked:disabled').count(), priorDisciplines.length);
      await page.getByRole('checkbox', { name: 'Medicina', exact: true }).check();
      assert.equal(await page.locator('input[name="magnakaiWeapon"]:checked:disabled').count(), priorWeapons.length);
      await page.getByRole('checkbox', { name: 'Daga', exact: true }).check();
      for (const label of [/^Arco · arma$/u, /^Cuerda$/iu, /^Poción de Laumspur$/iu, /^3 raciones(?: especiales)?$/iu,
        volume.id === 'ls-8' ? /^Carcaj$/iu : /^Linterna$/iu]) {
        await page.locator('label').filter({ hasText: label }).locator('input[name="gear"]').check();
      }
      await button('Comenzar aventura').click();
      await scene(1).waitFor();
      const continued = await saved();
      assert.equal(continued.combatSkill, 21);
      assert.equal(continued.endurance, 24);
      assert.deepEqual(new Set(continued.disciplines), new Set([...priorDisciplines, 'Medicina']));
      assert.deepEqual(new Set(continued.magnakaiMasteries), new Set([...priorWeapons, 'Daga']));
      assert.ok(continued.inventory.includes('Piedra Imán'));
      assert.ok(continued.inventory.includes('Espada'));
      assert.equal(volume.id === 'ls-8' ? continued.gold >= 31 : continued.gold < 20, true);
      assert.deepEqual(errors, []);
      console.log(engine.name() + ' · ' + volume.title + ' · ' + (3 + volume.added.length) + ' escenas y ' + assets.length + ' recursos sin conexión');
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
