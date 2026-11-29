import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { chromium, devices, webkit } from 'playwright-core';
import { sceneProduction, sceneProductionVariants } from '../src/scene-production.js';

const site = new URL(process.argv[2] ?? 'http://127.0.0.1:4198/');
const local = ['127.0.0.1', 'localhost'].includes(site.hostname);
const key = local ? 'x'.repeat(43) : (await readFile('.private/kai-access-key.txt', 'utf8')).trim();
const archive = local ? await readFile('.private/books/03lcdk.zip') : null;
const scenes = Array.from({ length: 350 }, (_, index) => sceneProduction('ls-3', String(index + 1))).filter(Boolean);
const variants = Array.from({ length: 350 }, (_, index) => String(index + 1))
  .flatMap(id => sceneProductionVariants('ls-3', id).map(outcome => sceneProduction('ls-3', id, outcome)));
const assets = [...new Set([...scenes, ...variants].flatMap(scene => [scene.image, scene.ambient, scene.music, scene.effect,
  ...scene.dialogue.flatMap(line => [line.portrait, line.voice])]).filter(Boolean))];
const expected = await Promise.all(assets.map(async asset =>
  createHash('sha256').update(await readFile(`dist/${asset}`)).digest('hex')));
const profiles = [[chromium, devices['Pixel 7'], { channel:
  process.env.KAI_BROWSER_CHANNEL ?? (process.platform === 'win32' ? 'msedge' : 'chromium') }]];
if (process.argv.includes('--webkit')) profiles.splice(0, 1, [webkit, devices['iPhone 15'], {}]);
else if (!local && !process.argv.includes('--chromium')) profiles.push([webkit, devices['iPhone 15'], {}]);

