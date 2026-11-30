import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium, devices, webkit } from 'playwright-core';
import { catalog } from '../src/catalog.js';
import { mealCount } from '../src/scene-meals.js';

const url = new URL(process.argv[2] ?? 'http://127.0.0.1:4198/');
const args = process.argv.slice(3);
const campaign = args.includes('--campaign');
const preparationOnly = args.includes('--preparacion');
const readerToolsOnly = args.includes('--reader-tools');
const tiempoBaylonOnly = args.includes('--baylon-sepulcro-tiempo');
const tiempoCryptOnly = args.includes('--camara-tiempo');
const tiempoRoofOnly = args.includes('--azotea-tiempo');
const tiempoNecropolisOnly = args.includes('--necropolis-tiempo');
const tiempoBaylonTombOnly = args.includes('--tumba-baylon-tiempo');
const tiempoBaylonWineOnly = args.includes('--desenlaces-baylon-tiempo');
const tiempoChaosOnly = args.includes('--caos-tolakos-tiempo');
const tiempoLeavingTolakosOnly = args.includes('--salida-tolakos-tiempo');
const tiempoGuakorOnly = args.includes('--rutas-guakor-tiempo');
const tiempoNadaOnly = args.includes('--nada-haagadar-tiempo');
const tiempoHaagadarOnly = args.includes('--accesos-haagadar-tiempo');
const tiempoFinalOnly = args.includes('--desenlaces-tiempo');
const tiempoRamasOnly = args.includes('--ramas-finales-tiempo');
const tiempoContinuacionOnly = args.includes('--continuacion-tiempo');
const torgarAssaultOnly = args.includes('--asedio-torgar');
const torgarTowerOnly = args.includes('--torre-torgar');
const torgarCetzaOnly = args.includes('--cetza-torgar');
const torgarEncountersOnly = args.includes('--encuentros-torgar');
const torgarEndingMediaOnly = args.includes('--medios-final-torgar');
const torgarVariantsMediaOnly = args.includes('--medios-variantes-torgar');
const torgarGuardMediaOnly = args.includes('--medios-guardia-torgar');
const torgarApproachMediaOnly = args.includes('--medios-vado-torgar');
const torgarBreachMediaOnly = args.includes('--medios-asedio-torgar');
const torgarBreachVariantsMediaOnly = args.includes('--medios-alternativas-asedio-torgar');
const torgarAudienceMediaOnly = args.includes('--medios-audiencia-torgar');
const torgarCetzaMediaOnly = args.includes('--medios-cetza-torgar');
const torgarBrolMediaOnly = args.includes('--medios-brol-torgar');
const torgarBrolRoutesOnly = args.includes('--medios-alternativas-brol-torgar');
const torgarChasmMediaOnly = args.includes('--medios-sima-espiritus-torgar');
const torgarTempleMediaOnly = args.includes('--medios-tunel-zigurat-torgar');
const torgarInvocationMediaOnly = args.includes('--medios-invocacion-torgar');
const torgarClearingMediaOnly = args.includes('--medios-calvero-torgar');
const torgarFordTrailMediaOnly = args.includes('--medios-tumulo-vado-torgar');
const torgarPirsiMediaOnly = args.includes('--medios-taberna-torgar');
const torgarCetzaBridgeMediaOnly = args.includes('--medios-puente-cetza-torgar');
const torgarCetzaChargeMediaOnly = args.includes('--medios-carga-cetza-torgar');
const torgarCetzaRescueMediaOnly = args.includes('--medios-rescate-cetza-torgar');
const torgarCetzaStreetsMediaOnly = args.includes('--medios-callejas-cetza-torgar');
const torgarCetzaReservesMediaOnly = args.includes('--medios-reservas-cetza-torgar');
const torgarTaintorMediaOnly = args.includes('--medios-taintor-torgar');
const torgarMarshMediaOnly = args.includes('--medios-cienaga-torgar');
const torgarTorgMediaOnly = args.includes('--medios-rio-torg');
const torgarRavineMediaOnly = args.includes('--medios-garganta-torgar');
const torgarCacheMediaOnly = args.includes('--medios-todos-torgar');
const torgarMediaOnly = torgarEndingMediaOnly || torgarVariantsMediaOnly || torgarGuardMediaOnly ||
  torgarApproachMediaOnly || torgarBreachMediaOnly || torgarBreachVariantsMediaOnly || torgarAudienceMediaOnly || torgarCetzaMediaOnly || torgarBrolMediaOnly || torgarBrolRoutesOnly || torgarChasmMediaOnly || torgarTempleMediaOnly ||
  torgarInvocationMediaOnly || torgarClearingMediaOnly || torgarFordTrailMediaOnly || torgarPirsiMediaOnly || torgarCetzaBridgeMediaOnly ||
  torgarCetzaChargeMediaOnly || torgarCetzaRescueMediaOnly || torgarCetzaStreetsMediaOnly || torgarCetzaReservesMediaOnly ||
  torgarTaintorMediaOnly || torgarMarshMediaOnly || torgarTorgMediaOnly || torgarRavineMediaOnly || torgarCacheMediaOnly;
const numbers = args.filter(arg => !['--webkit', '--chromium', '--campaign', '--preparacion', '--reader-tools',
  '--asedio-torgar', '--torre-torgar', '--cetza-torgar', '--encuentros-torgar', '--medios-final-torgar',
  '--medios-variantes-torgar', '--medios-guardia-torgar', '--medios-vado-torgar', '--medios-asedio-torgar',
  '--medios-alternativas-asedio-torgar', '--medios-audiencia-torgar', '--medios-cetza-torgar', '--medios-brol-torgar', '--medios-alternativas-brol-torgar', '--medios-sima-espiritus-torgar', '--medios-tunel-zigurat-torgar',
  '--medios-invocacion-torgar', '--medios-calvero-torgar', '--medios-tumulo-vado-torgar', '--medios-taberna-torgar',
  '--medios-puente-cetza-torgar', '--medios-carga-cetza-torgar', '--medios-rescate-cetza-torgar',
  '--medios-callejas-cetza-torgar', '--medios-reservas-cetza-torgar', '--medios-taintor-torgar', '--medios-cienaga-torgar',
  '--medios-rio-torg', '--medios-garganta-torgar', '--medios-todos-torgar', '--baylon-sepulcro-tiempo',
  '--camara-tiempo', '--azotea-tiempo', '--necropolis-tiempo', '--tumba-baylon-tiempo',
  '--desenlaces-baylon-tiempo', '--caos-tolakos-tiempo', '--salida-tolakos-tiempo', '--rutas-guakor-tiempo', '--nada-haagadar-tiempo', '--accesos-haagadar-tiempo', '--desenlaces-tiempo', '--ramas-finales-tiempo', '--continuacion-tiempo'].includes(arg)).map(Number);
const books = numbers.length ? catalog.filter(book => numbers.includes(book.number)) : catalog;
assert.ok(numbers.every(number => books.some(book => book.number === number)), 'Número de volumen inválido.');
if (campaign) assert.deepEqual(books.map(book => book.number), [1, 2, 3, 4]);
if (readerToolsOnly) assert.deepEqual(books.map(book => book.number), [1]);
if (torgarAssaultOnly || torgarTowerOnly || torgarCetzaOnly || torgarEncountersOnly || torgarMediaOnly) {
  assert.deepEqual(books.map(book => book.number), [10]);
}
if (tiempoBaylonOnly || tiempoCryptOnly || tiempoRoofOnly || tiempoNecropolisOnly || tiempoBaylonTombOnly || tiempoBaylonWineOnly || tiempoChaosOnly || tiempoLeavingTolakosOnly || tiempoGuakorOnly || tiempoNadaOnly || tiempoHaagadarOnly || tiempoFinalOnly || tiempoRamasOnly) assert.deepEqual(books.map(book => book.number), [11]);
if (tiempoContinuacionOnly) assert.deepEqual(books.map(book => book.number), [11, 12]);
const local = ['localhost', '127.0.0.1'].includes(url.hostname);
const downloadTimeout = local ? 120000 : 300000;
const key = local ? 'x'.repeat(43) : (await readFile('.private/kai-access-key.txt', 'utf8')).trim();
const archives = local ? new Map(await Promise.all(books.map(async book =>
  [`/${book.id}`, await readFile(`.private/books/${book.download.split('/').at(-1)}`)]))) : null;
const profiles = [[chromium, devices['Pixel 7'], { channel:
  process.env.KAI_BROWSER_CHANNEL ?? (process.platform === 'win32' ? 'msedge' : 'chromium') }]];
if (!args.includes('--chromium') && (!local || args.includes('--webkit'))) profiles.push([webkit, devices['iPhone 15'], {}]);

const pageDirection = /\b(?:p[aá]gina|secci[oó]n|apartado)\s+\d+|\b(?:pasa|ve|dir[ií]gete|contin[uú]a)\s+(?:al|a la)\s+(?:n[uú]mero\s+)?\d+\b/iu;
const equipmentCounts = [0, 2, 2, 6, 4, 5, 5, 5, 5, 5, 6, 6];

await Promise.all(profiles.map(async ([engine, device, launch]) => {
  const browser = await engine.launch(launch);
  try {
    const context = await browser.newContext(device);
    if (local && engine === webkit) await context.addInitScript(({ entries, key }) => {
      const fetchFromBrowser = window.fetch.bind(window);
      const archives = new Map(entries);
      window.fetch = (resource, options) => {
        if (!(resource instanceof URL) || !resource.hostname.endsWith('.on.aws')) return fetchFromBrowser(resource, options);
        if (options?.headers?.['x-kai-key'] !== key) return Promise.resolve(new Response(null, { status: 401 }));
        const encoded = archives.get(resource.pathname);
        const body = encoded ? Uint8Array.from(atob(encoded), char => char.charCodeAt(0)) : 'OK';
        return Promise.resolve(new Response(body));
      };
    }, { entries: [...archives].map(([path, buffer]) => [path, buffer.toString('base64')]), key });
    else if (local) await context.route('https://*.lambda-url.*.on.aws/**', route => {
      const request = route.request();
      const headers = { 'Access-Control-Allow-Origin': url.origin, 'Access-Control-Allow-Headers': 'x-kai-key', 'Access-Control-Allow-Methods': 'GET' };
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
      if (request.headers()['x-kai-key'] !== key) return route.fulfill({ status: 401, headers });
      return route.fulfill({ status: 200, headers, body: archives.get(new URL(request.url()).pathname) ?? 'OK' });
    });

    if (tiempoNadaOnly || tiempoHaagadarOnly || tiempoFinalOnly || tiempoRamasOnly) await context.addInitScript(() => {
      window.playedSceneAudio = new Set();
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function (...args) {
        const recordPlayback = () => {
          if (this.currentTime <= 0 || this.paused) return;
          window.playedSceneAudio.add(this.src);
          this.removeEventListener('timeupdate', recordPlayback);
        };
        this.addEventListener('timeupdate', recordPlayback);
        return play.apply(this, args);
      };
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(25000);
    const button = (name, parent = page) => parent.getByRole('button', { name, exact: true });
    const heading = name => page.getByRole('heading', { name, exact: true });
    const scene = id => page.locator(`[data-scene="${id}"]`);
    const dialogue = page.locator('.chat-continue');
    const getRun = id => page.evaluate(async id => (await import('./src/storage.js')).load('runs', id), id);
    const assertNoPage = async () => assert.doesNotMatch(await page.getByRole('main').innerText(), pageDirection);
    let priorDisciplines = [];

    async function readDialogue() {
      while (await dialogue.count()) {
        const messages = await page.locator('.chat-message').count();
        await dialogue.click();
        await page.waitForFunction(previous => !document.querySelector('.chat-continue') ||
          document.querySelectorAll('.chat-message').length > previous, messages);
      }
    }

    async function assertOriginalSceneMedia(volume, section, { effect = true, visible = true } = {}) {
      const base = `media/scenes/${volume}/${section}`;
      if (visible) await scene(section).locator(`.scene-art img[src="${base}.jpg"]`).waitFor();
      const readable = await page.evaluate(async ({ base, effect }) => {
        const image = new Image();
        image.src = `${base}.jpg`;
        await image.decode();
        if (image.naturalWidth < 1200) return false;
        const tracks = effect ? ['ambient', 'music', 'effect'] : ['ambient', 'music'];
        const responses = await Promise.all(tracks.map(kind => fetch(`${base}-${kind}.mp3`)));
        if (responses.some(response => !response.ok || response.headers.get('Content-Type') !== 'audio/mpeg')) return false;
        const encoded = await Promise.all(responses.map(response => response.arrayBuffer()));
        const OfflineDecoder = window.OfflineAudioContext ?? window.webkitOfflineAudioContext;
        const AudioDecoder = window.AudioContext ?? window.webkitAudioContext;
        // Some WebKit test builds omit Web Audio. Chromium still exercises the decoder.
        if (!OfflineDecoder && !AudioDecoder) return encoded.every(track => track.byteLength > 1024);
        const decoder = OfflineDecoder ? new OfflineDecoder(1, 22050, 22050) : new AudioDecoder();
        try {
          const buffers = await Promise.all(encoded.map(track => decoder.decodeAudioData(track)));
          return buffers.every(buffer => buffer.duration > 1 && buffer.getChannelData(0).some(sample => Math.abs(sample) > .01));
        } finally {
          if (!OfflineDecoder) await decoder.close();
        }
      }, { base, effect });
      assert.ok(readable, `Faltan recursos del volumen ${volume} en la sección ${section}.`);
    }

    async function reopenSavedSection(book, section) {
      await page.reload();
      await button(`Opciones de ${book.title}`).click();
      await button('Continuar', page.getByRole('dialog')).click();
      await scene(section).waitFor();
    }

    async function restoreOfflineRun(book, saved) {
      await page.evaluate(async ({ id, saved }) => {
        const { save } = await import('./src/storage.js');
        await save('runs', id, saved);
      }, { id: book.id, saved });
      await reopenSavedSection(book, saved.scene);
    }

    async function followSavedChoice(book, choice, section, media) {
      const before = await getRun(book.id);
      await choice.click();
      await assertOriginalSceneMedia(book.id, section, media);
      const after = await getRun(book.id);
      const fields = ['endurance', 'initialEndurance', 'combatSkill', 'gold', 'inventory', 'disciplines', 'magnakaiMasteries', 'notes'];
      for (const field of fields) assert.deepEqual(after[field], before[field], `${book.title}, sección ${section}, ${field}`);
      assert.equal(after.turn, before.turn + 1);
      await reopenSavedSection(book, section);
      assert.deepEqual(await getRun(book.id), after);
    }

    const activate = new URL(url);
    activate.hash = `acceso=${key}`;
    await page.goto(activate.href);
    await page.getByText('Biblioteca personal activada.', { exact: true }).waitFor();

    async function enterStory(book, sixthSense = false) {
      await heading('Introducción').waitFor({ timeout: local ? 25000 : 90000 });
      assert.ok((await page.locator('.story-text').innerText()).trim(), book.title);
      await assertNoPage();
      await page.evaluate(huida => {
        let first = true;
        Math.random = () => {
          if (huida && first) { first = false; return .65; }
          return 0;
        };
      }, book.number === 1);
      await button('Preparar personaje').click();
      await heading('Prepara tu personaje').waitFor();
      const disciplines = page.locator('input[name="discipline"]');
      assert.equal(await disciplines.count(), 10, book.title);
      assert.equal(await page.locator('.discipline-card details').count(), 10, book.title);
      assert.equal(await page.locator('.character-setup input[type="number"], .character-setup input[name="inventory"]').count(), 0, book.title);
      const values = await disciplines.evaluateAll(items => items.map(item => item.value));
      const inherits = campaign && book.number > 1;
      const count = inherits ? priorDisciplines.length + 1 : book.number <= 5 ? 5 : 3;
      if (inherits) await page.getByRole('checkbox', { name: 'Conservar las disciplinas de la aventura anterior' }).check();
      const preferred = book.number > 5 ? values.filter(name => /^(?:Maestría en el Manejo de Armas|Arte de Cazar|Sentido de Orientación)$/iu.test(name)) :
        values.filter(name => sixthSense ? /^Sexto sentido$/iu.test(name) : false);
      const inherited = inherits ? await disciplines.evaluateAll(items => items.filter(item => item.checked && item.disabled).map(item => item.value)) : [];
      assert.equal(inherited.length, inherits ? priorDisciplines.length : 0);
      const picked = [...new Set([...inherited, ...preferred, ...values.filter(name => !/^Sexto sentido$/iu.test(name))])].slice(0, count);
      assert.equal(picked.length, count);
      for (const name of picked.filter(name => !inherited.includes(name))) await page.getByRole('checkbox', { name, exact: true }).check();
      assert.equal(await page.locator('input[name="discipline"]:disabled').count(), 10 - count + inherited.length);
      if (book.number > 5) {
        await button('Comenzar aventura').click();
        assert.equal(await heading('Prepara tu personaje').count(), 1);
        for (const name of ['Lanza', 'Daga', 'Arco']) {
          await page.locator('input[name="magnakaiWeapon"]').filter({ visible: true }).and(page.getByRole('checkbox', { name, exact: true })).check();
        }
      }
      const gear = page.locator('input[name="gear"]');
      const items = await gear.evaluateAll(options => options.map((option, index) => ({ index, weapon: option.parentElement.textContent.includes(' · arma') })));
      // Fuego empieza sin arma en esta prueba. Los demás eligen provisiones primero.
      const supplies = items.filter(item => !item.weapon);
      const selected = [...supplies, ...items.filter(item => item.weapon).slice(0, 2)].slice(0, equipmentCounts[book.number - 1]);
      assert.equal(selected.length, equipmentCounts[book.number - 1], book.title);
      for (const item of selected) await gear.nth(item.index).check();
      if (book.number === 1) {
        await page.locator('[data-starting-item]').filter({ hasText: 'Poción curativa' }).waitFor();
      }
      await page.evaluate(() => { Math.random = () => 0; });
      await button('Comenzar aventura').click();
      await scene(1).waitFor();
      await readDialogue();
      const run = await getRun(book.id);
      assert.equal(run.turn, 0, book.title);
      assert.deepEqual(new Set(run.disciplines), new Set(picked), book.title);
      assert.equal(run.combatSkill, book.number <= 5 ? 10 : 11, book.title);
      assert.ok(run.endurance >= (book.number <= 5 ? 20 : 22), book.title);
      assert.ok(run.inventory.length, book.title);
      if (book.number === 1) assert.ok(run.inventory.includes('Poción curativa'));
      if (book.number > 5) assert.deepEqual(new Set(run.magnakaiMasteries), new Set(['Lanza', 'Daga', 'Arco']));
      await assertNoPage();
      return run;
    }

    async function reopenOffline(book, section) {
      await button('Guardar sin conexión').click();
      await page.getByText('Libro disponible sin conexión.', { exact: true }).waitFor({ timeout: downloadTimeout });
      const saved = await getRun(book.id);
      await context.setOffline(true);
      await page.reload();
      if (book.number === 5) await button('Continuar', page.locator('.mobile-home')).click();
      else {
        await button(`Opciones de ${book.title}`).click();
        await button('Continuar', page.getByRole('dialog')).click();
      }
      await scene(section).waitFor();
      assert.deepEqual(await getRun(book.id), saved, book.title);
      const mediaAvailable = await page.evaluate(async ({ image, ambience, music }) => {
        const resources = await Promise.all([image, ambience, music].map(path => fetch(path)));
        return resources.every(response => response.ok && /^(image|audio)\//u.test(response.headers.get('Content-Type')));
      }, book);
      assert.ok(mediaAvailable, `Faltan recursos base sin conexión en ${book.title}.`);
    }

    async function checkTorgarAssault(book, run, verifyVariantMedia = false) {
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const skills = ['Arte de Cazar', 'Invisibilidad', 'Sentido de Orientación', 'Adivinación', 'Concentración', 'Maestría en el Manejo de Armas', 'Medicina'];
      const fixture = { ...run, combatSkill: 40, initialEndurance: 35, endurance: 35 };
      const picturedVariants = new Set([2, 32, 57, 106, 138, 149, 199, 207, 212, 221, 253, 318]);
      async function go(choice, destination) {
        const prior = await getRun(book.id);
        await choice.click();
        await scene(destination).waitFor();
        if (verifyVariantMedia && picturedVariants.has(destination)) {
          await assertOriginalSceneMedia(book.id, destination, { effect: destination !== 2 && destination !== 207 });
        }
        const arrival = await getRun(book.id);
        assert.equal(arrival.turn, prior.turn + 1);
        return arrival;
      }
      async function roll(snapshot, label, value, destination, total, loss = 0) {
        await restoreOfflineRun(book, snapshot);
        await readDialogue();
        assert.equal(await choices.count(), 0);
        await page.evaluate(number => { Math.random = () => number; }, value);
        const arrival = await go(button(label), destination);
        assert.equal(arrival.last.roll, total);
        assert.equal(arrival.endurance, snapshot.endurance - loss);
        await reopenSavedSection(book, destination);
        assert.deepEqual(await getRun(book.id), arrival);
        return arrival;
      }
      async function win(destination) {
        await round.waitFor();
        await page.evaluate(() => { Math.random = () => .99; });
        for (let count = 0; count < 8 && await round.count(); count++) {
          await round.click();
          await page.locator('main:not([inert])').waitFor();
        }
        assert.equal((await getRun(book.id)).bookCombat.enemyEndurance, 0);
        return go(choices.first(), destination);
      }

      await restoreOfflineRun(book, { ...fixture, scene: '84', inventory: ['Espada', '7 Comidas'], disciplines: [] });
      await go(choices.first(), 146);
      assert.equal(await button('Guardar truchas para 2 Comidas').count(), 0);
      await button('Guardar trucha para una Comida').click();
      await page.locator('.item-gain').filter({ hasText: 'Comida' }).waitFor();
      assert.deepEqual((await getRun(book.id)).inventory, ['Espada', '8 Comidas']);
      await reopenSavedSection(book, 146);
      assert.equal(await button('Guardar trucha para una Comida').count(), 0);
      await go(choices.first(), 335);
      await button('Comer una ración').click();
      await choices.first().waitFor();
      await go(choices.first(), 125);
      const bridge = await go(choices.first(), 140);
      assert.deepEqual(bridge.inventory, ['Espada', '7 Comidas']);
      await button('Comer una ración').click();
      await choices.first().waitFor();
      const fedBridge = await getRun(book.id);
      await go(button('Ocultarte bajo el puente'), 322);
      const unattended = await go(choices.first(), 179);
      await restoreOfflineRun(book, fedBridge);
      await go(button('Esperar a los jinetes'), 122);
      await readDialogue();
      assert.equal(await choices.count(), 3);
      await go(choices.first(), 82);
      await go(choices.first(), 6);

      for (const [disciplines, destination, count] of [[skills.slice(0, 5), 122, 2], [skills.slice(0, 6), 12, 1]]) {
        await restoreOfflineRun(book, { ...bridge, disciplines });
        await button('Cazar para comer').click();
        await choices.first().waitFor();
        assert.equal(await choices.count(), count);
        await go(choices.first(), destination);
      }
      await go(choices.first(), 61);
      const escorted = await go(choices.first(), 6);
      const priorTalestria = await getRun('ls-8');
      if (priorTalestria) await page.evaluate(async () => (await import('./src/storage.js')).remove('runs', 'ls-8'));
      await restoreOfflineRun(book, { ...escorted, torgarTalestria: null });
      const friend = await go(button('Ya visitaste Talestria'), 45);
      assert.equal(friend.torgarTalestria, true);
      await restoreOfflineRun(book, { ...unattended, torgarTalestria: friend.torgarTalestria });
      assert.equal(await choices.count(), 1);
      await go(button('Reconocer a Adamas'), 45);
      await restoreOfflineRun(book, { ...unattended, torgarTalestria: null });
      const meeting = await go(button('Nunca estuviste en Talestria'), 346);
      assert.equal(meeting.torgarTalestria, false);
      for (const [disciplines, destination] of [[[], 64], [['Pantalla Psíquica'], 262]]) {
        await restoreOfflineRun(book, { ...meeting, disciplines });
        await readDialogue();
        await go(button('Decir que viajas en misión secreta'), 158);
        await readDialogue();
        const reply = await go(choices.first(), destination);
        assert.equal(reply.endurance, meeting.endurance - (destination === 64 ? 5 : 0));
        await go(choices.first(), 290);
      }
      await restoreOfflineRun(book, { ...meeting, disciplines: skills });
      await readDialogue();
      assert.equal(await choices.count(), 1);
      await go(button('Examinar las intenciones de Adamas'), 86);
      await go(choices.first(), 290);
      await readDialogue();
      await go(choices.first(), 127);
      await readDialogue();
      await go(choices.first(), 120);
      await go(choices.first(), 78);
      await readDialogue();
      const divined = await go(choices.first(), 14);
      const charging = await go(choices.first(), 330);
      await roll({ ...charging, disciplines: [] }, 'Correr hacia la puerta', .15, 243, 1, charging.endurance);
      await roll(charging, 'Correr hacia la puerta · +4', .35, 99, 7, 4);
      await roll({ ...charging, tableRoll: 4 }, 'Resolver la tirada guardada · +4', .05, 184, 8);
      const gate = await go(choices.first(), 301);
      await restoreOfflineRun(book, divined);
      const adamas = await go(choices.last(), 212);
      const down = await roll(adamas, 'Resolver la carrera de Adamas', .45, 221, 4);
      const terminal = await go(choices.last(), 207);
      assert.equal(terminal.endurance, 0);
      if (verifyVariantMedia) {
        await reopenSavedSection(book, 207);
        assert.deepEqual(await getRun(book.id), terminal);
      }
      await restoreOfflineRun(book, down);
      await go(choices.first(), 138);
      await go(choices.first(), 301);
      await roll(adamas, 'Resolver la carrera de Adamas', .55, 32, 5);
      await go(choices.first(), 301);

      await restoreOfflineRun(book, { ...gate, disciplines: [], inventory: ['Espada'] });
      await go(choices.first(), 273);
      await go(choices.first(), 57);
      await go(choices.first(), 106);
      const burned = await go(choices.first(), 253);
      assert.equal(burned.endurance, gate.endurance - 5);
      await go(choices.first(), 318);
      await win(332);
      await restoreOfflineRun(book, { ...gate, inventory: ['Espada', 'Arco', 'Carcaj', '2 Flechas'] });
      await go(choices.first(), 273);
      const spheres = await go(choices.first(), 22);
      const aiming = await go(button('Apuntar con el arco a una esfera'), 293);
      const miss = await roll(aiming, 'Disparar a la esfera · +5', .25, 149, 7);
      assert.deepEqual(miss.inventory, ['Espada', 'Arco', 'Carcaj', '1 Flecha']);
      await go(choices.first(), 106);
      const concentrated = await go(choices.first(), 2);
      assert.equal(concentrated.endurance, gate.endurance);
      await win(332);
      const hit = await roll(aiming, 'Disparar a la esfera · +5', .35, 164, 8);
      assert.deepEqual(hit.inventory, miss.inventory);
      const stairs = await go(choices.first(), 332);
      await roll(stairs, 'Bajar por la escalera · +3', .35, 348, 6);
      await win(177);
      await roll(stairs, 'Bajar por la escalera · +3', .45, 47, 7);
      await go(choices.first(), 285);
      await restoreOfflineRun(book, { ...spheres, inventory: ['Espada', 'Arco', 'Carcaj', '0 Flechas'] });
      assert.equal(await choices.count(), 1);
      await go(choices.first(), 199);
      await go(choices.first(), 106);

      await page.evaluate(async () => {
        const { save } = await import('./src/storage.js');
        await save('runs', 'ls-8', { scene: '350', phase: 'story', endurance: 10, turn: 100 });
      });
      await restoreOfflineRun(book, { ...escorted, torgarTalestria: null });
      assert.equal((await getRun(book.id)).torgarTalestria, true);
      assert.equal(await choices.count(), 1);
      await go(button('Reconocer a Adamas'), 45);
      await page.evaluate(async previous => {
        const { remove, save } = await import('./src/storage.js');
        if (previous) await save('runs', 'ls-8', previous);
        else await remove('runs', 'ls-8');
      }, priorTalestria);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarTower(book, run) {
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const fixture = { ...run, scene: '285', combatSkill: 48, initialEndurance: 35, endurance: 35,
        disciplines: [], inventory: ['Espada'], torgarDanarg: null };

      async function go(choice, destination) {
        await readDialogue();
        const prior = await getRun(book.id);
        await choice.click();
        await scene(destination).waitFor();
        const run = await getRun(book.id);
        assert.equal(run.turn, prior.turn + 1);
        return run;
      }

      await restoreOfflineRun(book, { ...fixture, scene: '177', gold: 42 });
      await button('Guardar la Llave Negra').click();
      await page.locator('.item-gain').filter({ hasText: 'Llave Negra' }).waitFor();
      await button('Recoger 8 coronas').click();
      await page.locator('.item-gain').filter({ hasText: /corona/i }).first().waitFor();
      await button('Guardar la Daga').click();
      await page.locator('.item-gain').filter({ hasText: 'Daga' }).waitFor();
      const keyed = await go(choices.first(), 285);
      assert.equal(keyed.gold, 50);
      assert.deepEqual(keyed.inventory, ['Espada', 'Llave Negra', 'Daga']);
      await go(button('Abrir con la Llave Negra'), 80);
      const recognized = await go(button('Ya visitaste el Danarg'), 260);
      assert.equal(recognized.torgarDanarg, true);
      await go(choices.first(), 278);
      await go(choices.first(), 307);
      const stairs = await go(choices.first(), 88);
      await go(choices.first(), 52);
      await go(button('Permanecer inmóvil'), 136);
      await go(choices.first(), 230);

      await restoreOfflineRun(book, { ...keyed, inventory: ['Espada', 'Llave de Hueso'], torgarDanarg: false });
      await go(button('Abrir con la Llave de Hueso'), 219);
      assert.equal(await choices.count(), 1);
      const cell = await go(button('Examinar la celda'), 114);
      assert.equal((await go(choices.last(), 189)).endurance, 0);
      await restoreOfflineRun(book, cell);
      await go(choices.first(), 269);
      await go(choices.last(), 337);
      await go(choices.first(), 69);
      await go(choices.first(), 88);

      await restoreOfflineRun(book, fixture);
      const locked = await go(choices.first(), 130);
      assert.equal((await go(choices.first(), 17)).endurance, 0);
      await restoreOfflineRun(book, { ...locked, disciplines: ['Concentración'], inventory: ['Daga'] });
      assert.equal((await go(button('Abrir con Concentración'), 328)).inventory[0], 'Daga');
      assert.equal((await go(button('Nunca estuviste en el Danarg'), 114)).torgarDanarg, false);
      for (const [daggers, kept] of [[['Daga', 'Daga de Vashna'], ['Daga de Vashna']], [['Daga de Vashna'], []]]) {
        await restoreOfflineRun(book, { ...locked, inventory: ['Espada', ...daggers], torgarDanarg: true });
        const forced = await go(button('Forzar la cerradura con la Daga'), 142);
        assert.deepEqual(forced.inventory, ['Espada', ...kept]);
        await reopenSavedSection(book, 142);
        assert.deepEqual(await getRun(book.id), forced);
        await go(button('Reconocer a Paido'), 260);
      }

      await restoreOfflineRun(book, { ...stairs, disciplines: ['Adivinación'] });
      await go(choices.first(), 299);
      await go(choices.first(), 136);
      await go(choices.first(), 230);
      const recovery = await go(choices.first(), 100);
      for (const [choiceIndex, route] of [[0, [249, 238]], [1, [160, 5, 40]], [2, [201, 5, 40]]]) {
        await restoreOfflineRun(book, recovery);
        await go(choices.nth(choiceIndex), route[0]);
        for (const destination of route.slice(1)) await go(choices.first(), destination);
        await go(choices.first(), 196);
        await go(choices.first(), 350);
        await readDialogue();
        assert.ok(await page.getByRole('button', { name: /Prisioneros del tiempo/iu }).count());
      }

      for (const [inventory, action, destination, enemyEndurance] of [
        [['Espada', 'Arco', 'Carcaj', '1 Flecha'], 'Disparar al jefe Drakkar', 109, 45],
        [['Espada', 'Arco', 'Carcaj', '0 Flechas'], 'Empuñar un arma de mano', 320, 48]
      ]) {
        await restoreOfflineRun(book, { ...stairs, inventory });
        await go(choices.first(), 52);
        const arrived = await go(button(action), destination);
        assert.deepEqual(arrived.inventory, ['Espada', 'Arco', 'Carcaj', '0 Flechas']);
        await readDialogue();
        await round.waitFor();
        assert.match(await page.locator('main').innerText(), new RegExp('Caballeros de la Muerte', 'iu'));
        await page.evaluate(() => { Math.random = () => .99; });
        await round.click();
        await page.locator('main:not([inert])').waitFor();
        const fighting = await getRun(book.id);
        assert.equal(fighting.bookCombat.enemyEndurance + fighting.bookCombat.last.dealt, enemyEndurance);
        await reopenSavedSection(book, destination);
        assert.deepEqual(await getRun(book.id), fighting);
        await page.evaluate(() => { Math.random = () => .99; });
        for (let count = 0; count < 8 && await round.count(); count++) {
          await round.click();
          await page.locator('main:not([inert])').waitFor();
        }
        assert.equal((await getRun(book.id)).bookCombat.enemyEndurance, 0);
        await go(choices.first(), 162);
        await go(choices.first(), 230);
      }

      const previousJungla = await getRun('ls-8');
      await page.evaluate(async () => {
        const { save } = await import('./src/storage.js');
        await save('runs', 'ls-8', { scene: '350', phase: 'story', endurance: 10, turn: 100 });
      });
      await restoreOfflineRun(book, { ...keyed, inventory: ['Llave de Hueso', 'Llave Negra'] });
      assert.equal((await getRun(book.id)).torgarDanarg, true);
      assert.equal(await choices.count(), 2);
      await go(button('Abrir con la Llave de Hueso'), 219);
      assert.equal(await choices.count(), 1);
      await go(button('Reconocer a Paido'), 260);
      await page.evaluate(async previous => {
        const { remove, save } = await import('./src/storage.js');
        if (previous) await save('runs', 'ls-8', previous);
        else await remove('runs', 'ls-8');
      }, previousJungla);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarCetza(book, run, verifyMedia = false) {
      const newMedia = new Set([4, 11, 110, 113, 126, 229, 300, 321]);
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const fixture = { ...run, combatSkill: 40, initialEndurance: 60, endurance: 60, disciplines: [], inventory: ['Espada'] };

      async function go(choice, destination) {
        await readDialogue();
        await choice.click();
        await scene(destination).waitFor();
        if (verifyMedia && newMedia.has(destination)) {
          await assertOriginalSceneMedia(book.id, destination, { effect: ![4, 300].includes(destination) });
        }
        return getRun(book.id);
      }

      async function fight(action = round, value = .99) {
        await readDialogue();
        await page.evaluate(number => { Math.random = () => number; }, value);
        await action.click();
        await page.locator('main:not([inert])').waitFor();
        return getRun(book.id);
      }

      for (const entry of ['9', '73', '272']) {
        for (const [inventory, destination] of [[['Sommerswerd'], 113], [['Espada'], 126]]) {
          await restoreOfflineRun(book, { ...fixture, scene: entry, inventory });
          await readDialogue();
          assert.equal(await choices.count(), 1);
          await go(choices.first(), destination);
        }
      }

      const baron = { ...fixture, scene: '113', inventory: verifyMedia ? ['Sommerswerd', '1 Comida'] : ['Sommerswerd'],
        disciplines: ['Acometida Psíquica'] };
      await restoreOfflineRun(book, baron);
      const first = await fight(round, .55);
      assert.equal(first.bookCombat.last.difference, 8);
      assert.equal(await choices.count(), 0);
      const second = await fight(button('Usar Acometida Psíquica · −2 de resistencia'), .55);
      assert.equal(second.bookCombat.last.difference, 12);
      assert.equal(second.endurance, first.endurance - second.bookCombat.last.received);
      assert.equal(await choices.count(), 0);
      const third = await fight(round, .55);
      assert.equal(third.bookCombat.round, 3);
      await reopenSavedSection(book, 113);
      assert.deepEqual(await getRun(book.id), third);
      await go(choices.first(), 229);
      await go(choices.first(), 321);
      await go(choices.first(), 110);
      await go(choices.first(), 300);
      const ridge = await go(choices.first(), 4);
      if (verifyMedia) await checkTorgarBrolMedia(book, ridge);

      await restoreOfflineRun(book, { ...baron, combatSkill: 55 });
      for (let count = 0; count < 8 && (await getRun(book.id)).bookCombat?.enemyEndurance !== 0; count++) await fight();
      assert.equal((await getRun(book.id)).bookCombat.enemyEndurance, 0);
      await go(choices.first(), 300);

      const krorn = { ...fixture, scene: '126', inventory: ['Espada', 'Maza', 'Daga de Vashna'] };
      await restoreOfflineRun(book, krorn);
      const fighting = await fight(round, .15);
      assert.equal(fighting.scene, '126');
      assert.equal(fighting.bookCombat.current, 0);
      for (const [previousRounds, destination] of [[3, 11], [4, 321]]) {
        await restoreOfflineRun(book, { ...fighting, bookCombat: { ...fighting.bookCombat, round: previousRounds, enemyEndurance: 1 } });
        await fight();
        await scene(destination).waitFor();
        if (verifyMedia) await assertOriginalSceneMedia(book.id, destination);
      }

      await restoreOfflineRun(book, { ...fighting, bookCombat: { ...fighting.bookCombat, round: 3, enemyEndurance: 1 },
        disciplines: ['Arte de Cazar'] });
      await fight();
      await scene(11).waitFor();
      await readDialogue();
      assert.equal(await button('Descartar Daga de Vashna').count(), 0);
      await button('Descartar Espada').click();
      await page.locator('.item-loss').filter({ hasText: 'Espada' }).waitFor();
      const axe = await getRun(book.id);
      assert.deepEqual(axe.inventory, ['Maza', 'Daga de Vashna']);
      await reopenSavedSection(book, 11);
      assert.deepEqual(await getRun(book.id), axe);
      for (const [number, destination, loss] of [[1, 310, 8], [2, 229, 0]]) {
        await restoreOfflineRun(book, axe);
        await page.evaluate(value => { Math.random = () => (value + .5) / 10; }, number);
        const result = await go(button('Esquivar el hacha de Shinzar · +2'), destination);
        assert.equal(result.last.roll, number + 2);
        assert.equal(result.endurance, axe.endurance - loss);
      }
      await restoreOfflineRun(book, { ...fighting, bookCombat: { ...fighting.bookCombat, round: 3, enemyEndurance: 1 },
        inventory: ['Espada', 'Daga de Vashna'] });
      assert.deepEqual((await fight()).inventory, ['Daga de Vashna']);
      await scene(11).waitFor();

      for (const [section, disciplines, expected, nextDifference] of [
        [28, [], 8, 11], [28, ['Arte de Cazar'], 11, 11], [245, [], 21, 21]
      ]) {
        await restoreOfflineRun(book, { ...fixture, scene: String(section), disciplines });
        assert.equal((await fight(round, .15)).bookCombat.last.difference, expected);
        const ciqualis = await fight(round, .15);
        assert.equal(ciqualis.scene, String(section));
        assert.equal(ciqualis.bookCombat.last.difference, nextDifference);
        for (const [previousRounds, destination, loss] of [[3, 169, 0], [4, 309, 2]]) {
          await restoreOfflineRun(book, { ...ciqualis, bookCombat: { ...ciqualis.bookCombat, round: previousRounds, enemyEndurance: 1 } });
          const result = await fight();
          await scene(destination).waitFor();
          assert.equal(result.endurance, ciqualis.endurance - loss - result.bookCombat.last.received);
          await go(choices.first(), 226);
        }
      }
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarEncounters(book, run) {
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const surge = button('Usar Acometida Psíquica · −2 de resistencia');
      const fixture = { ...run, combatSkill: 41, initialEndurance: 60, endurance: 60, disciplines: [], inventory: ['Espada'] };

      async function go(choice, destination) {
        await readDialogue();
        await choice.click();
        await scene(destination).waitFor();
        return getRun(book.id);
      }

      async function strike(action = round, value = .99) {
        await readDialogue();
        await page.evaluate(number => { Math.random = () => number; }, value);
        await action.click();
        await page.locator('main:not([inert])').waitFor();
        return getRun(book.id);
      }

      async function win(destination, combatants = 1) {
        await readDialogue();
        for (let count = 0; count < 12 && await round.count(); count++) await strike();
        const result = await getRun(book.id);
        assert.equal(result.bookCombat.current, combatants);
        assert.equal(result.bookCombat.enemyEndurance, 0);
        return go(choices.first(), destination);
      }

      const shore = { ...fixture, scene: '59', inventory: ['Espada', 'Arco', 'Carcaj', '1 Flecha', '1 Comida'] };
      await restoreOfflineRun(book, { ...shore, inventory: ['Espada'] });
      await button('Seguir sin comer (−3 resistencia)').click();
      await choices.first().waitFor();
      assert.equal((await getRun(book.id)).endurance, shore.endurance - 3);
      await restoreOfflineRun(book, shore);
      await button('Comer una ración').click();
      await button('Disparar al Bhakish').waitFor();
      const fed = await getRun(book.id);
      assert.deepEqual(fed.inventory, ['Espada', 'Arco', 'Carcaj', '1 Flecha']);
      for (const [armed, destination] of [[fed, 76], [{ ...fed, inventory: ['Espada', 'Arco', 'Carcaj', '0 Flechas'] }, 311]]) {
        await restoreOfflineRun(book, { ...armed, disciplines: ['Acometida Psíquica'] });
        const arriving = await go(choices.first(), destination);
        assert.deepEqual(arriving.inventory, ['Espada', 'Arco', 'Carcaj', '0 Flechas']);
        const fight = await strike(surge, .15);
        assert.equal(fight.bookCombat.last.difference, fixture.combatSkill + 4 - 21);
        assert.ok(fight.bookCombat.last.received >= 2);
        const tired = await win(34);
        assert.equal(tired.endurance, fight.endurance - 2 - ((tired.combatLoss ?? 0) - (fight.combatLoss ?? 0)));
        await reopenSavedSection(book, 34);
        assert.deepEqual(await getRun(book.id), tired);
        await go(choices.first(), 101);
      }

      const archers = { ...fixture, scene: '8', inventory: ['Espada', 'Arco', 'Carcaj', '3 Flechas'] };
      await restoreOfflineRun(book, archers);
      const firstArrow = await go(button('Disparar al primer arquero'), 131);
      assert.deepEqual(firstArrow.inventory, ['Espada', 'Arco', 'Carcaj', '2 Flechas']);
      const noArrows = await go(button('Disparar a los dos arqueros'), 344);
      assert.deepEqual(noArrows.inventory, ['Espada', 'Arco', 'Carcaj', '0 Flechas']);
      await win(271);
      await restoreOfflineRun(book, { ...firstArrow, inventory: ['Espada', 'Arco', 'Carcaj', '1 Flecha'] });
      assert.equal(await button('Disparar a los dos arqueros').count(), 0);
      assert.equal(await button('Huir por el vado').count(), 1);
      await go(button('Enfrentarte a los Zagganozodes'), 251);
      assert.equal((await strike(round, .15)).bookCombat.last.difference, fixture.combatSkill + 2 - 24);
      assert.equal((await strike(round, .15)).bookCombat.last.difference, fixture.combatSkill - 24);
      await win(271);

      const bridge = { ...fixture, scene: '107', combatSkill: 34 };
      await restoreOfflineRun(book, bridge);
      assert.equal(await button('Emplear Acometida Psíquica').count(), 0);
      const wounded = await go(button('Huir hacia el campamento aliado'), 316);
      assert.equal(wounded.endurance, bridge.endurance - 4);
      await restoreOfflineRun(book, { ...bridge, disciplines: ['Acometida Psíquica'] });
      await go(button('Emplear Acometida Psíquica'), 139);
      await go(choices.first(), 180);
      const firstRound = await strike(round, .15);
      assert.equal(firstRound.bookCombat.last.difference, bridge.combatSkill - 24);
      for (const [previousRounds, destination, loss] of [[1, 316, 4], [2, 261, 0]]) {
        await restoreOfflineRun(book, { ...firstRound, bookCombat: { ...firstRound.bookCombat, round: previousRounds, enemyEndurance: 1 } });
        const result = await strike();
        await scene(destination).waitFor();
        assert.equal(result.endurance, firstRound.endurance - result.bookCombat.last.received - loss);
      }
      await go(choices.first(), 203);

      await restoreOfflineRun(book, { ...fixture, scene: '115' });
      const prince = await win(297);
      await go(button('Ayudar al príncipe Graygor'), 143);
      await win(56);
      await go(choices.first(), 211);
      await win(87);
      await restoreOfflineRun(book, { ...prince, inventory: ['Sommerswerd'], disciplines: ['Acometida Psíquica'] });
      await go(button('Desenvainar la Sommerswerd'), 252);
      assert.equal((await strike(round, .15)).bookCombat.last.difference, fixture.combatSkill + 8 - 40);
      await win(305);
      await go(choices.first(), 211);

      await restoreOfflineRun(book, { ...fixture, scene: '105' });
      await go(choices.last(), 148);
      await win(206);
      await go(choices.first(), 345);
      await go(choices.first(), 288);
      assert.equal((await strike(round, .15)).bookCombat.last.difference, fixture.combatSkill + 2 - 29);
      await win(44);

      await restoreOfflineRun(book, { ...fixture, scene: '172', combatSkill: 29 });
      await page.getByText('Jarel comparte el daño. Tu mitad se redondea hacia arriba.').waitFor();
      await strike(round, .15);
      await win(217);

      await restoreOfflineRun(book, { ...fixture, scene: '111' });
      await go(choices.first(), 274);
      await win(68, 2);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarEndingMedia(book, run) {
      const choices = page.locator('.choice');
      const fixture = { ...run, scene: '285', disciplines: ['Concentración', 'Adivinación', 'Arte de Cazar'],
        inventory: ['Espada'], torgarDanarg: false };
      await restoreOfflineRun(book, fixture);
      await assertOriginalSceneMedia(book.id, 285);

      const ambientOnly = new Set([69, 114, 136]);
      for (const next of [130, 328, 114, 269, 69, 88, 299, 136, 230, 100, 249, 238, 196, 350]) {
        await readDialogue();
        const before = await getRun(book.id);
        await choices.first().click();
        await scene(next).waitFor();
        await assertOriginalSceneMedia(book.id, next, { effect: !ambientOnly.has(next) });
        const after = await getRun(book.id);
        assert.equal(after.turn, before.turn + 1);
        for (const field of ['endurance', 'initialEndurance', 'combatSkill', 'gold', 'inventory', 'disciplines']) {
          assert.deepEqual(after[field], before[field], `Sección ${next}, ${field}`);
        }
      }
      const ending = await getRun(book.id);
      await reopenSavedSection(book, 350);
      assert.deepEqual(await getRun(book.id), ending);
      await readDialogue();
      await button('Abrir Prisioneros del Tiempo').waitFor();
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarVariantMedia(book, run) {
      const choices = page.locator('.choice');
      const ambientOnly = new Set([5, 69, 114, 201, 260, 307, 337]);
      const fixture = { ...run, scene: '285', disciplines: [], torgarDanarg: true };

      async function go(choice, destination, inventory) {
        await readDialogue();
        const before = await getRun(book.id);
        await choice.click();
        await scene(destination).waitFor();
        await assertOriginalSceneMedia(book.id, destination, { effect: !ambientOnly.has(destination) });
        const after = await getRun(book.id);
        assert.equal(after.turn, before.turn + 1);
        assert.deepEqual(after.inventory, inventory ?? before.inventory);
        for (const field of ['endurance', 'initialEndurance', 'combatSkill', 'gold', 'disciplines', 'torgarDanarg']) {
          assert.deepEqual(after[field], before[field], `Sección ${destination}, ${field}`);
        }
        return after;
      }

      for (const [key, entry] of [['Llave Negra', 80], ['Llave de Hueso', 219]]) {
        await restoreOfflineRun(book, { ...fixture, inventory: ['Espada', key] });
        await go(button('Abrir con la ' + key), entry);
        await go(button('Reconocer a Paido'), 260);
        await go(choices.first(), 278);
        await go(choices.first(), 307);
        await go(choices.first(), 88);
      }

      await restoreOfflineRun(book, { ...fixture, inventory: ['Espada', 'Daga', 'Daga de Vashna'] });
      await go(choices.first(), 130);
      const broken = await go(button('Forzar la cerradura con la Daga'), 142, ['Espada', 'Daga de Vashna']);
      await reopenSavedSection(book, 142);
      assert.deepEqual(await getRun(book.id), broken);
      await go(button('Reconocer a Paido'), 260);
      await go(choices.first(), 278);
      await go(choices.first(), 307);
      await go(choices.first(), 88);

      await restoreOfflineRun(book, { ...fixture, inventory: ['Espada', 'Llave Negra'], torgarDanarg: false });
      await go(button('Abrir con la Llave Negra'), 80);
      await go(button('Examinar la celda'), 114);
      await go(choices.first(), 269);
      await go(choices.last(), 337);
      await go(choices.first(), 69);
      await go(choices.first(), 88);

      for (const [choice, entry] of [[1, 160], [2, 201]]) {
        await restoreOfflineRun(book, { ...fixture, scene: '100', inventory: ['Espada'] });
        await go(choices.nth(choice), entry);
        await go(choices.first(), 5);
        await go(choices.first(), 40);
        await go(choices.first(), 196);
        const ending = await go(choices.first(), 350);
        await reopenSavedSection(book, 350);
        assert.deepEqual(await getRun(book.id), ending);
        await readDialogue();
        await button('Abrir Prisioneros del Tiempo').waitFor();
      }
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarGuardMedia(book, run) {
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const ambientOnly = new Set([114, 136, 162, 189]);
      const fixture = { ...run, combatSkill: 49, initialEndurance: 35, endurance: 35, disciplines: [],
        inventory: ['Espada'], torgarDanarg: false };

      async function go(choice, destination) {
        await readDialogue();
        const prior = await getRun(book.id);
        await choice.click();
        await scene(destination).waitFor();
        await assertOriginalSceneMedia(book.id, destination, { effect: !ambientOnly.has(destination) });
        const after = await getRun(book.id);
        assert.equal(after.turn, prior.turn + 1);
        return after;
      }

      async function win(destination) {
        await readDialogue();
        await page.evaluate(() => { Math.random = () => .99; });
        for (let count = 0; count < 8 && await round.count(); count++) {
          await round.click();
          await page.locator('main:not([inert])').waitFor();
        }
        assert.equal((await getRun(book.id)).bookCombat.enemyEndurance, 0);
        return go(choices.first(), destination);
      }

      for (const [number, destination] of [[.75, 47], [.65, 348]]) {
        await restoreOfflineRun(book, { ...fixture, scene: '332', gold: 42 });
        await assertOriginalSceneMedia(book.id, 332);
        await page.evaluate(value => { Math.random = () => value; }, number);
        const entered = await go(button('Bajar por la escalera'), destination);
        assert.equal(entered.last.roll, Math.floor(number * 10));
        if (destination === 348) {
          await win(177);
          await button('Guardar la Llave Negra').click();
          await page.locator('.item-gain').filter({ hasText: 'Llave Negra' }).waitFor();
          await button('Recoger 8 coronas').click();
          await page.locator('.item-gain').filter({ hasText: /corona/i }).first().waitFor();
          const loot = await getRun(book.id);
          assert.equal(loot.gold, 50);
          assert.deepEqual(loot.inventory, ['Espada', 'Llave Negra']);
          await reopenSavedSection(book, 177);
          assert.deepEqual(await getRun(book.id), loot);
        }
        await go(choices.first(), 285);
      }

      for (const [inventory, action, destination] of [
        [['Espada', 'Arco', 'Carcaj', '1 Flecha'], 'Disparar al jefe Drakkar', 109],
        [['Espada'], 'Empuñar un arma de mano', 320],
        [['Espada'], 'Permanecer inmóvil', 136]
      ]) {
        await restoreOfflineRun(book, { ...fixture, scene: '88', inventory });
        await go(choices.first(), 52);
        const confront = await go(button(action), destination);
        assert.deepEqual(confront.inventory, destination === 109 ? ['Espada', 'Arco', 'Carcaj', '0 Flechas'] : inventory);
        if (destination !== 136) {
          await win(162);
        }
        await go(choices.first(), 230);
      }

      for (const [entry, destination] of [[130, 17], [114, 189]]) {
        await restoreOfflineRun(book, { ...fixture, scene: String(entry) });
        const terminal = await go(choices.last(), destination);
        assert.equal(terminal.endurance, 0);
        await reopenSavedSection(book, destination);
        assert.deepEqual(await getRun(book.id), terminal);
        assert.equal(await choices.count(), 0);
      }
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarApproachMedia(book, run) {
      const choices = page.locator('.choice');
      const ambientOnly = new Set([6, 12, 45, 84, 125]);
      const disciplines = ['Arte de Cazar', 'Invisibilidad', 'Sentido de Orientación', 'Adivinación', 'Concentración', 'Maestría en el Manejo de Armas'];
      const fixture = { ...run, scene: '84', disciplines, inventory: ['Espada', '7 Comidas'], torgarTalestria: null };

      async function go(choice, destination) {
        await readDialogue();
        const prior = await getRun(book.id);
        await choice.click();
        await scene(destination).waitFor();
        await assertOriginalSceneMedia(book.id, destination, { effect: !ambientOnly.has(destination) });
        const after = await getRun(book.id);
        assert.equal(after.turn, prior.turn + 1);
        for (const field of ['endurance', 'initialEndurance', 'combatSkill', 'gold', 'inventory', 'disciplines']) {
          assert.deepEqual(after[field], prior[field], `Sección ${destination}, ${field}`);
        }
        return after;
      }

      await restoreOfflineRun(book, fixture);
      await assertOriginalSceneMedia(book.id, 84, { effect: false });
      await go(choices.first(), 146);
      assert.equal(await button('Guardar truchas para 2 Comidas').count(), 0);
      await button('Guardar trucha para una Comida').click();
      await page.locator('.item-gain').filter({ hasText: 'Comida' }).waitFor();
      const supplies = await getRun(book.id);
      assert.deepEqual(supplies.inventory, ['Espada', '8 Comidas']);
      await reopenSavedSection(book, 146);
      assert.deepEqual(await getRun(book.id), supplies);
      assert.equal(await button('Guardar trucha para una Comida').count(), 0);

      const camp = await go(choices.first(), 335);
      await button('Cazar para comer').click();
      await choices.first().waitFor();
      await go(choices.first(), 125);
      const bridge = await go(choices.first(), 140);
      await button('Cazar para comer').click();
      await choices.first().waitFor();
      assert.equal(await choices.count(), 1);
      await go(choices.first(), 12);
      await go(choices.first(), 61);
      await go(choices.first(), 6);
      const adamas = await go(button('Ya visitaste Talestria'), 45);
      assert.equal(adamas.torgarTalestria, true);
      await go(choices.first(), 127);
      const encampment = await go(choices.first(), 120);
      assert.equal(encampment.endurance, fixture.endurance);
      assert.deepEqual(encampment.inventory, supplies.inventory);
      await reopenSavedSection(book, 120);
      assert.deepEqual(await getRun(book.id), encampment);

      await restoreOfflineRun(book, { ...camp, disciplines: [] });
      await button('Comer una ración').click();
      await choices.first().waitFor();
      assert.deepEqual((await getRun(book.id)).inventory, ['Espada', '7 Comidas']);
      await restoreOfflineRun(book, { ...bridge, disciplines: [], inventory: ['Espada'] });
      await button('Seguir sin comer (−3 resistencia)').click();
      await choices.first().waitFor();
      assert.equal((await getRun(book.id)).endurance, bridge.endurance - 3);
      await button('Esperar a los jinetes').waitFor();
      await button('Ocultarte bajo el puente').waitFor();
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarBreachMedia(book, run) {
      const choices = page.locator('.choice');
      const ambientOnly = new Set([14, 22, 293]);
      const disciplines = ['Arte de Cazar', 'Invisibilidad', 'Sentido de Orientación', 'Adivinación', 'Concentración',
        'Maestría en el Manejo de Armas', 'Medicina'];
      const fixture = { ...run, scene: '120', disciplines, inventory: ['Espada', 'Arco', 'Carcaj', '2 Flechas'] };

      async function go(choice, destination) {
        await readDialogue();
        const prior = await getRun(book.id);
        await choice.click();
        await scene(destination).waitFor();
        await assertOriginalSceneMedia(book.id, destination, { effect: !ambientOnly.has(destination) });
        const after = await getRun(book.id);
        assert.equal(after.turn, prior.turn + 1);
        return after;
      }

      async function roll(value, action, destination, total) {
        await page.evaluate(random => { Math.random = () => random; }, value);
        const outcome = await go(button(action), destination);
        assert.equal(outcome.last.roll, total);
        await reopenSavedSection(book, destination);
        assert.deepEqual(await getRun(book.id), outcome);
        return outcome;
      }

      await restoreOfflineRun(book, fixture);
      await assertOriginalSceneMedia(book.id, 120);
      await go(choices.first(), 78);
      await go(choices.first(), 14);
      const charging = await go(choices.first(), 330);
      assert.deepEqual(charging.inventory, fixture.inventory);
      const favorable = await roll(.45, 'Correr hacia la puerta · +4', 184, 8);
      assert.equal(favorable.endurance, charging.endurance);
      await go(choices.first(), 301);
      await go(choices.first(), 273);
      await go(choices.first(), 22);
      const aiming = await go(button('Apuntar con el arco a una esfera'), 293);
      const hit = await roll(.35, 'Disparar a la esfera · +5', 164, 8);
      assert.deepEqual(hit.inventory, ['Espada', 'Arco', 'Carcaj', '1 Flecha']);
      const tower = await go(choices.first(), 332);
      assert.deepEqual(tower.inventory, hit.inventory);
      assert.equal(tower.endurance, fixture.endurance);

      await restoreOfflineRun(book, aiming);
      const miss = await roll(.25, 'Disparar a la esfera · +5', 149, 7);
      assert.deepEqual(miss.inventory, hit.inventory);
      await restoreOfflineRun(book, charging);
      const wounded = await roll(.35, 'Correr hacia la puerta · +4', 99, 7);
      assert.equal(wounded.endurance, charging.endurance - 4);
      const gate = await go(choices.first(), 301);
      assert.equal(gate.endurance, wounded.endurance);
      await restoreOfflineRun(book, { ...charging, disciplines: [] });
      assert.equal((await roll(.15, 'Correr hacia la puerta', 243, 1)).endurance, 0);
      assert.equal(await choices.count(), 0);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarAudienceMedia(book, run) {
      const choices = page.locator('.choice');
      const ambientOnly = new Set([6, 45, 82, 86, 179, 290, 346]);
      const fixture = { ...run, scene: '140', disciplines: [], inventory: ['Espada', '1 Comida'], torgarTalestria: null };

      async function go(choice, destination, loss = 0) {
        await readDialogue();
        const prior = await getRun(book.id);
        await choice.click();
        await scene(destination).waitFor();
        await assertOriginalSceneMedia(book.id, destination, { effect: !ambientOnly.has(destination) });
        const after = await getRun(book.id);
        assert.equal(after.turn, prior.turn + 1);
        assert.equal(after.endurance, prior.endurance - loss);
        assert.deepEqual(after.inventory, prior.inventory);
        return after;
      }

      await restoreOfflineRun(book, fixture);
      await assertOriginalSceneMedia(book.id, 140);
      await button('Comer una ración').click();
      await button('Esperar a los jinetes').waitFor();
      const fed = await getRun(book.id);
      assert.deepEqual(fed.inventory, ['Espada']);

      const patrol = await go(button('Esperar a los jinetes'), 122);
      for (const [index, reply] of [[0, 82], [1, 339], [2, 151]]) {
        await restoreOfflineRun(book, patrol);
        await go(choices.nth(index), reply);
        if (reply === 82) {
          await go(choices.first(), 6);
          assert.equal((await go(button('Ya visitaste Talestria'), 45)).torgarTalestria, true);
        } else {
          await go(choices.first(), 179);
        }
      }

      await restoreOfflineRun(book, fed);
      await go(button('Ocultarte bajo el puente'), 322);
      const approach = await go(choices.first(), 179);
      assert.equal(approach.torgarTalestria, null);
      const audience = await go(button('Nunca estuviste en Talestria'), 346);
      assert.equal(audience.torgarTalestria, false);
      await go(button('Revelar tu identidad'), 290);
      await go(choices.first(), 127);

      await restoreOfflineRun(book, { ...audience, disciplines: ['Adivinación'] });
      await readDialogue();
      assert.equal(await choices.count(), 1);
      await go(button('Examinar las intenciones de Adamas'), 86);
      await go(choices.first(), 290);

      for (const [disciplines, destination, loss] of [[['Pantalla Psíquica'], 262, 0], [[], 64, 5]]) {
        await restoreOfflineRun(book, { ...audience, disciplines });
        await go(button('Decir que viajas en misión secreta'), 158);
        const response = await go(choices.first(), destination, loss);
        await reopenSavedSection(book, destination);
        assert.deepEqual(await getRun(book.id), response);
        const revealed = await go(choices.first(), 290);
        assert.equal(revealed.endurance, audience.endurance - loss);
        assert.equal(revealed.torgarTalestria, false);
        await go(choices.first(), 127);
      }
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarCetzaMedia(book, run) {
      const choices = page.locator('.choice');
      const withMedia = new Set([42, 49, 66, 73, 121, 137, 155, 163, 270, 292]);
      const ambientOnly = new Set([155, 270]);

      async function go(choice, destination) {
        await readDialogue();
        await choice.click();
        await scene(destination).waitFor();
        if (withMedia.has(destination)) {
          await assertOriginalSceneMedia(book.id, destination, { effect: !ambientOnly.has(destination) });
        }
        return getRun(book.id);
      }

      async function roll(label, raw, destination) {
        await page.evaluate(number => { Math.random = () => (number + .5) / 10; }, raw);
        return go(button(label), destination);
      }

      await go(choices.last(), 308);
      await go(choices.first(), 244);
      await go(choices.last(), 171);
      await go(choices.first(), 29);
      await go(choices.first(), 280);
      const beforeRanks = await go(choices.first(), 150);
      await go(choices.first(), 42);
      await go(choices.last(), 163);
      await go(choices.first(), 137);
      await go(choices.first(), 270);
      await go(choices.first(), 49);
      await go(choices.first(), 292);
      const beforeArrow = await go(choices.first(), 66);
      const dodge = 'Esquivar la flecha del francotirador';
      const hunts = beforeArrow.disciplines.includes('Arte de Cazar');
      const grazed = await roll(dodge + (hunts ? ' · +3' : ''), hunts ? 1 : 4, 121);
      assert.equal(grazed.last.roll, 4);
      assert.equal(grazed.endurance, beforeArrow.endurance - 2);
      assert.deepEqual(grazed.inventory, beforeArrow.inventory);
      await reopenSavedSection(book, 121);
      assert.deepEqual(await getRun(book.id), grazed);
      await go(choices.last(), 155);
      const beforeCombat = await go(choices.last(), 73);
      await go(choices.first(), 126);
      await restoreOfflineRun(book, { ...beforeCombat, inventory: ['Sommerswerd'] });
      await go(choices.first(), 113);

      await restoreOfflineRun(book, { ...beforeArrow, disciplines: [] });
      await roll(dodge, 2, 264);
      await readDialogue();
      assert.equal(await choices.count(), 0);
      await restoreOfflineRun(book, { ...beforeArrow, disciplines: ['Arte de Cazar'] });
      const unhurt = await roll(dodge + ' · +3', 3, 319);
      assert.equal(unhurt.last.roll, 6);
      assert.equal(unhurt.endurance, beforeArrow.endurance);

      const bow = ['Espada', 'Arco', 'Carcaj', '1 Flecha'];
      await restoreOfflineRun(book, { ...grazed, inventory: bow });
      const spent = await go(button('Disparar al francotirador'), 36);
      assert.deepEqual(spent.inventory, [...bow.slice(0, -1), '0 Flechas']);
      await restoreOfflineRun(book, { ...grazed, inventory: spent.inventory });
      assert.equal(await button('Disparar al francotirador').count(), 0);

      await restoreOfflineRun(book, { ...grazed, inventory: bow, disciplines: ['Maestría en el Manejo de Armas'] });
      await go(choices.last(), 155);
      const aimed = await go(button('Apuntar a Shinzar'), 96);
      assert.deepEqual(aimed.inventory, bow);
      for (const [raw, to] of [[4, 9], [5, 272]]) {
        await restoreOfflineRun(book, aimed);
        const shot = await roll('Disparar a Shinzar · +3', raw, to);
        assert.equal(shot.last.roll, raw + 3);
        assert.deepEqual(shot.inventory, spent.inventory);
      }

      await restoreOfflineRun(book, { ...aimed, inventory: ['Espada', 'Arco de Plata de Duadon', 'Carcaj', '1 Flecha'] });
      const duadon = await roll('Disparar a Shinzar · +6', 2, 272);
      assert.equal(duadon.last.roll, 8);
      assert.ok(duadon.inventory.includes('0 Flechas'));

      const tutor = ['Adivinación', 'Control Animal', 'Invisibilidad', 'Medicina', 'Concentración'];
      for (const [disciplines, label, to] of [
        [tutor.slice(0, 4), 'Continuar', 42],
        [tutor, 'Examinar el rayo con Adivinación', 323],
        [[...tutor.slice(1), 'Arte de Cazar'], 'Continuar', 42],
        [[...tutor.slice(1), 'Arte de Cazar', 'Sentido de Orientación'], 'Examinar el rayo con Arte de Cazar', 258]
      ]) {
        await restoreOfflineRun(book, { ...beforeRanks, disciplines });
        await go(button(label), to);
      }
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarBrolMedia(book, atRidge) {
      const choices = page.locator('.choice');
      const withMedia = new Set([4, 91, 108, 125, 140, 153, 166, 186, 283]);
      const ambientOnly = new Set([4, 125]);

      async function go(choice, destination) {
        await readDialogue();
        await choice.click();
        await scene(destination).waitFor();
        await page.locator('main:not([inert])').waitFor();
        if (withMedia.has(destination)) {
          await assertOriginalSceneMedia(book.id, destination, { effect: !ambientOnly.has(destination) });
        }
        return getRun(book.id);
      }

      async function roll(label, raw, destination) {
        await page.evaluate(number => { Math.random = () => (number + .5) / 10; }, raw);
        return go(button(label), destination);
      }

      const ambush = await go(button('Bajar por el camino de carros'), 108);
      const evade = 'Esquivar las flechas del vado';
      const landed = await roll(evade, 7, 153);
      assert.equal(landed.endurance, ambush.endurance);
      const crossing = await go(button('Huir por el vado'), 166);
      const wound = 'Resolver la herida en el río';
      const camp = await roll(wound, 0, 186);
      assert.equal(camp.endurance, crossing.endurance - 10);
      assert.deepEqual(camp.inventory, crossing.inventory);
      await reopenSavedSection(book, 186);
      assert.deepEqual(await getRun(book.id), camp);
      await button('Comer una ración').click();
      const fed = await go(choices.first(), 125);
      assert.deepEqual(fed.inventory, ['Sommerswerd']);
      assert.equal(fed.endurance, camp.endurance);
      await go(choices.first(), 140);

      for (const [raw, destination, loss] of [[1, 91, 0], [2, 283, 3], [6, 283, 3]]) {
        await restoreOfflineRun(book, ambush);
        const outcome = await roll(evade, raw, destination);
        if (destination === 91) assert.equal(await choices.count(), 0);
        else assert.equal(outcome.endurance, ambush.endurance - loss);
      }
      for (const [disciplines, label, total, destination] of [
        [['Arte de Cazar'], evade, 4, 283],
        [['Control Animal'], evade, 4, 283],
        [['Arte de Cazar', 'Control Animal'], evade + ' · +3', 7, 153]
      ]) {
        await restoreOfflineRun(book, { ...ambush, disciplines });
        assert.equal((await roll(label, 4, destination)).last.roll, total);
      }

      const hunter = { ...crossing, disciplines: ['Arte de Cazar'] };
      for (const [raw, loss] of [[0, 8], [1, 0], [2, 0], [5, 3]]) {
        await restoreOfflineRun(book, hunter);
        const survivor = await roll(wound + ' · −2 de daño', raw, 186);
        assert.equal(survivor.endurance, crossing.endurance - loss);
      }

      await restoreOfflineRun(book, { ...hunter, tableRoll: 0 });
      const savedRoll = await roll('Resolver la tirada guardada · −2 de daño', 1, 186);
      assert.equal(savedRoll.last.roll, 0);
      assert.equal(savedRoll.endurance, crossing.endurance - 8);
      assert.equal(savedRoll.tableRoll, null);
      await button('Cazar para comer').click();
      const hunted = await getRun(book.id);
      assert.equal(hunted.endurance, savedRoll.endurance);
      assert.deepEqual(hunted.inventory, savedRoll.inventory);

      await restoreOfflineRun(book, { ...crossing, endurance: 8 });
      const exhausted = await roll(wound, 0, 166);
      assert.equal(exhausted.endurance, 0);
      assert.equal(await choices.count(), 0);
      await reopenSavedSection(book, 166);
      assert.deepEqual(await getRun(book.id), exhausted);

      await restoreOfflineRun(book, { ...camp, inventory: fed.inventory });
      await button('Seguir sin comer (−3 resistencia)').click();
      const hungry = await go(choices.first(), 125);
      assert.equal(hungry.endurance, camp.endurance - 3);

      const skills = ['Invisibilidad', 'Control Animal', 'Concentración', 'Pantalla Psíquica'];
      for (const [disciplines, label, to] of [
        [[...skills, 'Arte de Cazar'], 'Bajar por el camino de carros', 108],
        [[...skills, 'Sentido de Orientación'], 'Reconocer el vado con Sentido de Orientación', 241],
        [[...skills, 'Arte de Cazar', 'Adivinación'], 'Examinar el vado con Arte de Cazar', 324]
      ]) {
        await restoreOfflineRun(book, { ...atRidge, disciplines });
        await go(button(label), to);
      }
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarBrolRoutes(book, run) {
      const choices = page.locator('.choice');
      const ambientOnly = new Set([224, 241, 294, 324]);
      const withMedia = new Set([8, 43, 131, 224, 241, 251, 265, 271, 294, 324, 344]);
      const equipment = ['Espada', 'Arco', 'Carcaj', '3 Flechas'];
      const backpack = ['Cuerda', '2 Comidas', 'Linterna', 'Poción de Laumspur', 'Antorcha', 'Chisquero'];
      const skills = ['Invisibilidad', 'Control Animal', 'Concentración', 'Pantalla Psíquica'];
      const ridge = { ...run, scene: '4', inventory: [...equipment, ...backpack], combatSkill: 40,
        initialEndurance: 60, endurance: 60, gold: 49,
        disciplines: [...skills, 'Arte de Cazar', 'Sentido de Orientación'] };

      async function go(choice, destination) {
        await readDialogue();
        await choice.click();
        await scene(destination).waitFor();
        if (withMedia.has(destination)) {
          await assertOriginalSceneMedia(book.id, destination, { effect: !ambientOnly.has(destination) });
        }
        return getRun(book.id);
      }

      async function roll(label, raw, destination) {
        await page.evaluate(number => { Math.random = () => (number + .5) / 10; }, raw);
        return go(button(label), destination);
      }

      async function claim(label) {
        await button(label).click();
        await page.locator('main:not([inert])').waitFor();
      }

      const round = button('Tirar para el próximo asalto');
      async function fight(value = .15) {
        await page.evaluate(number => { Math.random = () => number; }, value);
        await round.click();
        await page.locator('main:not([inert])').waitFor();
        return getRun(book.id);
      }

      async function win() {
        for (let count = 0; count < 10 && await round.count(); count++) await fight(.99);
        assert.equal((await getRun(book.id)).bookCombat.enemyEndurance, 0);
        return go(choices.first(), 271);
      }

      await restoreOfflineRun(book, ridge);
      assert.equal(await choices.count(), 2);
      await go(button('Examinar el vado con Arte de Cazar'), 324);
      const river = await go(button('Galopar hacia el vado'), 8);
      const once = await go(button('Disparar al primer arquero'), 131);
      assert.deepEqual(once.inventory, [...equipment.slice(0, 3), ...backpack, '2 Flechas']);
      const twice = await go(button('Disparar a los dos arqueros'), 344);
      assert.deepEqual(twice.inventory, [...equipment.slice(0, 3), ...backpack, '0 Flechas']);
      const loot = await win();
      await claim('Recoger 1 corona');
      await claim('Guardar una Comida');
      await claim('Guardar una Flecha');
      await claim('Guardar 5 Flechas');
      assert.equal(await button('Guardar una Flecha').count(), 0);
      await claim('Guardar el Carcaj');
      await claim('Guardar 5 Flechas');
      await claim('Guardar el Carcaj');
      await claim('Guardar el Carcaj');
      assert.equal(await button('Guardar el Carcaj').count(), 0);
      assert.equal(await button('Guardar una Flecha').count(), 0);
      const packed = await getRun(book.id);
      assert.equal(packed.gold, 50);
      assert.equal(mealCount(packed.inventory.find(item => mealCount(item))), 3);
      assert.equal(packed.inventory.filter(item => item === 'Carcaj').length, 4);
      assert.ok(packed.inventory.includes('11 Flechas'));
      await reopenSavedSection(book, 271);
      assert.deepEqual(await getRun(book.id), packed);
      assert.equal(await button('Recoger 1 corona').count(), 0);
      assert.equal(await button('Guardar el Carcaj').count(), 0);
      assert.equal(await button('Guardar una Flecha').count(), 0);
      assert.deepEqual((await go(choices.first(), 186)).inventory, packed.inventory);

      await restoreOfflineRun(book, { ...loot, inventory: ['Arco', 'Daga'], gold: 1 });
      await claim('Dejar Daga y guardar la Espada');
      await claim('Dejar Arco y guardar la Espada');
      await claim('Guardar el Carcaj');
      const twins = await getRun(book.id);
      assert.deepEqual(twins.inventory, ['Espada', 'Espada', 'Carcaj', '0 Flechas']);
      assert.deepEqual((await go(choices.first(), 186)).inventory, twins.inventory);

      await restoreOfflineRun(book, { ...river, inventory: ['Espada'] });
      assert.equal(await button('Disparar al primer arquero').count(), 0);
      assert.equal(await button('Huir por el vado').count(), 1);
      await restoreOfflineRun(book, { ...once, inventory: ['Espada', 'Arco', 'Carcaj', '1 Flecha'] });
      assert.equal(await button('Disparar a los dos arqueros').count(), 0);
      await go(button('Enfrentarte a los Zagganozodes'), 251);
      assert.equal((await fight()).bookCombat.last.difference, ridge.combatSkill + 2 - 24);
      await win();

      await restoreOfflineRun(book, ridge);
      await go(button('Reconocer el vado con Sentido de Orientación'), 241);
      const rocks = await go(button('Buscar un cruce río abajo'), 224);
      const jump = 'Saltar entre las rocas';
      const safePack = [...equipment, 'Cuerda', 'Comida', 'Linterna', 'Poción de Laumspur', 'Antorcha', 'Chisquero'];
      const shore = await roll(jump + ' · +2', 5, 43);
      assert.equal(shore.last.roll, 7);
      assert.equal(shore.gold, rocks.gold);
      assert.deepEqual(shore.inventory, safePack);
      await reopenSavedSection(book, 43);
      assert.deepEqual(await getRun(book.id), shore);
      assert.deepEqual((await go(choices.first(), 186)).inventory, safePack);

      await restoreOfflineRun(book, { ...rocks, disciplines: ['Arte de Cazar', ...skills.slice(0, 2)], gold: 9, tableRoll: 6 });
      const washed = await roll('Resolver la tirada guardada', 9, 265);
      assert.equal(washed.last.roll, 6);
      assert.equal(washed.gold, 5);
      assert.deepEqual(washed.inventory, [...equipment, 'Cuerda', '2 Comidas', 'Chisquero']);
      await reopenSavedSection(book, 265);
      assert.deepEqual(await getRun(book.id), washed);
      assert.deepEqual((await go(choices.first(), 294)).inventory, washed.inventory);

      await restoreOfflineRun(book, { ...rocks, disciplines: ['Arte de Cazar', ...skills.slice(0, 3)], inventory: equipment });
      const light = await roll(jump + ' · +2', 5, 43);
      assert.deepEqual(light.inventory, equipment);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarSpiritIsland(book, run) {
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const withMedia = new Set([15, 27, 48, 50, 54, 62, 72, 103, 123, 135, 154, 215, 237, 257, 289, 304, 317]);
      const ambientOnly = new Set([27, 50, 62, 123]);
      const backpack = page.getByRole('dialog', { name: 'Mochila' });
      const tools = page.getByRole('navigation', { name: 'Herramientas de lectura' });
      const fixture = { ...run, scene: '294', combatSkill: 38, endurance: 50, initialEndurance: 60,
        inventory: ['Cuerda', 'Lanza', 'Espada', 'Comida de Laumwort'], disciplines: ['Arte de Cazar'] };

      async function go(choice, to) {
        await readDialogue();
        await choice.click();
        await scene(to).waitFor();
        if (withMedia.has(to)) {
          await assertOriginalSceneMedia(book.id, to, { effect: !ambientOnly.has(to) });
        }
        return getRun(book.id);
      }

      async function roll(before, label, raw, to, loss = 0) {
        await restoreOfflineRun(book, before);
        await page.evaluate(value => { Math.random = () => (value + .5) / 10; }, raw);
        const after = await go(button(label), to);
        assert.equal(after.endurance, before.endurance - loss);
        assert.deepEqual(after.inventory, before.inventory);
        return after;
      }

      async function fight(value) {
        await page.evaluate(raw => { Math.random = () => raw; }, value);
        await round.click();
        await page.locator('main:not([inert])').waitFor();
        return getRun(book.id);
      }

      async function win(to) {
        for (let count = 0; count < 12 && await round.count(); count++) await fight(.99);
        assert.equal((await getRun(book.id)).bookCombat.enemyEndurance, 0);
        return go(choices.first(), to);
      }

      await restoreOfflineRun(book, fixture);
      await go(choices.first(), 123);
      assert.equal(await choices.count(), 2);
      const rope = await go(button('Cruzar con la Cuerda'), 48);
      const creature = await roll({ ...rope, tableRoll: 4 }, 'Resolver la tirada guardada', 9, 304);
      assert.equal(creature.last.roll, 4);
      assert.equal((await fight(.55)).bookCombat.last.difference, fixture.combatSkill - 16 - 3);
      const ropeRecovered = await win(72);
      assert.deepEqual(ropeRecovered.inventory, fixture.inventory);
      await go(choices.first(), 50);
      await roll(rope, 'Balancearte con la Cuerda', 5, 289);
      await go(choices.first(), 50);

      await restoreOfflineRun(book, { ...fixture, inventory: fixture.inventory.slice(1) });
      await go(choices.last(), 62);
      assert.equal(await button('Cruzar con la Cuerda').count(), 0);
      const edge = await go(button('Cruzar de un salto'), 317);
      const sentAhead = await go(choices.first(), 27);
      const lightJump = 'Saltar sin la mochila y las armas · +3 por Arte de Cazar';
      const hanging = await roll(sentAhead, lightJump, 0, 54);
      await button('Mochila', tools).click();
      assert.equal(await backpack.getByRole('button', { name: /Comer Laumwort/iu }).count(), 0);
      await page.keyboard.press('Escape');
      await backpack.waitFor({ state: 'hidden' });

      const tutor = ['Arte de Cazar', 'Maestría en el Manejo de Armas', 'Medicina', 'Concentración', 'Adivinación'];
      await restoreOfflineRun(book, { ...hanging, disciplines: tutor });
      assert.equal((await fight(.55)).bookCombat.last.difference, fixture.combatSkill - 16 - 5);
      const gearRecovered = await win(237);
      assert.deepEqual(gearRecovered.inventory, edge.inventory);
      await go(choices.first(), 50);
      await button('Mochila', tools).click();
      await backpack.getByRole('button', { name: 'Comer Laumwort · +2 resistencia', exact: true }).click();
      await backpack.waitFor({ state: 'hidden' });
      assert.equal((await getRun(book.id)).inventory.includes('Comida de Laumwort'), false);
      await go(button('Examinar el zigurat con Adivinación'), 314);

      await roll(sentAhead, lightJump, 1, 15, 1);
      await go(choices.first(), 50);
      await go(button('Acercarte a la puerta de cristal'), 89);

      await restoreOfflineRun(book, edge);
      const carrying = await go(choices.last(), 103);
      const heavyJump = 'Saltar con el equipo · +3 por Arte de Cazar';
      await roll(carrying, heavyJump, 3, 154);
      const bottom = await go(choices.first(), 257);
      assert.equal(bottom.endurance, carrying.endurance - 6);
      await reopenSavedSection(book, 257);
      assert.deepEqual(await getRun(book.id), bottom);
      const climbed = await go(choices.last(), 135);
      assert.equal(climbed.endurance, bottom.endurance - 3);
      assert.deepEqual(climbed.inventory, carrying.inventory);
      await reopenSavedSection(book, 135);
      assert.deepEqual(await getRun(book.id), climbed);
      await go(choices.first(), 50);

      await roll(carrying, heavyJump, 4, 215, 2);
      await go(choices.first(), 50);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarTunnelAndTemple(book, run) {
      const choices = page.locator('.choice');
      const withMedia = new Set([35, 65, 89, 104, 141, 182, 192, 200, 205, 222, 235, 246, 279, 306, 314, 343]);
      const ambientOnly = new Set([192, 205, 314]);
      const origin = { ...run, scene: '257', initialEndurance: 35, endurance: 28, inventory: ['Espada', 'Comida'],
        disciplines: ['Control Animal'], torgarStornlands: null };

      async function go(choice, to) {
        await readDialogue();
        await choice.click();
        await scene(to).waitFor();
        if (withMedia.has(to)) await assertOriginalSceneMedia(book.id, to, { effect: !ambientOnly.has(to) });
        return getRun(book.id);
      }

      async function roll(label, raw, to) {
        await page.evaluate(number => { Math.random = () => (number + .5) / 10; }, raw);
        return go(button(label), to);
      }

      await restoreOfflineRun(book, origin);
      const tunnel = await go(choices.first(), 141);
      assert.equal(await choices.count(), 3);
      await go(button('Adormecer a la serpiente con Control Animal'), 35);
      const hungry = await go(choices.first(), 205);
      await button('Comer una ración').click();
      await page.locator('main:not([inert])').waitFor();
      const clearing = await go(choices.first(), 50);
      assert.equal(clearing.endurance, hungry.endurance);
      assert.deepEqual(clearing.inventory, ['Espada']);
      await go(button('Acercarte a la puerta de cristal'), 89);
      const directTemple = await go(choices.first(), 200);
      assert.equal(await choices.count(), 2);
      assert.equal((await go(button('Ya recorriste las Stornlands'), 104)).torgarStornlands, true);
      await go(choices.first(), 263);

      await restoreOfflineRun(book, { ...tunnel, disciplines: [] });
      assert.equal(await button('Adormecer a la serpiente con Control Animal').count(), 0);
      await go(button('Retroceder y escalar la pared'), 135);
      await restoreOfflineRun(book, { ...tunnel, disciplines: [] });
      const viper = await go(button('Pasar junto al nido'), 235);
      const solaris = ['Arte de Cazar', 'Invisibilidad', 'Sentido de Orientación'];
      await restoreOfflineRun(book, { ...viper, disciplines: solaris, tableRoll: 2 });
      const bite = await roll('Resolver la tirada guardada · +3', 9, 182);
      assert.equal(bite.last.roll, 5);
      assert.equal(bite.tableRoll, null);
      await restoreOfflineRun(book, { ...viper, disciplines: solaris });
      assert.equal((await roll('Esquivar a la serpiente · +3', 3, 279)).last.roll, 6);
      await go(choices.first(), 205);

      const primate = [...solaris, 'Medicina'];
      const mentor = [...primate, 'Adivinación', 'Concentración', 'Control Animal'];
      await restoreOfflineRun(book, { ...bite, disciplines: mentor });
      const healed = await go(button('Neutralizar el veneno con Medicina'), 192);
      assert.equal(healed.endurance, bite.endurance - 3);
      await reopenSavedSection(book, 192);
      assert.deepEqual(await getRun(book.id), healed);
      await go(choices.first(), 205);

      await restoreOfflineRun(book, { ...bite, disciplines: primate, inventory: ['Espada', 'Hierba de Oede', 'Hierba de Oede'] });
      const slowed = await go(button('Retrasar el veneno con Medicina'), 246);
      const treated = await go(button('Tomar la Hierba de Oede'), 205);
      assert.equal(treated.endurance, slowed.endurance);
      assert.deepEqual(treated.inventory, ['Espada', 'Hierba de Oede']);
      await reopenSavedSection(book, 205);
      assert.deepEqual(await getRun(book.id), treated);
      await button('Cazar para comer').click();
      await page.locator('main:not([inert])').waitFor();
      assert.equal((await getRun(book.id)).endurance, treated.endurance);
      await restoreOfflineRun(book, { ...treated, disciplines: [] });
      await button('Seguir sin comer (−3 resistencia)').click();
      await page.locator('main:not([inert])').waitFor();
      assert.equal((await getRun(book.id)).endurance, treated.endurance - 3);

      await restoreOfflineRun(book, { ...slowed, inventory: ['Espada'] });
      const poisoned = await go(choices.first(), 343);
      assert.equal(poisoned.endurance, 0);
      assert.equal(await choices.count(), 0);
      await restoreOfflineRun(book, { ...bite, disciplines: ['Medicina', 'Concentración', 'Invisibilidad'] });
      assert.equal((await go(choices.first(), 343)).endurance, 0);

      await restoreOfflineRun(book, { ...clearing, disciplines: ['Adivinación'] });
      await go(button('Examinar el zigurat con Adivinación'), 314);
      const scouts = await go(choices.first(), 306);
      for (const [answer, recognition, remembered] of [
        ['Ya recorriste las Stornlands', 65, true],
        ['Nunca estuviste en las Stornlands', 222, false]
      ]) {
        await restoreOfflineRun(book, scouts);
        const departure = await go(button(answer), recognition);
        assert.equal(departure.torgarStornlands, remembered);
        await go(choices.first(), 89);
        const inside = await go(choices.first(), 200);
        await reopenSavedSection(book, 200);
        assert.deepEqual(await getRun(book.id), inside);
        assert.equal(await choices.count(), 1);
        await go(choices.first(), remembered ? 104 : 263);
      }

      await page.evaluate(async earlier => {
        const { save } = await import('./src/storage.js');
        await save('runs', 'ls-6', earlier);
      }, { ...run, scene: '350', endurance: 12, edition: undefined });
      await restoreOfflineRun(book, scouts);
      assert.equal((await getRun(book.id)).torgarStornlands, true);
      assert.equal(await choices.count(), 1);
      await go(button('Reconocer el emblema'), 65);
      await restoreOfflineRun(book, { ...directTemple, torgarStornlands: false });
      assert.equal((await getRun(book.id)).torgarStornlands, false);
      await go(button('Seguir observando'), 263);
      await page.evaluate(async () => (await import('./src/storage.js')).remove('runs', 'ls-6'));
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarRecordedDialogue(book, section, cast) {
      const messages = scene(section).locator('.chat-message');
      assert.equal(await messages.count(), 1);
      assert.equal(await page.locator('.choice').count(), 0);
      for (const [index, [speaker, portrait]] of cast.entries()) {
        const message = messages.nth(index);
        assert.equal(await message.locator('strong').innerText(), speaker);
        assert.equal(await message.getByRole('button', { name: 'Escuchar mensaje', exact: true }).count(), 1);
        assert.equal(await message.getByRole('button', { name: 'Escuchar dramatización', exact: true }).count(), 1);
        const sprite = `media/scenes/${book.id}/${portrait}-portrait.jpg`;
        assert.equal(await message.locator('img.chat-avatar').getAttribute('src'), sprite);
        const hasSound = await page.evaluate(async ({ sprite, recording }) => {
          const avatar = new Image();
          avatar.src = sprite;
          await avatar.decode();
          const sound = await fetch(recording);
          if (avatar.naturalWidth < 384 || !sound.ok || sound.headers.get('Content-Type') !== 'audio/mpeg') return false;
          const bytes = await sound.arrayBuffer();
          const Decoder = window.OfflineAudioContext ?? window.webkitOfflineAudioContext;
          if (!Decoder) return bytes.byteLength >= 2000;
          const voice = await new Decoder(1, 24000, 24000).decodeAudioData(bytes);
          return voice.duration > 1 && voice.getChannelData(0).some(sample => Math.abs(sample) > .01);
        }, { sprite, recording: `media/scenes/${book.id}/${section}-voz-${index + 1}.mp3` });
        assert.ok(hasSound, `Falta retrato o dramatización en ${section}, turno ${index + 1}.`);
        await dialogue.click();
        await page.waitForFunction(previous => !document.querySelector('.chat-continue') ||
          document.querySelectorAll('.chat-message').length > previous, index + 1);
      }
      assert.equal(await dialogue.count(), 0);
    }

    async function checkTorgarInvocation(book, run) {
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const withMedia = new Set([20, 26, 41, 95, 116, 128, 147, 174, 210, 213, 233, 263, 286, 298, 333, 341]);
      const ambientOnly = new Set([128, 298]);
      const powers = ['Adivinación', 'Pantalla Psíquica', 'Ataque Psíquico', 'Acometida Psíquica', 'Arte de Cazar',
        'Concentración', 'Medicina'];
      const fixture = { ...run, scene: '263', dialogueStep: 0, heard: [], initialEndurance: 55, endurance: 55, combatSkill: 46,
        inventory: ['Sommerswerd', 'Arco', 'Carcaj', '2 Flechas'], disciplines: powers };

      async function media(to) {
        if (withMedia.has(to)) await assertOriginalSceneMedia(book.id, to, { effect: !ambientOnly.has(to) });
      }

      async function go(choice, to) {
        await readDialogue();
        await choice.click();
        await scene(to).waitFor();
        await media(to);
        return getRun(book.id);
      }

      async function roll(label, raw, to) {
        await page.evaluate(number => { Math.random = () => (number + .5) / 10; }, raw);
        return go(button(label), to);
      }

      async function fight(value, action = round) {
        await readDialogue();
        await page.evaluate(raw => { Math.random = () => raw; }, value);
        await action.click();
        await page.locator('main:not([inert])').waitFor();
        return getRun(book.id);
      }

      await restoreOfflineRun(book, fixture);
      await media(263);
      await checkTorgarRecordedDialogue(book, 263, [['Roark', 263], ['Roark', 263]]);
      await go(button('Interpretar el residuo con Adivinación'), 298);
      const summoned = await go(choices.first(), 116);
      await checkTorgarRecordedDialogue(book, 116, [['Tagazin', 116]]);
      const shielded = await go(button('Rechazar el ataque con Pantalla Psíquica'), 26);
      assert.equal(shielded.endurance, fixture.endurance - 1);
      await reopenSavedSection(book, 26);
      assert.deepEqual(await getRun(book.id), shielded);
      const fired = await go(button('Disparar una flecha a Tagazin'), 147);
      assert.deepEqual(fired.inventory, ['Sommerswerd', 'Arco', 'Carcaj', '1 Flecha']);
      await checkTorgarRecordedDialogue(book, 147, [['Tagazin', 116]]);
      await go(button('Desenvainar la Sommerswerd'), 286);
      assert.equal((await fight(.55)).bookCombat.last.difference, 46 + 8 - 45);
      assert.equal((await fight(.55, button('Usar Acometida Psíquica · −2 de resistencia'))).bookCombat.last.difference, 46 + 8 + 4 - 45);
      for (let count = 0; count < 8 && await scene(286).count(); count++) await fight(.99);
      await scene(20).waitFor();
      await media(20);
      const faded = await getRun(book.id);
      assert.ok(faded.bookCombat.enemyEndurance > 0 && faded.bookCombat.enemyEndurance <= 20);
      await go(choices.first(), 341);

      await restoreOfflineRun(book, { ...fixture, disciplines: powers.slice(0, 6) });
      await readDialogue();
      assert.equal(await choices.count(), 1);
      await go(button('Seguir observando la invocación'), 116);

      await restoreOfflineRun(book, { ...summoned, disciplines: ['Arte de Cazar', 'Concentración'],
        inventory: ['Hacha', 'Daga', 'Arco', 'Carcaj', '0 Flechas'] });
      const exposed = await go(button('Resistir el ataque psíquico'), 213);
      assert.equal(exposed.endurance, fixture.endurance - 5);
      assert.equal(await button('Disparar una flecha a Tagazin').count(), 0);
      await go(button('Esperar a Tagazin sin disparar'), 174);
      await checkTorgarRecordedDialogue(book, 174, [['Tagazin', 116]]);
      const combatWithoutSword = await go(choices.first(), 333);
      const strike = await go(choices.first(), 210);
      assert.equal(strike.endurance, exposed.endurance - 2);
      await reopenSavedSection(book, 210);
      assert.deepEqual(await getRun(book.id), strike);
      await button('Descartar Daga').click();
      await page.locator('main:not([inert])').waitFor();
      const disarmed = await getRun(book.id);
      assert.deepEqual(disarmed.inventory, ['Hacha', 'Arco', 'Carcaj', '0 Flechas']);
      const pendant = await go(choices.first(), 128);
      await restoreOfflineRun(book, { ...pendant, tableRoll: 3 });
      const lost = await roll('Resolver la tirada guardada con Hacha · +3', 9, 95);
      assert.equal(lost.last.roll, 6);
      assert.equal(lost.endurance, 0);
      for (const disciplines of [pendant.disciplines, ['Arte de Cazar']]) {
        await restoreOfflineRun(book, { ...pendant, disciplines });
        const seized = await roll('Golpear con Hacha · +3', 4, 233);
        assert.equal(seized.endurance, pendant.endurance - (disciplines.includes('Concentración') ? 0 : 3));
        await reopenSavedSection(book, 233);
        assert.deepEqual(await getRun(book.id), seized);
        await go(choices.first(), 188);
        await go(choices.first(), 341);
      }

      await restoreOfflineRun(book, { ...combatWithoutSword, inventory: ['Hacha'] });
      const duel = await go(choices.last(), 41);
      await checkTorgarRecordedDialogue(book, 41, [['Roark', 263]]);
      for (let count = 0; count < 3 && await round.count(); count++) await fight(.99);
      await go(choices.first(), 326);
      await go(choices.first(), 341);
      await restoreOfflineRun(book, { ...duel, combatSkill: 14 });
      for (let count = 0; count < 3; count++) await fight(.35);
      await scene(10).waitFor();
      assert.equal((await getRun(book.id)).endurance, 0);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarCalvero(book, run) {
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const cleave = button('Desenvainar la Sommerswerd');
      const whip = button('Usar el Látigo');
      const lantern = button('Iluminar el calvero');
      const withMedia = new Set([10, 19, 24, 55, 71, 74, 93, 133, 156, 168, 175, 181, 188, 228, 248, 256, 281, 326]);
      const powers = ['Pantalla Psíquica', 'Acometida Psíquica', 'Arte de Cazar', 'Medicina', 'Adivinación', 'Control Animal', 'Concentración'];
      const fixture = { ...run, scene: '233', dialogueStep: 0, heard: [], initialEndurance: 52,
        endurance: 45, combatSkill: 42, disciplines: [], inventory: ['Hacha', 'Comida'] };

      async function media(to) {
        if (withMedia.has(to)) await assertOriginalSceneMedia(book.id, to, { effect: to !== 175 });
      }

      async function go(choice, to) {
        await readDialogue();
        await choice.click();
        await scene(to).waitFor();
        await media(to);
        return getRun(book.id);
      }

      async function fight(value, action = round) {
        await readDialogue();
        await page.evaluate(raw => { Math.random = () => raw; }, value);
        await action.click();
        await page.locator('main:not([inert])').waitFor();
        return getRun(book.id);
      }

      async function win(to) {
        await readDialogue();
        for (let count = 0; count < 10 && await round.count(); count++) await fight(.99);
        assert.equal((await getRun(book.id)).bookCombat.enemyEndurance, 0);
        return go(choices.first(), to);
      }

      await restoreOfflineRun(book, fixture);
      await go(choices.first(), 188);
      const exit = await go(choices.first(), 341);
      assert.deepEqual(exit.inventory, fixture.inventory);
      await go(choices.first(), 181);
      await go(choices.first(), 204);

      await restoreOfflineRun(book, { ...fixture, scene: '41' });
      await win(326);
      await go(choices.first(), 341);
      await restoreOfflineRun(book, { ...fixture, scene: '41', combatSkill: 14 });
      for (let count = 0; count < 3; count++) await fight(.35);
      await scene(10).waitFor();
      await media(10);
      assert.equal((await getRun(book.id)).endurance, 0);

      await restoreOfflineRun(book, { ...exit, disciplines: powers.slice(0, 6), inventory: ['Látigo', 'Comida'] });
      const night = await go(choices.last(), 19);
      const startled = await go(button('Mirar hacia las sombras'), 228);
      assert.equal(startled.endurance, night.endurance - 2);
      await reopenSavedSection(book, 228);
      assert.deepEqual(await getRun(book.id), startled);
      await go(whip, 168);
      assert.equal((await fight(.55)).bookCombat.last.difference, fixture.combatSkill + 2 - 24);
      const whipSurge = await fight(.55, button('Usar Acometida Psíquica · −2 de resistencia'));
      assert.equal(whipSurge.bookCombat.last.difference, fixture.combatSkill + 2 + 4 - 24);
      await win(156);
      const camp = await go(choices.first(), 175);
      await button('Cazar para comer').click();
      await page.locator('main:not([inert])').waitFor();
      assert.equal((await getRun(book.id)).endurance, camp.endurance);
      await restoreOfflineRun(book, { ...camp, disciplines: [] });
      await button('Comer una ración').click();
      await page.locator('main:not([inert])').waitFor();
      assert.deepEqual((await getRun(book.id)).inventory, ['Látigo']);
      await restoreOfflineRun(book, { ...camp, disciplines: [], inventory: ['Látigo'] });
      await button('Seguir sin comer (−3 resistencia)').click();
      await page.locator('main:not([inert])').waitFor();
      assert.equal((await getRun(book.id)).endurance, camp.endurance - 3);

      await restoreOfflineRun(book, { ...startled, inventory: ['Espada'] });
      assert.equal(await cleave.count(), 0);
      assert.equal(await whip.count(), 0);
      assert.equal((await go(choices.first(), 74)).endurance, 0);

      await restoreOfflineRun(book, { ...night, disciplines: powers, inventory: ['Sommerswerd'] });
      const warned = await go(button('Detectar a los fantasmas con Pantalla Psíquica'), 93);
      assert.equal(warned.endurance, night.endurance);
      await go(cleave, 133);
      assert.equal((await fight(.55)).bookCombat.last.difference, fixture.combatSkill + 8 - 32);
      await win(156);

      await restoreOfflineRun(book, { ...warned, inventory: ['Antorcha'] });
      const cornered = await go(choices.first(), 256);
      assert.equal(await lantern.count(), 0);
      assert.equal((await go(choices.first(), 24)).endurance, 0);
      await restoreOfflineRun(book, { ...cornered, inventory: ['Chisquero'] });
      assert.equal(await lantern.count(), 0);

      await restoreOfflineRun(book, { ...cornered, inventory: ['Esfera de Fuego de Kalte'],
        disciplines: powers.filter(name => name !== 'Acometida Psíquica') });
      await go(lantern, 248);
      assert.equal((await go(button('Sostener la luz'), 55)).endurance, 0);

      await restoreOfflineRun(book, { ...cornered, inventory: ['Linterna', 'Látigo'] });
      assert.equal(await choices.count(), 2);
      await go(whip, 168);

      await restoreOfflineRun(book, { ...cornered, inventory: ['Antorcha', 'Chisquero'] });
      await go(lantern, 248);
      const surge = await go(button('Dispersar los fantasmas con Acometida Psíquica'), 281);
      await restoreOfflineRun(book, { ...surge, tableRoll: 0 });
      const survived = await go(button('Resolver la tirada guardada'), 156);
      assert.equal(survived.last.roll, 0);
      assert.equal(survived.tableRoll, null);
      assert.equal(survived.endurance, surge.endurance - 10);
      await reopenSavedSection(book, 156);
      assert.deepEqual(await getRun(book.id), survived);

      await restoreOfflineRun(book, { ...surge, endurance: 10, tableRoll: 0 });
      await button('Resolver la tirada guardada').click();
      await page.getByText('Tu resistencia llegó a cero.', { exact: true }).waitFor();
      const fatal = await getRun(book.id);
      assert.equal(fatal.scene, '281');
      assert.equal(fatal.endurance, 0);
      assert.equal(fatal.tableRoll, null);
      await reopenSavedSection(book, 281);
      assert.deepEqual(await getRun(book.id), fatal);

      await restoreOfflineRun(book, { ...night, scene: '266', disciplines: [], inventory: ['Sommerswerd', 'Látigo'] });
      await go(choices.first(), 71);
      assert.equal(await cleave.count(), 1);
      assert.equal(await whip.count(), 1);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarFordTrail(book, run) {
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const ranged = button('Disparar una flecha al Krorn');
      const melee = button('Enfrentarte a los Krorn cuerpo a cuerpo');
      const withMedia = new Set([37, 67, 119, 194, 204, 266, 295, 303, 315]);
      const start = { ...run, scene: '181', dialogueStep: 0, heard: [], initialEndurance: 52,
        endurance: 45, combatSkill: 42, tableRoll: null, disciplines: [], inventory: ['Hacha', 'Comida'] };
      const mentor = ['Pantalla Psíquica', 'Acometida Psíquica', 'Arte de Cazar', 'Medicina',
        'Adivinación', 'Control Animal', 'Concentración'];
      const solaris = ['Arte de Cazar', 'Invisibilidad', 'Sentido de Orientación'];

      async function go(choice, to) {
        await readDialogue();
        await choice.click();
        await scene(to).waitFor();
        if (withMedia.has(to)) await assertOriginalSceneMedia(book.id, to, { effect: to !== 204 });
        return getRun(book.id);
      }

      async function meal(action, to) {
        await button(action).click();
        await choices.first().waitFor();
        return go(choices.first(), to);
      }

      async function scout(saved, random, label, to, expected) {
        await restoreOfflineRun(book, saved);
        await page.evaluate(value => { Math.random = () => value; }, random);
        const arrived = await go(button(label), to);
        assert.equal(arrived.last.roll, expected);
        assert.equal(arrived.tableRoll, null);
        return arrived;
      }

      async function defeatKrorn(enemyEndurance, enemySkill) {
        await readDialogue();
        await round.waitFor();
        await page.evaluate(() => { Math.random = () => .99; });
        await round.click();
        await page.locator('main:not([inert])').waitFor();
        const first = await getRun(book.id);
        assert.equal(first.bookCombat.last.difference, start.combatSkill - 4 - enemySkill);
        assert.equal(first.bookCombat.enemyEndurance, enemyEndurance - first.bookCombat.last.dealt);
        for (let attempt = 0; attempt < 8 && await round.count(); attempt++) {
          await round.click();
          await page.locator('main:not([inert])').waitFor();
        }
        assert.equal((await getRun(book.id)).bookCombat.enemyEndurance, 0);
        return go(choices.first(), 84);
      }

      await restoreOfflineRun(book, start);
      await go(choices.first(), 204);
      const breakfast = await meal('Comer una ración', 295);
      assert.deepEqual(breakfast.inventory, ['Hacha']);
      assert.equal(breakfast.endurance, start.endurance);
      assert.equal(await choices.count(), 1);
      const surprised = await go(choices.first(), 67);
      assert.equal(await ranged.count(), 0);

      await restoreOfflineRun(book, { ...start, inventory: ['Hacha'] });
      await go(choices.first(), 204);
      const hungry = await meal('Seguir sin comer (−3 resistencia)', 295);
      assert.equal(hungry.endurance, start.endurance - 3);

      await restoreOfflineRun(book, { ...breakfast, disciplines: ['Sentido de Orientación'] });
      assert.equal(await choices.count(), 1);
      const heard = await go(choices.first(), 194);
      await scout(heard, .65, 'Acercarte al vado sin hacer ruido', 67, 6);
      await scout(heard, .75, 'Acercarte al vado sin hacer ruido', 335, 7);

      await restoreOfflineRun(book, { ...breakfast, disciplines: solaris });
      const wary = await go(choices.first(), 194);
      const discovered = await scout({ ...wary, tableRoll: 3 }, .95, 'Resolver la tirada guardada · +3', 67, 6);
      const camp = await scout(wary, .45, 'Acercarte al vado sin hacer ruido · +3', 335, 7);
      const crossed = await meal('Cazar para comer', 125);
      assert.equal(crossed.endurance, camp.endurance);
      assert.deepEqual(crossed.inventory, camp.inventory);

      await restoreOfflineRun(book, { ...discovered, disciplines: heard.disciplines,
        inventory: ['Arco', 'Carcaj', '2 Flechas'] });
      const arrow = await go(ranged, 119);
      assert.deepEqual(arrow.inventory, ['Arco', 'Carcaj', '1 Flecha']);
      await reopenSavedSection(book, 119);
      assert.deepEqual(await getRun(book.id), arrow);
      await defeatKrorn(33, 20);
      await go(choices.first(), 146);
      await button('Guardar truchas para 2 Comidas').click();
      await page.locator('.item-gain').filter({ hasText: 'Comida' }).waitFor();
      assert.equal(await button('Guardar trucha para una Comida').count(), 0);
      const suppliedCamp = await go(choices.first(), 335);
      const fed = await meal('Comer una ración', 125);
      assert.equal(fed.endurance, suppliedCamp.endurance);
      assert.deepEqual(fed.inventory, ['Arco', 'Carcaj', '1 Flecha', 'Comida']);

      await restoreOfflineRun(book, { ...surprised, inventory: ['Arco', 'Carcaj', '0 Flechas'] });
      assert.equal(await ranged.count(), 0);
      await go(melee, 315);
      await defeatKrorn(35, 23);
      await go(choices.last(), 335);

      await restoreOfflineRun(book, { ...start, disciplines: mentor });
      await go(choices.last(), 37);
      const rim = await go(choices.first(), 266);
      assert.equal(await choices.count(), 3);
      await go(choices.first(), 303);
      await go(choices.first(), 175);
      await meal('Cazar para comer', 295);

      await restoreOfflineRun(book, { ...rim, disciplines: mentor.slice(0, 6) });
      assert.equal(await choices.count(), 2);
      await go(choices.first(), 71);
      await restoreOfflineRun(book, { ...rim, disciplines: [...mentor.slice(0, 4), 'Invisibilidad', ...mentor.slice(5)] });
      assert.equal(await choices.count(), 2);
      await go(choices.last(), 175);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarPirsi(book, run) {
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const withMedia = new Set([46, 68, 111, 152, 274, 287]);
      const spirit = ['Acometida Psíquica', 'Pantalla Psíquica', 'Concentración', 'Adivinación'];
      const fixture = { ...run, scene: '7', dialogueStep: 0, heard: [], initialEndurance: 52,
        endurance: 45, combatSkill: 42, disciplines: [], inventory: ['Hacha', 'Comida'] };

      async function go(choice, to) {
        await readDialogue();
        await choice.click();
        await scene(to).waitFor();
        if (withMedia.has(to)) await assertOriginalSceneMedia(book.id, to);
        return getRun(book.id);
      }

      async function guideToCamp() {
        await checkTorgarRecordedDialogue(book, 287, [['Capitán', 287], ['Capitán', 287]]);
        await go(choices.first(), 25);
        const arrived = await go(choices.first(), 38);
        assert.equal(arrived.endurance, fixture.endurance);
        assert.deepEqual(arrived.inventory, fixture.inventory);
      }

      async function fightGuests() {
        await page.evaluate(() => { Math.random = () => .99; });
        const enemies = [];
        for (let index = 0; index < 10 && await round.count(); index++) {
          await round.click();
          await page.locator('main:not([inert])').waitFor();
          const { current, enemyEndurance, last } = (await getRun(book.id)).bookCombat;
          enemies.push({ current, enemyEndurance, last });
        }
        const first = enemies[0];
        assert.equal(first.last.difference, fixture.combatSkill - 18);
        assert.equal(first.last.dealt + (first.current === 0 ? first.enemyEndurance : 0), 31);
        assert.equal(enemies.find(enemy => enemy.current === 1).enemyEndurance, 29);
        assert.ok(enemies.some(enemy => enemy.last.difference === fixture.combatSkill - 17));
        assert.equal(enemies.at(-1).current, 2);
        assert.equal(enemies.at(-1).enemyEndurance, 0);
      }

      await restoreOfflineRun(book, { ...fixture, disciplines: spirit });
      await readDialogue();
      assert.equal(await choices.count(), 1);
      await go(choices.first(), 46);
      await go(choices.first(), 287);
      await guideToCamp();

      await restoreOfflineRun(book, { ...fixture, disciplines: spirit.slice(0, -1) });
      await readDialogue();
      assert.equal(await choices.count(), 3);
      await go(choices.nth(1), 287);
      await guideToCamp();

      await restoreOfflineRun(book, fixture);
      await go(choices.first(), 111);
      await checkTorgarRecordedDialogue(book, 111, [['Tabernero', 111]]);
      await go(choices.first(), 274);
      await fightGuests();
      await go(choices.first(), 68);
      await go(choices.first(), 250);
      await button('Comer una ración').click();
      const fed = await go(choices.first(), 242);
      assert.deepEqual(fed.inventory, ['Hacha']);
      await reopenSavedSection(book, 242);
      assert.deepEqual(await getRun(book.id), fed);

      await restoreOfflineRun(book, { ...fixture, disciplines: ['Arte de Cazar'], inventory: ['Hacha'] });
      await go(choices.last(), 152);
      await checkTorgarRecordedDialogue(book, 152, [['Tabernero', 111]]);
      await go(choices.last(), 68);
      await go(choices.first(), 250);
      assert.equal(await button('Cazar para comer').count(), 0);
      await button('Seguir sin comer (−3 resistencia)').click();
      const hungry = await go(choices.first(), 242);
      assert.equal(hungry.endurance, fixture.endurance - 3);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarCetzaBridge(book, run) {
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const surge = button('Usar Acometida Psíquica · −2 de resistencia');
      const withMedia = new Set([13, 63, 107, 124, 139, 180, 227, 261, 316, 338, 347]);
      const fixture = { ...run, scene: '94', dialogueStep: 0, heard: [], tableRoll: null,
        initialEndurance: 52, endurance: 45, combatSkill: 42, disciplines: [], inventory: ['Hacha'] };
      const solaris = ['Invisibilidad', 'Arte de Cazar', 'Sentido de Orientación'];

      async function go(choice, to) {
        await readDialogue();
        await choice.click();
        await scene(to).waitFor();
        if (withMedia.has(to)) await assertOriginalSceneMedia(book.id, to);
        return getRun(book.id);
      }

      async function scout(saved, value, label, to, total) {
        await restoreOfflineRun(book, saved);
        await page.evaluate(random => { Math.random = () => random; }, value);
        const resolved = await go(button(label), to);
        assert.equal(resolved.last.roll, total);
        assert.equal(resolved.tableRoll, null);
        return resolved;
      }

      async function strike(value, action = round) {
        await round.waitFor();
        await page.evaluate(random => { Math.random = () => random; }, value);
        await action.click();
        await page.locator('main:not([inert])').waitFor();
        return getRun(book.id);
      }

      await restoreOfflineRun(book, { ...fixture, disciplines: solaris });
      assert.equal(await choices.count(), 1);
      await go(button('Fundirte con las sombras con el Círculo de Solaris'), 13);
      await go(choices.first(), 124);
      await go(choices.first(), 280);

      const exposed = await scout(fixture, .65, 'Ocultarte bajo el puente', 107, 6);
      assert.equal(await choices.count(), 2);
      assert.equal(await button('Emplear Acometida Psíquica').count(), 0);
      await scout(fixture, .75, 'Ocultarte bajo el puente', 338, 7);
      await go(choices.first(), 124);
      await go(choices.first(), 280);

      const hidden = { ...fixture, disciplines: ['Invisibilidad'] };
      await scout({ ...hidden, tableRoll: 4 }, .99, 'Resolver la tirada guardada · +2', 107, 6);
      await scout(hidden, .55, 'Ocultarte bajo el puente · +2', 338, 7);

      await restoreOfflineRun(book, { ...exposed, disciplines: ['Acometida Psíquica'] });
      assert.equal(await choices.count(), 3);
      await go(button('Emplear Acometida Psíquica'), 139);
      await go(choices.first(), 180);
      const mental = await strike(.75, surge);
      assert.equal(mental.bookCombat.last.difference, fixture.combatSkill - 24 + 4);
      assert.equal(mental.endurance, fixture.endurance - 2);
      const quick = await strike(.85);
      assert.equal(quick.bookCombat.round, 2);
      assert.equal(quick.bookCombat.enemyEndurance, 0);
      assert.equal(quick.scene, '316');
      await assertOriginalSceneMedia(book.id, 316);
      const wounded = quick;
      assert.equal(wounded.endurance, mental.endurance - quick.bookCombat.last.received - 4);
      await reopenSavedSection(book, 316);
      assert.deepEqual(await getRun(book.id), wounded);
      await checkTorgarRecordedDialogue(book, 316, [['Centinela drakkarim', 261], ['Centinelas lencianos', 316]]);
      await go(choices.last(), 227);
      await checkTorgarRecordedDialogue(book, 227, [['Centinela lenciano', 316]]);
      await go(choices.first(), 280);

      for (const [index, outcome] of [[0, 63], [1, 347]]) {
        await restoreOfflineRun(book, wounded);
        const fatal = await go(choices.nth(index), outcome);
        assert.equal(fatal.endurance, 0);
        if (outcome === 347) {
          await checkTorgarRecordedDialogue(book, 347, [['Centinelas lencianos', 316], ['Sargento', 347]]);
        }
        await reopenSavedSection(book, outcome);
        assert.equal((await getRun(book.id)).endurance, 0);
      }

      await restoreOfflineRun(book, { ...exposed, combatSkill: 24, disciplines: ['Ataque Psíquico'] });
      const duel = await go(button('Atacar al Caballero de la Muerte'), 180);
      const exchanged = await strike(.05);
      assert.equal(exchanged.bookCombat.last.difference, 0);
      assert.equal(exchanged.bookCombat.enemyEndurance, 26);
      await strike(.05);
      await strike(.05);
      const slow = await strike(.05);
      assert.equal(slow.bookCombat.round, 4);
      assert.equal(slow.bookCombat.enemyEndurance, 0);
      assert.equal(slow.scene, '261');
      await assertOriginalSceneMedia(book.id, 261);
      assert.equal(slow.endurance, duel.endurance - 12);
      await go(choices.first(), 203);

      await restoreOfflineRun(book, { ...duel, endurance: 12 });
      for (let count = 0; count < 4; count++) await strike(.05);
      const killed = await getRun(book.id);
      assert.equal(killed.scene, '261');
      assert.equal(killed.endurance, 0);
      assert.equal(await choices.count(), 0);
      await reopenSavedSection(book, 261);
      assert.equal((await getRun(book.id)).endurance, 0);

      await restoreOfflineRun(book, exposed);
      const fled = await go(button('Huir hacia el campamento aliado'), 316);
      assert.equal(fled.endurance, exposed.endurance - 4);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarCetzaCharge(book, run) {
      const choices = page.locator('.choice');
      const withMedia = new Set([183, 190, 203, 236, 258, 284, 323]);
      const fresh = { ...run, scene: '203', dialogueStep: 0, heard: [], tableRoll: null,
        initialEndurance: 52, endurance: 40, combatSkill: 42, disciplines: [], inventory: ['Hacha'] };

      async function go(choice, to) {
        await readDialogue();
        await choice.click();
        await scene(to).waitFor();
        if (withMedia.has(to)) await assertOriginalSceneMedia(book.id, to);
        return getRun(book.id);
      }

      async function scout(saved, value, label, to, expected) {
        await restoreOfflineRun(book, saved);
        await page.evaluate(random => { Math.random = () => random; }, value);
        const resolved = await go(button(label), to);
        assert.equal(resolved.last.roll, expected);
        assert.equal(resolved.tableRoll, null);
        return resolved;
      }

      await restoreOfflineRun(book, fresh);
      await assertOriginalSceneMedia(book.id, 203);
      const unscathed = await scout(fresh, .05, 'Arrancarte las flechas', 190, 0);
      assert.equal(unscathed.endurance, fresh.endurance);
      const medic = await scout({ ...fresh, disciplines: ['Medicina'], tableRoll: 6 }, .95,
        'Resolver la tirada guardada · −3 de daño', 190, 6);
      assert.equal(medic.endurance, fresh.endurance - 3);
      await checkTorgarRecordedDialogue(book, 190, [['Centinelas lencianos', 316]]);
      await go(choices.nth(1), 227);
      await go(choices.first(), 280);

      await restoreOfflineRun(book, { ...fresh, endurance: 6, tableRoll: 6 });
      await button('Resolver la tirada guardada').click();
      await page.getByText('Tu resistencia llegó a cero.', { exact: true }).waitFor();
      const fatal = await getRun(book.id);
      assert.equal(fatal.scene, '203');
      assert.equal(fatal.endurance, 0);
      assert.equal(fatal.tableRoll, null);
      await reopenSavedSection(book, 203);
      assert.deepEqual(await getRun(book.id), fatal);

      const common = ['Invisibilidad', 'Sentido de Orientación', 'Concentración', 'Pantalla Psíquica'];
      const field = { ...fresh, scene: '150' };
      await restoreOfflineRun(book, { ...field, disciplines: [...common, 'Adivinación'] });
      assert.equal(await choices.count(), 1);
      await go(button('Examinar el rayo con Adivinación'), 323);
      await go(choices.first(), 42);

      await restoreOfflineRun(book, { ...field, disciplines: [...common, 'Arte de Cazar', 'Acometida Psíquica'] });
      assert.equal(await choices.count(), 1);
      await go(button('Examinar el rayo con Arte de Cazar'), 258);
      await go(choices.first(), 42);

      await restoreOfflineRun(book, { ...field, disciplines: [...common, 'Arte de Cazar'] });
      assert.equal(await choices.count(), 1);
      await go(choices.first(), 42);
      const ride = await go(choices.first(), 284);
      const fall = await scout(ride, .45, 'Resolver la caída del caballo', 236, 4);
      assert.equal(fall.endurance, ride.endurance - 8);
      await reopenSavedSection(book, 236);
      assert.deepEqual(await getRun(book.id), fall);
      await go(choices.first(), 165);

      const trained = { ...ride, disciplines: ['Arte de Cazar', 'Control Animal'] };
      const drift = await scout({ ...trained, tableRoll: 2 }, .05, 'Resolver la tirada guardada · +3', 183, 5);
      assert.equal(drift.endurance, trained.endurance);
      assert.equal(await choices.count(), 3);
      await go(choices.first(), 79);
      await restoreOfflineRun(book, drift);
      await go(choices.nth(1), 334);
      await restoreOfflineRun(book, drift);
      await go(choices.last(), 115);

      await scout({ ...ride, endurance: 8, disciplines: ['Control Animal'] }, .45, 'Resolver la caída del caballo', 236, 4);
      assert.equal((await getRun(book.id)).endurance, 0);
      assert.equal(await choices.count(), 0);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarCetzaRescue(book, run) {
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const surge = button('Usar Acometida Psíquica · −2 de resistencia');
      const medal = button('Guardar la Medalla de Luomi');
      const withMedia = new Set([56, 79, 87, 115, 143, 165, 211, 247, 252, 297, 305, 334]);
      const fixture = { ...run, scene: '165', dialogueStep: 0, heard: [], tableRoll: null,
        initialEndurance: 60, endurance: 52, combatSkill: 55, disciplines: [], inventory: ['Hacha'] };

      async function go(choice, to) {
        await readDialogue();
        await choice.click();
        await scene(to).waitFor();
        if (withMedia.has(to)) await assertOriginalSceneMedia(book.id, to);
        return getRun(book.id);
      }

      async function win(to, enemySkill, expectedEndurance, { action = round, bonus = 0, cost = 0 } = {}) {
        await readDialogue();
        const before = await getRun(book.id);
        await round.waitFor();
        await page.evaluate(() => { Math.random = () => .99; });
        await action.click();
        await page.locator('main:not([inert])').waitFor();
        const battle = await getRun(book.id);
        assert.equal(battle.bookCombat.last.difference, before.combatSkill + bonus - enemySkill);
        assert.equal(battle.bookCombat.last.dealt, expectedEndurance);
        assert.equal(battle.bookCombat.enemyEndurance, 0);
        assert.equal(battle.endurance, before.endurance - cost);
        return go(choices.first(), to);
      }

      await restoreOfflineRun(book, { ...fixture, scene: '236' });
      await go(choices.first(), 165);
      const rescued = await go(choices.first(), 79);
      await checkTorgarRecordedDialogue(book, 79, [['Guardia de Palacio', 79], ['Guardia de Palacio', 79]]);
      await medal.click();
      await page.locator('.item-gain').filter({ hasText: 'Medalla' }).waitFor();
      const awarded = await getRun(book.id);
      assert.deepEqual(awarded.inventory, ['Hacha', 'Medalla']);
      await reopenSavedSection(book, 79);
      assert.deepEqual(await getRun(book.id), awarded);
      assert.equal(await medal.count(), 0);
      await go(choices.last(), 247);
      await go(choices.first(), 115);
      await checkTorgarRecordedDialogue(book, 115, [['Tú', 115]]);
      const temple = await win(297, 22, 32);
      assert.deepEqual(temple.inventory, ['Hacha', 'Medalla']);
      assert.equal(await choices.count(), 1);
      await go(choices.first(), 143);
      await win(56, 25, 33);
      const line = await go(choices.first(), 211);
      await restoreOfflineRun(book, { ...line, disciplines: ['Ataque Psíquico'] });
      await win(87, 24, 31);
      const end = await go(choices.first(), 66);
      assert.deepEqual(end.inventory, ['Hacha', 'Medalla']);

      await restoreOfflineRun(book, { ...temple, disciplines: ['Acometida Psíquica'], inventory: ['Sommerswerd', 'Medalla'] });
      assert.equal(await choices.count(), 1);
      await go(choices.first(), 252);
      await win(305, 40, 50, { action: surge, bonus: 12, cost: 2 });
      await go(choices.first(), 211);
      await win(87, 24, 31, { action: surge, bonus: 12, cost: 2 });
      await go(choices.first(), 66);

      await restoreOfflineRun(book, rescued);
      await readDialogue();
      await go(choices.first(), 115);
      assert.deepEqual((await getRun(book.id)).inventory, ['Hacha']);

      await restoreOfflineRun(book, { ...fixture, scene: '183' });
      await go(choices.nth(1), 334);
      await go(choices.first(), 115);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarCetzaStreets(book, run) {
      const choices = page.locator('.choice');
      const returnShot = button('Disparar al francotirador');
      const aim = button('Apuntar a Shinzar');
      const withMedia = new Set([9, 36, 96, 264, 272, 277, 296, 319]);
      const fresh = { ...run, scene: '66', dialogueStep: 0, heard: [], tableRoll: null, gold: 48,
        initialEndurance: 52, endurance: 44, combatSkill: 42, disciplines: [],
        inventory: ['Arco', 'Carcaj', '2 Flechas'] };

      async function go(choice, to) {
        await readDialogue();
        await choice.click();
        await scene(to).waitFor();
        if (withMedia.has(to)) await assertOriginalSceneMedia(book.id, to);
        return getRun(book.id);
      }

      async function shoot(saved, value, label, to, expected) {
        await restoreOfflineRun(book, saved);
        await page.evaluate(random => { Math.random = () => random; }, value);
        const resolved = await go(button(label), to);
        assert.equal(resolved.last.roll, expected);
        assert.equal(resolved.tableRoll, null);
        return resolved;
      }

      const fatal = await shoot(fresh, .25, 'Esquivar la flecha del francotirador', 264, 2);
      assert.equal(fatal.endurance, 0);
      await reopenSavedSection(book, 264);
      assert.deepEqual(await getRun(book.id), fatal);

      const hurt = await shoot(fresh, .35, 'Esquivar la flecha del francotirador', 121, 3);
      assert.equal(hurt.endurance, fresh.endurance - 2);
      await go(choices.nth(1), 277);
      await button('Guardar el Espadón').click();
      await page.locator('.item-gain').filter({ hasText: 'Espadón' }).waitFor();
      await button('Guardar la Botella de Agua').click();
      await page.locator('.item-gain').filter({ hasText: 'Botella de Agua' }).waitFor();
      await button('Guardar 3 Comidas').click();
      await page.locator('.item-gain').filter({ hasText: 'Comida' }).waitFor();
      await go(choices.first(), 155);
      const packed = await getRun(book.id);
      assert.deepEqual(packed.inventory, ['Arco', 'Carcaj', '2 Flechas', 'Espadón', 'Botella de Agua', '3 Comidas']);
      await go(button('Observar a Shinzar sin disparar'), 73);

      const dodged = await shoot({ ...fresh, disciplines: ['Arte de Cazar'], tableRoll: 3 }, .05,
        'Resolver la tirada guardada · +3', 319, 6);
      assert.equal(dodged.endurance, fresh.endurance);
      const spent = await go(returnShot, 36);
      assert.deepEqual(spent.inventory, ['Arco', 'Carcaj', '1 Flecha']);
      await go(choices.first(), 296);
      await button('Guardar una Flecha').click();
      await page.locator('.item-gain').filter({ hasText: 'Flecha' }).waitFor();
      await button('Guardar 2 Flechas').click();
      await page.locator('.item-gain').filter({ hasText: 'Flecha' }).waitFor();
      await button('Recoger 2 coronas').click();
      await page.locator('.item-gain').filter({ hasText: 'coronas' }).waitFor();
      const loaded = await getRun(book.id);
      assert.equal(loaded.gold, 50);
      assert.deepEqual(loaded.inventory, ['Arco', 'Carcaj', '4 Flechas']);
      await reopenSavedSection(book, 296);
      assert.deepEqual(await getRun(book.id), loaded);
      assert.equal(await button('Guardar una Flecha').count(), 0);

      await go(choices.first(), 155);
      const point = await go(aim, 96);
      const missed = await shoot(point, .75, 'Disparar a Shinzar', 9, 7);
      assert.deepEqual(missed.inventory, ['Arco', 'Carcaj', '3 Flechas']);
      await go(choices.first(), 126);

      const hit = await shoot({ ...point, tableRoll: 8, inventory: [...point.inventory, 'Sommerswerd'] }, .05,
        'Resolver la tirada guardada', 272, 8);
      assert.deepEqual(hit.inventory, ['Arco', 'Carcaj', 'Sommerswerd', '3 Flechas']);
      await go(button('Alzar la Sommerswerd ante Shinzar'), 113);

      await restoreOfflineRun(book, { ...dodged, inventory: ['Arco', 'Carcaj', '0 Flechas'] });
      assert.equal(await returnShot.count(), 0);
      await go(choices.first(), 155);
      assert.equal(await aim.count(), 0);
      await go(choices.first(), 73);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarCetzaReserves(book, run) {
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const withMedia = new Set([16, 21, 44, 105, 148, 173, 197, 206, 225, 288, 310, 345]);
      const fixture = { ...run, scene: '270', dialogueStep: 0, heard: [], tableRoll: null, initialEndurance: 52,
        endurance: 45, combatSkill: 50, disciplines: [], inventory: ['Hacha'] };
      const tutor = ['Sentido de Orientación', 'Arte de Cazar', 'Medicina', 'Invisibilidad', 'Concentración'];

      async function go(choice, to) {
        await readDialogue();
        await choice.click();
        await scene(to).waitFor();
        if (withMedia.has(to)) await assertOriginalSceneMedia(book.id, to);
        return getRun(book.id);
      }

      async function scout(saved, value, label, to, total) {
        await restoreOfflineRun(book, saved);
        await page.evaluate(random => { Math.random = () => random; }, value);
        const resolved = await go(button(label), to);
        assert.equal(resolved.last.roll, total);
        assert.equal(resolved.tableRoll, null);
        return resolved;
      }

      async function win(to, enemyEndurance, difference) {
        await page.evaluate(() => { Math.random = () => .99; });
        await round.click();
        await page.locator('main:not([inert])').waitFor();
        const won = (await getRun(book.id)).bookCombat;
        assert.equal(won.last.difference, difference);
        assert.equal(won.last.dealt, enemyEndurance);
        assert.equal(won.enemyEndurance, 0);
        return go(choices.first(), to);
      }

      const shinzar = { ...fixture, scene: '11', disciplines: ['Arte de Cazar'], inventory: [] };
      const injured = await scout({ ...shinzar, tableRoll: 1 }, .95, 'Resolver la tirada guardada · +2', 310, 3);
      assert.equal(injured.endurance, shinzar.endurance - 8);
      await reopenSavedSection(book, 310);
      assert.deepEqual(await getRun(book.id), injured);
      await go(choices.first(), 321);
      const fallen = await scout({ ...shinzar, endurance: 8 }, .15, 'Esquivar el hacha de Shinzar · +2', 310, 3);
      assert.equal(fallen.endurance, 0);
      assert.equal(await choices.count(), 0);
      await scout(shinzar, .25, 'Esquivar el hacha de Shinzar · +2', 229, 4);

      await restoreOfflineRun(book, fixture);
      const rider = await go(choices.last(), 197);
      await go(choices.last(), 21);
      await go(choices.first(), 49);
      await restoreOfflineRun(book, rider);
      const officer = await go(choices.first(), 105);
      await checkTorgarRecordedDialogue(book, 105, [['Capitán Prarg', 105], ['Capitán Prarg', 105]]);
      await go(choices.first(), 49);

      await restoreOfflineRun(book, { ...officer, disciplines: [...tutor, 'Ataque Psíquico'] });
      await go(choices.last(), 148);
      await checkTorgarRecordedDialogue(book, 148, [['Capitán Prarg', 105], ['Tú', 115]]);
      const street = await win(206, 40, fixture.combatSkill - 24);
      assert.equal(await choices.count(), 1);
      const warning = await go(button('Presentir la emboscada con Sentido de Orientación'), 225);
      await go(choices.first(), 173);
      await go(choices.first(), 288);
      await checkTorgarRecordedDialogue(book, 288, [['Tú', 115]]);
      const granary = await win(44, 40, fixture.combatSkill + 2 - 29 + 2);
      const safe = await scout({ ...granary, tableRoll: 3 }, .05, 'Resolver la tirada guardada · +3', 319, 6);
      assert.equal(safe.endurance, granary.endurance);

      await restoreOfflineRun(book, warning);
      await go(choices.last(), 44);
      await restoreOfflineRun(book, { ...street, disciplines: tutor.slice(0, 4) });
      assert.equal(await choices.count(), 1);
      await go(button('Seguir a los soldados por la callejuela'), 345);
      const alley = await go(choices.last(), 16);
      const struck = await scout(alley, .25, 'Esquivar la flecha del francotirador · +3', 121, 5);
      assert.equal(struck.endurance, alley.endurance - 2);
      const ambushed = await scout({ ...alley, disciplines: [] }, .25, 'Esquivar la flecha del francotirador', 264, 2);
      assert.equal(ambushed.endurance, 0);

      await restoreOfflineRun(book, { ...street, disciplines: [...tutor.slice(1), 'Pantalla Psíquica'] });
      assert.equal(await choices.count(), 1);
      await go(choices.first(), 345);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarTaintor(book, run) {
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const bow = button('Preparar el arco contra el lobo');
      const melee = button('Enfrentar al lobo cuerpo a cuerpo');
      const jarel = ['Jarel', 329];
      const withMedia = new Set([70, 85, 92, 178, 187, 195, 202, 234, 282, 312, 329, 336, 349]);
      const kit = ['Hacha', 'Arco', 'Carcaj', '2 Flechas'];
      const start = { ...run, scene: '51', dialogueStep: 0, heard: [], tableRoll: null, initialEndurance: 60,
        endurance: 52, combatSkill: 53, disciplines: [], inventory: kit, magnakaiMasteries: null };

      async function go(choice, to) {
        await readDialogue();
        await choice.click();
        await scene(to).waitFor();
        if (withMedia.has(to)) await assertOriginalSceneMedia(book.id, to, { effect: to !== 92 });
        return getRun(book.id);
      }

      async function scout(saved, value, label, to, total) {
        await restoreOfflineRun(book, saved);
        await page.evaluate(random => { Math.random = () => random; }, value);
        const resolved = await go(button(label), to);
        assert.equal(resolved.last.roll, total);
        assert.equal(resolved.tableRoll, null);
        return resolved;
      }

      async function strike(value) {
        await page.evaluate(random => { Math.random = () => random; }, value);
        await round.click();
        await page.locator('main:not([inert])').waitFor();
        return getRun(book.id);
      }

      async function leaveForest() {
        await checkTorgarRecordedDialogue(book, 202, [jarel]);
        await go(choices.first(), 282);
        await checkTorgarRecordedDialogue(book, 282, [jarel]);
        await go(choices.first(), 231);
      }

      await restoreOfflineRun(book, start);
      await checkTorgarRecordedDialogue(book, 51, [jarel]);
      await go(choices.first(), 92);
      await checkTorgarRecordedDialogue(book, 92, [jarel, jarel]);
      await go(choices.first(), 85);
      const guardPost = await go(choices.first(), 329);
      await checkTorgarRecordedDialogue(book, 329, [jarel, jarel]);
      const arrow = await go(bow, 70);

      const grazed = await scout({ ...arrow, tableRoll: 2 }, .95, 'Resolver la tirada guardada', 336, 2);
      assert.deepEqual(grazed.inventory, ['Hacha', 'Arco', 'Carcaj', '1 Flecha']);
      await reopenSavedSection(book, 336);
      assert.deepEqual(await getRun(book.id), grazed);
      const unarmed = await strike(.75);
      assert.equal(unarmed.bookCombat.last.difference, start.combatSkill - 4 - 26);
      assert.equal(unarmed.bookCombat.enemyEndurance, 46 - unarmed.bookCombat.last.dealt);
      const armed = await strike(.95);
      assert.equal(armed.bookCombat.last.difference, start.combatSkill - 26);
      assert.equal(armed.bookCombat.enemyEndurance, 0);
      await go(choices.first(), 202);
      await leaveForest();

      const wounded = await scout(arrow, .35, 'Disparar al lobo', 349, 3);
      assert.deepEqual(wounded.inventory, grazed.inventory);
      const immediate = await strike(.95);
      assert.equal(immediate.bookCombat.last.difference, start.combatSkill - 25);
      assert.equal(immediate.bookCombat.last.dealt, 42);
      await go(choices.first(), 202);

      const mastery = { ...arrow, magnakaiMasteries: ['Arco', 'Espada', 'Daga'],
        disciplines: ['Maestría en el Manejo de Armas', 'Arte de Cazar', 'Medicina', 'Invisibilidad',
          'Concentración', 'Sentido de Orientación', 'Control Animal'] };
      const stopped = await scout(mastery, .35, 'Disparar al lobo · +5', 195, 8);
      assert.deepEqual(stopped.inventory, grazed.inventory);
      await go(choices.first(), 202);

      await restoreOfflineRun(book, { ...guardPost, inventory: ['Hacha', 'Arco', 'Carcaj', '0 Flechas'] });
      await readDialogue();
      assert.equal(await bow.count(), 0);
      const pack = await go(melee, 187);
      const quick = await strike(.95);
      assert.equal(quick.bookCombat.last.dealt, 49);
      await go(choices.first(), 202);

      await restoreOfflineRun(book, { ...pack, combatSkill: 27 });
      for (let count = 0; count < 4; count++) await strike(.55);
      await scene(234).waitFor();
      await assertOriginalSceneMedia(book.id, 234);
      const protracted = await getRun(book.id);
      assert.equal(protracted.bookCombat.round, 4);
      assert.equal(protracted.bookCombat.enemyEndurance, 21);

      await scout(protracted, .65, 'Proteger a Jarel', 312, 6);
      const woundedWolf = await strike(.95);
      assert.equal(woundedWolf.bookCombat.last.difference, 6);
      assert.equal(woundedWolf.bookCombat.enemyEndurance + woundedWolf.bookCombat.last.dealt, 36);
      for (let count = 0; count < 4 && await round.count(); count++) await strike(.95);
      assert.equal((await getRun(book.id)).bookCombat.enemyEndurance, 0);
      await go(choices.first(), 178);
      await go(choices.first(), 282);
      await scout({ ...protracted, tableRoll: 2, disciplines: ['Maestría en el Manejo de Armas', 'Arte de Cazar'] },
        .95, 'Resolver la tirada guardada · +5', 178, 7);
      await go(choices.first(), 282);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarMarsh(book, run) {
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const horn = button('Guardar el Cuerno de Gorodon');
      const jarel = ['Jarel', 329];
      const withMedia = new Set([34, 59, 76, 101, 112, 144, 172, 217, 231, 240, 259, 311]);
      const kit = ['Hacha', 'Arco', 'Carcaj', '2 Flechas', 'Comida'];
      const start = { ...run, scene: '282', dialogueStep: 0, heard: [], tableRoll: null,
        initialEndurance: 60, endurance: 52, combatSkill: 53, disciplines: [], inventory: kit };
      const primado = ['Control Animal', 'Invisibilidad', 'Sentido de Orientación', 'Concentración'];

      async function go(choice, to) {
        await readDialogue();
        await choice.click();
        await scene(to).waitFor();
        if (withMedia.has(to)) await assertOriginalSceneMedia(book.id, to, { effect: to !== 259 });
        return getRun(book.id);
      }

      async function land(saved, value, to, expected) {
        await restoreOfflineRun(book, saved);
        await page.evaluate(number => { Math.random = () => number; }, value);
        const arrived = await go(button('Tirar y continuar'), to);
        assert.equal(arrived.last.roll, expected);
        assert.equal(arrived.tableRoll, null);
        return arrived;
      }

      async function strike(value) {
        await page.evaluate(number => { Math.random = () => number; }, value);
        await round.click();
        await page.locator('main:not([inert])').waitFor();
        return getRun(book.id);
      }

      async function meal(label) {
        await button(label).click();
        await choices.first().waitFor();
      }

      await restoreOfflineRun(book, start);
      await go(choices.first(), 231);
      await checkTorgarRecordedDialogue(book, 231, [jarel, jarel, jarel]);
      const bank = await go(choices.first(), 240);
      await checkTorgarRecordedDialogue(book, 240, [jarel]);
      assert.equal(await choices.count(), 1);
      const threatened = await go(button('Enfrentarte al Gorodon con Jarel'), 172);
      await restoreOfflineRun(book, { ...threatened, combatSkill: 29 });
      const first = await strike(.15);
      assert.equal(first.bookCombat.last.difference, 0);
      assert.equal(first.bookCombat.last.dealt, 3);
      assert.equal(first.bookCombat.enemyEndurance, 33);
      assert.equal(first.endurance, threatened.endurance - 3);
      for (let count = 0; count < 4 && await round.count(); count++) await strike(.95);
      assert.equal((await getRun(book.id)).bookCombat.enemyEndurance, 0);
      await go(choices.first(), 217);
      await checkTorgarRecordedDialogue(book, 217, [jarel]);
      await horn.click();
      await page.locator('.item-gain').filter({ hasText: 'Cuerno de Gorodon' }).waitFor();
      const trophy = await getRun(book.id);
      assert.deepEqual(trophy.inventory, [...kit, 'Cuerno de Gorodon']);
      await reopenSavedSection(book, 217);
      assert.deepEqual(await getRun(book.id), trophy);
      assert.equal(await horn.count(), 0);
      const marsh = await go(choices.first(), 144);

      await restoreOfflineRun(book, { ...bank, disciplines: primado });
      await readDialogue();
      assert.equal(await choices.count(), 1);
      await go(button('Apartar al Gorodon con Control Animal'), 112);
      const avoided = await go(choices.first(), 144);
      assert.deepEqual(avoided.inventory, kit);
      assert.equal(avoided.endurance, start.endurance);

      await restoreOfflineRun(book, { ...bank, disciplines: primado.slice(0, 3) });
      await go(button('Enfrentarte al Gorodon con Jarel'), 172);
      await restoreOfflineRun(book, { ...bank, disciplines: [...primado.slice(1), 'Medicina'] });
      await go(button('Enfrentarte al Gorodon con Jarel'), 172);

      const shore = await land({ ...marsh, combatSkill: start.combatSkill }, .45, 59, 4);
      await meal('Comer una ración');
      const shot = await go(button('Disparar al Bhakish'), 76);
      assert.deepEqual(shot.inventory, ['Hacha', 'Arco', 'Carcaj', 'Cuerno de Gorodon', '1 Flecha']);
      await checkTorgarRecordedDialogue(book, 76, [jarel]);
      assert.equal((await strike(.95)).bookCombat.last.dealt, 25);
      const alarm = await go(choices.first(), 34);
      assert.equal(alarm.endurance, shore.endurance - 2);
      await reopenSavedSection(book, 34);
      assert.deepEqual(await getRun(book.id), alarm);
      await go(choices.first(), 101);
      await checkTorgarRecordedDialogue(book, 101, [jarel]);
      await go(choices.first(), 209);

      await restoreOfflineRun(book, { ...shore, disciplines: ['Ataque Psíquico'], inventory: ['Hacha', 'Arco', 'Carcaj', '0 Flechas'] });
      await meal('Seguir sin comer (−3 resistencia)');
      assert.equal(await button('Disparar al Bhakish').count(), 0);
      const melee = await go(button('Prepararte para el combate'), 311);
      assert.equal(melee.endurance, shore.endurance - 3);
      await checkTorgarRecordedDialogue(book, 311, [jarel]);
      const defense = await strike(.95);
      assert.equal(defense.bookCombat.last.dealt, 28);
      assert.equal(defense.bookCombat.last.difference, start.combatSkill - 21);
      await go(choices.first(), 34);

      const calm = await land({ ...avoided, disciplines: [] }, .55, 259, 5);
      await meal('Comer una ración');
      const fed = await go(choices.first(), 101);
      assert.equal(fed.endurance, calm.endurance);
      assert.deepEqual(fed.inventory, kit.slice(0, -1));
      await restoreOfflineRun(book, { ...calm, inventory: kit.slice(0, -1) });
      await meal('Seguir sin comer (−3 resistencia)');
      const hungry = await go(choices.first(), 101);
      assert.equal(hungry.endurance, calm.endurance - 3);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarTorg(book, run) {
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const withMedia = new Set([28, 97, 169, 170, 191, 209, 226, 245, 309]);
      const start = { ...run, scene: '101', dialogueStep: 0, heard: [], tableRoll: null,
        initialEndurance: 56, endurance: 48, combatSkill: 53, disciplines: [], inventory: ['Hacha'] };
      const tutor = ['Sentido de Orientación', 'Arte de Cazar', 'Control Animal', 'Invisibilidad', 'Concentración'];

      async function go(choice, to) {
        await readDialogue();
        await choice.click();
        await scene(to).waitFor();
        if (withMedia.has(to)) await assertOriginalSceneMedia(book.id, to);
        return getRun(book.id);
      }

      async function strike(value) {
        await readDialogue();
        await page.evaluate(number => { Math.random = () => number; }, value);
        await round.click();
        await page.locator('main:not([inert])').waitFor();
        return getRun(book.id);
      }

      async function quick(to, skillDifference, opponentEndurance) {
        const won = await strike(.95);
        assert.equal(won.bookCombat.last.difference, skillDifference);
        assert.equal(won.bookCombat.last.dealt, opponentEndurance);
        assert.equal(won.bookCombat.enemyEndurance, 0);
        if (won.scene === String(to)) {
          await scene(to).waitFor();
          await assertOriginalSceneMedia(book.id, to);
          return won;
        }
        return go(choices.first(), to);
      }

      async function crossToRoad() {
        await go(choices.first(), 226);
        await go(choices.first(), 97);
        return go(choices.first(), 140);
      }

      await restoreOfflineRun(book, start);
      const stalled = await go(choices.first(), 209);
      assert.equal(await choices.count(), 1);
      const surprised = await go(button('Intentar liberar la lancha'), 28);
      await quick(169, start.combatSkill - 29 - 3, 36);
      const survivor = await crossToRoad();
      assert.equal(survivor.endurance, start.endurance);

      await restoreOfflineRun(book, { ...stalled, disciplines: tutor.slice(0, 4) });
      assert.equal(await choices.count(), 1);
      await go(button('Intentar liberar la lancha'), 28);
      await quick(169, start.combatSkill - 29, 36);

      await restoreOfflineRun(book, { ...stalled, disciplines: [...tutor.slice(1), 'Medicina'] });
      assert.equal(await choices.count(), 1);
      await go(button('Intentar liberar la lancha'), 28);
      await restoreOfflineRun(book, { ...stalled, disciplines: tutor });
      assert.equal(await choices.count(), 1);
      await go(button('Advertir a Jarel con Sentido de Orientación'), 191);
      const ready = await go(choices.first(), 245);
      await quick(169, start.combatSkill + 2 - 21, 36);

      for (const [encounter, combatSkill] of [[surprised, 29], [ready, 19]]) {
        await restoreOfflineRun(book, { ...encounter, combatSkill });
        for (let index = 0; index < 4; index++) await strike(.55);
        const overdue = await getRun(book.id);
        assert.equal(overdue.scene, encounter.scene);
        assert.equal(overdue.bookCombat.round, 4);
        assert.ok(overdue.bookCombat.enemyEndurance > 0);
        assert.equal(await choices.count(), 0);
        let long = overdue;
        let beforeLast = overdue;
        for (let index = 0; index < 4 && await round.count(); index++) {
          beforeLast = long;
          long = await strike(.55);
        }
        assert.ok(long.bookCombat.round > 4);
        assert.equal(long.bookCombat.enemyEndurance, 0);
        await scene(309).waitFor();
        await assertOriginalSceneMedia(book.id, 309);
        const injured = await getRun(book.id);
        assert.equal(injured.endurance, beforeLast.endurance - long.bookCombat.last.received - 2);
        await reopenSavedSection(book, 309);
        assert.deepEqual(await getRun(book.id), injured);
        await crossToRoad();
      }

      for (const cabin of ['132', '216']) {
        await restoreOfflineRun(book, { ...start, scene: cabin });
        await quick(170, start.combatSkill - 24, 36);
        await quick(239, start.combatSkill - 17, 24);
        await go(choices.first(), 250);
      }
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTiempoBaylon(book, run) {
      const choices = page.locator('.choice');
      const ownSections = new Set([25, 42, 59, 65, 116, 146, 169, 192, 216, 218, 304, 339, 344]);
      const ambientOnly = new Set([25, 59]);
      const mentor = ['Arte de Cazar', 'Sentido de Orientación', 'Invisibilidad', 'Control Animal', 'Medicina',
        'Adivinación', 'Concentración'];
      const start = { ...run, scene: '247', dialogueStep: 0, heard: [], endurance: 34, initialEndurance: 34,
        inventory: ['Arco', 'Carcaj', '1 Flecha'], disciplines: mentor.slice(0, 5), magnakaiMasteries: null };
      const restore = async (section, changes = {}) =>
        restoreOfflineRun(book, { ...start, scene: String(section), ...changes });
      async function go(choice, target) {
        await readDialogue();
        await choice.click();
        await scene(target).waitFor();
        await page.locator('main:not([inert])').waitFor();
        if (ownSections.has(target)) {
          await assertOriginalSceneMedia(book.id, target, { effect: !ambientOnly.has(target),
            visible: target !== 25 });
        }
        return getRun(book.id);
      }
      async function dodge(roll, target) {
        await page.evaluate(value => { Math.random = () => (value + .01) / 10; }, roll);
        const saved = await go(button('Esquivar el dardo del claro'), target);
        assert.equal(saved.last.automatic, true);
        assert.equal(saved.last.roll, roll);
        return saved;
      }

      await restore(247);
      const oriented = await go(button('Orientarte desde el árbol caído'), 59);
      assert.deepEqual(oriented.disciplines, start.disciplines);
      const usedArrow = await go(button('Disparar una flecha hacia las ramas'), 339);
      assert.deepEqual(usedArrow.inventory, ['Arco', 'Carcaj', '0 Flechas']);
      await reopenSavedSection(book, 339);
      assert.deepEqual(await getRun(book.id), usedArrow);

      await restore(59, { inventory: usedArrow.inventory });
      assert.equal(await button('Disparar una flecha hacia las ramas').count(), 0);
      const underCover = await go(button('Refugiarte tras el árbol con Odel'), 218);
      assert.deepEqual(underCover.inventory, usedArrow.inventory);

      await restore(247, { disciplines: mentor.slice(0, 4) });
      await go(button('Seguir a Odel'), 192);
      const poison = await dodge(3, 65);
      assert.equal(poison.endurance, start.endurance);
      assert.equal(await button('Tratar la herida con Medicina').count(), 0);
      await go(button('Resistir el veneno del dardo'), 324);
      await restore(65, { disciplines: mentor });
      await go(button('Tratar la herida con Medicina'), 255);

      await restore(192);
      const wounded = await dodge(4, 146);
      assert.equal(wounded.endurance, start.endurance - 4);
      await button('Guardar los Hongos del Árbol de Baylon').click();
      await page.locator('.item-gain').filter({ hasText: 'Hongos del Árbol de Baylon' }).waitFor();
      const fungi = await getRun(book.id);
      assert.equal(fungi.inventory.at(-1), 'Hongos del Árbol de Baylon');
      await reopenSavedSection(book, 146);
      assert.deepEqual(await getRun(book.id), fungi);
      assert.equal(await button('Guardar los Hongos del Árbol de Baylon').count(), 0);
      await go(choices.first(), 82);
      await restore(192);
      assert.equal((await dodge(7, 146)).endurance, start.endurance - 4);
      await restore(192);
      assert.equal((await dodge(8, 304)).endurance, start.endurance);

      for (const discipline of ['Sentido de Orientación', 'Adivinación']) {
        await restore(131, { disciplines: [discipline] });
        await go(button('Examinar la cerradura con tus disciplinas'), 116);
        await go(choices.first(), 25);
      }
      await restore(131, { disciplines: [] });
      await go(button('Examinar los símbolos'), 25);
      assert.equal(await choices.count(), 4);
      await button('Ver los símbolos de la puerta').click();
      const reference = page.getByRole('dialog').getByRole('img', { name: 'Dibujo para resolver el acertijo' });
      await reference.evaluate(img => img.decode());
      await page.keyboard.press('Escape');

      let endurance = start.endurance;
      for (const [group, destination] of [['A', 216], ['B', 344], ['D', 169]]) {
        const shocked = await go(button('Trazar el grupo ' + group), destination);
        endurance -= 10;
        assert.equal(shocked.endurance, endurance);
        await reopenSavedSection(book, destination);
        assert.deepEqual(await getRun(book.id), shocked);
        assert.equal((await go(choices.first(), 25)).endurance, endurance);
      }
      const inside = await go(button('Trazar el grupo C'), 42);
      assert.equal(inside.endurance, endurance);
      await go(choices.first(), 54);
      await restore(25, { endurance: 10 });
      assert.equal((await go(button('Trazar el grupo A'), 216)).endurance, 0);
      assert.equal(await scene(216).locator('.choice').count(), 0);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTiempoCrypt(book, run) {
      const choices = page.locator('.choice');
      const ownSections = new Set([7, 54, 82, 91, 107, 178, 181, 221, 255, 320, 324]);
      const ambientOnly = new Set([91, 178, 181, 255]);
      const sword = 'Espadón de Corazón de Hierro';
      const start = { ...run, dialogueStep: 0, heard: [], inventory: ['Arco', 'Carcaj', '1 Flecha'],
        disciplines: ['Arte de Cazar', 'Sentido de Orientación', 'Medicina'], magnakaiMasteries: null };
      const restore = (section, changes = {}) =>
        restoreOfflineRun(book, { ...start, scene: String(section), ...changes });
      async function go(choice, target) {
        await readDialogue();
        await choice.click();
        await scene(target).waitFor();
        await page.locator('main:not([inert])').waitFor();
        if (ownSections.has(target)) await assertOriginalSceneMedia(book.id, target, { effect: !ambientOnly.has(target) });
        return getRun(book.id);
      }
      async function take(label) {
        await button(label).click();
        await page.locator('.item-gain').filter({ hasText: sword }).waitFor();
        return getRun(book.id);
      }

      await restore(42, { inventory: ['Sommerswerd'] });
      await go(choices.first(), 54);
      assert.equal(await button('Acercarte al arco azul').count(), 0);
      await go(button('Acercarte con la Sommerswerd'), 107);
      assert.deepEqual((await go(choices.first(), 320)).inventory, ['Sommerswerd']);
      await go(choices.first(), 200);

      await restore(42);
      await go(choices.first(), 54);
      assert.equal(await button('Acercarte con la Sommerswerd').count(), 0);
      await go(button('Acercarte al arco azul'), 221);
      await go(choices.last(), 181);
      assert.deepEqual((await go(choices.first(), 320)).inventory, start.inventory);

      await restore(221);
      await go(choices.first(), 7);
      const gathered = await take('Guardar el ' + sword);
      assert.deepEqual(gathered.inventory, [...start.inventory, sword]);
      await reopenSavedSection(book, 7);
      assert.deepEqual(await getRun(book.id), gathered);
      assert.equal(await button('Guardar el ' + sword).count(), 0);
      assert.deepEqual((await go(choices.first(), 251)).inventory, gathered.inventory);

      const full = ['Carcaj', 'Escudo', 'Casco', 'Cota de Malla', 'Sello de Hammerdal', 'Cuerno de Gorodon',
        'Llave de Hueso', 'Brazalete de Oro', 'Talismán Ookor', 'Mapa de Serocca', 'Piedra Imán', 'Llave de Cobre'];
      await restore(7, { inventory: full });
      assert.equal(await button('Guardar el ' + sword).count(), 0);
      const traded = await take('Dejar Escudo y guardar el ' + sword);
      assert.deepEqual(traded.inventory, [...full.filter(item => item !== 'Escudo'), sword]);
      assert.equal(await button('Guardar el ' + sword).count(), 0);

      await restore(339);
      await go(choices.first(), 91);
      assert.deepEqual((await go(choices.first(), 185)).inventory, start.inventory);
      await restore(65, { disciplines: [...start.disciplines, 'Adivinación', 'Concentración', 'Control Animal', 'Invisibilidad'] });
      const recovered = await go(button('Tratar la herida con Medicina'), 255);
      assert.equal(recovered.endurance, start.endurance);
      await go(choices.first(), 82);
      await go(choices.first(), 178);
      await go(choices.first(), 185);
      await restore(65);
      assert.equal((await go(button('Resistir el veneno del dardo'), 324)).endurance, 0);
      assert.equal(await scene(324).locator('.choice').count(), 0);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTiempoRoof(book, run) {
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const ownSections = new Set([17, 22, 32, 45, 76, 97, 113, 123, 136, 147, 151, 171, 200, 206, 237, 249, 251, 263,
        274, 287, 306, 326, 333]);
      const ambientOnly = new Set([32, 251]);
      const start = { ...run, dialogueStep: 0, heard: [], inventory: ['Espada', 'Arco', 'Carcaj', '1 Flecha'],
        disciplines: ['Arte de Cazar'], magnakaiMasteries: null, combatSkill: 56, endurance: 33, initialEndurance: 33 };
      const restore = (section, changes = {}) =>
        restoreOfflineRun(book, { ...start, scene: String(section), ...changes });
      async function go(choice, target) {
        await readDialogue();
        await choice.click();
        await scene(target).waitFor();
        await page.locator('main:not([inert])').waitFor();
        if (ownSections.has(target)) await assertOriginalSceneMedia(book.id, target, { effect: !ambientOnly.has(target) });
        return getRun(book.id);
      }

      await restore(7, { inventory: [...start.inventory, 'Espadón de Corazón de Hierro'] });
      const left = await go(choices.first(), 251);
      assert.equal(left.inventory.at(-1), 'Espadón de Corazón de Hierro');
      await go(choices.first(), 320);
      await go(choices.first(), 200);
      const aiming = await go(button('Preparar el arco'), 32);
      assert.deepEqual(aiming.inventory, left.inventory);

      const shots = [
        { area: 'celada', section: 76, results: [249, 171, 113] },
        { area: 'garganta', section: 151, results: [147, 326, 17] },
        { area: 'pecho', section: 333, results: [45, 263, 287] }
      ];
      for (const { area, section, results } of shots) {
        for (const [index, value] of [4, 5, 9].entries()) {
          await restore(32);
          const shot = await go(button('Disparar a la ' + area).or(button('Disparar al ' + area)), section);
          assert.deepEqual(shot.inventory, ['Espada', 'Arco', 'Carcaj', '0 Flechas']);
          await page.evaluate(roll => { Math.random = () => (roll + .5) / 10; }, value);
          const outcome = await go(button('Resolver el disparo'), results[index]);
          assert.equal(outcome.last.roll, value);
          assert.equal(outcome.last.automatic, true);
          assert.deepEqual(outcome.inventory, shot.inventory);
          const combat = await go(choices.first(), [22, 97, 206][index]);
          assert.deepEqual(combat.inventory, shot.inventory);
          assert.equal(combat.endurance, start.endurance);
        }
      }

      await restore(200, { inventory: ['Espada', 'Arco', 'Carcaj', '0 Flechas'] });
      assert.equal(await button('Preparar el arco').count(), 0);
      await go(button('Interceptar al guerrero'), 274);
      const numeric = await page.evaluate(async id => {
        const { load } = await import('./src/storage.js');
        const { combatTable } = await import('./src/combat-table.js');
        const table = await combatTable(await load('books', id));
        return table.findIndex(row => Number.isFinite(row.at(-1)[0]) && row.at(-1)[0] >= 6 && row.at(-1)[1] === 0);
      }, book.id);
      assert.ok(numeric >= 0);
      for (let attempt = 0; attempt < 4 && (await getRun(book.id)).scene === '274'; attempt++) {
        const before = await getRun(book.id);
        await page.evaluate(value => { Math.random = () => (value + .5) / 10; }, numeric);
        await round.click();
        await page.waitForFunction(async ({ id, prior }) => {
          const { load } = await import('./src/storage.js');
          const after = await load('runs', id);
          return after.scene !== '274' || after.bookCombat?.round > prior;
        }, { id: book.id, prior: before.bookCombat?.round ?? 0 });
        await page.locator('main:not([inert])').waitFor();
      }
      await scene(306).waitFor();
      await assertOriginalSceneMedia(book.id, 306);
      const retreat = await getRun(book.id);
      assert.ok(retreat.bookCombat.enemyEndurance <= 20);
      assert.ok(retreat.bookCombat.enemyEndurance > 0);
      assert.equal(retreat.bookCombat.last.automaticKill, undefined);
      await reopenSavedSection(book, 306);
      assert.deepEqual(await getRun(book.id), retreat);
      await go(choices.first(), 237);
      await go(choices.first(), 68);

      await restore(200);
      await go(button('Ordenarle que se aparte de las piedras'), 136);
      await go(choices.first(), 22);
      const decisive = await page.evaluate(async id => {
        const { load } = await import('./src/storage.js');
        const { combatTable } = await import('./src/combat-table.js');
        const table = await combatTable(await load('books', id));
        return table.findIndex(row => row.at(-1)[0] === null && row.at(-1)[1] === 0);
      }, book.id);
      assert.ok(decisive >= 0);
      await page.evaluate(value => { Math.random = () => (value + .5) / 10; }, decisive);
      const won = await go(round, 123);
      assert.equal(won.bookCombat.last.automaticKill, true);
      assert.equal(won.bookCombat.enemyEndurance, 0);
      await reopenSavedSection(book, 123);
      assert.deepEqual(await getRun(book.id), won);
      await go(choices.first(), 237);
      for (const [section, skill, endurance] of [[97, 27, 34], [206, 25, 30]]) {
        await restore(section);
        const opponent = await page.evaluate(async id => {
          const { load } = await import('./src/storage.js');
          const { combatEncounter } = await import('./src/book-combat.js');
          return combatEncounter((await load('books', id)).book, await load('runs', id))?.enemies[0];
        }, book.id);
        assert.deepEqual([opponent.skill, opponent.endurance], [skill, endurance]);
        await page.evaluate(value => { Math.random = () => (value + .5) / 10; }, decisive);
        assert.equal((await go(round, 123)).bookCombat.last.automaticKill, true);
      }
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTiempoNecropolis(book, run) {
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const ownSections = new Set([8, 55, 68, 90, 101, 213, 246, 346]);
      const ambientOnly = new Set([55, 213, 346]);
      const sober = { ...run, dialogueStep: 0, heard: [], inventory: ['Espada'], combatSkill: 22,
        endurance: 44, initialEndurance: 44, disciplines: [], magnakaiMasteries: null };
      const restore = (section, changes = {}) =>
        restoreOfflineRun(book, { ...sober, scene: String(section), ...changes });
      async function go(choice, target) {
        await readDialogue();
        await choice.click();
        await scene(target).waitFor();
        await page.locator('main:not([inert])').waitFor();
        if (ownSections.has(target)) await assertOriginalSceneMedia(book.id, target, { effect: !ambientOnly.has(target) });
        return getRun(book.id);
      }
      async function roll(value, action = round) {
        const before = await getRun(book.id);
        await page.evaluate(n => { Math.random = () => (n + .5) / 10; }, value);
        await action.click();
        await page.waitForFunction(async ({ id, prior }) => {
          const { load } = await import('./src/storage.js');
          return (await load('runs', id)).bookCombat?.round > prior;
        }, { id: book.id, prior: before.bookCombat?.round ?? 0 });
        await page.locator('main:not([inert])').waitFor();
        return getRun(book.id);
      }

      await restore(237);
      await go(choices.first(), 68);
      for (const difference of [-7, -7, -4]) {
        const state = await roll(2);
        assert.equal(state.bookCombat.last.difference, difference);
        assert.ok(state.endurance > 0);
      }
      await restore(68, { disciplines: ['Arte de Cazar', 'Ataque Psíquico'] });
      assert.equal((await roll(2)).bookCombat.last.difference, -4);
      await restore(68, { disciplines: ['Acometida Psíquica'] });
      assert.equal((await roll(2, button('Usar Acometida Psíquica · −2 de resistencia'))).bookCombat.last.difference, -3);

      await restore(68, { combatSkill: 56, endurance: 25, combatLoss: 19 });
      const decisive = await page.evaluate(async id => {
        const { load } = await import('./src/storage.js');
        const { combatTable } = await import('./src/combat-table.js');
        const table = await combatTable(await load('books', id));
        return table.findIndex(row => row.at(-1)[0] === null && row.at(-1)[1] === 0);
      }, book.id);
      assert.ok(decisive >= 0);
      assert.equal((await roll(decisive)).bookCombat.enemyEndurance, 0);
      const renewed = await go(choices.first(), 101);
      assert.equal(renewed.endurance, 44);
      assert.equal(renewed.combatLoss, 0);
      await reopenSavedSection(book, 101);
      assert.deepEqual(await getRun(book.id), renewed);

      await go(choices.first(), 90);
      const blade = 'Sable del Guerrero Escarlata';
      assert.deepEqual((await go(button('Recoger el sable'), 8)).inventory, ['Espada', blade]);
      await go(choices.first(), 246);
      assert.equal(await button('Buscar refugio con tus disciplinas').count(), 0);
      await go(button('Buscar un escondite'), 55);
      assert.equal(await choices.count(), 3);

      await restore(90, { inventory: ['Daga', 'Arco', 'Sommerswerd', 'Carcaj', '2 Flechas'] });
      assert.equal(await button('Recoger el sable').count(), 0);
      const exchanged = await go(button('Dejar Daga y recoger el sable'), 8);
      assert.deepEqual(exchanged.inventory, ['Arco', 'Sommerswerd', 'Carcaj', '2 Flechas', blade]);
      await reopenSavedSection(book, 8);
      assert.deepEqual(await getRun(book.id), exchanged);
      await restore(90, { disciplines: ['Adivinación'] });
      const skipped = await go(button('Dejar el sable'), 346);
      assert.deepEqual(skipped.inventory, sober.inventory);
      await go(choices.first(), 246);
      await go(button('Buscar refugio con tus disciplinas'), 213);

      for (const [inventory, disciplines, masteries, bonus, value, destination] of [
        [['Arco', 'Carcaj', '1 Flecha'], ['Maestría en el Manejo de Armas'], ['Arco', 'Daga', 'Lanza'], 3, 2, 171],
        [['Arco de Plata de Duadon', 'Carcaj', '1 Flecha'], [], null, 3, 2, 171],
        [['Arco de Plata de Duadon', 'Carcaj', '1 Flecha'], ['Maestría en el Manejo de Armas'], ['Arco', 'Daga', 'Lanza'], 6, 3, 113]
      ]) {
        await restore(32, { inventory, disciplines, magnakaiMasteries: masteries });
        await go(button('Disparar a la celada'), 76);
        await page.evaluate(n => { Math.random = () => (n + .5) / 10; }, value);
        const landed = await go(button('Resolver el disparo · +' + bonus), destination);
        assert.equal(landed.last.roll, value + bonus);
        assert.deepEqual(landed.inventory, [...inventory.slice(0, -1), '0 Flechas']);
      }
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTiempoBaylonTomb(book, run) {
      const choices = page.locator('.choice');
      const ownSections = new Set([2, 34, 133, 166, 197, 272, 298, 315, 331]);
      const start = { ...run, dialogueStep: 0, heard: [], inventory: ['Espada', '2 Petardos'], combatSkill: 48,
        endurance: 37, initialEndurance: 37, disciplines: [], magnakaiMasteries: null };
      const mentor = ['Medicina', 'Adivinación', 'Arte de Cazar', 'Control Animal',
        'Invisibilidad', 'Concentración', 'Sentido de Orientación'];
      const restore = (section, changes = {}) =>
        restoreOfflineRun(book, { ...start, scene: String(section), ...changes });
      async function go(choice, target) {
        await readDialogue();
        await choice.click();
        await scene(target).waitFor();
        await page.locator('main:not([inert])').waitFor();
        if (ownSections.has(target)) await assertOriginalSceneMedia(book.id, target, {
          effect: target !== 315, visible: ![166, 315].includes(target)
        });
        return getRun(book.id);
      }
      const escape = choices.filter({ hasText: /abandonar.*combate|tumba de baylon/iu });
      const round = button('Tirar para el próximo asalto');
      async function decisiveRoll() {
        const value = await page.evaluate(async id => {
          const { load } = await import('./src/storage.js');
          const { combatTable } = await import('./src/combat-table.js');
          const table = await combatTable(await load('books', id));
          return table.findIndex(row => row.at(-1)[0] === null && row.at(-1)[1] === 0);
        }, book.id);
        assert.ok(value >= 0);
        await page.evaluate(n => { Math.random = () => (n + .5) / 10; }, value);
      }
      async function win(expectedEndurance) {
        await decisiveRoll();
        await round.click();
        await choices.last().waitFor();
        const won = await getRun(book.id);
        assert.equal(won.bookCombat.enemyEndurance, 0);
        assert.equal(won.endurance, expectedEndurance);
        await go(choices.last(), 133);
        await go(choices.first(), 27);
      }

      for (const [index, section] of [[0, 272], [1, 331]]) {
        await restore(55);
        await go(choices.nth(index), section);
        const blast = await go(button('Lanzar un Petardo'), 2);
        assert.deepEqual(blast.inventory, ['Espada', '1 Petardo']);
        await reopenSavedSection(book, 2);
        assert.deepEqual(await getRun(book.id), blast);
        await go(choices.first(), 34);
        await win(start.endurance - 2);
      }

      await restore(55, { inventory: ['Espada'] });
      await go(choices.first(), 272);
      assert.equal(await button('Lanzar un Petardo').count(), 0);
      await go(button('Combatir a los Agtahs anfibios'), 103);
      await restore(55, { inventory: ['Espada'] });
      await go(choices.nth(1), 331);
      assert.equal(await button('Lanzar un Petardo').count(), 0);
      await go(button('Combatir a las ratas del caos'), 187);

      await restore(246);
      await go(button('Enfrentarte a los guardianes'), 298);
      await decisiveRoll();
      const escaped = await go(escape, 166);
      assert.equal(escaped.endurance, start.endurance - 2);
      assert.equal(escaped.tiempoBaylonVisited, true);
      await reopenSavedSection(book, 166);
      assert.deepEqual(await getRun(book.id), escaped);
      await go(button('Estudiar los símbolos de Baylon'), 315);
      await button('Ver los símbolos de la puerta').click();
      await page.getByRole('dialog').getByRole('img', { name: 'Dibujo para resolver el acertijo' }).evaluate(img => img.decode());
      await page.keyboard.press('Escape');
      await go(button('Elegir el grupo B'), 253);

      await restore(213, { disciplines: mentor });
      await go(choices.last(), 166);
      await go(button('Examinar el sello de la tumba'), 197);
      await go(choices.first(), 315);
      await restore(298, { disciplines: mentor, tiempoBaylonVisited: true });
      assert.equal(await escape.count(), 0);
      await win(start.endurance);
      await restore(298, { disciplines: mentor.slice(0, 6), tiempoBaylonVisited: true });
      await win(start.endurance - 2);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTiempoBaylonWine(book, run) {
      const choices = page.locator('.choice');
      const ownSections = new Set([14, 66, 88, 99, 125, 154, 223, 253, 261, 323]);
      const first = { ...run, dialogueStep: 0, heard: [], inventory: ['Espada', 'Comida'],
        endurance: 19, initialEndurance: 35, disciplines: [], magnakaiMasteries: null, tiempoBaylonVisited: true };
      const mentor = ['Medicina', 'Adivinación', 'Arte de Cazar', 'Control Animal', 'Invisibilidad',
        'Concentración', 'Sentido de Orientación'];
      const restore = (section, changes = {}) => restoreOfflineRun(book, { ...first, scene: String(section), ...changes });
      async function go(choice, destination) {
        await choice.click();
        await scene(destination).waitFor();
        await page.locator('main:not([inert])').waitFor();
        if (ownSections.has(destination)) {
          await assertOriginalSceneMedia(book.id, destination, { effect: ![154, 223].includes(destination) });
        }
        return getRun(book.id);
      }
      const flask = 'Frasco de Plata · 2 tragos';
      async function keep(label) {
        await button(label).click();
        await page.locator('.item-gain').filter({ hasText: 'Frasco de Plata' }).waitFor();
        return getRun(book.id);
      }

      for (const [group, trap] of [['A', 14], ['C', 125], ['D', 88]]) {
        await restore(315, { disciplines: mentor.slice(0, 6) });
        await go(button('Elegir el grupo ' + group), trap);
        assert.equal(await button('Neutralizar el veneno con Medicina').count(), 0);
        const poisoned = await go(button('Resistir el gas venenoso'), 99);
        assert.equal(poisoned.endurance, 0);
        await reopenSavedSection(book, 99);
        assert.deepEqual(await getRun(book.id), poisoned);

        await restore(315, { disciplines: mentor });
        await go(button('Elegir el grupo ' + group), trap);
        const safe = await go(button('Neutralizar el veneno con Medicina'), 223);
        assert.equal(safe.endurance, first.endurance);
        assert.deepEqual(safe.inventory, first.inventory);
        await go(choices.first(), 272);
      }

      await restore(315);
      await go(button('Elegir el grupo B'), 253);
      await go(choices.first(), 154);
      await go(choices.first(), 27);

      await restore(315);
      await go(button('Elegir el grupo B'), 253);
      await go(choices.nth(1), 66);
      const refused = await go(button('Dejar el frasco en el sarcófago'), 323);
      assert.deepEqual(refused.inventory, first.inventory);
      assert.equal(refused.endurance, first.endurance);

      await restore(66);
      const tasted = await go(button('Beber un trago de vino'), 261);
      assert.equal(tasted.endurance, 23);
      await reopenSavedSection(book, 261);
      assert.deepEqual(await getRun(book.id), tasted);
      const kept = await keep('Guardar el Frasco de Plata');
      assert.deepEqual(kept.inventory, [...first.inventory, flask]);
      assert.equal(await button('Guardar el Frasco de Plata').count(), 0);
      await go(choices.first(), 323);
      for (const [endurance, carried] of [[27, [...first.inventory, 'Frasco de Plata · 1 trago']], [31, first.inventory]]) {
        await button('Mochila', page.getByRole('navigation', { name: 'Herramientas de lectura' })).click();
        const pack = page.getByRole('dialog', { name: 'Mochila' });
        await button('Beber del Frasco de Plata · +4 resistencia', pack).click();
        await pack.waitFor({ state: 'hidden' });
        const saved = await getRun(book.id);
        assert.equal(saved.endurance, endurance);
        assert.deepEqual(saved.inventory, carried);
        await reopenSavedSection(book, 323);
        assert.deepEqual(await getRun(book.id), saved);
      }
      await go(choices.first(), 27);

      const full = ['Ropa', 'Cuerda', 'Linterna', 'Yesca', 'Pedernal', 'Manta', 'Cuenco', 'Venda'];
      await restore(66, { endurance: 34, inventory: full });
      assert.equal((await go(button('Beber un trago de vino'), 261)).endurance, 35);
      assert.equal(await button('Guardar el Frasco de Plata').count(), 0);
      const exchanged = await keep('Dejar Ropa y guardar ' + flask);
      assert.deepEqual(exchanged.inventory, [...full.slice(1), flask]);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTiempoChaos(book, run) {
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const sections = new Set([27, 40, 111, 204, 341]);
      const spirit = ['Acometida Psíquica', 'Pantalla Psíquica', 'Concentración', 'Adivinación'];
      const heirloom = 'Espadón de Corazón de Hierro';
      const flask = 'Frasco de Plata · 1 trago';
      const start = { ...run, dialogueStep: 0, heard: [], combatSkill: 50, endurance: 46,
        initialEndurance: 46, disciplines: [], magnakaiMasteries: null, inventory: ['Espada', flask] };
      const restore = (section, changes = {}) => restoreOfflineRun(book, { ...start, scene: String(section), ...changes });
      async function go(choice, target) {
        await readDialogue();
        await choice.click();
        await scene(target).waitFor();
        await page.locator('main:not([inert])').waitFor();
        if (sections.has(target)) await assertOriginalSceneMedia(book.id, target);
        return getRun(book.id);
      }
      async function playRound(roll, action = round) {
        const before = await getRun(book.id);
        await page.evaluate(n => { Math.random = () => (n + .5) / 10; }, roll);
        await action.click();
        await page.waitForFunction(async ({ id, prior }) => {
          const { load } = await import('./src/storage.js');
          return (await load('runs', id)).bookCombat?.round > prior;
        }, { id: book.id, prior: before.bookCombat?.round ?? 0 });
        await page.locator('main:not([inert])').waitFor();
        return getRun(book.id);
      }
      async function win(destination) {
        const decisive = await page.evaluate(async id => {
          const { load } = await import('./src/storage.js');
          const { combatTable } = await import('./src/combat-table.js');
          const table = await combatTable(await load('books', id));
          return table.findIndex(row => row.at(-1)[0] === null && row.at(-1)[1] === 0);
        }, book.id);
        assert.ok(decisive >= 0);
        assert.equal((await playRound(decisive)).bookCombat.enemyEndurance, 0);
        return go(choices.first(), destination);
      }

      const silver = ['Sommerswerd', flask];
      await restore(323, { inventory: silver, disciplines: spirit });
      await go(choices.first(), 27);
      await go(choices.first(), 40);
      await checkTorgarRecordedDialogue(book, 40, [['Señor del Caos', 40], ['Señor del Caos', 40]]);
      await scene(40).locator('img.reference-art').first().evaluate(img => img.decode());
      const heard = await getRun(book.id);
      await reopenSavedSection(book, 40);
      assert.deepEqual(await getRun(book.id), heard);
      assert.equal(await dialogue.count(), 0);
      assert.equal(await choices.count(), 1);
      assert.deepEqual((await go(button('Atacar con la Sommerswerd'), 341)).inventory, silver);
      assert.equal((await playRound(2)).bookCombat.last.difference, 13);
      assert.equal((await playRound(2, button('Usar Acometida Psíquica · −2 de resistencia'))).bookCombat.last.difference, 17);
      assert.deepEqual((await win(47)).inventory, silver);

      const both = ['Sommerswerd', heirloom, flask];
      await restore(40, { inventory: both, disciplines: ['Ataque Psíquico'] });
      await readDialogue();
      assert.equal(await choices.count(), 2);
      await go(button('Atacar con el Espadón de Corazón de Hierro'), 204);
      assert.equal((await playRound(2)).bookCombat.last.difference, 18);
      const victory = await win(302);
      assert.deepEqual(victory.inventory, both);
      await reopenSavedSection(book, 302);
      assert.deepEqual(await getRun(book.id), victory);

      await restore(40, { inventory: [heirloom, flask], disciplines: ['Maestría en el Manejo de Armas'],
        magnakaiMasteries: ['Espadón', 'Arco', 'Daga'] });
      await readDialogue();
      assert.equal(await choices.count(), 1);
      await go(button('Atacar con el Espadón de Corazón de Hierro'), 204);
      assert.equal((await playRound(2)).bookCombat.last.difference, 21);

      await restore(40);
      await readDialogue();
      assert.equal(await choices.count(), 1);
      const fatal = await go(button('Buscar refugio tras el parapeto'), 111);
      assert.equal(fatal.endurance, 0);
      assert.deepEqual(fatal.inventory, start.inventory);
      await reopenSavedSection(book, 111);
      assert.deepEqual(await getRun(book.id), fatal);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTiempoLeavingTolakos(book, run) {
      const choices = page.locator('.choice');
      const ownSections = new Set([5, 47, 144, 173, 183, 232, 302]);
      const heirloom = 'Espadón de Corazón de Hierro';
      const flask = 'Frasco de Plata · 1 trago';
      const inventory = ['Sommerswerd', heirloom, flask, 'Mapa de Serocca', 'Comida'];
      const first = { ...run, dialogueStep: 0, heard: [], inventory, endurance: 23, initialEndurance: 34,
        disciplines: [], magnakaiMasteries: null };
      const restore = (section, changes = {}) => restoreOfflineRun(book, { ...first, scene: String(section), ...changes });
      async function go(choice, destination) {
        await choice.click();
        await scene(destination).waitFor();
        await page.locator('main:not([inert])').waitFor();
        if (ownSections.has(destination)) {
          await assertOriginalSceneMedia(book.id, destination, { effect: ![173, 183].includes(destination) });
        }
        return getRun(book.id);
      }
      async function cross(roll, destination) {
        await page.evaluate(n => { Math.random = () => (n + .5) / 10; }, roll);
        const saved = await go(button('Cruzar la planicie de Guakor'), destination);
        assert.equal(saved.last.roll, roll);
        assert.equal(saved.last.automatic, true);
        return saved;
      }

      await restore(47);
      await assertOriginalSceneMedia(book.id, 47);
      await go(choices.first(), 232);
      await checkTorgarRecordedDialogue(book, 232, [['Lorkon', 144]]);
      const thanks = await go(choices.first(), 173);
      assert.deepEqual(thanks.inventory, inventory);
      await go(button('Aceptar la ayuda del batidor'), 5);
      await button('Guardar 3 comidas').click();
      await page.locator('.item-gain').filter({ hasText: /comida/iu }).waitFor();
      const supplied = await getRun(book.id);
      assert.deepEqual(supplied.inventory, [...inventory.slice(0, -1), '4 Comidas']);
      await reopenSavedSection(book, 5);
      assert.deepEqual(await getRun(book.id), supplied);
      assert.equal(await button('Guardar una comida').count(), 0);
      assert.deepEqual((await cross(6, 202)).inventory, supplied.inventory);

      await restore(5, { inventory: ['Espada', '7 Comidas'] });
      assert.equal(await button('Guardar 3 comidas').count(), 0);
      await button('Guardar una comida').click();
      await page.locator('.item-gain').filter({ hasText: /comida/iu }).waitFor();
      assert.deepEqual((await cross(7, 318)).inventory, ['Espada', '8 Comidas']);

      await restore(302, { disciplines: ['Adivinación'] });
      await assertOriginalSceneMedia(book.id, 302);
      await go(choices.first(), 144);
      assert.deepEqual((await getRun(book.id)).inventory, inventory);
      await checkTorgarRecordedDialogue(book, 144, [['Lorkon', 144], ['Lorkon', 144]]);
      const returned = await getRun(book.id);
      const withoutHeirloom = inventory.filter(item => item !== heirloom);
      assert.deepEqual(returned.inventory, withoutHeirloom);
      await reopenSavedSection(book, 144);
      assert.deepEqual(await getRun(book.id), returned);
      assert.equal(await dialogue.count(), 0);
      await go(choices.first(), 173);
      await go(button('Atravesar el bosque por tu cuenta'), 183);
      assert.deepEqual((await go(button('Examinar el bosque con Adivinación'), 235)).inventory, withoutHeirloom);
      await restore(183, { inventory: withoutHeirloom });
      const ordinary = await go(button('Avanzar entre los árboles'), 292);
      assert.deepEqual(ordinary.inventory, withoutHeirloom);
      assert.equal(ordinary.endurance, first.endurance);
      await reopenSavedSection(book, 292);
      assert.deepEqual(await getRun(book.id), ordinary);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function verifyTiempoPlayback(section) {
      await button('Opciones de lectura').click();
      await button('Audio').click();
      const enable = button('Activar sonido');
      if (!(await enable.count())) {
        await button('Silenciar').click();
        await button('Opciones de lectura').click();
        await button('Audio').click();
      }
      await enable.click();
      await page.waitForFunction(id => ['ambient', 'music'].every(track =>
        [...window.playedSceneAudio].some(source => source.endsWith('/ls-11/' + id + '-' + track + '.mp3'))), section);
      if (process.env.KAI_SCREENSHOT_DIR) await scene(section).locator('.scene-art').screenshot({
        path: process.env.KAI_SCREENSHOT_DIR + '/haagadar-' + section + '-' + engine.name() + '.png'
      });
      await button('Opciones de lectura').click();
      await button('Audio').click();
      await button('Silenciar').click();
    }

    async function checkTiempoContinuacion(book, run) {
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const surge = button('Usar Acometida Psíquica · −2 de resistencia');
      const arrow = ['Espada', 'Arco', 'Carcaj', '2 Flechas', 'Comida'];
      const disciplines = ['Maestría en el Manejo de Armas', 'Arte de Cazar', 'Acometida Psíquica', 'Pantalla Psíquica', 'Concentración'];
      const masteries = ['Espada', 'Lanza', 'Arco', 'Daga', 'Maza'];
      const setup = { ...run, dialogueStep: 0, heard: [], inventory: arrow, combatSkill: 49,
        endurance: 60, initialEndurance: 60, disciplines: [], magnakaiMasteries: null };
      const restore = (section, changes = {}) => restoreOfflineRun(book, { ...setup, scene: String(section), ...changes });
      const roll = raw => page.evaluate(n => { Math.random = () => (n + .5) / 10; }, raw);
      async function go(destination, action = choices.first()) {
        await action.click();
        await scene(destination).waitFor();
        await page.locator('main:not([inert])').waitFor();
        await assertOriginalSceneMedia(book.id, destination, { effect: ![31, 199, 271, 286, 322].includes(destination) });
        return getRun(book.id);
      }
      async function reload(saved) {
        await reopenSavedSection(book, saved.scene);
        assert.deepEqual(await getRun(book.id), saved);
        assert.equal(await page.evaluate(() => navigator.onLine), false);
      }
      async function strike(index, action = round, raw = 9) {
        await roll(raw);
        await action.click();
        await page.waitForFunction(async ({ id, index }) =>
          (await (await import('./src/storage.js')).load('runs', id))?.bookCombat?.round === index,
        { id: book.id, index });
        await page.locator('main:not([inert])').waitFor();
        return getRun(book.id);
      }
      async function win(difference, start = 1) {
        for (let index = start; index <= 7; index++) {
          const fought = await strike(index);
          assert.equal(fought.bookCombat.last.difference, difference);
          if (fought.bookCombat.current > 0) return fought;
        }
        assert.fail('El encuentro no acabó en siete asaltos.');
      }

      await restore(271, { inventory: ['Espada', 'Comida'] });
      assert.equal(await button('Preparar el arco contra el Jozinda').count(), 0);
      await go(31, button('Enfrentarte al Jozinda'));
      await win(17);
      await go(245);
      await button('Comer una ración').click();
      await page.getByText('Comida registrada.', { exact: true }).waitFor();
      assert.equal((await getRun(book.id)).inventory.includes('Comida'), false);

      for (const [raw, destination, mastered] of [[8, 105, false], [6, 286, true]]) {
        await restore(271, mastered ? { disciplines, magnakaiMasteries: masteries } : {});
        assert.deepEqual((await go(322, button('Preparar el arco contra el Jozinda'))).inventory, arrow);
        await roll(raw);
        const shot = await go(destination, button('Disparar al ojo del Jozinda' + (mastered ? ' · +3' : '')));
        assert.equal(shot.last.roll, raw + (mastered ? 3 : 0));
        assert.equal(shot.inventory.includes('1 Flecha'), true);
        await reload(shot);
        if (destination === 105) await win(17);
        await go(245);
      }
      await restore(13, { disciplines: ['Control Animal', 'Arte de Cazar'] });
      await roll(7);
      await go(199, button('Calmar al reptil · +2'));
      await win(20);
      await go(245);
      await button('Cazar para comer').click();
      await page.getByText('Comida registrada.', { exact: true }).waitFor();
      assert.equal((await getRun(book.id)).inventory.includes('Comida'), true);

      const duelKit = ['Sommerswerd', 'Escudo', 'Anillo Psíquico', 'Anillo de Cristal Gris',
        'Yelmo de Plata', 'Cota de malla', 'Casco'];
      await restore(79, { inventory: duelKit, disciplines, magnakaiMasteries: masteries, combatSkill: 40 });
      await go(270, button('Contraatacar con Acometida Psíquica'));
      await page.getByText('Tu resistencia sin armadura: 54', { exact: true }).waitFor();
      await page.getByText('Combate psíquico · destreza 50', { exact: true }).waitFor();
      const opening = await strike(1, surge, 3);
      assert.equal(opening.bookCombat.last.difference, 29);
      assert.equal(opening.endurance, 60 - opening.bookCombat.last.received);
      assert.ok(opening.bookCombat.last.received >= 2);
      await reload(opening);
      const duelVictory = opening.bookCombat.current > 0 ? opening : await win(27, 2);
      const through = await go(149);
      assert.equal(through.endurance, duelVictory.endurance);
      assert.deepEqual(through.inventory, duelKit);

      await restore(79, { inventory: duelKit, disciplines, magnakaiMasteries: masteries, endurance: 11 });
      await go(270, button('Contraatacar con Acometida Psíquica'));
      assert.equal(await surge.count(), 0);
      await restore(79, { inventory: duelKit, disciplines, magnakaiMasteries: masteries, endurance: 6 });
      const mentalDefeat = await go(270, button('Contraatacar con Acometida Psíquica'));
      assert.equal(mentalDefeat.endurance, 0);
      await reload(mentalDefeat);
      assert.equal(await round.count(), 0);

      const oldGear = ['Espada', 'Carcaj', '2 Flechas', 'Anillo de Cristal Gris', 'Casco', 'Comida', 'Cuerda'];
      await restore(120, { inventory: oldGear, disciplines, magnakaiMasteries: masteries, combatSkill: 49, gold: 44 });
      await win(22);
      const completed = await go(350);
      assert.equal(completed.magnakaiSequel, 'ls-12');
      await reload(completed);
      assert.equal(await button('Abrir Los Señores de la Oscuridad').count(), 1);
      await button('Abrir Los Señores de la Oscuridad').click();
      await heading('Introducción').waitFor();
      await button('Preparar personaje').click();
      await heading('Prepara tu personaje').waitFor();
      await page.getByRole('checkbox', { name: 'Continuar desde Prisioneros del Tiempo', exact: true }).check();
      const inherited = page.locator('input[name="discipline"]:checked:disabled');
      assert.deepEqual(new Set(await inherited.evaluateAll(items => items.map(item => item.value))), new Set(disciplines));
      await page.getByRole('checkbox', { name: 'Adivinación', exact: true }).check();
      await page.locator('input[name="magnakaiWeapon"]').and(page.getByRole('checkbox', { name: 'Hacha', exact: true })).check();
      const carry = page.getByRole('group', { name: 'Equipo de la aventura anterior' });
      assert.equal(await carry.getByRole('checkbox', { name: 'Comida', exact: true }).count(), 0);
      await carry.getByRole('checkbox', { name: 'Casco', exact: true }).uncheck();
      await page.getByRole('group', { name: 'Equipo inicial' }).getByRole('checkbox', { name: 'Arco · arma', exact: true }).check();
      await roll(4);
      await button('Comenzar aventura').click();
      await scene(1).waitFor();
      await page.locator('main:not([inert])').waitFor();
      const started = await getRun('ls-12');
      assert.deepEqual(new Set(started.disciplines), new Set([...disciplines, 'Adivinación']));
      assert.deepEqual(new Set(started.magnakaiMasteries), new Set([...masteries, 'Hacha']));
      assert.equal(started.combatSkill, completed.combatSkill + 3);
      assert.equal(started.endurance, completed.endurance + 3 - 2);
      assert.equal(started.initialEndurance, started.endurance);
      assert.equal(started.gold, 14);
      assert.deepEqual(new Set(started.inventory), new Set(['Espada', 'Arco', 'Carcaj', '2 Flechas', 'Anillo de Cristal Gris', 'Mapa de los Darklands']));
      assert.deepEqual(await getRun(book.id), completed);
      await reopenSavedSection(books[1], 1);
      assert.deepEqual(await getRun('ls-12'), started);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTiempoRamas(book, run) {
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const gear = ['Espada', 'Arco', 'Carcaj', '2 Flechas'];
      const pack = [...gear, 'Antorcha', 'Yesca', 'Cuerda', 'Botella de Agua', 'Manta', '4 Comidas', 'Escudo'];
      const setup = { ...run, dialogueStep: 0, heard: [], inventory: gear, combatSkill: 49,
        endurance: 60, initialEndurance: 60, disciplines: [], magnakaiMasteries: null };
      const restore = (section, changes = {}) => restoreOfflineRun(book, { ...setup, scene: String(section), ...changes });
      const roll = value => page.evaluate(number => { Math.random = () => (number + .5) / 10; }, value);
      async function go(destination, action = choices.first()) {
        await action.click();
        await scene(destination).waitFor();
        await page.locator('main:not([inert])').waitFor();
        await assertOriginalSceneMedia(book.id, destination, { effect: ![138, 162].includes(destination) });
        return getRun(book.id);
      }
      async function reload(saved) {
        await reopenSavedSection(book, saved.scene);
        assert.deepEqual(await getRun(book.id), saved);
        assert.equal(await page.evaluate(() => navigator.onLine), false);
      }
      async function strike(index, raw = 9) {
        await roll(raw);
        await round.click();
        await page.waitForFunction(async ({ id, index }) =>
          (await (await import('./src/storage.js')).load('runs', id))?.bookCombat?.round === index,
        { id: book.id, index });
        await page.locator('main:not([inert])').waitFor();
        return getRun(book.id);
      }
      async function win(firstDifference, laterDifference = firstDifference) {
        for (let index = 1; index <= 7; index++) {
          const fought = await strike(index);
          assert.equal(fought.bookCombat.last.difference, index === 1 ? firstDifference : laterDifference);
          if (fought.bookCombat.current > 0) return fought;
        }
        assert.fail('El combate no terminó en siete asaltos.');
      }

      for (const [raw, destination, remaining] of [
        [0, 73, [...gear, 'Antorcha', 'Cuerda', 'Manta', '2 Comidas', 'Escudo']],
        [3, 179, [...gear, 'Antorcha', 'Yesca', '4 Comidas', 'Escudo']],
        [7, 338, [...gear, 'Yesca', 'Botella de Agua', 'Manta', '4 Comidas', 'Escudo']]
      ]) {
        await restore(141, { inventory: pack });
        assert.equal((await go(60, button('Huir por el sendero'))).endurance, 58);
        await roll(raw);
        const saved = await go(destination, button('Huir bajo las ramas'));
        assert.deepEqual(saved.inventory, remaining);
        await reload(saved);
        if (destination === 338) {
          assert.equal(await choices.count(), 0);
          await button('Perder Escudo').click();
          await page.waitForFunction(async id =>
            (await (await import('./src/storage.js')).load('runs', id))?.tiempoPackLoss?.specialPending === false, book.id);
          await page.locator('main:not([inert])').waitFor();
          assert.deepEqual((await getRun(book.id)).inventory, remaining.filter(item => item !== 'Escudo'));
          await reload(await getRun(book.id));
        }
        await go(138);
      }

      const archer = { disciplines: ['Maestría en el Manejo de Armas'], magnakaiMasteries: ['Arco', 'Lanza', 'Daga'] };
      for (const [raw, destination, bonus] of [[4, 220, 0], [5, 127, 0], [6, 21, 3]]) {
        await restore(141, bonus ? archer : {});
        const prepared = await go(284, button('Preparar el arco'));
        assert.deepEqual(prepared.inventory, gear);
        await roll(raw);
        const shot = await go(destination, button('Resolver el disparo' + (bonus ? ' · +3' : '')));
        assert.equal(shot.last.roll, raw + bonus);
        assert.deepEqual(shot.inventory, [...gear.slice(0, -1), '1 Flecha']);
        if (destination !== 21) {
          if (destination === 220) {
            await win(21, 25);
          } else {
            await win(27);
          }
          await go(162);
        }
        await go(138);
      }
      await restore(141);
      await go(257, button('Enfrentarte a la criatura'));
      await win(25);
      await go(162);

      const trailSkills = ['Concentración', 'Arte de Cazar', 'Control Animal'];
      for (const [raw, destination] of [[4, 95], [5, 19], [9, 241]]) {
        await restore(281, { disciplines: trailSkills });
        await go(193, button('Preparar el arco contra el Zhengha'));
        await roll(raw);
        const shot = await go(destination, button('Resolver el disparo'));
        assert.equal(shot.last.roll, raw);
        assert.deepEqual(shot.inventory, [...gear.slice(0, -1), '1 Flecha']);
        if (destination === 95) {
          await roll(2);
          const escaped = await go(49, button('Esquivar el aliento del Zhengha · +4'));
          assert.equal(escaped.last.roll, 6);
          await go(329);
          await reload(await getRun(book.id));
          await verifyTiempoPlayback(329);
          await win(14);
        }
        await go(265);
      }
      await restore(281);
      await go(62, button('Prepararte para defenderte'));
      await roll(5);
      const burned = await go(310, button('Esquivar el aliento del Zhengha'));
      assert.equal(burned.endurance, 53);
      await reload(burned);
      await go(329);
      await win(14);
      await go(265);

      await restore(272);
      await go(103, button('Combatir a los Agtahs anfibios'));
      await win(19);
      await go(71);
      await go(34);

      await restore(331, { combatSkill: 28 });
      await go(187, button('Combatir a las ratas del caos'));
      const escape = choices.filter({ hasText: /correr de vuelta al Gran Sepulcro/iu });
      assert.equal(await escape.count(), 0);
      for (let index = 1; index <= 3; index++) await strike(index, 3);
      await reload(await getRun(book.id));
      await go(298, escape);
    }

    async function checkTiempoFinal(book, run) {
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const surge = button('Usar Acometida Psíquica · −2 de resistencia');
      const sequel = button('Abrir Los Señores de la Oscuridad');
      const inventory = ['Espada', 'Mapa de Serocca', 'Comida'];
      const setup = { ...run, dialogueStep: 0, heard: [], inventory, combatSkill: 49,
        endurance: 35, initialEndurance: 40, disciplines: ['Acometida Psíquica'], magnakaiMasteries: null };
      const restore = (section, changes = {}) => restoreOfflineRun(book, { ...setup, scene: String(section), ...changes });
      async function go(destination, action = choices.first()) {
        await action.click();
        await scene(destination).waitFor();
        await page.locator('main:not([inert])').waitFor();
        if (destination !== 234) await assertOriginalSceneMedia(book.id, destination, { effect: destination !== 11 });
        return getRun(book.id);
      }
      async function assertReloaded(saved) {
        await reopenSavedSection(book, saved.scene);
        assert.deepEqual(await getRun(book.id), saved);
        assert.equal(await page.evaluate(() => navigator.onLine), false);
      }
      async function win(expectedDifference) {
        for (let index = 1; index <= 6; index++) {
          await page.evaluate(() => { Math.random = () => .95; });
          await round.click();
          await page.waitForFunction(async ({ id, index }) =>
            (await (await import('./src/storage.js')).load('runs', id))?.bookCombat?.round === index,
          { id: book.id, index });
          await page.locator('main:not([inert])').waitFor();
          const saved = await getRun(book.id);
          assert.equal(saved.bookCombat.last.difference, expectedDifference);
          if (saved.bookCombat.current > 0) return saved;
        }
        assert.fail('El combate no terminó en seis asaltos.');
      }

      await restore(195);
      await go(84);
      await dialogue.waitFor();
      assert.equal(await round.count(), 0);
      await readDialogue();
      const firstVictory = await win(13);
      await assertReloaded(firstVictory);
      const wounded = await go(120);
      assert.equal(wounded.endurance, firstVictory.endurance - 5);
      assert.equal(await surge.count(), 0);
      await assertReloaded(wounded);
      const lastVictory = await win(19);
      await assertReloaded(lastVictory);
      const completed = await go(350);
      assert.equal(completed.endurance, lastVictory.endurance);
      assert.deepEqual(completed.inventory, inventory);
      await sequel.waitFor();
      await assertReloaded(completed);
      await sequel.waitFor();
      await verifyTiempoPlayback(350);

      await restoreOfflineRun(book, { ...firstVictory, endurance: 5 });
      const fatalStrike = await go(120);
      assert.equal(fatalStrike.endurance, 0);
      assert.equal(await round.count(), 0);
      await assertReloaded(fatalStrike);
      assert.equal(await sequel.count(), 0);

      await restore(163);
      assert.equal((await go(234)).endurance, 29);
      await readDialogue();
      const poison = await go(11, button('Afrontar los efectos del veneno'));
      assert.equal(poison.endurance, 0);
      assert.deepEqual(poison.inventory, inventory);
      await assertReloaded(poison);
      assert.equal(await sequel.count(), 0);

      await restore(163, { inventory: [...inventory, 'Dos Comidas de Laumspur', 'Hierba de Oede'] });
      assert.equal((await go(234)).endurance, 29);
      await readDialogue();
      const cured = await go(277, button('Pedir a Odel que te dé el remedio'));
      assert.equal(cured.endurance, 29);
      assert.deepEqual(cured.inventory, [...inventory, 'Comida de Laumspur', 'Hierba de Oede']);
      await assertReloaded(cured);
      await button('Guardar Esporas Jetu').click();
      await page.waitForFunction(async id =>
        (await (await import('./src/storage.js')).load('runs', id))?.inventory.includes('Esporas Jetu'), book.id);
      await page.locator('main:not([inert])').waitFor();
      await assertReloaded(await getRun(book.id));
      assert.equal(await button('Guardar Esporas Jetu').count(), 0);
    }

    async function checkTiempoHaagadar(book, run) {
      const choices = page.locator('.choice');
      const gear = ['Espada', 'Mapa de Serocca', 'Poción de Laumspur'];
      const setup = { ...run, dialogueStep: 0, heard: [], inventory: gear, combatSkill: 44,
        endurance: 35, initialEndurance: 40, disciplines: [], magnakaiMasteries: null };
      const restore = (section, changes = {}) => restoreOfflineRun(book, { ...setup, scene: String(section), ...changes });
      const roll = value => page.evaluate(number => { Math.random = () => (number + .5) / 10; }, value);
      async function go(destination, action = choices.first()) {
        await action.click();
        await scene(destination).waitFor();
        await page.locator('main:not([inert])').waitFor();
        await assertOriginalSceneMedia(book.id, destination, { effect: destination !== 195 });
        return getRun(book.id);
      }
      async function assertReloaded(saved) {
        await reopenSavedSection(book, saved.scene);
        assert.deepEqual(await getRun(book.id), saved);
        assert.equal(await page.evaluate(() => navigator.onLine), false);
      }
      async function fight(expectedDifference, surgeDifference) {
        const action = button('Tirar para el próximo asalto');
        for (let index = 1; index <= 6; index++) {
          await roll(9);
          const surge = index === 1 && surgeDifference != null;
          await (surge ? button('Usar Acometida Psíquica · −2 de resistencia') : action).click();
          await page.waitForFunction(async ({ id, index }) =>
            (await (await import('./src/storage.js')).load('runs', id))?.bookCombat?.round === index,
          { id: book.id, index });
          await page.locator('main:not([inert])').waitFor();
          const saved = await getRun(book.id);
          assert.equal(saved.bookCombat.last.difference, surge ? surgeDifference : expectedDifference);
          if (saved.bookCombat.current > 0) return;
        }
        assert.fail('El combate no terminó en seis asaltos.');
      }

      await restore(51, { disciplines: ['Control Animal'] });
      const inSewer = await go(140, choices.nth(0));
      await assertReloaded(inSewer);
      await verifyTiempoPlayback(140);
      await go(3, button('Ahuyentar al reptil con Control Animal'));
      await go(70);
      const inChimney = await go(217, choices.nth(0));
      assert.equal(inChimney.endurance, 32);
      await assertReloaded(inChimney);
      await go(195);

      await restore(51, { inventory: [...gear, '3 Comidas', '2 Raciones especiales'], disciplines: ['Invisibilidad'] });
      await go(140, choices.nth(0));
      await go(168, button('Afrontar al reptil'));
      const fed = await go(12, button('Distraer a la serpiente con las provisiones'));
      assert.deepEqual(fed.inventory, gear);
      await assertReloaded(fed);
      await go(70);
      await go(38, choices.nth(1));
      await readDialogue();
      await go(308, button('Pasar ante los guardias con Invisibilidad'));
      await go(195);

      await restore(51, { inventory: [...gear, '3 Comidas'], disciplines: ['Acometida Psíquica'] });
      await go(140, choices.nth(0));
      await go(168, button('Afrontar al reptil'));
      const serpent = await go(327, button('Enfrentarte a la serpiente'));
      await assertReloaded(serpent);
      await fight(19, 23);
      assert.deepEqual((await go(70)).inventory, [...gear, '3 Comidas']);
      await go(38, choices.nth(1));
      await readDialogue();
      await go(259, button('Afrontar a los guardias'));
      await fight(18);
      await go(195);

      for (const { rope, disciplines, raw, bonus, destination } of [
        { rope: false, disciplines: ['Arte de Cazar'], raw: 4, bonus: 0, destination: 239 },
        { rope: true, disciplines: ['Arte de Cazar'], raw: 4, bonus: 1, destination: 279 },
        { rope: false, disciplines: ['Arte de Cazar', 'Control Animal', 'Medicina', 'Concentración'], raw: 2, bonus: 3, destination: 279 },
        { rope: true, disciplines: ['Arte de Cazar', 'Control Animal', 'Medicina', 'Concentración'], raw: 1, bonus: 4, destination: 279 }
      ]) {
        const inventory = rope ? [...gear, 'Cuerda'] : gear;
        await restore(51, { inventory, disciplines });
        await go(244, choices.nth(1));
        await roll(raw);
        const outcome = await go(destination, button('Superar la cornisa' + (bonus ? ' · +' + bonus : '')));
        assert.equal(outcome.last.roll, raw + bonus);
        assert.equal(outcome.endurance, destination === 239 ? 0 : 35);
        assert.deepEqual(outcome.inventory, inventory);
        await assertReloaded(outcome);
        if (destination === 279 && disciplines.includes('Concentración')) {
          assert.equal((await go(217, choices.nth(0))).endurance, 35);
          await go(195);
        }
      }
    }

    async function checkTiempoNada(book, run) {
      const choices = page.locator('.choice');
      const quiet = new Set([100, 106, 160, 175]);
      const inventory = ['Espada', 'Mapa de Serocca', 'Comida'];
      const spirit = ['Acometida Psíquica', 'Pantalla Psíquica', 'Concentración', 'Adivinación'];
      const veteran = [...spirit, 'Control Animal', 'Arte de Cazar', 'Medicina', 'Invisibilidad'];
      const initial = { ...run, dialogueStep: 0, heard: [], inventory, combatSkill: 44,
        endurance: 35, initialEndurance: 40, disciplines: [], magnakaiMasteries: null };
      const restore = (section, changes = {}) => restoreOfflineRun(book, { ...initial, scene: String(section), ...changes });
      const roll = value => page.evaluate(number => { Math.random = () => (number + .5) / 10; }, value);
      async function go(destination, action = choices.first()) {
        await action.click();
        await scene(destination).waitFor();
        await page.locator('main:not([inert])').waitFor();
        await assertOriginalSceneMedia(book.id, destination, { effect: !quiet.has(destination) });
        const saved = await getRun(book.id);
        assert.deepEqual(saved.inventory, inventory);
        return saved;
      }
      async function assertReloaded(saved) {
        await reopenSavedSection(book, saved.scene);
        assert.deepEqual(await getRun(book.id), saved);
        assert.equal(await page.evaluate(() => navigator.onLine), false);
      }

      await restore(265);
      assert.equal((await go(81, button('Afrontar a los jinetes'))).endurance, 30);
      assert.equal(await button('Contraatacar con Acometida Psíquica').count(), 0);
      await assertReloaded(await getRun(book.id));
      await go(41, button('Defenderte de la carga'));
      const round = button('Tirar para el próximo asalto');
      for (let index = 1; index <= 6 && await round.count(); index++) {
        await roll(9);
        await round.click();
        await page.waitForFunction(async ({ id, index }) =>
          (await (await import('./src/storage.js')).load('runs', id))?.bookCombat?.round === index,
        { id: book.id, index });
        await page.locator('main:not([inert])').waitFor();
        if ((await getRun(book.id)).bookCombat.current > 0) break;
      }
      await go(149);
      await go(160);
      await go(106, button('Entrar en el túnel'));
      await go(209);
      const beforeWound = (await getRun(book.id)).endurance;
      assert.equal((await go(30, button('Afrontar las visiones'))).endurance, beforeWound - 5);
      await assertReloaded(await getRun(book.id));
      await go(175);
      await go(100);
      const atCity = await go(51);
      await assertReloaded(atCity);
      assert.equal(await choices.count(), 2);

      await verifyTiempoPlayback(51);

      await restore(265, { disciplines: ['Pantalla Psíquica'] });
      await go(190, button('Protegerte con Pantalla Psíquica'));
      await go(336, button('Resistir la presión de los jinetes'));
      assert.equal(await button('Contraatacar con Acometida Psíquica').count(), 0);
      await restore(265, { disciplines: veteran });
      await go(190, button('Protegerte con Pantalla Psíquica'));
      await go(79, button('Recomponer el escudo mental'));
      assert.equal(await button('Defenderte de la carga').count(), 0);
      await go(270, button('Contraatacar con Acometida Psíquica'));
      await assertReloaded(await getRun(book.id));

      for (const [number, start, expected] of [[0, 24, 34], [7, 36, 40]]) {
        await restore(160, { disciplines: spirit, endurance: start });
        await go(312, button('Absorber la energía de la esfera'));
        await assertReloaded(await getRun(book.id));
        await roll(number);
        const recovered = await go(106, button('Recobrar resistencia de la esfera'));
        assert.equal(recovered.endurance, expected);
        assert.equal(recovered.last.roll, number || 10);
        await assertReloaded(recovered);
      }
      await go(209);
      const guarded = await go(290, button('Protegerte de las visiones'));
      assert.equal(guarded.endurance, 40);
      await go(175);
    }

    async function checkTiempoGuakor(book, run) {
      const choices = page.locator('.choice');
      const sections = new Set([109, 118, 130, 138, 141, 157, 202, 227, 230, 235, 265, 276, 281, 292, 295, 318, 349]);
      const quiet = new Set([138, 235, 276]);
      const gear = ['Espada', 'Arco', 'Carcaj', '1 Flecha', 'Mapa de Serocca', 'Comida'];
      const first = { ...run, dialogueStep: 0, heard: [], inventory: gear, combatSkill: 32,
        endurance: 35, initialEndurance: 35, disciplines: [], magnakaiMasteries: null };
      const restore = (section, changes = {}) => restoreOfflineRun(book, { ...first, scene: String(section), ...changes });
      async function go(choice, destination) {
        await choice.click();
        await scene(destination).waitFor();
        await page.locator('main:not([inert])').waitFor();
        if (sections.has(destination)) await assertOriginalSceneMedia(book.id, destination, { effect: !quiet.has(destination) });
        return getRun(book.id);
      }
      async function chooseRoll(label, raw, destination, total = raw) {
        await page.evaluate(n => { Math.random = () => (n + .5) / 10; }, raw);
        const saved = await go(button(label), destination);
        assert.equal(saved.last.roll, total);
        return saved;
      }
      async function fight(action, raw) {
        await page.evaluate(n => { Math.random = () => (n + .5) / 10; }, raw);
        await action.click();
        await page.waitForFunction(async id =>
          (await (await import('./src/storage.js')).load('runs', id))?.bookCombat?.round === 1, book.id);
        await page.locator('main:not([inert])').waitFor();
        return getRun(book.id);
      }

      await restore(5);
      await chooseRoll('Cruzar la planicie de Guakor', 6, 202);
      await scene(202).locator('img.reference-art').first().evaluate(img => img.decode());
      await go(choices.first(), 157);
      await chooseRoll('Ocultarte entre los peñascos', 8, 349);
      await chooseRoll('Esquivar el aliento del Zhengha', 5, 310);
      await restore(157, { disciplines: ['Arte de Cazar', 'Concentración'] });
      await chooseRoll('Ocultarte entre los peñascos', 8, 349);
      await chooseRoll('Esquivar el aliento del Zhengha · +4', 2, 49, 6);
      await restore(157, { disciplines: ['Pantalla Psíquica'] });
      await chooseRoll('Ocultarte entre los peñascos', 9, 230);
      await go(choices.first(), 265);
      assert.deepEqual((await go(button('Protegerte con Pantalla Psíquica'), 190)).inventory, gear);

      await restore(202);
      await go(choices.last(), 281);
      const aiming = await go(button('Preparar el arco contra el Zhengha'), 193);
      assert.deepEqual(aiming.inventory, gear);
      await restore(281, { inventory: [...gear.filter(item => item !== '1 Flecha'), '0 Flechas'] });
      assert.equal(await button('Preparar el arco contra el Zhengha').count(), 0);
      await go(button('Prepararte para defenderte'), 62);

      await restore(5, { disciplines: ['Control Animal', 'Ataque Psíquico'] });
      await chooseRoll('Cruzar la planicie de Guakor', 7, 318);
      await go(button('Calmar al lagarto con Control Animal'), 109);
      await chooseRoll('Intentar disuadir al lagarto', 6, 130);
      await go(choices.first(), 227);
      const decisive = await page.evaluate(async id => {
        const { load } = await import('./src/storage.js');
        const { combatTable } = await import('./src/combat-table.js');
        const table = await combatTable(await load('books', id));
        return table.findIndex(row => row.at(-1)[0] === null && row.at(-1)[1] === 0);
      }, book.id);
      assert.ok(decisive >= 0);
      const result = await fight(button('Tirar para el próximo asalto'), decisive);
      assert.equal(result.bookCombat.last.difference, 13);
      assert.equal(result.bookCombat.enemyEndurance, 0);
      await go(choices.first(), 265);
      await go(button('Afrontar a los jinetes'), 81);
      await restore(318, { disciplines: ['Acometida Psíquica'] });
      await go(button('Defenderte del lagarto'), 227);
      assert.equal((await fight(button('Usar Acometida Psíquica · −2 de resistencia'), 2)).bookCombat.last.difference, 17);
      await restore(109);
      await chooseRoll('Intentar disuadir al lagarto', 7, 295);
      await go(choices.first(), 265);

      const mentor = ['Medicina', 'Adivinación', 'Arte de Cazar', 'Control Animal', 'Invisibilidad', 'Sentido de Orientación', 'Pantalla Psíquica'];
      for (const [disciplines, loss] of [[mentor.slice(0, 6), 5], [mentor, 0], [['Adivinación', 'Concentración', 'Medicina'], 5],
        [['Adivinación', 'Concentración', 'Medicina', 'Arte de Cazar'], 0]]) {
        await restore(183, { disciplines });
        await go(button('Examinar el bosque con Adivinación'), 235);
        const exposed = await go(choices.last(), 118);
        assert.equal(exposed.endurance, first.endurance - loss);
        await reopenSavedSection(book, 118);
        assert.deepEqual(await getRun(book.id), exposed);
      }
      await go(choices.first(), 276);
      await button('Comer una ración').click();
      await button('Tirar y continuar').waitFor();
      const fed = await getRun(book.id);
      assert.deepEqual(fed.inventory, gear.slice(0, -1));
      await reopenSavedSection(book, 276);
      assert.deepEqual(await getRun(book.id), fed);
      await chooseRoll('Tirar y continuar', 2, 318);

      await restore(183, { inventory: gear.slice(0, -1) });
      await go(button('Avanzar entre los árboles'), 292);
      await go(choices.last(), 138);
      await button('Seguir sin comer (−3 resistencia)').click();
      await button('Tirar y continuar').waitFor();
      assert.equal((await getRun(book.id)).endurance, first.endurance - 3);
      await chooseRoll('Tirar y continuar', 3, 202);

      await restore(235);
      await go(choices.first(), 292);
      await go(choices.first(), 141);
      await scene(141).locator('img.reference-art').first().evaluate(img => img.decode());
      assert.deepEqual((await go(button('Preparar el arco'), 284)).inventory, gear);
      await restore(141, { inventory: ['Espada'] });
      assert.equal(await button('Preparar el arco').count(), 0);
      await go(button('Enfrentarte a la criatura'), 257);
      await restore(141);
      await go(button('Huir por el sendero'), 60);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarRavine(book, run) {
      const choices = page.locator('.choice');
      const round = button('Tirar para el próximo asalto');
      const surge = button('Usar Acometida Psíquica · −2 de resistencia');
      const withMedia = new Set([3, 30, 31, 58, 81, 117, 161, 220, 268, 276, 325, 340]);
      const ambientOnly = new Set([161, 276]);
      const fixture = { ...run, scene: '77', dialogueStep: 0, heard: [], initialEndurance: 55,
        endurance: 45, combatSkill: 53, disciplines: [], inventory: ['Espada', 'Comida'] };
      const spirit = ['Acometida Psíquica', 'Pantalla Psíquica', 'Concentración', 'Adivinación'];
      const mentor = [...spirit, 'Sentido de Orientación', 'Arte de Cazar', 'Invisibilidad'];

      async function go(choice, to) {
        await readDialogue();
        await choice.click();
        await scene(to).waitFor();
        if (withMedia.has(to)) await assertOriginalSceneMedia(book.id, to, { effect: !ambientOnly.has(to) });
        return getRun(book.id);
      }

      async function strike(action = round) {
        await page.evaluate(() => { Math.random = () => .95; });
        await action.click();
        await page.locator('main:not([inert])').waitFor();
        return getRun(book.id);
      }

      await restoreOfflineRun(book, fixture);
      const clearing = await go(choices.first(), 117);
      const ford = await go(choices.first(), 58);
      await go(button('Cruzar el río'), 325);
      await go(choices.last(), 62);
      await restoreOfflineRun(book, { ...ford, disciplines: ['Medicina'] });
      await go(button('Reconocer la Laumwort con Medicina'), 276);
      await button('Comer Laumwort').click();
      await page.locator('main:not([inert])').waitFor();
      assert.equal((await getRun(book.id)).endurance, fixture.endurance + 2);
      await button('Guardar una Comida de Laumwort').click();
      await page.locator('.item-gain').filter({ hasText: 'Laumwort' }).waitFor();
      const herb = await getRun(book.id);
      await reopenSavedSection(book, 276);
      assert.deepEqual(await getRun(book.id), herb);
      await go(choices.first(), 325);
      await go(choices.first(), 123);

      await restoreOfflineRun(book, { ...fixture, scene: '254' });
      const beaten = await strike();
      assert.equal(beaten.bookCombat.enemyEndurance, 0);
      const chase = await go(choices.first(), 220);
      await restoreOfflineRun(book, { ...chase, disciplines: mentor });
      assert.equal(await choices.count(), 1);
      await go(button('Borrar tu rastro con Sentido de Orientación'), 161);
      const river = await go(choices.first(), 268);
      await go(button('Cruzar el río'), 325);
      await restoreOfflineRun(book, { ...river, disciplines: ['Medicina'] });
      await go(button('Reconocer la Laumwort con Medicina'), 276);
      await restoreOfflineRun(book, { ...chase, disciplines: mentor.slice(0, 6) });
      await go(button('Seguir por el bosque'), 3);
      await restoreOfflineRun(book, { ...chase, disciplines: [...mentor.filter(discipline => discipline !== 'Sentido de Orientación'), 'Control Animal'] });
      await go(button('Seguir por el bosque'), 3);

      await restoreOfflineRun(book, clearing);
      await go(choices.last(), 3);
      const cliff = await go(choices.first(), 31);
      const caught = await go(choices.first(), 81);
      await restoreOfflineRun(book, { ...caught, disciplines: ['Ataque Psíquico'] });
      const attack = await strike();
      assert.equal(attack.bookCombat.last.difference, fixture.combatSkill + 4 - 28);
      assert.equal(attack.bookCombat.last.dealt, 45);
      await go(choices.first(), 268);

      await restoreOfflineRun(book, { ...caught, disciplines: spirit });
      const empowered = await strike(surge);
      assert.equal(empowered.bookCombat.last.difference, fixture.combatSkill + 12 - 28);
      assert.equal(empowered.endurance, caught.endurance - 2);
      await go(choices.first(), 268);

      const baggage = ['Cuerda', '3 Comidas', 'Espada', 'Carcaj', '2 Flechas', 'Antorcha', 'Yesca', 'Chisquero', 'Botella de Agua', 'Látigo'];
      await restoreOfflineRun(book, { ...caught, gold: 9, inventory: baggage });
      await page.evaluate(() => { Math.random = () => .99; });
      const fall = await go(choices.first(), 340);
      assert.equal(fall.endurance, caught.endurance - fall.bookCombat.last.received - 4);
      assert.equal(fall.gold, 5);
      assert.deepEqual(fall.inventory, ['Cuerda', 'Comida', 'Espada', 'Carcaj', '2 Flechas', 'Yesca', 'Botella de Agua', 'Látigo']);
      await reopenSavedSection(book, 340);
      assert.deepEqual(await getRun(book.id), fall);
      assert.equal(await choices.count(), 0);
      await button('Perder Carcaj').click();
      const downstream = await go(choices.first(), 294);
      assert.deepEqual(downstream.inventory, ['Cuerda', 'Comida', 'Espada', 'Yesca', 'Botella de Agua', 'Látigo']);

      await restoreOfflineRun(book, { ...cliff, endurance: 4 });
      const fatal = await go(choices.last(), 340);
      assert.equal(fatal.endurance, 0);
      assert.equal(await choices.count(), 0);

      // Section 30 remains outside the official main link graph.
      await restoreOfflineRun(book, { ...fixture, scene: '30' });
      await assertOriginalSceneMedia(book.id, 30);
      await go(choices.first(), 136);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
    }

    async function checkTorgarMediaCache(book) {
      const inventory = await page.evaluate(async volume => {
        const { sceneProduction, sceneProductionVariants } = await import('./src/scene-production.js');
        const images = new Set();
        const tracks = new Set();
        for (let number = 1; number <= 350; number++) {
          const section = String(number);
          const production = sceneProduction(volume, section);
          if (!production?.image || !production.ambient || !production.music) throw new Error('Faltan medios en ' + section);
          for (const entry of [production, ...sceneProductionVariants(volume, section).map(variant => sceneProduction(volume, section, variant))]) {
            images.add(entry.image);
            for (const track of [entry.ambient, entry.music, entry.effect]) if (track) tracks.add(track);
            for (const message of entry.dialogue ?? []) {
              if (message.portrait) images.add(message.portrait);
              if (message.voice) tracks.add(message.voice);
            }
          }
        }
        const resources = [...images].map(url => ({ url, image: true })).concat([...tracks].map(url => ({ url, image: false })));
        for (let offset = 0; offset < resources.length; offset += 12) {
          await Promise.all(resources.slice(offset, offset + 12).map(async ({ url, image }) => {
            const response = await fetch(url);
            if (!response.ok) throw new Error('Recurso inaccesible sin red: ' + url);
            if (image) {
              const art = new Image();
              art.src = URL.createObjectURL(await response.blob());
              try {
                await art.decode();
                if (art.naturalWidth < (url.includes('-portrait.') ? 384 : 1200)) throw new Error('Imagen inválida: ' + url);
              } finally {
                URL.revokeObjectURL(art.src);
              }
            } else if (response.headers.get('Content-Type') !== 'audio/mpeg' || (await response.arrayBuffer()).byteLength <= 1024) {
              throw new Error('Pista inválida: ' + url);
            }
          }));
        }
        return { online: navigator.onLine, images: images.size, tracks: tracks.size };
      }, book.id);
      assert.equal(inventory.online, false);
      assert.ok(inventory.images >= 350);
      assert.ok(inventory.tracks >= 700);
      console.log(JSON.stringify(inventory));
    }

    if (tiempoContinuacionOnly) {
      await button('Opciones de Los Señores de la Oscuridad').click();
      await button('Guardar sin conexión', page.getByRole('dialog')).click();
      await page.getByText('Libro disponible sin conexión.', { exact: true }).waitFor({ timeout: downloadTimeout });
      await button('Inicio', page.getByRole('main')).click();
    }

    for (const book of books) {
      if (book.number === 6 && !preparationOnly) {
        let filePickers = 0;
        page.on('filechooser', () => filePickers++);
        assert.equal(await button('Instalar app').count(), 0);
        await button('Iniciar').click();
        await button(book.title, page.getByRole('dialog')).click();
        await heading('Introducción').waitFor({ timeout: local ? 25000 : 90000 });
        await button('Inicio', page.getByRole('main')).click();
        await button(`Opciones de ${book.title}`).click();
        await button('Guardar sin conexión', page.getByRole('dialog')).click();
        await page.getByText('Libro disponible sin conexión.', { exact: true }).waitFor({ timeout: downloadTimeout });
        assert.equal(filePickers, 0);
        await context.setOffline(true);
        await page.reload();
        await button(`Opciones de ${book.title}`).click();
        const bookOptions = page.getByRole('dialog');
        await bookOptions.getByText('Disponible sin conexión', { exact: true }).waitFor();
        await button('Continuar', bookOptions).click();
      } else if (book.number === 5) {
        await button('Iniciar').click();
        await button(book.title, page.getByRole('dialog')).click();
      } else {
        await button(`Opciones de ${book.title}`).click();
        await button('Iniciar lectura', page.getByRole('dialog')).click();
      }
      const run = await enterStory(book);
      if (tiempoContinuacionOnly) {
        await reopenOffline(book, 1);
        await checkTiempoContinuacion(book, run);
        console.log(`${engine.name()} · Cuatro combates y transición de Prisioneros del Tiempo a Los Señores de la Oscuridad`);
        assert.deepEqual(errors, []);
        break;
      }
      if (tiempoBaylonOnly || tiempoCryptOnly || tiempoRoofOnly || tiempoNecropolisOnly || tiempoBaylonTombOnly || tiempoBaylonWineOnly || tiempoChaosOnly || tiempoLeavingTolakosOnly || tiempoGuakorOnly || tiempoNadaOnly || tiempoHaagadarOnly || tiempoFinalOnly || tiempoRamasOnly) {
        await reopenOffline(book, 1);
        if (tiempoBaylonOnly) {
          await checkTiempoBaylon(book, run);
          console.log(`${engine.name()} · Árbol de Baylon y Gran Sepulcro sin conexión`);
        } else if (tiempoCryptOnly) {
          await checkTiempoCrypt(book, run);
          console.log(`${engine.name()} · Cámara del Sepulcro y salida de Baylon sin conexión`);
        } else if (tiempoRoofOnly) {
          await checkTiempoRoof(book, run);
          console.log(`${engine.name()} · Azotea del Sepulcro sin conexión`);
        } else if (tiempoNecropolisOnly) {
          await checkTiempoNecropolis(book, run);
          console.log(`${engine.name()} · Primera Piedra de la Ciencia y necrópolis sin conexión`);
        } else if (tiempoBaylonTombOnly) {
          await checkTiempoBaylonTomb(book, run);
          console.log(`${engine.name()} · Criptas de Tolakos y tumba de Baylon sin conexión`);
        } else if (tiempoBaylonWineOnly) {
          await checkTiempoBaylonWine(book, run);
          console.log(`${engine.name()} · Desenlaces de Baylon y Frasco de Plata sin conexión`);
        } else if (tiempoChaosOnly) {
          await checkTiempoChaos(book, run);
          console.log(`${engine.name()} · Terraza de Tolakos sin conexión`);
        } else if (tiempoLeavingTolakosOnly) {
          await checkTiempoLeavingTolakos(book, run);
          console.log(`${engine.name()} · Salida de Tolakos y viaje a Guakor sin conexión`);
        } else if (tiempoRamasOnly) {
          await checkTiempoRamas(book, run);
          console.log(`${engine.name()} · Ramas finales de Nahgoth, Guakor y Baylon sin conexión`);
        } else if (tiempoFinalOnly) {
          await checkTiempoFinal(book, run);
          console.log(`${engine.name()} · Vonotar, salida del Daziarn y veneno de Jetu sin conexión`);
        } else if (tiempoHaagadarOnly) {
          await checkTiempoHaagadar(book, run);
          console.log(`${engine.name()} · Alcantarilla, cornisa y templo de Haagadar sin conexión`);
        } else if (tiempoNadaOnly) {
          await checkTiempoNada(book, run);
          console.log(`${engine.name()} · La Nada y el acceso a Haagadar con guardado y audio sin conexión`);
        } else {
          await checkTiempoGuakor(book, run);
          console.log(`${engine.name()} · Ramas de Nahgoth y Guakor sin conexión`);
        }
        assert.deepEqual(errors, []);
        continue;
      }
      if (torgarAssaultOnly) {
        await reopenOffline(book, 1);
        await checkTorgarAssault(book, run);
        assert.deepEqual(errors, []);
        console.log(`${engine.name()} · Asedio de Torgar sin conexión`);
        continue;
      }
      if (torgarTowerOnly) {
        await reopenOffline(book, 1);
        await checkTorgarTower(book, run);
        assert.deepEqual(errors, []);
        console.log(`${engine.name()} · Torre de Torgar sin conexión`);
        continue;
      }
      if (torgarCetzaOnly) {
        await reopenOffline(book, 1);
        await checkTorgarCetza(book, run);
        assert.deepEqual(errors, []);
        console.log(`${engine.name()} · Cetza y el río sin conexión`);
        continue;
      }
      if (torgarEncountersOnly) {
        await reopenOffline(book, 1);
        await checkTorgarEncounters(book, run);
        assert.deepEqual(errors, []);
        console.log(`${engine.name()} · Encuentros restantes de Torgar sin conexión`);
        continue;
      }
      if (torgarMediaOnly) {
        await reopenOffline(book, 1);
        if (torgarEndingMediaOnly) {
          await checkTorgarEndingMedia(book, run);
          console.log(`${engine.name()} · Recursos del desenlace de Torgar sin conexión`);
        }
        if (torgarVariantsMediaOnly) {
          await checkTorgarVariantMedia(book, run);
          console.log(`${engine.name()} · Rutas alternativas de Torgar sin conexión`);
        }
        if (torgarGuardMediaOnly) {
          await checkTorgarGuardMedia(book, run);
          console.log(`${engine.name()} · Guardia y entradas de Torgar sin conexión`);
        }
        if (torgarApproachMediaOnly) {
          await checkTorgarApproachMedia(book, run);
          console.log(`${engine.name()} · Del vado a la audiencia de Adamas sin conexión`);
        }
        if (torgarBreachMediaOnly) {
          await checkTorgarBreachMedia(book, run);
          console.log(`${engine.name()} · Del sorteo del asedio a la torre sin conexión`);
        }
        if (torgarBreachVariantsMediaOnly) {
          await checkTorgarAssault(book, run, true);
          console.log(`${engine.name()} · Rescate y combates alternativos del asedio sin conexión`);
        }
        if (torgarAudienceMediaOnly) {
          await checkTorgarAudienceMedia(book, run);
          console.log(`${engine.name()} · Jinetes y audiencia de Adamas sin conexión`);
        }
        if (torgarCetzaMediaOnly) {
          await checkTorgarCetzaMedia(book, run);
          console.log(`${engine.name()} · Refuerzos de Cetza y francotirador sin conexión`);
        }
        if (torgarBrolMediaOnly) {
          await checkTorgarCetza(book, run, true);
          console.log(`${engine.name()} · Combates de Cetza y río Brol sin conexión`);
        }
        if (torgarBrolRoutesOnly) {
          await checkTorgarBrolRoutes(book, run);
          console.log(`${engine.name()} · Rutas alternativas del río Brol sin conexión`);
        }
        if (torgarChasmMediaOnly) {
          await checkTorgarSpiritIsland(book, run);
          console.log(`${engine.name()} · Sima y zigurat de la isla de los Espíritus sin conexión`);
        }
        if (torgarTempleMediaOnly) {
          await checkTorgarTunnelAndTemple(book, run);
          console.log(`${engine.name()} · Túnel y reconocimiento del zigurat sin conexión`);
        }
        if (torgarInvocationMediaOnly) {
          await checkTorgarInvocation(book, run);
          console.log(`${engine.name()} · Invocación, dramatizaciones y salida del zigurat sin conexión`);
        }
        if (torgarClearingMediaOnly) {
          await checkTorgarCalvero(book, run);
          console.log(`${engine.name()} · Salida del zigurat y calvero sin conexión`);
        }
        if (torgarFordTrailMediaOnly) {
          await checkTorgarFordTrail(book, run);
          console.log(`${engine.name()} · Puente seco, túmulo y vado de Torgar sin conexión`);
        }
        if (torgarPirsiMediaOnly) {
          await checkTorgarPirsi(book, run);
          console.log(`${engine.name()} · Taberna, emboscada y paso al campamento sin conexión`);
        }
        if (torgarCetzaBridgeMediaOnly) {
          await checkTorgarCetzaBridge(book, run);
          console.log(`${engine.name()} · Puente de Cetza, santo y seña y desenlaces sin conexión`);
        }
        if (torgarCetzaChargeMediaOnly) {
          await checkTorgarCetzaCharge(book, run);
          console.log(`${engine.name()} · Saetas, reconocimiento y carga de Cetza sin conexión`);
        }
        if (torgarCetzaRescueMediaOnly) {
          await checkTorgarCetzaRescue(book, run);
          console.log(`${engine.name()} · Rescate, Medalla de Luomi y duelos de Cetza sin conexión`);
        }
        if (torgarCetzaStreetsMediaOnly) {
          await checkTorgarCetzaStreets(book, run);
          console.log(`${engine.name()} · Callejas, equipo recuperado y alternativas ante Shinzar sin conexión`);
        }
        if (torgarCetzaReservesMediaOnly) {
          await checkTorgarCetzaReserves(book, run);
          console.log(`${engine.name()} · Reservas, emboscada y herida de Cetza sin conexión`);
        }
        if (torgarTaintorMediaOnly) {
          await checkTorgarTaintor(book, run);
          console.log(`${engine.name()} · Jarel, viaje de Taintor y desenlaces de los lobos sin conexión`);
        }
        if (torgarMarshMediaOnly) {
          await checkTorgarMarsh(book, run);
          console.log(`${engine.name()} · Lancha, Gorodon, acampadas y Bhakishs sin conexión`);
        }
        if (torgarTorgMediaOnly) {
          await checkTorgarTorg(book, run);
          console.log(`${engine.name()} · Cruce del Torg, Ciqualis y sus desenlaces sin conexión`);
        }
        if (torgarRavineMediaOnly) {
          await checkTorgarRavine(book, run);
          console.log(`${engine.name()} · Oso, Laumwort, garganta y pérdida de equipo sin conexión`);
        }
        if (torgarCacheMediaOnly) {
          await checkTorgarMediaCache(book);
          console.log(`${engine.name()} · Inventario de medios de las 350 secciones de Torgar sin conexión`);
        }
        assert.deepEqual(errors, []);
        continue;
      }
      if (readerToolsOnly) {
        const tools = page.getByRole('navigation', { name: 'Herramientas de lectura' });
        const dialog = page.getByRole('dialog');
        assert.equal(await tools.getByRole('button').count(), 7);
        assert.equal(await page.getByRole('button', { name: /biblioteca/iu }).count(), 0);
        assert.ok(await tools.evaluate(nav => nav.scrollWidth <= nav.clientWidth && nav.getBoundingClientRect().right <= innerWidth));
        await button('Ficha', tools).click();
        assert.equal(await dialog.locator('input, textarea, select').count(), 0);
        assert.doesNotMatch(await dialog.innerText(), /\bnull\b/u);
        assert.equal(await dialog.locator('.sheet-stats dd').count(), 3);
        await dialog.locator('.sheet-hero img').evaluate(img => img.decode());
        if (process.env.KAI_SCREENSHOT_DIR) await page.screenshot({ path: `${process.env.KAI_SCREENSHOT_DIR}/ficha-${engine.name()}.png` });
        await button('Cerrar', dialog).click();
        await button('Mapa', tools).click();
        const map = button('Ampliar mapa', dialog);
        await map.locator('img').evaluate(img => img.decode());
        await map.click();
        await button('Reducir mapa', dialog).waitFor();
        await button('Cerrar', dialog).click();
        await reopenOffline(book, 1);
        await button('Cargar partida', tools).click();
        await dialog.getByText('Todavía no hay copias con nombre.').waitFor();
        await button('Cerrar', dialog).click();
        await restoreOfflineRun(book, { ...run, scene: '184', inventory: ['Hacha', 'Poción curativa'], endurance: run.endurance - 5 });
        await readDialogue();
        let filePickers = 0;
        page.on('filechooser', () => filePickers++);
        const before = await getRun(book.id);
        await button('Guardar partida', tools).click();
        await dialog.getByLabel('Nombre de la partida').fill('Antes del hallazgo');
        await button('Guardar copia', dialog).click();
        await dialog.waitFor({ state: 'hidden' });
        await button('Guardar la espada').click();
        await page.locator('.item-gain').filter({ hasText: 'Espada' }).waitFor();
        await button('Mochila', tools).click();
        await dialog.getByText('Espada', { exact: true }).waitFor();
        await button('Cerrar', dialog).click();
        const afterFind = await getRun(book.id);
        await restoreOfflineRun(book, { ...afterFind, scene: '130', turn: afterFind.turn + 1,
          dialogueStep: 0, inventory: [...afterFind.inventory, 'Comida'],
          disciplines: afterFind.disciplines.filter(name => name !== 'Caza') });
        await readDialogue();
        await button('Comer una ración').click();
        await page.locator('.item-loss').filter({ hasText: 'Comida' }).waitFor();
        await button('Cargar partida', tools).click();
        await button('Antes del hallazgo', dialog).click();
        await button('Cargar copia', dialog).click();
        await dialog.waitFor({ state: 'hidden' });
        await scene(184).waitFor();
        assert.deepEqual(await getRun(book.id), before);
        assert.equal(filePickers, 0);
        assert.deepEqual(errors, []);
        console.log(`${engine.name()} · ficha, mapa, inventario y copias sin conexión`);
        continue;
      }
      if (preparationOnly) {
        if (book.number === 10) {
          await button('Ficha', page.getByRole('navigation', { name: 'Herramientas de lectura' })).click();
          const sheet = page.getByRole('dialog', { name: 'Ficha de aventura' });
          await sheet.getByText(run.endurance + ' / ' + run.initialEndurance, { exact: true }).waitFor();
          for (const discipline of run.disciplines) await sheet.getByText(discipline, { exact: true }).waitFor();
          assert.equal(await button('Guardar ficha', sheet).count(), 0);
          await button('Cerrar', sheet).click();
          console.log(JSON.stringify({ navegador: engine.name(), escena: run.scene, resistencia: run.endurance,
            resistenciaInicial: run.initialEndurance, destreza: run.combatSkill, oro: run.gold,
            disciplinas: run.disciplines, maestrías: run.magnakaiMasteries, inventario: run.inventory }));
        }
        await button('Inicio', page.getByRole('main')).click();
        console.log(`${engine.name()} · Preparación de ${book.title}`);
        continue;
      }
      if (book.number === 1) {
        assert.equal(await button('Usar Sexto sentido').count(), 0);
        await button('Seguir el camino de la izquierda').click();
        await scene(275).waitFor();
        await button('Inicio', page.getByRole('main')).click();
        await button(`Opciones de ${book.title}`).click();
        await page.getByRole('dialog').getByRole('button', { name: 'Nueva partida', exact: true }).click();
        await button('Reiniciar').click();
        await enterStory(book, true);
        await button('Usar Sexto sentido').click();
        await scene(141).waitFor();
      } else if (book.number === 2) {
        assert.equal(await page.locator('.choice').filter({ hasText: /empuñar tu arma/iu }).count(), 0);
        assert.equal(await page.locator('.choice').filter({ hasText: /librarte de su presa/iu }).count(), 1);
      } else if (book.number === 4) {
        await page.locator('.choice').last().click();
        await scene(273).waitFor();
        await page.locator('.choice').last().click();
        await scene(126).waitFor();
        assert.equal(await button('Tirar y continuar').count(), 0);
        const meal = page.getByRole('button', { name: /^(?:Cazar para comer|Comer una ración|Seguir sin comer)/u });
        await meal.click();
        await meal.waitFor({ state: 'hidden' });
        await reopenOffline(book, 126);
        const cachedResources = await page.evaluate(async () => {
          const { sceneProduction } = await import('./src/scene-production.js');
          const ids = [1, 4, 7, 16, 19, 22, 25, 30, 33, 37, 44, 48, 51, 54, 58, 63, 65, 67, 72, 75, 78, 84, 89, 92,
            95, 99, 102, 106, 114, 117, 120, 123, 126, 129, 132, 135, 138, 141, 145, 154, 157, 160, 162, 165, 169, 171,
            176, 182, 192, 195, 196, 201, 205, 210, 211, 214, 217, 222, 227, 233, 236, 239, 242, 244, 247, 250, 253, 256,
            259, 263, 266, 269, 273, 278, 284, 287, 290, 292, 295, 298, 301, 306, 309, 312, 315, 322, 324, 328, 332, 339, 345,
            6, 15, 18, 21, 55, 82, 113, 134, 150, 161, 164, 226, 252, 264, 281, 288, 291, 297, 337, 349,
            27, 52, 68, 80, 91, 130, 187, 191, 254, 299, 101, 121, 156, 180, 200, 213, 248, 326, 331,
            17, 41, 45, 61, 115, 133, 194, 212, 241, 265, 276, 307, 343,
            8, 26, 32, 36, 88, 136, 155, 189, 225, 240, 277, 304, 321,
            20, 47, 94, 151, 158, 181, 216, 234, 300, 313,
            64, 76, 96, 116, 167, 197, 219, 268, 320, 334, 340, 341,
            23, 105, 118, 170, 221, 228, 282, 308, 50, 127, 257, 267, 285, 342,
            71, 131, 178, 184, 202, 245, 302, 83, 199, 237, 335, 346, 348];
          const AudioDecoder = window.AudioContext ?? window.webkitAudioContext;
          const audio = AudioDecoder ? new AudioDecoder() : null;
          try {
            const assets = [...new Set(ids.flatMap(id => {
              const { image, ambient, music, effect, dialogue } = sceneProduction('ls-4', String(id));
              return [image, ambient, music, effect, ...dialogue.map(turn => turn.portrait)].filter(Boolean);
            }))];
            return await Promise.all(assets.map(async path => {
              const response = await fetch(path);
              if (!response.ok) throw new Error(path);
              const data = await response.arrayBuffer();
              return audio && path.endsWith('.mp3') ? (await audio.decodeAudioData(data)).duration : data.byteLength;
            }));
          } finally {
            if (audio) await audio.close();
          }
        });
        assert.equal(cachedResources.length, 811);
        assert.ok(cachedResources.every(value => value > 0));
        const roll = engine === webkit || campaign ? .95 : 0;
        const outcome = roll > .5 ? 171 : 25;
        await page.evaluate(roll => { Math.random = () => roll; }, roll);
        await button('Tirar y continuar').click();
        await scene(outcome).locator(`img[src$="/ls-4/${outcome}.jpg"]`).evaluate(image => image.decode());
        if (outcome === 171) {
          await page.locator('.choice').last().click();
          await scene(141).waitFor();
          assert.equal(await button('Cazar para comer').count(), 0);
          await meal.click();
          await page.locator('.choice').click();
          await scene(253).waitFor();
          await readDialogue();
          assert.equal(await page.locator('.choice').count(), 1);
          const rankDestination = campaign ? 72 : 135;
          await page.locator('.choice').click();
          await scene(rankDestination).locator(`img[src$="/ls-4/${rankDestination}.jpg"]`).evaluate(image => image.decode());
          if (campaign) {
            await page.locator('.choice').click();
            await scene(211).waitFor();
            await button('Tirar y continuar').click();
            await scene(120).waitFor();
          } else {
            const beforeCharge = await getRun(book.id);
            await page.locator('.choice').first().click();
            await scene(284).waitFor();
            assert.equal((await getRun(book.id)).endurance, beforeCharge.endurance - 3);
            await page.reload();
            await button(`Opciones de ${book.title}`).click();
            await button('Continuar', page.getByRole('dialog')).click();
            await scene(284).waitFor();
            assert.equal((await getRun(book.id)).endurance, beforeCharge.endurance - 3);
            await page.evaluate(() => { Math.random = () => .95; });
            await page.locator('.choice').filter({ hasText: /eludir el combate/iu }).click();
            await scene(89).waitFor();
          }
        } else {
          await page.locator('.choice').first().click();
          await scene(290).locator('img[src$="/ls-4/290.jpg"]').evaluate(image => image.decode());
          assert.equal(await page.locator('.choice').count(), 3);
          const beforeCapture = await getRun(book.id);
          await page.locator('.choice').nth(1).click();
          await scene(102).locator('img[src$="/ls-4/102.jpg"]').evaluate(image => image.decode());
          assert.equal((await getRun(book.id)).gold, beforeCapture.gold + 12);
          await page.locator('.choice').click();
          await scene(19).waitFor();
          await meal.click();
          await page.locator('.choice').click();
          await scene(233).waitFor();
          await readDialogue();
          await button('Tirar para el próximo asalto').waitFor();
        }
        const resumeAt = async (section, inventory, endurance = 20) => {
          const saved = await getRun(book.id);
          await page.evaluate(async ({ id, saved, section, inventory, endurance }) => {
            const { save } = await import('./src/storage.js');
            await save('runs', id, { ...saved, scene: String(section), turn: saved.turn + 1, endurance,
              inventory, backpackLost: false, dialogueStep: 0, tableRoll: null, bookCombat: null, last: null });
          }, { id: book.id, saved, section, inventory, endurance });
          await page.reload();
          await button(`Opciones de ${book.title}`).click();
          await button('Continuar', page.getByRole('dialog')).click();
          await scene(section).waitFor();
        };
        await resumeAt(299, ['Espada']);
        await button('Tirar para el próximo asalto').waitFor();
        assert.equal(await page.locator('.choice').count(), 0);
        await resumeAt(343, ['Espada'], 20);
        await page.evaluate(() => { Math.random = () => .41; });
        await button('Esquivar el tentáculo · +3').click();
        await scene(61).locator('img[src$="/ls-4/61.jpg"]').evaluate(image => image.decode());
        await resumeAt(343, ['Espada'], 12);
        await page.evaluate(() => { Math.random = () => .81; });
        await button('Esquivar el tentáculo · −2').click();
        await scene(194).locator('img[src$="/ls-4/194.jpg"]').evaluate(image => image.decode());
        assert.equal(await button('Tirar para el próximo asalto').count(), 0);
        await page.evaluate(() => { Math.random = () => .01; });
        await button('Tirar para saber cuánto aguantas bajo el agua').click();
        await page.getByText(/^Aire para (?:10|12) asaltos más$/u).waitFor();
        await reopenSavedSection(book, 194);
        await page.getByText(/^Aire para (?:10|12) asaltos más$/u).waitFor();
        await resumeAt(133, ['Espada']);
        await button('Tirar para el próximo asalto').waitFor();
        assert.equal(await scene(133).locator('.choice').count(), 1);
        await resumeAt(88, ['Espada']);
        await button('Tirar para el próximo asalto').waitFor();
        assert.equal(await scene(88).locator('.choice').count(), 0);
        await resumeAt(36, ['Espada']);
        await page.getByText(/Vence en 3 asaltos o menos/u).waitFor();
        await button('Tirar para el próximo asalto').waitFor();
        for (const [value, section, endurance] of [[.01, 94, 20], [.85, 158, 17]]) {
          await resumeAt(240, ['Espada', 'Pergamino', 'Pico', 'Comida']);
          await page.evaluate(value => { Math.random = () => value; }, value);
          await button('Tirar y continuar').click();
          await assertOriginalSceneMedia(book.id, section);
          await reopenSavedSection(book, section);
          const survivor = await getRun(book.id);
          assert.equal(survivor.endurance, endurance);
          assert.equal(survivor.backpackLost, true);
          assert.deepEqual(survivor.inventory, ['Espada', 'Pergamino']);
        }
        await scene(158).locator('.choice').click();
        await assertOriginalSceneMedia(book.id, 219);
        await scene(219).locator('.choice').filter({ hasText: /vagoneta/iu }).first().click();
        await assertOriginalSceneMedia(book.id, 167);
        assert.equal((await getRun(book.id)).backpackLost, false);
        assert.deepEqual((await getRun(book.id)).inventory, ['Espada', 'Pergamino', 'Comida']);
        await button('Guardar una Pala · 2 espacios').click();
        await page.locator('main:not([inert])').waitFor();
        await reopenSavedSection(book, 167);
        assert.deepEqual((await getRun(book.id)).inventory, ['Espada', 'Pergamino', 'Comida', 'Pala']);
        await resumeAt(20, ['Espada']);
        await scene(20).locator('.choice').click();
        await assertOriginalSceneMedia(book.id, 341);
        assert.equal((await getRun(book.id)).endurance, 16);
        await readDialogue();
        await scene(341).locator('.choice').click();
        await assertOriginalSceneMedia(book.id, 116);
        await readDialogue();
        assert.equal(await scene(116).locator('.choice').count(), 1);
        await resumeAt(68, ['Espada', '6 Comidas']);
        await scene(68).locator('.choice').filter({ hasText: /registrar.*cobertizo/iu }).click();
        await scene(213).waitFor();
        await button('Guardar un Pico · 2 espacios').click();
        assert.deepEqual((await getRun(book.id)).inventory, ['Espada', '6 Comidas', 'Pico']);
        assert.equal(await button('Guardar una Pala · 2 espacios').count(), 0);
        await scene(213).locator('.choice').click();
        await scene(180).waitFor();
        await resumeAt(121, ['Espada']);
        await dialogue.waitFor();
        await readDialogue();
        await scene(121).locator('.choice').click();
        await scene(248).waitFor();
        await resumeAt(324, ['Comida']);
        assert.equal(await dialogue.count(), 0);
        assert.equal(await page.locator('.choice').count(), 0);
        await button('Comer una ración').click();
        await dialogue.waitFor();
        await readDialogue();
        assert.equal(await page.locator('.choice').count(), 2);
        assert.deepEqual((await getRun(book.id)).inventory, []);
        await page.locator('.choice').last().click();
        await scene(196).waitFor();
        await button('Tirar para el próximo asalto').waitFor();
        await resumeAt(345, []);
        await page.evaluate(roll => { Math.random = () => roll; }, engine === webkit ? .65 : .75);
        await button('Tirar y continuar').click();
        await scene(engine === webkit ? 51 : 120).waitFor();
        await resumeAt(132, []);
        await page.locator('.choice').first().click();
        await scene(67).waitFor();
        assert.equal((await getRun(book.id)).endurance, 19);
        await page.evaluate(() => { Math.random = () => .55; });
        await button(/^Esquivar el disco/u).click();
        await scene(263).waitFor();
        assert.equal((await getRun(book.id)).endurance, 15);
        await scene(263).locator('.scene-art img[src$="/263.jpg"]').waitFor();
        await resumeAt(132, ['Espada del Sol']);
        await page.locator('.choice').first().click();
        await scene(67).waitFor();
        await button('Desenvainar la Espada del Sol').click();
        await scene(292).waitFor();
        await scene(292).locator('.scene-art img[src$="/292.jpg"]').waitFor();
        await resumeAt(67, []);
        const escaped = engine === webkit;
        if (!escaped) {
          await button('Opciones de lectura').click();
          await button('Audio').click();
          await button('Activar sonido', page.getByRole('dialog')).click();
        }
        await page.evaluate(escaped => { Math.random = () => escaped ? .95 : 0; }, escaped);
        await button(/^Esquivar el disco/u).click();
        const ending = escaped ? 278 : 242;
        await scene(ending).locator(`.scene-art img[src$="/${ending}.jpg"]`).waitFor();
        if (!escaped) {
          await button('Reiniciar partida').waitFor();
          await page.waitForFunction(async id => {
            const { load } = await import('./src/storage.js');
            const saved = await load('runs', id);
            return saved.heard.includes(`242:fin-musica:${saved.turn}`);
          }, book.id);
        }
        await resumeAt(75, []);
        await page.evaluate(() => { Math.random = () => .65; });
        await button(/^(?:Arrastrarte hacia|Llegar a) la puerta/u).click();
        await scene(16).waitFor();
        await resumeAt(123, ['5 Comidas']);
        const torch = button('Guardar una Antorcha · 1 espacio');
        const tinder = button('Guardar la Caja de Yescas · 1 espacio');
        await torch.click();
        await page.locator('main:not([inert])').waitFor();
        await torch.click();
        await page.locator('main:not([inert])').waitFor();
        await tinder.click();
        await torch.waitFor({ state: 'hidden' });
        assert.equal(await page.locator('.choice').count(), 1);
        await button('Encender una Antorcha y entrar').click();
        await scene(315).waitFor();
        assert.deepEqual((await getRun(book.id)).inventory, ['5 Comidas', 'Antorcha', 'Caja de Yescas']);
        await resumeAt(269, ['Comida']);
        await button('Comer una ración').click();
        await page.locator('main:not([inert])').waitFor();
        await button('Guardar una Pala · 2 espacios').click();
        assert.equal(await page.locator('.choice').count(), 1);
        await page.locator('.choice').first().click();
        await scene(145).waitFor();
        await resumeAt(145, ['5 Comidas', 'Pala'], 17);
        await page.locator('.choice').first().click();
        await scene(322).waitFor();
        assert.equal((await getRun(book.id)).endurance, 19);
        assert.equal(await button('Guardar un Pico · 2 espacios').count(), 0);
        await button('Mochila').click();
        await page.getByText('Espacios ocupados: 7 de 8', { exact: true }).waitFor();
        await button('Cerrar', page.getByRole('dialog')).click();
        const light = engine === webkit ? 'Esfera de Fuego de Kalte' : 'Caja de Yescas';
        await resumeAt(117, ['Antorcha', light], 17);
        await button(engine === webkit ? 'Usar la Esfera de Fuego' : 'Encender otra Antorcha').click();
        await scene(22).waitFor();
        assert.deepEqual((await getRun(book.id)).inventory, engine === webkit ? ['Antorcha', light] : [light]);
        assert.equal(await page.locator('.choice').count(), 0);
        await button(engine === webkit ? 'Perder Antorcha' : 'Perder Caja de Yescas').click();
        await page.locator('.choice').first().click();
        await scene(157).waitFor();
        assert.deepEqual((await getRun(book.id)).inventory, engine === webkit ? [light] : []);
        assert.equal((await getRun(book.id)).endurance, 18);
        await resumeAt(117, ['Antorcha']);
        assert.equal(await button('Encender otra Antorcha').count(), 0);
        await page.evaluate(escaped => { Math.random = () => escaped ? .95 : 0; }, engine === webkit);
        await button('Tantear la pasarela a oscuras').click();
        await scene(engine === webkit ? 256 : 99).waitFor();
        await resumeAt(54, []);
        await button('Pasar entre los hongos').click();
        await scene(65).waitFor();
        await button('Tirar para el próximo asalto').waitFor();
        await resumeAt(55, ['Antorcha']);
        await scene(55).locator('.choice').filter({ hasText: /vagoneta/iu }).click();
        await assertOriginalSceneMedia('ls-4', 161);
        await readDialogue();
        await scene(161).locator('.choice').first().waitFor();
        await resumeAt(118, ['Espada del Sol', 'Llave de Hierro']);
        await assertOriginalSceneMedia('ls-4', 118);
        assert.equal(await scene(118).locator('.choice').count(), 3);
        await button('Guardar el Látigo en la mochila').click();
        assert.ok((await getRun(book.id)).inventory.includes('Látigo (mochila)'));
        await scene(118).locator('.choice').first().click();
        await assertOriginalSceneMedia('ls-4', 308);
        assert.equal(await scene(308).locator('.choice').count(), 0);
        const nextRound = button('Tirar para el próximo asalto');
        await nextRound.waitFor();
        await page.evaluate(() => { Math.random = () => .95; });
        for (let round = 0; round < 8 && await nextRound.count(); round++) {
          await nextRound.click();
          await page.locator('main:not([inert])').waitFor();
        }
        await scene(308).locator('.choice').click();
        await assertOriginalSceneMedia('ls-4', 127);
        await resumeAt(118, ['Llave de Bronce']);
        assert.equal(await scene(118).locator('.choice').count(), 2);
        await scene(118).locator('.choice').first().click();
        await assertOriginalSceneMedia('ls-4', 170);
        await scene(170).locator('.choice').last().click();
        await assertOriginalSceneMedia('ls-4', 221);
        await resumeAt(170, ['Llave de Bronce']);
        await scene(170).locator('.choice').first().click();
        await assertOriginalSceneMedia('ls-4', 228);
        await scene(228).locator('.choice').first().click();
        await assertOriginalSceneMedia('ls-4', 23);
        assert.equal(await scene(23).locator('.choice').count(), 1);
        await scene(23).locator('.choice').click();
        await assertOriginalSceneMedia('ls-4', 282);
        await scene(282).locator('.choice').click();
        await assertOriginalSceneMedia('ls-4', 257);
        await resumeAt(23, []);
        assert.equal(await scene(23).locator('.choice').count(), 1);
        await scene(23).locator('.choice').click();
        await assertOriginalSceneMedia('ls-4', 105);
        await resumeAt(285, ['Espada del Sol']);
        await assertOriginalSceneMedia('ls-4', 285);
        assert.equal(await scene(285).locator('.choice').count(), 0);
        await nextRound.waitFor();
        await page.evaluate(() => { Math.random = () => .95; });
        for (let round = 0; round < 8 && await nextRound.count(); round++) {
          await nextRound.click();
          await page.locator('main:not([inert])').waitFor();
        }
        await scene(285).locator('.choice').click();
        await assertOriginalSceneMedia('ls-4', 71, { effect: false });
        await dialogue.waitFor();
        await readDialogue();
        await scene(71).locator('.choice').click();
        await assertOriginalSceneMedia('ls-4', 348);
        await resumeAt(221, []);
        await scene(221).locator('.choice').last().click();
        await assertOriginalSceneMedia('ls-4', 342);
        await resumeAt(221, []);
        await scene(221).locator('.choice').first().click();
        await assertOriginalSceneMedia('ls-4', 50);
        await dialogue.waitFor();
        await readDialogue();
        await page.evaluate(() => { Math.random = () => .95; });
        await button('Tirar y continuar').click();
        await assertOriginalSceneMedia('ls-4', 267);
        await button('Reiniciar partida').waitFor();
        await resumeAt(50, ['Espada del Sol'], 30);
        await readDialogue();
        await page.evaluate(() => { Math.random = () => .25; });
        await button('Tirar y continuar').click();
        await assertOriginalSceneMedia('ls-4', 184);
        await scene(184).locator('.choice').first().click();
        await assertOriginalSceneMedia('ls-4', 202);
        await nextRound.waitFor();
        await page.evaluate(() => { Math.random = () => .95; });
        await nextRound.click();
        await page.locator('main:not([inert])').waitFor();
        await reopenSavedSection(book, 202);
        assert.equal((await getRun(book.id)).bookCombat.round, 1);
        await page.evaluate(() => { Math.random = () => .95; });
        await scene(202).locator('.choice').click();
        await assertOriginalSceneMedia('ls-4', 342);
        const afterEscape = await getRun(book.id);
        await restoreOfflineRun(book, { ...afterEscape, scene: '202', turn: afterEscape.turn + 1,
          endurance: 30, combatSkill: 45, tableRoll: null, bookCombat: null, last: null });
        await nextRound.waitFor();
        await page.evaluate(() => { Math.random = () => .95; });
        for (let round = 0; round < 24 && await nextRound.count(); round++) {
          await nextRound.click();
          await page.locator('main:not([inert])').waitFor();
        }
        await scene(202).locator('.choice').click();
        await assertOriginalSceneMedia('ls-4', 237);
        await scene(237).locator('.choice').click();
        await assertOriginalSceneMedia('ls-4', 348);
        await resumeAt(245, []);
        await scene(245).locator('.choice').first().click();
        await assertOriginalSceneMedia('ls-4', 346);
        await scene(346).locator('.choice').click();
        await assertOriginalSceneMedia('ls-4', 335);
        await resumeAt(245, []);
        await scene(245).locator('.choice').last().click();
        await assertOriginalSceneMedia('ls-4', 83);
        await scene(83).locator('.choice').click();
        await assertOriginalSceneMedia('ls-4', 199, { effect: false });
        await context.setOffline(false);
      } else if (book.number === 5) {
        await page.locator('.choice').filter({ hasText: /rendir/iu }).click();
        await scene(176).waitFor();
        const captive = await getRun(book.id);
        assert.equal(captive.gold, 0);
        assert.deepEqual(captive.inventory, []);
        assert.ok(captive.backpackLost);
        assert.deepEqual(captive.desiertoConfiscation, { inventory: run.inventory, gold: run.gold, backpackLost: false });
        await reopenOffline(book, 176);
        const checked = await page.evaluate(async () => {
          const { sceneProduction } = await import('./src/scene-production.js');
          const assets = [...new Set([1, 4, 7, 9, 12, 14, 20, 22, 28, 36, 39, 42, 45, 50, 56, 59, 63, 65, 69, 75, 78, 82, 85, 91, 95,
            102, 104, 107, 117, 120, 125, 134, 138, 142, 150, 153, 161, 163, 165, 169, 176, 180, 191, 193, 199,
            18, 26, 48, 93, 115, 122, 127, 132, 136, 144, 155, 174, 178, 182, 184, 186,
            5, 8, 11, 30, 34, 35, 38, 44, 52, 58, 62, 67, 74, 76, 80, 83, 87, 97, 98, 105, 111,
            124, 140, 146, 152, 156, 158, 159, 167, 181, 190, 194, 195,
            3, 21, 46, 89, 101, 118, 148, 168, 171, 200, 201, 238, 252, 273, 285, 317, 338, 345, 368, 372, 381,
            205, 209, 215, 220, 222, 226, 242, 246, 259, 266, 269, 277, 279, 282, 297, 301, 305, 310, 313,
            322, 325, 329, 334, 341, 352, 360, 363, 366, 375, 387, 391, 396,
            231, 234, 236, 262, 293, 295, 357, 378, 384, 389, 398,
            207, 212, 224, 228, 255, 290, 308, 319, 332, 349, 355, 393,
            217, 240, 244, 249, 257, 264, 287, 304, 343, 370,
            203, 221, 271, 299, 315, 327, 347,
            254, 275, 280, 336, 361, 374,
            213, 288, 294, 323, 382, 399,
            210, 232, 250, 302, 312, 339, 354, 371, 377].flatMap(id => {
            const { image, ambient, music, effect, dialogue } = sceneProduction('ls-5', String(id));
            return [image, ambient, music, effect, ...dialogue.flatMap(({ portrait, voice }) => [portrait, voice])].filter(Boolean);
          }))];
          const responses = await Promise.all(assets.map(path => fetch(path)));
          return {
            count: responses.filter(response => response.ok && /^(image|audio)\//u.test(response.headers.get('Content-Type'))).length,
            recordings: assets.filter(path => /-voz-\d+[.]mp3$/u.test(path)).length
          };
        });
        assert.equal(checked.count, 835 + checked.recordings);
        assert.ok([0,1,8,9].includes(checked.recordings));
        await page.evaluate(async ({ id, captive }) => {
          const { save } = await import('./src/storage.js');
          await save('runs', id, { ...captive, scene: '148', turn: captive.turn + 1, inventory: ['Llave de cobre'], gold: 2, dialogueStep: 0 });
        }, { id: book.id, captive });
        await page.reload();
        await button('Continuar', page.locator('.mobile-home')).click();
        await scene(148).locator('.choice').click();
        await scene(14).waitFor();
        const restored = await getRun(book.id);
        assert.deepEqual(restored.inventory, [...run.inventory, 'Llave de cobre']);
        assert.equal(restored.gold, Math.min(50, run.gold + 2));
        assert.equal(restored.backpackLost, false);
        assert.equal(restored.desiertoConfiscation, undefined);
        async function resumeDesierto(section, disciplines, overrides = {}) {
          await page.evaluate(async ({ id, restored, section, disciplines, overrides }) => {
            const { save } = await import('./src/storage.js');
            await save('runs', id, { ...restored, scene: section, turn: restored.turn + 1, endurance: 18,
              disciplines, dialogueStep: 0, ...overrides });
          }, { id: book.id, restored, section, disciplines, overrides });
          await page.reload();
          await button('Continuar', page.locator('.mobile-home')).click();
          await scene(section).waitFor();
        }
        await resumeDesierto('125', ['Caza']);
        await page.evaluate(success => { Math.random = () => success ? .21 : 0; }, engine === webkit);
        await button(/Cruzar los remos con Caza/u).click();
        await scene(engine === webkit ? 191 : 50).waitFor();
        assert.equal((await getRun(book.id)).endurance, engine === webkit ? 18 : 16);
        await resumeDesierto('180', ['Caza']);
        await page.evaluate(() => { Math.random = () => .31; });
        await button(/Reaccionar al lanzamiento.*\+3/u).click();
        await scene(193).waitFor();
        await resumeDesierto('180', ['Ataque Psíquico']);
        assert.equal(await button(/Reaccionar al lanzamiento/u).count(), 0);
        await scene(180).locator('.choice').click();
        await scene(45).waitFor();
        await resumeDesierto('180', []);
        await page.evaluate(() => { Math.random = () => 0; });
        await button('Reaccionar al lanzamiento').click();
        await scene(120).locator('.choice').click();
        await scene(22).waitFor();
        assert.equal((await getRun(book.id)).endurance, 10);
        await scene(22).locator('.choice').click();
        await scene(63).locator('.choice').filter({ hasText: /registrar/iu }).click();
        await button('Guardar las Llaves de Carcelero').click();
        await button('Guardar las Llaves de Carcelero').waitFor({ state: 'detached' });
        const withKeys = await getRun(book.id);
        assert.equal(withKeys.endurance, 8);
        assert.ok(withKeys.inventory.includes('Llaves de Carcelero'));
        await scene(102).locator('.choice').click();
        await scene(150).waitFor();
        assert.equal((await getRun(book.id)).endurance, 6);

        const chooseDesierto = async (name, section) => {
          await page.locator('.choice').filter({ hasText: name }).click();
          await scene(section).waitFor();
        };
        const nextDesierto = async (from, to) => {
          await scene(from).locator('.choice').click();
          await scene(to).waitFor();
        };

        await resumeDesierto('95', ['Poder mental sobre la materia']);
        await chooseDesierto(/poder mental sobre la materia/iu, 184);
        await assertOriginalSceneMedia('ls-5', 184);
        await nextDesierto(184, 153);
        await resumeDesierto('95', []);
        await chooseDesierto(/registrar el esquife/iu, 56);

        await resumeDesierto('163', ['Sexto sentido'], { inventory: [] });
        await readDialogue();
        await chooseDesierto(/confiar en el sexto sentido/iu, 144);
        await nextDesierto(144, 174);
        await chooseDesierto(/recoger la espada/iu, 4);
        assert.deepEqual((await getRun(book.id)).inventory, ['Espada']);

        await resumeDesierto('163', [], { inventory: [] });
        await readDialogue();
        await chooseDesierto(/atacar a los guardias/iu, 174);
        await chooseDesierto(/dejar la espada/iu, 91);
        assert.deepEqual((await getRun(book.id)).inventory, []);
        await resumeDesierto('163', []);
        await readDialogue();
        await chooseDesierto(/esperar en la celda/iu, 18);
        await button('Reiniciar partida').waitFor();
        assert.equal((await getRun(book.id)).endurance, 0);

        await resumeDesierto('150', [], { inventory: [], initialEndurance: 24 });
        await chooseDesierto(/lado este/iu, 93);
        assert.equal((await getRun(book.id)).endurance, 19);
        await chooseDesierto(/asomarte por la ventana/iu, 155);
        await nextDesierto(155, 182);
        await button('Guardar la Lanza').click();
        await button('Guardar la Lanza').waitFor({ state: 'detached' });
        await button('Guardar el Espadón').click();
        await button('Guardar el Espadón').waitFor({ state: 'detached' });
        assert.deepEqual((await getRun(book.id)).inventory, ['Lanza', 'Espadón']);

        await resumeDesierto('150', ['Camuflaje'], { inventory: ['Llaves de Carcelero'] });
        await chooseDesierto(/lado oeste/iu, 122);
        await chooseDesierto(/abrir con las llaves/iu, 136);
        await chooseDesierto(/camuflaje/iu, 186);
        await page.locator('.chat-avatar[src$="/kai-barrakeesh-portrait.jpg"]').evaluate(image => image.decode());
        await readDialogue();
        await scene(186).locator('.choice').first().waitFor();

        await resumeDesierto('150', [], { inventory: [], combatSkill: 14 });
        await chooseDesierto(/lado oeste/iu, 122);
        await chooseDesierto(/examinar la cerradura/iu, 26);
        await chooseDesierto(/derribar la puerta/iu, 127);
        await page.evaluate(success => { Math.random = () => success ? .4 : .5; }, engine === webkit);
        await button('Intentar derribar la puerta · +10').click();
        await scene(engine === webkit ? 159 : 93).waitFor();
        assert.equal((await getRun(book.id)).last.success, engine === webkit);

        await resumeDesierto('26', ['Poder mental sobre la materia', 'Camuflaje', 'Caza', 'Sexto sentido', 'Curación', 'Rastreo', 'Afinidad animal']);
        await chooseDesierto(/poder mental/iu, 48);
        await page.evaluate(() => { Math.random = () => .21; });
        await button('Mover la cerradura con el rango de Guardián · +3').click();
        await scene(80).waitFor();

        await resumeDesierto('136', [], { inventory: ['Espada'] });
        await chooseDesierto(/atacar al guardia/iu, 178);
        await button('Tirar para el próximo asalto').waitFor();

        const sage = ['Poder mental sobre la materia', 'Camuflaje', 'Caza', 'Sexto sentido',
          'Curación', 'Rastreo', 'Afinidad animal', 'Ataque psíquico', 'Defensa psíquica'];
        await resumeDesierto('30', sage);
        await chooseDesierto(/rango de guardi[aá]n/iu, 62);
        await nextDesierto(62, 152);
        await page.evaluate(() => { Math.random = () => .41; });
        await button('Rodear la torre por el saledizo · +4').click();
        await scene(38).waitFor();
        assert.equal((await getRun(book.id)).endurance, 17);
        await nextDesierto(38, 87);

        await resumeDesierto('152', []);
        await page.evaluate(() => { Math.random = () => .21; });
        await button('Rodear la torre por el saledizo').click();
        await scene(5).waitFor();
        assert.equal((await getRun(book.id)).endurance, 0);

        await resumeDesierto('140', []);
        await chooseDesierto(/abrir el libro/iu, 83);
        await button('Ficha').click();
        await page.getByText('Puerta de Bronce · 67', { exact: true }).waitFor();
        await button('Cerrar', page.getByRole('dialog')).click();
        await nextDesierto(83, 181);

        const bronze = async (input, section) => {
          await resumeDesierto('58', []);
          await button('Resolver acertijo').click();
          await page.getByLabel('Tu resultado').fill(input);
          await button('Aplicar respuesta', page.getByRole('dialog')).click();
          await scene(section).waitFor();
        };
        await bronze('67', 67);
        await assertOriginalSceneMedia('ls-5', 67);
        await bronze('76', 98);

        await resumeDesierto('195', ['Camuflaje']);
        await chooseDesierto(/puerta oeste/iu, 146);
        await page.evaluate(() => { Math.random = () => .41; });
        await button('Cruzar hacia la puerta oeste · −2').click();
        await scene(44).waitFor();
        assert.equal((await getRun(book.id)).last.success, true);

        await resumeDesierto('195', ['Caza'], { inventory: ['Espada'] });
        await chooseDesierto(/puerta norte/iu, 11);
        await page.evaluate(() => { Math.random = () => .51; });
        await button('Cruzar hacia la puerta norte · −2').click();
        await scene(190).waitFor();
        await button('Tirar para el próximo asalto').waitFor();

        await resumeDesierto('52', [], { gold: 3, inventory: [] });
        await button('Guardar las Llaves de Carcelero').click();
        await button('Guardar las Llaves de Carcelero').waitFor({ state: 'detached' });
        await button('Recoger 4 coronas').click();
        await button('Recoger 4 coronas').waitFor({ state: 'detached' });
        assert.ok((await getRun(book.id)).inventory.includes('Llaves de Carcelero'));
        assert.equal((await getRun(book.id)).gold, 7);
        await nextDesierto(52, 140);

        await resumeDesierto('118', []);
        await page.evaluate(() => { Math.random = () => .31; });
        await button('Esquivar el dardo').click();
        await scene(89).waitFor();
        assert.deepEqual((await getRun(book.id)).inventory, []);
        await nextDesierto(89, 18);

        await resumeDesierto('171', [], { inventory: [] });
        await chooseDesierto(/penetrar en el pasadizo secreto/iu, 148);
        await nextDesierto(148, 14);

        await resumeDesierto('200', [], { inventory: ['Espada', 'Poción de Alether'], gold: 4, combatSkill: 36, initialEndurance: 24 });
        assert.equal(await scene(200).locator('.choice').count(), 0);
        await readDialogue();
        assert.deepEqual(await scene(200).locator('.chat-message strong').allTextContents(),
          ['Haakon', 'Zakhan Kimah', 'Haakon', 'Zakhan Kimah', 'Haakon']);
        await scene(200).locator('.chat-avatar').evaluateAll(images => Promise.all(images.map(image => image.decode())));
        await chooseDesierto(/comenzar la segunda parte/iu, 201);
        assert.equal((await getRun(book.id)).gold, 4);
        await chooseDesierto(/combatir contra esa criatura/iu, 273);
        await readDialogue();
        assert.equal((await getRun(book.id)).endurance, 17);
        await button('Beber Alether · +2 de destreza').click();
        await button('Beber Alether · +2 de destreza').waitFor({ state: 'detached' });
        const prepared = await getRun(book.id);
        assert.equal(prepared.aletherBonus, 2);
        assert.deepEqual(prepared.inventory, ['Espada']);
        await chooseDesierto(/eludir el combate/iu, 238);
        assert.ok((await getRun(book.id)).endurance < 17);

        await resumeDesierto('201', ['Caza'], { inventory: ['Espada'], initialEndurance: 24 });
        await chooseDesierto(/eludir el combate/iu, 285);
        await readDialogue();
        assert.equal((await getRun(book.id)).endurance, 16);
        await chooseDesierto(/a trav[eé]s del arco/iu, 381);
        await page.evaluate(() => { Math.random = () => .21; });
        await button('Esquivar el hacha · +2').click();
        await scene(368).waitFor();
        assert.equal((await getRun(book.id)).endurance, 13);

        await resumeDesierto('317', ['Poder mental sobre la materia'], { inventory: ['Espada'], initialEndurance: 24 });
        await readDialogue();
        await chooseDesierto(/seguir subiendo la escalera/iu, 372);
        assert.equal((await getRun(book.id)).endurance, 17);
        await chooseDesierto(/poder mental/iu, 269);
        await nextDesierto(269, 352);
        await nextDesierto(352, 313);

        await resumeDesierto('215', ['Rastreo'], { inventory: ['Llave de Cobre'] });
        await chooseDesierto(/abrir con la llave de cobre/iu, 246);
        assert.ok((await getRun(book.id)).inventory.includes('Llave de Cobre'));
        await chooseDesierto(/examinar los caminos con rastreo/iu, 220);
        await chooseDesierto(/senda|sendero/iu, 391);
        await chooseDesierto(/ocultarte entre las ramas/iu, 222);

        await resumeDesierto('215', sage, { inventory: ['Espada'] });
        await chooseDesierto(/trepar por encima de la puerta/iu, 301);
        await page.evaluate(() => { Math.random = () => .71; });
        await button('Saltar al jardín · −3').click();
        await scene(363).waitFor();
        assert.equal((await getRun(book.id)).last.roll, 4);
        assert.equal((await getRun(book.id)).endurance, 18);

        await resumeDesierto('396', ['Caza'], { inventory: ['Espada'] });
        await chooseDesierto(/bajar por la escalera/iu, 360);
        await page.evaluate(() => {
          const values = [.21, .21];
          Math.random = () => values.shift() ?? .51;
        });
        await button('Comparar dos tiradas · +1 a la primera').click();
        await scene(226).waitFor();
        await scene(226).getByText(/Tiradas 2 \+ 1 y 2/u).waitFor();
        await chooseDesierto(/atacar a los guardias/iu, 334);
        await button('Tirar para el próximo asalto').click();
        await page.waitForFunction(async () => {
          const { load } = await import('./src/storage.js');
          return (await load('runs', 'ls-5'))?.bookCombat?.round === 1;
        }, null, { polling: 60 });
        assert.equal((await getRun(book.id)).bookCombat.last.received, 0);

        await resumeDesierto('329', [], { inventory: ['Cuerda','Espada'] });
        await chooseDesierto(/descolgarte con la cuerda/iu, 305);
        assert.deepEqual((await getRun(book.id)).inventory, ['Espada']);
        await page.evaluate(() => { Math.random = () => .31; });
        await button('Resolver la caída al jardín').click();
        await assertOriginalSceneMedia(book.id, 234);
        await resumeDesierto('305', [], { inventory: ['Espada'] });
        await page.evaluate(() => { Math.random = () => .21; });
        await button('Resolver la caída al jardín').click();
        await assertOriginalSceneMedia(book.id, 293);

        await resumeDesierto('313', [], { inventory: ['Cerbatana','Dardo Somnífero','Espada'] });
        await chooseDesierto(/preparar la cerbatana/iu, 325);
        await page.evaluate(() => { Math.random = () => .41; });
        await button('Disparar el Dardo Somnífero').click();
        await assertOriginalSceneMedia(book.id, 398);
        assert.deepEqual((await getRun(book.id)).inventory, ['Cerbatana','Espada']);
        await resumeDesierto('325', [], { inventory: ['Cerbatana','Dardo Somnífero','Espada'] });
        await page.evaluate(() => { Math.random = () => .31; });
        await button('Disparar el Dardo Somnífero').click();
        await assertOriginalSceneMedia(book.id, 384);
        assert.deepEqual((await getRun(book.id)).inventory, ['Cerbatana','Espada']);
        await resumeDesierto('357', [], { inventory: ['Espada'] });
        await page.evaluate(() => { Math.random = () => .12; });
        await button('Tirar para el próximo asalto').click();
        await assertOriginalSceneMedia(book.id, 293);
        await resumeDesierto('224', ['Afinidad Animal'], { inventory: ['Espada'] });
        await scene(224).locator('.choice').click();
        await assertOriginalSceneMedia(book.id, 308);
        await resumeDesierto('224', [], { inventory: ['Espada', 'Medallón de ónice'] });
        await scene(224).locator('.choice').click();
        await assertOriginalSceneMedia(book.id, 319);
        await resumeDesierto('224', [], { inventory: ['Espada'] });
        await page.evaluate(() => { Math.random = () => .41; });
        await button('Acercarte al ave').click();
        await assertOriginalSceneMedia(book.id, 240);
        await page.evaluate(() => { Math.random = () => .91; });
        await button('Tirar para el próximo asalto').click();
        await page.locator('main:not([inert])').waitFor();
        const firstRound = (await getRun(book.id)).bookCombat;
        assert.equal(firstRound.round, 1);
        assert.ok(firstRound.last.dealt > 0 && firstRound.last.dealt % 2 === 0);
        await resumeDesierto('224', [], { inventory: ['Espada'] });
        const beforeClaws = await getRun(book.id);
        await page.evaluate(() => { Math.random = () => .21; });
        await button('Acercarte al ave').click();
        await assertOriginalSceneMedia(book.id, 370);
        assert.equal((await getRun(book.id)).endurance, beforeClaws.endurance - 3);
        await resumeDesierto('343', [], { inventory: ['Espada'] });
        const beforeFlight = await getRun(book.id);
        await chooseDesierto(/\beste\b|chula/iu, 244);
        await assertOriginalSceneMedia(book.id, 244);
        await button('Tirar para el próximo asalto').waitFor();
        await resumeDesierto('343', [], { inventory: ['Espada'] });
        await chooseDesierto(/\bsur\b|dahir/iu, 264);
        await assertOriginalSceneMedia(book.id, 264);
        assert.equal((await getRun(book.id)).endurance, beforeFlight.endurance - 2);
        await context.setOffline(false);
      } else if (book.number === 6) {
        await page.locator('.choice').filter({ hasText: /sentido de orientaci[oó]n/iu }).waitFor();
        await button('Opciones de lectura').click();
        await button('Texto').click();
        await page.getByRole('combobox', { name: 'Tamaño de lectura' }).selectOption('grande');
        assert.equal(await page.locator('html').getAttribute('data-text-size'), 'grande');
        await page.keyboard.press('Escape');
        await button('Opciones de lectura').click();
          await button('Audio').click();
        await page.getByRole('slider', { name: 'Ambiente' }).waitFor();
        await page.keyboard.press('Escape');
        async function resumeQuarlen(section, gold) {
          await page.evaluate(async ({ id, run, section, gold }) => {
            const { save } = await import('./src/storage.js');
            await save('runs', id, { ...run, scene: section, turn: run.turn + 1, gold,
              disciplines: ['Control Animal'], inventory: ['Espada', '2 Comidas', 'Cuerda'], dialogueStep: 0 });
          }, { id: book.id, run, section, gold });
          await page.reload();
          await button(`Opciones de ${book.title}`).click();
          await button('Continuar', page.getByRole('dialog')).click();
          await scene(section).waitFor();
        }
        await resumeQuarlen('72', 10);
        await page.evaluate(() => { Math.random = () => 0; });
        await button('Saltar con Control Animal · +2').click();
        await scene(166).waitFor();
        assert.equal(await scene(166).locator('.choice').count(), 0);
        await button('Perder 2 Comidas · unidad 1').click();
        await page.locator('main:not([inert])').waitFor();
        await button('Perder Cuerda').click();
        await scene(166).locator('.choice').click();
        await scene(332).waitFor();
        assert.deepEqual((await getRun(book.id)).inventory, ['Espada', 'Comida']);
        await resumeQuarlen('9', 9);
        await readDialogue();
        assert.equal(await button('Pagar el soborno · 10 coronas').count(), 0);
        await resumeQuarlen('9', 10);
        await readDialogue();
        await button('Pagar el soborno · 10 coronas').click();
        await scene(332).waitFor();
        assert.equal((await getRun(book.id)).gold, 0);
        await resumeQuarlen('332', 3);
        assert.equal(await button('Cenar y tomar habitación · 5 coronas').count(), 0);
        await button('Tomar una habitación · 3 coronas').click();
        await scene(232).waitFor();
        await readDialogue();
        assert.equal((await getRun(book.id)).gold, 0);
        await scene(232).locator('.choice').click();
        await scene(219).waitFor();
        assert.deepEqual((await getRun(book.id)).inventory, ['Espada', 'Comida', 'Cuerda']);
        const quarlen = await getRun(book.id);
        await restoreOfflineRun(book, { ...quarlen, inventory: [...quarlen.inventory, 'Arco'] });
        await readDialogue();
        await page.locator('.choice').click();
        await assertOriginalSceneMedia(book.id, 301);
        await readDialogue();
        await page.locator('.choice').click();
        await assertOriginalSceneMedia(book.id, 281);
        await restoreOfflineRun(book, { ...quarlen, combatSkill: 26 });
        await readDialogue();
        await page.locator('.choice').click();
        await assertOriginalSceneMedia(book.id, 78);
        await readDialogue();
        await page.getByText(/Roark baja a 11 de resistencia/u).waitFor();
        await page.evaluate(() => { Math.random = () => .99; });
        for (let round = 0; round < 8 && await scene(78).count(); round++) {
          await button('Tirar para el próximo asalto').click();
          await page.locator('main:not([inert])').waitFor();
        }
        await assertOriginalSceneMedia(book.id, 180);
        await reopenSavedSection(book, 180);
        assert.deepEqual((await getRun(book.id)).inventory, quarlen.inventory);
        await resumeQuarlen('5', 1);
        await readDialogue();
        assert.equal(await button('Entrar en el torneo · 2 coronas').count(), 0);
        await button('Seguir hacia Taunor').click();
        await assertOriginalSceneMedia(book.id, 210);
        assert.equal((await getRun(book.id)).gold, 1);
        await resumeQuarlen('5', 4);
        await readDialogue();
        await button('Entrar en el torneo · 2 coronas').click();
        await assertOriginalSceneMedia(book.id, 141);
        assert.equal((await getRun(book.id)).gold, 2);
        await reopenSavedSection(book, 141);
        assert.equal((await getRun(book.id)).gold, 2);
        const atFountain = { ...(await getRun(book.id)), scene: '112', endurance: 18, initialEndurance: 24, inventory: [] };
        await restoreOfflineRun(book, atFountain);
        await button('Beber el Agua de Taunor').click();
        assert.equal((await getRun(book.id)).endurance, 24);
        assert.equal(await button('Guardar el Agua de Taunor').count(), 0);
        await restoreOfflineRun(book, atFountain);
        await button('Guardar el Agua de Taunor').click();
        const beforeStaff = await getRun(book.id);
        assert.deepEqual(beforeStaff.inventory, ['Agua de Taunor']);
        assert.equal(beforeStaff.endurance, 18);
        await scene(112).locator('.choice').last().click();
        await assertOriginalSceneMedia(book.id, 338);
        assert.deepEqual((await getRun(book.id)).inventory, ['Agua de Taunor', 'Bastón de Roble']);
        await reopenSavedSection(book, 338);
        await button('Mochila').click();
        await button('Beber el Agua de Taunor · +6 resistencia').click();
        assert.equal((await getRun(book.id)).endurance, 24);
        assert.deepEqual((await getRun(book.id)).inventory, ['Bastón de Roble']);
        await context.setOffline(false);
      } else if (book.number === 8) {
        assert.ok(run.inventory.includes('Pase'));
      } else if (book.number === 10) {
        const assertTorgarMedia = (section, options) => assertOriginalSceneMedia(book.id, section, options);
        const followTorgarChoice = (choice, section, media) => followSavedChoice(book, choice, section, media);
        const choices = page.locator('.choice');
        async function restartTorgar() {
          await button('Inicio', page.getByRole('main')).click();
          await button(`Opciones de ${book.title}`).click();
          await button('Nueva partida', page.getByRole('dialog')).click();
          await button('Reiniciar').click();
          await enterStory(book);
        }
        async function enterTorgarValley() {
          await restartTorgar();
          await choices.first().click();
          await scene(176).waitFor();
          await choices.last().click();
          await scene(75).waitFor();
          await choices.first().click();
          await scene(102).waitFor();
        }

        assert.equal(await choices.count(), 2);
        await choices.first().click();
        await scene(176).waitFor();
        await assertNoPage();
        await reopenOffline(book, 176);
        await assertTorgarMedia(176);
        await choices.first().click();
        await assertTorgarMedia(232);
        await assertTorgarMedia(75, { visible: false });
        await readDialogue();
        await choices.first().click();
        await assertTorgarMedia(129);
        await assertTorgarMedia(102, { effect: false, visible: false });
        const encounter = await getRun(book.id);
        await readDialogue();
        assert.equal(await choices.count(), 1);
        await followTorgarChoice(choices.first(), 267);
        const warning = await getRun(book.id);
        assert.ok(warning.disciplines.includes('Arte de Cazar'));
        for (const [value, section, injury] of [[1, 208, 2], [2, 33, 0]]) {
          await restoreOfflineRun(book, warning);
          await readDialogue();
          await page.evaluate(value => { Math.random = () => (value + .5) / 10; }, value);
          await button('Esquivar la daga con Arte de Cazar · +3').click();
          await assertTorgarMedia(section);
          await button('Tirar para el próximo asalto').waitFor();
          const arrived = await getRun(book.id);
          assert.equal(arrived.last.roll, value + 3);
          assert.equal(arrived.endurance, warning.endurance - injury);
          await reopenSavedSection(book, section);
          assert.deepEqual(await getRun(book.id), arrived);
        }
        const beforeCombat = await getRun(book.id);
        await restoreOfflineRun(book, { ...beforeCombat, combatSkill: 45 });
        await page.evaluate(() => { Math.random = () => .95; });
        const fight = button('Tirar para el próximo asalto');
        for (let round = 0; round < 10 && await fight.count(); round++) {
          await fight.click();
          await page.locator('main:not([inert])').waitFor();
        }
        assert.equal(await fight.count(), 0);
        await followTorgarChoice(choices.first(), 145);
        const beforeLoot = await getRun(book.id);
        await page.getByText(/9 Coronas de Oro/iu).first().waitFor();
        const inventory = [...new Set([...beforeLoot.inventory, 'Látigo', 'Antorcha'])];
        const expectedGold = Math.min(beforeLoot.gold + 9, 50);
        const foundGold = expectedGold - beforeLoot.gold;
        if (foundGold) await button(`Recoger ${foundGold} ${foundGold === 1 ? 'corona' : 'coronas'}`).click();
        if (!beforeLoot.inventory.includes('Látigo')) await button('Guardar el Látigo').click();
        if (!beforeLoot.inventory.includes('Antorcha')) await button('Guardar la Antorcha').click();
        const loot = await getRun(book.id);
        assert.deepEqual(loot.inventory, inventory);
        assert.equal(loot.gold, expectedGold);
        await reopenSavedSection(book, 145);
        assert.deepEqual(await getRun(book.id), loot);
        assert.equal(await button('Guardar el Látigo').count(), 0);
        await followTorgarChoice(choices.first(), 75);
        const atFork = await getRun(book.id);
        assert.ok(atFork.disciplines.includes('Sentido de Orientación'));
        for (const [index, section, effect] of [[0, 102, false], [1, 313, true], [2, 18, false]]) {
          await restoreOfflineRun(book, atFork);
          assert.equal(await choices.count(), 3);
          await followTorgarChoice(choices.nth(index), section, { effect });
        }
        await restoreOfflineRun(book, { ...encounter, disciplines: [...encounter.disciplines, 'Invisibilidad'] });
        await readDialogue();
        assert.equal(await choices.count(), 1);
        await followTorgarChoice(choices.first(), 331);
        await restartTorgar();
        await assertTorgarMedia(1);
        await choices.last().click();
        await scene(308).waitFor();
        await assertTorgarMedia(308);
        await choices.first().click();
        await assertTorgarMedia(244, { effect: false });
        await assertTorgarMedia(90, { effect: false, visible: false });
        await readDialogue();
        await choices.first().click();
        await assertTorgarMedia(53, { effect: false });
        await assertTorgarMedia(218, { visible: false });
        await readDialogue();
        await followTorgarChoice(choices.first(), 94, { effect: false });

        await restartTorgar();
        await choices.last().click();
        await scene(308).waitFor();
        await choices.first().click();
        await scene(244).waitFor();
        await readDialogue();
        await choices.last().click();
        await assertTorgarMedia(171);
        await readDialogue();
        await choices.first().click();
        await assertTorgarMedia(29, { effect: false });
        await choices.first().click();
        await assertTorgarMedia(280);
        await readDialogue();
        await followTorgarChoice(choices.first(), 150);

        await enterTorgarValley();
        await choices.first().click();
        await assertTorgarMedia(313);
        await readDialogue();
        await followTorgarChoice(choices.first(), 291);
        const captain = await getRun(book.id);
        for (const [index, section] of [193, 60, 7].entries()) {
          await restoreOfflineRun(book, captain);
          await readDialogue();
          assert.equal(await choices.count(), 3);
          await followTorgarChoice(choices.nth(index), section);
        }
        await enterTorgarValley();
        await choices.last().click();
        await assertTorgarMedia(18, { effect: false });
        const ravine = await getRun(book.id);
        assert.equal(await choices.count(), 1);
        await followTorgarChoice(choices.first(), 167);
        await restoreOfflineRun(book, { ...ravine, disciplines: [...ravine.disciplines, 'Concentración'] });
        assert.equal(await choices.count(), 1);
        await followTorgarChoice(choices.first(), 83, { effect: false });
        await followTorgarChoice(choices.first(), 98);
        await restoreOfflineRun(book, { ...ravine, disciplines: [...ravine.disciplines, 'Medicina'] });
        assert.equal(await choices.count(), 1);
        await followTorgarChoice(choices.first(), 255, { effect: false });
        await followTorgarChoice(choices.first(), 98);
        await readDialogue();
        const greeting = await getRun(book.id);
        await followTorgarChoice(choices.first(), 223, { effect: false });
        await readDialogue();
        const patrol = await getRun(book.id);
        const nextTorgarRound = button('Tirar para el próximo asalto');
        async function winTorgarFight() {
          await readDialogue();
          await nextTorgarRound.waitFor();
          await page.evaluate(() => { Math.random = () => .99; });
          for (let round = 0; round < 8 && await nextTorgarRound.count(); round++) {
            await nextTorgarRound.click();
            await page.locator('main:not([inert])').waitFor();
          }
          assert.equal((await getRun(book.id)).bookCombat.enemyEndurance, 0);
          assert.equal(await choices.count(), 1);
        }

        async function retreatInTorgar(section) {
          const before = await getRun(book.id);
          assert.equal(await choices.count(), 1);
          await page.evaluate(() => { Math.random = () => .99; });
          await choices.first().click();
          await assertTorgarMedia(section);
          const after = await getRun(book.id);
          assert.equal(after.last.from, before.scene);
          assert.equal(after.bookCombat.round, (before.bookCombat?.scene === before.scene ? before.bookCombat.round : 0) + 1);
          assert.equal(after.bookCombat.last.dealt, 0);
          assert.equal(after.endurance, before.endurance - after.bookCombat.last.received);
          assert.deepEqual(after.inventory, before.inventory);
          await reopenSavedSection(book, section);
          assert.deepEqual(await getRun(book.id), after);
        }
        assert.equal(await choices.count(), 1);
        await followTorgarChoice(choices.first(), 342, { effect: false });
        await readDialogue();
        await followTorgarChoice(choices.first(), 25, { effect: false });
        await followTorgarChoice(choices.first(), 38);
        await readDialogue();
        const gathering = await getRun(book.id);
        assert.ok(!gathering.disciplines.includes('Adivinación'));
        assert.equal(await choices.count(), 1);
        await followTorgarChoice(choices.first(), 275, { effect: false });
        await readDialogue();
        const secrecy = { ...await getRun(book.id), combatSkill: 38 };
        await restoreOfflineRun(book, secrecy);
        await readDialogue();
        assert.equal(await choices.count(), 2);
        await followTorgarChoice(choices.first(), 216);
        await readDialogue();
        await nextTorgarRound.waitFor();
        await retreatInTorgar(23);
        await winTorgarFight();
        await followTorgarChoice(choices.first(), 239);
        await restoreOfflineRun(book, secrecy);
        await readDialogue();
        await followTorgarChoice(choices.last(), 51);
        await readDialogue();
        assert.equal(await choices.count(), 1);
        await restoreOfflineRun(book, { ...gathering, disciplines: [...gathering.disciplines, 'Adivinación'] });
        await readDialogue();
        assert.equal(await choices.count(), 1);
        await followTorgarChoice(choices.first(), 157, { effect: false });
        const suspicion = { ...await getRun(book.id), combatSkill: 38 };
        for (const [index, section] of [51, 132, 23].entries()) {
          await restoreOfflineRun(book, suspicion);
          await readDialogue();
          assert.equal(await choices.count(), 3);
          await followTorgarChoice(choices.nth(index), section);
          if (section === 132) {
            await readDialogue();
            await nextTorgarRound.waitFor();
            const opposed = await getRun(book.id);
            await retreatInTorgar(23);
            await restoreOfflineRun(book, opposed);
            await winTorgarFight();
            await choices.first().click();
            await scene(170).waitFor();
            await winTorgarFight();
            await followTorgarChoice(choices.first(), 239);
          }
        }
        const whip = loot.inventory.find(item => item === 'Látigo');
        async function finishTorgarStop({ hasWhip, hasFood }) {
          const arrived = await getRun(book.id);
          assert.equal(arrived.scene, '250');
          assert.equal(arrived.inventory.includes(whip), hasWhip);
          const inventoryWithoutFood = arrived.inventory.filter(item => mealCount(item) === 0);
          const atStop = { ...arrived, inventory: hasFood ? [...inventoryWithoutFood, 'Comida'] : inventoryWithoutFood };
          await restoreOfflineRun(book, atStop);
          await readDialogue();
          const expectedEndurance = atStop.endurance - (hasFood ? 0 : 3);
          const eat = button(hasFood ? 'Comer una ración' : 'Seguir sin comer (−3 resistencia)');
          await eat.click();
          await choices.first().waitFor();
          const afterMeal = await getRun(book.id);
          assert.deepEqual(afterMeal.inventory, inventoryWithoutFood);
          assert.equal(afterMeal.endurance, expectedEndurance);
          assert.equal(afterMeal.mealTurn, afterMeal.turn);
          await reopenSavedSection(book, 250);
          assert.equal(await eat.count(), 0);
          await followTorgarChoice(choices.first(), 242);
        }
        await restoreOfflineRun(book, { ...patrol, inventory: [...new Set([...patrol.inventory, whip])] });
        assert.equal(await choices.count(), 1);
        await followTorgarChoice(choices.first(), 185, { effect: false });
        await readDialogue();
        const challenged = await getRun(book.id);
        assert.equal(await choices.count(), 2);
        await choices.first().click();
        await assertTorgarMedia(159, { effect: false });
        const withoutWhip = challenged.inventory.filter(item => item !== whip);
        const surrendered = await getRun(book.id);
        assert.deepEqual(surrendered.inventory, withoutWhip);
        await reopenSavedSection(book, 159);
        assert.deepEqual((await getRun(book.id)).inventory, withoutWhip);
        await readDialogue();
        await followTorgarChoice(choices.first(), 39);
        await followTorgarChoice(choices.first(), 250);
        await finishTorgarStop({ hasWhip: false, hasFood: false });
        await restoreOfflineRun(book, challenged);
        await followTorgarChoice(choices.last(), 198, { effect: false });
        await readDialogue();
        await followTorgarChoice(choices.first(), 39);
        await followTorgarChoice(choices.first(), 250);
        await finishTorgarStop({ hasWhip: true, hasFood: true });
        await restoreOfflineRun(book, { ...challenged, combatSkill: 38, disciplines: [...challenged.disciplines, 'Adivinación'] });
        assert.equal(await choices.count(), 3);
        await followTorgarChoice(choices.first(), 302, { effect: false });
        await followTorgarChoice(choices.last(), 118);
        const mounted = await getRun(book.id);
        assert.ok(mounted.inventory.includes(whip));
        await restoreOfflineRun(book, { ...mounted, combatSkill: 28, inventory: ['Espada', whip],
          disciplines: ['Control Animal'] });
        await nextTorgarRound.waitFor();
        assert.equal(await choices.count(), 0);
        await page.evaluate(() => { Math.random = () => .99; });
        await nextTorgarRound.click();
        await page.locator('main:not([inert])').waitFor();
        assert.equal((await getRun(book.id)).bookCombat.last.difference, 2);
        assert.equal(await choices.count(), 0);
        await nextTorgarRound.click();
        await page.locator('main:not([inert])').waitFor();
        await retreatInTorgar(39);
        await restoreOfflineRun(book, mounted);
        await winTorgarFight();
        await followTorgarChoice(choices.first(), 239);
        await followTorgarChoice(choices.first(), 250);
        await finishTorgarStop({ hasWhip: true, hasFood: true });
        const clearing = await getRun(book.id);
        const withoutControl = [
          'Adivinación', 'Arte de Cazar', 'Invisibilidad', 'Maestría en el Manejo de Armas', 'Medicina', 'Sentido de Orientación'
        ];
        const tutor = [...withoutControl.slice(0, 4), 'Control Animal'];
        const principal = [...tutor, 'Medicina'];
        const mentor = [...principal, 'Sentido de Orientación'];
        let afterPack, afterBear;
        for (const [disciplines, destination] of [[withoutControl, 254], [tutor, 254], [principal, 77], [mentor, 77]]) {
          await restoreOfflineRun(book, { ...clearing, disciplines });
          assert.equal(await choices.count(), 1);
          await choices.first().click();
          await assertTorgarMedia(destination);
          const injured = await getRun(book.id);
          assert.equal(injured.endurance, clearing.endurance - (destination === 77 ? 5 : 6));
          assert.equal(injured.torgarInjuryTurn, injured.turn);
          assert.deepEqual(injured.disciplines, disciplines);
          await reopenSavedSection(book, destination);
          assert.deepEqual(await getRun(book.id), injured);
          if (disciplines === tutor) {
            await winTorgarFight();
            await choices.first().click();
            await scene(220).waitFor();
            afterPack = await getRun(book.id);
          } else if (disciplines === principal) {
            afterBear = await getRun(book.id);
          }
        }
        async function followTorgarRules(choice, destination) {
          const before = await getRun(book.id);
          await choice.click();
          await scene(destination).waitFor();
          const after = await getRun(book.id);
          assert.equal(after.last.from, before.scene);
          assert.equal(after.turn, before.turn + 1);
          return after;
        }
        const withoutOrientation = [...principal, 'Pantalla Psíquica'];
        const beforeMentor = [...tutor, 'Sentido de Orientación'];
        let river;
        for (const [disciplines, destination] of [[beforeMentor, 3], [withoutOrientation, 3], [mentor, 161]]) {
          await restoreOfflineRun(book, { ...afterPack, disciplines });
          assert.equal(await choices.count(), 1);
          await followTorgarRules(choices.first(), destination);
          if (destination === 161) river = await followTorgarRules(choices.first(), 268);
        }
        await restoreOfflineRun(book, { ...afterPack, disciplines: tutor });
        await followTorgarRules(choices.first(), 3);
        const cliff = await followTorgarRules(choices.first(), 31);
        await followTorgarRules(choices.first(), 81);
        await nextTorgarRound.waitFor();
        const pack = await getRun(book.id);
        const equippedPack = { ...pack, gold: 9, inventory: [
          'Cuerda', '3 Comidas', 'Espada', 'Carcaj', '2 Flechas', 'Antorcha', 'Yesca', 'Chisquero', 'Botella de Agua', 'Látigo'
        ] };
        await restoreOfflineRun(book, equippedPack);
        await page.evaluate(() => { Math.random = () => .99; });
        const leapt = await followTorgarRules(choices.first(), 340);
        assert.equal(leapt.bookCombat.last.dealt, 0);
        assert.equal(leapt.endurance, equippedPack.endurance - leapt.bookCombat.last.received - 4);
        assert.equal(leapt.gold, 5);
        assert.deepEqual(leapt.inventory, ['Cuerda', 'Comida', 'Espada', 'Carcaj', '2 Flechas', 'Yesca', 'Botella de Agua', 'Látigo']);
        await reopenSavedSection(book, 340);
        assert.deepEqual(await getRun(book.id), leapt);
        assert.equal(await choices.count(), 0);
        for (const [object, losses] of [['Látigo', ['Látigo']], ['Carcaj', ['Carcaj', '2 Flechas']]]) {
          await restoreOfflineRun(book, leapt);
          await button('Perder ' + object).click();
          await choices.first().waitFor();
          const afterLoss = await getRun(book.id);
          assert.equal(afterLoss.torgarFall.specialPending, false);
          assert.equal(afterLoss.endurance, leapt.endurance);
          assert.equal(afterLoss.gold, leapt.gold);
          assert.deepEqual(afterLoss.inventory, leapt.inventory.filter(item => !losses.includes(item)));
          await followTorgarRules(choices.first(), 294);
          await reopenSavedSection(book, 294);
          assert.deepEqual((await getRun(book.id)).inventory, afterLoss.inventory);
        }
        const sparseCliff = { ...cliff, inventory: ['Espada', 'Cuerda', 'Comida'], gold: 4, endurance: 8 };
        await restoreOfflineRun(book, sparseCliff);
        const shortFall = await followTorgarRules(choices.last(), 340);
        assert.deepEqual(shortFall.inventory, ['Espada', 'Cuerda']);
        assert.equal(shortFall.gold, 2);
        assert.equal(shortFall.endurance, 4);
        assert.equal(shortFall.torgarFall.specialPending, false);
        await followTorgarRules(choices.first(), 294);
        await restoreOfflineRun(book, { ...sparseCliff, endurance: 4 });
        await followTorgarRules(choices.last(), 340);
        await button('Reiniciar partida').waitFor();
        assert.equal((await getRun(book.id)).endurance, 0);

        await restoreOfflineRun(book, pack);
        await winTorgarFight();
        await followTorgarRules(choices.first(), 268);
        await restoreOfflineRun(book, afterBear);
        await followTorgarRules(choices.first(), 117);
        const followingBear = await followTorgarRules(choices.first(), 58);
        for (const shore of [river, followingBear]) {
          for (const [disciplines, destination] of [[tutor, 325], [principal, 276]]) {
            await restoreOfflineRun(book, { ...shore, disciplines });
            assert.equal(await choices.count(), 1);
            await followTorgarRules(choices.first(), destination);
          }
        }
        const laumwort = await getRun(book.id);
        const eatHere = button('Comer Laumwort');
        const storeLaumwort = button('Guardar una Comida de Laumwort');
        const laumwortCount = run => run.inventory.filter(item => /de laumwort$/iu.test(item))
          .reduce((count, item) => count + mealCount(item), 0);
        await restoreOfflineRun(book, { ...laumwort, initialEndurance: 20, endurance: 18, inventory: ['Espada', '8 Comidas'] });
        assert.equal(await storeLaumwort.count(), 0);
        await eatHere.click();
        await page.locator('main:not([inert])').waitFor();
        assert.equal((await getRun(book.id)).endurance, 20);
        assert.equal(await eatHere.count(), 0);

        await restoreOfflineRun(book, { ...laumwort, initialEndurance: 20, endurance: 15, inventory: ['Espada', 'Comida'] });
        for (let servings = 1; servings <= 2; servings++) {
          await storeLaumwort.click();
          await page.locator('main:not([inert])').waitFor();
          assert.equal(laumwortCount(await getRun(book.id)), servings);
        }
        await eatHere.click();
        await page.locator('main:not([inert])').waitFor();
        const harvest = await getRun(book.id);
        assert.equal(harvest.endurance, 17);
        assert.equal(laumwortCount(harvest), 2);
        await reopenSavedSection(book, 276);
        assert.deepEqual(await getRun(book.id), harvest);
        assert.equal(await storeLaumwort.count(), 0);
        assert.equal(await eatHere.count(), 0);
        assert.equal(laumwortCount(await followTorgarRules(choices.first(), 325)), 2);
        const backpack = page.getByRole('dialog', { name: 'Mochila' });
        for (const [healing, remaining, expected] of [[2, 1, 19], [1, 0, 20]]) {
          await button('Mochila', page.getByRole('navigation', { name: 'Herramientas de lectura' })).click();
          await button('Comer Laumwort · +' + healing + ' resistencia', backpack).click();
          await backpack.waitFor({ state: 'hidden' });
          const healed = await getRun(book.id);
          assert.equal(healed.endurance, expected);
          assert.equal(laumwortCount(healed), remaining);
          await reopenSavedSection(book, 325);
          assert.deepEqual(await getRun(book.id), healed);
        }
        const island = await getRun(book.id);
        const packedCrossing = { ...island, inventory: ['Cuerda', 'Lanza', 'Espada', 'Comida'],
          disciplines: ['Arte de Cazar'], combatSkill: 38 };
        let byRope, byJump, bottom;
        for (const [index, approach] of [123, 62].entries()) {
          await restoreOfflineRun(book, packedCrossing);
          const edge = await followTorgarRules(choices.nth(index), approach);
          assert.equal(await choices.count(), 2);
          if (index === 0) byRope = await followTorgarRules(button('Cruzar con la Cuerda'), 48);
          else await followTorgarRules(button('Cruzar de un salto'), 317);
          await restoreOfflineRun(book, { ...edge, inventory: edge.inventory.filter(item => item !== 'Cuerda') });
          assert.equal(await choices.count(), 1);
          byJump = await followTorgarRules(button('Cruzar de un salto'), 317);
        }
        async function rollChasm(before, label, raw, destination, loss = 0) {
          await restoreOfflineRun(book, before);
          assert.equal(await choices.count(), 0);
          await page.evaluate(value => { Math.random = () => value; }, raw);
          await button(label).click();
          await scene(destination).waitFor();
          const after = await getRun(book.id);
          assert.equal(after.endurance, before.endurance - loss);
          assert.deepEqual(after.inventory, before.inventory);
          await reopenSavedSection(book, destination);
          assert.deepEqual(await getRun(book.id), after);
          return after;
        }
        const reachedWall = await rollChasm({ ...byRope, tableRoll: 4 }, 'Resolver la tirada guardada', .95, 304);
        assert.equal(reachedWall.last.roll, 4);
        await nextTorgarRound.waitFor();
        await page.evaluate(() => { Math.random = () => .55; });
        await nextTorgarRound.click();
        await page.locator('main:not([inert])').waitFor();
        assert.equal((await getRun(book.id)).bookCombat.last.difference, 38 - 16 - 3);
        await winTorgarFight();
        await followTorgarRules(choices.first(), 72);
        const afterRopeFight = await followTorgarRules(choices.first(), 50);
        assert.ok(afterRopeFight.inventory.includes('Cuerda'));
        await rollChasm(byRope, 'Balancearte con la Cuerda', .55, 289);
        await followTorgarRules(choices.first(), 50);
        for (const [index, jump] of [27, 103].entries()) {
          await restoreOfflineRun(book, byJump);
          const inAir = await followTorgarRules(choices.nth(index), jump);
          const label = (jump === 27 ? 'Saltar sin la mochila y las armas' : 'Saltar con el equipo') + ' · +3 por Arte de Cazar';
          if (jump === 27) {
            const caught = await rollChasm(inAir, label, .05, 54);
            const tutorMaster = ['Arte de Cazar', 'Maestría en el Manejo de Armas', 'Medicina', 'Concentración', 'Adivinación'];
            await restoreOfflineRun(book, { ...caught, disciplines: tutorMaster });
            await nextTorgarRound.waitFor();
            await page.evaluate(() => { Math.random = () => .55; });
            await nextTorgarRound.click();
            await page.locator('main:not([inert])').waitFor();
            assert.equal((await getRun(book.id)).bookCombat.last.difference, 38 - 16 - 5);
            await winTorgarFight();
            await followTorgarRules(choices.first(), 237);
            const recovered = await followTorgarRules(choices.first(), 50);
            assert.deepEqual(recovered.inventory, byJump.inventory);
            await rollChasm(inAir, label, .15, 15, 1);
            await followTorgarRules(choices.first(), 50);
          } else {
            await rollChasm(inAir, label, .35, 154);
            const injured = await followTorgarRules(choices.first(), 257);
            assert.equal(injured.endurance, inAir.endurance - 6);
            await reopenSavedSection(book, 257);
            assert.deepEqual(await getRun(book.id), injured);
            bottom = injured;
            await rollChasm(inAir, label, .45, 215, 2);
            await followTorgarRules(choices.first(), 50);
          }
        }
        const clearingOfTheTemple = await getRun(book.id);
        await restoreOfflineRun(book, bottom);
        const climb = await followTorgarRules(choices.last(), 135);
        assert.equal(climb.endurance, bottom.endurance - 3);
        await reopenSavedSection(book, 135);
        assert.deepEqual(await getRun(book.id), climb);
        await followTorgarRules(choices.first(), 50);

        await restoreOfflineRun(book, { ...bottom, disciplines: ['Control Animal'] });
        await followTorgarRules(choices.first(), 141);
        assert.equal(await choices.count(), 3);
        await followTorgarRules(choices.first(), 35);
        const appetite = await followTorgarRules(choices.first(), 205);
        for (const [disciplines, inventory, label, cost] of [
          [[], ['Comida'], 'Comer una ración', 0],
          [[], [], 'Seguir sin comer (−3 resistencia)', 3],
          [['Arte de Cazar'], [], 'Cazar para comer', 0]
        ]) {
          await restoreOfflineRun(book, { ...appetite, disciplines, inventory });
          assert.equal(await choices.count(), 0);
          await button(label).click();
          await choices.first().waitFor();
          const fed = await getRun(book.id);
          assert.equal(fed.endurance, appetite.endurance - cost);
          assert.deepEqual(fed.inventory, []);
          assert.equal(fed.mealTurn, fed.turn);
          await reopenSavedSection(book, 205);
          assert.deepEqual(await getRun(book.id), fed);
        }
        await restoreOfflineRun(book, { ...bottom, disciplines: [] });
        await followTorgarRules(choices.first(), 141);
        assert.equal(await choices.count(), 2);
        const serpent = await followTorgarRules(choices.first(), 235);
        const solaris = ['Invisibilidad', 'Arte de Cazar', 'Sentido de Orientación'];
        const bitten = await rollChasm({ ...serpent, tableRoll: 2, disciplines: solaris }, 'Resolver la tirada guardada · +3', .95, 182);
        assert.equal(bitten.last.roll, 5);
        const dodged = await rollChasm({ ...serpent, disciplines: solaris }, 'Esquivar a la serpiente · +3', .35, 279);
        assert.equal(dodged.last.roll, 6);
        await followTorgarRules(choices.first(), 205);
        const primateMedicine = [...solaris, 'Medicina'];
        const mentorMedicine = [...primateMedicine, 'Control Animal', 'Adivinación', 'Concentración'];
        for (const [disciplines, destination] of [[mentorMedicine, 192], [primateMedicine, 246], [[], 343]]) {
          await restoreOfflineRun(book, { ...bitten, disciplines });
          assert.equal(await choices.count(), 1);
          const outcome = await followTorgarRules(choices.first(), destination);
          if (destination === 192) {
            assert.equal(outcome.endurance, bitten.endurance - 3);
            await reopenSavedSection(book, 192);
            assert.deepEqual(await getRun(book.id), outcome);
            await followTorgarRules(choices.first(), 205);
          } else if (destination === 246) {
            await followTorgarRules(choices.first(), 343);
            assert.equal((await getRun(book.id)).endurance, 0);
            await restoreOfflineRun(book, { ...outcome, inventory: ['Espada', 'Hierba de Oede', 'Hierba de Oede'] });
            await button('Tomar la Hierba de Oede').waitFor();
            const cured = await followTorgarRules(choices.first(), 205);
            assert.deepEqual(cured.inventory, ['Espada', 'Hierba de Oede']);
            await reopenSavedSection(book, 205);
            assert.deepEqual(await getRun(book.id), cured);
          } else {
            await button('Reiniciar partida').waitFor();
            assert.equal(outcome.endurance, 0);
          }
        }

        const priorStornlands = await getRun('ls-6');
        if (priorStornlands) {
          await page.evaluate(async () => (await import('./src/storage.js')).remove('runs', 'ls-6'));
        }
        const firstTempleVisit = { ...clearingOfTheTemple, torgarStornlands: null };
        await restoreOfflineRun(book, { ...firstTempleVisit, disciplines: [] });
        await followTorgarRules(choices.first(), 89);
        const sanctuary = await followTorgarRules(choices.first(), 200);
        assert.equal(await choices.count(), 2);
        await restoreOfflineRun(book, { ...firstTempleVisit, disciplines: ['Adivinación'] });
        await followTorgarRules(choices.first(), 314);
        const scouts = await followTorgarRules(choices.first(), 306);
        assert.equal(await choices.count(), 2);
        for (const [label, destination, visited] of [['Ya recorriste las Stornlands', 65, true], ['Nunca estuviste en las Stornlands', 222, false]]) {
          await restoreOfflineRun(book, scouts);
          const memory = await followTorgarRules(button(label), destination);
          assert.equal(memory.torgarStornlands, visited);
          await followTorgarRules(choices.first(), 89);
          await followTorgarRules(choices.first(), 200);
          await reopenSavedSection(book, 200);
          assert.equal(await choices.count(), 1);
          await followTorgarRules(choices.first(), visited ? 104 : 263);
        }
        await restoreOfflineRun(book, sanctuary);
        const roark = await followTorgarRules(button('Ya recorriste las Stornlands'), 104);
        assert.equal(roark.torgarStornlands, true);
        const invocation = await followTorgarRules(choices.first(), 263);
        let temple;
        for (const [disciplines, destination] of [[['Adivinación'], 116], [mentorMedicine, 298]]) {
          await restoreOfflineRun(book, { ...invocation, disciplines });
          await readDialogue();
          assert.equal(await choices.count(), 1);
          const arrival = await followTorgarRules(choices.first(), destination);
          if (destination === 116) temple = arrival;
        }
        const armedForTagazin = { ...temple, initialEndurance: 35, endurance: 35, combatSkill: 46,
          inventory: ['Espada del Sol', 'Arco', 'Carcaj', '2 Flechas'],
          disciplines: ['Pantalla Psíquica', 'Ataque Psíquico', 'Acometida Psíquica'] };
        await restoreOfflineRun(book, armedForTagazin);
        await readDialogue();
        const shielded = await followTorgarRules(choices.first(), 26);
        assert.equal(shielded.endurance, 34);
        await reopenSavedSection(book, 26);
        assert.deepEqual(await getRun(book.id), shielded);
        assert.equal(await choices.count(), 2);
        const fired = await followTorgarRules(button('Disparar una flecha a Tagazin'), 147);
        assert.deepEqual(fired.inventory, ['Espada del Sol', 'Arco', 'Carcaj', '1 Flecha']);
        await readDialogue();
        await followTorgarRules(button('Desenvainar la Sommerswerd'), 286);
        await page.evaluate(() => { Math.random = () => .55; });
        await nextTorgarRound.click();
        await page.locator('main:not([inert])').waitFor();
        assert.equal((await getRun(book.id)).bookCombat.last.difference, 46 + 8 - 45);
        await button('Usar Acometida Psíquica · −2 de resistencia').click();
        await page.locator('main:not([inert])').waitFor();
        const surgeRound = (await getRun(book.id)).bookCombat;
        assert.equal(surgeRound.last.difference, 46 + 8 + 4 - 45);
        assert.ok(surgeRound.last.received >= 2);
        await page.evaluate(() => { Math.random = () => .99; });
        for (let round = 0; round < 8 && await scene(286).count(); round++) {
          await nextTorgarRound.click();
          await page.locator('main:not([inert])').waitFor();
        }
        await scene(20).waitFor();
        const weakenedTagazin = await getRun(book.id);
        assert.ok(weakenedTagazin.bookCombat.enemyEndurance > 0 && weakenedTagazin.bookCombat.enemyEndurance <= 20);
        await reopenSavedSection(book, 20);
        assert.deepEqual(await getRun(book.id), weakenedTagazin);
        const escapedTemple = await followTorgarRules(choices.first(), 341);

        const withoutShield = { ...temple, initialEndurance: 45, endurance: 45, combatSkill: 38,
          disciplines: [], inventory: ['Hacha', 'Arco', 'Carcaj', '0 Flechas'] };
        await restoreOfflineRun(book, withoutShield);
        await readDialogue();
        const unshielded = await followTorgarRules(choices.first(), 213);
        assert.equal(unshielded.endurance, 40);
        assert.equal(await choices.count(), 1);
        await followTorgarRules(button('Esperar a Tagazin sin disparar'), 174);
        await readDialogue();
        const showdown = await followTorgarRules(choices.first(), 333);
        const struck = await followTorgarRules(choices.first(), 210);
        assert.equal(struck.endurance, 38);
        assert.equal(await choices.count(), 0);
        await button('Descartar Hacha').click();
        await choices.first().waitFor();
        assert.equal(await choices.count(), 1);
        assert.deepEqual((await getRun(book.id)).inventory, ['Arco', 'Carcaj', '0 Flechas']);
        await followTorgarRules(choices.first(), 41);

        const preparedWeapons = { ...showdown, inventory: ['Hacha', 'Daga'],
          disciplines: ['Arte de Cazar', 'Concentración'] };
        await restoreOfflineRun(book, preparedWeapons);
        await followTorgarRules(choices.first(), 210);
        await reopenSavedSection(book, 210);
        await button('Descartar Daga').click();
        await choices.first().waitFor();
        const afterBrokenWeapon = await getRun(book.id);
        assert.equal(afterBrokenWeapon.endurance, preparedWeapons.endurance - 2);
        assert.deepEqual(afterBrokenWeapon.inventory, ['Hacha']);
        const byAmulet = await followTorgarRules(choices.first(), 128);
        await rollChasm({ ...byAmulet, tableRoll: 3 }, 'Resolver la tirada guardada con Hacha · +3', .95, 95, byAmulet.endurance);
        for (const disciplines of [preparedWeapons.disciplines, ['Arte de Cazar']]) {
          const curseLoss = disciplines.includes('Concentración') ? 0 : 3;
          await rollChasm({ ...byAmulet, disciplines }, 'Golpear con Hacha · +3', .45, 233, curseLoss);
          await followTorgarRules(choices.first(), 188);
          await followTorgarRules(choices.first(), 341);
        }
        await restoreOfflineRun(book, preparedWeapons);
        const roarkDuel = await followTorgarRules(choices.last(), 41);
        await winTorgarFight();
        await followTorgarRules(choices.first(), 326);
        await followTorgarRules(choices.first(), 341);
        await restoreOfflineRun(book, { ...roarkDuel, combatSkill: 14 });
        await readDialogue();
        await page.evaluate(() => { Math.random = () => .35; });
        for (let round = 1; round <= 3; round++) {
          await nextTorgarRound.click();
          await page.locator('main:not([inert])').waitFor();
          assert.equal((await getRun(book.id)).bookCombat.round, round);
        }
        await scene(10).waitFor();
        assert.equal((await getRun(book.id)).endurance, 0);
        const night = { ...escapedTemple, initialEndurance: 35, endurance: 35, combatSkill: 42,
          disciplines: [], inventory: ['Látigo'] };
        const waryMentor = ['Pantalla Psíquica', 'Acometida Psíquica', 'Arte de Cazar', 'Medicina',
          'Adivinación', 'Control Animal', 'Concentración'];
        await restoreOfflineRun(book, night);
        const nightClearing = await followTorgarRules(choices.last(), 19);
        const unready = await followTorgarRules(choices.first(), 228);
        assert.equal(unready.endurance, night.endurance - 2);
        await restoreOfflineRun(book, { ...unready, inventory: [] });
        await followTorgarRules(choices.first(), 74);
        assert.equal((await getRun(book.id)).endurance, 0);
        await restoreOfflineRun(book, unready);
        await followTorgarRules(button('Usar el Látigo'), 168);
        await nextTorgarRound.waitFor();
        await page.evaluate(() => { Math.random = () => .55; });
        await nextTorgarRound.click();
        await page.locator('main:not([inert])').waitFor();
        assert.equal((await getRun(book.id)).bookCombat.last.difference, 42 + 2 - 24);
        await winTorgarFight();
        await followTorgarRules(choices.first(), 156);
        const hungryInForest = await followTorgarRules(choices.first(), 175);

        await restoreOfflineRun(book, { ...nightClearing, disciplines: waryMentor, inventory: ['Sommerswerd'] });
        const warned = await followTorgarRules(choices.first(), 93);
        await followTorgarRules(button('Desenvainar la Sommerswerd'), 133);
        await winTorgarFight();
        await followTorgarRules(choices.first(), 156);
        await restoreOfflineRun(book, { ...warned, inventory: ['Antorcha'] });
        const defending = await followTorgarRules(choices.first(), 256);
        await followTorgarRules(choices.first(), 24);
        assert.equal((await getRun(book.id)).endurance, 0);
        await restoreOfflineRun(book, { ...defending, inventory: ['Linterna'],
          disciplines: waryMentor.filter(name => name !== 'Acometida Psíquica') });
        await followTorgarRules(button('Iluminar el calvero'), 248);
        await followTorgarRules(choices.first(), 55);
        assert.equal((await getRun(book.id)).endurance, 0);
        await restoreOfflineRun(book, { ...defending, inventory: ['Antorcha', 'Chisquero'] });
        await followTorgarRules(button('Iluminar el calvero'), 248);
        const surge = await followTorgarRules(choices.first(), 281);
        const dismissed = await rollChasm({ ...surge, tableRoll: 0 }, 'Resolver la tirada guardada', .95, 156, 10);
        assert.equal(dismissed.last.roll, 0);
        await restoreOfflineRun(book, { ...surge, endurance: 10, tableRoll: 0 });
        await button('Resolver la tirada guardada').click();
        await page.getByText('Tu resistencia llegó a cero.', { exact: true }).waitFor();
        assert.equal((await getRun(book.id)).endurance, 0);

        await restoreOfflineRun(book, { ...night, disciplines: waryMentor, inventory: ['Sommerswerd', 'Látigo'] });
        const road = await followTorgarRules(choices.first(), 181);
        await followTorgarRules(choices.last(), 37);
        const quarry = await followTorgarRules(choices.first(), 266);
        assert.equal(await choices.count(), 3);
        await followTorgarRules(choices.first(), 303);
        await followTorgarRules(choices.first(), 175);
        await restoreOfflineRun(book, { ...quarry, disciplines: [] });
        await followTorgarRules(choices.first(), 71);
        assert.equal(await choices.count(), 2);
        await button('Desenvainar la Sommerswerd').waitFor();
        await button('Usar el Látigo').waitFor();

        await restoreOfflineRun(book, { ...hungryInForest, disciplines: ['Arte de Cazar'] });
        await button('Cazar para comer').click();
        await choices.first().waitFor();
        await followTorgarRules(choices.first(), 295);
        await restoreOfflineRun(book, { ...road, disciplines: [], inventory: ['Comida'] });
        await followTorgarRules(choices.first(), 204);
        await button('Comer una ración').click();
        await choices.first().waitFor();
        const breakfast = await followTorgarRules(choices.first(), 295);
        assert.deepEqual(breakfast.inventory, []);
        await restoreOfflineRun(book, { ...breakfast, disciplines: solaris });
        assert.equal(await choices.count(), 1);
        const whispers = await followTorgarRules(choices.first(), 194);
        const noticed = await rollChasm({ ...whispers, tableRoll: 3 }, 'Resolver la tirada guardada · +3', .95, 67);
        assert.equal(noticed.last.roll, 6);
        const across = await rollChasm(whispers, 'Acercarte al vado sin hacer ruido · +3', .45, 335);
        assert.equal(across.last.roll, 7);
        await button('Cazar para comer').click();
        await choices.first().waitFor();
        await followTorgarRules(choices.first(), 125);
        await restoreOfflineRun(book, { ...noticed, inventory: ['Arco', 'Carcaj', '0 Flechas'] });
        assert.equal(await choices.count(), 1);
        await followTorgarRules(choices.first(), 315);
        await winTorgarFight();
        await followTorgarRules(choices.first(), 84);
        await restoreOfflineRun(book, { ...noticed, inventory: ['Arco', 'Carcaj', '2 Flechas'] });
        const shotKrorn = await followTorgarRules(button('Disparar una flecha al Krorn'), 119);
        assert.deepEqual(shotKrorn.inventory, ['Arco', 'Carcaj', '1 Flecha']);
        await winTorgarFight();
        await followTorgarRules(choices.first(), 84);
        await page.evaluate(async () => {
          const { save } = await import('./src/storage.js');
          await save('runs', 'ls-6', { scene: '350', phase: 'story', endurance: 10, turn: 100 });
        });
        await restoreOfflineRun(book, scouts);
        assert.equal((await getRun(book.id)).torgarStornlands, true);
        assert.equal(await choices.count(), 1);
        await followTorgarRules(button('Reconocer el emblema'), 65);
        await page.evaluate(async previous => {
          const { remove, save } = await import('./src/storage.js');
          if (previous) await save('runs', 'ls-6', previous);
          else await remove('runs', 'ls-6');
        }, priorStornlands);
        const wolf = { ...afterPack, scene: '329', dialogueStep: 0, inventory: ['Espada', 'Arco', 'Carcaj', '0 Flechas'] };
        await restoreOfflineRun(book, wolf);
        await readDialogue();
        assert.equal(await choices.count(), 1);
        const melee = await followTorgarRules(choices.first(), 187);
        await winTorgarFight();
        await followTorgarRules(choices.first(), 202);
        await restoreOfflineRun(book, { ...melee, combatSkill: 27, disciplines: ['Medicina'] });
        await page.evaluate(() => { Math.random = () => .55; });
        for (let round = 1; round <= 4; round++) {
          await nextTorgarRound.click();
          await page.locator('main:not([inert])').waitFor();
          assert.equal((await getRun(book.id)).bookCombat.round, round);
        }
        await scene(234).waitFor();
        const jarel = await getRun(book.id);
        for (const [disciplines, destination] of [[['Medicina'], 312], [principal, 178]]) {
          await restoreOfflineRun(book, { ...jarel, disciplines });
          assert.equal(await choices.count(), 0);
          await page.evaluate(() => { Math.random = () => .25; });
          await button(destination === 178 ? 'Proteger a Jarel · +5' : 'Proteger a Jarel').click();
          await scene(destination).waitFor();
          assert.equal((await getRun(book.id)).last.roll, destination === 178 ? 7 : 2);
          if (destination === 312) {
            const woundedWolf = await getRun(book.id);
            await restoreOfflineRun(book, { ...woundedWolf, combatSkill: 38 });
            await winTorgarFight();
            await followTorgarRules(choices.first(), 178);
          }
        }
        const armed = { ...wolf, inventory: [...wolf.inventory.slice(0, -1), '2 Flechas'],
          magnakaiMasteries: ['Arco', 'Espada', 'Daga'] };
        for (const [disciplines, value, total, destination] of [[[], .25, 2, 336], [principal, .25, 5, 349], [mentor, .35, 8, 195]]) {
          await restoreOfflineRun(book, { ...armed, disciplines });
          await readDialogue();
          assert.equal(await choices.count(), 2);
          await followTorgarRules(choices.first(), 70);
          assert.equal(await choices.count(), 0);
          await page.evaluate(roll => { Math.random = () => roll; }, value);
          const bonus = total - Math.floor(value * 10);
          await button('Disparar al lobo' + (bonus ? ' · +' + bonus : '')).click();
          await scene(destination).waitFor();
          const shot = await getRun(book.id);
          assert.equal(shot.last.roll, total);
          assert.deepEqual(shot.inventory, ['Espada', 'Arco', 'Carcaj', '1 Flecha']);
          await reopenSavedSection(book, destination);
          assert.deepEqual(await getRun(book.id), shot);
          if (destination !== 195) await winTorgarFight();
          await followTorgarRules(choices.first(), 202);
        }
        await restoreOfflineRun(book, greeting);
        await choices.last().click();
        await assertTorgarMedia(134);
        const injured = await getRun(book.id);
        assert.equal(injured.endurance, greeting.endurance - 3);
        await reopenSavedSection(book, 134);
        assert.deepEqual(await getRun(book.id), injured);
        assert.equal(await choices.count(), 1);
        await followTorgarChoice(choices.first(), 327, { effect: false });
        await readDialogue();
        await followTorgarChoice(choices.first(), 25, { effect: false });
        await restoreOfflineRun(book, { ...injured, inventory: [...new Set([...injured.inventory, whip])] });
        assert.equal(await choices.count(), 1);
        await followTorgarChoice(choices.first(), 214);
        await button('Reiniciar partida').waitFor();
        await context.setOffline(false);
      } else if (book.number >= 11) {
        const destination = book.number === 11 ? 20 : 94;
        await assertOriginalSceneMedia(book.id, 1);
        assert.equal(await button('Continuar').count(), 0);
        await button('Atravesar la Puerta de las Sombras').click();
        await scene(destination).waitFor();
        assert.equal((await getRun(book.id)).endurance, run.endurance - 10);
        await page.getByText('El paso por la Puerta de las Sombras te cuesta 10 de resistencia', { exact: true }).waitFor();
        await reopenOffline(book, destination);
        await assertOriginalSceneMedia(book.id, destination, { effect: book.number === 11 });
        await assertOriginalSceneMedia(book.id, 1, { visible: false });
        const choices = page.locator('.choice');
        const restoreBranchPoint = saved => restoreOfflineRun(book, saved);
        const followWithSheet = (choice, section, media) => followSavedChoice(book, choice, section, media);
        async function followRecordedVictory(section) {
          await readDialogue();
          await button('Registrar ronda manual').click();
          const form = page.getByRole('dialog', { name: 'Registrar ronda' });
          await form.getByLabel('Resistencia del rival antes de la ronda').fill('3');
          await form.getByLabel('Tu pérdida de resistencia').fill('1');
          await form.getByLabel('Pérdida de resistencia del rival').fill('3');
          await button('Aplicar pérdidas', form).click();
          await form.getByText(/^Ronda registrada\./u).waitFor();
          assert.equal((await getRun(book.id)).combat.enemy, 0);
          await page.keyboard.press('Escape');
          await followWithSheet(choices.first(), section);
        }

        const branchPoint = await getRun(book.id);
        if (book.number === 11) {
          assert.equal(await choices.count(), 1);
          await choices.first().click();
          await assertOriginalSceneMedia(book.id, 297);
          await restoreBranchPoint({
            ...branchPoint, disciplines: [...branchPoint.disciplines, 'Adivinación', 'Concentración']
          });
          assert.equal(await choices.count(), 1);
          await choices.first().click();
          await assertOriginalSceneMedia(book.id, 145);
          await choices.first().click();
          await scene(297).waitFor();
          const storm = await getRun(book.id);
          assert.equal(await choices.count(), 2);
          await followWithSheet(choices.first(), 212);
          const shelter = await getRun(book.id);
          assert.equal(await choices.count(), 1);
          await followWithSheet(choices.first(), 44, { effect: false });
          await followWithSheet(choices.first(), 260);
          await restoreBranchPoint({
            ...shelter, disciplines: shelter.disciplines.filter(name => name !== 'Sentido de Orientación')
          });
          assert.equal(await choices.count(), 1);
          await followWithSheet(choices.first(), 260);
          const mound = await getRun(book.id);
          const withoutLight = saved => saved.inventory.filter(item => !/esfera de fuego|linterna|antorcha|yesca|pedernal/iu.test(item));
          await restoreBranchPoint({ ...mound, inventory: [...withoutLight(mound), 'Linterna'] });
          await followWithSheet(button('Usar una fuente de luz'), 177);
          await restoreBranchPoint({ ...mound, inventory: withoutLight(mound) });
          assert.equal(await button('Usar una fuente de luz').count(), 0);
          await followWithSheet(choices.first(), 334);
          const hungry = await getRun(book.id);
          const supplies = hungry.inventory.filter(item => !/\b(?:comidas?|raci[oó]n(?:es)?)\b/iu.test(item));
          await restoreBranchPoint({ ...hungry, inventory: supplies });
          await button('Seguir sin comer (−3 resistencia)').click();
          await page.locator('main:not([inert])').waitFor();
          assert.equal((await getRun(book.id)).endurance, hungry.endurance - 3);
          await followWithSheet(choices.first(), 112);
          await restoreBranchPoint({ ...hungry, inventory: [...supplies, 'Comida'] });
          await button('Comer una ración').click();
          await page.locator('main:not([inert])').waitFor();
          assert.deepEqual((await getRun(book.id)).inventory, supplies);
          assert.equal((await getRun(book.id)).endurance, hungry.endurance);
          await followWithSheet(choices.first(), 112);
          await readDialogue();
          await followWithSheet(choices.first(), 26);
          const riders = await getRun(book.id);
          await readDialogue();
          assert.equal(await choices.count(), 1);
          await followWithSheet(choices.first(), 280, { effect: false });
          const challenged = await getRun(book.id);
          const withoutRod = challenged.inventory.filter(item => !/^varilla de plata$/iu.test(item.trim()));
          await restoreBranchPoint({ ...challenged, inventory: withoutRod });
          assert.equal(await choices.count(), 1);
          await followWithSheet(choices.first(), 67, { effect: false });
          const gully = await getRun(book.id);
          for (const [index, section, effect] of [[0, 347, true], [1, 184, true], [2, 98, false]]) {
            await restoreBranchPoint(gully);
            await followWithSheet(choices.nth(index), section, { effect });
            if (section === 347) {
              await readDialogue();
              await followWithSheet(choices.first(), 205);
              await readDialogue();
              await followWithSheet(choices.first(), 50);
              const tower = await getRun(book.id);
              await readDialogue();
              await followWithSheet(choices.nth(2), 219, { effect: false });
              await followWithSheet(choices.first(), 317);
              await readDialogue();
              await followWithSheet(choices.first(), 93);
              await scene(93).locator('img.reference-art').first().evaluate(image => image.decode());
              const audience = await getRun(book.id);
              for (const divination of [false, true]) {
                const disciplines = audience.disciplines.filter(name => name !== 'Adivinación');
                if (divination) disciplines.push('Adivinación');
                await restoreBranchPoint({ ...audience, disciplines });
                await readDialogue();
                assert.equal(await choices.count(), 1);
                if (divination) await followWithSheet(choices.first(), 291, { effect: false });
                await followWithSheet(choices.first(), 152);
                await readDialogue();
                await choices.first().click();
                await scene(164).waitFor();
              }
              await restoreBranchPoint(tower);
              await readDialogue();
              await followWithSheet(choices.nth(1), 340, { effect: false });
              const gate = await getRun(book.id);
              for (const [disciplines, target] of [
                [gate.disciplines.filter(name => name !== 'Adivinación'), 9],
                [['Adivinación', 'Medicina', 'Concentración', 'Control Animal', 'Pantalla Psíquica',
                  'Invisibilidad', 'Exploración', 'Arte de Cazar'], 83]
              ]) {
                await restoreBranchPoint({ ...gate, disciplines });
                assert.equal(await choices.count(), 1);
                await choices.first().click();
                await assertOriginalSceneMedia(book.id, target);
                const passage = await getRun(book.id);
                assert.equal(passage.endurance, gate.endurance - (target === 83 ? 2 : 0));
                await reopenSavedSection(book, target);
                assert.deepEqual(await getRun(book.id), passage);
              }
              await restoreBranchPoint({ ...tower, disciplines: tower.disciplines.filter(name => name !== 'Medicina') });
              await readDialogue();
              await followWithSheet(choices.first(), 170, { effect: false });
              const dining = await getRun(book.id);
              const wounded = { ...dining, endurance: dining.initialEndurance - 5 };
              await restoreBranchPoint(wounded);
              await button('Comer los alimentos de la mesa').click();
              await assertOriginalSceneMedia(book.id, 119, { effect: false });
              assert.equal((await getRun(book.id)).endurance, wounded.endurance + 3);
              await button('Guardar la comida de Yanis · +3 resistencia al comer').click();
              await page.locator('.item-gain').filter({ hasText: 'Comida de Yanis' }).waitFor();
              await reopenSavedSection(book, 119);
              assert.ok((await getRun(book.id)).inventory.includes('Comida de Yanis'));
              await button('Mochila').click();
              await button('Comer la ración de Yanis · +2 resistencia', page.getByRole('dialog')).click();
              await page.getByRole('dialog').waitFor({ state: 'hidden' });
              assert.equal((await getRun(book.id)).endurance, dining.initialEndurance);
              assert.equal((await getRun(book.id)).inventory.includes('Comida de Yanis'), false);
              await restoreBranchPoint({ ...wounded, inventory: ['Hacha', 'Daga'] });
              await button('Seguir sin comer · −3 resistencia').click();
              await assertOriginalSceneMedia(book.id, 231);
              assert.equal((await getRun(book.id)).endurance, wounded.endurance - 3);
              await page.getByRole('button', { name: /Dejar Hacha y guardar/iu }).click();
              await page.locator('.item-gain').filter({ hasText: 'Espada' }).waitFor();
              assert.deepEqual((await getRun(book.id)).inventory, ['Daga', 'Espada']);
              await followWithSheet(choices.first(), 139, { effect: false });
              await followWithSheet(choices.first(), 317);
              await restoreBranchPoint({ ...wounded, disciplines: [...wounded.disciplines, 'Medicina'], inventory: ['2 Comidas'] });
              assert.equal(await choices.count(), 1);
              await followWithSheet(button('Examinar la comida con Medicina'), 78, { effect: false });
              await button('Comer una ración').click();
              await assertOriginalSceneMedia(book.id, 231);
              assert.deepEqual((await getRun(book.id)).inventory, ['Comida']);
            }
            if (section === 98) await heading('Fin de la aventura').waitFor();
          }
          await restoreBranchPoint(gully);
          await followWithSheet(choices.nth(1), 184);
          const camp = await getRun(book.id);
          const armed = [...new Set([...camp.inventory, 'Arco', 'Carcaj', 'Espada'])]
            .filter(item => !/^\d*\s*flechas?$/iu.test(item));
          for (const [section, ammunition, label] of [
            [72, '2 Flechas', 'Disparar una flecha'],
            [225, '0 Flechas', 'Combatir cuerpo a cuerpo']
          ]) {
            await restoreBranchPoint({ ...camp, inventory: [...armed, ammunition] });
            if (section === 225) assert.equal(await button('Disparar una flecha').count(), 0);
            await button(label).click();
            await assertOriginalSceneMedia(book.id, section);
            const duel = await getRun(book.id);
            assert.deepEqual(duel.inventory, [...armed, section === 72 ? '1 Flecha' : ammunition]);
            assert.equal(await choices.count(), 0);
            await page.getByText(/Yoacor.*Resistencia (37|40)/u).waitFor();
            await restoreBranchPoint({ ...duel, combatSkill: 40, combat: {
              scene: String(section), turn: duel.turn, enemy: 1, received: 1, dealt: 3
            } });
            await page.evaluate(() => { Math.random = () => .95; });
            await button('Tirar para el próximo asalto').click();
            await choices.first().waitFor();
            const won = await getRun(book.id);
            assert.equal(won.bookCombat.enemyEndurance, 0);
            await reopenSavedSection(book, section);
            assert.deepEqual(await getRun(book.id), won);
            await followWithSheet(choices.first(), 56, { effect: false });
          }
          await restoreBranchPoint({ ...challenged, inventory: [...withoutRod, 'Varilla de Plata'] });
          assert.equal(await choices.count(), 1);
          await followWithSheet(choices.first(), 39);
          const ridge = await getRun(book.id);
          await followWithSheet(choices.first(), 191);
          await followWithSheet(choices.first(), 184);
          await restoreBranchPoint(ridge);
          await followWithSheet(choices.last(), 328, { effect: false });
          await heading('Fin de la aventura').waitFor();
          const orienting = [...new Set([...riders.disciplines, 'Sentido de Orientación', 'Control Animal',
            'Medicina', 'Pantalla Psíquica', 'Invisibilidad'])].slice(0, 8);
          assert.equal(orienting.length, 8);
          assert.ok(orienting.includes('Sentido de Orientación'));
          await restoreBranchPoint({ ...riders, disciplines: orienting });
          await readDialogue();
          assert.equal(await choices.count(), 1);
          await followWithSheet(choices.first(), 252, { effect: false });
          await readDialogue();
          assert.equal(await choices.count(), 2);
          await followWithSheet(choices.first(), 156, { effect: false });
          await readDialogue();
          await followWithSheet(choices.first(), 205);
          await restoreBranchPoint(storm);
          await followWithSheet(choices.last(), 89);
          await followWithSheet(choices.first(), 126);
          const fissure = await getRun(book.id);
          await restoreBranchPoint({ ...fissure, inventory: [...withoutLight(fissure), 'Linterna'] });
          await followWithSheet(button('Usar una fuente de luz'), 61);
          await followWithSheet(choices.first(), 161);
          assert.equal(await choices.count(), 1);
          await followWithSheet(choices.first(), 271, { effect: false });
          const inDarkness = {
            ...fissure, inventory: withoutLight(fissure),
            disciplines: [...new Set([...fissure.disciplines, 'Invisibilidad'])]
          };
          await restoreBranchPoint(inDarkness);
          assert.equal(await choices.count(), 2);
          await followWithSheet(choices.first(), 313);
          await followWithSheet(choices.first(), 161);
          const cavern = await getRun(book.id);
          await restoreBranchPoint({ ...cavern, disciplines: [...cavern.disciplines, 'Control Animal'] });
          assert.equal(await choices.count(), 1);
          await followWithSheet(choices.first(), 13, { effect: false });
          const control = await getRun(book.id);
          assert.equal(control.disciplines.length, 7);
          await page.evaluate(() => { Math.random = () => .15; });
          await button('Calmar al reptil · +7').click();
          await assertOriginalSceneMedia(book.id, 271, { effect: false });
          assert.equal((await getRun(book.id)).last.roll, 8);
          const facingReptile = await getRun(book.id);
          const withoutBow = facingReptile.inventory.filter(item => !/^arco$/iu.test(item.trim()));
          await restoreBranchPoint({ ...facingReptile, inventory: withoutBow });
          assert.equal(await choices.count(), 1);
          await followWithSheet(choices.first(), 31, { effect: false });
          await followRecordedVictory(245);
          await restoreBranchPoint({ ...facingReptile, inventory: [...new Set([...withoutBow, 'Arco', 'Flecha'])] });
          await followWithSheet(choices.first(), 322, { effect: false });
          const archer = await getRun(book.id);
          const basicArcher = { ...archer, disciplines: archer.disciplines.filter(name => !/^Maestría en el Manejo de Armas$/iu.test(name)) };
          for (const [value, index, section, effect] of [[8, 0, 105, true], [9, 1, 286, false]]) {
            await restoreBranchPoint(basicArcher);
            await page.evaluate(value => { Math.random = () => (value + .5) / 10; }, value);
            await button('Tirar en la tabla de azar').click();
            assert.equal((await getRun(book.id)).tableRoll, value);
            await followWithSheet(choices.nth(index), section, { effect });
            if (section === 105) await followRecordedVictory(245);
            else await followWithSheet(choices.first(), 245);
          }
          await restoreBranchPoint(control);
          await page.evaluate(() => { Math.random = () => .25; });
          await followWithSheet(button('Calmar al reptil · +7'), 199, { effect: false });
          assert.equal((await getRun(book.id)).last.roll, 9);
          await followRecordedVictory(245);
          await followWithSheet(choices.first(), 264);
          const rainShelter = await getRun(book.id);
          await readDialogue();
          assert.equal(await choices.count(), 1);
          await followWithSheet(choices.first(), 132, { effect: false });
          await restoreBranchPoint({ ...rainShelter, disciplines: orienting });
          await readDialogue();
          assert.equal(await choices.count(), 1);
          await followWithSheet(choices.first(), 305, { effect: false });
          await restoreBranchPoint(inDarkness);
          await followWithSheet(choices.last(), 236);
          await button('Reiniciar partida').waitFor();
        } else {
          async function continueToAudience() {
            await readDialogue();
            await choices.first().click();
            await assertOriginalSceneMedia(book.id, 166);
            await readDialogue();
            assert.equal(await choices.count(), 1);
          }

          await continueToAudience();
          await choices.first().click();
          await assertOriginalSceneMedia(book.id, 229, { effect: false });
          await readDialogue();
          await followWithSheet(choices.first(), 325);
          assert.equal(await choices.count(), 1);
          await followWithSheet(choices.first(), 256);
          const unprepared = await getRun(book.id);
          async function followAutomaticRoll(value, section) {
            await readDialogue();
            await page.evaluate(value => { Math.random = () => (value + .5) / 10; }, value);
            await followWithSheet(button('Tirar y continuar'), section);
            assert.equal((await getRun(book.id)).last.roll, value);
          }

          await followAutomaticRoll(1, 20);
          await followWithSheet(choices.first(), 71);
          const safePassage = await getRun(book.id);
          await readDialogue();
          assert.equal(await choices.count(), 2);
          await followWithSheet(choices.first(), 339, { effect: false });
          await readDialogue();
          await followWithSheet(choices.first(), 241);
          const fog = await getRun(book.id);
          await readDialogue();
          assert.equal(await choices.count(), 1);
          await followWithSheet(choices.first(), 60);
          await restoreBranchPoint({ ...fog, disciplines: [...fog.disciplines, 'Control Animal'] });
          await readDialogue();
          assert.equal(await choices.count(), 1);
          await followWithSheet(choices.first(), 305);
          await readDialogue();
          await followWithSheet(choices.first(), 60);
          const atRail = await getRun(book.id);
          const gear = atRail.inventory.filter(item => !/^\d*\s*flechas?$/iu.test(item));
          const optionsAtRail = { ...atRail, inventory: [...new Set([...gear, 'Arco', 'Carcaj', 'Sommerswerd', 'Espada', '2 Flechas'])] };
          await restoreBranchPoint({ ...optionsAtRail, inventory: optionsAtRail.inventory.map(item => item === '2 Flechas' ? '0 Flechas' : item) });
          await readDialogue();
          assert.equal(await choices.count(), 2);
          const shootAtEar = async shot => {
            const base = { ...shot, disciplines: shot.disciplines.filter(name => !/^Maestría en el Manejo de Armas$/iu.test(name)) };
            for (const [trial, destination] of [[8, 313], [9, 105]]) {
              await restoreBranchPoint(base);
              await page.evaluate(trial => { Math.random = () => (trial + .5) / 10; }, trial);
              await button('Disparar a la oreja').click();
              await assertOriginalSceneMedia(book.id, destination);
              const hit = await getRun(book.id);
              assert.equal(hit.last.roll, trial);
              assert.ok(hit.inventory.includes('1 Flecha'));
              await followWithSheet(choices.first(), destination === 313 ? 344 : 217, { effect: destination === 313 });
            }
          };
          for (const [index, section] of [270, 192, 344].entries()) {
            await restoreBranchPoint(optionsAtRail);
            await readDialogue();
            assert.equal(await choices.count(), 3);
            await followWithSheet(choices.nth(index), section);
            if (section !== 270) continue;
            const archer = await getRun(book.id);
            const withoutDivination = archer.disciplines.filter(name => name !== 'Adivinación');
            await restoreBranchPoint({ ...archer, disciplines: withoutDivination });
            assert.equal(await choices.count(), 1);
            await choices.first().click();
            await assertOriginalSceneMedia(book.id, 12);
            const injured = await getRun(book.id);
            assert.equal(injured.endurance, archer.endurance - 2);
            for (const [index, target] of [[0, 82], [1, 236], [2, 135]]) {
              await restoreBranchPoint(injured);
              assert.equal((await getRun(book.id)).endurance, injured.endurance);
              await choices.nth(index).click();
              await assertOriginalSceneMedia(book.id, target);
              const shot = await getRun(book.id);
              assert.ok(shot.inventory.includes(target === 135 ? '2 Flechas' : '1 Flecha'));
              if (target === 135) await shootAtEar(shot);
              else await followWithSheet(choices.first(), 344);
            }
            await restoreBranchPoint({ ...archer, disciplines: [...new Set([...withoutDivination, 'Control Animal', 'Adivinación'])] });
            assert.equal(await choices.count(), 1);
            await followWithSheet(choices.first(), 186);
            await shootAtEar(await getRun(book.id));
          }
          const rigging = await getRun(book.id);
          await readDialogue();
          assert.equal(await choices.count(), 2);
          await followWithSheet(choices.first(), 35);
          const finishXargathCombat = async (section, destination) => {
            const fighting = await getRun(book.id);
            await restoreBranchPoint({ ...fighting, combatSkill: 40, combat: {
              scene: String(section), turn: fighting.turn, enemy: 1, received: 1, dealt: 3
            } });
            await page.evaluate(() => { Math.random = () => .95; });
            await button('Tirar para el próximo asalto').click();
            await page.waitForFunction(async id => (await (await import('./src/storage.js')).load('runs', id))?.bookCombat?.enemyEndurance === 0, book.id);
            await followWithSheet(choices.first(), destination);
            await followWithSheet(choices.first(), 217, { effect: false });
          };
          await finishXargathCombat(35, 66);
          await restoreBranchPoint(rigging);
          await readDialogue();
          await choices.last().click();
          await assertOriginalSceneMedia(book.id, 277);
          assert.equal((await getRun(book.id)).endurance, 0);
          await button('Reiniciar partida').waitFor();
          await restoreBranchPoint(optionsAtRail);
          await readDialogue();
          await followWithSheet(choices.nth(1), 192);
          await finishXargathCombat(192, 299);
          const aftermath = await getRun(book.id);
          const noMedicine = aftermath.disciplines.filter(name => !/^medicina$/iu.test(name));
          let boarding;
          for (const hasMedicine of [false, true]) {
            await restoreBranchPoint({ ...aftermath, disciplines: hasMedicine ? [...noMedicine, 'Medicina'] : noMedicine });
            assert.equal(await choices.count(), 1);
            await followWithSheet(choices.first(), hasMedicine ? 159 : 41, { effect: !hasMedicine });
            await readDialogue();
            if (hasMedicine) {
              await followWithSheet(choices.first(), 262);
              await readDialogue();
            }
            await followWithSheet(choices.first(), 330);
            await readDialogue();
            await followWithSheet(choices.first(), 100);
            await readDialogue();
            boarding = await getRun(book.id);
            await button('Tirar para el próximo asalto').waitFor();
          }
          await choices.filter({ hasText: /evad|huir|retirar/iu }).click();
          await assertOriginalSceneMedia(book.id, 7);
          const winBoardingCombat = async (fighting, destination) => {
            await restoreBranchPoint({ ...fighting, combatSkill: 40, combat: {
              scene: fighting.scene, turn: fighting.turn, enemy: 1, received: 1, dealt: 3
            } });
            await page.evaluate(() => { Math.random = () => .95; });
            await button('Tirar para el próximo asalto').click();
            await page.waitForFunction(async id => (await (await import('./src/storage.js')).load('runs', id))?.bookCombat?.enemyEndurance === 0, book.id);
            await followWithSheet(choices.first(), destination);
          };
          await winBoardingCombat(await getRun(book.id), 294);
          const defenders = await getRun(book.id);
          const solaris = ['Invisibilidad', 'Arte de Cazar', 'Sentido de Orientación'];
          const fallVeteran = [...solaris, 'Acometida Psíquica', 'Pantalla Psíquica', 'Concentración', 'Medicina', 'Control Animal'];
          for (const [disciplines, raw, loss, exit] of [[[], 0, 10, 198], [solaris, 1, 0, 198], [fallVeteran, 0, 8, 32]]) {
            await restoreBranchPoint({ ...defenders, disciplines, endurance: 20 });
            assert.equal(await choices.count(), 1);
            await followWithSheet(choices.first(), 172);
            await page.evaluate(value => { Math.random = () => (value + .5) / 10; }, raw);
            await page.getByRole('button', { name: /^Resolver la caída/u }).click();
            await assertOriginalSceneMedia(book.id, 222);
            const survivedFall = await getRun(book.id);
            assert.equal(survivedFall.endurance, 20 - loss);
            await reopenSavedSection(book, 222);
            assert.deepEqual(await getRun(book.id), survivedFall);
            assert.equal(await choices.count(), 1);
            await choices.first().click();
            await assertOriginalSceneMedia(book.id, exit);
            await readDialogue();
            await button('Tirar para el próximo asalto').waitFor();
            if (exit === 32) {
              await winBoardingCombat(await getRun(book.id), 253);
              await readDialogue();
              await page.evaluate(() => { Math.random = () => .75; });
              await page.getByRole('button', { name: /^Reaccionar a la flecha/u }).click();
              await assertOriginalSceneMedia(book.id, 321);
            }
          }
          await restoreBranchPoint({ ...defenders, disciplines: ['Adivinación'] });
          assert.equal(await choices.count(), 1);
          await followWithSheet(choices.first(), 89);
          await readDialogue();
          await followWithSheet(choices.first(), 334);
          await readDialogue();
          await page.evaluate(() => { Math.random = () => .85; });
          await button('Reaccionar a la flecha').click();
          await assertOriginalSceneMedia(book.id, 321);
          await winBoardingCombat(boarding, 248);
          await readDialogue();
          assert.equal(await choices.count(), 0);
          await winBoardingCombat(await getRun(book.id), 290);
          await readDialogue();
          const archerOnDeck = await getRun(book.id);
          const spirit = ['Acometida Psíquica', 'Pantalla Psíquica', 'Concentración', 'Adivinación'];
          for (const [disciplines, raw, bonus, target, loss] of [
            [[], 3, 0, 122, archerOnDeck.endurance], [[], 4, 0, 53, 3], [[...spirit, 'Arte de Cazar'], 3, 5, 321, 0]
          ]) {
            await restoreBranchPoint({ ...archerOnDeck, disciplines });
            await page.evaluate(value => { Math.random = () => (value + .5) / 10; }, raw);
            await button('Reaccionar a la flecha' + (bonus ? ' · +' + bonus : '')).click();
            await assertOriginalSceneMedia(book.id, target);
            const result = await getRun(book.id);
            assert.equal(result.last.roll, raw + bonus);
            assert.equal(result.endurance, archerOnDeck.endurance - loss);
            await reopenSavedSection(book, target);
            assert.deepEqual(await getRun(book.id), result);
          }
          await readDialogue();
          await followWithSheet(choices.first(), 209);
          const atHelm = await getRun(book.id);
          let rammed;
          for (const [disciplines, raw, target] of [[[], 9, 309], [[...spirit, 'Arte de Cazar'], 8, 151]]) {
            const inventory = ['Espada', 'Arco', 'Carcaj', '0 Flechas'];
            await restoreBranchPoint({ ...atHelm, disciplines, inventory });
            await page.evaluate(value => { Math.random = () => (value + .5) / 10; }, raw);
            await page.getByRole('button', { name: /^Maniobrar con el timón/u }).click();
            await assertOriginalSceneMedia(book.id, target);
            const arrived = await getRun(book.id);
            assert.equal(arrived.last.roll, target === 309 ? 9 : 10);
            assert.deepEqual(arrived.inventory, inventory);
            await reopenSavedSection(book, target);
            assert.deepEqual(await getRun(book.id), arrived);
            await readDialogue();
            if (target === 309) {
              assert.equal(await choices.count(), 1);
              rammed = await getRun(book.id);
            }
          }
          await followWithSheet(choices.first(), 74);
          const burningSail = await getRun(book.id);
          for (const [raw, target, loss] of [[3, 42, 4], [4, 288, 2], [7, 332, 0]]) {
            await restoreBranchPoint({ ...burningSail, disciplines: [] });
            await page.evaluate(value => { Math.random = () => (value + .5) / 10; }, raw);
            await button('Apartar la vela en llamas').click();
            await assertOriginalSceneMedia(book.id, target);
            const wounded = await getRun(book.id);
            assert.equal(wounded.endurance, burningSail.endurance - loss);
            await reopenSavedSection(book, target);
            assert.deepEqual(await getRun(book.id), wounded);
            await followWithSheet(choices.first(), 101);
            if (raw === 3) {
              await readDialogue();
              await followWithSheet(choices.first(), 224);
              assert.equal(await choices.count(), 0);
              await button('Tirar para el próximo asalto').waitFor();
              await winBoardingCombat(await getRun(book.id), 91);
              await page.evaluate(() => { Math.random = () => .85; });
              await button('Tirar y continuar').click();
              await assertOriginalSceneMedia(book.id, 194);
            }
          }
          await restoreBranchPoint({ ...burningSail, disciplines: fallVeteran.slice(0, 6) });
          assert.equal(await button('Apartar la vela en llamas').count(), 0);
          await choices.first().click();
          await assertOriginalSceneMedia(book.id, 177);
          await followWithSheet(choices.first(), 181);
          await readDialogue();
          await followWithSheet(choices.first(), 4);
          assert.equal(await choices.count(), 0);
          await button('Tirar para el próximo asalto').waitFor();
          const warnedOnDeck = await getRun(book.id);
          const afterTwoRounds = { scene: '4', turn: warnedOnDeck.turn, current: 0, round: 2, enemyEndurance: 23,
            last: { value: 2, dealt: 0, received: 1, difference: 1 } };
          await restoreBranchPoint({ ...warnedOnDeck, endurance: 24, bookCombat: afterTwoRounds });
          assert.equal(await choices.count(), 1);
          await page.evaluate(() => { Math.random = () => .55; });
          await choices.first().click();
          await assertOriginalSceneMedia(book.id, 58);
          await winBoardingCombat(await getRun(book.id), 243);
          const atSteelDoor = await getRun(book.id);
          await restoreBranchPoint({ ...atSteelDoor, disciplines: [] });
          await followWithSheet(choices.first(), 266);
          const atMetalStairs = await getRun(book.id);
          assert.equal(await button('Usar un Petardo').count(), 0);
          await followWithSheet(choices.last(), 68);
          await button('Tirar para el próximo asalto').waitFor();
          await winBoardingCombat(await getRun(book.id), 51);
          await followWithSheet(choices.first(), 169);
          await restoreBranchPoint({ ...atMetalStairs, inventory: [...atMetalStairs.inventory, '2 Petardos'] });
          await button('Usar un Petardo').click();
          await assertOriginalSceneMedia(book.id, 302);
          const afterFlash = await getRun(book.id);
          assert.ok(afterFlash.inventory.includes('1 Petardo'));
          assert.ok(!afterFlash.inventory.includes('2 Petardos'));
          await reopenSavedSection(book, 302);
          assert.deepEqual(await getRun(book.id), afterFlash);
          await followWithSheet(choices.first(), 169);
          await readDialogue();
          const atDeck = await getRun(book.id);
          await followWithSheet(choices.first(), 84);
          await followWithSheet(choices.first(), 113);
          const atCaptain = await getRun(book.id);
          assert.equal(await button('Disparar al capitán').count(), 0);
          await followWithSheet(button('Atacar cuerpo a cuerpo'), 239);
          await button('Tirar para el próximo asalto').waitFor();
          const fightingGunner = await getRun(book.id);
          for (const [round, destination] of [[2, 272], [3, 155]]) {
            const bookCombat = { scene: '239', turn: fightingGunner.turn, current: 0, round, enemyEndurance: 1,
              last: { value: 9, dealt: 3, received: 0, difference: 1 } };
            await restoreBranchPoint({ ...fightingGunner, combatSkill: 40, bookCombat });
            await page.evaluate(() => { Math.random = () => .95; });
            await button('Tirar para el próximo asalto').click();
            await assertOriginalSceneMedia(book.id, destination);
            assert.equal((await getRun(book.id)).bookCombat.round, round + 1);
          }
          const thrownSword = await getRun(book.id);
          for (const [roll, disciplines, destination, endurance] of [
            [2, [], 341, 0],
            [3, [], 9, thrownSword.endurance - 3],
            [5, solaris, 319, thrownSword.endurance],
          ]) {
            await restoreBranchPoint({ ...thrownSword, disciplines });
            await readDialogue();
            await page.evaluate(value => { Math.random = () => (value + .5) / 10; }, roll);
            await page.getByRole('button', { name: /^Esquivar la espada/u }).click();
            await assertOriginalSceneMedia(book.id, destination);
            const outcome = await getRun(book.id);
            assert.equal(outcome.endurance, endurance);
            await reopenSavedSection(book, destination);
            assert.deepEqual(await getRun(book.id), outcome);
            if (destination === 319) {
              await readDialogue();
              await followWithSheet(choices.first(), 285);
            }
          }
          await followWithSheet(choices.first(), 125);
          const onWater = await getRun(book.id);
          await restoreBranchPoint({ ...onWater, disciplines: fallVeteran });
          await followWithSheet(choices.first(), 296);
          await readDialogue();
          await followWithSheet(choices.first(), 174);
          const northCave = await getRun(book.id);
          await restoreBranchPoint({ ...northCave, inventory: [], disciplines: ['Arte de Cazar'] });
          await button('Seguir sin comer (−3 resistencia)').click();
          assert.equal((await getRun(book.id)).endurance, northCave.endurance - 3);
          await button('Resguardarte en la cueva').click();
          await scene(307).waitFor();

          await restoreBranchPoint({ ...onWater, disciplines: [...solaris, 'Control Animal'] });
          await followWithSheet(choices.first(), 327);
          await followWithSheet(choices.first(), 207);
          await followWithSheet(choices.first(), 14);
          await readDialogue();
          const beneathCliff = await getRun(book.id);
          await followWithSheet(button('Buscar dónde esconderte'), 111);
          const hiding = await getRun(book.id);
          for (const [roll, destination] of [[6, 8], [7, 279]]) {
            await restoreBranchPoint(hiding);
            await page.evaluate(value => { Math.random = () => (value + .5) / 10; }, roll);
            await page.getByRole('button', { name: /^Escabullirte entre las rocas/u }).click();
            await scene(destination).waitFor();
          }
          await restoreBranchPoint({ ...beneathCliff, disciplines: [...solaris, 'Control Animal', 'Adivinación'],
            inventory: ['1 Comida'] });
          await readDialogue();
          await followWithSheet(button('Ocultarte con Invisibilidad'), 215);
          await readDialogue();
          await followWithSheet(choices.first(), 157);
          const beforeMeal = await getRun(book.id);
          await button('Comer una ración').click();
          assert.deepEqual((await getRun(book.id)).inventory, []);
          await followWithSheet(button('Examinar la cueva con cautela'), 234);
          assert.equal((await getRun(book.id)).endurance, beforeMeal.endurance);

          await restoreBranchPoint({ ...onWater, disciplines: [], inventory: ['Espada'], combatSkill: 40 });
          await followWithSheet(choices.first(), 327);
          assert.equal(await button('Disparar una flecha').count(), 0);
          await followWithSheet(button('Defenderte cuerpo a cuerpo'), 337);
          await page.evaluate(() => { Math.random = () => .95; });
          await button('Tirar para el próximo asalto').click();
          await followWithSheet(choices.first(), 14);

          await restoreBranchPoint({ ...onWater, disciplines: [], inventory: ['Espada', 'Arco', 'Carcaj', '2 Flechas'] });
          await followWithSheet(choices.first(), 327);
          await button('Disparar una flecha').click();
          await assertOriginalSceneMedia(book.id, 49);
          assert.ok((await getRun(book.id)).inventory.includes('1 Flecha'));
          await button('Preparar una segunda flecha').click();
          await assertOriginalSceneMedia(book.id, 107);
          const secondArrow = await getRun(book.id);
          for (const [roll, destination] of [[6, 245], [7, 211]]) {
            await restoreBranchPoint(secondArrow);
            await page.evaluate(value => { Math.random = () => (value + .5) / 10; }, roll);
            await button('Disparar la segunda flecha').click();
            await assertOriginalSceneMedia(book.id, destination);
            const result = await getRun(book.id);
            assert.deepEqual(result.inventory, destination === 245 ? ['Espada', 'Carcaj', '0 Flechas'] :
              ['Espada', 'Arco', 'Carcaj', '1 Flecha']);
            await reopenSavedSection(book, destination);
            assert.deepEqual(await getRun(book.id), result);
            if (destination === 245) await followWithSheet(choices.first(), 268);
          }
          await restoreBranchPoint({ ...onWater, scene: '268', turn: onWater.turn + 1, combatSkill: 18,
            endurance: 20, initialEndurance: 25, disciplines: [], inventory: ['Espada'] });
          async function selectEyeWoundRoll(firstRound) {
            return page.evaluate(async ({ id, firstRound }) => {
              const { load } = await import('./src/storage.js');
              const { combatTable } = await import('./src/combat-table.js');
              const { combatEncounter, resolveBookCombat } = await import('./src/book-combat.js');
              const data = await load('books', id);
              const current = await load('runs', id);
              const table = await combatTable(data);
              const encounter = combatEncounter(data.book, current);
              return Array.from({ length: 10 }, (_, roll) => roll).find(roll => {
                const result = resolveBookCombat(current, encounter, table, { random: () => (roll + .5) / 10 });
                return result.endurance > 0 && (firstRound ? result.bookCombat?.eyeWound &&
                  result.bookCombat.enemyEndurance > 0 : result.initialEndurance < current.initialEndurance);
              });
            }, { id: book.id, firstRound });
          }
          for (const firstRound of [true, false]) {
            const roll = await selectEyeWoundRoll(firstRound);
            assert.ok(Number.isInteger(roll));
            await page.evaluate(value => { Math.random = () => (value + .5) / 10; }, roll);
            await button('Tirar para el próximo asalto').click();
            await page.getByText(/^Herida ocular ·/u).waitFor();
            const wounded = await getRun(book.id);
            assert.equal(wounded.initialEndurance, firstRound ? 25 : 25 - wounded.bookCombat.last.received);
            await reopenSavedSection(book, 268);
            assert.deepEqual(await getRun(book.id), wounded);
          }

          const cave = { ...onWater, scene: '234', turn: onWater.turn + 1, combatSkill: 65, disciplines: ['Acometida Psíquica'],
            inventory: ['Espada', 'Arco', 'Carcaj', '1 Flecha'] };
          await restoreBranchPoint(cave);
          await choices.first().click();
          await assertOriginalSceneMedia(book.id, 183);
          const afterStorm = await getRun(book.id);
          assert.equal(afterStorm.endurance, cave.endurance - 4);
          await reopenSavedSection(book, 183);
          assert.deepEqual(await getRun(book.id), afterStorm);
          await followWithSheet(choices.first(), 300);
          await followWithSheet(choices.first(), 196);

          await restoreBranchPoint(cave);
          await followWithSheet(choices.last(), 18);
          const caveGuard = await getRun(book.id);
          for (const target of [264, 2, 307]) {
            if (target === 307) {
              await restoreBranchPoint({ ...cave, scene: '307' });
              await assertOriginalSceneMedia(book.id, target);
            } else {
              await restoreBranchPoint(target === 2 ? { ...caveGuard, inventory: ['Espada'] } : caveGuard);
              await button(target === 264 ? 'Disparar una flecha' : 'Defenderte cuerpo a cuerpo').click();
              await assertOriginalSceneMedia(book.id, target);
              if (target === 264) assert.ok((await getRun(book.id)).inventory.includes('0 Flechas'));
            }
            await page.evaluate(() => { Math.random = () => .95; });
            await button('Usar Acometida Psíquica · −2 de resistencia').click();
            await page.getByText(/^Asalto 1 ·/u).waitFor();
            const enemySkill = { 264: 24, 2: 22, 307: 25 }[target];
            assert.equal((await getRun(book.id)).bookCombat.last.difference, 65 + 8 - enemySkill);
            const nextRound = button('Tirar para el próximo asalto');
            for (let round = 0; round < 4; round++) {
              const current = await getRun(book.id);
              if (current.bookCombat.enemyEndurance === 0) break;
              await nextRound.click();
              await page.waitForFunction(async ({ id, round }) => {
                const { load } = await import('./src/storage.js');
                return (await load('runs', id)).bookCombat.round > round && !document.querySelector('main')?.inert;
              }, { id: book.id, round: current.bookCombat.round });
            }
            await followWithSheet(choices.first(), 153);
          }
          await restoreBranchPoint({ ...onWater, scene: '279', turn: onWater.turn + 1 });
          await assertOriginalSceneMedia(book.id, 279);
          await followWithSheet(choices.first(), 157);

          const caught = { ...onWater, scene: '8', turn: onWater.turn + 1, endurance: 20, combatSkill: 65,
            disciplines: [], inventory: ['Espada'] };
          for (const [round, destination] of [[2, 311], [3, 252]]) {
            const bookCombat = { scene: '8', turn: caught.turn, current: 0, round, enemyEndurance: 1,
              last: { value: 9, dealt: 3, received: 0, difference: 2 } };
            await restoreBranchPoint({ ...caught, bookCombat });
            await assertOriginalSceneMedia(book.id, 8);
            await readDialogue();
            await page.evaluate(() => { Math.random = () => .95; });
            await button('Tirar para el próximo asalto').click();
            await assertOriginalSceneMedia(book.id, destination);
          }
          const onCliff = await getRun(book.id);
          await choices.first().click();
          await assertOriginalSceneMedia(book.id, 132);
          assert.equal((await getRun(book.id)).endurance, 0);
          await restoreBranchPoint({ ...onCliff, disciplines: ['Arte de Cazar'] });
          await followWithSheet(choices.first(), 30);
          await followWithSheet(choices.first(), 157);

          const wallApproach = { ...onWater, scene: '196', turn: onWater.turn + 1, disciplines: [] };
          await restoreBranchPoint(wallApproach);
          await followWithSheet(choices.last(), 117);
          const fork = await getRun(book.id);
          assert.equal(await choices.count(), 2);
          const cliffVeteran = ['Arte de Cazar', 'Invisibilidad', 'Acometida Psíquica', 'Adivinación', 'Concentración', 'Medicina',
            'Control Animal', 'Pantalla Psíquica', 'Sentido de Orientación'];
          await restoreBranchPoint({ ...fork, disciplines: cliffVeteran });
          await button('Reconocer la senda con Arte de Cazar').click();
          await scene(34).waitFor();
          await restoreBranchPoint(fork);
          await followWithSheet(choices.last(), 86);
          const climb = await getRun(book.id);
          for (const [roll, disciplines, destination] of [[6, [], 22], [7, [], 227], [2, cliffVeteran.slice(0, 4), 227]]) {
            await restoreBranchPoint({ ...climb, disciplines });
            await page.evaluate(value => { Math.random = () => (value + .5) / 10; }, roll);
            await page.getByRole('button', { name: /^Escalar el muro/u }).click();
            await scene(destination).waitFor();
            const result = await getRun(book.id);
            assert.equal(result.last.roll, roll + (disciplines.length ? 5 : 0));
            await reopenSavedSection(book, destination);
            assert.deepEqual(await getRun(book.id), result);
          }
          for (const arrows of ['1 Flecha', '3 Flechas']) {
            await restoreBranchPoint({ ...atCaptain, inventory: ['Espada', 'Arco', 'Carcaj', arrows] });
            await button('Disparar al capitán').click();
            await assertOriginalSceneMedia(book.id, 131);
            const captainShot = await getRun(book.id);
            assert.ok(captainShot.inventory.includes(arrows === '1 Flecha' ? '0 Flechas' : '2 Flechas'));
            if (arrows === '1 Flecha') {
              assert.equal(await button('Disparar dos flechas').count(), 0);
              await followWithSheet(choices.first(), 292);
            } else {
              await button('Disparar dos flechas').click();
              await assertOriginalSceneMedia(book.id, 259);
              const twinShot = await getRun(book.id);
              assert.ok(twinShot.inventory.includes('0 Flechas'));
              await reopenSavedSection(book, 259);
              assert.deepEqual(await getRun(book.id), twinShot);
            }
            await button('Tirar para el próximo asalto').waitFor();
          }
          await restoreBranchPoint({ ...atDeck, disciplines: ['Invisibilidad', 'Sentido de Orientación'] });
          await followWithSheet(choices.first(), 219);
          await followWithSheet(choices.first(), 113);
          await restoreBranchPoint({ ...atSteelDoor, disciplines: ['Adivinación'] });
          await followWithSheet(choices.first(), 26);
          await followWithSheet(choices.first(), 169);
          const deckWeapons = ['Espada', 'Arco', 'Carcaj', '2 Flechas', 'Sommerswerd'];
          for (const [index, target] of [77, 128, 213].entries()) {
            await restoreBranchPoint({ ...rammed, inventory: deckWeapons });
            assert.equal(await choices.count(), 3);
            await followWithSheet(choices.nth(index), target);
            await readDialogue();
            if (target === 77) {
              const aimingAtOfficer = await getRun(book.id);
              assert.equal(await choices.count(), 1);
              await choices.first().click();
              await assertOriginalSceneMedia(book.id, 5);
              const brokenBow = await getRun(book.id);
              assert.ok(!brokenBow.inventory.includes('Arco'));
              assert.ok(brokenBow.inventory.includes('1 Flecha'));
              await reopenSavedSection(book, 5);
              assert.deepEqual(await getRun(book.id), brokenBow);
              await button('Tirar para el próximo asalto').waitFor();
              for (const [round, destination] of [[3, 232], [4, 148]]) {
                const bookCombat = { scene: '5', turn: brokenBow.turn, current: 0, round, enemyEndurance: 1,
                  last: { value: 9, dealt: 3, received: 0, difference: 1 } };
                await restoreBranchPoint({ ...brokenBow, combatSkill: 40, bookCombat });
                await page.evaluate(() => { Math.random = () => .95; });
                await button('Tirar para el próximo asalto').click();
                await assertOriginalSceneMedia(book.id, destination);
                assert.equal((await getRun(book.id)).bookCombat.round, round + 1);
              }
              await readDialogue();
              await winBoardingCombat(await getRun(book.id), 28);
              await readDialogue();
              await followWithSheet(choices.last(), 317);
              const foundArmor = await getRun(book.id);
              await choices.first().click();
              await assertOriginalSceneMedia(book.id, 63);
              const wearingArmor = await getRun(book.id);
              assert.equal(wearingArmor.combatSkill, foundArmor.combatSkill + 3);
              assert.equal(wearingArmor.endurance, foundArmor.endurance + 1);
              assert.ok(wearingArmor.inventory.includes('Cota de Malla de Kagonita'));
              await reopenSavedSection(book, 63);
              assert.deepEqual(await getRun(book.id), wearingArmor);
              await followWithSheet(choices.first(), 188);
              await restoreBranchPoint(foundArmor);
              await followWithSheet(choices.last(), 188);
              const herbs = await getRun(book.id);
              await followWithSheet(choices.first(), 201);
              await restoreBranchPoint({ ...herbs, disciplines: ['Medicina'] });
              await followWithSheet(choices.first(), 145);
              await restoreBranchPoint({ ...aimingAtOfficer, disciplines: ['Adivinación', ...fallVeteran.slice(0, 4)] });
              await followWithSheet(choices.first(), 163);
              const armoredOfficer = await getRun(book.id);
              await followWithSheet(choices.last(), 213);
              await restoreBranchPoint(armoredOfficer);
              await choices.first().click();
              await assertOriginalSceneMedia(book.id, 119);
              const headShot = await getRun(book.id);
              assert.ok(headShot.inventory.includes('Arco'));
              assert.ok(headShot.inventory.includes('1 Flecha'));
              await reopenSavedSection(book, 119);
              assert.deepEqual(await getRun(book.id), headShot);
              await readDialogue();
              await followWithSheet(choices.last(), 347);
              await button('Tirar para el próximo asalto').waitFor();
            }
            if (target === 128) {
              const sunSword = await getRun(book.id);
              await followWithSheet(choices.last(), 39);
              await readDialogue();
              await button('Tirar para el próximo asalto').waitFor();
              await restoreBranchPoint(sunSword);
              await followWithSheet(choices.first(), 274);
            }
            if (target === 213) {
              await winBoardingCombat(await getRun(book.id), 232);
              await readDialogue();
              await followWithSheet(choices.first(), 274);
            }
          }
          await readDialogue();
          await followWithSheet(choices.first(), 110);
          await readDialogue();
          const evacuation = await getRun(book.id);
          for (const [raw, target] of [[4, 194], [5, 16]]) {
            await restoreBranchPoint(evacuation);
            await page.evaluate(value => { Math.random = () => (value + .5) / 10; }, raw);
            await button('Tirar y continuar').click();
            await assertOriginalSceneMedia(book.id, target);
            const landing = await getRun(book.id);
            assert.equal(landing.last.roll, raw);
            assert.equal(landing.endurance, evacuation.endurance - (target === 16 ? 3 : 0));
            await reopenSavedSection(book, target);
            assert.deepEqual(await getRun(book.id), landing);
            await button('Tirar para el próximo asalto').waitFor();
          }
          await restoreBranchPoint(safePassage);
          await readDialogue();
          await followWithSheet(choices.last(), 142, { effect: false });
          const orders = await getRun(book.id);
          await readDialogue();
          assert.equal(await choices.count(), 2);
          await followWithSheet(choices.first(), 24, { effect: false });
          await readDialogue();
          await followWithSheet(choices.first(), 241);
          await restoreBranchPoint(orders);
          await readDialogue();
          await followWithSheet(choices.last(), 115, { effect: false });
          await readDialogue();
          await followWithSheet(choices.first(), 24, { effect: false });
          await readDialogue();
          await followWithSheet(choices.first(), 241);
          await restoreBranchPoint(unprepared);
          await followAutomaticRoll(2, 180);
          await readDialogue();
          const wounded = await getRun(book.id);
          await page.evaluate(() => { Math.random = () => .35; });
          await button('Resolver las heridas de metralla').click();
          await assertOriginalSceneMedia(book.id, 71);
          const wound = await getRun(book.id);
          assert.equal(wound.last.roll, 3);
          assert.equal(wound.endurance, wounded.endurance - 3);
          await reopenSavedSection(book, 71);
          assert.deepEqual(await getRun(book.id), wound);
          await restoreBranchPoint(wounded);
          await page.evaluate(() => { Math.random = () => 0; });
          await button('Resolver las heridas de metralla').click();
          await assertOriginalSceneMedia(book.id, 71);
          const zero = await getRun(book.id);
          assert.equal(zero.last.roll, 0);
          assert.equal(zero.endurance, wounded.endurance - 10);
          await reopenSavedSection(book, 71);
          assert.deepEqual(await getRun(book.id), zero);
          await restoreBranchPoint({ ...branchPoint, inventory: [...branchPoint.inventory, 'Sommerswerd'] });
          await continueToAudience();
          await choices.first().click();
          await assertOriginalSceneMedia(book.id, 282);
          await readDialogue();
          await choices.first().click();
          await scene(229).waitFor();
          await readDialogue();
          await followWithSheet(choices.first(), 325);
          const atSea = await getRun(book.id);
          const veteran = [...new Set([...atSea.disciplines, 'Control Animal', 'Medicina', 'Invisibilidad',
            'Acometida Psíquica', 'Pantalla Psíquica', 'Concentración', 'Adivinación'])].slice(0, 9);
          assert.equal(veteran.length, 9);
          assert.ok(veteran.includes('Arte de Cazar'));
          await restoreBranchPoint({ ...atSea, disciplines: veteran });
          assert.equal(await choices.count(), 1);
          await followWithSheet(choices.first(), 47, { effect: false });
          const sighting = await getRun(book.id);
          async function followAssistedRoll(value, index, section) {
            await page.evaluate(value => { Math.random = () => (value + .5) / 10; }, value);
            await button('Tirar en la tabla de azar').click();
            assert.equal((await getRun(book.id)).tableRoll, value);
            assert.equal(await choices.count(), 2);
            await followWithSheet(choices.nth(index), section);
          }

          await followAssistedRoll(5, 0, 204);
          await followAutomaticRoll(2, 20);
          await restoreBranchPoint(sighting);
          await followAssistedRoll(6, 1, 129);
          await followAutomaticRoll(7, 180);
        }
        await context.setOffline(false);
      } else {
        assert.ok(await page.locator('.choice').count(), book.title);
      }
      await assertNoPage();
      await button('Inicio', page.getByRole('main')).click();
      if (campaign && book.number < 4) {
        const current = await getRun(book.id);
        priorDisciplines = current.disciplines;
        // Seed the successful ending so the next book exercises the real preparation flow.
        await page.evaluate(async ({ id, current }) => {
          const { save } = await import('./src/storage.js');
          await save('runs', id, { ...current, scene: '350' });
        }, { id: book.id, current });
        await page.reload();
      }
      console.log(`${engine.name()} · ${book.number}. ${book.title}`);
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}));
