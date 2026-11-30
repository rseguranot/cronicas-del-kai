import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile } from 'node:fs/promises';
import { chromium, devices, webkit } from 'playwright-core';
import { sceneProduction, sceneProductionVariants } from '../src/scene-production.js';

const url = new URL(process.argv[2] ?? 'http://127.0.0.1:4194/');
const mock = url.hostname === '127.0.0.1' || url.hostname === 'localhost';
const key = mock ? 'x'.repeat(43) : (await readFile('.private/kai-access-key.txt', 'utf8')).trim();
const files = mock ? await readFile('.private/books/01hdlo.zip') : null;
const screenshots = '.playwright/read-flow';
await mkdir(screenshots, { recursive: true });
const batchSections = Array.from({ length: 350 }, (_, index) => index + 1);
const variantScenes = [...['21', '158', '188'].flatMap(section => sceneProductionVariants('ls-1', section)
  .map(outcome => sceneProduction('ls-1', section, outcome))),
  sceneProduction('ls-1', '170', 'antorcha')];
const newestBatch = [...new Set([...batchSections.map(section => sceneProduction('ls-1', String(section))), ...variantScenes]
  .flatMap(({ image, ambient, music, effect, dialogue }) => [image, ambient, music, effect, ...dialogue.flatMap(line => [line.portrait, line.voice])].filter(Boolean)))];
const assetHashes = await Promise.all(newestBatch.map(async path =>
  [path, createHash('sha256').update(await readFile(`dist/${path}`)).digest('hex')]));

const engines = [[chromium, { channel: process.env.KAI_BROWSER_CHANNEL ?? (process.platform === 'win32' ? 'msedge' : 'chromium') }, devices['Pixel 7']]];
if (process.argv.includes('--webkit')) engines.splice(0, 1, [webkit, {}, devices['iPhone 15']]);
else if (!mock && !process.argv.includes('--chromium')) engines.push([webkit, {}, devices['iPhone 15']]);