await Promise.all(profiles.map(async ([engine, device, options]) => {
  const browser = await engine.launch(options);
  const context = await browser.newContext(device);
  try {
    if (local) {
      // Use the real local ZIP without relying on browser-specific CORS interception.
      await context.addInitScript(({ encoded, key }) => {
        const fetchFromBrowser = window.fetch.bind(window);
        window.fetch = (resource, options) => {
          if (resource instanceof URL && resource.hostname.endsWith('.on.aws')) {
            if (options?.headers?.['x-kai-key'] !== key) return Promise.resolve(new Response(null, { status: 401 }));
            const body = resource.pathname.endsWith('/ls-3') ? Uint8Array.from(atob(encoded), char => char.charCodeAt(0)) : 'OK';
            return Promise.resolve(new Response(body));
          }
          return fetchFromBrowser(resource, options);
        };
      }, { encoded: archive.toString('base64'), key });
    }
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(35000);
    const button = name => page.getByRole('button', { name, exact: true });
    const scene = id => page.locator(`[data-scene="${id}"]`);
    const art = id => scene(id).locator(`img[src$="/ls-3/${id}.jpg"]`).evaluate(image => image.decode());
    const choice = text => page.locator('.choice').filter({ hasText: text });
    const resume = async (id, patch) => {
      await page.evaluate(async ({ id, patch }) => {
        const { load, save } = await import('./src/storage.js');
        const run = await load('runs', 'ls-3');
        await save('runs', 'ls-3', { ...run, ...patch, scene: String(id), turn: run.turn + 1, dialogueStep: 0, tableRoll: null });
      }, { id, patch });
      await page.reload();
      await button('Continuar').click();
      await scene(id).waitFor();
    };

    const activate = new URL(site);
    activate.hash = `acceso=${key}`;
    await page.goto(activate.href);
    await page.getByText('Biblioteca personal activada.', { exact: true }).waitFor();
    await page.evaluate(async () => {
      const { save } = await import('./src/storage.js');
      await Promise.all([
        save('runs', 'ls-1', { scene: '350', phase: 'story', turn: 30, endurance: 20, inventory: [], visitedCemetery: true, gold: 0, disciplines: [] }),
        save('runs', 'ls-2', { scene: '350', phase: 'story', turn: 35, endurance: 17, inventory: ['Sommerswerd'], gold: 0, disciplines: [], visitedRagadorn: true })
      ]);
    });
    await page.reload();
    await button('Opciones de Las Cavernas de Kalte').click();
    await page.getByRole('dialog').getByRole('button', { name: 'Iniciar lectura', exact: true }).click();
    await page.getByRole('heading', { name: 'Introducción', exact: true }).waitFor({ timeout: 90000 })
      .catch(async error => {
        const status = await page.locator('#status').textContent();
        throw new Error(`${engine.name()} · Las Cavernas de Kalte · ${status || error.message}`, { cause: error });
      });
    await button('Preparar personaje').click();
    for (const name of ['Camuflaje', 'Caza', 'Sexto sentido', 'Rastreo', 'Afinidad animal']) {
      await page.getByRole('checkbox', { name: new RegExp(`^${name}$`, 'iu') }).check();
    }
    const gear = page.locator('input[name="gear"]');
    const options = await gear.evaluateAll(items => items.map(item => item.parentElement.textContent));
    const weapon = options.findIndex(label => label.includes(' · arma'));
    const supply = options.findIndex(label => !label.includes(' · arma'));
    assert.ok(weapon >= 0 && supply >= 0, options.join(', '));
    await gear.nth(weapon).check();
    await gear.nth(supply).check();
    await page.getByRole('checkbox', { name: /llevar la espada del sol/iu }).check();
    await button('Comenzar aventura').click();
    await art(1);
    await button('Ficha').click();
    assert.match(await page.getByLabel('Inventario (separado por comas)').inputValue(), /Sommerswerd/iu);
    await button('Cerrar').click();
    await button('Guardar sin conexión').click();
    await page.getByText('Libro disponible sin conexión.', { exact: true }).waitFor({ timeout: 120000 });
    await context.setOffline(true);
    await page.reload();
    await button('Continuar').click();
    const hashes = await page.evaluate(async manifest => Promise.all(manifest.map(async path => {
      const response = await fetch(path);
      const checksum = await crypto.subtle.digest('SHA-256', await response.arrayBuffer());
      return [...new Uint8Array(checksum)].map(byte => byte.toString(16).padStart(2, '0')).join('');
    })), assets);
    assert.deepEqual(hashes, expected);

    await choice(/glaciar de viad/iu).click();
    await art(160);
    await page.getByText('Irian', { exact: true }).waitFor();
    await page.locator('.chat-continue').click();
    await choice(/usar caza/iu).waitFor();
    await choice(/afinidad animal/iu).waitFor();
    await resume(1, { disciplines: ['Caza'] });
    await choice(/llanura de hrod/iu).click();
    await art(273);
    await page.locator('.chat-continue').click();
    await page.locator('.choice').first().waitFor();
    assert.equal(await page.locator('.choice').count(), 1);
    await page.locator('.choice').click();
    await scene(112).waitFor();

    await resume(29, { disciplines: ['Poder mental sobre la materia'], inventory: ['Sommerswerd'] });
    await choice(/cortar las cuerdas con la espada del sol/iu).click();
    await art(43);
    await resume(29, { disciplines: ['Poder mental sobre la materia'], inventory: [] });
    await choice(/aflojar las cuerdas/iu).click();
    await art(121);
    for (const [sample, target] of [[.0, 312], [.49, 226], [.5, 266]]) {
      await resume(29, { disciplines: [], inventory: [], endurance: 20 });
      await page.evaluate(value => { Math.random = () => value; }, sample);
      assert.equal(await page.locator('.choice').count(), 0);
      await button('Intentar soltarte antes de que caiga el trineo').click();
      await art(target);
      assert.doesNotMatch(await scene(target).innerText(), /\b(?:página|sección)\s+\d+/iu);
    }

    await resume(119, { inventory: ['3 Comidas', 'Cuerda', 'Manta de Piel', 'Espada', 'Mapa de Kalte'], collectedFinds: [] });
    await art(119);
    await page.getByText('Dyce', { exact: true }).waitFor();
    await page.locator('.chat-continue').click();
    await button('Guardar una comida').waitFor();
    assert.equal(await button('Guardar 2 comidas').count(), 0);
    await button('Guardar una comida').click();
    await button('Guardar una comida').waitFor({ state: 'hidden' });
    await button('Ficha').click();
    assert.match(await page.getByLabel('Inventario (separado por comas)').inputValue(), /4 Comidas/iu);
    await button('Cerrar').click();

    await resume(44, { inventory: ['Poción Verde de Arbusto de la Horca'] });
    await art(44);
    await page.getByText('Loi-Kymar', { exact: true }).first().waitFor();
    assert.doesNotMatch(await page.locator('.chat-message').first().innerText(), /SíguemeKymar/iu);
    for (let index = 0; index < 2; index++) await page.locator('.chat-continue').click();
    await choice(/poción verde/iu).click();
    await scene(157).waitFor();

    await resume(50, { inventory: [] });
    await choice(/proseguir por el corredor/iu).click();
    await scene(189).waitFor();
    await resume(50, { inventory: ['Poción Roja de Laumspur', 'Piedra Centelleante'] });
    await choice(/averiguar qué le ocurre a la piedra/iu).click();
    await scene(139).waitFor();
    await choice(/aplicar la poción roja/iu).click();
    await scene(116).waitFor();
    await button('Ficha').click();
    assert.equal(await page.getByLabel('Inventario (separado por comas)').inputValue(), '');
    await button('Cerrar').click();

    await resume(54, { disciplines: [], visitedCemetery: false });
    await page.evaluate(() => { Math.random = () => .3; });
    await button('Intentar abrir el frasco').click();
    await art(250);
    assert.equal(await page.locator('.choice').count(), 1);
    await choice(/examinar otro frasco/iu).click();
    await scene(10).waitFor();
    await resume(54, { disciplines: ['Poder mental sobre la materia'], visitedCemetery: true });
    await page.evaluate(() => { Math.random = () => .3; });
    await button('Abrir el frasco con disciplina · +3').click();
    await art(268);
    await choice(/recordar el olor del cementerio/iu).click();
    await scene(177).waitFor();

    for (const [baknarOil, target] of [[false, 339], [true, 209]]) {
      await resume(70, { baknarOil, endurance: 20 });
      await art(70);
      await page.getByText('Fenor', { exact: true }).first().waitFor();
      for (let line = 0; line < 2; line++) await page.locator('.chat-continue').click();
      await page.locator('.choice').first().click();
      await art(target);
      if (baknarOil) {
        await button('Ficha').click();
        assert.equal(await page.getByLabel('Resistencia', { exact: true }).inputValue(), '18');
        await button('Cerrar').click();
      } else await button('Reiniciar partida').waitFor();
    }

    await resume(86, { weaponMastery: null, disciplines: [], inventory: ['Espada de hueso'], endurance: 20 });
    assert.equal(await button('Forzar con el arma que dominas · +3').count(), 0);
    await resume(86, { weaponMastery: 'Espada', disciplines: ['Dominio en el manejo de armas'] });
    await page.evaluate(() => { Math.random = () => .5; });
    await button('Forzar con el arma que dominas · +3').click();
    await art(194);

    for (const [sample, fatal] of [[.6, false], [.7, true]]) {
      await resume(94, { endurance: 20 });
      await page.evaluate(sample => { Math.random = () => sample; }, sample);
      await button('Luchar por llegar a la orilla').click();
      if (fatal) {
        await scene(94).locator('img[src$="/94-fatal.jpg"]').evaluate(image => image.decode());
        await button('Reiniciar partida').waitFor();
      } else {
        await art(176);
        await button('Ficha').click();
        assert.equal(await page.getByLabel('Resistencia', { exact: true }).inputValue(), '17');
        await button('Cerrar').click();
      }
    }

    for (const [sample, outcome] of [[.8, 'protected'], [.95, 'fatal']]) {
      await resume(88, { inventory: [], disciplines: [], combatSkill: 10, endurance: 20 });
      await page.evaluate(sample => {
        const values = [.15, sample];
        Math.random = () => values.shift() ?? 0;
      }, sample);
      await button('Tirar para el próximo asalto').click();
      await scene(88).locator(`img[src$="/88-${outcome}.jpg"]`).evaluate(image => image.decode());
      if (outcome === 'fatal') await button('Reiniciar partida').waitFor();
      else await page.getByText(/La chaqueta detiene los colmillos/iu).waitFor();
    }

    for (const [oil, target] of [[false, 284], [true, 202]]) {
      await resume(107, { baknarOil: oil, endurance: 20 });
      assert.equal(await choice(oil ? /volver al otro túnel/iu : /piel untada/iu).count(), 0);
      await choice(oil ? /piel untada/iu : /volver al otro túnel/iu).click();
      await art(target);
    }

    for (const [gold, amount, sample, target] of [[4, 3, .0, 181], [6, 3, .3, 319], [3, 3, .4, 181]]) {
      await resume(152, { gold, endurance: 20 });
      await page.getByRole('spinbutton', { name: 'Coronas que vas a lanzar', exact: true }).fill(String(amount));
      await page.evaluate(sample => { Math.random = () => sample; }, sample);
      await button('Lanzar las coronas').click();
      await art(target);
      assert.equal(await choice(/volver a intentar distraer/iu).count(), target === 181 && gold > amount ? 1 : 0);
      await button('Ficha').click();
      assert.equal(await page.getByLabel('Oro', { exact: true }).inputValue(), String(gold - amount));
      await button('Cerrar').click();
    }

    for (const [inventory, label, target] of [
      [[], 'Retroceder y explorar el otro túnel', 297],
      [['Cuerda'], 'Buscar dónde enganchar la cuerda', 133]
    ]) {
      await resume(92, { inventory, endurance: 20 });
      assert.equal(await page.locator('.choice').count(), 1);
      await button(label).click();
      await art(target);
      if (target === 133) {
        await button('Enganchar la cuerda y cruzar la grieta').click();
        await art(201);
        await button('Ficha').click();
        assert.match(await page.getByLabel('Inventario (separado por comas)').inputValue(), /Cuerda/iu);
        await button('Cerrar').click();
      }
    }

    for (const [disciplines, label, target] of [
      [[], 'Intentar esquivar la lanza', 286],
      [['Rastreo', 'Caza'], 'Esquivar con disciplina · +2', 333]
    ]) {
      await resume(149, { disciplines });
      await page.evaluate(() => { Math.random = () => .3; });
      if (!disciplines.length) assert.equal(await button('Esquivar con disciplina · +2').count(), 0);
      await button(label).click();
      await art(target);
    }

    for (const visited of [true, false]) {
      await resume(128, visited ? {} : { visitedRagadorn: false });
      const more = page.locator('.chat-continue');
      await more.click();
      await page.locator('.chat-message').nth(1).waitFor();
      await more.click();
      await button('Borrar el pentáculo para liberarlo').waitFor();
      assert.equal(await button('Preguntarle por Ragadorn').count(), Number(visited));
    }

    await resume(132, { inventory: ['Comida'], disciplines: ['Rastreo'], last: { label: 'Continuar', roll: null, from: '5' } });
    await button('Comer una ración').click();
    await button('Identificar a la serpiente').waitFor();
    await resume(132, { inventory: [], disciplines: [], last: { label: 'Continuar', roll: null, from: '295' } });
    await button('Hacer frente a la serpiente').waitFor();
    assert.equal(await button('Seguir sin comer (−3 resistencia)').count(), 0);

    await resume(138, { inventory: [], disciplines: [], combatSkill: 10, endurance: 20 });
    await page.evaluate(() => { Math.random = () => .15; });
    await choice(/eludir el combate/iu).click();
    await art(66);

    await resume(158, { inventory: ['Poción de Alether'], combatSkill: 19, endurance: 20 });
    await button('Beber Alether · +4 de destreza').click();
    await page.getByText('Alether · +4 de destreza durante el combate', { exact: true }).waitFor();
    assert.equal(await button('Beber Alether · +4 de destreza').count(), 0);
    await page.evaluate(() => { Math.random = () => .99; });
    await button('Tirar para el próximo asalto').click();
    await art(271);
    await button('Ficha').click();
    assert.doesNotMatch(await page.getByLabel('Inventario (separado por comas)').inputValue(), /Alether/iu);
    await button('Cerrar').click();

    for (const [inventory, label, target] of [
      [[], 'Enfrentarte al Akraa’Neonor', 200],
      [['Sommerswerd'], 'Combatir con la Espada del Sol', 164],
      [['Sommerswerd', 'Efigie de Piedra'], 'Usar la Efigie de Piedra', 34]
    ]) {
      await resume(173, { inventory, endurance: 20 });
      await page.locator('.chat-continue').click();
      await button(label).click();
      await art(target);
    }

    await resume(159, { inventory: ['Sommerswerd', 'Poción de Alether'], endurance: 20 });
    await page.locator('.chat-continue').click();
    await choice(/borrar (?:ahora )?el pent[aá]culo/iu).click();
    await art(170);
    await page.locator('.chat-continue').click();
    await scene(170).locator('img[src$="/170-reveal.jpg"]').evaluate(image => image.decode());
    await button('Desenvainar la Espada del Sol').click();
    await art(304);
    await button('Tirar para el próximo asalto').waitFor();
    assert.equal(await button('Beber Alether · +4 de destreza').count(), 0);
    await button('Ficha').click();
    assert.equal(await page.getByLabel('Resistencia', { exact: true }).inputValue(), '14');
    await button('Cerrar').click();

    for (const [sample, target] of [[.49, 39], [.50, 296]]) {
      await resume(179, { disciplines: [], inventory: [], combatSkill: 17, endurance: 23 });
      await page.evaluate(value => { Math.random = () => value; }, sample);
      await button('Acercarte a los guardias con el disfraz').click();
      await art(target);
    }
    for (let round = 1; round <= 3; round++) {
      await page.evaluate(() => { Math.random = () => .35; });
      await button('Tirar para el próximo asalto').click();
    }
    await scene(296).locator('img[src$="/296-collapse.jpg"]').evaluate(image => image.decode());
    await scene(296).locator('.choice').click();
    await art(173);

    await resume(180, { disciplines: [], inventory: [], combatSkill: 11, endurance: 23, baknarOil: false });
    await art(180);
    await page.getByText('Fenor', { exact: true }).waitFor();
    await page.locator('.chat-continue').click();
    await page.evaluate(() => {
      Math.random = () => .1;
      window.kaiTestAudio = [];
      HTMLMediaElement.prototype.play = function () {
        window.kaiTestAudio.push(new URL(this.src).pathname);
        return Promise.resolve();
      };
    });
    await button('Activar sonido').click();
    await button('Tirar para el próximo asalto').click();
    await art(129);
    await page.waitForFunction(() => window.kaiTestAudio.some(path => path.endsWith('/129-effect.mp3')));
    assert.deepEqual(await page.evaluate(() => window.kaiTestAudio.filter(path =>
      /\/(?:event-damage\.wav|129-effect\.mp3)$/.test(path)).map(path => path.split('/').at(-1))),
    ['event-damage.wav', '129-effect.mp3']);
    await button('Silenciar').click();

    for (const [id, discipline, action, target] of [
      [183, 'Caza', 'Avanzar con Caza · +2', 215],
      [185, 'Sexto Sentido', 'Usar Sexto Sentido · +2', 326],
      [185, '', 'Concentrarte en la cerradura', 22]
    ]) {
      await resume(id, { disciplines: discipline ? [discipline] : [], endurance: 20 });
      await page.evaluate(() => { Math.random = () => .3; });
      await button(action).click();
      if (target === 22) await scene(22).locator('img[src$="/22-retirada.jpg"]').evaluate(image => image.decode());
      else await art(target);
    }

    await resume(187, { disciplines: ['Defensa Psíquica', 'Caza'], inventory: ['Brazalete de Oro', 'Cuerda'], endurance: 20 });
    await button('Resistir con Defensa Psíquica').click();
    await art(258);
    await page.evaluate(() => { Math.random = () => 0; });
    await button('Quitarte el Brazalete con disciplina · −2 al daño').click();
    await scene(63).waitFor();
    await button('Ficha').click();
    assert.equal(await page.getByLabel('Resistencia', { exact: true }).inputValue(), '12');
    assert.equal(await page.getByLabel('Inventario (separado por comas)').inputValue(), 'Cuerda');
    await button('Cerrar').click();

    await resume(223, { inventory: ['Comida'], collectedFinds: [], endurance: 20 });
    await art(223);
    assert.equal(await page.locator('.chat-message').count(), 0);
    await button('Guardar 4 comidas').click();
    await button('Guardar 4 comidas').waitFor({ state: 'detached' });
    await button('Guardar la Tienda de Campaña · 3 espacios').click();
    await button('Guardar la Cuerda · 2 espacios').waitFor({ state: 'detached' });
    await button('Dejar el trineo y seguir a pie').click();
    const scouts = scene(223).locator('img[src$="/223-exploradores.jpg"]');
    await scouts.evaluate(image => image.decode());
    assert.equal(await button('Guardar una comida').count(), 0);
    await page.reload();
    await button('Continuar').click();
    await scouts.evaluate(image => image.decode());
    for (const [index, speaker] of ['Irian', 'Fenor', 'Irian', 'Irian'].entries()) {
      await page.locator('.chat-message').nth(index).getByText(speaker, { exact: true }).waitFor();
      await page.locator('.chat-continue').click();
    }
    await choice(/proseguir|proseguir vuestro|ikaya/iu).first().waitFor();

    await resume(210, { disciplines: ['Sexto sentido', 'Defensa Psíquica'], inventory: ['Cuerda'], endurance: 20 });
    await button('Guardar la Espada de Hueso').click();
    await button('Guardar la Espada de Hueso').waitFor({ state: 'detached' });
    await button('Examinar el Brazalete con Sexto Sentido').click();
    await art(316);
    await choice(/llevarte el brazalete/iu).click();
    await art(236);
    await button('Resistir con Defensa Psíquica').click();
    await art(345);
    await button('Ficha').click();
    assert.match(await page.getByLabel('Inventario (separado por comas)').inputValue(), /Espada de Hueso/u);
    assert.doesNotMatch(await page.getByLabel('Inventario (separado por comas)').inputValue(), /Brazalete/u);
    await button('Cerrar').click();

    await resume(237, { disciplines: ['Caza'], inventory: ['Comida'], endurance: 20 });
    await art(237);
    assert.equal(await button('Cazar para comer').count(), 0);
    await button('Comer una ración').click();
    await choice(/\beste\b/iu).click();
    await art(92);

    await resume(251, { disciplines: [], endurance: 20 });
    await art(251);
    assert.equal(await scene(251).locator('.choice').count(), 0);
    await page.locator('.chat-continue').click();
    assert.equal(await scene(251).locator('.choice').count(), 0);
    await page.locator('.chat-continue').click();
    await scene(251).locator('img[src$="/251-venda.jpg"]').evaluate(image => image.decode());
    await button('Ficha').click();
    assert.equal(await page.getByLabel('Resistencia', { exact: true }).inputValue(), '18');
    await button('Cerrar').click();
    await scene(251).locator('.choice').click();
    await art(62);

    for (const [index, destination] of ['125', '184'].entries()) {
      await resume(255, { disciplines: [] });
      await art(255);
      assert.equal(await scene(255).locator('.choice').count(), 2);
      await scene(255).locator('.choice').nth(index).click();
      await art(destination);
    }

    await resume(256, { disciplines: [], endurance: 20 });
    await art(256);
    await choice(/cubrir/iu).click();
    await art(7);

    for (const endurance of [20, 9]) {
      await resume(256, { disciplines: [], endurance });
      await art(256);
      await choice(/prepararte para luchar/iu).click();
      await art(217);
      if (endurance === 9) {
        await page.getByText('Tu resistencia llegó a cero.').waitFor();
        assert.equal(await scene(217).locator('.choice').count(), 0);
      } else {
        await button('Ficha').click();
        assert.equal(await page.getByLabel('Resistencia', { exact: true }).inputValue(), '10');
        await button('Cerrar').click();
      }
    }

    await resume(252, { disciplines: [], endurance: 20 });
    await art(252);
    for (let index = 0; index < 4; index++) await page.locator('.chat-continue').click();
    await scene(252).locator('img[src$="/252-traslado.jpg"]').evaluate(image => image.decode());
    await scene(252).locator('.choice').click();
    await art(350);
    await page.getByText('Capitán del Cardonal', { exact: true }).waitFor();
    for (let index = 0; index < 2; index++) await page.locator('.chat-continue').click();
    await scene(350).locator('img[src$="/350-daziarn.jpg"]').evaluate(image => image.decode());
    await button('Abrir El Abismo Maldito').waitFor();

    for (const [disciplines, action, expected] of [
      [[], 'Pulsar los dos botones a la vez', '18'],
      [['Poder mental sobre la materia'], 'Hundir los dos botones a la vez', '20']
    ]) {
      await resume(227, { disciplines, endurance: 20, initialEndurance: 24 });
      await button(action).click();
      const image = disciplines.length ? '299-desvio' : '299';
      await scene(299).locator(`img[src$="/${image}.jpg"]`).evaluate(art => art.decode());
      await button('Ficha').click();
      assert.equal(await page.getByLabel('Resistencia', { exact: true }).inputValue(), expected);
      await button('Cerrar').click();
    }

    await resume(228, { disciplines: ['Poder mental sobre la materia'], endurance: 20 });
    await art(228);
    await page.evaluate(() => {
      window.kaiVoices = [];
      HTMLMediaElement.prototype.play = function () {
        if (this.src.endsWith('/228-voz-1.mp3')) window.kaiVoices.push(this.src);
        return Promise.resolve();
      };
    });
    await button('Activar sonido').click();
    await page.waitForFunction(() => window.kaiVoices.length === 1);
    await page.locator('.chat-continue').click();
    await scene(228).locator('img[src$="/228-guardias.jpg"]').evaluate(art => art.decode());
    assert.equal(await page.evaluate(() => window.kaiVoices.length), 1);
    await button('Silenciar').click();

    await resume(229, { disciplines: [], inventory: ['Esfera de Fuego'], endurance: 20 });
    await button('Abrir la Esfera de Fuego').click();
    await art(46);
    await button('Ficha').click();
    assert.match(await page.getByLabel('Inventario (separado por comas)').inputValue(), /Esfera de Fuego/iu);
    await button('Cerrar').click();
    await resume(229, { inventory: [], endurance: 20 });
    await button('Hacer frente al Javek').click();
    await art(88);

    await resume(233, { inventory: [], endurance: 21, initialEndurance: 24, collectedFinds: [] });
    await button('Guardar la Poción Concentrada de Laumspur').click();
    await button('Guardar la Poción Concentrada de Laumspur').waitFor({ state: 'detached' });
    await button('Ficha').click();
    await button('Beber la poción curativa · +3 resistencia').click();
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    await button('Ficha').click();
    assert.equal(await page.getByLabel('Resistencia', { exact: true }).inputValue(), '24');
    assert.doesNotMatch(await page.getByLabel('Inventario (separado por comas)').inputValue(), /Laumspur/u);
    await button('Cerrar').click();

    await resume(241, { disciplines: [], inventory: [], combatSkill: 15, endurance: 24 });
    await page.evaluate(() => { Math.random = () => .3; });
    for (let round = 1; round <= 3; round++) {
      await button('Tirar para el próximo asalto').click();
      const damage = await page.getByText(new RegExp(`^Asalto ${round} · Tirada .* · Recibes`)).textContent();
      assert.equal(Number(damage.split('Recibes ').at(-1)) > 0, round === 3);
    }

    await resume(259, { disciplines: [], inventory: ['Espada'], combatSkill: 11, endurance: 24 });
    await art(259);
    assert.equal(await button('Tirar para el próximo asalto').count(), 0);
    await page.getByText('Fenor', { exact: true }).waitFor();
    await page.locator('.chat-continue').click();
    await scene(259).locator('img[src$="/259-acecho.jpg"]').evaluate(image => image.decode());
    await page.evaluate(() => { Math.random = () => .1; });
    await button('Tirar para el próximo asalto').click();
    await art(129);

    await resume(260, { disciplines: ['Ataque psíquico'], inventory: [], combatSkill: 15, endurance: 24 });
    await art(260);
    await page.evaluate(() => { Math.random = () => .3; });
    for (let round = 1; round <= 3; round++) {
      await button('Tirar para el próximo asalto').click();
      const damage = await page.getByText(new RegExp(`^Asalto ${round} · Tirada .* · Recibes`)).textContent();
      assert.equal(Number(damage.split('Recibes ').at(-1)) > 0, round === 3);
    }

    await resume(263, { disciplines: [], inventory: ['Sommerswerd'], combatSkill: 25, endurance: 24 });
    await art(263);
    await page.evaluate(() => { Math.random = () => 0; });
    for (const enemy of ['Primer Kalkoth', 'Segundo Kalkoth', 'Tercer Kalkoth']) {
      await page.getByText(new RegExp(`^${enemy} · Resistencia`)).waitFor();
      await button('Tirar para el próximo asalto').click();
    }
    await page.getByText('Has vencido.', { exact: true }).waitFor();
    await scene(263).locator('.choice').click();
    await art(25);

    await resume(274, { disciplines: [], inventory: [], endurance: 24 });
    await art(274);
    assert.equal(await choice(/usar sexto sentido/iu).count(), 0);
    await choice(/examinar los botones/iu).click();
    await art(227);
    await resume(274, { disciplines: ['Sexto sentido'] });
    await choice(/usar sexto sentido/iu).click();
    await art(131);

    await resume(277, { disciplines: ['Poder mental sobre la materia'], inventory: [], endurance: 24 });
    await art(277);
    assert.equal(await choice(/derribar la roca/iu).count(), 0);
    await choice(/enfrentarte a los kalkoths/iu).click();
    await art(32);
    await resume(277, { disciplines: [], inventory: ['Sommerswerd'] });
    await choice(/derribar la roca/iu).click();
    await art(142);

    await resume(3, { inventory: [], endurance: 24 });
    await choice(/recoger la llave de plata/iu).click();
    await art(280);
    await button('Limpiar y guardar la llave').click();
    await button('Limpiar y guardar la llave').waitFor({ state: 'detached' });
    await button('Ficha').click();
    assert.equal(await page.getByLabel('Resistencia', { exact: true }).inputValue(), '23');
    assert.equal(await page.getByLabel('Inventario (separado por comas)').inputValue(), 'Llave de Plata');
    await button('Cerrar').click();

    await resume(282, { inventory: [] });
    await art(282);
    await button('Guardar la Lanza').click();
    await button('Guardar la Lanza').waitFor({ state: 'detached' });
    await button('Guardar el Disco Azul de Piedra').click();
    await button('Guardar el Disco Azul de Piedra').waitFor({ state: 'detached' });
    await button('Ficha').click();
    assert.match(await page.getByLabel('Inventario (separado por comas)').inputValue(), /Lanza.*Disco Azul de Piedra/iu);
    await button('Cerrar').click();
    assert.equal(await scene(282).locator('.choice').count(), 2);

    await resume(283, { disciplines: ['Caza'], inventory: ['Sommerswerd', '3 Comidas', 'Cuerda'], endurance: 24 });
    await art(283);
    await page.evaluate(() => { Math.random = () => .2; });
    await button('Correr bajo la puerta con Caza · +3').click();
    await art(16);
    assert.equal(await scene(16).locator('.choice').count(), 0);
    await button('Perder 3 Comidas').click();
    await button('Perder Cuerda').click();
    await button('Ficha').click();
    const crushedInventory = await page.getByLabel('Inventario (separado por comas)').inputValue();
    assert.match(crushedInventory, /Sommerswerd.*2 Comidas/iu);
    assert.doesNotMatch(crushedInventory, /Cuerda/iu);
    await button('Cerrar').click();
    assert.equal(await scene(16).locator('.choice').count(), 1);

    await resume(294, { disciplines: ['Caza'], inventory: ['Comida', 'Ración'], endurance: 24 });
    await art(294);
    assert.equal(await button('Cazar para comer').count(), 0);
    await button('Comer dos raciones').click();
    await button('Comer dos raciones').waitFor({ state: 'detached' });
    await button('Ficha').click();
    assert.equal(await page.getByLabel('Inventario (separado por comas)').inputValue(), '');
    assert.equal(await page.getByLabel('Resistencia', { exact: true }).inputValue(), '24');
    await button('Cerrar').click();
    await resume(294, { inventory: ['Comida'], endurance: 24 });
    await button('Seguir sin comer (−6 resistencia)').click();
    await button('Seguir sin comer (−6 resistencia)').waitFor({ state: 'detached' });
    await button('Ficha').click();
    assert.equal(await page.getByLabel('Resistencia', { exact: true }).inputValue(), '18');
    await button('Cerrar').click();

    await resume(302, { disciplines: ['Sexto sentido'], inventory: [], endurance: 24 });
    await art(302);
    await page.evaluate(() => { Math.random = () => .6; });
    await button('Guiarte con Sexto Sentido · +2').click();
    await art(243);

    await resume(309, { disciplines: [], inventory: [] });
    await art(309);
    await button('Guardar el Triángulo Azul de Piedra').click();
    await button('Guardar el Triángulo Azul de Piedra').waitFor({ state: 'detached' });
    await button('Guardar la Esfera de Fuego').click();
    await button('Guardar la Esfera de Fuego').waitFor({ state: 'detached' });
    await button('Ficha').click();
    assert.match(await page.getByLabel('Inventario (separado por comas)').inputValue(), /Triángulo Azul de Piedra.*Esfera de Fuego/iu);
    await button('Cerrar').click();

    await resume(328, { inventory: ['Sommerswerd'], endurance: 20, initialEndurance: 24 });
    await art(328);
    await page.getByText('Tygon', { exact: true }).waitFor();
    await page.locator('.chat-continue').click();
    await button('Ficha').click();
    assert.equal(await page.getByLabel('Resistencia', { exact: true }).inputValue(), '14');
    await button('Cerrar').click();

    await resume(340, { inventory: [], endurance: 20, initialEndurance: 24 });
    await art(340);
    await page.getByText('Loi-Kymar', { exact: true }).waitFor();
    await page.locator('.chat-continue').click();
    await button('Ficha').click();
    assert.equal(await page.getByLabel('Resistencia', { exact: true }).inputValue(), '24');
    await button('Cerrar').click();

    assert.deepEqual(errors, []);
  } finally {
    try { await context.close(); } finally { await browser.close(); }
  }
  console.log(`${engine.name()}: ${scenes.length} escenas y ${variants.length} variantes guardadas. Se verificaron los desenlaces sin conexión.`);
}));
