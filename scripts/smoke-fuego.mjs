import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { chromium, devices, webkit } from 'playwright-core';
import { sceneProduction, sceneProductionVariants } from '../src/scene-production.js';

const url = new URL(process.argv[2] ?? 'http://127.0.0.1:4198/');
const local = ['127.0.0.1', 'localhost'].includes(url.hostname);
const key = local ? 'x'.repeat(43) : (await readFile('.private/kai-access-key.txt', 'utf8')).trim();
const archive = local ? await readFile('.private/books/02fsea.zip') : null;
const assets = [...new Set(Array.from({ length: 350 }, (_, index) => String(index + 1)).flatMap(id =>
  [sceneProduction('ls-2', id), ...sceneProductionVariants('ls-2', id).map(variant => sceneProduction('ls-2', id, variant))])
  .filter(Boolean).flatMap(scene => [scene.image, scene.ambient, scene.music, scene.effect,
    ...scene.dialogue.flatMap(line => [line.portrait, line.voice])]).filter(Boolean))];
const expected = await Promise.all(assets.map(async path =>
  createHash('sha256').update(await readFile(`dist/${path}`)).digest('hex')));
const devicesToTest = [{
  engine: chromium, profile: devices['Pixel 7'],
  launch: { channel: process.env.KAI_BROWSER_CHANNEL ?? (process.platform === 'win32' ? 'msedge' : 'chromium') }
}];
if (!local) devicesToTest.push({ engine: webkit, profile: devices['iPhone 15'], launch: {} });

