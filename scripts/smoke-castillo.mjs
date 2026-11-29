import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { chromium, devices, webkit } from 'playwright-core';
import { sceneProduction } from '../dist/src/scene-production.js';

const site = new URL(process.argv[2] ?? 'http://127.0.0.1:4198/');
const local = ['localhost', '127.0.0.1'].includes(site.hostname);
const key = local ? 'x'.repeat(43) : (await readFile('.private/kai-access-key.txt', 'utf8')).trim();
const archive = local ? await readFile('.private/books/07meec.zip') : null;
const safari = process.argv.includes('--webkit');
const engine = safari ? webkit : chromium;
const sections = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 192, 193, 194, 195, 196, 197, 198, 199, 200, 201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212, 213, 214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 224, 225, 226, 227, 228, 229, 230, 231, 232, 233, 234, 235, 236, 237, 238, 239, 240, 241, 242, 243, 244, 245, 246, 247, 248, 249, 250, 251, 252, 253, 254, 255, 256, 257, 258, 259, 260, 261, 262, 263, 264, 265, 266, 267, 268, 269, 270, 271, 272, 273, 274, 275, 276, 277, 278, 279, 280, 281, 282, 283, 284, 285, 286, 287, 288, 289, 290, 291, 292, 293, 294, 295, 296, 297, 298, 299, 300, 301, 302, 303, 304, 305, 306, 307, 308, 309, 310, 311, 312, 313, 314, 315, 316, 317, 318, 319, 320, 321, 322, 323, 324, 325, 326, 327, 328, 329, 330, 331, 332, 333, 334, 335, 336, 337, 338, 339, 340, 341, 342, 343, 344, 345, 346, 347, 348, 349, 350];
const assets = [...new Set(sections.flatMap(section => {
  const { image, ambient, music, effect, dialogue } = sceneProduction('ls-7', String(section));
  return [image, ambient, music, effect, ...dialogue.flatMap(({ portrait, voice }) => [portrait, voice])].filter(Boolean);
}))];
const expected = await Promise.all(assets.map(async path =>
  createHash('sha256').update(await readFile('dist/' + path)).digest('hex')));
assert.equal(new Set(expected).size, assets.length);