await Promise.all(engines.map(async ([engine, options, device]) => {
  const browser = await engine.launch(options);
  try {
    const context = await browser.newContext(device);
    await context.addInitScript(() => {
      window.kaiPlayed = [];
      const BaseAudio = window.Audio;
      window.Audio = function (url) {
        const audio = new BaseAudio(url);
        audio.addEventListener('playing', () => window.kaiPlayed.push(new URL(audio.src).pathname));
        return audio;
      };
    });
    if (mock) await context.addInitScript(({ encoded, key }) => {
      const fetchFromBrowser = window.fetch.bind(window);
      window.fetch = (resource, options) => {
        if (resource instanceof URL && resource.hostname.endsWith('.on.aws')) {
          if (options?.headers?.['x-kai-key'] !== key) return Promise.resolve(new Response(null, { status: 401 }));
          const body = resource.pathname.endsWith('/ls-1') ? Uint8Array.from(atob(encoded), char => char.charCodeAt(0)) : 'OK';
          return Promise.resolve(new Response(body));
        }
        return fetchFromBrowser(resource, options);
      };
    }, { encoded: files.toString('base64'), key });
    const page = await context.newPage();
    page.setDefaultTimeout(25000);
    const button = name => page.getByRole('button', { name, exact: true });
    const main = page.getByRole('main');
    const modal = page.getByRole('dialog');
    const heading = name => main.getByRole('heading', { name, exact: true });
    const bookOptions = button('Opciones de Huida de la Oscuridad');
    const toggleSound = async action => {
      await page.getByRole('navigation', { name: 'Herramientas de lectura' }).getByRole('button', { name: 'Audio', exact: true }).click();
      await modal.getByRole('button', { name: action, exact: true }).click();
    };
    const returnHome = async () => {
      await button('← Biblioteca').click();
      await button('Inicio').click();
    };
    const saveName = 'Guardar sin conexión';
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));

    await page.goto(url.href);
    await heading('Huida de la Oscuridad').waitFor();
    await button('Leer en línea').click();
    await modal.getByRole('heading', { name: 'Abrir mi biblioteca personal' }).waitFor();
    assert.equal(new URL(page.url()).origin, url.origin);
    await button('Cerrar').click();
    await bookOptions.click();
    await modal.getByRole('button', { name: saveName, exact: true }).click();
    await modal.getByRole('heading', { name: 'Abrir mi biblioteca personal' }).waitFor();
    await button('Cerrar').click();
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, { timeout: 60000 });
    assert.equal(await page.evaluate(async () => (await caches.keys()).includes('kai-scene-media-v1')), false);

    const activate = new URL(url);
    activate.hash = 'acceso=' + key;
    await page.goto('about:blank');
    await page.goto(activate.href);
    try { await button('Iniciar lectura').waitFor(); } catch (error) {
      const visibleStatus = await page.locator('#status, .dialog-note, dialog p').allTextContents();
      throw new Error(`${engine.name()}: no se activó la biblioteca. ${visibleStatus.join(' ')}`, { cause: error });
    }
    assert.equal(new URL(page.url()).hash, '');
    await page.reload();
    await button('Iniciar lectura').waitFor();
    await page.screenshot({ path: `${screenshots}/${engine.name()}-inicio.png` });
    await bookOptions.click();
    await modal.getByRole('button', { name: 'Reglas', exact: true }).click();
    try { await modal.getByRole('heading', { name: 'Reglas y guía' }).waitFor(); } catch (error) {
      const visibleStatus = await page.locator('#status, .dialog-note, dialog p').allTextContents();
      throw new Error(`${engine.name()}: no se abrieron las reglas. ${visibleStatus.join(' ')}`, { cause: error });
    }
    await button('Cerrar').click();
    await button('Iniciar lectura').click();
    await heading('Introducción').waitFor();
    assert.ok(await page.locator('.story-text').innerText());
    const illustrations = page.locator('.intro-story img');
    assert.equal(await illustrations.count(), 8);
    for (const picture of await illustrations.all()) {
      await picture.scrollIntoViewIfNeeded();
      assert.ok(await picture.evaluate(async image => { await image.decode(); return image.naturalWidth >= 1200; }));
    }
    await page.evaluate(() => {
      const values = [.65, .35, .55, .45];
      Math.random = () => values.shift() ?? 0;
    });
    await button('Preparar personaje').click();
    await heading('Prepara tu personaje').waitFor();
    const disciplines = page.locator('input[name="discipline"][type="checkbox"]');
    assert.equal(await disciplines.count(), 10);
    assert.equal(await page.locator('.character-setup input[type="number"]').count(), 0);
    assert.deepEqual(await page.locator('.entry-stats dd').allTextContents(), ['14', '25', '4']);
    const guideEntry = page.locator('.discipline-card').first().locator('details');
    await guideEntry.locator('summary').click();
    assert.match((await guideEntry.locator('p').first().textContent()) ?? '', /posibilita a un Se[ñn]or del Kai/iu);
    assert.doesNotMatch(await page.locator('.setup-reference').textContent(), /\bcon los ojos cerrados\b|\b[0-9]\s*=/iu);
    const ordinary = page.locator('.discipline-options label').filter({ hasNotText: /Sexto sentido/i });
    const startingItem = page.locator('[data-starting-item]').filter({ hasText: /\S/u });
    assert.match(await startingItem.innerText(), /Poci[oó]n curativa/iu);
    const drawn = await startingItem.innerText();
    assert.ok(await button('Comenzar aventura').isDisabled());
    await ordinary.nth(0).getByRole('checkbox').check();
    await page.reload();
    await button('Continuar').click();
    await heading('Prepara tu personaje').waitFor();
    assert.equal(await startingItem.innerText(), drawn);
    assert.deepEqual(await page.locator('.entry-stats dd').allTextContents(), ['14', '25', '4']);
    assert.ok(await ordinary.nth(0).getByRole('checkbox').isChecked());
    for (let index = 1; index < 5; index++) await ordinary.nth(index).getByRole('checkbox').check();
    assert.equal(await page.locator('input[name="discipline"]:disabled').count(), 5);
    await page.screenshot({ path: `${screenshots}/${engine.name()}-preparacion.png`, fullPage: true });
    await button('Comenzar aventura').click();
    await page.locator('[data-scene="1"]').waitFor();
    assert.equal(await page.locator('.story-text').count(), 1);
    assert.equal(await page.getByRole('button', { name: /Sexto sentido/i }).count(), 0);
    await button('Tomar el camino de la derecha').waitFor();
    await button('Seguir el camino de la izquierda').waitFor();
    await button('Ficha').click();
    assert.match(await page.getByLabel('Destreza de combate', { exact: true }).inputValue(), /^1[0-9]$/);
    assert.match(await page.getByLabel('Inventario (separado por comas)').inputValue(), /Hacha, Comida, Mapa de Sommerlund/);
    const storedDisciplines = page.getByLabel('Disciplinas (separadas por comas)');
    await storedDisciplines.fill((await storedDisciplines.inputValue()) + ', Sexto sentido');
    await button('Guardar ficha').click();
    await page.getByRole('button', { name: /Sexto sentido/i }).waitFor();
    assert.match(await page.getByRole('img', { name: 'Sendero entre pinos humeantes y brasas al amanecer' }).getAttribute('src'), /scenes\/ls-1\/1\.jpg$/);
    await toggleSound('Activar sonido');
    await page.waitForFunction(() => ['ambient', 'music', 'effect'].every(track => window.kaiPlayed.includes(`/media/scenes/ls-1/1-${track}.mp3`)));
    await toggleSound('Silenciar');
    await page.screenshot({ path: `${screenshots}/${engine.name()}-lectura.png` });

    await button('Tomar el camino de la derecha').click();
    await page.locator('[data-scene="85"]').waitFor();
    await page.evaluate(() => {
      const status = document.getElementById('status');
      window.kaiDownloadProgress = [];
      new MutationObserver(() => {
        const progress = status.textContent.match(/^Guardando recursos · (\d+) %$/u);
        if (progress) window.kaiDownloadProgress.push(Number(progress[1]));
      }).observe(status, { childList: true });
    });
    await button(saveName).click();
    const downloadStatus = page.getByText(/^(?:Libro disponible sin conexión\.|No se pudieron guardar todos los recursos|No hay espacio suficiente)/u);
    await downloadStatus.waitFor({ timeout: 240000 });
    assert.equal(await downloadStatus.textContent(), 'Libro disponible sin conexión.');
    const observedProgress = await page.evaluate(() => window.kaiDownloadProgress);
    assert.ok(observedProgress.some(percent => percent > 0 && percent < 100));
    assert.equal(observedProgress.at(-1), 100);
    assert.equal(await main.getByRole('button', { name: saveName }).count(), 0);

    await context.setOffline(true);
    await page.reload();
    const offlineHashes = await page.evaluate(async paths => {
      return Promise.all(paths.map(async path => {
        const response = await fetch(new URL(path, document.baseURI));
        if (!response.ok) throw new Error(`Recurso sin conexión: ${path} (${response.status})`);
        const digest = await crypto.subtle.digest('SHA-256', await response.arrayBuffer());
        return [path, Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')];
      }));
    }, newestBatch);
    assert.deepEqual(offlineHashes, assetHashes);
    const olderClient = await page.evaluate(() => new Promise(resolve => {
      const channel = new MessageChannel();
      channel.port1.onmessage = event => {
        channel.port1.close();
        resolve(event.data);
      };
      navigator.serviceWorker.controller.postMessage({ type: 'save-scene-media', volume: 'ls-1' }, [channel.port2]);
    }));
    assert.equal(olderClient, true);
    if (mock) {
      const master = await readFile('media/scenes/ls-1/56-effect.wav');
      const recovered = await page.evaluate(async encoded => {
        const path = new URL('media/scenes/ls-1/56-effect.mp3', document.baseURI).href;
        const cache = await caches.open('kai-scene-media-v1');
        const compressed = (await cache.keys()).find(request => request.url.startsWith(path + '?'));
        const original = await cache.match(compressed);
        const previousMp3 = path + '?kai-revision=previous';
        const legacy = path.replace('.mp3', '.wav') + '?kai-revision=legacy';
        const bytes = Uint8Array.from(atob(encoded), value => value.charCodeAt(0));
        await cache.put(legacy, new Response(bytes, { headers: { 'Content-Type': 'audio/wav' } }));
        await cache.put(previousMp3, original.clone());
        await cache.delete(compressed);
        try {
          const previous = await fetch(path, { headers: { Range: 'bytes=0-11' } });
          await cache.delete(previousMp3);
          const response = await fetch(path, { headers: { Range: 'bytes=0-11' } });
          return [previous.status, previous.headers.get('Content-Type'), response.status, response.headers.get('Content-Type'),
            new TextDecoder().decode(await response.arrayBuffer())];
        } finally {
          await cache.put(compressed, original);
          await cache.delete(previousMp3);
          await cache.delete(legacy);
        }
      }, master.toString('base64'));
      assert.deepEqual(recovered, [206, 'audio/mpeg', 206, 'audio/wav', master.subarray(0, 12).toString('utf8')]);
    }
    await main.getByRole('button', { name: 'Continuar', exact: true }).click();
    await page.locator('[data-scene="85"]').waitFor();
    await page.evaluate(async () => {
      const { load, save } = await import('./src/storage.js');
      const data = await load('books', 'ls-1');
      delete data.book.reference.find(section => section.key === 'discplnz').details;
      await save('books', 'ls-1', data);
    });
    await button('Ficha').click();
    await button('Guardar partida con nombre').click();
    await modal.getByLabel('Nombre de la partida').fill('Camino de la derecha');
    await button('Guardar copia').click();
    await modal.waitFor({ state: 'hidden' });
    await returnHome();
    await page.reload();
    await button('Iniciar').click();
    await modal.getByRole('button', { name: 'Huida de la Oscuridad', exact: true }).click();
    await button('Reiniciar').click();
    await heading('Introducción').waitFor();
    const offlineIllustrations = await page.locator('.intro-story img').evaluateAll(async images => {
      const responses = await Promise.all(images.map(image => fetch(image.src)));
      return responses.filter(response => response.ok && response.headers.get('Content-Type')?.startsWith('image/')).length;
    });
    assert.equal(offlineIllustrations, 8);
    await button('Preparar personaje').click();
    await heading('Prepara tu personaje').waitFor();
    assert.equal(await page.locator('input[name="discipline"]:checked').count(), 0);
    assert.equal(await page.locator('.character-setup input[type="number"]').count(), 0);
    assert.equal(await page.locator('.discipline-card details').count(), 10);
    await page.reload();
    await button('Cargar partida').click();
    await modal.getByRole('button', { name: 'Camino de la derecha' }).click();
    await button('Cargar copia').click();
    await page.locator('[data-scene="85"]').waitFor();
    if (process.argv.includes('--partidas')) {
      assert.deepEqual(errors, []);
      console.log(`${engine.name()} · Inicio, partida nueva y restauración con nombre sin conexión`);
      return;
    }
    await button('Ficha').click();
    const [download] = await Promise.all([page.waitForEvent('download'), button('Exportar partida').click()]);
    const file = await download.path();
    await button('Cerrar').click();
    await returnHome();
    await button('Cargar partida').click();
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), button('Elegir archivo de partida').click()]);
    await chooser.setFiles({ name: 'partida.json', mimeType: 'application/json', buffer: await readFile(file) });
    await button('Restaurar').click();
    await page.locator('[data-scene="85"]').waitFor();
    const resumeScene = async (scene, sheet = {}) => {
      await page.evaluate(async ({ id, sheet }) => {
        const { load, save } = await import('./src/storage.js');
        const prior = await load('runs', 'ls-1');
        await save('runs', 'ls-1', { ...prior, ...sheet, scene: id, turn: prior.turn + 1, heard: [], dialogueStep: 0, tableRoll: null });
      }, { id: String(scene), sheet });
      await page.reload();
      await button('Continuar').click();
      await page.locator(`[data-scene="${scene}"]`).waitFor();
    };
    await resumeScene(12);
    await button('Ficha').click();
    const fareGold = page.getByLabel('Oro', { exact: true });
    await fareGold.fill('9');
    await button('Guardar ficha').click();
    await modal.waitFor({ state: 'hidden' });
    await button('Rechazar el precio del viaje').waitFor();
    await button('Pagar 10 coronas').waitFor({ state: 'hidden' });
    await button('Ficha').click();
    await fareGold.fill('14');
    await button('Guardar ficha').click();
    await button('Pagar 10 coronas').click();
    await page.locator('[data-scene="262"]').waitFor();
    await button('Ficha').click();
    assert.equal(await fareGold.inputValue(), '4');
    await button('Cerrar').click();
    for (const [origin, random, destination] of [[44, 0, 277], [44, .99, 338], [49, 0, 339], [49, .99, 60], [89, .1, 53], [89, .3, 274], [89, .9, 316]]) {
      await resumeScene(origin);
      await page.evaluate(value => { Math.random = () => value; }, random);
      await button('Tirar y continuar').click();
      const branchImage = page.locator(`[data-scene="${destination}"] .scene-art img`);
      await branchImage.evaluate(image => image.decode());
      assert.ok((await branchImage.getAttribute('src')).endsWith(`/ls-1/${destination}.jpg`));
    }
    for (const [origin, random, destination, other] of [[7, .2, 108, 25], [7, .3, 25, 108], [302, .2, 110, 285], [302, .3, 285, 110]]) {
      await resumeScene(origin);
      await page.evaluate(value => { Math.random = () => value; }, random);
      await button('Tirar y continuar').click();
      const outcomeImage = page.locator(`[data-scene="${destination}"] .scene-art img`);
      await outcomeImage.evaluate(image => image.decode());
      assert.ok((await outcomeImage.getAttribute('src')).endsWith(`/ls-1/${destination}.jpg`));
      await toggleSound('Activar sonido');
      await page.waitForFunction(target => window.kaiPlayed.includes(`/media/scenes/ls-1/${target}-effect.mp3`), destination);
      assert.equal(await page.evaluate(target => window.kaiPlayed.includes(`/media/scenes/ls-1/${target}-effect.mp3`), other), false);
      await toggleSound('Silenciar');
    }
    await resumeScene(52);
    await button('Ficha').click();
    const sheetDisciplines = page.getByLabel('Disciplinas (separadas por comas)');
    await sheetDisciplines.fill('Afinidad animal');
    await button('Guardar ficha').click();
    await page.locator('.choice').filter({ hasText: /Afinidad animal/i }).waitFor();
    assert.equal(await page.locator('.choice').filter({ hasText: /trepar al tronco/i }).count(), 0);
    await button('Ficha').click();
    await sheetDisciplines.fill('');
    await button('Guardar ficha').click();
    await page.locator('.choice').filter({ hasText: /trepar al tronco/i }).waitFor();
    assert.equal(await page.locator('.choice').filter({ hasText: /Afinidad animal/i }).count(), 0);
    for (const [id, speaker] of [[82, 'Príncipe'], [88, 'Soldado'], [155, 'Refugiado']]) {
      await resumeScene(id);
      const chat = page.getByRole('region', { name: 'Conversación' });
      await chat.getByText(speaker, { exact: true }).waitFor();
      const avatar = chat.locator('img.chat-avatar');
      await avatar.evaluate(image => image.decode());
      assert.ok((await avatar.getAttribute('src')).endsWith(`/ls-1/${id}-portrait.jpg`));
      assert.equal(await page.locator('.reader-next').count(), 0);
      const prose = page.locator('.story-text > p');
      const countBeforeContinuing = await prose.count();
      await chat.getByRole('button', { name: 'Continuar', exact: true }).click();
      await page.locator('.reader-next').waitFor();
      if (id === 82 || id === 155) assert.ok(await prose.count() > countBeforeContinuing);
    }
    await resumeScene(173);
    await page.locator('.choice').filter({ hasText: /seguir sin.*llave de plata/i }).waitFor();
    assert.equal(await page.locator('.choice').filter({ hasText: /intentar abrir la puerta/i }).count(), 0);
    await resumeScene(59);
    await page.locator('.choice').filter({ hasText: /abrir la cajita/i }).click();
    await page.locator('[data-scene="124"]').waitFor();
    await button('Ficha').click();
    const gold = page.getByLabel('Oro', { exact: true });
    const beforeGold = Number(await gold.inputValue());
    await button('Cerrar').click();
    await button('Recoger 15 coronas').click();
    await button('Recoger 15 coronas').waitFor({ state: 'hidden' });
    await button('Guardar la llave de plata').click();
    await page.getByRole('group', { name: 'Hallazgos' }).waitFor({ state: 'hidden' });
    await resumeScene(124);
    assert.equal(await page.getByRole('group', { name: 'Hallazgos' }).count(), 0);
    await button('Ficha').click();
    assert.equal(Number(await gold.inputValue()), beforeGold + 15);
    assert.match(await page.getByLabel('Inventario (separado por comas)').inputValue(), /\bLlave de plata\b/);
    await button('Cerrar').click();
    await resumeScene(173);
    await button('Ficha').click();
    const stamina = page.getByLabel('Resistencia', { exact: true });
    await stamina.fill('20');
    await button('Guardar ficha').click();
    await page.locator('.choice').filter({ hasText: /intentar abrir la puerta/i }).click();
    await page.locator('[data-scene="158"]').waitFor();
    await button('Ficha').click();
    assert.equal(await stamina.inputValue(), '14');
    await button('Cerrar').click();
    assert.equal(await page.locator('.choice').count(), 0);
    for (const [value, outcome, endurance] of [[.59, 'esquiva', 14], [.6, 'impacto', 10]]) {
      if (outcome === 'impacto') await resumeScene(158);
      await page.evaluate(random => { Math.random = () => random; }, value);
      await button('Intentar esquivar el rayo').click();
      const variant = page.locator(`.scene-art img[src$="/158-${outcome}.jpg"]`);
      await variant.evaluate(image => image.decode());
      assert.equal(await button('Intentar esquivar el rayo').count(), 0);
      await toggleSound('Activar sonido');
      await page.waitForFunction(id => window.kaiPlayed.includes(`/media/scenes/ls-1/158-${id}-effect.mp3`), outcome);
      await toggleSound('Silenciar');
      await button('Ficha').click();
      assert.equal(await stamina.inputValue(), String(endurance));
      await button('Cerrar').click();
    }
    await page.reload();
    await button('Continuar').click();
    await page.locator('[data-scene="158"] img[src$="/158-impacto.jpg"]').waitFor();
    assert.equal(await button('Intentar esquivar el rayo').count(), 0);
    await resumeScene(113);
    await button('Guardar dos comidas de Laumspur').click();
    await button('Guardar dos comidas de Laumspur').waitFor({ state: 'hidden' });
    await resumeScene(130);
    await button('Comer Laumspur').click();
    await page.locator('.choice').first().waitFor();
    await page.reload();
    await button('Continuar').click();
    await page.locator('[data-scene="130"] .choice').first().waitFor();
    assert.equal(await button('Comer Laumspur').count(), 0);
    await button('Ficha').click();
    assert.match(await page.getByLabel('Inventario (separado por comas)').inputValue(), /, Comida de Laumspur/u);
    await button('Cerrar').click();
    await resumeScene(28);
    await page.locator('.choice').filter({ hasText: /ir hacia el sur/iu }).click();
    await page.locator('[data-scene="147"]').waitFor();
    await page.getByText(/camino se curva hacia el este/u).waitFor();
    assert.doesNotMatch(await page.locator('.story-text').innerText(), /formulación del texto/u);
    await button('Comer Laumspur').click();
    await button('Seguir el sendero').click();
    await page.locator('[data-scene="42"]').waitFor();
    await page.locator('.choice').filter({ hasText: /ir hacia el oeste/iu }).click();
    await page.locator('[data-scene="147"]').waitFor();
    await page.getByText(/camino se curva hacia el norte/u).waitFor();
    await button('Comer una ración').click();
    await button('Seguir el sendero').click();
    await page.locator('[data-scene="28"]').waitFor();

    await resumeScene(165);
    await button('Ficha').click();
    await page.getByLabel('Resistencia inicial', { exact: true }).fill('25');
    await stamina.fill('9');
    await button('Guardar ficha').click();
    await modal.waitFor({ state: 'hidden' });
    await page.locator('.choice').first().click();
    await page.locator('[data-scene="212"]').waitFor();
    await button('Ficha').click();
    assert.equal(await stamina.inputValue(), '25');
    await button('Cerrar').click();
    await page.getByText('Médico', { exact: true }).waitFor();
    await button('Escuchar dramatización').click();
    await page.waitForFunction(() => window.kaiPlayed.includes('/media/scenes/ls-1/212-voz-1.mp3'));
    await page.locator('.chat-continue').click();
    await page.locator('.choice').first().click();
    await page.locator('[data-scene="350"]').waitFor();
    const sequel = button('Abrir Fuego sobre el Agua');
    assert.equal(await sequel.count(), 0);
    await page.locator('.chat-continue').click();
    await button('Escuchar dramatización').nth(1).click();
    await page.waitForFunction(() => window.kaiPlayed.includes('/media/scenes/ls-1/350-voz-2.mp3'));
    await page.locator('.chat-continue').click();
    await sequel.waitFor();

    await resumeScene(141);
    await page.locator('.choice').filter({ hasText: /atajar a través del denso follaje/iu }).click();
    const originalImage = page.locator('[data-scene="333"] .scene-art img');
    await originalImage.evaluate(image => image.decode());
    assert.match(await originalImage.getAttribute('src'), /\/ls-1\/333\.jpg$/);
    const range = await page.evaluate(async () => {
      const response = await fetch('./media/scenes/ls-1/333-effect.wav', { headers: { Range: 'bytes=0-31' } });
      return [response.status, response.headers.get('Content-Range'), (await response.arrayBuffer()).byteLength, response.headers.get('Content-Type')];
    });
    assert.equal(range[0], 206);
    assert.match(range[1], /^bytes 0-31\//);
    assert.equal(range[2], 32);
    assert.match(range[3], /^audio\/mpeg\b/u);
    await toggleSound('Activar sonido');
    await page.waitForFunction(() => ['ambient', 'music', 'effect'].every(track => window.kaiPlayed.includes(`/media/scenes/ls-1/333-${track}.mp3`)));
    await toggleSound('Silenciar');
    await resumeScene(156);
    await page.locator('.choice').filter({ hasText: /nadar a favor de la corriente/iu }).click();
    await page.locator('[data-scene="294"]').waitFor();
    await button('Ficha').click();
    await page.getByText('Has perdido la mochila.', { exact: true }).waitFor();
    const carried = await page.getByLabel('Inventario (separado por comas)').inputValue();
    assert.match(carried, /Mapa de Sommerlund/u);
    assert.doesNotMatch(carried, /Hacha|Llave de plata|Comida/u);
    assert.equal(Number(await gold.inputValue()), beforeGold + 15);
    await button('Cerrar').click();
    const setCombatStats = async (skill, inventory) => {
      await button('Ficha').click();
      await stamina.fill('20');
      await page.getByLabel('Destreza de combate', { exact: true }).fill(String(skill));
      await page.getByLabel('Disciplinas (separadas por comas)').fill('');
      if (inventory) await page.getByLabel('Inventario (separado por comas)').fill(inventory);
      await button('Guardar ficha').click();
      await modal.waitFor({ state: 'hidden' });
    };
    const combat = page.getByRole('group', { name: 'Combate', exact: true });
    await resumeScene(169);
    await setCombatStats(16);
    const nextRound = button('Tirar para el próximo asalto');
    await nextRound.waitFor();
    assert.equal(await page.locator('.choice').count(), 0);
    await toggleSound('Activar sonido');
    await page.evaluate(() => { window.kaiPlayed.length = 0; });
    await page.evaluate(() => { Math.random = () => .1; });
    await nextRound.click();
    await combat.getByText('Asalto 1 · Tirada 1 · Infliges 3 · Recibes 5').waitFor();
    await combat.getByText('Tu resistencia: 15').waitFor();
    await page.waitForFunction(() => ['hit', 'damage'].every(cue => window.kaiPlayed.includes(`/media/event-${cue}.wav`)));
    await toggleSound('Silenciar');
    await page.evaluate(() => { Math.random = () => .99; });
    await page.locator('.choice').filter({ hasText: /eludir el combate/i }).click();
    await page.locator('[data-scene="23"]').waitFor();
    await button('Ficha').click();
    assert.equal(await stamina.inputValue(), '15');
    await button('Cerrar').click();

    await resumeScene(170);
    await setCombatStats(17);
    await combat.getByText(/Oscuridad · −3/iu).waitFor();
    await setCombatStats(17, 'Antorcha, Yesca');
    await page.locator('.scene-art img[src$="/170-antorcha.jpg"]').evaluate(image => image.decode());
    assert.equal(await combat.getByText(/Oscuridad · −3/iu).count(), 0);
    await page.evaluate(() => { Math.random = () => .99; });
    await nextRound.click();
    await combat.getByText('Has vencido.').waitFor();
    await page.reload();
    await button('Continuar').click();
    await combat.getByText('Has vencido.').waitFor();
    await page.locator('.choice').filter({ hasText: /si vences/i }).click();
    await page.locator('[data-scene="319"]').waitFor();
    await button('Recoger 20 coronas').waitFor();

    await resumeScene(180);
    await setCombatStats(32);
    await page.evaluate(() => { Math.random = () => .99; });
    await nextRound.click();
    await combat.getByText(/Soldado 1 · Resistencia/).waitFor();
    await nextRound.click();
    await combat.getByText(/Soldado 2 · Resistencia/).waitFor();
    await nextRound.click();
    await combat.getByText('Has vencido.').waitFor();
    await page.locator('.choice').filter({ hasText: /si matas a los tres/i }).click();
    await page.locator('[data-scene="62"]').waitFor();
    await button('Recoger una mochila').click();
    await button('Guardar tres comidas').waitFor();

    await resumeScene(22);
    await page.evaluate(() => { Math.random = () => .1; });
    await button('Tirar y continuar').click();
    await page.locator('[data-scene="181"]').waitFor();
    assert.doesNotMatch(await page.locator('.story-text').innerText(), /has perdido las armas/iu);
    await resumeScene(205);
    await page.evaluate(async () => { Math.random = () => .1; });
    await button('Tirar y continuar').click();
    await page.locator('[data-scene="181"]').waitFor();
    assert.match(await page.locator('.story-text').innerText(), /Has perdido las armas/u);
    for (const [chance, outcome, endurance] of [[.7, 'herida', '17'], [.6999, 'mochila', '20']]) {
      await resumeScene(188);
      await setCombatStats(16, 'Hacha, Comida, Mapa de Sommerlund');
      await button('Ficha').click();
      await gold.fill('12');
      await button('Guardar ficha').click();
      await modal.waitFor({ state: 'hidden' });
      assert.equal(await page.locator('.choice').count(), 0);
      await page.evaluate(value => { Math.random = () => value; }, chance);
      await button('Resolver la embestida').click();
      const art = page.locator(`[data-scene="188"] img[src$="/188-${outcome}.jpg"]`);
      await art.evaluate(image => image.decode());
      await toggleSound('Activar sonido');
      await page.waitForFunction(id => window.kaiPlayed.includes(`/media/scenes/ls-1/188-${id}-effect.mp3`), outcome);
      await toggleSound('Silenciar');
      await page.reload();
      await button('Continuar').click();
      await art.waitFor();
      assert.equal(await button('Resolver la embestida').count(), 0);
      await button('Ficha').click();
      assert.equal(await stamina.inputValue(), endurance);
      assert.equal(await gold.inputValue(), outcome === 'mochila' ? '0' : '12');
      assert.equal(await page.getByLabel('Inventario (separado por comas)').inputValue(), outcome === 'mochila' ? '' : 'Hacha, Comida, Mapa de Sommerlund');
      await button('Cerrar').click();
    }
    await button('Continuar').click();
    await page.locator('[data-scene="303"]').waitFor();

    await resumeScene(191);
    await setCombatStats(32, 'Hacha');
    await page.evaluate(() => { Math.random = () => .99; });
    await page.locator('.choice').filter({ hasText: /saltar del carruaje/i }).click();
    await page.locator('[data-scene="234"]').waitFor();

    await resumeScene(227);
    await setCombatStats(16);
    await page.evaluate(() => { Math.random = () => .1; });
    await nextRound.click();
    await page.locator('[data-scene="271"] img[src$="/271.jpg"]').waitFor();
    await toggleSound('Activar sonido');
    await page.waitForFunction(() => ['/media/event-damage.wav', '/media/scenes/ls-1/271-effect.mp3']
      .every(path => window.kaiPlayed.includes(path)));
    await toggleSound('Silenciar');
    await resumeScene(227);
    await setCombatStats(32);
    await page.evaluate(() => { Math.random = () => .99; });
    await nextRound.click();
    await combat.getByText('Has vencido.').waitFor();
    assert.equal(await page.locator('.choice').count(), 1);
    await page.locator('.choice').click();
    await page.locator('[data-scene="348"] img[src$="/348.jpg"]').waitFor();
    await resumeScene(229);
    await setCombatStats(33);
    await combat.getByText('Visibilidad reducida · −1 de destreza en combate').waitFor();
    assert.equal(await page.locator('.choice').count(), 0);

    await resumeScene(231);
    await setCombatStats(13);
    await page.evaluate(() => { Math.random = () => .2; });
    const escape = page.locator('.choice').filter({ hasText: /puerta delantera/iu });
    assert.equal(await escape.count(), 0);
    await nextRound.click();
    await combat.getByText(/^Asalto 1 ·/u).waitFor();
    assert.equal(await escape.count(), 0);
    await nextRound.click();
    await escape.waitFor();
    await nextRound.click();
    await combat.getByText(/^Asalto 3 ·/u).waitFor();
    assert.equal(await escape.count(), 0);
    await nextRound.click();
    await page.locator('[data-scene="203"]').waitFor();
    await page.getByText('Tu resistencia llegó a cero.', { exact: true }).waitFor();

    await resumeScene(123);
    await setCombatStats(13, 'Hacha');
    await page.locator('.choice').filter({ hasText: /tomar la gema/iu }).click();
    await page.locator('[data-scene="304"]').waitFor();
    await button('Ficha').click();
    assert.equal(await stamina.inputValue(), '18');
    assert.equal(await page.getByLabel('Inventario (separado por comas)').inputValue(), 'Hacha, Gema Vordak');
    await button('Cerrar').click();
    await resumeScene(9);
    await page.locator('.choice').filter({ hasText: /gema vordak/iu }).click();
    await page.locator('[data-scene="236"]').waitFor();
    await button('Ficha').click();
    assert.equal(await stamina.inputValue(), '12');
    assert.equal(await page.getByLabel('Destreza de combate', { exact: true }).inputValue(), '12');
    assert.equal(await page.getByLabel('Inventario (separado por comas)').inputValue(), 'Hacha');
    await button('Cerrar').click();

    await resumeScene(232);
    await page.getByText('Jefe de los salteadores', { exact: true }).waitFor();
    await button('Escuchar dramatización').click();
    await page.waitForFunction(() => window.kaiPlayed.includes('/media/scenes/ls-1/232-voz-1.mp3'));
    await page.locator('.chat-continue').click();
    await page.locator('.choice').first().waitFor();
    await resumeScene(247);
    await setCombatStats(18, 'Hacha, Mapa de Sommerlund');
    await page.locator('.choice').filter({ hasText: /combatir contra el guardaespaldas/iu }).waitFor();
    assert.equal(await page.locator('.choice').count(), 1);
    await resumeScene(247, { backpackLost: false });
    await setCombatStats(18, 'Hacha, Mapa de Sommerlund, Frasco');
    await page.locator('.choice').filter({ hasText: /ofrecerle algo de la mochila/iu }).click();
    await page.locator('[data-scene="159"]').waitFor();

    await resumeScene(255);
    await setCombatStats(38, 'Hacha, Daga');
    assert.equal(await button('Tomar la espada del Príncipe').count(), 0);
    await setCombatStats(38, 'Hacha');
    await button('Tomar la espada del Príncipe').click();
    await button('Tomar la espada del Príncipe').waitFor({ state: 'hidden' });
    await button('Ficha').click();
    assert.equal(await page.getByLabel('Inventario (separado por comas)').inputValue(), 'Hacha, Espada del Príncipe');
    await button('Cerrar').click();
    await resumeScene(260);
    await setCombatStats(20, 'Hacha');
    await combat.getByText('Combate sin arma · −4 de destreza en combate').waitFor();

    await resumeScene(267);
    await setCombatStats(32, 'Hacha');
    await button('Guardar el mensaje').click();
    await button('Guardar la daga de la bolsa').click();
    await page.getByRole('group', { name: 'Hallazgos' }).waitFor({ state: 'hidden' });
    await button('Ficha').click();
    assert.equal(await page.getByLabel('Inventario (separado por comas)').inputValue(), 'Hacha, Mensaje, Daga');
    await gold.fill('7');
    await button('Guardar ficha').click();
    await modal.waitFor({ state: 'hidden' });

    await resumeScene(63);
    await page.evaluate(() => { Math.random = () => .99; });
    await nextRound.click();
    await combat.getByText('Has vencido.').waitFor();
    await page.locator('.choice').click();
    await page.locator('[data-scene="269"]').waitFor();
    await button('Ficha').click();
    assert.equal(await gold.inputValue(), '17');
    await button('Cerrar').click();

    await resumeScene(89);
    await page.evaluate(() => { Math.random = () => .3; });
    await button('Tirar y continuar').click();
    await page.locator('[data-scene="274"]').waitFor();
    await button('Ficha').click();
    assert.equal(await gold.inputValue(), '17');
    assert.equal(await page.getByLabel('Inventario (separado por comas)').inputValue(), 'Mensaje');
    await button('Cerrar').click();

    await resumeScene(226);
    await setCombatStats(18, 'Hacha, Daga, Comida');
    await page.evaluate(() => { Math.random = () => .1; });
    await button('Tirar y continuar').click();
    await page.locator('[data-scene="277"]').waitFor();
    assert.equal(await page.locator('.choice').count(), 0);
    await button('Descartar Daga').click();
    await button('Descartar Daga').waitFor({ state: 'hidden' });
    await page.reload();
    await button('Continuar').click();
    await page.locator('[data-scene="277"] .choice').waitFor();
    await button('Ficha').click();
    assert.equal(await page.getByLabel('Inventario (separado por comas)').inputValue(), 'Hacha, Comida');
    await button('Cerrar').click();

    for (const [id, speaker] of [[282, 'Tú'], [288, 'Oficial']]) {
      await resumeScene(id);
      const message = page.locator('.chat-message');
      await message.getByText(speaker, { exact: true }).waitFor();
      assert.equal(await page.locator('.chat-right').count(), id === 282 ? 1 : 0);
      await button('Escuchar dramatización').click();
      await page.waitForFunction(section => window.kaiPlayed.includes(`/media/scenes/ls-1/${section}-voz-1.mp3`), id);
      await page.locator('.chat-continue').click();
      await page.locator('.choice').waitFor();
    }

    await resumeScene(291);
    await setCombatStats(18, 'Hacha');
    await button('Guardar la daga').click();
    await button('Guardar una lanza').waitFor({ state: 'hidden' });
    await button('Recoger 6 coronas').click();
    await button('Recoger 6 coronas').waitFor({ state: 'hidden' });
    await button('Ficha').click();
    assert.equal(await gold.inputValue(), '23');
    assert.equal(await page.getByLabel('Inventario (separado por comas)').inputValue(), 'Hacha, Daga');
    await button('Cerrar').click();

    for (const [value, destination] of [[.29, 110], [.3, 285]]) {
      await resumeScene(302);
      await page.evaluate(random => { Math.random = () => random; }, value);
      await button('Tirar y continuar').click();
      await page.locator(`[data-scene="${destination}"] img[src$="/${destination}.jpg"]`).evaluate(img => img.decode());
    }

    await resumeScene(307, { backpackLost: false });
    await setCombatStats(18, 'Hacha, Daga');
    await page.getByText('Ermitaño', { exact: true }).waitFor();
    await page.locator('.chat-continue').click();
    await button('Cambiar Daga por el martillo').click();
    await button('Cambiar Daga por el martillo').waitFor({ state: 'hidden' });
    await page.locator('.choice').click();
    await page.locator('[data-scene="213"]').waitFor();
    await button('Ficha').click();
    assert.equal(await page.getByLabel('Inventario (separado por comas)').inputValue(), 'Hacha, Martillo de guerra, Comida');
    await button('Cerrar').click();

    await resumeScene(17);
    await setCombatStats(42, 'Hacha');
    await page.evaluate(() => { Math.random = () => .99; });
    assert.equal(await button('Tirar y continuar').count(), 0);
    await nextRound.click();
    await combat.getByText('Has vencido.').waitFor();
    await page.evaluate(() => { Math.random = () => .15; });
    await button('Tirar y continuar').click();
    await page.locator('[data-scene="274"]').waitFor();

    await resumeScene(136);
    await setCombatStats(32, 'Hacha');
    await page.locator('.chat-continue').click();
    await page.evaluate(() => { Math.random = () => .99; });
    await nextRound.click();
    await combat.getByText('Giak 2 · Resistencia 10').waitFor();
    await nextRound.click();
    await combat.getByText('Has vencido.').waitFor();
    await page.locator('.choice').click();
    await page.locator('[data-scene="313"]').waitFor();
    await button('Ficha').click();
    assert.equal(await stamina.inputValue(), '19');
    await button('Cerrar').click();

    await resumeScene(349);
    await page.getByText('Banedon', { exact: true }).waitFor();
    for (let turn = 0; turn < 6; turn++) await page.locator('.chat-continue').click();
    await page.locator('.choice').click();
    await page.locator('[data-scene="293"]').waitFor();
    await button('Ficha').click();
    assert.match(await page.getByLabel('Inventario (separado por comas)').inputValue(), /Colgante de la Estrella de Cristal/iu);
    await button('Cerrar').click();

    await resumeScene(21, { endurance: 20, swamp: null });
    await page.evaluate(() => { Math.random = () => .1; });
    await button('Buscar tierra firme').click();
    await page.locator('.scene-art img[src$="/21-lodazal.jpg"]').evaluate(img => img.decode());
    await page.reload();
    await button('Continuar').click();
    await page.evaluate(() => { Math.random = () => .1; });
    await button('Intentar librarte del barro').click();
    await page.locator('.scene-art img[src$="/21-hundimiento.jpg"]').evaluate(img => img.decode());
    await button('Hacer un último esfuerzo').click();
    await page.locator('.scene-art img[src$="/21-fin.jpg"]').evaluate(img => img.decode());
    await page.getByText('Tu resistencia llegó a cero.', { exact: true }).waitFor();
    await resumeScene(21, { endurance: 20, swamp: null });
    await page.evaluate(() => { Math.random = () => .1; });
    await button('Buscar tierra firme').click();
    await button('Intentar librarte del barro').click();
    await page.evaluate(() => { Math.random = () => .9; });
    await button('Hacer un último esfuerzo').click();
    await page.locator('[data-scene="312"]').waitFor();

    await resumeScene(36, { endurance: 20 });
    await page.evaluate(() => { Math.random = () => .4; });
    await button('Tirar y continuar').click();
    await page.locator('[data-scene="140"]').waitFor();
    await button('Ficha').click();
    assert.equal(await stamina.inputValue(), '18');
    await button('Cerrar').click();

    await resumeScene(208);
    await setCombatStats(32);
    await page.evaluate(() => { Math.random = () => .99; });
    await nextRound.click();
    await combat.getByText('Has vencido.').waitFor();
    assert.equal(await page.locator('.choice').count(), 2);
    await page.locator('.choice').filter({ hasText: /volver al bosque/i }).click();
    await page.locator('[data-scene="320"]').waitFor();

    await resumeScene(253);
    await setCombatStats(32);
    await page.evaluate(() => { Math.random = () => .99; });
    for (const [enemy, points] of [[2, 23], [3, 22], [4, 21]]) {
      await nextRound.click();
      await combat.getByText(`Lobo fatídico ${enemy} · Resistencia ${points}`).waitFor();
    }
    await nextRound.click();
    await combat.getByText('Has vencido.').waitFor();
    await page.locator('.choice').filter({ hasText: /si los matas a todos/i }).click();
    await page.locator('[data-scene="278"]').waitFor();
    await returnHome();
    assert.equal(await button('Instalar app').count(), 0);
    assert.equal(await main.getByRole('article').count(), 12);
    assert.equal(await page.locator('.topbar nav').evaluate(nav => getComputedStyle(nav).position), 'fixed');
    await button('Ajustes').click();
    assert.equal(await button('Instalar app').count(), 0);
    await button('Cerrar').click();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
    assert.deepEqual(errors, []);
    console.log(`${engine.name()}: acceso personal, reglas, lectura, descarga, reanudación offline y carga de partida.`);
  } finally {
    await browser.close();
  }
}));