await Promise.all(devicesToTest.map(async ({ engine, profile, launch }) => {
  const browser = await engine.launch(launch);
  try {
    const context = await browser.newContext(profile);
    if (local) await context.route('https://*.lambda-url.*.on.aws/**', async route => {
      const request = route.request();
      const headers = { 'Access-Control-Allow-Origin': url.origin, 'Access-Control-Allow-Headers': 'x-kai-key',
        'Access-Control-Allow-Methods': 'GET' };
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
      if (request.headers()['x-kai-key'] !== key) return route.fulfill({ status: 401, headers });
      return route.fulfill({ status: 200, headers, body: new URL(request.url()).pathname === '/ls-2' ? archive : 'OK' });
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(25000);
    const button = name => page.getByRole('button', { name, exact: true });
    const modal = page.getByRole('dialog');
    const scene = id => page.locator(`[data-scene="${id}"]`);
    const choice = text => page.locator('.choice').filter({ hasText: text });
    const stamina = page.getByLabel('Resistencia', { exact: true });
    const money = page.getByLabel('Oro', { exact: true });
    const inventory = page.getByLabel('Inventario (separado por comas)');
    const resume = async (id, sheet = {}) => {
      await page.evaluate(async ({ id, sheet }) => {
        const { load, save } = await import('./src/storage.js');
        const run = await load('runs', 'ls-2');
        await save('runs', 'ls-2', { ...run, ...sheet, scene: String(id), turn: run.turn + 1,
          heard: [], tableRoll: null, dialogueStep: 0 });
      }, { id, sheet });
      await page.reload();
      await button('Continuar').click();
      await scene(id).waitFor();
    };
    const skipChat = async turns => {
      for (let step = 0; step < turns; step++) await page.locator('.chat-continue').click();
    };

    const activate = new URL(url);
    activate.hash = `acceso=${key}`;
    await page.goto(activate.href);
    await button('Iniciar lectura').waitFor();
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, { timeout: 60000 });
    await page.evaluate(async () => {
      const { save } = await import('./src/storage.js');
      await save('runs', 'ls-1', { scene: '350', turn: 23, phase: 'story', endurance: 20, gold: 4,
        inventory: ['Colgante de la Estrella de Cristal'], heard: [], notes: '' });
    });
    await page.reload();
    await button('Opciones de Fuego sobre el Agua').click();
    await modal.getByRole('button', { name: 'Iniciar lectura', exact: true }).click();
    await button('Preparar personaje').click();
    const disciplines = page.locator('input[name="discipline"]');
    for (let index = 0; index < 5; index++) await disciplines.nth(index).check();
    const gear = page.locator('input[name="gear"]');
    for (let index = 0; index < 2; index++) await gear.nth(index).check();
    const keepStar = page.getByRole('checkbox', { name: /llevar la estrella de cristal/iu });
    assert.equal(await keepStar.isChecked(), false);
    await keepStar.check();
    await button('Comenzar aventura').click();
    await scene(1).waitFor();
    await button('Ficha').click();
    assert.match(await inventory.inputValue(), /Sello de Hammerdal/iu);
    assert.match(await inventory.inputValue(), /Colgante de la Estrella de Cristal/iu);
    await button('Cerrar').click();
    assert.equal(await page.locator('.choice').count(), 0);
    await page.getByText('Cochero', { exact: true }).waitFor();
    await skipChat(2);
    await choice(/atacar/iu).waitFor();
    await button('Guardar sin conexión').click();
    await page.getByText('Libro disponible sin conexión.', { exact: true }).waitFor({ timeout: 240000 });
    await context.setOffline(true);
    const actual = await page.evaluate(async paths => Promise.all(paths.map(async path => {
      const response = await fetch(new URL(path, document.baseURI));
      if (!response.ok) throw new Error(`Recurso sin conexión: ${path} (${response.status})`);
      const digest = await crypto.subtle.digest('SHA-256', await response.arrayBuffer());
      return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    })), assets);
    assert.deepEqual(actual, expected);

    await resume(1, { disciplines: ['Curación'] });
    await skipChat(2);
    await choice(/atacar/iu).click();
    await scene(273).waitFor();
    await page.getByText('Ronan', { exact: true }).waitFor();
    await skipChat(1);
    await page.locator('.choice').click();
    await scene(160).waitFor();
    await skipChat(2);
    await choice(/Curación/iu).waitFor();
    assert.equal(await choice(/Ataque Psíquico|Afinidad Animal|Poder Mental/iu).count(), 0);
    await choice(/Curación/iu).click();
    await scene(16).waitFor();

    await resume(47, { knowsPortBaxPassword: false });
    await skipChat(1);
    await choice(/no lo sabes/iu).waitFor();
    assert.equal(await choice(/responder con el santo/iu).count(), 0);
    await choice(/no lo sabes/iu).click();
    await scene(307).waitFor();
    await choice(/mostrar el sello/iu).waitFor();
    await resume(307, { inventory: ['Hacha'] });
    assert.equal(await choice(/mostrar el sello/iu).count(), 0);
    await resume(15);
    await skipChat(2);
    await page.locator('.choice').click();
    await scene(244).waitFor();
    await choice(/cruzar el puente/iu).click();
    await scene(47).waitFor();
    await skipChat(1);
    await choice(/responder con el santo/iu).click();
    await scene(111).waitFor();

    await resume(55, { gold: 11, inventory: ['Hacha'] });
    await skipChat(1);
    await choice(/puerta delantera/iu).waitFor();
    assert.equal(await button('Comprar el espadón · 12 coronas').count(), 0);
    await resume(55, { gold: 12 });
    await skipChat(1);
    await button('Comprar el espadón · 12 coronas').click();
    await button('Ficha').click();
    assert.equal(await money.inputValue(), '0');
    assert.match(await inventory.inputValue(), /Espadón/iu);
    await button('Cerrar').click();

    await resume(57, { gold: 14 });
    await skipChat(1);
    await page.evaluate(() => { Math.random = () => 0; });
    await button('Tirar por las coronas perdidas').click();
    await choice(/enfrentarte/iu).waitFor();
    await page.reload();
    await button('Continuar').click();
    await scene(57).waitFor();
    assert.equal(await button('Tirar por las coronas perdidas').count(), 0);
    await button('Ficha').click();
    assert.equal(await money.inputValue(), '4');
    await button('Cerrar').click();

    await resume(62, { inventory: [] });
    await skipChat(1);
    await choice(/volver al vestíbulo/iu).waitFor();
    assert.equal(await page.locator('.choice').count(), 1);
    await resume(327, { gold: 3 });
    await skipChat(2);
    await button('Conseguir los documentos de acceso · 3 coronas').click();
    await button('Ficha').click();
    assert.equal(await money.inputValue(), '0');
    assert.match(await inventory.inputValue(), /Documentos de acceso/iu);
    await button('Cerrar').click();
    await resume(62);
    await skipChat(1);
    await choice(/mostrar los documentos/iu).click();
    await scene(126).waitFor();

    await resume(62, { inventory: ['Sello de Hammerdal'] });
    await skipChat(1);
    await choice(/mostrar el sello/iu).click();
    await scene(263).waitFor();
    await page.getByText('Capitán de la guardia del puerto', { exact: true }).waitFor();
    await skipChat(1);
    await page.locator('.choice').click();
    await scene(246).waitFor();
    await choice(/mostrar el salvoconducto rojo/iu).click();
    await scene(202).waitFor();
    await button('Ficha').click();
    assert.match(await inventory.inputValue(), /Salvoconducto Rojo/iu);
    await button('Cerrar').click();
    await resume(246, { inventory: ['Salvoconducto blanco'] });
    await choice(/mostrar el salvoconducto blanco/iu).waitFor();
    assert.equal(await page.locator('.choice').count(), 1);
    await choice(/mostrar el salvoconducto blanco/iu).click();
    await scene(170).waitFor();
    await resume(246, { inventory: [] });
    await choice(/buscar un salvoconducto rojo/iu).click();
    await scene(327).waitFor();

    await resume(266, { gold: 5, inventory: ['Hacha', 'Daga'] });
    assert.equal(await button('Comprar Espadón · 7 coronas').count(), 0);
    await button('Vender Hacha · +2 coronas').click();
    await button('Comprar Espadón · 7 coronas').click();
    await button('Ficha').click();
    assert.equal(await inventory.inputValue(), 'Daga, Espadón');
    assert.equal(await money.inputValue(), '0');
    await button('Cerrar').click();

    await resume(283, { gold: 5, inventory: ['Hacha', 'Daga'], backpackLost: false });
    assert.equal(await button('Comprar una espada · 4 coronas').count(), 0);
    assert.equal(await button('Comprar una mochila · 1 corona').count(), 0);
    await button('Comprar una comida · 2 coronas').click();
    await button('Comprar una comida · 2 coronas').click();
    await button('Comprar una comida · 2 coronas').waitFor({ state: 'hidden' });
    await button('Ficha').click();
    assert.equal(await inventory.inputValue(), 'Hacha, Daga, 2 Comidas');
    assert.equal(await money.inputValue(), '1');
    await button('Cerrar').click();
    await choice(/salir de la factoría/iu).click();
    await scene(245).waitFor();

    await resume(308, { gold: 3 });
    const playDice = button('Tirar dos dados · 3 coronas');
    const resultPanel = page.getByRole('group', { name: 'Portholes' });
    const fixedRolls = async rolls => page.evaluate(sequence => { Math.random = () => sequence.shift(); }, rolls);
    await fixedRolls([.19, .19, .49, .29, .01, .01]);
    await playDice.click();
    await resultPanel.getByText('Ganas 6 coronas.').waitFor();
    await scene(308).locator('img[src$="/308-won.jpg"]').evaluate(img => img.decode());
    await page.reload();
    await button('Continuar').click();
    await resultPanel.getByText('Ganas 6 coronas.').waitFor();
    await fixedRolls([.49, .49, .29, .49, .19, .79]);
    await playDice.click();
    await resultPanel.getByText('Empate. Recuperas la apuesta.').waitFor();
    await scene(308).locator('img[src$="/308-tie.jpg"]').evaluate(img => img.decode());
    for (let index = 0; index < 3; index++) {
      await fixedRolls([.01, .01, .29, .49, .99, .99]);
      await playDice.click();
      await resultPanel.getByText(`Llevas ${6 - index * 3} coronas.`).waitFor();
    }
    await scene(308).locator('img[src$="/308-lost.jpg"]').evaluate(img => img.decode());
    assert.equal(await playDice.count(), 0);
    await choice(/dejar de jugar/iu).click();
    await scene(197).waitFor();

    await resume(300, { gold: 5 });
    await page.getByText('Capitán Kelman', { exact: true }).waitFor();
    assert.equal(await button('Tirar y continuar').count(), 0);
    await skipChat(2);
    await fixedRolls([.39]);
    await button('Tirar y continuar').click();
    await scene(316).waitFor();
    await page.getByText('Vigía', { exact: true }).waitFor();

    for (const [disciplines, roll, destination] of [[['Sexto sentido'], null, 96], [[], .49, 46], [[], .50, 112]]) {
      await resume(122, { disciplines });
      if (roll == null) {
        assert.equal(await button('Intentar recordar la historia').count(), 0);
        await button('Usar Sexto sentido').click();
      } else {
        assert.equal(await button('Usar Sexto sentido').count(), 0);
        await page.evaluate(value => { Math.random = () => value; }, roll);
        await button('Intentar recordar la historia').click();
      }
      await scene(destination).waitFor();
    }

    await resume(233, { gold: 1 });
    await skipChat(1);
    assert.equal(await choice(/viajar dentro/iu).count(), 0);
    await choice(/viajar en el techo/iu).click();
    await scene(148).waitFor();
    await button('Ficha').click();
    assert.equal(await money.inputValue(), '0');
    await button('Cerrar').click();

    for (const [sample, target, text] of [[.59, 41, 'Los pescadores te ven'], [.77, 180, 'El pesquero se aleja hacia mar abierto']]) {
      await resume(278);
      await page.evaluate(value => { Math.random = () => value; }, sample);
      await button('Hacer señales con la capa').click();
      await scene(target).waitFor();
      await page.getByText(text, { exact: true }).waitFor();
    }

    await resume(268, { endurance: 40, combatSkill: 16, disciplines: [], inventory: [] });
    await skipChat(2);
    const lateral = choice(/puerta lateral/iu);
    const roundButton = button('Tirar para el próximo asalto');
    assert.equal(await lateral.count(), 0);
    await page.evaluate(() => { Math.random = () => .11; });
    for (const round of [1, 2, 3]) {
      await roundButton.click();
      await page.getByRole('status').filter({ hasText: new RegExp(`Asalto ${round} ·`, 'u') }).waitFor();
      assert.equal(await lateral.count(), Number(round >= 2));
    }
    await lateral.click();
    await scene(125).waitFor();

    await resume(45);
    await page.evaluate(() => { Math.random = () => .79; });
    await button('Tirar y continuar').click();
    await scene(311).waitFor();
    await page.locator('.scene-art img[src$="/311.jpg"]').waitFor();
    await resume(45);
    await page.evaluate(() => { Math.random = () => .8; });
    await button('Tirar y continuar').click();
    await scene(159).waitFor();
    await page.locator('.scene-art img[src$="/159.jpg"]').waitFor();
    await button('Reiniciar partida').waitFor();

    await resume(201, { inventory: [], endurance: 20 });
    await page.evaluate(() => { Math.random = () => .49; });
    await button('Tirar y continuar').click();
    await scene(285).waitFor();
    await page.locator('.scene-art img[src$="/285.jpg"]').waitFor();

    await resume(201, { inventory: ['Colgante de la Estrella de Cristal'], endurance: 20 });
    await page.evaluate(() => { Math.random = () => .5; });
    await button('Tirar y continuar').click();
    await scene(70).waitFor();
    await choice(/usar la estrella/iu).click();
    await scene(219).waitFor();
    await button('Ficha').click();
    assert.equal(await stamina.inputValue(), '17');
    await button('Cerrar').click();

    await resume(70, { inventory: [] });
    assert.equal(await choice(/usar la estrella/iu).count(), 0);
    await page.locator('.choice').click();
    await scene(44).waitFor();
    await button('Reiniciar partida').waitFor();

    await resume(210, { endurance: 20 });
    await page.evaluate(() => { Math.random = () => .5; });
    await button('Tirar y continuar').click();
    await scene(330).waitFor();
    await button('Ficha').click();
    assert.equal(await stamina.inputValue(), '15');
    await button('Cerrar').click();

    await resume(218, { endurance: 20 });
    await choice(/agarrando una cuerda/iu).click();
    await scene(105).waitFor();
    await page.evaluate(() => { Math.random = () => .49; });
    await button('Tirar y continuar').click();
    await scene(286).waitFor();
    await page.locator('.scene-art img[src$="/286.jpg"]').waitFor();

    await resume(105);
    await page.evaluate(() => { Math.random = () => .5; });
    await button('Tirar y continuar').click();
    await scene(120).waitFor();
    await page.locator('.scene-art img[src$="/120.jpg"]').waitFor();
    await page.getByText('Lord Axim', { exact: true }).waitFor();

    await resume(117, { gold: 1 });
    await skipChat(1);
    await choice(/viajar en el techo/iu).waitFor();
    assert.equal(await choice(/viajar dentro/iu).count(), 0);
    await choice(/viajar en el techo/iu).click();
    await scene(148).waitFor();
    await button('Ficha').click();
    assert.equal(await money.inputValue(), '0');
    await button('Cerrar').click();

    await resume(116, { gold: 4 });
    await page.evaluate(() => { Math.random = () => .4; });
    await button('Tirar por las coronas ganadas').click();
    await choice(/subir a la habitaci[oó]n/iu).waitFor();
    await page.reload();
    await button('Continuar').click();
    await scene(116).waitFor();
    assert.equal(await button('Tirar por las coronas ganadas').count(), 0);
    await button('Ficha').click();
    assert.equal(await money.inputValue(), '13');
    await button('Cerrar').click();

    await resume(106, { endurance: 21, combatSkill: 50, disciplines: ['Defensa Psíquica'], inventory: [] });
    await page.evaluate(() => { Math.random = () => .99; });
    for (let round = 1; round <= 3; round++) {
      if (await page.getByText('Has vencido.', { exact: true }).isVisible()) break;
      await button('Tirar para el próximo asalto').click();
      await page.getByRole('status').filter({ hasText: new RegExp(`Asalto ${round} ·`, 'u') }).waitFor();
    }
    await page.getByText('Has vencido.', { exact: true }).waitFor();
    await page.locator('.choice').click();
    await scene(320).waitFor();
    await button('Ficha').click();
    assert.match(await inventory.inputValue(), /Lanza Mágica/iu);
    await button('Cerrar').click();

    await resume(163, { endurance: 12, initialEndurance: 24, combatLoss: 8, disciplines: [] });
    await skipChat(2);
    await page.locator('.choice').click();
    await scene(240).waitFor();
    await button('Ficha').click();
    assert.equal(await stamina.inputValue(), '16');
    await button('Cerrar').click();

    await resume(195, { gold: 0 });
    await skipChat(1);
    await choice(/explicar que no tienes oro/iu).waitFor();
    assert.equal(await choice(/pagar 1 corona de peaje/iu).count(), 0);
    await resume(195, { gold: 1 });
    await skipChat(1);
    await choice(/pagar 1 corona de peaje/iu).click();
    await scene(249).waitFor();
    await button('Ficha').click();
    assert.equal(await money.inputValue(), '0');
    await button('Cerrar').click();
    await resume(299, { inventory: ['Hacha', 'Lanza Mágica'] });
    await skipChat(1);
    await choice(/entregar la lanza m[aá]gica/iu).click();
    await scene(118).waitFor();
    await button('Ficha').click();
    assert.equal(await inventory.inputValue(), 'Hacha');
    await button('Cerrar').click();
    await resume(124, { gold: 47, inventory: ['Espada', 'Estaca'] });
    await button('Recoger 3 coronas').click();
    await button('Ficha').click();
    assert.equal(await money.inputValue(), '50');
    await button('Cerrar').click();
    assert.equal(await button('Recoger la espada corta').count(), 0);
    assert.equal(await button('Recoger la daga').count(), 0);

    await resume(128, { endurance: 20, combatSkill: 50, inventory: ['Sommerswerd'] });
    await page.evaluate(() => { Math.random = () => .99; });
    await button('Tirar para el próximo asalto').click();
    await page.getByText('Has vencido.', { exact: true }).waitFor();
    await page.locator('.choice').click();
    await scene(237).waitFor();
    await page.getByText('Helghast · Resistencia 30', { exact: true }).waitFor();
    for (let round = 1; round <= 4; round++) {
      if (await page.getByText('Has vencido.', { exact: true }).isVisible()) break;
      await button('Tirar para el próximo asalto').click();
      await page.getByRole('status').filter({ hasText: new RegExp(`Asalto ${round} ·`, 'u') }).waitFor();
    }
    await page.getByText('Has vencido.', { exact: true }).waitFor();
    await page.locator('.choice').click();
    await scene(309).waitFor();

    for (const [sample, target, feedback] of [[.11, 78, /esquivas el m[aá]stil/iu], [.55, 141, /una viga te golpea/iu], [0, 247, /cae sobre ti/iu]]) {
      await resume(197, { endurance: 20, inventory: ['Cota de Malla', 'Espada corta', 'Sello de Hammerdal'] });
      await page.evaluate(value => { Math.random = () => value; }, sample);
      await button('Apartarte del mástil').click();
      await scene(target).waitFor();
      await page.locator('.route-result').filter({ hasText: feedback }).waitFor();
      if (target !== 141) continue;
      await button('Ficha').click();
      assert.equal(await stamina.inputValue(), '18');
      assert.doesNotMatch(await inventory.inputValue(), /cota de malla/iu);
      await button('Cerrar').click();
      await choice(/remar hacia la costa/iu).click();
      await scene(337).waitFor();
      await button('Ficha').click();
      assert.equal(await inventory.inputValue(), 'Sello de Hammerdal');
      await button('Cerrar').click();
    }

    await resume(151, { gold: 47, inventory: [], backpackLost: true });
    await page.evaluate(() => { Math.random = () => .2; });
    await button('Engañar al guardia').click();
    await scene(262).waitFor();
    await button('Recoger 3 coronas').click();
    assert.equal(await button('Guardar la ración').count(), 0);
    assert.equal(await button('Guardar el frasco naranja').count(), 0);
    await button('Ficha').click();
    assert.equal(await money.inputValue(), '50');
    await button('Cerrar').click();

    await resume(144, { backpackLost: false });
    await page.getByText('Gashgiss', { exact: true }).waitFor();
    await skipChat(4);
    assert.equal(await page.locator('.chat-message').count(), 4);
    await page.locator('.choice').click();
    await scene(349).waitFor();

    await resume(157, { inventory: [], combatSkill: 20 });
    await page.getByText('Combate sin arma · −4 de destreza en combate', { exact: true }).waitFor();
    await resume(157, { inventory: ['Daga'] });
    await button('Tirar para el próximo asalto').waitFor();
    assert.equal(await page.getByText(/Combate sin arma/u).count(), 0);

    await resume(181, { gold: 4, inventory: [], backpackLost: true });
    await button('Comprar la mochila · 1 corona').waitFor();
    assert.equal(await button('Comprar la manta de piel · 3 coronas').count(), 0);
    await button('Comprar la mochila · 1 corona').click();
    await button('Comprar la manta de piel · 3 coronas').click();
    await button('Ficha').click();
    assert.equal(await money.inputValue(), '0');
    assert.equal(await inventory.inputValue(), 'Manta de piel');
    await button('Cerrar').click();

    await resume(289, { gold: 19, inventory: ['Sello de Hammerdal'] });
    await skipChat(1);
    await choice(/Vender el Sello de Hammerdal/iu).click();
    await scene(165).waitFor();
    await button('Ficha').click();
    assert.equal(await money.inputValue(), '50');
    assert.equal(await inventory.inputValue(), '');
    await button('Cerrar').click();
    await resume(289, { inventory: [] });
    await choice(/Salir de la tienda/iu).waitFor();
    assert.equal(await choice(/Vender el Sello/iu).count(), 0);

    await resume(302, { gold: 0, endurance: 18, initialEndurance: 20, inventory: [], backpackLost: false });
    await button('Guardar la poción curativa').click();
    await button('Ficha').click();
    await button('Beber la poción curativa · +2 resistencia').click();
    await modal.waitFor({ state: 'hidden' });
    await button('Ficha').click();
    assert.equal(await stamina.inputValue(), '20');
    assert.equal(await inventory.inputValue(), '');
    await button('Cerrar').click();

    await resume(315, { disciplines: [] });
    assert.equal(await choice(/Poder mental/iu).count(), 0);
    await choice(/Abrir la cerradura/iu).click();
    await scene(190).waitFor();
    await button('Reiniciar partida').waitFor();
    await resume(315, { disciplines: ['Poder mental sobre la materia'] });
    await choice(/Poder mental sobre la materia/iu).click();
    await scene(287).waitFor();

    await resume(183);
    await page.evaluate(() => { Math.random = () => .99; });
    await button('Amortiguar la caída').click();
    await scene(159).waitFor();
    await page.locator('.route-result').filter({ hasText: 'La caída te deja sin fuerzas' }).waitFor();

    await resume(9, { inventory: ['Sello de Hammerdal'], disciplines: [] });
    await page.locator('.choice').click();
    await scene(196).waitFor();
    await page.getByText('Rey Alin IV', { exact: true }).first().waitFor();
    await skipChat(2);
    await page.locator('.choice').click();
    await scene(123).waitFor();
    await button('Ficha').click();
    assert.equal(await inventory.inputValue(), 'Sommerswerd');
    await button('Cerrar').click();

    await resume(238, { gold: 0, wheel: null, inventory: ['Daga'] });
    await page.getByRole('spinbutton', { name: 'Tu número', exact: true }).fill('9');
    await page.evaluate(() => { Math.random = () => .01; });
    await button('Jugar la ficha de plata').click();
    await page.getByText('Elegiste 9. La bola cae en el 0. Ganas 5 coronas.', { exact: true }).waitFor();
    await page.reload();
    await button('Continuar').click();
    await scene(238).waitFor();
    assert.equal(await button('Jugar la ficha de plata').count(), 0);
    await page.getByText('Elegiste 9. La bola cae en el 0. Ganas 5 coronas.', { exact: true }).waitFor();
    await page.evaluate(() => { Math.random = () => .55; });
    await page.getByRole('spinbutton', { name: 'Tu número', exact: true }).fill('0');
    await page.getByRole('spinbutton', { name: 'Coronas para apostar', exact: true }).fill('5');
    await button('Apostar coronas').click();
    await page.getByText('Elegiste 0. La bola cae en el 5. Pierdes 5 coronas.', { exact: true }).waitFor();
    await choice(/Salir sin una corona/iu).click();
    await scene(169).waitFor();
    await button('Ficha').click();
    assert.equal(await money.inputValue(), '0');
    assert.equal(await inventory.inputValue(), 'Daga');
    await button('Cerrar').click();

    await resume(276, { disciplines: [], endurance: 1, combatSkill: 0, combatLoss: 6, gold: 1 });
    await skipChat(1);
    await page.evaluate(() => { Math.random = () => .11; });
    await button('Resolver una ronda del pulso').click();
    await scene(192).waitFor();
    await button('Ficha').click();
    assert.equal(await stamina.inputValue(), '1');
    await button('Cerrar').click();
    await resume(276, { disciplines: ['Ataque psíquico'], endurance: 17, gold: 2 });
    await skipChat(1);
    await choice(/Usar Ataque psíquico/iu).click();
    await scene(14).waitFor();
    await page.locator('.choice').click();
    await scene(305).waitFor();
    await button('Ficha').click();
    assert.equal(await stamina.inputValue(), '17');
    assert.equal(await money.inputValue(), '7');
    await button('Cerrar').click();
    await resume(276, { disciplines: [], endurance: 17, combatSkill: 50, inventory: ['Sommerswerd'] });
    await skipChat(1);
    await page.evaluate(() => { Math.random = () => 0; });
    for (let round = 1; round <= 4; round++) {
      if (await choice(/Recoger el premio/iu).isVisible()) break;
      await button('Resolver una ronda del pulso').click();
      await page.getByRole('status').filter({ hasText: new RegExp(`Ronda ${round} ·`, 'u') }).waitFor();
    }
    await choice(/Recoger el premio/iu).click();
    await scene(305).waitFor();
    await button('Ficha').click();
    assert.equal(await stamina.inputValue(), '17');
    assert.equal(await money.inputValue(), '7');
    await button('Cerrar').click();

    await resume(101);
    assert.equal(await page.locator('.choice').count(), 0);
    await skipChat(2);
    await page.locator('.choice').click();
    await scene(222).waitFor();
    await page.getByText('Capitán Kelman', { exact: true }).waitFor();
    assert.equal(await page.locator('.choice').count(), 0);
    await skipChat(2);
    await choice(/seguirle/iu).waitFor();
    await choice(/registrar r[aá]pidamente/iu).waitFor();

    await resume(91, { inventory: [], backpackLost: false });
    await button('Recoger la manta').click();
    await button('Recoger los 10 metros de cuerda').click();
    await button('Recoger 2 comidas').waitFor({ state: 'hidden' });
    await button('Ficha').click();
    assert.match(await inventory.inputValue(), /Manta/iu);
    assert.match(await inventory.inputValue(), /10 metros de Cuerda/iu);
    await button('Cerrar').click();

    await resume(93, { gold: 10 });
    await page.getByLabel('Coronas para donar', { exact: true }).fill('3');
    await button('Continuar').click();
    await scene(137).waitFor();
    await button('Ficha').click();
    assert.equal(await money.inputValue(), '7');
    await button('Cerrar').click();

    await resume(90, { endurance: 20, combatSkill: 50, inventory: ['Sommerswerd'] });
    await page.evaluate(() => { Math.random = () => .99; });
    for (let round = 1; round <= 5; round++) {
      await button('Tirar para el próximo asalto').click();
      await page.getByRole('status').filter({ hasText: new RegExp(`Asalto ${round} ·`, 'u') }).waitFor();
    }
    await page.reload();
    await button('Continuar').click();
    await scene(90).waitFor();
    await page.getByText('Has vencido.', { exact: true }).waitFor();
    await page.locator('.choice').click();
    await scene(274).waitFor();

    await resume(75, { gold: 10, inventory: [] });
    await skipChat(2);
    await choice(/comprar el salvoconducto blanco/iu).click();
    await scene(142).waitFor();
    await button('Ficha').click();
    assert.equal(await money.inputValue(), '0');
    assert.match(await inventory.inputValue(), /Salvoconducto Blanco/iu);
    await button('Cerrar').click();

    await resume(39, { gold: 2, inventory: ['Billete para Port Bax'], disciplines: ['Caza'] });
    await page.locator('.choice').click();
    await scene(346).waitFor();
    assert.equal(await button('Cazar para comer').count(), 0);
    await button('Comprar una comida · 1 corona').click();
    await choice(/pagar 1 corona/iu).click();
    await scene(280).waitFor();
    await button('Ficha').click();
    assert.equal(await money.inputValue(), '0');
    await button('Cerrar').click();

    await resume(21, { gold: 5, inventory: ['Hacha'] });
    await page.evaluate(() => { Math.random = () => 0; });
    await button('Tirar por las coronas de la mesa').click();
    await button('Subir a la habitación').waitFor();
    await button('Ficha').click();
    assert.equal(await money.inputValue(), '34');
    await button('Cerrar').click();
    await page.reload();
    await button('Continuar').click();
    await button('Recoger la daga').click();
    await button('Subir a la habitación').click();
    await scene(314).waitFor();
    await button('Ficha').click();
    assert.equal(await money.inputValue(), '34');
    assert.match(await inventory.inputValue(), /Daga/iu);
    await button('Cerrar').click();

    await resume(32, { disciplines: [], inventory: ['2 Comidas'], endurance: 20 });
    await button('Comer una ración').click();
    await button('Ficha').click();
    assert.match(await inventory.inputValue(), /^Comida$/iu);
    assert.equal(await stamina.inputValue(), '20');
    await button('Cerrar').click();

    await resume(30, { combatSkill: 33, inventory: ['Sommerswerd'], endurance: 20 });
    await page.evaluate(() => { Math.random = () => .99; });
    await button('Tirar para el próximo asalto').click();
    await page.getByText('Has vencido.', { exact: true }).waitFor();
    await page.locator('.choice').click();
    await scene(258).waitFor();

    await resume(123, { endurance: 13, initialEndurance: 24, disciplines: [] });
    await skipChat(1);
    await page.locator('.choice').click();
    await scene(40).waitFor();
    await button('Ficha').click();
    assert.equal(await stamina.inputValue(), '24');
    await button('Cerrar').click();
    await page.locator('.choice').click();
    await scene(242).waitFor();
    await button('Ficha').click();
    assert.match(await inventory.inputValue(), /Poción de Laumspur/iu);
    await button('Cerrar').click();

    await resume(345, { endurance: 20, combatSkill: 50, inventory: ['Sommerswerd', 'Poción de Laumspur'] });
    await page.evaluate(() => { Math.random = () => .99; });
    await button('Tirar para el próximo asalto').click();
    const anotherRound = button('Tirar para el próximo asalto');
    const potion = button('Tomar la poción de Laumspur');
    await page.getByRole('status').filter({ hasText: /Asalto 1/iu }).waitFor();
    if (await anotherRound.isVisible()) await anotherRound.click();
    await potion.click();
    await button('Ficha').click();
    assert.equal(await stamina.inputValue(), '24');
    assert.doesNotMatch(await inventory.inputValue(), /Poción de Laumspur/iu);
    await button('Cerrar').click();

    await resume(342, { gold: 0 });
    await skipChat(1);
    await choice(/informarte/iu).waitFor();
    assert.equal(await choice(/coronas?/iu).count(), 0);
    assert.equal(await page.locator('.choice').count(), 1);
    await resume(342, { gold: 1 });
    await skipChat(1);
    await choice(/cerveza.*1 corona/iu).click();
    await scene(72).waitFor();
    await button('Ficha').click();
    assert.equal(await money.inputValue(), '0');
    await button('Cerrar').click();

    await resume(87);
    await button('Reiniciar partida').waitFor();
    await resume(350);
    await skipChat(1);
    await button('Abrir Las Cavernas de Kalte').waitFor();

    await resume(136, { gold: 23 });
    await skipChat(1);
    await choice(/comprar un billete/i).click();
    await scene(10).waitFor();
    await button('Ficha').click();
    assert.equal(await money.inputValue(), '3');
    assert.match(await inventory.inputValue(), /Billete para Port Bax/iu);
    await button('Cerrar').click();

    await resume(12, { gold: 30, disciplines: [] });
    await page.evaluate(() => { Math.random = () => .29; });
    assert.equal(await button('Tirar con Sexto sentido').count(), 0);
    await button('Tirar y continuar').click();
    await scene(58).waitFor();
    await button('Ficha').click();
    assert.equal(await money.inputValue(), '20');
    await button('Cerrar').click();
    await resume(12, { gold: 30, disciplines: ['Sexto sentido'] });
    await page.evaluate(() => { Math.random = () => .5; });
    await button('Tirar con Sexto sentido').click();
    await scene(329).waitFor();
    await button('Ficha').click();
    assert.equal(await money.inputValue(), '40');
    await button('Cerrar').click();

    await resume(15, { inventory: ['Hacha'] });
    await skipChat(2);
    await button('Tomar la maza').click();
    await button('Tomar la maza').waitFor({ state: 'hidden' });
    assert.equal(await button('Tomar el espadón').count(), 0);
    await resume(258, { endurance: 24, combatSkill: 32, inventory: ['Sommerswerd'] });
    await choice(/encaramarte/iu).click();
    await scene(17).waitFor();
    await button('Ficha').click();
    assert.equal(await stamina.inputValue(), '19');
    await button('Cerrar').click();
    await page.evaluate(() => { Math.random = () => .99; });
    await button('Tirar para el próximo asalto').click();
    await page.getByText('Has vencido.', { exact: true }).waitFor();
    await page.locator('.choice').click();
    await scene(166).waitFor();
    assert.deepEqual(errors, []);
    console.log(`${engine.name()}: Fuego sobre el Agua verificado con escenas, voces, equipo, azar y combate sin conexión.`);
  } finally {
    await browser.close();
  }
}));