const browser = await engine.launch(safari ? {} : {
  channel: process.env.KAI_BROWSER_CHANNEL ?? (process.platform === 'win32' ? 'msedge' : 'chromium')
});
try {
  const context = await browser.newContext(devices[safari ? 'iPhone 15' : 'Pixel 7']);
  if (local) {
    // Supply the private edition to local runs while exercising the real import and service-worker cache.
    await context.addInitScript(({ encoded, key }) => {
      const fetchFromBrowser = window.fetch.bind(window);
      window.fetch = (resource, options) => {
        if (resource instanceof URL && resource.hostname.endsWith('.on.aws')) {
          if (options?.headers?.['x-kai-key'] !== key) return Promise.resolve(new Response(null, { status: 401 }));
          const body = resource.pathname.endsWith('/ls-7') ? Uint8Array.from(atob(encoded), char => char.charCodeAt(0)) : 'OK';
          return Promise.resolve(new Response(body));
        }
        return fetchFromBrowser(resource, options);
      };
    }, { encoded: archive.toString('base64'), key });
  }
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(30000);
  const button = (name, parent = page) => parent.getByRole('button', { name, exact: true });
  const scene = id => page.locator('[data-scene="' + id + '"]');
  const choice = name => page.locator('.choice').filter({ hasText: name });
  const saved = () => page.evaluate(async () => (await import('./src/storage.js')).load('runs', 'ls-7'));
  const preference = async value => page.evaluate(value => { Math.random = () => value; }, value);
  const go = async (name, id) => {
    await choice(name).click();
    await scene(id).waitFor();
  };
  const art = id => scene(id).locator('img[src$="/ls-7/' + id + '.jpg"]').evaluate(image => image.decode());
  const setup = async (selected, gearLabels) => {
    await page.getByRole('heading', { name: 'Introducción', exact: true }).waitFor();
    await button('Preparar personaje').click();
    await page.getByRole('heading', { name: 'Prepara tu personaje', exact: true }).waitFor();
    assert.equal(await page.locator('input[name="discipline"]').count(), 10);
    assert.equal(await page.locator('input[name="gear"]').count(), 10);
    for (const name of selected) await page.getByRole('checkbox', { name, exact: true }).check();
    if (selected.includes('Maestría en el Manejo de Armas')) {
      for (const name of ['Espada', 'Daga', 'Arco']) {
        await page.locator('input[name="magnakaiWeapon"]').and(page.getByRole('checkbox', { name, exact: true })).check();
      }
    }
    for (const label of gearLabels) await page.locator('label').filter({ hasText: label }).locator('input[name="gear"]').check();
    await preference(.99);
    await button('Comenzar aventura').click();
    await scene(1).waitFor();
    await art(1);
  };
  const conversation = async () => {
    const speakers = ['Rimoah', 'Paido', 'Paido', 'Paido', 'Ardan', 'Ardan'];
    for (const [index, speaker] of speakers.entries()) {
      const message = page.locator('.chat-message').nth(index);
      await message.waitFor();
      assert.equal(await message.locator('strong').innerText(), speaker);
      assert.equal(await message.getByRole('button', { name: 'Escuchar dramatización' }).count(), 1);
      assert.equal(await page.locator('.choice').count(), 0);
      await message.locator('.chat-avatar').evaluate(image => image.decode());
      await page.locator('.chat-continue').click();
    }
    await choice(/malecón de piedra/iu).waitFor();
  };
  const activate = new URL(site);
  activate.hash = 'acceso=' + key;
  await page.goto(activate.href);
  await page.getByText('Biblioteca personal activada.', { exact: true }).waitFor();
  await button('Opciones de Muerte en el Castillo').click();
  await button('Iniciar lectura', page.getByRole('dialog')).click();
  const gear = [/^Espada · arma$/u, /^Arco · arma$/u, /^Carcaj$/u, /^Poción de Laumspur$/iu, /^3 raciones$/iu];
  await setup(['Medicina', 'Adivinación', 'Maestría en el Manejo de Armas'], gear);
  const run = await saved();
  assert.equal(run.gold, 19);
  assert.equal(run.inventory.filter(item => item === 'Llave mágica').length, 1);
  assert.ok(run.inventory.includes('6 Flechas'));
  assert.deepEqual(new Set(run.magnakaiMasteries), new Set(['Espada', 'Daga', 'Arco']));
  await conversation();
  await go(/malecón de piedra/iu, 135);
  await art(135);
  await go(/usar adivinación/iu, 57);
  await art(57);
  await go(/agarrarte a una de las cuerdas/iu, 203);
  await art(203);
  await go(/sacar tu arma y defenderte/iu, 76);
  await art(76);
  await preference(.49);
  await button('Tirar para el próximo asalto').click();
  await page.getByText(/^Asalto 1 /u).waitFor();
  const venom = (await saved()).bookCombat.last;
  assert.equal(venom.difference, 19 + 3 - 16);
  assert.ok(venom.received > 0 && venom.received % 3 === 0);

  const restart = async () => {
    await button('← Biblioteca').click();
    await button('Opciones de Muerte en el Castillo').click();
    await page.getByRole('dialog').getByRole('button', { name: 'Nueva partida', exact: true }).click();
    await button('Reiniciar').click();
  };
  await restart();
  await setup(['Medicina', 'Control Animal', 'Acometida Psíquica'], gear);
  await conversation();
  await go(/bahía/iu, 288);
  await art(288);
  await go(/luchar con las ratas/iu, 45);
  await art(45);
  const round = button('Tirar para el próximo asalto');
  const surge = button('Usar Acometida Psíquica · −2 de resistencia');
  await preference(.49);
  await surge.click();
  await page.getByText(/^Asalto 1 /u).waitFor();
  const rolled = (await saved()).bookCombat.last;
  assert.equal(rolled.difference, 19 + 2 + 4 - 15);
  assert.ok(rolled.received >= 2);
  assert.equal(await choice(/eludir/iu).count(), 0);
  for (const number of [2, 3]) {
    // Preserve the escape branch even if a high roll could end the encounter early.
    await preference(.69);
    await round.click();
    await page.getByText(new RegExp('^Asalto ' + number + ' ', 'u')).waitFor();
  }
  await go(/eludir/iu, 336);
  await go(/continuar/iu, 221);
  await art(221);
  assert.equal(await choice(/invisibilidad/iu).count(), 0);
  await preference(.69);
  for (const number of [1, 2]) {
    await round.click();
    await page.getByText(new RegExp('^Asalto ' + number + ' ', 'u')).waitFor();
  }
  await go(/eludir el combate/iu, 229);
  await art(229);

  await restart();
  await setup(['Medicina', 'Control Animal', 'Invisibilidad'], gear);
  await conversation();
  await go(/bahía/iu, 288);
  await go(/arrastrar de nuevo/iu, 117);
  await art(117);
  const medicineRoute = choice(/usar medicina/iu);
  await medicineRoute.waitFor();
  await button('Guardar sin conexión').click();
  await page.getByText('Libro disponible sin conexión.', { exact: true }).waitFor({ timeout: 160000 });
  await context.setOffline(true);
  const cached = await page.evaluate(async paths => Promise.all(paths.map(async path => {
    const response = await fetch(path);
    if (!response.ok) throw Error(path + ': ' + response.status);
    const digest = await crypto.subtle.digest('SHA-256', await response.arrayBuffer());
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  })), assets);
  assert.deepEqual(cached, expected);
  await go(/tratar de ganar la orilla a nado/iu, 325);
  await art(325);
  await preference(.99);
  await round.click();
  await page.getByText(/^Asalto 1 /u).waitFor();
  assert.ok((await saved()).bookCombat.last.received >= 2);
  const injured = await saved();
  await button('Tomar la poción de Laumspur').click();
  await button('Tomar la poción de Laumspur').waitFor({ state: 'detached' });
  const healed = await saved();
  assert.equal(healed.endurance, Math.min(injured.endurance + 4, injured.initialEndurance));
  assert.equal(healed.inventory.some(item => /poción de laumspur/iu.test(item)), false);
  await go(/sobrevives a la pelea/iu, 158);

  await restart();
  const extraSupplies = gear.map(label => label.source === '^Arco · arma$' ? /^Cuerda$/iu : label);
  await setup(['Medicina', 'Control Animal', 'Acometida Psíquica'], extraSupplies);
  await conversation();
  await go(/bahía/iu, 288);
  await go(/arrastrar de nuevo/iu, 117);
  await go(/usar medicina/iu, 234);
  await art(234);
  await go(/continuar/iu, 158);
  await art(158);
  assert.equal(await page.locator('.choice').count(), 0);
  assert.equal((await saved()).inventory.some(item => /^3 raciones$/iu.test(item)), false);
  await button('Perder Poción de laumspur').click();
  await page.getByText('Elige el último objeto que perdiste en el agua.').waitFor();
  assert.equal(await page.locator('.choice').count(), 0);
  await button('Perder Cuerda').click();
  await choice(/escapar hacia la base rocosa/iu).waitFor();
  assert.ok((await saved()).inventory.includes('Llave mágica'));
  assert.ok((await saved()).inventory.includes('6 Flechas'));
  const beforeAttack = await saved();
  await go(/atacar al ojo/iu, 265);
  await art(265);
  assert.equal((await saved()).endurance, beforeAttack.endurance - 2);
  await go(/usar acometida psíquica/iu, 190);
  await art(190);
  assert.equal((await saved()).endurance, beforeAttack.endurance - 3);
  await go(/continuar/iu, 41);
  await go(/saltar sobre la superficie/iu, 177);

  await restart();
  await setup(['Medicina', 'Control Animal', 'Invisibilidad'], gear);
  await conversation();
  await go(/bahía/iu, 288);
  await go(/trepar por las rocas/iu, 336);
  await go(/continuar/iu, 221);
  const beforeEscape = await saved();
  await go(/invisibilidad/iu, 70);
  await art(70);
  const afterEscape = await saved();
  assert.equal(afterEscape.endurance, Math.min(beforeEscape.endurance + 1, beforeEscape.initialEndurance));
  assert.equal(afterEscape.bookCombat, beforeEscape.bookCombat);
  await restart();
  await setup(['Maestría en el Manejo de Armas', 'Acometida Psíquica', 'Invisibilidad'], gear);
  await conversation();
  await go(/bahía/iu, 288);
  await go(/luchar con las ratas/iu, 45);
  await surge.click();
  await go(/vences en el combate/iu, 283);
  await art(283);
  await go(/escalar las abruptas rocas/iu, 336);
  await go(/continuar/iu, 221);
  for (let number = 1; number <= 6 && !await choice(/vences en el combate/iu).count(); number++) {
    await surge.click();
    await page.getByText(new RegExp('^Asalto ' + number + ' ', 'u')).waitFor();
  }
  await go(/vences en el combate/iu, 271);
  await art(271);
  await button('Guardar la Llave de Oro').click();
  await button('Guardar la Llave de Oro').waitFor({ state: 'detached' });
  assert.equal((await saved()).inventory.filter(item => item === 'Llave de Oro').length, 1);
  const reachBeachFromWest = async () => {
    await conversation();
    await go(/malecón de piedra/iu, 135);
    await go(/usar adivinación/iu, 57);
    await go(/cerrar los ojos/iu, 239);
    await go(/bajar a la playa/iu, 30);
  };

  await restart();
  await setup(['Adivinación', 'Maestría en el Manejo de Armas', 'Invisibilidad'], gear);
  await reachBeachFromWest();
  const beforeHeat = await saved();
  await go(/evitar las piedras/iu, 104);
  await art(104);
  assert.equal((await saved()).endurance, beforeHeat.endurance - 3);
  await go(/usar arco|usar el arco/iu, 225);
  await art(225);
  await preference(.49);
  await button('Disparar con Maestría en el Arco · +3').click();
  await scene(112).waitFor();
  await art(112);
  const hit = await saved();
  assert.equal(hit.last.roll, 7);
  assert.equal(hit.endurance, beforeHeat.endurance - 4);
  assert.ok(hit.inventory.includes('5 Flechas'));
  await go(/continuar/iu, 16);
  await go(/adentrarte en la oscuridad/iu, 277);
  await art(277);

  await restart();
  const lanternGear = gear.map(label => label.source.startsWith('^Poción') ? /^Linterna$/iu : label);
  await setup(['Adivinación', 'Concentración', 'Invisibilidad'], lanternGear);
  await reachBeachFromWest();
  const heatProtected = await saved();
  await go(/evitar las piedras/iu, 104);
  assert.equal((await saved()).endurance, heatProtected.endurance);
  await go(/usar arco|usar el arco/iu, 225);
  await preference(.69);
  await button('Disparar una flecha').click();
  await scene(196).waitFor();
  await art(196);
  const miss = await saved();
  assert.equal(miss.last.roll, 6);
  assert.ok(miss.inventory.includes('5 Flechas'));
  await go(/introduciéndote en la fisura/iu, 16);
  await go(/iluminar el pasadizo con la linterna/iu, 61);
  await art(61);
  await go(/examinar la puerta/iu, 274);
  await art(274);
  await go(/seguir sin .*llave/iu, 54);
  await art(54);
  await go(/continuar/iu, 193);
  await go(/golpear la losa/iu, 183);
  await art(183);
  await button('Ficha').click();
  await page.getByText('Pista de la serpiente · 123', { exact: true }).waitFor();
  await button('Cerrar', page.getByRole('dialog')).click();
  await go(/andando sobre la losa/iu, 277);
  await go(/continuar/iu, 164);
  await art(164);
  await go(/preparar el arco/iu, 7);
  assert.ok((await saved()).inventory.includes('0 Flechas'));
  await go(/continuar/iu, 301);
  await art(301);
  await page.getByText('Veneno del Hactaraton · Daño recibido en combate ×2', { exact: true }).waitFor();
  await preference(.99);
  await round.click();
  await page.getByText(/^Asalto 1 /u).waitFor();

  await restart();
  const petardGear = gear.map(label => label.source.startsWith('^Poción') ? /^3 petardos$/iu : label);
  await setup(['Adivinación', 'Control Animal', 'Pantalla Psíquica'], petardGear);
  await reachBeachFromWest();
  await go(/evitar las piedras/iu, 104);
  await go(/sacar tu arma/iu, 342);
  await art(342);
  assert.equal(await choice(/usar pantalla psíquica/iu).count(), 1);
  await go(/usar control animal/iu, 35);
  await art(35);
  await preference(.49);
  await button('Ordenar a la esfera que se detenga').click();
  await scene(97).waitFor();
  await art(97);
  await go(/usar un petardo/iu, 10);
  await art(10);
  const beforeExplosion = await saved();
  assert.ok(beforeExplosion.inventory.includes('2 Petardos'));
  await go(/continuar/iu, 170);
  await art(170);
  assert.equal((await saved()).endurance, beforeExplosion.endurance - 4);

  // Restore explored junctions to exercise their other routes without another full trip down the coast.
  const atJunction = async (id, state) => {
    await button('← Biblioteca').click();
    await page.evaluate(async ({ id, state }) => {
      const { load, save } = await import('./src/storage.js');
      const prior = await load('runs', 'ls-7');
      await save('runs', 'ls-7', { ...prior, scene: id, turn: prior.turn + 1, dialogueStep: 0, tableRoll: null, last: null, ...state });
    }, { id: String(id), state });
    await button('Opciones de Muerte en el Castillo').click();
    await button('Continuar', page.getByRole('dialog')).click();
    await scene(id).waitFor();
  };
  const tunnelKit = ['Espada', 'Linterna', '3 Raciones', 'Llave mágica'];
  await atJunction(348, { inventory: tunnelKit, disciplines: ['Sentido de Orientación', 'Adivinación', 'Concentración'] });
  await go(/iluminar el pasadizo/iu, 49);
  await art(49);
  await go(/saltar por encima de la losa/iu, 127);
  await go(/examinar m[aá]s detenidamente/iu, 199);
  await art(199);
  await button('Guardar la Cuerda').click();
  await page.getByRole('button', { name: 'Guardar la Cuerda', exact: true }).waitFor({ state: 'detached' });
  await go(/continuar avanzando/iu, 318);
  await go(/investigar la puerta/iu, 262);
  await art(262);
  await button('Guardar el Escudo').click();
  await page.getByRole('button', { name: 'Guardar el Escudo', exact: true }).waitFor({ state: 'detached' });
  await go(/explorar la escalera/iu, 11);
  await art(11);
  await go(/interpretar el dibujo/iu, 306);
  await button('Ver el dibujo del acertijo').click();
  await page.getByRole('dialog').getByRole('img', { name: 'Dibujo para resolver el acertijo' }).evaluate(image => image.decode());
  await button('Cerrar', page.getByRole('dialog')).click();

  await atJunction(333, { inventory: tunnelKit, disciplines: ['Sentido de Orientación', 'Adivinación', 'Concentración'] });
  await go(/leer los rastros/iu, 139);
  await go(/t[uú]nel del este/iu, 101);
  await go(/forzar y abrir/iu, 214);
  await page.getByRole('group', { name: 'Combate', exact: true }).getByText('Puerta del túnel · Resistencia 50', { exact: true }).waitFor();
  assert.equal(await page.getByText(/peso de la puerta/iu).count(), 0);
  await go(/dejar|explorar/iu, 277);

  await atJunction(187, { inventory: tunnelKit, disciplines: ['Sentido de Orientación', 'Adivinación', 'Concentración'] });
  await go(/leer las intenciones/iu, 205);
  await go(/prepararte para defenderte/iu, 95);
  const mercenary = page.locator('.chat-message').first();
  await mercenary.getByText('Mercenario', { exact: true }).waitFor();
  await mercenary.locator('.chat-avatar').evaluate(image => image.decode());
  await mercenary.getByRole('button', { name: 'Escuchar dramatización' }).waitFor();
  assert.equal(await page.locator('.choice').count(), 0);
  await page.locator('.chat-continue').click();
  await choice(/correr tras el guerrero/iu).waitFor();

  await atJunction(150, { inventory: tunnelKit, disciplines: ['Sentido de Orientación', 'Adivinación', 'Concentración'], endurance: 19 });
  await go(/usar concentraci[oó]n/iu, 255);
  await preference(.39);
  await button('Frenar el tronco con Concentración').click();
  await scene(208).waitFor();
  await art(208);
  assert.equal((await saved()).last.roll, 3);


  await atJunction(127, { inventory: ['Espada', 'Daga', 'Escudo', '3 Raciones', 'Cuerda'], endurance: 23 });
  await go(/subir la escalera/iu, 93);
  await art(93);
  await page.getByText('Telarañas · −4 de destreza en combate', { exact: true }).waitFor();
  await preference(.99);
  for (let number = 1; number <= 8 && !await choice(/vences en el combate/iu).count(); number++) {
    await round.click();
    await page.getByText(new RegExp('^Asalto ' + number + ' ', 'u')).waitFor();
  }
  await go(/vences en el combate/iu, 131);
  await art(131);
  assert.ok((await saved()).inventory.includes('2 Raciones'));
  await button('Descartar Daga').click();
  await choice(/continuar/iu).waitFor();
  assert.ok(!(await saved()).inventory.includes('Daga'));


  await atJunction(27, { inventory: tunnelKit, disciplines: ['Pantalla Psíquica'], endurance: 23 });
  await art(27);
  await go(/atravesar la ilusi[oó]n/iu, 38);
  await art(38);
  await go(/continuar/iu, 293);

  await atJunction(27, { inventory: tunnelKit, disciplines: ['Arte de Cazar'], endurance: 23 });
  assert.equal(await page.getByText(/ataque sorpresa/iu).count(), 0);
  await preference(.99);
  for (let number = 1; number <= 8 && !await choice(/vences en la lucha/iu).count(); number++) {
    await round.click();
    await page.getByText(new RegExp('^Asalto ' + number + ' ', 'u')).waitFor();
  }
  await go(/vences en la lucha/iu, 5);
  await art(5);
  await button('Cazar para comer').click();
  await go(/continuar/iu, 293);

  await atJunction(328, { inventory: ['Espada', 'Arco', 'Carcaj', '2 Flechas'],
    disciplines: ['Maestría en el Manejo de Armas', 'Arte de Cazar'], magnakaiMasteries: ['Espada', 'Daga', 'Arco'] });
  await preference(.19);
  await button('Disparar con las bonificaciones · +4').click();
  await scene(67).waitFor();
  assert.ok((await saved()).inventory.includes('1 Flecha'));
  await go(/disparar otra flecha/iu, 175);
  await preference(.69);
  await button('Disparar una flecha').click();
  await scene(314).waitFor();
  assert.ok((await saved()).inventory.includes('0 Flechas'));
  await preference(.99);
  await go(/eludir el combate/iu, 277);

  const checkConversation = async speakers => {
    const section = await page.locator('[data-scene]').getAttribute('data-scene');
    const recordings = sceneProduction('ls-7', section)?.dialogue ?? [];
    for (const [index, speaker] of speakers.entries()) {
      const message = page.locator('.chat-message').nth(index);
      await message.getByText(speaker, { exact: true }).waitFor();
      await message.locator('.chat-avatar').evaluate(image => image.decode());
      const audioLabel = recordings[index]?.voice ? 'Escuchar dramatización' : 'Escuchar mensaje';
      await message.getByRole('button', { name: audioLabel, exact: true }).waitFor();
      assert.equal(await page.locator('.choice').count(), 0);
      await page.locator('.chat-continue').click();
    }
  };
  await atJunction(87, { inventory: tunnelKit, disciplines: ['Invisibilidad'], endurance: 23 });
  await art(87);
  await checkConversation(['Mercenario', 'Mercenario', 'Mercenario']);
  await go(/saltar por encima de la losa/iu, 268);
  await go(/continuar/iu, 12);
  await art(12);
  await checkConversation(['Mercenario', 'Mercenario', 'Mercenario', 'Tavig', 'Tavig']);
  await choice(/seguirle/iu).waitFor();

  await atJunction(306, { inventory: tunnelKit, disciplines: ['Control Animal', 'Acometida Psíquica'], endurance: 23 });
  await button('Resolver acertijo').click();
  await page.getByLabel('Tu resultado').fill('13');
  await button('Aplicar respuesta', page.getByRole('dialog')).click();
  await scene(13).waitFor();
  await art(13);
  assert.equal(await choice(/control animal/iu).count(), 1);
  await go(/acometida ps[ií]quica/iu, 180);
  assert.equal((await saved()).endurance, 23);
  await go(/continuar/iu, 236);
  await art(236);
  await button('Guardar el Espadón').click();
  await button('Guardar el Espadón').waitFor({ state: 'detached' });
  assert.ok((await saved()).inventory.includes('Espadón'));
  await atJunction(13, { inventory: tunnelKit, disciplines: ['Medicina'], endurance: 23 });
  await go(/defenderte de los murci[eé]lagos/iu, 285);
  await art(285);
  assert.equal(await page.getByText(/saliva de los murci[eé]lagos/iu).count(), 0);


  const solaris = ['Invisibilidad', 'Arte de Cazar', 'Sentido de Orientación'];
  const bowKit = ['Espada', 'Arco', 'Carcaj', '1 Flecha'];
  await atJunction(216, { inventory: bowKit, disciplines: solaris, endurance: 23 });
  await go(/reconocer a las criaturas/iu, 244);
  await art(244);
  await checkConversation(['Voz aguda', 'Voz grave', 'Voz aguda']);
  await go(/atravesar la c[aá]mara/iu, 343);
  await preference(.49);
  await button('Cruzar la cámara con Invisibilidad · +3').click();
  await scene(69).waitFor();
  assert.equal((await saved()).last.roll, 7);

  await atJunction(343, { inventory: bowKit, disciplines: solaris, endurance: 23 });
  await preference(.59);
  await button('Cruzar la cámara con Invisibilidad · +3').click();
  await scene(197).waitFor();
  await go(/usar el arco contra el guardia/iu, 266);
  await preference(.69);
  await button('Disparar antes de que suene la campana').click();
  await scene(75).waitFor();
  assert.ok((await saved()).inventory.includes('0 Flechas'));
  await page.getByText('Bestias de Zahda · Resistencia 39', { exact: true }).waitFor();

  await atJunction(119, { inventory: tunnelKit, disciplines: ['Medicina'], combatSkill: 34, endurance: 23 });
  await go(/intentar salvarle/iu, 280);
  await art(280);
  await page.getByText('Puño gigante · Resistencia 42', { exact: true }).waitFor();
  for (let number = 1; number <= 3 && await scene(280).count(); number++) {
    await preference(.99);
    await round.click();
    await page.waitForFunction(round => document.querySelector('[data-scene="291"]') ||
      [...document.querySelectorAll('[role="status"]')].some(el => el.textContent.startsWith('Asalto ' + round + ' ')), number);
  }
  await scene(291).waitFor();
  assert.equal(await choice(/atender a tavig con medicina/iu).count(), 1);

  await atJunction(323, { inventory: tunnelKit, disciplines: solaris, endurance: 23 });
  await go(/examinar m[aá]s detenidamente los tapices/iu, 305);
  await art(305);
  assert.ok((await saved()).inventory.includes('Diamante'));
  await go(/continuar/iu, 256);

  await atJunction(201, { inventory: [...tunnelKit, 'Sommerswerd'], disciplines: solaris, endurance: 23 });
  await go(/atravesar la luz roja/iu, 269);
  await go(/continuar/iu, 165);
  await art(165);
  await checkConversation(['Voz del juicio', 'Lord Zahda', 'Lord Zahda', 'Asamblea', 'Lord Zahda', 'Asamblea']);
  await choice(/ver qu[eé] hacen con la espada del sol/iu).waitFor();


  await atJunction(295, { inventory: tunnelKit, disciplines: [], endurance: 23 });
  await go(/atacarlas con un arma de mano/iu, 31);
  await art(31);
  const spoils = (await saved()).inventory;
  assert.ok(spoils.includes('Llave de hueso') && spoils.includes('Pergamino'));
  assert.equal(await choice(/usar el arco/iu).count(), 0);
  await go(/prepararte para la alarma/iu, 40);
  await page.getByText('Bestias de Zahda · Resistencia 39', { exact: true }).waitFor();

  await atJunction(160, { inventory: tunnelKit, disciplines: solaris, endurance: 23 });
  await art(160);
  await checkConversation(['Enano']);
  await go(/continuar/iu, 165);

  await atJunction(185, { inventory: tunnelKit, disciplines: solaris, endurance: 23 });
  await preference(.99);
  await button('Correr hacia el túnel opuesto').click();
  await scene(106).waitFor();
  await art(106);
  await button('Reiniciar partida').waitFor();


  const fullGear = [...tunnelKit.filter(item => item !== 'Espada'), 'Sommerswerd', 'Daga', 'Arco', 'Cuerda', 'Carcaj', '4 Flechas', '3 Petardos'];
  await atJunction(165, { inventory: fullGear, disciplines: ['Pantalla Psíquica', 'Concentración', 'Arte de Cazar'], endurance: 18, initialEndurance: 24, gold: 12 });
  await checkConversation(['Voz del juicio', 'Lord Zahda', 'Lord Zahda', 'Asamblea', 'Lord Zahda', 'Asamblea']);
  await go(/ver qu[eé] hacen con la espada del sol/iu, 335);
  await art(335);
  const seized = await saved();
  assert.equal(seized.endurance, 17);
  assert.equal(seized.gold, 12);
  assert.deepEqual(seized.castilloConfiscated, ['Sommerswerd', 'Daga', 'Arco', '3 Petardos']);
  assert.ok(seized.inventory.includes('Cuerda') && seized.inventory.includes('4 Flechas'));
  await checkConversation(['Lord Zahda']);
  await go(/entrar al laberinto/iu, 286);
  await art(286);
  await checkConversation(['Lord Zahda', 'Calavera', 'Calavera']);
  await go(/continuar/iu, 111);
  await art(111);
  await go(/examinar el aura/iu, 68);
  await go(/recuperar la espada con la cuerda/iu, 182);
  await art(182);
  assert.ok((await saved()).inventory.includes('Espada del laberinto'));

  await atJunction(74, { endurance: 10 });
  await go(/abrir la puerta/iu, 15);
  await art(15);
  const recoveredGear = await saved();
  assert.equal(recoveredGear.endurance, 18);
  assert.ok(recoveredGear.inventory.includes('Sommerswerd') && recoveredGear.inventory.includes('3 Petardos'));
  await page.getByRole('group', { name: 'Límite de armas', exact: true }).waitFor();
  await button('Dejar Espada del laberinto').click();
  await button('Guardar el Amuleto de platino').click();
  await button('Guardar el Amuleto de platino').waitFor({ state: 'detached' });
  await go(/continuar/iu, 90);
  await go(/atravesar el calor con el amuleto/iu, 24);
  await art(24);

  await atJunction(165, { inventory: ['Espada', 'Escudo', 'Cuerda'], disciplines: [], endurance: 18 });
  await checkConversation(['Voz del juicio', 'Lord Zahda', 'Lord Zahda', 'Asamblea', 'Lord Zahda', 'Asamblea']);
  await go(/esperar a que ejecuten la sentencia/iu, 264);
  await art(264);
  assert.deepEqual((await saved()).inventory, ['Escudo', 'Cuerda']);
  assert.equal((await saved()).endurance, 18);
  await checkConversation(['Lord Zahda']);

  await atJunction(291, { inventory: ['Espada', 'Linterna'], disciplines: ['Medicina'], endurance: 18 });
  await go(/atender a Tavig con Medicina/iu, 133);
  await art(133);
  await checkConversation(['Tavig']);
  await go(/registrar el cad[aá]ver/iu, 227);
  assert.ok((await saved()).castilloGreenClue);
  await button('Guardar la Llave de energía').click();
  await button('Guardar la Llave de energía').waitFor({ state: 'detached' });
  await button('Guardar el frasco de píldoras azules').click();
  await button('Guardar el frasco de píldoras azules').waitFor({ state: 'detached' });
  await go(/identificar las p[ií]ldoras con Medicina/iu, 43);
  await art(43);
  assert.ok((await saved()).inventory.includes('Frasco de píldoras azules'));

  await atJunction(71, { inventory: tunnelKit, disciplines: ['Arte de Cazar'], endurance: 20 });
  await go(/lanzarte de cabeza/iu, 337);
  await preference(.29);
  await button('Pasar por debajo del muro con Arte de Cazar · +3').click();
  await scene(188).waitFor();
  await art(188);

  await atJunction(71, { inventory: tunnelKit, disciplines: ['Arte de Cazar'], endurance: 20 });
  await go(/escabullirte/iu, 169);
  await preference(.29);
  await button('Pasar por debajo del muro con Arte de Cazar · +3').click();
  await scene(326).waitFor();
  await art(326);

  await atJunction(111, { inventory: [], disciplines: [], endurance: 20, castilloLabSword: false });
  await go(/agarrar la espada/iu, 224);
  await art(224);
  await checkConversation(['Calavera']);
  await go(/a[uú]n deseas llevarte la espada|llevarte la espada/iu, 96);
  assert.ok((await saved()).inventory.includes('Espada del laberinto'));


  await atJunction(107, { inventory: ['Espada del laberinto', 'Botella de agua', 'Frasco de Vino'], disciplines: ['Maestría en el Manejo de Armas'],
    magnakaiMasteries: ['Espada', 'Daga', 'Arco'], endurance: 20 });
  await go(/cortar la burbuja con la espada/iu, 26);
  await art(26);
  await preference(.29);
  await button('Cortar la burbuja con Maestría en la Espada · +1 al desgaste').click();
  await scene(151).waitFor();
  assert.equal((await saved()).endurance, 17);
  await checkConversation(['Calavera']);
  await go(/buscar otra salida/iu, 261);
  await go(/buscar el puente con botella de agua/iu, 18);
  await art(18);
  assert.equal((await saved()).endurance, 15);
  assert.ok((await saved()).inventory.includes('Frasco de Vino'));
  assert.ok(!(await saved()).inventory.includes('Botella de agua'));

  await atJunction(107, { inventory: ['Esfera de Fuego de Kalte'], disciplines: ['Pantalla Psíquica'], endurance: 20 });
  await go(/usar la esfera de fuego/iu, 145);
  await checkConversation(['Calavera']);
  await go(/buscar el puente invisible/iu, 39);
  await preference(.49);
  await button('Tantear el borde del foso').click();
  await scene(344).waitFor();
  await art(344);
  assert.equal((await saved()).endurance, 18);

  await atJunction(240, { inventory: ['3 Petardos'], disciplines: ['Concentración'], endurance: 20 });
  await go(/examinar la mano/iu, 226);
  await go(/arrojar un petardo contra el pedestal/iu, 157);
  assert.ok((await saved()).inventory.includes('2 Petardos'));
  await go(/atravesar el fuego/iu, 284);
  await art(284);
  assert.equal((await saved()).endurance, 14);
  await go(/continuar|sigues con vida/iu, 128);
  await preference(.29);
  await button('Apartarte de la mano').click();
  await scene(198).waitFor();

  await atJunction(302, { inventory: ['Espada del laberinto'],
    disciplines: ['Concentración', 'Pantalla Psíquica', 'Acometida Psíquica', 'Arte de Cazar'], endurance: 20 });
  await go(/bloquear el ataque con pantalla ps[ií]quica/iu, 179);
  await go(/responder con acometida ps[ií]quica de primado/iu, 134);
  await art(134);
  assert.equal((await saved()).endurance, 16);
  await go(/continuar/iu, 334);
  await checkConversation(['Lord Zahda']);

  await atJunction(88, { inventory: ['Espada del laberinto'], disciplines: ['Concentración', 'Acometida Psíquica'], endurance: 20 });
  await go(/resistir las llamas con concentraci[oó]n/iu, 72);
  await go(/combatir con el hombre en llamas/iu, 126);
  await art(126);
  await page.getByText('Hombre en llamas · Resistencia 40', { exact: true }).waitFor();
  assert.equal(await page.getByText(/quemaduras.*daño/iu).count(), 0);
  await surge.waitFor();

  await atJunction(24, { inventory: ['Sommerswerd'], disciplines: ['Acometida Psíquica'],
    combatSkill: 35, endurance: 17, initialEndurance: 24, castilloLoreRestored: false });
  await go(/agarrar la piedra de la ciencia/iu, 42);
  assert.equal((await saved()).endurance, 14);
  await go(/parar la descarga con la espada del sol/iu, 174);
  await art(174);
  await checkConversation(['Lord Zahda']);
  assert.equal(await surge.count(), 0);
  await page.getByText('Lord Zahda (con la vara de platino) · Resistencia 45', { exact: true }).waitFor();
  await preference(.99);
  for (let number = 1; number <= 8 && !await choice(/vences en la pelea/iu).count(); number++) {
    await round.click();
    await page.getByText(new RegExp('^Asalto ' + number + ' ', 'u')).waitFor();
  }
  await go(/vences en la pelea/iu, 149);
  await go(/escapar por el t[uú]nel de acero/iu, 250);
  await art(250);
  const lore = await saved();
  assert.equal(lore.endurance, 24);
  assert.ok(lore.inventory.includes('Piedra de la Ciencia de Herdos'));

  await atJunction(98, { inventory: ['Espada'], disciplines: ['Acometida Psíquica'], endurance: 20 });
  await go(/esquivar la descarga de zahda/iu, 202);
  await art(202);
  await surge.waitFor();

  await atJunction(56, { inventory: ['Carcaj', '1 Flecha', '6 Comidas'], disciplines: [], endurance: 20 });
  await button('Guardar las cuatro flechas del carcaj').click();
  await button('Guardar las cuatro flechas del carcaj').waitFor({ state: 'detached' });
  assert.ok((await saved()).inventory.includes('5 Flechas'));
  await button('Guardar 2 comidas').waitFor();
  assert.equal(await button('Guardar 3 comidas').count(), 0);
  await go(/examinar el sarc[oó]fago/iu, 83);
  await go(/abrir la puerta/iu, 115);
  await art(115);
  await go(/primer bot[oó]n, despu[eé]s el segundo/iu, 123);


  await atJunction(344, { inventory: ['Espada', '3 Comidas'], disciplines: ['Arte de Cazar'], endurance: 20 });
  await go(/cruzar el puente invisible/iu, 166);
  await art(166);
  await preference(.69);
  await button('Recobrar el equilibrio con Arte de Cazar · +2').click();
  await scene(311).waitFor();
  assert.equal((await saved()).endurance, 18);
  await go(/continuar/iu, 6);
  await checkConversation(['Lord Zahda']);

  await atJunction(166, { inventory: ['Espada'], disciplines: [], endurance: 20 });
  await preference(.39);
  await button('Recobrar el equilibrio').click();
  await scene(222).waitFor();
  await art(222);
  assert.equal((await saved()).endurance, 17);

  await atJunction(344, { inventory: ['Espada', 'Túnica Roja'], disciplines: [], combatSkill: 26, endurance: 22 });
  await go(/luchar con el enemigo/iu, 257);
  await art(257);
  assert.equal((await saved()).endurance, 20);
  await page.getByText('Enemigo invisible · −2 de destreza en combate', { exact: true }).waitFor();
  await page.getByText('Protección de tela · +1 de destreza en combate', { exact: true }).waitFor();
  const escapeFromWhip = choice(/eludir el combate/iu);
  assert.equal(await escapeFromWhip.count(), 0);
  await preference(.39);
  for (let number = 1; number <= 3; number++) {
    await round.click();
    await page.getByText(new RegExp('^Asalto ' + number + ' ', 'u')).waitFor();
  }
  await go(/eludir el combate/iu, 64);
  await art(64);

  await atJunction(56, { inventory: ['Espada'], disciplines: ['Medicina'], endurance: 24, initialEndurance: 28 });
  await button('Guardar la Bolsa con Hierbas').click();
  await button('Guardar la Bolsa con Hierbas').waitFor({ state: 'detached' });
  await go(/identificar las hierbas con medicina/iu, 129);
  assert.ok((await saved()).adganaKnown);
  await atJunction(235, { combatSkill: 45, endurance: 24, initialEndurance: 28 });
  await art(235);
  await button('Tomar adgana · +6 de destreza').click();
  await page.getByText('Adgana · +6 de destreza durante el combate', { exact: true }).waitFor();
  await preference(.19);
  for (let number = 1; number <= 8 && !await choice(/vences en la lucha/iu).count(); number++) {
    await round.click();
    await page.getByText(new RegExp('^Asalto ' + number + ' ', 'u')).waitFor();
  }
  await page.getByText('Adgana · Tirada 1 · Pierdes 4 de resistencia básica', { exact: true }).waitFor();
  assert.equal((await saved()).initialEndurance, 24);
  await go(/vences en la lucha/iu, 22);

  await atJunction(100, { inventory: ['Espada', 'Silbato de plata'], disciplines: [], endurance: 20 });
  await checkConversation(['Calavera', 'Zakhán']);
  await button('Resolver acertijo').click();
  await page.getByLabel('Tu resultado').fill('34');
  await button('Aplicar respuesta', page.getByRole('dialog')).click();
  await scene(34).waitFor();
  await art(34);
  await go(/silbato de plata/iu, 347);

  await atJunction(247, { inventory: ['Espada'], disciplines: [], endurance: 20 });
  await checkConversation(['Tú', 'Kasin']);
  await go(/contestar al hombre/iu, 340);
  await checkConversation(['Kasin', 'Kasin', 'Kasin']);
  await go(/continuar/iu, 142);

  await atJunction(315, { inventory: ['Espada', 'Silbato de plata', 'Piedra de la Ciencia de Herdos', 'Frasco de Vino', '3 Comidas'],
    backpackLost: false, disciplines: [], endurance: 20 });
  await go(/descender al viejo malec[oó]n/iu, 122);
  await art(122);
  assert.equal((await saved()).backpackLost, true);
  assert.deepEqual((await saved()).inventory, ['Espada', 'Silbato de plata', 'Piedra de la Ciencia de Herdos']);
  await go(/continuar/iu, 350);
  await art(350);
  await checkConversation(['Ardan', 'Ardan']);
  await button('Abrir La Jungla de los Horrores').waitFor();


  await atJunction(56, { inventory: [], disciplines: [], endurance: 20 });
  await button('Guardar una Lanza').click();
  await button('Guardar la otra Lanza').click();
  await button('Guardar la otra Lanza').waitFor({ state: 'detached' });
  assert.deepEqual((await saved()).inventory, ['Lanza', 'Lanza']);
  await go(/examinar el sarc[oó]fago/iu, 83);
  assert.deepEqual((await saved()).inventory, ['Lanza', 'Lanza']);

  await atJunction(148, { inventory: ['Casco de Plata'], disciplines: [], initialEndurance: 24, endurance: 20 });
  await art(148);
  assert.equal(await button('Equipar el Casco · +2 de resistencia').count(), 0);
  await button('Equipar la Cota de Cuero · +2 de resistencia').click();
  await button('Equipar la Cota de Cuero · +2 de resistencia').waitFor({ state: 'detached' });
  assert.equal((await saved()).endurance, 22);
  assert.equal((await saved()).initialEndurance, 26);

  await atJunction(63, { inventory: ['Espada', '2 Petardos'], disciplines: [], endurance: 20 });
  await go(/enfrentarte a las cr[ií]as/iu, 178);
  await art(178);
  await page.getByText('Crías de Hactaraton · Resistencia 28', { exact: true }).waitFor();
  await go(/ahuyentar a las cr[ií]as con un petardo/iu, 191);
  assert.ok((await saved()).inventory.includes('1 Petardo'));
  await go(/continuar/iu, 346);

  await atJunction(55, { inventory: ['Espada'], disciplines: ['Adivinación', 'Arte de Cazar'], combatSkill: 39, endurance: 20 });
  await preference(0);
  await button('Esquivar el disparo con Arte de Cazar o Adivinación · +3').click();
  await scene(62).waitFor();
  await art(62);
  await page.getByText('Guardia del Salón del Trono · Resistencia 22', { exact: true }).waitFor();
  await preference(.99);
  for (let number = 1; number <= 6 && !await choice(/vences en la pelea/iu).count(); number++) {
    await round.click();
    await page.getByText(new RegExp('^Asalto ' + number + ' ', 'u')).waitFor();
  }
  await go(/vences en la pelea/iu, 282);

  await atJunction(242, { inventory: ['Espada', 'Silbato de plata'],
    disciplines: ['Concentración', 'Medicina', 'Arte de Cazar', 'Adivinación'], endurance: 20 });
  await go(/sumergirte y emplear concentraci[oó]n/iu, 327);
  await preference(.39);
  await button('Concentrarte en la cerradura con rango de Primado · +2').click();
  await scene(4).waitFor();
  await art(4);
  await go(/continuar/iu, 172);
  await go(/usar el silbato de plata/iu, 347);

  await atJunction(105, { inventory: ['Espada'], disciplines: [], endurance: 20 });
  await checkConversation(['Kasin', 'Kasin', 'Kasin']);
  await go(/continuar/iu, 282);
  await atJunction(113, { inventory: ['Espada'], disciplines: ['Medicina'], endurance: 20 });
  await go(/restaurar la vista de kasin con medicina/iu, 192);
  await checkConversation(['Kasin', 'Kasin']);
  await go(/continuar/iu, 290);
  await atJunction(159, { endurance: 20 });
  await checkConversation(['Lord Zahda', 'Lord Zahda', 'Lord Zahda']);
  await atJunction(349, { endurance: 20 });
  await checkConversation(['Calavera']);
  await button('Reiniciar partida').waitFor();

  assert.deepEqual(errors, []);
  console.log(`${engine.name()} · ${sections.length} escenas · ${assets.length} recursos verificados sin conexión · chat, equipo y ramas`);
} finally {
  await browser.close();
}
